/**
 * Validates the raw (pre-JavaScript) HTML of every URL in the sitemap.
 *
 *   node scripts/seo-validate.mjs                        # checks the files in build/
 *   node scripts/seo-validate.mjs --base http://localhost:8099   # fetches over HTTP as Googlebot smartphone
 *   node scripts/seo-validate.mjs --base https://www.doconnect.org --only /blog/home-visit-doctor-borivali-west
 *   node scripts/seo-validate.mjs --base https://www.doconnect.org --ip 45.199.139.32   # new host, before DNS cutover
 *
 * For each page: exactly one canonical equal to https://www.doconnect.org<path>, exactly one <title>,
 * one meta description, unique title + description across the site, og:url equal to the canonical,
 * exactly one <h1>, and no homepage canonical on a deep URL.
 */
import fs from "node:fs";
import http from "node:http";
import https from "node:https";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const buildDir = path.join(root, "build");
const DOMAIN = "https://www.doconnect.org";
const GOOGLEBOT_UA =
  "Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";

const args = process.argv.slice(2);
const argValue = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : null;
};
const base = argValue("--base");
const only = argValue("--only");

function sitemapPaths() {
  const xml = fs.readFileSync(path.join(root, "public", "sitemap.xml"), "utf8");
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1].replace(/&amp;/g, "&")).pathname);
}

/** Like curl --resolve: connect to a specific IP while sending the real host name (pre-DNS-cutover checks). */
function getViaIp(url, ip) {
  const u = new URL(url);
  const mod = u.protocol === "https:" ? https : http;
  return new Promise((resolve, reject) => {
    const req = mod.request(
      {
        host: ip,
        port: u.port || (u.protocol === "https:" ? 443 : 80),
        path: u.pathname + u.search,
        method: "GET",
        servername: u.hostname,
        rejectUnauthorized: false,
        headers: { Host: u.host, "User-Agent": GOOGLEBOT_UA },
      },
      (res) => {
        let body = "";
        res.setEncoding("utf8");
        res.on("data", (c) => (body += c));
        res.on("end", () => resolve({ status: res.statusCode, html: body, location: res.headers.location }));
      },
    );
    req.on("error", reject);
    req.end();
  });
}

async function getHtml(routePath) {
  if (base && argValue("--ip")) return getViaIp(`${base.replace(/\/$/, "")}${routePath}`, argValue("--ip"));
  if (base) {
    // --forward-https: a local test server on plain http pretends the request came in over https
    const headers = { "User-Agent": GOOGLEBOT_UA, ...(args.includes("--forward-https") ? { "X-Forwarded-Proto": "https" } : {}) };
    const res = await fetch(`${base.replace(/\/$/, "")}${routePath}`, { headers, redirect: "manual" });
    return { status: res.status, html: await res.text(), location: res.headers.get("location") };
  }
  const file = routePath === "/" ? "index.html" : `${routePath.replace(/^\//, "")}.html`;
  const full = path.join(buildDir, file);
  if (!fs.existsSync(full)) return { status: 404, html: "" };
  return { status: 200, html: fs.readFileSync(full, "utf8") };
}

const tags = (html, re) => [...html.matchAll(re)].map((m) => m[0]);
const attr = (tag, name) => (tag.match(new RegExp(`\\b${name}="([^"]*)"`)) || [])[1] ?? null;
const unescape = (s) => (s || "").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#x27;/g, "'");

function inspect(routePath, html) {
  const head = html.split("</head>")[0];
  const canon = tags(head, /<link\b[^>]*rel="canonical"[^>]*>/g);
  const titles = tags(head, /<title>[\s\S]*?<\/title>/g);
  const descs = tags(head, /<meta\b[^>]*name="description"[^>]*>/g);
  const ogUrl = tags(head, /<meta\b[^>]*property="og:url"[^>]*>/g);
  const expected = routePath === "/" ? `${DOMAIN}/` : `${DOMAIN}${routePath}`;
  const problems = [];
  if (canon.length !== 1) problems.push(`${canon.length} canonical tags`);
  else if (unescape(attr(canon[0], "href")) !== expected) problems.push(`canonical ${attr(canon[0], "href")} (expected ${expected})`);
  if (canon.length >= 1 && routePath !== "/" && canon.some((c) => attr(c, "href") === `${DOMAIN}/`)) problems.push("homepage canonical on a deep URL");
  if (titles.length !== 1) problems.push(`${titles.length} <title> tags`);
  if (descs.length !== 1) problems.push(`${descs.length} meta descriptions`);
  if (ogUrl.length !== 1 || unescape(attr(ogUrl[0], "content")) !== expected) problems.push("og:url missing or != canonical");
  const h1 = (html.match(/<h1[\s>]/g) || []).length;
  if (h1 !== 1) problems.push(`${h1} <h1> elements`);
  return {
    problems,
    title: titles[0] ? titles[0].replace(/<\/?title>/g, "") : "",
    description: descs[0] ? attr(descs[0], "content") : "",
    canonical: canon[0] ? attr(canon[0], "href") : null,
  };
}

const paths = only ? [only] : sitemapPaths();
let failed = 0;
const titles = new Map();
const descriptions = new Map();

for (const p of paths) {
  const { status, html, location } = await getHtml(p);
  if (status !== 200) {
    console.log(`FAIL ${p}: HTTP ${status}${location ? ` -> ${location}` : ""}`);
    failed += 1;
    continue;
  }
  const r = inspect(p, html);
  if (r.title) titles.set(r.title, [...(titles.get(r.title) || []), p]);
  if (r.description) descriptions.set(r.description, [...(descriptions.get(r.description) || []), p]);
  if (r.problems.length) {
    failed += 1;
    console.log(`FAIL ${p}: ${r.problems.join("; ")}`);
  } else if (only || args.includes("--verbose")) {
    console.log(`ok   ${p}\n       title: ${r.title}\n       desc:  ${r.description}\n       canon: ${r.canonical}`);
  }
}

if (!only) {
  for (const [what, map] of [["title", titles], ["description", descriptions]]) {
    for (const [value, list] of map) {
      if (list.length > 1) {
        failed += 1;
        console.log(`FAIL duplicate ${what} on ${list.join(", ")}: ${value.slice(0, 80)}`);
      }
    }
  }
}

console.log(`\n${paths.length - Math.min(failed, paths.length)}/${paths.length} pages passed${base ? ` (${base})` : " (build/)"}`);
process.exit(failed ? 1 : 0);

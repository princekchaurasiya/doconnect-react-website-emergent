/**
 * Cache-header regression check (audit item E1). Works against any base URL, so it can be run on the local
 * test server before a deploy and on production after it.
 *
 *   node scripts/check-headers.mjs --base http://127.0.0.1:8099
 *   node scripts/check-headers.mjs --base https://www.doconnect.org
 *
 * Rules checked, for GET and HEAD alike:
 *   - every content-hashed JS/CSS file in build/asset-manifest.json: "public, max-age=31536000, immutable"
 *   - HTML pages (/, /about, a blog post, a location): NOT immutable, max-age=0 / revalidate
 *   - images, sitemap, robots, favicon: NOT immutable
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const argv = process.argv.slice(2);
const base = (argv[argv.indexOf("--base") + 1] || "http://127.0.0.1:8099").replace(/\/$/, "");
const manifest = JSON.parse(fs.readFileSync(path.join(root, "build", "asset-manifest.json"), "utf8"));
const hashed = Object.values(manifest.files).filter((f) => /\.[0-9a-f]{8}(\.chunk)?\.(js|css)$/.test(f));
const html = ["/", "/about", "/blog", "/blog/home-visit-doctor-borivali-west", "/locations/doctor-home-visit-borivali", "/services/physiotherapy-at-home"];
const other = ["/sitemap.xml", "/robots.txt", "/llms.txt", "/favicon.ico", "/favicon.svg", "/images/stock/hero-800.avif", "/images/stock/hero.jpg", "/images/blog/home-doctor-visit-borivali-what-to-expect-480.webp"];

let failures = 0;
const rows = [];
async function check(url, kind) {
  const seen = {};
  for (const method of ["GET", "HEAD"]) {
    const res = await fetch(base + url, { method, redirect: "manual" });
    seen[method] = res.headers.get("cache-control") || "(none)";
    const cc = seen[method];
    let ok = res.status === 200;
    if (kind === "hashed") ok = ok && cc === "public, max-age=31536000, immutable";
    else ok = ok && !/immutable/i.test(cc) && (kind !== "html" || /max-age=0|no-cache|no-store|must-revalidate/i.test(cc));
    if (!ok) failures += 1;
    rows.push(`${ok ? "ok  " : "FAIL"} ${method.padEnd(4)} ${String(res.status)} ${url.padEnd(66)} ${cc}`);
  }
  if (seen.GET !== seen.HEAD) { failures += 1; rows.push(`FAIL GET/HEAD differ for ${url}: ${seen.GET} vs ${seen.HEAD}`); }
}
for (const f of hashed) await check(`/${f.replace(/^\//, "")}`, "hashed");
for (const u of html) await check(u, "html");
for (const u of other) await check(u, "other");
console.log(rows.join("\n"));
console.log(failures ? `\n${failures} failure(s)` : `\nAll cache-header checks passed (${hashed.length} hashed assets, ${html.length} HTML, ${other.length} other; GET + HEAD) against ${base}`);
process.exit(failures ? 1 : 0);

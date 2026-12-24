/**
 * Generates the per-URL decision table and internal-link before/after numbers used in the SEO fix reports.
 *   node scripts/seo-report-data.mjs
 * Inputs : ../deploy/seo-audit-2026-12-24/url-inventory.csv (audit, 82 URLs), ../deploy/seo-fix-2026-12-24/data/links-before.json,
 *          build/ (after `npm run build`).
 * Outputs: ../deploy/SEO-FIX-URL-DECISIONS.csv and ../deploy/seo-fix-2026-12-24/data/link-stats.json
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const repo = path.resolve(root, "..");
const build = path.join(root, "build");
const DOMAIN = "https://www.doconnect.org";

function parseCsv(text) {
  const rows = [];
  let row = [], cur = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cur += '"'; i++; }
      else if (c === '"') q = false;
      else cur += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(cur); cur = ""; }
    else if (c === "\n") { row.push(cur.replace(/\r$/, "")); rows.push(row); row = []; cur = ""; }
    else cur += c;
  }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  const [head, ...rest] = rows;
  return rest.filter((r) => r.length > 1).map((r) => Object.fromEntries(head.map((h, i) => [h, r[i]])));
}
const csvCell = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
const dec = (s) => (s || "").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");

const inv = parseCsv(fs.readFileSync(path.join(repo, "deploy/seo-audit-2026-12-24/url-inventory.csv"), "utf8").replace(/^\uFEFF/, ""));
const sitemap = fs.readFileSync(path.join(build, "sitemap.xml"), "utf8");
const inSitemap = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));
const lastmods = Object.fromEntries([...sitemap.matchAll(/<loc>([^<]+)<\/loc>(?:\s*<lastmod>([^<]+)<\/lastmod>)?/g)].map((m) => [m[1], m[2] || ""]));

const AREAS = ["kandivali", "malad", "goregaon", "ram-mandir", "jogeshwari", "andheri-west", "andheri", "vile-parle", "santacruz", "khar", "bandra"];

function builtMeta(urlPath) {
  const f = urlPath === "/" ? "index.html" : `${urlPath.replace(/^\//, "")}.html`;
  const p = path.join(build, f);
  if (!fs.existsSync(p)) return null;
  const html = fs.readFileSync(p, "utf8");
  const title = dec((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || "");
  const desc = dec(((html.match(/<meta[^>]+name="description"[^>]*>/i) || [""])[0].match(/content="([^"]*)"/i) || [])[1] || "");
  return { title, desc };
}

const out = [["URL (audit)", "Page type", "Old title", "Decision", "Final URL", "Audit item", "Metadata changed", "Reason", "How verified"]];
const counts = {};
for (const r of inv) {
  const url = r["URL"];
  const p = url.replace(DOMAIN, "") || "/";
  const slug = p.replace(/^\/blog\/home-visit-doctor-/, "");
  let decision, finalUrl, item, reason, how;
  if (p.startsWith("/blog/home-visit-doctor-") && AREAS.includes(slug)) {
    decision = "301 REDIRECT";
    finalUrl = `${DOMAIN}/locations/doctor-home-visit-${slug}`;
    item = "A1/A2";
    reason = "Area article was 79-94% identical template text to the matching location page; its area-specific sentences already exist on the location page. Consolidated to one URL per intent.";
    how = "regression-check (retired URL absent from build, sitemap and internal links); Apache test: 301 to location page; scripts/area-pair-analysis.mjs";
  } else if (p === "/blog/home-visit-doctor-borivali-west") {
    decision = "KEEP (rewritten)";
    finalUrl = url;
    item = "A2";
    reason = "Kept as the one informational area guide; title, H1, description and intro rewritten to 'what to expect' so it no longer competes with the transactional Borivali location page.";
    how = "regression-check (unique title/description/H1); build output";
  } else if (p === "/locations/doctor-home-visit-borivali") {
    decision = "KEEP (rewritten)";
    finalUrl = url;
    item = "A2";
    reason = "Transactional Borivali page: title, H1, description and intro rewritten to separate intent from the Borivali guide.";
    how = "regression-check; build output";
  } else if (inSitemap.has(url)) {
    decision = "KEEP";
    finalUrl = url;
    item = "-";
    reason = "No change in URL. Content may have additional internal links / schema (see implementation report).";
    how = "regression-check; sitemap contains URL";
  } else {
    decision = "REVIEW";
    finalUrl = "";
    item = "?";
    reason = "URL not in new sitemap and not a known redirect";
    how = "";
  }
  let changed = "n/a";
  if (decision.startsWith("KEEP")) {
    const m = builtMeta(p);
    changed = m ? (m.title !== r["Title"] || m.desc !== r["Meta description"] ? "yes" : "no") : "page missing";
    if (!m) decision = "MISSING";
  }
  counts[decision] = (counts[decision] || 0) + 1;
  out.push([url, r["Page type"], r["Title"], decision, finalUrl, item, changed, reason, how]);
}
fs.writeFileSync(path.join(repo, "deploy/SEO-FIX-URL-DECISIONS.csv"), out.map((r) => r.map(csvCell).join(",")).join("\r\n") + "\r\n");
console.log("Decisions:", counts, "rows:", out.length - 1);

// ---- internal link before / after -----------------------------------------------------------
const before = JSON.parse(fs.readFileSync(path.join(repo, "deploy/seo-fix-2026-12-24/data/links-before.json"), "utf8"));
const afterRaw = JSON.parse(fs.readFileSync(path.join(repo, "deploy/seo-fix-2026-12-24/regression-final.json"), "utf8")).graph;
const typeOf = (p) => (p.startsWith("/locations/") ? "location pages" : p.startsWith("/services/") ? "service pages" : p.startsWith("/blog/") ? "blog posts" : null);
function stats(g) {
  const res = {};
  for (const [label, map] of [["all links", g.inbound], ["inside <main>", g.mainIn]]) {
    for (const [p, from] of Object.entries(map)) {
      const t = typeOf(p);
      if (!t) continue;
      ((res[t] ||= {})[label] ||= []).push(new Set(from).size);
    }
  }
  const sum = {};
  for (const [t, o] of Object.entries(res)) for (const [l, arr] of Object.entries(o)) {
    arr.sort((a, b) => a - b);
    (sum[t] ||= {})[l] = { n: arr.length, min: arr[0], median: arr[Math.floor(arr.length / 2)], max: arr[arr.length - 1] };
  }
  return sum;
}
const result = { before: stats(before), after: stats(afterRaw) };
fs.writeFileSync(path.join(repo, "deploy/seo-fix-2026-12-24/data/link-stats.json"), JSON.stringify(result, null, 2));
console.log(JSON.stringify(result, null, 1));

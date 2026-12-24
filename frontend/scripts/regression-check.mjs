/**
 * Offline regression suite over build/ (run after `npm run build`). No network, no server needed.
 *
 *   node scripts/regression-check.mjs            # summary + exit 1 on any FAIL
 *   node scripts/regression-check.mjs --json out.json   # also write full results (incl. internal-link graph)
 *   node scripts/regression-check.mjs --build <dir>      # check another build folder (used to prove the checks can fail)
 *
 * FAIL = must be fixed before deploy. WARN = informational (title/description length etc.).
 * Covers: canonical, title/description uniqueness, one H1, initial HTML content, noindex, duplicate meta,
 * internal links (broken / pointing at a redirected URL), JSON-LD validity and match with visible content,
 * images (dimensions, lazy-loading of the LCP image, no hot-linked Unsplash), sitemap integrity.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const argvEarly = process.argv.slice(2);
const build = argvEarly.includes("--build") ? path.resolve(argvEarly[argvEarly.indexOf("--build") + 1]) : path.join(root, "build");
const DOMAIN = "https://www.doconnect.org";
const argv = process.argv.slice(2);
const jsonOut = argv.includes("--json") ? argv[argv.indexOf("--json") + 1] : null;

const dec = (s) => (s || "").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
const attr = (tag, n) => { const m = tag.match(new RegExp(`\\s${n}="([^"]*)"`, "i")); return m ? dec(m[1]) : null; };
const tags = (s, re) => [...s.matchAll(re)].map((m) => m[0]);
const text = (html) => dec(html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();

const fails = [];
const warns = [];
const fail = (id, where, note = "") => fails.push({ id, where, note });
const warn = (id, where, note = "") => warns.push({ id, where, note });

// ---- redirect map (retired URLs) and sitemap -------------------------------------------------
const htaccess = fs.readFileSync(path.join(build, ".htaccess"), "utf8");
const retiredMatch = htaccess.match(/\^blog\/home-visit-doctor-\(([^)]+)\)/);
const RETIRED = new Set((retiredMatch ? retiredMatch[1].split("|") : []).map((a) => `/blog/home-visit-doctor-${a}`));
RETIRED.add("/blog/home-visit-doctor-borivali");
const sitemap = fs.readFileSync(path.join(build, "sitemap.xml"), "utf8");
const entries = [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => ({
  loc: (m[1].match(/<loc>([^<]*)<\/loc>/) || [])[1],
  lastmod: (m[1].match(/<lastmod>([^<]*)<\/lastmod>/) || [])[1],
  images: [...m[1].matchAll(/<image:loc>([^<]*)<\/image:loc>/g)].map((x) => dec(x[1])),
}));
const pathOf = (u) => { const p = new URL(u).pathname; return p.length > 1 ? p.replace(/\/$/, "") : p; };
const fileFor = (p) => (p === "/" ? path.join(build, "index.html") : path.join(build, `${p.slice(1)}.html`));
const paths = entries.map((e) => pathOf(e.loc));

// sitemap integrity
{
  const seen = new Set();
  for (const e of entries) {
    if (!e.loc.startsWith(`${DOMAIN}/`)) fail("SITEMAP_HOST", e.loc);
    if (seen.has(e.loc)) fail("SITEMAP_DUP", e.loc);
    seen.add(e.loc);
    if (/\/$/.test(e.loc) && e.loc !== `${DOMAIN}/`) fail("SITEMAP_TRAILING_SLASH", e.loc);
    if (RETIRED.has(pathOf(e.loc))) fail("SITEMAP_HAS_REDIRECTED_URL", e.loc);
    if (!fs.existsSync(fileFor(pathOf(e.loc)))) fail("SITEMAP_URL_HAS_NO_PAGE", e.loc);
    if (e.lastmod && !/^\d{4}-\d{2}-\d{2}$/.test(e.lastmod)) fail("SITEMAP_LASTMOD_FORMAT", e.loc, e.lastmod);
    if (e.lastmod && e.lastmod > new Date().toISOString().slice(0, 10)) fail("SITEMAP_LASTMOD_FUTURE", e.loc, e.lastmod);
    for (const img of e.images) if (!fs.existsSync(path.join(build, new URL(img).pathname))) fail("SITEMAP_IMAGE_MISSING", e.loc, img);
  }
}

// ---- parse pages -----------------------------------------------------------------------------
const pages = new Map();
for (const p of paths) {
  const file = fileFor(p);
  if (!fs.existsSync(file)) continue;
  const html = fs.readFileSync(file, "utf8");
  const headEnd = html.indexOf("</head>");
  const head = html.slice(0, headEnd);
  const body = html.slice(headEnd);
  const metas = tags(head, /<meta\b[^>]*>/gi);
  const links = tags(head, /<link\b[^>]*>/gi);
  const mainM = body.match(/<main\b[\s\S]*?<\/main>/i);
  const rootM = body.match(/<div id="root">([\s\S]*?)<\/div><script|<div id="root">([\s\S]*)<\/body>/i);
  const anchors = tags(body, /<a\b[^>]*>/gi).map((a) => ({ href: attr(a, "href") }));
  const mainAnchors = mainM ? tags(mainM[0], /<a\b[^>]*>/gi).map((a) => ({ href: attr(a, "href") })) : [];
  const ld = tags(html, /<script type="application\/ld\+json">[\s\S]*?<\/script>/gi).map((s) => {
    const raw = s.replace(/^<script[^>]*>/, "").replace(/<\/script>$/, "");
    try { return JSON.parse(dec(raw)); } catch (e) { return { __parseError: String(e) }; }
  });
  pages.set(p, {
    path: p, html, head, body,
    titles: tags(head, /<title[^>]*>[\s\S]*?<\/title>/gi).map((t) => dec(t.replace(/<\/?title[^>]*>/gi, "").trim())),
    descs: metas.filter((m) => attr(m, "name") === "description").map((m) => attr(m, "content")),
    canon: links.filter((l) => attr(l, "rel") === "canonical").map((l) => attr(l, "href")),
    robots: metas.filter((m) => attr(m, "name") === "robots").map((m) => attr(m, "content")),
    ogUrl: metas.filter((m) => attr(m, "property") === "og:url").map((m) => attr(m, "content")),
    ogImage: metas.filter((m) => attr(m, "property") === "og:image").map((m) => attr(m, "content")),
    h1: tags(body, /<h1\b[\s\S]*?<\/h1>/gi).map((h) => text(h)),
    words: text(rootM ? rootM[1] || rootM[2] || "" : "").split(" ").filter(Boolean).length,
    pageText: text(body),
    anchors, mainAnchors, ld,
    imgs: tags(body, /<img\b[^>]*>/gi),
  });
}

// ---- per-page checks -------------------------------------------------------------------------
const titleSeen = new Map();
const descSeen = new Map();
const IMG_REF = /(?:src|srcset|href|imagesrcset)="([^"]*\/images\/[^"]+)"/g;
for (const pg of pages.values()) {
  const want = pg.path === "/" ? `${DOMAIN}/` : `${DOMAIN}${pg.path}`;
  if (pg.canon.length !== 1) fail("CANONICAL_COUNT", pg.path, String(pg.canon.length));
  else if (pg.canon[0] !== want) fail("CANONICAL_WRONG", pg.path, pg.canon[0]);
  if (pg.ogUrl[0] !== want) fail("OG_URL_WRONG", pg.path, pg.ogUrl[0]);
  if (pg.titles.length !== 1) fail("TITLE_COUNT", pg.path, String(pg.titles.length));
  else {
    const t = pg.titles[0];
    if (titleSeen.has(t)) fail("TITLE_DUPLICATE", pg.path, `same as ${titleSeen.get(t)}`); else titleSeen.set(t, pg.path);
    if (t.length > 60) warn("TITLE_LONG", pg.path, `${t.length} chars`);
    if (t.length < 25) warn("TITLE_SHORT", pg.path, `${t.length} chars`);
  }
  if (pg.descs.length !== 1) fail("DESCRIPTION_COUNT", pg.path, String(pg.descs.length));
  else {
    const d = pg.descs[0];
    if (descSeen.has(d)) fail("DESCRIPTION_DUPLICATE", pg.path, `same as ${descSeen.get(d)}`); else descSeen.set(d, pg.path);
    if (d.length > 160) warn("DESCRIPTION_LONG", pg.path, `${d.length} chars`);
    if (d.length < 70) warn("DESCRIPTION_SHORT", pg.path, `${d.length} chars`);
  }
  if (pg.h1.length !== 1) fail("H1_COUNT", pg.path, String(pg.h1.length));
  if (pg.robots.some((r) => /noindex/i.test(r))) fail("NOINDEX_ON_INDEXABLE_PAGE", pg.path);
  if (pg.robots.length > 1) fail("MULTIPLE_ROBOTS_META", pg.path);
  if (pg.words < 250) fail("THIN_INITIAL_HTML", pg.path, `${pg.words} words in #root`);
  if (/images\.unsplash\.com/.test(pg.html)) fail("UNSPLASH_HOTLINK", pg.path);
  if (!/rel="icon"/.test(pg.head)) fail("FAVICON_LINK_MISSING", pg.path);

  // internal links
  for (const a of pg.anchors) {
    const h = a.href;
    if (!h || h.startsWith("#") || /^(mailto:|tel:|javascript:)/.test(h)) continue;
    let u; try { u = new URL(h, DOMAIN); } catch { continue; }
    if (u.host !== "www.doconnect.org" && u.host !== "doconnect.org") continue;
    const lp = u.pathname.length > 1 ? u.pathname.replace(/\/$/, "") : u.pathname;
    if (u.pathname.length > 1 && u.pathname.endsWith("/") && !/^\/(admin|api)\//.test(u.pathname)) fail("LINK_TRAILING_SLASH", pg.path, h);
    if (RETIRED.has(lp)) fail("LINK_TO_REDIRECTED_URL", pg.path, h);
    else if (!pages.has(lp) && !fs.existsSync(path.join(build, lp.slice(1))) && !/^\/(admin|api)/.test(lp)) fail("BROKEN_INTERNAL_LINK", pg.path, h);
  }

  // images
  for (const tag of pg.imgs) {
    const src = attr(tag, "src");
    if (attr(tag, "alt") === null) fail("IMG_NO_ALT", pg.path, src);
    const local = src && src.startsWith("/");
    if (local && (!attr(tag, "width") || !attr(tag, "height"))) fail("IMG_NO_DIMENSIONS", pg.path, src);
    if (/data-testid="hero-image"/.test(tag) && /loading="lazy"/.test(tag)) fail("LCP_IMAGE_LAZY", pg.path, src);
  }
  for (const m of pg.html.matchAll(IMG_REF)) {
    for (const part of m[1].split(",").map((x) => x.trim().split(/\s+/)[0])) {
      const f = path.join(build, part.split("?")[0]);
      if (part.startsWith("/images/") && !fs.existsSync(f)) fail("IMAGE_FILE_MISSING", pg.path, part);
    }
  }
  if (pg.ogImage[0] && pg.ogImage[0].startsWith(DOMAIN) && !fs.existsSync(path.join(build, new URL(pg.ogImage[0]).pathname))) fail("OG_IMAGE_MISSING_FILE", pg.path, pg.ogImage[0]);

  // JSON-LD
  const types = [];
  const ids = new Map();
  for (const n of pg.ld) {
    if (n.__parseError) { fail("JSONLD_PARSE_ERROR", pg.path, n.__parseError); continue; }
    if (n["@context"] !== "https://schema.org") fail("JSONLD_CONTEXT", pg.path);
    if (!n["@type"]) { fail("JSONLD_NO_TYPE", pg.path); continue; }
    types.push(n["@type"]);
    if (n["@id"]) { if (ids.has(n["@id"])) fail("JSONLD_DUPLICATE_ID", pg.path, n["@id"]); ids.set(n["@id"], n["@type"]); }
    if (n["@type"] === "FAQPage") {
      for (const q of n.mainEntity || []) {
        const qt = q.name.replace(/\s+/g, " ");
        if (!pg.pageText.includes(qt)) fail("FAQ_SCHEMA_NOT_VISIBLE", pg.path, qt.slice(0, 70));
      }
    }
    if (n["@type"] === "Article" || n["@type"] === "BlogPosting") {
      if (n.headline !== pg.h1[0]) fail("ARTICLE_HEADLINE_NE_H1", pg.path);
      if (n.dateModified < n.datePublished) fail("ARTICLE_DATES", pg.path);
    }
    if (n["@type"] === "MedicalBusiness" || n["@type"] === "MedicalClinic") {
      if (n["@type"] !== "MedicalBusiness") fail("ORG_TYPE_UNEXPECTED", pg.path, n["@type"]);
      if (!pg.pageText.includes("400053")) fail("ORG_ADDRESS_NOT_VISIBLE", pg.path);
      if (/logo|priceRange|availableLanguage/.test(JSON.stringify(n))) fail("ORG_UNSUPPORTED_PROPERTY", pg.path);
    }
    if (n["@type"] === "BreadcrumbList") {
      const last = n.itemListElement[n.itemListElement.length - 1];
      if (last.item !== want) fail("BREADCRUMB_LAST_NE_PAGE", pg.path, last.item);
    }
  }
  if (types.filter((t) => t === "MedicalBusiness").length !== 1) fail("ORG_NODE_COUNT", pg.path, String(types.filter((t) => t === "MedicalBusiness").length));
  if (pg.path.startsWith("/locations/doctor-home-visit-") && !types.includes("Service")) fail("LOCATION_SERVICE_NODE_MISSING", pg.path);
  if (pg.path.startsWith("/blog/") && pg.path !== "/blog" && !types.includes("BlogPosting")) fail("ARTICLE_NODE_MISSING", pg.path);
  if (pg.path.startsWith("/blog/") && pg.path !== "/blog" && !/<meta property="og:type" content="article"/.test(pg.head)) fail("OG_TYPE_NOT_ARTICLE", pg.path);
}

// ---- internal link graph (before/after inventory) --------------------------------------------
const typeOf = (p) => p === "/" ? "home" : p === "/blog" ? "blog-index" : p.startsWith("/blog/") ? "blog" : p === "/locations" ? "locations-index" : p.startsWith("/locations/") ? "location" : p === "/services" ? "services-index" : p.startsWith("/services/") ? "service" : ["/privacy-policy", "/terms", "/disclaimer", "/cancellation-refund-policy"].includes(p) ? "legal" : p.startsWith("/resources/") ? "resource" : ["/doctor-home-visit-mumbai", "/doctor-on-call-mumbai"].includes(p) ? "landing" : "static";
const inbound = Object.fromEntries(paths.map((p) => [p, new Set()]));
const mainIn = Object.fromEntries(paths.map((p) => [p, new Set()]));
const norm = (h) => { if (!h || h.startsWith("#") || /^(mailto:|tel:)/.test(h)) return null; try { const u = new URL(h, DOMAIN); if (u.host !== "www.doconnect.org") return null; return u.pathname.length > 1 ? u.pathname.replace(/\/$/, "") : u.pathname; } catch { return null; } };
for (const pg of pages.values()) {
  for (const a of pg.anchors) { const t = norm(a.href); if (t && inbound[t] && t !== pg.path) inbound[t].add(pg.path); }
  for (const a of pg.mainAnchors) { const t = norm(a.href); if (t && mainIn[t] && t !== pg.path) mainIn[t].add(pg.path); }
}
const graph = { inbound: Object.fromEntries(Object.entries(inbound).map(([k, v]) => [k, [...v]])), mainIn: Object.fromEntries(Object.entries(mainIn).map(([k, v]) => [k, [...v]])) };

// ---- report ----------------------------------------------------------------------------------
const group = (list) => { const m = new Map(); for (const x of list) { if (!m.has(x.id)) m.set(x.id, []); m.get(x.id).push(x); } return m; };
console.log(`Pages checked: ${pages.size} (sitemap ${entries.length}); retired URLs known: ${RETIRED.size}`);
for (const [label, list] of [["FAIL", fails], ["WARN", warns]]) {
  const g = group(list);
  console.log(`\n${label}: ${list.length} issue(s) in ${g.size} categories`);
  for (const [id, items] of g) console.log(`  ${id.padEnd(30)} ${String(items.length).padStart(3)}  ${items.slice(0, 3).map((i) => i.where + (i.note ? ` (${i.note})` : "")).join("; ")}${items.length > 3 ? " ..." : ""}`);
}
const stat = (map, type) => { const v = paths.filter((p) => typeOf(p) === type).map((p) => map[p].size); return v.length ? `n=${v.length} min=${Math.min(...v)} median=${v.sort((a, b) => a - b)[Math.floor(v.length / 2)]} max=${Math.max(...v)}` : "n=0"; };
console.log("\nInbound unique linking pages  (all links | links inside <main>):");
for (const t of ["location", "service", "blog"]) console.log(`  ${t.padEnd(9)} all: ${stat(inbound, t)}  | main: ${stat(mainIn, t)}`);
if (jsonOut) fs.writeFileSync(jsonOut, JSON.stringify({ pages: paths.length, fails, warns, graph, titles: Object.fromEntries([...pages.values()].map((p) => [p.path, { title: p.titles[0], description: p.descs[0] }])) }, null, 1));
process.exit(fails.length ? 1 : 0);

import fs from "node:fs";
const d = JSON.parse(fs.readFileSync(new URL("./crawl.json", import.meta.url)));
const BASE = "https://www.doconnect.org";
const P = d.pages;
const pathOf = (u) => new URL(u).pathname;
const type = (p) => p === "/" ? "home" : p.startsWith("/blog/") ? "blog" : p === "/blog" ? "blog-index" : p.startsWith("/locations/") ? "location" : p === "/locations" ? "locations-index" : p.startsWith("/services/") ? "service" : p === "/services" ? "services-index" : ["/privacy-policy", "/terms", "/disclaimer", "/cancellation-refund-policy"].includes(p) ? "legal" : p.startsWith("/resources/") ? "resource" : ["/doctor-home-visit-mumbai", "/doctor-on-call-mumbai"].includes(p) ? "landing" : "static";

// ---------- per-page checks ----------
const issues = new Map(); // id -> [urls]
const add = (id, u, note) => { if (!issues.has(id)) issues.set(id, []); issues.get(id).push(note ? `${pathOf(u)} (${note})` : pathOf(u)); };
const inbound = new Map(P.map((p) => [pathOf(p.url), new Set()]));
const brokenLinks = new Map();
const normHref = (h) => { if (!h) return null; if (h.startsWith("#") || h.startsWith("mailto:") || h.startsWith("tel:") || h.startsWith("javascript:")) return null; try { const u = new URL(h, BASE); if (u.host !== "www.doconnect.org" && u.host !== "doconnect.org") return { ext: u.href }; return { path: u.pathname, search: u.search, hash: u.hash }; } catch { return null; } };
const sitePaths = new Set(P.map((p) => pathOf(p.url)));
const types = {};
for (const p of P) {
  const path = pathOf(p.url); const t = type(path); types[t] = (types[t] || 0) + 1;
  p.path = path; p.type = t;
  if (p.status !== 200) { add("HTTP_NON200", p.url, p.status); continue; }
  const want = path === "/" ? `${BASE}/` : `${BASE}${path}`;
  if (p.canonical.length !== 1) add("CANON_COUNT", p.url, p.canonical.length);
  else if (p.canonical[0] !== want) add("CANON_MISMATCH", p.url, p.canonical[0]);
  if (p.title.length !== 1) add("TITLE_COUNT", p.url, p.title.length);
  else { const L = p.title[0].length; if (L > 60) add("TITLE_LONG>60", p.url, L); if (L < 25) add("TITLE_SHORT<25", p.url, L); }
  if (p.description.length !== 1) add("DESC_COUNT", p.url, p.description.length);
  else { const L = p.description[0].length; if (L > 160) add("DESC_LONG>160", p.url, L); if (L < 70) add("DESC_SHORT<70", p.url, L); }
  if (p.h1.length !== 1) add("H1_COUNT", p.url, p.h1.length);
  if (p.ogUrl[0] !== want) add("OGURL_MISMATCH", p.url, p.ogUrl[0]);
  if (!p.ogImage.length) add("OG_IMAGE_MISSING", p.url);
  if (p.robots.some((r) => /noindex/i.test(r))) add("NOINDEX_IN_SITEMAP", p.url);
  if (p.rootEmpty) add("ROOT_EMPTY", p.url);
  if (!p.lang) add("LANG_MISSING", p.url);
  if (p.mainWords < 300) add("THIN<300w_main", p.url, p.mainWords);
  if (p.ld.some((x) => x.__parseError)) add("LD_PARSE_ERROR", p.url);
  for (const a of p.anchors) {
    const n = normHref(a.href); if (!n) continue; if (n.ext) continue;
    if (n.path !== "/" && n.path.endsWith("/")) add("LINK_TRAILING_SLASH", p.url, n.path);
    if (inbound.has(n.path)) { if (n.path !== path) inbound.get(n.path).add(path); }
    else { if (!brokenLinks.has(n.path)) brokenLinks.set(n.path, new Set()); brokenLinks.get(n.path).add(path); }
  }
  for (const im of p.imgs) { if (im.alt === null) add("IMG_NO_ALT", p.url, im.src); if (im.alt === "") add("IMG_EMPTY_ALT", p.url, im.src); if (!im.width || !im.height) add("IMG_NO_DIMS", p.url, im.src); }
}
// dup titles / descs / h1
const dup = (k, f) => { const m = new Map(); for (const p of P) { const v = f(p); if (v) m.set(v, [...(m.get(v) || []), p.path]); } return [...m].filter(([, l]) => l.length > 1); };
const dupT = dup("t", (p) => p.title?.[0]), dupD = dup("d", (p) => p.description?.[0]), dupH = dup("h", (p) => p.h1?.[0]);
// sitemap vs pages
const smBad = d.sitemap.filter((s) => !s.loc.startsWith(BASE + "/") && s.loc !== BASE + "/");
const smDup = d.sitemap.map((s) => s.loc).filter((u, i, a) => a.indexOf(u) !== i);
const lastmods = [...new Set(d.sitemap.map((s) => s.lastmod))];
const smImages = d.sitemap.filter((s) => s.images.length);

console.log("TYPES", types);
console.log("TOTAL", P.length, "status200", P.filter((p) => p.status === 200).length);
console.log("\nISSUE COUNTS");
for (const [id, l] of [...issues].sort()) console.log(id.padEnd(22), l.length, l.length <= 6 ? l.join(", ") : l.slice(0, 4).join(", ") + " ...");
console.log("\nDUP TITLES", dupT.length, dupT.slice(0, 5)); console.log("DUP DESC", dupD.length, dupD.slice(0, 5)); console.log("DUP H1", dupH.length, dupH.slice(0, 8));
console.log("\nSITEMAP: nonwww/invalid", smBad.length, "dups", smDup.length, "lastmod distinct", lastmods, "with image entries", smImages.length, "/", d.sitemap.length);
console.log("sitemap pages missing image:", d.sitemap.filter((s) => !s.images.length).map((s) => pathOf(s.loc)).slice(0, 40).join(" "));
console.log("\nBROKEN INTERNAL LINKS (not in sitemap):"); for (const [h, from] of brokenLinks) console.log(" ", h, "<-", [...from].slice(0, 4).join(", "), `(${from.size} pages)`);
console.log("\nINBOUND (internal unique linking pages) lowest 20:");
const inb = [...inbound].map(([p, s]) => [p, s.size]).sort((a, b) => a[1] - b[1]);
console.log(inb.slice(0, 20).map(([p, n]) => `${n} ${p}`).join("\n"));
console.log("\nINBOUND from MAIN content only (excl header/footer) — zero:");
const mainIn = new Map(P.map((p) => [p.path, new Set()]));
for (const p of P) for (const a of p.mainAnchors || []) { const n = normHref(a.href); if (n?.path && mainIn.has(n.path) && n.path !== p.path) mainIn.get(n.path).add(p.path); }
const zero = [...mainIn].filter(([, s]) => s.size === 0).map(([p]) => p); console.log(zero.length, zero.join("\n"));
const lowMain = [...mainIn].filter(([, s]) => s.size > 0 && s.size <= 1).map(([p, s]) => `${p} <- ${[...s]}`); console.log("only 1 contextual inbound:", lowMain.length); console.log(lowMain.slice(0, 50).join("\n"));
fs.writeFileSync(new URL("./inbound.json", import.meta.url), JSON.stringify({ inbound: Object.fromEntries([...inbound].map(([k, v]) => [k, [...v]])), mainIn: Object.fromEntries([...mainIn].map(([k, v]) => [k, [...v]])) }));

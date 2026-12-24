import fs from "node:fs";
const d = JSON.parse(fs.readFileSync(new URL("./crawl.json", import.meta.url)));
const BASE = "https://www.doconnect.org";
const P = d.pages; const pathOf = (u) => new URL(u).pathname;
const byPath = Object.fromEntries(P.map((p) => [pathOf(p.url), p]));
const flat = (ld) => ld.flatMap((x) => (x["@graph"] ? x["@graph"] : [x]));

function show(path) {
  const p = byPath[path];
  console.log("\n=========", path);
  console.log("status", p.status, "| title:", p.title[0], `(${p.title[0].length})`);
  console.log("desc:", p.description[0], `(${p.description[0].length})`);
  console.log("canonical", p.canonical, "| ogUrl", p.ogUrl, "| robots", p.robots, "| lang", p.lang);
  console.log("h1", p.h1, "| h2:", p.h2.length, "| h3:", p.h3count, "| mainWords", p.mainWords, "| fullWords", p.fullWords, "| htmlBytes", p.htmlBytes);
  console.log("H2s:", p.h2.slice(0, 14));
  console.log("ld types:", flat(p.ld).map((x) => [].concat(x["@type"]).join("/")), "| ld count", p.ld.length);
  console.log("main anchors (unique):", [...new Set(p.mainAnchors.map((a) => a.href))].filter((h) => h && !h.startsWith("tel:") && !h.startsWith("https://wa.me")).slice(0, 30));
  console.log("images:", p.imgs.map((i) => `${i.src?.slice(0, 70)} alt=${JSON.stringify(i.alt)?.slice(0, 40)} ${i.width || "-"}x${i.height || "-"} load=${i.loading || "-"}`));
}
for (const x of ["/locations/doctor-home-visit-borivali", "/blog/home-visit-doctor-kandivali", "/blog/home-visit-doctor-borivali-west", "/locations/doctor-home-visit-kandivali"]) show(x);

// ---------- schema audit ----------
console.log("\n\n######## SCHEMA AUDIT");
const typeCounts = {}; const problems = [];
for (const p of P) {
  const items = flat(p.ld); const ts = items.map((x) => [].concat(x["@type"]).join("/"));
  const key = ts.slice().sort().join(","); typeCounts[`${p.path || pathOf(p.url)}`] = key;
  const path = pathOf(p.url);
  const canon = path === "/" ? `${BASE}/` : `${BASE}${path}`;
  const count = (t) => ts.filter((x) => x === t).length;
  for (const t of new Set(ts)) if (count(t) > 1 && !["ListItem", "Question", "Offer"].includes(t)) problems.push(`${path}: duplicate ${t} x${count(t)}`);
  const bc = items.find((x) => x["@type"] === "BreadcrumbList");
  if (path !== "/" && !bc) problems.push(`${path}: no BreadcrumbList`);
  if (bc) { const last = bc.itemListElement[bc.itemListElement.length - 1]; const li = bc.itemListElement.map((e) => e.item?.["@id"] || e.item).filter(Boolean); for (const u of li) if (!String(u).startsWith(BASE)) problems.push(`${path}: breadcrumb url off-domain ${u}`); if (li.length && li[li.length - 1] !== canon && path !== "/") problems.push(`${path}: breadcrumb last item ${li[li.length - 1]} != canonical`); }
  const art = items.find((x) => ["BlogPosting", "Article"].includes([].concat(x["@type"])[0]));
  if (path.startsWith("/blog/")) {
    if (!art) problems.push(`${path}: no BlogPosting/Article`);
    else {
      for (const f of ["headline", "datePublished", "dateModified", "author", "publisher", "image", "description", "mainEntityOfPage"]) if (!art[f]) problems.push(`${path}: Article missing ${f}`);
      if (art.mainEntityOfPage && (art.mainEntityOfPage["@id"] || art.mainEntityOfPage) !== canon) problems.push(`${path}: mainEntityOfPage != canonical (${art.mainEntityOfPage["@id"] || art.mainEntityOfPage})`);
      if (art.publisher && !art.publisher.logo) problems.push(`${path}: publisher without logo`);
    }
  }
  const faq = items.find((x) => x["@type"] === "FAQPage");
  if (faq) { const qs = faq.mainEntity || []; const text = p.mainText || ""; const missing = qs.filter((q) => !text.includes(String(q.name).slice(0, 40))); if (missing.length) problems.push(`${path}: FAQPage has ${missing.length}/${qs.length} questions not visible in page text`); }
  for (const x of items) if (x.aggregateRating || x.review) problems.push(`${path}: ${[].concat(x["@type"]).join("/")} has aggregateRating/review (self-served)`);
}
const groups = {}; for (const [k, v] of Object.entries(typeCounts)) { groups[v] = groups[v] || []; groups[v].push(k); }
for (const [t, l] of Object.entries(groups)) console.log(String(l.length).padStart(3), "pages ->", t, "e.g.", l.slice(0, 2).join(", "));
const pc = {}; for (const pr of problems) { const k = pr.replace(/^\/\S*: /, ""); pc[k] = (pc[k] || 0) + 1; }
console.log("\nPROBLEMS (grouped):", pc);
console.log("first few raw:", problems.slice(0, 8));
// org / clinic details on home
const home = flat(byPath["/"].ld); console.log("\nHOME LD:", JSON.stringify(home.map((x) => ({ t: x["@type"], id: x["@id"], name: x.name, tel: x.telephone, url: x.url, addr: x.address?.streetAddress, geo: x.geo, hours: x.openingHoursSpecification ? "yes" : "no", sameAs: x.sameAs?.length, rating: x.aggregateRating, price: x.priceRange, area: Array.isArray(x.areaServed) ? x.areaServed.length : x.areaServed })), null, 1));
const loc = flat(byPath["/locations/doctor-home-visit-borivali"].ld); console.log("\nBORIVALI LOC LD:", JSON.stringify(loc.map((x) => ({ t: x["@type"], id: x["@id"], name: x.name, url: x.url, addr: x.address, geo: x.geo, area: x.areaServed, parent: x.parentOrganization?.["@id"] })), null, 1).slice(0, 1800));
const art = flat(byPath["/blog/home-visit-doctor-kandivali"].ld).find((x) => x["@type"] === "BlogPosting" || x["@type"] === "Article"); console.log("\nKANDIVALI ARTICLE LD:", JSON.stringify(art, null, 1).slice(0, 1800));
fs.writeFileSync(new URL("./schema-problems.json", import.meta.url), JSON.stringify(problems, null, 1));

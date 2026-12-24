import fs from "node:fs";
const d = JSON.parse(fs.readFileSync(new URL("./crawl.json", import.meta.url)));
const BASE = "https://www.doconnect.org";
const P = d.pages; const pathOf = (u) => new URL(u).pathname;
for (const p of P) p.path = pathOf(p.url);
const by = Object.fromEntries(P.map((p) => [p.path, p]));
const flat = (ld) => ld.flatMap((x) => (x["@graph"] ? x["@graph"] : [x]));

// ---- INVENTORY TABLE (title/h1/words) ----
console.log("INVENTORY");
for (const p of P) console.log([p.path, p.title[0].length, p.description[0].length, p.mainWords, p.h1[0]].join(" | "));

// ---- second MedicalClinic on location page; home FAQ missing q ----
const loc = flat(by["/locations/doctor-home-visit-borivali"].ld).filter((x) => x["@type"] === "MedicalClinic")[1];
console.log("\n2nd MedicalClinic on location page:", JSON.stringify({ id: loc["@id"], name: loc.name, url: loc.url, addr: loc.address?.streetAddress, tel: loc.telephone, parent: loc.parentOrganization, area: loc.areaServed, geo: loc.geo }, null, 1));
const homeFaq = flat(by["/"].ld).find((x) => x["@type"] === "FAQPage");
for (const q of homeFaq.mainEntity) if (!by["/"].mainText.includes(q.name.slice(0, 40))) console.log("HOME FAQ question not visible:", q.name);

// ---- Article dates, authors ----
const dates = {}; for (const p of P.filter((x) => x.path.startsWith("/blog/"))) { const a = flat(p.ld).find((x) => x["@type"] === "Article"); const k = `${a.datePublished}|${a.dateModified}|${a.author?.name}`; dates[k] = (dates[k] || 0) + 1; }
console.log("\nARTICLE date/author combos:", dates);

// ---- similarity (5-word shingles) ----
const sh = (t) => { const w = t.toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter(Boolean); const s = new Set(); for (let i = 0; i + 5 <= w.length; i++) s.add(w.slice(i, i + 5).join(" ")); return s; };
const jac = (a, b) => { let i = 0; for (const x of a) if (b.has(x)) i++; return i / (a.size + b.size - i || 1); };
const contain = (a, b) => { let i = 0; for (const x of a) if (b.has(x)) i++; return i / (a.size || 1); };
// strip "boilerplate" paragraphs = shingles appearing in >50% of pages of same type
function sim(group, label) {
  const S = group.map((p) => ({ p, s: sh(p.mainText) }));
  const df = new Map(); for (const { s } of S) for (const x of s) df.set(x, (df.get(x) || 0) + 1);
  const rows = [];
  for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++) rows.push([jac(S[i].s, S[j].s), S[i].p.path, S[j].p.path]);
  rows.sort((a, b) => b[0] - a[0]);
  const avg = rows.reduce((a, r) => a + r[0], 0) / rows.length;
  // unique share per page: fraction of shingles that appear on <=2 pages in the group
  const uniq = S.map(({ p, s }) => [p.path, [...s].filter((x) => df.get(x) <= 2).length / (s.size || 1), s.size]);
  console.log(`\n${label}: pages=${group.length} avg pairwise Jaccard=${avg.toFixed(2)} max=${rows[0][0].toFixed(2)} min=${rows[rows.length - 1][0].toFixed(2)}`);
  console.log("  most similar:", rows.slice(0, 3).map((r) => `${r[0].toFixed(2)} ${r[1]} ~ ${r[2]}`).join(" || "));
  console.log("  unique-content share (shingles on <=2 pages): min", Math.min(...uniq.map((u) => u[1])).toFixed(2), "avg", (uniq.reduce((a, u) => a + u[1], 0) / uniq.length).toFixed(2), " lowest:", uniq.sort((a, b) => a[1] - b[1]).slice(0, 3).map((u) => `${u[0]}=${u[1].toFixed(2)}`).join(", "));
}
sim(P.filter((p) => p.path.startsWith("/locations/")), "LOCATION pages");
const areaBlogs = P.filter((p) => /^\/blog\/home-visit-doctor-/.test(p.path));
sim(areaBlogs, `AREA BLOG posts (home-visit-doctor-*)`);
sim(P.filter((p) => p.path.startsWith("/blog/") && !/^\/blog\/home-visit-doctor-/.test(p.path)), "OTHER BLOG posts");
sim(P.filter((p) => p.path.startsWith("/services/")), "SERVICE pages");
// loc vs its blog
console.log("\nLOCATION vs matching AREA BLOG:");
for (const l of P.filter((p) => p.path.startsWith("/locations/"))) {
  const slug = l.path.replace("/locations/doctor-home-visit-", ""); const b = by[`/blog/home-visit-doctor-${slug}`] || by[`/blog/home-visit-doctor-${slug}-west`];
  if (!b) { console.log(" ", l.path, "-> no matching blog"); continue; }
  console.log(" ", l.path, "~", b.path, "jaccard", jac(sh(l.mainText), sh(b.mainText)).toFixed(2), "| titles:", JSON.stringify(l.title[0]), "/", JSON.stringify(b.title[0]), "| same H1:", l.h1[0] === b.h1[0]);
}
// service-page vs doctor-home-visit / doctor-on-call
console.log("\nLANDING overlap:");
console.log(" /doctor-home-visit-mumbai ~ /doctor-on-call-mumbai", jac(sh(by["/doctor-home-visit-mumbai"].mainText), sh(by["/doctor-on-call-mumbai"].mainText)).toFixed(2));
console.log(" / ~ /doctor-home-visit-mumbai", jac(sh(by["/"].mainText), sh(by["/doctor-home-visit-mumbai"].mainText)).toFixed(2));
// generic topical posts overlapping with landing
const cann = ["/blog/doctor-at-home-mumbai", "/blog/doctor-for-home-visit-near-me-mumbai", "/blog/doctor-on-call-mumbai-what-families-should-know", "/blog/doctor-home-visit-near-me-open-now", "/blog/find-a-doctor-to-visit-me-at-home-mumbai", "/blog/quickest-way-to-see-a-doctor-mumbai", "/blog/benefits-of-doctor-home-visits", "/blog/how-to-book-doctor-at-home-mumbai", "/blog/doctor-home-visit-mumbai-when-good-option", "/blog/can-doctors-visit-patients-at-home", "/blog/app-to-schedule-doctor-home-visit"];
console.log("\nCANNIBALIZATION candidates (title / h1):"); for (const c of cann) console.log(" ", c, "|", by[c].title[0]);
console.log("  /doctor-home-visit-mumbai |", by["/doctor-home-visit-mumbai"].title[0]); console.log("  /doctor-on-call-mumbai |", by["/doctor-on-call-mumbai"].title[0]); console.log("  / |", by["/"].title[0]);
console.log("\nOff-topic-looking posts:", ["/blog/is-there-a-chatgpt-for-doctors", "/blog/can-i-get-an-ai-doctor-for-free", "/blog/is-chatgpt-better-than-a-doctor", "/blog/do-gps-get-paid-for-home-visits", "/blog/is-it-worth-paying-for-a-private-gp", "/blog/primary-care-doctor-vs-family-doctor", "/blog/will-a-gp-do-a-home-visit"].map((p) => `${p} | ${by[p].title[0]} | words ${by[p].mainWords}`));
// word count by type
const wc = {}; for (const p of P) { const t = p.path.split("/")[1] || "home"; (wc[t] = wc[t] || []).push(p.mainWords); }
for (const [t, a] of Object.entries(wc)) console.log("words", t, "min", Math.min(...a), "avg", Math.round(a.reduce((x, y) => x + y, 0) / a.length), "max", Math.max(...a));
// wa / unsupported claims scan
const claimRe = /(cure|guarantee|100%|best doctor|no\.? ?1|within (15|20|30|60) minutes|in (15|20|30|60) minutes|certified|MCI|NMC|MBBS|MD )/i;
const claims = P.filter((p) => claimRe.test(p.mainText)).map((p) => [p.path, (p.mainText.match(claimRe) || [])[0]]);
console.log("\nCLAIM-WORD hits (for manual review):", claims.length, claims.slice(0, 20));
// link counts per page
console.log("\nLINKS per page (all/main): ", P.slice(0, 3).map((p) => `${p.path} ${p.anchors.length}/${p.mainAnchors.length}`));
// head: icons, fonts, preload
const h = by["/"]; console.log("\nHOME scripts", h.scripts, "css", h.stylesheets, "preloads", h.preloads);

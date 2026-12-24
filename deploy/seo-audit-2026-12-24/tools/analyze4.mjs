import fs from "node:fs";
const d = JSON.parse(fs.readFileSync(new URL("./crawl.json", import.meta.url)));
const inb = JSON.parse(fs.readFileSync(new URL("./inbound.json", import.meta.url)));
const BASE = "https://www.doconnect.org";
const UA = "Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X) Chrome/124 Mobile Safari/537.36 (compatible; Googlebot/2.1)";
const P = d.pages; const pathOf = (u) => new URL(u).pathname; for (const p of P) p.path = pathOf(p.url);

// ---- redirect hop counting ----
async function hops(u) { const chain = []; let cur = u; for (let i = 0; i < 8; i++) { const r = await fetch(cur, { redirect: "manual", headers: { "User-Agent": UA } }); chain.push(`${r.status} ${cur}`); const loc = r.headers.get("location"); if (r.status >= 300 && r.status < 400 && loc) cur = new URL(loc, cur).href; else break; } return chain; }
console.log("REDIRECT CHAINS");
for (const u of ["http://www.doconnect.org/", "http://doconnect.org/", "https://doconnect.org/", "http://www.doconnect.org/about", "http://doconnect.org/blog/home-visit-doctor-borivali", "https://doconnect.org/blog/", "https://www.doconnect.org/blog.php"]) console.log((await hops(u)).join("  ->  "));
const r1 = await fetch("http://www.doconnect.org/about", { redirect: "manual" }); console.log("first-hop headers (http://www/about):", Object.fromEntries([...r1.headers].filter(([k]) => /server|location|x-|via|cf-|powered/i.test(k))));
// security headers on a page
const rp = await fetch(BASE + "/", { headers: { "User-Agent": UA } }); console.log("security headers:", ["strict-transport-security", "x-content-type-options", "x-frame-options", "content-security-policy", "referrer-policy", "permissions-policy"].map((h) => `${h}=${rp.headers.get(h) || "MISSING"}`).join(" | "));
// admin page robots
const ad = await (await fetch(BASE + "/admin/", { headers: { "User-Agent": UA } })).text(); console.log("admin meta robots:", (ad.match(/<meta[^>]*robots[^>]*>/gi) || ["none"])[0], "| has password field:", /type="password"/.test(ad));

// ---- inbound tables ----
const show = (label, re) => { console.log(`\nINBOUND ${label} (all-links / contextual-main)`); for (const p of P.filter((x) => re.test(x.path))) console.log(`  ${String(inb.inbound[p.path].length).padStart(3)} / ${String(inb.mainIn[p.path].length).padStart(3)}  ${p.path}`); };
show("locations", /^\/locations\//); show("services", /^\/services\//); show("top-level", /^\/(about|doctors|faq|packages|contact|doctor-home-visit-mumbai|doctor-on-call-mumbai|locations|services|blog|resources.*)$/);
const blogs = P.filter((p) => p.path.startsWith("/blog/")); const bi = blogs.map((p) => [p.path, inb.inbound[p.path].length, inb.mainIn[p.path].length]);
console.log("\nBLOG inbound distribution (all-links):", Object.entries(bi.reduce((m, [, n]) => ((m[n] = (m[n] || 0) + 1), m), {})).sort((a, b) => a[0] - b[0]).map(([k, v]) => `${k}:${v}`).join(" "));
console.log("blogs with contextual inbound only from /blog index:", bi.filter(([p]) => inb.mainIn[p].length <= 1).length);
// ---- outbound link mix per type ----
const cls = (h) => !h ? null : h.startsWith("/locations/") ? "location" : h.startsWith("/services/") ? "service" : h.startsWith("/blog/") ? "blog" : h === "/contact" ? "contact" : (h === "/doctor-home-visit-mumbai" || h === "/doctor-on-call-mumbai") ? "landing" : null;
for (const [label, re] of [["area blog", /^\/blog\/home-visit-doctor-/], ["other blog", /^\/blog\/(?!home-visit-doctor-)/], ["location", /^\/locations\//], ["service", /^\/services\//]]) {
  const rows = P.filter((p) => re.test(p.path)).map((p) => { const c = {}; for (const a of p.mainAnchors) { const k = cls(a.href); if (k) c[k] = (c[k] || 0) + 1; } return c; });
  const avg = (k) => (rows.reduce((a, r) => a + (r[k] || 0), 0) / rows.length).toFixed(1);
  console.log(`OUT contextual links avg per ${label}: location ${avg("location")}, service ${avg("service")}, blog ${avg("blog")}, landing ${avg("landing")}, contact ${avg("contact")}`);
}
// which locations do area blogs link to (distribution)
const tgt = {}; for (const p of P.filter((x) => /^\/blog\/home-visit-doctor-/.test(x.path) || /^\/locations\//.test(x.path))) for (const a of new Set(p.mainAnchors.map((a) => a.href))) if (a?.startsWith("/locations/doctor-home-visit-")) tgt[a] = (tgt[a] || 0) + 1;
console.log("\nlocation targets linked from area blogs+location pages:", tgt);
// visible breadcrumb
const bc = (re) => P.filter((p) => re.test(p.path)).map((p) => p.mainAnchors.some((a) => a.href === "/" && /home/i.test(a.text)) ).filter(Boolean).length;
console.log("\nvisible 'Home' crumb in main: blogs", bc(/^\/blog\//), "/44; locations", bc(/^\/locations\//), "/12; services", bc(/^\/services\//), "/10");
// external links
const ext = new Map(); for (const p of P) for (const a of p.anchors) if (a.href && /^https?:/.test(a.href) && !a.href.includes("doconnect.org")) { const h = new URL(a.href).host; ext.set(h, (ext.get(h) || 0) + 1); }
console.log("external link hosts:", Object.fromEntries(ext));
// headings hierarchy: pages where h3 appears before first h2? skip. lang/hreflang
console.log("lang values:", [...new Set(P.map((p) => p.lang))], "| og:type values:", [...new Set(P.flatMap((p) => p.ogType))]);

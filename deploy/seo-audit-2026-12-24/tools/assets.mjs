import fs from "node:fs";
const d = JSON.parse(fs.readFileSync(new URL("./crawl.json", import.meta.url)));
const BASE = "https://www.doconnect.org";
const P = d.pages; const pathOf = (u) => new URL(u).pathname;
const UA = "Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X) AppleWebKit/537.36 Chrome/124 Mobile Safari/537.36 (compatible; Googlebot/2.1)";

// distinct images
const imgs = new Map();
for (const p of P) for (const i of p.imgs) { if (!i.src) continue; const k = new URL(i.src, BASE).href; if (!imgs.has(k)) imgs.set(k, { pages: [], alt: i.alt, loading: i.loading, w: i.width, h: i.height }); imgs.get(k).pages.push(pathOf(p.url)); }
// sitemap images + og images
const og = new Set(P.flatMap((p) => p.ogImage)); const smImgs = new Set(d.sitemap.flatMap((s) => s.images));
for (const u of [...og, ...smImgs]) if (!imgs.has(u)) imgs.set(u, { pages: ["(og/sitemap)"] });

function dims(buf) { // jpeg/png/webp dims
  if (buf[0] === 0xff && buf[1] === 0xd8) { let o = 2; while (o < buf.length) { if (buf[o] !== 0xff) { o++; continue; } const m = buf[o + 1]; if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return [buf.readUInt16BE(o + 7), buf.readUInt16BE(o + 5)]; o += 2 + buf.readUInt16BE(o + 2); } }
  if (buf.slice(1, 4).toString() === "PNG") return [buf.readUInt32BE(16), buf.readUInt32BE(20)];
  if (buf.slice(0, 4).toString() === "RIFF") { const f = buf.slice(12, 16).toString(); if (f === "VP8X") return [1 + buf.readUIntLE(24, 3), 1 + buf.readUIntLE(27, 3)]; }
  return null;
}
console.log("DISTINCT IMAGES:", imgs.size);
const rows = [];
for (const [u, meta] of imgs) {
  try {
    const r = await fetch(u, { headers: { "User-Agent": UA }, redirect: "follow" }); const b = Buffer.from(await r.arrayBuffer());
    rows.push({ u: u.replace(BASE, "").slice(0, 90), status: r.status, kb: Math.round(b.length / 1024), dims: dims(b)?.join("x") || "?", type: r.headers.get("content-type"), cache: r.headers.get("cache-control"), pages: meta.pages.length, lazy: meta.loading || "-", hasDims: !!(meta.w && meta.h) });
  } catch (e) { rows.push({ u, status: 0, err: String(e).slice(0, 60) }); }
}
rows.sort((a, b) => (b.kb || 0) - (a.kb || 0));
console.log("largest 12:"); for (const r of rows.slice(0, 12)) console.log(JSON.stringify(r));
console.log("non-200:", rows.filter((r) => r.status !== 200).map((r) => `${r.status} ${r.u}`));
const local = rows.filter((r) => r.u.startsWith("/images/")); console.log("local images:", local.length, "total KB", local.reduce((a, r) => a + r.kb, 0), "avg KB", Math.round(local.reduce((a, r) => a + r.kb, 0) / local.length), ">200KB:", local.filter((r) => r.kb > 200).length);
console.log("local dims distinct:", [...new Set(local.map((r) => r.dims))], "types:", [...new Set(rows.map((r) => r.type))]);
console.log("external hosts:", [...new Set([...imgs.keys()].filter((u) => !u.startsWith(BASE)).map((u) => new URL(u).host))], "external count", [...imgs.keys()].filter((u) => !u.startsWith(BASE)).length);
console.log("cache header sample (local img):", local[0]?.cache);

// static assets
const home = P[0]; const assets = [...home.scripts, ...home.stylesheets.filter((s) => s.startsWith("/"))];
for (const a of assets) { const r = await fetch(BASE + a, { headers: { "Accept-Encoding": "gzip, br", "User-Agent": UA } }); const b = Buffer.from(await r.arrayBuffer()); console.log("ASSET", a, r.status, "decoded KB", Math.round(b.length / 1024), "enc", r.headers.get("content-encoding"), "cache", r.headers.get("cache-control"), "expires", r.headers.get("expires")); }
const r2 = await fetch(BASE + home.scripts[0], { headers: { "Accept-Encoding": "identity" } }); console.log("JS raw bytes KB", Math.round((await r2.arrayBuffer()).byteLength / 1024));

// head contents of home: icons / fonts
const hh = await (await fetch(BASE + "/", { headers: { "User-Agent": UA } })).text(); const head = hh.split("</head>")[0];
console.log("\nHOME HEAD link tags:"); for (const m of head.matchAll(/<link\b[^>]*>/g)) console.log(" ", m[0].slice(0, 170));
console.log("icon links:", (head.match(/rel="(shortcut )?icon"/g) || []).length, "apple-touch:", (head.match(/apple-touch-icon/g) || []).length, "| theme-color:", /theme-color/.test(head));

// context for claim words
for (const [path, re] of [["/about", /certified/i], ["/packages", /MBBS/], ["/doctors", /certified/i], ["/", /reviews?|rated|5\.0|stars?/i]]) { const p = P.find((x) => pathOf(x.url) === path); const m = p.mainText.match(re); if (m) { const i = p.mainText.search(re); console.log(`\nCLAIM ${path}:`, p.mainText.slice(Math.max(0, i - 110), i + 150)); } }
const hp = P[0]; console.log("\nHOME h2:", hp.h2.slice(0, 20));

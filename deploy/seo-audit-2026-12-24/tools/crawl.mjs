// READ-ONLY crawler for the Doconnect SEO audit. Only issues GET/HEAD requests to the live site.
import fs from "node:fs";
import path from "node:path";

const OUT = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"));
const BASE = "https://www.doconnect.org";
const UA_BOT = "Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";

async function get(url, { method = "GET", ua = UA_BOT, headers = {} } = {}) {
  const t0 = Date.now();
  try {
    const res = await fetch(url, { method, redirect: "manual", headers: { "User-Agent": ua, "Accept-Encoding": "gzip, br", ...headers } });
    const body = method === "HEAD" ? "" : await res.text();
    const h = {};
    for (const k of ["location", "content-type", "x-robots-tag", "cache-control", "content-encoding", "last-modified", "etag", "content-length", "server", "link", "strict-transport-security", "x-content-type-options"]) {
      if (res.headers.get(k)) h[k] = res.headers.get(k);
    }
    return { url, status: res.status, headers: h, body, ms: Date.now() - t0 };
  } catch (e) {
    return { url, status: 0, error: String(e), body: "", headers: {}, ms: Date.now() - t0 };
  }
}

const dec = (s) => (s || "").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
const attr = (tag, n) => { const m = tag.match(new RegExp(`\\s${n}="([^"]*)"`, "i")); return m ? dec(m[1]) : null; };

function analyse(html) {
  const headEnd = html.indexOf("</head>");
  const head = headEnd > -1 ? html.slice(0, headEnd) : html.slice(0, 20000);
  const body = headEnd > -1 ? html.slice(headEnd) : html;
  const tags = (s, re) => [...s.matchAll(re)].map((m) => m[0]);
  const titles = tags(head, /<title[^>]*>[\s\S]*?<\/title>/gi).map((t) => dec(t.replace(/<\/?title[^>]*>/gi, "").trim()));
  const metas = tags(head, /<meta\b[^>]*>/gi);
  const links = tags(head, /<link\b[^>]*>/gi);
  const meta = (k, v) => metas.filter((m) => attr(m, k) === v).map((m) => attr(m, "content"));
  const canon = links.filter((l) => attr(l, "rel") === "canonical").map((l) => attr(l, "href"));
  const h1 = tags(body, /<h1\b[\s\S]*?<\/h1>/gi).map((x) => dec(x.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()));
  const h2 = tags(body, /<h2\b[\s\S]*?<\/h2>/gi).map((x) => dec(x.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()));
  const h3count = (body.match(/<h3\b/gi) || []).length;
  // JSON-LD anywhere
  const ld = [];
  for (const m of html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)) {
    try { ld.push(JSON.parse(m[1])); } catch (e) { ld.push({ __parseError: String(e) }); }
  }
  // visible text
  const rootStart = body.indexOf('id="root"');
  const rootHtml = rootStart > -1 ? body.slice(rootStart) : body;
  const textHtml = rootHtml.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ");
  // main only (exclude header/footer/nav) for content size
  const mainM = textHtml.match(/<main\b[\s\S]*?<\/main>/i);
  const strip = (s) => dec(s.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
  const fullText = strip(textHtml);
  const mainText = mainM ? strip(mainM[0]) : "";
  const rootEmpty = /id="root"><\/div>/.test(html);
  // anchors in main and overall
  const anchors = tags(textHtml, /<a\b[^>]*>[\s\S]*?<\/a>/gi).map((a) => ({ href: attr(a, "href"), text: strip(a).slice(0, 90) }));
  const mainAnchors = mainM ? tags(mainM[0], /<a\b[^>]*>[\s\S]*?<\/a>/gi).map((a) => ({ href: attr(a, "href"), text: strip(a).slice(0, 90) })) : [];
  const imgs = tags(textHtml, /<img\b[^>]*>/gi).map((i) => ({ src: attr(i, "src"), alt: attr(i, "alt"), width: attr(i, "width"), height: attr(i, "height"), loading: attr(i, "loading"), fetchpriority: attr(i, "fetchpriority") || attr(i, "fetchPriority"), srcset: !!attr(i, "srcset") }));
  const hreflang = links.filter((l) => attr(l, "rel") === "alternate" && attr(l, "hreflang")).map((l) => attr(l, "hreflang") + "=" + attr(l, "href"));
  return {
    title: titles, description: meta("name", "description"), robots: meta("name", "robots"), canonical: canon,
    ogUrl: meta("property", "og:url"), ogTitle: meta("property", "og:title"), ogDesc: meta("property", "og:description"), ogImage: meta("property", "og:image"), ogType: meta("property", "og:type"),
    twTitle: meta("name", "twitter:title"), twImage: meta("name", "twitter:image"), geo: meta("name", "geo.position"), viewport: meta("name", "viewport"),
    lang: (html.match(/<html[^>]*\slang="([^"]*)"/i) || [])[1] || null, hreflang,
    h1, h2, h3count, ld, rootEmpty, fullWords: fullText ? fullText.split(" ").length : 0, mainWords: mainText ? mainText.split(" ").length : 0,
    mainText, anchors, mainAnchors, imgs, htmlBytes: html.length,
    scripts: tags(html, /<script\b[^>]*src="[^"]*"[^>]*>/gi).map((s) => attr(s, "src")),
    stylesheets: links.concat(tags(body, /<link\b[^>]*>/gi)).filter((l) => attr(l, "rel") === "stylesheet").map((l) => attr(l, "href")),
    preloads: links.filter((l) => attr(l, "rel") === "preload").map((l) => attr(l, "href")),
  };
}

// ---- sitemap ----
const sm = await get(`${BASE}/sitemap.xml`);
const urlBlocks = [...sm.body.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => m[1]);
const sitemap = urlBlocks.map((b) => ({
  loc: dec((b.match(/<loc>([^<]*)<\/loc>/) || [])[1]),
  lastmod: (b.match(/<lastmod>([^<]*)<\/lastmod>/) || [])[1] || null,
  changefreq: (b.match(/<changefreq>([^<]*)<\/changefreq>/) || [])[1] || null,
  priority: (b.match(/<priority>([^<]*)<\/priority>/) || [])[1] || null,
  images: [...b.matchAll(/<image:loc>([^<]*)<\/image:loc>/g)].map((m) => dec(m[1])),
}));

// ---- pages ----
const pages = [];
let i = 0;
async function worker(list) {
  for (const s of list) {
    const r = await get(s.loc);
    const a = r.status === 200 ? analyse(r.body) : null;
    pages.push({ url: s.loc, status: r.status, headers: r.headers, ms: r.ms, sitemap: s, ...(a || {}), bodySample: r.status !== 200 ? r.body.slice(0, 300) : undefined });
    i++;
  }
}
const q = [...sitemap];
await Promise.all([0, 1, 2, 3].map(() => worker({ *[Symbol.iterator]() { while (q.length) yield q.shift(); } })));
pages.sort((a, b) => sitemap.findIndex((s) => s.loc === a.url) - sitemap.findIndex((s) => s.loc === b.url));

// ---- probes ----
const probeUrls = [
  ["http apex", "http://doconnect.org/"], ["http www", "http://www.doconnect.org/"], ["https apex", "https://doconnect.org/"], ["https apex deep", "https://doconnect.org/about"],
  ["trailing slash", `${BASE}/about/`], ["blog trailing slash", `${BASE}/blog/`], ["home query", `${BASE}/?utm_source=x`], ["index.html", `${BASE}/index.html`], ["index.php", `${BASE}/index.php`],
  ["blog.php", `${BASE}/blog.php`], ["blog-post.php", `${BASE}/blog-post.php?slug=x`], ["contact.php", `${BASE}/contact.php`], ["location.php", `${BASE}/location.php`],
  ["about.html direct", `${BASE}/about.html`], ["app-shell.html direct", `${BASE}/app-shell.html`], ["uppercase", `${BASE}/About`], ["uppercase slug", `${BASE}/blog/Home-Visit-Doctor-Kandivali`],
  ["invalid slug borivali", `${BASE}/blog/home-visit-doctor-borivali`], ["unknown blog", `${BASE}/blog/nope-xyz`], ["unknown top", `${BASE}/nope-xyz`], ["unknown location", `${BASE}/locations/nope-xyz`], ["unknown service", `${BASE}/services/nope-xyz`],
  ["location alias kandivali", `${BASE}/locations/doctor-home-visit-kandivali-west`], ["blog kandivali west?", `${BASE}/blog/home-visit-doctor-kandivali-west`],
  ["robots.txt", `${BASE}/robots.txt`], ["llms.txt", `${BASE}/llms.txt`], ["sitemap.xml", `${BASE}/sitemap.xml`], ["sitemap_index", `${BASE}/sitemap_index.xml`], ["image sitemap", `${BASE}/image-sitemap.xml`],
  ["favicon", `${BASE}/favicon.ico`], ["manifest", `${BASE}/manifest.json`], ["admin", `${BASE}/admin/`], ["admin noslash", `${BASE}/admin`], ["api config", `${BASE}/api/config.php`], ["api config.sample", `${BASE}/api/config.sample.php`], ["api appointments", `${BASE}/api/appointments.php`],
  ["asset-manifest", `${BASE}/asset-manifest.json`], ["static dir", `${BASE}/static/`], [".git", `${BASE}/.git/config`], [".htaccess", `${BASE}/.htaccess`], ["error_pages", `${BASE}/error_pages/503.html`],
];
const probes = [];
for (const [label, u] of probeUrls) {
  const r = await get(u);
  const isHtml = (r.headers["content-type"] || "").includes("html");
  probes.push({ label, url: u, status: r.status, location: r.headers.location || null, ct: r.headers["content-type"] || null, xrobots: r.headers["x-robots-tag"] || null, cache: r.headers["cache-control"] || null, enc: r.headers["content-encoding"] || null, bytes: r.body.length, canonical: isHtml ? analyse(r.body).canonical : undefined, title: isHtml ? analyse(r.body).title : undefined, bodyHead: ["robots.txt", "llms.txt", "api config", "api config.sample", "api appointments", ".git", ".htaccess"].some((x) => label.startsWith(x)) ? r.body.slice(0, 160) : undefined });
}
const robots = (await get(`${BASE}/robots.txt`)).body;
const llms = (await get(`${BASE}/llms.txt`)).body;

// UA parity: normal browser UA vs Googlebot on 3 pages
const uaParity = [];
for (const u of [`${BASE}/`, `${BASE}/blog/home-visit-doctor-kandivali`]) {
  const a = analyse((await get(u, { ua: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/124 Safari/537.36" })).body);
  const b = analyse((await get(u)).body);
  uaParity.push({ u, same: JSON.stringify([a.title, a.canonical, a.h1]) === JSON.stringify([b.title, b.canonical, b.h1]) });
}

fs.writeFileSync(path.join(OUT, "crawl.json"), JSON.stringify({ when: new Date().toISOString(), sitemapHeaders: sm.headers, sitemapStatus: sm.status, sitemap, pages, probes, robots, llms, uaParity }, null, 1));
console.log(`sitemap URLs: ${sitemap.length}; pages crawled: ${pages.length}; probes: ${probes.length}; non-200 pages: ${pages.filter((p) => p.status !== 200).length}`);

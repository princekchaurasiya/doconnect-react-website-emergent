// Compare recovered production data with git data. READ-ONLY (reads repo, writes only into ./analysis/)
const fs = require("fs"), path = require("path"), vm = require("vm");
const R = __dirname;
const GIT = "C:/xampp/htdocs/doconnect-emergent/frontend/src/data";
const prodLoc = JSON.parse(fs.readFileSync(path.join(R, "data/locations.json"), "utf8"));
const prodPosts = JSON.parse(fs.readFileSync(path.join(R, "data/posts.json"), "utf8"));
const areaMap = JSON.parse(fs.readFileSync(path.join(R, "data/areaBlogMap.json"), "utf8"));
const services = JSON.parse(fs.readFileSync(path.join(R, "data/services.json"), "utf8"));

function loadEsm(files, exportsWanted) {
  let code = "";
  for (const f of files) {
    let t = fs.readFileSync(path.join(GIT, f), "utf8");
    t = t.replace(/^import .*$/gm, "").replace(/^export const /gm, "const ").replace(/^export default /gm, "const __default = ");
    code += t + "\n;\n";
  }
  code += `__out({${exportsWanted.join(",")}});`;
  let res = {};
  vm.runInNewContext(code, { __out: (o) => (res = o) });
  return res;
}
const gitLoc = loadEsm(["locations.js"], ["LOCATIONS"]).LOCATIONS;
let gitPosts;
try {
  gitPosts = loadEsm(["canadaPatientGuide.js", "posts.js"], ["POSTS"]).POSTS;
} catch (e) { console.error("git posts load err", e.message); gitPosts = []; }
let gitServices;
try { gitServices = loadEsm(["services.js"], ["SERVICES"]).SERVICES; } catch (e) { gitServices = []; }

const out = path.join(R, "analysis");
fs.mkdirSync(out, { recursive: true });

const norm = (o) => JSON.stringify(o);
const result = { counts: {}, locations: [], posts: [], services: [] };
result.counts = { prodLoc: prodLoc.length, gitLoc: gitLoc.length, prodPosts: prodPosts.length, gitPosts: gitPosts.length, prodServices: services.length, gitServices: gitServices.length };

// --- locations
for (const p of prodLoc) {
  const g = gitLoc.find((x) => x.slug === p.slug);
  const row = { slug: p.slug, url: `/locations/doctor-home-visit-${p.slug}`, title: p.title, h1: p.h1, metaDescription: p.metaDescription, inGit: !!g, identical: false, diffFields: [] };
  if (g) {
    for (const k of new Set([...Object.keys(p), ...Object.keys(g)])) if (norm(p[k]) !== norm(g[k])) row.diffFields.push(k);
    row.identical = row.diffFields.length === 0;
  }
  row.bodyParagraphs = (p.body || []).length;
  row.faqCount = (p.faq || []).length;
  row.words = [p.intro, ...(p.body || []), ...(p.faq || []).flatMap((f) => [f.q, f.a])].join(" ").split(/\s+/).length;
  result.locations.push(row);
}
for (const g of gitLoc) if (!prodLoc.find((x) => x.slug === g.slug)) result.locations.push({ slug: g.slug, inGit: true, inProd: false });

// --- posts
const wc = (post) => [post.title, post.excerpt, post.directAnswer || "", ...(post.sections || []).flatMap((s) => [s.h2, ...(s.paragraphs || []), ...(s.list || []), ...(s.table ? [...s.table.headers, ...s.table.rows.flat()] : [])]), ...(post.faq || []).flatMap((f) => [f.q, f.a])].join(" ").split(/\s+/).length;
for (const p of prodPosts) {
  const g = gitPosts.find((x) => x.slug === p.slug);
  const imageIsLocal = typeof p.image === "string" && p.image.startsWith("/");
  const row = { slug: p.slug, url: p.isResourceLink ? p.resourcePath : `/blog/${p.slug}`, title: p.title, metaDescription: p.metaDescription, category: p.category, date: p.date, updated: p.updated, readTime: p.readTime, image: p.image, imageLocal: imageIsLocal, imageAlt: p.imageAlt, hasDirectAnswer: !!p.directAnswer, sections: (p.sections || []).length, faq: (p.faq || []).length, hasTable: (p.sections || []).some((s) => s.table), words: wc(p), inGit: !!g, identical: false, diffFields: [] };
  if (g) {
    for (const k of new Set([...Object.keys(p), ...Object.keys(g)])) if (norm(p[k]) !== norm(g[k])) row.diffFields.push(k);
    row.identical = row.diffFields.length === 0;
  }
  result.posts.push(row);
}
for (const g of gitPosts) if (!prodPosts.find((x) => x.slug === g.slug)) result.posts.push({ slug: g.slug, inGit: true, inProd: false });

// --- services
for (const p of services) {
  const g = gitServices.find((x) => x.slug === p.slug);
  const row = { slug: p.slug, inGit: !!g, diffFields: [] };
  if (g) for (const k of new Set([...Object.keys(p), ...Object.keys(g)])) if (norm(p[k]) !== norm(g[k])) row.diffFields.push(k);
  row.identical = g ? row.diffFields.length === 0 : false;
  result.services.push(row);
}

result.areaBlogMap = areaMap;
fs.writeFileSync(path.join(out, "analysis.json"), JSON.stringify(result, null, 1));

// ---- validation against live sitemap
const sm = fs.readFileSync(path.join(R, "..", "prod-sitemap.xml"), "utf8");
const smUrls = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace("https://www.doconnect.org", ""));
const smBlog = smUrls.filter((u) => u.startsWith("/blog/")).map((u) => u.slice(6));
const smLoc = smUrls.filter((u) => u.startsWith("/locations/doctor-home-visit-")).map((u) => u.replace("/locations/doctor-home-visit-", ""));
const prodBlogSlugs = prodPosts.filter((p) => !p.isResourceLink).map((p) => p.slug);
console.log("COUNTS", result.counts);
console.log("sitemap blog", smBlog.length, "| recovered blog (excl teaser)", prodBlogSlugs.length);
console.log("in sitemap not recovered:", smBlog.filter((s) => !prodBlogSlugs.includes(s)));
console.log("recovered not in sitemap:", prodBlogSlugs.filter((s) => !smBlog.includes(s)));
console.log("sitemap loc", smLoc.length, "| recovered loc", prodLoc.length);
console.log("loc in sitemap not recovered:", smLoc.filter((s) => !prodLoc.find((l) => l.slug === s)));
console.log("loc recovered not in sitemap:", prodLoc.map((l) => l.slug).filter((s) => !smLoc.includes(s)));
const imgs = prodPosts.map((p) => p.image);
console.log("images total", imgs.length, "local", imgs.filter((i) => typeof i === "string" && i.startsWith("/")).length, "external", imgs.filter((i) => typeof i === "string" && i.startsWith("http")).length, "other", imgs.filter((i) => typeof i !== "string").length);
console.log("shared locations identical:", result.locations.filter((r) => r.inGit && r.identical).length, "/", result.locations.filter((r) => r.inGit).length);
console.log("shared posts identical:", result.posts.filter((r) => r.inGit && r.identical).length, "/", result.posts.filter((r) => r.inGit && r.inProd !== false).length);
console.log("services identical:", result.services.filter((r) => r.identical).length, "/", result.services.length);

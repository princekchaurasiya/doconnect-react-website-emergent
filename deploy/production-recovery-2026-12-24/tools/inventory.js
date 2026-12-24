const fs = require("fs"), path = require("path");
const a = JSON.parse(fs.readFileSync(path.join(__dirname, "analysis/analysis.json"), "utf8"));
const locs = JSON.parse(fs.readFileSync(path.join(__dirname, "data/locations.json"), "utf8"));
const esc = (s) => String(s).replace(/\|/g, "\\|");
let md = "";
md += "### Locations (12) — recovered values\n\n| # | URL | `<title>` | meta description | In git | Git vs prod |\n|---|-----|-----------|------------------|--------|-------------|\n";
locs.forEach((l, i) => {
  const r = a.locations.find((x) => x.slug === l.slug);
  const state = !r.inGit ? "**MISSING in git**" : r.identical ? "identical" : "differs: `" + r.diffFields.join("`, `") + "`";
  md += `| ${i + 1} | \`/locations/doctor-home-visit-${l.slug}\` | ${esc(l.title)} | ${esc(l.metaDescription)} | ${r.inGit ? "yes" : "no"} | ${state} |\n`;
});
md += "\n### Blog posts (45 entries; 44 indexable + 1 Canada teaser redirect)\n\n| # | URL slug | Title | Date / updated | Words | Image | In git | Git vs prod |\n|---|----------|-------|----------------|-------|-------|--------|-------------|\n";
a.posts.filter((p) => p.title).forEach((p, i) => {
  const state = !p.inGit ? "**MISSING in git**" : p.identical ? "identical" : "differs: `" + p.diffFields.join("`, `") + "`";
  const img = p.imageLocal ? "local `" + p.image + "`" : p.image.replace("https://images.unsplash.com/", "unsplash:").slice(0, 40) + "…";
  md += `| ${i + 1} | \`${p.slug}\` | ${esc(p.title)} | ${p.date} / ${p.updated} | ${p.words} | ${img} | ${p.inGit ? "yes" : "no"} | ${state} |\n`;
});
md += "\n### Post meta descriptions (recovered)\n\n";
a.posts.filter((p) => p.title && !p.inGit).forEach((p) => { md += `- \`${p.slug}\` — ${p.metaDescription}\n`; });
fs.writeFileSync(path.join(__dirname, "analysis/inventory.md"), md);
console.log(md.length, "chars");
const miss = a.posts.filter((p) => p.title && !p.inGit);
console.log("posts missing in git:", miss.length, "| words missing:", miss.reduce((s, p) => s + p.words, 0));
console.log("total words prod posts:", a.posts.filter((p) => p.title).reduce((s, p) => s + p.words, 0));
console.log("locations missing:", a.locations.filter((l) => !l.inGit).map((l) => l.slug));
console.log("new location words:", a.locations.filter((l) => !l.inGit).reduce((s, l) => s + l.words, 0));

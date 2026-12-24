/**
 * Evidence for the area-blog / location-page decision (audit items A1/A2).
 * Reads the real data modules (bundled with esbuild), normalises the area name, and reports how much of each
 * area blog is template text and whether its few area-specific sentences already exist on the location page.
 *
 *   node scripts/area-pair-analysis.mjs            # table
 *   node scripts/area-pair-analysis.mjs --json     # machine-readable
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "esbuild";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const tmp = path.join(root, ".prerender");
fs.mkdirSync(tmp, { recursive: true });
const entry = path.join(tmp, "pair-entry.js");
fs.writeFileSync(entry, `export { POSTS } from "${path.join(root, "src/data/posts.js").replace(/\\/g, "/")}";\nexport { LOCATIONS } from "${path.join(root, "src/data/locations.js").replace(/\\/g, "/")}";\nexport { AREA_BLOG_MAP } from "${path.join(root, "src/data/areaBlogMap.js").replace(/\\/g, "/")}";\n`);
const out = path.join(tmp, "pair-bundle.mjs");
await build({ entryPoints: [entry], outfile: out, bundle: true, platform: "node", format: "esm", loader: { ".js": "jsx" }, logLevel: "silent" });
const { POSTS, LOCATIONS, AREA_BLOG_MAP } = await import(pathToFileURL(out).href);
fs.rmSync(tmp, { recursive: true, force: true });

const sentences = (t) => t.split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter(Boolean);
const bySlug = Object.fromEntries(POSTS.map((p) => [p.slug, p]));
const blogText = (p) => [p.directAnswer, ...(p.sections || []).flatMap((s) => [s.h2, ...(s.paragraphs || []), ...(s.list || [])]), ...(p.faq || []).flatMap((f) => [f.q, f.a])].filter(Boolean);
const locText = (l) => [l.intro, ...(l.body || []), ...(l.faq || []).flatMap((f) => [f.q, f.a])].join(" ");

// The area name as it appears in the post text
const areaNames = (loc, post) => [...new Set([loc.name, post.title.replace(/^Home Visit Doctor in /, "")])];
const norm = (s, names) => { let r = s; for (const n of names.sort((a, b) => b.length - a.length)) r = r.split(n).join("{AREA}"); return r; };

const rows = [];
for (const loc of LOCATIONS) {
  const slug = AREA_BLOG_MAP[loc.slug]; const post = bySlug[slug]; if (!post) continue;
  const names = areaNames(loc, post);
  const lines = blogText(post).flatMap(sentences);
  const normalised = lines.map((s) => norm(s, names));
  rows.push({ loc, post, names, normalised, lines });
}
// template = sentences (normalised) that occur in at least 10 of the 12 posts
const df = new Map();
for (const r of rows) for (const s of new Set(r.normalised)) df.set(s, (df.get(s) || 0) + 1);
const result = rows.map((r) => {
  const specific = r.lines.filter((_, i) => (df.get(r.normalised[i]) || 0) < 10);
  const tmpl = r.lines.length - specific.length;
  const lt = locText(r.loc).toLowerCase();
  // place-like tokens in the area-specific sentences: capitalised words not at sentence start
  const covered = specific.map((s) => { const caps = [...s.matchAll(/(?<!^)(?<![.!?]\s)\b([A-Z][a-z]+(?:\s[A-Z][a-z]+)*)/g)].map((m) => m[1]).filter((w) => !["Doconnect", "Western", "Central", "Harbour", "Mumbai", "Andheri", "Borivali", "Bandra", "Call", "Not", "Ask", "Do", "Those", "Visits", "Use", "If", "The", "Book", "Also"].includes(w)); return { s, caps, inLocation: caps.length ? caps.every((c) => lt.includes(c.toLowerCase())) : null }; });
  return { slug: r.post.slug, loc: r.loc.slug, sentences: r.lines.length, templateSentences: tmpl, templateShare: +(tmpl / r.lines.length).toFixed(2), areaSpecific: specific.length, specificExamples: covered };
});

if (process.argv.includes("--json")) console.log(JSON.stringify(result, null, 1));
else {
  console.log("slug".padEnd(40), "sent", "tmpl", "share", "area-specific");
  for (const r of result) console.log(r.slug.padEnd(40), String(r.sentences).padStart(4), String(r.templateSentences).padStart(4), String(r.templateShare).padStart(5), r.areaSpecific);
  console.log("\nArea-specific sentences and whether their place names already appear on the location page:");
  for (const r of result) { console.log(`\n${r.slug}`); for (const c of r.specificExamples) console.log(`  [${c.inLocation === null ? "no place names" : c.inLocation ? "on location page" : "NOT on location page"}] ${c.s.slice(0, 160)}`); }
}

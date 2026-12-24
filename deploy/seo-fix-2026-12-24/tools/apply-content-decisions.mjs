/**
 * One-off, reviewable transformation used for the SEO fix branch (audit items A1/A2, E2).
 * Run from frontend/:  node ../deploy/seo-fix-2026-12-24/tools/apply-content-decisions.mjs
 *
 *  1. removes the 11 area articles that duplicate their location page (decision: 301 to the location page)
 *  2. replaces the Borivali article with a rewritten, differently-targeted guide (decision: retain + differentiate)
 *  3. drops the retired slugs from CLUSTER_POST_SLUGS
 *  4. swaps every images.unsplash.com URL for the self-hosted file produced by scripts/optimize-images.mjs
 *
 * The removed articles stay in git history (commit d65703d and earlier) and are listed in deploy/SEO-FIX-URL-DECISIONS.csv.
 */
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(process.cwd());
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
const write = (f, s) => fs.writeFileSync(path.join(root, f), s, "utf8");

const RETIRE = ["kandivali", "malad", "goregaon", "ram-mandir", "jogeshwari", "andheri-west", "andheri", "vile-parle", "santacruz", "khar", "bandra"].map((a) => `home-visit-doctor-${a}`);

let posts = read("src/data/posts.js");

// 1. remove objects: each top-level post starts with "  {\n    slug: \"x\"," and ends at the next "\n  },\n"
for (const slug of RETIRE) {
  const start = posts.indexOf(`  {\n    slug: "${slug}",`);
  if (start < 0) throw new Error(`post not found: ${slug}`);
  const end = posts.indexOf("\n  },\n", start);
  posts = posts.slice(0, start) + posts.slice(end + "\n  },\n".length);
}

// 2. Borivali: rewritten
{
  const slug = "home-visit-doctor-borivali-west";
  const start = posts.indexOf(`  {\n    slug: "${slug}",`);
  const end = posts.indexOf("\n  },\n", start) + "\n  },\n".length;
  const replacement = read("../deploy/seo-fix-2026-12-24/tools/borivali-post.txt");
  posts = posts.slice(0, start) + replacement + posts.slice(end);
}

// 3. cluster list
for (const slug of RETIRE) posts = posts.replace(`  "${slug}",\n`, "");

// 4. stock images
const STOCK = {
  "1576091160399-112ba8d25d1d": "hero", "1581056771107-24ca5f033842": "elderly", "1504439468489-c8920d796a29": "stethoscope",
  "1666214280557-f1b5022eb634": "consult", "1584820927498-cfe5211fd8bf": "nurse", "1579154204601-01588f351e67": "lab",
  "1571019613454-1cb2f99b2d8b": "physio", "1570168007204-dfb528c6958f": "mumbai", "1576765608535-5f04d1e3f289": "care",
  "1584515933487-779824d29309": "doctor-tablet", "1584432810601-6c7f27d2362b": "stock-1584432810601",
  "1550831107-1553da8c8464": "stock-1550831107", "1638202993928-7267aad84c31": "stock-1638202993928",
  "1579684385127-1ef15d508118": "stock-1579684385127", "1576091160550-2173dba999ef": "canada-guide",
};
const swap = (s) => s.replace(/https:\/\/images\.unsplash\.com\/photo-([0-9a-f-]+)\?[^"'`\s]*/g, (m, id) => {
  if (!STOCK[id]) throw new Error(`unknown unsplash id ${id}`);
  return `/images/stock/${STOCK[id]}.jpg`;
});
write("src/data/posts.js", swap(posts));
for (const f of ["src/data/site.js", "src/data/canadaPatientGuide.js"]) write(f, swap(read(f)));

console.log("done");

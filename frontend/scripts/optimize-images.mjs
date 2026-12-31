/**
 * Image pipeline (audit item E2): self-hosted, compressed, responsive images with real dimensions.
 *
 *   node scripts/optimize-images.mjs            # (re)generate everything, download missing stock sources
 *   node scripts/optimize-images.mjs --check    # fail if a source has no generated variants / manifest entry
 *
 * Inputs
 *   - image-src/stock/<name>.jpg : originals of the stock photos formerly hot-linked from images.unsplash.com.
 *     Fetched once from the Unsplash CDN at ~2000px and then committed, so builds never depend on Unsplash.
 *     Licence: Unsplash License (free for commercial use, no attribution required) - https://unsplash.com/license
 *   - public/images/blog/*.jpg and public/images/dr-anoop-jaiswar.jpeg : existing local images.
 *
 * Outputs (public/images/...)
 *   <name>-<w>.avif / .webp for several widths, plus a JPEG fallback (stock only) used for og:image / JSON-LD.
 *   src/data/imageManifest.json maps the fallback URL to the REAL pixel size of every variant, which the
 *   <Picture/> component uses for width / height / srcset. Nothing is hard-coded.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pub = path.join(root, "public");
const srcDir = path.join(root, "image-src", "stock");
const manifestFile = path.join(root, "src", "data", "imageManifest.json");
const checkOnly = process.argv.includes("--check");

// name -> Unsplash photo id (the exact photos the site used before; unchanged visually)
export const STOCK = {
  hero: "1576091160399-112ba8d25d1d",
  elderly: "1581056771107-24ca5f033842",
  stethoscope: "1504439468489-c8920d796a29",
  consult: "1666214280557-f1b5022eb634",
  nurse: "1584820927498-cfe5211fd8bf",
  lab: "1579154204601-01588f351e67",
  physio: "1571019613454-1cb2f99b2d8b",
  mumbai: "1570168007204-dfb528c6958f",
  care: "1576765608535-5f04d1e3f289",
  "doctor-tablet": "1584515933487-779824d29309",
  "stock-1584432810601": "1584432810601-6c7f27d2362b",
  "stock-1550831107": "1550831107-1553da8c8464",
  "stock-1638202993928": "1638202993928-7267aad84c31",
  "stock-1579684385127": "1579684385127-1ef15d508118",
  "canada-guide": "1576091160550-2173dba999ef",
};

const STOCK_WIDTHS = [480, 800, 1200, 1600];
const BLOG_WIDTHS = [480, 960];
const AVIF = { quality: 50, effort: 6 };
const WEBP = { quality: 72, effort: 5 };

async function download(name, id) {
  const file = path.join(srcDir, `${name}.jpg`);
  if (fs.existsSync(file)) return file;
  if (checkOnly) throw new Error(`missing source ${file}`);
  const url = `https://images.unsplash.com/photo-${id}?fm=jpg&q=88&w=2000`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`download ${url}: ${res.status}`);
  fs.mkdirSync(srcDir, { recursive: true });
  fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  console.log("downloaded", name);
  return file;
}

async function variants({ input, outDirRel, base, widths, fallback }) {
  const meta = await sharp(input).metadata();
  const sizes = [];
  const outDir = path.join(pub, outDirRel);
  fs.mkdirSync(outDir, { recursive: true });
  const usable = widths.filter((w) => w <= meta.width);
  if (!usable.length || usable[usable.length - 1] < meta.width * 0.9) usable.push(Math.min(meta.width, widths[widths.length - 1]));
  for (const w of [...new Set(usable)]) {
    const resized = () => sharp(input).rotate().resize({ width: w, withoutEnlargement: true });
    const avif = path.join(outDir, `${base}-${w}.avif`);
    const webp = path.join(outDir, `${base}-${w}.webp`);
    const fresh = (f) => fs.existsSync(f) && fs.statSync(f).mtimeMs >= fs.statSync(input).mtimeMs; // skip unchanged
    if (!checkOnly) {
      if (!fresh(avif)) await resized().avif(AVIF).toFile(avif);
      if (!fresh(webp)) await resized().webp(WEBP).toFile(webp);
    } else if (!fs.existsSync(avif) || !fs.existsSync(webp)) throw new Error(`missing variants for ${base}-${w}`);
    const m = await sharp(webp).metadata();
    sizes.push({ w: m.width, h: m.height, avifBytes: fs.statSync(avif).size, webpBytes: fs.statSync(webp).size });
  }
  let fb = null;
  if (fallback) {
    const file = path.join(outDir, `${base}.jpg`);
    if (!checkOnly) await sharp(input).rotate().resize({ width: 1200, withoutEnlargement: true }).jpeg({ quality: 78, mozjpeg: true, progressive: true }).toFile(file);
    const m = await sharp(file).metadata();
    fb = { w: m.width, h: m.height, bytes: fs.statSync(file).size };
  }
  return { sizes, fallback: fb, original: { w: meta.width, h: meta.height } };
}

const manifest = {};

for (const [name, id] of Object.entries(STOCK)) {
  const input = await download(name, id);
  const v = await variants({ input, outDirRel: "images/stock", base: name, widths: STOCK_WIDTHS, fallback: true });
  manifest[`/images/stock/${name}.jpg`] = { dir: "/images/stock", base: name, width: v.fallback.w, height: v.fallback.h, widths: v.sizes.map(({ w, h }) => ({ w, h })) };
}

const blogDir = path.join(pub, "images", "blog");
for (const file of fs.readdirSync(blogDir).filter((f) => /\.jpe?g$/i.test(f))) {
  const base = file.replace(/\.jpe?g$/i, "");
  const v = await variants({ input: path.join(blogDir, file), outDirRel: "images/blog", base, widths: BLOG_WIDTHS, fallback: false });
  manifest[`/images/blog/${file}`] = { dir: "/images/blog", base, width: v.original.w, height: v.original.h, widths: v.sizes.map(({ w, h }) => ({ w, h })) };
}

// Team portraits (prepared by scripts/make-team-photos.mjs into image-src/team/)
for (const name of ["prince-chaurasiya", "priyanka-gupta", "swaroop-choudhari", "purvi-aswani-mishra", "anupam-shukla", "deepak-bhaskar", "anuj-s-tiwari"]) {
  const v = await variants({ input: path.join(root, "image-src", "team", `${name}.jpg`), outDirRel: "images/team", base: name, widths: [420, 640, 960], fallback: true });
  manifest[`/images/team/${name}.jpg`] = { dir: "/images/team", base: name, width: v.fallback.w, height: v.fallback.h, widths: v.sizes.map(({ w, h }) => ({ w, h })) };
}

{
  const file = "dr-anoop-jaiswar.jpeg";
  const v = await variants({ input: path.join(pub, "images", file), outDirRel: "images", base: "dr-anoop-jaiswar", widths: [480, 800], fallback: false });
  manifest[`/images/${file}`] = { dir: "/images", base: "dr-anoop-jaiswar", width: v.original.w, height: v.original.h, widths: v.sizes.map(({ w, h }) => ({ w, h })) };
}

const json = JSON.stringify(manifest, null, 1) + "\n";
if (checkOnly) {
  if (!fs.existsSync(manifestFile) || fs.readFileSync(manifestFile, "utf8") !== json) { console.error("imageManifest.json is out of date; run node scripts/optimize-images.mjs"); process.exit(1); }
  console.log(`image manifest OK (${Object.keys(manifest).length} images)`);
} else {
  fs.writeFileSync(manifestFile, json);
  console.log(`wrote ${path.relative(root, manifestFile)} (${Object.keys(manifest).length} images)`);
}

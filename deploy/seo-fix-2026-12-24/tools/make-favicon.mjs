// Generates the favicon set (audit item "missing favicon") from one SVG: a neutral monogram - white "D" on the
// site's theme teal (#0F766E, the same value as <meta name="theme-color">).
// PLACEHOLDER BRAND ASSET: the business has not supplied a logo. Replace public/favicon.svg (and re-run) when it does.
// Run from frontend/:  node ../deploy/seo-fix-2026-12-24/tools/make-favicon.mjs
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";

const sharp = createRequire(path.resolve("package.json"))("sharp");
const pub = path.resolve("public");

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
  <rect width="64" height="64" rx="14" fill="#0F766E"/>
  <path d="M21 14h12c11 0 18 7 18 18s-7 18-18 18H21V14zm9 8v20h3c6 0 10-4 10-10s-4-10-10-10h-3z" fill="#ffffff" fill-rule="evenodd"/>
</svg>
`;
fs.writeFileSync(path.join(pub, "favicon.svg"), svg);

const png = (size) => sharp(Buffer.from(svg), { density: 384 }).resize(size, size).png({ compressionLevel: 9 }).toBuffer();
fs.writeFileSync(path.join(pub, "favicon-32.png"), await png(32));
fs.writeFileSync(path.join(pub, "apple-touch-icon.png"), await png(180));

// favicon.ico: ICO container holding PNG images (16 and 32 px) - supported by all current browsers.
const imgs = [await png(16), await png(32)];
const sizes = [16, 32];
const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(imgs.length, 4);
let offset = 6 + 16 * imgs.length;
const dir = imgs.map((img, i) => {
  const e = Buffer.alloc(16);
  e.writeUInt8(sizes[i], 0); e.writeUInt8(sizes[i], 1); e.writeUInt8(0, 2); e.writeUInt8(0, 3);
  e.writeUInt16LE(1, 4); e.writeUInt16LE(32, 6); e.writeUInt32LE(img.length, 8); e.writeUInt32LE(offset, 12);
  offset += img.length;
  return e;
});
fs.writeFileSync(path.join(pub, "favicon.ico"), Buffer.concat([header, ...dir, ...imgs]));
console.log("wrote favicon.svg, favicon.ico, favicon-32.png, apple-touch-icon.png");

// Renders the title card for the rewritten Borivali article in the same layout as the other blog cards
// (1200x675, "DOCONNECT / Western line · Borivali to Bandra / title / phone / address").
// Run from frontend/:  node ../deploy/seo-fix-2026-12-24/tools/make-borivali-card.mjs
import { createRequire } from "node:module";
import path from "node:path";

const sharp = createRequire(path.resolve("package.json"))("sharp");
const out = path.resolve("public/images/blog/home-doctor-visit-borivali-what-to-expect.jpg");
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675" viewBox="0 0 1200 675">
  <rect width="1200" height="675" fill="#F4F6F5"/>
  <rect width="1200" height="9" fill="#1E3A34"/>
  <rect width="19" height="675" fill="#1E3A34"/>
  <text x="56" y="76" font-family="Segoe UI, Arial, sans-serif" font-size="27" font-weight="700" fill="#1E3A34">DOCONNECT</text>
  <text x="56" y="116" font-family="Segoe UI, Arial, sans-serif" font-size="27" fill="#3A4656">Western line  ·  Borivali to Bandra</text>
  <text font-family="Georgia, 'Times New Roman', serif" font-size="68" font-weight="700" fill="#101828">
    <tspan x="56" y="236">Home Doctor Visit in</tspan>
    <tspan x="56" y="318">Borivali: What to Expect</tspan>
  </text>
  <text x="56" y="612" font-family="Segoe UI, Arial, sans-serif" font-size="27" font-weight="700" fill="#101828">084248 45423</text>
  <text x="320" y="612" font-family="Segoe UI, Arial, sans-serif" font-size="27" fill="#3A4656">Andheri West, Mumbai 400053</text>
  <rect x="1040" y="560" width="118" height="96" fill="#1E3A34"/>
</svg>`;
await sharp(Buffer.from(svg)).jpeg({ quality: 82, mozjpeg: true }).toFile(out);
console.log("wrote", out);

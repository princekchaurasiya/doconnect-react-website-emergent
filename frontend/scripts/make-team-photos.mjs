// Prepares the team portraits (co-founder / doctor panel). Crop + gentle tone only: no retouching, no
// regeneration, face / expression / proportions untouched. All outputs are 4:5 to match Dr. Anoop's portrait card.
// Run from frontend/:  node scripts/make-team-photos.mjs
// Inputs (kept in image-src/team/): the originals supplied by the business.
import path from "node:path";
import sharp from "sharp";

const dir = path.resolve("image-src/team");

const JOBS = [
  // name, source, crop box in source pixels (4:5), output width
  { out: "prince-chaurasiya", src: "prince-original.jpg", box: { left: 93, top: 40, width: 800, height: 1000 }, width: 1000 },
  { out: "priyanka-gupta", src: "priyanka-poster-original.jpg", box: { left: 0, top: 10, width: 420, height: 525 }, width: 420 },
  { out: "swaroop-choudhari", src: "swaroop-original.jpg", box: { left: 150, top: 60, width: 1900, height: 2375 }, width: 1200 },
  { out: "purvi-aswani-mishra", src: "purvi-original.jpg", box: { left: 125, top: 0, width: 1004, height: 1254 }, width: 1000 },
  { out: "anupam-shukla", src: "anupam-original.jpg", box: { left: 44, top: 0, width: 408, height: 510 }, width: 408 },
  { out: "deepak-bhaskar", src: "deepak-original.jpg", box: { left: 5, top: 0, width: 231, height: 289 }, width: 231 },
];

for (const j of JOBS) {
  await sharp(path.join(dir, j.src))
    .rotate()
    .extract(j.box)
    .resize({ width: j.width, withoutEnlargement: true })
    .modulate({ brightness: 1.03, saturation: 1.05 })
    .sharpen({ sigma: 0.6 })
    .jpeg({ quality: 90, mozjpeg: true })
    .toFile(path.join(dir, `${j.out}.jpg`));
  const m = await sharp(path.join(dir, `${j.out}.jpg`)).metadata();
  console.log(j.out, m.width, "x", m.height);
}

/**
 * Makes the alt text of every stock photo describe what the picture actually shows.
 * Before: alts described the article topic ("Thermometer showing fever temperature", "Doctor checking an elderly
 * patient's blood pressure at home", "Doconnect doctor consulting a patient...") over generic stock photos that show
 * something else (an operating theatre, a nurse standing, a smartphone). That is misleading for screen-reader
 * users and implies the pictures show Doconnect staff/visits, which they do not.
 * Run from frontend/:  node ../deploy/seo-fix-2026-12-24/tools/fix-stock-alts.mjs
 */
import fs from "node:fs";

const ALT = {
  hero: "A doctor in a white coat with a stethoscope holding a smartphone",
  elderly: "A doctor talking with an older patient seated on a hospital bed",
  stethoscope: "Surgeons working in an operating theatre",
  consult: "Two doctors reviewing scan images on a monitor",
  nurse: "Hands in blue medical gloves",
  lab: "A laboratory with sample-testing equipment",
  physio: "A woman doing a floor exercise on a mat",
  mumbai: "The Gateway of India in Mumbai at sunset",
  care: "A doctor talking with an older woman",
  "doctor-tablet": "Two people holding hands in a comforting gesture",
  "stock-1584432810601": "A nurse in uniform with a stethoscope standing with her hands clasped",
  "stock-1550831107": "A surgeon in a mask and scrubs in an operating theatre",
  "stock-1638202993928": "A hand holding a stethoscope against a white coat",
  "stock-1579684385127": "A surgical team seen from below in an operating theatre",
  "canada-guide": "A person typing on a laptop with a stethoscope on the desk",
};

let posts = fs.readFileSync("src/data/posts.js", "utf8");
let n = 0;
posts = posts.replace(/(image: "\/images\/stock\/([^"]+)\.jpg",\s*imageAlt: )"[^"]*"/g, (m, pre, name) => {
  if (!ALT[name]) throw new Error(`no alt for ${name}`);
  n += 1;
  return `${pre}${JSON.stringify(ALT[name])}`;
});
fs.writeFileSync("src/data/posts.js", posts);

let site = fs.readFileSync("src/data/site.js", "utf8");
const KEYS = { hero: "heroAlt", elderly: "elderlyAlt", stethoscope: "stethoscopeAlt", consult: "consultAlt", nurse: "nurseAlt", lab: "labAlt", physio: "physioAlt", mumbai: "mumbaiAlt", care: "careAlt", "doctor-tablet": "doctorTabletAlt" };
for (const [name, key] of Object.entries(KEYS)) {
  const re = new RegExp(`(${key}:\\s*)"[^"]*"`);
  if (!re.test(site)) throw new Error(`site.js missing ${key}`);
  site = site.replace(re, `$1${JSON.stringify(ALT[name])}`);
}
fs.writeFileSync("src/data/site.js", site);

let canada = fs.readFileSync("src/data/canadaPatientGuide.js", "utf8");
canada = canada.replace(/(image: "\/images\/stock\/canada-guide\.jpg",\s*imageAlt: )"[^"]*"/, `$1${JSON.stringify(ALT["canada-guide"])}`);
fs.writeFileSync("src/data/canadaPatientGuide.js", canada);
console.log(`updated ${n} article alts + site IMAGES alts`);

/**
 * Regenerates frontend/src/data/{locations,posts,services,areaBlogMap,doctorOnCall}.js
 * from the content recovered from the production bundle (data/*.json).
 *
 * Content is copied verbatim ([R] recovered). Nothing is paraphrased or invented.
 *
 *   node deploy/production-recovery-2026-12-24/tools/restore-data.mjs
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const here = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(here, "..", "data");
const outDir = path.join(here, "..", "..", "..", "frontend", "src", "data");

const read = (f) => JSON.parse(fs.readFileSync(path.join(dataDir, f), "utf8"));
const IDENT = /^[A-Za-z_$][A-Za-z0-9_$]*$/;

/** Serialise to readable JS (unquoted identifier keys, JSON strings, 2-space indent). */
function ser(value, depth = 0) {
  const pad = "  ".repeat(depth);
  const pad1 = "  ".repeat(depth + 1);
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) {
    if (value.length === 0) return "[]";
    const simple = value.every((v) => typeof v === "string" || typeof v === "number");
    if (simple && JSON.stringify(value).length < 90) return JSON.stringify(value);
    return `[\n${value.map((v) => pad1 + ser(v, depth + 1)).join(",\n")},\n${pad}]`;
  }
  const keys = Object.keys(value);
  if (keys.length === 0) return "{}";
  const body = keys.map((k) => {
    const key = IDENT.test(k) ? k : JSON.stringify(k);
    return `${pad1}${key}: ${ser(value[k], depth + 1)}`;
  });
  return `{\n${body.join(",\n")},\n${pad}}`;
}

const header = (what) =>
  `// ${what}\n// Restored verbatim from the content recovered from the production bundle\n` +
  `// (main.7707e394.js). See deploy/production-recovery-2026-12-24/RECOVERY-REPORT.md.\n` +
  `// Regenerate with: node deploy/production-recovery-2026-12-24/tools/restore-data.mjs\n\n`;

function write(name, text) {
  fs.writeFileSync(path.join(outDir, name), text, "utf8");
  console.log("wrote", name, `${text.length} chars`);
}

// ---------- locations ----------
const locations = read("locations.json");
write(
  "locations.js",
  header("Location landing pages (12). Order = production display order (Borivali to Bandra).") +
    `export const LOCATIONS = ${ser(locations)};\n\n` +
    "export const locationPath = (slug) => `/locations/doctor-home-visit-${slug}`;\n",
);

// ---------- area -> blog map ----------
const areaBlogMap = read("areaBlogMap.json");
write(
  "areaBlogMap.js",
  header("Location slug -> area home-visit guide (blog slug).") +
    `export const AREA_BLOG_MAP = ${ser(areaBlogMap)};\n`,
);

// ---------- posts ----------
const posts = read("posts.json");
if (posts[0].slug !== "canada-patients-healthcare-india-guide" || !posts[0].isResourceLink) {
  throw new Error("Expected the Canada teaser as first post");
}
const rest = posts.slice(1);
// Production order is: teaser, 6 long articles, 27 "cluster" guides (bundle const `fm`), 11 earlier posts.
const clusterSlugs = posts.slice(7, 34).map((p) => p.slug);
if (clusterSlugs[0] !== "doctor-at-home-mumbai" || clusterSlugs[26] !== "home-visit-doctor-bandra") {
  throw new Error("Cluster slice no longer matches production order");
}
write(
  "posts.js",
  `import { blogTeaser } from "./canadaPatientGuide";\n\n` +
    header("Blog posts (1 Canada teaser + 44 indexable articles).") +
    `export const POSTS = [\n  blogTeaser,\n${rest.map((p) => "  " + ser(p, 1)).join(",\n")},\n];\n\n` +
    "export const postPath = (slug) => `/blog/${slug}`;\n\n" +
    "// The 27 guides listed on /doctor-home-visit-mumbai (\"Guides in this cluster\"), in production order.\n" +
    `export const CLUSTER_POST_SLUGS = ${ser(clusterSlugs)};\n`,
);

// ---------- services ----------
const services = read("services.json");
write(
  "services.js",
  header("Services (10).") +
    `export const SERVICES = ${ser(services)};\n\n` +
    "export const SERVICES_NAV = SERVICES.map((s) => ({\n  name: s.name,\n  to: `/services/${s.slug}`,\n}));\n",
);

// ---------- doctor on call ----------
const steps = read("doctorOnCallSteps.json").steps;
const faq = [
  {
    q: "What is a doctor on call in Mumbai?",
    a: "It is a doctor you can phone at any hour. Doconnect listens, then sends a doctor home if the problem can be assessed there. Emergencies are directed to hospital.",
  },
  {
    q: "Is the phone line open at night?",
    a: "Yes. Call 084248 45423 any time, including Sundays. A night call is still screened. Not every call becomes a visit.",
  },
  {
    q: "Which suburbs do you reach?",
    a: "Only the Western line, from Borivali to Bandra. Not the Central line. Not the Harbour line.",
  },
  {
    q: "Will I be told the price first?",
    a: "Yes. The visit price is said on the call, before the doctor travels. Procedures and pharmacy medicines are named separately.",
  },
  {
    q: "Can a relative outside Mumbai book this?",
    a: "Yes. A son or daughter can call, approve the visit, and ask for an update after the doctor leaves.",
  },
];
write(
  "doctorOnCall.js",
  header("Doctor-on-call landing page data (bundle constants `np` and `tp`).") +
    `export const DOCTOR_ON_CALL_STEPS = ${ser(steps)};\n\nexport const DOCTOR_ON_CALL_FAQ = ${ser(faq)};\n`,
);

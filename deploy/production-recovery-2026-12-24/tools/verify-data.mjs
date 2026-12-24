/**
 * Verifies the restored frontend/src/data modules are deep-equal to the recovered production data.
 *   node deploy/production-recovery-2026-12-24/tools/verify-data.mjs
 */
import fs from "fs";
import path from "path";
import vm from "vm";
import assert from "assert";
import { fileURLToPath } from "url";

const here = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(here, "..", "data");
const srcData = path.join(here, "..", "..", "..", "frontend", "src", "data");
const json = (f) => JSON.parse(fs.readFileSync(path.join(dataDir, f), "utf8"));

/** Evaluate an ES module's text in a sandbox; returns its exports. */
function load(file, injected = {}) {
  let code = fs.readFileSync(path.join(srcData, file), "utf8");
  code = code.replace(/^import .*$/gm, "");
  const names = [];
  code = code.replace(/^export (const|function) (\w+)/gm, (_m, kind, name) => {
    names.push(name);
    return `${kind} ${name}`;
  });
  code += `\n;__exports = { ${names.join(", ")} };`;
  const ctx = vm.createContext({ ...injected, __exports: null });
  vm.runInContext(code, ctx);
  return ctx.__exports;
}

const norm = (v) => JSON.parse(JSON.stringify(v));
let failures = 0;
const check = (label, fn) => {
  try {
    fn();
    console.log("  OK   ", label);
  } catch (e) {
    failures++;
    console.log("  FAIL ", label, "-", String(e.message).split("\n")[0]);
  }
};

const posts = json("posts.json");
const teaser = load("canadaPatientGuide.js", {}).blogTeaser;

check("locations: 12/12 deep-equal", () => {
  const { LOCATIONS } = load("locations.js");
  assert.equal(LOCATIONS.length, 12);
  assert.deepStrictEqual(norm(LOCATIONS), json("locations.json"));
});
check("services: 10/10 deep-equal", () => {
  const { SERVICES } = load("services.js");
  assert.equal(SERVICES.length, 10);
  assert.deepStrictEqual(norm(SERVICES), json("services.json"));
});
check("posts: 45/45 deep-equal (teaser from canadaPatientGuide.js)", () => {
  const { POSTS } = load("posts.js", { blogTeaser: teaser });
  assert.equal(POSTS.length, 45);
  assert.deepStrictEqual(norm(POSTS), posts);
});
check("posts: 44 indexable slugs unique", () => {
  const { POSTS } = load("posts.js", { blogTeaser: teaser });
  const slugs = POSTS.filter((p) => !p.isResourceLink).map((p) => p.slug);
  assert.equal(slugs.length, 44);
  assert.equal(new Set(slugs).size, 44);
});
check("areaBlogMap deep-equal", () => {
  assert.deepStrictEqual(norm(load("areaBlogMap.js").AREA_BLOG_MAP), json("areaBlogMap.json"));
});
check("every area blog slug exists as a post", () => {
  const { AREA_BLOG_MAP } = load("areaBlogMap.js");
  const slugs = new Set(posts.map((p) => p.slug));
  for (const [loc, slug] of Object.entries(AREA_BLOG_MAP)) assert.ok(slugs.has(slug), `${loc} -> ${slug}`);
});
check("doctor-on-call steps+faq equal compiled bundle constants", () => {
  const { DOCTOR_ON_CALL_STEPS, DOCTOR_ON_CALL_FAQ } = load("doctorOnCall.js");
  assert.deepStrictEqual(norm(DOCTOR_ON_CALL_STEPS), json("doctorOnCallSteps.json").steps);
  const compiled = fs.readFileSync(path.join(here, "..", "compiled", "tp__DoctorOnCall_data.compiled.js"), "utf8");
  const tp = vm.runInNewContext(compiled.replace(/^\s*tp=/, "(") + ")");
  assert.deepStrictEqual(norm(DOCTOR_ON_CALL_FAQ), norm(tp));
});

console.log(failures ? `\n${failures} check(s) FAILED` : "\nAll checks passed");
process.exit(failures ? 1 : 0);

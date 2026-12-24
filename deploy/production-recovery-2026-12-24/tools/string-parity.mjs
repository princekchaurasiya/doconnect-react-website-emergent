/**
 * Lists user-visible strings that exist in a compiled production component but NOT in the
 * current frontend/src sources. Used to find copy that still needs restoring.
 *
 *   node deploy/production-recovery-2026-12-24/tools/string-parity.mjs [ComponentFileSubstring]
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const here = path.dirname(fileURLToPath(import.meta.url));
const compiledDir = path.join(here, "..", "compiled");
const src = path.join(here, "..", "..", "..", "frontend", "src");

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (/\.(jsx?|json)$/.test(e.name)) out.push(p);
  }
  return out;
}

const norm = (s) =>
  s
    .replace(/\\u2014/g, "\u2014")
    .replace(/&apos;|&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/\{" "\}/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const corpus = walk(src)
  .map((f) => fs.readFileSync(f, "utf8"))
  .join("\n");
const hay = norm(corpus);
// also a version with JSX text/expr braces removed so "Call {SITE.phoneDisplay}" style splits still match pieces
const filter = process.argv[2];
let total = 0;

for (const file of fs.readdirSync(compiledDir).filter((f) => f.endsWith(".compiled.js"))) {
  if (filter && !file.includes(filter)) continue;
  const code = fs.readFileSync(path.join(compiledDir, file), "utf8");
  const strings = new Set();
  const re = /"((?:[^"\\\n]|\\.)*)"|`((?:[^`\\]|\\.)*)`/g;
  let m;
  while ((m = re.exec(code))) {
    let s = m[1] ?? m[2];
    if (s == null) continue;
    try {
      s = m[1] != null ? JSON.parse(`"${s}"`) : s.replace(/\\u2014/g, "\u2014");
    } catch {
      continue;
    }
    if (s.includes("${")) continue; // template with expressions
    // user-visible heuristics: contains a space, a letter, length >= 18, not a className / path
    if (s.length < 18 || !/\s/.test(s) || /^(?:[a-z0-9:\/\[\]\-\._%#&\s,()!+*'"=]+)$/.test(s) && /\b(?:flex|px-|py-|text-|bg-|border|rounded|hover:|grid|mt-|mx-|max-w)/.test(s)) continue;
    strings.add(s);
  }
  const missing = [...strings].filter((s) => !hay.includes(norm(s)));
  total += missing.length;
  console.log(`\n=== ${file}: ${strings.size} strings, ${missing.length} not found in src`);
  for (const s of missing) console.log("  -", s.length > 220 ? s.slice(0, 220) + "…" : s);
}
console.log(`\nTOTAL not found: ${total}`);

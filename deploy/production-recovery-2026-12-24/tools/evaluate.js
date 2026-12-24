// Evaluate ONLY the data-building statements of the production bundle in a stubbed sandbox.
// Output = real runtime values (locations, posts, services...). READ-ONLY; writes into ./data/.
const fs = require("fs"), path = require("path"), vm = require("vm");
const FE = "C:/xampp/htdocs/doconnect-emergent/frontend/node_modules";
const acorn = require(FE + "/acorn");
const src = fs.readFileSync(path.join(__dirname, "..", "main.7707e394.js"), "utf8");
const ast = acorn.parse(src, { ecmaVersion: "latest", sourceType: "script" });

function rec(n, cb, parent) { if (!n || typeof n.type !== "string") return; cb(n, parent); for (const k of Object.keys(n)) { const v = n[k]; if (Array.isArray(v)) v.forEach((x) => rec(x, cb, n)); else if (v && typeof v.type === "string") rec(v, cb, n); } }

// Find the block whose body contains the data statements (declaration containing `Do` at ~329722)
let block = null;
rec(ast, (n) => {
  if ((n.type === "BlockStatement" || n.type === "Program") && Array.isArray(n.body)) {
    if (n.body.some((s) => s.start <= 329722 && s.end >= 329722)) {
      if (!block || n.end - n.start < block.end - block.start) block = n;
    }
  }
});
console.log("block", block.type, block.start, block.end, "stmts", block.body.length);

// Take statements in the data zone [329000, 625006) (before React components start at Home wm=625006)
const LO = 329000, HI = 625006;
const stmts = block.body.filter((s) => s.start >= LO && s.end <= HI);
console.log("data-zone statements", stmts.length);
const code = stmts.map((s) => src.slice(s.start, s.end)).join("\n;\n");
fs.writeFileSync(path.join(__dirname, "data-zone.compiled.js"), code);

// permissive sandbox
const store = Object.create(null);
function stub(name) {
  const f = function () {};
  return new Proxy(f, {
    get: (t, k) => (k === Symbol.toPrimitive ? () => "" : k === Symbol.iterator ? undefined : k === "then" ? undefined : stub(name + "." + String(k))),
    apply: () => stub(name + "()"),
    construct: () => stub("new " + name),
  });
}
const P = new Proxy(store, {
  has: () => true,
  get: (t, k) => {
    if (k === Symbol.unscopables) return undefined;
    if (k === "__export") return (o) => { Object.assign(store, o); };
    if (k in t) return t[k];
    if (k in globalThis) return globalThis[k];
    return stub(String(k));
  },
  set: (t, k, v) => { t[k] = v; return true; },
});
const ctx = vm.createContext({ P });
const wrapped = `with (P) {\n${code}\n;__export({__done:true, Do, Ro, Io, gm, ym, fm, um, cm, Rh, Gg, Oo});}`;
try {
  vm.runInContext(wrapped, ctx, { timeout: 20000 });
} catch (e) {
  console.error("EVAL ERROR:", e.message);
  console.error(e.stack.split("\n").slice(0, 6).join("\n"));
}
console.log("done flag:", store.__done, "| stored names:", Object.keys(store).length);

const out = path.join(__dirname, "data");
fs.mkdirSync(out, { recursive: true });
const pick = { services: "Do", locations: "Ro", locationOrder: "Io", areaBlogMap: "gm", posts: "ym", pricingPlans: "Rh" };
const summary = {};
for (const [label, name] of Object.entries(pick)) {
  if (!(name in store)) { summary[label] = "MISSING"; continue; }
  let json;
  try { json = JSON.stringify(store[name], null, 1); } catch (e) { summary[label] = "ERR " + e.message; continue; }
  fs.writeFileSync(path.join(out, `${label}.json`), json);
  summary[label] = Array.isArray(store[name]) ? `array(${store[name].length})` : typeof store[name];
}
console.log(summary);


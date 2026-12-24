// Dump COMPILED (minified) page components + their data declarations to ./compiled/. Read-only analysis.
const fs = require("fs"), path = require("path");
const FE = "C:/xampp/htdocs/doconnect-emergent/frontend/node_modules";
const acorn = require(FE + "/acorn");
const src = fs.readFileSync(path.join(__dirname, "..", "main.7707e394.js"), "utf8");
const ast = acorn.parse(src, { ecmaVersion: "latest", sourceType: "script" });
const out = path.join(__dirname, "compiled");
fs.mkdirSync(out, { recursive: true });
function rec(n, cb, parent) { if (!n || typeof n.type !== "string") return; cb(n, parent); for (const k of Object.keys(n)) { const v = n[k]; if (Array.isArray(v)) v.forEach((x) => rec(x, cb, n)); else if (v && typeof v.type === "string") rec(v, cb, n); } }

// name -> role
const roles = {
  wm: "Home", Cm: "About", Wm: "Services", $m: "ServiceDetail", ep: "DoctorHomeVisit", ap: "DoctorOnCallMumbai",
  op: "Locations (listing)", rp: "LocationDetail", sp: "Packages", cp: "Doctors", hp: "Blog (listing)", pp: "BlogPost",
  ib: "CanadaPatientGuide", fp: "Faq", Ly: "Contact", Wy: "Legal", Fy: "NotFound", Bo: "Footer",
};
const funcs = {};
const decls = {};
rec(ast, (n) => {
  if (n.type === "FunctionDeclaration" && n.id && roles[n.id.name]) funcs[n.id.name] = n;
  if (n.type === "VariableDeclaration") for (const d of n.declarations) if (d.id.name === "tp") decls.tp = { start: d.start, end: d.end };
});
const manifest = [];
for (const [name, role] of Object.entries(roles)) {
  const f = funcs[name];
  if (!f) { manifest.push({ name, role, found: false }); continue; }
  const code = src.slice(f.start, f.end);
  fs.writeFileSync(path.join(out, `${name}__${role.replace(/[^A-Za-z]/g, "_")}.compiled.js`), code);
  manifest.push({ name, role, found: true, start: f.start, end: f.end, bytes: code.length });
}
if (decls.tp) {
  const code = src.slice(decls.tp.start, decls.tp.end);
  fs.writeFileSync(path.join(out, "tp__DoctorOnCall_data.compiled.js"), code);
  manifest.push({ name: "tp", role: "DoctorOnCall data", found: true, ...decls.tp, bytes: code.length });
}
fs.writeFileSync(path.join(out, "_manifest.json"), JSON.stringify(manifest, null, 1));
console.table(manifest.map((m) => ({ n: m.name, role: m.role, found: m.found, bytes: m.bytes || 0, at: m.start || "" })));

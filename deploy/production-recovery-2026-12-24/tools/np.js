const fs = require("fs"), path = require("path");
const FE = "C:/xampp/htdocs/doconnect-emergent/frontend/node_modules";
const acorn = require(FE + "/acorn");
const src = fs.readFileSync(path.join(__dirname, "..", "main.7707e394.js"), "utf8");
const ast = acorn.parse(src, { ecmaVersion: "latest", sourceType: "script" });
function rec(n, cb) { if (!n || typeof n.type !== "string") return; cb(n); for (const k of Object.keys(n)) { const v = n[k]; if (Array.isArray(v)) v.forEach((x) => rec(x, cb)); else if (v && typeof v.type === "string") rec(v, cb); } }
let out = null;
rec(ast, (n) => {
  if (n.type === "VariableDeclarator" && n.id.name === "np" && n.init && n.init.type === "ArrayExpression") {
    const lit = n.init.elements.map((e) => (e.type === "Literal" ? e.value : src.slice(e.start, e.end)));
    out = { offset: n.start, steps: lit };
  }
});
fs.writeFileSync(path.join(__dirname, "data/doctorOnCallSteps.json"), JSON.stringify(out, null, 1));
console.log(JSON.stringify(out, null, 1));

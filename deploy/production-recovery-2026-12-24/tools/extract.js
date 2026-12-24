// READ-ONLY recovery helper. Parses the PRODUCTION compiled bundle (not original source)
// and extracts data-literal objects. Output goes only to this recovery folder.
const fs = require("fs");
const path = require("path");
const FE = "C:/xampp/htdocs/doconnect-emergent/frontend/node_modules";
const acorn = require(FE + "/acorn");
const walk = { full(root, cb) { (function rec(n){ if(!n || typeof n.type !== "string") return; cb(n); for (const k of Object.keys(n)) { const v = n[k]; if (Array.isArray(v)) v.forEach(rec); else if (v && typeof v.type === "string") rec(v); } })(root); } };

const src = fs.readFileSync(path.join(__dirname, "..", "main.7707e394.js"), "utf8");
const ast = acorn.parse(src, { ecmaVersion: "latest", sourceType: "script" });

// Collect simple string/number var declarations: dm="https://..." / const x="..."
const vars = {};
walk.full(ast, (n) => {
  if (n.type === "VariableDeclarator" && n.id.type === "Identifier" && n.init) {
    if (n.init.type === "Literal" && typeof n.init.value === "string") vars[n.id.name] = n.init.value;
    if (n.init.type === "TemplateLiteral" && n.init.expressions.length === 0) vars[n.id.name] = n.init.quasis[0].value.cooked;
  }
  if (n.type === "AssignmentExpression" && n.left.type === "Identifier" && n.right.type === "Literal" && typeof n.right.value === "string") {
    if (!(n.left.name in vars)) vars[n.left.name] = n.right.value;
  }
});

function ser(n) {
  switch (n.type) {
    case "Literal": return n.value;
    case "TemplateLiteral":
      if (n.expressions.length === 0) return n.quasis[0].value.cooked;
      return { $template: src.slice(n.start, n.end) };
    case "ArrayExpression": return n.elements.map((e) => (e ? ser(e) : null));
    case "ObjectExpression": {
      const o = {};
      for (const p of n.properties) {
        if (p.type === "SpreadElement") { o["$spread" + Object.keys(o).length] = { $src: src.slice(p.start, p.end).slice(0, 200) }; continue; }
        const k = p.key.type === "Identifier" ? p.key.name : p.key.value;
        o[k] = ser(p.value);
      }
      return o;
    }
    case "Identifier":
      return n.name in vars ? { $var: n.name, value: vars[n.name] } : { $ref: n.name };
    case "UnaryExpression": return { $src: src.slice(n.start, n.end) };
    case "BinaryExpression": return { $src: src.slice(n.start, n.end).slice(0, 300) };
    case "MemberExpression": return { $src: src.slice(n.start, n.end) };
    case "CallExpression": return { $src: src.slice(n.start, n.end).slice(0, 300) };
    case "ArrowFunctionExpression":
    case "FunctionExpression": return { $fn: src.slice(n.start, n.end).slice(0, 400) };
    default: return { $src: src.slice(n.start, n.end).slice(0, 200), $type: n.type };
  }
}

const found = [];
walk.full(ast, (n) => {
  if (n.type !== "ObjectExpression") return;
  const keys = n.properties.filter((p) => p.type === "Property").map((p) => (p.key.name || p.key.value));
  if (keys.includes("slug")) found.push({ start: n.start, end: n.end, keys, obj: ser(n) });
});
// keep outermost only
found.sort((a, b) => a.start - b.start || b.end - a.end);
const outer = [];
let lastEnd = -1;
for (const f of found) { if (f.start >= lastEnd) { outer.push(f); lastEnd = f.end; } }

fs.writeFileSync(path.join(__dirname, "vars.json"), JSON.stringify(vars, null, 1));
fs.writeFileSync(path.join(__dirname, "slug-objects.json"), JSON.stringify(outer, null, 1));
console.log("vars", Object.keys(vars).length, "| slug objects (outermost)", outer.length, "(all", found.length + ")");
for (const f of outer) console.log(f.start, f.obj.slug, "|", f.keys.join(","));


/**
 * Build-time prerender (static site generation). Run after `craco build` — `npm run build` does both.
 *
 *   1. bundles src/entry-server.jsx with esbuild (Node target, never shipped to the browser)
 *   2. renders every indexable route with React's renderToString + StaticRouter
 *   3. React 19 hoists <title>/<meta>/<link> (from components/Seo.jsx) to the start of the output;
 *      they are lifted into <head>, the rest becomes the #root markup
 *   4. writes one flat file per route: /about -> build/about.html, /blog/x -> build/blog/x.html,
 *      / -> build/index.html
 *   5. keeps the untouched SPA shell as build/app-shell.html. .htaccess serves it for URLs that are not
 *      real pages, so an unknown URL never inherits another page's canonical/title.
 *
 * Every page is checked as it is written (exactly one canonical equal to canonicalUrl(path), one title,
 * one description). The build fails if any check fails.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "esbuild";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const buildDir = path.join(root, "build");
const tmpDir = path.join(root, ".prerender");
const shellFile = path.join(buildDir, "app-shell.html");

if (!fs.existsSync(path.join(buildDir, "index.html"))) {
  console.error("build/index.html not found. Run `craco build` first (npm run build does).");
  process.exit(1);
}

// The template is the pristine CRA output. Keep it as app-shell.html so a re-run starts from it
// (build/index.html gets overwritten by the prerendered home page).
if (!fs.existsSync(shellFile)) {
  fs.copyFileSync(path.join(buildDir, "index.html"), shellFile);
}
const template = fs.readFileSync(shellFile, "utf8");
if (/rel="canonical"|<title|name="description"/i.test(template)) {
  console.error("app shell template still contains canonical/title/description: remove it from public/index.html");
  process.exit(1);
}

fs.rmSync(tmpDir, { recursive: true, force: true });
fs.mkdirSync(tmpDir, { recursive: true });
const bundleFile = path.join(tmpDir, "server.mjs");

await build({
  entryPoints: [path.join(root, "src", "entry-server.jsx")],
  outfile: bundleFile,
  bundle: true,
  platform: "node",
  format: "esm",
  target: "node18",
  jsx: "automatic",
  loader: { ".js": "jsx" },
  alias: { "@": path.join(root, "src") },
  // Dependencies stay external and are loaded from node_modules (one copy of react / react-router).
  packages: "external",
  define: {
    "process.env.NODE_ENV": '"production"',
    "process.env.REACT_APP_BACKEND_URL": JSON.stringify(process.env.REACT_APP_BACKEND_URL || ""),
  },
  plugins: [
    {
      // Styles and other assets are handled by the real webpack build, not here.
      name: "ignore-assets",
      setup(b) {
        b.onLoad({ filter: /\.(css|scss|svg|png|jpe?g|webp|gif|woff2?)$/ }, () => ({ contents: "export default ''", loader: "js" }));
      },
    },
  ],
  logLevel: "warning",
});

const { render, getRoutes, getPageEntries, canonicalUrl, CONTENT_LASTMOD, SITE_DOMAIN } = await import(pathToFileURL(bundleFile).href);

// ---- head extraction -------------------------------------------------------------------------
const HEAD_TAG = /^(<title>[\s\S]*?<\/title>|<meta\b[^>]*>|<link\b[^>]*>)/;

/** Split React's output into { headTags, body }. Hoisted tags are emitted first, before the app markup. */
function splitHead(html) {
  const headTags = [];
  let rest = html;
  for (;;) {
    const m = rest.match(HEAD_TAG);
    if (!m) break;
    headTags.push(m[1]);
    rest = rest.slice(m[1].length);
  }
  return { headTags, body: rest };
}

function attr(tag, name) {
  const m = tag.match(new RegExp(`\\b${name}="([^"]*)"`));
  return m ? m[1] : null;
}

function decode(s) {
  return s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
}

function fileFor(routePath) {
  if (routePath === "/") return path.join(buildDir, "index.html");
  return path.join(buildDir, `${routePath.replace(/^\//, "")}.html`);
}

function check(routePath, headTags, errors) {
  const canon = headTags.filter((t) => t.startsWith("<link") && attr(t, "rel") === "canonical");
  const titles = headTags.filter((t) => t.startsWith("<title"));
  const descs = headTags.filter((t) => t.startsWith("<meta") && attr(t, "name") === "description");
  const expected = canonicalUrl ? canonicalUrl(routePath) : null;
  if (canon.length !== 1) errors.push(`${routePath}: expected 1 canonical, found ${canon.length}`);
  else if (expected && decode(attr(canon[0], "href")) !== expected) {
    errors.push(`${routePath}: canonical ${attr(canon[0], "href")} !== ${expected}`);
  }
  if (titles.length !== 1) errors.push(`${routePath}: expected 1 <title>, found ${titles.length}`);
  if (descs.length !== 1) errors.push(`${routePath}: expected 1 meta description, found ${descs.length}`);
}

// ---- render ----------------------------------------------------------------------------------
const routes = getRoutes();
const errors = [];
const seenTitles = new Map();
let written = 0;

for (const routePath of routes) {
  const html = render(routePath);
  const { headTags, body } = splitHead(html);
  check(routePath, headTags, errors);

  const title = headTags.find((t) => t.startsWith("<title"));
  if (title) {
    if (seenTitles.has(title)) errors.push(`${routePath}: duplicate <title> with ${seenTitles.get(title)}`);
    else seenTitles.set(title, routePath);
  }

  const page = template
    .replace("</head>", () => `${headTags.join("")}</head>`)
    .replace('<div id="root"></div>', () => `<div id="root">${body}</div>`);
  if (page === template || !page.includes(`<div id="root">${body.slice(0, 40)}`)) {
    errors.push(`${routePath}: could not inject markup into the template`);
    continue;
  }

  const file = fileFor(routePath);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, page, "utf8");
  written += 1;
}

// ---- sitemap (same route list as the pages, so they cannot drift) ----------------------------
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const urls = getPageEntries().map((e) => {
  const loc = canonicalUrl(e.path);
  const image = e.image ? `<image:image><image:loc>${esc(`${SITE_DOMAIN}${e.image}`)}</image:loc></image:image>` : "";
  return `  <url><loc>${esc(loc)}</loc><lastmod>${CONTENT_LASTMOD}</lastmod><changefreq>${e.changefreq}</changefreq><priority>${e.priority}</priority>${image}</url>`;
});
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls.join("\n")}
</urlset>
`;
fs.writeFileSync(path.join(buildDir, "sitemap.xml"), sitemap, "utf8");
fs.writeFileSync(path.join(root, "public", "sitemap.xml"), sitemap, "utf8"); // keep the committed copy in sync

fs.rmSync(tmpDir, { recursive: true, force: true });

if (errors.length) {
  console.error(`\nPrerender failed with ${errors.length} problem(s):`);
  errors.forEach((e) => console.error("  x", e));
  process.exit(1);
}
console.log(`Prerendered ${written} pages (+ app-shell.html) into ${path.relative(process.cwd(), buildDir) || "build"}`);

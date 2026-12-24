import { SITE } from "../data/site";

/**
 * Canonical URL rules (single source of truth, shared by <Seo/>, the sitemap and the prerender step):
 *  - always https + the preferred www host (SITE.domain)
 *  - no query string or fragment
 *  - no trailing slash, except the homepage which is "https://www.doconnect.org/"
 */
export function canonicalPath(path = "/") {
  let p = String(path || "/").split(/[?#]/)[0];
  if (!p.startsWith("/")) p = `/${p}`;
  p = p.replace(/\/{2,}/g, "/");
  if (p.length > 1) p = p.replace(/\/+$/, "");
  return p || "/";
}

export function canonicalUrl(path = "/") {
  const p = canonicalPath(path);
  return p === "/" ? `${SITE.domain}/` : `${SITE.domain}${p}`;
}

/** Make a possibly site-relative asset path absolute (for og:image / JSON-LD). */
export function absoluteUrl(src) {
  if (!src) return src;
  return /^https?:\/\//i.test(src) ? src : `${SITE.domain}${src.startsWith("/") ? "" : "/"}${src}`;
}

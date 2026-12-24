import { SERVICES } from "./services";
import { LOCATIONS, locationPath } from "./locations";
import { POSTS, postPath } from "./posts";

/**
 * Route manifest — the single list of indexable pages.
 * Consumed by scripts/generate-sitemap.mjs and scripts/prerender.mjs so the sitemap,
 * the prerendered HTML files and the canonicals can never drift apart.
 */

/** Bump when page content changes materially (used as sitemap <lastmod>). */
export const CONTENT_LASTMOD = "2026-12-24";

export const STATIC_PAGES = [
  { path: "/", priority: "1.0", changefreq: "weekly" },
  { path: "/about", priority: "0.7", changefreq: "monthly" },
  { path: "/services", priority: "0.9", changefreq: "weekly" },
  { path: "/doctor-home-visit-mumbai", priority: "0.9", changefreq: "weekly" },
  { path: "/doctor-on-call-mumbai", priority: "0.9", changefreq: "weekly" },
  { path: "/locations", priority: "0.8", changefreq: "weekly" },
  { path: "/packages", priority: "0.7", changefreq: "monthly" },
  { path: "/doctors", priority: "0.6", changefreq: "monthly" },
  { path: "/blog", priority: "0.7", changefreq: "weekly" },
  { path: "/resources/canada-patients-healthcare-india", priority: "0.75", changefreq: "monthly" },
  { path: "/faq", priority: "0.6", changefreq: "monthly" },
  { path: "/contact", priority: "0.9", changefreq: "monthly" },
  { path: "/privacy-policy", priority: "0.2", changefreq: "yearly" },
  { path: "/terms", priority: "0.2", changefreq: "yearly" },
  { path: "/disclaimer", priority: "0.2", changefreq: "yearly" },
  { path: "/cancellation-refund-policy", priority: "0.2", changefreq: "yearly" },
];

/** Every indexable page, in sitemap order. */
export function getPageEntries() {
  return [
    ...STATIC_PAGES,
    ...SERVICES.map((s) => ({ path: `/services/${s.slug}`, priority: "0.6", changefreq: "monthly" })),
    ...LOCATIONS.map((l) => ({ path: locationPath(l.slug), priority: "0.7", changefreq: "monthly" })),
    ...POSTS.filter((p) => !p.isResourceLink).map((p) => ({
      path: postPath(p.slug),
      priority: "0.6",
      changefreq: "monthly",
      image: typeof p.image === "string" && p.image.startsWith("/") ? p.image : undefined,
    })),
  ];
}

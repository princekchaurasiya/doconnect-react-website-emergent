import { SERVICES } from "./services";
import { LOCATIONS, locationPath } from "./locations";
import { POSTS, postPath } from "./posts";
import { PROFILE_PAGES, profilePath } from "./team";

/**
 * Route manifest — the single list of indexable pages.
 * Consumed by scripts/generate-sitemap.mjs and scripts/prerender.mjs so the sitemap,
 * the prerendered HTML files and the canonicals can never drift apart.
 */

/**
 * Sitemap <lastmod> must be the date a page's content REALLY changed - a blanket "today" teaches Google to ignore it.
 *  - articles: their own `updated` date (shown on the page)
 *  - other pages: listed here ONLY when this release changed their text or metadata; everything else has no
 *    <lastmod> at all rather than a made-up one.
 */
export const PAGE_LASTMOD = {
  "/locations/doctor-home-visit-borivali": "2026-12-24", // title, H1, description and intro rewritten
  "/": "2026-12-31", // founder title, doctor profile pages, monthly membership
  "/about": "2026-12-31", // founder title
  "/doctors": "2026-12-31", // founder title, Purvi, Anupam and Deepak on panel, profile pages
  "/packages": "2026-12-31", // monthly membership from ₹5,000
  "/faq": "2026-12-31", // membership questions
  "/contact": "2026-12-31", // membership and surgery enquiry on the booking form
  "/services": "2026-12-31", // surgery guidance card
  "/surgery-care": "2026-12-31", // surgery guidance page
};

export const STATIC_PAGES = [
  { path: "/", priority: "1.0", changefreq: "weekly" },
  { path: "/about", priority: "0.7", changefreq: "monthly" },
  { path: "/services", priority: "0.9", changefreq: "weekly" },
  { path: "/doctor-home-visit-mumbai", priority: "0.9", changefreq: "weekly" },
  { path: "/doctor-on-call-mumbai", priority: "0.9", changefreq: "weekly" },
  { path: "/surgery-care", priority: "0.8", changefreq: "monthly" },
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

const withLastmod = (e) => (PAGE_LASTMOD[e.path] ? { ...e, lastmod: PAGE_LASTMOD[e.path] } : e);

/** Every indexable page, in sitemap order. */
export function getPageEntries() {
  return [
    ...STATIC_PAGES.map(withLastmod),
    ...SERVICES.map((s) => withLastmod({ path: `/services/${s.slug}`, priority: "0.6", changefreq: "monthly" })),
    ...LOCATIONS.map((l) => withLastmod({ path: locationPath(l.slug), priority: "0.7", changefreq: "monthly" })),
    ...PROFILE_PAGES.map((p) => ({
      path: profilePath(p.id),
      priority: "0.5",
      changefreq: "monthly",
      lastmod: "2026-12-31",
    })),
    ...POSTS.filter((p) => !p.isResourceLink).map((p) => ({
      path: postPath(p.slug),
      priority: "0.6",
      changefreq: "monthly",
      lastmod: p.updated,
      image: typeof p.image === "string" && p.image.startsWith("/") ? p.image : undefined,
    })),
  ];
}

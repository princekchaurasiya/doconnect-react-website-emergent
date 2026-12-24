// Location slug -> the one area article that is kept alongside its location page.
//
// Audit items A1/A2: the 12 area articles were 79-94% identical template text and their few area-specific
// sentences already appeared on the matching location page (evidence: scripts/area-pair-analysis.mjs).
// Eleven were therefore 301-redirected to their location page (see AREA_ARTICLE_REDIRECTS below and
// public/.htaccess). Borivali is kept as an informational guide with a different title, H1, description and
// intro ("what to expect") so it does not compete with the transactional location page.
// Decisions per URL: deploy/SEO-FIX-URL-DECISIONS.csv.

export const AREA_BLOG_MAP = {
  borivali: "home-visit-doctor-borivali-west",
};

/** Retired area article -> location page it permanently redirects to (mirrored in public/.htaccess). */
export const AREA_ARTICLE_REDIRECTS = {
  "home-visit-doctor-kandivali": "/locations/doctor-home-visit-kandivali",
  "home-visit-doctor-malad": "/locations/doctor-home-visit-malad",
  "home-visit-doctor-goregaon": "/locations/doctor-home-visit-goregaon",
  "home-visit-doctor-ram-mandir": "/locations/doctor-home-visit-ram-mandir",
  "home-visit-doctor-jogeshwari": "/locations/doctor-home-visit-jogeshwari",
  "home-visit-doctor-andheri-west": "/locations/doctor-home-visit-andheri-west",
  "home-visit-doctor-andheri": "/locations/doctor-home-visit-andheri",
  "home-visit-doctor-vile-parle": "/locations/doctor-home-visit-vile-parle",
  "home-visit-doctor-santacruz": "/locations/doctor-home-visit-santacruz",
  "home-visit-doctor-khar": "/locations/doctor-home-visit-khar",
  "home-visit-doctor-bandra": "/locations/doctor-home-visit-bandra",
};

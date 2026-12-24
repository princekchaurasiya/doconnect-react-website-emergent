# Doconnect — Production Content Parity Audit (read-only)

**Date:** 2026-12-24  
**Repository:** `C:\xampp\htdocs\doconnect-emergent`  
**GitHub:** [princekchaurasiya/doconnect-react-website-emergent](https://github.com/princekchaurasiya/doconnect-react-website-emergent)  
**Production audited:** `https://www.doconnect.org/` (still serving build `main.7707e394.js` on legacy host; MilesWeb upload is a separate, older git build.)

**Method:** Fetched live `sitemap.xml`, HTML shell, and production JS bundle; compared to `frontend/src/data/*`, routes, `public/sitemap.xml`, and local `npm run build` output. No files or production were modified.

---

## Executive summary

| Area | Production | GitHub source | Parity |
|------|------------|---------------|--------|
| Location pages (sitemap) | **12** URLs | **7** in `locations.js` | **~58%** — 5 locations + content only on production |
| Blog posts (sitemap) | **44** URLs | **11** articles + Canada teaser in `posts.js` | **~25%** — large SEO/area blog corpus missing from git |
| Static landing page | `/doctor-on-call-mumbai` | **No route** in `App.js` | Missing |
| Sitemap | 82 URLs, `lastmod` **2026-10-16**, image extensions | 43 URLs, `lastmod` **2026-09-23** | Git/MilesWeb sitemap is **stale** |
| Production JS | `main.7707e394.js` + GTM + Source fonts | `main.d4a1ca01.js` (local build) | **Different builds** — git bundle lacks Borivali/Kandivali strings |
| Crawler HTML | Same homepage `<title>`, description, canonical for **all** routes tested | Helmet adds per-page tags in browser only | Known SPA SEO gap (not parity-specific) |

**Conclusion:** Production content is **ahead of** the emergent GitHub `main` branch. Treat production / `main.7707e394.js` (+ public `.js.map`) as the recovery source of truth for missing pages—not the current repo alone.

---

## 1. Location comparison

### Routing (git)

- `App.js`: `/locations/:slug` → `LocationDetail.jsx`
- `LocationDetail.jsx` strips optional prefix: `rawSlug.replace(/^doctor-home-visit-/, "")` then matches `LOCATIONS[].slug`
- Public URL pattern: `locationPath(slug)` → `/locations/doctor-home-visit-{slug}` (`locations.js`)

### Production — 12 location URLs (from live sitemap)

| # | Production URL | In `locations.js`? | Notes |
|---|----------------|-------------------|--------|
| 1 | `/locations/doctor-home-visit-andheri-west` | Yes (`slug: andheri-west`) | In git sitemap |
| 2 | `/locations/doctor-home-visit-andheri` | Yes (`andheri`) | In git sitemap |
| 3 | `/locations/doctor-home-visit-jogeshwari` | Yes | In git sitemap |
| 4 | `/locations/doctor-home-visit-goregaon` | Yes | In git sitemap |
| 5 | `/locations/doctor-home-visit-malad` | Yes | Kandivali only mentioned in `nearby`, no page |
| 6 | `/locations/doctor-home-visit-ram-mandir` | Yes | In git sitemap |
| 7 | `/locations/doctor-home-visit-vile-parle` | Yes | In git sitemap |
| 8 | `/locations/doctor-home-visit-borivali` | **No** | In prod sitemap; strings in `main.7707e394.js` |
| 9 | `/locations/doctor-home-visit-kandivali` | **No** | In prod sitemap; strings in prod bundle |
| 10 | `/locations/doctor-home-visit-santacruz` | **No** | Only in `vile-parle` nearby list |
| 11 | `/locations/doctor-home-visit-khar` | **No** | — |
| 12 | `/locations/doctor-home-visit-bandra` | **No** | — |

### Missing from production → none (for locations)

All seven git locations appear on production. Production adds **five** location pages not in git.

### Slug / behaviour notes

- Git supports both `/locations/doctor-home-visit-malad` and `/locations/malad` (prefix stripped). Same pattern as production.
- Deploying **git build** to MilesWeb without new `locations.js` entries: `/locations/doctor-home-visit-borivali` (etc.) **client-redirect to `/locations`** (`Navigate` in `LocationDetail.jsx`).

### Metadata pattern (git)

Per location: `title`, `metaDescription`, `h1`, JSON-LD via `locationLocalSchema` + breadcrumb + FAQ (`LocationDetail.jsx` + `Seo.jsx`).

---

## 2. Blog comparison

### Routing (git)

- `App.js`: `/blog/:slug` → `BlogPost.jsx`
- Posts from `POSTS` in `posts.js` (11 long articles + `blogTeaser` for Canada guide)
- Canada teaser: `slug: canada-patients-healthcare-india-guide` with `isResourceLink` → redirect to `/resources/canada-patients-healthcare-india` (not a standalone blog URL in sitemap)

### Git blog slugs (`posts.js`)

1. `doctor-home-visit-mumbai-when-good-option`
2. `how-to-book-doctor-at-home-mumbai`
3. `what-to-expect-during-doctor-home-visit`
4. `home-healthcare-elderly-parents-mumbai`
5. `doctor-home-visit-vs-clinic-visit`
6. `what-to-keep-ready-before-doctor-home-visit`
7. `fever-when-to-consult-doctor`
8. `home-care-after-hospital-discharge`
9. `blood-pressure-monitoring-at-home`
10. `home-healthcare-options-senior-citizens-mumbai`
11. `persistent-cough-when-medical-attention`

All **11** are listed on **production sitemap** (subset of 44 blogs).

### Production blogs on sitemap **not** in git (33 URLs)

**A. Area / local SEO posts (12)** — mirror location strategy; use `/images/blog/{slug}.jpg` on production:

- `home-visit-doctor-borivali-west` ✅ canonical Borivali post
- `home-visit-doctor-kandivali`
- `home-visit-doctor-malad`
- `home-visit-doctor-goregaon`
- `home-visit-doctor-ram-mandir`
- `home-visit-doctor-jogeshwari`
- `home-visit-doctor-andheri-west`
- `home-visit-doctor-andheri`
- `home-visit-doctor-vile-parle`
- `home-visit-doctor-santacruz`
- `home-visit-doctor-khar`
- `home-visit-doctor-bandra`

**B. High-intent / PAA-style articles (15):**

- `doctor-at-home-mumbai`
- `doctor-home-visit-near-me-open-now`
- `doctor-home-visits-for-elderly-mumbai`
- `can-doctors-visit-patients-at-home`
- `app-to-schedule-doctor-home-visit`
- `will-a-gp-do-a-home-visit`
- `is-there-a-chatgpt-for-doctors`
- `can-i-get-an-ai-doctor-for-free`
- `is-chatgpt-better-than-a-doctor`
- `do-gps-get-paid-for-home-visits`
- `is-it-worth-paying-for-a-private-gp`
- `primary-care-doctor-vs-family-doctor`
- `find-a-doctor-to-visit-me-at-home-mumbai`
- `benefits-of-doctor-home-visits`
- `quickest-way-to-see-a-doctor-mumbai`

**C. Additional Mumbai service posts (6):**

- `doctor-for-home-visit-near-me-mumbai`
- `doctor-on-call-mumbai-what-families-should-know`
- `doctor-home-visit-cost-mumbai`
- `how-to-choose-a-home-visit-doctor-mumbai`
- `home-nursing-for-elderly-parents-mumbai`
- `night-doctor-at-home-andheri-western-suburbs`

### Borivali / Kandivali / Kandivali (special attention)

| URL | On prod sitemap? | HTTP | Git `posts.js` | Git bundle |
|-----|------------------|------|----------------|------------|
| `/blog/home-visit-doctor-borivali-west` | **Yes** | 200 | **Missing** | **Missing** |
| `/blog/home-visit-doctor-borivali` | **No** | 200 (SPA shell) | **Missing** | **Missing** |
| `/blog/home-visit-doctor-kandivali` | **Yes** | 200 | **Missing** | **Missing** |
| `/locations/doctor-home-visit-kandivali` | **Yes** | 200 | **Missing** | **Missing** |

- **Canonical Borivali blog** for SEO is **`home-visit-doctor-borivali-west`** (in sitemap + `images/blog/home-visit-doctor-borivali-west.jpg` returns 200).
- **`home-visit-doctor-borivali`** (without `-west`) is a common legacy/typo URL; not in sitemap; still returns CRA shell (no unique server HTML). Expect in-app redirect or soft fallback to `/blog` on production JS—verify in browser after recovery.
- Git has **no** `public/images/blog/` tree; production uses first-party blog images under `/images/blog/*.jpg`.

### Git URLs not on production sitemap

- `/blog/canada-patients-healthcare-india-guide` — git-only teaser slug; production uses `/resources/canada-patients-healthcare-india` instead (in both sitemaps). Not a parity bug.

---

## 3. Sitemap comparison

| Metric | Live production | `frontend/public/sitemap.xml` | `generate-sitemap.js` |
|--------|-----------------|------------------------------|------------------------|
| URL count | **82** | **43** | Same 43 when run (hard-coded slug lists) |
| `lastmod` | **2026-10-16** (uniform) | **2026-09-23** | Uses **today’s date** on regenerate |
| `xmlns:image` | **Yes** on many blog URLs | **No** | **No** |
| Blog priority | mostly `0.6` | `0.5` | `0.5` |
| Extra static URL | `/doctor-on-call-mumbai` | **Absent** | **Absent** |

**Production-only URLs (39)** — full list aligned with sections 1–2:

- 1× `/doctor-on-call-mumbai`
- 5× extra `/locations/doctor-home-visit-{borivali,kandivali,santacruz,khar,bandra}`
- 33× blog URLs listed in §2

**Git-only URLs:** **0** (every git sitemap URL exists on production).

**Duplicates:** None in either file (unique `<loc>` per file).

**MilesWeb note:** Uploaded build still ships git `sitemap.xml` (43 URLs, Sep 2026)—**not** production’s 82-url Oct map.

---

## 4. SEO metadata comparison

### `frontend/public/index.html` (git)

- Default `<title>`, `<meta name="description">`, `<link rel="canonical" href="https://www.doconnect.org/">`
- Geo: `19.1136;72.8697` (matches `GEO_COORDINATES` in `site.js`)
- Fonts: Plus Jakarta Sans / DM Sans
- **No GTM** snippet

### Live production HTML shell (any deep URL tested)

- Same homepage **title**, **description**, **canonical `/`** for `/`, `/blog/home-visit-doctor-borivali`, `/blog/home-visit-doctor-borivali-west`
- Geo: **`19.13852;72.82896`** (finer than git)
- Fonts: **Source Sans 3 / Source Serif 4**
- **GTM-WDB2N5RB** in `<head>`
- Bundle: `/static/js/main.7707e394.js`, CSS `main.3aa03d2f.css`

### `Seo.jsx` (runtime, after JS)

- `Helmet`: `title`, `description`, `canonical` = `SITE.domain + path`, `robots`, geo tags (always Andheri West), Open Graph/Twitter, `localBusinessSchema` on **every** page plus optional `jsonLd`
- **Duplicate canonical risk:** static `index.html` already sets canonical to `/`; Helmet adds a second canonical for the real path when JS runs (crawlers that don’t execute JS only see homepage canonical).

### `LocationDetail.jsx`

- `title={loc.title}`, `description={loc.metaDescription}`, `path={locationPath}`
- JSON-LD: local business variant, breadcrumbs, FAQ

### `BlogPost.jsx`

- `title={post.title + " | Doconnect Blog"}`, `description={post.metaDescription}`, Article schema with Unsplash `post.image` in git
- Production area blogs use **`/images/blog/{slug}.jpg`** (not in git)

---

## 5. Required report sections

### 5.1 Production URLs missing from GitHub source

**Page / route level**

1. `/doctor-on-call-mumbai`
2. `/locations/doctor-home-visit-borivali`
3. `/locations/doctor-home-visit-kandivali`
4. `/locations/doctor-home-visit-santacruz`
5. `/locations/doctor-home-visit-khar`
6. `/locations/doctor-home-visit-bandra`
7. All **33** blog URLs in §2 not present in `posts.js`
8. Static assets: `/images/blog/*.jpg` (and likely other prod-only public files referenced in prod bundle)

**Build / infra**

- GTM snippet, Source font links, updated geo coordinates in built `index.html`
- Production sitemap (82 URLs, image namespace, Oct 2026 lastmod)

### 5.2 GitHub URLs absent from production

- **Sitemap:** none (git’s 43 ⊆ production’s 82).
- **De facto:** `/blog/canada-patients-healthcare-india-guide` (redirects to resource in app; not indexed as blog).

### 5.3 Content differences

- **Volume:** Production has **5** additional suburb location narratives and **33** additional blog articles (area + FAQ/AI/GP + service intent).
- **Imagery:** Git posts use **Unsplash** URLs; production area/intent posts use **on-domain** `/images/blog/…` JPEGs.
- **Copy:** Git `locations.js` / `posts.js` content may differ from production for the **7** shared locations and **11** shared blogs (byte-for-byte parity **not** verified line-by-line in this audit; prod bundle is a different build).
- **Shared locations** in git mention Kandivali/Borivali only as “nearby” text, without dedicated pages.

### 5.4 Metadata differences

| Item | Git | Production |
|------|-----|------------|
| Default canonical (HTML) | `/` | `/` (same issue on deep URLs) |
| Per-route canonical | Helmet only (JS) | Helmet in `main.7707e394.js` (JS) |
| Geo coordinates | 19.1136 / 72.8697 | 19.13852 / 72.82896 |
| Analytics | Not in `index.html` | GTM-WDB2N5RB |
| Blog OG images | Unsplash | Local `/images/blog/` for 33+ posts |
| Sitemap lastmod | 2026-09-23 | 2026-10-16 |

### 5.5 Sitemap differences

See §3. Git/MilesWeb deploy regresses indexation signals vs live production (missing 39 URLs, no image tags, older lastmod).

### 5.6 Exact files requiring updates (before SEO work)

| File | Why |
|------|-----|
| `frontend/src/data/locations.js` | Add 5 locations; align copy for existing 7 |
| `frontend/src/data/posts.js` | Add 33+ posts (or split into modules) |
| `frontend/src/App.js` | Add `/doctor-on-call-mumbai` route + page component |
| `frontend/public/index.html` | GTM, fonts, geo—match production if intentional |
| `frontend/src/data/site.js` | `GEO_COORDINATES` if aligning to production |
| `frontend/scripts/generate-sitemap.js` | Slug lists, image sitemap, lastmod strategy, new static URL |
| `frontend/public/sitemap.xml` | Regenerate after data recovery (or automate in CI) |
| `frontend/public/images/blog/*` | Missing assets referenced on production |
| New page component(s) | e.g. `DoctorOnCallMumbai.jsx` (name TBD from prod) |
| `frontend/src/pages/Blog.jsx` / `Locations.jsx` | Listing cards must include new entries |
| `deploy/` docs | Parity checklist so MilesWeb isn’t deployed with stale sitemap again |

### 5.7 Recommended recovery strategy

1. **Preserve live production** — Do not point DNS at MilesWeb with current git build until parity is restored (would drop URLs and content).
2. **Recover source from production artefact** — `https://www.doconnect.org/static/js/main.7707e394.js.map` is **public (HTTP 200)**. Use it to extract original `sourcesContent` for missing modules (`posts`, `locations`, pages, sitemap generator if embedded).
3. **Secondary sources** — Venture/cPanel file backup (`~/doconnect.org`), Emergent deployment history, or uncommitted local copies on any dev machine.
4. **Structured import** — For each recovered page, re-add to `locations.js` / `posts.js` (or JSON + loader), download `/images/blog/*` into `frontend/public/images/blog/`.
5. **Sitemap** — Extend `generate-sitemap.js` to read from data files (single source of truth), add image entries for posts with local images, set `lastmod` from `post.updated` / location `updated` fields.
6. **Verify** — Diff generated sitemap against live 82-url XML; grep local bundle for `borivali`, `doctor-on-call-mumbai`, `home-visit-doctor-borivali-west`.
7. **SEO implementation** (later phase, after parity) — Single canonical strategy, prerender/SSR or SSG for location/blog routes, fix duplicate Helmet + `index.html` tags.

---

## Appendix — Production vs local build fingerprints

| | Production (live) | Git `npm run build` (2026-12-24) |
|---|-------------------|----------------------------------|
| JS | `main.7707e394.js` | `main.d4a1ca01.js` |
| CSS | `main.3aa03d2f.css` | `main.8dfe7655.css` |
| Contains `borivali` / `kandivali` strings | **Yes** | **No** |

---

*End of audit — read-only, no repository or production changes were made.*
# Doconnect — Production Source Recovery Report

**Date:** 2026-12-24  
**Project:** `C:\xampp\htdocs\doconnect-emergent`  
**Production build analysed:** `https://www.doconnect.org/static/js/main.7707e394.js` (861,479 chars) + `main.3aa03d2f.css`  
**Mode:** read-only. No existing source file was modified, nothing was deployed, no DNS/hosting/production change. All output was written to this **new** folder only (`deploy/production-recovery-2026-12-24/`).

---

## 0. Correction to the earlier parity audit (important)

The earlier file `deploy/PRODUCTION-CONTENT-PARITY-AUDIT-2026-12-24.md` says the source map `main.7707e394.js.map` is "public (HTTP 200)" and recommends using it. **That statement is wrong.** The `200` was the SPA fallback `index.html`, not a map. That file was not edited (per "do not overwrite"); treat this section as the erratum. Everything else in that audit (URL counts, sitemap diff) was re-verified below and stands.

---

## 1. Source-map verdict (task items 1, 2, 8)

| Check | Result |
|-------|--------|
| Bundle ends with `//# sourceMappingURL=main.7707e394.js.map` | Yes — the map was **generated at build time** |
| `GET /static/js/main.7707e394.js.map` | HTTP 200, `Content-Type: text/html`, **1,791 bytes** = the SPA `index.html` (GTM + `<div id="root">`) |
| `GET /static/css/main.3aa03d2f.css.map` | Same: SPA `index.html`, 1,791 bytes |
| `asset-manifest.json` lists both `.map` files | Yes (listed, but the files were **not uploaded** to the server) |
| `sourcesContent` | **Does not exist.** There is no JSON map to read. |
| Original source files (`.jsx`, `locations.js`, …) | **Not obtainable from the map.** |

**Conclusion:** the source map is not published, so original source files cannot be recovered through it. Recovery was done from the **compiled bundle itself**, which still contains every content string and data object verbatim (see §2).

---

## 2. Method and provenance labels

Because there is no source map, I parsed the production bundle's AST (`acorn`) and executed **only its data-building statements** (308 statements, offsets 329,000–625,006) in an isolated Node `vm` sandbox with stubbed globals. That yields the real runtime values of the original data modules.

Every item below carries one of these labels:

| Label | Meaning | Trust |
|-------|---------|-------|
| **[R] Recovered content** | Strings/objects read directly from the production bundle (exact text, exact field values, exact dates). Original *file formatting/comments/imports* are gone, but the *content* is the shipped content. | High |
| **[C] Compiled code** | Minified component/function code recovered as-is. Logic is accurate; variable names are mangled (`ap`, `rp`, `pp`…); JSX is compiled to `jsx()` calls. It is **not** the original source text. | High for behaviour, low for readability |
| **[D] Derived** | Deduced from evidence but not literally present in the bundle (e.g. which file a component probably lived in). Marked wherever used. | Medium |
| **[X] Not recoverable** | Does not exist in the bundle or on the server. | — |

**No article or page text was invented or paraphrased.** Where something could not be recovered it is listed in §9.

Validation of the recovery:

- Recovered **44 / 44** blog slugs = live sitemap blog URLs (0 missing, 0 extra).
- Recovered **12 / 12** location slugs = live sitemap location URLs (0 missing, 0 extra).
- **27 / 27** local blog images downloaded and verified as real JPEGs (magic bytes `FFD8FFE0`, HTTP 200, `image/jpeg`).
- Sandbox exports counts: 12 locations, 10 services, 45 posts (= 1 Canada teaser + 6 long + 27 generated + 11 earlier posts).

---

## 3. Where each content type lives in the bundle (task item 3)

| Original concern | Bundle evidence | Label |
|------------------|-----------------|-------|
| Location data (`locations.js`) | `Ro=[…7 items…]` at offset 349,442, then **5** `Ro.push({slug:"borivali"…})`, `kandivali`, `santacruz`, `khar`, `bandra` (offsets 369,124–374,673) | [R] |
| Location URL helper | `Oo=e=>"/locations/doctor-home-visit-"+e` | [C] |
| Location list order (footer/sitemap order) | `Io=["borivali","kandivali","malad","goregaon","ram-mandir","jogeshwari","andheri-west","andheri","vile-parle","santacruz","khar","bandra"]` | [R] |
| Blog posts (`posts.js`) | `ym=[cm,…um,…fm,{…11 literal posts…}]` at offset 590,856 | [R] |
| – 6 long articles | `um=[…]` at offset 535,613 (35,027 chars) | [R] |
| – 27 generated posts | `function pm(slug,title,meta,excerpt,sections,faq,further)` at offset 570,793 and `fm=[…pm(…)…]` at offset 571,615. Factory appends a fixed "Same name, address and phone" section and sets `image:\`/images/blog/${slug}.jpg\`` | [R] data + [C] factory |
| – Area-blog map | `gm={borivali:"home-visit-doctor-borivali-west", kandivali:"home-visit-doctor-kandivali", …}` | [R] |
| Blog listing page | `function hp` (4,046 chars) | [C] |
| Blog detail page | `function pp` (9,617 chars) | [C] |
| Location listing page | `function op` (3,461 chars) | [C] |
| Location detail page | `function rp` (6,278 chars) | [C] |
| **Doctor-on-call page** | `function ap` (6,937 chars) + FAQ data `tp=[…5 Q&A…]` + route `path:"/doctor-on-call-mumbai"` | [C] + [R] |
| Seo component | `function _o` | [C] |
| Route table | offsets 855,054–856,395 (all 22 routes) | [C] |
| **Sitemap generation** | **Not in the bundle** (0 occurrences of `generate-sitemap`/sitemap logic). It is a build/CLI script outside the browser bundle. | [X] |

All compiled components are saved in `compiled/` (see §10).

---

## 4. Recovered location pages (task items 4, 7)

**12 locations recovered [R]** — the 5 shaded "MISSING" rows do not exist in git. Full values (title, meta description, intro, body, nearby, FAQ) are in `data/locations.json`.

| # | URL | `<title>` | meta description | In git | Git vs prod |
|---|-----|-----------|------------------|--------|-------------|
| 1 | `/locations/doctor-home-visit-borivali` | Home Visit Doctor in Borivali West \| Doconnect | Home visit doctor in Borivali West, Mumbai. Western line only, from Borivali to Bandra. Not Central or Harbour line. Open 24 hours. Call 084248 45423. | no | **MISSING in git** |
| 2 | `/locations/doctor-home-visit-kandivali` | Doctor Home Visit in Kandivali \| Doconnect | Book a doctor home visit in Kandivali East or West. Doconnect covers the Western line from Borivali to Bandra only. Call 084248 45423. | no | **MISSING in git** |
| 3 | `/locations/doctor-home-visit-malad` | Doctor Home Visit in Malad \| Doconnect | Book a doctor home visit in Malad East or West, Mumbai. 24/7 home consultations, urgent care and chronic care support from Doconnect. Call 084248 45423. | yes | identical |
| 4 | `/locations/doctor-home-visit-goregaon` | Doctor Home Visit in Goregaon \| Doconnect | Doctor home visits in Goregaon East & West, Mumbai. Doconnect offers 24/7 home consultations, wound care, IV therapy and more. Call 084248 45423. | yes | identical |
| 5 | `/locations/doctor-home-visit-ram-mandir` | Doctor Home Visit in Ram Mandir \| Doconnect | Doctor home visit in Ram Mandir, Mumbai. Doconnect provides 24/7 home consultations, injections, wound care and elderly care. Call 084248 45423. | yes | differs: `intro` |
| 6 | `/locations/doctor-home-visit-jogeshwari` | Doctor Home Visit in Jogeshwari \| Doconnect | Book a doctor home visit in Jogeshwari, Mumbai. Doconnect doctors provide home consultations, urgent care and elderly care. Open 24 hours. Call 084248 45423. | yes | differs: `faq` |
| 7 | `/locations/doctor-home-visit-andheri-west` | Doctor Home Visit in Andheri West \| Doconnect | Book a doctor home visit in Andheri West, Mumbai. Doconnect is located in Andheri West and offers 24/7 doctor consultations at home. Call 084248 45423. | yes | differs: `faq` |
| 8 | `/locations/doctor-home-visit-andheri` | Doctor Home Visit in Andheri \| Doconnect | Doctor home visits across Andheri, Mumbai — East and West. Doconnect provides 24/7 home consultations, urgent care and nursing support. Call 084248 45423. | yes | identical |
| 9 | `/locations/doctor-home-visit-vile-parle` | Doctor Home Visit in Vile Parle \| Doconnect | Doctor home visits in Vile Parle East & West, Mumbai. 24/7 home consultations and at-home medical services by Doconnect. Call 084248 45423. | yes | identical |
| 10 | `/locations/doctor-home-visit-santacruz` | Doctor Home Visit in Santacruz \| Doconnect | Doctor home visits in Santacruz East and West, on Mumbai's Western line. Doconnect does not cover the Central or Harbour line. Call 084248 45423. | no | **MISSING in git** |
| 11 | `/locations/doctor-home-visit-khar` | Doctor Home Visit in Khar \| Doconnect | Doctor home visit in Khar, Mumbai, on the Western line between Santacruz and Bandra. Not Central or Harbour line. Call 084248 45423. | no | **MISSING in git** |
| 12 | `/locations/doctor-home-visit-bandra` | Doctor Home Visit in Bandra \| Doconnect | Doctor home visits in Bandra, the south end of Doconnect's Western line area. No Central line and no Harbour line visits. Call 084248 45423. | no | **MISSING in git** |

Notes:

- **Borivali location slug** is `borivali` (title says "Borivali West"). The matching **blog** slug is `home-visit-doctor-borivali-west` — mapped by `gm.borivali`. The location detail page shows a link "Read the Borivali home-visit guide" using that map [C].
- Git has **7** of the 12; the 5 missing locations total **952 words** of original copy (recovered).
- Differences in the 3 "shared but different" locations are **one line each** (see §8.2).

---

## 5. Recovered blog articles (task items 4, 7)

**45 post objects recovered [R]** (44 indexable + 1 Canada teaser that redirects to `/resources/canada-patients-healthcare-india`). **33 are missing from git (≈13,185 words).** Word counts are whitespace-split counts over title, excerpt, direct answer, sections (incl. tables/lists) and FAQ. Full text is in `data/posts.json`.

| # | URL slug | Title | Date / updated | Words | Image | In git | Git vs prod |
|---|----------|-------|----------------|-------|-------|--------|-------------|
| 1 | `canada-patients-healthcare-india-guide` | Healthcare in India for Canadian Patients: Planning Guide | 2026-06-01 / 2026-06-01 | 27 | unsplash | yes | identical (teaser → redirect) |
| 2 | `doctor-for-home-visit-near-me-mumbai` | Doctor for a Home Visit Near Me in Mumbai | 2026-10-16 | 1308 | unsplash | no | **MISSING** |
| 3 | `doctor-on-call-mumbai-what-families-should-know` | Doctor on Call in Mumbai: What a Family Should Actually Expect | 2026-10-16 | 931 | unsplash | no | **MISSING** |
| 4 | `doctor-home-visit-cost-mumbai` | Doctor Home Visit Charges in Mumbai | 2026-10-16 | 850 | unsplash | no | **MISSING** |
| 5 | `how-to-choose-a-home-visit-doctor-mumbai` | How to Choose a Home Visit Doctor in Mumbai | 2026-10-16 | 773 | unsplash | no | **MISSING** |
| 6 | `home-nursing-for-elderly-parents-mumbai` | Home Nursing for Elderly Parents in Mumbai | 2026-10-16 | 810 | unsplash | no | **MISSING** |
| 7 | `night-doctor-at-home-andheri-western-suburbs` | Calling a Doctor at Night on the Western Line, Borivali to Bandra | 2026-10-16 | 696 | unsplash | no | **MISSING** |
| 8 | `doctor-at-home-mumbai` | Doctor at Home in Mumbai | 2026-10-16 | 328 | local jpg | no | **MISSING** |
| 9 | `doctor-home-visit-near-me-open-now` | Home Visit Doctor Near Me, Open Now | 2026-10-16 | 295 | local jpg | no | **MISSING** |
| 10 | `doctor-home-visits-for-elderly-mumbai` | Doctor Home Visits for Elderly Parents in Mumbai | 2026-10-16 | 312 | local jpg | no | **MISSING** |
| 11 | `can-doctors-visit-patients-at-home` | Can Doctors Visit Patients at Home? | 2026-10-16 | 282 | local jpg | no | **MISSING** |
| 12 | `app-to-schedule-doctor-home-visit` | What App Can I Use to Schedule a Doctor Home Visit? | 2026-10-16 | 231 | local jpg | no | **MISSING** |
| 13 | `will-a-gp-do-a-home-visit` | Will a GP Do a Home Visit? | 2026-10-16 | 242 | local jpg | no | **MISSING** |
| 14 | `is-there-a-chatgpt-for-doctors` | Is There a ChatGPT for Doctors? | 2026-10-16 | 240 | local jpg | no | **MISSING** |
| 15 | `can-i-get-an-ai-doctor-for-free` | Can I Get an AI Doctor for Free? | 2026-10-16 | 238 | local jpg | no | **MISSING** |
| 16 | `is-chatgpt-better-than-a-doctor` | Is ChatGPT Better Than a Doctor? | 2026-10-16 | 241 | local jpg | no | **MISSING** |
| 17 | `do-gps-get-paid-for-home-visits` | Do GPs Get Paid for Home Visits? | 2026-10-16 | 240 | local jpg | no | **MISSING** |
| 18 | `is-it-worth-paying-for-a-private-gp` | Is It Worth Paying for a Private GP? | 2026-10-16 | 238 | local jpg | no | **MISSING** |
| 19 | `primary-care-doctor-vs-family-doctor` | Primary Care Doctor or Family Doctor: What Is the Difference? | 2026-10-16 | 252 | local jpg | no | **MISSING** |
| 20 | `find-a-doctor-to-visit-me-at-home-mumbai` | Can I Find a Doctor to Visit Me at Home in Mumbai? | 2026-10-16 | 256 | local jpg | no | **MISSING** |
| 21 | `benefits-of-doctor-home-visits` | What Are the Benefits of Home Visits? | 2026-10-16 | 248 | local jpg | no | **MISSING** |
| 22 | `quickest-way-to-see-a-doctor-mumbai` | What Is the Quickest Way to See a Doctor? | 2026-10-16 | 241 | local jpg | no | **MISSING** |
| 23 | `home-visit-doctor-borivali-west` | Home Visit Doctor in Borivali West | 2026-10-16 | 338 | local jpg | no | **MISSING** |
| 24 | `home-visit-doctor-kandivali` | Home Visit Doctor in Kandivali | 2026-10-16 | 323 | local jpg | no | **MISSING** |
| 25 | `home-visit-doctor-malad` | Home Visit Doctor in Malad | 2026-10-16 | 331 | local jpg | no | **MISSING** |
| 26 | `home-visit-doctor-goregaon` | Home Visit Doctor in Goregaon | 2026-10-16 | 325 | local jpg | no | **MISSING** |
| 27 | `home-visit-doctor-ram-mandir` | Home Visit Doctor in Ram Mandir | 2026-10-16 | 326 | local jpg | no | **MISSING** |
| 28 | `home-visit-doctor-jogeshwari` | Home Visit Doctor in Jogeshwari | 2026-10-16 | 327 | local jpg | no | **MISSING** |
| 29 | `home-visit-doctor-andheri-west` | Home Visit Doctor in Andheri West | 2026-10-16 | 331 | local jpg | no | **MISSING** |
| 30 | `home-visit-doctor-andheri` | Home Visit Doctor in Andheri | 2026-10-16 | 324 | local jpg | no | **MISSING** |
| 31 | `home-visit-doctor-vile-parle` | Home Visit Doctor in Vile Parle | 2026-10-16 | 330 | local jpg | no | **MISSING** |
| 32 | `home-visit-doctor-santacruz` | Home Visit Doctor in Santacruz | 2026-10-16 | 325 | local jpg | no | **MISSING** |
| 33 | `home-visit-doctor-khar` | Home Visit Doctor in Khar | 2026-10-16 | 326 | local jpg | no | **MISSING** |
| 34 | `home-visit-doctor-bandra` | Home Visit Doctor in Bandra | 2026-10-16 | 327 | local jpg | no | **MISSING** |
| 35 | `doctor-home-visit-mumbai-when-good-option` | Doctor Home Visit in Mumbai: When Is It a Good Option? | 2026-06-12 | 414 | unsplash | yes | identical |
| 36 | `how-to-book-doctor-at-home-mumbai` | How to Book a Doctor at Home in Mumbai: A Simple Step-by-Step Guide | 2026-06-10 | 336 | unsplash | yes | identical |
| 37 | `what-to-expect-during-doctor-home-visit` | What to Expect During a Doctor Home Visit | 2026-06-05 | 360 | unsplash | yes | identical |
| 38 | `home-healthcare-elderly-parents-mumbai` | Home Healthcare for Elderly Parents in Mumbai: A Practical Guide for Families | 2026-05-28 | 421 | unsplash | yes | differs: `faq` |
| 39 | `doctor-home-visit-vs-clinic-visit` | Doctor Home Visit vs Clinic Visit: Which One Is More Convenient? | 2026-05-20 | 335 | unsplash | yes | identical |
| 40 | `what-to-keep-ready-before-doctor-home-visit` | What to Keep Ready Before a Doctor Visits Your Home | 2026-05-14 | 340 | unsplash | yes | identical |
| 41 | `fever-when-to-consult-doctor` | Fever: When Should You Consult a Doctor? | 2026-05-08 | 399 | unsplash | yes | differs: `sections` |
| 42 | `home-care-after-hospital-discharge` | Home Care After Hospital Discharge: What Families Should Know | 2026-04-30 | 403 | unsplash | yes | differs: `sections`, `faq` |
| 43 | `blood-pressure-monitoring-at-home` | Understanding Blood Pressure Monitoring at Home | 2026-04-22 | 358 | unsplash | yes | identical |
| 44 | `home-healthcare-options-senior-citizens-mumbai` | Home Healthcare Options for Senior Citizens in Mumbai | 2026-04-15 | 369 | unsplash | yes | differs: `sections` |
| 45 | `persistent-cough-when-medical-attention` | When Does a Persistent Cough Need Medical Attention? | 2026-04-08 | 386 | unsplash | yes | differs: `sections` |

Meta descriptions for all 33 missing posts are recovered verbatim in `analysis/inventory.md` (and in full per-post in `data/posts.json`, along with `directAnswer`, `further` links, sections, tables and FAQs).

Structure of the 33 new posts (all [R]):

- 6 long guides (`um`): `directAnswer`, `further[]`, `sections[]` with `paragraphs`/`list`/`table`, `faq[]`.
- 27 generated posts (`pm()` factory): `directAnswer` = excerpt; the factory appends a fixed closing section "Same name, address and phone" (NAP text) and default `further` links to `/doctor-home-visit-mumbai`, `/blog/doctor-home-visit-cost-mumbai`, `/contact`. Area posts also add a "…location page" link to `/locations/doctor-home-visit-{slug}`.

### The three slugs you asked about

| URL | Exists on production? | In sitemap | Behaviour | Recovered? |
|-----|-----------------------|------------|-----------|-----------|
| `/blog/home-visit-doctor-borivali-west` | **Yes** — real article | Yes | Renders post | Yes [R] (338 words) |
| `/blog/home-visit-doctor-borivali` | **No** — no such post and no alias | No | `ym.find()` fails → `<Navigate to="/blog" replace/>` (client-side soft redirect). Server still returns HTTP 200 with the SPA shell. | n/a — nothing to recover |
| `/blog/home-visit-doctor-kandivali` | **Yes** — real article | Yes | Renders post | Yes [R] (323 words) |

`home-visit-doctor-borivali` should **not** be created; the canonical Borivali post is `…-borivali-west`. (The *location* page, however, is `/locations/doctor-home-visit-borivali`.)

---

## 6. Doctor-on-call landing page (task item 3)

`/doctor-on-call-mumbai` → component `ap` [C] (full compiled file: `compiled/ap__DoctorOnCallMumbai.compiled.js`). Not in git.

**Recovered metadata [R]:**

- **Title:** `Doctor on Call in Mumbai | 24-Hour Home Visit | Doconnect`
- **Description:** `Call a doctor on Mumbai's Western line, from Borivali to Bandra, any hour. Not the Central line. Not the Harbour line. Emergencies go to hospital. Call 084248 45423.`
- **JSON-LD:** breadcrumb (Home → Doctor on Call Mumbai), FAQPage from `tp`, and a `Service` schema "Doctor on Call in Mumbai" with `areaServed` = all 12 areas.

**Recovered page content [R]** (from the compiled component): H1 "Doctor on call in Mumbai"; answer box ("A doctor on call is a doctor you can phone … Emergencies … go to hospital"); "How the call works" ordered list (data `np`); "Call for a home visit when" (4 bullets); "Do not wait for a home visit when" (4 emergency bullets); "Where a doctor will come" (area line + links to all 12 locations); "Questions families ask" (5 FAQs from `tp`, recovered verbatim below); "Longer guides" (4 blog links).

"How the call works" steps `np` [R] (also saved as `data/doctorOnCallSteps.json`):

1. Call or WhatsApp 084248 45423. Say the patient's age, the problem, and the suburb.
2. The team says whether a home visit is safe, or whether you should go to hospital.
3. You hear the price for this visit before a doctor is sent.
4. The doctor examines the patient at home and writes a plan.
5. The family is told what to watch, and when to call again.

Shared sub-components referenced by this page (`kh` = scroll-reveal wrapper, `Dh`, `Ph`, `Qm`) are compiled code only; their copy was not exported as data.

FAQ `tp` [R]:

1. *What is a doctor on call in Mumbai?* — It is a doctor you can phone at any hour. Doconnect listens, then sends a doctor home if the problem can be assessed there. Emergencies are directed to hospital.
2. *Is the phone line open at night?* — Yes. Call 084248 45423 any time, including Sundays. A night call is still screened. Not every call becomes a visit.
3. *Which suburbs do you reach?* — Only the Western line, from Borivali to Bandra. Not the Central line. Not the Harbour line.
4. *Will I be told the price first?* — Yes. The visit price is said on the call, before the doctor travels. Procedures and pharmacy medicines are named separately.
5. *Can a relative outside Mumbai book this?* — Yes. A son or daughter can call, approve the visit, and ask for an update after the doctor leaves.

---

## 7. Image assets (task item 6)

### 7.1 Local images referenced by production — **27, all missing from git**

Git has only `public/images/dr-anoop-jaiswar.jpeg` (and no `public/images/blog/`). All 27 below were downloaded, are real JPEGs, and are stored in `images-blog/` in this folder.

| File (`/images/blog/…`) | Bytes |
|-------------------------|-------|
| doctor-at-home-mumbai.jpg | 42,776 |
| doctor-home-visit-near-me-open-now.jpg | 49,251 |
| doctor-home-visits-for-elderly-mumbai.jpg | 55,836 |
| can-doctors-visit-patients-at-home.jpg | 47,967 |
| app-to-schedule-doctor-home-visit.jpg | 57,289 |
| will-a-gp-do-a-home-visit.jpg | 41,371 |
| is-there-a-chatgpt-for-doctors.jpg | 45,342 |
| can-i-get-an-ai-doctor-for-free.jpg | 44,755 |
| is-chatgpt-better-than-a-doctor.jpg | 45,671 |
| do-gps-get-paid-for-home-visits.jpg | 45,908 |
| is-it-worth-paying-for-a-private-gp.jpg | 47,774 |
| primary-care-doctor-vs-family-doctor.jpg | 62,566 |
| find-a-doctor-to-visit-me-at-home-mumbai.jpg | 55,719 |
| benefits-of-doctor-home-visits.jpg | 49,774 |
| quickest-way-to-see-a-doctor-mumbai.jpg | 51,606 |
| home-visit-doctor-borivali-west.jpg | 47,157 |
| home-visit-doctor-kandivali.jpg | 45,449 |
| home-visit-doctor-malad.jpg | 42,646 |
| home-visit-doctor-goregaon.jpg | 45,846 |
| home-visit-doctor-ram-mandir.jpg | 46,313 |
| home-visit-doctor-jogeshwari.jpg | 46,081 |
| home-visit-doctor-andheri-west.jpg | 46,985 |
| home-visit-doctor-andheri.jpg | 44,040 |
| home-visit-doctor-vile-parle.jpg | 44,143 |
| home-visit-doctor-santacruz.jpg | 45,734 |
| home-visit-doctor-khar.jpg | 42,237 |
| home-visit-doctor-bandra.jpg | 43,670 |

The sitemap `<image:image>` entries on production correspond to exactly these 27 (27 image tags counted). `imageAlt` for each generated post equals the post title [R].

### 7.2 External images
18 posts use `https://images.unsplash.com/…` URLs (the 6 long new guides + the older 12 incl. Canada teaser). These are remote, nothing to restore locally; they are in `data/posts.json`.

### 7.3 Other assets
- `/images/dr-anoop-jaiswar.jpeg` — referenced by the bundle; **already in git** (`public/images/`).
- No other first-party image paths found in the bundle (`.png`/`.webp`: 0 hits).

---

## 8. Differences between production and GitHub

### 8.1 Content volume

| | Production | Git | Missing from git |
|---|-----------|-----|------------------|
| Locations | 12 | 7 | **5** (borivali, kandivali, santacruz, khar, bandra) |
| Blog posts (indexable) | 44 | 11 | **33** |
| Standalone landing pages | + `/doctor-on-call-mumbai` | none | **1** page + route + footer/nav links |
| Local blog images | 27 | 0 | **27** |
| Services | 10 | 10 | 0 (but 6 of 10 differ, see below) |

### 8.2 "Shared but different" content — the pattern

Every shared item that differs differs by **exactly one line (one string)**, and in every case the production wording is a **service-area rewrite**: git says things like "across Mumbai" / "western suburbs"; production says **"on the Western line, from Borivali to Bandra. Not the Central line. Not the Harbour line."** Examples:

| Item | Git (older) | Production |
|------|-------------|------------|
| Location `ram-mandir.intro` | "…is part of Doconnect's regular western-suburb coverage…" | "Ram Mandir, between Goregaon and Kandivali, is on Doconnect's Western line, from Borivali to Bandra. We visit homes around Ram Mandir Road and the station. We do not visit the Central line or the Harbour line." |
| Location `jogeshwari.faq` (night availability) | "…for Jogeshwari and surrounding suburbs." | "…for Jogeshwari on the Western line. We do not visit the Central line or the Harbour line." |
| Location `andheri-west.faq` (office answer) | "…We primarily serve patients through home visits across Mumbai." | "Home visits are only on the Western line, from Borivali to Bandra. Not the Central line. Not the Harbour line." |
| Post `home-healthcare-elderly-parents-mumbai.faq` | "…across Mumbai's western suburbs…" | "…on the Western line, from Borivali to Bandra. Not the Central line. Not the Harbour line…" |
| Posts `fever…`, `home-care-after-hospital-discharge`, `home-healthcare-options-senior-citizens-mumbai`, `persistent-cough…` | "across Mumbai" / "western suburbs" | Western-line-only wording (same single-line pattern) |

Differing items (full list):  
Locations — `ram-mandir` (intro), `jogeshwari` (faq), `andheri-west` (faq).  
Posts — `home-healthcare-elderly-parents-mumbai` (faq), `fever-when-to-consult-doctor` (sections), `home-care-after-hospital-discharge` (sections, faq), `home-healthcare-options-senior-citizens-mumbai` (sections), `persistent-cough-when-medical-attention` (sections).  
Services — 6 of 10 differ (`nebulisation`, `sugar-check`, `injection-administration` [benefits, faq], `urgent-care` [benefits, faq], `nursing-care`, `physiotherapy` [faq]); the other 4 identical.

**Implication:** production = git + a June→October "Western line only" content rewrite + 33 new posts + 5 new locations + 1 new landing page. Production is strictly **newer** than git `main`.

### 8.3 Metadata — static pages (title / description) [R]

| Path | Title (prod) | Description changed vs git? |
|------|--------------|------------------------------|
| `/` | Doconnect \| Doctor Home Visit in Mumbai \| Doctor at Home | **Yes** — now "…Western line, from Borivali to Bandra…" |
| `/about` | About Doconnect \| Home Healthcare Service in Mumbai | **Yes** (description) |
| `/services` | Home Healthcare Services in Mumbai \| Doconnect | **Yes** (description) |
| `/doctor-home-visit-mumbai` | Doctor Home Visit in Mumbai \| Book a Doctor at Home \| Doconnect | **Yes** (description) |
| `/doctor-on-call-mumbai` | Doctor on Call in Mumbai \| 24-Hour Home Visit \| Doconnect | **New page** |
| `/locations` | Doctor Home Visit Locations in Mumbai \| Doconnect | **Yes** (description) |
| `/packages` | Home Healthcare Packages & Plans in Mumbai \| Doconnect | no |
| `/doctors` | Our Doctors \| Dr. Anoop Jaiswar & Verified Doctor Network \| Doconnect Mumbai | **Yes** (description) |
| `/blog` | Doctor Home Visit Mumbai Blog \| Healthcare Guides \| Doconnect | no |
| `/faq` | Doctor Home Visit Mumbai: Charges, Near Me, Elderly Care \| Doconnect | **Yes** — title **and** description |
| `/contact` | Contact Doconnect \| Book a Doctor Home Visit in Mumbai | **Yes** (description) |
| 404 | Page Not Found \| Doconnect | no |

Verbatim production descriptions for these are in the compiled bundle (script `tools/seo_calls.py` prints them all).

### 8.4 Behavioural differences in the compiled page components [C]

| Component | Production has, git does not |
|-----------|------------------------------|
| `LocationDetail` (`rp`) | Service-area sentence (`vo`) + shared component `Qm`; "Read the {Area} home-visit guide" link driven by `gm` map; "Services available" slices first 7 services |
| `BlogPost` (`pp`) | `directAnswer` callout; `table` sections; `further[]` "Read next" links; Article schema adds `abstract`, absolute-izes local image URLs; related-posts exclude `isResourceLink`; "Doconnect services near you" chips (Doctor on call, Doctor Home Visit, first 5 locations); CTA copy "From Borivali to Bandra only…" |
| Footer (`Bo`) | "Doctor on Call" link; 12-location list; Western-line-only blurb |
| `site` constants | Geo `lat 19.13852, lng 72.82896` (git: 19.1136 / 72.8697); service-area text `bo`; 12-area array `xo`; Google reviews URL (full search link); `Gg` area/pincode list (Dahisar, Borivali West…) |
| `index.html` shell | GTM `GTM-WDB2N5RB`, fonts Source Sans 3 / Source Serif 4 (git: Plus Jakarta / DM Sans) |
| `llms.txt` | 2,242 bytes, area list + NAP + "Key pages" incl. doctor-on-call + new blogs (git: 1,010 bytes, 7 areas) |
| `robots.txt` | Same content (130 vs 137 bytes, whitespace only) |

### 8.5 Sitemap (re-verified)

| | Production | Git `public/sitemap.xml` |
|---|-----------|--------------------------|
| URLs | 82 | 43 |
| `lastmod` | 2026-10-16 | 2026-09-23 |
| `xmlns:image` + `<image:image>` | Yes, on **27** blog URLs (those with local images) | None |
| Blog priority | 0.6 | 0.5 |
| `/doctor-on-call-mumbai` | 0.9 / weekly | absent |
| Git-only URLs | — | 0 |

Production-only: 39 URLs (1 landing page, 5 locations, 33 blogs). Duplicates: none.

---

## 9. Content that cannot be recovered [X]

| Item | Why | Impact |
|------|-----|--------|
| Original source files, file names, folder layout, comments, import structure | No source map is served; minification removed them | Medium — cosmetic/organisational; content is intact |
| **`scripts/generate-sitemap.js` (production version)** | Build script, not in the browser bundle. Production sitemap has image tags and `lastmod 2026-10-16` that the git script cannot produce | **Must be rewritten.** What it needs to output is fully known from the live sitemap (82 URLs, priorities, image tags for the 27 local-image posts) — [D] derived, not recovered |
| Original JSX text of pages | Only compiled `jsx()` calls exist | Rebuild from `compiled/*.js` by hand; behaviour is recoverable, formatting is not |
| Other **non-exported** data constants (e.g. copy inside `Dh`/`Qm`/`Ph` shared blocks, `Gg` area list, pricing text) | Present in the bundle (so recoverable) but only the datasets in §3 plus `tp`/`np` were exported in this pass | Low — extract before restoring those components |
| Contents/design of `Home`, `About`, `Doctors`, `Packages`, `Faq`, `Contact` copy | Recoverable as compiled JSX; not exported to `data/` here. Static titles/descriptions are recovered (§8.3) | Low–Medium — needed only if those pages must match production exactly |
| Git history / commit author info for the Oct 2026 changes | Not in a front-end bundle | None for content |
| Production **backend/admin** (`/admin/*.php`, DB) | Out of scope of the JS bundle | Separate migration (see prior SQL import) |
| `/images/blog/*` originals at full resolution | Only the optimised JPEGs served on production exist | Low |

---

## 10. Files saved in this folder

`deploy/production-recovery-2026-12-24/`

| Path | What | Label |
|------|------|-------|
| `RECOVERY-REPORT.md` | this report | — |
| `data/locations.json` | 12 locations, full copy | [R] |
| `data/posts.json` | 45 posts, full copy | [R] |
| `data/services.json` | 10 services | [R] |
| `data/areaBlogMap.json` | location → blog slug map (`gm`) | [R] |
| `data/locationOrder.json`, `data/pricingPlans.json` | location order `Io`; plans `Rh` | [R] |
| `data/doctorOnCallSteps.json` | "How the call works" steps (`np`) | [R] |
| `analysis/analysis.json` | per-item git-vs-prod diff | derived analysis |
| `analysis/inventory.md` | tables for all 12 locations + 45 posts | derived |
| `analysis/images-check.json` | 27 image HTTP/magic-byte results | verified |
| `compiled/*.compiled.js` | 18 compiled page components + `tp` | [C] |
| `compiled/_manifest.json` | name → role → offset | derived |
| `images-blog/*.jpg` | 27 production blog images | [R] |
| `public-files/` | live `sitemap.xml`, `llms.txt`, `robots.txt`, `index.html` | [R] |
| `tools/` | extraction/analysis scripts (read-only) | tooling |

Not stored: the 861 KB production bundle (re-downloadable) and any credentials.

---

## 11. Recommended exact files to restore (task: "Recommended exact files to restore")

Order matters; do these in a new branch, not on `main`, and do not deploy/DNS-switch until parity checks pass.

**A. Data (restore from `data/*.json`, converting to ES modules)**

1. `frontend/src/data/locations.js` — replace with 12 locations (7 existing updated for the 3 differing items + 5 new), keep `locationPath()`.
2. `frontend/src/data/posts.js` — add the 33 posts; update the 5 differing existing ones. Keep the `blogTeaser` entry. Reproduce the `pm()` factory *or* flatten the 27 generated posts to literals (content is the same).
3. `frontend/src/data/services.js` — update the 6 services that differ (`faq`, plus `benefits` for two).
4. `frontend/src/data/site.js` — add service-area text, 12-area array, geo coordinates `19.13852 / 72.82896`, Google reviews URL, `Gg` areas list; update static page titles/descriptions per §8.3.
5. New: `frontend/src/data/areaBlogMap.js` (from `gm`) used by LocationDetail's guide link.

**B. Pages / routes**

6. **New** `frontend/src/pages/DoctorOnCallMumbai.jsx` — rebuild from `compiled/ap__DoctorOnCallMumbai.compiled.js`; add FAQ data `tp` and steps `np`.
7. `frontend/src/App.js` — add `<Route path="/doctor-on-call-mumbai" …/>` (before `/locations`, matching production order).
8. `frontend/src/pages/LocationDetail.jsx` — port `rp` additions (service-area line, guide link).
9. `frontend/src/pages/BlogPost.jsx` — port `pp` additions (`directAnswer`, tables, `further`, absolute image URL in Article schema, services-near-you chips).
10. `frontend/src/pages/Blog.jsx`, `Locations.jsx`, `Footer.jsx`, `Header.jsx` (nav "Doctor on Call") — port listing/footer behaviour from `hp`, `op`, `Bo`.
11. Page copy for `Home/About/Services/DoctorHomeVisit/Doctors/Faq/Contact` — port titles/descriptions (§8.3) and body text from `compiled/` if exact parity is required.

**C. Assets**

12. `frontend/public/images/blog/*.jpg` — copy the 27 files from `images-blog/`.
13. `frontend/public/llms.txt` — replace with production's (`public-files/llms.txt`).
14. `frontend/public/index.html` — add GTM snippet and fonts only if intentionally preserving production.

**D. Sitemap**

15. `frontend/scripts/generate-sitemap.js` — **rewrite** to derive URLs from the data modules (locations, posts, services), emit `xmlns:image` and `<image:image>` for posts with local images, set priorities (blogs 0.6, doctor-on-call 0.9), and `lastmod` from data. Target output = the 82-URL production sitemap in `public-files/sitemap.xml`.
16. `frontend/public/sitemap.xml` — regenerate; diff against `public-files/sitemap.xml` (expect only `lastmod` differences).

**E. Verification before any SEO work**

- `npm run build` then grep the bundle for `borivali`, `kandivali`, `doctor-on-call-mumbai`, `home-visit-doctor-borivali-west`.
- Re-run `tools/analyze.js`-style diff: 12/12 locations, 44/44 blogs identical to `data/*.json`.
- Compare generated sitemap to production (82 URLs).

---

## 12. Summary

- **Source map:** not published; no `sourcesContent`; original source files are **not** recoverable that way.
- **Content:** fully recovered from the compiled bundle — all 12 locations, 45 posts (33 missing from git, ≈13.2k words), 10 services, doctor-on-call page + FAQ, static page metadata, route table, and all 27 local blog images.
- **Production vs git:** production is newer; shared items differ by single-line "Western line only" rewrites; git lacks 5 locations, 33 posts, 1 landing page, 27 images and the production sitemap shape.
- **Not recoverable:** original source text/structure and the production `generate-sitemap` script (must be rewritten; its output is fully specified by the live sitemap).

# DOConnect SEO fix validation report

Date: 2026-12-24. All checks below ran offline or against a local Apache (`http://127.0.0.1:8099`, `X-Forwarded-Proto: https`) serving `frontend/build`. Nothing here is a measurement of the live host unless stated in "After deploy".

## Result

| Check | Command | Result |
|---|---|---|
| Build + prerender | `npm run build` | 71 pages + `app-shell.html` |
| Regression suite (canonical, unique title/description, one H1, content in initial HTML, no noindex, no duplicate meta, internal links, JSON-LD validity and visible-content match, images, sitemap) | `npm run seo:regression` | 71 pages, **0 FAIL, 0 WARN** |
| Sitemap integrity | included above | 71 URLs in sitemap, 71 built pages, each canonical equals its own URL |
| Retired URLs | included above | 12 retired URLs (11 area articles + the old Borivali slug) are absent from build, sitemap and internal links |
| Cache headers (GET and HEAD) | `npm run seo:headers -- --base http://127.0.0.1:8099` | all passed: 2 hashed assets, 6 HTML pages, 8 other |
| Redirects (local Apache) | `curl -I` | `/blog/home-visit-doctor-malad` 301 -> `/locations/doctor-home-visit-malad`; `/about.html` 301 -> `/about`; `/about/` 301 -> `/about`; `/doctors` 200 |
| Regression suite can fail | `--build` against a mutated build (earlier run) | the suite reported FAIL for each injected fault (broken canonical, link to a retired URL, missing dimensions) |
| Hydration | browser console on `/`, `/doctors` | hydration check clean on the SEO build; the new team sections rendered identically after load in the browser (no console capture was kept) |
| Visual / responsive | browser, desktop and 390 px | co-founders and doctor panel render, no horizontal overflow |
| Claims register | `node scripts/claims-scan.mjs` | produced; items to confirm are listed in the implementation report |

Raw output: `deploy/seo-fix-2026-12-24/regression-final.json` (graph and titles for all 71 pages); earlier runs `regression-run-1..3.json`.

## Internal links, before and after

See the table in `SEO-FIX-IMPLEMENTATION-REPORT.md` (B1-B3); data in `deploy/seo-fix-2026-12-24/data/link-stats.json`.

## Not verified (and why)

- **Lighthouse / PageSpeed lab scores:** not run here. No Core Web Vitals numbers are claimed, lab or field.
- **Production HTTP headers and redirects:** only checked locally. LiteSpeed on MilesWeb should honour the same `.htaccess` directives (it did for the earlier canonical deploy), but this is confirmed only after deploy; see below.
- **First-hop http -> https / non-www -> www** (item F1): needs the host.
- **Google's view of the pages:** no Search Console access; run URL Inspection on `/`, `/doctors`, `/locations/doctor-home-visit-borivali` after deploy.

## BLOCKED items (carried over from the implementation report)

F1 host-level redirect; A3 Search Console overlap data; A4 real publication dates; C1/C2 reviewer names and doctor registration numbers; D2 walk-in confirmation; real logo and photographs; favicon approval.

## Deployment instructions

Target: MilesWeb account `testwebs2@45.199.139.32`, document root `~/doconnect.org`, key `C:\Users\Hp\.ssh\milesweb_uat_deploy`. DNS is not changed by any of this.

1. Build and validate (in `frontend/`):
   ```
   npm run build
   npm run seo:regression
   ```
2. Backup on the server:
   ```
   ssh -i C:\Users\Hp\.ssh\milesweb_uat_deploy testwebs2@45.199.139.32 "cd ~ && tar -czf doconnect-backup-20261224-seo.tgz doconnect.org"
   ```
3. Upload from **cmd** (not PowerShell; PowerShell corrupts binary pipes). This excludes the server's real `api/config.php`, and the tar stream carries dotfiles such as `.htaccess`:
   ```
   cd /d C:\xampp\htdocs\doconnect-emergent\frontend\build
   tar --exclude=./api/config.php -cf - . | ssh -i C:\Users\Hp\.ssh\milesweb_uat_deploy testwebs2@45.199.139.32 "cd ~/doconnect.org && tar -xf -"
   ```
4. Verify against the MilesWeb IP:
   ```
   curl.exe -skI --resolve www.doconnect.org:443:45.199.139.32 https://www.doconnect.org/blog/home-visit-doctor-malad
   curl.exe -skI --resolve www.doconnect.org:443:45.199.139.32 https://www.doconnect.org/doctors
   node scripts/seo-validate.mjs --ip 45.199.139.32
   ```
   Expect: 301 to `/locations/doctor-home-visit-malad`; 200 for `/doctors`; validator passing.
5. Rollback: `ssh ... "cd ~ && tar -xzf doconnect-backup-20261224-seo.tgz"`.
6. After DNS points to this host: submit `https://www.doconnect.org/sitemap.xml` in Search Console, URL-Inspect the key pages, and watch the 11 retired URLs for a week.

Rotate the database password that was shared in chat earlier, and keep `api/config.php` out of git (it is in `.gitignore`).

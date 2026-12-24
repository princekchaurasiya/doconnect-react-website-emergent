import { LOCATIONS } from "./locations";
import { SERVICES } from "./services";
import { POSTS } from "./posts";

/**
 * Internal-link relations (audit items B1-B3).
 *
 * Before: every location page linked the same 4 neighbours (`LOCATIONS.slice(0, 4)`) and the same first 7
 * services, every article linked the same first 5 locations and the same first 3 posts. Result: Borivali,
 * Kandivali, Malad and Goregaon collected most of the contextual links, and Physiotherapy, Home Lab Testing and
 * Mental Health Support collected almost none.
 *
 * After: relations are computed from real data - geography (the Western-line order of LOCATIONS and the
 * `nearby` lists supplied with each location), the services an article actually talks about, the areas it
 * mentions, and topic overlap between articles. Nothing here changes what a page claims; it only decides which
 * existing pages are linked from where.
 */

/* ---------------------------------------------------------------- locations (B1) */

const norm = (s) => s.toLowerCase().replace(/\s+(west|east)$/, "").trim();

/** `nearby` names from locations.js that have their own location page (e.g. "Andheri West" -> andheri-west). */
export function linkedNearbyName(name) {
  const exact = LOCATIONS.find((l) => l.name.toLowerCase() === name.toLowerCase());
  if (exact) return exact;
  return LOCATIONS.find((l) => norm(l.name) === norm(name)) || null;
}

/**
 * Closest other location pages by Western-line order (north to south), `count` of them. Ties alternate between
 * the northern and southern neighbour so a mid-line area gets a balanced north/south pair. End-of-line areas
 * (Borivali, Bandra) can only have neighbours on one side - that is the real geography.
 */
export function nearbyLocations(slug, count = 4) {
  const i = LOCATIONS.findIndex((l) => l.slug === slug);
  return LOCATIONS.map((l, j) => ({ l, j }))
    .filter(({ j }) => j !== i)
    .sort((a, b) => {
      const da = Math.abs(a.j - i);
      const db = Math.abs(b.j - i);
      if (da !== db) return da - db;
      const northFirst = i % 2 === 0;
      return (northFirst ? a.j - b.j : b.j - a.j);
    })
    .slice(0, count)
    .map(({ l }) => l);
}

/* ---------------------------------------------------------------- services (B3) */

/** Which service(s) an article is about, from what it actually says. */
const SERVICE_PATTERNS = {
  "nebulisation-at-home": /nebuli[sz]|inhaler|asthma|wheez/g,
  "sugar-check-at-home": /blood sugar|glucose|diabet|glucometer/g,
  "injection-administration-at-home": /injection|vaccin/g,
  "dressing-wound-care-at-home": /dressing|wound|bedsore|pressure sore/g,
  "urgent-care-at-home": /urgent|acute|high fever|emergency/g,
  "iv-fluid-therapy-at-home": /\biv\b|drip|dehydrat|saline|intravenous/g,
  "nursing-care-at-home": /nursing|\bnurse|bedridden|caregiver/g,
  "physiotherapy-at-home": /physio|rehabilitat|mobility|exercise|joint pain|back pain/g,
  "home-lab-testing": /lab test|blood test|sample collection|pathology|diagnostic|home lab|\btests?\b/g,
  "mental-health-support-at-home": /mental|anxiety|depress|stress|dementia|counsel|insomnia|loneliness/g,
};

const postText = (p) =>
  [p.title, p.excerpt, p.directAnswer, ...(p.sections || []).flatMap((s) => [s.h2, ...(s.paragraphs || []), ...(s.list || [])])]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

const count = (re, text) => (text.match(re) || []).length;

const textCache = new Map();
const cached = (p) => {
  if (!textCache.has(p.slug)) textCache.set(p.slug, { all: postText(p), title: `${p.title} ${p.category || ""}`.toLowerCase() });
  return textCache.get(p.slug);
};

/** Up to `max` services an article is genuinely about (title hit, or several mentions in the body). */
export function servicesForPost(post, max = 3) {
  const { all, title } = cached(post);
  return SERVICES.map((s) => {
    const re = SERVICE_PATTERNS[s.slug];
    const t = re ? count(re, title) : 0;
    const b = re ? count(re, all) : 0;
    return { s, score: t * 5 + b };
  })
    .filter(({ score, s }) => score >= (s.slug === "home-lab-testing" || s.slug === "urgent-care-at-home" ? 6 : 3))
    .sort((a, b) => b.score - a.score)
    .slice(0, max)
    .map(({ s }) => s);
}

const serviceScore = (post, slug) => {
  const re = SERVICE_PATTERNS[slug];
  const { all, title } = cached(post);
  return re ? count(re, title) * 5 + count(re, all) : 0;
};

/** Articles that are actually about a service (for the "Guides" block on a service page). */
export function guidesForService(slug, max = 3) {
  const min = slug === "home-lab-testing" || slug === "urgent-care-at-home" ? 6 : 3;
  return POSTS.filter((p) => !p.isResourceLink)
    .map((p) => ({ p, score: serviceScore(p, slug) }))
    .filter((x) => x.score >= min)
    .sort((a, b) => b.score - a.score || a.p.slug.localeCompare(b.p.slug))
    .slice(0, max)
    .map((x) => x.p);
}
/**
 * Hand-set clinical adjacency between services (used on service pages). Each pairing is "people who need A
 * often need B at the same visit", so the link is useful, and every service is reachable from three others.
 */
export const SERVICE_RELATED = {
  "nebulisation-at-home": ["urgent-care-at-home", "nursing-care-at-home", "physiotherapy-at-home"],
  "sugar-check-at-home": ["home-lab-testing", "injection-administration-at-home", "nursing-care-at-home"],
  "injection-administration-at-home": ["nursing-care-at-home", "sugar-check-at-home", "iv-fluid-therapy-at-home"],
  "dressing-wound-care-at-home": ["nursing-care-at-home", "injection-administration-at-home", "physiotherapy-at-home"],
  "urgent-care-at-home": ["nebulisation-at-home", "iv-fluid-therapy-at-home", "home-lab-testing"],
  "iv-fluid-therapy-at-home": ["nursing-care-at-home", "urgent-care-at-home", "home-lab-testing"],
  "nursing-care-at-home": ["physiotherapy-at-home", "dressing-wound-care-at-home", "mental-health-support-at-home"],
  "physiotherapy-at-home": ["nursing-care-at-home", "mental-health-support-at-home", "dressing-wound-care-at-home"],
  "home-lab-testing": ["sugar-check-at-home", "urgent-care-at-home", "mental-health-support-at-home"],
  "mental-health-support-at-home": ["nursing-care-at-home", "physiotherapy-at-home", "home-lab-testing"],
};

export function relatedServices(slug) {
  return (SERVICE_RELATED[slug] || []).map((s) => SERVICES.find((x) => x.slug === s)).filter(Boolean);
}

/* ---------------------------------------------------------------- locations from articles (B1/B3) */

const hash = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

/**
 * Location pages to link from an article: the areas the article mentions (title first), otherwise one area from
 * each third of the Western line (north / middle / south) chosen by the article's slug, so links are spread
 * across all 12 pages instead of piling onto the first five.
 */
export function locationsForPost(post, max = 3) {
  const { all, title } = cached(post);
  const mentioned = LOCATIONS.map((l) => {
    const re = new RegExp(`\\b${l.name.toLowerCase().replace(/\s+/g, "\\s+")}\\b`, "g");
    return { l, score: count(re, title) * 5 + count(re, all) };
  })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, max)
    .map((x) => x.l);
  if (mentioned.length) return mentioned;
  const h = hash(post.slug);
  const per = Math.ceil(LOCATIONS.length / 3);
  return [0, 1, 2].map((t) => LOCATIONS[Math.min(LOCATIONS.length - 1, t * per + ((h + t * 3) % per))]);
}

/* ---------------------------------------------------------------- articles (B3) */

const STOP = new Set("a an the of in to for and or is are do does can how what why when who with at on my me you your it vs from by be get near mumbai doctor doctors home visit visits".split(" "));
const tokens = (t) => new Set(t.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter((w) => w && !STOP.has(w) && w.length > 2));

/**
 * Related articles. Relevance first (same category, shared topic words, shared services), then load balancing:
 * articles are assigned one at a time and a candidate that already has many inbound "related" links is
 * penalised, so equally relevant older articles are picked instead of the same few popular ones winning every
 * time. Deterministic (fixed order, no randomness) so every build produces the same links.
 */
let relatedCache = null;
function buildRelated(n) {
  const pool = POSTS.filter((p) => !p.isResourceLink);
  const svc = new Map(pool.map((p) => [p.slug, new Set(servicesForPost(p).map((s) => s.slug))]));
  const tok = new Map(pool.map((p) => [p.slug, tokens(p.title)]));
  const load = new Map(pool.map((p) => [p.slug, 0]));
  const out = new Map();
  for (const post of [...pool].sort((a, b) => a.slug.localeCompare(b.slug))) {
    const scored = pool
      .filter((p) => p.slug !== post.slug)
      .map((p) => {
        let score = p.category === post.category ? 3 : 0;
        for (const w of tok.get(p.slug)) if (tok.get(post.slug).has(w)) score += 2;
        for (const s of svc.get(p.slug)) if (svc.get(post.slug).has(s)) score += 1;
        return { p, score, tie: (hash(`${post.slug}|${p.slug}`) % 100) / 100 };
      });
    const chosen = [];
    while (chosen.length < n && scored.length) {
      scored.forEach((c) => { c.eff = c.score - 0.7 * load.get(c.p.slug) + c.tie; });
      scored.sort((a, b) => b.eff - a.eff);
      const pick = scored.shift();
      chosen.push(pick.p);
      load.set(pick.p.slug, load.get(pick.p.slug) + 1);
    }
    out.set(post.slug, chosen);
  }
  return out;
}

export function relatedPosts(post, n = 4) {
  if (!relatedCache || relatedCache.n !== n) relatedCache = { n, map: buildRelated(n) };
  return relatedCache.map.get(post.slug) || [];
}
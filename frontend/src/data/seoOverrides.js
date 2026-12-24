/**
 * Search-result titles / descriptions for articles whose on-page title or description is longer than a SERP
 * snippet (~60 / ~160 characters). The on-page H1 and the article body are NOT changed - only the <title> and
 * meta description, and only wording that was already on the page is shortened (no new claims).
 */
export const POST_SEO = {
  "doctor-on-call-mumbai-what-families-should-know": {
    title: "Doctor on Call in Mumbai: What Families Should Expect",
    description: "A doctor on call in Mumbai can be reached, and can come home, even at night. What the call covers, what it does not, and how Doconnect books it.",
  },
  "night-doctor-at-home-andheri-western-suburbs": {
    title: "Calling a Doctor at Night on the Western Line",
    description: "A night doctor at home on the Western line, Borivali to Bandra, is for problems that should not wait until morning but are still safe to see at home.",
  },
  "primary-care-doctor-vs-family-doctor": { title: "Primary Care Doctor vs Family Doctor: What Differs?" },
  "how-to-book-doctor-at-home-mumbai": { title: "How to Book a Doctor at Home in Mumbai: Step-by-Step" },
  "home-healthcare-elderly-parents-mumbai": { title: "Home Healthcare for Elderly Parents in Mumbai: Family Guide" },
  "doctor-home-visit-vs-clinic-visit": { title: "Doctor Home Visit vs Clinic Visit: Which Is More Convenient?" },
  "home-care-after-hospital-discharge": { title: "Home Care After Hospital Discharge: What to Know" },
  "doctor-for-home-visit-near-me-mumbai": {
    description: "A doctor for a home visit near you on Mumbai's Western line, Borivali to Bandra. Open 24 hours. Not a chat, and not the Central or Harbour line.",
  },
  "doctor-home-visit-cost-mumbai": {
    description: "Doctor home visit charges in Mumbai are quoted on the call, before the doctor leaves. See what changes the bill. There is no single price for every home.",
  },
  "how-to-choose-a-home-visit-doctor-mumbai": {
    description: "Choose a home visit doctor on Mumbai's Western line by who actually comes, whether they refuse unsafe cases, and whether the price is clear.",
  },
  "quickest-way-to-see-a-doctor-mumbai": {
    description: "In an emergency, go to hospital. For a home visit on the Western line, call 084248 45423 and ask for the arrival window. No fixed number of minutes is promised.",
  },
};

const MAX_TITLE = 60;

/** `<title>` for an article: " | Doconnect" is appended only when the whole title still fits in 60 characters. */
export function postTitleTag(post) {
  const base = POST_SEO[post.slug]?.title || post.title;
  const withBrand = `${base} | Doconnect`;
  return withBrand.length <= MAX_TITLE ? withBrand : base;
}

export function postDescription(post) {
  return POST_SEO[post.slug]?.description || post.metaDescription;
}

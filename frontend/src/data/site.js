export const SITE = {
  name: "Doconnect",
  domain: "https://www.doconnect.org",
  tagline: "Doctor Home Visit in Mumbai",
  phoneDisplay: "084248 45423",
  phoneIntl: "+918424845423",
  phoneTel: "tel:+918424845423",
  whatsapp:
    "https://wa.me/918424845423?text=" +
    encodeURIComponent(
      "Hello Doconnect, I would like to book a doctor home visit in Mumbai."
    ),
  whatsappSurgery:
    "https://wa.me/918424845423?text=" +
    encodeURIComponent(
      "Hello Doconnect, I need surgery guidance. Please help me speak with the right doctor."
    ),
  whatsappMembership:
    "https://wa.me/918424845423?text=" +
    encodeURIComponent(
      "Hello Doconnect, I want the monthly plan from ₹5,000. Please confirm 2 home visits free and doctor call free."
    ),
  email: "info@doconnect.org",
  addressLine1: "S-II C-1, BMC Colony, Anand Nagar,",
  addressLine2: "Andheri West, Mumbai, Maharashtra 400053",
  addressFull:
    "S-II C-1, BMC Colony, Anand Nagar, Andheri West, Mumbai, Maharashtra 400053",
  hours: "Open 24 hours",
  rating: "5.0",
  ratingNote: "Google rating",
  googleReviewsUrl:
    "https://www.google.com/search?q=Doconnect+%7C+Home+visit+doctor+on+call+%7C+Doctor+For+Home+Visit&hl=en&stick=H4sIAAAAAAAA_-NgU1I1qDBOSjVPMk8xSUoyTUpJMjO0MqgwNDVNtTQxTjJKTDE1SE62XMRq65KfnJ-Xl5pcolCj4JGfm6pQllmcWaKQkp9ckl-kkJ-nkJyYkwOUc4EIuAExWFkYSBkAqY5ZjmkAAAA",
  directionsUrl:
    "https://www.google.com/maps/dir/?api=1&destination=" +
    encodeURIComponent(
      "Doconnect Home visit doctor on call BMC Colony Anand Nagar Andheri West Mumbai 400053"
    ),
  mapEmbed:
    "https://www.google.com/maps?q=" +
    encodeURIComponent(
      "Doconnect Home visit doctor on call BMC Colony Anand Nagar Andheri West Mumbai 400053"
    ) +
    "&hl=en&z=17&output=embed",
};

export const NAV = [
  { label: "Home", to: "/" },
  { label: "About", to: "/about" },
  { label: "Services", to: "/services" },
  { label: "Doctor Home Visit", to: "/doctor-home-visit-mumbai" },
  { label: "Surgery", to: "/surgery-care" },
  { label: "Locations", to: "/locations" },
  { label: "Packages", to: "/packages" },
  { label: "Doctors", to: "/doctors" },
  { label: "Blog", to: "/blog" },
  { label: "FAQ", to: "/faq" },
  { label: "Contact", to: "/contact" },
];

export const TIME_SLOTS = [
  "08:00 - 10:00 am",
  "10:00 - 12:00 pm",
  "12:00 - 02:00 pm",
  "02:00 - 04:00 pm",
  "04:00 - 06:00 pm",
  "06:00 - 08:00 pm",
  "08:00 - 10:00 pm",
  "10:00 - 12:00 am",
];

export const TRUST_STRIP = [
  { title: "Available 24/7", text: "Day or night, our team is reachable." },
  { title: "Doctor Home Visits", text: "Qualified doctors at your doorstep." },
  { title: "Convenient At-Home Care", text: "No travel, no clinic queues." },
  { title: "Western line only", text: "Borivali to Bandra. Not Central or Harbour." },
];

export const TESTIMONIALS = [
  {
    name: "Ramesh Dhoklam",
    text: "Everything was arranged quickly and easily. The customer service was excellent, and I got the help I needed without delay.",
  },
  {
    name: "Prince Chaurasiya",
    text: "The booking process was straightforward. I secured my appointments without any issues. Highly satisfied!",
  },
  {
    name: "Shashank Sinha",
    text: "I was impressed by the care and professionalism shown by Doconnect. They were always available to answer my questions and ensure everything went smoothly.",
  },
  {
    name: "Jayesh Patel",
    text: "I had a fantastic experience with Doconnect! Booking a doctor for a home visit was quick, and arranging lab tests was hassle-free.",
  },
  {
    name: "Vijay Gore",
    text: "The Doconnect team was incredibly helpful. Their service exceeded my expectations, and I highly recommend it for anyone needing medical assistance.",
  },
];

export const IMAGES = {
  hero: "/images/stock/hero.jpg",
  heroAlt:
    "A doctor in a white coat with a stethoscope holding a smartphone",
  elderly:
    "/images/stock/elderly.jpg",
  elderlyAlt: "A doctor talking with an older patient seated on a hospital bed",
  stethoscope:
    "/images/stock/stethoscope.jpg",
  stethoscopeAlt: "Surgeons working in an operating theatre",
  consult:
    "/images/stock/consult.jpg",
  consultAlt: "Two doctors reviewing scan images on a monitor",
  nurse:
    "/images/stock/nurse.jpg",
  nurseAlt: "Hands in blue medical gloves",
  lab: "/images/stock/lab.jpg",
  labAlt: "A laboratory with sample-testing equipment",
  physio:
    "/images/stock/physio.jpg",
  physioAlt: "A woman doing a floor exercise on a mat",
  mumbai:
    "/images/stock/mumbai.jpg",
  mumbaiAlt: "The Gateway of India in Mumbai at sunset",
  care:
    "/images/stock/care.jpg",
  careAlt: "A doctor talking with an older woman",
  doctorTablet:
    "/images/stock/doctor-tablet.jpg",
  doctorTabletAlt: "Two people holding hands in a comforting gesture",
};

/** Verified office location — Anand Nagar, Andheri West (production values) */
export const GEO_COORDINATES = {
  latitude: 19.13852,
  longitude: 72.82896,
};

/** Service-area wording used across production (Western line only). */
export const SERVICE_AREA_LINE =
  "Western line only, from Borivali to Bandra. Not the Central line. Not the Harbour line.";

export const SERVICE_AREA_TEXT =
  "Doconnect visits homes only on Mumbai's Western line, from Borivali to Bandra. That includes Borivali, Kandivali, Malad, Goregaon, Ram Mandir, Jogeshwari, Andheri, Vile Parle, Santacruz, Khar and Bandra. We do not visit the Central line or the Harbour line.";

export const SERVICE_AREAS = [
  "Borivali",
  "Kandivali",
  "Malad",
  "Goregaon",
  "Ram Mandir",
  "Jogeshwari",
  "Andheri West",
  "Andheri",
  "Vile Parle",
  "Santacruz",
  "Khar",
  "Bandra",
];

const AREA_SAME_AS = {
  Mumbai: "https://en.wikipedia.org/wiki/Mumbai",
  "Andheri West": "https://en.wikipedia.org/wiki/Andheri",
  Andheri: "https://en.wikipedia.org/wiki/Andheri",
  Jogeshwari: "https://en.wikipedia.org/wiki/Jogeshwari",
  Goregaon: "https://en.wikipedia.org/wiki/Goregaon",
  Malad: "https://en.wikipedia.org/wiki/Malad",
  "Vile Parle": "https://en.wikipedia.org/wiki/Vile_Parle",
};

export const ORGANIZATION_ID = `${SITE.domain}/#organization`;
export const WEBSITE_ID = `${SITE.domain}/#website`;

const OPEN_ALL_WEEK = {
  "@type": "OpeningHoursSpecification",
  dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
  opens: "00:00",
  closes: "23:59",
};

/**
 * Sitewide organisation node (audit item D2).
 *
 * Operating model, as stated on the site itself: Doconnect is a doctor HOME-VISIT service. The doctor travels to
 * the patient's home on the Western line; the Andheri West address is the office / registered address (it is
 * what the Google listing and every NAP block use). The site never says patients can walk in.
 *
 * Therefore the type is `MedicalBusiness` (a schema.org LocalBusiness subtype: name, address, phone, 24-hour
 * hours and the areas served are all visible on the pages) and NOT `MedicalClinic`, which would assert a clinic
 * premises that patients attend. Removed because nothing visible supports them: `logo` (it pointed at a stock
 * photo - there is no logo asset), `priceRange` ("$$"), `contactPoint.availableLanguage` (no page lists
 * languages) and the Google *search* URL in `sameAs` (not an entity profile).
 * If the owner confirms walk-in consultations at the office, switch back to MedicalClinic.
 */
export const localBusinessSchema = {
  "@context": "https://schema.org",
  "@type": "MedicalBusiness",
  "@id": ORGANIZATION_ID,
  name: "Doconnect",
  alternateName: "Doconnect Home Healthcare",
  url: SITE.domain,
  image: `${SITE.domain}${IMAGES.hero}`,
  telephone: "+918424845423",
  email: SITE.email,
  description:
    "Doconnect sends a doctor to the patient's home on Mumbai's Western line, from Borivali to Bandra. Not the Central line. Not the Harbour line. Open 24 hours. Office: S-II C-1, BMC Colony, Anand Nagar, Andheri West, Mumbai 400053.",
  slogan: "Doctor home visit in Mumbai",
  address: {
    "@type": "PostalAddress",
    streetAddress: "S-II C-1, BMC Colony, Anand Nagar",
    addressLocality: "Andheri West",
    addressRegion: "Maharashtra",
    postalCode: "400053",
    addressCountry: "IN",
  },
  geo: {
    "@type": "GeoCoordinates",
    latitude: GEO_COORDINATES.latitude,
    longitude: GEO_COORDINATES.longitude,
  },
  hasMap: SITE.directionsUrl,
  founder: [
    { "@type": "Person", "@id": `${SITE.domain}/doctors/dr-anoop-jaiswar`, name: "Dr. Anoop Jaiswar", jobTitle: "Founder & General Physician", url: `${SITE.domain}/doctors/dr-anoop-jaiswar` },
    { "@type": "Person", "@id": `${SITE.domain}/doctors/prince-chaurasiya`, name: "Prince Chaurasiya", jobTitle: "Co-Founder, Technology & technical operations", url: `${SITE.domain}/doctors/prince-chaurasiya` },
  ],
  openingHoursSpecification: OPEN_ALL_WEEK,
  areaServed: SERVICE_AREAS.map((name) => {
    const node = { "@type": "AdministrativeArea", name: `${name}, Mumbai` };
    if (AREA_SAME_AS[name]) node.sameAs = AREA_SAME_AS[name];
    return node;
  }),
  medicalSpecialty: "PrimaryCare",
  knowsAbout: [
    "Doctor home visit",
    "Home nursing",
    "Nebulisation at home",
    "Injection at home",
    "Wound dressing at home",
    "IV fluid therapy at home",
    "Physiotherapy at home",
    "Home sample collection",
  ],
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Home medical services in Mumbai",
    itemListElement: [
      "Doctor home visit",
      "Nebulisation at home",
      "Injection at home",
      "Wound care at home",
      "IV fluid therapy",
      "Nursing care",
      "Physiotherapy",
      "Home lab testing",
    ].map((name) => ({ "@type": "Offer", itemOffered: { "@type": "MedicalProcedure", name } })),
  },
  contactPoint: {
    "@type": "ContactPoint",
    telephone: "+918424845423",
    contactType: "customer service",
    areaServed: "IN",
    hoursAvailable: OPEN_ALL_WEEK,
  },
};

export const webSiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  url: SITE.domain,
  name: "Doconnect",
  description: "Doctor home visit and home healthcare in Mumbai — 24/7.",
  inLanguage: "en-IN",
  publisher: { "@id": ORGANIZATION_ID },
};

/**
 * Location landing pages. Previously each location page declared a second MedicalClinic with the Andheri West
 * address, i.e. 12 extra "clinics" that all shared one address and phone. A location page describes where the
 * ONE business travels to, so it is now a `Service` (the home visit) provided by the sitewide organisation node
 * and limited to this area. Same visible facts as before: name, area, phone, URL.
 */
export function locationLocalSchema(loc, path) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${SITE.domain}${path}#service`,
    name: `Doctor home visit in ${loc.name}, Mumbai`,
    serviceType: "Doctor home visit",
    url: `${SITE.domain}${path}`,
    description: loc.metaDescription,
    provider: { "@id": ORGANIZATION_ID },
    areaServed: {
      "@type": "Place",
      name: `${loc.name}, Mumbai, Maharashtra, India`,
    },
    availableChannel: {
      "@type": "ServiceChannel",
      serviceUrl: `${SITE.domain}/contact`,
      servicePhone: { "@type": "ContactPoint", telephone: "+918424845423", contactType: "customer service" },
    },
  };
}

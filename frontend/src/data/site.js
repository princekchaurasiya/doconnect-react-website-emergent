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
  hero: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1200&q=70",
  heroAlt:
    "Doconnect doctor consulting a patient during a home visit in Mumbai",
  elderly:
    "https://images.unsplash.com/photo-1581056771107-24ca5f033842?auto=format&fit=crop&w=1000&q=70",
  elderlyAlt: "Doctor checking blood pressure of an elderly patient at home",
  stethoscope:
    "https://images.unsplash.com/photo-1504439468489-c8920d796a29?auto=format&fit=crop&w=1000&q=70",
  stethoscopeAlt: "Stethoscope and medical equipment prepared for a home visit",
  consult:
    "https://images.unsplash.com/photo-1666214280557-f1b5022eb634?auto=format&fit=crop&w=1000&q=70",
  consultAlt: "Doctor in a friendly consultation with a patient",
  nurse:
    "https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?auto=format&fit=crop&w=1000&q=70",
  nurseAlt: "Nursing professional providing care",
  lab: "https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&w=1000&q=70",
  labAlt: "Laboratory sample testing",
  physio:
    "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=1000&q=70",
  physioAlt: "Physiotherapy exercise guidance",
  mumbai:
    "https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=1200&q=70",
  mumbaiAlt: "Western line from Borivali to Bandra, the only stretch Doconnect visits",
  care:
    "https://images.unsplash.com/photo-1576765608535-5f04d1e3f289?auto=format&fit=crop&w=1000&q=70",
  careAlt: "Caring hands supporting an elderly person",
  doctorTablet:
    "https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&w=1000&q=70",
  doctorTabletAlt: "Doctor reviewing patient records on a laptop",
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

export const localBusinessSchema = {
  "@context": "https://schema.org",
  "@type": "MedicalClinic",
  "@id": ORGANIZATION_ID,
  name: "Doconnect",
  alternateName: "Doconnect Home Healthcare",
  url: SITE.domain,
  image: IMAGES.hero,
  logo: IMAGES.hero,
  telephone: "+918424845423",
  email: SITE.email,
  description:
    "Doconnect sends a doctor to the patient's home on Mumbai's Western line, from Borivali to Bandra. Not the Central line. Not the Harbour line. Open 24 hours. Office: S-II C-1, BMC Colony, Anand Nagar, Andheri West, Mumbai 400053.",
  slogan: "Doctor home visit in Mumbai",
  priceRange: "$$",
  currenciesAccepted: "INR",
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
  sameAs: [SITE.googleReviewsUrl],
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
    availableLanguage: ["English", "Hindi", "Marathi"],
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

/** Local landing pages — reinforces Mumbai neighbourhood SEO */
export function locationLocalSchema(loc, path) {
  return {
    "@context": "https://schema.org",
    "@type": "MedicalClinic",
    "@id": `${SITE.domain}${path}#local`,
    name: `Doconnect — Doctor Home Visit in ${loc.name}`,
    url: `${SITE.domain}${path}`,
    telephone: "+918424845423",
    email: SITE.email,
    description: loc.metaDescription,
    address: localBusinessSchema.address,
    geo: localBusinessSchema.geo,
    areaServed: {
      "@type": "Place",
      name: `${loc.name}, Mumbai, Maharashtra, India`,
    },
    parentOrganization: { "@id": ORGANIZATION_ID },
  };
}

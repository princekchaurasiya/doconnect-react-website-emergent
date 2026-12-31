export const FOUNDER = {
  name: "Dr. Anoop Jaiswar",
  role: "Founder & General Physician",
  photo: "/images/dr-anoop-jaiswar.jpeg",
  photoAlt: "Dr. Anoop Jaiswar, Founder of Doconnect, in a clinic setting",
  credentials: [
    "General Practitioner (Physician)",
    "Certified in Basic Life Support (BLS) — Kokilaben Dhirubhai Ambani Hospital & Medical Research Institute",
    "10+ years of clinical & ICU experience",
  ],
  bio: "Dr. Jaiswar is a dedicated physician felicitated by the MCGM for his frontline contributions at the Dahisar Jumbo COVID Facility in Mumbai. Having served as a Senior Resident Medical Officer across leading healthcare institutions, he combines deep clinical knowledge in emergency and ICU management with a patient-first home care approach.",
  quote:
    "Families should not have to choose between quality medical care and the comfort of home. Doconnect was built so they never have to.",
  story:
    "After years of managing critically ill patients in hospital ICUs, Dr. Jaiswar saw how often families struggled simply to get a doctor to their doorstep. Elderly parents postponing care, post-discharge patients travelling while still weak, midnight fevers with nobody to call. Doconnect was founded to close that gap — bringing dependable, doctor-led healthcare into Mumbai homes.",
};

export const FOUNDER_ID = "dr-anoop-jaiswar";

/**
 * Prince Chaurasiya - Co-Founder (technology). Text supplied by the business; nothing added.
 * LeadTroopers is an ADDITIONAL professional association, not a Doconnect subsidiary: it is shown as a separate
 * line with its own link and never in the role/title.
 */
export const COFOUNDER = {
  id: "prince-chaurasiya",
  name: "Prince Chaurasiya",
  role: "Co-Founder",
  roleDetail: "Technology & technical operations",
  photo: "/images/team/prince-chaurasiya.jpg",
  photoAlt: "Prince Chaurasiya, Co-Founder of Doconnect, in a dark suit",
  bio: "Prince leads technology and technical operations at Doconnect. He looks after the organisation's technical infrastructure and operational systems, and is responsible for technology strategy and technical problem-solving.",
  highlights: [
    "Leads technology and technical operations",
    "Manages the technical infrastructure and operational systems",
    "Owns technology strategy and technical problem-solving",
    "12 years of experience in complex IT problem-solving",
    "Improves organisational processes through technology and operational management",
  ],
  association: {
    label: "LeadTroopers",
    description: "a lead-generation agency",
    url: "https://leadtroopers.live/",
  },
};

/**
 * Doctor panel. `registration` stays null until the business supplies the doctor's medical council registration
 * number; the page only shows a registration line when it is set. Nothing here is invented: qualifications,
 * experience and areas of consultation are exactly as provided.
 *
 * Dr. Purvi Aswani Mishra details are taken from her public site (https://drpurviaswanient.com/) and the
 * designation supplied for the Doconnect panel.
 * Dr. Anupam Shukla details are taken from https://www.dranupamshukla.com/ and
 * https://dnahospital.in/doctors/anupam-shukla/. Other hospital names and his personal phone are not listed:
 * consultations go through Doconnect.
 * Dr. Deepak Bhaskar details and photograph were supplied for the panel. Clinic names, other hospital names and
 * another clinic's phone are not listed.
 * Dr. Anuj S Tiwari details and photograph were supplied for the panel. The hospital named on the earlier profile
 * screenshots, and that hospital's booking line, are not listed: consultations go through Doconnect.
 */
export const DOCTOR_PANEL = [
  {
    id: "dr-swaroop-choudhari",
    name: "Dr. Swaroop Choudhari",
    qualification: "MD General Medicine (Physician), MBBS",
    consultationType: "Teleconsultation",
    photo: "/images/team/swaroop-choudhari.jpg",
    photoAlt: "Dr. Swaroop Choudhari, physician, in a white coat with a stethoscope",
    registration: null,
    areas: [
      "Diabetes Mellitus",
      "Thyroid disorders",
      "Hypertension",
      "Cardiac problems and arrhythmia",
      "Fitness certificates",
      "Fever and general health concerns",
      "Pain-related conditions",
      "Prostate-related concerns and UTI",
      "Pneumonia",
      "Monsoon-related illnesses: dengue, malaria, typhoid and leptospirosis",
      "Echocardiography (2D Echo)",
      "Bronchial asthma",
      "Seizures and stroke",
      "Migraine",
      "General health and wellbeing",
    ],
  },
  {
    id: "dr-priyanka-gupta",
    name: "Dr. Priyanka Gupta",
    qualification: "MBBS",
    specialty: "Diabetology",
    experience: "5 years' experience",
    photo: "/images/team/priyanka-gupta.jpg",
    photoAlt: "Dr. Priyanka Gupta, smiling, with a stethoscope around her neck",
    registration: null,
  },
  {
    id: "dr-purvi-aswani-mishra",
    name: "Dr. Purvi Aswani Mishra",
    qualification: "MBBS, MS – ENT",
    specialty: "ENT and Head & Neck Surgeon",
    role: "Vertigo and Allergy Specialist",
    experience: "7 years of overall medical experience",
    photo: "/images/team/purvi-aswani-mishra.jpg",
    photoAlt: "Dr. Purvi Aswani Mishra, ENT surgeon, in a white coat with a stethoscope",
    registration: null,
    bio: "Dr. Purvi Aswani Mishra is an ENT and Head & Neck surgeon. She is also a certified vertigo and allergy specialist. Consultations focus on accurate diagnosis, patient education and treatment planned around what is found on examination.",
    credentials: [
      "MBBS — Sri Aurobindo Institute of Medical Sciences (SAIMS), Indore",
      "MS – ENT — Index Medical College, Indore, 2023",
      "Senior residency — SAIMS, Indore, and Shatabdi Hospital, Mumbai",
      "Certificate course in Vertigo, 2025",
      "Certificate course in Allergy, 2026",
    ],
    areas: [
      "Ear infection, pain and discharge",
      "Hearing problems and tinnitus",
      "Vertigo and balance disorders",
      "Nasal allergy",
      "Sinusitis, nasal polyps and deviated nasal septum",
      "Throat and voice problems",
      "Endoscopic ENT evaluation",
      "Ear surgeries, when clinically indicated",
      "Septoplasty and FESS, when clinically indicated",
      "Tonsillectomy and adenoidectomy, when clinically indicated",
      "Endoscopic DCR surgery, when clinically indicated",
    ],
  },
  {
    id: "dr-anupam-shukla",
    name: "Dr. Anupam Shukla",
    qualification: "MBBS, MS – General Surgery, FMAS",
    specialty: "General Gastro & Laparoscopic Surgeon",
    experience: "14 years overall, including 6 years as a specialist",
    photo: "/images/team/anupam-shukla.jpg",
    photoAlt: "Dr. Anupam Shukla, general and laparoscopic surgeon, in surgical scrubs",
    registration: null,
    bio: "Dr. Anupam Shukla is a general, gastro and laparoscopic surgeon. He sees patients for surgical problems of the abdomen and digestive system, and explains whether a keyhole operation, another procedure, or hospital care is the right next step. Surgery is planned in hospital when it is needed. A home visit is for assessment, advice and follow-up.",
    credentials: [
      "MBBS — Rajiv Gandhi University of Health Sciences, 2009",
      "MS – General Surgery — Sumandeep Vidyapith University, Vadodara, 2016",
      "MS (General Surgery), Gold Medalist",
      "FMAS",
      "Double Gold Medalist during medical training",
      "Assistant Professor, HBT Medical College",
    ],
    areas: [
      "Gall bladder stone",
      "Appendix problem",
      "Hernia",
      "Piles, fissure and fistula",
      "Stomach and intestine problems",
      "Acid reflux and hiatus hernia",
      "Breast and thyroid lumps",
      "Lipoma, cyst and other small lumps",
      "Diabetic foot wounds",
      "Laparoscopic or keyhole surgery, when clinically indicated",
    ],
  },
  {
    id: "dr-deepak-bhaskar",
    name: "Dr. Deepak Bhaskar",
    qualification: "MBBS, D.Ortho, MS – Orthopaedics",
    specialty: "Orthopedic Surgeon",
    role: "Spine and Pain Specialist",
    experience: "23 years overall, including 11 years as a specialist",
    photo: "/images/team/deepak-bhaskar.jpg",
    photoAlt: "Dr. Deepak Bhaskar, orthopedic surgeon, in a white coat with a stethoscope",
    registration: "Maharashtra Medical Council 2005020856",
    bio: "Dr. Deepak Bhaskar is an orthopedic surgeon and a spine and pain specialist. He sees bone, joint, spine and injury problems, and starts with non-surgical care such as physiotherapy when that is appropriate. Joint replacement or another operation is advised only when it is needed.",
    credentials: [
      "MBBS",
      "Diploma in Orthopaedics (D.Ortho)",
      "MS – Orthopaedics",
      "Fellowship training in joint replacement and arthroscopy",
    ],
    areas: [
      "Knee and hip replacement advice",
      "Arthroscopy and sports injury",
      "Back pain, neck pain and sciatica",
      "Fracture and injury care",
      "Shoulder pain and frozen shoulder",
      "Arthritis and joint pain",
    ],
  },
  {
    id: "dr-anuj-s-tiwari",
    name: "Dr. Anuj S Tiwari",
    qualification: "MBBS, DNB (General Medicine)",
    specialty: "Internal Medicine and Geriatrics",
    experience: "7+ years' experience",
    photo: "/images/team/anuj-s-tiwari.jpg",
    photoAlt: "Dr. Anuj S Tiwari, physician, in a white coat with glasses",
    registration: null,
    bio: "Dr. Anuj S Tiwari is a physician in internal medicine and geriatrics. He sees adult and older patients for general medical problems, infections, and care when several conditions are present together. Consultations are arranged through Doconnect.",
    credentials: [
      "MBBS — Lokmanya Tilak Municipal Medical College and General Hospital, 2015",
      "DNB (General Medicine) — Deenanath Mangeshkar Hospital and Research Centre, 2019",
      "Postgraduate Diploma in Geriatric Medicine — Indira Gandhi National Open University (IGNOU), 2021",
      "Fellowship in General Infectious Diseases — Christian Medical College, Vellore, 2022",
      "Certificate Course in Infectious Diseases — Jupiter Hospital, 2026",
    ],
    awards: [
      "Editor, Respiratory System Chapter, Common Medical Emergencies",
      "Delivered multiple academic lectures on geriatrics, infectious diseases and critical care medicine for undergraduate and postgraduate medical students",
      "Delivered multiple lectures on general health awareness and preventive healthcare for corporate audiences",
    ],
    areas: [
      "Comprehensive geriatric assessment",
      "Preventive geriatrics",
      "Multimorbid complex cases and polypharmacy",
      "Internal medicine",
      "Infectious diseases",
      "Critical care medicine",
      "Preventive health",
      "Medical education",
    ],
    publications: [
      "Research paper, \"Early Respiratory Intervention in Victims of Smoke Inhalation: Clinical Profile and Outcome\", Annals of Medicine and Medical Sciences, 2025",
      "Research paper, \"A Study to Evaluate Post-Acute Sequelae of SARS-CoV-2 Infection (PASC) Conducted in a Tertiary Health Care Centre in India: A Retrospective Cohort Study\", International Journal of Scientific Research (IJSR), 2024",
      "Research paper, \"Unusual Presentation of Wegener's Granulomatosis in a Young Male\", Journal of the Association of Physicians of India, 2019",
    ],
  },
];

export function profilePath(id) {
  return `/doctors/${id}`;
}

/** Every person who has a dedicated profile page. */
export const PROFILE_PAGES = [
  {
    id: FOUNDER_ID,
    kind: "founder",
    name: FOUNDER.name,
    role: FOUNDER.role,
    photo: FOUNDER.photo,
    photoAlt: FOUNDER.photoAlt,
    bio: FOUNDER.bio,
    story: FOUNDER.story,
    quote: FOUNDER.quote,
    credentials: FOUNDER.credentials,
    registration: null,
  },
  {
    id: COFOUNDER.id,
    kind: "cofounder",
    name: COFOUNDER.name,
    role: `${COFOUNDER.role} · ${COFOUNDER.roleDetail}`,
    photo: COFOUNDER.photo,
    photoAlt: COFOUNDER.photoAlt,
    bio: COFOUNDER.bio,
    highlights: COFOUNDER.highlights,
    association: COFOUNDER.association,
    registration: null,
  },
  ...DOCTOR_PANEL.map((d) => ({
    id: d.id,
    kind: "doctor",
    name: d.name,
    role: [d.specialty, d.role].filter(Boolean).join(" · ") || "Physician",
    photo: d.photo,
    photoAlt: d.photoAlt,
    qualification: d.qualification,
    specialty: d.specialty,
    experience: d.experience,
    consultationType: d.consultationType,
    credentials: d.credentials || [d.qualification],
    areas: d.areas,
    awards: d.awards,
    publications: d.publications,
    bio: d.bio,
    registration: d.registration,
  })),
];

export function getProfile(id) {
  return PROFILE_PAGES.find((p) => p.id === id) || null;
}

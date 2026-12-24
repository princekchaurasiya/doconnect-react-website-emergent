export const FOUNDER = {
  name: "Dr. Anoop Jaiswar",
  role: "Co-Founder & General Physician",
  photo: "/images/dr-anoop-jaiswar.jpeg",
  photoAlt: "Dr. Anoop Jaiswar, Co-Founder of Doconnect, in a clinic setting",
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
];
import { Link } from "react-router-dom";
import { Stethoscope, ShieldCheck, Clock, Phone, ArrowRight } from "lucide-react";
import Seo, { breadcrumbSchema } from "../components/Seo";
import Reveal from "../components/Reveal";
import { CoFounders, DoctorPanel } from "../components/Team";
import CtaBand from "../components/CtaBand";
import { SITE, ORGANIZATION_ID } from "../data/site";
import { FOUNDER, FOUNDER_ID, COFOUNDER, DOCTOR_PANEL, profilePath } from "../data/team";

const APPROACH = [
  { icon: ShieldCheck, title: "Qualified doctors", text: "Doctors on the Doconnect panel are qualified physicians. Their qualifications and areas of practice are listed on this page." },
  { icon: Stethoscope, title: "Care in the home setting", text: "Doctors assess and manage patients in their own home, and advise on follow-up or hospital referral when the situation needs it." },
  { icon: Clock, title: "Matched to your need", text: "When you call, we match the right doctor to the patient's condition, location and urgency." },
];

const WORKS_FOR = { "@id": ORGANIZATION_ID };
const img = (p) => `${SITE.domain}${p}`;

/**
 * People schema. Only facts supplied by the business are used: no registration numbers, awards or ratings are
 * invented. Physician nodes carry qualification text in `description`/`knowsAbout` rather than guessed
 * schema.org enumerations.
 */
const peopleSchema = [
  {
    "@context": "https://schema.org",
    "@type": "Physician",
    "@id": `${SITE.domain}${profilePath(FOUNDER_ID)}`,
    name: FOUNDER.name,
    jobTitle: FOUNDER.role,
    description: FOUNDER.bio,
    image: img(FOUNDER.photo),
    url: `${SITE.domain}${profilePath(FOUNDER_ID)}`,
    worksFor: WORKS_FOR,
  },
  {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${SITE.domain}${profilePath(COFOUNDER.id)}`,
    name: COFOUNDER.name,
    jobTitle: `${COFOUNDER.role}, ${COFOUNDER.roleDetail}`,
    description: COFOUNDER.bio,
    image: img(COFOUNDER.photo),
    url: `${SITE.domain}${profilePath(COFOUNDER.id)}`,
    worksFor: WORKS_FOR,
    sameAs: [COFOUNDER.association.url],
  },
  ...DOCTOR_PANEL.map((d) => ({
    "@context": "https://schema.org",
    "@type": "Physician",
    "@id": `${SITE.domain}${profilePath(d.id)}`,
    name: d.name,
    jobTitle: d.role || (d.specialty ? `Physician, ${d.specialty}` : "Physician"),
    description: [d.qualification, d.specialty, d.role, d.experience, d.areas ? d.areas.join(", ") : null]
      .filter(Boolean)
      .join(". "),
    image: img(d.photo),
    url: `${SITE.domain}${profilePath(d.id)}`,
    ...(d.areas ? { knowsAbout: d.areas } : {}),
    worksFor: WORKS_FOR,
  })),
];

export default function Doctors() {
  return (
    <>
      <Seo
        title="Our Doctors & Co-Founders | Doconnect Mumbai"
        description="Meet Doconnect founder Dr. Anoop Jaiswar, co-founder Prince Chaurasiya, and the doctor panel, including Dr. Anupam Shukla and Dr. Deepak Bhaskar. Western line home visits, Mumbai."
        path="/doctors"
        jsonLd={[
          breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Doctors", path: "/doctors" }]),
          ...peopleSchema,
        ]}
      />
      <section className="bg-white py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">Our Doctors &amp; Co-Founders</p>
            <h1 className="mt-3 text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.15]">
              Doctor-led care, from our founders to your doorstep
            </h1>
            <p className="mt-6 text-slate-600 leading-relaxed">
              Doconnect was founded by Dr. Anoop Jaiswar, a physician with over a decade of clinical and ICU
              experience. Prince Chaurasiya is co-founder and leads technology and operations. Our doctor panel
              includes Dr. Swaroop Choudhari, Dr. Priyanka Gupta, Dr. Purvi Aswani Mishra, Dr. Anupam Shukla, Dr. Deepak Bhaskar and Dr. Anuj S Tiwari. When you call, we match
              the right doctor to the patient's need.
            </p>
          </Reveal>
        </div>
      </section>

      <CoFounders detailed />
      <DoctorPanel />

      <section className="bg-white py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">How Doconnect works with doctors</h2>
            <p className="mt-4 text-slate-600 leading-relaxed">
              Doconnect coordinates doctors, nurses and physiotherapists on the Western line, from Borivali to Bandra.
              Not the Central line. Not the Harbour line.
            </p>
          </Reveal>
          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
            {APPROACH.map((a, i) => (
              <Reveal key={a.title} delay={i * 0.06}>
                <div className="h-full rounded-2xl border border-slate-200/80 bg-white p-6">
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                    <a.icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-slate-900">{a.title}</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{a.text}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-14 max-w-3xl">
            <h2 className="text-xl sm:text-2xl font-semibold text-slate-900">How a doctor is assigned to you</h2>
            <p className="mt-4 text-slate-600 leading-relaxed">
              When you book, our coordination team notes the patient's condition, age, location and urgency. We then
              assign a doctor whose experience fits the requirement and who can reach you within a realistic window.
              You receive confirmation of the visit before the doctor arrives.
            </p>
            <div className="mt-6 flex flex-wrap gap-5">
              <Link to="/doctor-home-visit-mumbai" className="inline-flex items-center gap-2 text-sm font-semibold text-teal-700 hover:gap-3 transition-all" data-testid="doctors-homevisit-link">
                How a home visit works <ArrowRight className="h-4 w-4" />
              </Link>
              <a href={SITE.phoneTel} className="inline-flex items-center gap-2 text-sm font-semibold text-teal-700 hover:gap-3 transition-all" data-testid="doctors-call-btn">
                <Phone className="h-4 w-4" /> Call {SITE.phoneDisplay}
              </a>
            </div>
          </Reveal>
        </div>
      </section>
      <CtaBand title="Speak to a doctor, at your home" text="Tell us the patient's condition and location — we will match the right doctor and confirm availability." />
    </>
  );
}

import { Link } from "react-router-dom";
import { Phone, CalendarCheck, ArrowRight } from "lucide-react";
import Seo, { breadcrumbSchema, faqSchema } from "../components/Seo";
import Reveal from "../components/Reveal";
import Picture from "../components/Picture";
import CtaBand, { EmergencyNote } from "../components/CtaBand";
import { SITE, ORGANIZATION_ID } from "../data/site";
import { DOCTOR_PANEL, profilePath } from "../data/team";
import { SURGERY_FAQS, SURGERY_STEPS, SURGERY_TYPES } from "../data/surgeryCare";

const SURGEONS = DOCTOR_PANEL.filter((d) =>
  ["dr-anupam-shukla", "dr-deepak-bhaskar", "dr-purvi-aswani-mishra"].includes(d.id)
);

export default function SurgeryCare() {
  return (
    <>
      <Seo
        title="Surgery Guidance in Mumbai | Doconnect"
        description="Surgery guidance on Mumbai's Western line. Talk to a surgeon, know the next step, and confirm the cost before the operation. Call 084248 45423."
        path="/surgery-care"
        jsonLd={[
          breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Surgery care", path: "/surgery-care" }]),
          faqSchema(SURGERY_FAQS),
          {
            "@context": "https://schema.org",
            "@type": "Service",
            name: "Surgery guidance in Mumbai",
            provider: { "@id": ORGANIZATION_ID },
            areaServed: "Mumbai Western line, Borivali to Bandra",
            description:
              "Doconnect helps families understand whether surgery is needed, match a surgeon on the panel, and plan recovery at home after hospital discharge. Surgery is done in hospital, not at home.",
            url: `${SITE.domain}/surgery-care`,
          },
        ]}
      />

      <section className="bg-white py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">Surgery care · Mumbai</p>
            <h1 className="mt-3 text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.15]">
              Need surgery? First know which doctor to see.
            </h1>
            <p className="mt-6 text-base sm:text-lg text-slate-600 leading-relaxed">
              Surgery is confusing when you do not know the right doctor, the next step, or the cost. Call Doconnect.
              We help you speak with the right surgeon on our panel, understand whether an operation is needed, and
              ask for the cost before you agree. Surgery is done in hospital. It is not done at home.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              <Link
                to="/contact?service=surgery"
                data-testid="surgery-book-btn"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-6 py-3 text-sm font-semibold text-white hover:bg-teal-800 transition-colors"
              >
                <CalendarCheck className="h-4 w-4" /> Ask about surgery
              </Link>
              <a
                href={SITE.phoneTel}
                data-testid="surgery-call-btn"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-800 hover:border-teal-300 hover:text-teal-700 transition-colors"
              >
                <Phone className="h-4 w-4" /> Call {SITE.phoneDisplay}
              </a>
              <a
                href={SITE.whatsappSurgery}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="surgery-whatsapp-btn"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-green-200 bg-green-50 px-6 py-3 text-sm font-semibold text-green-700 hover:bg-green-100 transition-colors"
              >
                WhatsApp
              </a>
            </div>
          </Reveal>

          <Reveal className="mt-14">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">Surgeries we can guide you on</h2>
            <p className="mt-3 max-w-3xl text-slate-600 leading-relaxed">
              These are the surgery questions our panel doctors already see. The list is for guidance. The doctor
              decides the treatment after checking the patient.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {SURGERY_TYPES.map((item) => (
                <article key={item.name} className="rounded-2xl border border-slate-200/80 bg-white p-5">
                  <h3 className="text-base font-semibold text-slate-900">{item.name}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.text}</p>
                </article>
              ))}
            </div>
          </Reveal>

          <Reveal className="mt-16">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">Surgeons on our panel</h2>
            <p className="mt-3 max-w-3xl text-slate-600 leading-relaxed">
              These doctors are on the Doconnect panel. Open a profile to see degrees and the problems they consult for.
            </p>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {SURGEONS.map((d) => (
                <article key={d.id} className="rounded-3xl border border-slate-200/80 bg-white p-4" data-testid={`surgery-doctor-${d.id}`}>
                  <div className="overflow-hidden rounded-2xl border border-slate-200">
                    <Picture src={d.photo} alt={d.photoAlt} sizes="(min-width: 768px) 320px, 90vw" className="aspect-[4/5] w-full object-cover object-top" />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-slate-900">{d.name}</h3>
                  <p className="mt-1 text-sm text-slate-600">{d.qualification}</p>
                  <p className="mt-1 text-sm font-medium text-teal-700">{[d.specialty, d.role].filter(Boolean).join(" · ")}</p>
                  {d.experience ? <p className="mt-2 text-sm text-slate-600">{d.experience}</p> : null}
                  <Link to={profilePath(d.id)} className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-teal-700">
                    View profile <ArrowRight className="h-4 w-4" />
                  </Link>
                </article>
              ))}
            </div>
          </Reveal>

          <Reveal className="mt-16 rounded-3xl border border-slate-200/80 bg-slate-50 p-7 sm:p-10">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">Start with a clear answer</h2>
            <p className="mt-4 max-w-3xl text-slate-600 leading-relaxed">
              Going to a hospital without knowing which specialist to see can mean extra visits, repeated tests and
              delay. Doconnect starts with the problem. Then we match the doctor. If surgery is needed, it is planned
              in hospital. The cost is confirmed before you agree. We do not publish one surgery price for every patient.
            </p>
          </Reveal>

          <Reveal className="mt-16">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">Surgery cost, in plain words</h2>
            <p className="mt-4 max-w-3xl text-slate-600 leading-relaxed">
              There is no single price for hernia, gall bladder, piles, knee or ENT surgery. The figure depends on the
              operation, the hospital stay, the tests and the medicines. Ask the hospital and the surgeon for the cost
              before you agree. Doconnect will tell you the consultation charge on the call. We do not print a surgery
              package price on this page.
            </p>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2 max-w-3xl text-sm text-slate-700">
              <li className="rounded-xl border border-slate-200 bg-white px-4 py-3">Ask what the surgery charge includes.</li>
              <li className="rounded-xl border border-slate-200 bg-white px-4 py-3">Ask what is extra: tests, room, medicines.</li>
              <li className="rounded-xl border border-slate-200 bg-white px-4 py-3">Ask the cost before admission, not after.</li>
              <li className="rounded-xl border border-slate-200 bg-white px-4 py-3">Insurance approval is decided by the hospital and the insurer.</li>
            </ul>
          </Reveal>

          <Reveal className="mt-16">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">How surgery care works</h2>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {SURGERY_STEPS.map((step) => (
                <article key={step.n} className="rounded-2xl border border-slate-200/80 bg-white p-5">
                  <p className="text-sm font-bold text-teal-700">{step.n}</p>
                  <h3 className="mt-2 text-base font-semibold text-slate-900">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.text}</p>
                </article>
              ))}
            </div>
          </Reveal>

          <Reveal className="mt-16">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">Surgery questions</h2>
            <div className="mt-6 space-y-3">
              {SURGERY_FAQS.map((f, i) => (
                <details key={f.q} className="group rounded-2xl border border-slate-200/80 bg-white p-5 open:border-teal-300" data-testid={`surgery-faq-${i}`}>
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-slate-900 sm:text-base">
                    {f.q}
                    <span className="text-xl leading-none text-teal-600 transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">{f.a}</p>
                </details>
              ))}
            </div>
          </Reveal>

          <Reveal className="mt-12">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">After you come home</h2>
            <p className="mt-3 max-w-3xl text-slate-600 leading-relaxed">
              Recovery continues at home. Read the discharge paper, take the medicines as written, and call if fever,
              bleeding or wound trouble starts. Home help is only on the Western line, from Borivali to Bandra.
            </p>
            <Link to="/blog/home-care-after-hospital-discharge" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-teal-700">
              Home care after hospital discharge <ArrowRight className="h-4 w-4" />
            </Link>
          </Reveal>

          <div className="mt-12">
            <EmergencyNote />
          </div>
        </div>
      </section>

      <CtaBand
        title="Want surgery guidance?"
        text="Call or WhatsApp 084248 45423. Tell us the problem. We will help you reach the right doctor and the next step."
        bookTo="/contact?service=surgery"
        bookLabel="Ask about surgery"
        whatsapp={SITE.whatsappSurgery}
      />
    </>
  );
}

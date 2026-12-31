import { Link } from "react-router-dom";
import { Phone, ChevronRight, Clock, ArrowRight } from "lucide-react";
import Seo, { breadcrumbSchema, faqSchema } from "../components/Seo";
import Reveal from "../components/Reveal";
import CtaBand, { EmergencyNote } from "../components/CtaBand";
import {
  SITE,
  ORGANIZATION_ID,
  SERVICE_AREAS,
  SERVICE_AREA_LINE,
  SERVICE_AREA_TEXT,
} from "../data/site";
import { LOCATIONS, locationPath } from "../data/locations";
import { DOCTOR_ON_CALL_FAQ, DOCTOR_ON_CALL_STEPS } from "../data/doctorOnCall";

const GUIDES = [
  { to: "/blog/doctor-on-call-mumbai-what-families-should-know", label: "What a family should expect from a doctor on call" },
  { to: "/blog/doctor-home-visit-cost-mumbai", label: "What a home visit costs" },
  { to: "/blog/night-doctor-at-home-andheri-western-suburbs", label: "Calling a doctor at night" },
  { to: "/blog/home-nursing-for-elderly-parents-mumbai", label: "Home nursing for elderly parents" },
];

// Page rebuilt from the production bundle (component `ap`); copy is verbatim.
export default function DoctorOnCallMumbai() {
  return (
    <>
      <Seo
        title="Doctor on Call in Mumbai | 24-Hour Home Visit | Doconnect"
        description="Call a doctor on Mumbai's Western line, Borivali to Bandra, any hour. Not the Central or Harbour line. Emergencies go to hospital. Call 084248 45423."
        path="/doctor-on-call-mumbai"
        jsonLd={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Doctor on Call Mumbai", path: "/doctor-on-call-mumbai" },
          ]),
          faqSchema(DOCTOR_ON_CALL_FAQ),
          {
            "@context": "https://schema.org",
            "@type": "Service",
            name: "Doctor on Call in Mumbai",
            provider: { "@id": ORGANIZATION_ID },
            areaServed: SERVICE_AREAS.map((name) => ({ "@type": "AdministrativeArea", name })),
            description:
              "A 24-hour doctor on call for home visits on Mumbai's Western line, from Borivali to Bandra. Not the Central line. Not the Harbour line.",
          },
        ]}
      />
      <article className="bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <nav className="flex items-center gap-1.5 text-sm text-slate-600" aria-label="Breadcrumb">
            <Link to="/" className="hover:text-teal-800">Home</Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="font-medium text-slate-800">Doctor on call</span>
          </nav>

          <p className="mt-8 inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-teal-800">
            <Clock className="h-4 w-4" /> Open 24 hours
          </p>
          <h1 className="mt-3 text-4xl font-extrabold text-slate-900 sm:text-5xl" data-testid="doctor-on-call-heading">
            Doctor on call in Mumbai
          </h1>
          <p className="mt-6 border border-slate-200 bg-slate-50 p-5 text-lg leading-relaxed text-slate-800" data-testid="doctor-on-call-answer">
            A doctor on call is a doctor you can phone when someone at home is unwell, including at night. Doconnect
            answers from Andheri West. If a doctor can safely examine the patient at home, a doctor comes. If the
            problem is an emergency, you will be told to go to hospital.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a href={SITE.phoneTel} data-testid="doctor-on-call-phone"
              className="inline-flex min-h-14 items-center justify-center gap-2 bg-teal-800 px-6 text-lg font-bold text-white">
              <Phone className="h-5 w-5" /> Call {SITE.phoneDisplay}
            </a>
            <Link to="/contact" data-testid="doctor-on-call-book"
              className="inline-flex min-h-14 items-center justify-center border-2 border-black px-6 text-lg font-bold text-black">
              Book a visit
            </Link>
          </div>
          <p className="mt-5 text-base leading-relaxed text-slate-700">
            On the monthly plan, doctor calls are free and 2 home visits are free. The plan starts at ₹5,000.{" "}
            <Link to="/packages" className="font-semibold text-teal-800 underline">See the monthly plan</Link>.
            A call is not for emergencies.
          </p>

          <section className="mt-14">
            <h2 className="text-2xl font-bold text-slate-900">How the call works</h2>
            <ol className="mt-5 space-y-4">
              {DOCTOR_ON_CALL_STEPS.map((step, i) => (
                <li key={step} className="flex gap-4 text-base leading-relaxed text-slate-700">
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center bg-teal-800 text-sm font-bold text-white">
                    {i + 1}
                  </span>
                  <span className="pt-1">{step}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mt-14">
            <h2 className="text-2xl font-bold text-slate-900">Call for a home visit when</h2>
            <ul className="mt-4 space-y-2 text-base leading-relaxed text-slate-700">
              <li>The person is awake and talking, but too unwell or too elderly to travel.</li>
              <li>It is night, and waiting until the clinic opens would be unreasonable.</li>
              <li>A parent was discharged recently and the family cannot tell what is normal.</li>
              <li>You live in another city and need a doctor to see your parents today.</li>
            </ul>
            <h2 className="mt-10 text-2xl font-bold text-slate-900">Do not wait for a home visit when</h2>
            <ul className="mt-4 space-y-2 text-base leading-relaxed text-slate-700">
              <li>There is chest pain, sudden one-sided weakness, or trouble speaking.</li>
              <li>Breathing is so hard that a sentence will not finish, or the lips are blue.</li>
              <li>The person is unconscious, fitting, or bleeding heavily.</li>
              <li>A child is limp, hard to wake, or not drinking.</li>
            </ul>
          </section>

          <Reveal className="mt-14">
            <EmergencyNote />
          </Reveal>

          <section className="mt-14">
            <h2 className="text-2xl font-bold text-slate-900">Where a doctor will come</h2>
            <p className="mt-4 text-base font-semibold leading-relaxed text-slate-900">{SERVICE_AREA_LINE}</p>
            <p className="mt-3 text-base leading-relaxed text-slate-700">
              {SERVICE_AREA_TEXT} The office is {SITE.addressFull}. This page is the on-call line. The longer
              explanation of a daytime home consultation is on the{" "}
              <Link to="/doctor-home-visit-mumbai" className="font-semibold text-teal-800 underline">doctor home visit</Link>{" "}
              page.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {LOCATIONS.map((l) => (
                <Link key={l.slug} to={locationPath(l.slug)}
                  className="border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-800 hover:border-teal-800 hover:text-teal-800">
                  {l.name}
                </Link>
              ))}
            </div>
          </section>

          <section className="mt-14">
            <h2 className="text-2xl font-bold text-slate-900">Questions families ask</h2>
            <div className="mt-5 space-y-3">
              {DOCTOR_ON_CALL_FAQ.map((f) => (
                <details key={f.q} className="border border-slate-200 bg-white p-5">
                  <summary className="cursor-pointer text-base font-semibold text-slate-900">{f.q}</summary>
                  <p className="mt-3 text-base leading-relaxed text-slate-700">{f.a}</p>
                </details>
              ))}
            </div>
          </section>

          <section className="mt-14">
            <h2 className="text-2xl font-bold text-slate-900">Longer guides</h2>
            <ul className="mt-4 space-y-2 text-base">
              {GUIDES.map((g) => (
                <li key={g.to}>
                  <Link className="font-semibold text-teal-800 underline" to={g.to}>{g.label}</Link>
                </li>
              ))}
            </ul>
            <Link to="/blog" className="mt-6 inline-flex items-center gap-2 text-base font-bold text-teal-800 underline">
              All guides <ArrowRight className="h-4 w-4" />
            </Link>
          </section>
        </div>
      </article>
      <CtaBand />
    </>
  );
}

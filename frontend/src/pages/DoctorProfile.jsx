import { Link, useParams } from "react-router-dom";
import { ArrowLeft, BadgeCheck, CalendarCheck, ExternalLink, Phone, Stethoscope, Video } from "lucide-react";
import Seo, { breadcrumbSchema } from "../components/Seo";
import Reveal from "../components/Reveal";
import Picture from "../components/Picture";
import CtaBand from "../components/CtaBand";
import { EmergencyNote } from "../components/CtaBand";
import { SITE, ORGANIZATION_ID } from "../data/site";
import { getProfile, profilePath } from "../data/team";
import NotFound from "./NotFound";

const FRAME = "relative rounded-3xl overflow-hidden border border-slate-200 bg-gradient-to-b from-teal-50 via-white to-white shadow-[0_20px_50px_-12px_rgba(15,23,42,0.15)]";

export default function DoctorProfile() {
  const { slug } = useParams();
  const profile = getProfile(slug);
  if (!profile) return <NotFound />;

  const path = profilePath(profile.id);
  const title = `${profile.name} | ${profile.role} | Doconnect`;
  const description = `${profile.name}, ${profile.role}. Profile on the Doconnect doctor panel. Western line home visits, Mumbai.`;

  const schema = {
    "@context": "https://schema.org",
    "@type": profile.kind === "cofounder" ? "Person" : "Physician",
    "@id": `${SITE.domain}${path}`,
    name: profile.name,
    jobTitle: profile.role,
    description: profile.bio || [profile.qualification, profile.specialty, profile.experience].filter(Boolean).join(". "),
    image: `${SITE.domain}${profile.photo}`,
    url: `${SITE.domain}${path}`,
    worksFor: { "@id": ORGANIZATION_ID },
    ...(profile.areas ? { knowsAbout: profile.areas } : {}),
  };

  return (
    <>
      <Seo
        title={title}
        description={description}
        path={path}
        jsonLd={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Doctors", path: "/doctors" },
            { name: profile.name, path },
          ]),
          schema,
        ]}
      />

      <section className="bg-white py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link to="/doctors" className="inline-flex items-center gap-2 text-sm font-semibold text-teal-700 hover:gap-3 transition-all">
            <ArrowLeft className="h-4 w-4" /> Back to doctors
          </Link>

          <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:items-start">
            <Reveal className="lg:col-span-4">
              <div className="max-w-sm mx-auto lg:mx-0">
                <div className={FRAME}>
                  <Picture src={profile.photo} alt={profile.photoAlt} sizes="(min-width: 1024px) 360px, 90vw" className="w-full aspect-[4/5] object-cover object-top" priority />
                </div>
              </div>
            </Reveal>

            <Reveal className="lg:col-span-8" delay={0.06}>
              <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
                {profile.kind === "cofounder" ? "Co-founder profile" : profile.kind === "founder" ? "Founder profile" : "Doctor profile"}
              </p>
              <h1 className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">{profile.name}</h1>
              <p className="mt-2 text-base font-medium text-teal-700">{profile.role}</p>
              {profile.consultationType ? (
                <p className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-teal-700">
                  <Video className="h-3.5 w-3.5" /> {profile.consultationType}
                </p>
              ) : null}

              {profile.bio ? <p className="mt-6 text-slate-600 leading-relaxed">{profile.bio}</p> : null}
              {profile.story ? <p className="mt-4 text-slate-600 leading-relaxed">{profile.story}</p> : null}

              {profile.credentials || profile.highlights ? (
                <ul className="mt-6 space-y-2.5">
                  {(profile.credentials || profile.highlights).map((item) => (
                    <li key={item} className="flex gap-2.5 text-sm text-slate-700 leading-relaxed">
                      <BadgeCheck className="h-5 w-5 text-teal-600 shrink-0" /> {item}
                    </li>
                  ))}
                </ul>
              ) : null}

              {profile.qualification && !profile.credentials ? (
                <p className="mt-4 text-sm text-slate-700">{profile.qualification}</p>
              ) : null}
              {profile.specialty && profile.kind === "doctor" && profile.role !== profile.specialty ? (
                <p className="mt-3 flex gap-2.5 text-sm text-slate-700">
                  <Stethoscope className="h-5 w-5 text-teal-600 shrink-0" /> {profile.specialty}
                </p>
              ) : null}
              {profile.experience && !(profile.credentials || []).includes(profile.experience) ? (
                <p className="mt-3 text-sm text-slate-700">{profile.experience}</p>
              ) : null}

              {profile.registration ? (
                <p className="mt-3 text-xs text-slate-500">Registration no.: {profile.registration}</p>
              ) : null}

              {profile.quote ? (
                <blockquote className="mt-6 border-l-4 border-teal-600 pl-5 text-slate-700 italic leading-relaxed">
                  "{profile.quote}"
                </blockquote>
              ) : null}

              {profile.association ? (
                <p className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600 leading-relaxed">
                  <span className="font-semibold text-slate-800">Other professional association:</span> {profile.name.split(" ")[0]} is also
                  associated with{" "}
                  <a href={profile.association.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-teal-800 underline">
                    {profile.association.label} <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  , {profile.association.description}. LeadTroopers is a separate business and not part of Doconnect.
                </p>
              ) : null}

              {profile.awards ? (
                <div className="mt-8">
                  <p className="text-sm font-semibold text-slate-900">Awards and teaching</p>
                  <ul className="mt-4 space-y-2.5">
                    {profile.awards.map((item) => (
                      <li key={item} className="flex gap-2.5 text-sm text-slate-700 leading-relaxed">
                        <BadgeCheck className="h-5 w-5 text-teal-600 shrink-0" /> {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {profile.publications ? (
                <div className="mt-8">
                  <p className="text-sm font-semibold text-slate-900">Research papers and publications</p>
                  <ul className="mt-4 space-y-2.5">
                    {profile.publications.map((item) => (
                      <li key={item} className="flex gap-2.5 text-sm text-slate-700 leading-relaxed">
                        <BadgeCheck className="h-5 w-5 text-teal-600 shrink-0" /> {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {profile.areas ? (
                <div className="mt-8 rounded-2xl border border-teal-200 bg-teal-50/60 p-5">
                  <p className="text-sm font-semibold text-teal-900">Areas of consultation</p>
                  <ul className="mt-4 grid gap-x-6 gap-y-2 sm:grid-cols-2">
                    {profile.areas.map((area) => (
                      <li key={area} className="flex gap-2 text-sm text-slate-700 leading-relaxed">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-600" /> {area}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <p className="mt-6 text-sm text-slate-600 leading-relaxed">
                  Consultation type and availability are confirmed by our care team when you call.
                </p>
              )}

              <div className="mt-8 flex flex-col sm:flex-row gap-3">
                <Link to="/contact" className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-6 py-3 text-sm font-semibold text-white hover:bg-teal-800 transition-colors">
                  <CalendarCheck className="h-4 w-4" /> Ask about a consultation
                </Link>
                <a href={SITE.phoneTel} className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-800 hover:border-teal-300 hover:text-teal-700 transition-colors">
                  <Phone className="h-4 w-4" /> Call {SITE.phoneDisplay}
                </a>
              </div>

              <div className="mt-8">
                <EmergencyNote />
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <CtaBand title="Speak to a doctor, at your home" text="Tell us the patient's condition and location — we will match the right doctor and confirm availability." />
    </>
  );
}

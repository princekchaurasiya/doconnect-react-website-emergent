import { Link } from "react-router-dom";
import { BadgeCheck, ArrowRight, Video, Phone, CalendarCheck, ExternalLink, Stethoscope } from "lucide-react";
import Reveal from "./Reveal";
import Picture from "./Picture";
import { EmergencyNote } from "./CtaBand";
import { SITE } from "../data/site";
import { FOUNDER, FOUNDER_ID, COFOUNDER, DOCTOR_PANEL, profilePath } from "../data/team";

/**
 * Co-founders and doctor panel. Reuses the site's existing card language (rounded-3xl photo frame, floating name
 * plate, teal eyebrow, slate body copy) so these sections read as part of Doconnect, not a bolted-on team template.
 * Dr. Anoop Jaiswar's content comes from the existing FOUNDER record, unchanged.
 */

const FRAME = "relative rounded-3xl overflow-hidden border border-slate-200 bg-gradient-to-b from-teal-50 via-white to-white shadow-[0_20px_50px_-12px_rgba(15,23,42,0.15)]";
const PHOTO = "w-full aspect-[4/5] object-cover object-top";

function NamePlate({ name, role }) {
  return (
    <div className="absolute -bottom-4 left-4 right-4 rounded-2xl border border-slate-100 bg-white/95 backdrop-blur px-5 py-3.5 shadow-[0_12px_32px_-6px_rgba(15,23,42,0.12)]">
      <p className="text-sm font-bold text-slate-900">{name}</p>
      <p className="text-xs text-teal-700 font-medium">{role}</p>
    </div>
  );
}

function CoFounderCard({ id, photo, photoAlt, name, role, blend = false, children }) {
  return (
    <article id={id} className="scroll-mt-24 flex flex-col" data-testid={`cofounder-${id}`}>
      <div className="relative max-w-sm w-full mx-auto md:mx-0">
        <div className={FRAME}>
          <Picture src={photo} alt={photoAlt} sizes="(min-width: 768px) 384px, 92vw" className={`${PHOTO}${blend ? " mix-blend-multiply" : ""}`} />
        </div>
        <NamePlate name={name} role={role} />
      </div>
      <div className="mt-10">{children}</div>
    </article>
  );
}

export function CoFounders({ detailed = false }) {
  return (
    <section className="py-16 sm:py-24 bg-white" id="co-founders" data-testid="cofounders-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">Meet our co-founders</p>
          <h2 className="mt-3 text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-slate-900">
            The people behind Doconnect
          </h2>
          <p className="mt-4 text-slate-600 leading-relaxed">
            Doconnect is co-founded by a physician and a technologist: medical care at the patient's home, and the
            systems that keep the phone line and the visits running.
          </p>
        </Reveal>

        <div className="mt-14 grid gap-14 md:grid-cols-2 md:gap-10 lg:gap-16">
          <Reveal>
            <CoFounderCard id={FOUNDER_ID} photo={FOUNDER.photo} photoAlt={FOUNDER.photoAlt} name={FOUNDER.name} role={FOUNDER.role}>
              {detailed ? (
                <ul className="space-y-2.5">
                  {FOUNDER.credentials.map((c) => (
                    <li key={c} className="flex gap-2.5 text-sm text-slate-700 leading-relaxed">
                      <BadgeCheck className="h-5 w-5 text-teal-600 shrink-0" /> {c}
                    </li>
                  ))}
                </ul>
              ) : null}
              <p className={`${detailed ? "mt-6" : ""} text-slate-600 leading-relaxed`}>{FOUNDER.bio}</p>
              {detailed ? <p className="mt-4 text-slate-600 leading-relaxed">{FOUNDER.story}</p> : null}
              <blockquote className="mt-6 border-l-4 border-teal-600 pl-5 text-slate-700 italic leading-relaxed">
                "{FOUNDER.quote}"
              </blockquote>
              <Link to={profilePath(FOUNDER_ID)} className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-teal-700 hover:gap-3 transition-all" data-testid="founder-read-more">
                Read Dr. Jaiswar's full profile <ArrowRight className="h-4 w-4" />
              </Link>
            </CoFounderCard>
          </Reveal>

          <Reveal delay={0.1}>
            <CoFounderCard id={COFOUNDER.id} photo={COFOUNDER.photo} photoAlt={COFOUNDER.photoAlt} name={COFOUNDER.name} role={`${COFOUNDER.role} · ${COFOUNDER.roleDetail}`} blend>
              {detailed ? (
                <ul className="space-y-2.5">
                  {COFOUNDER.highlights.map((h) => (
                    <li key={h} className="flex gap-2.5 text-sm text-slate-700 leading-relaxed">
                      <BadgeCheck className="h-5 w-5 text-teal-600 shrink-0" /> {h}
                    </li>
                  ))}
                </ul>
              ) : null}
              <p className={`${detailed ? "mt-6" : ""} text-slate-600 leading-relaxed`}>{COFOUNDER.bio}</p>
              <p className="mt-4 text-slate-600 leading-relaxed">
                {COFOUNDER.name.split(" ")[0]} brings 12 years of experience in complex IT problem-solving, with a focus
                on improving how the organisation runs through technology and operational management.
              </p>
              {detailed ? (
                <p className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600 leading-relaxed" data-testid="cofounder-association">
                  <span className="font-semibold text-slate-800">Other professional association:</span> {COFOUNDER.name.split(" ")[0]} is also
                  associated with{" "}
                  <a href={COFOUNDER.association.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-teal-800 underline">
                    {COFOUNDER.association.label} <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  , {COFOUNDER.association.description}. LeadTroopers is a separate business and not part of Doconnect.
                </p>
              ) : null}
              <Link to={profilePath(COFOUNDER.id)} className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-teal-700 hover:gap-3 transition-all">
                Read {COFOUNDER.name.split(" ")[0]}'s full profile <ArrowRight className="h-4 w-4" />
              </Link>
            </CoFounderCard>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function TeleBadge({ children }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-teal-700">
      <Video className="h-3.5 w-3.5" /> {children}
    </span>
  );
}

function Registration({ d }) {
  return d.registration ? (
    <p className="mt-2 text-xs text-slate-500">Registration no.: {d.registration}</p>
  ) : null;
}

/**
 * Dr. Anoop Jaiswar is on the panel too, built from the same FOUNDER record as his co-founder card so the two never
 * drift apart. His full profile lives in the co-founders section (not duplicated here); the panel entry links to it.
 */
const ANOOP_ENTRY = {
  id: `panel-${FOUNDER_ID}`,
  name: FOUNDER.name,
  qualification: FOUNDER.credentials[0],
  credentials: FOUNDER.credentials,
  role: "Founder",
  photo: FOUNDER.photo,
  photoAlt: FOUNDER.photoAlt,
  profileHash: FOUNDER_ID,
  registration: null,
};
const PANEL = [ANOOP_ENTRY, ...DOCTOR_PANEL];

export function DoctorPanel({ compact = false }) {
  return (
    <section className="py-16 sm:py-24 bg-slate-50" id="doctor-panel" data-testid="doctor-panel">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">Our doctor panel</p>
          <h2 className="mt-3 text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-slate-900">
            Doctors you can consult through Doconnect
          </h2>
          <p className="mt-4 text-slate-600 leading-relaxed">
            Qualified physicians on the Doconnect panel. Call us and the care team will confirm the right doctor,
            the consultation type and the timing for your situation.
          </p>
        </Reveal>

        {compact ? (
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {PANEL.map((d, i) => (
              <Reveal key={d.id} delay={i * 0.08}>
                <article className="h-full rounded-3xl border border-slate-200/80 bg-white p-4 shadow-[0_12px_32px_-12px_rgba(15,23,42,0.1)]" data-testid={`panel-card-${d.id}`}>
                  <div className={`${FRAME} rounded-2xl`}>
                    <Picture src={d.photo} alt={d.photoAlt} sizes="(min-width: 640px) 320px, 90vw" className={PHOTO} />
                  </div>
                  <div className="px-2 pb-2 pt-5">
                    <h3 className="text-base font-bold text-slate-900">{d.name}</h3>
                    <p className="mt-1 text-sm text-slate-600">
                      {d.qualification}{d.specialty ? ` · ${d.specialty}` : ""}
                    </p>
                    {d.role ? <p className="mt-0.5 text-xs font-medium text-teal-700">{d.role}</p> : null}
                    {d.consultationType ? <div className="mt-3"><TeleBadge>{d.consultationType}</TeleBadge></div> : null}
                    <Link to={profilePath(d.profileHash || d.id)} className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-teal-700 hover:gap-3 transition-all">
                      View profile <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="mt-12 space-y-10">
            {PANEL.map((d, i) => (
              <Reveal key={d.id} delay={i * 0.06}>
                <article id={d.profileHash ? undefined : d.id} className="scroll-mt-24 grid gap-8 rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-8 md:grid-cols-12 md:items-start shadow-[0_12px_32px_-12px_rgba(15,23,42,0.1)]" data-testid={`panel-card-${d.id}`}>
                  <div className="md:col-span-4 lg:col-span-3 max-w-xs w-full mx-auto md:mx-0">
                    <div className={FRAME}>
                      <Picture src={d.photo} alt={d.photoAlt} sizes="(min-width: 768px) 280px, 70vw" className={PHOTO} />
                    </div>
                  </div>
                  <div className="md:col-span-8 lg:col-span-9">
                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="text-xl sm:text-2xl font-bold text-slate-900">{d.name}</h3>
                      {d.consultationType ? <TeleBadge>{d.consultationType}</TeleBadge> : null}
                    </div>
                    {d.role ? <p className="mt-1 text-sm font-medium text-teal-700">{d.role}</p> : null}
                    <ul className="mt-4 space-y-2">
                      {(d.credentials || [d.qualification]).map((c) => (
                        <li key={c} className="flex gap-2.5 text-sm text-slate-700"><BadgeCheck className="h-5 w-5 text-teal-600 shrink-0" /> {c}</li>
                      ))}
                      {d.specialty ? <li className="flex gap-2.5 text-sm text-slate-700"><Stethoscope className="h-5 w-5 text-teal-600 shrink-0" /> {d.specialty}</li> : null}
                      {d.experience ? <li className="flex gap-2.5 text-sm text-slate-700"><BadgeCheck className="h-5 w-5 text-teal-600 shrink-0" /> {d.experience}</li> : null}
                    </ul>
                    <Registration d={d} />

                    {d.areas ? (
                      <div className="mt-6 rounded-2xl border border-teal-200 bg-teal-50/60 p-5" data-testid="teleconsultation-box">
                        <p className="flex items-center gap-2 text-sm font-semibold text-teal-900">
                          {d.consultationType ? <Video className="h-4 w-4" /> : <Stethoscope className="h-4 w-4" />}
                          {d.consultationType ? `${d.consultationType}: areas of consultation` : "Areas of consultation"}
                        </p>
                        <ul className="mt-4 grid gap-x-6 gap-y-2 sm:grid-cols-2">
                          {d.areas.map((a) => (
                            <li key={a} className="flex gap-2 text-sm text-slate-700 leading-relaxed">
                              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-600" /> {a}
                            </li>
                          ))}
                        </ul>
                        {d.consultationType ? (
                          <p className="mt-4 text-xs text-slate-600 leading-relaxed">
                            Teleconsultation is not for emergencies. Chest pain, severe breathlessness, a collapse, a
                            seizure, one-sided weakness or heavy bleeding needs a hospital emergency department.
                          </p>
                        ) : null}
                        <Link to={profilePath(d.profileHash || d.id)} className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-teal-700">
                          Read {d.name.replace("Dr. ", "Dr. ")}'s full profile <ArrowRight className="h-4 w-4" />
                        </Link>
                      </div>
                    ) : (
                      <p className="mt-6 text-sm text-slate-600 leading-relaxed">
                        {d.bio ? `${d.bio} ` : ""}
                        Consultation type and availability are confirmed by our care team when you call.{" "}
                        <Link to={profilePath(d.profileHash || d.id)} className="font-semibold text-teal-700 underline">
                          Read {d.name.replace("Dr. ", "Dr. ")}'s full profile
                        </Link>
                      </p>
                    )}

                    <div className="mt-6 flex flex-col sm:flex-row gap-3">
                      <Link to="/contact" className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-6 py-3 text-sm font-semibold text-white hover:bg-teal-800 transition-colors" data-testid={`panel-book-${d.id}`}>
                        <CalendarCheck className="h-4 w-4" /> {d.consultationType ? "Book a teleconsultation" : "Ask about a consultation"}
                      </Link>
                      <a href={SITE.phoneTel} className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-800 hover:border-teal-300 hover:text-teal-700 transition-colors">
                        <Phone className="h-4 w-4" /> Call {SITE.phoneDisplay}
                      </a>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
            <Reveal><EmergencyNote /></Reveal>
          </div>
        )}
      </div>
    </section>
  );
}

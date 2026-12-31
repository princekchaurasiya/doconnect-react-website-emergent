import { Link } from "react-router-dom";
import { CheckCircle2, Phone, CalendarCheck } from "lucide-react";
import { SITE } from "../data/site";
import { MEMBERSHIP } from "../data/packages";

export default function MembershipOffer({ compact = false }) {
  return (
    <div
      className="overflow-hidden rounded-3xl border border-teal-200 bg-white shadow-[0_20px_50px_-12px_rgba(13,148,136,0.16)]"
      data-testid="membership-offer"
    >
      <div className="grid lg:grid-cols-12">
        <div className="bg-teal-700 px-6 py-8 text-white sm:px-8 lg:col-span-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-100">Monthly plan</p>
          <p className="mt-3 text-sm text-teal-50">Starts at</p>
          <p className="mt-1 font-heading text-4xl font-extrabold tracking-tight sm:text-5xl" data-testid="membership-price">
            {MEMBERSHIP.priceLabel}
          </p>
          <p className="mt-1 text-sm text-teal-100">{MEMBERSHIP.period}</p>
          <p className="mt-5 text-base leading-relaxed text-white">{MEMBERSHIP.hook}</p>
          <div className="mt-6 grid gap-2 rounded-2xl bg-white/10 px-4 py-4 text-sm">
            <p className="font-semibold">2 home visits free</p>
            <p className="font-semibold">Doctor call free</p>
          </div>
        </div>
        <div className="px-6 py-8 sm:px-8 lg:col-span-7">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {compact ? "Start the monthly plan" : "Pay once a month. 2 home visits free. Doctor call free."}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">{MEMBERSHIP.summary}</p>
          <ul className="mt-5 space-y-2.5">
            {MEMBERSHIP.includes.map((item) => (
              <li key={item} className="flex gap-2.5 text-sm leading-relaxed text-slate-700">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" /> {item}
              </li>
            ))}
          </ul>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <a
              href={SITE.phoneTel}
              data-testid="membership-call-btn"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-800 transition-colors"
            >
              <Phone className="h-4 w-4" /> Call now
            </a>
            <a
              href={SITE.whatsappMembership}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="membership-whatsapp-btn"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-green-200 bg-green-50 px-5 py-3 text-sm font-semibold text-green-700 hover:bg-green-100 transition-colors"
            >
              WhatsApp us
            </a>
            <Link
              to={MEMBERSHIP.contactPath}
              data-testid="membership-enquire-btn"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-800 hover:border-teal-300 hover:text-teal-700 transition-colors"
            >
              <CalendarCheck className="h-4 w-4" /> Fill the form
            </Link>
          </div>
          <p className="mt-4 text-xs leading-relaxed text-slate-500">
            Home visits only from Borivali to Bandra. This is not for emergencies. Medicines and a 3rd visit are priced before they are booked.
          </p>
        </div>
      </div>
    </div>
  );
}

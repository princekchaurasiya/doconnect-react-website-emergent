import { CheckCircle2, Phone, Info, Star } from "lucide-react";
import Seo, { breadcrumbSchema, faqSchema } from "../components/Seo";
import Reveal from "../components/Reveal";
import CtaBand from "../components/CtaBand";
import MembershipOffer from "../components/MembershipOffer";
import { SITE, ORGANIZATION_ID } from "../data/site";
import { PACKAGES, PLANS, PLAN_INCLUSIONS, PRICING_NOTE, MEMBERSHIP } from "../data/packages";
import { MEMBERSHIP_FAQS } from "../data/faqs";

export default function Packages() {
  return (
    <>
      <Seo
        title="Monthly Plan from ₹5,000 | Doconnect"
        description="Monthly plan from ₹5,000. 2 home visits free and doctor call free. Home visits from Borivali to Bandra. Call 084248 45423."
        path="/packages"
        jsonLd={[
          breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Packages", path: "/packages" }]),
          faqSchema(MEMBERSHIP_FAQS),
          {
            "@context": "https://schema.org",
            "@type": "Offer",
            name: "Doconnect monthly plan",
            url: `${SITE.domain}/packages`,
            description: MEMBERSHIP.summary,
            priceCurrency: "INR",
            priceSpecification: {
              "@type": "UnitPriceSpecification",
              minPrice: MEMBERSHIP.priceFrom,
              priceCurrency: "INR",
              unitText: "MONTH",
            },
            availability: "https://schema.org/InStock",
            seller: { "@id": ORGANIZATION_ID },
          },
        ]}
      />
      <section className="bg-white py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">Monthly plan</p>
            <h1 className="mt-3 text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.15]">
              2 home visits free. Doctor call free. ₹5,000 a month.
            </h1>
            <p className="mt-6 text-slate-600 leading-relaxed">
              If someone at home needs a doctor more than once, take the monthly plan. It starts at ₹5,000. In that
              month, 2 home visits are free and doctor calls are free. Home visits are only from Borivali to Bandra,
              on the Western line. Not the Central line. Not the Harbour line.
            </p>
          </Reveal>

          <Reveal className="mt-10">
            <MembershipOffer />
          </Reveal>

          <Reveal className="mt-8">
            <div className="flex gap-3 rounded-2xl border border-sky-200 bg-sky-50 px-5 py-4" data-testid="pricing-note">
              <Info className="h-5 w-5 text-sky-600 shrink-0 mt-0.5" />
              <p className="text-sm text-sky-900 leading-relaxed">{PRICING_NOTE}</p>
            </div>
          </Reveal>

          <div className="mt-12 grid gap-6 lg:grid-cols-2">
            <Reveal>
              <div className="h-full rounded-3xl border border-slate-200/80 bg-white p-7" data-testid="membership-confirm">
                <h2 className="text-xl font-bold text-slate-900">We tell you this on the call</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Ask these before the plan starts. We answer them on the call.
                </p>
                <ul className="mt-5 space-y-2.5">
                  {MEMBERSHIP.confirmOnCall.map((item) => (
                    <li key={item} className="flex gap-2.5 text-sm leading-relaxed text-slate-700">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" /> {item}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
            <Reveal delay={0.08}>
              <div className="h-full rounded-3xl border border-slate-200/80 bg-slate-50 p-7" data-testid="membership-exclusions">
                <h2 className="text-xl font-bold text-slate-900">What you pay extra for</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  The ₹5,000 plan gives 2 home visits free and doctor calls free. Anything else is priced before it is done.
                </p>
                <ul className="mt-5 space-y-2.5">
                  {MEMBERSHIP.notIncluded.map((item) => (
                    <li key={item} className="flex gap-2.5 text-sm leading-relaxed text-slate-700">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400" /> {item}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>

          <Reveal className="mt-16">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">How to join</h2>
            <ol className="mt-5 space-y-3">
              {[
                "Call, WhatsApp, or fill the form and choose the monthly plan.",
                "Tell us who needs the doctor, what the problem is, and the address.",
                "Our team confirms the ₹5,000 plan, the 2 free home visits, and the free doctor calls.",
                "The first free home visit is booked. The second free visit and the free calls stay with the same team.",
              ].map((s, i) => (
                <li key={s} className="flex gap-4">
                  <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-teal-700 text-white text-xs font-bold">{i + 1}</span>
                  <p className="text-sm text-slate-600 leading-relaxed pt-1">{s}</p>
                </li>
              ))}
            </ol>
          </Reveal>

          {/* SUBSCRIPTION PLANS */}
          <Reveal className="mt-16">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Need more than 2 free home visits?
            </h2>
            <p className="mt-3 max-w-2xl text-slate-600 leading-relaxed">
              Nursing, closer monitoring and longer recovery plans are quoted separately. The coordinator shares that price on the call.
            </p>
          </Reveal>
          <div className="mt-8 grid md:grid-cols-2 gap-6 max-w-4xl">
            {PLANS.map((plan, i) => (
              <Reveal key={plan.slug} delay={i * 0.08}>
                <div
                  data-testid={`plan-card-${plan.slug}`}
                  className={`relative h-full rounded-3xl border p-7 sm:p-8 flex flex-col transition-all duration-200 ${
                    plan.recommended
                      ? "border-teal-600 bg-white shadow-[0_20px_50px_-12px_rgba(13,148,136,0.2)]"
                      : "border-slate-200/80 bg-white hover:border-teal-300"
                  }`}
                >
                  {plan.recommended && (
                    <span className="absolute -top-3.5 left-7 inline-flex items-center gap-1.5 rounded-full bg-teal-700 px-3.5 py-1.5 text-xs font-semibold text-white">
                      <Star className="h-3.5 w-3.5 fill-white" /> Most chosen
                    </span>
                  )}
                  <h2 className="text-xl font-bold text-slate-900">{plan.name}</h2>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{plan.tagline}</p>
                  <ul className="mt-6 space-y-2.5 flex-1">
                    {plan.features.map((f) => (
                      <li key={f} className="flex gap-2.5 text-sm text-slate-700 leading-relaxed">
                        <CheckCircle2 className="h-4 w-4 mt-0.5 text-teal-600 shrink-0" /> {f}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-7 grid grid-cols-2 gap-3">
                    <a href={SITE.phoneTel} data-testid={`plan-call-${plan.slug}`}
                      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${
                        plan.recommended
                          ? "bg-teal-700 text-white hover:bg-teal-800"
                          : "border border-teal-200 bg-teal-50 text-teal-700 hover:bg-teal-100"
                      }`}>
                      <Phone className="h-4 w-4" /> Get Pricing
                    </a>
                    <a href={SITE.whatsapp} target="_blank" rel="noopener noreferrer" data-testid={`plan-whatsapp-${plan.slug}`}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-semibold text-green-700 hover:bg-green-100 transition-colors">
                      Talk to Us
                    </a>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          {/* PLAN INCLUSIONS */}
          <Reveal className="mt-16">
            <div className="rounded-3xl border border-slate-200/80 bg-slate-50 p-7 sm:p-10" data-testid="plan-inclusions">
              <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">Plan Inclusions</p>
              <h2 className="mt-3 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                Hospital-level care, managed at home
              </h2>
              <p className="mt-4 text-slate-600 leading-relaxed max-w-3xl">
                From medical checkups and diagnostics to post-hospitalisation recovery and priority scheduling,
                every step of care is coordinated by one team that knows your family's history.
              </p>
              <ul className="mt-8 grid sm:grid-cols-2 gap-3">
                {PLAN_INCLUSIONS.map((inc) => (
                  <li key={inc} className="flex gap-2.5 rounded-xl border border-slate-200/80 bg-white px-4 py-3.5 text-sm text-slate-700">
                    <CheckCircle2 className="h-4 w-4 mt-0.5 text-teal-600 shrink-0" /> {inc}
                  </li>
                ))}
              </ul>
              <p className="mt-6 text-sm font-medium text-slate-500 italic">
                Transparent pricing. No hidden charges. Just honest care.
              </p>
            </div>
          </Reveal>

          {/* CARE ARRANGEMENTS */}
          <Reveal className="mt-16">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Or book care without a monthly plan
            </h2>
            <p className="mt-3 text-slate-600 leading-relaxed max-w-2xl">
              One illness does not need the monthly plan. These options are priced for the visits you actually book.
            </p>
          </Reveal>
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {PACKAGES.map((p, i) => (
              <Reveal key={p.slug} delay={i * 0.06}>
                <div className="h-full rounded-2xl border border-slate-200/80 bg-white p-6 flex flex-col hover:border-teal-300 hover:shadow-[0_12px_32px_-6px_rgba(13,148,136,0.12)] transition-all duration-200" data-testid={`package-card-${p.slug}`}>
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-base font-semibold text-slate-900">{p.name}</h3>
                    <span className="rounded-full bg-teal-50 border border-teal-200/60 px-2.5 py-1 text-[10px] font-semibold text-teal-700 whitespace-nowrap">
                      {p.validity}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{p.audience}</p>
                  <ul className="mt-4 space-y-2 flex-1">
                    {p.includes.map((inc) => (
                      <li key={inc} className="flex gap-2 text-xs text-slate-600 leading-relaxed">
                        <CheckCircle2 className="h-3.5 w-3.5 mt-0.5 text-teal-600 shrink-0" /> {inc}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-4 text-[11px] text-slate-500 leading-relaxed border-t border-slate-100 pt-3">{p.note}</p>
                  <a href={SITE.phoneTel} data-testid={`package-call-${p.slug}`}
                    className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl border border-teal-200 bg-teal-50 px-4 py-2.5 text-sm font-semibold text-teal-700 hover:bg-teal-100 transition-colors">
                    <Phone className="h-4 w-4" /> Get Pricing
                  </a>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-16">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">Questions about the monthly plan</h2>
            <div className="mt-6 space-y-3">
              {MEMBERSHIP_FAQS.map((f, i) => (
                <details key={f.q} className="group rounded-2xl border border-slate-200/80 bg-white p-5 open:border-teal-300 transition-colors" data-testid={`membership-faq-${i}`}>
                  <summary className="flex cursor-pointer items-center justify-between gap-4 text-sm sm:text-base font-semibold text-slate-900 list-none">
                    {f.q}
                    <span className="text-teal-600 group-open:rotate-45 transition-transform text-xl leading-none shrink-0">+</span>
                  </summary>
                  <p className="mt-3 text-sm text-slate-600 leading-relaxed">{f.a}</p>
                </details>
              ))}
            </div>
          </Reveal>
        </div>
      </section>
      <CtaBand
        title="Start the monthly plan"
        text="Call or WhatsApp 084248 45423. The plan starts at ₹5,000 a month. 2 home visits are free. Doctor calls are free."
      />
    </>
  );
}

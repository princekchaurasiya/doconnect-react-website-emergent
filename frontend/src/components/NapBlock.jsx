import { SITE, SERVICE_AREA_LINE } from "../data/site";

/** Name / address / phone / service-area block (production component `Qm`). */
export default function NapBlock() {
  return (
    <address
      className="not-italic border border-slate-200 bg-slate-50 p-5 text-base leading-relaxed text-slate-800"
      data-testid="nap"
    >
      <p className="text-lg font-bold text-slate-900">Doconnect</p>
      <p className="mt-2">{SITE.addressFull}</p>
      <p className="mt-2">
        <a className="font-semibold text-teal-800 underline" href={SITE.phoneTel}>{SITE.phoneDisplay}</a>
      </p>
      <p className="mt-2">{SERVICE_AREA_LINE}</p>
    </address>
  );
}

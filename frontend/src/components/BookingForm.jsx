import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import axios from "axios";
import { toast } from "sonner";
import { CalendarCheck, Loader2 } from "lucide-react";
import { SITE, TIME_SLOTS } from "../data/site";
import { SERVICES } from "../data/services";
import { LOCATIONS } from "../data/locations";

/** Local dev: FastAPI at REACT_APP_BACKEND_URL. Production (cPanel): same-origin PHP when env is empty. */
function appointmentsUrl() {
  const base = (process.env.REACT_APP_BACKEND_URL || "").replace(/\/$/, "");
  if (base) return `${base}/api/appointments`;
  return "/api/appointments.php";
}

const inputBase =
  "w-full rounded-xl border bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-colors";

function fieldClass(hasError) {
  return hasError
    ? `${inputBase} border-rose-400 focus:border-rose-500 focus:ring-rose-100`
    : `${inputBase} border-slate-200 focus:border-teal-500 focus:ring-teal-100`;
}

function mobileDigits(value) {
  return value.replace(/\D/g, "");
}

function validateFields(form) {
  const errors = {};
  const name = form.patient_name.trim();
  const digits = mobileDigits(form.mobile);
  const email = form.email.trim();

  if (!name) errors.patient_name = "Patient name is required.";
  else if (name.length < 2) errors.patient_name = "Please enter at least 2 characters.";

  if (!form.mobile.trim() && digits.length === 0) errors.mobile = "Mobile number is required.";
  else if (digits.length < 10) errors.mobile = "Enter a valid 10-digit mobile number.";

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "Please enter a valid email or leave this field blank.";
  }

  return errors;
}

function bookingErrorMessage(err) {
  const data = err?.response?.data;
  const detail = data?.detail;
  if (typeof detail === "string" && detail.trim()) return detail;
  if (Array.isArray(detail)) {
    const msg = detail.map((d) => (typeof d === "string" ? d : d?.msg)).filter(Boolean).join(" ");
    if (msg) return msg;
  }
  const status = err?.response?.status;
  if (status === 429) return "Too many attempts. Please wait a few minutes or call us directly.";
  if (status === 503) return "Online booking is temporarily unavailable. Please call or WhatsApp us.";
  if (status === 422) return "Please check the form — name and a 10-digit mobile number are required.";
  return `Could not submit the request. Please call us directly at ${SITE.phoneDisplay}`;
}

function serverFieldFromDetail(data) {
  const field = data?.field;
  if (field === "patient_name" || field === "mobile" || field === "email") return field;
  return null;
}

export default function BookingForm({ compact = false }) {
  const [searchParams] = useSearchParams();
  const [form, setForm] = useState({
    patient_name: "",
    mobile: "",
    email: "",
    location: "",
    service: "",
    preferred_date: "",
    preferred_slot: "",
    message: "",
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const requested = searchParams.get("service");
    const service = requested === "membership" ? "Monthly plan" : requested === "surgery" ? "Surgery guidance" : "";
    if (!service) return;
    setForm((prev) => (prev.service ? prev : { ...prev, service }));
  }, [searchParams]);

  const set = (k) => (e) => {
    const value = e.target.value;
    setForm({ ...form, [k]: value });
    setFieldErrors((prev) => {
      if (!prev[k]) return prev;
      const next = { ...prev };
      delete next[k];
      return next;
    });
  };

  const showValidationErrors = (errors) => {
    setFieldErrors(errors);
    const firstKey = Object.keys(errors)[0];
    const firstMsg = errors[firstKey];
    toast.error(firstMsg);
    if (firstKey) {
      const el = document.getElementById(`bf-${firstKey === "patient_name" ? "name" : firstKey}`);
      el?.focus();
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    const errors = validateFields(form);
    if (Object.keys(errors).length > 0) {
      showValidationErrors(errors);
      return;
    }

    const name = form.patient_name.trim();
    const digits = mobileDigits(form.mobile);

    setLoading(true);
    setFieldErrors({});
    try {
      await axios.post(appointmentsUrl(), {
        patient_name: name,
        mobile: digits,
        email: form.email.trim() || undefined,
        location: form.location || undefined,
        service: form.service || undefined,
        preferred_date: form.preferred_date || undefined,
        preferred_slot: form.preferred_slot || undefined,
        message: form.message || undefined,
      });
      toast.success("Request received. Our team will call you back shortly.");
      setForm({
        patient_name: "",
        mobile: "",
        email: "",
        location: "",
        service: "",
        preferred_date: "",
        preferred_slot: "",
        message: "",
      });
    } catch (err) {
      const msg = bookingErrorMessage(err);
      toast.error(msg);
      const apiField = serverFieldFromDetail(err?.response?.data);
      if (apiField) setFieldErrors({ [apiField]: msg });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form noValidate onSubmit={submit} className="grid gap-4" data-testid="booking-form">
      {Object.keys(fieldErrors).length > 0 && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
          data-testid="booking-form-errors"
        >
          <p className="font-semibold">Please fix the following:</p>
          <ul className="mt-1 list-disc list-inside space-y-0.5">
            {Object.entries(fieldErrors).map(([key, text]) => (
              <li key={key}>{text}</li>
            ))}
          </ul>
        </div>
      )}

      <div className={compact ? "grid gap-4" : "grid sm:grid-cols-2 gap-4"}>
        <div>
          <label htmlFor="bf-name" className="block text-sm font-medium text-slate-700 mb-1.5">
            Patient Name <span className="text-rose-500">*</span>
          </label>
          <input
            id="bf-name"
            data-testid="booking-name-input"
            value={form.patient_name}
            onChange={set("patient_name")}
            placeholder="Enter patient name"
            className={fieldClass(Boolean(fieldErrors.patient_name))}
            aria-invalid={Boolean(fieldErrors.patient_name)}
            aria-describedby={fieldErrors.patient_name ? "bf-name-error" : undefined}
          />
          {fieldErrors.patient_name && (
            <p id="bf-name-error" className="mt-1.5 text-sm text-rose-600" role="alert">
              {fieldErrors.patient_name}
            </p>
          )}
        </div>
        <div>
          <label htmlFor="bf-mobile" className="block text-sm font-medium text-slate-700 mb-1.5">
            Mobile Number <span className="text-rose-500">*</span>
          </label>
          <input
            id="bf-mobile"
            data-testid="booking-mobile-input"
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            value={form.mobile}
            onChange={set("mobile")}
            placeholder="e.g. 9876543210"
            className={fieldClass(Boolean(fieldErrors.mobile))}
            aria-invalid={Boolean(fieldErrors.mobile)}
            aria-describedby={fieldErrors.mobile ? "bf-mobile-error" : "bf-mobile-hint"}
          />
          {fieldErrors.mobile ? (
            <p id="bf-mobile-error" className="mt-1.5 text-sm text-rose-600" role="alert">
              {fieldErrors.mobile}
            </p>
          ) : (
            <p id="bf-mobile-hint" className="mt-1 text-xs text-slate-500">
              10-digit Indian mobile number
            </p>
          )}
        </div>
        <div>
          <label htmlFor="bf-email" className="block text-sm font-medium text-slate-700 mb-1.5">
            Email
          </label>
          <input
            id="bf-email"
            data-testid="booking-email-input"
            type="email"
            value={form.email}
            onChange={set("email")}
            placeholder="Enter your email"
            className={fieldClass(Boolean(fieldErrors.email))}
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? "bf-email-error" : undefined}
          />
          {fieldErrors.email && (
            <p id="bf-email-error" className="mt-1.5 text-sm text-rose-600" role="alert">
              {fieldErrors.email}
            </p>
          )}
        </div>
        <div>
          <label htmlFor="bf-location" className="block text-sm font-medium text-slate-700 mb-1.5">
            Location in Mumbai
          </label>
          <select
            id="bf-location"
            data-testid="booking-location-select"
            value={form.location}
            onChange={set("location")}
            className={fieldClass(false)}
          >
            <option value="">Select your area</option>
            {LOCATIONS.map((l) => (
              <option key={l.slug} value={l.name}>
                {l.name}
              </option>
            ))}
            <option value="Other">Other area in Mumbai</option>
          </select>
        </div>
        <div>
          <label htmlFor="bf-service" className="block text-sm font-medium text-slate-700 mb-1.5">
            Service Required
          </label>
          <select
            id="bf-service"
            data-testid="booking-service-select"
            value={form.service}
            onChange={set("service")}
            className={fieldClass(false)}
          >
            <option value="">Select a service</option>
            <option value="Doctor Home Visit">Doctor Home Visit</option>
            <option value="Monthly plan">Monthly plan — ₹5,000, 2 home visits free</option>
            <option value="Surgery guidance">Surgery guidance</option>
            {SERVICES.map((s) => (
              <option key={s.slug} value={s.name}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="bf-date" className="block text-sm font-medium text-slate-700 mb-1.5">
            Preferred Date
          </label>
          <input
            id="bf-date"
            data-testid="booking-date-input"
            type="date"
            value={form.preferred_date}
            onChange={set("preferred_date")}
            className={fieldClass(false)}
          />
        </div>
        <div>
          <label htmlFor="bf-slot" className="block text-sm font-medium text-slate-700 mb-1.5">
            Preferred Time Slot
          </label>
          <select
            id="bf-slot"
            data-testid="booking-slot-select"
            value={form.preferred_slot}
            onChange={set("preferred_slot")}
            className={fieldClass(false)}
          >
            <option value="">Select a time slot</option>
            {TIME_SLOTS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
        <div className={compact ? "" : "sm:col-span-2"}>
          <label htmlFor="bf-msg" className="block text-sm font-medium text-slate-700 mb-1.5">
            Message
          </label>
          <textarea
            id="bf-msg"
            data-testid="booking-message-input"
            rows={3}
            value={form.message}
            onChange={set("message")}
            placeholder="Briefly describe the patient's condition"
            className={fieldClass(false)}
          />
        </div>
      </div>
      <div className="flex flex-col sm:flex-row gap-3">
        <button
          type="submit"
          disabled={loading}
          data-testid="booking-submit-btn"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-6 py-3.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-60 transition-colors"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <CalendarCheck className="h-4 w-4" />}
          Request a Callback
        </button>
        <a
          href={SITE.whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          data-testid="booking-whatsapp-btn"
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-green-200 bg-green-50 px-6 py-3.5 text-sm font-semibold text-green-700 hover:bg-green-100 transition-colors"
        >
          Book via WhatsApp
        </a>
      </div>
      <p className="text-xs text-slate-500">
        Prefer to talk? Call us directly at{" "}
        <a href={SITE.phoneTel} className="font-semibold text-teal-700">
          {SITE.phoneDisplay}
        </a>{" "}
        — we are open 24 hours.
      </p>
    </form>
  );
}

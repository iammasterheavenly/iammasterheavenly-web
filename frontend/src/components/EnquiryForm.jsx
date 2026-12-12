import { useEffect, useState } from "react";
import { inputClass, labelClass } from "../lib/api.js";
import { trackFeature } from "../lib/analytics.js";
import { WHATSAPP_DISPLAY, whatsappLink } from "../lib/company.js";
import { SERVICES } from "../data/services.js";

// "Get a free mock-up" enquiry form. Posts to /api/enquiries (same origin, via the Cloudflare proxy).
// The details are used only to reply; the backend deletes them after 12 months (see backend/enquiries.py).

const EMPTY = { name: "", business: "", service: "starter_site", contact: "", area: "", message: "", consent: false, website: "" };

export default function EnquiryForm({ defaultService }) {
  const [form, setForm] = useState({ ...EMPTY, service: defaultService || EMPTY.service });
  const [state, setState] = useState("idle"); // idle | sending | sent | error
  const [error, setError] = useState("");

  // A service card's "Ask about this" button picks the service without clearing what was typed.
  useEffect(() => {
    if (defaultService) setForm((f) => ({ ...f, service: defaultService }));
  }, [defaultService]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setState("sending");
    setError("");
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, business: form.business || null, area: form.area || null }),
      });
      if (!res.ok) {
        let msg = "Something went wrong. Please WhatsApp Master instead.";
        try {
          const detail = (await res.json()).detail;
          if (typeof detail === "string") msg = detail;
          else if (Array.isArray(detail) && detail[0]?.msg) msg = detail[0].msg.replace(/^Value error, /, "");
        } catch { /* not JSON */ }
        throw new Error(msg);
      }
      trackFeature("enquiry_sent");
      setState("sent");
    } catch (err) {
      setError(err.message);
      setState("error");
    }
  };

  if (state === "sent") {
    return (
      <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-6 text-center" role="status">
        <h3 className="text-xl font-bold text-white">Thank you, {form.name.split(" ")[0]}!</h3>
        <p className="mt-2 text-zinc-300">Master will get back to you on {form.contact} soon.</p>
        <a href={whatsappLink(`Hi Master, I just sent an enquiry on the website (${form.business || form.name}).`)}
          target="_blank" rel="noopener noreferrer"
          className="mt-5 inline-block rounded-lg border border-emerald-500/50 px-5 py-2.5 font-semibold text-emerald-300 hover:bg-emerald-500/20">
          Can't wait? WhatsApp {WHATSAPP_DISPLAY}
        </a>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="grid gap-4 rounded-2xl border border-edge bg-panel p-6 sm:grid-cols-2" noValidate={false}>
      <div>
        <label htmlFor="enq-name" className={labelClass}>Your name *</label>
        <input id="enq-name" required minLength={2} maxLength={80} autoComplete="name" className={inputClass} value={form.name} onChange={set("name")} />
      </div>
      <div>
        <label htmlFor="enq-business" className={labelClass}>Business or organisation</label>
        <input id="enq-business" maxLength={120} autoComplete="organization" className={inputClass} value={form.business} onChange={set("business")} />
      </div>
      <div>
        <label htmlFor="enq-contact" className={labelClass}>WhatsApp number or email *</label>
        <input id="enq-contact" required minLength={5} maxLength={120} autoComplete="tel" placeholder="e.g. 071 234 5678" className={inputClass} value={form.contact} onChange={set("contact")} />
      </div>
      <div>
        <label htmlFor="enq-area" className={labelClass}>Area</label>
        <input id="enq-area" maxLength={80} placeholder="e.g. Soweto, Midrand" className={inputClass} value={form.area} onChange={set("area")} />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="enq-service" className={labelClass}>What do you need? *</label>
        <select id="enq-service" className={inputClass} value={form.service} onChange={set("service")}>
          {SERVICES.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
          <option value="other">Something else</option>
        </select>
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="enq-message" className={labelClass}>Tell us a little about it *</label>
        <textarea id="enq-message" required minLength={5} maxLength={2000} rows={4} className={inputClass}
          placeholder="What does your business do, and what should the site or app help with?" value={form.message} onChange={set("message")} />
      </div>
      {/* Honeypot: hidden from people; bots that fill it in are ignored. */}
      <div aria-hidden="true" className="hidden">
        <label htmlFor="enq-website">Website</label>
        <input id="enq-website" tabIndex={-1} autoComplete="off" value={form.website} onChange={set("website")} />
      </div>
      <label className="flex items-start gap-3 text-sm text-zinc-300 sm:col-span-2">
        <input type="checkbox" required checked={form.consent} onChange={set("consent")} className="mt-1 h-4 w-4 accent-[#d4af37]" />
        <span>
          I agree that iammasterheavenly (Pty) Ltd may contact me about this enquiry. My details are used only to reply,
          are never shared or sold, and are deleted within 12 months. I can ask for them to be deleted at any time.
        </span>
      </label>
      {error && <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300 sm:col-span-2" role="alert">{error}</p>}
      <div className="sm:col-span-2">
        <button type="submit" disabled={state === "sending"}
          className="w-full rounded-lg bg-gold px-6 py-3 font-semibold text-ink transition hover:bg-gold-dim disabled:opacity-60 sm:w-auto">
          {state === "sending" ? "Sending…" : "Get my free mock-up"}
        </button>
      </div>
    </form>
  );
}

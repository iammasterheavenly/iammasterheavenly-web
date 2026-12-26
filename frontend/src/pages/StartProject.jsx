import { playSound } from "../lib/sound.js";
import { useState } from "react";
import { inputClass, labelClass } from "../lib/api.js";
import { WHATSAPP_DISPLAY, whatsappLink } from "../lib/company.js";
import { DISCOUNT, pct } from "../lib/offers.js";
import { storedReferral } from "../lib/referral.js";

// 60-second project intake. Submits to the FastAPI backend (same-origin /api, proxied to Render) and
// always falls back to a pre-filled WhatsApp message, so no lead is ever lost.

const STEPS = [
  {
    key: "project_type",
    title: "What do you need?",
    options: [
      ["website", "Website", "Business website, landing page or online catalogue"],
      ["app", "Web / Mobile App", "Portal, booking system, MVP or Android/iOS app"],
      ["bot", "WhatsApp / AI Bot", "24/7 assistant for FAQs, orders, leads and bookings"],
      ["system", "Custom System", "CRM, stock & inventory, quoting, invoicing or dashboards"],
    ],
  },
  {
    key: "timeline",
    title: "When do you need it?",
    options: [
      ["asap", "ASAP / 2 Weeks", "Urgent launch"],
      ["1_month", "1 Month", "A clear deadline"],
      ["flexible", "Flexible", "Quality over speed"],
    ],
  },
  {
    key: "budget",
    title: "What's your budget range?",
    options: [
      ["2500_5000", "R2,500 – R5,000", "Websites, bots and small tools"],
      ["5000_15000", "R5,000 – R15,000", "Web apps, portals and MVPs"],
      ["15000_plus", "R15,000+", "Larger systems and integrations"],
      ["guidance", "Need guidance", "Help me scope it"],
    ],
  },
];

const label = (stepIndex, value) => STEPS[stepIndex].options.find(([v]) => v === value)?.[1] ?? "";

function waMessage(a) {
  return [
    "Hi Master, I'd like to start a project with iammasterheavenly.",
    `• Project: ${label(0, a.project_type)}`,
    `• Timeline: ${label(1, a.timeline)}`,
    `• Budget: ${label(2, a.budget)}`,
    `• Name: ${a.name}${a.business ? ` (${a.business})` : ""}`,
    a.note ? `• Note: ${a.note}` : null,
    a.referral_code ? `• Referral code: ${a.referral_code}` : null,
  ].filter(Boolean).join("\n");
}

export default function StartProject() {
  const [step, setStep] = useState(0);
  const [a, setA] = useState({ project_type: "", timeline: "", budget: "", name: "", business: "", phone: "", note: "", consent: false, website: "", referral_code: storedReferral() });
  const [status, setStatus] = useState("idle"); // idle | sending | done | failed
  const [ref, setRef] = useState("");
  const [error, setError] = useState("");

  const set = (k, v) => setA((prev) => ({ ...prev, [k]: v }));
  const choose = (k, v) => { set(k, v); setStep((s) => Math.min(s + 1, 3)); };
  const digits = a.phone.replace(/\D/g, "");
  const contactOk = a.name.trim().length >= 2 && digits.length >= 9 && digits.length <= 13 && a.consent;

  async function submit(e) {
    e.preventDefault();
    if (!contactOk) { setError("Please add your name, a valid WhatsApp number and tick the consent box."); return; }
    setError("");
    setStatus("sending");
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...a, name: a.name.trim(), business: a.business.trim(), note: a.note.trim(), source_path: window.location.pathname }),
        signal: AbortSignal.timeout(20000),
      });
      if (!res.ok) throw new Error(String(res.status));
      const data = await res.json();
      setRef(data.ref || "");
      setStatus("done");
      playSound("success");
    } catch {
      setStatus("failed"); // Render may be asleep or offline: hand the lead over via WhatsApp instead.
    }
  }

  const progress = status === "done" ? 100 : (step / 4) * 100 + 12.5;

  return (
    <section className="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20">
      <p className="text-sm font-semibold uppercase tracking-widest text-gold">Start your project</p>
      <h1 className="mt-2 text-3xl font-black text-white sm:text-4xl">Tell us what you need — it takes 60 seconds</h1>
      <p className="mt-3 text-zinc-400">
        Four quick steps. Master replies personally on WhatsApp, usually within one working day, with a clear scope and a quote in Rands
        {DISCOUNT > 0 ? ` — with ${pct(DISCOUNT)} off every package` : ""}.
      </p>

      <div className="mt-8 h-1.5 overflow-hidden rounded-full bg-edge" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)}>
        <div className="h-full bg-gold transition-all duration-300" style={{ width: `${progress}%` }} />
      </div>

      <div className="mt-8 rounded-2xl border border-edge bg-panel p-5 shadow-2xl shadow-black/40 sm:p-8">
        {status === "done" ? (
          <div className="text-center">
            <p className="text-5xl" aria-hidden="true">✓</p>
            <h2 className="mt-3 text-2xl font-bold text-white">Thank you, {a.name.split(" ")[0]} — your request is in.</h2>
            {ref && <p className="mt-2 text-sm text-zinc-400">Reference: <span className="font-semibold text-gold">{ref}</span></p>}
            <p className="mx-auto mt-3 max-w-md text-zinc-400">Master will WhatsApp you on {a.phone}. Want to skip the wait? Send the details now:</p>
            <a href={whatsappLink(waMessage(a) + (ref ? `\n• Ref: ${ref}` : ""))} target="_blank" rel="noopener noreferrer"
              className="mt-6 inline-block rounded-lg border border-emerald-500/50 bg-emerald-500/10 px-5 py-3 font-semibold text-emerald-300 transition hover:bg-emerald-500/20">
              Continue on WhatsApp
            </a>
          </div>
        ) : status === "failed" ? (
          <div className="text-center">
            <h2 className="text-2xl font-bold text-white">Almost there — send it on WhatsApp</h2>
            <p className="mx-auto mt-3 max-w-md text-zinc-400">
              Our server didn't answer just now, so nothing was lost: your details are ready in a WhatsApp message to Master ({WHATSAPP_DISPLAY}).
            </p>
            <a href={whatsappLink(waMessage(a))} target="_blank" rel="noopener noreferrer"
              className="mt-6 inline-block rounded-lg bg-gold px-6 py-3 font-semibold text-ink transition hover:bg-gold-dim">
              Send my project on WhatsApp
            </a>
            <button type="button" onClick={() => setStatus("idle")} className="mt-4 block w-full text-sm text-zinc-400 hover:text-gold">
              Try submitting again
            </button>
          </div>
        ) : step < 3 ? (
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500">Step {step + 1} of 4</p>
            <h2 className="mt-1 text-xl font-bold text-white">{STEPS[step].title}</h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {STEPS[step].options.map(([value, title, hint]) => {
                const on = a[STEPS[step].key] === value;
                return (
                  <button key={value} type="button" onClick={() => choose(STEPS[step].key, value)} aria-pressed={on}
                    className={`rounded-xl border p-4 text-left transition ${on ? "border-gold bg-gold/10" : "border-edge bg-ink/60 hover:border-gold/60"}`}>
                    <span className="block font-semibold text-white">{title}</span>
                    <span className="mt-1 block text-sm text-zinc-400">{hint}</span>
                  </button>
                );
              })}
            </div>
            {step > 0 && (
              <button type="button" onClick={() => setStep((s) => s - 1)} className="mt-5 text-sm text-zinc-400 hover:text-gold">← Back</button>
            )}
          </div>
        ) : (
          <form onSubmit={submit} noValidate>
            <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500">Step 4 of 4</p>
            <h2 className="mt-1 text-xl font-bold text-white">Where can Master reach you?</h2>
            <p className="mt-1 text-sm text-zinc-400">
              {label(0, a.project_type)} · {label(1, a.timeline)} · {label(2, a.budget)}
            </p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="sp-name" className={labelClass}>Your name *</label>
                <input id="sp-name" className={inputClass} value={a.name} onChange={(e) => set("name", e.target.value)} autoComplete="name" maxLength={80} required />
              </div>
              <div>
                <label htmlFor="sp-business" className={labelClass}>Business name</label>
                <input id="sp-business" className={inputClass} value={a.business} onChange={(e) => set("business", e.target.value)} autoComplete="organization" maxLength={120} />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="sp-phone" className={labelClass}>WhatsApp number *</label>
                <input id="sp-phone" className={inputClass} value={a.phone} onChange={(e) => set("phone", e.target.value)} inputMode="tel" autoComplete="tel" placeholder="e.g. 082 123 4567" maxLength={20} required />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="sp-note" className={labelClass}>Brief note</label>
                <textarea id="sp-note" rows={3} className={inputClass} value={a.note} onChange={(e) => set("note", e.target.value)} maxLength={1000}
                  placeholder="What should it do? Any example sites or apps you like?" />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="sp-ref" className={labelClass}>Referral code (optional)</label>
                <input id="sp-ref" className={inputClass} value={a.referral_code} onChange={(e) => set("referral_code", e.target.value.toUpperCase())} maxLength={16} placeholder="e.g. THABO-1A2B" />
              </div>
              {/* Honeypot for bots: hidden from people and screen readers. */}
              <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" value={a.website} onChange={(e) => set("website", e.target.value)} />
            </div>
            <label className="mt-4 flex items-start gap-3 text-sm text-zinc-400">
              <input type="checkbox" checked={a.consent} onChange={(e) => set("consent", e.target.checked)} className="mt-1 h-4 w-4 accent-[#d4af37]" />
              <span>I agree that iammasterheavenly (Pty) Ltd may store these details and contact me on WhatsApp about this project (POPIA). They are never sold. See our <a href="/privacy" target="_blank" className="text-gold underline">privacy policy</a>.</span>
            </label>
            {error && <p className="mt-3 text-sm text-red-400" role="alert">{error}</p>}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button type="submit" disabled={status === "sending"}
                className="rounded-lg bg-gold px-6 py-3 font-semibold text-ink transition hover:bg-gold-dim disabled:opacity-60">
                {status === "sending" ? "Sending…" : "Send my project"}
              </button>
              <button type="button" onClick={() => setStep(2)} className="text-sm text-zinc-400 hover:text-gold">← Back</button>
            </div>
          </form>
        )}
      </div>

      <p className="mt-6 text-center text-sm text-zinc-500">
        Prefer to talk first?{" "}
        <a href={whatsappLink("Hi Master, I'd like to talk about a project.")} target="_blank" rel="noopener noreferrer" className="text-gold hover:underline">
          WhatsApp {WHATSAPP_DISPLAY}
        </a>
      </p>
    </section>
  );
}

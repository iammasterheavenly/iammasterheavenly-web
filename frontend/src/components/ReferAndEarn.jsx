import { playSound } from "../lib/sound.js";
import { useState } from "react";
import { inputClass, labelClass } from "../lib/api.js";
import { whatsappLink } from "../lib/company.js";
import { COMMISSION, DISCOUNT, pct } from "../lib/offers.js";
import { referralLink } from "../lib/referral.js";

const STEPS = [
  ["Join free", "Add your name and WhatsApp number below and get your personal referral link."],
  ["Share your link", "Send it to business owners who need a website, app, WhatsApp bot or business system."],
  ["Earn " + pct(COMMISSION), "When your referral signs up and pays, you earn " + pct(COMMISSION) + " of what they paid."],
];

export default function ReferAndEarn() {
  const [f, setF] = useState({ name: "", phone: "", consent: false, website: "" });
  const [state, setState] = useState("idle"); // idle | sending | done | failed
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));
  const digits = f.phone.replace(/\D/g, "");

  async function join(e) {
    e.preventDefault();
    if (f.name.trim().length < 2 || digits.length < 9 || digits.length > 13 || !f.consent) {
      setError("Please add your name, a valid WhatsApp number and tick the consent box.");
      return;
    }
    setError("");
    setState("sending");
    try {
      const res = await fetch("/api/referrers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...f, name: f.name.trim() }),
        signal: AbortSignal.timeout(20000),
      });
      if (!res.ok) throw new Error(String(res.status));
      setCode((await res.json()).code);
      setState("done");
      playSound("success");
    } catch {
      setState("failed");
    }
  }

  async function copy() {
    try { await navigator.clipboard.writeText(referralLink(code)); setCopied(true); } catch { /* ignore */ }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_1fr]">
      <div>
        <ol className="space-y-4">
          {STEPS.map(([title, body], i) => (
            <li key={title} className="flex gap-4">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gold font-black text-ink">{i + 1}</span>
              <div>
                <p className="font-semibold text-white">{title}</p>
                <p className="text-sm text-zinc-400">{body}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="mt-6 rounded-xl border border-gold/40 bg-gold/5 p-4 text-sm text-zinc-300">
          <p className="font-semibold text-gold">Important: commission is only paid on referrals who have paid.</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-zinc-400">
            <li>You earn {pct(COMMISSION)} of the amount your referred client has actually paid us (excluding VAT). Unpaid, cancelled or refunded work earns no commission.</li>
            <li>The client must name you, use your referral link or give your code when they first contact us.</li>
            <li>Commission is paid to you within 7 days after the client's payment has cleared.</li>
            <li>Referring yourself or your own business doesn't count. iammasterheavenly may update these terms; changes don't affect commission you've already earned.</li>
          </ul>
        </div>
      </div>

      <div className="rounded-2xl border border-edge bg-panel p-6">
        {state === "done" ? (
          <div>
            <h3 className="text-xl font-bold text-white">You're in! Your referral code: <span className="text-gold">{code}</span></h3>
            <p className="mt-2 text-sm text-zinc-400">Share this link. Anyone who starts a project through it is linked to you:</p>
            <p className="mt-3 break-all rounded-lg border border-edge bg-ink px-3 py-2 font-mono text-sm text-zinc-200">{referralLink(code)}</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <button type="button" onClick={copy} className="rounded-lg bg-gold px-4 py-2.5 text-sm font-semibold text-ink hover:bg-gold-dim">
                {copied ? "Copied ✓" : "Copy link"}
              </button>
              <a href={`https://wa.me/?text=${encodeURIComponent("Need a website, app or WhatsApp bot for your business? iammasterheavenly builds them" + (DISCOUNT > 0 ? `, with ${pct(DISCOUNT)} off right now` : "") + ": " + referralLink(code))}`}
                target="_blank" rel="noopener noreferrer"
                className="rounded-lg border border-emerald-500/50 bg-emerald-500/10 px-4 py-2.5 text-sm font-semibold text-emerald-300 hover:bg-emerald-500/20">
                Share on WhatsApp
              </a>
            </div>
          </div>
        ) : state === "failed" ? (
          <div>
            <h3 className="text-xl font-bold text-white">Join on WhatsApp instead</h3>
            <p className="mt-2 text-sm text-zinc-400">Our server didn't answer just now. Send Master a message and he'll set up your referral code.</p>
            <a href={whatsappLink(`Hi Master, I'd like to join the iammasterheavenly referral programme. My name is ${f.name.trim()}.`)}
              target="_blank" rel="noopener noreferrer"
              className="mt-4 inline-block rounded-lg bg-gold px-5 py-2.5 font-semibold text-ink hover:bg-gold-dim">
              Join on WhatsApp
            </a>
            <button type="button" onClick={() => setState("idle")} className="mt-3 block text-sm text-zinc-400 hover:text-gold">Try again</button>
          </div>
        ) : (
          <form onSubmit={join} noValidate>
            <h3 className="text-xl font-bold text-white">Get your referral link</h3>
            <div className="mt-4 space-y-4">
              <div>
                <label htmlFor="rf-name" className={labelClass}>Your name *</label>
                <input id="rf-name" className={inputClass} value={f.name} onChange={(e) => set("name", e.target.value)} autoComplete="name" maxLength={80} />
              </div>
              <div>
                <label htmlFor="rf-phone" className={labelClass}>WhatsApp number *</label>
                <input id="rf-phone" className={inputClass} value={f.phone} onChange={(e) => set("phone", e.target.value)} inputMode="tel" autoComplete="tel" placeholder="e.g. 082 123 4567" maxLength={20} />
              </div>
              <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" value={f.website} onChange={(e) => set("website", e.target.value)} />
              <label className="flex items-start gap-3 text-sm text-zinc-400">
                <input type="checkbox" checked={f.consent} onChange={(e) => set("consent", e.target.checked)} className="mt-1 h-4 w-4 accent-[#d4af37]" />
                <span>I agree to the referral terms, and that iammasterheavenly (Pty) Ltd may store my details and contact me on WhatsApp about my referrals and commission (POPIA). See our <a href="/privacy" target="_blank" className="text-gold underline">privacy policy</a>.</span>
              </label>
            </div>
            {error && <p className="mt-3 text-sm text-red-400" role="alert">{error}</p>}
            <button type="submit" disabled={state === "sending"} className="mt-5 w-full rounded-lg bg-gold px-5 py-3 font-semibold text-ink hover:bg-gold-dim disabled:opacity-60">
              {state === "sending" ? "Creating your link…" : "Get my referral link"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

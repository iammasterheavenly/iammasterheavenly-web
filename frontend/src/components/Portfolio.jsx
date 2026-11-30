import { useState } from "react";
import { PROJECTS } from "../data/cv.js";
import { BACF } from "../data/bacf.js";

const UC_URL = "https://iammasterheavenly.github.io/ultimate-connect-web/";

const UC_FEATURES = [
  "Location-based discovery with an interactive map and category pins",
  "Business profiles with Call, WhatsApp, Directions and Enquiry",
  "Business-owner dashboard: profile views, enquiries and location taps",
  "Admin dashboard with listing approvals and review moderation",
  "Role-based security on a Supabase (PostgreSQL) backend",
  "Installable web app, plus an Android build",
];
const UC_STACK = ["React Native (Expo)", "Expo Router", "Supabase / PostgreSQL", "Leaflet / OpenStreetMap", "Android & Web"];

/** Portfolio — Ultimate Connect as the featured project, then the other key projects from the CV. */
export default function Portfolio() {
  const [demo, setDemo] = useState(false);
  const others = PROJECTS.filter((p) => !p.name.startsWith("Ultimate Connect") && !p.name.startsWith("BACF"));

  return (
    <div className="space-y-6">
      <article className="overflow-hidden rounded-2xl border border-gold/40 bg-panel">
        <div className="grid gap-0 lg:grid-cols-[1.1fr_1fr]">
          <div className="p-6 sm:p-8">
            <div className="flex items-center gap-4">
              <img src="/portfolio/ultimate-connect-logo.webp" alt="Ultimate Connect logo" width="72" height="72"
                className="h-18 w-18 rounded-2xl border border-edge bg-black" loading="lazy" />
              <div>
                <span className="rounded-full bg-gold/15 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-gold">
                  Featured · Mobile & Web App
                </span>
                <h3 className="mt-2 text-2xl font-extrabold text-white">Ultimate Connect</h3>
                <p className="text-sm text-zinc-400">Discover. Connect. Thrive. — built by iammasterheavenly</p>
              </div>
            </div>
            <p className="mt-5 leading-relaxed text-zinc-300">
              A location-based business discovery and services platform launching in Brakpan, Gauteng. It helps people find,
              compare and contact local businesses in one place, and gives those businesses a professional profile, customer
              enquiries and real analytics.
            </p>
            <ul className="mt-5 grid gap-2 text-sm text-zinc-300 sm:grid-cols-2">
              {UC_FEATURES.map((f) => (
                <li key={f} className="flex gap-2"><span className="mt-0.5 text-gold" aria-hidden="true">✓</span>{f}</li>
              ))}
            </ul>
            <div className="mt-5 flex flex-wrap gap-2">
              {UC_STACK.map((s) => <span key={s} className="rounded-md border border-edge bg-ink px-2 py-0.5 text-xs text-zinc-400">{s}</span>)}
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href={UC_URL} target="_blank" rel="noopener noreferrer"
                className="rounded-lg bg-gold px-4 py-2.5 text-sm font-bold text-ink transition hover:bg-gold-dim">
                Open the live app ↗
              </a>
              <button type="button" onClick={() => setDemo((v) => !v)} aria-expanded={demo}
                className="rounded-lg border border-edge px-4 py-2.5 text-sm font-semibold text-zinc-200 transition hover:border-gold/60 hover:text-gold lg:hidden">
                {demo ? "Hide demo" : "Try it here"}
              </button>
            </div>
            <p className="mt-3 text-xs text-zinc-500">Demo uses clearly labelled sample businesses.</p>
          </div>

          {/* Live demo in a phone frame — always on large screens, on demand on phones (it's a full app). */}
          <div className={`${demo ? "flex" : "hidden"} items-center justify-center border-t border-edge bg-ink/60 p-6 lg:flex lg:border-l lg:border-t-0`}>
            <div className="relative w-[300px] rounded-[2.2rem] border-[10px] border-zinc-800 bg-black shadow-2xl shadow-black/60">
              <div className="absolute left-1/2 top-1.5 z-10 h-4 w-20 -translate-x-1/2 rounded-full bg-zinc-800" aria-hidden="true" />
              <iframe title="Ultimate Connect live demo" src={UC_URL} loading="lazy"
                className="h-[600px] w-full rounded-[1.6rem] bg-black" allow="geolocation" />
            </div>
          </div>
        </div>
      </article>

      <article className="overflow-hidden rounded-2xl border border-gold/40 bg-panel">
        <div className="grid gap-0 lg:grid-cols-[1.1fr_1fr]">
          <div className="p-6 sm:p-8">
            <span className="rounded-full bg-gold/15 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-gold">
              Featured · Web Platform & Live Event
            </span>
            <h3 className="mt-3 text-2xl font-extrabold text-white">{BACF.title}</h3>
            <p className="text-sm text-zinc-400">{BACF.client} · {BACF.period}</p>
            <p className="mt-5 leading-relaxed text-zinc-300">
              The farmer portal and conference tools for BACF's 2nd International Conference on Sweet Sorghum & Sugarcane:
              registration and payments, bulk SMS and email, invoices, staff roles, a check-in page with cash at the door,
              and the live Microsoft Teams stream.
            </p>
            <dl className="mt-5 grid grid-cols-2 gap-3">
              {BACF.stats.slice(0, 4).map((s) => (
                <div key={s.label} className="rounded-xl border border-edge bg-ink p-3">
                  <dd className="text-xl font-extrabold text-gold">{s.value}</dd>
                  <dt className="text-xs text-zinc-400">{s.label}</dt>
                </div>
              ))}
            </dl>
            <div className="mt-5 flex flex-wrap gap-2">
              {BACF.stack.slice(0, 7).map((s) => <span key={s} className="rounded-md border border-edge bg-ink px-2 py-0.5 text-xs text-zinc-400">{s}</span>)}
            </div>
            <a href="/work/bacf" className="mt-6 inline-block rounded-lg bg-gold px-4 py-2.5 text-sm font-bold text-ink transition hover:bg-gold-dim">
              Read the case study →
            </a>
          </div>
          <a href="/work/bacf" className="block border-t border-edge bg-ink/60 lg:border-l lg:border-t-0" aria-label="Open the BACF case study">
            <img src="/portfolio/bacf/website-home.jpg" alt="bacf.africa conference section" loading="lazy"
              className="h-full max-h-[520px] w-full object-cover object-top" />
          </a>
        </div>
      </article>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {others.map((p) => (
          <article key={p.name} className="flex flex-col rounded-2xl border border-edge bg-panel p-6 transition hover:-translate-y-1 hover:border-gold/60">
            <h3 className="text-lg font-bold text-white">{p.name}</h3>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-zinc-400">{p.blurb}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {p.skills.slice(0, 5).map((s) => <span key={s} className="rounded-md border border-edge bg-ink px-2 py-0.5 text-xs text-zinc-400">{s}</span>)}
            </div>
            {p.link && p.link.href !== "/" && (
              <a href={p.link.href} target="_blank" rel="noopener noreferrer" className="mt-4 text-sm font-semibold text-gold hover:underline">{p.link.label} →</a>
            )}
          </article>
        ))}
      </div>

      <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-edge bg-panel/70 p-6 sm:flex-row sm:items-center">
        <div>
          <p className="font-bold text-white">Ndikho Master Ndzima — Founder & Director</p>
          <p className="text-sm text-zinc-400">Full-Stack Software & Web Developer · Brakpan, Gauteng</p>
        </div>
        <a href="/cv" className="rounded-lg border border-gold/60 px-4 py-2.5 text-sm font-semibold text-gold transition hover:bg-gold hover:text-ink">
          View full CV →
        </a>
      </div>
    </div>
  );
}

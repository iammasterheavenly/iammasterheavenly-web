import { useState } from "react";
import { PROJECTS } from "../data/cv.js";
import { BACF } from "../data/bacf.js";
import { EAFRICA } from "../data/eafrica.js";
import { FXA } from "../data/fxassist.js";
import { whatsappLink } from "../lib/company.js";

// "Questions about this app?" — goes straight to Master's WhatsApp.
const AskOnWhatsApp = ({ app }) => (
  <a href={whatsappLink(`Hi Master, I have a question about ${app}.`)} target="_blank" rel="noopener noreferrer"
    className="rounded-lg border border-emerald-500/50 bg-emerald-500/10 px-4 py-2.5 text-sm font-semibold text-emerald-300 transition hover:bg-emerald-500/20">
    Questions? WhatsApp Master
  </a>
);

const UC_URL = "https://iammasterheavenly.github.io/ultimate-connect-web/";
// Android APK hosted as a GitHub release asset; "latest" always points at the newest release.
const UC_APK_URL = "https://github.com/iammasterheavenly/ultimate-connect-web/releases/latest/download/UltimateConnect.apk";

const UC_FEATURES = [
  "Location-based discovery with an interactive map and category pins",
  "Business profiles with Call, WhatsApp, Directions and Enquiry",
  "Business-owner dashboard: profile views, enquiries and location taps",
  "Admin dashboard with listing approvals and review moderation",
  "Role-based security on a Supabase (PostgreSQL) backend",
  "Installable web app, plus an Android build",
];
const UC_STACK = ["React Native (Expo)", "Expo Router", "Supabase / PostgreSQL", "Leaflet / OpenStreetMap", "Android & Web"];

const SPAZA_URL = "/tracesa/";
const SPAZA_VERIFY = "/tracesa/verify";
const SPAZA_GUIDE = "/portfolio/tracesa-user-guide.pdf";
const SPAZA_MANUAL = "/portfolio/tracesa-quick-start-manual.pdf";
const SPAZA_LEGAL = "/portfolio/tracesa-legal-and-ip-notices.pdf";
const SPAZA_DEMO = [
  { role: "Owner", note: "sees everything", phone: "082 000 0001", pin: "1234" },
  { role: "Cashier", note: "sells, counts blind", phone: "082 000 0002", pin: "4321" },
];

const SPAZA_FEATURES = [
  "National traceability: Register, Scan, Record, Verify, Monitor",
  "Public product check: origin, batch expiry and safety recalls",
  "Recalls reach every shop holding the batch, with a one-tap shelf pull",
  "Expiry traffic light (FEFO) and a tamper-evident inspection log",
  "Field packing crews with a completion certificate",
  "Works with no signal: sells and counts save on the phone, then sync",
  "Scan barcodes to count, sell and add deliveries (cases become singles)",
  "New item? Scan it and add the product on the spot",
  "Credit book (“book”) with WhatsApp payment reminders",
  "Stock transfers between sister shops, with shortages tracked",
  "Owner dashboard: profit, missing stock and what to order",
];
const SPAZA_STACK = ["React Native (Expo)", "SQLite (offline)", "Python FastAPI", "MySQL / TiDB", "Android & Web"];
const SPAZA_TILES = [
  ["Sell", "Till & pay later", "#C2410C"],
  ["Add stock", "Scan deliveries in", "#B45309"],
  ["Count stock", "Scan & count", "#0B6E4F"],
  ["Credit book", "Who owes", "#1FA855"],
  ["Transfers", "Send & receive", "#0E7490"],
  ["Other shops", "Stock at sister shops", "#0B4F8A"],
];

/** Portfolio — Ultimate Connect as the featured project, then the other key projects from the CV. */
export default function Portfolio() {
  const [demo, setDemo] = useState(false);
  const others = PROJECTS.filter(
    (p) => !p.name.startsWith("Ultimate Connect") && !p.name.startsWith("BACF") && !p.name.startsWith("E-Africa") && !p.name.startsWith("Spaza Stock") && !p.name.startsWith("FX Trading Assistant"),
  );

  return (
    <div className="space-y-6">
      <article id="ultimate-connect-details" className="scroll-mt-28 overflow-hidden rounded-2xl border border-gold/40 bg-panel">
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
                <p className="text-sm text-zinc-400">Discover. Connect. Thrive. — developed by iammasterheavenly for K2026924549 (SOUTH AFRICA)</p>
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
              <a href={UC_APK_URL} download
                className="rounded-lg border border-gold/60 px-4 py-2.5 text-sm font-semibold text-gold transition hover:bg-gold hover:text-ink">
                Download for Android ↓
              </a>
              <button type="button" onClick={() => setDemo((v) => !v)} aria-expanded={demo}
                className="rounded-lg border border-edge px-4 py-2.5 text-sm font-semibold text-zinc-200 transition hover:border-gold/60 hover:text-gold lg:hidden">
                {demo ? "Hide demo" : "Try it here"}
              </button>
              <AskOnWhatsApp app="Ultimate Connect" />
            </div>
            <p className="mt-3 text-xs text-zinc-500">
              Demo uses clearly labelled sample businesses. Android app: 105 MB APK — open it on your phone and allow installs from this source when asked.
            </p>
            <p className="mt-2 text-xs text-zinc-500">
              © {new Date().getFullYear()} K2026924549 (SOUTH AFRICA), Enterprise No. 2026/924549/07 — owner of the Ultimate Connect
              concept, name, logo, design and software. Developed by iammasterheavenly (Pty) Ltd and shown here with permission.
              All rights reserved; no copying or reuse without written permission.
            </p>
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
            <p className="mt-1 text-sm text-zinc-400">
              Built during my internship at{" "}
              <a href={BACF.employerHref} target="_blank" rel="noopener noreferrer" className="text-gold hover:underline">{BACF.employer}</a>
              {" "}— an E-Africa Telecoms client project, not an iammasterheavenly project.
            </p>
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

      <article className="overflow-hidden rounded-2xl border border-gold/40 bg-panel">
        <div className="grid gap-0 lg:grid-cols-[1.1fr_1fr]">
          <div className="p-6 sm:p-8">
            <span className="rounded-full bg-gold/15 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-gold">
              Featured · Internal CRM & Invoicing
            </span>
            <h3 className="mt-3 text-2xl font-extrabold text-white">{EAFRICA.title}</h3>
            <p className="text-sm text-zinc-400">{EAFRICA.client} · {EAFRICA.period}</p>
            <p className="mt-1 text-sm text-zinc-400">
              Built during my internship at{" "}
              <a href={EAFRICA.employerHref} target="_blank" rel="noopener noreferrer" className="text-gold hover:underline">{EAFRICA.employer}</a>
              {" "}— an E-Africa Telecoms internal project, not an iammasterheavenly project.
            </p>
            <p className="mt-5 leading-relaxed text-zinc-300">
              The company's own workspace: attendance, reports and documents for every staff member, plus clients, a work
              board for installs and tickets, quotes, tax invoices and recurring billing, with department isolation,
              two-step sign-in and an audit log that can't be changed.
            </p>
            <dl className="mt-5 grid grid-cols-2 gap-3">
              {EAFRICA.stats.slice(0, 4).map((s) => (
                <div key={s.label} className="rounded-xl border border-edge bg-ink p-3">
                  <dd className="text-xl font-extrabold text-gold">{s.value}</dd>
                  <dt className="text-xs text-zinc-400">{s.label}</dt>
                </div>
              ))}
            </dl>
            <div className="mt-5 flex flex-wrap gap-2">
              {EAFRICA.stack.slice(0, 7).map((s) => <span key={s} className="rounded-md border border-edge bg-ink px-2 py-0.5 text-xs text-zinc-400">{s}</span>)}
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href="/work/eafrica-crm" className="rounded-lg bg-gold px-4 py-2.5 text-sm font-bold text-ink transition hover:bg-gold-dim">
                Read the case study →
              </a>
              <a href={EAFRICA.demoUrl} target="_blank" rel="noopener noreferrer"
                className="rounded-lg border border-gold/60 px-4 py-2.5 text-sm font-semibold text-gold transition hover:bg-gold hover:text-ink">
                Live demo ↗
              </a>
            </div>
          </div>
          <a href="/work/eafrica-crm" className="block border-t border-edge bg-ink/60 lg:border-l lg:border-t-0" aria-label="Open the E-Africa CRM case study">
            <img src="/portfolio/eafrica/work-board.jpg" alt="E-Africa CRM work board" loading="lazy"
              className="h-full max-h-[520px] w-full object-cover object-left-top" />
          </a>
        </div>
      </article>

      <article className="overflow-hidden rounded-2xl border border-gold/40 bg-panel">
        <div className="grid gap-0 lg:grid-cols-[1.1fr_1fr]">
          <div className="p-6 sm:p-8">
            <span className="rounded-full bg-gold/15 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-gold">
              Featured · Trading Software
            </span>
            <h3 className="mt-3 text-2xl font-extrabold text-white">{FXA.title}</h3>
            <p className="text-sm text-zinc-400">{FXA.client} · {FXA.period}</p>
            <p className="mt-5 leading-relaxed text-zinc-300">
              A Demo and a Real MetaTrader 5 account run side by side. Three strategies scan every candle close, a risk gate
              and drawdown limits check every setup, and I approve or skip from my phone. A read-only AI auditor learns from
              wins, losses and blocked setups and proposes small, bounded improvements.
            </p>
            <dl className="mt-5 grid grid-cols-2 gap-3">
              {FXA.stats.slice(0, 4).map((s) => (
                <div key={s.label} className="rounded-xl border border-edge bg-ink p-3">
                  <dd className="text-xl font-extrabold text-gold">{s.value}</dd>
                  <dt className="text-xs text-zinc-400">{s.label}</dt>
                </div>
              ))}
            </dl>
            <div className="mt-5 flex flex-wrap gap-2">
              {FXA.stack.slice(0, 7).map((s) => <span key={s} className="rounded-md border border-edge bg-ink px-2 py-0.5 text-xs text-zinc-400">{s}</span>)}
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href={FXA.demoUrl} className="rounded-lg bg-gold px-4 py-2.5 text-sm font-bold text-ink transition hover:bg-gold-dim">
                Try the live demo →
              </a>
              <a href="/work/fx-assistant" className="rounded-lg border border-gold/60 px-4 py-2.5 text-sm font-semibold text-gold transition hover:bg-gold hover:text-ink">
                Case study
              </a>
              <a href={FXA.tutorialUrl} download="FX-Assistant-Tutorial.pdf"
                className="rounded-lg border border-gold/60 px-4 py-2.5 text-sm font-semibold text-gold transition hover:bg-gold hover:text-ink">
                User tutorial (PDF) ↓
              </a>
              <AskOnWhatsApp app="the FX Trading Assistant" />
            </div>
          </div>
          <a href="/work/fx-assistant" className="block border-t border-edge bg-ink/60 lg:border-l lg:border-t-0" aria-label="Open the FX Trading Assistant case study">
            <img src="/portfolio/fx-assistant/dashboard.jpg" alt="FX Trading Assistant dashboard" loading="lazy"
              className="h-full max-h-[520px] w-full object-cover object-left-top" />
          </a>
        </div>
      </article>

      <article id="tracesa-details" className="scroll-mt-28 overflow-hidden rounded-2xl border border-gold/40 bg-panel">
        <div className="grid gap-0 lg:grid-cols-[1.1fr_1fr]">
          <div className="p-6 sm:p-8">
            <div className="flex items-center gap-4">
              <img src="/portfolio/spaza-stock-icon.svg" alt="TraceSA logo" width="72" height="72"
                className="h-18 w-18 rounded-2xl" loading="lazy" />
              <div>
                <span className="rounded-full bg-gold/15 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-gold">
                  Featured · National Goods Traceability
                </span>
                <h3 className="mt-2 text-2xl font-extrabold text-white">TraceSA</h3>
                <p className="text-sm text-zinc-400">Register · Scan · Record · Verify · Monitor (formerly Spaza Stock)</p>
              </div>
            </div>
            <p className="mt-5 leading-relaxed text-zinc-300">
              Government- and customs-ready goods traceability for South Africa, from manufacturer and importer to the
              spaza shelf and the shopper. It grew out of an offline-first stock, till and multi-shop app for spaza shops:
              everything still works on an ordinary phone without signal, and now every batch can be verified, recalled
              and tracked, with regulators seeing only anonymised totals (POPIA).
            </p>
            <ul className="mt-5 grid gap-2 text-sm text-zinc-300 sm:grid-cols-2">
              {SPAZA_FEATURES.map((f) => (
                <li key={f} className="flex gap-2"><span className="mt-0.5 text-gold" aria-hidden="true">✓</span>{f}</li>
              ))}
            </ul>
            <div className="mt-5 flex flex-wrap gap-2">
              {SPAZA_STACK.map((s) => <span key={s} className="rounded-md border border-edge bg-ink px-2 py-0.5 text-xs text-zinc-400">{s}</span>)}
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href={SPAZA_URL} target="_blank" rel="noopener"
                className="rounded-lg bg-gold px-4 py-2.5 text-sm font-bold text-ink transition hover:bg-gold-dim">
                Open the live app ↗
              </a>
              <a href={SPAZA_VERIFY} target="_blank" rel="noopener"
                className="rounded-lg border border-gold/60 px-4 py-2.5 text-sm font-semibold text-gold transition hover:bg-gold hover:text-ink">
                Verify a product (no login) ↗
              </a>
              <a href={SPAZA_GUIDE} download="TraceSA-User-Guide.pdf"
                className="rounded-lg border border-gold/60 px-4 py-2.5 text-sm font-semibold text-gold transition hover:bg-gold hover:text-ink">
                Download the picture guide (PDF) ↓
              </a>
              <a href={SPAZA_MANUAL} download="TraceSA-Quick-Start-Manual.pdf"
                className="rounded-lg border border-gold/60 px-4 py-2.5 text-sm font-semibold text-gold transition hover:bg-gold hover:text-ink">
                Shopkeeper quick-start manual (PDF) ↓
              </a>
              <a href={SPAZA_LEGAL} target="_blank" rel="noopener"
                className="rounded-lg border border-edge px-4 py-2.5 text-sm font-semibold text-zinc-300 transition hover:border-gold hover:text-gold">
                Licence, IP &amp; POPIA notices (PDF)
              </a>
              <AskOnWhatsApp app="TraceSA" />
            </div>
            <div className="mt-5 rounded-xl border border-gold/40 bg-ink p-4">
              <p className="text-sm font-bold text-white">Demo login: try it without signing up</p>
              <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                {SPAZA_DEMO.map((d) => (
                  <div key={d.role} className="rounded-lg border border-edge bg-panel px-3 py-2">
                    <dt className="text-xs text-zinc-400">{d.role} · {d.note}</dt>
                    <dd className="font-mono font-semibold text-gold">{d.phone} <span className="text-zinc-500">PIN</span> {d.pin}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-3 text-xs leading-relaxed text-zinc-400">
                On the login screen, tap <span className="text-zinc-200">Use</span> next to a demo login. Please leave your thoughts
                with <span className="text-zinc-200">Send feedback</span> (on the login and home screens). Shared demo data, and the
                free server sleeps when idle, so the first sign-in can take a minute.
              </p>
            </div>
            <p className="mt-4 text-xs text-zinc-500">
              TraceSA (formerly Spaza Stock) was created by iammasterheavenly. © {new Date().getFullYear()} iammasterheavenly (Pty) Ltd
              (Enterprise No. 2026/716018/07). All rights reserved. The app, its design, name, logo and guide may not be
              copied or reproduced without written permission.
            </p>
          </div>

          {/* A drawn preview of the home screen (the real app needs its own tab for its offline database). */}
          <a href={SPAZA_URL} target="_blank" rel="noopener" aria-label="Open TraceSA"
            className="flex items-center justify-center border-t border-edge bg-ink/60 p-6 lg:border-l lg:border-t-0">
            <div className="relative w-[300px] rounded-[2.2rem] border-[10px] border-zinc-800 bg-[#F4F6F5] shadow-2xl shadow-black/60">
              <div className="absolute left-1/2 top-1.5 z-10 h-4 w-20 -translate-x-1/2 rounded-full bg-zinc-800" aria-hidden="true" />
              <div className="rounded-t-[1.6rem] bg-[#0B6E4F] px-4 pb-3 pt-7 text-white">
                <div className="flex items-center justify-between">
                  <span className="text-base font-extrabold">TraceSA</span>
                  <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-[#0B6E4F]">● Synced</span>
                </div>
              </div>
              <div className="space-y-3 p-3">
                <div className="rounded-xl bg-[#0F1A15] p-3 text-white">
                  <p className="text-sm font-extrabold">Dashboard</p>
                  <p className="text-[11px] text-zinc-300">Sales, profit, missing stock, what to order</p>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {SPAZA_TILES.map(([t, sub, c]) => (
                    <div key={t} className="rounded-xl border border-zinc-200 bg-white p-2.5">
                      <span className="mb-1.5 block h-7 w-7 rounded-lg" style={{ backgroundColor: c }} aria-hidden="true" />
                      <p className="text-[13px] font-extrabold text-[#0F1A15]">{t}</p>
                      <p className="text-[10px] leading-tight text-zinc-500">{sub}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </a>
        </div>
      </article>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {others.map((p) => (
          <article key={p.name} className="flex flex-col rounded-2xl border border-edge bg-panel p-6 transition hover:-translate-y-1 hover:border-gold/60">
            <h3 className="text-lg font-bold text-white">{p.name}</h3>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-zinc-400">{p.blurb}</p>
            {p.status && <p className="mt-3 w-fit rounded-full border border-amber-500/40 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">{p.status}</p>}
            <div className="mt-4 flex flex-wrap gap-2">
              {p.skills.slice(0, 5).map((s) => <span key={s} className="rounded-md border border-edge bg-ink px-2 py-0.5 text-xs text-zinc-400">{s}</span>)}
            </div>
            {p.link && p.link.href !== "/" && (
              <a href={p.link.href} target={p.link.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="mt-4 text-sm font-semibold text-gold hover:underline">{p.link.label} →</a>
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

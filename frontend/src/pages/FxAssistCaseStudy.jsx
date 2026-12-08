import { useEffect } from "react";
import { PAGE_META } from "../lib/pageMeta.js";
import { FXA, FXA_AREAS, FXA_SHOTS, FXA_TIMELINE } from "../data/fxassist.js";
import { whatsappLink } from "../lib/company.js";

function Section({ title, kicker, children }) {
  return (
    <section className="border-t border-edge/60 py-12">
      {kicker && <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold">{kicker}</p>}
      <h2 className="mt-2 text-2xl font-extrabold text-white sm:text-3xl">{title}</h2>
      <div className="mt-6">{children}</div>
    </section>
  );
}

/** Case study — /work/fx-assistant */
export default function FxAssistCaseStudy() {
  useEffect(() => {
    document.title = PAGE_META["/work/fx-assistant"].title;
    window.scrollTo(0, 0);
  }, []);

  const wide = FXA_SHOTS.filter((s) => !s.phone);
  const tall = FXA_SHOTS.filter((s) => s.phone);

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
      <a href="/#portfolio" className="mt-6 inline-block text-sm text-zinc-400 transition hover:text-gold">← Back to portfolio</a>

      <header className="py-10">
        <span className="rounded-full bg-gold/15 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-gold">
          Case study · Trading software
        </span>
        <h1 className="mt-4 text-3xl font-extrabold leading-tight text-white sm:text-5xl">{FXA.title}</h1>
        <p className="mt-3 text-zinc-400">
          {FXA.client} · {FXA.role} · {FXA.period}
        </p>
        <p className="mt-6 max-w-3xl leading-relaxed text-zinc-300">{FXA.summary}</p>

        <dl className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {FXA.stats.map((s) => (
            <div key={s.label} className="rounded-2xl border border-edge bg-panel p-4">
              <dt className="sr-only">{s.label}</dt>
              <dd className="text-3xl font-extrabold text-gold">{s.value}</dd>
              <dd className="mt-1 text-sm text-zinc-400">{s.label}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-6 flex flex-wrap gap-2">
          {FXA.stack.map((s) => (
            <span key={s} className="rounded-md border border-edge bg-ink px-2 py-0.5 text-xs text-zinc-400">{s}</span>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <a href={FXA.demoUrl} className="rounded-lg bg-gold px-4 py-2.5 text-sm font-bold text-ink transition hover:bg-gold-dim">
            Try the live demo →</a>
          <a href={whatsappLink("Hi Master, I'd like a walkthrough of the FX Trading Assistant.")} target="_blank" rel="noopener noreferrer"
            className="rounded-lg border border-gold/60 px-4 py-2.5 text-sm font-semibold text-gold transition hover:bg-gold hover:text-ink">Book a walkthrough</a>
          <a href={FXA.tutorialUrl} download="FX-Assistant-Tutorial.pdf"
            className="rounded-lg border border-gold/60 px-4 py-2.5 text-sm font-semibold text-gold transition hover:bg-gold hover:text-ink">Download the tutorial (PDF) ↓</a>
          <a href={FXA.showcaseUrl} target="_blank" rel="noopener noreferrer"
            className="rounded-lg border border-gold/60 px-4 py-2.5 text-sm font-semibold text-gold transition hover:bg-gold hover:text-ink">GitHub showcase ↗</a>
          <a href="/#trading" className="rounded-lg border border-edge px-4 py-2.5 text-sm font-semibold text-zinc-300 transition hover:border-gold hover:text-gold">Trading robots →</a>
        </div>
        <p className="mt-2 text-xs text-zinc-500">
          The live demo runs entirely in your browser on a simulated market with sample data: approve setups, try the kill switch,
          build a strategy. No sign-up, no real money. Proprietary software owned by iammasterheavenly; the source code is private.
        </p>
      </header>

      <Section kicker="What I built" title="From candle close to your phone, with risk checked first">
        <div className="grid gap-5 md:grid-cols-2">
          {FXA_AREAS.map((a) => (
            <article key={a.title} className="rounded-2xl border border-edge bg-panel p-6">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-gold">{a.tag}</span>
              <h3 className="mt-1 text-lg font-bold text-white">{a.title}</h3>
              <ul className="mt-4 space-y-2 text-sm leading-relaxed text-zinc-300">
                {a.points.map((p) => (
                  <li key={p} className="flex gap-2">
                    <span className="mt-0.5 text-gold" aria-hidden="true">✓</span>
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </Section>

      <Section kicker="Screens" title="A look at the app">
        <div className="grid gap-5 md:grid-cols-2">
          {wide.map((s) => (
            <figure key={s.src} className="overflow-hidden rounded-2xl border border-edge bg-panel">
              <img src={s.src} alt={s.alt} loading="lazy" className="w-full bg-ink" />
              <figcaption className="p-3 text-xs text-zinc-400">{s.caption}</figcaption>
            </figure>
          ))}
        </div>
        <div className="mt-5 grid grid-cols-2 gap-5 lg:grid-cols-4">
          {tall.map((s) => (
            <figure key={s.src} className="flex flex-col overflow-hidden rounded-2xl border border-edge bg-panel">
              <div className="flex flex-1 items-start justify-center bg-ink">
                <img src={s.src} alt={s.alt} loading="lazy" className="max-h-[420px] w-full object-contain object-top" />
              </div>
              <figcaption className="p-3 text-xs text-zinc-400">{s.caption}</figcaption>
            </figure>
          ))}
        </div>
        <p className="mt-4 text-xs text-zinc-500">
          Screens come from a local copy running on a simulated paper market with sample trades. They are not real
          trading results.
        </p>
        <a href={FXA.tutorialUrl} target="_blank" rel="noopener noreferrer"
          className="mt-6 flex items-center justify-between gap-4 rounded-2xl border border-gold/40 bg-panel p-5 transition hover:border-gold">
          <span>
            <span className="block font-bold text-white">FX Assistant user tutorial · 26-page illustrated PDF</span>
            <span className="text-sm text-zinc-400">Signing in, phone alerts, approving setups, the kill switch, strategies, the Learning Lab and the owner's admin guide.</span>
          </span>
          <span className="shrink-0 rounded-lg bg-gold px-4 py-2.5 text-sm font-bold text-ink">Open PDF ↗</span>
        </a>
      </Section>

      <Section kicker="How it was built" title="Five phases, December 2026">
        <ol className="relative space-y-5 border-l border-edge pl-6">
          {FXA_TIMELINE.map((t, i) => (
            <li key={i} className="relative">
              <span className="absolute -left-[31px] top-1.5 h-3 w-3 rounded-full border-2 border-gold bg-ink" aria-hidden="true" />
              <p className="text-sm font-bold text-gold">{t.when}</p>
              <p className="mt-0.5 text-sm leading-relaxed text-zinc-300">{t.what}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section kicker="How I work" title="Built so a bug can't move money">
        <ul className="grid gap-3 text-sm leading-relaxed text-zinc-300 md:grid-cols-2">
          {[
            "68 automated tests across the engine, the risk rules, the AI auditor and the gateway.",
            "Only the engine can send orders; the AI auditor has a read-only database login and no trading tools.",
            "Every approval, kill-switch press and settings change is written to an audit log.",
            "Manual approval is the default; full auto on a real account needs two separate switches.",
          ].map((p) => (
            <li key={p} className="flex gap-2 rounded-xl border border-edge bg-panel p-4">
              <span className="text-gold" aria-hidden="true">✓</span>
              <span>{p}</span>
            </li>
          ))}
        </ul>
      </Section>

      <p className="mb-6 rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 text-xs leading-relaxed text-amber-200/80">
        <strong className="text-amber-200">Risk notice:</strong> Trading forex, CFDs and other leveraged products carries a
        high risk of losing money. This case study shows software features, not trading performance. The software is a
        tool, not financial advice, and iammasterheavenly does not manage client funds.
      </p>

      <div className="mt-4 flex flex-col items-start justify-between gap-4 rounded-2xl border border-gold/40 bg-panel p-6 sm:flex-row sm:items-center">
        <div>
          <p className="font-bold text-white">Want a trading assistant or robot built around your strategy?</p>
          <p className="text-sm text-zinc-400">Designed and built by Ndikho Master Ndzima for iammasterheavenly (Pty) Ltd.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <a href={whatsappLink("Hi Master, I saw the FX Trading Assistant case study and I'd like something similar.")} target="_blank" rel="noopener noreferrer"
            className="rounded-lg bg-gold px-4 py-2.5 text-sm font-bold text-ink transition hover:bg-gold-dim">WhatsApp Master</a>
          <a href="/cv" className="rounded-lg border border-gold/60 px-4 py-2.5 text-sm font-semibold text-gold transition hover:bg-gold hover:text-ink">View CV →</a>
        </div>
      </div>
    </div>
  );
}

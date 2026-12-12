import { useEffect } from "react";
import { PAGE_META } from "../lib/pageMeta.js";
import { EAFRICA, EAFRICA_AREAS, EAFRICA_SHOTS, EAFRICA_TIMELINE } from "../data/eafrica.js";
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

/** Case study — /work/eafrica-crm */
export default function EafricaCaseStudy() {
  useEffect(() => {
    document.title = PAGE_META["/work/eafrica-crm"].title;
    window.scrollTo(0, 0);
  }, []);

  const wide = EAFRICA_SHOTS.filter((s) => !s.phone);
  const tall = EAFRICA_SHOTS.filter((s) => s.phone);

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
      <a href="/#portfolio" className="mt-6 inline-block text-sm text-zinc-400 transition hover:text-gold">← Back to portfolio</a>

      <header className="py-10">
        <span className="rounded-full bg-gold/15 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-gold">
          Case study · Internal CRM & invoicing
        </span>
        <h1 className="mt-4 text-3xl font-extrabold leading-tight text-white sm:text-5xl">{EAFRICA.title}</h1>
        <p className="mt-3 text-zinc-400">
          {EAFRICA.client} · {EAFRICA.role} · {EAFRICA.period}
        </p>
        <p className="mt-6 max-w-3xl leading-relaxed text-zinc-300">{EAFRICA.summary}</p>

        <dl className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {EAFRICA.stats.map((s) => (
            <div key={s.label} className="rounded-2xl border border-edge bg-panel p-4">
              <dt className="sr-only">{s.label}</dt>
              <dd className="text-3xl font-extrabold text-gold">{s.value}</dd>
              <dd className="mt-1 text-sm text-zinc-400">{s.label}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-6 flex flex-wrap gap-2">
          {EAFRICA.stack.map((s) => (
            <span key={s} className="rounded-md border border-edge bg-ink px-2 py-0.5 text-xs text-zinc-400">{s}</span>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <a href={EAFRICA.demoUrl} target="_blank" rel="noopener noreferrer"
            className="rounded-lg bg-gold px-4 py-2.5 text-sm font-bold text-ink transition hover:bg-gold-dim">Open the live demo ↗</a>
          <a href={whatsappLink("Hi Master, I'd like a demo login for the E-Africa CRM case study.")} target="_blank" rel="noopener noreferrer"
            className="rounded-lg border border-gold/60 px-4 py-2.5 text-sm font-semibold text-gold transition hover:bg-gold hover:text-ink">Ask for a demo login</a>
        </div>
        <p className="mt-2 text-xs text-zinc-500">The demo is a separate copy with made-up staff, clients and invoices. It may take a moment to wake up.</p>
      </header>

      <Section kicker="What I built" title="One place for the company's daily work">
        <div className="grid gap-5 md:grid-cols-2">
          {EAFRICA_AREAS.map((a) => (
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

      <Section kicker="Screens" title="A look at the system">
        <div className="grid gap-5 md:grid-cols-2">
          {wide.map((s) => (
            <figure key={s.src} className="overflow-hidden rounded-2xl border border-edge bg-panel">
              <img src={s.src} alt={s.alt} loading="lazy" className="w-full bg-white" />
              <figcaption className="p-3 text-xs text-zinc-400">{s.caption}</figcaption>
            </figure>
          ))}
        </div>
        <div className="mt-5 grid grid-cols-2 gap-5 lg:grid-cols-4">
          {tall.map((s) => (
            <figure key={s.src} className="flex flex-col overflow-hidden rounded-2xl border border-edge bg-panel">
              <div className="flex flex-1 items-start justify-center bg-white">
                <img src={s.src} alt={s.alt} loading="lazy" className="max-h-[420px] w-full object-contain object-top" />
              </div>
              <figcaption className="p-3 text-xs text-zinc-400">{s.caption}</figcaption>
            </figure>
          ))}
        </div>
        <p className="mt-4 text-xs text-zinc-500">
          Screens come from the demo copy with made-up data, so no real staff, client or financial details are shown.
        </p>
      </Section>

      <Section kicker="Timeline" title="December 2026">
        <ol className="relative space-y-5 border-l border-edge pl-6">
          {EAFRICA_TIMELINE.map((t, i) => (
            <li key={i} className="relative">
              <span className="absolute -left-[31px] top-1.5 h-3 w-3 rounded-full border-2 border-gold bg-ink" aria-hidden="true" />
              <p className="text-sm font-bold text-gold">{t.when}</p>
              <p className="mt-0.5 text-sm leading-relaxed text-zinc-300">{t.what}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section kicker="How I work" title="Built to be trusted with company data">
        <ul className="grid gap-3 text-sm leading-relaxed text-zinc-300 md:grid-cols-2">
          {[
            "Automated tests on a real PostgreSQL database for every phase (117 passing).",
            "Company-owned accounts and free hosting, with step-by-step deployment notes.",
            "Personal information kept out of reports, exports and screenshots (POPIA).",
            "A 27-page illustrated user manual so every staff member can use it from day one.",
          ].map((p) => (
            <li key={p} className="flex gap-2 rounded-xl border border-edge bg-panel p-4">
              <span className="text-gold" aria-hidden="true">✓</span>
              <span>{p}</span>
            </li>
          ))}
        </ul>
      </Section>

      <div className="mt-4 flex flex-col items-start justify-between gap-4 rounded-2xl border border-gold/40 bg-panel p-6 sm:flex-row sm:items-center">
        <div>
          <p className="font-bold text-white">Need a CRM, staff portal or invoicing system like this?</p>
          <p className="text-sm text-zinc-400">
            Built by Ndikho Master Ndzima as a developer intern at{" "}
            <a href={EAFRICA.employerHref} target="_blank" rel="noopener noreferrer" className="text-gold hover:underline">{EAFRICA.employer}</a>
            {" "}— an E-Africa Telecoms internal project, not an iammasterheavenly project.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <a href={whatsappLink("Hi Master, I saw the E-Africa CRM case study and I'd like something similar.")} target="_blank" rel="noopener noreferrer"
            className="rounded-lg bg-gold px-4 py-2.5 text-sm font-bold text-ink transition hover:bg-gold-dim">WhatsApp Master</a>
          <a href="/cv" className="rounded-lg border border-gold/60 px-4 py-2.5 text-sm font-semibold text-gold transition hover:bg-gold hover:text-ink">View CV →</a>
        </div>
      </div>
    </div>
  );
}

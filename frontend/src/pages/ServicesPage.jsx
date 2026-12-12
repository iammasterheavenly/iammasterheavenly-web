import { useEffect, useState } from "react";
import EnquiryForm from "../components/EnquiryForm.jsx";
import { SERVICES, STEPS, priceLabel } from "../data/services.js";
import { COMPANY, WHATSAPP_DISPLAY, whatsappLink } from "../lib/company.js";

// /services — what iammasterheavenly sells, and the "Get a free mock-up" enquiry form.
export default function ServicesPage() {
  const [chosen, setChosen] = useState(null);

  useEffect(() => {
    const prev = document.title;
    document.title = "Websites, apps & AI assistants for SA businesses | iammasterheavenly";
    // The page renders after load, so jump to /services#enquire ourselves.
    if (window.location.hash) document.querySelector(window.location.hash)?.scrollIntoView();
    return () => { document.title = prev; };
  }, []);

  const pick = (id) => {
    setChosen(id);
    document.getElementById("enquire")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      <section className="border-b border-edge/60 py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <p className="text-sm font-semibold uppercase tracking-widest text-gold">Services · Johannesburg & online</p>
          <h1 className="mt-3 max-w-3xl text-4xl font-extrabold leading-tight text-white sm:text-5xl">
            Websites, apps and AI assistants for South African businesses
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-zinc-400">
            {COMPANY.name} builds fast, affordable websites and systems for small businesses, shops, NGOs and churches.
            See a free mock-up of yours before you pay anything.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#enquire" className="rounded-lg bg-gold px-5 py-3 font-semibold text-ink transition hover:bg-gold-dim">
              Get a free mock-up
            </a>
            <a href={whatsappLink("Hi Master, I'd like a website or app for my business.")} target="_blank" rel="noopener noreferrer"
              className="rounded-lg border border-emerald-500/50 bg-emerald-500/10 px-5 py-3 font-semibold text-emerald-300 transition hover:bg-emerald-500/20">
              WhatsApp {WHATSAPP_DISPLAY}
            </a>
          </div>
        </div>
      </section>

      <section className="py-16" aria-labelledby="packages">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 id="packages" className="text-3xl font-bold text-white sm:text-4xl">What we build</h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((s) => (
              <article key={s.id} className="flex flex-col rounded-2xl border border-edge bg-panel p-6">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-lg font-bold text-white">{s.title}</h3>
                  <span className="shrink-0 rounded-full bg-gold/15 px-2.5 py-1 text-xs font-semibold text-gold">{priceLabel(s.price)}</span>
                </div>
                <p className="mt-1 text-sm text-zinc-500">{s.for}</p>
                <ul className="mt-4 flex-1 space-y-2 text-sm text-zinc-300">
                  {s.points.map((p) => (
                    <li key={p} className="flex gap-2"><span className="text-gold" aria-hidden="true">✓</span><span>{p}</span></li>
                  ))}
                </ul>
                <div className="mt-5 flex flex-wrap gap-3 text-sm">
                  <button type="button" onClick={() => pick(s.id)}
                    className="rounded-lg bg-gold px-4 py-2 font-semibold text-ink transition hover:bg-gold-dim">
                    Ask about this
                  </button>
                  {s.demo && (
                    <a href={s.demo.href} className="rounded-lg border border-edge px-4 py-2 text-zinc-300 transition hover:border-gold/60 hover:text-gold">
                      {s.demo.label}
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-edge/60 py-16" aria-labelledby="how">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 id="how" className="text-3xl font-bold text-white sm:text-4xl">How it works</h2>
          <ol className="mt-8 grid gap-5 sm:grid-cols-3">
            {STEPS.map(([title, text], i) => (
              <li key={title} className="rounded-2xl border border-edge bg-panel p-6">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-gold font-bold text-ink">{i + 1}</span>
                <h3 className="mt-4 font-bold text-white">{title}</h3>
                <p className="mt-2 text-sm text-zinc-400">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="enquire" className="scroll-mt-20 border-t border-edge/60 py-16" aria-labelledby="enquire-title">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <h2 id="enquire-title" className="text-3xl font-bold text-white sm:text-4xl">Get a free mock-up</h2>
          <p className="mt-3 text-zinc-400">Tell us about your business and we'll show you what your site or app could look like.</p>
          <div className="mt-8">
            <EnquiryForm defaultService={chosen} />
          </div>
        </div>
      </section>
    </>
  );
}

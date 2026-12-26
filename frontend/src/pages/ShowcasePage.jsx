import { useEffect } from "react";
import CaseStudies from "../components/CaseStudies.jsx";
import Portfolio from "../components/Portfolio.jsx";
import Showcase from "../components/Showcase.jsx";
import { COMPANY } from "../lib/company.js";

export default function ShowcasePage() {
  // The page is drawn after the browser has already looked for the #anchor, so go to it once it exists.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView();
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
      <h1 className="max-w-3xl text-4xl font-black leading-[1.08] text-white sm:text-5xl">
        Working software you can <span className="text-gold">open and try</span>
      </h1>
      <p className="mt-5 max-w-2xl text-lg leading-relaxed text-zinc-300">
        Every screen here comes from a real product. Four of the five have a live app or demo you can use right now, and each
        one says who it was built for.
      </p>
      <div className="mt-10"><Showcase filters /></div>

      <section className="mt-20">
        <h2 className="text-3xl font-bold text-white sm:text-4xl">The problems behind them</h2>
        <div className="mt-8"><CaseStudies /></div>
      </section>

      <section id="details" className="mt-20 scroll-mt-28">
        <h2 className="text-3xl font-bold text-white sm:text-4xl">Every project in detail</h2>
        <p className="mb-8 mt-3 max-w-2xl text-zinc-400">Features, technology, downloads and demo logins.</p>
        <Portfolio />
      </section>

      <section className="mt-20 rounded-2xl border border-gold/40 bg-panel p-8 sm:p-10">
        <h2 className="text-3xl font-bold text-white">Want something like this for your business?</h2>
        <p className="mt-3 max-w-2xl text-zinc-300">Tell us what you need in four short steps and get a scope and a quote in Rands.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a href="/start-project" className="rounded-lg bg-gold px-6 py-3 font-semibold text-ink">Start Your Project</a>
          <a href={`mailto:${COMPANY.email}`} className="rounded-lg border border-gold/60 px-6 py-3 font-semibold text-gold transition hover:bg-gold hover:text-ink">Email us</a>
        </div>
      </section>
    </div>
  );
}

import FuelCalculator from "../components/FuelCalculator.jsx";
import ToolsSuite from "../components/ToolsSuite.jsx";
import DailyScripture from "../components/DailyScripture.jsx";
import AIAssistants from "../components/AIAssistants.jsx";
import Portfolio from "../components/Portfolio.jsx";
import TradingRobots from "../components/TradingRobots.jsx";
import VirtualAssistant from "../components/VirtualAssistant.jsx";
import HireMe from "../components/HireMe.jsx";
import Pricing from "../components/Pricing.jsx";
import WhatsAppWedge from "../components/WhatsAppWedge.jsx";
import CaseStudies from "../components/CaseStudies.jsx";
import ReferAndEarn from "../components/ReferAndEarn.jsx";
import AngelDescentReveal from "../components/AngelDescentReveal.jsx";
import { COMMISSION, DISCOUNT, discounted, pct, rand } from "../lib/offers.js";
import { COMPANY, WHATSAPP_DISPLAY, whatsappLink } from "../lib/company.js";

// The three commercial revenue drivers the hero and services section sell.
const PILLARS = [
  {
    title: "Custom Web & Mobile Apps",
    blurb: "Business websites, portals, booking systems and Android/iOS apps built in React and React Native — fast, mobile-first and cheap to host.",
    points: [`Websites from ${rand(discounted(2500))}`, `Web apps & MVPs from ${rand(discounted(5500))}`, "Cloudflare hosting"],
  },
  {
    title: "24/7 WhatsApp & Telegram AI Automation",
    blurb: "AI assistants that answer FAQs, capture leads, take orders and book appointments on WhatsApp, Telegram, Messenger and Instagram — while you sleep.",
    points: [`From ${rand(discounted(950))} setup + ${rand(discounted(350))}/mo`, "Your own knowledge base", "Live demo on this page"],
  },
  {
    title: "Business Systems: CRMs & Offline-First Inventory",
    blurb: "CRMs, quoting and invoicing, staff portals and stock systems that keep working through load-shedding and patchy data.",
    points: ["Multi-role, audit-ready", "POPIA-minded security", "PDF & Excel exports"],
  },
];

const PUBLICATIONS = [
  {
    type: "E-Book",
    title: "Rooted for Success",
    blurb: "31 days of scripture and practical steps for building your work and purpose on solid ground.",
    accent: "from-gold/40 to-gold/5",
    icon: "📖",
  },
  {
    type: "E-Book",
    title: "Faith at Work",
    blurb: "Encouragement for entrepreneurs and professionals on diligence, excellence and integrity.",
    accent: "from-violet/40 to-violet/5",
    icon: "✝",
  },
  {
    type: "PDF",
    title: "Daily Strength Scripture Cards",
    blurb: "Printable verse cards on strength, purpose and the goodness of God for your desk or fridge.",
    accent: "from-sky-500/40 to-sky-500/5",
    icon: "🕊",
  },
  {
    type: "PDF",
    title: "Freelancer's Quote & Budget Kit",
    blurb: "Printable templates for quoting, VAT, deposits and monthly budgeting in Rands.",
    accent: "from-emerald-500/40 to-emerald-500/5",
    icon: "🧾",
  },
];

function SectionHeading({ eyebrow, title, children }) {
  return (
    <div className="mb-8">
      <p className="text-sm font-semibold uppercase tracking-widest text-gold">{eyebrow}</p>
      <h2 className="mt-2 text-3xl font-bold text-white sm:text-4xl">{title}</h2>
      {children && <p className="mt-3 max-w-2xl text-zinc-400">{children}</p>}
    </div>
  );
}

export default function Home() {
  return (
    <>
      {/* Hero */}
      <section id="home" className="relative overflow-hidden">
        <div aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(212,175,55,0.10),transparent_60%)]" />
        <AngelDescentReveal />
        <div className="relative mx-auto max-w-6xl px-4 pb-16 pt-16 sm:px-6 sm:pt-24">
          <div className="mb-5 flex flex-wrap items-center gap-2">
            <p className="inline-block rounded-full border border-gold/40 bg-gold/10 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-gold">
              Brakpan · Gauteng · South Africa
            </p>
            <p className="inline-block rounded-full border border-edge bg-ink/60 px-3 py-1 text-xs font-semibold tracking-wider text-zinc-300">
              {COMPANY.name} · Enterprise No. {COMPANY.enterpriseNo}
            </p>
          </div>
          <div className="flex items-start gap-3 sm:gap-6">
            <img src="/brand/hero-mark.svg" alt="" aria-hidden="true" width="524" height="524"
              className="mt-1 h-11 w-11 shrink-0 select-none drop-shadow-[0_6px_18px_rgba(212,175,55,0.25)] sm:h-24 sm:w-24 lg:h-28 lg:w-28" />
            <div className="min-w-0">
              <h1 className="max-w-4xl text-[clamp(1.75rem,6.5vw,3.75rem)] font-black leading-[1.08] text-white">
                Custom software, mobile apps &amp; <span className="text-gold">24/7 WhatsApp AI</span> for South African businesses
              </h1>
              <p className="mt-3 text-xs font-semibold uppercase tracking-[0.3em] text-gold-gloss sm:text-sm">iammasterheavenly — For your heavenly solutions</p>
            </div>
          </div>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-zinc-300">
            We design and build the systems that win you customers and save you hours: <span className="font-semibold text-white">custom web &amp; mobile apps</span>,{" "}
            <span className="font-semibold text-white">WhatsApp &amp; Telegram AI assistants</span> that sell and book around the clock, and{" "}
            <span className="font-semibold text-white">business systems</span> — CRMs and offline-first inventory that survive load-shedding.
            Transparent Rand pricing, rapid delivery, one accountable developer:{" "}
            <a href="/founder" className="font-semibold text-white underline decoration-gold/60 underline-offset-4 hover:text-gold">Master</a>.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="/start-project" className="rounded-lg bg-gold px-6 py-3 font-semibold text-ink shadow-lg shadow-gold/20 transition hover:bg-gold-dim">
              Start Your Project
            </a>
            <a href="#ai" className="rounded-lg border border-gold/60 px-6 py-3 font-semibold text-gold transition hover:bg-gold hover:text-ink">
              Test Live AI Assistant
            </a>
          </div>
          <p className="mt-3 text-sm text-zinc-500">
            Or WhatsApp Master directly:{" "}
            <a href={whatsappLink("Hi Master, I'd like to talk about a project with iammasterheavenly.")} target="_blank" rel="noopener noreferrer" className="text-zinc-300 hover:text-gold">{WHATSAPP_DISPLAY}</a>
          </p>

          <dl className="mt-12 grid max-w-4xl grid-cols-2 gap-6 border-t border-edge pt-6 sm:grid-cols-4">
            {[
              ["Web & Mobile Apps", "React · React Native"],
              ["WhatsApp AI", "24/7 · 4 platforms"],
              ["Business Systems", "CRMs · offline stock"],
              ["Pricing", `From ${rand(discounted(450))}/mo${DISCOUNT > 0 ? ` · ${pct(DISCOUNT)} off` : ""}`],
            ].map(([a, b]) => (
              <div key={a}>
                <dt className="text-base font-bold text-white sm:text-lg">{a}</dt>
                <dd className="text-sm text-zinc-400">{b}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Services */}
      <section id="services" className="scroll-mt-20 border-t border-edge/60 py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeading eyebrow="What we build" title="Three ways we grow your business">
            Built with React, React Native, Python FastAPI and PostgreSQL — no WordPress, fast to load and cheap to run.
          </SectionHeading>
          <div className="grid gap-5 lg:grid-cols-3">
            {PILLARS.map((p) => (
              <article key={p.title} className="flex flex-col rounded-2xl border border-edge bg-panel p-6 transition hover:-translate-y-1 hover:border-gold/60">
                <h3 className="text-xl font-bold text-white">{p.title}</h3>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-zinc-400">{p.blurb}</p>
                <ul className="mt-5 space-y-1.5 text-sm text-zinc-300">
                  {p.points.map((x) => <li key={x} className="flex gap-2"><span className="text-gold" aria-hidden="true">✓</span>{x}</li>)}
                </ul>
                <a href="/start-project" className="mt-6 text-sm font-semibold text-gold hover:underline">Start Your Project →</a>
              </article>
            ))}
          </div>
          <ul className="mt-6 flex flex-wrap gap-3 text-sm">
            <li><a href="/website-design-brakpan" className="rounded-lg border border-edge px-3 py-2 text-zinc-300 transition hover:border-gold hover:text-gold">Website design in Brakpan →</a></li>
            <li><a href="/app-development-ekurhuleni" className="rounded-lg border border-edge px-3 py-2 text-zinc-300 transition hover:border-gold hover:text-gold">App development in Ekurhuleni →</a></li>
            <li><a href="/whatsapp-chatbot-south-africa" className="rounded-lg border border-edge px-3 py-2 text-zinc-300 transition hover:border-gold hover:text-gold">WhatsApp chatbots →</a></li>
            <li><a href="/stock-system-spaza-shops" className="rounded-lg border border-edge px-3 py-2 text-zinc-300 transition hover:border-gold hover:text-gold">Stock system for spaza shops →</a></li>
          </ul>
          <p className="mt-6 text-sm text-zinc-500">
            Also available: <a href="#va" className="text-zinc-300 hover:text-gold">remote virtual assistant support</a> and{" "}
            <a href="#trading" className="text-zinc-300 hover:text-gold">custom trading robots</a>.
          </p>
        </div>
      </section>

      {/* Vertical wedge */}
      <section id="whatsapp-ordering" className="scroll-mt-20 border-t border-edge/60 py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <WhatsAppWedge />
        </div>
      </section>

      {/* Case studies */}
      <section id="case-studies" className="scroll-mt-20 border-t border-edge/60 py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeading eyebrow="Case studies" title="Problems solved, not just pages built">
            Real systems in production. Client names and private data are kept confidential.
          </SectionHeading>
          <CaseStudies />
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="scroll-mt-20 border-t border-edge/60 py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeading eyebrow="Packages & Pricing" title="Transparent starting prices in Rand">
            No surprises: know roughly what you'll spend before we even talk.
          </SectionHeading>
          <Pricing />
        </div>
      </section>

      {/* Referral programme */}
      <section id="refer" className="scroll-mt-20 border-t border-edge/60 py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeading eyebrow="Refer & Earn" title={`Earn ${pct(COMMISSION)} for every paying client you refer`}>
            Know a business that needs a website, app, WhatsApp bot or business system? Send them our way and earn a commission
            once they've paid.
          </SectionHeading>
          <ReferAndEarn />
        </div>
      </section>

      {/* AI assistants */}
      <section id="ai" className="scroll-mt-20 border-t border-edge/60 py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeading eyebrow="Live AI Assistant" title="Test our AI assistant right now">
            The same Python-powered engine we deploy on WhatsApp, Telegram, Messenger and Instagram. It answers questions,
            takes bookings and captures leads around the clock.
          </SectionHeading>
          <AIAssistants />
        </div>
      </section>

      {/* Portfolio */}
      <section id="portfolio" className="scroll-mt-20 border-t border-edge/60 py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeading eyebrow="Portfolio" title="Apps & platforms we've built">
            Real products, from idea to launch — mobile apps, web platforms and automation. Each project says who it
            was built for: iammasterheavenly's own products, or client work done as an intern at E-Africa Telecoms.
          </SectionHeading>
          <Portfolio />
        </div>
      </section>

      {/* Employer route: case studies, CV and contact */}
      <HireMe />

      {/* Free tools (SEO lead magnets) */}
      <section id="free-tools" className="scroll-mt-20 border-t border-edge/60 py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeading eyebrow="Free Tools" title="Free calculators for South Africans">
            Built by iammasterheavenly and free to use: the trip-cost calculator, a freelancer quote calculator, a savings planner and free PDFs.
          </SectionHeading>
          <div id="calculator" className="scroll-mt-20">
            <h3 className="mb-4 text-2xl font-bold text-white">SA Fuel &amp; Trip-Cost Calculator</h3>
            <FuelCalculator />
            <p className="mt-4 text-center text-xs text-zinc-500">
              © 2026 iammasterheavenly (Pty) Ltd. Proprietary calculator — all rights reserved.{" "}
              <a href={whatsappLink("Hi Master, I'm interested in a licence to embed the Fuel & Distance Calculator on our website.")}
                target="_blank" rel="noopener noreferrer" className="text-gold hover:underline">Licence it for your business</a>
            </p>
          </div>
          <div id="tools" className="mt-14 scroll-mt-20">
            <h3 className="mb-4 text-2xl font-bold text-white">Developer &amp; money calculators</h3>
            <ToolsSuite />
          </div>
          <div id="ebooks" className="mt-14 scroll-mt-20">
            <h3 className="text-2xl font-bold text-white">Digital e-books &amp; PDFs</h3>
            <p className="mb-6 mt-2 text-zinc-400">Faith-inspired reading and practical printables. Coming soon.</p>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {PUBLICATIONS.map((item) => (
                <article key={item.title}
                  className="group overflow-hidden rounded-2xl border border-edge bg-panel transition hover:-translate-y-1 hover:border-gold/60">
                  <div className={`grid aspect-[4/3] place-items-center bg-gradient-to-br ${item.accent}`}>
                    <span className="text-6xl opacity-80 transition group-hover:scale-110" aria-hidden="true">{item.icon}</span>
                  </div>
                  <div className="p-5">
                    <span className="text-xs font-semibold uppercase tracking-wider text-gold">{item.type}</span>
                    <h4 className="mt-1 text-lg font-bold text-white">{item.title}</h4>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-400">{item.blurb}</p>
                    <span className="mt-4 inline-block rounded-full border border-edge px-3 py-1 text-xs text-zinc-400">Coming soon</span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Virtual assistant */}
      <section id="va" className="scroll-mt-20 border-t border-edge/60 py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeading eyebrow="Virtual Assistant" title="Remote admin support for busy business owners">
            Inbox, calendar and workflow management for founders and CEOs running one business or several — from South Africa, for clients anywhere.
          </SectionHeading>
          <VirtualAssistant />
        </div>
      </section>

      {/* Trading robots */}
      <section id="trading" className="scroll-mt-20 border-t border-edge/60 py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeading eyebrow="Trading Robots" title="Automate your trading strategy">
            Custom trading robots designed for your trading style — or buy one of our ready-made robots.
          </SectionHeading>
          <TradingRobots />
        </div>
      </section>

      {/* Scripture */}
      <section id="scripture" className="scroll-mt-20 border-t border-edge/60 py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <SectionHeading eyebrow="Scripture of the Day" title="A word of encouragement" />
          <DailyScripture />
        </div>
      </section>

      {/* Contact CTA */}
      <section id="contact" className="scroll-mt-20 border-t border-edge/60 py-16">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <h2 className="text-3xl font-bold text-white sm:text-4xl">Ready to start?</h2>
          <p className="mx-auto mt-3 max-w-2xl text-zinc-400">
            Tell us what you need in 60 seconds and get a clear scope and a quote in Rands — or message Master directly on WhatsApp.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a href="/start-project" className="rounded-lg bg-gold px-6 py-3 font-semibold text-ink transition hover:bg-gold-dim">Start Your Project</a>
            <a href={whatsappLink("Hi Master, I have a project in mind for iammasterheavenly.")} target="_blank" rel="noopener noreferrer"
              className="rounded-lg border border-emerald-500/50 bg-emerald-500/10 px-6 py-3 font-semibold text-emerald-300 transition hover:bg-emerald-500/20">
              WhatsApp Master · {WHATSAPP_DISPLAY}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}

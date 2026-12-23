import { SERVICES, SERVICE_PATHS } from "../content/services.js";
import { TIERS } from "../components/Pricing.jsx";
import { COMPANY, whatsappLink } from "../lib/company.js";
import { DISCOUNT, discounted, pct, rand } from "../lib/offers.js";
import { SITE_URL } from "../lib/seo.js";

const LINK_TEXT = {
  "/website-design-brakpan": "Website design in Brakpan",
  "/app-development-ekurhuleni": "App development in Ekurhuleni",
  "/whatsapp-chatbot-south-africa": "WhatsApp chatbots",
  "/stock-system-spaza-shops": "Stock system for spaza shops",
};

function PriceCard({ tierName }) {
  const t = TIERS.find((x) => x.name === tierName);
  if (!t) return null;
  return (
    <article className="flex flex-col rounded-2xl border border-gold/60 bg-gradient-to-b from-gold/10 to-panel p-6">
      <h3 className="text-lg font-bold text-white">{t.name}</h3>
      <p className="mt-3 text-xs uppercase tracking-wider text-zinc-500">From</p>
      <p className="flex items-baseline gap-2">
        <span className="text-3xl font-black text-gold">{rand(discounted(t.price))}</span>
        {DISCOUNT > 0 && <s className="text-base text-zinc-500">{rand(t.price)}</s>}
      </p>
      <p className="text-sm text-zinc-400">{t.unit(discounted)}</p>
      <ul className="mt-4 space-y-2 text-sm text-zinc-300">
        {t.features.map((f) => <li key={f} className="flex gap-2"><span className="text-gold" aria-hidden="true">✓</span>{f}</li>)}
      </ul>
    </article>
  );
}

/** Service and area landing pages, e.g. /website-design-brakpan. Content lives in content/services.js. */
export default function ServicePage({ path }) {
  const s = SERVICES[path];
  const url = SITE_URL + path;
  const tier = TIERS.find((x) => x.name === s.tier);

  // Structured data so Google understands the service, its price and the questions answered here.
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        "@id": url + "#service",
        name: s.h1,
        description: s.description,
        url,
        provider: { "@id": SITE_URL + "/#business" },
        areaServed: COMPANY.serviceArea.map((name) => ({ "@type": "Place", name })),
        ...(tier ? { offers: { "@type": "Offer", priceCurrency: "ZAR", price: String(discounted(tier.price)), url: SITE_URL + "/start-project" } } : {}),
      },
      {
        "@type": "FAQPage",
        "@id": url + "#faq",
        mainEntity: s.faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL + "/" },
          { "@type": "ListItem", position: 2, name: LINK_TEXT[path], item: url },
        ],
      },
    ],
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />

      <nav aria-label="Breadcrumb" className="mt-6 text-sm text-zinc-400">
        <a href="/" className="hover:text-gold">Home</a> <span aria-hidden="true">/</span> <span className="text-zinc-300">{LINK_TEXT[path]}</span>
      </nav>

      <header className="py-10">
        <span className="rounded-full bg-gold/15 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-gold">{s.kicker}</span>
        <h1 className="mt-4 text-3xl font-extrabold leading-tight text-white sm:text-5xl">{s.h1}</h1>
        <p className="mt-6 max-w-3xl leading-relaxed text-zinc-300">{s.intro}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          {s.cta
            ? <a href={s.cta.href} className="rounded-lg bg-gold px-5 py-3 text-sm font-bold text-ink transition hover:bg-gold-dim">{s.cta.label}</a>
            : <a href="/start-project" className="rounded-lg bg-gold px-5 py-3 text-sm font-bold text-ink transition hover:bg-gold-dim">Start Your Project</a>}
          <a href={whatsappLink(`Hi Master, I found your ${LINK_TEXT[path].toLowerCase()} page and I'd like a quote.`)} target="_blank" rel="noopener noreferrer"
            className="rounded-lg border border-gold/60 px-5 py-3 text-sm font-semibold text-gold transition hover:bg-gold hover:text-ink">WhatsApp us</a>
        </div>
        {DISCOUNT > 0 && <p className="mt-3 text-sm text-gold">{pct(DISCOUNT)} off every package right now.</p>}
      </header>

      <section className="border-t border-edge/60 py-12">
        <h2 className="text-2xl font-extrabold text-white sm:text-3xl">What you get</h2>
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {s.benefits.map(([title, text]) => (
            <article key={title} className="rounded-2xl border border-edge bg-panel p-6">
              <h3 className="text-lg font-bold text-white">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="border-t border-edge/60 py-12">
        <h2 className="text-2xl font-extrabold text-white sm:text-3xl">Pricing in rand</h2>
        <div className={`mt-6 grid gap-5 ${s.extraTier ? "md:grid-cols-2" : "md:max-w-md"}`}>
          <PriceCard tierName={s.tier} />
          {s.extraTier && <PriceCard tierName={s.extraTier} />}
        </div>
        <p className="mt-3 text-xs text-zinc-500">Starting prices in South African Rand. Your final quote depends on scope and is confirmed in writing before any work starts. <a href="/#pricing" className="text-zinc-300 underline hover:text-gold">See all packages</a>.</p>
      </section>

      <section className="border-t border-edge/60 py-12">
        <h2 className="text-2xl font-extrabold text-white sm:text-3xl">How it works</h2>
        <ol className="mt-6 grid gap-5 md:grid-cols-4">
          {s.steps.map(([title, text], i) => (
            <li key={title} className="rounded-2xl border border-edge bg-panel p-6">
              <span className="text-sm font-black text-gold">Step {i + 1}</span>
              <h3 className="mt-1 font-bold text-white">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">{text}</p>
            </li>
          ))}
        </ol>
        {s.related && <p className="mt-6 text-sm"><a href={s.related.href} className="text-gold hover:underline">{s.related.label} →</a></p>}
      </section>

      <section className="border-t border-edge/60 py-12">
        <h2 className="text-2xl font-extrabold text-white sm:text-3xl">Questions people ask</h2>
        <div className="mt-6 space-y-3">
          {s.faqs.map(([q, a]) => (
            <details key={q} className="group rounded-2xl border border-edge bg-panel p-5" open>
              <summary className="cursor-pointer list-none font-bold text-white">{q}</summary>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">{a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-gold/50 bg-gold/10 p-8 text-center">
        <h2 className="text-2xl font-extrabold text-white">Ready to talk?</h2>
        <p className="mx-auto mt-2 max-w-xl text-zinc-300">Tell us what you need in 60 seconds and get a quote in rand from {COMPANY.name}, Brakpan, Gauteng.</p>
        <a href="/start-project" className="mt-5 inline-block rounded-lg bg-gold px-6 py-3 text-sm font-bold text-ink transition hover:bg-gold-dim">Start Your Project</a>
      </section>

      <section className="py-10">
        <h2 className="text-lg font-bold text-white">Other services</h2>
        <ul className="mt-3 flex flex-wrap gap-3 text-sm">
          {SERVICE_PATHS.filter((p) => p !== path).map((p) => (
            <li key={p}><a href={p} className="rounded-lg border border-edge px-3 py-2 text-zinc-300 transition hover:border-gold hover:text-gold">{LINK_TEXT[p]}</a></li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export { LINK_TEXT as SERVICE_LINK_TEXT };

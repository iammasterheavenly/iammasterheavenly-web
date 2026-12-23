import { whatsappLink } from "../lib/company.js";
import { DISCOUNT, discounted, pct, rand } from "../lib/offers.js";

// Transparent "starting from" anchors in ZAR. Final quotes depend on scope.
export const TIERS = [
  {
    name: "Business Website & SEO Launchpad",
    price: 2500,
    unit: () => "once-off",
    features: ["Custom React build, mobile-first", "Local SEO for your town and services", "WhatsApp click-to-chat", "Fast Cloudflare hosting"],
  },
  {
    name: "WhatsApp / Telegram AI Assistant",
    price: 950,
    unit: (d) => `setup + ${rand(d(350))}/mo`,
    featured: true,
    features: ["24/7 automated FAQ answers", "Lead capture straight to you", "Appointment booking", "Custom knowledge base about your business"],
  },
  {
    name: "Custom Web App / MVP / Portal",
    price: 5500,
    unit: () => "once-off",
    features: ["Full-stack React + FastAPI + PostgreSQL", "Secure sign-in and user roles", "Admin dashboard", "PDF and Excel exports"],
  },
  {
    name: "Monthly Care, Hosting & Support",
    price: 450,
    unit: () => "/mo",
    features: ["Uptime monitoring", "Security updates", "Backups", "Minor monthly edits"],
  },
];

export default function Pricing() {
  return (
    <div>
      {DISCOUNT > 0 && (
        <p className="mb-6 inline-block rounded-full border border-gold/50 bg-gold/10 px-4 py-1.5 text-sm font-semibold text-gold">
          {pct(DISCOUNT)} off every package — setup, once-off and monthly fees
        </p>
      )}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {TIERS.map((t) => (
          <article key={t.name}
            className={`flex flex-col rounded-2xl border p-6 ${t.featured ? "border-gold bg-gradient-to-b from-gold/10 to-panel" : "border-edge bg-panel"}`}>
            {t.featured && <span className="mb-3 w-fit rounded-full bg-gold px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-ink">Most popular</span>}
            <h3 className="text-lg font-bold leading-snug text-white">{t.name}</h3>
            <p className="mt-4 text-xs uppercase tracking-wider text-zinc-500">From</p>
            <p className="flex items-baseline gap-2">
              <span className="text-3xl font-black text-gold">{rand(discounted(t.price))}</span>
              {DISCOUNT > 0 && <s className="text-base text-zinc-500">{rand(t.price)}</s>}
            </p>
            <p className="text-sm text-zinc-400">{t.unit(discounted)}</p>
            <ul className="mt-5 flex-1 space-y-2 text-sm text-zinc-300">
              {t.features.map((f) => (
                <li key={f} className="flex gap-2"><span className="text-gold" aria-hidden="true">✓</span>{f}</li>
              ))}
            </ul>
            <a href="/start-project"
              className={`mt-6 rounded-lg px-4 py-2.5 text-center text-sm font-semibold transition ${t.featured ? "bg-gold text-ink hover:bg-gold-dim" : "border border-edge text-white hover:border-gold hover:text-gold"}`}>
              Start Your Project
            </a>
          </article>
        ))}
      </div>
      <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-edge bg-ink/60 p-6 sm:flex-row sm:items-center">
        <div>
          <h3 className="font-bold text-white">Bigger or more complex?</h3>
          <p className="text-sm text-zinc-400">Multi-branch systems, integrations, enterprise portals and ongoing development teams — scoped and quoted for you.</p>
        </div>
        <a href={whatsappLink("Hi Master, I'd like a custom enterprise quote from iammasterheavenly.")} target="_blank" rel="noopener noreferrer"
          className="shrink-0 rounded-lg border border-gold/60 px-5 py-2.5 text-sm font-semibold text-gold transition hover:bg-gold hover:text-ink">
          Request Custom Enterprise Quote
        </a>
      </div>
      <p className="mt-3 text-xs text-zinc-500">Prices are starting points in South African Rand{DISCOUNT > 0 ? `, shown with the ${pct(DISCOUNT)} discount applied` : ""}. Your final quote depends on scope and is confirmed in writing before any work starts.</p>
    </div>
  );
}

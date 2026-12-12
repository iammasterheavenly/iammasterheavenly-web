import { PROFILE, REFERENCES } from "../data/cv.js";
import { EAFRICA } from "../data/eafrica.js";
import { BACF } from "../data/bacf.js";
import { FXA } from "../data/fxassist.js";
import { whatsappLink } from "../lib/company.js";

// The three case studies an employer should see first, each with its two strongest numbers.
const CASES = [
  {
    data: EAFRICA,
    href: "/work/eafrica-crm",
    image: "/portfolio/eafrica/reports.jpg",
    label: "Internal system · E-Africa Telecoms",
    hook: "Staff workspace, CRM and invoicing with department isolation, 2FA and an append-only audit log.",
  },
  {
    data: BACF,
    href: "/work/bacf",
    image: "/portfolio/bacf/registrations.jpg",
    label: "Client project · E-Africa Telecoms",
    hook: "Farmer portal and conference platform: registrations, PayFast, bulk SMS and email, and door check-in.",
  },
  {
    data: FXA,
    href: "/work/fx-assistant",
    image: "/portfolio/fx-assistant/dashboard.jpg",
    label: "In-house product · iammasterheavenly",
    hook: "Python strategy engine and risk gate for two MetaTrader 5 accounts, approved from a phone.",
  },
];

const btn = "inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition";

/** "Hire me" — the employer route on the homepage: three case studies first, then CV and contact. */
export default function HireMe() {
  return (
    <section id="hire" className="scroll-mt-20 border-t border-edge/60 py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-widest text-gold">For employers</p>
          <h2 className="mt-2 text-3xl font-bold text-white sm:text-4xl">Hire me: {PROFILE.name}</h2>
          <p className="mt-3 max-w-2xl text-zinc-400">
            Full-stack developer (React, Node.js, Python, PostgreSQL) currently interning at E-Africa Telecoms.
            These three systems are live or in daily use. Each case study shows what I built, how, and the results.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {CASES.map(({ data, href, image, label, hook }) => (
            <a key={href} href={href}
              className="group flex flex-col overflow-hidden rounded-2xl border border-edge bg-panel transition hover:-translate-y-1 hover:border-gold/60">
              <div className="aspect-[16/9] overflow-hidden border-b border-edge bg-ink">
                <img src={image} alt={`${data.title} screenshot`} loading="lazy"
                  className="h-full w-full object-cover object-top transition group-hover:scale-105" />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-gold">{label}</span>
                <h3 className="mt-1 text-lg font-bold text-white group-hover:text-gold">{data.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-zinc-400">{hook}</p>
                <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-edge pt-4">
                  {data.stats.slice(0, 2).map((s) => (
                    <div key={s.label}>
                      <dt className="text-xl font-black text-white">{s.value}</dt>
                      <dd className="text-xs leading-snug text-zinc-400">{s.label}</dd>
                    </div>
                  ))}
                </dl>
                <span className="mt-4 text-sm font-semibold text-gold">Read the case study →</span>
              </div>
            </a>
          ))}
        </div>

        {REFERENCES.some((r) => r.quote) && (
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {REFERENCES.filter((r) => r.quote).map((r) => (
              <figure key={r.name} className="rounded-2xl border border-edge bg-panel/70 p-6">
                <blockquote className="italic leading-relaxed text-zinc-300">“{r.quote}”</blockquote>
                <figcaption className="mt-3 text-sm text-zinc-400">
                  <span className="font-semibold text-white">{r.name}</span>
                  {[r.role, r.org].filter(Boolean).length > 0 && `, ${[r.role, r.org].filter(Boolean).join(", ")}`}
                </figcaption>
              </figure>
            ))}
          </div>
        )}

        <div className="mt-8 flex flex-wrap gap-3">
          <a href="/cv" className={`${btn} bg-gold text-ink hover:bg-gold-dim`}>View my CV</a>
          <a href={PROFILE.githubHref} target="_blank" rel="noopener noreferrer"
            className={`${btn} border border-edge text-white hover:border-gold hover:text-gold`}>GitHub</a>
          <a href={PROFILE.linkedinHref} target="_blank" rel="noopener noreferrer"
            className={`${btn} border border-edge text-white hover:border-gold hover:text-gold`}>LinkedIn</a>
          <a href={`mailto:${PROFILE.email}?subject=${encodeURIComponent("Job opportunity")}`}
            className={`${btn} border border-edge text-white hover:border-gold hover:text-gold`}>Email me</a>
          <a href={whatsappLink("Hi Master, I saw your portfolio and would like to talk about a role.")} target="_blank" rel="noopener noreferrer"
            className={`${btn} border border-emerald-500/50 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20`}>WhatsApp</a>
        </div>
      </div>
    </section>
  );
}

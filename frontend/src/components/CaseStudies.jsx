// Outcome-driven case studies. No client names, credentials or private internal data.
const CASES = [
  {
    tag: "Offline-first retail",
    name: "TraceSA",
    sub: "Offline-first retail stock & goods traceability (formerly Spaza Stock)",
    problem: "Independent retailers and spaza shops lose stock to manual counting errors, expiry shrinkage and unreliable internet.",
    solution: "Built an offline-first inventory platform with barcode counting, FEFO expiry tracking with colour-coded alerts, a credit book with WhatsApp reminders, and compliance and inspection records.",
    impact: "Continuous stock control during power or data outages, with audit-ready records.",
    href: "/tracesa/",
    cta: "Try the live demo",
  },
  {
    tag: "Enterprise systems",
    name: "Enterprise CRM & Member Portal Architecture",
    sub: "Internal workspace for a growing South African company",
    problem: "Growing organisations struggle with fragmented spreadsheets, manual quoting and invoicing, and POPIA compliance risks.",
    solution: "Engineered a 27-screen, multi-role web portal with mandatory two-step sign-in, 117 automated tests and an append-only audit trail.",
    impact: "Streamlined multi-department workflows and verifiable data governance.",
    href: "/work/eafrica-crm",
    cta: "Read the case study",
  },
  {
    tag: "Hyperlocal platform",
    name: "Ultimate Connect",
    sub: "Hyperlocal business & community discovery platform",
    problem: "Local town merchants and community services lack affordable digital storefronts and a central place to be found.",
    solution: "Developed a map-based business directory with merchant profiles (call, WhatsApp, directions, enquiries), owner analytics and admin moderation, as a web app and Android app.",
    impact: "Connects local buyers directly with township and regional businesses on mobile.",
    href: "https://iammasterheavenly.github.io/ultimate-connect-web/",
    cta: "Open the live app",
  },
];

export default function CaseStudies() {
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {CASES.map((c) => (
        <article key={c.name} className="flex flex-col rounded-2xl border border-edge bg-panel p-6">
          <span className="w-fit rounded-full bg-gold/15 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-gold">{c.tag}</span>
          <h3 className="mt-3 text-xl font-extrabold text-white">{c.name}</h3>
          <p className="text-sm text-zinc-400">{c.sub}</p>
          <dl className="mt-5 flex-1 space-y-4 text-sm">
            {[["Problem", c.problem, "text-zinc-500"], ["Solution", c.solution, "text-silver"], ["Impact", c.impact, "text-gold"]].map(([k, v, color]) => (
              <div key={k}>
                <dt className={`text-xs font-bold uppercase tracking-widest ${color}`}>{k}</dt>
                <dd className="mt-1 leading-relaxed text-zinc-300">{v}</dd>
              </div>
            ))}
          </dl>
          <a href={c.href} className="mt-6 text-sm font-semibold text-gold hover:underline">{c.cta} →</a>
        </article>
      ))}
    </div>
  );
}

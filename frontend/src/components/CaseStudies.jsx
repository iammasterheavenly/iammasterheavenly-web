// Case studies. Say what each product does; never claim results that were not measured. No client names, credentials or private internal data.
const CASES = [
  {
    tag: "Offline-first retail",
    name: "TraceSA",
    sub: "Offline-first retail stock & goods traceability (formerly Spaza Stock)",
    problem: "Independent retailers and spaza shops lose stock to manual counting errors, expiry shrinkage and unreliable internet.",
    solution: "Built an offline-first inventory platform with barcode counting, FEFO expiry tracking with colour-coded alerts, a credit book with WhatsApp reminders, and compliance and inspection records.",
    impact: "Shops can keep counting and selling when the power or data is off, and keep records they can show an inspector.",
    href: "/tracesa/",
    cta: "Try the live demo",
  },
  {
    tag: "Internal business system",
    name: "Staff Workspace, CRM & Invoicing",
    sub: "Built during Master's internship at E-Africa Telecoms",
    problem: "The company needed one secure place for daily work, instead of separate tools for each task.",
    solution: "Built a 27-screen web portal with separate access for each role, two-step sign-in for super users, 117 automated tests and an append-only audit trail.",
    impact: "Sales, technical and finance work from the same records, and every important change is logged.",
    href: "/work/eafrica-crm",
    cta: "Read the case study",
  },
  {
    tag: "Hyperlocal platform",
    name: "Ultimate Connect",
    sub: "Hyperlocal business & community discovery platform",
    problem: "Local shops and community services are often hard to find online.",
    solution: "Developed a map-based business directory with merchant profiles (call, WhatsApp, directions, enquiries), owner analytics and admin moderation, as a web app and Android app.",
    impact: "People can find a business near them and call, WhatsApp or get directions in a tap.",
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
            {[["Problem", c.problem, "text-zinc-500"], ["Solution", c.solution, "text-silver"], ["What it does", c.impact, "text-gold"]].map(([k, v, color]) => (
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

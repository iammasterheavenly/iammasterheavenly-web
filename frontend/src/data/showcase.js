// The five products on /showcase and in the home page's "Our work" section.
// Keep every entry honest: `credit` says who the work was done for, and `status` says what a visitor can open.
// Screenshots use demo or sample data (public/showcase, WebP). `phone: true` marks a phone-shaped screenshot.

const img = (name) => `/showcase/${name}.webp`;

export const FILTERS = ["All", "Mobile apps", "Business systems", "Web platforms", "Automation & AI"];

export const SHOWCASE = [
  {
    id: "ultimate-connect",
    name: "Ultimate Connect",
    kind: "Business discovery app",
    credit: "Built by iammasterheavenly for K2026924549 (South Africa)",
    tags: ["Mobile apps", "Web platforms"],
    line: "Find, compare and contact local businesses on a map, with dashboards for the owners and a built-in radio station.",
    stack: ["React Native", "Supabase", "PostgreSQL"],
    status: "Live app",
    primary: { label: "Open the live app", href: "https://iammasterheavenly.github.io/ultimate-connect-web/" },
    details: "/showcase#ultimate-connect-details",
    shots: [
      { src: img("uc-home"), phone: true, caption: "Home screen with categories, search and the radio player (sample data)." },
      { src: img("uc-map"), phone: true, caption: "Businesses near you as category pins (sample data; map background not shown)." },
      { src: img("uc-search"), phone: true, caption: "Search results with ratings and distance (sample businesses)." },
      { src: img("uc-categories"), phone: true, caption: "Browse by category." },
    ],
  },
  {
    id: "tracesa",
    name: "TraceSA",
    kind: "Offline stock & traceability app",
    credit: "iammasterheavenly's own product",
    tags: ["Mobile apps", "Business systems"],
    line: "Stock, till and credit book for spaza shops that keeps working without signal, with product checks anyone can use.",
    stack: ["React Native", "SQLite", "FastAPI"],
    status: "Live demo",
    primary: { label: "Try the demo shop", href: "/tracesa/" },
    details: "/showcase#tracesa-details",
    shots: [
      { src: img("tracesa-home"), phone: true, caption: "Sign in with a ready-made demo shop, as owner or cashier." },
      { src: img("tracesa-verify"), phone: true, caption: "Public product check: scan or type a barcode, no login needed." },
      { src: img("tracesa-register"), phone: true, caption: "Set up a new shop in one screen." },
    ],
  },
  {
    id: "eafrica-crm",
    name: "Staff Workspace, CRM & Invoicing",
    kind: "Internal business system",
    credit: "Built during Master's internship at E-Africa Telecoms",
    tags: ["Business systems", "Web platforms"],
    line: "Attendance, clients, jobs, quotes and tax invoices in one secure place, with 27 screens and 117 automated tests.",
    stack: ["React", "Node.js", "PostgreSQL"],
    status: "Live demo",
    primary: { label: "Open the demo", href: "https://iammasterheavenly-db01.tail7d31b5.ts.net/" },
    details: "/work/eafrica-crm",
    shots: [
      { src: img("crm-invoices"), caption: "Invoices with amounts owed and overdue (sample data)." },
      { src: img("crm-work-board"), caption: "Work board: install jobs from site survey to active service (sample data)." },
      { src: img("crm-attendance"), caption: "Attendance register with corrections and Excel export (sample data)." },
      { src: img("crm-client"), caption: "A client's contacts, jobs and invoices together (sample data)." },
      { src: img("crm-reports"), caption: "Searchable daily, weekly and monthly reports (sample data)." },
      { src: img("crm-activity-log"), caption: "Activity log that can only be added to, never edited." },
    ],
  },
  {
    id: "fx-assistant",
    name: "FX Trading Assistant",
    kind: "Trading software",
    credit: "iammasterheavenly's own product",
    tags: ["Automation & AI", "Web platforms"],
    line: "Scans the markets, checks every setup against strict risk limits, then waits for a person to approve it by phone.",
    stack: ["Python", "TypeScript", "MetaTrader 5"],
    status: "Live demo",
    primary: { label: "Try the demo", href: "/fx-demo/" },
    details: "/work/fx-assistant",
    shots: [
      { src: img("fx-dashboard"), caption: "Two accounts side by side, with setups waiting for approval (sample data, simulated market)." },
      { src: img("fx-phone"), phone: true, caption: "Approve or skip on the phone before the countdown ends (sample data)." },
      { src: img("fx-learning-lab"), caption: "Learning Lab: small, bounded improvements proposed for approval (sample data)." },
      { src: img("fx-variance-and-r"), caption: "Demo and real results kept clearly apart (sample data)." },
      { src: img("fx-add-strategy"), caption: "Strategy builder with safe limits." },
    ],
  },
  {
    id: "bacf",
    name: "BACF Farmer Portal",
    kind: "Member portal & conference platform",
    credit: "E-Africa Telecoms client project, built during Master's internship",
    tags: ["Web platforms", "Business systems", "Automation & AI"],
    line: "Registration, payments, bulk SMS and door check-in for a national farmers' federation and its international conference.",
    stack: ["React", "Node.js", "MySQL"],
    status: "Used at a live event",
    primary: { label: "Read the case study", href: "/work/bacf" },
    shots: [
      { src: img("bacf-website-home"), caption: "bacf.africa conference section with video, countdown and registration." },
      { src: img("bacf-registrations"), caption: "Registrations and payments for staff (sample data)." },
      { src: img("bacf-event-staff"), phone: true, caption: "Event access for temporary ushers and speakers (sample data)." },
    ],
  },
];

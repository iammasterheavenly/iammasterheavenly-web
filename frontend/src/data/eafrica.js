// Case study: E-Africa Staff Workspace, CRM & Invoicing (/work/eafrica-crm).
// Facts from the project's git history (4 – 5 December 2026). Screenshots come from a demo copy with made-up data.

export const EAFRICA = {
  title: "E-Africa Staff Workspace, CRM & Invoicing",
  client: "E-Africa Telecoms (internal system)",
  role: "Full-Stack Software & Web Developer Intern at E-Africa Telecoms",
  employer: "E-Africa Telecoms",
  employerHref: "https://eafricatelecoms.co.za/",
  period: "December 2026",
  demoUrl: "https://iammasterheavenly-db01.tail7d31b5.ts.net/",
  summary:
    "After a staff mailbox was deleted and weeks of business email were lost, management asked for one secure place for the company's daily work. I designed and built E-Africa's internal workspace: staff clock in and out, submit reports and file documents there, and the sales, technical and finance teams run clients, jobs, quotes and invoices from it. Each department sees only its own work, directors see everything with mandatory two-step sign-in, and every action is recorded in an audit log that can't be changed.",
  stats: [
    { value: "3", label: "phases shipped in 2 days" },
    { value: "117", label: "automated tests passing" },
    { value: "5", label: "roles with department isolation" },
    { value: "27", label: "screens, from clock-in to statements" },
  ],
  stack: ["React 19", "Vite", "Tailwind CSS 4", "TanStack Query", "Node.js / Express 5", "Sequelize", "PostgreSQL", "TOTP 2FA", "pdfmake", "Docker", "Cloudflare R2", "Render"],
};

export const EAFRICA_AREAS = [
  {
    title: "Staff workspace",
    tag: "Every day",
    points: [
      "Clock in, lunch out, lunch in and clock out from the Home page, with server-side South African time so nothing can be backdated.",
      "Attendance register for managers with corrections that need a reason, missed days and Excel export, replacing a Google Form.",
      "Daily, weekly and monthly reports with drafts, submit and review, and PostgreSQL full-text search with highlighted snippets.",
      "Documents with three levels of access: department, whole company, and an Executive Vault for directors only.",
    ],
  },
  {
    title: "CRM & work board",
    tag: "Sales & technical",
    points: [
      "Clients and contacts per department, with a client page that shows their contacts, jobs, quotes and invoices together.",
      "Work board for installs (site survey → provisioning → field install → number porting → active), support tickets and projects.",
      "Telecoms service catalogue (cloud PBX, VoIP, IVR, fibre, LTE) used on jobs, quotes and invoices.",
      "CSV import with a template and a full check before anything is saved.",
    ],
  },
  {
    title: "Quotes, invoices & billing",
    tag: "Finance",
    points: [
      "SARS-style tax invoices in rand, numbered INV-YYYY-NNNN in an unbroken sequence, with a database lock so two invoices can never share a number.",
      "Money in whole cents and VAT calculated once on the subtotal. Issued invoices can only be voided or credited, never edited.",
      "Quotes that convert to invoices, credit notes, client statements and branded PDFs built on the server.",
      "Recurring monthly billing runs and automatic overdue reminders by email.",
    ],
  },
  {
    title: "Security & POPIA",
    tag: "Built in",
    points: [
      "Five roles from super admin to intern; department isolation is enforced on the server in every query.",
      "Mandatory two-step sign-in (TOTP) for super users, encrypted secrets, and codes that can't be reused.",
      "Archive first instead of delete, plus an append-only audit log protected by a database trigger.",
      "CSRF origin checks, rate limits on every sign-in step, Helmet, input validation and file-type checks on uploads.",
    ],
  },
];

export const EAFRICA_SHOTS = [
  { src: "/portfolio/eafrica/attendance.jpg", alt: "Attendance register", caption: "Attendance register with corrections and Excel export (sample data)." },
  { src: "/portfolio/eafrica/work-board.jpg", alt: "Work board", caption: "Install jobs moving from site survey to active service (sample data)." },
  { src: "/portfolio/eafrica/invoices.jpg", alt: "Invoices list", caption: "Invoices with amounts owed and overdue (sample data)." },
  { src: "/portfolio/eafrica/reports.jpg", alt: "Reports list", caption: "Searchable daily, weekly and monthly reports (sample data)." },
  { src: "/portfolio/eafrica/client.jpg", alt: "Client page", caption: "A client's contacts, jobs and invoices in one place (sample data)." },
  { src: "/portfolio/eafrica/activity-log.jpg", alt: "Activity log", caption: "Append-only activity log: who did what, when and from where." },
  { src: "/portfolio/eafrica/sign-in.jpg", alt: "Sign-in page", caption: "Staff sign-in.", phone: true },
  { src: "/portfolio/eafrica/two-step.jpg", alt: "Two-step sign-in setup", caption: "Two-step sign-in set-up for directors (QR code hidden).", phone: true },
];

export const EAFRICA_TIMELINE = [
  { when: "2 Dec", what: "Requirements agreed with the Managing Director: everyone uses it, managers and directors are super users, departments only see their own work." },
  { when: "4 Dec", what: "Phase 1: sign-in with mandatory 2FA, roles and audit log, users and departments, attendance register, searchable reports, documents and the Executive Vault, first invoicing." },
  { when: "5 Dec", what: "Phase 2: service catalogue, contacts, work board, notifications and CSV import." },
  { when: "5 Dec", what: "Phase 3: quotes, credit notes, recurring billing, statements, overdue reminders and the activity log; user manual and live demo." },
];

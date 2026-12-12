// CV content for /cv — taken verbatim from Master's own details. Do not invent or alter dates, roles or contacts.
// `tracks` drives the "Filter Experience" toggle: "tech" = Tech & Software, "ops" = Operations & Admin.

export const PROFILE = {
  name: "Ndikho Master Ndzima",
  goesBy: "Master",
  title: "Full-Stack Software & Web Developer",
  company: "Director & Founder of iammasterheavenly (Pty) Ltd",
  location: "Brakpan, Gauteng, South Africa",
  phone: "067 276 6216",
  phoneHref: "tel:+27672766216",
  email: "ndikhomasterndzima@gmail.com",
  linkedin: "linkedin.com/in/ndikho-master-ndzima",
  linkedinHref: "https://www.linkedin.com/in/ndikho-master-ndzima",
  github: "github.com/iammasterheavenly",
  githubHref: "https://github.com/iammasterheavenly",
  // Public code an employer can read (this website's own source).
  codeSample: { label: "Source of this website (React + FastAPI)", href: "https://github.com/iammasterheavenly/iammasterheavenly-web" },
};

export const SUMMARY =
  "Versatile Full-Stack Software & Web Developer and Founder & Director of iammasterheavenly (Pty) Ltd. " +
  "I build modern web and mobile products end to end — React and React Native (Expo) front ends, Python and " +
  "Node.js back ends, REST API integrations such as PayFast and Mailchimp, role-based access control and " +
  "structured QA testing. Behind the code sits a proven background in administration, operations, customer " +
  "service and financial/algorithmic systems, so I deliver software that fits how a business really runs: " +
  "reliable, well-documented and built around the people who use it.";

// Shown instead of SUMMARY when the "Operations & Admin" filter is on — tailored to reception,
// front-desk, office administration and customer service roles.
export const SUMMARY_OPS =
  "Person-centred, detail-oriented Receptionist and Administrative Professional with hands-on experience in " +
  "front-desk reception, switchboard operations, appointment scheduling, client registration " +
  "paperwork, pay-point cash-ups and confidential record administration. Holds a Diploma in Information " +
  "Technology (NQF 6), a Certificate in Basic Bookkeeping and a Matric (NQF 4), with strong MS Word, Excel and " +
  "Outlook skills, accurate data capture and financial reconciliation. A welcoming first point of contact and " +
  "brand ambassador who keeps reception areas and client flow running smoothly, follows SOPs, and protects " +
  "personal information in line with POPIA.";

// Front-desk & administration strengths (from Master's reception CV), shown with the Operations & Admin view.
export const COMPETENCIES = [
  {
    title: "Reception & Switchboard",
    text: "Opening/closing the front desk, welcoming clients and visitors, multi-line switchboard etiquette, call routing, accurate message logging, appointment scheduling and waiting-room coordination.",
  },
  {
    title: "Client Administration & Compliance",
    text: "Registration paperwork checks, accurate capture of personal and account details, file completeness checks, POPIA confidentiality, SOP compliance, audit readiness and prompt escalation of urgent matters.",
  },
  {
    title: "Pay Point, Billing & Bookkeeping",
    text: "Cash, debit and credit card receipting, daily cash-ups, float checks and banking reconciliations, account allocation, communicating outstanding balances, statements, stock control and basic bookkeeping.",
  },
  {
    title: "Systems & Computer Literacy",
    text: "Intermediate-to-advanced MS Word, Excel and Outlook, electronic databases and fast, accurate data entry. An IT diploma holder who learns new booking, billing and ERP systems quickly.",
  },
  {
    title: "Customer Care & Teamwork",
    text: "Empathetic, respectful service, calm complaint handling and escalation, cross-department teamwork and cultural sensitivity. Fluent in English, isiZulu and isiXhosa, which helps with a diverse public.",
  },
];

export const EXPERIENCE = [
  {
    role: "Full-Stack Software & Web Developer Intern",
    org: "E-Africa Telecoms (Africa Telecommunications)",
    orgHref: "https://eafricatelecoms.co.za/",
    dates: "November 2026 – Present",
    tracks: ["tech"],
    points: [
      "Develop and maintain the Black Agricultural Commodities Federation (BACF) dual-dashboard farmer portal and bacf.africa website.",
      "Designed and built E-Africa's internal staff workspace, CRM and invoicing system (attendance, reports, documents, work board, quotes, tax invoices and recurring billing) with department isolation, mandatory 2FA for super users and 117 automated tests.",
      "Implement role-based administrative controls, audit logging, Mailchimp subscriber syncing, and PayFast conference registration workflows.",
      "Collaborate with senior developers and operations coordinators on portal features, messaging integrations, and Asana-tracked sprints.",
      "Completed technical architecture review and QA testing on the Feedstock Registry onboarding platform, producing a 12-item QA test-case evaluation report.",
    ],
  },
  {
    role: "Founder & Director",
    org: "iammasterheavenly (Pty) Ltd",
    dates: "September 2026 – Present",
    tracks: ["tech", "ops"],
    points: [
      "Founded and registered a private South African tech enterprise (CIPC Enterprise No. 2026/716018/07).",
      "Architecting the corporate web platform (React & Python) featuring interactive everyday utility calculators, web applications, and multi-platform AI chat assistants (WhatsApp, Telegram, Facebook, Instagram, TikTok).",
      "Leading full-stack development on a cross-platform ride-hailing mobile app (React Native Expo + Python backend) and an offline-first mobile POS and multi-store inventory system for independent mini-markets and spaza shops.",
    ],
  },
  {
    role: "Voting Centre Officer — Local Government Elections",
    org: "Electoral Commission of South Africa (IEC)",
    dates: "November 2026 (special votes 2–3 Nov · Election Day 4 Nov)",
    tracks: ["ops"],
    points: [
      "Served as a Voting Centre Officer during special voting (2–3 November 2026) and on Election Day (4 November 2026) of the 2026 Local Government Elections.",
      "Trained in every voting-station role: voters' roll checks and voter identification, ballot paper issuing, inking, ballot box control, queue and door control, special-vote procedures, and vote counting and results reconciliation.",
      "Completed the IEC cyber security course as part of official training, protecting voter information and election materials under strict procedures.",
      "Helped a high volume of voters calmly and respectfully while keeping the voting process accurate, secure and on time.",
    ],
  },
  {
    role: "Receptionist & Security Officer",
    org: "EC College",
    dates: "September 2026 – November 2026",
    tracks: ["ops"],
    points: [
      "Managed front-desk reception as the first point of contact for students, parents and visitors: answering and routing calls, taking messages and handling walk-in enquiries.",
      "Controlled visitor access and signing-in registers, monitored campus security, and supported daily administration and record-keeping.",
    ],
  },
  {
    role: "Educator's Assistant (ICT & Administrative Support)",
    org: "Department of Education – Brakpan High School, Brakpan",
    dates: "June 2025 – November 2025",
    tracks: ["tech", "ops"],
    points: [
      "Gave daily front-line administrative, scheduling and ICT support to educators, learners and school stakeholders.",
      "Assisted with classroom ICT integration, hardware/software troubleshooting and digital literacy support.",
      "Prepared, checked and maintained administrative records and spreadsheets in MS Word, Excel and Outlook, keeping information confidential.",
      "Coordinated communication between departments and assisted visitors and stakeholders promptly.",
    ],
  },
  {
    role: "Delivery Driver & 10-Tonne Forklift Operator",
    org: "Mount Fletcher Logistics, Gauteng",
    dates: "August 2024 – April 2025",
    tracks: ["ops"],
    points: [
      "Executed commercial deliveries and operated heavy-duty 10-tonne forklifts for warehouse loading, unloading, and stock movement.",
      "Checked waybills, stock counts and delivery documents for accuracy before handing over to clients.",
      "Kept communication with clients professional and courteous, following SOPs and safety procedures.",
    ],
  },
  {
    role: "Freelance Web Developer & Domain Administrator",
    org: "South African Welders Association (sawa.africa)",
    dates: "January 2024 – November 2024",
    tracks: ["tech", "ops"],
    points: [
      "Designed and built the association's website from scratch, with online payments that went straight into the association's bank account.",
      "Set up the membership back end with Jotform and Google Forms so that members joining through WhatsApp and through the website landed in one register.",
      "Managed the domain registration, web hosting and site updates until the contract ended.",
    ],
  },
  {
    role: "Cashier & Customer Service Attendant",
    org: "Caltex Service Station, Gauteng",
    dates: "November 2023 – February 2024",
    tracks: ["ops"],
    points: [
      "Operated a busy pay point, processing cash, debit and credit card payments and issuing receipts accurately.",
      "Completed daily shift cash-ups, float checks and banking reconciliations under strict financial controls.",
      "Gave warm, efficient forecourt service to diverse customers, resolving queries calmly and escalating complex matters to management.",
    ],
  },
  {
    role: "Sales Consultant",
    org: "Gods Eye Marketing, Gauteng",
    dates: "March 2023 – May 2023",
    tracks: ["ops"],
    points: [
      "Acted as a frontline brand ambassador, engaging clients with empathy and explaining service offerings clearly.",
      "Kept accurate client interaction logs, follow-up schedules and query records to support customer satisfaction and retention.",
    ],
  },
  {
    role: "Administrative Clerk & Receptionist",
    org: "Njomane & Mkholo Trading, Gauteng",
    dates: "February 2022 – February 2023",
    tracks: ["ops"],
    points: [
      "Ran daily front-desk reception, preparing a neat, welcoming reception area each morning and acting as the first point of contact for visitors and clients.",
      "Operated the switchboard with professional telephone etiquette, routing calls promptly, recording detailed messages and scheduling appointments accurately.",
      "Helped clients complete registration forms, checked files for accuracy and completeness, and captured personal and account details onto electronic systems.",
      "Supported invoicing and payment-receipt tracking, replenished stationery stock, and kept confidential filing in line with POPIA.",
      "Resolved routine complaints courteously and escalated unresolved issues promptly to the supervisor.",
    ],
  },
  {
    role: "DJ (Self-employed)",
    org: "Events & entertainment, Eastern Cape & Gauteng",
    dates: "2017 – 2018",
    tracks: ["ops"],
    points: [
      "Performed live at events after matric, reading the crowd and mixing on up to six decks with Virtual DJ.",
      "Produced and edited music in FL Studio and Cubase.",
      "Managed bookings, set planning and equipment independently, working with event organisers to keep events on schedule.",
    ],
  },
];

// `skills` link each project to skill tags, so clicking a tag highlights the projects that use it.
export const PROJECTS = [
  {
    name: "Ultimate Connect — Local Business Discovery App",
    blurb:
      "Location-based business discovery platform for Brakpan: interactive map, business profiles, owner dashboard with analytics, admin approvals, and a Supabase (PostgreSQL) backend with role-based security. Developed by iammasterheavenly for K2026924549 (SOUTH AFRICA) (Enterprise No. 2026/924549/07), which owns the concept and all rights to the app.",
    skills: ["React Native (Expo)", "JavaScript (ES6+)", "React.js", "SQL", "REST APIs", "Git", "GitHub"],
    link: { href: "https://iammasterheavenly.github.io/ultimate-connect-web/", label: "Live web app" },
  },
  {
    name: "BACF Farmer Portal & Conference Platform",
    blurb:
      "Built during my internship at E-Africa Telecoms (an E-Africa Telecoms client project, not an iammasterheavenly project). Full-stack farmer portal and conference platform for the Black Agricultural Commodities Federation: registration and payments, bulk SMS and email (Clickatell, Mailchimp), invoices, staff roles and audit logs, and a check-in page with cash at the door and an attendance register, built for its 2nd International Conference (25–26 November 2026).",
    skills: ["JavaScript (ES6+)", "React.js", "Node.js", "Express", "REST APIs", "SQL", "MySQL", "Tailwind CSS", "Git"],
    link: { href: "/work/bacf", label: "Read the case study" },
  },
  {
    name: "E-Africa Staff Workspace, CRM & Invoicing",
    blurb:
      "Built during my internship at E-Africa Telecoms (an E-Africa Telecoms internal project, not an iammasterheavenly project). One secure place for the company's daily work: attendance register, searchable reports, documents with an Executive Vault, clients and a work board for installs and support tickets, quotes, SARS-style tax invoices, credit notes and recurring billing. Five roles with department isolation, mandatory two-step sign-in for super users and an append-only audit log.",
    skills: ["JavaScript (ES6+)", "React.js", "Node.js", "Express", "REST APIs", "SQL", "PostgreSQL", "Tailwind CSS", "Docker", "Render", "Git"],
    link: { href: "/work/eafrica-crm", label: "Read the case study" },
  },
  {
    name: "FX Trading Assistant (MetaTrader 5)",
    blurb:
      "An iammasterheavenly in-house product. Runs a Demo and a Real MetaTrader 5 account side by side: a Python strategy engine with three modules and a risk gate (spread, volume, news and correlation filters, drawdown limits), approvals from any device via Web Push, Telegram and an installable web app, and a read-only AI auditor (Model Context Protocol) that proposes bounded improvements from wins, losses and blocked setups. 68 automated tests.",
    skills: ["Python", "FastAPI", "Node.js", "Express", "React.js", "TypeScript", "PostgreSQL", "Tailwind CSS", "Cloudflare", "REST APIs", "Git"],
    link: { href: "/work/fx-assistant", label: "Read the case study" },
  },
  {
    name: "Cross-Platform Ride-Hailing Mobile App",
    blurb: "Built with React Native (Expo) and a Python backend for real-time ride matching and dispatch.",
    status: "In development · private code, live walkthrough on request",
    skills: ["React Native (Expo)", "Python", "REST APIs", "JavaScript (ES6+)"],
  },
  {
    name: "Spaza Stock — Offline-First POS & Inventory App",
    blurb:
      "Mobile inventory counting, point-of-sale, credit book and multi-store stock-linking app for spaza shops and mini-markets. Works offline and syncs to a Python (FastAPI) and MySQL backend.",
    skills: ["React Native (Expo)", "SQLite", "Python", "FastAPI", "SQL", "MySQL", "REST APIs", "JavaScript (ES6+)"],
    link: { href: "/spaza/", label: "Live web app" },
  },
  {
    name: "Algorithmic Trading & Automation Pipeline",
    blurb:
      "Automated multi-timeframe Floor Pivot Point and hedged-grid trading system integrating MetaTrader 5 (MT5), Python, local LLMs (AnythingLLM), Obsidian knowledge bases, and Telegram bot controls. Its approval and risk-gate ideas grew into the FX Trading Assistant.",
    skills: ["Python", "REST APIs"],
    status: "Private research system · walkthrough on request",
    link: { href: "/work/fx-assistant", label: "See the FX Assistant it led to" },
  },
  {
    name: "iammasterheavenly Interactive Web Suite",
    blurb: "Custom React and Python web hub hosting interactive calculators and omnichannel AI chat assistants.",
    skills: ["React.js", "Python", "FastAPI", "Tailwind CSS", "JavaScript (ES6+)", "HTML5", "CSS3", "REST APIs", "PostgreSQL", "Cloudflare", "Render", "Git", "GitHub"],
    link: { href: "/", label: "This website" },
  },
];

export const EDUCATION = [
  {
    title: "Diploma in Information Technology (NQF Level 6)",
    org: "Damelin · 2021",
    detail: "Software Development, Web Development, Database Systems, Networking, Information Security, Systems Analysis & Design",
  },
  { title: "Certificate in Basic Bookkeeping", org: "Siyabonga Africa · 2023", detail: null },
  { title: "National Senior Certificate (Matric, NQF Level 4)", org: "Masibambane Senior Secondary School · 2016", detail: null },
  { title: "10-Tonne (10t) Forklift Operator License", org: null, detail: null },
  { title: "IEC Electoral Officer Training, incl. Cyber Security Course", org: "Electoral Commission of South Africa · 2026", detail: "All voting-station roles, special votes, counting and results procedures" },
];

// Only skills used in shipped work go in the main groups. Languages and platforms met in the Damelin IT
// diploma but not yet used in a project sit under "Coursework" so an employer can tell the two apart.
export const SKILLS = {
  "Languages & Frameworks": [
    "JavaScript (ES6+)", "TypeScript", "Python", "React.js", "React Native (Expo)", "Node.js", "Express",
    "FastAPI", "HTML5", "CSS3", "Tailwind CSS", "Bootstrap",
  ],
  "Databases & Cloud/Tools": [
    "SQL", "MySQL", "PostgreSQL", "SQLite", "REST APIs", "Git", "GitHub", "Docker", "Cloudflare", "Render",
    "Visual Studio", "VS Code", "Microsoft 365",
  ],
  "Coursework (not yet used in a shipped project)": ["Java", "C#", "VB.NET", "C++", "ASP.NET", "AWS", "Azure DevOps"],
  "Admin & Creative Tools": ["MS Word", "MS Excel", "MS Outlook", "Google Forms", "Jotform", "FL Studio", "Virtual DJ", "Cubase"],
};

// Referees and short quotes. Add only with the person's permission, e.g.
// { name: "…", role: "…", org: "…", quote: "…" }. Quotes also show in the homepage "Hire me" section.
// While this list is empty the CV says "References available on request".
export const REFERENCES = [];

export const SPOKEN = [
  "English (Fluent)", "isiZulu (Fluent)", "isiXhosa (Fluent)", "Sesotho (Proficient)", "Sepedi (Proficient)",
  "Afrikaans (Conversational)", "Japanese (Conversational)", "Korean (Conversational)",
];

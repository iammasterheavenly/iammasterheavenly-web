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
};

export const SUMMARY =
  "Versatile Full-Stack Software & Web Developer and Founder & Director of iammasterheavenly (Pty) Ltd. " +
  "I build modern web and mobile products end to end — React and React Native (Expo) front ends, Python and " +
  "Node.js back ends, REST API integrations such as PayFast and Mailchimp, role-based access control and " +
  "structured QA testing. Behind the code sits a proven background in administration, operations, customer " +
  "service and financial/algorithmic systems, so I deliver software that fits how a business really runs: " +
  "reliable, well-documented and built around the people who use it.";

export const EXPERIENCE = [
  {
    role: "Full-Stack Software & Web Developer Intern",
    org: "E-Africa Telecoms (Africa Telecommunications)",
    orgHref: "https://eafricatelecoms.co.za/",
    dates: "November 2026 – Present",
    tracks: ["tech"],
    points: [
      "Develop and maintain the Black Agricultural Commodities Federation (BACF) dual-dashboard farmer portal and bacf.africa website.",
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
    role: "Receptionist & Security Officer",
    org: "EC College",
    dates: "Until November 2026",
    tracks: ["ops"],
    points: [
      "Managed front-desk reception, visitor access control, campus security monitoring, and daily administrative support.",
    ],
  },
  {
    role: "Election Voting Center & Counting Official",
    org: "Electoral Commission of South Africa (IEC)",
    dates: "November 2026",
    tracks: ["ops"],
    points: [
      "Completed official IEC training and executed voter verification, ballot administration, and vote counting operations during the November 2026 municipal elections.",
    ],
  },
  {
    role: "Web & Domain Administrator (Freelance/Project)",
    org: "South African Welders Association (sawa.africa)",
    dates: "2026",
    tracks: ["tech", "ops"],
    points: [
      "Managed domain registration, web hosting, site updates, and digital membership administrative workflows.",
    ],
  },
  {
    role: "Administrator & Receptionist",
    org: "Njomane & Mkholo Trading",
    dates: "February 2022 – February 2023",
    tracks: ["ops"],
    points: [
      "Handled office administration, front-desk reception, client inquiries, record-keeping, and daily operational coordination.",
    ],
  },
  {
    role: "ICT Educator's Assistant",
    org: "Department of Education",
    dates: null,
    tracks: ["tech"],
    points: [
      "Assisted educators and students with classroom ICT integration, hardware/software troubleshooting, and digital literacy support.",
    ],
  },
  {
    role: "Delivery Driver & 10-Tonne Forklift Operator",
    org: "Mount Fletcher Logistics",
    dates: null,
    tracks: ["ops"],
    points: [
      "Executed commercial deliveries and operated heavy-duty 10-tonne forklifts for warehouse loading, unloading, and stock movement.",
    ],
  },
  {
    role: "Sales Consultant",
    org: "Godz Eye Marketing",
    dates: null,
    tracks: ["ops"],
    points: ["Drove direct customer acquisition, product presentations, and sales target execution."],
  },
  {
    role: "Petrol Attendant & Cashier",
    org: "Caltex Service Station",
    dates: null,
    tracks: ["ops"],
    points: [
      "Delivered forecourt customer service, fuel dispensing, point-of-sale cash/card transactions, and shift reconciliations.",
    ],
  },
];

// `skills` link each project to skill tags, so clicking a tag highlights the projects that use it.
export const PROJECTS = [
  {
    name: "Ultimate Connect — Local Business Discovery App",
    blurb:
      "Location-based business discovery platform for Brakpan: interactive map, business profiles, owner dashboard with analytics, admin approvals, and a Supabase (PostgreSQL) backend with role-based security. Built by iammasterheavenly.",
    skills: ["React Native (Expo)", "JavaScript (ES6+)", "React.js", "SQL", "REST APIs", "Git", "GitHub"],
    link: { href: "https://iammasterheavenly.github.io/ultimate-connect-web/", label: "Live web app" },
  },
  {
    name: "BACF Farmer Portal & Conference Platform",
    blurb:
      "Built during my internship at E-Africa Telecoms (an E-Africa Telecoms client project, not an iammasterheavenly project). Full-stack farmer portal and conference platform for the Black Agricultural Commodities Federation: registration and payments, bulk SMS and email (Clickatell, Mailchimp), invoices, staff roles and audit logs, and a check-in page with cash at the door and an attendance register, built for its 2nd International Conference (25–26 November 2026).",
    skills: ["JavaScript (ES6+)", "React.js", "Node.js", "REST APIs", "SQL", "MySQL", "Git"],
    link: { href: "/work/bacf", label: "Read the case study" },
  },
  {
    name: "Cross-Platform Ride-Hailing Mobile App",
    blurb: "Built with React Native (Expo) and a Python backend for real-time ride matching and dispatch.",
    skills: ["React Native (Expo)", "Python", "REST APIs", "JavaScript (ES6+)"],
  },
  {
    name: "Spaza Stock — Offline-First POS & Inventory App",
    blurb:
      "Mobile inventory counting, point-of-sale, credit book and multi-store stock-linking app for spaza shops and mini-markets. Works offline and syncs to a Python (FastAPI) and MySQL backend.",
    skills: ["React Native (Expo)", "SQLite", "Python", "SQL", "MySQL", "REST APIs", "JavaScript (ES6+)"],
    link: { href: "/spaza/", label: "Live web app" },
  },
  {
    name: "Algorithmic Trading & Automation Pipeline",
    blurb:
      "Automated multi-timeframe Floor Pivot Point and hedged-grid trading system integrating MetaTrader 5 (MT5), Python, local LLMs (AnythingLLM), Obsidian knowledge bases, and Telegram bot controls.",
    skills: ["Python", "REST APIs"],
  },
  {
    name: "iammasterheavenly Interactive Web Suite",
    blurb: "Custom React and Python web hub hosting interactive calculators and omnichannel AI chat assistants.",
    skills: ["React.js", "Python", "Tailwind CSS", "JavaScript (ES6+)", "HTML5", "CSS3", "REST APIs", "Git", "GitHub"],
    link: { href: "/", label: "This website" },
  },
];

export const EDUCATION = [
  {
    title: "Diploma in Information Technology",
    org: "Damelin",
    detail: "Software Development, Web Development, Database Systems, Networking, Information Security, Systems Analysis & Design",
  },
  { title: "Certificate in Basic Bookkeeping", org: null, detail: null },
  { title: "10-Tonne (10t) Forklift Operator License", org: null, detail: null },
];

export const SKILLS = {
  "Languages & Frameworks": [
    "Java", "Python", "C#", "VB.NET", "C++", "JavaScript (ES6+)", "HTML5", "CSS3", "React.js",
    "React Native (Expo)", "Node.js", "ASP.NET", "Tailwind CSS", "Bootstrap",
  ],
  "Databases & Cloud/Tools": [
    "SQL", "MySQL", "SQLite", "REST APIs", "Git", "GitHub", "AWS", "Azure DevOps", "Visual Studio", "VS Code", "Microsoft 365",
  ],
};

export const SPOKEN = ["English", "isiXhosa", "isiZulu", "Afrikaans", "Sepedi", "Sesotho", "Japanese", "South Korean"];

// Case study: BACF Farmer Portal, website and conference platform (/work/bacf).
// Facts only, from the work log (13 – 26 November 2026). Screenshots use sample data or public pages.

export const BACF = {
  title: "BACF Farmer Portal & Conference Platform",
  client: "Black Agricultural Commodities Federation (BACF)",
  role: "Full-Stack Software & Web Developer Intern at E-Africa Telecoms",
  employer: "E-Africa Telecoms",
  employerHref: "https://eafricatelecoms.co.za/",
  period: "November 2026",
  summary:
    "BACF is a federation of Black agricultural commodity organisations in South Africa. I develop and maintain its Farmer Portal (a dual dashboard for farmers and staff) and work on the bacf.africa website. In November 2026 I shipped the tools BACF needed for its 2nd International Conference & Awareness Workshop on Sweet Sorghum & Sugarcane (25–26 November, DLRRD Auditorium, Pretoria): registration and payments, bulk SMS and email, invoices, staff management, a check-in page for the door, and the live online stream.",
  stats: [
    { value: "33", label: "releases to the live portal in 2 weeks" },
    { value: "45+", label: "features, fixes and operations delivered" },
    { value: "141", label: "farmers reached by conference reminders and programme" },
    { value: "37", label: "speakers and delegates on the check-in free list" },
  ],
  stack: ["React", "Node.js / Express", "Sequelize", "MySQL", "Tailwind CSS", "Railway", "Clickatell SMS", "Mailchimp", "PayFast", "WordPress", "Microsoft Teams"],
};

// [heading, [points]]
export const BACF_AREAS = [
  {
    title: "Conference check-in (Reception)",
    tag: "Built for the event",
    points: [
      "One search by name, phone or reference across speakers, delegates, registrations, staff and every farmer on the portal.",
      "Each person shows as Speaker, Delegate, BACF staff or Farmer, with a clear green / amber answer: let in, or ask for proof of payment.",
      "Proof of payment seen at the door, or cash paid at the door, flagged differently for finance, with a daily cash total.",
      "One card per person, even when a speaker is also a farmer or staff member on the portal.",
      "Daily attendance register, downloadable as CSV, that flags people who paid but did not attend.",
    ],
  },
  {
    title: "Registration & payments",
    tag: "Events",
    points: [
      "Conference registration with live payment status, proof-of-payment review and a venue access list for security.",
      "International farmers can register with a passport or foreign ID; ID and phone numbers are checked against the chosen country.",
      "Branded PDF invoices with bank details for members and people who are not on the portal.",
      "Activation emails fixed (proper sender, 7-day links, self-service resend) on the morning the problem was reported.",
    ],
  },
  {
    title: "Bulk SMS & email",
    tag: "Messaging",
    points: [
      "SMS through the Clickatell API with live credit status and accurate SMS part counts.",
      "Messages can be scheduled for later; scheduled SMS only go to farmers who have not activated their accounts.",
      "Staff are left out of every bulk farmer message, and every send is recorded in the audit log.",
      "Conference reminders to 81 farmers at 06:05 and 06:15, and the programme to 60 verified farmers.",
    ],
  },
  {
    title: "Staff, roles & security",
    tag: "Admin",
    points: [
      "Team & departments: staff list, departments, staff references and Excel download (ID numbers optional and logged).",
      "Super admin, admin, department admin and read-only support roles, with two-step sign-in.",
      "Staff can switch to their own farmer profile; temporary staff (ushers, speakers) get event access that ends by itself.",
      "Audit log for staff actions, messages and registrations; POPIA-minded handling of ID numbers.",
    ],
  },
  {
    title: "bacf.africa website",
    tag: "WordPress",
    points: [
      "Conference section on the home page with the invitation video, a live countdown and Register Now, built after a design mock-up for management.",
      "Compressed the conference video from 137 MB to about 11 MB for the web, and replaced it with an updated version.",
      "Backups of the home page before every change.",
    ],
  },
  {
    title: "Live event & operations",
    tag: "Conference days",
    points: [
      "Camera operator, and set up the BACF-branded Microsoft Teams meeting so people could join the conference live on both days.",
      "Worked with the receptionist to make registration at the door easier, and built the check-in page for it.",
      "Daily, weekly and monthly reports to management; a support manual and a staff roles guide.",
    ],
  },
];

export const BACF_SHOTS = [
  { src: "/portfolio/bacf/website-home.jpg", alt: "bacf.africa home page with the conference section", caption: "bacf.africa – conference section with video, countdown and Register Now (live site)." },
  { src: "/portfolio/bacf/registrations.jpg", alt: "Registrations and payments screen", caption: "Registrations & payments, with staff exempt and the venue access list (sample data)." },
  { src: "/portfolio/bacf/reception-cash.jpg", alt: "Reception check-in with a cash payment", caption: "Reception at the door: proof of payment seen, or cash now (sample data).", phone: true },
  { src: "/portfolio/bacf/reception-speaker.jpg", alt: "Reception check-in for a speaker", caption: "A speaker on the free list: green, no payment needed.", phone: true },
  { src: "/portfolio/bacf/event-staff.jpg", alt: "Event staff page on a phone", caption: "Event staff page for temporary ushers and speakers (sample data).", phone: true },
  { src: "/portfolio/bacf/invoice.jpg", alt: "BACF invoice PDF", caption: "Branded invoice PDF with bank details (sample data).", phone: true },
  { src: "/portfolio/bacf/messaging-schedule.jpg", alt: "Scheduled SMS screen", caption: "Scheduled SMS, locked to unverified farmers, staff left out." },
  { src: "/portfolio/bacf/teams-calendar.jpg", alt: "Microsoft Teams calendar with the conference meeting", caption: "The conference Teams meeting on 25 and 26 November." },
];

export const BACF_TIMELINE = [
  { when: "13 Nov", what: "Passport and foreign ID registration for international farmers." },
  { when: "14–15 Nov", what: "Conference section and video on the bacf.africa home page; nationality-aware ID and phone checks." },
  { when: "16–19 Nov", what: "Team & departments, staff roles and two-step sign-in, registrations & payments, venue access list, event staff pages." },
  { when: "20 Nov", what: "Bulk SMS through Clickatell, including SMS to staff and paid members." },
  { when: "23 Nov", what: "Activation email fix, invoices, scheduled sending, South Africa as the default country." },
  { when: "24 Nov", what: "Conference reminders and programme sent; staff left out of bulk sends; audit log for messages; Teams meeting set up." },
  { when: "25 Nov", what: "Conference day 1: camera and Teams live stream; Reception check-in page built with cash at the door." },
  { when: "26 Nov", what: "Conference day 2: Reception for all temporary staff; staff access fixes." },
];

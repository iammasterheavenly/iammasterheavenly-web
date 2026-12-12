// Services and packages shown on /services. Edit prices here once.
// price: null shows "Free quote"; set a number (Rands, VAT excluded) to show "From R…".
export const SERVICES = [
  {
    id: "starter_site",
    title: "Starter business website",
    for: "Salons, plumbers, caterers, tutors, driving schools and other local businesses",
    price: null,
    points: [
      "A fast, mobile-first page with your services, prices, photos and hours",
      "WhatsApp and call buttons, plus an enquiry form",
      "Google Business Profile set-up so you show on Google Maps",
      "Low-cost hosting on Cloudflare, with SSL included",
    ],
    demo: { href: "/#calculator", label: "See a live site we built" },
  },
  {
    id: "ai_assistant",
    title: "WhatsApp & website AI assistant",
    for: "Businesses that answer the same questions every day",
    price: null,
    points: [
      "Answers questions about your prices, hours and services, day and night",
      "Hands the chat to you when a customer is ready to buy",
      "Works on your website, WhatsApp, Telegram or Messenger",
    ],
    demo: { href: "/#ai", label: "Try the AI assistant" },
  },
  {
    id: "tracesa",
    title: "TraceSA for shops",
    for: "Spaza shops, mini-markets and suppliers",
    price: null,
    points: [
      "Stock counts, sales and deliveries by barcode, even with no signal",
      "Expiry traffic light and an inspection log for compliance",
      "Credit book with WhatsApp payment reminders",
    ],
    demo: { href: "/tracesa/", label: "Open the TraceSA demo" },
  },
  {
    id: "web_app",
    title: "Web apps & online systems",
    for: "Bookings, orders, client portals, dashboards and calculators",
    price: null,
    points: [
      "Built with React and Python FastAPI, so it loads fast and costs little to run",
      "Logins, two-factor security, reports and downloads (Excel and PDF)",
      "POPIA-friendly by design",
    ],
    demo: { href: "/fx-demo/", label: "Try the FX Assistant demo" },
  },
  {
    id: "ngo_site",
    title: "NGO, church & community websites",
    for: "Non-profits, youth programmes, ministries and co-ops",
    price: null,
    points: [
      "Your story, programmes and events on one clear site",
      "Donate, volunteer and sign-up forms",
      "Sermon or video page and a WhatsApp prayer-request or help line",
    ],
    demo: { href: "/founder", label: "See the vlog page" },
  },
  {
    id: "virtual_assistant",
    title: "Virtual assistant support",
    for: "Busy owners who need admin help",
    price: null,
    points: [
      "Email and diary management, documents and reports",
      "Customer follow-ups and data capture",
    ],
    demo: { href: "/#va", label: "What the VA service covers" },
  },
];

export const STEPS = [
  ["Tell us what you need", "Send the form below or WhatsApp Master. It takes two minutes."],
  ["Get a free mock-up", "We show you what your site or app could look like before you pay anything."],
  ["Approve and go live", "You get a fixed quote. Once you approve it, we build it and put it online."],
];

export function priceLabel(price) {
  return typeof price === "number" ? `From R${price.toLocaleString("en-ZA")}` : "Free quote";
}

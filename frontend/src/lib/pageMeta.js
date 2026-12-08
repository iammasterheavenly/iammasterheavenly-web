// Page titles and link-preview text for each public page.
// Used in the browser (tab titles) and by the Cloudflare Pages Functions in /functions, which write these
// into the HTML before it is sent, so WhatsApp, LinkedIn and email previews show the right name and text.
// Keep this file free of browser-only code: it also runs on Cloudflare.

export const SITE_URL = "https://iammasterheavenly-web.pages.dev";
const NAME = "Ndikho Master Ndzima";

export const PAGE_META = {
  "/": {
    title: "iammasterheavenly (Pty) Ltd | Websites, web apps & AI assistants · founded by Ndikho Master Ndzima",
    description:
      "iammasterheavenly (Pty) Ltd (Enterprise No. 2026/716018/07), founded by Ndikho Master Ndzima. South African full-stack web development, custom AI chat assistants, trading robots, free calculators and faith-inspired e-books. Hiring? See the case studies and CV.",
    image: "/og/company.jpg",
  },
  "/cv": {
    title: `${NAME} | CV · Full-Stack Software & Web Developer`,
    description:
      "CV of Ndikho Master Ndzima: full-stack developer intern at E-Africa Telecoms and founder of iammasterheavenly (Pty) Ltd. React, Node.js, Python, PostgreSQL. Brakpan, Gauteng.",
    image: "/og/master.jpg",
  },
  "/work/eafrica-crm": {
    title: `E-Africa CRM case study | ${NAME}`,
    description:
      "How Ndikho Master Ndzima built E-Africa Telecoms' staff workspace, CRM and invoicing system: department isolation, mandatory 2FA, an append-only audit log and 117 automated tests.",
    image: "/og/eafrica-crm.jpg",
  },
  "/work/bacf": {
    title: `BACF Farmer Portal case study | ${NAME}`,
    description:
      "How Ndikho Master Ndzima shipped 33 releases in 2 weeks to the BACF Farmer Portal: conference registration and PayFast payments, bulk SMS and email, invoices and door check-in.",
    image: "/og/bacf.jpg",
  },
  "/work/fx-assistant": {
    title: `FX Trading Assistant case study | ${NAME}`,
    description:
      "A forex trading assistant by Ndikho Master Ndzima: a Python strategy engine and risk gate for two MetaTrader 5 accounts, phone approvals and a read-only AI auditor. 68 automated tests.",
    image: "/portfolio/fx-assistant/og.jpg",
  },
  "/founder": {
    title: `Master | Founder of iammasterheavenly (Pty) Ltd`,
    description: "Ndikho Master Ndzima (Master), founder of iammasterheavenly (Pty) Ltd: photos, vlog and the story behind the company.",
    image: "/og/master.jpg",
  },
};

/** Meta for a path, ignoring a trailing slash. Vlog posts share the founder page's preview. */
export function metaFor(pathname) {
  const path = pathname.replace(/\/+$/, "") || "/";
  if (path.startsWith("/founder/")) return PAGE_META["/founder"];
  return PAGE_META[path] || null;
}

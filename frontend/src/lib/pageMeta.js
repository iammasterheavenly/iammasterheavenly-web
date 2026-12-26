// Page titles and link-preview text for each public page.
// Used in the browser (tab titles) and by the Cloudflare Pages Functions in /functions, which write these
// into the HTML before it is sent, so WhatsApp, LinkedIn and email previews show the right name and text.
// Keep this file free of browser-only code: it also runs on Cloudflare.

import { SERVICES } from "../content/services.js";

export const SITE_URL = "https://iammasterheavenly.co.za";
const NAME = "Ndikho Master Ndzima";

export const PAGE_META = {
  "/": {
    title: "iammasterheavenly | Custom Software, Mobile Apps & WhatsApp AI Automation in Gauteng & SA",
    description:
      "Custom React web apps, offline-first systems, and 24/7 WhatsApp & Telegram AI assistants built in South Africa. Transparent pricing and rapid delivery.",
    image: "/og-image.png",
  },
  "/start-project": {
    title: "Start Your Project | iammasterheavenly — Web Apps, WhatsApp Bots & Business Systems",
    description:
      "Tell us what you need in 60 seconds: website, web or mobile app, WhatsApp/AI bot or custom business system. Quotes in ZAR from Brakpan, Gauteng, with 10% off every package.",
    image: "/og-image.png",
  },
  "/showcase": {
    title: "Our Work | Apps, CRMs & Platforms You Can Try | iammasterheavenly",
    description:
      "Real software built in Brakpan, South Africa: a business discovery app, offline stock system, CRM and invoicing, member portal and trading software. Open the live demos.",
    image: "/og-image.png",
  },
  "/privacy": {
    title: "Privacy Policy | iammasterheavenly",
    description: "What personal information iammasterheavenly (Pty) Ltd collects, why, who handles it and your rights under POPIA.",
    image: "/og-image.png",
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

PAGE_META["/verify-prep"] = {
  title: "Verification checklist | iammasterheavenly",
  description: "Private launch and Google Business Profile verification checklist.",
  image: "/og-image.png",
};

// Service and area landing pages take their titles and descriptions from content/services.js.
for (const [path, s] of Object.entries(SERVICES)) {
  PAGE_META[path] = { title: s.title, description: s.description, image: "/og-image.png" };
}

/** Meta for a path, ignoring a trailing slash. Vlog posts share the founder page's preview. */
export function metaFor(pathname) {
  const path = pathname.replace(/\/+$/, "") || "/";
  if (path.startsWith("/founder/")) return PAGE_META["/founder"];
  return PAGE_META[path] || null;
}

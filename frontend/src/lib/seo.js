// Tiny page-level head manager: one canonical domain for every path (so the .pages.dev copy never
// splits SEO authority) plus per-page titles and descriptions.
import { PAGE_META } from "./pageMeta.js";

export const SITE_URL = "https://iammasterheavenly.co.za";
export const DEFAULT_TITLE = "iammasterheavenly | Custom Software, Mobile Apps & WhatsApp AI Automation in Gauteng & SA";
export const DEFAULT_DESCRIPTION =
  "Custom React web apps, offline-first systems, and 24/7 WhatsApp & Telegram AI assistants built in South Africa. Transparent pricing and rapid delivery.";

const PAGES = {
  "/start-project": {
    title: "Start Your Project | iammasterheavenly — Web Apps, WhatsApp Bots & Business Systems",
    description: "Tell us what you need in 60 seconds: website, web or mobile app, WhatsApp/AI bot or custom business system. Quotes in ZAR from Brakpan, Gauteng.",
  },
  "/verify-prep": {
    title: "Verification checklist | iammasterheavenly",
    description: "Private launch and Google Business Profile verification checklist.",
    robots: "noindex, nofollow",
  },
};

function setMeta(selector, attr, value) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement(selector.startsWith("link") ? "link" : "meta");
    const [, key, name] = selector.match(/\[(\w+)="([^"]+)"\]/);
    el.setAttribute(key, name);
    document.head.appendChild(el);
  }
  el.setAttribute(attr, value);
}

export function applyPageSeo(path) {
  const clean = path && path !== "/" ? path.replace(/\/+$/, "") : "/";
  const page = PAGES[clean] || PAGE_META[clean];
  const url = SITE_URL + (clean === "/" ? "/" : clean);
  setMeta('link[rel="canonical"]', "href", url);
  setMeta('meta[property="og:url"]', "content", url);
  if (page) {
    document.title = page.title;
    setMeta('meta[name="description"]', "content", page.description);
    setMeta('meta[property="og:title"]', "content", page.title);
    setMeta('meta[property="og:description"]', "content", page.description);
  }
  setMeta('meta[name="robots"]', "content", page?.robots || "index, follow");
}

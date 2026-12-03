/*!
 * iammasterheavenly Fuel & Distance Calculator
 * Copyright (c) 2026 iammasterheavenly (Pty) Ltd (Enterprise No. 2026/716018/07). All rights reserved.
 * SPDX-License-Identifier: LicenseRef-iammasterheavenly-Proprietary
 * Proprietary and confidential — viewing only. Copying, modifying, embedding or commercial use requires a
 * written licence. See LICENSE-FUEL-CALCULATOR.md · Licensing: WhatsApp 067 276 6216.
 */
// Anonymous, POPIA-friendly usage analytics.
// * Sends only: event name, page path, a random per-tab ID (not linked to you), and — for calculator
//   runs — which calculator options were used. No IP, location, names, emails or typed values.
// * Respects the browser's "Do Not Track" setting.
// * Never blocks the page: uses navigator.sendBeacon (or a keepalive fetch) and ignores all errors.
// Requests go to the same origin (/api/...) — on Cloudflare Pages a small proxy function forwards
// them to the API and strips visitor IP headers; in local dev Vite proxies /api to localhost:8000.

const ENDPOINT = "/api/analytics/track";
const SESSION_KEY = "imh.anon.sid";

function doNotTrack() {
  try {
    return navigator.doNotTrack === "1" || window.doNotTrack === "1";
  } catch {
    return false;
  }
}

function sessionId() {
  try {
    let id = sessionStorage.getItem(SESSION_KEY);
    if (!id) {
      id = crypto.randomUUID().replace(/-/g, "");
      sessionStorage.setItem(SESSION_KEY, id);
    }
    return id;
  } catch {
    // Storage blocked (private mode etc.): use a per-page-load ID.
    window.__imhSid ||= Math.random().toString(36).slice(2) + Date.now().toString(36);
    return window.__imhSid;
  }
}

function send(payload) {
  if (doNotTrack()) return;
  try {
    const body = JSON.stringify(payload);
    if (navigator.sendBeacon && navigator.sendBeacon(ENDPOINT, new Blob([body], { type: "application/json" }))) return;
    fetch(ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true }).catch(() => {});
  } catch {
    /* analytics must never break the site */
  }
}

/** Record a page view for the current path (query string and #hash are not sent). */
export function trackPageView(path = window.location.pathname) {
  send({ event: "page_view", path, session_id: sessionId() });
}

const sentRuns = new Set();
/**
 * Record a calculator run. `signature` describes the calculation (distance, consumption, options…)
 * and is only used locally to skip repeats in the same tab — it is never sent.
 */
export function trackCalculatorRun(meta, signature = JSON.stringify(meta)) {
  const key = signature;
  if (sentRuns.has(key)) return;
  sentRuns.add(key);
  send({ event: "calculator_run", path: window.location.pathname, session_id: sessionId(), meta });
}

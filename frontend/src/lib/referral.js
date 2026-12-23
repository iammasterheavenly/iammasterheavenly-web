// Remembers a referral code from a shared link (/?ref=CODE) so it is sent with the visitor's project request.
const KEY = "imh_ref";
const VALID = /^[A-Z0-9]{2,8}-[A-Z0-9]{3,6}$/;

export function captureReferral() {
  try {
    const code = (new URLSearchParams(window.location.search).get("ref") || "").trim().toUpperCase();
    if (VALID.test(code)) localStorage.setItem(KEY, code);
  } catch { /* storage blocked: ignore */ }
}

export function storedReferral() {
  try { return localStorage.getItem(KEY) || ""; } catch { return ""; }
}

export const referralLink = (code) => `https://iammasterheavenly.co.za/?ref=${encodeURIComponent(code)}`;

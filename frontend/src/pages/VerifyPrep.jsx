import { useEffect, useState } from "react";
import { COMPANY } from "../lib/company.js";

// Private, unlisted checklist (noindex) for Google Business Profile verification and launch.
// Ticks are saved in this browser only (localStorage); nothing is sent anywhere.
const STORE_KEY = "iammh_verify_prep_v1";

const SECTIONS = [
  {
    title: "1. Google Business Profile setup",
    items: [
      ["gbp-name", `Business name is exactly "${COMPANY.shortName}", the same as the website header, logo and invoices`],
      ["gbp-sab", "Service-area business: \"Show business address\" is OFF (street address hidden), service areas Brakpan, Ekurhuleni, Gauteng, Johannesburg, Pretoria"],
      ["gbp-cat", "Primary category Software company; extra categories Website designer and Internet marketing service added"],
      ["gbp-contact", "Phone 067 276 6216 and website https://iammasterheavenly.co.za match the site footer"],
      ["gbp-hours", "Hours match the site: Mon–Fri 17:00–21:00, Saturday closed, Sunday 14:00–21:00"],
      ["gbp-desc", "Description mentions remote delivery across Africa and worldwide (no phone numbers or links in it)"],
      ["gbp-photos", "Logo, cover photo and 3+ real work photos uploaded"],
    ],
  },
  {
    title: "2. CIPC documents (privacy first)",
    items: [
      ["cipc-copy", "Have the CIPC registration certificate (COR14.3) ready, on paper or on screen"],
      ["cipc-redact", "Cover or redact director ID numbers, date of birth and residential address before it goes on camera; keep company name and enterprise no. 2026/716018/07 visible"],
      ["cipc-match", "Company name on the certificate matches \"iammasterheavenly (Pty) Ltd\" on the website footer"],
    ],
  },
  {
    title: "3. Verification video (60–90 s, one continuous take, no edits)",
    items: [
      ["vid-street", "Start outside: a street sign or landmark that shows you are in Brakpan (no need to show the house number)"],
      ["vid-walk", "Walk in without cutting, straight to the workspace"],
      ["vid-tools", "Show the tools of the trade: laptop or PC with the iammasterheavenly website or a client project open, phone with WhatsApp Business"],
      ["vid-brand", "Show branding: the logo on screen, a business card, invoice or sticker if you have one"],
      ["vid-proof", "Proof you manage the business: the redacted CIPC certificate, then log in to the founder portal or the Google Business Profile on screen"],
      ["vid-upload", "Upload in Google: search \"my business\" → Get verified → record the video; good light, steady phone, no music"],
    ],
  },
  {
    title: "4. Domain email",
    items: [
      ["mail-receive", `${COMPANY.email} receives mail (send yourself a test from Gmail)`],
      ["mail-send", "Replies from master@ arrive in Gmail's inbox, not spam (SPF and DKIM set in Zoho)"],
      ["mail-zoho", "Keep Zoho Mail's MX records in Cloudflare DNS. Don't turn on Cloudflare Email Routing for this domain: it replaces the MX records and would stop the Zoho inbox"],
    ],
  },
  {
    title: "5. Website consistency",
    items: [
      ["web-footer", "Footer shows iammasterheavenly (Pty) Ltd, CIPC registered, Brakpan • Ekurhuleni • Gauteng • Remote Worldwide, master@ and the hours"],
      ["web-search", "Search Google for \"iammasterheavenly\": site name, logo and description look right (can take a few weeks after changes)"],
      ["web-console", "Google Search Console: domain verified and sitemap https://iammasterheavenly.co.za/sitemap.xml submitted"],
    ],
  },
];

const ALL = SECTIONS.flatMap((s) => s.items.map(([id]) => id));

function load() {
  try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; } catch { return {}; }
}

export default function VerifyPrep() {
  const [done, setDone] = useState(load);
  useEffect(() => {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(done)); } catch { /* storage blocked */ }
  }, [done]);

  const count = ALL.filter((id) => done[id]).length;
  const toggle = (id) => setDone((d) => ({ ...d, [id]: !d[id] }));

  return (
    <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-widest text-gold">Private checklist · not listed on Google</p>
      <h1 className="mt-2 text-3xl font-black text-white">Verification &amp; launch checklist</h1>
      <p className="mt-3 text-zinc-400">
        For getting {COMPANY.name} verified on Google Business Profile. Ticks are saved on this device only.
      </p>

      <div className="mt-6 flex items-center gap-4">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-edge" role="progressbar" aria-valuemin={0} aria-valuemax={ALL.length} aria-valuenow={count}>
          <div className="h-full origin-left bg-gold transition-transform" style={{ transform: `scaleX(${count / ALL.length})` }} />
        </div>
        <p className="shrink-0 text-sm font-semibold text-zinc-300">{count} / {ALL.length}</p>
      </div>

      {SECTIONS.map((s) => (
        <div key={s.title} className="mt-8 rounded-2xl border border-edge bg-panel p-5">
          <h2 className="text-lg font-bold text-white">{s.title}</h2>
          <ul className="mt-4 space-y-3">
            {s.items.map(([id, text]) => (
              <li key={id}>
                <label className="flex cursor-pointer gap-3 text-sm leading-relaxed">
                  <input type="checkbox" checked={!!done[id]} onChange={() => toggle(id)}
                    className="mt-1 h-4 w-4 shrink-0 accent-[#d4af37]" />
                  <span className={done[id] ? "text-zinc-500 line-through" : "text-zinc-300"}>{text}</span>
                </label>
              </li>
            ))}
          </ul>
        </div>
      ))}

      <button type="button" onClick={() => { if (window.confirm("Clear all ticks on this device?")) setDone({}); }}
        className="mt-8 text-sm text-zinc-500 underline underline-offset-4 hover:text-gold">
        Clear all ticks
      </button>
    </section>
  );
}

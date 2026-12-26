import SoundToggle from "./SoundToggle.jsx";
import { COMPANY, WHATSAPP_DISPLAY, whatsappLink } from "../lib/company.js";

export default function Footer() {

  return (
    <footer id="about" className="border-t border-edge bg-panel/60">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-3">
            <img src="/brand/mark-dark.svg" alt="" width="44" height="44" className="h-11 w-11" />
            <div>
              <p className="text-lg font-extrabold tracking-wide text-white">iammasterheavenly</p>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">For your heavenly solutions</p>
            </div>
          </div>
          <p className="mt-1 text-sm text-zinc-400">{COMPANY.name} · Enterprise No. {COMPANY.enterpriseNo}</p>
          <p className="mt-3 inline-flex flex-wrap items-center gap-x-2 gap-y-1 rounded-lg border border-gold/30 bg-gold/5 px-3 py-1.5 text-xs font-semibold text-gold">
            <span aria-hidden="true">✓</span> Registered with CIPC (South Africa)
            <span className="text-zinc-500" aria-hidden="true">|</span>
            <span title="CIPC EME B-BBEE certificate, 135% procurement recognition, valid to 6 September 2027">
              <span aria-hidden="true">✓</span> B-BBEE Level 1 Contributor
            </span>
            <span className="text-zinc-500" aria-hidden="true">|</span>
            <span className="text-zinc-300">{COMPANY.serviceArea.join(" • ")}</span>
          </p>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-zinc-400">
            A South African full-stack software and web development studio, remote virtual assistant service and AI assistant
            builder, founded by Master.
          </p>
          <a href={whatsappLink()} target="_blank" rel="noopener noreferrer"
            className="mt-5 inline-flex items-center gap-2 rounded-lg border border-emerald-500/50 bg-emerald-500/10 px-4 py-2 text-sm font-semibold text-emerald-300 transition hover:bg-emerald-500/20">
            WhatsApp Master · {WHATSAPP_DISPLAY}
          </a>
        </div>

        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-zinc-300">Explore</p>
          <ul className="mt-4 space-y-2 text-sm text-zinc-400">
            <li><a href="/#calculator" className="hover:text-gold">Petrol &amp; Trip Calculator</a></li>
            <li><a href="/#tools" className="hover:text-gold">Quote &amp; Savings Calculators</a></li>
            <li><a href="/#scripture" className="hover:text-gold">Scripture of the Day</a></li>
            <li><a href="/showcase" className="hover:text-gold">Our Work</a></li>
            <li><a href="/#refer" className="hover:text-gold">Refer &amp; Earn</a></li>
            <li><a href="/#pricing" className="hover:text-gold">Packages &amp; Pricing</a></li>
            <li><a href="/website-design-brakpan" className="hover:text-gold">Website Design in Brakpan</a></li>
            <li><a href="/app-development-ekurhuleni" className="hover:text-gold">App Development in Ekurhuleni</a></li>
            <li><a href="/whatsapp-chatbot-south-africa" className="hover:text-gold">WhatsApp Chatbots</a></li>
            <li><a href="/stock-system-spaza-shops" className="hover:text-gold">Stock System for Spaza Shops</a></li>
            <li><a href="/start-project" className="hover:text-gold">Start Your Project</a></li>
            <li><a href="/founder" className="hover:text-gold">Founder — Gallery &amp; Vlog</a></li>
            <li><a href="/cv" className="hover:text-gold">CV — Ndikho Master Ndzima</a></li>
            <li><a href="/#va" className="hover:text-gold">Virtual Assistant</a></li>
            <li><a href="/#trading" className="hover:text-gold">Trading Robots</a></li>
            <li><a href="/#ai" className="hover:text-gold">AI Assistants</a></li>
            <li><a href="/privacy" className="hover:text-gold">Privacy Policy</a></li>
          </ul>
        </div>

        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-zinc-300">Company</p>
          <ul className="mt-4 space-y-2 text-sm text-zinc-400">
            <li>{COMPANY.name}</li>
            <li>Enterprise No: {COMPANY.enterpriseNo}</li>
            <li>Private Company — (Pty) Ltd</li>
            <li>Registered in the Republic of South Africa</li>
            <li>Founder &amp; Director: {COMPANY.founder}</li>
            <li><a href={`mailto:${COMPANY.email}`} className="break-words text-zinc-300 [overflow-wrap:anywhere] hover:text-gold">{COMPANY.email}</a></li>
          </ul>
          <p className="mt-6 text-sm font-semibold uppercase tracking-wider text-zinc-300">Hours (SAST)</p>
          <dl className="mt-3 space-y-1 text-sm text-zinc-400">
            {COMPANY.hours.map(([d, h]) => (
              <div key={d} className="flex justify-between gap-4"><dt>{d}</dt><dd className="text-zinc-300">{h}</dd></div>
            ))}
          </dl>
          <SoundToggle label className="mt-5 min-h-11 text-sm" />
          <p className="mt-2 text-xs text-zinc-500">Service-area business: we come to you or work remotely.</p>
        </div>
      </div>

      <div className="border-t border-edge">
        <p className="mx-auto max-w-6xl px-4 py-5 text-xs text-zinc-500 sm:px-6">
          © 2026 iammasterheavenly (Pty) Ltd. All rights reserved. Enterprise No. {COMPANY.enterpriseNo}. Calculator results
          are estimates only and not financial advice. Trading involves a high risk of loss; trading robots are software
          tools, not financial advice, and backtested results do not guarantee future performance. Fuel prices are
          indicative; confirm the official price at the pump.
          Scripture quotations from the King James Version (public domain).
        </p>
      </div>
    </footer>
  );
}

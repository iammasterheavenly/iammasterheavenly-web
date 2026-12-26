import { useState } from "react";
import SoundToggle from "./SoundToggle.jsx";
import { COMPANY } from "../lib/company.js";

// "/#…" so the links also work from the /cv and /founder pages.
const LINKS = [
  { href: "/showcase", label: "Our Work" },
  { href: "/#services", label: "Services" },
  { href: "/#pricing", label: "Pricing" },
  { href: "/#ai", label: "AI Demo" },
  { href: "/#free-tools", label: "Free Tools" },
  { href: "/founder", label: "Founder" },
  { href: "/#hire", label: "Hire me" },
  // Only in the phone menu, so the desktop bar has room to breathe.
  { href: "/#refer", label: "Refer & Earn", menuOnly: true },
  { href: "/cv", label: "CV", menuOnly: true },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-edge/70 bg-ink/80 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        <a href="/#home" className="flex shrink-0 items-center gap-2" onClick={() => setOpen(false)}>
          <img src="/brand/mark-dark.svg" alt="" width="36" height="36" className="h-9 w-9" />
          <span className="leading-tight">
            <span className="block text-sm font-extrabold tracking-wide text-white">
              iammasterheavenly
            </span>
            <span className="block text-[11px] text-zinc-400">(Pty) Ltd · Reg. {COMPANY.enterpriseNo}</span>
          </span>
        </a>

        <ul className="hidden items-center gap-6 whitespace-nowrap text-sm xl:flex">
          {LINKS.filter((link) => !link.menuOnly).map((link) => (
            <li key={link.href}>
              <a href={link.href} className={link.href === "/#calculator"
                ? "rounded-full bg-gold px-3 py-1.5 font-semibold text-ink transition hover:bg-gold-dim"
                : `transition hover:text-gold ${link.href === "/#hire" ? "font-semibold text-gold" : "text-zinc-300"}`}>
                {link.label}
              </a>
            </li>
          ))}
          <li>
            <a href="/start-project" className="rounded-lg bg-gold px-4 py-2 font-semibold text-ink transition hover:bg-gold-dim">
              Start Your Project
            </a>
          </li>
          <li className="flex"><SoundToggle className="p-1" /></li>
        </ul>

        {/* The fuel calculator brings in most visitors, so it stays one tap away on phones too. */}
        <div className="flex items-center gap-2 xl:hidden">
        <a href="/#calculator" onClick={() => setOpen(false)}
          className="rounded-full bg-gold px-3 py-1.5 text-xs font-semibold text-ink transition hover:bg-gold-dim">
          ⛽ Fuel<span className="hidden min-[400px]:inline"> Calculator</span>
        </a>
        <button
          type="button"
          className="rounded-md border border-edge p-2 text-zinc-300"
          aria-label="Toggle menu"
          data-sound={open ? "close" : "open"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            {open ? (
              <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
            ) : (
              <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
            )}
          </svg>
        </button>
        </div>
      </nav>

      {open && (
        <ul className="space-y-1 border-t border-edge px-4 pb-4 pt-2 xl:hidden">
          {LINKS.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                onClick={() => setOpen(false)}
                className={`block rounded-md px-3 py-2 hover:bg-panel hover:text-gold ${link.href === "/#hire" ? "font-semibold text-gold" : "text-zinc-300"}`}
              >
                {link.label}
              </a>
            </li>
          ))}
          <li className="pt-2">
            <a href="/start-project" onClick={() => setOpen(false)}
              className="block rounded-md bg-gold px-3 py-2 text-center font-semibold text-ink">
              Start Your Project
            </a>
          </li>
          <li><SoundToggle label className="min-h-11 w-full px-3" /></li>
        </ul>
      )}
    </header>
  );
}

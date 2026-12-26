import { playSound } from "../lib/sound.js";
import { useEffect, useRef, useState } from "react";
import { FILTERS, SHOWCASE } from "../data/showcase.js";

const isExternal = (href) => href.startsWith("http");
// The demos are whole apps, so they open in their own tab; case studies stay in this one.
const linkProps = (href) => (isExternal(href) || href.startsWith("/tracesa") || href.startsWith("/fx-demo")
  ? { target: "_blank", rel: "noopener noreferrer" } : {});

function Phone({ src, alt, className = "" }) {
  return (
    <span className={`block overflow-hidden rounded-[1.4rem] border-[5px] border-zinc-700 bg-black shadow-2xl shadow-black/70 ${className}`}>
      <img src={src} alt={alt} loading="lazy" width="585" height="1200" className="block h-auto w-full" />
    </span>
  );
}

/** The picture at the top of a card: up to three phones, or one browser-shaped screenshot. */
function Preview({ project }) {
  const phones = project.shots.filter((s) => s.phone);
  const wide = project.shots.find((s) => !s.phone);
  if (!wide) {
    return (
      <span className="flex h-full items-start justify-center gap-3 px-5 pt-6">
        {phones.slice(0, 3).map((s, i) => (
          <Phone key={s.src} src={s.src} alt="" className={`w-[30%] max-w-36 transition duration-500 ${i === 1 ? "group-hover:-translate-y-2" : "mt-7 group-hover:-translate-y-1"}`} />
        ))}
      </span>
    );
  }
  return (
    <span className="block h-full px-5 pt-6">
      <span className="block overflow-hidden rounded-t-xl border border-b-0 border-zinc-600 bg-zinc-800 shadow-2xl shadow-black/60 transition duration-500 group-hover:-translate-y-1">
        <span className="flex gap-1.5 px-3 py-2" aria-hidden="true">
          {[0, 1, 2].map((i) => <span key={i} className="h-2 w-2 rounded-full bg-zinc-500" />)}
        </span>
        <img src={wide.src} alt="" loading="lazy" className="block w-full" />
      </span>
    </span>
  );
}

/** Full-screen screenshot tour. Uses the native <dialog>, so Escape and focus trapping work by themselves. */
function ShotViewer({ project, onClose }) {
  const ref = useRef(null);
  const [i, setI] = useState(0);
  const [touring, setTouring] = useState(false);
  const count = project.shots.length;
  const shot = project.shots[i];
  const go = (step) => setI((n) => (n + step + count) % count);

  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  // "Play tour" moves on by itself; any manual step stops it.
  useEffect(() => {
    if (!touring) return;
    const t = setTimeout(() => { if (i === count - 1) setTouring(false); else { setI(i + 1); playSound("next"); } }, 3500);
    return () => clearTimeout(t);
  }, [touring, i, count]);
  const step = (n) => { setTouring(false); go(n); playSound("next"); };

  const arrow = "grid h-11 w-11 shrink-0 place-items-center rounded-full border border-edge bg-ink text-xl text-white transition hover:border-gold hover:text-gold";
  return (
    <dialog ref={ref} onClose={() => { playSound("close"); onClose(); }} aria-label={`${project.name} screenshots`}
      onClick={(e) => { if (e.target === ref.current) ref.current.close(); }}
      onKeyDown={(e) => { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); }}
      className="m-auto w-[min(68rem,94vw)] max-w-none rounded-2xl border border-edge bg-panel p-4 text-white backdrop:bg-black/85 sm:p-6">
      <div className="flex items-center justify-between gap-4">
        <p className="font-bold">{project.name} <span className="ml-2 text-sm font-normal text-zinc-400">{i + 1} of {count}</span></p>
        <div className="flex gap-2">
        <button type="button" data-sound="select" onClick={() => { if (!touring && i === count - 1) setI(0); setTouring(!touring); }}
          className="rounded-lg bg-gold px-4 py-2.5 text-sm font-bold text-ink">{touring ? "Pause" : "Play tour"}</button>
        <button type="button" data-sound="none" onClick={() => ref.current.close()} className="rounded-lg border border-edge px-4 py-2.5 text-sm font-semibold hover:border-gold hover:text-gold">Close</button>
        </div>
      </div>
      <div className="mt-4 grid h-[62vh] place-items-center">
        <img key={shot.src} src={shot.src} alt={shot.caption} className="max-h-[62vh] max-w-full rounded-lg object-contain" />
      </div>
      <div className="mt-4 flex items-center justify-between gap-4">
        <button type="button" data-sound="none" onClick={() => step(-1)} aria-label="Previous screenshot" className={arrow}>‹</button>
        <p className="text-center text-sm text-zinc-300" aria-live="polite">{shot.caption}</p>
        <button type="button" data-sound="none" onClick={() => step(1)} aria-label="Next screenshot" className={arrow}>›</button>
      </div>
    </dialog>
  );
}

/** Product cards with real screenshots. `filters` adds the category buttons used on /showcase. */
export default function Showcase({ filters = false }) {
  const [filter, setFilter] = useState("All");
  const [open, setOpen] = useState(null);
  const items = SHOWCASE.filter((p) => filter === "All" || p.tags.includes(filter));

  return (
    <div>
      {filters && (
        <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label="Filter projects">
          {FILTERS.map((f) => (
            <button key={f} type="button" data-sound="select" aria-pressed={filter === f} onClick={() => setFilter(f)}
              className={`rounded-lg border px-4 py-2.5 text-sm font-semibold transition ${filter === f ? "border-gold bg-gold text-ink" : "border-edge bg-panel text-zinc-300 hover:border-gold hover:text-gold"}`}>
              {f}
            </button>
          ))}
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-6">
        {items.map((p, i) => (
          <article key={p.id} id={filters ? p.id : undefined}
            className={`group flex scroll-mt-28 flex-col overflow-hidden rounded-2xl border border-edge bg-panel transition hover:border-gold/60 ${filter === "All" && i > 1 ? "lg:col-span-2" : "lg:col-span-3"} ${filter === "All" && i === 4 ? "md:col-span-2" : ""}`}>
            <button type="button" data-sound="open" onClick={() => setOpen(p)} aria-label={`View ${p.name} screenshots`}
              className="relative block h-64 w-full overflow-hidden border-b border-edge bg-gradient-to-br from-zinc-700/60 via-zinc-800/60 to-ink text-left">
              <Preview project={p} />
              <span className="absolute bottom-3 right-3 rounded-lg border border-zinc-600 bg-ink px-3 py-1.5 text-xs font-semibold text-white">
                View {p.shots.length} screens
              </span>
            </button>
            <div className="flex flex-1 flex-col p-6">
              <p className="text-sm text-gold">{p.status} · {p.kind}</p>
              <h3 className="mt-1 text-xl font-extrabold text-white">{p.name}</h3>
              <p className="mt-2 flex-1 leading-relaxed text-zinc-300">{p.line}</p>
              <p className="mt-4 text-sm text-zinc-400">{p.credit}. {p.stack.join(", ")}.</p>
              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
                <a href={p.primary.href} {...linkProps(p.primary.href)} className="rounded-lg bg-gold px-4 py-2.5 text-sm font-bold text-ink transition">{p.primary.label}</a>
                {p.details && <a href={p.details} className="py-2 text-sm font-semibold text-gold hover:underline">How it was built</a>}
              </div>
            </div>
          </article>
        ))}
      </div>
      {open && <ShotViewer project={open} onClose={() => setOpen(null)} />}
    </div>
  );
}

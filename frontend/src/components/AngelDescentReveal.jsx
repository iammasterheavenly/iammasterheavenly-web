import { useEffect, useRef, useState } from "react";

// First-visit hero entrance: golden light rays and feathers descend for about 3 seconds, then settle into
// slow floating dust motes. Pure CSS keyframes (transform/opacity only, so it stays on the GPU) over an
// absolutely positioned, pointer-events-none layer: it never moves the layout or blocks a click.
// Plays once per browser session; the small "Replay" button plays it again.
const SEEN_KEY = "iammh_angel_intro_seen";
const DESCENT_MS = 3200;

// Deterministic pseudo-random numbers, so every visitor sees the same arrangement.
const rnd = (i, salt) => {
  const x = Math.sin((i + 1) * salt) * 10000;
  return x - Math.floor(x);
};

const FEATHERS = Array.from({ length: 14 }, (_, i) => ({
  left: 3 + rnd(i, 12.9898) * 94,
  delay: rnd(i, 78.233) * 1.1,
  dur: 1.9 + rnd(i, 37.719) * 0.9,
  size: 10 + rnd(i, 93.989) * 13,
  drift: (rnd(i, 15.31) - 0.5) * 90,
  rot: (rnd(i, 4.117) - 0.5) * 260,
}));

const RAYS = [
  { left: 12, width: 9, r: -16, d: 0 },
  { left: 28, width: 6, r: -8, d: 0.15 },
  { left: 45, width: 12, r: -2, d: 0.05 },
  { left: 62, width: 7, r: 6, d: 0.25 },
  { left: 78, width: 10, r: 13, d: 0.1 },
];

const MOTES = Array.from({ length: 18 }, (_, i) => ({
  left: 2 + rnd(i, 3.71) * 96,
  top: 6 + rnd(i, 9.13) * 86,
  size: 1.5 + rnd(i, 5.77) * 2.5,
  dur: 7 + rnd(i, 2.39) * 7,
  delay: -rnd(i, 6.61) * 10,
}));

function Feather({ size }) {
  return (
    <svg viewBox="0 0 24 32" width={size} height={size * 1.33} className="block">
      <path d="M12 1C5 7 4 17 12 30C20 17 19 7 12 1Z" fill="url(#angelFeather)" />
      <path d="M12 3V30" stroke="#FDE68A" strokeOpacity="0.7" strokeWidth="0.8" />
    </svg>
  );
}

export default function AngelDescentReveal() {
  const layerRef = useRef(null);
  const [run, setRun] = useState(0); // 0 = ambient motes only; a number = the descent playing (also its key)
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = (e) => setReduced(e.matches);
    mq.addEventListener?.("change", onChange);
    let seen = false;
    try {
      seen = sessionStorage.getItem(SEEN_KEY) === "1";
      sessionStorage.setItem(SEEN_KEY, "1");
    } catch { /* private mode: just play it */ }
    if (!seen && !mq.matches) setRun(1);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);

  // How far the feathers fall = the hero's own height.
  useEffect(() => {
    const el = layerRef.current;
    if (!el) return;
    const set = () => el.style.setProperty("--angel-fall", `${el.offsetHeight + 40}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Remove the descent elements once they have finished.
  useEffect(() => {
    if (!run) return;
    const t = setTimeout(() => setRun(0), DESCENT_MS + 1300);
    return () => clearTimeout(t);
  }, [run]);

  return (
    <>
      <div ref={layerRef} aria-hidden="true" className="angel-layer pointer-events-none absolute inset-0 overflow-hidden">
        <svg width="0" height="0" className="absolute">
          <defs>
            <linearGradient id="angelFeather" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#FDE68A" stopOpacity="0.95" />
              <stop offset="1" stopColor="#F59E0B" stopOpacity="0.55" />
            </linearGradient>
          </defs>
        </svg>

        {!reduced && (
          <div className={run ? "angel-motes angel-motes-late" : "angel-motes"}>
            {MOTES.map((m, i) => (
              <span key={i} className="angel-mote" style={{
                left: `${m.left}%`, top: `${m.top}%`, width: m.size, height: m.size,
                animationDuration: `${m.dur}s`, animationDelay: `${m.delay}s`,
              }} />
            ))}
          </div>
        )}

        {run > 0 && !reduced && (
          <div key={run} className="absolute inset-0">
            <div className="angel-halo" />
            {RAYS.map((r, i) => (
              <span key={i} className="angel-ray" style={{
                left: `${r.left}%`, width: `${r.width}%`, "--r": `${r.r}deg`, animationDelay: `${r.d}s`,
              }} />
            ))}
            {FEATHERS.map((f, i) => (
              <span key={i} className="angel-feather" style={{
                left: `${f.left}%`, "--drift": `${f.drift}px`, "--rot": `${f.rot}deg`,
                animationDuration: `${f.dur}s`, animationDelay: `${0.35 + f.delay}s`,
              }}>
                <Feather size={f.size} />
              </span>
            ))}
          </div>
        )}
      </div>

      {!reduced && (
        <button type="button" onClick={() => setRun((n) => n + 1)}
          className="absolute bottom-3 right-4 z-10 rounded-full border border-gold/20 bg-ink/40 px-2.5 py-1 text-[11px] font-medium text-zinc-500 transition hover:border-gold/60 hover:text-gold sm:right-6"
          aria-label="Replay the hero light animation">
          ✦ Replay
        </button>
      )}
    </>
  );
}

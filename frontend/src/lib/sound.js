// Small interface sounds, made in the browser with the Web Audio API (no audio files to download).
// Nothing can play before the visitor's first tap or click, and the choice to mute is remembered on the device.
const KEY = "imh.sound";
let ctx = null;
let master = null;
const listeners = new Set();

export function soundOn() {
  try { return localStorage.getItem(KEY) !== "off"; } catch { return true; }
}

export function setSound(on) {
  try { localStorage.setItem(KEY, on ? "on" : "off"); } catch { /* storage blocked: lasts until reload */ }
  listeners.forEach((fn) => fn(on));
  if (on) playSound("open");
}

export function onSoundChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

// Each note: [frequency in Hz, start in seconds, length in seconds, loudness].
const SOUNDS = {
  tap: [[880, 0, 0.07, 0.5]],
  select: [[660, 0, 0.08, 0.5], [990, 0.05, 0.1, 0.45]],
  open: [[523, 0, 0.14, 0.5], [784, 0.07, 0.16, 0.5], [1047, 0.14, 0.3, 0.4]],
  close: [[784, 0, 0.1, 0.45], [523, 0.07, 0.16, 0.4]],
  next: [[740, 0, 0.09, 0.45]],
  success: [[523, 0, 0.18, 0.5], [659, 0.1, 0.18, 0.5], [784, 0.2, 0.2, 0.5], [1047, 0.3, 0.6, 0.5]],
};

function schedule(name) {
  const t0 = ctx.currentTime + 0.005;
  for (const [freq, at, length, loud] of SOUNDS[name]) {
    // A sine with a quiet octave above it gives a soft, bell-like tone.
    for (const [mult, level] of [[1, 1], [2, 0.22]]) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = freq * mult;
      gain.gain.setValueAtTime(0.0001, t0 + at);
      gain.gain.exponentialRampToValueAtTime(loud * level, t0 + at + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + at + length);
      osc.connect(gain).connect(master);
      osc.start(t0 + at);
      osc.stop(t0 + at + length + 0.02);
    }
  }
}

export function playSound(name) {
  if (!SOUNDS[name] || !soundOn()) return;
  try {
    if (!ctx) {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      ctx = new Audio();
      master = ctx.createGain();
      master.gain.value = 0.12;
      master.connect(ctx.destination);
    }
    if (ctx.state === "running") schedule(name);
    else ctx.resume().then(() => schedule(name)).catch(() => {});
  } catch { /* sound must never break the site */ }
}

/** One listener for the whole site. data-sound="open" picks a sound; data-sound="none" keeps a control silent. */
export function installSounds() {
  const onClick = (e) => {
    const el = e.target.closest?.("[data-sound], button, summary, a.bg-gold");
    if (!el || el.disabled) return;
    playSound(el.dataset.sound || "tap");
  };
  document.addEventListener("click", onClick, true);
  return () => document.removeEventListener("click", onClick, true);
}

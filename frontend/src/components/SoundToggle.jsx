import { useEffect, useState } from "react";
import { onSoundChange, setSound, soundOn } from "../lib/sound.js";

/** Mute button for the interface sounds. `label` shows the words next to the speaker. */
export default function SoundToggle({ label = false, className = "" }) {
  const [on, setOn] = useState(true);
  useEffect(() => { setOn(soundOn()); return onSoundChange(setOn); }, []);
  return (
    <button type="button" data-sound="none" onClick={() => setSound(!on)} aria-pressed={on}
      aria-label="Sound effects" title={on ? "Mute sound effects" : "Turn on sound effects"}
      className={`inline-flex items-center gap-2 text-zinc-300 transition hover:text-gold ${className}`}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M11 5 6 9H3v6h3l5 4V5Z" />
        {on ? <path d="M15 9a4 4 0 0 1 0 6M18 6a8 8 0 0 1 0 12" /> : <path d="m16 9 6 6M22 9l-6 6" />}
      </svg>
      {label && <span>Sounds {on ? "on" : "off"}</span>}
    </button>
  );
}

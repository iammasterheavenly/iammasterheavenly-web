// Subtle conversion banner shown on every free calculator's result card.
export default function BuiltByBanner() {
  return (
    <a href="/start-project"
      className="block rounded-lg border border-gold/30 bg-gold/5 px-3 py-2.5 text-xs leading-relaxed text-zinc-300 transition hover:border-gold/70 hover:text-white">
      Need a custom calculator, WhatsApp bot, or business portal like this?{" "}
      <span className="font-semibold text-gold">Built by iammasterheavenly →</span>
    </a>
  );
}

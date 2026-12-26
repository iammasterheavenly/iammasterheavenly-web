import { whatsappLink } from "../lib/company.js";

const STEPS = [
  ["Tell us your strategy", "Your entries, exits, indicators, timeframes, lot sizing and risk rules — in your own words."],
  ["We code your robot", "Built as a MetaTrader 5 Expert Advisor (MQL5) or a Python bot, with your risk limits built in."],
  ["Backtest & demo", "Tested on historical data and run on a demo account so you can see how it behaves before going live."],
  ["Deliver & support", "You get the robot, a setup guide and help installing it — plus changes as your style evolves."],
];

const FEATURES = [
  "Built around your trading style — scalping, day trading, swing or grid",
  "Runs on MetaTrader 5 — forex, indices, metals and more",
  "Stop-loss, take-profit, max-drawdown and daily-loss limits",
  "Trade alerts and controls on Telegram",
  "Multi-timeframe confirmation and session filters",
  "You own the strategy — we keep it confidential",
];

/** Trading robots, custom-built to a trader's own strategy. Never quote win rates or returns here. */
export default function TradingRobots() {
  return (
    <div className="space-y-6">
      <div>
        {/* Custom robots */}
        <article className="flex flex-col rounded-2xl border border-gold/40 bg-panel p-6 sm:p-8">
          <span className="w-fit rounded-full bg-gold/15 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-gold">
            Custom-built
          </span>
          <h3 className="mt-3 text-2xl font-extrabold text-white">A robot that trades your way</h3>
          <p className="mt-3 leading-relaxed text-zinc-300">
            Have a strategy that works when you trade it by hand? We turn it into an automated trading robot designed
            around your style, so it follows your rules while the market is open. You test it on a demo account before you decide to use it.
          </p>
          <ul className="mt-5 grid gap-2 text-sm text-zinc-300 sm:grid-cols-2">
            {FEATURES.map((f) => (
              <li key={f} className="flex gap-2"><span className="mt-0.5 text-gold" aria-hidden="true">✓</span>{f}</li>
            ))}
          </ul>
          <div className="mt-auto pt-6">
            <a href={whatsappLink("Hi Master, I'd like a custom trading robot built for my strategy.")} target="_blank" rel="noopener noreferrer"
              className="inline-block rounded-lg bg-gold px-5 py-3 font-semibold text-ink transition hover:bg-gold-dim">
              Automate my strategy
            </a>
          </div>
        </article>

      </div>

      {/* How it works */}
      <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map(([title, text], i) => (
          <li key={title} className="rounded-2xl border border-edge bg-panel p-5">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-gold font-black text-ink">{i + 1}</span>
            <p className="mt-3 font-bold text-white">{title}</p>
            <p className="mt-1 text-sm leading-relaxed text-zinc-400">{text}</p>
          </li>
        ))}
      </ol>

      <p className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 text-xs leading-relaxed text-amber-200/80">
        <strong className="text-amber-200">Risk notice:</strong> Trading forex, CFDs and other leveraged products carries a
        high risk of losing money. We make no promises about profit. Past and backtested results do not guarantee
        future results. Trading robots are software tools, not financial advice. iammasterheavenly does not manage client
        funds. Only trade with money you can afford to lose.
      </p>
    </div>
  );
}

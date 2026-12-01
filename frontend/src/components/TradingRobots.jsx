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

/** Trading robots: custom-built to a trader's strategy, plus ready-made robots for sale. */
export default function TradingRobots() {
  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Custom robots */}
        <article className="flex flex-col rounded-2xl border border-gold/40 bg-panel p-6 sm:p-8">
          <span className="w-fit rounded-full bg-gold/15 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-gold">
            Custom-built
          </span>
          <h3 className="mt-3 text-2xl font-extrabold text-white">A robot that trades your way</h3>
          <p className="mt-3 leading-relaxed text-zinc-300">
            Have a strategy that works when you trade it by hand? We turn it into an automated trading robot designed
            around your style, so it follows your rules 24/5 — without emotions, fatigue or missed entries.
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

        {/* Ready-made robots */}
        <article className="flex flex-col rounded-2xl border border-emerald-500/40 bg-gradient-to-br from-emerald-500/10 via-panel to-panel p-6 sm:p-8">
          <span className="w-fit rounded-full bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
            Ready-made robots for sale
          </span>
          <h3 className="mt-3 text-2xl font-extrabold text-white">Proven robots, ready to run</h3>
          <div className="mt-5 flex items-end gap-3">
            <p className="text-5xl font-black text-emerald-300 sm:text-6xl">70–99%</p>
            <p className="pb-2 text-sm leading-tight text-zinc-400">backtested<br />win ratio</p>
          </div>
          <p className="mt-4 leading-relaxed text-zinc-300">
            Buy one of our ready-made trading robots, each with a backtested win ratio between 70% and 99% depending on
            the robot, market and settings. Ask for the backtest report of the robot you're interested in before you buy.
          </p>
          <div className="mt-auto pt-6">
            <a href={whatsappLink("Hi Master, I'm interested in buying one of your trading robots. Which ones are available?")} target="_blank" rel="noopener noreferrer"
              className="inline-block rounded-lg bg-emerald-500 px-5 py-3 font-semibold text-ink transition hover:bg-emerald-400">
              See available robots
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
        high risk of losing money. Win ratios shown are from backtests on historical data — past and backtested
        performance does not guarantee future results, and a high win ratio does not on its own mean a strategy is
        profitable. Trading robots are software tools, not financial advice. iammasterheavenly does not manage client
        funds. Only trade with money you can afford to lose.
      </p>
    </div>
  );
}

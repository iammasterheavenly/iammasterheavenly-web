// Case study: FX Trading Assistant (/work/fx-assistant). An iammasterheavenly project (proprietary).
// Facts from the project's build (5 December 2026). Screenshots come from a local paper-market copy with sample data.

export const FXA = {
  title: "FX Trading Assistant",
  client: "iammasterheavenly (Pty) Ltd · in-house product",
  role: "Designer & full-stack developer",
  period: "December 2026",
  showcaseUrl: "https://github.com/iammasterheavenly/fx-trading-assistant-showcase",
  tutorialUrl: "/portfolio/fx-assistant-tutorial.pdf",
  demoUrl: "/fx-demo/",
  summary:
    "A multi-account forex trading assistant that runs a Demo and a Real MetaTrader 5 account side by side. A Python engine scans the markets at every candle close with three institutional-style strategies, checks every setup against spread, volume, news and correlation filters and strict drawdown limits, and sends it to my phone. I approve or skip from a push notification, Telegram or the web app, and the broker stays the single source of truth. A read-only AI auditor studies the wins, the losses and the setups the filters blocked, and proposes small, bounded improvements that only go live when I approve them.",
  stats: [
    { value: "2", label: "MT5 accounts running at once" },
    { value: "68", label: "automated tests passing" },
    { value: "3", label: "strategy modules + risk gate" },
    { value: "4", label: "read-only AI audit tools" },
  ],
  stack: ["Python", "FastAPI", "pandas", "MetaTrader 5", "PostgreSQL 16", "Node.js / Express 5", "WebSockets",
    "Web Push", "Telegram Bot API", "Model Context Protocol", "Zod", "React 19", "TypeScript", "Tailwind CSS 4",
    "Lightweight Charts", "PWA", "Cloudflare Tunnel"],
};

export const FXA_AREAS = [
  {
    title: "Strategy engine",
    tag: "Signals",
    points: [
      "Session Liquidity Sweep on EUR/USD and USD/JPY: fades London stop-runs of the Asian range on an M15 rejection close.",
      "Z-Score Mean Reversion on EUR/GBP and AUD/NZD, only when the market is ranging and the USD legs are not breaking out.",
      "Runs 1.5 seconds after every UTC candle close, on closed candles only.",
      "New strategies can be added from the app: the form builds itself from each template's settings and limits.",
    ],
  },
  {
    title: "Risk first",
    tag: "Protection",
    points: [
      "Regime gate blocks wide spreads, dead volume, high-impact news windows and USD flows that disagree.",
      "Position size from 0.5% to 1% of equity, scaled by volatility and split into ATR-spaced entries.",
      "2.5% daily loss halt, 5% weekly lock and one position per pair, checked before any order.",
      "A red kill switch puts every account back to manual approval in one tap.",
    ],
  },
  {
    title: "Approve from anywhere",
    tag: "Multi-device",
    points: [
      "Installable phone app (PWA) with live updates and a countdown on every setup.",
      "Web Push notifications with Approve and Skip buttons, plus optional Telegram buttons.",
      "Approvals expire after 15 minutes and are re-checked for slippage against the live price before any fill.",
      "Two devices can never approve the same setup twice.",
    ],
  },
  {
    title: "Learning loop",
    tag: "AI, read-only",
    points: [
      "Every setup stores its context: ADX, z-score, spread, hour, session and time to the next news event.",
      "Blocked or skipped setups are tracked for 12 candles to show whether each filter saved money or cost wins.",
      "A read-only MCP server gives the AI compact summaries only; it can't place trades or change settings.",
      "After 30 closed trades it proposes small changes inside safe limits; I approve, and a dated note is written to the journal.",
    ],
  },
];

export const FXA_SHOTS = [
  { src: "/portfolio/fx-assistant/dashboard.jpg", alt: "Dashboard with Real and Demo accounts and pending setups", caption: "Real and Demo accounts side by side, with setups waiting for approval (sample data, paper market)." },
  { src: "/portfolio/fx-assistant/variance-and-r.jpg", alt: "Demo vs Real variance panel and cumulative R chart", caption: "Demo vs Real variance and cumulative R, so demo results are never mistaken for live ones (sample data)." },
  { src: "/portfolio/fx-assistant/learning-lab.jpg", alt: "Learning Lab", caption: "Learning Lab: a bounded tuning proposal, win/loss clusters and shadow filter stats (sample data)." },
  { src: "/portfolio/fx-assistant/add-strategy.jpg", alt: "Add Strategy form", caption: "Strategy builder generated from each template's settings and safe limits." },
  { src: "/portfolio/fx-assistant/phone-approval.jpg", alt: "Approval cards on a phone", caption: "Approve or skip on the phone, with a 15-minute countdown.", phone: true },
  { src: "/portfolio/fx-assistant/login.jpg", alt: "Sign-in screen", caption: "Private sign-in for the owner's devices.", phone: true },
];

export const FXA_TIMELINE = [
  { when: "Phase 1", what: "PostgreSQL schema for accounts, strategies, signals, the trade journal, shadow outcomes and push devices." },
  { when: "Phase 2", what: "Python engine: three strategy modules, multi-terminal MT5 manager, demo slippage simulator, news blackout, shadow tracker and REST API." },
  { when: "Phase 3", what: "Read-only MCP auditor and the Node gateway: sign-in, live WebSockets, Web Push, Telegram and the validated learning worker." },
  { when: "Phase 4", what: "React PWA: dashboard, approval cards, strategy builder, Learning Lab and the kill switch." },
  { when: "Phase 5", what: "Architecture, strategy and launch documentation for two portable MT5 terminals and HTTPS phone access." },
];

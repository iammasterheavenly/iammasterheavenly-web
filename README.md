# iammasterheavenly (Pty) Ltd

Enterprise No. 2026/716018/07 · Founder & Director: Ndikho Master Ndzima ("Master").
All website enquiries go to Master's WhatsApp (067 276 6216) — set in `frontend/src/lib/company.js`.

## Founder portal (/founder-portal) — private analytics & business plan

A password-protected, mobile-first dashboard for Master (works great on iPhone).

- **Login:** password from `FOUNDER_PASSWORD` (set it on Render → Environment). Login sets an `HttpOnly`,
  `Secure`, `SameSite=Strict` JWT cookie for 12 hours. The portal is disabled (503) until the variable exists.
- **KPIs:** total visits, calculator runs, visitor-to-user activation rate, Top-Up / Older-vehicle / Mid-Trip usage,
  a daily trend chart and feature breakdowns, filtered by 7 days / 30 days / all time.
- **Downloads (in the browser):** stats as `.xlsx` (SheetJS: *KPI Summary* + *Daily Usage & Feature Breakdown*),
  a branded research & traction report `.pdf` (jsPDF + jspdf-autotable), and the **Updated Business Plan PDF**,
  which merges the editable company profile (saved in the database) with live traction figures.

### POPIA-friendly analytics

- `POST /api/analytics/track` stores only `page_view` / `calculator_run` events: page path, a hashed random
  per-tab ID, and for calculator runs `trip_mode`, `has_existing_fuel`, `vehicle_condition`,
  `driving_environment`, `unit_used`. **No IPs, GPS, user-agents or personal data.** "Do Not Track" is respected.
- The browser calls `/api/*` on the same origin; `frontend/functions/api/[[path]].js` (a Cloudflare Pages
  Function) forwards it to Render and **removes visitor IP headers**. This also keeps the portal cookie
  first-party so it works in iPhone Safari.
- Tables: `analytics_events`, `business_profile`, `founder_security` (see `backend/schema.sql`); created and
  migrated automatically on startup.

### Permanent database (PostgreSQL) & sync

- Set `DATABASE_URL=postgresql://user:pass@host:5432/iammasterheavenly?sslmode=require` on Render (e.g. a free
  Neon project with a database named `iammasterheavenly`). Without it the API falls back to SQLite, which Render's
  free plan wipes on every restart/redeploy (the portal shows a ⚠ banner).
- `scripts/sync_db.py` copies existing data into the permanent DB — from the live site's export API
  (`SYNC_SOURCE_API`, uses `FOUNDER_PASSWORD` + 2FA code) or from any DB URL (`SYNC_SOURCE_DATABASE_URL`). Safe to
  re-run: events upsert on `uid`. `--verify-only` prints every table with its row count and columns.
- `.github/workflows/db-backup.yml` takes a daily `pg_dump`, encrypts it (AES-256, `BACKUP_PASSPHRASE`) and keeps
  30 days of artifacts. Repo secrets needed: `DATABASE_URL`, `BACKUP_PASSPHRASE`.

### Two-factor authentication & company profile

- Portal → Security: scan the QR code with an authenticator app, enter the 6-digit code, save the 10 backup codes
  (stored PBKDF2-hashed; each works once). Login then asks for a code after the password.
- Portal → Company profile: name, registration, address, contact, logo URL and links (`GET/PUT /api/founder/company`).

### Licensing

The Fuel & Distance Calculator source is **proprietary — all rights reserved** (see `LICENSE-FUEL-CALCULATOR.md`).
The code is public for viewing only; copying, embedding or commercial use needs a written licence.

## Services page (/services) and enquiries

- Packages and prices live in `frontend/src/data/services.js` (`price: null` shows "Free quote"; a number shows "From R…").
- The "Get a free mock-up" form posts to `POST /api/enquiries` (`backend/enquiries.py`). It needs a consent tick, has a bot honeypot and a site-wide limit (`ENQUIRY_LIMIT_PER_HOUR`, default 30).
- Enquiries show in the Founder portal (status New / Contacted / Won / Closed, WhatsApp link, delete). They are deleted after `ENQUIRY_RETENTION_DAYS` (default 365) for POPIA.
- Tests: `cd backend && python -m pytest tests`.

## Founder page (/founder) — gallery & vlog

- **Photos:** drop .jpg/.png/.webp files into `frontend/src/content/founder/photos/`. The file name is the caption;
  start it with a date (`2026-11-25 BACF conference.jpg`) to sort newest first. Name one `profile.jpg` for the
  round picture at the top.
- **Vlog posts:** add Markdown notes to `frontend/src/content/vlog/` (copy `_template.md`). Front matter:
  `title`, `date`, `category` (Life | God | IT), optional `video` (YouTube or TikTok link), `summary`, `draft`.
- Commit and push — Cloudflare rebuilds the site in about two minutes.

Website for **iammasterheavenly (Pty) Ltd**, a South African **full-stack software &
web development studio**, **AI assistant builder** and **faith-inspired digital publisher**.

| Part | Stack | Deploys to |
| --- | --- | --- |
| `frontend/` | React + Vite + Tailwind CSS v4 | Cloudflare Pages (static `dist/`) |
| `backend/` | Python 3 + FastAPI + Anthropic SDK | Render (free web service) |

No WordPress or CMS.

## What's on the homepage

- **SA Petrol & Trip Calculator** (flagship) — live fuel prices from `GET /api/fuel-prices`, with built-in fallback prices.
- **Everyday Tools Suite** (tabs) — ZAR Hourly Rate & Project Quote (15% VAT, contingency, deposit split) and Compound Savings & Goal calculator.
- **Scripture of the Day** — 35 KJV verses on success, purpose, strength and the goodness of God, with a reflection, Copy Verse and Share on WhatsApp. Rotates at midnight SA time via `GET /api/scripture/today`; the page shows the same verse instantly from a local copy.
- **Full-Stack Web Apps & Calculators showcase**.
- **AI Assistants Hub** — WhatsApp, Telegram, Messenger and Instagram cards (Live / Coming soon from env vars) and a live web chat widget wired to `POST /api/chat`.
- **Digital E-Books & PDFs** — upcoming faith-inspired publications.

```
.
├── backend/
│   ├── main.py              # FastAPI: fuel prices, scripture, chat, webhooks
│   ├── data/scriptures.json # verse list (keep identical to frontend copy)
│   ├── requirements.txt
│   ├── .env.example
│   └── .python-version
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── .env.example
│   ├── public/              # favicon.svg, _redirects
│   └── src/
│       ├── main.jsx, App.jsx, index.css
│       ├── lib/api.js       # API URL + shared helpers
│       ├── data/scriptures.json
│       ├── pages/Home.jsx
│       └── components/      # Navbar, Footer, FuelCalculator, ToolsSuite,
│                            # QuoteCalculator, SavingsCalculator,
│                            # DailyScripture, AIAssistants
├── render.yaml
└── README.md
```

---

## 1. Run locally

Requirements: **Node.js 20+**, **Python 3.10+**, **Git**.

### Backend (terminal 1)

```bash
cd backend
python -m venv .venv
# Windows:      .venv\Scripts\activate
# macOS/Linux:  source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env          # Windows PowerShell: Copy-Item .env.example .env
uvicorn main:app --reload --port 8000
```

Check: <http://localhost:8000/api/scripture/today> · API docs: <http://localhost:8000/docs>

### Frontend (terminal 2)

```bash
cd frontend
cp .env.example .env          # Windows PowerShell: Copy-Item .env.example .env
npm install
npm run dev
```

Open <http://localhost:5173>.

---

## 2. Environment variables

### Backend (`backend/.env` locally, Render → Environment in production)

| Variable | Purpose |
| --- | --- |
| `ALLOWED_ORIGINS` | Extra CORS origins, comma-separated (your Pages URL / custom domain) |
| `LLM_API_KEY` | Anthropic API key for the AI assistant. **Empty = demo mode** (keyword replies) |
| `LLM_MODEL` | Claude model ID (default `claude-opus-5-5`) |
| `TELEGRAM_BOT_TOKEN` | From [@BotFather](https://t.me/BotFather) |
| `TELEGRAM_WEBHOOK_SECRET` | Any random string; Telegram sends it back on every webhook call |
| `META_VERIFY_TOKEN` | Any random string; entered in the Meta app's webhook settings |
| `META_APP_SECRET` | Meta app secret; verifies `X-Hub-Signature-256` |
| `META_PAGE_ACCESS_TOKEN` | Page token for Messenger and Instagram DMs |
| `WHATSAPP_ACCESS_TOKEN` | WhatsApp Cloud API token |
| `GRAPH_API_VERSION` | Meta Graph API version (default `v21.0`) |

### Frontend (`frontend/.env` locally, Cloudflare Pages → Settings → Variables)

| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | Backend URL, e.g. `https://iammasterheavenly-api.onrender.com` |
| `VITE_WHATSAPP_NUMBER` | e.g. `27821234567` — turns the WhatsApp card **Live** |
| `VITE_TELEGRAM_BOT` | Bot username |
| `VITE_MESSENGER_PAGE` | Facebook Page username |
| `VITE_INSTAGRAM_HANDLE` | Instagram username |

Vite bakes `VITE_*` values in at build time, so redeploy after changing them.
Never put secrets in `VITE_*` variables — they are visible in the browser.

---

## 3. Connect the AI assistant and messaging platforms

**Website chat:** set `LLM_API_KEY` on Render. The chat badge switches from *Demo mode* to *AI live*.
The public endpoint is rate-limited to 20 messages per 10 minutes per IP.

**Telegram:**
1. Create a bot with @BotFather; set `TELEGRAM_BOT_TOKEN` and `TELEGRAM_WEBHOOK_SECRET` on Render.
2. Register the webhook (open in a browser, replacing the values):
   `https://api.telegram.org/bot<TOKEN>/setWebhook?url=https://<your-api>.onrender.com/webhooks/telegram&secret_token=<SECRET>`

**WhatsApp / Messenger / Instagram (Meta):**
1. Create an app at developers.facebook.com and add the WhatsApp, Messenger and/or Instagram products.
2. Webhook callback URL: `https://<your-api>.onrender.com/webhooks/meta`, verify token = `META_VERIFY_TOKEN`.
3. Subscribe to `messages` (WhatsApp) and `messages` (Page / Instagram).
4. Set `META_APP_SECRET`, `WHATSAPP_ACCESS_TOKEN` and/or `META_PAGE_ACCESS_TOKEN` on Render.

Conversation memory for messaging platforms is kept in memory (last 10 messages per user) and
resets when the server restarts. Use a database for production history.

---

## 4. Push to GitHub

```bash
git add .
git commit -m "Describe your change"
git push
```

Repository: <https://github.com/iammasterheavenly/iammasterheavenly-web>

---

## 5. Deploy the backend on Render

**Blueprint:** Render → **New → Blueprint** → pick this repo → fill in the secret values → **Apply**.

**Manual:** **New → Web Service** → this repo, then:
- Root Directory: `backend`
- Build Command: `pip install -r requirements.txt`
- Start Command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
- Health Check Path: `/health`
- Env: `PYTHON_VERSION=3.12.7` plus the variables in section 2.

Free instances sleep after ~15 minutes idle and take up to a minute to wake. The calculators and
scripture work instantly from built-in data; the chat shows a "waking up" message until the API answers.

---

## 6. Deploy the frontend on Cloudflare Pages

**Git integration:** Workers & Pages → Create → Pages → Connect to Git → this repo:
- Root directory: `frontend`
- Build command: `npm run build`
- Build output directory: `dist`
- Variables: `VITE_API_URL`, `NODE_VERSION=20`, and the optional `VITE_*` launch links.

**Wrangler CLI:**

```bash
cd frontend
npm run build
npx wrangler pages deploy dist --project-name iammasterheavenly-web
```

Add the final Pages URL (and any custom domain) to `ALLOWED_ORIGINS` on Render.

---

## 7. Monthly / content updates

- **Fuel prices (automatic):** the backend reads the official monthly prices (inland and coastal, 93/95 petrol,
  50ppm/500ppm diesel) from the Automobile Association of South Africa's public price feed and caches them for
  6 hours. If that source is unreachable it uses `FALLBACK_PRICES` in `backend/main.py` (and the frontend uses
  `FALLBACK` in `FuelCalculator.jsx` while the API wakes up) — update those occasionally so the fallback stays close.
- **Vehicle search (automatic):** `GET /api/vehicles/search?q=` searches two merged sources:
  the US EPA fuel economy database (every car, SUV, van and light pickup sold in the US since 1984, ~145 makes,
  downloaded from fueleconomy.gov at startup and refreshed every 24 hours) and `data/sa_vehicles.json`
  (SA-market models plus light/medium/heavy trucks and buses). To add vehicles by hand, edit
  `backend/data/sa_vehicles.json` and copy it to `frontend/src/data/sa_vehicles.json` (used instantly while the
  API wakes up). Electric vehicles are excluded. Users can adjust the consumption after picking a vehicle.
- **Scripture list:** edit `backend/data/scriptures.json`, then copy it to `frontend/src/data/scriptures.json` so both pick the same verse each day.
- **E-books:** edit `PUBLICATIONS` in `frontend/src/pages/Home.jsx`.
- **Scripture scribble-board background:** edit `frontend/src/data/backdropVerses.js` (~160 KJV verses in six
  themes: protection, equipping, encouragement, God's promises, God's glory, the Holy Spirit). Fonts, sizes,
  tilts and shades are assigned automatically in `ScriptureBackdrop.jsx`; the list repeats down the page
  (`PASSES`) so scrolling keeps revealing scripture, and a faint handwritten layer fills every gap.
  Open `/?wallpaper` to see the board on its own. Behind the site it is fixed and drifts at `DRIFT` (0.2× scroll
  speed); its strength is the `opacity-[0.10]` value in `ScriptureBackdrop.jsx`.
- **Word of the Day bar:** the top bar shows the same daily verse as the Scripture of the Day card
  (`frontend/src/components/WordOfTheDay.jsx`, verse list in `scriptures.json`).

© iammasterheavenly (Pty) Ltd. All rights reserved.

"""
iammasterheavenly (Pty) Ltd — API

FastAPI backend for the iammasterheavenly website:
  * GET  /api/fuel-prices        South African fuel price defaults (ZAR/L)
  * GET  /api/scripture/today    Scripture of the Day + reflection (rotates daily, SAST)
  * POST /api/chat               Website AI assistant (Claude via the Anthropic SDK)
  * POST /api/analytics/track    Anonymous page_view / calculator_run events (no IPs or personal data)
  * POST /api/leads             /start-project intake (POPIA consent; founder sees them at /api/founder/leads)
  * /api/founder/*               Password-protected founder portal API (stats, business profile, leads)
  * GET/POST /webhooks/meta      WhatsApp Cloud API, Messenger and Instagram DMs
  * POST /webhooks/telegram      Telegram bot

Run locally:   uvicorn main:app --reload --port 8000
Run on Render: uvicorn main:app --host 0.0.0.0 --port $PORT

Environment variables (all optional — the site works without them):
  ALLOWED_ORIGINS           Comma-separated extra CORS origins
  LLM_API_KEY               Anthropic API key. Without it, /api/chat runs in demo mode.
  LLM_MODEL                 Claude model ID (default: claude-opus-5-5)
  TELEGRAM_BOT_TOKEN        From @BotFather
  TELEGRAM_WEBHOOK_SECRET   Any random string; also passed to setWebhook as secret_token
  META_VERIFY_TOKEN         Any random string; entered in the Meta app's webhook settings
  META_APP_SECRET           Meta app secret, used to verify X-Hub-Signature-256
  META_PAGE_ACCESS_TOKEN    Page access token (Messenger + Instagram DMs)
  WHATSAPP_ACCESS_TOKEN     WhatsApp Cloud API token
  GRAPH_API_VERSION         Meta Graph API version (default: v21.0)
  DATABASE_URL              Analytics DB (default: SQLite file data/analytics.db; MySQL: mysql+pymysql://...)
  ANALYTICS_SALT            Secret used to hash anonymous session IDs
  FOUNDER_PASSWORD          Password for /founder-portal (portal disabled until set)
  FOUNDER_JWT_SECRET        Optional session-signing key (derived from FOUNDER_PASSWORD if unset)
  FOUNDER_TELEGRAM_CHAT_ID  Optional: Telegram chat that gets an alert for every new project lead
"""

from __future__ import annotations

import hashlib
import hmac
import json
import logging
import os
import time
from collections import defaultdict, deque
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from typing import Literal

import asyncio
from contextlib import asynccontextmanager

import anthropic
import httpx
from fastapi import BackgroundTasks, FastAPI, Header, HTTPException, Query, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import PlainTextResponse
from dotenv import load_dotenv
from pydantic import BaseModel, Field

import analytics
import founder
import leads  # noqa: E402  (registers the project_leads table before init_db)
import vehicles

load_dotenv()  # reads backend/.env locally; on Render, env vars come from the dashboard

logging.basicConfig(level=logging.INFO)
log = logging.getLogger("iammaster")

APP_NAME = "iammasterheavenly (Pty) Ltd API"
APP_VERSION = "2.0.0"
SAST = timezone(timedelta(hours=2))  # South Africa has no daylight saving

# ---------------------------------------------------------------------------
# Fuel prices (ZAR per litre) — live official prices, synced automatically
# South African fuel prices are regulated and change monthly: the Department of
# Mineral and Petroleum Resources announces them (usually a day or two before) and
# they take effect at 00:01 on the first Wednesday of the month. We read the
# official figures published by the Automobile Association of South Africa
# (aa.co.za/fuel-pricing), re-check every hour, and pick the row in effect *today*
# (South African time) — rows dated in the future are shown as "upcoming".
# If AA can't be reached we use data/fuel_prices.json, which a free GitHub Actions
# job (.github/workflows/fuel-prices.yml) refreshes every few hours.
# ---------------------------------------------------------------------------
# The fuel-price code in this file is part of the proprietary Fuel & Distance Calculator
# (SPDX: LicenseRef-iammasterheavenly-Proprietary) — see LICENSE-FUEL-CALCULATOR.md.
AA_FUEL_URL = "https://aa.co.za/wp-admin/admin-ajax.php"
FUEL_CACHE_SECONDS = 60 * 60  # re-check hourly so a new month's prices appear within the hour
FUEL_SNAPSHOT = Path(__file__).parent / "data" / "fuel_prices.json"

# (id, label, region, fuel, AA field name)
FUEL_GRADES = [
    ("inland-95", "Unleaded 95", "inland", "95", "unleaded95Inland"),
    ("inland-93", "Unleaded 93", "inland", "93", "unleaded93Inland"),
    ("inland-d50", "Diesel 50ppm", "inland", "d50", "diesel50Inland"),
    ("inland-d500", "Diesel 500ppm", "inland", "d500", "diesel500Inland"),
    ("coastal-95", "Unleaded 95", "coastal", "95", "unleaded95Coast"),
    ("coastal-93", "Unleaded 93", "coastal", "93", "unleaded93Coast"),
    ("coastal-d50", "Diesel 50ppm", "coastal", "d50", "diesel50Coast"),
    ("coastal-d500", "Diesel 500ppm", "coastal", "d500", "diesel500Coast"),
]

_fuel_cache: dict = {"data": None, "fetched": 0.0}


def first_wednesday_after(iso: str) -> str:
    """First Wednesday of the month after `iso` — when SA's next adjustment usually takes effect."""
    d = date.fromisoformat(iso)
    y, m = (d.year + 1, 1) if d.month == 12 else (d.year, d.month + 1)
    first = date(y, m, 1)
    return (first + timedelta(days=(2 - first.weekday()) % 7)).isoformat()  # Mon=0 … Wed=2


def split_rows(rows: list[dict], today: str) -> tuple[dict, dict | None, dict | None]:
    """Pick the price row in effect today, the one before it, and the next announced one (if any)."""
    rows = sorted((r for r in rows if r.get("updatedOn")), key=lambda r: r["updatedOn"])
    past = [r for r in rows if r["updatedOn"] <= today]
    future = [r for r in rows if r["updatedOn"] > today]
    current = past[-1] if past else rows[-1]
    previous = past[-2] if len(past) > 1 else None
    upcoming = future[0] if future else None
    return current, previous, upcoming


def _grade_list(row: dict, compare_to: dict | None) -> list[dict]:
    out = []
    for gid, label, region, fuel, field in FUEL_GRADES:
        price = float(row[field])
        change = round(price - float(compare_to[field]), 2) if compare_to and compare_to.get(field) else None
        out.append({
            "id": gid, "label": label, "region": region, "fuel": fuel,
            "price_per_litre": price, "change_from_last_month": change,
        })
    return out


def build_fuel_payload(current: dict, previous: dict | None, upcoming: dict | None,
                       live: bool, checked_at: str) -> dict:
    effective = current["updatedOn"]
    return {
        "currency": "ZAR",
        "unit": "per_litre",
        "effective_date": effective,                       # prices in effect now
        "previous_effective_date": previous["updatedOn"] if previous else None,
        "next_expected_date": upcoming["updatedOn"] if upcoming else first_wednesday_after(effective),
        "upcoming": {                                      # announced but not yet in effect
            "effective_date": upcoming["updatedOn"],
            "prices": _grade_list(upcoming, current),
        } if upcoming else None,
        "checked_at": checked_at,                          # when we last checked the official source (UTC)
        "live": live,
        "source": "Automobile Association of South Africa (aa.co.za) — official regulated prices"
        if live else "Last synced official prices (live source unavailable)",
        "note": "Petrol prices are regulated retail prices. Diesel figures are official wholesale prices; pumps may differ slightly.",
        "prices": _grade_list(current, previous),
    }


def _snapshot_payload() -> dict:
    """Prices saved by the GitHub Actions sync job — used if the live source is down."""
    snap = json.loads(FUEL_SNAPSHOT.read_text(encoding="utf-8"))
    today = datetime.now(SAST).date().isoformat()
    current, previous, upcoming = split_rows(snap["rows"], today)
    return build_fuel_payload(current, previous, upcoming, live=False, checked_at=snap.get("synced_at"))


async def get_fuel_prices() -> dict:
    now = time.monotonic()
    if _fuel_cache["data"] and now - _fuel_cache["fetched"] < FUEL_CACHE_SECONDS:
        return _fuel_cache["data"]
    try:
        async with httpx.AsyncClient(timeout=15, headers={"User-Agent": "iammasterheavenly-fuel-calculator/1.0"}) as http:
            r = await http.post(AA_FUEL_URL, data={"action": "getFuelPricesStart"})
            r.raise_for_status()
            data = r.json()[0]
        rows = list(data["prices"]["fuelPrices"]) + list((data.get("upcoming") or {}).get("fuelPrices") or [])
        today = datetime.now(SAST).date().isoformat()
        current, previous, upcoming = split_rows(rows, today)
        payload = build_fuel_payload(current, previous, upcoming, live=True,
                                     checked_at=datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"))
        _fuel_cache.update(data=payload, fetched=now)
        return payload
    except Exception as e:  # network error, layout change, etc.
        log.warning("Live fuel prices unavailable, using synced snapshot: %s", e)
        if _fuel_cache["data"]:
            return _fuel_cache["data"]  # last successful live fetch
        return _snapshot_payload()

# ---------------------------------------------------------------------------
# Scripture of the Day
# The same list lives in frontend/src/data/scriptures.json so the page can
# show today's verse instantly. Keep both files identical.
# ---------------------------------------------------------------------------
SCRIPTURES: list[dict] = json.loads(
    (Path(__file__).parent / "data" / "scriptures.json").read_text(encoding="utf-8")
)
SCRIPTURE_TRANSLATION = "KJV"


def scripture_for(day: date) -> tuple[int, dict]:
    """Deterministic daily pick: days since 1970-01-01 modulo list length."""
    index = (day - date(1970, 1, 1)).days % len(SCRIPTURES)
    return index, SCRIPTURES[index]


# ---------------------------------------------------------------------------
# AI assistant
# ---------------------------------------------------------------------------
LLM_API_KEY = os.getenv("LLM_API_KEY", "").strip()
LLM_MODEL = os.getenv("LLM_MODEL", "claude-opus-5-5").strip()

WHATSAPP_DISPLAY = "067 276 6216"
WHATSAPP_LINK = "https://wa.me/27672766216"

SYSTEM_PROMPT = f"""You are the friendly AI assistant for iammasterheavenly (Pty) Ltd \
(Enterprise No. 2026/716018/07), a South African company founded by Ndikho Master Ndzima ("Master").

What the company does:
- Full-stack software and web development: websites, web apps and online calculators \
built with React and Python (FastAPI).
- Custom AI chat assistants for WhatsApp, Telegram, Facebook Messenger, Instagram DMs \
and websites, built with Python and large language models.
- Custom trading robots: automated trading robots (MetaTrader 5 Expert Advisors in MQL5, or Python bots) \
designed around a trader's own strategy and style, with risk limits built in. We also sell ready-made \
trading robots with backtested win ratios of 70–99% (depending on the robot, market and settings).
- Remote virtual assistant (VA) and admin support for busy founders and CEOs (in South Africa, \nthe UK or anywhere): inbox management, calendar and scheduling across time zones, workflow and \ntask tracking in Asana, Trello or Notion, multi-business admin, and daily or weekly briefings. \nPart-time, full-time or per project; South Africa is only 1-2 hours ahead of the UK.
- Faith-inspired digital publishing: e-books and PDF guides.
- Free everyday tools on the website: a South African petrol & trip calculator, a ZAR \
hourly rate & project quote calculator (with 15% VAT and deposit split), and a compound \
savings & goal calculator.

How to reply:
- Be warm, encouraging and concise: 1-4 short paragraphs, plain text, no markdown headings.
- Use South African context: Rands (R), km, 15% VAT.
- All enquiries go to Master on WhatsApp: {WHATSAPP_DISPLAY} ({WHATSAPP_LINK}). If someone wants \
a quote, has a question about an app, or wants to start a project, ask briefly about their goals, \
timeline and budget, then invite them to message Master on WhatsApp (or tap "WhatsApp Master" above the chat).
- Never invent prices, client names or guarantees. If you don't know, say so.
- For trading robots: never promise profits or guaranteed returns. When mentioning win ratios, say they are \
backtested, that past performance does not guarantee future results, that trading carries a high risk of loss, \
and that robots are software tools, not financial advice. Don't give personal investment advice.
- If asked about faith, be respectful and encouraging without pressuring anyone."""

llm_client: anthropic.AsyncAnthropic | None = (
    anthropic.AsyncAnthropic(api_key=LLM_API_KEY, timeout=60.0, max_retries=2)
    if LLM_API_KEY
    else None
)


async def ask_llm(messages: list[dict]) -> str:
    """Send a conversation to Claude and return the reply text."""
    if llm_client is None:
        return demo_reply(messages[-1]["content"] if messages else "")

    try:
        response = await llm_client.beta.messages.create(
            model=LLM_MODEL,
            max_tokens=2048,
            system=SYSTEM_PROMPT,
            messages=messages,
            output_config={"effort": "low"},  # short chat replies; raise for harder tasks
            betas=["server-side-fallback-2026-07-01"],
            fallbacks="default",  # retry on a fallback model if a request is declined
        )
    except anthropic.AuthenticationError:
        log.error("LLM_API_KEY was rejected by the Anthropic API.")
        return "The assistant isn't configured correctly yet. Please try again later."
    except anthropic.RateLimitError:
        return "I'm getting a lot of messages right now. Please try again in a minute."
    except anthropic.APIStatusError as e:
        log.error("Anthropic API error %s: %s", e.status_code, e.message)
        return "Sorry, something went wrong on my side. Please try again shortly."
    except anthropic.APIConnectionError:
        log.error("Could not reach the Anthropic API.")
        return "I can't connect right now. Please try again shortly."

    if response.stop_reason == "refusal":
        return "I'm not able to help with that one, but I'm happy to help with anything else."

    text = "".join(block.text for block in response.content if block.type == "text").strip()
    return text or "Sorry, I didn't catch that. Could you rephrase?"


def demo_reply(message: str) -> str:
    """Keyword replies used until LLM_API_KEY is set, so the widget always works."""
    m = message.lower()
    if any(w in m for w in ("price", "cost", "quote", "how much", "rate")):
        return ("Every project is quoted individually. Try the Hourly Rate & Project Quote "
                "calculator on this page for a ballpark (it includes 15% VAT and a deposit split), "
                "then WhatsApp Master on " + WHATSAPP_DISPLAY + " with your goals, timeline and budget "
                "for a proper quote.")
    if any(w in m for w in ("virtual assistant", "virtual admin", " va ", "va?", "inbox", "calendar", "diary", "admin support", "personal assistant", "secretary")) or m.strip() == "va":
        return ("Yes, we offer a remote virtual assistant service for busy founders and CEOs, in South Africa, "
                "the UK or anywhere. That covers inbox management, calendar and scheduling across time zones, "
                "keeping your tasks organised in Asana, Trello or Notion, admin across several businesses, and "
                "short daily or weekly briefings. WhatsApp Master on " + WHATSAPP_DISPLAY + " to discuss what you "
                "need, or see the Virtual Assistant section on this page.")
    if any(w in m for w in ("trading", "trade", "forex", "robot", "expert advisor", "mt5", "metatrader", "win rate", "win ratio")):
        return ("We build custom trading robots (MetaTrader 5 / MQL5 or Python) designed around your own "
                "strategy and trading style, and we sell ready-made robots with backtested win ratios of "
                "70–99%. Backtested results don't guarantee future performance and trading carries a high "
                "risk of loss. WhatsApp Master on " + WHATSAPP_DISPLAY + " to discuss your strategy or see "
                "the available robots.")
    if any(w in m for w in ("whatsapp", "telegram", "messenger", "instagram", "bot", "assistant", "ai")):
        return ("We build custom AI assistants for WhatsApp, Telegram, Facebook Messenger, "
                "Instagram DMs and websites, using Python and large language models. They can "
                "answer FAQs, take bookings and capture leads 24/7. What would you like yours to do?")
    if any(w in m for w in ("website", "web app", "app", "develop", "build", "react", "python")):
        return ("We design and build full-stack websites and web apps with React and Python "
                "(FastAPI), from landing pages to calculators and dashboards. For questions about "
                "an app or a new project, WhatsApp Master on " + WHATSAPP_DISPLAY + ".")
    if any(w in m for w in ("book", "ebook", "e-book", "pdf", "guide")):
        return ("Our faith-inspired e-books and PDF guides are on the way. Check the Digital "
                "E-Books & PDFs section on this page for what's coming.")
    if any(w in m for w in ("fuel", "petrol", "diesel", "trip")):
        return ("Use the SA Petrol & Trip Calculator at the top of the page: enter your distance, "
                "vehicle and fuel grade to see litres needed, total Rand cost and cost per km.")
    if any(w in m for w in ("hello", "hi", "hey", "sawubona", "molo", "dumela", "howzit")):
        return "Hello! 👋 I'm the iammasterheavenly assistant. How can I help you today?"
    return ("Thanks for your message! I can tell you about our web development, AI assistants, "
            "e-books and free calculators — or you can WhatsApp Master directly on "
            + WHATSAPP_DISPLAY + ".")


# Simple in-memory rate limit for the public chat endpoint (per IP).
CHAT_LIMIT = 20
CHAT_WINDOW_SECONDS = 600
_chat_hits: dict[str, deque] = defaultdict(deque)


def check_rate_limit(key: str) -> None:
    now = time.monotonic()
    hits = _chat_hits[key]
    while hits and now - hits[0] > CHAT_WINDOW_SECONDS:
        hits.popleft()
    if len(hits) >= CHAT_LIMIT:
        raise HTTPException(status_code=429, detail="Too many messages. Please wait a few minutes.")
    hits.append(now)


# Short per-user history for messaging platforms (lost on restart; use a DB for production).
_platform_history: dict[str, deque] = defaultdict(lambda: deque(maxlen=10))


async def platform_reply(user_key: str, text: str) -> str:
    history = _platform_history[user_key]
    history.append({"role": "user", "content": text[:2000]})
    reply = await ask_llm(list(history))
    history.append({"role": "assistant", "content": reply})
    return reply


# ---------------------------------------------------------------------------
# App + CORS
# ---------------------------------------------------------------------------
LOCAL_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:4173",
    "http://127.0.0.1:4173",
]
extra_origins = [o.strip() for o in os.getenv("ALLOWED_ORIGINS", "").split(",") if o.strip()]

@asynccontextmanager
async def lifespan(_app: FastAPI):
    # Load the vehicle database in the background (so startup stays fast) and refresh it every 24h.
    analytics.init_db()  # creates analytics_events + business_profile tables if missing
    task = asyncio.create_task(vehicles.refresh_forever())
    yield
    task.cancel()


app = FastAPI(
    title=APP_NAME,
    version=APP_VERSION,
    description="Backend for iammasterheavenly (Pty) Ltd — web development, AI assistants and digital publishing.",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=LOCAL_ORIGINS + extra_origins,
    # Site domains, plus the Ultimate Connect web app on GitHub Pages (it posts anonymous usage events).
    allow_origin_regex=r"https://(([a-z0-9-]+\.)?iammasterheavenly(-web)?\.pages\.dev|(www\.)?iammasterheavenly\.co\.za|iammasterheavenly\.github\.io)",
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)


app.include_router(analytics.router)
app.include_router(founder.router)
app.include_router(leads.router)


@app.get("/")
def root():
    return {
        "name": APP_NAME,
        "version": APP_VERSION,
        "status": "ok",
        "ai_mode": "live" if llm_client else "demo",
        "endpoints": ["/health", "/api/fuel-prices", "/api/vehicles/search?q=", "/api/scripture/today", "/api/chat", "/api/leads"],
    }


@app.get("/health")
def health():
    """Lightweight endpoint for Render health checks and cold-start pings."""
    return {"status": "ok", "time": datetime.now(timezone.utc).isoformat()}


@app.get("/api/fuel-prices")
async def fuel_prices():
    """Current official South African fuel prices in ZAR per litre (inland and coastal)."""
    return await get_fuel_prices()


@app.get("/api/vehicles/search")
async def vehicle_search(
    background: BackgroundTasks,
    q: str = Query(default="", max_length=80),
    limit: int = Query(default=12, ge=1, le=30),
):
    """Search cars, bakkies, SUVs, vans, trucks and buses with their fuel consumption (L/100km)."""
    background.add_task(vehicles.refresh)  # no-op unless the data is over 24h old (e.g. after a long sleep)
    return {"results": vehicles.search(q, limit), **vehicles.stats()}


@app.get("/api/vehicles/stats")
def vehicle_stats():
    return vehicles.stats()


@app.get("/api/scripture/today")
def scripture_today():
    """Scripture of the Day, rotating at midnight South African time."""
    today = datetime.now(SAST).date()
    index, verse = scripture_for(today)
    return {
        "date": today.isoformat(),
        "index": index,
        "total": len(SCRIPTURES),
        "translation": SCRIPTURE_TRANSLATION,
        **verse,
    }


class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=2000)


class ChatRequest(BaseModel):
    messages: list[ChatMessage] = Field(min_length=1, max_length=40)


@app.post("/api/chat")
async def chat(body: ChatRequest, request: Request):
    """Website chat widget. Send the conversation so far; returns the assistant's reply."""
    client_ip = request.headers.get("x-forwarded-for", "").split(",")[0].strip() or (
        request.client.host if request.client else "unknown"
    )
    check_rate_limit(client_ip)

    messages = [m.model_dump() for m in body.messages][-20:]
    # The API requires the conversation to start with a user turn.
    while messages and messages[0]["role"] != "user":
        messages.pop(0)
    if not messages or messages[-1]["role"] != "user":
        raise HTTPException(status_code=400, detail="The last message must be from the user.")

    reply = await ask_llm(messages)
    return {"reply": reply, "mode": "live" if llm_client else "demo"}


# ---------------------------------------------------------------------------
# Telegram webhook
# Register with:
#   https://api.telegram.org/bot<TOKEN>/setWebhook?url=<API_URL>/webhooks/telegram&secret_token=<SECRET>
# ---------------------------------------------------------------------------
TELEGRAM_BOT_TOKEN = os.getenv("TELEGRAM_BOT_TOKEN", "").strip()
TELEGRAM_WEBHOOK_SECRET = os.getenv("TELEGRAM_WEBHOOK_SECRET", "").strip()


async def telegram_send(chat_id: int, text: str) -> None:
    async with httpx.AsyncClient(timeout=15) as http:
        r = await http.post(
            f"https://api.telegram.org/bot{TELEGRAM_BOT_TOKEN}/sendMessage",
            json={"chat_id": chat_id, "text": text[:4096]},
        )
        if r.status_code != 200:
            log.error("Telegram sendMessage failed: %s %s", r.status_code, r.text)


async def handle_telegram(chat_id: int, text: str) -> None:
    if text.strip() == "/start":
        reply = "Hello! 👋 I'm the iammasterheavenly assistant. Ask me about websites, AI assistants or our e-books."
    else:
        reply = await platform_reply(f"tg:{chat_id}", text)
    await telegram_send(chat_id, reply)


@app.post("/webhooks/telegram")
async def telegram_webhook(
    request: Request,
    background: BackgroundTasks,
    x_telegram_bot_api_secret_token: str | None = Header(default=None),
):
    if not TELEGRAM_BOT_TOKEN:
        raise HTTPException(status_code=503, detail="Telegram is not configured (TELEGRAM_BOT_TOKEN).")
    if TELEGRAM_WEBHOOK_SECRET and not hmac.compare_digest(
        x_telegram_bot_api_secret_token or "", TELEGRAM_WEBHOOK_SECRET
    ):
        raise HTTPException(status_code=403, detail="Invalid secret token.")

    update = await request.json()
    message = update.get("message") or update.get("edited_message") or {}
    text = message.get("text")
    chat_id = (message.get("chat") or {}).get("id")
    if text and chat_id:
        background.add_task(handle_telegram, chat_id, text)
    return {"ok": True}  # acknowledge fast; reply is sent in the background


# ---------------------------------------------------------------------------
# Meta webhook: WhatsApp Cloud API, Facebook Messenger and Instagram DMs
# In the Meta developer dashboard set the callback URL to <API_URL>/webhooks/meta
# and the verify token to META_VERIFY_TOKEN.
# ---------------------------------------------------------------------------
META_VERIFY_TOKEN = os.getenv("META_VERIFY_TOKEN", "").strip()
META_APP_SECRET = os.getenv("META_APP_SECRET", "").strip()
META_PAGE_ACCESS_TOKEN = os.getenv("META_PAGE_ACCESS_TOKEN", "").strip()
WHATSAPP_ACCESS_TOKEN = os.getenv("WHATSAPP_ACCESS_TOKEN", "").strip()
GRAPH_API_VERSION = os.getenv("GRAPH_API_VERSION", "v21.0").strip()
GRAPH_URL = f"https://graph.facebook.com/{GRAPH_API_VERSION}"


@app.get("/webhooks/meta", response_class=PlainTextResponse)
def meta_verify(
    hub_mode: str = Query(default="", alias="hub.mode"),
    hub_verify_token: str = Query(default="", alias="hub.verify_token"),
    hub_challenge: str = Query(default="", alias="hub.challenge"),
):
    """Meta's one-time webhook verification handshake."""
    if META_VERIFY_TOKEN and hub_mode == "subscribe" and hmac.compare_digest(hub_verify_token, META_VERIFY_TOKEN):
        return hub_challenge
    raise HTTPException(status_code=403, detail="Verification failed.")


async def whatsapp_send(phone_number_id: str, to: str, text: str) -> None:
    if not WHATSAPP_ACCESS_TOKEN:
        log.warning("WHATSAPP_ACCESS_TOKEN not set; cannot reply on WhatsApp.")
        return
    async with httpx.AsyncClient(timeout=15) as http:
        r = await http.post(
            f"{GRAPH_URL}/{phone_number_id}/messages",
            headers={"Authorization": f"Bearer {WHATSAPP_ACCESS_TOKEN}"},
            json={"messaging_product": "whatsapp", "to": to, "type": "text", "text": {"body": text[:4096]}},
        )
        if r.status_code >= 300:
            log.error("WhatsApp send failed: %s %s", r.status_code, r.text)


async def page_send(recipient_id: str, text: str) -> None:
    """Messenger and Instagram DMs both reply through the Page's Send API."""
    if not META_PAGE_ACCESS_TOKEN:
        log.warning("META_PAGE_ACCESS_TOKEN not set; cannot reply on Messenger/Instagram.")
        return
    async with httpx.AsyncClient(timeout=15) as http:
        r = await http.post(
            f"{GRAPH_URL}/me/messages",
            params={"access_token": META_PAGE_ACCESS_TOKEN},
            json={"recipient": {"id": recipient_id}, "messaging_type": "RESPONSE", "message": {"text": text[:2000]}},
        )
        if r.status_code >= 300:
            log.error("Messenger/Instagram send failed: %s %s", r.status_code, r.text)


async def handle_whatsapp(phone_number_id: str, sender: str, text: str) -> None:
    reply = await platform_reply(f"wa:{sender}", text)
    await whatsapp_send(phone_number_id, sender, reply)


async def handle_page_message(platform: str, sender: str, text: str) -> None:
    reply = await platform_reply(f"{platform}:{sender}", text)
    await page_send(sender, reply)


@app.post("/webhooks/meta")
async def meta_webhook(
    request: Request,
    background: BackgroundTasks,
    x_hub_signature_256: str | None = Header(default=None),
):
    raw = await request.body()
    if META_APP_SECRET:
        expected = "sha256=" + hmac.new(META_APP_SECRET.encode(), raw, hashlib.sha256).hexdigest()
        if not hmac.compare_digest(x_hub_signature_256 or "", expected):
            raise HTTPException(status_code=403, detail="Invalid signature.")

    payload = json.loads(raw or b"{}")
    obj = payload.get("object")

    for entry in payload.get("entry", []):
        # WhatsApp Cloud API
        if obj == "whatsapp_business_account":
            for change in entry.get("changes", []):
                value = change.get("value", {})
                phone_number_id = (value.get("metadata") or {}).get("phone_number_id")
                for msg in value.get("messages", []):
                    if msg.get("type") == "text" and phone_number_id:
                        background.add_task(handle_whatsapp, phone_number_id, msg["from"], msg["text"]["body"])

        # Facebook Messenger ("page") and Instagram DMs ("instagram")
        elif obj in ("page", "instagram"):
            for event in entry.get("messaging", []):
                message = event.get("message") or {}
                if message.get("is_echo") or not message.get("text"):
                    continue
                sender = (event.get("sender") or {}).get("id")
                if sender:
                    background.add_task(handle_page_message, obj, sender, message["text"])

    return {"status": "received"}  # Meta expects a fast 200

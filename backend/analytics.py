"""
POPIA-friendly, anonymous usage analytics for the iammasterheavenly website.

What is stored (table `analytics_events`):
  * event_type      "page_view" or "calculator_run"
  * path            the page path, e.g. "/" or "/cv" (query strings and fragments are dropped)
  * session_hash    a one-way hash of a random per-tab ID the browser makes up — it is NOT linked to a
                    person, account, device fingerprint or IP address, and changes every new browser tab
  * calculator fields (only for calculator_run): trip_mode, has_existing_fuel, vehicle_condition,
                    driving_environment, unit_used — all from fixed lists of allowed values
  * created_at      UTC timestamp

What is NEVER stored: IP addresses, user-agents, GPS/location, names, emails, phone numbers, or free text.
The Cloudflare proxy (frontend/functions/api/[[path]].js) also strips visitor IP headers before
requests reach this API.

Database: SQLite by default (backend/data/analytics.db). Set DATABASE_URL to use MySQL instead, e.g.
  DATABASE_URL=mysql+pymysql://user:password@host:3306/iammasterheavenly
The schema is created automatically on startup (see also backend/schema.sql).
"""

from __future__ import annotations

import hashlib
import json
import os
from datetime import datetime, timezone
from pathlib import Path
from typing import Literal

from fastapi import APIRouter, BackgroundTasks
from pydantic import BaseModel, Field
from sqlalchemy import (
    Boolean, Column, DateTime, Integer, MetaData, String, Table, Text, create_engine, insert, select,
)

DATA_DIR = Path(__file__).parent / "data"
DEFAULT_SQLITE = f"sqlite:///{(DATA_DIR / 'analytics.db').as_posix()}"
DATABASE_URL = os.getenv("DATABASE_URL", "").strip() or DEFAULT_SQLITE

# Secret "pepper" for hashing session IDs; falls back to a fixed app string if not set.
ANALYTICS_SALT = os.getenv("ANALYTICS_SALT", "iammasterheavenly-analytics")

engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True,
    **({"connect_args": {"check_same_thread": False}} if DATABASE_URL.startswith("sqlite") else {}),
)
metadata = MetaData()

analytics_events = Table(
    "analytics_events", metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("event_type", String(32), nullable=False, index=True),
    Column("path", String(200), nullable=False, default="/"),
    Column("session_hash", String(32), nullable=False, index=True),
    Column("trip_mode", String(16)),
    Column("has_existing_fuel", Boolean),
    Column("vehicle_condition", String(16)),
    Column("driving_environment", String(16)),
    Column("unit_used", String(8)),
    Column("created_at", DateTime, nullable=False, index=True),
)

business_profile = Table(
    "business_profile", metadata,
    Column("id", Integer, primary_key=True),
    Column("data", Text, nullable=False),          # JSON document (Text works on SQLite and MySQL)
    Column("updated_at", DateTime, nullable=False),
)


def init_db() -> None:
    DATA_DIR.mkdir(exist_ok=True)
    metadata.create_all(engine)


def now_utc() -> datetime:
    return datetime.now(timezone.utc).replace(tzinfo=None)  # stored as naive UTC (portable)


def hash_session(raw: str) -> str:
    return hashlib.sha256(f"{ANALYTICS_SALT}:{raw}".encode()).hexdigest()[:32]


def clean_path(path: str) -> str:
    p = (path or "/").split("?")[0].split("#")[0].strip() or "/"
    if not p.startswith("/"):
        p = "/" + p
    return p[:200]


# ---------------------------------------------------------------------------
# Public tracking endpoint
# ---------------------------------------------------------------------------
class CalcMeta(BaseModel):
    trip_mode: Literal["full", "mid"] = "full"
    has_existing_fuel: bool = False
    vehicle_condition: Literal["modern", "older", "worn"] = "modern"
    driving_environment: Literal["highway", "mixed", "city"] = "mixed"
    unit_used: Literal["l100", "kml"] = "l100"


class TrackEvent(BaseModel):
    event: Literal["page_view", "calculator_run"]
    path: str = Field("/", max_length=300)
    session_id: str = Field(..., min_length=8, max_length=64)
    meta: CalcMeta | None = None


def _store(ev: TrackEvent) -> None:
    row = {
        "event_type": ev.event,
        "path": clean_path(ev.path),
        "session_hash": hash_session(ev.session_id),
        "created_at": now_utc(),
    }
    if ev.event == "calculator_run":
        m = ev.meta or CalcMeta()
        row.update(m.model_dump())
    with engine.begin() as conn:
        conn.execute(insert(analytics_events).values(**row))


router = APIRouter()


@router.post("/api/analytics/track", status_code=204)
async def track(ev: TrackEvent, background: BackgroundTasks):
    """Log one anonymous event. Returns immediately (204); the insert runs in the background."""
    background.add_task(_store, ev)


# ---------------------------------------------------------------------------
# Business profile (used by the founder portal)
# ---------------------------------------------------------------------------
DEFAULT_PROFILE_FILE = DATA_DIR / "business_profile.default.json"


def get_profile() -> dict:
    with engine.connect() as conn:
        row = conn.execute(select(business_profile.c.data, business_profile.c.updated_at).where(business_profile.c.id == 1)).first()
    if row:
        data = json.loads(row.data)
        data["_updated_at"] = row.updated_at.isoformat() + "Z"
        return data
    data = json.loads(DEFAULT_PROFILE_FILE.read_text(encoding="utf-8"))
    data["_updated_at"] = None
    return data


def save_profile(data: dict) -> dict:
    data = {k: v for k, v in data.items() if not k.startswith("_")}
    payload = json.dumps(data, ensure_ascii=False)
    with engine.begin() as conn:
        exists = conn.execute(select(business_profile.c.id).where(business_profile.c.id == 1)).first()
        if exists:
            conn.execute(business_profile.update().where(business_profile.c.id == 1).values(data=payload, updated_at=now_utc()))
        else:
            conn.execute(insert(business_profile).values(id=1, data=payload, updated_at=now_utc()))
    return get_profile()

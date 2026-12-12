"""
POPIA-friendly, anonymous usage analytics for the iammasterheavenly website.

What is stored (table `analytics_events`):
  * event_type      "page_view", "calculator_run" or "feature_use"
  * feature         which app/feature was used (fixed list, see FEATURES) — for feature_use / calculator_run
  * path            the page path, e.g. "/" or "/cv" (query strings and fragments are dropped)
  * session_hash    a one-way hash of a random per-tab ID the browser makes up — it is NOT linked to a
                    person, account, device fingerprint or IP address, and changes every new browser tab
  * calculator fields (only for calculator_run): trip_mode, has_existing_fuel, vehicle_condition,
                    driving_environment, unit_used — all from fixed lists of allowed values
  * uid             random unique ID per event (lets the sync script upsert without duplicates)
  * created_at      UTC timestamp

What is NEVER stored: IP addresses, user-agents, GPS/location, names, emails, phone numbers, or free text.

Database (DATABASE_URL):
  * PostgreSQL (recommended, persistent):  postgresql://user:pass@host:5432/iammasterheavenly?sslmode=require
  * MySQL:                                  mysql+pymysql://user:pass@host:3306/iammasterheavenly
  * Fallback when unset: SQLite file backend/data/analytics.db (NOT persistent on Render's free plan).
Tables are created automatically on startup, and missing columns are added (see migrate()).
"""

from __future__ import annotations

import hashlib
import json
import os
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Literal

from fastapi import APIRouter, BackgroundTasks
from pydantic import BaseModel, Field
from sqlalchemy import (
    Boolean, Column, DateTime, Integer, MetaData, String, Table, Text, create_engine, inspect, insert, select, text,
)

DATA_DIR = Path(__file__).parent / "data"
DEFAULT_SQLITE = f"sqlite:///{(DATA_DIR / 'analytics.db').as_posix()}"


def normalize_db_url(url: str) -> str:
    """Accept the URL formats hosts hand out (postgres://, postgresql://) and pick the psycopg 3 driver."""
    url = (url or "").strip()
    if not url:
        return DEFAULT_SQLITE
    if url.startswith("postgres://"):
        url = "postgresql://" + url[len("postgres://"):]
    if url.startswith("postgresql://"):
        url = "postgresql+psycopg://" + url[len("postgresql://"):]
    if url.startswith("mysql://"):
        url = "mysql+pymysql://" + url[len("mysql://"):]
    return url


DATABASE_URL = normalize_db_url(os.getenv("DATABASE_URL", ""))
IS_PERSISTENT = not DATABASE_URL.startswith("sqlite")

# Secret "pepper" for hashing session IDs; falls back to a fixed app string if not set.
ANALYTICS_SALT = os.getenv("ANALYTICS_SALT", "iammasterheavenly-analytics")


def make_engine(url: str):
    return create_engine(
        url,
        pool_pre_ping=True,
        **({"connect_args": {"check_same_thread": False}} if url.startswith("sqlite") else {"pool_size": 5, "max_overflow": 5}),
    )


engine = make_engine(DATABASE_URL)
metadata = MetaData()

analytics_events = Table(
    "analytics_events", metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("uid", String(36), unique=True),
    Column("event_type", String(32), nullable=False, index=True),
    Column("feature", String(48), index=True),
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
    Column("data", Text, nullable=False),          # JSON document (Text works on SQLite, MySQL and PostgreSQL)
    Column("updated_at", DateTime, nullable=False),
)

# Founder login security (single row, id = 1): TOTP 2FA secret and hashed backup codes.
founder_security = Table(
    "founder_security", metadata,
    Column("id", Integer, primary_key=True),
    Column("totp_secret", String(64)),
    Column("totp_enabled", Boolean, nullable=False, default=False),
    Column("pending_secret", String(64)),
    Column("backup_codes", Text),                 # JSON list of "salt$pbkdf2-hash" strings
    Column("last_totp_step", Integer),            # stops a 6-digit code being reused
    Column("updated_at", DateTime, nullable=False),
)

# Columns added after the first release — migrate() adds them to existing tables.
_ADDED_COLUMNS = {
    "analytics_events": {"uid": "VARCHAR(36)", "feature": "VARCHAR(48)"},
}


def legacy_uid(event_type, feature, path, session_hash, created_at) -> str:
    """Deterministic uid for rows created before the uid column existed (same rows -> same uid everywhere)."""
    created = created_at.isoformat() if hasattr(created_at, "isoformat") else str(created_at).replace(" ", "T")
    return hashlib.sha256(f"{event_type}|{feature}|{path}|{session_hash}|{created}".encode()).hexdigest()[:36]


def migrate() -> None:
    insp = inspect(engine)
    with engine.begin() as conn:
        for table, cols in _ADDED_COLUMNS.items():
            if not insp.has_table(table):
                continue
            existing = {c["name"] for c in insp.get_columns(table)}
            for name, ddl in cols.items():
                if name not in existing:
                    conn.execute(text(f"ALTER TABLE {table} ADD COLUMN {name} {ddl}"))
        # Backfill uids on older rows so syncing never duplicates them.
        if insp.has_table("analytics_events"):
            e = analytics_events
            legacy = conn.execute(select(e.c.id, e.c.event_type, e.c.feature, e.c.path, e.c.session_hash, e.c.created_at).where(e.c.uid.is_(None))).all()
            for r in legacy:
                conn.execute(e.update().where(e.c.id == r.id).values(uid=legacy_uid(r.event_type, r.feature, r.path, r.session_hash, r.created_at)))
        # uid must be unique so scripts/sync_db.py can upsert with ON CONFLICT (uid) DO NOTHING.
        if insp.has_table("analytics_events"):
            unique_cols = [set(ix["column_names"]) for ix in insp.get_indexes("analytics_events") if ix.get("unique")]
            unique_cols += [set(uc["column_names"]) for uc in insp.get_unique_constraints("analytics_events")]
            if {"uid"} not in unique_cols:
                conn.execute(text("CREATE UNIQUE INDEX uq_analytics_events_uid ON analytics_events (uid)"))


def init_db() -> None:
    DATA_DIR.mkdir(exist_ok=True)
    metadata.create_all(engine)
    migrate()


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
# Registered apps & features (the founder dashboard reports on each of these)
# ---------------------------------------------------------------------------
FEATURES: dict[str, str] = {
    "fuel_calculator": "Fuel & Distance Calculator",
    "vehicle_search": "Vehicle search",
    "quote_calculator": "Hourly Rate & Quote Calculator",
    "savings_calculator": "Savings & Goal Calculator",
    "ai_chat": "AI Chat Assistant",
    "scripture_copy": "Scripture of the Day — copy",
    "scripture_share": "Scripture of the Day — WhatsApp share",
    "whatsapp_click": "WhatsApp enquiries",
    "enquiry_sent": "Enquiry form sent",
    "cv_print": "CV download / print",
    "spaza_open": "Spaza Stock app",
    "portfolio_open": "Portfolio app links",
    # Ultimate Connect (web app + Android). Events come from the app itself; path = /uc/<platform>/<screen>.
    "uc_open": "Ultimate Connect — app opens",
    "uc_screen": "Ultimate Connect — screens viewed",
    "uc_search": "Ultimate Connect — searches",
    "uc_call": "Ultimate Connect — call taps",
    "uc_whatsapp": "Ultimate Connect — WhatsApp taps",
    "uc_directions": "Ultimate Connect — directions taps",
    "uc_website": "Ultimate Connect — website taps",
    "uc_register": "Ultimate Connect — business registrations",
}
UC_FEATURES = [k for k in FEATURES if k.startswith("uc_")]
FeatureName = Literal[
    "vehicle_search", "quote_calculator", "savings_calculator", "ai_chat", "scripture_copy",
    "scripture_share", "whatsapp_click", "enquiry_sent", "cv_print", "spaza_open", "portfolio_open",
    "uc_open", "uc_screen", "uc_search", "uc_call", "uc_whatsapp", "uc_directions", "uc_website", "uc_register",
]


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
    event: Literal["page_view", "calculator_run", "feature_use"]
    path: str = Field("/", max_length=300)
    session_id: str = Field(..., min_length=8, max_length=64)
    feature: FeatureName | None = None
    meta: CalcMeta | None = None


def _store(ev: TrackEvent) -> None:
    if ev.event == "feature_use" and not ev.feature:
        return
    row = {
        "uid": str(uuid.uuid4()),
        "event_type": ev.event,
        "feature": "fuel_calculator" if ev.event == "calculator_run" else ev.feature if ev.event == "feature_use" else None,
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
# Business / company profile (used by the founder portal)
# ---------------------------------------------------------------------------
DEFAULT_PROFILE_FILE = DATA_DIR / "business_profile.default.json"


def get_profile() -> dict:
    with engine.connect() as conn:
        row = conn.execute(select(business_profile.c.data, business_profile.c.updated_at).where(business_profile.c.id == 1)).first()
    if row:
        data = {**json.loads(DEFAULT_PROFILE_FILE.read_text(encoding="utf-8")), **json.loads(row.data)}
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


# ---------------------------------------------------------------------------
# Founder security row (2FA)
# ---------------------------------------------------------------------------
def get_security() -> dict:
    with engine.connect() as conn:
        row = conn.execute(select(founder_security).where(founder_security.c.id == 1)).mappings().first()
    if not row:
        return {"totp_secret": None, "totp_enabled": False, "pending_secret": None, "backup_codes": [], "last_totp_step": None}
    d = dict(row)
    d["backup_codes"] = json.loads(d["backup_codes"] or "[]")
    return d


def save_security(**changes) -> None:
    if "backup_codes" in changes:
        changes["backup_codes"] = json.dumps(changes["backup_codes"])
    changes["updated_at"] = now_utc()
    with engine.begin() as conn:
        exists = conn.execute(select(founder_security.c.id).where(founder_security.c.id == 1)).first()
        if exists:
            conn.execute(founder_security.update().where(founder_security.c.id == 1).values(**changes))
        else:
            conn.execute(insert(founder_security).values(id=1, totp_enabled=False, **changes))

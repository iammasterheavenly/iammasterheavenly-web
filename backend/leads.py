"""
Project intake leads from /start-project.

  * POST /api/leads            Public: save a project request (POPIA consent required)
  * GET  /api/founder/leads    Founder only: newest leads first
  * POST /api/referrers        Public: join the referral programme, returns a personal referral code
  * GET  /api/founder/referrers  Founder only: referrers with how many leads each one sent

Optional environment variables:
  FOUNDER_TELEGRAM_CHAT_ID   If set (with TELEGRAM_BOT_TOKEN), each new lead is also sent to Master on Telegram.
"""

from __future__ import annotations

import os
import re
import secrets
import time
from collections import deque
from typing import Literal

import httpx
from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Query
from pydantic import BaseModel, Field, field_validator
from sqlalchemy import Boolean, Column, DateTime, Integer, String, Table, Text, func, insert, select

from analytics import engine, metadata, now_utc
from founder import require_founder

project_leads = Table(
    "project_leads", metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("ref", String(16), unique=True, nullable=False),
    Column("project_type", String(16), nullable=False),
    Column("timeline", String(16), nullable=False),
    Column("budget", String(16), nullable=False),
    Column("name", String(80), nullable=False),
    Column("business", String(120)),
    Column("phone", String(20), nullable=False),
    Column("note", Text),
    Column("consent", Boolean, nullable=False),
    Column("source_path", String(200)),
    Column("referral_code", String(16), index=True),
    Column("created_at", DateTime, nullable=False, index=True),
)

# Referral programme: anyone can join and share /?ref=CODE. Commission terms are shown on the site.
referrers = Table(
    "referrers", metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("code", String(16), unique=True, nullable=False),
    Column("name", String(80), nullable=False),
    Column("phone", String(20), nullable=False, unique=True),
    Column("consent", Boolean, nullable=False),
    Column("created_at", DateTime, nullable=False),
)

CODE_RE = re.compile(r"^[A-Z0-9]{2,8}-[A-Z0-9]{3,6}$")

LABELS = {
    "project_type": {"website": "Website", "app": "Web / Mobile App", "bot": "WhatsApp / AI Bot", "system": "Custom System"},
    "timeline": {"asap": "ASAP / 2 Weeks", "1_month": "1 Month", "flexible": "Flexible"},
    "budget": {"2500_5000": "R2,500–R5,000", "5000_15000": "R5,000–R15,000", "15000_plus": "R15,000+", "guidance": "Need guidance"},
}


class LeadIn(BaseModel):
    project_type: Literal["website", "app", "bot", "system"]
    timeline: Literal["asap", "1_month", "flexible"]
    budget: Literal["2500_5000", "5000_15000", "15000_plus", "guidance"]
    name: str = Field(min_length=2, max_length=80)
    business: str = Field(default="", max_length=120)
    phone: str = Field(min_length=9, max_length=20)
    note: str = Field(default="", max_length=1000)
    consent: bool
    website: str = Field(default="", max_length=200)  # honeypot: real visitors leave it empty
    source_path: str = Field(default="/start-project", max_length=200)
    referral_code: str = Field(default="", max_length=16)

    @field_validator("referral_code")
    @classmethod
    def clean_code(cls, v: str) -> str:
        v = v.strip().upper()
        return v if CODE_RE.match(v) else ""  # unknown formats are ignored, never rejected

    @field_validator("phone")
    @classmethod
    def sa_phone(cls, v: str) -> str:
        digits = re.sub(r"\D", "", v)
        if digits.startswith("0") and len(digits) == 10:
            digits = "27" + digits[1:]
        if not 9 <= len(digits) <= 13:
            raise ValueError("Enter a valid WhatsApp number")
        return "+" + digits


# The Pages proxy strips visitor IPs (POPIA), so throttle globally and per phone number instead.
_recent: deque[float] = deque()
_by_phone: dict[str, float] = {}


def _throttle(phone: str) -> None:
    now = time.time()
    while _recent and now - _recent[0] > 60:
        _recent.popleft()
    if len(_recent) >= 20 or now - _by_phone.get(phone, 0) < 30:
        raise HTTPException(429, "Too many requests — please try again in a minute, or WhatsApp us.")
    _recent.append(now)
    _by_phone[phone] = now


async def _notify_telegram(row: dict) -> None:
    token = os.getenv("TELEGRAM_BOT_TOKEN", "").strip()
    chat_id = os.getenv("FOUNDER_TELEGRAM_CHAT_ID", "").strip()
    if not token or not chat_id:
        return
    text = (
        f"New project lead {row['ref']}\n"
        f"{LABELS['project_type'][row['project_type']]} · {LABELS['timeline'][row['timeline']]} · {LABELS['budget'][row['budget']]}\n"
        f"{row['name']}{' (' + row['business'] + ')' if row['business'] else ''}\n"
        f"WhatsApp: https://wa.me/{row['phone'].lstrip('+')}\n"
        f"{row['note'] or ''}"
        f"{chr(10) + 'Referred by: ' + row['referral_code'] if row.get('referral_code') else ''}"
    )
    try:
        async with httpx.AsyncClient(timeout=10) as client:
            await client.post(f"https://api.telegram.org/bot{token}/sendMessage", json={"chat_id": chat_id, "text": text})
    except httpx.HTTPError:
        pass  # the lead is already saved; a failed alert must not fail the request


router = APIRouter()


@router.post("/api/leads", status_code=201)
def create_lead(body: LeadIn, background: BackgroundTasks):
    if body.website:  # bot filled the honeypot: pretend success, store nothing
        return {"ok": True, "ref": "IMH-" + secrets.token_hex(3).upper()}
    if not body.consent:
        raise HTTPException(400, "Consent is required so we may store your details and contact you.")
    _throttle(body.phone)
    row = {
        "ref": "IMH-" + secrets.token_hex(3).upper(),
        "project_type": body.project_type,
        "timeline": body.timeline,
        "budget": body.budget,
        "name": body.name.strip(),
        "business": body.business.strip(),
        "phone": body.phone,
        "note": body.note.strip(),
        "consent": True,
        "source_path": body.source_path[:200],
        "referral_code": None,
        "created_at": now_utc(),
    }
    with engine.begin() as conn:
        if body.referral_code and conn.execute(select(referrers.c.id).where(referrers.c.code == body.referral_code)).first():
            row["referral_code"] = body.referral_code
        conn.execute(insert(project_leads).values(**row))
    background.add_task(_notify_telegram, row)
    return {"ok": True, "ref": row["ref"]}


@router.get("/api/founder/leads")
def list_leads(limit: int = Query(100, ge=1, le=500), _: dict = Depends(require_founder)):
    with engine.connect() as conn:
        rows = conn.execute(select(project_leads).order_by(project_leads.c.created_at.desc()).limit(limit)).mappings().all()
    return {
        "leads": [
            {**{k: v for k, v in r.items() if k != "id"}, "created_at": r["created_at"].isoformat(),
             "labels": {k: LABELS[k][r[k]] for k in LABELS}}
            for r in rows
        ]
    }


class ReferrerIn(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    phone: str = Field(min_length=9, max_length=20)
    consent: bool
    website: str = Field(default="", max_length=200)  # honeypot

    _phone = field_validator("phone")(LeadIn.sa_phone.__func__)


def _make_code(name: str) -> str:
    stem = re.sub(r"[^A-Z0-9]", "", name.upper().split()[0])[:8] or "REF"
    if len(stem) < 2:
        stem = (stem + "REF")[:3]
    return f"{stem}-{secrets.token_hex(2).upper()}"


@router.post("/api/referrers", status_code=201)
def join_referrals(body: ReferrerIn):
    if body.website:
        return {"ok": True, "code": _make_code(body.name)}
    if not body.consent:
        raise HTTPException(400, "Consent is required so we may store your details and pay your commission.")
    with engine.begin() as conn:
        existing = conn.execute(select(referrers.c.code).where(referrers.c.phone == body.phone)).first()
        if existing:  # same number joins again: give back the same code
            return {"ok": True, "code": existing.code, "existing": True}
        _throttle(body.phone)
        for _ in range(5):
            code = _make_code(body.name)
            if not conn.execute(select(referrers.c.id).where(referrers.c.code == code)).first():
                break
        conn.execute(insert(referrers).values(code=code, name=body.name.strip(), phone=body.phone, consent=True, created_at=now_utc()))
    return {"ok": True, "code": code}


@router.get("/api/founder/referrers")
def list_referrers(_: dict = Depends(require_founder)):
    counts = (
        select(project_leads.c.referral_code, func.count().label("leads"))
        .where(project_leads.c.referral_code.is_not(None))
        .group_by(project_leads.c.referral_code)
        .subquery()
    )
    with engine.connect() as conn:
        rows = conn.execute(
            select(referrers.c.code, referrers.c.name, referrers.c.phone, referrers.c.created_at, func.coalesce(counts.c.leads, 0).label("leads"))
            .select_from(referrers.outerjoin(counts, counts.c.referral_code == referrers.c.code))
            .order_by(referrers.c.created_at.desc())
        ).mappings().all()
    return {"referrers": [{**r, "created_at": r["created_at"].isoformat()} for r in rows]}

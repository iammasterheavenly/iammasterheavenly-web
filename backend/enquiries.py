"""
Website enquiries ("Get a free mock-up" form on /services).

Unlike the anonymous analytics, this stores personal information that a visitor chooses to send, so it follows
POPIA's basics:
  * Purpose: only to reply to the enquiry. The form says so, and a consent tick box is required.
  * Minimal: name, optional business name, one contact (WhatsApp number or email), the service and a short message.
  * No IP address, user-agent or location (the Cloudflare proxy strips IP headers before the API sees them).
  * Retention: rows older than ENQUIRY_RETENTION_DAYS (default 365) are deleted on startup and on every new enquiry.
  * Access: only the founder portal (signed session cookie) can list, update or delete them.

  POST   /api/enquiries                    public form; 201 {"ok": true}
  GET    /api/founder/enquiries            newest first (founder only)
  PATCH  /api/founder/enquiries/{uid}      {"status": "new"|"contacted"|"won"|"closed"} (founder only)
  DELETE /api/founder/enquiries/{uid}      delete one, e.g. when someone asks to be forgotten (founder only)
"""

from __future__ import annotations

import os
import re
import time
import uuid
from collections import deque
from datetime import timedelta
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field, field_validator, model_validator
from sqlalchemy import Boolean, Column, DateTime, Integer, String, Table, Text, delete, insert, select, update

import analytics as an
from founder import require_founder

enquiries = Table(
    "enquiries", an.metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("uid", String(36), unique=True, nullable=False),
    Column("name", String(80), nullable=False),
    Column("business", String(120)),
    Column("service", String(32), nullable=False),
    Column("contact", String(120), nullable=False),     # WhatsApp number or email, as the visitor typed it
    Column("area", String(80)),
    Column("message", Text, nullable=False),
    Column("consent", Boolean, nullable=False),
    Column("status", String(16), nullable=False, default="new", index=True),
    Column("created_at", DateTime, nullable=False, index=True),
)

SERVICES = {
    "starter_site": "Starter business website",
    "web_app": "Web app or online system",
    "ai_assistant": "WhatsApp / website AI assistant",
    "tracesa": "TraceSA (stock & traceability app)",
    "ngo_site": "NGO, church or community website",
    "virtual_assistant": "Virtual assistant support",
    "other": "Something else",
}
ServiceId = Literal["starter_site", "web_app", "ai_assistant", "tracesa", "ngo_site", "virtual_assistant", "other"]
Status = Literal["new", "contacted", "won", "closed"]

RETENTION_DAYS = int(os.getenv("ENQUIRY_RETENTION_DAYS", "365"))

# The proxy removes visitor IPs, so this is a site-wide limit: enough for real visitors, low enough to stop floods.
LIMIT = int(os.getenv("ENQUIRY_LIMIT_PER_HOUR", "30"))
_hits: deque[float] = deque()

_EMAIL = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
_PHONE = re.compile(r"^\+?[0-9 ()-]{9,20}$")


def _clean(s: str | None) -> str | None:
    if s is None:
        return None
    s = " ".join(s.split()) if "\n" not in s else s.strip()
    return s or None


class EnquiryIn(BaseModel):
    name: str = Field(..., min_length=2, max_length=80)
    business: str | None = Field(None, max_length=120)
    service: ServiceId = "starter_site"
    contact: str = Field(..., min_length=5, max_length=120)
    area: str | None = Field(None, max_length=80)
    message: str = Field(..., min_length=5, max_length=2000)
    consent: bool
    website: str | None = Field(None, max_length=200)  # honeypot: hidden from people, bots fill it in

    @field_validator("name", "business", "contact", "area", "message", mode="before")
    @classmethod
    def strip(cls, v):
        return _clean(v) if isinstance(v, str) else v

    @field_validator("contact")
    @classmethod
    def valid_contact(cls, v: str) -> str:
        if not (_EMAIL.match(v) or _PHONE.match(v)):
            raise ValueError("Enter a WhatsApp number or an email address")
        return v

    @model_validator(mode="after")
    def needs_consent(self):
        if not self.consent:
            raise ValueError("Please tick the box so we may contact you about this enquiry")
        return self


class StatusIn(BaseModel):
    status: Status


def _rate_limit() -> None:
    now = time.monotonic()
    while _hits and now - _hits[0] > 3600:
        _hits.popleft()
    if len(_hits) >= LIMIT:
        raise HTTPException(429, "Too many enquiries right now. Please WhatsApp Master instead.")
    _hits.append(now)


def purge_old() -> int:
    """Delete enquiries past the retention period (POPIA: keep personal information no longer than needed)."""
    cutoff = an.now_utc() - timedelta(days=RETENTION_DAYS)
    with an.engine.begin() as conn:
        return conn.execute(delete(enquiries).where(enquiries.c.created_at < cutoff)).rowcount or 0


def _row(r) -> dict:
    d = dict(r._mapping)
    d.pop("id", None)
    d["service_label"] = SERVICES.get(d["service"], d["service"])
    d["created_at"] = d["created_at"].isoformat() + "Z"
    return d


router = APIRouter()


@router.post("/api/enquiries", status_code=201)
def create_enquiry(body: EnquiryIn):
    if body.website:  # honeypot filled: pretend it worked, store nothing
        return {"ok": True}
    _rate_limit()
    purge_old()
    with an.engine.begin() as conn:
        conn.execute(insert(enquiries).values(
            uid=str(uuid.uuid4()), name=body.name, business=body.business, service=body.service,
            contact=body.contact, area=body.area, message=body.message, consent=True,
            status="new", created_at=an.now_utc(),
        ))
    return {"ok": True}


@router.get("/api/founder/enquiries")
def list_enquiries(_: dict = Depends(require_founder)):
    with an.engine.connect() as conn:
        rows = conn.execute(select(enquiries).order_by(enquiries.c.created_at.desc()).limit(500)).all()
    items = [_row(r) for r in rows]
    return {
        "items": items,
        "counts": {s: sum(1 for i in items if i["status"] == s) for s in ("new", "contacted", "won", "closed")},
        "retention_days": RETENTION_DAYS,
    }


@router.patch("/api/founder/enquiries/{uid}")
def set_status(uid: str, body: StatusIn, _: dict = Depends(require_founder)):
    with an.engine.begin() as conn:
        n = conn.execute(update(enquiries).where(enquiries.c.uid == uid).values(status=body.status)).rowcount
    if not n:
        raise HTTPException(404, "Enquiry not found")
    return {"ok": True}


@router.delete("/api/founder/enquiries/{uid}")
def delete_enquiry(uid: str, _: dict = Depends(require_founder)):
    with an.engine.begin() as conn:
        n = conn.execute(delete(enquiries).where(enquiries.c.uid == uid)).rowcount
    if not n:
        raise HTTPException(404, "Enquiry not found")
    return {"ok": True}

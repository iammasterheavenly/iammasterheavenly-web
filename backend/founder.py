"""
Founder portal API — everything under /api/founder/* requires a signed session cookie.

  POST /api/founder/login     {password} -> sets HttpOnly cookie "founder_session" (JWT, 12 h)
  POST /api/founder/logout    clears the cookie
  GET  /api/founder/me        200 if logged in, 401 if not
  GET  /api/founder/stats     ?range=7d|30d|all  -> KPIs, daily series, feature breakdown
  GET  /api/founder/profile   business plan profile (JSON)
  PUT  /api/founder/profile   save the business plan profile

Environment:
  FOUNDER_PASSWORD     required — the portal is disabled (503) until it is set
  FOUNDER_JWT_SECRET   optional — signing key; if missing it is derived from FOUNDER_PASSWORD
  COOKIE_SECURE        "false" only for plain-http local testing (default: true)
"""

from __future__ import annotations

import hashlib
import hmac
import os
import time
from collections import Counter, defaultdict, deque
from datetime import date, datetime, timedelta

import jwt
from fastapi import APIRouter, Body, Depends, HTTPException, Query, Request, Response
from pydantic import BaseModel, Field
from sqlalchemy import select

import analytics as an

COOKIE_NAME = "founder_session"
SESSION_HOURS = 12
_login_attempts: deque[float] = deque(maxlen=50)

router = APIRouter(prefix="/api/founder")


def _password() -> str:
    return os.getenv("FOUNDER_PASSWORD", "")


def _secret() -> str:
    explicit = os.getenv("FOUNDER_JWT_SECRET", "")
    if explicit:
        return explicit
    # Derived key: changing FOUNDER_PASSWORD automatically logs out every existing session.
    return hashlib.sha256(f"founder-jwt::{_password()}".encode()).hexdigest()


def _cookie_secure() -> bool:
    return os.getenv("COOKIE_SECURE", "true").lower() != "false"


def require_founder(request: Request) -> dict:
    if not _password():
        raise HTTPException(503, "Founder portal is not configured (set FOUNDER_PASSWORD).")
    token = request.cookies.get(COOKIE_NAME)
    if not token:
        raise HTTPException(401, "Not logged in")
    try:
        return jwt.decode(token, _secret(), algorithms=["HS256"], audience="founder-portal")
    except jwt.PyJWTError:
        raise HTTPException(401, "Session expired — please log in again")


class LoginBody(BaseModel):
    password: str = Field(..., min_length=1, max_length=200)


@router.post("/login")
def login(body: LoginBody, response: Response):
    if not _password():
        raise HTTPException(503, "Founder portal is not configured (set FOUNDER_PASSWORD).")
    now = time.time()
    while _login_attempts and now - _login_attempts[0] > 300:
        _login_attempts.popleft()
    if len(_login_attempts) >= 10:
        raise HTTPException(429, "Too many attempts — try again in a few minutes.")
    _login_attempts.append(now)
    if not hmac.compare_digest(body.password.encode(), _password().encode()):
        time.sleep(0.8)  # slow down guessing
        raise HTTPException(401, "Incorrect password")
    _login_attempts.clear()
    token = jwt.encode(
        {"sub": "founder", "aud": "founder-portal", "iat": int(now), "exp": int(now + SESSION_HOURS * 3600)},
        _secret(), algorithm="HS256",
    )
    response.set_cookie(
        COOKIE_NAME, token, max_age=SESSION_HOURS * 3600, httponly=True,
        secure=_cookie_secure(), samesite="strict", path="/api/founder",
    )
    return {"ok": True, "expires_in_hours": SESSION_HOURS}


@router.post("/logout")
def logout(response: Response):
    response.delete_cookie(COOKIE_NAME, path="/api/founder")
    return {"ok": True}


@router.get("/me")
def me(_: dict = Depends(require_founder)):
    return {"ok": True}


# ---------------------------------------------------------------------------
# Stats
# ---------------------------------------------------------------------------
def compute_stats(range_: str) -> dict:
    days = {"7d": 7, "30d": 30}.get(range_)
    since = an.now_utc() - timedelta(days=days) if days else None
    e = an.analytics_events
    q = select(e.c.event_type, e.c.path, e.c.session_hash, e.c.created_at, e.c.trip_mode, e.c.has_existing_fuel,
               e.c.vehicle_condition, e.c.driving_environment, e.c.unit_used)
    if since:
        q = q.where(e.c.created_at >= since)

    visits = runs = 0
    visitor_sessions: set[str] = set()
    runner_sessions: set[str] = set()
    daily: dict[str, dict] = defaultdict(lambda: {"visits": 0, "runs": 0, "topup": 0, "older": 0, "mid": 0})
    paths: Counter = Counter()
    feat = Counter()
    first_day = None

    with an.engine.connect() as conn:
        for row in conn.execute(q):
            # Report days in South African time (UTC+2).
            d = (row.created_at + timedelta(hours=2)).date().isoformat()
            first_day = d if first_day is None or d < first_day else first_day
            if row.event_type == "page_view":
                visits += 1
                visitor_sessions.add(row.session_hash)
                daily[d]["visits"] += 1
                paths[row.path] += 1
            else:
                runs += 1
                runner_sessions.add(row.session_hash)
                daily[d]["runs"] += 1
                if row.has_existing_fuel:
                    feat["topup"] += 1; daily[d]["topup"] += 1
                if row.vehicle_condition in ("older", "worn"):
                    feat["older"] += 1; daily[d]["older"] += 1
                if row.trip_mode == "mid":
                    feat["mid"] += 1; daily[d]["mid"] += 1
                feat[f"cond_{row.vehicle_condition}"] += 1
                feat[f"env_{row.driving_environment}"] += 1
                feat[f"unit_{row.unit_used}"] += 1

    # Fill every day in the range so the chart has no gaps.
    today = (an.now_utc() + timedelta(hours=2)).date()
    start = today - timedelta(days=(days or 0) - 1) if days else (date.fromisoformat(first_day) if first_day else today)
    series = []
    d = start
    while d <= today:
        k = d.isoformat()
        series.append({"date": k, **daily.get(k, {"visits": 0, "runs": 0, "topup": 0, "older": 0, "mid": 0})})
        d += timedelta(days=1)

    pct = lambda n, total: round(100 * n / total, 1) if total else 0.0
    unique_visitors = len(visitor_sessions)
    activated = len(runner_sessions & visitor_sessions) if visitor_sessions else len(runner_sessions)
    return {
        "range": range_,
        "generated_at": an.now_utc().isoformat() + "Z",
        "kpis": {
            "total_visits": visits,
            "unique_visitors": unique_visitors,
            "calculator_runs": runs,
            "activation_rate": pct(activated, unique_visitors),
            "activated_visitors": activated,
            "topup_usage": pct(feat["topup"], runs),
            "older_vehicle_usage": pct(feat["older"], runs),
            "mid_trip_usage": pct(feat["mid"], runs),
        },
        "breakdown": {
            "vehicle_condition": {k: pct(feat[f"cond_{k}"], runs) for k in ("modern", "older", "worn")},
            "driving_environment": {k: pct(feat[f"env_{k}"], runs) for k in ("highway", "mixed", "city")},
            "unit_used": {k: pct(feat[f"unit_{k}"], runs) for k in ("l100", "kml")},
            "top_pages": [{"path": p, "visits": n} for p, n in paths.most_common(10)],
        },
        "daily": series,
    }


@router.get("/stats")
def stats(range: str = Query("30d", pattern="^(7d|30d|all)$"), _: dict = Depends(require_founder)):
    return compute_stats(range)


@router.get("/profile")
def profile(_: dict = Depends(require_founder)):
    return an.get_profile()


@router.put("/profile")
def update_profile(data: dict = Body(...), _: dict = Depends(require_founder)):
    if len(str(data)) > 100_000:
        raise HTTPException(413, "Profile is too large")
    return an.save_profile(data)

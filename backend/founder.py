"""
Founder portal API — everything under /api/founder/* (except login) requires a signed session cookie.

  POST /api/founder/login            {password, code?} -> HttpOnly cookie "founder_session" (JWT, 12 h)
                                     401 {"detail": "2FA_REQUIRED"} when 2FA is on and no code was sent
  POST /api/founder/logout
  GET  /api/founder/me
  GET  /api/founder/stats            ?range=7d|30d|all -> KPIs, per-app stats, recent activity, daily series
  GET  /api/founder/profile          business plan profile          PUT same
  GET  /api/founder/company          company profile (name, reg., contact, logo, links)   PUT same
  GET  /api/founder/2fa              2FA status
  POST /api/founder/2fa/setup        new pending TOTP secret + QR code (SVG data URI)
  POST /api/founder/2fa/enable       {code} -> turns 2FA on, returns 10 one-time backup codes (shown once)
  POST /api/founder/2fa/backup-codes {code} -> replaces backup codes
  POST /api/founder/2fa/disable      {code}
  GET  /api/founder/export           all rows as JSON (used by scripts/sync_db.py)

Environment:
  FOUNDER_PASSWORD     required — the portal is disabled (503) until it is set
  FOUNDER_JWT_SECRET   optional — signing key; if missing it is derived from FOUNDER_PASSWORD
  COOKIE_SECURE        "false" only for plain-http local testing (default: true)
"""

from __future__ import annotations

import hashlib
import hmac
import json
import os
import secrets
import time
import urllib.request
from collections import Counter, defaultdict, deque
from datetime import date, timedelta

import jwt
import pyotp
import segno
from fastapi import APIRouter, Body, Depends, HTTPException, Query, Request, Response
from pydantic import BaseModel, Field
from sqlalchemy import func, select

import analytics as an

COOKIE_NAME = "founder_session"
SESSION_HOURS = 12
ISSUER = "iammasterheavenly"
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


# ---------------------------------------------------------------------------
# 2FA helpers
# ---------------------------------------------------------------------------
def _hash_backup(code: str, salt: str | None = None) -> str:
    salt = salt or secrets.token_hex(8)
    digest = hashlib.pbkdf2_hmac("sha256", code.replace("-", "").upper().encode(), salt.encode(), 200_000).hex()
    return f"{salt}${digest}"


def _new_backup_codes() -> tuple[list[str], list[str]]:
    alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
    plain = ["".join(secrets.choice(alphabet) for _ in range(8)) for _ in range(10)]
    plain = [f"{c[:4]}-{c[4:]}" for c in plain]
    return plain, [_hash_backup(c) for c in plain]


def _verify_totp(sec: dict, code: str, secret_field: str = "totp_secret") -> bool:
    """Checks a 6-digit TOTP code (±30 s) and blocks reuse of the same time-step."""
    secret = sec.get(secret_field)
    code = (code or "").strip().replace(" ", "")
    if not secret or not code.isdigit() or len(code) != 6:
        return False
    totp = pyotp.TOTP(secret)
    now_step = int(time.time()) // 30
    for step in (now_step - 1, now_step, now_step + 1):
        if hmac.compare_digest(totp.at(step * 30), code):
            if sec.get("last_totp_step") is not None and step <= sec["last_totp_step"]:
                return False  # already used
            an.save_security(last_totp_step=step)
            return True
    return False


def _use_backup_code(sec: dict, code: str) -> bool:
    for stored in sec.get("backup_codes") or []:
        salt = stored.split("$", 1)[0]
        if hmac.compare_digest(_hash_backup(code, salt), stored):
            an.save_security(backup_codes=[c for c in sec["backup_codes"] if c != stored])
            return True
    return False


def _second_factor_ok(code: str | None) -> bool:
    sec = an.get_security()
    if not sec["totp_enabled"]:
        return True
    if not code:
        return False
    return _verify_totp(sec, code) or _use_backup_code(sec, code)


# ---------------------------------------------------------------------------
# Login / logout
# ---------------------------------------------------------------------------
class LoginBody(BaseModel):
    password: str = Field(..., min_length=1, max_length=200)
    code: str | None = Field(None, max_length=20)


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
    if an.get_security()["totp_enabled"]:
        if not body.code:
            _login_attempts.pop()  # the password was right; asking for the code isn't a failed attempt
            raise HTTPException(401, "2FA_REQUIRED")
        if not _second_factor_ok(body.code):
            time.sleep(0.8)
            raise HTTPException(401, "Invalid authentication or backup code")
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
    return {"ok": True, "database": "persistent" if an.IS_PERSISTENT else "temporary (SQLite)"}


# ---------------------------------------------------------------------------
# 2FA management
# ---------------------------------------------------------------------------
class CodeBody(BaseModel):
    code: str = Field(..., min_length=6, max_length=20)


@router.get("/2fa")
def twofa_status(_: dict = Depends(require_founder)):
    sec = an.get_security()
    return {"enabled": bool(sec["totp_enabled"]), "backup_codes_left": len(sec["backup_codes"] or [])}


@router.post("/2fa/setup")
def twofa_setup(_: dict = Depends(require_founder)):
    secret = pyotp.random_base32()
    an.save_security(pending_secret=secret)
    uri = pyotp.TOTP(secret).provisioning_uri(name="Founder Portal", issuer_name=ISSUER)
    qr = segno.make(uri, error="m").svg_data_uri(scale=5, dark="#111111", light="#ffffff", border=2)
    return {"secret": secret, "otpauth_uri": uri, "qr_svg": qr}


@router.post("/2fa/enable")
def twofa_enable(body: CodeBody, _: dict = Depends(require_founder)):
    sec = an.get_security()
    if not sec.get("pending_secret"):
        raise HTTPException(400, "Start 2FA setup first")
    if not _verify_totp({**sec, "last_totp_step": None}, body.code, "pending_secret"):
        raise HTTPException(400, "That code didn't match — check your phone's time and try again")
    plain, hashed = _new_backup_codes()
    an.save_security(totp_secret=sec["pending_secret"], pending_secret=None, totp_enabled=True, backup_codes=hashed)
    return {"enabled": True, "backup_codes": plain}


@router.post("/2fa/backup-codes")
def twofa_new_codes(body: CodeBody, _: dict = Depends(require_founder)):
    if not _second_factor_ok(body.code):
        raise HTTPException(400, "Invalid authentication or backup code")
    plain, hashed = _new_backup_codes()
    an.save_security(backup_codes=hashed)
    return {"backup_codes": plain}


@router.post("/2fa/disable")
def twofa_disable(body: CodeBody, _: dict = Depends(require_founder)):
    if not _second_factor_ok(body.code):
        raise HTTPException(400, "Invalid authentication or backup code")
    an.save_security(totp_enabled=False, totp_secret=None, pending_secret=None, backup_codes=[], last_totp_step=None)
    return {"enabled": False}


# ---------------------------------------------------------------------------
# Stats
# ---------------------------------------------------------------------------
_APK_CACHE: dict = {"at": 0.0, "value": None}
UC_RELEASES_API = "https://api.github.com/repos/iammasterheavenly/ultimate-connect-web/releases"


def apk_downloads() -> int | None:
    """Total Ultimate Connect APK downloads across GitHub releases (public API, cached for an hour)."""
    if _APK_CACHE["value"] is not None and time.time() - _APK_CACHE["at"] < 3600:
        return _APK_CACHE["value"]
    try:
        req = urllib.request.Request(UC_RELEASES_API, headers={"Accept": "application/vnd.github+json", "User-Agent": "iammasterheavenly-founder-portal"})
        with urllib.request.urlopen(req, timeout=6) as resp:
            releases = json.loads(resp.read())
        total = sum(a.get("download_count", 0) for r in releases for a in r.get("assets", []) if a.get("name", "").endswith(".apk"))
        _APK_CACHE.update(at=time.time(), value=total)
    except Exception:
        pass  # keep the last known value (or None) if GitHub is unreachable
    return _APK_CACHE["value"]


def compute_stats(range_: str) -> dict:
    days = {"7d": 7, "30d": 30}.get(range_)
    now = an.now_utc()
    since = now - timedelta(days=days) if days else None
    e = an.analytics_events
    q = select(e.c.event_type, e.c.feature, e.c.path, e.c.session_hash, e.c.created_at, e.c.trip_mode,
               e.c.has_existing_fuel, e.c.vehicle_condition, e.c.driving_environment, e.c.unit_used)
    if since:
        q = q.where(e.c.created_at >= since)

    visits = runs = 0
    visitor_sessions: set[str] = set()
    runner_sessions: set[str] = set()
    daily: dict[str, dict] = defaultdict(lambda: {"visits": 0, "runs": 0, "features": 0, "topup": 0, "older": 0, "mid": 0})
    paths: Counter = Counter()
    feat = Counter()
    apps: dict[str, dict] = {k: {"uses": 0, "sessions": set(), "last_used": None, "uses_7d": 0} for k in an.FEATURES}
    uc_sessions: set[str] = set()
    uc_platform_sessions: dict[str, set] = defaultdict(set)
    uc_screens: Counter = Counter()
    uc_daily: Counter = Counter()
    first_day = None

    with an.engine.connect() as conn:
        for row in conn.execute(q):
            d = (row.created_at + timedelta(hours=2)).date().isoformat()  # report days in SAST
            first_day = d if first_day is None or d < first_day else first_day
            if row.event_type == "page_view":
                visits += 1
                visitor_sessions.add(row.session_hash)
                daily[d]["visits"] += 1
                paths[row.path] += 1
                continue
            name = row.feature or ("fuel_calculator" if row.event_type == "calculator_run" else None)
            if name and name.startswith("uc_"):
                parts = row.path.split("/")  # /uc/<platform>/<screen...>
                platform = parts[2] if len(parts) > 2 and parts[2] else "web"
                if platform not in ("web", "android", "ios"):
                    continue  # ignore test/junk events that didn't come from the app
                uc_sessions.add(row.session_hash)
                uc_platform_sessions[platform].add(row.session_hash)
                if name == "uc_open":
                    uc_daily[d] += 1
                elif name == "uc_screen":
                    uc_screens["/" + "/".join(parts[3:])] += 1
            if name in apps:
                a = apps[name]
                a["uses"] += 1
                a["sessions"].add(row.session_hash)
                a["last_used"] = max(a["last_used"] or row.created_at, row.created_at)
                if row.created_at >= now - timedelta(days=7):
                    a["uses_7d"] += 1
            if row.event_type == "feature_use":
                daily[d]["features"] += 1
                continue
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

        # "Active now" and recent activity always look at the latest events, whatever the range filter.
        active_now = conn.execute(select(func.count(func.distinct(e.c.session_hash))).where(e.c.created_at >= now - timedelta(minutes=15))).scalar() or 0
        active_24h = conn.execute(select(func.count(func.distinct(e.c.session_hash))).where(e.c.created_at >= now - timedelta(hours=24))).scalar() or 0
        recent_rows = conn.execute(select(e.c.event_type, e.c.feature, e.c.path, e.c.created_at).order_by(e.c.created_at.desc()).limit(25)).all()
        total_events = conn.execute(select(func.count()).select_from(e)).scalar() or 0

    today = (now + timedelta(hours=2)).date()
    start = today - timedelta(days=(days or 0) - 1) if days else (date.fromisoformat(first_day) if first_day else today)
    blank = {"visits": 0, "runs": 0, "features": 0, "topup": 0, "older": 0, "mid": 0}
    series, d = [], start
    while d <= today:
        k = d.isoformat()
        series.append({"date": k, **daily.get(k, blank)})
        d += timedelta(days=1)

    pct = lambda n, total: round(100 * n / total, 1) if total else 0.0
    unique_visitors = len(visitor_sessions)
    activated = len(runner_sessions & visitor_sessions) if visitor_sessions else len(runner_sessions)

    def recent_label(r):
        if r.event_type == "page_view":
            return f"Page view {r.path}"
        return an.FEATURES.get(r.feature or "fuel_calculator", r.feature or "Feature")

    return {
        "range": range_,
        "generated_at": now.isoformat() + "Z",
        "database": "persistent" if an.IS_PERSISTENT else "temporary",
        "kpis": {
            "total_visits": visits,
            "unique_visitors": unique_visitors,
            "calculator_runs": runs,
            "activation_rate": pct(activated, unique_visitors),
            "activated_visitors": activated,
            "topup_usage": pct(feat["topup"], runs),
            "older_vehicle_usage": pct(feat["older"], runs),
            "mid_trip_usage": pct(feat["mid"], runs),
            "active_now": active_now,
            "active_24h": active_24h,
            "total_events_all_time": total_events,
        },
        "apps": [
            {"id": k, "name": an.FEATURES[k], "uses": v["uses"], "unique_sessions": len(v["sessions"]),
             "uses_7d": v["uses_7d"], "last_used": v["last_used"].isoformat() + "Z" if v["last_used"] else None}
            for k, v in sorted(apps.items(), key=lambda kv: -kv[1]["uses"])
        ],
        "ultimate_connect": {
            "users": len(uc_sessions),
            "platforms": {p: len(s) for p, s in sorted(uc_platform_sessions.items())},
            "counts": {k.removeprefix("uc_"): apps[k]["uses"] for k in an.UC_FEATURES},
            "top_screens": [{"screen": s, "views": n} for s, n in uc_screens.most_common(8)],
            "daily_opens": [{"date": p["date"], "opens": uc_daily.get(p["date"], 0)} for p in series],
            "apk_downloads": apk_downloads(),
        },
        "recent": [{"at": r.created_at.isoformat() + "Z", "label": recent_label(r), "type": r.event_type} for r in recent_rows],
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


# ---------------------------------------------------------------------------
# Business plan profile + company profile (company fields live in the same DB document)
# ---------------------------------------------------------------------------
COMPANY_FIELDS = ("company_name", "enterprise_no", "registration_details", "location", "founder", "founder_title",
                  "email", "phone", "contact", "website", "logo_url", "links")


class CompanyBody(BaseModel):
    company_name: str = Field(..., min_length=2, max_length=120)
    enterprise_no: str = Field("", max_length=60)
    registration_details: str = Field("", max_length=500)
    location: str = Field("", max_length=200)
    founder: str = Field("", max_length=120)
    founder_title: str = Field("", max_length=80)
    email: str = Field("", max_length=120)
    phone: str = Field("", max_length=40)
    contact: str = Field("", max_length=300)
    website: str = Field("", max_length=200)
    logo_url: str = Field("", max_length=500)
    links: list[str] = Field(default_factory=list, max_length=20)


@router.get("/profile")
def profile(_: dict = Depends(require_founder)):
    return an.get_profile()


@router.put("/profile")
def update_profile(data: dict = Body(...), _: dict = Depends(require_founder)):
    if len(str(data)) > 100_000:
        raise HTTPException(413, "Profile is too large")
    return an.save_profile(data)


@router.get("/company")
def company(_: dict = Depends(require_founder)):
    p = an.get_profile()
    return {k: p.get(k, [] if k == "links" else "") for k in COMPANY_FIELDS} | {"_updated_at": p.get("_updated_at")}


@router.put("/company")
def update_company(body: CompanyBody, _: dict = Depends(require_founder)):
    for url in [body.website, body.logo_url, *body.links]:
        if url and not url.startswith(("https://", "http://")):
            raise HTTPException(422, f"Links must start with https:// — check: {url[:60]}")
    p = an.get_profile()
    p.update(body.model_dump())
    saved = an.save_profile(p)
    return {k: saved.get(k) for k in COMPANY_FIELDS} | {"_updated_at": saved.get("_updated_at")}


# ---------------------------------------------------------------------------
# Export (for scripts/sync_db.py — copies data from a temporary DB into the permanent one)
# ---------------------------------------------------------------------------
def _event_uid(r) -> str:
    return r.uid or an.legacy_uid(r.event_type, r.feature, r.path, r.session_hash, r.created_at)


@router.get("/export")
def export(_: dict = Depends(require_founder)):
    e = an.analytics_events
    with an.engine.connect() as conn:
        events = [
            {**{k: (v.isoformat() if hasattr(v, "isoformat") else v) for k, v in r._mapping.items() if k != "id"}, "uid": _event_uid(r)}
            for r in conn.execute(select(e).order_by(e.c.created_at))
        ]
        prof = conn.execute(select(an.business_profile)).mappings().first()
    return {
        "exported_at": an.now_utc().isoformat() + "Z",
        "analytics_events": events,
        "business_profile": {"data": prof["data"], "updated_at": prof["updated_at"].isoformat()} if prof else None,
    }

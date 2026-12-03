#!/usr/bin/env python3
"""
Copy (upsert) iammasterheavenly data into the permanent PostgreSQL database.

Target  : DATABASE_URL                (the permanent `iammasterheavenly` PostgreSQL database)
Source  : one of
  --source-url / SYNC_SOURCE_DATABASE_URL   any SQLAlchemy URL (sqlite:///..., postgresql://..., mysql://...)
  --source-api / SYNC_SOURCE_API            the live site, e.g. https://iammasterheavenly-web.pages.dev
                                            (logs in with FOUNDER_PASSWORD [+ --code if 2FA is on] and reads
                                            /api/founder/export — use this for the SQLite DB inside Render)

Safe to run repeatedly: events are matched on their unique `uid`, so nothing is duplicated. The business
profile is copied only if the target has none or the source copy is newer (or with --overwrite-profile).
2FA secrets are never exported or copied.

Examples:
  python scripts/sync_db.py --source-api https://iammasterheavenly-web.pages.dev --code 123456
  python scripts/sync_db.py --source-url sqlite:///backend/data/analytics.db
  python scripts/sync_db.py --verify-only
"""

from __future__ import annotations

import argparse
import getpass
import json
import os
import sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "backend"))

try:
    from dotenv import load_dotenv
    load_dotenv(ROOT / "backend" / ".env")
except ImportError:
    pass

if not os.getenv("DATABASE_URL"):
    sys.exit("DATABASE_URL (the permanent PostgreSQL database) is not set.")

import httpx  # noqa: E402
from sqlalchemy import func, insert, select  # noqa: E402

import analytics as an  # noqa: E402  (uses DATABASE_URL as the target)

EVENT_COLUMNS = [c.name for c in an.analytics_events.columns if c.name != "id"]


def parse_dt(v):
    return datetime.fromisoformat(v.replace("Z", "")) if isinstance(v, str) else v


def event_uid(r: dict) -> str:
    return r.get("uid") or an.legacy_uid(r["event_type"], r.get("feature"), r["path"], r["session_hash"], parse_dt(r["created_at"]))


def read_from_db(url: str) -> dict:
    src = an.make_engine(an.normalize_db_url(url))
    from sqlalchemy import MetaData, Table
    md = MetaData()
    out = {"analytics_events": [], "business_profile": None}
    with src.connect() as conn:
        events = Table("analytics_events", md, autoload_with=src)
        for r in conn.execute(select(events)).mappings():
            row = {k: r.get(k) for k in EVENT_COLUMNS}
            row["uid"] = event_uid(row)
            out["analytics_events"].append(row)
        try:
            bp = Table("business_profile", md, autoload_with=src)
            p = conn.execute(select(bp).where(bp.c.id == 1)).mappings().first()
            if p:
                out["business_profile"] = {"data": p["data"], "updated_at": p["updated_at"]}
        except Exception:
            pass
    return out


def read_from_api(base: str, code: str | None) -> dict:
    password = os.getenv("FOUNDER_PASSWORD") or getpass.getpass("Founder portal password: ")
    with httpx.Client(base_url=base.rstrip("/"), timeout=120, follow_redirects=True) as c:
        r = c.post("/api/founder/login", json={"password": password, "code": code})
        if r.status_code == 401 and "2FA_REQUIRED" in r.text:
            r = c.post("/api/founder/login", json={"password": password, "code": input("6-digit 2FA code: ").strip()})
        r.raise_for_status()
        # The session cookie is path-scoped to /api/founder and Secure; httpx keeps it for this client.
        data = c.get("/api/founder/export").raise_for_status().json()
        c.post("/api/founder/logout")
    return data


def upsert_events(rows: list[dict]) -> int:
    if not rows:
        return 0
    dialect = an.engine.dialect.name
    clean = []
    for r in rows:
        row = {k: r.get(k) for k in EVENT_COLUMNS}
        row["uid"] = event_uid(r)
        row["created_at"] = parse_dt(row["created_at"])
        clean.append(row)
    with an.engine.begin() as conn:
        before = conn.execute(select(func.count()).select_from(an.analytics_events)).scalar()
        for i in range(0, len(clean), 500):
            chunk = clean[i:i + 500]
            if dialect == "postgresql":
                from sqlalchemy.dialects.postgresql import insert as pg_insert
                conn.execute(pg_insert(an.analytics_events).values(chunk).on_conflict_do_nothing(index_elements=["uid"]))
            elif dialect == "sqlite":
                from sqlalchemy.dialects.sqlite import insert as sl_insert
                conn.execute(sl_insert(an.analytics_events).values(chunk).on_conflict_do_nothing(index_elements=["uid"]))
            else:  # mysql
                conn.execute(insert(an.analytics_events).prefix_with("IGNORE").values(chunk))
        after = conn.execute(select(func.count()).select_from(an.analytics_events)).scalar()
    return after - before


def upsert_profile(p: dict | None, overwrite: bool) -> str:
    if not p:
        return "no profile in source"
    src_updated = parse_dt(p["updated_at"])
    with an.engine.begin() as conn:
        cur = conn.execute(select(an.business_profile).where(an.business_profile.c.id == 1)).mappings().first()
        if cur and not overwrite and cur["updated_at"] >= src_updated:
            return "kept target profile (it is newer)"
        if cur:
            conn.execute(an.business_profile.update().where(an.business_profile.c.id == 1).values(data=p["data"], updated_at=src_updated))
        else:
            conn.execute(insert(an.business_profile).values(id=1, data=p["data"], updated_at=src_updated))
    return "profile copied"


def verify() -> None:
    from sqlalchemy import inspect
    insp = inspect(an.engine)
    print(f"Target: {an.engine.url.render_as_string(hide_password=True)}")
    with an.engine.connect() as conn:
        for t in ("analytics_events", "business_profile", "founder_security"):
            if not insp.has_table(t):
                print(f"  {t:<18} MISSING")
                continue
            n = conn.execute(select(func.count()).select_from(an.metadata.tables[t])).scalar()
            cols = ", ".join(c["name"] for c in insp.get_columns(t))
            print(f"  {t:<18} {n:>7} rows   [{cols}]")
        span = conn.execute(select(func.min(an.analytics_events.c.created_at), func.max(an.analytics_events.c.created_at))).first()
        print(f"  events from {span[0]} to {span[1]} (UTC)")


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--source-url", default=os.getenv("SYNC_SOURCE_DATABASE_URL"))
    ap.add_argument("--source-api", default=os.getenv("SYNC_SOURCE_API"))
    ap.add_argument("--code", help="current 6-digit 2FA code (or a backup code) for --source-api")
    ap.add_argument("--overwrite-profile", action="store_true")
    ap.add_argument("--verify-only", action="store_true")
    args = ap.parse_args()

    an.init_db()  # create/migrate tables in the permanent database
    if not args.verify_only:
        if args.source_url:
            data = read_from_db(args.source_url)
        elif args.source_api:
            data = read_from_api(args.source_api, args.code)
        else:
            sys.exit("Give --source-url / SYNC_SOURCE_DATABASE_URL or --source-api / SYNC_SOURCE_API")
        added = upsert_events(data.get("analytics_events") or [])
        print(f"Events in source: {len(data.get('analytics_events') or [])}  ·  new rows added: {added}")
        print(f"Business profile: {upsert_profile(data.get('business_profile'), args.overwrite_profile)}")
    verify()


if __name__ == "__main__":
    main()

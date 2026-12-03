# iammasterheavenly Fuel & Distance Calculator
# Copyright (c) 2026 iammasterheavenly (Pty) Ltd (Enterprise No. 2026/716018/07). All rights reserved.
# SPDX-License-Identifier: LicenseRef-iammasterheavenly-Proprietary
# Proprietary — viewing only; copying, modifying or commercial use requires a written licence.
# See LICENSE-FUEL-CALCULATOR.md.
"""
Sync official South African fuel prices into the repo (run by GitHub Actions).

Reads the official monthly prices published by the Automobile Association of South
Africa (aa.co.za/fuel-pricing) and saves the most recent months — plus any announced
upcoming prices — to:

  backend/data/fuel_prices.json        (backend fallback if the live source is down)
  frontend/src/data/fuel_prices.json   (shown instantly while the free API wakes up)

The files are only rewritten when the prices change, so the workflow only commits
(and Cloudflare only rebuilds) when there is a new adjustment.
Standard library only — no installs needed.
"""

import json
import sys
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

URL = "https://aa.co.za/wp-admin/admin-ajax.php"
FIELDS = [
    "unleaded95Inland", "unleaded93Inland", "diesel50Inland", "diesel500Inland",
    "unleaded95Coast", "unleaded93Coast", "diesel50Coast", "diesel500Coast",
]
ROOT = Path(__file__).resolve().parents[2]
TARGETS = [ROOT / "backend" / "data" / "fuel_prices.json", ROOT / "frontend" / "src" / "data" / "fuel_prices.json"]
KEEP_MONTHS = 3  # current + previous (for "change since last month") + one spare


def fetch_rows() -> list[dict]:
    body = urllib.parse.urlencode({"action": "getFuelPricesStart"}).encode()
    req = urllib.request.Request(URL, data=body, headers={"User-Agent": "iammasterheavenly-fuel-sync/1.0"})
    with urllib.request.urlopen(req, timeout=30) as r:
        data = json.loads(r.read().decode("utf-8"))[0]
    rows = list(data["prices"]["fuelPrices"]) + list((data.get("upcoming") or {}).get("fuelPrices") or [])
    clean = []
    for row in rows:
        if not row.get("updatedOn"):
            continue
        prices = {f: round(float(row[f]), 2) for f in FIELDS}  # raises if the format ever changes
        clean.append({"updatedOn": row["updatedOn"], **prices})
    if not clean:
        raise ValueError("no fuel price rows returned")
    return sorted({r["updatedOn"]: r for r in clean}.values(), key=lambda r: r["updatedOn"])


def main() -> int:
    rows = fetch_rows()
    today = datetime.now(timezone.utc).date().isoformat()
    past = [r for r in rows if r["updatedOn"] <= today]
    future = [r for r in rows if r["updatedOn"] > today]
    keep = past[-KEEP_MONTHS:] + future

    changed = False
    for path in TARGETS:
        old = json.loads(path.read_text(encoding="utf-8")) if path.exists() else {}
        if old.get("rows") == keep:
            continue
        path.parent.mkdir(parents=True, exist_ok=True)
        snapshot = {
            "source": "Automobile Association of South Africa (aa.co.za/fuel-pricing)",
            "synced_at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
            "rows": keep,
        }
        path.write_text(json.dumps(snapshot, indent=2) + "\n", encoding="utf-8")
        changed = True

    latest = keep[-1]
    print(f"Latest row {latest['updatedOn']}: Inland 95 R{latest['unleaded95Inland']} — {'updated' if changed else 'no change'}")
    return 0


if __name__ == "__main__":
    sys.exit(main())

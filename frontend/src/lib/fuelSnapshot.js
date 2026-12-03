/*!
 * iammasterheavenly Fuel & Distance Calculator
 * Copyright (c) 2026 iammasterheavenly (Pty) Ltd (Enterprise No. 2026/716018/07). All rights reserved.
 * SPDX-License-Identifier: LicenseRef-iammasterheavenly-Proprietary
 * Proprietary and confidential — viewing only. Copying, modifying, embedding or commercial use requires a
 * written licence. See LICENSE-FUEL-CALCULATOR.md · Licensing: WhatsApp 067 276 6216.
 */
// Turns data/fuel_prices.json (kept up to date by the GitHub Actions sync job) into the
// same shape the API returns, so the calculator shows current official prices instantly —
// even while the free API is waking up. Mirrors build_fuel_payload() in backend/main.py.
import SNAPSHOT from "../data/fuel_prices.json";

const GRADES = [
  ["inland-95", "Unleaded 95", "inland", "95", "unleaded95Inland"],
  ["inland-93", "Unleaded 93", "inland", "93", "unleaded93Inland"],
  ["inland-d50", "Diesel 50ppm", "inland", "d50", "diesel50Inland"],
  ["inland-d500", "Diesel 500ppm", "inland", "d500", "diesel500Inland"],
  ["coastal-95", "Unleaded 95", "coastal", "95", "unleaded95Coast"],
  ["coastal-93", "Unleaded 93", "coastal", "93", "unleaded93Coast"],
  ["coastal-d50", "Diesel 50ppm", "coastal", "d50", "diesel50Coast"],
  ["coastal-d500", "Diesel 500ppm", "coastal", "d500", "diesel500Coast"],
];

/** Today's date in South Africa (UTC+2, no daylight saving) as YYYY-MM-DD. */
export const todaySAST = () => new Date(Date.now() + 2 * 3600 * 1000).toISOString().slice(0, 10);

/** First Wednesday of the month after `iso` — when SA's next adjustment usually takes effect. */
export function firstWednesdayAfter(iso) {
  const d = new Date(`${iso}T12:00:00Z`);
  const first = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1, 12));
  first.setUTCDate(1 + ((3 - first.getUTCDay() + 7) % 7)); // Sun=0 … Wed=3
  return first.toISOString().slice(0, 10);
}

const grades = (row, compare) =>
  GRADES.map(([id, label, region, fuel, field]) => ({
    id, label, region, fuel,
    price_per_litre: row[field],
    change_from_last_month: compare ? Math.round((row[field] - compare[field]) * 100) / 100 : null,
  }));

export function snapshotPayload(today = todaySAST()) {
  const rows = [...SNAPSHOT.rows].sort((a, b) => a.updatedOn.localeCompare(b.updatedOn));
  const past = rows.filter((r) => r.updatedOn <= today);
  const future = rows.filter((r) => r.updatedOn > today);
  const current = past.at(-1) ?? rows.at(-1);
  const previous = past.length > 1 ? past.at(-2) : null;
  const upcoming = future[0] ?? null;
  return {
    effective_date: current.updatedOn,
    previous_effective_date: previous?.updatedOn ?? null,
    next_expected_date: upcoming?.updatedOn ?? firstWednesdayAfter(current.updatedOn),
    upcoming: upcoming ? { effective_date: upcoming.updatedOn, prices: grades(upcoming, current) } : null,
    checked_at: SNAPSHOT.synced_at,
    live: false,
    prices: grades(current, previous),
  };
}

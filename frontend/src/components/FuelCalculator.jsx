/*!
 * iammasterheavenly Fuel & Distance Calculator
 * Copyright (c) 2026 iammasterheavenly (Pty) Ltd (Enterprise No. 2026/716018/07). All rights reserved.
 * SPDX-License-Identifier: LicenseRef-iammasterheavenly-Proprietary
 * Proprietary and confidential — viewing only. Copying, modifying, embedding or commercial use requires a
 * written licence. See LICENSE-FUEL-CALCULATOR.md · Licensing: WhatsApp 067 276 6216.
 */
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { trackCalculatorRun, trackFeature } from "../lib/analytics.js";
import { API_URL, zar, toNumber } from "../lib/api.js";
import BuiltByBanner from "./BuiltByBanner.jsx";
import { VEHICLES, searchVehicles } from "../data/vehicles.js";
import {
  CLASS_PRESETS, CONDITIONS, ENVIRONMENTS, GAUGE_PRESETS, KM_PER_LITRE, LITRES_PER_100KM,
  SAFETY_BUFFER_LITRES, calculateTrip, convertConsumption, toL100,
} from "../lib/fuelMath.js";

import { snapshotPayload, todaySAST } from "../lib/fuelSnapshot.js";

// Official prices saved by the GitHub Actions sync job (data/fuel_prices.json).
// Shown instantly, then replaced by the live API result once it answers.
const FALLBACK = snapshotPayload();

const FUELS = [
  { id: "95", label: "Unleaded 95" },
  { id: "93", label: "Unleaded 93" },
  { id: "d50", label: "Diesel 50ppm" },
  { id: "d500", label: "Diesel 500ppm" },
  { id: "custom", label: "Custom price" },
];

const DEFAULT_VEHICLE = VEHICLES.find((v) => v.make === "Volkswagen" && v.model === "Polo Vivo");
const DEFAULT_TANK_L = 45; // typical small/medium SA car (Polo Vivo 45 L, Corolla 50 L)

const inputClass =
  "w-full rounded-lg border border-edge bg-ink px-4 py-3 text-white placeholder-zinc-500 outline-none transition focus:border-gold focus:ring-2 focus:ring-gold/30";
const labelClass = "mb-2 block text-sm font-medium text-zinc-300";
const chip = (on) =>
  `rounded-lg border px-3 py-2 text-sm transition ${on ? "border-gold bg-gold/10 text-white" : "border-edge bg-ink text-zinc-300 hover:border-zinc-500"}`;

const formatDate = (iso, weekday = false) =>
  iso
    ? new Date(`${iso}T12:00:00`).toLocaleDateString("en-ZA", {
        ...(weekday && { weekday: "short" }), day: "numeric", month: "long", year: "numeric",
      })
    : "—";

/** "today 15:11" / "1 Dec, 21:40" in South African time. */
function formatChecked(isoUtc) {
  if (!isoUtc) return "—";
  const d = new Date(isoUtc);
  const tz = { timeZone: "Africa/Johannesburg" };
  const sameDay = d.toLocaleDateString("en-ZA", tz) === new Date().toLocaleDateString("en-ZA", tz);
  const time = d.toLocaleTimeString("en-ZA", { ...tz, hour: "2-digit", minute: "2-digit" });
  return sameDay ? `today ${time}` : `${d.toLocaleDateString("en-ZA", { ...tz, day: "numeric", month: "short" })}, ${time}`;
}

const daysBetween = (a, b) => Math.round((new Date(`${b}T12:00:00`) - new Date(`${a}T12:00:00`)) / 86_400_000);

// ---- Saved vehicle profile (per browser) -----------------------------------
// Remembers vehicle, consumption, units, tank size, condition, driving and fuel
// so returning visitors don't re-enter them. Wrapped in try/catch because storage
// can be blocked (private mode, strict settings) — the calculator works without it.
const PROFILE_KEY = "iammasterheavenly.fuelProfile.v1";
function loadProfile() {
  try {
    return JSON.parse(localStorage.getItem(PROFILE_KEY)) || null;
  } catch {
    return null;
  }
}
function saveProfile(p) {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(p));
  } catch { /* storage unavailable — ignore */ }
}
function clearProfile() {
  try {
    localStorage.removeItem(PROFILE_KEY);
  } catch { /* ignore */ }
}

export default function FuelCalculator() {
  const saved = useMemo(loadProfile, []);
  const [priceData, setPriceData] = useState(FALLBACK);
  const [priceStatus, setPriceStatus] = useState("loading"); // loading | live | stale

  // Trip
  const [mode, setMode] = useState("full"); // "full" | "mid"
  const [distance, setDistance] = useState("100");
  const [roundTrip, setRoundTrip] = useState(false);
  const [driven, setDriven] = useState("0");

  // Vehicle & consumption (stored as typed, in the chosen unit)
  const [vehicle, setVehicle] = useState(saved?.vehicle ?? DEFAULT_VEHICLE);
  const [unit, setUnit] = useState(saved?.unit ?? LITRES_PER_100KM);
  const [consumption, setConsumption] = useState(saved?.consumption ?? String(DEFAULT_VEHICLE.l100));
  const [condition, setCondition] = useState(saved?.condition ?? "modern");
  const [environment, setEnvironment] = useState(saved?.environment ?? "mixed");

  // Fuel & price
  const [region, setRegion] = useState(saved?.region ?? "inland");
  const [fuel, setFuel] = useState(saved?.fuel ?? "95");
  const [customPrice, setCustomPrice] = useState("30.00");

  // Fuel already in tank (top-up mode)
  const [tankEnabled, setTankEnabled] = useState(false);
  const [tankCapacity, setTankCapacity] = useState(saved?.tankCapacity ?? String(DEFAULT_TANK_L));
  const [tankLitres, setTankLitres] = useState("");
  const [buffer, setBuffer] = useState(saved?.buffer ?? true);

  // Sharing
  const [passengers, setPassengers] = useState(1);

  // Fetch current official prices from the backend. Render's free tier can take
  // ~50s to wake, so each attempt waits up to 30s and we retry once.
  useEffect(() => {
    let cancelled = false;
    let retryTimer;
    const load = async (attempt = 1) => {
      try {
        const res = await fetch(`${API_URL}/api/fuel-prices`, { signal: AbortSignal.timeout(30000) });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (cancelled) return;
        if (Array.isArray(data.prices) && data.prices.some((p) => p.region)) {
          setPriceData(data);
          setPriceStatus(data.live ? "live" : "stale");
        } else {
          setPriceStatus("stale");
        }
      } catch {
        if (cancelled) return;
        if (attempt < 2) retryTimer = setTimeout(() => !cancelled && load(attempt + 1), 3000);
        else setPriceStatus("stale");
      }
    };
    load();
    return () => {
      cancelled = true;
      clearTimeout(retryTimer);
    };
  }, []);

  // Remember the vehicle profile whenever it changes.
  useEffect(() => {
    const v = vehicle && { name: vehicle.name, make: vehicle.make, model: vehicle.model, engine: vehicle.engine, years: vehicle.years, fuel: vehicle.fuel, l100: vehicle.l100 };
    saveProfile({ vehicle: v, unit, consumption, condition, environment, region, fuel, tankCapacity, buffer });
  }, [vehicle, unit, consumption, condition, environment, region, fuel, tankCapacity, buffer]);

  // km/L keeps 2 decimals so switching units back and forth doesn't drift the result.
  const roundFor = (v, u) => String(u === KM_PER_LITRE ? Math.round(v * 100) / 100 : Math.round(v * 10) / 10);

  const showConsumption = (l100) =>
    roundFor(unit === KM_PER_LITRE ? convertConsumption(l100, LITRES_PER_100KM, KM_PER_LITRE) : l100, unit);

  const pickVehicle = (v) => {
    setVehicle(v);
    setConsumption(showConsumption(v.l100));
    // Match the fuel to the vehicle.
    if (v.fuel === "diesel" && !fuel.startsWith("d")) setFuel("d50");
    if (v.fuel === "petrol" && fuel.startsWith("d")) setFuel("95");
  };

  const pickPreset = (p) => {
    setVehicle({ name: `${p.label} (typical)`, l100: p.l100, fuel: null, preset: true });
    setConsumption(showConsumption(p.l100));
  };

  // Switching units converts the number already typed (e.g. 8 L/100km ⇄ 12.5 km/L).
  const switchUnit = (next) => {
    if (next === unit) return;
    const n = toNumber(consumption);
    setConsumption(n > 0 ? roundFor(convertConsumption(n, unit, next), next) : consumption);
    setUnit(next);
  };

  const chooseMode = (m) => {
    setMode(m);
    if (m === "mid") setTankEnabled(true); // mid-trip is all about "will my fuel last?"
  };

  const forgetProfile = () => {
    clearProfile();
    setVehicle(DEFAULT_VEHICLE);
    setUnit(LITRES_PER_100KM);
    setConsumption(String(DEFAULT_VEHICLE.l100));
    setCondition("modern");
    setEnvironment("mixed");
    setRegion("inland");
    setFuel("95");
    setTankCapacity(String(DEFAULT_TANK_L));
    setBuffer(true);
  };

  const grade = priceData.prices.find((p) => p.region === region && p.fuel === fuel);
  // Switching to "custom" starts from the price currently shown, so it can be tweaked (e.g. a local garage's price).
  const editPrice = (next) => {
    if (next === "custom" && fuel !== "custom" && grade?.price_per_litre) setCustomPrice(grade.price_per_litre.toFixed(2));
    setFuel(next);
  };
  const pricePerLitre = fuel === "custom" ? toNumber(customPrice) : grade?.price_per_litre ?? 0;
  const baseL100 = toL100(toNumber(consumption), unit);
  const capacityNum = toNumber(tankCapacity);
  const conditionInfo = CONDITIONS.find((c) => c.id === condition);
  const environmentInfo = ENVIRONMENTS.find((e) => e.id === environment);

  const r = useMemo(
    () =>
      calculateTrip({
        routeKm: toNumber(distance),
        roundTrip,
        mode,
        drivenKm: toNumber(driven),
        baseL100,
        conditionFactor: conditionInfo.factor,
        environmentFactor: environmentInfo.factor,
        pricePerLitre,
        tankEnabled,
        tankLitres: toNumber(tankLitres),
        tankCapacity: capacityNum,
        buffer,
        passengers,
      }),
    [distance, roundTrip, mode, driven, baseL100, conditionInfo, environmentInfo, pricePerLitre, tankEnabled, tankLitres, capacityNum, buffer, passengers]
  );

  // Anonymous analytics: count a "calculator run" once the user has stopped typing for 1.5 s and the
  // result is valid. Only the option choices are sent (no distances, prices or locations).
  const initialSignature = useRef(null);
  useEffect(() => {
    if (!(r.remainingKm > 0) || !(pricePerLitre > 0) || !(baseL100 > 0)) return;
    const meta = {
      trip_mode: mode,
      has_existing_fuel: tankEnabled && toNumber(tankLitres) > 0,
      vehicle_condition: condition,
      driving_environment: environment,
      unit_used: unit,
    };
    const signature = JSON.stringify([meta, distance, driven, roundTrip, consumption, fuel, region, tankLitres, passengers]);
    // The defaults (or a saved profile) show a result on page load — only count a run once the visitor
    // has actually changed something, so the activation rate reflects real use.
    if (initialSignature.current === null) initialSignature.current = signature;
    if (signature === initialSignature.current) return;
    const t = setTimeout(() => trackCalculatorRun(meta, signature), 1500);
    return () => clearTimeout(t);
  }, [r, pricePerLitre, baseL100, mode, tankEnabled, tankLitres, condition, environment, unit, distance, driven, roundTrip, consumption, fuel, region, passengers]);

  const fuelMismatch =
    vehicle?.fuel && fuel !== "custom" && (vehicle.fuel === "diesel") !== fuel.startsWith("d");
  const unitLabel = unit === KM_PER_LITRE ? "km/L" : "L/100km";
  const adjusted = conditionInfo.factor !== 1 || environmentInfo.factor !== 1;
  const activeGauge = GAUGE_PRESETS.find((g) => capacityNum > 0 && tankLitres !== "" && Math.abs(toNumber(tankLitres) - g.fraction * capacityNum) < 0.05);

  return (
    <div className="overflow-hidden rounded-2xl border border-edge bg-panel shadow-2xl shadow-black/40">
      <div className="flex flex-col gap-2 border-b border-edge px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-xl font-bold text-white">SA Petrol &amp; Trip Calculator</h3>
          <p className="text-sm text-zinc-400">Fuel and Rand cost for a full trip, the rest of a trip, or just a top-up.</p>
        </div>
        <PriceBadge status={priceStatus} effectiveDate={priceData.effective_date} />
      </div>

      <div className="grid gap-0 lg:grid-cols-5">
        {/* ------------------------------ Inputs ------------------------------ */}
        <div className="space-y-6 p-5 sm:p-6 lg:col-span-3">
          {/* Trip mode */}
          <div role="radiogroup" aria-label="Trip type" className="grid grid-cols-2 gap-1 rounded-xl border border-edge bg-ink p-1">
            {[["full", "Full trip"], ["mid", "Mid-trip (remaining)"]].map(([id, label]) => (
              <button key={id} type="button" role="radio" aria-checked={mode === id} onClick={() => chooseMode(id)}
                className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${mode === id ? "bg-gold text-ink" : "text-zinc-300 hover:text-white"}`}>
                {label}
              </button>
            ))}
          </div>

          {/* Distance + round trip */}
          <div>
            <label htmlFor="distance" className={labelClass}>
              {mode === "mid" ? "Total route distance (km)" : "Distance to travel (km)"}
            </label>
            <input id="distance" type="number" inputMode="decimal" min="0" step="1" value={distance}
              onChange={(e) => setDistance(e.target.value)} placeholder="e.g. 560" className={inputClass} />
            <label className="mt-3 flex cursor-pointer items-center justify-between rounded-lg border border-edge bg-ink px-4 py-3">
              <span>
                <span className="block text-sm font-medium text-white">Round trip (×2)</span>
                <span className="block text-xs text-zinc-400">{roundTrip ? "There and back — distance doubled" : "One way"}</span>
              </span>
              <Switch on={roundTrip} onChange={setRoundTrip} label="Round trip" />
            </label>
          </div>

          {/* Mid-trip: distance already driven / remaining */}
          {mode === "mid" && (
            <div className="rounded-xl border border-gold/30 bg-gold/5 p-4">
              <label htmlFor="driven" className={labelClass}>Distance already driven (km)</label>
              <input id="driven-range" type="range" min="0" max={Math.max(1, r.totalKm)} step="1"
                value={Math.min(toNumber(driven), r.totalKm)} onChange={(e) => setDriven(e.target.value)}
                aria-label="Distance already driven" className="w-full accent-[#d4af37]" />
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div>
                  <span className="mb-1 block text-xs text-zinc-400">Already driven</span>
                  <input id="driven" type="number" inputMode="decimal" min="0" value={driven}
                    onChange={(e) => setDriven(e.target.value)} className={inputClass} />
                </div>
                <div>
                  <label htmlFor="remaining" className="mb-1 block text-xs text-zinc-400">Remaining (or type it)</label>
                  {/* Typing the remaining km sets "already driven" = total − remaining. */}
                  <input id="remaining" type="number" inputMode="decimal" min="0" value={Math.round(r.remainingKm * 10) / 10}
                    onChange={(e) => setDriven(String(Math.max(0, r.totalKm - toNumber(e.target.value))))} className={inputClass} />
                </div>
              </div>
            </div>
          )}

          {/* Vehicle & consumption */}
          <div>
            <VehicleSearch selected={vehicle?.preset ? null : vehicle} onSelect={pickVehicle} />
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <label htmlFor="consumption" className="shrink-0 text-sm text-zinc-400">Consumption</label>
              <div className="relative min-w-[8rem] flex-1">
                <input id="consumption" type="number" inputMode="decimal" min="0" step="0.1" value={consumption}
                  onChange={(e) => setConsumption(e.target.value)} className={`${inputClass} pr-20`} />
                <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm text-zinc-500">{unitLabel}</span>
              </div>
              <div role="radiogroup" aria-label="Consumption unit" className="flex rounded-lg border border-edge bg-ink p-0.5 text-xs">
                {[[LITRES_PER_100KM, "L/100km"], [KM_PER_LITRE, "km/L"]].map(([id, label]) => (
                  <button key={id} type="button" role="radio" aria-checked={unit === id} onClick={() => switchUnit(id)}
                    className={`rounded-md px-2.5 py-1.5 font-semibold ${unit === id ? "bg-gold text-ink" : "text-zinc-400"}`}>{label}</button>
                ))}
              </div>
            </div>
            <details className="group mt-2">
              <summary className="cursor-pointer list-none text-xs font-semibold text-gold hover:underline">
                Don't know your consumption? Pick a vehicle type ▾
              </summary>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {CLASS_PRESETS.map((p) => (
                  <button key={p.id} type="button" onClick={() => pickPreset(p)}
                    className={`${chip(vehicle?.preset && vehicle.l100 === p.l100)} text-left`}>
                    <span className="block font-semibold">{p.label}</span>
                    <span className="block text-xs text-zinc-400">~{showConsumption(p.l100)} {unitLabel}</span>
                  </button>
                ))}
              </div>
            </details>
          </div>

          {/* Fuel & region */}
          <div>
            <span className={labelClass}>Where are you filling up?</span>
            <div className="grid grid-cols-2 gap-2">
              {[["inland", "Inland (e.g. Gauteng)"], ["coastal", "Coastal (e.g. Durban, Cape Town)"]].map(([id, label]) => (
                <button key={id} type="button" onClick={() => setRegion(id)} aria-pressed={region === id} className={`${chip(region === id)} text-left`}>
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="fuel" className={labelClass}>Fuel</label>
            <select id="fuel" value={fuel} onChange={(e) => editPrice(e.target.value)} className={inputClass}>
              {FUELS.map((f) => {
                const p = priceData.prices.find((x) => x.region === region && x.fuel === f.id);
                return (
                  <option key={f.id} value={f.id}>
                    {f.label}{p ? ` — R${zar.format(p.price_per_litre)}/L` : ""}
                  </option>
                );
              })}
            </select>
            {fuel === "custom" ? (
              <input type="number" inputMode="decimal" min="0" step="0.01" aria-label="Custom fuel price in Rand per litre"
                value={customPrice} onChange={(e) => setCustomPrice(e.target.value)} placeholder="R per litre"
                className={`${inputClass} mt-3`} />
            ) : (
              <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                {grade?.change_from_last_month != null && grade.change_from_last_month !== 0 && (
                  <span className={grade.change_from_last_month > 0 ? "text-red-300" : "text-emerald-300"}>
                    {grade.change_from_last_month > 0 ? "▲ Up" : "▼ Down"} R{zar.format(Math.abs(grade.change_from_last_month))}/L since last month
                  </span>
                )}
                <button type="button" onClick={() => editPrice("custom")} className="font-semibold text-gold underline-offset-2 hover:underline">
                  Edit price
                </button>
              </p>
            )}
            {fuelMismatch && (
              <p className="mt-2 text-xs text-amber-300">Heads up: your {vehicle.make} {vehicle.model} uses {vehicle.fuel}.</p>
            )}
          </div>

          {/* ---------------- Optional / advanced sections ---------------- */}
          <div className="space-y-3">
            <Section
              title="Fuel already in tank (top-up)"
              badge={tankEnabled ? (activeGauge ? `${activeGauge.label} tank` : tankLitres !== "" ? `${zar.format(toNumber(tankLitres))} L` : "On") : null}
              open={tankEnabled}
            >
              <label className="flex cursor-pointer items-center justify-between gap-3">
                <span className="text-sm text-zinc-300">Work out only the extra fuel I need</span>
                <Switch on={tankEnabled} onChange={setTankEnabled} label="Use fuel already in tank" />
              </label>
              {tankEnabled && (
                <div className="mt-4 space-y-4">
                  <div>
                    <label htmlFor="capacity" className="mb-1 block text-xs text-zinc-400">Tank capacity (L)</label>
                    <input id="capacity" type="number" inputMode="decimal" min="1" value={tankCapacity}
                      onChange={(e) => setTankCapacity(e.target.value)} className={inputClass} />
                  </div>
                  <div>
                    <span className="mb-1 block text-xs text-zinc-400">Fuel gauge</span>
                    <div className="grid grid-cols-5 gap-1.5">
                      {GAUGE_PRESETS.map((g) => (
                        <button key={g.label} type="button" onClick={() => setTankLitres(String(Math.round(g.fraction * capacityNum * 10) / 10))}
                          className={`${chip(activeGauge?.label === g.label)} px-1 text-center font-semibold`}>
                          {g.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label htmlFor="tank-litres" className="mb-1 block text-xs text-zinc-400">…or exact litres in tank</label>
                    <input id="tank-litres" type="number" inputMode="decimal" min="0" value={tankLitres} placeholder="e.g. 12"
                      onChange={(e) => setTankLitres(e.target.value)} className={inputClass} />
                  </div>
                  <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-edge bg-ink px-4 py-3">
                    <span>
                      <span className="block text-sm font-medium text-white">Safety buffer (+{SAFETY_BUFFER_LITRES} L)</span>
                      <span className="block text-xs text-zinc-400">Arrive with fuel to spare, not on fumes</span>
                    </span>
                    <Switch on={buffer} onChange={setBuffer} label="Safety buffer" />
                  </label>
                </div>
              )}
            </Section>

            <Section
              title="Real-world adjustments"
              badge={adjusted ? `${zar.format(r.effectiveL100)} L/100km` : null}
            >
              <span className="mb-1 block text-xs text-zinc-400">Vehicle age / condition</span>
              <div className="grid gap-1.5">
                {CONDITIONS.map((c) => (
                  <button key={c.id} type="button" onClick={() => setCondition(c.id)} aria-pressed={condition === c.id}
                    className={`${chip(condition === c.id)} flex items-center justify-between text-left`}>
                    <span>{c.label}</span><span className="text-xs text-zinc-400">{c.note}</span>
                  </button>
                ))}
              </div>
              <span className="mb-1 mt-4 block text-xs text-zinc-400">Driving environment</span>
              <div className="grid grid-cols-3 gap-1.5">
                {ENVIRONMENTS.map((e) => (
                  <button key={e.id} type="button" onClick={() => setEnvironment(e.id)} aria-pressed={environment === e.id}
                    className={`${chip(environment === e.id)} px-2 text-center`}>
                    <span className="block text-sm">{e.label}</span><span className="block text-[11px] text-zinc-400">{e.note}</span>
                  </button>
                ))}
              </div>
              <p className="mt-3 text-xs text-zinc-400">
                Using <strong className="text-zinc-200">{zar.format(r.effectiveL100)} L/100km</strong> ({zar.format(baseL100)} × {conditionInfo.factor} × {environmentInfo.factor}).
              </p>
            </Section>

            <Section title="Split cost with passengers" badge={passengers > 1 ? `${passengers} people` : null}>
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-zinc-300">People sharing the fuel cost (incl. driver)</span>
                <div className="flex items-center rounded-lg border border-edge bg-ink">
                  <button type="button" aria-label="Fewer people" onClick={() => setPassengers((n) => Math.max(1, n - 1))}
                    className="px-3 py-2 text-lg text-zinc-300 hover:text-gold">−</button>
                  <span className="w-8 text-center font-bold text-white" aria-live="polite">{passengers}</span>
                  <button type="button" aria-label="More people" onClick={() => setPassengers((n) => Math.min(20, n + 1))}
                    className="px-3 py-2 text-lg text-zinc-300 hover:text-gold">+</button>
                </div>
              </div>
            </Section>
          </div>
        </div>

        {/* ------------------------------ Outputs ----------------------------- */}
        <div className="flex flex-col gap-6 border-t border-edge bg-gradient-to-br from-gold/10 via-panel to-violet/10 p-5 sm:p-6 lg:col-span-2 lg:border-l lg:border-t-0">
          <div className="space-y-5" aria-live="polite">
            {r.tank && <TankStatus r={r} />}

            {r.tank ? (
              <>
                <Result label="Pay at the pump" value={`R ${zar.format(r.tank.topUpCost)}`} big />
                <Result label="Top-up needed" value={`${zar.format(r.tank.topUpLitres)} L`} />
                {r.tank.extraStops > 0 && (
                  <p className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
                    Your tank only has room for {zar.format(r.tank.roomInTank)} L now — plan {r.tank.extraStops} more
                    fuel stop{r.tank.extraStops > 1 ? "s" : ""} along the way.
                  </p>
                )}
                <div className="grid grid-cols-2 gap-4 border-t border-edge pt-4">
                  <Result label={mode === "mid" ? "Fuel for the rest" : "Fuel for the trip"} value={`${zar.format(r.tripLitres)} L`} small />
                  <Result label="Trip fuel cost" value={`R ${zar.format(r.tripCost)}`} small />
                </div>
              </>
            ) : (
              <>
                <Result label={mode === "mid" ? "Cost for the rest of the trip" : "Total cost"} value={`R ${zar.format(r.tripCost)}`} big />
                <Result label="Fuel required" value={`${zar.format(r.tripLitres)} L`} />
              </>
            )}
            <Result label="Cost per kilometre" value={`R ${zar.format(r.costPerKm)} /km`} small />
            {r.passengers > 1 && (
              <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3">
                <Result label={`Each person pays (÷ ${r.passengers})`} value={`R ${zar.format(r.costPerPerson)}`} />
                <p className="mt-1 text-[11px] text-zinc-400">Split of the trip's fuel cost.</p>
              </div>
            )}
          </div>

          <dl className="grid grid-cols-2 gap-3 border-t border-edge pt-4 text-xs text-zinc-400">
            <div className="col-span-2">
              <dt>Vehicle</dt>
              <dd className="text-sm text-zinc-200">{vehicle ? vehicle.name : "Custom"}</dd>
            </div>
            <div>
              <dt>{mode === "mid" ? "Remaining distance" : "Total distance"}</dt>
              <dd className="text-sm text-zinc-200">
                {zar.format(r.remainingKm)} km{mode === "mid" && <span className="text-zinc-500"> of {zar.format(r.totalKm)}</span>}
              </dd>
            </div>
            <div>
              <dt>Consumption used</dt>
              <dd className="text-sm text-zinc-200">
                {zar.format(r.effectiveL100)} L/100km
                {unit === KM_PER_LITRE && r.effectiveL100 > 0 && <span className="text-zinc-500"> ({zar.format(100 / r.effectiveL100)} km/L)</span>}
              </dd>
            </div>
            <div className="col-span-2">
              <dt>Fuel price used</dt>
              <dd className="text-sm text-zinc-200">
                R {zar.format(pricePerLitre)} per litre
                {fuel !== "custom" && ` · ${region === "inland" ? "Inland" : "Coastal"} ${grade?.label ?? ""}`}
              </dd>
            </div>
          </dl>
          <div className="mt-auto space-y-2">
            <BuiltByBanner />
            <FuelPriceDates data={priceData} status={priceStatus} region={region} />
            <p className="text-[11px] text-zinc-500">
              Your vehicle settings are saved on this device.{" "}
              <button type="button" onClick={forgetProfile} className="text-gold hover:underline">Reset</button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Dates for the official prices: in effect since, previous change, next change, last checked. */
function FuelPriceDates({ data, status, region }) {
  const today = todaySAST();
  const age = daysBetween(data.effective_date, today);
  const fresh = age >= 0 && age <= 7;
  const up = data.upcoming;
  const upRegion = up?.prices.filter((p) => p.region === region && ["95", "93", "d50"].includes(p.fuel)) ?? [];

  return (
    <div className="space-y-3">
      {up && (
        <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-100">
          <p className="font-semibold">New prices announced — in effect from {formatDate(up.effective_date, true)}</p>
          <ul className="mt-2 space-y-1">
            {upRegion.map((p) => (
              <li key={p.id} className="flex justify-between gap-2">
                <span>{p.label}</span>
                <span>
                  R {zar.format(p.price_per_litre)}
                  {p.change_from_last_month != null && p.change_from_last_month !== 0 && (
                    <span className={p.change_from_last_month > 0 ? "text-red-300" : "text-emerald-300"}>
                      {" "}({p.change_from_last_month > 0 ? "+" : "−"}{zar.format(Math.abs(p.change_from_last_month))})
                    </span>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
      <dl className="grid grid-cols-2 gap-x-3 gap-y-2 rounded-xl border border-edge bg-ink/50 p-3 text-xs text-zinc-400">
        <div className="col-span-2 flex items-center justify-between gap-2">
          <dt>Prices in effect since</dt>
          <dd className="flex items-center gap-2 text-sm font-semibold text-zinc-100">
            {formatDate(data.effective_date, true)}
            {fresh && <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-300">{age === 0 ? "New today" : "New"}</span>}
          </dd>
        </div>
        <div>
          <dt>Previous change</dt>
          <dd className="text-zinc-200">{formatDate(data.previous_effective_date)}</dd>
        </div>
        <div>
          <dt>{up ? "Next change (announced)" : "Next change expected"}</dt>
          <dd className="text-zinc-200">{formatDate(data.next_expected_date, true)}</dd>
        </div>
        <div className="col-span-2">
          <dt>Last checked</dt>
          <dd className="text-zinc-200">
            {formatChecked(data.checked_at)}
            <span className="text-zinc-500">{status === "live" ? " · live" : status === "loading" ? " · checking now…" : " · saved copy"}</span>
          </dd>
        </div>
      </dl>
      <p className="text-[11px] leading-relaxed text-zinc-500">
        Official regulated prices via the Automobile Association of South Africa (aa.co.za), synced automatically.
        SA prices change monthly, usually on the first Wednesday. Diesel figures are official wholesale prices; pump prices
        may differ slightly. Estimates only.
      </p>
    </div>
  );
}

/** "Will my fuel last?" banner for top-up / mid-trip mode. */
function TankStatus({ r }) {
  const t = r.tank;
  const styles = {
    enough: "border-emerald-500/50 bg-emerald-500/10 text-emerald-200",
    buffer: "border-amber-500/50 bg-amber-500/10 text-amber-200",
    short: "border-red-500/50 bg-red-500/10 text-red-200",
  }[t.status];
  const icon = { enough: "✓", buffer: "!", short: "✕" }[t.status];
  const one = (n) => n.toLocaleString("en-ZA", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const km = (n) => Math.round(n).toLocaleString("en-ZA");
  let headline = null;
  let text;
  if (r.remainingKm === 0) text = "Enter a distance to see whether your fuel will last.";
  else if (t.status === "enough") {
    headline = `Enough fuel to make it (~${km(t.spareKm)} km spare)`;
    text = "No top-up needed for this trip.";
  } else if (t.status === "buffer") {
    headline = `Enough fuel to make it (~${km(t.spareKm)} km spare)`;
    text = `Add ${zar.format(t.topUpLitres)} L (R ${zar.format(t.topUpCost)}) to keep your ${t.bufferLitres} L safety reserve.`;
  } else {
    headline = `Short by ${one(t.shortLitres)} L (R ${zar.format(t.shortCost)})`;
    text = `Your fuel runs out ~${km(t.shortKm)} km before your destination.`;
  }
  return (
    <div className={`flex gap-3 rounded-xl border p-3 text-sm leading-snug ${styles}`} role="status">
      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-current/20 font-black" aria-hidden="true">{icon}</span>
      <p>{headline && <strong className="block text-base">{headline}</strong>}{text}</p>
    </div>
  );
}

/** Collapsible optional section — keeps the basic calculator short on phones. */
function Section({ title, badge, open = false, children }) {
  return (
    <details open={open || undefined} className="group rounded-xl border border-edge bg-ink/60">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3">
        <span className="text-sm font-semibold text-white">{title}</span>
        <span className="flex items-center gap-2">
          {badge && <span className="rounded-full bg-gold/15 px-2 py-0.5 text-[11px] font-semibold text-gold">{badge}</span>}
          <span className="text-zinc-500 transition group-open:rotate-180" aria-hidden="true">▾</span>
        </span>
      </summary>
      <div className="border-t border-edge px-4 py-4">{children}</div>
    </details>
  );
}

function Switch({ on, onChange, label }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label}
      onClick={(e) => { e.preventDefault(); onChange(!on); }}
      className={`relative h-7 w-14 shrink-0 rounded-full transition ${on ? "bg-gold" : "bg-edge"}`}>
      <span className={`absolute top-1 left-1 h-5 w-5 rounded-full bg-white shadow transition-transform ${on ? "translate-x-7" : ""}`} />
    </button>
  );
}

const TYPE_LABEL = { car: "Car", suv: "SUV", van: "Van", truck: "Truck / bakkie" };

function VehicleSearch({ selected, onSelect }) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [remote, setRemote] = useState(null); // { q, results, total, makes, loading }
  const [searching, setSearching] = useState(false);
  const listId = useId();
  const box = useRef(null);
  const local = useMemo(() => searchVehicles(query), [query]);

  // Full search on the backend (50,000+ vehicles, refreshed daily), debounced.
  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setRemote(null);
      setSearching(false);
      return;
    }
    setSearching(true);
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`${API_URL}/api/vehicles/search?q=${encodeURIComponent(q)}&limit=15`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        setRemote({ q, ...data });
      } catch {
        /* keep local results */
      } finally {
        if (!controller.signal.aborted) setSearching(false);
      }
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const fromApi = remote && remote.q === query.trim() && Array.isArray(remote.results);
  const results = (fromApi ? remote.results.map((v, i) => ({ ...v, id: `api-${i}-${v.name}-${v.years}` })) : local);

  useEffect(() => {
    const close = (e) => box.current && !box.current.contains(e.target) && setOpen(false);
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, []);

  const choose = (v) => {
    trackFeature("vehicle_search");
    onSelect(v);
    setQuery("");
    setOpen(false);
  };

  const onKeyDown = (e) => {
    if (!open || !results.length) return;
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => (a + 1) % results.length); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => (a - 1 + results.length) % results.length); }
    else if (e.key === "Enter") { e.preventDefault(); choose(results[active] ?? results[0]); }
    else if (e.key === "Escape") setOpen(false);
  };

  return (
    <div ref={box} className="relative">
      <label htmlFor="vehicle-search" className={labelClass}>Your vehicle</label>
      <div className="relative">
        <svg className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" strokeLinecap="round" />
        </svg>
        <input
          id="vehicle-search"
          type="search"
          role="combobox"
          aria-expanded={open && results.length > 0}
          aria-controls={listId}
          aria-autocomplete="list"
          autoComplete="off"
          value={query}
          onChange={(e) => { setQuery(e.target.value); setOpen(true); setActive(0); }}
          onFocus={() => query && setOpen(true)}
          onKeyDown={onKeyDown}
          placeholder={selected ? `${selected.name} — search to change` : "Search any make or model, e.g. Hilux, Jaguar X-Type, Scania"}
          className={`${inputClass} pl-11`}
        />
      </div>

      {selected && (
        <p className="mt-2 inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-3 py-1 text-xs text-gold">
          {selected.name}{selected.years ? ` (${selected.years})` : ""} · {selected.fuel} · ~{selected.l100} L/100km
        </p>
      )}

      {open && query && (
        <ul id={listId} role="listbox"
          className="absolute z-20 mt-2 max-h-96 w-full overflow-y-auto rounded-xl border border-edge bg-panel p-1 shadow-2xl shadow-black/60">
          {results.length === 0 && (
            <li className="px-3 py-3 text-sm text-zinc-400">
              {searching
                ? "Searching all makes…"
                : "No match — try just the make (e.g. \"Jaguar\"), pick a \"Generic\" size, or type your consumption below."}
            </li>
          )}
          {results.map((v, i) => (
            <li key={v.id} role="option" aria-selected={i === active}
              onPointerDown={(e) => { e.preventDefault(); choose(v); }}
              onMouseEnter={() => setActive(i)}
              className={`flex cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm ${
                i === active ? "bg-gold/15 text-white" : "text-zinc-300"
              }`}>
              <span className="min-w-0">
                <span className="font-semibold">{v.make} {v.model}</span>{" "}
                <span className="text-zinc-400">{v.engine}</span>
                {v.years && <span className="text-zinc-500"> · {v.years}</span>}
              </span>
              <span className="shrink-0 text-right text-xs text-zinc-500">
                {v.fuel === "diesel" ? "Diesel" : "Petrol"} · {v.l100} L
                <span className="block text-[10px] uppercase tracking-wider text-zinc-600">
                  {TYPE_LABEL[v.type] || "Car"}{v.source === "EPA" ? " · US EPA" : ""}
                </span>
              </span>
            </li>
          ))}
          <li className="border-t border-edge px-3 py-2 text-[11px] text-zinc-500">
            {fromApi && remote.total
              ? `Searching ${remote.total.toLocaleString("en-ZA")} vehicles from ${remote.makes} makes · updated daily`
              : searching
                ? "Searching all makes…"
                : "Showing popular SA vehicles & trucks"}
          </li>
        </ul>
      )}
    </div>
  );
}

function Result({ label, value, big = false, small = false }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-wider text-zinc-400">{label}</p>
      <p className={`font-extrabold text-white ${big ? "text-4xl text-gold" : small ? "text-lg" : "text-2xl"}`}>{value}</p>
    </div>
  );
}

function PriceBadge({ status, effectiveDate }) {
  const styles = {
    loading: "border-zinc-600 text-zinc-300",
    live: "border-emerald-500/50 bg-emerald-500/10 text-emerald-300",
    stale: "border-amber-500/50 bg-amber-500/10 text-amber-300",
  };
  const text = {
    loading: "Fetching official prices…",
    live: `Official prices · effective ${formatDate(effectiveDate)}`,
    stale: `Synced prices · effective ${formatDate(effectiveDate)}`,
  };
  return (
    <span className={`inline-flex w-fit items-center gap-2 rounded-full border px-3 py-1 text-xs ${styles[status]}`}>
      <span className={`h-2 w-2 rounded-full ${
        status === "live" ? "bg-emerald-400" : status === "stale" ? "bg-amber-400" : "animate-pulse bg-zinc-400"
      }`} />
      {text[status]}
    </span>
  );
}

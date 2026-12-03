/*!
 * iammasterheavenly Fuel & Distance Calculator
 * Copyright (c) 2026 iammasterheavenly (Pty) Ltd (Enterprise No. 2026/716018/07). All rights reserved.
 * SPDX-License-Identifier: LicenseRef-iammasterheavenly-Proprietary
 * Proprietary and confidential — viewing only. Copying, modifying, embedding or commercial use requires a
 * written licence. See LICENSE-FUEL-CALCULATOR.md · Licensing: WhatsApp 067 276 6216.
 */
// Fuel & trip maths for the SA Petrol & Trip Calculator.
// Pure functions (no React) so the logic is easy to read and test.

export const LITRES_PER_100KM = "l100";
export const KM_PER_LITRE = "kml";

/** Convert a consumption figure between L/100km and km/L (they are reciprocals: km/L = 100 ÷ L/100km). */
export function convertConsumption(value, from, to) {
  if (from === to || !(value > 0)) return value;
  return 100 / value;
}

/** Normalise whatever the user typed into L/100km, which all the maths below uses. */
export const toL100 = (value, unit) => (unit === KM_PER_LITRE ? (value > 0 ? 100 / value : 0) : value);

// Real-world adjustments applied on top of the official (combined-cycle) figure.
// Official figures assume a mix of driving in a lab; real cars use more as they age and in traffic.
export const CONDITIONS = [
  { id: "modern", label: "Modern / well-maintained", factor: 1.0, note: "Official figure" },
  { id: "older", label: "Older vehicle (10+ years)", factor: 1.12, note: "+12%" },
  { id: "worn", label: "High mileage / heavy load / needs service", factor: 1.2, note: "+20%" },
];

export const ENVIRONMENTS = [
  // Steady highway cruising uses less than the combined figure…
  { id: "highway", label: "Highway", factor: 0.9, note: "−10%" },
  // …the combined (mixed) figure is the baseline…
  { id: "mixed", label: "Mixed", factor: 1.0, note: "Baseline" },
  // …and stop-start city driving uses noticeably more.
  { id: "city", label: "City / heavy traffic", factor: 1.2, note: "+20%" },
];

// Quick presets for drivers who don't know their consumption (typical SA real-world L/100km).
export const CLASS_PRESETS = [
  { id: "small", label: "Small hatchback", l100: 6.5 },
  { id: "sedan", label: "Sedan", l100: 8.0 },
  { id: "suv", label: "SUV / Bakkie", l100: 10.5 },
  { id: "old4x4", label: "Older 4x4", l100: 14.0 },
  { id: "taxi", label: "Minibus taxi", l100: 11.0 },
  { id: "moto", label: "Motorcycle", l100: 3.0 },
];

export const GAUGE_PRESETS = [
  { label: "Empty", fraction: 0 },
  { label: "¼", fraction: 0.25 },
  { label: "½", fraction: 0.5 },
  { label: "¾", fraction: 0.75 },
  { label: "Full", fraction: 1 },
];

export const SAFETY_BUFFER_LITRES = 5;

const clamp = (n, min, max) => Math.min(Math.max(n, min), max);

/**
 * Work out everything the calculator shows.
 *
 * @param {object} i
 * @param {number} i.routeKm          Distance typed by the user (one way).
 * @param {boolean} i.roundTrip       Double the distance (there and back).
 * @param {"full"|"mid"} i.mode       Full trip, or mid-trip (only the distance still to drive).
 * @param {number} i.drivenKm         Mid-trip: kilometres already driven.
 * @param {number} i.baseL100         Official / chosen consumption in L/100km.
 * @param {number} i.conditionFactor  Vehicle age / condition multiplier (1.0, 1.12, 1.2).
 * @param {number} i.environmentFactor Driving environment multiplier (0.9, 1.0, 1.2).
 * @param {number} i.pricePerLitre    Rand per litre.
 * @param {boolean} i.tankEnabled     User told us how much fuel is already in the tank.
 * @param {number} i.tankLitres       Fuel already in the tank (L).
 * @param {number} i.tankCapacity     Tank size (L).
 * @param {boolean} i.buffer          Keep a safety buffer (+5 L) on arrival.
 * @param {number} i.passengers       People sharing the fuel cost (≥ 1).
 */
export function calculateTrip(i) {
  // 1. Distance: total trip, then what is still left to drive.
  const totalKm = Math.max(0, i.routeKm) * (i.roundTrip ? 2 : 1);
  const drivenKm = i.mode === "mid" ? clamp(i.drivenKm, 0, totalKm) : 0;
  const remainingKm = totalKm - drivenKm;

  // 2. Real-world consumption = official figure × condition × environment.
  const effectiveL100 = Math.max(0, i.baseL100) * i.conditionFactor * i.environmentFactor;

  // 3. Fuel and money for the distance still to drive.
  const tripLitres = (remainingKm * effectiveL100) / 100;
  const tripCost = tripLitres * i.pricePerLitre;
  const costPerKm = remainingKm > 0 ? tripCost / remainingKm : 0;
  const passengers = Math.max(1, Math.round(i.passengers || 1));
  const costPerPerson = tripCost / passengers;

  const result = {
    totalKm, drivenKm, remainingKm, effectiveL100,
    tripLitres, tripCost, costPerKm, passengers, costPerPerson,
    tank: null,
  };
  if (!i.tankEnabled) return result;

  // 4. Top-up mode: subtract the fuel already in the tank.
  const capacity = Math.max(0, i.tankCapacity);
  const inTank = clamp(i.tankLitres, 0, capacity || Infinity);
  const bufferLitres = i.buffer ? SAFETY_BUFFER_LITRES : 0;

  // Net litres needed = trip litres + buffer − fuel already in tank (never below 0).
  const topUpLitres = Math.max(0, tripLitres + bufferLitres - inTank);
  const topUpCost = topUpLitres * i.pricePerLitre;

  // How far the current fuel goes, and what's left over (or missing) on arrival.
  const rangeKm = effectiveL100 > 0 ? (inTank / effectiveL100) * 100 : 0;
  const spareLitres = inTank - tripLitres; // negative = short
  const spareKm = effectiveL100 > 0 ? (Math.max(0, spareLitres) / effectiveL100) * 100 : 0;
  const shortKm = Math.max(0, remainingKm - rangeKm);
  // Minimum extra fuel just to reach the destination (ignores the safety buffer).
  const shortLitres = Math.max(0, -spareLitres);
  const shortCost = shortLitres * i.pricePerLitre;

  // Status: enough (incl. buffer), reaches but eats into the buffer, or won't reach.
  const status = topUpLitres === 0 ? "enough" : spareLitres >= 0 ? "buffer" : "short";

  // If the top-up is bigger than the empty space in the tank, they'll have to stop again on the way.
  const roomInTank = capacity > 0 ? capacity - inTank : Infinity;
  const extraStops = capacity > 0 && topUpLitres > roomInTank ? Math.ceil((topUpLitres - roomInTank) / capacity) : 0;

  result.tank = {
    inTank, capacity, bufferLitres, topUpLitres, topUpCost,
    rangeKm, spareLitres, spareKm, shortKm, shortLitres, shortCost, status, roomInTank, extraStops,
  };
  return result;
}

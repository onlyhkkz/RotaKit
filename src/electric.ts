import { minor, nonNegative, percentage, roundMinor, sumMinor, type MinorUnits } from "./money.js";

export interface ElectricUsage {
  distanceKm: number;
  /** Battery-side energy consumption; do not include charging losses twice. */
  kWhPer100Km: number;
  /** Minor units charged per grid-side kWh. */
  pricePerKWh: MinorUnits;
  /** Percentage of grid energy delivered to the battery (greater than 0, at most 100); defaults to 100. */
  chargingEfficiencyPercent?: number;
  /** Optional fixed charging session or parking fees. */
  sessionFees?: readonly MinorUnits[];
}
export interface ElectricCost {
  batteryKWh: number;
  gridKWh: number;
  lostKWh: number;
  energyCost: MinorUnits;
  sessionFees: MinorUnits;
  totalCost: MinorUnits;
}

/** Estimate charging expense from distance, battery-side consumption, and grid price. */
export function calculateElectricCost(input: ElectricUsage): ElectricCost {
  const distance = nonNegative(input.distanceKm, "distanceKm");
  const consumption = nonNegative(input.kWhPer100Km, "kWhPer100Km");
  const efficiency = percentage(input.chargingEfficiencyPercent ?? 100, "chargingEfficiencyPercent");
  if (efficiency === 0) throw new RangeError("chargingEfficiencyPercent must be greater than 0");
  const batteryKWh = nonNegative(distance / 100 * consumption, "batteryKWh");
  const gridKWh = nonNegative(batteryKWh / (efficiency / 100), "gridKWh");
  const energyCost = roundMinor(gridKWh * minor(input.pricePerKWh, "pricePerKWh"));
  const sessionFees = sumMinor(input.sessionFees ?? []);
  return {
    batteryKWh, gridKWh, lostKWh: Math.max(0, gridKWh - batteryKWh),
    energyCost, sessionFees, totalCost: sumMinor([energyCost, sessionFees])
  };
}

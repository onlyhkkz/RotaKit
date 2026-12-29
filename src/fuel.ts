import { minor, nonNegative, roundMinor, sumMinor, type MinorUnits } from "./money.js";

export interface FuelUsage {
  distanceKm: number;
  litersPer100Km: number;
  pricePerLiter: MinorUnits;
}
export interface FuelCost { liters: number; cost: MinorUnits }
export function calculateFuelCost(input: FuelUsage): FuelCost {
  const liters = nonNegative(nonNegative(input.distanceKm, "distanceKm") / 100 * nonNegative(input.litersPer100Km, "litersPer100Km"), "liters");
  return { liters, cost: roundMinor(liters * minor(input.pricePerLiter, "pricePerLiter")) };
}
/** Supports separate LPG and petrol usage; caller apportions distance or consumption as appropriate. */
export function calculateFuelMix(inputs: readonly FuelUsage[]): { fuels: FuelCost[]; totalCost: MinorUnits } {
  const fuels = inputs.map(calculateFuelCost);
  return { fuels, totalCost: sumMinor(fuels.map(fuel => fuel.cost)) };
}

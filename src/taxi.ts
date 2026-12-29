import { minor, nonNegative, roundMinor, sumMinor, type MinorUnits } from "./money.js";

export interface TaxiTariff {
  baseFare: MinorUnits;
  ratePerKm: MinorUnits;
  waitingRatePerMinute: MinorUnits;
  freeWaitingMinutes?: number;
  minimumFare?: MinorUnits;
  includedDistanceKm?: number;
  /** Multiplier applied to base, distance and waiting before the minimum and extras. */
  multiplier?: number;
}
export interface TaxiTrip {
  distanceKm: number;
  waitingMinutes?: number;
  /** Toll, booking fee, etc.; not subject to the tariff multiplier. */
  extras?: readonly MinorUnits[];
}
export interface TaxiFare {
  baseFare: MinorUnits;
  distanceFare: MinorUnits;
  waitingFare: MinorUnits;
  billableDistanceKm: number;
  billableWaitingMinutes: number;
  preMultiplierFare: MinorUnits;
  adjustedFare: MinorUnits;
  minimumAdjustment: MinorUnits;
  extras: MinorUnits;
  total: MinorUnits;
}

export function calculateTaxiFare(trip: TaxiTrip, tariff: TaxiTariff): TaxiFare {
  const baseFare = minor(tariff.baseFare, "baseFare");
  const distance = nonNegative(trip.distanceKm, "distanceKm");
  const waiting = nonNegative(trip.waitingMinutes ?? 0, "waitingMinutes");
  const billableDistanceKm = Math.max(0, distance - nonNegative(tariff.includedDistanceKm ?? 0, "includedDistanceKm"));
  const billableWaitingMinutes = Math.max(0, waiting - nonNegative(tariff.freeWaitingMinutes ?? 0, "freeWaitingMinutes"));
  const distanceFare = roundMinor(billableDistanceKm * minor(tariff.ratePerKm, "ratePerKm"));
  const waitingFare = roundMinor(billableWaitingMinutes * minor(tariff.waitingRatePerMinute, "waitingRatePerMinute"));
  const preMultiplierFare = sumMinor([baseFare, distanceFare, waitingFare]);
  const adjustedFare = roundMinor(preMultiplierFare * nonNegative(tariff.multiplier ?? 1, "multiplier"));
  const minimumAdjustment = Math.max(0, minor(tariff.minimumFare ?? 0, "minimumFare") - adjustedFare);
  const extras = sumMinor(trip.extras ?? []);
  return { baseFare, distanceFare, waitingFare, billableDistanceKm, billableWaitingMinutes, preMultiplierFare, adjustedFare, minimumAdjustment, extras, total: sumMinor([adjustedFare, minimumAdjustment, extras]) };
}

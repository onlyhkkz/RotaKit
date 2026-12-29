import { minor, nonNegative, roundMinor, sumMinor, type MinorUnits } from "./money.js";

export interface CourierTariff {
  basePay: MinorUnits;
  ratePerKm: MinorUnits;
  ratePerMinute?: MinorUnits;
  perAdditionalStop?: MinorUnits;
  minimumPay?: MinorUnits;
}
export interface Delivery {
  distanceKm: number;
  durationMinutes?: number;
  /** Number of extra stops beyond the first. */
  additionalStops?: number;
  bonus?: MinorUnits;
  tip?: MinorUnits;
}
export interface CourierPay {
  basePay: MinorUnits;
  distancePay: MinorUnits;
  timePay: MinorUnits;
  stopPay: MinorUnits;
  minimumAdjustment: MinorUnits;
  bonus: MinorUnits;
  tip: MinorUnits;
  total: MinorUnits;
}
export function calculateCourierPay(delivery: Delivery, tariff: CourierTariff): CourierPay {
  const basePay = minor(tariff.basePay, "basePay");
  const distancePay = roundMinor(nonNegative(delivery.distanceKm, "distanceKm") * minor(tariff.ratePerKm, "ratePerKm"));
  const timePay = roundMinor(nonNegative(delivery.durationMinutes ?? 0, "durationMinutes") * minor(tariff.ratePerMinute ?? 0, "ratePerMinute"));
  const stopPay = minor(minor(delivery.additionalStops ?? 0, "additionalStops") * minor(tariff.perAdditionalStop ?? 0, "perAdditionalStop"), "stopPay");
  const subtotal = sumMinor([basePay, distancePay, timePay, stopPay]);
  const minimumAdjustment = Math.max(0, minor(tariff.minimumPay ?? 0, "minimumPay") - subtotal);
  const bonus = minor(delivery.bonus ?? 0, "bonus");
  const tip = minor(delivery.tip ?? 0, "tip");
  return { basePay, distancePay, timePay, stopPay, minimumAdjustment, bonus, tip, total: sumMinor([subtotal, minimumAdjustment, bonus, tip]) };
}

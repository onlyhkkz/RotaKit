import { minor, nonNegative, sumMinor, type MinorUnits } from "./money.js";
import { calculateCommission, type CommissionPolicy } from "./commission.js";

export interface EarningsInput {
  /** Revenue excluding tips and bonuses; included regardless of payment method. */
  grossRevenue: MinorUnits;
  tips?: MinorUnits;
  bonuses?: MinorUnits;
  /** Defaults to grossRevenue. Override for platform-specific eligible amounts. */
  commissionableRevenue?: MinorUnits;
  commissionPolicy?: CommissionPolicy;
  fuelCost?: MinorUnits;
  rentalCost?: MinorUnits;
  partnerFees?: MinorUnits;
  otherExpenses?: readonly MinorUnits[];
  hoursWorked?: number;
  distanceKm?: number;
}
export interface Earnings {
  totalRevenue: MinorUnits;
  platformFees: MinorUnits;
  totalExpenses: MinorUnits;
  /** Signed; negative values represent a loss. Before income tax unless supplied as an expense. */
  netEarnings: number;
  /** Unrounded minor units per hour/km; null if denominator is missing or zero. */
  netPerHour: number | null;
  netPerKm: number | null;
}
export function calculateEarnings(input: EarningsInput): Earnings {
  const gross = minor(input.grossRevenue, "grossRevenue");
  const totalRevenue = sumMinor([gross, input.tips ?? 0, input.bonuses ?? 0]);
  const eligible = minor(input.commissionableRevenue ?? gross, "commissionableRevenue");
  if (eligible > totalRevenue) throw new RangeError("commissionableRevenue cannot exceed totalRevenue");
  const platformFees = input.commissionPolicy ? calculateCommission(eligible, input.commissionPolicy).totalFee : 0;
  const totalExpenses = sumMinor([platformFees, input.fuelCost ?? 0, input.rentalCost ?? 0, input.partnerFees ?? 0, ...(input.otherExpenses ?? [])]);
  const netEarnings = totalRevenue - totalExpenses;
  const hours = nonNegative(input.hoursWorked ?? 0, "hoursWorked");
  const distance = nonNegative(input.distanceKm ?? 0, "distanceKm");
  const rate = (denominator: number): number | null => {
    if (denominator === 0) return null;
    const value = netEarnings / denominator;
    if (!Number.isFinite(value)) throw new RangeError("earnings rate exceeds numeric range");
    return value;
  };
  return { totalRevenue, platformFees, totalExpenses, netEarnings, netPerHour: rate(hours), netPerKm: rate(distance) };
}

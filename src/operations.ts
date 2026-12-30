import { minor, nonNegative, roundMinor, sumMinor, type MinorUnits } from "./money.js";
import { calculateCommission, type CommissionPolicy } from "./commission.js";
import { calculateSettlement, type Settlement, type SettlementInput } from "./settlement.js";

/** Signed integer sums are exact, even when intermediate sums exceed Number's safe range. */
function signedSum(values: readonly number[]): number {
  let total = 0n;
  for (const value of values) {
    if (!Number.isSafeInteger(value)) throw new RangeError("amount must be a safe integer");
    total += BigInt(value);
  }
  const result = Number(total);
  if (!Number.isSafeInteger(result)) throw new RangeError("total exceeds safe integer range");
  return result;
}

function safeRate(numerator: number, denominator: number): number | null {
  if (denominator === 0) return null;
  const result = numerator / denominator;
  if (!Number.isFinite(result)) throw new RangeError("rate exceeds numeric range");
  return result;
}

function currencyCode(value: string): string {
  if (typeof value !== "string" || !/^[A-Z]{3}$/.test(value)) {
    throw new RangeError("currency must be a three-letter uppercase code");
  }
  return value;
}

/** One unique, non-overlapping statement for the report period. */
export interface ShiftStatement {
  /** Stable statement identifier, not the platform name. Duplicate IDs are rejected. */
  id: string;
  /** Caller-provided currency label; must match ShiftSummaryInput.currency. */
  currency: string;
  /** Use gross (pre-fee) amounts. Each statement is calculated independently. */
  settlement: SettlementInput;
}
export interface ShiftSummaryInput {
  /** Three-letter uppercase currency code, e.g. PLN. No conversion is performed. */
  currency: string;
  statements: readonly ShiftStatement[];
  /** Shared operating expenses paid separately; exclude already withheld deductions. */
  operatingCosts?: readonly MinorUnits[];
  /** Total shift time, not the sum of overlapping online platform times. */
  hoursWorked?: number;
  /** Total shift distance including unpaid kilometers. */
  distanceKm?: number;
}
export interface ShiftSummary {
  currency: string;
  statements: readonly { id: string; settlement: Settlement }[];
  grossRevenue: MinorUnits;
  cashCollected: MinorUnits;
  platformCollected: MinorUnits;
  credits: MinorUnits;
  totalDeductions: MinorUnits;
  /** Signed period earnings before independently paid operating expenses. */
  driverRevenueAfterDeductions: number;
  operatingCosts: MinorUnits;
  /** Signed period earnings minus shared costs; excludes historical balances and transfers. */
  netEarnings: number;
  /** Outstanding positive balances, separately from balances owed by the driver. */
  receivable: MinorUnits;
  payable: MinorUnits;
  /** Signed aggregate outstanding balance. Not earnings or necessarily a transferable amount. */
  netOutstanding: number;
  netPerHour: number | null;
  netPerKm: number | null;
}

/** Combine independent statements for a single period and currency without reapplying commissions. */
export function calculateShiftSummary(input: ShiftSummaryInput): ShiftSummary {
  const currency = currencyCode(input.currency);
  const seen = new Set<string>();
  const statements = input.statements.map(({ id, currency: statementCurrency, settlement }) => {
    if (typeof id !== "string" || id.trim() === "" || id.trim() !== id) {
      throw new RangeError("statement id must be non-empty with no surrounding whitespace");
    }
    if (seen.has(id)) throw new RangeError("duplicate statement id: " + id);
    seen.add(id);
    if (currencyCode(statementCurrency) !== currency) throw new RangeError("statement currency mismatch");
    return { id, settlement: calculateSettlement(settlement) };
  });
  const results = statements.map(s => s.settlement);
  const grossRevenue = sumMinor(results.map(s => s.grossRevenue));
  const cashCollected = sumMinor(results.map(s => s.cashCollected));
  const platformCollected = sumMinor(results.map(s => s.platformCollected));
  const credits = sumMinor(results.map(s => s.credits));
  const totalDeductions = sumMinor(results.map(s => s.totalDeductions));
  const driverRevenueAfterDeductions = signedSum(results.map(s => s.driverRevenueAfterDeductions));
  const operatingCosts = sumMinor(input.operatingCosts ?? []);
  const netEarnings = signedSum([driverRevenueAfterDeductions, -operatingCosts]);
  const receivable = sumMinor(results.map(s => Math.max(s.remainingBalance, 0)));
  const payable = sumMinor(results.map(s => Math.max(-s.remainingBalance, 0)));
  const hours = nonNegative(input.hoursWorked ?? 0, "hoursWorked");
  const distance = nonNegative(input.distanceKm ?? 0, "distanceKm");
  return { currency, statements, grossRevenue, cashCollected, platformCollected, credits,
    totalDeductions, driverRevenueAfterDeductions, operatingCosts, netEarnings, receivable,
    payable, netOutstanding: signedSum([receivable, -payable]),
    netPerHour: safeRate(netEarnings, hours), netPerKm: safeRate(netEarnings, distance) };
}

export interface TripProfitInput {
  /** Gross trip or delivery payment before fees, excluding separately supplied tips and bonuses. */
  grossRevenue: MinorUnits;
  tips?: MinorUnits;
  bonuses?: MinorUnits;
  paidDistanceKm: number;
  /** Pickup, return or repositioning distance not included in paidDistanceKm. */
  unpaidDistanceKm?: number;
  /** Total minutes committed to this trip, including pickup and waiting. */
  totalMinutes?: number;
  /** Estimated vehicle cost per km in integer minor units, applied to all kilometers. */
  costPerKm?: MinorUnits;
  /** Other incremental trip costs, not already included in the per-km cost. */
  otherCosts?: readonly MinorUnits[];
  /** Defaults to grossRevenue; must not exceed revenue including tips and bonuses. */
  commissionableRevenue?: MinorUnits;
  /** Either an estimated commission policy or the actual fee, not both. */
  commissionPolicy?: CommissionPolicy;
  actualPlatformFees?: MinorUnits;
}
export interface TripProfit {
  totalRevenue: MinorUnits;
  totalDistanceKm: number;
  /** Fraction of all distance that was paid, expressed as 0–100; null if no distance. */
  paidDistancePercent: number | null;
  vehicleCost: MinorUnits;
  platformFees: MinorUnits;
  otherCosts: MinorUnits;
  totalCosts: MinorUnits;
  /** Signed amount before income tax unless explicitly included as a cost. */
  netProfit: number;
  /** Unrounded minor units per hour or total km; null for missing or zero denominator. */
  netPerHour: number | null;
  netPerKm: number | null;
  /** Unrounded signed net profit as a percentage of revenue; null for zero revenue. */
  netMarginPercent: number | null;
}

/** Estimate trip economics from caller-supplied costs and rates, without platform assumptions. */
export function calculateTripProfit(input: TripProfitInput): TripProfit {
  const gross = minor(input.grossRevenue, "grossRevenue");
  const totalRevenue = sumMinor([gross, input.tips ?? 0, input.bonuses ?? 0]);
  const paid = nonNegative(input.paidDistanceKm, "paidDistanceKm");
  const unpaid = nonNegative(input.unpaidDistanceKm ?? 0, "unpaidDistanceKm");
  const totalDistanceKm = nonNegative(paid + unpaid, "totalDistanceKm");
  const minutes = nonNegative(input.totalMinutes ?? 0, "totalMinutes");
  const vehicleCost = roundMinor(totalDistanceKm * minor(input.costPerKm ?? 0, "costPerKm"));
  const otherCosts = sumMinor(input.otherCosts ?? []);
  const eligible = minor(input.commissionableRevenue ?? gross, "commissionableRevenue");
  if (eligible > totalRevenue) throw new RangeError("commissionableRevenue cannot exceed totalRevenue");
  if (input.commissionPolicy !== undefined && input.actualPlatformFees !== undefined) {
    throw new RangeError("provide either commissionPolicy or actualPlatformFees, not both");
  }
  const platformFees = input.commissionPolicy !== undefined
    ? calculateCommission(eligible, input.commissionPolicy).totalFee
    : minor(input.actualPlatformFees ?? 0, "actualPlatformFees");
  const totalCosts = sumMinor([vehicleCost, platformFees, otherCosts]);
  const netProfit = signedSum([totalRevenue, -totalCosts]);
  const margin = safeRate(netProfit, totalRevenue);
  const netPerHour = minutes === 0 ? null : safeRate(netProfit, minutes / 60);
  // Extremely small positive minute values may underflow when converted to hours.
  if (minutes > 0 && netPerHour === null) throw new RangeError("time exceeds numeric range");
  return { totalRevenue, totalDistanceKm, paidDistancePercent: totalDistanceKm === 0 ? null : paid / totalDistanceKm * 100,
    vehicleCost, platformFees, otherCosts, totalCosts, netProfit, netPerHour,
    netPerKm: safeRate(netProfit, totalDistanceKm), netMarginPercent: margin === null ? null : margin * 100 };
}

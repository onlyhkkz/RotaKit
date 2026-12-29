import { minor, sumMinor, type MinorUnits } from "./money.js";
import { calculateCommission, type Commission, type CommissionPolicy } from "./commission.js";

/** One settlement statement, using revenue before fees. */
export interface SettlementInput {
  /** Fare revenue collected directly by the driver (e.g. cash). */
  cashCollected: MinorUnits;
  /** Fare revenue collected by the platform (e.g. card/app payments). */
  platformCollected: MinorUnits;
  /** Defaults to cashCollected + platformCollected; must not exceed that sum. */
  commissionableRevenue?: MinorUnits;
  /** Estimate platform fees. Mutually exclusive with actualPlatformFees. */
  commissionPolicy?: CommissionPolicy;
  /** Use actual statement fees instead of estimating them; includes applicable tax. */
  actualPlatformFees?: MinorUnits;
  /** Extra platform credits not already included in the revenue amounts. */
  credits?: MinorUnits;
  /** Partner fees withheld from this statement, not paid separately. */
  partnerFees?: MinorUnits;
  /** Other deductions withheld from this statement, not already included in fees. */
  deductions?: readonly MinorUnits[];
  /** Signed balance carried forward: positive = platform owes driver. */
  openingBalance?: number;
  /** Cash transfers already paid out by the platform for this balance. */
  payoutsReceived?: MinorUnits;
  /** Cash transfers already made by driver to settle an outstanding balance. */
  paymentsToPlatform?: MinorUnits;
}

export interface Settlement {
  grossRevenue: MinorUnits;
  cashCollected: MinorUnits;
  platformCollected: MinorUnits;
  commissionableRevenue: MinorUnits;
  /** Null when using actual statement fees or no commission policy. */
  commissionBreakdown: Commission | null;
  platformFees: MinorUnits;
  credits: MinorUnits;
  partnerFees: MinorUnits;
  otherDeductions: MinorUnits;
  totalDeductions: MinorUnits;
  openingBalance: number;
  /** Earnings from this period before vehicle/operating costs, excluding old balances and transfers. */
  driverRevenueAfterDeductions: number;
  /** Signed expected settlement transfer: positive = driver is owed, negative = driver owes. */
  expectedPayout: number;
  payoutsReceived: MinorUnits;
  paymentsToPlatform: MinorUnits;
  /** Signed outstanding balance after actual transfers; zero = reconciled. */
  remainingBalance: number;
}

/** Calculated signed monetary balances must remain within safe integer range. */
function signedSum(...amounts: number[]): number {
  let total = 0n;
  for (const amount of amounts) {
    if (!Number.isSafeInteger(amount)) throw new RangeError("signed amount must be a safe integer");
    total += BigInt(amount);
  }
  const result = Number(total);
  if (!Number.isSafeInteger(result)) throw new RangeError("settlement balance exceeds safe integer range");
  return result;
}

/** Reconcile app-collected and driver-collected revenue without counting cash twice. */
export function calculateSettlement(input: SettlementInput): Settlement {
  const cashCollected = minor(input.cashCollected, "cashCollected");
  const platformCollected = minor(input.platformCollected, "platformCollected");
  const grossRevenue = sumMinor([cashCollected, platformCollected]);
  const commissionableRevenue = minor(input.commissionableRevenue ?? grossRevenue, "commissionableRevenue");
  if (commissionableRevenue > grossRevenue) throw new RangeError("commissionableRevenue cannot exceed grossRevenue");
  if (input.commissionPolicy !== undefined && input.actualPlatformFees !== undefined) {
    throw new RangeError("provide either commissionPolicy or actualPlatformFees, not both");
  }
  const commissionBreakdown = input.commissionPolicy === undefined
    ? null
    : calculateCommission(commissionableRevenue, input.commissionPolicy);
  const platformFees = commissionBreakdown?.totalFee ?? minor(input.actualPlatformFees ?? 0, "actualPlatformFees");
  const credits = minor(input.credits ?? 0, "credits");
  const partnerFees = minor(input.partnerFees ?? 0, "partnerFees");
  const otherDeductions = sumMinor(input.deductions ?? []);
  const totalDeductions = sumMinor([platformFees, partnerFees, otherDeductions]);
  const openingBalance = signedSum(input.openingBalance ?? 0);
  const payoutsReceived = minor(input.payoutsReceived ?? 0, "payoutsReceived");
  const paymentsToPlatform = minor(input.paymentsToPlatform ?? 0, "paymentsToPlatform");

  const driverRevenueAfterDeductions = signedSum(grossRevenue, credits, -totalDeductions);
  const expectedPayout = signedSum(platformCollected, credits, openingBalance, -totalDeductions);
  const remainingBalance = signedSum(expectedPayout, -payoutsReceived, paymentsToPlatform);

  return { grossRevenue, cashCollected, platformCollected, commissionableRevenue, commissionBreakdown,
    platformFees, credits, partnerFees, otherDeductions, totalDeductions, openingBalance,
    driverRevenueAfterDeductions, expectedPayout, payoutsReceived, paymentsToPlatform, remainingBalance };
}

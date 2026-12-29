import { minor, percentage, roundMinor, sumMinor, type MinorUnits } from "./money.js";

export interface CommissionPolicy {
  ratePercent: number;
  /** Tax percentage applied to commission, not to the underlying fare. */
  taxOnCommissionPercent?: number;
  fixedFee?: MinorUnits;
}
export interface Commission {
  commission: MinorUnits;
  taxOnCommission: MinorUnits;
  fixedFee: MinorUnits;
  totalFee: MinorUnits;
  payoutAfterFees: number;
}
export function calculateCommission(eligibleRevenue: MinorUnits, policy: CommissionPolicy): Commission {
  const revenue = minor(eligibleRevenue, "eligibleRevenue");
  const commission = roundMinor(revenue * (percentage(policy.ratePercent, "ratePercent") / 100));
  const taxOnCommission = roundMinor(commission * (percentage(policy.taxOnCommissionPercent ?? 0, "taxOnCommissionPercent") / 100));
  const fixedFee = minor(policy.fixedFee ?? 0, "fixedFee");
  const totalFee = sumMinor([commission, taxOnCommission, fixedFee]);
  return { commission, taxOnCommission, fixedFee, totalFee, payoutAfterFees: revenue - totalFee };
}

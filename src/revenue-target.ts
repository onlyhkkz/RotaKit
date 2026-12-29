import { minor, nonNegative, sumMinor, type MinorUnits } from "./money.js";

/** A planning model for one period, not an actual platform settlement. */
export interface RevenueTargetInput {
  /** All estimated costs other than percentage-based fees, in minor units. */
  operatingCosts: readonly MinorUnits[];
  /** Desired profit after those costs, excluding income tax unless included in costs. */
  targetNet?: MinorUnits;
  /** Combined effective percentage fee, in basis points (25% = 2500); 0–9999. */
  effectiveFeeBasisPoints?: number;
  /** Optional work time for hourly targets. */
  hoursWorked?: number;
  /** Optional total distance, including unpaid/deadhead kilometers. */
  distanceKm?: number;
}

export interface RevenueTarget {
  operatingCosts: MinorUnits;
  targetNet: MinorUnits;
  /** Conservative gross required to cover costs, rounded upward to a minor unit. */
  breakEvenGross: MinorUnits;
  /** Conservative gross required to cover costs and target net, rounded upward. */
  requiredGross: MinorUnits;
  /** Estimated percentage fee at requiredGross, rounded half-up. */
  estimatedFee: MinorUnits;
  estimatedNet: MinorUnits;
  grossPerHour: number | null;
  grossPerKm: number | null;
}

function safeBigInt(value: bigint, name: string): MinorUnits {
  if (value > BigInt(Number.MAX_SAFE_INTEGER)) throw new RangeError(name + " exceeds safe integer range");
  return minor(Number(value), name);
}

/** Plan revenue against costs and a flat effective fee; does not model tiered or per-ride rounding. */
export function calculateRevenueTarget(input: RevenueTargetInput): RevenueTarget {
  const operatingCosts = sumMinor(input.operatingCosts);
  const targetNet = minor(input.targetNet ?? 0, "targetNet");
  const bps = minor(input.effectiveFeeBasisPoints ?? 0, "effectiveFeeBasisPoints");
  if (bps >= 10000) throw new RangeError("effectiveFeeBasisPoints must be less than 10000");
  const hours = nonNegative(input.hoursWorked ?? 0, "hoursWorked");
  const distance = nonNegative(input.distanceKm ?? 0, "distanceKm");
  const base = 10000n, retained = base - BigInt(bps);
  const gross = (net: number): MinorUnits => safeBigInt((BigInt(net) * base + retained - 1n) / retained, "required gross");
  const breakEvenGross = gross(operatingCosts);
  const requiredGross = gross(sumMinor([operatingCosts, targetNet]));
  const estimatedFee = safeBigInt((BigInt(requiredGross) * BigInt(bps) + 5000n) / base, "estimated fee");
  const estimatedNet = requiredGross - estimatedFee - operatingCosts;
  const rate = (denominator: number): number | null => {
    if (denominator === 0) return null;
    const value = requiredGross / denominator;
    if (!Number.isFinite(value)) throw new RangeError("revenue rate exceeds numeric range");
    return value;
  };
  return { operatingCosts, targetNet, breakEvenGross, requiredGross, estimatedFee, estimatedNet, grossPerHour: rate(hours), grossPerKm: rate(distance) };
}

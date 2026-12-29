/** All monetary values are in integer minor units (e.g. PLN grosz or USD cents). */
export type MinorUnits = number;

export function nonNegative(value: number, name: string): number {
  if (!Number.isFinite(value) || value < 0) throw new RangeError(name + " must be finite and non-negative");
  return value;
}

export function minor(value: number, name: string): MinorUnits {
  if (!Number.isSafeInteger(value) || value < 0) throw new RangeError(name + " must be a non-negative safe integer");
  return value;
}

/** Round non-negative calculated amounts to the nearest minor unit. */
export function roundMinor(value: number): MinorUnits {
  nonNegative(value, "calculated amount");
  return minor(Math.round(value), "rounded amount");
}

export function sumMinor(values: readonly MinorUnits[]): MinorUnits {
  return minor(values.reduce((sum, value) => sum + minor(value, "amount"), 0), "total");
}

export function percentage(value: number, name: string): number {
  nonNegative(value, name);
  if (value > 100) throw new RangeError(name + " must not exceed 100");
  return value;
}

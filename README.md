# RotaKit

**A small, dependency-free TypeScript toolkit for mobility calculations.**

RotaKit helps developers build taxi, courier and driver-cost applications without rewriting the same fare, fuel and earnings calculations. It separates the calculation engine from interfaces, maps, provider accounts and country-specific pricing rules.

RotaKit is an early-stage open-source project. Its APIs are currently experimental; there is no claimed adoption, integration or endorsement by any ride-hailing platform.

## Features

- Calculate taxi fares using configurable base charges, distance, waiting time, minimum fares, multipliers and extras.
- Calculate courier pay with distance, duration, additional stops, minimum pay, bonuses and tips.
- Estimate petrol, diesel or LPG expenses, including mixed fuel usage.
- Calculate commissions, optional tax on commission and fixed fees.
- Estimate net earnings, expenses and productivity per hour and kilometer.

Pure functions, no runtime dependencies, no API keys, no network requests and no customer data collection.

## Installation

This repository is prepared for npm publishing but the package is not yet confirmed available on the public npm registry. To use it before publication, clone or download the source repository and run:

```sh
npm ci
npm test
npm pack
```

Then install the resulting tarball into an ESM-capable JavaScript or TypeScript project:

```sh
npm install /path/to/rotakit-0.1.0.tgz
```

After a successful public npm release, replace the tarball installation with the actual published package name. Node.js 20+ is supported by design; the library is ESM-only.

## Quick start

All money inputs and totals use non-negative integer **minor units**: e.g. 800 = PLN 8.00 or USD 8.00. Use one currency and unit convention per calculation. Currency conversion and formatting are caller responsibilities. The examples below are illustrative and do not represent verified local tariffs or platform rules.

```ts
import {
  calculateTaxiFare,
  calculateCourierPay,
  calculateFuelCost,
  calculateCommission,
  calculateEarnings
} from "rotakit";

const fare = calculateTaxiFare(
  { distanceKm: 5.4, waitingMinutes: 3 },
  {
    baseFare: 800, ratePerKm: 300, waitingRatePerMinute: 70,
    freeWaitingMinutes: 1
  }
);
console.log(fare.total); // 2560 = PLN 25.60

const delivery = calculateCourierPay(
  { distanceKm: 4, tip: 300 },
  { basePay: 500, ratePerKm: 200 }
);
console.log(delivery.total); // 1600

const fuel = calculateFuelCost({
  distanceKm: 200, litersPer100Km: 7.5, pricePerLiter: 400
});
console.log(fuel); // { liters: 15, cost: 6000 }

const fee = calculateCommission(10000, {
  ratePercent: 25, taxOnCommissionPercent: 23
});
console.log(fee.totalFee); // 3075

const day = calculateEarnings({
  grossRevenue: 40000, tips: 2000, bonuses: 500,
  commissionPolicy: { ratePercent: 25, taxOnCommissionPercent: 23 },
  fuelCost: fuel.cost, rentalCost: 5000, partnerFees: 1000,
  hoursWorked: 10, distanceKm: 200
});
console.log(day.netEarnings); // 18200
```

## API reference

Every input and result type is exported through the package entry point. Missing optional numeric fields default to zero except taxi multiplier (1) and commissionable revenue (gross revenue).

| Function | Inputs | Returns |
| --- | --- | --- |
| `calculateTaxiFare(trip, tariff)` | distanceKm; optional waitingMinutes, extras; tariff with baseFare, ratePerKm, waitingRatePerMinute, optional freeWaitingMinutes, includedDistanceKm, minimumFare, multiplier | billable distance/time, fare components, minimum adjustment, extras, total |
| `calculateCourierPay(delivery, tariff)` | distanceKm; optional durationMinutes, additionalStops, bonus, tip; tariff with basePay, ratePerKm, optional ratePerMinute, perAdditionalStop, minimumPay | pay components, minimum adjustment, bonus, tip, total |
| `calculateFuelCost(usage)` | distanceKm, litersPer100Km, pricePerLiter | liters, cost |
| `calculateFuelMix(usages)` | array of FuelUsage | fuels, totalCost |
| `calculateCommission(revenue, policy)` | eligibleRevenue; ratePercent, optional taxOnCommissionPercent, fixedFee | commission, taxOnCommission, fixedFee, totalFee, payoutAfterFees |
| `calculateEarnings(input)` | grossRevenue; optional tips, bonuses, commissionableRevenue, commissionPolicy, fuelCost, rentalCost, partnerFees, otherExpenses, hoursWorked, distanceKm | totalRevenue, platformFees, totalExpenses, netEarnings, netPerHour, netPerKm |

### Calculation policy

- **Taxi:** base + rounded billable distance charge + rounded billable waiting charge; apply multiplier and round; raise to minimum if necessary; then add extras. Included distance and free waiting are subtracted before billing.
- **Courier:** base + rounded distance and time pay + additional-stop pay; raise to minimum; then add bonuses and tips.
- **Fuel:** liters = kilometers × liters per 100 km ÷ 100. Cost is rounded to the closest minor unit. Mixed fuels are calculated separately and their rounded costs summed; supply fuel-specific distance or effective consumption without double counting.
- **Commission:** round the percentage of eligible revenue, then round the tax on that commission and add the fixed fee. No implicit VAT rules or provider fee schedules are built in.
- **Earnings:** total revenue = gross revenue + tips + bonuses; net earnings = total revenue − expenses, including commission. Revenue includes both cash and electronically paid trips. This is a profitability estimate, not platform settlement reconciliation. Do not separately add a cash payment already included in gross revenue or deduct commissions already subtracted from reported revenue.
- **Validation:** negative or nonfinite quantities, unsafe integer money, invalid percentages, fractional stops and overflow throw `RangeError`. Percentages use 0–100 (not fractions). Net values can be negative, and per-hour/per-km rates return `null` for zero or omitted denominators.

The library uses JavaScript floating-point distance/time/percentage arithmetic and `Math.round` on monetary components, so decimal ties may be affected by floating-point representation. It is not a certified taximeter, payroll, accounting, tax or legal compliance system. Actual tariffs, tax handling, timing rules, currency precision and legally required rounding must be independently verified by the integrating application.

## Development

```sh
npm ci
npm run typecheck
npm test
npm run example
npm pack --dry-run
```

Source lives in `src/`, tests in `test/`, and runnable examples in `examples/`. The GitHub Actions workflow runs tests for Node 20, 22 and 24.

## Roadmap

- Collect real anonymized calculation cases and improve test coverage.
- Add a documented adapter pattern for country- and operator-specific tariffs.
- Explore decimal arithmetic and configurable rounding for stricter use cases.
- Add settlement reconciliation and electric vehicle cost estimation.
- Publish stable API documentation and versioned releases as feedback warrants.

See [CONTRIBUTING.md](CONTRIBUTING.md) to submit feedback or changes and [SECURITY.md](SECURITY.md) for security reports.

## License

[MIT](LICENSE).

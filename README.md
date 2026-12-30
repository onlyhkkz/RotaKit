<p align="center">
  <img src="./rotakit-logo.png" alt="RotaKit logo" width="420">
</p>

# RotaKit

[![npm version](https://img.shields.io/npm/v/rotakit)](https://www.npmjs.com/package/rotakit)
[![CI](https://github.com/onlyhkkz/RotaKit/actions/workflows/ci.yml/badge.svg)](https://github.com/onlyhkkz/RotaKit/actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

A dependency-free TypeScript toolkit for mobility calculations.

RotaKit helps developers build taxi, courier and driver-focused applications with reusable fare, fuel, commission and earnings calculations.

## Live Demo

Try the interactive calculator directly in your browser (the playground may lag behind the latest library release):

[Open RotaKit Playground](https://rotakit-mobility-toolkit.botanicalcord9.chatgpt.site)

## Features

- Configurable taxi fare calculations
- Courier payments and delivery bonuses
- Petrol, diesel and LPG expenses
- Platform commissions and fixed fees
- Driver net earnings
- Hourly and per-kilometer profitability
- TypeScript support
- No runtime dependencies
- Cash/card settlement reconciliation
- Electric vehicle energy and charging cost estimation
- Shift revenue targets and break-even planning
- Multi-platform shift summaries with separate receivables and payables
- Trip profitability including unpaid pickup distance and working time
- CSV earnings import with configurable column mapping and decimal formats
- Daily, weekly and monthly earnings reports with platform totals
- 114 automated tests

## Installation

Install RotaKit from npm:

```bash
npm install rotakit
```

Requires Node.js 20 or later. RotaKit is an ESM package.

## Quick Start

```typescript
import { calculateTaxiFare } from "rotakit";

const fare = calculateTaxiFare(
  {
    distanceKm: 5.4,
    waitingMinutes: 3
  },
  {
    baseFare: 800,
    ratePerKm: 300,
    waitingRatePerMinute: 70,
    freeWaitingMinutes: 1
  }
);

console.log(fare.total);
// 2560 minor units = PLN 25.60
```

## API

| Function | Description |
|---|---|
| calculateTaxiFare | Calculate taxi fares |
| calculateCourierPay | Calculate delivery earnings |
| calculateFuelCost | Estimate fuel expenses |
| calculateFuelMix | Calculate mixed-fuel expenses |
| calculateCommission | Calculate platform fees |
| calculateEarnings | Estimate net driver earnings |
| calculateSettlement | Reconcile cash and platform-collected revenue, deductions and payouts |
| calculateElectricCost | Estimate EV charging costs and losses |
| calculateRevenueTarget | Calculate conservative break-even and target gross revenue |
| calculateShiftSummary | Combine independent settlement statements and shared operating costs |
| calculateTripProfit | Estimate individual trip profitability, including unpaid kilometers |
| parseEarningsCsv | Import normalized or explicitly mapped CSV earnings entries |
| summarizeEarnings | Aggregate daily, weekly, monthly and per-platform earnings |

All input and result types are exported through the package entry point.

Monetary inputs use integer minor units, such as cents or grosz. Use one consistent currency per calculation. Currency conversion is not included.

## Settlement example (v0.2.0+)

Use one consistent currency in minor units. These are illustrative values, not any platform's official fee schedule.

```typescript
import { calculateSettlement } from "rotakit";

const s = calculateSettlement({
  cashCollected: 15000,
  platformCollected: 35000,
  commissionPolicy: {
    ratePercent: 25,
    taxOnCommissionPercent: 23
  },
  credits: 1000,
  partnerFees: 2100,
  deductions: [677],
  openingBalance: -500,
  payoutsReceived: 10000
});

console.log(s.grossRevenue); // 50000 = PLN 500.00
console.log(s.driverRevenueAfterDeductions); // 32848
console.log(s.expectedPayout); // 17348
console.log(s.remainingBalance); // 7348
```

- Cash collected by the driver counts toward gross revenue, but never adds to the amount the platform owes.
- Use pre-fee revenue; do not deduct fees again if your statement already reports net amounts.
- Choose either a `commissionPolicy` for estimation or `actualPlatformFees` from the statement, not both.
- `commissionableRevenue` defaults to gross revenue and cannot exceed it.
- Enter `credits`, `partnerFees`, and `deductions` only if they have not already been counted; partner fees paid independently belong in operating expenses instead.
- `openingBalance` is signed. Positive means the platform owes the driver; negative means the driver owes the platform.
- `expectedPayout` = platform-collected revenue + credits + opening balance − total deductions.
- `remainingBalance` = expected payout − payouts received + payments made to the platform.
- `driverRevenueAfterDeductions` excludes opening balances and actual transfers, and does not subtract vehicle operating expenses. It is not tax or profit accounting.

## Electric vehicle charging example (v0.2.0+)

```typescript
import { calculateElectricCost } from "rotakit";

const ev = calculateElectricCost({
  distanceKm: 200,
  kWhPer100Km: 18,
  pricePerKWh: 150,
  chargingEfficiencyPercent: 90,
  sessionFees: [350]
});

console.log(ev.batteryKWh); // 36 kWh
console.log(ev.gridKWh); // 40 kWh
console.log(ev.totalCost); // 6350 = PLN 63.50
```

Energy consumption is battery-side. Grid energy is battery energy divided by charging efficiency (0–100%, excluding zero). Use 100% if the input consumption already includes charging losses. Energy cost is rounded to the closest minor unit, then fixed fees are added.

## Calculation Policy

- Taxi fares support distance, waiting time, minimum fares, included distance, tariff multipliers and extras.
- Courier payments support distance, time, additional stops, minimum pay, bonuses and tips.
- Fuel costs are based on distance, consumption and price per liter.
- Commission calculations support percentage fees, tax on commission and fixed fees.
- Net earnings subtract operating expenses and platform fees from total revenue.
- Settlement statements distinguish the driver's direct receipts from platform-collected revenue and outstanding transfers.
- EV expense estimates account for energy lost during charging and optional fixed fees.
- Invalid numerical inputs throw a RangeError.
- Net earnings may be negative.

Calculations use JavaScript numerical arithmetic and component-level rounding. RotaKit is not a certified taximeter or accounting system. Example rates are illustrative and do not represent official platform tariffs.

## Revenue target (v0.3.0+)

```typescript
import { calculateRevenueTarget } from "rotakit";
const plan = calculateRevenueTarget({
  operatingCosts: [12000, 5000], // PLN 170 combined
  targetNet: 20000, // PLN 200 desired net
  effectiveFeeBasisPoints: 2500, // 25% combined fee
  hoursWorked: 10,
  distanceKm: 200
});
console.log(plan.breakEvenGross); // 22667 (PLN 226.67)
console.log(plan.requiredGross); // 49334 (PLN 493.34)
```

This conservative planning estimate assumes a flat effective fee below 100% and rounds required revenue upward. It does not model tiered commissions or individual transaction rounding. See the [calculation model](docs/calculation-model.md).

## Operational reports (v0.4.0+)

Calculate an overall shift across independent platform statements:

```typescript
import { calculateShiftSummary, calculateTripProfit } from "rotakit";

const shift = calculateShiftSummary({
  currency: "PLN",
  statements: [
    { id: "a-01", currency: "PLN", settlement: {
      cashCollected: 15000, platformCollected: 35000, actualPlatformFees: 15000
    } },
    { id: "b-01", currency: "PLN", settlement: {
      cashCollected: 10000, platformCollected: 10000,
      commissionPolicy: { ratePercent: 20 }
    } }
  ],
  operatingCosts: [7000],
  hoursWorked: 10,
  distanceKm: 200
});
console.log(shift.netEarnings); // 44000 = PLN 440.00
console.log(shift.receivable);  // 26000
console.log(shift.payable);     // 0

const trip = calculateTripProfit({
  grossRevenue: 5000,
  tips: 500,
  paidDistanceKm: 8,
  unpaidDistanceKm: 2,
  totalMinutes: 30,
  costPerKm: 80,
  commissionPolicy: { ratePercent: 25 },
  otherCosts: [200]
});
console.log(trip.netProfit); // 3250 = PLN 32.50
console.log(trip.netPerHour); // 6500 = PLN 65.00
```

Use a unique statement ID for each **non-overlapping** period record. Matching currency labels are required; there is no exchange-rate conversion. Duplicate IDs are rejected, but the caller must avoid overlapping data with different IDs. Shared operating costs must not repeat fees already withheld in the statements. Opening balances and actual payouts affect outstanding balances, not current-period net earnings. Trip costs apply to both paid and unpaid distance; rates and vehicle expenses are caller-supplied estimates. See [the calculation model](docs/calculation-model.md) for all assumptions and [the runnable example](examples/operations.mjs).

## Development

```bash
npm ci
npm run typecheck
npm test
npm run example
npm run example:settlement
npm run example:target
npm run example:operations
```

## Project Status

RotaKit is an early-stage open-source project inspired by practical taxi and courier workflows.

The API is experimental. No endorsement by or integration with any ride-hailing platform is claimed.

## Roadmap and contributing

See [ROADMAP.md](ROADMAP.md) for prioritized contribution tasks and acceptance criteria. Read the [calculation model](docs/calculation-model.md) for unit, rounding and settlement assumptions.

## Resources

- [GitHub Repository](https://github.com/onlyhkkz/RotaKit)
- [npm Package](https://www.npmjs.com/package/rotakit)
- [Interactive Demo](https://rotakit-mobility-toolkit.botanicalcord9.chatgpt.site)
- [Release History](https://github.com/onlyhkkz/RotaKit/releases)
- [Report an Issue](https://github.com/onlyhkkz/RotaKit/issues)

## Contributing

Contributions and feedback are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT License.


## Real-World Integration

RotaKit is now integrated into RotaDesk — Driver & Courier,
a driver-focused application developed by the same maintainer.

RotaDesk uses the published RotaKit v0.2.0 package for:

- Taxi fare estimation
- Net earnings calculations
- Earnings per hour and kilometer
- Offline calculation support
- Settlement reconciliation and EV charging calculators

The integration has been validated against 10,000
generated fare calculation scenarios.

RotaDesk is currently a private first-party application.
This integration represents a practical use case,
not independent third-party adoption.

## Earnings CSV import and reporting

Use a documented normalized CSV layout, or map the exact headers from your own report. RotaKit does not assume a universal Uber/Bolt export format; actual provider files must be mapped and verified. Only gross (before-fee) revenue and separately stated deductions are accepted; payout transfers are not revenue.

```typescript
import { parseEarningsCsv, summarizeEarnings } from "rotakit";

const records = parseEarningsCsv(
  "id,date,platform,currency,grossRevenue,tips,platformFees,operatingCosts\n" +
  "r1,2026-12-28,Uber,PLN,100.00,10,25,15\n" +
  "r2,2026-12-28,Bolt,PLN,200.00,0,50,20"
);
const report = summarizeEarnings(records, { currency: "PLN", period: "week" });
console.log(report.totals.netEarnings); // 20000 minor units = PLN 200.00
```

See the [CSV report guide](docs/earnings-reports.md) for mappings, currency precision, date grouping, and limitations; run `npm run example:reports` for a synthetic example.

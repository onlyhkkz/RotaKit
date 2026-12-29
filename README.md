# RotaKit

[![npm version](https://img.shields.io/npm/v/rotakit)](https://www.npmjs.com/package/rotakit)
[![CI](https://github.com/onlyhkkz/RotaKit/actions/workflows/ci.yml/badge.svg)](https://github.com/onlyhkkz/RotaKit/actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

A dependency-free TypeScript toolkit for mobility calculations.

RotaKit helps developers build taxi, courier and driver-focused applications with reusable fare, fuel, commission and earnings calculations.

## Live Demo

Try the interactive calculator directly in your browser:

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
- 24 automated tests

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

All input and result types are exported through the package entry point.

Monetary inputs use integer minor units, such as cents or grosz. Use one consistent currency per calculation. Currency conversion is not included.

## Calculation Policy

- Taxi fares support distance, waiting time, minimum fares, included distance, tariff multipliers and extras.
- Courier payments support distance, time, additional stops, minimum pay, bonuses and tips.
- Fuel costs are based on distance, consumption and price per liter.
- Commission calculations support percentage fees, tax on commission and fixed fees.
- Net earnings subtract operating expenses and platform fees from total revenue.
- Invalid numerical inputs throw a RangeError.
- Net earnings may be negative.

Calculations use JavaScript numerical arithmetic and component-level rounding. RotaKit is not a certified taximeter or accounting system. Example rates are illustrative and do not represent official platform tariffs.

## Development

```bash
npm ci
npm run typecheck
npm test
npm run example
```

## Project Status

RotaKit is an early-stage open-source project inspired by practical taxi and courier workflows.

The API is experimental. No endorsement by or integration with any ride-hailing platform is claimed.

## Roadmap

- Configurable regional tariff adapters
- Expanded testing and documentation
- Electric vehicle cost calculations
- Platform settlement reconciliation
- Integration with driver-focused applications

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

RotaDesk uses the published RotaKit v0.1.1 package for:

- Taxi fare estimation
- Net earnings calculations
- Earnings per hour and kilometer
- Offline calculation support

The integration has been validated against 10,000
generated fare calculation scenarios.

RotaDesk is currently a private first-party application.
This integration represents a practical use case,
not independent third-party adoption.

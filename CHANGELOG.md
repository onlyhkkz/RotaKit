# Changelog

## 0.5.0

- Add dependency-free CSV earnings import with configurable columns, delimiter and decimal precision.
- Add daily, Monday-start weekly, monthly and per-platform reports, inclusive date filtering, and duplicate/mixed-currency validation.
- Document normalized gross-revenue inputs, mapping limitations and synthetic fixtures.
- Expand automated coverage to 114 tests.

## 0.4.0

- Add `calculateShiftSummary` for independent statements in one currency, with duplicate-ID checks, shared expenses, and separate receivables/payables.
- Add `calculateTripProfit` for paid and unpaid kilometers, trip time, vehicle costs and actual or estimated platform fees.
- Add 25 automated tests (86 total), worked examples and calculation-model documentation.
- Existing calculation APIs remain unchanged.

## 0.3.0

- Added `calculateRevenueTarget` for break-even and conservative gross revenue targets.
- Added 16 automated tests, including 3,000 deterministic target checks (61 test cases total).
- Added a runnable planning example, calculation model and contribution roadmap.
- Added issue and PR templates and community conduct guidance.

## 0.2.0

- Added cash/card settlement reconciliation with actual or estimated commission, deductions, carry-over balances and received transfers.
- Added electric vehicle charging cost estimates, charging efficiency and session fees.
- Added 21 automated tests (45 total), a runnable example and API documentation.
- Preserved existing calculation APIs.

## 0.1.1

- Added an interactive public playground.
- Updated npm installation instructions.
- Added repository, homepage and issue tracker metadata.
- Configured a trusted npm publishing workflow.
- Improved project documentation.

## 0.1.0

- Initial public release.
- Taxi fare and courier pay calculators.
- Fuel and mixed-fuel expense calculations.
- Commission and net earnings calculations.
- TypeScript declarations and ESM exports.
- 24 automated tests.
- MIT license.

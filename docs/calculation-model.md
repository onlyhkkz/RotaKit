# Calculation model

RotaKit is a pure calculation library: callers supply pricing and operating data. It does not retrieve location, official rates, account balances or live tariffs.

## Units

Use safe non-negative integers for money in the currency's minor unit. Signed balances and net results can be negative. Distances use kilometers, durations use minutes or hours as named, and energy uses kWh. Use one currency throughout a calculation. The examples use PLN grosz (100 = 1 PLN).

## Revenue and settlement

- Gross revenue is before deductions. Include both cash and platform-collected fares exactly once.
- Actual platform fees include applicable fee tax; do not combine actual fees with an estimated commission policy.
- Opening balances and actual payouts change settlement balances, not current-period earnings.
- Costs paid separately should not be deducted from the platform statement again.

## Planning targets (v0.3.0)

`calculateRevenueTarget` estimates a conservative gross revenue target from operating costs, desired net and a flat effective fee expressed in basis points. 1 basis point = 0.01%; 25% = 2500. Rates must be below 100%. The gross target rounds upward, using exact integer arithmetic; the estimated fee rounds half-up. Any difference of a minor unit due to conservative rounding is intentional. The model excludes tiered fees and transaction-level rounding. Include fixed fees, vehicle hire, fuel and other costs exactly once; include income tax only if modeled as an expense. Divide by planned working hours or total distance (including unpaid travel) for optional productivity targets.

## Limitations

There is no certified taximeter, accounting compliance, live platform connection or automatic tax filing. The API is experimental until 1.0.


## Multi-platform shift summaries (v0.4.0)

`calculateShiftSummary` evaluates each entry with `calculateSettlement`. Currency labels must be three uppercase letters and exactly match the report currency; the function does not validate currency registry membership or convert money. Keep all entries in the same reporting period with no overlapping values. Stable, non-empty statement IDs must be unique within the input. Different IDs do not prove the underlying statements are distinct.

- Gross revenue, cash, platform revenue, credits and deductions are summed across statements.
- Period earnings = sum of each statement's revenue after deductions − separately paid shared operating costs.
- Opening balances and actual payout/payment transfers are excluded from period earnings.
- Receivable = sum of positive outstanding balances. Payable = sum of absolute negative balances. Net outstanding = receivable − payable. Opposing balances are **not** automatically settled between platforms.
- Hours and kilometers describe the whole shift, including unpaid distances and overlapping online times counted once. Rates are unrounded; missing or zero denominators return null.
- Expenses already withheld by a platform must not be added again as separately paid costs. No automatic deduplication or tax accounting is performed.

## Individual trip profitability (v0.4.0)

`calculateTripProfit` uses gross payment (before fees) plus separately provided tips and bonuses. Vehicle cost = round((paid km + unpaid km) × cost per km in minor units). Supply fuel, maintenance and other per-km costs in that estimate if applicable, and exclude those costs from the separately supplied trip expenses.

- Use either an actual platform fee or estimated commission policy, not both. The fee basis defaults to gross revenue and may be explicitly changed up to total revenue.
- Net profit = total revenue − (vehicle cost + platform fees + other costs). Negative net profit is valid.
- Net/hour uses all minutes committed to the trip, including pickup and waiting. Net/km uses all paid and unpaid distance.
- Paid-distance percent is paid distance / total distance × 100. Net margin percent is net profit / revenue × 100. Zero denominators yield null.
- All money inputs are non-negative safe integers; signed results can be negative and are checked for overflow. Non-finite distances/time/rates are rejected.
- This is a configurable estimate, not guaranteed earnings or an official platform calculation. No external API or personal data is required.

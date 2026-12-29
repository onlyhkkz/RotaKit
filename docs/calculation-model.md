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

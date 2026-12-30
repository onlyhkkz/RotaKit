# Earnings CSV import and reports

RotaKit v0.5 introduces two pure functions: `parseEarningsCsv` and `summarizeEarnings`. They run locally without network access or runtime dependencies.

## Normalized CSV

Use the following header (order is not significant). The required fields are `id`, `date`, and `grossRevenue`; platform and currency must either appear as columns or be specified as defaults. Optional monetary columns not mapped are zero; an empty mapped amount is rejected rather than silently treated as zero.

| Field | Meaning |
|---|---|
| id | Stable unique identifier within the platform, for a non-overlapping earning entry |
| date | Local accounting date, already normalized to YYYY-MM-DD |
| platform | Caller-defined source label, e.g. Uber or Bolt |
| currency | Three uppercase letters, e.g. PLN (no conversion) |
| grossRevenue | Pre-deduction revenue excluding separate tips and bonuses |
| tips, bonuses | Additional earnings not already included in grossRevenue |
| platformFees | Actual deductions, including any applicable commission tax |
| operatingCosts | Separately paid period costs allocated exactly once |

Input monetary values are decimal **major** units, output monetary values are integer **minor** units. Default scale is 2. A decimal separator, delimiter and scale can be specified explicitly. Thousands separators, excessive decimal precision and negative input values are rejected. Net earnings may be negative. No tax, foreign-exchange conversion, fee estimation, refund accounting, or payout reconciliation is inferred by these APIs.

```csv
id,date,platform,currency,grossRevenue,tips,bonuses,platformFees,operatingCosts
a1,2026-12-27,Uber,PLN,100.00,10,0,25,15
b1,2026-12-28,Bolt,PLN,200,0,5,50,20
a2,2027-01-01,Uber,PLN,20,0,0,5,30
```

These rows are **synthetic**, not real provider exports. Use consistent platform labels and currency precision across all imports. Import a trip or another non-overlapping accounting entry, never both a trip and a report total that includes it.

## Map exact headers

Example of a hypothetical CSV layout (not a verified provider export):

```csv
Reference;Day;Gross;Fees
sample-1;2026-12-30;12,34;2,10
```

```typescript
const records = parseEarningsCsv(csvText, {
  delimiter: ";",
  decimalSeparator: ",",
  defaultPlatform: "Example platform",
  defaultCurrency: "PLN",
  columns: {
    id: "Reference",
    date: "Day",
    grossRevenue: "Gross",
    platformFees: "Fees"
  }
});
```

Map exact trimmed, case-sensitive headers. Confirm their meaning before importing. Convert timestamps to the correct accounting date before parsing. CSV supports quoted fields, escaped double quotes, embedded line breaks, BOM, and CRLF. Unknown columns are ignored; quoted values are never executed. Files over 5 million characters are rejected. A malformed record throws a RangeError and the import is atomic (no partial results). Duplicate platform/ID pairs and malformed amounts are rejected.

## Report

```typescript
const report = summarizeEarnings(records, {
  currency: "PLN",
  period: "week",
  from: "2026-12-01",
  to: "2026-12-31"
});
```

Periods are day, week (Monday start, UTC date-only arithmetic), or month. Filters are inclusive. Output contains totals, chronological period totals and platform totals; empty dates are omitted, and an empty selection returns zero totals. Platform names are sorted case-sensitively. A mixed-currency input or duplicate platform/ID pair is rejected even if out of the selected date range. No refund representation, carry-forward balance, or payouts are included. Keep settlement reconciliation separate with `calculateSettlement`. Monetary aggregates outside the safe integer range are rejected.

Report formula: net earnings = gross revenue + tips + bonuses – platform fees – operating costs. This is a caller-defined accounting estimate, not tax advice. Do not send passenger names, addresses, identifiers, private account data or payment details with issue reports; use synthetic or fully anonymized fixtures.

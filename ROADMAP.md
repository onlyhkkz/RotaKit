# RotaKit roadmap

RotaKit is an early-stage, independent MIT-licensed toolkit. This roadmap is a set of proposed priorities, not a promise of delivery dates or adoption.

## Available

- Configurable taxi, courier, fuel, commission and earnings calculations.
- Cash and platform settlement reconciliation and EV energy costs.
- Revenue-target and break-even planning (v0.3.0).
- Multi-platform shift summaries and individual trip profitability (v0.4.0).
- Configurable CSV earnings import and period/platform summaries (v0.5.0).
- Dependency-free ESM/TypeScript API, tests, npm and an interactive playground.

## Next contributions

| Priority | Task | Acceptance criteria |
|---|---|---|
| Good first issue | Fuel mix documentation | Explain distance vs. consumption allocation with an illustrative LPG/petrol example and a verified expected total. |
| Good first issue | API error documentation | Add a table of invalid inputs, expected RangeErrors and examples; verify examples in tests. |
| Help wanted | Real-world statement fixtures | Provide anonymized or synthetic cash/card scenarios, document gross vs. net, and add independent golden expected results. |
| Help wanted | Browser integration | Add a minimal ESM example running without a framework and document how to bundle it. |
| Help wanted | Multi-platform input adapters | Add anonymized statement fixtures and prove that adapters preserve gross revenue, IDs and deductions without double counting. |
| Design discussion | Regional tariff adapters | Propose opt-in adapters with dated primary tariff sources; no hardcoded universal platform rates. |

## Planned development sequence

- v0.6: Driver dashboard, local history and charts.
- v0.7: Account and storage design, with privacy and data-export controls.
- v0.8: Opt-in live driver/courier map; only consenting users of the application, not private competitor GPS feeds.
- v0.9: Authorized fleet tools and privacy-preserving aggregate density.
- v1.0: Stable APIs, documentation, and release review.

These versions are tentative targets, not commitments.

## Longer term

- Document tax and rounding assumptions explicitly.
- Evaluate tiered EV tariffs and time-based charging fees with real use cases.
- Improve interoperability with other openly maintained mobility tools.

Start a focused [issue](https://github.com/onlyhkkz/RotaKit/issues/new/choose) before major API changes. Please do not share real passenger data, private statements, tokens or credentials.

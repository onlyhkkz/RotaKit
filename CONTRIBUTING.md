# Contributing to RotaKit

Contributions are welcome. Open an issue describing the actual mobility workflow or calculation problem first for major API changes.

1. Fork and clone the repository.
2. Run `npm ci`.
3. Make the smallest focused change in a branch.
4. Add a test with explicit, independently calculated expected results.
5. Run `npm run typecheck` and `npm test`.
6. Open a pull request describing the change, rationale and verification.

Keep the core dependency-free, deterministic and independent of specific providers or currencies. Never include passenger names, addresses, account credentials or private trip data in examples. For tariff proposals, provide dated public sources and do not assume one tariff applies to every operator.

By contributing, you agree that your submission is licensed under the repository's MIT license.

## Finding a contribution

See [ROADMAP.md](ROADMAP.md) for scoped tasks and acceptance criteria. Follow the [community conduct guidelines](CODE_OF_CONDUCT.md). Report calculation errors with a minimal synthetic example and independently calculated expected result.

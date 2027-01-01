# Driver app development update — V22

RotaKit is the open-source calculation library; the related RotaDesk driver application is a private first-party pilot. Application build numbers are independent of npm package versions.

## Route-aware community reports

- Filter active reports by category or by proximity to the planned route.
- Estimate report proximity by projecting approximate report coordinates onto the route polyline, with a 115 m corridor.
- During real navigation, surface upcoming reports within 500 m along the route. Expired and off-route reports are excluded.
- Display a clear empty state when no reports are available; distinguish community confirmations from unconfirmed reports.

## Verification and limitations

Automated driver-core, community, worker-build and driver-network checks passed for the application build. Browser preview verified the empty state and filters. On-device road testing remains pending. Community reports are approximate, not verified lane-level incidents or an official live traffic feed. No commercial traffic provider has been activated. No independent adoption or user statistics are claimed.

The application-only update does not change the calculation library API; no npm release is required for this milestone.

## Next steps

Validate route alerts with consenting pilot drivers, improve handling of duplicate or stale reports, and evaluate licensed traffic data options before enabling any external feed.

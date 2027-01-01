# Driver app development update — V23

The private first-party driver application now compares route alternatives using estimated arrival time, distance, and nearby community reports. The open-source RotaKit calculation library API is unchanged.

## Route comparison

- Show a calculated arrival clock time beside each existing route alternative, including a date on midnight rollover. The duration is a routing-service estimate, not live traffic.
- Load approximate community reports near the midpoint of the selected route on explicit request. Show a separate report count and closure-report count per alternative.
- Distinguish incomplete loaded-area coverage from a route contained within the queried area. Suppress alternative suggestions when coverage is incomplete or the 150-report response cap is reached.
- If a selected route has a nearby closure report and another comparable route has no such report, suggest reviewing the alternative, never switch automatically. A zero report count is not evidence that a road is open.
- Do not infer congestion speeds, delays or lane closures from community markers, or modify the ETA using unverified reports.

## Verification

Automated driver-core, ETA, community, driver-network and other regression tests passed; the worker built successfully. The private application deployment succeeded. The browser preview opened, but its external address search was unavailable, so end-to-end route card verification and on-device road testing remain pending.

## Traffic provider evaluation

Commercial traffic-aware routing requires authorized provider access and usage limits. Mapbox documents token-based API access and a driving-traffic profile; no token, paid service, or live traffic feed has been activated here. See [Mapbox API guides](https://docs.mapbox.com/api/guides/) and [Directions](https://docs.mapbox.com/api/navigation/directions/).

No adoption statistics are claimed. No npm version bump is needed for this application-only update.

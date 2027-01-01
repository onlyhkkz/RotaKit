# Driver app V24 — traffic preview

V24 adds an optional traffic-aware route preview to the private RotaKit driver app. The existing navigation remains independent of the preview.

- Mapbox Directions driving-traffic integration is disabled by default; an approved server-side token and explicit enablement are required. No provider account or paid service has been activated.
- The user must explicitly request a preview before two route coordinates are sent to the provider. The application does not persist these coordinates as traffic history.
- The server enforces a global rolling limit of 20 requests per 24 hours and a 15-second interval. The token is never exposed to the client.
- Congestion colors are shown only for validated, aligned annotations; unavailable coverage is indicated as unknown. Duration differences are displayed only when a typical duration is provided. Previews expire after two minutes.
- The traffic-aware geometry is separate from the active navigation route. It does not silently replace navigation.

## Verification

All existing automated test suites, new mocked-provider traffic tests and the application build passed. V24 was deployed to the existing private site. Actual provider connectivity, live coverage and on-road iPhone testing remain pending. No live traffic or adoption metrics are claimed.

This is an app-only update; the public TypeScript npm package API and version are unchanged.

Provider reference: https://docs.mapbox.com/api/navigation/directions/

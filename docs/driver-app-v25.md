# Driver app V25 — navigation presentation

V25 refines the private driver app navigation cockpit without changing the open-source calculation library API.

- Visual-only position filtering reduces small stationary GPS movements and follows the measured route geometry. It uses no predicted locations and resets after recovery, route changes, or transitions between snapped and unsnapped positions. Fare measurement and route matching continue to use their existing inputs.
- The camera zooms closer during the final 65 metres of a maneuver; stationary heading is held to reduce rotation jitter. Reduced-motion mode skips visual filtering and animation.
- A dedicated next-maneuver marker highlights supplied turn coordinates and verified outgoing bearings on both map engines, within 450 metres. Missing bearing data does not generate an invented arrow.
- The driver anchor accounts for the maneuver panel and bottom dock. Portrait and landscape layouts have larger maneuver icons, compact controls, and safe-area-aware spacing.
- Updated asset versions and offline shell cache support the new release.

## Verification

The application build and all 13 automated test files passed, including new checks for visual jitter, geometry adherence, duplicate GPS fixes, recovery, maneuver markers, and viewport anchors. The private site deployment succeeded. No real-device or on-road iPhone validation has been completed yet.

The npm library is unchanged. The optional traffic provider from V24 remains disabled until configured with approval.

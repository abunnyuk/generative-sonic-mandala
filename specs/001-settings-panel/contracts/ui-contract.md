# UI Contract: Settings Panel

## Entry point
- `<button id="settingsBtn" aria-haspopup="dialog" aria-expanded="false|true" aria-controls="settingsPanel">Settings</button>`. It is the only control in the HUD header.

## Panel
- `<aside id="settingsPanel" role="dialog" aria-modal="false" aria-labelledby="settingsTitle" hidden|inert when closed>`
- It contains a close button (`aria-label="Close settings"`), sections as `<section aria-labelledby>`, inline `#audioStatus` (`aria-live="polite"`) in the Audio section, and controls with visible `<label>`s.

## Behaviour
| Event | Result |
|---|---|
| Activate Settings button (click/tap/Enter/Space/D-pad centre) | Panel opens, focus moves to the first setting control (`#genreSelect`), HUD timeout becomes 30 s |
| Close button / outside tap / Escape / Back | Panel closes, focus returns to `#settingsBtn`, HUD stays visible, timeout 4 s. Outside canvas taps dismiss the panel without emitting a canvas impulse, and that same Back press does not hide the HUD |
| Any pointer/key/D-pad input while open | Restarts the 30 s timer |
| 30 s idle while open | Panel closes and the HUD hides |
| Media keys / M, S, T shortcuts | Work as before while open or closed (when the HUD is visible, except media keys which always work) |
| Input while the panel is closed | Cannot change any hidden setting (`inert`) |

## Layout
- Desktop/TV: right drawer (compact 2-column section grid on desktop/TV so every setting is `<= 6` D-pad presses from `#genreSelect`), within safe/overscan margins, no backdrop or dimming.
- Portrait width ≤ 600 px: single-column bottom sheet, scrollable.

## About / Device content
- Version: `v{APP_VERSION}` or `v{APP_VERSION}-dev`.
- Repo link: web → `<a href rel="noopener">`; Android/TV → URL text plus `<img src="assets/repo-qr.svg" alt="QR code for the project repository">`.
- Device: profile name, detection method, manufacturer/model if present. Otherwise "No specific hardware profile detected. Using the standard profile." Forced profiles are labelled `"URL override (forced)"`.

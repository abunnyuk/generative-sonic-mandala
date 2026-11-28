# Research: Settings Panel

All Technical Context unknowns are resolved below.

## R1. Panel semantics and focus management
- **Decision**: A non-modal `<aside role="dialog" aria-modal="false" aria-labelledby>` drawer. While open, `#hudHeader` is `inert` and outside canvas pointer taps dismiss the panel without triggering impulses, while `M`, `S`, `T`, and media keys remain active per `FR-005` and `ui-contract.md`. Focus moves to the first setting control (`#genreSelect`), and returns to `#settingsBtn` on close.
- **Rationale**: The visualiser must stay visible and live (FR-002a), so a true modal with a backdrop is wrong. `inert` on the other regions still satisfies FR-003.
- **Alternatives**: native `<dialog>.showModal()` (forces a backdrop and top layer, which conflicts with no-dimming). `popover` (light-dismiss does not match the Back/timeout rules).

## R2. HudCtrl integration
- **Decision**: Extend `HudCtrl` with `panelOpen` state. `_restartTimer` uses 30 000 ms while open, 4 000 ms otherwise. `handleBack()` closes the panel first and does not hide the HUD. The `.hud` container list includes the panel. `_focusables()` scopes to the panel while it is open, so D-pad spatial navigation stays inside it. On timeout, close the panel and then hide.
- **Rationale**: Reuses the tested key classification and spatial-nav code rather than duplicating it.
- **Alternatives**: a separate key handler in `settings.js` (risk of double handling and divergent TV behaviour).

## R3. D-pad reachability (SC-004: at most 6 presses)
- **Decision**: On desktop and TV, arrange the drawer into a compact 2-column section grid (`Visuals` + `Motion` in column 1; `Audio`, `Appearance`, `Actions`, `Device`, `About` in column 2) and move initial focus on open to `#genreSelect` (with `#settingsCloseBtn` 1 `UP` press above it). Segmented/choice controls (`#themeGroup`) act as one roving-tabindex focus stop with Left/Right moving between options, while `HudCtrl._onKeyDown` exempts `[role="radiogroup"]` from spatial `LEFT`/`RIGHT` interception. Sliders stay in column 1 where native `LEFT`/`RIGHT` adjusts values without blocking horizontal navigation from `#genreSelect` (`RIGHT` → `#audioBtn`) into column 2.
- **Rationale**: A single column of 8+ rows would exceed 6 presses from the first control; the 2-column layout places every control and the web repo link within 5 presses (`#genreSelect` → `DOWN`×4 reaches `#shockwavesToggle`; `RIGHT` → `DOWN`×4 reaches `#repoLink`). Section headers are not focusable. About/Device content is non-interactive except the repo link on web.
- **Alternatives**: group the controls into tabs (adds a navigation level, which is worse for D-pad). Single-column compact spacing alone (cannot reduce `HudCtrl._move` stops below row count).

## R4. Control types
- Boolean (Auto Pulse stays a 0–10 range per existing behaviour, Shockwaves toggle): `role="switch"` button or a styled checkbox.
- Range (Harmonic Steps, Turbulence, Auto Pulse): existing `.lumi-slider` with a visible value.
- Choice (Theme: System/Dark/Light, Genre): a segmented radio group for Theme, and a select for Genre (8 options).
- Actions (Play/Pause, Mic, Export PNG): buttons.

## R5. Version constant and Release Please
- **Decision**: `src/js/version.js` defines `window.APP_VERSION = "1.0.3"; // x-release-please-version` and `window.BUILD_CHANNEL = "dev"`. `.release-please-config.json` gets `"extra-files": ["src/js/version.js"]` (generic updater). The release workflow, which already derives a version and builds the APK from the tagged checkout, runs `sed` to set `BUILD_CHANNEL="release"` before packaging. UI shows `APP_VERSION` for release builds and `APP_VERSION-dev` for `dev`.
- **Rationale**: The source tree between releases would otherwise show a stale plain version. Web builds from `main` are unreleased, so the `-dev` suffix is accurate. Release Please cannot toggle a dev flag itself.
- **Alternatives**: runtime fetch of `version.txt` (extra request; fails from `file://` and in the WebView asset loader). Gradle-injected `BuildConfig` bridge (rejected by spec: no native bridge dependency). Compute "next" version (not knowable in the client).
- **Open point**: confirm the release workflow's checkout is the exact tagged commit before the `sed`; verify in CI.

## R6. QR code
- **Decision**: Generate a QR SVG once (e.g. `qrencode -t SVG -m 2 https://github.com/abunnyuk/generative-sonic-mandala`) and commit `src/assets/repo-qr.svg`. Render only when running in Android (`window.DeviceProfile` present); render a normal `<a target="_blank" rel="noopener">` otherwise. Dark and light themes both use a white-background QR with a dark foreground for scanability, shown only while the panel is open (covered by the 30 s timeout).
- **Rationale**: No runtime library (Constitution I), and no new native intent.
- **Alternatives**: runtime JS QR encoder (a new dependency/code), an external QR image URL (needs network, privacy).

## R7. Device info
- **Decision**: Expose `HardwareProfile.current` fields already present (`id`, `name`, `source`, `manufacturer`, `model`). Map `source`: `native-bridge` → "Android app", `ua-heuristic` → "Browser user agent", forced (needs marking: add `source: "url-override"` in `_resolve`) → "URL override (forced)", `default` → "No specific profile detected, standard profile in use".
- **Note**: The current URL-override branch does not set `source`, so it is a small required change in `app.js`.

## R8. Persistence validation
- **Decision**: Keys `mandala_genre`, `mandala_complexity`, `mandala_resonance`. A pure `loadSetting(key, validator, default)` wrapper in try/catch. Genre is validated against the known band ids plus `all`. Complexity is an integer in 4–24, turbulence an integer in 10–100. Invalid values fall back to defaults. Existing keys are migrated to the same helper without changing their format.

## R9. Presentation and layout
- **Decision**: CSS container: `position: fixed; right: max(var(--overscan), env(safe-area-inset-right)); top; bottom; width: clamp(380px, 34vw, 520px)`. A `@media (max-width: 600px) and (orientation: portrait)` rule makes it a single-column bottom sheet (`max-height: 70dvh`, scrollable). It uses `transform` transitions, disabled under `prefers-reduced-motion`. On TV, larger base font sizes use the existing profile/TV class. The background is opaque panel colour (true black in dark) with no backdrop.
- **Alternatives**: a full-screen overlay (hides the visualiser, rejected by the spec).

## R10. Keyboard shortcuts
- Existing M, S, T and media keys keep working, gated on HUD visibility (spec assumption). Play/Pause button label state is kept in sync by `togglePlay`, which must update the new button instead of the removed header button.

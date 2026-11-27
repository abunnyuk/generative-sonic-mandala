# Implementation Plan: Settings Panel

**Branch**: `001-settings-panel` (git branch: `feat/settings-panel`) | **Date**: 2026-11-27 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/001-settings-panel/spec.md`

## Summary

Replace the always-visible header buttons and Control Deck with a single "Settings" HUD button that opens a right-side drawer (bottom sheet on narrow portrait phones). The panel hosts all existing controls in labelled sections (Visuals, Motion, Audio, Appearance, Actions), plus About (version, repository link / QR on Android) and Device (detected hardware profile) sections. Implementation is vanilla JS/CSS inside `src/`, extending the existing `HudCtrl` (focus lifecycle, 30 s timeout while open, Back closes the panel first). The version comes from a Release Please-bumped constant in `src/`. Genre, Harmonic Steps and Turbulence gain validated persistence.

## Technical Context

**Language/Version**: Vanilla ES2020+ JavaScript, HTML5, CSS Custom Properties (no transpilation); Kotlin WebView wrapper (unchanged)

**Primary Dependencies**: None at runtime (Constitution I). Dev-time only: a one-off QR generator to produce a static SVG

**Storage**: `localStorage` keys `mandala_*` (existing: theme, auto_pulse, shockwaves; new: genre, complexity, resonance)

**Testing**: Manual dual-target verification (`python3 -m http.server --directory src`, debug APK). Quickstart scenarios plus a console-only pure-function check for storage validation

**Target Platform**: Desktop/mobile browsers, Android WebView, Android TV / Google TV (D-pad, 4K OLED)

**Project Type**: Static web app with a native Android wrapper

**Performance Goals**: No frame-rate impact opening or closing the panel (SC-007). Zero GC or DOM mutation in animation ticks

**Constraints**: OLED true-black, no persistent overlays (30 s panel timeout), overscan-safe margins, no new native bridge methods or intents, no full-screen dimming

**Scale/Scope**: ~1 new HTML region, ~1 CSS section, a new `settings.js`, a `version.js`, one QR asset, edits to `app.js` `HudCtrl` and release config

## Constitution Check

| Principle | Status | Notes |
|---|---|---|
| I. Zero-dependency vanilla core | PASS | Static QR SVG is a pre-generated asset; `version.js` is a plain script |
| II. OLED true-black / burn-in | PASS | Panel uses `--panel-bg` (true black in dark theme), transparent-free of dimming backdrop; 30 s hard timeout closes it |
| III. Delta-time, zero-GC loop | PASS | Panel work is event-driven; no changes in the render tick; panel open/close uses `transform`/`opacity` transitions only |
| IV. Multi-modal input / HUD | PASS (amended behaviour) | Auto-hide stays 4 s when closed; panel open extends to 30 s per spec. Panel focus trap + `inert` on rest of HUD |
| V. Commit hygiene | PASS | Branch is `feat/…`; commits use `feat(hud): …`, `ci(…)`, `docs(…)` |
| Accessibility & theming | PASS | `role="dialog"`, labelled sections, reduced-motion respected |
| Audio resilience | PASS | Mic failure state rendered within panel |
| Dual-target verification | REQUIRED | Web + debug APK (Android WebView renders QR; no wrapper code change expected, but APK check is still required for the QR/bridge display) |

**Post-design re-check**: PASS. The only deviation is FR-010's longer timeout while the panel is open. This is spec-approved and bounded, so no Complexity Tracking entry is needed.

## Project Structure

### Documentation (this feature)

```text
specs/001-settings-panel/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── ui-contract.md
│   └── storage-and-version.md
└── tasks.md            # created by /speckit-tasks
```

### Source Code (repository root)

```text
src/
├── index.html          # remove header actions + control deck; add Settings button + panel markup
├── css/style.css       # drawer / bottom-sheet styles, section/row/toggle/segmented styles
└── js/
    ├── version.js      # APP_VERSION (Release Please extra-file) + BUILD_CHANNEL
    ├── settings.js     # SettingsCtrl: open/close, sections, persistence, About/Device rendering
    └── app.js          # HudCtrl integration (panel-aware timer/back/focus), HardwareProfile exposure
src/assets/
└── repo-qr.svg         # pre-generated QR for the repository URL

.release-please-config.json   # add extra-files entry for src/js/version.js
.github/workflows/release.yml # set BUILD_CHANNEL="release" before APK build
docs/                          # README/ANDROID docs updates
```

**Structure Decision**: Single static web project under `src/` plus release config. No tests directory exists, so verification is manual per `quickstart.md`. `android/` is untouched because the existing `DeviceProfile` bridge already exposes manufacturer and model.

## Complexity Tracking

No unjustified violations.

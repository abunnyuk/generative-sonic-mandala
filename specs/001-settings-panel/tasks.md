---

description: "Task list for implementing the consolidated Settings Panel"
---

# Tasks: Settings Panel

**Input**: Design documents from `/specs/001-settings-panel/`

**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/ui-contract.md`, `contracts/storage-and-version.md`, `quickstart.md`

**Tests**: No automated test suite exists in this repository (`src/` is zero-dependency vanilla JS/CSS). Verification uses the manual dual-target scenarios in `specs/001-settings-panel/quickstart.md` plus a browser console storage-validation check.

**Organization**: Tasks are grouped by user story so each story can be implemented and validated independently.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: Which user story this task belongs to (`[US1]`, `[US2]`, `[US3]`)
- Every task names exact file paths and quotes schema/validation constraints from `data-model.md` and `contracts/`.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Create the version constant, static QR asset, and release automation hooks before UI work begins.

- [X] T001 Create `src/js/version.js` defining `window.APP_VERSION = "1.0.3"; // x-release-please-version` and `window.BUILD_CHANNEL = "dev";` (`BUILD_CHANNEL` enum: `"dev" | "release"`, semver string matching `version.txt`) per `contracts/storage-and-version.md`
- [X] T002 [P] Generate and commit static QR SVG asset `src/assets/repo-qr.svg` encoding `https://github.com/abunnyuk/generative-sonic-mandala` with a white background and dark foreground for scanability (zero runtime dependencies)
- [X] T003 [P] Add `"extra-files": ["src/js/version.js"]` under `packages["."]` in `.release-please-config.json` so Release Please bumps `APP_VERSION` on release
- [X] T004 [P] Update `.github/workflows/release.yml` in the `publish-release-apk` job (after checking out the tagged commit and before `./gradlew --no-daemon assembleRelease`) to rewrite `window.BUILD_CHANNEL = "dev"` to `window.BUILD_CHANNEL = "release"` in `src/js/version.js` and verify `grep -q 'BUILD_CHANNEL = "release"' src/js/version.js` so CI fails fast if the substitution misses

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Establish the HTML shell, base theme/panel tokens, `SettingsCtrl` skeleton, and clean `app.js` hooks so all user stories build on a working, error-free baseline.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [X] T005 Update `src/index.html` to load `js/version.js` and `js/settings.js` (with `defer`) before `js/app.js`, wrap the pre-paint `<head>` `localStorage.getItem("mandala_theme")` lookup in `try/catch` and validate against `"system" | "dark" | "light"` (fallback `"dark"`), replace `.widget-header-actions` buttons with `<button id="settingsBtn" type="button" class="hdr-btn" aria-haspopup="dialog" aria-expanded="false" aria-controls="settingsPanel">Settings</button>`, remove `#controlDeck`, and add the closed-by-default `<aside id="settingsPanel" class="settings-panel hud" role="dialog" aria-modal="false" aria-labelledby="settingsTitle" hidden inert>` shell containing `#settingsTitle` and `#settingsCloseBtn` (`aria-label="Close settings"`)
- [X] T006 [P] Update `src/css/style.css` to remove obsolete `.control-deck*` rules and define `--panel-bg` (`#000000` in dark theme for OLED true-black compliance, `#ffffff` in light theme) alongside base `.settings-panel` variables with no full-screen dimming or opaque backdrop
- [X] T007 [P] Create `src/js/settings.js` exposing `window.SettingsCtrl` with lifecycle skeleton (`init`, `open`, `close`, `isOpen`) and pure storage helpers `loadSetting(key, validator, defaultValue)` and `saveSetting(key, value)` wrapped in `try/catch` so storage failures fall back to defaults silently
- [X] T008 Remove obsolete `#controlDeck`, `#deckHeader`, and old header button assumptions in `src/js/app.js` (`InteractionCtrl.init`, `HudCtrl.init`, `HudCtrl._focusables`), guard `InteractionCtrl` canvas pointer handlers (`pointerdown`/`pointerup`) so gestures starting while `SettingsCtrl.isOpen()` is `true` do not emit canvas impulses, and set `#settingsBtn` as `HudCtrl`'s primary closed-state focus target so the app boots with zero console errors

**Checkpoint**: Foundation ready — user story implementation can now begin.

---

## Phase 3: User Story 1 - Open and close a consolidated Settings panel (Priority: P1) 🎯 MVP

**Goal**: Provide a closed-by-default Settings entry point in the HUD header that opens a live right-side drawer (bottom sheet on narrow portrait phones) with proper focus isolation, Back/Escape precedence, and 30 s/4 s inactivity timers.

**Independent Test**: Launch the app, confirm only `#settingsBtn` is visible and `#settingsPanel` is closed (`hidden` + `inert`), open the panel via mouse, keyboard (`Enter`/`Space`), and TV D-pad centre, then close via `#settingsCloseBtn`, outside tap, `Escape`/Back (confirming HUD stays visible), and 30 s idle timeout.

### Implementation for User Story 1

- [X] T009 [P] [US1] Style `.settings-panel` responsive presentation in `src/css/style.css`: desktop/TV right-side drawer (`position: fixed; right: max(5vw, env(safe-area-inset-right, 0px)); top: max(4vh, env(safe-area-inset-top, 0px)); bottom: max(4vh, env(safe-area-inset-bottom, 0px)); width: clamp(380px, 34vw, 520px); background: var(--panel-bg)`), portrait single-column bottom sheet under `@media (max-width: 600px) and (orientation: portrait)` (`max-height: 70dvh`, `overflow-y: auto`), `.is-open` state driving `transform`/`opacity` open/close transitions (overriding `.hud` transition rules so `[hidden]` does not clip animations, and disabling transitions under `@media (prefers-reduced-motion: reduce)`), and 3 px high-contrast `:focus-visible` outlines for TV readability
- [X] T010 [US1] Implement `SettingsCtrl.open()` and `SettingsCtrl.close()` in `src/js/settings.js`: enforce panel state (`closed` -> `open` via `#settingsBtn`; `open` -> `closed` via `#settingsCloseBtn`, Escape/Back, outside tap, or 30 s timeout; never persisted), remove `hidden` and `inert` then add `.is-open` on the next animation frame when opening, remove `.is-open` and set `inert = true` immediately when closing while deferring `hidden = true` to `transitionend` (or immediately when `prefers-reduced-motion: reduce` matches), update `#settingsBtn` `aria-expanded` (`"true"`/`"false"`), move focus to `#genreSelect` (falling back to `#settingsCloseBtn`) on open, return focus to `#settingsBtn` on close, and handle outside `pointerdown` taps (outside `#settingsPanel` and `#settingsBtn`) before `HudCtrl` restarts its timer so the closed 4 s timeout applies
- [X] T011 [US1] Extend `HudCtrl` in `src/js/app.js` for panel-aware lifecycle: track `panelOpen` state; update `_setFocusable(on)` so `#hudHeader` is `inert` + `aria-hidden="true"` when `panelOpen || !on`, `#settingsPanel` is `inert` + `aria-hidden="true"` when `!panelOpen || !on`, and `[role="radiogroup"] [role="radio"]` preserves its roving `tabindex` (`"0"` / `"-1"`) instead of stripping `tabindex` on `show()`; scope `_focusables()` to `#settingsPanel` while open (excluding `[tabindex="-1"]` so `#themeGroup` remains 1 D-pad focus stop) and fall back to `_focusables()[0]` instead of inert `_primary` in `_move()`/`_onKeyDown()`; exempt `cur.closest('[role="radiogroup"]')` from capture-phase `LEFT`/`RIGHT` spatial `_move()` alongside `type === "range"`; make `_restartTimer(ms)` always use `30000` ms while `panelOpen` is `true` (including when `show()` is called by media keys) and `4000` ms when closed; close the panel then call `hide()` on 30 s expiry; and update `handleBack()` so Back/Escape closes the open panel first without hiding the HUD

**Checkpoint**: User Story 1 is fully functional and independently testable as the MVP.

---

## Phase 4: User Story 2 - Adjust all settings in clearly grouped sections (Priority: P2)

**Goal**: Move every existing control (`genre`, `complexity`, `resonance`, `autoPulse`, `shockwaves`, `mic`, `theme`, `export`, `playPause`) into labelled sections inside `#settingsPanel` with matching control types, validated persistence for all 6 persisted settings, inline mic failure feedback, intact keyboard/media shortcuts, and `<= 6` D-pad presses reachability.

**Independent Test**: Open `#settingsPanel`, confirm every previous control is present under its labelled section with visible label and live value, verify changes update the canvas immediately, verify `M`/`S`/`T` and media keys still work, verify mic denial renders inline without closing the panel, and count D-pad presses from the initial control to every setting (`<= 6`).

### Implementation for User Story 2

- [X] T012 [P] [US2] Add labelled `<section aria-labelledby="...">` markup inside `#settingsPanel` in `src/index.html` in exact `data-model.md` section order: `Visuals` (Genre Focus `#genreSelect`, Harmonic Steps `#complexitySlider`, Shockwaves `#shockwavesToggle`), `Motion` (Turbulence `#resonanceSlider`, Auto Pulse `#autoSlider`), `Audio` (Microphone `#audioBtn` and inline status `#audioStatus` with `aria-live="polite"`), `Appearance` (Theme `#themeGroup` `role="radiogroup"` with `System`, `Dark`, `Light` radio buttons), and `Actions` (Play/Pause `#playPauseBtn`, Export PNG `#exportBtn`) with visible `<label>` elements and `aria-valuemin`/`aria-valuemax`/`aria-valuenow`/`aria-valuetext` attributes
- [X] T013 [P] [US2] Style `.settings-section`, `.settings-section-title`, `.settings-row`, toggle switch (`role="switch"` / styled checkbox), segmented 3-way Theme radio group (`.theme-segmented`), `.settings-actions` buttons, and `#audioStatus` feedback in `src/css/style.css`, arranging desktop/TV drawer sections into a 2-column grid (column 1: `Visuals` + `Motion`; column 2: `Audio`, `Appearance`, `Actions`, `Device`, `About`, collapsing to 1 column in the portrait bottom sheet) so every setting and link is reachable in `<= 5` D-pad presses from `#genreSelect` (`SC-004`, with `#settingsCloseBtn` 1 `UP` press above)
- [X] T014 [US2] Implement the `SETTINGS_REGISTRY` (`id`: `"genre" | "complexity" | "resonance" | "autoPulse" | "shockwaves" | "theme" | "mic" | "export" | "playPause"`, `section`: `"visuals" | "motion" | "audio" | "appearance" | "actions"`, `type`: `"toggle" | "range" | "choice" | "action"`, `storageKey`, `validate(v)`, `default`) and validated persistence in `src/js/settings.js` and `src/js/app.js` enforcing exact `data-model.md` validation rules: `mandala_genre` (`"all"` or a `FREQUENCY_BANDS` id `"metal" | "rock" | "pop" | "sub" | "ambient" | "synth" | "dnb"`, default `"all"`), `mandala_complexity` (integer `4–24`, default `12`), `mandala_resonance` (integer `10–100`, default `45`), `mandala_auto_pulse` (integer `0–10`, default `0`), `mandala_shockwaves` (`"true"` / `"false"`, default `false`), and `mandala_theme` (`"system" | "dark" | "light"`, default `"dark"`), migrating existing keys to `loadSetting` / `saveSetting`
- [X] T015 [US2] Wire all panel controls in `src/js/settings.js` and `src/js/app.js`: update `applyTheme(mode)` in `src/js/app.js` to drop removed `#themeBtn`/`#themeIcon`/`#themeLabel` references, persist via `saveSetting`, and sync `#themeGroup` radio buttons (`aria-checked` and roving `tabindex`) so `T` shortcut and OS theme changes stay in sync; synchronize initial restored state into DOM controls on init (`SettingsCtrl.init()` called from `initApp()`); bind live `input`/`change` handlers for `#genreSelect`, `#complexitySlider`, `#resonanceSlider`, `#autoSlider`, and `#shockwavesToggle` (with live visible value badges and ARIA attributes); bind `#themeGroup` click and Left/Right arrow selection (`ArrowLeft`/`ArrowRight` plus Android TV `keyCode` `21`/`22` when `e.key === "Unidentified"`) to `applyTheme(mode)`; bind `#playPauseBtn`, `#audioBtn`, and `#exportBtn`; and update `HudCtrl.togglePlay()` to update `#playPauseBtn` label/`aria-pressed`/`aria-label` inside `#settingsPanel`
- [X] T016 [US2] Update `AudioEngine` in `src/js/app.js` so active and failure states (`"Mic Active"`, `"Permission Denied"`, `"No Mic Found"`, `"Mic In Use"`, `"Mic Error"`) render inline in the Audio section (`#audioBtn` and `#audioStatus`) without closing `#settingsPanel`, and verify `M`, `S`, `T` shortcuts (gated on `HudCtrl.isVisible`) and media keys (`PLAY_PAUSE`, `PLAY`, `PAUSE`) remain functional whether the panel is open or closed

**Checkpoint**: User Stories 1 AND 2 both work independently; 100% of controls are consolidated and persisted.

---

## Phase 5: User Story 3 - See app version, repository link and detected hardware (Priority: P3)

**Goal**: Display the detected hardware profile (read-only), app version (matching Release Please or `-dev` on unreleased builds), and repository link (clickable link on web, readable URL + static QR SVG on Android/TV).

**Independent Test**: Open `#settingsPanel` and inspect Device and About sections under default browser, `?profile=philips-oled` (labelled forced), TV user-agent, and Android WebView (`window.DeviceProfile`), verifying version (`v1.0.3-dev` on web vs `v1.0.3` on release build) and link vs QR rendering.

### Implementation for User Story 3

- [X] T017 [P] [US3] Add read-only `Device` and `About` `<section aria-labelledby="...">` markup inside `#settingsPanel` in `src/index.html` (ordered after `Actions`) with slots for hardware profile name (`#deviceProfileName`), detection method (`#deviceDetectionMethod`), optional manufacturer/model (`#deviceHardwareRow`), formatted version (`#appVersionValue`), and repository link / Android QR container (`#repoLinkContainer`)
- [X] T018 [P] [US3] Style `.settings-info-list`, `.settings-info-row`, `.settings-repo-link`, and `.settings-qr` (white quiet-zone background behind `assets/repo-qr.svg` in both dark and light themes) in `src/css/style.css`
- [X] T019 [P] [US3] Update `HardwareProfile._resolve()` in `src/js/app.js` to include `source: "url-override"` when `?profile=<id>` forces a profile so forced overrides are explicitly distinguishable from `"native-bridge"`, `"ua-heuristic"`, and `"default"`
- [X] T020 [US3] Implement Device and About rendering in `src/js/settings.js`: read `HardwareProfile.current` (`id`, `name`, `source`, `manufacturer`, `model`), treat `id === "default"` as not specific (`"No specific hardware profile detected. Using the standard profile."` whether `source` is `"default"` or `"native-bridge"` on Android phones), render profile name and detection method (`"native-bridge"` -> `"Android app"`, `"ua-heuristic"` -> `"Browser user agent"`, `"url-override"` -> `"URL override (forced)"`) for specific profiles, and show `manufacturer`/`model` whenever present (display-only, no override UI); format version from `window.APP_VERSION` and `window.BUILD_CHANNEL` (`v{APP_VERSION}-dev` when `"dev"`, `v{APP_VERSION}` when `"release"`); render `<a href="https://github.com/abunnyuk/generative-sonic-mandala" target="_blank" rel="noopener">` on web or readable URL text plus `<img src="assets/repo-qr.svg" alt="QR code for the project repository">` when `window.DeviceProfile` is defined

**Checkpoint**: All three user stories are complete and independently verifiable.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Update documentation and run full dual-target verification across web and Android/TV builds.

- [X] T021 [P] Update `README.md` and `docs/ANDROID.md` to document the consolidated Settings button/panel (replacing Control Deck and header action buttons), persistent settings, Device/About sections, and `src/js/version.js` Release Please configuration
- [X] T022 [P] Run browser DevTools console verification against `http://localhost:8000` for storage validation edge cases (`mandala_complexity="999"` -> `12`, `mandala_resonance="5"` -> `45`, `mandala_genre="invalid"` -> `"all"`, `mandala_theme="bad"` -> `"dark"`, `mandala_auto_pulse="-1"` -> `0`, `mandala_shockwaves="invalid"` -> `false`) and verify zero uncaught console exceptions
- [ ] T023 Execute all 12 scenarios in `specs/001-settings-panel/quickstart.md` across standalone web (`python3 -m http.server --directory src 8000`) and debug Android/TV APK (closed by default, open/close focus & Back, controls & shortcuts, `<= 6` D-pad presses, 30 s/4 s timeouts, persistence, version & QR display, Device scenarios, portrait bottom sheet & `prefers-reduced-motion`, mic denied inline, and DevTools Performance frame pacing)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately (`T001`–`T004`).
- **Foundational (Phase 2)**: Depends on Setup (`T001` for `src/js/version.js` referenced in `T005`) — **BLOCKS** all user stories.
- **User Story 1 (Phase 3)**: Depends on Foundational (Phase 2). Delivers the MVP drawer/bottom sheet, focus isolation, Back handling, and 30 s/4 s timers.
- **User Story 2 (Phase 4)**: Depends on Foundational (Phase 2) and integrates with User Story 1's panel/focus lifecycle (`T010`, `T011`).
- **User Story 3 (Phase 5)**: Depends on Foundational (Phase 2) and builds on `#settingsPanel` (`T005`) and `settings.js` (`T007`). Can proceed in parallel with or after US2 once `index.html` and `settings.js` edits from US2 are settled.
- **Polish (Phase 6)**: Depends on all desired user stories being complete.

### Within Each User Story

- HTML markup and CSS styles marked `[P]` can run in parallel before or alongside independent JS changes.
- In US1: `T009` (CSS) `[P]` with `T010` (`settings.js`) after Phase 2; `T011` (`app.js` `HudCtrl`) coordinates with `T010`.
- In US2: `T012` (`index.html`) and `T013` (`style.css`) run in parallel; `T014` (registry + storage validation) precedes `T015` (control bindings + `togglePlay`); `T016` (`AudioEngine` inline feedback + shortcut verification) completes US2.
- In US3: `T017` (`index.html`), `T018` (`style.css`), and `T019` (`app.js` `HardwareProfile`) run in parallel; `T020` (`settings.js` Device + About rendering) integrates them.

### Parallel Opportunities

- **Phase 1**: `T002`, `T003`, `T004` can run in parallel with `T001`.
- **Phase 2**: `T006` (`style.css`) and `T007` (`settings.js`) can run in parallel after `T005` (`index.html`) starts.
- **Phase 4 (US2)**: `T012` (`index.html`) and `T013` (`style.css`) can run in parallel.
- **Phase 5 (US3)**: `T017` (`index.html`), `T018` (`style.css`), and `T019` (`app.js`) can run in parallel.
- **Phase 6**: `T021` (docs) and `T022` (console storage check) can run in parallel before final `T023` quickstart sign-off.

---

## Parallel Example: User Story 2 & User Story 3

```bash
# User Story 2 parallel UI markup & styling:
Task: "T012 [P] [US2] Add labelled section markup inside #settingsPanel in src/index.html"
Task: "T013 [P] [US2] Style sections, rows, switches, segmented Theme control, and compact Actions in src/css/style.css"

# User Story 3 parallel markup, styles, and HardwareProfile source flag:
Task: "T017 [P] [US3] Add read-only Device and About section markup in src/index.html"
Task: "T018 [P] [US3] Style Device/About info rows and QR container in src/css/style.css"
Task: "T019 [P] [US3] Set source: 'url-override' in HardwareProfile._resolve() in src/js/app.js"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (`T001`–`T004`).
2. Complete Phase 2: Foundational (`T005`–`T008`).
3. Complete Phase 3: User Story 1 (`T009`–`T011`).
4. **STOP and VALIDATE**: Verify closed-by-default launch, `#settingsBtn` open/close across mouse/keyboard/D-pad, `inert` isolation, Back precedence, and 30 s/4 s timers.

### Incremental Delivery

1. Setup + Foundational -> Clean shell with `#settingsBtn` and empty `#settingsPanel`.
2. Add User Story 1 -> Validate drawer/bottom-sheet, focus, Back, and timers (MVP!).
3. Add User Story 2 -> Validate all 9 controls, validated persistence, mic inline error, shortcuts, and `<= 6` D-pad presses.
4. Add User Story 3 -> Validate Device profile/method display, version (`-dev` vs release), and web link / Android QR.
5. Complete Phase 6 -> Update docs (`README.md`, `docs/ANDROID.md`) and run full dual-target `quickstart.md` verification.

---

## Notes

- `[P]` tasks operate on separate files with no unresolved dependencies.
- `[US1]` / `[US2]` / `[US3]` labels trace every implementation task back to `specs/001-settings-panel/spec.md`.
- Keep all animation ticks (`MandalaRenderer`) free of DOM mutations or allocations when adding `SettingsCtrl`.
- Follow Conventional Commits when committing (`feat(hud): ...`, `ci(release): ...`, `docs(hud): ...`).

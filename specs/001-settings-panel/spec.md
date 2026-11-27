# Feature Specification: Settings Panel

**Feature Branch**: `feat/settings-panel`

**Created**: 2026-11-27

**Status**: Draft

**Input**: User description: "Move all settings and controls to a dedicated settings section. As well as settings and controls, it should show the version number, contain a repository link, and show if any hardware profiles have been detected. It must be easy to open and close, be closed by default, and use commonly accepted UX standards for structuring and presenting a settings menu."

## Clarifications

### Session 2026-11-27

- Q: Should every control move into Settings, or should Play/Pause stay in the HUD header? → A: Everything moves into Settings; the HUD header shows only the Settings button (Play/Pause remains reachable via the panel, media keys and existing shortcut).
- Q: While the panel is open, should the 4-second HUD auto-hide be paused, extended, or unchanged? → A: Extended: 30 seconds of inactivity while the panel is open, restarting on any input; closing the panel returns to the normal 4 seconds.
- Q: How should the panel be presented? → A: Right-side drawer on desktop and TV, becoming a bottom sheet on narrow portrait phones; the visualiser stays visible behind it.
- Q: Where does the displayed version come from? → A: A version constant in `src/` bumped by Release Please (extra-files) and used by both web and APK; unreleased/dev builds show e.g. `1.0.3-dev`.
- Q: How should the repository link behave on Android TV/WebView? → A: Normal link on web; in the Android app (including Android TV) show the URL as readable text plus a QR code.

### Session 2026-11-27 (second pass)

- Q: What should the Device section show, and can users override the profile? → A: Profile name, detection method and device manufacturer/model (when available); display only, no override from Settings (the existing URL override remains the way to force a profile).
- Q: Should Genre, Harmonic Steps and Turbulence persist across sessions? → A: Yes, all three persist like Theme, Auto Pulse and Shockwaves, validated on load with fallback to defaults.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Open and close a consolidated Settings panel (Priority: P1)

A viewer sees an uncluttered visualiser on launch. When they want to change something, they use one clearly labelled Settings entry point to open a panel containing every setting and control, and can dismiss it just as easily.

**Why this priority**: Without a single, discoverable, closed-by-default entry point, nothing else in the feature is reachable.

**Independent Test**: Launch the app, confirm no settings are visible, open the panel with mouse, keyboard and D-pad, then close it with each supported method.

**Acceptance Scenarios**:

1. **Given** the app has just launched, **When** the HUD is shown, **Then** only the Settings entry point is visible and the panel is closed.
2. **Given** the panel is closed, **When** the user activates the Settings entry point by click, tap, keyboard or D-pad, **Then** the panel opens and focus moves inside it.
3. **Given** the panel is open, **When** the user activates the close button, presses Escape/Back, or taps outside the panel, **Then** the panel closes and focus returns to the Settings entry point.
4. **Given** the panel is open, **When** the user presses Escape/Back, **Then** the panel closes first and the HUD is not hidden by that same press.

---

### User Story 2 - Adjust all settings in clearly grouped sections (Priority: P2)

A user finds every existing control (genre focus, harmonic steps, turbulence, auto pulse, shockwaves, microphone, theme, export, pause) inside the panel, grouped under conventional headings with clear labels and appropriate control types.

**Why this priority**: Consolidation delivers the main value but depends on the panel from Story 1.

**Independent Test**: Open the panel and verify each previous control is present, grouped, operable by all input methods, and has unchanged behaviour.

**Acceptance Scenarios**:

1. **Given** the panel is open, **When** the user reads it, **Then** settings appear under labelled sections (e.g. Visuals, Motion, Audio, Appearance, Actions) with each setting showing a label and its current value.
2. **Given** the panel is open, **When** the user changes a setting, **Then** the visualiser reflects the change immediately.
3. **Given** a boolean setting, **When** displayed, **Then** it is presented as a toggle; **Given** a range setting, **Then** its current value is visible; **Given** a choice setting (e.g. theme), **Then** all options are visible or selectable directly rather than only cycling.
4. **Given** existing keyboard shortcuts (M, S, T, media keys), **When** pressed, **Then** they continue to work as before.

---

### User Story 3 - See app version, repository link and detected hardware (Priority: P3)

A user or tester opens an About/Device area to confirm which version is running, find the project repository, and see whether a specific hardware profile (e.g. Philips OLED TV, Android TV) was detected and how.

**Why this priority**: Informational; valuable for support and testing but not needed to operate the app.

**Independent Test**: Open the panel and verify the version, link, and hardware profile information, including with a forced profile and with none detected.

**Acceptance Scenarios**:

1. **Given** the panel is open, **When** the user views the About section, **Then** the current app version is displayed.
2. **Given** the About section, **When** the user activates the repository link, **Then** they reach the project repository on web or, in the Android app, can read the address and scan the QR code.
3. **Given** a specific hardware profile was detected, **When** viewing the Device section, **Then** the profile name and detection method are shown.
4. **Given** no specific profile was detected, **When** viewing the Device section, **Then** it states that no specific hardware profile was detected and the standard profile is in use.

---

### Edge Cases

- Microphone permission is denied or unavailable while the panel is open: the Audio section shows the failure state without leaving the panel.
- The HUD inactivity timer expires while the panel is open: after 30 seconds without input the panel closes and the HUD hides (see FR-010).
- Narrow portrait phone screens: the panel remains fully usable and scrollable.
- Large TV displays: panel content stays within the overscan-safe area and is readable from a distance.
- The app is opened from a local file or with a forced profile override: version and device information still display sensibly, labelling forced profiles as such.
- Pointer, keyboard or D-pad input while the panel is closed must not change any hidden setting.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The panel MUST be closed on every launch.
- **FR-002**: Users MUST be able to open and close the panel via mouse/touch, physical keyboard and TV remote D-pad with equal capability.
- **FR-002a**: The panel MUST be presented as a right-side drawer on desktop and TV, and as a bottom sheet on narrow portrait phones. The visualiser MUST remain visible behind the panel, with no full-screen dimming or opaque backdrop, so setting changes are seen live.
- **FR-003**: Opening the panel MUST move focus into it; closing MUST return focus to the entry point; controls outside the open panel MUST NOT be operable while it is open.
- **FR-004**: Escape/Back MUST close the open panel before any HUD-hiding behaviour applies.
- **FR-005**: All existing settings and controls, including Play/Pause and Microphone, MUST move into the panel with unchanged behaviour and unchanged keyboard shortcuts. The HUD header MUST show only the Settings entry point; no other control remains outside the panel. TV media keys (play/pause) MUST continue to work whether the panel is open or closed.
- **FR-006**: Settings MUST be grouped under labelled sections, each setting MUST have a visible label, and control types MUST match the data (toggle for on/off, visible value for ranges, direct choice for options).
- **FR-007**: The panel MUST display the current app version with a `v` prefix (`v{APP_VERSION}`), coming from a single version constant inside `src/` that Release Please bumps on release (configured as an extra file), shared by web and Android builds with no native bridge dependency. Release builds MUST display the released version (e.g. `v1.0.3`); unreleased/development builds MUST append `-dev` to that version constant (e.g. `v1.0.3-dev`).
- **FR-008**: The panel MUST provide the project repository link. On web it MUST be a normal activatable link. In the Android app (including Android TV) it MUST show the URL as readable text plus a QR code, with no reliance on an external browser or new native intent. The QR code MUST be a pre-generated static asset (no runtime library), preserving the zero-dependency principle.
- **FR-009**: The panel MUST report whether a specific hardware profile was detected, including profile name, detection method and (when available) device manufacturer/model, or that the standard profile is in use. The Device section is display only: the panel MUST NOT offer a manual profile override, and a profile forced via URL MUST be labelled as forced.
- **FR-010**: The panel MUST NOT persist on screen indefinitely, preserving OLED burn-in protection. While the panel is open, the HUD inactivity timeout MUST be 30 seconds (restarted by any pointer, keyboard or D-pad input); on expiry the panel closes and the HUD hides. After the panel closes, the normal 4-second timeout applies.
- **FR-011**: The panel MUST honour dark/light/system themes, reduced-motion preference, and expose accessible names, roles and states for all interactive elements.
- **FR-012**: Settings that persist today (theme, auto pulse, shockwaves) MUST continue to persist. Genre focus, harmonic steps and turbulence MUST also persist across sessions; stored values MUST be validated on load, falling back to defaults when missing or invalid.

### Key Entities

- **Setting**: A user-adjustable option with label, type (toggle, range, choice, action), current value and section.
- **Settings Section**: A labelled group of related settings (e.g. Visuals, Audio, About).
- **Hardware Profile Info**: Detected profile name, detection method (native bridge, user-agent, URL override, default) and optional device manufacturer/model.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: On launch, 0 settings controls are visible and the panel is closed.
- **SC-002**: A user can open the panel in a single interaction from any supported input method.
- **SC-003**: 100% of previously available controls are reachable within the panel.
- **SC-004**: With a remote D-pad, any setting is reachable within 6 directional presses after opening the panel.
- **SC-005**: Release builds display the exact latest released version (`v{APP_VERSION}`), and unreleased/development builds display `v{APP_VERSION}-dev`.
- **SC-006**: The Device section correctly distinguishes detected vs. not detected in 100% of tested profile scenarios (native, user-agent, forced override, default).
- **SC-007**: Visualiser frame rate is not reduced by opening or closing the panel on the reference TV.

## Assumptions

- The existing hardware profile detection and its detection-method data are reused as-is.
- The repository is `https://github.com/abunnyuk/generative-sonic-mandala`.
- Existing persistence behaviour is retained, extended to genre focus, harmonic steps and turbulence (FR-012).
- The panel follows existing theming, overscan-safe margins and OLED true-black constraints from the project constitution.
- Non-HUD-visible keyboard shortcuts keep their current gating on HUD visibility.

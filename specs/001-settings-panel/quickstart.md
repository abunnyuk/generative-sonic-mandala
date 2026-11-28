# Quickstart: Validate the Settings Panel

## Prerequisites
- `python3 -m http.server --directory src 8000` (web), then open `http://localhost:8000`.
- Debug APK: see `docs/ANDROID.md`. Use an Android TV emulator or device for D-pad checks.

## Scenarios
1. **Closed by default (US1)**: Reload. Only the "Settings" button shows in the header and no panel is visible (SC-001).
2. **Open/close (US1)**: Open with mouse, Enter/Space, and D-pad centre. Close with the close button, Escape/Back, and an outside tap. Focus returns to Settings, and the HUD stays visible after Back (FR-003, FR-004).
3. **Controls (US2)**: Confirm every old control (genre, steps, turbulence, auto pulse, shockwaves, mic, theme, export, pause) is in the panel, grouped, and live-updating. Shortcuts M, S, T and media keys still work (SC-003).
4. **D-pad reach (SC-004)**: On TV or an emulator, count presses from the first control to each setting (≤ 6).
5. **Timeout (FR-010)**: With the panel open, leave idle. After 30 s the panel closes and the HUD hides. Input at 25 s restarts the timer. After closing, the HUD hides at 4 s.
6. **Persistence (FR-012)**: Change genre, steps and turbulence, then reload and confirm they are restored. Set `localStorage.mandala_complexity = "999"`, reload and confirm the default 12.
7. **Version (FR-007)**: On web it shows `v1.0.3-dev`. After a release, the APK shows the plain version matching `version.txt`.
8. **Repo link (FR-008)**: Web shows a working link. The APK shows URL text plus a scannable QR and no browser launch.
9. **Device (FR-009, SC-006)**: Check default (not detected), `?profile=philips-oled` (labelled forced), a TV user-agent, and the APK native bridge (manufacturer/model shown).
10. **Layout/theme**: Check a narrow portrait phone (bottom sheet), the TV safe area, dark/light themes, and `prefers-reduced-motion` (no slide animation).
11. **Mic denied**: The Audio section shows the failure state without closing the panel.
12. **Performance (SC-007)**: DevTools Performance panel shows no frame drops when opening or closing the panel.

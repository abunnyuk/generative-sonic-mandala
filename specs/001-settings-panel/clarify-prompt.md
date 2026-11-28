# Clarify Prompt: Settings Panel

Paste the following after `/speckit-clarify`:

```text
Clarify the Settings Panel spec (specs/001-settings-panel/spec.md). Prioritise these decisions, in order:

1. Scope of consolidation: Should EVERY control move into Settings, or should Play/Pause (and possibly Mic)
   remain as a quick-action button in the HUD header alongside the Settings trigger? Consider TV media-key
   users and the constitution's distraction-free HUD principle.

2. Panel presentation & auto-hide: Which pattern — right-side sheet/drawer (desktop/TV) that becomes a
   bottom sheet on narrow phones, a centred modal dialog, or a full-screen page on TV? While the panel is open,
   should the 4-second HUD auto-hide be suspended, extended (e.g. 30 s), or apply as normal (closing the panel)?
   The answer must satisfy Principle II (no persistent overlays / OLED burn-in protection).

3. Version source of truth: version.txt lives outside src/ and is not bundled. Should Release Please also bump
   an annotated version in src/ (extra-files, e.g. a version constant or <meta> tag) so web and APK show the
   same version, or should the APK show its native versionName via the DeviceProfile bridge? What should
   development/unreleased builds display (e.g. "1.0.3-dev" or commit SHA)?

4. Repository link on TV/WebView: Android TV may have no browser, and the WebView currently doesn't open
   external links. Should the link open in the system browser via an Android intent, display the URL as plain
   text, show a QR code, or a combination (link on web, QR + URL on TV)?

5. Hardware profile display & persistence: How much detail should the Device section show (profile name only,
   vs name + detection method + manufacturer/model + render caps like max DPR / particle budget)? Should users
   be able to manually override the profile from Settings? Also: should Genre, Harmonic Steps and Turbulence
   persist across sessions like Theme, Auto Pulse and Shockwaves already do?

Constraints to respect in all answers: vanilla JS/HTML/CSS with zero dependencies (Principle I); OLED true-black
and no persistent overlays (II); zero DOM mutation in the render loop (III); full mouse/touch/keyboard/D-pad
parity with Back/Escape closing the panel before hiding the HUD (IV); commonly accepted settings UX (grouped
sections, clear labels, toggles for booleans, visible slider values, About section last).
```

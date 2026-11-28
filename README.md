# Generative Sonic Mandala

[![CI/CD Pipeline](https://github.com/abunnyuk/generative-sonic-mandala/actions/workflows/ci.yml/badge.svg)](https://github.com/abunnyuk/generative-sonic-mandala/actions/workflows/ci.yml)
[![Release](https://github.com/abunnyuk/generative-sonic-mandala/actions/workflows/release.yml/badge.svg)](https://github.com/abunnyuk/generative-sonic-mandala/actions/workflows/release.yml)

An interactive, audio-reactive radial waveform visualizer built with HTML5 Canvas and the Web Audio API. It transforms microphone input and mathematical harmonic ratios into dynamic polyrhythmic mandalas with real-time particle dynamics.

## Features

- **Audio-Reactive Visuals**: Real-time FFT frequency mapping responds dynamically to live microphone input.
- **Polyrhythmic Frequency Bands**: Multi-genre harmonic presets ranging from Sub-Bass (55 Hz) to Kinetic Pop (880 Hz), each with distinct wave math and color palettes.
- **Dynamic Particle Physics**: Responsive particle fields reacting to radial waveforms, acoustic impulses, and cursor proximity with reduced particle-style allocations through caching.
- **Consolidated Settings Panel & Auto Pulse**: A single **Settings** button in the HUD header opens a live right-side drawer (bottom sheet on narrow portrait phones) organized into `Visuals`, `Motion`, `Audio`, `Appearance`, `Actions`, `Device`, and `About` sections. Genre Focus, Harmonic Steps, Turbulence, Auto Pulse, Shockwaves, and Theme persist across sessions with validated `localStorage` fallback.
- **Hardware-Adaptive Performance**: Automatic hardware profile detection for Smart TVs and mobile devices via native Android bridge and user-agent heuristics. Dynamically caps backbuffer resolution (1080p on TV SoCs) and particle budgets to ensure stable 60/120Hz frame pacing without compromising desktop high-DPI quality (see [Device Profiles](docs/devices/README.md)). The **Device** section displays the active profile, detection method, and device hardware info.
- **Animation Controls**: Pause and resume the generative visualizer from Settings or media keys.
- **Distraction-Free Auto-Hiding HUD**: Controls and cursor smoothly fade out after 4 seconds of inactivity (extended to 30 seconds while the Settings panel is open) for an immersive, uninterrupted visual experience.
- **OLED True Black Foundation**: True black (`#000000`) canvas clearing and styling designed to protect OLED displays against burn-in.
- **Multi-Input & Spatial Navigation**: Comprehensive support for mouse, touch, keyboard, and TV remote D-pads (including Google TV / Android keycodes).
- **Snapshot Export**: Export crisp high-resolution PNG captures directly from the canvas.
- **Native Android & TV App**: A lightweight Kotlin WebView wrapper supporting runtime mic permissions, D-pad navigation, and automatic HDMI eARC audio preservation when running on Android TV / Google TV (see [Android App](#android-app)).
- **Theme Support & Accessibility**: Dark, Light, and System themes, `prefers-reduced-motion` compliance, and full ARIA semantics.
- **Zero Dependencies**: Lightweight vanilla JavaScript, CSS, and HTML with no build tools, bundlers, or npm packages required for the web app.

## Quick Start

Modern browsers require a secure origin (`localhost` or `https://`) to grant microphone permissions.

1. Run any static HTTP server with `src/` as the document root:

    ```bash
    # Node.js
    npx serve src -l 8000

    # or Python 3
    python3 -m http.server 8000 --directory src
    ```

2. Open `http://localhost:8000` in your browser.

> [!NOTE]
> You can also open `src/index.html` directly as a local file (`file://`) to run the generative visualizer without microphone access.

## Project Structure

```text
├── .github/
│   ├── ISSUE_TEMPLATE/   # Bug report & feature request templates
│   └── workflows/        # GitHub Pages + Android build workflows
├── .vscode/              # Shared editor settings
├── android/              # Native Android (Kotlin + WebView) wrapper
├── docs/
│   ├── devices/          # Target hardware & device profiles (e.g. Philips 77OLED809 TV)
│   ├── ANDROID.md        # Build, sign, and publish the Android app
│   └── CI.md             # GitHub Actions workflows & release process
├── src/                  # The web app (single source of truth, also bundled into the APK)
│   ├── assets/           # Static media assets & repository QR code SVG
│   ├── css/style.css     # Stylesheets, themes, & design tokens
│   ├── js/
│   │   ├── app.js        # Canvas rendering, Web Audio FFT, & HUD controller
│   │   ├── settings.js   # Settings drawer, registry, persistence, Device & About
│   │   └── version.js    # Release Please version constant & build channel
│   └── index.html        # Application entry point
├── CONTRIBUTING.md       # Contribution guidelines & architectural principles
├── LICENSE               # GNU General Public License v3.0
└── README.md
```

## Controls & Keyboard Shortcuts

| Input / Shortcut | Action |
| :--- | :--- |
| **Click / Tap** | Trigger an acoustic impulse ripple on canvas, or activate controls |
| **Double-Click / Double-Tap** | Trigger a full-mandala mega acoustic impulse |
| **Hover / Pointer Move** | Inspect frequency bands, apply magnetic particle deflection, or wake the HUD |
| **Settings Button** | Open or close the consolidated Settings drawer |
| **Play / Pause** (in Settings) / `MediaPlayPause` | Pause or resume generative animation |
| `M` | Toggle microphone input on / off |
| `S` | Export current canvas frame as a PNG image |
| `T` | Cycle color theme (System → Light → Dark) |
| `Escape` / `Back` | Close the open Settings panel first, or hide the HUD overlay |
| `Arrow Keys` / `D-pad` | Spatial focus navigation across HUD controls; adjust slider or theme values (`Left` / `Right`) |

> [!TIP]
> The HUD automatically fades out after 4 seconds of inactivity (or 30 seconds while the Settings panel is open, closing the panel and hiding the HUD on expiry). Move the pointer, tap the screen, or press any navigation key / D-pad button to reveal the controls again. When Auto Pulse is enabled, leaving the pointer stationary allows Auto Pulse to smoothly take over after 3 seconds of inactivity.

## Tech Stack

- **Graphics**: HTML5 `<canvas>` 2D rendering with 60/120Hz delta-time normalization, hardware-adaptive DPI scaling, zero-GC particle styling, and OLED true-black clear states
- **Audio**: Web Audio API (`AudioContext`, `AnalyserNode` FFT) with raw audio capture constraints
- **Styling & Fonts**: CSS Custom Properties, Google Sans Flex & Google Sans Code
- **Ergonomics & Navigation**: Auto-hiding HUD with focus lifecycle management (`inert`), cursor auto-suppression, and 2D spatial D-pad navigation
- **Runtime**: 100% Vanilla JavaScript with zero external dependencies
- **Android**: Kotlin, `WebView` + `WebViewAssetLoader`, hardware profile bridge (`window.DeviceProfile`), HDMI audio routing preservation, Android Gradle Plugin 8.5, Gradle 9.7 (JDK 17)

## Android App

A native Android wrapper (Kotlin + WebView, no Node required) lives in [`android/`](android/). It bundles `src/` into the APK, serves it from the secure `https://appassets.androidplatform.net` origin, and requests the `RECORD_AUDIO` permission at runtime when you tap **Enable Mic**.

```bash
cd android && ./gradlew assembleDebug   # requires JDK 17 + Android SDK 34
```

See [docs/ANDROID.md](docs/ANDROID.md) for the full build, signing, and publishing guide, and [docs/CI.md](docs/CI.md) for the automated builds and releases. For testing on large-screen Google TV / Android TV targets (such as the Philips 77OLED809 4K OLED TV), see the [Device Profiles Guide](docs/devices/README.md) for 120Hz performance tips and HDMI eARC audio routing notes.

## Contributing

Contributions are welcome! Please review [CONTRIBUTING.md](CONTRIBUTING.md) for architectural principles, code of conduct, and development workflow.

## License

This project is licensed under the [GNU General Public License v3.0](LICENSE).

# Data Model: Settings Panel

## Setting (registry entry in `settings.js`)
| Field | Type | Notes |
|---|---|---|
| `id` | string | `genre`, `complexity`, `resonance`, `autoPulse`, `shockwaves`, `theme`, `mic`, `export`, `playPause` |
| `section` | enum | `visuals` \| `motion` \| `audio` \| `appearance` \| `actions` |
| `label` | string | Visible label |
| `type` | enum | `toggle` \| `range` \| `choice` \| `action` |
| `storageKey` | string? | `mandala_*`; absent for actions and mic |
| `validate(v)` | fn | Returns a valid value or the default |
| `default` | any | See below |

### Defaults and validation
| Setting | Key | Valid | Default |
|---|---|---|---|
| Genre Focus | `mandala_genre` | `all` or a `FREQUENCY_BANDS` id | `all` |
| Harmonic Steps | `mandala_complexity` | integer 4–24 | 12 |
| Turbulence | `mandala_resonance` | integer 10–100 | 45 |
| Auto Pulse | `mandala_auto_pulse` (existing) | integer 0–10 | 0 |
| Shockwaves | `mandala_shockwaves` (existing) | `"true"`/`"false"` | existing behaviour |
| Theme | `mandala_theme` (existing) | `system`/`dark`/`light` | `dark` |

## Settings Section
`{ id, title, settings[] }`. Order: Visuals (Genre, Harmonic Steps, Shockwaves), Motion (Turbulence, Auto Pulse), Audio (Microphone), Appearance (Theme), Actions (Play/Pause, Export PNG), Device, About.

## Hardware Profile Info (derived, read-only)
| Field | Source |
|---|---|
| `name` | `HardwareProfile.current.name` |
| `method` | `native-bridge` / `ua-heuristic` / `url-override` / `default` (from `source`) |
| `manufacturer`, `model` | `HardwareProfile.current` (native bridge only, optional) |
| `isSpecific` | `id !== "default"` |

## Panel State (in `HudCtrl`/`SettingsCtrl`, not persisted)
`closed` → `open` (via button, click/tap/keys). `open` → `closed` (close button, Back/Escape, outside tap, 30 s timeout). The panel is always `closed` at launch.

## Build Info
`APP_VERSION` (string, semver) and `BUILD_CHANNEL` (`dev` | `release`). The displayed version is `APP_VERSION` plus `-dev` when the channel is `dev`.

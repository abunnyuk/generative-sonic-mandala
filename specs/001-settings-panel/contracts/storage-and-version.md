# Storage & Version Contract

## localStorage
| Key | Value | Validation on load |
|---|---|---|
| `mandala_genre` | band id or `all` | must be in the known set, else `all` |
| `mandala_complexity` | integer string | 4–24, else 12 |
| `mandala_resonance` | integer string | 10–100, else 45 |
| `mandala_auto_pulse` | integer string | 0–10 (existing) |
| `mandala_shockwaves` | `true`/`false` | existing |
| `mandala_theme` | `system`/`dark`/`light` | existing |

All reads and writes are wrapped in try/catch. Storage failure falls back to defaults silently.

## Version constant
`src/js/version.js`:
```js
window.APP_VERSION = "1.0.3"; // x-release-please-version
window.BUILD_CHANNEL = "dev"; // release workflow sets "release" for tagged builds
```
`.release-please-config.json` → `packages["."]["extra-files"] = ["src/js/version.js"]`. It is loaded before `settings.js` and `app.js` in `index.html`.

## Native bridge
No changes. The existing `window.DeviceProfile` (`getManufacturer`, `getModel`, `isTv`, `getSuggestedProfile`) is read-only input.

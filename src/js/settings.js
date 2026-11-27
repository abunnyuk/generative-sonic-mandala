'use strict';

// ============================================================
// SETTINGS REGISTRY & CONTROLLER
// ============================================================
const SettingsCtrl = (() => {
  const VALID_GENRES = ["all", "metal", "rock", "pop", "sub", "ambient", "synth", "dnb"];
  const VALID_THEMES = ["system", "light", "dark"];

  function _intValidator(min, max, fallback) {
    return raw => {
      const trimmed = String(raw).trim();
      if (!/^-?\d+$/.test(trimmed)) return fallback;
      const n = Number(trimmed);
      return Number.isInteger(n) && n >= min && n <= max ? n : fallback;
    };
  }

  const SETTINGS_REGISTRY = [
    {
      id: "genre",
      section: "visuals",
      label: "Genre Focus",
      type: "choice",
      storageKey: "mandala_genre",
      default: "all",
      validate: raw => {
        const allowed = typeof FREQUENCY_BANDS !== "undefined"
          ? ["all", ...FREQUENCY_BANDS.map(b => b.id)]
          : VALID_GENRES;
        return allowed.includes(raw) ? raw : "all";
      },
    },
    {
      id: "complexity",
      section: "visuals",
      label: "Harmonic Steps",
      type: "range",
      storageKey: "mandala_complexity",
      default: 12,
      validate: _intValidator(4, 24, 12),
    },
    {
      id: "shockwaves",
      section: "visuals",
      label: "Shockwaves",
      type: "toggle",
      storageKey: "mandala_shockwaves",
      default: false,
      validate: raw => raw === "true" || raw === true,
    },
    {
      id: "resonance",
      section: "motion",
      label: "Turbulence",
      type: "range",
      storageKey: "mandala_resonance",
      default: 45,
      validate: _intValidator(10, 100, 45),
    },
    {
      id: "autoPulse",
      section: "motion",
      label: "Auto Pulse",
      type: "range",
      storageKey: "mandala_auto_pulse",
      default: 0,
      validate: _intValidator(0, 10, 0),
    },
    {
      id: "mic",
      section: "audio",
      label: "Microphone",
      type: "action",
      storageKey: null,
      default: null,
      validate: v => v,
    },
    {
      id: "theme",
      section: "appearance",
      label: "Theme",
      type: "choice",
      storageKey: "mandala_theme",
      default: "dark",
      validate: raw => (VALID_THEMES.includes(raw) ? raw : "dark"),
    },
    {
      id: "playPause",
      section: "actions",
      label: "Playback",
      type: "action",
      storageKey: null,
      default: null,
      validate: v => v,
    },
    {
      id: "export",
      section: "actions",
      label: "Snapshot",
      type: "action",
      storageKey: null,
      default: null,
      validate: v => v,
    },
  ];

  const _byId = Object.fromEntries(SETTINGS_REGISTRY.map(entry => [entry.id, entry]));

  let _open = false;
  let _panel = null;
  let _btn = null;
  let _closeBtn = null;
  let _closeTimer = null;
  let _onTransitionEnd = null;

  const _reducedMotionMQ = window.matchMedia("(prefers-reduced-motion: reduce)");

  /**
   * Read and validate a persisted setting from localStorage.
   * Falls back silently to defaultValue if storage fails or value is invalid.
   */
  function loadSetting(key, validator, defaultValue) {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return defaultValue;
      return validator(raw);
    } catch (_) {
      return defaultValue;
    }
  }

  /**
   * Persist a setting value to localStorage inside try/catch.
   */
  function saveSetting(key, value) {
    try {
      localStorage.setItem(key, String(value));
    } catch (_) { /* storage unavailable */ }
  }

  /**
   * Restore all persisted state-backed settings into the given state object.
   */
  function restorePersistedState(targetState) {
    if (!targetState) return;
    ["genre", "complexity", "resonance", "autoPulse", "shockwaves"].forEach(id => {
      const def = _byId[id];
      if (!def || !def.storageKey) return;
      targetState[id] = loadSetting(def.storageKey, def.validate, def.default);
    });
  }

  function _clearPendingClose() {
    if (_closeTimer) {
      clearTimeout(_closeTimer);
      _closeTimer = null;
    }
    if (_panel && _onTransitionEnd) {
      _panel.removeEventListener("transitionend", _onTransitionEnd);
      _onTransitionEnd = null;
    }
  }

  function _syncSliderDOM(slider, rawVal) {
    if (!slider) return;
    const key = slider.dataset.key;
    const val = Number(rawVal);
    slider.value = String(val);

    const min = parseFloat(slider.min || "0");
    const max = parseFloat(slider.max || "100");
    const pct = max > min ? ((val - min) / (max - min)) * 100 : 50;
    slider.style.setProperty("--progress", pct + "%");
    slider.setAttribute("aria-valuenow", String(val));

    if (key === "complexity") {
      slider.setAttribute("aria-valuetext", `${val} harmonic steps`);
    } else if (key === "resonance") {
      slider.setAttribute("aria-valuetext", `${val}% turbulence`);
    } else if (key === "autoPulse") {
      slider.setAttribute("aria-valuetext", val === 0 ? "Off" : `Level ${val}`);
    }

    const badge = document.getElementById(`${slider.id}-val`);
    if (badge) badge.textContent = key === "autoPulse" && val === 0 ? "Off" : String(val);
  }

  function syncThemeUI(mode) {
    const group = document.getElementById("themeGroup");
    if (!group) return;
    const active = VALID_THEMES.includes(mode) ? mode : "dark";
    const isPanelInteractive = _open && (typeof HudCtrl === "undefined" || HudCtrl.isVisible);
    group.querySelectorAll('[role="radio"]').forEach(radio => {
      const selected = radio.dataset.themeValue === active;
      radio.setAttribute("aria-checked", String(selected));
      radio.tabIndex = isPanelInteractive && selected ? 0 : -1;
    });
  }

  function _syncControlsFromState() {
    if (typeof state === "undefined") return;
    const genreSelect = document.getElementById("genreSelect");
    if (genreSelect) genreSelect.value = state.genre;

    _syncSliderDOM(document.getElementById("complexitySlider"), state.complexity);
    _syncSliderDOM(document.getElementById("resonanceSlider"), state.resonance);
    _syncSliderDOM(document.getElementById("autoSlider"), state.autoPulse);

    const shockwavesToggle = document.getElementById("shockwavesToggle");
    if (shockwavesToggle) shockwavesToggle.checked = !!state.shockwaves;

    if (typeof currentThemeMode !== "undefined") {
      syncThemeUI(currentThemeMode);
    }

    if (typeof HudCtrl !== "undefined" && HudCtrl.togglePlay && typeof MandalaRenderer !== "undefined") {
      HudCtrl.togglePlay(MandalaRenderer.paused);
    }
  }

  function _bindControls() {
    const genreSelect = document.getElementById("genreSelect");
    genreSelect?.addEventListener("change", e => {
      const def = _byId.genre;
      const valid = def.validate(e.target.value);
      if (typeof state !== "undefined") state.genre = valid;
      e.target.value = valid;
      saveSetting(def.storageKey, valid);
    });

    document.querySelectorAll("#settingsPanel .lumi-slider").forEach(slider => {
      slider.addEventListener("input", e => {
        const key = e.target.dataset.key;
        const def = _byId[key];
        const valid = def ? def.validate(e.target.value) : parseFloat(e.target.value);
        if (typeof state !== "undefined") state[key] = valid;
        _syncSliderDOM(e.target, valid);
        if (def && def.storageKey) saveSetting(def.storageKey, valid);
      });
    });

    const shockwavesToggle = document.getElementById("shockwavesToggle");
    shockwavesToggle?.addEventListener("change", e => {
      const def = _byId.shockwaves;
      const checked = !!e.target.checked;
      if (typeof state !== "undefined") state.shockwaves = checked;
      saveSetting(def.storageKey, checked);
    });

    const themeGroup = document.getElementById("themeGroup");
    if (themeGroup) {
      const radios = Array.from(themeGroup.querySelectorAll('[role="radio"]'));
      const order = radios.map(r => r.dataset.themeValue);

      themeGroup.addEventListener("click", e => {
        const btn = e.target.closest('[role="radio"]');
        if (!btn) return;
        const mode = _byId.theme.validate(btn.dataset.themeValue);
        if (typeof applyTheme === "function") applyTheme(mode);
      });

      themeGroup.addEventListener("keydown", e => {
        let dir = 0;
        if (e.key === "ArrowLeft" || (e.key === "Unidentified" && e.keyCode === 21)) dir = -1;
        else if (e.key === "ArrowRight" || (e.key === "Unidentified" && e.keyCode === 22)) dir = 1;
        if (!dir) return;

        e.preventDefault();
        e.stopPropagation();
        const curRadio = e.target.closest('[role="radio"]');
        const curIdx = Math.max(0, radios.indexOf(curRadio));
        const nextIdx = (curIdx + dir + order.length) % order.length;
        const nextMode = order[nextIdx];
        if (typeof applyTheme === "function") applyTheme(nextMode);
        radios[nextIdx]?.focus({ preventScroll: true });
      });
    }

    document.getElementById("playPauseBtn")?.addEventListener("click", () => {
      if (typeof HudCtrl !== "undefined" && HudCtrl.togglePlay) HudCtrl.togglePlay();
    });

    document.getElementById("audioBtn")?.addEventListener("click", () => {
      if (typeof AudioEngine !== "undefined") AudioEngine.toggle();
    });

    document.getElementById("exportBtn")?.addEventListener("click", () => {
      if (typeof window.exportMandalaWallpaper === "function") window.exportMandalaWallpaper();
    });
  }

  function open({ focus = true } = {}) {
    if (!_panel || _open) return;
    _clearPendingClose();
    _open = true;

    _panel.hidden = false;
    _panel.inert = false;
    if (_btn) _btn.setAttribute("aria-expanded", "true");

    if (typeof HudCtrl !== "undefined" && HudCtrl.setPanelOpen) {
      if (!HudCtrl.isVisible) HudCtrl.show();
      HudCtrl.setPanelOpen(true);
    }

    if (typeof currentThemeMode !== "undefined") syncThemeUI(currentThemeMode);

    requestAnimationFrame(() => {
      if (_open && _panel) _panel.classList.add("is-open");
    });

    if (focus) {
      const initialTarget = document.getElementById("genreSelect") || _closeBtn;
      if (initialTarget) initialTarget.focus({ preventScroll: true });
    }
  }

  function close({ returnFocus = true } = {}) {
    if (!_panel || !_open) return;
    _clearPendingClose();
    _open = false;

    _panel.classList.remove("is-open");
    _panel.inert = true;
    if (_btn) _btn.setAttribute("aria-expanded", "false");

    if (typeof HudCtrl !== "undefined" && HudCtrl.setPanelOpen) {
      HudCtrl.setPanelOpen(false);
    }

    if (returnFocus && _btn && (typeof HudCtrl === "undefined" || HudCtrl.isVisible)) {
      _btn.focus({ preventScroll: true });
    }

    const finalizeHide = () => {
      _clearPendingClose();
      if (!_open && _panel) _panel.hidden = true;
    };

    if (_reducedMotionMQ.matches) {
      finalizeHide();
    } else {
      _onTransitionEnd = e => {
        if (e.target === _panel) finalizeHide();
      };
      _panel.addEventListener("transitionend", _onTransitionEnd);
      _closeTimer = setTimeout(finalizeHide, 320);
    }
  }

  const REPO_URL = "https://github.com/abunnyuk/generative-sonic-mandala";
  const DETECTION_LABELS = {
    "native-bridge": "Android app",
    "ua-heuristic": "Browser user agent",
    "url-override": "URL override (forced)",
  };

  function _renderDeviceAndAbout() {
    // Device section (read-only)
    const profile = typeof HardwareProfile !== "undefined" ? HardwareProfile.current : null;
    const profileRow = document.getElementById("deviceProfileRow");
    const methodRow = document.getElementById("deviceMethodRow");
    const hardwareRow = document.getElementById("deviceHardwareRow");
    const fallbackNote = document.getElementById("deviceFallbackNote");
    const profileNameEl = document.getElementById("deviceProfileName");
    const methodEl = document.getElementById("deviceDetectionMethod");
    const hardwareEl = document.getElementById("deviceHardwareValue");

    if (profile) {
      const isSpecific = profile.id && profile.id !== "default";
      if (isSpecific) {
        if (profileRow) profileRow.hidden = false;
        if (methodRow) methodRow.hidden = false;
        if (fallbackNote) fallbackNote.hidden = true;
        if (profileNameEl) profileNameEl.textContent = profile.name || profile.id;
        if (methodEl) methodEl.textContent = DETECTION_LABELS[profile.source] || profile.source || "Unknown";
      } else {
        if (profileRow) profileRow.hidden = true;
        if (methodRow) methodRow.hidden = true;
        if (fallbackNote) fallbackNote.hidden = false;
      }

      const hwParts = [profile.manufacturer, profile.model]
        .map(v => (typeof v === "string" ? v.trim() : ""))
        .filter(Boolean);
      if (hardwareRow && hardwareEl) {
        if (hwParts.length > 0) {
          hardwareEl.textContent = hwParts.join(" ");
          hardwareRow.hidden = false;
        } else {
          hardwareRow.hidden = true;
        }
      }
    }

    // About section (version + web link or Android QR)
    const versionEl = document.getElementById("appVersionValue");
    if (versionEl) {
      const ver = typeof window.APP_VERSION === "string" && window.APP_VERSION ? window.APP_VERSION : "0.0.0";
      const channel = window.BUILD_CHANNEL === "release" ? "release" : "dev";
      versionEl.textContent = channel === "release" ? `v${ver}` : `v${ver}-dev`;
    }

    const repoContainer = document.getElementById("repoLinkContainer");
    if (repoContainer) {
      repoContainer.textContent = "";
      if (typeof window.DeviceProfile !== "undefined") {
        const urlText = document.createElement("p");
        urlText.className = "settings-repo-url";
        urlText.textContent = REPO_URL;

        const qrWrap = document.createElement("div");
        qrWrap.className = "settings-qr";

        const qrImg = document.createElement("img");
        qrImg.src = "assets/repo-qr.svg";
        qrImg.alt = "QR code for the project repository";
        qrImg.width = 108;
        qrImg.height = 108;

        qrWrap.appendChild(qrImg);
        repoContainer.appendChild(urlText);
        repoContainer.appendChild(qrWrap);
      } else {
        const link = document.createElement("a");
        link.id = "repoLink";
        link.className = "settings-repo-link";
        link.href = REPO_URL;
        link.target = "_blank";
        link.rel = "noopener";
        link.textContent = "github.com/abunnyuk/generative-sonic-mandala";
        repoContainer.appendChild(link);
      }
    }
  }

  function init() {
    _panel = document.getElementById("settingsPanel");
    _btn = document.getElementById("settingsBtn");
    _closeBtn = document.getElementById("settingsCloseBtn");

    _syncControlsFromState();
    _renderDeviceAndAbout();
    _bindControls();

    _btn?.addEventListener("click", () => (_open ? close() : open()));
    _closeBtn?.addEventListener("click", () => close());

    // Outside tap/click (bubble phase on document: runs after canvas pointerdown
    // suppresses impulse, and before window pointerdown restarts HudCtrl timer).
    document.addEventListener("pointerdown", e => {
      if (!_open || !_panel) return;
      if (_panel.contains(e.target) || (_btn && _btn.contains(e.target))) return;
      close({ returnFocus: true });
    });
  }

  return {
    SETTINGS_REGISTRY,
    init,
    open,
    close,
    isOpen: () => _open,
    loadSetting,
    saveSetting,
    restorePersistedState,
    syncThemeUI,
  };
})();

window.SettingsCtrl = SettingsCtrl;
window.SETTINGS_REGISTRY = SettingsCtrl.SETTINGS_REGISTRY;

/**
 * G1087 Hydra Planimeter
 * Planimeter-wheel physics puzzle set in a braided delta aqueduct.
 * Uses the Shoelace Formula with conversion scale = 1000 (1000 px^2 = 1.00 unit).
 */
(function () {
  "use strict";

  const CANVAS_WIDTH = 900;
  const CANVAS_HEIGHT = 540;
  const AREA_SCALE = 1000;
  const MIN_SEAL_POINTS = 3;
  const MIN_SEAL_AREA = 0.25;
  const MIN_POINT_DIST = 4;
  const WHEEL_RADIUS = 19;
  const STORAGE_PROGRESS_KEY = "hydraUnlockedLevel_v2";
  const STORAGE_SETTINGS_KEY = "hydra_planimeter_settings_v1";

  /* ------------------------------------------------------------------
   * Level Definitions (5 sequential sectors)
   * ------------------------------------------------------------------ */
  const LEVELS = [
    {
      id: 1,
      name: "Training Basin",
      difficulty: "Easy",
      targetArea: 10,
      timeLimit: 180,
      description: "Wide calm aqueduct basin ideal for mastering shoelace tracing.",
      start: { x: 180, y: 270 },
      obstacles: [
        { type: "circle", x: 450, y: 270, r: 34, label: "Pier" },
        { type: "rect", x: 64, y: 64, w: 68, h: 48 },
        { type: "rect", x: 768, y: 428, w: 68, h: 48 }
      ],
      channels: [
        { points: [[0, 140], [260, 120], [620, 130], [900, 150]], width: 92 },
        { points: [[0, 400], [320, 420], [680, 400], [900, 390]], width: 88 }
      ]
    },
    {
      id: 2,
      name: "Curved Canal",
      difficulty: "Easy",
      targetArea: 15,
      timeLimit: 210,
      description: "Sweep around sweeping stone baffles inside the curved canal.",
      start: { x: 120, y: 270 },
      obstacles: [
        { type: "rect", x: 250, y: 120, w: 46, h: 190 },
        { type: "rect", x: 520, y: 230, w: 46, h: 200 },
        { type: "circle", x: 730, y: 150, r: 38 }
      ],
      channels: [
        { points: [[0, 100], [220, 90], [450, 260], [680, 420], [900, 400]], width: 96 },
        { points: [[0, 420], [260, 410], [470, 240], [720, 100], [900, 120]], width: 84 }
      ]
    },
    {
      id: 3,
      name: "Twin Reservoir",
      difficulty: "Medium",
      targetArea: 20,
      timeLimit: 240,
      description: "Two interconnected basins split by a central sluice embankment.",
      start: { x: 160, y: 270 },
      obstacles: [
        { type: "rect", x: 425, y: 20, w: 50, h: 175 },
        { type: "rect", x: 425, y: 345, w: 50, h: 175 },
        { type: "circle", x: 230, y: 165, r: 30, baseX: 230, baseY: 165, axis: "y", range: 55, speed: 0.9, phase: 0 },
        { type: "circle", x: 670, y: 375, r: 30, baseX: 670, baseY: 375, axis: "y", range: 55, speed: 0.9, phase: Math.PI },
        { type: "rect", x: 650, y: 110, w: 92, h: 36 }
      ],
      channels: [
        { points: [[0, 270], [450, 270], [900, 270]], width: 130 },
        { points: [[220, 0], [220, 540]], width: 80 },
        { points: [[680, 0], [680, 540]], width: 80 }
      ]
    },
    {
      id: 4,
      name: "Braided Delta",
      difficulty: "Hard",
      targetArea: 30,
      timeLimit: 300,
      description: "Complex braided aqueduct with piers and islands. Trace efficiently!",
      start: { x: 96, y: 270 },
      obstacles: [
        { type: "circle", x: 240, y: 150, r: 34, baseX: 240, baseY: 150, axis: "y", range: 60, speed: 1.15, phase: 0 },
        { type: "circle", x: 240, y: 390, r: 34, baseX: 240, baseY: 390, axis: "y", range: 60, speed: 1.15, phase: Math.PI },
        { type: "rect", x: 370, y: 225, w: 120, h: 90 },
        { type: "circle", x: 620, y: 130, r: 32, baseX: 620, baseY: 130, axis: "x", range: 65, speed: 1.25, phase: 0.5 },
        { type: "circle", x: 620, y: 410, r: 32, baseX: 620, baseY: 410, axis: "x", range: 65, speed: 1.25, phase: 3.64 },
        { type: "rect", x: 750, y: 210, w: 42, h: 120 }
      ],
      channels: [
        { points: [[0, 120], [320, 95], [580, 180], [900, 100]], width: 86 },
        { points: [[0, 270], [280, 270], [600, 270], [900, 270]], width: 100 },
        { points: [[0, 420], [320, 445], [580, 360], [900, 440]], width: 86 }
      ]
    },
    {
      id: 5,
      name: "Abyssal Lockworks",
      difficulty: "Hard",
      targetArea: 40,
      timeLimit: 300,
      description: "Final gauntlet of narrow sluice gates and staggered concrete piers. Plan every loop carefully!",
      start: { x: 76, y: 270 },
      obstacles: [
        { type: "circle", x: 190, y: 120, r: 30, baseX: 190, baseY: 120, axis: "y", range: 52, speed: 1.35, phase: 0 },
        { type: "circle", x: 190, y: 420, r: 30, baseX: 190, baseY: 420, axis: "y", range: 52, speed: 1.35, phase: Math.PI },
        { type: "rect", x: 265, y: 205, w: 46, h: 130 },
        { type: "rect", x: 420, y: 40, w: 48, h: 145 },
        { type: "rect", x: 420, y: 355, w: 48, h: 145 },
        { type: "circle", x: 444, y: 270, r: 26, baseX: 444, baseY: 270, axis: "x", range: 70, speed: 1.5, phase: 0 },
        { type: "rect", x: 585, y: 195, w: 46, h: 150 },
        { type: "circle", x: 720, y: 115, r: 34, baseX: 720, baseY: 115, axis: "y", range: 48, speed: 1.45, phase: 1.2 },
        { type: "circle", x: 720, y: 425, r: 34, baseX: 720, baseY: 425, axis: "y", range: 48, speed: 1.45, phase: 4.34 },
        { type: "rect", x: 790, y: 230, w: 42, h: 80 }
      ],
      channels: [
        { points: [[0, 100], [280, 80], [450, 220], [640, 85], [900, 110]], width: 78 },
        { points: [[0, 270], [300, 270], [600, 270], [900, 270]], width: 82 },
        { points: [[0, 440], [280, 460], [450, 320], [640, 455], [900, 430]], width: 78 }
      ]
    }
  ];

  /* ------------------------------------------------------------------
   * Shoelace Formula Math Utilities
   * ------------------------------------------------------------------ */
  function isValidPoint(p) {
    return p !== null && typeof p === "object" && Number.isFinite(p.x) && Number.isFinite(p.y);
  }

  function computeSignedAreaPx(points) {
    if (!Array.isArray(points) || points.length < 3) return 0;

    // Filter invalid points without mutating the original trace array
    const clean = [];
    for (let i = 0; i < points.length; i++) {
      const p = points[i];
      if (!isValidPoint(p)) continue;
      if (clean.length > 0) {
        const prev = clean[clean.length - 1];
        if (Math.hypot(p.x - prev.x, p.y - prev.y) < 1e-6) continue;
      }
      clean.push(p);
    }

    // Prevent duplicate closing segment when last point equals first point
    if (clean.length >= 2) {
      const first = clean[0];
      const last = clean[clean.length - 1];
      if (Math.hypot(last.x - first.x, last.y - first.y) < 1e-6) {
        clean.pop();
      }
    }

    if (clean.length < 3) return 0;

    let sum = 0;
    for (let i = 0; i < clean.length; i++) {
      const p1 = clean[i];
      const p2 = clean[(i + 1) % clean.length];
      sum += p1.x * p2.y - p2.x * p1.y;
    }
    return sum * 0.5;
  }

  function computeAreaMetrics(points) {
    const signedPx = computeSignedAreaPx(points);
    const absPx = Math.abs(signedPx);
    const units = absPx / AREA_SCALE;
    const signedUnits = signedPx / AREA_SCALE;
    let orientation = "--";
    if (absPx > 25) {
      // In Canvas 2D (+Y down): positive shoelace sum corresponds to clockwise (CW)
      orientation = signedPx > 0 ? "CW (+)" : "CCW (-)";
    }
    return { signedPx, absPx, units, signedUnits, orientation };
  }

  function polygonCentroid(points) {
    if (!points.length) return { x: CANVAS_WIDTH / 2, y: CANVAS_HEIGHT / 2 };
    let sx = 0;
    let sy = 0;
    for (let i = 0; i < points.length; i++) {
      sx += points[i].x;
      sy += points[i].y;
    }
    return { x: sx / points.length, y: sy / points.length };
  }

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function dist(a, b) {
    return Math.hypot(a.x - b.x, a.y - b.y);
  }

  /* ------------------------------------------------------------------
   * Persistent Storage (Progress & Settings)
   * ------------------------------------------------------------------ */
  function defaultProgress() {
    return {
      unlockedLevel: 1,
      completed: {},
      bestTimes: {},
      bestMoves: {}
    };
  }

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_PROGRESS_KEY);
      if (!raw) return defaultProgress();
      // Support both plain integer ("2") and structured JSON under hydraUnlockedLevel_v2
      const asNum = Number(raw);
      if (Number.isFinite(asNum) && asNum >= 1) {
        return {
          unlockedLevel: clamp(Math.floor(asNum), 1, LEVELS.length),
          completed: {},
          bestTimes: {},
          bestMoves: {}
        };
      }
      const parsed = JSON.parse(raw);
      return {
        unlockedLevel: clamp(Math.floor(Number(parsed.unlockedLevel) || 1), 1, LEVELS.length),
        completed: parsed.completed && typeof parsed.completed === "object" ? parsed.completed : {},
        bestTimes: parsed.bestTimes && typeof parsed.bestTimes === "object" ? parsed.bestTimes : {},
        bestMoves: parsed.bestMoves && typeof parsed.bestMoves === "object" ? parsed.bestMoves : {}
      };
    } catch {
      return defaultProgress();
    }
  }

  function saveProgress() {
    try {
      localStorage.setItem(STORAGE_PROGRESS_KEY, JSON.stringify(state.progress));
    } catch {
      // Ignore storage quota errors
    }
  }

  function defaultSettings() {
    return {
      sfx: true,
      grid: true,
      preview: true,
      speed: 180
    };
  }

  function loadSettings() {
    try {
      const raw = localStorage.getItem(STORAGE_SETTINGS_KEY);
      if (!raw) return defaultSettings();
      const parsed = JSON.parse(raw);
      return {
        sfx: parsed.sfx !== false,
        grid: parsed.grid !== false,
        preview: parsed.preview !== false,
        speed: clamp(Number(parsed.speed) || 180, 120, 300)
      };
    } catch {
      return defaultSettings();
    }
  }

  function saveSettings() {
    try {
      localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(state.settings));
    } catch {
      // Ignore storage quota errors
    }
  }

  /* ------------------------------------------------------------------
   * DOM References
   * ------------------------------------------------------------------ */
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  const screens = {
    home: document.getElementById("screen-home"),
    instructions: document.getElementById("screen-instructions"),
    levels: document.getElementById("screen-levels"),
    settings: document.getElementById("screen-settings"),
    game: document.getElementById("screen-game")
  };

  const overlays = {
    pause: document.getElementById("overlay-pause"),
    victory: document.getElementById("overlay-victory"),
    failure: document.getElementById("overlay-failure")
  };

  const ui = {
    homeUnlocked: document.getElementById("home-unlocked-count"),
    homeCompleted: document.getElementById("home-completed-count"),
    levelGrid: document.getElementById("level-grid"),
    hudLevel: document.getElementById("hud-level"),
    hudTimer: document.getElementById("hud-timer"),
    hudMoves: document.getElementById("hud-moves"),
    hudArea: document.getElementById("hud-area"),
    hudLiveArea: document.getElementById("hud-live-area"),
    hudOrientation: document.getElementById("hud-orientation"),
    progressFill: document.getElementById("area-progress-fill"),
    toast: document.getElementById("toast"),
    victorySubtitle: document.getElementById("victory-subtitle"),
    victoryArea: document.getElementById("victory-area"),
    victoryTime: document.getElementById("victory-time"),
    victoryMoves: document.getElementById("victory-moves"),
    victoryNextBtn: document.getElementById("btn-victory-next"),
    failureSubtitle: document.getElementById("failure-subtitle"),
    failureArea: document.getElementById("failure-area"),
    failureTarget: document.getElementById("failure-target"),
    failureMoves: document.getElementById("failure-moves"),
    settingSfx: document.getElementById("setting-sfx"),
    settingGrid: document.getElementById("setting-grid"),
    settingPreview: document.getElementById("setting-preview"),
    statusSfx: document.getElementById("status-sfx"),
    statusGrid: document.getElementById("status-grid"),
    statusPreview: document.getElementById("status-preview"),
    settingSpeed: document.getElementById("setting-speed"),
    settingSpeedValue: document.getElementById("setting-speed-value")
  };

  /* ------------------------------------------------------------------
   * Game State
   * ------------------------------------------------------------------ */
  const state = {
    screen: "home",
    mode: "idle", // idle | playing | paused | victory | failure
    levelIndex: 0,
    level: LEVELS[0],
    progress: loadProgress(),
    settings: loadSettings(),
    wheel: { x: 180, y: 270, vx: 0, vy: 0, angle: 0, bumpFlash: 0 },
    activeTrace: [],
    committedPolygons: [],
    committedArea: 0,
    moves: 0,
    timeLeft: 180,
    lastWarnSecond: -1,
    keys: new Set(),
    isDragging: false,
    particles: [],
    ripples: [],
    wakeTrail: [],
    floatingTexts: [],
    waterTime: 0,
    lastFrameTime: 0,
    rafId: null,
    toastTimer: null
  };

  /* ------------------------------------------------------------------
   * UI Helpers
   * ------------------------------------------------------------------ */
  function showToast(message, type = "info") {
    ui.toast.textContent = message;
    ui.toast.className = "toast show" + (type === "error" ? " error" : type === "success" ? " success" : "");
    if (state.toastTimer) clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => {
      ui.toast.classList.remove("show");
    }, 1800);
  }

  function showOverlay(name) {
    Object.entries(overlays).forEach(([key, el]) => {
      el.classList.toggle("active", key === name);
    });
  }

  function showScreen(name) {
    state.screen = name;
    Object.entries(screens).forEach(([key, el]) => {
      el.classList.toggle("active", key === name);
    });
    if (name !== "game") {
      state.mode = "idle";
      state.keys.clear();
      state.isDragging = false;
      showOverlay(null);
    }
    if (name === "home") updateHomeStats();
    if (name === "levels") renderLevelSelection();
  }

  function updateHomeStats() {
    const completedCount = Object.keys(state.progress.completed).filter((k) => state.progress.completed[k]).length;
    ui.homeUnlocked.textContent = `${state.progress.unlockedLevel} / ${LEVELS.length}`;
    ui.homeCompleted.textContent = `${completedCount} / ${LEVELS.length}`;
  }

  function renderLevelSelection() {
    ui.levelGrid.innerHTML = "";
    LEVELS.forEach((lvl, idx) => {
      const unlocked = lvl.id <= state.progress.unlockedLevel;
      const done = Boolean(state.progress.completed[lvl.id]);
      const card = document.createElement("article");
      const statusClass = done ? "completed" : unlocked ? "unlocked" : "locked";
      card.className = `level-card ${statusClass}`;

      const diffClass =
        lvl.difficulty === "Easy"
          ? "badge-easy"
          : lvl.difficulty === "Medium"
          ? "badge-medium"
          : "badge-hard";

      const statusBadge = done
        ? `<span class="level-status-pill status-completed">&#10003; Completed</span>`
        : unlocked
        ? `<span class="level-status-pill status-unlocked">&#9654; Unlocked</span>`
        : `<span class="level-status-pill status-locked">&#128274; Locked</span>`;

      const bestText = done
        ? `Best: ${state.progress.bestTimes[lvl.id] || 0}s left • ${state.progress.bestMoves[lvl.id] || 0} moves`
        : unlocked
        ? "Ready to survey"
        : "Complete previous sector to unlock";

      card.innerHTML = `
        <div class="level-card-top">
          <div>
            <span class="level-num">Sector 0${lvl.id}</span>
            <h3 class="level-name">${lvl.name}</h3>
          </div>
          <span class="badge ${diffClass}">${lvl.difficulty}</span>
        </div>
        <p class="level-desc">${lvl.description}</p>
        <div class="level-meta">
          <span>Target: <strong>${lvl.targetArea}</strong></span>
          <span>Time: <strong>${lvl.timeLimit}s</strong></span>
          ${statusBadge}
        </div>
        <div class="level-card-footer">
          <span class="level-best">${bestText}</span>
          <button class="btn ${done ? "btn-teal" : unlocked ? "btn-primary" : "btn-secondary"} btn-sm" type="button" ${
        unlocked ? "" : "disabled"
      } data-level-idx="${idx}">${done ? "Replay" : unlocked ? "Start" : "Locked"}</button>
        </div>
      `;

      const btn = card.querySelector("button[data-level-idx]");
      if (btn && unlocked) {
        btn.addEventListener("click", () => {
          HydraSound.unlock();
          HydraSound.playClick();
          startLevel(idx);
        });
      }

      ui.levelGrid.appendChild(card);
    });
  }

  function updateToggleBadge(el, isOn) {
    if (!el) return;
    el.textContent = isOn ? "ON" : "OFF";
    el.classList.toggle("on", Boolean(isOn));
  }

  function applySettingsToUI() {
    ui.settingSfx.checked = state.settings.sfx;
    ui.settingGrid.checked = state.settings.grid;
    ui.settingPreview.checked = state.settings.preview;
    updateToggleBadge(ui.statusSfx, state.settings.sfx);
    updateToggleBadge(ui.statusGrid, state.settings.grid);
    updateToggleBadge(ui.statusPreview, state.settings.preview);
    ui.settingSpeed.value = String(state.settings.speed);
    ui.settingSpeedValue.textContent = String(state.settings.speed);
    HydraSound.setEnabled(state.settings.sfx);
  }

  function updateHUD() {
    const liveMetrics = computeAreaMetrics(state.activeTrace);
    const committed = state.committedArea;
    const previewTotal = committed + (state.activeTrace.length >= 3 ? liveMetrics.units : 0);
    const target = state.level.targetArea;
    const pct = clamp((committed / target) * 100, 0, 100);

    ui.hudLevel.textContent = `${state.level.id}. ${state.level.name}`;
    ui.hudTimer.textContent = `${Math.max(0, Math.ceil(state.timeLeft))}s`;
    ui.hudTimer.className = "hud-value " + (state.timeLeft <= 20 ? "danger" : state.timeLeft <= 45 ? "warning" : "cyan");
    ui.hudMoves.textContent = String(state.moves);
    ui.hudArea.textContent = `${committed.toFixed(2)} / ${target}`;
    ui.hudArea.className = "hud-value " + (committed >= target ? "success" : "cyan");
    ui.hudLiveArea.textContent =
      state.activeTrace.length >= 3
        ? `+${liveMetrics.units.toFixed(2)} (${previewTotal.toFixed(2)})`
        : "0.00";
    ui.hudOrientation.textContent = liveMetrics.orientation;
    ui.progressFill.style.width = `${pct}%`;
  }

  /* ------------------------------------------------------------------
   * Level Lifecycle
   * ------------------------------------------------------------------ */
  function startLevel(index) {
    const safeIdx = clamp(index, 0, LEVELS.length - 1);
    const targetLevel = LEVELS[safeIdx];
    // Strict sequential unlock guard: locked levels cannot start gameplay
    if (targetLevel.id > state.progress.unlockedLevel) {
      HydraSound.playError();
      showToast(`Sector ${targetLevel.id} is locked. Complete Sector ${targetLevel.id - 1} first.`, "error");
      return;
    }
    state.levelIndex = safeIdx;
    state.level = targetLevel;
    // Reset moving obstacles to their starting coordinates
    for (const obs of state.level.obstacles) {
      if (typeof obs.baseX === "number") obs.x = obs.baseX;
      if (typeof obs.baseY === "number") obs.y = obs.baseY;
    }
    state.lastFrameTime = performance.now();
    state.wheel = {
      x: state.level.start.x,
      y: state.level.start.y,
      vx: 0,
      vy: 0,
      angle: 0,
      bumpFlash: 0
    };
    state.activeTrace = [];
    state.committedPolygons = [];
    state.committedArea = 0;
    state.moves = 0;
    state.timeLeft = state.level.timeLimit;
    state.lastWarnSecond = -1;
    state.keys.clear();
    state.isDragging = false;
    state.particles = [];
    state.ripples = [];
    state.wakeTrail = [];
    state.floatingTexts = [];
    state.mode = "playing";

    showScreen("game");
    showOverlay(null);
    updateHUD();
    showToast(`Sector ${state.level.id}: ${state.level.name} — Target ${state.level.targetArea}`, "info");
  }

  function pauseGame() {
    if (state.mode !== "playing") return;
    state.mode = "paused";
    state.keys.clear();
    state.isDragging = false;
    showOverlay("pause");
    HydraSound.playClick();
  }

  function resumeGame() {
    if (state.mode !== "paused") return;
    state.mode = "playing";
    state.lastFrameTime = performance.now();
    showOverlay(null);
    HydraSound.playClick();
  }

  function togglePause() {
    if (state.mode === "playing") pauseGame();
    else if (state.mode === "paused") resumeGame();
  }

  function triggerVictory() {
    state.mode = "victory";
    state.keys.clear();
    state.isDragging = false;
    HydraSound.playVictory();

    const lvlId = state.level.id;
    const timeLeftInt = Math.max(0, Math.ceil(state.timeLeft));
    state.progress.completed[lvlId] = true;
    if (lvlId < LEVELS.length && state.progress.unlockedLevel <= lvlId) {
      state.progress.unlockedLevel = lvlId + 1;
    }
    if (!state.progress.bestTimes[lvlId] || timeLeftInt > state.progress.bestTimes[lvlId]) {
      state.progress.bestTimes[lvlId] = timeLeftInt;
    }
    if (!state.progress.bestMoves[lvlId] || state.moves < state.progress.bestMoves[lvlId]) {
      state.progress.bestMoves[lvlId] = state.moves;
    }
    saveProgress();

    ui.victoryArea.textContent = `${state.committedArea.toFixed(2)} / ${state.level.targetArea}`;
    ui.victoryTime.textContent = `${timeLeftInt}s`;
    ui.victoryMoves.textContent = String(state.moves);

    const hasNext = state.levelIndex < LEVELS.length - 1;
    ui.victoryNextBtn.style.display = hasNext ? "inline-flex" : "none";
    ui.victorySubtitle.textContent = hasNext
      ? `Sector ${lvlId + 1} (${LEVELS[state.levelIndex + 1].name}) unlocked!`
      : "All braided delta sectors surveyed! Outstanding work.";

    showOverlay("victory");
  }

  function triggerFailure() {
    state.mode = "failure";
    state.keys.clear();
    state.isDragging = false;
    HydraSound.playFailure();

    ui.failureArea.textContent = state.committedArea.toFixed(2);
    ui.failureTarget.textContent = String(state.level.targetArea);
    ui.failureMoves.textContent = String(state.moves);
    ui.failureSubtitle.textContent = "Time expired before reaching the target enclosed area.";
    showOverlay("failure");
  }

  /* ------------------------------------------------------------------
   * Tracing, Sealing & Clear Effects
   * ------------------------------------------------------------------ */
  function appendTracePoint(x, y) {
    const target = { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
    const len = state.activeTrace.length;
    if (len === 0) {
      state.activeTrace.push(target);
      HydraSound.playPoint();
      return true;
    }

    const last = state.activeTrace[len - 1];
    const d = dist(last, target);
    // Ignore stationary or sub-threshold jitter
    if (d < MIN_POINT_DIST) return false;

    // Smoothly interpolate every ~4px in chronological order
    const steps = Math.max(1, Math.floor(d / MIN_POINT_DIST));
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const px = Math.round((last.x + (target.x - last.x) * t) * 10) / 10;
      const py = Math.round((last.y + (target.y - last.y) * t) * 10) / 10;
      const prev = state.activeTrace[state.activeTrace.length - 1];
      if (!prev || dist(prev, { x: px, y: py }) >= MIN_POINT_DIST * 0.9) {
        state.activeTrace.push({ x: px, y: py });
      }
    }

    state.moves += 1;
    state.wakeTrail.push({ x: target.x, y: target.y, life: 1.0 });
    if (state.wakeTrail.length > 18) state.wakeTrail.shift();
    HydraSound.playMoveTick();
    if (state.ripples.length < 24) {
      state.ripples.push({ x: target.x, y: target.y, r: 4, maxR: 26, alpha: 0.45 });
    }
    return true;
  }

  function sealBoundary() {
    if (state.mode !== "playing") return;

    // Prevent repeated sealing when there is no valid active trace
    if (state.activeTrace.length < MIN_SEAL_POINTS) {
      HydraSound.playError();
      showToast(`Need at least ${MIN_SEAL_POINTS} trace points to seal.`, "error");
      return;
    }

    const metrics = computeAreaMetrics(state.activeTrace);
    if (metrics.units < MIN_SEAL_AREA) {
      HydraSound.playError();
      showToast(`Area too small (${metrics.units.toFixed(2)}). Trace a wider loop.`, "error");
      return;
    }

    const polyPoints = state.activeTrace.map((p) => ({ x: p.x, y: p.y }));
    const center = polygonCentroid(polyPoints);

    state.committedPolygons.push({
      points: polyPoints,
      area: metrics.units,
      signedArea: metrics.signedUnits,
      orientation: metrics.orientation,
      flash: 1.0
    });

    // Update committed area cleanly without double counting
    state.committedArea = state.committedPolygons.reduce((sum, poly) => sum + poly.area, 0);

    // Clear active trace immediately to prevent repeated sealing of the same loop
    state.activeTrace = [];

    // Visual & audio feedback
    spawnBurst(center.x, center.y, metrics.signedPx > 0 ? "#38e8f5" : "#2ce8a2", 22);
    state.floatingTexts.push({
      x: center.x,
      y: center.y,
      text: `+${metrics.units.toFixed(2)} (${metrics.signedPx > 0 ? "CW" : "CCW"})`,
      color: "#2ce8a2",
      life: 1.5
    });
    HydraSound.playSeal(metrics.signedPx);
    showToast(`Sealed +${metrics.units.toFixed(2)} units • Total: ${state.committedArea.toFixed(2)}`, "success");
    updateHUD();

    if (state.committedArea >= state.level.targetArea) {
      setTimeout(() => {
        if (state.mode === "playing") triggerVictory();
      }, 360);
    }
  }

  function clearActiveTrace() {
    if (state.mode !== "playing") return;
    if (state.activeTrace.length === 0) {
      showToast("No active trace to clear.", "info");
      return;
    }

    // Spawn cyan dissolve particles along the cleared active trace
    const step = Math.max(1, Math.floor(state.activeTrace.length / 18));
    for (let i = 0; i < state.activeTrace.length; i += step) {
      const p = state.activeTrace[i];
      spawnBurst(p.x, p.y, "#38e8f5", 2);
    }

    // Remove ONLY the active unsealed trace; committedPolygons remain untouched
    state.activeTrace = [];
    HydraSound.playClear();
    showToast("Active trace cleared (committed area kept).", "info");
    updateHUD();
  }

  function spawnBurst(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 40 + Math.random() * 110;
      state.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 2 + Math.random() * 2.8,
        color,
        life: 0.5 + Math.random() * 0.45,
        maxLife: 0.95
      });
    }
  }

  /* ------------------------------------------------------------------
   * Collision Detection
   * ------------------------------------------------------------------ */
  function resolveCollisions(pos) {
    let hit = false;

    // Canvas bounds
    if (pos.x < WHEEL_RADIUS + 4) {
      pos.x = WHEEL_RADIUS + 4;
      hit = true;
    } else if (pos.x > CANVAS_WIDTH - WHEEL_RADIUS - 4) {
      pos.x = CANVAS_WIDTH - WHEEL_RADIUS - 4;
      hit = true;
    }
    if (pos.y < WHEEL_RADIUS + 4) {
      pos.y = WHEEL_RADIUS + 4;
      hit = true;
    } else if (pos.y > CANVAS_HEIGHT - WHEEL_RADIUS - 4) {
      pos.y = CANVAS_HEIGHT - WHEEL_RADIUS - 4;
      hit = true;
    }

    // Level obstacles
    for (const obs of state.level.obstacles) {
      if (obs.type === "circle") {
        const dx = pos.x - obs.x;
        const dy = pos.y - obs.y;
        const d = Math.hypot(dx, dy);
        const minD = obs.r + WHEEL_RADIUS;
        if (d < minD) {
          const nx = d > 0.0001 ? dx / d : 1;
          const ny = d > 0.0001 ? dy / d : 0;
          pos.x = obs.x + nx * minD;
          pos.y = obs.y + ny * minD;
          hit = true;
        }
      } else if (obs.type === "rect") {
        if (obs.angle) {
          // Oriented bounding box (angled barrier) collision in local space
          const cx = obs.x + obs.w * 0.5;
          const cy = obs.y + obs.h * 0.5;
          const cos = Math.cos(-obs.angle);
          const sin = Math.sin(-obs.angle);
          const relX = pos.x - cx;
          const relY = pos.y - cy;
          const localX = relX * cos - relY * sin;
          const localY = relX * sin + relY * cos;

          const hw = obs.w * 0.5;
          const hh = obs.h * 0.5;
          const closestX = clamp(localX, -hw, hw);
          const closestY = clamp(localY, -hh, hh);
          const dx = localX - closestX;
          const dy = localY - closestY;
          const dSq = dx * dx + dy * dy;

          if (dSq < WHEEL_RADIUS * WHEEL_RADIUS) {
            const d = Math.sqrt(dSq);
            let pushLX = 0;
            let pushLY = 0;
            if (d > 0.0001) {
              const push = WHEEL_RADIUS - d;
              pushLX = (dx / d) * push;
              pushLY = (dy / d) * push;
            } else {
              // Center inside box: push out along nearest face
              const overlapX = hw - Math.abs(localX) + WHEEL_RADIUS;
              const overlapY = hh - Math.abs(localY) + WHEEL_RADIUS;
              if (overlapX < overlapY) pushLX = localX < 0 ? -overlapX : overlapX;
              else pushLY = localY < 0 ? -overlapY : overlapY;
            }
            const wCos = Math.cos(obs.angle);
            const wSin = Math.sin(obs.angle);
            pos.x += pushLX * wCos - pushLY * wSin;
            pos.y += pushLX * wSin + pushLY * wCos;
            hit = true;
          }
        } else {
          const closestX = clamp(pos.x, obs.x, obs.x + obs.w);
          const closestY = clamp(pos.y, obs.y, obs.y + obs.h);
          const dx = pos.x - closestX;
          const dy = pos.y - closestY;
          const dSq = dx * dx + dy * dy;
          if (dSq < WHEEL_RADIUS * WHEEL_RADIUS) {
            const d = Math.sqrt(dSq);
            if (d > 0.0001) {
              const push = WHEEL_RADIUS - d;
              pos.x += (dx / d) * push;
              pos.y += (dy / d) * push;
            } else {
              const overlapL = pos.x - obs.x + WHEEL_RADIUS;
              const overlapR = obs.x + obs.w - pos.x + WHEEL_RADIUS;
              const overlapT = pos.y - obs.y + WHEEL_RADIUS;
              const overlapB = obs.y + obs.h - pos.y + WHEEL_RADIUS;
              const minO = Math.min(overlapL, overlapR, overlapT, overlapB);
              if (minO === overlapL) pos.x -= overlapL;
              else if (minO === overlapR) pos.x += overlapR;
              else if (minO === overlapT) pos.y -= overlapT;
              else pos.y += overlapB;
            }
            hit = true;
          }
        }
      } else if (obs.type === "segment") {
        // Capsule / angled barrier segment collision
        const abx = obs.x2 - obs.x1;
        const aby = obs.y2 - obs.y1;
        const abLenSq = abx * abx + aby * aby;
        const t = abLenSq > 0.0001 ? clamp(((pos.x - obs.x1) * abx + (pos.y - obs.y1) * aby) / abLenSq, 0, 1) : 0;
        const cx = obs.x1 + abx * t;
        const cy = obs.y1 + aby * t;
        const dx = pos.x - cx;
        const dy = pos.y - cy;
        const d = Math.hypot(dx, dy);
        const minD = (obs.thickness ? obs.thickness * 0.5 : 6) + WHEEL_RADIUS;
        if (d < minD) {
          const nx = d > 0.0001 ? dx / d : 0;
          const ny = d > 0.0001 ? dy / d : -1;
          pos.x = cx + nx * minD;
          pos.y = cy + ny * minD;
          hit = true;
        }
      }
    }

    return hit;
  }

  /* ------------------------------------------------------------------
   * Input Handling (Single-binding, no duplicates)
   * ------------------------------------------------------------------ */
  function configureCanvasResolution() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.round(CANVAS_WIDTH * dpr);
    const targetH = Math.round(CANVAS_HEIGHT * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function getCanvasCoords(evt) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return { x: state.wheel.x, y: state.wheel.y };
    const scaleX = CANVAS_WIDTH / rect.width;
    const scaleY = CANVAS_HEIGHT / rect.height;
    return {
      x: clamp((evt.clientX - rect.left) * scaleX, 0, CANVAS_WIDTH),
      y: clamp((evt.clientY - rect.top) * scaleY, 0, CANVAS_HEIGHT)
    };
  }

  function handlePointerDown(evt) {
    if (state.mode !== "playing") return;
    HydraSound.unlock();
    state.isDragging = true;
    canvas.setPointerCapture?.(evt.pointerId);
    const p = getCanvasCoords(evt);
    moveWheelToward(p.x, p.y, true);
  }

  function handlePointerMove(evt) {
    if (!state.isDragging || state.mode !== "playing") return;
    const p = getCanvasCoords(evt);
    moveWheelToward(p.x, p.y, false);
  }

  function handlePointerUp(evt) {
    if (!state.isDragging) return;
    state.isDragging = false;
    canvas.releasePointerCapture?.(evt.pointerId);
  }

  function moveWheelToward(targetX, targetY, startPoint) {
    const startX = state.wheel.x;
    const startY = state.wheel.y;
    const totalDx = targetX - startX;
    const totalDy = targetY - startY;
    const totalDist = Math.hypot(totalDx, totalDy);

    const maxStep = 10;
    const steps = Math.max(1, Math.ceil(totalDist / maxStep));
    let anyHit = false;
    let moved = 0;

    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const prevX = state.wheel.x;
      const prevY = state.wheel.y;
      const pos = {
        x: clamp(startX + totalDx * t, 0, CANVAS_WIDTH),
        y: clamp(startY + totalDy * t, 0, CANVAS_HEIGHT)
      };
      const hit = resolveCollisions(pos);
      if (hit) anyHit = true;

      const stepDist = Math.hypot(pos.x - prevX, pos.y - prevY);
      state.wheel.x = pos.x;
      state.wheel.y = pos.y;
      moved += stepDist;

      if (stepDist > 0.5) {
        state.wheel.angle += stepDist * 0.14;
        appendTracePoint(state.wheel.x, state.wheel.y);
      }
      if (hit && stepDist < 0.5) break;
    }

    if (anyHit) {
      state.wheel.bumpFlash = 0.28;
      HydraSound.playBump();
    }
    if (startPoint) {
      appendTracePoint(state.wheel.x, state.wheel.y);
    }
    if (startPoint || moved > 0.5) {
      updateHUD();
    }
  }

  function handleKeyDown(evt) {
    const key = evt.key.toLowerCase();
    const navKeys = ["arrowup", "arrowdown", "arrowleft", "arrowright", " "];
    if (state.screen === "game" && navKeys.includes(key)) {
      evt.preventDefault();
    }

    if (key === "p" || key === "escape") {
      if (state.screen === "game") togglePause();
      return;
    }

    if (state.mode !== "playing") return;
    HydraSound.unlock();

    if (key === "enter") {
      evt.preventDefault();
      sealBoundary();
      return;
    }
    if (key === "c" || key === "backspace") {
      evt.preventDefault();
      clearActiveTrace();
      return;
    }
    if (key === "r") {
      startLevel(state.levelIndex);
      return;
    }

    state.keys.add(key);
  }

  function handleKeyUp(evt) {
    state.keys.delete(evt.key.toLowerCase());
  }

  /* ------------------------------------------------------------------
   * Update Loop
   * ------------------------------------------------------------------ */
  function updateMovingObstacles() {
    const t = state.waterTime;
    for (const obs of state.level.obstacles) {
      if (!obs.range || !obs.speed) continue;
      const offset = Math.sin(t * obs.speed + (obs.phase || 0)) * obs.range;
      if (obs.axis === "x") {
        obs.x = clamp(obs.baseX + offset, obs.baseX - obs.range, obs.baseX + obs.range);
      } else if (obs.axis === "y") {
        obs.y = clamp(obs.baseY + offset, obs.baseY - obs.range, obs.baseY + obs.range);
      }
    }
  }

  function update(dt) {
    state.waterTime += dt;

    if (state.mode !== "playing") {
      updateEffects(dt);
      return;
    }

    updateMovingObstacles();

    // Ensure wheel never stays overlapped if a moving obstacle slides into it
    const wheelCheck = { x: state.wheel.x, y: state.wheel.y };
    if (resolveCollisions(wheelCheck)) {
      state.wheel.x = wheelCheck.x;
      state.wheel.y = wheelCheck.y;
      state.wheel.bumpFlash = 0.2;
      HydraSound.playBump();
    }

    // Timer countdown
    state.timeLeft -= dt;
    const secLeft = Math.ceil(state.timeLeft);
    if (secLeft <= 10 && secLeft > 0 && secLeft !== state.lastWarnSecond) {
      state.lastWarnSecond = secLeft;
      HydraSound.playTimerWarn();
    }
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      updateHUD();
      triggerFailure();
      return;
    }

    // Keyboard movement with smooth aquatic velocity
    let ix = 0;
    let iy = 0;
    if (state.keys.has("w") || state.keys.has("arrowup")) iy -= 1;
    if (state.keys.has("s") || state.keys.has("arrowdown")) iy += 1;
    if (state.keys.has("a") || state.keys.has("arrowleft")) ix -= 1;
    if (state.keys.has("d") || state.keys.has("arrowright")) ix += 1;

    if (ix !== 0 || iy !== 0) {
      const mag = Math.hypot(ix, iy);
      ix /= mag;
      iy /= mag;
      const spd = state.settings.speed;
      state.wheel.vx += (ix * spd - state.wheel.vx) * Math.min(1, dt * 14);
      state.wheel.vy += (iy * spd - state.wheel.vy) * Math.min(1, dt * 14);
    } else {
      const drag = Math.pow(0.001, dt);
      state.wheel.vx *= drag;
      state.wheel.vy *= drag;
    }

    const speedMag = Math.hypot(state.wheel.vx, state.wheel.vy);
    if (speedMag > 4) {
      const pos = {
        x: state.wheel.x + state.wheel.vx * dt,
        y: state.wheel.y + state.wheel.vy * dt
      };
      const hit = resolveCollisions(pos);
      const stepDist = Math.hypot(pos.x - state.wheel.x, pos.y - state.wheel.y);
      state.wheel.x = pos.x;
      state.wheel.y = pos.y;
      state.wheel.angle += stepDist * 0.14;

      if (hit) {
        state.wheel.bumpFlash = 0.25;
        HydraSound.playBump();
      }
      if (ix !== 0 || iy !== 0) {
        appendTracePoint(state.wheel.x, state.wheel.y);
      }
    }

    if (state.wheel.bumpFlash > 0) {
      state.wheel.bumpFlash = Math.max(0, state.wheel.bumpFlash - dt);
    }

    updateEffects(dt);
    updateHUD();
  }

  function updateEffects(dt) {
    for (let i = state.committedPolygons.length - 1; i >= 0; i--) {
      if (state.committedPolygons[i].flash > 0) {
        state.committedPolygons[i].flash = Math.max(0, state.committedPolygons[i].flash - dt * 1.4);
      }
    }

    for (let i = state.wakeTrail.length - 1; i >= 0; i--) {
      state.wakeTrail[i].life -= dt * 2.2;
      if (state.wakeTrail[i].life <= 0) state.wakeTrail.splice(i, 1);
    }

    for (let i = state.ripples.length - 1; i >= 0; i--) {
      const r = state.ripples[i];
      r.r += dt * 36;
      r.alpha -= dt * 0.65;
      if (r.alpha <= 0 || r.r >= r.maxR) state.ripples.splice(i, 1);
    }

    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.94;
      p.vy *= 0.94;
      p.life -= dt;
      if (p.life <= 0) state.particles.splice(i, 1);
    }

    for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
      const f = state.floatingTexts[i];
      f.y -= dt * 28;
      f.life -= dt;
      if (f.life <= 0) state.floatingTexts.splice(i, 1);
    }
  }

  /* ------------------------------------------------------------------
   * Canvas Rendering
   * ------------------------------------------------------------------ */
  function render() {
    // Deep navy aquatic base gradient
    const bg = ctx.createRadialGradient(
      CANVAS_WIDTH * 0.5,
      CANVAS_HEIGHT * 0.45,
      40,
      CANVAS_WIDTH * 0.5,
      CANVAS_HEIGHT * 0.5,
      CANVAS_WIDTH * 0.72
    );
    bg.addColorStop(0, "#052a4f");
    bg.addColorStop(0.55, "#031936");
    bg.addColorStop(1, "#010c1f");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Braided aqueduct water channels
    drawChannels();

    // Animated water current lines
    drawWaterCurrents();

    // Measurement Grid Assistance
    if (state.settings.grid) drawGrid();

    // Ripples
    for (const r of state.ripples) {
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(56, 232, 245, ${r.alpha.toFixed(3)})`;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }

    // Committed (sealed) polygons
    drawCommittedPolygons();

    // Active unsealed trace + live area preview
    drawActiveTrace();

    // Aqueduct obstacles (piers & islands)
    drawObstacles();

    // Particles
    for (const p of state.particles) {
      const alpha = clamp(p.life / p.maxLife, 0, 1);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Glowing planimeter wheel
    drawWheel();

    // Floating area callouts
    ctx.font = "700 14px Consolas, monospace";
    ctx.textAlign = "center";
    for (const f of state.floatingTexts) {
      ctx.globalAlpha = clamp(f.life / 1.5, 0, 1);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;
  }

  function drawChannels() {
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (const ch of state.level.channels) {
      ctx.beginPath();
      ch.points.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt[0], pt[1]);
        else ctx.lineTo(pt[0], pt[1]);
      });
      ctx.strokeStyle = "rgba(14, 139, 149, 0.22)";
      ctx.lineWidth = ch.width + 10;
      ctx.stroke();

      ctx.strokeStyle = "rgba(24, 184, 192, 0.14)";
      ctx.lineWidth = ch.width - 10;
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawWaterCurrents() {
    const t = state.waterTime;
    ctx.save();

    // Subtle drifting radial caustic glow
    const glowX = CANVAS_WIDTH * (0.5 + Math.sin(t * 0.28) * 0.24);
    const glowY = CANVAS_HEIGHT * (0.48 + Math.cos(t * 0.22) * 0.16);
    const caustic = ctx.createRadialGradient(glowX, glowY, 20, glowX, glowY, 280);
    caustic.addColorStop(0, "rgba(56, 232, 245, 0.08)");
    caustic.addColorStop(0.55, "rgba(25, 195, 204, 0.03)");
    caustic.addColorStop(1, "rgba(2, 18, 41, 0)");
    ctx.fillStyle = caustic;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Layer 1: deep slow teal currents
    ctx.strokeStyle = "rgba(14, 139, 149, 0.12)";
    ctx.lineWidth = 2.2;
    for (let y = 42; y < CANVAS_HEIGHT; y += 64) {
      ctx.beginPath();
      for (let x = 0; x <= CANVAS_WIDTH; x += 36) {
        const wave = Math.sin(x * 0.012 + t * 0.85 + y * 0.03) * 8;
        if (x === 0) ctx.moveTo(x, y + wave);
        else ctx.lineTo(x, y + wave);
      }
      ctx.stroke();
    }

    // Layer 2: mid cyan wave filaments
    ctx.strokeStyle = "rgba(56, 232, 245, 0.085)";
    ctx.lineWidth = 1.4;
    for (let y = 26; y < CANVAS_HEIGHT; y += 54) {
      ctx.beginPath();
      for (let x = 0; x <= CANVAS_WIDTH; x += 30) {
        const wave =
          Math.sin(x * 0.02 + t * 1.45 + y * 0.05) * 5 +
          Math.cos(x * 0.011 - t * 0.65) * 2.5;
        if (x === 0) ctx.moveTo(x, y + wave);
        else ctx.lineTo(x, y + wave);
      }
      ctx.stroke();
    }

    // Layer 3: moving highlight flecks
    ctx.fillStyle = "rgba(150, 245, 253, 0.14)";
    for (let i = 0; i < 12; i++) {
      const fx = ((i * 89 + t * (16 + (i % 3) * 8)) % (CANVAS_WIDTH + 40)) - 20;
      const fy = ((i * 53) % (CANVAS_HEIGHT - 60)) + 30 + Math.sin(t * 1.2 + i) * 6;
      ctx.beginPath();
      ctx.ellipse(fx, fy, 12, 2, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawGrid() {
    ctx.save();
    const minorStep = 30;
    const majorStep = 90;

    // Minor 30px grid lines
    ctx.beginPath();
    ctx.strokeStyle = "rgba(56, 232, 245, 0.065)";
    ctx.lineWidth = 1;
    for (let x = minorStep; x < CANVAS_WIDTH; x += minorStep) {
      if (x % majorStep === 0) continue;
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, CANVAS_HEIGHT);
    }
    for (let y = minorStep; y < CANVAS_HEIGHT; y += minorStep) {
      if (y % majorStep === 0) continue;
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(CANVAS_WIDTH, y + 0.5);
    }
    ctx.stroke();

    // Major 90px grid lines
    ctx.beginPath();
    ctx.strokeStyle = "rgba(56, 232, 245, 0.16)";
    ctx.lineWidth = 1;
    for (let x = majorStep; x < CANVAS_WIDTH; x += majorStep) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, CANVAS_HEIGHT);
    }
    for (let y = majorStep; y < CANVAS_HEIGHT; y += majorStep) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(CANVAS_WIDTH, y + 0.5);
    }
    ctx.stroke();

    // Subtle scale indicator
    ctx.fillStyle = "rgba(150, 245, 253, 0.4)";
    ctx.font = "600 10px Consolas, monospace";
    ctx.textAlign = "left";
    ctx.fillText("GRID: 30px / 90px major  |  SCALE: 1000 px² = 1.00 unit", 12, CANVAS_HEIGHT - 10);
    ctx.restore();
  }

  function drawCommittedPolygons() {
    for (const poly of state.committedPolygons) {
      if (poly.points.length < 3) continue;
      ctx.save();
      ctx.beginPath();
      poly.points.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.closePath();

      const flashAlpha = poly.flash * 0.35;
      ctx.fillStyle = `rgba(44, 232, 162, ${(0.18 + flashAlpha).toFixed(3)})`;
      ctx.fill();
      ctx.strokeStyle = `rgba(44, 232, 162, ${(0.72 + poly.flash * 0.28).toFixed(3)})`;
      ctx.lineWidth = 2.2;
      ctx.stroke();

      const c = polygonCentroid(poly.points);
      ctx.fillStyle = "#c8ffea";
      ctx.font = "700 13px Consolas, monospace";
      ctx.textAlign = "center";
      ctx.fillText(poly.area.toFixed(2), c.x, c.y + 4);
      ctx.restore();
    }
  }

  function drawActiveTrace() {
    const pts = state.activeTrace;
    if (pts.length === 0) return;

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Live translucent polygon preview (read-only over stored trace points)
    if (state.settings.preview && pts.length >= 3) {
      const metrics = computeAreaMetrics(pts);
      ctx.beginPath();
      pts.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.closePath();
      ctx.fillStyle =
        metrics.signedPx > 0
          ? "rgba(56, 232, 245, 0.18)"
          : "rgba(44, 232, 162, 0.18)";
      ctx.fill();

      // Subtle enclosed border outline
      ctx.strokeStyle =
        metrics.signedPx > 0
          ? "rgba(56, 232, 245, 0.28)"
          : "rgba(44, 232, 162, 0.28)";
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Floating live area readout at centroid
      const center = polygonCentroid(pts);
      ctx.fillStyle = "rgba(214, 251, 255, 0.88)";
      ctx.font = "700 12px Consolas, monospace";
      ctx.textAlign = "center";
      ctx.fillText(
        `${metrics.units.toFixed(2)} ${metrics.signedPx > 0 ? "CW" : "CCW"}`,
        center.x,
        center.y + 4
      );
    }

    // Outer soft aqua glow pass
    ctx.beginPath();
    pts.forEach((pt, idx) => {
      if (idx === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    });
    ctx.strokeStyle = "rgba(56, 232, 245, 0.28)";
    ctx.lineWidth = 7.5;
    ctx.stroke();

    // Crisp consistent aqua boundary path
    ctx.beginPath();
    pts.forEach((pt, idx) => {
      if (idx === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    });
    ctx.strokeStyle = "#38e8f5";
    ctx.lineWidth = 3;
    ctx.shadowColor = "rgba(56, 232, 245, 0.78)";
    ctx.shadowBlur = 10;
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Animated dashed closing vector preview
    if (state.settings.preview && pts.length >= 2) {
      ctx.setLineDash([7, 6]);
      ctx.lineDashOffset = -state.waterTime * 28;
      ctx.beginPath();
      ctx.moveTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
      ctx.lineTo(pts[0].x, pts[0].y);
      ctx.strokeStyle = "rgba(150, 245, 253, 0.78)";
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.lineDashOffset = 0;
    }

    // Start anchor marker
    ctx.beginPath();
    ctx.arc(pts[0].x, pts[0].y, 6.5, 0, Math.PI * 2);
    ctx.fillStyle = "#041526";
    ctx.fill();
    ctx.strokeStyle = "#2ce8a2";
    ctx.lineWidth = 2.6;
    ctx.stroke();

    ctx.restore();
  }

  function drawObstacles() {
    ctx.save();
    // Draw patrol tracks for moving obstacles so players can read their path
    for (const obs of state.level.obstacles) {
      if (!obs.range || !obs.speed) continue;
      ctx.save();
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = "rgba(56, 232, 245, 0.24)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      if (obs.axis === "x") {
        ctx.moveTo(obs.baseX - obs.range, obs.baseY);
        ctx.lineTo(obs.baseX + obs.range, obs.baseY);
      } else if (obs.axis === "y") {
        ctx.moveTo(obs.baseX, obs.baseY - obs.range);
        ctx.lineTo(obs.baseX, obs.baseY + obs.range);
      }
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    for (const obs of state.level.obstacles) {
      if (obs.type === "circle") {
        const grad = ctx.createRadialGradient(obs.x - 8, obs.y - 8, 4, obs.x, obs.y, obs.r);
        grad.addColorStop(0, "#1c4a6b");
        grad.addColorStop(1, "#0a2033");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(obs.x, obs.y, obs.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(143, 244, 252, 0.45)";
        ctx.lineWidth = 2;
        ctx.stroke();
      } else if (obs.type === "rect") {
        ctx.fillStyle = "#0d2942";
        ctx.strokeStyle = "rgba(143, 244, 252, 0.42)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        if (ctx.roundRect) {
          ctx.roundRect(obs.x, obs.y, obs.w, obs.h, 8);
        } else {
          ctx.rect(obs.x, obs.y, obs.w, obs.h);
        }
        ctx.fill();
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawWheel() {
    // Subtle aquatic wake trail behind the wheel
    if (state.wakeTrail.length > 1) {
      ctx.save();
      ctx.lineCap = "round";
      for (let i = 1; i < state.wakeTrail.length; i++) {
        const a = state.wakeTrail[i - 1];
        const b = state.wakeTrail[i];
        const alpha = Math.max(0, b.life) * 0.28;
        ctx.strokeStyle = `rgba(150, 245, 253, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 2 + b.life * 7;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
      ctx.restore();
    }

    const { x, y, angle, bumpFlash } = state.wheel;
    ctx.save();
    ctx.translate(x, y);

    // Outer ambient glow halo
    const glow = ctx.createRadialGradient(0, 0, WHEEL_RADIUS * 0.4, 0, 0, WHEEL_RADIUS * 2.15);
    glow.addColorStop(0, bumpFlash > 0 ? "rgba(255, 91, 110, 0.52)" : "rgba(56, 232, 245, 0.42)");
    glow.addColorStop(0.55, bumpFlash > 0 ? "rgba(255, 91, 110, 0.14)" : "rgba(44, 232, 162, 0.14)");
    glow.addColorStop(1, "rgba(56, 232, 245, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, WHEEL_RADIUS * 2.15, 0, Math.PI * 2);
    ctx.fill();

    // Subtle pulsing sonar survey ring
    const pulsePhase = (state.waterTime * 0.85) % 1;
    const sonarR = WHEEL_RADIUS + 4 + pulsePhase * 22;
    const sonarAlpha = (1 - pulsePhase) * (bumpFlash > 0 ? 0.5 : 0.34);
    ctx.beginPath();
    ctx.arc(0, 0, sonarR, 0, Math.PI * 2);
    ctx.strokeStyle = bumpFlash > 0
      ? `rgba(255, 91, 110, ${sonarAlpha.toFixed(3)})`
      : `rgba(56, 232, 245, ${sonarAlpha.toFixed(3)})`;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Pale mint wheel body with subtle radial depth
    const bodyGrad = ctx.createRadialGradient(-4, -5, 2, 0, 0, WHEEL_RADIUS);
    if (bumpFlash > 0) {
      bodyGrad.addColorStop(0, "#ffd4da");
      bodyGrad.addColorStop(1, "#ff7d8e");
    } else {
      bodyGrad.addColorStop(0, "#e6fff8");
      bodyGrad.addColorStop(0.65, "#bdfbe9");
      bodyGrad.addColorStop(1, "#7ee6cb");
    }
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.arc(0, 0, WHEEL_RADIUS, 0, Math.PI * 2);
    ctx.fill();

    // Eight rotating spokes
    ctx.save();
    ctx.rotate(angle);
    ctx.strokeStyle = bumpFlash > 0 ? "#8c2233" : "#0b6e78";
    ctx.lineWidth = 1.8;
    ctx.lineCap = "round";
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI / 4) * i;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 5.5, Math.sin(a) * 5.5);
      ctx.lineTo(Math.cos(a) * (WHEEL_RADIUS - 2.5), Math.sin(a) * (WHEEL_RADIUS - 2.5));
      ctx.stroke();
    }
    ctx.restore();

    // Inner depth ring
    ctx.beginPath();
    ctx.arc(0, 0, WHEEL_RADIUS - 2.5, 0, Math.PI * 2);
    ctx.strokeStyle = bumpFlash > 0 ? "rgba(255, 255, 255, 0.35)" : "rgba(255, 255, 255, 0.45)";
    ctx.lineWidth = 1;
    ctx.stroke();

    // Aqua outer outline
    ctx.beginPath();
    ctx.arc(0, 0, WHEEL_RADIUS, 0, Math.PI * 2);
    ctx.strokeStyle = bumpFlash > 0 ? "#ff5b6e" : "#38e8f5";
    ctx.lineWidth = 2.8;
    ctx.stroke();

    // Dark teal central hub
    ctx.beginPath();
    ctx.arc(0, 0, 5.8, 0, Math.PI * 2);
    ctx.fillStyle = "#063b47";
    ctx.fill();
    ctx.strokeStyle = bumpFlash > 0 ? "#ff9ba7" : "#38e8f5";
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Crisp center pin highlight
    ctx.beginPath();
    ctx.arc(0, 0, 2, 0, Math.PI * 2);
    ctx.fillStyle = "#d6fbff";
    ctx.fill();

    ctx.restore();
  }

  /* ------------------------------------------------------------------
   * Main RAF Loop
   * ------------------------------------------------------------------ */
  function loop(timestamp) {
    if (!state.lastFrameTime) state.lastFrameTime = timestamp;
    const dt = Math.min(0.05, (timestamp - state.lastFrameTime) / 1000);
    state.lastFrameTime = timestamp;

    if (state.screen === "game") {
      update(dt);
      render();
    }

    state.rafId = requestAnimationFrame(loop);
  }

  /* ------------------------------------------------------------------
   * Bind All Events Once
   * ------------------------------------------------------------------ */
  function bindEvents() {
    // Home buttons
    document.getElementById("btn-home-play").addEventListener("click", () => {
      HydraSound.unlock();
      HydraSound.playClick();
      const targetIdx = clamp(state.progress.unlockedLevel - 1, 0, LEVELS.length - 1);
      startLevel(targetIdx);
    });
    document.getElementById("btn-home-levels").addEventListener("click", () => {
      HydraSound.unlock();
      HydraSound.playClick();
      showScreen("levels");
    });
    document.getElementById("btn-home-instructions").addEventListener("click", () => {
      HydraSound.unlock();
      HydraSound.playClick();
      showScreen("instructions");
    });
    document.getElementById("btn-home-settings").addEventListener("click", () => {
      HydraSound.unlock();
      HydraSound.playClick();
      showScreen("settings");
    });

    // Instructions buttons
    document.getElementById("btn-instructions-back").addEventListener("click", () => {
      HydraSound.playClick();
      showScreen("home");
    });
    document.getElementById("btn-instructions-play").addEventListener("click", () => {
      HydraSound.unlock();
      HydraSound.playClick();
      startLevel(clamp(state.progress.unlockedLevel - 1, 0, LEVELS.length - 1));
    });
    document.getElementById("btn-instructions-levels").addEventListener("click", () => {
      HydraSound.playClick();
      showScreen("levels");
    });

    // Levels screen
    document.getElementById("btn-levels-back").addEventListener("click", () => {
      HydraSound.playClick();
      showScreen("home");
    });

    // Settings screen
    document.getElementById("btn-settings-back").addEventListener("click", () => {
      HydraSound.playClick();
      showScreen("home");
    });
    ui.settingSfx.addEventListener("change", () => {
      state.settings.sfx = ui.settingSfx.checked;
      updateToggleBadge(ui.statusSfx, state.settings.sfx);
      HydraSound.setEnabled(state.settings.sfx);
      saveSettings();
      if (state.settings.sfx) HydraSound.playClick();
    });
    ui.settingGrid.addEventListener("change", () => {
      state.settings.grid = ui.settingGrid.checked;
      updateToggleBadge(ui.statusGrid, state.settings.grid);
      saveSettings();
      HydraSound.playClick();
    });
    ui.settingPreview.addEventListener("change", () => {
      state.settings.preview = ui.settingPreview.checked;
      updateToggleBadge(ui.statusPreview, state.settings.preview);
      saveSettings();
      HydraSound.playClick();
    });
    ui.settingSpeed.addEventListener("input", () => {
      state.settings.speed = Number(ui.settingSpeed.value);
      ui.settingSpeedValue.textContent = String(state.settings.speed);
      saveSettings();
    });
    document.getElementById("btn-reset-progress").addEventListener("click", () => {
      state.progress = defaultProgress();
      saveProgress();
      updateHomeStats();
      HydraSound.playClear();
      showToast("Saved progress has been reset.", "info");
    });

    // Gameplay action bar
    document.getElementById("btn-seal").addEventListener("click", () => {
      HydraSound.unlock();
      sealBoundary();
    });
    document.getElementById("btn-clear-trace").addEventListener("click", () => {
      HydraSound.unlock();
      clearActiveTrace();
    });
    document.getElementById("btn-pause").addEventListener("click", togglePause);
    document.getElementById("btn-restart").addEventListener("click", () => {
      HydraSound.playClick();
      startLevel(state.levelIndex);
    });
    document.getElementById("btn-game-levels").addEventListener("click", () => {
      HydraSound.playClick();
      showScreen("levels");
    });
    document.getElementById("btn-game-home").addEventListener("click", () => {
      HydraSound.playClick();
      showScreen("home");
    });

    // Pause overlay buttons
    document.getElementById("btn-pause-resume").addEventListener("click", resumeGame);
    document.getElementById("btn-pause-restart").addEventListener("click", () => {
      HydraSound.playClick();
      startLevel(state.levelIndex);
    });
    document.getElementById("btn-pause-levels").addEventListener("click", () => {
      HydraSound.playClick();
      showScreen("levels");
    });
    document.getElementById("btn-pause-home").addEventListener("click", () => {
      HydraSound.playClick();
      showScreen("home");
    });

    // Victory overlay buttons
    document.getElementById("btn-victory-next").addEventListener("click", () => {
      HydraSound.playClick();
      if (state.levelIndex < LEVELS.length - 1) startLevel(state.levelIndex + 1);
      else showScreen("levels");
    });
    document.getElementById("btn-victory-replay").addEventListener("click", () => {
      HydraSound.playClick();
      startLevel(state.levelIndex);
    });
    document.getElementById("btn-victory-levels").addEventListener("click", () => {
      HydraSound.playClick();
      showScreen("levels");
    });
    document.getElementById("btn-victory-home").addEventListener("click", () => {
      HydraSound.playClick();
      showScreen("home");
    });

    // Failure overlay buttons
    document.getElementById("btn-failure-replay").addEventListener("click", () => {
      HydraSound.playClick();
      startLevel(state.levelIndex);
    });
    document.getElementById("btn-failure-levels").addEventListener("click", () => {
      HydraSound.playClick();
      showScreen("levels");
    });
    document.getElementById("btn-failure-home").addEventListener("click", () => {
      HydraSound.playClick();
      showScreen("home");
    });

    // Canvas pointer controls
    canvas.addEventListener("pointerdown", handlePointerDown);
    canvas.addEventListener("pointermove", handlePointerMove);
    canvas.addEventListener("pointerup", handlePointerUp);
    canvas.addEventListener("pointercancel", handlePointerUp);

    // Keyboard controls
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    window.addEventListener("blur", () => state.keys.clear());
    window.addEventListener("resize", configureCanvasResolution);
  }

  /* ------------------------------------------------------------------
   * Initialization
   * ------------------------------------------------------------------ */
  function init() {
    configureCanvasResolution();
    applySettingsToUI();
    updateHomeStats();
    bindEvents();
    state.rafId = requestAnimationFrame(loop);
  }

  init();
})();

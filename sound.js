/**
 * G1087 Hydra Planimeter - Procedural Web Audio Sound Engine
 * No external audio files required; respects mute/enabled state.
 */
(function (global) {
  "use strict";

  const HydraSound = {
    ctx: null,
    enabled: true,
    lastTickTime: 0,
    lastBumpTime: 0,

    init() {
      if (this.ctx) return this.ctx;
      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      return this.ctx;
    },

    unlock() {
      const ctx = this.init();
      if (ctx && ctx.state === "suspended") {
        ctx.resume().catch(() => { });
      }
    },

    setEnabled(flag) {
      this.enabled = Boolean(flag);
    },

    playTone({ freq = 440, endFreq = null, duration = 0.12, type = "sine", volume = 0.08, delay = 0 }) {
      if (!this.enabled) return;
      const ctx = this.init();
      if (!ctx) return;
      if (ctx.state === "suspended") {
        ctx.resume().catch(() => { });
      }

      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(40, freq), now);
      if (endFreq !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
      }

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + Math.min(0.015, duration * 0.25));
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + duration + 0.02);
    },

    playClick() {
      this.playTone({ freq: 520, endFreq: 720, duration: 0.07, type: "triangle", volume: 0.06 });
    },

    playMoveTick() {
      const now = performance.now();
      if (now - this.lastTickTime < 130) return;
      this.lastTickTime = now;
      this.playTone({ freq: 240, endFreq: 310, duration: 0.045, type: "sine", volume: 0.022 });
    },

    playPoint() {
      this.playTone({ freq: 620, endFreq: 780, duration: 0.06, type: "sine", volume: 0.04 });
    },

    playSeal(signedArea) {
      const isCCW = signedArea < 0;
      const base = isCCW ? 440 : 392;
      this.playTone({ freq: base, duration: 0.16, type: "triangle", volume: 0.08, delay: 0 });
      this.playTone({ freq: base * 1.25, duration: 0.2, type: "sine", volume: 0.08, delay: 0.06 });
      this.playTone({ freq: base * 1.5, duration: 0.3, type: "sine", volume: 0.09, delay: 0.12 });
    },

    playError() {
      this.playTone({ freq: 210, endFreq: 145, duration: 0.18, type: "sawtooth", volume: 0.06 });
    },

    playBump() {
      const now = performance.now();
      if (now - this.lastBumpTime < 180) return;
      this.lastBumpTime = now;
      this.playTone({ freq: 135, endFreq: 68, duration: 0.11, type: "square", volume: 0.05 });
    },

    playClear() {
      this.playTone({ freq: 540, endFreq: 220, duration: 0.18, type: "sine", volume: 0.065 });
      this.playTone({ freq: 410, endFreq: 170, duration: 0.16, type: "triangle", volume: 0.045, delay: 0.04 });
    },

    playTimerWarn() {
      this.playTone({ freq: 880, endFreq: 840, duration: 0.08, type: "square", volume: 0.035 });
    },

    playVictory() {
      const notes = [392, 493.88, 587.33, 783.99];
      notes.forEach((n, idx) => {
        this.playTone({
          freq: n,
          duration: idx === notes.length - 1 ? 0.5 : 0.18,
          type: "triangle",
          volume: 0.09,
          delay: idx * 0.09
        });
      });
    },

    playFailure() {
      const notes = [311.13, 277.18, 220];
      notes.forEach((n, idx) => {
        this.playTone({
          freq: n,
          duration: 0.28,
          type: "sawtooth",
          volume: 0.055,
          delay: idx * 0.14
        });
      });
    }
  };

  global.HydraSound = HydraSound;
})(window);

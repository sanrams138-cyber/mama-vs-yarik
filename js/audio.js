/* Simple sound manager: preloaded HTMLAudio pools + WebAudio fallback. */
(function () {
  "use strict";

  class AudioMan {
    constructor(data) {
      this.base = data.audio.base;
      this.names = data.audio.sfx;
      this.musicSrc = this.base + data.audio.music + ".wav";
      this.enabled = localStorage.getItem("mama_yarik_sound") !== "off";
      this.pools = {};
      this.failed = {};
      this.music = null;
      this.musicWanted = false;
      this.ctx = null;
      this.unlocked = false;
      this._build();
    }

    _build() {
      this.names.forEach((name) => {
        const pool = [];
        for (let i = 0; i < 3; i++) {
          const a = new Audio(this.base + name + ".wav");
          a.preload = "auto";
          a.addEventListener("error", () => { this.failed[name] = true; });
          pool.push(a);
        }
        this.pools[name] = { pool, i: 0 };
      });
      this.music = new Audio(this.musicSrc);
      this.music.loop = true;
      this.music.volume = 0.18;
      this.music.preload = "auto";
      this.music.addEventListener("error", () => { this.failed.music = true; });
    }

    _ctx() {
      if (!this.ctx) {
        const C = window.AudioContext || window.webkitAudioContext;
        if (C) this.ctx = new C();
      }
      if (this.ctx && this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
      return this.ctx;
    }

    unlock() {
      this.unlocked = true;
      try {
        if (navigator.userActivation && navigator.userActivation.isActive === false) return;
      } catch (e) {}
      this._ctx();
      if (this.musicWanted) this._playMusic();
    }

    setEnabled(on) {
      this.enabled = !!on;
      localStorage.setItem("mama_yarik_sound", this.enabled ? "on" : "off");
      if (!this.enabled) {
        this.stopMusic();
      } else if (this.musicWanted) {
        this._playMusic();
      }
      return this.enabled;
    }

    toggle() { return this.setEnabled(!this.enabled); }

    /* WebAudio fallback so the prototype never feels silent. */
    _blip(kind) {
      if (!this.enabled || !this.unlocked) return;
      try {
        if (navigator.userActivation && navigator.userActivation.isActive === false) return;
      } catch (e) {}
      const ctx = this._ctx();
      if (!ctx) return;
      const t = ctx.currentTime;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.connect(g); g.connect(ctx.destination);
      const conf = {
        punch_swing: [180, 90, 0.10, "sawtooth"],
        kick_swing: [120, 60, 0.14, "sawtooth"],
        hit_light: [150, 60, 0.07, "square"],
        hit_heavy: [90, 40, 0.12, "square"],
        block: [900, 500, 0.08, "square"],
        jump: [320, 520, 0.10, "sine"],
        land: [90, 50, 0.08, "sine"],
        special: [220, 880, 0.25, "sawtooth"],
        projectile: [500, 160, 0.18, "sawtooth"],
        ko: [70, 30, 0.35, "square"],
        win: [660, 990, 0.4, "square"],
        round_start: [880, 880, 0.2, "sine"],
        ui_click: [700, 700, 0.05, "square"],
      }[kind] || [300, 200, 0.08, "sine"];
      o.type = conf[3];
      o.frequency.setValueAtTime(conf[0], t);
      o.frequency.exponentialRampToValueAtTime(Math.max(20, conf[1]), t + conf[2]);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.16, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + conf[2]);
      o.start(t); o.stop(t + conf[2] + 0.02);
    }

    play(name, opts) {
      if (!this.enabled) return;
      const o = opts || {};
      const entry = this.pools[name];
      if (!entry || this.failed[name]) { this._blip(name); return; }
      const a = entry.pool[entry.i++ % entry.pool.length];
      try {
        a.currentTime = 0;
        a.volume = Math.max(0, Math.min(1, (o.volume == null ? 0.85 : o.volume)));
        a.playbackRate = o.rate || 1;
        const p = a.play();
        if (p && p.catch) p.catch(() => this._blip(name));
      } catch (e) { this._blip(name); }
    }

    _playMusic() {
      if (!this.enabled || this.failed.music || !this.music) return;
      this.musicWanted = true;
      if (!this.unlocked) return;
      const p = this.music.play();
      if (p && p.catch) p.catch(() => {});
    }

    startMusic() {
      this.musicWanted = true;
      this._playMusic();
    }

    stopMusic() {
      this.musicWanted = false;
      if (this.music) { try { this.music.pause(); } catch (e) {} }
    }

    duckMusic(on) {
      if (!this.music) return;
      this.music.volume = on ? 0.06 : 0.18;
    }
  }

  window.AudioMan = AudioMan;
})();

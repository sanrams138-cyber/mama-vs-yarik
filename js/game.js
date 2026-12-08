/* Main loop, rounds, HUD, effects, menus. */
(function () {
  "use strict";

  const TICK = 1 / 60;
  const W = 960, H = 540;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rand = (a, b) => a + Math.random() * (b - a);

  function overlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function roundPlan(wins, scoredRounds) {
    if (wins.p1 >= 2 || wins.p2 >= 2) return { action: "end" };
    if (scoredRounds >= 2 && wins.p1 === wins.p2) return { action: "round", round: 3 };
    return { action: "round", round: Math.min(3, scoredRounds + 1) };
  }

  class Game {
    constructor(canvas, data, audio, input) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.ctx.imageSmoothingEnabled = true;
      this.data = data;
      this.audio = audio;
      this.input = input;
      this.stage = data.stage;
      this.ground = data.stage.ground;
      this.images = {};
      this.loaded = 0;
      this.total = 0;
      this.ready = false;
      this.readyHandled = false;
      this.choice = this._readChoice();
      this.fighterIds = null;

      this.state = "title";
      this.paused = false;
      this.round = 1;
      this.scoredRounds = 0;
      this.wins = { p1: 0, p2: 0 };
      this.meters = { p1: 0, p2: 0 };
      this.roundTimer = data.rounds.time;
      this.introT = 0;
      this.roundEndT = 0;
      this.roundWinner = null;
      this.lastReason = "";
      this.announce = { text: "", sub: "", t: 0, dur: 1 };
      this.hitstop = 0;
      this.shake = 0;
      this.particles = [];
      this.projectiles = [];
      this.ghost = { p1: 100, p2: 100 };
      this.empty = Input.empty();
      const params = new URLSearchParams(location.search);
      this.demo = params.get("demo") === "1";
      this.autostart = params.get("autostart") === "1";
      this.selectOnLoad = params.get("select") === "1";
      this.debug = params.get("debug") === "1";
      this.selftest = params.get("selftest") === "1";
      this.fast = parseInt(params.get("fast") || "0", 10) || 0;
      this.pauseAfterFast = params.get("pause") === "1";

      this._cacheDom();
      this._loadImages();
      this._bindUi();
      this._bindPwa();
      this._buildFighters();
      this.buildSelectCards();
      this._bindPauseKeys();
      this._loop = this.loop.bind(this);
      this.lastTs = performance.now();
      this.acc = 0;
      requestAnimationFrame(this._loop);
      window.__game = this;
      window.__runSelfTest = () => this.runSelfTest();
      window.roundPlan = roundPlan;
    }

    _cacheDom() {
      this.el = {
        menu: document.getElementById("menu"),
        select: document.getElementById("select"),
        selectBack: document.getElementById("btnSelectBack"),
        btnFight: document.getElementById("btnFight"),
        charListP1: document.getElementById("charListP1"),
        charListP2: document.getElementById("charListP2"),
        pause: document.getElementById("pause"),
        end: document.getElementById("end"),
        endTitle: document.getElementById("endTitle"),
        endSub: document.getElementById("endSub"),
        btnStart: document.getElementById("btnStart"),
        btnSound: document.getElementById("btnSound"),
        btnResume: document.getElementById("btnResume"),
        btnRestart: document.getElementById("btnRestart"),
        btnQuit: document.getElementById("btnQuit"),
        btnRematch: document.getElementById("btnRematch"),
        btnEndMenu: document.getElementById("btnEndMenu"),
        btnPause: document.getElementById("btnPause"),
        btnPauseSound: document.getElementById("btnPauseSound"),
        btnInstall: document.getElementById("btnInstall"),
        testout: document.getElementById("testout"),
        stick: document.getElementById("stick"),
        touchButtons: document.querySelector(".touch-buttons"),
      };
    }

    _loadImages() {
      const srcs = new Set();
      Object.values(this.data.characters).forEach((c) => {
        Object.values(c.frames).forEach((arr) => arr.forEach((s) => srcs.add(s)));
      });
      Object.values(this.data.ui).forEach((s) => srcs.add(s));
      srcs.add(this.stage.src);
      this.total = srcs.size;
      this.loaded = 0;
      srcs.forEach((src) => {
        const img = new Image();
        img.onload = () => this._imgDone();
        img.onerror = () => this._imgDone();
        img.src = src;
        this.images[src] = img;
      });
    }

    _imgDone() {
      this.loaded++;
      if (this.loaded >= this.total) this.ready = true;
    }

    _buildFighters() {
      const C = this.data.characters;
      const c1 = C[this.choice.p1] || C[Object.keys(C)[0]];
      const c2 = C[this.choice.p2] || C[Object.keys(C)[1]] || c1;
      this.p1 = new Fighter(c1, { x: 300, y: this.ground, facing: 1, meter: 0 });
      this.p2 = new Fighter(c2, { x: 660, y: this.ground, facing: -1, meter: 0 });
      this.fighters = [this.p1, this.p2];
      this.ai = new AI(this, this.p2, this.p1, 1);
      this.ai2 = null;
      this.p1.state = "idle"; this.p2.state = "idle";
      this.fighterIds = { p1: c1.id, p2: c2.id };
    }

    _readChoice() {
      const q = new URLSearchParams(location.search);
      let saved = null;
      try { saved = JSON.parse(localStorage.getItem("mama_yarik_choice") || "null"); } catch (e) {}
      const ids = Object.keys(this.data.characters);
      const valid = (v) => (v && this.data.characters[v] ? v : null);
      const fallbackP1 = ids[0] || "mama";
      const fallbackP2 = ids[1] || fallbackP1;
      return {
        p1: valid(q.get("p1")) || valid(saved && saved.p1) || fallbackP1,
        p2: valid(q.get("p2")) || valid(saved && saved.p2) || fallbackP2,
      };
    }

    saveChoice() {
      try { localStorage.setItem("mama_yarik_choice", JSON.stringify({ p1: this.choice.p1, p2: this.choice.p2 })); } catch (e) {}
    }

    _syncUrl() {
      try {
        const q = new URLSearchParams(location.search);
        q.set("p1", this.choice.p1);
        q.set("p2", this.choice.p2);
        const url = location.pathname + "?" + q.toString() + (location.hash || "");
        history.replaceState(null, "", url);
      } catch (e) {}
    }

    _setChoice(slot, id) {
      if (!this.data.characters[id] || this.choice[slot] === id) return;
      this.choice[slot] = id;
      this.saveChoice();
      if (this.state === "select" && this.fighterIds && this.fighterIds[slot] !== id) this._buildFighters();
      this.buildSelectCards();
    }

    buildSelectCards() {
      const hosts = [["p1", this.el.charListP1], ["p2", this.el.charListP2]];
      if (!hosts[0][1] || !hosts[1][1]) return;
      const list = Object.values(this.data.characters);
      for (const [slot, host] of hosts) {
        host.textContent = "";
        for (const c of list) {
          const card = document.createElement("button");
          card.type = "button";
          card.className = "char-card";
          card.dataset.slot = slot;
          card.dataset.id = c.id;
          card.style.setProperty("--accent", c.accent || "#ffc428");
          const selected = this.choice[slot] === c.id;
          if (selected) card.classList.add("selected");
          card.setAttribute("aria-pressed", selected ? "true" : "false");
          card.setAttribute("aria-label", (slot === "p1" ? "Игрок 1: " : "Игрок 2: ") + c.name);

          const pw = document.createElement("span");
          pw.className = "char-portrait";
          pw.dataset.initial = (c.name || "").slice(0, 2);
          // portrait -> render -> idle frame, so a character without UI art still shows up
          const srcs = [c.portrait, c.render, c.frames && c.frames.idle && c.frames.idle[0]].filter(Boolean);
          if (srcs.length) {
            const img = document.createElement("img");
            img.alt = "";
            img.draggable = false;
            let idx = 0;
            img.addEventListener("error", () => {
              idx++;
              if (idx < srcs.length) {
                if (srcs[idx] === (c.frames && c.frames.idle && c.frames.idle[0])) pw.classList.add("from-frame");
                img.src = srcs[idx];
                return;
              }
              pw.classList.add("noimg");
              img.remove();
            });
            img.src = srcs[0];
            pw.appendChild(img);
          } else {
            pw.classList.add("noimg");
          }

          const name = document.createElement("span");
          name.className = "char-name";
          name.textContent = c.name;
          const tag = document.createElement("span");
          tag.className = "char-tag";
          tag.textContent = c.tagline || "";
          card.append(pw, name, tag);
          card.addEventListener("click", (e) => {
            e.preventDefault();
            this.audio.unlock();
            this.audio.play("ui_click", { volume: 0.6 });
            this._setChoice(slot, c.id);
          });
          host.appendChild(card);
        }
      }
    }

    openSelect() {
      this.state = "select";
      this.paused = false;
      this.el.menu.classList.remove("show");
      this.el.end.classList.remove("show");
      this.el.pause.classList.remove("show");
      if (this.el.btnPause) this.el.btnPause.hidden = true;
      this.buildSelectCards();
      if (this.el.select) this.el.select.classList.add("show");
      this.audio.stopMusic();
    }

    closeSelect() {
      if (this.el.select) this.el.select.classList.remove("show");
      this.state = "title";
      this.el.menu.classList.add("show");
    }

    _bindUi() {
      const click = (fn) => (e) => {
        if (e) e.preventDefault();
        this.audio.unlock();
        this.audio.play("ui_click", { volume: 0.6 });
        fn();
      };
      if (this.el.btnStart) this.el.btnStart.addEventListener("click", click(() => this.openSelect()));
      if (this.el.btnFight) this.el.btnFight.addEventListener("click", click(() => this.startMatch()));
      if (this.el.selectBack) this.el.selectBack.addEventListener("click", click(() => this.closeSelect()));
      if (this.el.btnSound) this.el.btnSound.addEventListener("click", click(() => this.toggleSound()));
      if (this.el.btnPauseSound) this.el.btnPauseSound.addEventListener("click", click(() => this.toggleSound()));
      if (this.el.btnResume) this.el.btnResume.addEventListener("click", click(() => this.togglePause()));
      if (this.el.btnRestart) this.el.btnRestart.addEventListener("click", click(() => { this.hidePause(); this.startMatch(); }));
      if (this.el.btnQuit) this.el.btnQuit.addEventListener("click", click(() => this.toMenu()));
      if (this.el.btnRematch) this.el.btnRematch.addEventListener("click", click(() => { this.hideEnd(); this.startMatch(); }));
      if (this.el.btnEndMenu) this.el.btnEndMenu.addEventListener("click", click(() => this.toMenu()));
      if (this.el.btnPause) this.el.btnPause.addEventListener("click", click(() => this.togglePause()));
      this.updateSoundLabels();
      document.addEventListener("visibilitychange", () => {
        if (document.hidden && ["fight", "intro", "roundEnd"].includes(this.state) && !this.paused) this.togglePause();
      });
      const stop = (e) => e.preventDefault();
      this.canvas.addEventListener("contextmenu", stop);
    }

    _bindPwa() {
      this.installPrompt = null;
      window.addEventListener("beforeinstallprompt", (e) => {
        e.preventDefault();
        this.installPrompt = e;
        if (this.el.btnInstall) this.el.btnInstall.hidden = false;
      });
      window.addEventListener("appinstalled", () => {
        this.installPrompt = null;
        if (this.el.btnInstall) this.el.btnInstall.hidden = true;
      });
      if (this.el.btnInstall) {
        this.el.btnInstall.addEventListener("click", async () => {
          this.audio.unlock();
          this.audio.play("ui_click", { volume: 0.6 });
          if (!this.installPrompt) return;
          this.installPrompt.prompt();
          try { await this.installPrompt.userChoice; } catch (e) {}
          this.installPrompt = null;
          this.el.btnInstall.hidden = true;
        });
      }
      if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
        navigator.serviceWorker.register("./sw.js").catch(() => {});
      }
    }

    _bindPauseKeys() {
      window.addEventListener("keydown", (e) => {
        const k = (e.key || "").toLowerCase();
        if (k !== "escape" && k !== "p") return;
        if (this.state === "select") { e.preventDefault(); this.closeSelect(); return; }
        if (this.state === "title" || this.state === "matchEnd") return;
        e.preventDefault();
        this.togglePause();
      });
    }

    updateSoundLabels() {
      const t = "ЗВУК: " + (this.audio.enabled ? "ВКЛ" : "ВЫКЛ");
      if (this.el.btnSound) this.el.btnSound.textContent = t;
      if (this.el.btnPauseSound) this.el.btnPauseSound.textContent = t;
    }

    toggleSound() {
      const on = this.audio.toggle();
      this.updateSoundLabels();
      if (on && ["fight", "intro", "roundEnd"].includes(this.state)) this.audio.startMusic();
      this.audio.play("ui_click", { volume: 0.6 });
    }

    startMatch() {
      this.saveChoice();
      this._syncUrl();
      if (!this.fighterIds || this.fighterIds.p1 !== this.choice.p1 || this.fighterIds.p2 !== this.choice.p2) {
        this._buildFighters();
      }
      this.audio.unlock();
      this.audio.startMusic();
      if (document.body.classList.contains("touch")) {
        try {
          const el = document.documentElement;
          if (el.requestFullscreen) el.requestFullscreen().catch(() => {});
          if (screen.orientation && screen.orientation.lock) screen.orientation.lock("landscape").catch(() => {});
        } catch (e) {}
      }
      this.audio.duckMusic(false);
      this.el.menu.classList.remove("show");
      this.el.select.classList.remove("show");
      this.el.end.classList.remove("show");
      this.el.pause.classList.remove("show");
      this.paused = false;
      if (this.el.btnPause) this.el.btnPause.hidden = false;
      this.wins = { p1: 0, p2: 0 };
      this.meters = { p1: 0, p2: 0 };
      this.scoredRounds = 0;
      this.round = 1;
      this.roundWinner = null;
      this.state = "intro";
      this.startRound();
    }

    startRound() {
      this.p1.reset(300, 1, this.meters.p1);
      this.p2.reset(660, -1, this.meters.p2);
      this.p1.wins = this.wins.p1;
      this.p2.wins = this.wins.p2;
      this.p1.y = this.p2.y = this.ground;
      this.p1.state = this.p2.state = "idle";
      this.roundTimer = this.data.rounds.time;
      this.introT = 0;
      this.roundEndT = 0;
      this.roundWinner = null;
      this.hitstop = 0;
      this.shake = 0;
      this.particles = [];
      this.projectiles = [];
      this.ghost = { p1: 100, p2: 100 };
      this.ai = new AI(this, this.p2, this.p1, 1);
      this.ai2 = this.demo ? new AI(this, this.p1, this.p2, 1) : null;
      this.state = "intro";
      this.lastReason = "";
      const title = this.round === 3 ? "ФИНАЛЬНЫЙ РАУНД" : "РАУНД " + this.round;
      this.say(title, this.nameOf("p1") + " ПРОТИВ " + this.nameOf("p2"), 95);
      this.audio.play("round_start", { volume: 0.55 });
    }

    say(text, sub, dur) {
      this.announce = { text, sub: sub || "", t: dur || 90, dur: dur || 90 };
    }

    nameOf(slot) {
      const id = (this.choice && this.choice[slot]) || slot;
      const c = this.data.characters[id];
      return c ? c.name : String(slot).toUpperCase();
    }

    togglePause() {
      if (this.state === "title" || this.state === "matchEnd") return;
      this.paused = !this.paused;
      this.el.pause.classList.toggle("show", this.paused);
      this.audio.duckMusic(this.paused);
      if (this.paused) {
        this.input.held = {};
        this.input.touchHeld = {};
      }
    }

    hidePause() {
      this.paused = false;
      this.el.pause.classList.remove("show");
      this.audio.duckMusic(false);
    }

    hideEnd() {
      this.el.end.classList.remove("show");
      this.audio.duckMusic(false);
    }

    toMenu() {
      this.paused = false;
      this.hidePause();
      this.hideEnd();
      this.state = "title";
      this.meters = { p1: 0, p2: 0 };
      this.wins = { p1: 0, p2: 0 };
      this.round = 1;
      this.scoredRounds = 0;
      this.p1.reset(300, 1, 0);
      this.p2.reset(660, -1, 0);
      this.p1.state = this.p2.state = "idle";
      this.projectiles = [];
      this.particles = [];
      this.announce = { text: "", sub: "", t: 0, dur: 1 };
      this.el.select.classList.remove("show");
      this.el.menu.classList.add("show");
      if (this.el.btnPause) this.el.btnPause.hidden = true;
      this.audio.stopMusic();
      this.audio.duckMusic(false);
    }

    finishMatch() {
      this.state = "matchEnd";
      if (this.el.btnPause) this.el.btnPause.hidden = true;
      const m = this.wins.p1, y = this.wins.p2;
      let winner = null;
      if (m > y) winner = "p1";
      else if (y > m) winner = "p2";
      const score = m + " : " + y;
      if (winner) {
        this.el.endTitle.textContent = "ПОБЕДА: " + this.nameOf(winner);
        this.el.endSub.textContent = "Счёт раундов " + score;
        this.audio.play("win", { volume: 0.9 });
      } else {
        this.el.endTitle.textContent = "НИЧЬЯ";
        this.el.endSub.textContent = "Счёт раундов " + score;
      }
      this.el.end.classList.add("show");
      this.audio.duckMusic(true);
    }

    endRound(winner, reason) {
      if (this.state !== "fight") return;
      this.state = "roundEnd";
      this.roundEndT = 0;
      this.roundWinner = winner || null;
      this.lastReason = reason;
      this.projectiles = [];
      this.meters = { p1: this.p1.meter, p2: this.p2.meter };
      if (winner) {
        this.wins[winner]++;
        this.scoredRounds++;
        const name = this.nameOf(winner);
        if (reason === "ko") this.say("НОКАУТ!", name + " ЗАБИРАЕТ РАУНД", 150);
        else this.say("ВРЕМЯ!", name + " ЗАБИРАЕТ РАУНД", 150);
      } else {
        this.say("НИЧЬЯ", "РАУНД ПЕРЕИГРАЕТСЯ", 150);
      }
    }

    afterRound() {
      if (!this.roundWinner) { this.startRound(); return; }
      const plan = roundPlan(this.wins, this.scoredRounds);
      if (plan.action === "end") { this.finishMatch(); return; }
      this.round = plan.round;
      this.startRound();
    }

    spawnFx(kind, x, y, scale) {
      const src = this.data.ui[kind] || this.data.ui.impact;
      if (!src) return;
      const n = kind === "stars" ? 3 : 1;
      for (let i = 0; i < n; i++) {
        this.particles.push({
          src, x: x + rand(-14, 14), y: y + rand(-14, 14),
          vx: rand(-60, 60), vy: rand(-110, -20),
          life: 16 + Math.floor(rand(0, 8)), max: 24,
          scale: (scale || 1) * rand(0.8, 1.15),
          rot: rand(0, 6.28), spin: rand(-0.25, 0.25),
        });
      }
    }

    spawnProjectile(owner, data) {
      const key = String(data.projectile).replace(/^fx_/, "");
      const src = this.data.ui[key] || this.data.ui.impact;
      this.projectiles.push({
        x: owner.x + owner.facing * 92,
        y: owner.y - 150,
        vx: owner.facing * data.speed,
        w: 74, h: 74,
        life: 170,
        rot: 0, dir: owner.facing,
        src, owner, data,
      });
      this.audio.play(data.projSfx || "projectile", { volume: 0.75 });
    }

    pushApart() {
      if (this.p1.ko || this.p2.ko) return;
      if (!this.p1.grounded || !this.p2.grounded) return;
      const min = 128;
      const leftBound = 70, rightBound = this.stage.w - 70;
      const L = this.p1.x <= this.p2.x ? this.p1 : this.p2;
      const R = L === this.p1 ? this.p2 : this.p1;
      if (R.x - L.x < min) {
        const mid = (L.x + R.x) / 2;
        const nx = clamp(mid - min / 2, leftBound, rightBound - min);
        L.x = nx;
        R.x = nx + min;
      }
    }

    resolveHits() {
      const pairs = [[this.p1, this.p2], [this.p2, this.p1]];
      for (const [a, b] of pairs) {
        if (!a.attack || a.attack.kind === "special" || !a.attackActive() || a.attackHit) continue;
        if (a.ko || b.ko) continue;
        const hb = a.hitbox();
        if (!hb) continue;
        if (overlap(hb, b.hurt)) {
          a.attackHit = true;
          const blocked = !!(b.blocking && b.grounded && b.hitstun <= 0);
          b.takeHit(a, a.attack.data, blocked, this);
        }
      }
      if (this.state === "fight") {
        if (this.p1.ko || this.p2.ko) {
          let winner = null;
          if (this.p1.ko && !this.p2.ko) winner = "p2";
          else if (this.p2.ko && !this.p1.ko) winner = "p1";
          this.endRound(winner, "ko");
        }
      }
    }

    updateProjectiles() {
      for (let i = this.projectiles.length - 1; i >= 0; i--) {
        const p = this.projectiles[i];
        p.x += p.vx * TICK;
        p.rot += 0.12 * p.dir;
        p.life--;
        if (p.life <= 0 || p.x < -100 || p.x > this.stage.w + 100) {
          this.projectiles.splice(i, 1);
          continue;
        }
        const target = p.owner === this.p1 ? this.p2 : this.p1;
        if (target.ko) { this.projectiles.splice(i, 1); continue; }
        const hb = { x: p.x - p.w / 2, y: p.y - p.h / 2, w: p.w, h: p.h };
        if (overlap(hb, target.hurt)) {
          const blocked = !!(target.blocking && target.grounded && target.hitstun <= 0);
          target.takeHit(p.owner, p.data, blocked, this);
          this.spawnFx("impact", p.x, p.y, 1);
          this.projectiles.splice(i, 1);
        }
      }
    }

    update() {
      if (!this.ready) return;
      if (this.state === "title" || this.state === "select") { this.updateShowcase(); this.updateAmbient(); return; }
      if (this.state === "matchEnd") { this.updateShowcase(); this.updateAmbient(); return; }

      if (this.hitstop > 0) {
        this.hitstop--;
        this.updateAmbient();
        return;
      }

      if (this.paused) return;

      if (this.state === "intro") this.updateIntro();
      else if (this.state === "fight") this.updateFight();
      else if (this.state === "roundEnd") this.updateRoundEnd();
      this.updateAmbient();
    }

    updateShowcase() {
      for (const f of this.fighters) {
        f.animT++;
        f.state = "idle";
        f.grounded = true;
        f.y = this.ground;
        f.facing = f === this.p1 ? 1 : -1;
      }
    }

    updateAmbient() {
      this.shake *= 0.82;
      if (this.shake < 0.2) this.shake = 0;
      if (this.announce.t > 0) this.announce.t--;
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life--;
        p.x += p.vx * TICK;
        p.y += p.vy * TICK;
        p.vy += 220 * TICK;
        p.rot += p.spin;
        if (p.life <= 0) this.particles.splice(i, 1);
      }
      this.ghost.p1 += (this.p1.health - this.ghost.p1) * 0.045;
      this.ghost.p2 += (this.p2.health - this.ghost.p2) * 0.045;
      // in touch mode fade the controls when the player's fighter is behind them
      if (this.el.stick) this.el.stick.classList.toggle("dim", this.p1.x < 215);
      if (this.el.touchButtons) this.el.touchButtons.classList.toggle("dim", this.p1.x > 695);
    }

    updateIntro() {
      this.introT++;
      this.p1.tick(this.empty, this.p2, this);
      this.p2.tick(this.empty, this.p1, this);
      this.pushApart();
      if (this.introT === 70) {
        this.say("БОЙ!", "", 55);
        this.audio.play("round_start", { volume: 0.45 });
      }
      if (this.introT >= 120) {
        this.state = "fight";
        this.roundTimer = this.data.rounds.time;
      }
    }

    updateFight() {
      let p1 = this.input.poll();
      let p2 = this.ai.think();
      if (this.demo) {
        p1 = this.ai2.think();
      }
      this.p1.tick(p1, this.p2, this);
      this.p2.tick(p2, this.p1, this);
      this.pushApart();
      this.resolveHits();
      if (this.state !== "fight") return;
      this.updateProjectiles();
      if (this.state === "fight" && (this.p1.ko || this.p2.ko)) {
        let winner = null;
        if (this.p1.ko && !this.p2.ko) winner = "p2";
        else if (this.p2.ko && !this.p1.ko) winner = "p1";
        this.endRound(winner, "ko");
        return;
      }
      this.roundTimer = Math.max(0, this.roundTimer - TICK);
      if (this.roundTimer <= 0) {
        let winner = null;
        if (this.p1.health > this.p2.health) winner = "p1";
        else if (this.p2.health > this.p1.health) winner = "p2";
        this.endRound(winner, "time");
      }
    }

    updateRoundEnd() {
      this.roundEndT++;
      this.p1.tick(this.empty, this.p2, this);
      this.p2.tick(this.empty, this.p1, this);
      if (this.roundEndT >= 150) this.afterRound();
    }

    loop(ts) {
      const dt = Math.min(0.1, Math.max(0, (ts - this.lastTs) / 1000));
      this.lastTs = ts;
      if (!this.paused) {
        this.acc += dt;
        let steps = 0;
        while (this.acc >= TICK && steps < 5) {
          this.update();
          this.acc -= TICK;
          steps++;
        }
        if (steps === 5) this.acc = 0;
      }
      if (!this.readyHandled && this.ready) {
        this.readyHandled = true;
        if (this.selftest) {
          this.el.menu.classList.remove("show");
          this.runSelfTest();
        } else if (this.autostart || this.demo) {
          this.startMatch();
          for (let i = 0; i < this.fast; i++) this.update();
          if (this.pauseAfterFast) this.togglePause();
        } else if (this.selectOnLoad) {
          this.openSelect();
        }
      }
      this.render();
      requestAnimationFrame(this._loop);
    }

    /* ---------------- rendering ---------------- */

    render() {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, W, H);
      if (!this.ready) { this.drawLoading(); return; }
      ctx.save();
      if (this.shake > 0.3) ctx.translate(rand(-this.shake, this.shake) * 0.5, rand(-this.shake, this.shake) * 0.5);
      this.drawStage(ctx);
      for (const f of this.fighters) f.draw(ctx, this);
      this.drawProjectiles(ctx);
      this.drawParticles(ctx);
      ctx.restore();

      if (this.state !== "title" && this.state !== "select") this.drawHud(ctx);
      this.drawAnnounce(ctx);
      if (this.debug) this.drawDebug(ctx);
    }

    drawLoading() {
      const ctx = this.ctx;
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, "#1a1430"); g.addColorStop(1, "#07060c");
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#ffc428";
      ctx.font = '900 42px "Trebuchet MS", Arial, sans-serif';
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("ЗАГРУЗКА...", W / 2, H / 2 - 30);
      const p = this.total ? this.loaded / this.total : 0;
      ctx.fillStyle = "#2b2440"; ctx.fillRect(W / 2 - 220, H / 2 + 20, 440, 18);
      ctx.fillStyle = "#ffc428"; ctx.fillRect(W / 2 - 220, H / 2 + 20, 440 * p, 18);
      ctx.strokeStyle = "#f5e6c8"; ctx.lineWidth = 2; ctx.strokeRect(W / 2 - 220, H / 2 + 20, 440, 18);
      ctx.fillStyle = "#b9ad9b"; ctx.font = '600 16px "Trebuchet MS", Arial, sans-serif';
      ctx.fillText(Math.round(p * 100) + "%", W / 2, H / 2 + 60);
    }

    drawStage(ctx) {
      const img = this.images[this.stage.src];
      if (img && img.complete && img.naturalWidth) ctx.drawImage(img, 0, 0, W, H);
      else { ctx.fillStyle = "#1a1430"; ctx.fillRect(0, 0, W, H); }
      const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.95);
      v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,.42)");
      ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
    }

    drawProjectiles(ctx) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (const p of this.projectiles) {
        const img = this.images[p.src];
        const pulse = 0.9 + Math.sin((p.life + p.x) * 0.18) * 0.08;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(p.dir * pulse, pulse);
        if (img && img.complete && img.naturalWidth) ctx.drawImage(img, -p.w / 2, -p.h / 2, p.w, p.h);
        else { ctx.fillStyle = "#59c7ff"; ctx.beginPath(); ctx.arc(0, 0, 28, 0, 6.283); ctx.fill(); }
        ctx.restore();
      }
      ctx.restore();
    }

    drawParticles(ctx) {
      for (const p of this.particles) {
        const img = this.images[p.src];
        if (!img || !img.complete || !img.naturalWidth) continue;
        const a = Math.max(0, p.life / p.max);
        ctx.save();
        ctx.globalAlpha = a;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(p.scale, p.scale);
        ctx.drawImage(img, -img.width / 2, -img.height / 2);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    }

    bar(ctx, x, y, w, h, frac, ghostFrac, rightToLeft, color) {
      // dark well + frame
      ctx.fillStyle = "rgba(10,8,16,.88)";
      this.roundRect(ctx, x - 3, y - 3, w + 6, h + 6, 5); ctx.fill();
      const clamp01 = (v) => Math.max(0, Math.min(1, v));
      const ghost = clamp01(ghostFrac);
      if (ghost > frac) {
        const gw = ghost * w;
        const gx = rightToLeft ? x + w - gw : x;
        ctx.fillStyle = "rgba(120,22,38,.95)";
        ctx.fillRect(gx, y, gw, h);
      }
      const fw = clamp01(frac) * w;
      const x0 = rightToLeft ? x + w - fw : x;
      const g = ctx.createLinearGradient(x, y, x, y + h);
      g.addColorStop(0, color[0]); g.addColorStop(1, color[1]);
      ctx.fillStyle = g;
      ctx.fillRect(x0, y, fw, h);
      ctx.fillStyle = "rgba(255,255,255,.20)";
      ctx.fillRect(x0, y, fw, Math.max(2, h * 0.28));
      ctx.strokeStyle = "#f5e6c8"; ctx.lineWidth = 2;
      this.roundRect(ctx, x - 3, y - 3, w + 6, h + 6, 5); ctx.stroke();
    }

    roundRect(ctx, x, y, w, h, r) {
      const rr = Math.min(r, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + rr, y);
      ctx.arcTo(x + w, y, x + w, y + h, rr);
      ctx.arcTo(x + w, y + h, x, y + h, rr);
      ctx.arcTo(x, y + h, x, y, rr);
      ctx.arcTo(x, y, x + w, y, rr);
      ctx.closePath();
    }

    drawHud(ctx) {
      const m = this.p1, y = this.p2;
      const barW = 348, barH = 22, barY = 26;
      const mFrac = m.health / m.maxHealth;
      const yFrac = y.health / y.maxHealth;
      const colM = mFrac > 0.5 ? ["#ffe27a", "#f29a18"] : mFrac > 0.25 ? ["#ffb347", "#ff6a00"] : ["#ff8a8a", "#ff2f45"];
      const colY = yFrac > 0.5 ? ["#ffe27a", "#f29a18"] : yFrac > 0.25 ? ["#ffb347", "#ff6a00"] : ["#ff8a8a", "#ff2f45"];
      this.bar(ctx, 34, barY, barW, barH, mFrac, this.ghost.p1 / 100, false, colM);
      this.bar(ctx, 578, barY, barW, barH, yFrac, this.ghost.p2 / 100, true, colY);

      ctx.textBaseline = "middle";
      ctx.font = '900 20px "Trebuchet MS", Arial, sans-serif';
      ctx.fillStyle = "#fff3d0"; ctx.textAlign = "left";
      ctx.fillText(this.nameOf("p1"), 36, barY + barH + 20);
      ctx.textAlign = "right";
      ctx.fillText(this.nameOf("p2"), 924, barY + barH + 20);

      // round pips
      for (let i = 0; i < 2; i++) {
        this.pip(ctx, 44 + i * 26, barY + barH + 42, this.wins.p1 > i);
        this.pip(ctx, 916 - i * 26, barY + barH + 42, this.wins.p2 > i);
      }

      // timer
      const t = Math.ceil(this.roundTimer);
      ctx.save();
      ctx.translate(W / 2, 56);
      ctx.fillStyle = "rgba(12,9,20,.9)";
      ctx.beginPath(); ctx.arc(0, 0, 40, 0, 6.283); ctx.fill();
      ctx.strokeStyle = "#f5e6c8"; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = t <= 10 ? "#ff3b4e" : "#ffc428";
      ctx.font = '900 40px "Trebuchet MS", Arial, sans-serif';
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(String(t).padStart(2, "0"), 0, 2);
      ctx.restore();
      ctx.fillStyle = "#d8cbb5"; ctx.font = '700 12px "Trebuchet MS", Arial, sans-serif';
      ctx.textAlign = "center"; ctx.fillText("ВРЕМЯ", W / 2, 108);

      // special meters
      this.meterBar(ctx, 34, 136, 210, m.meter, "СПЕЦ", false);
      this.meterBar(ctx, 716, 136, 210, y.meter, "СПЕЦ", true);
    }

    pip(ctx, x, y, on) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 4);
      ctx.fillStyle = on ? "#ffc428" : "rgba(255,255,255,.16)";
      ctx.strokeStyle = on ? "#fff3d0" : "rgba(255,255,255,.25)";
      ctx.lineWidth = 1.5;
      ctx.fillRect(-5, -5, 10, 10); ctx.strokeRect(-5, -5, 10, 10);
      ctx.restore();
    }

    meterBar(ctx, x, y, w, meter, label, rightToLeft) {
      const full = meter >= 50;
      ctx.fillStyle = "rgba(10,8,16,.85)";
      this.roundRect(ctx, x - 2, y - 2, w + 4, 14, 4); ctx.fill();
      ctx.strokeStyle = "rgba(245,230,200,.7)"; ctx.lineWidth = 1.5;
      this.roundRect(ctx, x - 2, y - 2, w + 4, 14, 4); ctx.stroke();
      const fw = (meter / 100) * w;
      const x0 = rightToLeft ? x + w - fw : x;
      const g = ctx.createLinearGradient(x, y, x + w, y);
      g.addColorStop(0, full ? "#ff5cc8" : "#6f5bb5");
      g.addColorStop(1, full ? "#ffd0f4" : "#59c7ff");
      ctx.fillStyle = g; ctx.fillRect(x0, y, fw, 10);
      ctx.fillStyle = "rgba(255,255,255,.75)"; ctx.font = '700 12px "Trebuchet MS", Arial, sans-serif';
      ctx.textAlign = rightToLeft ? "right" : "left"; ctx.textBaseline = "bottom";
      ctx.fillText(label + (full ? " ГОТОВ" : ""), rightToLeft ? x + w : x, y - 4);
      // 50% marker
      ctx.fillStyle = "rgba(255,255,255,.45)";
      ctx.fillRect(x + w / 2, y, 1, 10);
    }

    drawAnnounce(ctx) {
      if (!this.announce || this.announce.t <= 0) return;
      const a = this.announce;
      const alpha = Math.min(1, a.t / 18);
      const life = a.t / a.dur;
      const pop = 1 + Math.max(0, 0.16 * (life - 0.75));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(W / 2, 238);
      ctx.scale(pop, pop);
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.font = '900 62px "Trebuchet MS", Arial, sans-serif';
      ctx.lineWidth = 10; ctx.strokeStyle = "rgba(20,10,4,.9)";
      ctx.strokeText(a.text, 0, 0);
      const g = ctx.createLinearGradient(0, -40, 0, 40);
      g.addColorStop(0, "#fff0b8"); g.addColorStop(0.5, "#ffc428"); g.addColorStop(1, "#ff7a18");
      ctx.fillStyle = g; ctx.fillText(a.text, 0, 0);
      if (a.sub) {
        ctx.font = '800 24px "Trebuchet MS", Arial, sans-serif';
        ctx.lineWidth = 6; ctx.strokeStyle = "rgba(20,10,4,.9)";
        ctx.strokeText(a.sub, 0, 54);
        ctx.fillStyle = "#fff3d0"; ctx.fillText(a.sub, 0, 54);
      }
      ctx.restore();
    }

    drawDebug(ctx) {
      ctx.save();
      ctx.lineWidth = 2;
      for (const f of this.fighters) {
        const hu = f.hurt;
        ctx.strokeStyle = "rgba(80,190,255,.9)";
        ctx.strokeRect(hu.x, hu.y, hu.w, hu.h);
        const hb = f.hitbox();
        if (hb) { ctx.strokeStyle = "rgba(255,60,80,.95)"; ctx.strokeRect(hb.x, hb.y, hb.w, hb.h); }
      }
      ctx.fillStyle = "#9fe";
      ctx.font = "14px monospace"; ctx.textAlign = "left"; ctx.textBaseline = "top";
      ctx.fillText("state=" + this.state + " round=" + this.round + " scored=" + this.scoredRounds, 12, 120);
      this.fighters.forEach((f, i) => {
        ctx.fillText(f.id + " x=" + f.x.toFixed(0) + " y=" + f.y.toFixed(0) + " g=" + f.grounded + " st=" + f.state + " hs=" + f.hitstun + " gap=" + Math.abs(this.p1.x - this.p2.x).toFixed(0), 12, 140 + i * 18);
      });
      ctx.restore();
    }

    /* ---------------- self test ---------------- */

    runSelfTest() {
      this.audio.enabled = false;
      const out = [];
      const ok = (name, cond, extra) => out.push({ name, ok: !!cond, extra: extra === undefined ? null : extra });
      const slots = ["p1", "p2"];
      const foeOf = (slot) => (slot === "p1" ? "p2" : "p1");
      const reset = () => {
        this.p1.reset(400, 1, 0);
        this.p2.reset(520, -1, 0);
        this.state = "fight";
        this.hitstop = 0;
        this.projectiles = [];
        this.particles = [];
        this.wins = { p1: 0, p2: 0 };
        this.meters = { p1: 0, p2: 0 };
        this.roundTimer = this.data.rounds.time;
        this.roundWinner = null;
        this.scoredRounds = 0;
        this.announce = { text: "", sub: "", t: 0, dur: 1 };
      };
      const step = (n, inputs) => {
        for (let k = 0; k < n; k++) {
          const a = (inputs && inputs.p1) || Input.empty();
          const b = (inputs && inputs.p2) || Input.empty();
          this.p1.tick(a, this.p2, this);
          this.p2.tick(b, this.p1, this);
          if (this.state === "fight") { this.pushApart(); this.resolveHits(); this.updateProjectiles(); }
        }
      };
      try {
        const chars = this.data.characters;
        ok("characters", !!chars.mama && !!chars.yarik && !!chars.kirill, Object.keys(chars).join(","));
        ok("all characters complete", Object.values(chars).every((c) => c.id && c.name && c.frames && c.attacks && c.special));
        ok("frames loaded", this.loaded >= this.total, this.loaded + "/" + this.total);

        for (const slot of slots) {
          const foe = foeOf(slot);

          reset();
          this[slot].startAttack("punch", this);
          step(14);
          ok("punch damages " + slot, this[foe].health < 100, this[foe].health);

          reset();
          this[slot].startAttack("kick", this);
          step(18);
          ok("kick damages " + slot, this[foe].health < 100, this[foe].health);

          reset();
          const before = this[foe].health;
          this[slot].startAttack("punch", this);
          const blockInput = {};
          blockInput[foe] = { block: true };
          step(14, blockInput);
          const lost = before - this[foe].health;
          ok("block reduces damage " + slot, lost > 0 && lost <= 3, lost);

          reset();
          this[slot].reset(250, 1, 100);
          this[foe].reset(700, -1, 0);
          this.state = "fight";
          this[slot].startAttack("special", this);
          step(10);
          ok("special spawns projectile " + slot, this.projectiles.length > 0, this.projectiles.length);
          step(60);
          ok("special hits " + slot, this[foe].health < 100, this[foe].health);

          reset();
          this[foe].health = 1;
          this[slot].startAttack("kick", this);
          step(20);
          ok("KO ends round " + slot, this.state === "roundEnd" && this.wins[slot] === 1, this.state);

          reset();
          this[slot].health = 40; this[foe].health = 70;
          this.roundTimer = 0.001;
          this.updateFight();
          ok("time over picks winner " + slot, this.state === "roundEnd" && this.roundWinner === foe, this.roundWinner);
        }

        reset();
        this.p1.health = 50; this.p2.health = 50;
        this.roundTimer = 0.001;
        this.updateFight();
        ok("time over equal is draw", this.state === "roundEnd" && this.roundWinner === null, this.roundWinner);

        ok("round plan 2-0 ends", roundPlan({ p1: 2, p2: 0 }, 2).action === "end");
        ok("round plan 1-1 -> third", roundPlan({ p1: 1, p2: 1 }, 2).round === 3);
        ok("round plan 1-0 -> second", roundPlan({ p1: 1, p2: 0 }, 1).round === 2);
        ok("round plan 0-1 -> second", roundPlan({ p1: 0, p2: 1 }, 1).round === 2);
        ok("round plan 0-0 -> third", roundPlan({ p1: 0, p2: 0 }, 2).round === 3);
        ok("round plan 2-1 ends", roundPlan({ p1: 2, p2: 1 }, 3).action === "end");
        ok("round plan 1-2 ends", roundPlan({ p1: 1, p2: 2 }, 3).action === "end");

        this.buildSelectCards();
        const n = Object.keys(chars).length;
        const c1 = this.el.charListP1 ? this.el.charListP1.querySelectorAll(".char-card").length : -1;
        const c2 = this.el.charListP2 ? this.el.charListP2.querySelectorAll(".char-card").length : -1;
        ok("select cards p1", c1 === n, c1 + "/" + n);
        ok("select cards p2", c2 === n, c2 + "/" + n);
        ok("names use slots", this.nameOf("p1") === chars[this.choice.p1].name && this.nameOf("p2") === chars[this.choice.p2].name);
      } catch (e) {
        ok("exception", false, String(e && e.stack || e));
      }
      const passed = out.filter((t) => t.ok).length;
      window.__testResults = out;
      if (this.el.testout) {
        this.el.testout.hidden = false;
        this.el.testout.textContent = JSON.stringify({ passed, total: out.length, out }, null, 2);
      }
      this.el.menu.classList.remove("show");
      this.el.select.classList.remove("show");
      this.meters = { p1: 0, p2: 0 };
      this.wins = { p1: 0, p2: 0 };
      this.p1.reset(300, 1, 0);
      this.p2.reset(660, -1, 0);
      this.p1.state = this.p2.state = "idle";
      this.projectiles = [];
      this.particles = [];
      this.state = "title";
      return out;
    }
  }

  window.Game = Game;
  window.roundPlan = roundPlan;
  Game.nameOf = (slot) => (window.__game ? window.__game.nameOf(slot) : String(slot).toUpperCase());

  function boot() {
    const canvas = document.getElementById("game");
    if (!canvas) return;
    const audio = new AudioMan(window.GAME_DATA);
    const input = new Input();
    const game = new Game(canvas, window.GAME_DATA, audio, input);
    const pause = document.getElementById("btnPause");
    if (pause) pause.hidden = true;
    window.__audio = audio;
    window.__input = input;
    return game;
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();

/* Keyboard + touch controls -> one action snapshot per tick. */
(function () {
  "use strict";

  const KEYMAP = {
    a: "left", arrowleft: "left",
    d: "right", arrowright: "right",
    w: "up", arrowup: "up",
    s: "down", arrowdown: "down",
    j: "punch", z: "punch",
    k: "kick", x: "kick",
    l: "block", c: "block",
    u: "special", v: "special",
    escape: "pause", p: "pause",
  };

  class Input {
    constructor() {
      this.held = {};
      this.just = {};
      this.stick = { x: 0, y: 0, active: false, id: null };
      this.touchHeld = {};
      this.touchJust = {};
      this.pauseCb = null;
      this._bindKeyboard();
      this._bindTouch();
      this._detectTouch();
    }

    _detectTouch() {
      const q = new URLSearchParams(location.search);
      const force = q.get("touch");
      let touch = force === "1";
      if (force !== "0") {
        touch = touch || (navigator.maxTouchPoints || 0) > 0 ||
          (window.matchMedia && matchMedia("(pointer: coarse)").matches);
      }
      if (touch) document.body.classList.add("touch");
      window.addEventListener("touchstart", () => document.body.classList.add("touch"), { passive: true, once: true });
    }

    _base(action) {
      const k = this.held[action] || this.touchHeld[action];
      const j = this.just[action] || this.touchJust[action];
      return { held: !!k, just: !!j };
    }

    _bindKeyboard() {
      const norm = (e) => (e.key || "").toLowerCase();
      window.addEventListener("keydown", (e) => {
        const k = norm(e);
        const action = KEYMAP[k];
        if (!action) return;
        if (["left", "right", "up", "down", "punch", "kick", "block", "special", "pause"].includes(action)) {
          e.preventDefault();
        }
        if (e.repeat) return;
        this.held[action] = true;
        this.just[action] = true;
      }, { passive: false });
      window.addEventListener("keyup", (e) => {
        const action = KEYMAP[norm(e)];
        if (!action) return;
        this.held[action] = false;
      });
      window.addEventListener("blur", () => { this.held = {}; this.just = {}; });
    }

    _bindTouch() {
      const stick = document.getElementById("stick");
      const knob = document.getElementById("stickKnob");
      if (stick) {
        const radius = () => Math.max(30, stick.clientWidth * 0.36);
        const update = (e) => {
          const r = stick.getBoundingClientRect();
          let dx = e.clientX - (r.left + r.width / 2);
          let dy = e.clientY - (r.top + r.height / 2);
          const max = radius();
          const len = Math.hypot(dx, dy) || 1;
          const cl = Math.min(1, len / max);
          const nx = dx / len, ny = dy / len;
          this.stick.x = nx * cl; this.stick.y = ny * cl;
          if (knob) knob.style.transform = `translate(${this.stick.x * max}px,${this.stick.y * max}px)`;
          const dz = 0.28;
          const wasUp = this.touchHeld.up;
          this.touchHeld.left = this.stick.x < -dz;
          this.touchHeld.right = this.stick.x > dz;
          this.touchHeld.down = this.stick.y > dz;
          this.touchHeld.up = this.stick.y < -dz;
          if (this.touchHeld.up && !wasUp) this.touchJust.jump = true;
        };
        const end = () => {
          this.stick.active = false; this.stick.id = null;
          this.stick.x = 0; this.stick.y = 0;
          this.touchHeld.left = this.touchHeld.right = this.touchHeld.up = this.touchHeld.down = false;
          if (knob) knob.style.transform = "translate(0,0)";
        };
        stick.addEventListener("pointerdown", (e) => {
          e.preventDefault();
          this.stick.active = true; this.stick.id = e.pointerId;
          stick.setPointerCapture(e.pointerId);
          update(e);
        });
        stick.addEventListener("pointermove", (e) => {
          if (!this.stick.active || e.pointerId !== this.stick.id) return;
          e.preventDefault(); update(e);
        });
        stick.addEventListener("pointerup", (e) => { if (e.pointerId === this.stick.id) end(); });
        stick.addEventListener("pointercancel", (e) => { if (e.pointerId === this.stick.id) end(); });
        stick.addEventListener("lostpointercapture", end);
      }

      document.querySelectorAll(".tbtn[data-action]").forEach((btn) => {
        const action = btn.getAttribute("data-action");
        const down = (e) => {
          e.preventDefault();
          btn.setPointerCapture && btn.setPointerCapture(e.pointerId);
          this.touchHeld[action] = true;
          this.touchJust[action] = true;
          btn.classList.add("down");
        };
        const up = (e) => {
          if (e) e.preventDefault();
          this.touchHeld[action] = false;
          btn.classList.remove("down");
        };
        btn.addEventListener("pointerdown", down);
        btn.addEventListener("pointerup", up);
        btn.addEventListener("pointercancel", up);
        btn.addEventListener("lostpointercapture", up);
        btn.addEventListener("contextmenu", (e) => e.preventDefault());
      });
    }

    poll() {
      const s = {
        left: this._base("left").held,
        right: this._base("right").held,
        down: this._base("down").held,
        block: this._base("block").held,
        jump: this._base("up").just || this._base("jump").just,
        punch: this._base("punch").just,
        kick: this._base("kick").just,
        special: this._base("special").just,
        pause: this._base("pause").just,
      };
      this.just = {};
      this.touchJust = {};
      return s;
    }

    /* Used by the CPU and by the demo mode. */
    static empty() {
      return { left: false, right: false, down: false, block: false,
        jump: false, punch: false, kick: false, special: false, pause: false };
    }
  }

  window.Input = Input;
})();

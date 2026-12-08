/* Fighter state machine + simple CPU. One tick = 1/60 s. */
(function () {
  "use strict";

  const TICK = 1 / 60;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  class Fighter {
    constructor(cfg, opts) {
      this.cfg = cfg;
      this.id = cfg.id;
      this.name = cfg.name;
      this.x = opts.x;
      this.y = opts.y;
      this.facing = opts.facing;           // 1 = looks right, -1 = looks left
      this.health = cfg.health;
      this.maxHealth = cfg.health;
      this.meter = opts.meter || 0;
      this.wins = 0;
      this.vx = 0;
      this.vy = 0;
      this.grounded = true;
      this.state = "idle";
      this.animT = 0;
      this.frame = 0;
      this.attack = null;
      this.attackT = 0;
      this.attackHit = false;
      this.airAttackUsed = false;
      this.hitstun = 0;
      this.hitstunMax = 0;
      this.blockstun = 0;
      this.blocking = false;
      this.crouching = false;
      this.ko = false;
      this.koT = 0;
      this.flash = 0;
      this.landT = 0;
      this.projectileFired = false;
    }

    reset(x, facing, meter) {
      this.x = x; this.y = this.cfg.groundY ?? 470;
      this.facing = facing;
      this.vx = 0; this.vy = 0; this.grounded = true;
      this.health = this.maxHealth;
      this.meter = clamp(meter || 0, 0, 100);
      this.state = "idle"; this.animT = 0; this.frame = 0;
      this.attack = null; this.attackT = 0; this.attackHit = false;
      this.airAttackUsed = false;
      this.hitstun = 0; this.hitstunMax = 0; this.blockstun = 0;
      this.blocking = false; this.crouching = false;
      this.ko = false; this.koT = 0; this.flash = 0; this.landT = 0;
      this.projectileFired = false;
    }

    get hurt() {
      const h = this.crouching ? this.cfg.hurt.crouch : this.cfg.hurt.h;
      const w = this.cfg.hurt.w;
      return { x: this.x - w / 2, y: this.y - h, w, h };
    }

    attackActive() {
      if (!this.attack) return false;
      const d = this.attack.data;
      return this.attackT >= d.startup && this.attackT < d.startup + d.active;
    }

    hitbox() {
      if (!this.attack || !this.attackActive()) return null;
      if (this.attack.kind === "special") return null;
      const d = this.attack.data.hit;
      const x = this.facing > 0 ? this.x + d.x : this.x - d.x - d.w;
      return { x, y: this.y + d.y, w: d.w, h: d.h };
    }

    startAttack(kind, game) {
      let data, anim;
      if (kind === "special") {
        data = this.cfg.special;
        if (this.meter < data.cost) return false;
        this.meter -= data.cost;
        anim = data.anim;
        game.audio.play(data.sfx, { volume: 0.75 });
      } else if (!this.grounded) {
        data = this.cfg.attacks.air;
        anim = data.anim;
        this.airAttackUsed = true;
        game.audio.play(data.swing, { volume: 0.6 });
      } else {
        data = this.cfg.attacks[kind];
        anim = data.anim;
        game.audio.play(data.swing, { volume: 0.7 });
      }
      const frames = this.cfg.frames[anim] ? anim : "punch";
      this.attack = {
        kind,
        data,
        anim: frames,
        total: data.startup + data.active + data.recovery,
      };
      this.attackT = 0;
      this.attackHit = false;
      this.projectileFired = false;
      this.state = kind === "special" ? "special" : "attack";
      this.animT = 0;
      return true;
    }

    takeHit(attacker, data, blocked, game) {
      if (blocked) {
        const chip = Math.max(1, Math.round(data.damage * 0.15));
        this.health = Math.max(0, this.health - chip);
        this.blockstun = Math.max(this.blockstun, 9);
        this.vx = attacker.facing * 70;
        this.meter = clamp(this.meter + 3, 0, 100);
        game.audio.play("block", { volume: 0.85 });
        game.spawnFx("stars", this.x + attacker.facing * 10, this.y - 150, 0.5);
        game.shake = Math.max(game.shake, 3);
        if (this.health <= 0) { this.ko = true; this.hitstun = 0; }
        return false;
      }
      this.health = Math.max(0, this.health - data.damage);
      this.attack = null;
      this.attackT = 0;
      this.hitstun = data.stun;
      this.hitstunMax = data.stun;
      this.blockstun = 0;
      this.blocking = false;
      this.vx = attacker.facing * (data.push || 180);
      this.vy = Math.min(this.vy, -60);
      this.grounded = false;
      this.flash = 6;
      this.meter = clamp(this.meter + 5, 0, 100);
      attacker.meter = clamp(attacker.meter + (data.meter || 8), 0, 100);
      game.hitstop = Math.max(game.hitstop, data.damage >= 12 ? 7 : 5);
      game.shake = Math.max(game.shake, data.damage >= 12 ? 10 : 6);
      game.audio.play(data.hitSfx || "hit_light", { volume: 0.9 });
      const fx = data.damage >= 12 ? "impact" : "impact";
      game.spawnFx(fx, this.x + attacker.facing * -10, this.y - 145, data.damage >= 12 ? 1.15 : 0.8);
      if (this.health <= 0) {
        this.ko = true;
        this.hitstun = 0;
        this.vy = -260;
        game.audio.play("ko", { volume: 1 });
        game.shake = 12;
      }
      return true;
    }

    tick(input, foe, game) {
      const dt = TICK;
      this.animT++;
      if (this.flash > 0) this.flash--;
      if (this.landT > 0) this.landT--;

      // meter slowly builds, so a passive player can still use a special
      this.meter = clamp(this.meter + 0.03, 0, 100);

      if (this.ko) {
        this.koT++;
        this.vy += this.cfg.gravity * dt;
        this.y += this.vy * dt;
        if (this.y >= game.ground) { this.y = game.ground; this.vy = 0; }
        this.x += this.vx * dt;
        this.vx *= 0.86;
        this.x = clamp(this.x, 70, game.stage.w - 70);
        return;
      }

      // gravity
      if (!this.grounded) {
        this.vy += this.cfg.gravity * dt;
        this.y += this.vy * dt;
        if (this.y >= game.ground) {
          this.y = game.ground;
          this.vy = 0;
          this.grounded = true;
          this.airAttackUsed = false;
          this.landT = 8;
          game.audio.play("land", { volume: 0.5 });
        }
      }

      // timers
      if (this.hitstun > 0) this.hitstun--;
      if (this.blockstun > 0) this.blockstun--;

      // face the opponent while neutral, so backpedalling still guards
      if (this.grounded && !this.attack && this.hitstun <= 0 && foe) {
        this.facing = foe.x >= this.x ? 1 : -1;
      }

      // attack timeline
      if (this.attack) {
        this.attackT++;
        const d = this.attack.data;
        if (this.attack.kind === "special" && !this.projectileFired && this.attackT >= (d.spawn || 6)) {
          this.projectileFired = true;
          game.spawnProjectile(this, d);
        }
        if (this.attackT >= this.attack.total) {
          this.attack = null;
          this.attackT = 0;
          this.state = this.grounded ? "idle" : "jump";
        }
      }

      this.blocking = !!(input.block && this.grounded && !this.attack && this.hitstun <= 0);
      this.crouching = !!(input.down && this.grounded && !this.blocking && !this.attack && this.hitstun <= 0);

      // stun locks everything else
      if (this.hitstun > 0) {
        this.x += this.vx * dt;
        this.vx *= 0.88;
        this.x = clamp(this.x, 70, game.stage.w - 70);
        this.state = "hit";
        return;
      }
      if (this.blockstun > 0 || this.blocking) {
        this.x += this.vx * dt;
        this.vx *= 0.8;
        this.x = clamp(this.x, 70, game.stage.w - 70);
        this.state = "block";
        return;
      }
      if (this.attack) {
        this.state = "attack";
        return;
      }

      // jump
      if (this.grounded && input.jump) {
        this.vy = this.cfg.jump;
        this.grounded = false;
        this.airAttackUsed = false;
        this.landT = 0;
        this.state = "jump";
        game.audio.play("jump", { volume: 0.5 });
      }

      // attacks
      if (input.special && this.meter >= this.cfg.special.cost) {
        if (this.startAttack("special", game)) return;
      }
      if (input.punch) {
        if (this.grounded) { if (this.startAttack("punch", game)) return; }
        else if (!this.airAttackUsed) { if (this.startAttack("punch", game)) return; }
      }
      if (input.kick) {
        if (this.grounded) { if (this.startAttack("kick", game)) return; }
        else if (!this.airAttackUsed) { if (this.startAttack("kick", game)) return; }
      }

      // movement
      if (this.crouching) {
        this.vx = 0;
        this.state = "crouch";
      } else if (!this.grounded) {
        if (input.left) this.vx = -this.cfg.walk * 0.85;
        else if (input.right) this.vx = this.cfg.walk * 0.85;
        this.x += this.vx * dt;
        this.x = clamp(this.x, 70, game.stage.w - 70);
        this.state = "jump";
      } else {
        let dir = 0;
        if (input.left) dir -= 1;
        if (input.right) dir += 1;
        this.vx = dir * this.cfg.walk;
        this.x += this.vx * dt;
        this.x = clamp(this.x, 70, game.stage.w - 70);
        this.state = dir ? "walk" : "idle";
      }
    }

    currentAnim() {
      if (this.ko) return { name: "fall", hold: true };
      if (this.hitstun > 0) return { name: "damage" };
      if (this.attack) return { name: this.attack.anim, attack: true };
      if (!this.grounded) return { name: "jump" };
      if (this.landT > 0) return { name: "jump" };
      if (this.blocking || this.blockstun > 0) return { name: "block" };
      if (this.crouching) return { name: "crouch" };
      if (this.state === "walk") return { name: "run" };
      return { name: "idle" };
    }

    animFrame() {
      const anim = this.currentAnim();
      const frames = this.cfg.frames[anim.name] || this.cfg.frames.idle;
      const n = frames.length;
      if (!n) return 0;
      if (anim.attack) {
        const p = Math.min(0.999, this.attackT / Math.max(1, this.attack.total));
        return Math.min(n - 1, Math.floor(p * n));
      }
      if (anim.name === "damage" && this.hitstunMax > 0) {
        const p = 1 - this.hitstun / this.hitstunMax;
        return Math.min(n - 1, Math.max(0, Math.floor(p * n)));
      }
      if (anim.name === "fall" && this.ko) {
        return Math.min(n - 1, Math.floor(this.koT / 7));
      }
      if (anim.name === "jump") {
        if (this.landT > 0) return n - 1;
        if (this.vy < -120) return Math.max(0, n - 3);
        if (this.vy > 120) return Math.max(0, n - 2);
        return Math.max(0, n - 3);
      }
      const fps = { idle: 6, run: 11, block: 8, crouch: 5, damage: 12, fall: 8 }[anim.name] || 6;
      const step = Math.max(1, Math.round(60 / fps));
      return Math.floor(this.animT / step) % n;
    }

    draw(ctx, game) {
      const anim = this.currentAnim();
      const frames = this.cfg.frames[anim.name] || this.cfg.frames.idle;
      this.frame = this.animFrame();
      const src = frames[this.frame];
      const img = game.images[src];
      if (!img || !img.complete || !img.naturalWidth) return;
      const flip = this.facing !== this.cfg.spriteFacing;
      ctx.save();
      ctx.translate(this.x, this.y);
      if (flip) ctx.scale(-1, 1);
      if (this.flash > 0) ctx.filter = "brightness(2.2) saturate(0.4)";
      ctx.drawImage(img, -240, -320);
      ctx.restore();
    }
  }

  class AI {
    constructor(game, me, foe, level) {
      this.game = game; this.me = me; this.foe = foe;
      this.level = level || 1;
      this.cool = 10;
      this.hold = { left: false, right: false, block: false, down: false };
      this.just = {};
    }

    think() {
      const me = this.me, foe = this.foe;
      const d = Math.abs(me.x - foe.x);
      const foeAttacking = foe.attack &&
        foe.attackT < foe.attack.data.startup + foe.attack.data.active;

      // emergency guard, reacts every tick
      if (foeAttacking && d < 175 && Math.random() < 0.07) {
        this.hold = { left: false, right: false, block: true, down: false };
        this.cool = 6;
      }

      if (this.cool-- > 0) {
        return Object.assign({}, this.hold, {
          jump: false, punch: false, kick: false, special: false, pause: false,
        });
      }
      this.cool = 9 + Math.floor(Math.random() * 10);

      const cmd = { left: false, right: false, block: false, down: false,
        jump: false, punch: false, kick: false, special: false, pause: false };

      if (foeAttacking && d < 175 && Math.random() < 0.55) {
        cmd.block = true;
        this.cool = 7 + Math.floor(Math.random() * 6);
      } else if (d > 125) {
        if (me.x < foe.x) cmd.right = true; else cmd.left = true;
        if (Math.random() < 0.05) cmd.jump = true;
      } else {
        const r = Math.random();
        if (r < 0.34) cmd.punch = true;
        else if (r < 0.68) cmd.kick = true;
        else if (r < 0.84 && me.meter >= me.cfg.special.cost) cmd.special = true;
        else cmd.block = true;
      }
      this.hold = { left: cmd.left, right: cmd.right, block: cmd.block, down: cmd.down };
      return cmd;
    }
  }

  window.Fighter = Fighter;
  window.AI = AI;
  window.TICK = TICK;
})();

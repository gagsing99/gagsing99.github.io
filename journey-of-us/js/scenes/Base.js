/**
 * Shared scene base classes + helpers.
 *  - JOU.Grid        : BFS pathfinding on ASCII grids ('#' = wall)
 *  - JOU.Flow        : world completion / progression
 *  - JOU.ExploreBase : top-down exploration scene (movement, walls, pickups, hazards)
 *  - JOU.MiniScene   : base for overlay mini-games (travel destinations, festival games)
 */
JOU.Grid = {
  /** rows: array of strings. Returns array of [x,y] from start (exclusive) to goal (inclusive), or null. */
  bfs(rows, sx, sy, gx, gy) {
    const H = rows.length, W = rows[0].length;
    const key = (x, y) => y * W + x, prev = new Map([[key(sx, sy), null]]), q = [[sx, sy]];
    while (q.length) {
      const [x, y] = q.shift();
      if (x === gx && y === gy) {
        const path = []; let k = key(x, y);
        while (prev.get(k) !== null) { path.unshift([k % W, Math.floor(k / W)]); k = prev.get(k); }
        return path;
      }
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(d => {
        const nx = x + d[0], ny = y + d[1];
        if (nx < 0 || ny < 0 || nx >= W || ny >= H || rows[ny][nx] === '#' || prev.has(key(nx, ny))) return;
        prev.set(key(nx, ny), key(x, y)); q.push([nx, ny]);
      });
    }
    return null;
  }
};

JOU.Flow = {
  /** Completes world idx (0-4). Worlds 0-3 award a Moment of Us token and show the level-complete screen. */
  finishWorld(scene, idx) {
    if (idx <= 3) JOU.Progress.collect('token', 'moment-' + (idx + 1));
    JOU.Progress.completeWorld(idx);
    JOU.Audio.sfx('token');
    JOU.Gfx.go(scene, idx === 4 ? 'EndingScene' : 'LevelCompleteScene', { world: idx });
  },
  /** Starts the next unfinished world (used by Continue). */
  resume(scene) {
    const n = JOU.Progress.nextWorld();
    JOU.Gfx.go(scene, JOU.CONFIG.FLOW[Math.min(n, 5)]);
  }
};

JOU.ExploreBase = class extends Phaser.Scene {
  initExplore(worldW, worldH) {
    this._leaving = false;
    this.worldW = worldW; this.worldH = worldH;
    this.physics.world.setBounds(0, 0, worldW, worldH);
    this.cameras.main.setBounds(0, 0, worldW, worldH).fadeIn(450, 20, 8, 30);
    this.walls = this.physics.add.staticGroup();
    this.pickups = []; this.hazards = []; this.invuln = 0; this.speed = 150; this.dustT = 0;
  }

  /** invisible collision wall, x/y = top-left */
  addWall(x, y, w, h) {
    const r = this.add.rectangle(x + w / 2, y + h / 2, w, h, 0x000000, 0);
    this.walls.add(r);
    return r;
  }

  addPlayer(x, y) {
    const p = this.player = this.physics.add.sprite(x, y, 'girl_0').setOrigin(0.5, 1).setDepth(500);
    p.body.setSize(20, 16).setOffset(12, 46);
    p.setCollideWorldBounds(true);
    this.physics.add.collider(p, this.walls);
    this.controls = new JOU.TouchControls(this, { minY: 110 });
    this.cameras.main.startFollow(p, true, 0.12, 0.12);
    return p;
  }

  /** player's "feet" centre, used for distance checks */
  get pp() { return { x: this.player.x, y: this.player.y - 14 }; }

  scr(x, y) { const c = this.cameras.main; return { x: x - c.scrollX, y: y - c.scrollY }; }

  addPickup(kind, id, x, y) {
    if (JOU.Progress.has(kind, id)) return null; // never respawn collected items
    const glow = this.add.image(x, y, 'glow').setTint(kind === 'star' ? 0xffe27a : kind === 'grape' ? 0xb36bff : 0xff7c9a).setAlpha(0.55).setDepth(40);
    const s = this.add.image(x, y, JOU.Inventory.ICONS[kind]).setDepth(41);
    this.tweens.add({ targets: [s, glow], y: y - 6, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    this.tweens.add({ targets: glow, scale: { from: 0.8, to: 1.15 }, duration: 1100, yoyo: true, repeat: -1 });
    const pk = { kind, id, s, glow, x, y };
    this.pickups.push(pk);
    return pk;
  }

  /**
   * hazard: any game object, r = hit radius. If `nap` is given ({awake, sleep} in ms) the hazard
   * periodically dozes off (translucent, harmless, its tween `tw` paused) so that 1-tile corridors
   * can always be passed by timing.
   */
  addHazard(obj, r, tw, nap) {
    obj.hr = r; obj.tw = tw || null; obj.grace = 0; obj.sleeping = false;
    if (nap) {
      obj.awakeMs = nap.awake; obj.sleepMs = nap.sleep; obj.cyc = Math.random() * nap.awake;
      obj.zz = JOU.Gfx.txt(this, obj.x, obj.y, 'z z', 14, '#bfe3ff', { fontStyle: 'bold' }).setDepth(460).setVisible(false);
    }
    this.hazards.push(obj); return obj;
  }

  updateHazards(delta) {
    this.hazards.forEach(h => {
      if (!h.awakeMs) return;
      h.cyc += delta;
      if (!h.sleeping && h.cyc > h.awakeMs) { h.sleeping = true; h.cyc = 0; h.setAlpha(0.4); if (h.tw) h.tw.pause(); h.zz.setVisible(true); }
      else if (h.sleeping && h.cyc > h.sleepMs) { h.sleeping = false; h.cyc = 0; h.grace = 700; h.setAlpha(1); if (h.tw) h.tw.resume(); h.zz.setVisible(false); }
      if (h.grace > 0) h.grace -= delta;
      h.zz.setPosition(h.x + 10, h.y - 24);
    });
  }

  /** call from scene.update */
  updateExplore(time, delta) {
    const p = this.player, v = this.controls.get(), moving = Math.hypot(v.x, v.y) > 0.05;
    p.setVelocity(v.x * this.speed, v.y * this.speed);
    if (moving) {
      if (Math.abs(v.x) > 0.1) p.setFlipX(v.x < 0);
      p.anims.play('girl_walk', true);
      p.angle = Math.sin(time / 90) * 3;
      this.dustT -= delta;
      if (this.dustT <= 0) {
        this.dustT = 160;
        const d = this.add.image(p.x, p.y - 2, 'dot').setAlpha(0.4).setDepth(60).setTint(0xfff1d6);
        this.tweens.add({ targets: d, alpha: 0, scale: 2.5, duration: 450, onComplete: () => d.destroy() });
      }
    } else {
      p.anims.stop(); p.setTexture('girl_0'); p.angle = 0;
      p.scaleY = 1 + Math.sin(time / 380) * 0.018; // idle breathing
    }
    const c = this.pp;
    this.pickups = this.pickups.filter(pk => {
      if (Math.hypot(pk.x - c.x, pk.y - c.y) > 28) return true;
      const sp = this.scr(pk.x, pk.y);
      if (JOU.Inventory.pickup(this, pk.kind, pk.id, sp.x, sp.y)) this.onPickup(pk);
      pk.s.destroy(); pk.glow.destroy();
      return false;
    });
    this.updateHazards(delta);
    if (this.invuln > 0) this.invuln -= delta;
    else this.hazards.forEach(h => {
      if (h.active && !h.sleeping && h.grace <= 0 && this.invuln <= 0 && Math.hypot(h.x - c.x, h.y - c.y) < h.hr + 10) this.hurt(h);
    });
  }

  onPickup(pk) { /* override */ }
  onHurt(h) { /* override */ }

  hurt(h) {
    this.invuln = 1500;
    JOU.Audio.sfx('hit');
    this.cameras.main.shake(180, 0.006);
    this.tweens.add({ targets: this.player, alpha: { from: 0.3, to: 1 }, duration: 120, repeat: 10 });
    this.onHurt(h);
  }
};

JOU.MiniScene = class extends Phaser.Scene {
  init(data) { this.mini = data || {}; this._done = false; this._leaving = false; this.score = 0; }

  /** Call first in create(): fades in and builds the HUD. */
  begin(title, objective, counters) {
    this.cameras.main.fadeIn(300, 20, 8, 30);
    this.hud = new JOU.HUD(this, { title, objective, counters: counters || [] });
    this.controls = null;
  }

  /** success -> celebrate and return to the parent; failure -> retry panel */
  finish(success, msg, score) {
    if (this._done) return; this._done = true;
    if (success) {
      this.score = score !== undefined ? score : this.score;
      JOU.Progress.addScore(this.score);
      JOU.Audio.sfx('win');
      JOU.Gfx.burst(this, 240, 400, 0xffd98a, 30);
      JOU.Dialogue.pop(this, msg || 'Complete!', '#ffd98a', 420);
      this.time.delayedCall(1700, () => this.close({ success: true, score: this.score }));
    } else {
      JOU.Audio.sfx('fail');
      this.failPanel(msg);
    }
  }

  failPanel(msg) {
    const G = JOU.Gfx, W = JOU.CONFIG.W;
    const fails = (this.registry.get('fails:' + this.scene.key) || 0) + 1;
    this.registry.set('fails:' + this.scene.key, fails);
    const dim = this.add.rectangle(W / 2, 427, W, 854, 0x000000, 0.65).setDepth(4000).setInteractive();
    const parts = [dim, G.panel(this, W / 2, 420, 380, 250, 0x1b1030, 0.97).setDepth(4001),
      G.title(this, W / 2, 350, msg || 'So close!', 26, '#ffd98a', { wordWrap: { width: 330 } }).setDepth(4002),
      G.txt(this, W / 2, 392, JOU.Dialogue.line('wrong'), 15, '#fff1d6', { wordWrap: { width: 320 } }).setDepth(4002),
      G.button(this, W / 2, 450, 240, 50, 'Try Again', () => this.scene.restart(this.mini)).setDepth(4002)];
    if (fails >= 2) {
      parts.push(G.button(this, W / 2, 512, 240, 46, 'Skip (I owe you a kiss)', () => { this.score = 20; JOU.Progress.addScore(20); this.close({ success: true, score: 20, skipped: true }); }, { color: 0x4a2c6a, size: 15 }).setDepth(4002));
    }
  }

  close(result) {
    const parent = this.mini.parent;
    this.scene.stop();
    if (parent) { this.scene.resume(parent); this.scene.get(parent).events.emit('mini-done', this.scene.key, result); }
  }
};

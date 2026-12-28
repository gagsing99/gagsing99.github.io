/**
 * WORLD 5 - The Final Love Quest.
 * A generated-but-fixed garden maze (verified solvable) with napping patrol clouds, one BFS-chasing
 * cloud, 4 hearts + 3 stars. The vault stays sealed until every collectible and all four
 * Moments of Us are owned; then a puzzle opens it and only THEN does the treasure chest appear.
 */
JOU.register(class FinalQuestScene extends JOU.ExploreBase {
  constructor() { super('FinalQuestScene'); }

  create() {
    const G = JOU.Gfx;
    this.T = 36; this.ox = 6; this.oy = 110;
    this.map = [
      '#############', '#####...#####', '#####...#####', '#####D#######', '#####.#######', '#.....#.....#', '###.#.###.#.#',
      '#...#...#.#.#', '#.#####.###.#', '#...#.......#', '#.#.#.#####.#', '#.#.#.#...#.#', '#.#.###.#.###', '#.#.....#...#',
      '#######.###.#', '#.....#...#.#', '#.###.#####.#', '#.#.........#', '#.#.#######.#', '#.#.#...#...#', '#.###.#.#.###',
      '#.....#.#.#.#', '#######.#.#.#', '#S......#...#', '#############'];
    // 'D' (door) counts as wall for pathfinding until opened
    this.rows = this.map.map(r => r.replace('D', '#'));
    this.initExplore(480, this.oy + 25 * this.T + 40);
    JOU.Audio.theme('final');
    this.speed = 150; this.vaultOpen = false; this.chest = null; this.puzzleOn = false; this.cool = 0; this.bonks = 0;
    this.safe = { x: this.cx(1), y: this.cy(23) + 14 }; this.safeT = 0;
    this.buildGarden();

    this.addPlayer(this.cx(1), this.cy(23) + 14);
    // collectibles at dead ends
    [[9, 7], [5, 11], [1, 13], [11, 21]].forEach((p, i) => this.addPickup('heart', 'w5-heart-' + (i + 1), this.cx(p[0]), this.cy(p[1])));
    [[7, 5], [1, 5], [11, 11]].forEach((p, i) => this.addPickup('star', 'w5-star-' + (i + 1), this.cx(p[0]), this.cy(p[1])));

    // napping patrol clouds along corridors
    [[4, 17, 10, 17, 4200], [6, 9, 11, 9, 3600], [3, 13, 7, 13, 3000], [11, 15, 11, 19, 3300], [4, 23, 7, 23, 3000]].forEach(p => this.cloud(p[0], p[1], p[2], p[3], p[4]));
    // the chaser (BFS pathfinding)
    this.chaser = this.makeCloud(this.cx(8), this.cy(15), 1.5, 0xd96b7a);
    this.addHazard(this.chaser, 19, null, { awake: 5200, sleep: 2200 });
    this.chaser.home = { c: 8, r: 15 }; this.chaser.pathT = 0; this.chaser.path = null;

    this.hud = new JOU.HUD(this, {
      title: JOU.CONFIG.WORLD_NAMES[4], objective: 'Collect 4 hearts and 3 stars',
      counters: [{ kind: 'heart', need: 4, prefix: 'w5-' }, { kind: 'star', need: 3, prefix: 'w5-' }, { kind: 'token' }]
    });
    this.refreshObjective();
    this.time.delayedCall(600, () => JOU.Dialogue.say(this, 'The vault at the top is sealed. Find every heart and star. Beware the sulky clouds. They nap now and then.', 'him', 4500));
  }

  cx(c) { return this.ox + c * this.T + this.T / 2; }
  cy(r) { return this.oy + r * this.T + this.T / 2; }
  tileOf(x, y) { return { c: Math.floor((x - this.ox) / this.T), r: Math.floor((y - this.oy) / this.T) }; }

  have() { return { h: JOU.Progress.countPrefix('heart', 'w5-'), s: JOU.Progress.countPrefix('star', 'w5-'), t: JOU.Progress.tokens() }; }
  ready() { const v = this.have(); return v.h >= 4 && v.s >= 3 && v.t >= 4; }
  refreshObjective() {
    if (this.vaultOpen) return this.hud.setObjective('Claim the anniversary treasure!');
    const v = this.have();
    this.hud.setObjective(v.h >= 4 && v.s >= 3 ? 'Reach the vault at the top!' : 'Collect 4 hearts and 3 stars');
  }

  update(time, delta) {
    if (this.puzzleOn) return;
    this.updateExplore(time, delta);
    const c = this.pp;
    this.safeT -= delta;
    if (this.safeT <= 0 && this.hazards.every(h => Math.hypot(h.x - c.x, h.y - c.y) > 80)) { this.safe = { x: this.player.x, y: this.player.y }; this.safeT = 400; }
    this.moveChaser(delta, c);
    // vault door
    if (!this.vaultOpen && time > this.cool && Math.hypot(this.cx(5) - c.x, this.cy(4) - c.y) < 34) { this.cool = time + 5000; this.tryVault(); }
    if (this.chest && !this.opening && Math.hypot(this.chest.x - c.x, this.chest.y - c.y) < 40) this.openChest();
  }

  onPickup(pk) {
    this.refreshObjective();
    const v = this.have();
    JOU.Dialogue.say(this, JOU.Dialogue.line(pk.kind) + ' (' + (pk.kind === 'heart' ? v.h + '/4' : v.s + '/3') + ')', 'her', 2400);
    if (v.h >= 4 && v.s >= 3) JOU.Dialogue.pop(this, 'The vault is calling!', '#ffd98a', 330);
  }

  onHurt() {
    this.bonks++;
    JOU.Dialogue.say(this, ['A sulky cloud rained on you. Back to safety!', 'Bonk! Even grumpy clouds cannot dim you.', 'Plot twist: the cloud is jealous. Again.'][this.bonks % 3], 'him', 2200);
    this.player.setPosition(this.safe.x, this.safe.y);
  }

  // ---------- clouds ----------
  makeCloud(x, y, sc, tint) {
    const c = this.add.container(x, y).setDepth(450).setScale(sc);
    const g = this.add.graphics();
    const col = tint || 0x6a5a8a;
    g.fillStyle(0x000000, 0.25).fillEllipse(0, 18, 36, 8);
    g.fillStyle(col, 1).fillCircle(-10, 2, 11).fillCircle(4, -4, 13).fillCircle(14, 4, 10).fillRoundedRect(-18, 2, 38, 13, 6);
    g.fillStyle(0xffffff, 0.18).fillCircle(0, -8, 6);
    g.fillStyle(0x1a0f2b, 1).fillCircle(-5, 2, 2).fillCircle(7, 2, 2);
    g.lineStyle(2, 0x1a0f2b, 1).lineBetween(-9, -3, -3, 0).lineBetween(11, -3, 5, 0).beginPath().arc(1, 11, 4, Math.PI + 0.3, -0.3).strokePath();
    g.fillStyle(0xffe27a, 1).fillTriangle(-2, 14, 4, 14, -1, 22).fillTriangle(1, 18, 6, 18, -2, 27);
    c.add(g);
    this.tweens.add({ targets: g, y: -4, duration: 420, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    return c;
  }
  cloud(c1, r1, c2, r2, dur) {
    const c = this.makeCloud(this.cx(c1), this.cy(r1), 1);
    const tw = this.tweens.add({ targets: c, x: this.cx(c2), y: this.cy(r2), duration: dur, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    this.addHazard(c, 14, tw, { awake: 3400, sleep: 2000 });
  }

  /** the big cloud tracks the player with BFS whenever they come within 9 tiles of it */
  moveChaser(delta, p) {
    const ch = this.chaser;
    if (ch.sleeping) return;
    ch.pathT -= delta;
    const me = this.tileOf(ch.x, ch.y), pl = this.tileOf(p.x, p.y);
    if (ch.pathT <= 0) {
      ch.pathT = 300;
      const path = JOU.Grid.bfs(this.rows, me.c, me.r, pl.c, pl.r);
      ch.path = path && path.length <= 9 ? path : JOU.Grid.bfs(this.rows, me.c, me.r, ch.home.c, ch.home.r);
    }
    if (!ch.path || !ch.path.length) return;
    const t = ch.path[0], tx = this.cx(t[0]), ty = this.cy(t[1]);
    const d = Math.hypot(tx - ch.x, ty - ch.y), step = 68 * delta / 1000;
    if (d <= step) { ch.x = tx; ch.y = ty; ch.path.shift(); } else { ch.x += (tx - ch.x) / d * step; ch.y += (ty - ch.y) / d * step; }
  }

  // ---------- vault ----------
  tryVault() {
    const v = this.have();
    if (!this.ready()) {
      const need = [];
      if (v.h < 4) need.push('hearts ' + v.h + '/4'); if (v.s < 3) need.push('stars ' + v.s + '/3'); if (v.t < 4) need.push('Moments of Us ' + v.t + '/4');
      JOU.Audio.sfx('fail');
      JOU.Dialogue.say(this, 'The vault stays sealed. Still missing: ' + need.join(', ') + '.', 'sys', 3600);
      return;
    }
    this.puzzleOn = true; this.controls.setVisible(false); this.player.setVelocity(0, 0); this.player.anims.stop();
    this.showSockets(() => this.showPuzzle());
  }

  showSockets(done) {
    const G = JOU.Gfx, W = 480, items = [];
    const dim = this.add.rectangle(W / 2, 427, W, 854, 0x07030f, 0.85).setScrollFactor(0).setDepth(3400).setInteractive(); items.push(dim);
    items.push(G.title(this, W / 2, 250, 'The Vault of Us', 34, '#ffd98a').setScrollFactor(0).setDepth(3401));
    items.push(G.txt(this, W / 2, 300, 'Four Moments of Us unlock the lock...', 16, '#fff1d6').setScrollFactor(0).setDepth(3401));
    for (let i = 0; i < 4; i++) {
      const x = 90 + i * 100, y = 420;
      const sock = this.add.circle(x, y, 34, 0x1a0f2b).setStrokeStyle(3, 0xf6c35b).setScrollFactor(0).setDepth(3401); items.push(sock);
      const tk = this.add.image(x, y - 200, 'token').setScrollFactor(0).setDepth(3402).setScale(0.9).setAlpha(0); items.push(tk);
      this.tweens.add({ targets: tk, y, alpha: 1, scale: 0.95, delay: 500 + i * 500, duration: 450, ease: 'Back.out', onStart: () => JOU.Audio.sfx('stamp'), onComplete: () => G.burst(this, x, y, 0xffd98a, 14) });
    }
    this.time.delayedCall(2900, () => { JOU.Audio.sfx('ding'); this.cameras.main.flash(300, 255, 230, 160); items.forEach(i => i.destroy()); done(); });
  }

  showPuzzle() {
    const G = JOU.Gfx, W = 480, objs = [];
    const add = o => { objs.push(o); return o.setScrollFactor(0); };
    add(this.add.rectangle(W / 2, 427, W, 854, 0x07030f, 0.9).setDepth(3400).setInteractive());
    add(G.panel(this, W / 2, 440, 440, 560, 0x1b1030, 0.98)).setDepth(3401);
    add(G.title(this, W / 2, 200, 'The Final Puzzle', 30, '#ffd98a')).setDepth(3402);
    add(G.txt(this, W / 2, 245, 'Tap our journey in the order we lived it.\nHint: you just played it, world by world.', 15, '#fff1d6', { lineSpacing: 4 })).setDepth(3402);
    const order = ['wine', 'ramen', 'plane', 'fest'], labels = { wine: 'Wine Garden', ramen: 'Ramen Street', plane: 'Travel', fest: 'Festival' };
    const slots = [];
    for (let i = 0; i < 4; i++) {
      const s = add(this.add.circle(105 + i * 90, 330, 32, 0x2a1a40).setStrokeStyle(3, 0xf6c35b)).setDepth(3402); slots.push(s);
      add(G.txt(this, 105 + i * 90, 330, '' + (i + 1), 22, '#8a6aa0')).setDepth(3402);
    }
    this.step = 0; const cards = [], placed = [];
    Phaser.Utils.Array.Shuffle(order.slice()).forEach((k, i) => {
      const x = 150 + (i % 2) * 180, y = 480 + Math.floor(i / 2) * 170;
      const c = this.add.container(x, y).setScrollFactor(0).setDepth(3410); objs.push(c);
      const bg = this.add.graphics(); bg.fillStyle(0x3a2260, 1).fillRoundedRect(-70, -70, 140, 140, 18).lineStyle(2, 0xf6c35b, 0.8).strokeRoundedRect(-70, -70, 140, 140, 18);
      const ic = this.add.graphics(); this.drawIcon(ic, k, 1);
      const lb = G.txt(this, 0, 52, labels[k], 13, '#fff1d6');
      c.add([bg, ic, lb]).setSize(140, 140).setInteractive({ useHandCursor: true });
      this.tweens.add({ targets: c, y: y - 4, duration: 1200 + i * 150, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      c.on('pointerdown', () => {
        if (c.used) return;
        JOU.Audio.sfx('click');
        if (k === order[this.step]) {
          c.used = true; JOU.Audio.sfx('heart'); this.tweens.add({ targets: c, alpha: 0.2, scale: 0.8, duration: 250 });
          const mini = this.add.graphics().setScrollFactor(0).setDepth(3403).setPosition(105 + this.step * 90, 330); this.drawIcon(mini, k, 0.45); objs.push(mini);
          G.burst(this, 105 + this.step * 90, 330, 0xffd98a, 12);
          this.step++;
          if (this.step >= 4) this.time.delayedCall(700, () => { objs.forEach(o => o.destroy()); this.openVault(); });
        } else {
          JOU.Audio.sfx('funny'); this.cameras.main.shake(200, 0.008);
          JOU.Dialogue.say(this, 'Not quite! Our story did not go that way. Starting the lock again.', 'him', 2400);
          this.step = 0; cards.forEach(cc => { cc.used = false; cc.setAlpha(1).setScale(1); });
          objs.filter(o => o.type === 'Graphics' && o.y === 330).forEach(o => o.destroy());
        }
      });
      cards.push(c);
    });
  }

  drawIcon(g, t, s) {
    g.clear();
    const f = (c, a) => g.fillStyle(c, a === undefined ? 1 : a);
    if (t === 'wine') {
      const pts = []; for (let a = 0; a <= 180; a += 15) pts.push({ x: Math.cos(a * Math.PI / 180) * 24 * s, y: (-6 + Math.sin(a * Math.PI / 180) * 30) * s });
      f(0x8c1d40).fillPoints(pts, true); g.lineStyle(3 * s, 0xeaf2ff, 1).strokePoints(pts, false).lineBetween(-24 * s, -6 * s, 24 * s, -6 * s);
      f(0xeaf2ff).fillRect(-2 * s, 24 * s, 4 * s, 22 * s).fillEllipse(0, 47 * s, 34 * s, 7 * s);
    } else if (t === 'ramen') {
      f(0xfff4e0).fillRoundedRect(-34 * s, 0, 68 * s, 12 * s, 3).fillEllipse(0, 0, 68 * s, 14 * s);
      const pts = []; for (let a = 0; a <= 180; a += 15) pts.push({ x: Math.cos(a * Math.PI / 180) * 34 * s, y: (6 + Math.sin(a * Math.PI / 180) * 30) * s });
      f(0xfff4e0).fillPoints(pts, true); f(0xd9902f).fillEllipse(0, 0, 60 * s, 10 * s); f(0xc4283c).fillRect(-30 * s, 12 * s, 60 * s, 5 * s);
      g.lineStyle(3 * s, 0xc9a35a, 1).lineBetween(-10 * s, -34 * s, 24 * s, 2 * s).lineBetween(2 * s, -36 * s, 32 * s, -2 * s);
    } else if (t === 'plane') {
      f(0xeaf2ff).fillEllipse(0, 0, 70 * s, 16 * s).fillTriangle(-10 * s, 0, 10 * s, 0, -30 * s, -34 * s).fillTriangle(-10 * s, 0, 10 * s, 0, -30 * s, 34 * s).fillTriangle(-30 * s, 0, -42 * s, -14 * s, -22 * s, 0);
      f(0x2fb5a8).fillCircle(20 * s, -1 * s, 3 * s);
    } else {
      f(0xffd98a).fillCircle(-14 * s, 26 * s, 12 * s).fillRect(-4 * s, -34 * s, 6 * s, 60 * s).fillTriangle(2 * s, -34 * s, 30 * s, -20 * s, 2 * s, -10 * s);
      f(0xff7c9a).fillCircle(28 * s, 10 * s, 5 * s); f(0x4dd2ff).fillCircle(-30 * s, -10 * s, 4 * s);
    }
  }

  openVault() {
    this.puzzleOn = false; this.controls.setVisible(true);
    this.vaultOpen = true;
    JOU.Audio.sfx('win'); JOU.Audio.sfx('token');
    this.cameras.main.flash(500, 255, 240, 180);
    this.tweens.add({ targets: [this.gate, this.gateGlow], alpha: 0, duration: 900, onComplete: () => { this.gateWall.destroy(); } });
    JOU.Dialogue.pop(this, 'The vault opens!', '#ffd98a', 330);
    // pan to the room, then reveal the chest (it does not exist before this moment)
    const cam = this.cameras.main; cam.stopFollow(); cam.pan(this.cx(6), this.cy(1) + 30, 1200, 'Sine.inOut');
    this.time.delayedCall(1500, () => {
      this.spawnChest();
      this.time.delayedCall(1800, () => { cam.startFollow(this.player, true, 0.12, 0.12); });
    });
    this.refreshObjective();
  }

  spawnChest() {
    const x = this.cx(6), y = this.cy(1) + 8, G = JOU.Gfx;
    const glow = this.add.image(x, y, 'glow').setScale(3.4).setTint(0xffd66b).setAlpha(0).setDepth(300);
    const c = this.add.container(x, y).setDepth(310).setScale(0);
    const g = this.add.graphics();
    g.fillStyle(0x000000, 0.3).fillEllipse(0, 22, 64, 12);
    g.fillStyle(0x7a4a22, 1).fillRoundedRect(-28, -6, 56, 28, 4);
    g.fillStyle(0x9a6232, 1).fillRoundedRect(-28, -22, 56, 20, { tl: 18, tr: 18, bl: 0, br: 0 });
    g.fillStyle(0xf6c35b, 1).fillRect(-30, -4, 60, 5).fillRect(-4, -22, 8, 44).fillRoundedRect(-7, -5, 14, 12, 3);
    g.fillStyle(0xe8425f, 1).fillCircle(0, 1, 2.5);
    c.add(g); c.x = x; c.y = y;
    this.chest = c; this.chest.glow = glow;
    this.tweens.add({ targets: glow, alpha: 0.8, duration: 700 });
    this.tweens.add({ targets: glow, scale: 3.9, duration: 1100, yoyo: true, repeat: -1 });
    this.tweens.add({ targets: c, scale: 1.2, duration: 600, ease: 'Back.out', onStart: () => JOU.Audio.sfx('star') });
    this.tweens.add({ targets: c, y: y - 5, duration: 900, yoyo: true, repeat: -1, delay: 600, ease: 'Sine.inOut' });
    G.burst(this, x, y, 0xffe27a, 40, false);
    JOU.Dialogue.say(this, 'There it is. Our anniversary treasure. Go on, open it.', 'him', 4000);
  }

  openChest() {
    this.opening = true; this.controls.setVisible(false); this.player.setVelocity(0, 0);
    JOU.Audio.reveal();
    const cam = this.cameras.main;
    cam.stopFollow(); cam.pan(this.chest.x, this.chest.y, 900); cam.zoomTo(2.2, 2400, 'Sine.inOut');
    this.tweens.add({ targets: this.chest, angle: { from: -4, to: 4 }, duration: 70, yoyo: true, repeat: 20 });
    JOU.Gfx.burst(this, this.chest.x, this.chest.y, 0xffe27a, 50, false);
    this.time.delayedCall(2300, () => cam.flash(700, 255, 255, 255));
    this.time.delayedCall(2900, () => JOU.Flow.finishWorld(this, 4));
  }

  // ---------- scenery ----------
  buildGarden() {
    const G = JOU.Gfx, T = this.T, W = 480, WH = this.worldH;
    const sky = this.add.graphics().setScrollFactor(1, 0.1).setDepth(0);
    sky.fillGradientStyle(0x080620, 0x080620, 0x1d2a5a, 0x1d2a5a, 1).fillRect(0, 0, W, WH + 100);
    G.stars(this, 70, W, 600, 0);
    const moon = this.add.image(400, 160, 'glow').setScale(3).setTint(0xcfe0ff).setAlpha(0.7).setScrollFactor(1, 0.4).setDepth(0);
    this.add.circle(400, 160, 26, 0xf4f8ff).setScrollFactor(1, 0.4).setDepth(0);
    const g = this.add.graphics().setDepth(3);
    this.map.forEach((row, r) => [...row].forEach((ch, c) => {
      const x = this.ox + c * T, y = this.oy + r * T;
      if (ch === '#') {
        const open = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(d => { const rr = this.map[r + d[1]], cc = c + d[0]; return rr && rr[cc] && rr[cc] !== '#'; });
        g.fillStyle(open ? 0x1f5a45 : 0x123826, 1).fillRoundedRect(x, y, T, T, open ? 10 : 2);
        if (open) {
          g.fillStyle(0x2f8a5f, 1).fillRoundedRect(x + 3, y + 3, T - 8, T - 12, 8);
          g.fillStyle(0x5acf8a, 0.5).fillCircle(x + 10 + ((r * 3 + c) % 3) * 7, y + 11, 3);
          if ((r * 5 + c * 7) % 6 === 0) g.fillStyle(0xff8aa8, 1).fillCircle(x + 24, y + 22, 3).fillStyle(0xfff0a0, 1).fillCircle(x + 24, y + 22, 1.2);
        }
      } else if (ch !== 'D') {
        g.fillStyle((r + c) % 2 ? 0x2a2f55 : 0x303660, 1).fillRect(x, y, T, T);
        if ((r * 11 + c * 7) % 9 === 0) g.fillStyle(0xcfe0ff, 0.12).fillCircle(x + 18, y + 18, 6);
      }
    }));
    // vault room floor, runes and gate
    const vr = this.add.graphics().setDepth(4);
    vr.fillStyle(0x4a3a2a, 1).fillRect(this.ox + 5 * T, this.oy + T, 3 * T, 2 * T);
    vr.lineStyle(2, 0xf6c35b, 0.6).strokeRect(this.ox + 5 * T + 4, this.oy + T + 4, 3 * T - 8, 2 * T - 8);
    const rg = this.add.image(this.cx(6), this.cy(1) + 20, 'glow').setScale(2.2).setTint(0xffd98a).setAlpha(0.35).setDepth(5);
    this.tweens.add({ targets: rg, alpha: 0.6, duration: 1500, yoyo: true, repeat: -1 });
    this.gate = this.add.graphics().setDepth(12);
    const gx = this.ox + 5 * T, gy = this.oy + 3 * T;
    this.gate.fillStyle(0x6a4a2a, 1).fillRoundedRect(gx, gy, T, T, 4).lineStyle(3, 0xf6c35b, 1).strokeRoundedRect(gx + 2, gy + 2, T - 4, T - 4, 4);
    this.gate.fillStyle(0xf6c35b, 1).fillCircle(gx + T / 2, gy + T / 2, 6).fillStyle(0x1a0f2b, 1).fillCircle(gx + T / 2, gy + T / 2, 2.5);
    this.gateGlow = this.add.image(this.cx(5), this.cy(3), 'glow').setScale(1.6).setTint(0xffd98a).setAlpha(0.5).setDepth(11);
    this.tweens.add({ targets: this.gateGlow, alpha: 0.9, scale: 2, duration: 900, yoyo: true, repeat: -1 });
    // walls (merged per row) + sealed gate collider
    this.rows.forEach((row, r) => {
      let s = -1;
      for (let c = 0; c <= row.length; c++) {
        if (c < row.length && row[c] === '#') { if (s < 0) s = c; }
        else if (s >= 0) { this.addWall(this.ox + s * T, this.oy + r * T, (c - s) * T, T); s = -1; }
      }
    });
    this.gateWall = this.addWall(gx, gy, T, T);
    // atmosphere: lanterns on path, fireflies, hearts
    [[3, 7], [9, 9], [7, 13], [3, 17], [9, 21], [3, 23], [6, 5]].forEach(p => {
      const l = this.add.image(this.cx(p[0]), this.cy(p[1]), 'glow').setScale(0.9).setTint(0xffc880).setAlpha(0.4).setDepth(6);
      this.tweens.add({ targets: l, alpha: 0.7, duration: 700 + p[0] * 60, yoyo: true, repeat: -1 });
    });
    for (let i = 0; i < 24; i++) {
      const f = this.add.image(10 + Math.random() * 460, this.oy + Math.random() * 25 * T, 'glow').setScale(0.14).setTint(0xfff0a0).setAlpha(0.6).setDepth(600);
      this.tweens.add({ targets: f, x: f.x + (Math.random() - 0.5) * 80, y: f.y - 20 - Math.random() * 40, alpha: 0.1, duration: 2500 + Math.random() * 3000, yoyo: true, repeat: -1 });
    }
  }
});

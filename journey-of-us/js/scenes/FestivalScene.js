/** FestivalScene - World 4 hub: a night festival square with five mini-game booths. */
JOU.register(class FestivalScene extends JOU.ExploreBase {
  constructor() { super('FestivalScene'); }

  create() {
    const G = JOU.Gfx, W = 480, H = 854;
    JOU.Audio.theme('festival');
    this.initExplore(W, H);
    this.booths = {};
    this.dwell = 0; this.dwellBooth = null; this.celebrated = false;
    this.defs = [
      { key: 'PizzaScene', id: 'fest-pizza', name: 'PIZZA', x: 20, y: 405, w: 130, h: 80, door: [85, 530], c1: 0xe8425f, c2: 0xfff1d6, icon: 'pizza' },
      { key: 'DessertScene', id: 'fest-dessert', name: 'DESSERTS', x: 330, y: 405, w: 130, h: 80, door: [395, 530], c1: 0xff8fb8, c2: 0xfff1d6, icon: 'cake' },
      { key: 'MusicScene', id: 'fest-music', name: 'MUSIC STAGE', x: 165, y: 330, w: 150, h: 80, door: [240, 450], c1: 0x7b4dff, c2: 0xffd34d, icon: 'note' },
      { key: 'CocktailScene', id: 'fest-cocktail', name: 'COCKTAILS', x: 20, y: 625, w: 130, h: 80, door: [85, 750], c1: 0x2fb5a8, c2: 0xfff1d6, icon: 'glass' },
      { key: 'TVScene', id: 'fest-tv', name: 'MYSTERY TV', x: 330, y: 625, w: 130, h: 80, door: [395, 750], c1: 0xf6a23b, c2: 0xfff1d6, icon: 'tv' }
    ];

    this.buildBackdrop();
    this.defs.forEach(d => this.buildBooth(d));
    G.floatHearts(this, 7, W, H, 8, 0xff9ac0);
    this.startFireworks();

    this.addWall(0, 0, W, 330);
    this.defs.forEach(d => this.addWall(d.x, d.y + 10, d.w, d.h - 10));
    // light-pole fences give the square some structure without blocking paths
    [[225, 600, 30, 20]].forEach(r => this.addWall(r[0], r[1], r[2], r[3]));
    this.buildCentrePiece();

    this.addPlayer(240, 640);
    this.hud = new JOU.HUD(this, {
      title: 'World 4 \u00B7 Food, Music & Fun', objective: 'Play all 5 festival games',
      counters: [{ kind: 'star', need: 5, prefix: 'fest-' }, { kind: 'heart' }, { kind: 'token' }]
    });

    this.addPickup('heart', 'fest-heart-1', 240, 800);
    this.addPickup('heart', 'fest-heart-2', 448, 580);

    this.events.on('mini-done', (key, res) => this.onMiniDone(key, res));
    this.events.once('shutdown', () => this.events.off('mini-done'));
    this.defs.forEach(d => this.refreshBooth(d));
    this.updateObjective();

    if (this.starCount() >= 5) this.time.delayedCall(800, () => this.celebrate());
    else {
      this.time.delayedCall(700, () => JOU.Dialogue.say(this, 'Cotton candy, fireworks and five games to play... Which booth first?', 'him'));
    }
  }

  starCount() { return JOU.Progress.countPrefix('star', 'fest-'); }

  updateObjective() {
    const n = this.starCount();
    this.hud.setObjective(n >= 5 ? 'All games won!' : 'Play all 5 festival games (' + n + '/5)');
  }

  // ---------------------------------------------------------------- scenery
  buildBackdrop() {
    const G = JOU.Gfx, W = 480;
    const sky = this.add.graphics().setDepth(0);
    sky.fillGradientStyle(0x1b0f45, 0x1b0f45, 0xff7a8a, 0xff7a8a, 1).fillRect(0, 0, W, 340);
    G.stars(this, 40, W, 200, 1);
    const moon = this.add.image(400, 150, 'glow').setScale(2.2).setTint(0xffe9b0).setAlpha(0.7).setDepth(1);
    this.add.circle(400, 150, 22, 0xfff3d0).setDepth(1);
    this.tweens.add({ targets: moon, alpha: 0.4, duration: 2500, yoyo: true, repeat: -1 });
    // skyline of distant tents
    const sk = this.add.graphics().setDepth(2);
    sk.fillStyle(0x2a1550, 1);
    for (let x = -20; x < W + 40; x += 70) {
      const h = 30 + ((x * 7) % 40);
      sk.fillTriangle(x, 330, x + 35, 330 - h - 30, x + 70, 330).fillRect(x + 8, 330 - h * 0.4, 54, h * 0.4);
    }
    this.buildFerris(130, 235);
    // ground
    const gr = this.add.graphics().setDepth(3);
    gr.fillGradientStyle(0x4a2a63, 0x4a2a63, 0x2a1640, 0x2a1640, 1).fillRect(0, 330, W, 524);
    gr.fillStyle(0xffffff, 0.04);
    for (let y = 340; y < 854; y += 36) for (let x = ((y / 36) % 2) * 24; x < W; x += 48) gr.fillRoundedRect(x, y, 44, 32, 6);
    // central path glow
    const path = this.add.graphics().setDepth(4);
    path.fillStyle(0xffd98a, 0.07).fillRoundedRect(190, 450, 100, 400, 40);
    // bunting across the square
    this.bunting(0, 332, W, 332, 22, 12, 4);
    this.bunting(0, 120, W, 120, 14, 14, 5);
    this.bunting(10, 560, W - 10, 580, 22, 12, 9);
    this.stringLights(0, 570, W, 590, 24);
    // glowing lamp posts
    [[200, 520], [280, 520], [200, 720], [280, 720]].forEach(p => {
      const g = this.add.graphics().setDepth(p[1]);
      g.fillStyle(0x2b1b3a, 1).fillRect(p[0] - 2, p[1] - 50, 4, 50);
      const l = this.add.image(p[0], p[1] - 54, 'glow').setScale(0.9).setTint(0xffd98a).setAlpha(0.7).setDepth(p[1] + 1);
      this.tweens.add({ targets: l, alpha: 0.4, duration: 800 + Math.random() * 600, yoyo: true, repeat: -1 });
    });
  }

  buildFerris(cx, cy) {
    const R = 78;
    const back = this.add.graphics().setDepth(2);
    back.fillStyle(0x24103f, 1).fillTriangle(cx - 38, 332, cx, cy, cx - 12, 332).fillTriangle(cx + 38, 332, cx, cy, cx + 12, 332);
    const wheel = this.add.container(cx, cy).setDepth(2);
    const g = this.add.graphics();
    g.lineStyle(4, 0xffb0c8, 0.9).strokeCircle(0, 0, R).strokeCircle(0, 0, R - 14);
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.lineStyle(2, 0xffb0c8, 0.7).lineBetween(0, 0, Math.cos(a) * R, Math.sin(a) * R); }
    g.fillStyle(0xffd98a, 1).fillCircle(0, 0, 8);
    wheel.add(g);
    this.gondolas = [];
    const cols = [0xff6b81, 0xffd34d, 0x4de0c8, 0xb08cff, 0x7ad0ff, 0xff9a4d, 0xff6bd6, 0x9be564];
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4, c = this.add.container(Math.cos(a) * R, Math.sin(a) * R);
      const cg = this.add.graphics();
      cg.fillStyle(cols[i], 1).fillRoundedRect(-9, 0, 18, 14, 4).fillStyle(0xffffff, 0.35).fillRect(-7, 3, 14, 4);
      cg.lineStyle(1.5, 0xffffff, 0.6).lineBetween(-6, 0, 0, -6).lineBetween(6, 0, 0, -6);
      const lt = this.add.image(0, -6, 'glow').setScale(0.35).setTint(cols[i]).setAlpha(0.7);
      c.add([lt, cg]); wheel.add(c); this.gondolas.push(c);
    }
    this.wheel = wheel;
    this.tweens.add({ targets: wheel, angle: 360, duration: 40000, repeat: -1 });
    for (let i = 0; i < 16; i++) {
      const a = i * Math.PI / 8, l = this.add.image(cx + Math.cos(a) * R, cy + Math.sin(a) * R, 'dot').setDepth(2).setTint(0xfff3a0).setAlpha(0.5);
      this.tweens.add({ targets: l, alpha: 1, duration: 500, delay: i * 90, yoyo: true, repeat: -1 });
    }
  }

  bunting(x1, y1, x2, y2, n, size, depth) {
    const g = this.add.graphics().setDepth(depth);
    const cols = [0xff5d7a, 0xffd34d, 0x4de0c8, 0xb08cff, 0xff9a4d];
    const pt = t => ({ x: x1 + (x2 - x1) * t, y: y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * 14 });
    g.lineStyle(2, 0xfff1d6, 0.7).beginPath();
    for (let i = 0; i <= 24; i++) { const p = pt(i / 24); i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y); }
    g.strokePath();
    for (let i = 0; i < n; i++) {
      const p = pt((i + 0.5) / n);
      g.fillStyle(cols[i % cols.length], 1).fillTriangle(p.x - size / 2, p.y, p.x + size / 2, p.y, p.x, p.y + size * 1.3);
    }
  }

  stringLights(x1, y1, x2, y2, n) {
    const cols = [0xffd34d, 0xff6b81, 0x7ad0ff, 0xb8ff9a];
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n, x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * 16;
      const l = this.add.image(x, y, 'glow').setScale(0.3).setTint(cols[i % 4]).setAlpha(0.9).setDepth(10);
      this.tweens.add({ targets: l, alpha: 0.35, duration: 600 + (i % 4) * 200, yoyo: true, repeat: -1, delay: i * 70 });
    }
  }

  buildCentrePiece() {
    // a little fountain in the middle of the square, ringed by sparkles
    const g = this.add.graphics().setDepth(620);
    g.fillStyle(0x000000, 0.25).fillEllipse(240, 612, 46, 12);
    g.fillStyle(0x6d4a8c, 1).fillRoundedRect(226, 596, 28, 14, 4);
    g.fillStyle(0x8fd8ff, 0.9).fillEllipse(240, 598, 26, 7);
    for (let i = 0; i < 4; i++) {
      const d = this.add.image(240, 596, 'drop').setScale(0.5).setDepth(621);
      this.tweens.add({ targets: d, x: 240 + (i - 1.5) * 8, y: 580, alpha: 0, duration: 900, delay: i * 220, repeat: -1, ease: 'Sine.out' });
    }
  }

  startFireworks() {
    const tints = [0xff6b81, 0xffd34d, 0x7ad0ff, 0xb08cff, 0x9be564];
    this.time.addEvent({
      delay: 1800, loop: true, callback: () => {
        const x = 40 + Math.random() * 400, y = 130 + Math.random() * 130;
        JOU.Gfx.burst(this, x, y, tints[Math.floor(Math.random() * tints.length)], 22, false);
        JOU.Audio.sfx('pop');
      }
    });
  }

  // ----------------------------------------------------------------- booths
  buildBooth(d) {
    const G = JOU.Gfx, depth = d.y + d.h;
    const b = { d, lights: [], dwell: 0, locked: false };
    const g = this.add.graphics().setDepth(depth);
    g.fillStyle(0x000000, 0.3).fillEllipse(d.x + d.w / 2, d.y + d.h + 2, d.w + 20, 16);
    g.fillStyle(0x3a2250, 1).fillRect(d.x + 6, d.y + 24, d.w - 12, d.h - 24);
    g.fillStyle(0x5a3478, 1).fillRect(d.x + 6, d.y + 46, d.w - 12, d.h - 46);
    g.fillStyle(0xffffff, 0.08).fillRect(d.x + 6, d.y + 46, d.w - 12, 4);
    g.fillStyle(0x24103f, 1).fillRect(d.x + 14, d.y + 28, d.w - 28, 20);
    // striped awning
    const n = 8, sw = (d.w + 16) / n;
    for (let i = 0; i < n; i++) {
      g.fillStyle(i % 2 ? d.c2 : d.c1, 1).fillRect(d.x - 8 + i * sw, d.y + 6, sw, 24);
      g.fillStyle(i % 2 ? d.c2 : d.c1, 1).fillCircle(d.x - 8 + i * sw + sw / 2, d.y + 30, sw / 2);
    }
    g.fillStyle(d.c1, 1).fillTriangle(d.x - 10, d.y + 8, d.x + d.w + 10, d.y + 8, d.x + d.w / 2, d.y - 20);
    g.lineStyle(2, 0xffffff, 0.25).strokeTriangle(d.x - 10, d.y + 8, d.x + d.w + 10, d.y + 8, d.x + d.w / 2, d.y - 20);
    g.fillStyle(0xffd34d, 1).fillCircle(d.x + d.w / 2, d.y - 21, 4);
    // goodies on the counter
    this.boothIcon(d, d.x + d.w / 2, d.y + 38);
    G.txt(this, d.x + d.w / 2, d.y + d.h - 13, d.name, 11, '#fff1d6', { fontStyle: 'bold' }).setDepth(depth + 1);
    // lights along the awning edge
    for (let i = 0; i < 6; i++) {
      const l = this.add.image(d.x + 6 + i * ((d.w - 12) / 5), d.y + 36 + (i % 2) * 4, 'glow').setScale(0.3).setTint(i % 2 ? 0xffd34d : 0xff8fb8).setDepth(depth + 2);
      b.lights.push(l);
    }
    // doorstep
    const [dx, dy] = d.door;
    b.step = this.add.graphics().setDepth(5);
    b.glow = this.add.image(dx, dy, 'glow').setScale(1.1).setTint(0xffe27a).setAlpha(0.55).setDepth(6);
    this.tweens.add({ targets: b.glow, scale: 1.4, alpha: 0.3, duration: 900, yoyo: true, repeat: -1 });
    b.ring = this.add.graphics().setDepth(7);
    b.label = G.txt(this, dx, dy + 34, 'PLAY', 12, '#ffe27a', { fontStyle: 'bold', stroke: '#2a1538', strokeThickness: 3 }).setDepth(8);
    this.tweens.add({ targets: b.label, y: dy + 38, duration: 700, yoyo: true, repeat: -1 });
    b.badge = this.add.image(d.x + d.w / 2, d.y - 34, 'star').setDepth(depth + 3).setVisible(false);
    b.halo = this.add.image(d.x + d.w / 2, d.y - 34, 'glow').setScale(1.2).setTint(0xffe27a).setAlpha(0.6).setDepth(depth + 2).setVisible(false);
    this.booths[d.key] = b;
  }

  boothIcon(d, x, y) {
    const g = this.add.graphics().setDepth(d.y + d.h + 1);
    if (d.icon === 'pizza') {
      g.fillStyle(0xf2b35e, 1).fillCircle(x, y, 13).fillStyle(0xd94a3a, 1).fillCircle(x, y, 10).fillStyle(0xffe08a, 1).fillCircle(x, y, 8);
      g.fillStyle(0xc0392b, 1).fillCircle(x - 3, y - 2, 2.5).fillCircle(x + 3, y + 3, 2.5).fillCircle(x + 3, y - 4, 2);
    } else if (d.icon === 'cake') {
      g.fillStyle(0xffd0e0, 1).fillRoundedRect(x - 12, y - 4, 24, 14, 3).fillStyle(0x8a4a2b, 1).fillRect(x - 12, y + 2, 24, 3);
      g.fillStyle(0xff4d7a, 1).fillCircle(x, y - 7, 4);
    } else if (d.icon === 'note') {
      g.fillStyle(0xffd34d, 1).fillCircle(x - 6, y + 7, 5).fillCircle(x + 7, y + 4, 5).fillRect(x - 2, y - 10, 3, 18).fillRect(x + 11, y - 12, 3, 17).fillRect(x - 2, y - 11, 16, 4);
    } else if (d.icon === 'glass') {
      g.fillStyle(0xbfe9ff, 0.9).fillTriangle(x - 12, y - 10, x + 12, y - 10, x, y + 4).fillStyle(0xff7a5c, 1).fillTriangle(x - 9, y - 7, x + 9, y - 7, x, y + 2);
      g.fillStyle(0xbfe9ff, 1).fillRect(x - 1, y + 3, 2, 8).fillRect(x - 6, y + 10, 12, 2);
      g.fillStyle(0x9be564, 1).fillCircle(x + 11, y - 10, 4);
    } else {
      g.fillStyle(0x6b4a2b, 1).fillRoundedRect(x - 14, y - 9, 28, 20, 4).fillStyle(0x7ad0ff, 1).fillRoundedRect(x - 11, y - 6, 18, 14, 3);
      g.fillStyle(0xffd34d, 1).fillCircle(x + 10, y - 2, 2).fillCircle(x + 10, y + 4, 2);
      g.lineStyle(1.5, 0xffffff, 1).lineBetween(x - 4, y - 9, x - 9, y - 16).lineBetween(x + 2, y - 9, x + 8, y - 16);
    }
  }

  refreshBooth(d) {
    const b = this.booths[d.key], done = JOU.Progress.has('star', d.id);
    b.done = done;
    b.lights.forEach((l, i) => {
      this.tweens.killTweensOf(l);
      if (done) {
        l.setAlpha(1).setScale(0.42);
        this.tweens.add({ targets: l, alpha: 0.55, duration: 500 + i * 80, yoyo: true, repeat: -1 });
      } else l.setAlpha(0.25);
    });
    b.badge.setVisible(done); b.halo.setVisible(done);
    if (done) {
      this.tweens.add({ targets: b.badge, y: b.badge.y - 4, angle: { from: -8, to: 8 }, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      b.label.setText('REPLAY').setColor('#b8ff9a');
      b.glow.setTint(0x9be564);
    }
    b.step.clear().fillStyle(done ? 0x9be564 : 0xffe27a, 0.35).fillCircle(d.door[0], d.door[1], 30).lineStyle(2, 0xffffff, 0.6).strokeCircle(d.door[0], d.door[1], 30);
  }

  // ------------------------------------------------------------------ flow
  launch(d) {
    const b = this.booths[d.key];
    b.locked = true; this.dwell = 0; this.dwellBooth = null;
    b.ring.clear();
    JOU.Audio.sfx('whoosh');
    if (this.controls && this.controls.ptr) this.controls.ptr = null;
    this.player.setVelocity(0, 0);
    this.scene.pause();
    this.scene.launch(d.key, { parent: 'FestivalScene' });
  }

  onMiniDone(key, res) {
    const d = this.defs.find(x => x.key === key); if (!d) return;
    if (this.controls) { this.controls.ptr = null; this.controls.vec.x = this.controls.vec.y = 0; }
    if (!res || !res.success) return;
    const isNew = !JOU.Progress.has('star', d.id);
    if (isNew) {
      const b = this.booths[key];
      JOU.Inventory.pickup(this, 'star', d.id, d.door[0], d.door[1] - 20);
      this.refreshBooth(d);
      JOU.Gfx.burst(this, b.badge.x, b.badge.y, 0xffe27a, 22, false);
      const lines = {
        PizzaScene: ['Pizza master! The slice of my heart is still yours.', 'him'],
        DessertScene: ['Sweet catch! Though you are still my favourite dessert.', 'him'],
        CocktailScene: ['Shaken, stirred, and absolutely adored. Cheers!', 'him'],
        MusicScene: ['Perfect pitch! Our song is next on the setlist.', 'him'],
        TVScene: ['Mystery solved! Now to the sofa for a binge?', 'him']
      }[key];
      this.time.delayedCall(500, () => JOU.Dialogue.say(this, lines[0], lines[1]));
      this.updateObjective();
    } else {
      JOU.Dialogue.say(this, 'A second helping! No extra star, but extra applause.', 'her');
    }
    if (this.starCount() >= 5) this.time.delayedCall(2600, () => this.celebrate());
  }

  onPickup(pk) {
    JOU.Dialogue.say(this, pk.id === 'fest-heart-1' ? 'A hidden heart behind the lamp posts. Explorer AND romantic!' : 'A heart tucked beside the TV booth. Reruns of us, forever.', 'sys');
  }

  celebrate() {
    if (this.celebrated) return; this.celebrated = true;
    this.controls.setVisible(false); this.player.setVelocity(0, 0);
    this.hud.setObjective('Festival conquered!');
    JOU.Audio.sfx('win');
    JOU.Dialogue.pop(this, 'Festival Champions!', '#ffd98a', 360);
    JOU.Dialogue.say(this, 'Five games, five stars, one very happy couple.', 'sys', 3000);
    for (let i = 0; i < 6; i++) {
      this.time.delayedCall(i * 380, () => {
        JOU.Gfx.burst(this, 60 + Math.random() * 360, 200 + Math.random() * 300, [0xff6b81, 0xffd34d, 0x7ad0ff, 0xb08cff][i % 4], 26);
        JOU.Audio.sfx(i % 2 ? 'star' : 'pop');
      });
    }
    this.time.delayedCall(3600, () => JOU.Flow.finishWorld(this, 3));
  }

  update(time, delta) {
    if (!this.player || this._leaving) return;
    this.updateExplore(time, delta);
    this.gondolas.forEach(g => { g.angle = -this.wheel.angle; });
    if (this.celebrated) return;
    const c = this.pp;
    let active = null;
    this.defs.forEach(d => {
      const b = this.booths[d.key], near = Math.hypot(c.x - d.door[0], c.y - d.door[1]) < 30;
      if (!near) { b.locked = false; if (this.dwellBooth === b) { this.dwellBooth = null; this.dwell = 0; } b.ring.clear(); }
      else if (!b.locked) active = d;
    });
    if (active) {
      const b = this.booths[active.key];
      if (this.dwellBooth !== b) { this.dwellBooth = b; this.dwell = 0; }
      this.dwell += delta;
      const p = Math.min(1, this.dwell / 600);
      b.ring.clear().lineStyle(6, 0xffffff, 0.95).beginPath().arc(active.door[0], active.door[1], 24, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2).strokePath();
      if (p >= 1) this.launch(active);
    }
  }
});

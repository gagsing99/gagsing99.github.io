/** TravelScene - World 3 hub: an animated illustrated world map with seven destinations. */
JOU.TRAVEL_DEST = [
  { id: 'paris', key: 'ParisScene', name: 'Paris', x: 400, y: 240, line: 'The city of lights. Tonight it needs you to switch a few on.' },
  { id: 'barcelona', key: 'BarcelonaScene', name: 'Barcelona', x: 365, y: 410, line: 'Everything here is wavy and colourful. Like our plans.' },
  { id: 'vancouver', key: 'VancouverScene', name: 'Vancouver', x: 70, y: 235, line: 'Mountains, ocean, and one very athletic husband-wife duo.' },
  { id: 'sanfrancisco', key: 'SanFranciscoScene', name: 'San Francisco', x: 52, y: 480, line: 'Hills, fog, cable cars. Hold on tight to me.' },
  { id: 'montreal', key: 'MontrealScene', name: 'Montreal', x: 240, y: 300, line: 'Hide-and-seek, but the desserts are the ones hiding.' },
  { id: 'lasvegas', key: 'LasVegasScene', name: 'Las Vegas', x: 150, y: 565, line: 'What happens in Vegas: we only gamble on love tokens.' },
  { id: 'cancun', key: 'CancunScene', name: 'Cancun', x: 262, y: 705, line: 'Sand, sun, seashells. Shoes are optional.' }
];

/** shared textures for the world-3 scenes (plane, cloud) */
JOU.travelTextures = function (scene) {
  const mk = (key, w, h, fn) => {
    if (scene.textures.exists(key)) return;
    const g = scene.make.graphics({ x: 0, y: 0, add: false }); fn(g); g.generateTexture(key, w, h); g.destroy();
  };
  mk('t_plane', 40, 30, g => {
    g.fillStyle(0xffffff, 1).fillTriangle(40, 15, 6, 9, 6, 21).fillTriangle(20, 15, 8, 1, 14, 15).fillTriangle(20, 15, 8, 29, 14, 15);
    g.fillStyle(0xe85d75, 1).fillTriangle(8, 15, 2, 8, 8, 12).fillTriangle(8, 15, 2, 22, 8, 18);
  });
  mk('t_cloud', 120, 50, g => {
    g.fillStyle(0xffffff, 1).fillCircle(30, 32, 16).fillCircle(55, 24, 22).fillCircle(82, 30, 18).fillRoundedRect(20, 30, 80, 16, 8);
  });
};

JOU.register(class TravelScene extends Phaser.Scene {
  constructor() { super('TravelScene'); }

  create() {
    this._leaving = false; this.busy = false; this.card = null; this.contBtn = null;
    const G = JOU.Gfx, W = JOU.CONFIG.W, H = JOU.CONFIG.H, D = JOU.TRAVEL_DEST;
    JOU.Audio.theme('travel');
    this.cameras.main.fadeIn(600, 20, 8, 30);
    this.makeTextures();
    this.drawMap();

    this.curves = D.map((d, i) => {
      const a = i ? D[i - 1] : { x: -30, y: 420 };
      const mx = (a.x + d.x) / 2, my = (a.y + d.y) / 2 - Math.min(110, Math.hypot(d.x - a.x, d.y - a.y) * 0.3);
      return new Phaser.Curves.QuadraticBezier(new Phaser.Math.Vector2(a.x, a.y), new Phaser.Math.Vector2(mx, my), new Phaser.Math.Vector2(d.x, d.y));
    });
    this.routeG = D.map((d, i) => this.add.graphics().setDepth(6));
    this.routeP = D.map(() => 0);
    this.marks = D.map((d, i) => this.makeMarker(d, i));

    this.hud = new JOU.HUD(this, {
      title: 'World 3 \u00B7 The Travel Adventure', objective: '',
      counters: [{ kind: 'stamp', need: 7, prefix: 'travel' }, { kind: 'token' }]
    });
    this.events.off('mini-done');
    this.events.on('mini-done', (key, result) => this.onDone(key, result));
    this.events.on('resume', () => { this.busy = false; });
    this.refreshAll();
    this.ambient();
    this.input.on('pointerdown', (p, over) => { if (this.card && !over.length) this.closeCard(); });
  }

  makeTextures() { JOU.travelTextures(this); }

  drawMap() {
    const W = 480, H = 854, G = JOU.Gfx;
    G.gradient(this, 0, 0, W, H, 0x0b2f5c, 0x1b9cb0).setDepth(0);
    const grid = this.add.graphics().setDepth(1);
    grid.lineStyle(1, 0xffffff, 0.06);
    for (let x = 0; x <= W; x += 60) grid.lineBetween(x, 0, x, H);
    for (let y = 0; y <= H; y += 60) grid.lineBetween(0, y, W, y);
    for (let i = 0; i < 7; i++) {
      const wv = this.add.graphics().setDepth(1).setAlpha(0.14);
      const y0 = 140 + i * 105;
      wv.lineStyle(2, 0xcff6ff, 1).beginPath();
      for (let x = -40; x <= W + 40; x += 8) { const y = y0 + Math.sin(x / 38 + i) * 5; x === -40 ? wv.moveTo(x, y) : wv.lineTo(x, y); }
      wv.strokePath();
      this.tweens.add({ targets: wv, x: 24 * (i % 2 ? 1 : -1), alpha: 0.3, duration: 3200 + i * 300, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    }
    for (let i = 0; i < 40; i++) {
      const s = this.add.image(Math.random() * W, 120 + Math.random() * 700, 'spark').setScale(0.3 + Math.random() * 0.5).setAlpha(0).setDepth(2);
      this.tweens.add({ targets: s, alpha: 0.9, duration: 900 + Math.random() * 1500, yoyo: true, repeat: -1, delay: Math.random() * 2500 });
    }
    const land = [
      [[-30, 140], [60, 128], [140, 142], [215, 175], [295, 215], [300, 280], [285, 330], [245, 385], [205, 430], [198, 520], [172, 600], [122, 610], [92, 565], [45, 505], [-30, 470]],
      [[140, 590], [215, 598], [250, 640], [292, 672], [285, 742], [252, 732], [238, 765], [250, 810], [212, 812], [190, 730], [150, 650]],
      [[338, 215], [380, 150], [470, 135], [520, 160], [520, 480], [430, 505], [360, 470], [330, 420], [346, 360], [330, 300]]
    ];
    land.forEach(pts => {
      const sp = new Phaser.Curves.Spline(pts.concat([pts[0]].map(p => p))).getPoints(6);
      const g = this.add.graphics().setDepth(3);
      g.fillStyle(0x06203a, 0.35).fillPoints(sp.map(p => ({ x: p.x + 4, y: p.y + 8 })), true);
      g.fillStyle(0xe8dcae, 1).fillPoints(sp, true);
      g.fillStyle(0x6fb56f, 1).fillPoints(sp.map(p => this.shrink(p, pts)), true);
      g.fillStyle(0x4f9a5b, 0.55).fillPoints(sp.map(p => this.shrink(p, pts, 0.5)), true);
      g.lineStyle(2, 0xffffff, 0.35).strokePoints(sp, true);
    });
    this.clouds = [];
    for (let i = 0; i < 7; i++) {
      const c = this.add.image(Math.random() * W, 130 + Math.random() * 680, 't_cloud').setDepth(8 + (i % 2)).setAlpha(0.22 + (i % 3) * 0.08).setScale(0.8 + Math.random() * 1.1);
      c.speed = 4 + (i % 3) * 5 + Math.random() * 4; this.clouds.push(c);
    }
    this.add.graphics().setDepth(20).fillGradientStyle(0x000000, 0x000000, 0x000000, 0x000000, 0.4, 0.4, 0, 0).fillRect(0, 0, W, 130);
    this.add.graphics().setDepth(20).fillGradientStyle(0x000000, 0x000000, 0x000000, 0x000000, 0, 0, 0.4, 0.4).fillRect(0, 724, W, 130);
  }

  shrink(p, pts, k) {
    let cx = 0, cy = 0; pts.forEach(q => { cx += q[0]; cy += q[1]; }); cx /= pts.length; cy /= pts.length;
    const f = 1 - 22 / Math.max(40, Math.hypot(p.x - cx, p.y - cy)) * (k ? 2.2 : 1);
    return { x: cx + (p.x - cx) * f, y: cy + (p.y - cy) * f };
  }

  makeMarker(d, i) {
    const G = JOU.Gfx;
    const c = this.add.container(d.x, d.y).setDepth(10);
    const glow = this.add.image(0, 0, 'glow').setScale(1.5).setAlpha(0.7);
    const base = this.add.graphics();
    const num = G.txt(this, 0, 0, '' + (i + 1), 20, '#fff6e0', { fontStyle: 'bold' });
    const lock = this.add.graphics();
    const stamp = this.add.image(0, 0, 'stamp').setScale(1.1).setVisible(false);
    const label = G.txt(this, 0, 36, d.name, 13, '#fff6e0', { fontStyle: 'bold', stroke: '#0b2f5c', strokeThickness: 4 });
    c.add([glow, base, num, lock, stamp, label]).setSize(64, 64).setInteractive({ useHandCursor: true });
    c.on('pointerdown', () => this.tapMarker(i));
    return { c, glow, base, num, lock, stamp, label, tw: null, state: '' };
  }

  stateOf(i) {
    if (JOU.Progress.has('stamp', 'travel-' + JOU.TRAVEL_DEST[i].id)) return 'done';
    return i === 0 || JOU.Progress.has('stamp', 'travel-' + JOU.TRAVEL_DEST[i - 1].id) ? 'next' : 'locked';
  }

  paint(i, st) {
    const m = this.marks[i];
    m.state = st;
    if (m.tw) { m.tw.stop(); m.tw = null; }
    const col = { locked: 0x3b3550, next: 0xe85d75, done: 0x2fb5a8 }[st];
    m.base.clear().fillStyle(0x000000, 0.3).fillCircle(2, 4, 24).fillStyle(col, 1).fillCircle(0, 0, 22)
      .fillStyle(0xffffff, 0.2).fillCircle(-5, -7, 10).lineStyle(3, st === 'locked' ? 0x8a80a8 : 0xffd98a, 1).strokeCircle(0, 0, 22);
    m.glow.setTint(st === 'done' ? 0x6ff2e0 : 0xff9ab0).setAlpha(st === 'locked' ? 0.1 : 0.6).setScale(1.5);
    m.lock.clear();
    m.num.setVisible(st === 'next');
    m.stamp.setVisible(st === 'done').setAlpha(1).setScale(1.1);
    if (st === 'locked') {
      m.lock.fillStyle(0xcfc6e8, 1).fillRoundedRect(-8, -3, 16, 12, 3).lineStyle(3, 0xcfc6e8, 1).beginPath().arc(0, -3, 5, Math.PI, 0).strokePath();
    }
    m.label.setAlpha(st === 'locked' ? 0.6 : 1);
    m.c.setAlpha(st === 'locked' ? 0.75 : 1);
    if (st === 'next') m.tw = this.tweens.add({ targets: [m.glow, m.base], scale: { from: 1, to: 1.25 }, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    else if (st === 'done') m.tw = this.tweens.add({ targets: m.glow, alpha: 0.3, duration: 1600, yoyo: true, repeat: -1 });
  }

  refreshAll(animIdx) {
    JOU.TRAVEL_DEST.forEach((d, i) => {
      this.paint(i, this.stateOf(i));
      if (i === 0) return;
      const target = this.stateOf(i) === 'locked' ? 0 : 1;
      if (i === animIdx && target) {
        this.routeP[i] = 0;
        JOU.Audio.sfx('whoosh');
        this.tweens.add({ targets: this.routeP, [i]: 1, duration: 1300, ease: 'Sine.inOut', onUpdate: () => this.drawRoute(i), onComplete: () => this.drawRoute(i) });
      } else this.routeP[i] = target;
      this.drawRoute(i);
    });
    const n = JOU.Progress.countPrefix('stamp', 'travel');
    this.hud.setObjective(n >= 5 ? 'Enough stamps! Continue, or explore more' : 'Collect 5 of 7 stamps (' + n + '/5)');
    if (n >= 5) this.showContinue();
  }

  drawRoute(i) {
    const g = this.routeG[i], cv = this.curves[i], p = this.routeP[i], full = this.stateOf(i) !== 'locked';
    g.clear();
    const len = cv.getLength(), n = Math.max(4, Math.floor(len / 16));
    for (let k = 0; k < n; k++) {
      const t0 = k / n, t1 = t0 + 0.55 / n;
      const faint = t0 > p;
      if (faint && full && p > 0) { /* still drawing: undrawn part hidden */ }
      const a = cv.getPoint(t0), b = cv.getPoint(Math.min(1, t1));
      if (faint) g.lineStyle(2, 0xffffff, 0.12); else g.lineStyle(3, 0xffe9a0, 0.95);
      if (i === 0) continue;
      g.lineBetween(a.x, a.y, b.x, b.y);
    }
  }

  ambient() {
    if (this.busy) { this.time.delayedCall(2000, () => this.ambient()); return; }
    const open = []; for (let i = 1; i < 7; i++) if (this.stateOf(i) !== 'locked') open.push(i);
    const i = open.length ? Phaser.Utils.Array.GetRandom(open) : 1;
    const cv = this.curves[i], pl = this.add.image(-50, -50, 't_plane').setDepth(12).setScale(0.8).setAlpha(0.85);
    const o = { t: 0 };
    this.tweens.add({
      targets: o, t: 1, duration: 4200, ease: 'Sine.inOut', onUpdate: () => this.place(pl, cv, o.t, 0.8),
      onComplete: () => { pl.destroy(); this.time.delayedCall(1500, () => this.ambient()); }
    });
  }

  place(pl, cv, t, sc) {
    const p = cv.getPoint(t), q = cv.getPoint(Math.min(1, t + 0.02)), r = cv.getPoint(Math.max(0, t - 0.02));
    pl.setPosition(p.x, p.y).setRotation(Math.atan2(q.y - r.y, q.x - r.x)).setScale(sc * (0.85 + Math.sin(t * Math.PI) * 0.4));
    if (Math.random() < 0.4) {
      const s = this.add.image(p.x, p.y, 'dot').setDepth(11).setAlpha(0.7);
      this.tweens.add({ targets: s, alpha: 0, scale: 2.5, duration: 700, onComplete: () => s.destroy() });
    }
  }

  tapMarker(i) {
    if (this.busy || this._leaving) return;
    if (this.marks[i].state === 'locked') {
      JOU.Audio.sfx('fail');
      const m = this.marks[i].c;
      this.tweens.add({ targets: m, x: m.x + 5, duration: 50, yoyo: true, repeat: 3, onComplete: () => m.setX(JOU.TRAVEL_DEST[i].x) });
      JOU.Dialogue.say(this, 'Locked! Finish ' + JOU.TRAVEL_DEST[i - 1].name + ' first.', 'sys', 1800);
      return;
    }
    this.openCard(i);
  }

  openCard(i) {
    this.closeCard();
    const G = JOU.Gfx, d = JOU.TRAVEL_DEST[i], W = 480, y = d.y > 450 ? 240 : 640;
    const done = this.marks[i].state === 'done';
    const c = this.add.container(W / 2, y).setDepth(60);
    c.add([G.panel(this, 0, 0, 400, 200, 0x1b1030, 0.95),
      G.title(this, 0, -66, d.name, 30, '#ffd98a'),
      G.txt(this, 0, -22, d.line, 15, '#fff1d6', { wordWrap: { width: 340 } }),
      G.button(this, 0, 50, 240, 54, done ? 'Fly again' : 'Fly there', () => this.flyTo(i), { size: 21 }),
      G.button(this, 172, -76, 44, 44, 'x', () => this.closeCard(), { color: 0x4a2c6a, size: 18 })]);
    c.setSize(400, 200).setInteractive();
    c.setScale(0.7).setAlpha(0);
    this.tweens.add({ targets: c, scale: 1, alpha: 1, duration: 220, ease: 'Back.out' });
    this.card = c;
  }

  closeCard() { if (this.card) { this.card.destroy(); this.card = null; } }

  flyTo(i) {
    if (this.busy) return;
    this.busy = true; this.closeCard();
    const d = JOU.TRAVEL_DEST[i];
    const a = i ? JOU.TRAVEL_DEST[i - 1] : { x: -30, y: 420 };
    const cv = new Phaser.Curves.QuadraticBezier(new Phaser.Math.Vector2(a.x, a.y),
      new Phaser.Math.Vector2((a.x + d.x) / 2, Math.min(a.y, d.y) - 80), new Phaser.Math.Vector2(d.x, d.y));
    const pl = this.add.image(a.x, a.y, 't_plane').setDepth(30).setScale(1.2);
    JOU.Audio.sfx('whoosh');
    const o = { t: 0 };
    this.tweens.add({
      targets: o, t: 1, duration: 1200, ease: 'Sine.inOut', onUpdate: () => this.place(pl, cv, o.t, 1.3),
      onComplete: () => {
        pl.destroy();
        this.scene.pause(); this.scene.launch(d.key, { parent: 'TravelScene' });
      }
    });
  }

  onDone(key, result) {
    const i = JOU.TRAVEL_DEST.findIndex(d => d.key === key);
    this.busy = false;
    if (i < 0 || !result || !result.success) return;
    this.time.delayedCall(450, () => {
      const d = JOU.TRAVEL_DEST[i], m = this.marks[i];
      const fresh = JOU.Inventory.pickup(this, 'stamp', 'travel-' + d.id, d.x, d.y);
      if (!fresh) { this.refreshAll(); return; }
      this.paint(i, 'done');
      m.stamp.setScale(4).setAlpha(0).setAngle(-25);
      this.tweens.add({
        targets: m.stamp, scale: 1.1, alpha: 1, angle: 0, delay: 300, duration: 260, ease: 'Cubic.in',
        onComplete: () => { JOU.Audio.sfx('stamp'); this.cameras.main.shake(150, 0.006); JOU.Gfx.burst(this, d.x, d.y, 0x6ff2e0, 16); }
      });
      JOU.Dialogue.say(this, ['Paris, with you, is the real postcard.', 'You make every city feel like home.', 'Mountains are tall, but you are my highest point.', 'I left my heart in San Francisco. Then you picked it up.', 'Dessert hunt: won. Husband hunt: also won.', 'Lucky in love. Lucky in Vegas. Lucky, period.', 'Plot twist: the best part of every vacation was being together.'][i], i % 2 ? 'him' : 'her', 3600);
      this.time.delayedCall(1700, () => {
        this.refreshAll(i + 1 < 7 ? i + 1 : undefined);
        if (JOU.Progress.countPrefix('stamp', 'travel') === 5) JOU.Dialogue.say(this, 'Destination unlocked: Wherever you are.', 'sys', 3800);
      });
    });
  }

  showContinue() {
    if (this.contBtn) return;
    const b = JOU.Gfx.button(this, 240, 795, 300, 58, 'Continue Journey', () => JOU.Flow.finishWorld(this, 2), { color: JOU.COLORS.wine, size: 22 }).setDepth(70);
    this.tweens.add({ targets: b, scale: { from: 1, to: 1.06 }, duration: 800, yoyo: true, repeat: -1 });
    this.contBtn = b;
  }

  update(t, dt) {
    this.clouds.forEach(c => { c.x += c.speed * dt / 1000; if (c.x > 600) c.x = -140; });
  }
});

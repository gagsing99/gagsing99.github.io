/**
 * WORLD 1 - The Romantic Wine Garden.
 * Explore a sunset vineyard, find 3 hidden grapes, reach the tasting table,
 * then identify three wines from playful clues (WineTastingScene).
 */
JOU.register(class WineScene extends JOU.ExploreBase {
  constructor() { super('WineScene'); }

  create() {
    const G = JOU.Gfx, W = 480, WH = 1150;
    this.initExplore(W, WH);
    JOU.Audio.theme('wine');
    this.launching = false; this.nagT = 0;
    this.buildScenery(W, WH);

    // vine rows: alternating gaps force a winding path (every gap is 140px wide)
    const rows = [[900, 0, 340], [760, 140, 340], [620, 0, 340], [480, 140, 340], [340, 0, 340]];
    rows.forEach(r => this.vineRow(r[1], r[0], r[2]));
    // barrels
    [[60, 1010], [440, 1050], [415, 835], [50, 585]].forEach(b => this.barrel(b[0], b[1]));
    // tasting table
    this.table(240, 190);
    this.addWall(190, 160, 100, 48);

    this.addPlayer(240, 1100);
    // him, waiting at the table
    this.him = this.add.image(318, 215, 'him_0').setOrigin(0.5, 1).setDepth(210);
    this.tweens.add({ targets: this.him, scaleY: 1.03, duration: 1200, yoyo: true, repeat: -1, ease: 'Sine.inOut' });

    // collectibles (positions are in alcoves / behind obstacles)
    this.addPickup('grape', 'w1-grape-1', 440, 1100);
    this.addPickup('grape', 'w1-grape-2', 60, 705);
    this.addPickup('grape', 'w1-grape-3', 430, 565);
    this.addPickup('heart', 'w1-heart-1', 240, 428);
    this.addPickup('heart', 'w1-heart-2', 60, 1110);
    this.addPickup('star', 'w1-star-1', 40, 250);

    // bees patrol two corridors
    [[430, 60, 420, 3600], [705, 420, 60, 4200]].forEach(b => {
      const bee = this.bee(b[1], b[0]);
      this.addHazard(bee, 12);
      this.tweens.add({ targets: bee, x: b[2], duration: b[3], yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    });

    this.hud = new JOU.HUD(this, {
      title: JOU.CONFIG.WORLD_NAMES[0], objective: 'Find 3 hidden grapes',
      counters: [{ kind: 'grape', need: 3, prefix: 'w1-' }, { kind: 'heart', prefix: 'w1-' }, { kind: 'token' }]
    });
    if (JOU.Progress.countPrefix('grape', 'w1-') >= 3) this.hud.setObjective('Reach the tasting table!');

    this.events.on('resume', () => { this.cool = performance.now() + 2500; }); // no instant re-trigger
    this.events.on('mini-done', (key, res) => { if (res && res.success) JOU.Flow.finishWorld(this, 0); });
    this.time.delayedCall(700, () => JOU.Dialogue.say(this, 'Sunset, lanterns, vines... and three grapes missing. Shall we?', 'him', 3600));
  }

  update(time, delta) {
    this.updateExplore(time, delta);
    if (this.speed < 150) this.speed = Math.min(150, this.speed + delta * 0.06);
    const c = this.pp, d = Math.hypot(c.x - 240, c.y - 225);
    if (d < 85 && !this.launching && performance.now() > (this.cool || 0)) {
      const g = JOU.Progress.countPrefix('grape', 'w1-');
      if (g >= 3) {
        this.launching = true; this.controls.setVisible(false); this.player.setVelocity(0, 0);
        JOU.Audio.sfx('ding');
        JOU.Dialogue.say(this, 'Dinner is served. Let the tasting begin!', 'him', 1600);
        this.time.delayedCall(1100, () => {
          this.scene.pause(); this.scene.launch('WineTastingScene', { parent: 'WineScene' });
          this.launching = false; this.controls.setVisible(true);
        });
      } else if (time > this.nagT) {
        this.nagT = time + 5000;
        JOU.Dialogue.say(this, 'The sommelier wants fresh grapes first (' + g + '/3). Try the dead-ends!', 'him', 2800);
      }
    }
  }

  onPickup(pk) {
    const notes = {
      'w1-heart-1': 'Love note #1: "I would still choose you at every table."',
      'w1-heart-2': 'Love note #2: "Warning: excessive levels of cuteness detected."',
      'w1-star-1': 'A hidden star! You always did find the shiny things... like me.'
    };
    if (pk.kind === 'grape') {
      const n = JOU.Progress.countPrefix('grape', 'w1-');
      JOU.Dialogue.say(this, JOU.Dialogue.line('grape', n), 'her', 2400);
      if (n >= 3) { this.hud.setObjective('Reach the tasting table!'); JOU.Dialogue.pop(this, 'Grapes complete!', '#e0b0ff', 300); }
    } else JOU.Dialogue.say(this, notes[pk.id] || JOU.Dialogue.line(pk.kind), pk.kind === 'star' ? 'sys' : 'him', 3200);
  }

  onHurt() {
    this.speed = 70;
    JOU.Dialogue.say(this, 'Bzzz! A jealous bee. Nobody is allowed to flirt with you but me.', 'him', 2400);
  }

  // ---------------- scenery ----------------
  buildScenery(W, WH) {
    const G = JOU.Gfx;
    const sky = this.add.graphics().setScrollFactor(1, 0.25).setDepth(0);
    sky.fillGradientStyle(0x2b1255, 0x2b1255, 0xff8a5c, 0xff8a5c, 1).fillRect(0, 0, W, 520);
    const sunG = this.add.image(W / 2, 300, 'glow').setScale(6).setTint(0xffb067).setAlpha(0.8).setScrollFactor(1, 0.3).setDepth(0);
    this.tweens.add({ targets: sunG, alpha: 1, scale: 6.6, duration: 3000, yoyo: true, repeat: -1 });
    this.add.circle(W / 2, 300, 52, 0xffdfa0).setScrollFactor(1, 0.3).setDepth(0);
    G.stars(this, 25, W, 200, 0);
    G.hills(this, 280, W, 0x6b2f6a, 16, 1, 1).setScrollFactor(1, 0.5);
    G.hills(this, 320, W, 0x3f2250, 14, 4, 2).setScrollFactor(1, 0.75);
    // ground
    const ground = this.add.graphics().setDepth(3);
    ground.fillGradientStyle(0x6a8a45, 0x6a8a45, 0x3b5a2c, 0x3b5a2c, 1).fillRect(0, 340, W, WH - 340);
    ground.fillStyle(0xffd9a0, 0.14).fillRect(0, 340, W, 40);
    // soil path stripes between vine rows
    ground.fillStyle(0x8a6a44, 0.35);
    for (let y = 374; y < WH; y += 140) ground.fillRect(0, y + 8, W, 98);
    // tiny flowers swaying
    for (let i = 0; i < 40; i++) {
      const f = this.add.circle(Math.random() * W, 360 + Math.random() * (WH - 380), 3, [0xff9ab5, 0xfff1a0, 0xffffff][i % 3]).setDepth(4);
      this.tweens.add({ targets: f, x: f.x + 4, duration: 900 + Math.random() * 800, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    }
    // lantern strings (overhead)
    [[130, 440], [130, 800], [130, 1030]].forEach(l => this.lanternString(l[1], l[0]));
    G.floatHearts(this, 6, W, 854, 5);
    // fireflies
    for (let i = 0; i < 18; i++) {
      const f = this.add.image(Math.random() * W, 360 + Math.random() * 760, 'glow').setScale(0.16).setTint(0xfff0a0).setAlpha(0.6).setDepth(600);
      this.tweens.add({ targets: f, x: f.x + (Math.random() - 0.5) * 90, y: f.y - 30 - Math.random() * 50, alpha: 0.1, duration: 2500 + Math.random() * 3000, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    }
  }

  vineRow(x, y, w) {
    const g = this.add.graphics().setDepth(20 + y * 0.01);
    g.fillStyle(0x000000, 0.25).fillRoundedRect(x + 4, y + 20, w, 18, 8);
    g.fillStyle(0x2f6a35, 1).fillRoundedRect(x, y, w, 34, 14);
    for (let i = 0; i < w / 22; i++) {
      g.fillStyle(i % 2 ? 0x3f8a42 : 0x4fa04e, 1).fillCircle(x + 12 + i * 22, y + 12 + (i % 3) * 3, 13);
      if (i % 3 === 0) { g.fillStyle(0x7b2d8e, 1).fillCircle(x + 14 + i * 22, y + 26, 4).fillCircle(x + 22 + i * 22, y + 28, 4); }
    }
    g.fillStyle(0x6b4a2b, 1);
    for (let px = x + 6; px < x + w; px += 90) g.fillRect(px, y - 6, 5, 46);
    this.addWall(x, y + 4, w, 28);
  }

  barrel(x, y) {
    const g = this.add.graphics().setDepth(20 + y * 0.01);
    g.fillStyle(0x000000, 0.25).fillEllipse(x, y + 24, 54, 12);
    g.fillStyle(0x8a5a2b, 1).fillRoundedRect(x - 22, y - 24, 44, 46, 12);
    g.lineStyle(3, 0x4a3018, 1).lineBetween(x - 22, y - 10, x + 22, y - 10).lineBetween(x - 22, y + 8, x + 22, y + 8);
    g.fillStyle(0xffffff, 0.12).fillRoundedRect(x - 16, y - 20, 8, 38, 4);
    this.addWall(x - 22, y - 16, 44, 38);
  }

  table(x, y) {
    const g = this.add.graphics().setDepth(200);
    g.fillStyle(0x000000, 0.3).fillEllipse(x, y + 28, 130, 22);
    g.fillStyle(0x5a3a22, 1).fillRect(x - 8, y, 16, 30);
    g.fillStyle(0xfff1d6, 1).fillEllipse(x, y - 4, 124, 40);
    g.fillStyle(0xe8a0a0, 1).fillEllipse(x, y - 6, 96, 28);
    g.fillStyle(0xfff9e8, 1).fillEllipse(x, y - 8, 84, 22);
    [[-24, 0xe85d75], [4, 0xf6c35b]].forEach(w => { g.lineStyle(2, 0xffffff, 0.8).strokeEllipse(x + w[0], y - 22, 16, 8); g.fillStyle(w[1], 0.7).fillRect(x + w[0] - 7, y - 20, 14, 10); g.fillStyle(0xffffff, 0.8).fillRect(x + w[0] - 1, y - 12, 2, 8); });
    g.fillStyle(0x2a5a2a, 1).fillRoundedRect(x + 28, y - 38, 12, 30, 4); g.fillStyle(0x7a1a2a, 1).fillRect(x + 31, y - 52, 6, 16);
    // candle flame
    const f = this.add.image(x - 8, y - 18, 'glow').setScale(0.5).setTint(0xffc860).setDepth(201).setAlpha(0.8);
    this.tweens.add({ targets: f, scale: 0.65, alpha: 1, duration: 260, yoyo: true, repeat: -1 });
    // chairs
    g.fillStyle(0x6b4a2b, 1).fillRoundedRect(x - 98, y - 16, 28, 44, 6).fillRoundedRect(x + 70, y - 16, 28, 44, 6);
    // table "invite" ring
    const ring = this.add.image(x, y + 38, 'glow').setScale(2.2).setTint(0xffd98a).setAlpha(0.35).setDepth(199);
    this.tweens.add({ targets: ring, alpha: 0.6, scale: 2.6, duration: 1200, yoyo: true, repeat: -1 });
  }

  lanternString(y, x0) {
    const g = this.add.graphics().setDepth(620);
    g.lineStyle(2, 0x3a2a1a, 0.9).beginPath().moveTo(0, y);
    for (let x = 0; x <= 480; x += 10) g.lineTo(x, y + Math.sin(x / 480 * Math.PI) * 26);
    g.strokePath();
    for (let i = 1; i < 8; i++) {
      const x = i * 60, by = y + Math.sin(x / 480 * Math.PI) * 26 + 6;
      const gl = this.add.image(x, by + 4, 'glow').setScale(0.55).setTint(0xffc060).setDepth(619).setAlpha(0.7);
      this.add.circle(x, by + 2, 5, 0xffe9a8).setDepth(621);
      this.tweens.add({ targets: gl, alpha: { from: 0.45, to: 0.9 }, duration: 500 + Math.random() * 700, yoyo: true, repeat: -1 });
    }
  }

  bee(x, y) {
    const c = this.add.container(x, y).setDepth(550);
    const wing = this.add.ellipse(0, -8, 14, 9, 0xffffff, 0.7);
    c.add([wing, this.add.ellipse(0, 0, 22, 15, 0xffd34d), this.add.rectangle(-3, 0, 4, 14, 0x3a2a10), this.add.rectangle(4, 0, 4, 13, 0x3a2a10), this.add.circle(-10, -1, 1.6, 0x000000)]);
    this.tweens.add({ targets: wing, scaleY: 0.3, duration: 60, yoyo: true, repeat: -1 });
    this.tweens.add({ targets: c, y: y - 8, duration: 400, yoyo: true, repeat: -1 });
    return c;
  }
});

/** The wine-tasting mini-game (overlay on WineScene). */
JOU.register(class WineTastingScene extends JOU.MiniScene {
  constructor() { super('WineTastingScene'); }

  create() {
    const G = JOU.Gfx, W = 480;
    this.begin('World 1 \u00B7 Wine Tasting', 'Match each wine to its clues', []);
    this.wines = {
      rose: { name: 'Ros\u00E9', color: 0xf7a1b5, bubbles: false, legs: false },
      red: { name: 'Cabernet', color: 0x7a0f2e, bubbles: false, legs: true },
      white: { name: 'Chardonnay', color: 0xf3e29a, bubbles: false, legs: false },
      spark: { name: 'Sparkling', color: 0xf8dc6a, bubbles: true, legs: false }
    };
    this.rounds = [
      { set: ['white', 'rose', 'red'], answer: 'rose', clues: ['Pink as your cheeks when I compliment you.', 'Best served chilled, with summer and gossip.', 'Notes of strawberry, mischief and poor decisions.'] },
      { set: ['spark', 'red', 'rose'], answer: 'red', clues: ['Dark and mysterious, like my snack stash.', 'Pairs with steak and dramatic stories.', 'Bold, stubborn... and worth every sip. Sound familiar?'] },
      { set: ['white', 'spark', 'red'], answer: 'spark', clues: ['Golden like the sunset behind you.', 'Comes with bubbles and absolutely zero chill.', 'Pop me open when we celebrate something. Anniversary, perhaps?'] }
    ];
    this.round = 0; this.wrong = 0; this.locked = false;

    // warm bokeh backdrop
    G.gradient(this, 0, 0, W, 854, 0x2a1020, 0x5a2030);
    for (let i = 0; i < 22; i++) {
      const b = this.add.image(Math.random() * W, 80 + Math.random() * 400, 'glow').setScale(0.4 + Math.random() * 0.8).setTint([0xffc060, 0xff8a6b, 0xffe9a8][i % 3]).setAlpha(0.18);
      this.tweens.add({ targets: b, alpha: 0.35, duration: 1500 + Math.random() * 2000, yoyo: true, repeat: -1 });
    }
    // table
    const t = this.add.graphics();
    t.fillStyle(0x4a2814, 1).fillRect(0, 600, W, 254); t.fillStyle(0x6a3a1c, 1).fillRect(0, 600, W, 14);
    t.fillStyle(0xfff1d6, 1).fillRect(0, 614, W, 50);
    this.scoreTxt = G.txt(this, 70, 128, '', 15, '#ffd98a', { fontStyle: 'bold' }).setScrollFactor(0);
    this.dots = this.add.graphics();
    this.drawDots();

    this.card = this.add.container(W / 2, 270);
    this.him = this.add.image(425, 810, 'him_0').setOrigin(0.5, 1).setScale(1.6);
    this.tweens.add({ targets: this.him, scaleY: 1.66, duration: 1200, yoyo: true, repeat: -1 });
    this.herS = this.add.image(55, 810, 'girl_0').setOrigin(0.5, 1).setScale(1.6);
    this.tweens.add({ targets: this.herS, scaleY: 1.66, duration: 1400, yoyo: true, repeat: -1 });
    this.startRound();
    JOU.Dialogue.say(this, 'Tasting rules: three clues, three glasses, zero judgement.', 'him', 3000);
  }

  drawDots() {
    this.dots.clear();
    for (let i = 0; i < 3; i++) this.dots.fillStyle(i < this.round ? 0xffd98a : 0x6a4a5a, 1).fillCircle(380 + i * 24, 128, 8);
    this.scoreTxt.setText('Score: ' + this.currentScore());
  }
  currentScore() { return Math.max(0, this.round * 100 - this.wrong * 35 + (this.round >= 3 ? 0 : 0)); }

  startRound() {
    const G = JOU.Gfx, r = this.rounds[this.round];
    this.drawDots();
    this.card.removeAll(true);
    const bg = G.panel(this, 0, 0, 420, 200, 0xfff1d6, 0.97, 14);
    this.card.add(bg);
    this.card.add(G.title(this, 0, -78, 'Round ' + (this.round + 1) + ' \u00B7 Who am I?', 22, '#7a1a3a'));
    r.clues.forEach((c, i) => this.card.add(G.txt(this, 0, -34 + i * 44, '\u2022 ' + c, 15, '#3a1a2a', { wordWrap: { width: 380 }, lineSpacing: 1 })));
    this.card.setScale(0.6).setAlpha(0);
    this.tweens.add({ targets: this.card, scale: 1, alpha: 1, duration: 350, ease: 'Back.out' });

    if (this.glasses) this.glasses.forEach(g => g.destroy());
    this.glasses = [];
    const order = Phaser.Utils.Array.Shuffle(r.set.slice());
    order.forEach((k, i) => {
      const gc = this.makeGlass(90 + i * 150, 600, this.wines[k]);
      gc.wineKey = k; this.glasses.push(gc);
      gc.setScale(0).setInteractive(new Phaser.Geom.Rectangle(-55, -190, 110, 200), Phaser.Geom.Rectangle.Contains);
      gc.input.cursor = 'pointer';
      gc.on('pointerdown', () => this.pick(gc));
      this.tweens.add({ targets: gc, scale: 1.25, duration: 400, delay: 200 + i * 120, ease: 'Back.out' });
    });
    this.locked = false;
  }

  makeGlass(x, y, w) {
    const c = this.add.container(x, y), g = this.add.graphics(), G = JOU.Gfx;
    // shadow + base + stem
    g.fillStyle(0x000000, 0.2).fillEllipse(0, 6, 70, 12);
    g.fillStyle(0xdfe9ff, 0.8).fillEllipse(0, 0, 54, 9).fillRect(-2.5, -40, 5, 40);
    // liquid + bowl (half ellipse centred (0,-110) rx 36 ry 66)
    const pts = [], liq = [];
    for (let a = 0; a <= 180; a += 10) {
      const rad = a * Math.PI / 180, px = Math.cos(rad) * 36, py = -110 + Math.sin(rad) * 66;
      pts.push({ x: px, y: py }); if (py > -92) liq.push({ x: px * 0.97, y: py });
    }
    g.fillStyle(w.color, 0.92).fillPoints(liq, true);
    g.fillStyle(0xffffff, 0.25).fillEllipse(0, -92, 70, 10);
    g.lineStyle(3, 0xeaf2ff, 0.9).strokePoints(pts, false).lineBetween(-36, -110, 36, -110);
    g.fillStyle(0xffffff, 0.28).fillEllipse(-18, -78, 7, 38);
    c.add(g);
    if (w.legs) { const l = this.add.graphics(); l.lineStyle(2, 0x4a0818, 0.7); [-16, 0, 14].forEach(x => l.lineBetween(x, -96, x + 2, -80)); c.add(l); }
    if (w.bubbles) {
      for (let i = 0; i < 7; i++) {
        const b = this.add.circle(-20 + (i * 7) % 40, -35, 2, 0xffffff, 0.8); c.add(b);
        this.tweens.add({ targets: b, y: -92, alpha: 0, duration: 1300 + i * 170, repeat: -1, delay: i * 200 });
      }
    }
    this.tweens.add({ targets: g, scaleY: 1.015, duration: 1600 + Math.random() * 600, yoyo: true, repeat: -1, ease: 'Sine.inOut' }); // shimmer
    return c;
  }

  pick(gc) {
    if (this.locked) return;
    const r = this.rounds[this.round], G = JOU.Gfx;
    this.locked = true;
    JOU.Audio.sfx('pour');
    this.tweens.add({ targets: gc, y: 560, angle: -10, duration: 300, yoyo: true, onComplete: () => {
      if (gc.wineKey === r.answer) this.right(gc); else this.oops(gc);
    } });
  }

  right(gc) {
    JOU.Audio.sfx('heart');
    JOU.Gfx.burst(this, gc.x, 470, 0xffd98a, 24);
    JOU.Dialogue.pop(this, 'Correct!', '#ffd98a', 520);
    JOU.Dialogue.say(this, JOU.Dialogue.line('correct'), 'him', 2400);
    this.round++; this.drawDots();
    this.glasses.forEach(g => { if (g !== gc) this.tweens.add({ targets: g, alpha: 0, scale: 0.4, duration: 300 }); });
    this.time.delayedCall(1500, () => {
      if (this.round >= 3) {
        const sc = this.currentScore();
        JOU.Dialogue.say(this, 'Unexpected reward: one free kiss, redeemable at any time. Final score ' + sc + '.', 'sys', 3000);
        this.time.delayedCall(1200, () => this.finish(true, 'First Moment of Us unlocked!', sc));
      } else this.startRound();
    });
  }

  oops(gc) {
    this.wrong++; this.drawDots();
    JOU.Audio.sfx('funny');
    const w = this.wines[gc.wineKey];
    const lines = ['Pfft! That is ' + w.name + '. Tastes like a bad decision.', 'Spit-take! Pretend that was elegant.', JOU.Dialogue.line('wrong'), 'The glass says: "not me, babe."'];
    JOU.Dialogue.say(this, lines[Math.floor(Math.random() * lines.length)], 'him', 2600);
    this.cameras.main.shake(200, 0.006);
    const p = this.add.particles(gc.x, 480, 'drop', { speed: { min: 80, max: 220 }, angle: { min: 200, max: 340 }, gravityY: 500, lifespan: 700, quantity: 14, emitting: false, tint: w.color }).setDepth(50);
    p.explode(14); this.time.delayedCall(900, () => p.destroy());
    this.tweens.add({ targets: gc, angle: { from: -12, to: 12 }, duration: 70, repeat: 5, yoyo: true, onComplete: () => { gc.setAngle(0); this.tweens.add({ targets: gc, alpha: 0.35, duration: 200 }); gc.disableInteractive(); this.locked = false; } });
    this.tweens.add({ targets: this.herS, angle: { from: -6, to: 6 }, duration: 80, repeat: 4, yoyo: true });
  }
});

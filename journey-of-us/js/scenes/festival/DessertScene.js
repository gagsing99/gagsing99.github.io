/** DessertScene - catch falling sweets in the basket, dodge the unwanted stuff. */
JOU.register(class DessertScene extends JOU.MiniScene {
  constructor() { super('DessertScene'); }

  create() {
    const G = JOU.Gfx, W = 480;
    this.begin('Festival \u00B7 Dessert Stand', 'Catch 12 desserts before time runs out!', []);
    this.goal = 12; this.timeLeft = 35; this.caught = 0; this.stun = 0; this.t = 0; this.spawnT = 500;
    this.items = []; this.bx = 240; this.targetX = 240; this.over = false; this.combo = 0;

    const bg = this.add.graphics();
    bg.fillGradientStyle(0x4a1f5a, 0x4a1f5a, 0xff9ab8, 0xff9ab8, 1).fillRect(0, 0, W, 854);
    G.stars(this, 25, W, 400, 1);
    // bakery shelves in the background
    const sh = this.add.graphics().setDepth(2);
    [260, 420].forEach(y => {
      sh.fillStyle(0x6a3a2a, 1).fillRect(20, y, 440, 8).fillStyle(0x000000, 0.2).fillRect(20, y + 8, 440, 6);
      for (let i = 0; i < 7; i++) {
        const x = 50 + i * 62;
        sh.fillStyle([0xffd0e0, 0xfff1d6, 0xc9a0ff, 0x9be5d0][i % 4], 0.45).fillRoundedRect(x - 16, y - 24, 32, 24, 8);
      }
    });
    this.bunting();
    G.floatHearts(this, 5, W, 854, 3, 0xffc0d8);
    // floor
    const fl = this.add.graphics().setDepth(4);
    fl.fillStyle(0x7a3a4a, 1).fillRect(0, 800, W, 54).fillStyle(0xffffff, 0.08).fillRect(0, 800, W, 4);

    // basket
    this.basket = this.add.container(240, 770).setDepth(50);
    const b = this.add.graphics();
    b.fillStyle(0x000000, 0.25).fillEllipse(0, 32, 100, 12);
    b.lineStyle(5, 0x8a5a2a, 1).beginPath().arc(0, -10, 42, Math.PI, 0).strokePath();
    b.fillStyle(0xc98a4a, 1).fillRoundedRect(-52, -14, 104, 46, { tl: 6, tr: 6, bl: 20, br: 20 });
    b.lineStyle(2, 0x8a5a2a, 0.8);
    for (let i = -40; i <= 40; i += 16) b.lineBetween(i, -12, i * 0.8, 30);
    b.lineBetween(-50, 6, 50, 6).lineBetween(-46, 18, 46, 18);
    b.fillStyle(0xff7aa0, 1).fillRoundedRect(-54, -18, 108, 8, 4);
    this.basket.add(b);
    this.stunStars = this.add.graphics().setDepth(51);

    // HUD-ish info below the real HUD
    this.info = G.txt(this, 100, 134, 'Caught 0/12', 20, '#fff6e0', { fontStyle: 'bold', stroke: '#2a1538', strokeThickness: 4 }).setDepth(60);
    this.barBg = this.add.graphics().setDepth(60);
    this.barFg = this.add.graphics().setDepth(61);
    this.timeTxt = G.txt(this, 440, 134, '35', 20, '#fff6e0', { fontStyle: 'bold', stroke: '#2a1538', strokeThickness: 4 }).setDepth(61);
    this.drawBar();
    this.hintTxt = G.txt(this, 240, 840, 'Drag, arrows or A / D to move the basket', 12, '#fff1d6').setDepth(60).setAlpha(0.8);

    this.input.on('pointerdown', p => { if (p.y > 110) this.targetX = p.x; });
    this.input.on('pointermove', p => { if (p.isDown && p.y > 110) this.targetX = p.x; });
    const kb = this.input.keyboard;
    this.keys = kb ? Object.assign(kb.createCursorKeys(), kb.addKeys('A,D')) : null;
    JOU.Dialogue.say(this, 'Raining cupcakes! Open wide, basket!', 'her', 2400);
  }

  bunting() {
    const g = this.add.graphics().setDepth(3), cols = [0xff5d7a, 0xffd34d, 0x4de0c8, 0xb08cff];
    g.lineStyle(2, 0xfff1d6, 0.7).lineBetween(0, 190, 480, 190);
    for (let i = 0; i < 16; i++) g.fillStyle(cols[i % 4], 1).fillTriangle(i * 30 + 6, 190, i * 30 + 28, 190, i * 30 + 17, 212);
  }

  drawBar() {
    const f = Phaser.Math.Clamp(this.timeLeft / 35, 0, 1);
    this.barBg.clear().fillStyle(0x14091f, 0.7).fillRoundedRect(176, 126, 220, 16, 8);
    this.barFg.clear().fillStyle(f > 0.3 ? 0x9be564 : 0xff6b6b, 1).fillRoundedRect(178, 128, Math.max(4, 216 * f), 12, 6);
    this.timeTxt.setText(Math.ceil(this.timeLeft));
  }

  // ------------------------------------------------------------------ items
  drawItem(g, k) {
    const f = (c, a) => g.fillStyle(c, a === undefined ? 1 : a);
    switch (k) {
      case 'cupcake': f(0xe8b87a).fillRoundedRect(-14, 0, 28, 18, { tl: 2, tr: 2, bl: 6, br: 6 }); f(0xff8fb8).fillCircle(0, -4, 14).fillCircle(0, -14, 9); f(0xff4d7a).fillCircle(0, -24, 4); f(0xffffff, 0.5).fillCircle(-5, -8, 3); break;
      case 'donut': f(0xd9a05a).fillCircle(0, 0, 18); f(0xff7aa8).fillCircle(0, -1, 16); f(0x3a1c2a).fillCircle(0, 0, 6);
        [[-8, -9, 0xffe27a], [8, -8, 0x7ad0ff], [-11, 3, 0xffffff], [10, 5, 0xb8ff9a], [0, 10, 0xffe27a]].forEach(s => { f(s[2]).fillRect(s[0] - 3, s[1] - 1, 6, 2.5); }); break;
      case 'macaron': f(0xb9f0d0).fillEllipse(0, -7, 32, 14); f(0xffffff).fillRect(-14, -3, 28, 5); f(0xb9f0d0).fillEllipse(0, 6, 32, 14); f(0xffffff, 0.45).fillEllipse(-7, -10, 10, 4); break;
      case 'icecream': f(0xe8b87a).fillTriangle(-12, -4, 12, -4, 0, 24); g.lineStyle(1.5, 0xb98450, 1).lineBetween(-8, 0, 4, 18).lineBetween(8, 0, -4, 18); f(0xffb0d0).fillCircle(-6, -10, 11); f(0xfff1d6).fillCircle(7, -11, 11); f(0xc9a0ff).fillCircle(0, -20, 10); f(0xff3355).fillCircle(0, -30, 4); break;
      case 'cake': f(0xfff1d6).fillTriangle(-20, 14, 20, 14, 20, -12); f(0xff8fb8).fillTriangle(-20, 14, 20, 14, 20, 8).fillTriangle(-20, 14, -20, 10, 20, -12); f(0x8a4a2b).fillRect(-20, 10, 40, 6); f(0xff3355).fillCircle(14, -14, 5); break;
      case 'sock': f(0x7ac0ff).fillRoundedRect(-9, -22, 18, 30, 4); f(0x7ac0ff).fillEllipse(6, 10, 30, 16); f(0xffffff).fillRect(-9, -22, 18, 7); f(0xff6b6b).fillRect(-9, -9, 18, 4); g.lineStyle(1.5, 0x3a5a8a, 1).lineBetween(-12, 18, -8, 24); f(0xaaaa66, 0.6).fillCircle(3, 12, 3); break;
      case 'broccoli': f(0x7ab050).fillRoundedRect(-4, 4, 8, 16, 3); f(0x2f8a3a).fillCircle(-10, -4, 11).fillCircle(10, -4, 11).fillCircle(0, -12, 12).fillCircle(0, 0, 10); f(0x56b858, 0.7).fillCircle(-6, -10, 4).fillCircle(8, -6, 3); break;
      case 'duck': f(0xffd23a).fillEllipse(0, 8, 34, 22); f(0xffd23a).fillCircle(8, -8, 12); f(0xff9a3a).fillTriangle(16, -8, 26, -5, 16, -2); f(0x222222).fillCircle(10, -11, 2); f(0xffe87a).fillEllipse(-6, 8, 14, 8); break;
      default: { // spiky ball
        f(0x8a2a6a); const pts = []; for (let i = 0; i < 16; i++) { const r = i % 2 ? 11 : 22, a = i * Math.PI / 8; pts.push({ x: Math.cos(a) * r, y: Math.sin(a) * r }); }
        g.fillPoints(pts, true); f(0xff5d9a).fillCircle(0, 0, 9); f(0x000000).fillCircle(-3, -2, 1.6).fillCircle(3, -2, 1.6); g.lineStyle(1.5, 0x000000, 1).lineBetween(-3, 4, 3, 4); }
    }
  }

  spawn() {
    const bad = Math.random() < 0.26;
    const goods = ['cupcake', 'donut', 'macaron', 'icecream', 'cake'], bads = ['sock', 'broccoli', 'duck', 'spiky'];
    const k = Phaser.Utils.Array.GetRandom(bad ? bads : goods);
    const c = this.add.container(Phaser.Math.Between(44, 436), 150).setDepth(30);
    const g = this.add.graphics(); this.drawItem(g, k); c.add(g);
    this.items.push({ c, k, bad, vy: Math.min(300, 170 + this.t * 3.2) * Phaser.Math.FloatBetween(0.9, 1.1), spin: Phaser.Math.FloatBetween(-90, 90) });
  }

  hitBad(it) {
    const lines = {
      sock: 'EW! A sock! Whose is that?!', broccoli: 'Broccoli? At the dessert stand?!',
      duck: 'Quack. Rubber duck ambush!', spiky: 'Ouch! What even IS that spiky thing?'
    };
    this.stun = 900; this.timeLeft = Math.max(0, this.timeLeft - 2); this.combo = 0;
    JOU.Audio.sfx('hit'); this.cameras.main.shake(150, 0.006);
    JOU.Dialogue.pop(this, lines[it.k], '#ff9a9a', 300);
    JOU.Gfx.burst(this, this.basket.x, this.basket.y - 20, 0xff6b6b, 10);
  }

  hitGood(it) {
    this.caught++; this.combo++;
    JOU.Audio.sfx('coin'); JOU.Audio.note(520 + this.caught * 30, 0.15);
    JOU.Gfx.burst(this, it.c.x, this.basket.y - 20, 0xffd98a, 8);
    this.tweens.add({ targets: this.basket, scaleY: { from: 0.85, to: 1 }, scaleX: { from: 1.1, to: 1 }, duration: 150 });
    this.info.setText('Caught ' + this.caught + '/' + this.goal);
    if (this.caught === 6) JOU.Dialogue.say(this, 'Halfway! You are a dessert-catching legend.', 'him', 2000);
    if (this.combo === 4) JOU.Dialogue.pop(this, 'Sweet streak!', '#ffd98a', 300);
  }

  update(time, delta) {
    if (this.over) return;
    const dt = delta / 1000; this.t += dt;
    // movement
    let kx = 0;
    if (this.keys) kx = (this.keys.right.isDown || this.keys.D.isDown ? 1 : 0) - (this.keys.left.isDown || this.keys.A.isDown ? 1 : 0);
    if (kx) this.targetX = Phaser.Math.Clamp(this.targetX + kx * 520 * dt, 50, 430);
    this.targetX = Phaser.Math.Clamp(this.targetX, 50, 430);
    if (this.stun > 0) {
      this.stun -= delta;
      this.stunStars.clear().fillStyle(0xffe27a, 1);
      for (let i = 0; i < 3; i++) { const a = this.t * 8 + i * 2.1; this.stunStars.fillCircle(this.basket.x + Math.cos(a) * 30, this.basket.y - 50 + Math.sin(a) * 8, 4); }
      this.basket.angle = Math.sin(this.t * 40) * 6;
    } else {
      this.stunStars.clear(); this.basket.angle = 0;
      this.bx += (this.targetX - this.bx) * Math.min(1, dt * 14);
      this.basket.x = this.bx;
    }
    // spawn
    this.spawnT -= delta;
    if (this.spawnT <= 0) { this.spawn(); this.spawnT = Math.max(520, 820 - this.t * 9); }
    // items
    const by = this.basket.y;
    for (let i = this.items.length - 1; i >= 0; i--) {
      const it = this.items[i], c = it.c;
      c.y += it.vy * dt; c.angle += it.spin * dt;
      if (c.y > by - 24 && c.y < by + 16 && Math.abs(c.x - this.basket.x) < 58 && this.stun <= 0) {
        if (it.bad) this.hitBad(it); else this.hitGood(it);
        c.destroy(); this.items.splice(i, 1);
      } else if (c.y > 830) {
        if (!it.bad) { JOU.Gfx.burst(this, c.x, 810, 0xffb0d0, 4); }
        c.destroy(); this.items.splice(i, 1);
      }
    }
    // timer
    this.timeLeft -= dt; this.drawBar();
    if (this.caught >= this.goal) {
      this.over = true;
      this.finish(true, 'Sugar rush achieved! +1 kiss', Math.round(100 + this.timeLeft * 3));
    } else if (this.timeLeft <= 0) {
      this.over = true;
      this.finish(false, 'Time is up! Only ' + this.caught + '/' + this.goal);
    }
  }
});

/** LasVegasScene - "Love Slots": stop each reel on the HEART. Fictional love tokens only, no betting. */
JOU.register(class LasVegasScene extends JOU.MiniScene {
  constructor() { super('LasVegasScene'); }

  create() {
    const G = JOU.Gfx, W = 480;
    this.begin('Las Vegas', 'Stop every reel on the HEART (love tokens only!)', []);
    this.left = 30; this.locked = 0; this.S = 84; this.CY = 450; this.order = [0, 1, 2, 3, 1, 2];
    this.makeSymbols();
    this.scenery();
    this.reels = [0, 1, 2].map(i => this.makeReel(i));
    this.timer = this.add.graphics().setDepth(900);
    this.time.delayedCall(500, () => JOU.Dialogue.say(this, 'What happens in Vegas: we only gamble on kisses. Heart, please!', 'her', 3200));
  }

  makeSymbols() {
    const mk = (key, fn) => { if (this.textures.exists(key)) return; const g = this.make.graphics({ add: false }); fn(g); g.generateTexture(key, 80, 80); g.destroy(); };
    mk('v_sym0', g => { g.fillStyle(0xff3b6b, 1).fillCircle(28, 30, 18).fillCircle(52, 30, 18).fillTriangle(11, 38, 69, 38, 40, 70); g.fillStyle(0xffffff, 0.5).fillCircle(22, 24, 5); });
    mk('v_sym1', g => { const p = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 15 : 33, a = -Math.PI / 2 + i * Math.PI / 5; p.push({ x: 40 + Math.cos(a) * r, y: 42 + Math.sin(a) * r }); } g.fillStyle(0xffd34d, 1).fillPoints(p, true).lineStyle(3, 0xffa726, 1).strokePoints(p, true); });
    mk('v_sym2', g => { g.fillStyle(0xcfd8ff, 1).fillCircle(40, 40, 28).fillStyle(0x1a0a40, 1).fillCircle(52, 34, 24); g.fillStyle(0xffffff, 0.8).fillCircle(66, 14, 2); });
    mk('v_sym3', g => { g.lineStyle(7, 0xffd34d, 1).strokeCircle(40, 48, 20); g.fillStyle(0x9ad7ff, 1).fillPoints([{ x: 40, y: 8 }, { x: 52, y: 20 }, { x: 40, y: 30 }, { x: 28, y: 20 }], true).lineStyle(2, 0xffffff, 1).strokePoints([{ x: 40, y: 8 }, { x: 52, y: 20 }, { x: 40, y: 30 }, { x: 28, y: 20 }], true); });
  }

  scenery() {
    const G = JOU.Gfx, W = 480;
    G.gradient(this, 0, 0, W, 854, 0x0a0420, 0x4a0f5a).setDepth(0);
    G.stars(this, 30, W, 220, 1);
    for (let i = 0; i < 2; i++) {
      const b = this.add.graphics().setDepth(2).setPosition(100 + i * 280, 330);
      b.fillStyle(0xfff3b0, 0.12).fillTriangle(0, 0, -60, -260, 60, -260);
      this.tweens.add({ targets: b, angle: { from: -18, to: 18 }, duration: 3000 + i * 700, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    }
    const sk = this.add.graphics().setDepth(3), cols = [0x241046, 0x30145a, 0x1c0c38];
    [[0, 260, 50], [48, 220, 40], [90, 280, 60], [150, 200, 36], [190, 250, 50], [250, 235, 44], [296, 290, 54], [350, 215, 40], [392, 265, 48], [440, 230, 44]].forEach(([x, y, w], i) => {
      sk.fillStyle(cols[i % 3], 1).fillRect(x, y, w, 360 - y);
      for (let wy = y + 8; wy < 340; wy += 12) for (let wx = x + 5; wx < x + w - 6; wx += 9) if (Math.random() < 0.55) sk.fillStyle([0xffd98a, 0xff7ad9, 0x7ad9ff][(wx + wy) % 3], 0.6).fillRect(wx, wy, 4, 5);
    });
    sk.fillStyle(0x241046, 1).fillRect(318, 150, 8, 110).fillEllipse(322, 150, 36, 12);
    const sign = JOU.Gfx.title(this, 240, 178, 'LAS VEGAS', 40, '#ff7ad9', { stroke: '#ffffff', strokeThickness: 2 }).setDepth(10);
    const gl = this.add.image(240, 178, 'glow').setTint(0xff3bd0).setScale(5, 1.6).setAlpha(0.5).setDepth(9);
    this.tweens.add({ targets: [sign, gl], alpha: { from: 1, to: 0.45 }, duration: 90, yoyo: true, repeat: -1, repeatDelay: 700, hold: 60 });
    JOU.Gfx.txt(this, 240, 222, 'LOVE SLOTS', 16, '#7ad9ff', { fontStyle: 'bold', letterSpacing: 6 }).setDepth(10);
    const m = this.add.graphics().setDepth(4);
    m.fillStyle(0x000000, 0.4).fillRoundedRect(36, 300, 412, 420, 28).fillStyle(0x3a0a4a, 1).fillRoundedRect(30, 292, 412, 420, 28).lineStyle(5, 0xffd34d, 1).strokeRoundedRect(30, 292, 412, 420, 28);
    m.fillStyle(0x12041e, 1).fillRoundedRect(50, 318, 372, 270, 16);
    this.bulbs = [];
    for (let i = 0; i < 24; i++) {
      const t = i / 24, x = 50 + t * 372, y = 304;
      [[x, 296], [x, 706]].forEach(([bx, by], k) => this.bulbs.push(this.add.circle(bx, by, 4, 0xfff3b0).setDepth(6).setData('p', (i + k) % 2)));
    }
    this.time.addEvent({ delay: 300, loop: true, callback: () => { this.flip = !this.flip; this.bulbs.forEach(b => b.setAlpha(b.getData('p') === (this.flip ? 1 : 0) ? 1 : 0.25)); } });
  }

  makeReel(i) {
    const x = 120 + i * 120, S = this.S, CY = this.CY;
    const imgs = [0, 1, 2, 3, 4].map(() => this.add.image(x, CY, 'v_sym0').setDepth(8));
    const mk = this.make.graphics({ add: false }); mk.fillRect(x - 52, CY - S * 1.5, 104, S * 3);
    imgs.forEach(im => im.setMask(mk.createGeometryMask()));
    this.add.rectangle(x, CY, 104, S * 3, 0xffffff, 0.06).setDepth(7);
    const r = { x, imgs, pos: Math.random() * 6, speed: 3 + i * 0.35, locked: false, lamp: this.add.circle(x, CY + 130, 7, 0x552244).setDepth(9) };
    r.btn = JOU.Gfx.button(this, x, 650, 100, 52, 'STOP', () => this.stop(r), { color: 0xc0392b, size: 18 }).setDepth(20);
    const z = this.add.zone(x, CY, 104, S * 3).setDepth(15).setInteractive();
    z.on('pointerdown', () => this.stop(r));
    this.render(r);
    return r;
  }

  render(r) {
    const S = this.S, base = Math.floor(r.pos);
    r.imgs.forEach((im, s) => {
      const i = base + 2 - s, k = this.order[((i % 6) + 6) % 6];
      im.setTexture('v_sym' + k).setY(this.CY + (r.pos - i) * S);
    });
  }

  stop(r) {
    if (r.locked || this._done) return;
    JOU.Audio.sfx('click');
    const i = Math.round(r.pos), ok = this.order[((i % 6) + 6) % 6] === 0 && Math.abs(r.pos - i) <= 0.42;
    if (!ok) {
      JOU.Audio.sfx('hit'); this.cameras.main.shake(100, 0.004);
      r.imgs.forEach(im => this.tweens.add({ targets: im, x: r.x + 4, duration: 40, yoyo: true, repeat: 3, onComplete: () => im.setX(r.x) }));
      JOU.Dialogue.say(this, ['Not a heart! The reel is playing hard to get.', 'Close! Spin again, lucky charm.', 'That was a moon. Romantic, but wrong.'][Phaser.Math.Between(0, 2)], 'sys', 1800);
      return;
    }
    r.locked = true; r.pos = i; this.render(r); this.locked++;
    r.lamp.setFillStyle(0x3bff8a); r.btn.setAlpha(0.45).disableInteractive();
    JOU.Audio.sfx('ding'); JOU.Audio.note(440 + this.locked * 110, 0.3);
    JOU.Gfx.burst(this, r.x, this.CY, 0xff7c9a, 16);
    this.tweens.add({ targets: r.imgs[2], scale: 1.35, duration: 160, yoyo: true });
    this.hud.setObjective('Hearts locked ' + this.locked + '/3');
    if (this.locked === 3) {
      JOU.Dialogue.say(this, 'Three hearts in a row. The house always loses to us.', 'him', 2600);
      this.add.rectangle(240, this.CY, 380, 6, 0xff3b6b, 0.9).setDepth(30);
      this.time.delayedCall(900, () => this.finish(true, 'Vegas: JACKPOT of love!', 50 + Math.ceil(this.left) * 2));
    }
  }

  update(t, dms) {
    if (this._done || !this.timer.active) return;
    const dt = dms / 1000; this.left -= dt;
    this.reels.forEach(r => { if (!r.locked) { r.pos += r.speed * dt; this.render(r); } });
    const p = Math.max(0, this.left / 30);
    this.timer.clear().fillStyle(0x000000, 0.4).fillRoundedRect(60, 124, 360, 9, 4).fillStyle(p > 0.3 ? 0x7ad9ff : 0xff6b81, 1).fillRoundedRect(60, 124, 360 * p, 9, 4);
    this.timer.lineStyle(3, 0xff3b6b, 0.9).lineBetween(46, this.CY, 436, this.CY);
    if (this.left <= 0) this.finish(false, 'The reels cooled off!');
  }
});

/** CancunScene - relaxing beach treasure hunt: tap to dig, follow the warm/cold ring to find 5 seashells. */
JOU.register(class CancunScene extends JOU.MiniScene {
  constructor() { super('CancunScene'); }

  create() {
    const G = JOU.Gfx;
    this.begin('Cancun', 'Dig for 5 seashells! Red = hot, blue = cold', []);
    JOU.travelTextures(this);
    this.digs = 14; this.found = 0; this.shells = [];
    this.scenery();
    for (let n = 0; n < 5; n++) {
      for (let tries = 0; tries < 200; tries++) {
        const p = { x: Phaser.Math.Between(75, 405), y: Phaser.Math.Between(400, 740) };
        if (this.shells.every(s => Math.hypot(s.x - p.x, s.y - p.y) > 105)) { this.shells.push(p); break; }
      }
    }
    while (this.shells.length < 5) this.shells.push({ x: 90 + this.shells.length * 70, y: 450 + this.shells.length * 60 });
    this.prev = this.add.graphics().setDepth(40).setVisible(false);
    this.cnt = G.txt(this, 240, 128, '', 17, '#ffffff', { fontStyle: 'bold', stroke: '#1b5f7a', strokeThickness: 4 }).setDepth(900);
    this.tray = [0, 1, 2, 3, 4].map(i => this.add.circle(120 + i * 60, 820, 20, 0x1b5f7a, 0.8).setStrokeStyle(2, 0xffffff, 0.8).setDepth(900));
    this.updateCnt();
    const upd = p => { if (this.inArea(p) && !this._done) this.showPreview(p); else this.prev.setVisible(false); };
    this.input.on('pointerdown', upd); this.input.on('pointermove', p => { if (p.isDown) upd(p); });
    this.input.on('pointerup', p => { this.prev.setVisible(false); if (this.inArea(p) && !this._done) this.dig(p.x, p.y); });
    this.time.delayedCall(500, () => JOU.Dialogue.say(this, 'Cancun rule: no schedule, no shoes, only seashells and you.', 'her', 3200));
  }

  inArea(p) { return p.x > 30 && p.x < 450 && p.y > 340 && p.y < 790; }

  nearest(x, y) { let d = 1e9; this.shells.forEach(s => { d = Math.min(d, Math.hypot(s.x - x, s.y - y)); }); return d; }

  heat(d) { return d < 55 ? [0xff3b3b, 'Hot!'] : d < 100 ? [0xff9a3b, 'Warm'] : d < 170 ? [0x7ad9ff, 'Cool'] : [0x3b6ea8, 'Cold']; }

  showPreview(p) {
    const [c] = this.heat(this.nearest(p.x, p.y));
    this.prev.setVisible(true).clear().lineStyle(4, c, 0.9).strokeCircle(p.x, p.y, 26).fillStyle(c, 0.2).fillCircle(p.x, p.y, 26);
  }

  scenery() {
    const G = JOU.Gfx, W = 480;
    G.gradient(this, 0, 0, W, 260, 0x4cc9f0, 0xcff6ff).setDepth(0);
    this.add.image(380, 170, 'glow').setTint(0xfff3b0).setScale(6).setAlpha(0.8).setDepth(0);
    this.add.circle(380, 170, 34, 0xfff6c0).setDepth(1);
    for (let i = 0; i < 3; i++) { const c = this.add.image(60 + i * 170, 190 + i * 14, 't_cloud').setAlpha(0.8).setDepth(1); this.tweens.add({ targets: c, x: c.x + 70, duration: 9000 + i * 1500, yoyo: true, repeat: -1, ease: 'Sine.inOut' }); }
    G.gradient(this, 0, 250, W, 100, 0x0fb5c8, 0x58e0d0).setDepth(1);
    for (let i = 0; i < 4; i++) {
      const w = this.add.graphics().setDepth(2).setAlpha(0.5); w.lineStyle(3, 0xffffff, 0.7).beginPath();
      for (let x = -20; x <= 500; x += 8) { const y = 270 + i * 20 + Math.sin(x / 30 + i) * 4; x === -20 ? w.moveTo(x, y) : w.lineTo(x, y); }
      w.strokePath(); this.tweens.add({ targets: w, x: 20 * (i % 2 ? 1 : -1), duration: 2500 + i * 300, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    }
    for (let i = 0; i < 25; i++) {
      const s = this.add.image(Math.random() * W, 255 + Math.random() * 90, 'spark').setScale(0.5).setAlpha(0).setDepth(3);
      this.tweens.add({ targets: s, alpha: 1, scale: 0.9, duration: 500 + Math.random() * 900, yoyo: true, repeat: -1, delay: Math.random() * 2000 });
    }
    const sand = this.add.graphics().setDepth(4);
    sand.fillGradientStyle(0xf6e3b0, 0xf6e3b0, 0xe8c98a, 0xe8c98a, 1).fillRect(0, 335, W, 520);
    const foam = this.add.graphics().setDepth(5).setAlpha(0.9); foam.fillStyle(0xffffff, 0.8).beginPath().moveTo(0, 335);
    for (let x = 0; x <= 480; x += 8) foam.lineTo(x, 335 + 8 + Math.sin(x / 25) * 5);
    foam.lineTo(480, 335).closePath().fillPath();
    this.tweens.add({ targets: foam, y: 14, alpha: 0.4, duration: 2200, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    for (let i = 0; i < 40; i++) this.add.circle(Math.random() * W, 360 + Math.random() * 480, 1 + Math.random() * 1.5, 0xc9a35e, 0.5).setDepth(5);
    const um = this.add.graphics().setDepth(6).setPosition(60, 800);
    um.fillStyle(0x7a4a2a, 1).fillRect(-2, -110, 4, 110).fillStyle(0xe85d75, 1).fillTriangle(-70, -100, 70, -100, 0, -150).fillStyle(0xfff1d6, 1).fillTriangle(-23, -100, 23, -100, 0, -150);
    [[18, 600, 1], [462, 640, -1]].forEach(([x, y, d], i) => this.palm(x, y, d, i));
  }

  palm(x, y, d, i) {
    const g = this.add.graphics().setDepth(30);
    g.fillStyle(0x8a5a2a, 1).fillPoints([{ x: x - 7, y }, { x: x + 7, y }, { x: x + d * 40 + 4, y: y - 190 }, { x: x + d * 40 - 4, y: y - 190 }], true);
    for (let k = 0; k < 6; k++) g.lineStyle(2, 0x5a3a1a, 0.6).lineBetween(x - 6 + k, y - k * 30, x + 6 + k, y - k * 30 - 6);
    const c = this.add.container(x + d * 40, y - 190).setDepth(31);
    for (let k = 0; k < 7; k++) {
      const a = -Math.PI / 2 + (k - 3) * 0.55, L = 85, gl = this.add.graphics();
      gl.fillStyle(k % 2 ? 0x2f9a4a : 0x3fb55a, 1).fillPoints([{ x: 0, y: 0 }, { x: Math.cos(a - 0.25) * L * 0.5, y: Math.sin(a - 0.25) * L * 0.5 + 12 }, { x: Math.cos(a) * L, y: Math.sin(a) * L + 38 }, { x: Math.cos(a + 0.25) * L * 0.5, y: Math.sin(a + 0.25) * L * 0.5 + 12 }], true);
      c.add(gl);
    }
    c.add(this.add.circle(-5, 6, 7, 0x6a4a2a)).add(this.add.circle(6, 8, 7, 0x6a4a2a));
    this.tweens.add({ targets: c, angle: { from: -4, to: 4 }, duration: 1800 + i * 400, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  }

  updateCnt() { this.cnt.setText('Digs left ' + this.digs + '   Shells ' + this.found + '/5'); }

  dig(x, y) {
    this.digs--; JOU.Audio.sfx('dig');
    const hit = this.shells.findIndex(s => Math.hypot(s.x - x, s.y - y) < 38);
    const g = this.add.graphics().setDepth(10);
    g.fillStyle(0xb98a4a, 1).fillEllipse(x, y, 50, 26).fillStyle(0x8a6228, 1).fillEllipse(x, y + 2, 38, 18);
    JOU.Gfx.burst(this, x, y, 0xe8c98a, 10);
    if (hit >= 0) {
      const s = this.shells.splice(hit, 1)[0], slot = this.tray[this.found++];
      JOU.Audio.sfx('star'); JOU.Gfx.burst(this, s.x, s.y, 0xffb3d0, 18);
      const sh = this.add.graphics().setDepth(950).setPosition(s.x, s.y);
      sh.fillStyle(0xffb3c6, 1).fillPoints([{ x: -18, y: 10 }, { x: -20, y: -4 }, { x: -10, y: -16 }, { x: 10, y: -16 }, { x: 20, y: -4 }, { x: 18, y: 10 }], true).fillStyle(0xfff1d6, 1).fillRect(-8, 8, 16, 7);
      sh.lineStyle(2, 0xe85d75, 1); for (let k = -3; k <= 3; k++) sh.lineBetween(k * 2, 10, k * 6, -14);
      this.tweens.add({ targets: sh, y: s.y - 50, scale: 1.8, duration: 300, ease: 'Back.out', onComplete: () => this.tweens.add({ targets: sh, x: slot.x, y: slot.y, scale: 0.8, duration: 500, ease: 'Cubic.in', onComplete: () => JOU.Audio.sfx('pop') }) });
      g.lineStyle(4, 0x3bff8a, 0.9).strokeCircle(x, y, 28);
      if (this.found === 2) JOU.Dialogue.say(this, 'Two shells! If you hold one to your ear you hear me missing you.', 'him', 2800);
    } else {
      const [c, label] = this.heat(this.nearest(x, y));
      g.lineStyle(5, c, 0.95).strokeCircle(x, y, 30);
      const t = JOU.Gfx.txt(this, x, y - 44, label, 17, JOU.Gfx.hex(c), { fontStyle: 'bold', stroke: '#ffffff', strokeThickness: 4 }).setDepth(60);
      this.tweens.add({ targets: t, y: t.y - 20, alpha: 0, delay: 600, duration: 700, onComplete: () => t.destroy() });
      this.tweens.add({ targets: g, alpha: 0.7, duration: 200 });
    }
    this.updateCnt();
    if (this.found >= 5) { JOU.Dialogue.say(this, 'Five shells! Sand in my shoes, you in my heart.', 'her', 2600); this.time.delayedCall(900, () => this.finish(true, 'Cancun: Treasure found!', 50 + this.digs * 5)); }
    else if (this.digs <= 0) this.time.delayedCall(700, () => this.finish(false, 'Out of digs! ' + this.found + '/5 shells'));
  }
});

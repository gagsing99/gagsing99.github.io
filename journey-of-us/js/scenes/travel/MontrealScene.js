/** MontrealScene - find 5 hidden desserts among the Old Montreal scenery; decoys react with silly surprises. */
JOU.register(class MontrealScene extends JOU.MiniScene {
  constructor() { super('MontrealScene'); }

  static dessert(g, k) {
    if (k === 0) { // poutine
      g.fillStyle(0xd9a441, 1); for (let i = -3; i <= 3; i++) g.fillRect(i * 5 - 2, -20 + Math.abs(i) * 1.5, 4, 22);
      g.fillStyle(0x6a3a1a, 0.9).fillEllipse(0, -6, 30, 10).fillStyle(0xfff6d0, 1).fillCircle(-8, -8, 3).fillCircle(4, -10, 3).fillCircle(9, -5, 3);
      g.fillStyle(0xc0392b, 1).fillPoints([{ x: -16, y: -2 }, { x: 16, y: -2 }, { x: 12, y: 18 }, { x: -12, y: 18 }], true).fillStyle(0xffffff, 1).fillRect(-12, 6, 24, 4);
    } else if (k === 1) { // maple taffy
      g.fillStyle(0xc89a6a, 1).fillRect(-3, -4, 6, 26).fillStyle(0xe59a1f, 1).fillRoundedRect(-9, -22, 18, 8, 4).fillRoundedRect(-13, -15, 26, 9, 4).fillRoundedRect(-9, -8, 18, 8, 4).fillStyle(0xffe08a, 0.8).fillRect(-8, -21, 5, 3);
    } else if (k === 2) { // bagel
      g.fillStyle(0xd9a05b, 1).fillCircle(0, 0, 17).fillStyle(0x6a4a2a, 1).fillCircle(0, 0, 6).fillStyle(0xfff1d6, 1);
      [[-10, -8], [8, -10], [12, 4], [-4, 12], [-13, 5]].forEach(p => g.fillCircle(p[0], p[1], 1.5));
    } else if (k === 3) { // croissant
      g.fillStyle(0xd98a3b, 1).fillEllipse(0, 0, 38, 16).fillStyle(0xbf6f26, 1).fillEllipse(-10, 2, 12, 16).fillEllipse(10, 2, 12, 16).fillEllipse(0, -1, 14, 18).fillStyle(0xffd699, 0.6).fillEllipse(-2, -6, 16, 4);
    } else { // crepe
      g.fillStyle(0xf2d29b, 1).fillTriangle(-16, 12, 16, 12, 0, -16).fillStyle(0xfff1d6, 1).fillTriangle(-9, 4, 9, 4, 0, -10).fillStyle(0x6a3a1a, 1).fillRect(-6, 0, 12, 2).fillStyle(0xd22b3a, 1).fillCircle(0, -4, 4);
    }
  }

  static decoy(g, k) {
    if (k === 0) g.fillStyle(0x3b6ea8, 1).fillRoundedRect(-8, -18, 14, 22, 4).fillRoundedRect(-8, 2, 24, 12, 6).fillStyle(0xfff1d6, 1).fillRect(-8, -18, 14, 5); // sock
    else if (k === 1) g.fillStyle(0x6a3a1a, 1).fillRoundedRect(-8, -18, 14, 26, 4).fillRoundedRect(-8, 0, 28, 10, 5); // boot
    else if (k === 2) g.fillStyle(0xffe14d, 1).fillCircle(0, 0, 14).fillCircle(8, -14, 8).fillStyle(0xff8a1f, 1).fillTriangle(14, -14, 14, -10, 22, -12).fillStyle(0, 1).fillCircle(10, -16, 1.5); // duck
    else if (k === 3) g.fillStyle(0xd94a6b, 1).fillRoundedRect(-10, -12, 20, 24, 8).fillCircle(-12, -2, 6); // mitten
    else g.fillStyle(0xffd34d, 1).fillTriangle(-16, 10, 16, 10, 16, -8).fillStyle(0xe5a91e, 1).fillCircle(4, 4, 3).fillCircle(10, -2, 2); // cheese
  }

  create() {
    const G = JOU.Gfx, W = 480;
    this.begin('Montreal', 'Find 5 hidden desserts! Tap the suspicious things', []);
    JOU.travelTextures(this);
    this.found = 0; this.left = 35; this.idle = 0; this.hint = null; this.spots = [];
    this.scenery();
    const defs = [
      ['window', 100, 470, 'd', 3], ['window', 330, 470, 'x', 0], ['door', 140, 640, 'x', 1], ['door', 400, 640, 'd', 2], ['barrel', 60, 760, 'x', 2],
      ['barrel', 230, 770, 'd', 4], ['crate', 360, 775, 'x', 3], ['crate', 160, 780, 'd', 0], ['lamp', 275, 715, 'x', 4], ['lamp', 440, 740, 'd', 1]
    ];
    this.spots = defs.map(d => this.makeSpot(d));
    this.tray = [0, 1, 2, 3, 4].map(i => this.add.circle(120 + i * 60, 818, 20, 0x1b1030, 0.85).setStrokeStyle(2, 0xf6c35b, 0.7).setDepth(900));
    this.timer = this.add.graphics().setDepth(900);
    this.time.delayedCall(500, () => JOU.Dialogue.say(this, 'Rule one of Old Montreal: dessert is never where you left it.', 'her', 3200));
  }

  scenery() {
    const G = JOU.Gfx, W = 480;
    G.gradient(this, 0, 0, W, 360, 0x2a2060, 0xff9a60).setDepth(0);
    G.stars(this, 25, W, 160, 1);
    const b = this.add.graphics().setDepth(2); b.fillStyle(0x3a2a4a, 1);
    b.fillRect(190, 220, 100, 130).fillRect(172, 170, 38, 180).fillRect(270, 170, 38, 180).fillTriangle(172, 170, 191, 130, 210, 170).fillTriangle(270, 170, 289, 130, 308, 170);
    b.fillStyle(0xffd98a, 0.6).fillRoundedRect(232, 250, 16, 36, 8).fillRoundedRect(178, 200, 10, 24, 5).fillRoundedRect(292, 200, 10, 24, 5).fillCircle(240, 232, 11);
    const st = this.add.graphics().setDepth(3), cols = [0x8a7a78, 0x9a8a82, 0x7a6e72, 0x8e7e7a];
    for (let i = 0; i < 4; i++) {
      const x = i * 120, top = 340 + (i % 2) * 14;
      st.fillStyle(cols[i], 1).fillRect(x, top, 120, 320 - (i % 2) * 14).fillStyle(0x4a3a4a, 1).fillTriangle(x, top, x + 120, top, x + 60, top - 30).fillStyle(0x000000, 0.12).fillRect(x + 110, top, 10, 320);
      for (let y = top + 10; y < 640; y += 18) st.lineStyle(1, 0x000000, 0.12).lineBetween(x, y, x + 120, y);
      for (let wx = x + 14; wx < x + 100; wx += 36) for (let wy = top + 30; wy < 420; wy += 56) st.fillStyle(0xffd98a, 0.45 + Math.random() * 0.4).fillRoundedRect(wx, wy, 18, 28, 4);
    }
    const gr = this.add.graphics().setDepth(4);
    gr.fillGradientStyle(0x5a4a52, 0x5a4a52, 0x3a2f3a, 0x3a2f3a, 1).fillRect(0, 660, W, 194);
    for (let y = 668, r = 0; y < 854; y += 18, r++) for (let x = (r % 2) * 14 - 14; x < W; x += 28) gr.fillStyle(0x000000, 0.18).fillEllipse(x + 14, y + 8, 24, 13).fillStyle(0xffffff, 0.07).fillEllipse(x + 13, y + 6, 20, 9);
    for (let s = 0; s < 3; s++) {
      const y0 = 370 + s * 22, bulbs = this.add.graphics().setDepth(10);
      bulbs.lineStyle(2, 0x222222, 1).beginPath().moveTo(0, y0);
      for (let x = 0; x <= 480; x += 8) bulbs.lineTo(x, y0 + Math.sin(x / 480 * Math.PI) * 22);
      bulbs.strokePath();
      for (let x = 20; x < 480; x += 36) {
        const y = y0 + Math.sin(x / 480 * Math.PI) * 22 + 5;
        const gl = this.add.image(x, y, 'glow').setTint(0xffd98a).setScale(0.45).setAlpha(0.7).setDepth(11);
        this.add.circle(x, y, 3, 0xfff3b0).setDepth(12);
        this.tweens.add({ targets: gl, alpha: 0.25, duration: 500 + Math.random() * 900, yoyo: true, repeat: -1, delay: Math.random() * 800 });
      }
    }
  }

  makeSpot([type, x, y, kind, k]) {
    const c = this.add.container(x, y).setDepth(20 + y / 100);
    const d = this.add.graphics(); const isD = kind === 'd';
    const holder = this.add.container(0, 0, [d]);
    (isD ? MontrealScene.dessert : MontrealScene.decoy)(d, k);
    holder.setScale(isD ? 0.62 : 0.7);
    const g = this.add.graphics();
    let h = 60, off = { x: 14, y: -40 };
    if (type === 'barrel') { g.fillStyle(0x7a4a2a, 1).fillEllipse(0, -25, 46, 54).fillStyle(0x4a2a1a, 1).fillRect(-23, -40, 46, 4).fillRect(-23, -16, 46, 4).fillStyle(0x3a2a1a, 1).fillEllipse(0, -50, 38, 10); off = { x: 8, y: -48 }; }
    else if (type === 'crate') { g.fillStyle(0xa8743a, 1).fillRect(-28, -48, 56, 48).lineStyle(3, 0x6a4a22, 1).strokeRect(-28, -48, 56, 48).lineBetween(-28, -48, 28, 0).lineBetween(28, -48, -28, 0); off = { x: 10, y: -52 }; }
    else if (type === 'door') { g.fillStyle(0x4a3a3a, 1).fillRoundedRect(-34, -112, 68, 112, { tl: 34, tr: 34, bl: 0, br: 0 }).fillStyle(0x6a2a2a, 1).fillRoundedRect(-27, -104, 54, 104, { tl: 27, tr: 27, bl: 0, br: 0 }).fillStyle(0x5a1e1e, 1).fillRect(-1, -104, 2, 104).fillStyle(0xffd98a, 1).fillCircle(14, -48, 4); h = 110; off = { x: 14, y: -26 }; }
    else if (type === 'window') { g.fillStyle(0x4a3a3a, 1).fillRoundedRect(-30, -90, 60, 80, 6).fillStyle(0xffd98a, 0.8).fillRoundedRect(-24, -84, 48, 68, 3).fillStyle(0x4a3a3a, 1).fillRect(-1, -84, 2, 68).fillStyle(0x7a4a2a, 1).fillRect(-34, -14, 68, 16);
      [-24, -12, 0, 12, 24].forEach((fx, i) => g.fillStyle([0xe85d75, 0xffd34d, 0xff9ab0, 0xb36bff, 0xe85d75][i], 1).fillCircle(fx, -16, 6).fillStyle(0x3b7a48, 1).fillRect(fx - 1, -12, 2, 8)); h = 90; off = { x: -2, y: -14 }; }
    else { g.fillStyle(0x15091c, 1).fillRect(-3, -150, 6, 150).fillRoundedRect(-9, -2, 18, 6, 3).fillRect(-3, -156, 24, 4).fillStyle(0xffd98a, 0.9).fillRoundedRect(-8, -172, 16, 20, 4).fillStyle(0x15091c, 1).fillTriangle(-11, -172, 11, -172, 0, -182); h = 150; off = { x: 14, y: -128 };
      this.add.image(x, y - 162, 'glow').setTint(0xffd98a).setScale(0.9).setAlpha(0.5).setDepth(15); }
    holder.setPosition(off.x, off.y);
    if (type === 'door' || type === 'lamp') c.add([g, holder]); else c.add([holder, g]);
    const z = this.add.zone(x, y - h / 2, 76, Math.max(70, h)).setDepth(500).setInteractive();
    const sp = { c, holder, isD, k, x, y: y - h / 2, done: false, off };
    z.on('pointerdown', () => this.tap(sp));
    return sp;
  }

  tap(sp) {
    if (this._done) return;
    if (sp.done) { this.tweens.add({ targets: sp.c, angle: { from: -3, to: 3 }, duration: 60, yoyo: true, repeat: 2, onComplete: () => sp.c.setAngle(0) }); return; }
    sp.done = true; this.idle = 0; this.clearHint();
    const G = JOU.Gfx;
    this.tweens.add({ targets: sp.c, angle: { from: -4, to: 4 }, duration: 60, yoyo: true, repeat: 2, onComplete: () => sp.c.setAngle(0) });
    if (sp.isD) {
      const slot = this.tray[this.found++];
      JOU.Audio.sfx('star'); G.burst(this, sp.x, sp.y - 20, 0xffd98a, 16);
      const ic = this.add.graphics().setDepth(950).setPosition(sp.x, sp.y - 20); MontrealScene.dessert(ic, sp.k); ic.setScale(1.5);
      this.holder_hide(sp);
      this.tweens.add({ targets: ic, y: sp.y - 70, duration: 300, ease: 'Back.out', onComplete: () => this.tweens.add({ targets: ic, x: slot.x, y: slot.y, scale: 0.75, duration: 500, ease: 'Cubic.in', onComplete: () => JOU.Audio.sfx('pop') }) });
      this.hud.setObjective('Desserts found ' + this.found + '/5');
      if (this.found === 5) { JOU.Dialogue.say(this, 'All five! Dessert detective of the year. I am so proud.', 'him', 2800); this.time.delayedCall(800, () => this.finish(true, 'Montreal: Delicieux!', 60 + Math.ceil(this.left) * 2)); }
      else if (this.found === 2) JOU.Dialogue.say(this, 'Poutine, taffy, bagels. My cardiologist is typing a message.', 'her', 2600);
    } else {
      JOU.Audio.sfx('funny');
      const ic = this.add.graphics().setDepth(950).setPosition(sp.x, sp.y - 30); MontrealScene.decoy(ic, sp.k);
      this.tweens.add({ targets: ic, y: sp.y - 90, alpha: 0, duration: 1100, delay: 300 });
      const msg = ['Just a lonely sock.', 'A boot. Romantic, no.', 'A rubber duck. He is judging you.', 'One mitten. Where is its soulmate?', 'Cheese. Not dessert. Almost poutine.'][sp.k];
      JOU.Dialogue.say(this, msg, 'sys', 1800);
    }
  }

  holder_hide(sp) { sp.holder.setVisible(false); }

  clearHint() { if (this.hint) { this.hint.forEach(h => h.destroy()); this.hint = null; } }

  update(t, dms) {
    if (this._done || !this.timer || !this.timer.active) return;
    const dt = dms / 1000; this.left -= dt; this.idle += dt;
    const p = Math.max(0, this.left / 35);
    this.timer.clear().fillStyle(0x000000, 0.4).fillRoundedRect(60, 124, 360, 9, 4).fillStyle(p > 0.3 ? 0xffd98a : 0xff6b81, 1).fillRoundedRect(60, 124, 360 * p, 9, 4);
    if (this.idle > 12 && !this.hint) {
      const sp = this.spots.find(s => s.isD && !s.done);
      if (sp) {
        const gl = this.add.image(sp.x + sp.off.x, sp.y + sp.off.y / 2, 'glow').setTint(0xffffff).setScale(1.1).setDepth(800);
        const sk = this.add.image(sp.x + sp.off.x, sp.y + sp.off.y / 2, 'spark').setDepth(801).setScale(1.5);
        this.tweens.add({ targets: [gl, sk], alpha: 0.2, duration: 450, yoyo: true, repeat: -1 });
        this.hint = [gl, sk];
        JOU.Dialogue.say(this, 'Psst... something is sparkling. Just saying.', 'him', 2200);
      }
    }
    if (this.left <= 0) this.finish(false, 'Time is up! ' + this.found + '/5 found');
  }
});

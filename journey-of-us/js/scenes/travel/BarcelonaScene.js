/** BarcelonaScene - gather loose mosaic tiles, then solve a memory-match of Gaudi-style patterns. */
JOU.register(class BarcelonaScene extends JOU.MiniScene {
  constructor() { super('BarcelonaScene'); }

  static pattern(g, idx, s) {
    const P = [[0xe85d75, 0xffd34d, 0x2fb5a8], [0x3b6ea8, 0xfff1d6, 0xff9a76], [0x7fae7a, 0xd94a6b, 0xfff1d6], [0x7b2d8e, 0x2fb5a8, 0xffd34d]][idx], h = s / 2;
    g.fillStyle(P[0], 1).fillRoundedRect(-h, -h, s, s, 8);
    if (idx === 0) { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.fillStyle(P[1], 1).fillCircle(Math.cos(a) * h * 0.55, Math.sin(a) * h * 0.55, h * 0.22); } g.fillStyle(P[2], 1).fillCircle(0, 0, h * 0.3); }
    if (idx === 1) { const q = s / 4; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) g.fillStyle(P[1], 1).fillRect(-h + i * q, -h + j * q, q, q); g.fillStyle(P[2], 1).fillTriangle(0, -h * 0.6, h * 0.6, 0, 0, h * 0.6).fillTriangle(0, -h * 0.6, -h * 0.6, 0, 0, h * 0.6); }
    if (idx === 2) { g.fillStyle(P[1], 1).fillTriangle(-h, -h, 0, -h, -h, 0).fillTriangle(h, -h, h, 0, 0, -h).fillTriangle(h, h, 0, h, h, 0).fillTriangle(-h, h, -h, 0, 0, h); g.fillStyle(P[2], 1).fillCircle(0, 0, h * 0.35); g.fillStyle(P[0], 1).fillCircle(0, 0, h * 0.17); }
    if (idx === 3) { for (let r = 4; r > 0; r--) { g.fillStyle(r % 2 ? P[1] : P[2], 1).fillCircle(0, 0, h * r / 4.4); } g.lineStyle(3, P[0], 1).beginPath().arc(0, 0, h * 0.5, 0, 4.5).strokePath(); }
    g.lineStyle(2, 0xffffff, 0.55).strokeRoundedRect(-h, -h, s, s, 8);
  }

  create() {
    const G = JOU.Gfx, W = 480;
    this.begin('Barcelona', 'Tap the 4 loose mosaic tiles', []);
    JOU.travelTextures(this);
    this.got = 0; this.mist = 0; this.first = null; this.lock = true; this.matched = 0;
    this.scenery();
    const spots = [[70, 520], [410, 470], [140, 730], [390, 745]];
    this.tiles = spots.map(([x, y], i) => {
      const c = this.add.container(x, y).setDepth(60);
      const g = this.add.graphics().setRotation(0.4 - i * 0.2); BarcelonaScene.pattern(g, i, 44);
      const gl = this.add.image(0, 0, 'glow').setTint(0xfff3b0).setScale(0.9).setAlpha(0.6);
      c.add([gl, g]).setSize(70, 70).setInteractive({ useHandCursor: true });
      this.tweens.add({ targets: c, y: y - 6, duration: 900 + i * 120, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      c.on('pointerdown', () => this.grab(c, i));
      return c;
    });
    this.time.delayedCall(500, () => JOU.Dialogue.say(this, 'Gaudi never used a straight line. Neither did our honeymoon plans.', 'her', 3500));
  }

  scenery() {
    const G = JOU.Gfx, W = 480;
    G.gradient(this, 0, 0, W, 620, 0x4cc9e8, 0xffe6b0).setDepth(0);
    this.add.image(90, 200, 'glow').setTint(0xfff3b0).setScale(5).setAlpha(0.7).setDepth(0);
    for (let i = 0; i < 4; i++) {
      const c = this.add.image(40 + i * 130, 160 + (i % 2) * 90, 't_cloud').setAlpha(0.7).setScale(0.8).setDepth(1);
      this.tweens.add({ targets: c, x: c.x + 60, duration: 9000 + i * 1500, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    }
    const g = this.add.graphics().setDepth(2);
    const cols = [0xe85d75, 0xffb347, 0x2fb5a8, 0x7fae7a, 0xfff1d6, 0x6a5acd];
    [[70, 560, 70, 360], [180, 560, 56, 300], [300, 560, 64, 420], [410, 560, 58, 330]].forEach(([x, y, w, h], t) => {
      const tp = y - h;
      g.fillStyle(0xd9b98a, 1).fillPoints([{ x: x - w / 2, y }, { x: x - w / 2 + 8, y: tp + 60 }, { x, y: tp - 20 }, { x: x + w / 2 - 8, y: tp + 60 }, { x: x + w / 2, y }], true);
      g.fillStyle(0xb88f5f, 0.45).fillPoints([{ x, y }, { x, y: tp - 20 }, { x: x + w / 2 - 8, y: tp + 60 }, { x: x + w / 2, y }], true);
      for (let k = 0; k < 40; k++) g.fillStyle(cols[(k + t) % 6], 0.85).fillRect(x - w / 2 + 8 + Math.random() * (w - 20), tp + 30 + Math.random() * (h - 60), 7, 7);
      for (let k = 0; k < 3; k++) g.fillStyle(0x7a5a38, 1).fillRoundedRect(x - 6 + (k - 1) * 14, tp - 5 + (k % 2) * 6, 10, 38, 4);
      g.fillStyle(cols[t], 1).fillCircle(x, tp - 26, 11).fillStyle(0xffffff, 0.5).fillCircle(x - 3, tp - 29, 3);
      g.lineStyle(3, 0x7a5a38, 1).lineBetween(x, tp - 37, x, tp - 56).lineBetween(x - 8, tp - 48, x + 8, tp - 48);
    });
    for (let i = 0; i < 20; i++) {
      const s = this.add.image(40 + Math.random() * 400, 230 + Math.random() * 300, 'spark').setDepth(3).setAlpha(0).setTint(0xffffff);
      this.tweens.add({ targets: s, alpha: 1, scale: 1.4, duration: 300, yoyo: true, repeat: -1, repeatDelay: 800 + Math.random() * 2500, delay: Math.random() * 3000 });
    }
    const f = this.add.graphics().setDepth(4);
    f.fillStyle(0x4f9a5b, 1).fillEllipse(240, 640, 700, 160).fillStyle(0x3b7a48, 1).fillRect(0, 700, W, 160);
    f.fillStyle(0xe8d8b0, 1).beginPath().moveTo(0, 640);
    for (let x = 0; x <= W; x += 10) f.lineTo(x, 640 + Math.sin(x / 45) * 22);
    f.lineTo(W, 720).lineTo(0, 720).closePath().fillPath();
    for (let x = 0; x < W; x += 26) for (let k = 0; k < 3; k++) f.fillStyle(cols[(x / 26 + k) % 6 | 0], 1).fillRect(x + 2, 655 + Math.sin(x / 45) * 22 + k * 15, 22, 11);
  }

  grab(c, i) {
    if (c.taken) return; c.taken = true; this.got++;
    JOU.Audio.sfx('pop'); JOU.Gfx.burst(this, c.x, c.y, 0xfff3b0, 12);
    this.tweens.add({ targets: c, x: 240, y: 800, scale: 0.3, alpha: 0, duration: 500, ease: 'Cubic.in', onComplete: () => c.destroy() });
    this.hud.setObjective(this.got < 4 ? 'Tap the loose tiles (' + this.got + '/4)' : 'Match the mosaic pairs!');
    if (this.got === 4) this.time.delayedCall(700, () => this.startMatch());
    else if (this.got === 2) JOU.Dialogue.say(this, 'Half the tiles! Halfway to my favourite architecture selfie.', 'him', 2600);
  }

  startMatch() {
    const G = JOU.Gfx;
    JOU.Dialogue.say(this, 'Tiles collected. Now match the pairs. No pressure, only love.', 'him', 3000);
    this.add.rectangle(240, 430, 440, 340, 0x1b1030, 0.55).setDepth(70).setStrokeStyle(2, 0xf6c35b, 0.6);
    this.mistTxt = G.txt(this, 240, 640, 'Wrong flips: 0 / 8', 17, '#fff1d6', { fontStyle: 'bold', stroke: '#2a1538', strokeThickness: 4 }).setDepth(80);
    const ids = Phaser.Utils.Array.Shuffle([0, 0, 1, 1, 2, 2, 3, 3]);
    this.cards = ids.map((id, n) => {
      const x = 76 + (n % 4) * 109, y = 350 + Math.floor(n / 4) * 150;
      const c = this.add.container(x, y).setDepth(90);
      const back = this.add.graphics();
      back.fillStyle(0x8c5a2a, 1).fillRoundedRect(-45, -60, 90, 120, 12).fillStyle(0xd9b98a, 1).fillRoundedRect(-39, -54, 78, 108, 9).lineStyle(2, 0xf6c35b, 1).strokeRoundedRect(-45, -60, 90, 120, 12);
      back.fillStyle(0xe85d75, 0.8).fillCircle(0, 0, 16).fillStyle(0xfff1d6, 1).fillCircle(0, 0, 8);
      const face = this.add.graphics().setVisible(false); BarcelonaScene.pattern(face, id, 76);
      c.add([back, face]).setSize(90, 120).setInteractive({ useHandCursor: true });
      c.id = id; c.back = back; c.face = face; c.up = false;
      c.on('pointerdown', () => this.flip(c));
      c.setScale(0); this.tweens.add({ targets: c, scale: 1, delay: n * 70, duration: 260, ease: 'Back.out' });
      return c;
    });
    this.time.delayedCall(800, () => { this.lock = false; });
  }

  flip(c, back) {
    if (back === undefined) { if (this.lock || c.up || this._done) return; }
    JOU.Audio.sfx('click');
    const toUp = back === undefined;
    this.tweens.add({ targets: c, scaleX: 0, duration: 110, onComplete: () => { c.up = toUp; c.face.setVisible(toUp); c.back.setVisible(!toUp); this.tweens.add({ targets: c, scaleX: 1, duration: 110 }); } });
    if (!toUp) return;
    if (!this.first) { this.first = c; return; }
    const a = this.first; this.first = null; this.lock = true;
    this.time.delayedCall(450, () => {
      if (a.id === c.id) {
        JOU.Audio.sfx('star'); JOU.Gfx.burst(this, a.x, a.y, 0xffd98a, 10); JOU.Gfx.burst(this, c.x, c.y, 0xffd98a, 10);
        [a, c].forEach(k => { this.tweens.add({ targets: k, scale: 1.12, duration: 160, yoyo: true }); k.disableInteractive(); });
        if (++this.matched === 4) { JOU.Dialogue.say(this, 'A perfect match. Just like us. Obviously.', 'her', 2600); this.time.delayedCall(900, () => this.finish(true, 'Barcelona: Olé!', 100 - this.mist * 5)); }
        else this.lock = false;
      } else {
        this.mist++; JOU.Audio.sfx('hit'); this.mistTxt.setText('Wrong flips: ' + this.mist + ' / 8');
        this.cameras.main.shake(90, 0.003);
        this.time.delayedCall(350, () => {
          this.flip(a, true); this.flip(c, true);
          if (this.mist >= 8) this.finish(false, 'Out of flips!'); else this.time.delayedCall(250, () => { this.lock = false; });
        });
      }
    });
  }
});

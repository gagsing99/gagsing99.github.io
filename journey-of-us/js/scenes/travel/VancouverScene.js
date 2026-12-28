/** VancouverScene - scenic auto-runner: tap / Space / Up to jump; collect souvenirs; stumbles never end the run. */
JOU.register(class VancouverScene extends JOU.MiniScene {
  constructor() { super('VancouverScene'); }

  create() {
    this.begin('Vancouver', 'Run to the finish! Tap to jump. Souvenirs 0/6', []);
    JOU.travelTextures(this);
    this.GY = 660; this.FIN = 5400; this.scroll = 0; this.px = 110; this.py = 0; this.vy = 0; this.slow = 0; this.inv = 0;
    this.got = 0; this.started = false; this.ended = false; this.layers = []; this.fin = null;
    this.scenery();
    const rows = [[700, 'log'], [1100, 'rock'], [1450, 'puddle'], [1850, 'log'], [2250, 'rock'], [2600, 'puddle'], [3000, 'log'], [3350, 'rock'], [3750, 'log'], [4100, 'puddle'], [4500, 'rock'], [4850, 'log']];
    this.obs = rows.map(([x, k]) => this.makeObs(x, k));
    this.souv = [[900, -60, 0], [1100, -135, 1], [1650, -60, 2], [2430, -120, 3], [3200, -60, 0], [4300, -120, 1]].map(([x, h, k]) => this.makeSouv(x, h, k));
    this.player = this.add.sprite(this.px, this.GY, 'girl_0').setOrigin(0.5, 1).setScale(1.3).setDepth(100);
    this.bar = this.add.graphics().setDepth(900);
    const jump = () => { if (this.started && !this.ended && this.py === 0) { this.vy = -820; JOU.Audio.sfx('jump'); } };
    this.input.on('pointerdown', p => { if (p.y > 100) jump(); });
    if (this.input.keyboard) ['SPACE', 'UP', 'W'].forEach(k => this.input.keyboard.on('keydown-' + k, jump));
    this.time.delayedCall(400, () => JOU.Dialogue.say(this, 'Run, darling, run! The mountains are judging our cardio.', 'him', 2600));
    this.time.delayedCall(1800, () => { this.started = true; });
  }

  layer(f, depth, fn) {
    const g = this.add.graphics().setDepth(depth); fn(g, 0); fn(g, 480);
    this.layers.push({ g, f }); return g;
  }

  scenery() {
    const G = JOU.Gfx, W = 480, GY = this.GY;
    G.gradient(this, 0, 0, W, 520, 0x3a2a7a, 0xff9a76).setDepth(0);
    G.stars(this, 20, W, 200, 1);
    this.add.image(300, 400, 'glow').setTint(0xffc77a).setScale(6).setAlpha(0.6).setDepth(1);
    this.add.circle(300, 410, 46, 0xffe0a8).setDepth(1);
    const sea = this.add.graphics().setDepth(2);
    sea.fillGradientStyle(0xff9a76, 0xff9a76, 0x2a4a8a, 0x2a4a8a, 1).fillRect(0, 470, W, 200);
    for (let i = 0; i < 26; i++) {
      const s = this.add.image(Math.random() * W, 480 + Math.random() * 150, 'spark').setScale(0.4).setAlpha(0).setDepth(3).setTint(0xffe0a8);
      this.tweens.add({ targets: s, alpha: 0.9, duration: 600 + Math.random() * 900, yoyo: true, repeat: -1, delay: Math.random() * 2000 });
    }
    const my = x => 330 - 90 * Math.abs(Math.sin(x * Math.PI / 480 * 1.5 + 0.4)) - 25 * Math.sin(x / 17);
    this.layer(0.05, 2, (g, o) => {
      g.fillStyle(0x6a4a9a, 1).beginPath().moveTo(o, 520);
      for (let x = 0; x <= 480; x += 8) g.lineTo(o + x, my(x));
      g.lineTo(o + 480, 520).closePath().fillPath();
      g.fillStyle(0xfff1f6, 0.85);
      for (let x = 8; x < 480; x += 8) if (my(x) < my(x - 8) && my(x) < my(x + 8) && my(x) < 270) g.fillTriangle(o + x - 20, my(x) + 30, o + x, my(x), o + x + 20, my(x) + 30);
    });
    this.layer(0.15, 3, (g, o) => {
      [60, 110, 80, 140, 70, 120, 90, 150, 65, 100].forEach((h, i) => {
        const x = o + i * 48, top = 560 - h;
        g.fillStyle(0x2d2a5a, 1).fillRect(x, top, 38, h);
        for (let wy = top + 8; wy < 556; wy += 14) for (let wx = x + 6; wx < x + 32; wx += 11) if ((wx + wy + i) % 3) g.fillStyle(0xffd98a, 0.7).fillRect(wx, wy, 5, 7);
      });
    });
    this.layer(0.45, 4, (g, o) => {
      g.fillStyle(0x16352f, 1).fillRect(o, 600, 480, 80);
      for (let i = 0; i < 12; i++) { const x = o + 10 + i * 40, h = 70 + (i * 37 % 50); g.fillStyle(i % 2 ? 0x1d4a3a : 0x16352f, 1).fillTriangle(x - 18, 640, x, 640 - h, x + 18, 640).fillTriangle(x - 14, 640 - h * 0.45, x, 640 - h - 12, x + 14, 640 - h * 0.45); }
    });
    const gr = this.add.graphics().setDepth(5);
    gr.fillGradientStyle(0x6a5a6e, 0x6a5a6e, 0x3a2f48, 0x3a2f48, 1).fillRect(0, GY, W, 854 - GY);
    gr.fillStyle(0xffe0a8, 0.5).fillRect(0, GY, W, 4);
    this.layer(1, 6, (g, o) => {
      for (let x = 0; x < 480; x += 80) g.fillStyle(0xfff1d6, 0.25).fillRect(o + x + 10, GY + 70, 40, 5);
      [100, 340].forEach(x => { g.fillStyle(0x15091c, 1).fillRect(o + x - 2, GY - 120, 4, 120).fillRect(o + x - 2, GY - 124, 18, 4); g.fillStyle(0xffd98a, 0.4).fillCircle(o + x + 16, GY - 112, 12); g.fillStyle(0xfff3b0, 1).fillCircle(o + x + 16, GY - 116, 5); });
    });
  }

  makeObs(wx, kind) {
    const g = this.add.graphics().setDepth(50), o = { wx, kind, g, hw: 28, h: 34 };
    if (kind === 'log') g.fillStyle(0x7a4a2a, 1).fillRoundedRect(-30, -34, 60, 34, 12).fillStyle(0xc89a6a, 1).fillEllipse(-26, -17, 14, 28).lineStyle(2, 0x7a4a2a, 1).strokeEllipse(-26, -17, 8, 18);
    else if (kind === 'rock') { g.fillStyle(0x7d8392, 1).fillPoints([{ x: -30, y: 0 }, { x: -22, y: -26 }, { x: -2, y: -38 }, { x: 22, y: -24 }, { x: 30, y: 0 }], true); g.fillStyle(0xffffff, 0.2).fillTriangle(-22, -26, -2, -38, -4, -10); o.h = 38; }
    else { g.fillStyle(0x6ab7e8, 0.9).fillEllipse(0, -2, 90, 14).fillStyle(0xffffff, 0.5).fillEllipse(-10, -4, 30, 4); o.hw = 40; o.h = 8; }
    return o;
  }

  makeSouv(wx, h, kind) {
    const c = this.add.container(wx, this.GY + h).setDepth(60), g = this.add.graphics();
    c.add([this.add.image(0, 0, 'glow').setTint(0xffe27a).setScale(0.8).setAlpha(0.6), g]);
    if (kind === 0) g.fillStyle(0xd22b3a, 1).fillPoints([{ x: 0, y: -14 }, { x: 4, y: -6 }, { x: 12, y: -9 }, { x: 8, y: 0 }, { x: 13, y: 3 }, { x: 2, y: 6 }, { x: 0, y: 14 }, { x: -2, y: 6 }, { x: -13, y: 3 }, { x: -8, y: 0 }, { x: -12, y: -9 }, { x: -4, y: -6 }], true);
    else if (kind === 1) g.fillStyle(0xf6c35b, 1).fillCircle(0, -4, 11).fillTriangle(-8, 4, 8, 4, 0, 16).fillStyle(0x3a1c4a, 1).fillCircle(0, -4, 4);
    else if (kind === 2) g.fillStyle(0xfff1d6, 1).fillRoundedRect(-10, -10, 20, 20, 4).fillStyle(0x3b6ea8, 1).fillTriangle(-8, 8, 0, -6, 8, 8).fillStyle(0xffffff, 1).fillTriangle(-2, -2, 0, -6, 2, -2);
    else g.fillStyle(0x8c1d40, 1).fillRoundedRect(-9, -8, 18, 18, 4).lineStyle(3, 0x8c1d40, 1).strokeCircle(11, 1, 5).fillStyle(0xffffff, 0.5).fillRect(-5, -4, 3, 10);
    this.tweens.add({ targets: c, scale: 1.15, duration: 600, yoyo: true, repeat: -1 });
    return { c, wx, h, got: false };
  }

  update(t, dtms) {
    if (!this.started || this.ended) return;
    const dt = Math.min(dtms, 50) / 1000, GY = this.GY;
    this.slow = Math.max(0, this.slow - dt); this.inv = Math.max(0, this.inv - dt);
    this.scroll += 235 * (this.slow > 0 ? 0.45 : 1) * dt;
    this.layers.forEach(l => { l.g.x = -((this.scroll * l.f) % 480); });
    this.vy += 2100 * dt; this.py = Math.min(0, this.py + this.vy * dt);
    if (this.py === 0) this.vy = 0;
    const p = this.player;
    p.y = GY + this.py; p.setAlpha(this.inv > 0 ? 0.55 + Math.sin(t / 40) * 0.3 : 1);
    if (this.py < 0) { p.anims.stop(); p.setTexture('girl_1'); p.angle = -6; } else { p.anims.play('girl_walk', true); p.angle = this.slow > 0 ? 8 : 0; }
    const wxp = this.scroll + this.px;
    this.obs.forEach(o => {
      o.g.setPosition(o.wx - this.scroll, GY);
      if (this.inv <= 0 && Math.abs(o.wx - wxp) < o.hw + 8 && -this.py < o.h - 2) this.hit();
    });
    this.souv.forEach(s => {
      s.c.x = s.wx - this.scroll;
      if (!s.got && Math.hypot(s.wx - wxp, GY + s.h - (p.y - 42)) < 40) {
        s.got = true; this.got++; JOU.Audio.sfx('coin'); JOU.Gfx.burst(this, s.c.x, s.c.y, 0xffe27a, 12);
        this.tweens.add({ targets: s.c, y: s.c.y - 60, alpha: 0, duration: 350 });
        this.hud.setObjective('Run! Tap to jump. Souvenirs ' + this.got + '/6');
        if (this.got === 3) JOU.Dialogue.say(this, 'Maple leaf, pin, mug... we are basically a gift shop.', 'her', 2400);
      }
    });
    const prog = Math.min(1, wxp / this.FIN);
    this.bar.clear().fillStyle(0x000000, 0.4).fillRoundedRect(60, 118, 360, 8, 4).fillStyle(0xffd98a, 1).fillRoundedRect(60, 118, 360 * prog, 8, 4).fillStyle(0xff7c9a, 1).fillCircle(60 + 360 * prog, 122, 8);
    if (wxp > this.FIN - 500) this.drawFinish();
    if (wxp >= this.FIN) this.end();
  }

  drawFinish() {
    if (!this.fin) this.fin = this.add.graphics().setDepth(55);
    const x = this.FIN - this.scroll;
    this.fin.clear().fillStyle(0xffffff, 1).fillRect(x - 3, this.GY - 150, 6, 150);
    this.fin.fillStyle(0xe85d75, 1).fillRect(x - 70, this.GY - 150, 140, 8).fillStyle(0xfff1d6, 1).fillRect(x - 70, this.GY - 142, 140, 4);
  }

  hit() {
    this.slow = 0.8; this.inv = 1.5; JOU.Audio.sfx('hit'); this.cameras.main.shake(140, 0.005);
    JOU.Dialogue.say(this, JOU.Dialogue.line('hit'), 'sys', 1800);
  }

  end() {
    this.ended = true; this.player.anims.stop(); this.player.setTexture('girl_0').setAngle(0);
    if (this.got >= 4) { JOU.Dialogue.say(this, 'Finish line! You run like someone is holding a cinnamon bun.', 'him', 2600); this.finish(true, 'Vancouver: Souvenirs secured!', 40 + this.got * 10); }
    else this.finish(false, 'Only ' + this.got + ' souvenirs. Need 4!');
  }
});

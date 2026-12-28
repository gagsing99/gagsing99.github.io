/** ParisScene - walk the street for hidden hearts (dodging pigeons & bikes), then repeat a lamp melody. */
JOU.register(class ParisScene extends JOU.MiniScene {
  constructor() { super('ParisScene'); }

  create() {
    const G = JOU.Gfx, W = 480;
    this.begin('Paris', 'Find 5 hidden hearts! Dodge pigeons and bikes', []);
    this.phase = 'A'; this.found = 0; this.stun = 0; this.invuln = 0; this.elapsed = 0; this.hearts = []; this.foes = [];
    this.scenery();
    this.timeTxt = G.txt(this, 440, 126, '0s', 15, '#ffd98a', { fontStyle: 'bold' }).setOrigin(1, 0.5).setDepth(900);
    this.player = this.add.sprite(240, 740, 'girl_0').setOrigin(0.5, 1);
    this.controls = new JOU.TouchControls(this, { minY: 110 });
    [[60, 520], [425, 540], [120, 705], [352, 770], [250, 640]].forEach(([x, y]) => {
      const glow = this.add.image(x, y, 'glow').setTint(0xff7c9a).setScale(0.8).setAlpha(0.1).setDepth(50);
      const s = this.add.image(x, y, 'heart').setScale(0.55).setAlpha(0.3).setDepth(51);
      this.tweens.add({ targets: [s, glow], y: y - 5, duration: 800, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      this.hearts.push({ x, y, s, glow });
    });
    for (let i = 0; i < 3; i++) this.foes.push(this.makePigeon(60 + i * 180, 480 + i * 90));
    this.foes.push(this.makeBike());
    this.time.delayedCall(500, () => JOU.Dialogue.say(this, 'Paris! The pigeons clearly did not get the memo that I am the main character.', 'her', 3600));
  }

  scenery() {
    const G = JOU.Gfx, W = 480;
    G.gradient(this, 0, 0, W, 520, 0x2a1a5e, 0xff9a76).setDepth(0);
    G.stars(this, 30, W, 220, 1);
    this.add.image(380, 330, 'glow').setTint(0xffc77a).setScale(5).setAlpha(0.4).setDepth(1);
    const tw = this.add.graphics().setDepth(2), cx = 240, base = 505, top = 130;
    const wd = f => 78 * Math.pow(1 - f, 2.3) + 4;
    const L = [], R = [];
    for (let f = 0; f <= 1.001; f += 0.04) { L.push({ x: cx - wd(f), y: base - (base - top) * f }); R.unshift({ x: cx + wd(f), y: base - (base - top) * f }); }
    tw.fillStyle(0x3a2433, 1).fillPoints(L.concat(R), true);
    tw.lineStyle(1.5, 0xffb86b, 0.55);
    for (let f = 0.02; f < 0.9; f += 0.07) { const a = wd(f), b = wd(f + 0.07), y1 = base - (base - top) * f, y2 = base - (base - top) * (f + 0.07); tw.lineBetween(cx - a, y1, cx + b, y2).lineBetween(cx + a, y1, cx - b, y2); }
    [0.3, 0.62].forEach(f => tw.fillStyle(0xffb86b, 0.9).fillRect(cx - wd(f) - 5, base - (base - top) * f, wd(f) * 2 + 10, 5));
    tw.lineStyle(2, 0xffd98a, 0.9).lineBetween(cx, top, cx, top - 28);
    const beam = this.add.graphics().setDepth(2).setPosition(cx, top - 28);
    beam.fillStyle(0xfff3b0, 0.35).fillTriangle(0, 0, -150, -30, -150, 20);
    this.tweens.add({ targets: beam, scaleX: -1, duration: 2600, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    for (let i = 0; i < 14; i++) {
      const f = Math.random() * 0.9, sx = cx + (Math.random() - 0.5) * wd(f) * 2, sy = base - (base - top) * f;
      const s = this.add.image(sx, sy, 'spark').setDepth(3).setScale(0.6).setAlpha(0);
      this.tweens.add({ targets: s, alpha: 1, duration: 120, yoyo: true, repeat: -1, repeatDelay: 600 + Math.random() * 2500, delay: Math.random() * 2500 });
    }
    const b = this.add.graphics().setDepth(4);
    [[0, 400, 120], [120, 420, 100], [380, 395, 100], [330, 430, 70], [100, 440, 60]].forEach(([x, y, w], i) => {
      b.fillStyle(i % 2 ? 0x4a2f4f : 0x3a2442, 1).fillRect(x, y, w, 520 - y);
      b.fillStyle(0x2a1830, 1).fillRect(x, y, w, 8);
      for (let wx = x + 10; wx < x + w - 14; wx += 26) for (let wy = y + 18; wy < 470; wy += 30) b.fillStyle(0xffd98a, Math.random() < 0.7 ? 0.75 : 0.2).fillRect(wx, wy, 12, 18);
    });
    const g = this.add.graphics().setDepth(5);
    for (let i = 0; i < 4; i++) { const x = 10 + i * 118; for (let s = 0; s < 6; s++) g.fillStyle(s % 2 ? 0xfff1d6 : 0xd94a6b, 1).fillRect(x + s * 17, 478, 17, 14); g.fillStyle(0x15091c, 0.85).fillRect(x, 492, 102, 22); }
    const pv = this.add.graphics().setDepth(3);
    pv.fillGradientStyle(0x5a4a66, 0x5a4a66, 0x3a2f48, 0x3a2f48, 1).fillRect(0, 515, W, 340);
    pv.lineStyle(1, 0x000000, 0.18);
    for (let y = 530; y < 854; y += 22) pv.lineBetween(0, y, W, y);
    for (let x = 0; x < W; x += 30) for (let y = 530, r = 0; y < 854; y += 22, r++) pv.lineBetween(x + (r % 2) * 15, y, x + (r % 2) * 15, y + 22);
    [[50, 590], [430, 620], [300, 570]].forEach(([x, y]) => { const t = this.add.graphics().setDepth(40 + y / 100); t.fillStyle(0x15091c, 1).fillEllipse(x, y, 40, 12).fillRect(x - 2, y, 4, 22).fillCircle(x - 28, y + 10, 8).fillCircle(x + 28, y + 10, 8); });
    [90, 240, 390].forEach(x => this.lampDecor(x, 700));
    [30, 450].forEach(x => this.lampDecor(x, 560, 0.7));
  }

  lampDecor(x, y, k) {
    k = k || 1;
    const g = this.add.graphics().setDepth(30 + y / 100).setPosition(x, y).setScale(k);
    g.fillStyle(0x15091c, 1).fillRect(-3, -110, 6, 110).fillRoundedRect(-9, -8, 18, 8, 3).fillRect(-8, -122, 16, 6);
    const glow = this.add.image(x, y - 105 * k, 'glow').setTint(0xffd98a).setScale(1.5 * k).setAlpha(0.65).setDepth(31 + y / 100);
    this.add.circle(x, y - 105 * k, 9 * k, 0xfff3b0).setDepth(32 + y / 100);
    this.tweens.add({ targets: glow, alpha: 0.4, duration: 1400 + Math.random() * 800, yoyo: true, repeat: -1 });
  }

  makePigeon(x, y) {
    if (!this.textures.exists('pigeon')) {
      const g = this.make.graphics({ add: false });
      g.fillStyle(0x8a8fa0, 1).fillEllipse(16, 16, 26, 16).fillTriangle(2, 14, 8, 10, 8, 20).fillStyle(0x6a6f84, 1).fillEllipse(14, 16, 14, 9).fillStyle(0x8a8fa0, 1).fillCircle(27, 9, 6);
      g.fillStyle(0xffb347, 1).fillTriangle(32, 8, 32, 12, 37, 10).fillStyle(0x000000, 1).fillCircle(28, 8, 1.2).fillStyle(0x5be0a0, 0.8).fillCircle(23, 12, 3);
      g.generateTexture('pigeon', 40, 28); g.destroy();
    }
    const s = this.add.image(x, y, 'pigeon').setOrigin(0.5, 1).setDepth(100 + y);
    return { s, x, y, tx: x, ty: y, kind: 'pigeon', wait: Math.random() * 1000, r: 20 };
  }

  makeBike() {
    const c = this.add.container(-80, 600);
    const g = this.add.graphics();
    g.lineStyle(3, 0x15091c, 1).strokeCircle(-20, 0, 11).strokeCircle(20, 0, 11).lineBetween(-20, 0, 0, -14).lineBetween(0, -14, 20, 0).lineBetween(0, -14, 10, -26).lineBetween(-20, 0, -6, 0).lineBetween(-6, 0, 0, -14);
    g.fillStyle(0xd94a6b, 1).fillCircle(-2, -34, 6).fillRoundedRect(-8, -30, 14, 16, 4);
    c.add(g);
    return { s: c, x: -80, y: 600, kind: 'bike', dir: 1, r: 30, speed: 130 };
  }

  update(t, dt) {
    if (this.phase !== 'A' || this._done) return;
    dt /= 1000; this.elapsed += dt;
    this.timeTxt.setText(Math.floor(this.elapsed) + 's');
    const p = this.player, v = this.controls.get();
    if (this.stun > 0) { this.stun -= dt; p.angle = Math.sin(t / 40) * 10; if (this.stun <= 0) p.angle = 0; }
    else if (Math.hypot(v.x, v.y) > 0.05) {
      p.x = Phaser.Math.Clamp(p.x + v.x * 175 * dt, 24, 456); p.y = Phaser.Math.Clamp(p.y + v.y * 175 * dt, 530, 810);
      if (Math.abs(v.x) > 0.1) p.setFlipX(v.x < 0);
      p.anims.play('girl_walk', true);
    } else { p.anims.stop(); p.setTexture('girl_0'); }
    p.setDepth(100 + p.y);
    const cy = p.y - 14;
    this.invuln -= dt;
    this.hearts = this.hearts.filter(h => {
      const d = Math.hypot(h.x - p.x, h.y - cy);
      if (d < 110) { h.s.setAlpha(1); h.glow.setAlpha(0.6); }
      if (d > 30) return true;
      this.found++; JOU.Audio.sfx('heart'); JOU.Gfx.burst(this, h.x, h.y, 0xff7c9a, 12);
      this.tweens.add({ targets: [h.s, h.glow], y: h.y - 50, alpha: 0, scale: 1.6, duration: 400, onComplete: () => { h.s.destroy(); h.glow.destroy(); } });
      this.hud.setObjective('Hearts ' + this.found + '/5 - dodge pigeons and bikes');
      if (this.found === 3) JOU.Dialogue.say(this, 'Three down. You are a heart-hunting professional.', 'him', 2400);
      return false;
    });
    this.foes.forEach(f => {
      if (f.kind === 'pigeon') {
        if (f.wait > 0) f.wait -= dt * 1000;
        else {
          const dx = f.tx - f.x, dy = f.ty - f.y, d = Math.hypot(dx, dy);
          if (d < 4) { f.wait = 600 + Math.random() * 1500; f.tx = Phaser.Math.Between(30, 450); f.ty = Phaser.Math.Between(540, 800); }
          else { f.x += dx / d * 65 * dt; f.y += dy / d * 65 * dt; f.s.setFlipX(dx < 0); }
        }
        f.s.setPosition(f.x, f.y - Math.abs(Math.sin(t / 90)) * (f.wait > 0 ? 0 : 3)).setDepth(100 + f.y);
      } else {
        f.x += f.dir * f.speed * dt; f.s.setPosition(f.x, f.y).setDepth(100 + f.y).setScale(f.dir, 1);
        if ((f.dir > 0 && f.x > 560) || (f.dir < 0 && f.x < -80)) { f.dir = -f.dir; f.y = Phaser.Math.Between(560, 790); f.x = f.dir > 0 ? -80 : 560; }
      }
      if (this.invuln <= 0 && this.stun <= 0 && Math.hypot(f.x - p.x, f.y - cy) < f.r + 12) this.hit();
    });
    if (this.found >= 5) this.startPuzzle();
  }

  hit() {
    this.stun = 0.9; this.invuln = 2.2; this.elapsed += 3;
    JOU.Audio.sfx('hit'); this.cameras.main.shake(160, 0.006);
    const t = JOU.Gfx.txt(this, this.player.x, this.player.y - 80, '+3s', 20, '#ff9ab0', { fontStyle: 'bold' }).setDepth(900);
    this.tweens.add({ targets: t, y: t.y - 40, alpha: 0, duration: 800, onComplete: () => t.destroy() });
    this.tweens.add({ targets: this.player, alpha: { from: 0.35, to: 1 }, duration: 120, repeat: 8 });
    JOU.Dialogue.say(this, JOU.Dialogue.line('hit'), 'sys', 2200);
  }

  startPuzzle() {
    this.phase = 'B'; this.controls.setVisible(false);
    this.timeTxt.destroy(); this.foes.forEach(f => f.s.destroy());
    this.tweens.add({ targets: this.player, alpha: 0, duration: 300 });
    this.hud.setObjective('Repeat the lamp melody!');
    JOU.Dialogue.say(this, 'All five hearts! Now the lamps want to play a little tune.', 'him', 3000);
    const freqs = [392, 494, 587], cols = [0xff9ab0, 0x9ad7ff, 0xb8ff9a];
    this.lamps = [90, 240, 390].map((x, i) => {
      const glow = this.add.image(x, 595, 'glow').setTint(cols[i]).setScale(2).setAlpha(0.15).setDepth(900);
      const orb = this.add.circle(x, 595, 18, cols[i], 0.5).setDepth(901).setStrokeStyle(3, 0xffffff, 0.8);
      const z = this.add.zone(x, 640, 100, 190).setDepth(902).setInteractive();
      z.on('pointerdown', () => this.tapLamp(i));
      return { glow, orb, freq: freqs[i] };
    });
    this.seq = Phaser.Utils.Array.Shuffle([0, 1, 2]); this.pos = 0; this.listening = false;
    this.msg = JOU.Gfx.title(this, 240, 330, '', 28, '#fff1d6', { stroke: '#2a1538', strokeThickness: 5 }).setDepth(905);
    this.time.delayedCall(2200, () => this.playSeq());
  }

  flash(i) {
    const l = this.lamps[i]; JOU.Audio.note(l.freq, 0.45);
    this.tweens.add({ targets: l.glow, alpha: { from: 1, to: 0.15 }, scale: { from: 4, to: 2 }, duration: 520 });
    this.tweens.add({ targets: l.orb, alpha: { from: 1, to: 0.5 }, scale: { from: 1.5, to: 1 }, duration: 520 });
  }

  playSeq() {
    this.listening = false; this.pos = 0; this.msg.setText('Watch the lamps...');
    this.seq.forEach((n, k) => this.time.delayedCall(500 + k * 750, () => this.flash(n)));
    this.time.delayedCall(500 + this.seq.length * 750, () => { this.listening = true; this.msg.setText('Your turn!'); });
  }

  tapLamp(i) {
    if (!this.listening || this._done) return;
    this.flash(i);
    if (i !== this.seq[this.pos]) { this.listening = false; JOU.Audio.sfx('hit'); this.msg.setText('Oops, again!'); JOU.Dialogue.say(this, JOU.Dialogue.line('wrong'), 'sys', 1800); this.time.delayedCall(1300, () => this.playSeq()); return; }
    if (++this.pos >= this.seq.length) { this.listening = false; this.time.delayedCall(500, () => this.reveal()); }
  }

  reveal() {
    const G = JOU.Gfx;
    this.msg.setText(''); JOU.Audio.sfx('star');
    const c = this.add.container(240, 470).setDepth(950).setScale(0.2);
    const g = this.add.graphics();
    g.fillStyle(0x000000, 0.3).fillRoundedRect(-170, -110, 350, 230, 10).fillStyle(0xfff1d6, 1).fillRoundedRect(-175, -115, 350, 230, 10).lineStyle(3, 0xd94a6b, 1).strokeRoundedRect(-165, -105, 330, 210, 8);
    c.add([g, G.title(this, 0, -62, 'A note from the lamps', 22, '#8c1d40'),
      G.txt(this, 0, 10, 'Every light in Paris is just\ntrying to copy your glow.\nThe tower is jealous.\nI am simply lucky.', 18, '#5a1a3a', { lineSpacing: 4 }),
      this.add.image(0, 85, 'heart').setScale(0.8)]);
    this.tweens.add({ targets: c, scale: 1, duration: 450, ease: 'Back.out' });
    G.burst(this, 240, 470, 0xffd98a, 24);
    this.time.delayedCall(3200, () => this.finish(true, 'Paris: Magnifique!', 100 - Math.min(40, Math.floor(this.elapsed))));
  }
});

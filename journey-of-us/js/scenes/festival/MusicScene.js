/** MusicScene - original-tone memory challenge. Watch the band leader, then repeat the melody. */
JOU.register(class MusicScene extends JOU.MiniScene {
  constructor() { super('MusicScene'); }

  create() {
    const G = JOU.Gfx, W = 480;
    this.begin('Festival \u00B7 Music Stage', 'Listen to the melody, then repeat it!', []);
    this.freqs = [330, 392, 440, 523];
    this.cols = [0xff5d8a, 0xffc93a, 0x2fd6b8, 0xa070ff];
    this.names = ['Rose', 'Sun', 'Mint', 'Violet'];
    this.lens = [3, 4, 6]; this.gaps = [680, 560, 430];
    this.round = 0; this.mistakes = 0; this.maxMistakes = 2;
    this.state = 'wait'; this.seq = []; this.pos = 0; this.pads = [];

    this.buildStage();
    this.buildPads();
    this.buildStatus();

    const kb = this.input.keyboard;
    if (kb) ['ONE', 'TWO', 'THREE', 'FOUR'].forEach((k, i) => kb.on('keydown-' + k, () => this.press(i)));
    if (kb) ['A', 'S', 'D', 'F'].forEach((k, i) => kb.on('keydown-' + k, () => this.press(i)));

    JOU.Dialogue.say(this, 'DJ Mango: "Echo my tune, rockstar. Two slip-ups allowed!"', 'sys', 2800);
    this.time.delayedCall(1800, () => this.startRound());
  }

  // ------------------------------------------------------------------ build
  buildStage() {
    const G = JOU.Gfx, W = 480;
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x14062e, 0x14062e, 0x3a0f52, 0x3a0f52, 1).fillRect(0, 0, W, 854);
    // curtains
    bg.fillStyle(0x7a1030, 1).fillRect(0, 110, 70, 300).fillRect(410, 110, 70, 300);
    bg.fillStyle(0x9a1a40, 1);
    for (let i = 0; i < 5; i++) { bg.fillRect(i * 14, 110, 7, 300); bg.fillRect(410 + i * 14, 110, 7, 300); }
    bg.fillStyle(0x4a0a20, 1).fillRect(0, 110, W, 26);
    // stage floor
    bg.fillStyle(0x6a4a2a, 1).fillRect(0, 410, W, 30).fillStyle(0x8a6a3a, 1).fillRect(0, 410, W, 6);
    for (let x = 0; x < W; x += 60) bg.fillStyle(0x000000, 0.2).fillRect(x, 416, 2, 24);
    bg.fillStyle(0x1a0a2a, 1).fillRect(0, 440, W, 414);
    // disco ball
    this.add.graphics().lineStyle(2, 0xcccccc, 1).lineBetween(240, 110, 240, 150);
    const ball = this.add.graphics().setDepth(3);
    ball.fillStyle(0xcfd8e8, 1).fillCircle(240, 172, 24);
    ball.lineStyle(1, 0x8a96aa, 1).strokeCircle(240, 172, 24).lineBetween(216, 172, 264, 172).strokeEllipse(240, 172, 24, 48).strokeEllipse(240, 172, 48, 24);
    ball.fillStyle(0xffffff, 0.8).fillRect(230, 160, 5, 5).fillRect(248, 180, 5, 5);
    this.tweens.add({ targets: ball, scaleX: { from: 1, to: 0.96 }, duration: 400, yoyo: true, repeat: -1 });
    // moving spotlights
    this.beams = this.cols.map((c, i) => {
      const b = this.add.graphics().setDepth(2).setBlendMode('ADD');
      b.fillStyle(c, 0.16).fillTriangle(0, 0, -60, 280, 60, 280);
      b.setPosition(90 + i * 100, 130).setAngle(i % 2 ? -12 : 12);
      this.tweens.add({ targets: b, angle: i % 2 ? 14 : -14, duration: 1400 + i * 300, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      return b;
    });
    this.glowFloor = this.add.image(240, 420, 'glow').setScale(5, 1.2).setTint(0xff8ad0).setAlpha(0.35).setDepth(3);
    G.stars(this, 20, W, 120, 1);
    // performer
    this.perf = this.add.image(240, 418, 'him_0').setOrigin(0.5, 1).setScale(2.6).setDepth(10);
    const mic = this.add.graphics().setDepth(11);
    mic.fillStyle(0x333333, 1).fillRect(298, 340, 3, 70).fillCircle(299, 338, 6);
    this.perfBase = { y: 418 };
    this.tweens.add({ targets: this.perf, scaleY: 2.66, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    // speakers
    [[40, 410], [440, 410]].forEach(p => {
      const s = this.add.graphics().setDepth(8);
      s.fillStyle(0x1a1a22, 1).fillRoundedRect(p[0] - 28, p[1] - 90, 56, 90, 6).fillStyle(0x3a3a48, 1).fillCircle(p[0], p[1] - 28, 18).fillCircle(p[0], p[1] - 66, 10);
      const t = this.add.circle(p[0], p[1] - 28, 12, 0x555566).setDepth(9);
      this.tweens.add({ targets: t, scale: 1.18, duration: 220, yoyo: true, repeat: -1 });
    });
  }

  buildPads() {
    const G = JOU.Gfx;
    this.cols.forEach((c, i) => {
      const x = 150 + (i % 2) * 180, y = 575 + Math.floor(i / 2) * 150;
      const cont = this.add.container(x, y).setDepth(20);
      const glow = this.add.image(0, 0, 'glow').setTint(c).setScale(2.4).setAlpha(0.2);
      const g = this.add.graphics();
      g.fillStyle(0x000000, 0.35).fillRoundedRect(-80, -62, 164, 140, 26);
      g.fillStyle(c, 0.55).fillRoundedRect(-82, -70, 164, 140, 26);
      g.fillStyle(0xffffff, 0.2).fillRoundedRect(-74, -64, 148, 50, 22);
      g.lineStyle(4, c, 1).strokeRoundedRect(-82, -70, 164, 140, 26);
      const lit = this.add.graphics().setAlpha(0);
      lit.fillStyle(0xffffff, 0.8).fillRoundedRect(-82, -70, 164, 140, 26);
      const lbl = G.txt(this, 0, 2, '' + (i + 1), 30, '#ffffff', { fontStyle: 'bold' }).setAlpha(0.7);
      cont.add([glow, g, lit, lbl]);
      cont.setSize(164, 140).setInteractive({ useHandCursor: true });
      cont.on('pointerdown', () => this.press(i));
      this.pads.push({ cont, glow, lit, c });
    });
  }

  buildStatus() {
    const G = JOU.Gfx;
    this.roundTxt = G.txt(this, 100, 130, '', 18, '#fff6e0', { fontStyle: 'bold', stroke: '#2a1538', strokeThickness: 4 }).setDepth(30);
    this.statusTxt = G.title(this, 240, 462, '', 26, '#ffd98a', { stroke: '#2a1538', strokeThickness: 5 }).setDepth(30);
    this.dots = this.add.graphics().setDepth(30);
    this.drawLives();
    this.progress = this.add.graphics().setDepth(30);
  }

  drawLives() {
    const g = this.dots.clear();
    for (let i = 0; i < 3; i++) {
      const x = 380 + i * 30;
      g.fillStyle(i < 3 - this.mistakes ? 0xe8425f : 0x444455, 1).fillCircle(x - 5, 127, 7).fillCircle(x + 5, 127, 7).fillTriangle(x - 12, 129, x + 12, 129, x, 144);
    }
  }

  drawProgress() {
    const g = this.progress.clear(), n = this.seq.length;
    for (let i = 0; i < n; i++) {
      g.fillStyle(i < this.pos ? 0xffd98a : 0x4a3a6a, 1).fillCircle(240 - (n - 1) * 12 + i * 24, 496, 7);
    }
  }

  // -------------------------------------------------------------- gameplay
  makeSeq(n) {
    const s = [];
    while (s.length < n) {
      const v = Phaser.Math.Between(0, 3);
      if (s.length >= 1 && s[s.length - 1] === v && Math.random() < 0.8) continue;
      s.push(v);
    }
    return s;
  }

  startRound() {
    this.roundTxt.setText('Round ' + (this.round + 1) + '/3');
    this.seq = this.makeSeq(this.lens[this.round]);
    this.pos = 0; this.replays = 0;
    this.hud.setObjective('Round ' + (this.round + 1) + '/3: repeat ' + this.seq.length + ' notes');
    this.demo();
  }

  demo() {
    this.state = 'show'; this.pos = 0; this.drawProgress();
    this.setStatus('Listen...');
    const gap = this.gaps[this.round];
    this.seq.forEach((p, i) => this.time.delayedCall(700 + i * gap, () => this.flash(p, gap * 0.75)));
    this.time.delayedCall(700 + this.seq.length * gap, () => { this.state = 'input'; this.setStatus('Your turn!'); });
  }

  setStatus(t) {
    this.statusTxt.setText(t);
    this.tweens.add({ targets: this.statusTxt, scale: { from: 1.2, to: 1 }, duration: 200 });
  }

  flash(i, dur) {
    const p = this.pads[i];
    JOU.Audio.note(this.freqs[i], 0.35);
    p.lit.setAlpha(0.9); this.tweens.add({ targets: p.lit, alpha: 0, duration: dur || 350 });
    p.glow.setAlpha(0.8); this.tweens.add({ targets: p.glow, alpha: 0.2, duration: dur || 350 });
    this.tweens.add({ targets: p.cont, scale: { from: 1.08, to: 1 }, duration: 220 });
    JOU.Gfx.burst(this, p.cont.x, p.cont.y, p.c, 6);
    this.tweens.add({ targets: this.perf, y: this.perfBase.y - 16, duration: 120, yoyo: true });
    this.perf.setFlipX(i % 2 === 1);
    this.glowFloor.setTint(p.c);
  }

  press(i) {
    if (this.state !== 'input') return;
    this.flash(i, 300);
    if (i === this.seq[this.pos]) {
      this.pos++; this.drawProgress();
      if (this.pos >= this.seq.length) this.roundDone();
    } else this.wrong();
  }

  wrong() {
    this.state = 'wait'; this.mistakes++; this.drawLives();
    JOU.Audio.sfx('fail');
    this.cameras.main.shake(180, 0.006);
    this.tweens.add({ targets: this.perf, angle: { from: -10, to: 0 }, duration: 300, ease: 'Bounce.out' });
    if (this.mistakes > this.maxMistakes) {
      this.setStatus('Off-key!');
      this.time.delayedCall(700, () => this.finish(false, 'The crowd booed... gently.'));
      return;
    }
    JOU.Dialogue.pop(this, Phaser.Utils.Array.GetRandom(['Sour note!', 'The cat approves... of nothing.', 'Hmm, jazz?']), '#ff9a9a', 330);
    JOU.Dialogue.say(this, this.mistakes === 1 ? 'Even Mozart had off days. Listen again!' : 'Last chance, rockstar. Breathe. Focus. Groove.', 'him', 2200);
    this.setStatus('Listen again...');
    this.time.delayedCall(1400, () => this.demo());
  }

  roundDone() {
    this.state = 'wait';
    JOU.Audio.sfx('win');
    this.setStatus('Nailed it!');
    JOU.Gfx.burst(this, 240, 300, 0xffd98a, 26);
    this.tweens.add({ targets: this.perf, y: this.perfBase.y - 50, angle: 360, duration: 600, yoyo: false, onComplete: () => { this.perf.angle = 0; this.perf.y = this.perfBase.y; } });
    for (let i = 0; i < 5; i++) {
      const h = this.add.image(120 + i * 60, 440, 'heart').setScale(0.5).setDepth(40);
      this.tweens.add({ targets: h, y: 250, alpha: 0, duration: 1200, delay: i * 100, onComplete: () => h.destroy() });
    }
    this.round++;
    if (this.round >= 3) {
      this.time.delayedCall(1200, () => this.finish(true, 'Standing ovation! Encore!', 120 - this.mistakes * 20));
    } else {
      JOU.Dialogue.say(this, ['', 'Round 2: faster and fancier!', 'Final round: six notes. You were born for this.'][this.round], 'her', 2000);
      this.time.delayedCall(1800, () => this.startRound());
    }
  }
});

/** MenuScene - animated title screen with Start / Continue / How to Play / sound toggle. */
JOU.register(class MenuScene extends Phaser.Scene {
  constructor() { super('MenuScene'); }

  create() {
    this._leaving = false;
    const G = JOU.Gfx, C = JOU.CONFIG, W = C.W, H = C.H;
    JOU.Audio.theme('menu');
    this.cameras.main.fadeIn(600, 20, 8, 30);

    // sky + sun
    G.gradient(this, 0, 0, W, H, 0x120a2e, 0x120a2e);
    const sky = this.add.graphics();
    sky.fillGradientStyle(0x1a0f3d, 0x1a0f3d, 0xff8a6b, 0xff8a6b, 1).fillRect(0, 0, W, 620);
    G.stars(this, 50, W, 360);
    const sun = this.add.image(W / 2, 560, 'glow').setScale(7).setTint(0xffb36b).setAlpha(0.7);
    this.tweens.add({ targets: sun, scale: 7.6, alpha: 0.9, duration: 3500, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    this.add.circle(W / 2, 575, 70, 0xffe0a8, 1);

    // parallax hills
    const far = G.hills(this, 560, W + 100, 0x5a2d6b, 18, 1).setX(-50);
    const mid = G.hills(this, 620, W + 100, 0x3b1d56, 22, 3).setX(-50);
    const near = G.hills(this, 700, W + 100, 0x1f1038, 16, 5).setX(-50);
    this.tweens.add({ targets: far, x: -20, duration: 6000, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    this.tweens.add({ targets: mid, x: -80, duration: 7500, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    this.tweens.add({ targets: near, x: -35, duration: 9000, yoyo: true, repeat: -1, ease: 'Sine.inOut' });

    // the couple
    const girl = this.add.image(W / 2 - 24, 728, 'girl_0').setOrigin(0.5, 1).setScale(1.9);
    const him = this.add.image(W / 2 + 24, 728, 'him_0').setOrigin(0.5, 1).setScale(1.9).setFlipX(true);
    this.tweens.add({ targets: [girl, him], scaleY: 1.95, duration: 1300, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    const bigHeart = this.add.image(W / 2, 640, 'heart').setScale(1.1);
    this.tweens.add({ targets: bigHeart, y: 625, scale: 1.4, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    G.floatHearts(this, 10, W, H, 5);

    // fireflies
    for (let i = 0; i < 14; i++) {
      const f = this.add.image(Math.random() * W, 420 + Math.random() * 380, 'glow').setScale(0.22).setTint(0xffe9a0).setAlpha(0.6);
      this.tweens.add({ targets: f, x: f.x + (Math.random() - 0.5) * 120, y: f.y - 40 - Math.random() * 60, alpha: 0.1, duration: 3000 + Math.random() * 3000, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    }

    // title
    const t1 = G.title(this, W / 2, 120, 'The Journey', 52, '#fff1d6', { stroke: '#5a1a3a', strokeThickness: 8 });
    const t2 = G.title(this, W / 2, 182, 'of Us', 60, '#ffb3b3', { stroke: '#5a1a3a', strokeThickness: 8 });
    const sub = G.txt(this, W / 2, 238, C.subtitle.toUpperCase(), 13, '#f6c35b', { fontStyle: 'bold', letterSpacing: 3 });
    [t1, t2, sub].forEach((o, i) => { o.setAlpha(0).setY(o.y + 20); this.tweens.add({ targets: o, alpha: 1, y: o.y - 20, delay: 300 + i * 250, duration: 700, ease: 'Cubic.out' }); });
    this.tweens.add({ targets: t2, scale: 1.04, duration: 1800, yoyo: true, repeat: -1, ease: 'Sine.inOut' });

    // buttons
    const has = JOU.Progress.hasSave(), done = JOU.Progress.nextWorld() >= 5 && JOU.Progress.state.finished;
    let y = 330;
    if (has) {
      G.button(this, W / 2, y, 280, 56, done ? 'Replay the Finale' : 'Continue Adventure', () => this.cont(), { color: JOU.COLORS.wine });
      y += 70;
      G.button(this, W / 2, y, 280, 50, 'New Adventure', () => this.confirmNew(), { color: 0x4a2c6a, size: 17 });
    } else {
      G.button(this, W / 2, y, 290, 60, 'Start Adventure', () => this.startNew(), { color: JOU.COLORS.wine, size: 22 });
    }
    y += 66;
    G.button(this, W / 2, y, 220, 44, 'How to Play', () => this.howTo(), { color: 0x2d4a63, size: 16 });

    // sound toggle
    this.snd = G.button(this, W - 42, 38, 64, 40, '', () => { JOU.Audio.toggleMute(); this.sndLabel(); }, { color: 0x3a1c4a });
    this.sndLabel();
    G.txt(this, W / 2, H - 22, 'Made with love, for you', 12, '#c9a3d6');
    this.input.keyboard && this.input.keyboard.once('keydown-ENTER', () => has ? this.cont() : this.startNew());
  }

  sndLabel() { this.snd.label.setText(JOU.Audio.muted ? 'OFF' : 'ON').setFontSize(14); }

  startNew() { JOU.Audio.init(); JOU.Progress.reset(); JOU.Gfx.go(this, 'WineScene'); }
  cont() {
    JOU.Audio.init();
    if (JOU.Progress.nextWorld() >= 5) JOU.Gfx.go(this, 'EndingScene', { replay: true });
    else JOU.Flow.resume(this);
  }

  modal(build) {
    const W = JOU.CONFIG.W, G = JOU.Gfx, items = [];
    items.push(this.add.rectangle(W / 2, 427, W, 854, 0x000000, 0.7).setDepth(100).setInteractive());
    const close = () => items.forEach(i => i.destroy());
    build(items, close);
    items.forEach(i => i.setDepth && i.setDepth(101));
    items[0].setDepth(100);
  }

  confirmNew() {
    const G = JOU.Gfx, W = JOU.CONFIG.W;
    this.modal((items, close) => {
      items.push(G.panel(this, W / 2, 420, 380, 240), G.title(this, W / 2, 360, 'Start over?', 28, '#ffd98a'),
        G.txt(this, W / 2, 410, 'Your saved progress will be erased.', 16, '#fff1d6', { wordWrap: { width: 320 } }),
        G.button(this, W / 2 - 90, 480, 150, 46, 'Yes, restart', () => this.startNew(), { size: 15 }),
        G.button(this, W / 2 + 90, 480, 150, 46, 'Keep it', close, { color: 0x2d4a63, size: 15 }));
    });
  }

  howTo() {
    const G = JOU.Gfx, W = JOU.CONFIG.W;
    this.modal((items, close) => {
      items.push(G.panel(this, W / 2, 430, 420, 520), G.title(this, W / 2, 210, 'How to Play', 30, '#ffd98a'),
        G.txt(this, W / 2, 430,
          'MOVE: drag anywhere on the screen\n(a floating joystick appears)\nor use the arrow keys / WASD.\n\n' +
          'COLLECT hearts, stars, grapes and\ntravel stamps along the way.\n\n' +
          'TAP & DRAG to cook, mix, match\nand solve each mini-game.\n\n' +
          'Win each world to earn a\n"Moment of Us" token.\nCollect all four to unlock\nthe final surprise.\n\n' +
          'Your progress saves automatically.', 16, '#fff1d6', { lineSpacing: 4 }),
        G.button(this, W / 2, 622, 200, 46, 'Got it!', close, { size: 17 }));
    });
  }
});

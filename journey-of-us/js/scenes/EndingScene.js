/**
 * EndingScene - the final anniversary reveal.
 * Night sky, floating hearts, a treasure chest that opens in a cinematic, the configurable message,
 * then an optional photo gallery (JOU.CONFIG.gallery). Only reachable after World 5 is complete.
 */
JOU.register(class EndingScene extends Phaser.Scene {
  constructor() { super('EndingScene'); }

  init(d) { this.replay = !!(d && d.replay); this._leaving = false; }

  create() {
    const G = JOU.Gfx, C = JOU.CONFIG, W = C.W, H = C.H;
    // Guard: never show the surprise prematurely.
    if (!this.replay && !(JOU.Progress.isWorldDone(4) && JOU.Progress.allTokens())) { this.scene.start('MenuScene'); return; }
    JOU.Progress.markFinished();
    JOU.Audio.theme('final');
    this.cameras.main.fadeIn(900, 0, 0, 0);

    const sky = this.add.graphics();
    sky.fillGradientStyle(0x05030f, 0x05030f, 0x2a1450, 0x5a2a6a, 1).fillRect(0, 0, W, H);
    G.stars(this, 90, W, H * 0.8);
    const moon = this.add.image(380, 130, 'glow').setScale(4).setTint(0xcfe0ff).setAlpha(0.5);
    this.add.circle(380, 130, 30, 0xf4f8ff);
    this.tweens.add({ targets: moon, alpha: 0.8, duration: 3000, yoyo: true, repeat: -1 });
    G.hills(this, 700, W, 0x1b1038, 14, 2, 1);
    G.floatHearts(this, 14, W, H, 2, 0xffb3c8);
    // shooting stars
    this.time.addEvent({ delay: 2600, loop: true, callback: () => {
      const s = this.add.image(60 + Math.random() * 300, 30 + Math.random() * 200, 'spark').setScale(1.6).setTint(0xffffff);
      this.tweens.add({ targets: s, x: s.x + 160, y: s.y + 90, alpha: 0, duration: 700, onComplete: () => s.destroy() });
    } });

    this.cameras.main.setBackgroundColor('#05030f');
    this.chestScene();
  }

  chestScene() {
    const G = JOU.Gfx, W = 480, cx = W / 2, cy = 470;
    this.rays = this.add.graphics().setPosition(cx, cy).setAlpha(0).setDepth(3);
    for (let i = 0; i < 14; i++) { const a = i * Math.PI / 7; this.rays.fillStyle(0xffe9a0, 0.55).fillTriangle(0, 0, Math.cos(a) * 520, Math.sin(a) * 520, Math.cos(a + 0.12) * 520, Math.sin(a + 0.12) * 520); }
    this.tweens.add({ targets: this.rays, angle: 360, duration: 30000, repeat: -1 });
    this.glow = this.add.image(cx, cy, 'glow').setScale(0.5).setTint(0xffd66b).setAlpha(0.4).setDepth(4);

    // couple watching
    const him = this.add.image(cx + 120, 650, 'him_0').setOrigin(0.5, 1).setScale(1.7).setFlipX(true).setDepth(10);
    const her = this.add.image(cx - 120, 650, 'girl_0').setOrigin(0.5, 1).setScale(1.7).setDepth(10);
    this.tweens.add({ targets: [him, her], scaleY: 1.75, duration: 1300, yoyo: true, repeat: -1, ease: 'Sine.inOut' });

    // chest (lid separate so it can swing open)
    this.chest = this.add.container(cx, cy + 60).setDepth(8).setScale(2.4);
    const base = this.add.graphics();
    base.fillStyle(0x000000, 0.3).fillEllipse(0, 24, 80, 14);
    base.fillStyle(0x7a4a22, 1).fillRoundedRect(-30, -6, 60, 30, 4);
    base.fillStyle(0xf6c35b, 1).fillRect(-32, -4, 64, 5).fillRect(-4, -6, 8, 30);
    this.lid = this.add.container(0, -6);
    const lg = this.add.graphics();
    lg.fillStyle(0x9a6232, 1).fillRoundedRect(-30, -22, 60, 22, { tl: 20, tr: 20, bl: 0, br: 0 });
    lg.fillStyle(0xf6c35b, 1).fillRect(-4, -22, 8, 22).fillRoundedRect(-7, -4, 14, 10, 3);
    lg.fillStyle(0xe8425f, 1).fillCircle(0, 0, 2.5);
    this.lid.add(lg);
    this.chest.add([base, this.lid]);
    this.tweens.add({ targets: this.chest, y: this.chest.y - 4, duration: 1100, yoyo: true, repeat: -1, ease: 'Sine.inOut' });

    this.hint = G.title(this, cx, 780, 'Tap the chest to open it', 22, '#ffd98a').setDepth(20);
    this.tweens.add({ targets: this.hint, alpha: 0.4, duration: 800, yoyo: true, repeat: -1 });
    this.chest.setSize(80, 60).setInteractive({ useHandCursor: true });
    this.chest.once('pointerdown', () => this.open());
    // auto-open for gentle pacing on replay
    if (this.replay) this.time.delayedCall(1500, () => this.open());
  }

  open() {
    if (this.opened) return; this.opened = true;
    const G = JOU.Gfx, cx = 240, cy = 470;
    this.hint.destroy();
    JOU.Audio.reveal();
    // build-up: rumble & shake, lid pops after ~3s (matches the audio swell)
    this.cameras.main.shake(2800, 0.004);
    this.tweens.add({ targets: this.chest, scale: 2.7, duration: 2800, ease: 'Sine.in' });
    this.tweens.add({ targets: this.glow, scale: 3, alpha: 0.9, duration: 2800 });
    this.time.delayedCall(3000, () => {
      this.cameras.main.flash(900, 255, 245, 200);
      this.tweens.add({ targets: this.lid, angle: -110, y: -26, duration: 600, ease: 'Back.out' });
      this.tweens.add({ targets: this.rays, alpha: 1, duration: 800 });
      G.burst(this, cx, cy, 0xffe27a, 60); G.burst(this, cx, cy, 0xff7c9a, 40);
      // hearts erupt
      const p = this.add.particles(cx, cy + 30, 'heart', { speed: { min: 80, max: 260 }, angle: { min: 230, max: 310 }, scale: { start: 0.55, end: 0.1 }, alpha: { start: 1, end: 0 }, lifespan: 2600, gravityY: 40, frequency: 60, quantity: 1 }).setDepth(30);
      this.time.delayedCall(9000, () => p.stop());
      this.time.delayedCall(1500, () => this.message());
    });
  }

  message() {
    const G = JOU.Gfx, C = JOU.CONFIG, W = 480;
    // chest slides down & fades, message appears on parchment-like glow panel
    this.tweens.add({ targets: this.chest, y: 760, scale: 1.4, alpha: 0.9, duration: 1200 });
    const panel = G.panel(this, W / 2, 330, 430, 430, 0x14082a, 0.82, 24).setDepth(40).setAlpha(0);
    this.tweens.add({ targets: panel, alpha: 1, duration: 900 });
    const lines = C.finalMessage;
    let y = 170; const gap = 34, objs = [];
    G.title(this, W / 2, 128, 'For You', 20, '#f6c35b', { letterSpacing: 4 }).setDepth(41);
    lines.forEach((ln, i) => {
      if (ln === '') { y += 16; return; }
      const last = i === lines.length - 1;
      const t = G.title(this, W / 2, y, ln, last ? 26 : 19, last ? '#ffb3c8' : '#fff1d6', { wordWrap: { width: 390 }, stroke: '#14082a', strokeThickness: 3 }).setDepth(41).setAlpha(0);
      objs.push(t); y += gap + (t.height > 30 ? t.height - 24 : 0);
    });
    objs.forEach((t, i) => this.tweens.add({ targets: t, alpha: 1, y: t.y - 6, delay: 1000 + i * 1200, duration: 900, ease: 'Sine.out',
      onStart: () => { if (i === objs.length - 1) { JOU.Audio.sfx('heart'); G.burst(this, W / 2, t.y, 0xff7c9a, 30); } } }));
    const total = 1000 + objs.length * 1200 + 800;
    this.time.delayedCall(total, () => this.buttons());
  }

  buttons() {
    const G = JOU.Gfx, W = 480, hasPics = (JOU.galleryKeys || []).length > 0;
    let y = 640;
    if (hasPics) { G.button(this, W / 2, y, 260, 52, 'Our Memories', () => this.gallery(), { color: JOU.COLORS.wine }).setDepth(50); y += 64; }
    G.button(this, W / 2 - 78, y, 150, 46, 'Replay', () => JOU.Gfx.go(this, 'EndingScene', { replay: true }), { color: 0x4a2c6a, size: 16 }).setDepth(50);
    G.button(this, W / 2 + 78, y, 150, 46, 'Main Menu', () => JOU.Gfx.go(this, 'MenuScene'), { color: 0x2d4a63, size: 16 }).setDepth(50);
    G.txt(this, W / 2, y + 50, 'Thank you for playing our story.', 13, '#c9a3d6').setDepth(50);
  }

  /** optional swipeable polaroid gallery built from JOU.CONFIG.gallery */
  gallery() {
    const G = JOU.Gfx, W = 480, keys = JOU.galleryKeys, items = [];
    let idx = 0;
    const dim = this.add.rectangle(W / 2, 427, W, 854, 0x05030f, 0.94).setDepth(100).setInteractive(); items.push(dim);
    const card = this.add.container(W / 2, 400).setDepth(101); items.push(card);
    const cap = G.title(this, W / 2, 700, '', 20, '#fff1d6', { wordWrap: { width: 400 } }).setDepth(101); items.push(cap);
    const show = () => {
      card.removeAll(true);
      const k = keys[idx], img = this.add.image(0, -10, 'gallery' + k), s = Math.min(340 / img.width, 400 / img.height);
      img.setScale(s);
      const bg = this.add.rectangle(0, 0, img.width * s + 28, img.height * s + 70, 0xfff9ee).setStrokeStyle(2, 0xf6c35b);
      bg.y = 14; card.add([bg, img]).setAngle((Math.random() - 0.5) * 6).setScale(0.8).setAlpha(0);
      this.tweens.add({ targets: card, scale: 1, alpha: 1, duration: 350, ease: 'Back.out' });
      cap.setText(JOU.CONFIG.gallery[k].caption || '');
    };
    const go = d => { idx = (idx + d + keys.length) % keys.length; JOU.Audio.sfx('click'); show(); };
    items.push(G.button(this, 70, 780, 100, 44, 'Prev', () => go(-1), { size: 15 }).setDepth(101));
    items.push(G.button(this, 410, 780, 100, 44, 'Next', () => go(1), { size: 15 }).setDepth(101));
    items.push(G.button(this, 240, 780, 120, 44, 'Close', () => items.forEach(i => i.destroy()), { color: 0x4a2c6a, size: 15 }).setDepth(101));
    show();
  }
});

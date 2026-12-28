/**
 * HUD - compact top bar: world title, live objective, collectible counters,
 * sound toggle and pause button.
 * new JOU.HUD(scene, { title, objective, counters: [{kind, need, prefix}] })
 */
JOU.HUD = class {
  constructor(scene, o) {
    this.scene = scene; this.o = o; this.items = {};
    const W = JOU.CONFIG.W, G = JOU.Gfx;
    scene.hud = this;
    const D = 1900;
    const bar = scene.add.graphics().setScrollFactor(0).setDepth(D);
    bar.fillGradientStyle(0x14091f, 0x14091f, 0x14091f, 0x14091f, 0.92, 0.92, 0.55, 0.55).fillRect(0, 0, W, 66);
    bar.lineStyle(1, 0xf6c35b, 0.35).lineBetween(0, 66, W, 66);
    this.title = G.txt(scene, 14, 17, o.title || '', 12, '#f6c35b', { fontStyle: 'bold' }).setOrigin(0, 0.5).setScrollFactor(0).setDepth(D + 1);
    this.obj = G.txt(scene, 14, 42, o.objective || '', 15, '#fff6e0', { wordWrap: { width: 300 } }).setOrigin(0, 0.5).setScrollFactor(0).setDepth(D + 1);

    this.pauseBtn = this.iconButton(W - 30, 33, 'pause', () => this.pause());
    this.muteBtn = this.iconButton(W - 80, 33, 'sound', () => JOU.Audio.toggleMute());
    this.onMute = () => this.drawSound();
    JOU.Progress.events.on('mute', this.onMute);
    this.drawSound();

    // counters row
    let x = 14;
    (o.counters || []).forEach(c => {
      const img = scene.add.image(x + 12, 88, JOU.Inventory.ICONS[c.kind]).setScale(c.kind === 'token' ? 0.38 : 0.62).setScrollFactor(0).setDepth(D + 1);
      const txt = G.txt(scene, x + 28, 88, '', 15, '#fff6e0', { fontStyle: 'bold' }).setOrigin(0, 0.5).setScrollFactor(0).setDepth(D + 1);
      const pill = scene.add.graphics().setScrollFactor(0).setDepth(D);
      pill.fillStyle(0x14091f, 0.7).fillRoundedRect(x - 2, 74, 74, 28, 14);
      this.items[c.kind] = { img, txt, c, x: x + 12 };
      x += 80;
    });
    this.onChange = () => this.refresh();
    JOU.Progress.events.on('change', this.onChange);
    scene.events.once('shutdown', () => this.destroy());
    this.refresh();
  }

  iconButton(x, y, type, cb) {
    const s = this.scene, c = s.add.container(x, y).setScrollFactor(0).setDepth(1950);
    c.g = s.add.graphics(); c.add(c.g);
    c.setSize(44, 44).setInteractive({ useHandCursor: true });
    c.on('pointerdown', () => { JOU.Audio.sfx('click'); cb(); });
    if (type === 'pause') {
      c.g.fillStyle(0x3a1c4a, 0.9).fillCircle(0, 0, 18).lineStyle(2, 0xf6c35b, 0.8).strokeCircle(0, 0, 18);
      c.g.fillStyle(0xfff1d6, 1).fillRoundedRect(-6, -7, 4, 14, 1).fillRoundedRect(2, -7, 4, 14, 1);
    }
    return c;
  }

  drawSound() {
    const g = this.muteBtn.g, m = JOU.Audio.muted;
    g.clear().fillStyle(0x3a1c4a, 0.9).fillCircle(0, 0, 18).lineStyle(2, 0xf6c35b, 0.8).strokeCircle(0, 0, 18);
    g.fillStyle(0xfff1d6, 1).fillRect(-8, -3, 4, 6).fillTriangle(-4, -3, 2, -8, 2, 8).fillTriangle(-4, 3, 2, 8, -4, -3);
    if (m) g.lineStyle(2.5, 0xff6b81, 1).lineBetween(5, -6, 12, 6).lineBetween(12, -6, 5, 6);
    else g.lineStyle(2, 0xfff1d6, 1).beginPath().arc(2, 0, 6, -0.9, 0.9).strokePath().beginPath().arc(2, 0, 10, -0.8, 0.8).strokePath();
  }

  setObjective(t) { this.obj.setText(t); this.scene.tweens.add({ targets: this.obj, scale: { from: 1.12, to: 1 }, duration: 250 }); }

  refresh() {
    Object.keys(this.items).forEach(k => {
      const it = this.items[k], c = it.c;
      let n = k === 'token' ? JOU.Progress.tokens() : (c.prefix ? JOU.Progress.countPrefix(k, c.prefix) : JOU.Progress.count(k));
      it.txt.setText(k === 'token' ? n + '/4' : (c.need ? n + '/' + c.need : '' + n));
    });
  }
  targetFor(kind) { const it = this.items[kind]; return it ? { x: it.x, y: 88 } : { x: JOU.CONFIG.W - 80, y: 33 }; }
  pulse(kind) {
    const it = this.items[kind]; if (!it) return;
    this.scene.tweens.add({ targets: it.img, scale: { from: it.img.scale * 1.8, to: it.img.scale }, duration: 250 });
  }

  pause() {
    const s = this.scene;
    if (s.scene.isPaused()) return;
    s.scene.pause(); s.scene.launch('PauseScene', { from: s.scene.key });
  }

  destroy() {
    JOU.Progress.events.off('change', this.onChange);
    JOU.Progress.events.off('mute', this.onMute);
    this.scene.hud = null;
  }
};

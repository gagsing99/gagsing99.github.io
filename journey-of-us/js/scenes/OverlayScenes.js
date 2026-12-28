/** PauseScene (overlay) and LevelCompleteScene (between worlds). */
JOU.register(class PauseScene extends Phaser.Scene {
  constructor() { super('PauseScene'); }
  init(d) { this.from = d.from; }
  create() {
    const G = JOU.Gfx, W = JOU.CONFIG.W;
    this.add.rectangle(W / 2, 427, W, 854, 0x08030f, 0.78).setInteractive();
    G.panel(this, W / 2, 420, 360, 430);
    G.title(this, W / 2, 255, 'Paused', 36, '#ffd98a');
    const resume = () => { this.scene.stop(); this.scene.resume(this.from); };
    G.button(this, W / 2, 330, 250, 52, 'Resume', resume);
    const snd = G.button(this, W / 2, 400, 250, 48, '', () => { JOU.Audio.toggleMute(); label(); }, { color: 0x2d4a63, size: 17 });
    const label = () => snd.label.setText(JOU.Audio.muted ? 'Sound: OFF' : 'Sound: ON');
    label();
    G.button(this, W / 2, 468, 250, 48, 'Restart This Stage', () => {
      const s = this.scene.get(this.from);
      const data = s.scene.settings.data;
      this.scene.stop();
      this.scene.start(this.from, data); // restarts (paused scenes are re-created)
    }, { color: 0x4a2c6a, size: 17 });
    G.button(this, W / 2, 536, 250, 48, 'Main Menu', () => {
      this.game.scene.getScenes(false).forEach(s => { if (s.scene.key !== 'PauseScene') s.scene.stop(); });
      this.scene.start('MenuScene');
    }, { color: 0x4a2c6a, size: 17 });
    G.txt(this, W / 2, 596, 'Progress is saved automatically', 12, '#c9a3d6');
  }
});

JOU.register(class LevelCompleteScene extends Phaser.Scene {
  constructor() { super('LevelCompleteScene'); }
  init(d) { this.world = d.world; this._leaving = false; }
  create() {
    const G = JOU.Gfx, C = JOU.CONFIG, W = C.W, w = this.world, m = C.moments[w];
    JOU.Audio.sfx('win');
    this.cameras.main.fadeIn(500, 20, 8, 30);
    G.gradient(this, 0, 0, W, C.H, 0x2a1050, 0x7a2a5a);
    G.stars(this, 40, W, C.H);
    G.floatHearts(this, 12, W, C.H, 2);
    // rotating rays
    const rays = this.add.graphics().setPosition(W / 2, 330).setAlpha(0.25);
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; rays.fillStyle(0xffe9a0, 1).fillTriangle(0, 0, Math.cos(a) * 340, Math.sin(a) * 340, Math.cos(a + 0.18) * 340, Math.sin(a + 0.18) * 340); }
    this.tweens.add({ targets: rays, angle: 360, duration: 24000, repeat: -1 });

    G.txt(this, W / 2, 90, C.WORLD_NAMES[w].toUpperCase(), 14, '#f6c35b', { fontStyle: 'bold', letterSpacing: 2 });
    G.title(this, W / 2, 135, 'World Complete!', 38, '#fff1d6', { stroke: '#4a1a3a', strokeThickness: 6 });
    this.add.image(W / 2, 330, 'glow').setScale(5).setTint(0xffd66b).setAlpha(0.8);
    const token = this.add.image(W / 2, 330, 'token').setScale(0).setDepth(5);
    this.tweens.add({ targets: token, scale: 2.4, duration: 900, ease: 'Back.out', delay: 400, onStart: () => JOU.Audio.sfx('token') });
    this.tweens.add({ targets: token, scaleX: { from: 2.4, to: -2.4 }, duration: 2600, repeat: -1, yoyo: true, delay: 1400, ease: 'Sine.inOut' });
    JOU.Gfx.burst(this, W / 2, 330, 0xffe27a, 40);
    this.time.delayedCall(500, () => JOU.Gfx.burst(this, W / 2, 330, 0xff7c9a, 30));

    G.title(this, W / 2, 500, m.title, 26, '#ffd98a');
    G.txt(this, W / 2, 560, '\u201C' + m.text + '\u201D', 17, '#fff1d6', { wordWrap: { width: 380 }, lineSpacing: 4, fontStyle: 'italic' });
    G.txt(this, W / 2, 635, 'Moments collected: ' + JOU.Progress.tokens() + ' / 4     Score: ' + JOU.Progress.state.score, 15, '#c9a3d6');
    const next = w + 1;
    const label = next >= 4 ? (next === 4 ? 'On to the Final Quest' : 'Continue') : 'Next World';
    const b = G.button(this, W / 2, 725, 280, 58, label, () => JOU.Gfx.go(this, C.FLOW[next]), { size: 21 });
    b.setAlpha(0); this.tweens.add({ targets: b, alpha: 1, delay: 1600, duration: 500 });
    G.txt(this, W / 2, 800, 'Progress saved', 12, '#c9a3d6');
  }
});

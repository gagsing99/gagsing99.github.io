/** BootScene - generates every texture/animation procedurally and loads optional gallery photos. */
JOU.register(class BootScene extends Phaser.Scene {
  constructor() { super('BootScene'); }

  preload() {
    const G = JOU.Gfx, W = JOU.CONFIG.W;
    this.cameras.main.setBackgroundColor('#14102b');
    G.title(this, W / 2, 380, 'The Journey of Us', 34, '#ffd98a');
    const bar = this.add.graphics();
    this.load.on('progress', v => { bar.clear().fillStyle(0xffd98a, 1).fillRoundedRect(90, 430, 300 * v, 10, 5); });
    JOU.galleryKeys = [];
    (JOU.CONFIG.gallery || []).forEach((g, i) => { this.load.image('gallery' + i, g.src); });
    // A missing photo must never break the game.
    this.load.on('loaderror', f => console.warn('Optional asset skipped:', f.key));
  }

  create() {
    JOU.Gfx.makeTextures(this);
    ['girl', 'him'].forEach(k => {
      if (!this.anims.exists(k + '_walk')) {
        this.anims.create({ key: k + '_walk', frames: [{ key: k + '_1' }, { key: k + '_0' }, { key: k + '_2' }, { key: k + '_0' }], frameRate: 9, repeat: -1 });
      }
    });
    (JOU.CONFIG.gallery || []).forEach((g, i) => { if (this.textures.exists('gallery' + i) && this.textures.get('gallery' + i).key !== '__MISSING') JOU.galleryKeys.push(i); });
    this.scene.start('MenuScene');
  }
});

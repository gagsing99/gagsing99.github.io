/**
 * Inventory - the scene-facing collectible API. Handles duplicate prevention,
 * the pickup animation (icon flies to the HUD, sparkle burst) and the sound.
 */
JOU.Inventory = {
  ICONS: { heart: 'heart', star: 'star', grape: 'grape', stamp: 'stamp', token: 'token' },
  SOUND: { heart: 'heart', star: 'star', grape: 'pop', stamp: 'stamp', token: 'token' },

  /**
   * @param {Phaser.Scene} scene
   * @param {string} kind heart|star|grape|stamp|token
   * @param {string} id unique id for this collectible
   * @param {number} x,y screen position for the animation (scroll-factor 0 space)
   * @returns {boolean} true if it was new
   */
  pickup(scene, kind, id, x, y) {
    if (!JOU.Progress.collect(kind, id)) return false;
    JOU.Audio.sfx(this.SOUND[kind]);
    JOU.Gfx.burst(scene, x, y, kind === 'star' ? 0xfff3a0 : 0xff7c9a, 14);
    const icon = scene.add.image(x, y, this.ICONS[kind]).setScrollFactor(0).setDepth(2000).setScale(0.8);
    const hud = scene.hud && scene.hud.targetFor(kind);
    scene.tweens.add({ targets: icon, scale: 1.8, duration: 220, yoyo: false, ease: 'Back.out' });
    scene.tweens.add({
      targets: icon, x: hud ? hud.x : 440, y: hud ? hud.y : 20, scale: 0.6, delay: 260, duration: 520, ease: 'Cubic.in',
      onComplete: () => { icon.destroy(); if (scene.hud) scene.hud.pulse(kind); }
    });
    return true;
  }
};

/**
 * DialogueManager - short, non-blocking banter bubbles.
 * JOU.Dialogue.say(scene, 'text', 'her'|'him'|'sys', durationMs)
 * JOU.Dialogue.line('heart') -> random line from JOU.LINES
 */
JOU.Dialogue = {
  line(cat, n) {
    const arr = JOU.LINES[cat] || ['...'];
    return arr[Math.floor(Math.random() * arr.length)].replace('%n', n === undefined ? '' : n);
  },

  say(scene, text, who, dur) {
    const C = JOU.CONFIG, G = JOU.Gfx;
    if (scene._bubble) { scene._bubble.destroy(); scene._bubble = null; }
    const meta = { her: ['You', 0xe85d75], him: [C.hisName.split(' ')[0] === 'Your' ? 'Him' : C.hisName, 0x3b6ea8], sys: ['\u2605 Achievement', 0xf6c35b] }[who || 'sys'];
    const w = 424;
    const body = G.txt(scene, 0, 12, text, 17, '#fff6e0', { wordWrap: { width: w - 40 }, lineSpacing: 2 });
    const h = Math.max(62, body.height + 44);
    body.setY(10);
    const bg = scene.add.graphics();
    bg.fillStyle(0x1a0f2b, 0.92).fillRoundedRect(-w / 2, -h / 2, w, h, 16);
    bg.fillStyle(meta[1], 1).fillRoundedRect(-w / 2, -h / 2, 8, h, { tl: 16, bl: 16, tr: 0, br: 0 });
    bg.lineStyle(1.5, meta[1], 0.8).strokeRoundedRect(-w / 2, -h / 2, w, h, 16);
    const name = G.txt(scene, -w / 2 + 22, -h / 2 + 14, meta[0], 12, G.hex(meta[1]), { fontStyle: 'bold' }).setOrigin(0, 0.5);
    const c = scene.add.container(C.W / 2, 150, [bg, name, body]).setScrollFactor(0).setDepth(3000).setAlpha(0);
    scene._bubble = c;
    scene.tweens.add({ targets: c, alpha: 1, y: 142, duration: 220 });
    scene.time.delayedCall(dur || 2800, () => {
      if (scene._bubble !== c) return;
      scene.tweens.add({ targets: c, alpha: 0, duration: 300, onComplete: () => { c.destroy(); if (scene._bubble === c) scene._bubble = null; } });
    });
    return c;
  },

  /** Big centred caption (successes, funny failures). */
  pop(scene, text, color, y) {
    const t = JOU.Gfx.title(scene, JOU.CONFIG.W / 2, y || 400, text, 30, color || '#ffd98a', { stroke: '#2a1538', strokeThickness: 6, wordWrap: { width: 420 } })
      .setScrollFactor(0).setDepth(3100).setScale(0.3).setAlpha(0);
    scene.tweens.add({ targets: t, scale: 1, alpha: 1, duration: 260, ease: 'Back.out' });
    scene.tweens.add({ targets: t, alpha: 0, y: t.y - 40, delay: 1100, duration: 400, onComplete: () => t.destroy() });
  }
};

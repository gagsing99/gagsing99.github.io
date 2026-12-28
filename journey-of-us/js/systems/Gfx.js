/**
 * Gfx - procedural art & UI helpers. All artwork is generated with vector Graphics
 * so the game never depends on external image files.
 */
JOU.Gfx = (function () {
  const C = JOU.CONFIG;
  const hex = n => '#' + n.toString(16).padStart(6, '0');

  const G = {
    hex,

    txt(scene, x, y, str, size, color, opts) {
      const o = Object.assign({
        fontFamily: C.FONT_UI, fontSize: (size || 18) + 'px', color: typeof color === 'number' ? hex(color) : (color || '#fff1d6'),
        align: 'center', resolution: 2
      }, opts || {});
      return scene.add.text(x, y, str, o).setOrigin(0.5);
    },
    title(scene, x, y, str, size, color, opts) {
      return G.txt(scene, x, y, str, size, color, Object.assign({ fontFamily: C.FONT_TITLE, fontStyle: 'italic bold' }, opts || {}));
    },

    gradient(scene, x, y, w, h, top, bottom) {
      const g = scene.add.graphics();
      g.fillGradientStyle(top, top, bottom, bottom, 1);
      g.fillRect(x, y, w, h);
      return g;
    },

    /** Rounded glossy button container. */
    button(scene, x, y, w, h, label, cb, o) {
      o = o || {};
      const col = o.color !== undefined ? o.color : JOU.COLORS.wine;
      const c = scene.add.container(x, y);
      const g = scene.add.graphics();
      g.fillStyle(0x000000, 0.3).fillRoundedRect(-w / 2 + 2, -h / 2 + 5, w, h, h / 2);
      g.fillStyle(col, 1).fillRoundedRect(-w / 2, -h / 2, w, h, h / 2);
      g.fillStyle(0xffffff, 0.18).fillRoundedRect(-w / 2 + 4, -h / 2 + 3, w - 8, h / 2 - 3, h / 4);
      g.lineStyle(2, 0xffd98a, 0.9).strokeRoundedRect(-w / 2, -h / 2, w, h, h / 2);
      const t = G.txt(scene, 0, 0, label, o.size || 20, o.textColor || '#fff6e0', { fontStyle: 'bold' });
      c.add([g, t]).setSize(w, h).setInteractive({ useHandCursor: true });
      c.label = t;
      c.on('pointerover', () => scene.tweens.add({ targets: c, scale: 1.05, duration: 120 }));
      c.on('pointerout', () => scene.tweens.add({ targets: c, scale: 1, duration: 120 }));
      c.on('pointerdown', () => {
        JOU.Audio.sfx('click');
        scene.tweens.add({ targets: c, scale: 0.94, duration: 70, yoyo: true, onComplete: () => cb && cb() });
      });
      return c;
    },

    panel(scene, x, y, w, h, fill, alpha, radius) {
      const g = scene.add.graphics();
      g.fillStyle(fill === undefined ? 0x1b1030 : fill, alpha === undefined ? 0.85 : alpha).fillRoundedRect(x - w / 2, y - h / 2, w, h, radius || 18);
      g.lineStyle(2, 0xf6c35b, 0.55).strokeRoundedRect(x - w / 2, y - h / 2, w, h, radius || 18);
      return g;
    },

    /** Sparkle burst. fixed=true means screen-space (scroll factor 0). */
    burst(scene, x, y, color, n, fixed) {
      if (!scene.textures.exists('spark')) return;
      const p = scene.add.particles(x, y, 'spark', {
        speed: { min: 50, max: 190 }, scale: { start: 1.1, end: 0 }, lifespan: 650, tint: color || 0xffffff,
        gravityY: 60, emitting: false, blendMode: 'ADD'
      }).setDepth(2100);
      if (fixed !== false) p.setScrollFactor(0);
      p.explode(n || 12);
      scene.time.delayedCall(900, () => p.destroy());
    },

    /** twinkling star field */
    stars(scene, n, w, h, depth) {
      for (let i = 0; i < n; i++) {
        const s = scene.add.image(Math.random() * w, Math.random() * h, 'spark').setScale(0.3 + Math.random() * 0.6).setAlpha(0.4).setDepth(depth || 0);
        scene.tweens.add({ targets: s, alpha: { from: 0.15, to: 1 }, duration: 700 + Math.random() * 1800, yoyo: true, repeat: -1, delay: Math.random() * 1500 });
      }
    },

    /** drifting romantic hearts rising up the screen */
    floatHearts(scene, n, w, h, depth, tint) {
      for (let i = 0; i < n; i++) {
        const hh = scene.add.image(Math.random() * w, h + 40, 'heart').setScale(0.25 + Math.random() * 0.45).setAlpha(0.35).setDepth(depth || 1);
        if (tint) hh.setTint(tint);
        const go = () => {
          hh.setPosition(20 + Math.random() * (w - 40), h + 30);
          scene.tweens.add({
            targets: hh, y: -40, x: hh.x + (Math.random() - 0.5) * 80, angle: (Math.random() - 0.5) * 40,
            duration: 7000 + Math.random() * 6000, onComplete: go
          });
        };
        scene.time.delayedCall(Math.random() * 6000, go);
      }
    },

    /** camera-fade scene change; also keeps music theme tidy */
    go(scene, key, data) {
      if (scene._leaving) return;
      scene._leaving = true;
      scene.cameras.main.fadeOut(380, 20, 8, 30);
      scene.cameras.main.once('camerafadeoutcomplete', () => scene.scene.start(key, data));
    },

    // ---------- texture generation ----------
    makeTextures(scene) {
      const mk = (key, w, h, fn) => {
        if (scene.textures.exists(key)) return;
        const g = scene.make.graphics({ x: 0, y: 0, add: false });
        fn(g); g.generateTexture(key, w, h); g.destroy();
      };
      mk('spark', 10, 10, g => { g.fillStyle(0xffffff, 0.25).fillCircle(5, 5, 5); g.fillStyle(0xffffff, 1).fillCircle(5, 5, 3); });
      mk('dot', 6, 6, g => g.fillStyle(0xffffff, 1).fillCircle(3, 3, 3));
      mk('glow', 96, 96, g => { for (let i = 12; i > 0; i--) { g.fillStyle(0xffffff, 0.04 + (12 - i) * 0.012).fillCircle(48, 48, i * 4); } });
      mk('heart', 34, 32, g => { g.fillStyle(0xe8425f, 1).fillCircle(10, 10, 9).fillCircle(24, 10, 9).fillTriangle(1, 14, 33, 14, 17, 31); g.fillStyle(0xffffff, 0.45).fillCircle(8, 7, 3); });
      mk('star', 36, 36, g => {
        const pts = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 7.5 : 17, a = -Math.PI / 2 + i * Math.PI / 5; pts.push({ x: 18 + Math.cos(a) * r, y: 19 + Math.sin(a) * r }); }
        g.fillStyle(0xffd34d, 1).fillPoints(pts, true); g.lineStyle(2, 0xffa726, 1).strokePoints(pts, true); g.fillStyle(0xffffff, 0.5).fillCircle(14, 12, 2.5);
      });
      mk('grape', 30, 36, g => {
        g.fillStyle(0x5aa04a, 1).fillEllipse(19, 5, 14, 7); g.lineStyle(2, 0x6b4a2b, 1).lineBetween(15, 10, 15, 4);
        [[8, 14], [16, 14], [24, 14], [12, 22], [20, 22], [16, 30]].forEach(p => { g.fillStyle(0x7b2d8e, 1).fillCircle(p[0] + 1, p[1], 6); g.fillStyle(0xffffff, 0.35).fillCircle(p[0] - 1, p[1] - 2, 1.8); });
      });
      mk('stamp', 40, 40, g => {
        g.lineStyle(3, 0x2fb5a8, 1).strokeCircle(20, 20, 17); g.lineStyle(1.5, 0x2fb5a8, 1).strokeCircle(20, 20, 13);
        g.fillStyle(0x2fb5a8, 1).fillTriangle(10, 22, 30, 16, 22, 26); g.fillTriangle(22, 26, 20, 31, 17, 24);
      });
      mk('token', 64, 64, g => {
        g.fillStyle(0xb8791f, 1).fillCircle(32, 32, 30); g.fillStyle(0xffd66b, 1).fillCircle(32, 32, 27);
        g.lineStyle(2, 0xb8791f, 1).strokeCircle(32, 32, 21); g.fillStyle(0xe8425f, 1).fillCircle(26, 28, 7).fillCircle(38, 28, 7).fillTriangle(19, 31, 45, 31, 32, 46);
        g.fillStyle(0xffffff, 0.5).fillCircle(20, 18, 4);
      });
      mk('drop', 14, 20, g => { g.fillStyle(0xbfe3ff, 1).fillTriangle(7, 0, 0, 12, 14, 12).fillCircle(7, 13, 7); });

      const person = (key, o, leg) => mk(key, 44, 64, g => G.person(g, o, leg));
      const girl = { skin: 0xf3c9a5, hair: 0x4a2a1c, dress: 0xd94a6b, belt: 0xf6c35b, female: true, accent: 0xfff1d6 };
      const him = { skin: 0xe9b88f, hair: 0x2b1b14, dress: 0x3b6ea8, belt: 0x2b3a55, female: false, accent: 0x22304a };
      person('girl_0', girl, 0); person('girl_1', girl, 1); person('girl_2', girl, -1);
      person('him_0', him, 0); person('him_1', him, 1); person('him_2', him, -1);
    },

    /** Draws a cute character into a 44x64 box. leg: -1,0,1 selects stride. */
    person(g, o, leg) {
      g.fillStyle(0x000000, 0.22).fillEllipse(22, 61, 28, 7);
      const ls = leg * 4;
      if (o.female) {
        g.fillStyle(o.skin, 1).fillRoundedRect(15 + ls, 46, 5, 12, 2).fillRoundedRect(24 - ls, 46, 5, 12, 2);
        g.fillStyle(0x5a2d3a, 1).fillRoundedRect(14 + ls, 55, 7, 5, 2).fillRoundedRect(23 - ls, 55, 7, 5, 2);
        g.fillStyle(o.hair, 1).fillRoundedRect(9, 14, 26, 28, 10); // long hair behind
        g.fillStyle(o.dress, 1).fillTriangle(15, 26, 29, 26, 38, 49).fillTriangle(15, 26, 6, 49, 38, 49);
        g.fillStyle(0xffffff, 0.18).fillTriangle(22, 28, 28, 49, 20, 49);
        g.fillStyle(o.belt, 1).fillRect(15, 28, 14, 3);
        g.fillStyle(o.skin, 1).fillCircle(13, 34 + (leg ? leg * 1 : 0), 3).fillCircle(31, 34 - (leg ? leg * 1 : 0), 3);
      } else {
        g.fillStyle(0x27324a, 1).fillRoundedRect(15 + ls, 44, 6, 14, 2).fillRoundedRect(23 - ls, 44, 6, 14, 2);
        g.fillStyle(0x1b1b1b, 1).fillRoundedRect(14 + ls, 55, 8, 5, 2).fillRoundedRect(22 - ls, 55, 8, 5, 2);
        g.fillStyle(o.dress, 1).fillRoundedRect(12, 26, 20, 21, 6);
        g.fillStyle(0xffffff, 0.15).fillRect(14, 28, 4, 17);
        g.fillStyle(o.dress, 1).fillRoundedRect(8, 28, 5, 14, 3).fillRoundedRect(31, 28, 5, 14, 3);
        g.fillStyle(o.skin, 1).fillCircle(10, 43, 3).fillCircle(34, 43, 3);
      }
      g.fillStyle(o.skin, 1).fillCircle(22, 18, 11);
      if (o.female) {
        g.fillStyle(o.hair, 1).fillEllipse(22, 10, 24, 11).fillRect(11, 10, 5, 14).fillRect(28, 10, 5, 14);
        g.fillStyle(0xff6f91, 1).fillCircle(30, 8, 3.5); g.fillStyle(0xffe27a, 1).fillCircle(30, 8, 1.4);
      } else {
        g.fillStyle(o.hair, 1).fillEllipse(22, 9, 24, 12).fillRect(11, 8, 4, 8).fillRect(29, 8, 4, 8);
      }
      g.fillStyle(0x2a1a1a, 1).fillCircle(18, 19, 1.8).fillCircle(26, 19, 1.8);
      g.fillStyle(0xff8a8a, 0.55).fillCircle(14.5, 23, 2.6).fillCircle(29.5, 23, 2.6);
      g.lineStyle(1.6, 0x7a2a2a, 1).beginPath().arc(22, 22, 4, 0.25, Math.PI - 0.25).strokePath();
    },

    /** Soft, layered hill silhouette (for parallax scenery) */
    hills(scene, y, w, color, amp, seed, depth) {
      const g = scene.add.graphics().setDepth(depth || 0);
      g.fillStyle(color, 1).beginPath().moveTo(0, y + 400);
      for (let x = 0; x <= w; x += 12) g.lineTo(x, y + Math.sin(x / 70 + seed) * amp + Math.sin(x / 31 + seed * 2) * amp * 0.35);
      g.lineTo(w, y + 400).closePath().fillPath();
      return g;
    }
  };
  return G;
})();

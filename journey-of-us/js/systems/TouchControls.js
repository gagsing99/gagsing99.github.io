/**
 * TouchControls - floating virtual joystick + keyboard (arrows / WASD).
 * Read `controls.vec` ({x,y}, magnitude 0..1) every frame.
 */
JOU.TouchControls = class {
  constructor(scene, opts) {
    this.scene = scene;
    this.vec = { x: 0, y: 0 };
    this.enabled = true;
    this.minY = (opts && opts.minY) || 120;
    this.ptr = null;
    this.origin = { x: 90, y: JOU.CONFIG.H - 110 };
    this.R = 56;

    this.base = scene.add.graphics().setScrollFactor(0).setDepth(1500);
    this.knob = scene.add.graphics().setScrollFactor(0).setDepth(1501);
    this.draw(this.origin.x, this.origin.y, 0, 0, 0.28);

    const kb = scene.input.keyboard;
    this.keys = kb ? Object.assign(kb.createCursorKeys(), kb.addKeys('W,A,S,D')) : null;

    scene.input.on('pointerdown', (p, over) => {
      if (!this.enabled || this.ptr || (over && over.length) || p.y < this.minY) return;
      this.ptr = p; this.origin = { x: p.x, y: p.y };
    });
    scene.input.on('pointermove', p => { if (p === this.ptr) this.track(p); });
    const up = p => { if (p === this.ptr) { this.ptr = null; this.vec.x = this.vec.y = 0; this.origin = { x: 90, y: JOU.CONFIG.H - 110 }; this.draw(this.origin.x, this.origin.y, 0, 0, 0.28); } };
    scene.input.on('pointerup', up);
    scene.input.on('pointerupoutside', up);
  }

  track(p) {
    let dx = p.x - this.origin.x, dy = p.y - this.origin.y;
    const d = Math.hypot(dx, dy), m = Math.min(d, this.R);
    if (d > 0) { dx = dx / d * m; dy = dy / d * m; }
    const mag = m / this.R;
    this.vec.x = mag < 0.15 ? 0 : dx / this.R; this.vec.y = mag < 0.15 ? 0 : dy / this.R;
    this.draw(this.origin.x, this.origin.y, dx, dy, 0.6);
  }

  draw(x, y, dx, dy, a) {
    this.base.clear().fillStyle(0xffffff, 0.08 * (a / 0.3)).fillCircle(x, y, this.R).lineStyle(3, 0xffd98a, a).strokeCircle(x, y, this.R);
    this.knob.clear().fillStyle(0xffd98a, a + 0.1).fillCircle(x + dx, y + dy, 24).lineStyle(2, 0xffffff, a).strokeCircle(x + dx, y + dy, 24);
  }

  /** Returns the active input vector (touch or keyboard). */
  get() {
    if (!this.enabled) return { x: 0, y: 0 };
    const k = this.keys;
    if (k) {
      const kx = (k.right.isDown || k.D.isDown ? 1 : 0) - (k.left.isDown || k.A.isDown ? 1 : 0);
      const ky = (k.down.isDown || k.S.isDown ? 1 : 0) - (k.up.isDown || k.W.isDown ? 1 : 0);
      if (kx || ky) { const l = Math.hypot(kx, ky); return { x: kx / l, y: ky / l }; }
    }
    return this.vec;
  }

  setVisible(v) { this.enabled = v; this.base.setVisible(v); this.knob.setVisible(v); }
};

/** SanFranciscoScene - guide the cable car through a 7x9 street grid (roadworks block some junctions) to the Golden Gate. */
JOU.register(class SanFranciscoScene extends JOU.MiniScene {
  constructor() { super('SanFranciscoScene'); }

  create() {
    const G = JOU.Gfx, W = 480;
    this.rows = ['...G...', '.##.##.', '...#...', '.#...#.', '.#H#.#.', '...#..H', '.#...#.', '...#H..', 'S......'];
    const clean = this.rows.map(r => r.replace(/[GSH]/g, '.'));
    this.sx = 0; this.sy = 8; this.gx = 3; this.gy = 0;
    const best = JOU.Grid.bfs(clean, this.sx, this.sy, this.gx, this.gy);
    if (!best) { this.rows = this.rows.map(r => r.replace(/#/g, '.')); }
    this.shortest = (best || JOU.Grid.bfs(this.rows, this.sx, this.sy, this.gx, this.gy)).length;
    this.limit = this.shortest + 8; this.moves = 0; this.cx = this.sx; this.cy = this.sy; this.busy = false; this.hearts = 0;
    this.begin('San Francisco', 'Tap a junction to drive the cable car to the bridge!', []);
    JOU.travelTextures(this);
    this.scenery();
    this.drawGrid();
    this.pill = G.txt(this, 20, 126, '', 16, '#fff6e0', { fontStyle: 'bold', stroke: '#2a1538', strokeThickness: 4 }).setOrigin(0, 0.5).setDepth(900);
    this.updateMoves();
    this.car = this.makeCar().setPosition(this.X(this.sx), this.Y(this.sy)).setDepth(300);
    this.time.delayedCall(500, () => JOU.Dialogue.say(this, 'These hills are steeper than my excuses for skipping leg day.', 'her', 3200));
  }

  X(c) { return 48 + c * 64; }
  Y(r) { return 250 + r * 64; }

  scenery() {
    const G = JOU.Gfx, W = 480;
    G.gradient(this, 0, 0, W, 330, 0x5a3a8a, 0xffa27a).setDepth(0);
    this.add.image(240, 250, 'glow').setTint(0xffc77a).setScale(7).setAlpha(0.6).setDepth(0);
    const sea = this.add.graphics().setDepth(1);
    sea.fillGradientStyle(0xff9a76, 0xff9a76, 0x23406b, 0x23406b, 1).fillRect(0, 225, W, 140);
    const b = this.add.graphics().setDepth(2), red = 0xc0392b;
    b.fillStyle(0x6a4a7a, 1).beginPath().moveTo(0, 230).lineTo(0, 170).lineTo(60, 195).lineTo(90, 230).closePath().fillPath();
    b.fillStyle(red, 1).fillRect(0, 205, W, 7);
    [120, 360].forEach(x => { b.fillStyle(red, 1).fillRect(x - 8, 120, 6, 110).fillRect(x + 4, 120, 6, 110).fillRect(x - 10, 150, 22, 5).fillRect(x - 10, 185, 22, 5).fillRect(x - 11, 118, 24, 6); });
    b.lineStyle(2, red, 1);
    const cable = (x0, x1, y0, sag) => { b.beginPath().moveTo(x0, y0); for (let t = 0; t <= 1.001; t += 0.05) b.lineTo(x0 + (x1 - x0) * t, y0 + sag * 4 * t * (1 - t)); b.strokePath(); };
    cable(0, 120, 190, 15); cable(120, 360, 122, 70); cable(360, 480, 122, 15);
    for (let x = 130; x < 360; x += 14) { const t = (x - 120) / 240, y = 122 + 70 * 4 * t * (1 - t); b.lineBetween(x, y, x, 205); }
    this.fog = [];
    for (let i = 0; i < 5; i++) {
      const f = this.add.image(120 + i * 60, 215 + (i % 3) * 26, 't_cloud').setScale(2.4, 1.1).setAlpha(0.35).setDepth(3);
      this.tweens.add({ targets: f, x: f.x + (i % 2 ? 90 : -90), duration: 7000 + i * 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    }
    G.stars(this, 10, W, 100, 1);
    this.add.rectangle(240, 640, 480, 430, 0x2a1c4a, 1).setDepth(1);
    this.add.rectangle(240, 505, 440, 580 - 20, 0x3a2a5a, 1).setDepth(4).setStrokeStyle(2, 0xf6c35b, 0.4);
  }

  drawGrid() {
    const g = this.add.graphics().setDepth(5), rows = this.rows, pal = [0xf2a1a1, 0xf6e0a0, 0x9fd3c7, 0xb9a6e8, 0xf0b27a];
    const open = (c, r) => c >= 0 && r >= 0 && c < 7 && r < 9 && rows[r][c] !== '#';
    for (let r = 0; r < 8; r++) for (let c = 0; c < 6; c++) {
      const x = (this.X(c) + this.X(c + 1)) / 2, y = (this.Y(r) + this.Y(r + 1)) / 2, col = pal[(c * 3 + r * 2) % 5];
      g.fillStyle(col, 0.9).fillRoundedRect(x - 20, y - 20, 40, 40, 6).fillStyle(0x000000, 0.2).fillRect(x - 20, y + 10, 40, 10);
      g.fillStyle(0xffffff, 0.7).fillRect(x - 12, y - 12, 7, 9).fillRect(x + 5, y - 12, 7, 9).fillRect(x - 12, y + 1, 7, 9).fillRect(x + 5, y + 1, 7, 9);
    }
    g.fillStyle(0x4a4658, 1);
    for (let r = 0; r < 9; r++) for (let c = 0; c < 7; c++) {
      if (!open(c, r)) continue;
      if (open(c + 1, r)) g.fillRect(this.X(c), this.Y(r) - 8, 64, 16);
      if (open(c, r + 1)) g.fillRect(this.X(c) - 8, this.Y(r), 16, 64);
      g.fillCircle(this.X(c), this.Y(r), 11);
    }
    g.fillStyle(0xffe27a, 0.5);
    for (let r = 0; r < 9; r++) for (let c = 0; c < 7; c++) if (open(c, r) && open(c + 1, r)) g.fillRect(this.X(c) + 14, this.Y(r) - 1, 36, 2);
    this.hz = [];
    for (let r = 0; r < 9; r++) for (let c = 0; c < 7; c++) {
      const x = this.X(c), y = this.Y(r), ch = rows[r][c];
      if (ch === '#') {
        const cn = this.add.graphics().setDepth(6).setPosition(x, y);
        cn.fillStyle(0xff8a1f, 1).fillTriangle(-9, 10, 9, 10, 0, -14).fillStyle(0xffffff, 1).fillRect(-5, -2, 10, 4).fillStyle(0x222222, 1).fillRect(-12, 10, 24, 4);
        cn.lineStyle(3, 0xff8a1f, 1).lineBetween(-26, -4, 26, -4);
        const lamp = this.add.circle(x, y - 17, 4, 0xff3b3b).setDepth(7);
        this.tweens.add({ targets: lamp, alpha: 0.15, duration: 450, yoyo: true, repeat: -1 });
      } else {
        const z = this.add.zone(x, y, 60, 60).setDepth(200).setInteractive();
        z.on('pointerdown', () => this.tapNode(c, r));
      }
      if (ch === 'H') { const h = this.add.image(x, y, 'heart').setScale(0.6).setDepth(80); this.tweens.add({ targets: h, scale: 0.75, duration: 600, yoyo: true, repeat: -1 }); this.hz.push({ c, r, h }); }
      if (ch === 'G') {
        const gl = this.add.image(x, y, 'glow').setTint(0xffd98a).setScale(1.6).setDepth(70);
        this.tweens.add({ targets: gl, alpha: 0.3, scale: 2, duration: 700, yoyo: true, repeat: -1 });
        this.add.circle(x, y, 13, 0xc0392b).setDepth(71).setStrokeStyle(3, 0xffd98a);
        JOU.Gfx.txt(this, x, y - 30, 'BRIDGE', 12, '#ffd98a', { fontStyle: 'bold', stroke: '#2a1538', strokeThickness: 3 }).setDepth(72);
      }
    }
    this.add.circle(this.X(this.sx), this.Y(this.sy), 13, 0x2fb5a8).setDepth(70).setStrokeStyle(3, 0xffffff);
  }

  makeCar() {
    const c = this.add.container(0, 0), g = this.add.graphics();
    g.fillStyle(0x000000, 0.3).fillEllipse(0, 12, 42, 8).fillStyle(0xb02a3a, 1).fillRoundedRect(-22, -14, 44, 24, 6).fillStyle(0xfff1d6, 1).fillRect(-22, -4, 44, 5);
    g.fillStyle(0xffe27a, 1).fillRect(-17, -10, 9, 7).fillRect(-4, -10, 9, 7).fillRect(9, -10, 9, 7).fillStyle(0x222222, 1).fillCircle(-13, 10, 4).fillCircle(13, 10, 4).lineStyle(2, 0x222222, 1).lineBetween(0, -14, 0, -24).lineBetween(-6, -24, 6, -24);
    c.add(g); return c;
  }

  updateMoves() { this.pill.setText('Moves ' + this.moves + '/' + this.limit + '   Hearts ' + this.hearts + '/3'); }

  tapNode(c, r) {
    if (this.busy || this._done) return;
    if (c === this.cx && r === this.cy) return;
    const path = JOU.Grid.bfs(this.rows.map(s => s.replace(/[GSH]/g, '.')), this.cx, this.cy, c, r);
    if (!path) { JOU.Audio.sfx('hit'); JOU.Dialogue.say(this, 'No open road there. Roadworks: the real local attraction.', 'sys', 2000); return; }
    if (this.moves + path.length > this.limit) { JOU.Audio.sfx('hit'); JOU.Dialogue.say(this, 'Not enough moves for that route. Try a shorter hop.', 'sys', 2000); return; }
    this.busy = true;
    const dots = path.map(([px, py]) => this.add.circle(this.X(px), this.Y(py), 5, 0xffd98a).setDepth(150));
    let i = 0;
    const step = () => {
      if (i >= path.length) { dots.forEach(d => d.destroy()); this.arrive(); return; }
      const [px, py] = path[i++];
      JOU.Audio.sfx('tick');
      this.tweens.add({ targets: this.car, x: this.X(px), y: this.Y(py), duration: 200, onComplete: () => { this.cx = px; this.cy = py; this.moves++; this.updateMoves(); this.pickHeart(px, py); step(); } });
    };
    step();
  }

  pickHeart(c, r) {
    const hz = this.hz.find(h => h.c === c && h.r === r && h.h.active);
    if (!hz) return;
    this.hearts++; JOU.Audio.sfx('heart'); JOU.Gfx.burst(this, this.X(c), this.Y(r), 0xff7c9a, 10); hz.h.destroy(); this.updateMoves();
  }

  arrive() {
    this.busy = false;
    if (this.cx === this.gx && this.cy === this.gy) {
      JOU.Audio.sfx('ding'); JOU.Dialogue.say(this, 'Golden Gate reached! You drive like you love me: carefully, with style.', 'him', 3000);
      this.time.delayedCall(700, () => this.finish(true, 'San Francisco: Bridge crossed!', 60 + this.hearts * 10 + (this.limit - this.moves) * 2));
      return;
    }
    const left = this.limit - this.moves, need = JOU.Grid.bfs(this.rows.map(s => s.replace(/[GSH]/g, '.')), this.cx, this.cy, this.gx, this.gy).length;
    if (left < need) this.finish(false, 'Out of moves!');
    else if (left < need + 3) JOU.Dialogue.say(this, 'Moves are running low. Beeline for the bridge!', 'sys', 2200);
  }
});

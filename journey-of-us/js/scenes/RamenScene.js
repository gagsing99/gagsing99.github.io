/**
 * WORLD 2 - Ramen Street.
 * Phase 1: run a rainy neon maze, collect 6 ingredients, dodge runaway gyoza (3 mistakes, shared timer).
 * Phase 2: in the kitchen, drag the ingredients into the bowl in the right order.
 */
JOU.register(class RamenScene extends JOU.ExploreBase {
  constructor() { super('RamenScene'); }

  create() {
    const G = JOU.Gfx, W = 480;
    this.initExplore(W, 854);
    JOU.Audio.theme('ramen');
    this.T = 40; this.ox = 0; this.oy = 120;
    this.maze = [
      '############', '#S.........#', '##.#######.#', '#..#...#...#', '#.##.#.#.###', '#....#.#...#',
      '#.####.###.#', '#.#....#...#', '#.#.####.#.#', '#...#....#.#', '###.#.####.#', '#...#......#',
      '#.#####.##.#', '#.....#..#K#', '############'];
    this.speed = 135;
    this.mistakes = 3; this.timeLeft = 80; this.phase = 'maze'; this.over = false;
    this.taken = {}; this.safe = { x: this.cx(1), y: this.cy(1) + 14 }; this.safeT = 0;
    this.makeIngredientTextures();
    this.buildStreet();

    this.addPlayer(this.cx(1), this.cy(1) + 14);
    // ingredients (cell coords)
    this.ing = [];
    [['noodles', 5, 13], ['broth', 8, 13], ['egg', 5, 3], ['mushroom', 9, 3], ['onion', 3, 9], ['tofu', 6, 7]].forEach(i => this.placeIngredient(i[0], i[1], i[2]));
    // bonus hearts for exploring dead ends
    this.addPickup('heart', 'w2-heart-1', this.cx(2), this.cy(11));
    this.addPickup('heart', 'w2-heart-2', this.cx(9), this.cy(5));
    // runaway gyoza patrols (vertical/horizontal corridors, escape nooks exist at the ends)
    this.gyoza(3, 1, 9, 1, 3800); this.gyoza(5, 11, 9, 11, 3000); this.gyoza(1, 4, 1, 8, 3400);
    // rain
    this.add.particles(0, -10, 'drop', { x: { min: 0, max: W }, lifespan: 1000, speedY: { min: 520, max: 700 }, scale: { min: 0.35, max: 0.7 }, alpha: 0.35, quantity: 2, frequency: 35, tint: 0xaed8ff }).setDepth(700);

    this.hud = new JOU.HUD(this, { title: JOU.CONFIG.WORLD_NAMES[1], objective: 'Collect all 6 ingredients (0/6)', counters: [{ kind: 'heart', prefix: 'w2-' }, { kind: 'token' }] });
    this.hearts = this.add.graphics().setScrollFactor(0).setDepth(1900);
    this.timerTxt = G.txt(this, 440, 88, '', 18, '#ffd98a', { fontStyle: 'bold' }).setScrollFactor(0).setDepth(1901);
    this.drawStatus();
    this.time.delayedCall(600, () => JOU.Dialogue.say(this, 'Ramen Street: gather six ingredients, dodge the runaway gyoza, reach the kitchen!', 'him', 3800));
  }

  cx(c) { return this.ox + c * this.T + this.T / 2; }
  cy(r) { return this.oy + r * this.T + this.T / 2; }

  drawStatus() {
    this.hearts.clear();
    for (let i = 0; i < 3; i++) {
      this.hearts.fillStyle(i < this.mistakes ? 0xe8425f : 0x4a3a58, 1);
      const x = 250 + i * 28, y = 88;
      this.hearts.fillCircle(x - 4, y - 2, 5).fillCircle(x + 4, y - 2, 5).fillTriangle(x - 9, y, x + 9, y, x, y + 10);
    }
    const t = Math.max(0, Math.ceil(this.timeLeft));
    this.timerTxt.setText(Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0')).setColor(t <= 15 ? '#ff6b6b' : '#ffd98a');
  }

  makeIngredientTextures() {
    const mk = (key, fn) => {
      if (this.textures.exists(key)) return;
      const g = this.make.graphics({ x: 0, y: 0, add: false }); fn(g); g.generateTexture(key, 56, 56); g.destroy();
    };
    mk('ing_noodles', g => { g.fillStyle(0xfff0c2, 1).fillCircle(28, 30, 20); g.lineStyle(3, 0xe8b84a, 1); for (let r = 0; r < 4; r++) { g.beginPath(); for (let x = 10; x <= 46; x += 3) g.lineTo(x, 18 + r * 7 + Math.sin(x / 4 + r) * 3); g.strokePath(); } });
    mk('ing_broth', g => { g.fillStyle(0x5a3a22, 1).fillRoundedRect(8, 22, 40, 26, { tl: 2, tr: 2, bl: 14, br: 14 }); g.fillStyle(0xd9902f, 1).fillEllipse(28, 24, 38, 10); g.lineStyle(2, 0xffffff, 0.6).beginPath().arc(28, 12, 5, 3.4, 6).strokePath(); g.lineBetween(20, 8, 20, 14).lineBetween(36, 8, 36, 14); });
    mk('ing_egg', g => { g.fillStyle(0xfff9ea, 1).fillEllipse(28, 30, 30, 38); g.fillStyle(0xffa726, 1).fillCircle(28, 32, 9); g.fillStyle(0xffffff, 0.5).fillCircle(25, 29, 3); });
    mk('ing_mushroom', g => { g.fillStyle(0xf3e6cf, 1).fillRoundedRect(22, 28, 12, 20, 4); g.fillStyle(0x8a5a38, 1).fillEllipse(28, 26, 40, 28); g.fillStyle(0xffffff, 0.25).fillCircle(20, 22, 4).fillCircle(34, 20, 3); });
    mk('ing_onion', g => { g.lineStyle(5, 0x3f9a44, 1); [14, 22, 30, 38].forEach((x, i) => g.lineBetween(x + 3, 8, x, 48)); g.fillStyle(0xb8e6a0, 1).fillCircle(14, 49, 4).fillCircle(22, 49, 4).fillCircle(30, 49, 4).fillCircle(38, 49, 4); });
    mk('ing_tofu', g => { g.fillStyle(0xe8d9b5, 1).fillRoundedRect(10, 18, 36, 30, 5); g.fillStyle(0xfff6de, 1).fillRoundedRect(10, 14, 36, 14, 5); g.fillStyle(0xffffff, 0.5).fillRect(16, 18, 10, 3); });
  }

  buildStreet() {
    const G = JOU.Gfx, T = this.T, W = 480;
    G.gradient(this, 0, 0, W, 854, 0x0a0820, 0x241446).setDepth(0);
    G.stars(this, 20, W, 110, 0);
    // skyline above the maze
    const sk = this.add.graphics().setDepth(1);
    for (let i = 0; i < 9; i++) { const h = 30 + (i * 37) % 60; sk.fillStyle(0x1a1236, 1).fillRect(i * 56, 118 - h, 50, h); }
    const g = this.add.graphics().setDepth(2);
    this.maze.forEach((row, r) => [...row].forEach((c, col) => {
      const x = this.ox + col * T, y = this.oy + r * T;
      if (c === '#') {
        g.fillStyle(0x2a1d48, 1).fillRect(x, y, T, T);
        g.fillStyle(0x3b2a63, 1).fillRect(x, y, T, 6);
        g.fillStyle(0x140c26, 1).fillRect(x, y + T - 5, T, 5);
        if ((r * 7 + col * 3) % 4 === 0) { g.fillStyle(0xffd98a, 0.75).fillRect(x + 8, y + 12, 10, 12).fillRect(x + 22, y + 12, 10, 12); }
      } else {
        g.fillStyle((r + col) % 2 ? 0x2d2850 : 0x332d58, 1).fillRect(x, y, T, T);
        if ((r * 5 + col * 11) % 7 === 0) g.fillStyle(0x7ab8ff, 0.18).fillEllipse(x + 20, y + 22, 26, 9);
      }
    }));
    // lanterns & neon signs on wall cells
    [[2, 2], [6, 3], [10, 4], [4, 6], [8, 8], [5, 10], [8, 12], [3, 12]].forEach((p, i) => {
      if (this.maze[p[1]][p[0]] !== '#') return;
      const x = this.cx(p[0]), y = this.cy(p[1]);
      const col = [0xff4d6d, 0xffc04d, 0x4dd2ff][i % 3];
      const gl = this.add.image(x, y, 'glow').setScale(1.3).setTint(col).setAlpha(0.6).setDepth(3);
      this.tweens.add({ targets: gl, alpha: { from: 0.3, to: 0.85 }, duration: 600 + i * 130, yoyo: true, repeat: -1 });
      this.add.circle(x, y, 9, col).setDepth(4); this.add.rectangle(x, y - 12, 8, 4, 0x331a1a).setDepth(4);
    });
    [['RAMEN', 1, 12, 0xff4d9d], ['OPEN', 8, 2, 0x4dffd2], ['LOVE', 5, 8, 0xffd24d]].forEach(s => {
      const x = this.cx(s[1]), y = this.cy(s[2]);
      const gl = this.add.image(x, y, 'glow').setScale(1.4).setTint(s[3]).setAlpha(0.45).setDepth(3);
      const tx = JOU.Gfx.txt(this, x, y, s[0], 12, JOU.Gfx.hex(s[3]), { fontStyle: 'bold', stroke: '#ffffff', strokeThickness: 1 }).setDepth(5);
      this.tweens.add({ targets: [tx, gl], alpha: { from: 0.55, to: 1 }, duration: 400 + Math.random() * 600, yoyo: true, repeat: -1 });
    });
    // walls colliders (merged per row)
    this.maze.forEach((row, r) => {
      let start = -1;
      for (let c = 0; c <= row.length; c++) {
        if (c < row.length && row[c] === '#') { if (start < 0) start = c; }
        else if (start >= 0) { this.addWall(this.ox + start * T, this.oy + r * T, (c - start) * T, T); start = -1; }
      }
    });
    // kitchen entrance
    const kx = this.cx(10), ky = this.cy(13);
    const kg = this.add.graphics().setDepth(6);
    kg.fillStyle(0xc4283c, 0.9).fillRoundedRect(kx - 18, ky - 18, 36, 14, 4);
    [-12, 0, 12].forEach(o => kg.fillStyle(0xfff1d6, 1).fillRect(kx + o - 5, ky - 4, 10, 18));
    this.kglow = this.add.image(kx, ky, 'glow').setScale(1.6).setTint(0xffd98a).setAlpha(0.6).setDepth(5);
    this.tweens.add({ targets: this.kglow, alpha: 1, scale: 2, duration: 900, yoyo: true, repeat: -1 });
    this.add.particles(kx, ky - 16, 'spark', { speedY: { min: -40, max: -20 }, scale: { start: 0.8, end: 0 }, alpha: 0.4, lifespan: 1200, frequency: 200 }).setDepth(7);
  }

  placeIngredient(key, c, r) {
    const x = this.cx(c), y = this.cy(r);
    const gl = this.add.image(x, y, 'glow').setScale(0.9).setTint(0xffe9a8).setAlpha(0.55).setDepth(40);
    const s = this.add.image(x, y, 'ing_' + key).setScale(0.62).setDepth(41);
    this.tweens.add({ targets: [s, gl], y: y - 4, duration: 800, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    this.ing.push({ key, x, y, s, gl });
  }

  gyoza(c1, r1, c2, r2, dur) {
    const c = this.add.container(this.cx(c1), this.cy(r1)).setDepth(450);
    const g = this.add.graphics();
    g.fillStyle(0x000000, 0.3).fillEllipse(0, 12, 26, 7);
    g.fillStyle(0xfff0d0, 1).fillEllipse(0, 0, 30, 24).fillStyle(0xe6b866, 1).fillEllipse(0, 8, 28, 8);
    g.lineStyle(1.5, 0xd9a24a, 1); for (let i = -9; i <= 9; i += 6) g.lineBetween(i, -11, i + 1, -6);
    g.fillStyle(0x222222, 1).fillCircle(-5, -1, 2).fillCircle(5, -1, 2);
    g.lineStyle(2, 0x222222, 1).lineBetween(-9, -6, -2, -3).lineBetween(9, -6, 2, -3);
    c.add(g);
    const tw = this.tweens.add({ targets: c, x: this.cx(c2), y: this.cy(r2), duration: dur, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    this.tweens.add({ targets: g, y: -5, duration: 220, yoyo: true, repeat: -1 });
    this.addHazard(c, 13, tw, { awake: 3200, sleep: 1900 });
  }

  update(time, delta) {
    if (this.over) return;
    this.timeLeft -= delta / 1000;
    if (this.timeLeft <= 0) { this.drawStatus(); return this.lose("Time's up!"); }
    this.drawStatus();
    if (this.phase !== 'maze') return;
    this.updateExplore(time, delta);
    const c = this.pp;
    // remember last safe position (away from every gyoza)
    this.safeT -= delta;
    if (this.safeT <= 0 && this.hazards.every(h => Math.hypot(h.x - c.x, h.y - c.y) > 90)) { this.safe = { x: this.player.x, y: this.player.y }; this.safeT = 400; }
    // ingredients
    this.ing = this.ing.filter(i => {
      if (Math.hypot(i.x - c.x, i.y - c.y) > 24) return true;
      this.taken[i.key] = true; JOU.Audio.sfx('pop'); JOU.Gfx.burst(this, i.x, i.y, 0xffe9a8, 12, false);
      const n = Object.keys(this.taken).length;
      this.tweens.add({ targets: [i.s, i.gl], alpha: 0, y: i.y - 40, duration: 350, onComplete: () => { i.s.destroy(); i.gl.destroy(); } });
      this.hud.setObjective(n >= 6 ? 'All set! Run to the kitchen (glowing door)' : 'Collect all 6 ingredients (' + n + '/6)');
      JOU.Dialogue.say(this, n >= 6 ? 'Pantry complete. Now, chef: to the kitchen!' : ['Great find: ' + i.key + '!', 'Mmm. ' + i.key + ' secured.', 'Ingredient ' + n + ' of 6. Keep slurping on!'][n % 3], 'him', 2200);
      return false;
    });
    // kitchen
    if (Math.hypot(this.cx(10) - c.x, this.cy(13) - c.y) < 22) {
      if (Object.keys(this.taken).length >= 6) this.startKitchen();
      else if (!this.nag || time > this.nag) { this.nag = time + 3500; JOU.Dialogue.say(this, 'The chef needs all 6 ingredients first (' + Object.keys(this.taken).length + '/6).', 'him', 2400); }
    }
  }

  onPickup(pk) { JOU.Dialogue.say(this, pk.id === 'w2-heart-1' ? 'Love note: "You are my favourite broth. Warm, comforting, essential."' : 'Love note: "Noodles are long. My love for you is longer."', 'sys', 3200); }

  onHurt() {
    this.mistakes--; this.drawStatus();
    JOU.Dialogue.say(this, 'Splat! ' + JOU.Dialogue.line('hit'), 'him', 2000);
    this.player.setPosition(this.safe.x, this.safe.y);
    if (this.mistakes <= 0) this.lose('Too many kitchen mishaps!');
  }

  // ---------------- phase 2: the kitchen ----------------
  startKitchen() {
    this.phase = 'kitchen'; this.player.setVelocity(0, 0);
    this.controls.setVisible(false);
    JOU.Audio.sfx('ding'); JOU.Audio.sfx('sizzle');
    const G = JOU.Gfx, W = 480;
    this.kit = [];
    const add = o => { this.kit.push(o); return o; };
    add(this.add.rectangle(W / 2, 427, W, 854, 0x1b0f2a, 1).setDepth(1000).setInteractive());
    const bgG = add(G.gradient(this, 0, 110, W, 744, 0x3a1a2a, 0x1b0f2a).setDepth(1001));
    // counter
    add(this.add.rectangle(W / 2, 700, W, 300, 0x5a3a22).setDepth(1002));
    add(this.add.rectangle(W / 2, 560, W, 14, 0x7a5232).setDepth(1003));
    // warm lanterns
    [100, 380].forEach(x => { const l = add(this.add.image(x, 170, 'glow').setScale(2.2).setTint(0xffa860).setAlpha(0.6).setDepth(1002)); this.tweens.add({ targets: l, alpha: 0.9, duration: 800, yoyo: true, repeat: -1 }); });
    // bowl
    this.bowl = add(this.add.container(W / 2, 390).setDepth(1010));
    const bg = this.add.graphics();
    bg.fillStyle(0x000000, 0.3).fillEllipse(0, 105, 300, 30);
    bg.fillStyle(0xc4283c, 1).fillRoundedRect(-140, -10, 280, 30, 6);
    bg.fillStyle(0xfff4e0, 1).fillEllipse(0, -8, 280, 70).fillStyle(0xf0e0c0, 1).fillEllipse(0, -8, 250, 56);
    bg.fillStyle(0xfff4e0, 1).fillRoundedRect(-140, -8, 280, 10, 0).fillCircle(0, 40, 1);
    const body = [];
    for (let a = 0; a <= 180; a += 10) { const r = a * Math.PI / 180; body.push({ x: Math.cos(r) * 140, y: Math.sin(r) * 100 + 0 }); }
    bg.fillStyle(0xfff4e0, 1).fillPoints(body, true);
    bg.fillStyle(0xc4283c, 1).fillRect(-125, 40, 250, 8);
    bg.fillStyle(0xffffff, 0.35).fillEllipse(-80, 40, 16, 50);
    this.bowl.add(bg);
    this.bowlLayers = this.add.container(0, 0); this.bowl.add(this.bowlLayers);
    this.add.particles(W / 2, 340, 'spark', { speedY: { min: -60, max: -30 }, speedX: { min: -15, max: 15 }, scale: { start: 1.3, end: 0 }, alpha: 0.35, lifespan: 1500, frequency: 150 }).setDepth(1015);

    this.order = ['broth', 'noodles', 'egg', 'mushroom', 'onion', 'tofu'];
    this.names = { broth: 'Broth', noodles: 'Noodles', egg: 'Egg', mushroom: 'Mushrooms', onion: 'Green Onion', tofu: 'Tofu' };
    this.clues = {
      broth: 'First: the warm, savory soul of the dish.', noodles: 'Next: long, curly and slurp-worthy.',
      egg: 'Then: a jammy, golden-hearted star.', mushroom: 'Now: earthy little umbrellas.',
      onion: 'Add: a fresh green crunch on top.', tofu: 'Finally: silky, soft protein finale.'
    };
    this.step = 0;
    add(G.panel(this, W / 2, 190, 420, 96, 0x1a0f2b, 0.95).setDepth(1020));
    this.stepTxt = add(G.txt(this, W / 2, 166, '', 13, '#f6c35b', { fontStyle: 'bold' }).setDepth(1021));
    this.clueTxt = add(G.title(this, W / 2, 202, '', 20, '#fff1d6', { wordWrap: { width: 390 } }).setDepth(1021));
    // the husband judges
    this.judge = add(this.add.image(60, 560, 'him_0').setOrigin(0.5, 1).setScale(1.5).setDepth(1012));
    this.tweens.add({ targets: this.judge, scaleY: 1.55, duration: 1100, yoyo: true, repeat: -1 });
    // shelf (shuffled)
    this.shelf = [];
    Phaser.Utils.Array.Shuffle(this.order.slice()).forEach((k, i) => {
      const x = 90 + (i % 3) * 150, y = 640 + Math.floor(i / 3) * 100;
      const plate = add(this.add.ellipse(x, y + 14, 84, 34, 0x3a2414, 0.7).setDepth(1011));
      const it = add(this.add.image(x, y, 'ing_' + k).setScale(1.15).setDepth(1030).setInteractive({ draggable: true, useHandCursor: true }));
      add(G.txt(this, x, y + 38, this.names[k], 13, '#fff1d6').setDepth(1030));
      it.key = k; it.hx = x; it.hy = y; it.used = false;
      this.tweens.add({ targets: it, scale: 1.22, duration: 900 + i * 90, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      this.input.setDraggable(it);
      this.shelf.push(it);
    });
    this.input.on('dragstart', (p, o) => { if (o.key) { o.setDepth(1040); this.tweens.killTweensOf(o); o.setScale(1.3); } });
    this.input.on('drag', (p, o, x, y) => { if (o.key) o.setPosition(x, y); });
    this.input.on('dragend', (p, o) => { if (o.key) this.dropItem(o); });
    this.setStep();
    JOU.Dialogue.say(this, 'Chef! Drag each ingredient into the bowl in the right order. Clues on the card.', 'him', 3600);
  }

  setStep() {
    this.stepTxt.setText('STEP ' + (this.step + 1) + ' OF 6');
    this.clueTxt.setText(this.clues[this.order[this.step]]);
    this.tweens.add({ targets: this.clueTxt, scale: { from: 1.12, to: 1 }, duration: 250 });
  }

  dropItem(o) {
    if (o.used || this.over) return;
    const inBowl = Math.hypot(o.x - 240, o.y - 380) < 150;
    const back = () => this.tweens.add({ targets: o, x: o.hx, y: o.hy, scale: 1.15, duration: 260, ease: 'Back.out', onComplete: () => o.setDepth(1030) });
    if (!inBowl) return back();
    if (o.key === this.order[this.step]) {
      o.used = true; JOU.Audio.sfx('splash');
      this.tweens.add({ targets: o, x: 240, y: 360, scale: 0.4, alpha: 0, duration: 260, onComplete: () => { this.addLayer(o.key); JOU.Gfx.burst(this, 240, 360, 0xffe9a8, 14, false); } });
      this.step++;
      if (this.step >= 6) this.time.delayedCall(700, () => this.win());
      else { this.setStep(); JOU.Dialogue.say(this, ['Yes, chef!', 'Delicious decisions.', 'Looking dangerously tasty.', 'Michelin who? You.', 'Almost there, gorgeous.'][this.step - 1] || 'Nice!', 'him', 1400); }
    } else this.mishap(o, back);
  }

  mishap(o, back) {
    this.mistakes--; this.drawStatus();
    JOU.Audio.sfx('funny');
    this.cameras.main.shake(240, 0.01);
    this.tweens.add({ targets: this.bowl, angle: { from: -4, to: 4 }, duration: 60, yoyo: true, repeat: 4, onComplete: () => this.bowl.setAngle(0) });
    JOU.Dialogue.pop(this, 'KITCHEN MISHAP!', '#ff8a8a', 330);
    const l = ['Soup dismay! ' + this.names[o.key] + ' is not next.', 'The ramen gods weep. Try again.', 'Kitchen fire drill! (Not literally.)', JOU.Dialogue.line('wrong')];
    JOU.Dialogue.say(this, l[Math.floor(Math.random() * l.length)], 'him', 2500);
    back();
    if (this.mistakes <= 0) this.lose('Too many mishaps!');
  }

  addLayer(k) {
    const L = this.bowlLayers, g = this.add.graphics(); L.add(g);
    const pop = () => { g.setScale(0.5).setAlpha(0); this.tweens.add({ targets: g, scale: 1, alpha: 1, duration: 300, ease: 'Back.out' }); };
    if (k === 'broth') { g.fillStyle(0xd9902f, 1).fillEllipse(0, -8, 244, 48); g.fillStyle(0xffe0a0, 0.4).fillEllipse(-30, -14, 90, 14); }
    if (k === 'noodles') { g.lineStyle(5, 0xffe08a, 1); for (let r = 0; r < 4; r++) { g.beginPath(); for (let x = -90; x <= 90; x += 5) g.lineTo(x, -16 + r * 6 + Math.sin(x / 9 + r) * 4); g.strokePath(); } }
    if (k === 'egg') [[-50, -6], [20, 2]].forEach(p => { g.fillStyle(0xfff9ea, 1).fillEllipse(p[0], p[1], 44, 28); g.fillStyle(0xffa726, 1).fillCircle(p[0], p[1], 9); });
    if (k === 'mushroom') [[-85, -2], [60, -16], [90, 2]].forEach(p => { g.fillStyle(0x8a5a38, 1).fillEllipse(p[0], p[1], 30, 18); g.fillStyle(0xf3e6cf, 1).fillRect(p[0] - 3, p[1] + 4, 6, 6); });
    if (k === 'onion') for (let i = 0; i < 16; i++) { g.lineStyle(3, 0x3f9a44, 1).strokeCircle(-70 + (i * 41) % 150, -18 + (i * 13) % 26, 3.5); }
    if (k === 'tofu') [[-20, -24], [38, -12], [-60, 4]].forEach(p => { g.fillStyle(0xfff3d6, 1).fillRoundedRect(p[0], p[1], 22, 22, 4); g.fillStyle(0xe8d9b5, 1).fillRect(p[0], p[1] + 16, 22, 6); });
    pop();
  }

  win() {
    this.over = true;
    const G = JOU.Gfx, left = Math.floor(this.timeLeft), score = 100 + left * 2 + this.mistakes * 25;
    JOU.Progress.addScore(score);
    JOU.Audio.sfx('win');
    G.burst(this, 240, 380, 0xffd98a, 40);
    G.burst(this, 240, 380, 0xff7c9a, 30);
    G.floatHearts(this, 8, 480, 854, 1100, 0xffffff);
    G.title(this, 240, 470, 'Perfect Ramen!', 36, '#ffd98a', { stroke: '#3a1a2a', strokeThickness: 6 }).setDepth(1100);
    JOU.Dialogue.say(this, 'Your ramen skills are questionable, but your taste in husbands is excellent.', 'him', 3800);
    G.txt(this, 240, 520, 'Score ' + score, 18, '#fff1d6').setDepth(1100);
    this.time.delayedCall(4200, () => JOU.Flow.finishWorld(this, 1));
  }

  lose(msg) {
    if (this.over) return; this.over = true;
    const G = JOU.Gfx, W = 480;
    JOU.Audio.sfx('fail'); if (this.controls) this.controls.setVisible(false);
    this.add.rectangle(W / 2, 427, W, 854, 0x000000, 0.65).setDepth(4000).setInteractive();
    G.panel(this, W / 2, 420, 380, 250, 0x1b1030, 0.97).setDepth(4001);
    G.title(this, W / 2, 350, msg, 26, '#ffd98a', { wordWrap: { width: 330 } }).setDepth(4002);
    G.txt(this, W / 2, 396, 'Chef\'s kiss postponed. Your hearts stay collected!', 15, '#fff1d6', { wordWrap: { width: 320 } }).setDepth(4002);
    G.button(this, W / 2, 462, 240, 50, 'Try Again', () => this.scene.restart()).setDepth(4002);
  }
});

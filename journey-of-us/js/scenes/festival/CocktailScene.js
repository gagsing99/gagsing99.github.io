/** CocktailScene - follow the recipe: glass, ingredients, pour, shake, strain, garnish, serve. */
JOU.register(class CocktailScene extends JOU.MiniScene {
  constructor() { super('CocktailScene'); }

  create() {
    const G = JOU.Gfx, W = 480;
    this.begin('Festival \u00B7 Cocktail Bar', 'Follow the recipe card to the letter!', []);
    this.ING = {
      orange: { name: 'Orange', col: 0xffa63a, fruit: true }, cran: { name: 'Cranberry', col: 0xd0204a },
      lime: { name: 'Lime', col: 0x9be564, fruit: true }, blue: { name: 'Blue Fizz', col: 0x3aa8ff },
      pine: { name: 'Pineapple', col: 0xffe45a, fruit: true }, coco: { name: 'Coconut', col: 0xfff4e0 }
    };
    this.RECIPES = [
      { name: 'Sunset Smooch', glass: 'highball', steps: ['orange', 'cran', 'lime'], garnish: 'cherry' },
      { name: 'Blue Lagoon Date', glass: 'coupe', steps: ['blue', 'pine', 'coco'], garnish: 'umbrella' },
      { name: 'Zesty Kiss', glass: 'martini', steps: ['lime', 'pine', 'blue'], garnish: 'lime' }
    ];
    this.recipe = Phaser.Utils.Array.GetRandom(this.RECIPES);
    this.pen = 0; this.notes = []; this.stage = 'glass'; this.stageObjs = [];
    this.step = 0; this.fill = 0; this.pouring = false; this.shakes = 0; this.mix = [];
    this.glassType = null; this.glassFill = 0; this.liq = 0xffffff; this.done = false;

    this.drawBar();
    this.drawCard();
    this.buildShaker();
    this.buildGlassSpot();
    this.buildCustomer();
    this.stream = this.add.graphics().setDepth(40);
    G.floatHearts(this, 4, W, 540, 2, 0xff9ac0);

    const up = () => { this.pouring = false; this.down = false; };
    this.input.on('pointerup', up); this.input.on('pointerupoutside', up);
    this.input.on('pointerdown', () => { this.down = true; });
    this.input.on('pointermove', p => this.onMove(p));
    this.input.on('drag', (p, o, x, y) => { if (o.isGarnish) o.setPosition(x, y); });
    this.input.on('dragend', (p, o) => { if (o.isGarnish) this.dropGarnish(o); });
    const kb = this.input.keyboard;
    if (kb) kb.on('keydown-SPACE', () => { if (this.stage === 'pour') this.pouring = true; else if (this.stage === 'shake') this.shakeOnce(); });
    if (kb) kb.on('keyup-SPACE', () => { this.pouring = false; });

    this.enterStage('glass');
    JOU.Dialogue.say(this, 'Bartender Beau: "Read the card, then make magic. No pressure."', 'sys', 3000);
  }

  // ------------------------------------------------------------- scenery
  drawBar() {
    const G = JOU.Gfx, W = 480, g = this.add.graphics();
    g.fillGradientStyle(0x1a0d3a, 0x1a0d3a, 0x5a1f5a, 0x5a1f5a, 1).fillRect(0, 0, W, 854);
    g.fillStyle(0x2a1245, 1).fillRect(0, 240, W, 260);
    // back shelf with bottles
    g.fillStyle(0x4a2a3a, 1).fillRect(20, 330, 440, 8);
    const cols = [0xffa63a, 0xd0204a, 0x9be564, 0x3aa8ff, 0xffe45a, 0xfff4e0, 0xb08cff];
    for (let i = 0; i < 12; i++) {
      const x = 40 + i * 36, c = cols[i % cols.length];
      g.fillStyle(c, 0.55).fillRoundedRect(x - 8, 294, 16, 36, 4).fillRect(x - 3, 282, 6, 14);
    }
    // neon sign
    const sign = G.title(this, 240, 270, 'BAR', 34, '#ff7ad9', { stroke: '#ff2ab4', strokeThickness: 2 }).setAlpha(0.9);
    this.tweens.add({ targets: sign, alpha: 0.45, duration: 700, yoyo: true, repeat: -1 });
    // counter
    g.fillStyle(0x6a3a2a, 1).fillRect(0, 500, W, 30).fillStyle(0x8a5a3a, 1).fillRect(0, 500, W, 6).fillStyle(0x24103a, 1).fillRect(0, 530, W, 324);
    // string lights
    for (let i = 0; i < 12; i++) {
      const l = this.add.image(20 + i * 40, 226 + Math.sin(i * 0.8) * 8, 'glow').setScale(0.3).setTint([0xffd34d, 0xff6b81, 0x7ad0ff][i % 3]).setDepth(2);
      this.tweens.add({ targets: l, alpha: 0.3, duration: 600 + i * 40, yoyo: true, repeat: -1 });
    }
  }

  drawCard() {
    const G = JOU.Gfx, r = this.recipe;
    G.panel(this, 240, 160, 456, 96, 0xfff1d6, 0.97).setDepth(10);
    G.txt(this, 240, 128, 'RECIPE: ' + r.name, 17, '#6a1f35', { fontStyle: 'bold' }).setDepth(11);
    const gl = { highball: 'tall glass', coupe: 'coupe glass', martini: 'martini glass' }[r.glass];
    this.cardSteps = [];
    G.txt(this, 90, 150, '1. ' + gl, 12, '#4a2a3a', { fontStyle: 'bold' }).setDepth(11);
    const parts = r.steps.map(s => this.ING[s].name);
    this.cardTxt = G.txt(this, 240, 172, 'Pour: ' + parts.join(' \u2192 ') + '   |   Fill ~65%', 13, '#4a2a3a').setDepth(11);
    G.txt(this, 240, 192, 'Shake it, strain it, garnish: ' + { cherry: 'cherry', umbrella: 'umbrella', lime: 'lime wheel' }[r.garnish], 13, '#4a2a3a').setDepth(11);
  }

  buildShaker() {
    this.shaker = this.add.container(130, 430).setDepth(20);
    this.shLiq = this.add.graphics();
    const b = this.add.graphics();
    b.fillStyle(0x000000, 0.25).fillEllipse(0, 64, 80, 12);
    b.fillStyle(0xc8d0dc, 0.35).fillPoints([{ x: -35, y: -55 }, { x: 35, y: -55 }, { x: 28, y: 55 }, { x: -28, y: 55 }], true);
    this.shBody = b;
    const top = this.add.graphics();
    top.lineStyle(3, 0xe8eef8, 1).strokePoints([{ x: -35, y: -55 }, { x: 35, y: -55 }, { x: 28, y: 55 }, { x: -28, y: 55 }], true);
    top.fillStyle(0xdfe6f2, 1).fillRoundedRect(-32, -72, 64, 20, 6).fillRoundedRect(-14, -88, 28, 18, 6);
    top.fillStyle(0xffffff, 0.5).fillRect(-26, -68, 6, 12);
    this.shaker.add([b, this.shLiq, top]);
    this.shaker.top = top;
  }

  drawShaker() {
    const g = this.shLiq.clear(), h = 108 * this.fill;
    if (h < 1) return;
    const y0 = 55, y1 = 55 - h, hw = y => 28 + (55 - y) * (7 / 110);
    g.fillStyle(this.liq, 0.9).fillPoints([{ x: -hw(y0), y: y0 }, { x: hw(y0), y: y0 }, { x: hw(y1), y: y1 }, { x: -hw(y1), y: y1 }], true);
    g.fillStyle(0xffffff, 0.25).fillRect(-hw(y1) + 4, y1, hw(y1) * 2 - 8, 3);
  }

  buildGlassSpot() {
    this.glassC = this.add.container(330, 450).setDepth(20);
    this.glassG = this.add.graphics();
    this.glassC.add(this.glassG);
    this.glassC.setVisible(false);
  }

  glassShape(type) {
    return {
      highball: { top: -50, bot: 50, w: y => 24 - (y + 50) * 0.04, stem: false },
      coupe: { top: -30, bot: 20, w: y => 44 * Math.sqrt(Math.max(0, 1 - Math.pow((y + 30) / 50, 2))), stem: true },
      martini: { top: -30, bot: 20, w: y => 46 * (20 - y) / 50, stem: true }
    }[type];
  }

  drawGlassOn(g, type, fill, color, cx, cy, sc) {
    const s = this.glassShape(type), pts = [];
    const sample = (a, b) => { const r = []; for (let i = 0; i <= 12; i++) { const y = a + (b - a) * i / 12; r.push(y); } return r; };
    const ys = sample(s.top, s.bot);
    const P = (x, y) => ({ x: cx + x * sc, y: cy + y * sc });
    if (fill > 0.01) {
      const lvl = s.bot - (s.bot - s.top) * 0.88 * fill;
      const ys2 = sample(lvl, s.bot), poly = [];
      ys2.forEach(y => poly.push(P(-s.w(y), y))); ys2.slice().reverse().forEach(y => poly.push(P(s.w(y), y)));
      g.fillStyle(color, 0.9).fillPoints(poly, true);
      g.fillStyle(0xffffff, 0.3).fillRect(cx - s.w(lvl) * sc, cy + lvl * sc, s.w(lvl) * 2 * sc, 2);
    }
    g.lineStyle(3, 0xe8f4ff, 0.9);
    g.beginPath(); ys.forEach((y, i) => { const p = P(-s.w(y), y); i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y); }); g.strokePath();
    g.beginPath(); ys.forEach((y, i) => { const p = P(s.w(y), y); i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y); }); g.strokePath();
    const a = P(-s.w(s.bot), s.bot), b = P(s.w(s.bot), s.bot);
    g.lineBetween(a.x, a.y, b.x, b.y);
    g.lineStyle(3, 0xe8f4ff, 0.9).lineBetween(cx - s.w(s.top) * sc, cy + s.top * sc, cx + s.w(s.top) * sc, cy + s.top * sc);
    if (s.stem) { g.lineStyle(4, 0xe8f4ff, 0.9).lineBetween(cx, cy + s.bot * sc, cx, cy + 50 * sc); g.fillStyle(0xe8f4ff, 0.8).fillEllipse(cx, cy + 52 * sc, 50 * sc, 8 * sc); }
    g.fillStyle(0xffffff, 0.2).fillRect(cx - s.w(s.top) * sc * 0.7, cy + s.top * sc + 4, 4, (s.bot - s.top) * sc * 0.4);
  }

  redrawGlass() {
    this.glassG.clear();
    if (!this.glassType) return;
    this.drawGlassOn(this.glassG, this.glassType, this.glassFill, this.liq, 0, 0, 1.25);
  }

  buildCustomer() {
    const g = this.add.graphics().setDepth(5);
    this.custX = 400; this.custY = 420;
    g.fillStyle(0x120824, 1).fillCircle(400, 380, 26).fillRoundedRect(366, 405, 68, 100, { tl: 30, tr: 30, bl: 0, br: 0 });
    g.fillStyle(0x6a4a8a, 0.4).lineStyle(2, 0x9a7aca, 0.4).strokeCircle(400, 380, 26);
    this.custFace = this.add.graphics().setDepth(6);
    this.custFace.fillStyle(0xfff1d6, 1).fillCircle(391, 378, 3).fillCircle(409, 378, 3);
    this.custBubble = JOU.Gfx.txt(this, 400, 342, 'Thirsty...', 13, '#fff1d6', { fontStyle: 'italic' }).setDepth(7);
  }

  // ---------------------------------------------------------------- stages
  ui(o) { this.stageObjs.push(o); return o; }
  clearStage() { this.stageObjs.forEach(o => o.destroy()); this.stageObjs = []; }

  enterStage(s) {
    this.stage = s; this.clearStage();
    const G = JOU.Gfx;
    const label = t => this.ui(G.txt(this, 240, 570, t, 16, '#f6c35b', { fontStyle: 'bold', wordWrap: { width: 440 } }).setDepth(30));
    if (s === 'glass') {
      this.hud.setObjective('Step 1: pick the right glass');
      label('Which glass does the recipe need?');
      ['highball', 'coupe', 'martini'].forEach((t, i) => {
        const x = 90 + i * 150, y = 690;
        const g = this.ui(this.add.graphics().setDepth(30));
        g.fillStyle(0x3a2060, 0.9).fillRoundedRect(x - 60, y - 80, 120, 170, 16);
        this.drawGlassOn(g, t, 0, 0, x, y - 5, 1.1);
        this.ui(G.txt(this, x, y + 75, t, 12, '#fff1d6', { fontStyle: 'bold' }).setDepth(31));
        const z = this.ui(this.add.zone(x, y, 120, 170).setDepth(32).setInteractive({ useHandCursor: true }));
        z.on('pointerdown', () => this.pickGlass(t));
      });
    } else if (s === 'ingredients') {
      this.hud.setObjective('Step 2: tap ingredient ' + (this.step + 1) + ' of 3');
      label('Tap the ingredients IN ORDER');
      Object.keys(this.ING).forEach((k, i) => {
        const x = 90 + (i % 3) * 150, y = 640 + Math.floor(i / 3) * 110, ing = this.ING[k];
        const g = this.ui(this.add.graphics().setDepth(30));
        g.fillStyle(0x3a2060, 0.9).fillRoundedRect(x - 62, y - 46, 124, 100, 14);
        if (ing.fruit) { g.fillStyle(ing.col, 1).fillCircle(x, y - 8, 20).lineStyle(2, 0xffffff, 0.5).strokeCircle(x, y - 8, 20).lineBetween(x - 20, y - 8, x + 20, y - 8).lineBetween(x, y - 28, x, y + 12); g.fillStyle(0x4aa43a, 1).fillEllipse(x + 10, y - 30, 14, 7); }
        else { g.fillStyle(ing.col, 0.95).fillRoundedRect(x - 14, y - 22, 28, 34, 6).fillRect(x - 6, y - 36, 12, 16); g.fillStyle(0xffffff, 0.6).fillRoundedRect(x - 10, y - 12, 20, 12, 3); g.fillStyle(0xffffff, 0.3).fillRect(x - 10, y - 20, 4, 28); }
        this.ui(G.txt(this, x, y + 34, ing.name, 13, '#fff1d6', { fontStyle: 'bold' }).setDepth(31));
        const z = this.ui(this.add.zone(x, y, 124, 100).setDepth(32).setInteractive({ useHandCursor: true }));
        z.on('pointerdown', () => this.pickIng(k, x, y - 10));
      });
    } else if (s === 'pour') {
      this.hud.setObjective('Step 3: hold to pour, stop in the green zone');
      label('HOLD to pour \u2013 release in the green zone!');
      this.meter = this.ui(this.add.graphics().setDepth(30));
      const btn = this.ui(G.button(this, 240, 740, 260, 64, 'HOLD TO POUR', () => { }, { size: 22, color: 0x2d7a4a }).setDepth(33));
      btn.on('pointerdown', () => { this.pouring = true; });
      btn.off('pointerover'); btn.off('pointerout');
      this.drawMeter();
    } else if (s === 'shake') {
      this.hud.setObjective('Step 4: shake it! Tap or swipe fast');
      label('SHAKE IT! Tap the button or swipe');
      this.shakeBar = this.ui(this.add.graphics().setDepth(30));
      const btn = this.ui(G.button(this, 240, 740, 260, 64, 'SHAKE!', () => this.shakeOnce(), { size: 24, color: 0xc0392b }).setDepth(33));
      this.drawShakeBar();
    } else if (s === 'strain') {
      this.hud.setObjective('Step 5: pour into the glass');
      label('Strain it into the glass!');
      this.ui(G.button(this, 240, 740, 260, 64, 'POUR', () => this.strain(), { size: 22, color: 0x2d7a9a }).setDepth(33));
    } else if (s === 'garnish') {
      this.hud.setObjective('Step 6: drag the garnish onto the glass');
      label('Drag the right garnish onto the drink');
      ['cherry', 'umbrella', 'lime'].forEach((k, i) => {
        const x = 90 + i * 150, y = 690;
        const g = this.ui(this.add.graphics().setDepth(30));
        g.fillStyle(0x3a2060, 0.9).fillRoundedRect(x - 60, y - 60, 120, 130, 16);
        this.ui(G.txt(this, x, y + 50, { cherry: 'Cherry', umbrella: 'Umbrella', lime: 'Lime wheel' }[k], 12, '#fff1d6', { fontStyle: 'bold' }).setDepth(31));
        const it = this.ui(this.add.container(x, y - 8).setDepth(60).setSize(70, 70));
        const gg = this.add.graphics(); this.drawGarnish(gg, k); it.add(gg);
        it.kind = k; it.home = { x, y: y - 8 }; it.isGarnish = true;
        it.setInteractive({ draggable: true, useHandCursor: true });
        this.input.setDraggable(it);
      });
    }
  }

  drawGarnish(g, k) {
    if (k === 'cherry') { g.lineStyle(3, 0x4a8a3a, 1).beginPath().arc(8, -20, 22, Math.PI * 0.55, Math.PI * 1.1).strokePath(); g.fillStyle(0xd0102a, 1).fillCircle(-2, 6, 14).fillStyle(0xffffff, 0.5).fillCircle(-7, 1, 4); }
    else if (k === 'umbrella') { g.fillStyle(0xff5d7a, 1).fillTriangle(-26, -2, 26, -2, 0, -28); g.fillStyle(0xffd34d, 1).fillTriangle(-6, -2, 6, -2, 0, -28); g.lineStyle(3, 0x6a4a2a, 1).lineBetween(0, -28, 0, 26); }
    else { g.fillStyle(0x9be564, 1).fillCircle(0, 0, 22).fillStyle(0xe8ffb0, 1).fillCircle(0, 0, 17); g.lineStyle(2, 0x9be564, 1); for (let i = 0; i < 6; i++) g.lineBetween(0, 0, Math.cos(i * 1.047) * 17, Math.sin(i * 1.047) * 17); g.lineStyle(3, 0x9be564, 1).lineBetween(0, -2, 20, -22); }
  }

  // --------------------------------------------------------------- actions
  pickGlass(t) {
    if (this.stage !== 'glass') return;
    this.glassType = t; this.glassC.setVisible(true); this.redrawGlass();
    this.glassC.setScale(0.1); this.tweens.add({ targets: this.glassC, scale: 1, duration: 300, ease: 'Back.out' });
    JOU.Audio.sfx('ding');
    if (t !== this.recipe.glass) { this.penalise(0.5, 'wrong glass'); this.say('That is not the glass on the card! Presentation, darling...'); }
    else this.say('Perfect glass. Chef-level taste.');
    this.markCard();
    this.enterStage('ingredients');
  }

  pickIng(k, x, y) {
    if (this.stage !== 'ingredients') return;
    const ing = this.ING[k];
    if (k !== this.recipe.steps[this.step]) {
      this.penalise(0.5, 'wrong ingredient');
      JOU.Audio.sfx('funny');
      this.say(Phaser.Utils.Array.GetRandom(['Ew. Did you just put ' + ing.name + ' in there? Out of order?!', 'The cocktail gasps. That was not on the card.', ing.name + '? Bold. Wrong, but bold.']));
      this.cameras.main.shake(120, 0.004);
      return;
    }
    this.step++; this.mix.push(ing.col); this.markCard();
    JOU.Audio.sfx('pour');
    // droplets fly into the shaker
    for (let i = 0; i < 6; i++) {
      const d = this.add.image(x, y, 'drop').setTint(ing.col).setDepth(40).setScale(0.8);
      this.tweens.add({ targets: d, x: this.shaker.x + Phaser.Math.Between(-12, 12), y: this.shaker.y - 60, duration: 420, delay: i * 50, ease: 'Cubic.in', onComplete: () => { d.destroy(); } });
    }
    this.mixColor(); this.fill = Math.min(0.3, this.fill + 0.1);
    this.drawShaker();
    JOU.Gfx.burst(this, this.shaker.x, this.shaker.y - 60, ing.col, 6);
    if (this.step >= 3) {
      this.fill = 0; this.drawShaker();
      this.time.delayedCall(500, () => this.enterStage('pour'));
      this.say('Recipe recalled. Now, the pouring ritual.');
    } else this.hud.setObjective('Step 2: tap ingredient ' + (this.step + 1) + ' of 3');
  }

  mixColor() {
    const n = this.mix.length; let r = 0, g = 0, b = 0;
    this.mix.forEach(c => { r += (c >> 16) & 255; g += (c >> 8) & 255; b += c & 255; });
    this.liq = (Math.round(r / n) << 16) | (Math.round(g / n) << 8) | Math.round(b / n);
  }

  markCard() {
    const done = this.step;
    this.cardTxt.setColor(done >= 3 ? '#1f7a3a' : '#4a2a3a');
  }

  penalise(n, why) { this.pen += n; this.notes.push(why); }
  say(t) { JOU.Dialogue.say(this, t, 'him', 2400); }

  drawMeter() {
    const g = this.meter.clear(), x = 380, y = 580, h = 130, w = 30;
    g.fillStyle(0x14091f, 0.9).fillRoundedRect(x - 4, y - 4, w + 8, h + 8, 8);
    g.fillStyle(0x2fb55a, 0.9).fillRect(x, y + h * (1 - 0.78), w, h * (0.78 - 0.55));
    g.fillStyle(this.liq, 1).fillRect(x, y + h * (1 - this.fill), w, h * this.fill);
    g.lineStyle(2, 0xffffff, 0.8).strokeRect(x, y, w, h);
  }

  drawShakeBar() {
    const f = Math.min(1, this.shakes / 16), g = this.shakeBar.clear();
    g.fillStyle(0x14091f, 0.9).fillRoundedRect(60, 600, 360, 28, 14);
    g.fillStyle(0xffd34d, 1).fillRoundedRect(64, 604, Math.max(8, 352 * f), 20, 10);
  }

  onMove(p) {
    if (this.stage !== 'shake' || !p.isDown || p.y < 130) return;
    const d = Math.hypot(p.x - p.prevPosition.x, p.y - p.prevPosition.y);
    this.swipeAcc = (this.swipeAcc || 0) + d;
    if (this.swipeAcc > 70) { this.swipeAcc = 0; this.shakeOnce(); }
  }

  shakeOnce() {
    if (this.stage !== 'shake') return;
    this.shakes++;
    JOU.Audio.sfx('shake');
    this.tweens.add({ targets: this.shaker, angle: { from: -18 + (this.shakes % 2) * 36, to: 0 }, y: { from: 410, to: 430 }, duration: 110 });
    JOU.Gfx.burst(this, this.shaker.x, this.shaker.y - 20, this.liq, 3);
    this.drawShakeBar();
    if (this.shakes >= 16) {
      this.stage = 'busy';
      JOU.Audio.sfx('ding'); this.say('Shaken, not stirred. Very suave.');
      this.time.delayedCall(500, () => this.enterStage('strain'));
    }
  }

  strain() {
    if (this.stage !== 'strain') return;
    this.stage = 'busy'; this.clearStage();
    const startFill = this.fill, gTarget = Math.min(0.92, 0.45 + startFill * 0.55);
    const sx = this.shaker.x, sy = this.shaker.y, tx = this.glassC.x - 60, ty = this.glassC.y - 120;
    JOU.Audio.sfx('pour');
    this.tweens.add({ targets: this.shaker, x: tx, y: ty, angle: 105, duration: 450, ease: 'Sine.inOut', onComplete: () => {
      const o = { v: 0 };
      this.tweens.add({ targets: o, v: 1, duration: 1100, onUpdate: () => {
        this.fill = startFill * (1 - o.v); this.glassFill = gTarget * o.v;
        this.drawShaker(); this.redrawGlass();
        this.stream.clear().fillStyle(this.liq, 0.9).fillRect(tx + 36, ty + 22, 5, this.glassC.y - 30 - ty - 22 - 20 * this.glassFill);
      }, onComplete: () => {
        this.stream.clear(); this.fill = 0; this.drawShaker();
        this.tweens.add({ targets: this.shaker, x: sx, y: sy, angle: 0, duration: 450, ease: 'Sine.inOut' });
        this.bubbles(); JOU.Audio.sfx('splash');
        this.time.delayedCall(350, () => this.enterStage('garnish'));
      } });
    } });
  }

  bubbles() {
    for (let i = 0; i < 8; i++) {
      const b = this.add.circle(this.glassC.x + Phaser.Math.Between(-18, 18), this.glassC.y + 10, Phaser.Math.Between(2, 4), 0xffffff, 0.6).setDepth(30);
      this.tweens.add({ targets: b, y: this.glassC.y - 50, alpha: 0, duration: 900, delay: i * 90, onComplete: () => b.destroy() });
    }
  }

  dropGarnish(o) {
    if (this.stage !== 'garnish') return;
    const d = Math.hypot(o.x - this.glassC.x, o.y - (this.glassC.y - 30));
    if (d > 90) { this.tweens.add({ targets: o, x: o.home.x, y: o.home.y, duration: 220, ease: 'Back.out' }); return; }
    this.stage = 'busy';
    o.disableInteractive();
    this.tweens.add({ targets: o, x: this.glassC.x + 10, y: this.glassC.y - 70, scale: 0.9, duration: 220, ease: 'Back.out' });
    JOU.Audio.sfx('pop'); JOU.Gfx.burst(this, this.glassC.x, this.glassC.y - 60, 0xffe9a0, 12);
    this.garnishObj = o; this.stageObjs = this.stageObjs.filter(x => x !== o);
    if (o.kind !== this.recipe.garnish) { this.penalise(0.5, 'wrong garnish'); this.say('A ' + o.kind + '? The card said otherwise... still cute.'); }
    this.stageObjs.forEach(x => { if (x.isGarnish) x.setVisible(false); });
    this.time.delayedCall(700, () => this.serve());
  }

  serve() {
    this.clearStage();
    const G = JOU.Gfx, stars = Phaser.Math.Clamp(Math.round(5 - this.pen), 1, 5);
    this.hud.setObjective('Serving...');
    this.tweens.add({ targets: [this.glassC, this.garnishObj], x: '+=60', duration: 600, ease: 'Sine.inOut' });
    this.time.delayedCall(700, () => {
      this.custFace.clear().fillStyle(0xfff1d6, 1);
      if (stars >= 3) { this.custFace.fillCircle(391, 378, 3).fillCircle(409, 378, 3); this.custFace.lineStyle(2, 0xfff1d6, 1).beginPath().arc(400, 384, 8, 0.2, Math.PI - 0.2).strokePath(); }
      else { this.custFace.fillCircle(391, 378, 3).fillCircle(409, 378, 3); this.custFace.lineStyle(2, 0xfff1d6, 1).beginPath().arc(400, 398, 8, Math.PI + 0.3, -0.3).strokePath(); }
      const lines = ['Disaster. Delicious disaster.', 'Drinkable. Barely.', 'Not bad! I would tip.', 'Wow. Barista goals!', 'PERFECT. Marry this bartender!'];
      this.custBubble.setText(lines[stars - 1]).setWordWrapWidth(150);
      JOU.Audio.sfx(stars >= 3 ? 'heart' : 'funny');
      for (let i = 0; i < 5; i++) {
        const s = this.add.image(120 + i * 60, 600, 'star').setDepth(60).setScale(0).setTint(i < stars ? 0xffffff : 0x555555);
        this.tweens.add({ targets: s, scale: 1.4, duration: 300, delay: i * 250, ease: 'Back.out', onStart: () => { if (i < stars) { JOU.Audio.sfx('star'); JOU.Gfx.burst(this, s.x, s.y, 0xfff3a0, 8); } } });
      }
      this.time.delayedCall(5 * 250 + 700, () => {
        if (stars >= 3) this.finish(true, stars + ' stars! Cheers, gorgeous!', stars * 20);
        else this.finish(false, 'Only ' + stars + ' star' + (stars > 1 ? 's' : '') + '. Needs 3!');
      });
    });
  }

  update(time, delta) {
    if (this.stage !== 'pour') return;
    if (this.pouring) {
      this.pourStarted = true;
      this.fill = Math.min(1, this.fill + delta / 1000 * 0.42);
      this.drawShaker(); this.drawMeter();
      const bx = this.shaker.x, by = this.shaker.y - 150;
      this.stream.clear().fillStyle(this.liq, 0.9).fillRect(bx - 3, by, 6, this.shaker.y + 55 - 108 * this.fill - by);
      this.stream.fillStyle(0xdddddd, 1).fillRoundedRect(bx - 16, by - 50, 32, 50, 6);
      if (Math.random() < 0.15) JOU.Audio.sfx('pour');
      if (this.fill >= 1) this.endPour();
    } else if (this.pourStarted) this.endPour();
  }

  endPour() {
    this.stream.clear(); this.pouring = false; this.pourStarted = false;
    const f = this.fill;
    if (f >= 0.55 && f <= 0.78) { this.say('A pour worthy of a poet.'); JOU.Audio.sfx('ding'); }
    else if (f < 0.55) { this.penalise(1, 'underfilled'); this.say('Stingy pour! That is a thimble of cocktail.'); JOU.Audio.sfx('funny'); }
    else { this.penalise(1, 'overfilled'); this.say('Whoa, overflow! The counter is now sticky.'); JOU.Audio.sfx('splash'); }
    this.stage = 'busy';
    this.time.delayedCall(600, () => { this.shakes = 0; this.enterStage('shake'); });
  }
});

/** PizzaScene - drag toppings onto a pizza, bake it, and impress (or horrify) the chef. */
JOU.register(class PizzaScene extends JOU.MiniScene {
  constructor() { super('PizzaScene'); }

  create() {
    const G = JOU.Gfx, W = 480;
    this.begin('Festival \u00B7 Pizza Booth', 'Drag toppings onto the pizza, then Bake!', []);
    this.cx = 240; this.cy = 372; this.R = 108;
    this.round = 0; this.retries = 1; this.scores = [];
    this.placed = []; this.busy = false; this.dragItem = null;

    // kitchen backdrop
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x3a1530, 0x3a1530, 0x7a2f3a, 0x7a2f3a, 1).fillRect(0, 0, W, 854);
    bg.fillStyle(0xffffff, 0.05);
    for (let y = 0; y < 560; y += 40) for (let x = (y / 40 % 2) * 20; x < W; x += 40) bg.fillRect(x, y, 38, 38);
    bg.fillStyle(0x2a1020, 1).fillRect(0, 548, W, 10);
    G.floatHearts(this, 4, W, 560, 1, 0xff9ac0);

    // wooden board
    const board = this.add.graphics().setDepth(2);
    board.fillStyle(0x000000, 0.3).fillCircle(this.cx + 4, this.cy + 8, this.R + 22);
    board.fillStyle(0x9a6a3a, 1).fillCircle(this.cx, this.cy, this.R + 20).fillStyle(0xb98450, 1).fillCircle(this.cx, this.cy, this.R + 14);

    this.defs = this.toppingDefs();
    this.buildTray();
    this.buildOrderCard();
    this.buildChef();
    this.bakeBtn = G.button(this, 240, 812, 220, 50, 'Bake!', () => this.bake(), { size: 22, color: 0xc0392b }).setDepth(50);

    this.input.on('pointermove', p => this.moveDrag(p));
    this.input.on('pointerup', p => this.endDrag(p));
    this.input.on('pointerupoutside', p => this.endDrag(p));
    this.startRound();
    JOU.Dialogue.say(this, 'Chef Marco: "One pizza for the lovely couple. Do not disappoint me!"', 'sys', 3000);
  }

  // ------------------------------------------------------------- definitions
  toppingDefs() {
    const d = {};
    const add = (k, name, weird, draw, layer) => { d[k] = { k, name, weird, draw, layer }; };
    add('sauce', 'Sauce', false, (g, r) => {
      g.fillStyle(0xd0392b, 1).fillCircle(0, 0, r).fillStyle(0xe85a3a, 0.7);
      for (let i = 0; i < 7; i++) g.fillCircle(Math.cos(i * 2.4) * r * 0.55, Math.sin(i * 2.4) * r * 0.55, r * 0.22);
    }, true);
    add('cheese', 'Cheese', false, (g, r) => {
      g.fillStyle(0xffd96a, 0.92).fillCircle(0, 0, r * 0.93).fillStyle(0xfff0a8, 0.8);
      for (let i = 0; i < 9; i++) g.fillCircle(Math.cos(i * 1.9) * r * 0.6, Math.sin(i * 1.9) * r * 0.6, r * 0.2);
      g.fillStyle(0xe8b43a, 0.6).fillCircle(r * 0.2, -r * 0.3, r * 0.1).fillCircle(-r * 0.4, r * 0.2, r * 0.12);
    }, true);
    add('basil', 'Basil', false, g => {
      g.fillStyle(0x2f8f3a, 1).fillEllipse(0, 0, 26, 14).fillStyle(0x5fc25a, 1).fillEllipse(-2, -1, 18, 8);
      g.lineStyle(1.5, 0x1f6a2a, 1).lineBetween(-12, 0, 12, 0);
    });
    add('pepperoni', 'Pepperoni', false, g => {
      g.fillStyle(0xb8281f, 1).fillCircle(0, 0, 14).fillStyle(0xe05a45, 1).fillCircle(-4, -4, 4).fillCircle(5, 3, 3).fillCircle(-3, 6, 2.5);
    });
    add('mushroom', 'Mushroom', false, g => {
      g.fillStyle(0xe8d4b0, 1).fillRect(-4, 0, 8, 12).fillStyle(0xb8946a, 1).fillCircle(0, 0, 13).fillRect(-13, 0, 26, 3).fillStyle(0xe8d4b0, 1).fillRect(-4, 2, 8, 11);
      g.fillStyle(0xd9bf94, 1).fillCircle(-4, -5, 3);
    });
    add('olive', 'Olives', false, g => {
      g.fillStyle(0x2a2a2a, 1).fillCircle(0, 0, 10).fillStyle(0xd9c28a, 1).fillCircle(0, 0, 4).fillStyle(0xffffff, 0.35).fillCircle(-5, -5, 2);
    });
    add('pineapple', 'Pineapple', true, g => {
      g.fillStyle(0xffd23a, 1).fillRoundedRect(-12, -10, 24, 20, 5).lineStyle(2, 0xd9a41a, 1).lineBetween(-12, -2, 12, 4).lineBetween(-4, -10, 4, 10);
      g.fillStyle(0x4aa43a, 1).fillTriangle(-6, -10, 0, -20, 6, -10);
    });
    add('anchovy', 'Anchovy', true, g => {
      g.fillStyle(0x7a8a9a, 1).fillEllipse(-2, 0, 28, 11).fillTriangle(10, 0, 20, -8, 20, 8).fillStyle(0xaab8c6, 1).fillEllipse(-4, -2, 18, 4);
      g.fillStyle(0x111111, 1).fillCircle(-12, -1, 1.6);
    });
    add('gummy', 'Gummy Bears', true, g => {
      g.fillStyle(0xff5d7a, 0.95).fillCircle(0, 2, 10).fillCircle(0, -9, 7).fillCircle(-6, -14, 3.5).fillCircle(6, -14, 3.5).fillStyle(0xffffff, 0.5).fillCircle(-3, 0, 3);
      g.fillStyle(0x222222, 1).fillCircle(-2.5, -10, 1.1).fillCircle(2.5, -10, 1.1);
    });
    add('chocolate', 'Chocolate', true, g => {
      g.fillStyle(0x5a2f1a, 1).fillRoundedRect(-12, -10, 24, 20, 3).lineStyle(1.5, 0x3a1c0e, 1).lineBetween(-12, 0, 12, 0).lineBetween(0, -10, 0, 10);
      g.fillStyle(0xffffff, 0.2).fillRect(-10, -8, 8, 6);
    });
    return d;
  }

  orders() {
    return [
      { name: 'Margherita with extra basil', sub: 'Sauce, cheese and loads of basil. Nothing else!', type: 'classic' },
      { name: "Chef's Wild Surprise", sub: 'Sauce, cheese + the sillier the toppings, the better!', type: 'creative' }
    ];
  }

  // ------------------------------------------------------------------ build
  buildTray() {
    const G = JOU.Gfx;
    G.panel(this, 240, 668, 456, 216, 0x2a1020, 0.9).setDepth(3);
    G.txt(this, 240, 574, 'TOPPING TRAY  \u2013  drag onto the pizza', 12, '#f6c35b', { fontStyle: 'bold' }).setDepth(4);
    const keys = Object.keys(this.defs);
    keys.forEach((k, i) => {
      const x = 62 + (i % 5) * 89, y = 622 + Math.floor(i / 5) * 92, def = this.defs[k];
      const cell = this.add.graphics().setDepth(4);
      cell.fillStyle(def.weird ? 0x5a2a6a : 0x4a2a3a, 0.9).fillRoundedRect(x - 38, y - 30, 76, 84, 12);
      const g = this.add.graphics({ x, y: y - 2 }).setDepth(5);
      def.draw(g, 22);
      if (!def.layer) g.setScale(1.15);
      G.txt(this, x, y + 38, def.name, 11, def.weird ? '#ffb0ff' : '#fff1d6', { fontStyle: 'bold' }).setDepth(5);
      const z = this.add.zone(x, y + 6, 76, 84).setDepth(6).setInteractive({ useHandCursor: true });
      z.on('pointerdown', p => {
        if (this.busy) return;
        this.startDrag(this.makeItem(def, p.x, p.y), p);
      });
    });
  }

  buildOrderCard() {
    const G = JOU.Gfx;
    this.orderPanel = G.panel(this, 240, 152, 456, 84, 0xfff1d6, 0.95).setDepth(3);
    this.orderTitle = G.txt(this, 240, 132, '', 20, '#6a1f35', { fontStyle: 'bold' }).setDepth(4);
    this.orderSub = G.txt(this, 240, 160, '', 14, '#4a2a3a', { wordWrap: { width: 420 } }).setDepth(4);
    this.orderTag = G.txt(this, 240, 182, '', 11, '#c0392b', { fontStyle: 'bold' }).setDepth(4);
  }

  buildChef() {
    const G = JOU.Gfx, g = this.add.graphics().setDepth(6);
    const x = 56, y = 530;
    g.fillStyle(0xffffff, 1).fillRoundedRect(x - 18, y - 76, 36, 30, 12).fillCircle(x - 12, y - 70, 12).fillCircle(x + 12, y - 70, 12).fillCircle(x, y - 78, 13);
    g.fillStyle(0xf3c9a5, 1).fillCircle(x, y - 38, 18);
    g.fillStyle(0xffffff, 1).fillRoundedRect(x - 20, y - 22, 40, 38, 10);
    g.fillStyle(0x2a1a1a, 1).fillCircle(x - 6, y - 40, 2).fillCircle(x + 6, y - 40, 2).fillRoundedRect(x - 12, y - 33, 24, 5, 2);
    g.fillStyle(0xd9392b, 1).fillRect(x - 4, y - 22, 8, 6);
    this.chef = g;
    this.chefBubble = G.txt(this, 268, 507, '', 14, '#fff1d6', { wordWrap: { width: 350 }, fontStyle: 'italic' }).setDepth(6);
    this.chefSay('Drag toppings onto my canvas, please!');
  }

  chefSay(t) {
    this.chefBubble.setText(t);
    this.tweens.add({ targets: this.chefBubble, scale: { from: 1.08, to: 1 }, duration: 200 });
    this.tweens.add({ targets: this.chef, y: { from: -4, to: 0 }, duration: 250 });
  }

  drawBase() {
    this.base = null;
    const g = this.base = this.add.graphics().setDepth(8);
    g.fillStyle(0xe6b56a, 1).fillCircle(this.cx, this.cy, this.R);
    g.fillStyle(0xf2cc84, 1).fillCircle(this.cx, this.cy, this.R - 8);
    g.lineStyle(3, 0xc58a3e, 0.7).strokeCircle(this.cx, this.cy, this.R - 1);
    g.lineStyle(2, 0xd9a85a, 0.5).strokeCircle(this.cx, this.cy, this.R - 14);
  }

  startRound() {
    const o = this.orders()[this.round];
    this.clearPlaced();
    this.drawBase();
    this.orderTitle.setText(o.name); this.orderSub.setText(o.sub);
    this.orderTag.setText('ORDER ' + (this.round + 1) + '/2 \u00B7 ' + (this.retries ? 'retry available' : 'last try!'));
    this.chefSay(this.round ? 'Surprise me! Be bold. Be brave. Be ridiculous.' : 'Simple, classic. Basil, basil, basil.');
    this.busy = false; this.bakeBtn.setVisible(true);
    this.hud.setObjective('Order ' + (this.round + 1) + '/2: ' + o.name);
  }

  clearPlaced() {
    this.placed.forEach(i => i.destroy()); this.placed = [];
    if (this.pizzaC) { this.pizzaC.destroy(); this.pizzaC = null; }
    if (this.tint) { this.tint.destroy(); this.tint = null; }
    if (this.resultUI) { this.resultUI.forEach(o => o.destroy()); this.resultUI = null; }
  }

  // ------------------------------------------------------------------- items
  makeItem(def, x, y) {
    const R = this.R - 12, c = this.add.container(x, y).setDepth(100);
    const g = this.add.graphics(); def.draw(g, R);
    c.add(g); c.def = def;
    if (def.layer) { c.setSize(R * 2, R * 2); c.hit = true; }
    else { c.setSize(46, 46); c.setScale(1.2); }
    if (def.layer) c.setInteractive(new Phaser.Geom.Circle(R, R, R), Phaser.Geom.Circle.Contains);
    else c.setInteractive();
    c.on('pointerdown', p => {
      if (this.busy || this.dragItem) return;
      this.placed = this.placed.filter(i => i !== c);
      this.startDrag(c, p);
    });
    return c;
  }

  startDrag(item, p) {
    this.dragItem = item;
    item.setDepth(120).setAlpha(0.92);
    item.setPosition(p.x, p.y - (item.def.layer ? 0 : 20));
    this.tweens.add({ targets: item, scale: item.def.layer ? 1.04 : 1.4, duration: 90 });
    JOU.Audio.sfx('click');
  }

  moveDrag(p) {
    const it = this.dragItem; if (!it) return;
    it.setPosition(p.x, p.y - (it.def.layer ? 0 : 20));
  }

  endDrag(p) {
    const it = this.dragItem; if (!it) return;
    this.dragItem = null;
    const R = this.R, dx = it.x - this.cx, dy = it.y - this.cy, d = Math.hypot(dx, dy);
    it.setAlpha(1);
    if (d > R + 6) {
      JOU.Audio.sfx('whoosh');
      this.tweens.add({ targets: it, scale: 0, alpha: 0, duration: 160, onComplete: () => it.destroy() });
      return;
    }
    if (it.def.layer) {
      if (this.placed.some(i => i.def.k === it.def.k)) {
        it.destroy(); JOU.Dialogue.pop(this, 'Already ' + (it.def.k === 'sauce' ? 'saucy' : 'cheesy') + '!', '#ffd98a', 300); return;
      }
      it.setPosition(this.cx, this.cy);
      it.setDepth(it.def.k === 'sauce' ? 10 : 12);
    } else {
      const maxR = R - 18, k = d > maxR ? maxR / d : 1;
      it.setPosition(this.cx + dx * k + Phaser.Math.Between(-4, 4), this.cy + dy * k + Phaser.Math.Between(-4, 4));
      it.setAngle(Phaser.Math.Between(-40, 40)).setDepth(20 + this.placed.length);
    }
    this.placed.push(it);
    JOU.Audio.sfx(it.def.layer ? 'pour' : 'pop');
    JOU.Gfx.burst(this, it.x, it.y, 0xfff1d6, 5);
    this.tweens.add({ targets: it, scale: { from: it.def.layer ? 1.08 : 1.6, to: it.def.layer ? 1 : 1 }, duration: 200, ease: 'Back.out' });
    if (it.def.weird) this.chefReact(it.def.k);
  }

  chefReact(k) {
    const m = {
      pineapple: ['Pineapple?! Marco clutches his apron.', 'Sweet AND sour. Like our arguments.'],
      anchovy: ['Anchovies... the brave choice.', 'Smells like the sea. Marco is concerned.'],
      gummy: ['Gummy bears?! Marco needs to sit down.', 'The bears did not consent to this.'],
      chocolate: ['Chocolate pizza? Marco is writing a will.', 'Dessert, but make it dinner.']
    }[k];
    this.chefSay(Phaser.Utils.Array.GetRandom(m));
  }

  // ------------------------------------------------------------------ baking
  counts() {
    const c = {};
    this.placed.forEach(i => { c[i.def.k] = (c[i.def.k] || 0) + 1; });
    return c;
  }

  score() {
    const c = this.counts(), o = this.orders()[this.round], notes = [], defs = this.defs;
    let s = 100, weirdKinds = Object.keys(c).filter(k => defs[k].weird);
    if (o.type === 'classic') {
      if (!c.sauce) { s -= 25; notes.push('No sauce!'); }
      if (!c.cheese) { s -= 25; notes.push('No cheese!'); }
      const b = c.basil || 0;
      if (b < 2) { s -= b ? 15 : 30; notes.push(b ? 'Needs MORE basil (2+).' : 'Where is the basil?'); }
      Object.keys(c).forEach(k => {
        if (['sauce', 'cheese', 'basil'].indexOf(k) < 0) { s -= 12 * Math.min(c[k], 3); notes.push('Unordered ' + defs[k].name.toLowerCase() + '.'); }
      });
      if (c.basil > 8) { s -= 10; notes.push('That is a salad.'); }
    } else {
      s = 0;
      if (c.sauce) s += 20; else notes.push('No sauce!');
      if (c.cheese) s += 20; else notes.push('No cheese!');
      s += Math.min(3, weirdKinds.length) * 20;
      if (weirdKinds.length < 2) notes.push('Needs at least 2 silly toppings.');
      if (weirdKinds.length >= 3) notes.push('Gloriously unhinged!');
    }
    return { s: Phaser.Math.Clamp(Math.round(s), 0, 100), notes, weirdKinds };
  }

  bake() {
    if (this.busy) return;
    if (!this.placed.length) { this.chefSay('An empty base? That is a very expensive plate.'); return; }
    this.busy = true; this.bakeBtn.setVisible(false);
    const G = JOU.Gfx, cx = this.cx, cy = this.cy;
    // merge everything into one container so it can spin as a pizza
    const c = this.pizzaC = this.add.container(cx, cy).setDepth(60);
    c.add(this.base);
    this.base.setPosition(-cx, -cy);
    const items = this.placed.slice().sort((a, b) => a.depth - b.depth);
    items.forEach(i => { i.disableInteractive(); i.setPosition(i.x - cx, i.y - cy); c.add(i); });
    this.chefSay('Into the oven she goes!');
    JOU.Audio.sfx('whoosh');
    this.tweens.add({ targets: c, angle: 720, scale: 1.12, duration: 900, ease: 'Cubic.inOut', onComplete: () => this.oven(c) });
  }

  oven(c) {
    const G = JOU.Gfx, cx = this.cx, cy = this.cy;
    const ov = this.add.container(cx, cy).setDepth(70);
    const g = this.add.graphics();
    g.fillStyle(0x3a3a44, 1).fillRoundedRect(-150, -140, 300, 280, 20).fillStyle(0x4a4a56, 1).fillRoundedRect(-150, -140, 300, 40, 20);
    g.fillStyle(0x15151c, 1).fillRoundedRect(-120, -80, 240, 190, 18).lineStyle(4, 0x8a8a96, 1).strokeRoundedRect(-120, -80, 240, 190, 18);
    for (let i = 0; i < 3; i++) g.fillStyle(0xffd34d, 1).fillCircle(-80 + i * 80, -120, 9);
    ov.add(g); ov.setAlpha(0);
    const glow = this.add.image(cx, cy + 30, 'glow').setTint(0xff7a2a).setScale(3.5).setAlpha(0).setDepth(71);
    this.tweens.add({ targets: ov, alpha: 1, duration: 250 });
    this.tweens.add({ targets: c, scale: 0.7, y: cy + 20, duration: 400 });
    this.tweens.add({ targets: glow, alpha: { from: 0.3, to: 0.9 }, duration: 250, yoyo: true, repeat: 6 });
    JOU.Audio.sfx('sizzle');
    this.time.delayedCall(700, () => JOU.Audio.sfx('sizzle'));
    for (let i = 0; i < 6; i++) this.time.delayedCall(200 + i * 250, () => JOU.Gfx.burst(this, cx - 60 + Math.random() * 120, cy + 10, 0xffb86b, 4));
    this.time.delayedCall(1800, () => {
      JOU.Audio.sfx('ding');
      this.tweens.add({ targets: [ov, glow], alpha: 0, duration: 300, onComplete: () => { ov.destroy(); glow.destroy(); } });
      this.tweens.add({ targets: c, scale: 1, y: cy, duration: 300 });
      const t = this.tint = this.add.graphics().setDepth(61);
      t.fillStyle(0xc2661a, 0.18).fillCircle(cx, cy, this.R);
      this.showResult();
    });
  }

  showResult() {
    const G = JOU.Gfx, r = this.score(), pass = r.s >= 60;
    const ui = this.resultUI = [];
    const panel = G.panel(this, 240, 668, 456, 216, 0x1b1030, 0.97).setDepth(200);
    const big = G.title(this, 240, 604, r.s + ' / 100', 34, pass ? '#b8ff9a' : '#ff9a9a', { stroke: '#2a1538', strokeThickness: 5 }).setDepth(201);
    const note = G.txt(this, 240, 664, r.notes.length ? r.notes.slice(0, 3).join('  ') : 'Chef kiss. Perfection.', 14, '#fff1d6', { wordWrap: { width: 420 } }).setDepth(201);
    ui.push(panel, big, note);
    this.chefSay(pass ? this.passLine(r) : (r.s >= 40 ? 'Hmm. Edible... in an emergency.' : 'Marco drops his spatula. Dramatically.'));
    if (pass) {
      JOU.Audio.sfx('win'); JOU.Gfx.burst(this, 240, 372, 0xffd98a, 24);
      const last = this.round >= 1;
      this.scores.push(r.s);
      ui.push(G.button(this, 240, 735, 240, 50, last ? 'Serve it!' : 'Next order', () => this.next(), { size: 20 }).setDepth(201));
    } else {
      JOU.Audio.sfx('funny');
      if (this.retries > 0) {
        ui.push(G.button(this, 240, 735, 240, 50, 'Remake it (free)', () => { this.retries--; this.startRound(); }, { size: 19 }).setDepth(201));
      } else {
        ui.push(G.button(this, 240, 735, 240, 50, 'Oh no...', () => this.finish(false, 'The chef fainted!'), { size: 20 }).setDepth(201));
      }
    }
  }

  passLine(r) {
    if (r.weirdKinds.length >= 3) return 'This is wrong... and I love it. Customer is delighted!';
    if (this.round === 0) return 'Bellissima! Even the basil is blushing.';
    return 'A masterpiece of chaos! Five stars from the customer.';
  }

  next() {
    if (this.round >= 1) {
      const avg = Math.round(this.scores.reduce((a, b) => a + b, 0) / this.scores.length);
      this.finish(true, 'Chef Marco cries tears of joy!', avg);
      return;
    }
    this.round++; this.retries = 1; this.startRound();
  }
});

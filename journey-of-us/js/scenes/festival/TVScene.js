/** TVScene - "Mystery Screen": guess the made-up TV show from progressively clearer clues. */
JOU.register(class TVScene extends JOU.MiniScene {
  constructor() { super('TVScene'); }

  create() {
    const G = JOU.Gfx, W = 480;
    this.begin('Festival \u00B7 Mystery TV', 'Guess the show from the clues!', []);
    this.shows = [
      {
        title: 'Keeping Up With The Llamas',
        clues: ['A reality show about the most dramatic family on television.', 'The stars are fluffy, long-necked and hum loudly when annoyed.', 'Every episode ends in a spitting argument over the last hay bale.'],
        opts: ['Keeping Up With The Llamas', 'Real Housewives of Sloth Island', 'Planet Earth: Sofa Edition'],
        react: 'Spit-take! They really are the first family of fluff.'
      },
      {
        title: "Grey's Anatomy of a Burrito",
        clues: ['A hospital drama where every patient arrives in tears.', 'The patient is wrapped, stuffed, and extremely saucy.', 'The surgeons argue about how much guac is too much guac.'],
        opts: ['Law & Order: Snack Victims Unit', "Grey's Anatomy of a Burrito", 'Breaking Bread'],
        react: 'Code Guac! Everybody scrub in.'
      },
      {
        title: 'Binge Watchers Anonymous',
        clues: ['A game show filmed entirely on one sofa.', 'Contestants must say "just one more episode" without lying.', 'The prize is the remote. Winner stays awake till the credits.'],
        opts: ['Love Island: Laundry Edition', 'The Bachelor: Pizza Slice', 'Binge Watchers Anonymous'],
        react: 'Sounds exactly like our Friday nights.'
      }
    ];
    this.idx = 0; this.correct = 0; this.points = 0; this.locked = false;
    this.buildTV();
    this.info = G.txt(this, 240, 478, '', 16, '#fff6e0', { fontStyle: 'bold' }).setDepth(30);
    this.revealBtn = G.button(this, 240, 778, 320, 54, 'Reveal next clue', () => this.reveal(), { size: 18, color: 0x4a2c6a }).setDepth(30);
    this.ansBtns = [];
    this.noiseT = this.time.addEvent({ delay: 70, loop: true, callback: () => this.drawNoise() });
    JOU.Dialogue.say(this, 'Channel surfing! Guess early for more points.', 'her', 2600);
    this.loadShow();
  }

  buildTV() {
    const G = JOU.Gfx, W = 480;
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x1d1238, 0x1d1238, 0x4a2250, 0x4a2250, 1).fillRect(0, 0, W, 854);
    // cosy living room
    bg.fillStyle(0x2a1a40, 1).fillRect(0, 470, W, 384);
    bg.fillStyle(0xffffff, 0.04);
    for (let i = 0; i < 10; i++) bg.fillRect(0, 110 + i * 36, W, 2);
    // sofa silhouettes at the very bottom edge hint
    bg.fillStyle(0x5a2a4a, 1).fillRoundedRect(30, 820, 420, 60, 24);
    G.floatHearts(this, 4, W, 460, 1, 0xff9ac0);
    // antenna
    const an = this.add.graphics().setDepth(4);
    an.lineStyle(4, 0xc8c8d0, 1).lineBetween(240, 160, 180, 118).lineBetween(240, 160, 300, 122);
    an.fillStyle(0xc8c8d0, 1).fillCircle(180, 118, 4).fillCircle(300, 122, 4);
    this.antenna = an;
    // TV body
    this.tvC = this.add.container(0, 0).setDepth(5);
    const b = this.add.graphics();
    b.fillStyle(0x000000, 0.35).fillRoundedRect(46, 168, 392, 316, 28);
    b.fillStyle(0x7a4a2a, 1).fillRoundedRect(40, 160, 392, 316, 28);
    b.fillStyle(0x9a6a3a, 1).fillRoundedRect(46, 166, 380, 14, 8);
    b.fillStyle(0x1a1a1a, 1).fillRoundedRect(60, 176, 360, 236, 22);
    b.fillStyle(0x3a2a1a, 1);
    // dials & speaker grille
    b.fillStyle(0xd9b86a, 1).fillCircle(120, 442, 15).fillCircle(170, 442, 15);
    b.lineStyle(3, 0x5a3a1a, 1).lineBetween(120, 442, 126, 432).lineBetween(170, 442, 164, 432);
    b.fillStyle(0x3a2a1a, 1);
    for (let i = 0; i < 7; i++) b.fillRoundedRect(250 + i * 24, 428, 14, 30, 6);
    b.fillStyle(0xff4d4d, 1).fillCircle(400, 442, 5);
    this.tvC.add(b);
    // screen layers
    this.screenBg = this.add.graphics().setDepth(6);
    this.noise = this.add.graphics().setDepth(8);
    this.scan = this.add.graphics().setDepth(9);
    this.scan.fillStyle(0x000000, 0.22);
    for (let y = 184; y < 408; y += 4) this.scan.fillRect(72, y, 336, 1.5);
    this.scan.fillStyle(0xffffff, 0.05).fillRoundedRect(76, 182, 328, 40, 16);
    const glow = this.add.image(240, 290, 'glow').setScale(6, 4).setTint(0x7ad0ff).setAlpha(0.18).setDepth(4);
    this.tweens.add({ targets: glow, alpha: 0.32, duration: 900, yoyo: true, repeat: -1 });
    this.screenBg.fillGradientStyle(0x1c3a58, 0x1c3a58, 0x0e1f33, 0x0e1f33, 1).fillRoundedRect(68, 182, 344, 224, 18);
    this.clueTxts = [0, 1].map(() => JOU.Gfx.txt(this, 240, 296, '', 17, '#bff3ff', { wordWrap: { width: 300 }, lineSpacing: 6, fontStyle: 'bold' }).setDepth(7));
    this.clueTxts[1].setColor('#ff7ad9').setAlpha(0.5);
    this.clueTxts[0].setAlpha(1);
    this.badge = JOU.Gfx.txt(this, 100, 196, '', 11, '#ffe27a', { fontStyle: 'bold' }).setOrigin(0, 0.5).setDepth(10);
  }

  drawNoise() {
    const g = this.noise.clear();
    const lvl = this.answered ? 0.0 : [0.55, 0.28, 0.1][Math.min(this.clueN - 1, 2)];
    const n = Math.floor(lvl * 220);
    for (let i = 0; i < n; i++) {
      const x = 70 + Math.floor(Math.random() * 84) * 4, y = 184 + Math.floor(Math.random() * 56) * 4;
      g.fillStyle(Math.random() < 0.5 ? 0xffffff : 0x8aa0b0, 0.45).fillRect(x, y, 4, 4);
    }
    if (!this.answered && Math.random() < 0.3 * lvl * 2) g.fillStyle(0xffffff, 0.25).fillRect(70, 184 + Math.random() * 220, 340, 3);
    // soft vignette of blur: ghost text offset shrinks as the picture clears
    const blur = this.answered ? 0 : [4, 1.8, 0.6][Math.min(this.clueN - 1, 2)];
    this.clueTxts[1].setPosition(240 + (Math.random() - 0.5) * blur * 2, this.clueTxts[0].y + (Math.random() - 0.5) * blur);
    this.clueTxts[1].setVisible(blur > 0.1);
    this.clueTxts[0].setAlpha(this.answered ? 1 : [0.7, 0.88, 1][Math.min(this.clueN - 1, 2)]);
  }

  // ------------------------------------------------------------------ flow
  loadShow() {
    const s = this.shows[this.idx];
    this.clueN = 1; this.answered = false; this.locked = false;
    this.ansBtns.forEach(b => b.destroy()); this.ansBtns = [];
    this.badge.setText('CH ' + (3 + this.idx * 4) + '  \u2022  MYSTERY SHOW ' + (this.idx + 1) + '/3');
    this.hud.setObjective('Show ' + (this.idx + 1) + '/3: which show is this?');
    this.showClues();
    const opts = Phaser.Utils.Array.Shuffle(s.opts.slice());
    opts.forEach((o, i) => {
      const b = JOU.Gfx.button(this, 240, 548 + i * 70, 430, 58, o, () => this.guess(o), { size: 17, color: [0x8c1d40, 0x2d4a8a, 0x2d7a5a][i] }).setDepth(30);
      this.ansBtns.push(b);
    });
    this.revealBtn.setVisible(true).label.setText('Reveal next clue (-1 pt)');
    this.updateInfo();
    JOU.Audio.sfx('tick');
  }

  showClues() {
    const s = this.shows[this.idx];
    const txt = s.clues.slice(0, this.clueN).map((c, i) => (i + 1) + '. ' + c).join('\n\n');
    this.clueTxts.forEach(t => t.setText(txt).setY(296));
    this.clueTxts[0].setFontSize(this.clueN >= 3 ? 14 : this.clueN === 2 ? 15 : 17);
    this.clueTxts[1].setFontSize(this.clueTxts[0].style.fontSize);
  }

  updateInfo() {
    this.info.setText('Show ' + (this.idx + 1) + '/3   \u2022   Worth ' + (4 - this.clueN) + ' pt' + (4 - this.clueN > 1 ? 's' : '') + '   \u2022   Score ' + this.points);
  }

  reveal() {
    if (this.locked || this.answered) return;
    if (this.clueN >= 3) { this.revealBtn.setVisible(false); return; }
    this.clueN++; JOU.Audio.sfx('ding');
    this.showClues(); this.updateInfo();
    this.tweens.add({ targets: this.tvC, scale: { from: 1.01, to: 1 }, duration: 150 });
    if (this.clueN >= 3) this.revealBtn.setVisible(false);
    JOU.Gfx.burst(this, 240, 290, 0x7ad0ff, 8);
  }

  guess(o) {
    if (this.locked) return;
    this.locked = true; this.answered = true;
    const s = this.shows[this.idx], ok = o === s.title;
    this.revealBtn.setVisible(false);
    this.ansBtns.forEach(b => { b.disableInteractive(); b.setAlpha(b.label.text === s.title ? 1 : 0.35); });
    this.clueTxts[1].setVisible(false);
    this.clueTxts[0].setFontSize(24).setColor('#ffe27a').setText(s.title);
    if (ok) {
      this.correct++; const p = 4 - this.clueN; this.points += p;
      JOU.Audio.sfx('win'); JOU.Gfx.burst(this, 240, 290, 0xffd98a, 24);
      JOU.Dialogue.pop(this, 'Correct! +' + p, '#b8ff9a', 520);
      JOU.Dialogue.say(this, s.react, 'him', 2400);
    } else {
      JOU.Audio.sfx('funny');
      this.cameras.main.shake(200, 0.007);
      this.tweens.add({ targets: this.tvC, angle: { from: -2, to: 0 }, duration: 300, ease: 'Bounce.out' });
      JOU.Dialogue.pop(this, Phaser.Utils.Array.GetRandom(['Wrong channel!', 'The TV sulks.', 'Static of shame!']), '#ff9a9a', 520);
      JOU.Dialogue.say(this, 'It was "' + s.title + '". ' + JOU.Dialogue.line('wrong'), 'her', 2600);
    }
    this.updateInfo();
    this.time.delayedCall(2600, () => this.nextShow());
  }

  nextShow() {
    this.idx++;
    this.clueTxts[0].setColor('#bff3ff');
    if (this.idx < this.shows.length) { JOU.Audio.sfx('click'); this.loadShow(); return; }
    this.noiseT.remove();
    if (this.correct >= 2) this.finish(true, this.correct + '/3 correct! Couch potato champions!', 60 + this.points * 15);
    else this.finish(false, 'Only ' + this.correct + '/3. Time for more TV nights!');
  }
});

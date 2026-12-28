/**
 * AudioManager - 100% synthesized audio with the Web Audio API (no files, no copyright).
 * Generative background music + per-world ambience, SFX and a cinematic reveal.
 * Everything degrades silently if Web Audio is unavailable.
 */
JOU.Audio = (function () {
  let ctx = null, master, musicBus, sfxBus, ambBus, noiseBuf;
  let muted = JOU.Progress.state.muted;
  let timer = null, step = 0, nextT = 0, current = null, ambNodes = [], ambTimer = null;

  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);

  // chord = [bassMidi, ...arpeggio midi notes]
  const THEMES = {
    menu:     { bpm: 76,  wave: 'triangle', amb: 'night',   prog: [[48, 60, 64, 67, 71], [45, 57, 60, 64, 67], [41, 60, 64, 65, 69], [43, 59, 62, 67, 71]] },
    wine:     { bpm: 84,  wave: 'triangle', amb: 'crickets', prog: [[50, 62, 66, 69, 74], [47, 59, 62, 66, 71], [43, 59, 62, 67, 71], [45, 61, 64, 69, 73]] },
    ramen:    { bpm: 92,  wave: 'sine',     amb: 'rain',    prog: [[45, 60, 64, 69, 72], [41, 57, 60, 65, 69], [48, 60, 64, 67, 72], [43, 59, 62, 67, 74]] },
    travel:   { bpm: 104, wave: 'triangle', amb: 'wind',    prog: [[48, 64, 67, 71, 76], [50, 62, 66, 69, 74], [52, 64, 67, 71, 76], [43, 62, 67, 71, 74]] },
    festival: { bpm: 120, wave: 'square',   amb: 'crowd',   perc: true, prog: [[48, 64, 67, 72, 76], [43, 62, 67, 71, 74], [45, 64, 69, 72, 76], [41, 60, 65, 69, 72]] },
    final:    { bpm: 66,  wave: 'sine',     amb: 'night',   prog: [[45, 60, 64, 69, 72], [41, 57, 60, 65, 69], [48, 60, 64, 67, 72], [43, 59, 62, 67, 71]] }
  };

  function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = muted ? 0 : 0.8; master.connect(ctx.destination);
      musicBus = ctx.createGain(); musicBus.gain.value = 0.35; musicBus.connect(master);
      sfxBus = ctx.createGain(); sfxBus.gain.value = 0.9; sfxBus.connect(master);
      ambBus = ctx.createGain(); ambBus.gain.value = 0.5; ambBus.connect(master);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      if (current) { const c = current; current = null; A.theme(c); }
    } catch (e) { ctx = null; }
  }

  function tone(freq, dur, type, vol, delay, bus, slideTo) {
    if (!ctx || muted) return;
    const t = ctx.currentTime + (delay || 0);
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.2, t + Math.min(0.02, dur / 4));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(bus || sfxBus); o.start(t); o.stop(t + dur + 0.05);
  }
  function noise(dur, ftype, freq, vol, delay, bus, q) {
    if (!ctx || muted) return;
    const t = ctx.currentTime + (delay || 0);
    const s = ctx.createBufferSource(); s.buffer = noiseBuf;
    const f = ctx.createBiquadFilter(); f.type = ftype; f.frequency.value = freq; f.Q.value = q || 1;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(bus || sfxBus); s.start(t); s.stop(t + dur + 0.05);
  }

  // ---- music scheduler ------------------------------------------------
  function schedule() {
    if (!ctx || !current) return;
    const th = THEMES[current], sd = 60 / th.bpm / 2;
    while (nextT < ctx.currentTime + 0.3) {
      const delay = Math.max(0, nextT - ctx.currentTime);
      const chord = th.prog[Math.floor(step / 8) % th.prog.length];
      if (!muted) {
        if (step % 8 === 0) { // pad + bass
          tone(mtof(chord[0] - 12), sd * 7, 'sine', 0.22, delay, musicBus);
          [1, 2, 3].forEach(i => tone(mtof(chord[i]), sd * 8, 'sine', 0.07, delay, musicBus));
        }
        if (step % 2 === 0 || Math.random() < 0.3) {
          const n = chord[1 + ((step * 3 + (step >> 2)) % 4)];
          tone(mtof(n + (step % 16 > 7 ? 12 : 0)), sd * 1.8, th.wave, th.wave === 'square' ? 0.035 : 0.1, delay, musicBus);
        }
        if (th.perc) {
          if (step % 4 === 0) tone(110, 0.12, 'sine', 0.3, delay, musicBus, 40);
          if (step % 2 === 1) noise(0.04, 'highpass', 7000, 0.06, delay, musicBus);
        }
      }
      nextT += sd; step++;
    }
  }

  function stopAmbience() {
    ambNodes.forEach(n => { try { n.stop(); } catch (e) { /* ignore */ } });
    ambNodes = []; if (ambTimer) clearInterval(ambTimer); ambTimer = null;
  }
  function startAmbience(kind) {
    stopAmbience();
    if (!ctx) return;
    const loop = (ftype, freq, vol, q) => {
      const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
      const f = ctx.createBiquadFilter(); f.type = ftype; f.frequency.value = freq; f.Q.value = q || 0.7;
      const g = ctx.createGain(); g.gain.value = vol;
      s.connect(f); f.connect(g); g.connect(ambBus); s.start(); ambNodes.push(s);
    };
    if (kind === 'rain') loop('highpass', 3500, 0.12);
    else if (kind === 'wind') loop('bandpass', 500, 0.18, 0.4);
    else if (kind === 'crowd') loop('bandpass', 900, 0.05, 0.3);
    else if (kind === 'night') loop('lowpass', 300, 0.1);
    else if (kind === 'crickets') {
      ambTimer = setInterval(() => {
        if (muted) return;
        for (let i = 0; i < 3; i++) tone(4300 + Math.random() * 300, 0.05, 'sine', 0.025, i * 0.09, ambBus);
      }, 700);
    }
    if (kind === 'rain') ambTimer = setInterval(() => { if (Math.random() < 0.15) noise(0.5, 'lowpass', 120, 0.15, 0, ambBus); }, 1500);
  }

  const S = {
    click: () => tone(660, 0.08, 'triangle', 0.15),
    pop: () => { tone(520, 0.12, 'sine', 0.22, 0, null, 900); },
    heart: () => { tone(660, 0.12, 'sine', 0.2); tone(880, 0.18, 'sine', 0.2, 0.08); },
    star: () => [880, 1109, 1318, 1760].forEach((f, i) => tone(f, 0.25, 'triangle', 0.14, i * 0.06)),
    stamp: () => { noise(0.1, 'lowpass', 300, 0.5); tone(1046, 0.3, 'sine', 0.18, 0.08); tone(1318, 0.4, 'sine', 0.15, 0.16); },
    token: () => [523, 659, 784, 1046, 1318].forEach((f, i) => { tone(f, 0.7, 'triangle', 0.18, i * 0.11); tone(f / 2, 0.7, 'sine', 0.12, i * 0.11); }),
    win: () => [392, 523, 659, 784, 1046].forEach((f, i) => tone(f, 0.3, 'triangle', 0.17, i * 0.08)),
    fail: () => { tone(330, 0.25, 'sawtooth', 0.12, 0, null, 220); tone(247, 0.45, 'sawtooth', 0.12, 0.2, null, 120); },
    funny: () => { tone(200, 0.35, 'square', 0.1, 0, null, 700); tone(700, 0.25, 'square', 0.1, 0.3, null, 150); },
    hit: () => { noise(0.15, 'lowpass', 400, 0.6); tone(120, 0.2, 'sine', 0.3, 0, null, 50); },
    pour: () => noise(0.7, 'bandpass', 2200, 0.25, 0, null, 3),
    splash: () => noise(0.35, 'bandpass', 1200, 0.3, 0, null, 1),
    whoosh: () => noise(0.4, 'bandpass', 800, 0.25, 0, null, 0.6),
    dig: () => { noise(0.2, 'lowpass', 500, 0.5); },
    tick: () => tone(1200, 0.03, 'square', 0.05),
    jump: () => tone(300, 0.2, 'sine', 0.2, 0, null, 700),
    sizzle: () => noise(0.5, 'highpass', 5000, 0.15),
    ding: () => { tone(1568, 0.5, 'sine', 0.18); tone(2093, 0.6, 'sine', 0.1, 0.05); },
    shake: () => { for (let i = 0; i < 6; i++) noise(0.05, 'bandpass', 3000, 0.25, i * 0.08); },
    coin: () => { tone(988, 0.08, 'square', 0.08); tone(1319, 0.3, 'square', 0.08, 0.07); }
  };

  const A = {
    init, THEMES,
    get muted() { return muted; },
    sfx(name, arg) { try { if (ctx && !muted && S[name]) S[name](arg); } catch (e) { /* never crash on audio */ } },
    /** play a pitched note (used by the music challenge). midi optional. */
    note(freq, dur) { tone(freq, dur || 0.4, 'triangle', 0.25); tone(freq * 2, dur || 0.4, 'sine', 0.06); },
    theme(name) {
      if (current === name && timer) return;
      current = THEMES[name] ? name : 'menu';
      if (timer) clearInterval(timer);
      step = 0; if (ctx) { nextT = ctx.currentTime + 0.1; timer = setInterval(schedule, 80); startAmbience(THEMES[current].amb); }
    },
    stopMusic() { if (timer) clearInterval(timer); timer = null; stopAmbience(); current = null; },
    /** cinematic: low rumble that swells, then a shimmering chord burst */
    reveal() {
      if (!ctx || muted) return;
      tone(55, 3.2, 'sawtooth', 0.05, 0, null, 110);
      tone(110, 3.2, 'sine', 0.15, 0, null, 220);
      noise(3, 'bandpass', 400, 0.12, 0, null, 0.8);
      [69, 73, 76, 81, 85, 88].forEach((m, i) => tone(mtof(m), 4, 'triangle', 0.1, 3 + i * 0.12));
      [57, 64, 69].forEach(m => tone(mtof(m), 5, 'sine', 0.2, 3));
    },
    toggleMute() {
      muted = !muted; JOU.Progress.setMuted(muted);
      if (master) master.gain.value = muted ? 0 : 0.8;
      JOU.Progress.events.emit('mute', muted);
      return muted;
    }
  };

  // Browsers need a user gesture before audio can start.
  ['pointerdown', 'keydown', 'touchstart'].forEach(ev => window.addEventListener(ev, init));
  return A;
})();

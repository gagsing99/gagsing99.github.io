/**
 * ProgressManager - persistent game state (LocalStorage) with a tiny event emitter.
 * Collectibles are tracked by unique id, so duplicates can never be counted twice
 * and scene changes / restarts never reset completed objectives.
 */
JOU.Progress = (function () {
  const KEY = JOU.CONFIG.SAVE_KEY;
  const fresh = () => ({
    started: false,
    muted: false,
    worldsDone: [false, false, false, false, false], // 5 worlds
    collected: { heart: [], star: [], grape: [], stamp: [], token: [] },
    score: 0,
    travelDone: [],
    finished: false
  });
  const emitter = new Phaser.Events.EventEmitter();
  let state = fresh();

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) state = Object.assign(fresh(), JSON.parse(raw));
      state.collected = Object.assign(fresh().collected, state.collected);
    } catch (e) { state = fresh(); }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* private mode */ }
  }
  load();

  return {
    events: emitter,
    get state() { return state; },
    hasSave() { return state.started; },
    reset() { const m = state.muted; state = fresh(); state.muted = m; state.started = true; save(); emitter.emit('change'); },
    start() { state.started = true; save(); },
    has(kind, id) { return state.collected[kind].indexOf(id) >= 0; },
    count(kind) { return state.collected[kind].length; },
    countPrefix(kind, prefix) { return state.collected[kind].filter(i => i.indexOf(prefix) === 0).length; },
    /** @returns {boolean} true if newly collected, false if duplicate */
    collect(kind, id) {
      if (this.has(kind, id)) return false;
      state.collected[kind].push(id); save(); emitter.emit('change', kind, id); return true;
    },
    addScore(n) { state.score += n; save(); },
    completeWorld(i) { state.worldsDone[i] = true; save(); emitter.emit('change'); },
    isWorldDone(i) { return !!state.worldsDone[i]; },
    /** index (0-4) of first unfinished world, or 5 when everything is done */
    nextWorld() { const i = state.worldsDone.indexOf(false); return i < 0 ? 5 : i; },
    tokens() { return state.collected.token.length; },
    allTokens() { return state.collected.token.length >= 4; },
    setMuted(m) { state.muted = m; save(); },
    markFinished() { state.finished = true; save(); },
    save
  };
})();

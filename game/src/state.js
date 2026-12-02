// GameState: the run's numbers. One object, plain fields, so the HUD,
// the wave director and the game-over screen all read the same truth.
export const FLAME_EMBER = 'ember'; // warm orange flame
export const FLAME_FROST = 'frost'; // chill cyan flame
export const MAX_LIVES = 3;

export function createState() {
  let best = 0;
  try {
    best = Number(window.localStorage.getItem('chroma-surge-best') || 0) || 0;
  } catch {
    best = 0;
  }
  return {
    mode: 'title', // title | playing | paused | over
    score: 0,
    lives: MAX_LIVES,
    combo: 0,
    bestCombo: 0,
    wave: 1,
    absorbed: 0,
    absorbedThisWave: 0,
    nearMisses: 0,
    surge: 0, // seconds of double-score SURGE left, 0 = off
    surgeAtCombo: 10, // next combo milestone that triggers SURGE
    best,
    startedAt: 0,
    overAt: 0,
  };
}

export function resetRun(state) {
  state.mode = 'playing';
  state.score = 0;
  state.lives = MAX_LIVES;
  state.combo = 0;
  state.bestCombo = 0;
  state.wave = 1;
  state.absorbed = 0;
  state.absorbedThisWave = 0;
  state.nearMisses = 0;
  state.surge = 0;
  state.surgeAtCombo = 10;
  state.startedAt = performance.now();
}

export function saveBest(state) {
  if (state.score > state.best) {
    state.best = state.score;
    try {
      window.localStorage.setItem('chroma-surge-best', String(state.best));
    } catch {
      // storage unavailable: best still shows for this session
    }
  }
}

// Points for one absorb. Combo pays: every 5 combo adds +1 to the
// multiplier, SURGE doubles it, prisms pay a flat bonus on top.
export function absorbPoints(state, kind) {
  const comboMult = 1 + Math.floor(state.combo / 5);
  const surgeMult = state.surge > 0 ? 2 : 1;
  const base = kind === 'prism' ? 50 : 10;
  return base * comboMult * surgeMult;
}

export function addAbsorb(state, kind) {
  const points = absorbPoints(state, kind);
  state.score += points;
  state.combo += 1;
  state.absorbed += 1;
  state.absorbedThisWave += 1;
  if (state.combo > state.bestCombo) state.bestCombo = state.combo;
  // Every 10 combo, SURGE: 6 seconds of double points. Risk pays.
  if (state.combo >= state.surgeAtCombo) {
    state.surge = 6;
    state.surgeAtCombo += 10;
  }
  return points;
}

export function breakCombo(state) {
  state.combo = 0;
  state.surge = 0;
  state.surgeAtCombo = Math.max(10, Math.floor(state.bestCombo / 10) * 10 + 10);
}

export function loseLife(state) {
  state.lives -= 1;
  breakCombo(state);
  return state.lives <= 0;
}

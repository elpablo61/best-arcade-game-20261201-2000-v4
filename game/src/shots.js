// Shots: deterministic screenshot states. The screenshots are real
// renders of this game's own code — ?shot=start|play|prism|end plus
// &seed= poses the scene, so every shot is reproducible and shows the
// game at its best: title, dense mid-wave play, a prism SURGE moment,
// and game over with the final score.
import { createRng, range } from './random.js';
import { FLAME_EMBER, FLAME_FROST } from './state.js';
import { makeEmber } from './embers.js';

function scatterEmbers(rng, list, count, speed, kinds) {
  for (let i = 0; i < count; i++) {
    const kind = kinds[Math.floor(rng() * kinds.length)];
    const e = makeEmber(rng, range(rng, 50, 910), range(rng, 90, 560), kind, speed);
    e.vy = speed * range(rng, 0.7, 1.1);
    list.push(e);
  }
}

export function applyShot(shot, seed, world) {
  const rng = createRng(seed || 1);
  const { state, flame, embers, particles, director } = world;
  embers.length = 0;
  if (shot === 'start') {
    state.mode = 'title';
    state.score = 0;
    state.lives = 3;
    state.wave = 1;
    state.combo = 0;
    state.best = 8120;
    flame.x = 480;
    flame.y = 500;
    flame.flame = FLAME_EMBER;
    scatterEmbers(rng, embers, 16, 55, [FLAME_EMBER, FLAME_FROST]);
  } else if (shot === 'play') {
    state.mode = 'playing';
    state.score = 1840;
    state.lives = 3;
    state.wave = 3;
    state.combo = 12;
    state.bestCombo = 12;
    state.absorbed = 61;
    state.best = 8120;
    flame.x = 480;
    flame.y = 430;
    flame.flame = FLAME_FROST;
    scatterEmbers(rng, embers, 26, 150, [FLAME_EMBER, FLAME_FROST, FLAME_EMBER, FLAME_FROST]);
    // A wall with a gap, mid-screen, for readable drama
    for (let x = 40; x <= 920; x += 62) {
      if (Math.abs(x - 480) < 80) continue;
      embers.push(makeEmber(rng, x, 190, FLAME_EMBER, 150));
    }
  } else if (shot === 'prism') {
    state.mode = 'playing';
    state.score = 5210;
    state.lives = 2;
    state.wave = 5;
    state.combo = 23;
    state.bestCombo = 23;
    state.absorbed = 148;
    state.surge = 4.2;
    state.best = 8120;
    flame.x = 500;
    flame.y = 420;
    flame.flame = FLAME_EMBER;
    scatterEmbers(rng, embers, 22, 190, [FLAME_EMBER, FLAME_FROST]);
    const prism = makeEmber(rng, 500, 300, 'prism', 170);
    embers.push(prism);
    const prism2 = makeEmber(rng, 640, 210, 'prism', 170);
    embers.push(prism2);
    director.banner = 0;
  } else if (shot === 'end') {
    state.mode = 'over';
    state.score = 7340;
    state.lives = 0;
    state.wave = 7;
    state.combo = 0;
    state.bestCombo = 31;
    state.absorbed = 212;
    state.best = 8120;
    flame.x = 480;
    flame.y = 440;
    flame.flame = FLAME_FROST;
    scatterEmbers(rng, embers, 10, 60, [FLAME_EMBER, FLAME_FROST]);
  }
  // Freeze the director's banner for posed shots unless the shot sets it
  if (shot !== 'play') director.banner = 0;
  if (shot === 'play') {
    director.banner = 2.4;
    director.bannerText = 'WAVE 3 — FASTER FALL';
  }
  return world;
}

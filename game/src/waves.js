// Waves: the director. Each wave falls faster and denser than the last
// and picks harder fall patterns — rain, then streams, then walls with
// a gap, then crosswind spirals. A wave ends after enough absorbs;
// the banner tells the player what changed.
import { chance, pick, range } from './random.js';
import { randomKind, spawnEmber } from './embers.js';

export function createDirector(rng) {
  return {
    rng,
    spawnIn: 0.6,
    patternIn: 4,
    pattern: 'rain',
    banner: 0, // seconds the wave banner stays up
    bannerText: '',
  };
}

export function waveSpeed(wave) {
  return 95 + wave * 20;
}

export function waveInterval(wave) {
  return Math.max(0.26, 0.85 - wave * 0.055);
}

export function waveGoal(wave) {
  return 18 + wave * 7; // absorbs to clear the wave
}

export function startWave(director, state) {
  director.banner = 2.4;
  director.bannerText = state.wave === 1
    ? 'WAVE 1 — MATCH YOUR FLAME'
    : `WAVE ${state.wave} — FASTER FALL`;
  director.patternIn = 3;
}

function firePattern(director, state, list, flame) {
  const wave = state.wave;
  const speed = waveSpeed(wave);
  const rng = director.rng;
  const patterns = wave < 2 ? ['rain', 'stream']
    : wave < 4 ? ['rain', 'stream', 'wall']
    : ['rain', 'stream', 'wall', 'spiral'];
  const kind = pick(rng, patterns);
  director.pattern = kind;
  if (kind === 'rain') {
    for (let i = 0; i < 2 + Math.min(3, wave); i++) {
      spawnEmber(list, rng, range(rng, 40, 920), randomKind(rng, flame.flame), speed);
    }
  } else if (kind === 'stream') {
    const x = range(rng, 90, 870);
    const k = randomKind(rng, flame.flame);
    for (let i = 0; i < 4; i++) spawnEmber(list, rng, x + range(rng, -24, 24), k, speed);
  } else if (kind === 'wall') {
    // A full row with one safe gap: read the gap, dive through it.
    const gap = range(rng, 90, 870);
    const k = randomKind(rng, flame.flame);
    for (let x = 30; x <= 930; x += 60) {
      if (Math.abs(x - gap) < 70) continue;
      spawnEmber(list, rng, x, k, speed * 0.9);
    }
    spawnEmber(list, rng, gap, chance(rng, 0.5) ? k : 'prism', speed * 0.9);
  } else {
    // Spiral: two sine columns crossing the screen.
    const base = range(rng, 200, 760);
    for (let i = 0; i < 6; i++) {
      const e = spawnEmber(list, rng, base + (i % 2 === 0 ? -90 : 90), randomKind(rng, flame.flame), speed);
      e.vx = (i % 2 === 0 ? 1 : -1) * (30 + wave * 6);
    }
  }
}

export function updateDirector(director, state, list, flame, dt) {
  if (director.banner > 0) director.banner -= dt;
  director.spawnIn -= dt;
  if (director.spawnIn <= 0) {
    director.spawnIn = waveInterval(state.wave) * range(director.rng, 0.8, 1.25);
    spawnEmber(list, director.rng, range(director.rng, 40, 920),
      randomKind(director.rng, flame.flame), waveSpeed(state.wave));
  }
  director.patternIn -= dt;
  if (director.patternIn <= 0) {
    director.patternIn = Math.max(2.2, 5 - state.wave * 0.3);
    firePattern(director, state, list, flame);
  }
  if (state.absorbedThisWave >= waveGoal(state.wave)) {
    state.wave += 1;
    state.absorbedThisWave = 0;
    startWave(director, state);
  }
}

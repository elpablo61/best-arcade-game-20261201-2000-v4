// Chroma Surge — main loop. One canvas, one requestAnimationFrame:
// title → playing → paused → game over, with instant restarts.
// The lantern absorbs matching embers, burns on mismatches, and chases
// combos into SURGE. Keyboard and mouse both steer; Space/click flips.
import { createRng } from './random.js';
import {
  FLAME_EMBER,
  addAbsorb,
  breakCombo,
  createState,
  loseLife,
  resetRun,
  saveBest,
} from './state.js';
import {
  createInput,
  takeFlip,
  takeMute,
  takePause,
  takeRestart,
  takeStart,
} from './input.js';
import { createFlame, drawFlame, flipFlame, resetFlame, updateFlame } from './flame.js';
import { collide, drawEmber, randomKind, spawnEmber, updateEmbers, EMBER_COLORS } from './embers.js';
import { createDirector, startWave, updateDirector } from './waves.js';
import {
  burst,
  createParticles,
  drawBackground,
  drawParticles,
  floatText,
  initStars,
  updateParticles,
} from './particles.js';
import {
  drawFlash,
  drawGameOver,
  drawPaused,
  drawTitle,
  drawTopBar,
  drawWaveBanner,
} from './render.js';
import {
  createSound,
  playAbsorb,
  playFlip,
  playGameOver,
  playHit,
  playPrism,
  playSurge,
  playWave,
  toggleMute,
} from './sound.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const rng = createRng((Date.now() % 2147483647) || 7);
const state = createState();
const input = createInput(canvas);
const flame = createFlame();
const sound = createSound();
const particles = createParticles();
initStars(particles, rng);
const director = createDirector(rng);
let embers = [];
let flash = 0;
let time = 0;
let last = performance.now();
let shake = 0;

const world = { state, flame, embers, particles, director, input };

// Debug handle (read-only peek at live state for playtests).
window.__chroma = world;

// Screenshot poses: ?shot=start|play|prism|end&seed=1 renders a fixed
// state of this same code — the screenshots are real renders, not mocks.
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  const seed = Number(params.get('seed') || 1);
  applyShot(shot, seed, world);
  embers = world.embers;
}

function announce(text) {
  if (statusEl) statusEl.textContent = text;
}

function startGame() {
  resetRun(state);
  resetFlame(flame);
  embers = [];
  world.embers = embers;
  flash = 0;
  shake = 0;
  startWave(director, state);
  playWave(sound);
  announce(`Wave 1. Score 0, 3 lives. Match your flame to the falling embers.`);
}

function endGame() {
  state.mode = 'over';
  state.overAt = performance.now();
  saveBest(state);
  playGameOver(sound);
  announce(`Game over. Final score ${state.score}. Best ${state.best}. Press R to play again.`);
}

function handleHit(ember) {
  const gameOver = loseLife(state);
  flash = 1;
  shake = 12;
  burst(particles, flame.x, flame.y, '#ff5d7a', 22, 260);
  playHit(sound);
  flame.invuln = 1.4;
  announce(`Hit! ${state.lives} ${state.lives === 1 ? 'life' : 'lives'} left.`);
  if (gameOver) endGame();
}

function handleAbsorb(ember, index) {
  const wasSurge = state.surge > 0;
  const points = addAbsorb(state, ember.kind);
  const color = EMBER_COLORS[ember.kind].mid;
  burst(particles, ember.x, ember.y, color, ember.kind === 'prism' ? 26 : 12, ember.kind === 'prism' ? 260 : 170);
  floatText(particles, ember.x, ember.y - 10, `+${points}`, color);
  if (ember.kind === 'prism') playPrism(sound);
  else playAbsorb(sound, state.combo);
  if (!wasSurge && state.surge > 0) {
    playSurge(sound);
    floatText(particles, flame.x, flame.y - 40, 'SURGE ×2!', '#ffd94a');
  }
  embers.splice(index, 1);
}

function update(dt) {
  time += dt;
  updateParticles(particles, dt);
  if (flash > 0) flash = Math.max(0, flash - dt * 2.2);
  if (shake > 0) shake = Math.max(0, shake - dt * 30);
  if (takeMute(input)) {
    const muted = toggleMute(sound);
    announce(muted ? 'Sound off.' : 'Sound on.');
  }
  // Stale "start" signals from play must not leak into the pause
  // screen and resume it instantly: Space and click set anyKey /
  // startQueued on every press while playing, and only the pause,
  // title and game-over screens consume them.
  if (state.mode === 'playing') {
    input.anyKey = false;
    input.startQueued = false;
  }

  if (state.mode === 'title') {
    // Attract mode: embers drift behind the title, lantern bobs low
    // (y 500) so it never covers the CLICK / BEST lines above it.
    flame.y = 500 + Math.sin(time * 1.6) * 8;
    embers = updateEmbers(embers, dt);
    world.embers = embers;
    if (embers.length < 14 && Math.random() < dt * 2) {
      spawnEmber(embers, rng, 40 + rng() * 880, randomKind(rng, flame.flame), 55);
    }
    if (takeStart(input) || takeFlip(input)) {
      startGame();
      // The press that started the game must not also flip the flame:
      // a fresh run always begins EMBER.
      input.flipQueued = false;
    }
    return;
  }

  if (state.mode === 'playing') {
    if (takePause(input)) {
      state.mode = 'paused';
      announce('Paused.');
      return;
    }
    if (takeFlip(input)) {
      flipFlame(flame);
      playFlip(sound);
    }
    if (state.surge > 0) state.surge = Math.max(0, state.surge - dt);
    updateFlame(flame, input, dt);
    updateDirector(director, state, embers, flame, dt);
    embers = updateEmbers(embers, dt);
    world.embers = embers;
    // Collisions, walking backwards so splices stay safe.
    for (let i = embers.length - 1; i >= 0; i--) {
      const ember = embers[i];
      if (flame.invuln > 0) {
        // Grace period: absorb matches, ignore mismatches.
        const dx = ember.x - flame.x;
        const dy = ember.y - flame.y;
        if (Math.hypot(dx, dy) < ember.r + flame.r - 6
          && (ember.kind === 'prism' || ember.kind === flame.flame)) {
          handleAbsorb(ember, i);
        }
        continue;
      }
      const hit = collide(ember, flame);
      if (hit === 'absorb') handleAbsorb(ember, i);
      else if (hit === 'hit') {
        embers.splice(i, 1);
        handleHit(ember);
        if (state.mode !== 'playing') return;
      } else if (hit === 'near') {
        state.score += 5;
        state.nearMisses += 1;
        floatText(particles, ember.x, ember.y - 8, '+5 CLOSE!', '#cfe4ff');
      }
    }
    return;
  }

  if (state.mode === 'paused') {
    if (takePause(input) || takeStart(input)) {
      state.mode = 'playing';
      announce('Resumed.');
    }
    return;
  }

  if (state.mode === 'over') {
    embers = updateEmbers(embers, dt);
    if (takeRestart(input) || takeFlip(input) || takeStart(input)) {
      startGame();
      input.flipQueued = false;
    }
  }
}

function draw() {
  ctx.save();
  if (shake > 0) {
    ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
  }
  drawBackground(ctx, particles, time);
  for (const e of embers) drawEmber(ctx, e);
  drawParticles(ctx, particles);
  if (state.mode === 'title') {
    drawFlame(ctx, flame);
    drawTitle(ctx, state, time);
  } else if (state.mode === 'playing' || state.mode === 'paused') {
    drawFlame(ctx, flame);
    drawTopBar(ctx, state);
    drawWaveBanner(ctx, director, state);
    if (state.mode === 'paused') drawPaused(ctx);
  } else if (state.mode === 'over') {
    drawTopBar(ctx, state);
    drawGameOver(ctx, state, time);
  }
  drawFlash(ctx, flash);
  ctx.restore();
}

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  // Screenshot poses (?shot=) are frozen: the posed state is drawn
  // exactly as applyShot set it, with no live collisions or timers,
  // so the screenshot is the game itself, deterministic every run.
  if (!shot) update(dt);
  draw();
  requestAnimationFrame(frame);
}

// Title attract mode starts with a few drifting embers.
if (state.mode === 'title' && !shot) {
  const kinds = [FLAME_EMBER, 'frost'];
  for (let i = 0; i < 12; i++) {
    embers.push({
      x: 40 + rng() * 880,
      y: rng() * 560,
      vx: 0,
      vy: 45 + rng() * 30,
      r: 13,
      kind: kinds[Math.floor(rng() * 2)],
      spin: 0,
      angle: rng() * Math.PI * 2,
      wobble: rng() * Math.PI * 2,
      wobbleSpeed: 1.5,
      nearMissed: false,
      age: rng() * 5,
    });
  }
}

requestAnimationFrame(frame);

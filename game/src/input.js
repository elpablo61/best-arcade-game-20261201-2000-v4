// Input: keyboard + mouse + touch, one feed. Movement keys steer the
// lantern; Space / click / tap flips its flame; P pauses, M mutes,
// R restarts, Enter starts. Flip requests are queued so a press that
// lands between frames is never lost.
import { FLAME_EMBER, FLAME_FROST } from './state.js';

export function createInput(canvas) {
  const input = {
    keys: new Set(),
    mouseX: 480,
    mouseY: 420,
    mouseActive: false,
    flipQueued: false,
    startQueued: false,
    pauseQueued: false,
    muteQueued: false,
    restartQueued: false,
    anyKey: false,
  };

  function toGameCoords(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * 960,
      y: ((clientY - rect.top) / rect.height) * 600,
    };
  }

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    // Control keys never count as "any key": P must pause and stay
    // paused (not pause then instantly resume), M must not start play.
    if (key !== 'p' && key !== 'escape' && key !== 'm') input.anyKey = true;
    input.keys.add(key);
    if (key === ' ' || key === 'x') {
      input.flipQueued = true;
      event.preventDefault();
    }
    if (key === 'enter') input.startQueued = true;
    if (key === 'p' || key === 'escape') input.pauseQueued = true;
    if (key === 'm') input.muteQueued = true;
    if (key === 'r') input.restartQueued = true;
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
      event.preventDefault();
    }
  });
  window.addEventListener('keyup', (event) => {
    input.keys.delete(event.key.toLowerCase());
  });

  canvas.addEventListener('pointermove', (event) => {
    const p = toGameCoords(event.clientX, event.clientY);
    input.mouseX = p.x;
    input.mouseY = p.y;
    input.mouseActive = true;
  });
  canvas.addEventListener('pointerdown', (event) => {
    const p = toGameCoords(event.clientX, event.clientY);
    input.mouseX = p.x;
    input.mouseY = p.y;
    input.mouseActive = true;
    input.flipQueued = true;
    input.startQueued = true;
    event.preventDefault();
  });

  return input;
}

export function takeFlip(input) {
  const f = input.flipQueued;
  input.flipQueued = false;
  return f;
}

export function takeStart(input) {
  const s = input.startQueued || input.anyKey;
  input.startQueued = false;
  input.anyKey = false;
  return s;
}

export function takePause(input) {
  const p = input.pauseQueued;
  input.pauseQueued = false;
  return p;
}

export function takeMute(input) {
  const m = input.muteQueued;
  input.muteQueued = false;
  return m;
}

export function takeRestart(input) {
  const r = input.restartQueued;
  input.restartQueued = false;
  return r;
}

// Steering: mouse pulls the lantern toward the pointer; arrow keys /
// WASD push it directly. Returns a velocity in px/s.
export function steerVelocity(input, x, y) {
  const speed = 560;
  let vx = 0;
  let vy = 0;
  if (input.keys.has('arrowleft') || input.keys.has('a')) vx -= 1;
  if (input.keys.has('arrowright') || input.keys.has('d')) vx += 1;
  if (input.keys.has('arrowup') || input.keys.has('w')) vy -= 1;
  if (input.keys.has('arrowdown') || input.keys.has('s')) vy += 1;
  if (vx !== 0 || vy !== 0) {
    const len = Math.hypot(vx, vy);
    return { vx: (vx / len) * speed, vy: (vy / len) * speed };
  }
  if (input.mouseActive) {
    const dx = input.mouseX - x;
    const dy = input.mouseY - y;
    const dist = Math.hypot(dx, dy);
    if (dist > 4) {
      const pull = Math.min(speed, dist * 14);
      return { vx: (dx / dist) * pull, vy: (dy / dist) * pull };
    }
  }
  return { vx: 0, vy: 0 };
}

export function otherFlame(flame) {
  return flame === FLAME_EMBER ? FLAME_FROST : FLAME_EMBER;
}

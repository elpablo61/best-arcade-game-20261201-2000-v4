// Flame: the player's twin-flame lantern. One glowing orb that drifts
// where you steer it; its colour is its shield — match the ember, or
// the ember burns you. Space / click flips it.
import { FLAME_EMBER, FLAME_FROST } from './state.js';
import { otherFlame, steerVelocity } from './input.js';

export const FLAME_COLORS = {
  [FLAME_EMBER]: { core: '#ffd9a0', mid: '#ff9a3c', glow: '#ff6a00', name: 'EMBER' },
  [FLAME_FROST]: { core: '#d8fbff', mid: '#37e0ff', glow: '#0090ff', name: 'FROST' },
};

export function createFlame() {
  return {
    x: 480,
    y: 440,
    r: 17,
    flame: FLAME_EMBER,
    invuln: 0, // seconds of post-hit grace
    flicker: 0,
    trail: [],
  };
}

export function resetFlame(flame) {
  flame.x = 480;
  flame.y = 440;
  flame.flame = FLAME_EMBER;
  flame.invuln = 0;
  flame.trail = [];
}

export function flipFlame(flame) {
  flame.flame = otherFlame(flame.flame);
}

export function updateFlame(flame, input, dt) {
  flame.flicker += dt;
  if (flame.invuln > 0) flame.invuln -= dt;
  const v = steerVelocity(input, flame.x, flame.y);
  flame.x += v.vx * dt;
  flame.y += v.vy * dt;
  flame.x = Math.max(24, Math.min(936, flame.x));
  flame.y = Math.max(84, Math.min(576, flame.y));
  flame.trail.push({ x: flame.x, y: flame.y, t: 0.22 });
  if (flame.trail.length > 14) flame.trail.shift();
  for (const p of flame.trail) p.t -= dt;
  flame.trail = flame.trail.filter((p) => p.t > 0);
}

export function drawFlame(ctx, flame) {
  const c = FLAME_COLORS[flame.flame];
  const blink = flame.invuln > 0 && Math.floor(flame.flicker * 12) % 2 === 0;
  if (blink) ctx.globalAlpha = 0.35;
  // Trail
  for (let i = 0; i < flame.trail.length; i++) {
    const p = flame.trail[i];
    const a = (i / flame.trail.length) * 0.25 * (p.t / 0.22);
    ctx.globalAlpha = a;
    ctx.fillStyle = c.mid;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 10 * (i / flame.trail.length), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Glow halo
  const flick = 1 + Math.sin(flame.flicker * 9) * 0.06;
  const halo = ctx.createRadialGradient(flame.x, flame.y, 4, flame.x, flame.y, 64 * flick);
  halo.addColorStop(0, c.mid);
  halo.addColorStop(0.35, c.glow + '55');
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(flame.x, flame.y, 64 * flick, 0, Math.PI * 2);
  ctx.fill();
  // Lantern body: dark ring + bright core + flame tongue
  ctx.fillStyle = '#101736';
  ctx.strokeStyle = c.mid;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(flame.x, flame.y, flame.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  const tongue = 8 + Math.sin(flame.flicker * 11) * 2.5;
  ctx.fillStyle = c.core;
  ctx.beginPath();
  ctx.moveTo(flame.x, flame.y - flame.r - tongue);
  ctx.quadraticCurveTo(flame.x + 9, flame.y - 2, flame.x, flame.y + 7);
  ctx.quadraticCurveTo(flame.x - 9, flame.y - 2, flame.x, flame.y - flame.r - tongue);
  ctx.fill();
  ctx.fillStyle = c.mid;
  ctx.beginPath();
  ctx.arc(flame.x, flame.y + 2, 6, 0, Math.PI * 2);
  ctx.fill();
  // Colour word under the lantern, so the state is readable at a glance
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = c.mid;
  ctx.fillText(c.name, flame.x, flame.y + flame.r + 18);
  ctx.globalAlpha = 1;
}

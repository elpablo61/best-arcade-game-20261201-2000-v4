// Particles: absorb bursts, hit shrapnel, floating score text and the
// slow starfield behind everything. Pure juice — no gameplay logic.
import { range } from './random.js';

export function createParticles() {
  return { sparks: [], texts: [], stars: [] };
}

export function initStars(particles, rng, count = 90) {
  particles.stars = [];
  for (let i = 0; i < count; i++) {
    particles.stars.push({
      x: rng() * 960,
      y: rng() * 600,
      r: range(rng, 0.6, 2.2),
      tw: range(rng, 0.5, 2.5),
      phase: range(rng, 0, Math.PI * 2),
    });
  }
}

export function burst(particles, x, y, color, n = 14, power = 170) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = range(Math.random, power * 0.3, power);
    particles.sparks.push({
      x, y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v - 40,
      life: range(Math.random, 0.35, 0.7),
      max: 0.7,
      color,
      r: range(Math.random, 2, 4.5),
    });
  }
}

export function floatText(particles, x, y, text, color) {
  particles.texts.push({ x, y, text, color, life: 0.9, max: 0.9 });
}

export function updateParticles(particles, dt) {
  for (const s of particles.sparks) {
    s.life -= dt;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.vy += 260 * dt;
  }
  particles.sparks = particles.sparks.filter((s) => s.life > 0);
  for (const t of particles.texts) {
    t.life -= dt;
    t.y -= 42 * dt;
  }
  particles.texts = particles.texts.filter((t) => t.life > 0);
}

export function drawBackground(ctx, particles, time) {
  const g = ctx.createLinearGradient(0, 0, 0, 600);
  g.addColorStop(0, '#0b1026');
  g.addColorStop(0.55, '#131a3d');
  g.addColorStop(1, '#1c1440');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 960, 600);
  // Nebula blobs, slow drift
  const blobs = [
    { x: 180 + Math.sin(time * 0.11) * 30, y: 150, r: 190, c: 'rgba(255,106,0,0.10)' },
    { x: 780 + Math.cos(time * 0.09) * 30, y: 420, r: 210, c: 'rgba(0,144,255,0.10)' },
    { x: 500, y: 90, r: 150, c: 'rgba(150,80,255,0.08)' },
  ];
  for (const b of blobs) {
    const grad = ctx.createRadialGradient(b.x, b.y, 10, b.x, b.y, b.r);
    grad.addColorStop(0, b.c);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const s of particles.stars) {
    const a = 0.35 + 0.65 * Math.abs(Math.sin(time * s.tw + s.phase));
    ctx.globalAlpha = a;
    ctx.fillStyle = '#cfe4ff';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function drawParticles(ctx, particles) {
  for (const s of particles.sparks) {
    ctx.globalAlpha = Math.max(0, s.life / s.max);
    ctx.fillStyle = s.color;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'center';
  for (const t of particles.texts) {
    ctx.globalAlpha = Math.max(0, t.life / t.max);
    ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.fillStyle = t.color;
    ctx.fillText(t.text, t.x, t.y);
  }
  ctx.globalAlpha = 1;
}

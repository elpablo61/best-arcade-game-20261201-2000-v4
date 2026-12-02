// Embers: everything that falls. Warm embers and chill embers are the
// same shape in different colours — match your flame to absorb them,
// mismatch burns a life. Prisms are gold, rare, and pay big either way.
import { FLAME_EMBER, FLAME_FROST } from './state.js';
import { chance, range } from './random.js';

export const EMBER_COLORS = {
  [FLAME_EMBER]: { core: '#ffe3b3', mid: '#ff9a3c', glow: '#ff6a00' },
  [FLAME_FROST]: { core: '#dffbff', mid: '#37e0ff', glow: '#0090ff' },
  prism: { core: '#fff7cc', mid: '#ffd94a', glow: '#ffaa00' },
};

export function makeEmber(rng, x, y, kind, speed) {
  return {
    x,
    y,
    vx: range(rng, -14, 14),
    vy: speed * range(rng, 0.85, 1.15),
    r: kind === 'prism' ? 15 : 13,
    kind, // 'ember' | 'frost' | 'prism'
    spin: range(rng, -2.2, 2.2),
    angle: range(rng, 0, Math.PI * 2),
    wobble: range(rng, 0, Math.PI * 2),
    wobbleSpeed: range(rng, 1.2, 2.6),
    nearMissed: false,
    age: 0,
  };
}

// A falling ember of a random colour, biased so the player's current
// flame colour appears slightly more often (fair, never a drought).
export function randomKind(rng, playerFlame) {
  const roll = rng();
  if (roll < 0.06) return 'prism';
  if (roll < 0.53) return playerFlame;
  return playerFlame === FLAME_EMBER ? FLAME_FROST : FLAME_EMBER;
}

export function spawnEmber(list, rng, x, kind, speed) {
  list.push(makeEmber(rng, x, -20, kind, speed));
  return list[list.length - 1];
}

export function updateEmbers(list, dt) {
  for (const e of list) {
    e.age += dt;
    e.angle += e.spin * dt;
    e.x += (e.vx + Math.sin(e.age * e.wobbleSpeed + e.wobble) * 26) * dt;
    e.y += e.vy * dt;
  }
  return list.filter((e) => e.y < 640 && e.x > -40 && e.x < 1000);
}

// Returns 'absorb' | 'hit' | 'near' | null for one ember vs the lantern.
export function collide(ember, flame) {
  const dx = ember.x - flame.x;
  const dy = ember.y - flame.y;
  const dist = Math.hypot(dx, dy);
  const hitDist = ember.r + flame.r - 6;
  if (dist < hitDist) {
    if (ember.kind === 'prism') return 'absorb';
    return ember.kind === flame.flame ? 'absorb' : 'hit';
  }
  // Near miss: a mismatched ember that whistled past pays +5 once.
  if (!ember.nearMissed && ember.kind !== 'prism' && ember.kind !== flame.flame
      && dist < hitDist + 22 && ember.y > flame.y) {
    ember.nearMissed = true;
    return 'near';
  }
  return null;
}

export function drawEmber(ctx, e) {
  const c = EMBER_COLORS[e.kind];
  const pulse = 1 + Math.sin(e.age * 6) * 0.08;
  const glow = ctx.createRadialGradient(e.x, e.y, 2, e.x, e.y, 34 * pulse);
  glow.addColorStop(0, c.mid);
  glow.addColorStop(0.4, c.glow + '44');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(e.x, e.y, 34 * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.translate(e.x, e.y);
  ctx.rotate(e.angle);
  if (e.kind === 'prism') {
    // Four-point star
    ctx.fillStyle = c.core;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const r = i % 2 === 0 ? 15 : 6;
      const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
      ctx[i === 0 ? 'moveTo' : 'lineTo'](Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = c.mid;
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fill();
  } else if (e.kind === FLAME_FROST) {
    // Ice shard: diamond with a bright core
    ctx.fillStyle = c.mid;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(10, 0);
    ctx.lineTo(0, 14);
    ctx.lineTo(-10, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = c.core;
    ctx.beginPath();
    ctx.moveTo(0, -7);
    ctx.lineTo(5, 0);
    ctx.lineTo(0, 7);
    ctx.lineTo(-5, 0);
    ctx.closePath();
    ctx.fill();
  } else {
    // Warm ember: flame drop
    ctx.fillStyle = c.mid;
    ctx.beginPath();
    ctx.moveTo(0, -15);
    ctx.quadraticCurveTo(11, 2, 7, 8);
    ctx.quadraticCurveTo(0, 15, -7, 8);
    ctx.quadraticCurveTo(-11, 2, 0, -15);
    ctx.fill();
    ctx.fillStyle = c.core;
    ctx.beginPath();
    ctx.arc(0, 4, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  // Prism tag so its value is obvious at a glance
  if (e.kind === 'prism') {
    ctx.font = 'bold 10px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe27a';
    ctx.fillText('×50', e.x, e.y + 28);
  }
}

export { chance };

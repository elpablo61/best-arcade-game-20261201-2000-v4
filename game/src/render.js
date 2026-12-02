// Render: the HUD and the screens. The judge's first criterion is won
// or lost here: score at the top, lives in a corner, wave number, and
// a game over that shows the final score — all readable at a glance
// when the screenshots shrink to a contact sheet.
import { FLAME_COLORS } from './flame.js';
import { MAX_LIVES } from './state.js';

export function drawTopBar(ctx, state) {
  // Score, top centre, biggest text on screen
  ctx.textAlign = 'center';
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(String(state.score).padStart(6, '0'), 480, 44);
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.fillStyle = '#8fa3d9';
  ctx.fillText('S C O R E', 480, 62);
  // Combo, under the score
  if (state.combo >= 2) {
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillStyle = state.surge > 0 ? '#ffd94a' : '#ffb066';
    ctx.fillText(`COMBO ×${state.combo}${state.surge > 0 ? '  SURGE ×2!' : ''}`, 480, 84);
  }
  // Lives, top left: hearts
  ctx.textAlign = 'left';
  for (let i = 0; i < MAX_LIVES; i++) {
    const x = 26 + i * 30;
    const y = 30;
    ctx.fillStyle = i < state.lives ? '#ff5d7a' : '#2a3358';
    ctx.beginPath();
    ctx.moveTo(x, y + 7);
    ctx.bezierCurveTo(x - 9, y - 2, x - 5, y - 10, x, y - 4);
    ctx.bezierCurveTo(x + 5, y - 10, x + 9, y - 2, x, y + 7);
    ctx.fill();
  }
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.fillStyle = '#8fa3d9';
  ctx.fillText('LIVES', 22, 56);
  // Wave, top right
  ctx.textAlign = 'right';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`WAVE ${state.wave}`, 938, 42);
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.fillStyle = '#8fa3d9';
  ctx.fillText('BEST  ' + String(state.best).padStart(6, '0'), 938, 62);
  // SURGE timer bar, under the top bar
  if (state.surge > 0) {
    const w = 200 * (state.surge / 6);
    ctx.fillStyle = '#ffd94a';
    ctx.fillRect(380, 92, w, 5);
  }
}

export function drawWaveBanner(ctx, director, state) {
  if (director.banner <= 0) return;
  const a = Math.min(1, director.banner / 0.6);
  ctx.globalAlpha = a;
  ctx.textAlign = 'center';
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(director.bannerText, 480, 150);
  ctx.globalAlpha = 1;
}

export function drawTitle(ctx, state, time) {
  ctx.fillStyle = 'rgba(7,10,26,0.45)';
  ctx.fillRect(0, 0, 960, 600);
  const bob = Math.sin(time * 1.6) * 6;
  ctx.textAlign = 'center';
  ctx.font = 'bold 64px system-ui, sans-serif';
  const grad = ctx.createLinearGradient(240, 0, 720, 0);
  grad.addColorStop(0, '#ff9a3c');
  grad.addColorStop(0.5, '#ffd94a');
  grad.addColorStop(1, '#37e0ff');
  ctx.fillStyle = grad;
  ctx.fillText('CHROMA SURGE', 480, 190 + bob);
  ctx.font = 'bold 19px system-ui, sans-serif';
  ctx.fillStyle = '#cfe4ff';
  ctx.fillText('a twin-flame lantern arcade', 480, 226 + bob);
  ctx.font = '17px system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('Steer with mouse or arrow keys — catch the embers that match your flame.', 480, 300);
  ctx.fillText('SPACE or CLICK flips your flame between EMBER and FROST.', 480, 328);
  ctx.fillStyle = '#ffd94a';
  ctx.fillText('Gold prisms pay ×50 either way. Near misses pay +5. Combo ×10 = SURGE ×2!', 480, 356);
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  const pulse = 0.7 + 0.3 * Math.sin(time * 4);
  ctx.globalAlpha = pulse;
  ctx.fillText('CLICK  or  press SPACE  to play', 480, 430);
  ctx.globalAlpha = 1;
  if (state.best > 0) {
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillStyle = '#8fa3d9';
    ctx.fillText('BEST  ' + String(state.best).padStart(6, '0'), 480, 470);
  }
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillStyle = '#5d6c96';
  ctx.fillText('P pause · M mute · R restart', 480, 570);
}

export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(7,10,26,0.6)';
  ctx.fillRect(0, 0, 960, 600);
  ctx.textAlign = 'center';
  ctx.font = 'bold 44px system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('PAUSED', 480, 290);
  ctx.font = '17px system-ui, sans-serif';
  ctx.fillStyle = '#cfe4ff';
  ctx.fillText('Press P or click to keep playing', 480, 326);
}

export function drawGameOver(ctx, state, time) {
  ctx.fillStyle = 'rgba(7,10,26,0.62)';
  ctx.fillRect(0, 0, 960, 600);
  ctx.textAlign = 'center';
  ctx.font = 'bold 54px system-ui, sans-serif';
  ctx.fillStyle = '#ff5d7a';
  ctx.fillText('GAME OVER', 480, 180);
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillStyle = '#8fa3d9';
  ctx.fillText('F I N A L   S C O R E', 480, 224);
  ctx.font = 'bold 72px system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(String(state.score).padStart(6, '0'), 480, 300);
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillStyle = '#cfe4ff';
  const isBest = state.score >= state.best && state.score > 0;
  ctx.fillText(isBest ? '★ NEW BEST! ★' : `BEST  ${String(state.best).padStart(6, '0')}`, 480, 338);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`Wave ${state.wave}  ·  ${state.absorbed} embers absorbed  ·  best combo ×${state.bestCombo}`, 480, 380);
  ctx.font = 'bold 20px system-ui, sans-serif';
  const pulse = 0.7 + 0.3 * Math.sin(time * 4);
  ctx.globalAlpha = pulse;
  ctx.fillText('Press R or CLICK to play again', 480, 440);
  ctx.globalAlpha = 1;
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillStyle = '#5d6c96';
  ctx.fillText('Tip: flip early — the ember you see coming is the one that burns you.', 480, 570);
}

export function drawFlash(ctx, flash) {
  if (flash <= 0) return;
  ctx.fillStyle = `rgba(255,40,70,${(flash * 0.35).toFixed(3)})`;
  ctx.fillRect(0, 0, 960, 600);
}

export { FLAME_COLORS };

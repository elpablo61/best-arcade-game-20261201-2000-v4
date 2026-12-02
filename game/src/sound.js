// Sound: tiny WebAudio synth, no audio files. Every effect is an
// oscillator + gain envelope, so the game ships zero assets and still
// sounds like an arcade cabinet. M toggles mute.
export function createSound() {
  return { ctx: null, muted: false, combo: 0 };
}

function ensure(sound) {
  if (!sound.ctx) {
    try {
      sound.ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      sound.ctx = null;
    }
  }
  if (sound.ctx && sound.ctx.state === 'suspended') sound.ctx.resume();
  return sound.ctx;
}

function tone(sound, freq, dur, type, vol, slideTo) {
  if (sound.muted) return;
  const ctx = ensure(sound);
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
  gain.gain.setValueAtTime(vol, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + dur + 0.02);
}

export function playAbsorb(sound, combo) {
  // Pitch ladder climbs with the combo — the reward you can hear.
  const base = 520 * Math.pow(1.059, Math.min(combo, 24));
  tone(sound, base, 0.12, 'sine', 0.16, base * 1.5);
}

export function playPrism(sound) {
  tone(sound, 880, 0.1, 'triangle', 0.18, 1320);
  setTimeout(() => tone(sound, 1320, 0.16, 'triangle', 0.16, 1760), 70);
}

export function playHit(sound) {
  tone(sound, 160, 0.28, 'sawtooth', 0.22, 55);
  tone(sound, 90, 0.3, 'square', 0.12, 40);
}

export function playFlip(sound) {
  tone(sound, 340, 0.06, 'square', 0.07, 520);
}

export function playWave(sound) {
  tone(sound, 392, 0.12, 'triangle', 0.14);
  setTimeout(() => tone(sound, 523, 0.12, 'triangle', 0.14), 110);
  setTimeout(() => tone(sound, 659, 0.2, 'triangle', 0.16), 220);
}

export function playSurge(sound) {
  tone(sound, 660, 0.1, 'sawtooth', 0.1, 990);
  setTimeout(() => tone(sound, 990, 0.18, 'sawtooth', 0.1, 1320), 90);
}

export function playGameOver(sound) {
  const notes = [392, 330, 262, 196];
  notes.forEach((n, i) => setTimeout(() => tone(sound, n, 0.3, 'triangle', 0.16), i * 170));
}

export function toggleMute(sound) {
  sound.muted = !sound.muted;
  return sound.muted;
}

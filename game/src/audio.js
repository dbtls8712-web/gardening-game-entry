// Tiny WebAudio bleeps, generated in code — no sound files, no network.
// Everything is guarded: with no user gesture yet, or no audio device, the
// game simply stays quiet.

let ctx = null;
let muted = false;

export function ensureAudio() {
  try {
    if (typeof window === 'undefined') return;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') void ctx.resume();
  } catch {
    // Sound is optional; never let it break the game.
  }
}

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function tone(freq, dur, type, vol, delay) {
  if (muted || !ctx) return;
  try {
    const t0 = ctx.currentTime + (delay || 0);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(vol || 0.1, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  } catch {
    // Ignore audio errors.
  }
}

export function playClick() {
  tone(660, 0.06, 'triangle', 0.06);
}

export function playPlant() {
  tone(520, 0.08, 'triangle', 0.09);
  tone(780, 0.1, 'triangle', 0.08, 0.06);
}

export function playWater() {
  tone(880, 0.12, 'sine', 0.07);
  tone(660, 0.14, 'sine', 0.07, 0.08);
  tone(440, 0.16, 'sine', 0.06, 0.16);
}

export function playHarvest() {
  tone(523, 0.09, 'triangle', 0.1);
  tone(659, 0.09, 'triangle', 0.1, 0.07);
  tone(784, 0.14, 'triangle', 0.1, 0.14);
}

export function playCoin() {
  tone(988, 0.08, 'sine', 0.09);
  tone(1319, 0.16, 'sine', 0.09, 0.07);
}

export function playDay() {
  tone(392, 0.12, 'sine', 0.08);
  tone(523, 0.16, 'sine', 0.08, 0.1);
}

export function playError() {
  tone(180, 0.14, 'square', 0.05);
}

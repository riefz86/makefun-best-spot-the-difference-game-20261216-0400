// Tiny WebAudio synth: no audio files, everything is oscillators.
let ctx = null;
let muted = false;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = 'sine', gain = 0.16) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t0 = ac.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function isMuted() { return muted; }
export function toggleMute() { muted = !muted; return muted; }

export function playFind(combo = 1) {
  const base = 660 + Math.min(combo, 6) * 60;
  tone(base, 0, 0.16, 'triangle', 0.2);
  tone(base * 1.5, 0.07, 0.22, 'triangle', 0.18);
  tone(base * 2, 0.14, 0.3, 'sine', 0.12);
}
export function playWrong() {
  tone(160, 0, 0.22, 'sawtooth', 0.07);
  tone(120, 0.08, 0.26, 'sawtooth', 0.07);
}
export function playHint() {
  tone(880, 0, 0.14, 'sine', 0.12);
  tone(1174, 0.1, 0.2, 'sine', 0.12);
}
export function playTick() { tone(1046, 0, 0.06, 'square', 0.045); }
export function playWin() {
  [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.11, 0.34, 'triangle', 0.18));
}
export function playLose() {
  [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.16, 0.32, 'triangle', 0.14));
}
export function playClick() { tone(740, 0, 0.07, 'triangle', 0.08); }

// Ember Clash — synthesized sound effects with plain WebAudio, no audio files.
// One clear job: short blips for hits, blocks, bolts and round calls. The game
// plays fine muted; audio starts only after the player's first key press.

let context = null;

function ensureContext() {
  if (context) return context;
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    context = new AudioContextClass();
  } catch {
    context = null;
  }
  return context;
}

export function unlockAudio() {
  const ctx = ensureContext();
  if (ctx && ctx.state === 'suspended') ctx.resume();
}

function blip(freqStart, freqEnd, duration, type, volume) {
  const ctx = ensureContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqStart, now);
  osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playHit() { blip(220, 55, 0.12, 'square', 0.16); }
export function playBlock() { blip(520, 340, 0.07, 'triangle', 0.12); }
export function playBolt() { blip(880, 180, 0.22, 'sawtooth', 0.10); }
export function playJump() { blip(300, 620, 0.10, 'sine', 0.08); }
export function playRound() { blip(440, 660, 0.18, 'triangle', 0.14); }
export function playKo() {
  blip(160, 40, 0.5, 'sawtooth', 0.18);
  blip(90, 30, 0.6, 'square', 0.12);
}

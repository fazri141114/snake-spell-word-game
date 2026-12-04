// Tiny WebAudio bleeps — no sound files, everything is synthesized.
// Sound is off until the player interacts, so browsers allow it.
let audioCtx = null;
let muted = false;

function ensureCtx() {
  if (audioCtx === null) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    audioCtx = new AudioContext();
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function beep(freq, ms, type, gainValue) {
  if (muted) return;
  const audio = ensureCtx();
  if (!audio) return;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = type || 'sine';
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(gainValue ?? 0.12, audio.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + ms / 1000);
  osc.connect(gain).connect(audio.destination);
  osc.start();
  osc.stop(audio.currentTime + ms / 1000);
}

export const sounds = {
  letter() { beep(660, 90, 'sine', 0.12); },
  wrong() { beep(140, 220, 'sawtooth', 0.1); },
  word() { beep(523, 110, 'sine', 0.12); setTimeout(() => beep(784, 160, 'sine', 0.12), 110); },
  over() { beep(392, 160, 'triangle', 0.12); setTimeout(() => beep(262, 260, 'triangle', 0.12), 160); },
  click() { beep(880, 50, 'sine', 0.08); },
};

export function toggleMuted() {
  muted = !muted;
  return muted;
}

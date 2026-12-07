// Tiny generative WebAudio blips; created lazily after a user gesture, never required.
let ctx = null;
let enabled = false;

export function armAudio() {
  if (enabled) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    enabled = true;
  } catch {
    ctx = null;
  }
}

export function playTone(freq, seconds = 0.12, type = 'sine', gain = 0.05) {
  if (!ctx || !enabled) return;
  try {
    if (ctx.state === 'suspended') ctx.resume();
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(gain, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + seconds);
    osc.connect(g).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + seconds);
  } catch {
    // Audio is decoration; a silent game is still a complete game.
  }
}

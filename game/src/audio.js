// Tiny synthesised sounds, Web Audio only, no audio files. The context is
// created on the first user gesture, as browsers require.
export function createAudio() {
  let ctx = null;
  let muted = false;
  function ensure() {
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type, vol, when = 0) {
    if (muted) return;
    const c = ensure();
    if (!c) return;
    const t0 = c.currentTime + when;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol || 0.12, t0 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }
  return {
    unlock() { ensure(); },
    click() { tone(660, 0.08, 'triangle', 0.08); },
    pickup() { tone(523, 0.12, 'sine', 0.12); tone(784, 0.18, 'sine', 0.1, 0.09); },
    locked() { tone(180, 0.15, 'square', 0.05); tone(140, 0.2, 'square', 0.05, 0.1); },
    sparkle() { tone(880, 0.1, 'sine', 0.1); tone(1174, 0.12, 'sine', 0.1, 0.07); tone(1568, 0.2, 'sine', 0.08, 0.14); },
    win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.35, 'triangle', 0.11, i * 0.13)); },
    toggleMute() { muted = !muted; return muted; },
    isMuted() { return muted; },
  };
}

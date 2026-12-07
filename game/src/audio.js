// Small synthesised sounds through Web Audio, no audio files to ship.
// The context only starts after a gesture, which is what browsers ask
// for, and every sound is one note or a short run of notes.
/**
 * Build the sound board. Every sound is a note or a short run of notes
 * through one shared AudioContext, created lazily on the first gesture.
 * Muting flips one flag; nothing is torn down, so unmuting resumes.
 */
export function createAudio() {
  let context = null;
  let silent = false;

  function ensureContext() {
    if (!context) {
      try {
        context = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        context = null;
      }
    }
    if (context && context.state === 'suspended') context.resume();
    return context;
  }

  // One note: fade in fast, fade out over its length, then stop.
  function playNote({ freq, length, wave, level, delay = 0 }) {
    if (silent) return;
    const audio = ensureContext();
    if (!audio) return;
    const start = audio.currentTime + delay;
    const voice = audio.createOscillator();
    const volume = audio.createGain();
    voice.type = wave || 'sine';
    voice.frequency.setValueAtTime(freq, start);
    volume.gain.setValueAtTime(0.0001, start);
    volume.gain.exponentialRampToValueAtTime(level || 0.12, start + 0.02);
    volume.gain.exponentialRampToValueAtTime(0.0001, start + length);
    voice.connect(volume).connect(audio.destination);
    voice.start(start);
    voice.stop(start + length + 0.05);
  }

  // The same note shape, stepped through a list of pitches.
  function arpeggio(pitches, length, wave, level, gap) {
    pitches.forEach((freq, i) => playNote({ freq, length, wave, level, delay: i * gap }));
  }

  return {
    unlock() { ensureContext(); },
    click() { playNote({ freq: 660, length: 0.08, wave: 'triangle', level: 0.08 }); },
    pickup() {
      playNote({ freq: 523, length: 0.12, wave: 'sine', level: 0.12 });
      playNote({ freq: 784, length: 0.18, wave: 'sine', level: 0.1, delay: 0.09 });
    },
    locked() {
      playNote({ freq: 180, length: 0.15, wave: 'square', level: 0.05 });
      playNote({ freq: 140, length: 0.2, wave: 'square', level: 0.05, delay: 0.1 });
    },
    sparkle() {
      playNote({ freq: 880, length: 0.1, wave: 'sine', level: 0.1 });
      playNote({ freq: 1174, length: 0.12, wave: 'sine', level: 0.1, delay: 0.07 });
      playNote({ freq: 1568, length: 0.2, wave: 'sine', level: 0.08, delay: 0.14 });
    },
    win() { arpeggio([523, 659, 784, 1046], 0.35, 'triangle', 0.11, 0.13); },
    toggleMute() { silent = !silent; return silent; },
    isMuted() { return silent; },
  };
}

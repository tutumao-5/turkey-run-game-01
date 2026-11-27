// All sound is synthesised with WebAudio: no audio files, no network.
// A little plucked banjo-ish loop under the game, plus one-shot effects for
// jumping, picking corn, stumbling, the farmer's shout and escaping.

const MELODY = [
  // [midi note, beats] — a jaunty autumn walk in C major pentatonic.
  [72, 1], [76, 1], [79, 1], [76, 1], [74, 1], [72, 1], [67, 2],
  [72, 1], [76, 1], [79, 1], [81, 1], [79, 1], [76, 1], [74, 2],
  [74, 1], [76, 1], [79, 1], [76, 1], [72, 1], [74, 1], [67, 2],
  [67, 1], [72, 1], [74, 1], [76, 1], [79, 1], [76, 1], [72, 4],
];

function midiToHz(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export function createAudio() {
  let context = null;
  let master = null;
  let musicGain = null;
  let muted = false;
  let musicTimer = null;
  let step = 0;

  function ensure() {
    if (context) return true;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      context = new AC();
      master = context.createGain();
      master.gain.value = 0.5;
      master.connect(context.destination);
      musicGain = context.createGain();
      musicGain.gain.value = 0.16;
      musicGain.connect(master);
    } catch {
      return false;
    }
    return true;
  }

  function tone(freq, seconds, type, volume, when = 0, slideTo = null) {
    if (!context || muted) return;
    const t0 = context.currentTime + when;
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + seconds);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(volume, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + seconds);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t0);
    osc.stop(t0 + seconds + 0.05);
  }

  function pluck(midi, when) {
    if (!context || muted) return;
    const t0 = context.currentTime + when;
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(midiToHz(midi), t0);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(0.5, t0 + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.5);
    osc.connect(gain);
    gain.connect(musicGain);
    osc.start(t0);
    osc.stop(t0 + 0.55);
  }

  function scheduleMusic() {
    if (!context || muted) return;
    const beat = 0.42;
    let when = 0;
    for (let i = 0; i < 4; i += 1) {
      const [note, beats] = MELODY[step % MELODY.length];
      pluck(note, when);
      if (step % 4 === 0) pluck(note - 12, when);
      when += beats * beat;
      step += 1;
    }
    musicTimer = window.setTimeout(scheduleMusic, when * 1000);
  }

  return {
    get muted() {
      return muted;
    },
    unlock() {
      if (!ensure()) return;
      if (context.state === 'suspended') void context.resume();
    },
    startMusic() {
      if (!ensure() || musicTimer !== null) return;
      step = 0;
      scheduleMusic();
    },
    stopMusic() {
      if (musicTimer !== null) {
        window.clearTimeout(musicTimer);
        musicTimer = null;
      }
    },
    setMuted(value) {
      muted = value;
      if (master) master.gain.value = muted ? 0 : 0.5;
      if (muted) this.stopMusic();
    },
    jump() {
      tone(320, 0.16, 'sine', 0.35, 0, 640);
    },
    doubleJump() {
      tone(420, 0.14, 'sine', 0.3, 0, 840);
    },
    slide() {
      tone(220, 0.12, 'sawtooth', 0.12, 0, 140);
    },
    pickup() {
      tone(880, 0.1, 'sine', 0.3);
      tone(1318, 0.14, 'sine', 0.28, 0.07);
    },
    feather() {
      tone(660, 0.12, 'sine', 0.3);
      tone(880, 0.12, 'sine', 0.3, 0.09);
      tone(1320, 0.2, 'sine', 0.3, 0.18);
    },
    dodge() {
      tone(520, 0.08, 'square', 0.14, 0, 780);
    },
    stumble() {
      tone(160, 0.3, 'sawtooth', 0.4, 0, 60);
      tone(90, 0.35, 'square', 0.3, 0.05, 45);
    },
    gobble() {
      // Three quick low clucks, like a startled turkey.
      tone(300, 0.09, 'square', 0.22, 0, 180);
      tone(260, 0.09, 'square', 0.22, 0.11, 150);
      tone(340, 0.14, 'square', 0.24, 0.22, 200);
    },
    shout() {
      // The farmer spots the turkey: a rising sawtooth yell.
      tone(180, 0.4, 'sawtooth', 0.3, 0, 420);
      tone(240, 0.3, 'sawtooth', 0.25, 0.1, 520);
    },
    caught() {
      tone(392, 0.25, 'triangle', 0.35);
      tone(311, 0.25, 'triangle', 0.35, 0.24);
      tone(233, 0.6, 'triangle', 0.35, 0.48);
    },
    escaped() {
      const notes = [72, 76, 79, 84, 79, 84, 88];
      notes.forEach((note, i) => tone(midiToHz(note), 0.28, 'triangle', 0.32, i * 0.14));
    },
  };
}

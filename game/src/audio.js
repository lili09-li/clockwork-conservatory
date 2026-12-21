// Synthesised sound for The Clockwork Conservatory: no audio files,
// everything is WebAudio oscillators and filtered noise, made on the
// first user gesture so the browser allows it.

let ctx = null;
let master = null;
let fountainNode = null;

export function ensureAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  return ctx;
}

function tone(freq, { type = 'sine', dur = 0.18, gain = 0.2, slideTo = null, delay = 0 } = {}) {
  if (!ensureAudio()) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  env.gain.setValueAtTime(0, t0);
  env.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(env).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst({ dur = 0.12, gain = 0.15, freq = 1800, q = 1, delay = 0 } = {}) {
  if (!ensureAudio()) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  filter.Q.value = q;
  const env = ctx.createGain();
  env.gain.value = gain;
  src.connect(filter).connect(env).connect(master);
  src.start(t0);
}

export const sfx = {
  click() { tone(880, { type: 'triangle', dur: 0.06, gain: 0.08 }); },
  drawer() { noiseBurst({ dur: 0.25, freq: 420, q: 2, gain: 0.12 }); tone(140, { type: 'triangle', dur: 0.2, gain: 0.06 }); },
  pickup() { tone(660, { dur: 0.12, gain: 0.12 }); tone(990, { dur: 0.16, gain: 0.1, delay: 0.07 }); },
  snip() { noiseBurst({ dur: 0.07, freq: 3200, q: 3, gain: 0.16 }); noiseBurst({ dur: 0.07, freq: 2600, q: 3, gain: 0.14, delay: 0.14 }); },
  splash() { noiseBurst({ dur: 0.4, freq: 900, q: 0.7, gain: 0.14 }); },
  clunk() { tone(110, { type: 'square', dur: 0.14, gain: 0.1, slideTo: 70 }); noiseBurst({ dur: 0.1, freq: 500, gain: 0.1 }); },
  dialTick() { tone(1250, { type: 'square', dur: 0.04, gain: 0.05 }); },
  safeOpen() { [523, 659, 784].forEach((f, i) => tone(f, { type: 'triangle', dur: 0.3, gain: 0.14, delay: i * 0.1 })); },
  weight() { tone(392, { type: 'triangle', dur: 0.22, gain: 0.1 }); tone(196, { dur: 0.3, gain: 0.07, delay: 0.03 }); },
  bell() {
    [0, 0.55, 1.1].forEach((d) => {
      tone(659, { dur: 1.4, gain: 0.16, delay: d });
      tone(1318, { dur: 0.9, gain: 0.05, delay: d });
      tone(1975, { dur: 0.5, gain: 0.02, delay: d });
    });
  },
  keyBeep() { tone(1046, { type: 'square', dur: 0.07, gain: 0.06 }); },
  denied() { tone(220, { type: 'sawtooth', dur: 0.22, gain: 0.08 }); tone(185, { type: 'sawtooth', dur: 0.3, gain: 0.08, delay: 0.12 }); },
  bolt() { tone(90, { type: 'square', dur: 0.25, gain: 0.14, slideTo: 60 }); noiseBurst({ dur: 0.18, freq: 700, gain: 0.12 }); },
  doorOpen() {
    noiseBurst({ dur: 0.9, freq: 300, q: 4, gain: 0.06 });
    [392, 523, 659, 784].forEach((f, i) => tone(f, { type: 'triangle', dur: 0.7, gain: 0.12, delay: 0.25 + i * 0.16 }));
  },
  hint() { tone(1175, { dur: 0.2, gain: 0.08 }); tone(1568, { dur: 0.3, gain: 0.07, delay: 0.1 }); },
};

/** Gentle looped fountain water, started once the vines are cut. */
export function startFountain() {
  if (!ensureAudio() || fountainNode) return;
  const len = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i += 1) {
    const white = Math.random() * 2 - 1;
    last = last * 0.82 + white * 0.18; // brown-ish, soft
    data[i] = last * 0.6;
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 1400;
  filter.Q.value = 0.5;
  const gain = ctx.createGain();
  gain.gain.value = 0;
  gain.gain.linearRampToValueAtTime(0.045, ctx.currentTime + 2);
  src.connect(filter).connect(gain).connect(master);
  src.start();
  fountainNode = { src, gain };
}

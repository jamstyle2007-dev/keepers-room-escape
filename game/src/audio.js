// Tiny WebAudio sound effects, synthesised on the spot: no audio files,
// no network. Clicks have weight, pickups chime, locks clunk open.

let ctx = null;
let muted = false;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function tone(freq, start, dur, type = "sine", gain = 0.12) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t = ac.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noiseBurst(start, dur, gain = 0.08) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const buffer = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const amp = ac.createGain();
  amp.gain.value = gain;
  const filter = ac.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 900;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(ac.currentTime + start);
}

export const sfx = {
  click()  { tone(660, 0, 0.06, "triangle", 0.05); },
  search() { noiseBurst(0, 0.18, 0.05); tone(392, 0.02, 0.1, "triangle", 0.04); },
  pickup() { tone(784, 0, 0.12, "sine", 0.1); tone(1047, 0.09, 0.18, "sine", 0.1); },
  denied() { tone(196, 0, 0.16, "square", 0.05); tone(185, 0.12, 0.2, "square", 0.05); },
  key()    { tone(1175, 0, 0.07, "square", 0.04); },
  dial()   { noiseBurst(0, 0.05, 0.06); tone(523, 0, 0.08, "triangle", 0.07); },
  unlock() {
    noiseBurst(0, 0.12, 0.12);               // the clunk
    tone(262, 0.02, 0.22, "triangle", 0.12);
    tone(784, 0.14, 0.3, "sine", 0.1);       // the chime
    tone(1047, 0.24, 0.4, "sine", 0.09);
  },
  creak()  { tone(98, 0, 0.5, "sawtooth", 0.035); tone(147, 0.18, 0.45, "sawtooth", 0.03); },
  meow()   { tone(740, 0, 0.14, "sine", 0.07); tone(587, 0.13, 0.22, "sine", 0.07); },
  escape() {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.14, 0.55, "sine", 0.1));
    tone(1319, 0.6, 0.9, "sine", 0.09);
  },
};

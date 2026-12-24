// Synthesised sounds via Web Audio. No audio files. Browsers require a user gesture
// before audio starts, so call unlockAudio() on the first tap.

type Tone = { freq: number; dur: number; type?: OscillatorType; gain?: number; slideTo?: number; delay?: number };

let ctx: AudioContext | null = null;
let muted = false;
let crowdGain: GainNode | null = null;

export function setMuted(value: boolean) {
  muted = value;
  if (crowdGain && ctx) crowdGain.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
}
export function isMuted() { return muted; }

export function unlockAudio() {
  if (typeof window === 'undefined') return;
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  ensureCrowd();
}

function play(tones: Tone[]) {
  if (muted || !ctx || ctx.state !== 'running') return;
  const now = ctx.currentTime;
  for (const t of tones) {
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    const start = now + (t.delay ?? 0);
    osc.type = t.type ?? 'sine';
    osc.frequency.setValueAtTime(t.freq, start);
    if (t.slideTo) osc.frequency.exponentialRampToValueAtTime(t.slideTo, start + t.dur);
    amp.gain.setValueAtTime(0.0001, start);
    amp.gain.exponentialRampToValueAtTime(t.gain ?? 0.2, start + 0.01);
    amp.gain.exponentialRampToValueAtTime(0.0001, start + t.dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + t.dur + 0.02);
  }
}

/** Looping filtered noise that behaves like a stadium crowd. Level is driven by setCrowd(). */
function ensureCrowd() {
  if (!ctx || crowdGain) return;
  const seconds = 2;
  const buffer = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const band = ctx.createBiquadFilter();
  band.type = 'bandpass';
  band.frequency.value = 900;
  band.Q.value = 0.7;
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 3200;
  crowdGain = ctx.createGain();
  crowdGain.gain.value = 0;
  src.connect(band).connect(lp).connect(crowdGain).connect(ctx.destination);
  src.start();
}

/** Raise or lower the crowd. level 0..1. Ramps over `seconds`. */
export function setCrowd(level: number, seconds = 0.6) {
  if (!ctx || !crowdGain) return;
  const target = muted ? 0 : Math.max(0, Math.min(1, level)) * 0.45;
  crowdGain.gain.cancelScheduledValues(ctx.currentTime);
  crowdGain.gain.setValueAtTime(crowdGain.gain.value, ctx.currentTime);
  crowdGain.gain.linearRampToValueAtTime(target, ctx.currentTime + seconds);
}

export const sfx = {
  packShake: () => play([{ freq: 180, slideTo: 260, dur: 0.5, type: 'triangle', gain: 0.12 }]),
  deal: () => play([{ freq: 520, dur: 0.08, type: 'square', gain: 0.05 }]),
  flip: () => play([{ freq: 600, slideTo: 800, dur: 0.1, type: 'triangle', gain: 0.14 }]),
  tick: () => play([{ freq: 1800, dur: 0.025, type: 'square', gain: 0.04 }]),
  nation: () => play([{ freq: 440, dur: 0.12, gain: 0.14 }, { freq: 660, dur: 0.14, delay: 0.1, gain: 0.14 }]),
  club: () => play([{ freq: 784, dur: 0.12, gain: 0.14 }, { freq: 988, dur: 0.22, delay: 0.1, gain: 0.14 }]),
  legendaryChord: () => play([
    { freq: 523, dur: 0.6, gain: 0.18, type: 'sawtooth' },
    { freq: 659, dur: 0.6, gain: 0.16, type: 'sawtooth' },
    { freq: 784, dur: 0.6, gain: 0.16, type: 'sawtooth' },
    { freq: 1047, dur: 0.9, delay: 0.15, gain: 0.2 },
  ]),
  squadComplete: () => play([
    { freq: 392, dur: 0.2, gain: 0.18 }, { freq: 523, dur: 0.2, delay: 0.15, gain: 0.18 },
    { freq: 659, dur: 0.2, delay: 0.3, gain: 0.18 }, { freq: 784, dur: 0.5, delay: 0.45, gain: 0.2 },
  ]),
};

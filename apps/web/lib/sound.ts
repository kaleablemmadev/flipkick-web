// Synthesised game sounds via Web Audio. No audio files; works offline.
// Browsers block audio until a user gesture, so call unlockAudio() on the first tap.

type Tone = { freq: number; dur: number; type?: OscillatorType; gain?: number; slideTo?: number; delay?: number };

let ctx: AudioContext | null = null;
let muted = false;

export function setMuted(value: boolean) { muted = value; }
export function isMuted() { return muted; }

export function unlockAudio() {
  if (typeof window === 'undefined') return;
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') void ctx.resume();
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

export const sfx = {
  packShake: () => play([{ freq: 180, slideTo: 260, dur: 0.5, type: 'triangle', gain: 0.15 }]),
  deal: () => play([{ freq: 520, dur: 0.08, type: 'square', gain: 0.06 }]),
  flipCommon: () => play([{ freq: 660, slideTo: 880, dur: 0.12, type: 'triangle', gain: 0.18 }]),
  flipRare: () => play([{ freq: 660, slideTo: 990, dur: 0.14, gain: 0.2 }, { freq: 990, dur: 0.18, delay: 0.09, gain: 0.16 }]),
  flipEpic: () => play([
    { freq: 523, dur: 0.15, gain: 0.2 },
    { freq: 659, dur: 0.15, delay: 0.1, gain: 0.2 },
    { freq: 784, dur: 0.3, delay: 0.2, gain: 0.22 },
  ]),
  flipLegendary: () => play([
    { freq: 523, dur: 0.15, gain: 0.22, type: 'sawtooth' },
    { freq: 659, dur: 0.15, delay: 0.1, gain: 0.22, type: 'sawtooth' },
    { freq: 784, dur: 0.15, delay: 0.2, gain: 0.22, type: 'sawtooth' },
    { freq: 1047, dur: 0.6, delay: 0.3, gain: 0.25 },
    { freq: 1319, dur: 0.6, delay: 0.3, gain: 0.12 },
  ]),
  squadComplete: () => play([
    { freq: 392, dur: 0.2, gain: 0.2 },
    { freq: 523, dur: 0.2, delay: 0.15, gain: 0.2 },
    { freq: 659, dur: 0.2, delay: 0.3, gain: 0.2 },
    { freq: 784, dur: 0.5, delay: 0.45, gain: 0.22 },
  ]),
};

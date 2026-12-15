// 纯 Web Audio 实时合成复古音效 + 共享主总线（带动态压缩器防爆音、提升响度）
let ctx: AudioContext | null = null;
let sfxBus: GainNode | null = null;
let compressor: DynamicsCompressorNode | null = null;
let volume = 0.85;
let muted = false;

export function getAudioContext(): { ctx: AudioContext; destination: AudioNode } | null {
  try {
    if (!ctx) {
      ctx = new AudioContext();
      compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -14;
      compressor.knee.value = 18;
      compressor.ratio.value = 6;
      compressor.attack.value = 0.005;
      compressor.release.value = 0.15;
      compressor.connect(ctx.destination);

      sfxBus = ctx.createGain();
      sfxBus.connect(compressor);
    }
    sfxBus!.gain.value = muted ? 0 : volume * 1.15;
    if (ctx.state === 'suspended') void ctx.resume();
    return { ctx, destination: compressor! };
  } catch {
    return null;
  }
}

export function setAudio(v: number, m: boolean) {
  volume = v;
  muted = m;
  if (sfxBus) sfxBus.gain.value = muted ? 0 : volume * 1.15;
}

function tone(freq: number, dur: number, type: OscillatorType = 'square', gain = 0.34, when = 0, slideTo?: number) {
  const ready = getAudioContext();
  if (!ready || !sfxBus || muted) return;
  const { ctx: c } = ready;
  const o = c.createOscillator();
  const g = c.createGain();
  const t = c.currentTime + when;
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g);
  g.connect(sfxBus);
  o.start(t);
  o.stop(t + dur + 0.03);
}

function noise(dur: number, gain = 0.32, when = 0, freq = 1800) {
  const ready = getAudioContext();
  if (!ready || !sfxBus || muted) return;
  const { ctx: c } = ready;
  const len = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource();
  src.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = freq;
  const g = c.createGain();
  g.gain.value = gain;
  src.connect(f);
  f.connect(g);
  g.connect(sfxBus);
  src.start(c.currentTime + when);
}

const semis = (base: number, n: number) => base * Math.pow(2, n / 12);

export const sfx = {
  hover: () => tone(1480, 0.025, 'triangle', 0.08),
  click: () => tone(880, 0.045, 'square', 0.2),
  select: () => tone(620, 0.075, 'square', 0.24, 0, 930),
  deselect: () => tone(560, 0.065, 'square', 0.2, 0, 380),
  discard: () => noise(0.2, 0.42, 0, 2400),
  deal: () => noise(0.07, 0.28, 0, 3400),
  /** 连击筹码：每一步升一个半音 */
  chip: (i: number) => {
    const f = semis(392, Math.min(i, 24));
    tone(f, 0.09, 'square', 0.25);
    tone(f * 2, 0.06, 'triangle', 0.14, 0.01);
  },
  mult: () => tone(220, 0.17, 'sawtooth', 0.28, 0, 440),
  xmult: () => {
    tone(330, 0.09, 'sawtooth', 0.28);
    tone(660, 0.2, 'sawtooth', 0.3, 0.07, 990);
  },
  fizzle: () => tone(200, 0.2, 'triangle', 0.26, 0, 110),
  right: () => {
    tone(880, 0.08, 'square', 0.24);
    tone(1320, 0.14, 'square', 0.26, 0.06);
  },
  wrong: () => tone(165, 0.32, 'sawtooth', 0.3, 0, 85),
  coin: () => {
    tone(1250, 0.06, 'square', 0.22);
    tone(1870, 0.14, 'square', 0.24, 0.05);
  },
  total: () => {
    noise(0.32, 0.32, 0, 900);
    tone(110, 0.42, 'sawtooth', 0.32, 0, 55);
  },
  clear: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, 'square', 0.24, i * 0.09)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.24, 'triangle', 0.28, i * 0.14)),
};

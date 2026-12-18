// 纯 Web Audio 实时合成复古音效 + 共享主总线（带动态压缩器防爆音、提升响度）
let ctx: AudioContext | null = null;
let sfxBus: GainNode | null = null;
let compressor: DynamicsCompressorNode | null = null;
let volume = 0.9;
let muted = false;

export function getAudioContext(): { ctx: AudioContext; destination: AudioNode } | null {
  try {
    if (!ctx) {
      ctx = new AudioContext();
      compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -8;
      compressor.knee.value = 14;
      compressor.ratio.value = 8;
      compressor.attack.value = 0.003;
      compressor.release.value = 0.12;
      compressor.connect(ctx.destination);

      sfxBus = ctx.createGain();
      sfxBus.connect(compressor);
    }
    sfxBus!.gain.value = muted ? 0 : volume * 2.2;
    if (ctx.state === 'suspended') void ctx.resume();
    return { ctx, destination: compressor! };
  } catch {
    return null;
  }
}

export function setAudio(v: number, m: boolean) {
  volume = v;
  muted = m;
  if (sfxBus) sfxBus.gain.value = muted ? 0 : volume * 2.2;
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
  hover: () => {
    const pitch = 1380 + Math.random() * 220;
    tone(pitch, 0.022, 'triangle', 0.13);
  },
  click: () => tone(880, 0.045, 'square', 0.36),
  select: () => tone(620, 0.075, 'square', 0.42, 0, 930),
  deselect: () => tone(560, 0.065, 'square', 0.36, 0, 380),
  discard: () => noise(0.2, 0.65, 0, 2400),
  deal: () => noise(0.07, 0.48, 0, 3400),
  /** 连击筹码：每一步升一个半音 */
  chip: (i: number) => {
    const f = semis(392, Math.min(i, 24));
    tone(f, 0.095, 'square', 0.44);
    tone(f * 2, 0.065, 'triangle', 0.25, 0.01);
  },
  /** 连击倍率：随步数升调更上头 */
  mult: (i = 0) => {
    const f = semis(220, Math.min(i, 16));
    tone(f, 0.17, 'sawtooth', 0.48, 0, f * 2);
  },
  /** 连击乘倍：双声部上冲 */
  xmult: (i = 0) => {
    const f = semis(330, Math.min(i, 16));
    tone(f, 0.09, 'sawtooth', 0.5);
    tone(f * 2, 0.21, 'sawtooth', 0.54, 0.065, f * 3);
  },
  /** 玻璃卡碎裂：清脆高频爆裂 + 玻璃碴坠落 */
  shatter: () => {
    noise(0.16, 0.72, 0, 5200);
    noise(0.24, 0.48, 0.05, 3100);
    tone(2200, 0.07, 'triangle', 0.35, 0, 980);
    tone(1680, 0.09, 'square', 0.26, 0.045, 620);
    tone(1240, 0.12, 'triangle', 0.22, 0.09, 410);
  },
  /** 撕开补充包卡袋：撕纸刷声 + 闪光和弦 */
  packRip: () => {
    noise(0.18, 0.68, 0, 2600);
    noise(0.12, 0.45, 0.09, 4200);
    [523, 659, 784, 1047].forEach((f, idx) => tone(f, 0.12, 'triangle', 0.32, 0.1 + idx * 0.045));
  },
  /** 计分盒爆分点燃火焰：低频呼啸 + 火花噼啪 */
  ignite: () => {
    noise(0.35, 0.58, 0, 620);
    tone(140, 0.28, 'sawtooth', 0.4, 0, 320);
    tone(880, 0.11, 'triangle', 0.24, 0.06, 1320);
  },
  fizzle: () => tone(200, 0.2, 'triangle', 0.45, 0, 110),
  right: () => {
    tone(880, 0.08, 'square', 0.42);
    tone(1320, 0.15, 'square', 0.46, 0.06);
  },
  wrong: () => tone(165, 0.32, 'sawtooth', 0.5, 0, 85),
  coin: () => {
    tone(1250, 0.06, 'square', 0.4);
    tone(1870, 0.15, 'square', 0.44, 0.05);
  },
  total: () => {
    noise(0.32, 0.55, 0, 900);
    tone(110, 0.42, 'sawtooth', 0.54, 0, 55);
  },
  clear: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.19, 'square', 0.42, i * 0.09)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.25, 'triangle', 0.48, i * 0.14)),
};

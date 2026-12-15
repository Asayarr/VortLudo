// 纯 Web Audio 实时合成的复古音效，不依赖任何音频文件
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let volume = 0.6;
let muted = false;

function ac(): AudioContext | null {
  try {
    if (!ctx) {
      ctx = new AudioContext();
      master = ctx.createGain();
      master.connect(ctx.destination);
    }
    master!.gain.value = muted ? 0 : volume * 0.45;
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

export function setAudio(v: number, m: boolean) {
  volume = v;
  muted = m;
  if (master) master.gain.value = muted ? 0 : volume * 0.45;
}

function tone(freq: number, dur: number, type: OscillatorType = 'square', gain = 0.15, when = 0, slideTo?: number) {
  const c = ac();
  if (!c || !master || muted) return;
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
  g.connect(master);
  o.start(t);
  o.stop(t + dur + 0.03);
}

function noise(dur: number, gain = 0.12, when = 0, freq = 1800) {
  const c = ac();
  if (!c || !master || muted) return;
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
  g.connect(master);
  src.start(c.currentTime + when);
}

const semis = (base: number, n: number) => base * Math.pow(2, n / 12);

export const sfx = {
  hover: () => tone(1500, 0.025, 'square', 0.025),
  click: () => tone(880, 0.04, 'square', 0.06),
  select: () => tone(620, 0.07, 'square', 0.08, 0, 930),
  deselect: () => tone(560, 0.06, 'square', 0.06, 0, 380),
  discard: () => noise(0.2, 0.18, 0, 2400),
  deal: () => noise(0.06, 0.08, 0, 3500),
  /** 连击筹码：每一步升一个半音 */
  chip: (i: number) => {
    const f = semis(392, Math.min(i, 24));
    tone(f, 0.08, 'square', 0.08);
    tone(f * 2, 0.05, 'triangle', 0.035, 0.01);
  },
  mult: () => tone(220, 0.15, 'sawtooth', 0.09, 0, 440),
  xmult: () => {
    tone(330, 0.08, 'sawtooth', 0.09);
    tone(660, 0.18, 'sawtooth', 0.09, 0.07, 990);
  },
  fizzle: () => tone(200, 0.18, 'triangle', 0.08, 0, 110),
  right: () => {
    tone(880, 0.07, 'square', 0.07);
    tone(1320, 0.13, 'square', 0.07, 0.06);
  },
  wrong: () => tone(160, 0.3, 'sawtooth', 0.1, 0, 85),
  coin: () => {
    tone(1250, 0.05, 'square', 0.06);
    tone(1870, 0.12, 'square', 0.06, 0.05);
  },
  total: () => {
    noise(0.35, 0.14, 0, 900);
    tone(110, 0.4, 'sawtooth', 0.1, 0, 55);
  },
  clear: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.16, 'square', 0.07, i * 0.09)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.22, 'triangle', 0.09, i * 0.14)),
};

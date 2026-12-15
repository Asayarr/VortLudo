// 纯 Web Audio 合成《小丑牌》风格 Lo-fi 复古爵士牌桌背景音乐
// 随场景（牌桌 / 商店 / Boss）自动无缝切换和声进行与滤波氛围，零外部音频体积
import { getAudioContext } from './sfx';

export type BgmMood = 'lounge' | 'shop' | 'boss';

const midiHz = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

interface MoodSpec {
  stepMs: number;
  cutoff: number;
  chords: number[][];
  bass: number[][];
  arp: number[];
}

const MOODS: Record<BgmMood, MoodSpec> = {
  // 翡翠牌桌：催眠温暖的 D Dorian 爵士九和弦进行
  lounge: {
    stepMs: 165,
    cutoff: 1550,
    chords: [
      [50, 53, 57, 60, 64], // Dm9
      [43, 53, 59, 64],     // G13
      [48, 52, 55, 59, 62], // Cmaj9
      [45, 55, 61, 64],     // A7
    ],
    bass: [
      [38, 45, 43, 41],
      [43, 38, 40, 42],
      [36, 43, 40, 38],
      [33, 40, 37, 40],
    ],
    arp: [69, 72, 74, 76, 72, 69, 67, 64],
  },
  // 词缀商店：轻快俏皮的暖金色合成爵士
  shop: {
    stepMs: 148,
    cutoff: 2200,
    chords: [
      [53, 57, 60, 64, 67], // Fmaj9
      [55, 59, 62, 64],     // G6
      [52, 55, 59, 62],     // Em7
      [57, 60, 64, 67, 71], // Am9
    ],
    bass: [
      [41, 48, 45, 43],
      [43, 50, 47, 45],
      [40, 47, 43, 42],
      [45, 40, 43, 45],
    ],
    arp: [72, 76, 79, 81, 79, 76, 74, 71],
  },
  // Boss 盲注：低沉紧绷的暗绯紫脉冲和声
  boss: {
    stepMs: 138,
    cutoff: 1050,
    chords: [
      [48, 51, 55, 58, 62], // Cm9
      [44, 48, 51, 55],     // Abmaj7
      [41, 44, 48, 51, 55], // Fm9
      [43, 47, 53, 56],     // G7b9
    ],
    bass: [
      [36, 36, 43, 39],
      [32, 32, 39, 36],
      [29, 29, 36, 32],
      [31, 31, 38, 34],
    ],
    arp: [67, 70, 72, 75, 72, 70, 68, 67],
  },
};

let bgmGain: GainNode | null = null;
let bgmFilter: BiquadFilterNode | null = null;
let timer: ReturnType<typeof setTimeout> | null = null;
let step = 0;
let mood: BgmMood = 'lounge';
let bgmVolume = 0.55;
let bgmMuted = false;
let masterMuted = false;
let windowHidden = false;
let started = false;

function ensureBus() {
  const ready = getAudioContext();
  if (!ready) return null;
  const { ctx, destination } = ready;
  if (!bgmGain || !bgmFilter) {
    bgmFilter = ctx.createBiquadFilter();
    bgmFilter.type = 'lowpass';
    bgmFilter.frequency.value = MOODS[mood].cutoff;
    bgmFilter.Q.value = 0.9;

    bgmGain = ctx.createGain();
    bgmGain.gain.value = effectiveGain();
    bgmFilter.connect(bgmGain);
    bgmGain.connect(destination);
  }
  return { ctx, input: bgmFilter };
}

function effectiveGain(): number {
  return bgmMuted || masterMuted || windowHidden ? 0 : bgmVolume * 0.42;
}

function syncBus() {
  if (!bgmGain || !bgmFilter) return;
  const ready = getAudioContext();
  if (!ready) return;
  const now = ready.ctx.currentTime;
  bgmGain.gain.setTargetAtTime(effectiveGain(), now, 0.08);
  bgmFilter.frequency.setTargetAtTime(MOODS[mood].cutoff, now, 0.25);
}

function playRhodes(ctx: AudioContext, dst: AudioNode, midi: number, dur: number, gain: number) {
  const t = ctx.currentTime;
  const f = midiHz(midi);
  const o1 = ctx.createOscillator();
  const o2 = ctx.createOscillator();
  const g = ctx.createGain();
  o1.type = 'sine';
  o2.type = 'triangle';
  o1.frequency.setValueAtTime(f, t);
  o2.frequency.setValueAtTime(f * 2, t);
  o2.detune.setValueAtTime(4, t);

  const g2 = ctx.createGain();
  g2.gain.value = 0.22;

  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.025);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

  o1.connect(g);
  o2.connect(g2);
  g2.connect(g);
  g.connect(dst);
  o1.start(t);
  o2.start(t);
  o1.stop(t + dur + 0.04);
  o2.stop(t + dur + 0.04);
}

function playBass(ctx: AudioContext, dst: AudioNode, midi: number, dur: number, gain: number) {
  const t = ctx.currentTime;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = 'triangle';
  o.frequency.setValueAtTime(midiHz(midi), t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g);
  g.connect(dst);
  o.start(t);
  o.stop(t + dur + 0.04);
}

function playHat(ctx: AudioContext, dst: AudioNode, accent: boolean) {
  const len = Math.floor(ctx.sampleRate * 0.045);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.value = 5200;
  const g = ctx.createGain();
  g.gain.value = accent ? 0.07 : 0.035;
  src.connect(hp);
  hp.connect(g);
  g.connect(dst);
  src.start(ctx.currentTime);
}

function tick() {
  const spec = MOODS[mood];
  if (effectiveGain() > 0.001) {
    const bus = ensureBus();
    if (bus && bus.ctx.state === 'running') {
      const { ctx, input } = bus;
      const bar = Math.floor(step / 16) % spec.chords.length;
      const beatStep = step % 16;

      // 每小节第 0 拍和第 10 拍轻柔切分铺电钢和弦
      if (beatStep === 0 || beatStep === 10) {
        const chord = spec.chords[bar];
        const dur = beatStep === 0 ? 1.55 : 0.9;
        const amp = beatStep === 0 ? 0.14 : 0.095;
        chord.forEach((m) => playRhodes(ctx, input, m, dur, amp));
      }

      // 每 4 步走一个贝斯音
      if (beatStep % 4 === 0) {
        const bNote = spec.bass[bar][Math.floor(beatStep / 4)];
        playBass(ctx, input, bNote, 0.58, mood === 'boss' ? 0.28 : 0.22);
      }

      // 轻柔沙锤/擦片律动
      if (beatStep % 2 === 0) {
        playHat(ctx, input, beatStep % 4 === 2);
      }

      // 稀疏漂浮的爵士电钢点缀旋律
      if (beatStep === 3 || beatStep === 7 || beatStep === 12 || (mood === 'shop' && beatStep === 14)) {
        const note = spec.arp[(step + bar) % spec.arp.length];
        playRhodes(ctx, input, note, 0.55, mood === 'shop' ? 0.11 : 0.08);
      }
    }
  }

  step = (step + 1) % 64;
  // 微弱摇摆感（偶拍略长、奇拍略短）
  const swing = step % 2 === 1 ? 1.08 : 0.92;
  timer = setTimeout(tick, Math.round(spec.stepMs * swing));
}

export const bgm = {
  start() {
    if (started) {
      ensureBus();
      syncBus();
      return;
    }
    const bus = ensureBus();
    if (!bus) return;
    started = true;
    syncBus();
    tick();
  },
  setMood(next: BgmMood) {
    if (mood === next) return;
    mood = next;
    syncBus();
  },
  configure(vol: number, muted: boolean, globalMuted: boolean) {
    bgmVolume = vol;
    bgmMuted = muted;
    masterMuted = globalMuted;
    syncBus();
  },
  setHidden(hidden: boolean) {
    windowHidden = hidden;
    syncBus();
  },
  stop() {
    if (timer) clearTimeout(timer);
    timer = null;
    started = false;
  },
};

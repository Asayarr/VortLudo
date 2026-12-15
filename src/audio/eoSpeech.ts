// 纯离线世界语 eSpeak 电子合成发音引擎（惰性加载 + AudioBuffer 内存缓存）
import { getAudioContext } from './sfx';

type MeSpeakMod = typeof import('mespeak').default;

let enginePromise: Promise<MeSpeakMod | null> | null = null;
const bufferCache = new Map<string, AudioBuffer>();
let currentSource: AudioBufferSourceNode | null = null;
let speechVolume = 0.9;
let speechMuted = false;
let speechSpeed = 102;

export function setSpeechAudio(volume: number, muted: boolean, speed = speechSpeed) {
  speechVolume = volume;
  speechMuted = muted;
  if (speed !== speechSpeed) {
    speechSpeed = speed;
    bufferCache.clear();
  }
}

async function loadEngine(): Promise<MeSpeakMod | null> {
  if (!enginePromise) {
    enginePromise = (async () => {
      try {
        const [{ default: ms }, { default: cfg }, { default: eo }] = await Promise.all([
          import('mespeak'),
          import('mespeak/src/mespeak_config.json'),
          import('mespeak/voices/eo.json'),
        ]);
        ms.loadConfig(cfg);
        ms.loadVoice(eo);
        return ms;
      } catch (err) {
        console.warn('Esperanto eSpeak load failed:', err);
        return null;
      }
    })();
  }
  return enginePromise;
}

/** 预热离线发音引擎（空闲时调用，点击发音零延迟） */
export function warmupEsperantoSpeech() {
  void loadEngine();
}

/** 离线朗读任意世界语单词或短句（含 ĉ ĝ ĥ ĵ ŝ ŭ 与用户自定义词） */
export async function speakEsperanto(text: string): Promise<boolean> {
  const clean = text.trim();
  if (!clean || speechMuted) return false;
  const ready = getAudioContext();
  if (!ready) return false;
  const { ctx, destination } = ready;

  try {
    let audioBuf = bufferCache.get(clean);
    if (!audioBuf) {
      const ms = await loadEngine();
      if (!ms) return false;
      const raw = ms.speak(clean, {
        rawdata: 'arraybuffer',
        voice: 'eo',
        speed: speechSpeed,
        wordgap: 4,
        pitch: 48,
        amplitude: 138,
        variant: 'm3',
      });
      if (!(raw instanceof ArrayBuffer) || raw.byteLength < 44) return false;
      // decodeAudioData 会消费/分离 buffer，拷贝一份最稳妥
      audioBuf = await ctx.decodeAudioData(raw.slice(0));
      if (bufferCache.size > 120) {
        const firstKey = bufferCache.keys().next().value;
        if (firstKey) bufferCache.delete(firstKey);
      }
      bufferCache.set(clean, audioBuf);
    }

    if (currentSource) {
      try {
        currentSource.stop();
      } catch {
        // ignore already stopped
      }
    }
    const src = ctx.createBufferSource();
    src.buffer = audioBuf;
    const gain = ctx.createGain();
    gain.gain.value = Math.min(2.4, Math.max(0.4, speechVolume * 1.8));
    src.connect(gain);
    gain.connect(destination);
    currentSource = src;
    src.start(0);
    return true;
  } catch (err) {
    console.warn('speakEsperanto failed:', err);
    return false;
  }
}

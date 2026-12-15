declare module 'mespeak' {
  interface SpeakOptions {
    rawdata?: boolean | 'array' | 'arraybuffer' | 'mime' | 'buffer';
    voice?: string;
    speed?: number;
    pitch?: number;
    amplitude?: number;
    variant?: string;
    wordgap?: number;
  }
  interface MeSpeak {
    loadConfig(config: unknown): void;
    loadVoice(voice: unknown): void;
    speak(text: string, options?: SpeakOptions): ArrayBuffer | number[] | string | null;
  }
  const mespeak: MeSpeak;
  export default mespeak;
}

declare module 'mespeak/src/mespeak_config.json' {
  const cfg: unknown;
  export default cfg;
}

declare module 'mespeak/voices/eo.json' {
  const voice: unknown;
  export default voice;
}

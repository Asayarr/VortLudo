// VortLudo 核心领域类型（Phase 2 完整版）

/** 世界语四大词性 = 四种花色 */
export type PartOfSpeech = 'noun' | 'adj' | 'verb' | 'adv';

/** 卡面版本（闪卡效果） */
export type CardEdition = 'base' | 'foil' | 'holo' | 'polychrome';

/** 6 大词卡主题（卡包） */
export type Theme = 'kerno' | 'socia' | 'naturo' | 'vivo' | 'penso' | 'afikso';

export interface WordEntry {
  /** 唯一 id，等于世界语原形 */
  id: string;
  /** 世界语单词 */
  eo: string;
  /** 构词拆分，按顺序拼接等于 eo，最后一段是词尾 */
  parts: string[];
  /** 词根（必须出现在 parts 中） */
  root: string;
  pos: PartOfSpeech;
  zh: string;
  exEo: string;
  exZh: string;
  icon: string;
  theme: Theme;
  /** 是否为用户自定义导入词 */
  custom?: boolean;
}

/** 牌库中的一张具体卡牌 */
export interface CardInstance {
  uid: string;
  wordId: string;
  edition: CardEdition;
}

export type HandRankId =
  | 'radika4'
  | 'familio'
  | 'kontrau'
  | 'kvaropo'
  | 'afikso3'
  | 'vortparo'
  | 'triopo'
  | 'plena'
  | 'paro'
  | 'unuopa';

export interface HandRank {
  id: HandRankId;
  name: string;
  zh: string;
  chips: number;
  mult: number;
}

export type JokerId =
  | 'mal'
  | 'ej'
  | 'ul'
  | 're'
  | 'ek'
  | 'ge'
  | 'verda-stelo'
  | 'ks-volontulo'
  | 'eg'
  | 'et'
  | 'gis'
  | 'ci'
  | 'ist'
  | 'il'
  | 'vortaro-mastro'
  | 'senfina-scio';

export interface JokerDef {
  id: JokerId;
  glyph: string;
  name: string;
  zh: string;
  desc: string;
  rarity: 'common' | 'uncommon' | 'rare';
  price: number;
}

export type ConsumableId = 'folio' | 'hologramo' | 'polikromo' | 'spegulo' | 'ora-monero';

export interface ConsumableDef {
  id: ConsumableId;
  glyph: string;
  name: string;
  zh: string;
  desc: string;
  price: number;
  needsSelection: boolean;
}

export type BossId = 'muta' | 'rapida' | 'avara' | 'nebulo' | 'muro' | 'kateno';

export interface BlindDef {
  kind: 'small' | 'big' | 'boss';
  name: string;
  zh: string;
  target: number;
  reward: number;
  boss?: BossId;
}

export interface SrsRecord {
  wordId: string;
  ease: number;
  intervalDays: number;
  reps: number;
  lapses: number;
  due: number;
  seen: number;
  correct: number;
}

export type ScoreTone = 'chips' | 'mult' | 'xmult' | 'money' | 'bad' | 'neutral';

export interface ScoreStep {
  kind: 'base' | 'card' | 'edition' | 'joker' | 'fizzle';
  uid?: string;
  jokerId?: JokerId;
  text: string;
  tone: ScoreTone;
  chips: number;
  mult: number;
}

export interface ScoreResult {
  rank: HandRank | null;
  steps: ScoreStep[];
  chips: number;
  mult: number;
  total: number;
  money: number;
}

export type SkipTagId =
  | 'rara-jokero'
  | 'ora-sako'
  | 'duona-butiko'
  | 'holograma-beno'
  | 'planeda-pako'
  | 'boss-malfortigo';

export interface SkipTagDef {
  id: SkipTagId;
  glyph: string;
  eo: string;
  zh: string;
  desc: string;
}

export type Lang = 'zh' | 'eo';

export type QuizMode = 'eo2zh' | 'zh2eo' | 'affix' | 'tf';

export interface QuizQuestion {
  uid: string;
  wordId: string;
  mode: QuizMode;
  prompt: string;
  subPrompt?: string;
  options: string[];
  correctIndex: number;
  timeLimitMs: number;
  hideIcon?: boolean;
}

export interface Settings {
  crt: boolean;
  lowPower: boolean;
  volume: number;
  muted: boolean;
  bgmVolume: number;
  bgmMuted: boolean;
  lang: Lang;
  autoSpeak: boolean;
  speechSpeed: number;
}

export interface SaveStats {
  runs: number;
  bestAnte: number;
  bestHand: number;
  answered: number;
  correct: number;
}

export interface SaveData {
  version: 1;
  srs: Record<string, SrsRecord>;
  settings: Settings;
  stats: SaveStats;
  seenJokers: JokerId[];
  customWords: WordEntry[];
  enabledThemes: Theme[];
}

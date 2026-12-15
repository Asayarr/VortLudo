// VortLudo 核心领域类型。数据结构按全量版设计，Demo 只是数据量少一些。

/** 世界语四大词性 = 四种花色 */
export type PartOfSpeech = 'noun' | 'adj' | 'verb' | 'adv';

/** 卡面版本（闪卡效果） */
export type CardEdition = 'base' | 'foil' | 'holo' | 'polychrome';

/** 词卡主题（卡包） */
export type Theme = 'kerno' | 'socia' | 'naturo' | 'vivo';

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
}

/** 牌库中的一张具体卡牌 */
export interface CardInstance {
  uid: string;
  wordId: string;
  edition: CardEdition;
}

export type HandRankId = 'plena' | 'familio' | 'kvaropo' | 'triopo' | 'vortparo' | 'paro' | 'unuopa';

export interface HandRank {
  id: HandRankId;
  /** 世界语牌型名 */
  name: string;
  zh: string;
  chips: number;
  mult: number;
}

export type JokerId = 'mal' | 'ej' | 'ul' | 're' | 'ek' | 'ge' | 'verda-stelo' | 'ks-volontulo';

export interface JokerDef {
  id: JokerId;
  /** 卡面大字（词缀本身） */
  glyph: string;
  name: string;
  zh: string;
  desc: string;
  rarity: 'common' | 'uncommon' | 'rare';
  price: number;
}

export type BossId = 'muta' | 'rapida' | 'avara';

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
  /** 下次复习时间戳（ms） */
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
  /** 这一步之后的累计筹码与倍率 */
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

export type QuizMode = 'eo2zh' | 'zh2eo';

export interface QuizQuestion {
  uid: string;
  wordId: string;
  mode: QuizMode;
  prompt: string;
  options: string[];
  correctIndex: number;
  /** 限时（ms），0 = 不限时 */
  timeLimitMs: number;
}

export interface Settings {
  crt: boolean;
  lowPower: boolean;
  volume: number;
  muted: boolean;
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
}

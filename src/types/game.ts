// VortLudo 核心领域类型（Phase 2 完整版）

/** 世界语四大词性 = 四种花色 */
export type PartOfSpeech = 'noun' | 'adj' | 'verb' | 'adv';

/** 卡面版本（闪卡镀层效果） */
export type CardEdition = 'base' | 'foil' | 'holo' | 'polychrome';

/** 卡牌材质增强（可与镀层自由叠加） */
export type CardEnhancement = 'none' | 'glass' | 'steel' | 'gold' | 'lucky';

/** 卡牌蜡封印章（可与镀层、材质自由三层叠加） */
export type CardSeal = 'none' | 'red' | 'blue' | 'gold' | 'purple';

/** 8 种高风险高回报幽灵秘典卡（Spektraj Kartoj） */
export type SpectralId =
  | 'ektoplasmo'
  | 'hekso'
  | 'dejavuo'
  | 'tranco'
  | 'talismano'
  | 'mediumo'
  | 'fantomo'
  | 'nigra-truo';

export interface SpectralDef {
  id: SpectralId;
  glyph: string;
  eo: string;
  zh: string;
  en: string;
  descZh: string;
  descEn: string;
  descEo: string;
  riskZh: string;
  riskEn: string;
  riskEo: string;
  accent: string;
  needsSelection: boolean;
  /** 仅标记为稀有（如黑洞奇点） */
  rare?: boolean;
}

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
  en?: string;
  eoDef?: string;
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
  enhancement?: CardEnhancement;
  seal?: CardSeal;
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
  | 'senfina-scio'
  | 'tabel-mastro'
  | 'ad'
  | 'ig'
  | 'igx'
  | 'ebl'
  | 'ind'
  | 'an'
  | 'ar'
  | 'em'
  | 'ec'
  | 'dis'
  | 'mis'
  | 'pra'
  | 'bo';

export interface JokerDef {
  id: JokerId;
  glyph: string;
  name: string;
  zh: string;
  desc: string;
  rarity: 'common' | 'uncommon' | 'rare';
  price: number;
}

export type ConsumableId =
  | 'folio'
  | 'hologramo'
  | 'polikromo'
  | 'spegulo'
  | 'ora-monero'
  | 'forvisilo'
  | 'vitro'
  | 'stalo'
  | 'oro';

export interface ConsumableDef {
  id: ConsumableId;
  glyph: string;
  name: string;
  zh: string;
  desc: string;
  price: number;
  needsSelection: boolean;
  /** 选中手牌数量上限（默认 1，瘦身剪刀为 2） */
  maxSelect?: number;
}

export type BoosterPackId = 'vortpako' | 'jokerpako' | 'planedpako' | 'rulajpako' | 'spektrapako';

export interface BoosterPackDef {
  id: BoosterPackId;
  glyph: string;
  eo: string;
  zh: string;
  desc: string;
  price: number;
  accent: string;
}

export type BossId =
  | 'muta'
  | 'rapida'
  | 'avara'
  | 'nebulo'
  | 'muro'
  | 'kateno'
  | 'silento'
  | 'imposto'
  | 'rigida'
  | 'spektro';

/** 6 套特色起始牌组 */
export type StarterDeckId = 'verda' | 'afiksa' | 'vitra' | 'radika' | 'ks' | 'malpeza';

export interface StarterDeckDef {
  id: StarterDeckId;
  glyph: string;
  eo: string;
  zh: string;
  tagline: string;
  desc: string;
  accent: string;
  deckSize: number;
  handsDelta: number;
  discardsDelta: number;
  handSizeDelta: number;
  jokerSlotsDelta: number;
  startMoneyDelta: number;
  rerollDelta: number;
  interestCapDelta: number;
  packScrollDiscount: number;
  startingJokers: JokerId[];
  startingConsumables: ConsumableId[];
}

/** 5 阶筹码难度梯队 */
export type StakeId = 'blanka' | 'ruga' | 'verda' | 'nigra' | 'ora';

export interface StakeDef {
  id: StakeId;
  tier: number;
  glyph: string;
  eo: string;
  zh: string;
  desc: string;
  cumulativeDesc: string;
  color: string;
  ringColor: string;
}

/** 10 张商店永久优惠券（每底注刷新 1 张） */
export type VoucherId =
  | 'granda-mano'
  | 'ekstra-ludo'
  | 'ekstra-forjeto'
  | 'ora-banko'
  | 'butika-rabato'
  | 'merkat-ekspansio'
  | 'senpaga-refreso'
  | 'jokera-krono'
  | 'brileto-beno'
  | 'stela-observatorio';

export interface VoucherDef {
  id: VoucherId;
  glyph: string;
  eo: string;
  zh: string;
  desc: string;
  price: number;
  accent: string;
}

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
  kind: 'base' | 'card' | 'edition' | 'enhancement' | 'seal' | 'held' | 'joker' | 'voucher' | 'shatter' | 'fizzle';
  source?: 'played' | 'hand' | 'joker' | 'voucher';
  uid?: string;
  jokerId?: JokerId;
  voucherId?: VoucherId;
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
  brokenUids: string[];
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

export type Lang = 'zh' | 'en' | 'eo';

/** 24 项可解锁成就 */
export type AchievementId =
  | 'first-blood'
  | 'first-win'
  | 'ora-champ'
  | 'deck-collector'
  | 'all-decks'
  | 'radika4-boom'
  | 'antonym-master'
  | 'big-hand-1k'
  | 'big-hand-5k'
  | 'big-hand-20k'
  | 'rich-50'
  | 'streak-10'
  | 'glass-shatter'
  | 'pack-addict'
  | 'voucher-hoarder'
  | 'joker-half'
  | 'joker-all'
  | 'words-50'
  | 'words-200'
  | 'corr-half'
  | 'corr-all'
  | 'ks-spirit'
  | 'challenge-1'
  | 'challenge-5';

export type AchievementCategory = 'run' | 'combo' | 'study' | 'challenge';

/** 8 款可解锁 Q 版像素柴门霍夫皮肤 */
export type ZamenhofSkinId =
  | 'classic'
  | 'ks-vest'
  | 'shades'
  | 'detective'
  | 'astronaut'
  | 'wizard'
  | 'crown'
  | 'cyber';

export interface AchievementDef {
  id: AchievementId;
  glyph: string;
  category: AchievementCategory;
  zh: string;
  en: string;
  eo: string;
  descZh: string;
  descEn: string;
  descEo: string;
  accent: string;
  unlocksSkin?: ZamenhofSkinId;
}

export interface ZamenhofSkinDef {
  id: ZamenhofSkinId;
  zh: string;
  en: string;
  eo: string;
  descZh: string;
  descEn: string;
  descEo: string;
  accent: string;
  unlockBy?: AchievementId[];
}

/** 10 关 Balatro 风格预设硬核挑战 (Defioj) */
export type ChallengeId =
  | 'vitra-kanono'
  | 'sen-jokero'
  | 'mal-mondo'
  | 'rigida-turo'
  | 'ora-bankisto'
  | 'afiksa-fabriko'
  | 'kvar-vortoj'
  | 'ks-maratono'
  | 'rapida-fulmo'
  | 'boss-ganto';

export interface ChallengeRules {
  startMoney?: number;
  baseHands?: number;
  baseDiscards?: number;
  handSize?: number;
  maxJokers?: number;
  targetMult?: number;
  noShopJokers?: boolean;
  noBlindReward?: boolean;
  rerollDelta?: number;
  quizTimeLimitMs?: number;
  forcedBossOrder?: BossId[];
}

export interface ChallengeDef {
  id: ChallengeId;
  glyph: string;
  eo: string;
  zh: string;
  en: string;
  taglineZh: string;
  taglineEn: string;
  taglineEo: string;
  descZh: string;
  descEn: string;
  descEo: string;
  accent: string;
  difficulty: 1 | 2 | 3;
  startingJokers: JokerId[];
  startingConsumables: ConsumableId[];
  startingVouchers: VoucherId[];
  rules: ChallengeRules;
}

export interface RunShareData {
  outcome: 'victory' | 'gameover' | 'endless';
  ante: number;
  blindName: string;
  score: number;
  target: number;
  bestHand: number;
  answered: number;
  correct: number;
  money: number;
  deckSize: number;
  deckId: StarterDeckId;
  stakeId: StakeId;
  challengeId: ChallengeId | null;
  jokers: JokerId[];
  vouchers: VoucherId[];
  skinId: ZamenhofSkinId;
  lang: Lang;
  dateStr: string;
}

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
  silent?: boolean;
}

export type FontMode = 'pixel' | 'hybrid' | 'clean';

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
  scoreSpeed: 1 | 2;
  fontMode: FontMode;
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
  tutorialCompleted: boolean;
  /** 在 45 关联词矩阵中已点亮掌握的关联词 ID */
  correlativeMastery: string[];
  /** 上次选择的起始牌组 */
  selectedDeck: StarterDeckId;
  /** 上次选择的筹码难度 */
  selectedStake: StakeId;
  /** 每个牌组已通关过的筹码难度记录 */
  deckClears: Partial<Record<StarterDeckId, StakeId[]>>;
  /** 历史曾购买过的永久优惠券 */
  seenVouchers: VoucherId[];
  /** 已解锁的成就 ID 列表 */
  achievements: AchievementId[];
  /** 当前装备的柴门霍夫像素皮肤 */
  zamenhofSkin: ZamenhofSkinId;
  /** 已通关的硬核挑战 ID 列表 */
  challengeClears: ChallengeId[];
}

import { create } from 'zustand';
import type {
  AchievementId,
  BlindDef,
  BossId,
  BoosterPackId,
  CardEdition,
  CardEnhancement,
  CardInstance,
  ChallengeId,
  ConsumableId,
  FontMode,
  HandRankId,
  JokerId,
  QuizMode,
  QuizQuestion,
  RunShareData,
  SaveData,
  ScoreResult,
  ScoreStep,
  Settings,
  SkipTagId,
  SpectralId,
  StakeId,
  StarterDeckId,
  Theme,
  VoucherId,
  ZamenhofSkinId,
} from '@/types/game';
import { getAllVocab, getWord, registerCustomWords } from '@/data/vocab';
import { JOKER_BY_ID, JOKERS, MAX_JOKERS } from '@/data/jokers';
import { CONSUMABLE_BY_ID, CONSUMABLES, MAX_CONSUMABLES, MIN_DECK_SIZE } from '@/data/consumables';
import { defaultHandLevels, PLANET_BY_RANK, PLANETS } from '@/data/planets';
import { BOOSTER_PACK_BY_ID, generatePackContent, rollShopPacks, type OpenPackState } from '@/data/packs';
import { SEAL_BY_ID, type ActiveCardSeal } from '@/data/seals';
import { SPECTRAL_BY_ID } from '@/data/spectrals';
import { SKIP_TAG_BY_ID, SKIP_TAGS } from '@/data/tags';
import { DECK_BY_ID, DEFAULT_DECK_ID, isValidDeckId } from '@/data/decks';
import { DEFAULT_STAKE_ID, hasStakeAtLeast, isValidStakeId } from '@/data/stakes';
import { VOUCHER_BY_ID, computeVoucherMods, rollShopVoucher } from '@/data/vouchers';
import { CHALLENGE_BY_ID, buildChallengeDeck, isValidChallengeId } from '@/data/challenges';
import { isValidZamenhofSkinId } from '@/data/zamenhofSkins';
import { evaluateAchievements, isSkinUnlocked, type AchievementEvalContext } from './achievements';
import {
  buildTutorialDeck,
  buildTutorialMagicPack,
  drawTutorialBossHand,
  getTutorialBlind,
  TUTORIAL_SHOP_CONSUMABLES,
  TUTORIAL_SHOP_JOKERS,
  TUTORIAL_SHOP_PLANETS,
  TUTORIAL_SKIP_TAGS,
  type TutorialStepId,
} from './tutorial';
import {
  DISCARDS_PER_BLIND,
  HANDS_PER_BLIND,
  HAND_SIZE,
  MAX_ANTE,
  START_MONEY,
  getBlind,
  interestFor,
  rollBossOrder,
} from './blinds';
import { buildStarterDeckFor, drawCards, shuffle } from './deck';
import { MAX_PLAY, RANK_ORDER } from './evaluateHand';
import { generateQuestion } from './quiz';
import { defaultSave, parseSave } from './saveSchema';
import { scoreHand, type PlayedCard } from './scoring';
import { formatBigNum } from './formatNum';
import { drawWeight, masteryOf, updateSrs } from './srs';
import { countMasteredCorrelatives, isValidCorrelativeId } from './correlatives';
import { parseCustomVocabJson, type ImportResult } from './customVocab';
import { loadSaveRaw, writeSaveRaw } from '@/platform/desktop';
import { setAudio, sfx } from '@/audio/sfx';
import { bgm } from '@/audio/bgm';
import { setSpeechAudio } from '@/audio/eoSpeech';

export type Phase =
  | 'title'
  | 'blind_select'
  | 'play'
  | 'quiz'
  | 'scoring'
  | 'round_clear'
  | 'shop'
  | 'victory'
  | 'gameover'
  | 'tutorial_complete';

export interface ShopJokerOffer {
  id: JokerId;
  sold: boolean;
  isNegative?: boolean;
}

export interface ShopConsumableOffer {
  id: ConsumableId;
  sold: boolean;
}

export interface ShopPlanetOffer {
  id: HandRankId;
  sold: boolean;
}

export interface ShopPackOffer {
  id: BoosterPackId;
  sold: boolean;
}

export interface ShopState {
  jokers: ShopJokerOffer[];
  consumables: ShopConsumableOffer[];
  planets: ShopPlanetOffer[];
  packs: ShopPackOffer[];
  rerollCost: number;
  halfPrice: boolean;
  voucher: { id: VoucherId; sold: boolean } | null;
}

export interface QuizState {
  played: CardInstance[];
  questions: QuizQuestion[];
  index: number;
  results: { uid: string; wordId: string; correct: boolean; responseMs: number }[];
  questionStartedAt: number;
  feedback: { chosen: number; correct: boolean } | null;
}

export interface ScoringPlayback {
  played: PlayedCard[];
  heldHand: CardInstance[];
  result: ScoreResult;
  stepIndex: number;
  displayChips: number;
  displayMult: number;
  activeUid: string | null;
  activeJokerId: JokerId | null;
  activeSource: 'played' | 'hand' | 'joker' | 'voucher' | null;
  activeKind: ScoreStep['kind'] | null;
  shatteredUids: string[];
  floatingText: string;
  floatingTone: ScoreStep['tone'];
  done: boolean;
}

export interface RoundSummary {
  blind: BlindDef;
  blindReward: number;
  handsBonus: number;
  interest: number;
  goldCardCount: number;
  goldCardBonus: number;
  totalEarned: number;
  interestBlocked?: boolean;
  goldMultiplier?: number;
  blueSealUpgrades?: HandRankId[];
}

export type ModalId =
  | 'none'
  | 'vortaro'
  | 'help'
  | 'settings'
  | 'deck'
  | 'run_setup'
  | 'trophies'
  | 'share_card';

interface GameStore {
  hydrated: boolean;
  save: SaveData;
  phase: Phase;
  ante: number;
  blindIndex: number;
  blind: BlindDef;
  endless: boolean;
  skipTags: [SkipTagId, SkipTagId];
  skippedIndices: number[];
  shopHalfPrice: boolean;
  bossWeakened: boolean;
  handLevels: Record<HandRankId, number>;
  score: number;
  handsLeft: number;
  discardsLeft: number;
  handsPlayedThisBlind: number;
  discardsUsedThisBlind: number;
  packsBought: number;
  money: number;
  deck: CardInstance[];
  drawPile: CardInstance[];
  discardPile: CardInstance[];
  hand: CardInstance[];
  selected: string[];
  jokers: JokerId[];
  negativeJokers: JokerId[];
  polychromeJokers: JokerId[];
  handSizeDeltaFromSpectrals: number;
  lastPlayedRankId: HandRankId | null;
  consumables: ConsumableId[];
  quiz: QuizState | null;
  playback: ScoringPlayback | null;
  roundSummary: RoundSummary | null;
  shop: ShopState | null;
  openPack: OpenPackState | null;
  packSelectedUids: string[];
  tutorialStep: TutorialStepId | null;
  modal: ModalId;
  deckId: StarterDeckId;
  stakeId: StakeId;
  challengeId: ChallengeId | null;
  vouchers: VoucherId[];
  anteVoucher: VoucherId | null;
  anteVoucherBought: boolean;
  perfectStreak: number;
  glassBrokenCount: number;
  runBossOrder: BossId[];
  runBestHand: number;
  runAnswered: number;
  runCorrect: number;
  lastClearStamp: { deckId: StarterDeckId; stakeId: StakeId; isNew: boolean } | null;
  achievementToast: AchievementId | null;
  lastRunShare: RunShareData | null;
  toast: string | null;
  alwaysOnTop: boolean;
  sortMode: 'pos' | 'theme';

  init: () => Promise<void>;
  setModal: (m: ModalId) => void;
  showToast: (msg: string) => void;
  dismissAchievementToast: () => void;
  setZamenhofSkin: (skinId: ZamenhofSkinId) => void;
  buildCurrentShareData: () => RunShareData;
  setAlwaysOnTop: (on: boolean) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  toggleScoreSpeed: () => void;
  toggleTheme: (theme: Theme) => void;
  toggleCorrelativeMastery: (id: string, forceMaster?: boolean) => void;
  importCustomWords: (rawJson: string) => ImportResult;
  toggleSort: () => void;

  selectDeck: (deckId: StarterDeckId) => void;
  selectStake: (stakeId: StakeId) => void;
  startNewRun: (overrideDeckId?: StarterDeckId, overrideStakeId?: StakeId) => void;
  startChallenge: (challengeId: ChallengeId) => void;
  buyVoucher: () => void;
  startTutorial: () => void;
  exitTutorial: () => void;
  startCurrentBlind: () => void;
  skipCurrentBlind: () => void;
  continueEndless: () => void;
  goTitle: () => void;
  toggleSelect: (uid: string) => void;
  clearSelection: () => void;
  reorderHand: (fromIdx: number, toIdx: number) => void;
  moveHandCard: (uid: string, dir: -1 | 1) => void;
  discardSelected: () => void;
  startPlay: () => void;
  answerQuiz: (optionIndex: number) => void;
  advanceQuiz: () => void;
  tickScoringStep: () => void;
  finishScoring: () => void;
  openShop: () => void;
  buyJoker: (offerIdx: number) => void;
  sellJoker: (slotIdx: number) => void;
  moveJoker: (slotIdx: number, dir: -1 | 1) => void;
  buyConsumable: (offerIdx: number) => void;
  useConsumable: (slotIdx: number) => void;
  buyPlanet: (offerIdx: number) => void;
  buyPack: (offerIdx: number) => void;
  pickPackWord: (uid: string) => void;
  pickPackJoker: (jokerId: JokerId) => void;
  pickPackPlanet: (rankId: HandRankId) => void;
  togglePackPreviewCard: (uid: string) => void;
  usePackConsumable: (consumableId: ConsumableId) => void;
  usePackSpectral: (spectralId: SpectralId) => void;
  skipOpenPack: () => void;
  rerollShop: () => void;
  nextBlind: () => void;
}

let uidCounter = 1;
const nextUid = () => `c_${uidCounter++}`;

/** 把字体模式同步到 <html data-font-mode>，由 CSS 变量切换像素 / 混排 / 清晰字体 */
export function applyFontModeDom(mode: FontMode): void {
  if (typeof document === 'undefined' || !document.documentElement) return;
  document.documentElement.dataset.fontMode = mode;
}

export function shopPrice(base: number, halfPrice: boolean): number {
  return halfPrice ? Math.max(1, Math.floor(base / 2)) : base;
}

/** 当前牌组 + 优惠券 + 挑战规则 + 负片小丑下的小丑槽上限 */
export function getMaxJokers(
  deckId: StarterDeckId,
  vouchers: VoucherId[],
  challengeId: ChallengeId | null = null,
  negativeCount = 0,
): number {
  const ch = challengeId ? CHALLENGE_BY_ID[challengeId] : null;
  if (ch && ch.rules.maxJokers !== undefined) {
    // sen-jokero 等 0 槽挑战严格锁 0，不可通过优惠券或负片破除
    if (ch.rules.maxJokers === 0) return 0;
    return Math.max(0, ch.rules.maxJokers + computeVoucherMods(vouchers).extraJokerSlots + negativeCount);
  }
  return Math.max(
    1,
    MAX_JOKERS + DECK_BY_ID[deckId].jokerSlotsDelta + computeVoucherMods(vouchers).extraJokerSlots + negativeCount,
  );
}

/** 当前牌组 + 优惠券 + 挑战规则 + 幽灵卡代价下的手牌上限 */
export function getHandSize(
  deckId: StarterDeckId,
  vouchers: VoucherId[],
  challengeId: ChallengeId | null = null,
  spectralDelta = 0,
): number {
  const ch = challengeId ? CHALLENGE_BY_ID[challengeId] : null;
  const base = ch && ch.rules.handSize !== undefined ? ch.rules.handSize : HAND_SIZE + DECK_BY_ID[deckId].handSizeDelta;
  return Math.max(4, base + computeVoucherMods(vouchers).handSizeBonus + spectralDelta);
}

/** 小丑出售价格（负片 / 多彩附魔各额外 +$2） */
export function jokerSellValue(id: JokerId, isNegative = false, isPolychrome = false): number {
  return Math.max(1, Math.floor(JOKER_BY_ID[id].price / 2)) + (isNegative ? 2 : 0) + (isPolychrome ? 2 : 0);
}

/** 每个盲注的基础出牌次数 */
export function getBaseHands(
  deckId: StarterDeckId,
  vouchers: VoucherId[],
  challengeId: ChallengeId | null = null,
): number {
  const ch = challengeId ? CHALLENGE_BY_ID[challengeId] : null;
  const base = ch && ch.rules.baseHands !== undefined ? ch.rules.baseHands : HANDS_PER_BLIND + DECK_BY_ID[deckId].handsDelta;
  return Math.max(1, base + computeVoucherMods(vouchers).handsBonus);
}

/** 每个盲注的基础弃牌次数（黑注及以上 -1；rigida-turo 等 0 弃牌挑战严格锁 0） */
export function getBaseDiscards(
  deckId: StarterDeckId,
  stakeId: StakeId,
  vouchers: VoucherId[],
  challengeId: ChallengeId | null = null,
): number {
  const ch = challengeId ? CHALLENGE_BY_ID[challengeId] : null;
  if (ch && ch.rules.baseDiscards !== undefined) {
    if (ch.rules.baseDiscards === 0) return 0;
    return Math.max(0, ch.rules.baseDiscards + computeVoucherMods(vouchers).discardsBonus);
  }
  return Math.max(
    1,
    DISCARDS_PER_BLIND +
      DECK_BY_ID[deckId].discardsDelta -
      (hasStakeAtLeast(stakeId, 'nigra') ? 1 : 0) +
      computeVoucherMods(vouchers).discardsBonus,
  );
}

/** 结合挑战倍率与赏金规则生成当前盲注定义 */
export function blindForRun(
  ante: number,
  blindIndex: number,
  stakeId: StakeId,
  bossOrder: BossId[] | undefined,
  challengeId: ChallengeId | null,
): BlindDef {
  let blind = getBlind(ante, blindIndex, stakeId, bossOrder);
  if (challengeId) {
    const rules = CHALLENGE_BY_ID[challengeId].rules;
    if (rules.targetMult !== undefined && rules.targetMult !== 1) {
      blind = { ...blind, target: Math.round(blind.target * rules.targetMult) };
    }
    if (rules.noBlindReward) {
      blind = { ...blind, reward: 0 };
    }
  }
  return blind;
}

/** 利息上限 */
export function getInterestCap(deckId: StarterDeckId, vouchers: VoucherId[]): number {
  return 5 + DECK_BY_ID[deckId].interestCapDelta + computeVoucherMods(vouchers).interestCapBonus;
}

/** 综合筹码难度、牌组、优惠券与半价签后的商店实际售价 */
export function getEffectiveShopPrice(
  base: number,
  halfPrice: boolean,
  vouchers: VoucherId[],
  stakeId: StakeId,
  kind: 'joker' | 'pack' | 'planet' | 'consumable' | 'voucher',
  deckId: StarterDeckId = DEFAULT_DECK_ID,
): number {
  let p = base;
  if (hasStakeAtLeast(stakeId, 'ora') && (kind === 'joker' || kind === 'pack')) p += 1;
  if (kind === 'pack' || kind === 'consumable') p = Math.max(1, p - DECK_BY_ID[deckId].packScrollDiscount);
  const factor = computeVoucherMods(vouchers).shopDiscountFactor;
  if (factor !== 1) p = Math.max(1, Math.floor(p * factor));
  p = shopPrice(p, halfPrice);
  return Math.max(1, p);
}

interface ShopContext {
  deckId: StarterDeckId;
  stakeId: StakeId;
  challengeId: ChallengeId | null;
  vouchers: VoucherId[];
  anteVoucher: VoucherId | null;
  anteVoucherBought: boolean;
  endless?: boolean;
}

function shopCtxOf(s: ShopContext): ShopContext {
  return {
    deckId: s.deckId,
    stakeId: s.stakeId,
    challengeId: s.challengeId,
    vouchers: s.vouchers,
    anteVoucher: s.anteVoucher,
    anteVoucherBought: s.anteVoucherBought,
    endless: s.endless,
  };
}

function baseRerollCost(ctx: ShopContext): number {
  const challengeReroll = ctx.challengeId ? (CHALLENGE_BY_ID[ctx.challengeId].rules.rerollDelta ?? 0) : 0;
  return Math.max(
    1,
    3 +
      DECK_BY_ID[ctx.deckId].rerollDelta +
      challengeReroll +
      (hasStakeAtLeast(ctx.stakeId, 'nigra') ? 1 : 0) -
      computeVoucherMods(ctx.vouchers).rerollDiscount,
  );
}

function rollSkipTags(): [SkipTagId, SkipTagId] {
  const picked = shuffle(SKIP_TAGS, Math.random);
  return [picked[0].id, picked[1].id];
}

function sortHandCards(cards: CardInstance[], mode: 'pos' | 'theme'): CardInstance[] {
  const posIdx = { noun: 0, adj: 1, verb: 2, adv: 3 };
  return [...cards].sort((a, b) => {
    const wa = getWord(a.wordId);
    const wb = getWord(b.wordId);
    if (mode === 'pos') {
      if (posIdx[wa.pos] !== posIdx[wb.pos]) return posIdx[wa.pos] - posIdx[wb.pos];
      return wa.eo.localeCompare(wb.eo);
    }
    if (wa.theme !== wb.theme) return wa.theme.localeCompare(wb.theme);
    return wa.eo.localeCompare(wb.eo);
  });
}

function buildShop(ownedJokers: JokerId[], halfPrice: boolean, ctx: ShopContext): ShopState {
  const mods = computeVoucherMods(ctx.vouchers);
  const noShopJokers = ctx.challengeId ? Boolean(CHALLENGE_BY_ID[ctx.challengeId].rules.noShopJokers) : false;
  const pool = noShopJokers
    ? []
    : shuffle(
        JOKERS.filter((j) => !ownedJokers.includes(j.id)),
        Math.random,
      );
  const negChance = ctx.endless ? 0.1 : 0.06;
  const jokers: ShopJokerOffer[] = noShopJokers
    ? []
    : pool.slice(0, 3 + mods.extraJokerOffers).map((j) =>
        Math.random() < negChance ? { id: j.id, sold: false, isNegative: true } : { id: j.id, sold: false },
      );
  const consumables: ShopConsumableOffer[] = shuffle(CONSUMABLES, Math.random)
    .slice(0, 2)
    .map((c) => ({ id: c.id, sold: false }));
  const planets: ShopPlanetOffer[] = shuffle(PLANETS, Math.random)
    .slice(0, 2 + mods.extraPlanetOffers)
    .map((p) => ({ id: p.id, sold: false }));
  const packIds: BoosterPackId[] = noShopJokers
    ? shuffle(['vortpako', 'planedpako', 'rulajpako', 'spektrapako'] as BoosterPackId[], Math.random).slice(0, 2)
    : rollShopPacks(Math.random);
  const packs: ShopPackOffer[] = packIds.map((id) => ({ id, sold: false }));

  return {
    jokers,
    consumables,
    planets,
    packs,
    rerollCost: baseRerollCost(ctx),
    halfPrice,
    voucher: ctx.anteVoucher ? { id: ctx.anteVoucher, sold: ctx.anteVoucherBought } : null,
  };
}

function buildTutorialShop(): ShopState {
  return {
    jokers: TUTORIAL_SHOP_JOKERS.map((id) => ({ id, sold: false })),
    consumables: TUTORIAL_SHOP_CONSUMABLES.map((id) => ({ id, sold: false })),
    planets: TUTORIAL_SHOP_PLANETS.map((id) => ({ id, sold: false })),
    packs: [
      { id: 'rulajpako', sold: false },
      { id: 'vortpako', sold: false },
    ],
    rerollCost: 3,
    halfPrice: false,
    voucher: null,
  };
}

let toastTimer: ReturnType<typeof setTimeout> | null = null;
let achToastTimer: ReturnType<typeof setTimeout> | null = null;

interface PriceState extends ShopContext {
  shop: ShopState | null;
  tutorialStep: TutorialStepId | null;
}

/** 商店实际售价（教程保持标准规则） */
function priceFor(s: PriceState, base: number, kind: 'joker' | 'pack' | 'planet' | 'consumable' | 'voucher'): number {
  const half = s.shop?.halfPrice ?? false;
  if (s.tutorialStep !== null) return shopPrice(base, half);
  return getEffectiveShopPrice(base, half, s.vouchers, s.stakeId, kind, s.deckId);
}

function maxJokersFor(s: PriceState & { negativeJokers?: JokerId[] }): number {
  const negCount = s.negativeJokers?.length ?? 0;
  return s.tutorialStep !== null
    ? MAX_JOKERS + negCount
    : getMaxJokers(s.deckId, s.vouchers, s.challengeId, negCount);
}

function formatShareDate(date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export const useGameStore = create<GameStore>((set, get) => {
  const persist = (save: SaveData) => {
    void writeSaveRaw(JSON.stringify(save));
  };

  const makeShareData = (
    s: GameStore,
    outcome: RunShareData['outcome'],
    overrides?: Partial<Pick<RunShareData, 'score' | 'bestHand' | 'money' | 'deckSize'>>,
  ): RunShareData => ({
    outcome,
    ante: s.ante,
    blindName: s.blind.name,
    score: overrides?.score ?? s.score,
    target: s.blind.target,
    bestHand: overrides?.bestHand ?? s.runBestHand,
    answered: s.runAnswered,
    correct: s.runCorrect,
    money: overrides?.money ?? s.money,
    deckSize: overrides?.deckSize ?? s.deck.length,
    deckId: s.deckId,
    stakeId: s.stakeId,
    challengeId: s.challengeId,
    jokers: [...s.jokers],
    vouchers: [...s.vouchers],
    skinId: s.save.zamenhofSkin,
    lang: s.save.settings.lang,
    dateStr: formatShareDate(),
  });

  const checkAchievements = (runOverrides?: Partial<NonNullable<AchievementEvalContext['run']>>, silent = false) => {
    const s = get();
    if (!silent && s.tutorialStep !== null) return;
    const runCtx: AchievementEvalContext['run'] =
      runOverrides !== undefined
        ? {
            stakeId: s.stakeId,
            challengeId: s.challengeId,
            money: s.money,
            perfectStreak: s.perfectStreak,
            glassBrokenCount: s.glassBrokenCount,
            packsBought: s.packsBought,
            vouchersCount: s.vouchers.length,
            jokers: s.jokers,
            ...runOverrides,
          }
        : undefined;
    const newly = evaluateAchievements({ save: s.save, run: runCtx });
    if (newly.length === 0) return;
    const nextSave: SaveData = {
      ...s.save,
      achievements: [...s.save.achievements, ...newly],
    };
    persist(nextSave);
    if (silent) {
      set({ save: nextSave });
      return;
    }
    if (achToastTimer) clearTimeout(achToastTimer);
    sfx.clear();
    set({ save: nextSave, achievementToast: newly[0] });
    achToastTimer = setTimeout(() => {
      achToastTimer = null;
      set({ achievementToast: null });
    }, 4000);
  };

  const setupBlindPlay = (
    ante: number,
    blindIndex: number,
    deck: CardInstance[],
    save: SaveData,
    sortMode: 'pos' | 'theme',
    bossWeakened: boolean,
    ctx: {
      deckId: StarterDeckId;
      stakeId: StakeId;
      vouchers: VoucherId[];
      bossOrder: BossId[];
      challengeId: ChallengeId | null;
      handSizeDeltaFromSpectrals: number;
    },
  ) => {
    const rawBlind = blindForRun(ante, blindIndex, ctx.stakeId, ctx.bossOrder, ctx.challengeId);
    const blind: BlindDef =
      rawBlind.kind === 'boss' && bossWeakened
        ? { ...rawBlind, target: Math.round(rawBlind.target * 0.75) }
        : rawBlind;
    const now = Date.now();
    const weightOf = (c: CardInstance) => drawWeight(save.srs[c.wordId], now);
    const handSize = getHandSize(ctx.deckId, ctx.vouchers, ctx.challengeId, ctx.handSizeDeltaFromSpectrals);
    const drawn = drawCards({ draw: shuffle(deck, Math.random), discard: [] }, handSize, weightOf, Math.random);
    const isAvara = blind.boss === 'avara';
    const baseHands = getBaseHands(ctx.deckId, ctx.vouchers, ctx.challengeId);
    const baseDiscards = getBaseDiscards(ctx.deckId, ctx.stakeId, ctx.vouchers, ctx.challengeId);
    const handsLeft = isAvara ? Math.max(1, baseHands - 1) : baseHands;
    let discardsLeft = isAvara ? Math.max(0, baseDiscards - 1) : baseDiscards;
    if (blind.boss === 'rigida') discardsLeft = 0;
    return {
      ante,
      blindIndex,
      blind,
      score: 0,
      handsLeft,
      discardsLeft,
      handsPlayedThisBlind: 0,
      discardsUsedThisBlind: 0,
      drawPile: drawn.draw,
      discardPile: drawn.discard,
      hand: sortHandCards(drawn.drawn, sortMode),
      selected: [] as string[],
      quiz: null,
      playback: null,
      roundSummary: null,
      shop: null,
      lastPlayedRankId: null as HandRankId | null,
      phase: 'play' as Phase,
    };
  };

  return {
    hydrated: false,
    save: defaultSave(),
    phase: 'title',
    ante: 1,
    blindIndex: 0,
    blind: getBlind(1, 0),
    endless: false,
    skipTags: rollSkipTags(),
    skippedIndices: [],
    shopHalfPrice: false,
    bossWeakened: false,
    handLevels: defaultHandLevels(),
    score: 0,
    handsLeft: HANDS_PER_BLIND,
    discardsLeft: DISCARDS_PER_BLIND,
    handsPlayedThisBlind: 0,
    discardsUsedThisBlind: 0,
    packsBought: 0,
    money: START_MONEY,
    deck: [],
    drawPile: [],
    discardPile: [],
    hand: [],
    selected: [],
    jokers: [],
    negativeJokers: [],
    polychromeJokers: [],
    handSizeDeltaFromSpectrals: 0,
    lastPlayedRankId: null,
    consumables: [],
    quiz: null,
    playback: null,
    roundSummary: null,
    shop: null,
    openPack: null,
    packSelectedUids: [],
    tutorialStep: null,
    modal: 'none',
    deckId: DEFAULT_DECK_ID,
    stakeId: DEFAULT_STAKE_ID,
    challengeId: null,
    vouchers: [],
    anteVoucher: null,
    anteVoucherBought: false,
    perfectStreak: 0,
    glassBrokenCount: 0,
    runBossOrder: [],
    runBestHand: 0,
    runAnswered: 0,
    runCorrect: 0,
    lastClearStamp: null,
    achievementToast: null,
    lastRunShare: null,
    toast: null,
    alwaysOnTop: false,
    sortMode: 'pos',

    async init() {
      const raw = await loadSaveRaw();
      let save = parseSave(raw);
      if (typeof window !== 'undefined' && typeof window.location !== 'undefined') {
        const ql = new URLSearchParams(window.location.search).get('lang');
        if (ql === 'eo' || ql === 'zh' || ql === 'en') {
          save.settings.lang = ql;
        }
        const qf = new URLSearchParams(window.location.search).get('font');
        if (qf === 'pixel' || qf === 'hybrid' || qf === 'clean') {
          save.settings.fontMode = qf;
        }
      }
      applyFontModeDom(save.settings.fontMode);
      registerCustomWords(save.customWords);
      setAudio(save.settings.volume, save.settings.muted);
      setSpeechAudio(save.settings.volume, save.settings.muted, save.settings.speechSpeed);
      bgm.configure(save.settings.bgmVolume, save.settings.bgmMuted, save.settings.muted);
      const deckId = isValidDeckId(save.selectedDeck) ? save.selectedDeck : DEFAULT_DECK_ID;
      const stakeId = isValidStakeId(save.selectedStake) ? save.selectedStake : DEFAULT_STAKE_ID;
      const backfilled = evaluateAchievements({ save });
      if (backfilled.length > 0) {
        save = { ...save, achievements: [...save.achievements, ...backfilled] };
        persist(save);
      }
      set({ save, hydrated: true, deckId, stakeId });
    },

    setModal(modal) {
      sfx.click();
      set({ modal });
    },

    showToast(msg) {
      if (toastTimer) clearTimeout(toastTimer);
      set({ toast: msg });
      toastTimer = setTimeout(() => set({ toast: null }), 2800);
    },

    dismissAchievementToast() {
      if (achToastTimer) {
        clearTimeout(achToastTimer);
        achToastTimer = null;
      }
      set({ achievementToast: null });
    },

    setZamenhofSkin(skinId) {
      if (!isValidZamenhofSkinId(skinId)) return;
      const s = get();
      if (!isSkinUnlocked(skinId, s.save.achievements)) {
        s.showToast('该皮肤尚未解锁，请先完成对应成就');
        return;
      }
      sfx.select();
      const nextSave: SaveData = { ...s.save, zamenhofSkin: skinId };
      set({ save: nextSave });
      persist(nextSave);
    },

    buildCurrentShareData() {
      const s = get();
      const outcome: RunShareData['outcome'] = s.endless
        ? 'endless'
        : s.phase === 'gameover'
          ? 'gameover'
          : 'victory';
      return makeShareData(s, outcome);
    },

    setAlwaysOnTop(alwaysOnTop) {
      set({ alwaysOnTop });
    },

    updateSettings(patch) {
      const prev = get().save;
      const nextSettings = { ...prev.settings, ...patch };
      setAudio(nextSettings.volume, nextSettings.muted);
      setSpeechAudio(nextSettings.volume, nextSettings.muted, nextSettings.speechSpeed);
      bgm.configure(nextSettings.bgmVolume, nextSettings.bgmMuted, nextSettings.muted);
      applyFontModeDom(nextSettings.fontMode);
      const nextSave: SaveData = { ...prev, settings: nextSettings };
      set({ save: nextSave });
      persist(nextSave);
    },

    toggleScoreSpeed() {
      const cur = get().save.settings.scoreSpeed;
      const next: 1 | 2 = cur === 1 ? 2 : 1;
      sfx.click();
      get().updateSettings({ scoreSpeed: next });
    },

    toggleTheme(theme) {
      const prev = get().save;
      const has = prev.enabledThemes.includes(theme);
      if (has && prev.enabledThemes.length <= 1) {
        get().showToast('至少需要启用 1 个主题卡包');
        return;
      }
      sfx.click();
      const enabledThemes = has ? prev.enabledThemes.filter((t) => t !== theme) : [...prev.enabledThemes, theme];
      const nextSave: SaveData = { ...prev, enabledThemes };
      set({ save: nextSave });
      persist(nextSave);
    },

    toggleCorrelativeMastery(id, forceMaster) {
      if (!isValidCorrelativeId(id)) return;
      const prev = get().save;
      const has = prev.correlativeMastery.includes(id);
      if (forceMaster && has) return;
      const nextList = forceMaster
        ? [...prev.correlativeMastery, id]
        : has
          ? prev.correlativeMastery.filter((x) => x !== id)
          : [...prev.correlativeMastery, id];
      if (!has) sfx.right();
      else sfx.click();
      const nextSave: SaveData = { ...prev, correlativeMastery: nextList };
      set({ save: nextSave });
      persist(nextSave);
      checkAchievements();
    },

    importCustomWords(rawJson) {
      const existing = new Set(getAllVocab().map((w) => w.id));
      const res = parseCustomVocabJson(rawJson, existing);
      if (res.error || res.added.length === 0) return res;
      const prev = get().save;
      const customWords = [...prev.customWords, ...res.added];
      registerCustomWords(customWords);
      const nextSave: SaveData = { ...prev, customWords };
      set({ save: nextSave });
      persist(nextSave);
      sfx.clear();
      return res;
    },

    toggleSort() {
      sfx.click();
      const next = get().sortMode === 'pos' ? 'theme' : 'pos';
      set((s) => ({ sortMode: next, hand: sortHandCards(s.hand, next) }));
    },

    selectDeck(deckId) {
      if (!isValidDeckId(deckId)) return;
      sfx.click();
      const nextSave: SaveData = { ...get().save, selectedDeck: deckId };
      set({ deckId, save: nextSave });
      persist(nextSave);
    },

    selectStake(stakeId) {
      if (!isValidStakeId(stakeId)) return;
      sfx.click();
      const nextSave: SaveData = { ...get().save, selectedStake: stakeId };
      set({ stakeId, save: nextSave });
      persist(nextSave);
    },

    startNewRun(overrideDeckId, overrideStakeId) {
      sfx.deal();
      if (toastTimer) {
        clearTimeout(toastTimer);
        toastTimer = null;
      }
      const s = get();
      const prevSave = s.save;
      const rawDeckId = overrideDeckId ?? prevSave.selectedDeck ?? DEFAULT_DECK_ID;
      const rawStakeId = overrideStakeId ?? prevSave.selectedStake ?? DEFAULT_STAKE_ID;
      const deckId: StarterDeckId = isValidDeckId(rawDeckId) ? rawDeckId : DEFAULT_DECK_ID;
      const stakeId: StakeId = isValidStakeId(rawStakeId) ? rawStakeId : DEFAULT_STAKE_ID;
      const deckDef = DECK_BY_ID[deckId];
      const deck = buildStarterDeckFor(deckId, getAllVocab(), prevSave.enabledThemes, nextUid, Math.random);
      const startingJokers = [...deckDef.startingJokers];
      const startingConsumables = [...deckDef.startingConsumables];
      const seenJokers = [...prevSave.seenJokers];
      for (const j of startingJokers) if (!seenJokers.includes(j)) seenJokers.push(j);
      const save: SaveData = {
        ...prevSave,
        selectedDeck: deckId,
        selectedStake: stakeId,
        seenJokers,
        stats: { ...prevSave.stats, runs: prevSave.stats.runs + 1 },
      };
      persist(save);
      const runBossOrder = rollBossOrder(Math.random);
      set({
        save,
        deckId,
        stakeId,
        challengeId: null,
        vouchers: [],
        anteVoucher: rollShopVoucher([], Math.random),
        anteVoucherBought: false,
        perfectStreak: 0,
        glassBrokenCount: 0,
        runBossOrder,
        runBestHand: 0,
        runAnswered: 0,
        runCorrect: 0,
        lastClearStamp: null,
        lastRunShare: null,
        deck,
        drawPile: deck,
        discardPile: [],
        hand: [],
        selected: [],
        ante: 1,
        blindIndex: 0,
        blind: blindForRun(1, 0, stakeId, runBossOrder, null),
        skipTags: rollSkipTags(),
        skippedIndices: [],
        shopHalfPrice: false,
        bossWeakened: false,
        handLevels: defaultHandLevels(),
        score: 0,
        handsLeft: getBaseHands(deckId, [], null),
        discardsLeft: getBaseDiscards(deckId, stakeId, [], null),
        handsPlayedThisBlind: 0,
        discardsUsedThisBlind: 0,
        money: Math.max(0, START_MONEY + deckDef.startMoneyDelta),
        jokers: startingJokers,
        negativeJokers: [],
        polychromeJokers: [],
        handSizeDeltaFromSpectrals: 0,
        lastPlayedRankId: null,
        consumables: startingConsumables,
        packsBought: 0,
        endless: false,
        quiz: null,
        playback: null,
        roundSummary: null,
        shop: null,
        openPack: null,
        packSelectedUids: [],
        tutorialStep: null,
        modal: 'none',
        toast: null,
        phase: 'blind_select',
      });
      checkAchievements({});
    },

    startChallenge(challengeId) {
      if (!isValidChallengeId(challengeId)) return;
      sfx.deal();
      if (toastTimer) {
        clearTimeout(toastTimer);
        toastTimer = null;
      }
      const s = get();
      const prevSave = s.save;
      const def = CHALLENGE_BY_ID[challengeId];
      const rules = def.rules;
      const deckId: StarterDeckId = DEFAULT_DECK_ID;
      const stakeId: StakeId = DEFAULT_STAKE_ID;
      const deck = buildChallengeDeck(challengeId, getAllVocab(), prevSave.enabledThemes, nextUid, Math.random);
      const startingJokers = [...def.startingJokers];
      const startingConsumables = [...def.startingConsumables];
      const startingVouchers = [...def.startingVouchers];
      const seenJokers = [...prevSave.seenJokers];
      for (const j of startingJokers) if (!seenJokers.includes(j)) seenJokers.push(j);
      const seenVouchers = [...prevSave.seenVouchers];
      for (const v of startingVouchers) if (!seenVouchers.includes(v)) seenVouchers.push(v);
      const save: SaveData = {
        ...prevSave,
        seenJokers,
        seenVouchers,
        stats: { ...prevSave.stats, runs: prevSave.stats.runs + 1 },
      };
      persist(save);
      const runBossOrder =
        rules.forcedBossOrder && rules.forcedBossOrder.length > 0
          ? [...rules.forcedBossOrder]
          : rollBossOrder(Math.random);
      const startMoney = rules.startMoney !== undefined ? Math.max(0, rules.startMoney) : START_MONEY;
      set({
        save,
        deckId,
        stakeId,
        challengeId,
        vouchers: startingVouchers,
        anteVoucher: rollShopVoucher(startingVouchers, Math.random),
        anteVoucherBought: false,
        perfectStreak: 0,
        glassBrokenCount: 0,
        runBossOrder,
        runBestHand: 0,
        runAnswered: 0,
        runCorrect: 0,
        lastClearStamp: null,
        lastRunShare: null,
        deck,
        drawPile: deck,
        discardPile: [],
        hand: [],
        selected: [],
        ante: 1,
        blindIndex: 0,
        blind: blindForRun(1, 0, stakeId, runBossOrder, challengeId),
        skipTags: rollSkipTags(),
        skippedIndices: [],
        shopHalfPrice: false,
        bossWeakened: false,
        handLevels: defaultHandLevels(),
        score: 0,
        handsLeft: getBaseHands(deckId, startingVouchers, challengeId),
        discardsLeft: getBaseDiscards(deckId, stakeId, startingVouchers, challengeId),
        handsPlayedThisBlind: 0,
        discardsUsedThisBlind: 0,
        money: startMoney,
        jokers: startingJokers,
        negativeJokers: [],
        polychromeJokers: [],
        handSizeDeltaFromSpectrals: 0,
        lastPlayedRankId: null,
        consumables: startingConsumables,
        packsBought: 0,
        endless: false,
        quiz: null,
        playback: null,
        roundSummary: null,
        shop: null,
        openPack: null,
        packSelectedUids: [],
        tutorialStep: null,
        modal: 'none',
        toast: null,
        phase: 'blind_select',
      });
      checkAchievements({});
    },

    startTutorial() {
      sfx.deal();
      const { initialHand, drawPile, deck } = buildTutorialDeck(nextUid);
      set({
        deckId: 'verda',
        stakeId: 'blanka',
        challengeId: null,
        vouchers: [],
        anteVoucher: null,
        anteVoucherBought: false,
        perfectStreak: 0,
        glassBrokenCount: 0,
        runBestHand: 0,
        runAnswered: 0,
        runCorrect: 0,
        lastClearStamp: null,
        lastRunShare: null,
        deck,
        drawPile,
        discardPile: [],
        hand: initialHand,
        selected: [],
        ante: 1,
        blindIndex: 0,
        blind: getTutorialBlind(0),
        skipTags: [...TUTORIAL_SKIP_TAGS],
        skippedIndices: [],
        shopHalfPrice: false,
        bossWeakened: false,
        handLevels: defaultHandLevels(),
        score: 0,
        handsLeft: 6,
        discardsLeft: 3,
        handsPlayedThisBlind: 0,
        discardsUsedThisBlind: 0,
        money: 8,
        jokers: [],
        negativeJokers: [],
        polychromeJokers: [],
        handSizeDeltaFromSpectrals: 0,
        lastPlayedRankId: null,
        consumables: [],
        packsBought: 0,
        endless: false,
        quiz: null,
        playback: null,
        roundSummary: null,
        shop: null,
        openPack: null,
        packSelectedUids: [],
        tutorialStep: 'select_antonym',
        modal: 'none',
        phase: 'play',
      });
    },

    exitTutorial() {
      sfx.click();
      set({
        tutorialStep: null,
        openPack: null,
        packSelectedUids: [],
        phase: 'title',
        modal: 'none',
        quiz: null,
        playback: null,
      });
    },

    startCurrentBlind() {
      const s = get();
      if (s.phase !== 'blind_select') return;
      sfx.deal();
      if (s.tutorialStep !== null) {
        const blind = getTutorialBlind(s.blindIndex);
        const { hand, drawPile } =
          s.blindIndex === 2
            ? drawTutorialBossHand(s.deck)
            : (() => {
                const drawn = drawCards({ draw: shuffle(s.deck, Math.random), discard: [] }, HAND_SIZE, () => 1, Math.random);
                return { hand: sortHandCards(drawn.drawn, s.sortMode), drawPile: drawn.draw };
              })();
        set({
          blind,
          score: 0,
          handsLeft: 6,
          discardsLeft: 3,
          handsPlayedThisBlind: 0,
          discardsUsedThisBlind: 0,
          hand,
          drawPile,
          discardPile: [],
          selected: [],
          quiz: null,
          playback: null,
          roundSummary: null,
          shop: null,
          lastPlayedRankId: null,
          tutorialStep: s.blindIndex === 2 ? 'boss_finale' : s.tutorialStep,
          phase: 'play',
        });
        return;
      }
      set(
        setupBlindPlay(s.ante, s.blindIndex, s.deck, s.save, s.sortMode, s.bossWeakened, {
          deckId: s.deckId,
          stakeId: s.stakeId,
          vouchers: s.vouchers,
          bossOrder: s.runBossOrder,
          challengeId: s.challengeId,
          handSizeDeltaFromSpectrals: s.handSizeDeltaFromSpectrals,
        }),
      );
    },

    skipCurrentBlind() {
      const s = get();
      if (s.phase !== 'blind_select' || s.blindIndex >= 2) return;
      const tagId = s.skipTags[s.blindIndex];
      const tag = SKIP_TAG_BY_ID[tagId];
      let money = s.money;
      let jokers = s.jokers;
      let deck = s.deck;
      let handLevels = s.handLevels;
      let shopHalfPrice = s.shopHalfPrice;
      let bossWeakened = s.bossWeakened;
      let save = s.save;
      let msg = `跳过盲注！触发「${tag.zh}」`;

      if (tagId === 'ora-sako') {
        money += 12;
        msg = '钱袋签生效：获得 +$12！';
      } else if (tagId === 'duona-butiko') {
        shopHalfPrice = true;
        msg = '半价签生效：下一次进商店全部商品半价！';
      } else if (tagId === 'boss-malfortigo') {
        bossWeakened = true;
        msg = '削弱 Boss 签生效：本 Ante Boss 目标分降低 25%！';
      } else if (tagId === 'rara-jokero') {
        const pool = shuffle(
          JOKERS.filter((j) => !jokers.includes(j.id)),
          Math.random,
        );
        const preferred = pool.find((j) => j.rarity === 'rare') ?? pool[0];
        const maxJ = maxJokersFor(s);
        if (preferred && jokers.length < maxJ) {
          jokers = [...jokers, preferred.id];
          if (!save.seenJokers.includes(preferred.id)) {
            save = { ...save, seenJokers: [...save.seenJokers, preferred.id] };
            persist(save);
          }
          msg = `稀有小丑签生效：免费获得「${preferred.zh}」(${preferred.glyph})！`;
        } else {
          money += 8;
          msg = '小丑槽已满，稀有小丑签折现为 +$8！';
        }
      } else if (tagId === 'holograma-beno') {
        const targets = shuffle(
          deck.filter((c) => c.edition === 'base'),
          Math.random,
        ).slice(0, 2);
        const idSet = new Set(targets.map((c) => c.uid));
        deck = deck.map((c) => (idSet.has(c.uid) ? { ...c, edition: 'holo' } : c));
        msg = `全息祝福签生效：${targets.map((c) => getWord(c.wordId).eo).join('、') || '词卡'} 升级为全息！`;
      } else if (tagId === 'planeda-pako') {
        const picks = shuffle(RANK_ORDER, Math.random).slice(0, 2);
        handLevels = { ...handLevels };
        for (const r of picks) handLevels[r] = (handLevels[r] ?? 1) + 1;
        msg = `星图签生效：${picks.map((r) => PLANET_BY_RANK[r].zhName.split(' · ')[1]).join('、')} 升 1 级！`;
      }

      sfx.clear();
      const nextIdx = s.blindIndex + 1;
      set({
        save,
        money,
        jokers,
        deck,
        handLevels,
        shopHalfPrice,
        bossWeakened,
        blindIndex: nextIdx,
        blind:
          s.tutorialStep !== null
            ? getTutorialBlind(nextIdx)
            : blindForRun(s.ante, nextIdx, s.stakeId, s.runBossOrder, s.challengeId),
        skippedIndices: [...s.skippedIndices, s.blindIndex],
      });
      s.showToast(msg);
      checkAchievements({});
    },

    continueEndless() {
      sfx.clear();
      const s = get();
      set({
        endless: true,
        phase: 'shop',
        shop: buildShop(s.jokers, s.shopHalfPrice, { ...shopCtxOf(s), endless: true }),
        openPack: null,
        packSelectedUids: [],
        shopHalfPrice: false,
        roundSummary: null,
      });
    },

    goTitle() {
      sfx.click();
      if (toastTimer) {
        clearTimeout(toastTimer);
        toastTimer = null;
      }
      set({
        phase: 'title',
        modal: 'none',
        toast: null,
        quiz: null,
        playback: null,
        openPack: null,
        packSelectedUids: [],
        tutorialStep: null,
      });
    },

    toggleSelect(uid) {
      const { phase, selected, blind, tutorialStep } = get();
      if (phase !== 'play') return;
      if (selected.includes(uid)) {
        sfx.deselect();
        set({ selected: selected.filter((id) => id !== uid) });
      } else {
        const isSilento = tutorialStep === null && blind.boss === 'silento';
        if (isSilento && selected.length >= 3) {
          get().showToast('Boss「无声考官」：本盲注每次最多打出 3 张词卡！');
          return;
        }
        if (selected.length >= MAX_PLAY) {
          get().showToast(`每次最多打出 ${MAX_PLAY} 张词卡`);
          return;
        }
        sfx.select();
        set({ selected: [...selected, uid] });
      }
    },

    clearSelection() {
      if (get().selected.length === 0) return;
      sfx.deselect();
      set({ selected: [] });
    },

    reorderHand(fromIdx, toIdx) {
      const s = get();
      if (s.phase !== 'play') return;
      if (fromIdx === toIdx) return;
      if (fromIdx < 0 || fromIdx >= s.hand.length || toIdx < 0 || toIdx >= s.hand.length) return;
      sfx.click();
      const next = [...s.hand];
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);
      set({ hand: next });
    },

    moveHandCard(uid, dir) {
      const s = get();
      if (s.phase !== 'play') return;
      const fromIdx = s.hand.findIndex((c) => c.uid === uid);
      if (fromIdx === -1) return;
      const toIdx = fromIdx + dir;
      if (toIdx < 0 || toIdx >= s.hand.length) return;
      sfx.click();
      const next = [...s.hand];
      [next[fromIdx], next[toIdx]] = [next[toIdx], next[fromIdx]];
      set({ hand: next });
    },

    discardSelected() {
      const s = get();
      if (s.phase !== 'play' || s.selected.length === 0 || s.discardsLeft <= 0) return;
      sfx.discard();
      const selSet = new Set(s.selected);
      const kept = s.hand.filter((c) => !selSet.has(c.uid));
      const tossed = s.hand.filter((c) => selSet.has(c.uid));
      const now = Date.now();
      const handSize =
        s.tutorialStep !== null
          ? HAND_SIZE
          : getHandSize(s.deckId, s.vouchers, s.challengeId, s.handSizeDeltaFromSpectrals);
      const drawn = drawCards(
        { draw: s.drawPile, discard: [...s.discardPile, ...tossed] },
        Math.max(0, handSize - kept.length),
        (c) => drawWeight(s.save.srs[c.wordId], now),
        Math.random,
      );
      const disBonus = s.jokers.includes('dis') && tossed.length >= 2 ? 2 : 0;

      // 紫蜡封：主动弃牌时免费生成随机卷轴（受 MAX_CONSUMABLES 限制）
      const nextConsumables = [...s.consumables];
      const generatedScrolls: ConsumableId[] = [];
      let purpleBlocked = false;
      for (const c of tossed) {
        if (c.seal === 'purple') {
          if (nextConsumables.length < MAX_CONSUMABLES) {
            const pick = CONSUMABLES[Math.floor(Math.random() * CONSUMABLES.length)].id;
            nextConsumables.push(pick);
            generatedScrolls.push(pick);
          } else {
            purpleBlocked = true;
          }
        }
      }

      set({
        hand: sortHandCards([...kept, ...drawn.drawn], s.sortMode),
        drawPile: drawn.draw,
        discardPile: drawn.discard,
        selected: [],
        discardsLeft: s.discardsLeft - 1,
        discardsUsedThisBlind: s.discardsUsedThisBlind + 1,
        money: s.money + disBonus,
        consumables: nextConsumables,
      });

      if (disBonus > 0) {
        sfx.coin();
        checkAchievements({});
      }
      if (generatedScrolls.length > 0) {
        sfx.xmult();
        const names = generatedScrolls.map((id) => CONSUMABLE_BY_ID[id].zh).join('、');
        s.showToast(
          disBonus > 0
            ? `碎金拆解 +$2！紫蜡封生成卷轴「${names}」`
            : `紫蜡封生效！免费生成卷轴「${names}」`,
        );
      } else if (purpleBlocked) {
        s.showToast(
          disBonus > 0
            ? `碎金拆解 +$2！（卷轴槽已满，紫蜡封未生成）`
            : `卷轴槽已满（最多 ${MAX_CONSUMABLES} 张），紫蜡封无法生成新卷轴`,
        );
      } else if (disBonus > 0) {
        s.showToast('碎金拆解 +$2！');
      }
    },

    startPlay() {
      const s = get();
      if (s.phase !== 'play' || s.selected.length === 0 || s.handsLeft <= 0) return;

      const selSet = new Set(s.selected);
      const played = s.hand.filter((c) => selSet.has(c.uid));

      // 教程第 1、2 步温和引导：确保新手亲眼看到反义对决与词族三连的爆分演出
      if (s.tutorialStep === 'select_antonym') {
        const hasBothInHand = s.hand.some((c) => c.wordId === 'bona') && s.hand.some((c) => c.wordId === 'malbona');
        const pickedIds = new Set(played.map((c) => c.wordId));
        if (hasBothInHand && !(pickedIds.has('bona') && pickedIds.has('malbona'))) {
          s.showToast('先试试选发光的 bona + malbona 凑一发「反义对决」吧！');
          return;
        }
      } else if (s.tutorialStep === 'select_family') {
        const famIds = ['lerni', 'lernejo', 'lernanto'];
        const allInHand = famIds.every((id) => s.hand.some((c) => c.wordId === id));
        const pickedIds = new Set(played.map((c) => c.wordId));
        if (allInHand && !famIds.every((id) => pickedIds.has(id))) {
          s.showToast('一起选中发光的 lerni + lernejo + lernanto，感受词族三连的火焰爆发！');
          return;
        }
      }

      if (s.blind.boss === 'kateno' && s.selected.length < Math.min(3, s.hand.length)) {
        s.showToast('Boss「枷锁」：本盲注每次出牌必须至少选 3 张词卡！');
        return;
      }
      const bossActive = s.tutorialStep === null;
      if (bossActive && s.blind.boss === 'silento' && s.selected.length > 3) {
        s.showToast('Boss「静默」：本盲注每次最多打出 3 张词卡！');
        return;
      }
      sfx.click();
      const isMuta = s.blind.boss === 'muta';
      const isRapida = s.blind.boss === 'rapida';
      const isNebulo = s.blind.boss === 'nebulo';
      const isSilento = bossActive && s.blind.boss === 'silento';
      const isSpektro = bossActive && s.blind.boss === 'spektro';
      const tax = bossActive && s.blind.boss === 'imposto' ? Math.min(2, s.money) : 0;
      const pool = getAllVocab();
      const bossLimit = isRapida ? 6000 : 0;
      const challengeLimit =
        bossActive && s.challengeId ? (CHALLENGE_BY_ID[s.challengeId].rules.quizTimeLimitMs ?? 0) : 0;
      const effectiveTimeLimit =
        bossLimit > 0 && challengeLimit > 0 ? Math.min(bossLimit, challengeLimit) : bossLimit || challengeLimit;
      const quizLang = s.save.settings.lang;

      const questions = played.map((c, idx) => {
        const w = getWord(c.wordId);
        let mode: QuizMode;
        if (s.tutorialStep === 'select_antonym' || s.tutorialStep === 'select_family') {
          mode = 'eo2zh';
        } else if (s.tutorialStep === 'boss_finale') {
          if (w.parts.length >= 3 && idx === 0) mode = 'affix';
          else if (idx === 1) mode = 'tf';
          else mode = 'eo2zh';
        } else if (isSpektro) {
          mode = w.parts.length >= 3 ? 'affix' : 'zh2eo';
        } else if (isMuta) {
          mode = 'zh2eo';
        } else {
          const r = Math.random();
          if (w.parts.length >= 3 && r < 0.36) mode = 'affix';
          else if (r < 0.6) mode = 'tf';
          else if (idx % 2 === 1 && s.ante >= 2) mode = 'zh2eo';
          else mode = 'eo2zh';
        }
        const q = generateQuestion(c.uid, w, pool, mode, Math.random, effectiveTimeLimit, quizLang);
        let out: QuizQuestion = isNebulo ? { ...q, hideIcon: true } : q;
        if (isSilento) out = { ...out, silent: true };
        return out;
      });

      if (tax > 0) s.showToast(`Boss「贪婪税吏」：出牌征收 $${tax}！`);
      set({
        money: s.money - tax,
        phase: 'quiz',
        quiz: {
          played,
          questions,
          index: 0,
          results: [],
          questionStartedAt: performance.now(),
          feedback: null,
        },
      });
    },

    answerQuiz(optionIndex) {
      const s = get();
      if (s.phase !== 'quiz' || !s.quiz || s.quiz.feedback) return;
      const q = s.quiz.questions[s.quiz.index];
      const elapsed = Math.max(0, Math.round(performance.now() - s.quiz.questionStartedAt));
      const correct = optionIndex === q.correctIndex;
      if (correct) sfx.right();
      else sfx.wrong();

      const inTutorial = s.tutorialStep !== null;
      const nextSave: SaveData = inTutorial
        ? s.save
        : {
            ...s.save,
            srs: {
              ...s.save.srs,
              [q.wordId]: updateSrs(s.save.srs[q.wordId], q.wordId, correct, Date.now()),
            },
            stats: {
              ...s.save.stats,
              answered: s.save.stats.answered + 1,
              correct: s.save.stats.correct + (correct ? 1 : 0),
            },
          };
      if (!inTutorial) persist(nextSave);

      set({
        save: nextSave,
        runAnswered: inTutorial ? s.runAnswered : s.runAnswered + 1,
        runCorrect: inTutorial ? s.runCorrect : s.runCorrect + (correct ? 1 : 0),
        quiz: {
          ...s.quiz,
          results: [...s.quiz.results, { uid: q.uid, wordId: q.wordId, correct, responseMs: elapsed }],
          feedback: { chosen: optionIndex, correct },
        },
      });
    },

    advanceQuiz() {
      const s = get();
      if (s.phase !== 'quiz' || !s.quiz || !s.quiz.feedback) return;
      const nextIdx = s.quiz.index + 1;
      if (nextIdx < s.quiz.questions.length) {
        set({
          quiz: {
            ...s.quiz,
            index: nextIdx,
            questionStartedAt: performance.now(),
            feedback: null,
          },
        });
        return;
      }

      const playedCards: PlayedCard[] = s.quiz.played.map((card, i) => ({
        card,
        word: getWord(card.wordId),
        correct: s.quiz!.results[i].correct,
      }));
      const playedUidSet = new Set(s.quiz.played.map((c) => c.uid));
      const heldHand = s.hand.filter((c) => !playedUidSet.has(c.uid));
      const avgResponseMs =
        s.quiz.results.reduce((acc, r) => acc + r.responseMs, 0) / Math.max(1, s.quiz.results.length);
      const masteredCount = Object.values(s.save.srs).filter((r) => masteryOf(r) === 'konata').length;
      const result = scoreHand({
        played: playedCards,
        jokers: s.jokers,
        handsPlayedThisBlind: s.handsPlayedThisBlind,
        avgResponseMs,
        isLastHand: s.handsLeft === 1,
        discardsUsedThisBlind: s.discardsUsedThisBlind,
        masteredCount,
        packsBought: s.packsBought,
        handLevels: s.handLevels,
        heldInHand: heldHand,
        correlativeMastered: countMasteredCorrelatives(s.save.correlativeMastery),
        money: s.money,
        perfectStreak: s.perfectStreak,
        glassBrokenCount: s.glassBrokenCount,
        discardsLeft: s.discardsLeft,
        lapsedWordIds: new Set(
          Object.entries(s.save.srs)
            .filter(([, r]) => r && r.lapses > 0)
            .map(([id]) => id),
        ),
        vouchers: s.vouchers,
        polychromeJokers: s.polychromeJokers,
      });

      const first = result.steps[0];
      set({
        phase: 'scoring',
        quiz: null,
        playback: {
          played: playedCards,
          heldHand,
          result,
          stepIndex: -1,
          displayChips: first ? first.chips : 0,
          displayMult: first ? first.mult : 0,
          activeUid: null,
          activeJokerId: null,
          activeSource: null,
          activeKind: null,
          shatteredUids: [],
          floatingText: result.rank ? `${result.rank.zh} (${result.rank.name})` : '全错 · 0 分',
          floatingTone: result.rank ? 'neutral' : 'bad',
          done: result.steps.length === 0,
        },
      });
    },

    tickScoringStep() {
      const s = get();
      if (s.phase !== 'scoring' || !s.playback || s.playback.done) return;
      const nextIdx = s.playback.stepIndex + 1;
      const steps = s.playback.result.steps;
      if (nextIdx >= steps.length) {
        if (s.playback.result.total > 0) sfx.total();
        set({
          playback: {
            ...s.playback,
            activeUid: null,
            activeJokerId: null,
            activeSource: null,
            activeKind: null,
            floatingText:
              s.playback.result.total > 0 ? `+${formatBigNum(s.playback.result.total)} 分!` : '0 分',
            floatingTone: s.playback.result.total > 0 ? 'chips' : 'bad',
            done: true,
          },
        });
        return;
      }

      const step = steps[nextIdx];
      const prevProd = Math.floor(s.playback.displayChips * s.playback.displayMult);
      const nextProd = Math.floor(step.chips * step.mult);
      if (prevProd < s.blind.target && nextProd >= s.blind.target) {
        sfx.ignite();
      }

      if (step.kind === 'shatter') sfx.shatter();
      else if (step.tone === 'chips') sfx.chip(nextIdx);
      else if (step.tone === 'mult') sfx.mult(nextIdx);
      else if (step.tone === 'xmult') sfx.xmult(nextIdx);
      else if (step.tone === 'bad') sfx.fizzle();
      else if (step.tone === 'money') sfx.coin();
      else sfx.click();

      const shatteredUids =
        step.kind === 'shatter' && step.uid && !s.playback.shatteredUids.includes(step.uid)
          ? [...s.playback.shatteredUids, step.uid]
          : s.playback.shatteredUids;

      set({
        playback: {
          ...s.playback,
          stepIndex: nextIdx,
          displayChips: step.chips,
          displayMult: step.mult,
          activeUid: step.uid ?? null,
          activeJokerId: step.jokerId ?? null,
          activeSource: step.source ?? null,
          activeKind: step.kind,
          shatteredUids,
          floatingText: step.text,
          floatingTone: step.tone,
        },
      });
    },

    finishScoring() {
      const s = get();
      if (s.phase !== 'scoring' || !s.playback) return;
      const { result, played } = s.playback;
      const newScore = s.score + result.total;
      const newMoney = s.money + result.money;
      const handsLeft = s.handsLeft - 1;
      const playedIds = new Set(played.map((p) => p.card.uid));
      const brokenSet = new Set(result.brokenUids);
      const kept = s.hand.filter((c) => !playedIds.has(c.uid));
      const survivingPlayed = played.map((p) => p.card).filter((c) => !brokenSet.has(c.uid));
      const nextDeck = brokenSet.size > 0 ? s.deck.filter((c) => !brokenSet.has(c.uid)) : s.deck;
      const discarded = [...s.discardPile, ...survivingPlayed];
      const inTutorial = s.tutorialStep !== null;
      const handSize = inTutorial
        ? HAND_SIZE
        : getHandSize(s.deckId, s.vouchers, s.challengeId, s.handSizeDeltaFromSpectrals);
      const perfectStreak = played.length > 0 && played.every((p) => p.correct) ? s.perfectStreak + 1 : 0;
      const glassBrokenCount = s.glassBrokenCount + result.brokenUids.length;
      const nextRunBestHand = Math.max(s.runBestHand, result.total);
      const nextLastRank: HandRankId | null = result.rank ? result.rank.id : s.lastPlayedRankId;

      if (brokenSet.size > 0) {
        const names = played
          .filter((p) => brokenSet.has(p.card.uid))
          .map((p) => p.word.eo)
          .join('、');
        s.showToast(`玻璃卡「${names}」已碎裂并从牌库永久移除！`);
      }

      let save = s.save;
      if (!inTutorial && result.total > save.stats.bestHand) {
        save = { ...save, stats: { ...save.stats, bestHand: result.total } };
        persist(save);
      }

      if (newScore >= s.blind.target) {
        sfx.clear();
        const blindReward = s.blind.reward;
        const handsBonus = handsLeft;
        const interestBlocked = !inTutorial && s.blind.boss === 'imposto';
        const interest = interestBlocked
          ? 0
          : inTutorial
            ? interestFor(newMoney)
            : interestFor(newMoney, getInterestCap(s.deckId, s.vouchers));
        const goldCardCount = kept.filter((c) => c.enhancement === 'gold').length;
        const goldMultiplier = s.jokers.includes('igx') ? 2 : 1;
        const goldCardBonus = goldCardCount * 3 * goldMultiplier;
        const totalEarned = blindReward + handsBonus + interest + goldCardBonus;
        const finalMoney = newMoney + totalEarned;

        // 蓝蜡封：过关时留在手牌中，自动将最后打出的牌型升 +1 级
        const blueSealCards = kept.filter((c) => c.seal === 'blue');
        let nextHandLevels = s.handLevels;
        const blueSealUpgrades: HandRankId[] = [];
        if (blueSealCards.length > 0) {
          const upgradeRank: HandRankId = nextLastRank ?? 'unuopa';
          nextHandLevels = { ...s.handLevels };
          for (let i = 0; i < blueSealCards.length; i++) {
            nextHandLevels[upgradeRank] = (nextHandLevels[upgradeRank] ?? 1) + 1;
            blueSealUpgrades.push(upgradeRank);
          }
        }

        const roundSummary: RoundSummary = {
          blind: s.blind,
          blindReward,
          handsBonus,
          interest,
          goldCardCount,
          goldCardBonus,
          totalEarned,
          interestBlocked,
          goldMultiplier,
          ...(blueSealUpgrades.length > 0 ? { blueSealUpgrades } : {}),
        };

        // 教程终局通关 -> 毕业证书！
        if (inTutorial && s.blindIndex === 2) {
          const tutSave: SaveData = { ...save, tutorialCompleted: true };
          persist(tutSave);
          set({
            save: tutSave,
            deck: nextDeck,
            handLevels: nextHandLevels,
            lastPlayedRankId: nextLastRank,
            score: newScore,
            money: finalMoney,
            handsLeft,
            perfectStreak,
            glassBrokenCount,
            runBestHand: nextRunBestHand,
            playback: null,
            selected: [],
            roundSummary,
            phase: 'tutorial_complete',
          });
          return;
        }

        let clearSave: SaveData = inTutorial
          ? save
          : {
              ...save,
              stats: { ...save.stats, bestAnte: Math.max(save.stats.bestAnte, s.ante) },
            };

        if (!inTutorial && !s.endless && s.ante >= MAX_ANTE && s.blindIndex === 2) {
          let lastClearStamp: GameStore['lastClearStamp'] = null;
          if (s.challengeId) {
            const prevCh = clearSave.challengeClears ?? [];
            if (!prevCh.includes(s.challengeId)) {
              clearSave = { ...clearSave, challengeClears: [...prevCh, s.challengeId] };
            }
          } else {
            const prevClears = clearSave.deckClears?.[s.deckId] ?? [];
            const isNew = !prevClears.includes(s.stakeId);
            clearSave = {
              ...clearSave,
              deckClears: {
                ...(clearSave.deckClears ?? {}),
                [s.deckId]: isNew ? [...prevClears, s.stakeId] : prevClears,
              },
            };
            lastClearStamp = { deckId: s.deckId, stakeId: s.stakeId, isNew };
          }
          persist(clearSave);
          const lastRunShare = makeShareData(
            { ...s, save: clearSave, runBestHand: nextRunBestHand },
            'victory',
            { score: newScore, bestHand: nextRunBestHand, money: finalMoney, deckSize: nextDeck.length },
          );
          set({
            save: clearSave,
            deck: nextDeck,
            handLevels: nextHandLevels,
            lastPlayedRankId: nextLastRank,
            score: newScore,
            money: finalMoney,
            handsLeft,
            perfectStreak,
            glassBrokenCount,
            runBestHand: nextRunBestHand,
            playback: null,
            selected: [],
            roundSummary,
            lastClearStamp,
            lastRunShare,
            phase: 'victory',
          });
          checkAchievements({
            blindCleared: true,
            wonRun: true,
            challengeCleared: Boolean(s.challengeId),
            lastRankId: result.rank?.id ?? null,
            lastHandTotal: result.total,
            money: finalMoney,
            perfectStreak,
            glassBrokenCount,
          });
          return;
        }
        if (!inTutorial) persist(clearSave);

        set({
          save: clearSave,
          deck: nextDeck,
          handLevels: nextHandLevels,
          lastPlayedRankId: nextLastRank,
          score: newScore,
          money: finalMoney,
          handsLeft,
          perfectStreak,
          glassBrokenCount,
          runBestHand: nextRunBestHand,
          playback: null,
          selected: [],
          roundSummary,
          phase: 'round_clear',
        });
        if (!inTutorial) {
          checkAchievements({
            blindCleared: true,
            wonRun: false,
            challengeCleared: false,
            lastRankId: result.rank?.id ?? null,
            lastHandTotal: result.total,
            money: finalMoney,
            perfectStreak,
            glassBrokenCount,
          });
        }
        return;
      }

      if (handsLeft <= 0) {
        // 教程防翻车护栏：绝不让新手在教程里 Game Over！
        if (inTutorial) {
          sfx.deal();
          const drawn = drawCards({ draw: s.drawPile, discard: discarded }, HAND_SIZE - kept.length, () => 1, Math.random);
          set({
            deck: nextDeck,
            lastPlayedRankId: nextLastRank,
            score: newScore,
            money: newMoney,
            perfectStreak,
            glassBrokenCount,
            runBestHand: nextRunBestHand,
            handsLeft: 3,
            handsPlayedThisBlind: s.handsPlayedThisBlind + 1,
            hand: sortHandCards([...kept, ...drawn.drawn], s.sortMode),
            drawPile: drawn.draw,
            discardPile: drawn.discard,
            selected: [],
            playback: null,
            phase: 'play',
          });
          s.showToast('柴门霍夫为你补发了 3 次出牌！深呼吸，再来一波～');
          return;
        }

        sfx.lose();
        const lastRunShare = makeShareData(
          { ...s, save, runBestHand: nextRunBestHand },
          s.endless ? 'endless' : 'gameover',
          { score: newScore, bestHand: nextRunBestHand, money: newMoney, deckSize: nextDeck.length },
        );
        set({
          save,
          deck: nextDeck,
          lastPlayedRankId: nextLastRank,
          score: newScore,
          money: newMoney,
          handsLeft: 0,
          perfectStreak,
          glassBrokenCount,
          runBestHand: nextRunBestHand,
          playback: null,
          selected: [],
          lastRunShare,
          phase: 'gameover',
        });
        checkAchievements({
          blindCleared: false,
          wonRun: false,
          challengeCleared: false,
          lastRankId: result.rank?.id ?? null,
          lastHandTotal: result.total,
          money: newMoney,
          perfectStreak,
          glassBrokenCount,
        });
        return;
      }

      sfx.deal();
      const now = Date.now();
      const drawn = drawCards(
        { draw: s.drawPile, discard: discarded },
        Math.max(0, handSize - kept.length),
        (c) => (inTutorial ? 1 : drawWeight(save.srs[c.wordId], now)),
        Math.random,
      );
      const nextTutorialStep: TutorialStepId | null =
        s.tutorialStep === 'select_antonym' ? 'select_family' : s.tutorialStep;
      set({
        save,
        deck: nextDeck,
        lastPlayedRankId: nextLastRank,
        score: newScore,
        money: newMoney,
        handsLeft,
        perfectStreak,
        glassBrokenCount,
        runBestHand: nextRunBestHand,
        handsPlayedThisBlind: s.handsPlayedThisBlind + 1,
        hand: inTutorial ? [...kept, ...drawn.drawn] : sortHandCards([...kept, ...drawn.drawn], s.sortMode),
        drawPile: drawn.draw,
        discardPile: drawn.discard,
        selected: [],
        playback: null,
        tutorialStep: nextTutorialStep,
        phase: 'play',
      });
      if (!inTutorial) {
        checkAchievements({
          blindCleared: false,
          wonRun: false,
          challengeCleared: false,
          lastRankId: result.rank?.id ?? null,
          lastHandTotal: result.total,
          money: newMoney,
          perfectStreak,
          glassBrokenCount,
        });
      }
    },

    openShop() {
      sfx.coin();
      const s = get();
      if (s.tutorialStep !== null) {
        set({
          phase: 'shop',
          shop: buildTutorialShop(),
          openPack: null,
          packSelectedUids: [],
          shopHalfPrice: false,
          roundSummary: null,
          tutorialStep: 'shop_jokers',
        });
        return;
      }
      set({
        phase: 'shop',
        shop: buildShop(s.jokers, s.shopHalfPrice, shopCtxOf(s)),
        openPack: null,
        packSelectedUids: [],
        shopHalfPrice: false,
        roundSummary: null,
      });
    },

    buyJoker(offerIdx) {
      const s = get();
      if (!s.shop) return;
      const offer = s.shop.jokers[offerIdx];
      if (!offer || offer.sold) return;
      const def = JOKER_BY_ID[offer.id];
      const basePrice = def.price + (offer.isNegative ? 3 : 0);
      const cost = priceFor(s, basePrice, 'joker');
      const maxJ = maxJokersFor(s);
      if (offer.isNegative) {
        if (maxJ === 0) {
          s.showToast('当前挑战锁定 0 小丑槽，无法携带任何小丑！');
          return;
        }
      } else if (s.jokers.length >= maxJ) {
        s.showToast(`小丑槽已满（最多 ${maxJ} 张）`);
        return;
      }
      if (s.money < cost) {
        s.showToast('金币不足');
        return;
      }
      sfx.coin();
      const nextJokers = [...s.jokers, offer.id];
      const nextNegativeJokers = offer.isNegative ? [...s.negativeJokers, offer.id] : s.negativeJokers;
      const nextShopOffers = s.shop.jokers.map((o, i) => (i === offerIdx ? { ...o, sold: true } : o));
      let save = s.save;
      if (!save.seenJokers.includes(offer.id)) {
        save = { ...save, seenJokers: [...save.seenJokers, offer.id] };
        persist(save);
      }
      set({
        save,
        money: s.money - cost,
        jokers: nextJokers,
        negativeJokers: nextNegativeJokers,
        shop: { ...s.shop, jokers: nextShopOffers },
        tutorialStep: s.tutorialStep === 'shop_jokers' ? 'shop_pack' : s.tutorialStep,
      });
      if (offer.isNegative) {
        s.showToast(`负片小丑「${def.zh}」入手！小丑槽上限 +1`);
      }
      checkAchievements({});
    },

    sellJoker(slotIdx) {
      const s = get();
      const id = s.jokers[slotIdx];
      if (!id) return;
      const isNegative = s.negativeJokers.includes(id);
      const isPolychrome = s.polychromeJokers.includes(id);
      const refund = jokerSellValue(id, isNegative, isPolychrome);
      sfx.coin();
      set({
        jokers: s.jokers.filter((_, i) => i !== slotIdx),
        negativeJokers: s.negativeJokers.filter((j) => j !== id),
        polychromeJokers: s.polychromeJokers.filter((j) => j !== id),
        money: s.money + refund,
      });
      s.showToast(`出售 ${JOKER_BY_ID[id].zh}，获得 $${refund}`);
    },

    moveJoker(slotIdx, dir) {
      const s = get();
      const target = slotIdx + dir;
      if (target < 0 || target >= s.jokers.length) return;
      sfx.click();
      const next = [...s.jokers];
      [next[slotIdx], next[target]] = [next[target], next[slotIdx]];
      set({ jokers: next });
    },

    buyConsumable(offerIdx) {
      const s = get();
      if (!s.shop) return;
      const offer = s.shop.consumables[offerIdx];
      if (!offer || offer.sold) return;
      const def = CONSUMABLE_BY_ID[offer.id];
      const cost = priceFor(s, def.price, 'consumable');
      if (s.consumables.length >= MAX_CONSUMABLES) {
        s.showToast(`卷轴槽已满（最多 ${MAX_CONSUMABLES} 张）`);
        return;
      }
      if (s.money < cost) {
        s.showToast('金币不足');
        return;
      }
      sfx.coin();
      set({
        money: s.money - cost,
        consumables: [...s.consumables, offer.id],
        shop: {
          ...s.shop,
          consumables: s.shop.consumables.map((o, i) => (i === offerIdx ? { ...o, sold: true } : o)),
        },
      });
    },

    buyPlanet(offerIdx) {
      const s = get();
      if (!s.shop) return;
      const offer = s.shop.planets[offerIdx];
      if (!offer || offer.sold) return;
      const p = PLANET_BY_RANK[offer.id];
      const cost = priceFor(s, p.price, 'planet');
      if (s.money < cost) {
        s.showToast('金币不足');
        return;
      }
      sfx.clear();
      const nextLv = (s.handLevels[offer.id] ?? 1) + 1;
      set({
        money: s.money - cost,
        handLevels: { ...s.handLevels, [offer.id]: nextLv },
        shop: {
          ...s.shop,
          planets: s.shop.planets.map((o, i) => (i === offerIdx ? { ...o, sold: true } : o)),
        },
      });
      s.showToast(`${p.zhName} 升至 Lv.${nextLv}（+${p.addChips} 筹码 / +${p.addMult} 倍率）！`);
    },

    useConsumable(slotIdx) {
      const s = get();
      const id = s.consumables[slotIdx];
      if (!id) return;
      const def = CONSUMABLE_BY_ID[id];

      if (id === 'ora-monero') {
        const gain = Math.min(10, Math.max(2, s.money));
        sfx.coin();
        set({
          money: s.money + gain,
          consumables: s.consumables.filter((_, i) => i !== slotIdx),
        });
        s.showToast(`绿星赐福生效！获得 +$${gain}`);
        return;
      }

      const maxSel = def.maxSelect ?? 1;
      if (s.phase !== 'play' || s.selected.length < 1 || s.selected.length > maxSel) {
        s.showToast(
          maxSel > 1
            ? `请先在手牌中选中 1~${maxSel} 张词卡，再使用「${def.zh}」`
            : `请先在手牌中选中 1 张词卡，再使用「${def.zh}」`,
        );
        return;
      }

      const remaining = s.consumables.filter((_, i) => i !== slotIdx);
      if (id === 'forvisilo') {
        if (s.deck.length - s.selected.length < MIN_DECK_SIZE) {
          s.showToast(`牌库至少需保留 ${MIN_DECK_SIZE} 张底牌，不能再删啦`);
          return;
        }
        const rmSet = new Set(s.selected);
        const names = s.hand
          .filter((c) => rmSet.has(c.uid))
          .map((c) => getWord(c.wordId).eo)
          .join('、');
        sfx.discard();
        set({
          hand: s.hand.filter((c) => !rmSet.has(c.uid)),
          deck: s.deck.filter((c) => !rmSet.has(c.uid)),
          selected: [],
          consumables: remaining,
        });
        s.showToast(`瘦身剪刀生效！已永久移除「${names}」`);
        return;
      }

      const targetUid = s.selected[0];
      const targetCard = s.hand.find((c) => c.uid === targetUid);
      if (!targetCard) return;

      if (id === 'spegulo') {
        const clone: CardInstance = {
          uid: nextUid(),
          wordId: targetCard.wordId,
          edition: targetCard.edition,
          enhancement: targetCard.enhancement,
          ...(targetCard.seal ? { seal: targetCard.seal } : {}),
        };
        sfx.xmult();
        set({
          deck: [...s.deck, clone],
          drawPile: [...s.drawPile, clone],
          consumables: remaining,
        });
        s.showToast(`已将「${getWord(targetCard.wordId).eo}」镜像复制 1 张进入牌库！`);
        return;
      }

      if (id === 'vitro' || id === 'stalo' || id === 'oro') {
        const enh: CardEnhancement = id === 'vitro' ? 'glass' : id === 'stalo' ? 'steel' : 'gold';
        const patch = (list: CardInstance[]) => list.map((c) => (c.uid === targetUid ? { ...c, enhancement: enh } : c));
        sfx.xmult();
        set({
          hand: patch(s.hand),
          deck: patch(s.deck),
          consumables: remaining,
        });
        s.showToast(`「${getWord(targetCard.wordId).eo}」已强化为${def.zh.slice(0, 2)}卡！`);
        return;
      }

      const ed: CardEdition = id === 'folio' ? 'foil' : id === 'hologramo' ? 'holo' : 'polychrome';
      const patch = (list: CardInstance[]) => list.map((c) => (c.uid === targetUid ? { ...c, edition: ed } : c));
      sfx.xmult();
      set({
        hand: patch(s.hand),
        deck: patch(s.deck),
        consumables: remaining,
      });
      s.showToast(`「${getWord(targetCard.wordId).eo}」已升级为${def.zh.replace('卷轴', '')}！`);
    },

    buyPack(offerIdx) {
      const s = get();
      if (!s.shop || s.openPack) return;
      const offer = s.shop.packs[offerIdx];
      if (!offer || offer.sold) return;
      const def = BOOSTER_PACK_BY_ID[offer.id];
      const cost = priceFor(s, def.price, 'pack');
      if (s.money < cost) {
        s.showToast(`开启${def.zh}需要 $${cost}`);
        return;
      }
      sfx.packRip();
      const openPack =
        s.tutorialStep !== null && offer.id === 'rulajpako'
          ? buildTutorialMagicPack(s.deck)
          : generatePackContent({
              packId: offer.id,
              allVocab: getAllVocab(),
              enabledThemes: s.save.enabledThemes,
              deck: s.deck,
              ownedJokers: s.jokers,
              nextUid,
              rng: Math.random,
              vouchers: s.vouchers,
            });
      set({
        money: s.money - cost,
        packsBought: s.packsBought + 1,
        openPack,
        packSelectedUids: [],
        shop: {
          ...s.shop,
          packs: s.shop.packs.map((o, i) => (i === offerIdx ? { ...o, sold: true } : o)),
        },
      });
      checkAchievements({});
    },

    pickPackWord(uid) {
      const s = get();
      if (!s.openPack || s.openPack.packId !== 'vortpako') return;
      const chosen = s.openPack.cards.find((c) => c.uid === uid);
      if (!chosen) return;
      sfx.coin();
      set({
        deck: [...s.deck, chosen],
        openPack: null,
        packSelectedUids: [],
        tutorialStep: s.tutorialStep === 'shop_pack' ? 'shop_ready' : s.tutorialStep,
      });
      s.showToast(`已将「${getWord(chosen.wordId).eo}」加入牌库！`);
    },

    pickPackJoker(jokerId) {
      const s = get();
      if (!s.openPack || s.openPack.packId !== 'jokerpako') return;
      const maxJ = maxJokersFor(s);
      if (s.jokers.length >= maxJ) {
        s.showToast(`小丑槽已满（最多 ${maxJ} 张），可先跳过或在顶部出售空位`);
        return;
      }
      sfx.clear();
      let save = s.save;
      if (!save.seenJokers.includes(jokerId)) {
        save = { ...save, seenJokers: [...save.seenJokers, jokerId] };
        persist(save);
      }
      set({
        save,
        jokers: [...s.jokers, jokerId],
        openPack: null,
        packSelectedUids: [],
        tutorialStep: s.tutorialStep === 'shop_pack' ? 'shop_ready' : s.tutorialStep,
      });
      s.showToast(`盲盒出货！获得小丑「${JOKER_BY_ID[jokerId].zh}」`);
      checkAchievements({});
    },

    pickPackPlanet(rankId) {
      const s = get();
      if (!s.openPack || s.openPack.packId !== 'planedpako') return;
      sfx.clear();
      const p = PLANET_BY_RANK[rankId];
      const nextLv = (s.handLevels[rankId] ?? 1) + 1;
      set({
        handLevels: { ...s.handLevels, [rankId]: nextLv },
        openPack: null,
        packSelectedUids: [],
        tutorialStep: s.tutorialStep === 'shop_pack' ? 'shop_ready' : s.tutorialStep,
      });
      s.showToast(`${p.zhName} 升至 Lv.${nextLv}！`);
    },

    togglePackPreviewCard(uid) {
      const s = get();
      if (!s.openPack || (s.openPack.packId !== 'rulajpako' && s.openPack.packId !== 'spektrapako')) return;
      if (s.packSelectedUids.includes(uid)) {
        sfx.deselect();
        set({ packSelectedUids: s.packSelectedUids.filter((id) => id !== uid) });
        return;
      }
      if (s.openPack.packId === 'spektrapako') {
        sfx.select();
        set({ packSelectedUids: [uid] });
        return;
      }
      if (s.packSelectedUids.length >= 2) {
        s.showToast('修牌包每次最多选中 2 张词卡（剪刀支持 2 张，其余卷轴选 1 张）');
        return;
      }
      sfx.select();
      set({ packSelectedUids: [...s.packSelectedUids, uid] });
    },

    usePackConsumable(consumableId) {
      const s = get();
      if (!s.openPack || s.openPack.packId !== 'rulajpako') return;
      const def = CONSUMABLE_BY_ID[consumableId];
      const finishTut = s.tutorialStep === 'shop_pack' ? 'shop_ready' : s.tutorialStep;

      if (consumableId === 'ora-monero') {
        const gain = Math.min(10, Math.max(2, s.money));
        sfx.coin();
        set({ money: s.money + gain, openPack: null, packSelectedUids: [], tutorialStep: finishTut });
        s.showToast(`绿星赐福生效！获得 +$${gain}`);
        return;
      }

      const maxSel = def.maxSelect ?? 1;
      if (s.packSelectedUids.length < 1 || s.packSelectedUids.length > maxSel) {
        s.showToast(
          maxSel > 1
            ? `请先在下方预览手牌中选中 1~${maxSel} 张牌，再点「${def.zh}」`
            : `请先在下方预览手牌中选中 1 张牌，再点「${def.zh}」`,
        );
        return;
      }

      if (consumableId === 'forvisilo') {
        if (s.deck.length - s.packSelectedUids.length < MIN_DECK_SIZE) {
          s.showToast(`牌库至少需保留 ${MIN_DECK_SIZE} 张底牌，不能再删啦`);
          return;
        }
        const rmSet = new Set(s.packSelectedUids);
        const names = s.deck
          .filter((c) => rmSet.has(c.uid))
          .map((c) => getWord(c.wordId).eo)
          .join('、');
        sfx.discard();
        set({
          deck: s.deck.filter((c) => !rmSet.has(c.uid)),
          openPack: null,
          packSelectedUids: [],
          tutorialStep: finishTut,
        });
        s.showToast(`瘦身成功！已从牌库永久移除「${names}」`);
        return;
      }

      const targetUid = s.packSelectedUids[0];
      const targetCard = s.deck.find((c) => c.uid === targetUid);
      if (!targetCard) return;

      if (consumableId === 'spegulo') {
        const clone: CardInstance = {
          uid: nextUid(),
          wordId: targetCard.wordId,
          edition: targetCard.edition,
          enhancement: targetCard.enhancement,
          ...(targetCard.seal ? { seal: targetCard.seal } : {}),
        };
        sfx.xmult();
        set({
          deck: [...s.deck, clone],
          openPack: null,
          packSelectedUids: [],
          tutorialStep: finishTut,
        });
        s.showToast(`已将「${getWord(targetCard.wordId).eo}」镜像复制 1 张进入牌库！`);
        return;
      }

      if (consumableId === 'vitro' || consumableId === 'stalo' || consumableId === 'oro') {
        const enh: CardEnhancement = consumableId === 'vitro' ? 'glass' : consumableId === 'stalo' ? 'steel' : 'gold';
        sfx.xmult();
        set({
          deck: s.deck.map((c) => (c.uid === targetUid ? { ...c, enhancement: enh } : c)),
          openPack: null,
          packSelectedUids: [],
          tutorialStep: finishTut,
        });
        s.showToast(`「${getWord(targetCard.wordId).eo}」已强化为${def.zh.slice(0, 2)}卡！`);
        return;
      }

      const ed: CardEdition = consumableId === 'folio' ? 'foil' : consumableId === 'hologramo' ? 'holo' : 'polychrome';
      sfx.xmult();
      set({
        deck: s.deck.map((c) => (c.uid === targetUid ? { ...c, edition: ed } : c)),
        openPack: null,
        packSelectedUids: [],
        tutorialStep: finishTut,
      });
      s.showToast(`「${getWord(targetCard.wordId).eo}」已升级为${def.zh.replace('卷轴', '')}！`);
    },

    usePackSpectral(spectralId) {
      const s = get();
      if (!s.openPack || s.openPack.packId !== 'spektrapako') return;
      const def = SPECTRAL_BY_ID[spectralId];
      if (!def) return;

      if (spectralId === 'ektoplasmo') {
        const maxJ = maxJokersFor(s);
        if (maxJ === 0) {
          s.showToast('当前挑战锁定 0 小丑槽，无法使用灵质负片');
          return;
        }
        const candidates = s.jokers.filter((j) => !s.negativeJokers.includes(j));
        if (candidates.length === 0) {
          s.showToast('需要至少 1 张非负片小丑才能触发灵质负片');
          return;
        }
        const curHandSize = getHandSize(s.deckId, s.vouchers, s.challengeId, s.handSizeDeltaFromSpectrals);
        if (curHandSize <= 4) {
          s.showToast('手牌上限已达最低值（4 张），无法承受灵质负片代价');
          return;
        }
        const chosen = candidates[Math.floor(Math.random() * candidates.length)];
        sfx.xmult();
        set({
          negativeJokers: [...s.negativeJokers, chosen],
          handSizeDeltaFromSpectrals: s.handSizeDeltaFromSpectrals - 1,
          openPack: null,
          packSelectedUids: [],
        });
        s.showToast(`灵质负片生效！「${JOKER_BY_ID[chosen].zh}」转为负片（小丑槽 +1），手牌上限 -1`);
        return;
      }

      if (spectralId === 'hekso') {
        if (s.jokers.length < 1) {
          s.showToast('至少需要拥有 1 张小丑才能使用虹彩献祭');
          return;
        }
        const nonPoly = s.jokers.filter((j) => !s.polychromeJokers.includes(j));
        const pool = nonPoly.length > 0 ? nonPoly : s.jokers;
        const chosen = pool[Math.floor(Math.random() * pool.length)];
        const destroyedCount = s.jokers.length - 1;
        sfx.xmult();
        set({
          jokers: [chosen],
          polychromeJokers: [chosen],
          negativeJokers: s.negativeJokers.includes(chosen) ? [chosen] : [],
          openPack: null,
          packSelectedUids: [],
        });
        s.showToast(
          destroyedCount > 0
            ? `虹彩献祭生效！「${JOKER_BY_ID[chosen].zh}」附魔为多彩（×1.5），摧毁其余 ${destroyedCount} 张小丑！`
            : `虹彩献祭生效！「${JOKER_BY_ID[chosen].zh}」附魔为多彩（×1.5）！`,
        );
        return;
      }

      if (
        spectralId === 'dejavuo' ||
        spectralId === 'tranco' ||
        spectralId === 'talismano' ||
        spectralId === 'mediumo'
      ) {
        if (s.packSelectedUids.length !== 1) {
          s.showToast(`请先在下方预览词卡中选中 1 张牌，再使用「${def.zh}」`);
          return;
        }
        const targetUid = s.packSelectedUids[0];
        const targetCard = s.deck.find((c) => c.uid === targetUid);
        if (!targetCard) return;
        const sealMap: Record<'dejavuo' | 'tranco' | 'talismano' | 'mediumo', ActiveCardSeal> = {
          dejavuo: 'red',
          tranco: 'blue',
          talismano: 'gold',
          mediumo: 'purple',
        };
        const seal = sealMap[spectralId];
        const patch = (list: CardInstance[]) => list.map((c) => (c.uid === targetUid ? { ...c, seal } : c));
        sfx.xmult();
        set({
          deck: patch(s.deck),
          hand: patch(s.hand),
          openPack: null,
          packSelectedUids: [],
        });
        s.showToast(`「${getWord(targetCard.wordId).eo}」已盖上【${SEAL_BY_ID[seal].zh}】！`);
        return;
      }

      if (spectralId === 'fantomo') {
        const preview = s.openPack.previewHand;
        const destroyed =
          preview.length > 0 && s.deck.length > MIN_DECK_SIZE
            ? preview[Math.floor(Math.random() * preview.length)]
            : null;
        const survivingUids = new Set(
          preview.filter((c) => !destroyed || c.uid !== destroyed.uid).map((c) => c.uid),
        );
        const transform = (list: CardInstance[]) =>
          list
            .filter((c) => !destroyed || c.uid !== destroyed.uid)
            .map((c) => (survivingUids.has(c.uid) ? { ...c, enhancement: 'glass' as CardEnhancement } : c));
        sfx.xmult();
        set({
          deck: transform(s.deck),
          hand: transform(s.hand),
          money: s.money + 6,
          openPack: null,
          packSelectedUids: [],
        });
        s.showToast(
          destroyed
            ? `幽灵玻璃化：销毁「${getWord(destroyed.wordId).eo}」，其余 ${survivingUids.size} 张化为玻璃卡并 +$6！`
            : `幽灵玻璃化：${survivingUids.size} 张词卡化为玻璃卡并 +$6！`,
        );
        checkAchievements({});
        return;
      }

      if (spectralId === 'nigra-truo') {
        const nextHandLevels: Record<HandRankId, number> = { ...s.handLevels };
        for (const r of RANK_ORDER) {
          nextHandLevels[r] = (nextHandLevels[r] ?? 1) + 1;
        }
        sfx.clear();
        set({
          handLevels: nextHandLevels,
          openPack: null,
          packSelectedUids: [],
        });
        s.showToast('黑洞奇点坍缩！全部 10 种牌型永久 +1 级！');
      }
    },

    skipOpenPack() {
      const s = get();
      if (!s.openPack) return;
      sfx.click();
      set({
        openPack: null,
        packSelectedUids: [],
        tutorialStep: s.tutorialStep === 'shop_pack' ? 'shop_ready' : s.tutorialStep,
      });
    },

    buyVoucher() {
      const s = get();
      if (!s.shop || s.openPack || s.tutorialStep !== null) return;
      const offer = s.shop.voucher;
      if (!offer || offer.sold || s.vouchers.includes(offer.id)) return;
      const def = VOUCHER_BY_ID[offer.id];
      const cost = getEffectiveShopPrice(def.price, s.shop.halfPrice, s.vouchers, s.stakeId, 'voucher', s.deckId);
      if (s.money < cost) {
        s.showToast(`购买优惠券「${def.zh}」需要 $${cost}`);
        return;
      }
      sfx.clear();
      let save = s.save;
      if (!save.seenVouchers.includes(offer.id)) {
        save = { ...save, seenVouchers: [...save.seenVouchers, offer.id] };
        persist(save);
      }
      set({
        save,
        money: s.money - cost,
        vouchers: [...s.vouchers, offer.id],
        anteVoucherBought: true,
        shop: {
          ...s.shop,
          voucher: { ...offer, sold: true },
          rerollCost:
            offer.id === 'senpaga-refreso' ? Math.max(1, s.shop.rerollCost - 2) : s.shop.rerollCost,
        },
      });
      s.showToast(`永久优惠券「${def.zh}」已生效：${def.desc}`);
      checkAchievements({});
    },

    rerollShop() {
      const s = get();
      if (!s.shop || s.openPack) return;
      if (s.money < s.shop.rerollCost) {
        s.showToast('金币不足');
        return;
      }
      sfx.deal();
      const fresh = buildShop(s.jokers, s.shop.halfPrice, shopCtxOf(s));
      set({
        money: s.money - s.shop.rerollCost,
        shop: { ...fresh, rerollCost: s.shop.rerollCost + 1 },
      });
    },

    nextBlind() {
      sfx.click();
      const s = get();
      if (s.openPack) return;
      if (s.tutorialStep !== null) {
        const nextIdx = Math.min(2, s.blindIndex + 1);
        set({
          blindIndex: nextIdx,
          blind: getTutorialBlind(nextIdx),
          shop: null,
          tutorialStep: nextIdx === 1 ? 'blind_skip' : 'boss_finale',
          phase: 'blind_select',
        });
        return;
      }
      let ante = s.ante;
      let blindIndex = s.blindIndex + 1;
      let skipTags = s.skipTags;
      let skippedIndices = s.skippedIndices;
      let bossWeakened = s.bossWeakened;
      let anteVoucher = s.anteVoucher;
      let anteVoucherBought = s.anteVoucherBought;
      if (blindIndex > 2) {
        ante += 1;
        blindIndex = 0;
        skipTags = rollSkipTags();
        skippedIndices = [];
        bossWeakened = false;
        anteVoucher = rollShopVoucher(s.vouchers, Math.random);
        anteVoucherBought = false;
      }
      set({
        ante,
        blindIndex,
        anteVoucher,
        anteVoucherBought,
        blind: blindForRun(ante, blindIndex, s.stakeId, s.runBossOrder, s.challengeId),
        skipTags,
        skippedIndices,
        bossWeakened,
        shop: null,
        phase: 'blind_select',
      });
    },
  };
});

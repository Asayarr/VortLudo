import type {
  AchievementId,
  ChallengeId,
  FontMode,
  JokerId,
  Lang,
  SaveData,
  StakeId,
  StarterDeckId,
  Theme,
  VoucherId,
  WordEntry,
  ZamenhofSkinId,
} from '@/types/game';
import { JOKER_BY_ID } from '@/data/jokers';
import { ALL_THEMES } from '@/data/vocab';
import { DEFAULT_DECK_ID, isValidDeckId } from '@/data/decks';
import { DEFAULT_STAKE_ID, isValidStakeId } from '@/data/stakes';
import { isValidVoucherId } from '@/data/vouchers';
import { isValidAchievementId } from '@/data/achievements';
import { DEFAULT_ZAMENHOF_SKIN, isValidZamenhofSkinId } from '@/data/zamenhofSkins';
import { isValidChallengeId } from '@/data/challenges';
import { isValidCorrelativeId } from './correlatives';

export function defaultSave(): SaveData {
  return {
    version: 1,
    srs: {},
    settings: {
      crt: true,
      lowPower: false,
      volume: 0.9,
      muted: false,
      bgmVolume: 0.75,
      bgmMuted: false,
      lang: 'zh',
      autoSpeak: true,
      speechSpeed: 102,
      scoreSpeed: 1,
      fontMode: 'pixel',
    },
    stats: { runs: 0, bestAnte: 0, bestHand: 0, answered: 0, correct: 0 },
    seenJokers: [],
    customWords: [],
    enabledThemes: [...ALL_THEMES],
    tutorialCompleted: false,
    correlativeMastery: [],
    selectedDeck: DEFAULT_DECK_ID,
    selectedStake: DEFAULT_STAKE_ID,
    deckClears: {},
    seenVouchers: [],
    achievements: [],
    zamenhofSkin: DEFAULT_ZAMENHOF_SKIN,
    challengeClears: [],
  };
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const num = (v: unknown, d: number) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
const bool = (v: unknown, d: boolean) => (typeof v === 'boolean' ? v : d);

export function parseSave(raw: string | null | undefined): SaveData {
  const def = defaultSave();
  if (!raw) return def;
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return def;
  }
  if (!isObj(data)) return def;

  const s = isObj(data.settings) ? data.settings : {};
  const st = isObj(data.stats) ? data.stats : {};
  const srs: SaveData['srs'] = {};
  if (isObj(data.srs)) {
    for (const [id, r] of Object.entries(data.srs)) {
      if (!isObj(r)) continue;
      srs[id] = {
        wordId: id,
        ease: num(r.ease, 2.5),
        intervalDays: num(r.intervalDays, 0),
        reps: num(r.reps, 0),
        lapses: num(r.lapses, 0),
        due: num(r.due, 0),
        seen: num(r.seen, 0),
        correct: num(r.correct, 0),
      };
    }
  }
  const seenJokers = Array.isArray(data.seenJokers)
    ? (data.seenJokers.filter((j) => typeof j === 'string' && j in JOKER_BY_ID) as JokerId[])
    : [];

  const validThemes = new Set<string>(ALL_THEMES);
  const parsedThemes = Array.isArray(data.enabledThemes)
    ? (data.enabledThemes.filter((t) => typeof t === 'string' && validThemes.has(t)) as Theme[])
    : [];
  const enabledThemes = parsedThemes.length > 0 ? parsedThemes : [...ALL_THEMES];

  const customWords = Array.isArray(data.customWords)
    ? (data.customWords.filter(
        (w) => isObj(w) && typeof w.id === 'string' && typeof w.eo === 'string' && typeof w.zh === 'string' && Array.isArray(w.parts),
      ) as WordEntry[])
    : [];

  const correlativeMastery = Array.isArray(data.correlativeMastery)
    ? [...new Set(data.correlativeMastery.filter((id): id is string => typeof id === 'string' && isValidCorrelativeId(id)))]
    : [];

  const deckClears: SaveData['deckClears'] = {};
  if (isObj(data.deckClears)) {
    for (const [deckId, list] of Object.entries(data.deckClears)) {
      if (!isValidDeckId(deckId) || !Array.isArray(list)) continue;
      const stakes = [...new Set(list.filter(isValidStakeId))] as StakeId[];
      if (stakes.length > 0) deckClears[deckId as StarterDeckId] = stakes;
    }
  }
  const seenVouchers = Array.isArray(data.seenVouchers)
    ? ([...new Set(data.seenVouchers.filter(isValidVoucherId))] as VoucherId[])
    : [];

  const achievements = Array.isArray(data.achievements)
    ? ([...new Set(data.achievements.filter(isValidAchievementId))] as AchievementId[])
    : [];

  const zamenhofSkin: ZamenhofSkinId = isValidZamenhofSkinId(data.zamenhofSkin)
    ? data.zamenhofSkin
    : def.zamenhofSkin;

  const challengeClears = Array.isArray(data.challengeClears)
    ? ([...new Set(data.challengeClears.filter(isValidChallengeId))] as ChallengeId[])
    : [];

  const lang: Lang = s.lang === 'en' || s.lang === 'eo' ? s.lang : 'zh';
  const fontMode: FontMode =
    s.fontMode === 'pixel' || s.fontMode === 'hybrid' || s.fontMode === 'clean' ? s.fontMode : 'pixel';

  return {
    version: 1,
    srs,
    settings: {
      crt: bool(s.crt, def.settings.crt),
      lowPower: bool(s.lowPower, def.settings.lowPower),
      volume: Math.min(1, Math.max(0, num(s.volume, def.settings.volume))),
      muted: bool(s.muted, def.settings.muted),
      bgmVolume: Math.min(1, Math.max(0, num(s.bgmVolume, def.settings.bgmVolume))),
      bgmMuted: bool(s.bgmMuted, def.settings.bgmMuted),
      lang,
      autoSpeak: bool(s.autoSpeak, def.settings.autoSpeak),
      speechSpeed: Math.min(160, Math.max(70, Math.round(num(s.speechSpeed, def.settings.speechSpeed)))),
      scoreSpeed: s.scoreSpeed === 2 ? 2 : 1,
      fontMode,
    },
    stats: {
      runs: num(st.runs, 0),
      bestAnte: num(st.bestAnte, 0),
      bestHand: num(st.bestHand, 0),
      answered: num(st.answered, 0),
      correct: num(st.correct, 0),
    },
    seenJokers,
    customWords,
    enabledThemes,
    tutorialCompleted: bool(data.tutorialCompleted, false),
    correlativeMastery,
    selectedDeck: isValidDeckId(data.selectedDeck) ? data.selectedDeck : def.selectedDeck,
    selectedStake: isValidStakeId(data.selectedStake) ? data.selectedStake : def.selectedStake,
    deckClears,
    seenVouchers,
    achievements,
    zamenhofSkin,
    challengeClears,
  };
}

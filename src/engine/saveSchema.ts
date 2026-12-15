import type { JokerId, SaveData } from '@/types/game';
import { JOKER_BY_ID } from '@/data/jokers';

export function defaultSave(): SaveData {
  return {
    version: 1,
    srs: {},
    settings: { crt: true, lowPower: false, volume: 0.6, muted: false },
    stats: { runs: 0, bestAnte: 0, bestHand: 0, answered: 0, correct: 0 },
    seenJokers: [],
  };
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const num = (v: unknown, d: number) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
const bool = (v: unknown, d: boolean) => (typeof v === 'boolean' ? v : d);

/** 解析存档；损坏或缺字段时安全回退到默认值，绝不抛错 */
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

  return {
    version: 1,
    srs,
    settings: {
      crt: bool(s.crt, def.settings.crt),
      lowPower: bool(s.lowPower, def.settings.lowPower),
      volume: Math.min(1, Math.max(0, num(s.volume, def.settings.volume))),
      muted: bool(s.muted, def.settings.muted),
    },
    stats: {
      runs: num(st.runs, 0),
      bestAnte: num(st.bestAnte, 0),
      bestHand: num(st.bestHand, 0),
      answered: num(st.answered, 0),
      correct: num(st.correct, 0),
    },
    seenJokers,
  };
}

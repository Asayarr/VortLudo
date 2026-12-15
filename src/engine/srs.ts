import type { SrsRecord } from '@/types/game';

const DAY = 24 * 60 * 60 * 1000;

export function emptySrs(wordId: string): SrsRecord {
  return { wordId, ease: 2.5, intervalDays: 0, reps: 0, lapses: 0, due: 0, seen: 0, correct: 0 };
}

/** 轻量 SM-2：答对拉长间隔，答错清零并记一次遗忘 */
export function updateSrs(prev: SrsRecord | undefined, wordId: string, correct: boolean, now: number): SrsRecord {
  const r = prev ? { ...prev } : emptySrs(wordId);
  r.seen += 1;
  if (correct) {
    r.correct += 1;
    r.reps += 1;
    r.intervalDays = r.reps === 1 ? 1 : r.reps === 2 ? 3 : Math.round(r.intervalDays * r.ease);
    r.ease = Math.min(3, r.ease + 0.05);
  } else {
    r.reps = 0;
    r.lapses += 1;
    r.intervalDays = 0;
    r.ease = Math.max(1.3, r.ease - 0.2);
  }
  r.due = now + r.intervalDays * DAY;
  return r;
}

/** 抽牌权重：答错过的、到期的词更容易被摸到。权重至少为 1。 */
export function drawWeight(rec: SrsRecord | undefined, now: number): number {
  if (!rec || rec.seen === 0) return 1.5;
  let wgt = 1 + Math.min(rec.lapses, 4) * 1.5;
  if (rec.due <= now) wgt += 1;
  return wgt;
}

export type MasteryLevel = 'nova' | 'lernata' | 'konata';

export function masteryOf(rec: SrsRecord | undefined): MasteryLevel {
  if (!rec || rec.seen === 0) return 'nova';
  if (rec.reps >= 2 && rec.correct / rec.seen >= 0.7) return 'konata';
  return 'lernata';
}

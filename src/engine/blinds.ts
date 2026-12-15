import type { BlindDef, BossId } from '@/types/game';

export const MAX_ANTE = 3;
export const HANDS_PER_BLIND = 4;
export const DISCARDS_PER_BLIND = 3;
export const HAND_SIZE = 7;
export const START_MONEY = 4;

const ANTE_BASE = [250, 650, 1500];

export const BOSSES: Record<BossId, { name: string; zh: string; desc: string }> = {
  muta: { name: 'La Muta', zh: '沉默者', desc: '所有题目都变成「看中文选世界语」' },
  rapida: { name: 'La Rapida', zh: '疾风者', desc: '每道题限时 6 秒，超时算答错' },
  avara: { name: 'La Avara', zh: '吝啬鬼', desc: '出牌次数 -1，弃牌次数 -1' },
};

const BOSS_ORDER: BossId[] = ['rapida', 'avara', 'muta'];

/** 第 ante 关（1 起）第 index 个盲注（0 小 / 1 大 / 2 Boss） */
export function getBlind(ante: number, index: number): BlindDef {
  const base = ANTE_BASE[Math.min(ante, ANTE_BASE.length) - 1];
  if (index === 0) return { kind: 'small', name: 'Malgranda Blindo', zh: '小盲注', target: base, reward: 3 };
  if (index === 1) return { kind: 'big', name: 'Granda Blindo', zh: '大盲注', target: Math.round(base * 1.5), reward: 4 };
  const boss = BOSS_ORDER[(ante - 1) % BOSS_ORDER.length];
  return { kind: 'boss', name: BOSSES[boss].name, zh: BOSSES[boss].zh, target: base * 2, reward: 5, boss };
}

/** 利息：每持有 $5 得 $1，最多 $5 */
export function interestFor(money: number): number {
  return Math.min(5, Math.floor(Math.max(0, money) / 5));
}

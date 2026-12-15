import type { BlindDef, BossId } from '@/types/game';

export const MAX_ANTE = 8;
export const HANDS_PER_BLIND = 4;
export const DISCARDS_PER_BLIND = 3;
export const HAND_SIZE = 7;
export const START_MONEY = 4;

// Ante 1-8 克制滚雪球目标分曲线；进入无尽模式（Ante > 8）按指数攀升
const ANTE_BASE = [300, 700, 1500, 3000, 5500, 9500, 15000, 24000];

export const BOSSES: Record<BossId, { name: string; zh: string; desc: string }> = {
  rapida: { name: 'La Rapida', zh: '疾风者', desc: '每道题限时 6 秒，超时算答错' },
  avara: { name: 'La Avara', zh: '吝啬鬼', desc: '出牌次数 -1，弃牌次数 -1' },
  muta: { name: 'La Muta', zh: '沉默者', desc: '所有题目都变成「看中文选世界语」' },
  nebulo: { name: 'La Nebulo', zh: '迷雾行者', desc: '答题时隐藏像素图标提示' },
  muro: { name: 'Granda Muro', zh: '叹息高墙', desc: '目标分数提高 1.5 倍！' },
  kateno: { name: 'La Kateno', zh: '枷锁', desc: '每次出牌必须至少选择 3 张词卡' },
};

const BOSS_ORDER: BossId[] = ['rapida', 'avara', 'muta', 'nebulo', 'kateno', 'muro'];

function baseForAnte(ante: number): number {
  if (ante <= ANTE_BASE.length) return ANTE_BASE[ante - 1];
  const extra = ante - ANTE_BASE.length;
  return Math.round(ANTE_BASE[ANTE_BASE.length - 1] * Math.pow(1.85, extra));
}

/** 第 ante 关（1 起，支持 >8 无尽模式）第 index 个盲注（0 小 / 1 大 / 2 Boss） */
export function getBlind(ante: number, index: number): BlindDef {
  const base = baseForAnte(ante);
  if (index === 0) return { kind: 'small', name: 'Malgranda Blindo', zh: '小盲注', target: base, reward: 3 };
  if (index === 1) return { kind: 'big', name: 'Granda Blindo', zh: '大盲注', target: Math.round(base * 1.5), reward: 4 };
  const boss = BOSS_ORDER[(ante - 1) % BOSS_ORDER.length];
  const bossMult = boss === 'muro' ? 3 : 2;
  return { kind: 'boss', name: BOSSES[boss].name, zh: BOSSES[boss].zh, target: base * bossMult, reward: 5, boss };
}

/** 利息：每持有 $5 得 $1，最多 $5 */
export function interestFor(money: number): number {
  return Math.min(5, Math.floor(Math.max(0, money) / 5));
}

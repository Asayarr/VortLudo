import type { BlindDef, BossId, Lang, StakeId } from '@/types/game';
import { hasStakeAtLeast, stakeTargetMultiplier } from '@/data/stakes';

export const MAX_ANTE = 8;
export const HANDS_PER_BLIND = 4;
export const DISCARDS_PER_BLIND = 3;
export const HAND_SIZE = 7;
export const START_MONEY = 4;

// Ante 1-8 克制滚雪球目标分曲线；Ante 9-14 迈向科学计数法，Ante 15+ 每次 ×6 飙升
const ANTE_BASE = [300, 700, 1500, 3000, 5500, 9500, 15000, 24000];
const ENDLESS_BASE = [55000, 150000, 480000, 1800000, 8000000, 42000000];

export const BOSSES: Record<BossId, { name: string; zh: string; desc: string }> = {
  silento: { name: 'La Silento', zh: '无声考官', desc: '关闭朗读与例句提示，且每次出牌最多选 3 张词卡' },
  imposto: { name: 'La Imposto', zh: '贪婪税吏', desc: '每次出牌扣除 $2，且本盲注过关不发金币利息' },
  rigida: { name: 'La Rigida', zh: '僵化巨像', desc: '禁止弃牌（弃牌次数归零），只能用手牌硬刚！' },
  spektro: { name: 'La Spektro', zh: '构词幽灵', desc: '带词缀词卡强制考构词拼装，且目标分提高 1.25 倍' },
  rapida: { name: 'La Rapida', zh: '疾风者', desc: '每道题限时 6 秒，超时算答错' },
  avara: { name: 'La Avara', zh: '吝啬鬼', desc: '出牌次数 -1，弃牌次数 -1' },
  muta: { name: 'La Muta', zh: '沉默者', desc: '所有题目都变成「看中文选世界语」' },
  nebulo: { name: 'La Nebulo', zh: '迷雾行者', desc: '答题时隐藏像素图标提示' },
  muro: { name: 'Granda Muro', zh: '叹息高墙', desc: '目标分数提高 1.5 倍！' },
  kateno: { name: 'La Kateno', zh: '枷锁', desc: '每次出牌必须至少选择 3 张词卡' },
};

export const BOSS_ORDER: BossId[] = [
  'rapida', 'avara', 'muta', 'nebulo', 'kateno', 'muro', 'silento', 'imposto', 'rigida', 'spektro',
];

/** 随机排布 10 位 Boss（Fisher-Yates） */
export function rollBossOrder(rng: () => number = Math.random): BossId[] {
  const a = [...BOSS_ORDER];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function baseForAnte(ante: number): number {
  if (ante <= ANTE_BASE.length) return ANTE_BASE[Math.max(0, ante - 1)];
  const endlessIdx = ante - ANTE_BASE.length - 1;
  if (endlessIdx < ENDLESS_BASE.length) return ENDLESS_BASE[endlessIdx];
  return Math.round(42000000 * Math.pow(6, ante - 14));
}

/** 无尽模式阶梯称号（Ante 9-10 / 11-12 / 13+，三语无彩色 Emoji） */
export function endlessTierName(ante: number, lang: Lang): string {
  if (ante >= 13) {
    return lang === 'en' ? 'Supernova Abyss' : lang === 'eo' ? 'Supernova Abismo' : '超新星深渊';
  }
  if (ante >= 11) {
    return lang === 'en' ? 'Astral Singularity' : lang === 'eo' ? 'Astrosingulareco' : '星穹奇点';
  }
  if (ante >= 9) {
    return lang === 'en' ? 'Endless Orbit' : lang === 'eo' ? 'Senfina Orbito' : '无尽轨道';
  }
  return '';
}

/** 第 ante 关（1 起，支持 >8 无尽模式）第 index 个盲注（0 小 / 1 大 / 2 Boss） */
export function getBlind(
  ante: number,
  index: number,
  stake: StakeId = 'blanka',
  bossOrder?: BossId[],
): BlindDef {
  const base = Math.round(baseForAnte(ante) * stakeTargetMultiplier(stake, ante));
  if (index === 0) {
    return {
      kind: 'small', name: 'Malgranda Blindo', zh: '小盲注', target: base,
      reward: hasStakeAtLeast(stake, 'ruga') ? 0 : 3,
    };
  }
  if (index === 1) return { kind: 'big', name: 'Granda Blindo', zh: '大盲注', target: Math.round(base * 1.5), reward: 4 };
  const list = bossOrder && bossOrder.length > 0 ? bossOrder : BOSS_ORDER;
  const boss = list[(ante - 1) % list.length];
  const bossMult = boss === 'muro' ? 3 : boss === 'spektro' ? 2.5 : 2;
  return { kind: 'boss', name: BOSSES[boss].name, zh: BOSSES[boss].zh, target: Math.round(base * bossMult), reward: 5, boss };
}

/** 利息：每持有 $5 得 $1，最多 $5 */
export function interestFor(money: number, cap = 5): number {
  return Math.min(cap, Math.floor(Math.max(0, money) / 5));
}

import type { StakeDef, StakeId } from '@/types/game';

export const STAKES: StakeDef[] = [
  {
    id: 'blanka', tier: 1, glyph: 'I', eo: 'Blanka Ĵetono', zh: '白筹码',
    desc: '标准难度。', cumulativeDesc: '标准难度。',
    color: '#e8eef5', ringColor: '#94a3b8',
  },
  {
    id: 'ruga', tier: 2, glyph: 'II', eo: 'Ruĝa Ĵetono', zh: '红筹码',
    desc: '小盲注过关不再发放基础赏金（仍有利息与出牌奖励）。',
    cumulativeDesc: '小盲注过关不再发放基础赏金。',
    color: '#e84848', ringColor: '#ff9c9a',
  },
  {
    id: 'verda', tier: 3, glyph: 'III', eo: 'Verda Ĵetono', zh: '绿筹码',
    desc: 'Ante 2+ 目标分 ×1.20，Ante 5+ ×1.30。',
    cumulativeDesc: '继承红筹码；Ante 2+ 目标分 ×1.20，Ante 5+ ×1.30。',
    color: '#38c26d', ringColor: '#8ef0b2',
  },
  {
    id: 'nigra', tier: 4, glyph: 'IV', eo: 'Nigra Ĵetono', zh: '黑筹码',
    desc: '每回合弃牌次数 -1（最低 1），商店刷新起步费 +$1。',
    cumulativeDesc: '继承绿筹码；每回合弃牌次数 -1（最低 1），商店刷新起步费 +$1。',
    color: '#3b4a5e', ringColor: '#9db2cc',
  },
  {
    id: 'ora', tier: 5, glyph: 'V', eo: 'Ora Ĵetono', zh: '金筹码',
    desc: '小丑与补充包价格 +$1，Ante 6+ 目标分 ×1.45。',
    cumulativeDesc: '继承黑筹码；小丑与补充包价格 +$1，Ante 6+ 目标分 ×1.45。',
    color: '#f5b935', ringColor: '#ffe596',
  },
];

export const STAKE_BY_ID: Record<StakeId, StakeDef> = Object.fromEntries(
  STAKES.map((s) => [s.id, s]),
) as Record<StakeId, StakeDef>;

export const STAKE_ORDER: StakeId[] = ['blanka', 'ruga', 'verda', 'nigra', 'ora'];

export const DEFAULT_STAKE_ID: StakeId = 'blanka';

export function isValidStakeId(v: unknown): v is StakeId {
  return typeof v === 'string' && Object.prototype.hasOwnProperty.call(STAKE_BY_ID, v);
}

export function stakeTier(id: StakeId): number {
  return STAKE_BY_ID[id].tier;
}

export function hasStakeAtLeast(current: StakeId, minStake: StakeId): boolean {
  return stakeTier(current) >= stakeTier(minStake);
}

export function stakeTargetMultiplier(stake: StakeId, ante: number): number {
  if (stake === 'blanka' || stake === 'ruga') return 1;
  if (stake === 'ora') return ante >= 6 ? 1.45 : ante >= 5 ? 1.3 : ante >= 2 ? 1.2 : 1;
  return ante >= 5 ? 1.3 : ante >= 2 ? 1.2 : 1;
}

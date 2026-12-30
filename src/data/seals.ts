import type { CardSeal, Lang } from '@/types/game';

export type ActiveCardSeal = Exclude<CardSeal, 'none'>;

export interface SealDef {
  id: ActiveCardSeal;
  glyph: string;
  eo: string;
  zh: string;
  en: string;
  shortZh: string;
  shortEn: string;
  shortEo: string;
  descZh: string;
  descEn: string;
  descEo: string;
  color: string;
  border: string;
  glow: string;
}

export const SEALS: SealDef[] = [
  {
    id: 'red',
    glyph: '◆',
    eo: 'Ruĝa Sigelo',
    zh: '红蜡封',
    en: 'Red Seal',
    shortZh: '红封',
    shortEn: 'Red',
    shortEo: 'Ruĝa',
    descZh: '该词卡计分或手牌钢铁触发时，额外重触发 1 次',
    descEn: 'Retriggers this card 1 extra time when scored or held (Steel)',
    descEo: 'Reaktivigas ĉi tiun karton 1 plian fojon ĉe poentado aŭ ŝtalo',
    color: '#ff4b5c',
    border: '#ff9aa4',
    glow: 'rgba(255, 75, 92, 0.55)',
  },
  {
    id: 'blue',
    glyph: '●',
    eo: 'Blua Sigelo',
    zh: '蓝蜡封',
    en: 'Blue Seal',
    shortZh: '蓝封',
    shortEn: 'Blue',
    shortEo: 'Blua',
    descZh: '过关时留在手牌中，自动将最后打出的牌型升 1 级',
    descEn: 'If held in hand on blind clear, upgrades your final played hand rank by +1 Lv',
    descEo: 'Se tenata en mano ĉe venko, altigas la lastan man-tipon je +1 nivelo',
    color: '#3aa6ff',
    border: '#9bd4ff',
    glow: 'rgba(58, 166, 255, 0.55)',
  },
  {
    id: 'gold',
    glyph: '★',
    eo: 'Ora Sigelo',
    zh: '金蜡封',
    en: 'Gold Seal',
    shortZh: '金封',
    shortEn: 'Gold',
    shortEo: 'Ora',
    descZh: '该词卡答对计分时，每次触发立刻额外获得 +$3',
    descEn: 'Earn +$3 each time this card triggers while scoring',
    descEo: 'Gajnu +$3 ĉiufoje kiam ĉi tiu karto poentas',
    color: '#f5b935',
    border: '#ffe596',
    glow: 'rgba(245, 185, 53, 0.55)',
  },
  {
    id: 'purple',
    glyph: '◈',
    eo: 'Purpura Sigelo',
    zh: '紫蜡封',
    en: 'Purple Seal',
    shortZh: '紫封',
    shortEn: 'Purple',
    shortEo: 'Purpura',
    descZh: '主动弃掉该词卡时，免费随机生成 1 张卷轴（需空余卷轴槽）',
    descEn: 'When discarded, creates 1 random Scroll if you have a free Scroll slot',
    descEo: 'Kiam forĵetita, kreas 1 hazardan Rulaĵon se estas libera loko',
    color: '#b86bff',
    border: '#e0b8ff',
    glow: 'rgba(184, 107, 255, 0.55)',
  },
];

export const ACTIVE_SEALS: ActiveCardSeal[] = SEALS.map((s) => s.id);

export const SEAL_BY_ID: Record<ActiveCardSeal, SealDef> = Object.fromEntries(
  SEALS.map((s) => [s.id, s]),
) as Record<ActiveCardSeal, SealDef>;

export function isValidSeal(v: unknown): v is CardSeal {
  return v === 'none' || v === 'red' || v === 'blue' || v === 'gold' || v === 'purple';
}

export function sealName(seal: ActiveCardSeal, lang: Lang): string {
  const d = SEAL_BY_ID[seal];
  return lang === 'en' ? d.en : lang === 'eo' ? d.eo : d.zh;
}

export function sealShort(seal: ActiveCardSeal, lang: Lang): string {
  const d = SEAL_BY_ID[seal];
  return lang === 'en' ? d.shortEn : lang === 'eo' ? d.shortEo : d.shortZh;
}

export function sealDesc(seal: ActiveCardSeal, lang: Lang): string {
  const d = SEAL_BY_ID[seal];
  return lang === 'en' ? d.descEn : lang === 'eo' ? d.descEo : d.descZh;
}

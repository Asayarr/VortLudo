import type { SkipTagDef, SkipTagId } from '@/types/game';

export const SKIP_TAGS: SkipTagDef[] = [
  {
    id: 'rara-jokero',
    glyph: '★',
    eo: 'Rara Ĵokero',
    zh: '稀有小丑签',
    desc: '立即免费获得 1 张未拥有的词缀小丑（需有空槽）',
  },
  {
    id: 'ora-sako',
    glyph: '$12',
    eo: 'Ora Sako',
    zh: '钱袋签',
    desc: '立即获得 +$12 金币',
  },
  {
    id: 'duona-butiko',
    glyph: '50%',
    eo: 'Duona Butiko',
    zh: '半价商店签',
    desc: '下一次进入商店时，所有商品半价（最低 $1）',
  },
  {
    id: 'holograma-beno',
    glyph: '◈2',
    eo: 'Holograma Beno',
    zh: '全息祝福签',
    desc: '牌库随机 2 张基础词卡立刻升级为全息（+10 倍率）',
  },
  {
    id: 'planeda-pako',
    glyph: '☉+',
    eo: 'Planeda Pako',
    zh: '星图签',
    desc: '随机 2 种牌型立即永久升 1 级',
  },
  {
    id: 'boss-malfortigo',
    glyph: '-25%',
    eo: 'Malfortigo',
    zh: '削弱 Boss 签',
    desc: '本 Ante 的 Boss 盲注目标分数降低 25%',
  },
];

export const SKIP_TAG_BY_ID: Record<SkipTagId, SkipTagDef> = Object.fromEntries(
  SKIP_TAGS.map((t) => [t.id, t]),
) as Record<SkipTagId, SkipTagDef>;

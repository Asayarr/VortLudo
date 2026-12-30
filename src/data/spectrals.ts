import type { Lang, SpectralDef, SpectralId } from '@/types/game';

export const SPECTRALS: SpectralDef[] = [
  {
    id: 'ektoplasmo',
    glyph: '◐',
    eo: 'Ektoplasmo',
    zh: '灵质负片',
    en: 'Ectoplasm',
    descZh: '随机将 1 张已有小丑转为负片（小丑槽上限 +1）',
    descEn: 'Turn 1 random owned Joker Negative (+1 max Joker slot)',
    descEo: 'Transformas 1 hazardan ĵokeron al Negativo (+1 ĵoker-loko)',
    riskZh: '代价：本局手牌上限永久 -1（最低 4 张）',
    riskEn: 'Cost: -1 permanent hand size this run (min 4)',
    riskEo: 'Kosto: -1 permanenta man-grandeco (min 4)',
    accent: '#00e5ff',
    needsSelection: false,
  },
  {
    id: 'hekso',
    glyph: '❖',
    eo: 'Hekso',
    zh: '虹彩献祭',
    en: 'Hex',
    descZh: '随机将 1 张已有小丑附魔为多彩（每次计分额外 ×1.5 倍率）',
    descEn: 'Enchant 1 random owned Joker with Polychrome (×1.5 Mult)',
    descEo: 'Sorĉas 1 hazardan ĵokeron per Polikromo (×1.5 Multobligo)',
    riskZh: '代价：立刻摧毁其他所有已拥有小丑！',
    riskEn: 'Cost: Destroys all other owned Jokers!',
    riskEo: 'Kosto: Detruas ĉiujn aliajn ĵokerojn!',
    accent: '#ff6bf5',
    needsSelection: false,
  },
  {
    id: 'dejavuo',
    glyph: '◆',
    eo: 'Deĵavuo',
    zh: '猩红烙印',
    en: 'Deja Vu',
    descZh: '为选中的 1 张词卡盖上【红蜡封】（计分与钢铁重触发 +1 次）',
    descEn: 'Stamp a Red Seal onto 1 selected card (retrigger +1 time)',
    descEo: 'Stampas Ruĝan Sigelon sur 1 elektitan karton (reaktivigo +1)',
    riskZh: '无副作用 · 覆盖原有蜡封',
    riskEn: 'No penalty · replaces existing seal',
    riskEo: 'Sen puno · anstataŭigas ekzistantan sigelon',
    accent: '#ff4b5c',
    needsSelection: true,
  },
  {
    id: 'tranco',
    glyph: '●',
    eo: 'Tranco',
    zh: '蔚蓝星印',
    en: 'Trance',
    descZh: '为选中的 1 张词卡盖上【蓝蜡封】（留手过关自动升牌型 +1 级）',
    descEn: 'Stamp a Blue Seal onto 1 selected card (+1 hand Lv if held on clear)',
    descEo: 'Stampas Bluan Sigelon sur 1 elektitan karton (+1 man-nivelo ĉe venko)',
    riskZh: '无副作用 · 覆盖原有蜡封',
    riskEn: 'No penalty · replaces existing seal',
    riskEo: 'Sen puno · anstataŭigas ekzistantan sigelon',
    accent: '#3aa6ff',
    needsSelection: true,
  },
  {
    id: 'talismano',
    glyph: '★',
    eo: 'Talismano',
    zh: '黄金圣印',
    en: 'Talisman',
    descZh: '为选中的 1 张词卡盖上【金蜡封】（答对计分每次 +$3）',
    descEn: 'Stamp a Gold Seal onto 1 selected card (+$3 each trigger)',
    descEo: 'Stampas Oran Sigelon sur 1 elektitan karton (+$3 ĉiufoje)',
    riskZh: '无副作用 · 覆盖原有蜡封',
    riskEn: 'No penalty · replaces existing seal',
    riskEo: 'Sen puno · anstataŭigas ekzistantan sigelon',
    accent: '#f5b935',
    needsSelection: true,
  },
  {
    id: 'mediumo',
    glyph: '◈',
    eo: 'Mediumo',
    zh: '幽紫秘印',
    en: 'Medium',
    descZh: '为选中的 1 张词卡盖上【紫蜡封】（弃牌免费生成 1 张卷轴）',
    descEn: 'Stamp a Purple Seal onto 1 selected card (free Scroll on discard)',
    descEo: 'Stampas Purpuran Sigelon sur 1 elektitan karton (senpaga Rulaĵo ĉe forĵeto)',
    riskZh: '无副作用 · 覆盖原有蜡封',
    riskEn: 'No penalty · replaces existing seal',
    riskEo: 'Sen puno · anstataŭigas ekzistantan sigelon',
    accent: '#b86bff',
    needsSelection: true,
  },
  {
    id: 'fantomo',
    glyph: '◇',
    eo: 'Fantomo',
    zh: '幽灵玻璃化',
    en: 'Phantom Glass',
    descZh: '将预览中其余词卡全部化为玻璃卡（×2），并立刻获得 +$6',
    descEn: 'Turn surviving preview cards into Glass (×2) and gain +$6',
    descEo: 'Transformas ceterajn kartojn al Vitro (×2) kaj donas +$6',
    riskZh: '代价：随机永久销毁预览中的 1 张词卡！',
    riskEn: 'Cost: Permanently destroys 1 random preview card!',
    riskEo: 'Kosto: Permanente detruas 1 hazardan karton!',
    accent: '#67c8ff',
    needsSelection: false,
  },
  {
    id: 'nigra-truo',
    glyph: '◎',
    eo: 'Nigra Truo',
    zh: '黑洞奇点',
    en: 'Black Hole',
    descZh: '宇宙坍缩！全部 10 种牌型一次性永久 +1 级',
    descEn: 'Cosmic collapse! Upgrade ALL 10 hand ranks by +1 Level',
    descEo: 'Kosma kolapso! Altigas ĈIUJN 10 man-tipojn je +1 nivelo',
    riskZh: '稀有传说秘典 · 无副作用',
    riskEn: 'Rare legendary Spectral · no penalty',
    riskEo: 'Rara legenda spektro · sen puno',
    accent: '#c482ff',
    needsSelection: false,
    rare: true,
  },
];

export const SPECTRAL_BY_ID: Record<SpectralId, SpectralDef> = Object.fromEntries(
  SPECTRALS.map((s) => [s.id, s]),
) as Record<SpectralId, SpectralDef>;

export function spectralName(id: SpectralId, lang: Lang): string {
  const d = SPECTRAL_BY_ID[id];
  return lang === 'en' ? d.en : lang === 'eo' ? d.eo : d.zh;
}

export function spectralDesc(id: SpectralId, lang: Lang): string {
  const d = SPECTRAL_BY_ID[id];
  return lang === 'en' ? d.descEn : lang === 'eo' ? d.descEo : d.descZh;
}

export function spectralRisk(id: SpectralId, lang: Lang): string {
  const d = SPECTRAL_BY_ID[id];
  return lang === 'en' ? d.riskEn : lang === 'eo' ? d.riskEo : d.riskZh;
}

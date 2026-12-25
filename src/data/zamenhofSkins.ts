import type { ZamenhofSkinDef, ZamenhofSkinId } from '@/types/game';

export type ZamenhofMood = 'idle' | 'happy' | 'thinking' | 'oops';

export const DEFAULT_ZAMENHOF_SKIN: ZamenhofSkinId = 'classic';

export const ZAMENHOF_SKINS: ZamenhofSkinDef[] = [
  {
    id: 'classic',
    zh: '经典绿星博士',
    en: 'Classic Dr. Z',
    eo: 'Klasika Doktoro',
    descZh: '深蓝西装搭配世界语绿星领带，柴门霍夫经典像素造型。',
    descEn: 'Classic navy suit with Esperanto green star tie.',
    descEo: 'Klasika malhelblua vesto kun verda stelo.',
    accent: '#38c26d',
  },
  {
    id: 'ks-vest',
    zh: 'KS 荧光志愿者',
    en: 'KS Volunteer',
    eo: 'KS-Volontulo',
    descZh: '荧光绿反光条马甲配大会胸牌。解锁「初露锋芒」或「KS 志愿精神」获得。',
    descEn: 'Hi-vis green volunteer vest with congress badge. Unlock via First Blood or KS Spirit.',
    descEo: 'Fluoreska verda veŝto kun kongresa ŝildo. Malŝlosu per Unua Venko aŭ KS-Spirito.',
    accent: '#7dff3a',
    unlockBy: ['ks-spirit', 'first-blood'],
  },
  {
    id: 'shades',
    zh: '墨镜牌桌大佬',
    en: 'Cool Shades',
    eo: 'Sunokulvitroj',
    descZh: '反光黑墨镜配耀眼金领带，千分核爆自带气场。解锁「千分一击」获得。',
    descEn: 'Sleek reflective shades and gold tie. Unlock via 1K Breakthrough.',
    descEo: 'Nigraj sunokulvitroj kaj ora kravato. Malŝlosu per Mil-Punkta Bato.',
    accent: '#54a8ff',
    unlockBy: ['big-hand-1k'],
  },
  {
    id: 'detective',
    zh: '词源大侦探',
    en: 'Word Detective',
    eo: 'Vort-Detektivo',
    descZh: '格纹猎鹿帽配侦探风衣，一眼看穿词根奥秘。解锁「关联词探索者」或「五十词初成」获得。',
    descEn: 'Plaid deerstalker and trench coat. Unlock via Correlative Explorer or 50 Words Mastered.',
    descEo: 'Ĉasista ĉapelo kaj mantelo. Malŝlosu per Tabelvorta Vojaĝanto aŭ Kvindek Vortoj.',
    accent: '#c99c63',
    unlockBy: ['corr-half', 'words-50'],
  },
  {
    id: 'astronaut',
    zh: '星际宇航员',
    en: 'Star Astronaut',
    eo: 'Kosmonaŭto',
    descZh: '纯白宇航头盔与青色星海面罩。解锁「优惠券大亨」或「开包狂魔」获得。',
    descEn: 'White space helmet with cyan visor. Unlock via Voucher Hoarder or Pack Addict.',
    descEo: 'Blanka kosma kasko kun bluverda viziero. Malŝlosu per Kupon-Kolektanto aŭ Pakaĵ-Fano.',
    accent: '#67c8ff',
    unlockBy: ['voucher-hoarder', 'pack-addict'],
  },
  {
    id: 'wizard',
    zh: '构词大法师',
    en: 'Affix Wizard',
    eo: 'Afiksa Sorĉisto',
    descZh: '紫金星月尖顶巫师帽与秘法长袍。解锁「词根核爆」获得。',
    descEn: 'Starry purple wizard hat and arcane robe. Unlock via Root Supernova.',
    descEo: 'Purpura sorĉista ĉapelo kun oraj steloj. Malŝlosu per Radika Kvaropo.',
    accent: '#c482ff',
    unlockBy: ['radika4-boom'],
  },
  {
    id: 'crown',
    zh: '绿星之王',
    en: 'Table Monarch',
    eo: 'Reĝo de la Tablo',
    descZh: '镶嵌宝石的纯金像素王冠与绯红披风。解锁「牌桌冠军」获得。',
    descEn: 'Jeweled pixel gold crown and crimson cape. Unlock via Table Champion.',
    descEo: 'Ora krono kaj karmezina mantelo. Malŝlosu per Ĉampiono.',
    accent: '#f5b935',
    unlockBy: ['first-win'],
  },
  {
    id: 'cyber',
    zh: '赛博世界语者',
    en: 'Cyber Esperantist',
    eo: 'Ciber-Esperantisto',
    descZh: '青红双色发光护目镜配暗紫机能服。解锁「初破挑战」获得。',
    descEn: 'Neon cyan-crimson visor and dark techwear. Unlock via Challenge Breaker.',
    descEo: 'Lumanta viziero kaj ciber-jako. Malŝlosu per Unua Defio.',
    accent: '#5de6ff',
    unlockBy: ['challenge-1'],
  },
];

export const ZAMENHOF_SKIN_BY_ID: Record<ZamenhofSkinId, ZamenhofSkinDef> = Object.fromEntries(
  ZAMENHOF_SKINS.map((s) => [s.id, s]),
) as Record<ZamenhofSkinId, ZamenhofSkinDef>;

export function isValidZamenhofSkinId(id: unknown): id is ZamenhofSkinId {
  return typeof id === 'string' && Object.prototype.hasOwnProperty.call(ZAMENHOF_SKIN_BY_ID, id);
}

/** 完整 24×24 柴门霍夫像素调色板（兼容原版全部 15 色并扩展 7 款皮肤专属色） */
export const ZAMENHOF_PALETTE: Record<string, string> = {
  O: '#12171d',
  H: '#4d3425',
  h: '#75523c',
  S: '#f6cba3',
  s: '#dfa376',
  P: '#f28b8b',
  G: '#d8e4f0',
  L: '#b9e0ff',
  W: '#fffaf0',
  E: '#1a222b',
  C: '#253244',
  c: '#3b4e69',
  V: '#38c26d',
  v: '#1e7b44',
  Y: '#f5b935',
  // 扩展皮肤色
  N: '#7dff3a',
  n: '#38a828',
  R: '#e5eef7',
  r: '#9fb2c7',
  K: '#0c1017',
  k: '#5de6ff',
  D: '#8c6239',
  d: '#5e3f22',
  T: '#c99c63',
  A: '#35c9e8',
  a: '#19789e',
  M: '#5b2ca0',
  m: '#351566',
  y: '#ffdf73',
  B: '#c92a3e',
  b: '#7d1423',
  Q: '#241638',
  q: '#432a66',
  X: '#ff2e63',
};

// === 原版经典基础组件 ===
const CLASSIC_TOP = [
  '........OOOOOOOO........',
  '......OOHHhhhhHHOO......',
  '.....OHHhhHHHHhhHHO.....',
  '....OHHHSSSSSSSSHHHO....',
  '....OHHSSSSSSSSSSHHO....',
  '...OHHSSSSSSSSSSSSHHO...',
  '...OHSSGGGGSSGGGGSSHO...',
];

const CLASSIC_EYES: Record<ZamenhofMood | 'blink', [string, string]> = {
  idle: ['..OSHSGWELGGGWELGSHSO...', '..OSHSGLELGSSGLELGSHSO..'],
  blink: ['..OSHSGLLLGGGLLLGSHSO...', '..OSHSGHHHGSSGHHHGSHSO..'],
  happy: ['..OSHSGLHLGGGLHLGSHSO...', '..OSHSGHLHGSSGHLHGSHSO..'],
  thinking: ['..OSHSGLWEGGGLWEGSHSO...', '..OSHSGLLLGSSGLLLGSHSO..'],
  oops: ['..OSHSGWELGGGWELGSHSL...', '..OSHSGWELGSSWELGSHSO...'],
};

const CLASSIC_MID = [
  '...OHSPGGGGSSGGGGPSHO...',
  '...OHPPSSSSssSSSSPPHO...',
  '...OHSSHHHHhhHHHHSSHO...',
];

const CLASSIC_MOUTH: Record<ZamenhofMood | 'talk', string> = {
  idle: '....OHHHHHWWWWHHHHHO....',
  happy: '....OHHHHWWWWWWHHHHO....',
  thinking: '....OHHHHHHSSHHHHHHO....',
  oops: '....OHHHHHHEEHHHHHHO....',
  talk: '....OHHHHHWEEWHHHHHO....',
};

const CLASSIC_BOT = [
  '.....OHHHHHHHHHHHHO.....',
  '......OHHhhhhhhHHO......',
  '.......OOHHHHHHOO.......',
  '.....OOCWWVVVVWWCOO.....',
  '....OCCWWVvYYvVWWCCO....',
  '...OCCCcWWVVVVWWcCCCO...',
  '..OCCCCcCWWVVWWCCVCCCCO.',
  '..OCCCCcCCWWWWCCVYVCCO..',
  '..OCCCCcCCCCCCCCCVCCCO..',
  '..OCCCCcCCCCCCCCCCCCCO..',
  '..OOOOOOOOOOOOOOOOOOOO..',
];

// === 皮肤 2：KS 荧光绿志愿者马甲 + 绿星志愿帽 + 反光条 + 胸牌 ===
const KS_TOP = [
  '......OOOOOOOOOOOO......',
  '.....ONNNNNYYNNNNNO.....',
  '....ONNnnnNYYNnnnNNO....',
  '...OOOOOOOOOOOOOOOOOO...',
  '....OHHSSSSSSSSSSHHO....',
  '...OHHSSSSSSSSSSSSHHO...',
  '...OHSSGGGGSSGGGGSSHO...',
];

const KS_BOT = [
  '.....OHHHHHHHHHHHHO.....',
  '......OHHhhhhhhHHO......',
  '.......OOHHHHHHOO.......',
  '.....OONWWCCCCWWNOO.....',
  '....ONNWWRRYYRRWWnNO....',
  '...ONNnnWCCCCCCWnnNNO...',
  '..ONRRRRWCCWWCCWRRRRNO..',
  '..ONNnnNWCCYYCCWnnnNNO..',
  '..ONRRRRWCCCCCCWRRRRNO..',
  '..ONNnnNWCCCCCCWnnnNNO..',
  '..OOOOOOOOOOOOOOOOOOOO..',
];

// === 皮肤 3：炫酷黑色反光墨镜 + 金领带 ===
const SHADES_TOP = [
  '.......OOOOOOOOOO.......',
  '.....OOHHhhhhhhHHOO.....',
  '....OHHhhHHHHHHhhHHO....',
  '....OHHHSSSSSSSSHHHO....',
  '....OHHSSSSSSSSSSHHO....',
  '...OHHSSSSSSSSSSSSHHO...',
  '...OHSSKKKKKKKKKKSSHO...',
];

const SHADES_EYES: Record<ZamenhofMood | 'blink', [string, string]> = {
  idle: ['..OSHSKKkKKKKKKkKKSHSO..', '..OSHSKKWKKKKKKWKKSHSO..'],
  blink: ['..OSHSKKKKkKKKKKKkSHSO..', '..OSHSKKKKKKKKKKKKSHSO..'],
  happy: ['..OSHSKWkKKKKKKWkKSHSO..', '..OSHSKKkKKKKKKkKKSHSO..'],
  thinking: ['..OSHSKKKKKkKKKKKkSHSO..', '..OSHSKKKKkKKKKKkKSHSO..'],
  oops: ['..OSHSKKkKKSSKWELKSHSL..', '..OSHSKKWKKSSKWELKSHSO..'],
};

const SHADES_MID = [
  '...OHSPKKKKKKKKKKPSHO...',
  '...OHPPSSSSssSSSSPPHO...',
  '...OHSSHHHHhhHHHHSSHO...',
];

const SHADES_BOT = [
  '.....OHHHHHHHHHHHHO.....',
  '......OHHhhhhhhHHO......',
  '.......OOHHHHHHOO.......',
  '.....OOCWWYYYYWWCOO.....',
  '....OCCWWYyWWyYWWCCO....',
  '...OCCCcWWYYYYWWcCCCO...',
  '..OCCCCcCWWYYWWCCYCCCCO.',
  '..OCCCCcCCWyyWCCYyYCCO..',
  '..OCCCCcCCCYYCCCCYCCCO..',
  '..OCCCCcCCCCCCCCCCCCCO..',
  '..OOOOOOOOOOOOOOOOOOOO..',
];

// === 皮肤 4：格子猎鹿帽 + 侦探风衣 + 放大镜 ===
const DETECTIVE_TOP = [
  '.......OOOOOOOOOO.......',
  '.....OODDTdDDdTDDOO.....',
  '....ODTdDDTDDTdDDTDO....',
  '..OODDDDDDDDDDDDDDDDOO..',
  '..OOTdHHSSSSSSSSHHdTOO..',
  '...OdHSSSSSSSSSSSSHdO...',
  '...OHSSGGGGSSGGGGSSHO...',
];

const DETECTIVE_BOT = [
  '.....OHHHHHHHHHHHHO.....',
  '......OHHhhhhhhHHO......',
  '.......OOHHHHHHOO.......',
  '.....OODTTVVVVTTDOO.....',
  '....ODDTTWWVVWWTTDDO....',
  '...ODDDTddWWWWddTDDDO...',
  '..ODDDDTdDWWWDdDRRRDDO..',
  '..ODDDDTdDDdDDdRAARDDO..',
  '..ODDDDTdDDdDDdDRRRDDO..',
  '..ODDDDTdDDDDDDdDdDDDO..',
  '..OOOOOOOOOOOOOOOOOOOO..',
];

// === 皮肤 5：纯白宇航头盔 + 青色面罩 + 宇航服 ===
const ASTRO_TOP = [
  '...........OO...........',
  '.......OOOYyYOOO........',
  '.....OORRRRRRRRRROO.....',
  '....ORRrrAAAAAArrRRO....',
  '...ORrAAaSSSSSSaAArRO...',
  '..ORrAaSSSSSSSSSSaArRO..',
  '..ORrASGGGGSSGGGGSArRO..',
];

const ASTRO_EYES: Record<ZamenhofMood | 'blink', [string, string]> = {
  idle: ['..ORrAGWELGGGWELGArRO...', '..ORrAGLELGSSGLELGArRO..'],
  blink: ['..ORrAGLLLGGGLLLGArRO...', '..ORrAGHHHGSSGHHHGArRO..'],
  happy: ['..ORrAGLHLGGGLHLGArRO...', '..ORrAGHLHGSSGHLHGArRO..'],
  thinking: ['..ORrAGLWEGGGLWEGArRO...', '..ORrAGLLLGSSGLLLGArRO..'],
  oops: ['..ORrAGWELGGGWELGArRL...', '..ORrAGWELGSSWELGArRO...'],
};

const ASTRO_MID = [
  '..ORrAPGGGGSSGGGGPArRO..',
  '..ORrAPSSSSssSSSSPArRO..',
  '..ORrAaHHHHhhHHHHaArRO..',
];

const ASTRO_MOUTH: Record<ZamenhofMood | 'talk', string> = {
  idle: '...ORrAHHHHWWWWHHHArRO..',
  happy: '...ORrAHHHWWWWWWHHArRO..',
  thinking: '...ORrAHHHHHSSHHHHArRO..',
  oops: '...ORrAHHHHHEEHHHHArRO..',
  talk: '...ORrAHHHHWEEWHHHArRO..',
};

const ASTRO_BOT = [
  '....ORrAAHHHHHHAArrRO...',
  '.....OORrrAAAArrRROO....',
  '......OORRRRRRRROO......',
  '....OORRRAAAAAAARRRRO...',
  '...ORRRrrRRVVRrrRRRRRO..',
  '..ORRRRrrRVYYVRrrRRRRRO.',
  '..ORRRRrrRRVVRrrARRRRRO.',
  '..ORRRRrrRRRRRrrBRRRRRO.',
  '..ORRRRrrRRRRRrrRRRRRRO.',
  '..ORRRrrrrrrrrrrrrRRRRO.',
  '..OOOOOOOOOOOOOOOOOOOO..',
];

// === 皮肤 6：紫金星月巫师尖帽 + 长胡须 + 星辰法师袍 ===
const WIZARD_TOP = [
  '...........OO...........',
  '..........OMMO..........',
  '.........OMYyMO.........',
  '........OMmMMmMO........',
  '......OOMMMYYMMMOO......',
  '..OOOMMMYYYYYYYYMMMOOO..',
  '...OHSSGGGGSSGGGGSSHO...',
];

const WIZARD_BOT = [
  '.....OHHHHHHHHHHHHO.....',
  '.....OHHhhhhhhhHHHO.....',
  '......OOHHHhhHHHOO......',
  '.....OOMYYVVVVYYMOO.....',
  '....OMMYYmVYYVmYYMMO....',
  '...OMMMmYYVVVVYYmMMMO...',
  '..OMMMMmMYYMMYYMMYMMMMO.',
  '..OMMMMmMMYmmYMMYyYMMO..',
  '..OMMMMmMMMMMMMMMYMMMO..',
  '..OMMMMmMMMMMMMMMMMMMO..',
  '..OOOOOOOOOOOOOOOOOOOO..',
];

// === 皮肤 7：纯金像素王冠 + 宝石 + 红金披风 ===
const CROWN_TOP = [
  '......OO...OO...OO......',
  '.....OYYO.OyyO.OYYO.....',
  '.....OYYYOYYYYOYYYO.....',
  '.....OYBYYVYYVYBYO......',
  '....OOHHYYYYYYYYHHOO....',
  '...OHHSSSSSSSSSSSSHHO...',
  '...OHSSGGGGSSGGGGSSHO...',
];

const CROWN_BOT = [
  '.....OHHHHHHHHHHHHO.....',
  '......OHHhhhhhhHHO......',
  '.......OOHHHHHHOO.......',
  '....OOBWWYYYYYYWWBOO....',
  '...OBBWWbYVVVVYbWWBBO...',
  '..OBBBbWWYYVVYYWWbBBBO..',
  '..OBBBbBWWYYYYWWBBYBBBO.',
  '..OBBBbBBWWyyWWBBYyBBO..',
  '..OBBBbBBBBBBBBBBBYBBO..',
  '..OBBBbBBBBBBBBBBBBBBO..',
  '..OOOOOOOOOOOOOOOOOOOO..',
];

// === 皮肤 8：赛博青红发光护目镜 + 暗紫机能服 ===
const CYBER_TOP = [
  '.......OO..OO..OO.......',
  '.....OOQQqkQQkqQQOO.....',
  '....OQQqQQQQQQQQqQQO....',
  '....OQQHSSSSSSSSHQqO....',
  '...OkQHSSSSSSSSSSHQXO...',
  '...OkHSSSSSSSSSSSSHXO...',
  '...OkSSKKKKKKKKKKSSXO...',
];

const CYBER_EYES: Record<ZamenhofMood | 'blink', [string, string]> = {
  idle: ['..OkHSKkkkKKKKXXXKSHXO..', '..OkHSKkWkKKKKXWXKSHXO..'],
  blink: ['..OkHSKKKKKKKKKKKKSHXO..', '..OkHSKkkkKKKKXXXKSHXO..'],
  happy: ['..OkHSKWkWKKKKWXWKSHXO..', '..OkHSKkkkKKKKXXXKSHXO..'],
  thinking: ['..OkHSKKkkKKKKKKXXSHXO..', '..OkHSKkkKKKKKKXXKSHXO..'],
  oops: ['..OkHSKXXXKKKKkkkKSHXL..', '..OkHSKXWXKKKKkWkKSHXO..'],
};

const CYBER_MID = [
  '...OQSPKKKKKKKKKKPSQO...',
  '...OHPPSSSSssSSSSPPHO...',
  '...OHSSHHHHhhHHHHSSHO...',
];

const CYBER_BOT = [
  '.....OHHHHHHHHHHHHO.....',
  '......OHHhhhhhhHHO......',
  '.......OOHHHHHHOO.......',
  '.....OOQkkVVVVXXQOO.....',
  '....OQQkQQVYYVQQXQQO....',
  '...OQQQqQkkVVXXQqQQQO...',
  '..OQQQQqQQkVVXQQQkQQQQO.',
  '..OQQQQqQQQkkQQQQkXQQO..',
  '..OQQQQqQQQQQQQQQQXQQO..',
  '..OQQQQqQQQQQQQQQQQQQO..',
  '..OOOOOOOOOOOOOOOOOOOO..',
];

function pad24(row: string): string {
  return row.length === 24 ? row : row.slice(0, 24).padEnd(24, '.');
}

/**
 * 构建指定皮肤与表情的柴门霍夫像素画，严格返回 24 行 × 每行 24 字符。
 */
export function buildZamenhofSkinGrid(
  skinId: ZamenhofSkinId,
  mood: ZamenhofMood,
  blink: boolean,
  talk: boolean,
): string[] {
  const eyeKey: ZamenhofMood | 'blink' = blink && mood !== 'happy' ? 'blink' : mood;
  const mouthKey: ZamenhofMood | 'talk' = talk ? 'talk' : mood;

  let top = CLASSIC_TOP;
  let eyes = CLASSIC_EYES[eyeKey];
  let mid = CLASSIC_MID;
  let mouth = CLASSIC_MOUTH[mouthKey];
  let bot = CLASSIC_BOT;

  switch (skinId) {
    case 'ks-vest':
      top = KS_TOP;
      bot = KS_BOT;
      break;
    case 'shades':
      top = SHADES_TOP;
      eyes = SHADES_EYES[eyeKey];
      mid = SHADES_MID;
      bot = SHADES_BOT;
      break;
    case 'detective':
      top = DETECTIVE_TOP;
      bot = DETECTIVE_BOT;
      break;
    case 'astronaut':
      top = ASTRO_TOP;
      eyes = ASTRO_EYES[eyeKey];
      mid = ASTRO_MID;
      mouth = ASTRO_MOUTH[mouthKey];
      bot = ASTRO_BOT;
      break;
    case 'wizard':
      top = WIZARD_TOP;
      bot = WIZARD_BOT;
      break;
    case 'crown':
      top = CROWN_TOP;
      bot = CROWN_BOT;
      break;
    case 'cyber':
      top = CYBER_TOP;
      eyes = CYBER_EYES[eyeKey];
      mid = CYBER_MID;
      bot = CYBER_BOT;
      break;
    case 'classic':
    default:
      break;
  }

  return [...top, ...eyes, ...mid, mouth, ...bot].map(pad24);
}

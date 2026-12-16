// 世界语 Tabelvortoj（关联词表）：5 前缀 × 9 后缀 = 45 词
export type CorrelativePrefix = 'ki' | 'ti' | 'i' | 'ĉi' | 'neni';
export type CorrelativeSuffix = 'u' | 'o' | 'a' | 'e' | 'el' | 'al' | 'am' | 'om' | 'es';

export interface CorrelativeEntry {
  id: string;
  eo: string;
  prefix: CorrelativePrefix;
  suffix: CorrelativeSuffix;
  zh: string;
  exEo: string;
  exZh: string;
  tip: string;
}

export const CORRELATIVE_PREFIXES: { id: CorrelativePrefix; label: string; zh: string; desc: string; color: string }[] = [
  { id: 'ki', label: 'ki-', zh: '疑问', desc: '疑问 / 关系：哪个、什么', color: '#6db6ff' },
  { id: 'ti', label: 'ti-', zh: '指示', desc: '指示：那个、那样', color: '#f5b935' },
  { id: 'i', label: 'i-', zh: '不定', desc: '不定：某个、某种', color: '#c39bff' },
  { id: 'ĉi', label: 'ĉi-', zh: '全部', desc: '全部：每个、一切', color: '#38c26d' },
  { id: 'neni', label: 'neni-', zh: '否定', desc: '否定：没有、从不', color: '#ff7a90' },
];

export const CORRELATIVE_SUFFIXES: { id: CorrelativeSuffix; label: string; zh: string; desc: string }[] = [
  { id: 'u', label: '-u', zh: '个体', desc: '个体（人或物中的某一个）' },
  { id: 'o', label: '-o', zh: '事物', desc: '事物（东西）' },
  { id: 'a', label: '-a', zh: '性质', desc: '性质 / 种类' },
  { id: 'e', label: '-e', zh: '地点', desc: '地点' },
  { id: 'el', label: '-el', zh: '方式', desc: '方式 / 状态' },
  { id: 'al', label: '-al', zh: '原因', desc: '原因' },
  { id: 'am', label: '-am', zh: '时间', desc: '时间' },
  { id: 'om', label: '-om', zh: '数量', desc: '数量' },
  { id: 'es', label: '-es', zh: '所属', desc: '所有者（……的）' },
];

type Row = [CorrelativePrefix, CorrelativeSuffix, string, string, string, string];

const ROWS: Row[] = [
  ['ki', 'u', '谁；哪一个', 'Kiu vi estas?', '你是谁？', 'ki 问 + u 个体：问「哪一个人/物」'],
  ['ki', 'o', '什么', 'Kio estas tio?', '那是什么？', 'ki 问 + o 事物：问「什么东西」'],
  ['ki', 'a', '什么样的', 'Kia estas la vetero?', '天气怎么样？', 'ki 问 + a 性质：问「什么样」'],
  ['ki', 'e', '在哪里', 'Kie vi loĝas?', '你住在哪里？', 'ki 问 + e 地点：问「哪里」'],
  ['ki', 'el', '怎样；如何', 'Kiel vi fartas?', '你好吗？', 'ki 问 + el 方式：问「怎么样」，常用问候'],
  ['ki', 'al', '为什么', 'Kial vi ridas?', '你为什么笑？', 'ki 问 + al 原因：问「为什么」'],
  ['ki', 'am', '什么时候', 'Kiam vi venos?', '你什么时候来？', 'ki 问 + am 时间：问「何时」'],
  ['ki', 'om', '多少', 'Kiom kostas ĉi tio?', '这个多少钱？', 'ki 问 + om 数量：问「多少」'],
  ['ki', 'es', '谁的', 'Kies libro estas tio?', '那是谁的书？', 'ki 问 + es 所属：问「谁的」'],
  ['ti', 'u', '那个（人/物）', 'Tiu viro estas mia amiko.', '那个男人是我的朋友。', 'ti 指 + u 个体：指「那一个」'],
  ['ti', 'o', '那个东西', 'Tio estas bona ideo.', '那是个好主意。', 'ti 指 + o 事物：指「那东西」'],
  ['ti', 'a', '那样的', 'Tia domo estas tre kara.', '那样的房子很贵。', 'ti 指 + a 性质：「那种」'],
  ['ti', 'e', '在那里', 'Mi atendas tie.', '我在那里等。', 'ti 指 + e 地点：「那里」，对应 ĉi tie 这里'],
  ['ti', 'el', '那样；那么', 'Ne parolu tiel!', '别那样说话！', 'ti 指 + el 方式：「那样地」'],
  ['ti', 'al', '因此；所以', 'Mi estis malsana, tial mi restis hejme.', '我病了，所以待在家里。', 'ti 指 + al 原因：「因为那个」→所以'],
  ['ti', 'am', '那时', 'Tiam mi estis infano.', '那时我还是个孩子。', 'ti 指 + am 时间：「那个时候」'],
  ['ti', 'om', '那么多', 'Mi ne volas tiom da sukero.', '我不要那么多糖。', 'ti 指 + om 数量：「那么多」'],
  ['ti', 'es', '那个人的', 'Ties domo estas granda.', '那个人的房子很大。', 'ti 指 + es 所属：「那人的」'],
  ['i', 'u', '某人；某个', 'Iu frapas la pordon.', '有人在敲门。', 'i 不定 + u 个体：「某一个」'],
  ['i', 'o', '某物；某事', 'Mi aŭdis ion strangan.', '我听到了奇怪的东西。', 'i 不定 + o 事物：「某样东西」'],
  ['i', 'a', '某种', 'Ĉu vi havas iajn demandojn?', '你有什么问题吗？', 'i 不定 + a 性质：「某种」'],
  ['i', 'e', '某处', 'Mi perdis la ŝlosilon ie.', '我把钥匙丢在某个地方了。', 'i 不定 + e 地点：「某处」'],
  ['i', 'el', '以某种方式', 'Ni solvos tion iel.', '我们总会想办法解决。', 'i 不定 + el 方式：「想办法」'],
  ['i', 'al', '出于某种原因', 'Ial li ne venis.', '不知为何他没来。', 'i 不定 + al 原因：「不知为何」'],
  ['i', 'am', '曾经；某时', 'Iam mi vizitos Parizon.', '总有一天我会去巴黎。', 'i 不定 + am 时间：「某个时候」'],
  ['i', 'om', '一些；一点', 'Donu al mi iom da akvo.', '给我一点水。', 'i 不定 + om 数量：「一点」'],
  ['i', 'es', '某人的', 'Mi trovis ies ombrelon.', '我捡到了某人的雨伞。', 'i 不定 + es 所属：「某人的」'],
  ['ĉi', 'u', '每个；所有人', 'Ĉiu havas sian lokon.', '每个人都有自己的位置。', 'ĉi 全 + u 个体：「每一个」'],
  ['ĉi', 'o', '一切；所有东西', 'Ĉio estas en ordo.', '一切正常。', 'ĉi 全 + o 事物：「一切」'],
  ['ĉi', 'a', '各种各样的', 'Ĉia laboro estas honesta.', '任何工作都是光荣的。', 'ĉi 全 + a 性质：「各种」'],
  ['ĉi', 'e', '到处；处处', 'Ĉie estas floroj.', '到处都是花。', 'ĉi 全 + e 地点：「到处」'],
  ['ĉi', 'el', '以各种方式', 'Li provis ĉiel helpi nin.', '他想尽办法帮助我们。', 'ĉi 全 + el 方式：「想尽办法」'],
  ['ĉi', 'al', '出于一切原因', 'Li ĉial devas atenti.', '无论如何他都必须小心。', 'ĉi 全 + al 原因：「无论何故」（少用）'],
  ['ĉi', 'am', '总是；随时', 'Li ĉiam frue leviĝas.', '他总是早起。', 'ĉi 全 + am 时间：「总是」'],
  ['ĉi', 'om', '全部数量', 'Mi manĝis ĉiom da kuko.', '我把蛋糕全吃光了。', 'ĉi 全 + om 数量：「全部分量」'],
  ['ĉi', 'es', '每个人的', 'Ĉies opinio gravas.', '每个人的意见都重要。', 'ĉi 全 + es 所属：「每人的」'],
  ['neni', 'u', '没有人；无一', 'Neniu scias la respondon.', '没有人知道答案。', 'neni 否 + u 个体：「无人」'],
  ['neni', 'o', '什么也没有', 'Mi havas nenion.', '我什么都没有。', 'neni 否 + o 事物：「无物」'],
  ['neni', 'a', '没有任何种类的', 'Mi havas nenian problemon.', '我没有任何问题。', 'neni 否 + a 性质：「毫无」'],
  ['neni', 'e', '无处', 'Mi trovis la katon nenie.', '我哪儿都找不到猫。', 'neni 否 + e 地点：「无处」'],
  ['neni', 'el', '绝不以任何方式', 'Li neniel povis kompreni.', '他怎么也无法理解。', 'neni 否 + el 方式：「怎么也不」'],
  ['neni', 'al', '无缘无故', 'Li nenial ploris.', '他无缘无故地哭了。', 'neni 否 + al 原因：「毫无原因」（少用）'],
  ['neni', 'am', '从不；永不', 'Mi neniam mensogas.', '我从不撒谎。', 'neni 否 + am 时间：「从不」'],
  ['neni', 'om', '一点也没有', 'Restis neniom da pano.', '一点面包也没剩下。', 'neni 否 + om 数量：「零」'],
  ['neni', 'es', '无人的', 'Tio estas nenies kulpo.', '那不是任何人的错。', 'neni 否 + es 所属：「谁的都不是」'],
];

export const CORRELATIVES: CorrelativeEntry[] = ROWS.map(([prefix, suffix, zh, exEo, exZh, tip]) => ({
  id: prefix + suffix,
  eo: prefix + suffix,
  prefix,
  suffix,
  zh,
  exEo,
  exZh,
  tip,
}));

export const CORRELATIVE_BY_ID: Record<string, CorrelativeEntry> = Object.fromEntries(
  CORRELATIVES.map((c) => [c.id, c]),
);

export function getCorrelative(prefix: CorrelativePrefix, suffix: CorrelativeSuffix): CorrelativeEntry {
  return CORRELATIVE_BY_ID[prefix + suffix];
}

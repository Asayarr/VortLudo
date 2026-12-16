import type { PartOfSpeech, Theme, WordEntry } from '@/types/game';
import { EXTRA_VOCAB } from './vocabExtra';
import { MASTER_VOCAB } from './vocabMaster';

function w(
  parts: string[],
  root: string,
  pos: PartOfSpeech,
  zh: string,
  exEo: string,
  exZh: string,
  icon: string,
  theme: Theme,
): WordEntry {
  const eo = parts.join('');
  return { id: eo, eo, parts, root, pos, zh, exEo, exZh, icon, theme };
}

// ♠ 名词 -o
const NOUNS: WordEntry[] = [
  w(['hom', 'o'], 'hom', 'noun', '人', 'Ĉiu homo estas grava.', '每个人都很重要。', 'person', 'kerno'),
  w(['vir', 'o'], 'vir', 'noun', '男人', 'La viro legas libron.', '那个男人在读书。', 'person', 'kerno'),
  w(['vir', 'in', 'o'], 'vir', 'noun', '女人', 'La virino kantas bele.', '那位女士唱得很好听。', 'person', 'kerno'),
  w(['tag', 'o'], 'tag', 'noun', '白天；日子', 'Bonan tagon!', '日安！', 'sun', 'kerno'),
  w(['nokt', 'o'], 'nokt', 'noun', '夜晚', 'Bonan nokton!', '晚安！', 'moon', 'kerno'),
  w(['libr', 'o'], 'libr', 'noun', '书', 'Tiu libro estas nova.', '那本书是新的。', 'book', 'kerno'),
  w(['temp', 'o'], 'temp', 'noun', '时间', 'Mi ne havas tempon.', '我没有时间。', 'clock', 'kerno'),
  w(['vort', 'o'], 'vort', 'noun', '单词', 'Lernu unu vorton ĉiutage.', '每天学一个词。', 'speech', 'kerno'),
  w(['lern', 'ej', 'o'], 'lern', 'noun', '学校', 'La lernejo estas proksima.', '学校离这儿很近。', 'house', 'kerno'),
  w(['lern', 'ant', 'o'], 'lern', 'noun', '学生', 'Ĉiu lernanto havas libron.', '每个学生都有一本书。', 'person', 'kerno'),
  w(['skrib', 'il', 'o'], 'skrib', 'noun', '笔', 'Mi skribas per skribilo.', '我用笔写字。', 'pen', 'kerno'),
  w(['amik', 'o'], 'amik', 'noun', '朋友', 'Li estas mia amiko.', '他是我的朋友。', 'people', 'socia'),
  w(['amik', 'in', 'o'], 'amik', 'noun', '女性朋友', 'Ŝi estas mia amikino.', '她是我的女性朋友。', 'people', 'socia'),
  w(['lingv', 'o'], 'lingv', 'noun', '语言', 'Esperanto estas facila lingvo.', '世界语是一门简单的语言。', 'speech', 'socia'),
  w(['urb', 'o'], 'urb', 'noun', '城市', 'La kongreso okazas en granda urbo.', '大会在一座大城市举办。', 'house', 'socia'),
  w(['trajn', 'o'], 'trajn', 'noun', '火车', 'Ni vojaĝas per trajno.', '我们坐火车旅行。', 'train', 'socia'),
  w(['vojaĝ', 'o'], 'vojaĝ', 'noun', '旅行', 'Bonan vojaĝon!', '一路顺风！', 'arrow', 'socia'),
  w(['parol', 'o'], 'parol', 'noun', '讲话；话语', 'Lia parolo estis interesa.', '他的讲话很有意思。', 'speech', 'socia'),
  w(['kongres', 'o'], 'kongres', 'noun', '大会', 'La Universala Kongreso okazas ĉiujare.', '国际世界语大会每年举办一次。', 'star', 'socia'),
  w(['sam', 'ide', 'an', 'o'], 'ide', 'noun', '同道（世界语者）', 'Saluton, samideano!', '你好呀，同道！', 'people', 'socia'),
  w(['gast', 'ej', 'o'], 'gast', 'noun', '旅馆', 'La gastejo estas apud la stacidomo.', '旅馆就在火车站旁边。', 'house', 'socia'),
  w(['mond', 'o'], 'mond', 'noun', '世界', 'La mondo estas granda.', '世界很大。', 'globe', 'naturo'),
  w(['stel', 'o'], 'stel', 'noun', '星星', 'La verda stelo brilas.', '绿星闪耀着。', 'star', 'naturo'),
  w(['sun', 'o'], 'sun', 'noun', '太阳', 'La suno estas varma.', '阳光很暖。', 'sun', 'naturo'),
  w(['arb', 'o'], 'arb', 'noun', '树', 'Birdo sidas sur la arbo.', '一只鸟停在树上。', 'tree', 'naturo'),
  w(['flor', 'o'], 'flor', 'noun', '花', 'Ŝi donis al mi floron.', '她送了我一朵花。', 'flower', 'naturo'),
  w(['mar', 'o'], 'mar', 'noun', '海', 'La maro estas blua.', '大海是蓝色的。', 'wave', 'naturo'),
  w(['mont', 'o'], 'mont', 'noun', '山', 'Ni grimpis sur la monton.', '我们爬上了山。', 'mountain', 'naturo'),
  w(['akv', 'o'], 'akv', 'noun', '水', 'Mi trinkas akvon.', '我喝水。', 'drop', 'vivo'),
  w(['dom', 'o'], 'dom', 'noun', '房子', 'Nia domo estas malgranda.', '我们的房子很小。', 'house', 'vivo'),
  w(['pan', 'o'], 'pan', 'noun', '面包', 'Mi manĝas panon matene.', '我早上吃面包。', 'bread', 'vivo'),
  w(['kaf', 'o'], 'kaf', 'noun', '咖啡', 'Ĉu vi volas kafon?', '你想喝咖啡吗？', 'cup', 'vivo'),
  w(['manĝ', 'aĵ', 'o'], 'manĝ', 'noun', '食物', 'La manĝaĵo estas bongusta.', '这食物很好吃。', 'bread', 'vivo'),
  w(['mal', 'san', 'ul', 'ej', 'o'], 'san', 'noun', '医院', 'La malsanulejo estas granda.', '医院很大。', 'cross', 'vivo'),
];

// ♥ 形容词 -a
const ADJS: WordEntry[] = [
  w(['bon', 'a'], 'bon', 'adj', '好的', 'Bona ideo!', '好主意！', 'smile', 'kerno'),
  w(['mal', 'bon', 'a'], 'bon', 'adj', '坏的', 'Tio estas malbona vetero.', '这天气真糟糕。', 'frown', 'kerno'),
  w(['grand', 'a'], 'grand', 'adj', '大的', 'Ĝi estas granda domo.', '这是一座大房子。', 'mountain', 'kerno'),
  w(['mal', 'grand', 'a'], 'grand', 'adj', '小的', 'La kato estas malgranda.', '那只猫很小。', 'dot', 'kerno'),
  w(['grand', 'eg', 'a'], 'grand', 'adj', '巨大的', 'La maro estas grandega.', '大海无比辽阔。', 'mountain', 'kerno'),
  w(['nov', 'a'], 'nov', 'adj', '新的', 'Mi havas novan libron.', '我有一本新书。', 'sparkle', 'kerno'),
  w(['mal', 'nov', 'a'], 'nov', 'adj', '旧的', 'Tiu domo estas malnova.', '那座房子很旧。', 'clock', 'kerno'),
  w(['feliĉ', 'a'], 'feliĉ', 'adj', '幸福的', 'Mi estas feliĉa.', '我很幸福。', 'smile', 'kerno'),
  w(['mal', 'feliĉ', 'a'], 'feliĉ', 'adj', '不幸的', 'Kial vi estas malfeliĉa?', '你为什么不开心？', 'frown', 'kerno'),
  w(['facil', 'a'], 'facil', 'adj', '容易的', 'Esperanto estas facila.', '世界语很容易。', 'check', 'kerno'),
  w(['mal', 'facil', 'a'], 'facil', 'adj', '困难的', 'La ekzameno estis malfacila.', '考试很难。', 'hammer', 'kerno'),
  w(['rapid', 'a'], 'rapid', 'adj', '快的', 'La trajno estas rapida.', '火车很快。', 'bolt', 'kerno'),
  w(['verd', 'a'], 'verd', 'adj', '绿色的', 'La verda stelo estas simbolo de Esperanto.', '绿星是世界语的象征。', 'star', 'socia'),
  w(['inter', 'naci', 'a'], 'naci', 'adj', '国际的', 'Esperanto estas internacia lingvo.', '世界语是国际语言。', 'globe', 'socia'),
  w(['amik', 'a'], 'amik', 'adj', '友好的', 'Ŝi estas tre amika.', '她很友好。', 'people', 'socia'),
  w(['bel', 'a'], 'bel', 'adj', '美丽的', 'Kia bela floro!', '多美的花啊！', 'flower', 'naturo'),
  w(['mal', 'bel', 'a'], 'bel', 'adj', '丑的', 'Tiu konstruaĵo estas malbela.', '那栋建筑很难看。', 'frown', 'naturo'),
  w(['san', 'a'], 'san', 'adj', '健康的', 'Mi estas sana.', '我很健康。', 'heart', 'vivo'),
  w(['mal', 'san', 'a'], 'san', 'adj', '生病的', 'Mia frato estas malsana.', '我弟弟病了。', 'cross', 'vivo'),
  w(['varm', 'a'], 'varm', 'adj', '温暖的', 'La kafo estas varma.', '咖啡是热的。', 'fire', 'vivo'),
  w(['mal', 'varm', 'a'], 'varm', 'adj', '冷的', 'La akvo estas malvarma.', '水是凉的。', 'snow', 'vivo'),
];

// ♣ 动词 -i
const VERBS: WordEntry[] = [
  w(['est', 'i'], 'est', 'verb', '是；存在', 'Mi volas esti feliĉa.', '我想要幸福。', 'check', 'kerno'),
  w(['hav', 'i'], 'hav', 'verb', '有', 'Mi havas du fratojn.', '我有两个兄弟。', 'hand', 'kerno'),
  w(['far', 'i'], 'far', 'verb', '做', 'Kion vi faras?', '你在做什么？', 'hammer', 'kerno'),
  w(['ir', 'i'], 'ir', 'verb', '去', 'Ni iru al la kongreso!', '我们去大会吧！', 'arrow', 'kerno'),
  w(['ven', 'i'], 'ven', 'verb', '来', 'Venu al mi!', '到我这儿来！', 'arrow', 'kerno'),
  w(['vid', 'i'], 'vid', 'verb', '看见', 'Mi vidas la maron.', '我看见了大海。', 'eye', 'kerno'),
  w(['lern', 'i'], 'lern', 'verb', '学习', 'Mi lernas Esperanton.', '我在学世界语。', 'book', 'kerno'),
  w(['skrib', 'i'], 'skrib', 'verb', '写', 'Skribu al mi leteron!', '给我写信吧！', 'pen', 'kerno'),
  w(['leg', 'i'], 'leg', 'verb', '读', 'Mi ŝatas legi librojn.', '我喜欢读书。', 'book', 'kerno'),
  w(['am', 'i'], 'am', 'verb', '爱', 'Mi amas vin.', '我爱你。', 'heart', 'kerno'),
  w(['rapid', 'i'], 'rapid', 'verb', '赶紧', 'Rapidu, la trajno foriras!', '快点，火车要开了！', 'bolt', 'kerno'),
  w(['parol', 'i'], 'parol', 'verb', '说话', 'Ĉu vi parolas Esperanton?', '你会说世界语吗？', 'speech', 'socia'),
  w(['vojaĝ', 'i'], 'vojaĝ', 'verb', '旅行', 'Mi vojaĝos al la kongreso.', '我要去参加大会。', 'train', 'socia'),
  w(['help', 'i'], 'help', 'verb', '帮助', 'Ĉu mi povas helpi vin?', '需要我帮忙吗？', 'hand', 'socia'),
  w(['renkont', 'i'], 'renkont', 'verb', '遇见', 'Mi ĝojas renkonti vin!', '很高兴见到你！', 'people', 'socia'),
  w(['danc', 'i'], 'danc', 'verb', '跳舞', 'Ni dancis la tutan nokton.', '我们跳了一整夜舞。', 'note', 'socia'),
  w(['kant', 'i'], 'kant', 'verb', '唱歌', 'Ni kantu kune!', '我们一起唱吧！', 'note', 'socia'),
  w(['salut', 'i'], 'salut', 'verb', '问候', 'Mi salutas vin, kara amiko.', '向你问好，亲爱的朋友。', 'hand', 'socia'),
  w(['manĝ', 'i'], 'manĝ', 'verb', '吃', 'Ni manĝu kune!', '我们一起吃吧！', 'bread', 'vivo'),
  w(['trink', 'i'], 'trink', 'verb', '喝', 'Ĉu vi volas trinki teon?', '你想喝茶吗？', 'cup', 'vivo'),
  w(['dorm', 'i'], 'dorm', 'verb', '睡觉', 'Mi dormas ok horojn.', '我睡八个小时。', 'bed', 'vivo'),
];

// ♦ 副词 -e
const ADVS: WordEntry[] = [
  w(['bon', 'e'], 'bon', 'adv', '好地', 'Vi parolas bone!', '你说得真好！', 'smile', 'kerno'),
  w(['rapid', 'e'], 'rapid', 'adv', '快地', 'Li kuras rapide.', '他跑得很快。', 'bolt', 'kerno'),
  w(['mal', 'rapid', 'e'], 'rapid', 'adv', '慢地', 'Bonvolu paroli malrapide.', '请说慢一点。', 'snail', 'kerno'),
  w(['oft', 'e'], 'oft', 'adv', '经常', 'Mi ofte legas.', '我经常读书。', 'clock', 'kerno'),
  w(['facil', 'e'], 'facil', 'adv', '容易地', 'Mi facile komprenas vin.', '我很容易就听懂你了。', 'check', 'kerno'),
  w(['cert', 'e'], 'cert', 'adv', '当然；肯定', 'Certe, mi helpos!', '当然，我会帮忙！', 'check', 'kerno'),
  w(['ver', 'e'], 'ver', 'adv', '真的', 'Ĉu vere?', '真的吗？', 'eye', 'kerno'),
  w(['fru', 'e'], 'fru', 'adv', '早', 'Mi ellitiĝas frue.', '我起得很早。', 'sun', 'kerno'),
  w(['mal', 'fru', 'e'], 'fru', 'adv', '晚', 'Pardonu, mi venis malfrue.', '抱歉，我来晚了。', 'moon', 'kerno'),
  w(['feliĉ', 'e'], 'feliĉ', 'adv', '幸好；幸福地', 'Feliĉe, la trajno atendis.', '幸好火车还在等。', 'smile', 'kerno'),
  w(['kun', 'e'], 'kun', 'adv', '一起', 'Ni lernu kune!', '我们一起学吧！', 'people', 'socia'),
  w(['amik', 'e'], 'amik', 'adv', '友好地', 'Li salutis min amike.', '他友好地向我打招呼。', 'people', 'socia'),
  w(['bel', 'e'], 'bel', 'adv', '美丽地', 'Ŝi kantas bele.', '她唱得很美。', 'flower', 'naturo'),
  w(['hejm', 'e'], 'hejm', 'adv', '在家', 'Hodiaŭ mi restas hejme.', '今天我待在家。', 'house', 'vivo'),
];

export const BASE_VOCAB: WordEntry[] = [...NOUNS, ...ADJS, ...VERBS, ...ADVS, ...EXTRA_VOCAB];
export const BUILTIN_VOCAB: WordEntry[] = [...BASE_VOCAB, ...MASTER_VOCAB];
export const VOCAB: WordEntry[] = BUILTIN_VOCAB;

const runtimeMap: Record<string, WordEntry> = Object.fromEntries(BUILTIN_VOCAB.map((v) => [v.id, v]));
export const VOCAB_BY_ID: Record<string, WordEntry> = runtimeMap;

let customList: WordEntry[] = [];

export function registerCustomWords(words: WordEntry[]) {
  // 先清掉旧自定义词，再写入新列表
  for (const old of customList) {
    if (!BUILTIN_VOCAB.some((b) => b.id === old.id)) delete runtimeMap[old.id];
  }
  customList = words;
  for (const w of words) {
    if (!(w.id in runtimeMap)) runtimeMap[w.id] = w;
  }
}

export function getAllVocab(): WordEntry[] {
  return [...BUILTIN_VOCAB, ...customList];
}

export function getWord(id: string): WordEntry {
  const word = runtimeMap[id];
  if (!word) throw new Error(`Unknown word: ${id}`);
  return word;
}

export const ALL_THEMES: Theme[] = ['kerno', 'socia', 'naturo', 'vivo', 'penso', 'afikso'];

export const THEME_ZH: Record<Theme, string> = {
  kerno: '核心',
  socia: '社交旅行',
  naturo: '自然',
  vivo: '生活',
  penso: '思维情感',
  afikso: '词缀派生',
};

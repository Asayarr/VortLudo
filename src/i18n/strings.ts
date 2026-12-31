import type { FontMode, Lang, PartOfSpeech, Theme } from '@/types/game';

export const STRINGS = {
  zh: {
    brandSub: 'ESPERANTA KARTO-LUDO · 世界语小丑牌 v1.6.1',
    startRun: '开始新牌局 (EKI!)',
    startTutorial: '新手教程 (Lernilo)',
    vortaro: '词典图鉴',
    handDemo: '牌型演示',
    enabledThemes: '启用的主题卡包：',
    targetScore: '目标分数',
    currentScore: '当前得分',
    hands: '出牌',
    discards: '弃牌',
    money: '金币',
    deck: '牌堆',
    playHand: '出牌作答 (Space)',
    discard: '弃牌换词 (D)',
    clearSel: '取消选择',
    sortPos: '排序：按词性',
    sortTheme: '排序：按主题',
    dictBtn: '词典 V',
    rankBtn: '牌型 H',
    settingsBtn: '设置',
    homeBtn: '主页',
    shopTitle: 'BUTIKO · 词缀商店',
    shopSub: '买词缀小丑、星球牌升牌型、构词卷轴或词书卡包',
    reroll: '刷新商店',
    nextBlind: '前往盲注路线 ▶',
    blindSelectTitle: 'BLINDO-VOJO · 选择盲注',
    blindSelectSub: '迎战盲注赚赏金与逛商店，或跳过小/大盲注立刻拿走强力标签！',
    fightBlind: '迎战此盲注',
    skipBlind: '跳过换标签',
    bossCannotSkip: 'Boss 不可跳过',
    doneTag: '已通过',
    skippedTag: '已跳过',
    upcomingTag: '待解锁',
    speak: '发音',
    musicOn: '音乐:开',
    musicOff: '音乐:关',
    pinOn: '已置顶',
    pinOff: '置顶',
    fullscreen: '全屏',
    hide: '藏',
    desktopDl: '桌面版',
    topbarHint: '世界语词游 · Ctrl+Alt+H 老板键 · F8 置顶 · F11 全屏',
    topbarHintWeb: '世界语词游 Web 版 · 本地浏览器自动存档 · F11 全屏',
    deckStakeSetup: '牌组与筹码配置',
    chooseDeck: '选择起始牌组',
    chooseStake: '选择筹码难度',
    voucherTitle: '永久优惠券 Kupono（每底注限购 1 枚）',
    startWithConfig: '用此配置开局 (EKI!)',
    vouchersOwned: '已购优惠券',
    // v1.5 新增 key
    trophies: '★ 成就',
    skins: '✦ 装扮',
    challenges: '⚑ 挑战',
    standardMode: '标准牌局',
    challengeMode: '硬核挑战',
    shareCard: '生成战绩卡片',
    downloadPng: '下载 PNG',
    copyImage: '复制图片',
    achievementsTitle: 'TROFEOJ · 成就殿堂',
    skinsTitle: 'VESTARO · 柴门霍夫换装',
    equipped: '已装备',
    equip: '装备',
    locked: '未解锁',
    startChallenge: '开启挑战 (EKI!)',
    challengeCleared: '已通关',
    langBadge: '中文',
    noShopJokersHint: '本挑战规则禁止商店出现小丑牌',
    blindTimeLimit: '限时作答',
    victoryTitle: 'VENKO! 通关胜利',
    gameoverTitle: 'FINO · 牌局结束',
    newAchievement: '★ 解锁新成就',
    runSummary: '本局战绩总结',
    switchDeckStake: '切换牌组 / 筹码',
    // v1.6 新增 key
    spectralPackHint: '先选下方 1 张词卡（或直接发动全局秘典），再点上方幽灵秘典释放高风险奇迹！',
    endlessBadge: '∞ 无尽模式',
    handDragHint: '支持拖拽手牌调整计分顺序',
    blueSealTriggered: '● 蓝蜡封触发',
    // v1.7 字体模式
    fontSetting: '界面字体（像素 / 混排 / 清晰）',
    fontSettingHint: '英文与世界语看着别扭？切到「正文清晰」或「全界面清晰」',
    fontToggleTitle: '切换字体：像素 → 混排 → 清晰',
  },
  en: {
    brandSub: 'ESPERANTA KARTO-LUDO · Esperanto Poker Roguelike v1.6.1',
    startRun: 'Start New Run (EKI!)',
    startTutorial: 'Tutorial (Lernilo)',
    vortaro: 'Dictionary',
    handDemo: 'Hand Ranks',
    enabledThemes: 'Enabled Theme Packs:',
    targetScore: 'Target Score',
    currentScore: 'Current Score',
    hands: 'Hands',
    discards: 'Discards',
    money: 'Gold',
    deck: 'Deck',
    playHand: 'Play Hand (Space)',
    discard: 'Discard (D)',
    clearSel: 'Clear',
    sortPos: 'Sort: POS',
    sortTheme: 'Sort: Theme',
    dictBtn: 'Dict V',
    rankBtn: 'Hands H',
    settingsBtn: 'Settings',
    homeBtn: 'Home',
    shopTitle: 'BUTIKO · Affix Shop',
    shopSub: 'Buy affix jokers, planet upgrades, word scrolls, or booster packs',
    reroll: 'Reroll Shop',
    nextBlind: 'To Blind Path ▶',
    blindSelectTitle: 'BLINDO-VOJO · Choose Blind',
    blindSelectSub: 'Fight blinds for gold and shop visits, or skip Small/Big blinds for instant tags!',
    fightBlind: 'Fight Blind',
    skipBlind: 'Skip for Tag',
    bossCannotSkip: 'Boss cannot be skipped',
    doneTag: 'Cleared',
    skippedTag: 'Skipped',
    upcomingTag: 'Upcoming',
    speak: 'Speak',
    musicOn: 'BGM:On',
    musicOff: 'BGM:Off',
    pinOn: 'Pinned',
    pinOff: 'Pin',
    fullscreen: 'Full',
    hide: 'Hide',
    desktopDl: 'Desktop',
    topbarHint: 'VortLudo · Ctrl+Alt+H Boss Key · F8 Pin · F11 Fullscreen',
    topbarHintWeb: 'VortLudo Web · Local Browser Autosave · F11 Fullscreen',
    deckStakeSetup: 'Deck & Stake Setup',
    chooseDeck: 'Choose Starter Deck',
    chooseStake: 'Choose Stake Difficulty',
    voucherTitle: 'Permanent Vouchers Kupono (1 per Ante)',
    startWithConfig: 'Start With Setup (EKI!)',
    vouchersOwned: 'Owned Vouchers',
    // v1.5 new keys
    trophies: '★ Trophies',
    skins: '✦ Skins',
    challenges: '⚑ Challenges',
    standardMode: 'Standard Run',
    challengeMode: 'Challenges',
    shareCard: 'Share Run Card',
    downloadPng: 'Download PNG',
    copyImage: 'Copy Image',
    achievementsTitle: 'TROFEOJ · Achievements',
    skinsTitle: 'VESTARO · Zamenhof Wardrobe',
    equipped: 'Equipped',
    equip: 'Equip',
    locked: 'Locked',
    startChallenge: 'Start Challenge (EKI!)',
    challengeCleared: 'Cleared',
    langBadge: 'EN',
    noShopJokersHint: 'Shop jokers are disabled in this challenge',
    blindTimeLimit: 'Timed Quiz',
    victoryTitle: 'VENKO! Victory',
    gameoverTitle: 'FINO · Game Over',
    newAchievement: '★ Achievement Unlocked',
    runSummary: 'Run Summary',
    switchDeckStake: 'Switch Deck / Stake',
    // v1.6 new keys
    spectralPackHint: 'Pick 1 preview card below (or cast a global Spectral) to unleash high-risk endgame power!',
    endlessBadge: '∞ ENDLESS',
    handDragHint: 'Drag cards to reorder scoring',
    blueSealTriggered: '● Blue Seal Triggered',
    // v1.7 font mode
    fontSetting: 'Font Style (Pixel / Hybrid / Clean)',
    fontSettingHint: 'Pixel text hard to read? Try Hybrid or Clean Sans',
    fontToggleTitle: 'Switch font: Pixel → Hybrid → Clean',
  },
  eo: {
    brandSub: 'ESPERANTA KARTO-LUDO · v1.6.1',
    startRun: 'NOVA LUDO (EKI!)',
    startTutorial: 'Lernilo (Gvidilo)',
    vortaro: 'Vortaro',
    handDemo: 'Kombinoj',
    enabledThemes: 'Aktivaj kartpakoj:',
    targetScore: 'Celo',
    currentScore: 'Poentoj',
    hands: 'Manoj',
    discards: 'Forĵetoj',
    money: 'Oro',
    deck: 'Kartaro',
    playHand: 'Ludi (Space)',
    discard: 'Forĵeti (D)',
    clearSel: 'Malŝalti',
    sortPos: 'Ordigo: Speco',
    sortTheme: 'Ordigo: Temo',
    dictBtn: 'Vortaro V',
    rankBtn: 'Kombinoj H',
    settingsBtn: 'Agordoj',
    homeBtn: 'Hejmo',
    shopTitle: 'BUTIKO · Afiksa Butiko',
    shopSub: 'Aĉetu ĵokerojn, planedojn, rulaĵojn aŭ vortpakojn',
    reroll: 'Refreŝigi',
    nextBlind: 'Al Blindo-Vojo ▶',
    blindSelectTitle: 'BLINDO-VOJO · Elektu Blindon',
    blindSelectSub: 'Batalu por gajni oron, aŭ preterpasu por ricevi potencan etikedon!',
    fightBlind: 'Batalu!',
    skipBlind: 'Preterpasi',
    bossCannotSkip: 'Ĉefo ne preterpasebla',
    doneTag: 'Venkita',
    skippedTag: 'Preterpasita',
    upcomingTag: 'Venonta',
    speak: 'Aŭdi',
    musicOn: 'Muziko:Ŝalt',
    musicOff: 'Muziko:Mal',
    pinOn: 'Supre',
    pinOff: 'Fiksi',
    fullscreen: 'Plenekr',
    hide: 'Kaŝi',
    desktopDl: 'Labortablo',
    topbarHint: 'VortLudo · Ctrl+Alt+H Kaŝi · F8 Fiksi · F11 Plenekrano',
    topbarHintWeb: 'VortLudo Retpaĝa Versio · Loka retumila konservo · F11 Plenekrano',
    deckStakeSetup: 'Kartaro kaj Veto',
    chooseDeck: 'Elektu Kartaron',
    chooseStake: 'Elektu Veton',
    voucherTitle: 'Porĉiamaj Kuponoj (1 por ĉiu Ante)',
    startWithConfig: 'Komenci per ĉi tiu agordo (EKI!)',
    vouchersOwned: 'Posedataj kuponoj',
    // v1.5 novaj ŝlosiloj
    trophies: '★ Trofeoj',
    skins: '✦ Vestoj',
    challenges: '⚑ Defioj',
    standardMode: 'Norma Ludo',
    challengeMode: 'Defia Reĝimo',
    shareCard: 'Rezulta Karto',
    downloadPng: 'Elŝuti PNG',
    copyImage: 'Kopii Bildon',
    achievementsTitle: 'TROFEOJ · Atingoj',
    skinsTitle: 'VESTARO · Zamenhof-Vestoj',
    equipped: 'Portata',
    equip: 'Porti',
    locked: 'Ŝlosita',
    startChallenge: 'Komenci Defion (EKI!)',
    challengeCleared: 'Venkita',
    langBadge: 'EO',
    noShopJokersHint: 'Ĵokeroj ne aperas en butiko dum ĉi tiu defio',
    blindTimeLimit: 'Tempolimo',
    victoryTitle: 'VENKO! Plena Venko',
    gameoverTitle: 'FINO · Ludo Finita',
    newAchievement: '★ Nova Trofeo',
    runSummary: 'Resumo de la Ludo',
    switchDeckStake: 'Ŝanĝi Kartaron / Veton',
    // v1.6 novaj ŝlosiloj
    spectralPackHint: 'Elektu 1 karton sube (aŭ uzu tutan spektron) por liberigi alt-riskan potencon!',
    endlessBadge: '∞ SENFINA',
    handDragHint: 'Trenu kartojn por reordigi',
    blueSealTriggered: '● Blua Sigelo Aktivigita',
    // v1.7 tiparo
    fontSetting: 'Tiparo (Piksela / Miksita / Klara)',
    fontSettingHint: 'Ĉu pikseloj malfacile legeblas? Provu Miksitan aŭ Klaran',
    fontToggleTitle: 'Ŝanĝi tiparon: Piksela → Miksita → Klara',
  },
} as const;

export type StringKey = keyof typeof STRINGS.zh;

export function tr(lang: Lang, key: StringKey): string {
  return STRINGS[lang][key];
}

export function nextLang(lang: Lang): Lang {
  if (lang === 'zh') return 'en';
  if (lang === 'en') return 'eo';
  return 'zh';
}

export const FONT_MODES: readonly FontMode[] = ['pixel', 'hybrid', 'clean'];

export function nextFontMode(mode: FontMode): FontMode {
  if (mode === 'pixel') return 'hybrid';
  if (mode === 'hybrid') return 'clean';
  return 'pixel';
}

const FONT_MODE_SHORT: Record<Lang, Record<FontMode, string>> = {
  zh: { pixel: '像素', hybrid: '混排', clean: '清晰' },
  en: { pixel: 'Pixel', hybrid: 'Hybrid', clean: 'Clean' },
  eo: { pixel: 'Piks', hybrid: 'Miks', clean: 'Klara' },
};

const FONT_MODE_LABEL: Record<Lang, Record<FontMode, string>> = {
  zh: { pixel: '复古像素', hybrid: '正文清晰', clean: '全界面清晰' },
  en: { pixel: 'Pixel', hybrid: 'Hybrid', clean: 'Clean Sans' },
  eo: { pixel: 'Piksela', hybrid: 'Miksita', clean: 'Klara' },
};

const FONT_MODE_DESC: Record<Lang, Record<FontMode, string>> = {
  zh: {
    pixel: '全站复古像素字，原汁原味的 Balatro 牌桌氛围',
    hybrid: '标题与按钮保留像素风，词卡 / 答题 / 词典正文换成清晰无衬线',
    clean: '全界面清晰无衬线，英文与世界语 ĉ ĝ ĥ ĵ ŝ ŭ 阅读零别扭',
  },
  en: {
    pixel: 'Retro pixel font everywhere, the classic Balatro table vibe',
    hybrid: 'Pixel titles & buttons, clean sans for cards, quizzes and dictionary',
    clean: 'Clean sans-serif everywhere, easy on English and ĉ ĝ ĥ ĵ ŝ ŭ',
  },
  eo: {
    pixel: 'Retroa piksela tiparo ĉie, klasika Balatro-etoso',
    hybrid: 'Pikselaj titoloj kaj butonoj, klara tiparo por kartoj kaj vortaro',
    clean: 'Klara senserifa tiparo ĉie, facile legebla ĉ ĝ ĥ ĵ ŝ ŭ',
  },
};

const FONT_MODE_TOAST: Record<Lang, Record<FontMode, string>> = {
  zh: {
    pixel: '字体已切换：复古像素',
    hybrid: '字体已切换：正文清晰（标题保留像素）',
    clean: '字体已切换：全界面清晰',
  },
  en: {
    pixel: 'Font: Pixel (retro)',
    hybrid: 'Font: Hybrid (clean body text)',
    clean: 'Font: Clean Sans everywhere',
  },
  eo: {
    pixel: 'Tiparo: Piksela',
    hybrid: 'Tiparo: Miksita (klara teksto)',
    clean: 'Tiparo: Klara ĉie',
  },
};

export function fontModeShort(lang: Lang, mode: FontMode): string {
  return FONT_MODE_SHORT[lang][mode];
}

export function fontModeLabel(lang: Lang, mode: FontMode): string {
  return FONT_MODE_LABEL[lang][mode];
}

export function fontModeDesc(lang: Lang, mode: FontMode): string {
  return FONT_MODE_DESC[lang][mode];
}

export function fontModeToast(lang: Lang, mode: FontMode): string {
  return FONT_MODE_TOAST[lang][mode];
}

const THEME_LABELS: Record<Lang, Record<Theme, string>> = {
  zh: {
    kerno: '核心',
    socia: '社交旅行',
    naturo: '自然',
    vivo: '生活',
    penso: '思维情感',
    afikso: '词缀派生',
  },
  en: {
    kerno: 'Core',
    socia: 'Social & Travel',
    naturo: 'Nature',
    vivo: 'Daily Life',
    penso: 'Mind & Feeling',
    afikso: 'Affixes',
  },
  eo: {
    kerno: 'Kerno',
    socia: 'Socia & Vojaĝo',
    naturo: 'Naturo',
    vivo: 'Vivo',
    penso: 'Penso & Sento',
    afikso: 'Afiksoj',
  },
};

export function themeLabel(lang: Lang, theme: Theme): string {
  return THEME_LABELS[lang][theme];
}

const POS_LABELS: Record<Lang, Record<PartOfSpeech, string>> = {
  zh: {
    noun: '♠ 名词 -o',
    adj: '♥ 形容词 -a',
    verb: '♣ 动词 -i',
    adv: '♦ 副词 -e',
  },
  en: {
    noun: '♠ Noun -o',
    adj: '♥ Adj -a',
    verb: '♣ Verb -i',
    adv: '♦ Adv -e',
  },
  eo: {
    noun: '♠ Substantivo -o',
    adj: '♥ Adjektivo -a',
    verb: '♣ Verbo -i',
    adv: '♦ Adverbo -e',
  },
};

export function posLabel(lang: Lang, pos: PartOfSpeech): string {
  return POS_LABELS[lang][pos];
}

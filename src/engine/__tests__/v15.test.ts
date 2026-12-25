import { describe, expect, it } from 'vitest';
import { BUILTIN_VOCAB, ALL_THEMES, getWord } from '@/data/vocab';
import { VOCAB_I18N, getWordEn, getWordEoDef, getWordMeaning } from '@/data/vocabI18n';
import { STRINGS, nextLang, posLabel, themeLabel, tr, type StringKey } from '@/i18n/strings';
import { ACHIEVEMENTS, ACHIEVEMENT_BY_ID, isValidAchievementId } from '@/data/achievements';
import {
  DEFAULT_ZAMENHOF_SKIN,
  ZAMENHOF_PALETTE,
  ZAMENHOF_SKINS,
  ZAMENHOF_SKIN_BY_ID,
  buildZamenhofSkinGrid,
  isValidZamenhofSkinId,
  type ZamenhofMood,
} from '@/data/zamenhofSkins';
import { CHALLENGES, CHALLENGE_BY_ID, buildChallengeDeck, isValidChallengeId } from '@/data/challenges';
import { JOKERS } from '@/data/jokers';
import { CORRELATIVES } from '@/data/correlatives';
import { evaluateAchievements, getUnlockedSkins, isSkinUnlocked } from '../achievements';
import { generateQuestion } from '../quiz';
import { defaultSave, parseSave } from '../saveSchema';
import { getBlind } from '../blinds';
import {
  blindForRun,
  getBaseDiscards,
  getBaseHands,
  getHandSize,
  getMaxJokers,
  useGameStore,
} from '../runStore';
import type {
  AchievementId,
  ChallengeId,
  Lang,
  PartOfSpeech,
  SaveData,
  SrsRecord,
  StarterDeckId,
  WordEntry,
  ZamenhofSkinId,
} from '@/types/game';

const CJK_RE = /[\u4e00-\u9fff]/;
const EMOJI_RE = /\p{Emoji_Presentation}/u;

function seededRng(seed = 150): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

function makeMasteredSrs(count: number): Record<string, SrsRecord> {
  const srs: Record<string, SrsRecord> = {};
  for (let i = 0; i < count; i++) {
    const id = BUILTIN_VOCAB[i].id;
    srs[id] = {
      wordId: id,
      ease: 2.6,
      intervalDays: 8,
      reps: 3,
      lapses: 0,
      due: Date.now() + 86400000,
      seen: 3,
      correct: 3,
    };
  }
  return srs;
}

describe('v1.5.0 词库国际化 (VOCAB_I18N) 与三语 Strings 验收', () => {
  it('全部内置词在 VOCAB_I18N 中均有合法 en 与 eoDef（无中文、非空、非自指、零彩色 Emoji）', () => {
    expect(BUILTIN_VOCAB.length).toBeGreaterThanOrEqual(799);
    const missing: string[] = [];
    const badEn: string[] = [];
    const badEoDef: string[] = [];

    for (const w of BUILTIN_VOCAB) {
      const entry = VOCAB_I18N[w.id];
      if (!entry) {
        missing.push(w.id);
        continue;
      }
      const en = entry.en.trim();
      const eoDef = entry.eoDef.trim();
      if (en.length < 2 || CJK_RE.test(en) || EMOJI_RE.test(en)) {
        badEn.push(`${w.id}: ${en}`);
      }
      if (
        eoDef.length < 4 ||
        CJK_RE.test(eoDef) ||
        EMOJI_RE.test(eoDef) ||
        eoDef.toLowerCase() === w.eo.toLowerCase()
      ) {
        badEoDef.push(`${w.id}: ${eoDef}`);
      }
    }

    expect(missing).toEqual([]);
    expect(badEn).toEqual([]);
    expect(badEoDef).toEqual([]);

    const domo = getWord('domo');
    expect(getWordMeaning(domo, 'zh')).toBe(domo.zh);
    expect(getWordMeaning(domo, 'en')).toBe(getWordEn(domo));
    expect(getWordMeaning(domo, 'eo')).toBe(getWordEoDef(domo));
    expect(CJK_RE.test(getWordEn(domo))).toBe(false);
    expect(CJK_RE.test(getWordEoDef(domo))).toBe(false);

    // 自定义词缺省 en/eoDef 时安全回退到 zh
    const custom: WordEntry = {
      id: 'testvorto',
      eo: 'testvorto',
      parts: ['test', 'vort', 'o'],
      root: 'vort',
      pos: 'noun',
      zh: '测试词',
      exEo: 'Jen testvorto.',
      exZh: '这是一个测试词。',
      icon: 'book',
      theme: 'kerno',
      custom: true,
    };
    expect(getWordMeaning(custom, 'en')).toBe('测试词');
    expect(getWordMeaning(custom, 'eo')).toBe('测试词');
  });

  it('三语 STRINGS key 完全对齐、零彩色 Emoji，且 nextLang / themeLabel / posLabel 准确', () => {
    const zhKeys = Object.keys(STRINGS.zh).sort();
    const enKeys = Object.keys(STRINGS.en).sort();
    const eoKeys = Object.keys(STRINGS.eo).sort();

    expect(enKeys).toEqual(zhKeys);
    expect(eoKeys).toEqual(zhKeys);

    for (const lang of ['zh', 'en', 'eo'] as Lang[]) {
      for (const key of zhKeys as StringKey[]) {
        const val = tr(lang, key);
        expect(val.trim().length).toBeGreaterThan(0);
        expect(EMOJI_RE.test(val)).toBe(false);
      }
    }

    expect(nextLang('zh')).toBe('en');
    expect(nextLang('en')).toBe('eo');
    expect(nextLang('eo')).toBe('zh');

    for (const theme of ALL_THEMES) {
      expect(themeLabel('zh', theme).length).toBeGreaterThan(0);
      expect(CJK_RE.test(themeLabel('en', theme))).toBe(false);
      expect(CJK_RE.test(themeLabel('eo', theme))).toBe(false);
    }

    const posList: PartOfSpeech[] = ['noun', 'adj', 'verb', 'adv'];
    for (const pos of posList) {
      expect(posLabel('zh', pos).length).toBeGreaterThan(0);
      expect(CJK_RE.test(posLabel('en', pos))).toBe(false);
      expect(CJK_RE.test(posLabel('eo', pos))).toBe(false);
    }
  });
});

describe('v1.5.0 三语出题引擎 (quiz.ts · 无盲听)', () => {
  const derivedWord = getWord('lernejo'); // lern + ej + o
  const simpleWord = getWord('domo');

  it('zh / en / eo 四种题型均准确生成且无中文泄漏与盲听题型', () => {
    const modes = ['eo2zh', 'zh2eo', 'affix', 'tf'] as const;

    // 1. 中文保持既有行为
    const zhEo2Zh = generateQuestion('q1', simpleWord, BUILTIN_VOCAB, 'eo2zh', seededRng(1), 0, 'zh');
    expect(zhEo2Zh.prompt).toBe('domo');
    expect(zhEo2Zh.options[zhEo2Zh.correctIndex]).toBe('房子');
    expect(zhEo2Zh.subPrompt).toContain('中文释义');

    const zhTf = generateQuestion('q2', simpleWord, BUILTIN_VOCAB, 'tf', seededRng(2), 5000, 'zh');
    expect(zhTf.options).toEqual(['Vera · 真的', 'Malvera · 假的']);
    expect(zhTf.timeLimitMs).toBe(5000);

    // 2. 英文模式四题型均使用英文释义且无中文
    for (const mode of modes) {
      const target = mode === 'affix' ? derivedWord : simpleWord;
      const q = generateQuestion(`en_${mode}`, target, BUILTIN_VOCAB, mode, seededRng(11), 6000, 'en');
      expect(q.mode).toBe(mode);
      expect(q.timeLimitMs).toBe(6000);
      expect(CJK_RE.test(q.prompt)).toBe(false);
      expect(CJK_RE.test(q.subPrompt ?? '')).toBe(false);
      for (const opt of q.options) expect(CJK_RE.test(opt)).toBe(false);
      if (mode === 'tf') {
        expect(q.options).toEqual(['Vera · True', 'Malvera · False']);
      } else {
        expect(q.options).toHaveLength(4);
        expect(new Set(q.options).size).toBe(4);
      }
      if (mode === 'eo2zh') {
        expect(q.prompt).toBe(target.eo);
        expect(q.options[q.correctIndex]).toBe(getWordEn(target));
      } else if (mode === 'zh2eo') {
        expect(q.prompt).toBe(getWordEn(target));
        expect(q.options[q.correctIndex]).toBe(target.eo);
      } else if (mode === 'affix') {
        expect(q.prompt).toContain(getWordEn(target));
        expect(q.options[q.correctIndex]).toBe(target.eo);
      }
    }

    // 3. 纯世界语模式四题型均使用 eoDef 且无中文
    for (const mode of modes) {
      const target = mode === 'affix' ? derivedWord : simpleWord;
      const q = generateQuestion(`eo_${mode}`, target, BUILTIN_VOCAB, mode, seededRng(22), 0, 'eo');
      expect(q.mode).toBe(mode);
      expect(CJK_RE.test(q.prompt)).toBe(false);
      expect(CJK_RE.test(q.subPrompt ?? '')).toBe(false);
      for (const opt of q.options) expect(CJK_RE.test(opt)).toBe(false);
      if (mode === 'tf') {
        expect(q.options).toEqual(['Vera', 'Malvera']);
      } else {
        expect(q.options).toHaveLength(4);
        expect(new Set(q.options).size).toBe(4);
      }
      if (mode === 'eo2zh') {
        expect(q.options[q.correctIndex]).toBe(getWordEoDef(target));
      } else if (mode === 'zh2eo') {
        expect(q.prompt).toBe(getWordEoDef(target));
        expect(q.options[q.correctIndex]).toBe(target.eo);
      } else if (mode === 'affix') {
        expect(q.prompt).toContain(getWordEoDef(target));
        expect(q.options[q.correctIndex]).toBe(target.eo);
      }
    }
  });
});

describe('v1.5.0 24 项成就与 8 款柴门霍夫皮肤系统', () => {
  it('24 项成就目录完整、无彩色 Emoji，触发逻辑全面准确', () => {
    expect(ACHIEVEMENTS).toHaveLength(24);
    const idSet = new Set(ACHIEVEMENTS.map((a) => a.id));
    expect(idSet.size).toBe(24);

    for (const a of ACHIEVEMENTS) {
      expect(isValidAchievementId(a.id)).toBe(true);
      expect(ACHIEVEMENT_BY_ID[a.id]).toBe(a);
      const joined = `${a.glyph}${a.zh}${a.en}${a.eo}${a.descZh}${a.descEn}${a.descEo}`;
      expect(EMOJI_RE.test(joined)).toBe(false);
    }
    expect(isValidAchievementId('nope')).toBe(false);

    // 基础空存档不误触发
    const baseSave = defaultSave();
    expect(evaluateAchievements({ save: baseSave })).toEqual([]);

    // 单局事件触发：首破盲注 + 通关 + 金筹码 + 词根大满贯 + 单手 20k + $50 + 10 连全对 + 碎玻璃 + 5 包 + 3 券 + KS 志愿者 + 挑战通关
    const bigRun = evaluateAchievements({
      save: baseSave,
      run: {
        blindCleared: true,
        wonRun: true,
        stakeId: 'ora',
        challengeId: 'ks-maratono',
        challengeCleared: true,
        lastRankId: 'radika4',
        lastHandTotal: 25000,
        money: 55,
        perfectStreak: 10,
        glassBrokenCount: 1,
        packsBought: 5,
        vouchersCount: 3,
        jokers: ['ks-volontulo'],
      },
    });
    expect(bigRun).toEqual(
      expect.arrayContaining<AchievementId>([
        'first-blood',
        'first-win',
        'ora-champ',
        'radika4-boom',
        'big-hand-1k',
        'big-hand-5k',
        'big-hand-20k',
        'rich-50',
        'streak-10',
        'glass-shatter',
        'pack-addict',
        'voucher-hoarder',
        'ks-spirit',
        'challenge-1',
      ]),
    );

    // 反义对决
    const antonymUnlock = evaluateAchievements({
      save: baseSave,
      run: { lastRankId: 'kontrau', lastHandTotal: 200 },
    });
    expect(antonymUnlock).toContain('antonym-master');

    // 历史存档补发：牌组收集、全小丑、熟记词数、45 关联词、5 挑战、历史最高单手
    const allDecks: StarterDeckId[] = ['verda', 'afiksa', 'vitra', 'radika', 'ks', 'malpeza'];
    const richSave: SaveData = {
      ...baseSave,
      stats: { ...baseSave.stats, bestHand: 6000 },
      deckClears: Object.fromEntries(allDecks.map((d) => [d, ['blanka']])) as SaveData['deckClears'],
      seenJokers: JOKERS.map((j) => j.id),
      seenVouchers: ['ora-banko', 'granda-mano', 'ekstra-ludo', 'ekstra-forjeto', 'butika-rabato'],
      srs: makeMasteredSrs(200),
      correlativeMastery: CORRELATIVES.map((c) => c.id),
      challengeClears: ['vitra-kanono', 'sen-jokero', 'mal-mondo', 'rigida-turo', 'ora-bankisto'],
    };
    const backfilled = evaluateAchievements({ save: richSave });
    expect(backfilled).toEqual(
      expect.arrayContaining<AchievementId>([
        'first-win',
        'deck-collector',
        'all-decks',
        'big-hand-1k',
        'big-hand-5k',
        'voucher-hoarder',
        'joker-half',
        'joker-all',
        'words-50',
        'words-200',
        'corr-half',
        'corr-all',
        'ks-spirit',
        'challenge-1',
        'challenge-5',
      ]),
    );
    expect(backfilled).not.toContain('big-hand-20k');

    // 已解锁成就不会重复返回
    const secondPass = evaluateAchievements({
      save: { ...richSave, achievements: backfilled },
    });
    expect(secondPass).toEqual([]);
  });

  it('8 款柴门霍夫皮肤均输出严格 24×24 合法调色板像素网格，解锁与切换严格校验', () => {
    expect(ZAMENHOF_SKINS).toHaveLength(8);
    expect(DEFAULT_ZAMENHOF_SKIN).toBe('classic');

    const moods: ZamenhofMood[] = ['idle', 'happy', 'thinking', 'oops'];
    for (const skin of ZAMENHOF_SKINS) {
      expect(isValidZamenhofSkinId(skin.id)).toBe(true);
      expect(ZAMENHOF_SKIN_BY_ID[skin.id]).toBe(skin);
      expect(EMOJI_RE.test(`${skin.zh}${skin.en}${skin.eo}${skin.descZh}${skin.descEn}${skin.descEo}`)).toBe(false);

      for (const mood of moods) {
        for (const blink of [false, true]) {
          for (const talk of [false, true]) {
            const grid = buildZamenhofSkinGrid(skin.id, mood, blink, talk);
            expect(grid).toHaveLength(24);
            for (const row of grid) {
              expect(row).toHaveLength(24);
              for (const ch of row) {
                if (ch !== '.') {
                  expect(ZAMENHOF_PALETTE[ch], `skin=${skin.id} char=${ch}`).toBeDefined();
                }
              }
            }
          }
        }
      }
    }

    expect(isValidZamenhofSkinId('nonexistent')).toBe(false);
    expect(isSkinUnlocked('classic', [])).toBe(true);
    expect(isSkinUnlocked('crown', [])).toBe(false);
    expect(isSkinUnlocked('crown', ['first-win'])).toBe(true);
    expect(isSkinUnlocked('cyber', ['challenge-1'])).toBe(true);
    expect(getUnlockedSkins([])).toEqual(['classic']);
    expect(getUnlockedSkins(['first-win', 'challenge-1'])).toEqual(
      expect.arrayContaining<ZamenhofSkinId>(['classic', 'crown', 'cyber']),
    );

    // runStore 切换皮肤：未解锁拒绝，已解锁允许
    useGameStore.setState((s) => ({
      save: { ...s.save, achievements: [], zamenhofSkin: 'classic' },
    }));
    useGameStore.getState().setZamenhofSkin('crown');
    expect(useGameStore.getState().save.zamenhofSkin).toBe('classic');

    useGameStore.setState((s) => ({
      save: { ...s.save, achievements: ['first-win'], zamenhofSkin: 'classic' },
    }));
    useGameStore.getState().setZamenhofSkin('crown');
    expect(useGameStore.getState().save.zamenhofSkin).toBe('crown');
  });
});

describe('v1.5.0 10 大硬核挑战与状态机端到端验收', () => {
  it('10 关硬核挑战配置无彩色 Emoji，牌库构建各具特色且合法', () => {
    expect(CHALLENGES).toHaveLength(10);
    let seq = 0;
    const nextUid = () => `ch_${seq++}`;

    for (const c of CHALLENGES) {
      expect(isValidChallengeId(c.id)).toBe(true);
      expect(CHALLENGE_BY_ID[c.id]).toBe(c);
      const text = `${c.glyph}${c.eo}${c.zh}${c.en}${c.taglineZh}${c.taglineEn}${c.taglineEo}${c.descZh}${c.descEn}${c.descEo}`;
      expect(EMOJI_RE.test(text)).toBe(false);

      const deck = buildChallengeDeck(c.id, BUILTIN_VOCAB, [...ALL_THEMES], nextUid, seededRng(seq + 7));
      expect(deck.length).toBeGreaterThanOrEqual(16);
      expect(new Set(deck.map((card) => card.uid)).size).toBe(deck.length);
      for (const card of deck) {
        expect(getWord(card.wordId).id).toBe(card.wordId);
      }
    }

    // 针对代表性挑战检查特殊牌库规则
    const glassDeck = buildChallengeDeck('vitra-kanono', BUILTIN_VOCAB, [...ALL_THEMES], nextUid, seededRng(1));
    expect(glassDeck).toHaveLength(20);
    expect(glassDeck.every((c) => c.enhancement === 'glass')).toBe(true);

    const malDeck = buildChallengeDeck('mal-mondo', BUILTIN_VOCAB, [...ALL_THEMES], nextUid, seededRng(2));
    expect(malDeck).toHaveLength(24);
    expect(malDeck.filter((c) => getWord(c.wordId).parts[0] === 'mal').length).toBeGreaterThanOrEqual(8);

    const goldDeck = buildChallengeDeck('ora-bankisto', BUILTIN_VOCAB, [...ALL_THEMES], nextUid, seededRng(3));
    expect(goldDeck).toHaveLength(28);
    expect(goldDeck.filter((c) => c.enhancement === 'gold')).toHaveLength(8);

    const affixDeck = buildChallengeDeck('afiksa-fabriko', BUILTIN_VOCAB, [...ALL_THEMES], nextUid, seededRng(4));
    expect(affixDeck).toHaveLength(28);
    expect(affixDeck.every((c) => getWord(c.wordId).parts.length >= 3)).toBe(true);

    const fourFamDeck = buildChallengeDeck('kvar-vortoj', BUILTIN_VOCAB, [...ALL_THEMES], nextUid, seededRng(5));
    expect(fourFamDeck).toHaveLength(16);
    const rootCounts = new Map<string, number>();
    for (const c of fourFamDeck) {
      const r = getWord(c.wordId).root;
      rootCounts.set(r, (rootCounts.get(r) ?? 0) + 1);
    }
    expect(rootCounts.size).toBe(4);
    expect([...rootCounts.values()].every((n) => n === 4)).toBe(true);
  });

  it('startChallenge 规则全面生效（无丑独行、铁壁零弃、黄金银行家、极简十六牌、闪电快答、十王车轮战）', () => {
    // 1. sen-jokero：小丑槽严锁 0（优惠券也不可破除），商店无小丑
    expect(getMaxJokers('verda', ['jokera-krono'], 'sen-jokero')).toBe(0);
    useGameStore.getState().startChallenge('sen-jokero');
    let st = useGameStore.getState();
    expect(st.challengeId).toBe('sen-jokero');
    expect(st.money).toBe(10);
    expect(st.vouchers).toEqual(['brileto-beno', 'stela-observatorio']);
    useGameStore.setState({ phase: 'round_clear' });
    useGameStore.getState().openShop();
    expect(useGameStore.getState().shop?.jokers).toEqual([]);

    // 2. rigida-turo：弃牌恒锁 0
    expect(getBaseDiscards('verda', 'blanka', ['ekstra-forjeto'], 'rigida-turo')).toBe(0);
    useGameStore.getState().startChallenge('rigida-turo');
    useGameStore.getState().startCurrentBlind();
    expect(useGameStore.getState().discardsLeft).toBe(0);
    expect(useGameStore.getState().handsLeft).toBe(5);

    // 3. ora-bankisto：盲注无赏金、开局 $16、刷新 +$1
    useGameStore.getState().startChallenge('ora-bankisto');
    st = useGameStore.getState();
    expect(st.money).toBe(16);
    expect(st.blind.reward).toBe(0);
    expect(blindForRun(3, 2, 'blanka', undefined, 'ora-bankisto').reward).toBe(0);
    useGameStore.setState({ phase: 'round_clear' });
    useGameStore.getState().openShop();
    expect(useGameStore.getState().shop?.rerollCost).toBe(4);

    // 4. kvar-vortoj：手牌 6、出牌 3、弃牌 2、目标 ×1.25
    expect(getHandSize('verda', [], 'kvar-vortoj')).toBe(6);
    expect(getBaseHands('verda', [], 'kvar-vortoj')).toBe(3);
    expect(getBaseDiscards('verda', 'blanka', [], 'kvar-vortoj')).toBe(2);
    expect(blindForRun(1, 0, 'blanka', undefined, 'kvar-vortoj').target).toBe(
      Math.round(getBlind(1, 0, 'blanka').target * 1.25),
    );

    // 5. rapida-fulmo：全局限时 5500ms（即使面对 6000ms 疾风者 Boss 也取较小值 5500ms）
    useGameStore.getState().startChallenge('rapida-fulmo');
    useGameStore.setState({ blindIndex: 2, runBossOrder: ['rapida'] });
    useGameStore.getState().startCurrentBlind();
    const h = useGameStore.getState().hand;
    useGameStore.getState().toggleSelect(h[0].uid);
    useGameStore.getState().startPlay();
    expect(useGameStore.getState().quiz?.questions[0].timeLimitMs).toBe(5500);

    // 6. boss-ganto：固定 Boss 顺序 + 目标 ×1.20
    useGameStore.getState().startChallenge('boss-ganto');
    expect(useGameStore.getState().runBossOrder).toEqual(CHALLENGE_BY_ID['boss-ganto'].rules.forcedBossOrder);
    expect(useGameStore.getState().blind.target).toBe(Math.round(getBlind(1, 0, 'blanka').target * 1.2));
  });

  it('挑战通关写入 challengeClears、不污染 deckClears、生成战报快照并解锁成就与赛博皮肤；战败与重开重置正确', () => {
    useGameStore.setState((s) => ({
      save: { ...s.save, achievements: [], challengeClears: [], deckClears: {} },
    }));
    useGameStore.getState().startChallenge('vitra-kanono');
    useGameStore.setState({
      phase: 'scoring',
      ante: 8,
      blindIndex: 2,
      endless: false,
      blind: blindForRun(8, 2, 'blanka', undefined, 'vitra-kanono'),
      score: 999999,
      handsLeft: 2,
      runAnswered: 12,
      runCorrect: 11,
      playback: {
        played: [],
        heldHand: [],
        result: { rank: null, steps: [], chips: 100, mult: 12, total: 1200, money: 0, brokenUids: [] },
        stepIndex: 0,
        displayChips: 100,
        displayMult: 12,
        activeUid: null,
        activeJokerId: null,
        activeSource: null,
        activeKind: null,
        shatteredUids: [],
        floatingText: '',
        floatingTone: 'neutral',
        done: true,
      },
    });
    useGameStore.getState().finishScoring();

    const won = useGameStore.getState();
    expect(won.phase).toBe('victory');
    expect(won.save.challengeClears).toContain('vitra-kanono' as ChallengeId);
    expect(won.save.deckClears).toEqual({});
    expect(won.lastClearStamp).toBeNull();
    expect(won.runBestHand).toBe(1200);
    expect(won.lastRunShare).not.toBeNull();
    expect(won.lastRunShare?.outcome).toBe('victory');
    expect(won.lastRunShare?.challengeId).toBe('vitra-kanono');
    expect(won.lastRunShare?.bestHand).toBe(1200);
    expect(won.lastRunShare?.answered).toBe(12);
    expect(won.lastRunShare?.correct).toBe(11);
    expect(won.save.achievements).toEqual(
      expect.arrayContaining<AchievementId>(['first-blood', 'first-win', 'big-hand-1k', 'challenge-1']),
    );
    expect(isSkinUnlocked('cyber', won.save.achievements)).toBe(true);
    expect(won.achievementToast).not.toBeNull();

    useGameStore.getState().dismissAchievementToast();
    expect(useGameStore.getState().achievementToast).toBeNull();

    // 标准局战败生成 gameover 战报，重开重置本局字段
    useGameStore.getState().startNewRun('verda', 'blanka');
    expect(useGameStore.getState().challengeId).toBeNull();
    expect(useGameStore.getState().runBestHand).toBe(0);
    expect(useGameStore.getState().runAnswered).toBe(0);
    expect(useGameStore.getState().runCorrect).toBe(0);
    expect(useGameStore.getState().lastRunShare).toBeNull();

    useGameStore.setState({
      phase: 'scoring',
      ante: 2,
      blindIndex: 1,
      blind: getBlind(2, 1, 'blanka'),
      score: 10,
      handsLeft: 1,
      playback: {
        played: [],
        heldHand: [],
        result: { rank: null, steps: [], chips: 20, mult: 2, total: 40, money: 0, brokenUids: [] },
        stepIndex: 0,
        displayChips: 20,
        displayMult: 2,
        activeUid: null,
        activeJokerId: null,
        activeSource: null,
        activeKind: null,
        shatteredUids: [],
        floatingText: '',
        floatingTone: 'neutral',
        done: true,
      },
    });
    useGameStore.getState().finishScoring();
    const lost = useGameStore.getState();
    expect(lost.phase).toBe('gameover');
    expect(lost.lastRunShare?.outcome).toBe('gameover');
    expect(lost.lastRunShare?.bestHand).toBe(40);
    expect(lost.buildCurrentShareData().outcome).toBe('gameover');
  });
});

describe('v1.5.0 存档向后兼容与清洗 (saveSchema.ts)', () => {
  it('旧版 v1.0~v1.4 存档无缝升级，支持 zh/en/eo，非法成就/皮肤/挑战自动去重清洗', () => {
    const legacy = parseSave(
      JSON.stringify({
        version: 1,
        settings: { lang: 'zh', crt: false },
        stats: { runs: 12, bestAnte: 5, bestHand: 2200, answered: 80, correct: 72 },
      }),
    );
    expect(legacy.settings.lang).toBe('zh');
    expect(legacy.achievements).toEqual([]);
    expect(legacy.zamenhofSkin).toBe('classic');
    expect(legacy.challengeClears).toEqual([]);

    const enSave = parseSave(JSON.stringify({ version: 1, settings: { lang: 'en' } }));
    expect(enSave.settings.lang).toBe('en');

    const eoSave = parseSave(JSON.stringify({ version: 1, settings: { lang: 'eo' } }));
    expect(eoSave.settings.lang).toBe('eo');

    const dirty = parseSave(
      JSON.stringify({
        version: 1,
        settings: { lang: 'fr' },
        achievements: ['first-win', 'first-win', 'bogus-ach', 123],
        zamenhofSkin: 'alien-skin',
        challengeClears: ['sen-jokero', 'sen-jokero', 'fake-challenge'],
      }),
    );
    expect(dirty.settings.lang).toBe('zh');
    expect(dirty.achievements).toEqual(['first-win']);
    expect(dirty.zamenhofSkin).toBe('classic');
    expect(dirty.challengeClears).toEqual(['sen-jokero']);

    const validSkin = parseSave(JSON.stringify({ version: 1, zamenhofSkin: 'wizard' }));
    expect(validSkin.zamenhofSkin).toBe('wizard');
  });
});

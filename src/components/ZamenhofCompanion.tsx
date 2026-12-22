import { memo, useEffect, useMemo, useState, type ReactElement } from 'react';
import { useGameStore } from '@/engine/runStore';
import { evaluateHand } from '@/engine/evaluateHand';
import { TUTORIAL_META } from '@/engine/tutorial';
import { getWord } from '@/data/vocab';
import { sfx } from '@/audio/sfx';

export type ZamenhofMood = 'idle' | 'happy' | 'thinking' | 'oops';

const PALETTE: Record<string, string> = {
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
};

const BASE_TOP = [
  '........OOOOOOOO........',
  '......OOHHhhhhHHOO......',
  '.....OHHhhHHHHhhHHO.....',
  '....OHHHSSSSSSSSHHHO....',
  '....OHHSSSSSSSSSSHHO....',
  '...OHHSSSSSSSSSSSSHHO...',
  '...OHSSGGGGSSGGGGSSHO...',
];

const EYES: Record<ZamenhofMood | 'blink', [string, string]> = {
  idle: ['..OSHSGWELGGGWELGSHSO...', '..OSHSGLELGSSGLELGSHSO..'],
  blink: ['..OSHSGLLLGGGLLLGSHSO...', '..OSHSGHHHGSSGHHHGSHSO..'],
  happy: ['..OSHSGLHLGGGLHLGSHSO...', '..OSHSGHLHGSSGHLHGSHSO..'],
  thinking: ['..OSHSGLWEGGGLWEGSHSO...', '..OSHSGLLLGSSGLLLGSHSO..'],
  oops: ['..OSHSGWELGGGWELGSHSL...', '..OSHSGWELGSSWELGSHSO...'],
};

const MOUTH: Record<ZamenhofMood | 'talk', string> = {
  idle: '....OHHHHHWWWWHHHHHO....',
  happy: '....OHHHHWWWWWWHHHHO....',
  thinking: '....OHHHHHHSSHHHHHHO....',
  oops: '....OHHHHHHEEHHHHHHO....',
  talk: '....OHHHHHWEEWHHHHHO....',
};

const BASE_MID = [
  '...OHSPGGGGSSGGGGPSHO...',
  '...OHPPSSSSssSSSSPPHO...',
  '...OHSSHHHHhhHHHHSSHO...',
];

const BASE_BOT = [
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

// 精确保证每一行都是 24 像素，便于测试钉死
function pad24(row: string): string {
  return row.length === 24 ? row : row.slice(0, 24).padEnd(24, '.');
}

export function buildZamenhofGrid(mood: ZamenhofMood, blink: boolean, talk: boolean): string[] {
  const eyeRows = blink && mood !== 'happy' ? EYES.blink : EYES[mood];
  const mouthRow = talk ? MOUTH.talk : MOUTH[mood];
  return [...BASE_TOP, ...eyeRows, ...BASE_MID, mouthRow, ...BASE_BOT].map(pad24);
}

const POKE_QUIPS = [
  'Saluton, samideano! 欢迎来到世界语牌桌！',
  '记住四花色：-o 名词、-a 形容词、-i 动词、-e 副词！',
  'mal- 是我最得意的构词设计，试着凑一对反义词吧！',
  '听说你当过 KS 志愿者？商店里藏着一张 KS 专属小丑牌哦！',
  'Ĉu vi scias? 世界语只有 16 条基本语法，没有例外！',
  '答错别慌！错题权重会自动提高，越打越牢固！',
  '手里留够 $5 就有 $1 利息，像个真正的小丑牌高手一样理财！',
  '点击顶部小丑牌的 ◀ ▶ 可以调整结算顺序，把 ×倍率 放右边！',
  '商店右侧的永久优惠券 Kupono 每底注只卖 1 枚，买下就是整局的被动加成！',
  '无声考官 Silento 会封住朗读和例句，只能靠词形和构词硬猜了！',
  '税吏 Imposto 会封锁金币利息，开战前先把钱花在刀刃上！',
  '筹码升到 nigra 与 ora，商店更贵、盲注更狠，稳住小丑阵容再冲！',
];

const ZamenhofPortrait = memo(function ZamenhofPortrait({
  mood,
  blink,
  talk,
  size = 58,
}: {
  mood: ZamenhofMood;
  blink: boolean;
  talk: boolean;
  size?: number;
}) {
  const rows = useMemo(() => buildZamenhofGrid(mood, blink, talk), [mood, blink, talk]);
  const rects: ReactElement[] = [];
  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      if (ch === '.' || !(ch in PALETTE)) {
        x++;
        continue;
      }
      let end = x;
      while (end < row.length && row[end] === ch) end++;
      rects.push(<rect key={`${x}-${y}`} x={x} y={y} width={end - x} height={1} fill={PALETTE[ch]} />);
      x = end;
    }
  });
  return (
    <svg
      className="zamenhof-svg"
      style={{ width: size, height: size }}
      viewBox="0 0 24 24"
      shapeRendering="crispEdges"
      aria-hidden
    >
      {rects}
    </svg>
  );
});

export function ZamenhofCompanion({ compact = false }: { compact?: boolean }) {
  const phase = useGameStore((s) => s.phase);
  const blind = useGameStore((s) => s.blind);
  const hand = useGameStore((s) => s.hand);
  const selected = useGameStore((s) => s.selected);
  const quiz = useGameStore((s) => s.quiz);
  const playback = useGameStore((s) => s.playback);
  const tutorialStep = useGameStore((s) => s.tutorialStep);
  const vouchers = useGameStore((s) => s.vouchers);
  const stakeId = useGameStore((s) => s.stakeId);

  const [blink, setBlink] = useState(false);
  const [talk, setTalk] = useState(false);
  const [pokeLine, setPokeLine] = useState<string | null>(null);
  const [pokeIndex, setPokeIndex] = useState(0);

  // 定时自然眨眼
  useEffect(() => {
    const id = setInterval(() => {
      setBlink(true);
      setTimeout(() => setBlink(false), 150);
    }, 3400);
    return () => clearInterval(id);
  }, []);

  // 根据当前局势动态算出柴门霍夫的心情与台词
  const autoState = useMemo((): { mood: ZamenhofMood; line: string } => {
    if (phase === 'tutorial_complete') {
      return { mood: 'happy', line: 'Bonege, diplomiĝinto! 新手训练满分毕业，正式牌桌见！' };
    }
    if (tutorialStep && phase !== 'quiz' && phase !== 'scoring' && phase !== 'round_clear') {
      return { mood: 'happy', line: TUTORIAL_META[tutorialStep].zamenhofLine };
    }
    if (phase === 'title') {
      return { mood: 'happy', line: 'Saluton! 我是柴门霍夫，来搓两把世界语牌局吧！' };
    }
    if (phase === 'victory') {
      return { mood: 'happy', line: 'Gratulon, majstro! 你已经征服了世界语牌桌！' };
    }
    if (phase === 'gameover') {
      return { mood: 'oops', line: 'Ne rezignu! 错词已经记进复习池，再战一局！' };
    }
    if (phase === 'blind_select') {
      if (stakeId === 'ora') return { mood: 'oops', line: 'Ora Ĵetono! 金筹码传奇难度，每一枚金币都要精打细算！' };
      if (stakeId === 'nigra') return { mood: 'thinking', line: 'Nigra Ĵetono 黑筹码！弃牌变少刷新更贵，稳住节奏～' };
      return { mood: 'thinking', line: '看清右侧 Boss 规则！要稳扎稳打还是跳过小盲注拿强力标签？' };
    }
    if (phase === 'round_clear') {
      return { mood: 'happy', line: 'Bonege! 漂亮通关，去商店挑张词缀小丑吧！' };
    }
    if (phase === 'shop') {
      if (vouchers.length > 0) return { mood: 'happy', line: `已握有 ${vouchers.length} 枚永久优惠券 Kupono！被动加成全程在线～` };
      return { mood: 'thinking', line: '逛商店啦！记得看右侧永久优惠券 Kupono，买下全局生效哦～' };
    }
    if (phase === 'quiz' && quiz?.feedback) {
      return quiz.feedback.correct
        ? { mood: 'happy', line: 'Ĝuste! 答得漂亮，筹码加满！' }
        : { mood: 'oops', line: 'Ne gravas! 看看构词拆解，下次肯定秒杀！' };
    }
    if (phase === 'scoring' && playback) {
      if (playback.result.total === 0) return { mood: 'oops', line: '这一手全空了，稳住呼吸再出下一手！' };
      if (playback.activeJokerId === 'ks-volontulo') return { mood: 'happy', line: 'KS 志愿者之力发动！双倍触发！' };
      if (playback.result.total >= 400) return { mood: 'happy', line: 'Mojosege!! 这波连击倍率炸裂啦！' };
      return { mood: 'happy', line: '正在结算筹码 × 倍率！' };
    }
    if (selected.length > 0) {
      const rank = evaluateHand(hand.filter((c) => selected.includes(c.uid)).map((c) => getWord(c.wordId)));
      if (rank?.id === 'radika4') return { mood: 'happy', line: '天哪！！词根大满贯 Radika Kvaropo，100×8 核弹！' };
      if (rank?.id === 'familio') return { mood: 'happy', line: '词族三连 Vortfamilio！构词学得太扎实了！' };
      if (rank?.id === 'kontrau') return { mood: 'happy', line: '反义对决 Kontraŭparo！mal- 的艺术拉满！' };
      if (rank?.id === 'kvaropo' || rank?.id === 'afikso3') {
        return { mood: 'happy', line: `漂亮！「${rank.zh}」(${rank.chips}×${rank.mult})，高倍率到手！` };
      }
      if (rank) return { mood: 'thinking', line: `当前「${rank.zh}」(${rank.chips}×${rank.mult})，还能凑同根或反义吗？` };
    }
    if (blind.boss === 'silento') return { mood: 'thinking', line: 'Silento 无声考官！读音与例句全封锁，认准词根吧！' };
    if (blind.boss === 'imposto') return { mood: 'oops', line: 'Imposto 税吏来收税啦，这一关金币利息要泡汤！' };
    if (blind.boss === 'rigida') return { mood: 'thinking', line: 'La Rigida 僵化巨像禁止弃牌！把手牌潜力全榨出来！' };
    if (blind.boss === 'spektro') return { mood: 'thinking', line: 'La Spektro 构词幽灵来袭！带词缀词卡全考构词拼装！' };
    if (blind.kind === 'boss') {
      return { mood: 'thinking', line: `小心 Boss「${blind.zh}」的特殊规则！` };
    }
    return { mood: 'idle', line: '点我可看世界语冷知识～挑 1-4 张牌出击！' };
  }, [phase, blind, hand, selected, quiz, playback, tutorialStep, vouchers.length, stakeId]);

  const activeLine = pokeLine ?? autoState.line;
  const activeMood: ZamenhofMood = pokeLine ? 'happy' : autoState.mood;

  // 台词变化时触发短暂张嘴动画
  useEffect(() => {
    setTalk(true);
    const t = setTimeout(() => setTalk(false), 480);
    return () => clearTimeout(t);
  }, [activeLine]);

  // 阶段切换时清除戳一戳临时台词
  useEffect(() => {
    setPokeLine(null);
  }, [phase]);

  const handlePoke = () => {
    sfx.select();
    const next = POKE_QUIPS[pokeIndex % POKE_QUIPS.length];
    setPokeIndex((i) => i + 1);
    setPokeLine(next);
  };

  return (
    <div
      className={`zamenhof-widget ${compact ? 'compact' : 'floating'} mood-${activeMood}`}
      onClick={handlePoke}
      title="点我跟 Q版柴门霍夫聊天 (Dr. L. L. Zamenhof)"
    >
      <div className="zamenhof-frame">
        <ZamenhofPortrait mood={activeMood} blink={blink} talk={talk} size={compact ? 52 : 66} />
      </div>
      <div className="zamenhof-bubble">
        <div className="zamenhof-name">Dr. Zamenhof ★</div>
        <div className="zamenhof-text">{activeLine}</div>
      </div>
    </div>
  );
}

import { memo, useEffect, useMemo, useState, type ReactElement } from 'react';
import { useGameStore } from '@/engine/runStore';
import { evaluateHand } from '@/engine/evaluateHand';
import { TUTORIAL_META } from '@/engine/tutorial';
import { getWord } from '@/data/vocab';
import {
  ZAMENHOF_PALETTE,
  buildZamenhofSkinGrid,
  type ZamenhofMood,
} from '@/data/zamenhofSkins';
import type { ZamenhofSkinId } from '@/types/game';
import { sfx } from '@/audio/sfx';

export type { ZamenhofMood };

export function buildZamenhofGrid(mood: ZamenhofMood, blink: boolean, talk: boolean): string[] {
  return buildZamenhofSkinGrid('classic', mood, blink, talk);
}

const POKE_QUIPS: Record<'zh' | 'en' | 'eo', string[]> = {
  zh: [
    'Saluton, samideano! 欢迎来到世界语牌桌！',
    '记住四花色：-o 名词、-a 形容词、-i 动词、-e 副词！',
    'mal- 是我最得意的构词设计，试着凑一对反义词吧！',
    '听说你当过 KS 志愿者？商店里藏着一张 KS 专属小丑牌哦！',
    'Ĉu vi scias? 世界语只有 16 条基本语法，没有例外！',
    '答错别慌！错题权重会自动提高，越打越牢固！',
    '手里留够 $5 就有 $1 利息，像个真正的小丑牌高手一样理财！',
    '解锁成就即可在「成就 · 皮肤」衣橱给我换上墨镜、宇航头盔或王冠哦！',
  ],
  en: [
    'Saluton, samideano! Welcome to the Esperanto card table!',
    'Four suits = four parts of speech: -o Noun, -a Adj, -i Verb, -e Adv!',
    'mal- is my favorite prefix — pair a word with its mal- opposite!',
    'Ever volunteered at KS? There is a special KS Volunteer joker in the shop!',
    'Esperanto has just 16 core grammar rules and zero exceptions!',
    'Keep $5 in hand for +$1 interest every blind — classic Balatro economy!',
    'Unlock achievements to equip shades, astronaut helmet, or a royal crown on me!',
  ],
  eo: [
    'Saluton, samideano! Bonvenon al la Esperanta kartotablo!',
    'Kvar koloroj: -o substantivo, -a adjektivo, -i verbo, -e adverbo!',
    'mal- estas mia plej ŝatata prefikso — kreu Kontraŭparon!',
    'Esperanto havas nur 16 bazajn regulojn sen esceptoj!',
    'Konservu $5 por gajni $1 da interezo post ĉiu blindo!',
    'Malŝlosu atingojn por vesti min per novaj pikselaj haŭtoj!',
  ],
};

export const ZamenhofPortrait = memo(function ZamenhofPortrait({
  skinId = 'classic',
  mood,
  blink,
  talk,
  size = 58,
}: {
  skinId?: ZamenhofSkinId;
  mood: ZamenhofMood;
  blink: boolean;
  talk: boolean;
  size?: number;
}) {
  const rows = useMemo(
    () => buildZamenhofSkinGrid(skinId, mood, blink, talk),
    [skinId, mood, blink, talk],
  );
  const rects: ReactElement[] = [];
  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      if (ch === '.' || !(ch in ZAMENHOF_PALETTE)) {
        x++;
        continue;
      }
      let end = x;
      while (end < row.length && row[end] === ch) end++;
      rects.push(
        <rect
          key={`${x}-${y}`}
          x={x}
          y={y}
          width={end - x}
          height={1}
          fill={ZAMENHOF_PALETTE[ch]}
        />,
      );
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
  const skinId = useGameStore((s) => s.save.zamenhofSkin);
  const lang = useGameStore((s) => s.save.settings.lang);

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

  // 根据当前局势与当前语言动态算出柴门霍夫的心情与台词
  const autoState = useMemo((): { mood: ZamenhofMood; line: string } => {
    if (phase === 'tutorial_complete') {
      return {
        mood: 'happy',
        line:
          lang === 'en'
            ? 'Bonege! Tutorial graduated with honors — see you at the real table!'
            : lang === 'eo'
              ? 'Bonege, diplomiĝinto! Vi finis la lernilon — ĝis la vera tablo!'
              : 'Bonege, diplomiĝinto! 新手训练满分毕业，正式牌桌见！',
      };
    }
    if (tutorialStep && phase !== 'quiz' && phase !== 'scoring' && phase !== 'round_clear') {
      return { mood: 'happy', line: TUTORIAL_META[tutorialStep].zamenhofLine };
    }
    if (phase === 'title') {
      return {
        mood: 'happy',
        line:
          lang === 'en'
            ? 'Saluton! I am Dr. Zamenhof — ready for some Esperanto roguelike hands?'
            : lang === 'eo'
              ? 'Saluton! Mi estas D-ro Zamenhof — ni ludu kelkajn Esperantajn manojn!'
              : 'Saluton! 我是柴门霍夫，来搓两把世界语牌局吧！',
      };
    }
    if (phase === 'victory') {
      return {
        mood: 'happy',
        line:
          lang === 'en'
            ? 'Gratulon, majstro! You conquered the Esperanto table!'
            : lang === 'eo'
              ? 'Gratulon, majstro! Vi venkis la Esperantan tablon!'
              : 'Gratulon, majstro! 你已经征服了世界语牌桌！',
      };
    }
    if (phase === 'gameover') {
      return {
        mood: 'oops',
        line:
          lang === 'en'
            ? 'Ne rezignu! Missed words are boosted for review — try another run!'
            : lang === 'eo'
              ? 'Ne rezignu! Eraraj vortoj revenos por revizio — provu denove!'
              : 'Ne rezignu! 错词已经记进复习池，再战一局！',
      };
    }
    if (phase === 'blind_select') {
      if (stakeId === 'ora') {
        return {
          mood: 'oops',
          line:
            lang === 'en'
              ? 'Ora Ĵetono! Gold Stake difficulty — spend every coin wisely!'
              : lang === 'eo'
                ? 'Ora Ĵetono! Plej alta malfacileco — elspezu ĉiun oron saĝe!'
                : 'Ora Ĵetono! 金筹码传奇难度，每一枚金币都要精打细算！',
        };
      }
      if (stakeId === 'nigra') {
        return {
          mood: 'thinking',
          line:
            lang === 'en'
              ? 'Nigra Ĵetono! Fewer discards and pricier rerolls — stay sharp!'
              : lang === 'eo'
                ? 'Nigra Ĵetono! Malpli da forĵetoj — tenu la ritmon!'
                : 'Nigra Ĵetono 黑筹码！弃牌变少刷新更贵，稳住节奏～',
        };
      }
      return {
        mood: 'thinking',
        line:
          lang === 'en'
            ? 'Check the Boss rule on the right — fight for gold or skip for a tag!'
            : lang === 'eo'
              ? 'Legu la regulon de la Ĉefo — batalu aŭ preterpasu por etikedo!'
              : '看清右侧 Boss 规则！要稳扎稳打还是跳过小盲注拿强力标签？',
      };
    }
    if (phase === 'round_clear') {
      return {
        mood: 'happy',
        line:
          lang === 'en'
            ? 'Bonege! Blind cleared — let us pick an affix joker in the shop!'
            : lang === 'eo'
              ? 'Bonege! Blindo venkita — ni vizitu la afiksan butikon!'
              : 'Bonege! 漂亮通关，去商店挑张词缀小丑吧！',
      };
    }
    if (phase === 'shop') {
      if (vouchers.length > 0) {
        return {
          mood: 'happy',
          line:
            lang === 'en'
              ? `Holding ${vouchers.length} permanent Kupono voucher(s) — passive buffs online!`
              : lang === 'eo'
                ? `Vi posedas ${vouchers.length} porĉiamajn kuponojn!`
                : `已握有 ${vouchers.length} 枚永久优惠券 Kupono！被动加成全程在线～`,
        };
      }
      return {
        mood: 'thinking',
        line:
          lang === 'en'
            ? 'Shop time! Check the permanent Kupono voucher on the right!'
            : lang === 'eo'
              ? 'Butika tempo! Rigardu la porĉiaman kuponon dekstre!'
              : '逛商店啦！记得看右侧永久优惠券 Kupono，买下全局生效哦～',
      };
    }
    if (phase === 'quiz' && quiz?.feedback) {
      return quiz.feedback.correct
        ? {
            mood: 'happy',
            line:
              lang === 'en'
                ? 'Ĝuste! Spot-on answer — chips loaded!'
                : lang === 'eo'
                  ? 'Ĝuste! Bonega respondo!'
                  : 'Ĝuste! 答得漂亮，筹码加满！',
          }
        : {
            mood: 'oops',
            line:
              lang === 'en'
                ? 'Ne gravas! Check the morpheme split — you will nail it next time!'
                : lang === 'eo'
                  ? 'Ne gravas! Rigardu la vortfaradon por la sekva fojo!'
                  : 'Ne gravas! 看看构词拆解，下次肯定秒杀！',
          };
    }
    if (phase === 'scoring' && playback) {
      if (playback.result.total === 0) {
        return {
          mood: 'oops',
          line:
            lang === 'en'
              ? 'That hand whiffed — take a breath and fire the next one!'
              : lang === 'eo'
                ? 'Nul poentoj ĉi-mane — provu la sekvan!'
                : '这一手全空了，稳住呼吸再出下一手！',
        };
      }
      if (playback.activeJokerId === 'ks-volontulo') {
        return {
          mood: 'happy',
          line:
            lang === 'en'
              ? 'KS Volunteer spirit triggered! Double power!'
              : lang === 'eo'
                ? 'KS-Volontula forto ekaktiviĝis!'
                : 'KS 志愿者之力发动！双倍触发！',
        };
      }
      if (playback.result.total >= 400) {
        return {
          mood: 'happy',
          line:
            lang === 'en'
              ? 'Mojosege!! What a massive combo multiplier!'
              : lang === 'eo'
                ? 'Mojosege!! Kia grandega multobligo!'
                : 'Mojosege!! 这波连击倍率炸裂啦！',
        };
      }
      return {
        mood: 'happy',
        line:
          lang === 'en'
            ? 'Scoring Chips × Mult!'
            : lang === 'eo'
              ? 'Kalkulante Poentojn × Multobligon!'
              : '正在结算筹码 × 倍率！',
      };
    }
    if (selected.length > 0) {
      const rank = evaluateHand(hand.filter((c) => selected.includes(c.uid)).map((c) => getWord(c.wordId)));
      if (rank?.id === 'radika4') {
        return {
          mood: 'happy',
          line:
            lang === 'en'
              ? 'Whoa!! Radika Kvaropo — 4-card Root Grand Slam (100×8)!'
              : lang === 'eo'
                ? 'Ho!! Radika Kvaropo — 100×8 bombo!'
                : '天哪！！词根大满贯 Radika Kvaropo，100×8 核弹！',
        };
      }
      if (rank?.id === 'familio') {
        return {
          mood: 'happy',
          line:
            lang === 'en'
              ? 'Vortfamilio! 3-card Root Family combo!'
              : lang === 'eo'
                ? 'Vortfamilio! Belega triopo el la sama radiko!'
                : '词族三连 Vortfamilio！构词学得太扎实了！',
        };
      }
      if (rank?.id === 'kontrau') {
        return {
          mood: 'happy',
          line:
            lang === 'en'
              ? 'Kontraŭparo! The art of mal- antonyms!'
              : lang === 'eo'
                ? 'Kontraŭparo! La arto de mal-!'
                : '反义对决 Kontraŭparo！mal- 的艺术拉满！',
        };
      }
      if (rank?.id === 'kvaropo' || rank?.id === 'afikso3') {
        return {
          mood: 'happy',
          line:
            lang === 'en'
              ? `Nice! ${rank.name} (${rank.chips}×${rank.mult}) — high multiplier!`
              : lang === 'eo'
                ? `Bele! ${rank.name} (${rank.chips}×${rank.mult})!`
                : `漂亮！「${rank.zh}」(${rank.chips}×${rank.mult})，高倍率到手！`,
        };
      }
      if (rank) {
        return {
          mood: 'thinking',
          line:
            lang === 'en'
              ? `${rank.name} (${rank.chips}×${rank.mult}) — can you pair a root or mal-?`
              : lang === 'eo'
                ? `${rank.name} (${rank.chips}×${rank.mult}) — ĉu pli forta kombino?`
                : `当前「${rank.zh}」(${rank.chips}×${rank.mult})，还能凑同根或反义吗？`,
        };
      }
    }
    if (blind.boss === 'silento') {
      return {
        mood: 'thinking',
        line:
          lang === 'en'
            ? 'La Silento! Audio & examples muted — read the roots carefully!'
            : lang === 'eo'
              ? 'La Silento! Neniu sono aŭ ekzemplo — legu la radikojn!'
              : 'Silento 无声考官！读音与例句全封锁，认准词根吧！',
      };
    }
    if (blind.boss === 'imposto') {
      return {
        mood: 'oops',
        line:
          lang === 'en'
            ? 'La Imposto! Interest is blocked this blind!'
            : lang === 'eo'
              ? 'La Imposto! Nenia interezo en ĉi tiu blindo!'
              : 'Imposto 税吏来收税啦，这一关金币利息要泡汤！',
      };
    }
    if (blind.boss === 'rigida') {
      return {
        mood: 'thinking',
        line:
          lang === 'en'
            ? 'La Rigida! Zero discards allowed — squeeze every combo from your hand!'
            : lang === 'eo'
              ? 'La Rigida! Neniuj forĵetoj permesitaj!'
              : 'La Rigida 僵化巨像禁止弃牌！把手牌潜力全榨出来！',
      };
    }
    if (blind.boss === 'spektro') {
      return {
        mood: 'thinking',
        line:
          lang === 'en'
            ? 'La Spektro! Affixed words force Affix Forge quizzes!'
            : lang === 'eo'
              ? 'La Spektro! Afiksaj vortoj postulas vortfaradan defion!'
              : 'La Spektro 构词幽灵来袭！带词缀词卡全考构词拼装！',
      };
    }
    if (blind.kind === 'boss') {
      return {
        mood: 'thinking',
        line:
          lang === 'en'
            ? `Watch out for Boss ${blind.name}'s special rule!`
            : lang === 'eo'
              ? `Atentu la regulon de Ĉefo ${blind.name}!`
              : `小心 Boss「${blind.zh}」的特殊规则！`,
      };
    }
    return {
      mood: 'idle',
      line:
        lang === 'en'
          ? 'Tap me for Esperanto trivia — pick 1–4 cards to play!'
          : lang === 'eo'
            ? 'Klaku min por konsilo — elektu 1–4 kartojn por ludi!'
            : '点我可看世界语冷知识～挑 1-4 张牌出击！',
    };
  }, [phase, blind, hand, selected, quiz, playback, tutorialStep, vouchers.length, stakeId, lang]);

  const activeLine = pokeLine ?? autoState.line;
  const activeMood: ZamenhofMood = pokeLine ? 'happy' : autoState.mood;

  // 台词变化时触发短暂张嘴动画
  useEffect(() => {
    setTalk(true);
    const t = setTimeout(() => setTalk(false), 480);
    return () => clearTimeout(t);
  }, [activeLine]);

  // 阶段或语言切换时清除戳一戳临时台词
  useEffect(() => {
    setPokeLine(null);
  }, [phase, lang]);

  const handlePoke = () => {
    sfx.select();
    const quips = POKE_QUIPS[lang];
    const next = quips[pokeIndex % quips.length];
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
        <ZamenhofPortrait
          skinId={skinId}
          mood={activeMood}
          blink={blink}
          talk={talk}
          size={compact ? 52 : 66}
        />
      </div>
      <div className="zamenhof-bubble">
        <div className="zamenhof-name">Dr. Zamenhof ★</div>
        <div className="zamenhof-text">{activeLine}</div>
      </div>
    </div>
  );
}

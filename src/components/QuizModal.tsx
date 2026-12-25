import { useEffect, useRef } from 'react';
import { emitFx } from '@/motion/fxBus';
import { useGameStore } from '@/engine/runStore';
import { getWord } from '@/data/vocab';
import { getWordMeaning } from '@/data/vocabI18n';
import { posLabel, tr } from '@/i18n/strings';
import { SUITS, labelParts } from '@/engine/morphology';
import { analyzePhonetics } from '@/engine/phonetics';
import { speakEsperanto } from '@/audio/eoSpeech';
import type { Lang, QuizMode } from '@/types/game';
import { PixelIcon } from './PixelIcon';

const MODE_BADGE: Record<Lang, Record<QuizMode, string>> = {
  zh: {
    eo2zh: '世 → 中四选一',
    zh2eo: '中 → 世四选一',
    affix: '构词拼装挑战',
    tf: '真假快判 (1真 / 2假)',
  },
  en: {
    eo2zh: 'EO → EN',
    zh2eo: 'EN → EO',
    affix: 'Affix Forge',
    tf: 'True / False (1 / 2)',
  },
  eo: {
    eo2zh: 'Vorto → Difino',
    zh2eo: 'Difino → Vorto',
    affix: 'Afiksa Konstruo',
    tf: 'Vera / Malvera (1 / 2)',
  },
};

const QUIZ_COPY: Record<
  Lang,
  {
    headerPrefix: string;
    cardUnit: string;
    correct: string;
    wrongPrefix: string;
    morphLabel: string;
    exLabel: string;
    silentLock: string;
  }
> = {
  zh: {
    headerPrefix: '出牌校验 · 第',
    cardUnit: '张',
    correct: '答对了！(Bonege!)',
    wrongPrefix: '答错了 · 正确：',
    morphLabel: '构词：',
    exLabel: '例句：',
    silentLock: '[无声考官封锁朗读与例句]',
  },
  en: {
    headerPrefix: 'Card Check ·',
    cardUnit: '',
    correct: 'Correct! (Bonege!)',
    wrongPrefix: 'Missed · Answer: ',
    morphLabel: 'Parts: ',
    exLabel: 'Ex: ',
    silentLock: '[Silento muted audio & example]',
  },
  eo: {
    headerPrefix: 'Karta Kontrolo ·',
    cardUnit: '',
    correct: 'Ĝuste! (Bonege!)',
    wrongPrefix: 'Malĝuste · Ĝusta: ',
    morphLabel: 'Partoj: ',
    exLabel: 'Ekz: ',
    silentLock: '[Silento blokis voĉon kaj ekzemplon]',
  },
};

export function QuizModal() {
  const quiz = useGameStore((s) => s.quiz);
  const lang = useGameStore((s) => s.save.settings.lang);
  const autoSpeak = useGameStore((s) => s.save.settings.autoSpeak);
  const answerQuiz = useGameStore((s) => s.answerQuiz);
  const advanceQuiz = useGameStore((s) => s.advanceQuiz);
  const timerFillRef = useRef<HTMLDivElement>(null);

  const q = quiz ? quiz.questions[quiz.index] : null;

  // 开启自动朗读时，在显示世界语题目或揭晓答案时离线合成朗读
  useEffect(() => {
    if (!quiz || !q || !autoSpeak || q.silent) return;
    const word = getWord(q.wordId);
    if (!quiz.feedback && (q.mode === 'eo2zh' || q.mode === 'tf')) {
      void speakEsperanto(word.eo);
    } else if (quiz.feedback && (q.mode === 'zh2eo' || q.mode === 'affix')) {
      void speakEsperanto(word.eo);
    }
  }, [quiz?.index, !!quiz?.feedback, q?.wordId, q?.mode, q?.silent, autoSpeak]);

  // Boss 限时倒计时
  useEffect(() => {
    if (!quiz || !q || q.timeLimitMs <= 0) {
      if (timerFillRef.current) timerFillRef.current.style.transform = 'scaleX(1)';
      return;
    }
    if (quiz.feedback) return;
    if (timerFillRef.current) timerFillRef.current.style.transform = 'scaleX(1)';
    let raf = 0;
    let done = false;
    const tick = () => {
      const elapsed = performance.now() - quiz.questionStartedAt;
      const ratio = Math.max(0, Math.min(1, 1 - elapsed / q.timeLimitMs));
      if (timerFillRef.current) timerFillRef.current.style.transform = `scaleX(${ratio})`;
      if (elapsed >= q.timeLimitMs) {
        done = true;
        answerQuiz(-1);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      if (!done) cancelAnimationFrame(raf);
    };
  }, [quiz, q, answerQuiz]);

  // 答对时弹窗中心轻快粒子
  const correctFb = !!quiz?.feedback?.correct;
  useEffect(() => {
    if (!correctFb) return;
    emitFx({ type: 'burst', tone: 'chips', x: window.innerWidth / 2, y: window.innerHeight / 2, count: 10 });
  }, [correctFb, quiz?.index]);

  // 答完后自动推进
  useEffect(() => {
    if (!quiz || !quiz.feedback) return;
    const ms = quiz.feedback.correct ? 620 : 1650;
    const t = setTimeout(() => advanceQuiz(), ms);
    return () => clearTimeout(t);
  }, [quiz, advanceQuiz]);

  // 键盘作答（真假题支持 1-2，四选一支持 1-4，空格跳过等待，R 重听发音）
  useEffect(() => {
    if (!quiz || !q) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'r' || e.key === 'R') {
        if (q.silent) return;
        if (q.mode === 'eo2zh' || q.mode === 'tf' || quiz.feedback) {
          void speakEsperanto(getWord(q.wordId).eo);
        }
        return;
      }
      if (quiz.feedback) {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          advanceQuiz();
        }
        return;
      }
      const maxKey = q.options.length;
      const n = Number(e.key);
      if (n >= 1 && n <= maxKey) {
        e.preventDefault();
        answerQuiz(n - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [quiz, q, answerQuiz, advanceQuiz]);

  if (!quiz || !q) return null;
  const word = getWord(q.wordId);
  const suit = SUITS[word.pos];
  const parts = labelParts(word.parts, word.root);
  const phon = analyzePhonetics(word.eo);
  const canSpeakNow = q.mode === 'eo2zh' || q.mode === 'tf' || !!quiz.feedback;
  const copy = QUIZ_COPY[lang];
  const meaning = getWordMeaning(word, lang);

  return (
    <div className="modal-backdrop modal-backdrop-enter">
      <div className="px-panel modal-box modal-box-enter">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12, color: '#b4bec7', gap: 6, flexWrap: 'wrap' }}>
          <span>
            {copy.headerPrefix}{' '}
            <span className="num">
              {quiz.index + 1}/{quiz.questions.length}
            </span>{' '}
            {copy.cardUnit} ·{' '}
            <strong style={{ color: '#f5b935' }}>{MODE_BADGE[lang][q.mode]}</strong>
          </span>
          <span style={{ color: suit.color }}>
            {posLabel(lang, word.pos)}
          </span>
        </div>

        {q.timeLimitMs > 0 && (
          <div className="timer-bar">
            <div
              ref={timerFillRef}
              className="timer-fill quiz-timer-fill"
              style={{ width: '100%', transformOrigin: 'left center', willChange: 'transform' }}
            />
          </div>
        )}

        {!q.hideIcon && (
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: 10 }}>
            <PixelIcon name={word.icon} color={suit.color} />
          </div>
        )}

        <div className="quiz-prompt">{q.prompt}</div>

        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 10, fontSize: 12, color: '#b4bec7', flexWrap: 'wrap' }}>
          <span>{q.subPrompt}</span>
          {canSpeakNow && !q.silent && (
            <button
              className="top-btn"
              onClick={() => void speakEsperanto(word.eo)}
              title="重听世界语离线合成发音 (R)"
            >
              {tr(lang, 'speak')} (R)
            </button>
          )}
        </div>

        <div className="quiz-options">
          {q.options.map((opt, idx) => {
            let cls = 'px-btn quiz-opt';
            if (quiz.feedback) {
              if (idx === q.correctIndex) cls += ' correct quiz-opt-correct-pop';
              else if (idx === quiz.feedback.chosen) cls += ' wrong quiz-opt-wrong-shake';
            }
            return (
              <button key={idx} className={cls} disabled={!!quiz.feedback} onClick={() => answerQuiz(idx)}>
                <span className="num" style={{ color: '#f5b935', fontSize: 13 }}>[{idx + 1}]</span>
                <span>{opt}</span>
              </button>
            );
          })}
        </div>

        {quiz.feedback && (
          <div
            style={{
              marginTop: 14,
              padding: '10px 12px',
              borderRadius: 6,
              background: quiz.feedback.correct ? 'rgba(56,194,109,0.16)' : 'rgba(255,69,66,0.18)',
              border: `2px solid ${quiz.feedback.correct ? '#38c26d' : '#ff4542'}`,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <div style={{ fontWeight: 700, fontSize: 15 }}>
                {quiz.feedback.correct
                  ? copy.correct
                  : `${copy.wrongPrefix}${word.eo} = ${meaning}`}
              </div>
              <span style={{ fontSize: 12, color: '#9ee7ff' }}>
                {phon.display} · {phon.ipa}
              </span>
            </div>
            <div style={{ fontSize: 12, color: '#d7e0e8', marginTop: 4 }}>
              {copy.morphLabel}
              {parts.map((p) => p.text).join(' + ')}　|　
              {q.silent
                ? copy.silentLock
                : `${copy.exLabel}${word.exEo}${lang === 'zh' ? `（${word.exZh}）` : ''}`}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

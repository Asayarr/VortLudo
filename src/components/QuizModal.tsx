import { useEffect, useState } from 'react';
import { useGameStore } from '@/engine/runStore';
import { getWord } from '@/data/vocab';
import { SUITS, labelParts } from '@/engine/morphology';
import { PixelIcon } from './PixelIcon';

export function QuizModal() {
  const quiz = useGameStore((s) => s.quiz);
  const answerQuiz = useGameStore((s) => s.answerQuiz);
  const advanceQuiz = useGameStore((s) => s.advanceQuiz);
  const [remainPct, setRemainPct] = useState(100);

  const q = quiz ? quiz.questions[quiz.index] : null;

  // Boss 限时倒计时
  useEffect(() => {
    if (!quiz || !q || q.timeLimitMs <= 0 || quiz.feedback) {
      setRemainPct(100);
      return;
    }
    const id = setInterval(() => {
      const elapsed = performance.now() - quiz.questionStartedAt;
      const pct = Math.max(0, 100 - (elapsed / q.timeLimitMs) * 100);
      setRemainPct(pct);
      if (elapsed >= q.timeLimitMs) {
        answerQuiz(-1);
      }
    }, 60);
    return () => clearInterval(id);
  }, [quiz, q, answerQuiz]);

  // 答完后自动推进（答对快推进，答错多留一会儿看解析）
  useEffect(() => {
    if (!quiz || !quiz.feedback) return;
    const ms = quiz.feedback.correct ? 520 : 1450;
    const t = setTimeout(() => advanceQuiz(), ms);
    return () => clearTimeout(t);
  }, [quiz, advanceQuiz]);

  // 数字键 1-4 作答，空格跳过等待
  useEffect(() => {
    if (!quiz) return;
    const onKey = (e: KeyboardEvent) => {
      if (quiz.feedback) {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          advanceQuiz();
        }
        return;
      }
      if (e.key >= '1' && e.key <= '4') {
        e.preventDefault();
        answerQuiz(Number(e.key) - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [quiz, answerQuiz, advanceQuiz]);

  if (!quiz || !q) return null;
  const word = getWord(q.wordId);
  const suit = SUITS[word.pos];
  const parts = labelParts(word.parts, word.root);

  return (
    <div className="modal-backdrop">
      <div className="px-panel modal-box">
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#b4bec7' }}>
          <span>
            出牌校验 · 第 {quiz.index + 1} / {quiz.questions.length} 张
          </span>
          <span style={{ color: suit.color }}>
            {suit.symbol} {suit.zh} ({suit.ending})
          </span>
        </div>

        {q.timeLimitMs > 0 && (
          <div className="timer-bar">
            <div className="timer-fill" style={{ width: `${remainPct}%` }} />
          </div>
        )}

        {!q.hideIcon && (
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: 10 }}>
            <PixelIcon name={word.icon} color={suit.color} />
          </div>
        )}

        <div className="quiz-prompt">{q.prompt}</div>
        <div style={{ textAlign: 'center', fontSize: 12, color: '#b4bec7' }}>
          {q.mode === 'eo2zh' ? '请选择正确的中文释义（键盘 1-4 快选）' : '请选择对应的世界语单词（键盘 1-4 快选）'}
        </div>

        <div className="quiz-options">
          {q.options.map((opt, idx) => {
            let cls = 'px-btn quiz-opt';
            if (quiz.feedback) {
              if (idx === q.correctIndex) cls += ' correct';
              else if (idx === quiz.feedback.chosen) cls += ' wrong';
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
            <div style={{ fontWeight: 700, fontSize: 15 }}>
              {quiz.feedback.correct ? '答对了！(Bonege!)' : `答错了 · 正确答案：${word.eo} = ${word.zh}`}
            </div>
            <div style={{ fontSize: 12, color: '#d7e0e8', marginTop: 4 }}>
              构词：{parts.map((p) => p.text).join(' + ')}　|　例句：{word.exEo}（{word.exZh}）
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';

export function stepRollingValue(from: number, to: number, t: number): number {
  if (from === to) return to;
  if (t <= 0) return from;
  if (t >= 1) return to;
  const e = 1 - Math.pow(1 - t, 3);
  return Math.round(from + (to - from) * e);
}

export function useRollingNumber(target: number, durationMs = 260, disabled = false): number {
  const [shown, setShown] = useState(target);
  const shownRef = useRef(target);
  const noRaf = typeof requestAnimationFrame === 'undefined';
  const off = disabled || noRaf;

  useEffect(() => {
    if (off) {
      shownRef.current = target;
      return;
    }
    const from = shownRef.current;
    if (from === target) return;
    const dur = Math.abs(target - from) > 100 ? Math.max(durationMs, 340) : durationMs;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = (now - start) / dur;
      const v = stepRollingValue(from, target, t);
      shownRef.current = v;
      setShown(v);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, durationMs, off]);

  if (off) return target;
  return shown;
}

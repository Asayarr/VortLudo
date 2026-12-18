import type { ScoreTone } from '@/types/game';

export type FxEvent =
  | { type: 'burst'; tone: ScoreTone; selector?: string; x?: number; y?: number; count?: number }
  | { type: 'shatter'; selector?: string; x?: number; y?: number }
  | { type: 'coinFly'; fromSelector?: string; toSelector?: string; count?: number }
  | { type: 'packRip'; accent: string; x?: number; y?: number }
  | { type: 'confetti'; palette?: 'clear' | 'victory' }
  | { type: 'shake'; intensity: number; durationMs?: number }
  | { type: 'clear' };

type Listener = (event: FxEvent) => void;
const listeners = new Set<Listener>();

export function emitFx(event: FxEvent): void {
  [...listeners].forEach((l) => {
    try {
      l(event);
    } catch {
      /* 单个监听者异常不影响其他监听者 */
    }
  });
}

export function subscribeFx(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function resolveAnchorPoint(
  selector?: string,
  fallbackX?: number,
  fallbackY?: number,
): { x: number; y: number } | null {
  if (selector && typeof document !== 'undefined') {
    try {
      const el = document.querySelector(selector);
      if (el) {
        const r = el.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      }
    } catch {
      /* 非法选择器，走回退 */
    }
  }
  if (typeof fallbackX === 'number' && typeof fallbackY === 'number') return { x: fallbackX, y: fallbackY };
  return null;
}

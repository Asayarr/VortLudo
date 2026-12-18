import { useEffect, useLayoutEffect, useRef, type DependencyList, type RefObject } from 'react';

export interface FlipOptions {
  disabled?: boolean;
  durationMs?: number;
  easing?: string;
}

const DEFAULT_DURATION_MS = 280;
const DEFAULT_EASING = 'cubic-bezier(0.2, 1.22, 0.32, 1)';

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

/**
 * FLIP layout transition hook for reordering lists (hand cards, joker bar, etc.).
 * Attach `data-flip-key={id}` on outer list-item wrappers so animations never
 * collide with inner `useCardPhysics` transforms.
 */
export function useFlipLayout(
  containerRef: RefObject<HTMLElement | null>,
  deps: DependencyList,
  options?: FlipOptions,
): void {
  const prevRectsRef = useRef<Map<string, DOMRect>>(new Map());
  const activeAnimsRef = useRef<Map<string, Animation>>(new Map());

  const disabled = Boolean(options?.disabled);
  const durationMs = options?.durationMs ?? DEFAULT_DURATION_MS;
  const easing = options?.easing ?? DEFAULT_EASING;

  useLayoutEffect(() => {
    if (typeof window === 'undefined') return;
    const container = containerRef.current;
    if (!container) return;

    const nodes = Array.from(container.querySelectorAll<HTMLElement>('[data-flip-key]'));
    const nextRects = new Map<string, DOMRect>();
    const skipAnim = disabled || prefersReducedMotion();

    for (const el of nodes) {
      const key = el.dataset.flipKey;
      if (!key) continue;

      // Cancel any in-flight WAAPI animation before measuring the true target layout rect.
      const prevAnim = activeAnimsRef.current.get(key);
      if (prevAnim) {
        prevAnim.cancel();
        activeAnimsRef.current.delete(key);
      }

      const nextRect = el.getBoundingClientRect();
      nextRects.set(key, nextRect);

      if (skipAnim || typeof el.animate !== 'function') {
        continue;
      }

      const prevRect = prevRectsRef.current.get(key);
      if (!prevRect) continue;

      const dx = prevRect.left - nextRect.left;
      const dy = prevRect.top - nextRect.top;

      if (Math.hypot(dx, dy) <= 1) continue;

      const anim = el.animate(
        [
          { transform: `translate3d(${dx}px, ${dy}px, 0)` },
          { transform: 'translate3d(0, 0, 0)' },
        ],
        {
          duration: durationMs,
          easing,
          fill: 'none',
        },
      );

      activeAnimsRef.current.set(key, anim);
      const cleanup = () => {
        if (activeAnimsRef.current.get(key) === anim) {
          activeAnimsRef.current.delete(key);
        }
      };
      anim.onfinish = cleanup;
      anim.oncancel = cleanup;
    }

    prevRectsRef.current = nextRects;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [containerRef, disabled, durationMs, easing, ...deps]);

  useEffect(() => {
    const anims = activeAnimsRef.current;
    return () => {
      for (const anim of anims.values()) {
        anim.cancel();
      }
      anims.clear();
    };
  }, []);
}

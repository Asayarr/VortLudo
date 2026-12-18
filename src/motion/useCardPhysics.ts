import { useCallback, useEffect, useRef, type MouseEvent, type RefObject } from 'react';
import { hashPhase, SPRING_PRESETS, stepSpring, type SpringState } from './spring';

export interface CardPhysicsOptions {
  seed: string;
  fanAngle?: number;
  fanOffsetY?: number;
  hoverNudgeX?: number;
  selected?: boolean;
  activeScore?: boolean;
  fizzled?: boolean;
  shattered?: boolean;
  juiceKey?: number;
  lowPower?: boolean;
  onHoverChange?: (hovering: boolean) => void;
}

export interface CardPhysicsBindings {
  cardRef: RefObject<HTMLDivElement | null>;
  onMouseEnter: () => void;
  onMouseMove: (e: MouseEvent<HTMLDivElement>) => void;
  onMouseLeave: () => void;
  juiceUp: (scaleKick?: number, rotKick?: number) => void;
}

interface InternalPhysicsState {
  rx: SpringState;
  ry: SpringState;
  liftY: SpringState;
  scale: SpringState;
  rot: SpringState;
  nudgeX: SpringState;
  mx: SpringState;
  my: SpringState;
  hovering: boolean;
  targetRx: number;
  targetRy: number;
  targetMx: number;
  targetMy: number;
  phase: number;
  kickDir: number;
  rafId: number | null;
  lastTime: number;
}

function getReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

function applyStaticTransform(
  el: HTMLDivElement,
  opts: Required<Pick<CardPhysicsOptions, 'fanAngle' | 'fanOffsetY' | 'hoverNudgeX' | 'selected' | 'activeScore' | 'fizzled' | 'shattered'>>,
): void {
  if (opts.shattered) {
    el.style.removeProperty('--card-transform');
    el.style.transform = '';
    return;
  }

  const liftY = opts.fizzled
    ? opts.fanOffsetY + 6
    : opts.activeScore
      ? opts.fanOffsetY - 10
      : opts.selected
        ? opts.fanOffsetY - 24
        : opts.fanOffsetY;
  const scale = opts.activeScore ? 1.06 : opts.selected ? 1.055 : 1;
  const rot = opts.fizzled ? -4 : opts.selected || opts.activeScore ? opts.fanAngle * 0.25 : opts.fanAngle;
  const transform = `perspective(650px) translate3d(${opts.hoverNudgeX.toFixed(1)}px, ${liftY.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(3)})`;

  el.style.transform = transform;
  el.style.setProperty('--card-transform', transform);
  el.style.setProperty('--mx', '50%');
  el.style.setProperty('--my', '50%');
  el.style.setProperty('--rx', '0deg');
  el.style.setProperty('--ry', '0deg');
  el.style.setProperty('--glare-op', '0.45');
  el.style.setProperty('--shadow-x', '0px');
  el.style.setProperty('--shadow-y', opts.selected ? '14px' : '7px');
  el.style.setProperty('--shadow-blur', opts.selected ? '14px' : '2px');
}

/**
 * Balatro-grade spring physics card controller.
 * Drives 3D tilt, floating idle sway, selection lift, neighbor nudge,
 * dynamic directional shadow, and foil/holo glare directly on the DOM at 60fps
 * with ZERO React setState re-renders on mousemove.
 */
export function useCardPhysics(options: CardPhysicsOptions): CardPhysicsBindings {
  const {
    seed,
    fanAngle = 0,
    fanOffsetY = 0,
    hoverNudgeX = 0,
    selected = false,
    activeScore = false,
    fizzled = false,
    shattered = false,
    juiceKey = 0,
    lowPower = false,
    onHoverChange,
  } = options;

  const cardRef = useRef<HTMLDivElement | null>(null);
  const reducedMotionRef = useRef<boolean>(getReducedMotion());

  const latestRef = useRef({
    fanAngle,
    fanOffsetY,
    hoverNudgeX,
    selected,
    activeScore,
    fizzled,
    shattered,
    lowPower,
    onHoverChange,
  });
  latestRef.current = {
    fanAngle,
    fanOffsetY,
    hoverNudgeX,
    selected,
    activeScore,
    fizzled,
    shattered,
    lowPower,
    onHoverChange,
  };

  const stateRef = useRef<InternalPhysicsState | null>(null);
  if (stateRef.current === null) {
    stateRef.current = {
      rx: { value: 0, velocity: 0 },
      ry: { value: 0, velocity: 0 },
      liftY: { value: fanOffsetY, velocity: 0 },
      scale: { value: 1, velocity: 0 },
      rot: { value: fanAngle, velocity: 0 },
      nudgeX: { value: hoverNudgeX, velocity: 0 },
      mx: { value: 50, velocity: 0 },
      my: { value: 50, velocity: 0 },
      hovering: false,
      targetRx: 0,
      targetRy: 0,
      targetMx: 50,
      targetMy: 50,
      phase: hashPhase(seed),
      kickDir: hashPhase(seed) > Math.PI ? 1 : -1,
      rafId: null,
      lastTime: 0,
    };
  }

  // Keep phase synced if seed ever changes.
  useEffect(() => {
    if (stateRef.current) {
      stateRef.current.phase = hashPhase(seed);
    }
  }, [seed]);

  const stopLoop = useCallback(() => {
    const st = stateRef.current;
    if (st && st.rafId !== null && typeof window !== 'undefined') {
      window.cancelAnimationFrame(st.rafId);
      st.rafId = null;
    }
  }, []);

  const tick = useCallback((now: number) => {
    const st = stateRef.current;
    const el = cardRef.current;
    if (!st) return;

    const opts = latestRef.current;
    if (opts.lowPower || reducedMotionRef.current || !el) {
      st.rafId = null;
      if (el) applyStaticTransform(el, opts);
      return;
    }

    const dt = st.lastTime > 0 ? Math.min(0.05, Math.max(0, (now - st.lastTime) / 1000)) : 1 / 60;
    st.lastTime = now;
    const t = now * 0.001;
    const p = st.phase;

    // Gentle Balatro tabletop breathing sway; dampens while hovered so cursor tracking feels crisp.
    const idleFactor = opts.shattered || opts.fizzled ? 0 : st.hovering ? 0.18 : 1;
    const idleY = Math.sin(t * 1.45 + p) * 1.6 * idleFactor;
    const idleRot = Math.cos(t * 1.05 + p * 1.37) * 1.1 * idleFactor;
    const idleRx = Math.sin(t * 0.92 + p * 0.73) * 2.2 * idleFactor;
    const idleRy = Math.cos(t * 0.84 + p * 1.19) * 2.2 * idleFactor;

    const targetLiftY = opts.shattered
      ? 0
      : opts.fizzled
        ? opts.fanOffsetY + 6
        : opts.activeScore
          ? opts.fanOffsetY - 10
          : opts.selected
            ? opts.fanOffsetY - (st.hovering ? 28 : 24)
            : st.hovering
              ? opts.fanOffsetY - 12
              : opts.fanOffsetY;

    const targetScale = opts.activeScore
      ? 1.08
      : opts.selected
        ? st.hovering
          ? 1.075
          : 1.055
        : st.hovering
          ? 1.05
          : 1;

    const targetRot = opts.fizzled
      ? -4
      : opts.selected || opts.activeScore || st.hovering
        ? opts.fanAngle * 0.25
        : opts.fanAngle;

    const targetRx = st.hovering ? st.targetRx : 0;
    const targetRy = st.hovering ? st.targetRy : 0;
    const targetMx = st.hovering ? st.targetMx : 50 + idleRy * 4.5;
    const targetMy = st.hovering ? st.targetMy : 50 - idleRx * 4.5;

    st.rx = stepSpring(st.rx, targetRx, dt, SPRING_PRESETS.cardTilt);
    st.ry = stepSpring(st.ry, targetRy, dt, SPRING_PRESETS.cardTilt);
    st.liftY = stepSpring(st.liftY, targetLiftY, dt, SPRING_PRESETS.cardLift);
    st.scale = stepSpring(st.scale, targetScale, dt, SPRING_PRESETS.cardJuice);
    st.rot = stepSpring(st.rot, targetRot, dt, SPRING_PRESETS.cardJuice);
    st.nudgeX = stepSpring(st.nudgeX, opts.hoverNudgeX, dt, SPRING_PRESETS.flip);
    st.mx = stepSpring(st.mx, targetMx, dt, SPRING_PRESETS.cardTilt);
    st.my = stepSpring(st.my, targetMy, dt, SPRING_PRESETS.cardTilt);

    const totalRx = st.rx.value + idleRx;
    const totalRy = st.ry.value + idleRy;
    const totalY = st.liftY.value + idleY;
    const totalRot = st.rot.value + idleRot;
    const totalScale = Math.max(0.5, st.scale.value);
    const totalX = st.nudgeX.value;

    if (opts.shattered) {
      el.style.removeProperty('--card-transform');
      el.style.transform = '';
    } else {
      const transform = `perspective(650px) translate3d(${totalX.toFixed(2)}px, ${totalY.toFixed(2)}px, 0) rotate(${totalRot.toFixed(2)}deg) rotateX(${totalRx.toFixed(2)}deg) rotateY(${totalRy.toFixed(2)}deg) scale(${totalScale.toFixed(4)})`;
      el.style.transform = transform;
      el.style.setProperty('--card-transform', transform);
    }

    const liftHeight = Math.max(0, opts.fanOffsetY - totalY);
    const shadowX = -totalRy * 0.68;
    const shadowY = 7 + liftHeight * 0.44 + totalRx * 0.45;
    const shadowBlur = 2 + liftHeight * 0.72 + (Math.abs(totalRx) + Math.abs(totalRy)) * 0.38;
    const glareOp = st.hovering
      ? 0.94
      : Math.min(0.85, 0.52 + (Math.abs(totalRx) + Math.abs(totalRy)) * 0.032);

    el.style.setProperty('--mx', `${Math.min(100, Math.max(0, st.mx.value)).toFixed(1)}%`);
    el.style.setProperty('--my', `${Math.min(100, Math.max(0, st.my.value)).toFixed(1)}%`);
    el.style.setProperty('--rx', `${totalRx.toFixed(2)}deg`);
    el.style.setProperty('--ry', `${totalRy.toFixed(2)}deg`);
    el.style.setProperty('--glare-op', glareOp.toFixed(2));
    el.style.setProperty('--shadow-x', `${shadowX.toFixed(1)}px`);
    el.style.setProperty('--shadow-y', `${shadowY.toFixed(1)}px`);
    el.style.setProperty('--shadow-blur', `${shadowBlur.toFixed(1)}px`);

    st.rafId = window.requestAnimationFrame(tick);
  }, []);

  const startLoop = useCallback(() => {
    const st = stateRef.current;
    if (!st || st.rafId !== null) return;
    if (typeof window === 'undefined' || typeof window.requestAnimationFrame !== 'function') return;
    if (latestRef.current.lowPower || reducedMotionRef.current) return;
    st.lastTime = 0;
    st.rafId = window.requestAnimationFrame(tick);
  }, [tick]);

  // Mount / lowPower / reduced-motion lifecycle management.
  useEffect(() => {
    if (typeof window === 'undefined') return;

    reducedMotionRef.current = getReducedMotion();
    const mql =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;

    const syncMode = () => {
      reducedMotionRef.current = mql ? mql.matches : false;
      const disabled = latestRef.current.lowPower || reducedMotionRef.current;
      if (disabled) {
        stopLoop();
        if (cardRef.current) {
          applyStaticTransform(cardRef.current, latestRef.current);
        }
      } else {
        startLoop();
      }
    };

    syncMode();

    const onMediaChange = () => syncMode();
    if (mql && typeof mql.addEventListener === 'function') {
      mql.addEventListener('change', onMediaChange);
    }

    return () => {
      if (mql && typeof mql.removeEventListener === 'function') {
        mql.removeEventListener('change', onMediaChange);
      }
      stopLoop();
      if (stateRef.current?.hovering) {
        stateRef.current.hovering = false;
        latestRef.current.onHoverChange?.(false);
      }
    };
  }, [lowPower, startLoop, stopLoop]);

  // Keep static transform updated when disabled (lowPower / reduced-motion).
  useEffect(() => {
    if ((lowPower || reducedMotionRef.current) && cardRef.current) {
      applyStaticTransform(cardRef.current, latestRef.current);
    }
  }, [lowPower, fanAngle, fanOffsetY, hoverNudgeX, selected, activeScore, fizzled, shattered]);

  const juiceUp = useCallback(
    (scaleKick = 1.8, rotKick?: number) => {
      const st = stateRef.current;
      if (!st || latestRef.current.lowPower || reducedMotionRef.current) return;
      st.kickDir = -st.kickDir;
      st.scale.velocity += scaleKick;
      st.rot.velocity += rotKick !== undefined ? rotKick : 95 * st.kickDir;
      st.liftY.velocity -= 85;
      startLoop();
    },
    [startLoop],
  );

  // Trigger elastic juice impulse on selection toggle.
  const prevSelectedRef = useRef<boolean>(selected);
  useEffect(() => {
    if (prevSelectedRef.current !== selected) {
      prevSelectedRef.current = selected;
      if (selected) {
        juiceUp(1.9);
      } else {
        juiceUp(-0.9, -60 * (stateRef.current?.kickDir ?? 1));
      }
    }
  }, [selected, juiceUp]);

  // Trigger stronger juice impulse when activeScore activates.
  const prevActiveScoreRef = useRef<boolean>(activeScore);
  useEffect(() => {
    if (!prevActiveScoreRef.current && activeScore) {
      juiceUp(2.5, 145 * (stateRef.current?.kickDir ?? 1));
    }
    prevActiveScoreRef.current = activeScore;
  }, [activeScore, juiceUp]);

  // Trigger juice impulse whenever external juiceKey increments (> 0).
  const prevJuiceKeyRef = useRef<number>(juiceKey);
  useEffect(() => {
    if (juiceKey > 0 && juiceKey !== prevJuiceKeyRef.current) {
      juiceUp(2.2, 130 * (stateRef.current?.kickDir ?? 1));
    }
    prevJuiceKeyRef.current = juiceKey;
  }, [juiceKey, juiceUp]);

  const onMouseEnter = useCallback(() => {
    const st = stateRef.current;
    if (st) {
      st.hovering = true;
    }
    latestRef.current.onHoverChange?.(true);
  }, []);

  const onMouseMove = useCallback((e: MouseEvent<HTMLDivElement>) => {
    const st = stateRef.current;
    if (!st || latestRef.current.lowPower || reducedMotionRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const px = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const py = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));

    st.hovering = true;
    st.targetRx = -(py - 0.5) * 22;
    st.targetRy = (px - 0.5) * 22;
    st.targetMx = px * 100;
    st.targetMy = py * 100;
  }, []);

  const onMouseLeave = useCallback(() => {
    const st = stateRef.current;
    if (st) {
      st.hovering = false;
      st.targetRx = 0;
      st.targetRy = 0;
      st.targetMx = 50;
      st.targetMy = 50;
    }
    latestRef.current.onHoverChange?.(false);
  }, []);

  return {
    cardRef,
    onMouseEnter,
    onMouseMove,
    onMouseLeave,
    juiceUp,
  };
}

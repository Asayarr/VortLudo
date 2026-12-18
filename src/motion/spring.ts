import type { ScoreStep } from '@/types/game';

export interface SpringConfig {
  stiffness: number;
  damping: number;
  mass?: number;
  precision?: number;
}

export interface SpringState {
  value: number;
  velocity: number;
}

export const SPRING_PRESETS: Record<
  'cardTilt' | 'cardLift' | 'cardJuice' | 'flip' | 'numberRoll',
  SpringConfig
> = {
  cardTilt: { stiffness: 320, damping: 24, mass: 1, precision: 0.02 },
  cardLift: { stiffness: 360, damping: 22, mass: 1, precision: 0.05 },
  cardJuice: { stiffness: 460, damping: 18, mass: 1, precision: 0.002 },
  flip: { stiffness: 280, damping: 26, mass: 1, precision: 0.05 },
  numberRoll: { stiffness: 220, damping: 24, mass: 1, precision: 0.05 },
};

/**
 * Semi-implicit Euler spring integrator with dt clamping (<= 50ms),
 * substepping for high-stiffness stability, and NaN/Infinity guards.
 */
export function stepSpring(
  state: SpringState,
  target: number,
  dt: number,
  cfg: SpringConfig,
): SpringState {
  const safeTarget = Number.isFinite(target) ? target : 0;
  const startVal = Number.isFinite(state.value) ? state.value : safeTarget;
  const startVel = Number.isFinite(state.velocity) ? state.velocity : 0;
  const safeDt = Number.isFinite(dt) ? Math.min(0.05, Math.max(0, dt)) : 0;

  if (safeDt === 0) {
    return { value: startVal, velocity: startVel };
  }

  const mass = cfg.mass !== undefined && Number.isFinite(cfg.mass) && cfg.mass > 0 ? cfg.mass : 1;
  const stiffness =
    Number.isFinite(cfg.stiffness) && cfg.stiffness >= 0 ? cfg.stiffness : 300;
  const damping = Number.isFinite(cfg.damping) && cfg.damping >= 0 ? cfg.damping : 24;
  const precision =
    cfg.precision !== undefined && Number.isFinite(cfg.precision) && cfg.precision > 0
      ? cfg.precision
      : 0.01;

  // Substep when dt > ~1/60s so even stiff juice springs remain rock-solid under lag spikes.
  const substeps = safeDt > 0.017 ? Math.ceil(safeDt / 0.016) : 1;
  const h = safeDt / substeps;

  let x = startVal;
  let v = startVel;

  for (let i = 0; i < substeps; i++) {
    const force = -stiffness * (x - safeTarget) - damping * v;
    const accel = force / mass;
    v += accel * h;
    x += v * h;
  }

  if (!Number.isFinite(x) || !Number.isFinite(v)) {
    return { value: safeTarget, velocity: 0 };
  }

  if (Math.abs(x - safeTarget) <= precision && Math.abs(v) <= precision) {
    return { value: safeTarget, velocity: 0 };
  }

  return { value: x, velocity: v };
}

export function isSpringSettled(
  state: SpringState,
  target: number,
  precision = 0.01,
): boolean {
  if (
    !Number.isFinite(state.value) ||
    !Number.isFinite(state.velocity) ||
    !Number.isFinite(target)
  ) {
    return true;
  }
  const eps = Number.isFinite(precision) && precision > 0 ? precision : 0.01;
  return Math.abs(state.value - target) <= eps && Math.abs(state.velocity) <= eps;
}

/**
 * Deterministic [0, 2*PI) phase derived from a card uid / seed string
 * so every card breathes with an organic, desynchronized phase.
 */
export function hashPhase(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  // Avalanche mix so sequential uids (c-1, c-2, c-3) spread nicely across the cycle.
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;

  const unit = (h >>> 0) / 4294967296; // strictly in [0, 1)
  return unit * Math.PI * 2;
}

/**
 * Symmetric Balatro-style hand fan geometry + neighbor parting when hovering a card.
 */
export function computeFanSlot(
  index: number,
  total: number,
  hoveredIndex: number | null,
): { angleDeg: number; offsetY: number; nudgeX: number } {
  if (total <= 1) {
    return { angleDeg: 0, offsetY: 0, nudgeX: 0 };
  }

  const mid = (total - 1) / 2;
  const dist = index - mid;
  // At 7 cards: 3.1 deg/step; gently tighten for wider hands so outer cards never over-tilt.
  const angleStep = total <= 7 ? 3.1 : Math.max(2.0, (3.1 * 6) / (total - 1));
  const angleDeg = dist === 0 ? 0 : dist * angleStep;
  const offsetY = Math.abs(dist) ** 1.35 * 3.2;

  let nudgeX = 0;
  if (
    hoveredIndex !== null &&
    hoveredIndex >= 0 &&
    hoveredIndex < total &&
    index !== hoveredIndex
  ) {
    const delta = index - hoveredIndex;
    const sign = delta < 0 ? -1 : 1;
    const absDelta = Math.abs(delta);
    const mag = absDelta === 1 ? 10 : absDelta === 2 ? 5 : 2;
    nudgeX = sign * mag;
  }

  return { angleDeg, offsetY, nudgeX };
}

/**
 * Authentic Balatro progressive combo acceleration for scoring steps.
 */
export function scoringStepDelayMs(
  stepIndex: number,
  activeKind: ScoreStep['kind'] | null,
  done: boolean,
  scoreSpeed: 1 | 2,
): number {
  const fast = scoreSpeed === 2;
  if (done) return fast ? 420 : 780;
  if (stepIndex < 0) return fast ? 155 : 280;
  if (activeKind === 'shatter') return fast ? 310 : 520;

  if (fast) {
    return Math.max(105, 205 - stepIndex * 10);
  }
  return Math.max(185, 380 - stepIndex * 18);
}

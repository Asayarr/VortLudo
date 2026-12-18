import { describe, expect, it } from 'vitest';
import {
  SPRING_PRESETS,
  computeFanSlot,
  hashPhase,
  isSpringSettled,
  scoringStepDelayMs,
  stepSpring,
  type SpringState,
} from '@/motion/spring';

describe('spring physics engine (v1.3.0)', () => {
  it('converges all presets cleanly to target without unbounded overshoot', () => {
    for (const [name, cfg] of Object.entries(SPRING_PRESETS)) {
      let state: SpringState = { value: 0, velocity: 0 };
      const target = 100;
      let maxVal = 0;

      for (let i = 0; i < 240; i++) {
        state = stepSpring(state, target, 1 / 60, cfg);
        expect(Number.isFinite(state.value), `${name} value finite`).toBe(true);
        expect(Number.isFinite(state.velocity), `${name} velocity finite`).toBe(true);
        if (state.value > maxVal) maxVal = state.value;
      }

      expect(isSpringSettled(state, target, cfg.precision ?? 0.01), `${name} settled`).toBe(true);
      expect(state.value).toBeCloseTo(target, 1);
      // Even bouncy cardJuice should stay well within reasonable overshoot (< 1.4x target)
      expect(maxVal).toBeLessThan(target * 1.4);
    }
  });

  it('recovers smoothly after velocity impulse (juice kick) and settles back to target', () => {
    let state: SpringState = { value: 1, velocity: 2.5 };
    let peak = 1;

    for (let i = 0; i < 180; i++) {
      state = stepSpring(state, 1, 1 / 60, SPRING_PRESETS.cardJuice);
      if (state.value > peak) peak = state.value;
    }

    expect(peak).toBeGreaterThan(1.05);
    expect(peak).toBeLessThan(1.4);
    expect(isSpringSettled(state, 1, SPRING_PRESETS.cardJuice.precision)).toBe(true);
  });

  it('remains stable and finite under extreme dt (0, negative, huge 1s, NaN, Infinity)', () => {
    const start: SpringState = { value: 10, velocity: -5 };

    // dt = 0 leaves state untouched
    const s0 = stepSpring(start, 50, 0, SPRING_PRESETS.cardLift);
    expect(s0).toEqual(start);

    // negative dt clamped to 0
    const sNeg = stepSpring(start, 50, -0.5, SPRING_PRESETS.cardLift);
    expect(sNeg).toEqual(start);

    // NaN / Infinity dt safely clamped
    const sNaN = stepSpring(start, 50, Number.NaN, SPRING_PRESETS.cardLift);
    expect(Number.isFinite(sNaN.value)).toBe(true);
    expect(Number.isFinite(sNaN.velocity)).toBe(true);

    // Huge 1.0s lag spike clamped to 0.05s and never diverges even repeated 60 times
    let state: SpringState = { value: 0, velocity: 0 };
    for (let i = 0; i < 60; i++) {
      state = stepSpring(state, 100, 1.0, SPRING_PRESETS.cardJuice);
      expect(Number.isFinite(state.value)).toBe(true);
      expect(Number.isFinite(state.velocity)).toBe(true);
      expect(Math.abs(state.value)).toBeLessThan(200);
    }
    expect(isSpringSettled(state, 100, 0.05)).toBe(true);

    // Corrupted input state recovers safely
    const sBad = stepSpring(
      { value: Number.NaN, velocity: Number.POSITIVE_INFINITY },
      20,
      1 / 60,
      SPRING_PRESETS.cardTilt,
    );
    expect(Number.isFinite(sBad.value)).toBe(true);
    expect(Number.isFinite(sBad.velocity)).toBe(true);
  });

  it('hashPhase is deterministic and strictly in [0, 2*PI)', () => {
    const samples = ['c-1', 'c-2', 'c-3', 'vort-99', 'esperanto-stelo', ''];
    const phases = samples.map((s) => hashPhase(s));

    for (let i = 0; i < samples.length; i++) {
      const p = phases[i];
      expect(p).toBeGreaterThanOrEqual(0);
      expect(p).toBeLessThan(Math.PI * 2);
      // Deterministic on repeated call
      expect(hashPhase(samples[i])).toBe(p);
    }

    // Distinct card seeds yield distinct phases
    expect(new Set(phases).size).toBe(samples.length);
  });

  it('computeFanSlot produces symmetric fan geometry and accurate neighbor parting', () => {
    // Single card is neutral
    expect(computeFanSlot(0, 1, null)).toEqual({ angleDeg: 0, offsetY: 0, nudgeX: 0 });

    // 7-card fan symmetry
    const total = 7;
    const mid = computeFanSlot(3, total, null);
    expect(mid.angleDeg).toBe(0);
    expect(mid.offsetY).toBe(0);
    expect(mid.nudgeX).toBe(0);

    for (let i = 0; i < total; i++) {
      const left = computeFanSlot(i, total, null);
      const right = computeFanSlot(total - 1 - i, total, null);
      expect(left.angleDeg).toBeCloseTo(-right.angleDeg, 6);
      expect(left.offsetY).toBeCloseTo(right.offsetY, 6);
      expect(left.nudgeX).toBe(0);
    }

    // Exact 7-card step check (~3.1 deg * dist)
    expect(computeFanSlot(4, 7, null).angleDeg).toBeCloseTo(3.1, 4);
    expect(computeFanSlot(6, 7, null).angleDeg).toBeCloseTo(9.3, 4);

    // Neighbor parting around hovered index = 3
    const hovered = 3;
    expect(computeFanSlot(3, 7, hovered).nudgeX).toBe(0);
    // Left neighbors push left (< 0), right neighbors push right (> 0)
    const nLeft1 = computeFanSlot(2, 7, hovered).nudgeX;
    const nLeft2 = computeFanSlot(1, 7, hovered).nudgeX;
    const nLeft3 = computeFanSlot(0, 7, hovered).nudgeX;
    const nRight1 = computeFanSlot(4, 7, hovered).nudgeX;
    const nRight2 = computeFanSlot(5, 7, hovered).nudgeX;
    const nRight3 = computeFanSlot(6, 7, hovered).nudgeX;

    expect(nLeft1).toBe(-10);
    expect(nLeft2).toBe(-5);
    expect(nLeft3).toBe(-2);
    expect(nRight1).toBe(10);
    expect(nRight2).toBe(5);
    expect(nRight3).toBe(2);

    // Closer neighbors part more than farther neighbors
    expect(Math.abs(nLeft1)).toBeGreaterThan(Math.abs(nLeft2));
    expect(Math.abs(nLeft2)).toBeGreaterThan(Math.abs(nLeft3));
  });

  it('scoringStepDelayMs accelerates monotonically and respects 1x/2x bounds and special steps', () => {
    // Done & pre-step & shatter specials
    expect(scoringStepDelayMs(5, 'card', true, 1)).toBe(780);
    expect(scoringStepDelayMs(5, 'card', true, 2)).toBe(420);
    expect(scoringStepDelayMs(-1, null, false, 1)).toBe(280);
    expect(scoringStepDelayMs(-1, null, false, 2)).toBe(155);
    expect(scoringStepDelayMs(3, 'shatter', false, 1)).toBe(520);
    expect(scoringStepDelayMs(3, 'shatter', false, 2)).toBe(310);

    // Monotonic non-increasing ramp with strict acceleration until floor
    let prev1 = Infinity;
    let prev2 = Infinity;
    for (let step = 0; step <= 20; step++) {
      const d1 = scoringStepDelayMs(step, 'card', false, 1);
      const d2 = scoringStepDelayMs(step, 'card', false, 2);
      expect(d1).toBeLessThanOrEqual(prev1);
      expect(d2).toBeLessThanOrEqual(prev2);
      expect(d1).toBeGreaterThanOrEqual(185);
      expect(d1).toBeLessThanOrEqual(380);
      expect(d2).toBeGreaterThanOrEqual(105);
      expect(d2).toBeLessThanOrEqual(205);
      expect(d2).toBeLessThan(d1);
      prev1 = d1;
      prev2 = d2;
    }

    // Hits exact floors at high combo steps
    expect(scoringStepDelayMs(20, 'joker', false, 1)).toBe(185);
    expect(scoringStepDelayMs(20, 'joker', false, 2)).toBe(105);
    // Initial step starts at expected base
    expect(scoringStepDelayMs(0, 'base', false, 1)).toBe(380);
    expect(scoringStepDelayMs(0, 'base', false, 2)).toBe(205);
  });
});

import { describe, expect, it, vi } from 'vitest';
import { emitFx, resolveAnchorPoint, subscribeFx } from '@/motion/fxBus';
import type { FxEvent } from '@/motion/fxBus';
import { stepRollingValue } from '@/motion/useRollingNumber';
import {
  MAX_FX_PARTICLES,
  getFlameBandColor,
  spawnBurstParticles,
  spawnFlameParticles,
  spawnShatterShards,
  stepParticles,
} from '@/components/FxCanvas';
import type { ScoreTone } from '@/types/game';

describe('fxBus', () => {
  it('支持订阅、派发、多监听者与精准取消订阅', () => {
    const receivedA: FxEvent[] = [];
    const receivedB: FxEvent[] = [];

    const unsubA = subscribeFx((e) => receivedA.push(e));
    const unsubB = subscribeFx((e) => receivedB.push(e));

    const evt1: FxEvent = { type: 'burst', tone: 'chips', x: 100, y: 200, count: 8 };
    emitFx(evt1);

    expect(receivedA).toEqual([evt1]);
    expect(receivedB).toEqual([evt1]);

    unsubA();
    const evt2: FxEvent = { type: 'confetti', palette: 'victory' };
    emitFx(evt2);

    expect(receivedA).toHaveLength(1);
    expect(receivedB).toEqual([evt1, evt2]);

    unsubB();
    emitFx({ type: 'shake', intensity: 4, durationMs: 200 });
    expect(receivedB).toHaveLength(2);
  });

  it('单个监听者抛错不会阻断其他监听者', () => {
    const ok = vi.fn();
    const unsubBad = subscribeFx(() => {
      throw new Error('listener error');
    });
    const unsubOk = subscribeFx(ok);

    emitFx({ type: 'packRip', accent: '#ffd447' });
    expect(ok).toHaveBeenCalledTimes(1);

    unsubBad();
    unsubOk();
  });

  it('无 DOM 环境下 resolveAnchorPoint 安全回退到坐标或 null', () => {
    expect(resolveAnchorPoint('[data-fx-id="calc-box"]', 320, 180)).toEqual({ x: 320, y: 180 });
    expect(resolveAnchorPoint('[data-fx-id="missing"]')).toBeNull();
    expect(resolveAnchorPoint(undefined, 50, 90)).toEqual({ x: 50, y: 90 });
    expect(resolveAnchorPoint(undefined)).toBeNull();
  });
});

describe('stepRollingValue', () => {
  it('在端点与相等值时返回精确边界', () => {
    expect(stepRollingValue(10, 500, 0)).toBe(10);
    expect(stepRollingValue(10, 500, -0.5)).toBe(10);
    expect(stepRollingValue(10, 500, 1)).toBe(500);
    expect(stepRollingValue(10, 500, 1.8)).toBe(500);
    expect(stepRollingValue(42, 42, 0.5)).toBe(42);
  });

  it('正向与反向滚动均单调逼近且始终输出整数', () => {
    const ts = [0, 0.1, 0.25, 0.5, 0.75, 0.9, 1];
    const asc = ts.map((t) => stepRollingValue(0, 1000, t));
    for (let i = 0; i < asc.length; i++) {
      expect(Number.isInteger(asc[i])).toBe(true);
      if (i > 0) expect(asc[i]).toBeGreaterThanOrEqual(asc[i - 1]);
    }
    expect(asc[0]).toBe(0);
    expect(asc[asc.length - 1]).toBe(1000);
    // easeOut 曲线在 t=0.5 时应已超过线性中点 500
    expect(asc[3]).toBeGreaterThan(500);

    const desc = ts.map((t) => stepRollingValue(500, 120, t));
    for (let i = 0; i < desc.length; i++) {
      expect(Number.isInteger(desc[i])).toBe(true);
      if (i > 0) expect(desc[i]).toBeLessThanOrEqual(desc[i - 1]);
    }
    expect(desc[0]).toBe(500);
    expect(desc[desc.length - 1]).toBe(120);
  });
});

describe('FxCanvas 粒子引擎', () => {
  it('spawnBurstParticles 覆盖全部 ScoreTone 并遵守上限', () => {
    const tones: ScoreTone[] = ['chips', 'mult', 'xmult', 'money', 'bad', 'neutral'];
    for (const tone of tones) {
      const ps = spawnBurstParticles(120, 240, tone, 12);
      expect(ps).toHaveLength(12);
      for (const p of ps) {
        expect(p.life).toBeGreaterThan(0);
        expect(p.age).toBe(0);
      }
    }

    const huge = spawnBurstParticles(0, 0, 'xmult', 999);
    expect(huge.length).toBeLessThanOrEqual(MAX_FX_PARTICLES);
  });

  it('spawnShatterShards 生成带顶点与旋转速度的玻璃碎片并遵守上限', () => {
    const shards = spawnShatterShards(300, 300, 20);
    expect(shards).toHaveLength(20);
    for (const s of shards) {
      expect(s.shape).toBe('shard');
      expect(s.verts && s.verts.length >= 3).toBe(true);
      expect(s.gravity).toBeGreaterThan(0);
    }

    const capped = spawnShatterShards(0, 0, 500);
    expect(capped.length).toBeLessThanOrEqual(MAX_FX_PARTICLES);
  });

  it('stepParticles 推进物理、自然消亡并严格裁剪至 MAX_FX_PARTICLES', () => {
    let ps = [...spawnBurstParticles(100, 100, 'chips', 200), ...spawnShatterShards(100, 100, 160)];
    expect(ps.length).toBe(360);

    ps = stepParticles(ps, 0.05);
    expect(ps.length).toBeLessThanOrEqual(MAX_FX_PARTICLES);
    expect(ps.length).toBeGreaterThan(0);
    expect(ps[0].age).toBeCloseTo(0.05, 5);

    // 推进足够长时间后全部粒子应自然消亡
    for (let i = 0; i < 40; i++) {
      ps = stepParticles(ps, 0.1);
    }
    expect(ps).toHaveLength(0);
  });

  it('spawnFlameParticles 支持 1/2/3 三档火焰（含 v1.6.0 紫金超新星 Tier-3）并正常物理推进消亡', () => {
    const rect = {
      left: 20,
      top: 180,
      right: 220,
      bottom: 240,
      width: 200,
      height: 60,
      x: 20,
      y: 180,
      toJSON: () => ({}),
    } as DOMRect;

    const lv1 = spawnFlameParticles(rect, 1, 10);
    const lv2 = spawnFlameParticles(rect, 2, 12);
    const lv3 = spawnFlameParticles(rect, 3, 16);

    expect(lv1).toHaveLength(10);
    expect(lv2).toHaveLength(12);
    expect(lv3).toHaveLength(16);

    for (const p of [...lv1, ...lv2, ...lv3]) {
      expect(p.shape).toBe('flame');
      expect(p.life).toBeGreaterThan(0);
      expect(p.vy).toBeLessThan(0);
    }

    // Tier-3 紫金超新星粒子标记区别于 Tier-1/Tier-2，遵循上限，且物理推进后可自然消亡
    expect(lv1.every((p) => p.highlight === 'orange')).toBe(true);
    expect(lv2.every((p) => p.highlight === 'blue')).toBe(true);
    expect(lv3.every((p) => p.highlight === 'violet')).toBe(true);
    expect(spawnFlameParticles(rect, 3, 999).length).toBeLessThanOrEqual(MAX_FX_PARTICLES);

    // Tier-3 紫金超新星四段色带校验
    expect(getFlameBandColor(0.1, 'violet')).toBe('#ffffff');
    expect(getFlameBandColor(0.3, 'violet')).toBe('#ff7cf5');
    expect(getFlameBandColor(0.6, 'violet')).toBe('#a652ff');
    expect(getFlameBandColor(0.9, 'violet')).toBe('#4b1db8');

    let ps = stepParticles(lv3, 0.05);
    expect(ps.length).toBeGreaterThan(0);
    for (let i = 0; i < 30; i++) {
      ps = stepParticles(ps, 0.1);
    }
    expect(ps).toHaveLength(0);
  });
});

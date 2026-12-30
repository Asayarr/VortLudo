import { useEffect, useRef } from 'react';
import type { ReactElement } from 'react';
import type { ScoreTone } from '@/types/game';
import type { FlameLevel } from '@/engine/formatNum';
import { resolveAnchorPoint, subscribeFx } from '@/motion/fxBus';
import type { FxEvent } from '@/motion/fxBus';

export type FxParticleShape = 'square' | 'spark' | 'diamond' | 'shard' | 'coin' | 'confetti' | 'flame';

export interface FxParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  highlight?: string;
  alpha: number;
  age: number;
  life: number;
  gravity: number;
  drag: number;
  rot: number;
  vrot: number;
  shape: FxParticleShape;
  bezX0?: number;
  bezY0?: number;
  bezCx?: number;
  bezCy?: number;
  bezX1?: number;
  bezY1?: number;
  spinPhase?: number;
  wobblePhase?: number;
  wobbleFreq?: number;
  verts?: [number, number][];
  spawnOnEnd?: 'coinSparkle';
}

interface FxRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  age: number;
  life: number;
  color: string;
  secondaryColor?: string;
  thickness: number;
}

export interface FxCanvasProps {
  flameLevel: FlameLevel;
  lowPower: boolean;
}

export const MAX_FX_PARTICLES = 260;

const rand = (min: number, max: number) => min + Math.random() * (max - min);
const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(Math.random() * arr.length)];

const BURST_PALETTES: Record<ScoreTone, readonly string[]> = {
  chips: ['#2e98ff', '#67c8ff', '#c9eeff', '#ffffff'],
  mult: ['#ff3b4a', '#ff6e30', '#ffad33', '#fff0b8'],
  xmult: ['#ff3ee0', '#c95dff', '#ffd94a', '#fff8c4'],
  money: ['#ffd94a', '#ffae24', '#fff7b2', '#ffffff'],
  bad: ['#7d6e8c', '#5a5068', '#9c92ad', '#453e52'],
  neutral: ['#dfe6f0', '#ffffff', '#9bb0c9'],
};

const SHARD_COLORS = ['#d6f4ff', '#9ee2ff', '#ffffff', '#6bc6f5', '#e8fbff'] as const;
const CONFETTI_CLEAR = ['#27c96f', '#ffd447', '#45b6ff', '#ff5757'] as const;
const CONFETTI_VICTORY = ['#27c96f', '#ffd447', '#45b6ff', '#ff5757', '#c86bff', '#ffffff'] as const;

export function spawnBurstParticles(
  x: number,
  y: number,
  tone: ScoreTone,
  count?: number,
): FxParticle[] {
  const defaultCounts: Record<ScoreTone, number> = {
    chips: 14,
    mult: 16,
    xmult: 22,
    money: 12,
    bad: 12,
    neutral: 10,
  };
  const total = Math.max(0, Math.min(MAX_FX_PARTICLES, Math.round(count ?? defaultCounts[tone])));
  const colors = BURST_PALETTES[tone] ?? BURST_PALETTES.neutral;
  const out: FxParticle[] = [];

  for (let i = 0; i < total; i++) {
    if (tone === 'chips') {
      const ang = rand(-Math.PI * 0.92, -Math.PI * 0.08);
      const spd = rand(85, 240);
      out.push({
        x: x + rand(-8, 8),
        y: y + rand(-6, 6),
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - rand(10, 40),
        size: Math.random() < 0.45 ? 6 : 4,
        color: pick(colors),
        highlight: '#ffffff',
        alpha: 1,
        age: 0,
        life: rand(0.38, 0.68),
        gravity: 250,
        drag: 0.96,
        rot: 0,
        vrot: 0,
        shape: Math.random() < 0.48 ? 'spark' : 'square',
      });
    } else if (tone === 'mult') {
      const ang = rand(0, Math.PI * 2);
      const spd = rand(95, 245);
      out.push({
        x: x + rand(-6, 6),
        y: y + rand(-6, 6),
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - rand(20, 60),
        size: Math.random() < 0.5 ? 6 : 4,
        color: pick(colors),
        highlight: '#fff6d6',
        alpha: 1,
        age: 0,
        life: rand(0.36, 0.66),
        gravity: 190,
        drag: 0.95,
        rot: 0,
        vrot: 0,
        shape: 'diamond',
      });
    } else if (tone === 'xmult') {
      const ang = (Math.PI * 2 * i) / Math.max(1, total) + rand(-0.22, 0.22);
      const spd = rand(125, 295);
      out.push({
        x: x + rand(-5, 5),
        y: y + rand(-5, 5),
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: Math.random() < 0.55 ? 8 : 6,
        color: pick(colors),
        highlight: '#ffffff',
        alpha: 1,
        age: 0,
        life: rand(0.45, 0.82),
        gravity: 90,
        drag: 0.94,
        rot: 0,
        vrot: 0,
        shape: i % 2 === 0 ? 'spark' : 'diamond',
      });
    } else if (tone === 'money') {
      const ang = rand(-Math.PI * 0.95, -Math.PI * 0.05);
      const spd = rand(70, 185);
      out.push({
        x: x + rand(-10, 10),
        y: y + rand(-6, 6),
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: Math.random() < 0.55 ? 6 : 4,
        color: pick(colors),
        highlight: '#ffffff',
        alpha: 1,
        age: 0,
        life: rand(0.42, 0.74),
        gravity: 170,
        drag: 0.96,
        rot: 0,
        vrot: 0,
        shape: Math.random() < 0.65 ? 'spark' : 'square',
      });
    } else if (tone === 'bad') {
      const ang = rand(0, Math.PI * 2);
      const spd = rand(30, 110);
      out.push({
        x: x + rand(-10, 10),
        y: y + rand(-8, 8),
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - rand(18, 55),
        size: Math.random() < 0.5 ? 8 : 6,
        color: pick(colors),
        alpha: 0.9,
        age: 0,
        life: rand(0.46, 0.82),
        gravity: -28,
        drag: 0.92,
        rot: 0,
        vrot: 0,
        shape: 'square',
      });
    } else {
      const ang = rand(0, Math.PI * 2);
      const spd = rand(60, 160);
      out.push({
        x: x + rand(-6, 6),
        y: y + rand(-6, 6),
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 4,
        color: pick(colors),
        alpha: 1,
        age: 0,
        life: rand(0.32, 0.58),
        gravity: 120,
        drag: 0.95,
        rot: 0,
        vrot: 0,
        shape: 'square',
      });
    }
  }

  return out;
}

export function spawnShatterShards(x: number, y: number, count = 21): FxParticle[] {
  const total = Math.max(0, Math.min(MAX_FX_PARTICLES, Math.round(count)));
  const out: FxParticle[] = [];

  for (let i = 0; i < total; i++) {
    const ang = rand(0, Math.PI * 2);
    const spd = rand(90, 290);
    const size = rand(7, 15);
    const vCount = Math.random() < 0.5 ? 3 : 4;
    const verts: [number, number][] = [];
    for (let v = 0; v < vCount; v++) {
      const va = (Math.PI * 2 * v) / vCount + rand(-0.35, 0.35);
      const vr = size * rand(0.55, 1.05);
      verts.push([Math.cos(va) * vr, Math.sin(va) * vr]);
    }
    out.push({
      x: x + rand(-22, 22),
      y: y + rand(-28, 28),
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - rand(55, 175),
      size,
      color: pick(SHARD_COLORS),
      highlight: '#ffffff',
      alpha: 0.92,
      age: 0,
      life: rand(0.65, 1.12),
      gravity: 690,
      drag: 0.985,
      rot: rand(0, Math.PI * 2),
      vrot: rand(-11, 11),
      shape: 'shard',
      verts,
    });
  }

  return out;
}

function spawnCoinFlyParticles(
  fromX: number,
  fromY: number,
  toX: number,
  toY: number,
  count = 5,
): FxParticle[] {
  const total = Math.max(1, Math.min(12, Math.round(count)));
  const out: FxParticle[] = [];
  const midX = (fromX + toX) * 0.5;
  const midY = Math.min(fromY, toY) - rand(70, 130);

  for (let i = 0; i < total; i++) {
    const jitterX = rand(-18, 18);
    const jitterY = rand(-14, 14);
    out.push({
      x: fromX + jitterX,
      y: fromY + jitterY,
      vx: 0,
      vy: 0,
      size: 10,
      color: '#ffd94a',
      highlight: '#fffbe0',
      alpha: 1,
      age: -i * 0.045,
      life: rand(0.46, 0.64),
      gravity: 0,
      drag: 1,
      rot: 0,
      vrot: 0,
      shape: 'coin',
      bezX0: fromX + jitterX,
      bezY0: fromY + jitterY,
      bezCx: midX + rand(-70, 70),
      bezCy: midY + rand(-35, 25),
      bezX1: toX + rand(-6, 6),
      bezY1: toY + rand(-6, 6),
      spinPhase: rand(0, Math.PI * 2),
      spawnOnEnd: 'coinSparkle',
    });
  }

  return out;
}

function spawnPackRipParticles(x: number, y: number, accent: string, count = 30): FxParticle[] {
  const colors = [accent || '#ffd447', '#ffffff', '#ffe67a', '#c9eeff'];
  const out: FxParticle[] = [];
  for (let i = 0; i < count; i++) {
    const ang = (Math.PI * 2 * i) / count + rand(-0.18, 0.18);
    const spd = rand(110, 340);
    out.push({
      x: x + rand(-18, 18),
      y: y + rand(-12, 12),
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - rand(20, 70),
      size: Math.random() < 0.5 ? 6 : 4,
      color: pick(colors),
      highlight: '#ffffff',
      alpha: 1,
      age: 0,
      life: rand(0.45, 0.85),
      gravity: 220,
      drag: 0.94,
      rot: 0,
      vrot: 0,
      shape: i % 3 === 0 ? 'spark' : i % 3 === 1 ? 'diamond' : 'square',
    });
  }
  return out;
}

function spawnConfettiParticles(
  width: number,
  height: number,
  palette: 'clear' | 'victory' = 'clear',
): FxParticle[] {
  const colors = palette === 'victory' ? CONFETTI_VICTORY : CONFETTI_CLEAR;
  const total = palette === 'victory' ? 84 : 48;
  const out: FxParticle[] = [];

  for (let i = 0; i < total; i++) {
    const lane = i % 3;
    let x: number;
    let y: number;
    let vx: number;
    let vy: number;

    if (lane === 0) {
      x = rand(width * 0.08, width * 0.92);
      y = rand(-24, -4);
      vx = rand(-75, 75);
      vy = rand(70, 180);
    } else if (lane === 1) {
      x = -8;
      y = rand(height * 0.12, height * 0.52);
      vx = rand(180, 380);
      vy = rand(-220, -60);
    } else {
      x = width + 8;
      y = rand(height * 0.12, height * 0.52);
      vx = rand(-380, -180);
      vy = rand(-220, -60);
    }

    out.push({
      x,
      y,
      vx,
      vy,
      size: Math.random() < 0.5 ? 8 : 6,
      color: pick(colors),
      alpha: 1,
      age: 0,
      life: rand(1.6, 2.7),
      gravity: 175,
      drag: 0.985,
      rot: rand(0, Math.PI * 2),
      vrot: rand(-9, 9),
      shape: 'confetti',
      wobblePhase: rand(0, Math.PI * 2),
      wobbleFreq: rand(5, 10),
    });
  }

  return out;
}

export function spawnFlameParticles(rect: DOMRect, flameLevel: 1 | 2 | 3, count: number): FxParticle[] {
  const total = Math.max(0, Math.min(MAX_FX_PARTICLES, Math.round(count)));
  const out: FxParticle[] = [];
  const isViolet = flameLevel === 3;
  const isBlue = flameLevel === 2;
  const tierTag: 'orange' | 'blue' | 'violet' = isViolet ? 'violet' : isBlue ? 'blue' : 'orange';

  for (let i = 0; i < total; i++) {
    // Anchor flames strictly along the OUTER perimeter of calc-box so inner digits
    // (rank title, chips, mult, = total) and the score box above stay 100% razor-crisp!
    const rimRoll = Math.random();
    const isEmber = Math.random() < (isViolet ? 0.3 : 0.22);
    let px: number;
    let py: number;
    let sideVxMin = -26;
    let sideVxMax = 26;
    if (rimRoll < 0.62) {
      // Top outer crown: tight blazing halo dancing above calc-box without climbing into target-box
      px = rect.left + rand(6, Math.max(10, rect.width - 6));
      py = rect.top - rand(2, 7);
      sideVxMin = isViolet ? -28 : -22;
      sideVxMax = isViolet ? 28 : 22;
    } else if (rimRoll < 0.81) {
      // Left outer edge: strictly drift outward (negative vx) so zero pixels cover inner text
      px = rect.left - rand(2, 6);
      py = rect.top + rand(4, Math.max(12, rect.height * 0.85));
      sideVxMin = isViolet ? -42 : -30;
      sideVxMax = -8;
    } else {
      // Right outer edge: strictly drift outward (positive vx) so zero pixels cover inner text
      px = rect.right + rand(2, 6);
      py = rect.top + rand(4, Math.max(12, rect.height * 0.85));
      sideVxMin = 8;
      sideVxMax = isViolet ? 42 : 30;
    }

    if (isViolet) {
      const cosmicEmberColor = Math.random() < 0.5 ? '#67f3ff' : '#ffe57a';
      out.push({
        x: px,
        y: py,
        vx: rand(sideVxMin, sideVxMax),
        vy: isEmber ? rand(-118, -68) : rand(-92, -44),
        size: isEmber ? (Math.random() < 0.45 ? 5 : 3) : Math.random() < 0.55 ? 10 : 7,
        color: isEmber ? cosmicEmberColor : '#ffffff',
        highlight: tierTag,
        alpha: 0.94,
        age: 0,
        life: isEmber ? rand(0.28, 0.48) : rand(0.22, 0.38),
        gravity: isEmber ? -28 : -36,
        drag: 0.955,
        rot: 0,
        vrot: 0,
        shape: 'flame',
        wobblePhase: rand(0, Math.PI * 2),
        wobbleFreq: rand(12, 18),
      });
    } else {
      out.push({
        x: px,
        y: py,
        vx: rand(sideVxMin, sideVxMax),
        vy: isEmber ? rand(-115, -65) : rand(isBlue ? -96 : -84, -42),
        size: isEmber ? 4 : isBlue ? (Math.random() < 0.55 ? 10 : 7) : (Math.random() < 0.55 ? 9 : 7),
        color: isBlue ? '#ffffff' : '#fff7c4',
        highlight: tierTag,
        alpha: 0.92,
        age: 0,
        life: isEmber ? rand(0.26, 0.46) : rand(0.22, 0.38),
        gravity: isEmber ? -26 : -34,
        drag: 0.955,
        rot: 0,
        vrot: 0,
        shape: 'flame',
        wobblePhase: rand(0, Math.PI * 2),
        wobbleFreq: rand(11, 16),
      });
    }
  }

  return out;
}

export function stepParticles(
  particles: FxParticle[],
  dt: number,
  maxParticles = MAX_FX_PARTICLES,
): FxParticle[] {
  const stepDt = Math.max(0, dt);
  const out: FxParticle[] = [];

  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    const age = p.age + stepDt;
    if (age >= p.life) continue;

    // Delayed stagger (e.g. sequential coinFly launches): wait until age >= 0
    if (age < 0) {
      out.push({ ...p, age });
      continue;
    }

    let x = p.x;
    let y = p.y;
    let vx = p.vx;
    let vy = p.vy;

    if (
      p.bezX0 !== undefined &&
      p.bezY0 !== undefined &&
      p.bezCx !== undefined &&
      p.bezCy !== undefined &&
      p.bezX1 !== undefined &&
      p.bezY1 !== undefined
    ) {
      const u = Math.min(1, age / p.life);
      const e = u * u * (3 - 2 * u);
      const inv = 1 - e;
      x = inv * inv * p.bezX0 + 2 * inv * e * p.bezCx + e * e * p.bezX1;
      y = inv * inv * p.bezY0 + 2 * inv * e * p.bezCy + e * e * p.bezY1;
    } else {
      const dragFactor = p.drag < 1 ? Math.pow(p.drag, stepDt * 60) : 1;
      vx = p.vx * dragFactor;
      vy = (p.vy + p.gravity * stepDt) * dragFactor;
      if ((p.shape === 'confetti' || p.shape === 'flame') && p.wobbleFreq) {
        vx += Math.sin(age * p.wobbleFreq + (p.wobblePhase ?? 0)) * (p.shape === 'flame' ? 55 : 42) * stepDt;
      }
      x = p.x + vx * stepDt;
      y = p.y + vy * stepDt;
    }

    const rot = p.rot + p.vrot * stepDt;
    const progress = age / p.life;
    const alpha =
      p.shape === 'flame'
        ? Math.max(0, 1 - progress * progress)
        : progress > 0.72
          ? Math.max(0, (1 - progress) / 0.28)
          : p.shape === 'shard'
            ? 0.92
            : 1;

    out.push({
      ...p,
      x,
      y,
      vx,
      vy,
      rot,
      age,
      alpha,
    });
  }

  if (out.length > maxParticles) {
    return out.slice(out.length - maxParticles);
  }
  return out;
}

export function getFlameBandColor(progress: number, tier: 'orange' | 'blue' | 'violet'): string {
  if (tier === 'violet') {
    if (progress < 0.2) return '#ffffff';
    if (progress < 0.45) return '#ff7cf5';
    if (progress < 0.72) return '#a652ff';
    return '#4b1db8';
  }
  if (tier === 'blue') {
    if (progress < 0.2) return '#ffffff';
    if (progress < 0.42) return '#8cf4ff';
    if (progress < 0.68) return '#3898ff';
    return '#6b38e8';
  }
  if (progress < 0.2) return '#fff8c8';
  if (progress < 0.45) return '#ffd238';
  if (progress < 0.72) return '#ff721c';
  return '#cf281c';
}

function drawParticle(ctx: CanvasRenderingContext2D, p: FxParticle): void {
  if (p.age < 0 || p.alpha <= 0.01) return;
  const rx = Math.round(p.x);
  const ry = Math.round(p.y);
  const s = Math.max(2, Math.round(p.size));

  ctx.globalAlpha = p.alpha;

  switch (p.shape) {
    case 'square': {
      const half = Math.floor(s / 2);
      ctx.fillStyle = p.color;
      ctx.fillRect(rx - half, ry - half, s, s);
      break;
    }
    case 'spark': {
      const arm = Math.max(2, Math.round(s * 0.5));
      const thick = Math.max(2, Math.round(s * 0.34));
      const halfT = Math.floor(thick / 2);
      ctx.fillStyle = p.color;
      ctx.fillRect(rx - arm, ry - halfT, arm * 2 + thick - 1, thick);
      ctx.fillRect(rx - halfT, ry - arm, thick, arm * 2 + thick - 1);
      if (p.highlight) {
        ctx.fillStyle = p.highlight;
        ctx.fillRect(rx - halfT, ry - halfT, thick, thick);
      }
      break;
    }
    case 'diamond': {
      const half = Math.max(2, Math.round(s * 0.6));
      ctx.fillStyle = p.color;
      ctx.fillRect(rx - half, ry - 1, half * 2, 2);
      ctx.fillRect(rx - Math.max(1, half - 2), ry - 3, Math.max(2, (half - 2) * 2), 6);
      ctx.fillRect(rx - 1, ry - half, 2, half * 2);
      if (p.highlight) {
        ctx.fillStyle = p.highlight;
        ctx.fillRect(rx - 1, ry - 1, 2, 2);
      }
      break;
    }
    case 'shard': {
      const verts = p.verts;
      if (!verts || verts.length < 3) break;
      const cos = Math.cos(p.rot);
      const sin = Math.sin(p.rot);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      for (let i = 0; i < verts.length; i++) {
        const vx = Math.round(rx + verts[i][0] * cos - verts[i][1] * sin);
        const vy = Math.round(ry + verts[i][0] * sin + verts[i][1] * cos);
        if (i === 0) ctx.moveTo(vx, vy);
        else ctx.lineTo(vx, vy);
      }
      ctx.closePath();
      ctx.fill();
      if (p.highlight) {
        ctx.strokeStyle = p.highlight;
        ctx.lineWidth = 1;
        ctx.beginPath();
        const x0 = Math.round(rx + verts[0][0] * cos - verts[0][1] * sin);
        const y0 = Math.round(ry + verts[0][0] * sin + verts[0][1] * cos);
        const x1 = Math.round(rx + verts[1][0] * cos - verts[1][1] * sin);
        const y1 = Math.round(ry + verts[1][0] * sin + verts[1][1] * cos);
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
      }
      break;
    }
    case 'coin': {
      const spin = Math.abs(Math.cos(p.age * 16 + (p.spinPhase ?? 0)));
      const w = Math.max(2, Math.round(s * spin));
      const h = s;
      const lx = rx - Math.floor(w / 2);
      const ty = ry - Math.floor(h / 2);
      ctx.fillStyle = '#c47b12';
      ctx.fillRect(lx - 1, ty - 1, w + 2, h + 2);
      ctx.fillStyle = p.color;
      ctx.fillRect(lx, ty, w, h);
      if (w >= 4 && p.highlight) {
        ctx.fillStyle = p.highlight;
        ctx.fillRect(lx + 1, ty + 1, Math.max(2, Math.floor(w * 0.45)), 2);
      }
      break;
    }
    case 'confetti': {
      const w = s;
      const h = Math.max(2, Math.round(s * 0.6 * Math.abs(Math.cos(p.rot))));
      ctx.fillStyle = p.color;
      ctx.fillRect(rx - Math.floor(w / 2), ry - Math.floor(h / 2), w, h);
      break;
    }
    case 'flame': {
      const progress = Math.min(1, p.age / p.life);
      const shrunk = Math.max(2, Math.round((s * (1 - progress * 0.62)) / 2) * 2);
      const gx = Math.round(p.x / 2) * 2;
      const gy = Math.round(p.y / 2) * 2;
      const tier: 'orange' | 'blue' | 'violet' =
        p.highlight === 'violet' ? 'violet' : p.highlight === 'blue' ? 'blue' : 'orange';
      const isCosmicEmber = tier === 'violet' && (p.color === '#67f3ff' || p.color === '#ffe57a');
      ctx.fillStyle = isCosmicEmber ? p.color : getFlameBandColor(progress, tier);
      ctx.fillRect(gx - Math.floor(shrunk / 2), gy - Math.floor(shrunk / 2), shrunk, shrunk);
      if (isCosmicEmber && shrunk >= 4) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(gx - 1, gy - 1, 2, 2);
      }
      break;
    }
  }
}

function drawPixelRing(ctx: CanvasRenderingContext2D, ring: FxRing): void {
  const progress = Math.min(1, ring.age / ring.life);
  const alpha = Math.max(0, 1 - progress);
  if (alpha <= 0.02) return;
  const r = ring.radius;
  const stepCount = Math.max(16, Math.round((2 * Math.PI * r) / Math.max(4, ring.thickness * 1.6)));
  const block = Math.max(2, Math.round(ring.thickness));

  ctx.globalAlpha = alpha * 0.92;
  for (let i = 0; i < stepCount; i++) {
    const a = (Math.PI * 2 * i) / stepCount;
    const bx = Math.round(ring.x + Math.cos(a) * r);
    const by = Math.round(ring.y + Math.sin(a) * r);
    ctx.fillStyle = i % 2 === 0 || !ring.secondaryColor ? ring.color : ring.secondaryColor;
    ctx.fillRect(bx - Math.floor(block / 2), by - Math.floor(block / 2), block, block);
  }
}

export function FxCanvas({ flameLevel, lowPower }: FxCanvasProps): ReactElement | null {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const flameRef = useRef<FlameLevel>(flameLevel);
  const lowPowerRef = useRef(lowPower);
  const wakeRef = useRef<(() => void) | null>(null);

  flameRef.current = flameLevel;
  lowPowerRef.current = lowPower;

  useEffect(() => {
    if (lowPower) return;
    const canvas = canvasRef.current;
    if (!canvas || typeof window === 'undefined') return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotionQuery =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;
    let reducedMotion = Boolean(reducedMotionQuery?.matches);

    const isPaused = () => lowPowerRef.current || reducedMotion;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;
    };
    resize();

    let particles: FxParticle[] = [];
    let rings: FxRing[] = [];
    let raf = 0;
    let last = 0;
    let flameAcc = 0;

    const clearCanvas = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
    };

    const stopLoop = () => {
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
      last = 0;
    };

    const appendParticles = (batch: FxParticle[]) => {
      if (batch.length === 0) return;
      particles = particles.concat(batch);
      if (particles.length > MAX_FX_PARTICLES) {
        particles = particles.slice(particles.length - MAX_FX_PARTICLES);
      }
    };

    const loop = (now: number) => {
      if (isPaused()) {
        particles = [];
        rings = [];
        flameAcc = 0;
        clearCanvas();
        stopLoop();
        return;
      }

      const dt = last === 0 ? 1 / 60 : Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;

      // Spawn continuous pixel flames anchored to [data-fx-id="calc-box"]
      const fl = flameRef.current;
      if (fl === 1 || fl === 2 || fl === 3) {
        const calcEl = document.querySelector('[data-fx-id="calc-box"]');
        if (calcEl) {
          const rect = calcEl.getBoundingClientRect();
          if (rect.width > 0 && rect.height > 0) {
            flameAcc += dt * (fl === 3 ? 195 : fl === 2 ? 145 : 96);
            const toSpawn = Math.floor(flameAcc);
            if (toSpawn > 0) {
              flameAcc -= toSpawn;
              appendParticles(spawnFlameParticles(rect, fl, Math.min(toSpawn, fl === 3 ? 16 : 12)));
            }
          }
        }
      } else {
        flameAcc = 0;
      }

      // Detect coins finishing their flight to trigger landing sparkles
      const landingBursts: FxParticle[] = [];
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (p.spawnOnEnd === 'coinSparkle' && p.age + dt >= p.life) {
          const lx = p.bezX1 ?? p.x;
          const ly = p.bezY1 ?? p.y;
          landingBursts.push(...spawnBurstParticles(lx, ly, 'money', 4));
        }
      }

      particles = stepParticles(particles, dt, MAX_FX_PARTICLES);
      if (landingBursts.length > 0) {
        appendParticles(landingBursts);
      }

      // Advance shockwave rings
      if (rings.length > 0) {
        const nextRings: FxRing[] = [];
        for (let i = 0; i < rings.length; i++) {
          const rg = rings[i];
          const age = rg.age + dt;
          if (age >= rg.life) continue;
          const u = age / rg.life;
          const ease = 1 - Math.pow(1 - u, 3);
          nextRings.push({
            ...rg,
            age,
            radius: 10 + (rg.maxRadius - 10) * ease,
          });
        }
        rings = nextRings;
      }

      clearCanvas();
      ctx.imageSmoothingEnabled = false;
      for (let i = 0; i < rings.length; i++) {
        drawPixelRing(ctx, rings[i]);
      }
      for (let i = 0; i < particles.length; i++) {
        drawParticle(ctx, particles[i]);
      }
      ctx.globalAlpha = 1;

      if (particles.length === 0 && rings.length === 0 && flameRef.current === 0) {
        stopLoop();
        return;
      }
      raf = requestAnimationFrame(loop);
    };

    const wake = () => {
      if (isPaused()) {
        particles = [];
        rings = [];
        flameAcc = 0;
        clearCanvas();
        stopLoop();
        return;
      }
      if (!raf && (particles.length > 0 || rings.length > 0 || flameRef.current > 0)) {
        last = 0;
        raf = requestAnimationFrame(loop);
      }
    };

    wakeRef.current = wake;

    const handleEvent = (ev: FxEvent) => {
      if (isPaused()) return;
      switch (ev.type) {
        case 'burst': {
          if (ev.selector === '[data-fx-id="calc-box"]' && typeof document !== 'undefined') {
            const calcEl = document.querySelector('[data-fx-id="calc-box"]');
            if (calcEl) {
              const r = calcEl.getBoundingClientRect();
              const count = Math.min(MAX_FX_PARTICLES, Math.max(8, ev.count ?? 18));
              const cx = r.left + r.width / 2;
              const rimBatch = spawnBurstParticles(cx, r.top - 4, ev.tone, count).map((p) => {
                const edgeRoll = Math.random();
                if (edgeRoll < 0.56) {
                  // Top crown flying upward/outward
                  const rx = r.left + rand(6, Math.max(10, r.width - 6));
                  return { ...p, x: rx, y: r.top - rand(3, 8), vx: (rx - cx) * 1.1 + rand(-40, 40), vy: -Math.abs(p.vy) * 0.7 - 45 };
                } else if (edgeRoll < 0.78) {
                  // Left outer rim flying left
                  return { ...p, x: r.left - rand(3, 8), y: r.top + rand(6, Math.max(12, r.height - 6)), vx: -Math.abs(p.vx) - 45, vy: rand(-90, 40) };
                }
                // Right outer rim flying right
                return { ...p, x: r.right + rand(3, 8), y: r.top + rand(6, Math.max(12, r.height - 6)), vx: Math.abs(p.vx) + 45, vy: rand(-90, 40) };
              });
              appendParticles(rimBatch);
              wake();
              break;
            }
          }
          const pt = resolveAnchorPoint(ev.selector, ev.x ?? width * 0.5, ev.y ?? height * 0.45);
          if (!pt) return;
          appendParticles(spawnBurstParticles(pt.x, pt.y, ev.tone, ev.count));
          if (ev.tone === 'xmult') {
            rings.push({
              x: pt.x,
              y: pt.y,
              radius: 10,
              maxRadius: 68,
              age: 0,
              life: 0.36,
              color: '#ffd94a',
              secondaryColor: '#ff3ee0',
              thickness: 4,
            });
          }
          wake();
          break;
        }
        case 'shatter': {
          const pt = resolveAnchorPoint(ev.selector, ev.x ?? width * 0.5, ev.y ?? height * 0.45);
          if (!pt) return;
          appendParticles(spawnShatterShards(pt.x, pt.y, Math.floor(rand(18, 25))));
          wake();
          break;
        }
        case 'coinFly': {
          const from = resolveAnchorPoint(ev.fromSelector, width * 0.52, height * 0.48);
          const to = resolveAnchorPoint(ev.toSelector ?? '[data-fx-id="money-tile"]', 120, height * 0.72);
          if (!from || !to) return;
          const cnt = ev.count ?? Math.floor(rand(4, 8));
          appendParticles(spawnCoinFlyParticles(from.x, from.y, to.x, to.y, cnt));
          wake();
          break;
        }
        case 'packRip': {
          const pt = resolveAnchorPoint(undefined, ev.x ?? width * 0.5, ev.y ?? height * 0.42);
          if (!pt) return;
          appendParticles(spawnPackRipParticles(pt.x, pt.y, ev.accent, 32));
          rings.push({
            x: pt.x,
            y: pt.y,
            radius: 14,
            maxRadius: 110,
            age: 0,
            life: 0.42,
            color: ev.accent || '#ffd447',
            secondaryColor: '#ffffff',
            thickness: 4,
          });
          wake();
          break;
        }
        case 'confetti': {
          appendParticles(spawnConfettiParticles(width, height, ev.palette ?? 'clear'));
          wake();
          break;
        }
        case 'shake':
          break;
        case 'clear': {
          particles = [];
          rings = [];
          flameAcc = 0;
          clearCanvas();
          if (flameRef.current === 0) stopLoop();
          break;
        }
      }
    };

    const unsub = subscribeFx(handleEvent);
    const onReducedMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
      wake();
    };
    reducedMotionQuery?.addEventListener('change', onReducedMotionChange);
    window.addEventListener('resize', resize);

    // Kick off immediately if mounted with flameLevel > 0
    wake();

    return () => {
      wakeRef.current = null;
      stopLoop();
      unsub();
      reducedMotionQuery?.removeEventListener('change', onReducedMotionChange);
      window.removeEventListener('resize', resize);
    };
  }, [lowPower]);

  useEffect(() => {
    wakeRef.current?.();
  }, [flameLevel, lowPower]);

  if (lowPower) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 65,
      }}
    />
  );
}

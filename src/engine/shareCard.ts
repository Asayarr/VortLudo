import type { Lang, RunShareData } from '@/types/game';
import {
  buildZamenhofSkinGrid,
  DEFAULT_ZAMENHOF_SKIN,
  isValidZamenhofSkinId,
  ZAMENHOF_PALETTE,
  ZAMENHOF_SKIN_BY_ID,
} from '@/data/zamenhofSkins';
import { DECK_BY_ID } from '@/data/decks';
import { STAKE_BY_ID } from '@/data/stakes';
import { CHALLENGE_BY_ID } from '@/data/challenges';
import { JOKER_BY_ID } from '@/data/jokers';
import { VOUCHER_BY_ID } from '@/data/vouchers';
import { formatBigNum } from './formatNum';

const LOGICAL_W = 800;
const LOGICAL_H = 460;
const DPR = 2;

const FONT_MONO = '"Courier New", "Consolas", "PingFang SC", "Microsoft YaHei", monospace';
const FONT_SANS = '"PingFang SC", "Microsoft YaHei", "Segoe UI", system-ui, sans-serif';

interface CardLabels {
  subtitle: string;
  badgeVictory: string;
  badgeChallengeWin: string;
  badgeEndless: string;
  badgeGameOver: string;
  anteLabel: string;
  bestHandLabel: string;
  accuracyLabel: string;
  goldDeckLabel: string;
  deckUnit: string;
  jokersLabel: string;
  noJokers: string;
  vouchersLabel: string;
  noVouchers: string;
  challengePrefix: string;
}

const LABELS: Record<Lang, CardLabels> = {
  zh: {
    subtitle: '世界语构词牌桌战报',
    badgeVictory: '♛ 胜利通关',
    badgeChallengeWin: '† 挑战通关',
    badgeEndless: '★ 无尽征途',
    badgeGameOver: '‡ 惜败离场',
    anteLabel: '到达底注 / 盲注',
    bestHandLabel: '最高单手得分',
    accuracyLabel: '本局答题正确率',
    goldDeckLabel: '金币 · 牌库规模',
    deckUnit: '张',
    jokersLabel: '已持有词缀小丑',
    noJokers: '⊘ 无小丑配置',
    vouchersLabel: '永久优惠券',
    noVouchers: '未持有',
    challengePrefix: '挑战',
  },
  en: {
    subtitle: 'Esperanto Roguelike Run Report',
    badgeVictory: '♛ VICTORY',
    badgeChallengeWin: '† CHALLENGE CLEAR',
    badgeEndless: '★ ENDLESS RUN',
    badgeGameOver: '‡ GAME OVER',
    anteLabel: 'ANTE / BLIND',
    bestHandLabel: 'BEST SINGLE HAND',
    accuracyLabel: 'QUIZ ACCURACY',
    goldDeckLabel: 'GOLD · DECK SIZE',
    deckUnit: 'cards',
    jokersLabel: 'ACTIVE JOKERS',
    noJokers: '⊘ No Jokers',
    vouchersLabel: 'VOUCHERS',
    noVouchers: 'None',
    challengePrefix: 'Challenge',
  },
  eo: {
    subtitle: 'Raporto pri Esperanta Kartludo',
    badgeVictory: '♛ VENKO',
    badgeChallengeWin: '† DEFIO VENKITA',
    badgeEndless: '★ SENFINA VOJO',
    badgeGameOver: '‡ LUDOFINO',
    anteLabel: 'ANTO / BLINDO',
    bestHandLabel: 'PLEJ BONA MANO',
    accuracyLabel: 'RESPONDA ĜUSTECO',
    goldDeckLabel: 'ORO · KARTARO',
    deckUnit: 'kartoj',
    jokersLabel: 'ĴOKEROJ',
    noJokers: '⊘ Sen ĵokeroj',
    vouchersLabel: 'KUPONOJ',
    noVouchers: 'Neniu',
    challengePrefix: 'Defio',
  },
};

function drawPixelRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  stroke?: string,
  lineWidth = 2,
): void {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.strokeRect(x + lineWidth / 2, y + lineWidth / 2, w - lineWidth, h - lineWidth);
  }
}

function truncateText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let out = text;
  while (out.length > 1 && ctx.measureText(`${out}…`).width > maxWidth) {
    out = out.slice(0, -1);
  }
  return `${out}…`;
}

function drawZamenhofSprite(
  ctx: CanvasRenderingContext2D,
  grid: string[],
  offsetX: number,
  offsetY: number,
  pixelSize: number,
): void {
  for (let y = 0; y < grid.length; y++) {
    const row = grid[y];
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      if (ch === '.' || !(ch in ZAMENHOF_PALETTE)) {
        x++;
        continue;
      }
      let end = x;
      while (end < row.length && row[end] === ch) end++;
      ctx.fillStyle = ZAMENHOF_PALETTE[ch];
      ctx.fillRect(offsetX + x * pixelSize, offsetY + y * pixelSize, (end - x) * pixelSize, pixelSize);
      x = end;
    }
  }
}

/**
 * 在 Canvas 2D 上绘制 800×460（2× DPI 物理像素 1600×920）Balatro 像素绿绒/绯红战报海报。
 */
export function renderShareCardCanvas(canvas: HTMLCanvasElement, data: RunShareData): void {
  if (!canvas) return;
  canvas.width = LOGICAL_W * DPR;
  canvas.height = LOGICAL_H * DPR;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const lang: Lang = data.lang === 'en' || data.lang === 'eo' ? data.lang : 'zh';
  const t = LABELS[lang];
  const isLoss = data.outcome === 'gameover';
  const isChallenge = Boolean(data.challengeId && CHALLENGE_BY_ID[data.challengeId]);

  const accentPrimary = isLoss ? '#e84848' : isChallenge ? '#67c8ff' : '#38c26d';
  const accentGold = '#f5b935';
  const panelBg = isLoss ? 'rgba(28, 10, 16, 0.84)' : 'rgba(9, 26, 20, 0.84)';
  const panelBorder = isLoss ? '#6a2634' : '#245842';

  ctx.save();
  ctx.scale(DPR, DPR);
  ctx.imageSmoothingEnabled = false;

  // 1. 暗黑像素渐变毡桌背景
  const bgGrad = ctx.createLinearGradient(0, 0, LOGICAL_W, LOGICAL_H);
  if (isLoss) {
    bgGrad.addColorStop(0, '#2a0e16');
    bgGrad.addColorStop(0.5, '#1b0910');
    bgGrad.addColorStop(1, '#11060b');
  } else {
    bgGrad.addColorStop(0, '#0f2d22');
    bgGrad.addColorStop(0.5, '#0a1f18');
    bgGrad.addColorStop(1, '#071410');
  }
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

  // 2. 像素点阵毡布纹理
  ctx.fillStyle = isLoss ? 'rgba(255, 110, 120, 0.045)' : 'rgba(110, 240, 170, 0.045)';
  for (let py = 12; py < LOGICAL_H - 12; py += 12) {
    for (let px = 12 + ((py / 12) % 2) * 6; px < LOGICAL_W - 12; px += 12) {
      ctx.fillRect(px, py, 2, 2);
    }
  }

  // 3. 双层像素金绿/金红边框 + 四角像素铆钉
  ctx.strokeStyle = accentGold;
  ctx.lineWidth = 3;
  ctx.strokeRect(10.5, 10.5, LOGICAL_W - 21, LOGICAL_H - 21);

  ctx.strokeStyle = accentPrimary;
  ctx.lineWidth = 2;
  ctx.strokeRect(17, 17, LOGICAL_W - 34, LOGICAL_H - 34);

  const corners: Array<[number, number]> = [
    [13, 13],
    [LOGICAL_W - 21, 13],
    [13, LOGICAL_H - 21],
    [LOGICAL_W - 21, LOGICAL_H - 21],
  ];
  for (const [cx, cy] of corners) {
    ctx.fillStyle = accentGold;
    ctx.fillRect(cx, cy, 8, 8);
    ctx.fillStyle = '#12171d';
    ctx.fillRect(cx + 2, cy + 2, 4, 4);
  }

  // 4. 顶栏标题与战果像素徽章
  ctx.fillStyle = accentGold;
  ctx.font = `bold 20px ${FONT_MONO}`;
  ctx.textBaseline = 'top';
  ctx.fillText('★ VORTLUDO · ESPERANTA KARTO-LUDO', 32, 28);

  ctx.fillStyle = '#9ec4b2';
  ctx.font = `12px ${FONT_SANS}`;
  ctx.fillText(t.subtitle, 34, 54);

  const badgeText =
    data.outcome === 'gameover'
      ? t.badgeGameOver
      : data.outcome === 'endless'
        ? t.badgeEndless
        : isChallenge
          ? t.badgeChallengeWin
          : t.badgeVictory;
  ctx.font = `bold 15px ${FONT_SANS}`;
  const badgeW = Math.max(136, Math.ceil(ctx.measureText(badgeText).width) + 28);
  const badgeX = LOGICAL_W - 32 - badgeW;
  drawPixelRect(ctx, badgeX, 28, badgeW, 34, isLoss ? '#7a1c28' : '#1b6e42', accentGold, 2);
  ctx.fillStyle = '#fffaf0';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(badgeText, badgeX + badgeW / 2, 45);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';

  // 分割线
  ctx.fillStyle = panelBorder;
  ctx.fillRect(32, 74, LOGICAL_W - 64, 2);

  // 5. 左侧：像素柴门霍夫头像框 + 模式/牌组/筹码信息
  const leftX = 32;
  const leftW = 204;
  drawPixelRect(ctx, leftX, 88, leftW, 240, panelBg, accentGold, 2);

  // 头像内框柔和光晕背景
  drawPixelRect(ctx, leftX + 12, 100, 180, 180, isLoss ? '#220b12' : '#0c261d', panelBorder, 2);

  const safeSkinId = isValidZamenhofSkinId(data.skinId) ? data.skinId : DEFAULT_ZAMENHOF_SKIN;
  const mood = isLoss ? 'oops' : 'happy';
  const grid = buildZamenhofSkinGrid(safeSkinId, mood, false, false);
  drawZamenhofSprite(ctx, grid, leftX + 18, 106, 7);

  const skinDef = ZAMENHOF_SKIN_BY_ID[safeSkinId];
  const skinName = lang === 'en' ? skinDef.en : lang === 'eo' ? skinDef.eo : skinDef.zh;
  ctx.fillStyle = '#fffaf0';
  ctx.font = `bold 12px ${FONT_SANS}`;
  ctx.textAlign = 'center';
  ctx.fillText(truncateText(ctx, skinName, leftW - 24), leftX + leftW / 2, 289);
  ctx.fillStyle = accentGold;
  ctx.font = `11px ${FONT_MONO}`;
  ctx.fillText('Dr. L. L. Zamenhof ★', leftX + leftW / 2, 308);
  ctx.textAlign = 'left';

  // 牌组+筹码 或 挑战徽章框
  drawPixelRect(ctx, leftX, 338, leftW, 54, panelBg, accentPrimary, 2);
  if (isChallenge && data.challengeId) {
    const ch = CHALLENGE_BY_ID[data.challengeId];
    const chName = lang === 'en' ? ch.en : lang === 'eo' ? ch.eo : ch.zh;
    ctx.fillStyle = ch.accent;
    ctx.font = `bold 11px ${FONT_SANS}`;
    ctx.fillText(`† ${t.challengePrefix.toUpperCase()}`, leftX + 12, 346);
    ctx.fillStyle = '#fffaf0';
    ctx.font = `bold 14px ${FONT_SANS}`;
    ctx.fillText(truncateText(ctx, `${ch.glyph} ${chName}`, leftW - 24), leftX + 12, 365);
  } else {
    const deck = DECK_BY_ID[data.deckId] ?? DECK_BY_ID.verda;
    const stake = STAKE_BY_ID[data.stakeId] ?? STAKE_BY_ID.blanka;
    const deckTitle = lang === 'zh' ? deck.zh : deck.eo;
    const stakeTitle = lang === 'zh' ? stake.zh : stake.eo;
    ctx.fillStyle = deck.accent;
    ctx.font = `bold 13px ${FONT_SANS}`;
    ctx.fillText(truncateText(ctx, `${deck.glyph} ${deckTitle}`, leftW - 24), leftX + 12, 346);

    // 筹码圆点 + 名称
    ctx.fillStyle = stake.color;
    ctx.fillRect(leftX + 12, 370, 10, 10);
    ctx.strokeStyle = stake.ringColor;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(leftX + 12.75, 370.75, 8.5, 8.5);

    ctx.fillStyle = '#d7e6de';
    ctx.font = `12px ${FONT_SANS}`;
    ctx.fillText(truncateText(ctx, `${stake.glyph} · ${stakeTitle}`, leftW - 36), leftX + 28, 368);
  }

  // 6. 右侧：2×2 核心战绩网格
  const rightX = 252;
  const rightW = LOGICAL_W - rightX - 32; // 516
  const gap = 12;
  const boxW = (rightW - gap) / 2; // 252
  const boxH = 74;

  const accPct = data.answered > 0 ? Math.round((data.correct / data.answered) * 100) : 100;

  const statsBoxes = [
    {
      x: rightX,
      y: 88,
      label: t.anteLabel,
      value: `ANTE ${data.ante}`,
      sub: `${data.blindName} · ${formatBigNum(data.score)}/${formatBigNum(data.target)}`,
      valColor: '#fffaf0',
    },
    {
      x: rightX + boxW + gap,
      y: 88,
      label: t.bestHandLabel,
      value: formatBigNum(data.bestHand),
      sub: '★ PEAK HAND SCORE',
      valColor: accentGold,
    },
    {
      x: rightX,
      y: 88 + boxH + gap,
      label: t.accuracyLabel,
      value: `${accPct}%`,
      sub: `${data.correct} / ${data.answered} Ĝuste`,
      valColor: accPct >= 80 ? '#7dff9b' : '#ffd166',
    },
    {
      x: rightX + boxW + gap,
      y: 88 + boxH + gap,
      label: t.goldDeckLabel,
      value: `$${data.money}`,
      sub: `${data.deckSize} ${t.deckUnit}`,
      valColor: '#67c8ff',
    },
  ];

  for (const box of statsBoxes) {
    drawPixelRect(ctx, box.x, box.y, boxW, boxH, panelBg, panelBorder, 2);
    ctx.fillStyle = '#92b6a4';
    ctx.font = `bold 11px ${FONT_SANS}`;
    ctx.fillText(box.label, box.x + 12, box.y + 10);

    ctx.fillStyle = box.valColor;
    ctx.font = `bold 23px ${FONT_MONO}`;
    ctx.fillText(truncateText(ctx, box.value, boxW - 24), box.x + 12, box.y + 27);

    ctx.fillStyle = '#c4dbd0';
    ctx.font = `11px ${FONT_SANS}`;
    ctx.fillText(truncateText(ctx, box.sub, boxW - 24), box.x + 12, box.y + 54);
  }

  // 7. 已持有小丑胶囊列
  const jokerY = 256;
  const jokerH = 74;
  drawPixelRect(ctx, rightX, jokerY, rightW, jokerH, panelBg, panelBorder, 2);
  ctx.fillStyle = '#92b6a4';
  ctx.font = `bold 11px ${FONT_SANS}`;
  ctx.fillText(`${t.jokersLabel} (${data.jokers.length})`, rightX + 12, jokerY + 10);

  if (data.jokers.length === 0) {
    ctx.fillStyle = '#8fa49a';
    ctx.font = `13px ${FONT_SANS}`;
    ctx.fillText(t.noJokers, rightX + 14, jokerY + 36);
  } else {
    const visibleJokers = data.jokers.slice(0, 6);
    const pillGap = 8;
    const pillW = Math.min(96, Math.floor((rightW - 24 - pillGap * (visibleJokers.length - 1)) / visibleJokers.length));
    visibleJokers.forEach((jid, idx) => {
      const def = JOKER_BY_ID[jid];
      const px = rightX + 12 + idx * (pillW + pillGap);
      const py = jokerY + 28;
      const borderCol =
        def?.rarity === 'rare' ? '#f5b935' : def?.rarity === 'uncommon' ? '#38c26d' : '#54a8ff';
      const fillCol =
        def?.rarity === 'rare' ? '#362710' : def?.rarity === 'uncommon' ? '#123324' : '#13253a';
      drawPixelRect(ctx, px, py, pillW, 36, fillCol, borderCol, 1.5);
      ctx.fillStyle = borderCol;
      ctx.font = `bold 12px ${FONT_MONO}`;
      ctx.textAlign = 'center';
      ctx.fillText(truncateText(ctx, def?.glyph ?? jid, pillW - 8), px + pillW / 2, py + 5);
      ctx.fillStyle = '#eef7f2';
      ctx.font = `10px ${FONT_SANS}`;
      const jLabel = lang === 'zh' ? (def?.zh ?? jid) : (def?.name ?? jid);
      ctx.fillText(truncateText(ctx, jLabel, pillW - 8), px + pillW / 2, py + 21);
      ctx.textAlign = 'left';
    });
  }

  // 8. 优惠券行
  const voucherY = 340;
  const voucherH = 52;
  drawPixelRect(ctx, rightX, voucherY, rightW, voucherH, panelBg, panelBorder, 2);
  ctx.fillStyle = '#92b6a4';
  ctx.font = `bold 11px ${FONT_SANS}`;
  ctx.fillText(`§ ${t.vouchersLabel}: ${data.vouchers.length}`, rightX + 12, voucherY + 9);

  if (data.vouchers.length === 0) {
    ctx.fillStyle = '#7e998d';
    ctx.font = `12px ${FONT_SANS}`;
    ctx.fillText(t.noVouchers, rightX + 12, voucherY + 28);
  } else {
    let vx = rightX + 12;
    const maxShow = 6;
    const shown = data.vouchers.slice(0, maxShow);
    ctx.font = `bold 11px ${FONT_MONO}`;
    for (const vid of shown) {
      const vDef = VOUCHER_BY_ID[vid];
      const tag = vDef ? vDef.glyph : vid;
      const tw = Math.max(44, Math.ceil(ctx.measureText(tag).width) + 14);
      if (vx + tw > rightX + rightW - 44) break;
      drawPixelRect(ctx, vx, voucherY + 25, tw, 20, '#132a22', vDef?.accent ?? accentGold, 1.5);
      ctx.fillStyle = '#fffaf0';
      ctx.textAlign = 'center';
      ctx.fillText(tag, vx + tw / 2, voucherY + 29);
      ctx.textAlign = 'left';
      vx += tw + 6;
    }
    if (data.vouchers.length > maxShow) {
      ctx.fillStyle = accentGold;
      ctx.font = `bold 11px ${FONT_MONO}`;
      ctx.fillText(`+${data.vouchers.length - maxShow}`, vx + 2, voucherY + 29);
    }
  }

  // 9. 页脚
  ctx.fillStyle = panelBorder;
  ctx.fillRect(32, 408, LOGICAL_W - 64, 2);

  ctx.fillStyle = '#89b8a3';
  ctx.font = `bold 12px ${FONT_MONO}`;
  ctx.fillText('asayarr.github.io/VortLudo', 32, 418);

  ctx.fillStyle = accentGold;
  ctx.textAlign = 'center';
  ctx.fillText('★ ESPERANTO × BALATRO · v1.6.1', LOGICAL_W / 2, 418);

  ctx.fillStyle = '#89b8a3';
  ctx.textAlign = 'right';
  ctx.fillText(data.dateStr || '', LOGICAL_W - 32, 418);
  ctx.textAlign = 'left';

  ctx.restore();
}

/**
 * 渲染战报卡并返回 PNG DataURL（无 DOM 环境安全返回空字符串）。
 */
export function exportShareCardDataUrl(data: RunShareData): string {
  if (typeof document === 'undefined') return '';
  try {
    const canvas = document.createElement('canvas');
    renderShareCardCanvas(canvas, data);
    return typeof canvas.toDataURL === 'function' ? canvas.toDataURL('image/png') : '';
  } catch {
    return '';
  }
}

/**
 * 触发浏览器下载 PNG 战报海报（无 DOM 环境安全返回 false）。
 */
export function downloadShareCardPng(data: RunShareData, filename?: string): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const url = exportShareCardDataUrl(data);
    if (!url) return false;
    const link = document.createElement('a');
    const safeDate = (data.dateStr || 'run').replace(/[^0-9A-Za-z_-]+/g, '-');
    link.href = url;
    link.download = filename ?? `vortludo-run-${safeDate}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return true;
  } catch {
    return false;
  }
}

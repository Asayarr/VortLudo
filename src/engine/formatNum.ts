/**
 * Balatro-style number formatting for Endless Ante 9+ astronomical scores
 * and shared flame tier calculation across App, SidebarHud, and FxCanvas.
 */

export type FlameLevel = 0 | 1 | 2 | 3;

/**
 * Formats integer scores/targets/chips:
 * - Below 1,000,000: crisp exact integer (e.g. "24000", "985420")
 * - 1,000,000 and above: Balatro scientific notation (e.g. "1.25e6", "4.80e9", "3.14e12")
 */
export function formatBigNum(value: number): string {
  if (!Number.isFinite(value)) return '∞';
  const sign = value < 0 ? '-' : '';
  const abs = Math.abs(value);
  if (abs < 1_000_000) {
    return `${sign}${Math.floor(abs)}`;
  }
  const exp = Math.floor(Math.log10(abs));
  const mantissa = abs / Math.pow(10, exp);
  const rounded = Math.round(mantissa * 100) / 100;
  if (rounded >= 10) {
    return `${sign}${(rounded / 10).toFixed(2)}e${exp + 1}`;
  }
  return `${sign}${rounded.toFixed(2)}e${exp}`;
}

/**
 * Formats multipliers (may have up to 2 decimal places below 100,000;
 * switches to scientific notation at 100,000+).
 */
export function formatMult(value: number): string {
  if (!Number.isFinite(value)) return '∞';
  const sign = value < 0 ? '-' : '';
  const abs = Math.abs(value);
  if (abs >= 100_000) {
    const exp = Math.floor(Math.log10(abs));
    const mantissa = abs / Math.pow(10, exp);
    const rounded = Math.round(mantissa * 100) / 100;
    if (rounded >= 10) {
      return `${sign}${(rounded / 10).toFixed(2)}e${exp + 1}`;
    }
    return `${sign}${rounded.toFixed(2)}e${exp}`;
  }
  const clean = Math.round(abs * 100) / 100;
  return `${sign}${clean}`;
}

/**
 * Computes score-box flame tier:
 * - 0: idle / below threshold
 * - 1: Classic Orange flame (>= target or >= 400)
 * - 2: Electric Blue flame (>= target * 2 or >= 1200)
 * - 3: Astral Violet Supernova flame (>= 100,000, or Endless >= 50,000, or >= target * 5 && >= 3000)
 */
export function computeFlameLevel(
  liveProd: number,
  target: number,
  endless: boolean,
  lowPower: boolean,
): FlameLevel {
  if (lowPower || liveProd <= 0) return 0;
  const safeTarget = Math.max(1, target);
  if (
    liveProd >= 100_000 ||
    (endless && liveProd >= 50_000) ||
    (liveProd >= safeTarget * 5 && liveProd >= 3000)
  ) {
    return 3;
  }
  if (liveProd >= safeTarget * 2 || liveProd >= 1200) {
    return 2;
  }
  if (liveProd >= safeTarget || liveProd >= 400) {
    return 1;
  }
  return 0;
}

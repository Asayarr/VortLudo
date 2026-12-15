import { memo, type ReactElement } from 'react';
import { ICONS } from '@/data/icons';

/** 12x12 像素图标：按行合并连续像素成矩形，crispEdges 保证锐利，size 控制显示尺寸 */
export const PixelIcon = memo(function PixelIcon({
  name,
  color,
  light = '#fff6e0',
  size = 48,
}: {
  name: string;
  color: string;
  light?: string;
  size?: number;
}) {
  const rows = ICONS[name] ?? ICONS.star;
  const rects: ReactElement[] = [];
  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      if (ch === '.') {
        x++;
        continue;
      }
      let end = x;
      while (end < row.length && row[end] === ch) end++;
      rects.push(<rect key={`${x}-${y}`} x={x} y={y} width={end - x} height={1} fill={ch === 'w' ? light : color} />);
      x = end;
    }
  });
  return (
    <svg
      className="pixel-icon"
      style={{ width: size, height: size }}
      viewBox="0 0 12 12"
      shapeRendering="crispEdges"
      aria-hidden
    >
      {rects}
    </svg>
  );
});

import React from "react";

/** Hexágono (ponta para cima) — motivo extraído do teto de LEDs do estúdio M2. */
export const hexPoints = (cx: number, cy: number, r: number) =>
  Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i + Math.PI / 6;
    return `${cx + r * Math.cos(a)},${cy + r * Math.sin(a)}`;
  }).join(" ");

/** Colmeia de luz: hexágonos que acendem um a um (progress 0→1). */
export const HexCluster: React.FC<{
  cx: number;
  cy: number;
  r: number;
  rings?: number;
  progress: number;
  color?: string;
  stroke?: number;
  glow?: number;
  opacity?: number;
}> = ({ cx, cy, r, rings = 1, progress, color = "#F5F5F7", stroke = 6, glow = 18, opacity = 1 }) => {
  // coordenadas axiais
  const cells: { q: number; s: number; d: number }[] = [];
  for (let q = -rings; q <= rings; q++)
    for (let s = Math.max(-rings, -q - rings); s <= Math.min(rings, -q + rings); s++)
      cells.push({ q, s, d: Math.max(Math.abs(q), Math.abs(s), Math.abs(-q - s)) });
  cells.sort((a, b) => a.d - b.d || a.q - b.q);
  const w = Math.sqrt(3) * r;
  return (
    <g opacity={opacity}>
      <defs>
        <filter id={`hexglow${cx}${cy}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={glow} result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      {cells.map((c, i) => {
        const x = cx + w * (c.q + c.s / 2);
        const y = cy + 1.5 * r * c.s;
        const local = Math.min(1, Math.max(0, progress * cells.length - i));
        const per = 6 * r;
        return (
          <polygon
            key={i}
            points={hexPoints(x, y, r * 0.94)}
            fill="none"
            stroke={color}
            strokeWidth={stroke}
            strokeLinejoin="round"
            strokeDasharray={per}
            strokeDashoffset={per * (1 - local)}
            opacity={0.25 + 0.75 * local}
            filter={`url(#hexglow${cx}${cy})`}
          />
        );
      })}
    </g>
  );
};

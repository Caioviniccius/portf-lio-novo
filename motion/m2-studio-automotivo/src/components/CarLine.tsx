import React from "react";
import { C } from "../config/brand";

export type LineArt = { w: number; h: number; paths: { d: string; kind: string }[] };

/**
 * Traço de ouro desenhado progressivamente. As linhas vêm do próprio recurso fotorrealista
 * (scripts/trace_lines.py), então o traço encaixa exatamente sobre a foto revelada depois.
 */
export const LineDraw: React.FC<{
  art: LineArt;
  p: number;
  width: number;
  color?: string;
  glow?: number;
  innerOpacity?: number;
  style?: React.CSSProperties;
}> = ({ art, p, width, color = C.gold, glow = 1, innerOpacity = 0.55, style }) => {
  const sw = art.w / width; // espessura constante em pixels de tela
  return (
    <svg viewBox={`0 0 ${art.w} ${art.h}`} width={width} height={(width * art.h) / art.w} style={{ overflow: "visible", ...style }}>
      <defs>
        <filter id="lineGlow" x="-10%" y="-30%" width="120%" height="160%">
          <feGaussianBlur stdDeviation={5 * sw} result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      {art.paths.map((path, i) => {
        const outer = path.kind === "outer";
        const local = outer ? Math.min(1, p * 1.25) : Math.min(1, Math.max(0, p * 1.8 - 0.35 - (i / art.paths.length) * 0.45));
        if (local <= 0) return null;
        return (
          <path
            key={i}
            d={path.d}
            pathLength={1}
            fill="none"
            stroke={color}
            strokeWidth={(outer ? 2.4 : 1.3) * sw}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="1 1"
            strokeDashoffset={1 - local}
            opacity={(outer ? 1 : innerOpacity) * glow}
            filter="url(#lineGlow)"
          />
        );
      })}
    </svg>
  );
};

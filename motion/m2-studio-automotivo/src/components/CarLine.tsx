import React from "react";
import { C } from "../config/brand";

/**
 * Traço do sedã esportivo (perfil) — desenhado em ouro antes da revelação do carro fotorrealista.
 * Coordenadas em caixa 1000×360. `p` 0→1 controla o desenho.
 */
const PATHS = [
  // silhueta
  "M 40 250 C 35 215 45 190 80 180 L 210 168 C 260 160 300 110 360 95 C 430 78 540 76 600 90 C 650 100 700 140 740 158 C 820 168 900 175 945 190 C 965 200 970 225 960 250 L 870 258 A 75 75 0 0 0 720 258 L 300 258 A 75 75 0 0 0 150 258 Z",
  // vidros
  "M 380 110 C 430 94 530 92 588 102 C 622 110 655 134 684 152 L 372 158 Z",
  // linha de cintura
  "M 90 196 C 300 186 600 181 930 193",
  // porta
  "M 486 160 L 480 248",
  // farol
  "M 892 184 L 946 194",
  // rodas
  "M 857 262 A 62 62 0 1 1 733 262 A 62 62 0 1 1 857 262",
  "M 287 262 A 62 62 0 1 1 163 262 A 62 62 0 1 1 287 262",
  "M 825 262 A 30 30 0 1 1 765 262 A 30 30 0 1 1 825 262",
  "M 255 262 A 30 30 0 1 1 195 262 A 30 30 0 1 1 255 262",
];

export const CarLine: React.FC<{ p: number; width?: number; color?: string; glow?: number; style?: React.CSSProperties }> = ({
  p,
  width = 960,
  color = C.gold,
  glow = 1,
  style,
}) => (
  <svg viewBox="0 0 1000 360" width={width} height={(width * 360) / 1000} style={{ overflow: "visible", ...style }}>
    <defs>
      <filter id="carGlow" x="-20%" y="-50%" width="140%" height="200%">
        <feGaussianBlur stdDeviation={6} result="b" />
        <feMerge>
          <feMergeNode in="b" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
    {PATHS.map((d, i) => {
      const local = Math.min(1, Math.max(0, p * 1.6 - i * 0.07));
      return (
        <path
          key={i}
          d={d}
          pathLength={1}
          fill="none"
          stroke={color}
          strokeWidth={i === 0 ? 2.6 : 1.6}
          strokeLinecap="round"
          strokeDasharray="1 1"
          strokeDashoffset={1 - local}
          opacity={(i === 0 ? 1 : 0.7) * glow}
          filter="url(#carGlow)"
        />
      );
    })}
  </svg>
);

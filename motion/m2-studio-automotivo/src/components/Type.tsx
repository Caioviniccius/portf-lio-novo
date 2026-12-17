import React from "react";
import { interpolate } from "remotion";
import { C, FONT_DISPLAY, GOLD_GRADIENT, SILVER_GRADIENT } from "../config/brand";
import { EASE_OUT, prog } from "../lib/anim";

export type Fill = "ink" | "paper" | "gold" | "silver" | "muted";

const fillStyle = (fill: Fill, sheen = 0): React.CSSProperties => {
  if (fill === "gold" || fill === "silver") {
    return {
      backgroundImage: fill === "gold" ? GOLD_GRADIENT : SILVER_GRADIENT,
      backgroundSize: "250% 100%",
      backgroundPosition: `${100 - sheen * 100}% 0%`,
      WebkitBackgroundClip: "text",
      backgroundClip: "text",
      color: "transparent",
    };
  }
  return { color: fill === "ink" ? C.ink : fill === "paper" ? C.paper : C.muted };
};

/**
 * Palavra cinética: entra com desfoque direcional, deslocamento e compressão de entrelinha.
 * `t` é o frame local; `at` é o frame de entrada.
 */
export const Word: React.FC<{
  t: number;
  at: number;
  children: string;
  size: number;
  weight?: number;
  fill?: Fill;
  dur?: number;
  from?: "below" | "above" | "zoom";
  sheen?: number;
  tracking?: number;
  style?: React.CSSProperties;
}> = ({ t, at, children, size, weight = 600, fill = "paper", dur = 34, from = "below", sheen = 0, tracking = -0.045, style }) => {
  const p = prog(t, at, dur, EASE_OUT);
  const blur = interpolate(p, [0, 1], [22, 0]);
  const dy = from === "below" ? (1 - p) * 0.55 : from === "above" ? -(1 - p) * 0.55 : 0;
  const sc = from === "zoom" ? interpolate(p, [0, 1], [1.6, 1]) : interpolate(p, [0, 1], [1.08, 1]);
  return (
    <span
      style={{
        display: "inline-block",
        fontFamily: FONT_DISPLAY,
        fontSize: size,
        fontWeight: weight,
        letterSpacing: `${tracking + (1 - p) * 0.08}em`,
        lineHeight: 1,
        opacity: p,
        filter: blur > 0.05 ? `blur(${blur}px)` : undefined,
        transform: `translateY(${dy}em) scale(${sc})`,
        transformOrigin: "50% 80%",
        whiteSpace: "pre",
        paddingBottom: "0.08em",
        ...fillStyle(fill, sheen),
        ...style,
      }}
    >
      {children}
    </span>
  );
};

/** Rótulo pequeno em caixa-alta espaçada (microtipografia). */
export const Label: React.FC<{ children: React.ReactNode; color?: string; size?: number; style?: React.CSSProperties }> = ({
  children,
  color = C.gold,
  size = 22,
  style,
}) => (
  <div
    style={{
      fontFamily: "Inter, sans-serif",
      fontWeight: 600,
      fontSize: size,
      letterSpacing: "0.32em",
      textTransform: "uppercase",
      color,
      ...style,
    }}
  >
    {children}
  </div>
);

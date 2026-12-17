import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C } from "../config/brand";

/** Fundo claro: branco sofisticado com malha de luz prateada que respira. */
export const PaperBackground: React.FC<{ warmth?: number }> = ({ warmth = 0.5 }) => {
  const f = useCurrentFrame();
  const x1 = 30 + Math.sin(f * 0.006) * 8;
  const y1 = 18 + Math.cos(f * 0.005) * 6;
  const x2 = 78 + Math.cos(f * 0.004) * 8;
  const y2 = 82 + Math.sin(f * 0.0055) * 5;
  return (
    <AbsoluteFill
      style={{
        background: [
          `radial-gradient(60% 40% at ${x1}% ${y1}%, rgba(255,255,255,1) 0%, rgba(255,255,255,0) 70%)`,
          `radial-gradient(70% 45% at ${x2}% ${y2}%, rgba(212,175,55,${0.16 * warmth}) 0%, rgba(212,175,55,0) 70%)`,
          `radial-gradient(90% 60% at 50% 110%, rgba(160,160,168,0.35) 0%, rgba(160,160,168,0) 70%)`,
          C.paper,
        ].join(","),
      }}
    />
  );
};

/** Fundo escuro com uma "fita de luz" dourada difusa — o passe de polimento como luz ambiente. */
export const InkBackground: React.FC<{ glow?: number; glowX?: number; glowY?: number; ribbon?: number }> = ({
  glow = 1,
  glowX = 50,
  glowY = 42,
  ribbon = 1,
}) => {
  const f = useCurrentFrame();
  const sway = Math.sin(f * 0.01) * 40;
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(55% 32% at ${glowX}% ${glowY}%, rgba(212,175,55,${0.18 * glow}) 0%, rgba(212,175,55,${0.05 * glow}) 45%, rgba(0,0,0,0) 75%)`,
        }}
      />
      {ribbon > 0 ? (
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 0.55 * ribbon }}>
          <defs>
            <linearGradient id="rib" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor={C.goldDeep} stopOpacity="0" />
              <stop offset="0.45" stopColor={C.gold} stopOpacity="0.9" />
              <stop offset="0.6" stopColor={C.goldLight} stopOpacity="0.7" />
              <stop offset="1" stopColor={C.goldDeep} stopOpacity="0" />
            </linearGradient>
            <filter id="ribBlur" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="38" />
            </filter>
          </defs>
          <path
            d={`M -200 ${1500 + sway} C 200 ${1200 - sway}, 700 ${1650 + sway}, 1300 ${1050 - sway}`}
            stroke="url(#rib)"
            strokeWidth={90}
            fill="none"
            filter="url(#ribBlur)"
          />
          <path
            d={`M -200 ${1500 + sway} C 200 ${1200 - sway}, 700 ${1650 + sway}, 1300 ${1050 - sway}`}
            stroke="url(#rib)"
            strokeWidth={2}
            fill="none"
            opacity={0.5}
          />
        </svg>
      ) : null}
    </AbsoluteFill>
  );
};

/** Granulação animada + vinheta — acabamento de película. */
export const FilmFinish: React.FC<{ grain?: number; vignette?: number }> = ({ grain = 0.07, vignette = 0.55 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(120% 80% at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,${vignette}) 100%)`,
        }}
      />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: grain, mixBlendMode: "overlay" }}>
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={f % 24} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>
    </AbsoluteFill>
  );
};

/** Saída de cena: desfoque + escurecimento progressivo da imagem inteira (0→1). */
export const DiveOut: React.FC<{ p: number; color?: string }> = ({ p, color = "10,10,10" }) =>
  p > 0 ? (
    <AbsoluteFill style={{ backdropFilter: `blur(${p * 16}px)`, background: `rgba(${color},${p})`, pointerEvents: "none" }} />
  ) : null;

/** Entrada de cena: vem do preto, focando. */
export const FocusIn: React.FC<{ p: number; color?: string }> = ({ p, color = "10,10,10" }) =>
  p < 1 ? (
    <AbsoluteFill style={{ backdropFilter: `blur(${(1 - p) * 16}px)`, background: `rgba(${color},${1 - p})`, pointerEvents: "none" }} />
  ) : null;

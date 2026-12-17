import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { C, FONT_DISPLAY, GOLD_GRADIENT } from "../config/brand";
import { COPY } from "../config/copy";
import { hexPoints } from "../components/Hex";
import { IconCamera, IconChat, IconPin } from "../components/Icons";
import { FilmFinish, InkBackground } from "../components/Surfaces";
import { EASE_IN_OUT, EASE_OUT, prog } from "../lib/anim";

/**
 * CENA 07 — Encerramento (29–35 s, 360f)
 * Linhas de ouro convergem e traçam um hexágono; a logo original é revelada por uma máscara de luz
 * (sem alterar proporções/cores). Chamada + contatos estáveis dentro da área segura.
 */
export const S07_DUR = 360;
const LCX = 540, LCY = 700;

const LINES = [
  { from: [-100, 200], c: [300, 260] },
  { from: [1180, 160], c: [800, 300] },
  { from: [-100, 1200], c: [260, 1000] },
  { from: [1180, 1240], c: [820, 980] },
  { from: [540, -100], c: [600, 300] },
  { from: [540, 1900], c: [480, 1200] },
];

export const S07End: React.FC = () => {
  const t = useCurrentFrame();
  const conv = prog(t, 0, 50, EASE_IN_OUT);
  const hex = prog(t, 36, 40, EASE_IN_OUT);
  const reveal = prog(t, 62, 48, EASE_IN_OUT);
  const settle = prog(t, 62, 120, EASE_OUT);
  const ctaIn = prog(t, 120, 36, EASE_OUT);
  const rows = [
    { Icon: IconChat, text: COPY.s07.whatsapp, big: true },
    { Icon: IconCamera, text: COPY.s07.instagram, big: false },
    { Icon: IconPin, text: COPY.s07.city, big: false },
  ];
  const shimmer = prog(t, 200, 80, EASE_IN_OUT);
  return (
    <AbsoluteFill style={{ background: C.ink, overflow: "hidden" }}>
      <InkBackground glow={interpolate(reveal, [0, 1], [0.4, 1.15])} glowY={36} ribbon={0.3} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="lg" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="5" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {LINES.map((l, i) => {
          const local = Math.min(1, Math.max(0, conv * 1.4 - i * 0.07));
          const fade = 1 - prog(t, 70, 40);
          return (
            <path
              key={i}
              d={`M ${l.from[0]} ${l.from[1]} Q ${l.c[0]} ${l.c[1]} ${LCX} ${LCY}`}
              stroke={C.gold}
              strokeWidth={2}
              fill="none"
              pathLength={1}
              strokeDasharray="0.35 1"
              strokeDashoffset={interpolate(local, [0, 1], [0.35, -0.65])}
              opacity={fade}
              filter="url(#lg)"
            />
          );
        })}
        <polygon
          points={hexPoints(LCX, LCY, 330)}
          fill="none"
          stroke={C.gold}
          strokeWidth={2}
          pathLength={1}
          strokeDasharray="1 1"
          strokeDashoffset={1 - hex}
          opacity={interpolate(reveal, [0, 1], [1, 0.22])}
          filter="url(#lg)"
        />
      </svg>
      {/* logo original — revelação por máscara de luz */}
      <div
        style={{
          position: "absolute",
          left: LCX - 480,
          top: LCY - 320,
          width: 960,
          height: 640,
          transform: `scale(${interpolate(settle, [0, 1], [1.08, 1])})`,
          WebkitMaskImage: `linear-gradient(105deg, #000 ${reveal * 130 - 30}%, transparent ${reveal * 130}%)`,
          maskImage: `linear-gradient(105deg, #000 ${reveal * 130 - 30}%, transparent ${reveal * 130}%)`,
        }}
      >
        <Img src={staticFile("brand/m2-logo-original.png")} style={{ width: "100%", height: "100%" }} />
      </div>
      {/* CTA */}
      <AbsoluteFill style={{ alignItems: "center", top: 1060 }}>
        <div
          style={{
            opacity: ctaIn,
            transform: `translateY(${(1 - ctaIn) * 40}px)`,
            padding: "30px 64px",
            borderRadius: 999,
            backgroundImage: GOLD_GRADIENT,
            backgroundSize: "250% 100%",
            backgroundPosition: `${100 - shimmer * 100}% 0`,
            boxShadow: "0 20px 60px rgba(212,175,55,0.35), inset 0 2px 0 rgba(255,255,255,0.5)",
            fontFamily: FONT_DISPLAY,
            fontWeight: 800,
            fontSize: 56,
            letterSpacing: "-0.02em",
            color: C.ink,
          }}
        >
          {COPY.s07.cta}
        </div>
        <div style={{ marginTop: 56, display: "flex", flexDirection: "column", gap: 26, alignItems: "flex-start" }}>
          {rows.map(({ Icon, text, big }, i) => {
            const p = prog(t, 140 + i * 10, 30, EASE_OUT);
            return (
              <div key={text} style={{ display: "flex", alignItems: "center", gap: 24, opacity: p, transform: `translateX(${(1 - p) * -30}px)` }}>
                <div style={{ color: C.gold, display: "flex" }}>
                  <Icon size={big ? 50 : 42} />
                </div>
                <div style={{ fontFamily: FONT_DISPLAY, fontWeight: big ? 800 : 500, fontSize: big ? 58 : 42, color: big ? C.paper : C.silver, letterSpacing: "-0.01em" }}>{text}</div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
      <FilmFinish />
    </AbsoluteFill>
  );
};

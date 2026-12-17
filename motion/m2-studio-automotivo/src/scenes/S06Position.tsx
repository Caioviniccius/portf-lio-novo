import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C } from "../config/brand";
import { COPY } from "../config/copy";
import { HexCluster } from "../components/Hex";
import { FilmFinish, InkBackground, PaperBackground } from "../components/Surfaces";
import { Word } from "../components/Type";
import { EASE_IN_OUT, prog } from "../lib/anim";

/**
 * CENA 06 — Posicionamento (25–29 s, 240f)
 * Menos elementos, mais tipografia. "Não é apenas estética." recua; "É valorização." assume.
 * Um passe de polimento (faixa de luz diagonal) vira o fundo para preto: "Outro nível de cuidado."
 */
export const S06_DUR = 240;
const SWEEP = 150;

export const S06Position: React.FC = () => {
  const t = useCurrentFrame();
  const aWords = COPY.s06.a.split(" ");
  const bWords = COPY.s06.b.split(" ");
  const recede = prog(t, 62, 40, EASE_IN_OUT);
  const sweep = prog(t, SWEEP, 46, EASE_IN_OUT);
  const bandX = interpolate(sweep, [0, 1], [-700, 1900]);
  return (
    <AbsoluteFill style={{ background: C.paper, overflow: "hidden" }}>
      <PaperBackground warmth={0.8} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
        <div
          style={{
            display: "flex",
            gap: 16,
            transform: `translateY(${-recede * 150}px) scale(${1 - recede * 0.3})`,
            opacity: 1 - recede * 0.45,
            filter: recede > 0 ? `blur(${recede * 1.5}px)` : undefined,
          }}
        >
          {aWords.map((w, i) => (
            <Word key={i} t={t} at={4 + i * 6} size={80} weight={i === 2 ? 300 : 600} fill="ink">
              {w}
            </Word>
          ))}
        </div>
        <div style={{ display: "flex", gap: 26, marginTop: -40, alignItems: "baseline" }}>
          <Word t={t} at={78} size={150} weight={300} fill="ink">{bWords[0]}</Word>
          <Word t={t} at={86} size={150} weight={800} fill="gold" sheen={prog(t, 96, 60, EASE_IN_OUT)}>{bWords[1]}</Word>
        </div>
      </AbsoluteFill>
      {/* lado escuro: tudo à esquerda da faixa */}
      <AbsoluteFill style={{ clipPath: `polygon(0 0, ${bandX + 320}px 0, ${bandX - 320}px 1920px, 0 1920px)` }}>
        <InkBackground glow={1.1} glowY={50} ribbon={0.5} />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <HexCluster cx={540} cy={960} r={210} rings={1} progress={prog(t, SWEEP + 20, 50)} color={C.gold} stroke={2.5} glow={14} opacity={0.32} />
        </svg>
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
          <Word t={t} at={SWEEP + 16} size={118} weight={300} fill="paper">{COPY.s06.c[0]}</Word>
          <Word t={t} at={SWEEP + 26} size={118} weight={800} fill="gold" sheen={prog(t, SWEEP + 40, 50)}>{COPY.s06.c[1]}</Word>
        </AbsoluteFill>
      </AbsoluteFill>
      {/* faixa de luz do polimento */}
      <div
        style={{
          position: "absolute",
          top: -200,
          left: bandX - 60,
          width: 120,
          height: 2400,
          rotate: "18.5deg",
          transformOrigin: "50% 50%",
          background: "linear-gradient(90deg, rgba(242,220,147,0), rgba(255,247,222,0.95), rgba(242,220,147,0))",
          filter: "blur(10px)",
          opacity: sweep > 0 && sweep < 1 ? 1 : 0,
        }}
      />
      <FilmFinish vignette={interpolate(sweep, [0, 1], [0.12, 0.55])} />
    </AbsoluteFill>
  );
};

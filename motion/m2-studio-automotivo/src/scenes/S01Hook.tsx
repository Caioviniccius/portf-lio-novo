import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C } from "../config/brand";
import { COPY } from "../config/copy";
import { HexCluster } from "../components/Hex";
import { FilmFinish, InkBackground, PaperBackground } from "../components/Surfaces";
import { Word } from "../components/Type";
import { EASE_IN_OUT, EASE_OUT, prog } from "../lib/anim";

/**
 * CENA 01 — Gancho (0–4 s @60fps = 240f)
 * Pergunta em tipografia cinética sobre fundo claro; "apenas" explode em escala e ouro.
 * Expansão orgânica a partir de "apenas" vira o fundo para preto e revela "Merece muito mais."
 */
export const S01_DUR = 240;
const EXPAND_AT = 132; // início da expansão (impacto sonoro em ~EXPAND_AT+14)

export const S01Hook: React.FC = () => {
  const t = useCurrentFrame();
  const q = COPY.s01.question;
  const push = interpolate(t, [0, EXPAND_AT + 20], [1, 1.07], { extrapolateRight: "clamp", easing: EASE_IN_OUT });
  const expand = prog(t, EXPAND_AT, 40, EASE_IN_OUT);
  const radius = interpolate(expand, [0, 1], [0, 1500]);
  // ponto de origem da expansão = centro da palavra "apenas"
  const ox = 540, oy = 905;
  const qOut = prog(t, EXPAND_AT + 14, 26);
  return (
    <AbsoluteFill style={{ background: C.paper, overflow: "hidden" }}>
      {/* --- Pergunta (claro) --- */}
      <AbsoluteFill>
        <PaperBackground />
        <AbsoluteFill
          style={{
            justifyContent: "center",
            alignItems: "center",
            transform: `scale(${push * (1 + qOut * 0.25)})`,
            filter: qOut > 0 ? `blur(${qOut * 18}px)` : undefined,
            opacity: 1 - qOut,
          }}
        >
          <div style={{ display: "flex", gap: 22, marginTop: -40 }}>
            <Word t={t} at={4} size={96} weight={500} fill="ink">{q[0]}</Word>
            <Word t={t} at={12} size={96} weight={500} fill="ink">{q[1]}</Word>
            <Word t={t} at={20} size={96} weight={500} fill="ink">{q[2]}</Word>
          </div>
          <div style={{ marginTop: 6, marginBottom: 2 }}>
            <Word t={t} at={34} size={232} weight={800} fill="gold" from="zoom" dur={40} sheen={prog(t, 50, 90, EASE_IN_OUT)} tracking={-0.06}>
              {q[3]}
            </Word>
          </div>
          <div style={{ display: "flex", gap: 22 }}>
            <Word t={t} at={62} size={96} weight={300} fill="ink">{q[4]}</Word>
            <Word t={t} at={72} size={96} weight={300} fill="ink">{q[5]}</Word>
          </div>
          {/* sublinhado de precisão sob "apenas" */}
          <div
            style={{
              position: "absolute",
              top: 1078,
              left: 540 - 300 * prog(t, 52, 40),
              width: 600 * prog(t, 52, 40),
              height: 3,
              background: `linear-gradient(90deg, rgba(212,175,55,0), ${C.gold}, rgba(212,175,55,0))`,
            }}
          />
        </AbsoluteFill>
      </AbsoluteFill>

      {/* --- Resposta (escuro) revelada por expansão circular --- */}
      <AbsoluteFill style={{ clipPath: `circle(${radius}px at ${ox}px ${oy}px)` }}>
        <InkBackground glow={1.2} glowY={47} />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <HexCluster cx={540} cy={900} r={150} rings={2} progress={prog(t, EXPAND_AT + 22, 70)} color={C.gold} stroke={2} glow={10} opacity={0.14} />
        </svg>
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", transform: `scale(${interpolate(t, [EXPAND_AT, S01_DUR], [1.12, 1], { easing: EASE_OUT, extrapolateRight: "clamp" })})` }}>
          <Word t={t} at={EXPAND_AT + 18} size={92} weight={400} fill="silver" style={{ marginBottom: 18 }}>
            {COPY.s01.answer[0]}
          </Word>
          <div style={{ display: "flex", gap: 34, alignItems: "baseline" }}>
            <Word t={t} at={EXPAND_AT + 28} size={196} weight={800} fill="paper">{COPY.s01.answer[1]}</Word>
          </div>
          <Word t={t} at={EXPAND_AT + 38} size={196} weight={800} fill="gold" sheen={prog(t, EXPAND_AT + 50, 70)}>
            {COPY.s01.answer[2]}
          </Word>
        </AbsoluteFill>
      </AbsoluteFill>
      {/* anel de luz na borda da expansão */}
      {expand > 0 && expand < 1 ? (
        <div
          style={{
            position: "absolute",
            left: ox - radius,
            top: oy - radius,
            width: radius * 2,
            height: radius * 2,
            borderRadius: "50%",
            boxShadow: `0 0 0 3px rgba(242,220,147,${0.9 * (1 - expand)}), 0 0 80px 20px rgba(212,175,55,${0.5 * (1 - expand)})`,
          }}
        />
      ) : null}
      <FilmFinish vignette={interpolate(expand, [0, 1], [0.12, 0.55])} />
    </AbsoluteFill>
  );
};

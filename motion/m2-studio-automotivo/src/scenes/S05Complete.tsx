import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { C, FONT_UI } from "../config/brand";
import { COPY } from "../config/copy";
import { hexPoints } from "../components/Hex";
import { IconAir, IconEngine, IconLight, IconSeat } from "../components/Icons";
import { FilmFinish, InkBackground } from "../components/Surfaces";
import { Label, Word } from "../components/Type";
import { EASE_IN_OUT, EASE_OUT, prog } from "../lib/anim";

/**
 * CENA 05 — Cuidado completo (19–25 s, 360f)
 * Interface automotiva própria: um visor circular (lente) cercado por um anel seletor com 4 nós.
 * Cada categoria entra por uma íris que nasce do seu nó, com visual próprio (recursos Higgsfield).
 */
export const S05_DUR = 360;
const STEP = 80;
const FIRST = 24;
const ICONS = [IconAir, IconSeat, IconEngine, IconLight];
const ANG = [-135, -45, 45, 135].map((d) => (d * Math.PI) / 180);
const CX = 540, CY = 900, RV = 330, RR = 410;

const DEFAULT_ASSETS = ["higgsfield/interior_clean.jpg", "higgsfield/seat_leather_macro.jpg", "higgsfield/engine_bay_clean.jpg", "higgsfield/headlight_macro.jpg"];

export const S05Complete: React.FC<{ assets?: (string | null)[] }> = ({ assets = DEFAULT_ASSETS }) => {
  const t = useCurrentFrame();
  const items = COPY.s05.items;
  const active = Math.max(0, Math.min(3, Math.floor((t - FIRST) / STEP)));
  const uiIn = prog(t, 0, 40, EASE_OUT);
  const ringP = prog(t, 6, 60, EASE_IN_OUT);
  return (
    <AbsoluteFill style={{ background: C.ink, overflow: "hidden" }}>
      <InkBackground glow={0.7} glowY={47} ribbon={0.25} />
      <AbsoluteFill style={{ alignItems: "center", top: 300, opacity: uiIn }}>
        <Label>{COPY.s05.title}</Label>
      </AbsoluteFill>
      {/* visor + íris por categoria */}
      {items.map((it, i) => {
        const start = FIRST + i * STEP;
        const iris = prog(t, start, 42, EASE_IN_OUT);
        if (t < start) return null;
        const nx = CX + Math.cos(ANG[i]) * RR, ny = CY + Math.sin(ANG[i]) * RR;
        const ox = interpolate(iris, [0, 1], [nx, CX]), oy = interpolate(iris, [0, 1], [ny, CY]);
        const rad = interpolate(iris, [0, 1], [0, RV * 2.2]);
        const parallax = (t - start) * 0.35;
        const Icon = ICONS[i];
        return (
          <div
            key={it.key}
            style={{
              position: "absolute",
              left: CX - RV,
              top: CY - RV,
              width: RV * 2,
              height: RV * 2,
              borderRadius: "50%",
              overflow: "hidden",
              clipPath: `circle(${rad}px at ${ox - (CX - RV)}px ${oy - (CY - RV)}px)`,
            }}
          >
            {assets[i] ? (
              <Img src={staticFile(assets[i]!)} style={{ width: "120%", height: "120%", objectFit: "cover", marginLeft: "-10%", marginTop: `${-10 + parallax * 0.02}%`, scale: String(1.1 - iris * 0.08), filter: `brightness(${0.75 + iris * 0.25})` }} />
            ) : (
              <div style={{ width: "100%", height: "100%", background: `radial-gradient(circle at ${40 + i * 6}% 35%, #2a2418 0%, #121212 55%, #070707 100%)`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 22 }}>
                <div style={{ color: C.gold, opacity: 0.9, transform: `scale(${1.08 - iris * 0.08}) translateY(${-parallax * 0.2}px)` }}>
                  <Icon size={200} />
                </div>
                <div style={{ fontFamily: FONT_UI, fontSize: 20, letterSpacing: "0.25em", color: "rgba(245,245,247,0.45)" }}>RECURSO HIGGSFIELD</div>
              </div>
            )}
          </div>
        );
      })}
      {/* lente: vinheta interna + reflexo de vidro sobre a foto */}
      <div
        style={{
          position: "absolute",
          left: CX - RV,
          top: CY - RV,
          width: RV * 2,
          height: RV * 2,
          borderRadius: "50%",
          opacity: uiIn,
          boxShadow: "inset 0 0 90px 30px rgba(0,0,0,0.85), inset 0 0 0 1px rgba(255,255,255,0.08)",
          background: "linear-gradient(155deg, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0) 38%, rgba(0,0,0,0) 62%, rgba(212,175,55,0.10) 100%)",
        }}
      />
      {/* aro de vidro do visor */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <defs>
          <linearGradient id="rim" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.55" />
            <stop offset="0.5" stopColor="#ffffff" stopOpacity="0.05" />
            <stop offset="1" stopColor={C.gold} stopOpacity="0.6" />
          </linearGradient>
        </defs>
        <circle cx={CX} cy={CY} r={RV} fill="none" stroke="url(#rim)" strokeWidth={3} opacity={uiIn} />
        {/* anel seletor */}
        <circle cx={CX} cy={CY} r={RR} fill="none" stroke="rgba(245,245,247,0.12)" strokeWidth={2} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - ringP} />
        {/* marcações finas */}
        {Array.from({ length: 72 }, (_, k) => {
          const a = (k / 72) * Math.PI * 2;
          const on = k / 72 < ringP;
          const L = k % 6 === 0 ? 14 : 6;
          return (
            <line key={k} x1={CX + Math.cos(a) * (RR + 18)} y1={CY + Math.sin(a) * (RR + 18)} x2={CX + Math.cos(a) * (RR + 18 + L)} y2={CY + Math.sin(a) * (RR + 18 + L)} stroke="rgba(245,245,247,0.3)" strokeWidth={1.5} opacity={on ? 1 : 0} />
          );
        })}
        {/* arco de progresso até a categoria ativa */}
        {(() => {
          const startA = ANG[0];
          const target = startA + (Math.PI / 2) * (active + prog(t, FIRST + active * STEP, 42, EASE_IN_OUT)) - Math.PI / 2;
          const a0 = startA, a1 = Math.max(a0 + 0.001, target);
          const large = a1 - a0 > Math.PI ? 1 : 0;
          return t > FIRST ? (
            <path d={`M ${CX + Math.cos(a0) * RR} ${CY + Math.sin(a0) * RR} A ${RR} ${RR} 0 ${large} 1 ${CX + Math.cos(a1) * RR} ${CY + Math.sin(a1) * RR}`} fill="none" stroke={C.gold} strokeWidth={3} strokeLinecap="round" />
          ) : null;
        })()}
      </svg>
      {/* nós do seletor */}
      {items.map((it, i) => {
        const Icon = ICONS[i];
        const nx = CX + Math.cos(ANG[i]) * RR, ny = CY + Math.sin(ANG[i]) * RR;
        const isOn = i === active && t >= FIRST;
        const done = i < active;
        const pop = prog(t, 20 + i * 6, 30, EASE_OUT);
        const hl = isOn ? prog(t, FIRST + i * STEP, 20) : 0;
        return (
          <div
            key={it.key}
            style={{
              position: "absolute",
              left: nx - 46,
              top: ny - 46,
              width: 92,
              height: 92,
              transform: `scale(${pop * (1 + hl * 0.12)})`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: isOn ? C.ink : done ? C.gold : C.silver,
            }}
          >
            <svg width={92} height={92} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
              <polygon points={hexPoints(46, 46, 46)} fill={isOn ? C.gold : "rgba(18,18,18,0.85)"} stroke={isOn ? C.goldLight : done ? C.gold : "rgba(245,245,247,0.25)"} strokeWidth={2} style={{ filter: isOn ? "drop-shadow(0 0 22px rgba(212,175,55,0.7))" : undefined }} />
            </svg>
            <div style={{ position: "relative" }}>
              <Icon size={40} />
            </div>
          </div>
        );
      })}
      {/* título da categoria */}
      {items.map((it, i) => {
        const start = FIRST + i * STEP;
        if (t < start || t >= start + STEP + 6) return null;
        const out = i < 3 ? prog(t, start + STEP - 8, 12) : 0;
        const words = it.label.split(" ");
        return (
          <AbsoluteFill key={it.key} style={{ alignItems: "center", top: 1400, opacity: 1 - out, filter: out > 0 ? `blur(${out * 14}px)` : undefined }}>
            <div style={{ display: "flex", gap: 18, flexWrap: "wrap", justifyContent: "center", width: 900 }}>
              {words.map((w, k) => (
                <Word key={k} t={t} at={start + 14 + k * 5} size={72} weight={k === 0 ? 800 : 500} fill={k === 0 ? "paper" : "silver"}>
                  {w}
                </Word>
              ))}
            </div>
            <div style={{ marginTop: 22, opacity: prog(t, start + 28, 24), display: "flex", gap: 20, alignItems: "center" }}>
              <Label color={C.gold}>{`0${i + 1} / 04`}</Label>
              <Label color="rgba(245,245,247,0.55)">{it.sub}</Label>
            </div>
          </AbsoluteFill>
        );
      })}
      <FilmFinish />
    </AbsoluteFill>
  );
};

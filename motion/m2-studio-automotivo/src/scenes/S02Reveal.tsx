import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { C } from "../config/brand";
import { COPY } from "../config/copy";
import { CarLine } from "../components/CarLine";
import { GlassPill } from "../components/Glass";
import { FilmFinish, InkBackground } from "../components/Surfaces";
import { Label } from "../components/Type";
import { CameraRig } from "../components/three/CameraRig";
import { GlyphKind, Medallion } from "../components/three/Glyphs";
import { StudioEnv } from "../components/three/StudioEnv";
import { EASE_IN_OUT, EASE_OUT, prog } from "../lib/anim";
import { makeProjector } from "../lib/project";

/**
 * CENA 02 — Apresentação (4–8 s, 240f)
 * O carro é desenhado por um traço de ouro e preenchido por uma máscara de luz (recurso Higgsfield
 * `car_hero_34.png`). Três medalhões 3D orbitam o carro: Cuidado · Brilho · Proteção.
 */
export const S02_DUR = 240;
const CAM = { position: [0, 2.4, 11] as [number, number, number], target: [0, 0.2, 0] as [number, number, number], fov: 34 };
const KINDS: GlyphKind[] = ["drop", "sparkle", "shield"];

export const S02Reveal: React.FC<{ carSrc?: string | null }> = ({ carSrc = null }) => {
  const t = useCurrentFrame();
  const draw = prog(t, 0, 80, EASE_IN_OUT);
  const fill = prog(t, 60, 70, EASE_IN_OUT);
  const orbitIn = prog(t, 70, 60, EASE_OUT);
  const angle = interpolate(t, [0, S02_DUR], [-0.6, 0.9]) + (1 - orbitIn) * -1.2;
  const project = makeProjector(CAM, 1080, 1920);
  const R = { x: 1.5, z: 2.0, y: 1.55 };
  const items = KINDS.map((k, i) => {
    const a = angle + (i * Math.PI * 2) / 3;
    const pos: [number, number, number] = [Math.sin(a) * R.x * orbitIn, 0.15 - Math.cos(a) * R.y * orbitIn, Math.cos(a) * R.z * orbitIn];
    return { k, i, a, pos, scr: project(pos) };
  });
  const carY = 1010;
  return (
    <AbsoluteFill style={{ background: C.ink, overflow: "hidden" }}>
      <InkBackground glow={0.9} glowY={52} ribbon={0.6} />
      {/* rótulo superior */}
      <AbsoluteFill style={{ alignItems: "center", top: 330, opacity: prog(t, 20, 30) }}>
        <Label>M2 Studio Automotivo</Label>
      </AbsoluteFill>
      {/* medalhões atrás do carro */}
      <AbsoluteFill>
        <ThreeCanvas width={1080} height={1920}>
          <StudioEnv warm={0.5} />
          <CameraRig {...CAM} />
          {items.filter((it) => it.pos[2] < 0).map((it) => (
            <Medallion key={it.k} kind={it.k} position={it.pos} rotY={-it.a * 0.35} scale={0.36} glyphTilt={Math.sin(t * 0.03 + it.i) * 0.4} />
          ))}
        </ThreeCanvas>
      </AbsoluteFill>
      {/* carro: traço + preenchimento */}
      <AbsoluteFill style={{ alignItems: "center", top: carY - 175 }}>
        <div style={{ position: "relative", width: 960, height: 346 }}>
          {/* reflexo no piso */}
          <div style={{ position: "absolute", left: 60, right: 60, top: 300, height: 70, borderRadius: "50%", background: "radial-gradient(closest-side, rgba(212,175,55,0.35), rgba(0,0,0,0))", filter: "blur(18px)", opacity: fill }} />
          {carSrc ? (
            <Img
              src={staticFile(carSrc)}
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                objectFit: "contain",
                clipPath: `inset(0 ${100 - fill * 100}% 0 0)`,
              }}
            />
          ) : (
            // placeholder do recurso Higgsfield: silhueta preenchida com reflexo de estúdio
            <svg viewBox="0 0 1000 360" width={960} height={346} style={{ position: "absolute", inset: 0, clipPath: `inset(0 ${100 - fill * 100}% 0 0)` }}>
              <defs>
                <linearGradient id="body" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#3a3a3e" />
                  <stop offset="0.35" stopColor="#0d0d0e" />
                  <stop offset="0.55" stopColor="#1c1c1f" />
                  <stop offset="1" stopColor="#050505" />
                </linearGradient>
              </defs>
              <path d="M 40 250 C 35 215 45 190 80 180 L 210 168 C 260 160 300 110 360 95 C 430 78 540 76 600 90 C 650 100 700 140 740 158 C 820 168 900 175 945 190 C 965 200 970 225 960 250 L 870 258 A 75 75 0 0 0 720 258 L 300 258 A 75 75 0 0 0 150 258 Z" fill="url(#body)" />
              <path d="M 380 110 C 430 94 530 92 588 102 C 622 110 655 134 684 152 L 372 158 Z" fill="#050506" />
              <circle cx="795" cy="262" r="62" fill="#070707" stroke="#2b2b2b" strokeWidth="3" />
              <circle cx="225" cy="262" r="62" fill="#070707" stroke="#2b2b2b" strokeWidth="3" />
            </svg>
          )}
          <CarLine p={draw} width={960} glow={interpolate(fill, [0, 1], [1, 0.45])} style={{ position: "absolute", inset: 0 }} />
          {/* varredura de luz que acompanha a máscara */}
          <div
            style={{
              position: "absolute",
              top: -40,
              bottom: -40,
              left: `${fill * 100}%`,
              width: 6,
              background: `linear-gradient(180deg, rgba(242,220,147,0), ${C.goldLight}, rgba(242,220,147,0))`,
              boxShadow: "0 0 40px 10px rgba(212,175,55,0.45)",
              opacity: fill > 0.01 && fill < 0.99 ? 1 : 0,
            }}
          />
        </div>
      </AbsoluteFill>
      {/* medalhões na frente do carro */}
      <AbsoluteFill>
        <ThreeCanvas width={1080} height={1920}>
          <StudioEnv warm={0.5} />
          <CameraRig {...CAM} />
          {items.filter((it) => it.pos[2] >= 0).map((it) => (
            <Medallion key={it.k} kind={it.k} position={it.pos} rotY={-it.a * 0.35} scale={0.36} glyphTilt={Math.sin(t * 0.03 + it.i) * 0.4} />
          ))}
        </ThreeCanvas>
      </AbsoluteFill>
      {/* rótulos ancorados aos medalhões */}
      {items.map((it) => {
        const depth = (it.pos[2] / R.z + 1) / 2; // 0 atrás → 1 frente
        return (
          <div
            key={it.k}
            style={{
              position: "absolute",
              left: it.scr.x,
              top: it.scr.y + 70 + depth * 50,
              transform: `translate(-50%, 0) scale(${0.72 + depth * 0.38})`,
              opacity: orbitIn * (0.45 + depth * 0.55),
              filter: depth < 0.35 ? `blur(${(0.35 - depth) * 10}px)` : undefined,
            }}
          >
            <GlassPill size={34}>{COPY.s02.pillars[it.i]}</GlassPill>
          </div>
        );
      })}
      <FilmFinish />
    </AbsoluteFill>
  );
};

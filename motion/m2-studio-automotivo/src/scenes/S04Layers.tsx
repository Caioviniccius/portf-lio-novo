import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C, FONT_UI } from "../config/brand";
import { COPY } from "../config/copy";
import { GlassPill } from "../components/Glass";
import { FilmFinish, InkBackground } from "../components/Surfaces";
import { Word } from "../components/Type";
import { CameraRig } from "../components/three/CameraRig";
import { useRoundedSlab } from "../components/three/Slab";
import { StudioEnv } from "../components/three/StudioEnv";
import { EASE_IN_OUT, EASE_OUT, prog } from "../lib/anim";
import { makeProjector } from "../lib/project";

/**
 * CENA 04 — Brilho e proteção (13–19 s, 360f)
 * Vista explodida conceitual das camadas da pintura. As camadas chegam, se separam (rótulos
 * ancorados em 3D), depois se fundem numa única superfície espelhada — polimento + vitrificação.
 */
export const S04_DUR = 360;
const LAYERS = [
  { name: "Chapa", h: 0.16 },
  { name: "Primer", h: 0.1 },
  { name: "Cor", h: 0.12 },
  { name: "Verniz", h: 0.1 },
  { name: "Vitrificação", h: 0.06 },
];

const Layer: React.FC<{ i: number; h: number; y: number; rotY: number; sheen: number }> = ({ i, h, y, rotY, sheen }) => {
  const geo = useRoundedSlab(3.0, 2.0, h, 0.22);
  const mats = [
    <meshPhysicalMaterial key="m" color="#b9b9be" metalness={1} roughness={0.34} envMapIntensity={1.3} />,
    <meshPhysicalMaterial key="m" color="#2c2c2e" metalness={0} roughness={0.85} envMapIntensity={0.6} />,
    <meshPhysicalMaterial key="m" color="#0b0b0c" metalness={0.55} roughness={0.32 - sheen * 0.2} clearcoat={sheen} clearcoatRoughness={0.05} envMapIntensity={1.2} />,
    <meshPhysicalMaterial key="m" color="#ffffff" transmission={1} roughness={0.04} thickness={0.2} ior={1.5} envMapIntensity={1.5} clearcoat={1} />,
    <meshPhysicalMaterial key="m" color="#ffffff" transmission={1} roughness={0.02} thickness={0.1} ior={1.55} iridescence={0.25} iridescenceIOR={1.5} envMapIntensity={1.8} clearcoat={1} attenuationColor="#E8C76A" attenuationDistance={2.5} />,
  ];
  return (
    <mesh geometry={geo} position={[0, y, 0]} rotation={[0, rotY, 0]}>
      {mats[i]}
    </mesh>
  );
};

export const S04Layers: React.FC = () => {
  const t = useCurrentFrame();
  const arrive = prog(t, 0, 70, EASE_OUT);
  const merge = prog(t, 190, 70, EASE_IN_OUT);
  const gap = interpolate(arrive, [0, 1], [1.6, 0.48]) * (1 - merge) + 0.0;
  const rotY = interpolate(t, [0, S04_DUR], [-0.75, -0.15]);
  const orbit = prog(t, 0, S04_DUR, EASE_IN_OUT);
  const cam = {
    position: [interpolate(orbit, [0, 1], [5.2, 3.6]), interpolate(orbit, [0, 1], [6.4, 4.4]) - merge * 1.4, interpolate(orbit, [0, 1], [10.5, 9.4]) + merge * 2] as [number, number, number],
    target: [0, interpolate(merge, [0, 1], [0.95, 0.75]), 0] as [number, number, number],
    fov: 32,
  };
  let acc = 0;
  const ys = LAYERS.map((l, i) => {
    const y = acc + l.h / 2 + i * gap;
    acc += l.h;
    return y;
  });
  const project = makeProjector(cam, 1080, 1920);
  const labelsIn = prog(t, 60, 40) * (1 - prog(t, 180, 20));
  const sheen = merge;
  // passe de polimento sobre a superfície final
  const pass = prog(t, 245, 70, EASE_IN_OUT);
  return (
    <AbsoluteFill style={{ background: C.ink, overflow: "hidden" }}>
      <InkBackground glow={0.8} glowY={50} ribbon={0.35} />
      <AbsoluteFill>
        <ThreeCanvas width={1080} height={1920}>
          <StudioEnv warm={0.45} />
          <CameraRig {...cam} />
          {LAYERS.map((l, i) => (
            <Layer key={l.name} i={i} h={l.h} y={ys[i]} rotY={rotY} sheen={sheen} />
          ))}
        </ThreeCanvas>
      </AbsoluteFill>
      {/* rótulos ancorados às camadas */}
      {LAYERS.map((l, i) => {
        const a = Math.cos(rotY), b = Math.sin(rotY);
        const corner: [number, number, number] = [1.5 * a + 1.0 * b, ys[i], -1.5 * b + 1.0 * a];
        const p = project(corner);
        const lx = 830;
        const local = prog(t, 60 + i * 8, 30) * labelsIn;
        const isPro = i >= 3;
        return (
          <svg key={l.name} width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: local, overflow: "visible" }}>
            <circle cx={p.x} cy={p.y} r={5} fill={isPro ? C.gold : C.silver} />
            <path d={`M ${p.x} ${p.y} L ${lx - 30} ${p.y}`} stroke={isPro ? C.gold : "rgba(192,192,192,0.6)"} strokeWidth={1.5} strokeDasharray="1 1" pathLength={1} strokeDashoffset={1 - local} />
            <text x={lx - 18} y={p.y + 9} fill={isPro ? C.goldLight : C.silver} style={{ fontFamily: FONT_UI, fontSize: 26, fontWeight: 600, letterSpacing: "0.18em" }}>
              {l.name.toUpperCase()}
            </text>
          </svg>
        );
      })}
      {/* tags de serviço */}
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 290 }}>
        <div style={{ display: "flex", gap: 18 }}>
          {COPY.s04.tags.map((tag, i) => {
            const p = prog(t, 30 + i * 12, 34);
            return (
              <div key={tag} style={{ opacity: p, transform: `translateY(${(1 - p) * 30}px)`, filter: p < 1 ? `blur(${(1 - p) * 10}px)` : undefined }}>
                <GlassPill size={38}>{tag}</GlassPill>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
      {/* frases finais */}
      <AbsoluteFill style={{ alignItems: "center", top: 1330 }}>
        <div style={{ display: "flex", gap: 18 }}>
          {COPY.s04.lines[0].split(" ").map((w, i) => (
            <Word key={i} t={t} at={232 + i * 6} size={78} weight={i === 0 ? 800 : 500} fill={i === 0 ? "gold" : "paper"} sheen={pass}>
              {w}
            </Word>
          ))}
        </div>
        <div style={{ display: "flex", gap: 16, marginTop: 18 }}>
          {COPY.s04.lines[1].split(" ").map((w, i) => (
            <Word key={i} t={t} at={262 + i * 5} size={50} weight={i === 0 ? 700 : 400} fill={i === 0 ? "silver" : "muted"}>
              {w}
            </Word>
          ))}
        </div>
      </AbsoluteFill>
      {/* faixa especular do passe de polimento */}
      <div
        style={{
          position: "absolute",
          top: -400,
          height: 2800,
          left: interpolate(pass, [0, 1], [-500, 1500]),
          width: 220,
          rotate: "24deg",
          background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,246,220,0.16), rgba(255,255,255,0))",
          mixBlendMode: "screen",
          opacity: pass > 0 && pass < 1 ? 1 : 0,
        }}
      />
      <FilmFinish />
    </AbsoluteFill>
  );
};

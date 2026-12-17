import { ThreeCanvas } from "@remotion/three";
import React, { useMemo } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C } from "../config/brand";
import { COPY } from "../config/copy";
import { GlassPill } from "../components/Glass";
import { LineArt, LineDraw } from "../components/CarLine";
import carLines from "../generated/carLines.json";
import motoLines from "../generated/motoLines.json";
import { FilmFinish } from "../components/Surfaces";
import { Label, Word } from "../components/Type";
import { CameraRig } from "../components/three/CameraRig";
import { DirtPaint } from "../components/three/DirtPaint";
import { StudioEnv } from "../components/three/StudioEnv";
import { WaterBead } from "../components/three/WaterBead";
import { EASE_IN, EASE_IN_OUT, EASE_OUT, prog } from "../lib/anim";

/**
 * CENA 03 — Limpeza e transformação (8–13 s, 300f)
 * A gota (glifo "Cuidado" da cena anterior) cai em macro sobre a pintura. No impacto, a frente de
 * limpeza atravessa a superfície: poeira e manchas dão lugar ao verniz espelhado, onde o teto de
 * hexágonos se reflete. Microgotas se formam (efeito hidrofóbico).
 */
export const S03_DUR = 300;
const IMPACT = 58;

export const S03Water: React.FC = () => {
  const t = useCurrentFrame();
  const fall = prog(t, 0, IMPACT, EASE_IN);
  const since = Math.max(0, t - IMPACT);
  const wob = t > IMPACT ? Math.sin(since * 0.45) * Math.exp(-since * 0.05) * 0.12 : 0;
  const wipe = prog(t, IMPACT + 4, 120, EASE_IN_OUT);
  const dolly = prog(t, 0, S03_DUR, EASE_IN_OUT);
  const cam = {
    position: [interpolate(dolly, [0, 1], [-1.6, 1.0]), interpolate(dolly, [0, 1], [3.0, 2.1]), interpolate(dolly, [0, 1], [9.5, 7.6])] as [number, number, number],
    target: [0, 0.55, 0] as [number, number, number],
    fov: 30,
  };
  const beads = useMemo(() => {
    let s = 11;
    const r = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
    return Array.from({ length: 60 }, () => ({ x: (r() - 0.5) * 7, z: -r() * 8 + 3.5, rad: 0.03 + r() * r() * 0.2 })).filter((b) => Math.hypot(b.x, b.z) > 0.9 && b.z < 1.8);
  }, []);
  // micro-gotas aparecem atrás da frente de limpeza
  const edgeX = wipe * 24 * 1.3 - 24 * 0.15 - 12; // mesma conta da textura, em unidades de mundo
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <ThreeCanvas width={1080} height={1920}>
        <color attach="background" args={["#050505"]} />
        <fog attach="fog" args={["#050505", 9, 20]} />
        <StudioEnv warm={0.3} hexExtent={2} hexIntensity={1.8} blur={0.03} />
        <CameraRig {...cam} />
        <DirtPaint wipe={wipe} />
        {t < IMPACT ? (
          <mesh position={[0, interpolate(fall, [0, 1], [3.6, 0.6]), 0]} scale={[0.9, 1.12, 0.9]}>
            <sphereGeometry args={[0.56, 96, 64]} />
            <meshPhysicalMaterial color="#cfd3da" transmission={0.55} roughness={0.03} ior={1.333} thickness={1.2} clearcoat={1} clearcoatRoughness={0.02} envMapIntensity={3.2} specularIntensity={1} />
          </mesh>
        ) : (
          <WaterBead radius={0.62} position={[0, 0, 0]} wobble={wob} />
        )}
        {beads.map((b, i) =>
          b.x < edgeX ? <WaterBead key={i} radius={b.rad * Math.min(1, (edgeX - b.x) * 1.5)} position={[b.x, 0, b.z]} contact={112} squash={0.8} /> : null,
        )}
      </ThreeCanvas>
      {/* onda de impacto */}
      {t > IMPACT && t < IMPACT + 50 ? (
        <div
          style={{
            position: "absolute",
            left: 540 - since * 14,
            top: 1150 - since * 3,
            width: since * 28,
            height: since * 6,
            borderRadius: "50%",
            border: `2px solid rgba(242,220,147,${0.6 * (1 - since / 50)})`,
            filter: "blur(1px)",
          }}
        />
      ) : null}
      {/* tipografia integrada */}
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 250 }}>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 40, marginBottom: 22, opacity: prog(t, IMPACT + 6, 20) }}>
          <LineDraw art={carLines as LineArt} p={prog(t, IMPACT + 6, 60, EASE_IN_OUT)} width={230} innerOpacity={0.35} />
          <LineDraw art={motoLines as LineArt} p={prog(t, IMPACT + 14, 60, EASE_IN_OUT)} width={124} innerOpacity={0.35} />
        </div>
        <div style={{ opacity: prog(t, IMPACT + 10, 30), marginBottom: 26 }}>
          <Label>{COPY.s03.sub}</Label>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
          {COPY.s03.tags.map((tag, i) => {
            const p = prog(t, IMPACT + 16 + i * 14, 36, EASE_OUT);
            return (
              <div key={tag} style={{ opacity: p, transform: `translateY(${(1 - p) * 40}px) scale(${0.9 + p * 0.1})`, filter: p < 1 ? `blur(${(1 - p) * 12}px)` : undefined }}>
                <GlassPill size={44}>{tag}</GlassPill>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", top: 1420 }}>
        <div style={{ display: "flex", gap: 20 }}>
          {COPY.s03.line.split(" ").map((w, i) => (
            <Word key={i} t={t} at={170 + i * 7} size={84} weight={i === 2 ? 800 : 500} fill={i === 2 ? "gold" : "paper"}>
              {w}
            </Word>
          ))}
        </div>
      </AbsoluteFill>
      <FilmFinish vignette={0.6} />
    </AbsoluteFill>
  );
};

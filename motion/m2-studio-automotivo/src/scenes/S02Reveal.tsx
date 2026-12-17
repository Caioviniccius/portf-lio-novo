import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { C } from "../config/brand";
import { COPY } from "../config/copy";
import { LineArt, LineDraw } from "../components/CarLine";
import carLines from "../generated/carLines.json";
import { GlassPill } from "../components/Glass";
import { DiveOut, FilmFinish, InkBackground } from "../components/Surfaces";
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

const CAR_W = 1000;
const CAR_H = Math.round((CAR_W * 762) / 2632);

export const S02Reveal: React.FC<{ carSrc?: string }> = ({ carSrc = "higgsfield/car_hero_profile_cut.png" }) => {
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
  const drift = interpolate(t, [0, S02_DUR], [-24, 24]);
  const push = interpolate(t, [0, S02_DUR], [0.98, 1.04]);
  const gleam = prog(t, 120, 70, EASE_IN_OUT);
  // saída: tudo desfoca e escurece, a gota (Cuidado) segue para a próxima cena
  const exit = prog(t, S02_DUR - 26, 26, EASE_IN_OUT);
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
            <Medallion key={it.k} kind={it.k} position={it.pos} rotY={-it.a * 0.35} scale={0.36 * orbitIn} glyphTilt={Math.sin(t * 0.03 + it.i) * 0.4} />
          ))}
        </ThreeCanvas>
      </AbsoluteFill>
      {/* carro: traço de ouro → foto revelada por varredura de luz, com reflexo no piso */}
      <AbsoluteFill style={{ alignItems: "center", top: carY - CAR_H / 2 }}>
        <div style={{ position: "relative", width: CAR_W, height: CAR_H, transform: `translateX(${drift}px) scale(${push})` }}>
          {/* sombra de contato */}
          <div style={{ position: "absolute", left: 80, right: 80, top: CAR_H - 34, height: 60, borderRadius: "50%", background: "radial-gradient(closest-side, rgba(0,0,0,0.9), rgba(0,0,0,0))", opacity: fill }} />
          {/* reflexo no piso */}
          <Img
            src={staticFile(carSrc)}
            style={{
              position: "absolute",
              left: 0,
              top: CAR_H - 6,
              width: CAR_W,
              height: CAR_H,
              transform: "scaleY(-1)",
              opacity: 0.22 * fill,
              WebkitMaskImage: "linear-gradient(180deg, rgba(0,0,0,0) 35%, rgba(0,0,0,1) 100%)",
              maskImage: "linear-gradient(180deg, rgba(0,0,0,0) 35%, rgba(0,0,0,1) 100%)",
              clipPath: `inset(0 ${100 - fill * 100}% 0 0)`,
            }}
          />
          <Img src={staticFile(carSrc)} style={{ position: "absolute", inset: 0, width: CAR_W, height: CAR_H, clipPath: `inset(0 ${100 - fill * 100}% 0 0)` }} />
          {/* brilho especular que percorre a lataria depois da revelação */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              WebkitMaskImage: `url(${staticFile(carSrc)})`,
              maskImage: `url(${staticFile(carSrc)})`,
              WebkitMaskSize: "100% 100%",
              maskSize: "100% 100%",
              background: `linear-gradient(100deg, rgba(255,255,255,0) ${gleam * 140 - 30}%, rgba(255,244,214,0.55) ${gleam * 140 - 20}%, rgba(255,255,255,0) ${gleam * 140 - 10}%)`,
              mixBlendMode: "screen",
            }}
          />
          <LineDraw art={carLines as LineArt} p={draw} width={CAR_W} glow={interpolate(fill, [0, 1], [1, 0.0])} style={{ position: "absolute", inset: 0 }} />
          {/* varredura de luz que acompanha a máscara */}
          <div
            style={{
              position: "absolute",
              top: -60,
              bottom: -60,
              left: `${fill * 100}%`,
              width: 4,
              background: `linear-gradient(180deg, rgba(242,220,147,0), ${C.goldLight}, rgba(242,220,147,0))`,
              boxShadow: "0 0 50px 14px rgba(212,175,55,0.45)",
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
            <Medallion key={it.k} kind={it.k} position={it.pos} rotY={-it.a * 0.35} scale={0.36 * orbitIn} glyphTilt={Math.sin(t * 0.03 + it.i) * 0.4} />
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
      <DiveOut p={exit} />
      <FilmFinish />
    </AbsoluteFill>
  );
};

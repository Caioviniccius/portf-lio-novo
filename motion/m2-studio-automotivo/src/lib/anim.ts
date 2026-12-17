import { Easing, interpolate } from "remotion";

export const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1); // expo-out, entradas
export const EASE_IN_OUT = Easing.bezier(0.65, 0, 0.35, 1); // movimentos de câmera
export const EASE_IN = Easing.bezier(0.7, 0, 0.84, 0); // saídas

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** 0→1 entre start e start+dur com easing. */
export const prog = (f: number, start: number, dur: number, ease = EASE_OUT) =>
  interpolate(f, [start, start + dur], [0, 1], { ...clamp, easing: ease });

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** valor que entra e sai: 0→1 (in), mantém, 1→0 (out). */
export const inOut = (f: number, a: number, inDur: number, b: number, outDur: number) =>
  Math.min(prog(f, a, inDur), 1 - prog(f, b, outDur, EASE_IN));

/** Ruído determinístico (para micro-movimentos). */
export const wobble = (f: number, seed: number, amp = 1, speed = 0.02) =>
  amp * (Math.sin(f * speed + seed * 12.9898) * 0.6 + Math.sin(f * speed * 1.7 + seed * 78.233) * 0.4);

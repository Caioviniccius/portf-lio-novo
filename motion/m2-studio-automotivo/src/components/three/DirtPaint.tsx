import { useMemo } from "react";
import * as THREE from "three";

/**
 * Pintura com transição sujo → limpo. Uma textura procedural (determinística) é recomposta a cada
 * frame: à esquerda da frente de limpeza a superfície é fosca e empoeirada; à direita, verniz espelhado.
 * `wipe` 0→1 move a frente de limpeza.
 */
const SIZE = 512;
const rng = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

const useDust = () =>
  useMemo(() => {
    const r = rng(7);
    const c = document.createElement("canvas");
    c.width = c.height = SIZE;
    const g = c.getContext("2d")!;
    g.fillStyle = "#000";
    g.fillRect(0, 0, SIZE, SIZE);
    for (let i = 0; i < 9000; i++) {
      const a = r() * 0.5;
      g.fillStyle = `rgba(255,255,255,${a})`;
      const s = r() * 3 + 0.5;
      g.fillRect(r() * SIZE, r() * SIZE, s, s);
    }
    for (let i = 0; i < 60; i++) {
      // manchas d'água secas
      g.strokeStyle = `rgba(255,255,255,${0.15 + r() * 0.2})`;
      g.lineWidth = 1 + r() * 2;
      g.beginPath();
      g.arc(r() * SIZE, r() * SIZE, 4 + r() * 22, 0, Math.PI * 2);
      g.stroke();
    }
    return c;
  }, []);

export const DirtPaint: React.FC<{ wipe: number; size?: number }> = ({ wipe, size = 24 }) => {
  const dust = useDust();
  const { map, rough } = useMemo(() => {
    const mk = () => {
      const c = document.createElement("canvas");
      c.width = c.height = SIZE;
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
      return { c, tex };
    };
    return { map: mk(), rough: mk() };
  }, []);
  // recompõe as texturas para o frame atual (determinístico)
  const edge = wipe * SIZE * 1.3 - SIZE * 0.15;
  {
    const g = map.c.getContext("2d")!;
    g.fillStyle = "#070707";
    g.fillRect(0, 0, SIZE, SIZE);
    g.globalAlpha = 0.55;
    g.drawImage(dust, 0, 0);
    g.globalAlpha = 1;
    // área já limpa (à esquerda da frente) → verniz preto
    const grad = g.createLinearGradient(edge - 40, 0, edge + 40, 0);
    grad.addColorStop(0, "rgba(7,7,7,1)");
    grad.addColorStop(1, "rgba(7,7,7,0)");
    g.fillStyle = "#070707";
    g.fillRect(0, 0, Math.max(0, edge - 40), SIZE);
    g.fillStyle = grad;
    g.fillRect(edge - 40, 0, 80, SIZE);
    map.tex.colorSpace = THREE.SRGBColorSpace;
    map.tex.needsUpdate = true;
  }
  {
    const g = rough.c.getContext("2d")!;
    const grad = g.createLinearGradient(edge - 50, 0, edge + 50, 0);
    grad.addColorStop(0, "rgb(18,18,18)");
    grad.addColorStop(1, "rgb(190,190,190)");
    g.fillStyle = grad;
    g.fillRect(0, 0, SIZE, SIZE);
    rough.tex.needsUpdate = true;
  }
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[size, size, 1, 1]} />
      <meshPhysicalMaterial
        map={map.tex}
        roughnessMap={rough.tex}
        roughness={1}
        metalness={0.3}
        clearcoat={1}
        clearcoatRoughnessMap={rough.tex}
        clearcoatRoughness={1}
        envMapIntensity={1.25}
      />
    </mesh>
  );
};

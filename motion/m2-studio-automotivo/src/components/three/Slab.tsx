import { useMemo } from "react";
import * as THREE from "three";

/** Placa com cantos arredondados (para a vista explodida das camadas de pintura). */
export const useRoundedSlab = (w: number, d: number, h: number, r: number) =>
  useMemo(() => {
    const s = new THREE.Shape();
    const x = -w / 2, y = -d / 2;
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y);
    s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + d - r);
    s.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
    s.lineTo(x + r, y + d);
    s.quadraticCurveTo(x, y + d, x, y + d - r);
    s.lineTo(x, y + r);
    s.quadraticCurveTo(x, y, x + r, y);
    const bevel = Math.min(h * 0.35, 0.06);
    const g = new THREE.ExtrudeGeometry(s, {
      depth: Math.max(0.001, h - bevel * 2),
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 6,
      curveSegments: 24,
    });
    g.rotateX(-Math.PI / 2);
    g.translate(0, -(h - bevel * 2) / 2, 0);
    g.computeVertexNormals();
    return g;
  }, [w, d, h, r]);

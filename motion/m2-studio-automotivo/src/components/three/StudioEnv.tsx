import { useThree } from "@react-three/fiber";
import { useLayoutEffect } from "react";
import * as THREE from "three";

/**
 * Ambiente de estúdio procedural (sem HDRI externo): softboxes em tiras + um teto em colmeia
 * de hexágonos, inspirado na iluminação real do estúdio M2. Gera reflexos "de showroom" em
 * pintura, vidro e metal. Determinístico — calculado uma única vez.
 */
export const StudioEnv: React.FC<{
  warm?: number;
  hex?: boolean;
  background?: boolean;
  /** raio da colmeia em células (5 = 11×11) */
  hexExtent?: number;
  /** brilho dos anéis hexagonais */
  hexIntensity?: number;
  /** desfoque do PMREM (0.015 = nítido) */
  blur?: number;
}> = ({ warm = 0.35, hex = true, background = false, hexExtent = 5, hexIntensity = 4, blur = 0.015 }) => {
  const { gl, scene } = useThree();
  useLayoutEffect(() => {
    const pm = new THREE.PMREMGenerator(gl);
    const env = new THREE.Scene();
    env.background = new THREE.Color("#050505");
    const white = new THREE.Color("#ffffff");
    const goldC = new THREE.Color("#ffd98a");
    const mk = (color: THREE.Color, k: number) => new THREE.MeshBasicMaterial({ color: color.clone().multiplyScalar(k), side: THREE.DoubleSide });

    // Tiras longas (softbox) — acima e laterais
    const strip = new THREE.PlaneGeometry(1, 1);
    const strips: [number, number, number, number, number, number, THREE.Color, number][] = [
      [0, 9, -2, 18, 1.2, Math.PI / 2, white, 5],
      [0, 9, 3, 18, 0.8, Math.PI / 2, white, 3],
      [-10, 3, 0, 1.4, 10, 0, white, 2.2],
      [10, 4, -3, 1.0, 12, 0, goldC.clone().lerp(white, 1 - warm), 3.2],
      [0, 2, -12, 20, 0.6, 0, goldC, 0.9 * warm + 0.3],
    ];
    for (const [x, y, z, w, h, rx, col, k] of strips) {
      const m = new THREE.Mesh(strip, mk(col, k));
      m.position.set(x, y, z);
      m.scale.set(w, h, 1);
      if (rx) m.rotation.x = rx;
      else m.lookAt(0, 0, 0);
      env.add(m);
    }

    if (hex) {
      // Colmeia de anéis hexagonais (teto)
      const r = 1.1;
      const shape = new THREE.Shape();
      const hole = new THREE.Path();
      for (let i = 0; i <= 6; i++) {
        const a = (Math.PI / 3) * i;
        const p = [Math.cos(a) * r, Math.sin(a) * r];
        const q = [Math.cos(a) * r * 0.86, Math.sin(a) * r * 0.86];
        if (i === 0) { shape.moveTo(p[0], p[1]); hole.moveTo(q[0], q[1]); }
        else { shape.lineTo(p[0], p[1]); hole.lineTo(q[0], q[1]); }
      }
      shape.holes.push(hole);
      const g = new THREE.ShapeGeometry(shape);
      const mat = mk(white, hexIntensity);
      const w = 1.5 * r, hgt = Math.sqrt(3) * r;
      for (let q = -hexExtent; q <= hexExtent; q++)
        for (let s = -hexExtent; s <= hexExtent; s++) {
          const m = new THREE.Mesh(g, mat);
          m.position.set(q * w, 7.5, s * hgt + (q % 2 ? hgt / 2 : 0));
          m.rotation.x = Math.PI / 2;
          env.add(m);
        }
    }
    const rt = pm.fromScene(env, blur);
    scene.environment = rt.texture;
    if (background) scene.background = rt.texture;
    return () => {
      scene.environment = null;
      rt.dispose();
      pm.dispose();
    };
  }, [gl, scene, warm, hex, background, hexExtent, hexIntensity, blur]);
  return null;
};

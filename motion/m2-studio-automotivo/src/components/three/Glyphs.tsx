import { useMemo } from "react";
import * as THREE from "three";

/** Glifos 3D dos pilares: gota (Cuidado), brilho (Brilho), escudo (Proteção). */
const dropShape = () => {
  const s = new THREE.Shape();
  s.moveTo(0, 1);
  s.bezierCurveTo(0.15, 0.62, 0.62, 0.22, 0.62, -0.18);
  s.bezierCurveTo(0.62, -0.56, 0.34, -0.8, 0, -0.8);
  s.bezierCurveTo(-0.34, -0.8, -0.62, -0.56, -0.62, -0.18);
  s.bezierCurveTo(-0.62, 0.22, -0.15, 0.62, 0, 1);
  return s;
};
const sparkleShape = () => {
  const s = new THREE.Shape();
  const R = 1, k = 0.16;
  s.moveTo(0, R);
  s.quadraticCurveTo(k, k, R, 0);
  s.quadraticCurveTo(k, -k, 0, -R);
  s.quadraticCurveTo(-k, -k, -R, 0);
  s.quadraticCurveTo(-k, k, 0, R);
  return s;
};
const shieldShape = () => {
  const s = new THREE.Shape();
  s.moveTo(0, 0.95);
  s.bezierCurveTo(0.28, 0.78, 0.55, 0.74, 0.78, 0.74);
  s.bezierCurveTo(0.8, 0.1, 0.62, -0.55, 0, -0.95);
  s.bezierCurveTo(-0.62, -0.55, -0.8, 0.1, -0.78, 0.74);
  s.bezierCurveTo(-0.55, 0.74, -0.28, 0.78, 0, 0.95);
  const hole = new THREE.Path();
  hole.moveTo(0, 0.7);
  hole.bezierCurveTo(0.2, 0.58, 0.4, 0.55, 0.58, 0.55);
  hole.bezierCurveTo(0.58, 0.05, 0.45, -0.42, 0, -0.72);
  hole.bezierCurveTo(-0.45, -0.42, -0.58, 0.05, -0.58, 0.55);
  hole.bezierCurveTo(-0.4, 0.55, -0.2, 0.58, 0, 0.7);
  s.holes.push(hole);
  return s;
};

export type GlyphKind = "drop" | "sparkle" | "shield";

export const useGlyph = (kind: GlyphKind) =>
  useMemo(() => {
    const shape = kind === "drop" ? dropShape() : kind === "sparkle" ? sparkleShape() : shieldShape();
    const g = new THREE.ExtrudeGeometry(shape, { depth: 0.18, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.06, bevelSegments: 8, curveSegments: 48 });
    g.center();
    return g;
  }, [kind]);

/** Medalhão: disco de vidro fosco + aro de ouro + glifo metálico. */
export const Medallion: React.FC<{ kind: GlyphKind; position: [number, number, number]; rotY: number; scale?: number; glyphTilt?: number }> = ({
  kind,
  position,
  rotY,
  scale = 1,
  glyphTilt = 0,
}) => {
  const glyph = useGlyph(kind);
  return (
    <group position={position} rotation={[0, rotY, 0]} scale={scale}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[1, 1, 0.22, 96, 1]} />
        <meshPhysicalMaterial color="#d9d9de" transmission={0.92} roughness={0.32} thickness={0.8} ior={1.45} envMapIntensity={1.1} clearcoat={1} clearcoatRoughness={0.08} attenuationColor="#2a2418" attenuationDistance={0.9} />
      </mesh>
      <mesh>
        <torusGeometry args={[1.0, 0.045, 24, 128]} />
        <meshPhysicalMaterial color="#D4AF37" metalness={1} roughness={0.16} envMapIntensity={1.8} />
      </mesh>
      <mesh geometry={glyph} position={[0, 0, 0.26]} rotation={[0, glyphTilt, 0]} scale={kind === "shield" ? 0.5 : kind === "drop" ? 0.52 : 0.55}>
        <meshPhysicalMaterial color="#E3C15A" metalness={1} roughness={0.14} envMapIntensity={2} clearcoat={0.6} />
      </mesh>
    </group>
  );
};

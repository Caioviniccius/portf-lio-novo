import { useMemo } from "react";
import * as THREE from "three";

/**
 * Gota sobre pintura vitrificada: calota esférica com ângulo de contato alto (hidrofobia),
 * achatada pela gravidade. Material de água com refração real (transmission, IOR 1.33).
 */
export const WaterBead: React.FC<{
  radius: number;
  position: [number, number, number];
  contact?: number; // ângulo de contato em graus
  squash?: number;
  wobble?: number;
}> = ({ radius, position, contact = 118, squash = 0.82, wobble = 0 }) => {
  const geo = useMemo(() => {
    const th = (contact * Math.PI) / 180;
    return new THREE.SphereGeometry(radius, 96, 64, 0, Math.PI * 2, 0, th);
  }, [radius, contact]);
  const th = (contact * Math.PI) / 180;
  const lift = -Math.cos(th) * radius * squash;
  return (
    <mesh geometry={geo} position={[position[0], position[1] + lift, position[2]]} scale={[1 + wobble, squash - wobble, 1 + wobble]}>
      <meshPhysicalMaterial
        color="#ffffff"
        transmission={1}
        roughness={0.02}
        metalness={0}
        ior={1.333}
        thickness={radius * 1.6}
        envMapIntensity={1.6}
        specularIntensity={1}
        clearcoat={1}
        clearcoatRoughness={0}
        attenuationColor="#e8f0f4"
        attenuationDistance={radius * 6}
      />
    </mesh>
  );
};

/** Superfície de pintura preta com verniz — reflete o ambiente de estúdio. */
export const PaintSurface: React.FC<{ size?: number; color?: string; roughness?: number; y?: number }> = ({
  size = 40,
  color = "#060606",
  roughness = 0.18,
  y = 0,
}) => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, y, 0]}>
    <planeGeometry args={[size, size, 1, 1]} />
    <meshPhysicalMaterial color={color} metalness={0.35} roughness={roughness} clearcoat={1} clearcoatRoughness={0.02} envMapIntensity={1.2} />
  </mesh>
);

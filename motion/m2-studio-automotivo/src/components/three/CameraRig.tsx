import { useThree } from "@react-three/fiber";
import { useLayoutEffect } from "react";
import * as THREE from "three";

/** Câmera controlada por frame (sem useFrame). */
export const CameraRig: React.FC<{ position: [number, number, number]; target: [number, number, number]; fov: number }> = ({
  position,
  target,
  fov,
}) => {
  const { camera } = useThree();
  useLayoutEffect(() => {
    const c = camera as THREE.PerspectiveCamera;
    c.position.set(...position);
    c.fov = fov;
    c.near = 0.1;
    c.far = 200;
    c.lookAt(new THREE.Vector3(...target));
    c.updateProjectionMatrix();
  });
  return null;
};

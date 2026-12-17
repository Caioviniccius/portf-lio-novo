import * as THREE from "three";

/** Projeta um ponto 3D para pixels da tela, para ancorar tipografia HTML em objetos 3D. */
export const makeProjector = (cam: { position: [number, number, number]; target: [number, number, number]; fov: number }, w: number, h: number) => {
  const c = new THREE.PerspectiveCamera(cam.fov, w / h, 0.1, 200);
  c.position.set(...cam.position);
  c.lookAt(new THREE.Vector3(...cam.target));
  c.updateMatrixWorld();
  c.updateProjectionMatrix();
  return (p: [number, number, number]) => {
    const v = new THREE.Vector3(...p).project(c);
    return { x: (v.x * 0.5 + 0.5) * w, y: (-v.y * 0.5 + 0.5) * h, z: v.z };
  };
};

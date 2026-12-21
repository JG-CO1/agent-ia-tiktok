/**
 * Le ballon, fil conducteur visuel de la vidéo Ronaldo : UN SEUL modèle partagé par tous les lieux.
 * Ballon de football générique façon jeu de blocs : sphère facettée blanche + 12 pastilles noires (aucune marque).
 * `T` = temps (s) pour la rotation ; `roule` = vitesse de rotation (0 = immobile) ; `lueur` > 0 ajoute un halo doré.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../../geo";

export const R_BALLON = 0.34;

const DIRS: THREE.Vector3[] = (() => {
  const g = new THREE.IcosahedronGeometry(1, 0);
  const pos = g.getAttribute("position");
  const out: THREE.Vector3[] = [];
  for (let i = 0; i < pos.count; i++) {
    const v = new THREE.Vector3().fromBufferAttribute(pos, i).normalize();
    if (!out.some((o) => o.distanceTo(v) < 1e-3)) out.push(v);
  }
  g.dispose();
  return out; // 12 sommets
})();

export const Ballon: React.FC<{ p: V3; T?: number; r?: number; roule?: number; ry?: number; lueur?: number; opacite?: number }> = ({
  p,
  T = 0,
  r = R_BALLON,
  roule = 1,
  ry = 0,
  lueur = 0,
  opacite = 1,
}) => {
  const pastilles = useMemo(
    () =>
      DIRS.map((d) => {
        const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), d);
        const e = new THREE.Euler().setFromQuaternion(q);
        return { pos: [d.x * r * 1.004, d.y * r * 1.004, d.z * r * 1.004] as V3, rot: [e.x, e.y, e.z] as V3 };
      }),
    [r],
  );
  const tr = opacite < 1;
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <group rotation={[T * 4.2 * roule, 0, T * 1.3 * roule]}>
        <mesh>
          <icosahedronGeometry args={[r, 1]} />
          <meshBasicMaterial color="#F4F2EC" transparent={tr} opacity={opacite} />
        </mesh>
        {pastilles.map((s, i) => (
          <mesh key={i} position={s.pos} rotation={s.rot}>
            <circleGeometry args={[r * 0.3, 5]} />
            <meshBasicMaterial color="#17171B" side={THREE.DoubleSide} transparent={tr} opacity={opacite} />
          </mesh>
        ))}
      </group>
      {lueur > 0 && (
        <mesh>
          <sphereGeometry args={[r * 1.9, 12, 10]} />
          <meshBasicMaterial color="#FFD36A" transparent opacity={0.22 * lueur * opacite} depthWrite={false} blending={THREE.AdditiveBlending} />
        </mesh>
      )}
    </group>
  );
};

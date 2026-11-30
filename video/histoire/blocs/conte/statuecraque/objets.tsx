/**
 * « Statue qui craque » — objets locaux : la main articulée (Théo et statue de pierre), l'éclair de craquement (fissure lumineuse
 * blanche qui zigzague) et le craquomètre des policiers (boîtier à aiguille qui sursaute).
 */
import React from "react";
import * as THREE from "three";
import type { V3 } from "../../geo";
import { Bloc, type Teinte } from "../../avatar";
import { halo } from "../../textures";
import { texCraquometre, texFissure } from "./toile";

/** Repli des doigts : pouce, index, majeur, annulaire, auriculaire (0 = tendu, 1 = serré). */
export type Doigts = [number, number, number, number, number];

/** Éclair de craquement : sprite additif (fissure blanche + halo), `o` = intensité 0..1, `k` = variante du tracé. */
export const Eclair: React.FC<{ p?: V3; s: number; o: number; k?: number; rot?: number }> = ({ p = [0, 0, 0], s, o, k = 0, rot = 0 }) => {
  if (o < 0.02) return null;
  return (
    <>
      <sprite position={p} scale={[s * 0.8, s, 1]} renderOrder={9}>
        <spriteMaterial map={texFissure(k % 4)} rotation={rot} transparent opacity={Math.min(1, o)} depthWrite={false} depthTest={false} blending={THREE.AdditiveBlending} fog={false} toneMapped={false} />
      </sprite>
      <sprite position={p} scale={[s * 0.9, s * 0.9, 1]} renderOrder={8}>
        <spriteMaterial map={halo()} color="#CFE8FF" transparent opacity={0.32 * Math.min(1, o)} depthWrite={false} depthTest={false} blending={THREE.AdditiveBlending} fog={false} />
      </sprite>
    </>
  );
};

/**
 * Main articulée (repère : origine au poignet, doigts vers -y, paume tournée vers `-cote` en x, doigts alignés sur z).
 * Chaque doigt a trois phalanges qui se replient autour de z (vers l'intérieur de la paume). Taille 1 ≈ main de Théo.
 */
export const Main: React.FC<{ peau: string; doigts: Doigts; t?: Teinte; s?: number; cote?: 1 | -1; brut?: boolean; ongles?: string; roulis?: number }> = ({ peau, doigts, t, s = 1, cote = 1, brut, ongles, roulis = 0 }) => {
  const tt = t ?? [1, 1, 1];
  const L = [[0.24, 0.2, 0.15], [0.27, 0.22, 0.16], [0.25, 0.21, 0.15], [0.22, 0.18, 0.13]];
  const zs = [0.165, 0.055, -0.055, -0.165];
  const w = 0.1;
  const fin = (z: number, l: number[], curl: number, key: string, base = 0) => (
    <group key={key} position={[0, -0.46, z]} rotation={[base, 0, -cote * curl * 1.4]}>
      <Bloc p={[0, -l[0] / 2, 0]} s={[w, l[0], w]} c={peau} t={tt} brut={brut} />
      <group position={[0, -l[0], 0]} rotation={[0, 0, -cote * curl * 1.55]}>
        <Bloc p={[0, -l[1] / 2, 0]} s={[w * 0.94, l[1], w * 0.94]} c={peau} t={tt} brut={brut} />
        <group position={[0, -l[1], 0]} rotation={[0, 0, -cote * curl * 1.0]}>
          <Bloc p={[0, -l[2] / 2, 0]} s={[w * 0.88, l[2], w * 0.88]} c={peau} t={tt} brut={brut} />
          {ongles && <Bloc p={[cote * -0.045, -l[2] * 0.55, 0]} s={[0.012, l[2] * 0.5, w * 0.6]} c={ongles} t={tt} brut={brut} />}
        </group>
      </group>
    </group>
  );
  return (
    <group scale={s} rotation={[0, roulis, 0]}>
      <Bloc p={[0, -0.23, 0]} s={[0.34, 0.46, 0.46]} c={peau} t={tt} brut={brut} />
      {/* pouce : part du côté de la paume, vers l'avant */}
      <group position={[-cote * 0.1, -0.12, 0.27]} rotation={[-0.62, 0, -cote * doigts[0] * 1.2]}>
        <Bloc p={[0, -0.1, 0]} s={[0.12, 0.2, 0.12]} c={peau} t={tt} brut={brut} />
        <group position={[0, -0.2, 0]} rotation={[0, 0, -cote * doigts[0] * 1.3]}>
          <Bloc p={[0, -0.09, 0]} s={[0.11, 0.18, 0.11]} c={peau} t={tt} brut={brut} />
        </group>
      </group>
      {[1, 2, 3, 4].map((i) => fin(zs[i - 1], L[i - 1], doigts[i], `f${i}`))}
    </group>
  );
};

/** Craquomètre : boîtier sombre à cadran (texture canevas) et aiguille. `lecture` 0..1 ; origine = bout de la main, y vers le bas. */
export const Craquometre: React.FC<{ lecture: number; T: number; incl?: number }> = ({ lecture, T, incl = 0 }) => {
  const vib = Math.sin(T * 47) * 0.012 * (0.4 + lecture);
  const a = Math.PI * (1.1 + 0.8 * Math.min(1, Math.max(0, lecture + vib * 3)));
  const dx = Math.cos(a);
  const dy = -Math.sin(a);
  const phi = Math.atan2(-dx, dy);
  const R = 0.7;
  const cy = -((400 / 512) - 0.5) * R; // centre du cadran par rapport au centre de la plaque
  return (
    <group rotation={[incl, 0, 0]}>
    <group position={[0, -0.42, 0.1]}>
      <Bloc p={[0, 0, 0]} s={[0.84, 0.84, 0.2]} c="#2C3A34" />
      <Bloc p={[0, 0.5, -0.02]} s={[0.3, 0.2, 0.14]} c="#1B2420" />
      <mesh position={[0, 0, 0.104]} renderOrder={2}>
        <planeGeometry args={[R, R]} />
        <meshBasicMaterial map={texCraquometre()} toneMapped={false} />
      </mesh>
      <group position={[0, cy, 0.12]} rotation={[0, 0, phi]}>
        <Bloc p={[0, 0.14, 0]} s={[0.022, 0.3, 0.012]} c="#C8261F" brut />
      </group>
      <Bloc p={[0, cy, 0.125]} s={[0.07, 0.07, 0.03]} c="#1B1D22" />
      {lecture > 0.55 && <mesh position={[0.3, 0.3, 0.13]}><boxGeometry args={[0.07, 0.07, 0.03]} /><meshBasicMaterial color="#FF3B30" toneMapped={false} fog={false} /></mesh>}
    </group>
    </group>
  );
};

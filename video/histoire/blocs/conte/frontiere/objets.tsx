/**
 * « Règle n°6 » — objets : jumelles, braise tenue à la main, tricot de grand-mère, flammes, aiguilles de l'horloge, cristaux de glace, rideau de lumière de la ligne.
 */
import React from "react";
import * as THREE from "three";
import type { V3 } from "../../geo";
import { Bloc } from "../../avatar";
import { Lueur } from "../lib";
import { texBande, texFlamme, texRideau } from "./toile";
import { PORTE } from "./monde";

export { alea } from "../village/objets";
const PI = Math.PI;
const al = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ------------------------------------------------------------------ Objets en main (origine = bout de la main, y vers le bas)
export const Jumelles: React.FC = () => (
  <>
    <Bloc p={[-0.13, -0.05, 0.3]} s={[0.24, 0.24, 0.62]} c="#1E2024" />
    <Bloc p={[0.13, -0.05, 0.3]} s={[0.24, 0.24, 0.62]} c="#1E2024" />
    <Bloc p={[0, -0.05, 0.1]} s={[0.12, 0.1, 0.2]} c="#3A3E48" />
    <Bloc p={[-0.13, -0.05, 0.64]} s={[0.3, 0.3, 0.07]} c="#6C8CAE" />
    <Bloc p={[0.13, -0.05, 0.64]} s={[0.3, 0.3, 0.07]} c="#6C8CAE" />
  </>
);
export const Braise: React.FC<{ T: number; g?: number }> = ({ T, g = 0 }) => {
  const f = 0.85 + 0.15 * Math.sin(T * 9 + g * 3);
  return (
    <>
      <Bloc p={[0, -0.18, 0.04]} s={[0.3, 0.2, 0.3]} c="#FF6A1C" brut />
      <Bloc p={[0, -0.12, 0.04]} s={[0.18, 0.12, 0.18]} c="#FFD25A" brut />
      <Lueur p={[0, -0.2, 0.04]} s={2.2 * f} c="#FF8A34" o={0.55} />
    </>
  );
};
/** Tricot de grand-mère (repère de l'avatar : sol entre les pieds, +z devant) : deux aiguilles, une pelote, une écharpe bleue qui pend. */
export const Tricot: React.FC<{ T: number; y: number }> = ({ T, y }) => {
  const s = Math.sin(T * 6.5) * 0.04;
  return (
    <group position={[0, y, 0.78]}>
      <Bloc p={[0.18, 0.04 + s, 0.0]} s={[0.05, 0.05, 0.95]} c="#E8E2D6" r={[0.0, 0.35, 0.0]} />
      <Bloc p={[-0.18, 0.04 - s, 0.0]} s={[0.05, 0.05, 0.95]} c="#E8E2D6" r={[0.0, -0.35, 0.0]} />
      <Bloc p={[0, -0.26, 0.05]} s={[0.62, 0.5, 0.3]} c="#7FB0E8" />
      <Bloc p={[0, -0.62, 0.05]} s={[0.56, 0.4, 0.22]} c="#FFFFFF" />
      <Bloc p={[0, -0.95, 0.05]} s={[0.5, 0.3, 0.2]} c="#7FB0E8" />
      <Bloc p={[0.7, -0.5, -0.5]} s={[0.4, 0.4, 0.4]} c="#5C8CD6" />
    </group>
  );
};

// ------------------------------------------------------------------ Flammes (sprites additifs animés)
let matF: THREE.SpriteMaterial | null = null;
const FLAMME = () => (matF ??= new THREE.SpriteMaterial({ map: texFlamme(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
/** Une touffe de flammes : `n` langues autour de `p`, de hauteur `s`, vive ou paisible. */
export const Feu: React.FC<{ p: V3; s: number; T: number; k?: number; n?: number; graine?: number }> = ({ p, s, T, k = 1, n = 3, graine = 0 }) => {
  if (k < 0.02) return null;
  return (
    <group position={p}>
      {Array.from({ length: n }, (_, i) => {
        const g = graine * 3.1 + i * 1.7;
        const fl = 0.78 + 0.22 * Math.sin(T * (7 + i * 1.3) + g) + 0.08 * Math.sin(T * 17 + g * 2);
        const h = s * (0.8 + 0.5 * al(g)) * fl * k;
        const dx = (al(g + 1) - 0.5) * s * 0.45 + Math.sin(T * 3 + g) * s * 0.05;
        return <sprite key={i} material={FLAMME()} position={[dx, h * 0.5, (al(g + 2) - 0.5) * s * 0.3]} scale={[h * 0.62, h, 1]} renderOrder={6} />;
      })}
      <Lueur p={[0, s * 0.35, 0]} s={s * 2.4 * k} c="#FF7A2C" o={0.22} />
    </group>
  );
};

// ------------------------------------------------------------------ Horloge : aiguilles (h = heures décimales)
export const Aiguilles: React.FC<{ h: number }> = ({ h }) => {
  const [cx, cy, cz] = PORTE.cadran;
  const aMin = -(h % 1) * 2 * PI;
  const aHeure = -((h % 12) / 12) * 2 * PI;
  return (
    <group position={[cx, cy, cz + 0.05]}>
      <group rotation={[0, 0, aHeure]}>
        <mesh position={[0, PORTE.r * 0.27, 0]}>
          <boxGeometry args={[0.34, PORTE.r * 0.55, 0.12]} />
          <meshBasicMaterial color="#1E2438" />
        </mesh>
      </group>
      <group rotation={[0, 0, aMin]}>
        <mesh position={[0, PORTE.r * 0.4, 0.06]}>
          <boxGeometry args={[0.22, PORTE.r * 0.82, 0.12]} />
          <meshBasicMaterial color="#C8381C" />
        </mesh>
      </group>
      <mesh position={[0, 0, 0.1]}>
        <boxGeometry args={[0.5, 0.5, 0.2]} />
        <meshBasicMaterial color="#1E2438" />
      </mesh>
    </group>
  );
};

// ------------------------------------------------------------------ Cristal de glace
export const Cristal: React.FC<{ p: V3; h: number; r: number; o?: number }> = ({ p, h, r, o = 0.9 }) => (
  <group position={p}>
    <mesh position={[0, h / 2, 0]} rotation={[0, al(p[0] * 3 + p[2]) * 3, 0]}>
      <coneGeometry args={[r, h, 5]} />
      <meshBasicMaterial color="#BFEFFF" transparent opacity={o} depthWrite={false} />
    </mesh>
    <mesh position={[r * 1.2, h * 0.22, r * 0.4]} rotation={[0, 1, 0.3]}>
      <coneGeometry args={[r * 0.6, h * 0.5, 4]} />
      <meshBasicMaterial color="#E4F8FF" transparent opacity={o} depthWrite={false} />
    </mesh>
  </group>
);

// ------------------------------------------------------------------ La ligne : bande au sol, halos, rideau de lumière (x = abscisse de la ligne)
let texB: THREE.Texture | null = null;
let texR: THREE.Texture | null = null;
export const LigneLumiere: React.FC<{ x: number; k: number; pulse: number; aurore: number; T: number; ouest: string; est: string; coeur: string; longueur?: number; rid?: number; ech?: number }> = ({ x, k, pulse, aurore, T, ouest, est, coeur, longueur = 640, rid = 1, ech = 1 }) => {
  texB ??= texBande();
  texR ??= texRideau();
  if (k < 0.01) return null;
  const e = Math.min(1.6, k) * (0.82 + 0.5 * pulse);
  const larg = (0.9 + 1.4 * pulse * 0.5) * (1 + 0.6 * aurore) * ech;
  const flick = 1 + Math.sin(T * 23) * 0.03;
  const hRid = (11 + 9 * aurore + 5 * pulse) * Math.min(1.2, 0.5 + k * 0.7);
  return (
    <group position={[x, 0, 0]}>
      {/* halos au sol : orange à l'ouest, bleu à l'est */}
      <mesh position={[-3.6 * ech, 0.1, 0]} rotation={[-PI / 2, 0, 0]} renderOrder={2}>
        <planeGeometry args={[(8.5 + 2 * pulse) * ech, longueur]} />
        <meshBasicMaterial map={texB} color={ouest} transparent opacity={Math.min(1, 0.42 * e * flick)} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} />
      </mesh>
      <mesh position={[3.6 * ech, 0.1, 0]} rotation={[-PI / 2, 0, 0]} renderOrder={2}>
        <planeGeometry args={[(8.5 + 2 * pulse) * ech, longueur]} />
        <meshBasicMaterial map={texB} color={est} transparent opacity={Math.min(1, 0.5 * e * flick)} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} />
      </mesh>
      {/* liserés : bleu vif à l'est (visible sur la neige), orange à l'ouest */}
      <mesh position={[larg * 0.8 + 0.1, 0.15, 0]} rotation={[-PI / 2, 0, 0]} renderOrder={3}>
        <planeGeometry args={[0.32 * ech, longueur]} />
        <meshBasicMaterial color="#27A4FF" transparent opacity={Math.min(1, 0.85 * e)} depthWrite={false} fog={false} />
      </mesh>
      <mesh position={[-larg * 0.8 - 0.1, 0.15, 0]} rotation={[-PI / 2, 0, 0]} renderOrder={3}>
        <planeGeometry args={[0.32 * ech, longueur]} />
        <meshBasicMaterial color="#FF8A2A" transparent opacity={Math.min(1, 0.85 * e)} depthWrite={false} fog={false} />
      </mesh>
      {/* la bande elle-même */}
      <mesh position={[0, 0.14, 0]} rotation={[-PI / 2, 0, 0]} renderOrder={3}>
        <planeGeometry args={[larg * 3.2, longueur]} />
        <meshBasicMaterial map={texB} color={coeur} transparent opacity={Math.min(1, 0.95 * e)} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} />
      </mesh>
      <mesh position={[0, 0.16, 0]} rotation={[-PI / 2, 0, 0]} renderOrder={4}>
        <planeGeometry args={[larg * 0.9, longueur]} />
        <meshBasicMaterial color="#FFFFFF" transparent opacity={Math.min(1, 0.9 * e)} depthWrite={false} fog={false} />
      </mesh>
      {/* rideau de lumière dressé (deux plans croisés, légèrement décalés : lueur épaisse) */}
      <mesh position={[0, hRid / 2, 0]} rotation={[0, PI / 2, 0]} renderOrder={5}>
        <planeGeometry args={[longueur, hRid]} />
        <meshBasicMaterial map={texR} color={est} transparent opacity={rid * Math.min(1, 0.32 * e + 0.15 * aurore)} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} fog={false} />
      </mesh>
      <mesh position={[0.15, hRid * 0.3, 0]} rotation={[0, PI / 2, 0]} renderOrder={5}>
        <planeGeometry args={[longueur, hRid * 0.6]} />
        <meshBasicMaterial map={texR} color={ouest} transparent opacity={rid * Math.min(1, 0.22 * e)} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} fog={false} />
      </mesh>
    </group>
  );
};

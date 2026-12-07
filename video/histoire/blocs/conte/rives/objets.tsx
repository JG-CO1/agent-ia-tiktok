/**
 * « Règle n°4 de la ville » — objets dessinés en blocs : la barque (rames, lanterne de proue, sillage), la paume tamponnée, l'enveloppe qui vole, le sac de toile,
 * la lanterne qui flotte, la porte qui s'ouvre. Tout est local et procédural.
 */
import React from "react";
import * as THREE from "three";
import type { V3 } from "../../geo";
import { Bloc, type Teinte } from "../../avatar";
import { Lueur } from "../lib";
import { texAnneau, texEnveloppe, texRides, texTampon } from "./toile";

const PI = Math.PI;
export { alea } from "../village/objets";

// ------------------------------------------------------------------ La barque (+z = proue, y = niveau de l'eau)
export const Barque: React.FC<{ p: V3; ry: number; T: number; rame: number; t?: Teinte }> = ({ p, ry, T, rame, t }) => {
  const sw = Math.sin(T * 4.2) * 0.45 * rame;
  return (
    <group position={p} rotation={[Math.sin(T * 1.7) * 0.012, ry, Math.sin(T * 1.3) * 0.025]}>
      <Bloc p={[0, 0.02, 0]} s={[1.3, 0.22, 3.5]} c="#4E3A28" t={t} />
      <Bloc p={[0, 0.17, 0]} s={[1.1, 0.06, 3.2]} c="#6A5038" t={t} />
      {[-1, 1].map((s) => (
        <React.Fragment key={s}>
          <Bloc p={[s * 0.72, 0.34, -0.1]} s={[0.14, 0.7, 3.2]} c="#7A5638" t={t} />
          <Bloc p={[s * 0.72, 0.7, -0.1]} s={[0.2, 0.08, 3.2]} c="#B8B2A4" t={t} />
          <Bloc p={[s * 0.42, 0.34, 1.7]} s={[0.14, 0.7, 0.9]} c="#7A5638" t={t} r={[0, -s * 0.5, 0]} />
          <Bloc p={[s * 0.22, 0.7, 2.0]} s={[0.2, 0.08, 0.7]} c="#B8B2A4" t={t} r={[0, -s * 0.5, 0]} />
        </React.Fragment>
      ))}
      <Bloc p={[0, 0.34, -1.82]} s={[1.5, 0.7, 0.14]} c="#7A5638" t={t} />
      <Bloc p={[0, 0.7, -1.82]} s={[1.6, 0.08, 0.22]} c="#B8B2A4" t={t} />
      <Bloc p={[0, 0.44, -0.1]} s={[1.3, 0.12, 0.5]} c="#8A6842" t={t} />
      <Bloc p={[0, 0.3, 0.9]} s={[1.0, 0.1, 0.4]} c="#8A6842" t={t} />
      {/* sac de lettres au pied du banc */}
      <Bloc p={[0.35, 0.34, 0.75]} s={[0.5, 0.36, 0.5]} c="#C2AE86" t={t} />
      <Bloc p={[0.35, 0.55, 0.75]} s={[0.4, 0.1, 0.4]} c="#F2EBDA" t={t} />
      {/* mât de proue et lanterne */}
      <Bloc p={[0, 1.15, 1.55]} s={[0.08, 1.9, 0.08]} c="#3E2D20" t={t} />
      <Bloc p={[0, 2.15, 1.55]} s={[0.4, 0.06, 0.4]} c="#25232C" t={t} />
      <Bloc p={[0, 2.38, 1.55]} s={[0.26, 0.38, 0.26]} c="#FFD890" brut />
      <Bloc p={[0, 2.62, 1.55]} s={[0.44, 0.07, 0.44]} c="#25232C" t={t} />
      <Lueur p={[0, 2.4, 1.55]} s={4.2} c="#FFC766" o={0.65} />
      {/* rames : pivot sur le plat-bord, la pale fait le va-et-vient */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.82, 0.8, -0.1]} rotation={[0.35, s * (0.35 + sw), s * 0.1]}>
          <Bloc p={[s * 1.1, 0, 0]} s={[2.4, 0.07, 0.07]} c="#9A7A52" t={t} />
          <Bloc p={[s * 2.3, -0.12, 0]} s={[0.75, 0.05, 0.24]} c="#B58E5A" t={t} />
          <Bloc p={[s * -0.2, 0.05, 0]} s={[0.4, 0.09, 0.09]} c="#9A7A52" t={t} />
        </group>
      ))}
    </group>
  );
};

/** Sillage de la barque : trois anneaux qui s'élargissent derrière elle, plus marqués quand elle va vite. */
export const Sillage: React.FC<{ p: V3; ry: number; vitesse: number; T: number }> = ({ p, ry, vitesse, T }) => {
  if (vitesse < 0.3) return null;
  const k = Math.min(1, vitesse / 3);
  return (
    <>
      {[0, 1, 2].map((i) => {
        const u = (((T * 0.9 + i / 3) % 1) + 1) % 1;
        const dx = Math.sin(ry) * (-1.9 - u * 4);
        const dz = Math.cos(ry) * (-1.9 - u * 4);
        return (
          <mesh key={i} position={[p[0] + dx, p[1] + 0.045, p[2] + dz]} rotation={[-PI / 2, 0, 0]} renderOrder={3}>
            <ringGeometry args={[0.7 + u * 1.7, 0.84 + u * 1.8, 24]} />
            <meshBasicMaterial color="#DCEFF2" transparent opacity={0.35 * k * (1 - u)} depthWrite={false} />
          </mesh>
        );
      })}
    </>
  );
};

// ------------------------------------------------------------------ Paume tamponnée (dans le repère de la main : origine = bout de la main)
export const Paume: React.FC<{ turquoise: boolean }> = ({ turquoise }) => (
  <mesh position={[0, 0.065, -0.216]} rotation={[0, PI, 0]} renderOrder={6}>
    <planeGeometry args={[0.4, 0.4]} />
    <meshBasicMaterial map={texTampon(turquoise)} transparent depthWrite={false} toneMapped={false} />
  </mesh>
);

/** Anneau d'onde plat (tampon sur le mur : onde de choc), debout contre le mur. */
export const OndeMur: React.FC<{ p: V3; ry: number; k: number; turquoise: boolean }> = ({ p, ry, k, turquoise }) => {
  if (k <= 0 || k >= 1) return null;
  const r = 0.4 + k * 3.2;
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <mesh renderOrder={5}>
        <planeGeometry args={[r * 2, r * 2]} />
        <meshBasicMaterial map={texAnneau()} color={turquoise ? "#6FF0E4" : "#FFC070"} transparent opacity={0.9 * (1 - k)} depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  );
};

// ------------------------------------------------------------------ Enveloppe volante et lanterne
export const Enveloppe: React.FC<{ p: V3; ry: number; rot: number; turquoise: boolean; s?: number }> = ({ p, ry, rot, turquoise, s = 1 }) => (
  <group position={p} rotation={[rot * 0.6, ry, rot]}>
    <mesh>
      <planeGeometry args={[0.56 * s, 0.38 * s]} />
      <meshBasicMaterial map={texEnveloppe(turquoise)} side={THREE.DoubleSide} toneMapped={false} />
    </mesh>
  </group>
);

/** Lanterne de papier qui flotte sur l'eau et dérive (halo, reflet allongé). */
export const LanterneEau: React.FC<{ p: V3; T: number; o?: number }> = ({ p, T, o = 1 }) => {
  const b = Math.sin(T * 2.1) * 0.03;
  return (
    <group position={[p[0], p[1] + b, p[2]]} rotation={[Math.sin(T * 1.6) * 0.06, T * 0.3, 0]}>
      <Bloc p={[0, 0.1, 0]} s={[0.7, 0.1, 0.7]} c="#6A5038" />
      <Bloc p={[0, 0.42, 0]} s={[0.5, 0.55, 0.5]} c="#FFC870" brut opacite={0.95 * o} />
      <Bloc p={[0, 0.72, 0]} s={[0.56, 0.08, 0.56]} c="#6A5038" />
      <Lueur p={[0, 0.45, 0]} s={4.0} c="#FFC766" o={0.7 * o} />
      <mesh position={[0, -0.02, 0]} rotation={[-PI / 2, 0, 0]} renderOrder={3}>
        <planeGeometry args={[1.0, 4.0]} />
        <meshBasicMaterial map={texRides(3)} color="#FFC766" transparent opacity={0.35 * o} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
    </group>
  );
};

/** Sac de toile (posé sur la table de la pièce). */
export const SacToile: React.FC<{ p: V3; ry?: number; t?: Teinte }> = ({ p, ry = 0, t }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Bloc p={[0, 0.45, 0]} s={[1.0, 0.9, 0.62]} c="#C2AE86" t={t} />
    <Bloc p={[0, 0.95, 0]} s={[0.7, 0.2, 0.46]} c="#B09C74" t={t} />
    <Bloc p={[0, 0.82, 0.32]} s={[0.9, 0.08, 0.06]} c="#3E2D20" t={t} />
    <Bloc p={[0.1, 0.5, 0.32]} s={[0.5, 0.36, 0.04]} c="#F2EBDA" t={t} />
  </group>
);

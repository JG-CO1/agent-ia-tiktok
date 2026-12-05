/**
 * « Règle n°1 : une seule photo par maison » — objets du récit : cadre photo (face et dos manuscrit), échelle, appareil à minuteur (LED rouge, chiffres),
 * boîte à gâteau, assiette fumante, bébé emmailloté, cœurs flottants. Particules partagées (copies légères des briques de faimmemoire).
 */
import React from "react";
import * as THREE from "three";
import type { V3 } from "../../geo";
import { Bloc, type Teinte } from "../../avatar";
import { halo } from "../../textures";
import { Lueur } from "../lib";
import { Tige, Nuage } from "../faimmemoire/objets";
import { LIGNES_DOS, texChiffre, texCoeur, texDos, texLigneDos } from "./toile";

export { Etincelles, Nuage, Poussiere, Tige } from "../faimmemoire/objets";

const borne01 = (x: number) => Math.min(1, Math.max(0, x));
export const alea = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ------------------------------------------------------------------ Cadre photo (origine = centre ; face = +z)
const BOIS = "#F2C98F";
const BOIS_F = "#D9A56B";
export const Cadre: React.FC<{ tex?: THREE.Texture; l: number; h: number; t?: Teinte; cadre?: string; ombre?: boolean }> = ({ tex, l, h, t, cadre = BOIS, ombre = false }) => {
  const e = 0.17;
  return (
    <group>
      <Bloc p={[0, h / 2 + e / 2 - 0.02, 0]} s={[l + 2 * e, e, 0.2]} c={cadre} t={t} />
      <Bloc p={[0, -h / 2 - e / 2 + 0.02, 0]} s={[l + 2 * e, e, 0.2]} c={cadre} t={t} />
      <Bloc p={[-l / 2 - e / 2 + 0.02, 0, 0]} s={[e, h, 0.2]} c={cadre} t={t} />
      <Bloc p={[l / 2 + e / 2 - 0.02, 0, 0]} s={[e, h, 0.2]} c={cadre} t={t} />
      <Bloc p={[0, 0, -0.07]} s={[l, h, 0.05]} c="#FFF6E6" t={t} />
      {tex && (
        <mesh position={[0, 0, 0.045]} renderOrder={1}>
          <planeGeometry args={[l, h]} />
          <meshBasicMaterial map={tex} toneMapped={false} color={t ? new THREE.Color(Math.min(1.2, t[0]), Math.min(1.2, t[1]), Math.min(1.2, t[2])) : "#FFFFFF"} />
        </mesh>
      )}
      {ombre && <Bloc p={[0.12, -0.12, -0.1]} s={[l + 2 * e, h + 2 * e, 0.02]} c="#B79A78" t={t} opacite={0.35} />}
    </group>
  );
};

/** Dos de la photo (carton, écriture manuscrite) : origine = centre ; la face écrite regarde +z. `ecrit[i]` = opacité de la ligne i (0..1). */
const POS_LIGNES: Array<[number, number]> = [[0.0, 1.0], [0, 0.56], [0, 0.26], [0, -0.16], [0, -0.58]];
export const DosCarte: React.FC<{ l: number; h: number; ecrit: number[]; t?: Teinte }> = ({ l, h, ecrit, t }) => {
  const g = l / 2.4;
  return (
    <group>
      <mesh renderOrder={1}>
        <planeGeometry args={[l + 0.36, h + 0.36]} />
        <meshBasicMaterial color="#C99A62" toneMapped={false} />
      </mesh>
      <mesh position={[0, 0, 0.01]} renderOrder={2}>
        <planeGeometry args={[l, h]} />
        <meshBasicMaterial map={texDos()} toneMapped={false} color={t ? new THREE.Color(Math.min(1.2, t[0]), Math.min(1.2, t[1]), Math.min(1.2, t[2])) : "#FFFFFF"} />
      </mesh>
      {LIGNES_DOS.map((_, i) => {
        const o = borne01(ecrit[i] ?? 0);
        if (o <= 0.001) return null;
        const w = l * 0.94;
        const hh = w / 8;
        const echelle = i === 4 ? 1.12 : 1;
        return (
          <mesh key={i} position={[POS_LIGNES[i][0] * g, POS_LIGNES[i][1] * g * 1.06 - 0.02, 0.03 + i * 0.001]} scale={[echelle, echelle, 1]} renderOrder={3 + i}>
            <planeGeometry args={[w, hh]} />
            <meshBasicMaterial map={texLigneDos(i)} transparent opacity={o} depthWrite={false} toneMapped={false} />
          </mesh>
        );
      })}
    </group>
  );
};

// ------------------------------------------------------------------ Échelle (de A vers B)
export const Echelle: React.FC<{ a: V3; b: V3; t?: Teinte }> = ({ a, b, t }) => {
  const n = 9;
  const dz = 0.62;
  const L = (k: number, s: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + s * dz];
  return (
    <group>
      <Tige a={L(0, -1)} b={L(1, -1)} w={0.14} c="#D9A870" t={t} />
      <Tige a={L(0, 1)} b={L(1, 1)} w={0.14} c="#D9A870" t={t} />
      {Array.from({ length: n }, (_, i) => {
        const k = (i + 0.7) / (n + 0.2);
        return <Tige key={i} a={L(k, -1)} b={L(k, 1)} w={0.1} c="#F2D3A0" t={t} />;
      })}
    </group>
  );
};

// ------------------------------------------------------------------ Appareil à minuteur (objectif vers +z ; origine = dessous)
export const Appareil: React.FC<{ T: number; led?: number; chiffre?: string; t?: Teinte; echelle?: number }> = ({ T, led = 1, chiffre, t, echelle = 1 }) => (
  <group scale={echelle}>
    <Bloc p={[0, 0.3, 0]} s={[0.96, 0.6, 0.52]} c="#4C5878" t={t} />
    <Bloc p={[0, 0.5, 0]} s={[0.98, 0.2, 0.54]} c="#F2E7D0" t={t} />
    <Bloc p={[0, 0.3, 0.3]} s={[0.5, 0.46, 0.12]} c="#2A3047" t={t} />
    <Bloc p={[0, 0.3, 0.4]} s={[0.36, 0.34, 0.1]} c="#6F7BA3" t={t} />
    <Bloc p={[0, 0.3, 0.47]} s={[0.22, 0.2, 0.05]} c="#BFE6F7" t={t} brut />
    <Bloc p={[-0.28, 0.66, 0.0]} s={[0.2, 0.1, 0.2]} c="#F7B7C8" t={t} />
    <Bloc p={[0.3, 0.67, 0.12]} s={[0.14, 0.1, 0.14]} c="#FFFFFF" t={t} />
    {/* LED rouge */}
    <Bloc p={[0.31, 0.5, 0.28]} s={[0.1, 0.1, 0.06]} c="#FF3A2A" t={t} brut opacite={0.35 + 0.65 * led} />
    {led > 0.05 && <Lueur p={[0.31, 0.52, 0.36]} s={0.9 + 0.5 * led} c="#FF4A3A" o={0.85 * led} />}
    {/* petit écran au dos : chiffres du minuteur */}
    {chiffre !== undefined && (
      <mesh position={[0, 0.3, -0.27]} rotation={[0, Math.PI, 0]} renderOrder={4}>
        <planeGeometry args={[0.6, 0.3]} />
        <meshBasicMaterial map={texChiffre(chiffre)} toneMapped={false} />
      </mesh>
    )}
    <Bloc p={[0, 0.0, 0]} s={[0.5, 0.06, 0.4]} c="#2A3047" t={t} />
    <sprite position={[0, 0.3, 0.55]} scale={[0.2 + 0.05 * Math.sin(T * 9), 0.2 + 0.05 * Math.sin(T * 9), 1]} renderOrder={6}>
      <spriteMaterial map={halo()} color="#FFFFFF" transparent opacity={0.0} depthWrite={false} blending={THREE.AdditiveBlending} />
    </sprite>
  </group>
);

// ------------------------------------------------------------------ Boîte à gâteau (origine = dessous)
export const Gateau: React.FC<{ T: number; t?: Teinte }> = ({ T, t }) => (
  <group>
    <Bloc p={[0, 0.2, 0]} s={[0.95, 0.4, 0.95]} c="#FFE4EC" t={t} />
    <Bloc p={[0, 0.43, 0]} s={[1.0, 0.1, 1.0]} c="#F7A3BB" t={t} />
    <Bloc p={[0, 0.5, 0]} s={[0.16, 0.06, 1.02]} c="#FFFFFF" t={t} />
    <Bloc p={[0, 0.5, 0]} s={[1.02, 0.06, 0.16]} c="#FFFFFF" t={t} />
    <Bloc p={[0.1, 0.62, 0.0]} s={[0.22, 0.2, 0.22]} c="#FFFFFF" t={t} r={[0, 0.5, 0.3]} />
    <Bloc p={[-0.1, 0.62, 0.0]} s={[0.22, 0.2, 0.22]} c="#FFFFFF" t={t} r={[0, -0.5, -0.3]} />
    <Lueur p={[0, 0.7, 0]} s={1.8 + 0.1 * Math.sin(T * 3)} c="#FFE2A8" o={0.35} />
  </group>
);

// ------------------------------------------------------------------ Assiette (origine = dessus de la table) avec une volute de vapeur
export const PlatChaud: React.FC<{ T: number; t?: Teinte; vapeur?: boolean; gamelle?: boolean; idx?: number }> = ({ T, t, vapeur = true, gamelle = true, idx = 0 }) => (
  <group>
    <Bloc p={[0, 0.04, 0]} s={[1.5, 0.08, 1.5]} c="#F4EFE4" t={t} />
    <Bloc p={[0, 0.1, 0]} s={[1.08, 0.06, 1.08]} c="#FFFFFF" t={t} />
    {gamelle && <Bloc p={[0, 0.2, 0]} s={[0.62, 0.16, 0.62]} c={["#F7B7A3", "#F7D35A", "#B8DDA5"][idx % 3]} t={t} />}
    {vapeur && (
      <Nuage
        n={7}
        T={T}
        taille={0.34}
        couleur="#FFFFFF"
        opacite={0.45}
        additif={false}
        fn={(i, tt, o) => {
          const f = (tt * 0.45 + alea(i * 3 + idx)) % 1;
          o[0] = Math.sin(f * 6 + i + idx) * 0.16;
          o[1] = 0.35 + f * 1.4;
          o[2] = Math.cos(f * 5 + i) * 0.16;
          return true;
        }}
      />
    )}
  </group>
);

// ------------------------------------------------------------------ Bébé emmailloté (porté dans les bras ; origine = bout de la main droite, y vers le bas)
export const Bebe: React.FC<{ t?: Teinte }> = ({ t }) => (
  <group>
    <Bloc p={[-0.1, -0.1, 0.5]} s={[0.55, 0.42, 0.9]} c="#FFFFFF" t={t} />
    <Bloc p={[-0.1, -0.02, 0.88]} s={[0.4, 0.34, 0.34]} c="#F2C9A5" t={t} />
    <Bloc p={[-0.1, 0.12, 0.86]} s={[0.42, 0.12, 0.36]} c="#8B5A36" t={t} />
    <Bloc p={[-0.1, -0.06, 0.5]} s={[0.58, 0.14, 0.2]} c="#BFE6F7" t={t} />
  </group>
);

// ------------------------------------------------------------------ Cœurs flottants (étreinte)
export const Coeurs: React.FC<{ T: number; t0: number; centre: V3; n?: number; rayon?: number }> = ({ T, t0, centre, n = 9, rayon = 1.6 }) => {
  if (T < t0 || T > t0 + 5) return null;
  const tex = texCoeur();
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const u = T - t0 - i * 0.28;
        if (u < 0 || u > 3.2) return null;
        const k = u / 3.2;
        const a = alea(i * 7 + 3) * Math.PI * 2;
        return (
          <sprite key={i} position={[centre[0] + Math.sin(a) * rayon * (0.4 + k * 0.6), centre[1] + 1.2 + k * 4.0, centre[2] + Math.cos(a) * rayon * (0.4 + k * 0.6)]} scale={[0.5 + 0.2 * alea(i), 0.5 + 0.2 * alea(i), 1]} renderOrder={8}>
            <spriteMaterial map={tex} transparent opacity={Math.sin(Math.PI * Math.min(1, k * 1.15)) * 0.95} depthWrite={false} />
          </sprite>
        );
      })}
    </>
  );
};

/**
 * Lieu « cleveland » (vidéo LeBron) — objets : ballon, trophées GÉNÉRIQUES en blocs (aucun logo, aucune forme officielle) :
 *   « debutant » : statuette dorée (ballon doré sur colonne carrée) pour le meilleur débutant ;
 *   « joueur » : anneau doré autour d'un ballon doré sur socle noir à gradins (meilleur joueur de la saison) ;
 *   « coupe » : grand trophée doré élancé surmonté d'un ballon (championnat), tenu à bout de bras ou qui s'élève en lumière.
 * Socles bleu nuit avec plaque d'année (texture), coupe « fantôme » translucide (le titre qui échappe).
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import { Batisseur, type V3 } from "../../../../geo";
import { Bloc } from "../../../../avatar";
import { texture } from "./outils";

const OR = "#E8B93A";
const OR2 = "#F6D26B";
const OR_FONCE = "#B78A22";
const NOIR = "#14161C";

// ------------------------------------------------------------------ Ballon
export const RAYON_BALLE = 0.34;
const texBalle = () =>
  texture("cleveland-balle", 256, 128, (c) => {
    c.fillStyle = "#DD6E1E";
    c.fillRect(0, 0, 256, 128);
    c.strokeStyle = "#1A0F08";
    c.lineWidth = 5;
    for (const x of [0, 64, 128, 192, 256]) {
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x, 128);
      c.stroke();
    }
    c.beginPath();
    c.moveTo(0, 64);
    c.lineTo(256, 64);
    c.stroke();
    c.beginPath();
    c.arc(32, 64, 40, -1.1, 1.1);
    c.stroke();
    c.beginPath();
    c.arc(224, 64, 40, Math.PI - 1.1, Math.PI + 1.1);
    c.stroke();
  });
export const Balle: React.FC<{ p: V3; ry?: number }> = ({ p, ry = 0 }) => (
  <mesh position={p} rotation={[0, ry, 0.4]} renderOrder={5}>
    <sphereGeometry args={[RAYON_BALLE, 16, 12]} />
    <meshBasicMaterial map={texBalle()} color={[1.12, 1.05, 0.95] as unknown as THREE.ColorRepresentation} toneMapped={false} />
  </mesh>
);

// ------------------------------------------------------------------ Géométries (hauteur ≈ 2,8 pour l'échelle 1, base au sol)
function construireDebutant(): THREE.BufferGeometry {
  const b = new Batisseur(false);
  b.boite([0, 0.15, 0], [1.0, 0.3, 1.0], NOIR);
  b.boite([0, 0.36, 0], [0.8, 0.12, 0.8], OR_FONCE);
  b.boite([0, 1.0, 0], [0.34, 1.16, 0.34], OR);
  b.boite([0, 1.62, 0], [0.56, 0.1, 0.56], OR2);
  b.boule([0, 2.08, 0], [0.42, 0.42, 0.42], OR, 1);
  return b.construire();
}
function construireJoueur(): THREE.BufferGeometry {
  const b = new Batisseur(false);
  b.boite([0, 0.16, 0], [1.5, 0.32, 1.5], NOIR);
  b.boite([0, 0.44, 0], [1.1, 0.24, 1.1], "#23262E");
  b.boite([0, 0.62, 0], [0.8, 0.12, 0.8], OR_FONCE);
  b.boite([0, 1.0, 0], [0.24, 0.7, 0.24], OR);
  b.boule([0, 1.95, 0], [0.62, 0.62, 0.62], OR2, 1);
  // anneau doré (12 segments) autour du ballon
  for (let j = 0; j < 12; j++) {
    const a = (j / 12) * Math.PI * 2;
    b.boite([Math.cos(a) * 0.86, 1.95 + Math.sin(a) * 0.86, 0], [0.16, 0.48, 0.14], OR_FONCE, [0, 0, a]);
  }
  return b.construire();
}
function construireCoupe(): THREE.BufferGeometry {
  const b = new Batisseur(false);
  b.boite([0, 0.14, 0], [1.2, 0.28, 1.2], NOIR);
  b.boite([0, 0.36, 0], [0.9, 0.16, 0.9], OR_FONCE);
  // corps élancé qui s'évase
  const etages: Array<[number, number]> = [[0.5, 0.36], [0.72, 0.4], [0.98, 0.46], [1.26, 0.54], [1.56, 0.64], [1.86, 0.74], [2.12, 0.8]];
  for (const [y, s] of etages) b.boite([0, y, 0], [s, 0.32, s], OR);
  b.boite([0, 2.32, 0], [0.86, 0.1, 0.86], OR2);
  b.boule([0, 2.74, 0], [0.42, 0.42, 0.42], OR2, 1);
  return b.construire();
}
const geos: Record<string, THREE.BufferGeometry> = {};
const geo = (k: "debutant" | "joueur" | "coupe") => (geos[k] ??= k === "debutant" ? construireDebutant() : k === "joueur" ? construireJoueur() : construireCoupe());
export type Sorte = "debutant" | "joueur" | "coupe";

/** Trophée posé (sans socle) : `k` ∈ [0, 1] = apparition (pop) ; `pulse` = éclat ; `opacite` pour la coupe fantôme. */
export const Trophee: React.FC<{ p: V3; sorte: Sorte; k?: number; echelle?: number; pulse?: number; opacite?: number; ry?: number; teinte?: number }> = ({ p, sorte, k = 1, echelle = 1, pulse = 0, opacite = 1, ry = 0, teinte = 1 }) => {
  const g = useMemo(() => geo(sorte), [sorte]);
  if (k <= 0.001 || opacite <= 0.003) return null;
  const e = echelle * (k < 1 ? 0.15 + 0.85 * k + 0.25 * Math.sin(k * Math.PI) : 1);
  const bril = (1 + 0.5 * pulse) * teinte;
  return (
    <mesh geometry={g} position={p} rotation={[0, ry, 0]} scale={[e, e, e]}>
      <meshBasicMaterial vertexColors color={new THREE.Color(1.18 * bril, 1.1 * bril, 0.92 * bril)} transparent={opacite < 1} opacity={opacite} depthWrite={opacite >= 1} />
    </mesh>
  );
};

/** Socle bleu nuit (haut 1,7) avec liseré or ; `plaque` = texture d'année sur la face avant (+z). */
export const SOCLE_H = 1.7;
export const Socle: React.FC<{ p: V3; plaque?: THREE.Texture; o?: number }> = ({ p, plaque, o = 1 }) => (
  <group position={p}>
    <mesh position={[0, SOCLE_H / 2, 0]}>
      <boxGeometry args={[1.9, SOCLE_H, 1.9]} />
      <meshBasicMaterial color="#1C2232" transparent={o < 1} opacity={o} />
    </mesh>
    <mesh position={[0, SOCLE_H + 0.04, 0]}>
      <boxGeometry args={[2.0, 0.08, 2.0]} />
      <meshBasicMaterial color="#D9AE3A" transparent={o < 1} opacity={o} />
    </mesh>
    {plaque && (
      <mesh position={[0, SOCLE_H * 0.55, 0.96]}>
        <planeGeometry args={[1.7, 0.85]} />
        <meshBasicMaterial map={plaque} transparent opacity={o} toneMapped={false} />
      </mesh>
    )}
  </group>
);

// ------------------------------------------------------------------ Objets tenus (repère de la main : -y = vers le haut quand le bras est levé)
/** Trophée de championnat tenu à bout de bras. */
export const CoupeMain: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <group scale={[s, s, s]}>
    <Bloc p={[0, -0.1, 0]} s={[0.36, 0.14, 0.36]} c={OR_FONCE} brut />
    {[0.18, 0.32, 0.48, 0.66, 0.86, 1.06, 1.24].map((y, i) => (
      <Bloc key={i} p={[0, -0.12 - y, 0]} s={[0.2 + i * 0.045, 0.16, 0.2 + i * 0.045]} c={OR} brut />
    ))}
    <Bloc p={[0, -1.46, 0]} s={[0.5, 0.06, 0.5]} c={OR2} brut />
    <Bloc p={[0, -1.72, 0]} s={[0.44, 0.44, 0.44]} c={OR2} brut />
  </group>
);
/** Statuette de meilleur débutant tenue en l'air. */
export const DebutantMain: React.FC = () => (
  <>
    <Bloc p={[0, -0.1, 0]} s={[0.4, 0.16, 0.4]} c={NOIR} brut />
    <Bloc p={[0, -0.45, 0]} s={[0.16, 0.56, 0.16]} c={OR} brut />
    <Bloc p={[0, -0.78, 0]} s={[0.28, 0.06, 0.28]} c={OR2} brut />
    <Bloc p={[0, -1.0, 0]} s={[0.36, 0.36, 0.36]} c={OR} brut />
  </>
);

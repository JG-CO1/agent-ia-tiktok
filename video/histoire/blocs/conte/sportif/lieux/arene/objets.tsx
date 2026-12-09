/**
 * Lieu « arene » — objets : ballon (avec coutures), coupe dorée générique (en main et sur socle), trophée « boule » (MVP des Finales, Rookie),
 * béquilles, botte d'immobilisation. Aucun texte, aucun logo : formes de blocs et or générique.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import { Batisseur, type V3 } from "../../../../geo";
import { Bloc } from "../../../../avatar";
import { texture } from "./outils";

const OR = "#E8B93A";
const OR2 = "#F6D26B";
const OR_FONCE = "#B78A22";
const SOCLE = "#1B1B21";

// ------------------------------------------------------------------ Ballon
export const RAYON_BALLE = 0.34;
const texBalle = () =>
  texture("arene-balle", 256, 128, (c) => {
    c.fillStyle = "#E0741C";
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

// ------------------------------------------------------------------ Géométries de trophées (hauteur ≈ 3,0 pour le facteur d'échelle 1)
function construireCoupe(): THREE.BufferGeometry {
  const b = new Batisseur(false);
  b.boite([0, 0.12, 0], [1.5, 0.24, 1.5], SOCLE);
  b.boite([0, 0.34, 0], [1.2, 0.2, 1.2], OR_FONCE);
  b.boite([0, 0.9, 0], [0.34, 1.0, 0.34], OR);
  b.boite([0, 1.5, 0], [0.7, 0.2, 0.7], OR2);
  b.boite([0, 2.05, 0], [1.1, 0.9, 1.1], OR);
  b.boite([0, 2.62, 0], [1.34, 0.28, 1.34], OR2);
  for (const s of [-1, 1]) {
    b.boite([s * 0.78, 2.15, 0], [0.18, 0.18, 0.5], OR_FONCE);
    b.boite([s * 0.9, 1.92, 0], [0.16, 0.5, 0.5], OR_FONCE);
  }
  return b.construire();
}
function construireBoule(): THREE.BufferGeometry {
  const b = new Batisseur(false);
  b.boite([0, 0.12, 0], [1.4, 0.24, 1.4], SOCLE);
  b.boite([0, 0.5, 0], [0.9, 0.52, 0.9], OR_FONCE);
  b.boite([0, 0.95, 0], [0.4, 0.4, 0.4], OR);
  b.boule([0, 1.75, 0], [0.95, 0.95, 0.95], OR, 1);
  b.boite([0, 1.75, 0], [1.9, 0.07, 0.07], OR_FONCE);
  b.boite([0, 1.75, 0], [0.07, 0.07, 1.9], OR_FONCE);
  b.boite([0, 1.75, 0], [0.07, 1.9, 0.07], OR_FONCE);
  return b.construire();
}
function construirePodium(): THREE.BufferGeometry {
  const b = new Batisseur(false);
  b.boite([0, 0.9, 0], [1.6, 1.8, 1.6], "#2A2A32");
  b.boite([0, 1.84, 0], [1.8, 0.1, 1.8], "#B3202A");
  return b.construire();
}
const geos: { coupe?: THREE.BufferGeometry; boule?: THREE.BufferGeometry; podium?: THREE.BufferGeometry } = {};
const geoCoupe = () => (geos.coupe ??= construireCoupe());
const geoBoule = () => (geos.boule ??= construireBoule());
const geoPodium = () => (geos.podium ??= construirePodium());

/** Trophée sur socle : `sorte` coupe ou boule ; `k` ∈ [0, 1] = apparition (pop avec dépassement) ; `lueur` ∈ [0, 1] = éclat doré. */
export const Trophee: React.FC<{ p: V3; sorte: "coupe" | "boule"; k: number; echelle?: number; teinte?: [number, number, number]; pulse?: number }> = ({ p, sorte, k, echelle = 1.4, teinte = [1, 1, 1], pulse = 0 }) => {
  const g = useMemo(() => (sorte === "coupe" ? geoCoupe() : geoBoule()), [sorte]);
  const gp = useMemo(() => geoPodium(), []);
  if (k <= 0.001) return null;
  const e = echelle * (k < 1 ? 1 + 0.18 * Math.sin(Math.min(1, k) * Math.PI) * (1 - k) * 3 - (1 - k) * 0.9 : 1);
  const bril = 1 + 0.45 * pulse;
  return (
    <group position={p}>
      <mesh geometry={gp} scale={[echelle * 0.9, echelle * 0.9, echelle * 0.9]}>
        <meshBasicMaterial vertexColors color={new THREE.Color(teinte[0], teinte[1], teinte[2])} />
      </mesh>
      <group position={[0, 1.84 * echelle * 0.9, 0]} scale={[e * 0.8, e * 0.8, e * 0.8]}>
        <mesh geometry={g}>
          <meshBasicMaterial vertexColors color={new THREE.Color(teinte[0] * bril * 1.15, teinte[1] * bril * 1.1, teinte[2] * bril * 0.95)} />
        </mesh>
      </group>
    </group>
  );
};
/** Hauteur de la tête du trophée posé sur son socle (pour poser un halo). */
export const hautTrophee = (echelle = 1.4) => 1.84 * echelle * 0.9 + 2.7 * echelle * 0.8;

// ------------------------------------------------------------------ Objets tenus
/** Coupe tenue à bout de bras (repère de la main : -y = le haut quand le bras est levé). */
export const CoupeMain: React.FC = () => (
  <>
    <Bloc p={[0, -0.12, 0]} s={[0.3, 0.2, 0.3]} c={OR_FONCE} brut />
    <Bloc p={[0, -0.34, 0]} s={[0.14, 0.34, 0.14]} c={OR} brut />
    <Bloc p={[0, -0.56, 0]} s={[0.3, 0.1, 0.3]} c={OR2} brut />
    <Bloc p={[0, -0.82, 0]} s={[0.46, 0.44, 0.46]} c={OR} brut />
    <Bloc p={[0, -1.08, 0]} s={[0.56, 0.12, 0.56]} c={OR2} brut />
    <Bloc p={[0.33, -0.86, 0]} s={[0.08, 0.26, 0.2]} c={OR_FONCE} brut />
    <Bloc p={[-0.33, -0.86, 0]} s={[0.08, 0.26, 0.2]} c={OR_FONCE} brut />
  </>
);
/** Béquilles (repère de l'avatar : sol, +z devant). */
export const Bequilles: React.FC<{ ph?: number }> = ({ ph = 0 }) => (
  <>
    {[-1, 1].map((s) => (
      <group key={s} position={[s * 0.72, 0, 0.5 + Math.sin(ph + (s > 0 ? 0 : Math.PI)) * 0.12]} rotation={[0.1, 0, -s * 0.08]}>
        <Bloc p={[0, 1.15, 0]} s={[0.1, 2.3, 0.1]} c="#B8BDC8" brut />
        <Bloc p={[0, 2.2, 0]} s={[0.4, 0.1, 0.22]} c="#4A4F5C" brut />
        <Bloc p={[0, 1.35, 0.07]} s={[0.22, 0.08, 0.2]} c="#4A4F5C" brut />
        <Bloc p={[0, 0.04, 0]} s={[0.16, 0.08, 0.16]} c="#14151A" brut />
      </group>
    ))}
  </>
);
/** Botte d'immobilisation sur le pied gauche d'un joueur assis, jambe tendue (repère de l'avatar). */
export const Botte: React.FC<{ y: number }> = ({ y }) => (
  <>
    <Bloc p={[0.25, y, 0.72]} s={[0.56, 0.58, 0.86]} c="#F2F2F2" brut />
    <Bloc p={[0.25, y, 0.5]} s={[0.6, 0.08, 0.14]} c="#2B6EA8" brut />
    <Bloc p={[0.25, y, 0.82]} s={[0.6, 0.08, 0.14]} c="#2B6EA8" brut />
  </>
);

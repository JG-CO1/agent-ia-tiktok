/**
 * Lieu « turin » (vidéo Ronaldo, agent C ; copie adaptée du lieu Messi « stade », via « manchester ») — objets : trophées dorés GÉNÉRIQUES (aucune reproduction de trophée officiel, aucun texte) en blocs fusionnés,
 * socles, podium, médaille, jauge du compteur, dominos. Le ballon de football vient de ../../commun/ballon (seul modèle autorisé).
 *   Formes : « anses » (grande coupe aux grandes anses), « coupe » (coupe élancée), « petite » (petite coupe à boule), « sphere » (sphère dorée
 *   stylisée), « plat » (coupe basse à plateau), « bouclier » (bouclier uni). Hauteur ≈ 3 pour l'échelle 1, base au sol de l'objet.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import { Batisseur, type V3 } from "../../../../geo";

import { Lueur } from "../../../lib";

const OR = "#E8B93A";
const OR2 = "#F6D26B";
const OR3 = "#B78A22";
const ARGENT = "#C9CED8";

export type Forme = "anses" | "coupe" | "petite" | "sphere" | "plat" | "bouclier" | "statuette";

function anneau(b: Batisseur, c: V3, R: number, ep: number, n: number, couleur: string, plan: "xy" | "zy") {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 2 * Math.PI;
    const p: V3 = plan === "xy" ? [c[0] + Math.cos(a) * R, c[1] + Math.sin(a) * R, c[2]] : [c[0], c[1] + Math.sin(a) * R, c[2] + Math.cos(a) * R];
    b.boite(p, [ep, ep, ep], couleur, plan === "xy" ? [0, 0, a] : [-a, 0, 0]);
  }
}

function construire(f: Forme): THREE.BufferGeometry {
  const b = new Batisseur(false);
  switch (f) {
    case "anses": {
      b.cylindre([0, 0, 0], 0.62, 0.3, OR3, 10);
      b.cylindre([0, 0.3, 0], 0.18, 0.9, OR, 8, 0.12);
      b.cylindre([0, 1.15, 0], 0.32, 0.18, OR2, 10);
      b.cylindre([0, 1.3, 0], 0.42, 0.75, OR, 12, 0.82);
      b.cylindre([0, 2.05, 0], 0.84, 0.16, OR2, 14);
      // grandes anses (anneaux verticaux de part et d'autre)
      anneau(b, [0.98, 1.62, 0], 0.5, 0.16, 18, OR3, "xy");
      anneau(b, [-0.98, 1.62, 0], 0.5, 0.16, 18, OR3, "xy");
      break;
    }
    case "coupe": {
      b.boite([0, 0.15, 0], [1.0, 0.3, 1.0], "#2A2228");
      b.cylindre([0, 0.3, 0], 0.4, 0.2, OR3, 10);
      b.cylindre([0, 0.5, 0], 0.13, 1.0, OR, 8);
      b.cylindre([0, 1.5, 0], 0.22, 0.2, OR2, 10);
      b.cylindre([0, 1.7, 0], 0.26, 0.95, OR, 12, 0.62);
      b.cylindre([0, 2.65, 0], 0.66, 0.12, OR2, 12);
      b.boule([0, 2.9, 0], [0.22, 0.22, 0.22], OR2, 0);
      for (const s of [-1, 1]) b.boite([s * 0.62, 2.1, 0], [0.12, 0.6, 0.12], OR3, [0, 0, s * 0.35]);
      break;
    }
    case "petite": {
      b.cylindre([0, 0, 0], 0.45, 0.35, "#2A2228", 8);
      b.cylindre([0, 0.35, 0], 0.12, 0.7, OR, 8);
      b.cylindre([0, 1.05, 0], 0.24, 0.5, OR, 10, 0.44);
      b.boule([0, 1.95, 0], [0.48, 0.48, 0.48], OR2, 1);
      break;
    }
    case "sphere": {
      b.cylindre([0, 0, 0], 0.62, 0.32, "#1E1A22", 10);
      b.cylindre([0, 0.32, 0], 0.32, 0.7, OR3, 8, 0.2);
      b.boule([0, 1.85, 0], [0.92, 0.92, 0.92], OR, 1);
      // fines coutures (bandes) sur la sphère
      b.boite([0, 1.85, 0], [1.88, 0.06, 0.06], OR3);
      b.boite([0, 1.85, 0], [0.06, 0.06, 1.88], OR3);
      break;
    }
    case "plat": {
      b.cylindre([0, 0, 0], 0.55, 0.3, "#2A2228", 10);
      b.cylindre([0, 0.3, 0], 0.16, 0.9, OR, 8, 0.1);
      b.cylindre([0, 1.2, 0], 0.72, 0.14, OR2, 16);
      b.cylindre([0, 1.34, 0], 0.4, 0.5, OR, 12, 0.55);
      b.boule([0, 2.0, 0], [0.18, 0.18, 0.18], OR2, 0);
      break;
    }
    case "bouclier": {
      b.boite([0, 0.15, 0], [1.4, 0.3, 0.9], "#2A2228");
      b.boite([0, 0.55, 0], [0.3, 0.6, 0.3], OR3);
      // bouclier : rectangle haut + pointe (blocs dégressifs), uni, SANS inscription
      b.boite([0, 1.9, 0], [1.7, 1.5, 0.16], OR);
      for (let k = 0; k < 5; k++) b.boite([0, 1.05 - k * 0.15, 0], [1.6 - k * 0.32, 0.17, 0.16], OR);
      b.boite([0, 1.9, 0.09], [1.3, 1.1, 0.04], OR2);
      break;
    }
    case "statuette": {
      b.boite([0, 0.2, 0], [0.9, 0.4, 0.9], "#1E1A22");
      b.boite([0, 0.6, 0], [0.6, 0.4, 0.6], OR3);
      b.cylindre([0, 0.8, 0], 0.16, 1.6, OR, 6, 0.1);
      b.boule([0, 2.75, 0], [0.38, 0.38, 0.38], OR2, 1);
      break;
    }
  }
  return b.construire();
}
const geos = new Map<Forme, THREE.BufferGeometry>();
export const geoTrophee = (f: Forme) => {
  let g = geos.get(f);
  if (!g) {
    g = construire(f);
    geos.set(f, g);
  }
  return g;
};
/** Hauteur de la tête de chaque forme (échelle 1), pour poser un halo. */
export const HAUT: Record<Forme, number> = { anses: 2.0, coupe: 2.5, petite: 1.95, sphere: 1.85, plat: 1.5, bouclier: 1.8, statuette: 2.7 };

/** Socle sombre à liseré coloré. */
let geoSocle: THREE.BufferGeometry | null = null;
export function socle(): THREE.BufferGeometry {
  if (geoSocle) return geoSocle;
  const b = new Batisseur(false);
  b.boite([0, 0.6, 0], [1.9, 1.2, 1.9], "#1B1C24");
  b.boite([0, 1.22, 0], [2.05, 0.06, 2.05], "#C9A23A");
  b.boite([0, 0.04, 0], [2.2, 0.08, 2.2], "#101118");
  geoSocle = b.construire();
  return geoSocle;
}
export const H_SOCLE = 1.25;

/**
 * Trophée sur socle. `k` ∈ [0, 1] = apparition (pop) ; `allume` ∈ [0, 1] : 0 = fantôme sombre, 1 = or éclatant ; `eclat` = impulsion lumineuse.
 */
export const Trophee: React.FC<{ p: V3; forme: Forme; k?: number; allume?: number; eclat?: number; echelle?: number; sansSocle?: boolean; ry?: number; lum?: number }> = ({ p, forme, k = 1, allume = 1, eclat = 0, echelle = 1, sansSocle, ry = 0, lum = 1 }) => {
  const g = useMemo(() => geoTrophee(forme), [forme]);
  if (k <= 0.001) return null;
  const e = echelle * (k < 1 ? 0.4 + 0.6 * k + 0.25 * Math.sin(k * Math.PI) : 1);
  const a = allume;
  const br = (0.28 + 0.92 * a + 0.5 * eclat) * lum;
  const col = new THREE.Color(br * (0.9 + 0.1 * a), br * (0.92 - 0.02 * a), br * (1.05 - 0.2 * a));
  const hs = sansSocle ? 0 : H_SOCLE * echelle;
  return (
    <group position={p} rotation={[0, ry, 0]}>
      {!sansSocle && (
        <mesh geometry={socle()} scale={[echelle, echelle, echelle]}>
          <meshBasicMaterial vertexColors color={new THREE.Color(0.85 * lum, 0.85 * lum, 0.9 * lum)} />
        </mesh>
      )}
      <group position={[0, hs, 0]} scale={[e, e, e]}>
        <mesh geometry={g}>
          <meshBasicMaterial vertexColors color={col} />
        </mesh>
      </group>
      {a > 0.05 && <Lueur p={[0, hs + HAUT[forme] * echelle * 0.85, 0]} s={(3.2 + 3 * eclat) * echelle} c="#FFD27A" o={(0.32 * a + 0.4 * eclat) * Math.min(1, k)} />}
    </group>
  );
};

/** Petit trophée tenu à bout de bras (repère de la main : -y = vers le haut quand le bras est levé). */
export const TropheeMain: React.FC<{ forme?: Forme; echelle?: number }> = ({ forme = "petite", echelle = 0.42 }) => {
  const g = useMemo(() => geoTrophee(forme), [forme]);
  return (
    <group rotation={[Math.PI, 0, 0]} scale={[echelle, echelle, echelle]} position={[0, -0.05, 0]}>
      <mesh geometry={g}>
        <meshBasicMaterial vertexColors color={new THREE.Color(1.25, 1.18, 1.0)} />
      </mesh>
    </group>
  );
};


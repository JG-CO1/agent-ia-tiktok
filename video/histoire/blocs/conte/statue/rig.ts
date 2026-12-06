/**
 * « Règle n°3 » — squelette de la statue (calcul pur, sans React) : un état (genou, buste, tête, bouche, doigts, bras) → toutes les positions utiles.
 * Repère STATUE : origine au centre des pieds, sur le dessus du socle ; +y en haut, +z devant elle (elle regarde la place) ; +x = sa gauche (à droite de l'image
 * quand on la voit de face). Repère BUSTE : origine au bassin, penché de `lean` (rad, > 0 = vers l'avant). Hauteur debout ≈ 8,8 (≈ trois adultes).
 * Bras : épaule → coude → poignet par cinématique inverse à deux segments (pôle = direction où plie le coude) : la main atteint EXACTEMENT sa cible
 * (tête du garçon, dos du garçon, épaule du garçon).
 */
import * as THREE from "three";
import type { V3 } from "../../geo";
import { entre, lisse, mel } from "../../maths";
import { P_STATUE } from "./monde";

export const L1 = 1.75; // bras
export const L2 = 1.6; // avant-bras
export const EPAULE: V3 = [1.12, 2.5, 0.0]; // épaule gauche (x > 0) en repère buste
export const PIVOT_TETE: V3 = [0, 3.0, 0.1];
export const HAUT_BASSIN_DEBOUT = 4.4;
export const HAUT_BASSIN_GENOU = 2.05;
export const DZ_GENOU = 1.0;
export const COUDE_PLI = 0.0;

export type BrasEtat = {
  /** poignet visé, repère buste */
  cible: V3;
  /** direction où plie le coude (repère buste) */
  pole: V3;
  /** 0 = paume vers le haut, π = paume vers le bas (autour de l'avant-bras) */
  roll: number;
  /** direction des doigts (repère buste) si la main n'est pas dans le prolongement de l'avant-bras */
  dir?: V3;
  /** normale de la paume (repère buste), avec `dir` */
  norm?: V3;
  /** repli des doigts : pouce, index, majeur, annulaire, auriculaire (0 ouvert, 1 serré) */
  doigts: [number, number, number, number, number];
};
export type EtatStatue = {
  /** 0 debout → 1 agenouillée */
  genou: number;
  /** inclinaison du buste (rad) */
  lean: number;
  /** tête relative au buste : lacet (vers sa gauche +), tangage (inclinée vers l'avant +), roulis */
  yaw: number;
  pitch: number;
  roll: number;
  /** ouverture de la bouche : 0 (lèvres closes) … 5 (grande ouverte) */
  bouche: number;
  /** lueur dorée dans la poitrine, 0..1 */
  lueur: number;
  /** yeux dorés, 0..1 */
  yeux: number;
  /** micro-tremblements du corps (effort, pierre qui grince) */
  tremble: number;
  G: BrasEtat;
  D: BrasEtat;
};

const v = (a: V3) => new THREE.Vector3(a[0], a[1], a[2]);
const tv = (p: THREE.Vector3): V3 => [p.x, p.y, p.z];

// ------------------------------------------------------------------ Repères
export const hautBassin = (genou: number) => mel(HAUT_BASSIN_DEBOUT, HAUT_BASSIN_GENOU, genou);
export const decalZ = (genou: number) => mel(0, DZ_GENOU, genou);
/** Matrice repère statue → repère buste. */
export function matBuste(genou: number, lean: number): THREE.Matrix4 {
  const m = new THREE.Matrix4().makeTranslation(0, hautBassin(genou), decalZ(genou));
  return m.multiply(new THREE.Matrix4().makeRotationX(lean));
}
/** Épaule (repère statue) pour un buste donné ; cote = +1 gauche (x > 0), -1 droite. */
export function epauleStatue(genou: number, lean: number, cote: 1 | -1): THREE.Vector3 {
  return new THREE.Vector3(EPAULE[0] * cote, EPAULE[1], EPAULE[2]).applyMatrix4(matBuste(genou, lean));
}
export const versStatue = (p: V3): THREE.Vector3 => new THREE.Vector3(p[0] - P_STATUE[0], p[1] - P_STATUE[1], p[2] - P_STATUE[2]);
export const versMonde = (p: THREE.Vector3): V3 => [p.x + P_STATUE[0], p.y + P_STATUE[1], p.z + P_STATUE[2]];

/** Plus petite inclinaison du buste (≥ `min`) pour que l'épaule `cote` atteigne `cible` (monde) avec une marge. */
export function leanPour(genou: number, cible: V3, cote: 1 | -1, min = 0): number {
  const c = versStatue(cible);
  const portee = (L1 + L2) * 0.9;
  for (let l = min; l <= 1.35; l += 0.025) if (epauleStatue(genou, l, cote).distanceTo(c) <= portee) return l;
  return 1.35;
}

// ------------------------------------------------------------------ Cinématique inverse
export type Bras = { epaule: V3; coude: V3; poignet: V3; dir: V3; norm: V3; M: THREE.Matrix4 };
/** Repère de la main : origine au poignet, doigts vers -y local, paume vers +z local, pouce vers +x local (gauche) ou -x (droite). */
export function brasDe(b: BrasEtat, cote: 1 | -1): Bras {
  const S = new THREE.Vector3(EPAULE[0] * cote, EPAULE[1], EPAULE[2]);
  let W = v(b.cible);
  const d = W.clone().sub(S);
  let dist = d.length();
  const max = (L1 + L2) * 0.998;
  const min = Math.abs(L1 - L2) + 0.08;
  if (dist > max) {
    W = S.clone().add(d.multiplyScalar(max / dist));
    dist = max;
  } else if (dist < min) {
    W = S.clone().add(d.normalize().multiplyScalar(min));
    dist = min;
  }
  const u = W.clone().sub(S).normalize();
  const a = (L1 * L1 - L2 * L2 + dist * dist) / (2 * dist);
  const h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  const P = v(b.pole);
  const perp = P.clone().sub(u.clone().multiplyScalar(P.dot(u)));
  if (perp.lengthSq() < 1e-6) perp.set(0, -1, 0);
  perp.normalize();
  const E = S.clone().add(u.clone().multiplyScalar(a)).add(perp.multiplyScalar(h));
  const f = W.clone().sub(E).normalize(); // direction de l'avant-bras
  let dirM = f.clone();
  let n: THREE.Vector3;
  if (b.dir) {
    dirM = v(b.dir).normalize();
    n = v(b.norm ?? [0, 1, 0]);
    n.sub(dirM.clone().multiplyScalar(n.dot(dirM)));
    if (n.lengthSq() < 1e-6) n.set(0, 1, 0).sub(dirM.clone().multiplyScalar(dirM.y));
    n.normalize();
  } else {
    const n0 = new THREE.Vector3(0, 1, 0).sub(f.clone().multiplyScalar(f.y));
    if (n0.lengthSq() < 1e-6) n0.set(0, 0, 1);
    n0.normalize();
    const c = new THREE.Vector3().crossVectors(f, n0);
    n = n0.multiplyScalar(Math.cos(b.roll)).add(c.multiplyScalar(Math.sin(b.roll)));
  }
  const Y = dirM.clone().negate();
  const Z = n;
  const X = new THREE.Vector3().crossVectors(Y, Z);
  const M = new THREE.Matrix4().makeBasis(X, Y, Z).setPosition(W);
  return { epaule: tv(S), coude: tv(E), poignet: tv(W), dir: tv(dirM), norm: tv(n), M };
}

// ------------------------------------------------------------------ Squelette complet
export type RigStatue = {
  etat: EtatStatue;
  M: THREE.Matrix4; // statue → buste
  Mtete: THREE.Matrix4; // statue → tête (origine au pivot du cou)
  G: Bras;
  D: Bras;
  /** points utiles en MONDE */
  pts: {
    pivotTete: V3;
    tete: V3; // centre du crâne
    visage: V3; // devant du visage
    bouche: V3;
    paupiereG: V3;
    paupiereD: V3;
    oreilleG: V3;
    oreilleD: V3;
    poitrine: V3;
    mainG: V3; // centre de la main
    mainD: V3;
    boutIndexG: V3;
    boutIndexD: V3;
    haut: V3; // sommet de la tête
    genouBas: V3;
  };
};

export function rigStatue(e: EtatStatue): RigStatue {
  const M = matBuste(e.genou, e.lean);
  const G = brasDe(e.G, 1);
  const D = brasDe(e.D, -1);
  const R = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(e.pitch, e.yaw, e.roll, "YXZ"));
  const Mtete = M.clone().multiply(new THREE.Matrix4().makeTranslation(...PIVOT_TETE)).multiply(R);
  const mondeTete = (p: V3) => versMonde(new THREE.Vector3(...p).applyMatrix4(Mtete));
  const mondeBuste = (p: V3) => versMonde(new THREE.Vector3(...p).applyMatrix4(M));
  const main = (br: Bras, p: V3): V3 => versMonde(new THREE.Vector3(...p).applyMatrix4(br.M).applyMatrix4(M));
  return {
    etat: e,
    M,
    Mtete,
    G,
    D,
    pts: {
      pivotTete: mondeTete([0, 0, 0]),
      tete: mondeTete([0, 0.64, 0]),
      visage: mondeTete([0, 0.58, 0.56]),
      bouche: mondeTete([0, 0.33, 0.5]),
      paupiereG: mondeTete([0.2, 0.78, 0.49]),
      paupiereD: mondeTete([-0.2, 0.78, 0.49]),
      oreilleG: mondeTete([0.52, 0.62, -0.02]),
      oreilleD: mondeTete([-0.52, 0.62, -0.02]),
      poitrine: mondeBuste([0, 1.55, 0.7]),
      mainG: main(G, [0, -0.45, 0.12]),
      mainD: main(D, [0, -0.45, 0.12]),
      boutIndexG: main(G, [0.1, -1.2, 0.05]),
      boutIndexD: main(D, [-0.1, -1.2, 0.05]),
      haut: mondeTete([0, 1.3, 0]),
      genouBas: versMonde(new THREE.Vector3(0, 0, 0)),
    },
  };
}

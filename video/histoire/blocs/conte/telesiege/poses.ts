/**
 * « La voix du télésiège n°9 » (telesiege) — squelettes en blocs et poses. Fichier PUR (maths seulement).
 * Squelette et poses de base des mondes « projection », « musée », « piscine », « ferry » et « forêt » (≈ 2,9 u, bassin à 0,95), plus
 * ceux du télésiège : assis sur le siège les mains sur la barre, coller un autocollant, secouer la tête, skier (genoux fléchis),
 * parler dans le micro penché sur le pupitre, tendre la main, la canne tenue devant soi.
 * Membre = [x, z, pli] : x < 0 = vers l'avant ; pli = coude (< 0 : vers l'avant) ou genou (> 0 : vers l'arrière).
 */
import {
  G, HANCHE, PI, accable, alea, assis, borne, canne, centreTete, course, debout, fen, k01, leveYeux, lisse, mainCoeur, mainsBouche, marche, mel, mixM, mixP, parTerre, pt, salue, squelette, sursaut,
  tientMainD, tientMainG, tr, type M4, type Mb, type Pose, type Sq, type V3,
} from "../foret/poses";
import { cramponne, micro } from "../ferry/poses";

export {
  G, HANCHE, PI, accable, alea, assis, borne, canne, centreTete, course, cramponne, debout, fen, k01, leveYeux, lisse, mainCoeur, mainsBouche, marche, mel, micro, mixM, mixP, parTerre, pt, salue,
  squelette, sursaut, tientMainD, tientMainG, tr,
};
export type { M4, Mb, Pose, Sq, V3 };

/** Hauteur d'assise utilisée pour les passagers : le personnage est posé à (assise − 0,3). */
export const H_ASSIS = 0.3;
/** Assis sur le siège du télésiège, jambes pendantes ; `barre` 0..1 : les mains sur la barre de sécurité ; `serre` : il la serre fort. */
export function siege(T: number, g = 0, barre = 1, serre = 0): Pose {
  const p = assis(T, H_ASSIS, g);
  // jambes qui pendent un peu plus (pas de sol sous les pieds), léger balancement
  const b = Math.sin(T * 1.3 + g) * 0.05;
  p.jg = [-1.35 + b, 0.04, 1.2 + b];
  p.jd = [-1.35 - b, 0.04, 1.2 - b];
  if (barre > 0.001) {
    const q = cramponne(p, barre);
    q.bg = mixM(q.bg, [-1.32, -0.12, -0.55], serre);
    q.bd = mixM(q.bd, [-1.32, -0.12, -0.55], serre);
    q.torse = mel(q.torse ?? 0, 0.06 + 0.06 * serre, barre);
    return q;
  }
  return p;
}
/** Coller un autocollant (bras droit tendu devant, la paume qui lisse) ; `k` 0..1. */
export function colle(p: Pose, k: number, T: number): Pose {
  if (k <= 0.001) return p;
  return { ...p, bd: mixM(p.bd, [-1.45 + 0.08 * Math.sin(T * 10), -0.1 + 0.1 * Math.sin(T * 7), -0.25], k), bg: mixM(p.bg, [-1.25, 0.15, -0.6], k * 0.8), torse: mel(p.torse ?? 0, 0.1, k) };
}
/** Secouer la tête (non), `k` 0..1. */
export function nonTete(p: Pose, k: number, T: number): Pose {
  if (k <= 0.001) return p;
  const t = p.tete ?? [0, 0, 0];
  return { ...p, tete: [t[0] + 0.32 * k * Math.sin(T * 9), t[1] + 0.06 * k, t[2] ?? 0] };
}
/** Skieur en descente : genoux fléchis, buste penché, bras écartés (bâtons) ; `g` : variation. */
export function skie(T: number, g = 0): Pose {
  const s = Math.sin(T * 2.2 + g) * 0.08;
  return { y: -0.18, torse: 0.28, tete: [0, -0.2, 0], jg: [-0.45 + s, 0.08, 0.75], jd: [-0.45 - s, 0.08, 0.75], bg: [-0.5, 0.35, -0.5], bd: [-0.5, 0.35, -0.5] };
}
/** Penché sur le pupitre, la bouche au micro (mains de part et d'autre) ; `k` 0..1. */
export function auMicro(p: Pose, k: number): Pose {
  if (k <= 0.001) return p;
  return { ...p, torse: mel(p.torse ?? 0, 0.32, k), tete: [p.tete?.[0] ?? 0, mel(p.tete?.[1] ?? 0, -0.12, k), 0], bg: mixM(p.bg, [-1.0, 0.25, -0.85], k), bd: mixM(p.bd, [-1.0, 0.25, -0.85], k) };
}
/** Main tendue devant soi, paume ouverte (bras gauche), qui cherche ; `k` 0..1. */
export function tendMain(p: Pose, k: number, haut = 0): Pose {
  if (k <= 0.001) return p;
  return { ...p, bg: mixM(p.bg, [-1.25 - haut, -0.05, -0.3], k) };
}
/** Faire signe de loin (bras droit levé qui balance). */
export function signe(p: Pose, k: number, T: number): Pose {
  return salue(p, k, T);
}
void HANCHE;
void borne;
void alea;
void tr;
void pt;

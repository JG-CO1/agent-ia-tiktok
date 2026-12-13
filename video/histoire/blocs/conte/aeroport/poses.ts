/**
 * « Dans cet aéroport, ne réponds jamais à une annonce qui prononce ton prénom » (aeroport) — squelette en blocs et poses. Fichier PUR (maths seulement).
 * Squelette, maths et poses de base du monde « projection » (≈ 3 u de haut, bassin à 0,95) ; ce fichier ajoute : marche en tirant une valise,
 * regard levé vers le plafond, figé, accroupi la main tendue, allongé sur des sièges (dort), manger, regarder son téléphone, pousser un chariot,
 * enfant assis par terre genoux serrés (pleure, épaules qui tremblent), mains sur la bouche (la mère), course dans l'escalier.
 * Membre = [x, z, pli] : x < 0 = vers l'avant, x ≈ -π = levé ; z = écart latéral ; pli = coude (< 0 : vers l'avant) ou genou (> 0 : vers l'arrière).
 */
import { G, HANCHE, PI, alea, assis, assisY, borne, centreTete, course, debout, fen, k01, lisse, marche, mel, mixM, mixP, pt, squelette, sursaut, tr, type M4, type Mb, type Pose, type Sq, type V3 } from "../projection/poses";

export { G, HANCHE, PI, alea, assis, assisY, borne, centreTete, course, debout, fen, k01, lisse, marche, mel, mixM, mixP, pt, squelette, sursaut, tr };
export type { M4, Mb, Pose, Sq, V3 };

/** Marche en tirant une valise de la main droite (bras un peu en arrière, fixe). */
export function marcheValise(phase: number, amp = 0.85): Pose {
  const p = marche(phase, amp);
  p.bd = [0.42, 0.12, -0.12];
  return p;
}
/** Debout, la main droite sur la poignée de la valise (posée à côté). */
export function deboutValise(T: number, g = 0): Pose {
  const p = debout(T, g);
  p.bd = [0.05, 0.22, -0.2];
  return p;
}
/** Regard levé vers le plafond (`k` 0..1), le corps immobile. */
export function leve(p: Pose, k: number, lacet = 0): Pose {
  const t = p.tete ?? [0, 0, 0];
  return { ...p, tete: [mel(t[0], lacet, k), mel(t[1], -0.55, k), t[2] ?? 0] };
}
/** Accroupi, bras droit tendu vers l'avant (vers l'enfant). `k` 0 debout → 1 accroupi. */
export function accroupi(T: number, k: number, tend = 1): Pose {
  const a = debout(T, 0.3);
  const b: Pose = { y: -0.5, torse: 0.42, tete: [0, -0.25, 0], jg: [-1.75, 0.08, 2.35], jd: [-1.55, -0.06, 2.1], bg: [-0.3, 0.1, -0.5], bd: [mel(-0.4, -1.25, tend), -0.05, -0.25] };
  return mixP(a, b, lisse(k));
}
/** Allongé (dort) : à utiliser avec rx = −π/2 ; bras croisés sur la poitrine, respiration. */
export function dort(T: number, g = 0): Pose {
  const r = Math.sin(T * 1.1 + g) * 0.02;
  return { torse: r, tete: [0.25, 0.1, 0], jg: [0.02], jd: [-0.04, 0, 0.12], bg: [-0.55, -0.45, -1.6], bd: [-0.5, -0.5, -1.6] };
}
/** Assis qui mange : la main droite monte à la bouche de temps en temps. */
export function mange(T: number, h: number, g = 0): Pose {
  const p = assis(T, h, g);
  const u = 0.5 + 0.5 * Math.sin(T * 1.6 + g * 3);
  const k = lisse((u - 0.35) / 0.4);
  p.bd = mixM([-0.75, 0.0, -1.2], [-1.55, -0.55, -2.2], k);
  p.bg = [-0.7, 0.05, -1.05];
  p.tete = [0, 0.12 - 0.08 * k, 0];
  return p;
}
/** Regarde son téléphone (debout ou assis), tête baissée, pouce qui défile. */
export function telephone(p: Pose, T: number, g = 0): Pose {
  const s = Math.sin(T * 3 + g) * 0.04;
  return { ...p, bd: [-1.05 + s, -0.32, -1.55], bg: [-0.55, 0.12, -1.0], tete: [0.05 * Math.sin(T * 0.4 + g), 0.42, 0] };
}
/** Pousse un chariot : bras tendus vers l'avant, mains sur la barre. */
export function chariot(phase: number): Pose {
  const p = marche(phase, 0.7);
  p.bg = [-1.0, -0.05, -0.35];
  p.bd = [-1.0, -0.05, -0.35];
  p.torse = 0.12;
  return p;
}
/** Enfant assis par terre, genoux serrés contre la poitrine, avion en main ; `pleure` 0..1 : épaules qui tremblent, tête baissée. */
export function recroqueville(T: number, pleure: number): Pose {
  const tr_ = pleure * (0.05 * Math.sin(T * 17) + 0.03 * Math.sin(T * 9.3));
  return { y: -0.82, torse: 0.32 + tr_, roulis: tr_ * 0.4, tete: [0.0, 0.32 * pleure + 0.05, 0], jg: [-2.45, 0.1, 2.75], jd: [-2.45, -0.04, 2.75], bg: [-0.95 + tr_, -0.25, -1.35], bd: [-1.15 - tr_, -0.1, -1.5] };
}
/** Debout, la main gauche tenue par un adulte placé à sa gauche (bras levé vers lui). */
export function tenuMain(p: Pose): Pose {
  return { ...p, bg: [-0.55, 0.55, -0.15] };
}
/** Mains sur la bouche (émotion). */
export function mainsBouche(T: number): Pose {
  const p = debout(T, 1.1);
  const s = Math.sin(T * 11) * 0.03;
  p.bg = [-1.6 + s, -0.5, -2.15];
  p.bd = [-1.6 - s, -0.5, -2.15];
  p.tete = [0, 0.1, 0];
  p.torse = 0.06;
  return p;
}
/** Parle dans le micro (assise), main gauche sur le pied du micro. */
export function annonce(T: number, h: number): Pose {
  const p = assis(T, h, 0.4);
  p.bg = [-1.1, -0.2, -1.1];
  p.bd = [-0.6, 0.05, -0.9];
  p.torse = 0.12;
  return p;
}

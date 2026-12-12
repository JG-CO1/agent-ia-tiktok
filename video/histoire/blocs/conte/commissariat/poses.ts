/**
 * « Le commissariat des tickets » (humour) — poses des personnages. Fichier PUR (maths seulement) : utilisé par l'histoire, les plans (visée des têtes) et le dessin.
 * Le squelette en blocs (≈ 3 u de haut, bassin à 0,95) et les poses de base viennent du monde « bakoutoubo » ; course, rage, abattu, bras croisés et mains
 * du monde « radar » (mêmes conventions). Membre = [x, z, pli] : x < 0 = vers l'avant, x ≈ -π = levé ; z = écart latéral (> 0 : vers l'extérieur) ;
 * pli = coude (< 0 : vers l'avant) ou genou (> 0 : vers l'arrière).
 */
import { G, HANCHE, PI, alea, assis, borne, debout, fen, k01, lisse, marche, mel, mixM, mixP, pt, squelette, sursaut, tr, centreTete, type M4, type Mb, type Pose, type V3 } from "../bakoutoubo/poses";
import { abattu, course, croise, main, rage, repereMain } from "../radar/poses";

export { G, HANCHE, PI, alea, assis, borne, debout, fen, k01, lisse, marche, mel, mixM, mixP, pt, squelette, sursaut, tr, centreTete };
export { abattu, course, croise, main, rage, repereMain };
export type { M4, Mb, Pose, V3 };

/** Hauteur d'assise des chaises en plastique de la salle d'attente. */
export const ASSISE = 0.62;
/** Hauteur d'assise du tabouret haut de l'agente d'accueil (derrière le comptoir). */
export const TABOURET = 0.95;

/** Marche (phase en radians) ; `amp` 0,7 = marche calme, 1 = normale. */
export function pas(phase: number, amp = 1): Pose {
  return marche(phase, amp);
}
/** Marche à reculons (« retour au ticket n° 1 », rembobinage) : la même foulée jouée à l'envers, buste en arrière. */
export function recule(phase: number): Pose {
  const p = marche(-phase, 1.1);
  p.torse = -0.12;
  p.bg = [0.5, 0.35, -0.3];
  p.bd = [0.5, 0.35, -0.3];
  return p;
}
/** Assis, un livre ouvert dans les mains (lecture calme). */
export function lit(T: number, h = ASSISE): Pose {
  const p = assis(T, h, 1);
  p.bg = [-0.95, -0.18, -1.15];
  p.bd = [-0.95, -0.18, -1.15];
  p.tete = [0, 0.32, 0];
  return p;
}
/** Assis, bras posés sur le comptoir (l'agente) ; `ecrit` 0..1 : la main droite gratte un formulaire. */
export function guichet(T: number, ecrit = 1): Pose {
  const p = assis(T, TABOURET, 3);
  p.torse = 0.12;
  p.bg = [-1.05, -0.2, -1.0];
  p.bd = [-1.15 + Math.sin(T * 19) * 0.05 * ecrit, -0.25, -0.95 + Math.sin(T * 13) * 0.07 * ecrit];
  p.tete = [0, 0.38, 0];
  return p;
}
/** Désigne quelque chose du bras droit tendu sur le côté (sans regarder) ; `k` 0..1. */
export function designe(p: Pose, k: number, haut = 0): Pose {
  if (k <= 0.001) return p;
  return { ...p, bd: mixM(p.bd, [-0.75 - haut, 1.25, -0.08], k) };
}
/** Tampon : bras droit levé (`k` monte) puis abattu (`k` > 1 : coup). */
export function tampon(p: Pose, leve: number, coup: number): Pose {
  let bd = mixM(p.bd, [-2.1, -0.1, -0.9], leve);
  bd = mixM(bd, [-1.2, -0.2, -0.55], coup);
  return { ...p, bd };
}
/** Le chiffon en vol : membres écartés qui battent (chute « ragdoll ») ; `k` 0..1 = amplitude. */
export function pantin(T: number, k = 1): Pose {
  const a = Math.sin(T * 23) * 0.35 * k;
  const b = Math.sin(T * 19 + 1.3) * 0.35 * k;
  return {
    y: 0,
    torse: -0.15 * k,
    roulis: 0.12 * Math.sin(T * 17) * k,
    tete: [0.3 * Math.sin(T * 13) * k, 0.35 * k, 0.2 * Math.sin(T * 11) * k],
    jg: [-1.2 * k + a, 0.5 * k, 0.7 * k + b],
    jd: [-0.5 * k - b, 0.45 * k, 0.3 * k + a],
    bg: [-2.2 * k + b, 1.1 * k, -0.4 * k],
    bd: [-2.6 * k - a, 1.25 * k, -0.6 * k],
  };
}
/** Allongé, sonné (bras en croix, jambes qui tressautent un peu). */
export function sonne(T: number): Pose {
  const s = Math.max(0, Math.sin(T * 9)) ** 4 * 0.25;
  return { y: 0, torse: 0, tete: [0.25 * Math.sin(T * 1.7), 0.1, 0.15], jg: [-0.15 - s, 0.2, 0.25], jd: [-0.1, 0.18, 0.1 + s], bg: [-1.3, 1.3, -0.2], bd: [-1.4, 1.25, -0.3] };
}
/** Debout, le doigt levé poliment (main droite). */
export function doigt(T: number, k: number, base: Pose): Pose {
  return { ...base, bd: mixM(base.bd, [-2.2, 0.05, -1.5], k) };
}
/** La main sur le cœur (« ça m'a beaucoup choqué »). */
export function coeur(base: Pose, k: number): Pose {
  return { ...base, bd: mixM(base.bd, [-1.0, -0.55, -2.0], k) };
}
/** Le vieux monsieur : dos voûté, la canne dans la main droite. */
export function voute(T: number): Pose {
  const r = Math.sin(T * 1.2) * 0.015;
  return { y: -0.04, torse: 0.26, tete: [0, -0.28, 0], jg: [-0.08, 0.06, 0.12], jd: [0.05, 0.06, 0.1], bg: [-0.35 + r, 0.12, -0.55], bd: [-0.55 - r, 0.1, -0.6] };
}
/** Le dormeur : affalé, tête en arrière, bras ballants. */
export function dort(T: number, h = ASSISE): Pose {
  const p = assis(T, h, 4);
  const souffle = Math.sin(T * 1.4) * 0.03;
  p.torse = -0.22;
  p.tete = [0.15, -0.55 + souffle, 0.2];
  p.bg = [0.05, 0.25, -0.1];
  p.bd = [0.05, 0.25, -0.1];
  p.jg = [-1.35, 0.25, 1.2];
  p.jd = [-1.35, 0.2, 1.1];
  return p;
}
/** La dame au chat : assise, la main droite qui caresse (`T`). */
export function caresse(T: number, h = ASSISE): Pose {
  const p = assis(T, h, 5);
  p.bg = [-0.75, -0.15, -1.1];
  p.bd = [-0.75 + Math.sin(T * 3.2) * 0.12, -0.2, -1.2];
  p.tete = [0, 0.28, 0];
  return p;
}

/**
 * Pose « du bassin » : position des pieds `p` pour que le BASSIN soit en `Pc` quand le corps est basculé de `rx` (autour de l'axe des épaules)
 * et tourné de `ry` (ordre YXZ du squelette). Sert au vol plané de la chute.
 */
export function piedsPourBassin(Pc: V3, ry: number, rx: number, y = 0): V3 {
  const h = HANCHE + y;
  return [Pc[0] - h * Math.sin(rx) * Math.sin(ry), Pc[1] - h * Math.cos(rx), Pc[2] - h * Math.sin(rx) * Math.cos(ry)];
}
export const enTete = centreTete;
void fen;
void alea;
void borne;
void lisse;
void k01;
void mel;
void sursaut;
void tr;
void pt;
void PI;
void G;

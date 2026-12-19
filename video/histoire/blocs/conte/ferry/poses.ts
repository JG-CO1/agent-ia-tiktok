/**
 * « Dans ce ferry de nuit, le chien noir » (ferry) — squelettes en blocs et poses. Fichier PUR (maths seulement).
 * Humains : squelette et poses du monde « projection » (≈ 2,9 u, bassin à 0,95) et gestes des mondes « musée » et « piscine », plus ceux
 * du ferry : se cramponner à la rambarde, reculer, glisser sur le pont mouillé, s'asseoir par terre, serrer le chien, la manette et le
 * micro du capitaine, le talkie-walkie de la matelote, la petite fille qui tombe, la tête hors de l'eau.
 * Le CHIEN (Pilote) a son propre squelette de quadrupède en blocs : corps (pivot aux hanches), cou, tête, mâchoire (aboiement),
 * oreilles tombantes, queue en deux segments (qui remue), quatre pattes à deux segments ; poses : debout, marche, course, assis, couché,
 * bond, nage, aboiement, tête posée.
 * Membre (humain) = [x, z, pli] : x < 0 = vers l'avant ; pli = coude (< 0 : vers l'avant) ou genou (> 0 : vers l'arrière).
 */
import { G, HANCHE, PI, accroupi, alea, assis, borne, centreTete, course, croise, debout, fen, k01, leveYeux, lisse, mainsBouche, marche, mel, mixM, mixP, montre, pt, salue, squelette, sursaut, tr, type M4, type Mb, type Pose, type Sq, type V3 } from "../piscine/poses";

export { G, HANCHE, PI, accroupi, alea, assis, borne, centreTete, course, croise, debout, fen, k01, leveYeux, lisse, mainsBouche, marche, mel, mixM, mixP, montre, pt, salue, squelette, sursaut, tr };
export type { M4, Mb, Pose, Sq, V3 };

// ================================================================== Humains
/** Les deux mains sur la rambarde (devant soi, à hauteur de poitrine) ; `k` 0..1. */
export function cramponne(p: Pose, k = 1): Pose {
  if (k <= 0.001) return p;
  return { ...p, bg: mixM(p.bg, [-1.2, -0.18, -0.45], k), bd: mixM(p.bd, [-1.2, -0.18, -0.45], k), torse: mel(p.torse ?? 0, 0.1, k) };
}
/** Penchée au-dessus de l'eau (elle regarde en bas, mains sur la rambarde). */
export function penchee(p: Pose, k = 1): Pose {
  if (k <= 0.001) return p;
  const q = cramponne(p, k);
  return { ...q, torse: mel(q.torse ?? 0, 0.32, k), tete: [q.tete?.[0] ?? 0, mel(q.tete?.[1] ?? 0, 0.55, k), 0] };
}
/** Bras tendu pour arrêter quelqu'un (paume ouverte, bras gauche). */
export function arrete(p: Pose, k: number): Pose {
  if (k <= 0.001) return p;
  return { ...p, bg: mixM(p.bg, [-1.45, 0.05, -0.1], k), torse: mel(p.torse ?? 0, 0.12, k) };
}
/** Main tendue vers le bas, devant (vers la tête du chien), bras droit. */
export function tendBas(p: Pose, k: number, haut = 0): Pose {
  if (k <= 0.001) return p;
  return { ...p, bd: mixM(p.bd, [-0.95 - haut, -0.08, -0.15], k), torse: mel(p.torse ?? 0, 0.2, k) };
}
/** Talkie-walkie à la bouche (main droite). */
export function talkie(p: Pose, k: number): Pose {
  if (k <= 0.001) return p;
  return { ...p, bd: mixM(p.bd, [-1.5, -0.5, -2.1], k) };
}
/** Le capitaine : main droite sur la manette (devant, en bas). */
export function manette(p: Pose, k: number, tire = 0): Pose {
  if (k <= 0.001) return p;
  return { ...p, bd: mixM(p.bd, [-0.95 + 0.35 * tire, -0.12, -0.55 - 0.2 * tire], k) };
}
/** Le capitaine : micro tenu devant la bouche (main gauche). */
export function micro(p: Pose, k: number): Pose {
  if (k <= 0.001) return p;
  return { ...p, bg: mixM(p.bg, [-1.45, 0.45, -2.05], k) };
}
/** Assise par terre (sur le pont), genoux relevés, mains sur les genoux ; `h` = hauteur du bassin au-dessus du sol. */
export function parTerre(T: number, h = 0.32, g = 0): Pose {
  const r = Math.sin(T * 1.2 + g) * 0.015;
  return { y: h - HANCHE, torse: 0.12, tete: [0, 0.05, 0], jg: [-2.05, 0.16, 2.25], jd: [-2.0, 0.1, 2.2], bg: [-0.9 + r, 0.15, -0.6], bd: [-0.9 - r, 0.15, -0.6] };
}
/** Assise par terre, jambes allongées (elle a glissé), buste en arrière, mains au sol derrière. */
export function etalee(T: number, k = 1): Pose {
  const r = Math.sin(T * 9) * 0.02 * k;
  return { y: 0.28 - HANCHE, torse: -0.35 * k, tete: [0, 0.3 * k, 0], jg: [-1.45, 0.16, 0.25], jd: [-1.3, 0.12, 0.45], bg: [0.6 + r, 0.4, -0.2], bd: [0.55 - r, 0.4, -0.2] };
}
/** Bras autour du chien (à sa droite) : bras droit en travers, main gauche sur sa tête. */
export function serreChien(p: Pose, k: number): Pose {
  if (k <= 0.001) return p;
  return { ...p, bd: mixM(p.bd, [-1.05, 0.55, -1.15], k), bg: mixM(p.bg, [-1.1, -0.15, -0.95], k) };
}
/** Bras autour du chien assis à côté d'elle (à sa gauche) : bras gauche passé autour de lui. */
export function brasAutour(p: Pose, k: number): Pose {
  if (k <= 0.001) return p;
  return { ...p, bg: mixM(p.bg, [-0.55, 0.95, -0.9], k) };
}
/** Petite fille qui tombe : bras en l'air, jambes écartées (à poser avec une bascule `rx`). */
export function tombe(T: number): Pose {
  const r = Math.sin(T * 14) * 0.15;
  return { y: 0, torse: -0.1, tete: [0, -0.25, 0], jg: [0.3 + r, 0.2, 0.3], jd: [-0.4 - r, 0.2, 0.5], bg: [-2.7 + r, 0.6, -0.2], bd: [-2.4 - r, -0.6, -0.3] };
}
/** Dans l'eau, la tête dehors : bras qui battent la surface. */
export function dansEau(T: number, g = 0, panique = 0): Pose {
  const s = Math.sin(T * (3 + 4 * panique) + g);
  return { y: 0.04 * s, torse: 0.05, tete: [0, -0.1, 0], bg: [-0.9 + 0.35 * s * (0.5 + panique), 0.95, -0.6], bd: [-0.9 - 0.35 * s * (0.5 + panique), 0.95, -0.6], jg: [-0.4 + 0.35 * s, 0.08, 0.7], jd: [-0.4 - 0.35 * s, 0.08, 0.7] };
}

// ================================================================== Le chien
/** Patte : [x, z, pli] (x < 0 : vers l'avant ; pli > 0 : le bas de la patte part vers l'arrière). */
export type PoseChien = {
  /** abaisse le corps (aux hanches) */
  y: number;
  /** bascule du corps : > 0 = avant relevé (assis) */
  tangage: number;
  roulis?: number;
  /** inclinaison du cou vers l'avant (0,45 = port normal) */
  cou: number;
  /** tête : [lacet, tangage] (tangage > 0 : regarde vers le bas), dans le repère du corps à plat */
  tete: [number, number];
  /** ouverture de la gueule 0..1 */
  gueule: number;
  /** pattes avant gauche, avant droite, arrière gauche, arrière droite */
  ag: Mb;
  ad: Mb;
  pg: Mb;
  pd: Mb;
  /** queue : [levée, battement] */
  queue: [number, number];
  /** oreilles : 0 tombantes, 1 dressées (attention) */
  oreilles: number;
  /** pattes avant à plat sur le sol devant (couché) : le pli est inversé */
};
export type SqChien = { racine: M4; corps: M4; cou: M4; tete: M4; machoire: M4; queue: M4; queue2: M4; oreilleG: M4; oreilleD: M4; pattes: Array<[M4, M4]> };
/** Hauteur des épaules / hanches du chien debout (pivot des pattes). */
export const H_CHIEN = 0.98;
export const L_CHIEN = 1.24;
export function squeletteChien(p: V3, ry: number, q: PoseChien, ech = 1, rx = 0): SqChien {
  const racine = tr(null, p, [rx, ry, 0], ech, "YXZ");
  // le corps pivote autour des hanches (arrière) : assis = avant relevé
  const corps = tr(racine, [0, H_CHIEN + q.y, -L_CHIEN / 2], [-q.tangage, 0, q.roulis ?? 0]);
  const patte = (att: V3, m: Mb, cote: 1 | -1): [M4, M4] => {
    const a = tr(corps, att, [m[0] + q.tangage, 0, cote * (m[1] ?? 0)]);
    return [a, tr(a, [0, -0.47, 0], [m[2] ?? 0, 0, 0])];
  };
  const pattes: Array<[M4, M4]> = [patte([0.25, 0, L_CHIEN], q.ag, 1), patte([-0.25, 0, L_CHIEN], q.ad, -1), patte([0.25, 0, 0], q.pg, 1), patte([-0.25, 0, 0], q.pd, -1)];
  const cou = tr(corps, [0, 0.2, L_CHIEN + 0.08], [q.cou, 0, 0]);
  const tete = tr(cou, [0, 0.5, 0.06], [q.tete[1] + q.tangage - q.cou, q.tete[0], 0], 1, "YXZ");
  const machoire = tr(tete, [0, -0.16, 0.24], [0.55 * q.gueule, 0, 0]);
  const queue = tr(corps, [0, 0.22, -0.1], [q.queue[0], q.queue[1], 0], 1, "YXZ");
  const queue2 = tr(queue, [0, 0, -0.5], [-0.45, q.queue[1] * 0.6, 0], 1, "YXZ");
  const lev = 0.22 + 0.55 * q.oreilles;
  const oreilleG = tr(tete, [0.24, 0.2, -0.04], [0.15 * q.oreilles, 0, -lev + 0.5]);
  const oreilleD = tr(tete, [-0.24, 0.2, -0.04], [0.15 * q.oreilles, 0, lev - 0.5]);
  return { racine, corps, cou, tete, machoire, queue, queue2, oreilleG, oreilleD, pattes };
}
/** Centre de la tête du chien (monde). */
export const teteChien = (p: V3, ry: number, q: PoseChien, ech = 1, rx = 0): V3 => pt(squeletteChien(p, ry, q, ech, rx).tete, [0, 0.02, 0.2]);
/** Le cou du chien (où pend la médaille), monde. */
export const medailleChien = (p: V3, ry: number, q: PoseChien, ech = 1, rx = 0): V3 => pt(squeletteChien(p, ry, q, ech, rx).cou, [0, 0.05, 0.3]);

const base = (): PoseChien => ({ y: 0, tangage: 0, cou: 0.45, tete: [0, 0], gueule: 0, ag: [0], ad: [0], pg: [0], pd: [0], queue: [0.25, 0], oreilles: 0 });
/** Debout, immobile ; respiration, petits mouvements de queue. */
export function chienDebout(T: number, g = 0): PoseChien {
  const q = base();
  q.y = Math.sin(T * 2.1 + g) * 0.01;
  q.queue = [0.2, Math.sin(T * 0.8 + g) * 0.12];
  return q;
}
/** Marche (amp 1) / course (amp 1,8) : paires diagonales. */
export function chienMarche(ph: number, amp = 1): PoseChien {
  const q = base();
  const s = Math.sin(ph);
  const c = Math.cos(ph);
  const a = 0.42 * amp;
  const pli = (u: number) => Math.max(0, u) * 0.9 * amp;
  q.ag = [-s * a, 0, pli(c)];
  q.pd = [-s * a, 0, pli(c) * 0.8];
  q.ad = [s * a, 0, pli(-c)];
  q.pg = [s * a, 0, pli(-c) * 0.8];
  q.y = -0.03 * amp + Math.abs(c) * 0.04 * amp;
  q.tangage = amp > 1.4 ? 0.06 * Math.sin(ph * 2) : 0;
  q.cou = amp > 1.4 ? 0.75 : 0.5;
  q.tete = [0, amp > 1.4 ? -0.1 : 0.05];
  q.queue = [amp > 1.4 ? 0.1 : 0.22, Math.sin(ph) * 0.15];
  return q;
}
/** Assis (arrière-train au sol, pattes avant droites). */
export function chienAssis(T: number, g = 0): PoseChien {
  const q = base();
  q.y = -0.48;
  q.tangage = 0.62;
  q.cou = 0.18;
  q.tete = [0, 0.02];
  q.ag = [-0.06, 0.02, 0];
  q.ad = [-0.06, 0.02, 0];
  q.pg = [-1.55, 0.12, 2.6];
  q.pd = [-1.55, 0.12, 2.6];
  q.queue = [-0.2, Math.sin(T * 0.7 + g) * 0.05];
  q.y += Math.sin(T * 2.0 + g) * 0.006;
  return q;
}
/** Couché (ventre au sol, pattes avant allongées devant). */
export function chienCouche(T: number, g = 0): PoseChien {
  const q = base();
  q.y = -0.68;
  q.tangage = 0.02;
  q.cou = 0.35;
  q.tete = [0, 0.1];
  q.ag = [-1.45, 0.05, 0.1];
  q.ad = [-1.45, 0.05, 0.1];
  q.pg = [-1.4, 0.22, 2.7];
  q.pd = [-1.4, 0.22, 2.7];
  q.queue = [-0.4, Math.sin(T * 0.6 + g) * 0.06];
  q.y += Math.sin(T * 1.6 + g) * 0.008;
  return q;
}
/** Bond (en l'air) : pattes avant tendues devant, arrière tendues derrière. */
export function chienBond(k: number): PoseChien {
  const q = base();
  q.tangage = mel(0.25, -0.2, k);
  q.cou = 0.55;
  q.tete = [0, 0.15];
  q.ag = [-1.25, 0.05, 0.1];
  q.ad = [-1.15, 0.05, 0.2];
  q.pg = [0.95, 0.05, 0.3];
  q.pd = [0.85, 0.05, 0.3];
  q.queue = [0.05, 0];
  q.gueule = 0.6;
  q.oreilles = 0.7;
  return q;
}
/** Tient la manche (tire en arrière, arrière-train bas, gueule refermée sur le tissu). */
export function chienTire(T: number): PoseChien {
  const q = base();
  const r = Math.sin(T * 7) * 0.05;
  q.y = -0.22;
  q.tangage = -0.04;
  q.cou = 0.85 + r;
  q.tete = [0, 0.38];
  q.ag = [-0.45, 0.12, 0.2];
  q.ad = [-0.55, 0.12, 0.25];
  q.pg = [0.45, 0.1, 0.6];
  q.pd = [0.35, 0.1, 0.6];
  q.gueule = 0.32;
  q.queue = [0.0, 0];
  q.oreilles = 0.4;
  return q;
}
/** Nage (dans l'eau, la tête dehors) : pattes qui pédalent. */
export function chienNage(T: number): PoseChien {
  const q = base();
  const s = Math.sin(T * 6);
  q.tangage = 0.35;
  q.cou = 0.15;
  q.tete = [0, -0.25];
  q.ag = [-0.9 + 0.5 * s, 0, 0.6];
  q.ad = [-0.9 - 0.5 * s, 0, 0.6];
  q.pg = [0.3 - 0.4 * s, 0, 0.4];
  q.pd = [0.3 + 0.4 * s, 0, 0.4];
  q.queue = [-0.1, 0.2 * s];
  return q;
}
/** Aboie une fois (corps tendu, gueule grande ouverte au pic `k`). */
export function aboie(q: PoseChien, k: number): PoseChien {
  if (k <= 0.001) return q;
  return { ...q, gueule: Math.max(q.gueule, k), tete: [q.tete[0], q.tete[1] - 0.35 * k], cou: q.cou - 0.15 * k, oreilles: Math.max(q.oreilles, 0.8 * k), queue: [Math.max(q.queue[0], 0.6 * k), q.queue[1]] };
}
/** Remue la queue (joie) : `k` 0..1. */
export function remue(q: PoseChien, T: number, k: number): PoseChien {
  if (k <= 0.001) return q;
  return { ...q, queue: [mel(q.queue[0], 0.75, k), mel(q.queue[1], Math.sin(T * 15) * 0.75, k)] };
}
/** Tourne / penche la tête (lacet, tangage) : mélange `k`. */
export function regard(q: PoseChien, lacet: number, tangage: number, k = 1): PoseChien {
  if (k <= 0.001) return q;
  return { ...q, tete: [mel(q.tete[0], lacet, k), mel(q.tete[1], tangage, k)] };
}
export function mixChien(a: PoseChien, b: PoseChien, k: number): PoseChien {
  if (k <= 0.001) return a;
  if (k >= 0.999) return b;
  return {
    y: mel(a.y, b.y, k),
    tangage: mel(a.tangage, b.tangage, k),
    roulis: mel(a.roulis ?? 0, b.roulis ?? 0, k),
    cou: mel(a.cou, b.cou, k),
    tete: [mel(a.tete[0], b.tete[0], k), mel(a.tete[1], b.tete[1], k)],
    gueule: mel(a.gueule, b.gueule, k),
    ag: mixM(a.ag, b.ag, k),
    ad: mixM(a.ad, b.ad, k),
    pg: mixM(a.pg, b.pg, k),
    pd: mixM(a.pd, b.pd, k),
    queue: [mel(a.queue[0], b.queue[0], k), mel(a.queue[1], b.queue[1], k)],
    oreilles: mel(a.oreilles, b.oreilles, k),
  };
}
void PI;
void alea;
void borne;
void lisse;

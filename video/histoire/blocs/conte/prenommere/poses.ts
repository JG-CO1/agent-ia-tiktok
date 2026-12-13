/**
 * « Règle n°10 » (prenommere) — squelette en blocs et poses : ceux du monde « fleurs » (mêmes proportions que l'avatar du dépôt, ≈ 2,8 u),
 * plus les gestes propres à cette histoire. Fichier PUR (maths seulement).
 * Membre = [x, z, pli] : x < 0 = vers l'avant, x ≈ -π = levé ; z = écart latéral ; pli = coude (< 0 : vers l'avant) ou genou (> 0 : vers l'arrière).
 */
import { G, HANCHE, PI, alea, assis, assisY, borne, centreTete, debout, fen, k01, lisse, marche, mel, mixM, mixP, pt, squelette, sursaut, tr, type M4, type Mb, type Pose, type V3 } from "../fleurs/poses";

export { G, HANCHE, PI, alea, assis, assisY, borne, centreTete, debout, fen, k01, lisse, marche, mel, mixM, mixP, pt, squelette, sursaut, tr };
export type { M4, Mb, Pose, V3 };

/** Gestes propres à l'histoire (bras droit = `bd`, gauche = `bg`). */
export const H = {
  /** main posée sur le cœur ; `k` 0..1 = tapotement (la main s'écarte puis revient) */
  coeur: (k = 0): Mb => [-0.95 - 0.18 * k, -0.62, -1.75 + 0.35 * k],
  /** main sur la joue de quelqu'un en face (bras tendu, un peu levé) */
  joue: (r = 0): Mb => [-1.75 + r, -0.12, -0.55],
  /** tire un tiroir (bras vers l'avant et vers le bas) ; `k` 0..1 */
  tiroir: (k: number): Mb => [-0.95 + 0.25 * k, 0.05, -0.55 - 0.5 * k],
  /** mains jointes qui tremblent devant la poitrine (cherche qui elle est) */
  tremble: (T: number, g = 0): Mb => [-0.85 + 0.06 * Math.sin(T * 31 + g), -0.42, -1.45 + 0.05 * Math.sin(T * 27 + g)],
  /** porte un bébé dans les bras (berceau) */
  berce: (r = 0): Mb => [-0.95 + r, -0.5, -1.35],
  /** pose un couffin au sol (bras vers le bas, devant) */
  pose: (r = 0): Mb => [-0.55 + r, -0.1, -0.2],
  /** murmure : main en coupe à côté de la bouche */
  murmure: (): Mb => [-1.85, -0.4, -2.05],
  /** doigt sur la bouche (chut) */
  chut: (): Mb => [-1.7, -0.5, -2.25],
  /** louche brandie */
  louche: (r = 0): Mb => [-2.3 + r, 0.12, -0.5],
  /** tend la main vers quelqu'un (paume ouverte) */
  tend: (r = 0): Mb => [-1.3 + r, -0.08, -0.25],
  /** tient la main de quelqu'un à côté (bras vers le bas, un peu en dehors) */
  main: (): Mb => [-0.25, 0.32, -0.15],
};

/** Dos voûté (perdue) : tête basse, épaules en avant ; `k` 0 droit → 1 voûté. */
export function voute(p: Pose, k: number): Pose {
  return { ...p, torse: (p.torse ?? 0) + 0.38 * k, tete: [p.tete?.[0] ?? 0, (p.tete?.[1] ?? 0) + 0.35 * k, p.tete?.[2] ?? 0], y: (p.y ?? 0) - 0.06 * k };
}
/** Course (marche ample). */
export const course = (phase: number) => marche(phase, 1.6);
/** Assis sur une marche (assise à `h`), mains sur les genoux. */
export function surMarche(T: number, h: number, g = 0): Pose {
  const p = assis(T, h, g);
  return { ...p, jg: [-1.25, 0.05, 1.55], jd: [-1.25, 0.05, 1.55] };
}
/** Lacet pour regarder de `a` vers `b`. */
export const vers = (a: V3, b: V3) => Math.atan2(b[0] - a[0], b[2] - a[2]);
/** Fondu d'angle (le plus court chemin). */
export const melA = (x: number, y: number, k: number) => x + Math.atan2(Math.sin(y - x), Math.cos(y - x)) * k;
export const bras = (p: Pose, bd?: Mb, bg?: Mb): Pose => ({ ...p, bd: bd ?? p.bd, bg: bg ?? p.bg });
export const tete = (p: Pose, lacet: number, tangage: number, roulis = 0): Pose => ({ ...p, tete: [lacet, tangage, roulis] });

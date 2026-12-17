/**
 * « Règle n°12 » (ombres) — squelette en blocs et poses : ceux du monde « fleurs » (≈ 2,8 u), plus les gestes propres à l'histoire : tenir la
 * laisse, être tiré en arrière, s'accrocher à un lampadaire, glisser assis sur les pavés, courir, s'agenouiller, nouer une laisse.
 * Fichier PUR (maths seulement). Membre = [x, z, pli] : x < 0 = vers l'avant ; pli = coude (< 0 vers l'avant) ou genou (> 0 vers l'arrière).
 */
import { G, HANCHE, PI, alea, assis, borne, centreTete, debout, fen, k01, lisse, marche, mel, mixM, mixP, pt, squelette, sursaut, tr, type M4, type Mb, type Pose, type V3 } from "../fleurs/poses";

export { G, HANCHE, PI, alea, assis, borne, centreTete, debout, fen, k01, lisse, marche, mel, mixM, mixP, pt, squelette, sursaut, tr };
export type { M4, Mb, Pose, V3 };

export const H = {
  /** tient la laisse, main devant, un peu basse */
  laisse: (r = 0): Mb => [-0.55 + r, 0.08, -0.55],
  /** tire sur la laisse (bras tendu vers l'avant, à hauteur de taille) */
  tendu: (r = 0): Mb => [-1.25 + r, 0.04, -0.15],
  /** deux mains sur la laisse, devant le ventre */
  deuxMains: (r = 0): Mb => [-0.75 + r, -0.32, -0.95],
  /** enlace un poteau / quelqu'un */
  enlace: (r = 0): Mb => [-1.35 + r, -0.42, -1.05],
  /** bras levés (dans l'axe du corps) */
  leve: (r = 0): Mb => [-2.95 + r, 0.1, -0.1],
  /** main tendue vers quelqu'un / vers l'ombre qui part */
  tend: (r = 0): Mb => [-1.45 + r, 0.05, -0.2],
  /** noue (mains rapprochées, coudes pliés, devant) */
  noue: (T: number, g = 0): Mb => [-0.95 + 0.08 * Math.sin(T * 9 + g), -0.35, -1.15 + 0.12 * Math.sin(T * 11 + g)],
  /** main sur la joue de quelqu'un, devant soi en hauteur */
  joue: (): Mb => [-1.6, -0.2, -0.9],
  /** porte un bébé dans ses bras */
  berce: (T: number, g = 0): Mb => [-0.95 + 0.04 * Math.sin(T * 2 + g), -0.42, -1.4],
  /** pose quelque chose au sol (bras tendus vers le bas, devant) */
  pose: (): Mb => [-1.0, -0.12, -0.2],
};

/** Course (`amp` 1.6) : marche ample, torse penché. */
export function court(phase: number, amp = 1.6): Pose {
  return { ...marche(phase, amp), torse: 0.18 };
}
/** Tiré en arrière par son ombre : talons plantés, corps penché en arrière (le `rx` négatif est appliqué au personnage), bras tendus. */
export function tire(T: number, g = 0, k = 1): Pose {
  const s = Math.sin(T * 7 + g);
  return { y: -0.05 * k, torse: -0.12 * k, tete: [0.1 * s * k, -0.1 * k, 0], jg: [-0.35 * k, 0.05, 0.25 * k], jd: [0.15 * k, 0.05, 0.1 * k], bg: H.tendu(0.08 * s), bd: H.tendu(-0.08 * s) };
}
/** Accroché à un lampadaire, à l'horizontale (le personnage est basculé de π/2 vers l'avant) : bras dans l'axe, jambes qui battent. */
export function accroche(T: number, g = 0): Pose {
  const s = Math.sin(T * 8 + g);
  return { torse: 0, tete: [0.15 * Math.sin(T * 3 + g), 0.35, 0], bg: [-2.9, 0.22, -0.25], bd: [-2.9, -0.02, -0.25], jg: [0.25 * s, 0.12, 0.3 + 0.25 * s], jd: [-0.25 * s, 0.12, 0.3 - 0.25 * s] };
}
/** Glisse assis sur les pavés, tiré par son ombre : jambes tendues devant, bras tendus vers la laisse. */
export function glisse(T: number, g = 0): Pose {
  const s = Math.sin(T * 6 + g);
  return { y: -HANCHE + 0.22, torse: -0.35, tete: [0.2 * s, 0.1, 0.05 * s], jg: [-1.45 + 0.08 * s, 0.1, 0.1], jd: [-1.4 - 0.08 * s, 0.1, 0.15], bg: [-1.35 + 0.12 * s, 0.25, -0.2], bd: [-1.35 - 0.12 * s, 0.25, -0.2] };
}
/** À genoux (un genou à terre), buste droit. */
export function genou(T: number, g = 0): Pose {
  const r = Math.sin(T * 1.6 + g) * 0.02;
  return { y: -0.62, torse: 0.05, tete: [0, 0.05, 0], jg: [-1.5, 0.06, 1.55], jd: [-0.1, 0.06, 2.0], bg: [r, 0.08, -0.15], bd: [-r, 0.08, -0.15] };
}
/** Lacet pour regarder de `a` vers `b`. */
export const vers = (a: V3, b: V3) => Math.atan2(b[0] - a[0], b[2] - a[2]);
/** Fondu d'angle (le plus court chemin). */
export const melA = (x: number, y: number, k: number) => x + Math.atan2(Math.sin(y - x), Math.cos(y - x)) * k;
export const bras = (p: Pose, bd?: Mb, bg?: Mb): Pose => ({ ...p, bd: bd ?? p.bd, bg: bg ?? p.bg });
export const tete = (p: Pose, lacet: number, tangage: number, roulis = 0): Pose => ({ ...p, tete: [lacet, tangage, roulis] });

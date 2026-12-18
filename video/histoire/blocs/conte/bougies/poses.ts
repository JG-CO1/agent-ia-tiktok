/**
 * « Règle n°13 » (bougies) — squelette en blocs et poses : ceux du monde « fleurs » (≈ 2,9 u) et les gestes de « ombres » (à genoux,
 * course, tendre la main), plus ceux de l'histoire : allumer une bougie (longue allumette), frapper à une porte, souffler une flamme,
 * porter un bébé, tenir l'éteignoir sur l'épaule ou le baisser sur une flamme, tenir le registre, chuchoter, frissonner.
 * Fichier PUR (maths seulement). Membre = [x, z, pli] : x < 0 = vers l'avant ; pli = coude (< 0 vers l'avant) ou genou (> 0 vers l'arrière).
 */
import { G, HANCHE, PI, alea, assis, borne, bras, centreTete, court, debout, fen, genou, k01, lisse, marche, mel, melA, mixM, mixP, pt, squelette, sursaut, tete, tr, vers, type M4, type Mb, type Pose, type V3 } from "../ombres/poses";

export { G, HANCHE, PI, alea, assis, borne, bras, centreTete, court, debout, fen, genou, k01, lisse, marche, mel, melA, mixM, mixP, pt, squelette, sursaut, tete, tr, vers };
export type { M4, Mb, Pose, V3 };

export const H = {
  /** tient la longue allumette, bras tendu vers le bas et l'avant (vers les bougies de la marche) */
  allume: (r = 0): Mb => [-0.95 + r, 0.05, -0.35],
  /** main près du corps, l'allumette levée (entre deux bougies) */
  allumeHaut: (r = 0): Mb => [-0.6 + r, 0.08, -0.9],
  /** frappe à la porte (poing) */
  frappe: (k: number): Mb => [-1.5 - 0.22 * k, 0.04, -1.2 + 0.34 * k],
  /** porte un bébé dans ses bras (bras gauche replié devant la poitrine) */
  berce: (T: number, g = 0): Mb => [-0.95 + 0.04 * Math.sin(T * 2 + g), -0.42, -1.4],
  /** tient l'éteignoir à deux mains, perche baissée devant soi */
  perche: (r = 0): Mb => [-1.05 + r, -0.12, -0.55],
  /** tient l'éteignoir sur l'épaule */
  epaule: (): Mb => [-0.35, 0.18, -2.0],
  /** tient le registre ouvert devant la poitrine */
  registre: (): Mb => [-0.75, -0.25, -1.25],
  /** écrit dans le registre (main droite qui va et vient) */
  ecrit: (T: number): Mb => [-0.85 + 0.05 * Math.sin(T * 9), -0.35 + 0.06 * Math.sin(T * 7), -1.3],
  /** montre du doigt, bras tendu */
  pointe: (r = 0): Mb => [-1.45 + r, -0.05, -0.1],
  /** main devant la bouche (chuchoter) */
  bouche: (): Mb => [-1.55, -0.45, -2.15],
  /** main ouverte tendue devant soi, paume vers le haut (la main vide) */
  paume: (r = 0): Mb => [-1.15 + r, -0.06, -0.55],
  /** mains jointes sur la poitrine */
  poitrine: (): Mb => [-0.55, -0.55, -1.9],
  /** tient la main de quelqu'un, bras tendu vers lui */
  tend: (r = 0): Mb => [-1.2 + r, -0.12, -0.25],
  /** bras le long du corps, main tenue (marche main dans la main) */
  main: (): Mb => [-0.25, 0.32, -0.15],
};
/** Accroupi (deux genoux pliés), buste penché vers les bougies. */
export function accroupi(T: number, g = 0, penche = 0.35): Pose {
  const r = Math.sin(T * 1.6 + g) * 0.02;
  return { y: -0.7, torse: penche, tete: [0, 0.25, 0], jg: [-1.85, 0.1, 2.2], jd: [-1.75, -0.02, 2.25], bg: [r, 0.08, -0.15], bd: [-r, 0.08, -0.15] };
}
/** Frisson (froid) : épaules rentrées, bras croisés, petits tremblements. */
export function frisson(T: number, k = 1): Pose {
  const s = Math.sin(T * 38) * 0.03 * k;
  return { torse: 0.1 * k, roulis: s, tete: [s * 2, 0.15 * k, 0], jg: [0, 0.02, 0], jd: [0, 0.02, 0], bg: mixM([0, 0.06, -0.05], [-0.95, -0.6, -1.7], k), bd: mixM([0, 0.06, -0.05], [-0.95, -0.6, -1.7], k) };
}
/** Tremblement des mains (la mère qui rallume la bougie). */
export const tremble = (T: number, k = 1, g = 0): number => k * (0.05 * Math.sin(T * 31 + g) + 0.03 * Math.sin(T * 47 + g * 2));

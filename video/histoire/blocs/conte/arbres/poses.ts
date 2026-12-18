/**
 * « Règle n°14 » (arbres) — squelette en blocs et poses : ceux du monde « fleurs » (≈ 2,9 u) et les gestes de « ombres » et « bougies »
 * (à genoux, course, accroupi, frisson), plus ceux de l'histoire : tousser dans son poing, tracer une croix à la bombe, secouer la bombe,
 * tamponner, tendre le mètre-ruban, monter à l'échelle, scier, nouer un ruban de greffe, tenir une lanterne, planter un arbuste.
 * Fichier PUR (maths seulement). Membre = [x, z, pli] : x < 0 = vers l'avant ; pli = coude (< 0 vers l'avant) ou genou (> 0 vers l'arrière).
 */
import { G, HANCHE, PI, alea, assis, borne, centreTete, debout, fen, k01, lisse, marche, mel, mixM, mixP, pt, squelette, sursaut, tr, type M4, type Mb, type Pose, type V3 } from "../fleurs/poses";
import { bras, court, genou, melA, tete, vers } from "../ombres/poses";
import { accroupi, frisson } from "../bougies/poses";

export { G, HANCHE, PI, accroupi, alea, assis, borne, bras, centreTete, court, debout, fen, frisson, genou, k01, lisse, marche, mel, melA, mixM, mixP, pt, squelette, sursaut, tete, tr, vers };
export type { M4, Mb, Pose, V3 };

export const H = {
  /** poing devant la bouche (toux) */
  toux: (k = 0): Mb => [-1.55 - 0.1 * k, -0.5, -2.2 + 0.15 * k],
  /** bras tendu vers l'arbre, à hauteur d'épaule (bombe de peinture) ; `k` balaye la croix */
  bombe: (dx = 0, dy = 0): Mb => [-1.55 - dy, -0.05 + dx, -0.12],
  /** secoue la bombe (bras plié, main qui monte et descend) */
  secoue: (T: number): Mb => [-0.9 + 0.25 * Math.sin(T * 26), 0.1, -1.4],
  /** tient le porte-documents contre la poitrine */
  dossier: (): Mb => [-0.7, -0.3, -1.3],
  /** tamponne (main qui frappe le porte-documents) */
  tampon: (k: number): Mb => [-0.95 + 0.15 * k, -0.35, -1.1 - 0.3 * k],
  /** tend le mètre-ruban vers l'arbre */
  metre: (): Mb => [-1.35, 0.1, -0.25],
  /** tient la lanterne levée devant soi */
  lanterne: (): Mb => [-1.25, 0.15, -0.7],
  /** lanterne au bout du bras, le long du corps */
  lanterneBas: (): Mb => [-0.25, 0.15, -0.1],
  /** bras levé qui tient l'échelle ou une branche au-dessus de soi */
  hautD: (r = 0): Mb => [-2.6 + r, -0.05, -0.35],
  hautG: (r = 0): Mb => [-2.5 + r, 0.05, -0.45],
  /** scie (va-et-vient devant soi, à hauteur de visage) */
  scie: (T: number, k = 1): Mb => [-1.9 + 0.12 * Math.sin(T * 13) * k, -0.1, -0.55 + 0.35 * Math.sin(T * 13) * k],
  /** noue un ruban (mains rapprochées devant la poitrine) */
  noue: (T: number, g = 0): Mb => [-1.15 + 0.08 * Math.sin(T * 9 + g), -0.35, -1.0 + 0.12 * Math.sin(T * 11 + g)],
  /** tient l'arbuste droit (mains en bas, devant) */
  tientBas: (r = 0): Mb => [-0.95 + r, -0.2, -0.45],
  /** main posée sur l'écorce (bras tendu de côté) */
  ecorce: (): Mb => [-1.3, 0.3, -0.2],
  /** main sur l'épaule de quelqu'un à côté */
  epaule: (): Mb => [-1.0, -0.65, -0.7],
  /** montre du doigt */
  pointe: (r = 0): Mb => [-1.5 + r, -0.05, -0.05],
  /** paume tendue, ouverte */
  paume: (r = 0): Mb => [-1.15 + r, -0.06, -0.55],
  /** tient une valise (bras le long du corps, un peu écarté) */
  valise: (): Mb => [-0.05, 0.22, -0.05],
  /** mains jointes sur la poitrine */
  poitrine: (): Mb => [-0.55, -0.55, -1.9],
  /** porte un bébé */
  berce: (T: number, g = 0): Mb => [-0.95 + 0.04 * Math.sin(T * 2 + g), -0.42, -1.4],
  /** main sur la bouche (stupeur) */
  bouche: (): Mb => [-1.55, -0.45, -2.15],
};
/** Monter à l'échelle : `ph` = phase de montée ; bras qui alternent sur les montants, jambes qui alternent sur les barreaux. */
export function grimpe(ph: number, k = 1): Pose {
  const s = Math.sin(ph);
  return { y: 0, torse: 0.18, tete: [0, -0.25, 0], bg: [-2.3 - 0.35 * s * k, 0.1, -0.6], bd: [-2.3 + 0.35 * s * k, -0.1, -0.6], jg: [-0.6 - 0.5 * Math.max(0, s) * k, 0, 0.9 * Math.max(0, s) * k + 0.2], jd: [-0.6 - 0.5 * Math.max(0, -s) * k, 0, 0.9 * Math.max(0, -s) * k + 0.2] };
}
/** Debout sur l'échelle, au travail en hauteur (jambes légèrement fléchies, buste vers l'arbre). */
export function surEchelle(T: number, g = 0): Pose {
  const r = Math.sin(T * 1.5 + g) * 0.02;
  return { y: -0.04, torse: 0.12, tete: [0, -0.3, 0], bg: [-1.6 + r, 0.1, -0.6], bd: [-1.6 - r, -0.1, -0.6], jg: [-0.35, 0.02, 0.55], jd: [-0.05, 0.02, 0.2] };
}
/** Toux : épaules qui se voûtent par secousses (`k` = intensité, 0 → 1). */
export function toux(T: number, t0: number, k = 1): { torse: number; sec: number } {
  if (T < t0) return { torse: 0, sec: 0 };
  const u = T - t0;
  const sec = Math.max(0, Math.sin(u * 15)) * Math.exp(-u / 0.9) * k;
  return { torse: 0.25 * sec + 0.12 * Math.exp(-u / 1.2) * k, sec };
}

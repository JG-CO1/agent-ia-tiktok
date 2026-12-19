/**
 * « Règle n°15 » (meches) — squelette en blocs et poses : ceux du monde « fleurs » (≈ 2,9 u) et les gestes de « ombres » et « bougies »
 * (course, glissade, accroupi), plus ceux de l'histoire : rouler en BMX, sauter d'un toit, marcher en équilibre sur la glace, crier « descends »
 * mains en porte-voix, passer le peigne d'argent dans les cheveux de quelqu'un, lever l'appareil à cadran, lire un carnet, toucher sa mèche.
 * Fichier PUR (maths seulement). Membre = [x, z, pli] : x < 0 = vers l'avant ; pli = coude (< 0 vers l'avant) ou genou (> 0 vers l'arrière).
 */
import { G, HANCHE, PI, alea, assis, borne, bras, centreTete, court, debout, fen, genou, k01, lisse, marche, mel, melA, mixM, mixP, pt, squelette, sursaut, tete, tr, vers, accroupi, frisson, type M4, type Mb, type Pose, type V3 } from "../bougies/poses";
import { glisse } from "../ombres/poses";

export { G, HANCHE, PI, accroupi, alea, assis, borne, bras, centreTete, court, debout, fen, frisson, genou, glisse, k01, lisse, marche, mel, melA, mixM, mixP, pt, squelette, sursaut, tete, tr, vers };
export type { M4, Mb, Pose, V3 };

export const H = {
  /** main dans ses propres cheveux (sur le dessus de la tête) */
  cheveux: (r = 0): Mb => [-2.55 + r, -0.32, -2.0],
  /** main sur le front, sur la mèche */
  meche: (): Mb => [-2.25, -0.45, -2.15],
  /** main sur la bouche (stupeur, peur) */
  bouche: (): Mb => [-1.55, -0.5, -2.15],
  /** mains en porte-voix (crier vers le haut) */
  crie: (): Mb => [-2.0, -0.42, -1.75],
  /** bras tendu vers le haut, vers quelqu'un sur un toit */
  tendHaut: (r = 0): Mb => [-2.35 + r, -0.05, -0.2],
  /** montre du doigt */
  pointe: (r = 0): Mb => [-1.5 + r, -0.05, -0.05],
  /** montre du doigt vers le haut (le toit) */
  pointeHaut: (r = 0): Mb => [-2.3 + r, -0.08, -0.05],
  /** passe le peigne dans les cheveux de quelqu'un placé devant (plus petit) : `k` = va-et-vient 0..1 */
  peigne: (k: number): Mb => [-1.75 + 0.25 * k, -0.18, -0.55 - 0.35 * k],
  /** lève l'appareil à cadran devant la poitrine (lecture) */
  cadran: (): Mb => [-1.55, -0.3, -0.95],
  /** tient le carnet à pince contre la poitrine */
  pince: (): Mb => [-0.7, -0.3, -1.3],
  /** tient un carnet ouvert devant soi pour le lire (deux mains) */
  lire: (r = 0): Mb => [-0.75 + r, -0.25, -1.45],
  /** main sur le cœur (promesse) */
  coeur: (): Mb => [-0.6, -0.62, -1.95],
  /** guidon du vélo (mains devant, basses) */
  guidon: (): Mb => [-1.0, -0.12, -0.45],
  /** bras écartés (équilibre) */
  ecarte: (r = 0): Mb => [-0.25, 1.35 + r, -0.1],
  /** main dans la poche du blouson */
  poche: (): Mb => [0.12, 0.2, -0.55],
  /** tient la poignée d'une petite valise */
  valise: (): Mb => [-0.05, 0.22, -0.05],
  /** paume ouverte tendue (« Encore une mèche ») */
  paume: (r = 0): Mb => [-1.15 + r, -0.06, -0.55],
  /** main sur l'épaule de quelqu'un à côté */
  epaule: (): Mb => [-1.0, -0.62, -0.7],
  /** moquerie : doigt pointé, bras tendu, le corps qui sautille */
  moque: (T: number, g = 0): Mb => [-1.45 + 0.08 * Math.sin(T * 9 + g), -0.05, -0.05],
};
/** À califourchon sur le BMX, debout sur les pédales (descente), `ph` = phase des pédales (0 en roue libre). */
export function velo(ph: number, penche = 0.35): Pose {
  const s = Math.sin(ph) * 0.35;
  return { y: -0.18, torse: penche, tete: [0, -0.25, 0], bg: H.guidon(), bd: H.guidon(), jg: [-0.75 - s, 0.12, 0.9 + s], jd: [-0.75 + s, 0.12, 0.9 - s] };
}
/** Saut depuis le toit : `u` 0 (accroupi au bord) → 0,5 (en l'air, bras levés) → 1 (réception, genoux pliés). */
export function saut(u: number): Pose {
  if (u < 0.2) {
    const k = u / 0.2;
    return { y: -0.35 * k, torse: 0.35 * k, tete: [0, 0.3 * k, 0], bg: [mel(0, 0.5, k), 0.15, -0.3], bd: [mel(0, 0.5, k), 0.15, -0.3], jg: [-0.7 * k, 0.08, 1.2 * k], jd: [-0.7 * k, 0.08, 1.2 * k] };
  }
  if (u < 0.85) {
    const k = (u - 0.2) / 0.65;
    return { y: 0, torse: -0.1, tete: [0, -0.15, 0], bg: [-2.8, 0.45, -0.1], bd: [-2.8, 0.45, -0.1], jg: [-0.9 + 0.4 * k, 0.12, 1.0], jd: [-0.5 + 0.2 * k, 0.12, 0.6] };
  }
  const k = (u - 0.85) / 0.15;
  return { y: -0.55 * (1 - 0.4 * k), torse: 0.4, tete: [0, 0.1, 0], bg: [-2.2 + k, 0.6, -0.3], bd: [-2.2 + k, 0.6, -0.3], jg: [-1.3, 0.12, 1.9], jd: [-1.2, 0.12, 1.8] };
}
/** Marche en équilibre sur la glace (bras écartés, petits pas, buste qui oscille). */
export function equilibre(phase: number, T: number): Pose {
  const p = marche(phase, 0.55);
  const r = Math.sin(T * 3.1) * 0.12;
  return { ...p, roulis: r * 0.6, torse: 0.08, bg: H.ecarte(r), bd: H.ecarte(-r) };
}
/** Assis sur une chaise de bureau (assise à `h`), penché sur la table, deux mains posées devant. */
export function auBureau(T: number, h: number, g = 0, penche = 0.25): Pose {
  const p = assis(T, h, g);
  return { ...p, torse: penche, bg: [-1.05, -0.12, -0.75], bd: [-1.05, 0.12, -0.75] };
}
/** Sautille sur place (élève qui se moque). */
export function sautille(T: number, g = 0): Pose {
  const s = Math.abs(Math.sin(T * 7 + g));
  return { ...debout(T, g), y: 0.06 * s };
}

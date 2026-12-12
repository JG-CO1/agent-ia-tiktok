/**
 * « Dans ma ville, il est interdit de tourner le dos à la mer » (plage) — squelette en blocs et poses. Fichier PUR (maths seulement).
 * Le squelette, les maths et les poses de base sont ceux du monde « projection » (mêmes proportions : ≈ 3 u de haut, bassin à 0,95) ;
 * ce fichier ajoute les gestes propres à la plage : marche À RECULONS, regard dans le rétroviseur du poignet, cornet tendu par-dessus l'épaule,
 * mains sur les joues (hurlement), lampe-tempête tenue, cri les mains en porte-voix, étreinte.
 * Membre = [x, z, pli] : x < 0 = vers l'avant, x ≈ -π = levé ; z = écart latéral ; pli = coude (< 0 : vers l'avant) ou genou (> 0 : vers l'arrière).
 */
import { G, HANCHE, PI, alea, assis, assisY, borne, centreTete, course, debout, fen, k01, lisse, marche, mel, mixM, mixP, pt, squelette, sursaut, tr, type M4, type Mb, type Pose, type Sq, type V3 } from "../projection/poses";

export { G, HANCHE, PI, alea, assis, assisY, borne, centreTete, course, debout, fen, k01, lisse, marche, mel, mixM, mixP, pt, squelette, sursaut, tr };
export type { M4, Mb, Pose, Sq, V3 };

/** Marche à reculons : la même foulée, jouée à l'envers, buste un peu en arrière, pas plus courts. */
export function reculons(phase: number, amp = 0.8): Pose {
  const p = marche(-phase, amp);
  p.torse = -0.06;
  return p;
}
/** Bras levé devant le visage : le poignet (et son rétroviseur) à hauteur des yeux. */
export const retro = (r = 0): Mb => [-1.25 + r, -0.32, -1.75];
/** Bras levé, avant-bras replié vers l'arrière par-dessus l'épaule (cornet tendu au client, dans le dos). */
export const epaule = (r = 0): Mb => [-2.95 + r, 0.12, -1.35];
/** Main sur la joue (hurlement). */
export const joue = (r = 0): Mb => [-1.85 + r, -0.42, -2.35];
/** Main en porte-voix au coin de la bouche (le cri). */
export const portevoix = (r = 0): Mb => [-1.65 + r, -0.5, -2.2];
/** Bras qui tient la lampe-tempête devant soi (coude plié, lampe à hauteur de poitrine). */
export const lampe = (r = 0): Mb => [-0.95 + r, 0.08, -0.85];
/** Bras ouverts (accueillir quelqu'un). */
export const ouverts = (r = 0): Mb => [-1.35 + r, 0.75, -0.35];
/** Étreinte : bras autour de l'autre. */
export const etreinte = (r = 0): Mb => [-1.3 + r, -0.35, -1.15];
/** Poing serré le long du corps (colère). */
export const poing = (): Mb => [0.15, 0.12, -0.35];
/** Main en visière (regarder au loin). */
export const visiere = (): Mb => [-2.2, -0.25, -2.05];
/** Signe d'adieu (bras levé, main ouverte). */
export const adieu = (T: number): Mb => [-2.45, 0.85 + 0.2 * Math.sin(T * 9), -0.3];

/** Debout face à la mer, balancement lent du poids (habitants). */
export function contemple(T: number, g = 0): Pose {
  const p = debout(T, g);
  const s = Math.sin(T * 0.9 + g * 2.3);
  p.roulis = 0.025 * s;
  p.tete = [0.04 * Math.sin(T * 0.5 + g), -0.04, 0];
  return p;
}
/** Assis sur un rocher (pieds plus bas que l'assise), mains jointes sur les genoux. */
export function surRocher(T: number, h = 0.55, g = 0): Pose {
  const p = assis(T, h, g);
  p.jg = [-1.25, 0.05, 1.0];
  p.jd = [-1.3, -0.02, 1.15];
  p.bg = [-0.75, -0.1, -0.85];
  p.bd = [-0.75, -0.1, -0.85];
  p.torse = 0.12;
  return p;
}
/** Grimper une pente (corps penché en avant, pas lourds). */
export function grimpe(phase: number): Pose {
  const p = marche(phase, 1.05);
  p.torse = 0.3;
  p.tete = [0, -0.2, 0];
  return p;
}
/** Combine deux poses par un mélange lissé. */
export const vers01 = (a: Pose, b: Pose, k: number) => mixP(a, b, lisse(k));

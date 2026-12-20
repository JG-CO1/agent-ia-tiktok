/**
 * « Règle n°16 » (maisons) — squelette en blocs et poses : ceux du monde « fleurs » (≈ 2,9 u) via « meches » et « bougies », plus les gestes
 * de l'histoire : bras croisés, mains à plat sur une vitre, clouer une planche (marteau), tenir une planche, dérouler le mètre ruban,
 * tenir le carnet, poser une fleur, « chut », tenir une carte, nager, pousser un vélo, tenir la selle d'un vélo.
 * Fichier PUR (maths seulement). Membre = [x, z, pli] : x < 0 = vers l'avant ; pli = coude (< 0 vers l'avant) ou genou (> 0 vers l'arrière).
 */
import { G, HANCHE, PI, accroupi, alea, assis, borne, bras, centreTete, court, debout, fen, frisson, genou, k01, lisse, marche, mel, melA, mixM, mixP, pt, squelette, sursaut, tete, tr, vers, type M4, type Mb, type Pose, type V3 } from "../meches/poses";
import { H as HM } from "../meches/poses";

export { G, HANCHE, PI, accroupi, alea, assis, borne, bras, centreTete, court, debout, fen, frisson, genou, k01, lisse, marche, mel, melA, mixM, mixP, pt, squelette, sursaut, tete, tr, vers };
export type { M4, Mb, Pose, V3 };

export const H = {
  ...HM,
  /** bras croisés sur la poitrine */
  croise: (): Mb => [0.3, 0.55, -1.5],
  /** main à plat sur une vitre devant soi, à hauteur du visage */
  vitre: (r = 0): Mb => [-1.95 + r, -0.12, -0.55],
  /** lève le marteau (k = 0 haut, 1 frappe) */
  marteau: (k: number): Mb => [-2.4 + 1.1 * k, -0.08, -1.2 + 0.9 * k],
  /** tient une planche à plat contre la porte */
  planche: (): Mb => [-1.45, -0.2, -0.4],
  /** tient le boîtier du mètre ruban devant soi */
  metre: (): Mb => [-0.95, -0.15, -0.8],
  /** tient le carnet ouvert (bras gauche replié) */
  carnet: (): Mb => [-0.75, -0.25, -1.3],
  /** tend une fleur vers le bas (la pose sur la tombe) */
  fleur: (k = 0): Mb => [-1.0 - 0.3 * k, -0.08, -0.25],
  /** « chut » : index devant la bouche */
  chut: (): Mb => [-1.55, -0.48, -2.2],
  /** tient une carte devant soi (lecture) */
  carte: (r = 0): Mb => [-0.85 + r, -0.22, -1.4],
  /** tend la main (poignée de main, vers quelqu'un en face) */
  tendMain: (r = 0): Mb => [-1.25 + r, -0.08, -0.35],
  /** guidon d'un vélo poussé à côté de soi */
  pousse: (): Mb => [-0.9, 0.05, -0.5],
  /** tient la selle d'un petit vélo (penché en avant) */
  selle: (): Mb => [-0.75, -0.1, -0.35],
  /** salue de la main (k = va-et-vient) */
  salue: (k: number): Mb => [-2.6, 0.35 + 0.25 * k, -0.6],
  /** frappe à une vitre */
  tape: (k: number): Mb => [-1.85 - 0.12 * k, -0.12, -0.7 + 0.3 * k],
};
/** Nage : allongé à plat ventre (le corps est tourné par rx), bras qui battent, jambes qui battent. */
export function nage(T: number): Pose {
  const s = Math.sin(T * 7);
  return { torse: 0, tete: [0, -0.6, 0], bg: [-2.6 + 0.5 * s, 0.25, -0.3], bd: [-2.6 - 0.5 * s, -0.25, -0.3], jg: [0.25 * s, 0.05, 0.1], jd: [-0.25 * s, 0.05, 0.1] };
}
/** À vélo (assis sur la selle, mains au guidon), `ph` = phase des pédales. */
export function velo(ph: number): Pose {
  const s = Math.sin(ph) * 0.45;
  return { y: -0.42, torse: 0.25, tete: [0, -0.2, 0], bg: HM.guidon(), bd: HM.guidon(), jg: [-1.2 - s, 0.12, 1.1 + s], jd: [-1.2 + s, 0.12, 1.1 - s] };
}

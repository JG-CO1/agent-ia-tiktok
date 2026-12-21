/**
 * « La voix du télésiège n°9 » (telesiege, lot 32 A) — géographie du monde. Fichier PUR (aucun DOM).
 *
 * Repère (unités du rendu) : +y en haut ; avatars adultes ≈ 2,9 u ; Léo (13 ans) ≈ 2,5 u ; Léo petit (7 ans) ≈ 1,8 u.
 * - Le VILLAGE au fond de la vallée (z > 10, sol à y = 0) ; la GARE DE DÉPART du 9 autour de la grande poulie (z ≈ 2).
 * - La LIGNE du télésiège n°9 monte plein nord : câble montant à l'est (x = +XL), câble descendant à l'ouest (x = −XL), de la poulie du
 *   bas (zB, yB) à la poulie du haut (zH, yH) ; cinq PYLÔNES numérotés ; une COMBE (ravin) passe sous la ligne aux 56 % : c'est là que le
 *   siège s'arrête « en plein ciel ».
 * - La GARE D'ARRIVÉE sur le replat du sommet (y = 52) et, à l'est, la CABANE DE CONTRÔLE (pupitre, micro, fenêtre ouest sur la ligne).
 * - La PISTE damée, éclairée par des mâts, à l'est de la ligne (x de 14 à 38) ; la face nord du sommet au-delà (l'avalanche en descend).
 */
export type V3 = [number, number, number];

export const ECH = 1;
export const ECH_LEO = 0.86;
export const ECH_PETIT = 0.62;

// ================================================================== La ligne
export const XL = 2.4;
export const ZB = 2;
export const YB = 3.5;
export const LH = 130;
export const ZH = ZB - LH;
export const YH = YB + 52;
/** Paliers horizontaux du câble dans les gares (bas, haut) ; partie inclinée entre les deux. */
export const PAL_B = 6;
export const PAL_H = 5;
export const DX_I = LH - PAL_B - PAL_H;
export const L_INCL = Math.hypot(DX_I, YH - YB);
/** Longueur (3D) d'un brin. */
export const LUP = PAL_B + L_INCL + PAL_H;
/** Longueur totale de la boucle (deux brins, deux demi-tours). */
export const LTOT = 2 * LUP + 2 * Math.PI * XL;
/** Nombre de sièges, écart entre deux sièges (le long du câble). */
export const NB_SIEGES = 27;
export const ECART = LTOT / NB_SIEGES;
/** De la pince (sur le câble) au dessus de l'assise. */
export const SUSP = 2.75;
/** Abscisse curviligne du point d'embarquement (brin montant, sur le palier du bas). */
export const Q_EMBARQUE = 2.2;
/** Pylônes : position (0..1 le long de la ligne). */
export const PYLONES = [0.13, 0.28, 0.42, 0.76, 0.89];
/** La combe sous la ligne (là où le 9 s'arrête). */
export const T_COMBE = 0.56;

/** Position (0..1) le long de la ligne pour une cote z. */
export const tLigne = (z: number) => (ZB - z) / LH;
/** Abscisse le long d'un brin (depuis la poulie du bas) → hauteur du câble et cote z. */
export function brin(s: number): { y: number; z: number } {
  if (s <= PAL_B) return { y: YB, z: ZB - s };
  if (s <= PAL_B + L_INCL) {
    const k = (s - PAL_B) / L_INCL;
    return { y: YB + (YH - YB) * k, z: ZB - PAL_B - DX_I * k };
  }
  return { y: YH, z: ZB - PAL_B - DX_I - (s - PAL_B - L_INCL) };
}
/** Abscisse le long d'un brin pour une cote z. */
export function sDeZ(z: number): number {
  const d = ZB - z;
  if (d <= PAL_B) return Math.max(0, d);
  if (d <= PAL_B + DX_I) return PAL_B + ((d - PAL_B) * L_INCL) / DX_I;
  return PAL_B + L_INCL + Math.min(PAL_H, d - PAL_B - DX_I);
}
/** Hauteur du câble à la cote z. */
export const yCableZ = (z: number) => brin(sDeZ(z)).y;
/** Abscisse curviligne (brin montant) d'une position t (0..1). */
export const qDeT = (t: number) => sDeZ(ZB - LH * t);

/** Point de la boucle (pince) pour l'abscisse curviligne u, et cap (ry) dans le sens de la marche. */
export function boucle(u0: number): { p: V3; ry: number; brin: "monte" | "haut" | "descend" | "bas" } {
  let u = u0 % LTOT;
  if (u < 0) u += LTOT;
  if (u <= LUP) {
    const b = brin(u);
    return { p: [XL, b.y, b.z], ry: Math.PI, brin: "monte" };
  }
  u -= LUP;
  const demi = Math.PI * XL;
  if (u <= demi) {
    const th = u / XL;
    return { p: [XL * Math.cos(th), YH, ZH - XL * Math.sin(th)], ry: Math.atan2(-Math.sin(th), -Math.cos(th)), brin: "haut" };
  }
  u -= demi;
  if (u <= LUP) {
    const b = brin(LUP - u);
    return { p: [-XL, b.y, b.z], ry: 0, brin: "descend" };
  }
  u -= LUP;
  const th = u / XL;
  return { p: [-XL * Math.cos(th), YB, ZB + XL * Math.sin(th)], ry: Math.atan2(Math.sin(th), Math.cos(th)), brin: "bas" };
}
/** Abscisse curviligne sur le brin DESCENDANT à la position t (0 = bas, 1 = haut). */
export const qDescente = (t: number) => LUP + Math.PI * XL + (LUP - qDeT(t));

// ================================================================== Lieux
/** Gare de départ (centre du bâtiment), gare d'arrivée. */
export const GARE_BAS: V3 = [0, 0, ZB + 1.2];
export const GARE_HAUT: V3 = [0, 52, ZH - 1.0];
/** Là où l'on attend le siège (pieds), tourné vers le nord. */
export const EMBARQUE: V3 = [XL - 0.62, 0, ZB - Q_EMBARQUE];
/** La cabine de l'opérateur du bas (à l'est de la gare), d'où papa fait signe (flash-back). */
export const CABINE_BAS: V3 = [-9.0, 0, ZB - 2.5];
/** Le panneau « DERNIÈRE MONTÉE » (S5), devant la gare, tourné vers le sud-ouest. */
export const PANNEAU_DM: V3 = [5.4, 0, ZB + 3.0];
/** L'avis « DISPARU » (S3), collé au poteau de la gare. */
export const AVIS: V3 = [-4.7, 1.9, ZB + 3.4];

/** La cabane de contrôle (sommet) : centre au sol, demi-dimensions INTÉRIEURES, hauteur. */
export const CAB: V3 = [10, 52, ZH - 5.2];
export const CAB_DX = 4.5;
export const CAB_DZ = 3.8;
export const CAB_H = 3.8;
export const MUR = 0.3;
/** Le pupitre, le long du mur ouest (face à la fenêtre) ; papa assis sur un tabouret, face à l'ouest. */
export const PUPITRE = { x: CAB[0] - CAB_DX + 0.45, z0: CAB[2] - 1.9, z1: CAB[2] + 1.0, h: 1.05, prof: 0.9 };
export const MICRO: V3 = [PUPITRE.x + 0.3, CAB[1] + PUPITRE.h, CAB[2] - 0.95];
export const TABOURET: V3 = [CAB[0] - CAB_DX + 1.75, 52, CAB[2] - 0.5];
/** La canne blanche, appuyée contre le flanc sud du pupitre (pied, sommet). */
export const CANNE_PIED: V3 = [PUPITRE.x + 0.25, 52.02, PUPITRE.z1 + 0.16];
export const CANNE_HAUT: V3 = [PUPITRE.x + 0.05, 52 + 1.12, PUPITRE.z1 + 0.06];
/** La porte (mur sud, côté est) : centre au sol. */
export const PORTE_CAB: V3 = [CAB[0] + 1.9, 52, CAB[2] + CAB_DZ + MUR / 2];
/** La photo de Léo enfant, scotchée au mur nord. */
export const PHOTO: V3 = [CAB[0] - 1.6, 52 + 2.05, CAB[2] - CAB_DZ + MUR / 2 + 0.05];
/** Fenêtre du mur ouest (centre z, bas, haut, largeur). */
export const FEN_CAB = { z: CAB[2] - 0.45, y0: 52 + 1.35, y1: 52 + 2.75, l: 2.8 };
/** La piste (bords x). */
export const PISTE = { x0: 14, x1: 38 };

// ================================================================== Sol
const sstep = (a: number, b: number, x: number) => {
  const k = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};
/** Profil de la montagne le long de l'axe nord (t = position sur la ligne ; > 1 : au-delà du sommet de la ligne). */
export function profil(t: number): number {
  if (t <= 0) return 0;
  if (t <= 0.965) return 52 * Math.pow(Math.max(0, (t - 0.05) / 0.915), 1.35);
  if (t <= 1.09) return 52;
  return 52 + 62 * (1 - Math.exp(-(t - 1.09) * 2.4));
}
/** Masque de la piste damée (0..1). */
export const masquePiste = (x: number) => sstep(PISTE.x0 - 3, PISTE.x0, x) * (1 - sstep(PISTE.x1, PISTE.x1 + 3, x));
/** Hauteur du sol. */
export function solY(x: number, z: number): number {
  const t = tLigne(z);
  const ax = Math.abs(x);
  let y = profil(t);
  // les flancs de la vallée
  y += 0.16 * Math.pow(Math.max(0, ax - 46), 1.3) * (0.4 + 0.6 * sstep(-0.3, 0.4, t));
  // bosses (hors couloir de la ligne, hors piste, hors replat du sommet, hors village proche)
  const calme = sstep(8, 20, ax) * (1 - 0.85 * masquePiste(x)) * (1 - sstep(0.97, 1.0, t) * (1 - sstep(1.1, 1.18, t))) * sstep(-0.12, 0.06, t);
  y += calme * (3.2 * Math.sin(x * 0.07 + 1.1) * Math.sin(z * 0.045 + 0.3) + 1.6 * Math.sin(x * 0.17 - z * 0.09));
  // la combe sous la ligne
  y -= 13 * Math.exp(-(((t - T_COMBE) / 0.075) ** 2)) * (1 - sstep(26, 50, ax));
  // le village : quelques ondulations douces au loin
  if (t < 0) y += 0.6 * Math.sin(x * 0.11) * Math.sin(z * 0.07) * sstep(0, 20, -z + ZB - 30) * sstep(10, 30, ax);
  // sous la cabane de contrôle : le sol descend un peu (le plancher ne touche jamais la neige)
  if (Math.abs(x - CAB[0]) < CAB_DX + 1 && Math.abs(z - CAB[2]) < CAB_DZ + 1) y -= 0.4;
  return y;
}
/** Hauteur où posent les pieds (sol ; plancher de la cabane). */
export function piedY(x: number, z: number): number {
  if (Math.abs(x - CAB[0]) < CAB_DX + 0.2 && Math.abs(z - CAB[2]) < CAB_DZ + 0.2) return CAB[1];
  return Math.max(0, solY(x, z));
}

/**
 * « Règle n°11 de la ville : interdit d'enlever ses chaussures de plomb » (plomb) — le monde : constantes et géométrie PURES (aucun DOM, aucun tsx ;
 * lues par l'histoire, les plans, le dessin et les sons). Un seul lieu : une petite ville gaie et colorée, toute plate (sol en y = 0), avatars ≈ 2,8 u.
 *   - la GRANDE PLACE pavée (|x| < 18, z de -17 à 14) avec, au nord, la TOUR DE L'HORLOGE (cadran face au sud, à 16,5 u) et, au milieu, une petite
 *     fontaine ronde ; tout autour, des maisons pastel (menthe, corail, jaune beurre, bleu ciel, lilas, pêche) aux TOITS RONDS en tuiles ;
 *   - à l'ouest, la CORDONNERIE « SEMELLES DE PLOMB » (vitrine de chaussures grises) ; au sud, la grand-rue qui descend (|x| < 5) ;
 *   - lampadaires et bancs en fer, fils électriques et guirlandes (fanions le jour, ampoules et lanternes le soir de la fête) ;
 *   - au-delà, des pâtés de maisons jusqu'à ±80 u (vus d'en haut pendant l'envol), et une couche de NUAGES entre 58 et 70 u.
 * +x = est, +z = sud, y = haut. Le soleil d'après-midi vient du sud-ouest ; il se couche à l'ouest.
 */
export type V3 = [number, number, number];
export const PI = Math.PI;

// ------------------------------------------------------------------ La place
export const PLACE = { x: 18.5, zN: -17.5, zS: 14.5 };
export const RUE = { x: 5.2, z1: 70 };
/** Tour de l'horloge : centre de la base, côté, hauteur du corps ; cadran (centre, rayon) sur la face sud. */
export const TOUR = { x: 0, z: -21, cote: 5.2, h: 21, cadranY: 16.4, cadranR: 1.85 };
export const CADRAN: V3 = [TOUR.x, TOUR.cadranY, TOUR.z + TOUR.cote / 2 + 0.16];
export const SOMMET_TOUR = 27.5;
/** Fontaine ronde au centre de la place. */
export const FONTAINE: V3 = [0, 0, -7];
export const R_FONTAINE = 2.6;

// ------------------------------------------------------------------ Les maisons
export type Maison = { cx: number; cz: number; ry: number; w: number; p: number; h: number; mur: string; toit: string; volet: string; detail: boolean; special?: "cordonnerie" | "voisin" };
export const MURS = ["#A8E6CF", "#FF9E8A", "#FCE38A", "#9AD0F5", "#D7B8F3", "#FFC8A2", "#B5EAD7", "#FFB3C1"];
export const TOITS = ["#D2603F", "#E89A5C", "#4E9C96", "#C24E5A", "#E07A4E", "#6E86C8", "#D98A3A"];
export const VOLETS = ["#3D8FB8", "#E06A6A", "#4CAF8E", "#F2A93B", "#8A6FD1", "#2E7D6A"];
const al = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
/** Rangée de maisons le long d'un axe : façade au point (u, 0, fixe) tournée selon `ry` ; `u` va de u0 à u1. */
function rangee(out: Maison[], u0: number, u1: number, place: (u: number) => [number, number], ry: number, graine: number, detail: boolean, hmin = 6.4): void {
  let u = u0;
  let n = 0;
  while (u < u1 - 2.5) {
    const w = Math.min(u1 - u, 4.6 + al(graine + n * 3.1) * 1.8);
    const [cx, cz] = place(u + w / 2);
    const g = graine + n;
    const h = hmin + Math.floor(al(g * 5.3 + 1) * 3) * 1.5;
    out.push({ cx, cz, ry, w: w - 0.08, p: 6.2, h, mur: MURS[(g * 5 + 3) % MURS.length], toit: TOITS[g % TOITS.length], volet: VOLETS[(g * 3 + 1) % VOLETS.length], detail });
    u += w;
    n++;
  }
}
/** Toutes les maisons (déterministe) : le tour de la place (détaillées), la grand-rue, puis les pâtés de maisons alentour (simples). */
export const MAISONS: Maison[] = (() => {
  const out: Maison[] = [];
  // nord (façades vers le sud), de part et d'autre de la tour
  rangee(out, -27, -TOUR.cote / 2 - 0.6, (u) => [u, PLACE.zN], 0, 11, true, 7.9);
  rangee(out, TOUR.cote / 2 + 0.6, 27, (u) => [u, PLACE.zN], 0, 23, true, 7.9);
  // ouest (façades vers l'est) et est (façades vers l'ouest)
  rangee(out, PLACE.zN + 0.2, PLACE.zS - 0.2, (u) => [-PLACE.x, u], PI / 2, 37, true);
  rangee(out, PLACE.zN + 0.2, PLACE.zS - 0.2, (u) => [PLACE.x, u], -PI / 2, 53, true);
  // sud (façades vers le nord), de part et d'autre de la grand-rue
  rangee(out, -27, -RUE.x, (u) => [u, PLACE.zS], PI, 71, true);
  rangee(out, RUE.x, 27, (u) => [u, PLACE.zS], PI, 89, true);
  // la grand-rue (façades vers la rue)
  rangee(out, PLACE.zS + 6.6, RUE.z1, (u) => [-RUE.x, u], PI / 2, 107, true);
  rangee(out, PLACE.zS + 6.6, RUE.z1, (u) => [RUE.x, u], -PI / 2, 131, true);
  // pâtés de maisons alentour (simples) : îlots de 4 à 6 maisons, rues entre les îlots
  let g = 300;
  for (let ix = -5; ix <= 5; ix++)
    for (let iz = -5; iz <= 4; iz++) {
      const x0 = ix * 17;
      const z0 = iz * 17;
      // pas sur la place, la tour, la grand-rue ni les rangées qui bordent la place
      if (Math.abs(x0) < 30 && z0 > -34 && z0 < 30) continue;
      if (Math.abs(x0) < 20 && z0 >= 20) continue;
      for (const [dx, ry] of [[-3.4, 0], [3.4, 0], [-3.4, PI], [3.4, PI]] as Array<[number, number]>) {
        g++;
        if (al(g * 1.7) < 0.12) continue;
        const h = 6 + Math.floor(al(g * 2.9) * 3) * 1.5;
        out.push({ cx: x0 + dx, cz: z0 + (ry === 0 ? 6.4 : -6.4), ry, w: 6.4, p: 6.2, h, mur: MURS[g % MURS.length], toit: TOITS[(g * 7) % TOITS.length], volet: VOLETS[g % VOLETS.length], detail: false });
      }
    }
  // la cordonnerie (ouest de la place) et la maison du voisin (est), plus basses
  const iC = out.findIndex((m) => Math.abs(m.cx + PLACE.x) < 0.01 && m.cz > -8 && m.cz < 0);
  if (iC >= 0) out[iC] = { ...out[iC], special: "cordonnerie", h: 7.0, mur: "#FFF1C9" };
  const iV = out.findIndex((m) => Math.abs(m.cx - PLACE.x) < 0.01 && m.cz > -12 && m.cz < -4);
  if (iV >= 0) out[iV] = { ...out[iV], special: "voisin", h: 6.4, mur: "#9AD0F5" };
  return out;
})();
export const CORDONNERIE = MAISONS.find((m) => m.special === "cordonnerie")!;
export const MAISON_VOISIN = MAISONS.find((m) => m.special === "voisin")!;
/** Faîte du toit rond d'une maison (monde) : au milieu de la profondeur, en haut du demi-cylindre. */
export function faite(m: Maison): V3 {
  const back = -m.p / 2;
  return [m.cx + Math.sin(m.ry) * back, m.h + m.p / 2, m.cz + Math.cos(m.ry) * back];
}

// ------------------------------------------------------------------ Mobilier
/** Lampadaires (x, z) ; celui des mariés est le premier. */
export const LAMPADAIRES: Array<[number, number]> = [[10.5, 2.5], [-10.5, -9.5], [10.5, -9.5], [-10.5, 9.5], [6.0, 12.9], [-13.2, 12.8], [13.5, -14.5], [-13.5, -14.5], [3.8, 26], [-3.8, 36], [3.8, 46]];
export const H_LAMPA = 5.2;
export const LAMPA_MARIES: V3 = [LAMPADAIRES[0][0], 0, LAMPADAIRES[0][1]];
/** Bancs en fer : centre (x, z), lacet (le dossier est derrière, côté -z local). */
export const BANCS: Array<{ p: V3; ry: number }> = [
  { p: [-13.6, 0, 2.6], ry: PI / 2 }, // l'anniversaire (enfants attachés)
  { p: [-4.2, 0, 4.8], ry: 2.03 }, // le banc du narrateur (tourné vers la mère, au milieu de la fête)
  { p: [13.6, 0, 8.6], ry: -PI / 2 },
  { p: [11.2, 0, -12.6], ry: 0 },
  { p: [-6.4, 0, -12.6], ry: 0 },
];
export const BANC_ANNIV = BANCS[0];
export const BANC_FILS = BANCS[1];
/** Table et gâteau de l'anniversaire (place, près du banc ouest). */
export const TABLE_ANNIV: V3 = [-10.2, 0, 2.6];
/** Panneau municipal « RÈGLE N°11 » (place, sud-ouest, tourné vers le sud-est) ; « RÈGLE N°12 / DEMAIN » (pied de la tour, la nuit de la fin). */
export const PANNEAU11: V3 = [-9.6, 0, 11.4];
export const RY_PANNEAU11 = 1.25;
export const PANNEAU12: V3 = [6.6, 0, -15.2];
export const RY_PANNEAU12 = -0.12;

// ------------------------------------------------------------------ Positions clés
/** La mère au milieu de la fête (sud de la fontaine). */
export const MERE_FETE: V3 = [2.6, 0, 1.4];
/** Le fils, assis sur son banc. */
export const FILS_BANC: V3 = [BANC_FILS.p[0], 0, BANC_FILS.p[2]];
/** Point où elle le rattrape, juste sous les nuages (altitude ≈ 50). */
export const RATTRAPE: V3 = [-1.6, 50, -9.0];
/** Bas de la couche de nuages. */
export const NUAGES_Y = 57;

/**
 * « Règle n°10 : après le coucher du soleil, ne prononce jamais le prénom de ta mère » (prenommere) — le monde : constantes et géométrie PURES
 * (aucun DOM, aucun tsx ; lues par l'histoire, les plans, le dessin et les sons). Trois lieux, un seul dessiné à la fois (`lieu` du plan) :
 *   0 = la petite ville sur sa colline (unités ≈ un avatar de 2,8 u) : au sud la RIVIÈRE (z 16,4 → 25,6, eau à y = -1,7) enjambée par le VIEUX PONT
 *       de pierre (|x| < 2,4, tablier bombé, six lanternes) ; au nord du pont la PLACE pavée (z 4 → 15,6, |x| < 18) avec, au nord-ouest, la petite
 *       maison du narrateur (perron de trois marches) et, au nord-est, le CAFÉ (terrasse, guirlande d'ampoules) ; puis la RUE EN PENTE (|x| < 3,4,
 *       y = PENTE·(3 − z)) qui monte jusqu'au clocher, entre des RANGÉES de maisons hautes et étroites aux pignons à gradins, façades tournées vers la
 *       rivière (des centaines de fenêtres : la cascade de lumière de la scène 6) ; en haut de la rue, le panneau « RÈGLE N°11 ».
 *   1 = la vieille bibliothèque (rayonnages, lampe verte, mur nu où passent les ombres) ;
 *   2 = la maison du narrateur (cuisine, commode aux tiroirs, post-it).
 * +x = est, +z = sud (vers la rivière), y = haut. Le soleil se couche au nord, derrière la colline et le clocher.
 */
export type V3 = [number, number, number];
export const PI = Math.PI;

// ------------------------------------------------------------------ Ville (lieu 0)
export const PENTE = 0.24;
export const PLACE = { x: 18, z0: 4, z1: 15.6 };
export const RUE = { x: 3.4, trot: 5.0, z0: 3, z1: -70 };
export const RIVIERE = { z0: 16.4, z1: 25.6, eau: -1.7, lit: -2.6 };
export const PONT = { x: 2.4, z0: 15.0, z1: 27.0, bosse: 0.8, parapet: 0.85 };
/** Hauteur du tablier du pont en z. */
export const yPont = (z: number) => (z <= PONT.z0 || z >= PONT.z1 ? 0 : PONT.bosse * Math.sin((PI * (z - PONT.z0)) / (PONT.z1 - PONT.z0)));
/** Hauteur du sol (pieds) en (x, z). */
export function solY(x: number, z: number): number {
  if (Math.abs(x) < PONT.x && z > PONT.z0 && z < PONT.z1) return yPont(z);
  // perron de la maison du narrateur : trois marches de 0,22 (z de 4,8 à 3,0)
  if (x > PERRON.x - PERRON.l / 2 && x < PERRON.x + PERRON.l / 2 && z < PERRON.z && z > PERRON.z - 3 * PERRON.p) return Math.min(3, Math.floor((PERRON.z - z) / PERRON.p) + 1) * PERRON.h;
  if (z < RUE.z0) {
    if (Math.abs(x) < RUE.trot) return PENTE * (RUE.z0 - z) + (Math.abs(x) > RUE.x ? 0.15 : 0);
    return baseRang(Math.ceil((RUE.z0 - z) / PAS_RANG));
  }
  return 0;
}
export const pose3 = (x: number, z: number): V3 => [x, solY(x, z), z];

/** Rangées de maisons (façades vers le sud) : rangée r, façade en z = Z_RANG[r], base au niveau de la rue. */
export const NB_RANGS = 10;
export const PAS_RANG = 7;
export const zRang = (r: number) => 3.0 - r * PAS_RANG;
export const baseRang = (r: number) => PENTE * (RUE.z0 - zRang(r));

export type Maison = { r: number; x0: number; x1: number; z: number; y0: number; h: number; p: number; mur: string; toit: string; volet: string; gradins: boolean; special?: "maison" | "cafe" };
const MURS = ["#C9B79A", "#B98E72", "#D6C7A6", "#9E8A78", "#C7A27E", "#A8987E", "#BFA88A", "#8E7E70", "#D0B48E", "#B3A089"];
const TOITS = ["#2B2D36", "#33333C", "#272A33", "#3A3640"];
const VOLETS = ["#3E5A6E", "#5A3E3A", "#3E5E4A", "#6A5A3A", "#4A4060"];
const al = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
/** Toutes les maisons de la colline (déterministe). */
export const MAISONS: Maison[] = (() => {
  const out: Maison[] = [];
  let n = 0;
  for (let r = 0; r < NB_RANGS; r++) {
    const z = zRang(r);
    const y0 = baseRang(r);
    for (const cote of [-1, 1] as const) {
      // de la rue vers l'extérieur
      let x = RUE.trot + 0.1;
      const xmax = 34 - r * 0.8;
      while (x < xmax) {
        let w = 3.4 + al(n * 3.1 + r) * 1.6;
        let special: Maison["special"];
        // rangée 0 : la maison du narrateur (ouest) et le café (est)
        if (r === 0 && cote < 0 && x < 7) {
          w = 7.6;
          special = "maison";
        }
        if (r === 0 && cote > 0 && x < 7) {
          w = 9.6;
          special = "cafe";
        }
        const h = special === "maison" ? 6.6 : special === "cafe" ? 7.4 : 7.4 + Math.floor(al(n * 5.3 + 1) * 3) * 1.4 + (r > 6 ? 0.6 : 0);
        const x0 = cote > 0 ? x : -(x + w);
        const x1 = cote > 0 ? x + w : -x;
        out.push({ r, x0, x1, z, y0, h, p: 5.6, mur: MURS[(n * 7 + r) % MURS.length], toit: TOITS[n % TOITS.length], volet: VOLETS[(n * 3 + r) % VOLETS.length], gradins: special === "cafe" ? false : al(n * 9.7) > 0.35, special });
        x += w + 0.06;
        n++;
      }
    }
  }
  return out;
})();
/** La maison du narrateur et sa porte (façade sud, rangée 0). */
export const MAISON = MAISONS.find((m) => m.special === "maison")!;
export const PORTE: V3 = [(MAISON.x0 + MAISON.x1) / 2 + 0.9, 0, MAISON.z];
export const PERRON = { x: PORTE[0], z: MAISON.z + 3 * 0.6, l: 2.6, p: 0.6, h: 0.22 };
export const CAFE = MAISONS.find((m) => m.special === "cafe")!;
/** Terrasse du café : tables (x, z). */
export const TABLES: Array<[number, number]> = [[7.4, 6.4], [10.2, 6.2], [13.0, 6.6], [8.6, 9.0], [11.6, 9.2]];
/** Panneau municipal « RÈGLE N°10 » (place, à l'ouest de la tête du pont, face au sud) et « RÈGLE N°11 » (haut de la rue, face au sud). */
export const PANNEAU10: V3 = [-6.2, 0, 14.6];
export const RY_PANNEAU10 = 2.55;
export const PANNEAU11: V3 = [2.2, PENTE * (RUE.z0 + 50), -50];
/** Lanternes du pont : (x, z) des poteaux (sur les parapets). */
export const LANTERNES: Array<[number, number]> = [-1, 1].flatMap((s) => [16.6, 23.6, 26.6].map((z) => [s * (PONT.x - 0.2), z] as [number, number]));
/** Réverbères de la rue et de la place : (x, z) ; ils s'allument en remontant la rue, juste après le coucher du soleil. */
export const REVERBERES: Array<[number, number]> = [
  [-8.5, 13.6], [8.5, 14.4], [-15.5, 9.6], [15.8, 11.6], [3.9, 2.6], [-3.9, -4.4],
  ...[-11, -18, -25, -32, -39, -46, -53, -60].map((z, i) => [(i % 2 ? 1 : -1) * 3.9, z] as [number, number]),
  [-12, 25.6 + 2], [12, 25.6 + 2],
];
/** Le clocher, en haut de la rue (la cloche du soir). */
export const CLOCHER: V3 = [0, PENTE * (RUE.z0 + 72), -72];
/** Rive sud : rangée de maisons basses (façades vers le nord) en z = 37. */
export const RIVE_SUD = 37;

// ------------------------------------------------------------------ Positions clés (ville)
/** Sur le pont : la mère (au milieu), le fils (face à elle, côté place). */
export const PONT_ROSE: V3 = [0.35, yPont(21.2), 21.2];
export const PONT_SACHA: V3 = [-0.45, yPont(19.4), 19.4];
/** S1 : l'adolescent et sa mère (place, devant le panneau). */
export const ADO: V3 = [-0.8, 0, 9.8];
export const MERE_ADO: V3 = [1.6, 0, 8.2];

// ------------------------------------------------------------------ Intérieurs
export type Piece = { x: number; z: number; h: number };
/** Bibliothèque : centrée sur l'origine ; le mur des ombres est le mur nord (z = -z), une table de lecture et la lampe verte. */
export const BIBLIO: Piece = { x: 7.5, z: 6.0, h: 5.6 };
export const TABLE_B: V3 = [0.2, 0, -0.6];
export const MUR_OMBRES: V3 = [0.9, 2.75, -BIBLIO.z + 0.32];
/** Maison : cuisine (ouest), commode (mur nord, est), fenêtre au sud-est. */
export const MAISON_I: Piece = { x: 6.0, z: 5.0, h: 4.4 };
export const COMMODE: V3 = [2.6, 0, -4.35];
export const TABLE_M: V3 = [-2.6, 0, 2.0];

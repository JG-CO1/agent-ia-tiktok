/**
 * « Règle n°15 de la ville : quand tu as peur pour quelqu'un, une mèche de tes cheveux devient blanche » (meches) — le monde : constantes
 * et géométrie PURES (aucun DOM, aucun tsx ; lues par l'histoire, les plans, le dessin et les sons).
 * Une petite ville ORIGINALE au bord d'un LAC, en fin d'automne ensoleillé (rien à voir avec l'avenue givrée des arbres ni la ville de
 * montagne aux bougies) :
 *   - la PLACE pavée (|x| < 16, -12 < z < 13) : maisons à COLOMBAGES (crépi crème/ocre/rose, poutres brunes, toits de tuiles rouges ou
 *     d'ardoise) au nord et à l'ouest, panneau « RÈGLE N°15 : UNE PEUR = UNE MÈCHE BLANCHE », arrêt du BUS BLANC (abri), affiche
 *     « RÈGLE N°16 / DEMAIN » sur une façade, platanes aux feuilles cuivrées, feuilles mortes au sol ;
 *   - l'ÉCOLE en briques (à l'est) et sa COUR (mur bas, grand marronnier, APPENTIS au toit de tuiles où grimpe le narrateur, tas de feuilles) ;
 *   - le LAC au sud (glace bleutée, ponton de bois, eau libre au loin, rives et collines) ;
 *   - la RUELLE pavée qui MONTE au nord vers la COLLINE, où trône la MAISON DU CALME (blanche, volets blancs) ; à mi-pente, la maison du
 *     narrateur (sa chambre et sa salle de bains, avec fenêtres sur la colline) ;
 *   - la chambre de Sacha (décor à part, loin à l'est).
 * +x = est, +z = sud (vers le lac), y = haut. Avatars ≈ 2,9 u (enfants de 12 ans : × 0,8).
 */
export type V3 = [number, number, number];
export const PI = Math.PI;
export const al = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const ls = (x: number) => {
  const k = Math.min(1, Math.max(0, x));
  return k * k * (3 - 2 * k);
};

// ------------------------------------------------------------------ Sol : place plate, colline au nord, rive et lac au sud
export const PLACE = { x0: -16, x1: 16, z0: -12, z1: 13 };
/** Bord du quai (mur de pierre) ; au-delà, le lac. */
export const QUAI = 14.5;
export const EAU_Y = -0.9;
export const H_COLLINE = 17;
/** Pied de la colline (z) et sommet (z). */
export const COL_Z0 = -18;
export const COL_Z1 = -72;
/** Hauteur du sol (sans le lac) : plate sur la place, colline concave au nord (pente qui se raidit vers le sommet), plateau en haut. */
export function solY(x: number, z: number): number {
  if (z > COL_Z0) return 0;
  const u = Math.min(1, (COL_Z0 - z) / (COL_Z0 - COL_Z1));
  const lat = 1 - 0.35 * ls((Math.abs(x) - 60) / 50);
  return H_COLLINE * Math.pow(u, 1.6) * lat + (z < COL_Z1 ? Math.min(2.5, (COL_Z1 - z) * 0.06) : 0);
}
/** Pente de la ruelle (rad, autour de x) au point z (positive : ça monte vers le nord). */
export function penteRue(z: number): number {
  const a = solY(0, z + 0.5);
  const b = solY(0, z - 0.5);
  return Math.atan2(b - a, 1);
}
/** Ruelle de la colline : |x| < RUE_L, de z = -12 au plateau. */
export const RUE_L = 3.2;

// ------------------------------------------------------------------ Maisons à colombages
export type Maison = { id: number; cx: number; cz: number; ry: number; w: number; p: number; h: number; y0: number; crepi: string; poutre: string; toit: string; volet: string; porte: string; etages: number; detail: boolean };
export const CREPIS = ["#EADBBE", "#E8C9A0", "#E7B8A6", "#DCC9A2", "#F0E2C8", "#D9B98C", "#E9CFC0", "#D6C2A6"];
export const POUTRES = ["#5A3A24", "#4A2E1E", "#6A4428", "#3E2A1E"];
export const TUILES = ["#B4462E", "#A83E2A", "#C0553A", "#9A3826", "#5A5A64"];
export const VOLETS = ["#3E6A5A", "#7A2E2A", "#3A5A84", "#6A7A3A", "#8A5A2A"];
export const PORTES = ["#5A3420", "#2E4A3A", "#6A2A26", "#3A3E5A"];
let nId = 0;
function maison(cx: number, cz: number, ry: number, w: number, p: number, h: number, g: number, detail = true, y0?: number): Maison {
  return {
    id: nId++,
    cx,
    cz,
    ry,
    w,
    p,
    h,
    y0: y0 ?? solY(cx, cz),
    crepi: CREPIS[g % CREPIS.length],
    poutre: POUTRES[(g * 3) % POUTRES.length],
    toit: TUILES[(g * 7) % TUILES.length],
    volet: VOLETS[(g * 5) % VOLETS.length],
    porte: PORTES[g % PORTES.length],
    etages: h > 7.5 ? 3 : 2,
    detail,
  };
}
/** Les maisons : ry = 0 → façade vers +z (sud) ; ry = π/2 → façade vers +x (est). (cx, cz) = milieu de la FAÇADE. */
export const MAISONS: Maison[] = (() => {
  const out: Maison[] = [];
  // rangée nord de la place (façades vers le sud), trouée au milieu par la ruelle
  const nord: Array<[number, number, number]> = [[-27, 7.5, 8.4], [-19.4, 7.0, 7.2], [-12.0, 7.2, 9.0], [-6.2, 4.4, 7.6], [6.4, 4.8, 8.2], [12.4, 6.6, 9.4], [19.6, 7.4, 7.6]];
  nord.forEach(([x, w, h], i) => out.push(maison(x, PLACE.z0 - 2, 0, w, 8, h, i + 1)));
  // rangée ouest (façades vers l'est)
  const ouest: Array<[number, number, number]> = [[-8.5, 7.0, 8.0], [-1.0, 6.4, 7.2], [6.0, 6.6, 8.8]];
  ouest.forEach(([z, w, h], i) => out.push(maison(PLACE.x0 - 2.5, z, PI / 2, w, 8, h, i + 11)));
  // au bord du lac, à l'ouest (façades vers l'est, pieds dans l'eau du quai)
  out.push(maison(-25, 11.5, PI / 2, 6, 7, 7.4, 17));
  // maisons sur la pente de la colline, de part et d'autre de la ruelle (façades vers le sud)
  const pente: Array<[number, number, number, number]> = [[-9.5, -24, 6.4, 7.0], [9.0, -23, 6.8, 7.6], [10.0, -33, 6.2, 7.0], [-20, -30, 7.0, 7.4], [20, -28, 7.4, 7.8], [-21, -44, 6.6, 7.0], [11, -45, 6.4, 7.2], [26, -40, 7.0, 7.4], [-30, -22, 7.0, 7.8], [31, -24, 7.0, 7.6]];
  pente.forEach(([x, z, w, h], i) => out.push(maison(x, z, 0, w, 7, h, i + 21, false, solY(x, z) - 0.2)));
  return out;
})();

// ------------------------------------------------------------------ La place : panneau, abri de bus, affiche, platanes
/** Panneau « RÈGLE N°15 » (pied), tourné vers le sud-est. */
export const PANNEAU15: V3 = [-9.0, 0, 1.5];
export const RY_PANNEAU15 = 0.6;
export const H_PANNEAU = 2.4;
/** Affiche « RÈGLE N°16 / DEMAIN » collée sur la façade nord (milieu), vers le sud. */
export const AFFICHE16: V3 = [-12.0, 4.6, PLACE.z0 - 2 + 0.55];
export const AFF_L = 2.6;
/** Arrêt du bus blanc : le bus se gare en x = 0 (axe nord-sud), avant vers le nord ; l'abri à l'est. */
export const ARRET: V3 = [0, 0, 3.0];
export const ABRI: V3 = [5.4, 0, 7.6];
export const BUS_L = 9.4;
export const BUS_W = 2.7;
export const BUS_H = 3.1;
/** Platanes de la place (feuillage cuivré). */
export const PLATANES: V3[] = [[-12.5, 0, 9.5], [10.5, 0, 10.0], [-14.6, 0, 1.2], [12.5, 0, -7.5]];
/** Fontaine. */
export const FONTAINE: V3 = [-5.4, 0, -6.0];
/** Réverbères de la place. */
export const REVERBERES: V3[] = [[-9.5, 0, 12.0], [8.0, 0, 12.5], [-3.6, 0, -9.0], [3.6, 0, -9.0], [-3.6, solY(0, -30), -30], [3.6, solY(0, -44), -44]];
export const H_REV = 4.3;

// ------------------------------------------------------------------ L'école et sa cour (à l'est)
export const ECOLE = { x0: 29, x1: 43, z0: -12, z1: 6, h: 7.8 };
export const COUR = { x0: 17, x1: 29, z0: -12, z1: 12 };
/** Appentis de la cour (le « toit ») : murs à 3,0, toit de tuiles qui descend vers le sud (3,7 → 3,2). */
export const APPENTIS = { x0: 18.2, x1: 25.0, z0: 6.6, z1: 11.4, hN: 3.9, hS: 3.3 };
export const toitAppentis = (z: number) => APPENTIS.hS + ((APPENTIS.z1 - z) / (APPENTIS.z1 - APPENTIS.z0)) * (APPENTIS.hN - APPENTIS.hS) + 0.12;
/** Tas de feuilles au pied de l'appentis (côté nord). */
export const TAS: V3 = [21.4, 0, 4.4];
export const MARRONNIER: V3 = [26.0, 0, -6.0];
/** Panier de basket ? non : un préau, des bancs ; la cloche de l'école dans son clocheton. */
export const CLOCHE: V3 = [(ECOLE.x0 + ECOLE.x1) / 2, ECOLE.h + 3.4, (ECOLE.z0 + ECOLE.z1) / 2];

// ------------------------------------------------------------------ Le lac
export const PONTON = { x: -9.0, z0: 13.0, z1: 27.0, l: 2.2 };
/** Glace : du quai jusqu'à z = 78 ; au-delà, l'eau libre. */
export const GLACE_Z1 = 78;
/** Traversée du lac gelé (scène 3) : de la pointe du ponton vers l'est. */
export const TRAVERSEE: Array<[number, number]> = [[-7.6, 28.5], [6.0, 31.0]];

// ------------------------------------------------------------------ La colline : la ruelle, la Maison du Calme, la maison du narrateur
export const CALME: V3 = [0, solY(0, -84), -84];
export const CALME_W = 18;
export const CALME_P = 10;
export const CALME_H = 9.4;
/** Départ de la descente à vélo (haut de la ruelle) et arrivée (sur la place). */
export const VELO_A: V3 = [0.8, solY(0.8, -46), -46];
export const VELO_B: V3 = [1.2, 0, -4.5];
/** Maison du narrateur : sur la pente, à l'ouest de la ruelle, façade au sud ; les pièces de l'étage ont leurs fenêtres au NORD (colline). */
export const NARR = { cx: -9.0, cz: -36.5, w: 10.0, p: 6.0, h1: 3.2, h2: 3.2 };
export const NARR_Y = solY(NARR.cx, NARR.cz + 1) - 0.1;
/** Sol de l'étage (monde). */
export const ETAGE_Y = NARR_Y + 0.4 + NARR.h1 + 0.25;
/** Chambre (moitié ouest) et salle de bains (moitié est) : centres des pièces (monde, au sol de l'étage). */
export const CHAMBRE_N: V3 = [NARR.cx - 2.5, ETAGE_Y, NARR.cz - NARR.p / 2];
export const SDB: V3 = [NARR.cx + 2.5, ETAGE_Y, NARR.cz - NARR.p / 2];
/** Fenêtres nord (centre de l'ouverture, monde). */
export const FEN_CHAMBRE: V3 = [CHAMBRE_N[0], ETAGE_Y + 1.7, NARR.cz - NARR.p + 0.1];
export const FEN_SDB: V3 = [SDB[0] + 0.4, ETAGE_Y + 2.05, NARR.cz - NARR.p + 0.1];
/** Miroir de la salle de bains : sur le mur sud intérieur, au-dessus du lavabo. */
export const MIROIR: V3 = [SDB[0] - 0.2, ETAGE_Y + 2.05, NARR.cz - 0.22];

// ------------------------------------------------------------------ La chambre de Sacha (décor à part, loin à l'est)
export const SACHA = { cx: 300, cz: 0, w: 7.0, p: 6.0, h: 3.3 };
/** Bureau sous la fenêtre (mur nord), le long de z (le narrateur s'y assoit face à l'ouest) ; lampe ; lit au nord-est ; porte au mur sud-est. */
export const BUREAU: V3 = [SACHA.cx - 0.6, 0, SACHA.cz - SACHA.p / 2 + 0.75];
export const H_BUREAU = 1.15;
export const LAMPE: V3 = [BUREAU[0] - 0.25, H_BUREAU + 0.95, BUREAU[2] - 0.5];
export const CARNET: V3 = [BUREAU[0] - 0.15, H_BUREAU + 0.06, BUREAU[2] + 0.12];
export const PORTE_S: V3 = [SACHA.cx + 2.3, 0, SACHA.cz + SACHA.p / 2];

/** Normalise un vecteur. */
export const nrm = (v: V3): V3 => {
  const n = Math.hypot(...v) || 1;
  return [v[0] / n, v[1] / n, v[2] / n];
};

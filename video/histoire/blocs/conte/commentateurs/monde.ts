/**
 * « Dans ma ville, deux commentateurs sportifs commentent toute ma vie… » (humour, lot 33 C) — constantes du monde DIRECT-LES-BAINS.
 * Fichier PUR (aucun DOM) : partagé par l'histoire, les plans, le décor et les sons.
 *
 * LA RUE (origine) : une rue pastel traitée comme un STADE. x = d'ouest (−) en est (+) ; façades nord à z = NORD (tournées vers +z),
 * façades sud à z = SUD ; la chaussée est une PELOUSE rayée à lignes blanches (z ∈ ROUTE) ; quatre mâts de projecteurs, des fanions.
 *  - x ≈ −30 : le grand ESCALIER (chute de Jacky), ses deux tribunes, la table de Norbert et Clémence (S9) ;
 *  - x ≈ −11 : la maison de CLÉMENCE, son muret, ses fleurs, le BUISSON des commentateurs (S6) ;
 *  - x ≈ −4 : l'endroit où Norbert craque et lance son papier ; x ≈ +6 : la POUBELLE, dix mètres plus loin (S7, S8) ;
 *  - x ≈ +22 : l'ABRIBUS (la table est sur son toit) et le bus (S4).
 * Trois intérieurs à part (z ≈ −200) : la CHAMBRE (S1), la CUISINE (S3), les TOILETTES (S5). Leurs murs s'effacent côté caméra.
 */
export type V3 = [number, number, number];

export const NORD = -14;
export const SUD = 17;
export const OUEST = -46;
export const EST = 46;
export const ROUTE = { z0: 2.2, z1: 8.8 };
export type Maison = { x0: number; x1: number; h: number; c: string; porte: number; pc: string; sansRdc?: boolean };
export const MAISONS_N: Maison[] = [
  { x0: -46, x1: -36.5, h: 9.5, c: "#FFB98A", porte: -41, pc: "#C85A2A" },
  { x0: -36, x1: -24, h: 10.5, c: "#C9B8FF", porte: -30, pc: "#6A4AC8", sansRdc: true }, // l'escalier
  { x0: -23.5, x1: -16.5, h: 8.5, c: "#FFE9A8", porte: -20, pc: "#3A8A5A" },
  { x0: -16, x1: -6, h: 9.5, c: "#FFA6C4", porte: -11, pc: "#3AA878" }, // Clémence
  { x0: -5.5, x1: 3.5, h: 10.5, c: "#9FE6CC", porte: -1, pc: "#E8703A" },
  { x0: 4, x1: 13, h: 9.0, c: "#FFDF7A", porte: 8.5, pc: "#3A6AC8" },
  { x0: 13.5, x1: 22.5, h: 10.5, c: "#9AD8FF", porte: 18, pc: "#E83A6A" },
  { x0: 23, x1: 33, h: 9.0, c: "#FFC0A0", porte: 28, pc: "#2E8A6A" },
  { x0: 33.5, x1: 46, h: 10.0, c: "#C4EFA8", porte: 40, pc: "#8A3AC8" },
];
export const MAISONS_S: Maison[] = [
  { x0: -46, x1: -35, h: 9.0, c: "#9AD8FF", porte: -40, pc: "#E83A6A" },
  { x0: -34.5, x1: -25, h: 10.0, c: "#FFE9A8", porte: -30, pc: "#3A7AC8" },
  { x0: -24.5, x1: -15, h: 9.0, c: "#9FE6CC", porte: -20, pc: "#FF7A3A" },
  { x0: -14.5, x1: -5, h: 10.5, c: "#C9B8FF", porte: -10, pc: "#FFD23A" },
  { x0: -4.5, x1: 5, h: 9.0, c: "#FFB98A", porte: 0, pc: "#2A6AC8" },
  { x0: 5.5, x1: 15, h: 10.0, c: "#FFA6C4", porte: 10, pc: "#3AA878" },
  { x0: 15.5, x1: 25, h: 9.0, c: "#C4EFA8", porte: 20, pc: "#C83A5A" },
  { x0: 25.5, x1: 35, h: 10.5, c: "#FFDF7A", porte: 30, pc: "#3A8A3A" },
  { x0: 35.5, x1: 46, h: 9.5, c: "#C9B8FF", porte: 40, pc: "#FF7A3A" },
];
/** Centres des fenêtres d'une façade (mêmes calculs pour le décor et pour les supporters accoudés). `e` = étage. */
export function fenetres(m: Maison): Array<{ x: number; y: number; e: number }> {
  const l = m.x1 - m.x0;
  const n = Math.max(1, Math.floor(l / 3.0));
  const pas = l / n;
  const etages = Math.max(1, Math.floor((m.h - 1.5) / 3.0));
  const out: Array<{ x: number; y: number; e: number }> = [];
  for (let e = 0; e < etages; e++)
    for (let i = 0; i < n; i++) {
      const x = m.x0 + (i + 0.5) * pas;
      if (e === 0 && (m.sansRdc || Math.abs(x - m.porte) < 1.7)) continue;
      out.push({ x, y: 2.1 + e * 3.0, e });
    }
  return out;
}
export const PORTE = { l: 1.8, h: 3.0 };
/** La table des commentateurs (repère : milieu, au sol ; avant vers +z) : largeur, profondeur, dessus. */
export const TABLE = { l: 3.3, p: 0.95, h: 1.12 };

// ------------------------------------------------------------------ La rue
/** Le jardin de Clémence : muret (z), deux tronçons, hauteur ; elle monte dessus en S8. */
export const MURET = { z: -7.8, h: 0.95, p: 0.7, x0: -15.6, x1: -7.0 };
export const CLEM_ARROSE: V3 = [-7.5, 0, -5.4];
export const CLEM_MURET: V3 = [-8.4, MURET.h, -7.8];
/** Le BUISSON (centre au sol). */
export const BUISSON: V3 = [-5.2, 0, -9.0];
/** Norbert, face à Clémence puis pour le craquage et le lancer. */
export const NORB_CLEM: V3 = [-4.2, 0, -5.0];
/** La POUBELLE (conteneur) : centre au sol, dimensions ; dix mètres à l'est de Norbert. */
export const POUBELLE: V3 = [6.0, 0, -5.0];
export const BAC = { l: 2.6, p: 1.5, h: 1.35 };
/** L'ABRIBUS : centre au sol, largeur, profondeur, dessus du toit. */
export const ABRI = { c: [22, 0, -2.2] as V3, l: 4.6, p: 2.4, h: 2.95 };
export const VOIE_BUS = 4.1;
export const BUS = { l: 9.2, larg: 2.7, h: 3.7 };
/** L'ESCALIER : axe x, haut (y, z), marches vers +z ; le gros coussin en bas. */
export const ESC = { x: -30, l: 4.2, n: 8, dh: 0.3, dz: 0.6, z0: -11.6 };
export const ESC_Y = ESC.n * ESC.dh;
export const COUSSIN: V3 = [-30, 0, -5.3];
/** La table de Norbert et Clémence (S9). */
export const TABLE9: V3 = [-26.2, 0, -3.6];
export const RY9 = -0.35;
/** Tribunes de chaque côté de l'escalier : x du milieu, largeur, 3 rangs. */
export const TRIBUNES = [
  { x: -34.4, l: 4.2 },
  { x: -25.6, l: 4.2 },
];
/** Mâts de projecteurs (x, z). */
export const MATS: Array<[number, number]> = [
  [-38, -11.6],
  [-18, 13.4],
  [14, -11.6],
  [34, 13.4],
];

// ------------------------------------------------------------------ Les intérieurs (origines ; bornes locales)
export type Piece = { o: V3; x0: number; x1: number; z0: number; z1: number; h: number };
export const CHAMBRE: Piece = { o: [0, 0, -200], x0: -5.5, x1: 5.5, z0: -5.5, z1: 6.5, h: 6.2 };
export const CUISINE: Piece = { o: [60, 0, -200], x0: -5.5, x1: 5.5, z0: -5.5, z1: 7, h: 7.2 };
export const TOILETTES: Piece = { o: [120, 0, -200], x0: -4.5, x1: 4.5, z0: -4.5, z1: 7, h: 6.0 };
export const dans = (q: Piece, x: number, y: number, z: number): V3 => [q.o[0] + x, q.o[1] + y, q.o[2] + z];
/** Le lit : tête au nord ; assise. */
export const LIT = { x: 0, z0: -5.2, z1: -0.6, h: 0.75, l: 2.8 };
/** Cuisine : guéridon du grille-pain, frigo (la table est DESSUS), point de chute de la tartine. */
export const GUERIDON = { x: -2.4, z: -2.4, h: 1.15 };
export const FRIGO = { x: 1.9, z: -4.2, l: 3.0, p: 1.7, h: 1.95 };
export const CHUTE: [number, number] = [-1.15, -1.2];
/** Toilettes : la porte (plan z), dimensions. */
export const CABINE = { z: -1.4, l: 3.4, h: 2.75 };

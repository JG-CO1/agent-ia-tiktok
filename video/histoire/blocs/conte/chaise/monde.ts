/**
 * « Règle n°18 : la chaise vide » (chaise) — géographie. Un bourg de montagne au début de l'hiver, en blocs (1 u ≈ 0,6 m ; adulte ≈ 2,9 u).
 * La rue suit l'axe x ; les maisons du nord ouvrent leur grande BAIE sur la rue (façades à z = FAC_N, tournées vers +z) : on voit chaque salle
 * à manger et sa chaise bleue vide. La dernière maison, à l'est, est l'atelier-cuisine de Basile. Puis la place (sapin, boulangerie, école).
 * Fichier PUR (aucun DOM).
 */
export type V3 = [number, number, number];
export const al = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
export const nrm = (v: V3): V3 => {
  const n = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / n, v[1] / n, v[2] / n];
};

export const FAC_N = -5;
export const FAC_S = 8.4;
export const FOV_MINI = 47.5;
/** Hauteur de la chaussée (les trottoirs et les sols des maisons sont à y = 0). */
export const Y_RUE = -0.1;
export const RUE_Z: [number, number] = [-2.9, 5.6];
export const solY = (x: number, z: number) => (z > RUE_Z[0] && z < RUE_Z[1] && x < 30 ? Y_RUE : 0);

export type Maison = { id: string; cx: number; w: number; p: number; h: number; mur: string; volet: string; toit: string; papier: string; noms: string[]; porte: [number, number]; baie: [number, number]; pCoul: string };
const M = (id: string, cx: number, h: number, mur: string, volet: string, toit: string, papier: string, noms: string[], pCoul: string): Maison => ({ id, cx, w: 7.4, p: 6.8, h, mur, volet, toit, papier, noms, porte: [-3.15, -1.75], baie: [-1.35, 3.15], pCoul });
export const MAISONS: Maison[] = [
  M("m0", -26, 6.4, "#D9A05A", "#3E6B4E", "#7A3E2E", "#F0DDBE", ["ROSE", "ADAM"], "#5A3A24"),
  M("m1", -18, 6.0, "#C8573E", "#F0E2C4", "#5A3A30", "#EBD9C0", ["LÉA", "HUGO", "MAX"], "#3E6B4E"),
  M("facteur", -10, 6.6, "#E8C878", "#A33A34", "#7A3E2E", "#E6D2AE", ["ANATOLE"], "#2E5A7A"),
  M("voyageur", -2, 6.1, "#E9DFCB", "#4A7A6A", "#6A3428", "#F2DFC0", ["INÈS", "PAUL", "TOM"], "#A33A34"),
  M("m4", 6, 6.5, "#B9714E", "#F0E2C4", "#5A3A30", "#EAD7BC", ["NOUR", "SAMI"], "#6A4A2E"),
  M("m5", 14, 6.2, "#E2B25E", "#7A3A5A", "#7A3E2E", "#F0DDBE", ["ALMA", "LÉO", "ZOÉ"], "#4A7A6A"),
];
export const VOY = 3;
export const FACT = 2;
/** La maison de Basile : bardage de bois, plus large ; porte à droite (près de la chaise de Sacha). */
export const BAS: Maison = { id: "basile", cx: 24, w: 10, p: 9.2, h: 6.6, mur: "#9A683E", volet: "#5A7A4A", toit: "#54362A", papier: "#C99C68", noms: ["BASILE", "SACHA"], porte: [2.9, 4.4], baie: [-4.6, 2.5], pCoul: "#5A7A4A" };
export const H_BAIE = 3.35;
export const H_PLAF = 3.9;
/** Boîte aux lettres : poteau sur le trottoir, à droite de la façade. */
export const boiteDe = (m: Maison): V3 => [m.cx + m.w / 2 + (m.id === "basile" ? 0.5 : 0.3), 0, FAC_N + 1.35];
export const H_BOITE = 1.72;

// ------------------------------------------------------------------ Salles à manger (repère local : x relatif au centre de la maison)
export const TABLE_L: V3 = [1.0, 0, -8.35];
export const TABLE_D: [number, number] = [2.5, 1.35];
export const H_TABLE = 1.05;
export const H_ASSISE = 0.45;
export type Siege = { x: number; z: number; ry: number };
export const SIEGES_L: Siege[] = [{ x: 0.35, z: -9.5, ry: 0 }, { x: 1.65, z: -9.5, ry: 0 }, { x: 2.72, z: -8.35, ry: -Math.PI / 2 + 0.25 }];
/** La chaise bleue vide : au bout de la table, bien visible depuis la rue. */
export const BLEUE_L: Siege = { x: -0.85, z: -7.95, ry: Math.PI / 2 - 0.38 };

// ------------------------------------------------------------------ Atelier-cuisine de Basile (coordonnées du monde)
export const TB: V3 = [24, 0, -9.6];
export const R_TB = 1.15;
export const CB: Siege = { x: 22.3, z: -9.75, ry: Math.PI / 2 - 0.32 };
export const CS: Siege = { x: 25.7, z: -9.75, ry: -Math.PI / 2 + 0.32 };
/** La troisième chaise (bleue), dos à la rue : on la voit par la baie. */
export const C3: Siege = { x: 24.0, z: -7.75, ry: Math.PI + 0.3 };
export const ETABLI: V3 = [19.85, 0, -10.2];
export const POELE: V3 = [27.9, 0, -13.1];
export const FAUTEUIL: Siege = { x: 21.3, z: -12.7, ry: 0.35 };
/** S7-S8 : assis par terre, la chaise debout derrière eux, dossier vers nous. */
export const SOL_B: V3 = [24.9, 0, -7.4];
export const SOL_S: V3 = [26.75, 0, -7.4];
export const CHAISE_SOL: Siege = { x: 25.82, z: -8.45, ry: 0 };
/** S8 : la chaise que Basile repeint en marron. */
export const CHAISE_NUIT: Siege = { x: 24.6, z: -7.6, ry: 0.5 };

// ------------------------------------------------------------------ Place
export const SAPIN: V3 = [38.2, 0, -7.2];
export const PANNEAU: V3 = [33.4, 0, -4.7];
export const L_PAN = 3.0;
export const H_PAN = 3.4;
export const ECOLE_X = 53;
export const COUR: V3 = [45, 0, 0.6];
export const CHAISE_PLACE: Siege = { x: 35.7, z: -2.2, ry: -0.35 };
/** S3 : les chaises que l'on peint, dehors. */
export const PEINTES: Siege[] = [{ x: 0.3, z: 0.6, ry: 0.55 }, { x: 2.5, z: 0.1, ry: -0.35 }];

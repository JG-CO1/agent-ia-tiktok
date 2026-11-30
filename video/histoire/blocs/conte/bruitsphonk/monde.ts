/**
 * « Bruits phonk » — décors fixes en blocs (ombrage cuit par face) et colonnes d'égaliseur (données animées dans Decor).
 * Deux lieux éloignés de plus de 400 unités (Decor n'affiche que celui où se trouve la caméra) :
 *   RUE      (0, 0, 0)     la rue néon, axe z : immeubles couverts d'égaliseurs de part et d'autre (façades à |x| = 11), enceintes
 *                          géantes, voitures, trottoirs ; elle se termine à z = -32 sur un mur noir percé de la porte blanche.
 *   CHAMBRE  (-600, 0, 0)  la chambre d'hôpital : lit au fond (tête contre z = -7), moniteur, perfusion, rideau, fenêtre, porte à z = +7.
 * Repères : un adulte mesure ≈ 3 unités.
 */
import * as THREE from "three";
import { Batisseur, type V3 } from "../../geo";

export const RUE: V3 = [0, 0, 0];
export const CHAMBRE: V3 = [-600, 0, 0];

export const ROUTE = 6.5; // demi-largeur de la chaussée
export const FACADE = 11; // plan des façades (|x|)
export const PROF = 16; // profondeur des immeubles
export const Z_FOND = -32; // mur du fond (porte blanche)
export const Z_LOIN = 130;
export const PORTE_W = 4.4;
export const PORTE_H = 7.0;

const alea = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ------------------------------------------------------------------ Immeubles et colonnes d'égaliseur
export type Immeuble = { z0: number; z1: number; h: number; mur: string; pal: number };
export const GAUCHE: Immeuble[] = [
  { z0: -32, z1: -17, h: 22, mur: "#1D1038", pal: 3 },
  { z0: -17, z1: 1, h: 28, mur: "#25114A", pal: 0 },
  { z0: 1, z1: 15, h: 24, mur: "#160C2E", pal: 1 },
  { z0: 15, z1: 33, h: 34, mur: "#2B1450", pal: 2 },
  { z0: 33, z1: 47, h: 22, mur: "#1A0F36", pal: 0 },
  { z0: 47, z1: 65, h: 30, mur: "#25114A", pal: 3 },
  { z0: 65, z1: 81, h: 26, mur: "#1D1038", pal: 1 },
  { z0: 81, z1: 101, h: 36, mur: "#160C2E", pal: 2 },
  { z0: 101, z1: 132, h: 30, mur: "#2B1450", pal: 0 },
];
export const DROITE: Immeuble[] = [
  { z0: -32, z1: -15, h: 24, mur: "#25114A", pal: 1 },
  { z0: -15, z1: 3, h: 30, mur: "#1D1038", pal: 3 },
  { z0: 3, z1: 21, h: 22, mur: "#2B1450", pal: 0 },
  { z0: 21, z1: 35, h: 32, mur: "#160C2E", pal: 2 },
  { z0: 35, z1: 53, h: 26, mur: "#25114A", pal: 1 },
  { z0: 53, z1: 67, h: 36, mur: "#1A0F36", pal: 3 },
  { z0: 67, z1: 85, h: 24, mur: "#2B1450", pal: 0 },
  { z0: 85, z1: 105, h: 34, mur: "#1D1038", pal: 2 },
  { z0: 105, z1: 132, h: 28, mur: "#160C2E", pal: 1 },
];

export const NS = 9; // segments par colonne
export const SEG_P = 1.3; // pas vertical
export const SEG_H = 1.02;
export const EQ_Y0 = 4.2; // bas du panneau d'égaliseur
export const COL_P = 1.8; // pas des colonnes

export type Colonne = { x: number; z: number; /** axe de la façade : "x" (façade latérale) ou "z" (mur du fond) */ axe: "x" | "z"; sens: 1 | -1; w: number; pal: number; f: number; ph: number; sp: number; id: number; /** abscisse relative (0 = loin derrière, 1 = au fond) pour la vague d'extinction */ cote: "g" | "d" | "f" };

function colonnesDe(liste: Immeuble[], cote: "g" | "d", id0: number): Colonne[] {
  const out: Colonne[] = [];
  let id = id0;
  for (const im of liste) {
    const n = Math.floor((im.z1 - im.z0 - 2.4) / COL_P);
    const zc0 = (im.z0 + im.z1) / 2 - ((n - 1) * COL_P) / 2;
    for (let i = 0; i < n; i++) {
      const s = cote === "g" ? -1 : 1;
      out.push({ x: s * (FACADE - 0.45), z: zc0 + i * COL_P, axe: "x", sens: (cote === "g" ? 1 : -1) as 1 | -1, w: COL_P * 0.74, pal: im.pal, f: alea(id * 3 + 1), ph: alea(id * 5 + 2) * 6.28, sp: 1.1 + alea(id * 7 + 3) * 1.6, id, cote });
      id++;
    }
  }
  return out;
}
export const COL_G = colonnesDe(GAUCHE, "g", 0);
export const COL_D = colonnesDe(DROITE, "d", 1000);
/** colonnes du mur du fond, de part et d'autre de la porte */
export const COL_F: Colonne[] = (() => {
  const out: Colonne[] = [];
  let id = 2000;
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
    out.push({ x: s * (4.7 + i * COL_P), z: Z_FOND + 0.45, axe: "z", sens: 1, w: COL_P * 0.74, pal: s < 0 ? 0 : 1, f: alea(id * 3 + 1), ph: alea(id * 5 + 2) * 6.28, sp: 1.2 + alea(id * 7 + 3) * 1.5, id, cote: "f" });
    id++;
  }
  return out;
})();
export const COLONNES: Colonne[] = [...COL_G, ...COL_D, ...COL_F];

/** Palettes des segments (du bas vers le haut) : cyan acide / magenta / rouge sang / blanc chaud. */
export const PALETTES: string[][] = [
  ["#19E6FF", "#19E6FF", "#19E6FF", "#19E6FF", "#FF2BD6", "#FF2BD6", "#FF2BD6", "#FF2D3A", "#FF2D3A"],
  ["#9B5CFF", "#9B5CFF", "#9B5CFF", "#FF2BD6", "#FF2BD6", "#FF2BD6", "#FF2BD6", "#FFD0F4", "#FFFFFF"],
  ["#FF2D3A", "#FF2D3A", "#FF2D3A", "#FF2D3A", "#FF2BD6", "#FF2BD6", "#9B5CFF", "#FFD0F4", "#FFFFFF"],
  ["#2BFFE0", "#2BFFE0", "#19E6FF", "#19E6FF", "#19E6FF", "#9B5CFF", "#9B5CFF", "#FF2BD6", "#FFFFFF"],
];

// ------------------------------------------------------------------ Éléments de la rue
export const ENCEINTES: Array<{ x: number; z: number; cote: -1 | 1 }> = [
  { x: -9.3, z: 18, cote: -1 },
  { x: 9.3, z: 8, cote: 1 },
  { x: -9.3, z: -12, cote: -1 },
  { x: 9.3, z: 40, cote: 1 },
  { x: -9.3, z: 58, cote: -1 },
];
export const LAMPES: V3[] = [];
for (let z = -22; z < 120; z += 17) {
  LAMPES.push([-ROUTE - 0.4, 0, z + 2]);
  LAMPES.push([ROUTE + 0.4, 0, z - 6]);
}
/** portes de bâtiments (où les voisins rentrent) : z de la porte, côté */
export const PORTES_IMM: Array<{ z: number; cote: -1 | 1 }> = [
  { z: -26, cote: -1 },
  { z: -8, cote: -1 },
  { z: 8, cote: -1 },
  { z: 24, cote: -1 },
  { z: -22, cote: 1 },
  { z: -5, cote: 1 },
  { z: 12, cote: 1 },
  { z: 28, cote: 1 },
  { z: 44, cote: 1 },
  { z: 40, cote: -1 },
];
export const VOITURES_GARES: Array<{ x: number; z: number; ry: number; c: string }> = [
  { x: -4.9, z: -3, ry: 0, c: "#3A1F6E" },
  { x: -4.9, z: 30, ry: 0, c: "#14283F" },
  { x: 4.9, z: 26, ry: Math.PI, c: "#5A1030" },
  { x: -4.9, z: 66, ry: 0, c: "#1F1F2E" },
  { x: 4.9, z: 60, ry: Math.PI, c: "#2A1B5E" },
];
export const NEONS: Array<{ x: number; y: number; z: number; texte: string; cote: -1 | 1; w: number; h: number; c1: string; c2: string }> = [
  { x: 10.3, y: 20, z: 22, texte: "PHONK", cote: 1, w: 9, h: 3.4, c1: "#FF2BD6", c2: "#19E6FF" },
  { x: -10.3, y: 22, z: 3, texte: "808", cote: -1, w: 6.4, h: 3.4, c1: "#FF2D3A", c2: "#FF9AA2" },
  { x: -10.3, y: 24, z: 40, texte: "BASS", cote: -1, w: 7, h: 3.2, c1: "#19E6FF", c2: "#FFFFFF" },
  { x: 10.3, y: 24, z: -6, texte: "KICK", cote: 1, w: 7, h: 3.2, c1: "#9B5CFF", c2: "#FFD0F4" },
];

// ------------------------------------------------------------------ Boîtes
const ext = (b: Batisseur, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: string, lum = 1) => b.boite([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [x1 - x0, y1 - y0, z1 - z0], c, undefined, lum);

function immeuble(b: Batisseur, s: -1 | 1, im: Immeuble, k: number) {
  const L = im.z1 - im.z0;
  const xc = s * (FACADE + PROF / 2);
  const zc = (im.z0 + im.z1) / 2;
  // corps
  b.boite([xc, im.h / 2, zc], [PROF, im.h, L - 0.2], im.mur);
  // pilastres entre immeubles (plus clairs)
  b.boite([s * (FACADE - 0.15), im.h / 2, im.z0 + 0.1], [0.5, im.h, 0.5], "#3B2468");
  // panneau noir derrière les égaliseurs
  const yTop = EQ_Y0 + NS * SEG_P + 0.4;
  b.boite([s * (FACADE - 0.12), (EQ_Y0 - 0.3 + yTop) / 2, zc], [0.28, yTop - EQ_Y0 + 0.3, L - 1.4], "#06030E");
  // cadre lumineux du panneau
  const c0 = PALETTES[im.pal][1];
  b.boite([s * (FACADE - 0.3), EQ_Y0 - 0.34, zc], [0.2, 0.1, L - 1.2], c0, undefined, 1.6);
  b.boite([s * (FACADE - 0.3), yTop + 0.04, zc], [0.2, 0.1, L - 1.2], c0, undefined, 1.6);
  // rez-de-chaussée : vitrine noire, enseigne lumineuse, rideau métallique
  ext(b, s > 0 ? FACADE - 0.3 : -FACADE - 0.0, s > 0 ? FACADE : -FACADE + 0.3, 0.3, EQ_Y0 - 0.5, im.z0 + 0.8, im.z1 - 0.8, "#0A0614");
  b.boite([s * (FACADE - 0.35), 1.0, zc], [0.1, 0.14, L - 3], PALETTES[(im.pal + 2) % 4][0], undefined, 1.7);
  // fenêtres au-dessus du panneau
  const nz = Math.floor((L - 2) / 3.2);
  const z00 = zc - ((nz - 1) * 3.2) / 2;
  for (let r = 0; ; r++) {
    const y = yTop + 1.6 + r * 3.4;
    if (y > im.h - 1.2) break;
    for (let i = 0; i < nz; i++) {
      const al = alea(k * 91 + r * 17 + i * 5 + (s > 0 ? 3 : 0));
      const lit = al < 0.3;
      const cc = lit ? (al < 0.12 ? "#FFB86B" : al < 0.2 ? "#C084FF" : "#6CE4FF") : "#0B0716";
      b.boite([s * (FACADE - 0.1), y, z00 + i * 3.2], [0.16, 1.9, 1.5], cc, undefined, lit ? 1.5 : 1);
    }
  }
  // couronnement : liseré néon et petits blocs techniques
  b.boite([s * (FACADE - 0.1), im.h + 0.12, zc], [0.4, 0.28, L - 0.4], PALETTES[im.pal][4], undefined, 1.8);
  for (let i = 0; i < 3; i++) b.boite([s * (FACADE + 3 + alea(k + i) * 8), im.h + 0.9, zc + (alea(k * 3 + i) - 0.5) * (L - 5)], [2.2, 1.8, 2.2], "#120A24");
}

function porteImm(b: Batisseur, s: -1 | 1, z: number, c: string) {
  // porte noire, cadre néon, petit perron
  b.boite([s * (FACADE - 0.36), 1.95, z], [0.1, 3.5, 2.5], "#030208");
  b.boite([s * (FACADE - 0.42), 3.78, z], [0.14, 0.18, 2.9], c, undefined, 2);
  for (const dz of [-1.34, 1.34]) b.boite([s * (FACADE - 0.42), 1.95, z + dz], [0.14, 3.7, 0.18], c, undefined, 2);
  b.boite([s * (FACADE - 0.6), 0.14, z], [0.9, 0.28, 3.0], "#2C1D4E");
}

function enceinte(b: Batisseur, x: number, z: number, cote: -1 | 1) {
  const cx = x;
  b.boite([cx, 4.2, z], [3.2, 8.4, 4.8], "#0C0716");
  b.boite([cx - cote * 0.1, 4.2, z], [3.0, 8.0, 4.6], "#15102A");
  // coins et grille
  for (const dz of [-2.3, 2.3]) for (const dy of [0.2, 8.2]) b.boite([cx - cote * 1.65, dy, z + dz], [0.3, 0.4, 0.3], "#6C5AA8");
  b.boite([cx - cote * 1.62, 4.2, z], [0.06, 8.0, 4.6], "#07040F");
  // liserés néon
  b.boite([cx - cote * 1.66, 8.35, z], [0.12, 0.14, 4.8], "#FF2BD6", undefined, 2);
  b.boite([cx - cote * 1.66, 0.45, z], [0.12, 0.14, 4.8], "#19E6FF", undefined, 2);
}
export const ENC_CONE = { grand: { y: 3.0, r: 1.55 }, petit: { y: 6.4, r: 0.75 }, front: 1.66 };

function lampadaire(b: Batisseur, p: V3, s: -1 | 1) {
  b.cylindre([p[0], 0.3, p[2]], 0.13, 6.4, "#3A2D66", 6);
  b.boite([p[0] - s * 0.55, 6.7, p[2]], [1.2, 0.16, 0.16], "#3A2D66");
  b.boite([p[0] - s * 1.1, 6.55, p[2]], [0.7, 0.2, 0.5], "#FFD0F4", undefined, 2);
}

function voitureGaree(b: Batisseur, p: V3, ry: number, c: string) {
  b.dans(p, ry, () => {
    b.boite([0, 0.62, 0], [1.9, 0.62, 4.1], c);
    b.boite([0, 1.2, -0.25], [1.7, 0.6, 2.2], c, undefined, 0.85);
    b.boite([0, 1.22, 0.9], [1.5, 0.46, 0.08], "#241A44");
    b.boite([0, 1.22, -1.4], [1.5, 0.46, 0.08], "#241A44");
    for (const sx of [-1, 1]) {
      b.boite([sx * 0.86, 1.22, -0.25], [0.04, 0.44, 1.8], "#241A44");
      for (const zz of [-1.3, 1.3]) b.boite([sx * 0.9, 0.36, zz], [0.3, 0.72, 0.72], "#0C0A12");
      b.boite([sx * 0.62, 0.7, 2.06], [0.42, 0.2, 0.05], "#FFE9B8", undefined, 1.4);
      b.boite([sx * 0.62, 0.7, -2.06], [0.42, 0.2, 0.05], "#FF2D3A", undefined, 1.7);
    }
    b.boite([0, 0.12, 0], [1.6, 0.06, 3.6], "#19E6FF", undefined, 2); // néon sous caisse
  });
}

export type ZonesRue = { gauche: THREE.BufferGeometry; droite: THREE.BufferGeometry; sol: THREE.BufferGeometry };
export function construireRue(): ZonesRue {
  const G = new Batisseur(false);
  const D = new Batisseur(false);
  GAUCHE.forEach((im, k) => immeuble(G, -1, im, k));
  DROITE.forEach((im, k) => immeuble(D, 1, im, k + 20));
  for (const p of PORTES_IMM) {
    const col = PALETTES[(Math.round(Math.abs(p.z)) + (p.cote > 0 ? 1 : 0)) % 4][3];
    porteImm(p.cote < 0 ? G : D, p.cote, p.z, col);
  }
  const S = new Batisseur(false);
  // chaussée, trottoirs
  ext(S, -ROUTE, ROUTE, -0.2, 0.02, Z_FOND, Z_LOIN + 10, "#1B1233");
  for (const s of [-1, 1]) {
    ext(S, s > 0 ? ROUTE : -FACADE - 0.2, s > 0 ? FACADE + 0.2 : -ROUTE, -0.2, 0.3, Z_FOND, Z_LOIN + 10, "#2A1F4A");
    ext(S, s > 0 ? ROUTE - 0.1 : -ROUTE, s > 0 ? ROUTE : -ROUTE + 0.1, 0.28, 0.34, Z_FOND, Z_LOIN + 10, "#7A5CC2", 1.2);
    // ligne de bord néon au ras de la chaussée
    ext(S, s > 0 ? ROUTE - 0.5 : -ROUTE + 0.35, s > 0 ? ROUTE - 0.35 : -ROUTE + 0.5, 0.03, 0.06, Z_FOND, Z_LOIN + 10, s > 0 ? "#FF2BD6" : "#19E6FF", 1.8);
  }
  // tirets du milieu, passage piéton
  for (let z = Z_FOND + 3; z < Z_LOIN; z += 6) ext(S, -0.12, 0.12, 0.02, 0.05, z, z + 2.6, "#B8A0FF", 1.1);
  for (let i = 0; i < 9; i++) ext(S, -ROUTE + 0.6 + i * 1.35, -ROUTE + 1.5 + i * 1.35, 0.02, 0.05, -10.6, -7.4, "#D8CCFF", 1.0);
  // mur du fond et son cadre blanc
  ext(S, -FACADE, FACADE, 0, 24, Z_FOND - 3, Z_FOND, "#130A26");
  const w2 = PORTE_W / 2;
  ext(S, -w2 - 0.5, -w2, 0, PORTE_H + 0.5, Z_FOND, Z_FOND + 0.5, "#F4F6FF", 1.5);
  ext(S, w2, w2 + 0.5, 0, PORTE_H + 0.5, Z_FOND, Z_FOND + 0.5, "#F4F6FF", 1.5);
  ext(S, -w2 - 0.5, w2 + 0.5, PORTE_H, PORTE_H + 0.5, Z_FOND, Z_FOND + 0.5, "#F4F6FF", 1.5);
  for (let i = 0; i < 3; i++) ext(S, -w2 - 1.2 - i * 0.3, w2 + 1.2 + i * 0.3, i * 0.12, 0.12 + i * 0.12, Z_FOND, Z_FOND + 1.4 - i * 0.4, "#E6EAF5", 1.3);
  // panneau noir du mur du fond (derrière les colonnes) et liserés
  for (const s of [-1, 1]) {
    ext(S, s > 0 ? 4.2 : -10.9, s > 0 ? 10.9 : -4.2, EQ_Y0 - 0.3, EQ_Y0 + NS * SEG_P + 0.4, Z_FOND, Z_FOND + 0.25, "#06030E");
    ext(S, s > 0 ? 4.2 : -10.9, s > 0 ? 10.9 : -4.2, EQ_Y0 - 0.38, EQ_Y0 - 0.28, Z_FOND, Z_FOND + 0.3, s > 0 ? "#FF2BD6" : "#19E6FF", 1.7);
  }
  // enceintes, lampadaires, voitures garées
  for (const e of ENCEINTES) enceinte(S, e.x, e.z, e.cote);
  LAMPES.forEach((p, i) => lampadaire(S, p, p[0] < 0 ? -1 : 1));
  for (const v of VOITURES_GARES) voitureGaree(S, [v.x, 0, v.z], v.ry, v.c);
  return { gauche: G.construire(), droite: D.construire(), sol: S.construire() };
}

// ------------------------------------------------------------------ La chambre d'hôpital
export const CH_W = 7; // demi-largeur (x)
export const CH_D = 7; // demi-profondeur (z)
export const CH_H = 5.2;
export const LIT = { x: 0, zTete: -6.8, zPied: -1.6, yMatelas: 1.5, largeur: 2.8 };
/** pieds du patient (pivot de l'avatar couché, tête vers -z) */
export const PATIENT_P: V3 = [0, LIT.yMatelas + 0.27, -3.5];
export const MONITEUR = { p: [2.15, 3.3, -6.45] as V3, ry: -0.42, w: 2.7, h: 1.75 };
export const PERFUSION: V3 = [-2.15, 0, -6.1];
export const PORTE_CH = { x0: 0.4, x1: 3.6, h: 4.1 };
export const FENETRE = { z0: -4.6, z1: -0.4, y0: 1.7, y1: 4.2 };
export const LUMINAIRES: V3[] = [[-3, 5.19, -3], [3, 5.19, -3], [0, 5.19, 2.5]];

function chambre(b: Batisseur) {
  const W = CH_W;
  const D = CH_D;
  const H = CH_H;
  // sol carrelé, plafond, murs
  ext(b, -W, W, -0.2, 0.02, -D, D, "#C3D0D2");
  for (let x = -W; x <= W; x += 1.75) ext(b, x - 0.02, x + 0.02, 0.02, 0.04, -D, D, "#AEBDBF");
  for (let z = -D; z <= D; z += 1.75) ext(b, -W, W, 0.02, 0.04, z - 0.02, z + 0.02, "#AEBDBF");
  ext(b, -W - 0.5, W + 0.5, H, H + 0.4, -D - 0.5, D + 0.5, "#F4F9F9");
  ext(b, -W - 0.5, W + 0.5, 0, H, -D - 0.5, -D, "#E7F0F1");
  ext(b, -W - 0.5, -W, 0, H, -D - 0.5, D + 0.5, "#DCE8EA");
  ext(b, W, W + 0.5, 0, H, -D - 0.5, D + 0.5, "#DCE8EA");
  // mur d'entrée (z = +7) percé de la porte
  ext(b, -W - 0.5, PORTE_CH.x0, 0, H, D, D + 0.5, "#E3EDEE");
  ext(b, PORTE_CH.x1, W + 0.5, 0, H, D, D + 0.5, "#E3EDEE");
  ext(b, PORTE_CH.x0, PORTE_CH.x1, PORTE_CH.h, H, D, D + 0.5, "#E3EDEE");
  for (const x of [PORTE_CH.x0 - 0.18, PORTE_CH.x1]) ext(b, x, x + 0.18, 0, PORTE_CH.h + 0.18, D - 0.15, D + 0.1, "#F8FBFB");
  ext(b, PORTE_CH.x0 - 0.18, PORTE_CH.x1 + 0.18, PORTE_CH.h, PORTE_CH.h + 0.18, D - 0.15, D + 0.1, "#F8FBFB");
  // plinthes et bandeau vert d'eau
  const TEAL = "#8FBAB6";
  ext(b, -W, W, 0, 0.3, -D, -D + 0.1, TEAL);
  ext(b, -W, -W + 0.1, 0, 0.3, -D, D, TEAL);
  ext(b, W - 0.1, W, 0, 0.3, -D, D, TEAL);
  ext(b, -W, W, 1.35, 1.7, -D, -D + 0.08, TEAL);
  ext(b, -W, -W + 0.08, 1.35, 1.7, -D, D, TEAL);
  ext(b, W - 0.08, W, 1.35, 1.7, -D, D, TEAL);
  // fenêtre (mur gauche) : ouverture, cadre blanc, appui, jour pâle (le vitrage dynamique est dans Decor)
  const f = FENETRE;
  ext(b, -W - 0.4, -W + 0.02, f.y0 - 0.15, f.y1 + 0.15, f.z0 - 0.15, f.z1 + 0.15, "#F8FBFB");
  ext(b, -W - 0.3, -W + 0.1, f.y0 - 0.32, f.y0 - 0.12, f.z0 - 0.3, f.z1 + 0.3, "#FFFFFF");
  ext(b, -W + 0.0, -W + 0.12, f.y0, f.y1, (f.z0 + f.z1) / 2 - 0.05, (f.z0 + f.z1) / 2 + 0.05, "#F8FBFB");
  ext(b, -W + 0.0, -W + 0.12, (f.y0 + f.y1) / 2 - 0.05, (f.y0 + f.y1) / 2 + 0.05, f.z0, f.z1, "#F8FBFB");
  // luminaires du plafond (panneaux blancs)
  for (const l of LUMINAIRES) {
    b.boite([l[0], l[1] - 0.02, l[2]], [2.6, 0.08, 1.2], "#FFFFFF", undefined, 1.9);
    b.boite([l[0], l[1] + 0.05, l[2]], [2.8, 0.1, 1.4], "#D5E2E4");
  }
  // le lit : sommier, pieds, matelas, oreiller, couverture, barrières
  const lw = LIT.largeur;
  const zc = (LIT.zTete + LIT.zPied) / 2;
  const lz = LIT.zPied - LIT.zTete;
  for (const sx of [-1, 1]) for (const z of [LIT.zTete + 0.25, LIT.zPied - 0.25]) {
    b.boite([sx * (lw / 2 - 0.1), 0.38, z], [0.14, 0.76, 0.14], "#B0BEC2");
    b.boite([sx * (lw / 2 - 0.1), 0.06, z], [0.4, 0.12, 0.4], "#6E7C80");
  }
  b.boite([0, 0.92, zc], [lw, 0.3, lz], "#C9D5D8");
  b.boite([0, LIT.yMatelas - 0.2, zc], [lw - 0.1, 0.4, lz - 0.1], "#F4FAFA");
  b.boite([0, LIT.yMatelas + 0.02, LIT.zTete + 0.75], [1.5, 0.22, 1.3], "#FFFFFF");
  b.boite([0, LIT.yMatelas - 0.01, zc], [lw - 0.5, 0.04, lz - 1.2], "#E9F2F3");
  // couverture : cuisses et jambes seulement (le haut du corps reste visible)
  b.boite([0, LIT.yMatelas + 0.3, -2.75], [lw - 0.5, 0.62, 2.3], "#7FB6B0");
  b.boite([0, LIT.yMatelas + 0.4, -3.95], [lw - 0.46, 0.26, 0.34], "#F4FAFA"); // rabat blanc
  // barrières latérales (côté pieds) et tête de lit
  for (const sx of [-1, 1]) {
    for (const [z0, z1] of [[-3.1, -1.7]] as Array<[number, number]>) {
      b.boite([sx * (lw / 2 + 0.05), 2.15, (z0 + z1) / 2], [0.07, 0.07, z1 - z0], "#D5DDE0");
      b.boite([sx * (lw / 2 + 0.05), 1.85, (z0 + z1) / 2], [0.07, 0.07, z1 - z0], "#D5DDE0");
      for (const z of [z0, z1]) b.boite([sx * (lw / 2 + 0.05), 1.75, z], [0.07, 0.9, 0.07], "#D5DDE0");
    }
  }
  b.boite([0, 1.7, -D + 0.12], [lw + 0.3, 2.1, 0.22], "#C3D1D4");
  b.boite([0, 3.3, -D + 0.05], [lw + 1.6, 0.3, 0.12], "#B6C5C8"); // rail médical
  for (const x of [-1.0, 0, 1.0]) b.boite([x, 3.3, -D + 0.14], [0.34, 0.34, 0.1], "#8FA2A6");
  // table de chevet
  b.boite([-2.1, 0.85, -5.0], [0.9, 1.7, 1.0], "#CFDBDD");
  b.boite([-2.1, 1.74, -5.0], [1.0, 0.1, 1.1], "#F8FBFB");
  // chaise de visite
  b.boite([2.6, 0.9, -1.2], [1.0, 0.16, 1.0], "#7FB6B0");
  b.boite([2.6, 1.7, -1.64], [1.0, 1.3, 0.14], "#7FB6B0");
  for (const sx of [-0.4, 0.4]) for (const sz of [-0.4, 0.4]) b.boite([2.6 + sx, 0.4, -1.2 + sz], [0.1, 0.8, 0.1], "#8FA2A6");
  // perfusion : pied, potence et poche
  const pf = PERFUSION;
  b.boite([pf[0], 0.08, pf[2]], [1.0, 0.1, 1.0], "#7C8D91");
  b.cylindre([pf[0], 0.12, pf[2]], 0.07, 4.9, "#AEBDC1", 6);
  b.boite([pf[0], 5.0, pf[2]], [1.3, 0.1, 0.1], "#AEBDC1");
  // moniteur : bras mural et boîtier (écran dynamique dans Decor)
  const m = MONITEUR;
  b.dans(m.p, m.ry, () => {
    b.boite([0, 0, -0.18], [m.w + 0.34, m.h + 0.34, 0.34], "#141A1E");
    b.boite([0, -m.h / 2 - 0.35, -0.12], [0.5, 0.6, 0.25], "#2A343A");
    b.boite([0.5 * m.w - 0.15, -m.h / 2 - 0.05, 0.02], [0.28, 0.1, 0.06], "#19E65A", undefined, 1.4);
  });
  b.boite([m.p[0] + 0.4, m.p[1] + 0.9, m.p[2] - 0.12], [0.2, 1.7, 0.2], "#2A343A");
  b.boite([m.p[0] + 0.25, 4.15, m.p[2] - 0.2], [1.3, 0.2, 0.3], "#2A343A");
  // armoire murale (côté droit) et lavabo
  b.boite([W - 0.55, 1.1, 1.8], [1.0, 2.2, 2.6], "#CBD8DA");
  b.boite([W - 0.55, 2.28, 1.8], [1.1, 0.1, 2.7], "#F4FAFA");
  b.boite([W - 1.05, 1.1, 1.8], [0.06, 2.0, 2.4], "#B2C2C5");
  // rideau de séparation (rail au plafond, pans plissés)
  b.boite([-4.6, 4.7, -3.6], [0.12, 0.1, 6.6], "#8FA2A6");
  for (let i = 0; i < 20; i++) b.boite([-4.6 + (i % 2) * 0.16, 2.85, -6.6 + i * 0.33], [0.1, 3.7, 0.3], i % 2 ? "#BFD9D3" : "#AACBC4");
  // panneau d'affichage au mur du fond (tableau blanc)
  b.boite([-5.0, 3.2, -D + 0.05], [1.8, 1.2, 0.08], "#F8FBFB");
}
export function construireChambre(): THREE.BufferGeometry {
  const b = new Batisseur(true);
  chambre(b);
  return b.construire();
}

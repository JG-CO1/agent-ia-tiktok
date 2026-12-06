/**
 * Lieu « immeuble » — géométrie fixe : le couloir aux fresques (sol en damier éclaboussé de peinture, pilastres, cadres, lampes et ampoules colorées, portes d'appartements,
 * échelle, pots de peinture) et l'appartement entièrement blanc (fenêtres froides, housses, escabeau, porte fermée de la chambre de l'enfant). UNE géométrie fusionnée par zone.
 * L'éclairage est « cuit » dans les couleurs de sommets : chaud et doré dans le couloir (lampes), blanc bleuté et froid dans l'appartement.
 */
import * as THREE from "three";
import { Batisseur, type V3 } from "../../../../geo";
import { APP_FOND, APP_H, APP_X, COR_H, COR_X, FRESQUE_D, FRESQUE_G, H_PAN, L_PAN, Y_PAN, Z_DEB, Z_FIN, zPan, POS_PEINTRE, POT, TREMPE, Y_PEINT } from "./histoire";

export const alea = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
export const LAMPES_Z = [8, 0.5, -7, -14.5, -22, -29.5, -37, -42];
export const FENETRES_G = [-49, -61]; // z des fenêtres du mur de gauche (appartement)
export const FENETRE_D = -55; // z de la fenêtre de droite
export const PORTE_CHAMBRE_Z = -65;
export const COUL_AMPOULES = ["#FFD066", "#FF8FB3", "#7FD8FF", "#B8FF9A"];

/** Lumière (rvb, peut dépasser 1) reçue en un point. Couloir (z > Z_FIN) : lampes chaudes ; appartement : blanc froid + lueur des fenêtres. */
export function lumiere(x: number, y: number, z: number): [number, number, number] {
  if (z > Z_FIN) {
    let I = 0;
    for (const zl of LAMPES_Z) {
      const dy = (y - 6.4) * 0.7;
      const dz = z - zl;
      I += 1.55 / (1 + (x * x + dy * dy + dz * dz) / 28);
    }
    return [0.56 + I * 0.95, 0.44 + I * 0.78, 0.36 + I * 0.55];
  }
  let g = 0;
  for (const zw of FENETRES_G) g += 0.32 / (1 + ((x + APP_X) ** 2 * 0.4 + (z - zw) ** 2 * 0.3) / 40);
  g += 0.32 / (1 + ((x - APP_X) ** 2 * 0.4 + (z - FENETRE_D) ** 2 * 0.3) / 40);
  const yf = 0.84 + 0.16 * Math.min(1, y / 5);
  return [(0.84 + g * 0.8) * yf, (0.9 + g * 0.8) * yf, (1.0 + g * 0.5) * yf];
}

const hex2 = (h: string): [number, number, number] => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];
const toHex = (r: number, g: number, b: number) => {
  const q = (v: number) => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, "0");
  return `#${q(r)}${q(g)}${q(b)}`;
};
/** Couleur d'aplat éclairée au point (x, y, z) : [hex, lum] pour Batisseur. */
export function eclaire(c: string, x: number, y: number, z: number, k = 1): [string, number] {
  const [r, g, b] = hex2(c);
  const l = lumiere(x, y, z);
  const R = r * l[0] * k;
  const G = g * l[1] * k;
  const Bl = b * l[2] * k;
  const m = Math.max(1, R, G, Bl);
  return [toHex(R / m, G / m, Bl / m), m];
}

type Opt = { cell?: number; k?: number; brut?: boolean };
/** Boîte éclairée, subdivisée en cellules (la lumière varie sur les grandes surfaces). Les bornes peuvent être données dans n'importe quel ordre. */
function bx(b: Batisseur, xa: number, xb: number, ya: number, yb: number, za: number, zb: number, c: string, o: Opt = {}) {
  const x0 = Math.min(xa, xb), x1 = Math.max(xa, xb), y0 = Math.min(ya, yb), y1 = Math.max(ya, yb), z0 = Math.min(za, zb), z1 = Math.max(za, zb);
  const cell = o.cell ?? 4;
  const nx = Math.max(1, Math.ceil((x1 - x0) / cell));
  const ny = Math.max(1, Math.ceil((y1 - y0) / cell));
  const nz = Math.max(1, Math.ceil((z1 - z0) / cell));
  const sx = (x1 - x0) / nx, sy = (y1 - y0) / ny, sz = (z1 - z0) / nz;
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < ny; j++)
      for (let k = 0; k < nz; k++) {
        const cx = x0 + sx * (i + 0.5), cy = y0 + sy * (j + 0.5), cz = z0 + sz * (k + 0.5);
        if (o.brut) b.boite([cx, cy, cz], [sx, sy, sz], c);
        else {
          const [h, lum] = eclaire(c, cx, cy, cz, o.k ?? 1);
          b.boite([cx, cy, cz], [sx, sy, sz], h, undefined, lum);
        }
      }
}
function bxr(b: Batisseur, p: V3, s: V3, c: string, r: V3, k = 1) {
  const [h, lum] = eclaire(c, p[0], p[1], p[2], k);
  b.boite(p, s, h, r, lum);
}
/** Sol : dalles éclairées en damier (le pas est ajusté pour tomber juste sur les bornes). */
function dalles(b: Batisseur, x0: number, x1: number, z0: number, z1: number, y: number, c1: string, c2: string, pas: number) {
  const nx = Math.max(1, Math.round((x1 - x0) / pas));
  const nz = Math.max(1, Math.round((z1 - z0) / pas));
  const sx = (x1 - x0) / nx;
  const sz = (z1 - z0) / nz;
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < nz; j++) {
      const a = x0 + sx * i, d = a + sx, e = z0 + sz * j, f = e + sz;
      const [h, lum] = eclaire((i + j) % 2 ? c1 : c2, (a + d) / 2, y, (e + f) / 2, 0.94 + 0.1 * alea(i * 13 + j * 7));
      b.quad([a, y, e], [a, y, f], [d, y, f], [d, y, e], h, lum);
    }
}

export type ZonesImmeuble = { geo: THREE.BufferGeometry; lampes: THREE.BufferGeometry; ampoules: Array<{ p: V3; c: string }> };

export function construireImmeuble(): ZonesImmeuble {
  const b = new Batisseur(true);
  const L = new Batisseur(true);
  const ampoules: Array<{ p: V3; c: string }> = [];

  // =============================================================== COULOIR
  const zA = Z_DEB + 0.3;
  const zB = Z_FIN - 0.0;
  dalles(b, -COR_X, COR_X, Z_FIN, Z_DEB, 0, "#E2C79A", "#8C6648", 1.5);
  // éclaboussures de peinture sur le sol
  const SPL = ["#E83F5B", "#2A6FDB", "#FFC21F", "#2FB36A", "#FFFFFF", "#FF8A1F", "#B66DFF"];
  for (let i = 0; i < 46; i++) {
    const x = (alea(i * 3 + 1) - 0.5) * 8;
    const z = Z_DEB - alea(i * 3 + 2) * (Z_DEB - Z_FIN - 2);
    const r = 0.1 + alea(i * 3 + 3) * 0.32;
    const [h] = eclaire(SPL[i % SPL.length], x, 0, z, 0.9);
    b.disque([x, 0.018, z], r, h, 9);
    if (i % 3 === 0) b.disque([x + r * 1.1, 0.019, z + r * 0.4], r * 0.4, h, 7);
  }
  // plafond, plinthes, murs de plâtre (au-dessus et en dessous des fresques)
  bx(b, -COR_X - 0.3, COR_X + 0.3, COR_H, COR_H + 0.3, zB - 0.4, zA, "#CBA977", { cell: 3.8 });
  const zPortes = [zPan(1), zPan(4)];
  for (const s of [-1, 1]) {
    if (s < 0) bx(b, s * COR_X, s * (COR_X + 0.3), 0, COR_H, zB - 0.4, zA, "#EBD3A2", { cell: 3.8 });
    else {
      // mur de droite : ouvertures de portes (hauteur 5,2) sous un linteau continu
      bx(b, COR_X, COR_X + 0.3, 5.2, COR_H, zB - 0.4, zA, "#F0DDB0", { cell: 3.8 });
      const bornes = [zA, zPortes[0] + 1.25, zPortes[0] - 1.25, zPortes[1] + 1.25, zPortes[1] - 1.25, zB - 0.4];
      for (let i = 0; i < bornes.length; i += 2) bx(b, COR_X, COR_X + 0.3, 0, 5.2, bornes[i + 1], bornes[i], "#F0DDB0", { cell: 3.8 });
    }
    // bandeau bas (lambris) de couleur franche : brique à gauche, bleu canard à droite
    bx(b, s * (COR_X - 0.05), s * COR_X, 0, Y_PAN - 0.12, zB - 0.4, zA, s < 0 ? "#B8452F" : "#1F7A8C", { cell: 3.8 });
    bx(b, s * (COR_X - 0.08), s * COR_X, Y_PAN - 0.12, Y_PAN, zB - 0.4, zA, "#F3E4C0", { cell: 3.8 });
    // corniche haute
    bx(b, s * (COR_X - 0.18), s * COR_X, COR_H - 0.5, COR_H, zB - 0.4, zA, "#D9B27A", { cell: 3.8 });
  }
  // mur du fond (entrée) fermé
  bx(b, -COR_X, COR_X, 0, COR_H, Z_DEB, Z_DEB + 0.3, "#E6CB98", { cell: 3.8 });
  bx(b, -1.3, 1.3, 0, 4.8, Z_DEB - 0.05, Z_DEB, "#5A3A2A", { cell: 3.8 });
  bx(b, -1.5, 1.5, 4.8, 5.1, Z_DEB - 0.1, Z_DEB, "#B98B3C", { cell: 3.8 });
  // pilastres et cadres de fresques
  for (let i = 0; i <= 7; i++) {
    const zp = zPan(0) + 3.75 - i * 7.5;
    for (const s of [-1, 1]) bx(b, s * (COR_X - 0.28), s * COR_X, 0, COR_H, zp - 0.2, zp + 0.2, "#C98A52", { cell: 3.8 });
  }
  for (let i = 0; i < 7; i++) {
    const zc = zPan(i);
    for (const s of [-1, 1]) {
      const idx = s < 0 ? FRESQUE_G[i] : FRESQUE_D[i];
      if (idx < 0) continue;
      const x0 = s * COR_X;
      const x1 = s * (COR_X - 0.14);
      const col = "#5A2E1E";
      bx(b, x0, x1, Y_PAN - 0.14, Y_PAN, zc - L_PAN / 2 - 0.14, zc + L_PAN / 2 + 0.14, col, { cell: 3.8 });
      bx(b, x0, x1, Y_PAN + H_PAN, Y_PAN + H_PAN + 0.14, zc - L_PAN / 2 - 0.14, zc + L_PAN / 2 + 0.14, col, { cell: 3.8 });
      bx(b, x0, x1, Y_PAN, Y_PAN + H_PAN, zc - L_PAN / 2 - 0.14, zc - L_PAN / 2, col, { cell: 3.8 });
      bx(b, x0, x1, Y_PAN, Y_PAN + H_PAN, zc + L_PAN / 2, zc + L_PAN / 2 + 0.14, col, { cell: 3.8 });
    }
  }
  // portes d'appartements (mur de droite) : cadre, vantail entrouvert, pièce sombre derrière
  for (const i of [1, 4]) {
    const zc = zPan(i);
    bx(b, COR_X - 0.0, COR_X + 2.2, 0, 5.2, zc - 1.25, zc + 1.25, "#17101A", { cell: 3.8, brut: true });
    bx(b, COR_X - 0.2, COR_X, 0, 0.12, zc - 1.4, zc + 1.4, "#F0DDB0", { cell: 3.8 });
    bx(b, COR_X - 0.22, COR_X, 0, 5.4, zc - 1.4, zc - 1.25, "#7A4A2A", { cell: 3.8 });
    bx(b, COR_X - 0.22, COR_X, 0, 5.4, zc + 1.25, zc + 1.4, "#7A4A2A", { cell: 3.8 });
    bx(b, COR_X - 0.22, COR_X, 5.2, 5.4, zc - 1.4, zc + 1.4, "#7A4A2A", { cell: 3.8 });
    // vantail entrouvert (charnière côté entrée), qui s'ouvre vers le couloir
    const a = i === 1 ? 0.9 : 0.5;
    bxr(b, [COR_X - 0.12 - 1.2 * Math.sin(a), 2.6, zc - 1.2 + 1.2 * Math.cos(a)], [0.12, 5.2, 2.4], i === 1 ? "#C9382F" : "#2F6F8E", [0, -a, 0], 1);
    // numéro du logement (plaque) sur le linteau
    bx(b, COR_X - 0.28, COR_X - 0.22, 5.55, 6.1, zc - 0.3, zc + 0.3, "#B98B3C", { cell: 3.8 });
  }
  // ordre d'ensemble : mur de fond du couloir (porte ouverte sur l'appartement blanc)
  bx(b, -COR_X - 0.3, -1.9, 0, COR_H + 0.3, Z_FIN - 0.3, Z_FIN, "#EAD2A0", { cell: 3.8 });
  bx(b, 1.9, COR_X + 0.3, 0, COR_H + 0.3, Z_FIN - 0.3, Z_FIN, "#EAD2A0", { cell: 3.8 });
  bx(b, -1.9, 1.9, 5.5, COR_H + 0.3, Z_FIN - 0.3, Z_FIN, "#EAD2A0", { cell: 3.8 });
  // chambranle bois autour de l'ouverture + vantail replié contre le mur
  bx(b, -2.05, -1.9, 0, 5.65, Z_FIN - 0.32, Z_FIN + 0.1, "#7A4A2A", { cell: 3.8 });
  bx(b, 1.9, 2.05, 0, 5.65, Z_FIN - 0.32, Z_FIN + 0.1, "#7A4A2A", { cell: 3.8 });
  bx(b, -2.05, 2.05, 5.5, 5.65, Z_FIN - 0.32, Z_FIN + 0.1, "#7A4A2A", { cell: 3.8 });
  bxr(b, [-1.95, 2.7, Z_FIN + 1.1], [0.1, 5.4, 2.0], "#B88A5A", [0, 1.25, 0], 1);
  // seuil
  bx(b, -1.9, 1.9, 0, 0.08, Z_FIN - 0.4, Z_FIN + 0.4, "#CFC3AE", { cell: 3.8 });

  // lampes au plafond (abat-jour sombres, câbles) + guirlande d'ampoules colorées
  for (const zl of LAMPES_Z) {
    bx(b, -0.03, 0.03, 6.5, COR_H, zl - 0.03, zl + 0.03, "#222222", { cell: 3.8, brut: true });
    b.cone([0, 6.35, zl], 0.55, 0.45, "#2B2B2B", 8);
    bx(L, -0.14, 0.14, 6.1, 6.38, zl - 0.14, zl + 0.14, "#FFF2C9", { cell: 3.8, brut: true });
    ampoules.push({ p: [0, 6.2, zl], c: "#FFD79A" });
  }
  for (let i = 0; i < 15; i++) {
    const z = 10.5 - i * 3.75;
    const s = i % 2 ? 1 : -1;
    const col = COUL_AMPOULES[i % COUL_AMPOULES.length];
    const x = s * 2.9;
    const y = 6.1 - 0.25 * Math.sin(i * 1.7);
    bx(b, x - 0.012, x + 0.012, y, COR_H, z - 0.012, z + 0.012, "#222222", { cell: 3.8, brut: true });
    bx(L, x - 0.12, x + 0.12, y - 0.24, y, z - 0.12, z + 0.12, col, { cell: 3.8, brut: true });
    ampoules.push({ p: [x, y - 0.12, z], c: col });
  }

  // pots de peinture, échelle, bâches (autour du peintre et le long du couloir)
  const px = POS_PEINTRE[2];
  bx(b, -4.4, -1.6, 0, 0.03, px - 4.1, px + 3.4, "#EDE6D6", { cell: 3.8 });
  for (let i = 0; i < 18; i++) {
    const x = -4.3 + alea(i + 5) * 2.6;
    const z = px - 4 + alea(i + 55) * 7.2;
    const [h] = eclaire(SPL[i % SPL.length], x, 0.03, z, 0.95);
    b.disque([x, 0.045, z], 0.12 + alea(i + 9) * 0.26, h, 8);
  }
  const pots: Array<[number, number, string]> = [[-3.9, px + 2.6, "#E83F5B"], [-3.5, px + 3.0, "#2A6FDB"], [-3.9, px + 3.3, "#FFC21F"], [-2.2, px - 3.4, "#2FB36A"], [-3.7, px - 3.7, "#FFFFFF"]];
  for (const [x, z, c] of pots) {
    b.cylindre([x, 0, z], 0.3, 0.5, "#B8BCC4", 10);
    b.cylindre([x, 0.5, z], 0.27, 0.03, c, 10);
  }
  // tréteau + pot du pinceau (pot de la cinématique, sous la pointe)
  b.cylindre([POT[0], 0, POT[2]], 0.46, Y_PEINT - 0.02, "#C4C8D0", 14);
  b.cylindre([POT[0], Y_PEINT - 0.02, POT[2]], 0.5, 0.05, "#8A8E98", 14);
  void TREMPE;
  // échelle double contre le mur de droite
  for (const dz of [-0.5, 0.5]) bxr(b, [3.5, 2.9, -13.6 + dz], [0.12, 6.2, 0.1], "#C9A06A", [0, 0, -0.16], 1);
  for (let i = 0; i < 8; i++) bxr(b, [3.7 - 0.17 + i * 0.0, 0.55 + i * 0.7, -13.6], [0.08, 0.1, 1.0], "#C9A06A", [0, 0, 0], 1);
  // banc, plantes et seaux le long du couloir
  bx(b, 3.2, 4.2, 0, 0.6, -33.6, -30.4, "#6B4A2C", { cell: 3.8 });
  bx(b, 3.2, 4.2, 0.6, 0.72, -33.6, -30.4, "#8A6038", { cell: 3.8 });
  b.cylindre([3.7, 0, -35.8], 0.45, 0.8, "#B8452F", 10);
  b.boule([3.7, 1.35, -35.8], [0.9, 0.8, 0.9], "#3E9B4B", 1);

  // =============================================================== APPARTEMENT BLANC
  const zF = APP_FOND;
  const BL = "#F4F6FA";
  const BL2 = "#E9EDF4";
  // sol : lames de parquet pâle
  dalles(b, -APP_X, APP_X, zF, Z_FIN - 0.6, 0, "#D4CBB8", "#C8BFAB", 2.4);
  bx(b, -APP_X, APP_X, APP_H, APP_H + 0.3, zF - 0.3, Z_FIN - 0.3, BL, { cell: 4.2 });
  // murs (gauche et droite avec fenêtres, fond, face avant)
  const mur = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c = BL) => bx(b, x0, x1, y0, y1, z0, z1, c, { cell: 3.4 });
  mur(-APP_X, APP_X, 0, APP_H, zF - 0.3, zF, BL2); // fond
  mur(-APP_X - 0.3, -APP_X, 0, APP_H, zF - 0.3, Z_FIN - 0.3); // gauche (plein, les fenêtres sont posées par-dessus)
  mur(APP_X, APP_X + 0.3, 0, APP_H, zF - 0.3, Z_FIN - 0.3); // droite
  // face avant (mur du couloir côté appartement) : ouverture de la porte
  bx(b, -APP_X, -1.9, 0, APP_H, Z_FIN - 0.6, Z_FIN - 0.3, BL, { cell: 3.4 });
  bx(b, 1.9, APP_X, 0, APP_H, Z_FIN - 0.6, Z_FIN - 0.3, BL, { cell: 3.4 });
  bx(b, -1.9, 1.9, 5.5, APP_H, Z_FIN - 0.6, Z_FIN - 0.3, BL, { cell: 3.4 });
  // plinthes
  bx(b, -APP_X + 0.0, -APP_X + 0.12, 0, 0.45, zF, Z_FIN - 0.6, "#FFFFFF", { cell: 3.4 });
  bx(b, APP_X - 0.12, APP_X, 0, 0.45, zF, Z_FIN - 0.6, "#FFFFFF", { cell: 3.4 });
  bx(b, -APP_X, APP_X, 0, 0.45, zF, zF + 0.12, "#FFFFFF", { cell: 3.4 });
  // fenêtres : cadre blanc + vitrage qui éclaire (zone L, surexposée) + croisillons
  const fenetre = (x: number, z: number, s: 1 | -1) => {
    const x0 = x;
    const xi = x - s * 0.05;
    bx(L, xi, xi - s * 0.02, 2.2, 6.2, z - 1.7, z + 1.7, "#E3EEFF", { cell: 3.4, brut: true });
    bx(b, x0, x0 - s * 0.16, 2.0, 2.2, z - 1.9, z + 1.9, "#FFFFFF", { cell: 3.4 });
    bx(b, x0, x0 - s * 0.16, 6.2, 6.4, z - 1.9, z + 1.9, "#FFFFFF", { cell: 3.4 });
    bx(b, x0, x0 - s * 0.16, 2.2, 6.2, z - 1.9, z - 1.7, "#FFFFFF", { cell: 3.4 });
    bx(b, x0, x0 - s * 0.16, 2.2, 6.2, z + 1.7, z + 1.9, "#FFFFFF", { cell: 3.4 });
    bx(b, x0, x0 - s * 0.14, 4.1, 4.3, z - 1.7, z + 1.7, "#FFFFFF", { cell: 3.4 });
    bx(b, x0, x0 - s * 0.14, 2.2, 6.2, z - 0.05, z + 0.05, "#FFFFFF", { cell: 3.4 });
    bx(b, x0, x0 - s * 0.3, 1.85, 2.0, z - 2.05, z + 2.05, "#FFFFFF", { cell: 3.4 });
  };
  for (const z of FENETRES_G) fenetre(-APP_X + 0.0, z, -1);
  fenetre(APP_X, FENETRE_D, 1);
  // porte fermée de la chambre de l'enfant (mur de droite) + chambranle avec les marques de taille
  const zc = PORTE_CHAMBRE_Z;
  bx(b, APP_X - 0.2, APP_X, 0, 5.4, zc - 1.35, zc + 1.35, "#FFFFFF", { cell: 3.4 });
  bx(b, APP_X - 0.34, APP_X - 0.2, 0, 5.1, zc - 1.1, zc + 1.1, "#EEF1F6", { cell: 3.4 });
  bx(b, APP_X - 0.38, APP_X - 0.34, 2.5, 2.7, zc + 0.75, zc + 0.95, "#C9CED8", { cell: 3.4 });
  bx(b, APP_X - 0.34, APP_X - 0.2, 0, 5.1, zc - 1.35, zc - 1.1, "#FFFFFF", { cell: 3.4 });
  for (let i = 0; i < 9; i++) {
    const y = 0.9 + i * 0.38;
    bx(b, APP_X - 0.34, APP_X - 0.3, y, y + 0.04, zc - 1.34, zc - 1.14 + (i % 2) * 0.05, ["#E83F5B", "#2A6FDB", "#2FB36A", "#C9822A"][i % 4], { cell: 3.4, brut: true });
  }
  // meubles sous housses, escabeau, pots, rouleau
  const housse = (x: number, z: number, w: number, d: number, h: number, ry: number) => {
    bxr(b, [x, h / 2, z], [w, h, d], "#DCE2EC", [0, ry, 0], 1);
    bxr(b, [x + w * 0.1, h + 0.12, z - d * 0.1], [w * 0.7, 0.28, d * 0.7], "#E6EAF2", [0.04, ry, 0.03], 1);
  };
  housse(-7.2, -57, 4.4, 1.8, 1.7, 0.12);
  housse(-6.4, -52.4, 2.4, 1.4, 1.2, -0.2);
  housse(7.0, -60, 3.6, 3.0, 1.4, 0.3);
  housse(6.4, -49.5, 1.6, 1.6, 2.6, 0.5);
  // escabeau
  for (const dx of [-0.55, 0.55]) bxr(b, [-6.9 + dx, 1.8, -47.2], [0.12, 3.8, 0.12], "#C7CCD6", [0, 0, dx * 0.12], 1);
  for (let i = 0; i < 4; i++) bx(b, -7.6, -6.2, 0.8 + i * 0.85, 0.9 + i * 0.85, -47.5, -46.9, "#C7CCD6", { cell: 3.4 });
  // pots de peinture BLANCHE, bac à rouleau
  for (const [x, z] of [[-4.2, -46.8], [-3.7, -46.3], [-4.6, -45.9]] as Array<[number, number]>) {
    b.cylindre([x, 0, z], 0.32, 0.55, "#B8BCC4", 10);
    b.cylindre([x, 0.55, z], 0.28, 0.03, "#FFFFFF", 10);
  }
  bx(b, -2.8, -1.8, 0, 0.12, -47.0, -45.6, "#C9CED8", { cell: 3.4 });
  bx(b, -2.7, -1.9, 0.1, 0.14, -46.9, -45.7, "#FFFFFF", { cell: 3.4 });
  // bâche froissée au sol et traces de pas dans la poussière (taches claires)
  bx(b, -8.6, -5.6, 0, 0.04, -50.5, -46.2, "#EEF2F8", { cell: 3.4 });
  // lampe sans abat-jour, éteinte
  bx(b, -0.03, 0.03, 5.4, APP_H, -56.03, -55.97, "#444444", { cell: 3.4, brut: true });
  b.boule([0, 5.25, -56], [0.34, 0.4, 0.34], "#D8DCE4", 1);

  return { geo: b.construire(), lampes: L.construire(), ampoules };
}

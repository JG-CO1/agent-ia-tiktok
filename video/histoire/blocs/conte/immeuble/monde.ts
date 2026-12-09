/**
 * « Règle n°6 » (immeuble) — la géométrie du monde (sans React) : un immeuble géant en coupe (façade ouverte côté +z) de 100 étages (0 à 99 + la couronne dorée),
 * et, sous le hall, le sous-sol interdit où dort la balance géante.
 * Repère : x vers l'est, y vers le haut, z vers le sud (vers la caméra) ; le fond de l'immeuble est à z = -18, la façade ouverte à z = +6. Un étage fait H = 7 de haut : le sol de l'étage n est à y = 7 n.
 * Étages à double hauteur : le 50 (le garage de la voisine) et le 80 (la salle des cerceaux du cousin) occupent deux niveaux (14 de haut).
 * Le HALL (étage 0) : une bande d'ascenseurs au fond (quatre ascenseurs ordinaires + « le mien », l'ancien), l'appartement 0 de maman à gauche, la balance du hall et la plaque de la règle à droite.
 * L'immeuble est découpé en 21 tranches de 5 étages (ext = couleurs, lum = parties lumineuses) pour pouvoir allumer ou éteindre les étages un par un.
 * Le sous-sol est à y = BY = -80 : le quai de l'ascenseur (z = 8 à 16), la balance géante (centre z = -14) et son cadran.
 */
import * as THREE from "three";
import { Batisseur, type V3 } from "../../geo";
import { alea } from "../../maths";
import { uvEtage } from "./toile";

export const PI = Math.PI;
export const H = 7;
export const XG = -34;
export const XD = 34;
export const ZF = -18;
export const ZV = 6;
export const NB_ETAGES = 100;
export const CH = 5;
export const NCH = 21;
export const BY = -80;
/** étages à double hauteur */
export const DOUBLE = [50, 80];
export const yE = (n: number) => n * H;
export const hauteurEtage = (n: number) => (DOUBLE.includes(n) ? 2 * H : H);

/** Le hall. */
export const ASC_X = [-12, -4, 4, 12];
export const ASC_L = 4.4;
export const MIEN = { x: -18.5, l: 3.6 };
export const ASC_H = 5.4;
export const FLAT = { x0: XG, x1: -22 };
export const TABLE: V3 = [-28.5, 0, -11];
export const BALANCE_HALL = { x: 26, z: -6 };
export const PLAQUE = { p: [29.5, 3.9, -17.42] as V3, w: 6.4, h: 4.0 };
/** Le garage de la voisine (étage 50) et la salle des cerceaux du cousin (étage 80). */
export const Y50 = yE(50);
export const Y80 = yE(80);
export const Y100 = yE(100);
export const VOITURE_V: V3 = [-3, Y50, -9];
/** Le sous-sol. */
export const DOCK = { x: 0, z0: 8, z1: 16 };
export const BAL = { x: 0, z: -10, haut: 22, demi: 17, plateau: 15, rayon: 7, hPlateau: 1.4 };
export const EMPREINTE = { p: [-15, BY + 1.58, -10] as V3, w: 3.2, l: 4.0 };

const hsl = (h: number, s: number, l: number) => `#${new THREE.Color().setHSL(h, s, l).getHexString()}`;
/** Couleur de mur de l'étage n : arc-en-ciel pastel, de plus en plus clair vers le haut, doré à partir de 90. */
export function murEtage(n: number): string {
  if (n >= 90) return hsl(0.12 + (n - 90) * 0.003, 0.7, 0.66 + (n - 90) * 0.012);
  return hsl((n * 0.083) % 1, 0.42 + 0.12 * alea(n + 5), 0.58 + 0.12 * (n / 90));
}
const sombre = (n: number) => hsl((n * 0.083) % 1, 0.3, 0.28);

export type Tranche = { ext: THREE.BufferGeometry; lum: THREE.BufferGeometry };
export type Immeuble = { tranches: Tranche[]; labels: THREE.BufferGeometry; ville: THREE.BufferGeometry; villeLum: THREE.BufferGeometry; sol: THREE.BufferGeometry; urgence: THREE.BufferGeometry };
export type Sous = { ext: THREE.BufferGeometry; lum: THREE.BufferGeometry; or: THREE.BufferGeometry };

type Bati = { b: Batisseur; l: Batisseur };

// ------------------------------------------------------------------ Accessoires de décor
function plante(B: Bati, x: number, z: number, i = 0) {
  const { b } = B;
  b.cylindre([x, 0, z], 0.9, 1.3, "#A8603A", 8);
  b.boule([x, 2.4, z], [1.5, 1.4, 1.5], i % 2 ? "#4FA85A" : "#3F9A52", 0);
  b.boule([x + 0.5, 3.2, z - 0.2], [1.0, 1.0, 1.0], "#5FBA6A", 0);
  b.boule([x - 0.5, 2.9, z + 0.3], [0.9, 0.9, 0.9], "#4FA85A", 0);
}
function banc(B: Bati, x: number, z: number) {
  const { b } = B;
  b.boite([x, 1.0, z], [4.6, 0.3, 1.5], "#8A5A38");
  b.boite([x, 1.9, z - 0.65], [4.6, 1.1, 0.25], "#7A4A2E");
  b.boite([x - 2.0, 0.5, z], [0.3, 1.0, 1.3], "#3A2A22");
  b.boite([x + 2.0, 0.5, z], [0.3, 1.0, 1.3], "#3A2A22");
}
function voiture(B: Bati, x: number, y: number, z: number, ry: number, c: string) {
  const { b, l } = B;
  b.dans([x, y, z], ry, () => {
    b.boite([0, 0.9, 0], [6.2, 1.1, 2.7], c);
    b.boite([0.2, 1.9, 0], [3.2, 1.0, 2.5], c);
    b.boite([0.2, 1.95, 0], [3.0, 0.8, 2.56], "#2A3A52");
    b.boite([-1.9, 0.35, 1.3], [1.1, 0.7, 0.3], "#1A1A20");
    b.boite([1.9, 0.35, 1.3], [1.1, 0.7, 0.3], "#1A1A20");
    b.boite([-1.9, 0.35, -1.3], [1.1, 0.7, 0.3], "#1A1A20");
    b.boite([1.9, 0.35, -1.3], [1.1, 0.7, 0.3], "#1A1A20");
    l.boite([3.12, 1.0, 0.9], [0.1, 0.35, 0.5], "#FFF2B8");
    l.boite([3.12, 1.0, -0.9], [0.1, 0.35, 0.5], "#FFF2B8");
  });
}

// ------------------------------------------------------------------ Étage générique (étages 1 à 99, hors étages à double hauteur)
function etageGenerique(B: Bati, n: number, labels: number[], uvs: number[], idx: number[]) {
  const { b, l } = B;
  const y = yE(n);
  const mur = murEtage(n);
  const h = hauteurEtage(n);
  // dalle (sol de l'étage n), mur du fond, montants latéraux
  b.boite([0, y - 0.4, -6], [XD - XG + 4, 0.8, 24], sombre(n));
  b.boite([0, y + (h - 0.8) / 2, ZF - 0.5], [XD - XG, h - 0.8, 1.0], mur);
  b.boite([XG - 1, y + h / 2 - 0.4, -6], [2, h, 24], sombre(n));
  b.boite([XD + 1, y + h / 2 - 0.4, -6], [2, h, 24], sombre(n));
  // cloisons des trois appartements et leurs portes
  for (const x of [-12, 12]) b.boite([x, y + (h - 0.8) / 2, -12], [0.5, h - 0.8, 12], murEtage(n + 3));
  const portes = ["#B8402C", "#2E7E8A", "#E0A030", "#6A4A9A", "#3E8A4E"];
  [-23, 0, 23].forEach((x, k) => {
    b.boite([x, y + 2.3, ZF + 0.1], [3.2, 4.4, 0.25], portes[(n + k) % portes.length]);
    b.boite([x, y + 4.7, ZF + 0.1], [3.8, 0.3, 0.3], "#F4EAD2");
    l.boite([x - 8, y + 4.0, ZF + 0.18], [3.4, 2.2, 0.12], alea(n * 3 + k) < 0.7 ? "#FFE7AE" : "#9CC4E8");
    // canapé et lampe (appartement)
    const cx = x + (k === 1 ? 5.5 : -5);
    b.boite([cx, y + 0.9, -13.5], [4.2, 1.1, 1.6], murEtage(n + 7 + k));
    b.boite([cx, y + 1.9, -14.2], [4.2, 1.2, 0.4], murEtage(n + 7 + k));
    l.boite([cx + 3.0, y + 3.2, -14.4], [0.6, 0.9, 0.6], "#FFE2A0");
    l.boite([x, y + h - 1.55, -9], [3.2, 0.2, 1.2], "#FFF2C8");
  });
  // plaquettes d'étage (planche de numéros) : deux par étage, sur le fond, de part et d'autre
  for (const px of [-29, 29]) {
    const [u0, v0, u1, v1] = uvEtage(n);
    const x0 = px - 2.2;
    const x1 = px + 2.2;
    const y0 = y + 4.6;
    const y1 = y + 6.0;
    const z = ZF + 0.2;
    const base = labels.length / 3;
    labels.push(x0, y0, z, x1, y0, z, x1, y1, z, x0, y1, z);
    uvs.push(u0, v0, u1, v0, u1, v1, u0, v1);
    idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }
}

// ------------------------------------------------------------------ Le hall (étage 0)
function hall(B: Bati) {
  const { b, l } = B;
  // sol de marbre en damier, dalle de fondation
  b.boite([0, -0.45, -6], [XD - XG + 4, 0.9, 24], "#3A3A46");
  for (let i = 0; i < 14; i++) {
    for (let j = 0; j < 6; j++) {
      const x = -22 + i * 4;
      const z = -18 + j * 4;
      b.quad([x, 0.02, z], [x, 0.02, z + 4], [x + 4, 0.02, z + 4], [x + 4, 0.02, z], (i + j) % 2 ? "#8A8478" : "#E8E0D0");
    }
  }
  // tapis rouge du hall vers les ascenseurs
  b.quad([-14, 0.05, -17], [-14, 0.05, 2], [14, 0.05, 2], [14, 0.05, -17], "#7A2A34");
  b.quad([-13.4, 0.07, -16.5], [-13.4, 0.07, 1.5], [13.4, 0.07, 1.5], [13.4, 0.07, -16.5], "#9A3A44");
  // dalle de l'étage 1 (plafond du hall), montants, mur du fond avec baies d'ascenseurs
  b.boite([0, H - 0.4, -6], [XD - XG + 4, 0.8, 24], "#3A3A46");
  b.boite([XG - 1, H / 2 - 0.4, -6], [2, H, 24], "#3A3A46");
  b.boite([XD + 1, H / 2 - 0.4, -6], [2, H, 24], "#3A3A46");
  const ouvertures: Array<[number, number]> = [[MIEN.x - MIEN.l / 2, MIEN.x + MIEN.l / 2], ...ASC_X.map((x) => [x - ASC_L / 2, x + ASC_L / 2] as [number, number])];
  let xc = XG;
  const mur = "#D9B98A";
  for (const [a, c] of ouvertures) {
    if (a > xc) b.boite([(xc + a) / 2, ASC_H / 2, ZF - 0.5], [a - xc, ASC_H, 1.0], mur);
    xc = c;
  }
  b.boite([(xc + XD) / 2, ASC_H / 2, ZF - 0.5], [XD - xc, ASC_H, 1.0], mur);
  b.boite([0, (ASC_H + H - 0.8) / 2, ZF - 0.5], [XD - XG, H - 0.8 - ASC_H, 1.0], mur);
  // lambris et plinthe
  b.boite([(-22 + XD) / 2, 0.9, ZF + 0.08], [XD + 22, 1.8, 0.2], "#7A4A2E");
  b.boite([(-22 + XD) / 2, 1.9, ZF + 0.08], [XD + 22, 0.15, 0.3], "#F4EAD2");
  // baies d'ascenseur ordinaires : cadre, cabine éclairée
  ASC_X.forEach((x) => {
    const L = ASC_L;
    b.boite([x - L / 2 - 0.3, ASC_H / 2, ZF + 0.1], [0.6, ASC_H, 0.9], "#8A7A5A");
    b.boite([x + L / 2 + 0.3, ASC_H / 2, ZF + 0.1], [0.6, ASC_H, 0.9], "#8A7A5A");
    b.boite([x, ASC_H + 0.3, ZF + 0.1], [L + 1.2, 0.7, 0.9], "#8A7A5A");
    // cabine : fond, côtés, sol, plafond
    b.boite([x, ASC_H / 2, ZF - 4.5], [L, ASC_H, 0.4], "#B8A888");
    b.boite([x - L / 2 - 0.1, ASC_H / 2, ZF - 2.2], [0.3, ASC_H, 4.6], "#A89878");
    b.boite([x + L / 2 + 0.1, ASC_H / 2, ZF - 2.2], [0.3, ASC_H, 4.6], "#A89878");
    b.boite([x, 0.1, ZF - 2.2], [L, 0.2, 4.6], "#5A4A3A");
    b.boite([x, ASC_H - 0.1, ZF - 2.2], [L, 0.2, 4.6], "#A89878");
    l.boite([x, ASC_H - 0.35, ZF - 2.0], [L - 1.2, 0.2, 2.0], "#FFF2C8");
    b.boite([x, ASC_H + 1.2, ZF + 0.2], [2.6, 0.9, 0.3], "#14161E");
  });
  // « le mien » : l'ancien ascenseur, bois et laiton, une cabine rouge
  {
    const x = MIEN.x;
    const L = MIEN.l;
    b.boite([x - L / 2 - 0.35, ASC_H / 2, ZF + 0.1], [0.7, ASC_H, 1.0], "#5A3A22");
    b.boite([x + L / 2 + 0.35, ASC_H / 2, ZF + 0.1], [0.7, ASC_H, 1.0], "#5A3A22");
    b.boite([x, ASC_H + 0.3, ZF + 0.1], [L + 1.4, 0.7, 1.0], "#5A3A22");
    b.boite([x, ASC_H + 1.35, ZF + 0.1], [3.0, 1.1, 0.4], "#B88A3A");
    b.boite([x, ASC_H / 2, ZF - 4.5], [L, ASC_H, 0.4], "#7A2A2E");
    b.boite([x - L / 2 - 0.1, ASC_H / 2, ZF - 2.2], [0.3, ASC_H, 4.6], "#6A2226");
    b.boite([x + L / 2 + 0.1, ASC_H / 2, ZF - 2.2], [0.3, ASC_H, 4.6], "#6A2226");
    b.boite([x, 0.1, ZF - 2.2], [L, 0.2, 4.6], "#3A2A1E");
    b.boite([x, ASC_H - 0.1, ZF - 2.2], [L, 0.2, 4.6], "#6A2226");
    b.boite([x, 1.0, ZF - 4.2], [L - 0.4, 0.2, 0.3], "#B88A3A");
    l.boite([x, ASC_H - 0.35, ZF - 2.0], [1.4, 0.2, 1.4], "#FFD9A0");
  }
  // la plaque de la règle (cadre ; l'image est dessinée par Decor), un banc, des plantes, des appliques
  b.boite([PLAQUE.p[0], PLAQUE.p[1], ZF + 0.14], [PLAQUE.w + 0.5, PLAQUE.h + 0.5, 0.2], "#B88A3A");
  banc(B, -8, -15.8);
  banc(B, 8, -15.8);
  banc(B, 29, -10);
  plante(B, -21, -16, 0);
  plante(B, 20.5, -16.3, 1);
  plante(B, 32, 3.5, 0);
  plante(B, -1.5, -16.8, 1);
  for (const x of [-24, -15.5, -8, 0, 8, 15.5, 24]) {
    b.boite([x, 4.4, ZF + 0.3], [0.35, 0.9, 0.35], "#B88A3A");
    l.boite([x, 5.1, ZF + 0.3], [0.6, 0.5, 0.6], "#FFE2A0");
  }
  for (const x of [-16, -4, 8, 20]) l.boite([x, H - 1.0, -4], [4.4, 0.25, 1.4], "#FFF2C8");
  // la balance du hall : socle, colonne, plateau (le bébé s'y couche), poteau de l'afficheur
  {
    const { x, z } = BALANCE_HALL;
    b.boite([x, 1.2, z], [5.0, 2.4, 3.4], "#B88A3A");
    b.boite([x, 2.5, z], [5.4, 0.3, 3.8], "#8A6420");
    b.cylindre([x, 2.6, z], 0.55, 0.9, "#8A6420", 10);
    b.cylindre([x, 3.4, z], 2.3, 0.35, "#F4EAD2", 20);
    b.cylindre([x, 3.75, z], 2.0, 0.12, "#B8402C", 20);
    b.boite([x + 3.6, 3.5, z - 1.2], [0.5, 7.0, 0.5], "#8A6420");
    b.boite([x + 3.6, 5.7, z], [4.0, 2.4, 0.5], "#14161E");
    l.boite([x - 2.4, 2.45, z + 1.75], [0.5, 0.18, 0.12], "#FFD27A");
    l.boite([x + 2.4, 2.45, z + 1.75], [0.5, 0.18, 0.12], "#FFD27A");
  }
  // l'appartement 0 (maman et moi) : parquet, fond tapissé, cloison avec porte, table, chaises, lampe, étagère, fenêtre, rideaux, tapis
  {
    b.boite([(FLAT.x0 + FLAT.x1) / 2, 0.06, -10], [FLAT.x1 - FLAT.x0, 0.12, 16], "#B8814A");
    for (let k = 0; k < 8; k++) b.boite([(FLAT.x0 + FLAT.x1) / 2, 0.14, -17 + k * 2], [FLAT.x1 - FLAT.x0, 0.03, 0.08], "#8A5E34");
    b.boite([(FLAT.x0 + FLAT.x1) / 2 + 0.2, ASC_H / 2 + 0.6, ZF + 0.12], [FLAT.x1 - FLAT.x0 - 0.4, ASC_H + 1.2, 0.2], "#F2D7A8");
    for (let k = 0; k < 6; k++) b.boite([FLAT.x0 + 1.4 + k * 1.9, ASC_H / 2 + 0.6, ZF + 0.25], [0.5, ASC_H + 1.2, 0.08], "#E8C48A");
    // cloison (x = -22) avec une porte (z de -10 à -6)
    b.boite([-22.1, 3.0, -14.1], [0.6, 6.0, 7.8], "#D9B98A");
    b.boite([-22.1, 3.0, -2.0], [0.6, 6.0, 4.0], "#D9B98A");
    b.boite([-22.1, 5.4, -8], [0.6, 1.2, 4.0], "#D9B98A");
    b.boite([-21.7, 2.4, -8], [0.2, 4.8, 3.6], "#9A6A3A");
    l.boite([-21.5, 2.4, -6.8], [0.1, 0.28, 0.28], "#FFD27A");
    b.boite([-22.0, 6.0, -8], [0.5, 0.5, 4.8], "#14161E");
    // la table et ses chaises
    b.boite([TABLE[0], 2.3, TABLE[2]], [5.0, 0.3, 3.2], "#7A4A2E");
    for (const dx of [-2.2, 2.2]) for (const dz of [-1.3, 1.3]) b.boite([TABLE[0] + dx, 1.1, TABLE[2] + dz], [0.3, 2.2, 0.3], "#5A3A22");
    b.boite([TABLE[0], 2.5, TABLE[2]], [2.2, 0.06, 1.6], "#F4EAD2");
    // la tasse et la théière
    b.cylindre([TABLE[0] - 1.3, 2.46, TABLE[2] + 0.4], 0.28, 0.4, "#E8E8F0", 8);
    b.cylindre([TABLE[0] + 1.0, 2.46, TABLE[2] - 0.2], 0.4, 0.5, "#C9707A", 8);
    for (const dx of [-1.9, 1.9]) {
      b.boite([TABLE[0] + dx, 1.3, TABLE[2] - 2.3], [1.7, 0.3, 1.7], "#A8603A");
      b.boite([TABLE[0] + dx, 2.5, TABLE[2] - 3.1], [1.7, 2.2, 0.25], "#A8603A");
      b.boite([TABLE[0] + dx, 0.65, TABLE[2] - 2.3], [1.3, 1.3, 1.3], "#7A4A2E");
    }
    // lampe suspendue (lum) et fenêtre sur le ciel
    l.boite([TABLE[0], 5.1, TABLE[2]], [1.4, 0.8, 1.4], "#FFD9A0");
    b.boite([TABLE[0], 5.8, TABLE[2]], [0.1, 0.6, 0.1], "#14161E");
    b.boite([-30.5, 3.8, ZF + 0.3], [4.2, 3.2, 0.2], "#F4EAD2");
    l.boite([-30.5, 3.8, ZF + 0.42], [3.6, 2.7, 0.1], "#BFE0FF");
    b.boite([-30.5, 3.8, ZF + 0.48], [0.2, 2.7, 0.1], "#F4EAD2");
    b.boite([-32.4, 3.8, ZF + 0.5], [0.9, 3.4, 0.2], "#C9707A");
    b.boite([-28.6, 3.8, ZF + 0.5], [0.9, 3.4, 0.2], "#C9707A");
    // étagère aux cadres, tapis, plante
    b.boite([-25.0, 3.6, ZF + 0.5], [3.4, 0.2, 0.9], "#7A4A2E");
    ["#E8805A", "#4A90D8", "#F4D03A"].forEach((c, k) => b.boite([-26.0 + k * 1.0, 4.3, ZF + 0.6], [0.7, 0.9, 0.12], c));
    b.quad([-31, 0.16, -13.5], [-31, 0.16, -8.5], [-25.5, 0.16, -8.5], [-25.5, 0.16, -13.5], "#C9707A");
    plante(B, -33, -4.5, 0);
  }
}

// ------------------------------------------------------------------ Le garage de la voisine (étage 50, double hauteur)
function etage50(B: Bati) {
  const { b, l } = B;
  const y = Y50;
  const h = 2 * H;
  b.boite([0, y - 0.4, -6], [XD - XG + 4, 0.8, 24], "#3A3A46");
  // sol d'asphalte, marquage jaune
  b.boite([0, y + 0.05, -6], [XD - XG, 0.1, 24], "#4A4652");
  for (let k = 0; k < 8; k++) b.boite([-28 + k * 8, y + 0.13, -9], [0.4, 0.04, 8], "#F4D03A");
  b.boite([0, y + 0.14, -4.6], [XD - XG - 4, 0.04, 0.4], "#F4D03A");
  // fond orange, grandes baies sur le ciel, piliers
  const mur = "#E8884A";
  b.boite([0, y + 1.4, ZF - 0.5], [XD - XG, 2.8, 1.0], mur);
  b.boite([0, y + h - 0.9, ZF - 0.5], [XD - XG, 2.2, 1.0], mur);
  for (let k = 0; k < 7; k++) b.boite([-30 + k * 10, y + h / 2, ZF - 0.5], [2.4, h - 0.8, 1.0], mur);
  b.boite([XG - 1, y + h / 2 - 0.4, -6], [2, h, 24], "#3A3A46");
  b.boite([XD + 1, y + h / 2 - 0.4, -6], [2, h, 24], "#3A3A46");
  for (const x of [-20, 20]) b.boite([x, y + h / 2 - 0.4, -2], [2.2, h, 2.2], "#9A7A66");
  b.boite([0, y + h - 0.9, -4], [XD - XG, 1.0, 1.2], "#5A3A33");
  // voitures garées (la voiture de la voisine est dessinée à part, elle bouge)
  voiture(B, -22, y, -11, 0.3, "#F4C23A");
  voiture(B, 24, y, -9, -0.25, "#3A7AD8");
  voiture(B, 6, y, -14.2, 0.05, "#7A8AA0");
  // rampe lumineuse au plafond
  for (const x of [-26, -13, 0, 13, 26]) l.boite([x, y + h - 1.5, -9], [5.4, 0.2, 1.0], "#FFF2C8");
  // cônes de chantier
  for (const x of [-9, 9]) {
    b.cone([x, y, -1.5], 0.7, 1.4, "#F07A2A", 6);
    b.boite([x, y + 0.9, -1.5], [0.9, 0.2, 0.9], "#FFFFFF");
  }
}

// ------------------------------------------------------------------ La salle des cerceaux (étage 80, double hauteur) : de grandes baies ouvertes sur le ciel
function etage80(B: Bati) {
  const { b, l } = B;
  const y = Y80;
  const h = 2 * H;
  b.boite([0, y - 0.4, -6], [XD - XG + 4, 0.8, 24], "#3A3A5A");
  b.boite([0, y + 0.05, -6], [XD - XG, 0.1, 24], "#C9D6F2");
  for (let k = 0; k < 6; k++) b.quad([-30 + k * 12, y + 0.12, -16], [-30 + k * 12, y + 0.12, 4], [-29.2 + k * 12, y + 0.12, 4], [-29.2 + k * 12, y + 0.12, -16], "#9AB0E0");
  const mur = "#6A7AD8";
  b.boite([0, y + 1.0, ZF - 0.5], [XD - XG, 2.0, 1.0], mur);
  b.boite([0, y + h - 0.7, ZF - 0.5], [XD - XG, 1.6, 1.0], mur);
  for (let k = 0; k < 5; k++) b.boite([-32 + k * 16, y + h / 2, ZF - 0.5], [3.2, h - 0.8, 1.0], mur);
  b.boite([XG - 1, y + h / 2 - 0.4, -6], [2, h, 24], "#3A3A5A");
  b.boite([XD + 1, y + h / 2 - 0.4, -6], [2, h, 24], "#3A3A5A");
  for (const x of [-24, -8, 8, 24]) l.boite([x, y + h - 1.5, -9], [4.4, 0.2, 1.0], "#E0F0FF");
  // fauteuil de repos du cousin
  b.boite([-27, y + 0.6, -3], [3.0, 1.2, 2.4], "#F4F0FF");
  b.boite([-27, y + 1.9, -3.9], [3.0, 1.4, 0.5], "#F4F0FF");
}

// ------------------------------------------------------------------ La couronne (étage 100 et toit)
function couronne(B: Bati) {
  const { b, l } = B;
  const y = Y100;
  b.boite([0, y - 0.4, -6], [XD - XG + 4, 0.8, 24], "#8A6420");
  b.boite([0, y + 0.1, -6], [XD - XG, 0.2, 24], "#F4D27A");
  const mur = "#FFE9A8";
  b.boite([0, y + 3.1, ZF - 0.5], [XD - XG, 6.2, 1.0], mur);
  b.boite([XG - 1, y + 3.0, -6], [2, 7, 24], "#C98A1A");
  b.boite([XD + 1, y + 3.0, -6], [2, 7, 24], "#C98A1A");
  for (const x of [-26, -13, 0, 13, 26]) {
    b.boite([x, y + 2.4, ZF + 0.1], [3.4, 4.8, 0.25], "#FFD27A");
    l.boite([x, y + 4.0, ZF + 0.3], [2.4, 1.6, 0.12], "#FFF2C8");
  }
  b.boite([0, y + 7.2, -6], [XD - XG + 4, 0.8, 24], "#C98A1A");
  // couronne : dents d'or et pointe lumineuse
  for (let k = -4; k <= 4; k++) b.boite([k * 7.5, y + 8.6 + (Math.abs(k) % 2 ? 0 : 1.6), -6], [4.2, 2.4 + (Math.abs(k) % 2 ? 0 : 1.6), 4], "#FFD27A");
  l.boite([0, y + 12.5, -6], [3.2, 3.2, 3.2], "#FFF2C8");
  b.boite([0, y + 14.8, -6], [0.5, 2.8, 0.5], "#FFD27A");
}

// ------------------------------------------------------------------ L'immeuble entier
export function construireImmeuble(): Immeuble {
  const labels: number[] = [];
  const uvs: number[] = [];
  const idx: number[] = [];
  const tranches: Tranche[] = [];
  for (let c = 0; c < NCH; c++) {
    const b = new Batisseur(true);
    const l = new Batisseur(true);
    const B: Bati = { b, l };
    if (c === 20) couronne(B);
    else {
      for (let n = c * CH; n < c * CH + CH; n++) {
        if (n === 0) hall(B);
        else if (n === 50) etage50(B);
        else if (n === 80) etage80(B);
        else if (n === 51 || n === 81) continue;
        else etageGenerique(B, n, labels, uvs, idx);
      }
    }
    tranches.push({ ext: b.construire(), lum: l.construire() });
  }
  // plaquettes d'étage numérotées (une seule géométrie texturée)
  const gl = new THREE.BufferGeometry();
  gl.setAttribute("position", new THREE.Float32BufferAttribute(labels, 3));
  gl.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  gl.setIndex(idx);
  // la ville autour (silhouettes lointaines), le sol
  const bv = new Batisseur(false);
  const lv = new Batisseur(false);
  for (let i = 0; i < 70; i++) {
    const a = (i / 70) * PI * 2 + alea(i) * 0.05;
    const r = 120 + alea(i * 3) * 240;
    const h = 10 + alea(i * 5) * (r > 240 ? 90 : 55);
    const w = 8 + alea(i * 7) * 14;
    const x = Math.sin(a) * r;
    const z = -40 + Math.cos(a) * r;
    if (Math.abs(x) < 70 && z > -60 && z < 60) continue;
    bv.boite([x, h / 2, z], [w, h, w * (0.8 + alea(i) * 0.5)], ["#5A6A8E", "#6A7A9E", "#4A5A7E", "#7A6A8E"][i % 4]);
    for (let k = 0; k < 4; k++) lv.boite([x, 4 + k * (h / 5) + alea(i + k) * 2, z + w * 0.4 + 0.1], [w * 0.7, 1.2, 0.2], "#FFE2A0");
  }
  const bs = new Batisseur(false);
  bs.boite([0, -0.6, -6], [1400, 1.2, 1400], "#4A5A48");
  bs.boite([0, -0.3, 20], [150, 0.5, 40], "#5A5E68");
  // le trottoir devant le hall
  bs.boite([0, 0.0, 12], [140, 0.4, 12], "#7A7A82");
  // éclairage d'urgence du hall (rouge, après la panne)
  const bu = new Batisseur(false);
  for (const x of [-26, -14, 0, 14, 26]) bu.boite([x, H - 1.2, -17.2], [3.0, 0.3, 0.3], "#FF3A2A");
  for (const x of ASC_X) bu.boite([x, ASC_H + 1.2, ZF + 0.4], [1.8, 0.5, 0.1], "#FF3A2A");
  bu.boite([MIEN.x, ASC_H + 1.35, ZF + 0.45], [2.4, 0.5, 0.1], "#3AF080");
  return { tranches, labels: gl, ville: bv.construire(), villeLum: lv.construire(), sol: bs.construire(), urgence: bu.construire() };
}

// ------------------------------------------------------------------ Le sous-sol interdit
export function construireSous(): Sous {
  const b = new Batisseur(true);
  const l = new Batisseur(true);
  const o = new Batisseur(true);
  const y = BY;
  const haut = 32;
  // sol, murs, plafond : béton brut
  b.boite([0, y - 0.5, -10], [110, 1.0, 100], "#2A2C3A");
  b.boite([0, y + haut + 0.5, -10], [110, 1.0, 100], "#1E2030");
  b.boite([0, y + haut / 2, -60], [110, haut, 1.2], "#252838");
  b.boite([-55, y + haut / 2, -10], [1.2, haut, 100], "#252838");
  b.boite([55, y + haut / 2, -10], [1.2, haut, 100], "#252838");
  b.boite([0, y + haut / 2, 36], [110, haut, 1.2], "#252838");
  // piliers de pierre, tuyaux
  for (let k = -3; k <= 3; k++) {
    if (k === 0) continue;
    b.boite([k * 14, y + haut / 2, -52], [3.0, haut, 3.0], "#34384A");
    b.boite([k * 14, y + haut - 2, -52], [8, 2.2, 3.4], "#3A3F54");
  }
  for (const x of [-40, 40]) {
    b.boite([x, y + haut / 2, 18], [3.4, haut, 3.4], "#34384A");
    b.boite([x, y + haut / 2, -26], [3.4, haut, 3.4], "#34384A");
    b.cylindre([x + (x > 0 ? -2.4 : 2.4), y, 18], 0.5, haut, "#4A4E64", 8);
  }
  b.boite([0, y + haut - 3, 20], [100, 1.0, 1.0], "#4A4E64");
  b.boite([0, y + haut - 4.5, 12], [100, 0.8, 0.8], "#3A3F54");
  // l'ancre du quai : la cabine (ouverte côté -z), son toit, la lampe
  {
    const z0 = DOCK.z0;
    const z1 = DOCK.z1;
    b.boite([DOCK.x, y + 0.2, (z0 + z1) / 2], [8.4, 0.4, z1 - z0], "#3A2A1E");
    b.boite([DOCK.x, y + 3.4, z1 + 0.3], [8.4, 6.8, 0.6], "#7A2A2E");
    b.boite([DOCK.x - 4.2, y + 3.4, (z0 + z1) / 2 + 0.2], [0.5, 6.8, z1 - z0 + 0.4], "#6A2226");
    b.boite([DOCK.x + 4.2, y + 3.4, (z0 + z1) / 2 + 0.2], [0.5, 6.8, z1 - z0 + 0.4], "#6A2226");
    b.boite([DOCK.x, y + 7.0, (z0 + z1) / 2 + 0.2], [9.0, 0.5, z1 - z0 + 0.6], "#5A3A22");
    b.boite([DOCK.x, y + 1.2, z1 - 0.2], [7.6, 0.2, 0.4], "#B88A3A");
    l.boite([DOCK.x, y + 6.6, (z0 + z1) / 2 + 0.2], [3.0, 0.2, 3.0], "#FFD9A0");
    // le portail interdit : deux montants et un linteau rayé jaune et noir
    b.boite([-9, y + 7, 2], [1.6, 14, 1.6], "#F4C23A");
    b.boite([9, y + 7, 2], [1.6, 14, 1.6], "#F4C23A");
    b.boite([0, y + 14.2, 2], [19.6, 2.0, 1.6], "#F4C23A");
    for (let k = -4; k <= 4; k++) b.boite([k * 2.2, y + 14.2, 2.85], [1.0, 1.9, 0.12], "#14161E", [0, 0, 0.6]);
    for (const x of [-9, 9]) for (let k = 0; k < 6; k++) b.boite([x, y + 1.2 + k * 2.2, 2.85], [1.5, 1.0, 0.12], "#14161E", [0, 0, 0.6]);
    l.boite([-9, y + 15.6, 2], [0.7, 0.7, 0.7], "#FF3A2A");
    l.boite([9, y + 15.6, 2], [0.7, 0.7, 0.7], "#FF3A2A");
  }
  // la balance géante : socle, colonne centrale, fléau, chaînes, plateaux, marches
  {
    const { x, z, haut: H0, demi, plateau, rayon, hPlateau } = BAL;
    b.cylindre([x, y, z], 22, 1.0, "#34384A", 32);
    b.cylindre([x, y + 1.0, z], 20, 0.35, "#2A2C3A", 32);
    b.cylindre([x, y + 1.0, z], 10, 6.0, "#3A3F54", 18, 6);
    b.boite([x, y + 14, z], [3.4, 28, 3.0], "#4A4E64");
    b.boite([x, y + H0 + 1.0, z], [demi * 2 + 8, 1.6, 2.2], "#B88A3A");
    b.boite([x, y + H0 + 2.4, z], [5, 1.8, 2.8], "#B88A3A");
    b.boite([x - demi - 0.2, y + H0 + 1.0, z], [1.4, 2.4, 2.8], "#8A6420");
    b.boite([x + demi + 0.2, y + H0 + 1.0, z], [1.4, 2.4, 2.8], "#8A6420");
    for (const s of [-1, 1]) {
      const px = x + s * plateau;
      // quatre chaînes par plateau (fines colonnes inclinées)
      for (const dz of [-1, 1]) {
        for (const dx of [-1, 1]) {
          const hx = x + s * demi + dx * 0.4;
          const bx = px + dx * rayon * 0.7;
          const long = H0 + 0.2 - hPlateau;
          b.boite([(hx + bx) / 2, y + (H0 + 0.2 + hPlateau) / 2, z + dz * rayon * 0.5], [0.3, long, 0.3], "#6A6E84", [0, 0, ((bx - hx) / long) * -1]);
        }
      }
      b.cylindre([px, y + hPlateau - 0.8, z], rayon, 0.8, "#4A4E64", 28);
      b.cylindre([px, y + hPlateau - 0.2, z], rayon + 0.3, 0.3, "#B88A3A", 28);
      b.cylindre([px, y + hPlateau - 0.1, z], rayon - 0.3, 0.12, "#3A3F54", 28);
    }
    // marches du plateau de gauche
    b.boite([x - plateau + rayon + 1.2, y + 0.35, z], [2.6, 0.7, 5.0], "#4A4E64");
    // pavé de la balance : gravures lumineuses (or)
    for (const r of [26, 30]) {
      for (let k = 0; k < 40; k++) {
        const a = (k / 40) * PI * 2;
        o.boite([x + Math.cos(a) * r, y + 0.04, z + Math.sin(a) * r], [2.0, 0.06, 0.4], "#FFD27A", [0, -a, 0]);
      }
    }
    for (let k = 0; k < 24; k++) {
      const a = (k / 24) * PI * 2;
      o.boite([x + Math.cos(a) * 14.5, y + 1.04, z + Math.sin(a) * 14.5], [3.0, 0.05, 0.3], "#FFD27A", [0, -a, 0]);
    }
    o.boite([x, y + H0 + 1.0, z + 1.15], [demi * 2 + 6, 0.3, 0.12], "#FFE9A8");
    o.boite([x, y + H0 + 2.4, z + 1.45], [4, 1.2, 0.1], "#FFE9A8");
    for (const s of [-1, 1]) o.cylindre([x + s * plateau, y + hPlateau + 0.02, z], rayon - 0.55, 0.06, "#FFD27A", 28);
    // quatre lampes bleues éteintes autour du socle
    for (const a of [0.8, 2.3, 3.9, 5.4]) l.boite([x + Math.cos(a) * 23, y + 1.8, z + Math.sin(a) * 23], [0.7, 1.4, 0.7], "#6AB8FF");
  }
  // lumières de secours du sous-sol : bandeaux verts, pâles
  for (const x of [-36, -24, 24, 36]) l.boite([x, y + 8, 35.2], [4.0, 0.3, 0.2], "#6AF0A8");
  for (const z of [30, 10, -8, -26, -44]) {
    l.boite([-54.2, y + 9, z], [0.2, 0.3, 3.0], "#6AF0A8");
    l.boite([54.2, y + 9, z], [0.2, 0.3, 3.0], "#6AF0A8");
  }
  return { ext: b.construire(), lum: l.construire(), or: o.construire() };
}

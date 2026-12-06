/**
 * Lieu « theatre » — géométrie fixe du théâtre municipal abandonné (UNE seule géométrie fusionnée par zone). L'éclairage est « cuit » : la seule lumière est
 * l'ampoule suspendue au-dessus de la scène (BULBE) ; chaque cellule de mur, de sol ou de siège reçoit une couleur dépendant de sa distance à l'ampoule
 * (ambre près d'elle, lie-de-vin profond loin). La zone entière est ensuite assombrie d'un coup quand l'ampoule baisse (voir Decor.tsx).
 * Repères : scène y = 2 (z de -26 à 0,6), fosse d'orchestre (z 0,6 à 3,4, fond y = -2,2), parterre en pente (yParterre), balcon au fond (z > 38), loges le long des murs.
 */
import * as THREE from "three";
import { Batisseur, type V3 } from "../../../../geo";
import { BULBE, X_SIEGE, Y_SCENE, Z_RANG, yParterre } from "./histoire";

const PI = Math.PI;
export const alea = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** Facteur de lumière (rvb, peut dépasser 1) reçu en un point : lumière d'ambre de l'ampoule + très faible fond lie-de-vin. */
export function lumiere(x: number, y: number, z: number): [number, number, number] {
  const dx = x - BULBE[0];
  const dy = (y - BULBE[1]) * 0.75;
  const dz = z - BULBE[2];
  const I = 2.3 / (1 + (dx * dx + dy * dy + dz * dz) / 42);
  return [0.34 + I * 1.0, 0.115 + I * 0.74, 0.15 + I * 0.42];
}

const hex2 = (h: string): [number, number, number] => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];
const toHex = (r: number, g: number, b: number) => {
  const q = (v: number) => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, "0");
  return `#${q(r)}${q(g)}${q(b)}`;
};
/** Couleur d'aplat éclairée au point (x, y, z) : renvoie [hex, lum] pour Batisseur (lum > 1 = surexposé). */
function eclaire(c: string, x: number, y: number, z: number, k = 1): [string, number] {
  const [r, g, b] = hex2(c);
  const l = lumiere(x, y, z);
  const R = r * l[0] * k;
  const G = g * l[1] * k;
  const Bl = b * l[2] * k;
  const m = Math.max(1, R, G, Bl);
  return [toHex(R / m, G / m, Bl / m), m];
}

type Opt = { cell?: number; k?: number; brut?: boolean };
/** Boîte éclairée (subdivisée en cellules pour que la lumière varie sur les grandes surfaces). */
function bx(b: Batisseur, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: string, o: Opt = {}) {
  const cell = o.cell ?? 4;
  const nx = Math.max(1, Math.ceil((x1 - x0) / cell));
  const ny = Math.max(1, Math.ceil((y1 - y0) / cell));
  const nz = Math.max(1, Math.ceil((z1 - z0) / cell));
  const sx = (x1 - x0) / nx;
  const sy = (y1 - y0) / ny;
  const sz = (z1 - z0) / nz;
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < ny; j++)
      for (let k = 0; k < nz; k++) {
        const cx = x0 + sx * (i + 0.5);
        const cy = y0 + sy * (j + 0.5);
        const cz = z0 + sz * (k + 0.5);
        if (o.brut) b.boite([cx, cy, cz], [sx, sy, sz], c);
        else {
          const [h, lum] = eclaire(c, cx, cy, cz, o.k ?? 1);
          b.boite([cx, cy, cz], [sx, sy, sz], h, undefined, lum);
        }
      }
}
/** Boîte tournée (planches, débris) éclairée au centre. */
function bxr(b: Batisseur, p: V3, s: V3, c: string, r: V3, k = 1) {
  const [h, lum] = eclaire(c, p[0], p[1], p[2], k);
  b.boite(p, s, h, r, lum);
}
/** Pente douce du parterre : quadrilatères éclairés par cellule. */
function pente(b: Batisseur, x0: number, x1: number, z0: number, z1: number, c: string, k = 1) {
  const cx = Math.max(1, Math.ceil((x1 - x0) / 3.5));
  const cz = Math.max(1, Math.ceil((z1 - z0) / 3));
  for (let i = 0; i < cx; i++)
    for (let j = 0; j < cz; j++) {
      const a = x0 + ((x1 - x0) * i) / cx;
      const d = x0 + ((x1 - x0) * (i + 1)) / cx;
      const e = z0 + ((z1 - z0) * j) / cz;
      const f = z0 + ((z1 - z0) * (j + 1)) / cz;
      const [h, lum] = eclaire(c, (a + d) / 2, yParterre((e + f) / 2), (e + f) / 2, k * (0.88 + 0.24 * alea(i * 13 + j * 7)));
      // sens du dessus (+y) : (a,e) → (a,f) → (d,f) → (d,e)
      b.quad([a, yParterre(e), e], [a, yParterre(f), f], [d, yParterre(f), f], [d, yParterre(e), e], h, lum);
    }
}

const ROUGE = ["#8E1B26", "#7A1520", "#A0222C", "#6A111C"];
const OR = "#B98B3C";
const OR_P = "#8C6A2C";
const BOIS = "#4E3326";
const PLATRE = "#6A4A44";

export type DonneesTheatre = {
  /** têtes de silhouettes de spectateurs (pour de petits halos de contour) */
  silhouettes: V3[];
};

export type ZonesTheatre = { salle: THREE.BufferGeometry; ampoule: THREE.BufferGeometry; donnees: DonneesTheatre };

export function construireTheatre(): ZonesTheatre {
  const b = new Batisseur(true);
  const L = new Batisseur(true);
  const d: DonneesTheatre = { silhouettes: [] };

  // ------------------------------------------------------------------ Scène
  bx(b, -23, 23, 1.2, Y_SCENE, -27, 0, "#6B4630", { cell: 2.5 });
  // planches : joints sombres
  for (let z = -26; z < 0; z += 1.6) bx(b, -22.5, 22.5, Y_SCENE, Y_SCENE + 0.03, z, z + 0.07, "#2A1A14", { cell: 6, k: 0.9 });
  // devant de scène (lèvre dorée) + panneaux
  bx(b, -23, 23, 0, Y_SCENE, 0, 0.6, "#5A3A2A", { cell: 3 });
  bx(b, -23, 23, Y_SCENE, Y_SCENE + 0.25, -0.2, 0.7, OR, { cell: 3 });
  for (let x = -21; x <= 21; x += 3) bx(b, x - 0.7, x + 0.7, 0.35, 1.65, 0.6, 0.72, "#7A5A2A", { cell: 3 });
  // rampe dorée : petites lampes de rampe (éteintes)
  for (let x = -20; x <= 20; x += 2.5) bx(b, x - 0.3, x + 0.3, Y_SCENE + 0.25, Y_SCENE + 0.6, 0.15, 0.55, "#4A3A2A", { cell: 3 });
  // fosse d'orchestre
  bx(b, -11, 11, -2.4, -2.2, 0.6, 3.6, "#2A1A18", { cell: 2.5 });
  bx(b, -11.2, -11, -2.4, 2, 0.6, 3.6, "#2A1816", { cell: 3 });
  bx(b, 11, 11.2, -2.4, 0, 0.6, 3.6, "#2A1816", { cell: 3 });
  bx(b, -11.2, 11.2, -2.4, 0.9, 3.4, 3.8, "#4A2A22", { cell: 3 });
  bx(b, -11.2, 11.2, 0.9, 1.15, 3.3, 3.9, OR_P, { cell: 3 });
  // sol autour de la fosse (côtés)
  bx(b, -23, -11.2, -1, 0, 0.6, 3.8, "#3A2020", { cell: 3 });
  bx(b, 11.2, 23, -1, 0, 0.6, 3.8, "#3A2020", { cell: 3 });
  // pupitres, chaises et timbale dans la fosse
  for (const x of [-6, -3, 0, 3, 6]) {
    bx(b, x - 0.6, x + 0.6, -2.2, -1.7, 1.4, 2.2, "#3A2A1E", { cell: 3 });
    bx(b, x - 0.05, x + 0.05, -1.7, -0.5, 1.7, 1.8, "#222222", { cell: 3 });
    bxr(b, [x, -0.35, 1.6], [0.9, 0.06, 0.55], "#D8D0BC", [0.5, 0, 0]);
  }
  b.cylindre([8, -2.2, 2.2], 1.1, 1.0, "#6A3A2A", 10);
  b.cylindre([8, -1.2, 2.2], 1.1, 0.06, "#D8CCB0", 10);

  // escalier côté jardin
  for (let i = 0; i < 4; i++) bx(b, 13, 16, 0, 0.5 * (i + 1), 2.85 - 0.75 * i - 0.37, 2.85 - 0.75 * i + 0.38, "#5A3A28", { cell: 3 });
  bx(b, 12.8, 13, 0, 1.2, 0.5, 3.4, OR_P, { cell: 3 });
  bx(b, 16, 16.2, 0, 1.2, 0.5, 3.4, OR_P, { cell: 3 });

  // ------------------------------------------------------------------ Proscenium, rideaux rouges, cintres
  bx(b, -23, 23, 17, 23, -1.2, 0.8, "#5A2A2A", { cell: 4 });
  bx(b, -23, 23, 16.6, 17.1, -1.4, 1.0, OR, { cell: 4 });
  bx(b, -4.5, 4.5, 18, 22, 0.8, 1.2, OR, { cell: 3 });
  bx(b, -3, 3, 19, 21, 1.2, 1.5, "#E0B860", { cell: 3 });
  for (const s of [-1, 1]) {
    bx(b, s * 17.5 - 1, s * 17.5 + 1, 2, 17, -1.2, 0.8, "#5A2A2A", { cell: 4 });
    bx(b, s * 17.5 - 0.35, s * 17.5 + 0.35, 2, 17, 0.8, 1.15, OR, { cell: 4 });
    for (let y = 3; y < 17; y += 3) bx(b, s * 17.5 - 1.2, s * 17.5 + 1.2, y, y + 0.35, 0.6, 1.0, OR_P, { cell: 4 });
  }
  // lambrequin : bandes rouges aux franges dorées
  for (let i = 0; i < 17; i++) {
    const x = -16.8 + i * 2.1;
    const h = 2.4 + 1.2 * Math.abs(Math.sin(i * 0.9)) + (i % 2) * 0.5;
    bx(b, x - 1.0, x + 1.0, 16.6 - h, 16.6, -0.6, 0.5, ROUGE[i % 4], { cell: 2.2 });
    bx(b, x - 1.0, x + 1.0, 16.6 - h - 0.25, 16.6 - h, -0.6, 0.55, OR, { cell: 2.2 });
  }
  // grands rideaux latéraux : plis alternés, bas déchiré
  for (const s of [-1, 1]) {
    for (let i = 0; i < 9; i++) {
      const x = s * (9.2 + i * 0.95);
      const bas = i < 3 ? 2 + alea(i + 3 + s) * 0.4 : 2 + alea(i * 3 + s * 5) * 3.6;
      bx(b, x - 0.5, x + 0.5, bas, 16.6, -0.5 + (i % 2) * 0.35, 0.1 + (i % 2) * 0.35, ROUGE[(i + (s > 0 ? 1 : 0)) % 4], { cell: 2.4 });
    }
    // embrasse (cordon doré) et frange
    bx(b, s * 9 - 0.3, s * 18, 7.0, 7.3, -0.3, 0.6, OR, { cell: 4 });
  }
  // rideau de fond (z = -25) : plis ; une déchirure au centre laisse voir le mur noir
  for (let i = 0; i < 18; i++) {
    const x = -21 + i * 2.4;
    const dech = Math.abs(x) < 3.5 ? 6 + alea(i) * 2 : 0;
    bx(b, x - 1.2, x + 1.2, Y_SCENE + dech, 16.6, -25.4 + (i % 2) * 0.5, -24.9 + (i % 2) * 0.5, ROUGE[i % 4], { cell: 2.6, k: 0.85 });
  }
  bx(b, -23, 23, 1.2, 24, -27.5, -26.5, "#241418", { cell: 6 });
  // cintres : dessus de scène sombre + passerelles
  bx(b, -23, 23, 22, 28, -27, 0, "#1E1014", { cell: 6 });
  for (let z = -22; z < 0; z += 7) bx(b, -23, 23, 21.5, 22, z, z + 0.5, "#3A2A22", { cell: 6 });

  // ------------------------------------------------------------------ Objets de scène abandonnés
  // piano droit
  bx(b, -13.8, -9.4, 2, 5.4, -6.9, -5.1, "#33211C", { cell: 3 });
  bx(b, -13.9, -9.3, 5.4, 5.7, -7.0, -5.0, "#4A3028", { cell: 3 });
  bx(b, -13.4, -9.8, 3.55, 3.7, -5.1, -4.5, "#E9E0CC", { cell: 3 });
  bx(b, -13.4, -9.8, 3.45, 3.55, -5.1, -4.55, "#1A1210", { cell: 3 });
  bx(b, -12.4, -10.8, 2, 2.9, -4.3, -3.3, "#3A2A22", { cell: 3 });
  // tas de chaises
  for (let i = 0; i < 5; i++) {
    bx(b, 11, 12.4, 2 + i * 0.35, 2.3 + i * 0.35, -7.4 + i * 0.15, -6.2 + i * 0.15, "#5A3A2A", { cell: 3 });
    bx(b, 11, 12.4, 2.3 + i * 0.35, 4.0 + i * 0.35, -7.5 + i * 0.15, -7.35 + i * 0.15, "#4A2E22", { cell: 3 });
  }
  // caisses, échelle, décors peints
  bx(b, -16, -13.6, 2, 3.5, -18.2, -16, "#5A4026", { cell: 3 });
  bx(b, -15.2, -13.2, 3.5, 4.8, -17.6, -16.2, "#4A3320", { cell: 3 });
  bx(b, -13.2, -11.6, 2, 3.0, -17.6, -16.3, "#5A4026", { cell: 3 });
  for (const s of [-1, 1]) bxr(b, [15.6 + s * 0.45, 7.2, -19.4], [0.18, 10.6, 0.2], "#6A4A2C", [0, 0, -0.25]);
  for (let i = 0; i < 6; i++) bxr(b, [15.6 - 0.05 * i, 3.2 + i * 1.5, -19.4], [1.2, 0.14, 0.14], "#6A4A2C", [0, 0, -0.25]);
  bxr(b, [-5.5, 6.4, -22.4], [7, 8.8, 0.25], "#7C8EA6", [-0.1, 0.1, 0.06], 0.9);
  bxr(b, [-5.3, 6.6, -22.2], [5.6, 6.6, 0.1], "#C9A864", [-0.1, 0.1, 0.06], 0.9);
  bxr(b, [6.2, 5.6, -22.5], [6, 7.2, 0.25], "#6E5A7A", [-0.08, -0.12, -0.05], 0.9);
  // planches tombées et morceaux de plâtre autour de la lumière
  for (let i = 0; i < 9; i++) {
    const a = alea(i + 11) * 6.28;
    const r = 3 + alea(i + 31) * 7;
    bxr(b, [Math.sin(a) * r, Y_SCENE + 0.1, -10 + Math.cos(a) * r * 0.7], [1.2 + alea(i) * 2.4, 0.16, 0.34], "#3C281E", [0, a, 0]);
  }
  for (let i = 0; i < 16; i++) {
    const a = alea(i + 51) * 6.28;
    const r = 1.5 + alea(i + 71) * 9;
    bxr(b, [Math.sin(a) * r, Y_SCENE + 0.1, -10 + Math.cos(a) * r * 0.8], [0.3 + alea(i + 3) * 0.5, 0.22, 0.3 + alea(i + 9) * 0.4], "#7A6A60", [0, a, 0.2]);
  }
  // ------------------------------------------------------------------ Salle : sol en pente, tapis, murs, plafond
  pente(b, -22.5, -3.2, 3.8, 47, "#46181C");
  pente(b, 3.2, 22.5, 3.8, 47, "#46181C");
  pente(b, -3.2, 3.2, 3.8, 47, "#7A1C24", 1.05); // allée centrale (tapis)
  // murs de fond et latéraux
  for (const s of [-1, 1]) {
    bx(b, s * 22.5, s * 26, -1, 25, -27, 47, PLATRE, { cell: 3.5 });
    // lambris bas et corniche
    bx(b, s * 22.3, s * 22.5 + s * 0.05, 0, 3, 2, 47, BOIS, { cell: 3.5 });
    bx(b, s * 22.2, s * 22.5, 20, 21, 0, 47, OR_P, { cell: 4 });
    // pilastres dorés
    for (let z = 4; z < 47; z += 6) {
      bx(b, s * 22 - 0.0 - 0.3, s * 22 + 0.5, 0, 21, z - 0.7, z + 0.7, "#7A5A3A", { cell: 3.5 });
      bx(b, s * 21.7 - 0.4, s * 22 + 0.6, 17.4, 18.2, z - 0.9, z + 0.9, OR, { cell: 3.5 });
    }
    // plaques de plâtre écaillé (taches plus claires / sombres)
    for (let i = 0; i < 26; i++) {
      const z = 2 + alea(i * 3 + s) * 44;
      const y = 3 + alea(i * 7 + s * 3) * 15;
      bx(b, s * 22.1, s * 22.5, y, y + 1.4 + alea(i) * 2, z, z + 1.4 + alea(i + 9) * 2.4, i % 3 ? "#8A6A60" : "#3C2624", { cell: 4 });
    }
    // loges : deux niveaux
    for (let t = 0; t < 2; t++) {
      const y0 = 7 + 6.5 * t;
      for (let z = 8; z < 44; z += 6) {
        bx(b, s * 19.2, s * 22.1, y0 - 0.6, y0, z - 2.5, z + 2.5, "#4A2A22", { cell: 3.5 });
        bx(b, s * 19.0, s * 19.5, y0, y0 + 1.7, z - 2.6, z + 2.6, ROUGE[(z / 6 + t) % 4 | 0], { cell: 3.5 });
        bx(b, s * 18.9, s * 19.6, y0 + 1.7, y0 + 2.0, z - 2.7, z + 2.7, OR, { cell: 3.5 });
        bx(b, s * 21.2, s * 22.0, y0, y0 + 5.2, z - 2.5, z - 1.4, ROUGE[(z / 6) % 4 | 0], { cell: 3 });
        bx(b, s * 21.2, s * 22.0, y0, y0 + 5.2, z + 1.4, z + 2.5, ROUGE[(z / 6 + 2) % 4 | 0], { cell: 3 });
        bx(b, s * 21.4, s * 22.1, y0 + 5.2, y0 + 5.9, z - 2.6, z + 2.6, OR_P, { cell: 3 });
      }
    }
  }
  // mur du fond (avec la cabine de projection)
  bx(b, -22.5, 22.5, -1, 25, 47, 50, PLATRE, { cell: 4 });
  bx(b, -2, 2, 12.5, 14.5, 46.6, 47, "#0A0508", { cell: 4 });
  // balcon : sol, rampe de sièges, garde-corps rouge et or, colonnes
  bx(b, -22.5, 22.5, 10.2, 11, 36, 47, "#3A1A1E", { cell: 4 });
  bx(b, -22.5, 22.5, 11, 11.4, 36, 47, "#58181E", { cell: 4 });
  bx(b, -22.5, 22.5, 8.0, 10.3, 36, 47, "#241214", { cell: 5 });
  bx(b, -22.5, 22.5, 11.4, 13.3, 36, 36.6, ROUGE[1], { cell: 4 });
  bx(b, -22.5, 22.5, 13.3, 13.7, 35.9, 36.9, OR, { cell: 4 });
  for (const x of [-15, -5, 5, 15]) bx(b, x - 0.8, x + 0.8, 5, 10.3, 36.1, 37.5, "#6A4A2C", { cell: 4 });
  for (let k = 0; k < 3; k++) {
    for (const s of [-1, 1])
      for (let j = 0; j < 8; j++) {
        const x = s * (2.8 + j * 2.2);
        bx(b, x - 0.9, x + 0.9, 11.4 + k * 0.6, 11.9 + k * 0.6, 38.6 + k * 2.5, 39.8 + k * 2.5, "#6A141C", { cell: 3, k: 0.8 });
        bx(b, x - 0.9, x + 0.9, 11.4 + k * 0.6, 13.3 + k * 0.6, 40 + k * 2.5, 40.3 + k * 2.5, "#580F16", { cell: 3, k: 0.8 });
      }
  }
  // plafond : poutres, médaillon, câbles du lustre tombé
  bx(b, -22.5, 22.5, 24.2, 25.5, -27, 50, "#1C0E12", { cell: 6 });
  for (let z = -2; z < 47; z += 7) bx(b, -22.5, 22.5, 23.2, 24.3, z, z + 1.0, "#4A3028", { cell: 6 });
  bx(b, -5, 5, 24.0, 24.3, 14, 24, OR_P, { cell: 4, k: 0.8 });
  for (let i = 0; i < 4; i++) bx(b, 0.2 + i * 0.5 - 1, 0.3 + i * 0.5 - 1, 18, 24.2, 18 + i * 1.3, 18.1 + i * 1.3, "#2A2A2E", { cell: 8 });

  // ------------------------------------------------------------------ Lustre tombé dans l'allée
  const LX = 1.2;
  const LZ = 22.3;
  const LY = yParterre(LZ);
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * 6.283;
    bxr(b, [LX + Math.sin(a) * 3.2, LY + 0.5 + 0.25 * Math.sin(a * 2), LZ + Math.cos(a) * 2.9], [0.8, 0.26, 0.5], i % 3 ? "#9FB0C8" : "#D9E2F0", [0, a, 0.15 * Math.sin(a)], 1.4);
  }
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * 6.283 + 0.2;
    bxr(b, [LX + Math.sin(a) * 1.6, LY + 0.3, LZ + Math.cos(a) * 1.5], [0.3, 0.6, 0.3], "#CFD9EA", [0.2, a, 0.1], 1.4);
  }
  bx(b, LX - 0.4, LX + 0.4, LY, LY + 0.5, LZ - 0.4, LZ + 0.4, "#4A3A2A", { cell: 3 });

  // ------------------------------------------------------------------ Sièges (rangées) et silhouettes de spectateurs
  const sil = (x: number, y: number, z: number, i: number) => {
    const h = 1.35 + alea(i) * 0.3;
    const c = "#10131F";
    const ch = "#1D2034";
    b.boite([x, y + 1.7 + h / 2 - 0.3, z + 0.05], [0.9, h, 0.5], c, undefined, 0.55);
    b.boite([x, y + 2.05 + h, z + 0.05], [0.62, 0.7, 0.62], ch, undefined, 0.7);
    if (i % 5 === 0) b.boite([x, y + 2.5 + h, z + 0.05], [0.9, 0.12, 0.9], c, undefined, 0.6); // chapeau
    else if (i % 4 === 1) b.boite([x, y + 2.52 + h, z - 0.1], [0.5, 0.26, 0.5], ch, undefined, 0.7); // chignon
    d.silhouettes.push([x, y + 2.05 + h, z]);
  };
  let n = 0;
  for (let k = 0; k < 13; k++) {
    const z = Z_RANG(k);
    const y = yParterre(z);
    for (const s of [-1, 1] as const)
      for (let j = 0; j < 8; j++) {
        const x = X_SIEGE(s, j);
        n++;
        const rouge = ROUGE[(k + j) % 4];
        // piétement
        const [hp, lp] = eclaire("#2A1A18", x, y + 0.4, z);
        b.boite([x, y + 0.45, z], [0.4, 0.9, 0.9], hp, undefined, lp);
        // assise, dossier, accoudoirs
        const rel = (k + j) % 11 === 4 ? 0.65 : 1; // quelques assises relevées
        const [h1, l1] = eclaire(rouge, x, y + 1.2, z);
        b.boite([x, y + 1.15, z - (rel < 1 ? 0.35 : 0)], [1.4, 0.45 * rel + 0.1, 1.3 * rel], h1, undefined, l1);
        const [h2, l2] = eclaire(ROUGE[(k + j + 2) % 4], x, y + 2.2, z + 0.65, 0.92);
        b.boite([x, y + 2.15, z + 0.66], [1.4, 1.95, 0.3], h2, undefined, l2);
        const [h3, l3] = eclaire(OR_P, x, y + 3.15, z + 0.66);
        b.boite([x, y + 3.15, z + 0.66], [1.46, 0.12, 0.34], h3, undefined, l3);
        if (j === 0 || j === 7) {
          const [h4, l4] = eclaire(OR_P, x, y + 1.55, z);
          b.boite([x + s * 0.75 * (j === 0 ? -1 : 1), y + 1.6, z], [0.12, 0.12, 1.1], h4, undefined, l4);
        }
        // spectateurs immobiles : une trentaine de fauteuils occupés, de préférence près de l'allée
        if (k >= 1 && alea(k * 31 + j * 7 + (s > 0 ? 100 : 0)) < (j < 3 ? 0.42 : 0.2) && !(s < 0 && j < 3 && k >= 2 && k <= 8)) sil(x, y, z, n);
      }
  }
  // fond de salle : rangées sous le balcon
  for (let k = 0; k < 3; k++) {
    const y0 = yParterre(Z_RANG(12));
    void y0;
    void k;
  }

  // ------------------------------------------------------------------ L'ampoule (zone lumineuse, non assombrie par le décor) et son câble
  const [ph, pl] = ["#3A3A3E", 1] as const;
  L.boite([BULBE[0], (BULBE[1] + 25) / 2, BULBE[2]], [0.1, 25 - BULBE[1], 0.1], ph, undefined, pl);
  L.boite([BULBE[0], BULBE[1] + 0.55, BULBE[2]], [0.34, 0.5, 0.34], "#2A2A2E", undefined, 1);
  L.boite([BULBE[0], BULBE[1], BULBE[2]], [0.62, 0.72, 0.62], "#FFE9B8", undefined, 1.6);
  for (const dx of [-0.38, 0.38]) L.boite([BULBE[0] + dx, BULBE[1], BULBE[2]], [0.04, 0.9, 0.04], "#555555", undefined, 1);
  for (const dz of [-0.38, 0.38]) L.boite([BULBE[0], BULBE[1], BULBE[2] + dz], [0.04, 0.9, 0.04], "#555555", undefined, 1);

  void THREE;
  return { salle: b.construire(), ampoule: L.construire(), donnees: d };
}

/**
 * Lieu « cantine » (règle n°4 : ne jamais s'asseoir à une table avec une place vide) — géométrie fixe, fusionnée par zones teintées.
 *   Repère : +z = vers l'entrée (porte à double battant, z = 34), -z = fond de la salle (comptoir de service, passe-plat sur la cuisine, z = -26).
 *   Salle de 40 × 60, plafond à 10,6 ; carrelage vert-de-gris, murs teal/menthe, hautes fenêtres sur la nuit, pendeloques chaudes sur 4 rangées de tables.
 *   Rangées de tables de bois (z = 22, 10, -2) de part et d'autre d'une allée centrale (|x| < 4,2) ; rangée du fond (z = -13) : deux tables de deux, toutes pleines.
 *   Table de la famille : à gauche, rangée z = 10 ; la chaise vide est la chaise du milieu du côté du fond (x = -9,7), tournée vers l'entrée.
 *   Table du narrateur : à droite, rangée z = 22 (quatre chaises, quatre assiettes préparées à la fin).
 * Dominante : vert-bleu froid (carrelage, murs, fenêtres) contre le bois et l'ambre chaud des lampes et du passe-plat. Un adulte (échelle 1) mesure ≈ 3 unités.
 */
import * as THREE from "three";
import { Batisseur, type V3 } from "../../../../geo";
import { alea } from "./outils";

const PI = Math.PI;
export const HX = 20;
export const ZF = 34;
export const ZB = -26;
export const HH = 10.6;
export const TABLE_H = 1.1; // dessus de table
export const SEAT_H = 0.55;
export const FAM_Z = 10;
export const NAR_Z = 22;

export const C = {
  mur: "#2F7C78",
  murB: "#5CB3A6",
  creme: "#DDE6D6",
  tuileA: "#3D6B6C",
  tuileB: "#33595C",
  tuileC: "#4B7C76",
  plafond: "#1B3A40",
  poutre: "#4A3020",
  bois: "#A9733F",
  boisC: "#C48B50",
  boisS: "#6A4526",
  inox: "#A9BFC2",
  inoxS: "#6E8286",
  rouge: "#C4503A",
  jaune: "#E6B24A",
  vert: "#3E9A63",
  assiette: "#EFEBDD",
};

/** Table longue : x0..x1, centre en z, avec chaises possibles. */
export type Table = { x0: number; x1: number; z: number };
export const TABLES: Table[] = [
  { x0: 4.2, x1: 15.2, z: 22 }, // table du narrateur
  { x0: -15.2, x1: -4.2, z: 22 },
  { x0: 4.2, x1: 15.2, z: 10 },
  { x0: -13.6, x1: -5.8, z: 10 }, // table de la famille
  { x0: 4.2, x1: 15.2, z: -2 },
  { x0: -15.2, x1: -4.2, z: -2 },
];
/** Tables de deux (toutes pleines) : centre x, z. */
export const PAIRES: Array<[number, number]> = [[-9.7, -13], [9.7, -13]];
/** Chaises (x, z, lacet) : côté « fond » (z - 1,35) regarde +z, côté « entrée » (z + 1,35) regarde -z. */
export const OFF = 1.35;

export const LAMPES: V3[] = [];
for (const t of TABLES) {
  const n = t.x1 - t.x0 > 9 ? 2 : 2;
  for (let i = 0; i < n; i++) LAMPES.push([t.x0 + ((i + 0.5) * (t.x1 - t.x0)) / n, 7.0, t.z]);
}
for (const [x, z] of PAIRES) LAMPES.push([x, 7.0, z]);

export type ZonesCantine = {
  salle: THREE.BufferGeometry;
  bois: THREE.BufferGeometry;
  lampes: THREE.BufferGeometry;
  comptoir: THREE.BufferGeometry;
  cuisine: THREE.BufferGeometry;
  vaisselle: THREE.BufferGeometry;
  chaise: THREE.BufferGeometry;
};

const bx = (b: Batisseur, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: string, lum = 1) =>
  b.boite([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [x1 - x0, y1 - y0, z1 - z0], c, undefined, lum);
type Trou = [number, number, number, number]; // a0, a1, y0, y1 (a = x ou z selon le mur)
/** Mur plein percé de trous : axe "x" (mur dans le plan z) ou "z" (mur dans le plan x). */
function mur(b: Batisseur, axe: "x" | "z", a0: number, a1: number, y0: number, y1: number, u0: number, u1: number, c: string, trous: Trou[] = [], lum = 1) {
  const T = [...trous].sort((p, q) => p[0] - q[0]);
  const bo = (p0: number, p1: number, q0: number, q1: number) => (axe === "x" ? bx(b, p0, p1, q0, q1, u0, u1, c, lum) : bx(b, u0, u1, q0, q1, p0, p1, c, lum));
  let cx = a0;
  for (const t of T) {
    if (t[0] > cx) bo(cx, t[0], y0, y1);
    if (t[2] > y0) bo(t[0], t[1], y0, t[2]);
    if (t[3] < y1) bo(t[0], t[1], t[3], y1);
    cx = t[1];
  }
  if (cx < a1) bo(cx, a1, y0, y1);
}

/** Chaise de cantine : assise à 0,55, dossier jusqu'à 1,6 ; regarde +z en local (lacet `ry`). */
function chaise(b: Batisseur, x: number, z: number, ry: number, k: number) {
  const col = k < 0.5 ? "#B5793F" : "#8E5A32";
  b.dans([x, 0, z], ry, () => {
    b.boite([0, 0.49, 0], [1.0, 0.12, 1.0], col);
    for (const sx of [-0.4, 0.4]) for (const sz of [-0.4, 0.4]) b.boite([sx, 0.215, sz], [0.1, 0.43, 0.1], C.boisS);
    b.boite([0, 1.0, -0.46], [1.0, 0.85, 0.09], col);
    b.boite([0, 1.5, -0.46], [1.06, 0.14, 0.12], C.boisS);
    b.boite([-0.44, 0.9, -0.46], [0.09, 1.3, 0.09], C.boisS);
    b.boite([0.44, 0.9, -0.46], [0.09, 1.3, 0.09], C.boisS);
  });
}

function table(bois: Batisseur, vais: Batisseur, t: Table, seed: number) {
  const L = t.x1 - t.x0;
  const cx = (t.x0 + t.x1) / 2;
  bois.boite([cx, 1.04, t.z], [L, 0.14, 2.0], C.bois);
  bois.boite([cx, 0.985, t.z], [L + 0.12, 0.03, 2.12], C.boisS, undefined, 0.9);
  for (const sx of [t.x0 + 0.7, t.x1 - 0.7]) {
    for (const sz of [-0.78, 0.78]) bois.boite([sx, 0.5, t.z + sz], [0.16, 1.0, 0.16], C.boisS);
    bois.boite([sx, 0.8, t.z], [0.14, 0.14, 1.6], C.boisS);
  }
  bois.boite([cx, 0.55, t.z], [L - 1.2, 0.1, 0.12], C.boisS);
  // carafe d'eau, verres, sel : posés au milieu
  const n = Math.max(2, Math.round(L / 3.6));
  for (let i = 0; i < n; i++) {
    const x = t.x0 + ((i + 0.5) * L) / n;
    vais.boite([x, 1.38, t.z], [0.34, 0.56, 0.34], "#BFEBE6", undefined, 1.1);
    vais.boite([x + 0.55, 1.28, t.z + 0.1], [0.24, 0.36, 0.24], "#CDEFE9");
    vais.boite([x - 0.5, 1.26, t.z - 0.1], [0.16, 0.32, 0.16], "#F2EBD8");
    vais.boite([x - 0.5, 1.46, t.z - 0.1], [0.18, 0.08, 0.18], "#7A8288");
  }
  void seed;
}

export function construireCantine(): ZonesCantine {
  const s = new Batisseur(true);
  const bo = new Batisseur(true);
  const la = new Batisseur(true);
  const co = new Batisseur(true);
  const cu = new Batisseur(true);
  const va = new Batisseur(true);

  // ---------- Sol : dalle sombre, carreaux en damier (quads), allée centrale plus claire
  bx(s, -HX - 2, HX + 2, -0.6, -0.02, ZB - 10, ZF + 4, "#1D3A3F");
  for (let i = 0; i < 16; i++) {
    for (let j = 0; j < 24; j++) {
      const x0 = -HX + i * 2.5;
      const z0 = ZB + j * 2.5;
      const centre = x0 + 1.25 > -4.2 && x0 + 1.25 < 4.2;
      const c = centre ? ((i + j) % 2 ? C.tuileC : "#43726E") : (i + j) % 2 ? C.tuileA : C.tuileB;
      s.quad([x0 + 0.05, 0.01, z0 + 0.05], [x0 + 0.05, 0.01, z0 + 2.45], [x0 + 2.45, 0.01, z0 + 2.45], [x0 + 2.45, 0.01, z0 + 0.05], c, 0.95 + alea(i * 17 + j) * 0.18);
    }
  }
  // lisérés jaunes d'une allée
  for (const x of [-4.1, 4.1]) bx(s, x - 0.07, x + 0.07, 0.0, 0.03, ZB + 2.4, ZF - 0.5, "#B79A3E", 1.0);

  // ---------- Murs : bas carrelé menthe, haut teal ; fenêtres sur les murs latéraux, portes latérales symétriques
  const fen: number[] = [28, 20, 3, -7, -17];
  for (const side of [-1, 1]) {
    const xi = side * HX; // face intérieure
    const x0 = side > 0 ? xi : xi - 1.2;
    const x1 = side > 0 ? xi + 1.2 : xi;
    const trous: Trou[] = [...fen.map((z) => [z - 2.5, z + 2.5, 3.4, 8.8] as Trou), [11.5, 15, 0, 6.2]];
    mur(s, "z", ZB, ZF, 0, 3.4, x0, x1, C.murB, [[11.5, 15, 0, 3.4]]);
    mur(s, "z", ZB, ZF, 3.4, HH, x0, x1, C.mur, trous.map((t) => [t[0], t[1], Math.max(t[2], 3.4), t[3]] as Trou));
    // cadre de bois de chaque fenêtre, meneaux, appui
    const xs = side > 0 ? xi - 0.1 : xi + 0.1;
    for (const z of fen) {
      bx(s, xs - 0.15, xs + 0.15, 3.2, 3.5, z - 2.8, z + 2.8, C.creme);
      bx(bo, xs - 0.1, xs + 0.1, 3.4, 8.9, z - 2.55, z - 2.4, C.boisS);
      bx(bo, xs - 0.1, xs + 0.1, 3.4, 8.9, z + 2.4, z + 2.55, C.boisS);
      bx(bo, xs - 0.1, xs + 0.1, 8.75, 8.9, z - 2.55, z + 2.55, C.boisS);
      bx(bo, xs - 0.08, xs + 0.08, 3.4, 8.8, z - 0.05, z + 0.05, C.boisS);
      bx(bo, xs - 0.08, xs + 0.08, 6.0, 6.1, z - 2.5, z + 2.5, C.boisS);
    }
    // pilastres crème entre les fenêtres
    for (const z of [32, 24, 11.5, -1, -12, -22]) bx(s, side > 0 ? xi - 0.5 : xi, side > 0 ? xi : xi + 0.5, 0, HH, z - 0.45, z + 0.45, C.creme, 0.95);
    // porte latérale (battant ouvert dans l'épaisseur)
    bx(bo, xs - 0.3, xs + 0.3, 0, 6.3, 10.9, 11.5, C.boisS);
    bx(bo, xs - 0.3, xs + 0.3, 0, 6.3, 15, 15.6, C.boisS);
    bx(bo, xs - 0.3, xs + 0.3, 6.2, 6.7, 10.9, 15.6, C.boisS);
    // corniche
    bx(s, side > 0 ? xi - 0.8 : xi, side > 0 ? xi : xi + 0.8, HH - 0.5, HH, ZB, ZF, C.creme);
    // bande de séparation carrelage/mur
    bx(s, side > 0 ? xi - 0.2 : xi, side > 0 ? xi : xi + 0.2, 3.35, 3.5, ZB, ZF, "#D5E6DB");
  }
  // mur d'entrée : double porte au centre, ouverte sur la nuit
  mur(s, "x", -HX - 1.2, HX + 1.2, 0, 3.4, ZF, ZF + 1.2, C.murB, [[-3.3, 3.3, 0, 3.4]]);
  mur(s, "x", -HX - 1.2, HX + 1.2, 3.4, HH, ZF, ZF + 1.2, C.mur, [[-3.3, 3.3, 3.4, 6.6]]);
  bx(bo, -3.55, -3.3, 0, 6.7, ZF - 0.3, ZF + 0.4, C.boisS);
  bx(bo, 3.3, 3.55, 0, 6.7, ZF - 0.3, ZF + 0.4, C.boisS);
  bx(bo, -3.55, 3.55, 6.6, 7.0, ZF - 0.3, ZF + 0.4, C.boisS);
  bx(s, -HX, HX, HH - 0.5, HH, ZF - 0.8, ZF, C.creme);
  // battants ouverts vers l'intérieur
  bo.dans([-3.2, 0, ZF - 0.2], 1.25, () => bx(bo, 0, 3.2, 0, 6.5, -0.12, 0.12, C.boisC));
  bo.dans([3.2, 0, ZF - 0.2], -1.25, () => bx(bo, -3.2, 0, 0, 6.5, -0.12, 0.12, C.boisC));
  // patères et manteaux à gauche et à droite de l'entrée
  for (const side of [-1, 1]) {
    bx(bo, side * 7 - 5.4, side * 7 + 5.4, 4.4, 4.7, ZF - 0.5, ZF - 0.1, C.boisS);
    for (let i = 0; i < 6; i++) {
      const x = side * 7 - 4.4 + i * 1.76;
      const col = ["#B5533C", "#2F4F7F", "#C79A3E", "#4A7C59", "#6A4A7A", "#8A8A8A"][(i + (side > 0 ? 2 : 0)) % 6];
      bx(bo, x - 0.5, x + 0.5, 1.9, 4.3, ZF - 0.7, ZF - 0.5, col, 0.95 + alea(i * 3 + side) * 0.2);
    }
  }
  // ---------- Mur du fond : passe-plat sur la cuisine, panneau de la règle, tableau du menu, horloge
  mur(s, "x", -HX - 1.2, HX + 1.2, 0, HH, ZB - 1.2, ZB, C.mur, [[-9.5, 9.5, 3.3, 6.6]]);
  mur(s, "x", -HX - 1.2, HX + 1.2, 0, 3.3, ZB - 1.2, ZB, C.murB, []);
  bx(s, -9.9, 9.9, 3.1, 3.3, ZB - 0.3, ZB + 0.3, C.inox);
  bx(s, -9.9, -9.5, 3.1, 6.9, ZB - 0.3, ZB + 0.3, C.creme);
  bx(s, 9.5, 9.9, 3.1, 6.9, ZB - 0.3, ZB + 0.3, C.creme);
  bx(s, -9.9, 9.9, 6.6, 6.9, ZB - 0.3, ZB + 0.3, C.creme);
  bx(s, -HX, HX, 3.35, 3.5, ZB, ZB + 0.12, "#D5E6DB");
  bx(s, -HX, HX, HH - 0.5, HH, ZB, ZB + 0.8, C.creme);
  // ---------- Cuisine derrière le passe-plat (chaude)
  bx(cu, -16, 16, -0.1, 0.0, ZB - 9, ZB, "#BFA878");
  bx(cu, -16, 16, 0, 10, ZB - 9, ZB - 8.6, "#D9C48E");
  bx(cu, -16, -15.6, 0, 10, ZB - 9, ZB, "#C9B27E");
  bx(cu, 15.6, 16, 0, 10, ZB - 9, ZB, "#C9B27E");
  bx(cu, -16, 16, 9.6, 10, ZB - 9, ZB, "#8C7650");
  for (let i = 0; i < 7; i++) {
    const x = -8.4 + i * 2.8;
    cu.cylindre([x, 6.0, ZB - 3.2], 0.55 + alea(i) * 0.2, 0.7, i % 2 ? "#8A8F98" : "#B0A08C", 8);
    bx(cu, x - 0.05, x + 0.05, 6.7, 9.6, ZB - 3.25, ZB - 3.15, "#6E6048");
  }
  bx(cu, -10, 10, 0, 2.6, ZB - 5.6, ZB - 3.6, "#9AA8A8"); // fourneau inox
  bx(cu, -10, 10, 2.6, 2.8, ZB - 5.7, ZB - 3.5, "#6E8286");
  for (let i = 0; i < 6; i++) cu.cylindre([-8 + i * 3.2, 2.8, ZB - 4.6], 0.8, 0.9, i % 2 ? "#7F8A92" : "#B8B09A", 10);
  bx(cu, -14.5, -11, 0, 5.6, ZB - 8.4, ZB - 7.2, "#B88A58"); // étagère
  for (let k = 0; k < 4; k++) bx(cu, -14.5, -11, 1.1 + k * 1.3, 1.2 + k * 1.3, ZB - 8.4, ZB - 6.8, C.boisS);

  // ---------- Comptoir de service (devant le passe-plat) : bacs de nourriture colorée sous lampes chauffantes
  bx(co, -13, 11, 0, 2.1, -23.4, -21.6, "#D9E4DA");
  bx(co, -13, 11, 0, 0.35, -23.4, -21.4, "#2C4A4E");
  bx(co, -13.1, 11.1, 2.1, 2.3, -23.5, -21.3, C.inox);
  bx(co, -13, 11, 1.9, 2.1, -21.62, -21.5, C.inoxS);
  const bacs = ["#5E9B48", "#E8D18A", "#C8483A", "#D9B35A", "#8A5A38", "#EAE2C8", "#C8483A", "#7DA84F"];
  for (let i = 0; i < 8; i++) {
    const x = -11.6 + i * 2.95;
    bx(co, x - 1.2, x + 1.2, 2.3, 2.52, -23.1, -21.8, C.inoxS);
    bx(co, x - 1.1, x + 1.1, 2.5, 2.74, -23.0, -21.9, bacs[i], 1.05);
    // lampe chauffante : barre + ampoule orange (zone lumineuse)
    bx(co, x - 0.05, x + 0.05, 3.3, 4.6, -23.35, -23.25, C.inoxS);
    bx(la, x - 1.0, x + 1.0, 3.3, 3.5, -23.4, -22.2, "#FF9A3A", 1);
  }
  // piles d'assiettes et de plateaux à l'extrémité gauche
  for (let i = 0; i < 3; i++) co.cylindre([-12.3 + i * 0.1, 2.3, -22.4], 0.7, 0.8 + i * 0.1, C.assiette, 12);
  for (let i = 0; i < 5; i++) bx(co, -9.4 - 0.05 * i, -7.4 - 0.05 * i, 2.3 + i * 0.07, 2.37 + i * 0.07, -23.1, -21.8, "#2F5A66");
  // chariot à plateaux à droite
  bx(va, 15.2, 18.2, 0.5, 0.6, 24.5, 27.5, C.inox);
  bx(va, 15.2, 18.2, 2.0, 2.1, 24.5, 27.5, C.inox);
  for (const x of [15.3, 18.1]) for (const z of [24.6, 27.4]) bx(va, x - 0.06, x + 0.06, 0.0, 2.1, z - 0.06, z + 0.06, C.inoxS);
  for (let i = 0; i < 4; i++) bx(va, 15.5, 17.9, 0.6 + i * 0.08, 0.66 + i * 0.08, 24.8, 27.1, "#2F5A66");

  // ---------- Plafond et poutres
  bx(s, -HX - 2, HX + 2, HH, HH + 1, ZB - 2, ZF + 2, C.plafond);
  for (let z = ZB + 4; z < ZF; z += 8) bx(bo, -HX, HX, HH - 0.9, HH, z - 0.35, z + 0.35, C.poutre);
  for (const x of [-12, 0, 12]) bx(bo, x - 0.3, x + 0.3, HH - 0.55, HH, ZB, ZF, C.poutre);
  // tuyaux de ventilation sur un côté
  bx(s, 17.4, 18.8, HH - 2.2, HH - 0.9, ZB + 1, ZF - 1, "#5E8A8A");

  // ---------- Pendeloques : fil + abat-jour conique chaud (zone « lampes »)
  for (const p of LAMPES) {
    bx(bo, p[0] - 0.03, p[0] + 0.03, p[1] + 0.6, HH - 0.5, p[2] - 0.03, p[2] + 0.03, C.boisS);
    bo.cylindre([p[0], p[1] - 0.1, p[2]], 1.05, 0.75, "#2A4A52", 10, 0.32);
    la.boite([p[0], p[1] - 0.14, p[2]], [1.4, 0.1, 1.4], "#FFD9A0");
  }

  // ---------- Tables et chaises
  let n = 0;
  for (const t of TABLES) {
    table(bo, va, t, n);
    const L = t.x1 - t.x0;
    const famille = Math.abs(t.z - FAM_Z) < 0.1 && t.x1 < 0;
    if (famille) {
      // trois chaises côté fond (la chaise du milieu, x = -9,7, est dessinée à part : elle bouge), une côté entrée (l'enfant)
      chaise(bo, -12.0, t.z - OFF, 0, 0.7);
      chaise(bo, -7.4, t.z - OFF, 0, 0.2);
      chaise(bo, -9.7, t.z + OFF, PI, 0.8);
      continue;
    }
    for (let i = 0; i < 4; i++) {
      const x = t.x0 + 1.4 + (i * (L - 2.8)) / 3;
      chaise(bo, x, t.z - OFF, 0, alea(n * 13 + i));
      chaise(bo, x, t.z + OFF, PI, alea(n * 13 + i + 7));
    }
    n++;
  }
  for (const [px, pz] of PAIRES) {
    table(bo, va, { x0: px - 1.6, x1: px + 1.6, z: pz }, n);
    chaise(bo, px, pz - OFF, 0, 0.1);
    chaise(bo, px, pz + OFF, PI, 0.9);
    n++;
  }
  // assiettes et gamelles des quatre convives du fond (tables pleines)
  for (const [px, pz] of PAIRES) {
    for (const sz of [-0.55, 0.55]) {
      va.cylindre([px, 1.11, pz + sz], 0.5, 0.05, C.assiette, 12);
      va.cylindre([px, 1.16, pz + sz], 0.3, 0.08, sz < 0 ? "#C98A4A" : "#8DA84F", 8);
    }
  }
  // plantes dans les angles de l'entrée
  for (const x of [-18.3, 18.3]) {
    bo.cylindre([x, 0, 31.5], 0.9, 1.3, "#B3603C", 8, 0.8);
    s.boule([x, 3.0, 31.5], [1.6, 1.8, 1.6], "#2F8A5A", 1);
    s.boule([x + 0.5, 4.4, 31.7], [1.1, 1.2, 1.1], "#3FA06A", 1);
  }
  // plantes au fond
  for (const x of [-18.3, 18.3]) {
    bo.cylindre([x, 0, -23.5], 0.9, 1.3, "#B3603C", 8, 0.8);
    s.boule([x, 3.0, -23.5], [1.6, 1.8, 1.6], "#2F8A5A", 1);
  }
  // ---------- Chaise vide (dynamique) : dessinée seule, dans son repère local autour de (-9,7 ; z fond)
  const chv = new Batisseur(true);
  chaise(chv, 0, 0, 0, 0.45);

  return {
    salle: s.construire(),
    bois: bo.construire(),
    lampes: la.construire(),
    comptoir: co.construire(),
    cuisine: cu.construire(),
    vaisselle: va.construire(),
    chaise: chv.construire(),
  };
}

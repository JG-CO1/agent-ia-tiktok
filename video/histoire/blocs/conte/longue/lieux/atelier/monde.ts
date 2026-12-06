/**
 * Lieu « atelier » (règle n°3 : ne jamais jeter un verre cassé) — géométrie fixe, fusionnée par zones teintées.
 *   Repère : +z = vers la place (et la caméra d'ouverture), -z = fond de l'atelier ; la façade de l'atelier est dans le plan z = 0, x de -18 à 18.
 *   PLACE COMMERÇANTE (z > 0) : pavés bleu-gris, boutiques voisines aux fenêtres ambrées, fontaine, étal à auvent turquoise, lampadaires, guirlande de fanions.
 *   ATELIER (z < 0) : grande salle de bois chaud (étagères de verres fissurés du sol au plafond, verres suspendus, deux établis, chalumeau, loupe, poêle,
 *     lustre de tessons, tapis), vitrine de façade pleine de verres fêlés.
 *   CUISINE DU VERRE (x = 400) : la cuisine de la mère que l'on voit à l'intérieur du morceau de verre (diorama, loin de tout).
 * Dominante : ambre (intérieur) contre turquoise (soir sur la place). Un adulte (échelle 1) mesure ≈ 3 unités ; porte 5,6 ; plafond 8,6.
 */
import * as THREE from "three";
import { Batisseur, type V3 } from "../../../../geo";
import { alea } from "./outils";

const PI = Math.PI;
export const LAMP_I: V3[] = [[-8, 6.0, -8], [8, 6.0, -8], [-9, 6.0, -19], [9, 6.0, -19], [0, 6.2, -2.5]];
export const KX = 400; // abscisse de la cuisine du verre
export const K = (x: number, y: number, z: number): V3 => [KX + x, y, z];

export const C = {
  mur: "#2E8088",
  murB: "#27707A",
  creme: "#EBDCB4",
  pierre: "#47576A",
  pierreC: "#566A7E",
  toit: "#2B3547",
  toitC: "#36435A",
  bois: "#6E4629",
  boisC: "#9A6A3C",
  boisS: "#4B2E1B",
  ambre: "#E58B2E",
  corail: "#D96A4E",
  plaf: "#B98650",
  plancher: ["#7A4E2B", "#6A4224"],
  verre: ["#8FE3DC", "#D6F6F1", "#F2C47C", "#9ADDB2", "#BFEAF4"],
  fonte: "#2A2D35",
  cuivre: "#C98A4A",
};

const bx = (b: Batisseur, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: string, lum = 1) =>
  b.boite([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [x1 - x0, y1 - y0, z1 - z0], c, undefined, lum);
type Trou = [number, number, number, number]; // x0, x1, y0, y1
function mur(b: Batisseur, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: string, trous: Trou[] = [], lum = 1) {
  const T = [...trous].sort((a, d) => a[0] - d[0]);
  let cx = x0;
  for (const t of T) {
    if (t[0] > cx) bx(b, cx, t[0], y0, y1, z0, z1, c, lum);
    if (t[2] > y0) bx(b, t[0], t[1], y0, t[2], z0, z1, c, lum);
    if (t[3] < y1) bx(b, t[0], t[1], t[3], y1, z0, z1, c, lum);
    cx = t[1];
  }
  if (cx < x1) bx(b, cx, x1, y0, y1, z0, z1, c, lum);
}

export type ZonesAtelier = {
  ext: THREE.BufferGeometry;
  extL: THREE.BufferGeometry;
  int: THREE.BufferGeometry;
  intL: THREE.BufferGeometry;
  verre: THREE.BufferGeometry;
  cuis: THREE.BufferGeometry;
  cuisL: THREE.BufferGeometry;
  cuisV: THREE.BufferGeometry;
  lampes: V3[];
  suspendues: V3[];
};

// ------------------------------------------------------------------ Verres fissurés (zone « verre »)
/** Un verre fêlé posé en (x, y, z) (y = sol de l'étagère), type selon `s`, taille `k`. */
function verreFele(bv: Batisseur, x: number, y: number, z: number, s: number, k = 1, couche = 0) {
  const t = Math.floor(alea(s * 3.7) * 5);
  const col = C.verre[Math.floor(alea(s * 9.1) * C.verre.length)];
  const lum = 1.12 + alea(s * 2.2) * 0.25;
  const crack = "#FFFFFF";
  const ry = (alea(s * 5.3) - 0.5) * 1.2;
  if (t <= 1) {
    // verre à pied : pied, tige, coupe
    bv.boite([x, y + 0.03 * k, z], [0.46 * k, 0.06 * k, 0.46 * k], col, [0, ry, 0], lum * 0.9);
    bv.boite([x, y + 0.3 * k, z], [0.08 * k, 0.5 * k, 0.08 * k], col, [0, ry, 0], lum);
    bv.boite([x, y + 0.76 * k, z], [0.44 * k, 0.5 * k, 0.44 * k], col, [0, ry, 0], lum);
    bv.boite([x + 0.02 * k, y + 0.8 * k, z + 0.225 * k], [0.035 * k, 0.46 * k, 0.02], crack, [0, ry, 0.45 + alea(s) * 0.5], 1.4);
  } else if (t === 2) {
    // gobelet
    bv.boite([x, y + 0.32 * k, z], [0.46 * k, 0.64 * k, 0.46 * k], col, [0, ry, 0], lum);
    bv.boite([x, y + 0.64 * k, z], [0.4 * k, 0.03 * k, 0.4 * k], "#0E2B35", [0, ry, 0], 0.7);
    bv.boite([x + 0.0, y + 0.36 * k, z + 0.235 * k], [0.03 * k, 0.5 * k, 0.02], crack, [0, ry, -0.35], 1.4);
    bv.boite([x - 0.1 * k, y + 0.42 * k, z + 0.235 * k], [0.025 * k, 0.3 * k, 0.02], crack, [0, ry, 0.7], 1.3);
  } else if (t === 3) {
    // carafe
    bv.boite([x, y + 0.34 * k, z], [0.56 * k, 0.68 * k, 0.56 * k], col, [0, ry, 0], lum);
    bv.boite([x, y + 0.9 * k, z], [0.2 * k, 0.46 * k, 0.2 * k], col, [0, ry, 0], lum);
    bv.boite([x - 0.05 * k, y + 0.34 * k, z + 0.285 * k], [0.03 * k, 0.6 * k, 0.02], crack, [0, ry, 0.25], 1.4);
  } else {
    // bouteille
    bv.boite([x, y + 0.3 * k, z], [0.34 * k, 0.6 * k, 0.34 * k], col, [0, ry, 0], lum);
    bv.boite([x, y + 0.76 * k, z], [0.14 * k, 0.34 * k, 0.14 * k], col, [0, ry, 0], lum);
    bv.boite([x + 0.02, y + 0.3 * k, z + 0.175 * k], [0.025 * k, 0.5 * k, 0.02], crack, [0, ry, 0.5], 1.3);
  }
  void couche;
}

/** Étagère de bois pleine de verres, de x0 à x1 contre le mur à `z` (face vers +z, ou vers ±x selon `ry`). */
function etagere(bi: Batisseur, bv: Batisseur, x0: number, x1: number, z: number, tiers: number[], seed: number, pas = 0.88, prof = 1.3) {
  bx(bi, x0 - 0.2, x0, 0.2, tiers[tiers.length - 1] + 1.6, z - prof, z, C.boisS);
  bx(bi, x1, x1 + 0.2, 0.2, tiers[tiers.length - 1] + 1.6, z - prof, z, C.boisS);
  bx(bi, x0, x1, 0.2, 1.2, z - prof, z - prof + 0.2, C.boisS);
  for (let i = 0; i < tiers.length; i++) {
    const y = tiers[i];
    bx(bi, x0, x1, y - 0.14, y, z - prof, z, C.boisC);
    let x = x0 + 0.55;
    let n = 0;
    while (x < x1 - 0.4) {
      const s = seed * 100 + i * 31 + n;
      if (alea(s * 1.7) > 0.07) verreFele(bv, x, y, z - 0.55 - alea(s * 4.4) * 0.25, s, 0.85 + alea(s * 6.2) * 0.35);
      x += pas * (0.8 + alea(s * 8.3) * 0.5);
      n++;
    }
  }
  bx(bi, x0 - 0.2, x1 + 0.2, tiers[tiers.length - 1] + 1.45, tiers[tiers.length - 1] + 1.6, z - prof, z, C.boisS);
}

// ------------------------------------------------------------------ Construction
export function construireAtelier(): ZonesAtelier {
  const b = new Batisseur(false); // extérieur
  const bL = new Batisseur(false); // extérieur lumineux
  const bi = new Batisseur(true); // intérieur
  const bL2 = new Batisseur(true); // intérieur lumineux
  const bv = new Batisseur(true); // verres
  const lampes: V3[] = [];
  const suspendues: V3[] = [];

  // ---------- Sol de la place : dalles bleu-gris, joints sombres
  bx(b, -90, 90, -0.7, -0.05, -2, 90, "#1D2A38");
  for (let i = 0; i < 24; i++) {
    for (let j = 0; j < 18; j++) {
      const x0 = -72 + i * 6;
      const z0 = 0.2 + j * 6;
      const r = alea(i * 13 + j * 7);
      bx(b, x0 + 0.12, x0 + 5.88, -0.12, 0, z0 + 0.12, z0 + 5.88, r < 0.33 ? C.pierre : r < 0.66 ? C.pierreC : "#3E5062", 0.9 + r * 0.25);
    }
  }
  // chemin de dalles claires vers la porte
  bx(b, -3.2, 3.2, -0.1, 0.02, 0.1, 44, "#6E8296", 1.0);
  for (let k = 0; k < 10; k++) bx(b, -3.2, 3.2, -0.1, 0.03, 0.1 + k * 4.4, 0.2 + k * 4.4, "#2B3A4A", 1.0);
  // seuil
  bx(b, -3.4, 3.4, 0, 0.4, 0, 1.7, "#7F94A6");
  bx(b, -3.0, 3.0, 0, 0.2, 1.7, 2.8, "#6F8497");

  // ---------- Façade de l'atelier (côté place)
  const trousF: Trou[] = [[-2.3, 2.3, 0, 5.8], [-15, -4.6, 1.4, 6.6], [5, 14.2, 1.4, 6.6]];
  mur(b, -18.8, 18.8, 0, 0.9, -0.9, 0.2, C.pierre, [[-2.3, 2.3, 0, 0.9]]);
  mur(b, -18, 18, 0.9, 9.8, -0.8, 0, C.mur, trousF.map((t) => [t[0], t[1], Math.max(t[2], 0.9), t[3]] as Trou));
  // bandeau crème sous le toit et pilastres
  bx(b, -18.4, 18.4, 9.6, 10.2, -0.9, 0.5, C.creme);
  for (const x of [-18.4, -9.8, 9.8, 18.4]) bx(b, x - 0.45, x + 0.45, 0.9, 9.6, -0.9, 0.35, C.creme, 0.97);
  // encadrements de la porte et des vitrines
  bx(b, -2.9, -2.3, 0.9, 6.5, -0.9, 0.38, C.creme);
  bx(b, 2.3, 2.9, 0.9, 6.5, -0.9, 0.38, C.creme);
  bx(b, -2.9, 2.9, 5.8, 6.5, -0.9, 0.38, C.creme);
  for (const [x0, x1] of [[-15, -4.6], [5, 14.2]]) {
    bx(b, x0 - 0.5, x1 + 0.5, 6.6, 7.2, -0.9, 0.4, C.creme);
    bx(b, x0 - 0.5, x0, 1.3, 6.6, -0.9, 0.4, C.creme);
    bx(b, x1, x1 + 0.5, 1.3, 6.6, -0.9, 0.4, C.creme);
    bx(b, x0 - 0.7, x1 + 0.7, 1.2, 1.5, -0.9, 0.8, C.creme);
    // montants et petits-bois
    const n = Math.round((x1 - x0) / 2.6);
    for (let i = 1; i < n; i++) bx(bi, x0 + ((x1 - x0) * i) / n - 0.06, x0 + ((x1 - x0) * i) / n + 0.06, 1.5, 6.6, -0.2, -0.05, C.boisS);
    bx(bi, x0, x1, 3.9, 4.0, -0.2, -0.05, C.boisS);
  }
  // porte ouverte (battant rabattu vers l'intérieur) : battant en bois rouge
  b.dans([-2.25, 0, -0.3], 1.25, () => {
    bx(b, 0, 2.3, 0.1, 5.7, -0.2, 0.05, "#A94A2A");
    bx(b, 0.25, 2.05, 0.5, 2.5, 0.05, 0.1, "#C0603A");
    bx(b, 0.25, 2.05, 3.0, 5.2, 0.05, 0.1, "#C0603A");
    bx(b, 1.85, 2.0, 2.7, 2.95, 0.1, 0.25, C.cuivre);
  });
  // imposte vitrée au-dessus de la porte (lumineuse)
  bx(bL2, -2.3, 2.3, 5.9, 6.4, -0.55, -0.45, "#FFC66B", 1.1);
  // fenêtres de l'étage (éclairées, chaudes)
  for (const x of [-12.5, -7, 7, 12.5]) {
    bx(b, x - 1.25, x + 1.25, 7.3, 7.5, -0.1, 0.5, C.creme);
    bx(b, x - 1.4, x - 1.2, 7.4, 9.3, -0.1, 0.3, C.creme);
    bx(b, x + 1.2, x + 1.4, 7.4, 9.3, -0.1, 0.3, C.creme);
    bx(b, x - 1.2, x + 1.2, 9.1, 9.3, -0.1, 0.3, C.creme);
    bx(bL, x - 1.2, x + 1.2, 7.5, 9.1, -0.45, -0.3, "#FFC774", 1.1);
    bx(b, x - 0.05, x + 0.05, 7.5, 9.1, -0.3, 0.05, C.boisS);
    bx(b, x - 1.2, x + 1.2, 8.25, 8.35, -0.3, 0.05, C.boisS);
    for (const s of [-1, 1]) bx(b, x + s * 1.9 - 0.45, x + s * 1.9 + 0.45, 7.4, 9.3, -0.1, 0.12, C.ambre);
  }
  // enseigne : planche + potence
  bx(b, -7, 7, 10.3, 10.55, 0.2, 0.9, C.boisS);
  // auvent rayé turquoise / crème au-dessus de la vitrine gauche
  for (let i = 0; i < 10; i++) {
    const x = -15.4 + i * 1.12;
    b.boite([x + 0.56, 6.5, 1.9], [1.12, 0.12, 3.2], i % 2 ? C.creme : "#2FA6A0", [0.32, 0, 0]);
  }
  // auvent ambre au-dessus de la fenêtre droite
  for (let i = 0; i < 8; i++) {
    const x = 4.6 + i * 1.2;
    b.boite([x + 0.6, 6.5, 1.9], [1.2, 0.12, 3.2], i % 2 ? C.creme : C.ambre, [0.32, 0, 0]);
  }
  // pas de porte : lanternes de part et d'autre
  for (const x of [-3.7, 3.7]) {
    bx(b, x - 0.1, x + 0.1, 5.4, 6.0, 0.45, 0.7, C.fonte);
    bx(b, x - 0.1, x + 0.1, 5.9, 6.0, 0.45, 1.1, C.fonte);
    bx(bL, x - 0.28, x + 0.28, 4.9, 5.5, 0.9, 1.45, "#FFD27A", 1.2);
    lampes.push([x, 5.2, 1.2]);
  }

  // ---------- Murs latéraux et fond (peau extérieure teal + peau intérieure ocre), toit
  const LX = 18;
  bx(b, -LX - 0.9, -LX, 0, 9.8, -27, 0.2, C.murB);
  bx(b, LX, LX + 0.9, 0, 9.8, -27, 0.2, C.murB);
  bx(b, -LX - 0.9, LX + 0.9, 0, 9.8, -27.9, -27, C.murB);
  // peau intérieure
  mur(bi, -LX, LX, 0, 8.7, -1.0, -0.8, C.plaf, [[-2.3, 2.3, 0, 5.8], [-15, -4.6, 1.4, 6.6], [5, 14.2, 1.4, 6.6]]);
  bx(bi, -LX, -LX + 0.25, 0, 8.7, -26.9, -0.8, C.plaf);
  bx(bi, LX - 0.25, LX, 0, 8.7, -26.9, -0.8, C.plaf);
  bx(bi, -LX, LX, 0, 8.7, -26.9, -26.65, C.plaf);
  bx(bi, -LX, LX, 0, 0.9, -26.9, -0.8, "#6E4526");
  // plinthe et lambris
  bx(bi, -LX + 0.25, LX - 0.25, 0.9, 1.0, -26.65, -1.0, C.boisS);
  // plancher : lames alternées
  for (let i = 0; i < 24; i++) bx(bi, -LX, LX, -0.2, 0.02, -26.9 + i * 1.12, -26.9 + (i + 1) * 1.12 - 0.04, C.plancher[i % 2], 0.95 + alea(i) * 0.15);
  // plafond de planches et poutres
  bx(bi, -LX, LX, 8.7, 9.0, -26.9, -0.8, "#8E6236");
  for (let k = 0; k < 8; k++) bx(bi, -LX, LX, 8.2, 8.7, -25 + k * 3.4, -24.4 + k * 3.4, C.boisS);
  for (const x of [-12, -4, 4, 12]) bx(bi, x - 0.3, x + 0.3, 8.2, 8.7, -26.9, -0.8, C.boisS);
  // toit à deux pans (faîtage le long de x)
  const a = Math.atan2(4.2, 14.2);
  const Ls = Math.hypot(4.2, 14.2) + 0.5;
  for (const s of [-1, 1]) {
    const zc = -13.5 + (s * 14.2) / 2 + (s > 0 ? 0.6 : -0.3);
    b.boite([0, 9.8 + 2.1 + 0.15, zc], [LX * 2 + 2, 0.5, Ls], C.toit, [s * a, 0, 0]);
    for (let r = 1; r <= 6; r++) {
      const u = r / 7;
      const zz = -13.5 + s * 14.2 * u + (s > 0 ? 0.6 : -0.3);
      const yy = 9.8 + 4.2 - 4.2 * u + 0.5;
      b.boite([0, yy, zz], [LX * 2 + 2.1, 0.12, 0.35], r % 2 ? C.toitC : C.toit, [s * a, 0, 0]);
    }
  }
  b.boite([0, 14.4, -13.5], [LX * 2 + 2, 0.45, 0.7], C.toitC);
  for (const s of [-1, 1]) b.dans([s * (LX - 0.2), 9.8, -13.5], PI / 2, () => b.pignon([0, 0, 0], 27, 4.2, 0.9, C.murB));
  // cheminée de poêle
  bx(b, -14, -12.6, 9.8, 16.4, -9, -7.6, "#5C3A2C");
  bx(b, -14.2, -12.4, 16.4, 16.8, -9.2, -7.4, "#2A1E1C");
  // lucarne
  bx(b, -1.8, 1.8, 11.0, 13.4, -4.4, -2.2, C.murB);
  bx(bL, -1.2, 1.2, 11.4, 12.9, -2.2, -2.1, "#FFC774", 1.1);
  b.boite([0, 13.8, -3.3], [4.4, 0.4, 3.0], C.toitC, [0.1, 0, 0]);

  // ---------- Maisons voisines et bordures de la place
  const maisonVois = (x0: number, x1: number, h: number, z0: number, z1: number, coul: string, nbF: number, face: "z" | "x", seed: number) => {
    bx(b, x0, x1, 0, h, z0, z1, coul);
    bx(b, x0 - 0.3, x1 + 0.3, h, h + 0.5, z0 - 0.3, z1 + 0.3, C.creme, 0.95);
    // toit en pente simple
    const w = face === "z" ? x1 - x0 : z1 - z0;
    void w;
    b.boite([(x0 + x1) / 2, h + 1.9, (z0 + z1) / 2], [x1 - x0 + 0.6, 3.4, z1 - z0 + 0.6], C.toit, undefined, 0.9);
    b.boite([(x0 + x1) / 2, h + 3.8, (z0 + z1) / 2], [x1 - x0 - 2, 1.2, z1 - z0 - 2], C.toitC, undefined, 0.95);
    // fenêtres
    for (let f = 0; f < nbF; f++) {
      const u = (f + 0.5) / nbF;
      for (let etage = 0; etage < 2; etage++) {
        const y0 = 1.6 + etage * 4.2 + (etage === 0 ? 0.4 : 0);
        const lit = alea(seed * 17 + f * 3 + etage) > 0.25;
        if (face === "z") {
          const x = x0 + (x1 - x0) * u;
          bx(b, x - 1.1, x + 1.1, y0 - 0.2, y0 + 2.5, z1, z1 + 0.25, C.creme);
          bx(lit ? bL : b, x - 0.9, x + 0.9, y0, y0 + 2.3, z1 + 0.2, z1 + 0.3, lit ? "#FFB95C" : "#1F3A48", lit ? 1.1 : 0.9);
          bx(b, x - 0.05, x + 0.05, y0, y0 + 2.3, z1 + 0.3, z1 + 0.36, C.boisS);
          bx(b, x - 1.45, x - 1.0, y0 - 0.1, y0 + 2.4, z1, z1 + 0.35, C.ambre);
          bx(b, x + 1.0, x + 1.45, y0 - 0.1, y0 + 2.4, z1, z1 + 0.35, C.ambre);
        } else {
          const z = z0 + (z1 - z0) * u;
          const sx = face === "x" && x0 < 0 ? x1 : x0;
          const dir = sx === x1 ? 1 : -1;
          bx(b, Math.min(sx, sx + dir * 0.25), Math.max(sx, sx + dir * 0.25), y0 - 0.2, y0 + 2.5, z - 1.1, z + 1.1, C.creme);
          bx(lit ? bL : b, Math.min(sx + dir * 0.2, sx + dir * 0.3), Math.max(sx + dir * 0.2, sx + dir * 0.3), y0, y0 + 2.3, z - 0.9, z + 0.9, lit ? "#FFB95C" : "#1F3A48", lit ? 1.1 : 0.9);
        }
      }
    }
  };
  maisonVois(-36, -19.8, 11.5, -16, -0.6, "#31707A", 3, "z", 1);
  maisonVois(19.8, 36, 12.5, -16, -0.6, "#3A6E8A", 3, "z", 2);
  maisonVois(-62, -37, 13, -24, 10, "#2A5C6C", 3, "x", 3);
  maisonVois(37, 62, 13, -24, 10, "#2D6678", 3, "x", 4);
  // façades latérales de la place
  maisonVois(-52, -40, 12, 12, 22, "#2F7284", 3, "z", 5);
  maisonVois(40, 52, 11, 14, 24, "#357A8C", 3, "z", 6);
  // faces tournées vers la place des maisons latérales (x = ±36.6)
  for (const s of [-1, 1]) {
    const xf = s * 37;
    bx(b, Math.min(xf, xf + s * 24), Math.max(xf, xf + s * 24), 0, 11.5, 12, 56, s < 0 ? "#2B6672" : "#2F6A80");
    for (let k = 0; k < 7; k++) {
      const z = 16 + k * 6;
      for (let etage = 0; etage < 2; etage++) {
        const y0 = 1.8 + etage * 4.4;
        const lit = alea(k * 7 + etage * 3 + (s > 0 ? 40 : 0)) > 0.3;
        const xw = xf - s * 0.0;
        bx(b, Math.min(xw, xw - s * 0.3), Math.max(xw, xw - s * 0.3), y0 - 0.25, y0 + 2.6, z - 1.2, z + 1.2, C.creme);
        bx(lit ? bL : b, Math.min(xw - s * 0.2, xw - s * 0.35), Math.max(xw - s * 0.2, xw - s * 0.35), y0, y0 + 2.35, z - 0.95, z + 0.95, lit ? "#FFB95C" : "#1F3A48", lit ? 1.1 : 0.9);
      }
    }
  }
  // boutiques du fond : enseignes de la place (trois étals de bois sous auvents)
  const auvent = (x: number, z: number, ry: number, c1: string, c2: string, larg = 7) => {
    b.dans([x, 0, z], ry, () => {
      for (let i = 0; i < 6; i++) b.boite([-larg / 2 + (i + 0.5) * (larg / 6), 4.9, 0.9], [larg / 6, 0.14, 3.0], i % 2 ? c1 : c2, [0.4, 0, 0]);
      for (const sx of [-larg / 2 + 0.2, larg / 2 - 0.2]) bx(b, sx - 0.1, sx + 0.1, 0, 4.9, 2.1, 2.3, C.boisS);
      bx(b, -larg / 2, larg / 2, 0.0, 2.1, 0.2, 2.0, C.boisC);
      bx(b, -larg / 2, larg / 2, 2.1, 2.3, 0.1, 2.1, C.bois);
      for (let k = 0; k < 8; k++) b.boite([-larg / 2 + 0.6 + k * (larg - 1.2) / 7, 2.5, 0.8 + alea(k + x) * 0.6], [0.5, 0.4 + alea(k) * 0.3, 0.5], [C.corail, C.ambre, "#EBC85A", "#7CC7A6"][k % 4]);
    });
  };
  auvent(-25, 8, PI, "#2FA6A0", C.creme);
  auvent(26, 10, PI, C.ambre, C.creme);
  // étal central (gauche) avec caisses d'agrumes
  auvent(-22, 24, 0, "#2FA6A0", C.creme, 8);
  // fontaine octogonale
  const FX = 22;
  const FZ = 28;
  b.cylindre([FX, 0, FZ], 6.2, 1.3, C.pierreC, 8);
  b.cylindre([FX, 1.3, FZ], 5.4, 0.2, "#2A3846", 8);
  b.cylindre([FX, 0, FZ], 1.0, 4.4, C.pierre, 8);
  b.cylindre([FX, 4.2, FZ], 2.6, 0.6, C.pierreC, 8, 1.5);
  b.cylindre([FX, 4.8, FZ], 0.4, 1.0, C.pierre, 8);
  bL.disque([FX, 1.34, FZ], 5.3, "#3BA7AA", 24);
  // lampadaires
  const lamp = (x: number, z: number) => {
    b.cylindre([x, 0, z], 0.4, 0.9, C.fonte, 6, 0.55);
    b.cylindre([x, 0.9, z], 0.16, 7.2, C.fonte, 6);
    bx(b, x - 0.55, x + 0.55, 8.0, 8.12, z - 0.55, z + 0.55, C.fonte);
    bx(bL, x - 0.4, x + 0.4, 8.12, 9.3, z - 0.4, z + 0.4, "#FFD488", 1.25);
    bx(b, x - 0.62, x + 0.62, 9.3, 9.5, z - 0.62, z + 0.62, C.fonte);
    b.cone([x, 9.5, z], 0.62, 0.7, C.fonte, 4, PI / 4);
    lampes.push([x, 8.7, z]);
  };
  lamp(-9, 9);
  lamp(9, 9);
  lamp(-24, 36);
  lamp(25, 38);
  lamp(0, 52);
  lamp(-30, 14);
  lamp(31, 15);
  // guirlande de fanions : de la maison gauche à la maison droite
  for (let l = 0; l < 2; l++) {
    const z = 31 + l * 14;
    const n = 26;
    for (let i = 0; i < n; i++) {
      const u0 = i / n;
      const u1 = (i + 1) / n;
      const x0 = -36.4 + u0 * 72.8;
      const x1 = -36.4 + u1 * 72.8;
      const y = (u: number) => 10.5 - 3.2 * (1 - Math.pow(2 * u - 1, 2));
      const col = [C.ambre, "#2FA6A0", C.creme, C.corail, "#EBC85A"][(i + l * 2) % 5];
      const xm = (x0 + x1) / 2;
      bL.quad([x0 + 0.1, y(u0), z], [x1 - 0.1, y((u0 + u1) / 2 + (u1 - u0) / 2), z], [xm, y((u0 + u1) / 2) - 1.5, z], [xm, y((u0 + u1) / 2) - 1.5, z], col, 1.0);
      bx(b, x0, x1, y(u0) - 0.04, y(u0) + 0.04, z - 0.03, z + 0.03, C.fonte);
    }
  }
  // tonneaux, caisses, bancs, pots
  const tonneau = (x: number, z: number) => {
    b.cylindre([x, 0, z], 0.95, 1.9, C.bois, 8, 0.95);
    for (const y of [0.35, 1.55]) b.cylindre([x, y, z], 0.99, 0.12, C.fonte, 8);
  };
  tonneau(-6.5, 3.5);
  tonneau(-5.4, 3.0);
  tonneau(7, 3.2);
  tonneau(16, 6);
  const caisse = (x: number, z: number, ry = 0) => {
    b.dans([x, 0, z], ry, () => {
      bx(b, -0.9, 0.9, 0, 1.3, -0.9, 0.9, C.boisC);
      bx(b, -0.95, 0.95, 1.25, 1.35, -0.95, 0.95, C.bois);
    });
  };
  caisse(8.2, 4.2, 0.3);
  caisse(-8, 4.2, -0.2);
  caisse(10.3, 3.6, 0.1);
  const banc = (x: number, z: number, ry: number) => {
    b.dans([x, 0, z], ry, () => {
      bx(b, -2.2, 2.2, 1.1, 1.3, -0.6, 0.6, C.bois);
      bx(b, -2.2, 2.2, 1.9, 2.8, -0.7, -0.55, C.bois);
      for (const s of [-1.8, 1.8]) bx(b, s - 0.15, s + 0.15, 0, 1.1, -0.5, 0.5, C.fonte);
    });
  };
  banc(-13, 16, 0.25);
  banc(14, 12, -0.4);
  // petite table de café (le verre qui tombe)
  b.cylindre([-6, 0, 11], 0.25, 2.0, C.fonte, 6);
  b.cylindre([-6, 2.0, 11], 1.5, 0.18, "#E6D7B0", 12);
  b.cylindre([-6, 0, 11], 0.9, 0.18, C.fonte, 8);
  // plantes en pots
  const pot = (x: number, z: number, s = 1) => {
    b.cylindre([x, 0, z], 0.7 * s, 1.1 * s, C.corail, 8, 0.85 * s);
    b.boule([x, 1.9 * s, z], [1.0 * s, 1.0 * s, 1.0 * s], "#3EA68A", 0);
    b.boule([x + 0.5 * s, 2.2 * s, z + 0.2 * s], [0.7 * s, 0.7 * s, 0.7 * s], "#58BD93", 0);
  };
  pot(-3.4, 2.2);
  pot(3.5, 2.2);
  pot(-16, 3, 1.2);
  pot(16.5, 3, 1.2);

  // ---------- VITRINE : gradins remplis de verres fêlés (derrière les deux fenêtres)
  for (const [x0, x1] of [[-14.6, -5.0], [5.4, 13.8]]) {
    for (const [y, z0] of [[1.6, -3.2], [2.7, -3.5], [3.8, -3.8]] as Array<[number, number]>) {
      bx(bi, x0, x1, y - 0.14, y, z0 - 1.2, z0 + 1.7, C.bois);
      let x = x0 + 0.6;
      let n = 0;
      while (x < x1 - 0.5) {
        const s = Math.round(x * 3 + y * 11 + (x0 < 0 ? 0 : 500));
        verreFele(bv, x, y, z0 + 0.6 + alea(s) * 0.5, s, 0.95 + alea(s * 2) * 0.4);
        x += 0.95 + alea(n * 3 + y) * 0.3;
        n++;
      }
    }
    bx(bi, x0, x1, 4.9, 5.0, -1.4, -0.3, C.boisS);
    // cartouches : étiquettes crème sous les gradins
    for (let k = 0; k < 6; k++) bx(bi, x0 + 1 + k * ((x1 - x0 - 2) / 5), x0 + 1.6 + k * ((x1 - x0 - 2) / 5), 1.2, 1.5, -0.3, -0.25, C.creme, 1.1);
  }

  // ---------- INTÉRIEUR : étagères (fond et côtés), verres suspendus
  etagere(bi, bv, -17, -5.5, -25.2, [1.5, 3.4, 5.3, 7.2], 1, 0.85);
  etagere(bi, bv, 5.5, 17, -25.2, [1.5, 3.4, 5.3, 7.2], 2, 0.85);
  // (les étagères latérales sont posées à la main : dos au mur, face vers la salle)
  for (const s of [-1, 1]) {
    const xm = s * (LX - 0.25);
    for (const [z0, z1, sd] of [[-24.5, -17, 5], [-9, -3, 6]] as Array<[number, number, number]>) {
      // montants
      bx(bi, Math.min(xm, xm - s * 1.3), Math.max(xm, xm - s * 1.3), 0.2, 8.4, z0 - 0.2, z0, C.boisS);
      bx(bi, Math.min(xm, xm - s * 1.3), Math.max(xm, xm - s * 1.3), 0.2, 8.4, z1, z1 + 0.2, C.boisS);
      for (let i = 0; i < 4; i++) {
        const y = 1.7 + i * 1.9;
        bx(bi, Math.min(xm, xm - s * 1.3), Math.max(xm, xm - s * 1.3), y - 0.14, y, z0, z1, C.boisC);
        let z = z0 + 0.5;
        let n = 0;
        while (z < z1 - 0.3) {
          const sv = sd * 200 + i * 41 + n + (s > 0 ? 1000 : 0);
          if (alea(sv * 1.3) > 0.06) verreFele(bv, xm - s * (0.6 + alea(sv * 4) * 0.3), y, z, sv, 0.85 + alea(sv * 6.2) * 0.35);
          z += 0.88 * (0.8 + alea(sv * 8.1) * 0.5);
          n++;
        }
      }
    }
  }
  // verres suspendus par des fils (rangées sous les poutres)
  let ns = 0;
  for (let rang = 0; rang < 5; rang++) {
    const z = -23.5 + rang * 4.2;
    for (let i = 0; i < 9; i++) {
      const x = -14.5 + i * 3.6 + alea(rang * 9 + i) * 0.8;
      if (Math.abs(x) < 2.4 && z > -8) continue;
      const y = 6.0 + alea(rang * 3 + i * 7) * 1.5;
      bx(bi, x - 0.015, x + 0.015, y + 0.6, 8.2, z - 0.015, z + 0.015, "#D9C9A0", 0.9);
      verreFele(bv, x, y, z, 3000 + rang * 20 + i, 0.8);
      suspendues.push([x, y + 0.5, z]);
      ns++;
    }
  }
  void ns;
  // lustre de tessons : anneau suspendu, éclats pendants
  const LUS: V3 = [0, 6.1, -6.5];
  bi.dans(LUS, 0, () => {
    bx(bi, -0.02, 0.02, 0.2, 2.6, -0.02, 0.02, C.fonte);
    bx(bi, -1.9, 1.9, -0.1, 0.1, -0.1, 0.1, C.cuivre);
    bx(bi, -0.1, 0.1, -0.1, 0.1, -1.9, 1.9, C.cuivre);
    for (let k = 0; k < 18; k++) {
      const ang = (k / 18) * PI * 2;
      const r = 1.9 + (k % 2) * 0.35;
      const h = 0.7 + alea(k * 3) * 1.3;
      bv.boite([LUS[0] + Math.sin(ang) * r, LUS[1] - h / 2 - 0.1, LUS[2] + Math.cos(ang) * r], [0.12, h, 0.3], C.verre[k % 5], [0.3, ang, 0.15], 1.4);
    }
  });
  // lampes suspendues
  for (const [x, y, z] of LAMP_I) {
    bx(bi, x - 0.02, x + 0.02, y + 0.6, 8.2, z - 0.02, z + 0.02, C.fonte);
    bi.cone([x, y + 0.05, z], 1.0, 0.75, "#B8502E", 8);
    bL2.boite([x, y - 0.05, z], [0.5, 0.3, 0.5], "#FFD27A", undefined, 1.7);
  }
  // ---------- Établi A (principal) : x de -10 à 4, z de -14.6 à -11.4
  const BA = { x0: -10, x1: 4, z0: -14.6, z1: -11.6, h: 1.6 };
  bx(bi, BA.x0, BA.x1, BA.h - 0.2, BA.h, BA.z0, BA.z1, "#8A5A30");
  for (const x of [BA.x0 + 0.3, BA.x1 - 0.3, (BA.x0 + BA.x1) / 2]) bx(bi, x - 0.2, x + 0.2, 0, BA.h - 0.2, BA.z0 + 0.2, BA.z1 - 0.2, C.bois);
  bx(bi, BA.x0, BA.x1, 0.7, 0.9, BA.z0 + 0.1, BA.z1 - 0.1, C.bois);
  // tiroirs
  for (let k = 0; k < 6; k++) {
    bx(bi, BA.x0 + 0.5 + k * 2.2, BA.x0 + 2.4 + k * 2.2, 1.0, 1.9, BA.z1 - 0.05, BA.z1 + 0.04, k % 2 ? "#7A4B26" : "#85552D");
    bx(bi, BA.x0 + 1.2 + k * 2.2, BA.x0 + 1.7 + k * 2.2, 1.35, 1.5, BA.z1 + 0.04, BA.z1 + 0.14, C.cuivre);
  }
  // chalumeau : bouteille de gaz, tuyau, brûleur
  bi.cylindre([-5.2, BA.h, -14.0], 0.4, 1.7, "#2E7AA8", 8);
  bi.cylindre([-5.2, BA.h + 1.7, -14.0], 0.14, 0.3, C.cuivre, 8);
  bx(bi, -5.1, -4.0, BA.h + 0.5, BA.h + 0.62, -14.0, -13.9, C.cuivre);
  bx(bi, -4.1, -3.9, BA.h, BA.h + 0.7, -13.5, -13.3, C.fonte);
  bx(bi, -4.05, -3.95, BA.h + 0.6, BA.h + 0.68, -13.5, -12.7, C.cuivre);
  // loupe sur bras articulé
  bx(bi, -2.2, -2.0, BA.h, BA.h + 2.6, -14.2, -14.0, C.fonte);
  bx(bi, -2.2, -0.9, BA.h + 2.5, BA.h + 2.7, -14.2, -14.0, C.fonte);
  bx(bi, -1.0, -0.8, BA.h + 1.4, BA.h + 2.6, -14.2, -14.0, C.fonte);
  bx(bi, -1.2, -0.2, BA.h + 1.0, BA.h + 1.15, -14.2, -12.9, C.fonte);
  // plateau de tessons
  bx(bi, 0.4, 3.4, BA.h, BA.h + 0.15, -13.8, -12.2, "#5C3B22");
  for (let k = 0; k < 22; k++) bv.boite([0.7 + alea(k) * 2.4, BA.h + 0.2 + alea(k * 3) * 0.1, -13.6 + alea(k * 7) * 1.2], [0.1 + alea(k * 5) * 0.25, 0.04, 0.1 + alea(k * 9) * 0.2], C.verre[k % 5], [0, alea(k) * 3, 0], 1.4);
  // étau + verre en réparation
  bx(bi, -8.4, -7.2, BA.h, BA.h + 0.6, -14.0, -12.8, C.fonte);
  verreFele(bv, -7.8, BA.h + 0.6, -13.4, 7770, 1.1);
  // chiffons, pots de colle, pinces
  bx(bi, -9.6, -8.8, BA.h, BA.h + 0.35, -13.8, -13.0, C.creme);
  bi.cylindre([-6.4, BA.h, -12.4], 0.28, 0.5, "#9A7A3E", 8);
  for (let k = 0; k < 4; k++) bx(bi, 2.5 + k * 0.35, 2.6 + k * 0.35, BA.h, BA.h + 0.08, -12.1, -11.8, C.fonte);
  // petite lampe d'établi
  bx(bi, 1.8, 2.0, BA.h, BA.h + 2.1, -14.3, -14.1, C.fonte);
  bi.cone([1.9, BA.h + 2.1, -13.9], 0.6, 0.5, C.cuivre, 8);
  bL2.boite([1.9, BA.h + 1.95, -13.9], [0.35, 0.2, 0.35], "#FFD488", undefined, 1.4);
  // ---------- Établi B (droite) : meule et tour
  const BB = { x0: 8, x1: 16, z0: -12.4, z1: -10.4, h: 1.6 };
  bx(bi, BB.x0, BB.x1, BB.h - 0.2, BB.h, BB.z0, BB.z1, "#8A5A30");
  for (const x of [BB.x0 + 0.3, BB.x1 - 0.3]) bx(bi, x - 0.2, x + 0.2, 0, BB.h - 0.2, BB.z0 + 0.2, BB.z1 - 0.2, C.bois);
  bx(bi, 11.1, 13.9, BB.h, BB.h + 0.5, -12.1, -10.7, C.fonte);
  bi.cylindre([12.5, BB.h + 0.5, -11.4], 0.9, 0.35, "#8A93A0", 12);
  bx(bi, 12.38, 12.62, BB.h + 0.5, BB.h + 2.0, -11.9, -11.6, C.fonte);
  // ---------- Poêle à bois (gauche) et sa buse
  const PX = -15;
  const PZ = -8.2;
  bi.cylindre([PX, 0, PZ], 1.4, 3.2, C.fonte, 8);
  bi.cylindre([PX, 3.2, PZ], 0.35, 5.3, C.fonte, 6);
  bL2.boite([PX + 1.4, 1.2, PZ], [0.1, 1.0, 1.1], "#FF8A2A", undefined, 1.5);
  bx(bi, PX - 1.1, PX + 1.1, 0, 0.4, PZ + 1.2, PZ + 2.2, "#6A4228");
  for (let k = 0; k < 5; k++) b.cylindre([PX + 0.2 + (k % 3) * 0.4, 0, PZ + 1.4 + (k % 2) * 0.35], 0.18, 0.5, "#8A5A30", 6);
  // ---------- Tapis, tabourets, comptoir près de la porte
  bx(bi, -2.4, 2.4, 0.02, 0.07, -22, -0.9, "#9A3A2A");
  bx(bi, -2.0, 2.0, 0.07, 0.1, -22, -0.9, "#E7B65A");
  bx(bi, -1.5, 1.5, 0.1, 0.12, -22, -0.9, "#2A8E8C");
  for (let k = 0; k < 20; k++) bx(bi, -1.2, 1.2, 0.12, 0.14, -22 + k * 1.05, -21.6 + k * 1.05, k % 2 ? "#E7B65A" : "#9A3A2A");
  const tabouret = (x: number, z: number, h = 1.3) => {
    bi.cylindre([x, 0, z], 0.7, 0.2, C.bois, 8);
    bx(bi, x - 0.5, x - 0.35, 0, h, z - 0.5, z - 0.35, C.bois);
    bx(bi, x + 0.35, x + 0.5, 0, h, z - 0.5, z - 0.35, C.bois);
    bx(bi, x - 0.5, x - 0.35, 0, h, z + 0.35, z + 0.5, C.bois);
    bx(bi, x + 0.35, x + 0.5, 0, h, z + 0.35, z + 0.5, C.bois);
    bi.cylindre([x, h, z], 0.75, 0.22, "#8A5A30", 8);
  };
  tabouret(-7, -9.6);
  tabouret(3.2, -9.8);
  tabouret(9.5, -7.5);
  // comptoir d'accueil + cloche
  bx(bi, 7.2, 12.8, 0, 1.7, -6.6, -4.8, C.bois);
  bx(bi, 7.0, 13.0, 1.7, 1.9, -6.8, -4.6, "#8A5A30");
  bi.cylindre([8.5, 1.9, -5.7], 0.35, 0.25, C.cuivre, 8);
  // portrait de famille : cadre au mur du fond (au centre)
  bx(bi, -2.3, 2.3, 2.4, 7.4, -26.65, -26.35, C.boisS);
  bx(bi, -1.85, 1.85, 2.65, 7.15, -26.35, -26.25, "#13171B");
  // console sous le portrait, bougeoirs et appliques
  bx(bi, -2.6, 2.6, 0, 1.6, -26.6, -25.2, C.bois);
  bx(bi, -2.8, 2.8, 1.6, 1.8, -26.7, -25.1, "#8A5A30");
  for (const x of [-1.6, 1.6]) {
    bi.cylindre([x, 1.8, -25.9], 0.18, 0.5, C.cuivre, 6);
    bL2.boite([x, 2.45, -25.9], [0.16, 0.34, 0.16], "#FFC24A", undefined, 1.7);
  }
  for (const x of [-3.7, 3.7]) {
    bx(bi, x - 0.15, x + 0.15, 5.0, 5.8, -26.6, -26.2, C.cuivre);
    bL2.boite([x, 6.1, -26.4], [0.3, 0.5, 0.3], "#FFD488", undefined, 1.6);
  }
  // fenêtres du mur droit (turquoise lunaire) : encadrements
  for (const z of [-19.5, -7]) {
    bx(bi, LX - 0.4, LX, 2.0, 2.3, z - 2.0, z + 2.0, C.boisS);
    bx(bi, LX - 0.4, LX, 7.0, 7.3, z - 2.0, z + 2.0, C.boisS);
    bx(bi, LX - 0.4, LX, 2.0, 7.3, z - 2.1, z - 1.9, C.boisS);
    bx(bi, LX - 0.4, LX, 2.0, 7.3, z + 1.9, z + 2.1, C.boisS);
    bx(bi, LX - 0.4, LX, 2.0, 7.3, z - 0.05, z + 0.05, C.boisS);
    bL2.boite([LX - 0.12, 4.65, z], [0.1, 4.6, 3.8], "#5FD2CC", undefined, 1.25);
  }

  // ---------- CUISINE DU VERRE (diorama, x = 400)
  const bc = new Batisseur(true);
  const bcL = new Batisseur(true);
  const bcv = new Batisseur(true);
  bc.dans([KX, 0, 0], 0, () => {
    bcL.dans([KX, 0, 0], 0, () => {
      bcv.dans([KX, 0, 0], 0, () => {
        // carrelage damier menthe/crème
        for (let i = 0; i < 18; i++) for (let j = 0; j < 14; j++) bx(bc, -9 + i, -8 + i, -0.2, 0.02, -12 + j, -11 + j, (i + j) % 2 ? "#CFE9DD" : "#F2E8CF");
        // murs
        bx(bc, -9.4, 9.4, 0, 7.8, -12.6, -12.0, "#E9C98F");
        bx(bc, -9.4, -9.0, 0, 7.8, -12.6, 4, "#E1BE82");
        bx(bc, 9.0, 9.4, 0, 7.8, -12.6, 4, "#E1BE82");
        bx(bc, -9.4, 9.4, 7.8, 8.2, -12.6, 4, "#8A5A30");
        bx(bc, -9.4, 9.4, 0, 2.6, -12.0, -11.9, "#7FB59A");
        // fenêtre du fond : grand jour doré
        bx(bc, -3.9, 3.9, 2.6, 2.9, -12.0, -11.7, "#FFFFFF");
        bx(bc, -3.9, -3.6, 2.6, 7.0, -12.0, -11.7, "#FFFFFF");
        bx(bc, 3.6, 3.9, 2.6, 7.0, -12.0, -11.7, "#FFFFFF");
        bx(bc, -3.9, 3.9, 6.8, 7.1, -12.0, -11.7, "#FFFFFF");
        bx(bcL, -3.6, 3.6, 2.9, 6.8, -12.02, -11.95, "#FFE7A8", 1.7);
        bx(bc, -0.08, 0.08, 2.9, 6.8, -12.0, -11.7, "#FFFFFF");
        bx(bc, -3.6, 3.6, 4.8, 4.9, -12.0, -11.7, "#FFFFFF");
        // rideaux verts
        bx(bc, -5.0, -3.6, 2.4, 7.4, -11.9, -11.4, "#3C8A5E");
        bx(bc, 3.6, 5.0, 2.4, 7.4, -11.9, -11.4, "#3C8A5E");
        bx(bc, -5.2, 5.2, 7.3, 7.5, -11.9, -11.3, "#6B4226");
        // table au centre
        bx(bc, -3.0, 3.0, 2.0, 2.2, -5.6, -2.0, "#F6EBD2");
        bx(bc, -3.1, 3.1, 2.0, 2.2, -5.7, -1.9, "#B5533C", 1);
        bx(bc, -3.0, 3.0, 2.2, 2.26, -5.6, -2.0, "#F6EBD2");
        for (const [x, z] of [[-2.7, -5.3], [2.7, -5.3], [-2.7, -2.3], [2.7, -2.3]]) bx(bc, x - 0.15, x + 0.15, 0, 2.0, z - 0.15, z + 0.15, "#8A5A30");
        // nappe à carreaux
        for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2 === 0) bx(bc, -3.0 + i, -2.0 + i, 2.21, 2.25, -5.6 + j * 0.9, -4.7 + j * 0.9, "#C9564A");
        // vaisselle : théière, deux tasses, pain, vase
        bc.cylindre([-1.6, 2.26, -3.9], 0.55, 0.7, "#F4EBD8", 8);
        bx(bc, -1.0, -0.6, 2.5, 2.6, -3.95, -3.85, "#F4EBD8");
        bc.cylindre([-1.6, 2.96, -3.9], 0.25, 0.2, "#D96A4E", 8);
        for (const x of [0.3, 1.0]) bc.cylindre([x, 2.26, -2.9], 0.26, 0.3, "#E7D5A8", 8);
        bx(bc, 1.4, 2.5, 2.26, 2.55, -4.9, -4.2, "#C98A3E");
        bx(bc, 1.7, 2.2, 2.3, 2.6, -4.7, -4.4, "#E5B36A");
        bc.cylindre([0.2, 2.26, -4.6], 0.3, 0.6, "#8FC9D0", 8);
        for (let k = 0; k < 5; k++) bc.boule([0.2 + (k - 2) * 0.18, 3.0 + (k % 2) * 0.15, -4.6], [0.18, 0.18, 0.18], k % 2 ? "#F5CF4A" : "#F28E6E", 0);
        // buffet à droite + assiettes
        bx(bc, 5.2, 8.8, 0, 4.2, -11.6, -9.6, "#8A5A30");
        bx(bc, 5.4, 8.6, 4.2, 4.4, -11.6, -9.4, "#9A6A3C");
        bx(bc, 5.2, 8.8, 4.4, 7.2, -11.8, -11.0, "#8A5A30");
        for (let k = 0; k < 6; k++) bx(bc, 5.5 + (k % 3) * 1.1, 6.4 + (k % 3) * 1.1, 4.4 + Math.floor(k / 3) * 1.35, 4.5 + Math.floor(k / 3) * 1.35 + 0.9, -11.1, -11.0, k % 2 ? "#F4EBD8" : "#7FB5CC");
        // cuisinière à gauche + bouilloire
        bx(bc, -8.8, -5.6, 0, 3.6, -11.6, -9.4, "#2E3138");
        bx(bc, -8.8, -5.6, 3.6, 3.8, -11.6, -9.4, "#1E2026");
        bx(bcL, -8.0, -6.4, 1.0, 2.2, -9.42, -9.36, "#FF8A2A", 1.4);
        bc.cylindre([-7.2, 3.8, -10.4], 0.6, 0.7, C.cuivre, 8, 0.45);
        bc.cylindre([-7.2, 4.5, -10.4], 0.2, 0.3, C.cuivre, 6);
        bx(bc, -9.0, -5.4, 4.4, 4.6, -11.9, -11.3, "#8A5A30");
        // herbes suspendues, cadres au mur, horloge
        for (let k = 0; k < 6; k++) bc.cone([-8.3 + k * 0.4, 6.2, -11.8], 0.18, 0.7, k % 2 ? "#6FA865" : "#8DBB6C", 4);
        bx(bc, -2.0, 0.0, 5.0, 6.6, -11.95, -11.85, "#6B4226");
        bx(bcL, -1.85, -0.15, 5.15, 6.45, -11.9, -11.84, "#E9D3A0", 1.05);
        bc.cylindre([3.8, 5.6, -11.9], 0.0001, 0.0001, "#000000", 3);
        // plafonnier suspendu
        bx(bc, -0.04, 0.04, 6.2, 8.2, -3.6, -3.52, C.fonte);
        bc.cone([0, 5.7, -3.56], 1.2, 0.7, "#2F6B4A", 8);
        bcL.boite([0, 5.65, -3.56], [0.6, 0.2, 0.6], "#FFE0A0", undefined, 1.8);
        // trois chaises
        const chaise = (x: number, z: number, ry: number) => {
          bc.dans([x, 0, z], ry, () => {
            for (const [dx, dz] of [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]]) bx(bc, dx - 0.08, dx + 0.08, 0, 1.2, dz - 0.08, dz + 0.08, "#8A5A30");
            bx(bc, -0.62, 0.62, 1.2, 1.4, -0.62, 0.62, "#C9564A");
            bx(bc, -0.58, 0.58, 1.4, 3.2, -0.62, -0.5, "#8A5A30");
            bx(bc, -0.5, 0.5, 2.5, 2.7, -0.62, -0.5, "#9A6A3C");
          });
        };
        chaise(-4.2, -3.8, -PI / 2);
        chaise(4.4, -3.8, PI / 2);
        // la photo, le calendrier
        bx(bc, 2.6, 4.4, 4.4, 6.4, -11.95, -11.85, "#6B4226");
        bx(bcL, 2.75, 4.25, 4.55, 6.25, -11.9, -11.84, "#CFE2E8", 1.1);
        // plantes en pot sur le rebord
        bc.cylindre([-3.3, 2.9, -11.6], 0.3, 0.4, "#D96A4E", 8);
        bc.boule([-3.3, 3.7, -11.6], [0.45, 0.45, 0.45], "#4EAA7A", 0);
        // verres posés (la cuisine contient aussi des verres, clin d'œil)
        for (let k = 0; k < 3; k++) verreFele(bcv, 5.8 + k * 1.0, 4.4, -11.0, 9000 + k, 0.8);
      });
    });
  });

  return {
    ext: b.construire(),
    extL: bL.construire(),
    int: bi.construire(),
    intL: bL2.construire(),
    verre: bv.construire(),
    cuis: bc.construire(),
    cuisL: bcL.construire(),
    cuisV: bcv.construire(),
    lampes,
    suspendues,
  };
}

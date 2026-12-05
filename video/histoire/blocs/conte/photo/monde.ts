/**
 * « Règle n°2 : une seule photo par maison » — décor fixe en blocs pastel (ombrage cuit par face), UN seul lieu continu :
 *   LA RUE (axe z) : chaussée lavande, trottoirs crème, pelouses vert printemps, maisons mignonnes alignées de part et d'autre (façades à x = ±19), lampadaires,
 *                    cerisiers en fleurs, haies et barrières blanches, collines pastel au loin. Chaque maison a un cadre posé dans une fenêtre.
 *   CHEZ NOUS  (ouest, z = 0)  : maison du narrateur, CREUSE (salon-salle à manger meublé : canapé, buffet, table ronde à trois chaises, fenêtres, porte),
 *                    muret et allée dans le jardin de devant.
 *   LE VOISIN  (est, z = 4)    : maison de monsieur Étienne, juste en face, et le banc d'où il regarde.
 *   LA VOISINE (ouest, z = 18) : maison creuse de la famille de trois (démonstration de l'oubli), étagère de tasses.
 * Repères : un adulte (échelle 1) mesure ≈ 3 unités ; porte 4,4 ; plafond 7.
 * Chaque pièce fixe est fusionnée en UNE géométrie (ext, extL = vitrages lumineux, intN, intV + leurs parties lumineuses) teintée d'un coup selon l'heure.
 */
import { Batisseur, versMonde, type V3 } from "../../geo";
import * as THREE from "three";

export const alea = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const PI = Math.PI;
export const XF = 19; // x des façades (± )
export const POS_N: V3 = [-XF, 0, 0];
export const RY_N = PI / 2;
export const POS_E: V3 = [XF, 0, 4];
export const RY_E = -PI / 2;
export const POS_V: V3 = [-XF, 0, 18];
export const RY_V = PI / 2;
export const loc = (p: V3, ry: number) => (lx: number, y: number, lz: number): V3 => versMonde(p, ry, [lx, y, lz]);
/** Repères locaux : N (chez nous), E (Étienne), W (la voisine). +z local = devant la façade (côté rue). */
export const N = loc(POS_N, RY_N);
export const E = loc(POS_E, RY_E);
export const W = loc(POS_V, RY_V);

export const C = {
  mur: ["#FFE3D3", "#F8D3E0", "#D4EFDF", "#D3E6F8", "#FFF1C2", "#E4DBF5", "#FDF8EE"],
  toit: ["#E98C86", "#8DB6E0", "#9CCBA2", "#C8A584", "#B7A0DB", "#F2A97D"],
  porte: ["#6FC3B8", "#F28E86", "#F4C25E", "#8DA6EA", "#C59BE0"],
  volet: ["#F6A9B9", "#9ED3C4", "#9CC0EE", "#F7CE7A", "#C9B2EA"],
  blanc: "#FFFBF2",
  creme: "#F6EBD6",
  bois: "#C79B72",
  boisC: "#E4C79F",
  fer: "#5B6B7C",
  herbe: "#B3E5A2",
  herbeF: "#9ED68F",
  feuille: ["#97D68F", "#A9E09B", "#86CC86", "#B9E6A0"],
  fleur: ["#F7A8C0", "#FFD86A", "#FFFFFF", "#B79BE0", "#F79B8E"],
  route: "#CFCADB",
  trottoir: "#F4EBDA",
  pierre: "#E5D9C6",
};

const bx = (b: Batisseur, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: string, lum = 1) =>
  b.boite([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [x1 - x0, y1 - y0, z1 - z0], c, undefined, lum);
const dans2 = (bs: Batisseur[], p: V3, ry: number, f: () => void): void => {
  if (!bs.length) return f();
  bs[0].dans(p, ry, () => dans2(bs.slice(1), p, ry, f));
};

type Trou = [number, number, number, number]; // x0, x1, y0, y1
/** Mur plein percé de trous rectangulaires (fenêtres, porte), trous disjoints en x. */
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

// ------------------------------------------------------------------ Dimensions d'une maison
export const W_MAISON = 14;
export const D_MAISON = 12;
export const H_MUR = 7.2;
export const HR_TOIT = 4.4;
/** Fenêtres de façade (centre lx, bas, haut, demi-largeur) et porte : identiques pour toutes les maisons. */
export const FEN_X = [-4.4, 4.4];
export const FEN_Y0 = 2.3;
export const FEN_Y1 = 5.7;
export const FEN_HW = 1.6;
export const PORTE_HW = 1.6;
export const PORTE_H = 4.4;
export const INT = { x0: -6.4, x1: 6.4, zf: -0.6, zb: -11.4, h: 7.0 };

export type DonneesPhoto = {
  /** têtes de lampadaires (monde) */
  lampes: V3[];
  /** vitrages éclairés (monde, face rue) : lueurs au crépuscule et la nuit */
  fenetres: Array<{ p: V3; k: number }>;
  /** cadres posés dans une fenêtre : position (monde), lacet, variante de photo */
  cadres: Array<{ p: V3; ry: number; v: number; creuse?: boolean }>;
  /** cerisiers (pétales) */
  cerisiers: V3[];
  /** têtes de lampes d'intérieur (monde) */
  lampesN: V3[];
  lampesV: V3[];
};

type OptMaison = { mur: string; toit: string; porte: string; volet: string; seed: number; etages?: 1 | 2; cheminee?: boolean; creuse?: boolean; leaf?: boolean; lum?: number };

/** Toit à deux pans (faîtage le long de x), tuiles en rangées, pignons côté mur, lucarne et cheminée. */
function toitMaison(b: Batisseur, w: number, d: number, h: number, mur: string, toit: string, seed: number, cheminee: boolean) {
  const hr = HR_TOIT;
  const a = Math.atan2(hr, d / 2);
  const deb = 0.6;
  const demi = d / 2 + deb;
  const ep = 0.3;
  const Ls = demi / Math.cos(a) + 0.15;
  for (const s of [-1, 1]) {
    const cz = -d / 2 + (s * demi) / 2;
    const cy = h + hr - (demi / 2) * Math.tan(a) + ep / 2 / Math.cos(a) + 0.02;
    b.boite([0, cy, cz], [w + 1.2, ep, Ls], toit, [s * a, 0, 0]);
    // rangées de tuiles (bandes un peu plus claires / plus foncées)
    for (let r = 1; r <= 5; r++) {
      const u = r / 6;
      const zz = -d / 2 + s * demi * u;
      const yTop = h + hr - demi * u * Math.tan(a) + ep / Math.cos(a) / 2 + 0.07;
      b.boite([0, yTop, zz], [w + 1.25, 0.1, 0.28], r % 2 ? "#FFFFFF" : toit, [s * a, 0, 0], r % 2 ? 0.96 : 0.84);
    }
  }
  b.boite([0, h + hr + 0.2, -d / 2], [w + 1.3, 0.34, 0.5], toit, undefined, 0.88);
  // pignons (côtés)
  for (const s of [-1, 1]) {
    b.dans([s * (w / 2 - 0.2), 0, -d / 2], PI / 2, () => b.pignon([0, h, 0], d, hr, 0.6, mur));
  }
  // lucarne sur le pan de devant
  bx(b, -1.3, 1.3, h + 0.4, h + 3.3, -2.2, -0.9, mur);
  bx(b, -1.0, 1.0, h + 1.0, h + 2.6, -0.92, -0.84, "#BFE6F7", 1.1);
  bx(b, -1.15, 1.15, h + 0.85, h + 1.0, -0.95, -0.7, "#FFFFFF");
  bx(b, -1.5, 1.5, h + 3.3, h + 3.55, -2.4, -0.7, toit, 0.95);
  if (cheminee) {
    bx(b, w * 0.22, w * 0.22 + 1.5, h + 1.5, h + 6.6, -d * 0.72, -d * 0.72 + 1.5, "#F2BFC4");
    bx(b, w * 0.22 - 0.15, w * 0.22 + 1.65, h + 6.6, h + 6.95, -d * 0.72 - 0.15, -d * 0.72 + 1.65, "#FFFBF2");
  }
  void seed;
}

/** Fenêtre : encadrement blanc, linteau, appui, volets pastel, jardinière fleurie ; vitrage (L) seulement si la maison est fermée. */
function fenetre(b: Batisseur, L: Batisseur, x: number, o: OptMaison, lit: boolean, y0 = FEN_Y0, y1 = FEN_Y1, vitre = true) {
  const hw = FEN_HW;
  bx(b, x - hw - 0.2, x + hw + 0.2, y1, y1 + 0.35, -0.12, 0.34, C.blanc);
  bx(b, x - hw - 0.2, x - hw, y0, y1, -0.12, 0.3, C.blanc);
  bx(b, x + hw, x + hw + 0.2, y0, y1, -0.12, 0.3, C.blanc);
  bx(b, x - hw - 0.3, x + hw + 0.3, y0 - 0.28, y0, -0.12, 0.7, C.blanc);
  if (vitre) {
    bx(L, x - hw, x + hw, y0, y1, -0.22, -0.1, lit ? "#FFE9A8" : "#BFE3F5", lit ? 1.0 : 0.95);
    bx(b, x - 0.05, x + 0.05, y0, y1, -0.12, 0.08, C.blanc);
    bx(b, x - hw, x + hw, (y0 + y1) / 2 - 0.05, (y0 + y1) / 2 + 0.05, -0.12, 0.08, C.blanc);
  }
  for (const s of [-1, 1]) {
    const cx = x + s * (hw + 0.62);
    bx(b, cx - 0.42, cx + 0.42, y0 - 0.05, y1 + 0.2, -0.05, 0.14, o.volet);
    for (let l = 0; l < 7; l++) bx(b, cx - 0.36, cx + 0.36, y0 + 0.25 + l * 0.46, y0 + 0.33 + l * 0.46, 0.13, 0.19, "#FFFFFF", 0.9);
  }
  // jardinière
  bx(b, x - 1.5, x + 1.5, y0 - 1.0, y0 - 0.3, 0.3, 0.85, o.volet);
  for (let f = 0; f < 7; f++) b.boule([x - 1.3 + f * 0.43, y0 - 0.22 + alea(f + o.seed) * 0.2, 0.55], [0.26, 0.26, 0.26], C.fleur[(f + o.seed) % 5], 0);
  bx(b, x - 1.45, x + 1.45, y0 - 0.3, y0 - 0.2, 0.32, 0.83, "#8FD08A");
}

/** Perron, porte et auvent. */
function portail(b: Batisseur, L: Batisseur, o: OptMaison, leaf: boolean) {
  const hw = PORTE_HW;
  bx(b, -hw - 0.25, hw + 0.25, PORTE_H, PORTE_H + 0.4, -0.15, 0.4, C.blanc);
  bx(b, -hw - 0.25, -hw, 0, PORTE_H, -0.15, 0.36, C.blanc);
  bx(b, hw, hw + 0.25, 0, PORTE_H, -0.15, 0.36, C.blanc);
  if (leaf) {
    bx(b, -hw, hw, 0.05, PORTE_H, -0.45, -0.25, o.porte);
    bx(b, -hw + 0.4, -0.15, 0.6, 2.0, -0.25, -0.2, o.porte, 1.12);
    bx(b, 0.15, hw - 0.4, 0.6, 2.0, -0.25, -0.2, o.porte, 1.12);
    bx(b, -hw + 0.4, hw - 0.4, 2.5, 4.0, -0.25, -0.2, o.porte, 1.12);
    bx(b, hw - 0.6, hw - 0.4, 2.2, 2.4, -0.2, 0.0, "#F2C56B");
  }
  // marches
  bx(b, -2.4, 2.4, 0, 0.28, 0, 1.6, C.pierre);
  bx(b, -2.0, 2.0, 0, 0.14, 1.6, 2.6, C.pierre);
  // auvent
  bx(b, -hw - 0.9, -hw - 0.7, 0, 5.0, 1.5, 1.7, C.blanc);
  bx(b, hw + 0.7, hw + 0.9, 0, 5.0, 1.5, 1.7, C.blanc);
  b.boite([0, 5.35, 0.8], [hw * 2 + 2.4, 0.26, 2.4], o.toit, [0.22, 0, 0]);
  b.boite([0, 5.55, 0.2], [hw * 2 + 2.4, 0.22, 0.3], "#FFFFFF", [0.22, 0, 0], 0.95);
  // petit numéro
  bx(b, hw + 0.7, hw + 1.5, 3.4, 4.0, -0.1, 0.0, "#FFFFFF");
  void L;
}

/** Maison fermée ou creuse (façade + volumes) ; renvoie les cadres et vitrages éclairés. */
function maison(b: Batisseur, L: Batisseur, bi: Batisseur | null, Li: Batisseur | null, p: V3, ry: number, o: OptMaison, d: DonneesPhoto) {
  const w = W_MAISON;
  const dm = D_MAISON;
  const h0 = H_MUR;
  const et = o.etages ?? 1;
  const h = et === 2 ? h0 + 4.4 : h0;
  const f = loc(p, ry);
  dans2(bi && Li ? [b, L, bi, Li] : [b, L], p, ry, () => {
    const trousF: Trou[] = [[-PORTE_HW, PORTE_HW, 0, PORTE_H], ...FEN_X.map((x): Trou => [x - FEN_HW, x + FEN_HW, FEN_Y0, FEN_Y1])];
    // soubassement + murs
    mur(b, -w / 2 - 0.15, w / 2 + 0.15, 0, 0.6, -dm, 0.18, "#FFFFFF", [[-PORTE_HW, PORTE_HW, 0, 0.6]], 0.95);
    bx(b, -PORTE_HW, PORTE_HW, 0, 0.2, -0.6, 0.0, C.pierre);
    mur(b, -w / 2, w / 2, 0.6, h0, -0.6, 0, o.mur, trousF.map((t): Trou => [t[0], t[1], Math.max(0.6, t[2]), t[3]]));
    if (et === 2) {
      mur(b, -w / 2, w / 2, h0, h, -0.6, 0, o.mur, FEN_X.map((x): Trou => [x - FEN_HW, x + FEN_HW, h0 + 2.1, h0 + 5.5]));
      bx(b, -w / 2 - 0.2, w / 2 + 0.2, h0 - 0.2, h0 + 0.2, -0.7, 0.4, C.blanc);
    }
    mur(b, -w / 2, w / 2, 0.6, h, -dm, -dm + 0.6, o.mur, o.creuse ? [[-6.4, -3.2, FEN_Y0, FEN_Y1]] : []);
    mur(b, -w / 2, -w / 2 + 0.6, 0.6, h, -dm, -0.6, o.mur);
    mur(b, w / 2 - 0.6, w / 2, 0.6, h, -dm, -0.6, o.mur);
    // gouttière et angles
    bx(b, -w / 2 - 0.5, w / 2 + 0.5, h - 0.2, h + 0.1, -0.2, 0.7, C.blanc);
    for (const s of [-1, 1]) bx(b, s * (w / 2) - 0.2, s * (w / 2) + 0.2, 0.6, h, -0.05, 0.25, C.blanc);
    // fenêtres et porte
    FEN_X.forEach((x, k) => {
      const lit = alea(o.seed * 7 + k * 3) < (o.lum ?? 0.5);
      fenetre(b, L, x, o, lit, FEN_Y0, FEN_Y1, !o.creuse);
      if (!o.creuse && lit) d.fenetres.push({ p: f(x, 4, 0.3), k: 1 });
      d.cadres.push({ p: f(x - 0.15, FEN_Y0 + 0.02, o.creuse ? -0.3 : -0.04), ry: ry, v: o.seed + k, creuse: o.creuse });
    });
    if (et === 2) FEN_X.forEach((x, k) => fenetre(b, L, x, o, alea(o.seed + k) < 0.4, h0 + 2.1, h0 + 5.5));
    portail(b, L, o, !!o.leaf);
    // haie basse le long de la façade, pots
    for (const s of [-1, 1]) {
      b.boule([s * 8.3, 0.7, 2.0], [1.0, 0.9, 1.0], C.feuille[(o.seed + s + 2) % 4], 0);
    }
    toitMaison(b, w, dm, h, o.mur, o.toit, o.seed, !!o.cheminee);
    // plafond et sol de la maison creuse
    if (o.creuse && bi) {
      const e = 0.12;
      bx(bi, -w / 2 + 0.6, w / 2 - 0.6, 0, 0.12, INT.zb, INT.zf, "#F1D5AD");
      bx(bi, -w / 2 + 0.6, w / 2 - 0.6, INT.h, INT.h + 0.2, INT.zb, INT.zf, "#FFF8EA");
      // poutres
      for (let k = -2; k <= 2; k++) bx(bi, k * 2.8 - 0.2, k * 2.8 + 0.2, INT.h - 0.3, INT.h, INT.zb, INT.zf, "#E4C79F");
      // doublages muraux
      mur(bi, INT.x0, INT.x1, 0.1, INT.h, INT.zf - 0.12, INT.zf, "#FFEFD9", trousF);
      mur(bi, INT.x0, INT.x1, 0.1, INT.h, INT.zb, INT.zb + 0.12, "#FFEFD9", [[-6.4, -3.2, FEN_Y0, FEN_Y1]]);
      bx(bi, INT.x0, INT.x0 + e, 0.1, INT.h, INT.zb, INT.zf, "#FFE7CC");
      bx(bi, INT.x1 - e, INT.x1, 0.1, INT.h, INT.zb, INT.zf, "#FFE7CC");
      // plinthes et rebords de fenêtres
      bx(bi, INT.x0, INT.x1, 0.1, 0.55, INT.zb + 0.12, INT.zb + 0.2, "#FFFFFF");
      bx(bi, INT.x0, INT.x0 + 0.2, 0.1, 0.55, INT.zb, INT.zf, "#FFFFFF");
      bx(bi, INT.x1 - 0.2, INT.x1, 0.1, 0.55, INT.zb, INT.zf, "#FFFFFF");
      for (const x of FEN_X) {
        bx(bi, x - FEN_HW - 0.1, x + FEN_HW + 0.1, FEN_Y0 - 0.12, FEN_Y0, INT.zf - 0.4, INT.zf, "#FFFFFF");
        // rideaux
        for (const s of [-1, 1]) bx(bi, x + s * (FEN_HW + 0.2) - 0.35, x + s * (FEN_HW + 0.2) + 0.35, FEN_Y0 - 0.2, FEN_Y1 + 0.5, INT.zf - 0.3, INT.zf - 0.12, o.volet, 1.04);
        bx(bi, x - FEN_HW - 0.6, x + FEN_HW + 0.6, FEN_Y1 + 0.5, FEN_Y1 + 0.62, INT.zf - 0.34, INT.zf - 0.2, "#FFFFFF");
      }
      bx(bi, -PORTE_HW - 0.2, -PORTE_HW, 0.1, PORTE_H + 0.2, INT.zf - 0.2, INT.zf, "#FFFFFF");
      bx(bi, PORTE_HW, PORTE_HW + 0.2, 0.1, PORTE_H + 0.2, INT.zf - 0.2, INT.zf, "#FFFFFF");
      bx(bi, -PORTE_HW - 0.2, PORTE_HW + 0.2, PORTE_H, PORTE_H + 0.2, INT.zf - 0.2, INT.zf, "#FFFFFF");
      // fenêtre du fond : encadrement + rideaux
      bx(bi, -6.4 - 0.1, -3.2 + 0.1, FEN_Y0 - 0.12, FEN_Y0, INT.zb, INT.zb + 0.5, "#FFFFFF");
      for (const s of [-6.5, -3.1]) bx(bi, s - 0.35, s + 0.35, FEN_Y0 - 0.2, FEN_Y1 + 0.5, INT.zb + 0.12, INT.zb + 0.35, o.volet, 1.04);
    }
  });
}

/** Meubles du salon (repère local de la maison). `v` : variante de couleurs (0 = chez nous, 1 = la voisine). */
function meubles(bi: Batisseur, Li: Batisseur, v: 0 | 1, lampes: V3[], f: (lx: number, y: number, lz: number) => V3, p: V3, ry: number) {
  const tissu = v === 0 ? ["#F6A9B9", "#FFF1D6", "#9ED3C4", "#F7CE7A"] : ["#9CC0EE", "#FFFFFF", "#F7CE7A", "#C9B2EA"];
  bi.dans(p, ry, () => {
    Li.dans(p, ry, () => {
      // tapis rond-carré
      bx(bi, -3.6, 3.6, 0.1, 0.17, -9.2, -3.6, v === 0 ? "#F7C6CF" : "#C5DCF5");
      bx(bi, -3.2, 3.2, 0.17, 0.21, -8.8, -4.0, v === 0 ? "#FFEBD2" : "#FFF3D6");
      for (let k = 0; k < 8; k++) bx(bi, -3.0 + k * 0.85, -2.7 + k * 0.85, 0.21, 0.24, -8.6 + (k % 2) * 0.6, -8.3 + (k % 2) * 0.6, tissu[k % 4]);
      // canapé (dos au mur du fond, côté gauche)
      const sx = v === 0 ? -4.2 : 4.2;
      bx(bi, sx - 2.0, sx + 2.0, 0.15, 1.3, -10.6, -9.2, tissu[0]);
      bx(bi, sx - 2.0, sx + 2.0, 1.3, 2.9, -10.9, -10.3, tissu[0], 1.04);
      bx(bi, sx - 2.3, sx - 1.9, 0.15, 2.0, -10.7, -9.0, tissu[0], 0.92);
      bx(bi, sx + 1.9, sx + 2.3, 0.15, 2.0, -10.7, -9.0, tissu[0], 0.92);
      bx(bi, sx - 1.8, sx - 0.05, 1.3, 1.65, -10.3, -9.3, tissu[1]);
      bx(bi, sx + 0.05, sx + 1.8, 1.3, 1.65, -10.3, -9.3, tissu[1]);
      bx(bi, sx - 1.6, sx - 0.9, 1.65, 2.5, -10.2, -9.9, tissu[2], 1.05);
      bx(bi, sx + 0.9, sx + 1.6, 1.65, 2.5, -10.2, -9.9, tissu[3], 1.05);
      for (const dx of [-1.7, 1.7]) bx(bi, sx + dx - 0.12, sx + dx + 0.12, 0, 0.15, -10.5, -9.3, "#8A6A4A");
      // buffet sous la photo
      const gx = 0;
      bx(bi, gx - 2.0, gx + 2.0, 0.2, 2.5, -11.35, -10.0, C.boisC);
      bx(bi, gx - 2.1, gx + 2.1, 2.5, 2.7, -11.4, -9.9, C.bois);
      for (const dx of [-1.2, 0, 1.2]) {
        bx(bi, gx + dx - 0.55, gx + dx + 0.55, 0.5, 2.2, -10.02, -9.96, "#F2D7B0");
        bx(bi, gx + dx - 0.1, gx + dx + 0.1, 1.2, 1.5, -9.98, -9.9, "#F2C56B");
      }
      for (const dx of [-1.8, 1.8]) bx(bi, gx + dx - 0.14, gx + dx + 0.14, 0, 0.2, -11.0, -10.4, "#8A6A4A");
      // vase et lampe sur le buffet
      bx(bi, gx + 1.3 - 0.28, gx + 1.3 + 0.28, 2.7, 3.3, -10.9, -10.4, "#9ED3C4");
      for (let k = 0; k < 4; k++) bi.boule([gx + 1.3 + (k - 1.5) * 0.18, 3.5 + 0.1 * (k % 2), -10.65], [0.22, 0.22, 0.22], C.fleur[k], 0);
      bx(bi, gx - 1.4 - 0.08, gx - 1.4 + 0.08, 2.7, 3.4, -10.7, -10.55, "#8A6A4A");
      bx(Li, gx - 1.4 - 0.45, gx - 1.4 + 0.45, 3.4, 4.1, -11.0, -10.3, "#FFE7A8", 1.0);
      lampes.push(f(gx - 1.4, 3.8, -10.65));
      // table ronde (carrée à pans) et trois chaises
      const tx = v === 0 ? 3.6 : -3.6;
      const tz = -6.6;
      bi.cylindre([tx, 0.1, tz], 0.4, 2.1, "#D9B58B", 8);
      bi.cylindre([tx, 2.0, tz], 2.15, 0.22, "#F1D5AD", 12);
      bi.cylindre([tx, 2.2, tz], 1.2, 0.04, "#FFFFFF", 12);
      bi.cylindre([tx, 2.1, tz], 2.2, 0.1, C.bois, 12);
      // lustre au-dessus de la table
      bx(bi, tx - 0.04, tx + 0.04, 5.2, INT.h, tz - 0.04, tz + 0.04, "#8A6A4A");
      bi.cylindre([tx, 4.6, tz], 1.0, 0.7, v === 0 ? "#FFD3DC" : "#CFE2FA", 8, 0.45);
      bx(Li, tx - 0.55, tx + 0.55, 4.55, 4.7, tz - 0.55, tz + 0.55, "#FFE9B0", 1.0);
      lampes.push(f(tx, 4.5, tz));
      // plante en pot et bibliothèque
      const px = v === 0 ? 5.7 : -5.7;
      bx(bi, px - 0.55, px + 0.55, 0.1, 1.2, -10.7, -9.7, "#F4B8A8");
      for (let k = 0; k < 5; k++) bi.boule([px + (alea(k) - 0.5) * 0.9, 2.1 + alea(k + 4) * 1.4, -10.2 + (alea(k + 8) - 0.5) * 0.8], [0.7, 0.7, 0.7], C.feuille[k % 4], 0);
      // guirlande de petits fanions au-dessus de la fenêtre du fond
      for (let k = 0; k < 9; k++) bx(bi, -7 + k * 1.5, -6.6 + k * 1.5, 6.1 - Math.sin((k / 8) * PI) * -0.0 - Math.sin((k / 8) * PI) * 0.4, 6.5 - Math.sin((k / 8) * PI) * 0.4, INT.zb + 0.1, INT.zb + 0.14, C.fleur[k % 5], 0.95);
      // portemanteau près de la porte
      bx(bi, 1.75, 2.85, 3.6, 3.75, INT.zf - 0.25, INT.zf, C.bois);
      for (let k = 0; k < 3; k++) bx(bi, 1.95 + k * 0.35, 2.09 + k * 0.35, 3.3, 3.6, INT.zf - 0.3, INT.zf - 0.2, "#F2C56B");
      bx(bi, 2.0, 2.6, 1.9, 3.3, INT.zf - 0.28, INT.zf - 0.2, "#9CC0EE", 1.0);
    });
  });
}

/** Chaise (assise 1,25) : `f` donne le repère de la maison ; ry = direction de la table (lacet de la chaise). */
function chaise(bi: Batisseur, p: V3, ry: number, couleur: string) {
  bi.dans(p, ry, () => {
    bx(bi, -0.65, 0.65, 1.1, 1.3, -0.65, 0.65, couleur);
    bx(bi, -0.65, 0.65, 1.3, 3.0, -0.72, -0.55, couleur, 1.04);
    for (const [a, c] of [[-0.55, -0.55], [0.55, -0.55], [-0.55, 0.55], [0.55, 0.55]]) bx(bi, a - 0.07, a + 0.07, 0, 1.1, c - 0.07, c + 0.07, "#B98F66");
  });
}

// ------------------------------------------------------------------ Éléments d'extérieur
function arbre(b: Batisseur, p: V3, h: number, seed: number, rose: boolean) {
  bx(b, p[0] - 0.35, p[0] + 0.35, 0, h, p[2] - 0.35, p[2] + 0.35, "#B88B6A");
  for (let k = 0; k < 7; k++) {
    const a = k * 1.05 + alea(seed + k) * 2;
    const r = 1.4 + alea(seed + k * 3) * 0.6;
    b.boule([p[0] + Math.sin(a) * r, h + 0.8 + alea(seed + k * 5) * 1.9, p[2] + Math.cos(a) * r], [1.9, 1.5, 1.9], rose ? ["#F9B9CF", "#FAC9DA", "#F7A8C4", "#FFD6E3"][(k + seed) % 4] : C.feuille[(k + seed) % 4], 0, a);
  }
  b.boule([p[0], h + 2.9, p[2]], [2.4, 1.7, 2.4], rose ? "#FAC4D8" : C.feuille[seed % 4], 0);
}
function lampadaire(b: Batisseur, L: Batisseur, p: V3, ry: number, lampes: V3[]) {
  b.dans(p, ry, () => {
    L.dans(p, ry, () => {
      b.cylindre([0, 0, 0], 0.32, 0.3, "#7AA8A6", 8, 0.26);
      b.cylindre([0, 0.3, 0], 0.15, 6.6, "#7AA8A6", 8);
      bx(b, -0.05, 0.05, 6.4, 6.6, 0, 1.1, "#7AA8A6");
      bx(b, -0.5, 0.5, 6.3, 6.45, 0.6, 1.6, "#5E8F8D");
      bx(L, -0.36, 0.36, 5.75, 6.3, 0.74, 1.46, "#FFF0C0", 1.0);
      b.cone([0, 6.3, 1.1], 0.62, 0.55, "#5E8F8D", 4, PI / 4);
    });
  });
  lampes.push(versMonde(p, ry, [0, 6.0, 1.1]));
}
function banc(b: Batisseur, p: V3, ry: number) {
  b.dans(p, ry, () => {
    bx(b, -1.7, 1.7, 1.1, 1.3, -0.45, 0.45, "#F3C9A0");
    bx(b, -1.7, 1.7, 1.9, 2.1, -0.55, -0.4, "#F3C9A0");
    bx(b, -1.7, 1.7, 2.4, 2.6, -0.55, -0.4, "#F3C9A0");
    for (const x of [-1.4, 1.4]) {
      bx(b, x - 0.1, x + 0.1, 0, 1.1, -0.4, 0.4, "#7AA8A6");
      bx(b, x - 0.08, x + 0.08, 1.1, 2.6, -0.55, -0.45, "#7AA8A6");
    }
  });
}
function barriere(b: Batisseur, x0: number, x1: number, z: number, h = 1.5) {
  for (let x = x0; x <= x1 + 0.01; x += 0.55) {
    bx(b, x - 0.09, x + 0.09, 0, h, z - 0.05, z + 0.05, "#FFFFFF");
    b.pignon([x, h, z], 0.18, 0.18, 0.1, "#FFFFFF");
  }
  bx(b, x0, x1, 0.35, 0.5, z - 0.08, z + 0.08, "#FFF3E0");
  bx(b, x0, x1, h - 0.4, h - 0.25, z - 0.08, z + 0.08, "#FFF3E0");
}
function massif(b: Batisseur, p: V3, r: number, seed: number) {
  b.boule([p[0], 0.4, p[2]], [r, 0.55, r], C.feuille[seed % 4], 0);
  for (let k = 0; k < 8; k++) b.boule([p[0] + (alea(seed + k) - 0.5) * r * 1.5, 0.8 + alea(seed + k * 2) * 0.25, p[2] + (alea(seed + k * 3) - 0.5) * r * 1.5], [0.22, 0.22, 0.22], C.fleur[(k + seed) % 5], 0);
}

export type ZonesPhoto = { ext: THREE.BufferGeometry; extL: THREE.BufferGeometry; intN: THREE.BufferGeometry; intNL: THREE.BufferGeometry; intV: THREE.BufferGeometry; intVL: THREE.BufferGeometry; donnees: DonneesPhoto };

export function construirePhoto(): ZonesPhoto {
  const b = new Batisseur(false);
  const L = new Batisseur(false);
  const bN = new Batisseur(true);
  const LN = new Batisseur(true);
  const bV = new Batisseur(true);
  const LV = new Batisseur(true);
  const d: DonneesPhoto = { lampes: [], fenetres: [], cadres: [], cerisiers: [], lampesN: [], lampesV: [] };

  // ---------------- sol : pelouse, chaussée, trottoirs, bandes
  bx(b, -420, 420, -0.6, 0, -420, 420, C.herbe);
  bx(b, -6.5, 6.5, 0, 0.06, -420, 420, C.route);
  for (let z = -160; z < 160; z += 5) bx(b, -0.12, 0.12, 0.06, 0.08, z, z + 2.4, "#FFF8E8");
  for (const s of [-1, 1]) {
    bx(b, s * 6.5 - 0.12, s * 6.5 + 0.12, 0, 0.22, -420, 420, "#EDE0CB");
    bx(b, s > 0 ? 6.62 : -9.2, s > 0 ? 9.2 : -6.62, 0, 0.2, -420, 420, C.trottoir);
    // dalles du trottoir
    for (let z = -150; z < 150; z += 3) bx(b, s > 0 ? 6.62 : -9.2, s > 0 ? 9.2 : -6.62, 0.2, 0.22, z, z + 0.06, "#E3D6BF");
    // pelouse un peu plus vive devant les maisons
    bx(b, s > 0 ? 9.2 : -XF, s > 0 ? XF : -9.2, 0, 0.04, -420, 420, C.herbeF);
  }
  // passage piéton
  for (let k = 0; k < 7; k++) bx(b, -5.6 + k * 1.7, -4.8 + k * 1.7, 0.06, 0.09, 30, 33.2, "#FFFFFF");

  // ---------------- maisons alignées de part et d'autre
  const pitch = 18;
  let seed = 3;
  for (let k = -6; k <= 6; k++) {
    for (const s of [-1, 1]) {
      const z = k * pitch + (s > 0 ? 4 : 0);
      const ry = s > 0 ? -PI / 2 : PI / 2;
      const p: V3 = [s * XF, 0, z];
      seed += 1;
      const special = s < 0 && (k === 0 || k === 1);
      const o: OptMaison = {
        mur: C.mur[(seed * 3) % 7], toit: C.toit[(seed * 5) % 6], porte: C.porte[(seed * 2) % 5], volet: C.volet[(seed * 3 + 1) % 5], seed,
        etages: !special && k !== 0 && seed % 3 === 0 ? 2 : 1, cheminee: seed % 2 === 0, lum: 0.55,
      };
      if (s < 0 && k === 0) Object.assign(o, { mur: "#FFE3D3", toit: "#E98C86", porte: "#6FC3B8", volet: "#9ED3C4", creuse: true, cheminee: true, etages: 1, seed: 11 });
      if (s < 0 && k === 1) Object.assign(o, { mur: "#F8D3E0", toit: "#B7A0DB", porte: "#F4C25E", volet: "#C9B2EA", creuse: true, cheminee: false, etages: 1, seed: 21, leaf: true });
      if (s > 0 && k === 0) Object.assign(o, { mur: "#D4EFDF", toit: "#8DB6E0", porte: "#F28E86", volet: "#9CC0EE", cheminee: true, etages: 1, seed: 31, leaf: true, lum: 0.0 });
      if (!(s < 0 && k === 0) && !(s < 0 && k === 1)) o.leaf = true;
      const creuse = !!o.creuse;
      if (creuse && s < 0 && k === 0) maison(b, L, bN, LN, p, ry, o, d);
      else if (creuse) maison(b, L, bV, LV, p, ry, o, d);
      else maison(b, L, null, null, p, ry, o, d);
      // jardin de devant : allée, barrière, massifs, arbre
      const f = loc(p, ry);
      b.dans(p, ry, () => {
        bx(b, -1.3, 1.3, 0.04, 0.09, 2.6, 9.8, "#F2E6CF");
        for (let t = 0; t < 5; t++) bx(b, -1.0, 1.0, 0.09, 0.12, 3.0 + t * 1.4, 3.6 + t * 1.4, "#E6D7BA");
        if (!(s < 0 && k === 0)) {
          barriere(b, -7.2, -1.9, 9.9);
          barriere(b, 1.9, 7.2, 9.9);
        }
        for (const sx of [-1, 1]) {
          massif(b, [sx * 5.0, 0, 3.2], 1.6, seed + sx);
          massif(b, [sx * 2.7, 0, 3.6], 1.0, seed + sx + 4);
          bx(b, sx * 7.4 - 0.08, sx * 7.4 + 0.08, 0.3, 0.5, 0, 9.9, "#FFF3E0");
        }
        // boîte aux lettres
        bx(b, 2.2, 2.9, 0.1, 1.9, 9.2, 9.4, "#FFFFFF");
        bx(b, 1.95, 3.15, 1.9, 2.8, 9.0, 9.9, ["#F28E86", "#7FC8C0", "#F4C25E"][seed % 3]);
        b.boule([2.55, 2.8, 9.45], [0.62, 0.35, 0.5], ["#F28E86", "#7FC8C0", "#F4C25E"][seed % 3], 0);
      });
      if (seed % 2 === 0 && !(s < 0 && k === 0)) {
        const pa = f(-9.0, 0, 6.0);
        arbre(b, pa, 3.4 + alea(seed) * 1.0, seed, seed % 4 === 0);
        if (seed % 4 === 0) d.cerisiers.push([pa[0], 6.4, pa[2]]);
      }
    }
  }
  // cerisiers le long du trottoir (rose pastel)
  for (let k = -5; k <= 5; k++) {
    for (const s of [-1, 1]) {
      const z = k * 18 + 9 + (s > 0 ? 4 : 0);
      arbre(b, [s * 8.4, 0, z + 3.6], 3.6 + alea(k * 3 + s) * 0.5, k * 5 + s + 40, (k + s) % 2 === 0);
      if ((k + s) % 2 === 0) d.cerisiers.push([s * 8.4, 6.6, z + 3.6]);
      lampadaire(b, L, [s * 7.7, 0, z], s > 0 ? -PI / 2 : PI / 2, d.lampes);
    }
  }
  // muret du jardin de devant (chez nous) : deux tronçons de part et d'autre de l'allée
  for (const [z0, z1] of [[-7.4, -1.5], [1.5, 7.4]]) {
    bx(b, -10.7, -9.7, 0, 1.55, z0, z1, "#F5E8D2");
    bx(b, -10.8, -9.6, 1.55, 1.8, z0 - 0.1, z1 + 0.1, "#FFFBF2");
    for (let z = z0 + 0.5; z < z1; z += 1.2) bx(b, -9.7, -9.65, 0.2, 1.4, z, z + 0.55, "#EBDCC2");
  }
  bx(b, -10.9, -9.5, 1.55, 2.0, 1.5, 2.05, "#FFFBF2");
  // banc d'Étienne (trottoir, côté est, devant sa maison, tourné vers chez nous)
  banc(b, [8.0, 0.2, -3.6], -PI / 2);
  // collines pastel au loin
  for (let k = 0; k < 16; k++) {
    const a = k * 0.42 + 0.3;
    const r = 220 + alea(k + 3) * 60;
    b.boule([Math.sin(a) * r, 0, Math.cos(a) * r - 40], [70 + alea(k) * 60, 24 + alea(k + 1) * 26, 60 + alea(k + 2) * 50], ["#B9E3B1", "#C6EDC0", "#A9D8BD", "#CDEBD2"][k % 4], 0, a);
  }

  // ---------------- meubles des intérieurs
  const fN = loc(POS_N, RY_N);
  const fW = loc(POS_V, RY_V);
  meubles(bN, LN, 0, d.lampesN, fN, POS_N, RY_N);
  meubles(bV, LV, 1, d.lampesV, fW, POS_V, RY_V);
  // chaises : chez nous (table en lx = 4,5 ; lz = -6,6), chez la voisine (lx = -4,4)
  const chaisesTable = (bi: Batisseur, p: V3, ry: number, tx: number, tz: number, cols: string[]) => {
    for (let k = 0; k < 3; k++) {
      const a = [0, 2.1, -2.1][k]; // 0 : au fond (dos au mur), face au salon
      const cx = tx + Math.sin(a) * 2.75;
      const cz = tz - Math.cos(a) * 2.75;
      const dir = Math.atan2(tx - cx, tz - cz);
      bi.dans(p, ry, () => chaise(bi, [cx, 0, cz], dir, cols[k]));
    }
  };
  chaisesTable(bN, POS_N, RY_N, 3.6, -6.6, ["#F6A9B9", "#9ED3C4", "#F7CE7A"]);
  chaisesTable(bV, POS_V, RY_V, -3.6, -6.6, ["#9CC0EE", "#F7CE7A", "#C9B2EA"]);
  // étagère de tasses (voisine) sur le mur de droite
  bV.dans(POS_V, RY_V, () => {
    bx(bV, 6.05, 6.4, 3.7, 3.85, -8.6, -4.2, C.bois);
    bx(bV, 6.0, 6.1, 3.3, 3.7, -8.6, -8.4, C.bois);
    bx(bV, 6.0, 6.1, 3.3, 3.7, -4.4, -4.2, C.bois);
  });
  // seuil / éclairages : fenêtres de la façade de chez nous et de la voisine
  void fN;
  void fW;
  return {
    ext: b.construire(),
    extL: L.construire(),
    intN: bN.construire(),
    intNL: LN.construire(),
    intV: bV.construire(),
    intVL: LV.construire(),
    donnees: d,
  };
}

/** Positions utiles des intérieurs (monde). */
export const TABLE_N = { lx: 3.6, lz: -6.6, y: 2.22 };
export const TABLE_V = { lx: -3.6, lz: -6.6, y: 2.22 };
export const ASSISES = [0, 2.1, -2.1];
/** Position (repère local) de la chaise k autour d'une table (k = 0 : au fond, face au salon ; 1 et 2 : de côté). */
export function chaiseLoc(tx: number, tz: number, k: number): { lx: number; lz: number; dir: number } {
  const a = ASSISES[k];
  const lx = tx + Math.sin(a) * 2.75;
  const lz = tz - Math.cos(a) * 2.75;
  return { lx, lz, dir: Math.atan2(tx - lx, tz - lz) };
}

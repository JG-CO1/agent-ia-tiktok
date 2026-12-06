/**
 * « Dans ce village… » — décor fixe en blocs bas-poly (ombrage cuit par face), de nuit :
 *   LA PLACE (centre 0,0) : pavés en couronnes, fontaine de pierre, tilleuls, lanternes sur poteaux ; autour, à 34 u du centre, une couronne de façades
 *   (maisons crème à colombages et toits de tuiles rouges) : clocher à horloge au nord, mairie à drapeau, boulangerie (est), LA MAISON DU NARRATEUR (est-sud-est :
 *   creuse, fenêtre de cuisine ouverte à gauche, porte à droite), maison de la voisine, cottage d'Odile ; route du sud, route du pont au nord,
 *   rivière et pont de pierre, champs, haies, collines au loin.
 *   QUATRE DIORAMAS à plus de 600 u du village (la caméra y reste enfermée) : la cuisine de la maison (soir), la chambre (matin), la salle à manger du maire (nuit),
 *   le cimetière sous la pluie (souvenir gris).
 * Repères : un adulte (échelle 1) mesure ≈ 3 unités. Chaque pièce fixe est fusionnée en UNE géométrie ; `extL` & co = parties lumineuses (vitrages, flammes).
 */
import { Batisseur, versMonde, type V3 } from "../../geo";
import * as THREE from "three";

export const PI = Math.PI;
export const alea = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
/** Point à l'angle `a` (degrés, 0 = nord, 90 = est, 180 = sud) et au rayon `r` du centre de la place. */
export const polaire = (a: number, r: number): V3 => [r * Math.sin((a * PI) / 180), 0, -r * Math.cos((a * PI) / 180)];
/** Lacet d'un objet en `p` qui regarde le centre de la place (+z local vers le centre). */
export const capCentre = (p: V3) => Math.atan2(-p[0], -p[2]);
export const loc = (p: V3, ry: number) => (lx: number, y: number, lz: number): V3 => versMonde(p, ry, [lx, y, lz]);

const bx = (b: Batisseur, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: string, lum = 1) =>
  b.boite([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [x1 - x0, y1 - y0, z1 - z0], c, undefined, lum);
const dans2 = (bs: Batisseur[], p: V3, ry: number, f: () => void): void => {
  if (!bs.length) return f();
  bs[0].dans(p, ry, () => dans2(bs.slice(1), p, ry, f));
};
type Trou = [number, number, number, number];
/** Mur plein percé de trous rectangulaires (x0, x1, y0, y1), trous disjoints en x. */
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

// ------------------------------------------------------------------ Palette
export const C = {
  mur: ["#F2E3C2", "#EAD6AE", "#F5EAD1", "#E6CFA4", "#EFDDBF"],
  toit: ["#C2452E", "#B33B28", "#D05A3A", "#A93A2C"],
  poutre: "#4E3326",
  volet: ["#2F6A5A", "#7A3B3B", "#33538E", "#5C6B3A"],
  porte: "#5A3320",
  pierre: "#9B9386",
  pierreC: "#B7AFA0",
  pierreF: "#7C766B",
  herbe: "#4A7A48",
  herbeF: "#3C6540",
  champs: ["#6E8A44", "#8A8A3C", "#4F7A4C", "#A28A3A"],
  eau: "#2F5E9C",
  fleur: ["#E85A6B", "#F2C94C", "#F4F0E6", "#B07CE0"],
  feuille: ["#4E7E3E", "#5E8C44", "#456C3A", "#6A8E3C"],
  bois: "#8A5A36",
  boisC: "#B98A55",
};

// ------------------------------------------------------------------ Repères du village
/** Façades de la couronne (centre de façade, lacet vers la place, largeur). */
const R_FAC = 34;
type Cadre = { id: string; a: number; w: number; d: number; h: number; etages?: 1 | 2; mur?: number; toit?: number; volet?: number; lum?: number; special?: string };
const CADRES: Cadre[] = [
  { id: "tour", a: 352, w: 13, d: 13, h: 36, special: "tour" },
  { id: "mairie", a: 26, w: 22, d: 11, h: 8.4, etages: 1, special: "mairie" },
  { id: "h1", a: 56, w: 12, d: 10, h: 7.2, etages: 2, mur: 1, toit: 0, volet: 1, lum: 0.5 },
  { id: "boul", a: 82, w: 16, d: 11, h: 7.4, special: "boulangerie" },
  { id: "mn", a: 110, w: 14, d: 11, h: 7.4, special: "narrateur" },
  { id: "h2", a: 135, w: 12, d: 10, h: 7.2, etages: 2, mur: 3, toit: 1, volet: 3, lum: 0.7 },
  { id: "h3", a: 157, w: 12, d: 10, h: 7.4, mur: 0, toit: 2, volet: 0, lum: 0.6 },
  { id: "h4", a: 203, w: 12, d: 10, h: 7.0, etages: 2, mur: 2, toit: 3, volet: 2, lum: 0.5 },
  { id: "odile", a: 226, w: 11, d: 9, h: 6.2, special: "cottage" },
  { id: "vois", a: 252, w: 13, d: 10, h: 7.2, mur: 4, toit: 0, volet: 1, lum: 0.9 },
  { id: "h5", a: 277, w: 12, d: 10, h: 7.2, etages: 2, mur: 1, toit: 2, volet: 2, lum: 0.6 },
  { id: "h6", a: 300, w: 12, d: 10, h: 7.0, mur: 2, toit: 1, volet: 0, lum: 0.5 },
  { id: "h7", a: 324, w: 12, d: 10, h: 7.2, etages: 2, mur: 0, toit: 3, volet: 3, lum: 0.6 },
];
export const BAT: Record<string, { p: V3; ry: number; L: (lx: number, y: number, lz: number) => V3; w: number; d: number; h: number }> = {};
for (const c of CADRES) {
  const p = polaire(c.a, R_FAC);
  const ry = capCentre(p);
  BAT[c.id] = { p, ry, L: loc(p, ry), w: c.w, d: c.d, h: c.h };
}
// la tour est un peu plus reculée : sa base touche la place
BAT.tour = { p: [-4.9, 0, -35.2], ry: capCentre([-4.9, 0, -35.2]), L: loc([-4.9, 0, -35.2], capCentre([-4.9, 0, -35.2])), w: 13, d: 13, h: 36 };
export const TOUR_L = BAT.tour.L;
/** Façade de la maison du narrateur : fenêtre de cuisine (à gauche, vue de la place) et porte (à droite). */
export const MN = { fenX: -4.1, fenY0: 2.5, fenY1: 5.7, fenHW: 1.7, porteX: 3.6, porteHW: 1.7, porteH: 4.5, interieurZ0: -0.6, interieurZ1: -10.4 };
/** Clocher : cadran (centre, rayon) et cloche (pivot, hauteur). */
export const CLOCHER = { cadranY: 25.5, cadranR: 4.4, belvedereY: 31, cloche: { y: 36.2 } };
export const FONTAINE = { r: 3.9, y: 1.25 };

/** Dioramas : origines éloignées. */
export const O_CUI: V3 = [700, 0, 0];
export const O_CHA: V3 = [-700, 0, 0];
export const O_MAI: V3 = [0, 0, 700];
export const O_CIM: V3 = [0, 0, -700];
export const cu = loc(O_CUI, 0);
export const ch = loc(O_CHA, 0);
export const ma = loc(O_MAI, 0);
export const ci = loc(O_CIM, 0);
export type Lieu = "village" | "cuisine" | "chambre" | "maire" | "cimetiere";
export function lieuDe(p: V3): Lieu {
  if (p[0] > 400) return "cuisine";
  if (p[0] < -400) return "chambre";
  if (p[2] > 400) return "maire";
  if (p[2] < -400) return "cimetiere";
  return "village";
}

// ------------------------------------------------------------------ Données pour le décor dynamique
export type DonneesVillage = {
  /** têtes de lanternes (monde) */
  lampes: V3[];
  /** vitrages éclairés (centre, monde) */
  fenetres: V3[];
  /** cheminées (sommet, monde) */
  cheminees: V3[];
  /** arbres à feuilles (centre de la couronne) */
  arbres: V3[];
  /** lumières d'intérieur (cuisine, chambre, maire) */
  lumieres: Record<string, V3[]>;
};

// ------------------------------------------------------------------ Toit à deux pans (faîtage le long de x)
function toit(b: Batisseur, w: number, d: number, h: number, mur: string, tuile: string, poutres: boolean, cheminee: boolean, d2: DonneesVillage, f: (lx: number, y: number, lz: number) => V3) {
  const hr = Math.max(3.4, d * 0.46);
  const a = Math.atan2(hr, d / 2);
  const deb = 0.7;
  const demi = d / 2 + deb;
  const ep = 0.32;
  const Ls = demi / Math.cos(a) + 0.2;
  for (const s of [-1, 1]) {
    const cz = -d / 2 + (s * demi) / 2;
    const cy = h + hr - (demi / 2) * Math.tan(a) + ep / 2 / Math.cos(a) + 0.02;
    b.boite([0, cy, cz], [w + 1.8, ep, Ls], tuile, [s * a, 0, 0]);
    for (let r = 1; r <= 7; r++) {
      const u = r / 8;
      const zz = -d / 2 + s * demi * u;
      const yTop = h + hr - demi * u * Math.tan(a) + ep / Math.cos(a) / 2 + 0.08;
      b.boite([0, yTop, zz], [w + 1.85, 0.1, 0.3], r % 2 ? "#E07A52" : tuile, [s * a, 0, 0], r % 2 ? 1.0 : 0.82);
    }
    // bords de toit
    for (const sx of [-1, 1]) b.boite([sx * (w / 2 + 0.88), cy + 0.12, cz], [0.18, 0.2, Ls], "#5A3A2A", [s * a, 0, 0]);
  }
  b.boite([0, h + hr + 0.26, -d / 2], [w + 1.9, 0.4, 0.55], tuile, undefined, 0.85);
  // pignons
  for (const s of [-1, 1]) {
    b.dans([s * (w / 2 - 0.2), 0, -d / 2], PI / 2, () => {
      b.pignon([0, h, 0], d, hr, 0.6, mur);
      if (poutres) {
        bx(b, -0.12, 0.12, h, h + hr * 0.9, 0.3, 0.45, C.poutre);
        b.boite([-d * 0.22, h + hr * 0.3, 0.38], [d * 0.55, 0.2, 0.14], C.poutre, [0, 0, a * 0.95]);
        b.boite([d * 0.22, h + hr * 0.3, 0.38], [d * 0.55, 0.2, 0.14], C.poutre, [0, 0, -a * 0.95]);
      }
    });
  }
  // lucarne
  bx(b, -1.2, 1.2, h + 0.5, h + 3.1, -d * 0.1 - 1.4, -d * 0.1 - 0.2, mur);
  bx(b, -1.4, 1.4, h + 3.1, h + 3.4, -d * 0.1 - 1.6, -d * 0.1, tuile, 0.9);
  if (cheminee) {
    bx(b, w * 0.24, w * 0.24 + 1.6, h + 1.0, h + hr + 2.6, -d * 0.7, -d * 0.7 + 1.6, C.pierre);
    bx(b, w * 0.24 - 0.2, w * 0.24 + 1.8, h + hr + 2.6, h + hr + 2.95, -d * 0.7 - 0.2, -d * 0.7 + 1.8, C.pierreF);
    d2.cheminees.push(f(w * 0.24 + 0.8, h + hr + 3.0, -d * 0.7 + 0.8));
  }
}

/** Fenêtre à croisillons, volets, appui et jardinière fleurie. `lit` : vitrage jaune miel. */
function fenetre(b: Batisseur, L: Batisseur, x: number, y0: number, y1: number, hw: number, lit: boolean, volet: string, seed: number, vitre = true, fl = true) {
  bx(b, x - hw - 0.22, x + hw + 0.22, y1, y1 + 0.35, -0.1, 0.34, C.poutre);
  bx(b, x - hw - 0.22, x - hw, y0, y1, -0.1, 0.3, C.poutre);
  bx(b, x + hw, x + hw + 0.22, y0, y1, -0.1, 0.3, C.poutre);
  bx(b, x - hw - 0.3, x + hw + 0.3, y0 - 0.3, y0, -0.1, 0.62, C.pierreC);
  if (vitre) {
    bx(L, x - hw, x + hw, y0, y1, -0.22, -0.08, lit ? "#FFD27A" : "#2E3A66", lit ? 1.0 : 0.8);
    bx(b, x - 0.06, x + 0.06, y0, y1, -0.1, 0.12, C.poutre);
    bx(b, x - hw, x + hw, (y0 + y1) / 2 - 0.06, (y0 + y1) / 2 + 0.06, -0.1, 0.12, C.poutre);
  }
  for (const s of [-1, 1]) {
    const cx = x + s * (hw + 0.62);
    bx(b, cx - 0.42, cx + 0.42, y0 - 0.05, y1 + 0.2, -0.05, 0.16, volet);
    for (let l = 0; l < 6; l++) bx(b, cx - 0.36, cx + 0.36, y0 + 0.3 + l * 0.52, y0 + 0.37 + l * 0.52, 0.15, 0.2, volet, 0.7);
  }
  if (fl) {
    bx(b, x - hw - 0.1, x + hw + 0.1, y0 - 0.95, y0 - 0.3, 0.28, 0.82, C.bois);
    for (let k = 0; k < 6; k++) b.boule([x - 1.2 + k * 0.48, y0 - 0.22 + alea(k + seed) * 0.18, 0.55], [0.24, 0.24, 0.24], C.fleur[(k + seed) % 4], 0);
    bx(b, x - hw, x + hw, y0 - 0.32, y0 - 0.2, 0.3, 0.8, "#3E6A3A");
  }
}

/** Colombages d'un pan de façade : poteaux, sablières, croix de Saint-André dans quelques travées. */
function colombage(b: Batisseur, w: number, y0: number, y1: number, seed: number, z = 0.0, vide: Array<[number, number]> = []) {
  const libre = (x: number) => !vide.some(([a, c]) => x > a - 0.35 && x < c + 0.35);
  const n = Math.max(2, Math.round(w / 3.1));
  const pas = w / n;
  bx(b, -w / 2 - 0.12, w / 2 + 0.12, y0, y0 + 0.4, z - 0.05, z + 0.28, C.poutre);
  bx(b, -w / 2 - 0.12, w / 2 + 0.12, y1 - 0.4, y1, z - 0.05, z + 0.28, C.poutre);
  for (let k = 0; k <= n; k++) if (libre(-w / 2 + k * pas)) bx(b, -w / 2 + k * pas - 0.17, -w / 2 + k * pas + 0.17, y0, y1, z - 0.05, z + 0.26, C.poutre);
  for (let k = 0; k < n; k++) {
    if (alea(seed * 7 + k) > 0.55 && libre(-w / 2 + (k + 0.5) * pas)) {
      const cx = -w / 2 + (k + 0.5) * pas;
      const ang = Math.atan2(y1 - y0 - 0.8, pas);
      b.boite([cx, (y0 + y1) / 2, z + 0.12], [Math.hypot(pas, y1 - y0 - 0.8) * 0.98, 0.2, 0.14], C.poutre, [0, 0, ang * (k % 2 ? 1 : -1)]);
    }
  }
}

type OptMaison = { w: number; d: number; h: number; mur: string; tuile: string; volet: string; seed: number; etages: 1 | 2; poutres: boolean; cheminee: boolean; lum: number; creuse?: boolean; porteOuverte?: boolean };

/** Maison de village : volume plein (ou creux), colombages, fenêtres, porte, toit. Ajoute les vitrages éclairés à `d2.fenetres`. */
function maison(b: Batisseur, L: Batisseur, bi: Batisseur | null, Li: Batisseur | null, id: string, o: OptMaison, d2: DonneesVillage) {
  const { p, ry, L: f } = BAT[id];
  const { w, d, h } = o;
  dans2(bi && Li ? [b, L, bi, Li] : [b, L], p, ry, () => {
    const h1 = o.etages === 2 ? h * 0.52 : h;
    const nF = Math.max(2, Math.round(w / 5.0));
    const fx: number[] = [];
    for (let k = 0; k < nF; k++) fx.push(-w / 2 + ((k + 0.5) * w) / nF);
    // porte : dans la travée la plus proche du centre droit
    const px = o.creuse ? MN.porteX : fx[Math.floor(nF / 2)] * 0.5 + (nF % 2 ? 0 : w * 0.1);
    const hwF = 1.35;
    const hwP = o.creuse ? MN.porteHW : 1.45;
    if (o.creuse) {
      // coque creuse : façade percée, côtés, fond, plancher
      const trous: Trou[] = [[MN.fenX - MN.fenHW, MN.fenX + MN.fenHW, MN.fenY0, MN.fenY1], [MN.porteX - MN.porteHW, MN.porteX + MN.porteHW, 0.12, MN.porteH]];
      mur(b, -w / 2, w / 2, 0, h1, -0.6, 0, o.mur, trous);
      mur(b, -w / 2, -w / 2 + 0.6, 0, h, -d, -0.6, o.mur);
      mur(b, w / 2 - 0.6, w / 2, 0, h, -d, -0.6, o.mur);
      mur(b, -w / 2, w / 2, 0, h, -d, -d + 0.6, o.mur);
      if (o.etages === 2) bx(b, -w / 2, w / 2, h1, h, -0.6, 0, o.mur);
      bx(b, -w / 2, w / 2, h - 0.001, h + 0.4, -d, 0, "#6A4A34");
    } else {
      bx(b, -w / 2, w / 2, 0, h, -d, 0, o.mur);
    }
    // soubassement de pierre
    bx(b, -w / 2 - 0.2, w / 2 + 0.2, 0, 1.0, -d - 0.2, 0.2, C.pierre);
    bx(b, -w / 2 - 0.25, w / 2 + 0.25, 1.0, 1.15, -d - 0.25, 0.28, C.pierreC);
    // colombages (plan de façade), flanc visible
    if (o.poutres) {
      colombage(b, w, 1.15, o.etages === 2 ? h1 : h, o.seed, 0.0, o.creuse ? [[MN.fenX - MN.fenHW, MN.fenX + MN.fenHW], [MN.porteX - MN.porteHW, MN.porteX + MN.porteHW]] : []);
      if (o.etages === 2) colombage(b, w, h1, h, o.seed + 3);
      for (const s of [-1, 1]) b.dans([s * (w / 2 + 0.02), 0, 0], s * PI / 2, () => colombage(b, d, 1.15, h, o.seed + 9 * s, -0.0));
    }
    // fenêtres
    const y0a = 2.5;
    const y1a = 5.5;
    fx.forEach((x, k) => {
      if (o.creuse && Math.abs(x - MN.fenX) < 3.2) {
        fenetre(b, L, MN.fenX, MN.fenY0, MN.fenY1, MN.fenHW, true, o.volet, o.seed + k, false, true);
        return;
      }
      if (Math.abs(x - px) < hwP + hwF + 0.9) return;
      const lit = alea(o.seed * 5 + k * 3) < o.lum;
      fenetre(b, L, x, y0a, y1a, hwF, lit, o.volet, o.seed + k);
      if (lit) d2.fenetres.push(f(x, (y0a + y1a) / 2, 0.4));
      if (o.etages === 2) {
        const litH = alea(o.seed * 11 + k * 5) < o.lum;
        fenetre(b, L, x, h1 + 1.5, h1 + 4.0 > h - 0.4 ? h - 0.6 : h1 + 4.0, hwF * 0.9, litH, o.volet, o.seed + k + 4, true, false);
        if (litH) d2.fenetres.push(f(x, h1 + 2.8, 0.4));
      }
    });
    // porte
    bx(b, px - hwP - 0.3, px + hwP + 0.3, MN.porteH, MN.porteH + 0.4, -0.15, 0.4, C.poutre);
    bx(b, px - hwP - 0.3, px - hwP, 0, MN.porteH, -0.15, 0.34, C.poutre);
    bx(b, px + hwP, px + hwP + 0.3, 0, MN.porteH, -0.15, 0.34, C.poutre);
    if (!o.creuse || !o.porteOuverte) {
      bx(b, px - hwP, px + hwP, 0.1, MN.porteH, -0.45, -0.25, C.porte);
      for (let k = 1; k < 5; k++) bx(b, px - hwP + (k * 2 * hwP) / 5 - 0.04, px - hwP + (k * 2 * hwP) / 5 + 0.04, 0.2, MN.porteH - 0.1, -0.26, -0.2, "#3E2214");
      bx(b, px + hwP - 0.6, px + hwP - 0.35, 2.2, 2.45, -0.24, 0.0, "#E3B84A");
    }
    bx(b, px - 2.4, px + 2.4, 0, 0.3, 0, 1.5, C.pierreC);
    bx(b, px - 2.0, px + 2.0, 0, 0.16, 1.5, 2.4, C.pierre);
    // lanterne au-dessus de la porte
    bx(b, px + hwP + 0.7, px + hwP + 0.9, 3.8, 5.4, 0.2, 0.4, "#2A2A30");
    bx(L, px + hwP + 0.45, px + hwP + 1.15, 3.9, 4.6, 0.55, 1.15, "#FFD27A", 1.0);
    d2.lampes.push(f(px + hwP + 0.8, 4.3, 0.85));
    // toit
    toit(b, w, d, h, o.mur, o.tuile, o.poutres, o.cheminee, d2, f);
  });
}

// ------------------------------------------------------------------ Bâtiments particuliers
function tour(b: Batisseur, L: Batisseur, d2: DonneesVillage) {
  const { p, ry } = BAT.tour;
  b.dans(p, ry, () => {
    L.dans(p, ry, () => {
      const base = C.pierre;
      // pied (porte voûtée, contreforts)
      mur(b, -6.5, 6.5, 0, 12, -6.5, -5.5, base, [[-1.8, 1.8, 0, 5.2]]);
      bx(b, -6.5, 6.5, 0, 12, -13, -6.4, base);
      bx(b, -6.5, -5.5, 0, 12, -6.5, 0.8, C.pierreF);
      bx(b, 5.5, 6.5, 0, 12, -6.5, 0.8, C.pierreF);
      bx(b, -2.4, 2.4, 0, 0.3, -5.6, 1.6, C.pierreC);
      bx(b, -2.2, 2.2, 5.0, 5.4, -5.7, -5.2, C.pierreF);
      bx(L, -1.8, 1.8, 0.1, 5.2, -5.6, -5.5, "#FFC766", 0.55);
      for (let y = 3; y < 12; y += 3) bx(b, -6.7, 6.7, y, y + 0.18, -13.2, 0.9, C.pierreC);
      // fût
      bx(b, -5.5, 5.5, 12, 31, -12.2, -1.0, "#A89F90");
      for (const y of [14, 18]) {
        bx(b, -0.5, 0.5, y, y + 3, -1.0, -0.8, "#1A1E34");
        bx(b, -0.7, 0.7, y - 0.15, y, -1.05, -0.6, C.pierreF);
      }
      for (let y = 14; y < 31; y += 4) if (y + 0.22 < CLOCHER.cadranY - CLOCHER.cadranR - 0.9 || y > CLOCHER.cadranY + CLOCHER.cadranR + 0.8) bx(b, -5.8, 5.8, y, y + 0.22, -12.5, -0.7, C.pierreC);
      for (const s of [-1, 1]) bx(b, s * 5.4 - 0.4, s * 5.4 + 0.4, 12, 31, -12.4, -0.6, C.pierreF);
      // cadran : encadrement (le disque lui-même est une texture)
      const cy = CLOCHER.cadranY;
      const R = CLOCHER.cadranR;
      bx(b, -R - 0.7, R + 0.7, cy - R - 0.7, cy + R + 0.7, -1.1, -0.85, C.pierreF);
      bx(b, -R - 0.4, R + 0.4, cy - R - 0.4, cy + R + 0.4, -0.88, -0.78, "#C9A24A");
      // beffroi : quatre piliers et parapet, la cloche se voit entre
      const by = CLOCHER.belvedereY;
      bx(b, -6.0, 6.0, by - 0.9, by, -12.8, -0.4, C.pierreC);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) bx(b, sx * 5.2 - 0.75, sx * 5.2 + 0.75, by, by + 8.2, -6.6 + sz * 5.4 - 0.75, -6.6 + sz * 5.4 + 0.75, C.pierre);
      for (const sx of [-1, 1]) bx(b, sx * 5.0 - 0.5, sx * 5.0 + 0.5, by, by + 1.7, -12.0, -1.2, C.pierreC);
      bx(b, -4.8, 4.8, by, by + 1.7, -1.9, -1.2, C.pierreC);
      bx(b, -4.8, 4.8, by, by + 1.7, -12.0, -11.3, C.pierreC);
      bx(b, -6.2, 6.2, by + 8.2, by + 9.0, -12.9, -0.3, C.pierreF);
      // poutre de la cloche
      bx(b, -4.6, 4.6, by + 7.3, by + 7.9, -7.0, -6.2, C.poutre);
      bx(b, -0.3, 0.3, by + 7.3, by + 7.9, -12.0, -1.0, C.poutre);
      // flèche
      b.cone([0, by + 9.0, -6.6], 9.2, 13.5, "#B8402E", 4, PI / 4);
      for (let k = 1; k < 5; k++) b.cone([0, by + 9.0 + k * 0.1, -6.6], 9.2 - k * 1.7, 13.5 - k * 2.6, k % 2 ? "#C84E36" : "#A93A2C", 4, PI / 4);
      bx(b, -0.12, 0.12, by + 22, by + 26, -6.7, -6.5, "#2A2A30");
      b.boule([0, by + 26.4, -6.6], [0.5, 0.5, 0.5], "#C9A24A", 0);
      bx(L, -2.6, 2.6, by + 0.2, by + 7.4, -9.4, -3.8, "#FFC766", 0.38);
      d2.lampes.push(p);
    });
  });
}

function mairie(b: Batisseur, L: Batisseur, d2: DonneesVillage) {
  const { p, ry, L: f } = BAT.mairie;
  dans2([b, L], p, ry, () => {
    const w = 22;
    const d = 11;
    const h = 8.4;
    bx(b, -w / 2, w / 2, 0, h, -d, 0, "#E8DAB8");
    bx(b, -w / 2 - 0.3, w / 2 + 0.3, 0, 1.3, -d - 0.3, 0.3, C.pierre);
    bx(b, -w / 2 - 0.35, w / 2 + 0.35, 1.3, 1.5, -d - 0.35, 0.4, C.pierreC);
    bx(b, -w / 2 - 0.4, w / 2 + 0.4, h, h + 0.7, -d - 0.4, 0.8, C.pierreC);
    // chaînages d'angle
    for (const s of [-1, 1]) for (let y = 1.5; y < h; y += 1.4) bx(b, s * (w / 2) - 0.7 + (s > 0 ? 0.7 : 0), s * (w / 2) + 0.7 - (s < 0 ? 0.7 : 0), y, y + 0.7, -0.1, 0.18, C.pierreC);
    // fenêtres à arc plein cintre (façade)
    [-8.2, -4.7, 4.7, 8.2].forEach((x, k) => {
      fenetre(b, L, x, 2.7, 6.2, 1.15, k !== 1, "#33538E", 20 + k, true, false);
      if (k !== 1) d2.fenetres.push(f(x, 4.4, 0.4));
    });
    // portail central : colonnes, fronton, escalier
    bx(b, -2.4, 2.4, 0, 6.0, -0.2, 0.2, C.pierreC);
    bx(b, -1.7, 1.7, 0.1, 5.2, -0.45, -0.25, C.porte);
    bx(L, -1.5, 1.5, 4.2, 5.2, -0.3, -0.2, "#FFD27A", 0.8);
    for (const s of [-1, 1]) {
      b.cylindre([s * 2.7, 0, 1.6], 0.55, 6.6, "#EFE6CC", 10);
      bx(b, s * 2.7 - 0.8, s * 2.7 + 0.8, 6.6, 7.0, 1.0, 2.2, C.pierreC);
    }
    bx(b, -3.8, 3.8, 7.0, 7.5, 0.4, 2.4, C.pierreC);
    b.pignon([0, 7.5, 1.4], 8.2, 2.2, 1.8, "#E2D3AE");
    bx(b, -2.0, 2.0, 0, 0.4, 0.4, 5.0, C.pierreC);
    bx(b, -2.4, 2.4, 0, 0.2, 5.0, 6.0, C.pierre);
    // balcon et lanternes de part et d'autre
    for (const s of [-1, 1]) {
      bx(b, s * 5.8 - 0.1, s * 5.8 + 0.1, 3.5, 5.0, 0.2, 0.4, "#2A2A30");
      bx(L, s * 5.8 - 0.35, s * 5.8 + 0.35, 3.9, 4.6, 0.55, 1.1, "#FFD27A", 1.0);
      d2.lampes.push(f(s * 5.8, 4.3, 0.8));
    }
    // toit à quatre pans doux
    const hr = 3.6;
    for (const s of [-1, 1]) {
      const a = Math.atan2(hr, d / 2);
      const demi = d / 2 + 0.9;
      const Ls = demi / Math.cos(a) + 0.2;
      const cz = -d / 2 + (s * demi) / 2;
      const cy = h + 0.7 + hr - (demi / 2) * Math.tan(a) + 0.18;
      b.boite([0, cy, cz], [w + 1.2, 0.34, Ls], "#6E6A78", [s * a, 0, 0]);
      for (let r = 1; r <= 7; r++) {
        const u = r / 8;
        b.boite([0, h + 0.7 + hr - demi * u * Math.tan(a) + 0.2, -d / 2 + s * demi * u], [w + 1.25, 0.1, 0.28], r % 2 ? "#8A8696" : "#6E6A78", [s * a, 0, 0]);
      }
    }
    bx(b, -w / 2 + 0.2, -w / 2 + 0.2 + 0.4, h + 0.7, h + 0.7 + hr, -d / 2 - 0.2, -d / 2 + 0.2, "#6E6A78");
    // mât du drapeau
    bx(b, -0.14, 0.14, h + 4.2, h + 15.5, -d / 2 - 0.14, -d / 2 + 0.14, "#D9D3C0");
    b.boule([0, h + 15.7, -d / 2], [0.32, 0.32, 0.32], "#C9A24A", 0);
    // cheminées
    for (const s of [-1, 1]) bx(b, s * 8.4 - 0.7, s * 8.4 + 0.7, h + 2.0, h + 6.2, -d * 0.7 - 0.7, -d * 0.7 + 0.7, C.pierre);
  });
}

function boulangerie(b: Batisseur, L: Batisseur, d2: DonneesVillage) {
  const { p, ry, L: f } = BAT.boul;
  dans2([b, L], p, ry, () => {
    const w = 16;
    const d = 11;
    const h = 7.4;
    bx(b, -w / 2, w / 2, 0, h, -d, 0, "#F0DDB4");
    bx(b, -w / 2 - 0.2, w / 2 + 0.2, 0, 1.0, -d - 0.2, 0.2, C.pierre);
    colombage(b, w, 1.0, h, 5);
    // grande vitrine éclairée à gauche, porte à droite
    bx(b, -7.4, -0.8, 1.0, 5.2, -0.6, 0.35, C.poutre);
    bx(L, -6.9, -1.3, 1.5, 4.8, -0.7, -0.2, "#FFC766", 1.0);
    for (const x of [-4.1]) bx(b, x - 0.07, x + 0.07, 1.5, 4.8, -0.25, 0.15, C.poutre);
    bx(b, -6.9, -1.3, 2.9, 3.0, -0.25, 0.15, C.poutre);
    // pains en vitrine
    for (let k = 0; k < 6; k++) b.boule([-6.2 + k * 0.9, 3.25 + (k % 2) * 0.1, -0.35], [0.42, 0.22, 0.28], "#C98A3E", 0);
    bx(b, -6.8, -1.4, 3.05, 3.15, -0.4, 0.0, C.boisC);
    d2.fenetres.push(f(-4.1, 3.2, 0.5));
    // porte
    bx(b, 2.2, 5.4, 0, 4.7, -0.15, 0.4, C.poutre);
    bx(b, 2.55, 5.05, 0.1, 4.5, -0.4, -0.2, C.porte);
    bx(L, 3.0, 4.6, 2.6, 4.2, -0.22, -0.15, "#FFD27A", 0.9);
    bx(b, 1.9, 5.7, 0, 0.3, 0, 1.4, C.pierreC);
    // fenêtre haute éclairée
    fenetre(b, L, -4.1, h - 1.9, h - 0.4 > 7.2 ? 7.0 : h - 0.7, 1.2, true, "#7A3B3B", 3, true, false);
    fenetre(b, L, 4.4, 2.6, 5.4, 1.2, true, "#7A3B3B", 4, true, true);
    d2.fenetres.push(f(4.4, 4.0, 0.4));
    // auvent rayé rouge et crème
    for (let k = 0; k < 8; k++) {
      const x0 = -7.6 + k * 1.1;
      const a = 0.38;
      b.boite([x0 + 0.55, 5.9, 1.2], [1.1, 0.14, 3.1], k % 2 ? "#F3E6C8" : "#B8372E", [a, 0, 0]);
    }
    bx(b, -7.8, -7.6, 0, 5.5, 2.6, 2.8, "#2A2A30");
    bx(b, 0.2, 0.4, 0, 5.5, 2.6, 2.8, "#2A2A30");
    // enseigne en potence (la planche « PAIN » est une texture posée dans le décor)
    bx(b, 5.9, 8.0, 5.8, 5.95, 0.3, 0.5, "#2A2A30");
    bx(b, 7.9, 8.1, 4.4, 6.0, 0.3, 0.5, "#2A2A30");
    // toit + cheminée à fumée
    toit(b, w, d, h, "#F0DDB4", C.toit[0], true, true, d2, f);
    // extérieur : étal (table à tréteaux, pains, paniers), tonneau, banc
    bx(b, -6.6, -1.2, 0.0, 1.7, 3.4, 4.1, C.bois);
    bx(b, -6.9, -0.9, 1.7, 1.95, 3.2, 4.3, C.boisC);
    for (let k = 0; k < 7; k++) b.boule([-6.2 + k * 0.75, 2.25, 3.75], [0.36, 0.2, 0.26], k % 2 ? "#C98A3E" : "#B5732F", 0);
    for (const s of [-1, 1]) {
      bx(b, s * 5.0 - 0.6 + 4.5, s * 5.0 + 0.6 + 4.5, 0, 1.2, 4.2, 5.4, C.bois);
      b.cylindre([s * 3.2 + 4.0, 0, 5.8], 0.9, 1.7, "#6E4A2A", 10);
    }
  });
}

function cottage(b: Batisseur, L: Batisseur, d2: DonneesVillage) {
  maison(b, L, null, null, "odile", { w: 11, d: 9, h: 6.2, mur: C.mur[2], tuile: C.toit[2], volet: C.volet[3], seed: 41, etages: 1, poutres: true, cheminee: true, lum: 1.0 }, d2);
  const { L: f, p, ry } = BAT.odile;
  b.dans(p, ry, () => {
    // petit banc de pierre avec dossier devant le cottage
    bx(b, -4.4, -1.2, 0, 1.3, 3.4, 4.2, C.pierre);
    bx(b, -4.6, -1.0, 1.3, 1.5, 3.3, 4.3, C.pierreC);
    bx(b, -4.4, -1.2, 1.5, 2.8, 3.3, 3.5, C.bois);
  });
  void f;
}

// ------------------------------------------------------------------ Éléments d'extérieur
function lanterne(b: Batisseur, L: Batisseur, p: V3, d2: DonneesVillage, ry = 0) {
  b.dans(p, ry, () => {
    L.dans(p, ry, () => {
      b.cylindre([0, 0, 0], 0.4, 0.5, "#2A2A30", 8, 0.28);
      b.cylindre([0, 0.5, 0], 0.17, 6.2, "#2A2A30", 8);
      bx(b, -0.5, 0.5, 6.3, 6.45, -0.5, 0.5, "#2A2A30");
      bx(L, -0.36, 0.36, 5.6, 6.3, -0.36, 0.36, "#FFD27A", 1.0);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) bx(b, sx * 0.42 - 0.04, sx * 0.42 + 0.04, 5.55, 6.35, sz * 0.42 - 0.04, sz * 0.42 + 0.04, "#2A2A30");
      b.cone([0, 6.4, 0], 0.7, 0.7, "#2A2A30", 4, PI / 4);
    });
  });
  d2.lampes.push([p[0], 6.0, p[2]]);
}
function arbre(b: Batisseur, p: V3, h: number, seed: number, d2: DonneesVillage, grand = false) {
  b.cylindre([p[0], 0, p[2]], grand ? 0.7 : 0.45, h, "#5A4030", 6, grand ? 0.5 : 0.35);
  const n = grand ? 11 : 7;
  for (let k = 0; k < n; k++) {
    const a = k * 1.05 + alea(seed + k) * 2;
    const r = (grand ? 3.2 : 1.8) + alea(seed + k * 3) * 0.8;
    b.boule([p[0] + Math.sin(a) * r, h + 0.8 + alea(seed + k * 5) * (grand ? 3.2 : 2.0), p[2] + Math.cos(a) * r], grand ? [3.4, 2.7, 3.4] : [2.3, 1.8, 2.3], C.feuille[(k + seed) % 4], 0, a);
  }
  b.boule([p[0], h + (grand ? 4.6 : 3.0), p[2]], grand ? [4.2, 3.0, 4.2] : [2.6, 1.9, 2.6], C.feuille[seed % 4], 0);
  d2.arbres.push([p[0], h + 2, p[2]]);
}
function sapin(b: Batisseur, p: V3, h: number, seed: number) {
  b.cylindre([p[0], 0, p[2]], 0.3, 1.4, "#4A3626", 5);
  for (let k = 0; k < 3; k++) b.cone([p[0], 1.2 + k * h * 0.26, p[2]], h * (0.32 - k * 0.07), h * 0.45, ["#2E5A3E", "#34643F", "#2A5238"][(seed + k) % 3], 6);
}
function haie(b: Batisseur, a: V3, c: V3, seed: number) {
  const n = Math.max(2, Math.round(Math.hypot(c[0] - a[0], c[2] - a[2]) / 1.5));
  for (let k = 0; k <= n; k++) {
    const u = k / n;
    b.boule([a[0] + (c[0] - a[0]) * u, 0.7, a[2] + (c[2] - a[2]) * u], [1.1, 0.8 + alea(seed + k) * 0.25, 1.1], C.feuille[(seed + k) % 4], 0);
  }
}
function cloture(b: Batisseur, a: V3, c: V3) {
  const n = Math.max(2, Math.round(Math.hypot(c[0] - a[0], c[2] - a[2]) / 2.4));
  for (let k = 0; k <= n; k++) {
    const u = k / n;
    bx(b, a[0] + (c[0] - a[0]) * u - 0.1, a[0] + (c[0] - a[0]) * u + 0.1, 0, 1.5, a[2] + (c[2] - a[2]) * u - 0.1, a[2] + (c[2] - a[2]) * u + 0.1, C.bois);
  }
  const ang = Math.atan2(c[0] - a[0], c[2] - a[2]);
  const L = Math.hypot(c[0] - a[0], c[2] - a[2]);
  for (const y of [0.6, 1.2]) b.boite([(a[0] + c[0]) / 2, y, (a[2] + c[2]) / 2], [0.08, 0.14, L], C.boisC, [0, ang, 0]);
}

function fontaine(b: Batisseur, L: Batisseur) {
  const { r, y } = FONTAINE;
  b.anneau([0, 0, 0], r - 0.15, r + 0.85, y, C.pierreC, C.pierre, 0, 40);
  b.anneau([0, 0, 0], r + 0.85, r + 1.45, 0.45, C.pierre, C.pierreF, 0, 40);
  // eau du bassin (disque plat sous le rebord)
  b.disque([0, y - 0.28, 0], r - 0.1, C.eau, 40);
  L.disque([0, y - 0.24, 0], r - 0.7, "#6FA4E0", 32);
  b.cylindre([0, 0.9, 0], 0.75, 1.7, C.pierreC, 10, 0.55);
  b.cylindre([0, 2.55, 0], 2.0, 0.5, C.pierre, 12, 1.6);
  b.disque([0, 3.08, 0], 1.7, C.eau, 24);
  b.cylindre([0, 3.05, 0], 0.4, 2.2, C.pierreC, 8, 0.28);
  b.cylindre([0, 5.2, 0], 0.9, 0.4, C.pierre, 10, 0.5);
  b.boule([0, 5.9, 0], [0.55, 0.7, 0.55], C.pierreC, 0);
  // têtes sculptées à fleur du bassin
  for (let k = 0; k < 4; k++) {
    const a = (k * PI) / 2 + PI / 4;
    bx(b, Math.sin(a) * (r + 0.35) - 0.35, Math.sin(a) * (r + 0.35) + 0.35, y, y + 0.55, Math.cos(a) * (r + 0.35) - 0.35, Math.cos(a) * (r + 0.35) + 0.35, C.pierreC);
  }
}

// ------------------------------------------------------------------ Le village
export type ZonesVillage = { ext: THREE.BufferGeometry; extL: THREE.BufferGeometry; intN: THREE.BufferGeometry; intNL: THREE.BufferGeometry; donnees: DonneesVillage };

export function construireVillage(): ZonesVillage {
  const b = new Batisseur(false);
  const L = new Batisseur(false);
  const bN = new Batisseur(true);
  const LN = new Batisseur(true);
  const d: DonneesVillage = { lampes: [], fenetres: [], cheminees: [], arbres: [], lumieres: {} };

  // ---------------- sol : herbe, place pavée, trottoir, routes
  bx(b, -900, 900, -0.8, -0.02, -900, 900, C.herbe);
  // champs et prés (bandes de couleur)
  const champ = (x0: number, x1: number, z0: number, z1: number, k: number) => {
    bx(b, x0, x1, -0.02, 0.05, z0, z1, C.champs[k % 4]);
    const horiz = k % 2 === 0;
    for (let t = 0; t < (horiz ? (z1 - z0) : (x1 - x0)); t += 2.6) {
      if (horiz) bx(b, x0, x1, 0.05, 0.1, z0 + t, z0 + t + 0.5, k % 3 === 0 ? "#5C7A3A" : "#7A6A34");
      else bx(b, x0 + t, x0 + t + 0.5, 0.05, 0.1, z0, z1, k % 3 === 0 ? "#5C7A3A" : "#7A6A34");
    }
  };
  champ(50, 130, 40, 100, 0);
  champ(-130, -52, 38, 96, 1);
  champ(70, 150, -90, -30, 2);
  champ(-170, -70, -20, 28, 3);
  champ(20, 70, 100, 170, 4);
  champ(-110, -30, 110, 170, 5);
  champ(-190, -100, -110, -60, 0);
  // route du sud
  bx(b, -7, 7, 0, 0.06, 28, 420, "#6B6258");
  for (const s of [-1, 1]) bx(b, s * 7 - 0.3 + (s > 0 ? 0.3 : -0.3) * 0, s * 7 + (s > 0 ? 0.6 : -0.6), 0, 0.2, 28, 420, C.pierre);
  // route du pont (nord-ouest)
  bx(b, -17, -9, 0, 0.06, -80, -30, "#6B6258");
  // place : couronnes de pavés
  const nuances = ["#767184", "#6A667A", "#82788A", "#605C70"];
  for (let r0 = 4.2; r0 < 31; r0 += 1.3) {
    const nb = Math.round((2 * PI * (r0 + 0.65)) / 1.35);
    for (let k = 0; k < nb; k++) {
      const a0 = (k / nb) * 2 * PI;
      const a1 = ((k + 1) / nb) * 2 * PI;
      const jit = 0.02 + alea(r0 * 13 + k) * 0.03;
      const pt = (r: number, a: number): V3 => [r * Math.sin(a), jit, r * Math.cos(a)];
      b.quad(pt(r0, a0), pt(r0 + 1.25, a0), pt(r0 + 1.25, a1), pt(r0, a1), nuances[(Math.floor(r0 * 7) + k * 3 + Math.floor(alea(k + r0) * 4)) % 4], 0.92 + alea(r0 * 5 + k * 7) * 0.12);
    }
  }
  // dallage du pied de la fontaine : motif de soleil
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * 2 * PI;
    b.boite([Math.sin(a) * 6.2, 0.05, Math.cos(a) * 6.2], [0.7, 0.05, 2.2], "#9A9086", [0, a, 0]);
  }
  // trottoir de pierre autour de la place
  b.anneau([0, 0, 0], 31.2, 35.5, 0.22, "#8E877B", "#6E685E", 0, 64);
  bx(b, -7.2, 7.2, 0.0, 0.23, 31.0, 35.8, "#6B6258");

  // ---------------- fontaine, lanternes, arbres
  fontaine(b, L);
  const lan: Array<[number, number]> = [[18, 29.5], [48, 29.5], [62, 29.5], [104, 29], [132, 29.5], [155, 29.5], [205, 29.5], [228, 29.5], [255, 29], [280, 29.5], [304, 29.5], [328, 29.5], [8, 29.5], [358, 29.5]];
  lan.forEach(([a, r]) => lanterne(b, L, polaire(a, r), d));
  [[40, 25], [296, 25]].forEach(([a, r], k) => arbre(b, polaire(a, r), 4.8 + alea(k) * 1.5, k * 7 + 3, d, true));

  // ---------------- bâtiments
  tour(b, L, d);
  mairie(b, L, d);
  boulangerie(b, L, d);
  cottage(b, L, d);
  for (const c of CADRES) {
    if (c.special) {
      if (c.special === "narrateur")
        maison(b, L, bN, LN, "mn", { w: c.w, d: c.d, h: c.h, mur: "#F3E2B8", tuile: C.toit[1], volet: C.volet[0], seed: 77, etages: 1, poutres: true, cheminee: true, lum: 0.0, creuse: true, porteOuverte: true }, d);
      continue;
    }
    maison(b, L, null, null, c.id, { w: c.w, d: c.d, h: c.h, mur: C.mur[c.mur ?? 0], tuile: C.toit[c.toit ?? 0], volet: C.volet[c.volet ?? 0], seed: 5 + CADRES.indexOf(c) * 3, etages: c.etages ?? 1, poutres: true, cheminee: CADRES.indexOf(c) % 2 === 0, lum: c.lum ?? 0.5 }, d);
  }
  // deuxième couronne : maisons plus loin, visibles par-dessus les toits et dans les trouées
  const ext2: Array<[number, number, number, number]> = [[8, 56, 13, 0], [40, 62, 14, 1], [68, 64, 12, 2], [96, 58, 13, 3], [124, 62, 12, 4], [146, 56, 13, 0], [170, 70, 12, 1], [190, 66, 13, 2], [214, 58, 12, 3], [244, 60, 13, 4], [268, 64, 12, 0], [292, 66, 13, 1], [316, 58, 12, 2], [338, 70, 12, 3]];
  ext2.forEach(([a, r, w, k], i) => {
    const p = polaire(a, r);
    const ry = capCentre(p) + (alea(i) - 0.5) * 0.3;
    const f = loc(p, ry);
    BAT[`e${i}`] = { p, ry, L: f, w, d: 9, h: 6.4 };
    maison(b, L, null, null, `e${i}`, { w, d: 9, h: 6.4 + (i % 3) * 0.6, mur: C.mur[k % 5], tuile: C.toit[(i + 1) % 4], volet: C.volet[k % 4], seed: 90 + i * 2, etages: i % 3 === 0 ? 2 : 1, poutres: i % 2 === 0, cheminee: i % 3 !== 1, lum: 0.55 }, d);
  });

  // ---------------- rivière, pont, chemin
  bx(b, -900, 900, -1.6, -0.1, -90, -70, "#27528A");
  bx(b, -900, 900, -0.05, 0.5, -92, -90, "#6C645A");
  bx(b, -900, 900, -0.05, 0.5, -70, -68, "#6C645A");
  L.disque([-60, -0.12, -80], 1, "#3B6FB0", 4);
  // pont de pierre (route nord, x = -13)
  bx(b, -17.5, -8.5, 2.6, 3.2, -93, -66, C.pierreC);
  for (const s of [-1, 1]) {
    bx(b, s > 0 ? -9.6 : -17.6, s > 0 ? -8.4 : -16.4, 3.2, 4.5, -93, -66, C.pierre);
    bx(b, s > 0 ? -9.8 : -17.8, s > 0 ? -8.2 : -16.2, 4.5, 4.8, -93.4, -65.6, C.pierreC);
  }
  for (const z of [-91, -67]) b.boule([-13, 1.4, z], [4.6, 3.2, 1.4], C.pierre, 0);
  for (const z of [-86, -73]) bx(b, -13 - 2.4, -13 + 2.4, 0, 2.6, z - 0.8, z + 0.8, C.pierreF);
  bx(b, -9, -17, 2.6, 2.7, -93, -66, C.pierre);
  bx(b, -17, -9, 0, 0.06, -120, -93, "#6B6258");
  bx(b, -17, -9, 0, 0.06, -68, -66, "#6B6258");
  // arches : deux voûtes de pierre sous le tablier
  for (const z of [-86, -73]) {
    for (let k = 0; k < 7; k++) {
      const a0 = (k / 6) * PI;
      b.boite([-13 + Math.cos(a0) * 3.1, 0.4 + Math.sin(a0) * 2.2, z], [0.9, 0.7, 1.7], C.pierreF, [0, 0, a0 - PI / 2]);
    }
  }

  // ---------------- haies, clôtures, sapins, collines
  haie(b, [48, 0, 36], [130, 0, 36], 3);
  haie(b, [-130, 0, 34], [-52, 0, 34], 7);
  haie(b, [50, 0, 102], [130, 0, 102], 5);
  haie(b, [8, 0, 40], [8, 0, 160], 9);
  haie(b, [-8, 0, 40], [-8, 0, 160], 11);
  cloture(b, [58, 0, 38], [58, 0, 100]);
  cloture(b, [-60, 0, 36], [-60, 0, 96]);
  cloture(b, [74, 0, -32], [150, 0, -32]);
  for (let k = 0; k < 40; k++) {
    const a = alea(k * 3) * 360;
    const r = 80 + alea(k * 5 + 1) * 170;
    const p = polaire(a, r);
    if (Math.abs(p[0]) < 18 && p[2] > 20) continue;
    if (p[2] < -62 && p[2] > -98) continue;
    if (k % 3 === 0) arbre(b, p, 4 + alea(k) * 2, k * 11, d, false);
    else sapin(b, p, 8 + alea(k + 4) * 5, k);
  }
  const collines = ["#3E6A46", "#46704A", "#35603F", "#4C7A50", "#3A5C58"];
  for (let k = 0; k < 24; k++) {
    const a = (k / 24) * 2 * PI + 0.3;
    const r = 250 + alea(k + 3) * 110;
    b.boule([Math.sin(a) * r, 0, Math.cos(a) * r], [80 + alea(k) * 70, 26 + alea(k + 1) * 34, 70 + alea(k + 2) * 60], collines[k % 5], 0, a);
  }
  // maisons lointaines avec une fenêtre allumée sur les collines
  for (let k = 0; k < 22; k++) {
    const a = alea(k * 7 + 2) * 360;
    const r = 130 + alea(k * 3 + 5) * 90;
    const p = polaire(a, r);
    if (p[2] < -62 && p[2] > -98) continue;
    const ry = alea(k) * 6.28;
    b.dans(p, ry, () => {
      L.dans(p, ry, () => {
        bx(b, -3, 3, 0, 4, -3, 3, C.mur[k % 5]);
        b.boite([0, 5.2, 0], [7.2, 0.5, 6.6], C.toit[k % 4], [0, 0, 0]);
        b.pignon([0, 4, 0], 6.4, 2.4, 6.6, C.mur[k % 5]);
        bx(L, -1, 1, 1.2, 2.6, 3.0, 3.1, k % 3 === 0 ? "#FFD27A" : "#2E3A66", k % 3 === 0 ? 1 : 0.7);
      });
    });
    if (k % 3 === 0) d.fenetres.push([p[0], 2, p[2]]);
  }

  // ---------------- intérieur creux de la maison du narrateur (cuisine du rez-de-chaussée)
  const { p: pMN, ry: ryMN } = BAT.mn;
  bN.dans(pMN, ryMN, () => {
    LN.dans(pMN, ryMN, () => {
      const w = 14;
      const x0 = -w / 2 + 0.6;
      const x1 = w / 2 - 0.6;
      const z1 = MN.interieurZ0 - 0.0;
      const zb = MN.interieurZ1;
      bx(bN, x0, x1, 0, 0.12, zb, z1, "#8A5A3A");
      for (let k = 0; k < 11; k++) bx(bN, x0 + k * 1.1, x0 + k * 1.1 + 0.05, 0.12, 0.14, zb, z1, "#5A3A24");
      bx(bN, x0, x1, 7.1, 7.3, zb, z1, "#6A4A34");
      for (let k = -2; k <= 2; k++) bx(bN, k * 2.8 - 0.22, k * 2.8 + 0.22, 6.6, 7.1, zb, z1, "#4E3326");
      // doublage des murs : crépi miel + lambris vert
      mur(bN, x0, x1, 0.12, 7.1, z1 - 0.12, z1, "#E8B863", [[MN.fenX - MN.fenHW, MN.fenX + MN.fenHW, MN.fenY0, MN.fenY1], [MN.porteX - MN.porteHW, MN.porteX + MN.porteHW, 0.12, MN.porteH]]);
      bx(bN, x0, x1, 0.12, 7.1, zb, zb + 0.12, "#E8B863");
      bx(bN, x0, x0 + 0.12, 0.12, 7.1, zb, z1, "#DDA955");
      bx(bN, x1 - 0.12, x1, 0.12, 7.1, zb, z1, "#DDA955");
      bx(bN, x0, x1, 0.12, 2.3, zb + 0.12, zb + 0.3, "#4F7A5E");
      bx(bN, x0 + 0.12, x0 + 0.3, 0.12, 2.3, zb, z1, "#4F7A5E");
      // cuisine : plan de travail sous la fenêtre, étagère, marmites, lampe
      bx(bN, MN.fenX - 3.2, MN.fenX + 3.2, 0.12, 2.4, z1 - 3.0, z1 - 0.15, "#B98A55");
      bx(bN, MN.fenX - 3.3, MN.fenX + 3.3, 2.4, 2.55, z1 - 3.1, z1 - 0.1, "#E9DFC8");
      bx(bN, MN.fenX - 0.9, MN.fenX + 0.9, 2.55, 2.75, z1 - 2.0, z1 - 0.9, "#6F8FA8");
      bx(bN, MN.fenX + 1.8, MN.fenX + 2.4, 2.55, 3.0, z1 - 2.6, z1 - 1.9, "#C0452E");
      bx(bN, x0 + 0.4, x0 + 1.8, 3.2, 3.4, zb + 0.3, zb + 2.6, "#B98A55");
      bx(bN, x1 - 3.0, x1 - 0.7, 0.12, 4.2, zb + 0.3, zb + 1.6, "#6A4A34");
      bx(bN, -1.4, 1.4, 0.12, 2.35, -6.8, -4.6, "#B98A55");
      bx(bN, -1.6, 1.6, 2.35, 2.5, -7.0, -4.4, "#D9C79B");
      bx(LN, -0.25, 0.25, 2.5, 2.9, -5.9, -5.5, "#FFD27A", 1.0);
      bx(bN, -0.05, 0.05, 5.8, 7.1, -5.75, -5.65, "#2A2A30");
      bx(LN, -0.7, 0.7, 5.3, 5.8, -6.4, -5.0, "#FFD27A", 1.0);
      bx(LN, MN.fenX - MN.fenHW + 0.2, MN.fenX + MN.fenHW - 0.2, 6.0, 6.2, z1 - 0.5, z1 - 0.2, "#FFD27A", 0.6);
      d.lumieres.mn = [BAT.mn.L(MN.fenX + 0.6, 4.4, -2.4), BAT.mn.L(0, 5.5, -5.7), BAT.mn.L(MN.porteX, 3.0, -3.0)];
      // rideaux de la fenêtre (ouverts)
      for (const s of [-1, 1]) bx(bN, MN.fenX + s * (MN.fenHW + 0.35) - 0.3, MN.fenX + s * (MN.fenHW + 0.35) + 0.3, 2.2, 6.5, z1 - 0.3, z1 - 0.15, "#B8402E");
    });
  });

  return { ext: b.construire(), extL: L.construire(), intN: bN.construire(), intNL: LN.construire(), donnees: d };
}

// ================================================================== DIORAMAS
export type ZonesDiorama = { sol: THREE.BufferGeometry; lum: THREE.BufferGeometry; lumieres: V3[] };

/** Pièce fermée : plancher, plafond, quatre murs (x ∈ [-W, W], z ∈ [-D, D]). Trous : liste par mur. */
function piece(b: Batisseur, L: Batisseur, W: number, D: number, H: number, c: { sol: string; mur: string; plafond: string; lambris?: string; plinthe?: string }, trous: { fond?: Trou[]; gauche?: Trou[]; droite?: Trou[] } = {}) {
  bx(b, -W, W, -0.4, 0, -D, D, c.sol);
  for (let k = 0; k < 2 * W; k += 1.6) bx(b, -W + k, -W + k + 0.06, 0, 0.02, -D, D, shade(c.sol, 0.78));
  bx(b, -W, W, H, H + 0.3, -D, D, c.plafond);
  mur(b, -W, W, 0, H, -D - 0.5, -D, c.mur, trous.fond ?? []);
  bx(b, -W, W, 0, H, D, D + 0.5, c.mur);
  const mg = (x0: number, x1: number, tr: Trou[] | undefined) => {
    // murs latéraux : trous exprimés en z (on réutilise `mur` avec x remplacé par z)
    if (!tr?.length) return bx(b, x0, x1, 0, H, -D, D, c.mur);
    const T = [...tr].sort((u, v) => u[0] - v[0]);
    let cz = -D;
    for (const t of T) {
      if (t[0] > cz) bx(b, x0, x1, 0, H, cz, t[0], c.mur);
      if (t[2] > 0) bx(b, x0, x1, 0, t[2], t[0], t[1], c.mur);
      if (t[3] < H) bx(b, x0, x1, t[3], H, t[0], t[1], c.mur);
      cz = t[1];
    }
    if (cz < D) bx(b, x0, x1, 0, H, cz, D, c.mur);
  };
  mg(-W - 0.5, -W, trous.gauche);
  mg(W, W + 0.5, trous.droite);
  if (c.lambris) {
    bx(b, -W, W, 0, 2.6, -D, -D + 0.25, c.lambris);
    bx(b, -W, W, 0, 2.6, D - 0.25, D, c.lambris);
    bx(b, -W, -W + 0.25, 0, 2.6, -D, D, c.lambris);
    bx(b, W - 0.25, W, 0, 2.6, -D, D, c.lambris);
    for (const [x0, x1, z0, z1] of [[-W, W, -D + 0.25, -D + 0.32], [-W, W, D - 0.32, D - 0.25], [-W + 0.25, -W + 0.32, -D, D], [W - 0.32, W - 0.25, -D, D]]) bx(b, x0, x1, 2.55, 2.7, z0, z1, c.plinthe ?? "#EEE2C4");
  }
  // poutres du plafond
  for (let k = -W + 3; k < W; k += 5.5) bx(b, k - 0.3, k + 0.3, H - 0.5, H, -D, D, "#4E3326");
  void L;
}
function shade(hex: string, k: number): string {
  const c = new THREE.Color(hex);
  c.multiplyScalar(k);
  return `#${c.getHexString()}`;
}
const chaise = (b: Batisseur, x: number, z: number, ry: number, col: string) =>
  b.dans([x, 0, z], ry, () => {
    bx(b, -0.65, 0.65, 1.2, 1.38, -0.65, 0.65, col);
    bx(b, -0.65, 0.65, 1.38, 3.1, -0.72, -0.55, col, 1.05);
    for (const [a, c] of [[-0.55, -0.55], [0.55, -0.55], [-0.55, 0.55], [0.55, 0.55]]) bx(b, a - 0.07, a + 0.07, 0, 1.2, c - 0.07, c + 0.07, "#6A4630");
  });

/** Cuisine (soir) : dos de la mère à l'évier, table du dîner, veste du père à la patère, portrait au ruban noir. */
export function construireCuisine(): ZonesDiorama {
  const b = new Batisseur(true);
  const L = new Batisseur(true);
  const lum: V3[] = [];
  b.dans(O_CUI, 0, () => {
    L.dans(O_CUI, 0, () => {
      piece(b, L, 13, 10, 9, { sol: "#8C5C3C", mur: "#E2B86A", plafond: "#6A4A34", lambris: "#4F7A5E" }, { fond: [[-9.5, -4.5, 3.4, 7.6]], droite: [[3.2, 7.2, 0, 5.4]] });
      // fenêtre de l'évier : vue de nuit (plan sombre, quelques points lumineux)
      bx(b, -9.8, -4.2, 3.2, 3.4, -10.5, -9.5, "#F0E6CC");
      bx(b, -9.8, -9.5, 3.4, 7.8, -10.5, -9.5, "#F0E6CC");
      bx(b, -4.5, -4.2, 3.4, 7.8, -10.5, -9.5, "#F0E6CC");
      bx(b, -9.8, -4.2, 7.6, 7.9, -10.5, -9.5, "#F0E6CC");
      bx(b, -9.5, -4.5, 3.4, 7.6, -10.6, -10.55, "#0E1236");
      for (let k = 0; k < 14; k++) bx(L, -9.2 + alea(k) * 4.4, -9.1 + alea(k) * 4.4, 3.8 + alea(k + 3) * 3.5, 3.9 + alea(k + 3) * 3.5, -10.52, -10.5, "#FFF3C0", 1.0);
      bx(b, -7.2, -7.1, 3.4, 7.6, -10.5, -9.8, "#F0E6CC");
      bx(b, -9.5, -4.5, 5.4, 5.5, -10.5, -9.8, "#F0E6CC");
      for (const s of [-1, 1]) bx(b, s > 0 ? -4.6 : -10.5, s > 0 ? -3.4 : -9.4, 3.0, 7.9, -9.9, -9.6, "#B8402E");
      // évier et plan de travail
      bx(b, -11, -3, 0, 3.0, -9.9, -8.0, "#B98A55");
      bx(b, -11.1, -2.9, 3.0, 3.2, -10.0, -7.9, "#E9DFC8");
      bx(b, -8.2, -6.2, 3.2, 3.4, -9.6, -8.6, "#6F8FA8");
      bx(b, -7.4, -7.0, 3.2, 4.6, -9.8, -9.5, "#9AA2AA");
      bx(b, -7.4, -6.2, 4.4, 4.6, -9.8, -9.2, "#9AA2AA");
      // poêle, tuyau, casseroles pendues
      bx(b, 1, 5, 0, 4.2, -9.9, -7.6, "#2A2A2E");
      bx(b, 1.2, 4.8, 4.2, 4.4, -9.8, -7.7, "#3A3A40");
      bx(b, 2.4, 3.2, 4.4, 9, -9.9, -9.2, "#2A2A2E");
      bx(b, 1.6, 2.6, 4.4, 5.2, -9.4, -8.4, "#A8412E");
      bx(L, 1.5, 4.5, 1.0, 1.9, -7.62, -7.55, "#FF9A3A", 1.0);
      bx(b, 6, 11, 6.4, 6.55, -9.9, -9.7, "#2A2A2E");
      for (let k = 0; k < 5; k++) {
        bx(b, 6.4 + k * 1.0, 6.5 + k * 1.0, 5.5, 6.4, -9.85, -9.8, "#2A2A2E");
        bx(b, 6.1 + k * 1.0, 6.9 + k * 1.0, 4.9, 5.6, -9.9, -9.4, k % 2 ? "#B87333" : "#9AA2AA");
      }
      // étagère à bocaux
      bx(b, 6, 11.5, 7.6, 7.8, -9.9, -8.6, "#6A4A34");
      for (let k = 0; k < 6; k++) bx(b, 6.2 + k * 0.85, 6.8 + k * 0.85, 7.8, 8.5, -9.5, -8.9, ["#C0452E", "#E3B84A", "#6E8A44", "#B07CE0"][k % 4], 0.9);
      // table du dîner (centre), chaises, assiettes, bougie
      const tx = 1.5;
      const tz = 1.8;
      bx(b, tx - 4, tx + 4, 2.45, 2.7, tz - 2.3, tz + 2.3, "#B98A55");
      for (const s of [-1, 1]) for (const t of [-1, 1]) bx(b, tx + s * 3.5 - 0.2, tx + s * 3.5 + 0.2, 0, 2.45, tz + t * 1.9 - 0.2, tz + t * 1.9 + 0.2, "#6A4630");
      bx(b, tx - 4.1, tx + 4.1, 2.7, 2.78, tz - 2.4, tz + 2.4, "#F1E6D0");
      for (let k = 0; k < 6; k++) bx(b, tx - 4.1 + k * 1.4, tx - 3.4 + k * 1.4, 2.78, 2.8, tz - 2.4, tz + 2.4, "#C0452E", 0.85);
      b.cylindre([tx + 1.6, 2.8, tz - 0.8], 0.72, 0.1, "#F5F1E6", 10);
      b.cylindre([tx + 1.6, 2.9, tz - 0.8], 0.5, 0.08, "#D9C79B", 10);
      b.cylindre([tx - 0.7, 2.8, tz + 0.2], 0.72, 0.1, "#F5F1E6", 10);
      b.cylindre([tx - 2.2, 2.8, tz - 0.4], 0.72, 0.1, "#F5F1E6", 10);
      bx(b, tx - 0.5, tx + 0.5, 2.8, 3.0, tz - 1.6, tz - 0.9, "#C98A3E");
      b.cylindre([tx, 2.8, tz], 0.18, 0.7, "#F1E6D0", 6);
      bx(L, tx - 0.07, tx + 0.07, 3.5, 3.75, tz - 0.07, tz + 0.07, "#FFD27A", 1.0);
      lum.push([O_CUI[0] + tx, 3.8, O_CUI[2] + tz]);
      chaise(b, tx + 5.4, tz, -PI / 2, "#6A4630");
      chaise(b, tx - 0.6, tz + 3.4, PI, "#6A4630");
      chaise(b, tx - 5.2, tz, PI / 2, "#6A4630");
      // patère (mur gauche) : veste du père, écharpe, chapeau
      bx(b, -13.0, -12.7, 4.9, 5.3, -2.6, 2.6, "#6A4A34");
      for (const z of [-2.0, 0, 2.0]) bx(b, -12.7, -12.2, 4.8, 5.0, z - 0.1, z + 0.1, "#C9A24A");
      bx(b, -12.7, -11.9, 1.8, 4.9, -0.9, 0.9, "#6B5A34");
      bx(b, -12.9, -12.5, 2.0, 4.9, -0.9, 0.9, "#7A6A3C");
      bx(b, -12.7, -11.8, 1.6, 2.4, -1.15, -0.75, "#6B5A34");
      bx(b, -12.7, -11.8, 1.6, 2.4, 0.75, 1.15, "#6B5A34");
      bx(b, -12.3, -11.8, 3.6, 4.0, -0.6, 0.6, "#8A6A3A");
      bx(b, -12.6, -11.9, 3.3, 4.9, 1.9, 2.3, "#8F2F2F");
      bx(b, -12.6, -11.9, 3.3, 3.7, 1.9, 2.3, "#8F2F2F");
      b.cylindre([-12.2, 5.3, -2.0], 1.15, 0.12, "#4A3A28", 10);
      b.cylindre([-12.2, 5.4, -2.0], 0.62, 0.55, "#4A3A28", 10);
      bx(b, -12.4, -12.1, 5.45, 5.6, -2.5, -1.5, "#222");
      // portrait du père (cadre noir, ruban noir en coin) ; l'image est une texture posée dans le décor
      bx(b, -12.95, -12.7, 6.0, 8.6, -2.6, 0.6, "#2A2420");
      bx(b, -12.7, -12.62, 6.15, 8.45, -2.45, 0.45, "#DCCBA0");
      bx(b, -12.85, -12.5, 6.0, 6.35, -2.6, -1.6, "#101012");
      // buffet (mur de droite)
      bx(b, 11.3, 12.9, 0, 3.2, -8.8, -3.6, "#8A5A36");
      bx(b, 11.2, 13.0, 3.2, 3.4, -8.9, -3.5, "#B98A55");
      for (let k = 0; k < 4; k++) b.cylindre([12.0, 3.4, -8.2 + k * 1.2], 0.55, 0.08, "#EDE6D0", 8);
      // bougie de la patère
      bx(L, -12.2, -12.0, 4.75, 4.95, 0.0, 0.1, "#FFD27A", 0.0);
      // suspension
      bx(b, tx - 0.05, tx + 0.05, 6.4, 9, tz - 0.05, tz + 0.05, "#2A2A30");
      bx(b, tx - 1.0, tx + 1.0, 6.0, 6.5, tz - 1.0, tz + 1.0, "#2A6A5A");
      bx(L, tx - 0.7, tx + 0.7, 5.85, 6.0, tz - 0.7, tz + 0.7, "#FFE0A0", 1.0);
      lum.push([O_CUI[0] + tx, 5.6, O_CUI[2] + tz], [O_CUI[0] - 7, 3.4, O_CUI[2] - 8.2], [O_CUI[0] + 3, 2.5, O_CUI[2] - 7]);
    });
  });
  return { sol: b.construire(), lum: L.construire(), lumieres: lum };
}

/** Chambre du matin : lit sous la fenêtre grande ouverte, oreiller trempé, ciel pur. */
export function construireChambre(): ZonesDiorama {
  const b = new Batisseur(true);
  const L = new Batisseur(true);
  const lum: V3[] = [];
  b.dans(O_CHA, 0, () => {
    L.dans(O_CHA, 0, () => {
      piece(b, L, 12, 10, 9, { sol: "#C79B6A", mur: "#BFD8EA", plafond: "#F4EEDC", lambris: "#8FB6D0" }, { fond: [[-6.2, 6.2, 3.3, 8.2]] });
      // fenêtre grande ouverte : cadre, battants ouverts vers l'intérieur, ciel pur derrière
      bx(b, -6.6, 6.6, 3.0, 3.3, -10.6, -9.4, "#F4EEDC");
      bx(b, -6.6, 6.6, 8.2, 8.5, -10.6, -9.4, "#F4EEDC");
      for (const s of [-1, 1]) bx(b, s * 6.4 - 0.2, s * 6.4 + 0.2, 3.3, 8.2, -10.6, -9.4, "#F4EEDC");
      bx(L, -12, 12, 2.0, 12, -11.2, -11.1, "#9CD0F6", 1.0);
      bx(L, -12, 12, 7, 12, -11.18, -11.1, "#74B6EE", 1.0);
      bx(L, -3.0, 3.0, 8.4, 8.5, -11.0, -10.9, "#FFFFFF", 1.0);
      for (const [cx, cy, w] of [[-5, 7.8, 3.2], [4, 6.2, 4.4], [8, 8.8, 2.8]]) bx(L, cx - w, cx + w, cy, cy + 0.9, -11.05, -11.0, "#FFFFFF", 1.0);
      // battants ouverts
      for (const s of [-1, 1]) {
        b.dans([s * 6.2, 5.7, -9.6], s * 1.2, () => {
          bx(b, -0.12, 0.12, -2.4, 2.4, 0, 3.0, "#F4EEDC");
          bx(L, -0.05, 0.05, -2.2, 2.2, 0.2, 2.8, "#CFE8F6", 0.9);
        });
      }
      // rideaux
      for (const s of [-1, 1]) bx(b, s * 7.6 - 0.6, s * 7.6 + 0.6, 2.8, 8.6, -9.8, -9.2, "#E9A1A1");
      // lit (tête sous la fenêtre) : cadre, matelas, couette, oreiller trempé
      bx(b, -3.6, 3.6, 0.5, 1.6, -9.8, -0.6, "#B98A55");
      bx(b, -3.6, 3.6, 1.6, 4.6, -9.9, -9.6, "#B98A55");
      bx(b, -3.4, 3.4, 1.6, 2.4, -9.5, -0.8, "#F5F1E6");
      bx(b, -3.4, 3.4, 2.4, 3.0, -6.4, -0.8, "#5E86B8");
      for (let k = 0; k < 6; k++) bx(b, -3.4, 3.4, 3.0, 3.04, -6.2 + k * 0.9, -5.9 + k * 0.9, "#7AA0D0");
      bx(b, -2.4, 2.4, 2.4, 3.1, -9.3, -6.8, "#F1EEE6");
      bx(b, -2.0, 1.6, 3.1, 3.14, -9.0, -7.4, "#7C8AA0", 0.9);
      bx(b, -1.4, 1.2, 3.12, 3.16, -8.7, -7.7, "#5E6C88", 0.9);
      // table de chevet, bureau, armoire, tapis
      bx(b, 4.4, 6.8, 0, 2.2, -9.8, -7.4, "#B98A55");
      bx(b, 4.4, 6.8, 2.2, 2.4, -9.8, -7.4, "#E9DFC8");
      bx(b, 5.2, 5.6, 2.4, 3.2, -8.8, -8.4, "#C0452E");
      bx(b, 9.6, 11.9, 0, 7.6, -9.8, -3.4, "#8A5A36");
      bx(b, 9.5, 9.7, 0.2, 7.4, -6.6, -6.5, "#5A3A24");
      bx(b, -11.9, -9.5, 0, 2.6, -8.8, -2.6, "#B98A55");
      for (let k = 0; k < 5; k++) bx(b, -11.6 + k * 0.4, -11.3 + k * 0.4, 2.6, 3.8 - (k % 2) * 0.3, -6.4, -5.2, ["#C0452E", "#33538E", "#E3B84A", "#4F7A5E", "#8A5A9A"][k]);
      bx(b, -5, 5, 0.02, 0.08, 1.5, 7.5, "#E9A1A1");
      bx(b, -4.6, 4.6, 0.08, 0.1, 1.9, 7.1, "#F5F1E6");
      lum.push([O_CHA[0], 6.5, O_CHA[2] - 9], [O_CHA[0] + 4, 5, O_CHA[2] - 2]);
    });
  });
  return { sol: b.construire(), lum: L.construire(), lumieres: lum };
}

/** Salle à manger du maire (nuit) : table à nappe à carreaux, soupe, fenêtre sur la nuit, drapeau. */
export function construireSalleMaire(): ZonesDiorama {
  const b = new Batisseur(true);
  const L = new Batisseur(true);
  const lum: V3[] = [];
  b.dans(O_MAI, 0, () => {
    L.dans(O_MAI, 0, () => {
      piece(b, L, 12.5, 10, 9, { sol: "#7A4E32", mur: "#C9A86A", plafond: "#5A4030", lambris: "#33538E", plinthe: "#F1E6D0" }, { gauche: [[-3.2, 3.2, 3.2, 7.8]], droite: [[2.2, 6.2, 0, 5.4]] });
      // fenêtre (mur gauche) sur la place nocturne
      bx(b, -13.2, -12.4, 3.0, 3.3, -3.6, 3.6, "#F0E6CC");
      bx(b, -13.2, -12.4, 7.8, 8.1, -3.6, 3.6, "#F0E6CC");
      for (const z of [-3.4, 3.4]) bx(b, -13.2, -12.4, 3.3, 7.8, z - 0.2, z + 0.2, "#F0E6CC");
      bx(b, -13.2, -13.15, 3.3, 7.8, -3.2, 3.2, "#10153A");
      for (let k = 0; k < 18; k++) bx(L, -13.18, -13.15, 3.6 + alea(k) * 4, 3.7 + alea(k) * 4, -3 + alea(k + 2) * 6, -2.9 + alea(k + 2) * 6, "#FFF3C0", 1.0);
      bx(L, -13.2, -13.1, 3.5, 4.2, -2.4, -1.4, "#FFD27A", 1.0);
      bx(b, -13.0, -12.4, 3.3, 7.8, -0.1, 0.1, "#F0E6CC");
      for (const s of [-1, 1]) bx(b, -12.6, -12.2, 3.0, 8.0, s > 0 ? 3.6 : -4.2, s > 0 ? 4.2 : -3.6, "#8F2F2F");
      // table à nappe à carreaux
      const tx = 0;
      const tz = 0;
      bx(b, tx - 4.4, tx + 4.4, 2.45, 2.7, tz - 2.8, tz + 2.8, "#F5F1E6");
      for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++) if ((i + j) % 2 === 0) bx(b, tx - 4.4 + i * 0.978, tx - 4.4 + (i + 1) * 0.978, 2.7, 2.72, tz - 2.8 + j * 0.933, tz - 2.8 + (j + 1) * 0.933, "#C0452E", 0.95);
      for (const s of [-1, 1]) for (const t of [-1, 1]) bx(b, tx + s * 3.9 - 0.22, tx + s * 3.9 + 0.22, 0, 2.45, tz + t * 2.3 - 0.22, tz + t * 2.3 + 0.22, "#5A3A24");
      // soupière, assiette creuse du maire (face à nous), pain, bougies
      b.cylindre([0.0, 2.72, -0.2], 0.9, 0.9, "#F1E6D0", 10, 0.7);
      b.cylindre([0.0, 3.6, -0.2], 0.55, 0.12, "#C9A24A", 8);
      b.cylindre([0.0, 2.72, -1.9], 0.95, 0.14, "#F5F1E6", 12);
      b.cylindre([0.0, 2.84, -1.9], 0.78, 0.1, "#E3913A", 12);
      bx(b, 2.6, 4.0, 2.72, 3.0, -1.0, 0.0, "#C98A3E");
      for (const x of [-3.2, 3.4]) {
        b.cylindre([x, 2.72, 1.8], 0.2, 0.9, "#F1E6D0", 6);
        bx(L, x - 0.07, x + 0.07, 3.6, 3.85, 1.73, 1.87, "#FFD27A", 1.0);
        lum.push([O_MAI[0] + x, 3.9, O_MAI[2] + 1.8]);
      }
      // chaises : celle du maire au fond (il nous fait face) et trois autres
      chaise(b, 0, -4.7, 0, "#5A3A24");
      chaise(b, -5.4, 0.2, PI / 2, "#5A3A24");
      chaise(b, 5.4, 0.4, -PI / 2, "#5A3A24");
      chaise(b, 0.0, 4.7, PI, "#5A3A24");
      // buffet au fond, portrait, drapeau tricolore dans le coin
      bx(b, -6, 6, 0, 3.3, -9.9, -8.2, "#7A4E32");
      bx(b, -6.2, 6.2, 3.3, 3.5, -10.0, -8.1, "#B98A55");
      for (let k = 0; k < 6; k++) b.cylindre([-4.6 + k * 1.85, 3.5, -9.2], 0.7, 0.1, k % 2 ? "#F5F1E6" : "#33538E", 10);
      bx(b, -2.0, 2.0, 5.2, 8.6, -9.95, -9.8, "#2A2420");
      bx(b, -1.8, 1.8, 5.4, 8.4, -9.8, -9.75, "#D8C79A");
      bx(b, 8.2, 8.5, 0, 9, -9.8, -9.5, "#9A8A6A");
      bx(b, 8.5, 12.0, 6.6, 7.4, -9.9, -9.8, "#33538E");
      bx(b, 8.5, 12.0, 5.8, 6.6, -9.9, -9.8, "#F5F1E6");
      bx(b, 8.5, 12.0, 5.0, 5.8, -9.9, -9.8, "#C0452E");
      // lampe suspendue
      bx(b, -0.05, 0.05, 6.4, 9, -0.05, 0.05, "#2A2A30");
      bx(b, -1.2, 1.2, 5.8, 6.5, -1.2, 1.2, "#8F2F2F");
      bx(L, -0.9, 0.9, 5.65, 5.8, -0.9, 0.9, "#FFE0A0", 1.0);
      lum.push([O_MAI[0], 5.4, O_MAI[2]]);
    });
  });
  return { sol: b.construire(), lum: L.construire(), lumieres: lum };
}

/** Cimetière sous la pluie fine : tombes, chapelle, tombe fraîche et cercueil. */
export function construireCimetiere(): ZonesDiorama {
  const b = new Batisseur(false);
  const L = new Batisseur(false);
  b.dans(O_CIM, 0, () => {
    bx(b, -200, 200, -0.8, 0, -200, 200, "#4A5648");
    bx(b, -4, 4, 0, 0.04, 6, 70, "#8D8A82");
    bx(b, -60, 60, 0, 0.04, -4.0, 4.0, "#9A978E");
    for (let k = 0; k < 30; k++) {
      const x = -34 + (k % 10) * 7.3 + (alea(k) - 0.5) * 2;
      const z = -18 - Math.floor(k / 10) * 9 + (alea(k + 5) - 0.5) * 2;
      if (Math.abs(x) < 6 && z > -8) continue;
      const h = 2.2 + alea(k + 9) * 1.6;
      bx(b, x - 0.9, x + 0.9, 0, h, z - 0.3, z + 0.3, k % 3 ? "#8F9096" : "#7C8088");
      b.pignon([x, h, z], 1.8, 0.6, 0.6, k % 3 ? "#8F9096" : "#7C8088");
      bx(b, x - 1.1, x + 1.1, 0, 0.3, z - 0.8, z + 0.8, "#6E7076");
    }
    for (let k = 0; k < 8; k++) {
      const x = -30 + k * 8.5 + (alea(k * 2) - 0.5) * 3;
      const z = -30 - (k % 2) * 5;
      bx(b, x - 0.2, x + 0.2, 0, 3.2, z - 0.2, z + 0.2, "#7C8088");
      bx(b, x - 0.9, x + 0.9, 2.2, 2.6, z - 0.2, z + 0.2, "#7C8088");
    }
    // tombe fraîche : fosse, terre amoncelée, planches, cercueil
    bx(b, -2.0, 2.0, 0.0, 0.05, -5.0, -1.2, "#1C1612");
    bx(b, -2.6, -2.0, 0, 0.5, -5.4, -0.8, "#3C2A1E");
    bx(b, 2.0, 2.6, 0, 0.5, -5.4, -0.8, "#3C2A1E");
    b.boule([4.6, 0.3, -3.2], [2.2, 0.9, 1.6], "#4A3526", 0);
    for (const z of [-4.6, -1.6]) bx(b, -2.4, 2.4, 0.3, 0.55, z - 0.2, z + 0.2, "#6A4A34");
    bx(b, -1.0, 1.0, 0.55, 1.5, -5.0, -1.0, "#4A2E1C");
    bx(b, -1.05, 1.05, 1.5, 1.62, -5.05, -0.95, "#5A3822");
    bx(b, -0.95, 0.95, 1.62, 1.7, -3.6, -2.4, "#F4F0E6");
    for (let k = 0; k < 5; k++) b.boule([-0.7 + k * 0.35, 1.78, -3.0 + (k % 2) * 0.3], [0.22, 0.14, 0.22], "#F4F0E6", 0);
    // chapelle au fond, brumeuse
    bx(b, -9, 9, 0, 9, -52, -40, "#8A8D92");
    b.pignon([0, 9, -46], 18.4, 6.4, 12.4, "#8A8D92");
    bx(b, -1.8, 1.8, 0, 5.2, -39.9, -39.6, "#3A302A");
    bx(b, -9.4, 9.4, 9, 9.4, -52.4, -39.6, "#5C5F66");
    bx(b, -1.0, 1.0, 14.4, 15.2, -46.4, -45.6, "#5C5F66");
    // ifs et mur bas
    for (const [x, z] of [[-14, -22], [14, -22], [-22, -6], [23, -9], [-40, -20], [38, -24]]) {
      b.cone([x, 0, z], 2.4, 9, "#2E4234", 6);
      b.cone([x, 3, z], 1.8, 6, "#34493A", 6);
    }
    bx(b, -70, 70, 0, 1.4, 20, 20.6, "#7C8088");
    bx(b, -4.4, -3.8, 0, 3.4, 19.6, 21, "#7C8088");
    bx(b, 3.8, 4.4, 0, 3.4, 19.6, 21, "#7C8088");
    // arbre nu
    bx(b, 14.6, 15.4, 0, 8, -14.4, -13.6, "#3C3028");
    for (let k = 0; k < 9; k++) {
      const a = k * 0.7;
      b.boite([15 + Math.sin(a) * 2.2, 8 + alea(k) * 3, -14 + Math.cos(a) * 2.2], [0.3, 4 + alea(k + 1) * 2, 0.3], "#3C3028", [0.6 * Math.sin(a), 0, 0.6 * Math.cos(a)]);
    }
  });
  return { sol: b.construire(), lum: L.construire(), lumieres: [] };
}

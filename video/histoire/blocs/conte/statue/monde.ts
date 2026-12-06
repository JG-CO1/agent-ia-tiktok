/**
 * « Règle n°3 : la statue de la place » — décors fixes en blocs (ombrage cuit par face), deux lieux éloignés de plus de 400 unités :
 *   PLACE   (0, 0, 0)   petite place d'une ville d'automne : pavés ronds, SOCLE de la statue au centre (la statue elle-même est dynamique et mesure ≈ 9 unités),
 *                       banc de bois face à la statue (z = 6,4), panneau de la règle sur un réverbère (z = 9,6), mairie au nord (horloge), café fermé au nord-est,
 *                       fontaine sèche à l'ouest, maison du narrateur au sud (balcon, fenêtres noires), façades pastel à volets (ocre, vert sauge, bleu poudré),
 *                       platanes dorés, réverbères à globe jaune chaud, collines violettes au loin.
 *   MAIRIE  (600, 0, 0) salle du conseil : parquet, grandes fenêtres sur le couchant, bureau avec registre et parchemin, chaises des conseillers.
 * Repères : un adulte (échelle 1) mesure ≈ 3 unités ; porte 4,4 ; étage 4,8.
 * Chaque zone fixe est fusionnée en UNE géométrie (ext, extL = parties lumineuses, intM, intML) teintée d'un coup selon l'heure.
 */
import * as THREE from "three";
import { Batisseur, versMonde, type V3 } from "../../geo";

const PI = Math.PI;
export const alea = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ------------------------------------------------------------------ Repères
export const SOCLE_H = 2.25; // dessus du socle = pieds de la statue
export const P_STATUE: V3 = [0, SOCLE_H, 0];
export const BANC: V3 = [0, 0, 6.4];
export const H_ASSISE = 1.3; // hauteur du siège du banc
export const PANNEAU: V3 = [-5.2, 0, 9.6]; // centre du panneau (pied)
export const PAN_HAUT = 3.2; // bas du panneau
export const MA: V3 = [600, 0, 0];
export const ma = (x: number, y: number, z: number): V3 => [MA[0] + x, y, MA[2] + z];
export const L_PLACE = 27; // demi-côté de la place

export const COUL = {
  mur: ["#E6BE82", "#A9C2A0", "#A9C5DE", "#EFE0C0", "#E3B49A", "#C3B8D8"],
  toit: ["#9A5A4A", "#5C5878", "#7E4F48", "#4F5878"],
  volet: ["#5E8A86", "#B4824A", "#8A74B8", "#6F8F6A", "#A5605A"],
  blanc: "#F4ECDC",
  creme: "#E9DCC0",
  pierre: "#8E9C98",
  pierreClaire: "#A9B6B0",
  pierreSombre: "#5F6C69",
  pave: ["#8A86A6", "#7F7B9C", "#968FB0", "#757194", "#9A98B4"],
  trottoir: "#A19CBC",
  sol: "#6A6688",
  bois: "#8A5E3A",
  boisClair: "#B98A56",
  fer: "#2F3E40",
  vitreSombre: "#2A2E52",
  feuille: ["#E3A33A", "#D9822B", "#C9702A", "#EDB84F", "#B85C2A", "#8DA04A"],
};

const bx = (b: Batisseur, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: string, lum = 1) =>
  b.boite([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [x1 - x0, y1 - y0, z1 - z0], c, undefined, lum);
const dans2 = (bs: Batisseur[], p: V3, ry: number, f: () => void): void => {
  if (!bs.length) return f();
  bs[0].dans(p, ry, () => dans2(bs.slice(1), p, ry, f));
};

type Trou = [number, number, number, number]; // x0, x1, y0, y1
/** Mur plein percé de trous rectangulaires (trous disjoints en x). */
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

export type DonneesStatue = {
  /** centres des globes de réverbères (monde) */
  lampes: V3[];
  /** vitrages éclairés (monde, face place) : halos au crépuscule et la nuit */
  fenetres: Array<{ p: V3; k: number }>;
  /** cimes des platanes (monde) : feuilles qui tombent */
  arbres: V3[];
  /** emplacements de feuilles mortes au sol (monde, x z) triés dans l'ordre d'apparition */
  tas: Array<[number, number, number]>;
  /** intérieur de la mairie : têtes de lampes */
  lampesM: V3[];
};

// ------------------------------------------------------------------ Bâtiment à façade pastel
export type OptMaison = {
  w: number;
  floors: number;
  mur: string;
  toit: string;
  volet: string;
  seed: number;
  porteX?: number;
  lum?: number; // part de fenêtres éclairées
  d?: number;
  special?: "mairie" | "cafe" | "maison";
  hr?: number;
};
export const FH = 4.8;

function toit(b: Batisseur, w: number, d: number, h: number, mur: string, couleur: string, hr: number, seed: number, cheminee: boolean) {
  const a = Math.atan2(hr, d / 2);
  const deb = 0.7;
  const demi = d / 2 + deb;
  const ep = 0.32;
  const Ls = demi / Math.cos(a) + 0.15;
  for (const s of [-1, 1]) {
    const cz = -d / 2 + (s * demi) / 2;
    const cy = h + hr - (demi / 2) * Math.tan(a) + ep / 2 / Math.cos(a) + 0.02;
    b.boite([0, cy, cz], [w + 1.4, ep, Ls], couleur, [s * a, 0, 0]);
    for (let r = 1; r <= 5; r++) {
      const u = r / 6;
      const zz = -d / 2 + s * demi * u;
      const yTop = h + hr - demi * u * Math.tan(a) + ep / Math.cos(a) / 2 + 0.07;
      b.boite([0, yTop, zz], [w + 1.45, 0.1, 0.3], couleur, [s * a, 0, 0], r % 2 ? 1.18 : 0.86);
    }
  }
  b.boite([0, h + hr + 0.2, -d / 2], [w + 1.5, 0.36, 0.5], couleur, undefined, 0.85);
  for (const s of [-1, 1]) b.dans([s * (w / 2 - 0.2), 0, -d / 2], PI / 2, () => b.pignon([0, h, 0], d, hr, 0.6, mur));
  if (cheminee) {
    const x = (alea(seed) - 0.5) * w * 0.5;
    bx(b, x, x + 1.6, h + 1.4, h + hr + 2.8, -d * 0.7, -d * 0.7 + 1.6, "#A3705A");
    bx(b, x - 0.15, x + 1.75, h + hr + 2.8, h + hr + 3.15, -d * 0.7 - 0.15, -d * 0.7 + 1.75, COUL.blanc);
  }
}

/** Fenêtre : encadrement, appui, volets ouverts, vitrage (L si éclairée, sinon sombre). */
function fenetre(b: Batisseur, L: Batisseur, x: number, y0: number, y1: number, o: OptMaison, lit: boolean, jardiniere = true) {
  const hw = 1.1;
  bx(b, x - hw - 0.2, x + hw + 0.2, y1, y1 + 0.32, -0.12, 0.3, COUL.blanc);
  bx(b, x - hw - 0.2, x - hw, y0, y1, -0.12, 0.26, COUL.blanc);
  bx(b, x + hw, x + hw + 0.2, y0, y1, -0.12, 0.26, COUL.blanc);
  bx(b, x - hw - 0.3, x + hw + 0.3, y0 - 0.26, y0, -0.12, 0.62, COUL.blanc);
  if (lit) bx(L, x - hw, x + hw, y0, y1, -0.3, -0.18, "#FFE6A0", 1.0);
  else bx(b, x - hw, x + hw, y0, y1, -0.3, -0.18, COUL.vitreSombre, 0.9);
  bx(b, x - 0.05, x + 0.05, y0, y1, -0.2, 0.0, COUL.blanc);
  bx(b, x - hw, x + hw, (y0 + y1) / 2 - 0.05, (y0 + y1) / 2 + 0.05, -0.2, 0.0, COUL.blanc);
  for (const s of [-1, 1]) {
    const cx = x + s * (hw + 0.55);
    bx(b, cx - 0.4, cx + 0.4, y0 - 0.05, y1 + 0.15, -0.05, 0.12, o.volet);
    for (let l = 0; l < 6; l++) bx(b, cx - 0.34, cx + 0.34, y0 + 0.25 + l * 0.44, y0 + 0.31 + l * 0.44, 0.11, 0.17, "#FFFFFF", 0.62);
  }
  if (jardiniere) {
    bx(b, x - 1.3, x + 1.3, y0 - 0.85, y0 - 0.26, 0.28, 0.72, o.volet, 0.85);
    for (let f = 0; f < 5; f++) b.boule([x - 1.0 + f * 0.5, y0 - 0.2 + alea(f + o.seed) * 0.15, 0.5], [0.24, 0.2, 0.24], COUL.feuille[(f + o.seed) % 6], 0);
  }
}

export function maison(b: Batisseur, L: Batisseur, p: V3, ry: number, o: OptMaison, d: DonneesStatue) {
  const w = o.w;
  const dm = o.d ?? 12;
  const f = (lx: number, y: number, lz: number) => versMonde(p, ry, [lx, y, lz]);
  const h = o.floors * FH + (o.special === "mairie" ? 1.2 : 0);
  const hr = o.hr ?? (o.special === "mairie" ? 5.0 : 4.4);
  const porteX = o.porteX ?? 0;
  b.dans(p, ry, () => {
    L.dans(p, ry, () => {
      // soubassement et corps
      bx(b, -w / 2 - 0.2, w / 2 + 0.2, 0, 0.7, -dm, 0.22, COUL.pierre);
      bx(b, -w / 2, w / 2, 0.7, h, -dm, -0.6, o.mur);
      // façade percée : étage par étage
      const cols = Math.max(2, Math.floor((w - 2.4) / 4.6));
      const xs: number[] = [];
      for (let k = 0; k < cols; k++) xs.push(-w / 2 + (w / cols) * (k + 0.5));
      for (let fl = 0; fl < o.floors; fl++) {
        const y0 = fl === 0 ? 0.7 : fl * FH;
        const y1 = (fl + 1) * FH;
        const trous: Trou[] = [];
        xs.forEach((x, k) => {
          const estPorte = fl === 0 && Math.abs(x - porteX) < 2.7;
          if (estPorte) return;
          const ya = fl === 0 ? 1.4 : y0 + 1.1;
          const grand = o.special === "cafe" && fl === 0;
          trous.push([x - 1.1, x + 1.1, grand ? 1.1 : ya, grand ? 3.9 : y1 - 1.0]);
          void k;
        });
        if (fl === 0) trous.push([porteX - 1.35, porteX + 1.35, 0, 4.0]);
        mur(b, -w / 2, w / 2, y0, y1, -0.6, 0, o.mur, trous);
        if (fl > 0) bx(b, -w / 2 - 0.15, w / 2 + 0.15, y0 - 0.15, y0 + 0.15, -0.7, 0.35, COUL.blanc);
        xs.forEach((x, k) => {
          if (fl === 0 && Math.abs(x - porteX) < 2.7) return;
          const lit = alea(o.seed * 13 + fl * 7 + k * 3) < (o.lum ?? 0.5);
          if (o.special === "cafe" && fl === 0) {
            bx(b, x - 1.1, x + 1.1, 1.1, 3.9, -0.3, -0.18, COUL.vitreSombre, 0.8);
            bx(b, x - 1.3, x + 1.3, 3.9, 4.15, -0.12, 0.3, COUL.blanc);
            bx(b, x - 1.3, x + 1.3, 0.9, 1.1, -0.12, 0.4, COUL.blanc);
            return;
          }
          fenetre(b, L, x, fl === 0 ? 1.4 : y0 + 1.1, y1 - 1.0, o, lit, fl > 0 || o.special !== "mairie");
          if (lit) d.fenetres.push({ p: f(x, (fl === 0 ? 1.4 + y1 - 1.0 : y0 + 1.1 + y1 - 1.0) / 2, 0.5), k: 1 });
        });
      }
      // porte
      bx(b, porteX - 1.6, porteX - 1.35, 0, 4.2, -0.3, 0.36, COUL.blanc);
      bx(b, porteX + 1.35, porteX + 1.6, 0, 4.2, -0.3, 0.36, COUL.blanc);
      bx(b, porteX - 1.6, porteX + 1.6, 4.0, 4.4, -0.3, 0.4, COUL.blanc);
      if (o.special === "cafe") {
        bx(b, porteX - 1.35, porteX + 1.35, 0.1, 4.0, -0.4, -0.22, "#6F7B7C");
        for (let k = 0; k < 14; k++) bx(b, porteX - 1.35, porteX + 1.35, 0.3 + k * 0.28, 0.36 + k * 0.28, -0.22, -0.18, "#566264");
      } else {
        bx(b, porteX - 1.35, porteX + 1.35, 0.1, 4.0, -0.4, -0.22, o.volet);
        bx(b, porteX - 1.0, porteX - 0.12, 0.6, 1.9, -0.22, -0.16, o.volet, 1.12);
        bx(b, porteX + 0.12, porteX + 1.0, 0.6, 1.9, -0.22, -0.16, o.volet, 1.12);
        bx(b, porteX - 1.0, porteX + 1.0, 2.4, 3.7, -0.22, -0.16, o.volet, 1.12);
        bx(b, porteX + 0.8, porteX + 0.96, 2.0, 2.2, -0.16, 0.0, "#E3C26B");
      }
      // marches
      bx(b, porteX - 2.4, porteX + 2.4, 0, 0.3, 0, 1.5, COUL.pierreClaire);
      bx(b, porteX - 2.0, porteX + 2.0, 0, 0.15, 1.5, 2.4, COUL.pierreClaire);
      // gouttière + angles
      bx(b, -w / 2 - 0.5, w / 2 + 0.5, h - 0.2, h + 0.12, -0.2, 0.7, COUL.blanc);
      for (const s of [-1, 1]) bx(b, s * (w / 2) - 0.25, s * (w / 2) + 0.25, 0.7, h, -0.05, 0.3, COUL.creme);
      toit(b, w, dm, h, o.mur, o.toit, hr, o.seed, o.special !== "mairie" && alea(o.seed) > 0.3);
      if (o.special === "mairie") {
        // pilastres, fronton, balcon, tour d'horloge
        for (const s of [-1, 1]) for (const x of [s * 3.6, s * 7.6]) bx(b, x - 0.4, x + 0.4, 0.7, h - 0.2, 0.0, 0.5, COUL.creme);
        bx(b, -5, 5, FH - 0.2, FH + 0.2, 0.1, 1.9, COUL.pierreClaire);
        bx(b, -4.6, 4.6, FH + 0.2, FH + 1.2, 1.5, 1.7, COUL.pierre);
        bx(b, -2.6, 2.6, 0, 0.5, 1.5, 4.6, COUL.pierreClaire);
        bx(b, -2.2, 2.2, 0, 0.3, 4.6, 6.2, COUL.pierreClaire);
        // tour d'horloge (sa face avant dépasse du toit, au-dessus de la façade)
        bx(b, -3, 3, h, h + 7.0, -6.5, -0.5, o.mur);
        bx(b, -3.3, 3.3, h + 7.0, h + 7.4, -6.8, -0.2, COUL.blanc);
        b.cone([0, h + 7.4, -3.5], 4.4, 4.6, o.toit, 4, PI / 4);
        bx(b, -0.12, 0.12, h + 12, h + 13.6, -3.62, -3.38, COUL.fer);
        bx(b, -1.1, 1.1, h + 12.8, h + 13.0, -3.6, -3.4, COUL.fer);
        // cadre de l'horloge
        bx(b, -2.0, 2.0, h + 1.5, h + 5.5, -0.55, -0.3, COUL.blanc);
        bx(b, -1.5, 1.5, h + 0.6, h + 0.9, -0.55, -0.1, COUL.pierreClaire);
      }
      if (o.special === "cafe") {
        // auvent rayé lavande / crème
        for (let k = 0; k < 10; k++) {
          const x0 = -w / 2 + 0.6 + (k * (w - 1.2)) / 10;
          b.boite([x0 + (w - 1.2) / 20, 4.55, 2.2], [(w - 1.2) / 10, 0.14, 4.6], k % 2 ? "#CFC3EC" : "#F4ECDC", [0.3, 0, 0]);
        }
        bx(b, -w / 2 + 0.5, -w / 2 + 0.7, 0, 4.5, 4.0, 4.2, COUL.fer);
        bx(b, w / 2 - 0.7, w / 2 - 0.5, 0, 4.5, 4.0, 4.2, COUL.fer);
      }
      if (o.special === "maison") {
        // balcon au premier étage (fenêtre du narrateur), jardinière
        const bxw = 4.4;
        bx(b, porteX - bxw, porteX + bxw, FH - 0.25, FH + 0.1, 0.0, 2.4, COUL.pierreClaire);
        bx(b, porteX - bxw, porteX + bxw, FH + 0.1, FH + 0.18, 0.0, 2.4, COUL.pierre);
        for (let k = 0; k <= 12; k++) bx(b, porteX - bxw + (k * 2 * bxw) / 12 - 0.06, porteX - bxw + (k * 2 * bxw) / 12 + 0.06, FH + 0.18, FH + 1.7, 2.25, 2.35, COUL.fer);
        bx(b, porteX - bxw, porteX + bxw, FH + 1.7, FH + 1.82, 2.2, 2.4, COUL.fer);
        for (const s of [-1, 1]) bx(b, porteX + s * bxw - 0.06, porteX + s * bxw + 0.06, FH + 0.18, FH + 1.7, 0.0, 2.4, COUL.fer);
      }
    });
  });
}

// ------------------------------------------------------------------ Éléments d'extérieur
function platane(b: Batisseur, p: V3, h: number, seed: number, d: DonneesStatue) {
  b.cylindre([p[0], 0, p[2]], 0.6, h, "#BDB6A0", 7, 0.46);
  for (let k = 0; k < 6; k++) bx(b, p[0] - 0.62, p[0] - 0.3, 0.8 + k * 0.7, 1.1 + k * 0.7, p[2] - 0.2 + alea(seed + k) * 0.3, p[2] + 0.3, "#8E8872");
  // branches maîtresses
  for (let k = 0; k < 5; k++) {
    const a = k * 1.3 + alea(seed + k) * 1.2;
    b.boite([p[0] + Math.sin(a) * 1.3, h + 0.6, p[2] + Math.cos(a) * 1.3], [0.4, 0.4, 3.0], "#9A937F", [-0.5, a, 0]);
  }
  for (let k = 0; k < 11; k++) {
    const a = k * 0.95 + alea(seed + k) * 2;
    const r = 2.2 + alea(seed + k * 3) * 2.4;
    b.boule([p[0] + Math.sin(a) * r, h + 1.0 + alea(seed + k * 5) * 3.2, p[2] + Math.cos(a) * r], [2.4, 1.9, 2.4], COUL.feuille[(k + seed) % 6], 0, a);
  }
  b.boule([p[0], h + 3.6, p[2]], [3.2, 2.3, 3.2], COUL.feuille[seed % 4], 0);
  d.arbres.push([p[0], h + 2, p[2]]);
}
function lampadaire(b: Batisseur, L: Batisseur, p: V3, ry: number, d: DonneesStatue) {
  b.dans(p, ry, () => {
    L.dans(p, ry, () => {
      b.cylindre([0, 0, 0], 0.46, 0.5, COUL.fer, 8, 0.3);
      b.cylindre([0, 0.5, 0], 0.18, 6.0, COUL.fer, 8, 0.14);
      b.cylindre([0, 3.0, 0], 0.26, 0.28, COUL.fer, 8);
      bx(b, -0.62, 0.62, 6.2, 6.4, -0.62, 0.62, COUL.fer);
      for (const [x, z] of [[-0.55, -0.55], [0.55, -0.55], [-0.55, 0.55], [0.55, 0.55]]) bx(b, x - 0.05, x + 0.05, 6.4, 7.5, z - 0.05, z + 0.05, COUL.fer);
      bx(L, -0.5, 0.5, 6.45, 7.45, -0.5, 0.5, "#FFE08A", 1.0);
      b.cone([0, 7.5, 0], 0.95, 0.7, COUL.fer, 4, PI / 4);
      bx(b, -0.12, 0.12, 8.1, 8.35, -0.12, 0.12, COUL.fer);
    });
  });
  d.lampes.push(versMonde(p, ry, [0, 6.95, 0]));
}
export function banc(b: Batisseur, p: V3, ry: number) {
  b.dans(p, ry, () => {
    // planches de l'assise (hauteur 1,3), dossier, flancs en fer
    for (let k = 0; k < 4; k++) bx(b, -2.3, 2.3, H_ASSISE - 0.18, H_ASSISE, -0.5 + k * 0.28, -0.26 + k * 0.28, COUL.boisClair, 1 - k * 0.02);
    for (let k = 0; k < 3; k++) bx(b, -2.3, 2.3, 1.95 + k * 0.45, 2.2 + k * 0.45, -0.62, -0.52, COUL.boisClair, 0.96);
    for (const x of [-2.1, 2.1]) {
      bx(b, x - 0.1, x + 0.1, 0, H_ASSISE - 0.18, -0.46, 0.46, COUL.fer);
      bx(b, x - 0.1, x + 0.1, H_ASSISE - 0.18, 3.25, -0.7, -0.52, COUL.fer);
      bx(b, x - 0.12, x + 0.12, 1.75, 1.95, -0.7, 0.52, COUL.fer);
    }
  });
}
function bornes(b: Batisseur) {
  for (let k = 0; k < 14; k++) {
    const a = (k / 14) * 2 * PI;
    if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a)) - PI / 2) < 0.5) continue; // l'ouverture côté +z (l'enfant passe)
    const x = Math.cos(a) * 6.3;
    const z = Math.sin(a) * 5.4;
    b.cylindre([x, 0, z], 0.32, 1.1, COUL.pierre, 7, 0.28);
    b.boule([x, 1.2, z], [0.34, 0.24, 0.34], COUL.pierreClaire, 0);
  }
}
function fontaine(b: Batisseur, p: V3) {
  b.anneau(p, 2.6, 3.5, 1.0, COUL.pierreClaire, COUL.pierre, 0, 28);
  b.disque([p[0], 0.28, p[2]], 2.6, "#6F7A78", 28);
  b.cylindre([p[0], 0.28, p[2]], 0.5, 2.3, COUL.pierre, 8, 0.38);
  b.cylindre([p[0], 2.5, p[2]], 1.4, 0.42, COUL.pierreClaire, 10, 1.0);
  b.cylindre([p[0], 2.92, p[2]], 1.1, 0.12, "#6F7A78", 10, 1.1);
  b.boule([p[0], 3.3, p[2]], [0.34, 0.5, 0.34], COUL.pierre, 0);
  // feuilles mortes dans le bassin
  for (let k = 0; k < 22; k++) {
    const a = alea(k) * 2 * PI;
    const r = 0.4 + alea(k + 40) * 2.0;
    bx(b, p[0] + Math.sin(a) * r - 0.2, p[0] + Math.sin(a) * r + 0.2, 0.3, 0.34, p[2] + Math.cos(a) * r - 0.14, p[2] + Math.cos(a) * r + 0.14, COUL.feuille[k % 5]);
  }
}
function socle(b: Batisseur) {
  // marche, base, fût, corniche
  b.cylindre([0, 0, 0], 4.9, 0.3, COUL.pierreClaire, 12, 4.9);
  bx(b, -3.4, 3.4, 0.0, 0.5, -3.0, 3.0, COUL.pierreClaire);
  bx(b, -3.0, 3.0, 0.5, 0.75, -2.7, 2.7, COUL.pierre);
  bx(b, -2.7, 2.7, 0.75, 2.0, -2.35, 2.35, COUL.pierre);
  bx(b, -2.9, 2.9, 2.0, 2.25, -2.55, 2.55, COUL.pierreClaire);
  // moulures et panneau sculpté (face avant)
  bx(b, -2.0, 2.0, 1.0, 1.75, 2.35, 2.43, "#7C8A86");
  bx(b, -1.8, 1.8, 1.15, 1.6, 2.43, 2.47, COUL.pierreSombre);
  // mousse au pied
  for (let k = 0; k < 16; k++) b.boule([-3.0 + alea(k) * 6.0, 0.55, 2.4 + alea(k + 9) * 0.5], [0.4 + alea(k + 3) * 0.3, 0.22, 0.3], "#6C8C4E", 0);
}
function barriereBois(b: Batisseur, x0: number, x1: number, z: number) {
  for (let x = x0; x <= x1 + 0.01; x += 0.7) bx(b, x - 0.09, x + 0.09, 0, 1.4, z - 0.05, z + 0.05, COUL.blanc, 0.9);
  bx(b, x0, x1, 0.4, 0.55, z - 0.08, z + 0.08, COUL.creme);
  bx(b, x0, x1, 1.0, 1.15, z - 0.08, z + 0.08, COUL.creme);
}
function tableCafe(b: Batisseur, x: number, z: number, ry: number) {
  b.dans([x, 0, z], ry, () => {
    b.cylindre([0, 0, 0], 0.12, 2.1, COUL.fer, 6);
    b.cylindre([0, 2.0, 0], 1.05, 0.12, "#CFC3EC", 10);
    for (const s of [-1, 1]) {
      bx(b, s * 1.5 - 0.5, s * 1.5 + 0.5, 1.15, 1.25, -0.5, 0.5, COUL.boisClair);
      bx(b, s * 1.5 - 0.5, s * 1.5 + 0.5, 1.25, 2.4, s * 0.0 - 0.52, -0.46 + 0.0, COUL.boisClair);
      for (const [a, c] of [[-0.45, -0.45], [0.45, -0.45], [-0.45, 0.45], [0.45, 0.45]]) bx(b, s * 1.5 + a - 0.04, s * 1.5 + a + 0.04, 0, 1.15, c - 0.04, c + 0.04, COUL.fer);
    }
  });
}

// ------------------------------------------------------------------ Construction
export type ZonesStatue = { ext: THREE.BufferGeometry; extL: THREE.BufferGeometry; intM: THREE.BufferGeometry; intML: THREE.BufferGeometry; donnees: DonneesStatue };

export function construireStatue(): ZonesStatue {
  const b = new Batisseur(false);
  const L = new Batisseur(false);
  const bi = new Batisseur(true);
  const Li = new Batisseur(true);
  const d: DonneesStatue = { lampes: [], fenetres: [], arbres: [], tas: [], lampesM: [] };

  // ---------------- sol : grand disque lavande sombre, trottoirs, pavés ronds
  bx(b, -460, 460, -0.6, 0, -460, 460, COUL.sol);
  // revêtement de la place : dalles larges (plus clair), anneau de bordure
  bx(b, -L_PLACE - 4, L_PLACE + 4, 0, 0.12, -L_PLACE - 4, L_PLACE + 4, "#7A76A0");
  // trottoir le long des façades
  for (const s of [-1, 1]) {
    bx(b, -L_PLACE - 4, L_PLACE + 4, 0, 0.3, s * (L_PLACE - 2.2) - 2.2, s * (L_PLACE - 2.2) + 2.2, COUL.trottoir);
    bx(b, s * (L_PLACE - 2.2) - 2.2, s * (L_PLACE - 2.2) + 2.2, 0, 0.3, -L_PLACE - 4, L_PLACE + 4, COUL.trottoir);
  }
  // pavés ronds en anneaux autour de la statue
  for (let r = 3.6; r < 21; r += 0.98) {
    const n = Math.floor((2 * PI * r) / 0.96);
    for (let k = 0; k < n; k++) {
      const a = (k / n) * 2 * PI + (Math.floor(r / 0.98) % 2) * (PI / n);
      const q = alea(Math.round(r * 10) * 100 + k);
      b.cylindre([Math.sin(a) * r, 0.1 + q * 0.04, Math.cos(a) * r * 0.94], 0.46, 0.06, COUL.pave[Math.floor(q * 5) % 5], 6);
    }
  }
  // grandes dalles hors des pavés (damier doux)
  for (let x = -L_PLACE; x < L_PLACE; x += 6) for (let z = -L_PLACE; z < L_PLACE; z += 6) {
    if (Math.hypot(x + 3, z + 3) < 20) continue;
    bx(b, x + 0.12, x + 5.88, 0.12, 0.17, z + 0.12, z + 5.88, (Math.floor(x / 6) + Math.floor(z / 6)) % 2 ? "#8280A8" : "#7C789F");
  }

  // ---------------- statue : socle et bornes
  socle(b);
  bornes(b);

  // ---------------- banc face à la statue (dos tourné vers +z : le dossier est côté caméra par défaut)
  banc(b, BANC, PI);
  // petite corbeille à côté
  b.cylindre([-7.4, 0, 8.0], 0.55, 1.5, COUL.fer, 8, 0.65);

  // ---------------- réverbères
  const lamps: Array<[number, number, number]> = [
    [PANNEAU[0] - 3.2, PANNEAU[2], 0], [7.4, -4.0, 0], [-12, -1, 0], [12, -1, 0], [-16, 14, 0], [16, 14, 0], [0, -15, 0], [-8, -17, 0], [10, -17, 0],
  ];
  lamps.forEach(([x, z, ry]) => lampadaire(b, L, [x, 0, z], ry, d));

  // panneau de la règle : deux poteaux (la planche est dynamique, Decor)
  for (const s of [-1, 1]) bx(b, PANNEAU[0] + s * 2.4 - 0.12, PANNEAU[0] + s * 2.4 + 0.12, 0, PAN_HAUT + 3.7, PANNEAU[2] - 0.18, PANNEAU[2] + 0.02, COUL.fer);

  // ---------------- fontaine sèche, café (tables), mairie : marches
  fontaine(b, [-15.5, 0, -7.5]);
  tableCafe(b, 12.4, -20.0, 0.4);
  tableCafe(b, 18.2, -20.6, -0.3);
  tableCafe(b, 24.2, -20.0, 0.6);

  // ---------------- bâtiments autour de la place
  const N = -L_PLACE;
  const S = L_PLACE;
  maison(b, L, [-26, 0, N], 0, { w: 15, floors: 3, mur: COUL.mur[0], toit: COUL.toit[0], volet: COUL.volet[0], seed: 2, porteX: -3, lum: 0.45 }, d);
  maison(b, L, [-6, 0, N - 1], 0, { w: 24, floors: 3, mur: "#EBDDBC", toit: COUL.toit[1], volet: COUL.volet[3], seed: 5, porteX: 0, lum: 0.7, special: "mairie", d: 14 }, d);
  maison(b, L, [11, 0, N], 0, { w: 14, floors: 3, mur: COUL.mur[1], toit: COUL.toit[2], volet: COUL.volet[1], seed: 6, porteX: 3, lum: 0.4 }, d);
  maison(b, L, [26, 0, N], 0, { w: 15, floors: 3, mur: COUL.mur[2], toit: COUL.toit[3], volet: COUL.volet[2], seed: 8, porteX: 0, lum: 0.2, special: "cafe" }, d);
  // côté ouest (face à +x) et est (face à -x)
  [[-12, 0], [3, 1], [20, 2]].forEach(([z, k]) => maison(b, L, [-L_PLACE - 2, 0, z], PI / 2, { w: 14, floors: 3 - (k % 2), mur: COUL.mur[(k + 3) % 6], toit: COUL.toit[k % 4], volet: COUL.volet[(k + 2) % 5], seed: 20 + k, porteX: k % 2 ? 2 : -2, lum: 0.5 }, d));
  [[-14, 0], [2, 1], [18, 2]].forEach(([z, k]) => maison(b, L, [L_PLACE + 2, 0, z], -PI / 2, { w: 14, floors: 2 + (k % 2), mur: COUL.mur[(k + 4) % 6], toit: COUL.toit[(k + 1) % 4], volet: COUL.volet[(k + 1) % 5], seed: 30 + k, porteX: k % 2 ? -2 : 2, lum: 0.5 }, d));
  // côté sud (face à -z) : maison du narrateur au centre (balcon, fenêtres noires)
  maison(b, L, [-14, 0, S + 2], PI, { w: 15, floors: 2, mur: COUL.mur[4], toit: COUL.toit[2], volet: COUL.volet[4], seed: 41, porteX: 3, lum: 0.5 }, d);
  maison(b, L, [6, 0, S + 2], PI, { w: 13, floors: 2, mur: COUL.mur[1], toit: COUL.toit[0], volet: COUL.volet[0], seed: 44, porteX: 0, lum: 0.0, special: "maison" }, d);
  maison(b, L, [24, 0, S + 2], PI, { w: 15, floors: 3, mur: COUL.mur[5], toit: COUL.toit[1], volet: COUL.volet[2], seed: 47, porteX: -3, lum: 0.5 }, d);
  barriereBois(b, -3.4, 3.4, S + 2.0);

  // ---------------- platanes dorés
  const platanes: Array<[number, number, number]> = [[-18, -14, 5.2], [18, -12, 5.6], [-21, 6, 5.0], [21, 8, 5.4], [-9, 21, 5.2], [14, 20.5, 5.0], [-1, -21, 5.6], [0, 21, 4.8]];
  platanes.forEach(([x, z, h], i) => platane(b, [x, 0, z], h, 60 + i * 5, d));
  // quelques massifs fanés au pied des façades
  for (let k = 0; k < 10; k++) b.boule([-22 + k * 5, 0.6, N + 2.4], [1.3, 0.8, 1.0], k % 2 ? "#B7792E" : "#7E8E48", 0);

  // ---------------- tas de feuilles mortes (apparaissent soir après soir) autour du banc et du socle
  const bases: Array<[number, number]> = [[0, 4], [-3, 5], [3.5, 5.5], [1.6, 8.4], [-2, 8.4], [4.2, 3.4], [-4.6, 3.2], [6, 8], [-6.2, 7.2], [0.2, 2.9], [-1.8, 5.0], [2.4, 6.8]];
  bases.forEach(([x, z], i) => {
    for (let k = 0; k < 7; k++) d.tas.push([x + (alea(i * 20 + k) - 0.5) * 2.4, z + (alea(i * 20 + k + 9) - 0.5) * 2.0, i * 7 + k]);
  });
  d.tas.sort((a, c) => a[2] % 7 - c[2] % 7 || a[2] - c[2]); // les tas se remplissent partout, un peu à chaque soir

  // ---------------- collines violettes au loin
  for (let k = 0; k < 16; k++) {
    const a = k * 0.42 + 0.3;
    const r = 230 + alea(k + 3) * 70;
    b.boule([Math.sin(a) * r, 0, Math.cos(a) * r - 40], [80 + alea(k) * 60, 26 + alea(k + 1) * 28, 66 + alea(k + 2) * 50], ["#4B4472", "#564E7E", "#3F3A66", "#5B5486"][k % 4], 0, a);
  }

  // ====================================================================== MAIRIE (intérieur)
  const W = 13;
  const Dp = 10;
  const Hm = 10;
  // sol parquet : planches
  for (let k = 0; k < 26; k++) bx(bi, MA[0] - W + k, MA[0] - W + k + 0.96, 0, 0.12, MA[2] - Dp, MA[2] + 11, k % 2 ? "#B9814C" : "#B07A46");
  // tapis
  bx(bi, MA[0] - 6.5, MA[0] + 6.5, 0.12, 0.17, MA[2] - 7.4, MA[2] + 1.0, "#8E3A38");
  bx(bi, MA[0] - 6.1, MA[0] + 6.1, 0.17, 0.2, MA[2] - 7.0, MA[2] + 0.6, "#D6B26A");
  bx(bi, MA[0] - 5.8, MA[0] + 5.8, 0.2, 0.23, MA[2] - 6.7, MA[2] + 0.3, "#8E3A38");
  // mur du fond : lambris + plâtre, deux grandes fenêtres sur le couchant
  const fen: Trou[] = [[-9, -4.6, 3.6, 8.6], [4.6, 9, 3.6, 8.6]];
  bx(bi, MA[0] - W, MA[0] + W, 0.12, 3.4, MA[2] - Dp - 0.2, MA[2] - Dp + 0.3, "#7A4B2E");
  mur(bi, MA[0] - W, MA[0] + W, 3.4, Hm, MA[2] - Dp - 0.2, MA[2] - Dp + 0.3, "#EAD3A6", fen.map((t): Trou => [MA[0] + t[0], MA[0] + t[1], t[2], t[3]]));
  for (const t of fen) {
    const cx = MA[0] + (t[0] + t[1]) / 2;
    bx(bi, cx - 2.4, cx + 2.4, 3.4, 3.6, MA[2] - Dp - 0.2, MA[2] - Dp + 0.5, COUL.blanc);
    bx(bi, cx - 0.06, cx + 0.06, 3.6, 8.6, MA[2] - Dp + 0.0, MA[2] - Dp + 0.2, COUL.blanc);
    bx(bi, cx - 2.3, cx + 2.3, 6.05, 6.15, MA[2] - Dp + 0.0, MA[2] - Dp + 0.2, COUL.blanc);
    bx(bi, cx - 2.4, cx + 2.4, 8.6, 8.9, MA[2] - Dp - 0.2, MA[2] - Dp + 0.5, COUL.blanc);
    // rideaux de velours
    for (const s of [-1, 1]) bx(bi, cx + s * 2.7 - 0.35, cx + s * 2.7 + 0.35, 1.0, 9.0, MA[2] - Dp + 0.3, MA[2] - Dp + 0.7, "#7A2F3C", 0.95);
    bx(Li, cx - 2.2, cx + 2.2, 3.6, 8.6, MA[2] - Dp - 0.1, MA[2] - Dp + 0.0, "#FFE2A0", 1.0);
  }
  // murs latéraux, plafond
  for (const s of [-1, 1]) {
    bx(bi, MA[0] + s * W - (s > 0 ? 0.5 : 0), MA[0] + s * W + (s > 0 ? 0 : 0.5), 0.12, 3.4, MA[2] - Dp, MA[2] + 11, "#7A4B2E");
    bx(bi, MA[0] + s * W - (s > 0 ? 0.5 : 0), MA[0] + s * W + (s > 0 ? 0 : 0.5), 3.4, Hm, MA[2] - Dp, MA[2] + 11, "#E7CF9F");
  }
  bx(bi, MA[0] - W, MA[0] + W, Hm, Hm + 0.4, MA[2] - Dp, MA[2] + 11, "#F4E4BE");
  for (let k = -3; k <= 3; k++) bx(bi, MA[0] + k * 3.6 - 0.25, MA[0] + k * 3.6 + 0.25, Hm - 0.5, Hm, MA[2] - Dp, MA[2] + 11, "#7A4B2E");
  // tableaux aux murs
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) {
    const z = MA[2] - 6 + k * 5;
    const x = MA[0] + s * (W - 0.55);
    bx(bi, x - 0.1, x + 0.1, 4.8, 8.0, z - 1.3, z + 1.3, "#C99A52");
    bx(bi, x - 0.14, x + 0.14, 5.1, 7.7, z - 1.0, z + 1.0, ["#6E8A8C", "#B88E6A", "#8C7AA8"][k]);
  }
  // bureau du maire (grand, bois sombre) : plateau, flancs, registre ouvert, parchemin, encrier
  const bz = MA[2] - 6.2;
  bx(bi, MA[0] - 3.8, MA[0] + 3.8, 2.9, 3.15, bz - 1.5, bz + 1.5, "#5C3A22");
  for (const s of [-1, 1]) bx(bi, MA[0] + s * 3.5 - 0.25, MA[0] + s * 3.5 + 0.25, 0, 2.9, bz - 1.3, bz + 1.3, "#6B4428");
  bx(bi, MA[0] - 3.3, MA[0] + 3.3, 1.4, 2.9, bz - 1.35, bz - 1.25, "#6B4428");
  bx(bi, MA[0] - 3.5, MA[0] + 3.5, 3.15, 3.2, bz - 1.35, bz + 1.35, "#3E5A44"); // sous-main vert
  // registre (deux pages) à gauche du bureau
  bx(bi, MA[0] - 2.9, MA[0] - 0.7, 3.2, 3.32, bz - 0.7, bz + 0.6, "#4B2E1E");
  // encrier + plume
  bi.cylindre([MA[0] + 3.0, 3.2, bz - 0.8], 0.22, 0.32, "#20242C", 8);
  bi.boite([MA[0] + 3.16, 3.8, bz - 0.8], [0.04, 0.04, 1.3], "#F2EAD8", [0.6, 0.4, 0]);
  // bougeoir
  bi.cylindre([MA[0] - 3.1, 3.2, bz - 1.0], 0.3, 0.2, "#B8903C", 8);
  bi.cylindre([MA[0] - 3.1, 3.4, bz - 1.0], 0.1, 0.7, "#F4ECD8", 6);
  bx(Li, MA[0] - 3.17, MA[0] - 3.03, 4.1, 4.3, bz - 1.07, bz - 0.93, "#FFD27A", 1.0);
  d.lampesM.push([MA[0] - 3.1, 4.25, bz - 1.0]);
  // fauteuil derrière le bureau
  bx(bi, MA[0] - 1.1, MA[0] + 1.1, 1.3, 1.5, bz - 3.0, bz - 1.9, "#7A2F3C");
  bx(bi, MA[0] - 1.1, MA[0] + 1.1, 1.5, 3.9, bz - 3.1, bz - 2.9, "#7A2F3C");
  for (const s of [-1, 1]) for (const z of [-3.0, -1.9]) bx(bi, MA[0] + s * 1.0 - 0.08, MA[0] + s * 1.0 + 0.08, 0, 1.3, bz + z - 0.08, bz + z + 0.08, "#5C3A22");
  // chaises des conseillers : deux rangées de quatre, dos tournés vers la caméra (face au bureau)
  for (const z of [-2.6, 0.4]) for (const x of [-6.0, -2.0, 2.0, 6.0]) {
    const cx = MA[0] + x;
    const cz = MA[2] + z;
    bx(bi, cx - 0.75, cx + 0.75, 1.15, 1.32, cz - 0.7, cz + 0.7, "#8A5E3A");
    bx(bi, cx - 0.75, cx + 0.75, 1.32, 3.4, cz + 0.62, cz + 0.76, "#8A5E3A");
    for (const [a, c] of [[-0.65, -0.6], [0.65, -0.6], [-0.65, 0.6], [0.65, 0.6]]) bx(bi, cx + a - 0.06, cx + a + 0.06, 0, 1.15, cz + c - 0.06, cz + c + 0.06, "#6B4428");
  }
  // lustre
  bi.cylindre([MA[0], 7.4, MA[2] - 1], 0.5, 0.7, "#B8903C", 8, 1.4);
  bx(Li, MA[0] - 1.1, MA[0] + 1.1, 7.2, 7.4, MA[2] - 2.1, MA[2] + 0.1, "#FFE2A0", 1.0);
  d.lampesM.push([MA[0], 7.3, MA[2] - 1]);

  void Dp;
  return { ext: b.construire(), extL: L.construire(), intM: bi.construire(), intML: Li.construire(), donnees: d };
}

/** Position de l'horloge de la mairie (centre du cadran, monde) et du panneau « MAIRIE ». */
export const HORLOGE: V3 = [-6, 3 * FH + 1.2 + 3.5, -L_PLACE - 1 - 0.28];
export const ENSEIGNE_MAIRIE: V3 = [-6, 5.5, -L_PLACE - 1 + 1.72];
export const ENSEIGNE_CAFE: V3 = [26, 4.0, -L_PLACE + 4.5];

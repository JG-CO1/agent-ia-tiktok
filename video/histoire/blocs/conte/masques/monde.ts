/**
 * « Tout le monde porte un masque » — décors fixes en blocs (ombrage cuit par face), pastel inquiétant, fin de journée
 * magenta et turquoise. Quatre lieux éloignés les uns des autres (Decor n'affiche que celui où se trouve la caméra) :
 *   RUE      (0, 0, 0)      la grand-rue (axe z) : façades pastel, guirlandes, boulangerie à gauche, fleuriste à droite
 *   VITRINE  (500, 0, 0)    un tronçon de rue avec la grande vitrine d'une confiserie (le reflet de Léa)
 *   PLACE    (-500, 0, 0)   la place ronde, le grand miroir doré au centre
 *   RUELLE   (0, 0, 500)    ruelle étroite où Noé court vers la place
 * Le soleil bas vient du côté +z et +x : côté gauche de la rue en lumière chaude, côté droit dans l'ombre violette
 * (deux zones teintées différemment, plus des bandes d'ombre au sol).
 */
import { Batisseur, type V3 } from "../../geo";
import type * as THREE from "three";

export const RUE: V3 = [0, 0, 0];
export const VITRINE: V3 = [500, 0, 0];
export const PLACE: V3 = [-500, 0, 0];
export const RUELLE: V3 = [0, 0, 500];

const add = (o: V3, p: V3): V3 => [o[0] + p[0], o[1] + p[1], o[2] + p[2]];
export const V = (p: V3): V3 => add(VITRINE, p);
export const PL = (p: V3): V3 => add(PLACE, p);
export const RL = (p: V3): V3 => add(RUELLE, p);

export const PAL = {
  rose: "#F7A8C6",
  menthe: "#96E6CA",
  jaune: "#FFE28E",
  lavande: "#C9AEF4",
  corail: "#FF9E8E",
  ciel: "#A2D6F6",
  peche: "#FFCBA6",
  turquoise: "#28CCC2",
  magenta: "#E5329E",
  violet: "#7B4FD6",
  creme: "#FFF3E6",
};

/** Éclaircit (k > 0) ou assombrit (k < 0) une couleur « #rrggbb ». */
export function ton(hex: string, k: number): string {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(k >= 0 ? v + (255 - v) * k : v * (1 + k))));
  return "#" + [f((n >> 16) & 255), f((n >> 8) & 255), f(n & 255)].map((v) => v.toString(16).padStart(2, "0")).join("");
}

type Genre = "pignon" | "plat" | "gradin" | "tour";
export type Boutique = "boulangerie" | "fleurs" | "chapeaux" | "cafe" | "bonbons";
export type Lot = { z: number; w: number; et: number; c: string; toit: string; genre: Genre; accent: string; boutique?: Boutique; ouvert?: boolean };
export const hLot = (l: Lot) => 4.4 + 3.8 * (l.et - 1) + 0.4;
const PROF = 11;

/** Façades de gauche (en lumière) et de droite (dans l'ombre) de la grand-rue. */
export const LOTS_G: Lot[] = [
  { z: 76, w: 14, et: 3, c: PAL.rose, toit: PAL.violet, genre: "pignon", accent: PAL.turquoise },
  { z: 62, w: 14, et: 4, c: PAL.menthe, toit: PAL.magenta, genre: "plat", accent: PAL.magenta },
  { z: 48, w: 14, et: 3, c: PAL.jaune, toit: PAL.turquoise, genre: "gradin", accent: PAL.violet },
  { z: 34, w: 14, et: 4, c: PAL.lavande, toit: PAL.magenta, genre: "pignon", accent: PAL.turquoise },
  { z: 20, w: 14, et: 3, c: PAL.corail, toit: PAL.violet, genre: "plat", accent: PAL.menthe, boutique: "chapeaux" },
  { z: 6, w: 14, et: 3, c: PAL.peche, toit: PAL.turquoise, genre: "pignon", accent: PAL.magenta, boutique: "boulangerie", ouvert: true },
  { z: -8, w: 14, et: 4, c: PAL.ciel, toit: PAL.magenta, genre: "gradin", accent: PAL.corail },
  { z: -22, w: 14, et: 3, c: PAL.rose, toit: PAL.violet, genre: "pignon", accent: PAL.turquoise },
  { z: -36, w: 14, et: 4, c: PAL.menthe, toit: PAL.magenta, genre: "plat", accent: PAL.violet },
  { z: -50, w: 14, et: 3, c: PAL.jaune, toit: PAL.turquoise, genre: "tour", accent: PAL.magenta },
  { z: -64, w: 14, et: 4, c: PAL.lavande, toit: PAL.magenta, genre: "pignon", accent: PAL.menthe },
  { z: -78, w: 14, et: 3, c: PAL.corail, toit: PAL.violet, genre: "gradin", accent: PAL.turquoise },
];
export const LOTS_D: Lot[] = [
  { z: 76, w: 14, et: 4, c: PAL.ciel, toit: PAL.magenta, genre: "plat", accent: PAL.corail },
  { z: 62, w: 14, et: 3, c: PAL.jaune, toit: PAL.violet, genre: "pignon", accent: PAL.turquoise },
  { z: 48, w: 14, et: 4, c: PAL.rose, toit: PAL.turquoise, genre: "plat", accent: PAL.violet },
  { z: 34, w: 14, et: 3, c: PAL.menthe, toit: PAL.magenta, genre: "gradin", accent: PAL.magenta, boutique: "cafe" },
  { z: 20, w: 14, et: 4, c: PAL.lavande, toit: PAL.turquoise, genre: "pignon", accent: PAL.corail },
  { z: 6, w: 14, et: 3, c: PAL.corail, toit: PAL.violet, genre: "plat", accent: PAL.menthe, boutique: "fleurs" },
  { z: -8, w: 14, et: 4, c: PAL.peche, toit: PAL.magenta, genre: "pignon", accent: PAL.turquoise },
  { z: -22, w: 14, et: 3, c: PAL.menthe, toit: PAL.turquoise, genre: "tour", accent: PAL.violet },
  { z: -36, w: 14, et: 4, c: PAL.rose, toit: PAL.violet, genre: "gradin", accent: PAL.menthe },
  { z: -50, w: 14, et: 3, c: PAL.ciel, toit: PAL.magenta, genre: "pignon", accent: PAL.corail },
  { z: -64, w: 14, et: 4, c: PAL.jaune, toit: PAL.turquoise, genre: "plat", accent: PAL.magenta },
  { z: -78, w: 14, et: 3, c: PAL.lavande, toit: PAL.violet, genre: "pignon", accent: PAL.turquoise },
];
/** Vrai si le point (x, z) de la grand-rue est dans l'ombre portée par les façades de droite (soleil bas côté +z, +x). */
export function enOmbre(x: number, z: number): boolean {
  for (const l of LOTS_D) {
    if (Math.abs(z - l.z) > l.w / 2) continue;
    return x >= 9 - 0.62 * hLot(l);
  }
  return false;
}

// ------------------------------------------------------------------ Aides de construction
function dalle(b: Batisseur, x0: number, z0: number, x1: number, z1: number, y: number, c: string, lum = 1) {
  b.quad([x0, y, z0], [x0, y, z1], [x1, y, z1], [x1, y, z0], c, lum);
}
const VITRAGE = "#5FB4CC";
const FLEURS = ["#FF4FA3", "#FFD23F", "#FFFFFF", "#B06BFF", "#FF7A59"];

/** Fenêtre d'étage : encadrement blanc, vitre (sombre ou allumée), volets, jardinière fleurie. */
function fenetre(b: Batisseur, x: number, y: number, accent: string, allumee: boolean, k: number) {
  b.boite([x, y, 0.08], [2.2, 2.6, 0.16], "#FFF6EC");
  b.boite([x, y, 0.19], [1.74, 2.14, 0.08], allumee ? "#FFB259" : "#3A6684", undefined, allumee ? 1.55 : 1);
  b.boite([x, y, 0.24], [0.08, 2.14, 0.06], "#FFF6EC");
  b.boite([x, y + 0.2, 0.24], [1.74, 0.08, 0.06], "#FFF6EC");
  for (const s of [-1, 1]) b.boite([x + s * 1.45, y, 0.14], [0.62, 2.4, 0.1], accent);
  b.boite([x, y - 1.5, 0.46], [2.3, 0.32, 0.58], "#8A5A3A");
  for (let i = 0; i < 4; i++) b.boite([x - 0.8 + i * 0.53, y - 1.2, 0.5 + (i % 2) * 0.05], [0.34, 0.3 + (i % 2) * 0.12, 0.34], FLEURS[(i + k) % FLEURS.length]);
}

/** Toit selon le genre de la maison. */
function toit(b: Batisseur, l: Lot, h: number, d: number) {
  const w = l.w;
  if (l.genre === "pignon") {
    b.pignon([0, h, -d / 2], w + 0.5, 3.8, d + 0.5, l.toit);
    b.boite([0, h + 1.5, 0.35], [1.0, 1.0, 0.14], "#FFF6EC");
    b.boite([0, h + 1.5, 0.44], [0.72, 0.72, 0.06], "#3A6684");
  } else if (l.genre === "plat") {
    b.boite([0, h + 0.3, 0.12], [w + 0.3, 0.7, 0.55], ton(l.c, 0.45));
    b.boite([0, h + 0.1, -d / 2], [w, 0.3, d], ton(l.toit, -0.2));
    b.boite([w / 2 - 2.2, h + 1.6, -4], [1.1, 2.4, 1.1], l.toit);
    b.boite([-w / 2 + 3.4, h + 1.2, -6], [2.2, 1.6, 2.4], ton(l.c, -0.1));
  } else if (l.genre === "gradin") {
    const e = [[0.86, 1.4], [0.58, 1.4], [0.3, 1.4]];
    e.forEach(([k, hh], i) => {
      b.boite([0, h + 0.7 + i * 1.4, 0.0], [w * k, hh, 0.7], i % 2 ? ton(l.c, 0.3) : l.c);
      b.boite([0, h + 1.45 + i * 1.4, 0.0], [w * k + 0.3, 0.2, 0.9], PAL.creme);
    });
    b.boule([0, h + 5.2, 0], [0.6, 0.6, 0.6], l.toit, 1);
  } else {
    b.boite([0, h + 0.15, -d / 2], [w, 0.4, d], ton(l.toit, -0.2));
    b.boite([w / 2 - 2.4, h + 3.0, -2.2], [3.6, 6.0, 3.6], l.c);
    b.cone([w / 2 - 2.4, h + 6.0, -2.2], 3.0, 3.6, l.toit, 4, Math.PI / 4);
    b.boite([w / 2 - 2.4, h + 3.6, -0.3], [1.4, 1.8, 0.14], "#FFF6EC");
    b.boite([w / 2 - 2.4, h + 3.6, -0.22], [1.0, 1.4, 0.08], "#3A6684");
  }
}

/** Rez-de-chaussée : vitrine, porte, auvent rayé. */
function rdc(b: Batisseur, l: Lot) {
  const w = l.w;
  const vit = l.boutique === "boulangerie" ? "#FFB962" : l.boutique === "chapeaux" ? "#B58AE8" : VITRAGE;
  b.boite([-1.4, 2.25, 0.08], [w - 6.2, 2.8, 0.14], "#FFF6EC");
  b.boite([-1.4, 2.25, 0.17], [w - 6.8, 2.4, 0.08], vit, undefined, l.boutique ? 1.4 : 1);
  for (let i = -2; i <= 2; i++) b.boite([-1.4 + i * 1.7, 2.25, 0.24], [0.08, 2.4, 0.06], "#FFF6EC");
  b.boite([w / 2 - 2.0, 1.75, 0.1], [1.9, 3.5, 0.18], l.accent);
  b.boite([w / 2 - 2.0, 2.3, 0.2], [1.3, 1.6, 0.06], "#FFD9A0", undefined, 1.4);
  b.boite([w / 2 - 1.4, 1.5, 0.22], [0.14, 0.14, 0.12], "#FFE9A8", undefined, 1.8);
  // auvent rayé
  const n = 8;
  const lw = w - 5.2;
  for (let i = 0; i < n; i++) b.boite([-1.4 - lw / 2 + (i + 0.5) * (lw / n), 3.7, 1.15], [lw / n, 0.14, 2.4], i % 2 ? PAL.creme : l.accent, [0.28, 0, 0]);
  b.boite([-1.4, 4.3 - 0.35, 0.28], [lw, 0.28, 0.46], l.accent);
}

/** Une façade : corps, soubassement, étages, toit. `ry` oriente la façade (+z local = vers la rue). */
function facade(b: Batisseur, p: V3, ry: number, l: Lot) {
  const h = hLot(l);
  const d = PROF;
  b.dans(p, ry, () => {
    if (l.ouvert) {
      // rez-de-chaussée ouvert (étal) : corps à partir de l'étage, piliers, arrière-boutique chaude
      b.boite([0, 4.4 + (h - 4.4) / 2, -d / 2], [l.w, h - 4.4, d], l.c);
      for (const s of [-1, 1]) b.boite([s * (l.w / 2 - 0.7), 2.2, -0.6], [1.4, 4.4, 1.2], l.c);
      b.boite([0, 4.2, -0.6], [l.w, 0.6, 1.4], ton(l.c, -0.1));
      b.boite([0, 2.2, -7.5], [l.w, 4.4, 7], l.c);
      b.boite([0, 2.3, -3.95], [l.w - 2.4, 4.0, 0.12], ton(l.accent, 0.3));
      dalle(b, -l.w / 2 + 1.4, -3.9, l.w / 2 - 1.4, 0.4, 0.05, "#E9D2AE");
      // étagères de l'arrière-boutique : pains et baguettes
      for (let r = 0; r < 3; r++) {
        b.boite([0, 1.3 + r * 1.05, -3.4], [l.w - 3.2, 0.14, 0.9], "#8A5A3A");
        for (let i = 0; i < 12; i++) b.boite([-5.8 + i * 1.05, 1.62 + r * 1.05, -3.4], [0.52, 0.34, 0.5], i % 3 === 0 ? "#C9832F" : "#E2A857", [0, 0.2 * ((i + r) % 3 - 1), 0.15]);
      }
      // comptoir à l'avant, vitrine de gâteaux, paniers de baguettes
      b.boite([0, 0.55, -0.3], [l.w - 3.0, 1.1, 1.3], "#8A5A3A");
      b.boite([0, 1.15, -0.3], [l.w - 2.8, 0.14, 1.4], "#FFF6EC");
      for (let i = 0; i < 9; i++) b.boite([-5.0 + i * 1.25, 1.42, 0.0], [0.3, 0.46, 0.3], ["#F7A8C6", "#FFE28E", "#96E6CA", "#C9AEF4"][i % 4]);
      for (let i = 0; i < 5; i++) b.boite([2.6 + i * 0.28, 1.5, -0.6 - (i % 2) * 0.1], [0.2, 0.8, 0.2], "#DDA24F", [0.22 * (i - 2), 0, 0.12 * (i - 2)]);
      // auvent rayé turquoise et crème, large, sur piliers
      const n = 14;
      for (let i = 0; i < n; i++) b.boite([-l.w / 2 + 0.3 + (i + 0.5) * ((l.w - 0.6) / n), 4.0, 1.5], [(l.w - 0.6) / n, 0.14, 3.2], i % 2 ? PAL.creme : PAL.turquoise, [0.26, 0, 0]);
      b.boite([0, 3.3, 3.05], [l.w - 0.6, 0.26, 0.2], PAL.turquoise);
      for (let i = 0; i < 14; i++) b.boite([-l.w / 2 + 0.6 + i * 1.0, 3.04, 3.1], [0.34, 0.36, 0.06], i % 2 ? PAL.creme : PAL.turquoise);
    } else {
      b.boite([0, h / 2, -d / 2], [l.w, h, d], l.c);
      b.boite([0, 0.55, 0.1], [l.w, 1.1, 0.2], ton(l.c, -0.28));
      rdc(b, l);
    }
    // corniches
    b.boite([0, 4.4, 0.2], [l.w + 0.3, 0.3, 0.5], PAL.creme);
    b.boite([0, h - 0.15, 0.2], [l.w + 0.5, 0.36, 0.6], PAL.creme);
    // étages
    for (let f = 1; f < l.et; f++) {
      const y = 4.4 + 3.8 * (f - 1) + 2.2;
      for (let i = -1; i <= 1; i++) fenetre(b, i * 4.2, y, l.accent, (Math.abs(l.z) * 7 + f * 3 + i * 5) % 5 === 0, f + i + 3);
      if (f < l.et - 1) b.boite([0, 4.4 + 3.8 * f, 0.18], [l.w + 0.2, 0.18, 0.42], ton(l.c, 0.35));
    }
    toit(b, l, h, d);
  });
}

/** Guirlande de fanions tendue en travers de la rue (moitié `lado` : −1 = gauche, +1 = droite). */
function guirlande(b: Batisseur, z: number, y0: number, cote: -1 | 1, ox = 0) {
  const N = 12;
  const flag = ["#FF4FA3", "#28CCC2", "#FFD23F", "#7B4FD6", "#FF7A59"];
  const pt = (i: number): V3 => {
    const u = i / (2 * N);
    return [ox - 9 + 18 * u, y0 - 1.5 * Math.sin(Math.PI * u), z];
  };
  for (let i = 0; i < 2 * N; i++) {
    const a = pt(i);
    const c = pt(i + 1);
    if (((a[0] + c[0]) / 2 - ox) * cote < 0) continue;
    b.boite([(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2], [0.78, 0.05, 0.05], "#4A3566", [0, 0, Math.atan2(c[1] - a[1], c[0] - a[0])]);
    b.boite([a[0], a[1] - 0.34, a[2]], [0.34, 0.5, 0.05], flag[i % 5], [0, 0, 0.78], 1.35);
  }
}

function lampadaire(b: Batisseur, x: number, z: number, vers: -1 | 1) {
  b.boite([x, 0.35, z], [0.7, 0.7, 0.7], "#5A4378");
  b.cylindre([x, 0.5, z], 0.16, 6.4, "#4A3566", 8);
  b.boite([x + vers * 0.6, 6.8, z], [1.3, 0.14, 0.14], "#4A3566");
  b.boite([x + vers * 1.2, 6.5, z], [0.56, 0.7, 0.56], "#FFE9A8", undefined, 2.4);
  b.boite([x + vers * 1.2, 6.95, z], [0.74, 0.12, 0.74], "#4A3566");
}

function arbreCaisse(b: Batisseur, x: number, z: number) {
  b.boite([x, 0.5, z], [1.5, 1.0, 1.5], "#B0764A");
  b.boite([x, 0.46, z], [1.2, 1.0, 1.2], "#5A3A2A");
  b.boite([x, 1.8, z], [0.28, 1.8, 0.28], "#7A5030");
  b.boule([x, 3.5, z], [1.3, 1.3, 1.3], "#5BD39A", 1);
  b.boule([x + 0.4, 4.4, z - 0.2], [0.85, 0.85, 0.85], "#7BE6B0", 1);
}

function banc(b: Batisseur, x: number, z: number, ry: number) {
  b.dans([x, 0, z], ry, () => {
    b.boite([0, 0.9, 0], [3.2, 0.14, 1.0], "#C9833F");
    b.boite([0, 1.55, -0.45], [3.2, 0.8, 0.12], "#C9833F");
    for (const s of [-1, 1]) {
      b.boite([s * 1.4, 0.45, 0], [0.14, 0.9, 0.9], "#3A2A52");
      b.boite([s * 1.4, 1.2, -0.45], [0.14, 1.3, 0.14], "#3A2A52");
    }
  });
}

/** Seaux de fleurs, cageots, tables : décor de la devanture du fleuriste, du café. */
function fleuriste(b: Batisseur, x: number, z: number) {
  for (let i = 0; i < 6; i++) {
    const zz = z - 5.2 + i * 2.1;
    b.cylindre([x - 1.0, 0, zz], 0.55, 0.9, i % 2 ? "#28CCC2" : "#FF9E8E", 8);
    for (let k = 0; k < 4; k++) b.boule([x - 1.0 + (k - 1.5) * 0.28, 1.35 + (k % 2) * 0.2, zz + ((k * 5) % 3 - 1) * 0.2], [0.32, 0.32, 0.32], FLEURS[(i + k) % FLEURS.length], 1);
  }
  b.boite([x + 0.6, 0.45, z - 6.2], [1.0, 0.9, 1.0], "#B0764A");
  b.boite([x + 0.6, 0.45, z + 6.2], [1.0, 0.9, 1.0], "#B0764A");
}
function cafe(b: Batisseur, x: number, z: number) {
  const cols = [PAL.magenta, PAL.turquoise, PAL.corail];
  for (let i = 0; i < 3; i++) {
    const zz = z - 4.4 + i * 4.4;
    b.cylindre([x - 2.0, 0, zz], 0.1, 1.5, "#4A3566", 6);
    b.cylindre([x - 2.0, 1.4, zz], 0.8, 0.1, "#FFF6EC", 10);
    b.cylindre([x - 2.0, 0.0, zz], 0.5, 0.06, "#4A3566", 8);
    b.cylindre([x - 2.0, 0.0, zz], 0.04, 3.3, "#4A3566", 6);
    b.cone([x - 2.0, 3.0, zz], 2.2, 0.9, cols[i], 8);
    for (const s of [-1, 1]) b.boite([x - 2.0 + s * 1.1, 0.5, zz], [0.5, 0.9, 0.5], "#4A3566");
  }
}

/** Mairie de fond de rue : large, haute, tour d'horloge pastel. */
function mairie(b: Batisseur, z: number) {
  b.dans([0, 0, z], 0, () => {
    b.boite([0, 9, -7], [38, 18, 14], "#FFE9B8");
    b.boite([0, 0.6, 0.4], [40, 1.2, 2.2], "#EFD9A8");
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) {
      const x = s * (6 + k * 4.6);
      for (const y of [4.6, 11.4]) {
        b.boite([x, y, 0.1], [2.4, 3.6, 0.2], "#FFF6EC");
        b.boite([x, y, 0.2], [1.9, 3.1, 0.08], "#3A6684");
      }
    }
    b.boite([0, 18.4, -2], [40, 1.0, 12], "#EFD9A8");
    b.pignon([0, 18.9, -6], 38, 5.2, 12, PAL.magenta);
    b.boite([0, 14, -6], [8.4, 14, 8.4], "#FFE9B8");
    b.boite([0, 21, -6], [9.4, 1.0, 9.4], "#EFD9A8");
    b.cone([0, 21.5, -6], 6.6, 8.6, PAL.violet, 4, Math.PI / 4);
    b.boite([0, 17.6, -1.7], [5.6, 5.6, 0.22], "#FFF6EC");
    b.boite([0, 17.6, -1.55], [5.0, 5.0, 0.08], "#2B2146");
    b.boite([0, 17.9, -1.46], [0.18, 2.0, 0.06], "#FFE066", undefined, 1.4);
    b.boite([0.8, 17.6, -1.46], [1.5, 0.18, 0.06], "#FFE066", undefined, 1.4);
    b.boite([0, 5, 0.2], [5.4, 7.6, 0.3], PAL.turquoise);
    b.boite([0, 5, 0.38], [4.4, 6.6, 0.1], "#FFD9A0", undefined, 1.3);
  });
}

// ------------------------------------------------------------------ La grand-rue
/** Enseignes à poser (monde) : texte, fond, encre, centre, lacet, taille. */
export type Enseigne = { texte: string; fond: string; encre: string; p: V3; ry: number; w: number; h: number };
export const ENSEIGNES_RUE: Enseigne[] = [
  { texte: "BOULANGERIE", fond: PAL.magenta, encre: "#FFFFFF", p: [-9 + 0.5, 4.95, 6], ry: Math.PI / 2, w: 8, h: 1.6 },
  { texte: "CHAPEAUX", fond: PAL.violet, encre: "#FFE066", p: [-9 + 0.5, 4.95, 20], ry: Math.PI / 2, w: 6.4, h: 1.5 },
  { texte: "FLEURS", fond: PAL.turquoise, encre: "#FFFFFF", p: [9 - 0.5, 4.95, 6], ry: -Math.PI / 2, w: 5.4, h: 1.5 },
  { texte: "CAFÉ", fond: PAL.corail, encre: "#2B2146", p: [9 - 0.5, 4.95, 34], ry: -Math.PI / 2, w: 4.6, h: 1.5 },
];
export const GUIRLANDES_Z = [66, 52, 38, 24, 10, -4, -20, -36, -52, -68];

export function construireRue() {
  const chaud = new Batisseur();
  const froid = new Batisseur();
  // sol : chaussée en pavés (carreaux clairs/foncés), trottoirs, bordures
  const z0 = -86;
  const z1 = 86;
  chaud.boite([0, -0.1, (z0 + z1) / 2], [18.4, 0.2, z1 - z0], "#B88CA6");
  for (let k = 0, z = z0; z < z1; z += 1.5, k++) {
    for (let i = 0; i < 8; i++) {
      const x = -6 + i * 1.5;
      dalle(chaud, x + 0.05, z + 0.05, x + 1.45, z + 1.45, 0.02, (i + k) % 2 ? "#EBC6D4" : "#DDB0C4");
    }
  }
  for (const s of [-1, 1]) {
    const b = s < 0 ? chaud : froid;
    b.boite([s * 7.6, 0.0, (z0 + z1) / 2], [3.0, 0.06, z1 - z0], "#F4DCE0");
    dalle(b, s * 6.05 - 0.15, z0, s * 6.05 + 0.15, z1, 0.05, "#CFA7BA");
    for (let z = z0; z < z1; z += 3) dalle(b, s * 7.6 - 1.45, z + 0.06, s * 7.6 + 1.45, z + 2.94, 0.04, Math.round(z / 3) % 2 ? "#FBE8EA" : "#EED2DA");
  }
  // façades
  for (const l of LOTS_G) facade(chaud, [-9, 0, l.z], Math.PI / 2, l);
  for (const l of LOTS_D) facade(froid, [9, 0, l.z], -Math.PI / 2, l);
  // arrière-plan : seconde rangée plus haute, vue au loin par-dessus les toits
  const fond = [PAL.rose, PAL.menthe, PAL.lavande, PAL.jaune, PAL.ciel, PAL.corail];
  for (let i = 0; i < 14; i++) {
    const z = 90 - i * 16;
    chaud.boite([-31, 11 + (i % 3) * 3, z], [16, 22 + (i % 3) * 6, 14], ton(fond[i % 6], -0.12));
    froid.boite([31, 12 + ((i + 1) % 3) * 3, z], [16, 24 + ((i + 1) % 3) * 6, 14], ton(fond[(i + 2) % 6], -0.12));
  }
  // mairie de fond de rue et sa place
  mairie(chaud, -100);
  chaud.boite([0, -0.1, -100], [60, 0.2, 40], "#B88CA6");
  // mobilier urbain
  for (let z = 80; z > -90; z -= 16) {
    lampadaire(chaud, -6.4, z, 1);
    lampadaire(froid, 6.4, z - 8, -1);
  }
  banc(chaud, -7.6, -6, Math.PI / 2);
  banc(chaud, -7.6, -30, Math.PI / 2);
  banc(froid, 7.6, 18, -Math.PI / 2);
  for (const z of [56, 26, -14, -42, -62]) arbreCaisse(chaud, -7.2, z);
  for (const z of [70, 44, -2, -30, -52, -72]) arbreCaisse(froid, 7.2, z);
  fleuriste(froid, 7.7, 6);
  cafe(froid, 7.9, 34);
  // guirlandes
  for (const z of GUIRLANDES_Z) {
    guirlande(chaud, z, 9.9, -1, 0);
    guirlande(froid, z, 9.9, 1, 0);
  }
  // ombres portées par les façades de droite sur la chaussée et le trottoir (géométrie à part, posée en voile violet translucide)
  const ombre = new Batisseur();
  for (const l of LOTS_D) dalle(ombre, 9 - 0.62 * hLot(l), l.z - l.w / 2, 9, l.z + l.w / 2, 0.06, "#FFFFFF");
  // reflets de soleil au sol (taches chaudes sur la chaussée côté gauche)
  return { chaud: chaud.construire(), froid: froid.construire(), ombre: ombre.construire() };
}

// ------------------------------------------------------------------ La vitrine
/** Plan de la vitre (x monde), centre, largeur, hauteur : le reflet est calculé par symétrie par rapport à x = VIT.x. */
export const VIT = { x: VITRINE[0] - 9 + 0.12, y0: 0.55, y1: 4.05, z0: -10.5, z1: 10.5 };
export const ENSEIGNES_VIT: Enseigne[] = [{ texte: "BONBONS", fond: PAL.magenta, encre: "#FFFFFF", p: V([-9 + 0.5, 5.15, 0]), ry: Math.PI / 2, w: 9.5, h: 1.8 }];
export function construireVitrine() {
  const chaud = new Batisseur();
  const froid = new Batisseur();
  const O = VITRINE;
  const zl0 = -50;
  const zl1 = 50;
  chaud.boite([O[0], -0.1, 0], [18.4, 0.2, zl1 - zl0], "#B88CA6");
  for (let k = 0, z = zl0; z < zl1; z += 1.5, k++) {
    for (let i = 0; i < 8; i++) {
      const x = O[0] - 6 + i * 1.5;
      dalle(chaud, x + 0.05, z + 0.05, x + 1.45, z + 1.45, 0.02, (i + k) % 2 ? "#EBC6D4" : "#DDB0C4");
    }
  }
  for (const s of [-1, 1]) {
    const b = s < 0 ? chaud : froid;
    b.boite([O[0] + s * 7.6, 0.0, 0], [3.0, 0.06, zl1 - zl0], "#F4DCE0");
    dalle(b, O[0] + s * 6.05 - 0.15, zl0, O[0] + s * 6.05 + 0.15, zl1, 0.05, "#CFA7BA");
    for (let z = zl0; z < zl1; z += 3) dalle(b, O[0] + s * 7.6 - 1.45, z + 0.06, O[0] + s * 7.6 + 1.45, z + 2.94, 0.04, Math.round(z / 3) % 2 ? "#FBE8EA" : "#EED2DA");
  }
  // la confiserie : grande vitrine (le verre est dessiné dans Decor), intérieur sombre et sucré
  chaud.dans([O[0] - 9, 0, 0], Math.PI / 2, () => {
    const w = 22;
    const h = 11.6;
    const d = 11;
    // corps au-dessus et de part et d'autre de la vitrine
    b4(chaud, [0, (4.4 + h) / 2 + 0.1, -d / 2], [w, h - 4.4, d], PAL.rose);
    for (const s of [-1, 1]) chaud.boite([s * (w / 2 - 0.9), 2.25, -d / 2], [1.8, 4.5, d], PAL.rose);
    chaud.boite([0, 0.5, -0.2], [w - 3.6, 1.0, 0.7], ton(PAL.rose, -0.3));
    chaud.boite([0, 4.25, -0.1], [w - 3.6, 0.7, 0.5], PAL.creme);
    // cadre blanc de la vitrine + montants
    chaud.boite([0, 1.0, 0.1], [w - 3.2, 0.24, 0.24], "#FFF6EC");
    chaud.boite([0, 4.1, 0.1], [w - 3.2, 0.24, 0.24], "#FFF6EC");
    for (const x of [-9.4, -3.2, 3.2, 9.4]) chaud.boite([x, 2.55, 0.1], [0.28, 3.3, 0.24], "#FFF6EC");
    // intérieur : sol, fond, étagères, bocaux, plafonnier
    dalle(chaud, -w / 2 + 1.8, -d + 0.6, w / 2 - 1.8, 0, 0.05, "#7A5090");
    chaud.boite([0, 2.2, -d + 0.5], [w - 3.6, 4.4, 0.4], "#6A3F86");
    chaud.boite([0, 4.5, -d / 2], [w - 3.6, 0.3, d], "#4A2C66");
    for (const s of [-1, 1]) chaud.boite([s * (w / 2 - 1.9), 2.2, -d / 2], [0.3, 4.4, d], "#5A3578");
    for (let r = 0; r < 4; r++) {
      chaud.boite([0, 1.0 + r * 0.95, -d + 1.3], [w - 4.2, 0.12, 1.0], "#F4DCE0");
      for (let i = 0; i < 14; i++) chaud.boite([-8.6 + i * 1.32, 1.4 + r * 0.95, -d + 1.3], [0.7, 0.62, 0.7], [PAL.magenta, PAL.turquoise, PAL.jaune, PAL.menthe, PAL.lavande][(i + r) % 5], undefined, 1.25);
    }
    chaud.boite([0, 0.6, -d / 2 - 0.5], [w - 8, 1.2, 1.4], "#F4DCE0");
    for (let i = 0; i < 6; i++) chaud.boite([-6 + i * 2.4, 1.45, -d / 2 - 0.5], [0.7, 0.5, 0.7], [PAL.magenta, PAL.turquoise, PAL.jaune][i % 3], undefined, 1.3);
    // étage et toit
    for (let f = 1; f < 3; f++) {
      const y = 4.4 + 3.8 * (f - 1) + 2.2;
      for (let i = -2; i <= 2; i++) fenetre(chaud, i * 4.2, y, PAL.turquoise, (f + i) % 2 === 0, f + i + 2);
    }
    chaud.boite([0, 4.4, 0.2], [w + 0.3, 0.3, 0.5], PAL.creme);
    chaud.boite([0, h - 0.15, 0.2], [w + 0.5, 0.36, 0.6], PAL.creme);
    chaud.pignon([0, h, -d / 2], w + 0.5, 3.8, d + 0.5, PAL.violet);
    // auvent
    for (let i = 0; i < 16; i++) chaud.boite([-w / 2 + 1.6 + (i + 0.5) * ((w - 3.2) / 16), 3.95, 1.15], [(w - 3.2) / 16, 0.14, 2.4], i % 2 ? PAL.creme : PAL.magenta, [0.26, 0, 0]);
  });
  // façades voisines
  const voisines: Lot[] = [
    { z: -23, w: 14, et: 4, c: PAL.menthe, toit: PAL.magenta, genre: "plat", accent: PAL.violet },
    { z: -37, w: 14, et: 3, c: PAL.jaune, toit: PAL.turquoise, genre: "pignon", accent: PAL.magenta },
    { z: 23, w: 14, et: 3, c: PAL.lavande, toit: PAL.magenta, genre: "pignon", accent: PAL.turquoise },
    { z: 37, w: 14, et: 4, c: PAL.corail, toit: PAL.violet, genre: "gradin", accent: PAL.menthe },
  ];
  for (const l of voisines) facade(chaud, [O[0] - 9, 0, l.z], Math.PI / 2, l);
  const droite: Lot[] = [
    { z: -30, w: 16, et: 4, c: PAL.ciel, toit: PAL.magenta, genre: "pignon", accent: PAL.corail },
    { z: -14, w: 16, et: 3, c: PAL.peche, toit: PAL.violet, genre: "plat", accent: PAL.turquoise },
    { z: 2, w: 16, et: 4, c: PAL.menthe, toit: PAL.turquoise, genre: "gradin", accent: PAL.magenta },
    { z: 18, w: 16, et: 3, c: PAL.rose, toit: PAL.violet, genre: "pignon", accent: PAL.turquoise },
    { z: 34, w: 16, et: 4, c: PAL.jaune, toit: PAL.magenta, genre: "plat", accent: PAL.violet },
  ];
  for (const l of droite) facade(froid, [O[0] + 9, 0, l.z], -Math.PI / 2, l);
  // fermeture de la rue aux deux bouts
  chaud.boite([O[0], 9, -52], [30, 18, 6], PAL.lavande);
  chaud.boite([O[0], 9, 52], [30, 18, 6], PAL.corail);
  for (const z of [-46, 46, -20, 20, 0]) {
    guirlande(chaud, z, 9.9, -1, O[0]);
    guirlande(froid, z, 9.9, 1, O[0]);
  }
  for (const z of [-40, -20, 20, 40]) {
    lampadaire(chaud, O[0] - 6.4, z, 1);
    lampadaire(froid, O[0] + 6.4, z + 10, -1);
  }
  // arrière-plan haut
  for (let i = 0; i < 6; i++) {
    chaud.boite([O[0] - 31, 12 + (i % 3) * 3, -40 + i * 16], [16, 24 + (i % 3) * 6, 14], ton([PAL.rose, PAL.ciel, PAL.menthe][i % 3], -0.12));
    froid.boite([O[0] + 31, 12 + (i % 3) * 3, -40 + i * 16], [16, 24 + (i % 3) * 6, 14], ton([PAL.jaune, PAL.lavande, PAL.corail][i % 3], -0.12));
  }
  const ombre = new Batisseur();
  for (const l of droite) dalle(ombre, O[0] + 9 - 0.62 * hLot(l), l.z - l.w / 2, O[0] + 9, l.z + l.w / 2, 0.06, "#FFFFFF");
  return { chaud: chaud.construire(), froid: froid.construire(), ombre: ombre.construire() };
}
function b4(b: Batisseur, p: V3, s: V3, c: string) {
  b.boite(p, s, c);
}

// ------------------------------------------------------------------ La place et le grand miroir
export const MIROIR = { x: PLACE[0], z: PLACE[2], l: 7.4, y0: 0.6, y1: 10.2, prof: 9 };
export function construirePlace() {
  const b = new Batisseur();
  const O = PLACE;
  const c: V3 = O;
  b.disque([O[0], -0.05, O[2]], 58, "#B88CA6", 56);
  // pavage en anneaux concentriques
  const bagues: Array<[number, number, string]> = [[8, 12, "#E9C3D2"], [14, 18, "#DDB0C4"], [20, 24, "#EDC9D6"], [26, 29, "#D6A5BB"], [31, 35, "#E9C3D2"], [37, 40, "#DDB0C4"]];
  bagues.forEach(([r0, r1, col], i) => b.anneau(c, r0, r1, 0.02 + i * 0.001, col, col, 0, 56));
  // rayons clairs
  for (let a = 0; a < 16; a++) {
    const t = (a / 16) * Math.PI * 2;
    b.boite([O[0] + Math.sin(t) * 26, 0.035, O[2] + Math.cos(t) * 26], [1.1, 0.02, 40], "#F7DCE4", [0, t, 0]);
  }
  // ceinture de bâtiments autour de la place (ouverture côté +z : la ruelle et la grand-rue)
  const N = 16;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2;
    if (Math.min(a, Math.PI * 2 - a) < 0.2) continue;
    const R = 50;
    const lot: Lot = { z: 0, w: 20, et: 3 + (i % 3), c: [PAL.rose, PAL.menthe, PAL.jaune, PAL.lavande, PAL.corail, PAL.ciel, PAL.peche][i % 7], toit: [PAL.violet, PAL.magenta, PAL.turquoise][i % 3], genre: (["pignon", "plat", "gradin", "tour"] as const)[i % 4], accent: [PAL.turquoise, PAL.magenta, PAL.violet, PAL.menthe][i % 4] };
    facade(b, [O[0] + Math.sin(a) * R, 0, O[2] + Math.cos(a) * R], a + Math.PI, lot);
  }
  // lampadaires et arbres en caisse sur le pourtour, guirlandes tendues au centre
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + 0.26;
    if (Math.min(a % (Math.PI * 2), Math.PI * 2 - (a % (Math.PI * 2))) < 0.3) continue;
    const x = O[0] + Math.sin(a) * 42;
    const z = O[2] + Math.cos(a) * 42;
    b.cylindre([x, 0.3, z], 0.17, 6.4, "#4A3566", 8);
    b.boite([x, 0.15, z], [0.8, 0.3, 0.8], "#5A4378");
    b.boite([x, 6.8, z], [0.7, 0.8, 0.7], "#FFE9A8", undefined, 2.4);
    b.boite([x, 7.3, z], [0.9, 0.12, 0.9], "#4A3566");
    if (i % 2) arbreCaisse(b, O[0] + Math.sin(a + 0.12) * 40, O[2] + Math.cos(a + 0.12) * 40);
  }
  // le grand miroir : cadre doré, fronton, socle, alcôve profonde (le reflet y est dessiné dans Decor)
  const m = MIROIR;
  const or = "#E8B24A";
  const orC = "#FFD87A";
  b.dans([m.x, 0, m.z], 0, () => {
    const L = m.l;
    // montants et traverses
    for (const s of [-1, 1]) {
      b.boite([s * (L / 2 + 0.55), (m.y0 + m.y1) / 2 + 0.1, 0.1], [1.1, m.y1 - m.y0 + 1.6, 1.2], or);
      b.boite([s * (L / 2 + 0.05), (m.y0 + m.y1) / 2 + 0.1, 0.55], [0.22, m.y1 - m.y0 + 0.4, 0.3], orC, undefined, 1.25);
      b.boite([s * (L / 2 + 1.25), (m.y0 + m.y1) / 2, 0.1], [0.35, m.y1 - m.y0 - 0.4, 0.8], ton(or, -0.15));
      for (let k = 0; k < 5; k++) b.boule([s * (L / 2 + 0.55), m.y0 + 1.3 + k * 2.0, 0.78], [0.38, 0.38, 0.38], orC, 1);
    }
    b.boite([0, m.y1 + 0.5, 0.1], [L + 2.4, 1.2, 1.2], or);
    b.boite([0, m.y0 - 0.4, 0.2], [L + 2.4, 1.1, 1.5], or);
    b.boite([0, m.y0 - 0.45, 0.2], [L + 3.0, 0.5, 2.2], "#EFD9A8");
    b.boite([0, 0.15, 0.4], [L + 3.6, 0.3, 3.2], "#EFD9A8");
    // fronton orné
    b.boite([0, m.y1 + 1.5, 0.1], [L - 1.4, 1.0, 1.0], or);
    b.boite([0, m.y1 + 2.4, 0.1], [L - 3.6, 0.9, 0.9], or);
    b.boule([0, m.y1 + 3.4, 0.1], [1.0, 1.0, 1.0], orC, 1);
    b.cone([0, m.y1 + 1.0, 0.1], 1.9, 3.6, or, 4, Math.PI / 4);
    for (const s of [-1, 1]) b.boule([s * (L / 2 + 0.55), m.y1 + 1.4, 0.4], [0.7, 0.7, 0.7], orC, 1);
    // alcôve : fond, côtés, plafond, sol
    b.boite([0, (m.y0 + m.y1) / 2, -m.prof], [L + 2.2, m.y1 - m.y0 + 1.4, 0.5], "#3A2860");
    for (const s of [-1, 1]) b.boite([s * (L / 2 + 0.05), (m.y0 + m.y1) / 2 + 0.2, -m.prof / 2], [0.4, m.y1 - m.y0 + 1.2, m.prof], "#2E2050");
    b.boite([0, m.y1 + 0.1, -m.prof / 2], [L + 0.4, 0.5, m.prof], "#4A3678");
    dalle(b, -L / 2, -m.prof, L / 2, 0.0, 0.03, "#A67E9E");
    for (let k = 0; k < 6; k++) dalle(b, -L / 2 + 0.1, -m.prof + k * 1.55, L / 2 - 0.1, -m.prof + k * 1.55 + 0.75, 0.04, "#C79DB3");
  });
  return { place: b.construire() };
}

// ------------------------------------------------------------------ La ruelle
export const RUELLE_L = { z0: RUELLE[2] - 46, z1: RUELLE[2] + 46, l: 3.4 };
export function construireRuelle() {
  const b = new Batisseur();
  const O = RUELLE;
  b.boite([O[0], -0.1, O[2]], [10, 0.2, 100], "#9A748E");
  for (let k = 0, z = O[2] - 50; z < O[2] + 50; z += 1.2, k++) for (let i = 0; i < 6; i++) dalle(b, O[0] - 3.6 + i * 1.2 + 0.04, z + 0.04, O[0] - 3.6 + (i + 1) * 1.2 - 0.04, z + 1.16, 0.02, (i + k) % 2 ? "#C79DB3" : "#B58AA3");
  const cols = [PAL.rose, PAL.menthe, PAL.jaune, PAL.lavande, PAL.corail, PAL.ciel, PAL.peche];
  for (const s of [-1, 1]) {
    for (let i = 0; i < 7; i++) {
      const z = O[2] + 44 - i * 14.5;
      const l: Lot = { z, w: 14.5, et: 4, c: cols[(i + (s > 0 ? 3 : 0)) % 7], toit: [PAL.violet, PAL.magenta, PAL.turquoise][i % 3], genre: (["pignon", "plat", "gradin"] as const)[(i + (s > 0 ? 1 : 0)) % 3], accent: [PAL.turquoise, PAL.magenta, PAL.violet][i % 3] };
      facade(b, [O[0] + s * 5.0, 0, z], s < 0 ? Math.PI / 2 : -Math.PI / 2, l);
    }
  }
  // cordes à linge et fanions en travers de la ruelle
  for (let z = O[2] + 40; z > O[2] - 44; z -= 8) {
    for (let i = 0; i < 10; i++) {
      const x = O[0] - 5 + i * 1.11;
      b.boite([x, 9.2 - 0.9 * Math.sin((i / 9) * Math.PI), z], [0.5, 0.05, 0.05], "#4A3566");
      b.boite([x, 8.85 - 0.9 * Math.sin((i / 9) * Math.PI), z], [0.34, 0.5, 0.05], ["#FF4FA3", "#28CCC2", "#FFD23F", "#7B4FD6", "#FF7A59"][i % 5], [0, 0, 0.78], 1.3);
    }
  }
  // lanternes accrochées aux murs
  for (let z = O[2] + 40; z > O[2] - 44; z -= 12) for (const s of [-1, 1]) b.boite([O[0] + s * 4.5, 4.4, z], [0.5, 0.7, 0.5], "#FFE9A8", undefined, 2.4);
  return { ruelle: b.construire() };
}

export type ZonesMasques = { rue: { chaud: THREE.BufferGeometry; froid: THREE.BufferGeometry; ombre: THREE.BufferGeometry }; vit: { chaud: THREE.BufferGeometry; froid: THREE.BufferGeometry; ombre: THREE.BufferGeometry }; place: THREE.BufferGeometry; ruelle: THREE.BufferGeometry };
export function construireMasques(): ZonesMasques {
  return { rue: construireRue(), vit: construireVitrine(), place: construirePlace().place, ruelle: construireRuelle().ruelle };
}

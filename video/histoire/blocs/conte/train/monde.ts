/**
 * « Dans ce train de nuit… » — la géométrie du monde (sans React).
 * LA VOITURE COUCHETTES (x de 0 à 70,4 ; le train roule vers +x) : couloir étroit en bois chaud le long de la paroi des fenêtres (z de -1,6 à 1,6, fenêtres côté +z),
 * neuf compartiments alignés derrière une cloison vitrée (z de -2,0 à -8,2), portes coulissantes numérotées. Chaque compartiment : deux couchettes superposées contre le fond
 * (bas = vide, fait avec soin : oreiller, couverture pliée, pain au chocolat ; haut = voyageur endormi), une fenêtre au fond, une petite table.
 * Le fond des compartiments est un quad à face unique : vu de l'extérieur (z < -8,6) il disparaît, ce qui donne la vue « maison de poupée » de l'ouverture.
 * Repère : x vers l'avant du train, z vers les fenêtres du couloir (+z), y vers le haut. Les décors défilent (bandes qui se répètent), le train, lui, ne bouge pas.
 * DIORAMA éloigné : le quai de la gare du bébé (souvenir, il y a vingt-cinq ans), à x = -600.
 */
import * as THREE from "three";
import { Batisseur, type V3 } from "../../geo";
import { alea } from "../../maths";

export const PI = Math.PI;
export const CW = 6.4;
export const XC0 = 6.0;
export const NC = 9;
export const LONG = XC0 + NC * CW + 6.8;
export const ZW = 1.6;
export const ZP = -1.6;
export const ZB = -8.2;
export const HT = 7.2;
export const Z_CENTRE = -3.3;
export const BAS_Y = 1.3;
export const HAUT_Y = 4.2;
export const SILL_Y = 1.85;
export const GY = -2.4;
export const LS = 96;
export const PAS_VOITURE = 72;

export const cc = (i: number) => XC0 + (i - 0.5) * CW;
export const xk = (k: number) => XC0 + k * CW;
export const xPorte = (i: number) => cc(i) + 1.5;
/** Position sur la couchette basse du compartiment i : dx le long de la couchette (0 = centre du compartiment), z vers le fond. */
export const bas = (i: number, dx: number, y = BAS_Y, z = -7.55): V3 => [cc(i) + dx, y, z];

export const FB: V3 = [-600, 0, 0];
export const fb = (x: number, y: number, z: number): V3 => [FB[0] + x, y, FB[2] + z];
export type Lieu = "voiture" | "souvenir";
export const lieuDe = (c: V3): Lieu => (c[0] < -300 ? "souvenir" : "voiture");

// Objets repères du compartiment 9
export const C9 = {
  oreiller: bas(9, -2.5),
  carte: bas(9, -2.15, BAS_Y + 0.02, -7.95),
  couverture: bas(9, -0.85, BAS_Y),
  pain: bas(9, -1.2, BAS_Y + 0.43, -7.82),
  moufleA: bas(9, -0.85, BAS_Y + 0.56, -7.5),
  moufleB: bas(9, -0.3, BAS_Y + 0.56, -7.5),
  homme: [cc(9) - 1.55, HAUT_Y, -7.45] as V3,
  noeAssis: [cc(9) + 0.15, BAS_Y, -7.3] as V3,
};
/** La valise du quai du souvenir : paquet posé sur le banc. */
export const PAQUET: V3 = fb(0.7, 1.45, 4.3);

// ------------------------------------------------------------------ Aides
/** Quad vertical (dans un plan z = cste), normal vers +z (dir = 1) ou -z (dir = -1) : face unique. */
function murZ(b: Batisseur, x0: number, x1: number, y0: number, y1: number, z: number, couleur: string, dir: 1 | -1 = 1) {
  if (dir === 1) b.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], couleur);
  else b.quad([x1, y0, z], [x0, y0, z], [x0, y1, z], [x1, y1, z], couleur);
}
const PEAUX = ["#F2C9A5", "#E8B48C", "#D4A074", "#C08A5E", "#F6D0AE"];
const CHEVEUX = ["#2A1D14", "#5A3A22", "#8B5A36", "#1E1612", "#C98A3E"];
const COUV = ["#7A3A3A", "#3A5A7A", "#5A7A4A", "#8A6A3A", "#6A4A7A", "#3A6A6A", "#7A5A4A", "#4A5A8A"];

export type Voiture = { int: THREE.BufferGeometry; lum: THREE.BufferGeometry; coque: THREE.BufferGeometry; verre: THREE.BufferGeometry };

/** Une couchette basse « vide, faite avec soin » : oreiller, couverture pliée, drap, pain au chocolat. `dyn` : sans couverture ni pain (animés par le décor). */
function articlesBas(b: Batisseur, i: number, o: { couverture: boolean; pain: boolean }) {
  b.boite(bas(i, -2.5, BAS_Y + 0.12), [0.85, 0.2, 0.85], "#F4EEDC");
  if (o.couverture) {
    b.boite(bas(i, -0.85, BAS_Y + 0.14), [1.4, 0.26, 0.95], "#5F7096");
    b.boite(bas(i, -0.85, BAS_Y + 0.32), [1.36, 0.12, 0.92], "#6E80A8");
    b.boite(bas(i, -0.85, BAS_Y + 0.4), [1.3, 0.05, 0.9], "#F0E8D4");
  }
  if (o.pain) pain(b, bas(i, -1.2, BAS_Y + 0.46));
}
/** Un pain au chocolat : brioche dorée, deux barres de chocolat. `p` = dessus de la couverture. */
export function pain(b: Batisseur, p: V3, ry = 0) {
  b.dans(p, ry, () => {
    b.boite([0, 0.12, 0], [0.7, 0.24, 0.42], "#D9983E");
    b.boite([0, 0.26, 0], [0.62, 0.08, 0.34], "#E8AE52");
    b.boite([0, 0.31, -0.08], [0.5, 0.04, 0.07], "#4A2A18");
    b.boite([0, 0.31, 0.08], [0.5, 0.04, 0.07], "#4A2A18");
    b.boite([-0.36, 0.1, 0], [0.06, 0.18, 0.34], "#C9842E");
    b.boite([0.36, 0.1, 0], [0.06, 0.18, 0.34], "#C9842E");
  });
}

function couchettes(b: Batisseur, l: Batisseur, i: number) {
  const X = cc(i);
  const x0 = X - 2.95;
  const x1 = X + 0.65;
  const xm = (x0 + x1) / 2;
  const L = x1 - x0;
  // montants avant et rail
  for (const x of [x0 + 0.08, x1 - 0.08]) b.boite([x, 2.5, -6.95], [0.16, 5.0, 0.16], "#5A3A22");
  // couchette basse : cadre + matelas
  b.boite([xm, 0.78, -7.55], [L, 0.46, 1.3], "#6E4426");
  b.boite([xm, 1.15, -7.55], [L - 0.1, 0.3, 1.2], "#D8CDB0");
  // couchette haute
  b.boite([xm, 3.68, -7.55], [L, 0.46, 1.3], "#6E4426");
  b.boite([xm, HAUT_Y - 0.15, -7.55], [L - 0.1, 0.3, 1.2], "#D8CDB0");
  if (i !== 9) b.boite([xm, HAUT_Y + 0.55, -6.97], [L, 0.1, 0.1], "#5A3A22");
  // échelle
  for (const x of [X + 0.85, X + 1.07]) b.boite([x, 2.1, -8.0], [0.08, 4.2, 0.1], "#8A5A32");
  for (let r = 0; r < 6; r++) b.boite([X + 0.96, 0.6 + r * 0.7, -7.98], [0.3, 0.07, 0.1], "#8A5A32");
  // lampe de lecture et applique
  l.boite([X - 1.2, 3.2, -8.1], [0.34, 0.2, 0.2], "#FFD48A");
  b.boite([X - 1.2, 3.2, -8.17], [0.5, 0.3, 0.06], "#33323E");
  // panneau de bois au-dessus des couchettes (lambris)
  b.boite([xm, 5.6, -8.1], [L + 0.2, 0.12, 0.12], "#8A5A32");
}

function dormeur(b: Batisseur, i: number) {
  const X = cc(i);
  const k = i % 5;
  b.boite([X - 2.55, HAUT_Y + 0.12, -7.55], [0.95, 0.22, 0.85], "#F4EEDC");
  b.boite([X - 0.9, HAUT_Y + 0.34, -7.55], [2.8, 0.55, 1.0], COUV[i % COUV.length]);
  b.boite([X - 0.9, HAUT_Y + 0.64, -7.55], [2.7, 0.06, 0.96], "#EDE4D0");
  b.boite([X - 2.45, HAUT_Y + 0.42, -7.5], [0.58, 0.5, 0.6], PEAUX[k]);
  b.boite([X - 2.5, HAUT_Y + 0.64, -7.5], [0.62, 0.14, 0.64], CHEVEUX[(i + 2) % 5]);
}

function compartiment(B: { int: Batisseur; lum: Batisseur; coque: Batisseur; verre: Batisseur }, i: number) {
  const { int: b, lum: l, verre: v } = B;
  const X = cc(i);
  const g0 = xk(i - 1) + 0.25;
  const g1 = xk(i) - 0.25;
  // ---- cloison vitrée côté couloir
  const d0 = X + 0.4;
  const d1 = X + 2.6;
  b.boite([(g0 + d0) / 2, 0.5, -1.8], [d0 - g0, 1.0, 0.4], "#8A5A32");
  b.boite([(d1 + g1) / 2, 0.5, -1.8], [g1 - d1, 1.0, 0.4], "#8A5A32");
  b.boite([X + 1.5, 4.1, -1.8], [d1 - d0, 0.4, 0.4], "#8A5A32");
  b.boite([X, 7.0, -1.8], [g1 - g0, 0.4, 0.4], "#8A5A32");
  for (const x of [d0, d1]) b.boite([x, 1.95, -1.58], [0.2, 3.9, 0.3], "#6E4426");
  b.boite([X - 1.0, 3.9, -1.62], [0.1, 5.8, 0.1], "#6E4426");
  v.boite([(g0 + d0) / 2, 3.9, -1.8], [d0 - g0, 5.8, 0.04], "#BFD6F0");
  v.boite([(d1 + g1) / 2, 3.9, -1.8], [g1 - d1, 5.8, 0.04], "#BFD6F0");
  v.boite([X + 1.5, 5.55, -1.8], [d1 - d0, 2.5, 0.04], "#BFD6F0");
  // ---- rideaux côté compartiment (tirés sur les côtés)
  for (const [x, w] of [[g0 + 0.3, 0.6], [g1 - 0.3, 0.6]] as number[][]) {
    b.boite([x, 3.7, -2.15], [w, 5.4, 0.18], "#7A2E36");
    b.boite([x - w * 0.22, 3.7, -2.05], [0.08, 5.4, 0.08], "#9A4048");
    b.boite([x + w * 0.22, 3.7, -2.05], [0.08, 5.4, 0.08], "#9A4048");
  }
  // ---- fond : lambris + tapisserie, fenêtre au fond (quad à face unique : invisible de l'extérieur)
  const wx0 = X + 1.2;
  const wx1 = X + 2.8;
  murZ(b, X - 3.0, X + 3.0, 0, 1.0, ZB, "#8A5A32");
  murZ(b, X - 3.0, X + 3.0, 1.0, 2.6, ZB, "#CDAE78");
  murZ(b, X - 3.0, wx0, 2.6, 5.6, ZB, "#CDAE78");
  murZ(b, wx1, X + 3.0, 2.6, 5.6, ZB, "#CDAE78");
  murZ(b, X - 3.0, X + 3.0, 5.6, HT, ZB, "#CDAE78");
  for (const [cx, cy, sx, sy] of [[(wx0 + wx1) / 2, 2.6, 1.8, 0.14], [(wx0 + wx1) / 2, 5.6, 1.8, 0.14], [wx0, 4.1, 0.14, 3.2], [wx1, 4.1, 0.14, 3.2], [(wx0 + wx1) / 2, 4.1, 0.08, 3.0]] as number[][]) b.boite([cx, cy, ZB + 0.08], [sx, sy, 0.16], "#EAE2CC");
  v.boite([(wx0 + wx1) / 2, 4.1, ZB + 0.02], [wx1 - wx0, 3.0, 0.03], "#BFD6F0");
  // petits rideaux de la fenêtre
  for (const x of [wx0 + 0.15, wx1 - 0.15]) b.boite([x, 4.3, ZB + 0.3], [0.3, 3.2, 0.2], "#6A3A5A");
  // petite table sous la fenêtre
  b.boite([(wx0 + wx1) / 2, 2.15, -7.7], [1.6, 0.1, 0.9], "#A27A44");
  for (const x of [wx0 + 0.15, wx1 - 0.15]) b.boite([x, 1.05, -7.3], [0.1, 2.1, 0.1], "#33323E");
  b.boite([(wx0 + wx1) / 2 - 0.4, 2.45, -7.7], [0.22, 0.5, 0.22], "#9ED8E8");
  // ---- couchettes
  couchettes(b, l, i);
  if (i !== 9) dormeur(b, i);
  else {
    // le père dort la tête côté porte (+x), les jambes sous le manteau de cheminot (bleu marine, boutons dorés, galon rouge)
    b.boite(bas(9, -0.4, HAUT_Y + 0.12), [0.95, 0.22, 0.85], "#F4EEDC");
    b.boite(bas(9, -1.75, HAUT_Y + 0.3), [1.5, 0.3, 1.0], "#22304F");
    b.boite(bas(9, -1.75, HAUT_Y + 0.47), [1.4, 0.05, 0.92], "#2C3E66");
    for (const dx of [-2.2, -1.85, -1.5]) b.boite(bas(9, dx, HAUT_Y + 0.5), [0.1, 0.06, 0.1], "#E8C050");
    b.boite(bas(9, -1.2, HAUT_Y + 0.45), [0.12, 0.08, 1.0], "#B8343A");
  }
  articlesBas(b, i, { couverture: i !== 3, pain: i !== 3 && i !== 9 });
  // plafonnier
  l.boite([X, HT - 0.05, -4.6], [1.0, 0.1, 0.5], "#FFD48A");
  b.boite([X, HT - 0.02, -4.6], [1.2, 0.05, 0.7], "#4A3A2A");
}

/** Toute la voiture (intérieur chaud, lumières, coque extérieure bleue, vitres transparentes). */
export function construireVoiture(): Voiture {
  const int = new Batisseur(true);
  const lum = new Batisseur(false);
  const coque = new Batisseur(false);
  const verre = new Batisseur(false);
  const b = int;
  const B = { int, lum, coque, verre };

  // ---- sol : couloir en lattes, chemin de moquette rouge, moquette verte des compartiments
  b.boite([LONG / 2, -0.15, 0], [LONG, 0.3, 3.2], "#A8723C");
  for (let x = 0.5; x < LONG; x += 1.3) b.boite([x, 0.005, 0], [0.05, 0.012, 3.2], "#7A4E28");
  b.boite([LONG / 2, 0.02, 0.0], [LONG - 1.6, 0.04, 1.9], "#8E2B30");
  for (const z of [-0.93, 0.93]) b.boite([LONG / 2, 0.045, z], [LONG - 1.6, 0.04, 0.1], "#D2A94C");
  b.boite([LONG / 2, -0.15, -5.1], [LONG, 0.3, 6.2], "#3E5C4C");
  // ---- plafond et corps
  b.boite([LONG / 2, HT + 0.15, Z_CENTRE], [LONG, 0.3, 10.6], "#E9DAB0");
  b.boite([LONG / 2, HT - 0.02, 1.4], [LONG, 0.05, 0.4], "#C9A266");
  // ---- parois d'extrémité (vestibules) : bois et porte vitrée éclairée
  for (const [x, s] of [[0.0, 1], [LONG, -1]] as number[][]) {
    b.boite([x - s * 0.2, HT / 2, Z_CENTRE], [0.4, HT, 10.6], "#B8864E");
    lum.boite([x + s * 0.02, 3.7, 0.0], [0.06, 2.6, 1.5], "#FFD9A0");
    b.boite([x + s * 0.06, 2.0, 0.0], [0.1, 4.0, 2.0], "#6E4426");
    b.boite([x + s * 0.07, 3.7, 0.0], [0.06, 2.8, 1.7], "#4A3A2A");
    coque.boite([x - s * 0.5, HT / 2 + 0.1, Z_CENTRE], [0.2, HT + 0.4, 10.8], "#1F3F73");
  }
  // ---- paroi des fenêtres (côté +z) : peau intérieure en bois / crème, peau extérieure bleue
  const fen = (i: number) => [cc(i) - 1.9, cc(i) + 1.9] as [number, number];
  b.boite([LONG / 2, 0.875, 1.7], [LONG, 1.75, 0.2], "#6E4426");
  b.boite([LONG / 2, 6.3, 1.7], [LONG, 1.8, 0.2], "#E9DAB0");
  coque.boite([LONG / 2, 0.875, 1.9], [LONG, 1.75, 0.2], "#1F3F73");
  coque.boite([LONG / 2, 6.3, 1.9], [LONG, 1.8, 0.2], "#E6DCC0");
  coque.boite([LONG / 2, 1.05, 1.99], [LONG, 0.16, 0.05], "#E6DCC0");
  let xp = 0;
  for (let i = 1; i <= NC; i++) {
    const [f0, f1] = fen(i);
    b.boite([(xp + f0) / 2, 3.6, 1.7], [f0 - xp, 3.65, 0.2], "#B88A52");
    coque.boite([(xp + f0) / 2, 3.6, 1.9], [f0 - xp, 3.65, 0.2], "#1F3F73");
    xp = f1;
    // cadre et rebord de la fenêtre
    b.boite([cc(i), 5.42, 1.64], [3.9, 0.12, 0.16], "#E9DAB0");
    b.boite([cc(i), SILL_Y - 0.05, 1.4], [4.0, 0.1, 0.8], "#C9A266");
    coque.boite([cc(i), 5.5, 1.98], [4.0, 0.16, 0.08], "#E6DCC0");
    coque.boite([cc(i), 1.8, 1.98], [4.0, 0.16, 0.08], "#E6DCC0");
    verre.boite([cc(i), 3.62, 1.82], [3.8, 3.55, 0.03], "#C9DCF2");
    // rideaux bordeaux
    for (const s of [-1, 1]) {
      const x = cc(i) + s * 1.6;
      b.boite([x, 3.9, 1.42], [0.62, 4.1, 0.2], "#8E2F36");
      b.boite([x - 0.18 * s, 3.9, 1.3], [0.08, 4.1, 0.08], "#A8484E");
      b.boite([x + 0.18 * s, 3.9, 1.3], [0.08, 4.1, 0.08], "#A8484E");
    }
    b.boite([cc(i), 5.85, 1.42], [4.2, 0.5, 0.26], "#6E1E26");
    b.boite([cc(i), 5.62, 1.42], [4.2, 0.06, 0.28], "#D2A94C");
    // dessous de fenêtre : applique lumineuse entre deux fenêtres
    if (i < NC) lum.boite([xk(i), 5.0, 1.5], [0.2, 0.5, 0.16], "#FFD48A");
  }
  b.boite([(xp + LONG) / 2, 3.6, 1.7], [LONG - xp, 3.65, 0.2], "#B88A52");
  coque.boite([(xp + LONG) / 2, 3.6, 1.9], [LONG - xp, 3.65, 0.2], "#1F3F73");
  b.boite([(0 + fen(1)[0]) / 2, 3.6, 1.7], [fen(1)[0], 3.65, 0.2], "#B88A52");
  // ---- cloisons latérales et montants
  for (let k = 0; k <= NC; k++) {
    b.boite([xk(k), HT / 2, -5.1], [0.4, HT, 6.2], "#B8864E");
    b.boite([xk(k), HT / 2, -1.8], [0.5, HT, 0.44], "#A06E3C");
    lum.boite([xk(k), 5.2, -1.45], [0.18, 0.5, 0.14], "#FFD48A");
    b.boite([xk(k), 5.2, -1.55], [0.3, 0.6, 0.08], "#4A3A2A");
  }
  for (let i = 1; i <= NC; i++) {
    compartiment(B, i);
    // lumière du couloir
    lum.boite([cc(i), HT - 0.05, 0.0], [1.0, 0.1, 0.5], "#FFD9A0");
    b.boite([cc(i), HT - 0.02, 0.0], [1.3, 0.05, 0.75], "#6E4426");
  }
  lum.boite([2.4, HT - 0.05, 0.0], [1.0, 0.1, 0.5], "#FFD9A0");
  lum.boite([LONG - 3.2, HT - 0.05, 0.0], [1.0, 0.1, 0.5], "#FFD9A0");
  // extincteur rouge au bout du couloir
  b.boite([4.6, 2.2, 1.45], [0.5, 1.2, 0.4], "#C93A32");
  b.boite([4.6, 2.9, 1.45], [0.3, 0.2, 0.3], "#33323E");
  // ---- toit, caisse, soubassement, boggies
  coque.boite([LONG / 2, HT + 0.5, Z_CENTRE], [LONG + 0.2, 0.5, 11.0], "#5A647A");
  for (let x = 8; x < LONG - 4; x += 12) coque.boite([x, HT + 0.9, Z_CENTRE + 0.5], [2.4, 0.4, 2.2], "#7A869C");
  coque.boite([LONG / 2, -0.55, Z_CENTRE], [LONG, 0.5, 10.6], "#1A1D26");
  for (const x of [11, 59]) {
    coque.boite([x, -1.4, Z_CENTRE], [6.0, 0.9, 7.0], "#252833");
    for (const dx of [-2, 2]) for (const dz of [-3.6, 3.6]) coque.boite([x + dx, -1.55, Z_CENTRE + dz], [1.5, 1.5, 0.3], "#33363F");
  }
  // soubassement du fond (z < 0) : plaques bleues côté compartiments (face extérieure du fond, derrière le quad ; visible seulement par dessous)
  coque.boite([LONG / 2, 0.15, ZB - 0.4], [LONG, 0.3, 0.2], "#1F3F73");
  return { int: int.construire(), lum: lum.construire(), coque: coque.construire(), verre: verre.construire() };
}

/** Voitures voisines (coques pleines, fenêtres chaudes) et motrice : vues de l'extérieur seulement. */
export function construireVoisines(): { coque: THREE.BufferGeometry; lum: THREE.BufferGeometry } {
  const coque = new Batisseur(false);
  const lum = new Batisseur(false);
  const voiture = (x0: number) => {
    coque.boite([x0 + LONG / 2, 3.6, Z_CENTRE], [LONG, 7.2, 10.6], "#1F3F73");
    coque.boite([x0 + LONG / 2, 6.35, Z_CENTRE], [LONG + 0.04, 1.8, 10.64], "#E6DCC0");
    coque.boite([x0 + LONG / 2, HT + 0.5, Z_CENTRE], [LONG + 0.2, 0.5, 11.0], "#5A647A");
    coque.boite([x0 + LONG / 2, -0.55, Z_CENTRE], [LONG, 0.5, 10.6], "#1A1D26");
    for (const x of [11, 59]) coque.boite([x0 + x, -1.4, Z_CENTRE], [6.0, 0.9, 7.0], "#252833");
    for (let i = 1; i <= NC; i++) {
      lum.boite([x0 + cc(i), 3.6, 2.03], [3.7, 3.5, 0.06], "#FFC470");
      for (const s of [-1, 1]) coque.boite([x0 + cc(i) + s * 1.6, 3.62, 2.08], [0.6, 3.5, 0.06], "#8E2F36");
      lum.boite([x0 + cc(i) + 2.0, 4.1, ZB - 0.43], [1.6, 3.0, 0.06], "#FFC470");
    }
  };
  for (const k of [-3, -2, -1, 1, 2]) voiture(k * PAS_VOITURE);
  // motrice (x de 3 × pas) : cabine, nez, phares
  const x0 = 3 * PAS_VOITURE;
  coque.boite([x0 + 14, 4.0, Z_CENTRE], [28, 8.0, 10.6], "#8A2E2E");
  coque.boite([x0 + 14, 7.6, Z_CENTRE], [28, 1.4, 10.8], "#2A2E3A");
  coque.boite([x0 + 29.5, 3.0, Z_CENTRE], [3, 6.0, 9.6], "#8A2E2E");
  coque.boite([x0 + 14, 1.9, Z_CENTRE + 5.4], [28, 0.4, 0.1], "#E6DCC0");
  coque.boite([x0 + 14, -0.55, Z_CENTRE], [28, 0.5, 10.6], "#1A1D26");
  lum.boite([x0 + 31.1, 2.6, Z_CENTRE - 3], [0.2, 0.9, 0.9], "#FFF4D0");
  lum.boite([x0 + 31.1, 2.6, Z_CENTRE + 3], [0.2, 0.9, 0.9], "#FFF4D0");
  lum.boite([x0 + 31.1, 5.0, Z_CENTRE], [0.2, 0.7, 0.9], "#FFF4D0");
  lum.boite([x0 + 14, 5.6, 2.03], [14, 1.6, 0.06], "#FFC470");
  return { coque: coque.construire(), lum: lum.construire() };
}

/** Sol et rails (immobiles : le train roule sur la voie, les décors défilent). */
export function construireVoie(): THREE.BufferGeometry {
  const e = new Batisseur(false);
  e.boite([0, GY - 0.3, Z_CENTRE], [1500, 0.6, 14], "#4A4A54");
  for (const dz of [-2.4, 2.4]) {
    e.boite([0, GY + 0.1, Z_CENTRE + dz], [1500, 0.2, 0.3], "#8A8A94");
  }
  return e.construire();
}

// ------------------------------------------------------------------ Bandes de décor qui défilent (se répètent tous les LS)
export type Bande = { ext: THREE.BufferGeometry; lum: THREE.BufferGeometry; lanternes: number[] };
export function construireBande(side: 1 | -1): Bande {
  const e = new Batisseur(false);
  const l = new Batisseur(false);
  // Le miroir se fait autour du centre de la voiture : z' = 2·Z_CENTRE - z (+z côté couloir ; -z côté compartiments)
  const zc = (z: number) => (side > 0 ? z : 2 * Z_CENTRE - z);
  const graine = side > 0 ? 0 : 500;
  // sol : gravier, champs, talus
  const bandes: Array<[number, number, string]> = [[2.6, 6.0, "#5C5E68"], [6.0, 14, "#40583A"], [14, 30, "#4C663E"], [30, 48, "#3A5632"], [48, 80, "#48663C"], [80, 220, "#2F4C36"]];
  for (const [z0, z1, c] of bandes) e.boite([LS / 2, GY - 0.05, zc((z0 + z1) / 2)], [LS, 0.1, z1 - z0], c);
  // sillons des champs et traverses du ballast
  for (let k = 0; k < 8; k++) e.boite([6 + k * 12, GY + 0.02, zc(22)], [5.6, 0.04, 15], k % 2 ? "#587A44" : "#3C5A32");
  for (let k = 0; k < 8; k++) e.boite([9 + k * 12, GY + 0.02, zc(39)], [4.6, 0.04, 16], k % 2 ? "#4A6E3A" : "#2E4A2A");
  for (let x = 0.6; x < LS; x += 1.6) e.boite([x, GY + 0.06, zc(4.4)], [0.5, 0.1, 3.2], "#3A3A42");
  // lanternes (poteaux de quai et de voie)
  const lanternes: number[] = [];
  for (let k = 0; k < 6; k++) {
    const x = 6 + k * 16;
    lanternes.push(x);
    e.cylindre([x, GY, zc(7)], 0.14, 7.2, "#2A2A30", 6);
    e.boite([x, GY + 0.4, zc(7)], [0.5, 0.8, 0.5], "#2A2A30");
    e.boite([x, GY + 7.35, zc(7)], [0.9, 0.14, 0.9], "#2A2A30");
    l.boite([x, GY + 7.9, zc(7)], [0.6, 0.9, 0.6], "#FFD27A");
    e.boite([x, GY + 8.45, zc(7)], [0.9, 0.14, 0.9], "#2A2A30");
  }
  // poteaux télégraphiques et fils
  for (let k = 0; k < 8; k++) {
    const x = 3 + k * 12;
    e.cylindre([x, GY, zc(15)], 0.22, 11, "#3A2E26", 6);
    e.boite([x, GY + 10.1, zc(15)], [0.2, 0.2, 3.4], "#3A2E26");
    for (const dz of [-1.4, 0, 1.4]) {
      e.boite([x, GY + 10.45, zc(15) + dz], [0.16, 0.3, 0.16], "#9A9AA4");
      e.boite([x + 6, GY + 10.1 + (dz === 0 ? 0.1 : 0), zc(15) + dz], [12, 0.05, 0.05], "#1A1A22");
    }
  }
  // arbres : épicéas et feuillus
  for (let k = 0; k < 40; k++) {
    const x = alea(graine + k * 3.1) * LS;
    const z = 19 + alea(graine + k * 5.7) * 44;
    const h = 8 + alea(graine + k * 7.3) * 8;
    const vert = ["#17402F", "#1F4A3A", "#285A3E", "#1A3A2E"][k % 4];
    if (k % 5 === 4) {
      e.cylindre([x, GY, zc(z)], 0.4, h * 0.45, "#4A3624", 6);
      e.boule([x, GY + h * 0.62, zc(z)], [h * 0.34, h * 0.3, h * 0.34], "#3F6A3A", 0);
    } else {
      e.cylindre([x, GY, zc(z)], 0.35, h * 0.3, "#4A3624", 6);
      for (let c = 0; c < 3; c++) e.cone([x, GY + h * (0.2 + c * 0.24), zc(z)], h * (0.3 - c * 0.07), h * 0.42, vert, 6, c * 0.5);
    }
  }
  // maisons isolées aux fenêtres allumées
  for (let k = 0; k < 3; k++) {
    const x = 14 + k * 32 + (side > 0 ? 0 : 9);
    const z = 28 + alea(graine + k * 9.1) * 12;
    e.boite([x, GY + 2.3, zc(z)], [6.2, 4.6, 5.2], "#D8C9A8");
    e.dans([x, GY + 4.6, zc(z)], 0, () => e.pignon([0, 0, 0], 7.2, 3.0, 6.0, "#6A3A32"));
    e.boite([x + 1.8, GY + 6.8, zc(z) + 0.5], [0.8, 1.8, 0.8], "#7A5A4A");
    for (const dx of [-1.6, 1.6]) l.boite([x + dx, GY + 2.6, zc(z) + (side > 0 ? -2.62 : 2.62)], [1.0, 1.2, 0.06], "#FFC878");
    e.boite([x, GY + 1.5, zc(z) + (side > 0 ? -2.62 : 2.62)], [1.2, 3.0, 0.1], "#5A3A2A");
  }
  // collines lointaines et lumières de ferme
  for (let k = 0; k < 6; k++) e.boule([6 + k * 16 + (side > 0 ? 0 : 8), GY + 3, zc(110 + alea(graine + k * 2.3) * 40)], [34 + alea(k + graine) * 16, 12 + alea(k * 3 + graine) * 10, 26], ["#1B3548", "#203C4C", "#18304A"][k % 3], 0);
  for (let k = 0; k < 16; k++) l.boite([alea(graine + k * 4.4) * LS, GY + 1.5 + alea(graine + k * 6.1) * 3, zc(60 + alea(graine + k * 8.8) * 90)], [0.5, 0.5, 0.5], "#FFC878");
  return { ext: e.construire(), lum: l.construire(), lanternes };
}

// ------------------------------------------------------------------ La gare vide (le train s'y arrête) : quai, lanternes, bancs, bâtiment, horloge
export const GARE = { long: 112, z0: 3.4, z1: 13.2, haut: -0.45 };
export function construireGare(): { ext: THREE.BufferGeometry; lum: THREE.BufferGeometry } {
  const e = new Batisseur(false);
  const l = new Batisseur(false);
  const { long, z0, z1, haut } = GARE;
  e.boite([long / 2, haut - 1.0, (z0 + z1) / 2], [long, 2.0, z1 - z0], "#8A867E");
  e.boite([long / 2, haut + 0.02, z0 + 0.35], [long, 0.06, 0.4], "#E8C046");
  for (let x = 4; x < long; x += 10) e.boite([x, haut + 0.02, (z0 + z1) / 2 + 1], [3.6, 0.05, 6], x % 20 === 4 ? "#7A766E" : "#8E8A82");
  // bâtiment de gare au fond (z de 13,2 à 20) : murs, toit, fenêtres allumées, porte, enseigne et horloge
  e.boite([62, haut + 3.5, 17], [40, 7.0, 7.0], "#C9B890");
  e.dans([62, haut + 7.0, 17], 0, () => e.pignon([0, 0, 0], 45, 3.2, 8.0, "#5A3A32"));
  for (let k = 0; k < 6; k++) {
    l.boite([46 + k * 6.4, haut + 3.4, 13.46], [1.7, 2.6, 0.1], k === 2 ? "#FFE2A0" : "#FFC470");
    e.boite([46 + k * 6.4, haut + 2.0, 13.42], [2.1, 0.2, 0.2], "#6E4426");
  }
  e.boite([62, haut + 1.6, 13.46], [2.4, 3.2, 0.14], "#4A3A2A");
  // auvent le long du bâtiment, sur poteaux
  e.boite([62, haut + 5.6, 11.4], [42, 0.4, 3.6], "#4A3A32");
  for (let k = 0; k < 8; k++) e.boite([42 + k * 5.7, haut + 2.8, 9.8], [0.3, 5.6, 0.3], "#33323E");
  // bancs, chariot à bagages vide, poubelle
  for (const x of [24, 66, 92]) {
    e.boite([x, haut + 1.05, 8.4], [3.4, 0.16, 1.0], "#8A5A32");
    e.boite([x, haut + 1.7, 8.9], [3.4, 0.9, 0.12], "#8A5A32");
    for (const dx of [-1.4, 1.4]) e.boite([x + dx, haut + 0.5, 8.4], [0.14, 1.0, 0.9], "#33323E");
  }
  e.boite([40, haut + 0.7, 7.4], [2.0, 0.12, 1.2], "#5A5A64");
  for (const dx of [-0.8, 0.8]) e.boite([40 + dx, haut + 1.6, 7.4], [0.08, 1.8, 0.08], "#5A5A64");
  e.cylindre([84, haut, 6.4], 0.5, 1.4, "#33323E", 6);
  // mât de panneaux (horloge et « QUAI ») : les textures sont posées par le décor
  e.cylindre([32, haut, 6.6], 0.14, 6.4, "#2A2A30", 6);
  e.cylindre([76, haut, 6.6], 0.14, 6.4, "#2A2A30", 6);
  // bords du quai
  for (let x = 2; x < long; x += 4) l.boite([x, haut + 0.06, z0 + 0.2], [0.3, 0.05, 0.1], "#FFE08A");
  // lampadaires du quai
  for (const [x, , z] of GARE_LAMPES) {
    e.cylindre([x, haut, z], 0.16, 6.2, "#2A2A32", 6);
    e.boite([x, haut + 6.3, z], [1.0, 0.14, 1.0], "#2A2A32");
    l.boite([x, haut + 6.8, z], [0.7, 0.9, 0.7], "#FFD27A");
    e.boite([x, haut + 7.35, z], [1.0, 0.14, 1.0], "#2A2A32");
  }
  return { ext: e.construire(), lum: l.construire() };
}
export const GARE_LAMPES: V3[] = [12, 36, 56, 86, 106].map((x) => [x, GARE.haut + 6.9, 5.3] as V3);
/** Positions (dans le repère de la gare) de l'horloge et du panneau. */
export const GARE_HORLOGE: V3 = [32, GARE.haut + 6.1, 6.6 - 0.18];
export const GARE_PANNEAU: V3 = [76, GARE.haut + 5.3, 6.6 - 0.18];

// ------------------------------------------------------------------ Le tunnel (briques sombres, lampes régulières)
export const TUNNEL = { long: 56, z0: -17, z1: 10.4, haut: 12 };
export function construireTunnel(): { ext: THREE.BufferGeometry; lum: THREE.BufferGeometry } {
  const e = new Batisseur(false);
  const l = new Batisseur(false);
  const { long, z0, z1, haut } = TUNNEL;
  const zm = (z0 + z1) / 2;
  const w = z1 - z0;
  e.boite([long / 2, GY - 0.05, zm], [long, 0.1, w], "#3A3A44");
  e.boite([long / 2, haut, zm], [long, 0.8, w + 1.6], "#2E2A32");
  for (const z of [z0, z1]) {
    e.boite([long / 2, haut / 2 - 1.2, z], [long, haut + 2.4, 0.8], "#3A323A");
    for (let x = 4; x < long; x += 8) {
      e.boite([x, haut / 2 - 1.2, z + (z === z0 ? 0.5 : -0.5)], [0.9, haut + 2.4, 0.4], "#4A404A");
      l.boite([x + 4, 4.6, z + (z === z0 ? 0.65 : -0.65)], [0.5, 0.9, 0.3], "#FFB868");
    }
  }
  // façades d'entrée et de sortie (anneau de pierre autour de l'ouverture)
  for (const x of [0, long]) {
    e.boite([x, haut / 2 + 3, z0 - 3], [1.6, haut + 8, 8], "#4A404A");
    e.boite([x, haut / 2 + 3, z1 + 3], [1.6, haut + 8, 8], "#4A404A");
    e.boite([x, haut + 2.2, zm], [1.6, 4.4, w + 10], "#4A404A");
  }
  return { ext: e.construire(), lum: l.construire() };
}

// ------------------------------------------------------------------ Le quai du souvenir (diorama éloigné, x = -600) : il y a vingt-cinq ans, la nuit, la neige
export function construireSouvenir(): { ext: THREE.BufferGeometry; lum: THREE.BufferGeometry } {
  const e = new Batisseur(false);
  const l = new Batisseur(false);
  e.dans(FB, 0, () => {
    // quai (z de -2 à 9), voie en contrebas (z de -14 à -2), bâtiment au fond
    e.boite([0, -0.6, 3.5], [70, 1.2, 11], "#6E6C74");
    e.boite([0, 0.02, -1.6], [70, 0.06, 0.4], "#E8C046");
    e.boite([0, -2.0, -8.5], [90, 0.6, 14], "#3A3A46");
    for (const z of [-7.2, -9.8]) e.boite([0, -1.65, z], [90, 0.2, 0.3], "#7A7A86");
    for (let x = -40; x < 40; x += 1.6) e.boite([x, -1.8, -8.5], [0.5, 0.1, 3.8], "#2A2A32");
    e.boite([0, 4.4, 14], [60, 9, 6], "#6A5A52");
    e.dans([0, 8.8, 14], 0, () => e.pignon([0, 0, 0], 64, 3.4, 7.0, "#3A2E2E"));
    for (const x of [-18, -6, 14, 24]) l.boite([x, 3.4, 10.94], [1.6, 2.4, 0.1], x === -6 ? "#FFD98A" : "#2A3050");
    e.boite([6, 1.6, 10.96], [2.2, 3.2, 0.14], "#3A2A22");
    // auvent et poteaux
    e.boite([0, 7.2, 5.6], [34, 0.4, 7.6], "#3A2E2E");
    for (const x of [-15, -5, 5, 15]) e.boite([x, 3.6, 8.9], [0.3, 7.2, 0.3], "#2A2A32");
    // banc (assise y = 1,25), lanterne, deuxième lanterne au loin
    e.boite([0, 1.15, 4.3], [4.4, 0.18, 1.3], "#7A5A38");
    e.boite([0, 1.85, 4.85], [4.4, 1.2, 0.14], "#7A5A38");
    for (const dx of [-1.9, 1.9]) e.boite([dx, 0.55, 4.3], [0.16, 1.1, 1.2], "#2A2A32");
    for (const x of [-4.2, 17]) {
      e.cylindre([x, 0, 3.2], 0.16, 6.4, "#2A2A32", 6);
      e.boite([x, 6.5, 3.2], [1.0, 0.14, 1.0], "#2A2A32");
      l.boite([x, 7.0, 3.2], [0.7, 0.9, 0.7], "#FFD27A");
      e.boite([x, 7.55, 3.2], [1.0, 0.14, 1.0], "#2A2A32");
    }
    // signaux rouge / vert sur la voie, lumières de la ville au loin
    e.cylindre([20, -2, -5.5], 0.14, 6, "#2A2A32", 6);
    l.boite([20, 4.2, -5.5], [0.4, 0.4, 0.3], "#E04040");
    for (let k = 0; k < 18; k++) l.boite([-60 + k * 7 + alea(k) * 4, 0.8 + alea(k * 3) * 6, 70 + alea(k * 5) * 40], [0.6, 0.6, 0.6], "#FFC878");
    // sol de neige
    e.boite([0, 0.01, 3.5], [70, 0.04, 11], "#C8D2E8");
  });
  return { ext: e.construire(), lum: l.construire() };
}

/**
 * Lieu « maison » (règle n°9) — géométrie fusionnée par zones teintées :
 *   ext  : la rue abandonnée de nuit (chaussée fissurée, trottoirs, herbes, lampadaires éteints, maisons aux volets clos, voiture sous bâche), la maison familiale (façade crème,
 *          porte, fenêtres, toit, cheminée) ;
 *   extL : parties lumineuses de l'extérieur (fond de la fenêtre d'étage) ;
 *   int  : la cuisine telle qu'il s'en souvient (carrelage, lambris, table, chaises, buffet, cuisinière, réfrigérateur, étagères, rideaux, tapis) ;
 *   intL : parties lumineuses de l'intérieur (ampoule, abat-jour allumé).
 */
import { Batisseur, type V3 } from "../../../../geo";
import { CUI, FAC, FEN_CUI, FEN_ETAGE, LAMPADAIRES, LAMPE, PORTE, TABLE, CHAISES } from "./repere";

export const alea = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const bx = (b: Batisseur, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: string, lum = 1, r?: V3) =>
  b.boite([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [x1 - x0, y1 - y0, z1 - z0], c, r, lum);
/** Boîte centrée en (cx, cz) au sol (y0 → y1). */
const bs = (b: Batisseur, cx: number, cz: number, sx: number, sz: number, y0: number, y1: number, c: string, lum = 1) => bx(b, cx - sx / 2, cx + sx / 2, y0, y1, cz - sz / 2, cz + sz / 2, c, lum);

type Trou = [number, number, number, number]; // z0, z1, y0, y1
/** Mur perpendiculaire à x (épaisseur xa → xb) percé de trous rectangulaires (z0, z1, y0, y1), trous disjoints en z. */
function murX(b: Batisseur, xa: number, xb: number, z0: number, z1: number, y0: number, y1: number, c: string, trous: Trou[] = [], lum = 1) {
  const T = [...trous].sort((p, q) => p[0] - q[0]);
  let cz = z0;
  for (const t of T) {
    if (t[0] > cz) bx(b, xa, xb, y0, y1, cz, t[0], c, lum);
    if (t[2] > y0) bx(b, xa, xb, y0, t[2], t[0], t[1], c, lum);
    if (t[3] < y1) bx(b, xa, xb, t[3], y1, t[0], t[1], c, lum);
    cz = t[1];
  }
  if (cz < z1) bx(b, xa, xb, y0, y1, cz, z1, c, lum);
}

export const C = {
  facades: ["#B9A58A", "#A9B2A0", "#C4A892", "#9CA7B5", "#BFB39A", "#B3A08C"],
  toits: ["#6B3A33", "#4F5A6B", "#5C4B44", "#4A5B52"],
  volets: ["#3D5A52", "#6B4A3A", "#4A5B7A", "#5B4F3A"],
  asphalte: ["#3B4058", "#383C52", "#40455E"],
  trottoir: "#5E6380",
  bordure: "#7C8098",
  herbe: "#3A5538",
  herbeS: "#6A6B3E",
  cremeMaison: "#E4CFA6",
  porte: "#6E2F2A",
  cadre: "#EFE6D2",
};

export type ZonesMaison = { ext: THREE.BufferGeometry; extL: THREE.BufferGeometry; int: THREE.BufferGeometry; intL: THREE.BufferGeometry };
import type * as THREE from "three";

// ------------------------------------------------------------------ La rue
function rue(b: Batisseur) {
  // sol d'herbe sous toute la scène
  bx(b, -140, 140, -0.6, -0.02, -140, 190, "#2F4333");
  // chaussée : dalles alternées légèrement différentes + fissures
  for (let z = -90; z < 190; z += 10) bx(b, -6.5, 6.5, -0.05, 0.02, z, z + 10, C.asphalte[(z / 10 + 40) % 3 | 0], 1);
  // ligne centrale écaillée
  for (let z = -88; z < 188; z += 10) if (alea(z) > 0.25) bx(b, -0.2, 0.2, 0.0, 0.03, z, z + 3.6 + alea(z + 4) * 1.8, "#8A8A78", 1);
  // fissures
  for (let i = 0; i < 26; i++) {
    const z = -80 + alea(i * 3) * 250;
    const x = -5.5 + alea(i * 5) * 11;
    bx(b, x - 0.05, x + 0.05, 0.0, 0.035, z, z + 2 + alea(i) * 4, "#1C2033", 1, [0, alea(i * 7) - 0.5, 0]);
  }
  // trottoirs + bordures
  for (const s of [-1, 1]) {
    const xa = s * 6.5;
    const xb = s * 10;
    bx(b, Math.min(xa, xb), Math.max(xa, xb), 0, 0.28, -90, 190, C.trottoir);
    const bordure = s * 6.5;
    bx(b, bordure - 0.2, bordure + 0.2, 0, 0.34, -90, 190, C.bordure);
    // joints de dalles
    for (let z = -90; z < 190; z += 5) bx(b, Math.min(xa, xb), Math.max(xa, xb), 0.28, 0.3, z, z + 0.12, "#454966");
  }
  // jardins de façade (herbe haute, côtés ±)
  bx(b, -12.4, -10, 0, 0.12, -90, 190, "#34503A");
  bx(b, 10, 12.4, 0, 0.12, -90, 190, "#34503A");
  // herbes qui poussent dans les fissures et le long des bordures
  for (let i = 0; i < 360; i++) {
    const z = -85 + alea(i * 3.1) * 270;
    const bord = alea(i * 1.7);
    let x: number;
    let y = 0;
    if (bord < 0.4) {
      x = (alea(i * 2.3) < 0.5 ? -1 : 1) * (6.1 + alea(i) * 0.6);
    } else if (bord < 0.7) {
      x = (alea(i * 2.9) < 0.5 ? -1 : 1) * (6.9 + alea(i * 9) * 3);
      y = 0.28;
    } else x = -5.5 + alea(i * 4.1) * 11;
    const h = 0.9 + alea(i * 6) * 1.4;
    const col = alea(i * 8) > 0.6 ? C.herbeS : C.herbe;
    for (let k = 0; k < 3; k++) b.cone([x + (k - 1) * 0.16, y, z + alea(i + k) * 0.2], 0.2, h * (0.7 + 0.3 * alea(i * k + 1)), col, 4, k);
  }
  // lampadaires éteints
  for (const [x, , z] of LAMPADAIRES) {
    const s = x < 0 ? 1 : -1;
    b.cylindre([x, 0.28, z], 0.28, 0.4, "#2A2D3A", 8, 0.22);
    b.cylindre([x, 0.28, z], 0.18, 7.4, "#2A2D3A", 8, 0.14);
    bx(b, x, x + s * 2.2, 7.5, 7.7, z - 0.1, z + 0.1, "#2A2D3A");
    bx(b, x + s * 1.8, x + s * 2.8, 7.1, 7.55, z - 0.5, z + 0.5, "#1E212C");
    bx(b, x + s * 1.9, x + s * 2.7, 6.98, 7.12, z - 0.4, z + 0.4, "#3A3E50"); // verre éteint
  }
  // voiture sous une bâche
  bs(b, 4.6, 58, 3.3, 7.4, 0.35, 1.5, "#566077");
  bs(b, 4.6, 58.4, 3.0, 4.0, 1.5, 2.3, "#5C677F");
  for (const dz of [-2.4, 2.4]) for (const dx of [-1.65, 1.65]) bs(b, 4.6 + dx, 58 + dz, 0.4, 1.0, 0, 0.9, "#14161E");
  bs(b, 4.6, 58.4, 2.6, 3.3, 2.3, 2.42, "#4A546B");
  // poubelles
  for (const [x, z, h] of [[8.4, 9, 1.2], [8.9, 9.8, 0.9], [-8.2, 41, 1.3], [8.2, -22, 1.1]] as Array<[number, number, number]>) b.cylindre([x, 0.28, z], 0.5, h, "#2F4A3E", 8, 0.55);
  // papiers qui traînent
  for (let i = 0; i < 28; i++) {
    const z = -50 + alea(i * 11) * 190;
    const x = -5.5 + alea(i * 13) * 11;
    bx(b, x - 0.25, x + 0.25, 0.03, 0.045, z - 0.3, z + 0.3, alea(i) > 0.5 ? "#C9C2AE" : "#9BA0B4", 1, [0, alea(i * 5) * 3, 0]);
  }
  // arrière-plan : deuxième rangée de toits et d'arbres nus (profondeur, silhouette de la ville)
  for (const s of [-1, 1]) {
    for (let k = 0; k < 16; k++) {
      const z = -96 + k * 18 + alea(k * 3 + (s > 0 ? 40 : 0)) * 5;
      const x = s * (52 + alea(k + (s > 0 ? 9 : 4)) * 10);
      const h = 11 + alea(k * 7 + s) * 8;
      bs(b, x, z, 20, 15, 0, h, C.facades[(k + (s > 0 ? 2 : 0)) % 6]);
      b.pignon([x, h, z], 21, 5 + alea(k) * 3, 16, C.toits[k % 4]);
    }
    for (let k = 0; k < 24; k++) {
      const z = -90 + k * 12 + alea(k * 5 + s) * 6;
      const x = s * (36 + alea(k * 9 + s) * 8);
      const h = 6 + alea(k * 11) * 4;
      b.cylindre([x, 0, z], 0.45, h, "#2B2620", 6, 0.3);
      b.boule([x, h + 1.6, z], [2.4, 2.2, 2.4], alea(k) > 0.5 ? "#2E4533" : "#3A4A33", 0);
    }
  }
  // fond de rue : bâtiment qui ferme la perspective + arbres
  bs(b, 0, -102, 44, 12, 0, 16, "#303650");
  b.pignon([0, 16, -102], 46, 7, 12, "#2A2E42");
  for (let k = -3; k <= 3; k++) {
    b.cylindre([k * 8 + alea(k) * 3, 0, -80], 0.5, 8 + alea(k + 4) * 4, "#2B2620", 6, 0.3);
    b.boule([k * 8 + alea(k) * 3, 10.5 + alea(k + 4) * 3, -80], [3.2, 2.8, 3.2], "#2E4533", 0);
  }
}

// ------------------------------------------------------------------ Maisons voisines (volets clos, herbes, toits)
function voisine(b: Batisseur, side: 1 | -1, z: number, w: number, i: number) {
  const xf = side * 12;
  const prof = 16;
  const etages = i % 3 === 1 ? 1 : 2;
  const H = etages === 2 ? 10.6 : 5.8;
  const mur = C.facades[i % 6];
  const cx = xf + side * (prof / 2);
  bs(b, cx, z, prof, w, 0, H, mur);
  // soubassement
  bx(b, Math.min(xf, xf - side * 0.2), Math.max(xf, xf - side * 0.2), 0, 0.8, z - w / 2 - 0.1, z + w / 2 + 0.1, "#6C6A66");
  // toit et cheminée
  b.pignon([cx, H, z], prof + 1.6, 4.0 + (i % 3) * 0.6, w + 1.2, C.toits[(i + 1) % 4]);
  bs(b, xf + side * 11, z + w * 0.25, 1.6, 1.6, H + 1.0, H + 5.0, "#7C6A5A");
  bs(b, xf + side * 11, z + w * 0.25, 2.1, 2.1, H + 5.0, H + 5.4, "#4A4046");
  // fenêtres : cadre sombre + volets clos
  const volet = C.volets[(i + 2) % 4];
  const fen = (zc: number, y0: number, y1: number, k: number) => {
    const e = xf - side * 0.12;
    bx(b, Math.min(e, e - side * 0.25), Math.max(e, e - side * 0.25), y0 - 0.25, y1 + 0.25, zc - 1.75, zc + 1.75, "#E3DCC8"); // encadrement
    // volets fermés (deux battants) ou un battant pendant
    const casse = (i * 3 + k) % 5 === 0;
    for (const sz of [-1, 1]) {
      const ec = e - side * 0.3;
      const r: V3 | undefined = casse && sz > 0 ? [0, side * 0.55 * sz, 0] : undefined;
      const zz = zc + sz * 0.78 + (casse && sz > 0 ? 0.6 : 0);
      b.boite([ec - side * 0.1, (y0 + y1) / 2, zz], [0.3, y1 - y0, 1.5], volet, r);
      for (let l = 0; l < 5; l++) b.boite([ec - side * 0.3, y0 + 0.3 + l * ((y1 - y0 - 0.5) / 4), zz], [0.1, 0.1, 1.4], "#1B1D28", r);
    }
  };
  const nz = w > 17 ? [-5, 0, 5] : [-4, 4];
  nz.forEach((dz, k) => {
    if (dz === 0) return;
    fen(z + dz, 1.9, 4.3, k);
    if (etages === 2) fen(z + dz, 7.2, 9.6, k + 3);
  });
  if (etages === 2) fen(z, 7.2, 9.6, 9);
  // porte condamnée (planches)
  const dz0 = w > 17 ? 0 : 0;
  bx(b, Math.min(xf, xf - side * 0.4), Math.max(xf, xf - side * 0.4), 0.28, 4.0, z + dz0 - 1.3, z + dz0 + 1.3, "#3C3028");
  for (const r of [0.8, -0.8]) b.boite([xf - side * 0.5, 2.2, z + dz0], [0.18, 0.4, 3.6], "#7A6244", [r, 0, 0]);
  b.boite([xf - side * 0.5, 3.4, z + dz0], [0.18, 0.4, 2.8], "#6C5640");
  bx(b, Math.min(xf, xf - side * 1.8), Math.max(xf, xf - side * 1.8), 0, 0.3, z + dz0 - 1.8, z + dz0 + 1.8, "#77756F"); // seuil
  // jardin : buissons hirsutes, herbes hautes
  for (let k = 0; k < 4; k++) {
    const zz = z - w / 2 + 2 + k * (w - 4) / 3 + alea(i * 5 + k) * 1.4;
    b.boule([xf - side * (0.9 + alea(i + k) * 0.8), 0.8, zz], [1.5, 1.0 + alea(k + i) * 0.4, 1.5], "#2E4533", 0);
    for (let g = 0; g < 4; g++) b.cone([xf - side * (1.4 + alea(g + k) * 0.6), 0.1, zz + (g - 1.5) * 0.4], 0.2, 1.1 + alea(g + i) * 0.9, C.herbe, 4, g);
  }
  // clôture basse et cassée
  for (let k = 0; k < 8; k++) {
    const zz = z - w / 2 + 1 + k * (w - 2) / 7;
    const inc = (alea(i * 13 + k) - 0.5) * 0.5;
    b.boite([side * 10.3, 0.7, zz], [0.25, 1.4, 0.3], "#8D8574", [inc, 0, inc * 0.5]);
  }
  b.boite([side * 10.3, 1.0, z], [0.18, 0.2, w - 2], "#8D8574", [0, 0, 0.04]);
  // un peu de lierre
  for (let k = 0; k < 6; k++) b.boule([xf - side * 0.15, 1.0 + k * 1.0 + alea(k + i) * 1.0, z - w / 2 + 1.2 + alea(k * 7 + i) * 2.4], [0.5, 0.9, 0.7], "#2F4A32", 0);
}

// ------------------------------------------------------------------ La maison familiale (ext)
function maisonFamiliale(b: Batisseur, bl: Batisseur) {
  const X0 = -30.5;
  const XF = FAC; // -12
  const HR = 5.8;
  const HT = 10.6;
  const cm = C.cremeMaison;
  // peau extérieure de la façade (x de -12,5 à -12,0), trous : fenêtre cuisine, porte, fenêtres d'étage
  const tFen: Trou = [FEN_CUI.z - FEN_CUI.demi, FEN_CUI.z + FEN_CUI.demi, FEN_CUI.y0, FEN_CUI.y1];
  const tPorte: Trou = [PORTE.z - PORTE.demi, PORTE.z + PORTE.demi, 0, PORTE.h];
  murX(b, XF - 0.5, XF, -10.5, 10.5, 0, HR, cm, [tFen, tPorte]);
  const tE1: Trou = [FEN_ETAGE.z - FEN_ETAGE.demi, FEN_ETAGE.z + FEN_ETAGE.demi, FEN_ETAGE.y0, FEN_ETAGE.y1];
  const tE2: Trou = [3.2, 6.8, FEN_ETAGE.y0, FEN_ETAGE.y1];
  murX(b, XF - 1.2, XF, -10.5, 10.5, HR, HT, cm, [tE1, tE2]);
  // bandeau entre étages et soubassement
  bx(b, XF - 0.6, XF + 0.12, HR - 0.2, HR + 0.3, -10.6, 10.6, "#C9B58C");
  bx(b, XF - 0.6, XF + 0.12, 0, 0.8, -10.6, 10.6, "#8A7A62");
  // fond des trous de l'étage : panneau lumineux (fenêtre éclairée) et panneau sombre
  bl.boite([XF - 1.15, (FEN_ETAGE.y0 + FEN_ETAGE.y1) / 2, FEN_ETAGE.z], [0.1, FEN_ETAGE.y1 - FEN_ETAGE.y0, FEN_ETAGE.demi * 2], "#FFD58A");
  b.boite([XF - 1.15, (FEN_ETAGE.y0 + FEN_ETAGE.y1) / 2, 5], [0.1, FEN_ETAGE.y1 - FEN_ETAGE.y0, 3.6], "#0B0E18");
  // murs latéraux et mur du fond (peau extérieure), bloc de l'étage plein
  bx(b, X0, XF - 0.5, 0, HT, 10, 10.5, cm, 0.9);
  bx(b, X0, XF - 0.5, 0, HT, -10.5, -10, cm, 0.9);
  bx(b, X0, X0 + 0.5, 0, HT, -10.5, 10.5, cm, 0.85);
  bx(b, X0 + 0.5, XF - 1.2, HR - 0.4, HT, -10, 10, "#8A7A62", 0.7);
  bx(b, XF - 1.2, XF - 0.5, HR - 0.4, HR, -10, 10, "#8A7A62", 0.7);
  bx(b, X0 + 0.5, XF - 0.5, 0, 0.3, -10, 10, "#2A2D3A", 0.7);
  // cadres de fenêtres (cuisine, étage) : encadrement + croisillons
  for (const [tz0, tz1, y0, y1] of [tFen, tE1, tE2]) {
    const zc = (tz0 + tz1) / 2;
    const yc = (y0 + y1) / 2;
    bx(b, XF - 0.5, XF + 0.25, y1, y1 + 0.35, tz0 - 0.35, tz1 + 0.35, C.cadre);
    bx(b, XF - 0.5, XF + 0.5, y0 - 0.35, y0, tz0 - 0.5, tz1 + 0.5, C.cadre);
    bx(b, XF - 0.5, XF + 0.25, y0, y1, tz0 - 0.35, tz0, C.cadre);
    bx(b, XF - 0.5, XF + 0.25, y0, y1, tz1, tz1 + 0.35, C.cadre);
    // croisillons
    bx(b, XF - 0.35, XF - 0.15, y0, y1, zc - 0.07, zc + 0.07, C.cadre);
    bx(b, XF - 0.35, XF - 0.15, yc - 0.07, yc + 0.07, tz0, tz1, C.cadre);
  }
  // volets verts ouverts (repliés contre le mur)
  for (const [zc, dem, y0, y1] of [[FEN_CUI.z, FEN_CUI.demi, FEN_CUI.y0, FEN_CUI.y1], [FEN_ETAGE.z, FEN_ETAGE.demi, FEN_ETAGE.y0, FEN_ETAGE.y1], [5, 1.8, FEN_ETAGE.y0, FEN_ETAGE.y1]] as number[][]) {
    for (const s of [-1, 1]) bx(b, XF, XF + 0.3, y0, y1, zc + s * (dem + 0.5) - 0.55, zc + s * (dem + 0.5) + 0.55, "#3F6B52");
  }
  // porche : marche, auvent, marches usées
  bx(b, XF, XF + 1.8, 0, 0.3, PORTE.z - 2.2, PORTE.z + 2.2, "#6B6F82");
  bx(b, XF + 1.8, XF + 2.8, 0, 0.15, PORTE.z - 1.8, PORTE.z + 1.8, "#6B6F82");
  bx(b, XF - 0.5, XF + 2.2, PORTE.h + 0.3, PORTE.h + 0.6, PORTE.z - 2.5, PORTE.z + 2.5, "#5A3B2E");
  bx(b, XF + 1.9, XF + 2.2, 0.3, PORTE.h + 0.3, PORTE.z - 2.4, PORTE.z - 2.15, "#EFE6D2");
  bx(b, XF + 1.9, XF + 2.2, 0.3, PORTE.h + 0.3, PORTE.z + 2.15, PORTE.z + 2.4, "#EFE6D2");
  // appui d'étage / jardinière de la fenêtre de cuisine
  bx(b, XF, XF + 0.9, FEN_CUI.y0 - 0.9, FEN_CUI.y0 - 0.35, FEN_CUI.z - 2.4, FEN_CUI.z + 2.4, "#6E4B3A");
  for (let k = 0; k < 7; k++) b.boule([XF + 0.45, FEN_CUI.y0 - 0.2 + alea(k) * 0.3, FEN_CUI.z - 2 + k * 0.66], [0.38, 0.4 + alea(k + 3) * 0.3, 0.38], "#4A5A3A", 0);
  // toit : prisme en tuiles, faîtage, cheminée
  b.pignon([-21.2, HT, 0], 20.4, 5.4, 21.6, "#7A3B30");
  bx(b, -21.2 - 0.3, -21.2 + 0.3, HT + 5.3, HT + 5.6, -10.9, 10.9, "#4A2A24");
  for (let k = 0; k < 5; k++) {
    // rangées de tuiles (légères bandes plus sombres)
    const f = k / 5;
    bx(b, -21.2 - 10.2 * (1 - f), -21.2 + 10.2 * (1 - f), HT + 5.4 * f - 0.02, HT + 5.4 * f + 0.02, -10.8, 10.8, "#5E2D26", 0.9);
  }
  bs(b, -26, 5.5, 2.0, 2.0, HT + 1.5, HT + 6.0, "#8A5A46");
  bs(b, -26, 5.5, 2.6, 2.6, HT + 6.0, HT + 6.4, "#4A2A24");
  // gouttière
  bx(b, XF - 0.2, XF + 0.5, HT - 0.1, HT + 0.25, -10.9, 10.9, "#556075");
  // jardin de devant : chemin dallé, haies, rosiers, boîte aux lettres qui déborde
  for (let k = 0; k < 4; k++) bx(b, -12 + 2.8 + k * 0.0 - 0.01, -10.1, 0.02, 0.1, PORTE.z - 1.4 + k * 0.0 - 0.0, PORTE.z + 1.4, "#7C7A72");
  for (const z of [-8, -5, -1.8, 1.8, 8.4]) b.boule([-11, 0.8, z], [1.0, 0.9, 1.0], "#35563A", 0);
  for (let k = 0; k < 14; k++) b.cone([-11.2 + alea(k) * 1.2, 0.1, -9 + alea(k * 3) * 18], 0.2, 1.1 + alea(k + 5) * 0.9, C.herbe, 4, k);
  // portillon + poteaux
  for (const z of [3, 7]) b.boite([-10.1, 0.9, z], [0.4, 1.8, 0.4], "#EFE6D2");
  b.boite([-10.1, 0.8, 3.6], [0.2, 1.1, 1.2], "#EFE6D2", [0, 0.9, 0]);
  // boîte aux lettres qui déborde de papiers
  b.boite([-10.2, 2.2, 8.4], [0.7, 0.9, 1.1], "#2F3E66");
  b.boite([-10.2, 2.7, 8.4], [0.8, 0.14, 1.3], "#2F3E66");
  for (let k = 0; k < 4; k++) b.boite([-10.3 + (k % 2) * 0.1, 2.9 + k * 0.1, 8.1 + k * 0.2], [0.5, 0.05, 0.6], "#E4DCC6", [0.2 * k, 0.4 * k, 0.5]);
  b.boite([-10.2, 0.9, 8.4], [0.2, 1.8, 0.2], "#2A2D3A");
}

// ------------------------------------------------------------------ La cuisine (int)
function cuisine(b: Batisseur, bl: Batisseur) {
  const { x0, x1, z0, z1, h } = CUI;
  const XFI = FAC - 0.5; // face intérieure de la peau extérieure
  const LAM = 2.4; // hauteur du lambris
  // sol : carrelage damier
  const cols = ["#C9B58E", "#8C7B62"];
  const NX = 9;
  const NZ = 10;
  for (let i = 0; i < NX; i++) {
    for (let j = 0; j < NZ; j++) {
      const xa = x0 + ((x1 - x0) * i) / NX;
      const xb = x0 + ((x1 - x0) * (i + 1)) / NX;
      const za = z0 + ((z1 - z0) * j) / NZ;
      const zb = z0 + ((z1 - z0) * (j + 1)) / NZ;
      bx(b, xa, xb, -0.2, 0, za, zb, cols[(i + j) % 2]);
    }
  }
  // murs intérieurs : lambris sauge en bas, crème en haut
  murX(b, x0 - 0.6, x0, z0 - 0.6, z1 + 0.6, 0, LAM, "#8FA894");
  murX(b, x0 - 0.6, x0, z0 - 0.6, z1 + 0.6, LAM, h, "#E3D0A4");
  for (const [za, zb] of [[z0 - 0.6, z0], [z1, z1 + 0.6]]) {
    bx(b, x0, x1, 0, LAM, za, zb, "#8FA894");
    bx(b, x0, x1, LAM, h, za, zb, "#E3D0A4");
  }
  // frise sous le plafond, au-dessus du lambris
  bx(b, x0, x0 + 0.1, LAM, LAM + 0.12, z0, z1, "#6B4A36");
  // façade intérieure (x de -12,9 à -12,5), trous = fenêtre et porte
  const tFen: Trou = [FEN_CUI.z - FEN_CUI.demi, FEN_CUI.z + FEN_CUI.demi, FEN_CUI.y0, FEN_CUI.y1];
  const tPorte: Trou = [PORTE.z - PORTE.demi, PORTE.z + PORTE.demi, 0, PORTE.h];
  murX(b, x1, XFI, z0 - 0.6, z1 + 0.6, 0, LAM, "#8FA894", [tFen, tPorte].filter((t) => t[2] < LAM).map((t) => [t[0], t[1], t[2], Math.min(t[3], LAM)] as Trou));
  murX(b, x1, XFI, z0 - 0.6, z1 + 0.6, LAM, h, "#E3D0A4", [tFen, tPorte].map((t) => [t[0], t[1], Math.max(LAM, t[2]), t[3]] as Trou));
  // plafond + poutres
  bx(b, x0 - 0.6, XFI, h, h + 0.5, z0 - 0.6, z1 + 0.6, "#D8C49A");
  for (const z of [-6.2, -2.1, 2.1, 6.2]) bx(b, x0, x1, h - 0.4, h, z - 0.28, z + 0.28, "#6B4A36");
  // plinthes
  bx(b, x0, x0 + 0.2, 0, 0.4, z0, z1, "#5A4636");
  bx(b, x0, x1, 0, 0.4, z0, z0 + 0.2, "#5A4636");
  bx(b, x0, x1, 0, 0.4, z1 - 0.2, z1, "#5A4636");
  // chambranles de la porte et de la fenêtre (intérieur)
  for (const [zc, dem, y0, y1] of [[PORTE.z, PORTE.demi, 0, PORTE.h], [FEN_CUI.z, FEN_CUI.demi, FEN_CUI.y0, FEN_CUI.y1]] as number[][]) {
    bx(b, x1 - 0.1, x1 + 0.0, y1, y1 + 0.3, zc - dem - 0.3, zc + dem + 0.3, "#EFE6D2");
    bx(b, x1 - 0.1, x1 + 0.0, y0, y1, zc - dem - 0.3, zc - dem, "#EFE6D2");
    bx(b, x1 - 0.1, x1 + 0.0, y0, y1, zc + dem, zc + dem + 0.3, "#EFE6D2");
  }
  // appui intérieur de la fenêtre + plante en pot
  bx(b, XFI - 0.6, XFI, FEN_CUI.y0 - 0.3, FEN_CUI.y0, FEN_CUI.z - 2.9, FEN_CUI.z + 2.9, "#EFE6D2");
  b.cylindre([x1 + 0.45, FEN_CUI.y0, FEN_CUI.z - 1.5], 0.28, 0.45, "#B45A3C", 8, 0.34);
  for (let k = 0; k < 5; k++) b.boule([x1 + 0.45 + (alea(k) - 0.5) * 0.3, FEN_CUI.y0 + 0.75 + alea(k + 4) * 0.4, FEN_CUI.z - 1.5 + (alea(k * 3) - 0.5) * 0.4], [0.3, 0.34, 0.3], "#4E7E3E", 0);
  // tringle et bords de rideaux (le voile translucide est dessiné dans Decor)
  bx(b, x1 - 0.5, x1 - 0.3, FEN_CUI.y1 + 0.4, FEN_CUI.y1 + 0.55, FEN_CUI.z - 3.1, FEN_CUI.z + 3.1, "#5A3B2E");
  for (const s of [-1, 1]) {
    for (let k = 0; k < 4; k++) bx(b, x1 - 0.55, x1 - 0.2, FEN_CUI.y0 - 0.5, FEN_CUI.y1 + 0.4, FEN_CUI.z + s * (2.7 + k * 0.17) - 0.1, FEN_CUI.z + s * (2.7 + k * 0.17) + 0.1, k % 2 ? "#E8D9B8" : "#D8C79C");
  }
  // tapis rouge usé sous la table
  bx(b, -26.3, -15.7, 0, 0.06, -6.4, 6.4, "#7A3F3A");
  bx(b, -26.0, -16.0, 0.06, 0.08, -6.1, 6.1, "#9A5B4C");
  bx(b, -25.6, -16.4, 0.08, 0.1, -5.7, 5.7, "#7A3F3A");
  // ---------------------------------------------------------- Table, chaises, lampe
  const T = TABLE;
  bx(b, T.x - T.dx, T.x + T.dx, T.haut - 0.22, T.haut, T.z - T.dz, T.z + T.dz, "#8E6A45");
  bx(b, T.x - T.dx - 0.15, T.x + T.dx + 0.15, T.haut - 0.1, T.haut + 0.02, T.z - T.dz - 0.15, T.z + T.dz + 0.15, "#A47E54");
  bx(b, T.x - 0.9, T.x + 0.9, T.haut + 0.02, T.haut + 0.05, T.z - T.dz + 0.4, T.z + T.dz - 0.4, "#D9C9A6"); // chemin de table
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) bx(b, T.x + sx * (T.dx - 0.3) - 0.18, T.x + sx * (T.dx - 0.3) + 0.18, 0, T.haut - 0.22, T.z + sz * (T.dz - 0.3) - 0.18, T.z + sz * (T.dz - 0.3) + 0.18, "#6B4A36");
  for (const ch of CHAISES) {
    const [cx, , cz] = ch.p;
    const dir = Math.sin(ch.ry) > 0 ? 1 : -1; // direction du regard en x
    bs(b, cx, cz, 1.5, 1.5, 0.55, 0.75, "#B98A55");
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) bs(b, cx + sx * 0.6, cz + sz * 0.6, 0.18, 0.18, 0, 0.55, "#6B4A36");
    bs(b, cx - dir * 0.7, cz, 0.16, 1.5, 0.75, 2.3, "#A07A4C");
    for (const k of [-0.5, 0, 0.5]) bs(b, cx - dir * 0.72, cz + k, 0.1, 0.18, 0.85, 2.2, "#8A6540");
  }
  // lampe suspendue : cordon, abat-jour, ampoule
  bx(b, LAMPE[0] - 0.04, LAMPE[0] + 0.04, LAMPE[1] + 0.7, h, LAMPE[2] - 0.04, LAMPE[2] + 0.04, "#2A2420");
  b.cylindre([LAMPE[0], LAMPE[1] + 0.05, LAMPE[2]], 1.4, 0.7, "#E8D2A0", 8, 0.42);
  bl.boite([LAMPE[0], LAMPE[1] - 0.05, LAMPE[2]], [0.44, 0.4, 0.44], "#FFE6A8");
  bl.cylindre([LAMPE[0], LAMPE[1] - 0.03, LAMPE[2]], 1.3, 0.05, "#FFE0A8", 8, 1.3);
  // ---------------------------------------------------------- Meubles de cuisine
  // plan de travail le long du mur z0 : placards bas, évier, plan
  bx(b, x0, x0 + 14, 0.4, 1.7, z0, z0 + 2.4, "#C7B08A");
  for (let k = 0; k < 6; k++) {
    bx(b, x0 + 0.2 + k * 2.3, x0 + 2.3 + k * 2.3, 0.55, 1.55, z0 + 2.38, z0 + 2.46, "#B49C74");
    bx(b, x0 + 1.0 + k * 2.3 - 0.02, x0 + 1.12 + k * 2.3, 0.9, 1.3, z0 + 2.46, z0 + 2.56, "#3A2E24");
  }
  bx(b, x0 - 0.05, x0 + 14.2, 1.7, 1.85, z0, z0 + 2.7, "#4B5568");
  bx(b, x0 + 7, x0 + 9.4, 1.85, 1.95, z0 + 0.5, z0 + 2.2, "#97A0B0"); // évier
  bx(b, x0 + 8.1, x0 + 8.3, 1.95, 2.6, z0 + 0.5, z0 + 0.7, "#8A93A2");
  bx(b, x0 + 8.1, x0 + 8.9, 2.5, 2.65, z0 + 0.5, z0 + 1.4, "#8A93A2");
  // placards hauts + étagère de bocaux
  bx(b, x0, x0 + 6.0, 3.3, 5.1, z0, z0 + 1.5, "#B49C74");
  bx(b, x0 + 10, x0 + 13.8, 3.3, 5.1, z0, z0 + 1.5, "#B49C74");
  for (const k of [0, 1, 2]) bx(b, x0 + 0.2 + k * 2.0, x0 + 2.0 + k * 2.0, 3.4, 5.0, z0 + 1.5, z0 + 1.58, "#A08860");
  bx(b, x0 + 6.1, x0 + 9.9, 3.8, 3.95, z0, z0 + 1.1, "#6B4A36");
  bx(b, x0 + 6.1, x0 + 9.9, 4.6, 4.75, z0, z0 + 1.1, "#6B4A36");
  for (let k = 0; k < 6; k++) {
    b.cylindre([x0 + 6.4 + k * 0.62, 3.95, z0 + 0.5], 0.22, 0.6, ["#C9553A", "#D8A93A", "#7A9A4A", "#E0CFA0"][k % 4], 6, 0.2);
    b.cylindre([x0 + 6.4 + k * 0.62, 4.75, z0 + 0.5], 0.2, 0.5, ["#D8A93A", "#B0523A", "#E0CFA0", "#7A9A4A"][k % 4], 6, 0.18);
  }
  // cuisinière + marmite + bouilloire (mur du fond)
  bs(b, x0 + 1.5, -5.2, 3, 3.2, 0, 1.75, "#D5CFC0");
  bs(b, x0 + 1.5, -5.2, 3.1, 3.3, 1.75, 1.88, "#25252B");
  bx(b, x0 + 3.05, x0 + 3.12, 0.6, 1.4, -6.3, -4.1, "#6A6558");
  for (const [dx, dz] of [[-0.7, -0.8], [0.7, -0.8], [-0.7, 0.8], [0.7, 0.8]]) b.cylindre([x0 + 1.5 + dx, 1.88, -5.2 + dz], 0.42, 0.05, "#101015", 10, 0.42);
  b.cylindre([x0 + 1.5 + 0.7, 1.88, -5.2 + 0.8], 0.52, 0.85, "#7C8494", 10, 0.52);
  b.cylindre([x0 + 1.5 - 0.7, 1.88, -5.2 - 0.8], 0.38, 0.6, "#B45A3C", 8, 0.26);
  // réfrigérateur ancien (mur z1) : porte tournée vers +x
  bs(b, x0 + 1.9, z1 - 1.6, 2.9, 2.9, 0, 4.5, "#E0DCCD");
  bx(b, x0 + 3.3, x0 + 3.38, 2.8, 2.9, z1 - 3.05, z1 - 0.15, "#BDB8A8");
  bx(b, x0 + 3.38, x0 + 3.5, 3.1, 4.0, z1 - 3.0, z1 - 2.88, "#8A8A8A");
  bx(b, x0 + 3.38, x0 + 3.5, 0.7, 1.7, z1 - 3.0, z1 - 2.88, "#8A8A8A");
  // vaisselier : meuble bas, étagères ouvertes avec assiettes
  bs(b, x0 + 8.0, z1 - 1.1, 5.6, 2.2, 0, 1.75, "#8A5E3C");
  for (const k of [-1, 1]) bx(b, x0 + 8.0 + k * 1.3 - 1.1, x0 + 8.0 + k * 1.3 + 1.1, 0.35, 1.55, z1 - 2.24, z1 - 2.18, "#6B4A36");
  bx(b, x0 + 5.1, x0 + 10.9, 1.75, 1.88, z1 - 1.9, z1, "#A47E54");
  bx(b, x0 + 5.3, x0 + 10.7, 1.88, 5.0, z1 - 0.3, z1, "#7A5232");
  for (const sx of [-1, 1]) bx(b, x0 + 8.0 + sx * 2.7 - 0.1, x0 + 8.0 + sx * 2.7 + 0.1, 1.88, 5.0, z1 - 1.3, z1, "#6B4A36");
  const NIV = [2.9, 3.95, 5.0];
  for (const y of NIV.slice(0, 2)) bx(b, x0 + 5.3, x0 + 10.7, y - 0.1, y, z1 - 1.3, z1, "#8A5E3C");
  bx(b, x0 + 5.3, x0 + 10.7, 4.95, 5.05, z1 - 1.3, z1, "#8A5E3C");
  for (let r = 0; r < 3; r++) for (let k = 0; k < 6; k++) {
    const y0 = [1.88, 2.9, 3.95][r];
    bx(b, x0 + 5.7 + k * 0.82, x0 + 5.7 + k * 0.82 + 0.14, y0, y0 + 0.78, z1 - 0.9, z1 - 0.1, ["#F1EBDC", "#C7D3E0", "#E9D9B2"][(k + r) % 3]);
  }
  // crochets près de la porte : tablier crème, petit manteau bleu
  bx(b, x1 - 0.2, x1 - 0.1, 3.9, 4.0, 7.6, 9.2, "#4A3A2E");
  bx(b, x1 - 0.5, x1 - 0.14, 2.3, 3.8, 7.7, 8.6, "#F1E8D6"); // tablier
  bx(b, x1 - 0.55, x1 - 0.14, 1.9, 3.7, 8.7, 9.3, "#2B3A66"); // manteau d'enfant
  // marques de taille au chambranle (deux colonnes)
  for (const [y, c, dz] of [[1.2, "#2B3A66", 0], [1.6, "#2B3A66", 0], [2.0, "#2B3A66", 0], [2.5, "#2B3A66", 0], [0.8, "#D86A5A", 1], [1.1, "#D86A5A", 1], [1.4, "#D86A5A", 1]] as Array<[number, string, number]>) bx(b, x1 - 0.12, x1 + 0.0, y, y + 0.08, 7.0 + dz * 0.45, 7.35 + dz * 0.45, c);
}

export function construireMaison(): ZonesMaison {
  const ext = new Batisseur(false);
  const extL = new Batisseur(false);
  const int = new Batisseur(true);
  const intL = new Batisseur(true);
  rue(ext);
  maisonFamiliale(ext, extL);
  // voisines, côté ouest (x < 0) : la maison familiale occupe z de -10,5 à 10,5
  [[30, 18], [52, 18], [74, 18], [96, 18], [118, 18], [-32, 18], [-54, 18], [-76, 18]].forEach(([z, w], i) => voisine(ext, -1, z, w, i));
  // côté est
  [[4, 18], [26, 18], [48, 17], [70, 18], [92, 18], [114, 18], [-18, 18], [-40, 18], [-62, 18]].forEach(([z, w], i) => voisine(ext, 1, z, w, i + 3));
  cuisine(int, intL);
  return { ext: ext.construire(), extL: extL.construire(), int: int.construire(), intL: intL.construire() };
}

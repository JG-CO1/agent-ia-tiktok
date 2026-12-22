/**
 * « Dans ce phare… » (phare, lot 34 A) — construction du décor en listes de boîtes, cylindres et plaques (instanciées).
 * - `decorFixe(mode)` (une fois par version nuit / crépuscule / pluie) : le PHARE rayé blanc et bleu nuit sur son rocher, son balcon, son toit,
 *   la petite maison accolée, l'escalier de pierre, le QUAI, le môle, le village, les casiers et filets, l'HORLOGE de marine, l'autre rive ;
 * - `decorDedans(q)` : l'ESCALIER en colimaçon (coupé côté caméra) et la MAISON (commode, table, fenêtre, calendrier) ;
 * - `decorVivant(d, T, cam)` (chaque image) : la vitrerie de la lanterne et le garde-corps (ouverts du côté de la caméra), la LENTILLE qui
 *   tourne, le grand LEVIER, la porte, les barques, les mouettes, le camion, le calendrier, le tiroir et la lampe, la pluie, la neige,
 *   les bonnets lancés, l'haleine soufflée, les halos.
 * Aucun logo, aucune marque.
 */
import * as THREE from "three";
import {
  allume, acteurs, ambiance, azimut, bascules, boutLampe, camionVisible, camionX, cut, lampeLibre, lampes, lancer, leverBas, meteo, mois, PECHEURS, porteOuverte, tiroir, type DonneesP,
} from "./histoire";
import {
  CALENDRIER, COL_Y, COLLINE, COMMODE, ESC, ESC_PAS, ESC_R, GAL, HORLOGE, H_LANT, INTER, MAIS, MOLE, OPT, PANNEAU, PORTE, QUAI_Y, QUAI_Z, R_BAS, R_ESC, R_GAL, R_HAUT, R_LANT, R_ROC, ROCHER_M, ROC_Y, TIROIR_Y, solRampe, type V3,
} from "./monde";
import { bx, cy, face, liste, pq, type Fam, type Liste } from "./objets";
import { PI, alea, borne, fen, k01, tr, type M4 } from "./poses";
import { texHaloRouge as texHaloR } from "../piscine/toile";
import { RATIO_CAMION, texCadran, texCamion, texCoeur, texFenetre, texHalo, texMY, texMois, texPanneau } from "./toile";

function boite(L: Liste, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: string, k: Fam = "mat", lum?: number, M: M4 | null = null): void {
  bx(L, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)], c, k, undefined, M, lum);
}
/** Barre (boîte allongée) de `a` à `b`, section `ep`. */
export function barre(L: Liste, a: V3, b: V3, ep: number, c: string, k: Fam = "mat", lum?: number): void {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const long = d.length();
  if (long < 1e-4) return;
  const y = d.clone().normalize();
  const ref = Math.abs(y.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
  const x = new THREE.Vector3().crossVectors(ref, y).normalize();
  const z = new THREE.Vector3().crossVectors(x, y).normalize();
  const m = new THREE.Matrix4().makeBasis(x.multiplyScalar(ep), y.multiplyScalar(long), z.multiplyScalar(ep)).setPosition((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  L.b.push({ m, c, k, lum });
}
const BLANC = "#F2EFE6";
const NUIT = "#1E3A78";
const LAITON = "#C8902A";
const BOIS = "#8A5E38";
const BOIS_F = "#5E3E24";
const PIERRE = "#8C8F96";
const ROC = "#5C606A";
const ROC_F = "#484C56";

export type Mode = "nuit" | "crepuscule" | "pluie";

// ================================================================== Petites constructions
function maison(L: Liste, x: number, y: number, z: number, w: number, h: number, p: number, ry: number, mur: string, toit: string, lum: number, g = 0): void {
  const M = tr(null, [x, y, z], [0, ry, 0]);
  bx(L, [0, h / 2 - 1, 0], [w, h + 2, p], mur, "mat", undefined, M);
  // toit à deux pentes (deux dalles inclinées) et pignons
  const a = 0.72;
  const l = w / 2 / Math.cos(a) + 0.5;
  const ht = (w / 2) * Math.tan(a);
  for (const s of [-1, 1]) bx(L, [(s * w) / 4 + s * 0.12, h + ht / 2, 0], [l, 0.28, p + 0.8], toit, "mat", [0, 0, -s * a], M);
  for (let i = 0; i < 4; i++) bx(L, [0, h + (i + 0.5) * (ht / 4), 0], [w * (1 - (i + 0.6) / 4) + 0.1, ht / 4, p - 0.05], mur, "mat", undefined, M);
  bx(L, [w * 0.28, h + ht * 0.75, p * 0.2], [0.7, 1.8, 0.7], "#8A5648", "mat", undefined, M);
  // portes et fenêtres (les deux grandes faces)
  for (const s of [1, -1]) {
    const M2 = s === 1 ? M : tr(M, [0, 0, 0], [0, PI, 0]);
    bx(L, [-w * 0.24, 1.1, p / 2 + 0.05], [1.2, 2.3, 0.14], BOIS_F, "mat", undefined, M2);
    for (const [fx, fy] of [[w * 0.2, 1.7], [w * 0.2, h - 1.1], [-w * 0.24, h - 1.0]]) {
      if (fy > 1.7 && h < 4) continue;
      const on = lum > 0 && alea(g * 7 + fx * 3 + fy) > 0.25;
      pq(L, [fx, fy, p / 2 + 0.08], [1.05, 1.05], texFenetre(), { M: M2, ...(on ? { lum } : { rug: 0.4 }) });
    }
  }
}
function barque(L: Liste, x: number, z: number, ry: number, c: string, T: number, i: number, lampe: boolean): void {
  const M = tr(null, [x, 0.35 + 0.12 * Math.sin(T * 1.1 + i), z], [0.03 * Math.sin(T * 0.9 + i * 2), ry, 0.05 * Math.sin(T * 1.2 + i)]);
  bx(L, [0, 0, 0], [2.4, 1.0, 5.4], c, "lisse", undefined, M);
  bx(L, [0, 0.1, 3.1], [1.6, 0.9, 1.4], c, "lisse", undefined, M);
  bx(L, [0, 0.6, 0.2], [2.6, 0.22, 6.2], BLANC, "lisse", undefined, M);
  bx(L, [0, 0.72, 0.2], [2.0, 0.08, 5.4], BOIS, "mat", undefined, M);
  bx(L, [0, 1.5, -1.0], [1.6, 1.7, 1.6], BLANC, "lisse", undefined, M);
  bx(L, [0, 2.42, -1.0], [1.9, 0.18, 1.9], c, "lisse", undefined, M);
  bx(L, [0, 1.75, -0.16], [1.2, 0.6, 0.06], "#24344E", "lisse", undefined, M);
  cy(L, [0, 3.2, 0.6], [0.14, 5.0, 0.14], BOIS_F, "mat", undefined, M);
  bx(L, [0, 4.4, 1.2], [0.08, 0.08, 1.8], BOIS_F, "mat", undefined, M);
  if (lampe) bx(L, [0, 2.75, -1.0], [0.24, 0.24, 0.24], "#FFD890", "lum", undefined, M, 1.4);
}
function casier(L: Liste, x: number, y: number, z: number, ry: number): void {
  const M = tr(null, [x, y, z], [0, ry, 0]);
  bx(L, [0, 0.06, 0], [1.3, 0.12, 0.8], BOIS, "mat", undefined, M);
  for (const sx of [-0.6, 0, 0.6]) {
    for (const sz of [-0.36, 0.36]) bx(L, [sx, 0.4, sz], [0.08, 0.7, 0.08], BOIS, "mat", undefined, M);
    bx(L, [sx, 0.75, 0], [0.08, 0.08, 0.8], BOIS, "mat", undefined, M);
  }
  for (const h of [0.3, 0.52]) for (const sz of [-0.38, 0.38]) bx(L, [0, h, sz], [1.28, 0.05, 0.05], "#C8B888", "mat", undefined, M);
}
function lampadaire(L: Liste, x: number, y: number, z: number, nuit: boolean): void {
  cy(L, [x, y + 2.2, z], [0.18, 4.4, 0.18], "#2A3448", "metal");
  bx(L, [x, y + 4.6, z], [0.5, 0.6, 0.5], nuit ? "#FFD080" : "#D8D4C0", nuit ? "lum" : "lisse", undefined, null, nuit ? 0.95 : undefined);
  bx(L, [x, y + 5.0, z], [0.7, 0.14, 0.7], "#2A3448", "metal");
}

// ================================================================== Le phare
function phare(L: Liste, mode: Mode): void {
  // le rocher : plateau et blocs
  cy(L, [0, 0.8, 0], [2 * R_ROC, 8.4, 2 * R_ROC], ROC, "mat");
  for (let i = 0; i < 74; i++) {
    const a = alea(i * 3 + 1) * 2 * PI;
    if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < 0.36 && Math.cos(a) > 0) continue; // l'escalier vers le quai
    const r = R_ROC + (alea(i * 5) - 0.35) * 5.5;
    const s = 2.2 + 3.2 * alea(i * 7);
    const y = Math.min(ROC_Y - 0.9, 3.6 - (r - R_ROC) * 0.75) * alea(i * 11 + 2);
    bx(L, [Math.sin(a) * r, y, Math.cos(a) * r], [s, s * 0.8, s * 1.1], i % 3 ? ROC : ROC_F, "mat", [alea(i) * 0.6, alea(i * 13) * 3, alea(i * 17) * 0.5]);
  }
  cy(L, [0, ROC_Y - 0.02, 0], [2 * R_ROC - 1.2, 0.1, 2 * R_ROC - 1.2], "#6E7480", "mat");
  // la tour rayée
  const nb = 8;
  const y0 = ROC_Y;
  const hb = (GAL - 1.2 - y0) / nb;
  for (let i = 0; i < nb; i++) {
    const r = R_BAS + ((R_HAUT - R_BAS) * i) / (nb - 1);
    cy(L, [0, y0 + hb * (i + 0.5), 0], [2 * r, hb + 0.02, 2 * r], i % 2 ? NUIT : BLANC, "mat");
  }
  cy(L, [0, ROC_Y + 0.5, 0], [2 * R_BAS + 0.8, 1.0, 2 * R_BAS + 0.8], PIERRE, "mat");
  // fenêtres rondes éclairées, en montant
  for (let i = 0; i < 6; i++) {
    const a = 0.5 + i * 1.15;
    const y = ROC_Y + 6 + i * 3.4;
    const r = R_BAS + ((R_HAUT - R_BAS) * (y - y0)) / (GAL - y0) + 0.12;
    const M = tr(null, [Math.sin(a) * r, y, Math.cos(a) * r], [0, a, 0]);
    bx(L, [0, 0, 0], [1.3, 1.7, 0.3], LAITON, "metal", undefined, M);
    if (mode === "nuit") bx(L, [0, 0, 0.12], [0.9, 1.3, 0.12], "#FFC870", "lum", undefined, M, 1.15);
    else bx(L, [0, 0, 0.12], [0.9, 1.3, 0.12], "#3A4A68", "lisse", undefined, M);
  }
  // porte (cadre), marche
  bx(L, [0, ROC_Y + 1.7, R_BAS + 0.12], [2.6, 3.4, 0.5], PIERRE, "mat");
  bx(L, [0, ROC_Y + 1.6, R_BAS + 0.3], [1.9, 3.0, 0.24], "#241810", "mat");
  bx(L, [0, ROC_Y + 0.12, R_BAS + 1.1], [2.8, 0.24, 1.6], PIERRE, "mat");
  bx(L, [-1.75, ROC_Y + 3.5, R_BAS + 0.5], [0.4, 0.55, 0.4], mode === "nuit" ? "#FFD080" : "#D8D0B8", mode === "nuit" ? "lum" : "lisse", undefined, null, 1.0);
  // le balcon
  cy(L, [0, GAL - 1.75, 0], [2 * (R_HAUT + 0.7), 0.5, 2 * (R_HAUT + 0.7)], BLANC, "mat");
  cy(L, [0, GAL - 1.15, 0], [2 * (R_HAUT + 1.9), 0.7, 2 * (R_HAUT + 1.9)], BLANC, "mat");
  cy(L, [0, GAL - 0.4, 0], [2 * R_GAL, 0.8, 2 * R_GAL], NUIT, "mat");
  cy(L, [0, GAL - 0.04, 0], [2 * R_GAL - 0.5, 0.09, 2 * R_GAL - 0.5], "#8A93A6", "mat");
  // plancher de la lanterne
  cy(L, [0, GAL - 0.01, 0], [2 * R_LANT + 0.5, 0.1, 2 * R_LANT + 0.5], BOIS, "mat");
  // le toit
  const h = GAL + H_LANT;
  cy(L, [0, h + 0.2, 0], [2 * R_LANT + 1.6, 0.4, 2 * R_LANT + 1.6], LAITON, "metal");
  for (const [r, y, dh] of [[4.5, 0.8, 0.9], [3.8, 1.6, 0.8], [2.8, 2.3, 0.7], [1.6, 2.9, 0.6], [0.6, 3.4, 0.5]]) cy(L, [0, h + y, 0], [2 * r, dh, 2 * r], NUIT, "lisse");
  cy(L, [0, h + 4.0, 0], [0.7, 0.7, 0.7], LAITON, "metal");
  cy(L, [0, h + 5.4, 0], [0.1, 2.4, 0.1], LAITON, "metal");
  // la petite maison accolée (celle de la gardienne)
  maison(L, -8.6, ROC_Y, 1.5, 5.4, 3.4, 5.2, 0.25, "#EDE6D6", "#A84838", mode === "nuit" ? 1.1 : 0, 3);
  // le panneau
  const P = tr(null, [PANNEAU[0], PANNEAU[1], PANNEAU[2]], [0, 0.12, 0]);
  for (const s of [-1, 1]) bx(L, [s * 0.95, 1.4, -0.12], [0.18, 2.9, 0.18], BOIS_F, "mat", undefined, P);
  bx(L, [0, 2.25, 0], [2.55, 2.55, 0.14], BOIS, "mat", undefined, P);
  pq(L, [0, 2.25, 0.1], [2.4, 2.4], texPanneau(), { M: P, rug: 0.7 });
  // l'escalier de pierre vers le quai, sa rambarde de corde
  for (let i = 0; i < 12; i++) {
    const z0 = 12.6 + i * 0.95;
    const y = solRampe(z0 + 0.2);
    boite(L, -2.2, 6.2, y - 3.2, y, z0, z0 + 1.0, i % 2 ? "#7E828C" : PIERRE);
  }
  for (const x of [-2.0, 6.0])
    for (let i = 0; i < 4; i++) {
      const z = 13 + i * 3.4;
      cy(L, [x, solRampe(z) + 0.6, z], [0.2, 1.4, 0.2], BOIS_F, "mat");
      if (i) barre(L, [x, solRampe(z) + 1.15, z], [x, solRampe(z - 3.4) + 1.15, z - 3.4], 0.08, "#C8B888");
    }
}

// ================================================================== Le port, le village
function port(L: Liste, mode: Mode): void {
  const nuit = mode === "nuit";
  // terre ferme et quai
  boite(L, -34, 96, -3, QUAI_Y - 0.06, QUAI_Z + 0.4, 110, "#6E6A64");
  boite(L, -10, 70, -3, QUAI_Y, QUAI_Z, QUAI_Z + 9, "#9A938A");
  for (let i = 0; i < 40; i++) boite(L, -10 + i * 2, -10 + i * 2 + 1.94, QUAI_Y - 0.5, QUAI_Y + 0.05, QUAI_Z - 0.12, QUAI_Z + 0.7, i % 2 ? "#B0A89C" : "#A59D92");
  for (let i = 0; i < 7; i++) cy(L, [6 + i * 9, QUAI_Y + 0.35, QUAI_Z + 1.1], [0.5, 0.7, 0.5], "#2A3040", "metal");
  // le môle et son petit feu éteint
  boite(L, MOLE.x0, MOLE.x1, -3, MOLE.y, MOLE.z0, QUAI_Z + 3, "#8E8A84");
  for (let i = 0; i < 20; i++) boite(L, MOLE.x0 - 0.1, MOLE.x1 + 0.1, MOLE.y - 0.4, MOLE.y + 0.04, MOLE.z0 + i * 2, MOLE.z0 + i * 2 + 1.9, i % 2 ? "#A09A92" : "#968F88");
  cy(L, [65.8, MOLE.y + 1.2, MOLE.z0 + 25], [0.9, 2.4, 0.9], BLANC, "mat");
  cy(L, [65.8, MOLE.y + 2.6, MOLE.z0 + 25], [1.1, 0.4, 1.1], NUIT, "mat");
  // le rocher de Malo (S4) et ses voisins
  cy(L, [ROCHER_M[0], ROCHER_M[1] - 2.5, ROCHER_M[2]], [5.4, 5.0, 5.0], ROC, "mat");
  for (let i = 0; i < 16; i++) {
    const a = alea(i * 7 + 3) * 2 * PI;
    const s = 1.6 + 1.8 * alea(i * 5);
    bx(L, [ROCHER_M[0] - 1.6 + Math.sin(a) * 3.8, 0.7 * alea(i) + 0.2, ROCHER_M[2] + Math.cos(a) * 3.6], [s, s * 0.8, s], i % 2 ? ROC : ROC_F, "mat", [alea(i * 3), alea(i * 9) * 3, 0]);
  }
  // casiers, filets, tonneaux, caisses
  for (const [x, z, r] of [[31.5, 27.6, 0.3], [31.7, 29.0, 0.1], [46.6, 27.0, -0.3], [48.0, 27.6, 0.5], [22, 26.6, 0.2], [57, 27, 0.4]]) casier(L, x, QUAI_Y, z, r);
  casier(L, 31.6, QUAI_Y + 0.8, 28.2, 0.5);
  casier(L, 47.3, QUAI_Y + 0.8, 27.3, 0.0);
  for (let i = 0; i < 7; i++) cy(L, [44.6 + (i % 3) * 0.95, QUAI_Y + 0.55 + (i > 4 ? 1.1 : 0), 29.6 + (i % 2) * 0.9], [0.85, 1.1, 0.85], i % 2 ? "#2E6A8A" : "#A84838", "mat");
  for (let i = 0; i < 16; i++) bx(L, [27 + alea(i) * 2.4, QUAI_Y + 0.12 + alea(i * 3) * 0.24, 27 + alea(i * 5) * 1.8], [0.9, 0.22, 0.7], i % 2 ? "#2E8A7A" : "#3AA08C", "mat", [0, alea(i * 7) * 3, 0]);
  for (let i = 0; i < 6; i++) cy(L, [27.4 + alea(i * 11) * 2, QUAI_Y + 0.42, 27.2 + alea(i * 13) * 1.6], [0.32, 0.22, 0.32], "#F08A2A", "mat");
  // l'horloge de marine, en laiton, sur son mât
  const H = tr(null, [HORLOGE[0], HORLOGE[1], HORLOGE[2]], [0, Math.atan2(9, 8), 0]);
  cy(L, [0, 0.3, 0], [1.2, 0.6, 1.2], PIERRE, "mat", undefined, H);
  cy(L, [0, 2.0, 0], [0.34, 4.0, 0.34], "#23335A", "metal", undefined, H);
  cy(L, [0, 4.95, 0], [2.5, 0.6, 2.5], LAITON, "metal", [PI / 2, 0, 0], H);
  for (const s of [1, -1]) {
    const M2 = s === 1 ? H : tr(H, [0, 0, 0], [0, PI, 0]);
    pq(L, [0, 4.95, 0.34], [2.16, 2.16], texCadran(22, 0), { M: M2, alpha: true, ...(nuit ? { lum: 0.5 } : { rug: 0.5 }) });
  }
  bx(L, [0, 6.4, 0], [0.4, 0.5, 0.4], LAITON, "metal", undefined, H);
  for (const x of [12, 25.5, 52, 64]) lampadaire(L, x, x > 61 ? MOLE.y : QUAI_Y, x > 61 ? 20 : 31, nuit);
  // le village, en deux rangs qui montent
  const murs = ["#E8D8C0", "#D8A890", "#C8D4DC", "#F0E8D8", "#B8C8B0", "#E0B878", "#D8C8D8"];
  const toits = ["#A84838", "#4A5A78", "#8A4838", "#5A6A7A"];
  // (un grand passage reste ouvert face au phare, x de 0 à 37 : les plans larges y placent la caméra)
  [-30, 41.5, 50.2, 58.8, 67.4, 76, 84.6].forEach((x, i) => maison(L, x, QUAI_Y, 41 + 2 * alea(i * 3), 6.4 + alea(i * 5), 5 + 2 * alea(i * 7), 6, 0, murs[i % 7], toits[i % 4], nuit ? 1.1 : 0, i));
  boite(L, -34, 96, -3, 6, 54, 110, "#5E6A58");
  [46, 55.2, 64.4, 73.6, 82.8].forEach((x, i) => maison(L, x, 6, 60 + 3 * alea(i * 13), 6.6, 5 + 2 * alea(i * 17), 6, 0, murs[(i + 3) % 7], toits[(i + 1) % 4], nuit ? 1.0 : 0, i + 20));
  // collines derrière
  for (let i = 0; i < 9; i++) cy(L, [-60 + i * 24, 2 + 5 * alea(i), 100 + 14 * alea(i * 3)], [60, 18 + 14 * alea(i * 5), 50], i % 2 ? "#44584A" : "#3C5044", "mat");
}

// ================================================================== L'autre rive (collines, quelques maisons, la colline de Yanis)
export type Colline = { p: V3; s: V3; c: string; ry: number };
const COLLINES: Partial<Record<Mode, Colline[]>> = {};
export const collines = (mode: Mode): Colline[] => (decorFixe(mode), COLLINES[mode] ?? []);
function rive(L: Liste, mode: Mode): void {
  const out: Colline[] = [];
  COLLINES[mode] = out;
  const loin = mode === "nuit" ? "#24427E" : mode === "crepuscule" ? "#8A6A9A" : "#8494A0";
  const herbe = mode === "nuit" ? ["#22384A", "#1D3142", "#284050"] : mode === "crepuscule" ? ["#5A4A6E", "#524266", "#64507A"] : ["#5E7068", "#56685F", "#667870"];
  for (let i = 0; i < 26; i++) {
    const x = -330 + i * 26 + 10 * alea(i * 3);
    if (Math.abs(x - COLLINE[0]) < 20) continue;
    const h = 9 + 13 * alea(i * 7);
    const r = 26 + 16 * alea(i * 5);
    const z = -258 - 20 * alea(i * 11);
    out.push({ p: [x, -1, z], s: [r * 1.25, h * 1.15, r * 0.7], c: herbe[i % 3], ry: alea(i * 13) });
  }
  // montagnes lointaines
  for (let i = 0; i < 13; i++) out.push({ p: [-400 + i * 66, -4, -380 - 30 * alea(i)], s: [70 + 30 * alea(i * 5), 34 + 26 * alea(i * 9), 40], c: loin, ry: alea(i * 3) * 2 });
  // la colline de Yanis : terrasses d'herbe
  const y = COL_Y;
  const [x, , z] = COLLINE;
  const v = mode === "nuit" ? "#4A7A48" : "#4E8A4A";
  cy(L, [x, y - 0.75, z - 1], [15, 1.5, 13], v, "mat");
  cy(L, [x, y - 2.2, z - 1.6], [18.5, 1.8, 16], v, "mat");
  out.push({ p: [x, -2, z - 6], s: [30, y + 1.2, 20], c: mode === "nuit" ? "#274E48" : "#478046", ry: 0.4 });
  for (let i = 0; i < 18; i++) {
    const a = alea(i * 3) * 2 * PI;
    const r = 3.4 + 3.2 * alea(i * 5);
    bx(L, [x + Math.sin(a) * r, y + 0.12, z - 1 + Math.cos(a) * r * 0.85], [0.14, 0.3, 0.14], i % 2 ? "#5A9A52" : "#3E7440", "sans", [0, alea(i) * 3, 0.2]);
  }
  // sa maison, sa barrière, son arbre, derrière lui
  maison(L, x - 5.2, y - 1.5, z - 13, 6, 5, 5.4, 0.1, "#E0B878", "#4A5A78", mode === "nuit" ? 1.1 : 0, 41);
  boite(L, x - 12, x + 12, y - 6, y - 1.5, z - 19, z - 8, mode === "nuit" ? "#2C5A48" : "#3E7440");
  cy(L, [x + 7.4, y + 1.2, z - 9.5], [0.7, 6, 0.7], BOIS_F, "mat");
  for (const [dx, dy, dz, s] of [[0, 5, 0, 3.6], [1.2, 6.2, 0.5, 2.6], [-1.2, 6.0, -0.4, 2.8], [0, 7.2, 0, 2.2]]) bx(L, [x + 7.4 + dx, y + dy, z - 9.5 + dz], [s, s * 0.8, s], "#3E7E48", "mat", [0, dx, 0]);
  for (let i = 0; i < 7; i++) {
    bx(L, [x - 6 + i * 2, y + 0.4, z - 5.2], [0.2, 1.3, 0.2], "#E8E2D4", "mat");
    if (i) for (const h of [0.35, 0.8]) bx(L, [x - 7 + i * 2, y + h, z - 5.2], [2, 0.12, 0.1], "#E8E2D4", "mat");
  }
  // le rivage et quelques maisons au loin (fenêtres jaunes)
  boite(L, -400, 400, -3, 1.2, -300, -243, herbe[0]);
  const m2 = [[-62, 3], [-48, 4], [-28, 2], [46, 3], [58, 5], [74, 3], [96, 4], [-96, 4]];
  m2.forEach(([mx, my], i) => maison(L, mx, my - 1, -238 - 3 * alea(i), 7, 5, 6, 0, ["#D8C8B0", "#B8C0C8", "#D8A890"][i % 3], ["#5A4048", "#40506A"][i % 2], mode === "nuit" ? 0.9 : 0, 60 + i));
  m2.forEach(([mx, my]) => cy(L, [mx, my - 3, -240], [22, 5, 16], herbe[1], "mat"));
}

const FIXES: Partial<Record<Mode, Liste>> = {};
export function decorFixe(mode: Mode): Liste {
  const deja = FIXES[mode];
  if (deja) return deja;
  const L = liste();
  phare(L, mode);
  port(L, mode);
  rive(L, mode);
  FIXES[mode] = L;
  return L;
}

// ================================================================== Dedans : l'escalier en colimaçon, la maison
let L_ESC: Liste | null = null;
function escalier(): Liste {
  if (L_ESC) return L_ESC;
  const L = liste();
  const [ex, , ez] = ESC;
  cy(L, [ex, 6, ez], [0.9, 30, 0.9], LAITON, "metal");
  // marches (elles montent d'un tour en 6,3 u) et leur main courante extérieure
  const pas = 0.24;
  for (let i = -26; i < 52; i++) {
    const a = i * pas;
    const y = a * ESC_PAS;
    const M = tr(null, [ex, y, ez], [0, a, 0]);
    bx(L, [0, -0.09, 2.25], [0.98, 0.16, 3.5], i % 2 ? "#3E5078" : "#46598A", "metal", undefined, M);
    bx(L, [0, -0.02, 3.98], [0.98, 0.1, 0.1], LAITON, "metal", undefined, M);
  }
  // le mur de pierres, seulement au fond (coupé côté caméra)
  for (let j = 0; j < 22; j++)
    for (let i = 0; i < 22; i++) {
      const a = 1.45 + ((i + (j % 2) * 0.5) / 22) * (2 * PI - 2.9);
      const M = tr(null, [ex + Math.sin(a) * (R_ESC + 0.3), -7 + j * 1.1, ez + Math.cos(a) * (R_ESC + 0.3)], [0, a, 0]);
      bx(L, [0, 0, 0], [1.02, 1.06, 0.5], ["#B08A66", "#A07C5A", "#BC9670", "#96724F"][Math.floor(alea(i * 7 + j * 13) * 4)], "mat", undefined, M);
    }
  // le mortier : un anneau plein derrière les pierres (sinon le ciel passe par les joints)
  for (let i = 0; i <= 22; i++) {
    const a = 1.45 + (i / 22) * (2 * PI - 2.9);
    bx(L, [0, 0, 0], [1.14, 25, 0.2], "#6E5238", "mat", undefined, tr(null, [ex + Math.sin(a) * (R_ESC + 0.62), 4.55, ez + Math.cos(a) * (R_ESC + 0.62)], [0, a, 0]));
  }
  // lampes en laiton
  for (const [a, y] of [[2.1, 1.6], [4.1, 3.4], [2.3, 7.4], [4.0, -2.4], [3.2, 5.6]]) {
    const M = tr(null, [ex + Math.sin(a) * (R_ESC - 0.2), y, ez + Math.cos(a) * (R_ESC - 0.2)], [0, a, 0]);
    bx(L, [0, 0, 0.1], [0.5, 0.2, 0.3], LAITON, "metal", undefined, M);
    bx(L, [0, 0.35, 0], [0.34, 0.5, 0.34], "#FFC870", "lum", undefined, M, 1.8);
  }
  L_ESC = L;
  return L;
}
const L_MAIS: Partial<Record<"jour" | "nuit", Liste>> = {};
function interieur(nuit: boolean): Liste {
  const cle = nuit ? "nuit" : "jour";
  const deja = L_MAIS[cle];
  if (deja) return deja;
  const L = liste();
  const X = MAIS[0];
  for (let i = 0; i < 12; i++) boite(L, X - 5 + i * 0.86, X - 5 + i * 0.86 + 0.84, -0.3, 0, -4.2, 8, i % 2 ? "#9A6A42" : "#8E603A");
  boite(L, X - 5.2, X + 5.3, 0, 6, -4.5, -4.1, "#D8C4A0");
  boite(L, X - 5.4, X - 5.0, 0, 6, -4.5, 8, "#CDB894");
  boite(L, X + 5.0, X + 5.4, 0, 6, -4.5, 3, "#CDB894");
  boite(L, X - 5, X + 5, 0, 1.2, -4.12, -4.0, "#4A6A8A");
  boite(L, X - 5, X + 5, 1.2, 1.32, -4.14, -3.94, BLANC);
  // la fenêtre (elle donne sur la mer)
  boite(L, X + 0.9, X + 3.7, 1.75, 4.1, -4.12, -3.98, BLANC);
  boite(L, X + 1.08, X + 3.52, 1.92, 3.93, -4.0, -3.94, nuit ? "#16306A" : "#8FA4B4", "lum", nuit ? 0.7 : 0.95);
  boite(L, X + 2.24, X + 2.36, 1.9, 3.95, -3.96, -3.86, BLANC);
  boite(L, X + 1.0, X + 3.6, 2.88, 3.0, -3.96, -3.86, BLANC);
  boite(L, X + 0.8, X + 3.8, 1.62, 1.76, -4.1, -3.5, BLANC);
  // un tapis rond, un fauteuil, une étagère à phares miniatures, une bouée
  cy(L, [X + 0.6, 0.03, 0.6], [4.6, 0.06, 4.6], "#A83A38", "mat");
  cy(L, [X + 0.6, 0.05, 0.6], [3.6, 0.06, 3.6], "#E8D8B8", "mat");
  boite(L, X + 3.4, X + 4.9, 0.1, 1.0, -1.6, 0.6, "#3E6A5E");
  boite(L, X + 4.5, X + 5.0, 0.1, 2.3, -1.7, 0.7, "#355C52");
  boite(L, X - 4.4, X - 2.0, 3.3, 3.42, -4.0, -3.4, BOIS_F);
  for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) cy(L, [X - 4.0 + i * 0.6, 3.52 + k * 0.2, -3.7], [0.3 - k * 0.05, 0.2, 0.3 - k * 0.05], (i + k) % 2 ? NUIT : BLANC, "mat");
  // une lampe à pétrole posée sur la commode ; la commode (sans son tiroir du haut)
  const [cx, , cz] = COMMODE;
  boite(L, cx - 0.75, cx + 0.72, 0.15, 1.0, cz - 1.2, cz + 1.2, "#7A5232");
  boite(L, cx - 0.75, cx + 0.72, 1.66, 1.84, cz - 1.3, cz + 1.3, "#6A4528");
  for (const s of [-1, 1]) boite(L, cx - 0.75, cx + 0.72, 1.0, 1.7, cz + s * 1.05 - 0.12, cz + s * 1.05 + 0.12, "#7A5232");
  boite(L, cx + 0.72, cx + 0.78, 0.28, 0.9, cz - 1.02, cz + 1.02, "#8E623E");
  cy(L, [cx + 0.84, 0.6, cz], [0.16, 0.16, 0.16], LAITON, "metal");
  cy(L, [cx - 0.1, 1.98, cz + 0.8], [0.5, 0.3, 0.5], LAITON, "metal");
  cy(L, [cx - 0.1, 2.38, cz + 0.8], [0.32, 0.5, 0.32], "#FFC870", "lum", undefined, null, 1.7);
  cy(L, [cx - 0.1, 2.72, cz + 0.8], [0.44, 0.12, 0.44], LAITON, "metal");
  L_MAIS[cle] = L;
  return L;
}
export const decorDedans = (d: DonneesP, T: number): Liste => {
  const a = ambiance(d, T);
  return a === "escalier" ? escalier() : interieur(a === "maisonNuit");
};

/** La lampe de poche rouge, gravée « M + Y », axe le long de −y (tête en bas), repère M. */
export function lampeRouge(L: Liste, M: M4, on: number): void {
  cy(L, [0, -0.12, 0], [0.3, 0.72, 0.3], "#D8161E", "lisse", undefined, M);
  cy(L, [0, 0.27, 0], [0.24, 0.1, 0.24], "#2A2A30", "metal", undefined, M);
  cy(L, [0, -0.56, 0], [0.46, 0.24, 0.46], "#A80E14", "lisse", undefined, M);
  cy(L, [0, -0.7, 0], [0.5, 0.06, 0.5], "#C8CCD4", "metal", undefined, M);
  bx(L, [0, 0.05, 0.16], [0.09, 0.16, 0.06], "#F2F2F4", "lisse", undefined, M);
  if (on > 0.03) cy(L, [0, -0.74, 0], [0.4, 0.03, 0.4], "#FF3A30", "lum", undefined, M, 1.0 + 0.7 * on);
  else cy(L, [0, -0.74, 0], [0.4, 0.03, 0.4], "#7A2A2E", "lisse", undefined, M);
}

// ================================================================== Ce qui vit (chaque image)
const ang = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
/** Vrai si un élément du pourtour (angle a) gêne la caméra. */
function gene(a: number, cam: V3): boolean {
  const r = Math.hypot(cam[0], cam[2]);
  if (cam[1] < GAL - 6 || cam[1] > GAL + 14 || r > 19) return false;
  return Math.abs(ang(a - Math.atan2(cam[0], cam[2]))) < (r < R_LANT + 1 ? 1.62 : 0.95);
}
export function decorVivant(d: DonneesP, T: number, cam: V3): Liste {
  const L = liste();
  const amb = ambiance(d, T);
  const on = allume(d, T);
  const loin = cam[0] > 300 || cam[0] < -300;
  const b = bascules(d);
  // de près, la lentille et son halo sont tamisés : on doit voir les visages
  const dO = Math.hypot(cam[0] - OPT[0], cam[1] - OPT[1], cam[2] - OPT[2]);
  const tam = dO < 16 ? 0.3 : dO < 34 ? 0.5 : 1;
  if (!loin) {
    // -------------------------------------------------------------- la lanterne : vitrerie, garde-corps (ouverts côté caméra)
    const nm = 12;
    for (let i = 0; i < nm; i++) {
      const a = ((i + 0.5) / nm) * 2 * PI;
      if (gene(a, cam)) continue;
      const M = tr(null, [Math.sin(a) * R_LANT, GAL, Math.cos(a) * R_LANT], [0, a, 0]);
      bx(L, [0, H_LANT / 2, 0], [0.16, H_LANT, 0.16], NUIT, "metal", undefined, M);
      if (i !== 5 && i !== 6) bx(L, [0, 0.35, 0], [2.15, 0.7, 0.12], BLANC, "mat", undefined, M);
      bx(L, [0, H_LANT - 0.1, 0], [2.2, 0.26, 0.2], LAITON, "metal", undefined, M);
    }
    const ng = 30;
    for (let i = 0; i < ng; i++) {
      const a = ((i + 0.5) / ng) * 2 * PI;
      if (gene(a, cam)) continue;
      const M = tr(null, [Math.sin(a) * (R_GAL - 0.35), GAL, Math.cos(a) * (R_GAL - 0.35)], [0, a, 0]);
      bx(L, [0, 0.6, 0], [0.1, 1.2, 0.1], NUIT, "metal", undefined, M);
      for (const h of [0.45, 0.82]) bx(L, [0, h, 0], [1.86, 0.06, 0.06], NUIT, "metal", undefined, M);
      bx(L, [0, 1.22, 0], [1.88, 0.12, 0.16], LAITON, "metal", undefined, M);
    }
    // -------------------------------------------------------------- la lentille dorée
    const az = azimut(d, T);
    const M = tr(null, [0, GAL, 0], [0, az, 0]);
    cy(L, [0, 0.45, 0], [2.0, 0.9, 2.0], "#23335A", "metal", undefined, M);
    cy(L, [0, 1.2, 0], [1.2, 0.8, 1.2], LAITON, "metal", undefined, M);
    cy(L, [0, 1.75, 0], [2.4, 0.24, 2.4], LAITON, "metal", undefined, M);
    const rs = [0.86, 1.08, 1.22, 1.28, 1.28, 1.22, 1.08, 0.86];
    rs.forEach((r, i) => {
      const y = 2.1 + i * 0.5;
      if (on > 0.02) cy(L, [0, y, 0], [2 * r, 0.42, 2 * r], i % 2 ? "#FFCE6A" : "#FFDF98", "lum", undefined, M, (0.25 + 1.25 * on) * (tam < 1 ? tam + 0.1 : 1));
      else cy(L, [0, y, 0], [2 * r, 0.42, 2 * r], i % 2 ? "#7A94B0" : "#91A8C0", "lisse", undefined, M);
      cy(L, [0, y + 0.25, 0], [2 * r + 0.06, 0.07, 2 * r + 0.06], LAITON, "metal", undefined, M);
    });
    for (const s of [1, -1]) {
      cy(L, [0, 3.9, s * 1.32], [1.7, 0.16, 1.7], LAITON, "metal", [PI / 2, 0, 0], M);
      cy(L, [0, 3.9, s * 1.42], [1.2, 0.12, 1.2], on > 0.02 ? "#FFF2C8" : "#B8CCDC", on > 0.02 ? "lum" : "lisse", [PI / 2, 0, 0], M, on > 0.02 ? (0.3 + 1.8 * on) * tam : undefined);
    }
    cy(L, [0, 6.1, 0], [1.6, 0.24, 1.6], LAITON, "metal", undefined, M);
    if (on > 0.05 && dO > 16) face(L, OPT, 15 * (0.6 + 0.4 * on), cam, texHalo(), (tam < 1 ? 0.22 : 0.75) * on);
    // -------------------------------------------------------------- le grand levier
    const I = tr(null, INTER, [0, PI / 2, 0]);
    bx(L, [0, 0.9, 0], [1.0, 1.8, 0.6], "#23335A", "metal", undefined, I);
    bx(L, [0, 1.75, 0.02], [1.1, 0.2, 0.66], LAITON, "metal", undefined, I);
    const bas = leverBas(d, T);
    const Lv = tr(I, [0, 1.35, 0.34], [0.35 + 1.5 * bas, 0, 0]);
    cy(L, [0, 0.55, 0], [0.13, 1.1, 0.13], "#C8CCD4", "metal", undefined, Lv);
    cy(L, [0, 1.15, 0], [0.34, 0.34, 0.34], "#D8262A", "lisse", undefined, Lv);
    // -------------------------------------------------------------- la porte du phare
    const o = porteOuverte(d, T);
    const Pp = tr(null, [PORTE[0] - 0.95, ROC_Y, PORTE[2] + 0.46], [0, -1.7 * o, 0]);
    bx(L, [0.95, 1.6, 0], [1.86, 3.0, 0.14], "#C8383A", "mat", undefined, Pp);
    bx(L, [1.6, 1.5, 0.12], [0.14, 0.4, 0.14], LAITON, "metal", undefined, Pp);
    for (const y of [0.7, 2.6]) bx(L, [0.95, y, 0.09], [1.7, 0.14, 0.05], "#2A3040", "metal", undefined, Pp);
    // -------------------------------------------------------------- les barques, les mouettes
    const nuit = amb === "nuit" || amb === "lanterne";
    const bs: Array<[number, number, number, string]> = [[50, 14, 0.4, "#2E6AA8"], [54, 3, -0.3, "#C8483A"], [30, 1, 0.8, "#2E8A7A"], [46, -2, 0.2, "#E0A030"], [24.5, 18, -0.5, "#7A3A8A"]];
    bs.forEach(([x, z, r, c], i) => barque(L, x, z, r, c, T, i, nuit && on > 0.5));
    if (amb === "crepuscule" || amb === "pluie")
      for (let i = 0; i < 7; i++) {
        const a = T * (0.35 + 0.1 * alea(i)) + i * 1.7;
        const p: V3 = [40 + Math.sin(a) * (14 + 3 * i), 15 + 2.2 * i + Math.sin(T + i), 2 + Math.cos(a) * (14 + 2 * i)];
        const G = tr(null, p, [0, a + PI / 2, 0]);
        const s = 0.5 * Math.sin(T * 7 + i * 2);
        bx(L, [0, 0, 0], [0.3, 0.26, 0.9], "#F4F4F2", "sans", undefined, G);
        for (const k of [-1, 1]) bx(L, [k * 0.6, 0.1 + 0.2 * s, 0], [1.1, 0.07, 0.4], "#E4E8EC", "sans", [0, 0, k * s], G);
      }
    if (camionVisible(d, T)) camion(L, camionX(d, T), T);
  } else if (amb === "maison" || amb === "maisonNuit") {
    // -------------------------------------------------------------- dans la maison : calendrier, tiroir, lampe
    const [x, y, z] = CALENDRIER;
    const mo = mois(d, T);
    bx(L, [x, y, z], [1.9, 2.3, 0.12], BOIS_F, "mat");
    const pose = ambiance(d, T) === "maisonNuit" || T >= cut(d, 4, 14) ? 11 : Math.floor(mo);
    pq(L, [x, y - 0.02, z + 0.1], [1.7, 2.04], texMois(pose), { rug: 0.8 });
    if (T < cut(d, 4, 14) && mo < 11.8) {
      // la feuille qui s'envole
      const k = mo - Math.floor(mo);
      for (let q = 0; q < 3; q++) {
        const n = Math.floor(mo) - 1 - q;
        const u = k + q;
        if (n < 0 || u > 2.6) continue;
        pq(L, [x - 0.4 - u * (0.9 + 0.3 * (n % 2)), y + 0.5 * Math.sin(u * 2) - 0.35 * u * u, z + 0.5 + u * 1.1], [1.7, 2.04], texMois(n), { rug: 0.8, r: [0.4 * u, -0.7 * u, 0.5 * u * (n % 2 ? 1 : -1)] });
      }
    }
    const t = tiroir(d, T);
    const cx = COMMODE[0] + 0.85 * t;
    const cz = COMMODE[2];
    boite(L, cx + 0.72, cx + 0.8, 1.02, 1.64, cz - 0.92, cz + 0.92, "#8E623E");
    boite(L, cx - 0.6, cx + 0.72, 1.02, 1.08, cz - 0.86, cz + 0.86, "#C8A070");
    for (const s of [-1, 1]) boite(L, cx - 0.6, cx + 0.72, 1.02, 1.5, cz + s * 0.86 - 0.03, cz + s * 0.86 + 0.03, "#A87C50");
    cy(L, [cx + 0.86, TIROIR_Y, cz], [0.18, 0.18, 0.18], LAITON, "metal");
    const l = lampeLibre(d, T);
    if (l) lampeRouge(L, tr(null, l.p, l.r), 0);
    // la pluie sur la vitre
    if (amb === "maison") for (let i = 0; i < 22; i++) bx(L, [MAIS[0] + 1.15 + alea(i) * 2.3, 1.95 + ((alea(i * 3) * 2 - T * (0.7 + alea(i * 5))) % 2 + 2) % 2, -3.9], [0.03, 0.2, 0.02], "#E8F2FA", "sans");
  }
  // ---------------------------------------------------------------- pluie, neige
  const mt = meteo(d, T);
  if (!loin && (mt === "pluie" || mt === "neige")) {
    const n = mt === "pluie" ? 760 : 700;
    for (let i = 0; i < n; i++) {
      const v = mt === "pluie" ? 17 : 2.2;
      const x = cam[0] + (alea(i * 3 + 1) - 0.5) * 26;
      const z = cam[2] + (alea(i * 5 + 2) - 0.5) * 26;
      const H = 16;
      const y = cam[1] - 7 + ((((alea(i * 7) * H - T * v * (0.8 + 0.4 * alea(i * 11))) % H) + H) % H);
      const dx = mt === "neige" ? 0.7 * Math.sin(T * 1.2 + i) : 0;
      if (Math.hypot(x + dx - cam[0], z - cam[2]) < 5.5) continue;
      if (mt === "pluie") bx(L, [x, y, z], [0.045, 0.95, 0.045], "#DCEAF6", "sans", [0, 0, 0.12]);
      else bx(L, [x + dx, y, z], [0.15, 0.15, 0.15], "#FFFFFF", "sans", [i, T + i, 0]);
    }
  }
  // sur la colline : le tapis de neige, l'herbe d'été et ses fleurs
  if (mt === "neige") {
    cy(L, [COLLINE[0], COL_Y + 0.03, COLLINE[2] - 1], [15.1, 0.12, 13.1], "#F2F6FC", "mat");
    for (let i = 0; i < 7; i++) bx(L, [COLLINE[0] - 6 + i * 2, COL_Y + 1.12, COLLINE[2] - 5.2], [0.34, 0.16, 0.34], "#FFFFFF", "mat");
  }
  if (mt === "ete")
    for (let i = 0; i < 26; i++) {
      const p: V3 = [COLLINE[0] + (alea(i * 3) - 0.5) * 12, COL_Y + 0.25, COLLINE[2] + 3.6 - alea(i * 7) * 8];
      bx(L, p, [0.18, 0.18, 0.18], ["#FFD84A", "#FF8AB0", "#FFFFFF"][i % 3], "sans", [0.3, i, 0]);
      const g: V3 = [COLLINE[0] + (alea(i * 11) - 0.5) * 12 + Math.sin(T + i), COL_Y + 0.6 + 2.6 * alea(i * 13) + 0.3 * Math.sin(T * 1.6 + i), COLLINE[2] - 3 + 5 * alea(i * 17)];
      face(L, g, 0.32, cam, texHalo(), 0.8 * (0.5 + 0.5 * Math.sin(T * 3 + i * 2)));
    }
  // ---------------------------------------------------------------- les pêcheurs : l'haleine soufflée ; les bonnets qui volent
  if (T >= cut(d, 1, 0) && T < cut(d, 2, 0)) {
    const u = T - b.r2 - 0.3;
    const s = fen(u, 0, 0.12, 0.35, 0.8);
    if (s > 0.02)
      PECHEURS.forEach((p, i) => {
        for (let q = 0; q < 4; q++) face(L, [p[0] - 0.75 - u * (1 + 0.4 * q), p[1] + 2.35 + 0.2 * q * u, p[2] - 0.5 - u * 0.7 + 0.1 * i], 0.5 + u + 0.2 * q, cam, texHalo(), 0.3 * s);
      });
  }
  const tb = lancer(d);
  if (T >= cut(d, 8, 10) && T < cut(d, 8, 15) && T > tb)
    PECHEURS.forEach((p, i) => {
      const u = T - tb - i * 0.05;
      if (u <= 0) return;
      const y = p[1] + 3.2 + 6.6 * u - 4.2 * u * u;
      if (y < p[1]) return;
      const M = tr(null, [p[0] + (i - 1.5) * 0.4 * u, y, p[2] - 0.5 * u], [T * 4 + i, i, T * 3]);
      bx(L, [0, 0, 0], [0.9, 0.4, 0.9], BONNETS[i], "mat", undefined, M);
      bx(L, [0, 0.28, 0], [0.66, 0.2, 0.66], BONNETS[i], "mat", undefined, M);
    });
  // ---------------------------------------------------------------- la lueur des lampes tenues
  for (const a of acteurs(d, T)) {
    if (!a.lampe || a.lampe < 0.03) continue;
    const p = boutLampe(a);
    const dc = Math.hypot(p[0] - cam[0], p[1] - cam[1], p[2] - cam[2]);
    if (dc > 60) continue; // de loin : lumière dessinée à part (sans brouillard)
    face(L, p, Math.min(0.42, 0.05 * dc) + Math.max(0, dc - 20) * 0.02, cam, texCoeur(), 0.55 * a.lampe);
    faceRouge(L, p, Math.min(2.4, 0.28 * dc) + Math.max(0, dc - 9) * 0.14, cam, a.lampe * (dc > 25 ? 1 : 0.6));
  }
  void lampes;
  void borne;
  void k01;
  void texMY;
  void ESC_R;
  return L;
}
export const BONNETS = ["#C8483A", "#2E6A8A", "#E0A030", "#3E7A4A"];
/** Halo rouge (deux couches) tourné vers la caméra. */
function faceRouge(L: Liste, p: V3, s: number, cam: V3, k: number): void {
  face(L, p, s, cam, texHaloR(), k);
  face(L, p, s * 0.5, cam, texHaloR(), k * 0.8);
}

/** Le camion de déménagement (roule vers +x le long du quai). */
function camion(L: Liste, x: number, T: number): void {
  const z = 31.6;
  const y = QUAI_Y + 0.05 * Math.sin(T * 20);
  const c = "#2E7A8A";
  boite(L, x - 5.0, x + 1.6, y + 1.0, y + 5.0, z - 1.5, z + 1.5, "#EEF0EE");
  pq(L, [x - 1.7, y + 3.0, z - 1.56], [6.0, 6.0 / RATIO_CAMION], texCamion(), { r: [0, PI, 0], rug: 0.6 });
  boite(L, x - 5.0, x + 4.6, y + 0.65, y + 1.0, z - 1.4, z + 1.4, "#2A3040");
  // la cabine : bas de caisse, montants, toit, pare-brise (la fenêtre de Yanis est ouverte)
  boite(L, x + 1.8, x + 4.6, y + 1.0, y + 2.45, z - 1.45, z + 1.45, c, "lisse");
  boite(L, x + 1.8, x + 4.5, y + 4.1, y + 4.4, z - 1.45, z + 1.45, c, "lisse");
  for (const px of [1.9, 4.35]) for (const s of [-1, 1]) boite(L, x + px, x + px + 0.18, y + 2.4, y + 4.2, z + s * 1.36 - 0.08, z + s * 1.36 + 0.08, c, "lisse");
  boite(L, x + 1.8, x + 1.95, y + 2.4, y + 4.2, z - 1.4, z + 1.4, "#1E4A58");
  boite(L, x + 4.62, x + 4.8, y + 0.9, y + 1.4, z - 1.4, z + 1.4, "#C8CCD4", "metal");
  for (const s of [-1, 1]) boite(L, x + 4.6, x + 4.7, y + 1.5, y + 1.85, z + s * 1.0 - 0.25, z + s * 1.0 + 0.25, "#FFF0C0", "lum", 1.3);
  for (const dx of [-3.6, -2.2, 3.3]) for (const s of [-1, 1]) {
    cy(L, [x + dx, QUAI_Y + 0.6, z + s * 1.45], [1.25, 0.4, 1.25], "#1E1E22", "mat", [PI / 2, 0, 0]);
    cy(L, [x + dx, QUAI_Y + 0.6, z + s * 1.62], [0.5, 0.14, 0.5], "#C8CCD4", "metal", [PI / 2, 0, 0]);
    bx(L, [x + dx, QUAI_Y + 0.6, z + s * 1.68], [0.16, 0.9, 0.06], "#8A9098", "metal", [0, 0, -x * 1.6]);
  }
  // un matelas, une chaise et un vélo ficelés sur le toit
  boite(L, x - 4.4, x - 1.0, y + 5.0, y + 5.4, z - 1.0, z + 1.0, "#C8D8E8");
  boite(L, x - 3.4, x - 3.2, y + 5.0, y + 5.5, z - 1.55, z + 1.55, "#C8B888");
  boite(L, x - 0.4, x + 0.8, y + 5.0, y + 5.9, z - 0.6, z + 0.6, "#B8844E");
}

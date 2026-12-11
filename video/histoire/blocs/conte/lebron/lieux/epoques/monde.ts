/**
 * Lieu « epoques » — géométrie fixe des cinq décors, fusionnée par zones teintées (une zone = un seul mesh). Chaque décor est construit
 * dans SON repère local (le Decor le place à son décalage G/Q/A/L/O) et seulement la première fois qu'il est vu (mémo de module).
 * Aucune inscription, aucun logo : bannières unies, écrans vides, maillots sans numéro.
 */
import * as THREE from "three";
import { Batisseur } from "../../../../geo";
import { alea } from "./outils";
import { COUPES, H_PANIER, LIGNE, PORTE_X, PORTE_Z, TROPHEES, Z_LIGNE } from "./histoire";

type G3 = THREE.BufferGeometry;
const bx = (b: Batisseur, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: string) =>
  b.boite([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)], c);
/** quadrilatère horizontal tourné vers le haut */
const fl = (b: Batisseur, x0: number, x1: number, z0: number, z1: number, y: number, c: string) => b.quad([x0, y, z0], [x0, y, z1], [x1, y, z1], [x1, y, z0], c);
/** arc de ligne au sol (segments) */
function arc(b: Batisseur, cx: number, cz: number, r: number, a0: number, a1: number, w: number, y: number, c: string, n = 24) {
  for (let i = 0; i < n; i++) {
    const u = a0 + ((a1 - a0) * (i + 0.5)) / n;
    const L = (2 * r * Math.sin((a1 - a0) / n / 2)) * 1.08;
    b.boite([cx + r * Math.cos(u), y, cz + r * Math.sin(u)], [w, 0.02, L], c, [0, -u, 0]);
  }
}
/** Lignes d'un terrain (demi-longueur X, demi-largeur Z) centré à l'origine, paniers à ±(X - 2,4). */
function lignesTerrain(b: Batisseur, X: number, Z: number, c: string, peinture: string, y = 0.03) {
  const w = 0.2;
  fl(b, -X, X, -Z - w / 2, -Z + w / 2, y, c);
  fl(b, -X, X, Z - w / 2, Z + w / 2, y, c);
  fl(b, -X - w / 2, -X + w / 2, -Z, Z, y, c);
  fl(b, X - w / 2, X + w / 2, -Z, Z, y, c);
  fl(b, -w / 2, w / 2, -Z, Z, y, c);
  arc(b, 0, 0, 3.6, 0, 2 * Math.PI, w, y, c, 36);
  for (const s of [-1, 1]) {
    const xb = s * X;
    const xl = s * (X - 9.4);
    fl(b, Math.min(xb, xl), Math.max(xb, xl), -3.2, 3.2, y - 0.01, peinture);
    fl(b, Math.min(xb, xl), Math.max(xb, xl), -3.2 - w / 2, -3.2 + w / 2, y + 0.005, c);
    fl(b, Math.min(xb, xl), Math.max(xb, xl), 3.2 - w / 2, 3.2 + w / 2, y + 0.005, c);
    fl(b, xl - w / 2, xl + w / 2, -3.2, 3.2, y + 0.005, c);
    arc(b, xl, 0, 3.4, s > 0 ? Math.PI / 2 : -Math.PI / 2, s > 0 ? (3 * Math.PI) / 2 : Math.PI / 2, w, y + 0.005, c, 18);
    const hx = s * (X - 2.4);
    arc(b, hx, 0, 11, s > 0 ? Math.PI - 1.15 : -1.15, s > 0 ? Math.PI + 1.15 : 1.15, w, y + 0.005, c, 30);
    fl(b, Math.min(xb, hx - s * 11 * Math.cos(1.15)), Math.max(xb, hx - s * 11 * Math.cos(1.15)), -11 * Math.sin(1.15) - w / 2, -11 * Math.sin(1.15) + w / 2, y + 0.005, c);
    fl(b, Math.min(xb, hx - s * 11 * Math.cos(1.15)), Math.max(xb, hx - s * 11 * Math.cos(1.15)), 11 * Math.sin(1.15) - w / 2, 11 * Math.sin(1.15) + w / 2, y + 0.005, c);
  }
}
/** Parquet à lattes (bandes le long de x). */
function parquet(b: Batisseur, X: number, Z: number, cols: string[], y = 0.0, n = 26) {
  for (let k = 0; k < n; k++) {
    const z0 = -Z + (k * 2 * Z) / n;
    const z1 = -Z + ((k + 1) * 2 * Z) / n;
    fl(b, -X, X, z0, z1, y, cols[k % cols.length]);
  }
}
/** Support de panier (pied au sol, bras, panneau) côté s (±1), anneau à x = s * xh. */
function supportPanier(b: Batisseur, s: number, xh: number, h: number, pied: string, panneau: string, cadre: string) {
  const xp = s * (xh + 3.6);
  bx(b, xp - 1.1, xp + 1.1, 0, 1.3, -1.6, 1.6, pied);
  bx(b, xp - 0.25, xp + 0.25, 1.3, h + 2.0, -0.25, 0.25, pied);
  bx(b, Math.min(xp, s * (xh + 1.0)), Math.max(xp, s * (xh + 1.0)), h + 1.6, h + 2.0, -0.2, 0.2, pied);
  const xb = s * (xh + 0.95);
  bx(b, xb - 0.08, xb + 0.08, h - 0.4, h + 2.2, -2.6, 2.6, panneau);
  bx(b, xb - 0.1, xb + 0.1, h - 0.45, h - 0.35, -2.6, 2.6, cadre);
  bx(b, xb - 0.1, xb + 0.1, h + 2.15, h + 2.25, -2.6, 2.6, cadre);
  bx(b, xb - 0.1, xb + 0.1, h + 0.05, h + 0.12, -0.9, 0.9, cadre);
  bx(b, xb - 0.1, xb + 0.1, h + 1.1, h + 1.17, -0.9, 0.9, cadre);
  bx(b, xb - 0.1, xb + 0.1, h + 0.05, h + 1.17, -0.94, -0.87, cadre);
  bx(b, xb - 0.1, xb + 0.1, h + 0.05, h + 1.17, 0.87, 0.94, cadre);
  bx(b, Math.min(xb, s * (xh + 0.55)), Math.max(xb, s * (xh + 0.55)), h - 0.06, h + 0.06, -0.1, 0.1, "#E2561B");
}
/** Gradins en escalier sur un côté (de la ligne `z0` vers l'extérieur `sens`), `n` rangs. */
function gradins(b: Batisseur, x0: number, x1: number, z0: number, sens: number, n: number, pas: number, haut: number, c1: string, c2: string) {
  for (let i = 0; i < n; i++) {
    const za = z0 + sens * i * pas;
    const zb = z0 + sens * (i + 1) * pas;
    bx(b, x0, x1, 0, (i + 1) * haut, Math.min(za, zb), Math.max(za, zb), i % 2 ? c1 : c2);
  }
}
const CHEMISES_INTRO = ["#E8701A", "#F5C542", "#1F2C52", "#2B3A66", "#EDEDED", "#C9D2E8", "#3A2A20", "#7A8296", "#E2561B", "#16203C"];
const PEAUX = ["#8A5A3C", "#E6B98F", "#C98F66", "#6B4430", "#F0C9A8", "#A87048"];
const CHEVEUX = ["#0C0A09", "#17120F", "#3A2A1C", "#6B6B70", "#B8B2A6"];
/** Une personne de la foule (3 blocs ; bras levés si `bras`). */
function personne(b: Batisseur, x: number, y: number, z: number, k: number, chemises: string[], bras = false) {
  const c = chemises[Math.floor(alea(k * 1.7) * chemises.length)];
  const p = PEAUX[Math.floor(alea(k * 2.3 + 5) * PEAUX.length)];
  const h = CHEVEUX[Math.floor(alea(k * 3.1 + 9) * CHEVEUX.length)];
  b.boite([x, y + 0.55, z], [0.8, 1.05, 0.62], c);
  b.boite([x, y + 1.4, z], [0.58, 0.58, 0.58], p);
  b.boite([x, y + 1.72, z], [0.62, 0.16, 0.62], h);
  if (bras) {
    b.boite([x - 0.5, y + 1.6, z], [0.2, 1.2, 0.2], p);
    b.boite([x + 0.5, y + 1.6, z], [0.2, 1.2, 0.2], p);
  }
}
/** Foule sur les gradins d'une cuvette rectangulaire (rang i : demi-côtés X + i*pas, Z + i*pas ; hauteur i*haut). */
function fouleCuvette(b: Batisseur, X: number, Z: number, n: number, pas: number, haut: number, chemises: string[], graine: number, densite = 0.9, bras = 0) {
  let idx = graine * 1000;
  for (let i = 0; i < n; i++) {
    const hx = X + i * pas + pas * 0.55;
    const hz = Z + i * pas + pas * 0.55;
    const y = (i + 1) * haut;
    const poser = (x: number, z: number) => {
      idx++;
      if (alea(idx * 0.77) > densite) return;
      personne(b, x, y, z, idx, chemises, alea(idx * 5.3) < bras);
    };
    for (let x = -hx + 0.7; x <= hx - 0.7; x += 1.4) {
      poser(x, -hz);
      poser(x, hz);
    }
    for (let z = -hz + 0.7; z <= hz - 0.7; z += 1.4) {
      poser(-hx, z);
      poser(hx, z);
    }
  }
}
/** Cuvette de gradins (anneau rectangulaire en escalier). */
function cuvette(b: Batisseur, X: number, Z: number, n: number, pas: number, haut: number, c1: string, c2: string) {
  for (let i = 0; i < n; i++) {
    const a = X + i * pas;
    const c = Z + i * pas;
    const y = (i + 1) * haut;
    const col = i % 2 ? c1 : c2;
    bx(b, -a - pas, a + pas, 0, y, -c - pas, -c, col);
    bx(b, -a - pas, a + pas, 0, y, c, c + pas, col);
    bx(b, -a - pas, -a, 0, y, -c, c, col);
    bx(b, a, a + pas, 0, y, -c, c, col);
  }
}

// =============================================================================== G : le gymnase immense et sombre
export type ZonesGym = { sol: G3; mur: G3; bois: G3; fen: G3; struct: G3 };
function construireGym(): ZonesGym {
  const s = new Batisseur(true);
  const m = new Batisseur(true);
  const w = new Batisseur(true);
  const f = new Batisseur(true);
  const t = new Batisseur(true);
  // sol : parquet hors terrain (sombre), terrain (lattes chaudes), raquettes bleu nuit, lignes or pâle
  parquet(s, 47, 29, ["#5A3A22", "#62402A", "#553720"], 0, 22);
  parquet(s, 28, 15, ["#B9773E", "#C4844A", "#B06F38", "#C07E45"], 0.01, 30);
  lignesTerrain(s, 28, 15, "#E9D9A8", "#1C2A55");
  s.disque([0, 0.035, 0], 3.3, "#1C2A55", 40);
  s.disque([0, 0.04, 0], 1.4, "#E8701A", 30);
  // ligne du record : rail sombre sur le mur (la lumière est dessinée par le Decor)
  void LIGNE;
  void Z_LIGNE;
  // murs (briques bleu nuit), bandeaux de joints
  const BRIQUE = "#2A3352";
  bx(m, -48, 48, 0, 27, -30.6, -30, BRIQUE);
  bx(m, -48, 48, 0, 27, 30, 30.6, BRIQUE);
  bx(m, 48, 48.6, 0, 27, -30, 30, BRIQUE);
  bx(m, -48.6, -48, 0, 27, -30, PORTE_Z - 5.4, BRIQUE);
  bx(m, -48.6, -48, 0, 27, PORTE_Z + 5.4, 30, BRIQUE);
  bx(m, -48.6, -48, 11.6, 27, PORTE_Z - 5.4, PORTE_Z + 5.4, BRIQUE);
  for (let y = 1.2; y < 27; y += 1.25) {
    bx(m, -48, 48, y, y + 0.07, -30.02, -29.98, "#3A4468");
    bx(m, 47.98, 48.02, y, y + 0.07, -30, 30, "#3A4468");
    bx(m, -48.02, -47.98, y, y + 0.07, -30, PORTE_Z - 5.4, "#3A4468");
    bx(m, -48.02, -47.98, y, y + 0.07, PORTE_Z + 5.4, 30, "#3A4468");
  }
  // pilastres
  for (let x = -40; x <= 40; x += 10) bx(m, x - 0.9, x + 0.9, 0, 27, -30, -29.2, "#232B47");
  // cadre de la grande porte (ouest)
  bx(m, -48.4, -47.4, 0, 12.2, PORTE_Z - 6.2, PORTE_Z - 5.2, "#3A4468");
  bx(m, -48.4, -47.4, 0, 12.2, PORTE_Z + 5.2, PORTE_Z + 6.2, "#3A4468");
  bx(m, -48.4, -47.4, 11.2, 12.2, PORTE_Z - 6.2, PORTE_Z + 6.2, "#3A4468");
  // plafond et fermes
  bx(t, -48.6, 48.6, 27, 27.6, -30.6, 30.6, "#0E1224");
  for (let x = -44; x <= 44; x += 8) {
    bx(t, x - 0.3, x + 0.3, 24.2, 27, -30, 30, "#1A2038");
    for (let z = -28; z <= 28; z += 4) bx(t, x - 0.12, x + 0.12, 24.4, 26.8, z - 0.1, z + 0.1, "#1A2038");
  }
  bx(t, -48, 48, 24.1, 24.4, -0.15, 0.15, "#1A2038");
  // hautes fenêtres du mur nord (vitrage bleu pâle) et meneaux
  for (let x = -40; x <= 40; x += 10) {
    bx(f, x - 3.2, x + 3.2, 15, 23, -30.05, -29.95, "#8FB2E8");
    bx(m, x - 0.12, x + 0.12, 15, 23, -29.94, -29.8, "#1A2038");
    bx(m, x - 3.2, x + 3.2, 18.9, 19.1, -29.94, -29.8, "#1A2038");
  }
  // gradins repliés contre le mur sud (bois sombre)
  for (let k = 0; k < 6; k++) bx(w, -36, 36, 0, 1.6 + k * 1.3, 26.6 + k * 0.55, 27.2 + k * 0.55, k % 2 ? "#4A3020" : "#553826");
  bx(w, -36.4, -35.6, 0, 9.4, 26.4, 30, "#2A1C14");
  bx(w, 35.6, 36.4, 0, 9.4, 26.4, 30, "#2A1C14");
  // paniers (pied, bras, panneau en verre fumé)
  supportPanier(t, 1, 26.6, H_PANIER, "#1E2438", "#2E3A5E", "#D8D8E0");
  supportPanier(t, -1, 26.6, H_PANIER, "#1E2438", "#2E3A5E", "#D8D8E0");
  // projecteur central suspendu
  bx(t, -1.4, 1.4, 23.2, 24.1, -1.4, 1.4, "#151A2C");
  bx(t, -0.15, 0.15, 24.1, 27, -0.15, 0.15, "#151A2C");
  // tribune de table de marque (bloc bas, sans inscription)
  bx(w, -7, 7, 0, 1.3, 17.2, 18.8, "#2A1C14");
  void COUPES;
  void TROPHEES;
  void PORTE_X;
  return { sol: s.construire(), mur: m.construire(), bois: w.construire(), fen: f.construire(), struct: t.construire() };
}

// =============================================================================== Q : le terrain de quartier la nuit
export type ZonesQuartier = { sol: G3; maison: G3; bois: G3; fen: G3; loin: G3; veg: G3 };
function construireQuartier(): ZonesQuartier {
  const s = new Batisseur(false);
  const h = new Batisseur(false);
  const w = new Batisseur(false);
  const f = new Batisseur(false);
  const l = new Batisseur(false);
  const v = new Batisseur(false);
  // herbe, rue mouillée, trottoirs, dalle du panier
  for (let i = -6; i < 6; i++) for (let j = -5; j < 5; j++) fl(s, i * 30, i * 30 + 30, j * 30, j * 30 + 30, 0, ["#22382A", "#253D2D", "#203527"][(i * 7 + j * 3 + 60) % 3]);
  fl(s, -180, 180, -4, 4.2, 0.02, "#262B36");
  fl(s, -180, 180, -6, -4, 0.04, "#5A5C62");
  fl(s, -180, 180, 4.2, 6.2, 0.04, "#5A5C62");
  bx(s, -180, 180, 0, 0.16, -4.1, -3.9, "#6B6D73");
  bx(s, -180, 180, 0, 0.16, 4.1, 4.3, "#6B6D73");
  for (let x = -176; x < 180; x += 7) fl(s, x, x + 3.2, -0.1, 0.1, 0.03, "#B8A25A");
  fl(s, -7.5, 7.5, -18, -6, 0.035, "#3A3E48");
  fl(s, -3.2, 3.2, -17.2, -10.4, 0.045, "#4A3530");
  fl(s, -3.3, 3.3, -10.5, -10.3, 0.05, "#B9B2A0");
  // flaques (plus sombres, la lumière s'y reflète via le Decor)
  for (const [x, z, r] of [[-3, -1.5, 1.6], [5, 1.2, 1.2], [-1.5, -8.0, 1.1], [3.4, -13, 0.9]] as Array<[number, number, number]>) s.disque([x, 0.06, z], r, "#1A1E28", 18);
  // panier : poteau de bois, bras, panneau de contreplaqué, cadre orange délavé
  bx(w, -0.25, 0.25, 0, 9.2, -15.6, -15.1, "#4A3524");
  bx(w, -0.18, 0.18, 6.0, 6.4, -15.2, -13.9, "#4A3524");
  bx(w, -1.9, 1.9, 5.0, 7.3, -14.0, -13.85, "#B9A47C");
  bx(w, -0.9, 0.9, 5.15, 6.35, -13.86, -13.82, "#9A4A26");
  bx(w, -0.8, 0.8, 5.25, 6.25, -13.84, -13.8, "#B9A47C");
  // poteaux électriques et fils
  for (const x of [-42, -16, 12, 38]) {
    w.cylindre([x, 0, -5.4], 0.28, 14.5, "#3B2E24", 7);
    bx(w, x - 2.4, x + 2.4, 13.2, 13.45, -5.55, -5.25, "#3B2E24");
    for (const dx of [-2, 0, 2]) bx(w, x + dx - 0.12, x + dx + 0.12, 13.45, 13.8, -5.5, -5.3, "#7A7A70");
  }
  for (const dx of [-2, 0, 2]) bx(w, -60, 60, 13.62, 13.68, -5.43 + 0.0, -5.37, "#15161A");
  // lampadaire au sodium (bras au-dessus de la dalle)
  w.cylindre([8.6, 0, -5.2], 0.2, 10.2, "#4A4E58", 7);
  bx(w, 4.4, 8.6, 9.95, 10.2, -5.35, -5.05, "#4A4E58");
  bx(f, 4.0, 5.6, 9.6, 9.85, -5.5, -4.9, "#FFB45A");
  // maisons à porche (derrière le panier, côté nord) et en face (côté sud)
  const maison = (cx: number, cz: number, larg: number, prof: number, haut: number, col: string, toit: string, face: 1 | -1, k: number) => {
    bx(h, cx - larg / 2, cx + larg / 2, 0.6, haut, cz - prof / 2, cz + prof / 2, col);
    bx(h, cx - larg / 2 - 0.2, cx + larg / 2 + 0.2, 0, 0.6, cz - prof / 2 - 0.2, cz + prof / 2 + 0.2, "#4A4A4E");
    h.dans([cx, haut, cz], face > 0 ? 0 : Math.PI, () => h.pignon([0, 0, 0], larg + 1.2, 3.6, prof + 1.0, toit));
    // lattes horizontales (bardage)
    for (let y = 1.4; y < haut; y += 0.9) bx(h, cx - larg / 2 - 0.03, cx + larg / 2 + 0.03, y, y + 0.06, cz + face * (prof / 2 + 0.03) - 0.03, cz + face * (prof / 2 + 0.03) + 0.03, "#3A3C44");
    // porche : plancher, poteaux, toit
    const zp = cz + face * (prof / 2 + 1.6);
    bx(w, cx - larg / 2 + 0.4, cx + larg / 2 - 0.4, 0.5, 0.75, Math.min(zp - face * 1.6, zp + face * 1.6), Math.max(zp - face * 1.6, zp + face * 1.6), "#6A5444");
    for (const dx of [-larg / 2 + 0.7, -1.2, 1.2, larg / 2 - 0.7]) bx(w, cx + dx - 0.14, cx + dx + 0.14, 0.75, 3.6, zp + face * 1.3 - 0.14, zp + face * 1.3 + 0.14, "#D8D2C4");
    bx(w, cx - larg / 2 + 0.2, cx + larg / 2 - 0.2, 3.6, 3.85, Math.min(zp - face * 1.7, zp + face * 1.7), Math.max(zp - face * 1.7, zp + face * 1.7), toit);
    for (let i = 0; i < 6; i++) bx(w, cx - larg / 2 + 0.7, cx + larg / 2 - 0.7, 1.1 + i * 0.0, 1.25, zp + face * 1.3 - 0.06, zp + face * 1.3 + 0.06, "#D8D2C4");
    // porte et fenêtres (quelques-unes allumées)
    const zf = cz + face * (prof / 2 + 0.06);
    bx(h, cx - 0.7, cx + 0.7, 0.75, 3.1, zf - 0.05, zf + 0.05, "#3A2A20");
    for (const dx of [-larg / 2 + 1.9, larg / 2 - 1.9]) {
      const on = alea(k * 7 + dx) < 0.55;
      bx(on ? f : h, cx + dx - 0.75, cx + dx + 0.75, 1.5, 3.0, zf - 0.04, zf + 0.04, on ? "#FFC77A" : "#1A1E2A");
      const on2 = alea(k * 11 + dx) < 0.35;
      bx(on2 ? f : h, cx + dx - 0.65, cx + dx + 0.65, haut - 2.3, haut - 1.0, zf - 0.04, zf + 0.04, on2 ? "#FFD79A" : "#1A1E2A");
    }
  };
  const COLS = ["#7D8C9A", "#B8A98A", "#7E8F78", "#9A6A5A", "#A8A8A0", "#8A7C9A"];
  const TOITS = ["#3A3440", "#2E3238", "#4A3A34"];
  [-34, -16, 2, 20, 38].forEach((x, i) => maison(x + (i === 2 ? 3 : 0), -30 - alea(i) * 3, 11, 9, 6.8 + alea(i + 4) * 1.4, COLS[i % COLS.length], TOITS[i % 3], 1, i));
  [-28, -8, 14, 34].forEach((x, i) => maison(x, 24 + alea(i + 9) * 2, 11, 9, 6.6, COLS[(i + 3) % COLS.length], TOITS[(i + 1) % 3], -1, i + 10));
  // haies, arbres
  for (let i = 0; i < 16; i++) v.boule([-44 + i * 6 + alea(i) * 2, 0.9, -21.5], [2.2, 1.4, 1.4], i % 2 ? "#1E3A26" : "#24432C", 0);
  for (let i = 0; i < 9; i++) {
    const x = -48 + i * 12 + alea(i + 3) * 4;
    const z = -40 - alea(i + 7) * 6;
    v.cylindre([x, 0, z], 0.5, 6, "#3A2A1E", 6);
    v.boule([x, 9, z], [4.6, 5, 4.6], i % 2 ? "#1C3624" : "#22402A", 0);
  }
  // poubelle et boîte aux lettres
  bx(h, -9.4, -8.4, 0, 1.4, -5.6, -4.8, "#3A4A3A");
  bx(w, 10.6, 10.8, 0, 1.6, -6.4, -6.2, "#4A3524");
  bx(h, 10.3, 11.1, 1.6, 2.1, -6.6, -6.0, "#5A6A7A");
  // loin : silhouettes de la ville et collines
  for (let i = 0; i < 34; i++) {
    const x = -260 + i * 16 + alea(i) * 6;
    const hh = 8 + alea(i + 9) * 26 + (Math.abs(x) < 60 ? 14 : 0);
    const ww = 10 + alea(i + 31) * 10;
    const z = -170 - alea(i + 17) * 30;
    bx(l, x - ww / 2, x + ww / 2, 0, hh, z - 5, z + 5, i % 2 ? "#1A2140" : "#20284A");
    for (let k = 0; k < 6; k++) if (alea(i * 13 + k) < 0.5) bx(f, x + (alea(i * 7 + k * 3) - 0.5) * (ww - 2), x + (alea(i * 7 + k * 3) - 0.5) * (ww - 2) + 1.0, 3 + alea(i * 5 + k) * (hh - 5), 4.3 + alea(i * 5 + k) * (hh - 5), z + 5.05, z + 5.3, alea(i + k) < 0.75 ? "#FFC77A" : "#9FC4FF");
  }
  for (let i = 0; i < 30; i++) l.boule([-240 + i * 17, 5, -110 - alea(i + 80) * 14], [12, 9, 10], i % 2 ? "#14221C" : "#182A20", 0);
  return { sol: s.construire(), maison: h.construire(), bois: w.construire(), fen: f.construire(), loin: l.construire(), veg: v.construire() };
}

// =============================================================================== A : la grande arène illuminée
export type ZonesArene = { sol: G3; gradins: G3; foule: G3; foule2: G3; mur: G3; led: G3; struct: G3 };
export const AR = { X: 25, Z: 14.5, N: 16, PAS: 1.5, HAUT: 0.95 };
function construireArene(): ZonesArene {
  const s = new Batisseur(false);
  const g = new Batisseur(false);
  const f1 = new Batisseur(false);
  const f2 = new Batisseur(false);
  const m = new Batisseur(true);
  const d = new Batisseur(false);
  const t = new Batisseur(false);
  bx(s, -40, 40, -0.3, 0, -30, 30, "#141A30");
  parquet(s, 23, 12.5, ["#D69A55", "#DFA662", "#CF914C"], 0.01, 28);
  lignesTerrain(s, 23, 12.5, "#FFF4DC", "#1C2A55");
  s.disque([0, 0.035, 0], 3.4, "#1C2A55", 40);
  s.disque([0, 0.04, 0], 1.5, "#F5C542", 30);
  // bord de terrain orange (bande unie)
  fl(s, -25, 25, -14.5, -12.9, 0.015, "#C45A1A");
  fl(s, -25, 25, 12.9, 14.5, 0.015, "#C45A1A");
  cuvette(g, AR.X, AR.Z, AR.N, AR.PAS, AR.HAUT, "#1A2448", "#22305A");
  fouleCuvette(f1, AR.X, AR.Z, AR.N, AR.PAS, AR.HAUT, CHEMISES_INTRO, 1, 0.93, 0.08);
  fouleCuvette(f2, AR.X, AR.Z, AR.N, AR.PAS, AR.HAUT, CHEMISES_INTRO, 1, 0.93, 0.55);
  // mur et anneau LED doré au-dessus des gradins (sans inscription)
  const X2 = AR.X + AR.N * AR.PAS + 1.5;
  const Z2 = AR.Z + AR.N * AR.PAS + 1.5;
  const Y2 = AR.N * AR.HAUT;
  bx(m, -X2, X2, Y2, Y2 + 14, -Z2 - 0.6, -Z2, "#10162C");
  bx(m, -X2, X2, Y2, Y2 + 14, Z2, Z2 + 0.6, "#10162C");
  bx(m, -X2 - 0.6, -X2, Y2, Y2 + 14, -Z2, Z2, "#10162C");
  bx(m, X2, X2 + 0.6, Y2, Y2 + 14, -Z2, Z2, "#10162C");
  bx(d, -X2, X2, Y2 + 0.6, Y2 + 1.6, -Z2 + 0.05, -Z2 + 0.25, "#F5A53A");
  bx(d, -X2, X2, Y2 + 0.6, Y2 + 1.6, Z2 - 0.25, Z2 - 0.05, "#F5A53A");
  bx(d, -X2 + 0.05, -X2 + 0.25, Y2 + 0.6, Y2 + 1.6, -Z2, Z2, "#F5A53A");
  bx(d, X2 - 0.25, X2 - 0.05, Y2 + 0.6, Y2 + 1.6, -Z2, Z2, "#F5A53A");
  // bandeau bas autour du terrain (panneaux unis orange/or alternés, sans texte)
  for (let x = -24; x < 24; x += 6) {
    bx(d, x + 0.1, x + 5.9, 0, 1.1, -AR.Z - 0.4, -AR.Z - 0.1, x % 12 === 0 ? "#E8701A" : "#F5C542");
    bx(d, x + 0.1, x + 5.9, 0, 1.1, AR.Z + 0.1, AR.Z + 0.4, x % 12 === 0 ? "#F5C542" : "#E8701A");
  }
  // toit, passerelle des projecteurs, écran cubique (faces vides)
  bx(t, -X2 - 1, X2 + 1, Y2 + 14, Y2 + 15, -Z2 - 1, Z2 + 1, "#080B18");
  for (let x = -40; x <= 40; x += 10) bx(t, x - 0.3, x + 0.3, Y2 + 12, Y2 + 14, -Z2, Z2, "#151B30");
  bx(t, -22, 22, Y2 + 9, Y2 + 9.4, -11.5, -11, "#20283F");
  bx(t, -22, 22, Y2 + 9, Y2 + 9.4, 11, 11.5, "#20283F");
  bx(t, -5, 5, 18.5, 25, -4, 4, "#0C0F1C");
  bx(d, -4.6, 4.6, 19, 24.5, -4.06, -3.98, "#E88A2E");
  bx(d, -4.6, 4.6, 19, 24.5, 3.98, 4.06, "#E88A2E");
  bx(d, -5.06, -4.98, 19, 24.5, -3.6, 3.6, "#F0A040");
  bx(d, 4.98, 5.06, 19, 24.5, -3.6, 3.6, "#F0A040");
  bx(t, -0.2, 0.2, 25, Y2 + 14, -0.2, 0.2, "#151B30");
  supportPanier(t, 1, 20.6, H_PANIER, "#1E2438", "#BFD6F0", "#FFFFFF");
  supportPanier(t, -1, 20.6, H_PANIER, "#1E2438", "#BFD6F0", "#FFFFFF");
  return { sol: s.construire(), gradins: g.construire(), foule: f1.construire(), foule2: f2.construire(), mur: m.construire(), led: d.construire(), struct: t.construire() };
}

// =============================================================================== L : le gymnase de lycée
export type ZonesLycee = { sol: G3; mur: G3; bois: G3; foule: G3; ban: G3 };
function construireLycee(): ZonesLycee {
  const s = new Batisseur(true);
  const m = new Batisseur(true);
  const w = new Batisseur(true);
  const f = new Batisseur(true);
  const b = new Batisseur(true);
  parquet(s, 32, 20, ["#A8743E", "#B07B44"], 0, 18);
  parquet(s, 21, 11.5, ["#D2A062", "#DAAA6C", "#CB9858"], 0.01, 24);
  lignesTerrain(s, 21, 11.5, "#F6F0E0", "#7A2E2A");
  s.disque([0, 0.035, 0], 3.3, "#7A2E2A", 36);
  // murs de briques chaudes, joints
  const BR = "#7A4B36";
  bx(m, -32, 32, 0, 15, -20.6, -20, BR);
  bx(m, -32, 32, 0, 15, 20, 20.6, BR);
  bx(m, -32.6, -32, 0, 15, -20, 20, BR);
  bx(m, 32, 32.6, 0, 15, -20, 20, BR);
  for (let y = 0.9; y < 15; y += 0.9) {
    bx(m, -32, 32, y, y + 0.06, -20.02, -19.98, "#9A6A52");
    bx(m, -32.02, -31.98, y, y + 0.06, -20, 20, "#9A6A52");
    bx(m, 31.98, 32.02, y, y + 0.06, -20, 20, "#9A6A52");
  }
  bx(m, -32.6, 32.6, 15, 15.6, -20.6, 20.6, "#2A2420");
  for (let x = -28; x <= 28; x += 8) bx(m, x - 0.25, x + 0.25, 13.6, 15, -20, 20, "#3A3028");
  // gradins de bois tirés (côté nord) et foule clairsemée
  gradins(w, -20, 20, -13.5, -1, 7, 0.95, 0.62, "#8A5E36", "#7A5230");
  let k = 300;
  for (let i = 0; i < 7; i++)
    for (let x = -19.3; x <= 19.3; x += 1.4) {
      k++;
      if (alea(k * 0.9) < 0.42) personne(f, x, (i + 1) * 0.62, -13.5 - i * 0.95 - 0.45, k, ["#7A2E2A", "#F2F2F2", "#E8C14A", "#2A2A30", "#5A6A8A", "#C8B89A"]);
    }
  // gradins repliés côté sud
  for (let j = 0; j < 5; j++) bx(w, -18, 18, 0, 1.4 + j * 1.0, 18.2 + j * 0.35, 18.6 + j * 0.35, j % 2 ? "#6A4428" : "#7A5230");
  // bannières unies (aucun texte) sur les murs
  for (let i = 0; i < 6; i++) {
    const x = -22.5 + i * 9;
    const c = ["#7A2E2A", "#E8C14A", "#F2F2F2"][i % 3];
    bx(b, x - 1.5, x + 1.5, 8.8, 13.0, -19.95, -19.85, c);
    b.dans([x, 8.8, -19.9], 0, () => b.pignon([0, -1.0, 0], 3.0, 1.0, 0.08, c));
  }
  // tableau de score (bloc sombre, diodes éteintes)
  bx(b, -4, 4, 9.6, 12.6, 19.7, 19.95, "#121214");
  supportPanier(b, 1, 18.6, H_PANIER, "#2A2A2E", "#DCE6F0", "#F4F4F4");
  supportPanier(b, -1, 18.6, H_PANIER, "#2A2A2E", "#DCE6F0", "#F4F4F4");
  return { sol: s.construire(), mur: m.construire(), bois: w.construire(), foule: f.construire(), ban: b.construire() };
}
export const PROJ_LYCEE: Array<[number, number]> = [[-15, -6], [-5, -6], [5, -6], [15, -6], [-15, 6], [-5, 6], [5, 6], [15, 6]];

// =============================================================================== O : le terrain olympique
export type ZonesOlympique = { sol: G3; gradins: G3; foule: G3; mur: G3; ban: G3 };
export const OL = { X: 26, Z: 16, N: 13, PAS: 1.5, HAUT: 0.95 };
function construireOlympique(): ZonesOlympique {
  const s = new Batisseur(false);
  const g = new Batisseur(false);
  const f = new Batisseur(false);
  const m = new Batisseur(true);
  const b = new Batisseur(false);
  bx(s, -40, 40, -0.3, 0, -30, 30, "#1E5AA8");
  fl(s, -OL.X, OL.X, -OL.Z, OL.Z, 0.005, "#2A6CC0");
  parquet(s, 23, 12.5, ["#E2C08E", "#E8C898", "#DCB884"], 0.01, 28);
  lignesTerrain(s, 23, 12.5, "#FFFFFF", "#2A6CC0");
  s.disque([0, 0.035, 0], 3.4, "#2A6CC0", 40);
  cuvette(g, OL.X, OL.Z, OL.N, OL.PAS, OL.HAUT, "#D8DEE8", "#C4CCD8");
  fouleCuvette(f, OL.X, OL.Z, OL.N, OL.PAS, OL.HAUT, ["#FFFFFF", "#F2F2F2", "#2A6CC0", "#1E3A7A", "#E8C14A", "#C8232C", "#9AA4B4", "#2F9E8F"], 7, 0.9, 0.2);
  const X2 = OL.X + OL.N * OL.PAS + 1.5;
  const Z2 = OL.Z + OL.N * OL.PAS + 1.5;
  const Y2 = OL.N * OL.HAUT;
  bx(m, -X2, X2, Y2, Y2 + 16, -Z2 - 0.6, -Z2, "#E6EAF2");
  bx(m, -X2, X2, Y2, Y2 + 16, Z2, Z2 + 0.6, "#E6EAF2");
  bx(m, -X2 - 0.6, -X2, Y2, Y2 + 16, -Z2, Z2, "#E6EAF2");
  bx(m, X2, X2 + 0.6, Y2, Y2 + 16, -Z2, Z2, "#E6EAF2");
  bx(m, -X2 - 1, X2 + 1, Y2 + 16, Y2 + 17, -Z2 - 1, Z2 + 1, "#C9D0DC");
  // grandes bannières verticales unies (bleu, blanc, or, sarcelle), aucun symbole
  const BAN = ["#1E5AA8", "#FFFFFF", "#E8C14A", "#2F9E8F", "#C8232C"];
  for (let i = 0; i < 11; i++) {
    const x = -X2 + 6 + i * ((2 * X2 - 12) / 10);
    bx(b, x - 1.6, x + 1.6, Y2 + 2, Y2 + 13, -Z2 + 0.65, -Z2 + 0.8, BAN[i % BAN.length]);
    bx(b, x - 1.6, x + 1.6, Y2 + 2, Y2 + 13, Z2 - 0.8, Z2 - 0.65, BAN[(i + 2) % BAN.length]);
  }
  // panneaux lumineux du plafond
  for (let x = -24; x <= 24; x += 12) for (const z of [-8, 8]) bx(b, x - 4, x + 4, Y2 + 15.6, Y2 + 15.9, z - 2, z + 2, "#FFFFFF");
  supportPanier(b, 1, 20.6, H_PANIER, "#1E3A7A", "#DCEBFA", "#FFFFFF");
  supportPanier(b, -1, 20.6, H_PANIER, "#1E3A7A", "#DCEBFA", "#FFFFFF");
  return { sol: s.construire(), gradins: g.construire(), foule: f.construire(), mur: m.construire(), ban: b.construire() };
}

// =============================================================================== mémo de module (chaque décor construit une seule fois)
const cache: Record<string, unknown> = {};
const une = <T>(cle: string, f: () => T): T => (cache[cle] ??= f()) as T;
export const gym = () => une("G", construireGym);
export const quartier = () => une("Q", construireQuartier);
export const arene = () => une("A", construireArene);
export const lycee = () => une("L", construireLycee);
export const olympique = () => une("O", construireOlympique);

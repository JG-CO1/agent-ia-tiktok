/**
 * Stade de football GÉNÉRIQUE du lieu « portugal » (vidéo Ronaldo, agent D) — copie adaptée du stade Messi « qatar » : géométrie FIXE fusionnée par zones teintées, paramétrée par une palette.
 * Aucun logo, aucune inscription, aucun lettrage : tribunes en cuvette « super-ellipse » (presque rectangulaire), toit-anneau ouvert au centre,
 * écran géant suspendu au-dessus du but +x (le tableau de score, texture dynamique dessinée à part), pelouse rayée, lignes blanches,
 * deux cages avec filets, poteaux de corner, panneaux LED unis, bancs de touche, tunnel des joueurs (côté −z).
 *   Repère : x = longueur (−LX … LX), z = largeur (−LZ … LZ), y vers le haut. Un adulte (échelle 1) mesure ≈ 3 unités.
 *   Buts à x = ±LX (barre à y = HB) ; point de penalty à x = ±XP.
 */
import * as THREE from "three";
import { Batisseur, type V3 } from "../../../../geo";
import { alea } from "./outils";

const PI = Math.PI;
export const LX = 70;
export const LZ = 45;
/** demi-largeur des buts, hauteur de la barre, profondeur du filet */
export const BZ = 6;
export const HB = 4.2;
export const PF = 3.2;
/** point de penalty */
export const XP = 54;
/** cuvette : demi-axes du premier rang, exposant de la super-ellipse */
export const A0 = 84;
export const B0 = 58;
export const NE = 5;
export const NR = 20;
export const PROF = 1.7;
export const MONTEE = 0.95;
export const hRang = (i: number) => 1.3 + i * MONTEE;
export const H_TOIT = 30;
/** écran géant (tableau) au-dessus du but +x : centre, largeur, hauteur ; face vers −x */
export const ECRAN: V3 = [96, 21, 0];
export const ECRAN_L = 30;
export const ECRAN_H = 13;
/** bancs de touche (côté −z) et tunnel */
export const BANC_X = -16;
export const BANC_Z = -52.5;
export const TUNNEL_Z = -LZ - 13.5;

export type Palette = {
  herbeA: string;
  herbeB: string;
  bord: string;
  ligne: string;
  siegesA: string;
  siegesB: string;
  beton: string;
  toit: string;
  dessousToit: string;
  structure: string;
  led: string[];
  lumiere: string;
  foule: string[];
  peaux: string[];
};

/** point de la super-ellipse du rang i (d = fraction de profondeur dans le rang) */
export function bord(i: number, u: number, d = 0.5): V3 {
  const o = (i + d) * PROF;
  const c = Math.cos(u);
  const s = Math.sin(u);
  const e = 2 / NE;
  return [Math.sign(c) * Math.abs(c) ** e * (A0 + o), 0, Math.sign(s) * Math.abs(s) ** e * (B0 + o)];
}
const NSEG = 96;

export type ZonesStade = {
  pelouse: THREE.BufferGeometry;
  lignes: THREE.BufferGeometry;
  tribunes: THREE.BufferGeometry;
  toit: THREE.BufferGeometry;
  structure: THREE.BufferGeometry;
  lumineux: THREE.BufferGeometry;
  filetM: THREE.BufferGeometry;
  filetP: THREE.BufferGeometry;
};

const bx = (b: Batisseur, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: string, lum = 1) =>
  b.boite([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [x1 - x0, y1 - y0, z1 - z0], c, undefined, lum);

function trait(b: Batisseur, x0: number, z0: number, x1: number, z1: number, l: number, c: string, y = 0.03) {
  const dx = x1 - x0;
  const dz = z1 - z0;
  const n = Math.hypot(dx, dz) || 1;
  const nx = (-dz / n) * (l / 2);
  const nz = (dx / n) * (l / 2);
  b.quad([x0 + nx, y, z0 + nz], [x0 - nx, y, z0 - nz], [x1 - nx, y, z1 - nz], [x1 + nx, y, z1 + nz], c);
}
function arc(b: Batisseur, cx: number, cz: number, r: number, a0: number, a1: number, n: number, l: number, c: string) {
  for (let i = 0; i < n; i++) {
    const u = a0 + ((a1 - a0) * i) / n;
    const v = a0 + ((a1 - a0) * (i + 1)) / n;
    trait(b, cx + r * Math.cos(u), cz + r * Math.sin(u), cx + r * Math.cos(v), cz + r * Math.sin(v), l, c);
  }
}
/** Bloc orienté le long de la cuvette entre u0 et u1 (rang i), de y0 à y1, profondeur [d0, d1] (fractions de rang). */
function segment(b: Batisseur, i: number, u0: number, u1: number, y0: number, y1: number, c: string, d0 = 0, d1 = 1, lum = 1) {
  const a = bord(i, u0, (d0 + d1) / 2);
  const e = bord(i, u1, (d0 + d1) / 2);
  const m: V3 = [(a[0] + e[0]) / 2, 0, (a[2] + e[2]) / 2];
  const L = Math.hypot(e[0] - a[0], e[2] - a[2]) + 0.14;
  const ry = Math.atan2(e[0] - a[0], e[2] - a[2]) + PI / 2;
  b.dans(m, ry, () => b.boite([0, (y0 + y1) / 2, 0], [L, Math.max(0.02, y1 - y0), (d1 - d0) * PROF], c, undefined, lum));
}
/** le segment u est-il dans l'ouverture du tunnel (côté −z, |x| < 5) pour les rangs bas ? */
const dansTunnel = (i: number, u: number) => i <= 5 && Math.sin(u) < 0 && Math.abs(bord(i, u)[0]) < 5;

export function construireStade(P: Palette, deuxEcrans = false): ZonesStade {
  const pe = new Batisseur(true);
  const li = new Batisseur(true);
  const tr = new Batisseur(true);
  const to = new Batisseur(true);
  const st = new Batisseur(true);
  const lu = new Batisseur(true);
  const fiP = new Batisseur(true);
  const fiM = new Batisseur(true);

  // ---------- pelouse : bandes alternées sur toute la cuvette, bord de piste
  bx(pe, -150, 150, -0.6, -0.02, -120, 120, P.bord);
  const nb = 16;
  for (let j = 0; j < nb; j++) {
    const x0 = -A0 + 4 + (j * (2 * A0 - 8)) / nb;
    const x1 = -A0 + 4 + ((j + 1) * (2 * A0 - 8)) / nb;
    pe.quad([x0, 0.0, -B0 + 3], [x0, 0.0, B0 - 3], [x1, 0.0, B0 - 3], [x1, 0.0, -B0 + 3], j % 2 ? P.herbeA : P.herbeB, 0.97 + alea(j * 3.1) * 0.06);
  }
  // ---------- lignes
  const L = P.ligne;
  const lw = 0.32;
  trait(li, -LX, -LZ, LX, -LZ, lw, L);
  trait(li, -LX, LZ, LX, LZ, lw, L);
  trait(li, -LX, -LZ, -LX, LZ, lw, L);
  trait(li, LX, -LZ, LX, LZ, lw, L);
  trait(li, 0, -LZ, 0, LZ, lw, L);
  arc(li, 0, 0, 13, 0, 2 * PI, 48, lw, L);
  li.disque([0, 0.035, 0], 0.45, L, 12);
  for (const sg of [-1, 1]) {
    const xg = sg * LX;
    // surface de réparation (24 × 56), surface de but (8 × 26), point, arc
    trait(li, xg, -28, xg - sg * 24, -28, lw, L);
    trait(li, xg, 28, xg - sg * 24, 28, lw, L);
    trait(li, xg - sg * 24, -28, xg - sg * 24, 28, lw, L);
    trait(li, xg, -13, xg - sg * 8, -13, lw, L);
    trait(li, xg, 13, xg - sg * 8, 13, lw, L);
    trait(li, xg - sg * 8, -13, xg - sg * 8, 13, lw, L);
    li.disque([sg * XP, 0.035, 0], 0.4, L, 12);
    const a = Math.acos(8 / 13);
    arc(li, sg * XP, 0, 13, sg > 0 ? PI - a : -a, sg > 0 ? PI + a : a, 16, lw, L);
    for (const sz of [-1, 1]) arc(li, xg, sz * LZ, 2, sg > 0 ? (sz > 0 ? PI : PI / 2) : sz > 0 ? -PI / 2 : 0, sg > 0 ? (sz > 0 ? (3 * PI) / 2 : PI) : sz > 0 ? 0 : PI / 2, 6, lw, L);
  }
  // ---------- cages : poteaux, barre, montants arrière, filet en grille
  for (const sg of [-1, 1]) {
    const xg = sg * LX;
    const xb = xg + sg * PF;
    const fi = sg > 0 ? fiP : fiM;
    for (const sz of [-1, 1]) {
      bx(st, xg - 0.17, xg + 0.17, 0, HB + 0.17, sz * BZ - 0.17, sz * BZ + 0.17, "#F6F6F2", 1.15);
      bx(st, Math.min(xg, xb) - 0.05, Math.max(xg, xb) + 0.05, HB - 0.65, HB - 0.55, sz * BZ - 0.05, sz * BZ + 0.05, "#C8CCD0");
      bx(st, xb - 0.06, xb + 0.06, 0, HB - 0.55, sz * BZ - 0.06, sz * BZ + 0.06, "#C8CCD0");
    }
    bx(st, xg - 0.17, xg + 0.17, HB, HB + 0.34, -BZ - 0.17, BZ + 0.17, "#F6F6F2", 1.15);
    // filet (grille de fils) : fond, toit, côtés
    const fil = "#E6EAEE";
    const e = 0.045;
    for (let z = -BZ; z <= BZ + 0.01; z += 0.75) bx(fi, xb - e, xb + e, 0, HB - 0.6, z - e, z + e, fil);
    for (let y = 0.3; y <= HB - 0.6; y += 0.75) bx(fi, xb - e, xb + e, y - e, y + e, -BZ, BZ, fil);
    for (let z = -BZ; z <= BZ + 0.01; z += 0.75) bx(fi, Math.min(xg, xb), Math.max(xg, xb), HB - 0.6 - e, HB - 0.6 + e, z - e, z + e, fil);
    for (let k = 0; k <= 4; k++) {
      const x = xg + (sg * PF * k) / 4;
      bx(fi, x - e, x + e, HB - 0.6 - e, HB - 0.6 + e, -BZ, BZ, fil);
      for (const sz of [-1, 1]) bx(fi, x - e, x + e, 0, HB - 0.6, sz * BZ - e, sz * BZ + e, fil);
    }
    for (const sz of [-1, 1]) for (let y = 0.3; y <= HB - 0.6; y += 0.75) bx(fi, Math.min(xg, xb), Math.max(xg, xb), y - e, y + e, sz * BZ - e, sz * BZ + e, fil);
  }
  // poteaux de corner (fanions unis)
  for (const sg of [-1, 1])
    for (const sz of [-1, 1]) {
      bx(st, sg * LX - 0.07, sg * LX + 0.07, 0, 2.6, sz * LZ - 0.07, sz * LZ + 0.07, "#F2F2F2");
      bx(st, sg * LX - 0.02, sg * LX + 0.02, 1.9, 2.6, sz * LZ, sz * LZ + sz * 0.9, P.led[0], 1.2);
    }
  // panneaux LED autour du terrain (cellules unies, aucun texte)
  const panneau = (x0: number, z0: number, x1: number, z1: number) => {
    const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / 6);
    for (let k = 0; k < n; k++) {
      const a = k / n;
      const b = (k + 1) / n;
      const xa = x0 + (x1 - x0) * a;
      const za = z0 + (z1 - z0) * a;
      const xb2 = x0 + (x1 - x0) * b;
      const zb = z0 + (z1 - z0) * b;
      const m: V3 = [(xa + xb2) / 2, 0, (za + zb) / 2];
      const ry = Math.atan2(xb2 - xa, zb - za) + PI / 2;
      lu.dans(m, ry, () => lu.boite([0, 0.6, 0], [Math.hypot(xb2 - xa, zb - za) - 0.12, 1.1, 0.25], P.led[k % P.led.length], undefined, 0.85 + alea(k * 1.3 + x0) * 0.3));
      st.dans(m, ry, () => st.boite([0, 0.6, -0.25], [Math.hypot(xb2 - xa, zb - za), 1.2, 0.3], P.structure));
    }
  };
  panneau(-LX + 2, -LZ - 5, -24, -LZ - 5);
  panneau(24, -LZ - 5, LX - 2, -LZ - 5);
  panneau(-LX + 2, LZ + 5, LX - 2, LZ + 5);
  panneau(LX + 7, -LZ + 6, LX + 7, -BZ - 6);
  panneau(LX + 7, BZ + 6, LX + 7, LZ - 6);
  panneau(-LX - 7, -LZ + 6, -LX - 7, -BZ - 6);
  panneau(-LX - 7, BZ + 6, -LX - 7, LZ - 6);
  // bancs de touche (côté −z) : coque, assise, toit transparent figuré par un cadre
  for (const xb of [BANC_X, -BANC_X]) {
    bx(st, xb - 7, xb + 7, 0, 0.9, BANC_Z - 1.2, BANC_Z + 0.2, "#2A2F38");
    bx(st, xb - 7, xb + 7, 0.9, 3.1, BANC_Z - 1.5, BANC_Z - 1.2, "#2A2F38");
    bx(st, xb - 7.3, xb - 7, 0, 3.6, BANC_Z - 1.5, BANC_Z + 1.6, "#3A404C");
    bx(st, xb + 7, xb + 7.3, 0, 3.6, BANC_Z - 1.5, BANC_Z + 1.6, "#3A404C");
    bx(st, xb - 7.3, xb + 7.3, 3.6, 3.8, BANC_Z - 1.5, BANC_Z + 1.6, "#3A404C");
    for (let k = 0; k < 7; k++) bx(lu, xb - 6.6 + k * 2, xb - 5.0 + k * 2, 0.9, 1.15, BANC_Z - 1.15, BANC_Z + 0.1, "#4E6E9A", 0.9);
  }

  // ---------- cuvette : rangs, sièges, vomitoires
  for (let i = 0; i < NR; i++) {
    const h = hRang(i);
    for (let s = 0; s < NSEG; s++) {
      const u0 = (s / NSEG) * 2 * PI;
      const u1 = ((s + 1) / NSEG) * 2 * PI;
      if (dansTunnel(i, (u0 + u1) / 2)) continue;
      const c = i % 2 ? P.siegesA : P.siegesB;
      segment(tr, i, u0, u1, 0, h, c);
      segment(tr, i, u0, u1, h - 0.45, h - 0.2, P.beton, 0, 0.06);
    }
  }
  // tunnel : bouche sombre et parois
  bx(st, -5.2, 5.2, 0, 6.8, TUNNEL_Z - 3, TUNNEL_Z - 2.6, "#07080C");
  bx(st, -5.6, -5.0, 0, 7.2, TUNNEL_Z - 3, -B0 + 0.5, P.beton);
  bx(st, 5.0, 5.6, 0, 7.2, TUNNEL_Z - 3, -B0 + 0.5, P.beton);
  bx(st, -5.6, 5.6, 6.8, 7.4, TUNNEL_Z - 3, -B0 + 0.5, P.beton);
  bx(pe, -5, 5, 0.0, 0.02, TUNNEL_Z - 2.6, -B0 + 0.5, "#2C2F35");
  // bandeau lumineux au premier rang (cellules, sans texte)
  for (let s = 0; s < NSEG * 2; s++) {
    const u0 = (s / (NSEG * 2)) * 2 * PI;
    const u1 = ((s + 1) / (NSEG * 2)) * 2 * PI;
    if (dansTunnel(0, (u0 + u1) / 2)) continue;
    segment(lu, 0, u0, u1, 0.25, 1.05, P.led[Math.floor(alea(s * 1.7) * P.led.length)], -0.06, 0.0, 0.8 + alea(s * 0.7) * 0.4);
  }
  // ---------- enceinte : mur extérieur, toit-anneau, piliers, anneau de projecteurs
  const HM = hRang(NR - 1);
  for (let s = 0; s < NSEG; s++) {
    const u0 = (s / NSEG) * 2 * PI;
    const u1 = ((s + 1) / NSEG) * 2 * PI;
    segment(st, NR, u0, u1, 0, H_TOIT + 1.5, P.structure, 0, 0.5);
    // toit : anneau du rang NR−12 au rang NR+1 (porte-à-faux au-dessus des gradins)
    for (let k = -12; k <= 0; k += 3) {
      segment(to, NR + k, u0, u1, H_TOIT - 0.5 + k * 0.1, H_TOIT + 0.4 + k * 0.1, P.toit, -1.5, 1.6);
      segment(to, NR + k, u0, u1, H_TOIT - 0.9 + k * 0.1, H_TOIT - 0.5 + k * 0.1, P.dessousToit, -1.5, 1.6);
    }
    // rampe de projecteurs sous le bord du toit
    segment(lu, NR - 13, u0, u1, H_TOIT - 2.6, H_TOIT - 2.1, s % 3 === 0 ? "#FFFFFF" : P.lumiere, 0, 0.4, 1.5);
    // garde-corps du haut
    segment(st, NR - 1, u0, u1, HM, HM + 1.2, P.beton, 0.85, 1.0);
    // piliers du toit
    if (s % 6 === 0) {
      const p = bord(NR - 1, u0, 0.9);
      st.boite([p[0], HM + (H_TOIT - HM) / 2, p[2]], [0.8, H_TOIT - HM, 0.8], P.structure);
    }
  }
  // écran géant suspendu (cadre) au-dessus du but +x
  const [ex, ey, ez] = ECRAN;
  bx(st, ex - 0.4, ex + 1.6, ey - ECRAN_H / 2 - 0.8, ey + ECRAN_H / 2 + 0.8, ez - ECRAN_L / 2 - 0.8, ez + ECRAN_L / 2 + 0.8, "#101318");
  for (const dz of [-10, 10]) bx(st, ex + 0.2, ex + 0.6, ey + ECRAN_H / 2, H_TOIT, dz - 0.2, dz + 0.2, P.structure);
  if (deuxEcrans) {
    bx(st, -ex - 1.6, -ex + 0.4, ey - ECRAN_H / 2 - 0.8, ey + ECRAN_H / 2 + 0.8, ez - ECRAN_L / 2 - 0.8, ez + ECRAN_L / 2 + 0.8, "#101318");
    for (const dz of [-10, 10]) bx(st, -ex - 0.6, -ex - 0.2, ey + ECRAN_H / 2, H_TOIT, dz - 0.2, dz + 0.2, P.structure);
  }
  return {
    pelouse: pe.construire(),
    lignes: li.construire(),
    tribunes: tr.construire(),
    toit: to.construire(),
    structure: st.construire(),
    lumineux: lu.construire(),
    filetM: fiM.construire(),
    filetP: fiP.construire(),
  };
}

/** Ville de tours en blocs au-delà du stade (silhouette générique, fenêtres allumées, aucune tour reconnaissable). */
export function construireVille(graine = 1, couleur = "#1A2130", fenetre = "#F2D79A"): { tours: THREE.BufferGeometry; fenetres: THREE.BufferGeometry } {
  const t = new Batisseur(true);
  const f = new Batisseur(true);
  for (let i = 0; i < 46; i++) {
    const u = -0.2 + (i / 46) * 2.4 + alea(i * 3.7 + graine) * 0.04 + PI * 0.5;
    const r = 175 + alea(i * 1.9 + graine) * 110;
    const x = Math.sin(u) * r * 1.2;
    const z = Math.cos(u) * r;
    const w = 12 + alea(i * 5.3 + graine) * 16;
    const h = 45 + alea(i * 7.1 + graine) ** 1.6 * 120;
    const ry = Math.atan2(-x, -z);
    t.dans([x, 0, z], ry, () => {
      t.boite([0, h / 2, 0], [w, h, w], couleur);
      if (alea(i * 2.2) > 0.6) t.boite([0, h + 4, 0], [w * 0.55, 8, w * 0.55], couleur);
    });
    f.dans([x, 0, z], ry, () => {
      const nc = Math.floor(w / 3.2);
      for (let y = 6; y < h - 3; y += 4.2)
        for (let c = 0; c < nc; c++) {
          if (alea(i * 31 + y * 7 + c * 3) > 0.42) continue;
          f.boite([-w / 2 + 1.6 + c * 3.2, y, w / 2 + 0.05], [1.6, 1.8, 0.1], fenetre, undefined, 0.7 + alea(i + y + c) * 0.5);
        }
    });
  }
  return { tours: t.construire(), fenetres: f.construire() };
}

// ====================================================================== Foule (silhouettes fusionnées, quatre zones de rythmes différents)
export type EtatFoule = "assis" | "debout" | "bras";
export function construireFoule(P: Palette, etat: EtatFoule, rangs = NR - 2): THREE.BufferGeometry[] {
  const g = [0, 1, 2, 3].map(() => new Batisseur(true));
  let idx = 0;
  const CHEV = ["#17120F", "#3A2A20", "#7A5A38", "#2A2A2A", "#0C0A09"];
  const place = (p: V3, face: number) => {
    const b = g[Math.floor(alea(idx * 3.17 + 0.5) * 4)];
    const sh = P.foule[Math.floor(alea(idx * 1.31 + 7) * P.foule.length)];
    const pe = P.peaux[Math.floor(alea(idx * 2.71 + 3) * P.peaux.length)];
    const ch = CHEV[Math.floor(alea(idx * 4.13 + 1) * CHEV.length)];
    b.dans(p, face, () => {
      if (etat === "assis") {
        b.boite([0, 0.75, 0], [0.85, 0.95, 0.6], sh);
        b.boite([0, 1.5, 0.02], [0.58, 0.58, 0.58], pe);
        b.boite([0, 1.84, 0], [0.6, 0.14, 0.6], ch);
      } else {
        b.boite([0, 0.95, 0], [0.85, 1.55, 0.6], sh);
        b.boite([0, 2.0, 0.02], [0.58, 0.58, 0.58], pe);
        b.boite([0, 2.34, 0], [0.6, 0.14, 0.6], ch);
        if (etat === "bras") {
          b.boite([-0.55, 2.1, 0], [0.22, 1.15, 0.22], sh, [0, 0, 0.3]);
          if (alea(idx * 5.9 + 2) > 0.3) b.boite([0.55, 2.1, 0], [0.22, 1.15, 0.22], sh, [0, 0, -0.3]);
        }
      }
    });
    idx++;
  };
  for (let i = 0; i < rangs; i++) {
    const h = hRang(i);
    const per = 2 * (2 * (A0 + i * PROF) + 2 * (B0 + i * PROF));
    const n = Math.floor(per / 1.55);
    for (let s = 0; s < n; s++) {
      const u = (s / n) * 2 * PI + (i % 2) * 0.006;
      if (dansTunnel(i, u)) continue;
      if (s % 18 === 9) continue; // allées
      const p = bord(i, u, 0.45);
      // regard vers le centre du terrain (normale approchée)
      const face = Math.atan2(-p[0] / A0 ** 2, -p[2] / B0 ** 2);
      place([p[0], h, p[2]], face);
    }
  }
  return g.map((b) => b.construire());
}

// ====================================================================== Objets dorés génériques
/** Coupe dorée GÉNÉRIQUE (jamais la vraie) : socle, pied, vasque évasée, deux anses carrées, boule au sommet. Origine = base. */
export function construireCoupe(or = "#E8B83A", clair = "#FFE08A"): THREE.BufferGeometry {
  const b = new Batisseur(true);
  b.cylindre([0, 0, 0], 0.62, 0.22, "#2A2016", 8);
  b.cylindre([0, 0.22, 0], 0.48, 0.14, or, 8);
  b.cylindre([0, 0.36, 0], 0.15, 0.8, or, 8);
  b.cylindre([0, 1.16, 0], 0.24, 1.05, clair, 8, 0.66);
  for (const sx of [-1, 1]) {
    b.boite([sx * 0.78, 1.75, 0], [0.12, 0.6, 0.12], or);
    b.boite([sx * 0.66, 2.05, 0], [0.34, 0.12, 0.12], or);
    b.boite([sx * 0.66, 1.45, 0], [0.3, 0.12, 0.12], or);
  }
  b.boule([0, 2.45, 0], [0.3, 0.3, 0.3], clair, 1);
  return b.construire();
}
/** Sphère dorée générique sur un socle (trophée de meilleur joueur stylisé). Origine = base du socle. */
export function construireSphere(or = "#F2C14A"): THREE.BufferGeometry {
  const b = new Batisseur(true);
  b.cylindre([0, 0, 0], 0.55, 0.3, "#1E1A14", 6);
  b.cylindre([0, 0.3, 0], 0.32, 0.5, or, 6, 0.2);
  b.boule([0, 1.25, 0], [0.55, 0.55, 0.55], or, 1);
  return b.construire();
}

// ====================================================================== Qatar : désert, dunes, façade dorée ajourée, ville lointaine
export function construireDesert(): { dunes: THREE.BufferGeometry; facade: THREE.BufferGeometry; lointain: THREE.BufferGeometry } {
  const d = new Batisseur(true);
  const f = new Batisseur(true);
  const l = new Batisseur(true);
  bx(d, -700, 700, -0.9, -0.62, -700, 700, "#5A4026");
  for (let i = 0; i < 70; i++) {
    const u = alea(i * 1.31) * 2 * PI;
    const r = 150 + alea(i * 2.7) * 380;
    const s = 30 + alea(i * 3.9) * 60;
    d.boule([Math.cos(u) * r * 1.2, -s * 0.72, Math.sin(u) * r], [s * 1.6, s * 0.95, s], alea(i * 5.1) > 0.5 ? "#8A6238" : "#7A5530", 1, u);
  }
  // façade : nervures dorées verticales et losanges sur le mur extérieur
  const NSF = 96;
  for (let s = 0; s < NSF; s++) {
    const u0 = (s / NSF) * 2 * PI;
    const u1 = ((s + 1) / NSF) * 2 * PI;
    const a = bord(NR, u0, 0.75);
    const e = bord(NR, u1, 0.75);
    const m: V3 = [(a[0] + e[0]) / 2, 0, (a[2] + e[2]) / 2];
    const L = Math.hypot(e[0] - a[0], e[2] - a[2]);
    const ry = Math.atan2(e[0] - a[0], e[2] - a[2]) + PI / 2;
    f.dans(m, ry, () => {
      f.boite([-L / 2, (H_TOIT + 1.5) / 2, 0], [0.5, H_TOIT + 1.5, 0.5], "#F2C14A", undefined, 1.2);
      for (let y = 4; y < H_TOIT; y += 6.5) {
        f.boite([0, y, 0], [L * 1.05, 0.35, 0.4], "#E8A83A", [0, 0, 0.55], 1.1);
        f.boite([0, y + 3.2, 0], [L * 1.05, 0.35, 0.4], "#E8A83A", [0, 0, -0.55], 1.1);
      }
      f.boite([0, H_TOIT + 1.6, 0], [L + 0.2, 0.6, 0.6], "#FFE08A", undefined, 1.4);
    });
  }
  // lumières lointaines d'une ville basse (points dorés au ras de l'horizon)
  for (let i = 0; i < 160; i++) {
    const u = alea(i * 7.7) * 2 * PI;
    const r = 420 + alea(i * 3.3) * 120;
    l.boite([Math.cos(u) * r, 2 + alea(i) * 6, Math.sin(u) * r], [2 + alea(i * 2) * 4, 1 + alea(i * 4) * 4, 2], alea(i * 9) > 0.3 ? "#FFD27A" : "#FFFFFF", undefined, 1.3);
  }
  return { dunes: d.construire(), facade: f.construire(), lointain: l.construire() };
}

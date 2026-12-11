/**
 * Lieu « finale » (vidéo LeBron, finale NBA 2016, septième match chez l'adversaire) — géométrie FIXE fusionnée par zones teintées.
 * Arène adverse GÉNÉRIQUE bleu/or, sans aucune inscription : cuvette ELLIPTIQUE (rangs en anneaux, coursive lumineuse entre le bas et le haut),
 * toit sombre à poutres rayonnantes, cube de tableau suspendu cerclé de deux anneaux de LED, parquet clair, raquettes bleues, rond central or.
 *   Repère : x = grand axe du terrain (−22 … 22), z = largeur (−11,5 … 11,5), y vers le haut ; paniers à x = ±20,2 (cercle à y = 4,6).
 *   Un adulte (échelle 1) mesure ≈ 3,0 unités. Le contre décisif a lieu sous le panier de DROITE (x = +20,2).
 * Foules : quatre zones (rythmes différents), trois états (assis, debout, bras levés) ; spectateurs or/bleu/blanc, un petit carré de supporters bordeaux.
 */
import * as THREE from "three";
import { Batisseur, type V3 } from "../../../../geo";
import { alea } from "./outils";

const PI = Math.PI;
export const CX = 22;
export const CZ = 11.5;
export const PX = 20.2;
export const PY = 4.6;
/** demi-axes de l'ellipse du premier rang */
export const EA = 31;
export const EB = 19.5;
export const NR = 17; // rangs
export const PROF = 1.45;
export const MONTEE = 0.92;
export const COURSIVE = 9; // le rang 9 est une coursive lumineuse (pas de sièges)
export const hRang = (i: number) => 1.0 + i * MONTEE + (i > COURSIVE ? 1.2 : 0);
export const TABLEAU: V3 = [0, 25, 0];
const NSEG = 56;

export const COUL = {
  bleu: "#1E4FA0",
  bleuNuit: "#0E2350",
  or: "#F2C230",
  bordeaux: "#6E1F2E",
};

/** point de l'ellipse du rang (à mi-profondeur) */
export const ellipse = (i: number, u: number, d = 0.5): V3 => {
  const o = (i + d) * PROF;
  return [Math.cos(u) * (EA + o), 0, Math.sin(u) * (EB + o)];
};

export type ZonesArene = {
  parquet: THREE.BufferGeometry;
  lignes: THREE.BufferGeometry;
  tribunes: THREE.BufferGeometry;
  coque: THREE.BufferGeometry;
  structure: THREE.BufferGeometry;
  lumineux: THREE.BufferGeometry;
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
/** Bloc orienté le long de l'ellipse entre les angles u0 et u1 (rang i), de y0 à y1, profondeur [d0, d1] (fractions de rang). */
function segment(b: Batisseur, i: number, u0: number, u1: number, y0: number, y1: number, c: string, d0 = 0, d1 = 1, lum = 1) {
  const a = ellipse(i, u0, (d0 + d1) / 2);
  const e = ellipse(i, u1, (d0 + d1) / 2);
  const m: V3 = [(a[0] + e[0]) / 2, 0, (a[2] + e[2]) / 2];
  const L = Math.hypot(e[0] - a[0], e[2] - a[2]) + 0.12;
  const ry = Math.atan2(e[0] - a[0], e[2] - a[2]) + PI / 2;
  b.dans(m, ry, () => b.boite([0, (y0 + y1) / 2, 0], [L, y1 - y0, (d1 - d0) * PROF], c, undefined, lum));
}

export function construireArene(): ZonesArene {
  const par = new Batisseur(true);
  const li = new Batisseur(true);
  const tr = new Batisseur(true);
  const co = new Batisseur(true);
  const st = new Batisseur(true);
  const lu = new Batisseur(true);

  // ---------- sol : dalle bleu nuit sous toute la cuvette, parquet clair (lattes en long, pas en large : autre lecture que les autres arènes)
  bx(par, -60, 60, -0.6, -0.02, -45, 45, "#0B1A38");
  const lattes = ["#DDB47A", "#D6AB6E", "#E3BC84", "#CFA266"];
  for (let j = 0; j < 44; j++) {
    const x0 = -CX + j;
    par.quad([x0 + 0.02, 0.01, -CZ], [x0 + 0.02, 0.01, CZ], [x0 + 0.98, 0.01, CZ], [x0 + 0.98, 0.01, -CZ], lattes[j % 4], 0.94 + alea(j * 2.3) * 0.12);
  }
  for (const sg of [-1, 1]) {
    par.quad([-CX - 3, 0.008, sg * CZ], [-CX - 3, 0.008, sg * (CZ + 3)], [CX + 3, 0.008, sg * (CZ + 3)], [CX + 3, 0.008, sg * CZ], COUL.bleuNuit, 1.3);
    par.quad([sg * CX, 0.008, -CZ], [sg * CX, 0.008, CZ], [sg * (CX + 3), 0.008, CZ], [sg * (CX + 3), 0.008, -CZ], COUL.bleuNuit, 1.3);
  }
  // raquettes bleues, liseré or ; rond central or et bleu
  for (const sg of [-1, 1]) {
    li.quad([sg * CX, 0.02, -3.7], [sg * CX, 0.02, 3.7], [sg * (CX - 8.8), 0.02, 3.7], [sg * (CX - 8.8), 0.02, -3.7], COUL.bleu);
  }
  li.disque([0, 0.022, 0], 2.9, COUL.or, 40);
  li.disque([0, 0.024, 0], 2.2, COUL.bleu, 40);
  li.disque([0, 0.026, 0], 0.9, COUL.or, 24);

  const L = "#F6F2E8";
  const lw = 0.14;
  trait(li, -CX, -CZ, CX, -CZ, lw, L);
  trait(li, -CX, CZ, CX, CZ, lw, L);
  trait(li, -CX, -CZ, -CX, CZ, lw, L);
  trait(li, CX, -CZ, CX, CZ, lw, L);
  trait(li, 0, -CZ, 0, CZ, lw, L);
  arc(li, 0, 0, 2.9, 0, 2 * PI, 30, lw, L);
  for (const sg of [-1, 1]) {
    trait(li, sg * CX, -3.7, sg * (CX - 8.8), -3.7, lw, L);
    trait(li, sg * CX, 3.7, sg * (CX - 8.8), 3.7, lw, L);
    trait(li, sg * (CX - 8.8), -3.7, sg * (CX - 8.8), 3.7, lw, L);
    arc(li, sg * (CX - 8.8), 0, 2.9, sg > 0 ? -PI / 2 : PI / 2, sg > 0 ? PI / 2 : (3 * PI) / 2, 14, lw, L);
    arc(li, sg * PX, 0, 2.7, sg > 0 ? PI / 2 : -PI / 2, sg > 0 ? (3 * PI) / 2 : PI / 2, 12, lw, L);
    const a = Math.asin(10.2 / 11);
    arc(li, sg * PX, 0, 11, sg > 0 ? PI - a : -a, sg > 0 ? PI + a : a, 28, lw, L);
    const xa = PX - Math.sqrt(11 * 11 - 10.2 * 10.2);
    trait(li, sg * CX, -10.2, sg * xa, -10.2, lw, L);
    trait(li, sg * CX, 10.2, sg * xa, 10.2, lw, L);
  }

  // ---------- paniers : socle bleu capitonné, bras, planche transparente (bleutée), cercle orange
  for (const sg of [-1, 1]) {
    bx(st, sg * 25.4 - 0.6, sg * 25.4 + 0.6, 0, 5.8, -0.6, 0.6, "#202634");
    bx(st, sg * 25.4 - 1.3, sg * 25.4 + 1.3, 0, 3.2, -1.2, 1.2, COUL.bleu);
    bx(st, sg * 25.4 - 1.35, sg * 25.4 + 1.35, 2.9, 3.25, -1.25, 1.25, COUL.or);
    bx(st, Math.min(sg * 21.1, sg * 25.4), Math.max(sg * 21.1, sg * 25.4), 5.3, 5.7, -0.3, 0.3, "#202634");
    bx(st, sg * 21.0 - 0.1, sg * 21.0 + 0.1, 4.2, 6.3, -1.55, 1.55, "#CFE2F4", 1.12);
    bx(st, sg * 20.85 - 0.02, sg * 20.85 + 0.02, 4.55, 4.62, -0.6, 0.6, "#1A1A22");
    bx(st, sg * 20.85 - 0.02, sg * 20.85 + 0.02, 5.3, 5.37, -0.6, 0.6, "#1A1A22");
    bx(st, sg * 20.85 - 0.02, sg * 20.85 + 0.02, 4.55, 5.37, -0.62, -0.55, "#1A1A22");
    bx(st, sg * 20.85 - 0.02, sg * 20.85 + 0.02, 4.55, 5.37, 0.55, 0.62, "#1A1A22");
    // cadre de la planche
    bx(st, sg * 21.0 - 0.12, sg * 21.0 + 0.12, 6.2, 6.35, -1.6, 1.6, "#1A1A22");
    bx(st, sg * 21.0 - 0.12, sg * 21.0 + 0.12, 4.1, 4.25, -1.6, 1.6, "#1A1A22");
    for (let k = 0; k < 12; k++) {
      const u = (k / 12) * 2 * PI;
      st.boite([sg * PX + 0.52 * Math.cos(u) * sg, PY, 0.52 * Math.sin(u)], [0.2, 0.1, 0.2], "#F26A1B", undefined, 1.25);
    }
    bx(st, sg === 1 ? 20.6 : -20.9, sg === 1 ? 20.9 : -20.6, PY - 0.06, PY + 0.06, -0.1, 0.1, "#F26A1B", 1.2);
  }
  // bancs (côté −z) et table de marque (côté +z) ; écrans de table bleutés (sans texte)
  bx(st, -15, -4, 0, 0.9, -14.6, -13.6, "#1C2233");
  bx(st, -15, -4, 0.9, 2.2, -14.65, -14.5, "#1C2233");
  bx(st, 4, 15, 0, 0.9, -14.6, -13.6, "#1C2233");
  bx(st, 4, 15, 0.9, 2.2, -14.65, -14.5, "#1C2233");
  bx(st, -7, 7, 0, 2.1, 14.4, 16.0, COUL.bleuNuit);
  bx(st, -7, 7, 2.1, 2.25, 14.3, 16.1, COUL.or);
  for (let i = 0; i < 12; i++) lu.boite([-6.4 + i * 1.16, 1.2, 14.36], [1.0, 1.4, 0.04], i % 2 ? "#3D7BE0" : "#F2C230", undefined, 0.95);

  // ---------- cuvette elliptique : rangs en anneaux ; coursive lumineuse au rang COURSIVE
  for (let i = 0; i < NR; i++) {
    const h = hRang(i);
    for (let s = 0; s < NSEG; s++) {
      const u0 = (s / NSEG) * 2 * PI;
      const u1 = ((s + 1) / NSEG) * 2 * PI;
      if (i === COURSIVE) {
        segment(tr, i, u0, u1, 0, h - 0.6, "#0A142C");
        segment(lu, i, u0, u1, h - 0.6, h - 0.35, s % 2 ? COUL.or : "#3D7BE0", 0, 0.12, 1.35);
        continue;
      }
      const c = i < COURSIVE ? (i % 2 ? "#17306A" : "#1B3778") : i % 2 ? "#142A5C" : "#183166";
      segment(tr, i, u0, u1, 0, h, c);
      segment(tr, i, u0, u1, h - 0.5, h - 0.25, "#0B1736", 0, 0.05);
    }
  }
  // bandeau de LED au premier rang (cellules bleu / or / blanc, sans texte)
  for (let s = 0; s < NSEG * 2; s++) {
    const u0 = (s / (NSEG * 2)) * 2 * PI;
    const u1 = ((s + 1) / (NSEG * 2)) * 2 * PI;
    const c = ["#F2C230", "#3D7BE0", "#FFFFFF", "#F2C230"][Math.floor(alea(s * 1.7) * 4)];
    segment(lu, 0, u0, u1, 0.2, 0.9, c, -0.05, 0.0, 0.85 + alea(s * 0.7) * 0.4);
  }

  // ---------- coque : mur extérieur elliptique, toit sombre, poutres rayonnantes, projecteurs
  const HM = hRang(NR - 1) + 0.4;
  for (let s = 0; s < NSEG; s++) {
    const u0 = (s / NSEG) * 2 * PI;
    const u1 = ((s + 1) / NSEG) * 2 * PI;
    segment(co, NR, u0, u1, 0, 46, "#08112A", 0, 0.6);
    segment(lu, NR - 1, u0, u1, HM, HM + 0.22, s % 4 === 0 ? "#FFFFFF" : COUL.or, 0.85, 1.0, 1.3);
  }
  bx(co, -70, 70, 45.5, 47, -55, 55, "#050A18");
  for (let k = 0; k < 16; k++) {
    const u = (k / 16) * 2 * PI;
    const p = ellipse(NR, u, 0.5);
    const n = 10;
    for (let j = 0; j < n; j++) {
      const a: V3 = [(p[0] * j) / n, 0, (p[2] * j) / n];
      const e: V3 = [(p[0] * (j + 1)) / n, 0, (p[2] * (j + 1)) / n];
      const L2 = Math.hypot(e[0] - a[0], e[2] - a[2]) + 0.1;
      const ry = Math.atan2(e[0] - a[0], e[2] - a[2]);
      co.dans([(a[0] + e[0]) / 2, 0, (a[2] + e[2]) / 2], ry, () => co.boite([0, 40.5, 0], [0.7, 0.9, L2], "#18203A"));
    }
  }
  // anneau de projecteurs (deux couronnes)
  for (const [r, n] of [[0.55, 14], [0.85, 20]] as Array<[number, number]>) {
    for (let k = 0; k < n; k++) {
      const u = ((k + 0.5) / n) * 2 * PI;
      const p = ellipse(0, u, 0);
      lu.boite([p[0] * r * 1.05, 38.6, p[2] * r * 1.05], [1.4, 0.45, 1.4], "#EAF2FF", undefined, 1.6);
    }
  }
  // suspentes du tableau
  for (const [dx, dz] of [[-4.5, -4.5], [4.5, -4.5], [-4.5, 4.5], [4.5, 4.5]]) bx(co, TABLEAU[0] + dx - 0.1, TABLEAU[0] + dx + 0.1, TABLEAU[1] + 3, 40, dz - 0.1, dz + 0.1, "#18203A");
  // cube du tableau : carcasse + anneaux de LED (bleu en haut, or en bas)
  bx(st, -6.2, 6.2, TABLEAU[1] - 3.1, TABLEAU[1] - 2.8, -6.2, 6.2, "#121624");
  bx(st, -6.2, 6.2, TABLEAU[1] + 2.8, TABLEAU[1] + 3.1, -6.2, 6.2, "#121624");
  for (const [dx, dz] of [[-6.1, -6.1], [6.1, -6.1], [-6.1, 6.1], [6.1, 6.1]]) bx(st, dx - 0.15, dx + 0.15, TABLEAU[1] - 3, TABLEAU[1] + 3, dz - 0.15, dz + 0.15, "#121624");
  bx(st, -6.0, 6.0, TABLEAU[1] - 3.0, TABLEAU[1] + 3.0, -6.0, 6.0, "#0A0C14");
  for (const [y, c] of [[TABLEAU[1] - 3.7, COUL.or], [TABLEAU[1] + 3.5, "#3D7BE0"]] as Array<[number, string]>) {
    for (let k = 0; k < 24; k++) {
      const u = (k / 24) * 2 * PI;
      lu.boite([Math.cos(u) * 7.4, y, Math.sin(u) * 7.4], [2.0, 0.45, 0.25], c, [0, -u + PI / 2, 0], 1.3);
    }
  }
  return { parquet: par.construire(), lignes: li.construire(), tribunes: tr.construire(), coque: co.construire(), structure: st.construire(), lumineux: lu.construire() };
}

// ====================================================================== Foules
export type EtatFoule = "assis" | "debout" | "bras";
const FOULE = ["#F2C230", "#F2C230", "#E8B828", "#1E4FA0", "#2E64C0", "#FFFFFF", "#F2C230", "#16306A", "#FFD95A"];
const PEAU = ["#8A5A3C", "#C9966C", "#EDBE98", "#6B4630", "#F0C4A0", "#A8714A"];
const CHEV = ["#17120F", "#3A2A20", "#7A5A38", "#B9B9B9", "#0C0A09"];
/** Quatre zones (rythmes différents) ; un petit carré de supporters bordeaux (angle u ≈ 0,62, rangs 2-7). */
export function construireFoule(etat: EtatFoule): THREE.BufferGeometry[] {
  const g = [0, 1, 2, 3].map(() => new Batisseur(true));
  let idx = 0;
  const place = (p: V3, face: number, bordeaux: boolean) => {
    const k = Math.floor(alea(idx * 3.17 + 0.5) * 4);
    const b = g[k];
    const sh = bordeaux ? (alea(idx * 1.9) > 0.3 ? COUL.bordeaux : "#E8C14A") : FOULE[Math.floor(alea(idx * 1.31 + 7) * FOULE.length)];
    const pe = PEAU[Math.floor(alea(idx * 2.71 + 3) * PEAU.length)];
    const ch = CHEV[Math.floor(alea(idx * 4.13 + 1) * CHEV.length)];
    b.dans(p, face, () => {
      if (etat === "assis") {
        b.boite([0, 0.8, 0], [0.8, 0.9, 0.55], sh);
        b.boite([0, 1.55, 0.02], [0.55, 0.55, 0.55], pe);
        b.boite([0, 1.88, 0], [0.58, 0.14, 0.58], ch);
      } else {
        b.boite([0, 0.95, 0], [0.8, 1.5, 0.55], sh);
        b.boite([0, 2.0, 0.02], [0.55, 0.55, 0.55], pe);
        b.boite([0, 2.33, 0], [0.58, 0.14, 0.58], ch);
        if (etat === "bras") {
          const deux = alea(idx * 5.9 + 2) > 0.28;
          b.boite([-0.55, 2.0, 0], [0.2, 1.15, 0.2], sh, [0, 0, 0.28]);
          b.boite([-0.78, 2.62, 0], [0.24, 0.24, 0.24], pe);
          if (deux) {
            b.boite([0.55, 2.0, 0], [0.2, 1.15, 0.2], sh, [0, 0, -0.28]);
            b.boite([0.78, 2.62, 0], [0.24, 0.24, 0.24], pe);
          }
        } else {
          b.boite([-0.5, 1.0, 0.1], [0.18, 1.0, 0.18], sh, [-0.25, 0, 0.05]);
          b.boite([0.5, 1.0, 0.1], [0.18, 1.0, 0.18], sh, [-0.25, 0, -0.05]);
        }
      }
    });
    idx++;
  };
  for (let i = 0; i < NR; i++) {
    if (i === COURSIVE) continue;
    const h = hRang(i);
    const per = 2 * PI * Math.sqrt((ellipse(i, 0)[0] ** 2 + ellipse(i, PI / 2)[2] ** 2) / 2);
    const n = Math.floor(per / 1.42);
    for (let s = 0; s < n; s++) {
      const u = (s / n) * 2 * PI + (i % 2) * 0.01;
      const p = ellipse(i, u, 0.5);
      // regard vers le centre du terrain (normale approximative de l'ellipse)
      const face = Math.atan2(-p[0] / (EA * EA), -p[2] / (EB * EB));
      const bord = i >= 2 && i <= 7 && Math.abs(u - 0.62) < 0.16;
      place([p[0], h, p[2]], face, bord);
    }
  }
  return g.map((b) => b.construire());
}

// ====================================================================== Coupe générique (trophée du titre) — rappel discret dans la liesse
export function construireCoupe(): THREE.BufferGeometry {
  const b = new Batisseur(true);
  b.cylindre([0, 0, 0], 0.62, 0.18, "#3A2A14", 10);
  b.cylindre([0, 0.18, 0], 0.5, 0.12, "#F2C230", 10);
  b.cylindre([0, 0.3, 0], 0.13, 0.7, "#F2C230", 8);
  b.cylindre([0, 1.0, 0], 0.22, 1.0, "#F6D060", 10, 0.62);
  b.boule([0, 2.15, 0], [0.34, 0.34, 0.34], "#FFE48A", 1);
  return b.construire();
}

/**
 * Lieu « miami » (vidéo LeBron, 2010-2013) — géométrie FIXE fusionnée par zones teintées, quatre ensembles éloignés les uns des autres :
 *   ARÈNE (origine) : arène générique noir et rouge, cuvette RECTANGULAIRE à deux étages séparés par un bandeau de LED rouge, tunnel des joueurs côté −x,
 *     parquet sombre et chaud, raquettes rouges, rond central noir et rouge, tableau cubique suspendu. Aucune inscription.
 *     Repère : x = grand axe du terrain (−22 … 22), z = largeur (−11,5 … 11,5) ; paniers à x = ±20,2 (cercle à y = 4,6) ; un adulte ≈ 3 unités.
 *   STUDIO (OS) : plateau de télévision générique (aucun logo de chaîne) : estrade ronde, deux hauts tabourets, table basse, grand écran mural, caméras.
 *   RUE (OR) : rue de Cleveland la nuit : façades de briques, vitrine de télévisions, réverbères, baril métallique (le maillot qui brûle).
 *   VILLE (OV) : Miami la nuit : océan, plage, promenade de palmiers, hôtels Art déco (blocs pastel, néons roses / turquoise), arène sur le front de mer,
 *     longue chaussée sur l'eau vers le nord.
 */
import * as THREE from "three";
import { Batisseur, type V3 } from "../../../../geo";
import { alea } from "./outils";

const PI = Math.PI;
export const CX = 22;
export const CZ = 11.5;
export const PX = 20.2;
export const PY = 4.6;
export const TABLEAU: V3 = [0, 24, 0];
/** décalages des ensembles (loin les uns des autres : brouillard et portée des personnages) */
export const OS: V3 = [420, 0, 0];
export const OR: V3 = [0, 0, 420];
export const OV: V3 = [-420, 0, 0];
/** tunnel des joueurs (côté −x) */
export const TUNNEL_X = -27;
/** axe du tunnel (décalé du panier pour que le socle ne le masque pas) */
export const TZ = 7;
export const NR = 16;
export const PROF = 1.4;
export const BANDEAU = 7; // rang du bandeau de LED entre les deux étages
export const hRang = (i: number) => 1.0 + i * 0.9 + (i > BANDEAU ? 1.3 : 0);
export const dRang = (i: number) => 4 + i * PROF;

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

// ====================================================================== ARÈNE
export type ZonesArene = { parquet: THREE.BufferGeometry; lignes: THREE.BufferGeometry; tribunes: THREE.BufferGeometry; coque: THREE.BufferGeometry; structure: THREE.BufferGeometry; lumineux: THREE.BufferGeometry };

/** Un rang : quatre côtés (le côté −x laisse passer le tunnel pour les rangs bas). */
function rang(b: Batisseur, i: number, y0: number, y1: number, c: string, e0 = 0, e1 = 1, lum = 1) {
  const d0 = dRang(i) + e0 * PROF;
  const d1 = dRang(i) + e1 * PROF;
  const X0 = CX + d0;
  const X1 = CX + d1;
  const Z0 = CZ + d0;
  const Z1 = CZ + d1;
  for (const s of [-1, 1]) {
    bx(b, -X1, X1, y0, y1, s > 0 ? Z0 : -Z1, s > 0 ? Z1 : -Z0, c, lum);
    if (s > 0) bx(b, X0, X1, y0, y1, -Z0, Z0, c, lum);
    else {
      // côté −x : le tunnel des joueurs passe sous les rangs (|z − TZ| < 3,6, y < 6,4)
      bx(b, -X1, -X0, y0, y1, -Z0, TZ - 3.6, c, lum);
      bx(b, -X1, -X0, y0, y1, TZ + 3.6, Z0, c, lum);
      if (y1 > 6.4) bx(b, -X1, -X0, Math.max(y0, 6.4), y1, TZ - 3.6, TZ + 3.6, c, lum);
    }
  }
}

export function construireArene(): ZonesArene {
  const par = new Batisseur(true);
  const li = new Batisseur(true);
  const tr = new Batisseur(true);
  const co = new Batisseur(true);
  const st = new Batisseur(true);
  const lu = new Batisseur(true);
  // ---------- sol : dalle noire, parquet chaud et sombre en lattes transversales
  bx(par, -70, 70, -0.6, -0.02, -55, 55, "#0B0A0C");
  const lattes = ["#B98450", "#AE7A48", "#C18C58", "#A77244"];
  for (let j = 0; j < 23; j++) {
    const z0 = -CZ + j;
    par.quad([-CX, 0.01, z0 + 0.02], [-CX, 0.01, z0 + 0.98], [CX, 0.01, z0 + 0.98], [CX, 0.01, z0 + 0.02], lattes[j % 4], 0.94 + alea(j * 3.1) * 0.12);
  }
  for (const sg of [-1, 1]) {
    par.quad([-CX - 3, 0.008, sg * CZ], [-CX - 3, 0.008, sg * (CZ + 3)], [CX + 3, 0.008, sg * (CZ + 3)], [CX + 3, 0.008, sg * CZ], "#141014", 1.2);
    par.quad([sg * CX, 0.008, -CZ], [sg * CX, 0.008, CZ], [sg * (CX + 3), 0.008, CZ], [sg * (CX + 3), 0.008, -CZ], "#141014", 1.2);
    li.quad([sg * CX, 0.02, -3.7], [sg * CX, 0.02, 3.7], [sg * (CX - 8.8), 0.02, 3.7], [sg * (CX - 8.8), 0.02, -3.7], "#B0202A");
  }
  li.disque([0, 0.022, 0], 2.9, "#16121A", 40);
  li.disque([0, 0.024, 0], 2.2, "#B0202A", 40);
  li.disque([0, 0.026, 0], 1.0, "#16121A", 24);
  const L = "#F4EEE6";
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
    const a = Math.asin(10.2 / 11);
    arc(li, sg * PX, 0, 11, sg > 0 ? PI - a : -a, sg > 0 ? PI + a : a, 28, lw, L);
    const xa = PX - Math.sqrt(11 * 11 - 10.2 * 10.2);
    trait(li, sg * CX, -10.2, sg * xa, -10.2, lw, L);
    trait(li, sg * CX, 10.2, sg * xa, 10.2, lw, L);
  }
  // ---------- paniers : socle noir capitonné rouge, planche, cercle orange
  for (const sg of [-1, 1]) {
    bx(st, sg * 25.4 - 0.6, sg * 25.4 + 0.6, 0, 5.8, -0.6, 0.6, "#1A1A1E");
    bx(st, sg * 25.4 - 1.3, sg * 25.4 + 1.3, 0, 3.2, -1.2, 1.2, "#16121A");
    bx(st, sg * 25.4 - 1.35, sg * 25.4 + 1.35, 2.9, 3.25, -1.25, 1.25, "#B0202A");
    bx(st, Math.min(sg * 21.1, sg * 25.4), Math.max(sg * 21.1, sg * 25.4), 5.3, 5.7, -0.3, 0.3, "#1A1A1E");
    bx(st, sg * 21.0 - 0.1, sg * 21.0 + 0.1, 4.2, 6.3, -1.55, 1.55, "#DDE6EE", 1.1);
    bx(st, sg * 21.0 - 0.12, sg * 21.0 + 0.12, 6.2, 6.35, -1.6, 1.6, "#1A1A22");
    bx(st, sg * 21.0 - 0.12, sg * 21.0 + 0.12, 4.1, 4.25, -1.6, 1.6, "#1A1A22");
    bx(st, sg * 20.85 - 0.02, sg * 20.85 + 0.02, 4.55, 5.37, -0.62, -0.55, "#B0202A");
    bx(st, sg * 20.85 - 0.02, sg * 20.85 + 0.02, 4.55, 5.37, 0.55, 0.62, "#B0202A");
    for (let k = 0; k < 12; k++) {
      const u = (k / 12) * 2 * PI;
      st.boite([sg * PX + 0.52 * Math.cos(u) * sg, PY, 0.52 * Math.sin(u)], [0.2, 0.1, 0.2], "#F26A1B", undefined, 1.25);
    }
    bx(st, sg === 1 ? 20.6 : -20.9, sg === 1 ? 20.9 : -20.6, PY - 0.06, PY + 0.06, -0.1, 0.1, "#F26A1B", 1.2);
  }
  // bancs (côté −z), table de marque (côté +z)
  bx(st, -15, -4, 0, 0.9, -14.6, -13.6, "#1E1A20");
  bx(st, -15, -4, 0.9, 2.0, -14.65, -14.5, "#1E1A20");
  bx(st, 4, 15, 0, 0.9, -14.6, -13.6, "#1E1A20");
  bx(st, 4, 15, 0.9, 2.0, -14.65, -14.5, "#1E1A20");
  bx(st, -7, 7, 0, 2.0, 14.4, 16.0, "#141014");
  bx(st, -7, 7, 2.0, 2.15, 14.3, 16.1, "#B0202A");
  for (let i = 0; i < 12; i++) lu.boite([-6.4 + i * 1.16, 1.15, 14.36], [1.0, 1.3, 0.04], i % 3 === 0 ? "#FFFFFF" : "#E2262E", undefined, 0.9);
  // ---------- gradins : deux étages, bandeau de LED rouge entre les deux
  for (let i = 0; i < NR; i++) {
    const h = hRang(i);
    if (i === BANDEAU) {
      rang(tr, i, 0, h - 0.5, "#0C0A0E");
      rang(lu, i, h - 0.5, h - 0.05, "#E2262E", 0, 0.12, 1.3);
      continue;
    }
    rang(tr, i, 0, h, i < BANDEAU ? (i % 2 ? "#26202A" : "#2E2632") : i % 2 ? "#221C26" : "#2A222E");
    rang(tr, i, h - 0.5, h - 0.28, "#121014", 0, 0.05);
  }
  // panneaux LED du premier rang (cellules rouge / blanc / noir, sans texte)
  for (let k = 0; k < 64; k++) {
    const x0 = -CX - 4 + (k * (2 * CX + 8)) / 64;
    const x1 = x0 + (2 * CX + 8) / 64 - 0.05;
    const c = ["#E2262E", "#FFFFFF", "#E2262E", "#2A0A0E"][Math.floor(alea(k * 1.7) * 4)];
    for (const s of [-1, 1]) bx(lu, x0, x1, 0.2, 0.9, s * (CZ + 3.95) - 0.03, s * (CZ + 3.95) + 0.03, c, 0.8 + alea(k) * 0.4);
  }
  // ---------- tunnel des joueurs (−x) : murs, plafond, lumière blanche au fond
  bx(co, TUNNEL_X - 20, -CX - 4, 0, 0.02, TZ - 3.2, TZ + 3.2, "#121014");
  bx(co, TUNNEL_X - 20, -CX - 4, 0, 5.2, TZ - 3.6, TZ - 3.2, "#18141A");
  bx(co, TUNNEL_X - 20, -CX - 4, 0, 5.2, TZ + 3.2, TZ + 3.6, "#18141A");
  bx(co, TUNNEL_X - 20, -CX - 4, 5.2, 6.4, TZ - 3.6, TZ + 3.6, "#141016");
  bx(lu, -CX - 4.4, -CX - 4.0, 5.0, 5.4, TZ - 3.6, TZ + 3.6, "#E2262E", 1.3);
  for (let k = 0; k < 6; k++) bx(lu, TUNNEL_X - 2 - k * 3.4, TUNNEL_X - 1.2 - k * 3.4, 5.1, 5.2, TZ - 1.4, TZ + 1.4, "#F4F4FF", 1.2);
  bx(lu, TUNNEL_X - 20.2, TUNNEL_X - 20, 0, 5.2, TZ - 3.2, TZ + 3.2, "#F8F8FF", 1.5);
  // ---------- coque, toit, projecteurs
  const DM = dRang(NR) + 0.5;
  for (const s of [-1, 1]) {
    bx(co, -CX - DM - 1, CX + DM + 1, 0, 40, s * (CZ + DM), s * (CZ + DM + 1), "#0A080C");
    bx(co, s * (CX + DM), s * (CX + DM + 1), 0, 40, -CZ - DM, CZ + DM, "#0A080C");
    bx(lu, -CX - DM, CX + DM, hRang(NR - 1) + 0.6, hRang(NR - 1) + 0.85, s * (CZ + DM) - 0.06, s * (CZ + DM) + 0.06, "#E2262E", 1.2);
  }
  bx(co, -80, 80, 39.5, 41, -60, 60, "#060508");
  for (let k = -5; k <= 5; k++) bx(co, k * 7 - 0.35, k * 7 + 0.35, 35.5, 36.4, -CZ - DM, CZ + DM, "#1A161C");
  for (let k = -3; k <= 3; k++) bx(co, -CX - DM, CX + DM, 35.2, 36.0, k * 7 - 0.3, k * 7 + 0.3, "#1A161C");
  for (let k = 0; k < 18; k++) {
    const x = -27 + (k % 9) * 6.75;
    const z = k < 9 ? -9 : 9;
    lu.boite([x, 35.0, z], [1.4, 0.45, 1.4], "#F4F2EA", undefined, 1.6);
  }
  for (const [dx, dz] of [[-4.5, -4.5], [4.5, -4.5], [-4.5, 4.5], [4.5, 4.5]]) bx(co, dx - 0.1, dx + 0.1, TABLEAU[1] + 3, 36, dz - 0.1, dz + 0.1, "#1A161C");
  bx(st, -6.2, 6.2, TABLEAU[1] - 3.1, TABLEAU[1] - 2.8, -6.2, 6.2, "#121014");
  bx(st, -6.2, 6.2, TABLEAU[1] + 2.8, TABLEAU[1] + 3.1, -6.2, 6.2, "#121014");
  bx(st, -6.0, 6.0, TABLEAU[1] - 3.0, TABLEAU[1] + 3.0, -6.0, 6.0, "#08070A");
  // anneaux de LED rouges autour du cube
  for (const y of [TABLEAU[1] - 3.6, TABLEAU[1] + 3.4]) {
    bx(lu, -6.3, 6.3, y - 0.2, y + 0.2, 6.3, 6.5, "#E2262E", 1.25);
    bx(lu, -6.3, 6.3, y - 0.2, y + 0.2, -6.5, -6.3, "#E2262E", 1.25);
    bx(lu, 6.3, 6.5, y - 0.2, y + 0.2, -6.3, 6.3, "#E2262E", 1.25);
    bx(lu, -6.5, -6.3, y - 0.2, y + 0.2, -6.3, 6.3, "#E2262E", 1.25);
  }
  return { parquet: par.construire(), lignes: li.construire(), tribunes: tr.construire(), coque: co.construire(), structure: st.construire(), lumineux: lu.construire() };
}

// ====================================================================== Foules (arène)
export type EtatFoule = "assis" | "debout" | "bras";
const FOULE = ["#F4F4F4", "#F4F4F4", "#E2262E", "#1A1A1E", "#F4F4F4", "#B01C24", "#2A2A30", "#FFFFFF", "#E2262E"];
const PEAU = ["#8A5A3C", "#C9966C", "#EDBE98", "#6B4630", "#F0C4A0", "#A8714A"];
const CHEV = ["#17120F", "#3A2A20", "#7A5A38", "#B9B9B9", "#0C0A09"];
/** Quatre zones (rythmes différents). Les sièges du tunnel restent vides. */
export function construireFoule(etat: EtatFoule): THREE.BufferGeometry[] {
  const g = [0, 1, 2, 3].map(() => new Batisseur(true));
  let idx = 0;
  const place = (p: V3, face: number) => {
    const b = g[Math.floor(alea(idx * 3.17 + 0.5) * 4)];
    const sh = FOULE[Math.floor(alea(idx * 1.31 + 7) * FOULE.length)];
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
        }
      }
    });
    idx++;
  };
  for (let i = 0; i < NR; i++) {
    if (i === BANDEAU) continue;
    const h = hRang(i);
    const d = dRang(i) + PROF / 2;
    const X = CX + d;
    const Z = CZ + d;
    for (let x = -X + 0.8; x < X - 0.5; x += 1.4) {
      place([x + (i % 2) * 0.3, h, Z], PI);
      place([x + (i % 2) * 0.3, h, -Z], 0);
    }
    for (let z = -Z + 1.2; z < Z - 1.0; z += 1.4) {
      place([X, h, z], -PI / 2);
      if (i > 5 || Math.abs(z - TZ) > 3.8) place([-X, h, z], PI / 2);
    }
  }
  return g.map((b) => b.construire());
}

// ====================================================================== Objets : coupe, trophée des finales, statuette, piédestal, table
/** Coupe générique (or), base au sol, hauteur ≈ 2,5. */
export function construireCoupe(): THREE.BufferGeometry {
  const b = new Batisseur(true);
  b.cylindre([0, 0, 0], 0.55, 0.22, "#2A1C10", 10);
  b.cylindre([0, 0.22, 0], 0.45, 0.12, "#F2C230", 10);
  b.cylindre([0, 0.34, 0], 0.12, 0.65, "#F2C230", 8);
  b.cylindre([0, 0.99, 0], 0.2, 1.0, "#F6D060", 10, 0.6);
  b.boule([0, 2.15, 0], [0.32, 0.32, 0.32], "#FFE48A", 1);
  return b.construire();
}
/** Trophée générique de meilleur joueur des finales : socle, colonne, ballon doré. Hauteur ≈ 1,6. */
export function construireTropheeFinales(): THREE.BufferGeometry {
  const b = new Batisseur(true);
  b.cylindre([0, 0, 0], 0.32, 0.25, "#1A1410", 8);
  b.cylindre([0, 0.25, 0], 0.1, 0.75, "#E8B83A", 8, 0.16);
  b.boule([0, 1.25, 0], [0.38, 0.38, 0.38], "#F6D060", 2);
  b.cylindre([0, 1.0, 0], 0.22, 0.05, "#E8B83A", 10);
  return b.construire();
}
/** Statuette générique (trophée de la saison) : petite figure dorée en blocs sur un socle. Hauteur ≈ 1,5. */
export function construireStatuette(): THREE.BufferGeometry {
  const b = new Batisseur(true);
  b.boite([0, 0.12, 0], [0.7, 0.24, 0.7], "#1A1410");
  b.boite([0, 0.3, 0], [0.56, 0.12, 0.56], "#E8B83A");
  b.boite([-0.1, 0.6, 0], [0.12, 0.5, 0.14], "#F2C230");
  b.boite([0.1, 0.6, 0], [0.12, 0.5, 0.14], "#F2C230");
  b.boite([0, 1.0, 0], [0.36, 0.42, 0.2], "#F6D060");
  b.boite([0, 1.33, 0], [0.24, 0.24, 0.24], "#FFE48A");
  b.boite([-0.24, 1.25, 0], [0.1, 0.42, 0.1], "#F2C230", [0, 0, 0.3]);
  b.boite([0.26, 1.32, 0], [0.1, 0.5, 0.1], "#F2C230", [0, 0, -0.7]);
  b.boule([0.5, 1.6, 0], [0.13, 0.13, 0.13], "#FFE48A", 1);
  return b.construire();
}
/** Piédestal rouge (h 1,2) ; podium rouge bas (h 0,6) pour les deux coupes. */
export function construirePiedestaux(): THREE.BufferGeometry {
  const b = new Batisseur(true);
  for (const x of PIEDESTAUX) {
    bx(b, x - 0.75, x + 0.75, 0, 0.12, -0.75, 0.75, "#1A0E10");
    bx(b, x - 0.6, x + 0.6, 0.12, 1.2, -0.6, 0.6, "#B0202A");
    bx(b, x - 0.68, x + 0.68, 1.12, 1.24, -0.68, 0.68, "#1A0E10");
  }
  return b.construire();
}
export const PIEDESTAUX = [-4.5, -1.5, 1.5, 4.5];
export function construirePodium(): THREE.BufferGeometry {
  const b = new Batisseur(true);
  bx(b, -2.6, 2.6, 0, 0.6, -1.0, 1.0, "#B0202A");
  bx(b, -2.7, 2.7, 0.55, 0.66, -1.1, 1.1, "#16121A");
  bx(b, -2.62, 2.62, 0.1, 0.14, 1.0, 1.02, "#F2C230");
  return b.construire();
}

// ====================================================================== STUDIO (coordonnées locales, ajouter OS)
export type ZonesStudio = { sol: THREE.BufferGeometry; decor: THREE.BufferGeometry; lumineux: THREE.BufferGeometry };
/** Tabourets : LeBron à +x, l'animateur à −x (assise à 1,25). */
export const TABOURET_LBJ: V3 = [1.7, 0, 0.2];
export const TABOURET_HOTE: V3 = [-1.7, 0, 0.2];
export const ASSISE = 1.25;
export const ECRAN = { y: 5.2, z: -7.0, w: 17, h: 7.6 };
export function construireStudio(): ZonesStudio {
  const so = new Batisseur(true);
  const de = new Batisseur(true);
  const lu = new Batisseur(true);
  bx(so, -40, 40, -0.4, 0, -30, 30, "#0E1220");
  for (let i = -12; i <= 12; i++) trait(so, i * 2.4, -20, i * 2.4, 20, 0.04, "#161C30", 0.005);
  // estrade ronde
  so.cylindre([0, 0, 0], 6.2, 0.32, "#1C2236", 40);
  so.cylindre([0, 0.32, 0], 6.0, 0.02, "#283050", 40);
  for (let k = 0; k < 48; k++) {
    const u = (k / 48) * 2 * PI;
    lu.boite([Math.cos(u) * 6.22, 0.17, Math.sin(u) * 6.22], [0.85, 0.08, 0.1], "#5AA8FF", [0, -u + PI / 2, 0], 1.2);
  }
  // tabourets hauts (pied, assise, repose-pieds) et table basse
  for (const p of [TABOURET_LBJ, TABOURET_HOTE]) {
    de.cylindre([p[0], 0.32, p[2]], 0.45, 0.06, "#2A2E38", 12);
    de.cylindre([p[0], 0.38, p[2]], 0.07, ASSISE - 0.5, "#B8BCC6", 8);
    de.cylindre([p[0], 0.85, p[2]], 0.34, 0.05, "#B8BCC6", 12);
    de.cylindre([p[0], ASSISE - 0.12, p[2]], 0.5, 0.14, "#2C2C34", 14);
  }
  de.cylindre([0, 0.32, 0.9], 0.7, 0.42, "#2A2E38", 14);
  de.cylindre([0, 0.74, 0.9], 0.75, 0.05, "#3A4054", 14);
  // mur d'écran (cadre), panneaux latéraux avec bandes lumineuses
  bx(de, -ECRAN.w / 2 - 0.5, ECRAN.w / 2 + 0.5, 0, ECRAN.y + ECRAN.h / 2 + 0.5, ECRAN.z - 0.6, ECRAN.z - 0.1, "#0A0C14");
  for (const s of [-1, 1]) {
    de.dans([s * 13.5, 0, -4.5], s * -0.5, () => de.boite([0, 4.5, 0], [6, 9, 0.4], "#121828"));
    lu.dans([s * 13.5, 0, -4.5], s * -0.5, () => {
      for (let k = 0; k < 5; k++) lu.boite([-2.4 + k * 1.2, 4.5, 0.22], [0.14, 8.2, 0.05], k % 2 ? "#5AA8FF" : "#2A5AB8", undefined, 1.2);
    });
  }
  // rampe d'éclairage au-dessus
  bx(de, -14, 14, 11.2, 11.5, -0.2, 0.2, "#1A1E28");
  bx(de, -14, 14, 11.2, 11.5, 5.8, 6.2, "#1A1E28");
  for (let k = 0; k < 8; k++) {
    for (const z of [0, 6]) {
      de.boite([-12 + k * 3.4, 10.8, z], [0.6, 0.6, 0.7], "#22262E");
      lu.boite([-12 + k * 3.4, 10.48, z], [0.42, 0.06, 0.42], "#FFF4DC", undefined, 1.5);
    }
  }
  // caméras de plateau (pied, tête, objectif, petit moniteur), sans marque
  for (const [x, z, r] of CAMERAS) {
    de.dans([x, 0, z], r, () => {
      for (let k = 0; k < 3; k++) {
        const u = (k / 3) * 2 * PI;
        de.boite([Math.cos(u) * 0.45, 0.45, Math.sin(u) * 0.45], [0.08, 0.95, 0.08], "#202228", [Math.sin(u) * 0.35, 0, -Math.cos(u) * 0.35]);
      }
      de.boite([0, 1.05, 0], [0.16, 0.3, 0.16], "#202228");
      de.boite([0, 1.38, 0.05], [0.5, 0.42, 0.95], "#2A2C34");
      de.cylindre([0, 1.38, -0.42], 0.17, 0.42, "#101014", 10);
      de.boite([0, 1.38, 0.6], [0.36, 0.28, 0.08], "#101014");
    });
    lu.dans([x, 0, z], r, () => lu.boite([0, 1.38, 0.645], [0.3, 0.22, 0.02], "#6FB2FF", undefined, 1.1));
  }
  return { sol: so.construire(), decor: de.construire(), lumineux: lu.construire() };
}
/** caméras du plateau : x, z, lacet (objectif vers −z local = vers l'estrade) */
export const CAMERAS: Array<[number, number, number]> = [[-6.5, 9.5, -0.55], [0.6, 11.0, 0], [7.0, 9.0, 0.6]];

// ====================================================================== RUE de Cleveland (locales, ajouter OR)
export type ZonesRue = { sol: THREE.BufferGeometry; facades: THREE.BufferGeometry; lumineux: THREE.BufferGeometry };
export const VITRINE_X = 0;
export const BARIL: V3 = [14, 0, -3.6];
export function construireRue(): ZonesRue {
  const so = new Batisseur(false);
  const fa = new Batisseur(false);
  const lu = new Batisseur(false);
  bx(so, -80, 80, -0.3, 0, -3.2, 6.2, "#1A1C22");
  bx(so, -80, 80, -0.3, 0.18, -6.5, -3.2, "#3A3A40");
  bx(so, -80, 80, -0.3, 0.18, 6.2, 9.2, "#3A3A40");
  for (let x = -78; x < 80; x += 6) bx(so, x, x + 3, 0.005, 0.01, 1.4, 1.6, "#C8B060");
  for (let x = -80; x < 80; x += 2.2) trait(so, x, -6.5, x, -3.2, 0.04, "#2C2C32", 0.19);
  // façades de briques (deux côtés), fenêtres allumées ou sombres
  const briques = ["#5A2E26", "#4A2620", "#6A3A2C", "#3E2A26", "#56402E"];
  for (const s of [-1, 1]) {
    for (let k = -9; k <= 9; k++) {
      const x0 = k * 8 - 4;
      const h = 9 + Math.floor(alea(k * 3.3 + s) * 3) * 3;
      const z0 = s < 0 ? -12 : 9.2;
      const z1 = s < 0 ? -6.5 : 15;
      const c = briques[Math.floor(alea(k * 1.7 + s * 5) * briques.length)];
      bx(fa, x0, x0 + 7.9, 0, h, z0, z1, c);
      bx(fa, x0 - 0.05, x0 + 7.95, h, h + 0.5, z0 - 0.1, z1 + 0.1, "#2A1A16");
      const zf = s < 0 ? -6.48 : 9.18;
      for (let et = 0; et < Math.floor((h - 3.5) / 3); et++) {
        for (let f = 0; f < 3; f++) {
          const xf = x0 + 1.1 + f * 2.4;
          const yf = 4.2 + et * 3;
          const allume = alea(k * 7.1 + et * 3.3 + f + s * 11) > 0.55;
          bx(allume ? lu : fa, xf, xf + 1.3, yf, yf + 1.7, zf - 0.03, zf + 0.03, allume ? (alea(f + k) > 0.5 ? "#FFC870" : "#FFE2A8") : "#14161E", allume ? 1.0 : 1);
        }
      }
      // rez-de-chaussée : devantures sombres
      if (!(s < 0 && k === 0)) bx(fa, x0 + 0.8, x0 + 7.1, 0.3, 3.0, zf - 0.04, zf + 0.04, "#101218");
    }
  }
  // vitrine de télévisions (côté −z, k = 0), en saillie devant la façade : cadre, rebord, fond lumineux, meubles
  bx(fa, VITRINE_X - 3.4, VITRINE_X + 3.4, 0.2, 0.8, -6.5, -6.05, "#2A2A30");
  bx(fa, VITRINE_X - 3.6, VITRINE_X + 3.6, 3.4, 3.7, -6.5, -5.95, "#2A2A30");
  for (const x of [-3.5, 3.5]) bx(fa, VITRINE_X + x - 0.12, VITRINE_X + x + 0.12, 0.2, 3.5, -6.5, -6.0, "#2A2A30");
  bx(lu, VITRINE_X - 3.3, VITRINE_X + 3.3, 0.8, 3.4, -6.5, -6.46, "#1A2A44", 0.7);
  for (const [x, y] of [[-2.2, 1.0], [0, 1.0], [2.2, 1.0], [-1.1, 2.2], [1.1, 2.2]]) bx(fa, VITRINE_X + x - 0.95, VITRINE_X + x + 0.95, y, y + 1.1, -6.45, -6.2, "#18181C");
  // réverbères
  for (let x = -67.5; x <= 67.5; x += 15) {
    for (const z of [-4.0, 7.6]) {
      bx(fa, x - 0.12, x + 0.12, 0, 6.4, z - 0.12, z + 0.12, "#1C1E24");
      bx(fa, x - 0.1, x + 0.1, 6.3, 6.5, z - 0.12 + (z < 0 ? 0 : -1.2), z + 0.12 + (z < 0 ? 1.2 : 0), "#1C1E24");
      bx(lu, x - 0.3, x + 0.3, 6.15, 6.3, (z < 0 ? z + 0.9 : z - 1.2) - 0.3, (z < 0 ? z + 0.9 : z - 1.2) + 0.3, "#FFC060", 1.4);
    }
  }
  // baril métallique (feu)
  fa.cylindre([BARIL[0], 0.18, BARIL[2]], 0.62, 1.25, "#3A3A3E", 14);
  fa.cylindre([BARIL[0], 0.5, BARIL[2]], 0.64, 0.08, "#2A2A2E", 14);
  fa.cylindre([BARIL[0], 1.05, BARIL[2]], 0.64, 0.08, "#2A2A2E", 14);
  fa.cylindre([BARIL[0], 1.38, BARIL[2]], 0.6, 0.06, "#121214", 14);
  // poubelles, bouches d'incendie
  for (const x of [-22, 9, 31]) fa.cylindre([x, 0.18, -5.6], 0.35, 1.0, "#2E3430", 8);
  for (const x of [-12, 20]) {
    fa.cylindre([x, 0.18, -3.7], 0.2, 0.7, "#8E1E1E", 8);
    fa.boule([x, 0.9, -3.7], [0.2, 0.15, 0.2], "#8E1E1E");
  }
  return { sol: so.construire(), facades: fa.construire(), lumineux: lu.construire() };
}

// ====================================================================== VILLE : Miami la nuit (locales, ajouter OV)
export type ZonesVille = { sol: THREE.BufferGeometry; batiments: THREE.BufferGeometry; neons: THREE.BufferGeometry; fenetres: THREE.BufferGeometry; arene: THREE.BufferGeometry; areneLum: THREE.BufferGeometry; chaussee: THREE.BufferGeometry };
/** arène sur le front de mer (tambour) ; chaussée vers le nord (+x) au-dessus de l'eau */
export const ARENE_V: V3 = [92, 0, -6];
export const CHAUSSEE_Z = 34;
export const CHAUSSEE_X0 = 118;
export function construireVille(): ZonesVille {
  const so = new Batisseur(false);
  const ba = new Batisseur(false);
  const ne = new Batisseur(false);
  const fe = new Batisseur(false);
  const ar = new Batisseur(false);
  const al = new Batisseur(false);
  const ch = new Batisseur(false);
  // océan (+z) et baie (x > 112), plage, route, trottoir
  bx(so, -400, 700, -0.6, -0.2, 20, 500, "#08223A");
  bx(so, 112, 700, -0.6, -0.2, -400, 20, "#08223A");
  bx(so, -400, 112, -0.4, 0.0, 12, 20, "#C9B48C");
  bx(so, -400, 112, -0.4, 0.05, 4, 12, "#24242C");
  for (let x = -396; x < 110; x += 8) bx(so, x, x + 4, 0.05, 0.07, 7.9, 8.1, "#D8C27A");
  bx(so, -400, 112, -0.4, 0.15, -400, 4, "#2E2A34");
  // hôtels Art déco : blocs pastel à gradins, bandes de néon roses / turquoise, fenêtres allumées
  const pastel = ["#F2C6D4", "#BFE8E0", "#F6E2B8", "#D8D0F2", "#F4D2B8", "#C8E4F4", "#F6F2EA"];
  for (let k = 0; k < 30; k++) {
    const x0 = -150 + k * 7.6;
    if (x0 > 70) break;
    const w = 6.6;
    const h = 8 + Math.floor(alea(k * 2.3) * 4) * 2.5;
    const z0 = -10 - alea(k * 1.3) * 4;
    const z1 = 2.4;
    const c = pastel[k % pastel.length];
    bx(ba, x0, x0 + w, 0, h, z0, z1, c);
    // gradins et tourelle centrale (signature Art déco)
    bx(ba, x0 + 0.8, x0 + w - 0.8, h, h + 1.4, z0 + 0.8, z1 - 0.8, c);
    bx(ba, x0 + w / 2 - 0.9, x0 + w / 2 + 0.9, h + 1.4, h + 3.6 + (k % 3) * 0.8, z1 - 2.6, z1 - 0.9, c);
    // auvents et bandes horizontales
    bx(ba, x0 - 0.1, x0 + w + 0.1, 2.9, 3.1, z1, z1 + 0.9, "#E8E4DC");
    const neon = k % 2 ? "#FF4FB8" : "#2EE6D6";
    const neon2 = k % 2 ? "#2EE6D6" : "#FF4FB8";
    bx(ne, x0 + 0.1, x0 + w - 0.1, h - 0.25, h - 0.05, z1 + 0.02, z1 + 0.12, neon, 1.4);
    bx(ne, x0 + w / 2 - 0.12, x0 + w / 2 + 0.12, 3.4, h - 0.6, z1 + 0.02, z1 + 0.14, neon2, 1.4);
    bx(ne, x0 + 0.1, x0 + w - 0.1, 3.15, 3.3, z1 + 0.85, z1 + 0.95, neon, 1.3);
    for (let et = 0; et < Math.floor((h - 4) / 2.5); et++) {
      for (const f of [0.6, 1.9, 4.2, 5.5]) {
        const yf = 4.2 + et * 2.5;
        const al2 = alea(k * 5.1 + et * 2.7 + f) > 0.4;
        bx(al2 ? fe : ba, x0 + f - 0.4, x0 + f + 0.4, yf, yf + 1.3, z1 + 0.01, z1 + 0.05, al2 ? (alea(f * k) > 0.5 ? "#FFE6B0" : "#BFF0FF") : "#3A3446", 1);
      }
    }
  }
  // tours plus hautes en arrière-plan (silhouettes)
  for (let k = 0; k < 22; k++) {
    const x0 = -160 + k * 12 + alea(k) * 4;
    const h = 22 + alea(k * 3.7) * 30;
    const z0 = -60 - alea(k * 2.1) * 30;
    bx(ba, x0, x0 + 8, 0, h, z0, z0 + 8, "#2A2438");
    for (let y = 6; y < h - 2; y += 3) if (alea(k * 9 + y) > 0.5) bx(fe, x0 + 1, x0 + 7, y, y + 0.9, z0 + 8.01, z0 + 8.05, "#FFD8A0", 1);
  }
  // palmiers le long de la promenade
  for (let x = -146; x < 104; x += 7.2) palmier(ba, [x + alea(x) * 1.2, 0, 11 + alea(x * 1.3) * 2.0], x);
  // arène du front de mer : tambour noir, bandeau vitré, anneau rouge en couronne
  const A = ARENE_V;
  ar.cylindre([A[0], 0, A[2]], 22, 4, "#18141A", 40);
  ar.cylindre([A[0], 4, A[2]], 21, 9, "#120E14", 40);
  ar.cylindre([A[0], 13, A[2]], 22.5, 1.0, "#1A161C", 40);
  ar.cylindre([A[0], 14, A[2]], 18, 3.5, "#141016", 40, 12);
  al.cylindre([A[0], 4.6, A[2]], 21.15, 1.4, "#FFE2C0", 40);
  al.cylindre([A[0], 12.4, A[2]], 21.25, 0.55, "#E2262E", 40);
  al.cylindre([A[0], 14.1, A[2]], 22.6, 0.3, "#E2262E", 40);
  // parvis éclairé
  bx(ar, A[0] - 30, A[0] + 20, 0.05, 0.2, A[2] - 26, A[2] + 18, "#2A2630");
  // chaussée : tablier sur piles, parapets, lampadaires orangés (vers +x)
  for (let x = CHAUSSEE_X0 - 10; x < 640; x += 12) {
    bx(ch, x, x + 12.05, 1.6, 2.2, CHAUSSEE_Z - 3.2, CHAUSSEE_Z + 3.2, "#3A3640");
    bx(ch, x, x + 12.05, 2.2, 2.6, CHAUSSEE_Z - 3.2, CHAUSSEE_Z - 2.95, "#5A5660");
    bx(ch, x, x + 12.05, 2.2, 2.6, CHAUSSEE_Z + 2.95, CHAUSSEE_Z + 3.2, "#5A5660");
    bx(ch, x + 5.6, x + 6.4, -0.5, 1.6, CHAUSSEE_Z - 1.2, CHAUSSEE_Z + 1.2, "#2A2630");
    bx(ch, x + 5.9, x + 6.1, 2.2, 6.0, CHAUSSEE_Z + 3.0, CHAUSSEE_Z + 3.2, "#2A2630");
    bx(al, x + 5.7, x + 6.3, 5.9, 6.1, CHAUSSEE_Z + 2.2, CHAUSSEE_Z + 3.0, "#FFB060", 1.4);
  }
  return { sol: so.construire(), batiments: ba.construire(), neons: ne.construire(), fenetres: fe.construire(), arene: ar.construire(), areneLum: al.construire(), chaussee: ch.construire() };
}
function palmier(b: Batisseur, p: V3, g: number) {
  const n = 7;
  const inc = (alea(g * 1.9) - 0.5) * 0.5;
  let x = p[0];
  let y = 0;
  for (let i = 0; i < n; i++) {
    b.boite([x, y + 0.5, p[2]], [0.42 - i * 0.025, 1.05, 0.42 - i * 0.025], i % 2 ? "#5A4636" : "#4A3A2E");
    y += 1.0;
    x += inc * 0.16 * i;
  }
  for (let k = 0; k < 7; k++) {
    const u = (k / 7) * 2 * PI + g;
    b.dans([x, y, p[2]], u, () => {
      b.boite([0, -0.05, 1.1], [0.5, 0.12, 2.2], k % 2 ? "#1E4A32" : "#245A3A", [0.35, 0, 0]);
      b.boite([0, -0.65, 2.4], [0.4, 0.1, 1.2], "#1C4430", [0.75, 0, 0]);
    });
  }
}

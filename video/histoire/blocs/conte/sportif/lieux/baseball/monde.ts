/**
 * Lieu « baseball » (Birmingham, 1994) — petit stade de ligue mineure en journée, géométrie fixe fusionnée par zones teintées.
 *   Repère : le marbre (home plate) est l'origine ; le terrain s'étend vers +z (voie du lanceur, champ centre). Première base en x = -S (à droite quand on
 *   regarde vers +z), troisième base en x = +S. Monticule en (0, 0, 17). Mur du champ extérieur à 64-80 unités, tableau de score au centre.
 *   Tribune de bois derrière le marbre et le long des lignes (peu de monde), abris de joueurs, grillage pare-balles, pylônes d'éclairage éteints.
 *   Aucun logo, aucune inscription de club : seuls des aplats de couleur ; le tableau de score (texture dans Decor) porte le nom de la ville et l'année.
 * Un adulte (échelle 1) mesure ≈ 3 unités.
 */
import * as THREE from "three";
import { Batisseur, type V3 } from "../../../../geo";
import { alea } from "./outils";

const PI = Math.PI;
export const S = 20;
export const MARBRE: V3 = [0, 0, 0];
export const BASES: V3[] = [[-S, 0, S], [0, 0, 2 * S], [S, 0, S]];
export const MONTICULE: V3 = [0, 0.9, 17];
/** Mur du champ extérieur : rayon selon l'angle (0 = champ centre). */
export const rMur = (th: number) => 64 + 17 * Math.pow(Math.max(0, 1 - Math.pow(th / (PI * 0.27), 2)), 0.8);
export const ptMur = (th: number): V3 => [Math.sin(th) * rMur(th), 0, Math.cos(th) * rMur(th)];
export const TABLEAU_Z = rMur(0) + 2.5;

const C = {
  herbe: ["#4C9238", "#58A042"],
  herbeI: "#5CA645",
  terre: "#B5773F",
  terreC: "#C58A50",
  craie: "#F2F0E6",
  mur: "#1F5236",
  murH: "#F2C94C",
  bois: "#B98B55",
  boisS: "#7A5A3A",
  boisD: "#5A432D",
  vert: "#2F6A4C",
  acier: "#6C7683",
  acierC: "#8A94A2",
  toit: "#2C6A55",
};

export type ZonesBase = {
  sol: THREE.BufferGeometry;
  terre: THREE.BufferGeometry;
  bois: THREE.BufferGeometry;
  mur: THREE.BufferGeometry;
  deco: THREE.BufferGeometry;
  gens: THREE.BufferGeometry;
  loin: THREE.BufferGeometry;
  nuages: THREE.BufferGeometry;
};

const bx = (b: Batisseur, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: string, lum = 1) =>
  b.boite([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [x1 - x0, y1 - y0, z1 - z0], c, undefined, lum);

/** Segment droit (a → c) de hauteur y0..y1 et d'épaisseur th. */
function seg(b: Batisseur, a: V3, c: V3, y0: number, y1: number, th: number, col: string, lum = 1) {
  const dx = c[0] - a[0];
  const dz = c[2] - a[2];
  const L = Math.hypot(dx, dz);
  b.dans([(a[0] + c[0]) / 2, 0, (a[2] + c[2]) / 2], Math.atan2(-dz, dx), () => b.boite([0, (y0 + y1) / 2, 0], [L + 0.12, y1 - y0, th], col, undefined, lum));
}
/** Ruban plat de largeur `w` (au sol, y) entre deux points. */
function ruban(b: Batisseur, a: V3, c: V3, w: number, y: number, col: string, lum = 1) {
  const dx = c[0] - a[0];
  const dz = c[2] - a[2];
  const L = Math.hypot(dx, dz) || 1;
  const nx = (-dz / L) * (w / 2);
  const nz = (dx / L) * (w / 2);
  b.quad([a[0] + nx, y, a[2] + nz], [c[0] + nx, y, c[2] + nz], [c[0] - nx, y, c[2] - nz], [a[0] - nx, y, a[2] - nz], col, lum);
}
function disqueY(b: Batisseur, cx: number, cz: number, r: number, y: number, col: string, seg_ = 28) {
  for (let i = 0; i < seg_; i++) {
    const a0 = (i / seg_) * PI * 2;
    const a1 = ((i + 1) / seg_) * PI * 2;
    b.quad([cx, y, cz], [cx + Math.sin(a0) * r, y, cz + Math.cos(a0) * r], [cx + Math.sin(a1) * r, y, cz + Math.cos(a1) * r], [cx, y, cz], col);
  }
}

/** Tribune de bois : repère local (face à +z, avant à z = 0), rangées qui reculent (-z) et montent. */
function tribune(bois: Batisseur, deco: Batisseur, gens: Batisseur, w: number, rows: number, graine: number, remplissage: number) {
  const prof = 2.3;
  const haut = 1.05;
  for (let k = 0; k < rows; k++) {
    const y = (k + 1) * haut;
    const z = -k * prof;
    bx(bois, -w / 2, w / 2, y - 0.2, y, z - prof, z, C.boisS);
    bx(bois, -w / 2, w / 2, y, y + 0.14, z - 1.7, z - 0.7, C.bois);
    bx(bois, -w / 2, w / 2, y + 0.5, y + 0.64, z - 2.0, z - 1.9, C.bois);
    // spectateurs
    const nb = Math.floor(w / 1.7);
    for (let i = 0; i < nb; i++) {
      const r = alea(graine * 97 + k * 31 + i * 7.3);
      if (r > remplissage) continue;
      const x = -w / 2 + 0.9 + i * 1.7 + (alea(graine + i * 5 + k) - 0.5) * 0.5;
      const pal = ["#D94F4F", "#3E78C9", "#F2C230", "#EDEDED", "#3FA66A", "#8E5BC9", "#E88A3C", "#35405A"][Math.floor(alea(i * 3.7 + k * 11 + graine) * 8)];
      gens.boite([x, y + 0.14 + 0.62, z - 1.2], [0.95, 1.24, 0.7], pal);
      gens.boite([x, y + 0.14 + 1.5, z - 1.2], [0.6, 0.6, 0.6], ["#E6B98F", "#B98056", "#8A5A3C", "#F1CDA6"][Math.floor(alea(i * 9.1 + k + graine) * 4)]);
    }
  }
  // paroi de fond et poteaux du toit
  const H = (rows + 1) * haut;
  bx(deco, -w / 2 - 0.2, w / 2 + 0.2, 0, H + 1.4, -rows * prof - 0.4, -rows * prof, "#46605A");
  bx(deco, -w / 2 - 0.3, -w / 2 + 0.1, 0, H + 4.6, -rows * prof - 0.1, -rows * prof + 0.3, C.acier);
  bx(deco, w / 2 - 0.1, w / 2 + 0.3, 0, H + 4.6, -rows * prof - 0.1, -rows * prof + 0.3, C.acier);
  // garde-corps avant
  bx(deco, -w / 2, w / 2, 0.0, 1.05, 0, 0.3, "#2E5A8C");
  bx(deco, -w / 2, w / 2, 1.05, 1.25, -0.1, 0.4, C.acierC);
  // toit incliné (au-dessus des deux dernières rangées)
  const zt0 = -(rows - 3.2) * prof;
  const zt1 = -rows * prof - 1.4;
  deco.boite([0, H + 4.7, (zt0 + zt1) / 2], [w + 1.2, 0.3, Math.abs(zt0 - zt1)], C.toit, [-0.12, 0, 0]);
  for (let i = 0; i <= 6; i++) bx(deco, -w / 2 + (w * i) / 6 - 0.15, -w / 2 + (w * i) / 6 + 0.15, H + 3.2, H + 4.6, zt1 + 0.4, zt1 + 0.7, C.acier);
}

/** Abri de joueurs : repère local face à +z (ouvert devant), enfoncé de 0,4 sous le terrain simulé par un muret avant. */
function abri(bois: Batisseur, deco: Batisseur, w: number) {
  bx(deco, -w / 2, w / 2, 0, 3.4, -4.4, -4.1, "#3E6F5A");
  bx(deco, -w / 2, -w / 2 + 0.3, 0, 3.4, -4.4, 0.4, "#3E6F5A");
  bx(deco, w / 2 - 0.3, w / 2, 0, 3.4, -4.4, 0.4, "#3E6F5A");
  bx(deco, -w / 2 - 0.5, w / 2 + 0.5, 3.4, 3.8, -4.7, 1.2, "#2A4C3F");
  bx(bois, -w / 2 + 0.4, w / 2 - 0.4, 0.45, 0.67, -3.8, -2.6, C.bois);
  bx(bois, -w / 2 + 0.4, w / 2 - 0.4, 0.67, 1.9, -4.05, -3.85, C.boisS);
  for (const x of [-w / 2 + 0.6, w / 2 - 0.6]) bx(bois, x - 0.15, x + 0.15, 0, 0.45, -3.7, -2.7, C.boisD);
  bx(deco, -w / 2 + 0.3, w / 2 - 0.3, 0.0, 1.0, 0.0, 0.3, "#285240");
  // casiers de battes et glacière
  for (let i = 0; i < 6; i++) bx(deco, -w / 2 + 1.0 + i * 0.5, -w / 2 + 1.15 + i * 0.5, 0.2, 3.0, -4.0, -3.85, "#C99A5A");
  bx(deco, w / 2 - 2.0, w / 2 - 1.2, 0.0, 1.0, -2.0, -1.2, "#E8742C");
}

function arbre(b: Batisseur, x: number, z: number, h: number, col: string, col2: string) {
  b.cylindre([x, 0, z], 0.5, h * 0.4, "#5A4026", 6);
  b.boule([x, h * 0.55, z], [h * 0.34, h * 0.32, h * 0.34], col, 1);
  b.boule([x + h * 0.15, h * 0.78, z - h * 0.05], [h * 0.26, h * 0.24, h * 0.26], col2, 1);
}

export function construireBase(): ZonesBase {
  const sol = new Batisseur(false);
  const terre = new Batisseur(false);
  const bois = new Batisseur(false);
  const mur = new Batisseur(false);
  const deco = new Batisseur(false);
  const gens = new Batisseur(false);
  const loin = new Batisseur(false);
  const nu = new Batisseur(false);

  // ---------- Herbe : grande dalle + bandes de tonte
  bx(sol, -420, 420, -1.2, 0, -420, 420, "#4C8F3A");
  for (let i = -10; i < 12; i++) {
    const z0 = 4 + i * 6.5;
    if (z0 < -14) continue;
    sol.quad([-120, 0.04, z0], [-120, 0.04, z0 + 3.25], [120, 0.04, z0 + 3.25], [120, 0.04, z0], C.herbe[1]);
  }
  // herbe de l'avant-champ (losange)
  sol.quad([0, 0.07, 7], [-S + 4.2, 0.07, S], [0, 0.07, 2 * S - 4.6], [S - 4.2, 0.07, S], C.herbeI);
  // ---------- Terre : cercle du marbre, chemins de base, bases, monticule
  disqueY(terre, 0, 0, 11, 0.1, C.terre, 36);
  disqueY(terre, 0, 0, 7, 0.11, C.terreC, 28);
  const pts: V3[] = [MARBRE, BASES[0], BASES[1], BASES[2], MARBRE];
  for (let i = 0; i < 4; i++) ruban(terre, pts[i], pts[i + 1], 4.2, 0.1, C.terre);
  for (const b of BASES) disqueY(terre, b[0], b[2], 3.3, 0.1, C.terre, 20);
  disqueY(terre, MONTICULE[0], MONTICULE[2], 6.5, 0.1, C.terre, 26);
  // monticule surélevé
  terre.cylindre([MONTICULE[0], 0.1, MONTICULE[2]], 5.0, 0.8, C.terreC, 16, 3.4);
  terre.cylindre([MONTICULE[0], 0.9, MONTICULE[2]], 3.4, 0.05, C.terreC, 16);
  // ---------- Craie : lignes de faute, boîtes des frappeurs, bases
  const d = Math.SQRT1_2;
  ruban(sol, [0, 0, 0], [-d * 120, 0, d * 120], 0.4, 0.12, C.craie, 1.1);
  ruban(sol, [0, 0, 0], [d * 120, 0, d * 120], 0.4, 0.12, C.craie, 1.1);
  for (const sx of [-1, 1]) {
    const cx = sx * 2.4;
    ruban(sol, [cx - 1.9, 0, -2.6], [cx + 1.9, 0, -2.6], 0.3, 0.13, C.craie);
    ruban(sol, [cx - 1.9, 0, 2.6], [cx + 1.9, 0, 2.6], 0.3, 0.13, C.craie);
    ruban(sol, [cx - 1.9, 0, -2.6], [cx - 1.9, 0, 2.6], 0.3, 0.13, C.craie);
    ruban(sol, [cx + 1.9, 0, -2.6], [cx + 1.9, 0, 2.6], 0.3, 0.13, C.craie);
  }
  for (const b of BASES) bx(deco, b[0] - 0.8, b[0] + 0.8, 0, 0.3, b[2] - 0.8, b[2] + 0.8, "#FFFFFF", 1.1);
  bx(deco, -0.8, 0.8, 0, 0.14, -0.7, 0.4, "#FFFFFF", 1.1);
  bx(deco, -1.1, 1.1, 0, 0.14, 0.2, 0.55, "#FFFFFF", 1.1);
  bx(deco, MONTICULE[0] - 1.1, MONTICULE[0] + 1.1, 0.9, 1.0, MONTICULE[2] - 0.25, MONTICULE[2] + 0.25, "#FFFFFF", 1.1);

  // ---------- Mur du champ extérieur, protections, poteaux de faute
  const N = 26;
  const th0 = -PI * 0.29;
  const th1 = PI * 0.29;
  for (let i = 0; i < N; i++) {
    const a = ptMur(th0 + ((th1 - th0) * i) / N);
    const c = ptMur(th0 + ((th1 - th0) * (i + 1)) / N);
    seg(mur, a, c, 0, 5.2, 1.2, C.mur);
    seg(mur, a, c, 5.2, 5.5, 1.4, C.murH, 1.2);
    // panneaux publicitaires sans inscription : aplats pastel
    if (i % 2 === 0) {
      const col = ["#E85D4A", "#F2C230", "#4BA3C7", "#FFFFFF", "#7BC96F", "#F28C38"][Math.floor(alea(i * 4.1) * 6)];
      const m: V3 = [(a[0] + c[0]) / 2, 0, (a[2] + c[2]) / 2];
      const L = Math.hypot(c[0] - a[0], c[2] - a[2]);
      const ry = Math.atan2(-(c[2] - a[2]), c[0] - a[0]);
      const nz = -Math.cos(th0 + ((th1 - th0) * (i + 0.5)) / N);
      const nx = -Math.sin(th0 + ((th1 - th0) * (i + 0.5)) / N);
      mur.dans([m[0] + nx * 0.62, 0, m[2] + nz * 0.62], ry, () => {
        mur.boite([0, 2.2, 0], [L * 0.92, 2.4, 0.1], col);
        mur.boite([0, 2.2, 0.0], [L * 0.7, 0.3, 0.14], "#FFFFFF", undefined, 1.1);
      });
    }
  }
  for (const s of [-1, 1]) {
    const p = ptMur(s * PI * 0.25);
    bx(mur, p[0] - 0.25, p[0] + 0.25, 0, 20, p[2] - 0.25, p[2] + 0.25, C.murH, 1.2);
  }
  // ---------- Tableau de score central (cadre ; la face est dessinée dans Decor)
  bx(mur, -9.6, 9.6, 7.0, 15.4, TABLEAU_Z, TABLEAU_Z + 1.6, "#2A3E34");
  bx(mur, -9.9, 9.9, 15.4, 15.9, TABLEAU_Z - 0.2, TABLEAU_Z + 1.8, "#1C2B24");
  bx(mur, -9.9, 9.9, 6.7, 7.0, TABLEAU_Z - 0.2, TABLEAU_Z + 1.8, "#1C2B24");
  for (const x of [-8, 8]) bx(mur, x - 0.35, x + 0.35, 5.5, 7.0, TABLEAU_Z + 0.4, TABLEAU_Z + 1.2, C.acier);

  // ---------- Tribunes : derrière le marbre et le long des lignes
  const tous = (p: V3, ry: number, f: () => void) => bois.dans(p, ry, () => deco.dans(p, ry, () => gens.dans(p, ry, f)));
  tous([0, 0, -13], 0, () => tribune(bois, deco, gens, 44, 8, 1, 0.2));
  tous([-40 * d, 0, 16 * d], PI / 4, () => tribune(bois, deco, gens, 24, 5, 2, 0.14));
  tous([40 * d, 0, 16 * d], -PI / 4, () => tribune(bois, deco, gens, 24, 5, 3, 0.1));
  // ---------- Abris de joueurs (premier côté : x négatif ; troisième côté : x positif), près des lignes
  for (const sx of [-1, 1]) {
    const p: V3 = [sx * 23.5 * d, 0, 8.5 * d];
    tous(p, sx < 0 ? PI / 4 : -PI / 4, () => abri(bois, deco, 15));
  }
  // ---------- Pare-balles : poteaux et cadre (grillage dessiné dans Decor)
  for (const x of [-15, 15]) bx(deco, x - 0.2, x + 0.2, 0, 11.5, -10.0, -9.6, C.acier);
  bx(deco, -15, 15, 11.2, 11.6, -10.05, -9.55, C.acier);
  // ---------- Pylônes d'éclairage (éteints) autour du terrain
  const pyl = (x: number, z: number) => {
    bx(deco, x - 0.5, x + 0.5, 0, 36, z - 0.5, z + 0.5, C.acier);
    bx(deco, x - 5, x + 5, 33, 39, z - 0.5, z + 0.3, "#555E6B");
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) bx(deco, x - 4.4 + i * 2.5, x - 3.2 + i * 2.5, 33.6 + j * 1.8, 34.9 + j * 1.8, z + 0.3, z + 0.6, "#D8DEE6");
  };
  pyl(-60, 40);
  pyl(60, 40);
  pyl(-40, -42);
  pyl(40, -42);
  // ---------- Fanions au sommet de la tribune
  for (let i = 0; i < 9; i++) bx(deco, -20 + i * 5, -19.4 + i * 5, 14.5, 15.4, -13 - 8 * 2.3 - 0.4, -13 - 8 * 2.3, i % 2 ? "#F2C94C" : "#E8493F");

  // ---------- Décor lointain : collines, arbres, bâtiments bas, château d'eau
  for (let i = 0; i < 22; i++) {
    const a = ((i + 0.5) / 22 - 0.5) * PI * 1.5;
    const r = 235 + alea(i * 3) * 55;
    loin.cone([Math.sin(a) * r, -3, Math.cos(a) * r], 55 + alea(i) * 45, 22 + alea(i * 7) * 24, i % 2 ? "#4A7B54" : "#5B8A5E", 6, alea(i));
  }
  for (let i = 0; i < 60; i++) {
    const a = ((i + 0.3) / 60 - 0.5) * PI * 1.1 + (alea(i * 5) - 0.5) * 0.04;
    const r = 108 + alea(i * 7) * 34;
    arbre(loin, Math.sin(a) * r, Math.cos(a) * r, 12 + alea(i * 3) * 9, ["#2F7A3B", "#3C8C45", "#2A6A38"][i % 3], ["#4A9A50", "#58A858"][i % 2]);
  }
  for (let i = 0; i < 9; i++) {
    const a = ((i + 0.5) / 9 - 0.5) * PI * 1.2;
    const r = 175 + alea(i * 11) * 30;
    const x = Math.sin(a) * r;
    const z = Math.cos(a) * r;
    const w = 14 + alea(i) * 14;
    const h = 7 + alea(i * 2) * 10;
    bx(loin, x - w / 2, x + w / 2, 0, h, z - 6, z + 6, ["#B0B6BE", "#9AA3AD", "#C8B79A"][i % 3]);
    bx(loin, x - w / 2 - 0.3, x + w / 2 + 0.3, h, h + 0.5, z - 6.3, z + 6.3, "#6A727C");
  }
  bx(loin, -62, -58, 0, 34, 118, 122, "#8A929C");
  loin.cylindre([-60, 34, 120], 7.5, 7, "#C9CFD6", 10);
  loin.cone([-60, 41, 120], 8, 4, "#8A929C", 10);
  // ---------- Nuages (boules plates)
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * PI * 2;
    const r = 260 + alea(i * 13) * 50;
    const y = 70 + alea(i * 5) * 55;
    const w = 24 + alea(i * 3) * 22;
    for (let k = 0; k < 4; k++) nu.boule([Math.sin(a) * r + (k - 1.5) * w * 0.55, y + (k % 2) * 3, Math.cos(a) * r + (alea(i + k) - 0.5) * 8], [w * (0.6 + 0.2 * alea(k + i)), 6.5 + k % 2 * 2, 9], "#FAFCFF", 1);
  }

  return {
    sol: sol.construire(),
    terre: terre.construire(),
    bois: bois.construire(),
    mur: mur.construire(),
    deco: deco.construire(),
    gens: gens.construire(),
    loin: loin.construire(),
    nuages: nu.construire(),
  };
}

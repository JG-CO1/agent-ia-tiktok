/**
 * Lieu « lisbonne » (vidéo Ronaldo, scène 2 mots 0 → 145) — géométries FIXES fusionnées par zones teintées, une par décor (chaque décor a son
 * propre repère, seul le décor du plan courant est dessiné) :
 *   - « ville » : Lisbonne low-poly (collines, maisons blanches / ocre / pastel aux TOITS ORANGE, rue en pente où grimpe un tram jaune générique
 *     sans inscription, estuaire, grand pont suspendu générique ROUGE au loin) et le centre d'entraînement moderne (terrain rayé, cages, plots,
 *     bâtiment blanc, aile du dortoir, petite tribune, mâts d'éclairage, pins parasols) ;
 *   - « chambre » : la chambre du dortoir la nuit (lit, bureau, valise, ballon), grande fenêtre sur l'estuaire, la lune et les lumières du pont ;
 *   - « couloir » : le couloir sous la tribune après le match (béton, néons, bancs, porte lumineuse), une valise ouverte sur un banc.
 * Le grand stade vert de l'équipe première est construit par briques.ts (`PAL_VERT`). Aucune inscription, aucun logo, aucun écusson.
 */
import * as THREE from "three";
import { Batisseur, type V3 } from "../../../../geo";
import { alea } from "./outils";

const PI = Math.PI;
const lis = (x: number) => {
  const k = Math.min(1, Math.max(0, x));
  return k * k * (3 - 2 * k);
};
const bx = (b: Batisseur, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: string, lum = 1) =>
  b.boite([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)], c, undefined, lum);
const fl = (b: Batisseur, x0: number, x1: number, z0: number, z1: number, y: number, c: string, lum = 1) => b.quad([x0, y, z0], [x0, y, z1], [x1, y, z1], [x1, y, z0], c, lum);

// ====================================================================== VILLE + CENTRE D'ENTRAÎNEMENT
/** Terrain d'entraînement : centre (0, 0, 0), lignes de but en x = ±EX, touches en z = ±EZ. */
export const EX = 46;
export const EZ = 30;
export const EBUT_Z = 5.5;
export const EBUT_Y = 4.4;
export const EBUT_P = 3;
/** Ligne de plots (slalom) : z = PLOT_Z, de x = PLOT_X0 à PLOT_X0 + 8 × PLOT_PAS. */
export const PLOT_Z = -10;
export const PLOT_X0 = -30;
export const PLOT_PAS = 4.6;
export const NB_PLOTS = 9;
/** Rive de l'estuaire (z < RIVE = eau) ; pont rouge en x = PONT_X. */
export const RIVE = -150;
export const PONT_X = -260;
export const PONT_Y = 24;

/** Relief des collines de la ville (plat sur le centre d'entraînement, plat au bord de l'eau). */
export function hauteur(x: number, z: number): number {
  const g = (cx: number, cz: number, r: number, a: number) => a * Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / (r * r));
  const base = g(270, 110, 150, 58) + g(450, -30, 120, 44) + g(360, 330, 170, 72) + g(600, 180, 200, 60) + 0.05 * Math.max(0, x - 90);
  return base * lis((x - 95) / 75) * lis((z - RIVE) / 60);
}
/** Tracé de la rue du tram (montée en lacets légers dans la colline). */
export const TRAM: Array<[number, number]> = [[118, -96], [170, -52], [214, -6], [252, 46], [288, 104], [318, 166], [344, 232], [360, 300]];
const longueurs = (() => {
  const out = [0];
  for (let i = 1; i < TRAM.length; i++) out.push(out[i - 1] + Math.hypot(TRAM[i][0] - TRAM[i - 1][0], TRAM[i][1] - TRAM[i - 1][1]));
  return out;
})();
export const TRAM_L = longueurs[longueurs.length - 1];
/** Point de la rue du tram à l'abscisse curviligne s : [x, y, z, cap]. */
export function surTram(s: number): [number, number, number, number] {
  const u = Math.min(TRAM_L - 0.01, Math.max(0, s));
  let i = 1;
  while (i < longueurs.length - 1 && longueurs[i] < u) i++;
  const k = (u - longueurs[i - 1]) / (longueurs[i] - longueurs[i - 1]);
  const x = TRAM[i - 1][0] + (TRAM[i][0] - TRAM[i - 1][0]) * k;
  const z = TRAM[i - 1][1] + (TRAM[i][1] - TRAM[i - 1][1]) * k;
  return [x, hauteur(x, z), z, Math.atan2(TRAM[i][0] - TRAM[i - 1][0], TRAM[i][1] - TRAM[i - 1][1])];
}
function distTram(x: number, z: number): number {
  let d = 1e9;
  for (let i = 1; i < TRAM.length; i++) {
    const [ax, az] = TRAM[i - 1];
    const [bx2, bz] = TRAM[i];
    const vx = bx2 - ax;
    const vz = bz - az;
    const k = Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz)));
    d = Math.min(d, Math.hypot(x - (ax + vx * k), z - (az + vz * k)));
  }
  return d;
}

export type ZonesVille = {
  sol: THREE.BufferGeometry;
  terrain: THREE.BufferGeometry;
  cages: THREE.BufferGeometry;
  filets: THREE.BufferGeometry[];
  plots: THREE.BufferGeometry;
  centre: THREE.BufferGeometry;
  maisons: THREE.BufferGeometry;
  toits: THREE.BufferGeometry;
  vege: THREE.BufferGeometry;
  pont: THREE.BufferGeometry;
  eau: THREE.BufferGeometry;
  rails: THREE.BufferGeometry;
};

/** Pelouse rayée + lignes, cages et filets (fines lanières) d'un terrain centré en (0, 0). */
function terrainEntr(pel: Batisseur, cag: Batisseur, filB: Batisseur[]) {
  const NB = 12;
  fl(pel, -EX - 9, EX + 9, -EZ - 8, EZ + 8, 0.0, "#3E7E36");
  for (let k = 0; k < NB; k++) {
    const x0 = -EX - 2 + (k * (2 * EX + 4)) / NB;
    const x1 = -EX - 2 + ((k + 1) * (2 * EX + 4)) / NB;
    fl(pel, x0, x1, -EZ - 2, EZ + 2, 0.01, k % 2 ? "#4A9A40" : "#3F8A37");
  }
  const L = "#F2F4EE";
  const w = 0.32;
  const yl = 0.03;
  const rect = (x0: number, x1: number, z0: number, z1: number) => {
    fl(pel, x0, x1, z0 - w / 2, z0 + w / 2, yl, L);
    fl(pel, x0, x1, z1 - w / 2, z1 + w / 2, yl, L);
    fl(pel, x0 - w / 2, x0 + w / 2, z0, z1, yl, L);
    fl(pel, x1 - w / 2, x1 + w / 2, z0, z1, yl, L);
  };
  rect(-EX, EX, -EZ, EZ);
  fl(pel, -w / 2, w / 2, -EZ, EZ, yl, L);
  for (let i = 0; i < 40; i++) {
    const a0 = (i / 40) * 2 * PI;
    const a1 = ((i + 1) / 40) * 2 * PI;
    const P = (r: number, a: number): V3 => [r * Math.cos(a), yl, r * Math.sin(a)];
    pel.quad(P(8.2, a0), P(8.2, a1), P(8.5, a1), P(8.5, a0), L);
    pel.quad(P(8.5, a0), P(8.5, a1), P(8.2, a1), P(8.2, a0), L);
  }
  for (const s of [-1, 1]) {
    const xb = s * EX;
    rect(Math.min(xb, xb - s * 14), Math.max(xb, xb - s * 14), -17, 17);
    rect(Math.min(xb, xb - s * 5), Math.max(xb, xb - s * 5), -8.5, 8.5);
    for (const sz of [-1, 1]) {
      pel.boite([xb, 1.1, sz * EZ], [0.1, 2.2, 0.1], "#EDEDED");
      pel.boite([xb - s * 0.32, 1.95, sz * EZ], [0.6, 0.45, 0.04], "#1F8A4C");
    }
    const xf = s * (EX + EBUT_P);
    const fil = filB[s < 0 ? 0 : 1];
    for (const z of [-EBUT_Z, EBUT_Z]) cag.boite([xb, EBUT_Y / 2, z], [0.3, EBUT_Y, 0.3], "#F4F4F4");
    cag.boite([xb, EBUT_Y, 0], [0.3, 0.3, 2 * EBUT_Z + 0.3], "#F4F4F4");
    for (const z of [-EBUT_Z, EBUT_Z]) cag.boite([(xb + xf) / 2, 0.08, z], [EBUT_P, 0.12, 0.12], "#D9D9D9");
    cag.boite([xf, 0.08, 0], [0.12, 0.12, 2 * EBUT_Z], "#D9D9D9");
    const NET = "#E6E8EC";
    const ep = 0.05;
    for (let k = 0; k <= 12; k++) {
      const z = -EBUT_Z + (k * 2 * EBUT_Z) / 12;
      fil.boite([xf, EBUT_Y * 0.4, z], [ep, EBUT_Y * 0.8, ep], NET);
      const lt = Math.hypot(EBUT_P, EBUT_Y * 0.2);
      fil.boite([(xb + xf) / 2, EBUT_Y * 0.9, z], [lt, ep, ep], NET, [0, 0, -s * Math.atan2(EBUT_Y * 0.2, EBUT_P)]);
    }
    for (let k = 0; k <= 6; k++) fil.boite([xf, (k * EBUT_Y * 0.8) / 6, 0], [ep, ep, 2 * EBUT_Z], NET);
    for (let k = 0; k <= 4; k++) {
      const x = xb + ((xf - xb) * k) / 4;
      const y = EBUT_Y - (EBUT_Y * 0.2 * k) / 4;
      fil.boite([x, y, 0], [ep, ep, 2 * EBUT_Z], NET);
      for (const z of [-EBUT_Z, EBUT_Z]) fil.boite([x, y / 2, z], [ep, y, ep], NET);
    }
    for (let k = 0; k <= 5; k++) for (const z of [-EBUT_Z, EBUT_Z]) fil.boite([(xb + xf) / 2, (k * EBUT_Y * 0.8) / 5, z], [EBUT_P, ep, ep], NET);
  }
}

function pin(b: Batisseur, x: number, y: number, z: number, h: number, g: number) {
  b.boite([x, y + h / 2, z], [0.8, h, 0.8], "#6A5038");
  const n = 5;
  for (let k = 0; k < n; k++) {
    const a = (k / n) * 2 * PI + g;
    b.boule([x + Math.cos(a) * 2.6, y + h + 0.4 + alea(g + k) * 0.6, z + Math.sin(a) * 2.6], [3.2, 1.3, 3.2], k % 2 ? "#3E6A34" : "#4A7A3A", 0, a);
  }
  b.boule([x, y + h + 1.0, z], [3.4, 1.5, 3.4], "#467636", 0, g);
}

const MURS = ["#F1EBDD", "#F1EBDD", "#E9D3A4", "#E2B97A", "#F2D98A", "#E8B4A6", "#BFD3DD", "#F4EFE6", "#EADBC0"];
const TUILES = ["#D2693A", "#C45A2E", "#DA7A46", "#C9623A", "#B85430"];

export function construireVille(): ZonesVille {
  const sol = new Batisseur(false);
  const pel = new Batisseur(false);
  const cag = new Batisseur(false);
  const filB = [new Batisseur(false), new Batisseur(false)];
  const plo = new Batisseur(false);
  const ce = new Batisseur(false);
  const ma = new Batisseur(false);
  const to = new Batisseur(false);
  const ve = new Batisseur(false);
  const po = new Batisseur(false);
  const eau = new Batisseur(false);
  const ra = new Batisseur(false);

  // ---------- sol : plaine sèche (ocre-vert), colline en grille de facettes, quai
  fl(sol, -900, 95, RIVE + 4, 900, -0.06, "#A49A62");
  const P = 24;
  for (let x = 80; x < 900; x += P)
    for (let z = RIVE; z < 900; z += P) {
      const c = ["#9AA05E", "#A8A46A", "#8E9A55", "#B0A470"][Math.floor(alea(x * 0.37 + z * 1.13) * 4)];
      sol.quad([x, hauteur(x, z) - 0.06, z], [x, hauteur(x, z + P) - 0.06, z + P], [x + P, hauteur(x + P, z + P) - 0.06, z + P], [x + P, hauteur(x + P, z) - 0.06, z], c);
    }
  bx(sol, -900, 900, -2, 0.2, RIVE - 2, RIVE + 6, "#C9BC98"); // quai
  // allées et parking autour du centre
  fl(sol, -70, 70, 38, 46, -0.02, "#B9AC86");
  fl(sol, -70, 80, -46, -40, -0.02, "#B9AC86");

  // ---------- centre d'entraînement
  terrainEntr(pel, cag, filB);
  // plots du slalom (cônes orange, sans marque) + petite échelle de rythme jaune
  for (let i = 0; i < NB_PLOTS; i++) {
    const x = PLOT_X0 + i * PLOT_PAS;
    plo.cone([x, 0.02, PLOT_Z], 0.45, 0.95, "#F07A22", 8);
    plo.cylindre([x, 0.02, PLOT_Z], 0.55, 0.06, "#E06418", 8);
  }
  for (let i = 0; i < 8; i++) plo.boite([-30 + i * 1.6, 0.05, PLOT_Z - 7], [0.12, 0.06, 2.4], "#F2C83A");
  for (const sz of [-1, 1]) plo.boite([-30 + 5.6, 0.05, PLOT_Z - 7 + sz * 1.2], [11.4, 0.06, 0.12], "#F2C83A");
  // piquets de slalom (côté droit) et mini-buts
  for (let i = 0; i < 6; i++) plo.boite([12 + i * 3.4, 1.0, 14], [0.16, 2.0, 0.16], i % 2 ? "#F2C83A" : "#F07A22");
  // clôture basse verte autour du terrain
  const mx = EX + 9;
  const mz = EZ + 8;
  for (const [x0, z0, x1, z1] of [[-mx, -mz, mx, -mz], [-mx, mz, -24, mz], [24, mz, mx, mz], [-mx, -mz, -mx, mz], [mx, -mz, mx, mz]] as Array<[number, number, number, number]>) {
    const L = Math.hypot(x1 - x0, z1 - z0);
    const ry = Math.atan2(x1 - x0, z1 - z0);
    ce.dans([(x0 + x1) / 2, 0, (z0 + z1) / 2], ry, () => {
      ce.boite([0, 1.15, 0], [0.12, 0.12, L], "#2E6A44");
      ce.boite([0, 0.35, 0], [0.12, 0.12, L], "#2E6A44");
    });
    const n = Math.floor(L / 4);
    for (let i = 0; i <= n; i++) ce.boite([x0 + ((x1 - x0) * i) / n, 0.7, z0 + ((z1 - z0) * i) / n], [0.14, 1.4, 0.14], "#2E6A44");
  }
  // petite tribune couverte (côté +z) : marches béton, bancs verts, toit blanc
  for (let k = 0; k < 4; k++) {
    bx(ce, -20, 20, 0, 0.65 * (k + 1), EZ + 10 + k * 1.7, EZ + 11.7 + k * 1.7, k % 2 ? "#D9D6CC" : "#E4E1D8");
    bx(ce, -20, 20, 0.65 * (k + 1), 0.65 * (k + 1) + 0.14, EZ + 10.4 + k * 1.7, EZ + 11.2 + k * 1.7, "#1F8A4C");
  }
  bx(ce, -20.5, 20.5, 0, 8.6, EZ + 17.2, EZ + 17.7, "#E4E1D8");
  ce.dans([0, 9.0, EZ + 13.6], 0, () => ce.boite([0, 0, 0], [42, 0.35, 9], "#F2F0E8", [-0.1, 0, 0]));
  for (const x of [-20, -7, 7, 20]) bx(ce, x - 0.2, x + 0.2, 0, 9.0, EZ + 16.6, EZ + 17.0, "#5A6068");
  // bâtiment principal blanc (entre le terrain et l'estuaire) : bandeaux vitrés, liseré vert, toit plat
  const Z0 = -66;
  const Z1 = -50;
  bx(ce, -70, 70, 0, 13.5, Z0, Z1, "#F2F0E8");
  for (const y of [2.2, 6.4, 10.4]) {
    bx(ce, -66, 66, y, y + 2.4, Z1, Z1 + 0.2, "#2A4256");
    for (let x = -66; x <= 66; x += 4.4) bx(ce, x - 0.12, x + 0.12, y, y + 2.4, Z1 + 0.2, Z1 + 0.35, "#E8E6DE");
  }
  bx(ce, -70.3, 70.3, 13.5, 14.3, Z0 - 0.3, Z1 + 0.3, "#1F8A4C");
  bx(ce, -6, 6, 0, 4.2, Z1, Z1 + 3.5, "#E8E6DE"); // auvent d'entrée
  bx(ce, -6.4, 6.4, 4.2, 4.6, Z1 - 0.2, Z1 + 4.2, "#1F8A4C");
  bx(ce, -2.2, 2.2, 0, 3.4, Z1 + 3.5, Z1 + 3.6, "#22313E");
  // aile du dortoir (perpendiculaire, x de 70 à 96), trois étages de fenêtres
  bx(ce, 70, 96, 0, 12.5, Z0, -24, "#EFECE2");
  for (let f = 0; f < 3; f++)
    for (let z = Z0 + 3; z < -26; z += 5) {
      bx(ce, 69.7, 70, 1.6 + f * 3.9, 3.8 + f * 3.9, z, z + 2.6, "#2A4256");
      bx(ce, 96, 96.3, 1.6 + f * 3.9, 3.8 + f * 3.9, z, z + 2.6, "#2A4256");
    }
  for (let f = 0; f < 3; f++) for (let x = 72; x < 95; x += 5) bx(ce, x, x + 2.6, 1.6 + f * 3.9, 3.8 + f * 3.9, -23.8, -23.6, "#2A4256");
  bx(ce, 69.7, 96.3, 12.5, 13.2, Z0 - 0.3, -23.7, "#1F8A4C");
  // mâts d'éclairage aux quatre coins
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const x = sx * (EX + 12);
      const z = sz * (EZ + 12);
      ce.boite([x, 11, z], [0.7, 22, 0.7], "#8A9098");
      ce.boite([x, 22.4, z], [4.2, 2.2, 0.6], "#3A3F48", [0, sx * sz > 0 ? PI / 4 : -PI / 4, 0]);
    }
  // pins parasols autour du centre
  const pins: Array<[number, number]> = [[-80, 52], [-66, 62], [-90, 20], [-84, -20], [62, 58], [76, 46], [-40, 64], [30, 66], [-100, -40], [104, 10], [108, -50], [-60, -84], [40, -86], [0, -92]];
  pins.forEach(([x, z], i) => pin(ve, x, 0, z, 6 + alea(i * 2.7) * 3, i * 1.9));

  // ---------- la ville : maisons sur les collines (murs clairs et pastel, toits orange), rue du tram, ruelles
  let n = 0;
  for (let gx = 104; gx < 760; gx += 15)
    for (let gz = RIVE + 26; gz < 560; gz += 14) {
      n++;
      if (Math.floor((gx - 104) / 15) % 5 === 4) continue; // rues (lignes de pente)
      if (Math.floor((gz - RIVE) / 14) % 6 === 5) continue; // rues (courbes de niveau)
      const x = gx + (alea(n * 1.7) - 0.5) * 3;
      const z = gz + (alea(n * 2.3) - 0.5) * 3;
      if (distTram(x, z) < 10) continue;
      if (alea(n * 3.1) < 0.06) continue;
      const y = hauteur(x, z);
      const w = 8 + alea(n * 4.1) * 4;
      const d = 7 + alea(n * 5.3) * 3.5;
      const h = 6 + Math.floor(alea(n * 6.7) * 3) * 3.2 + (x < 200 && z < 40 ? 3.2 : 0);
      const ry = (alea(n * 7.9) - 0.5) * 0.25;
      const mur = MURS[Math.floor(alea(n * 8.3) * MURS.length)];
      const tuile = TUILES[Math.floor(alea(n * 9.1) * TUILES.length)];
      ma.dans([x, y - 1.5, z], ry, () => {
        ma.boite([0, (h + 1.5) / 2, 0], [w, h + 1.5, d], mur);
        // fenêtres sombres et volets (deux façades)
        const nf = Math.max(1, Math.floor(w / 3.4));
        for (let e = 0; e < Math.floor(h / 3.2); e++)
          for (let k = 0; k < nf; k++) {
            const fx = -w / 2 + (k + 0.5) * (w / nf);
            ma.boite([fx, 1.5 + 2.0 + e * 3.2, d / 2 + 0.05], [1.0, 1.4, 0.1], "#3A4656");
            ma.boite([-w / 2 - 0.05, 1.5 + 2.0 + e * 3.2, -d / 2 + (k + 0.5) * (d / nf)], [0.1, 1.4, 1.0], "#3A4656");
          }
      });
      to.dans([x, y + h, z], ry + PI / 2, () => to.pignon([0, 0, 0], d + 0.9, 2.2 + alea(n) * 1.2, w + 0.9, tuile));
    }
  // rue du tram : pavés clairs + rails sombres (deux files)
  for (let i = 1; i < TRAM.length; i++) {
    const [ax, az] = TRAM[i - 1];
    const [bx2, bz] = TRAM[i];
    const L = Math.hypot(bx2 - ax, bz - az);
    const ry = Math.atan2(bx2 - ax, bz - az);
    const m = Math.ceil(L / 6);
    for (let k = 0; k < m; k++) {
      const u0 = k / m;
      const u1 = (k + 1) / m;
      const x0 = ax + (bx2 - ax) * u0;
      const z0 = az + (bz - az) * u0;
      const x1 = ax + (bx2 - ax) * u1;
      const z1 = az + (bz - az) * u1;
      const y0 = hauteur(x0, z0);
      const y1 = hauteur(x1, z1);
      const nx = Math.cos(ry);
      const nz = -Math.sin(ry);
      const W = 6;
      ra.quad([x0 - nx * W, y0 + 0.05, z0 - nz * W], [x1 - nx * W, y1 + 0.05, z1 - nz * W], [x1 + nx * W, y1 + 0.05, z1 + nz * W], [x0 + nx * W, y0 + 0.05, z0 + nz * W], "#C9C0AE");
      ra.quad([x0 + nx * W, y0 + 0.05, z0 + nz * W], [x1 + nx * W, y1 + 0.05, z1 + nz * W], [x1 - nx * W, y1 + 0.05, z1 - nz * W], [x0 - nx * W, y0 + 0.05, z0 - nz * W], "#C9C0AE");
      for (const off of [-1.6, -0.6, 0.6, 1.6]) {
        const px = (x0 + x1) / 2 + nx * off;
        const pz = (z0 + z1) / 2 + nz * off;
        const len = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
        ra.boite([px, (y0 + y1) / 2 + 0.14, pz], [0.18, 0.12, len + 0.05], "#4A4A50", [-Math.atan2(y1 - y0, Math.hypot(x1 - x0, z1 - z0)), ry, 0]);
      }
    }
  }
  // poteaux de la caténaire du tram
  for (let s = 8; s < TRAM_L; s += 22) {
    const [x, y, z, cap] = surTram(s);
    ra.boite([x + Math.cos(cap) * 6.5, y + 4, z - Math.sin(cap) * 6.5], [0.3, 8, 0.3], "#3A3E46");
    ra.boite([x + Math.cos(cap) * 3.3, y + 7.8, z - Math.sin(cap) * 3.3], [6.6, 0.15, 0.15], "#3A3E46", [0, cap + PI / 2, 0]);
  }
  // quelques pins et cyprès dans la ville
  for (let k = 0; k < 40; k++) {
    const x = 120 + alea(k * 11.3) * 600;
    const z = RIVE + 40 + alea(k * 13.7) * 560;
    if (distTram(x, z) < 12) continue;
    const y = hauteur(x, z);
    if (k % 3) pin(ve, x, y, z, 5 + alea(k) * 3, k);
    else ve.cone([x, y, z], 1.6, 10 + alea(k) * 4, "#2E5A34", 7);
  }
  // promenade du bord de l'eau : lampadaires bas
  for (let x = -700; x < 800; x += 26) ce.boite([x, 2.2, RIVE + 3], [0.3, 4.4, 0.3], "#3A3E46");

  // ---------- estuaire et grand pont suspendu rouge (générique)
  fl(eau, -1600, 1600, -2200, RIVE + 2, 0.02, "#2E6F9E");
  for (let k = 0; k < 420; k++) eau.boite([(alea(k * 1.9) - 0.5) * 2600, 0.1, RIVE - 10 - alea(k * 3.1) * 1300], [5 + alea(k) * 10, 0.05, 0.5], "#8CC0E0", undefined, 1.1);
  // rive sud : collines basses
  for (let k = 0; k < 30; k++) eau.boule([-1400 + k * 100, -6, -980 - alea(k) * 60], [90 + alea(k * 2) * 60, 30 + alea(k * 3) * 30, 50], k % 2 ? "#7E8A52" : "#8C9058", 0, alea(k));
  const ROUGE = "#C2392B";
  const ROUGE2 = "#9E2C22";
  const Z_A = RIVE + 10;
  const Z_T1 = -330;
  const Z_T2 = -680;
  const Z_B = -900;
  const TOUR_H = 120;
  // tablier
  bx(po, PONT_X - 12, PONT_X + 12, PONT_Y - 2.6, PONT_Y, Z_B, Z_A, "#3A3A40");
  bx(po, PONT_X - 12.4, PONT_X + 12.4, PONT_Y - 6.5, PONT_Y - 2.6, Z_B, Z_A, ROUGE2);
  for (let z = Z_B; z < Z_A; z += 9) for (const sx of [-1, 1]) bx(po, PONT_X + sx * 12.2 - 0.2, PONT_X + sx * 12.2 + 0.2, PONT_Y, PONT_Y + 1.2, z, z + 0.4, ROUGE);
  // piles d'approche
  for (let z = Z_A - 40; z > Z_T1 + 20; z -= 45) bx(po, PONT_X - 4, PONT_X + 4, 0, PONT_Y - 6.5, z - 3, z + 3, "#B8AE98");
  // tours rouges : deux jambes, traverses
  for (const zt of [Z_T1, Z_T2]) {
    for (const sx of [-1, 1]) bx(po, PONT_X + sx * 12 - 2.4, PONT_X + sx * 12 + 2.4, 0, TOUR_H, zt - 3, zt + 3, ROUGE);
    for (const y of [PONT_Y - 6, 62, 96, TOUR_H - 3]) bx(po, PONT_X - 12, PONT_X + 12, y - 2.2, y + 2.2, zt - 2.2, zt + 2.2, ROUGE);
    bx(po, PONT_X - 16, PONT_X + 16, -1, 6, zt - 8, zt + 8, "#B8AE98");
  }
  // câbles porteurs (caténaires) et suspentes
  const cable = (z: number): number => {
    if (z > Z_T1) return mel(PONT_Y + 3, TOUR_H, (Z_A - z) / (Z_A - Z_T1));
    if (z > Z_T2) {
      const u = (z - Z_T1) / (Z_T2 - Z_T1);
      return TOUR_H - (TOUR_H - PONT_Y - 6) * 4 * u * (1 - u);
    }
    return mel(TOUR_H, PONT_Y + 3, (Z_T2 - z) / (Z_T2 - Z_B));
  };
  for (const sx of [-1, 1]) {
    const x = PONT_X + sx * 12;
    for (let z = Z_A; z > Z_B; z -= 8) {
      const y0 = cable(z);
      const y1 = cable(z - 8);
      const L = Math.hypot(8, y1 - y0);
      po.boite([x, (y0 + y1) / 2, z - 4], [0.9, 0.9, L], ROUGE, [Math.atan2(y1 - y0, 8), 0, 0]);
      const hy = cable(z - 4);
      if (hy > PONT_Y + 1.5) po.boite([x, (hy + PONT_Y) / 2, z - 4], [0.22, hy - PONT_Y, 0.22], ROUGE2);
    }
  }

  return {
    sol: sol.construire(),
    terrain: pel.construire(),
    cages: cag.construire(),
    filets: filB.map((b) => b.construire()),
    plots: plo.construire(),
    centre: ce.construire(),
    maisons: ma.construire(),
    toits: to.construire(),
    vege: ve.construire(),
    pont: po.construire(),
    eau: eau.construire(),
    rails: ra.construire(),
  };
}
const mel = (a: number, b: number, k: number) => a + (b - a) * Math.min(1, Math.max(0, k));

/** Tram jaune générique (repère : roule vers +z, sol en y = 0) : caisse jaune, toit clair, bandeau vitré, bogies sombres, aucune inscription. */
export function construireTram(): THREE.BufferGeometry {
  const b = new Batisseur(false);
  b.boite([0, 2.9, 0], [4.2, 4.2, 12.5], "#F2C230");
  b.boite([0, 1.05, 0], [4.25, 0.5, 12.6], "#E9E4D6");
  b.boite([0, 5.1, 0], [3.8, 0.35, 11.8], "#F4F1E6");
  b.boite([0, 5.45, 0], [1.4, 0.35, 3.0], "#3A3E46");
  for (const sx of [-1, 1]) {
    b.boite([sx * 2.13, 3.5, 0.2], [0.06, 1.5, 10.4], "#2A3A48");
    for (let k = -4; k <= 4; k++) b.boite([sx * 2.17, 3.5, k * 1.25], [0.06, 1.6, 0.16], "#F2C230");
  }
  for (const sz of [-1, 1]) {
    b.boite([0, 3.5, sz * 6.27], [3.2, 1.6, 0.06], "#2A3A48");
    b.boite([0, 0.6, sz * 3.6], [3.4, 0.9, 2.6], "#2A2A30");
    b.boite([sz * 0, 2.0, sz * 6.3], [0.5, 0.35, 0.06], "#FFF4C8", undefined, 1.4);
  }
  // pantographe (perche)
  b.boite([0, 6.6, -2], [0.12, 2.6, 0.12], "#2A2A30", [0.6, 0, 0]);
  return b.construire();
}

// ====================================================================== CHAMBRE DU DORTOIR (nuit)
/** Fenêtre dans le mur −z : x de −FEN_W à FEN_W, y de FEN_Y0 à FEN_Y1. Plancher y = 0. Dehors, le sol est à y = −10. */
export const CH_X = 6.5;
export const CH_Z = 5.5;
export const CH_H = 6.2;
export const FEN_W = 2.0;
export const FEN_Y0 = 1.35;
export const FEN_Y1 = 4.75;
export type ZonesChambre = { piece: THREE.BufferGeometry; dehors: THREE.BufferGeometry; lum: THREE.BufferGeometry };
export function construireChambre(): ZonesChambre {
  const s = new Batisseur(true);
  const d = new Batisseur(false);
  const l = new Batisseur(false);
  // plancher en lames, murs crème, plafond
  for (let x = -CH_X; x < CH_X; x += 1.3) bx(s, x, x + 1.28, -0.2, 0, -CH_Z, CH_Z, alea(x) > 0.5 ? "#8A6A4A" : "#7E6044");
  bx(s, -CH_X, CH_X, CH_H, CH_H + 0.2, -CH_Z, CH_Z, "#D8D2C2");
  bx(s, -CH_X - 0.2, -CH_X, 0, CH_H, -CH_Z, CH_Z, "#E6DFCC");
  bx(s, CH_X, CH_X + 0.2, 0, CH_H, -CH_Z, CH_Z, "#E6DFCC");
  bx(s, -CH_X, CH_X, 0, CH_H, CH_Z, CH_Z + 0.2, "#E2DAC6");
  // mur de la fenêtre (−z), découpé autour de l'ouverture
  const zf = -CH_Z;
  bx(s, -CH_X, -FEN_W, 0, CH_H, zf - 0.4, zf, "#E6DFCC");
  bx(s, FEN_W, CH_X, 0, CH_H, zf - 0.4, zf, "#E6DFCC");
  bx(s, -FEN_W, FEN_W, 0, FEN_Y0, zf - 0.4, zf, "#E6DFCC");
  bx(s, -FEN_W, FEN_W, FEN_Y1, CH_H, zf - 0.4, zf, "#E6DFCC");
  // cadre et appui, croisillon
  bx(s, -FEN_W - 0.15, FEN_W + 0.15, FEN_Y0 - 0.15, FEN_Y0, zf - 0.1, zf + 0.45, "#F2EEE4");
  bx(s, -FEN_W, -FEN_W + 0.14, FEN_Y0, FEN_Y1, zf - 0.3, zf, "#F2EEE4");
  bx(s, FEN_W - 0.14, FEN_W, FEN_Y0, FEN_Y1, zf - 0.3, zf, "#F2EEE4");
  bx(s, -FEN_W, FEN_W, FEN_Y1 - 0.14, FEN_Y1, zf - 0.3, zf, "#F2EEE4");
  bx(s, -0.06, 0.06, FEN_Y0, FEN_Y1, zf - 0.25, zf - 0.15, "#F2EEE4");
  // lit (le long du mur +x), couverture verte, oreiller
  bx(s, 2.6, CH_X - 0.1, 0, 1.0, -1.0, 4.6, "#5A4230");
  bx(s, 2.7, CH_X - 0.2, 1.0, 1.35, -0.9, 4.5, "#1F7A48");
  bx(s, 2.8, CH_X - 0.3, 1.35, 1.6, -0.8, 0.4, "#F2EEE4");
  // bureau (mur −x), chaise, cahier ; valise fermée contre le mur
  bx(s, -CH_X + 0.1, -CH_X + 2.4, 1.85, 2.0, 0.5, 4.2, "#7A5A3A");
  for (const z of [0.7, 4.0]) bx(s, -CH_X + 0.2, -CH_X + 0.4, 0, 1.85, z - 0.1, z + 0.1, "#5A4230");
  bx(s, -CH_X + 0.6, -CH_X + 1.8, 2.0, 2.06, 1.6, 2.8, "#F4F0E6");
  bx(s, -3.2, -2.0, 0, 1.2, 1.6, 2.8, "#4A3A2E");
  bx(s, -CH_X + 0.2, -CH_X + 1.2, 0, 1.6, -3.6, -1.4, "#2E5A8A");
  bx(s, -CH_X + 0.15, -CH_X + 1.25, 0.75, 0.85, -3.65, -1.35, "#22426A");
  // lampe de chevet (abat-jour) — lumière chaude
  bx(s, CH_X - 1.2, CH_X - 0.3, 0, 1.3, -2.4, -1.5, "#6B4A2F");
  l.cone([CH_X - 0.75, 1.3, -1.95], 0.45, 0.6, "#FFD58A", 8);
  // ---------- dehors : estuaire la nuit, rive en contrebas, pont et ville lointaine (lumières)
  fl(d, -60, 60, -20, -6, -10, "#1A2230");
  fl(d, -2000, 2000, -2200, -20, -10.5, "#0E2238");
  for (let k = 0; k < 200; k++) d.boite([(alea(k * 2.1) - 0.5) * 900, -10.4, -40 - alea(k * 3.7) * 700], [3 + alea(k) * 6, 0.05, 0.4], "#3A5A7A", undefined, 1.1);
  // pont au loin : tablier, deux tours, câbles (sombres) avec feux
  const zp = -520;
  for (let x = -380; x < 220; x += 8) d.boite([x, 8, zp], [8.2, 1.2, 4], "#3A1E1E");
  for (const xt of [-220, 60]) d.boite([xt, 30, zp], [5, 80, 5], "#4A2222");
  for (let x = -380; x < 220; x += 12) {
    const u = x < -220 ? (x + 380) / 160 : x < 60 ? (x + 220) / 280 : (x - 60) / 160;
    const y = x < -220 ? 9 + u * 60 : x < 60 ? 69 - 58 * 4 * u * (1 - u) : 69 - u * 60;
    d.boite([x + 6, y, zp], [12, 0.5, 0.5], "#4A2222");
    l.boite([x, 9.4, zp + 2.2], [0.8, 0.8, 0.4], "#FFD08A", undefined, 1.6);
  }
  for (let k = 0; k < 160; k++) {
    const x = -900 + alea(k * 5.3) * 1800;
    const z = -760 - alea(k * 1.9) * 200;
    l.boite([x, -8 + alea(k * 2.2) * 14, z], [1.4, 1.0, 0.2], alea(k) > 0.3 ? "#FFD08A" : "#CFE0FF", undefined, 1.5);
  }
  return { piece: s.construire(), dehors: d.construire(), lum: l.construire() };
}

// ====================================================================== COULOIR SOUS LA TRIBUNE (après le match)
/** Couloir le long de x (x de −CO_X à CO_X), largeur z de −CO_Z à CO_Z, plafond CO_H. Banc et valise côté −z, près de x = BANC_X. */
export const CO_X = 34;
export const CO_Z = 6;
export const CO_H = 7;
export const BANC_X = 9;
export const BANC_Z = -4.6;
export const BANC_H = 1.25;
export type ZonesCouloir = { murs: THREE.BufferGeometry; mobilier: THREE.BufferGeometry; lum: THREE.BufferGeometry };
export function construireCouloir(): ZonesCouloir {
  const m = new Batisseur(true);
  const o = new Batisseur(true);
  const l = new Batisseur(false);
  // sol béton ciré, bandes, murs béton et soubassement vert, plafond
  for (let x = -CO_X; x < CO_X; x += 4) bx(m, x, x + 3.98, -0.2, 0, -CO_Z, CO_Z, alea(x * 0.3) > 0.5 ? "#8E918E" : "#868986");
  bx(m, -CO_X, CO_X, 0.0, 0.02, -0.15, 0.15, "#D8D4C6");
  bx(m, -CO_X, CO_X, 0, CO_H, -CO_Z - 0.3, -CO_Z, "#B9B6AA");
  bx(m, -CO_X, CO_X, 0, CO_H, CO_Z, CO_Z + 0.3, "#B9B6AA");
  bx(m, -CO_X, CO_X, 0, 1.4, -CO_Z, -CO_Z + 0.05, "#2E6A44");
  bx(m, -CO_X, CO_X, 0, 1.4, CO_Z - 0.05, CO_Z, "#2E6A44");
  bx(m, -CO_X, CO_X, CO_H, CO_H + 0.3, -CO_Z, CO_Z, "#9A978C");
  for (let x = -CO_X; x < CO_X; x += 8) bx(m, x - 0.4, x + 0.4, CO_H - 0.8, CO_H, -CO_Z, CO_Z, "#A8A59A");
  // fond : porte ouverte sur le terrain (lumière), au bout (−x) ; mur du fond (+x) avec porte de vestiaire
  bx(m, -CO_X - 0.3, -CO_X, 0, CO_H, -CO_Z, -2.4, "#B9B6AA");
  bx(m, -CO_X - 0.3, -CO_X, 0, CO_H, 2.4, CO_Z, "#B9B6AA");
  bx(m, -CO_X - 0.3, -CO_X, 5.2, CO_H, -2.4, 2.4, "#B9B6AA");
  bx(m, CO_X, CO_X + 0.3, 0, CO_H, -CO_Z, CO_Z, "#B9B6AA");
  bx(o, CO_X - 0.1, CO_X, 0, 4.6, -1.6, 1.6, "#3E5A48");
  bx(o, CO_X - 0.2, CO_X - 0.1, 2.0, 2.3, 1.0, 1.3, "#C9CCD2");
  // bancs (côté −z) et casiers verts (côté +z), patères
  for (const x0 of [-20, BANC_X - 3.4]) {
    bx(o, x0, x0 + 7, BANC_H - 0.15, BANC_H, BANC_Z - 0.7, BANC_Z + 0.7, "#8A6A48");
    for (const dx of [0.5, 6.5]) bx(o, x0 + dx - 0.12, x0 + dx + 0.12, 0, BANC_H - 0.15, BANC_Z - 0.6, BANC_Z + 0.6, "#3A3E48");
  }
  for (let x = -26; x < 26; x += 2.4) {
    bx(o, x, x + 2.3, 0.2, 5.0, CO_Z - 1.4, CO_Z - 0.05, alea(x) > 0.5 ? "#2E7A4C" : "#287044");
    bx(o, x + 1.7, x + 1.9, 2.4, 3.0, CO_Z - 1.45, CO_Z - 1.4, "#C9CCD2");
  }
  // néons au plafond
  for (let x = -30; x < 30; x += 8) l.boite([x, CO_H - 0.25, 0], [3.2, 0.15, 0.5], "#F2F8FF", undefined, 1.6);
  // porte lumineuse au fond (−x)
  l.boite([-CO_X - 0.6, 2.6, 0], [0.2, 5.2, 4.8], "#FFF4DC", undefined, 1.6);
  return { murs: m.construire(), mobilier: o.construire(), lum: l.construire() };
}

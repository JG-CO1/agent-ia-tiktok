/**
 * Lieu « cleveland » (vidéo LeBron) — la ville en blocs low-poly, GÉNÉRIQUE (aucun nom, aucune enseigne, aucun logo) : bord de lac (glaces flottantes l'hiver),
 * rivière encaissée franchie par trois ponts d'acier (pont à treillis, pont levant à deux tours, pont en arc), gratte-ciel du centre, une tour à gradins,
 * l'arène (façade vitrée, bandeaux lumineux or et bordeaux), sa place, l'avenue du défilé, une route qui file vers le sud.
 * Repère : la ville est décalée de VZ = 1000 sur z (loin de l'intérieur de l'arène, qui est à l'origine). Sol à y = 0 ; +x = est ; -z = nord (le lac).
 *   Lac : z < VZ - 130. Rivière : x de -110 à -80, eau à y = -7. Ponts : treillis à z = VZ - 20, levant à z = VZ + 60, arc à z = VZ + 200.
 *   Avenue du défilé : le long de x, z = VZ + 25 (chaussée z ± 9). Place de l'arène : x 55 → 125, z VZ + 40 → VZ + 85. Arène : x 50 → 130, z VZ + 85 → VZ + 145.
 */
import * as THREE from "three";
import { Batisseur, type V3 } from "../../../../geo";
import { alea, personne, poutre } from "./monde";

export const VZ = 1000;
export const RIV_X0 = -110;
export const RIV_X1 = -80;
export const EAU_Y = -7;
export const PONT_TREILLIS_Z = VZ - 20;
export const PONT_LEVANT_Z = VZ + 60;
export const PONT_ARC_Z = VZ + 200;
export const RUE_Z = VZ + 25;
export const ARENE_EXT: { x0: number; x1: number; z0: number; z1: number; h: number } = { x0: 50, x1: 130, z0: VZ + 85, z1: VZ + 145, h: 30 };
export const PORTE_X = 90;
export const ROUTE_SUD_X = 150;

const bx = (b: Batisseur, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: string, lum = 1) =>
  b.boite([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [x1 - x0, y1 - y0, z1 - z0], c, undefined, lum);
const fl = (b: Batisseur, x0: number, x1: number, z0: number, z1: number, y: number, c: string, lum = 1) => b.quad([x0, y, z0], [x0, y, z1], [x1, y, z1], [x1, y, z0], c, lum);

export type ZonesVille = {
  sol: THREE.BufferGeometry;
  eau: THREE.BufferGeometry;
  glace: THREE.BufferGeometry;
  neige: THREE.BufferGeometry;
  parcs: THREE.BufferGeometry;
  bati: THREE.BufferGeometry;
  fenetres: THREE.BufferGeometry;
  acier: THREE.BufferGeometry;
  rouille: THREE.BufferGeometry;
  arene: THREE.BufferGeometry;
  areneL: THREE.BufferGeometry;
  lampes: THREE.BufferGeometry;
  placeA: THREE.BufferGeometry;
  placeB: THREE.BufferGeometry;
  rueA: THREE.BufferGeometry;
  rueB: THREE.BufferGeometry;
};

/** Zones interdites aux immeubles (rivière, avenue, place, arène, route du sud). */
function libre(x: number, z: number, r: number): boolean {
  const lz = z - VZ;
  if (x + r > RIV_X0 - 6 && x - r < RIV_X1 + 6) return false;
  if (lz + r > 12 && lz - r < 38) return false; // avenue
  if (x + r > 44 && x - r < 136 && lz + r > 36 && lz - r < 152) return false; // place + arène
  if (x + r > ROUTE_SUD_X - 10 && x - r < ROUTE_SUD_X + 10 && lz > 0) return false;
  if (lz - r < -118) return false; // lac
  return true;
}

const BETONS = ["#9AA3B2", "#8B93A3", "#A8AEB9", "#7D8696", "#B6B9C0", "#6E7787", "#9C8F86", "#8A7E78"];
const VERRES = ["#4E6A88", "#5B7896", "#3F5874", "#6A86A2"];

export function construireVille(): ZonesVille {
  const sol = new Batisseur(false);
  const eau = new Batisseur(false);
  const glace = new Batisseur(false);
  const neige = new Batisseur(false);
  const parcs = new Batisseur(false);
  const bati = new Batisseur(false);
  const fen = new Batisseur(false);
  const acier = new Batisseur(false);
  const rouille = new Batisseur(false);
  const ar = new Batisseur(false);
  const arL = new Batisseur(false);
  const lampes = new Batisseur(false);

  // ---------- Sol (teinté selon la saison), rivière encaissée, lac
  fl(sol, -900, RIV_X0, VZ - 130, VZ + 900, 0, "#C6CCD6");
  fl(sol, RIV_X1, 900, VZ - 130, VZ + 900, 0, "#C6CCD6");
  // berges de la rivière (murs de quai)
  bx(sol, RIV_X0 - 1.5, RIV_X0, EAU_Y - 1, 0, VZ - 130, VZ + 900, "#6F7480");
  bx(sol, RIV_X1, RIV_X1 + 1.5, EAU_Y - 1, 0, VZ - 130, VZ + 900, "#6F7480");
  bx(sol, RIV_X0 - 0.2, RIV_X1 + 0.2, EAU_Y - 3, EAU_Y - 2.9, VZ - 130, VZ + 900, "#3A4452");
  fl(eau, RIV_X0, RIV_X1, VZ - 135, VZ + 900, EAU_Y, "#5F7C98");
  // quai du lac
  bx(sol, -900, 900, -2.5, 0, VZ - 132, VZ - 128, "#7A808C");
  fl(eau, -1400, 1400, VZ - 1500, VZ - 128, -1.6, "#6A88A6");
  // jetée et petit phare générique (blanc et bordeaux)
  bx(sol, -48, -42, -1.6, 0.6, VZ - 260, VZ - 128, "#8A909C");
  bx(bati, -48.5, -41.5, 0.6, 9, VZ - 266, VZ - 259, "#ECEEF2");
  bx(bati, -48.8, -41.2, 9, 10, VZ - 266.3, VZ - 258.7, "#6E1F2E");
  bx(fen, -47, -43, 10, 12.4, VZ - 264.5, VZ - 260.5, "#FFE6A8");
  bx(bati, -47.5, -42.5, 12.4, 13.4, VZ - 265, VZ - 260, "#2A2F3A");
  // glaces flottantes (hiver)
  for (let k = 0; k < 140; k++) {
    const x = (alea(k * 1.3) * 2 - 1) * 520;
    const z = VZ - 135 - alea(k * 2.7) ** 1.6 * 520;
    const s = 4 + alea(k * 4.1) * 16;
    glace.dans([x, -1.45, z], alea(k * 6.1) * Math.PI, () => glace.boite([0, 0, 0], [s, 0.35, s * (0.5 + alea(k) * 0.6)], alea(k * 9.3) < 0.5 ? "#EEF3F8" : "#DCE6F0"));
  }
  // rues (chaussées sombres) : avenue du défilé, route du sud, quelques rues en grille
  fl(sol, -900, 900, RUE_Z - 9, RUE_Z + 9, 0.03, "#5A606C");
  fl(sol, -900, 900, RUE_Z - 12, RUE_Z - 9, 0.06, "#8E949E");
  fl(sol, -900, 900, RUE_Z + 9, RUE_Z + 12, 0.06, "#8E949E");
  for (let x = -60; x <= 200; x += 6) fl(sol, x, x + 3, RUE_Z - 0.15, RUE_Z + 0.15, 0.05, "#E8D27A");
  fl(sol, ROUTE_SUD_X - 7, ROUTE_SUD_X + 7, VZ + 12, VZ + 900, 0.03, "#5A606C");
  for (let z = VZ + 40; z <= VZ + 900; z += 8) fl(sol, ROUTE_SUD_X - 0.15, ROUTE_SUD_X + 0.15, z, z + 4, 0.05, "#E8D27A");
  for (const x of [-60, -20, 20, 170, 210]) fl(sol, x - 5, x + 5, VZ - 118, VZ + 600, 0.025, "#5E646F");
  for (const z of [-80, -40, 70, 160, 240]) fl(sol, RIV_X1, 900, VZ + z - 5, VZ + z + 5, 0.025, "#5E646F");
  // place de l'arène (dalles claires)
  fl(sol, 46, 134, VZ + 38, VZ + 85, 0.04, "#B9B2A8");
  for (let x = 50; x < 132; x += 8) fl(sol, x, x + 0.25, VZ + 38, VZ + 85, 0.06, "#9E978D");

  // ---------- Parcs (été) : pelouses et arbres
  const arbre = (b: Batisseur, x: number, z: number, k: number) => {
    b.boite([x, 1.6, z], [0.8, 3.2, 0.8], "#5A4030");
    b.boite([x, 4.6, z], [4.2 + alea(k) * 1.6, 3.4, 4.2 + alea(k + 1) * 1.6], alea(k * 3) < 0.5 ? "#4E7A3E" : "#5E8A44");
  };
  fl(parcs, -60, 20, VZ - 116, VZ - 92, 0.07, "#6E9A52");
  fl(parcs, 150, 240, VZ - 116, VZ - 80, 0.07, "#6E9A52");
  for (let k = 0; k < 30; k++) arbre(parcs, -58 + alea(k * 3.3) * 76, VZ - 114 + alea(k * 5.7) * 20, k);
  for (let k = 0; k < 26; k++) arbre(parcs, 152 + alea(k * 7.3) * 86, VZ - 114 + alea(k * 2.9) * 32, k + 50);
  // arbres de l'avenue (été)
  for (let x = -40; x <= 200; x += 18) {
    arbre(parcs, x, RUE_Z - 14.5, Math.round(x));
    arbre(parcs, x + 9, RUE_Z + 14.5, Math.round(x) + 7);
  }

  // ---------- Immeubles
  const immeuble = (x: number, z: number, w: number, d: number, h: number, k: number, centre: boolean) => {
    const verre = centre && alea(k * 4.4) < 0.45;
    const c = verre ? VERRES[k % VERRES.length] : BETONS[k % BETONS.length];
    bx(bati, x - w / 2, x + w / 2, 0, h, z - d / 2, z + d / 2, c);
    // retraits (gradins) en haut des tours
    let hh = h;
    let ww = w;
    let dd = d;
    const nRet = centre && h > 70 ? 1 + Math.floor(alea(k * 2.2) * 2) : 0;
    for (let r = 0; r < nRet; r++) {
      ww *= 0.72;
      dd *= 0.72;
      const dh = 10 + alea(k * 3 + r) * 16;
      bx(bati, x - ww / 2, x + ww / 2, hh, hh + dh, z - dd / 2, z + dd / 2, c);
      hh += dh;
    }
    // corniche et toit (neige l'hiver)
    bx(bati, x - ww / 2 - 0.4, x + ww / 2 + 0.4, hh, hh + 0.8, z - dd / 2 - 0.4, z + dd / 2 + 0.4, "#5A616E");
    bx(neige, x - ww / 2 - 0.2, x + ww / 2 + 0.2, hh + 0.8, hh + 1.5, z - dd / 2 - 0.2, z + dd / 2 + 0.2, "#F2F6FA");
    if (h < 60) bx(neige, x - w / 2 - 0.1, x + w / 2 + 0.1, h, h + 0.5, z - d / 2 - 0.1, z + d / 2 + 0.1, "#F2F6FA");
    // bandes horizontales (étages) sur les tours de béton
    if (!verre) for (let y = 6; y < h - 3; y += 6) bx(bati, x - w / 2 - 0.12, x + w / 2 + 0.12, y, y + 0.5, z - d / 2 - 0.12, z + d / 2 + 0.12, "#6C7382");
    else for (let xx = -w / 2 + 3; xx < w / 2 - 1; xx += 4) bx(bati, x + xx - 0.2, x + xx + 0.2, 0, h, z - d / 2 - 0.12, z + d / 2 + 0.12, "#2E3B4E");
    // fenêtres allumées (face nord, ouest et sud)
    const nF = Math.floor(h / 6);
    for (let f = 0; f < nF * 3; f++) {
      if (alea(k * 31 + f * 1.7) < 0.62) continue;
      const y = 3 + alea(k * 13 + f) * (h - 6);
      const u = (alea(k * 7 + f * 3.3) - 0.5) * (w - 3);
      const v = (alea(k * 5 + f * 2.1) - 0.5) * (d - 3);
      const face = f % 3;
      if (face === 0) bx(fen, x + u - 1.0, x + u + 1.0, y, y + 1.6, z - d / 2 - 0.15, z - d / 2 - 0.05, "#FFE2A0");
      else if (face === 1) bx(fen, x - w / 2 - 0.15, x - w / 2 - 0.05, y, y + 1.6, z + v - 1.0, z + v + 1.0, "#FFE2A0");
      else bx(fen, x + u - 1.0, x + u + 1.0, y, y + 1.6, z + d / 2 + 0.05, z + d / 2 + 0.15, "#FFE2A0");
    }
  };
  let k = 0;
  // centre-ville (tours)
  for (let x = -54; x <= 200; x += 24) {
    for (let lz = -100; lz <= 240; lz += 24) {
      k++;
      const w = 12 + alea(k * 1.9) * 9;
      const d = 12 + alea(k * 2.3) * 9;
      const xx = x + (alea(k * 3.1) - 0.5) * 5;
      const zz = VZ + lz + (alea(k * 4.7) - 0.5) * 5;
      if (!libre(xx, zz, Math.max(w, d) / 2 + 1)) continue;
      const dc = Math.hypot(xx - 40, lz + 30);
      const h = dc < 90 ? 40 + alea(k * 5.5) * 95 * (1 - dc / 140) : 16 + alea(k * 5.5) * 30;
      immeuble(xx, zz, w, d, h, k, dc < 90);
    }
  }
  // ouest de la rivière et lointains (plus bas)
  for (let i = 0; i < 90; i++) {
    const x = -130 - alea(i * 3.7) * 380;
    const lz = -110 + alea(i * 5.3) * 640;
    const w = 10 + alea(i * 7.1) * 14;
    if (!libre(x, VZ + lz, w / 2 + 1)) continue;
    immeuble(x, VZ + lz, w, w * (0.7 + alea(i) * 0.6), 10 + alea(i * 2.9) * 26, 400 + i, false);
  }
  for (let i = 0; i < 80; i++) {
    const x = 220 + alea(i * 3.3) * 420;
    const lz = -100 + alea(i * 6.1) * 700;
    const w = 12 + alea(i * 4.3) * 16;
    if (!libre(x, VZ + lz, w / 2 + 1)) continue;
    immeuble(x, VZ + lz, w, w * (0.7 + alea(i * 1.1) * 0.6), 10 + alea(i * 8.9) * 30, 600 + i, false);
  }
  for (let i = 0; i < 70; i++) {
    const x = -100 + alea(i * 9.1) * 320;
    const lz = 260 + alea(i * 2.3) * 560;
    const w = 12 + alea(i * 5.9) * 14;
    if (!libre(x, VZ + lz, w / 2 + 1)) continue;
    immeuble(x, VZ + lz, w, w, 8 + alea(i * 3.7) * 18, 800 + i, false);
  }
  // tour à gradins (générique) : silhouette dominante
  {
    const x = 10, z = VZ - 60;
    bx(bati, x - 13, x + 13, 0, 90, z - 13, z + 13, "#B9B4A8");
    bx(bati, x - 10, x + 10, 90, 118, z - 10, z + 10, "#B9B4A8");
    bx(bati, x - 7, x + 7, 118, 136, z - 7, z + 7, "#B9B4A8");
    bati.cone([x, 136, z], 7.2, 16, "#A8A396", 4, Math.PI / 4);
    bx(bati, x - 0.4, x + 0.4, 150, 162, z - 0.4, z + 0.4, "#6C7382");
    for (const yy of [90, 118, 136]) bx(neige, x - 13 * (yy === 90 ? 1 : yy === 118 ? 0.77 : 0.54), x + 13 * (yy === 90 ? 1 : yy === 118 ? 0.77 : 0.54), yy, yy + 0.6, z - 13 * (yy === 90 ? 1 : yy === 118 ? 0.77 : 0.54), z + 13 * (yy === 90 ? 1 : yy === 118 ? 0.77 : 0.54), "#F2F6FA");
    for (let y = 6; y < 130; y += 5) {
      const r = y < 90 ? 13 : y < 118 ? 10 : 7;
      for (let u = -r + 2; u < r - 1; u += 3.2) {
        if (alea(y * 7 + u) < 0.45) continue;
        bx(fen, x + u - 0.7, x + u + 0.7, y, y + 1.8, z - r - 0.15, z - r - 0.05, "#FFE2A0");
        bx(fen, x - r - 0.15, x - r - 0.05, y, y + 1.8, z + u - 0.7, z + u + 0.7, "#FFE2A0");
      }
    }
  }

  // ---------- Ponts d'acier
  const tablier = (z: number, l: number) => {
    bx(sol, RIV_X0 - 6, RIV_X1 + 6, -1.6, 0.25, z - l / 2, z + l / 2, "#5C6270");
    bx(sol, RIV_X0 - 6, RIV_X1 + 6, 0.25, 0.3, z - l / 2 + 2.2, z + l / 2 - 2.2, "#4A505C");
    for (const s of [-1, 1]) bx(acier, RIV_X0 - 6, RIV_X1 + 6, 0.3, 1.4, z + s * (l / 2 - 0.2) - 0.12, z + s * (l / 2 - 0.2) + 0.12, "#3E4A5C");
    for (const x of [RIV_X0 + 8, RIV_X1 - 8]) bx(sol, x - 1.6, x + 1.6, EAU_Y - 2, -1.6, z - l / 2 + 0.6, z + l / 2 - 0.6, "#6F7480");
  };
  // 1. pont à treillis (acier rouille), tablier au niveau des rues
  {
    const z = PONT_TREILLIS_Z;
    const l = 12;
    tablier(z, l);
    const xa = RIV_X0 - 4, xb = RIV_X1 + 4;
    const n = 8;
    const hT = 9;
    for (const s of [-1, 1]) {
      const zz = z + s * (l / 2 - 0.3);
      poutre(rouille, [xa, 0.4, zz], [xb, 0.4, zz], 0.55, "#7A3E2C");
      poutre(rouille, [xa + (xb - xa) / n, hT, zz], [xb - (xb - xa) / n, hT, zz], 0.6, "#7A3E2C");
      for (let i = 0; i <= n; i++) {
        const x = xa + ((xb - xa) * i) / n;
        if (i > 0 && i < n) poutre(rouille, [x, 0.4, zz], [x, hT, zz], 0.32, "#8A4A34");
        if (i < n / 2) poutre(rouille, [x, 0.4, zz], [x + (xb - xa) / n, hT, zz], 0.36, "#7A3E2C");
        else if (i < n) poutre(rouille, [x, hT, zz], [x + (xb - xa) / n, 0.4, zz], 0.36, "#7A3E2C");
      }
    }
    for (let i = 1; i < n; i++) {
      const x = xa + ((xb - xa) * i) / n;
      poutre(rouille, [x, hT, z - l / 2 + 0.3], [x, hT, z + l / 2 - 0.3], 0.3, "#6A3626");
    }
    for (let x = xa; x <= xb; x += 9) bx(lampes, x - 0.15, x + 0.15, 0.3, 5.2, z - l / 2 + 1.2, z - l / 2 + 1.5, "#3A3F4B");
  }
  // 2. pont levant : deux tours d'acier, travée levée à mi-hauteur, contrepoids
  {
    const z = PONT_LEVANT_Z;
    const l = 10;
    tablier(z, l);
    for (const x of [RIV_X0 - 2, RIV_X1 + 2]) {
      const H = 46;
      for (const [dx, dz] of [[-2, -l / 2], [2, -l / 2], [-2, l / 2], [2, l / 2]] as Array<[number, number]>) poutre(acier, [x + dx, 0.3, z + dz], [x + dx * 0.6, H, z + dz * 0.8], 0.5, "#4F5E74");
      for (let y = 4; y < H; y += 6) {
        poutre(acier, [x - 2, y, z - l / 2], [x + 2, y + 6, z - l / 2], 0.22, "#5E6B80");
        poutre(acier, [x - 2, y, z + l / 2], [x + 2, y + 6, z + l / 2], 0.22, "#5E6B80");
        poutre(acier, [x - 1.6, y, z - l / 2], [x - 1.6, y, z + l / 2], 0.2, "#5E6B80");
      }
      bx(acier, x - 2.6, x + 2.6, H, H + 3, z - l / 2 - 0.6, z + l / 2 + 0.6, "#3E4A5C");
      bx(neige, x - 2.7, x + 2.7, H + 3, H + 3.5, z - l / 2 - 0.7, z + l / 2 + 0.7, "#F2F6FA");
    }
    // travée levante (treillis horizontal), suspendue en hauteur entre les tours
    const ya = 24;
    for (const s of [-1, 1]) {
      const zz = z + s * (l / 2 - 0.4);
      poutre(acier, [RIV_X0, ya, zz], [RIV_X1, ya, zz], 0.5, "#4F5E74");
      poutre(acier, [RIV_X0, ya + 5, zz], [RIV_X1, ya + 5, zz], 0.5, "#4F5E74");
      for (let x = RIV_X0; x < RIV_X1; x += 5) poutre(acier, [x, ya, zz], [x + 5, ya + 5, zz], 0.26, "#5E6B80");
    }
    for (let x = RIV_X0; x <= RIV_X1; x += 6) poutre(acier, [x, ya, z - l / 2 + 0.4], [x, ya, z + l / 2 - 0.4], 0.24, "#5E6B80");
  }
  // 3. pont en arc (acier bleu), suspentes
  {
    const z = PONT_ARC_Z;
    const l = 12;
    tablier(z, l);
    const xa = RIV_X0 - 5, xb = RIV_X1 + 5;
    const n = 14;
    const H = 18;
    for (const s of [-1, 1]) {
      const zz = z + s * (l / 2 - 0.4);
      let prev: V3 = [xa, 0.4, zz];
      for (let i = 1; i <= n; i++) {
        const u = i / n;
        const p: V3 = [xa + (xb - xa) * u, 0.4 + H * Math.sin(Math.PI * u), zz];
        poutre(acier, prev, p, 0.7, "#3F5E82");
        if (i < n) poutre(acier, [p[0], 0.4, zz], p, 0.14, "#8FA2B8");
        prev = p;
      }
    }
    for (let i = 2; i < n - 1; i += 2) {
      const u = i / n;
      const x = xa + (xb - xa) * u;
      const y = 0.4 + H * Math.sin(Math.PI * u);
      poutre(acier, [x, y, z - l / 2 + 0.4], [x, y, z + l / 2 - 0.4], 0.3, "#3F5E82");
    }
  }

  // ---------- Arène (extérieur) : volume sombre, façade vitrée au nord, bandeaux lumineux or et bordeaux, auvent d'entrée
  {
    const A = ARENE_EXT;
    bx(ar, A.x0, A.x1, 0, A.h, A.z0, A.z1, "#262C3C");
    bx(ar, A.x0 - 1, A.x1 + 1, A.h, A.h + 1.6, A.z0 - 1, A.z1 + 1, "#3A4458");
    bx(neige, A.x0 - 1, A.x1 + 1, A.h + 1.6, A.h + 2.1, A.z0 - 1, A.z1 + 1, "#F2F6FA");
    // façade nord vitrée (cadre d'acier)
    bx(ar, A.x0 + 4, A.x1 - 4, 2, A.h - 6, A.z0 - 0.6, A.z0, "#2F4560");
    for (let x = A.x0 + 4; x <= A.x1 - 4; x += 6) bx(ar, x - 0.3, x + 0.3, 2, A.h - 6, A.z0 - 0.8, A.z0 - 0.4, "#56627A");
    for (let y = 2; y <= A.h - 6; y += 5) bx(ar, A.x0 + 4, A.x1 - 4, y - 0.25, y + 0.25, A.z0 - 0.8, A.z0 - 0.4, "#56627A");
    // bandeaux lumineux (émissifs à part) : or en haut, bordeaux en vertical, entrée
    bx(arL, A.x0 - 0.5, A.x1 + 0.5, A.h - 4.6, A.h - 3, A.z0 - 1.1, A.z0 - 0.7, "#F2C450");
    bx(arL, A.x0 - 0.5, A.x1 + 0.5, A.h - 4.6, A.h - 3, A.z1 + 0.7, A.z1 + 1.1, "#F2C450");
    bx(arL, A.x1 + 0.7, A.x1 + 1.1, A.h - 4.6, A.h - 3, A.z0, A.z1, "#F2C450");
    bx(arL, A.x0 - 1.1, A.x0 - 0.7, A.h - 4.6, A.h - 3, A.z0, A.z1, "#F2C450");
    for (const x of [A.x0 + 1.2, A.x1 - 1.2]) bx(arL, x - 0.8, x + 0.8, 1, A.h - 5.5, A.z0 - 1.1, A.z0 - 0.7, "#C0304A");
    for (let x = A.x0 + 7; x < A.x1 - 6; x += 6) bx(arL, x, x + 5.4, 2.5, A.h - 6.5, A.z0 - 0.55, A.z0 - 0.5, "#B04A3A", 0.6);
    // auvent et portes
    bx(ar, PORTE_X - 14, PORTE_X + 14, 6.5, 7.3, A.z0 - 7, A.z0, "#1C2232");
    bx(arL, PORTE_X - 14, PORTE_X + 14, 6.3, 6.5, A.z0 - 7, A.z0 - 6.6, "#F2C450");
    for (let x = PORTE_X - 12; x <= PORTE_X + 8; x += 5) bx(arL, x, x + 3.6, 0.2, 5.6, A.z0 - 0.95, A.z0 - 0.85, "#FFE7B0");
    // projecteurs au sol devant la façade
    for (let x = A.x0 + 6; x < A.x1; x += 12) bx(ar, x - 0.4, x + 0.4, 0, 0.6, A.z0 - 3, A.z0 - 2.2, "#14161C");
  }

  // ---------- Lampadaires (avenue, place, route du sud) : mâts + têtes émissives
  const lampadaire = (x: number, z: number) => {
    bx(acier, x - 0.15, x + 0.15, 0, 7.5, z - 0.15, z + 0.15, "#2E3440");
    bx(acier, x - 0.15, x + 1.6, 7.3, 7.6, z - 0.15, z + 0.15, "#2E3440");
    bx(lampes, x + 0.9, x + 1.8, 7.0, 7.3, z - 0.35, z + 0.35, "#FFE4A8");
  };
  for (let x = -50; x <= 220; x += 16) {
    lampadaire(x, RUE_Z - 11.2);
    lampadaire(x + 8, RUE_Z + 11.2);
  }
  for (let z = VZ + 50; z <= VZ + 900; z += 22) {
    lampadaire(ROUTE_SUD_X - 8, z);
    lampadaire(ROUTE_SUD_X + 7, z + 11);
  }

  // ---------- Foules (été) : place de l'arène (accueil de 2014) et avenue du défilé (2016)
  const PA = new Batisseur(false), PB = new Batisseur(false), RA = new Batisseur(false), RB = new Batisseur(false);
  const FANS = ["#6E1F2E", "#6E1F2E", "#7E2436", "#E2B33C", "#E2B33C", "#F2F2F2", "#1F2A44", "#8A2A3C", "#C9A033", "#F2E6C8"];
  let n = 0;
  for (let x = 58; x <= 122; x += 1.45) {
    for (let lz = 44; lz <= 80; lz += 1.5) {
      n++;
      if (Math.abs(x - PORTE_X) < 4.2) continue; // allée centrale
      if (alea(n * 0.71) < 0.12) continue;
      const jx = (alea(n * 2.2) - 0.5) * 0.5;
      const jz = (alea(n * 3.3) - 0.5) * 0.5;
      personne(PA, x + jx, 0, VZ + lz + jz, n, alea(n * 5.1) < 0.25, 0.9, FANS);
      personne(PB, x + jx, 0, VZ + lz + jz, n, alea(n * 5.1) < 0.8, 0.9 + alea(n) * 0.2, FANS);
    }
  }
  n = 0;
  for (let x = -10; x <= 190; x += 1.4) {
    for (const [z0, z1] of [[RUE_Z - 17, RUE_Z - 10.2], [RUE_Z + 10.2, RUE_Z + 17]] as Array<[number, number]>) {
      for (let z = z0; z <= z1; z += 1.45) {
        n++;
        if (alea(n * 0.53) < 0.1) continue;
        const jx = (alea(n * 2.9) - 0.5) * 0.45;
        personne(RA, x + jx, 0, z, n + 9000, alea(n * 4.7) < 0.35, 0.9, FANS);
        personne(RB, x + jx, 0, z, n + 9000, alea(n * 4.7) < 0.85, 0.9 + alea(n * 1.3) * 0.25, FANS);
      }
    }
  }

  return {
    sol: sol.construire(),
    eau: eau.construire(),
    glace: glace.construire(),
    neige: neige.construire(),
    parcs: parcs.construire(),
    bati: bati.construire(),
    fenetres: fen.construire(),
    acier: acier.construire(),
    rouille: rouille.construire(),
    arene: ar.construire(),
    areneL: arL.construire(),
    lampes: lampes.construire(),
    placeA: PA.construire(),
    placeB: PB.construire(),
    rueA: RA.construire(),
    rueB: RB.construire(),
  };
}

// ------------------------------------------------------------------ Bus à impériale ouvert (générique : bordeaux, liseré or, AUCUN texte)
export function construireBus(): THREE.BufferGeometry {
  const b = new Batisseur(false);
  // repère : centre au sol, longueur le long de x (avant vers +x), pont supérieur à y = 4,4
  b.boite([0, 2.3, 0], [13, 3.6, 3.4], "#6E1F2E");
  b.boite([0, 0.55, 0], [12.6, 0.5, 3.3], "#1A1C22");
  b.boite([0, 1.05, 0], [13.05, 0.3, 3.45], "#C9A033");
  b.boite([0, 4.2, 0], [13, 0.3, 3.4], "#4A1520");
  // vitres du niveau bas
  for (let x = -5.5; x < 5; x += 1.9) {
    b.boite([x, 2.7, 1.72], [1.5, 1.2, 0.05], "#2A3A4E");
    b.boite([x, 2.7, -1.72], [1.5, 1.2, 0.05], "#2A3A4E");
  }
  b.boite([6.52, 2.7, 0], [0.05, 1.6, 2.8], "#2A3A4E");
  // garde-corps du pont ouvert
  b.boite([0, 5.0, 1.62], [13, 0.14, 0.14], "#C9A033");
  b.boite([0, 5.0, -1.62], [13, 0.14, 0.14], "#C9A033");
  b.boite([-6.42, 5.0, 0], [0.14, 0.14, 3.3], "#C9A033");
  b.boite([6.42, 5.0, 0], [0.14, 0.14, 3.3], "#C9A033");
  for (let x = -6; x <= 6; x += 2) {
    b.boite([x, 4.7, 1.62], [0.1, 0.7, 0.1], "#C9A033");
    b.boite([x, 4.7, -1.62], [0.1, 0.7, 0.1], "#C9A033");
  }
  for (const x of [-4.2, 4.2]) for (const z of [-1.7, 1.7]) b.boite([x, 0.6, z], [1.2, 1.2, 0.42], "#141418");
  b.boite([6.6, 1.6, 1.1], [0.1, 0.4, 0.5], "#FFF2C8");
  b.boite([6.6, 1.6, -1.1], [0.1, 0.4, 0.5], "#FFF2C8");
  return b.construire();
}
export const BUS_PONT_Y = 4.35;

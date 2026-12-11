/**
 * Lieu « losangeles » — géométrie fixe, fusionnée par zones teintées, construite à la première vue (mémo de module).
 * Ville au couchant (palmiers, collines, boulevard, tours, arène violet/or), intérieur de l'arène (gradins, foule de 2023, anneau LED,
 * écran cubique aux faces vides), sol quadrillé du vide du record. Aucune inscription, aucun logo, aucun panneau célèbre.
 */
import * as THREE from "three";
import { Batisseur } from "../../../../geo";
import { alea } from "./outils";
import { H_PANIER } from "./histoire";

type G3 = THREE.BufferGeometry;
const bx = (b: Batisseur, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: string) =>
  b.boite([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)], c);
const fl = (b: Batisseur, x0: number, x1: number, z0: number, z1: number, y: number, c: string) => b.quad([x0, y, z0], [x0, y, z1], [x1, y, z1], [x1, y, z0], c);
function arc(b: Batisseur, cx: number, cz: number, r: number, a0: number, a1: number, w: number, y: number, c: string, n = 24) {
  for (let i = 0; i < n; i++) {
    const u = a0 + ((a1 - a0) * (i + 0.5)) / n;
    const L = 2 * r * Math.sin((a1 - a0) / n / 2) * 1.08;
    b.boite([cx + r * Math.cos(u), y, cz + r * Math.sin(u)], [w, 0.02, L], c, [0, -u, 0]);
  }
}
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
    const xe = hx - s * 11 * Math.cos(1.15);
    fl(b, Math.min(xb, xe), Math.max(xb, xe), -11 * Math.sin(1.15) - w / 2, -11 * Math.sin(1.15) + w / 2, y + 0.005, c);
    fl(b, Math.min(xb, xe), Math.max(xb, xe), 11 * Math.sin(1.15) - w / 2, 11 * Math.sin(1.15) + w / 2, y + 0.005, c);
  }
}
function supportPanier(b: Batisseur, s: number, xh: number, h: number, pied: string, panneau: string, cadre: string) {
  const xp = s * (xh + 3.6);
  bx(b, xp - 1.1, xp + 1.1, 0, 1.3, -1.6, 1.6, pied);
  bx(b, xp - 0.25, xp + 0.25, 1.3, h + 2.0, -0.25, 0.25, pied);
  bx(b, Math.min(xp, s * (xh + 1.0)), Math.max(xp, s * (xh + 1.0)), h + 1.6, h + 2.0, -0.2, 0.2, pied);
  const xb = s * (xh + 0.95);
  bx(b, xb - 0.08, xb + 0.08, h - 0.4, h + 2.2, -2.6, 2.6, panneau);
  bx(b, xb - 0.1, xb + 0.1, h - 0.45, h - 0.35, -2.6, 2.6, cadre);
  bx(b, xb - 0.1, xb + 0.1, h + 2.15, h + 2.25, -2.6, 2.6, cadre);
  bx(b, xb - 0.1, xb + 0.1, h + 0.05, h + 1.17, -0.94, -0.87, cadre);
  bx(b, xb - 0.1, xb + 0.1, h + 0.05, h + 1.17, 0.87, 0.94, cadre);
  bx(b, xb - 0.1, xb + 0.1, h + 1.1, h + 1.17, -0.9, 0.9, cadre);
  bx(b, Math.min(xb, s * (xh + 0.55)), Math.max(xb, s * (xh + 0.55)), h - 0.06, h + 0.06, -0.1, 0.1, "#E2561B");
}

// =============================================================================== V : la ville au couchant
export type ZonesVille = { sol: G3; bat: G3; collines: G3; palmes: G3; troncs: G3; fen: G3; arene: G3; led: G3 };
/** arène vue de l'extérieur : centre et rayon */
export const ARENE_EXT = { x: 0, z: -150, r: 42, h: 20 };
function palmier(t: Batisseur, p: Batisseur, x: number, z: number, h: number, k: number) {
  const lean = (alea(k) - 0.5) * 0.6;
  for (let i = 0; i < 6; i++) t.boite([x + lean * (i / 6) * 1.2, (h / 6) * (i + 0.5), z], [0.55 - i * 0.04, h / 6 + 0.05, 0.55 - i * 0.04], i % 2 ? "#6B5038" : "#7A5C40");
  const cx = x + lean * 1.2;
  p.boite([cx, h + 0.2, z], [1.0, 0.8, 1.0], "#3A5A2A");
  for (let j = 0; j < 8; j++) {
    const a = (j / 8) * Math.PI * 2 + k;
    const L = 3.6 + alea(k + j) * 0.8;
    p.boite([cx + Math.cos(a) * L * 0.42, h - 0.25, z + Math.sin(a) * L * 0.42], [L, 0.14, 0.85], j % 2 ? "#2F5226" : "#3A6230", [0, -a, -0.42]);
  }
}
function construireVille(): ZonesVille {
  const s = new Batisseur(false);
  const b = new Batisseur(false);
  const c = new Batisseur(false);
  const pa = new Batisseur(false);
  const tr = new Batisseur(false);
  const f = new Batisseur(false);
  const a = new Batisseur(false);
  const d = new Batisseur(false);
  // sol : terrains secs, boulevard (axe z) qui mène à l'arène, rues transversales, trottoirs
  for (let i = -8; i < 8; i++) for (let j = -12; j < 4; j++) fl(s, i * 40, i * 40 + 40, j * 40, j * 40 + 40, 0, ["#7A6A58", "#86745E", "#6E6050", "#7E7062"][(i * 3 + j * 5 + 64) % 4]);
  fl(s, -9, 9, -480, 160, 0.03, "#3A3640");
  fl(s, -12, -9, -480, 160, 0.05, "#B0A69A");
  fl(s, 9, 12, -480, 160, 0.05, "#B0A69A");
  for (let z = -470; z < 160; z += 9) fl(s, -0.15, 0.15, z, z + 4, 0.04, "#E8D7A0");
  for (let z = -100; z < 160; z += 60) fl(s, -320, 320, z - 6, z + 6, 0.025, "#3A3640");
  // parvis de l'arène
  s.disque([ARENE_EXT.x, 0.04, ARENE_EXT.z], ARENE_EXT.r + 16, "#A89C90", 40);
  // îlots de bâtiments bas (pastels), quelques tours du centre au loin
  const COLS = ["#E6C9A8", "#D9B6A0", "#C9C2B2", "#E0D2B8", "#BFA69A", "#D6C0C8"];
  for (let zi = -11; zi < 4; zi++)
    for (const side of [-1, 1])
      for (let xi = 0; xi < 6; xi++) {
        const x = side * (20 + xi * 16 + alea(zi * 13 + xi) * 4);
        const z = zi * 30 + 8 + alea(zi * 7 + xi + side) * 6;
        if (Math.hypot(x - ARENE_EXT.x, z - ARENE_EXT.z) < ARENE_EXT.r + 22) continue;
        const h = 4 + alea(zi * 5 + xi * 3 + side) * 9;
        const w = 9 + alea(xi + zi) * 4;
        const col = COLS[Math.floor(alea(zi * 11 + xi * 2 + side) * COLS.length)];
        bx(b, x - w / 2, x + w / 2, 0, h, z - 6, z + 6, col);
        bx(b, x - w / 2 - 0.2, x + w / 2 + 0.2, h, h + 0.4, z - 6.2, z + 6.2, "#8A7A70");
        for (let k = 0; k < 3; k++) if (alea(zi * 17 + xi * 5 + k) < 0.6) bx(f, x - w / 2 + 1.5 + k * 3, x - w / 2 + 2.8 + k * 3, h * 0.45, h * 0.45 + 1.2, z + 6.02, z + 6.2, "#FFD08A");
      }
  for (let i = 0; i < 14; i++) {
    const x = -140 + i * 22 + alea(i) * 8;
    const h = 40 + alea(i + 3) * 70;
    const w = 12 + alea(i + 7) * 8;
    const z = -330 - alea(i + 11) * 40;
    bx(b, x - w / 2, x + w / 2, 0, h, z - w / 2, z + w / 2, i % 2 ? "#9A8AA8" : "#B4A2B8");
    for (let y = 6; y < h - 4; y += 7) if (alea(i * 31 + y) < 0.55) bx(f, x - w / 2 + 1, x + w / 2 - 1, y, y + 1.4, z + w / 2 + 0.02, z + w / 2 + 0.2, "#FFD9A0");
  }
  // collines (derrière, côté nord) : grands cônes doux, sans aucune inscription
  for (let i = 0; i < 22; i++) c.cone([-420 + i * 40 + alea(i) * 20, 0, -430 - alea(i + 5) * 60], 60 + alea(i + 9) * 40, 50 + alea(i + 2) * 55, i % 2 ? "#5A4A6A" : "#6A5470", 7, alea(i) * 3);
  for (let i = 0; i < 16; i++) c.cone([-360 + i * 48, 0, -300 - alea(i + 30) * 30], 40 + alea(i + 8) * 20, 22 + alea(i + 4) * 20, "#6E5A60", 6, alea(i + 1));
  // palmiers le long du boulevard et du parvis
  let k = 0;
  for (let z = -100; z < 150; z += 12) {
    palmier(tr, pa, -10.5, z, 13 + alea(k) * 4, k++);
    palmier(tr, pa, 10.5, z + 6, 13 + alea(k) * 4, k++);
  }
  for (let i = 0; i < 14; i++) {
    const ang = Math.PI * 0.15 + (i / 13) * Math.PI * 0.7;
    palmier(tr, pa, ARENE_EXT.x + Math.cos(ang) * (ARENE_EXT.r + 12), ARENE_EXT.z + Math.sin(ang) * (ARENE_EXT.r + 12), 14 + alea(i + 50) * 3, 100 + i);
  }
  for (let i = 0; i < 40; i++) palmier(tr, pa, (alea(i + 200) - 0.5) * 360, -60 - alea(i + 300) * 220, 12 + alea(i) * 5, 200 + i);
  // l'arène : tambour à facettes violet, bandeau vitré, couronne dorée (aucune inscription)
  const N = 32;
  for (let i = 0; i < N; i++) {
    const a0 = (i / N) * Math.PI * 2;
    const a1 = ((i + 1) / N) * Math.PI * 2;
    const am = (a0 + a1) / 2;
    const L = 2 * ARENE_EXT.r * Math.sin(Math.PI / N) + 0.3;
    const cx = ARENE_EXT.x + Math.cos(am) * ARENE_EXT.r;
    const cz = ARENE_EXT.z + Math.sin(am) * ARENE_EXT.r;
    a.boite([cx, 5, cz], [1.0, 10, L], "#3A2468", [0, -am, 0]);
    d.boite([cx * 1.0 + Math.cos(am) * 0.1, 11.2, cz + Math.sin(am) * 0.1], [0.6, 2.4, L], "#F2C14E", [0, -am, 0]);
    a.boite([cx, 16, cz], [1.0, 7.6, L], i % 2 ? "#4A2E7E" : "#43296F", [0, -am, 0]);
    d.boite([cx + Math.cos(am) * 0.2, 19.9, cz + Math.sin(am) * 0.2], [0.6, 0.5, L], "#FFD978", [0, -am, 0]);
  }
  a.cylindre([ARENE_EXT.x, 0, ARENE_EXT.z], ARENE_EXT.r - 0.4, ARENE_EXT.h, "#2E1C52", 32);
  a.cylindre([ARENE_EXT.x, ARENE_EXT.h, ARENE_EXT.z], ARENE_EXT.r - 2, 2.4, "#3A2468", 32, ARENE_EXT.r - 8);
  return { sol: s.construire(), bat: b.construire(), collines: c.construire(), palmes: pa.construire(), troncs: tr.construire(), fen: f.construire(), arene: a.construire(), led: d.construire() };
}

// =============================================================================== AR : l'intérieur de l'arène
export const CU = { X: 25, Z: 14.5, N: 16, PAS: 1.5, HAUT: 0.95 };
export type ZonesArene = { sol: G3; gradins: G3; foule: G3; foule2: G3; mur: G3; led: G3; struct: G3; ecran: G3 };
function personne(b: Batisseur, x: number, y: number, z: number, k: number, chemises: string[], bras = false) {
  const PEAUX = ["#8A5A3C", "#E6B98F", "#C98F66", "#6B4430", "#F0C9A8", "#A87048"];
  const c = chemises[Math.floor(alea(k * 1.7) * chemises.length)];
  const p = PEAUX[Math.floor(alea(k * 2.3 + 5) * PEAUX.length)];
  b.boite([x, y + 0.55, z], [0.8, 1.05, 0.62], c);
  b.boite([x, y + 1.4, z], [0.58, 0.58, 0.58], p);
  b.boite([x, y + 1.72, z], [0.62, 0.16, 0.62], alea(k * 3.1) < 0.8 ? "#14100E" : "#6B6B70");
  if (bras) {
    b.boite([x - 0.5, y + 1.6, z], [0.2, 1.2, 0.2], p);
    b.boite([x + 0.5, y + 1.6, z], [0.2, 1.2, 0.2], p);
  }
}
function construireArene(): ZonesArene {
  const s = new Batisseur(false);
  const g = new Batisseur(false);
  const f1 = new Batisseur(false);
  const f2 = new Batisseur(false);
  const m = new Batisseur(true);
  const d = new Batisseur(false);
  const t = new Batisseur(false);
  const e = new Batisseur(false);
  bx(s, -40, 40, -0.3, 0, -30, 30, "#2A1840");
  for (let k = 0; k < 28; k++) {
    const z0 = -12.5 + (k * 25) / 28;
    fl(s, -23, 23, z0, z0 + 25 / 28, 0.01, ["#E0B36A", "#E8BE78", "#D8A860"][k % 3]);
  }
  lignesTerrain(s, 23, 12.5, "#FFFFFF", "#55307E");
  s.disque([0, 0.035, 0], 3.4, "#55307E", 40);
  s.disque([0, 0.04, 0], 1.6, "#F2C14E", 30);
  fl(s, -25, 25, -14.5, -12.8, 0.015, "#3E2266");
  fl(s, -25, 25, 12.8, 14.5, 0.015, "#3E2266");
  // cuvette
  for (let i = 0; i < CU.N; i++) {
    const a = CU.X + i * CU.PAS;
    const c = CU.Z + i * CU.PAS;
    const y = (i + 1) * CU.HAUT;
    const col = i % 2 ? "#3A2260" : "#2E1A50";
    bx(g, -a - CU.PAS, a + CU.PAS, 0, y, -c - CU.PAS, -c, col);
    bx(g, -a - CU.PAS, a + CU.PAS, 0, y, c, c + CU.PAS, col);
    bx(g, -a - CU.PAS, -a, 0, y, -c, c, col);
    bx(g, a, a + CU.PAS, 0, y, -c, c, col);
  }
  const CH = ["#E2B33C", "#F2C14E", "#55307E", "#6A3F9A", "#FFFFFF", "#EDEDED", "#1A1A1E", "#2A2A30", "#E2B33C", "#55307E"];
  for (const [b, bras] of [[f1, 0.06], [f2, 0.6]] as Array<[Batisseur, number]>) {
    let idx = 4000;
    for (let i = 0; i < CU.N; i++) {
      const hx = CU.X + i * CU.PAS + CU.PAS * 0.55;
      const hz = CU.Z + i * CU.PAS + CU.PAS * 0.55;
      const y = (i + 1) * CU.HAUT;
      const poser = (x: number, z: number) => {
        idx++;
        if (alea(idx * 0.77) > 0.92) return;
        personne(b, x, y, z, idx, CH, alea(idx * 5.3) < bras);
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
  const X2 = CU.X + CU.N * CU.PAS + 1.5;
  const Z2 = CU.Z + CU.N * CU.PAS + 1.5;
  const Y2 = CU.N * CU.HAUT;
  bx(m, -X2, X2, Y2, Y2 + 14, -Z2 - 0.6, -Z2, "#1A1030");
  bx(m, -X2, X2, Y2, Y2 + 14, Z2, Z2 + 0.6, "#1A1030");
  bx(m, -X2 - 0.6, -X2, Y2, Y2 + 14, -Z2, Z2, "#1A1030");
  bx(m, X2, X2 + 0.6, Y2, Y2 + 14, -Z2, Z2, "#1A1030");
  for (const y of [Y2 + 0.6, Y2 + 6]) {
    bx(d, -X2, X2, y, y + 0.9, -Z2 + 0.05, -Z2 + 0.25, "#F2C14E");
    bx(d, -X2, X2, y, y + 0.9, Z2 - 0.25, Z2 - 0.05, "#F2C14E");
    bx(d, -X2 + 0.05, -X2 + 0.25, y, y + 0.9, -Z2, Z2, "#8A5AD0");
    bx(d, X2 - 0.25, X2 - 0.05, y, y + 0.9, -Z2, Z2, "#8A5AD0");
  }
  for (let x = -24; x < 24; x += 6) {
    bx(d, x + 0.1, x + 5.9, 0, 1.1, -CU.Z - 0.4, -CU.Z - 0.1, x % 12 === 0 ? "#55307E" : "#F2C14E");
    bx(d, x + 0.1, x + 5.9, 0, 1.1, CU.Z + 0.1, CU.Z + 0.4, x % 12 === 0 ? "#F2C14E" : "#55307E");
  }
  bx(t, -X2 - 1, X2 + 1, Y2 + 14, Y2 + 15, -Z2 - 1, Z2 + 1, "#0A0614");
  for (let x = -40; x <= 40; x += 10) bx(t, x - 0.3, x + 0.3, Y2 + 12, Y2 + 14, -Z2, Z2, "#1C1430");
  bx(t, -22, 22, Y2 + 9, Y2 + 9.4, -11.5, -11, "#241A38");
  bx(t, -22, 22, Y2 + 9, Y2 + 9.4, 11, 11.5, "#241A38");
  bx(t, -5.5, 5.5, 18.5, 25.5, -4.4, 4.4, "#0A0812");
  bx(e, -5, 5, 19, 25, -4.46, -4.38, "#6A3FB0");
  bx(e, -5, 5, 19, 25, 4.38, 4.46, "#6A3FB0");
  bx(e, -5.56, -5.48, 19, 25, -4, 4, "#E2B33C");
  bx(e, 5.48, 5.56, 19, 25, -4, 4, "#E2B33C");
  bx(t, -0.2, 0.2, 25.5, Y2 + 14, -0.2, 0.2, "#1C1430");
  supportPanier(t, 1, 20.6, H_PANIER, "#2A1A44", "#CFE0F4", "#FFFFFF");
  supportPanier(t, -1, 20.6, H_PANIER, "#2A1A44", "#CFE0F4", "#FFFFFF");
  return { sol: s.construire(), gradins: g.construire(), foule: f1.construire(), foule2: f2.construire(), mur: m.construire(), led: d.construire(), struct: t.construire(), ecran: e.construire() };
}

// =============================================================================== R : sol quadrillé du vide du record
export type ZonesRecord = { sol: G3 };
function construireRecord(): ZonesRecord {
  const s = new Batisseur(false);
  fl(s, -300, 300, -200, 200, 0, "#070B1E");
  for (let x = -300; x <= 300; x += 6) fl(s, x - 0.06, x + 0.06, -200, 200, 0.02, "#1E2E66");
  for (let z = -200; z <= 200; z += 6) fl(s, -300, 300, z - 0.06, z + 0.06, 0.02, "#1E2E66");
  return { sol: s.construire() };
}

const cache: Record<string, unknown> = {};
const une = <T>(cle: string, f: () => T): T => (cache[cle] ??= f()) as T;
export const ville = () => une("V", construireVille);
export const arene = () => une("AR", construireArene);
export const record = () => une("R", construireRecord);

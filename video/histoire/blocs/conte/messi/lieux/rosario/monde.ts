/**
 * Lieu « rosario » — géométrie fixe des quatre décors, fusionnée par zones teintées (une zone = un seul mesh), construite une seule fois
 * (mémo de module). Quartier de Rosario façon jeu de blocs : maisons basses colorées à toit plat (parapets, grilles, réservoirs d'eau),
 * rue, trottoirs, arbres, poteaux électriques, terrain vague en terre, petit club grillagé, berge du fleuve ; terrain de club générique
 * rouge et noir ; cabinet médical ; cuisine familiale. Aucune inscription, aucun logo, aucun écusson.
 */
import * as THREE from "three";
import { Batisseur } from "../../../../geo";
import { alea } from "./pure";
import { CLUB, NWT, PORTAIL_Z, POT, RAMBARDE_X } from "./histoire";

type G3 = THREE.BufferGeometry;
export const bx = (b: Batisseur, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: string) =>
  b.boite([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)], c);
const fl = (b: Batisseur, x0: number, x1: number, z0: number, z1: number, y: number, c: string) => b.quad([x0, y, z0], [x0, y, z1], [x1, y, z1], [x1, y, z0], c);
function arcSol(b: Batisseur, cx: number, cz: number, r: number, a0: number, a1: number, w: number, y: number, c: string, n = 28) {
  for (let i = 0; i < n; i++) {
    const u = a0 + ((a1 - a0) * (i + 0.5)) / n;
    const L = 2 * r * Math.sin((a1 - a0) / n / 2) * 1.08;
    b.boite([cx + r * Math.cos(u), y, cz + r * Math.sin(u)], [w, 0.02, L], c, [0, -u, 0]);
  }
}
/** Pelouse rayée + lignes d'un terrain centré en (cx, cz). */
function pelouse(b: Batisseur, cx: number, cz: number, X: number, Z: number, verts: [string, string], ligne: string, n = 12, surfaces = true) {
  for (let i = 0; i < n; i++) fl(b, cx - X + (2 * X * i) / n, cx - X + (2 * X * (i + 1)) / n, cz - Z, cz + Z, 0.02, verts[i % 2]);
  const w = 0.22;
  const y = 0.04;
  fl(b, cx - X, cx + X, cz - Z - w / 2, cz - Z + w / 2, y, ligne);
  fl(b, cx - X, cx + X, cz + Z - w / 2, cz + Z + w / 2, y, ligne);
  fl(b, cx - X - w / 2, cx - X + w / 2, cz - Z, cz + Z, y, ligne);
  fl(b, cx + X - w / 2, cx + X + w / 2, cz - Z, cz + Z, y, ligne);
  fl(b, cx - w / 2, cx + w / 2, cz - Z, cz + Z, y, ligne);
  arcSol(b, cx, cz, Math.min(6, Z * 0.32), 0, Math.PI * 2, w, y, ligne, 36);
  if (!surfaces) return;
  for (const s of [-1, 1]) {
    const xb = cx + s * X;
    const xs = cx + s * (X - X * 0.3);
    const hz = Z * 0.5;
    fl(b, Math.min(xb, xs), Math.max(xb, xs), cz - hz - w / 2, cz - hz + w / 2, y, ligne);
    fl(b, Math.min(xb, xs), Math.max(xb, xs), cz + hz - w / 2, cz + hz + w / 2, y, ligne);
    fl(b, xs - w / 2, xs + w / 2, cz - hz, cz + hz, y, ligne);
  }
}
/** Cage (poteaux, barre, filet en quadrillage) ouverte vers le centre, côté s, ligne de but en x = xa. */
function cage(po: Batisseur, fi: Batisseur, s: number, xa: number, cz: number, l: number, h: number, p: number, blanc: string, fil: string) {
  const e = 0.2;
  const xf = xa + s * p;
  bx(po, xa - e / 2, xa + e / 2, 0, h, cz - l - e / 2, cz - l + e / 2, blanc);
  bx(po, xa - e / 2, xa + e / 2, 0, h, cz + l - e / 2, cz + l + e / 2, blanc);
  bx(po, xa - e / 2, xa + e / 2, h - e / 2, h + e / 2, cz - l, cz + l, blanc);
  const fw = 0.03;
  for (let z = -l; z <= l + 0.01; z += 0.6) {
    fi.boite([(xa + xf) / 2, h - 0.02, cz + z], [Math.abs(xf - xa), fw, fw], fil);
    fi.boite([xf, h / 2, cz + z], [fw, h, fw], fil);
  }
  for (let y = 0.3; y < h; y += 0.6) {
    fi.boite([xf, y, cz], [fw, fw, 2 * l], fil);
    for (const sz of [-1, 1]) fi.boite([(xa + xf) / 2, y, cz + sz * l], [Math.abs(xf - xa), fw, fw], fil);
  }
  for (let x = 0; x <= p + 0.01; x += 0.6) {
    fi.boite([xa + s * x, h - 0.02, cz], [fw, fw, 2 * l], fil);
    for (const sz of [-1, 1]) fi.boite([xa + s * x, h / 2, cz + sz * l], [fw, h, fw], fil);
  }
}
/** Grillage (poteaux + mailles en fils) le long d'un segment horizontal. */
function grillage(g: Batisseur, a: [number, number], b: [number, number], h: number, poteau: string, fil: string, trou?: [number, number]) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ux = (b[0] - a[0]) / L;
  const uz = (b[1] - a[1]) / L;
  const ang = Math.atan2(uz, ux);
  for (let d = 0; d <= L + 0.01; d += 3) g.boite([a[0] + ux * d, h / 2, a[1] + uz * d], [0.16, h, 0.16], poteau);
  const seg = (d0: number, d1: number) => {
    const m = (d0 + d1) / 2;
    for (let y = 0.6; y < h; y += 0.6) g.boite([a[0] + ux * m, y, a[1] + uz * m], [d1 - d0, 0.035, 0.035], fil, [0, -ang, 0]);
    for (let d = d0; d <= d1; d += 0.6) g.boite([a[0] + ux * d, h / 2, a[1] + uz * d], [0.035, h, 0.035], fil);
  };
  if (trou) {
    seg(0, trou[0]);
    seg(trou[1], L);
  } else seg(0, L);
}
const FACADES = ["#E8B04A", "#D96E4A", "#7FB8A8", "#F0D9A8", "#C76B7E", "#9DB36A", "#E89A5A", "#B9C9D8", "#E7C27A", "#C9907A", "#8FB0C8", "#F2E2C4"];
/** Maison basse de Rosario (toit plat, parapet, corniche, porte, fenêtres à grilles, réservoir d'eau) ; `face` = +1 façade vers +z. */
function maison(m: Batisseur, d: Batisseur, x0: number, x1: number, zf: number, prof: number, h: number, col: string, face: 1 | -1, k: number) {
  const zb = zf - face * prof;
  const z0 = Math.min(zf, zb);
  const z1 = Math.max(zf, zb);
  bx(m, x0, x1, 0, h, z0, z1, col);
  bx(m, x0 - 0.15, x1 + 0.15, h, h + 0.7, z0, z1, col);
  bx(d, x0 - 0.2, x1 + 0.2, h - 0.25, h, zf - 0.2 * face - 0.1, zf - 0.2 * face + 0.1 + 0.3 * face, "#F4EAD6");
  bx(d, x0 - 0.05, x1 + 0.05, 0, 0.55, zf - 0.08, zf + 0.08, "#8A7A66");
  const w = x1 - x0;
  const nb = Math.max(1, Math.round(w / 4.2));
  const porte = Math.floor(alea(k * 3.3) * nb);
  for (let i = 0; i < nb; i++) {
    const cx = x0 + (w * (i + 0.5)) / nb;
    if (i === porte) {
      bx(d, cx - 0.85, cx + 0.85, 0, 3.4, zf - 0.06, zf + 0.06, ["#5A3A24", "#3A4A5A", "#6A3A2A", "#2E4A3A"][k % 4]);
      bx(d, cx - 1.0, cx + 1.0, 3.4, 3.6, zf - 0.08, zf + 0.08, "#F4EAD6");
    } else {
      bx(d, cx - 1.05, cx + 1.05, 1.3, 3.5, zf - 0.06, zf + 0.06, "#2A3442");
      for (let j = -2; j <= 2; j++) bx(d, cx + j * 0.42 - 0.04, cx + j * 0.42 + 0.04, 1.3, 3.5, zf - 0.12, zf + 0.12, "#1A1A1E");
      bx(d, cx - 1.2, cx + 1.2, 1.15, 1.3, zf - 0.14, zf + 0.14, "#F4EAD6");
      if (h > 7.5) {
        bx(d, cx - 0.9, cx + 0.9, 5.2, 7.0, zf - 0.06, zf + 0.06, "#2A3442");
        bx(d, cx - 1.3, cx + 1.3, 4.9, 5.1, zf, zf + face * 1.0, "#E9E2D2");
        for (let j = -3; j <= 3; j++) bx(d, cx + j * 0.42 - 0.03, cx + j * 0.42 + 0.03, 5.1, 6.0, zf + face * 0.9 - 0.03, zf + face * 0.9 + 0.03, "#1A1A1E");
      }
    }
  }
  // réservoir d'eau sur le toit et antenne
  if (alea(k * 7.7) < 0.7) {
    const tx = x0 + 1.6 + alea(k * 5.1) * (w - 3.2);
    m.cylindre([tx, h + 0.7, zb + face * 2.2], 0.9, 1.5, alea(k) < 0.5 ? "#D8D4C8" : "#3A3A3E", 8);
  }
  if (alea(k * 9.1) < 0.45) bx(d, x0 + 1, x0 + 1.08, h + 0.7, h + 3.6, zb + face * 1.2, zb + face * 1.28, "#4A4A50");
}
/** Arbre en blocs (tronc + houppier en boules). */
function arbre(v: Batisseur, x: number, z: number, h: number, col: string, k: number) {
  v.cylindre([x, 0, z], 0.32, h * 0.55, "#5A4030", 6);
  v.boule([x, h * 0.66, z], [2.6 + alea(k) * 0.8, 1.9, 2.6], col, 0);
  v.boule([x + 0.9, h * 0.8, z - 0.5], [1.8, 1.5, 1.8], col, 0);
  v.boule([x - 0.8, h * 0.76, z + 0.6], [1.7, 1.4, 1.7], col, 0);
}

// =============================================================================== B : le quartier
export type ZonesQuartier = { sol: G3; maisons: G3; details: G3; veg: G3; bois: G3; fils: G3; club: G3; filet: G3; eau: G3; loin: G3 };
function construireQuartier(): ZonesQuartier {
  const s = new Batisseur(false);
  const m = new Batisseur(false);
  const d = new Batisseur(false);
  const v = new Batisseur(false);
  const w = new Batisseur(false);
  const f = new Batisseur(false);
  const c = new Batisseur(false);
  const fi = new Batisseur(false);
  const e = new Batisseur(false);
  const l = new Batisseur(false);
  // sol de base (terre et herbe sèche), rue, trottoirs, bordures
  for (let i = -8; i < 12; i++) for (let j = -8; j < 8; j++) fl(s, i * 25, i * 25 + 25, j * 25, j * 25 + 25, -0.02, ["#A8925E", "#9E8A58", "#A48F60"][(i * 7 + j * 3 + 90) % 3]);
  fl(s, -64, RAMBARDE_X - 8, -7, 7, 0.01, "#857B6C");
  for (let i = 0; i < 26; i++) fl(s, -60 + i * 8 + alea(i) * 3, -60 + i * 8 + alea(i) * 3 + 2 + alea(i + 3) * 2, -6 + alea(i + 5) * 8, -6 + alea(i + 5) * 8 + 2.5, 0.02, "#7A7062");
  for (const sz of [-1, 1]) {
    fl(s, -64, RAMBARDE_X - 8, sz > 0 ? 7 : -10.2, sz > 0 ? 10.2 : -7, 0.2, "#CDBA98");
    bx(s, -64, RAMBARDE_X - 8, 0, 0.21, sz * 7 - 0.15, sz * 7 + 0.15, "#A89A80");
    for (let x = -64; x < RAMBARDE_X - 8; x += 2.2) fl(s, x, x + 0.06, sz > 0 ? 7 : -10.2, sz > 0 ? 10.2 : -7, 0.205, "#B9A684");
  }
  // maisons : nord (façade vers +z) et sud (façade vers -z), terrain vague laissé libre au sud
  let k = 0;
  const rangee = (xa: number, xb: number, zf: number, face: 1 | -1) => {
    let x = xa;
    while (x < xb - 4) {
      const wd = Math.min(xb - x, 7.5 + alea(k * 1.9) * 6);
      const h = alea(k * 2.7) < 0.3 ? 8.6 + alea(k) * 1.2 : 4.6 + alea(k * 3.9) * 1.6;
      maison(m, d, x + 0.1, x + wd - 0.1, zf, 11 + alea(k * 4.4) * 3, h, FACADES[(k * 5 + 3) % FACADES.length], face, k);
      x += wd;
      k++;
    }
  };
  rangee(-60, RAMBARDE_X - 12, -10.4, 1);
  rangee(-60, POT.c[0] - POT.X - 2, 10.4, -1);
  rangee(POT.c[0] + POT.X + 2, RAMBARDE_X - 12, 10.4, -1);
  // second rang de toits (profondeur) au nord et au sud
  for (let i = 0; i < 30; i++) {
    const x = -60 + i * 7 + alea(i * 3) * 3;
    if (x > RAMBARDE_X - 14) break;
    bx(l, x, x + 6.5, 0, 4 + alea(i) * 5, -42 - alea(i + 2) * 6, -27, FACADES[(i * 7) % FACADES.length]);
    if (x < POT.c[0] - POT.X - 4 || x > POT.c[0] + POT.X + 2) bx(l, x, x + 6.5, 0, 4 + alea(i + 9) * 5, 27, 40 + alea(i + 4) * 6, FACADES[(i * 3 + 2) % FACADES.length]);
    else bx(l, x, x + 6.5, 0, 4 + alea(i + 9) * 5, 49, 60 + alea(i + 4) * 6, FACADES[(i * 3 + 2) % FACADES.length]);
  }
  // terrain vague (potrero) : terre, touffes d'herbe, murets de briques, cages en bois, grand arbre
  const pc = POT.c;
  fl(s, pc[0] - POT.X - 2, pc[0] + POT.X + 2, 10.2, POT.mur, 0.03, "#B97E4C");
  for (let i = 0; i < 46; i++) {
    const x = pc[0] - POT.X + alea(i * 3.3) * 2 * POT.X;
    const z = 12 + alea(i * 5.1) * (POT.mur - 13);
    s.disque([x, 0.045, z], 0.6 + alea(i) * 1.6, alea(i * 2) < 0.5 ? "#C99460" : "#A8744A", 7);
  }
  for (let i = 0; i < 30; i++) {
    const x = pc[0] - POT.X - 1 + alea(i * 7.3) * (2 * POT.X + 2);
    const z = 12 + alea(i * 9.1) * (POT.mur - 13);
    if (Math.abs(x - pc[0]) < POT.X - 3 && Math.abs(z - pc[2]) < POT.Z - 4) continue;
    v.boite([x, 0.18, z], [0.9, 0.36, 0.9], "#8FA05A");
  }
  const BR = "#B0563A";
  bx(m, pc[0] - POT.X - 2.4, pc[0] + POT.X + 2.4, 0, 3.6, POT.mur, POT.mur + 0.6, BR);
  bx(m, pc[0] - POT.X - 2.4, pc[0] - POT.X - 1.8, 0, 2.4, 10.4, POT.mur, BR);
  bx(m, pc[0] + POT.X + 1.8, pc[0] + POT.X + 2.4, 0, 2.4, 10.4, POT.mur, BR);
  for (let y = 0.45; y < 3.6; y += 0.45) bx(d, pc[0] - POT.X - 2.4, pc[0] + POT.X + 2.4, y, y + 0.05, POT.mur - 0.03, POT.mur, "#8E4430");
  // toise peinte sur le mur (graduations sans chiffres)
  bx(d, pc[0] - 2.8, pc[0] - 2.6, 0.2, 3.4, POT.mur - 0.04, POT.mur, "#F2EAD8");
  for (let y = 0.4; y < 3.4; y += 0.25) bx(d, pc[0] - 2.8, pc[0] - 2.6 + ((Math.round(y / 0.25) % 4) === 0 ? 0.55 : 0.28), y, y + 0.05, POT.mur - 0.05, POT.mur, "#F2EAD8");
  for (const sg of [-1, 1]) {
    const xa = pc[0] + sg * (POT.X - 2);
    bx(w, xa - 0.15, xa + 0.15, 0, 2.5, pc[2] - 2.8, pc[2] - 2.5, "#8A6A48");
    bx(w, xa - 0.15, xa + 0.15, 0, 2.5, pc[2] + 2.5, pc[2] + 2.8, "#8A6A48");
    bx(w, xa - 0.15, xa + 0.15, 2.35, 2.6, pc[2] - 2.8, pc[2] + 2.8, "#8A6A48");
  }
  arbre(v, pc[0] + POT.X - 1, POT.mur - 3, 11, "#4E7A3A", 77);
  arbre(v, pc[0] - POT.X + 1.5, POT.mur - 2.5, 9, "#5A8A42", 78);
  // arbres d'alignement et poteaux électriques
  for (let i = 0; i < 12; i++) {
    const x = -54 + i * 16 + alea(i) * 3;
    if (x > RAMBARDE_X - 14) break;
    arbre(v, x, -8.7, 8 + alea(i + 3) * 3, alea(i * 2) < 0.25 ? "#8C6AB0" : alea(i * 5) < 0.5 ? "#4E7A3A" : "#5E8E44", i);
    if (Math.abs(x + 4 - pc[0]) > POT.X + 3) arbre(v, x + 7, 8.7, 7 + alea(i + 8) * 3, alea(i * 4) < 0.3 ? "#8C6AB0" : "#567F3E", i + 40);
  }
  for (let x = -56; x < RAMBARDE_X - 12; x += 24) {
    w.cylindre([x, 0, -9.4], 0.22, 11, "#5A4A3A", 6);
    bx(w, x - 1.6, x + 1.6, 10.2, 10.4, -9.5, -9.3, "#5A4A3A");
  }
  for (const dx of [-1.4, 0, 1.4]) bx(f, -56, RAMBARDE_X - 36, 10.45 - Math.abs(dx) * 0.2, 10.5 - Math.abs(dx) * 0.2, -9.42 + dx * 0.0, -9.38, "#1A1A1E");
  // ---------------------------------------------------------------- petit club grillagé (pelouse vert pâle)
  const cc = CLUB.c;
  const gx = CLUB.X + CLUB.marge;
  const gz = CLUB.Z + CLUB.marge;
  fl(c, cc[0] - gx, cc[0] + gx, cc[2] - gz, cc[2] + gz, 0.01, "#8FB06A");
  pelouse(c, cc[0], cc[2], CLUB.X, CLUB.Z, ["#A6C985", "#9ABD78"], "#F4F4EC", 10);
  for (const sg of [-1, 1]) cage(c, fi, sg, cc[0] + sg * CLUB.X, cc[2], 3.2, 2.6, 1.6, "#F4F4F0", "#E8E8EC");
  const P_ = "#6A7078";
  const F_ = "#9AA0A8";
  grillage(fi, [cc[0] - gx, cc[2] - gz], [cc[0] + gx, cc[2] - gz], 4.2, P_, F_);
  grillage(fi, [cc[0] - gx, cc[2] + gz], [cc[0] + gx, cc[2] + gz], 4.2, P_, F_);
  grillage(fi, [cc[0] - gx, cc[2] - gz], [cc[0] - gx, cc[2] + gz], 4.2, P_, F_);
  grillage(fi, [cc[0] + gx, cc[2] - gz], [cc[0] + gx, cc[2] + gz], 4.2, P_, F_, [gz + PORTAIL_Z[0], gz + PORTAIL_Z[1]]);
  // petite buvette du club (toit de tôle), bancs
  bx(m, cc[0] - 14, cc[0] - 2, 0, 4.2, cc[2] - gz - 8, cc[2] - gz - 1.5, "#E9E2D0");
  for (let x = cc[0] - 14.4; x < cc[0] - 1.6; x += 0.8) bx(d, x, x + 0.7, 4.2, 4.5, cc[2] - gz - 8.6, cc[2] - gz - 0.6, x % 1.6 < 0.8 ? "#9AA4AE" : "#8A949E");
  bx(d, cc[0] - 9, cc[0] - 7, 0, 3.0, cc[2] - gz - 1.56, cc[2] - gz - 1.44, "#3A5A7A");
  bx(d, cc[0] - 12.5, cc[0] - 10.3, 1.4, 2.8, cc[2] - gz - 1.56, cc[2] - gz - 1.44, "#2A3442");
  for (const x of [cc[0] - 8, cc[0] + 6]) {
    bx(w, x - 2.5, x + 2.5, 0.9, 1.1, cc[2] - CLUB.Z - 2.6, cc[2] - CLUB.Z - 1.8, "#7A5A3A");
    bx(w, x - 2.3, x - 2.1, 0, 0.9, cc[2] - CLUB.Z - 2.5, cc[2] - CLUB.Z - 1.9, "#4A3A2A");
    bx(w, x + 2.1, x + 2.3, 0, 0.9, cc[2] - CLUB.Z - 2.5, cc[2] - CLUB.Z - 1.9, "#4A3A2A");
  }
  for (let i = 0; i < 8; i++) arbre(v, cc[0] - gx - 6 + alea(i) * 3, cc[2] - 24 + i * 7, 9 + alea(i + 4) * 4, i % 2 ? "#4E7A3A" : "#5E8E44", i + 90);
  for (let i = 0; i < 6; i++) arbre(v, cc[0] - 20 + i * 9, cc[2] + gz + 6 + alea(i + 2) * 3, 8 + alea(i + 1) * 3, "#567F3E", i + 100);
  // ---------------------------------------------------------------- berge : promenade, rambarde, fleuve, îles basses au loin
  fl(s, RAMBARDE_X - 9, RAMBARDE_X + 0.6, -60, 60, 0.22, "#D8C8A8");
  bx(s, RAMBARDE_X, RAMBARDE_X + 0.8, -1.4, 0.22, -60, 60, "#A89A80");
  for (let z = -58; z <= 58; z += 2) bx(w, RAMBARDE_X - 0.08, RAMBARDE_X + 0.08, 0.2, 1.45, z - 0.08, z + 0.08, "#3A3A40");
  bx(w, RAMBARDE_X - 0.1, RAMBARDE_X + 0.1, 1.4, 1.55, -58, 58, "#3A3A40");
  bx(w, RAMBARDE_X - 0.06, RAMBARDE_X + 0.06, 0.75, 0.82, -58, 58, "#3A3A40");
  for (let z = -50; z <= 50; z += 16) arbre(v, RAMBARDE_X - 6, z + 6, 9, "#5A8A42", z + 300);
  for (let z = -44; z <= 44; z += 22) {
    w.cylindre([RAMBARDE_X - 2.2, 0.2, z], 0.12, 5.2, "#2E2E34", 6);
    bx(w, RAMBARDE_X - 2.5, RAMBARDE_X - 1.9, 5.3, 5.6, z - 0.3, z + 0.3, "#F2E2B0");
  }
  fl(e, RAMBARDE_X + 0.5, 1100, -700, 700, -1.2, "#6E8CA2");
  for (let i = 0; i < 16; i++) l.boule([640 + alea(i) * 40, 0.5, -420 + i * 56], [40, 3.2 + alea(i + 1) * 2, 34], i % 2 ? "#4A6A44" : "#557650", 0);
  return { sol: s.construire(), maisons: m.construire(), details: d.construire(), veg: v.construire(), bois: w.construire(), fils: f.construire(), club: c.construire(), filet: fi.construire(), eau: e.construire(), loin: l.construire() };
}

// =============================================================================== N : terrain de club générique (rouge et noir)
export type ZonesClub = { sol: G3; tribune: G3; struct: G3; filet: G3; veg: G3; loin: G3 };
function construireClub(): ZonesClub {
  const s = new Batisseur(false);
  const t = new Batisseur(false);
  const st = new Batisseur(false);
  const fi = new Batisseur(false);
  const v = new Batisseur(false);
  const l = new Batisseur(false);
  const { X, Z } = NWT;
  fl(s, -X - 14, X + 14, -Z - 18, Z + 14, -0.01, "#5E8A48");
  pelouse(s, 0, 0, X, Z, ["#5FA052", "#55934A"], "#F4F4EC", 14);
  for (const sg of [-1, 1]) cage(st, fi, sg, sg * X, 0, 4.6, 3.2, 2.0, "#F4F4F0", "#E4E6EA");
  // petite tribune de béton au nord, rangs rouges et noirs alternés (couleurs génériques, aucun écusson)
  for (let i = 0; i < 6; i++) {
    bx(t, -18, 18, 0, 0.8 + i * 0.75, -Z - 4.5 - i * 1.3, -Z - 3.2 - i * 1.3, "#9A968E");
    bx(t, -17.6, 17.6, 0.8 + i * 0.75, 1.05 + i * 0.75, -Z - 4.3 - i * 1.3, -Z - 3.5 - i * 1.3, i % 2 ? "#1C1C1E" : "#B5332E");
  }
  bx(t, -18.5, 18.5, 0, 9.5, -Z - 12.6, -Z - 11.9, "#8A867E");
  bx(t, -18.5, 18.5, 9.5, 9.9, -Z - 12.6, -Z - 2.6, "#B5332E");
  for (const x of [-17, -6, 6, 17]) bx(t, x - 0.2, x + 0.2, 0, 9.5, -Z - 3.0, -Z - 2.6, "#6A6A70");
  // main courante autour du terrain
  for (const sz of [-1, 1]) bx(st, -X - 3, X + 3, 1.0, 1.12, sz * (Z + 2.6) - 0.06, sz * (Z + 2.6) + 0.06, "#D8D8DC");
  for (let x = -X - 3; x <= X + 3; x += 3) for (const sz of [-1, 1]) bx(st, x - 0.06, x + 0.06, 0, 1.0, sz * (Z + 2.6) - 0.06, sz * (Z + 2.6) + 0.06, "#B8B8BC");
  // pylônes d'éclairage
  for (const [x, z] of [[-X - 6, -Z - 6], [X + 6, -Z - 6], [-X - 6, Z + 6], [X + 6, Z + 6]]) {
    st.cylindre([x, 0, z], 0.4, 22, "#6A6E78", 6, 0.3);
    bx(st, x - 2.4, x + 2.4, 21.5, 23.5, z - 0.4, z + 0.4, "#4A4E58");
  }
  // vestiaires bas au sud
  bx(t, -12, 12, 0, 4.4, Z + 8, Z + 15, "#E8E0CE");
  bx(t, -12.4, 12.4, 4.4, 4.9, Z + 7.6, Z + 15.4, "#B5332E");
  for (let x = -9; x <= 9; x += 4.5) bx(st, x - 0.9, x + 0.9, 1.4, 3.0, Z + 7.94, Z + 8.06, "#2A3442");
  for (let i = 0; i < 18; i++) arbre(v, -X - 12 + i * ((2 * X + 24) / 17), -Z - 17 - alea(i) * 4, 10 + alea(i + 3) * 4, i % 2 ? "#4E7A3A" : "#5E8E44", i + 200);
  for (let i = 0; i < 6; i++) arbre(v, X + 12 + alea(i) * 3, -Z + i * 9, 9 + alea(i) * 3, "#567F3E", i + 230);
  for (let i = 0; i < 6; i++) arbre(v, -X - 12 - alea(i) * 3, -Z + i * 9, 9 + alea(i + 1) * 3, "#567F3E", i + 240);
  for (let i = 0; i < 24; i++) bx(l, -120 + i * 10, -112 + i * 10, 0, 4 + alea(i) * 7, -70 - alea(i) * 10, -58, FACADES[(i * 5) % FACADES.length]);
  for (let i = 0; i < 24; i++) bx(l, -120 + i * 10, -112 + i * 10, 0, 4 + alea(i + 7) * 6, 46, 58 + alea(i) * 8, FACADES[(i * 7 + 1) % FACADES.length]);
  return { sol: s.construire(), tribune: t.construire(), struct: st.construire(), filet: fi.construire(), veg: v.construire(), loin: l.construire() };
}

// =============================================================================== M : cabinet médical
export type ZonesMed = { sol: G3; murs: G3; mobilier: G3 };
function construireMed(): ZonesMed {
  const s = new Batisseur(true);
  const m = new Batisseur(true);
  const o = new Batisseur(true);
  for (let i = -6; i < 6; i++) for (let j = -5; j < 6; j++) fl(s, i * 2, i * 2 + 2, j * 2 - 0.5, j * 2 + 1.5, 0, (i + j) % 2 ? "#D8D2C4" : "#CFC8B8");
  bx(m, -12.4, 12.4, 0, 7.6, -9.9, -9.5, "#BFD8D0");
  bx(m, -12.4, -12, 0, 7.6, -9.9, 9.5, "#B4CEC6");
  bx(m, 12, 12.4, 0, 7.6, -9.9, 9.5, "#B4CEC6");
  bx(m, -12.4, 12.4, 0, 1.1, -9.52, -9.4, "#9AB8AE");
  bx(m, -12.4, 12.4, 7.6, 7.9, -9.9, 2, "#E8EEEC");
  // fenêtre (mur gauche) : cadre ; le vitrage lumineux est dessiné par le Decor
  bx(m, -12.02, -11.9, 2.4, 6.0, -6.4, -1.4, "#F2F2EE");
  // négatoscope (cadre) au mur du fond
  bx(o, -5.8, -0.2, 3.1, 6.7, -9.5, -9.3, "#D8DCE0");
  // toise murale
  bx(o, 6.0, 6.8, 0, 5.4, -9.5, -9.38, "#F4EEDC");
  for (let y = 0.3; y < 5.3; y += 0.25) bx(o, 6.0, 6.0 + (Math.round(y / 0.25) % 4 === 0 ? 0.6 : 0.3), y, y + 0.04, -9.4, -9.36, "#3A3A40");
  bx(o, 5.9, 6.9, 1.9, 2.0, -9.4, -8.6, "#8A8A90");
  // bureau, chaise, lit d'examen, armoire, plante
  bx(o, -10.6, -6.4, 0, 1.6, -5.2, -2.6, "#B89A72");
  bx(o, -10.4, -10.0, 1.6, 2.4, -4.6, -3.8, "#3A3A40");
  bx(o, -9.8, -8.6, 0, 1.0, -1.8, -0.6, "#4A6A8A");
  bx(o, 8.6, 11.6, 0, 1.3, -6.0, 1.0, "#8A9AA6");
  bx(o, 8.5, 11.7, 1.3, 1.6, -6.1, 1.1, "#F2F4F6");
  bx(o, 8.7, 11.5, 1.6, 2.0, -6.0, -4.8, "#FFFFFF");
  bx(o, -12, -10.2, 0, 4.8, 2.0, 6.0, "#E8E8E4");
  o.cylindre([10.6, 0, -8.4], 0.6, 1.0, "#B0563A", 8);
  o.boule([10.6, 2.1, -8.4], [1.2, 1.4, 1.2], "#4E7A3A", 0);
  return { sol: s.construire(), murs: m.construire(), mobilier: o.construire() };
}

// =============================================================================== H : cuisine familiale, le soir
export type ZonesMaison = { sol: G3; murs: G3; mobilier: G3 };
export const TABLE = { x: 0, z: -2, l: 6.6, p: 3.4, h: 1.55 };
function construireMaison(): ZonesMaison {
  const s = new Batisseur(true);
  const m = new Batisseur(true);
  const o = new Batisseur(true);
  for (let i = 0; i < 12; i++) fl(s, -12, 12, -9.5 + i * 1.6, -9.5 + (i + 1) * 1.6, 0, i % 2 ? "#8A5E3C" : "#946642");
  fl(s, -5, 5, -6, 2.4, 0.02, "#7A3A34");
  bx(m, -12.4, 12.4, 0, 7.4, -9.9, -9.5, "#E8D2A8");
  bx(m, -12.4, -12, 0, 7.4, -9.9, 9.5, "#DEC69A");
  bx(m, 12, 12.4, 0, 7.4, -9.9, 9.5, "#DEC69A");
  bx(m, -12.4, 12.4, 0, 1.0, -9.52, -9.42, "#C9A87A");
  bx(m, -12.4, 12.4, 7.4, 7.7, -9.9, 1, "#F0E2C4");
  // fenêtre (nuit) : cadre et croisillons ; le vitrage est dessiné par le Decor
  bx(m, -8.6, -8.4, 2.4, 6.2, -9.46, -9.36, "#F4EEDC");
  bx(m, -3.6, -3.4, 2.4, 6.2, -9.46, -9.36, "#F4EEDC");
  bx(m, -8.6, -3.4, 6.0, 6.2, -9.46, -9.36, "#F4EEDC");
  bx(m, -8.6, -3.4, 2.4, 2.6, -9.46, -9.36, "#F4EEDC");
  bx(m, -6.1, -5.9, 2.4, 6.2, -9.44, -9.34, "#F4EEDC");
  // table, chaises, tabouret haut de l'enfant
  const { x, z, l, p, h } = TABLE;
  bx(o, x - l / 2, x + l / 2, h - 0.2, h, z - p / 2, z + p / 2, "#A8743E");
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) bx(o, x + dx * (l / 2 - 0.4) - 0.15, x + dx * (l / 2 - 0.4) + 0.15, 0, h - 0.2, z + dz * (p / 2 - 0.4) - 0.15, z + dz * (p / 2 - 0.4) + 0.15, "#7A5230");
  fl(o, x - l / 2 + 0.3, x + l / 2 - 0.3, z - p / 2 + 0.3, z + p / 2 - 0.3, h + 0.005, "#EDE4D0");
  for (const cx of [-1.4, -0.6, 1.6]) {
    bx(o, cx - 0.6, cx + 0.6, 0.95, 1.08, -4.9, -3.7, "#7A5230");
    bx(o, cx - 0.6, cx + 0.6, 1.08, 3.0, -5.0, -4.85, "#7A5230");
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) bx(o, cx + dx * 0.5 - 0.06, cx + dx * 0.5 + 0.06, 0, 0.95, -4.3 + dz * 0.5 - 0.06, -4.3 + dz * 0.5 + 0.06, "#6A4428");
  }
  bx(o, -4.2, -3.0, 0.95, 1.08, -2.0, -0.8, "#7A5230");
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) bx(o, -3.6 + dx * 0.5 - 0.06, -3.6 + dx * 0.5 + 0.06, 0, 0.95, -1.4 + dz * 0.5 - 0.06, -1.4 + dz * 0.5 + 0.06, "#6A4428");
  // buffet, cuisinière, étagère
  bx(o, 6.5, 11.8, 0, 3.0, -9.4, -7.6, "#C9A46A");
  bx(o, 6.6, 11.7, 3.0, 3.15, -9.5, -7.5, "#E9DFC8");
  for (const xx of [7.8, 10.4]) bx(o, xx - 1.0, xx + 1.0, 0.4, 2.6, -7.62, -7.56, "#B8935A");
  bx(o, -11.8, -9.2, 0, 3.0, -9.4, -7.2, "#E8E8E4");
  bx(o, -11.6, -9.4, 3.0, 3.06, -9.2, -7.4, "#2A2A2E");
  bx(o, 6.5, 11.8, 5.2, 5.35, -9.5, -8.6, "#A8743E");
  for (let i = 0; i < 5; i++) o.cylindre([7 + i * 1.1, 5.35, -9.0], 0.28, 0.6 + (i % 2) * 0.3, ["#E8E0D0", "#B5332E", "#3A6A8A", "#F0C040", "#E8E0D0"][i], 8);
  return { sol: s.construire(), murs: m.construire(), mobilier: o.construire() };
}

// =============================================================================== mémo de module
const cache: Record<string, unknown> = {};
const une = <T>(cle: string, f: () => T): T => (cache[cle] ??= f()) as T;
export const quartier = () => une("B", construireQuartier);
export const club = () => une("N", construireClub);
export const med = () => une("M", construireMed);
export const maisonFam = () => une("H", construireMaison);

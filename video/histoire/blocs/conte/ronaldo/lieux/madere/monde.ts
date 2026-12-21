/**
 * Lieu « madere » (vidéo Ronaldo) — géométrie fixe des quatre décors, fusionnée par zones teintées (une zone = un seul mesh), construite une
 * seule fois (mémo de module). Copie ADAPTÉE de la structure du lieu « rosario » de la vidéo Messi (rien n'est importé depuis messi/).
 *  - B : l'île (relief montagneux, falaises vertes, cultures en terrasses), la baie de Funchal (promenade au pavage ondulé noir et blanc,
 *        mur de mer, palmiers), le quartier en pente (maisons blanches aux encadrements de basalte, volets verts, toits de tôle ou de tuiles),
 *        la ruelle en escalier, la maison familiale (creuse : chambre avec bureau et cahier, fenêtre côté océan), le terrain de terre rouge,
 *        le petit club au terrain synthétique, le port (jetée, gare maritime) et le ferry (zone à part, déplacée par le Decor) ;
 *  - M : l'intérieur de la maison familiale (coin télévision, cuisine, table) ;
 *  - V : le local du matériel d'un club de jeunes ;
 *  - S : le survol symbolique de la conclusion (océan, silhouettes de stades, dunes).
 * Aucune inscription, aucun logo, aucun numéro, aucun écusson.
 */
import * as THREE from "three";
import { Batisseur } from "../../../../geo";
import { alea } from "./pure";
import { CLOISON, CLUB, FEN, FERRY, JETEE, MAISON, PORTE, RUELLE, RUELLE_Z, TERRE, Y0, Z_MER, Z_PROM, pente, relief } from "./histoire";

type G3 = THREE.BufferGeometry;
export const bx = (b: Batisseur, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: string, r?: [number, number, number]) =>
  b.boite([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)], c, r);
const fl = (b: Batisseur, x0: number, x1: number, z0: number, z1: number, y: number, c: string) => b.quad([x0, y, z0], [x0, y, z1], [x1, y, z1], [x1, y, z0], c);
function arcSol(b: Batisseur, cx: number, cz: number, r: number, w: number, y: number, c: string, n = 36) {
  for (let i = 0; i < n; i++) {
    const u = (Math.PI * 2 * (i + 0.5)) / n;
    const L = 2 * r * Math.sin(Math.PI / n) * 1.08;
    b.boite([cx + r * Math.cos(u), y, cz + r * Math.sin(u)], [w, 0.02, L], c, [0, -u, 0]);
  }
}
/** Terrain rayé + lignes (centre cx, cz ; demi-longueur X, demi-largeur Z), posé à la hauteur y. */
function pelouse(b: Batisseur, cx: number, cz: number, X: number, Z: number, y0: number, verts: [string, string], ligne: string, n = 12) {
  for (let i = 0; i < n; i++) fl(b, cx - X + (2 * X * i) / n, cx - X + (2 * X * (i + 1)) / n, cz - Z, cz + Z, y0 + 0.02, verts[i % 2]);
  const w = 0.22;
  const y = y0 + 0.04;
  fl(b, cx - X, cx + X, cz - Z - w / 2, cz - Z + w / 2, y, ligne);
  fl(b, cx - X, cx + X, cz + Z - w / 2, cz + Z + w / 2, y, ligne);
  fl(b, cx - X - w / 2, cx - X + w / 2, cz - Z, cz + Z, y, ligne);
  fl(b, cx + X - w / 2, cx + X + w / 2, cz - Z, cz + Z, y, ligne);
  fl(b, cx - w / 2, cx + w / 2, cz - Z, cz + Z, y, ligne);
  arcSol(b, cx, cz, Math.min(5, Z * 0.32), w, y, ligne);
  for (const s of [-1, 1]) {
    const xb = cx + s * X;
    const xs = cx + s * (X - X * 0.22);
    const hz = Z * 0.5;
    fl(b, Math.min(xb, xs), Math.max(xb, xs), cz - hz - w / 2, cz - hz + w / 2, y, ligne);
    fl(b, Math.min(xb, xs), Math.max(xb, xs), cz + hz - w / 2, cz + hz + w / 2, y, ligne);
    fl(b, xs - w / 2, xs + w / 2, cz - hz, cz + hz, y, ligne);
  }
}
/** Cage (poteaux, barre, filet en quadrillage) ouverte vers le centre, côté s, ligne de but en x = xa ; base à la hauteur y0. */
export function cage(po: Batisseur, fi: Batisseur, s: number, xa: number, cz: number, l: number, h: number, p: number, y0: number, blanc: string, fil: string) {
  const e = 0.18;
  const xf = xa + s * p;
  bx(po, xa - e / 2, xa + e / 2, y0, y0 + h, cz - l - e / 2, cz - l + e / 2, blanc);
  bx(po, xa - e / 2, xa + e / 2, y0, y0 + h, cz + l - e / 2, cz + l + e / 2, blanc);
  bx(po, xa - e / 2, xa + e / 2, y0 + h - e / 2, y0 + h + e / 2, cz - l, cz + l, blanc);
  const fw = 0.03;
  for (let z = -l; z <= l + 0.01; z += 0.55) {
    fi.boite([(xa + xf) / 2, y0 + h - 0.02, cz + z], [Math.abs(xf - xa), fw, fw], fil);
    fi.boite([xf, y0 + h / 2, cz + z], [fw, h, fw], fil);
  }
  for (let y = 0.3; y < h; y += 0.55) {
    fi.boite([xf, y0 + y, cz], [fw, fw, 2 * l], fil);
    for (const sz of [-1, 1]) fi.boite([(xa + xf) / 2, y0 + y, cz + sz * l], [Math.abs(xf - xa), fw, fw], fil);
  }
  for (let x = 0; x <= p + 0.01; x += 0.55) {
    fi.boite([xa + s * x, y0 + h - 0.02, cz], [fw, fw, 2 * l], fil);
    for (const sz of [-1, 1]) fi.boite([xa + s * x, y0 + h / 2, cz + sz * l], [fw, h, fw], fil);
  }
}
/** Grillage le long d'un segment horizontal (a → b), base y0. */
function grillage(g: Batisseur, a: [number, number], b: [number, number], y0: number, h: number, poteau: string, fil: string) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ux = (b[0] - a[0]) / L;
  const uz = (b[1] - a[1]) / L;
  const ang = Math.atan2(uz, ux);
  for (let d = 0; d <= L + 0.01; d += 3) g.boite([a[0] + ux * d, y0 + h / 2, a[1] + uz * d], [0.14, h, 0.14], poteau);
  const m = L / 2;
  for (let y = 0.6; y < h; y += 0.6) g.boite([a[0] + ux * m, y0 + y, a[1] + uz * m], [L, 0.03, 0.03], fil, [0, -ang, 0]);
  for (let d = 0; d <= L; d += 0.6) g.boite([a[0] + ux * d, y0 + h / 2, a[1] + uz * d], [0.03, h, 0.03], fil);
}

// ------------------------------------------------------------------ Éléments d'architecture
const MURS = ["#F4F2EC", "#F2EFE6", "#EFEAE0", "#F6F4EE", "#F3E9D2", "#F1ECE2", "#E9E4DA", "#F4EDE0", "#E8D9B8", "#F0F0EA"];
const VOLETS = ["#2E7A5A", "#2B6A50", "#2E5A8A", "#3A7A68", "#7A3A2A", "#2E7A5A"];
const BASALTE = "#55545A";
/** Petite maison madérienne : murs blancs, angles et encadrements de basalte, volets, toit de tôle (appentis) ou de tuiles (pignon). */
function maison(m: Batisseur, t: Batisseur, d: Batisseur, x0: number, x1: number, zf: number, prof: number, y0: number, h: number, k: number, tole?: boolean) {
  const w = x1 - x0;
  const zb = zf - prof;
  bx(m, x0, x1, y0 - 3, y0 + h, zb, zf, MURS[k % MURS.length]);
  // soubassement gris et pierres d'angle de basalte
  bx(d, x0 - 0.05, x1 + 0.05, y0 - 0.4, y0 + 0.55, zf - 0.05, zf + 0.07, "#8E969C");
  for (const x of [x0, x1 - 0.32]) bx(d, x - 0.04, x + 0.36, y0, y0 + h, zf - 0.05, zf + 0.06, BASALTE);
  const vol = VOLETS[(k * 3 + 1) % VOLETS.length];
  const nb = Math.max(1, Math.round(w / 3.6));
  const porte = Math.floor(alea(k * 3.3) * nb);
  const etages = h > 7.2 ? 2 : 1;
  for (let i = 0; i < nb; i++) {
    const cx = x0 + (w * (i + 0.5)) / nb;
    for (let e = 0; e < etages; e++) {
      const yb = y0 + e * 3.6;
      if (e === 0 && i === porte) {
        bx(d, cx - 0.62, cx + 0.62, yb, yb + 2.9, zf - 0.04, zf + 0.06, ["#5A3A24", vol, "#3A4A5A", "#6A3A2A"][k % 4]);
        bx(d, cx - 0.8, cx + 0.8, yb + 2.9, yb + 3.15, zf - 0.04, zf + 0.1, BASALTE);
        for (const sx of [-1, 1]) bx(d, cx + sx * 0.71 - 0.09, cx + sx * 0.71 + 0.09, yb, yb + 2.9, zf - 0.04, zf + 0.1, BASALTE);
      } else {
        const ya = yb + 1.15;
        bx(d, cx - 0.52, cx + 0.52, ya, ya + 1.6, zf - 0.04, zf + 0.05, "#2A3442");
        bx(d, cx - 0.7, cx + 0.7, ya - 0.16, ya, zf - 0.04, zf + 0.16, BASALTE);
        bx(d, cx - 0.7, cx + 0.7, ya + 1.6, ya + 1.76, zf - 0.04, zf + 0.09, BASALTE);
        // volets entrouverts
        for (const sx of [-1, 1]) bx(d, cx + sx * 0.82 - 0.27, cx + sx * 0.82 + 0.27, ya, ya + 1.6, zf + 0.04, zf + 0.12, vol);
        if (e === 1 && alea(k * 5.7 + i) < 0.5) {
          bx(d, cx - 0.9, cx + 0.9, ya - 0.2, ya - 0.08, zf, zf + 0.8, "#D8D4CC");
          for (let j = -2; j <= 2; j++) bx(d, cx + j * 0.42 - 0.03, cx + j * 0.42 + 0.03, ya - 0.08, ya + 0.75, zf + 0.72, zf + 0.78, "#2A2A2E");
          bx(d, cx - 0.9, cx + 0.9, ya + 0.72, ya + 0.8, zf + 0.7, zf + 0.8, "#2A2A2E");
          if (alea(k + i * 9.1) < 0.6) d.boule([cx - 0.4, ya + 0.15, zf + 0.6], [0.5, 0.35, 0.3], alea(k + i) < 0.5 ? "#C03A7A" : "#D9482E", 0);
        }
      }
    }
  }
  const yt = y0 + h;
  if (tole ?? alea(k * 7.1) < 0.55) {
    // toit de tôle ondulée en appentis (plus haut à l'arrière)
    const a = Math.atan2(0.9, prof);
    const L = Math.hypot(prof + 0.9, 0.9);
    const rouille = alea(k * 2.3) < 0.35;
    t.boite([(x0 + x1) / 2, yt + 0.5, zb + prof / 2 + 0.2], [w + 0.5, 0.12, L], rouille ? "#9C8A7C" : "#A7AFB3", [a, 0, 0]);
    for (let x = x0 - 0.2; x <= x1 + 0.2; x += 0.55) t.boite([x, yt + 0.58, zb + prof / 2 + 0.2], [0.12, 0.08, L], rouille && alea(x * 3 + k) < 0.4 ? "#9A6248" : "#8E979C", [a, 0, 0]);
  } else {
    bx(m, x0, x1, yt - 0.01, yt + 0.25, zb, zf, MURS[k % MURS.length]);
    t.pignon([(x0 + x1) / 2, yt + 0.24, (zb + zf) / 2], w + 0.7, 1.9, prof + 0.7, alea(k * 4.1) < 0.5 ? "#B5542E" : "#A84A2A");
  }
  if (alea(k * 9.9) < 0.3) bx(d, x0 + 0.8, x0 + 1.3, yt, yt + 1.4, zb + 0.6, zb + 1.1, "#B8B0A6");
}
/** Bananier (tronc + grandes feuilles). */
function bananier(v: Batisseur, x: number, y: number, z: number, k: number) {
  v.cylindre([x, y, z], 0.22, 2.4, "#7A8A4A", 6);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + alea(k) * 2;
    v.boite([x + Math.cos(a) * 1.0, y + 2.6, z + Math.sin(a) * 1.0], [2.2, 0.08, 0.7], i % 2 ? "#7DB04A" : "#8CC052", [0, -a, -0.45]);
  }
}
/** Palmier de promenade (tronc segmenté légèrement penché + palmes). */
function palmier(v: Batisseur, x: number, y: number, z: number, h: number, k: number) {
  const pen = (alea(k) - 0.5) * 0.12;
  for (let i = 0; i < 7; i++) v.cylindre([x + pen * i * h * 0.14, y + (i * h) / 7, z], 0.34 - i * 0.02, h / 7 + 0.05, i % 2 ? "#8A7458" : "#7A664C", 6);
  const xt = x + pen * 7 * h * 0.14;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + alea(k * 3);
    v.boite([xt + Math.cos(a) * 1.7, y + h - 0.3, z + Math.sin(a) * 1.7], [3.6, 0.1, 0.8], i % 2 ? "#3E8A3A" : "#4E9A44", [0, -a, -0.38]);
  }
}
/** Arbre en boules. */
function arbre(v: Batisseur, x: number, y: number, z: number, h: number, col: string, k: number) {
  v.cylindre([x, y, z], 0.3, h * 0.5, "#5A4030", 6);
  v.boule([x, y + h * 0.66, z], [2.4 + alea(k) * 0.8, 1.8, 2.4], col, 0);
  v.boule([x + 0.8, y + h * 0.82, z - 0.4], [1.6, 1.4, 1.6], col, 0);
}

// =============================================================================== B : l'île et Funchal
export type ZonesIle = { terre: G3; mer: G3; rive: G3; maisons: G3; toits: G3; details: G3; veg: G3; promenade: G3; terrains: G3; filet: G3; port: G3; fam: G3; famInt: G3 };
/** Rectangles où l'on ne bâtit pas de maisons (ruelle, maison familiale, terrains, gare maritime, escaliers). */
const LIBRES: Array<[number, number, number, number]> = [
  [-RUELLE - 0.9, RUELLE + 0.9, -999, 999],
  [MAISON.x0 - 0.8, MAISON.x1 + 1.2, MAISON.z0 - 1.5, 16],
  [TERRE.c[0] - TERRE.X - 4, TERRE.c[0] + TERRE.X + 4, TERRE.c[2] - TERRE.Z - 5, 999],
  [CLUB.c[0] - CLUB.X - 6, CLUB.c[0] + CLUB.X + 6, CLUB.c[2] - CLUB.Z - 16, 999],
  [44, 84, -6, 999],
  [-97.5, -92.5, -999, 999],
  [117.5, 122.5, -999, 999],
];
const libre = (x0: number, x1: number, z0: number, z1: number) => !LIBRES.some(([a, b, c, d]) => x1 > a && x0 < b && z1 > c && z0 < d);

function construireIle(): ZonesIle {
  const s = new Batisseur(false);
  const mer = new Batisseur(false);
  const ri = new Batisseur(false);
  const m = new Batisseur(false);
  const t = new Batisseur(false);
  const d = new Batisseur(false);
  const v = new Batisseur(false);
  const pr = new Batisseur(false);
  const te = new Batisseur(false);
  const fi = new Batisseur(false);
  const po = new Batisseur(false);
  const fa = new Batisseur(false);
  const fin = new Batisseur(true);

  // ---------------------------------------------------------------- relief : grille grossière (île) + grille fine (ville)
  const couleurSol = (x: number, z: number, h: number, pen: number, ville: boolean) => {
    if (h < 0.4) return pen > 0.6 ? "#5E5650" : "#6E665C";
    if (ville && z > -82 && Math.abs(x) < 238) return ["#D3CBBB", "#CCC3B2", "#D8D0C0"][Math.floor(Math.abs(x * 0.25 + z * 0.5)) % 3];
    if (pen > 1.1) return h > 60 ? "#6A6258" : "#7A6E60";
    if (pen > 0.7) return "#5E7A44";
    if (h > 175) return "#4E6A44";
    if (h > 90) return Math.floor(h / 7) % 2 ? "#3E7A3C" : "#447F40";
    return Math.floor(h / 4.5) % 2 ? "#6AA450" : "#5E9848";
  };
  const cellule = (b: Batisseur, x0: number, x1: number, z0: number, z1: number, ville: boolean) => {
    const a = relief(x0, z0);
    const bb = relief(x0, z1);
    const c = relief(x1, z1);
    const dd = relief(x1, z0);
    if (Math.max(a, bb, c, dd) < -0.5) return;
    const hm = (a + bb + c + dd) / 4;
    const pen = Math.max(Math.abs(a - c), Math.abs(bb - dd)) / Math.hypot(x1 - x0, z1 - z0);
    b.quad([x0, a, z0], [x0, bb, z1], [x1, c, z1], [x1, dd, z0], couleurSol((x0 + x1) / 2, (z0 + z1) / 2, hm, pen, ville));
  };
  const VX: [number, number] = [-240, 240];
  const VZ: [number, number] = [-80, 32];
  for (let x = -720; x < 720; x += 16)
    for (let z = -592; z < 80; z += 16) {
      if (x >= VX[0] && x + 16 <= VX[1] && z >= VZ[0] && z + 16 <= VZ[1]) continue;
      cellule(s, x, x + 16, z, z + 16, false);
    }
  for (let x = VX[0]; x < VX[1]; x += 4) for (let z = VZ[0]; z < VZ[1]; z += 2) cellule(s, x, x + 4, z, z + 2, true);

  // ---------------------------------------------------------------- océan (grand plan) + eaux turquoise du bord + mur de mer
  fl(mer, -3000, 3000, -3000, 3000, 0, "#1F6E98");
  fl(ri, -240, 240, Z_MER, Z_MER + 16, 0.03, "#2E9AB0");
  fl(ri, -240, 240, Z_MER + 16, Z_MER + 34, 0.025, "#2786A8");
  bx(pr, -238, JETEE.x0, -4, Y0, Z_MER - 0.6, Z_MER + 0.3, "#9A948A");
  bx(pr, JETEE.x1, 238, -4, Y0, Z_MER - 0.6, Z_MER + 0.3, "#9A948A");
  // galets au pied du mur
  for (let i = 0; i < 90; i++) ri.boule([-230 + alea(i * 3.1) * 460, 0.1, Z_MER + 0.6 + alea(i * 7.7) * 1.4], [0.7 + alea(i) * 0.8, 0.35, 0.6], i % 2 ? "#6A645E" : "#7E776E", 0);

  // ---------------------------------------------------------------- promenade : pavage blanc à vagues noires, rambarde, palmiers, lampadaires, bancs
  fl(pr, -238, 238, Z_PROM, Z_MER - 0.6, Y0 + 0.01, "#E6E0D4");
  fl(pr, -238, 238, Z_PROM - 2.4, Z_PROM, Y0 + 0.008, "#5E5E64");
  for (let x = -236; x < 236; x += 5) fl(pr, x, x + 2.6, Z_PROM - 1.25, Z_PROM - 1.1, Y0 + 0.02, "#E8E4DA");
  for (const [zc, amp, ph] of [[21.2, 1.0, 0], [24.6, 1.2, 1.7], [27.6, 0.8, 3.1]] as Array<[number, number, number]>)
    for (let x = -236; x < 236; x += 0.8) {
      const z1 = zc + amp * Math.sin(x / 3.2 + ph);
      const z2 = zc + amp * Math.sin((x + 0.8) / 3.2 + ph);
      pr.quad([x, Y0 + 0.03, z1 - 0.2], [x, Y0 + 0.03, z1 + 0.2], [x + 0.8, Y0 + 0.03, z2 + 0.2], [x + 0.8, Y0 + 0.03, z2 - 0.2], "#2E2E34");
    }
  for (let x = -236; x <= 236; x += 2) {
    if (x > JETEE.x0 - 1 && x < JETEE.x1 + 1) continue;
    bx(pr, x - 0.06, x + 0.06, Y0, Y0 + 1.15, Z_MER - 0.45, Z_MER - 0.33, "#2E3A40");
  }
  bx(pr, -236, JETEE.x0 - 1, Y0 + 1.1, Y0 + 1.22, Z_MER - 0.48, Z_MER - 0.3, "#2E3A40");
  bx(pr, JETEE.x1 + 1, 236, Y0 + 1.1, Y0 + 1.22, Z_MER - 0.48, Z_MER - 0.3, "#2E3A40");
  for (let x = -228; x <= 228; x += 15) {
    if (x > JETEE.x0 - 4 && x < JETEE.x1 + 4) continue;
    palmier(v, x + 3, Y0, 25.8, 9 + alea(x) * 3, Math.round(x + 500));
    pr.cylindre([x - 3, Y0, 19.6], 0.1, 4.8, "#2A2E34", 6);
    bx(pr, x - 3.35, x - 2.65, Y0 + 4.8, Y0 + 5.3, 19.25, 19.95, "#F2E6B8");
    if (Math.round(x / 15) % 2) {
      bx(pr, x + 6, x + 8.4, Y0 + 0.55, Y0 + 0.68, 28, 28.6, "#7A5A3A");
      bx(pr, x + 6, x + 8.4, Y0 + 0.68, Y0 + 1.2, 28.5, 28.62, "#7A5A3A");
      for (const xx of [x + 6.2, x + 8.2]) bx(pr, xx - 0.07, xx + 0.07, Y0, Y0 + 0.55, 28.1, 28.5, "#2A2E34");
    }
  }

  // ---------------------------------------------------------------- ruelle en escalier
  for (let z = RUELLE_Z[0]; z < RUELLE_Z[1]; z += 1.25) {
    const y = pente(z + 0.625) + 0.06;
    const i = Math.round((z - RUELLE_Z[0]) / 1.25);
    bx(d, -RUELLE, RUELLE, y - 0.6, y, z, z + 1.25, i % 2 ? "#BDB4A4" : "#C8C0B0");
    bx(d, -RUELLE, RUELLE, y - 0.02, y + 0.01, z + 1.13, z + 1.25, "#5A5A60");
    // galets noirs du pavage traditionnel (bande centrale)
    bx(d, -0.35, 0.35, y, y + 0.012, z + 0.1, z + 1.0, "#4A4A50");
  }
  for (const sx of [-1, 1]) for (let z = RUELLE_Z[0]; z < RUELLE_Z[1]; z += 4) {
    const y = pente(z + 2);
    bx(d, sx * (RUELLE + 0.05) - 0.08, sx * (RUELLE + 0.05) + 0.08, y + 0.9, y + 1.0, z, z + 4, "#3A3A40");
  }

  // ---------------------------------------------------------------- quartier en pente : rangées de maisons sur la baie
  let k = 1;
  for (let zf = 15.2; zf > -72; zf -= 8.6) {
    let x = -236 + alea(zf) * 3;
    while (x < 236) {
      const w = 5.4 + alea(k * 1.9) * 4.4;
      const prof = 5.6 + alea(k * 4.4) * 1.2;
      const x0 = x + 0.12;
      const x1 = x + w - 0.12;
      x += w + (alea(k * 6.1) < 0.12 ? 3 + alea(k) * 3 : 0);
      k++;
      if (!libre(x0, x1, zf - prof, zf)) continue;
      if (alea(k * 8.3) < 0.07) {
        // jardin (bananiers) à la place d'une maison
        bananier(v, (x0 + x1) / 2, pente(zf - 2), zf - 2, k);
        bananier(v, (x0 + x1) / 2 + 1.6, pente(zf - 4), zf - 4, k + 1);
        continue;
      }
      const h = alea(k * 2.7) < 0.32 ? 7.6 + alea(k) * 1.4 : 4.8 + alea(k * 3.9) * 1.4;
      maison(m, t, d, x0, x1, zf, prof, pente(zf) - 0.15, h, k);
    }
  }
  // maisons éparses sur les collines (au-dessus de la ville)
  for (let i = 0; i < 230; i++) {
    const x = -520 + alea(i * 1.7) * 1040;
    const z = -95 - alea(i * 3.3) * 230;
    const y = relief(x, z);
    const pen = Math.abs(relief(x + 4, z) - relief(x - 4, z)) + Math.abs(relief(x, z + 4) - relief(x, z - 4));
    if (y < 8 || y > 170 || pen > 7) continue;
    maison(m, t, d, x - 2.6, x + 2.6, z + 2.4, 4.8, y - 0.4, 4.6 + alea(i) * 1.4, i + 700);
  }
  // végétation : bananeraies en terrasses, bosquets, forêt d'altitude
  for (let i = 0; i < 1300; i++) {
    const x = -640 + alea(i * 2.3) * 1280;
    const z = -520 + alea(i * 5.9) * 560;
    if (Math.abs(x) < 236 && z > -78) continue;
    const y = relief(x, z);
    if (y < 3) continue;
    if (y < 70 && alea(i * 1.3) < 0.55) v.boule([x, y + 0.8, z], [2.4, 1.2, 2.4], alea(i) < 0.5 ? "#8CBF4E" : "#7AB048", 0, i);
    else v.boule([x, y + 2.2, z], [4 + alea(i) * 3, 3 + alea(i + 1) * 2.5, 4 + alea(i + 2) * 3], y > 150 ? "#2E5E36" : alea(i * 4) < 0.5 ? "#3E7A3A" : "#4A8A40", 0, i);
  }
  for (let i = 0; i < 70; i++) {
    const x = -230 + alea(i * 4.1) * 460;
    const z = -76 + alea(i * 2.9) * 6;
    arbre(v, x, pente(z), z, 7 + alea(i) * 3, i % 3 ? "#4E8A40" : "#B04A8A", i + 900);
  }

  // ---------------------------------------------------------------- maison familiale (creuse) : chambre à l'ouest, pièce à vivre à l'est, terrasse au sud
  {
    const { x0, x1, z0, z1, y, zt, h } = MAISON;
    const e = 0.25;
    const M_ = "#F4F2EC";
    const yh = y + h;
    fl(fa, x0, x1, z1, zt, y + 0.02, "#C96A4A");
    for (let x = x0; x < x1; x += 1.0) fl(fa, x, x + 0.04, z1, zt, y + 0.03, "#B05A3E");
    bx(fa, x0, x1, y - 4, y, z0, zt, "#B8B0A2");
    bx(fa, x0 + 1.2, x1, y, y + 0.85, zt - 0.25, zt, M_);
    bx(fa, x0 + 1.2, x1, y + 0.85, y + 0.95, zt - 0.3, zt + 0.05, BASALTE);
    for (const xx of [x0 + 3, x0 + 6.5, x1 - 0.6]) {
      // pot de terre cuite + géranium (feuillage vert, quelques fleurs rouges)
      fa.cylindre([xx, y + 0.95, zt - 0.12], 0.17, 0.26, "#B4583A", 8, 0.22);
      fa.boule([xx, y + 1.32, zt - 0.12], [0.3, 0.18, 0.24], "#4E8A3C", 1);
      for (const [dx, dz] of [[-0.12, 0.05], [0.1, -0.04], [0.02, 0.1]]) fa.boule([xx + dx, y + 1.45, zt - 0.12 + dz], [0.07, 0.06, 0.07], "#D9482E", 0);
    }
    // murs (nord, ouest, est, sud avec fenêtre et porte), cloison intérieure avec passage
    bx(fa, x0, x1, y, yh, z0, z0 + e, M_);
    bx(fa, x0, x0 + e, y, yh, z0, z1, M_);
    bx(fa, x1 - e, x1, y, yh, z0, z1, M_);
    const fx0 = FEN.x - FEN.l;
    const fx1 = FEN.x + FEN.l;
    const px0 = PORTE.x - PORTE.l;
    const px1 = PORTE.x + PORTE.l;
    bx(fa, x0, fx0, y, yh, z1 - e, z1, M_);
    bx(fa, fx0, fx1, y, FEN.y0, z1 - e, z1, M_);
    bx(fa, fx0, fx1, FEN.y1, yh, z1 - e, z1, M_);
    bx(fa, fx1, px0, y, yh, z1 - e, z1, M_);
    bx(fa, px0, px1, y + 3.1, yh, z1 - e, z1, M_);
    bx(fa, px1, x1, y, yh, z1 - e, z1, M_);
    bx(fa, CLOISON - 0.12, CLOISON + 0.12, y, yh, z0, -11.6, "#EDE8DE");
    bx(fa, CLOISON - 0.12, CLOISON + 0.12, y, yh, -9.8, z1, "#EDE8DE");
    bx(fa, CLOISON - 0.12, CLOISON + 0.12, y + 3.0, yh, -11.6, -9.8, "#EDE8DE");
    // encadrements de basalte, soubassement, angles
    bx(fa, fx0 - 0.18, fx1 + 0.18, FEN.y0 - 0.16, FEN.y0, z1 - 0.05, z1 + 0.18, BASALTE);
    bx(fa, fx0 - 0.18, fx1 + 0.18, FEN.y1, FEN.y1 + 0.16, z1 - 0.05, z1 + 0.1, BASALTE);
    for (const xx of [fx0 - 0.09, fx1 + 0.09]) bx(fa, xx - 0.09, xx + 0.09, FEN.y0, FEN.y1, z1 - 0.05, z1 + 0.1, BASALTE);
    bx(fa, px0 - 0.18, px1 + 0.18, y + 3.1, y + 3.3, z1 - 0.05, z1 + 0.1, BASALTE);
    for (const xx of [px0 - 0.09, px1 + 0.09]) bx(fa, xx - 0.09, xx + 0.09, y, y + 3.1, z1 - 0.05, z1 + 0.1, BASALTE);
    for (const xx of [x0, x1 - 0.32]) bx(fa, xx - 0.04, xx + 0.36, y, yh, z1 - 0.05, z1 + 0.06, BASALTE);
    bx(fa, x0 - 0.05, x1 + 0.05, y - 0.2, y + 0.5, z1 - 0.05, z1 + 0.07, "#8E969C");
    // plafond et toit de tôle ondulée (appentis), un peu de rouille
    bx(fa, x0, x1, yh - 0.12, yh, z0, z1, "#D8D2C6");
    const prof = z1 - z0;
    const a = Math.atan2(1.0, prof + 1.4);
    const L = Math.hypot(prof + 1.4, 1.0);
    fa.boite([(x0 + x1) / 2, yh + 0.55, (z0 + z1) / 2], [x1 - x0 + 0.8, 0.12, L], "#A7AFB3", [a, 0, 0]);
    for (let x = x0 - 0.3; x <= x1 + 0.3; x += 0.5) fa.boite([x, yh + 0.63, (z0 + z1) / 2], [0.12, 0.08, L], alea(x * 7) < 0.3 ? "#9A6248" : "#8E979C", [a, 0, 0]);
    for (const [px, pz] of [[x0 + 2, z0 + 2], [x1 - 3, z1 - 1.5]]) fa.boite([px, yh + 0.72, pz], [1.6, 0.05, 1.2], "#9A6248", [a, 0, 0]);
    // corde à linge de la terrasse
    for (const xx of [x1 - 4.2, x1 - 0.5]) bx(fa, xx - 0.07, xx + 0.07, y, y + 2.7, zt - 1.0, zt - 0.86, "#6A6A70");
    bx(fa, x1 - 4.2, x1 - 0.5, y + 2.6, y + 2.63, zt - 0.95, zt - 0.92, "#E8E8E8");
    [["#F2F2F2", 0], ["#3E86C6", 1], ["#D8A23A", 2], ["#C0607A", 3]].forEach(([c, i]) => bx(fa, x1 - 3.9 + (i as number) * 0.85, x1 - 3.2 + (i as number) * 0.85, y + 1.7, y + 2.6, zt - 0.95, zt - 0.9, c as string));
    // intérieur de la chambre : sol, lit, bureau avec cahier ouvert, chaise, étagère
    fl(fin, x0 + e, x1 - e, z0 + e, z1 - e, y + 0.02, "#A8744E");
    for (let z = z0; z < z1; z += 0.9) fl(fin, x0 + e, x1 - e, z, z + 0.03, y + 0.03, "#8E6040");
    bx(fin, x0 + 0.4, x0 + 3.2, y, y + 1.0, z0 + 0.35, z0 + 2.4, "#7A5230");
    bx(fin, x0 + 0.45, x0 + 3.15, y + 1.0, y + 1.32, z0 + 0.4, z0 + 2.35, "#2E5A8A");
    bx(fin, x0 + 0.5, x0 + 1.3, y + 1.32, y + 1.55, z0 + 0.6, z0 + 2.15, "#F2F2F2");
    bx(fin, x0 + 0.3, x0 + 1.4, y + 1.45, y + 1.6, -11.8, -9.4, "#9A6A40");
    for (const zz of [-11.7, -9.5]) bx(fin, x0 + 0.35, x0 + 0.5, y, y + 1.45, zz - 0.06, zz + 0.06, "#7A5230");
    bx(fin, x0 + 0.62, x0 + 1.15, y + 1.6, y + 1.63, -10.95, -10.5, "#F6F4EE", );
    bx(fin, x0 + 0.62, x0 + 1.15, y + 1.6, y + 1.65, -10.48, -10.02, "#F0EEE6");
    for (let i = 0; i < 4; i++) bx(fin, x0 + 0.7, x0 + 1.1, y + 1.655, y + 1.66, -10.9 + i * 0.1, -10.88 + i * 0.1, "#7A8AB0");
    bx(fin, x0 + 0.68, x0 + 0.72, y + 1.66, y + 1.7, -10.4, -10.05, "#E8B84A");
    bx(fin, x0 + 1.7, x0 + 2.4, y + 0.9, y + 1.0, -10.9, -10.2, "#7A5230");
    bx(fin, x0 + 2.3, x0 + 2.4, y + 1.0, y + 2.0, -10.9, -10.2, "#7A5230");
    bx(fin, CLOISON - 1.4, CLOISON - 0.2, y + 2.4, y + 2.5, z0 + 0.3, z0 + 0.8, "#9A6A40");
    // pièce à vivre (vue par la porte) : table, chaises, buffet
    bx(fin, 9.2, 11.6, y + 1.35, y + 1.5, -12.5, -10.5, "#A8743E");
    for (const [xx, zz] of [[9.4, -12.3], [11.4, -12.3], [9.4, -10.7], [11.4, -10.7]]) bx(fin, xx - 0.08, xx + 0.08, y, y + 1.35, zz - 0.08, zz + 0.08, "#7A5230");
    bx(fin, 8.4, 12.0, y, y + 2.2, z0 + 0.3, z0 + 1.2, "#C9A46A");
  }

  // ---------------------------------------------------------------- terrain de terre rouge au bord de la mer
  {
    const c = TERRE.c;
    fl(te, c[0] - TERRE.X - 2, c[0] + TERRE.X + 2, c[2] - TERRE.Z - 2, c[2] + TERRE.Z + 2, Y0 + 0.02, "#A8603E");
    for (let i = 0; i < 40; i++) te.disque([c[0] - TERRE.X + alea(i * 3.3) * 2 * TERRE.X, Y0 + 0.035, c[2] - TERRE.Z + alea(i * 5.1) * 2 * TERRE.Z], 0.6 + alea(i) * 1.8, alea(i * 2) < 0.5 ? "#B86E48" : "#965436", 7);
    for (const sz of [-1, 1]) fl(te, c[0] - TERRE.X, c[0] + TERRE.X, c[2] + sz * TERRE.Z - 0.1, c[2] + sz * TERRE.Z + 0.1, Y0 + 0.04, "#E8DCC8");
    for (const sx of [-1, 1]) fl(te, c[0] + sx * TERRE.X - 0.1, c[0] + sx * TERRE.X + 0.1, c[2] - TERRE.Z, c[2] + TERRE.Z, Y0 + 0.04, "#E8DCC8");
    fl(te, c[0] - 0.1, c[0] + 0.1, c[2] - TERRE.Z, c[2] + TERRE.Z, Y0 + 0.04, "#E8DCC8");
    for (const sg of [-1, 1]) cage(te, fi, sg, c[0] + sg * TERRE.X, c[2], 2.6, 2.3, 1.2, Y0, "#E8E8E2", "#D8D8DC");
    // muret de pierre au nord, bancs, vieux arbre
    bx(m, c[0] - TERRE.X - 3, c[0] + TERRE.X + 3, Y0 - 2, Y0 + 1.6, c[2] - TERRE.Z - 3, c[2] - TERRE.Z - 2.2, "#7A7068");
    for (const x of [c[0] - 10, c[0] + 4]) {
      bx(te, x - 2.4, x + 2.4, Y0 + 0.8, Y0 + 1.0, c[2] - TERRE.Z - 1.8, c[2] - TERRE.Z - 1.2, "#7A5A3A");
      for (const xx of [x - 2.2, x + 2.2]) bx(te, xx - 0.1, xx + 0.1, Y0, Y0 + 0.8, c[2] - TERRE.Z - 1.7, c[2] - TERRE.Z - 1.3, "#4A3A2A");
    }
    arbre(v, c[0] - TERRE.X - 2.5, Y0, c[2] - TERRE.Z - 0.5, 10, "#4E8A40", 333);
    arbre(v, c[0] + TERRE.X + 2.5, Y0, c[2] - TERRE.Z + 2, 9, "#B04A8A", 334);
  }

  // ---------------------------------------------------------------- petit club : terrain synthétique, main courante, petite tribune, pylônes, club-house
  {
    const c = CLUB.c;
    fl(te, c[0] - CLUB.X - 4, c[0] + CLUB.X + 4, c[2] - CLUB.Z - 4, c[2] + CLUB.Z + 4, Y0 + 0.015, "#3E8A4A");
    pelouse(te, c[0], c[2], CLUB.X, CLUB.Z, Y0, ["#4AA452", "#42984A"], "#F4F4EC", 12);
    for (const sg of [-1, 1]) cage(te, fi, sg, c[0] + sg * CLUB.X, c[2], 3.4, 2.5, 1.5, Y0, "#F4F4F0", "#E4E6EA");
    for (const sz of [-1, 1]) bx(te, c[0] - CLUB.X - 3, c[0] + CLUB.X + 3, Y0 + 0.95, Y0 + 1.07, c[2] + sz * (CLUB.Z + 2.8) - 0.06, c[2] + sz * (CLUB.Z + 2.8) + 0.06, "#D8D8DC");
    for (let x = c[0] - CLUB.X - 3; x <= c[0] + CLUB.X + 3; x += 3) for (const sz of [-1, 1]) bx(te, x - 0.06, x + 0.06, Y0, Y0 + 0.95, c[2] + sz * (CLUB.Z + 2.8) - 0.06, c[2] + sz * (CLUB.Z + 2.8) + 0.06, "#B8B8BC");
    grillage(fi, [c[0] - CLUB.X - 4, c[2] + CLUB.Z + 4], [c[0] + CLUB.X + 4, c[2] + CLUB.Z + 4], Y0, 4.5, "#5A6068", "#8A9098");
    const zt = c[2] - CLUB.Z - 3.5;
    for (let i = 0; i < 5; i++) {
      bx(m, c[0] - 14, c[0] + 14, Y0 - 1, Y0 + 0.7 + i * 0.6, zt - 1.1 - i * 1.1, zt - i * 1.1, "#A8A49C");
      bx(d, c[0] - 13.6, c[0] + 13.6, Y0 + 0.7 + i * 0.6, Y0 + 0.92 + i * 0.6, zt - 0.95 - i * 1.1, zt - 0.2 - i * 1.1, i % 2 ? "#1E1E22" : "#F2F2F2");
    }
    bx(m, c[0] - 14.5, c[0] + 14.5, Y0 - 1, Y0 + 7.4, zt - 6.9, zt - 6.3, "#9A968E");
    bx(t, c[0] - 14.8, c[0] + 14.8, Y0 + 7.4, Y0 + 7.7, zt - 7.0, zt + 0.4, "#E8E8E4");
    for (const x of [-14, -5, 5, 14]) bx(d, c[0] + x - 0.15, c[0] + x + 0.15, Y0, Y0 + 7.4, zt + 0.1, zt + 0.4, "#6A6A70");
    for (const [x, z] of [[-CLUB.X - 5, -CLUB.Z - 5], [CLUB.X + 5, -CLUB.Z - 5], [-CLUB.X - 5, CLUB.Z + 6], [CLUB.X + 5, CLUB.Z + 6]]) {
      d.cylindre([c[0] + x, Y0, c[2] + z], 0.32, 18, "#6A6E78", 6, 0.24);
      bx(d, c[0] + x - 1.8, c[0] + x + 1.8, Y0 + 17.5, Y0 + 19.0, c[2] + z - 0.3, c[2] + z + 0.3, "#4A4E58");
    }
    maison(m, t, d, c[0] + 17, c[0] + 27, c[2] - CLUB.Z - 2.5, 6.5, Y0, 4.4, 811, true);
  }

  // ---------------------------------------------------------------- port : jetée, bollards, lampadaires, gare maritime
  {
    bx(po, JETEE.x0, JETEE.x1, -4, Y0, JETEE.z0 - 1, JETEE.z1, "#9A948A");
    fl(po, JETEE.x0, JETEE.x1, JETEE.z0 - 1, JETEE.z1, Y0 + 0.01, "#C4BEB2");
    for (let z = JETEE.z0; z < JETEE.z1; z += 6) fl(po, JETEE.x0, JETEE.x1, z, z + 0.12, Y0 + 0.02, "#A8A296");
    fl(po, JETEE.x1 - 0.7, JETEE.x1 - 0.4, JETEE.z0, JETEE.z1, Y0 + 0.03, "#E8C840");
    for (let z = JETEE.z0 + 4; z < JETEE.z1; z += 9) {
      po.cylindre([JETEE.x1 - 0.5, Y0, z], 0.28, 0.7, "#2A2E34", 8);
      po.cylindre([JETEE.x0 + 0.5, Y0, z + 4], 0.28, 0.7, "#2A2E34", 8);
    }
    for (let z = JETEE.z0 + 8; z < JETEE.z1; z += 18) {
      po.cylindre([JETEE.x0 + 1.2, Y0, z], 0.12, 6, "#3A3E44", 6);
      bx(po, JETEE.x0 + 0.8, JETEE.x0 + 1.9, Y0 + 6, Y0 + 6.4, z - 0.3, z + 0.3, "#F2E6B8");
    }
    bx(po, JETEE.x0, JETEE.x1, Y0, Y0 + 1.1, JETEE.z1 - 0.6, JETEE.z1, "#B8B2A6");
    // gare maritime (blanche, toit de tuiles) au fond du port
    maison(m, t, d, 48, 64, 15.4, 8, Y0, 6.4, 905, false);
    maison(m, t, d, 64.5, 82, 15.4, 8, Y0, 5.0, 906, true);
    // passerelle vers le ferry
    bx(po, JETEE.x1, FERRY.x - FERRY.l, Y0 + 0.3, Y0 + 0.45, 59.2, 61.2, "#8A8E96");
    for (const zz of [59.2, 61.2]) bx(po, JETEE.x1, FERRY.x - FERRY.l, Y0 + 1.3, Y0 + 1.38, zz - 0.04, zz + 0.04, "#C8CCD2");
  }

  return {
    terre: s.construire(), mer: mer.construire(), rive: ri.construire(), maisons: m.construire(), toits: t.construire(), details: d.construire(), veg: v.construire(),
    promenade: pr.construire(), terrains: te.construire(), filet: fi.construire(), port: po.construire(), fam: fa.construire(), famInt: fin.construire(),
  };
}

// =============================================================================== Ferry (repère local : centre au niveau de l'eau, proue vers +z)
export type ZonesFerry = { coque: G3; superstructure: G3 };
function construireFerry(): ZonesFerry {
  const c = new Batisseur(false);
  const s = new Batisseur(false);
  const L = FERRY.z1 - FERRY.z0;
  const l = FERRY.l;
  bx(c, -l, l, -0.6, 3.9, -L / 2, L / 2 - 4, "#F4F4F2");
  bx(c, -l + 1.2, l - 1.2, -0.6, 3.9, L / 2 - 4, L / 2 - 1, "#F2F2F0");
  bx(c, -l + 3, l - 3, -0.4, 3.9, L / 2 - 1, L / 2 + 1.5, "#F0F0EE");
  bx(c, -l - 0.02, l + 0.02, -0.6, 0.9, -L / 2, L / 2 - 4, "#1E3E6A");
  bx(c, -l - 0.03, l + 0.03, 2.3, 2.75, -L / 2, L / 2 - 4, "#2A6AB0");
  bx(c, -l + 1.18, l - 1.18, 2.3, 2.75, L / 2 - 4, L / 2 - 1, "#2A6AB0");
  bx(c, -l - 0.04, -l + 0.2, 1.0, 3.2, -7.2, -4.8, "#2A3442");
  for (let z = -L / 2 + 1; z < L / 2 - 4; z += 2) bx(c, -l - 0.05, l + 0.05, 3.05, 3.35, z, z + 1.1, "#2A3442");
  bx(s, -l + 0.8, l - 0.8, 3.9, 6.6, -L / 2 + 4, L / 2 - 10, "#F6F6F4");
  bx(s, -l + 0.75, l - 0.75, 4.7, 5.6, -L / 2 + 5, L / 2 - 11, "#2A3442");
  bx(s, -l + 2, l - 2, 6.6, 8.8, -L / 2 + 10, L / 2 - 16, "#F6F6F4");
  bx(s, -l + 1.95, l - 1.95, 7.3, 8.1, L / 2 - 20, L / 2 - 15.9, "#2A3442");
  bx(s, -l + 1.6, l - 1.6, 8.8, 9.1, -L / 2 + 9, L / 2 - 15, "#E0E0DC");
  bx(s, -1.3, 1.3, 9.1, 12.6, -L / 2 + 13, -L / 2 + 16.5, "#2A6AB0");
  bx(s, -1.32, 1.32, 11.2, 11.8, -L / 2 + 12.98, -L / 2 + 16.52, "#F4F4F2");
  bx(s, -1.32, 1.32, 12.3, 12.6, -L / 2 + 12.98, -L / 2 + 16.52, "#1A1A1E");
  s.cylindre([0, 8.8, L / 2 - 17.5], 0.1, 5.5, "#D8D8D8", 6);
  for (const sx of [-1, 1]) for (const z of [-12, -2, 8]) {
    bx(s, sx * (l - 0.5) - 0.6, sx * (l - 0.5) + 0.6, 6.7, 7.5, z - 1.8, z + 1.8, "#E8782E");
    bx(s, sx * (l - 0.5) - 0.05, sx * (l - 0.5) + 0.05, 7.5, 8.2, z - 1.9, z - 1.7, "#8A8A90");
  }
  for (const sx of [-1, 1]) {
    bx(s, sx * (l - 0.05) - 0.04, sx * (l - 0.05) + 0.04, 4.6, 4.68, -L / 2, L / 2 - 4, "#C8CCD2");
    for (let z = -L / 2; z < L / 2 - 4; z += 1.2) bx(s, sx * (l - 0.05) - 0.03, sx * (l - 0.05) + 0.03, 3.9, 4.6, z - 0.03, z + 0.03, "#C8CCD2");
  }
  return { coque: c.construire(), superstructure: s.construire() };
}

// =============================================================================== M : l'intérieur de la maison familiale
export type ZonesMaison = { sol: G3; murs: G3; mobilier: G3 };
export const TABLE_M = { x: 2.6, z: 1.6, l: 4.4, p: 2.8, h: 1.5 };
export const TV = { x: -9.0, z: -2.0, y: 1.9 };
export const CANAPE = { x: -4.4, z: -2.0, h: 1.15 };
export const CUISINIERE = { x: 8.6, z: -5.6 };
function construireMaison(): ZonesMaison {
  const s = new Batisseur(true);
  const m = new Batisseur(true);
  const o = new Batisseur(true);
  for (let i = -10; i < 10; i++) for (let j = -8; j < 7; j++) fl(s, i * 1.0, i * 1.0 + 1.0, j, j + 1, 0, (i + j) % 2 ? "#B86A48" : "#A85E40");
  fl(s, -8.2, -2.0, -4.6, 0.6, 0.02, "#2E5A8A");
  for (let i = 0; i < 6; i++) fl(s, -8.0 + i, -7.6 + i, -4.4, 0.4, 0.025, "#E8D8B0");
  const blanc = "#F2F0E8";
  bx(m, -10.4, 10.4, 0, 7.0, -8.4, -8.0, blanc);
  bx(m, -10.4, -10.0, 0, 7.0, -8.4, 7.0, blanc);
  bx(m, 10.0, 10.4, 0, 7.0, -8.4, 7.0, blanc);
  bx(m, -10.4, 10.4, 7.0, 7.3, -8.4, 7.0, "#E6E0D2");
  // frise d'azulejos bleus et blancs (motif géométrique sans texte)
  for (const [x0, x1, z0, z1, ax] of [[-10.0, 10.0, -8.02, -7.96, 0], [-10.0, -9.94, -8.0, 7.0, 1], [9.94, 10.0, -8.0, 7.0, 1]] as Array<[number, number, number, number, number]>) {
    const n = Math.round((ax ? z1 - z0 : x1 - x0) / 0.5);
    for (let i = 0; i < n; i++)
      for (let j = 0; j < 3; j++) {
        const c = (i + j) % 2 ? "#2E5EA8" : "#E8EEF4";
        if (ax) bx(m, x0, x1, 0.2 + j * 0.45, 0.62 + j * 0.45, z0 + i * 0.5, z0 + i * 0.5 + 0.46, c);
        else bx(m, x0 + i * 0.5, x0 + i * 0.5 + 0.46, 0.2 + j * 0.45, 0.62 + j * 0.45, z0, z1, c);
      }
  }
  // porte d'entrée (ouverte sur le dehors lumineux, dessiné par le Decor) et fenêtre
  bx(m, 3.6, 3.8, 0, 4.2, -8.1, -7.8, "#5A3A24");
  bx(m, 5.6, 5.8, 0, 4.2, -8.1, -7.8, "#5A3A24");
  bx(m, 3.6, 5.8, 4.0, 4.2, -8.1, -7.8, "#5A3A24");
  bx(m, -4.6, -1.4, 2.6, 2.75, -8.1, -7.8, "#55545A");
  bx(m, -4.6, -1.4, 5.0, 5.15, -8.1, -7.8, "#55545A");
  for (const x of [-4.6, -3.0, -1.4]) bx(m, x - 0.07, x + 0.07, 2.6, 5.15, -8.1, -7.8, "#55545A");
  // coin télévision : meuble bas, poste cathodique (écran dessiné par le Decor), antenne, canapé, tapis
  bx(o, TV.x - 0.6, TV.x + 0.6, 0, 1.0, TV.z - 1.5, TV.z + 1.5, "#7A5230");
  bx(o, TV.x - 0.55, TV.x + 0.55, 1.0, 2.9, TV.z - 1.0, TV.z + 1.0, "#3A3A3E");
  bx(o, TV.x + 0.55, TV.x + 0.62, 1.12, 2.78, TV.z - 0.88, TV.z + 0.88, "#1A1A1E");
  for (const sz of [-1, 1]) o.boite([TV.x, 3.4, TV.z + sz * 0.4], [0.04, 1.1, 0.04], "#8A8A90", [sz * 0.5, 0, 0]);
  bx(o, CANAPE.x - 0.4, CANAPE.x + 1.1, 0, 1.0, CANAPE.z - 2.4, CANAPE.z + 2.4, "#8A3A2E");
  bx(o, CANAPE.x + 0.7, CANAPE.x + 1.3, 1.0, 2.4, CANAPE.z - 2.4, CANAPE.z + 2.4, "#8A3A2E");
  for (const sz of [-1, 1]) bx(o, CANAPE.x - 0.4, CANAPE.x + 1.3, 1.0, 1.6, CANAPE.z + sz * 2.4 - 0.3, CANAPE.z + sz * 2.4, "#7A3228");
  bx(o, CANAPE.x - 0.35, CANAPE.x + 0.7, 1.0, 1.12, CANAPE.z - 2.1, CANAPE.z + 2.1, "#9A4638");
  // cuisine : plan de travail, cuisinière, évier, étagère d'assiettes
  bx(o, 8.6, 10.0, 0, 1.6, -7.9, -0.6, "#E8E2D4");
  bx(o, 8.5, 10.0, 1.6, 1.72, -8.0, -0.5, "#A8743E");
  bx(o, CUISINIERE.x - 0.1, 10.0, 0, 1.75, CUISINIERE.z - 0.9, CUISINIERE.z + 0.9, "#D8D8D4");
  bx(o, CUISINIERE.x - 0.12, CUISINIERE.x + 0.8, 0.3, 1.2, CUISINIERE.z - 0.7, CUISINIERE.z + 0.7, "#2A2A2E");
  o.cylindre([CUISINIERE.x + 0.7, 1.75, CUISINIERE.z], 0.45, 0.6, "#8A8E96", 10);
  bx(o, 8.7, 9.9, 1.55, 1.74, -3.8, -2.6, "#9AA4AE");
  bx(o, 8.9, 10.0, 4.0, 4.1, -7.8, -2.0, "#A8743E");
  for (let i = 0; i < 7; i++) o.cylindre([9.4, 4.1, -7.4 + i * 0.75], 0.3, 0.06, i % 2 ? "#E8EEF4" : "#2E5EA8", 10);
  // table et chaises
  const { x, z, l, p, h } = TABLE_M;
  bx(o, x - l / 2, x + l / 2, h - 0.15, h, z - p / 2, z + p / 2, "#A8743E");
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) bx(o, x + dx * (l / 2 - 0.3) - 0.12, x + dx * (l / 2 - 0.3) + 0.12, 0, h - 0.15, z + dz * (p / 2 - 0.3) - 0.12, z + dz * (p / 2 - 0.3) + 0.12, "#7A5230");
  fl(o, x - l / 2 + 0.2, x + l / 2 - 0.2, z - p / 2 + 0.2, z + p / 2 - 0.2, h + 0.005, "#F2EEE2");
  for (const [cx, cz] of [[x - 1.2, z - 2.0], [x + 1.2, z - 2.0], [x + 1.0, z + 2.0]]) {
    bx(o, cx - 0.5, cx + 0.5, 0.9, 1.02, cz - 0.5, cz + 0.5, "#7A5230");
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) bx(o, cx + dx * 0.42 - 0.05, cx + dx * 0.42 + 0.05, 0, 0.9, cz + dz * 0.42 - 0.05, cz + dz * 0.42 + 0.05, "#6A4428");
  }
  // un crucifix de bois simple et une petite photo encadrée vide (aucun visage)
  bx(o, -0.1, 0.1, 4.2, 5.4, -7.98, -7.9, "#6A4428");
  bx(o, -0.4, 0.4, 4.9, 5.1, -7.98, -7.9, "#6A4428");
  bx(o, 1.6, 2.6, 4.2, 5.0, -7.98, -7.92, "#C9A46A");
  bx(o, 1.7, 2.5, 4.3, 4.9, -7.92, -7.9, "#8AA0B8");
  return { sol: s.construire(), murs: m.construire(), mobilier: o.construire() };
}

// =============================================================================== V : local du matériel d'un club de jeunes
export type ZonesVest = { sol: G3; murs: G3; mobilier: G3 };
function construireVest(): ZonesVest {
  const s = new Batisseur(true);
  const m = new Batisseur(true);
  const o = new Batisseur(true);
  for (let i = -9; i < 9; i++) for (let j = -7; j < 7; j++) fl(s, i, i + 1, j, j + 1, 0, (i * 3 + j * 7) % 5 ? "#8E8E88" : "#86867F");
  fl(s, -0.3, 0.3, -0.3, 0.3, 0.01, "#4A4A4E");
  bx(m, -9.4, 9.4, 0, 6.6, -7.4, -7.0, "#B8D0B8");
  bx(m, -9.4, -9.0, 0, 6.6, -7.4, 7.0, "#B8D0B8");
  bx(m, 9.0, 9.4, 0, 6.6, -7.4, -2.0, "#B8D0B8");
  bx(m, 9.0, 9.4, 0, 6.6, 1.6, 7.0, "#B8D0B8");
  bx(m, 9.0, 9.4, 4.4, 6.6, -2.0, 1.6, "#B8D0B8");
  bx(m, -9.0, 9.0, 0, 1.6, -7.02, -6.96, "#5E8A64");
  bx(m, -8.96, -8.9, 0, 1.6, -7.0, 7.0, "#5E8A64");
  bx(m, -9.4, 9.4, 6.6, 6.9, -7.4, 7.0, "#D8D8D2");
  bx(m, -6, -2, 4.6, 5.8, -7.05, -6.98, "#DDEEFF");
  // bancs le long des murs, patères et maillots génériques (unis, sans numéro)
  bx(o, -8.6, 8.6, 1.0, 1.18, -6.9, -5.6, "#A8743E");
  for (const x of [-8, 0, 8]) bx(o, x - 0.1, x + 0.1, 0, 1.0, -6.6, -5.9, "#6A4428");
  bx(o, -8.9, -7.6, 1.0, 1.18, -4, 5, "#A8743E");
  bx(o, -8.9, -8.8, 3.6, 3.75, -6.9, 6.0, "#6A4428");
  for (let i = 0; i < 9; i++) {
    const x = -7.6 + i * 1.8;
    bx(o, x - 0.05, x + 0.05, 3.5, 3.9, -6.98, -6.6, "#8A8A90");
    bx(o, x - 0.6, x + 0.6, 2.2, 3.5, -6.9, -6.75, i % 2 ? "#1E1E22" : "#F2F2F2");
    bx(o, x - 0.85, x + 0.85, 3.1, 3.5, -6.9, -6.75, i % 2 ? "#1E1E22" : "#F2F2F2");
  }
  // étagères : plots orange, piles de chasubles, sacs
  bx(o, 6.0, 8.8, 0, 4.4, -6.9, -5.6, "#7A5A3A");
  for (const y of [1.4, 2.8, 4.2]) bx(o, 6.0, 8.8, y, y + 0.1, -6.9, -5.6, "#9A7A54");
  for (let i = 0; i < 6; i++) o.cone([6.4 + i * 0.42, 1.5, -6.2], 0.2, 0.55, "#E8782E", 8);
  for (let i = 0; i < 3; i++) bx(o, 6.3 + i * 0.85, 6.9 + i * 0.85, 2.9, 3.3, -6.6, -5.8, ["#E8E040", "#40A8E8", "#E84060"][i]);
  for (const [x, z, c] of [[-6, 4.2, "#2A3A5A"], [-4.5, 5.0, "#3A3A40"], [4.5, 5.2, "#2A3A5A"]] as Array<[number, number, string]>) {
    bx(o, x - 0.9, x + 0.9, 0, 0.8, z - 0.45, z + 0.45, c);
    bx(o, x - 0.5, x + 0.5, 0.8, 0.95, z - 0.05, z + 0.05, "#1A1A1E");
  }
  // filets de ballons accrochés au mur (ballons blancs)
  for (const x of [-4.2, -2.6]) {
    bx(o, x - 0.04, x + 0.04, 3.6, 4.4, -6.95, -6.8, "#8A8A90");
    for (let i = 0; i < 6; i++) o.boule([x + ((i % 2) - 0.5) * 0.55, 3.2 - Math.floor(i / 2) * 0.55, -6.6], [0.3, 0.3, 0.3], "#F2F2F2", 1);
  }
  return { sol: s.construire(), murs: m.construire(), mobilier: o.construire() };
}

// =============================================================================== S : survol symbolique (océan au couchant, stades, désert)
export type ZonesSym = { mer: G3; terre: G3; stades: G3; feux: G3 };
function construireSym(): ZonesSym {
  const me = new Batisseur(false);
  const te = new Batisseur(false);
  const st = new Batisseur(false);
  const fe = new Batisseur(false);
  fl(me, -400, 1400, -1500, 1500, 0, "#2A5A86");
  // l'île de départ (petite silhouette verte), des côtes, la terre d'Europe (vert-gris), puis le désert (sable)
  te.cone([-60, -2, -120], 70, 60, "#2E5A3A", 7);
  te.cone([-20, -2, -150], 45, 38, "#3A6A40", 6);
  for (let i = 0; i < 20; i++) te.boule([150 + i * 9, 0, -60 + alea(i) * 140], [30, 3 + alea(i + 2) * 4, 34], i % 2 ? "#4A6A4A" : "#557654", 0);
  fl(te, 160, 330, -500, 500, 0.4, "#4E6E4C");
  fl(te, 330, 360, -500, 500, 0.4, "#A89870");
  fl(te, 360, 1400, -500, 500, 0.4, "#D8B47A");
  for (let i = 0; i < 70; i++) te.boule([370 + alea(i * 2.1) * 900, 0, -300 + alea(i * 3.7) * 600], [28 + alea(i) * 30, 6 + alea(i + 1) * 9, 18 + alea(i + 2) * 14], i % 2 ? "#E2BC80" : "#D2A86E", 0, i);
  // silhouettes de stades (anneaux de blocs, toits, pylônes), génériques
  const stade = (cx: number, cz: number, rx: number, rz: number, h: number, coul: string, toit: string) => {
    const n = 40;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const L = (2 * Math.PI * Math.max(rx, rz)) / n + 0.6;
      st.boite([cx + Math.cos(a) * rx, h / 2, cz + Math.sin(a) * rz], [3.2, h, L], coul, [0, -a, 0]);
      st.boite([cx + Math.cos(a) * (rx - 2), h + 0.4, cz + Math.sin(a) * (rz - 2)], [6, 0.6, L], toit, [0, -a, 0]);
    }
    fl(st, cx - rx * 0.7, cx + rx * 0.7, cz - rz * 0.6, cz + rz * 0.6, 0.6, "#3E8A4A");
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      st.cylindre([cx + dx * rx * 0.85, 0, cz + dz * rz * 0.85], 0.5, h + 14, "#5A5E68", 6);
      bx(fe, cx + dx * rx * 0.85 - 2, cx + dx * rx * 0.85 + 2, h + 13.5, h + 15.5, cz + dz * rz * 0.85 - 0.5, cz + dz * rz * 0.85 + 0.5, "#FFF4D0");
    }
  };
  stade(200, -40, 24, 18, 9, "#8A3A34", "#D8D8D4");
  stade(262, 46, 22, 16, 10, "#E8E8E4", "#C8A040");
  stade(318, -70, 20, 15, 8, "#4A4E58", "#E8E8E4");
  stade(520, -10, 30, 22, 13, "#F2EEE6", "#F2C230");
  // tours modernes du désert (blocs)
  for (let i = 0; i < 9; i++) bx(st, 600 + i * 14, 612 + i * 14, 0, 20 + alea(i) * 40, -120 - alea(i + 3) * 30, -108 - alea(i + 3) * 30, i % 2 ? "#C8B89A" : "#A8B4C0");
  return { mer: me.construire(), terre: te.construire(), stades: st.construire(), feux: fe.construire() };
}

// =============================================================================== mémo de module
const cache: Record<string, unknown> = {};
const une = <T>(cle: string, f: () => T): T => (cache[cle] ??= f()) as T;
export const ile = () => une("B", construireIle);
export const ferry = () => une("F", construireFerry);
export const maisonFam = () => une("M", construireMaison);
export const vestiaire = () => une("V", construireVest);
export const survol = () => une("S", construireSym);

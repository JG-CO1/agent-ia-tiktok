/**
 * Lieu « lisbonne » (vidéo Ronaldo) — briques de football (copie adaptée du lieu « stade » de la vidéo Messi) : pelouse rayée et lignes,
 * cages et filets, grand stade générique (bol « rectangle à coins arrondis », AUCUN lettrage, aucune reproduction) paramétré par une palette,
 * avec une bouche de tunnel facultative ; géométrie fixe fusionnée par zones teintées.
 *   Repère : pelouse dans le plan y = 0, longueur le long de x (lignes de but en x = ±48), largeur le long de z (touches en z = ±31).
 *   Cages en x = ±48 (poteaux en z = ±5,5, barre à y = 4,4, filet jusqu'à x = ±51). Un adulte (échelle 1) mesure ≈ 3,2 unités.
 *   Tribunes : 24 rangs en anneau « rectangle à coins arrondis » (demi-axes 54 × 37 au premier rang, +2 par rang, +1,15 de haut par rang),
 *   anneau grenat au rang 12 (balcon entre les deux étages). Rebord supérieur à y ≈ 31, projecteurs posés dessus, écrans géants derrière les buts.
 */
import * as THREE from "three";
import { Batisseur, type V3 } from "../../../../geo";
import { alea } from "./outils";

const PI = Math.PI;

export const LONG_X = 48;
export const LARG_Z = 31;
export const BUT_Z = 5.5;
export const BUT_Y = 4.4;
export const BUT_P = 3;
export const NB_RANGS = 24;
export const RANG_BALCON = 12;
export const HX0 = 54;
export const HZ0 = 37;
export const RC0 = 16;
export const DR = 2.0;
export const DY = 1.15;
export const rangY = (i: number) => 0.7 + DY * (i + 1) + (i >= RANG_BALCON ? 1.6 : 0);
export const HX_EXT = HX0 + DR * NB_RANGS;
export const HZ_EXT = HZ0 + DR * NB_RANGS;
export const REBORD_Y = rangY(NB_RANGS - 1) + 2.2;
/** Écrans géants (centre) derrière chaque but, face au terrain. */
export const ECRAN_W = 34;
export const ECRAN_H = 13.8;
export const ECRANS: Array<{ p: V3; ry: number }> = [
  { p: [HX_EXT - 1.0, REBORD_Y + 8.5, 0], ry: -PI / 2 },
  { p: [-HX_EXT + 1.0, REBORD_Y + 8.5, 0], ry: PI / 2 },
];
/** Projecteurs sur le rebord (x, z). */
export const LAMPES: Array<[number, number]> = (() => {
  const out: Array<[number, number]> = [];
  for (const sx of [-1, 1]) for (const k of [0.25, 0.62]) out.push([sx * k * (HX_EXT - 6), -(HZ_EXT - 2)], [sx * k * (HX_EXT - 6), HZ_EXT - 2]);
  return out;
})();
export const LAMPE_Y = REBORD_Y + 5;

/** Points d'un contour « rectangle à coins arrondis » (demi-axes hx × hz, rayon de coin rc), tous les `pas` : [x, z, lacet de la tangente]. */
export function contour(hx: number, hz: number, rc: number, pas: number): Array<[number, number, number]> {
  const out: Array<[number, number, number]> = [];
  const lx = hx - rc;
  const lz = hz - rc;
  // segments : (x, z, direction) ; parcours dans le sens horaire vu de dessus (x+ puis z+)
  const tronc = (x0: number, z0: number, x1: number, z1: number) => {
    const L = Math.hypot(x1 - x0, z1 - z0);
    const n = Math.max(1, Math.round(L / pas));
    const ry = Math.atan2(-(z1 - z0), x1 - x0);
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n;
      out.push([x0 + (x1 - x0) * u, z0 + (z1 - z0) * u, ry]);
    }
  };
  const arc = (cx: number, cz: number, a0: number) => {
    const L = (PI / 2) * rc;
    const n = Math.max(2, Math.round(L / pas));
    for (let i = 0; i < n; i++) {
      const a = a0 + ((i + 0.5) / n) * (PI / 2);
      const x = cx + rc * Math.cos(a);
      const z = cz + rc * Math.sin(a);
      // tangente (sens croissant de a) : (-sin a, cos a)
      out.push([x, z, Math.atan2(-Math.cos(a), -Math.sin(a))]);
    }
  };
  tronc(-lx, -hz, lx, -hz);
  arc(lx, -lz, -PI / 2);
  tronc(hx, -lz, hx, lz);
  arc(lx, lz, 0);
  tronc(lx, hz, -lx, hz);
  arc(-lx, lz, PI / 2);
  tronc(-hx, lz, -hx, -lz);
  arc(-lx, -lz, PI);
  return out;
}

export type ZonesStade = {
  pelouse: THREE.BufferGeometry;
  gradins: THREE.BufferGeometry;
  rebord: THREE.BufferGeometry;
  cages: THREE.BufferGeometry;
  filets: THREE.BufferGeometry[];
  foule: THREE.BufferGeometry;
  foule2: THREE.BufferGeometry;
  lampes: THREE.BufferGeometry;
  ext: THREE.BufferGeometry;
  extL: THREE.BufferGeometry;
};

export type PaletteStade = {
  herbe: [string, string];
  abords: string;
  sieges: [string, string, string, string];
  contremarche: string;
  balcon: string;
  rebord: string;
  chemises: string[];
  /** panneaux unis autour du terrain (deux couleurs alternées, sans inscription) */
  panneaux: [string, string];
};
/** Grand stade vert générique de Lisbonne (sièges verts unis par zones, balcon blanc cassé, aucune inscription). */
export const PAL_VERT: PaletteStade = {
  herbe: ["#3E8E3A", "#357F33"],
  abords: "#2F6E2E",
  sieges: ["#1F8A4C", "#19753F", "#2E9C58", "#237F48"],
  contremarche: "#16201A",
  balcon: "#E4DEC6",
  rebord: "#1A241E",
  chemises: ["#1F8A4C", "#2E9C58", "#F2F2F2", "#E4DEC6", "#26262C", "#1B1B1F", "#6C6C76", "#D9C24A", "#1F8A4C", "#C9CCD2", "#3A4A3E", "#2A6A44"],
  panneaux: ["#1F8A4C", "#E4DEC6"],
};

const PEAUX = ["#8A5A3C", "#E6B98F", "#C98F66", "#6B4430", "#F0C9A8", "#A87048"];

const fl = (b: Batisseur, x0: number, x1: number, z0: number, z1: number, y: number, c: string, lum = 1) => b.quad([x0, y, z0], [x0, y, z1], [x1, y, z1], [x1, y, z0], c, lum);
function qh(b: Batisseur, p0: V3, p1: V3, p2: V3, p3: V3, c: string) {
  const ux = p1[0] - p0[0], uz = p1[2] - p0[2];
  const vx = p2[0] - p0[0], vz = p2[2] - p0[2];
  const ny = uz * vx - ux * vz;
  if (ny >= 0) b.quad(p0, p1, p2, p3, c);
  else b.quad(p0, p3, p2, p1, c);
}
function arcSol(b: Batisseur, cx: number, cz: number, R: number, a0: number, a1: number, w: number, y: number, c: string, n = 28) {
  for (let i = 0; i < n; i++) {
    const u = a0 + ((a1 - a0) * i) / n;
    const v = a0 + ((a1 - a0) * (i + 1)) / n;
    const P = (r: number, a: number): V3 => [cx + r * Math.cos(a), y, cz + r * Math.sin(a)];
    qh(b, P(R - w / 2, u), P(R + w / 2, u), P(R + w / 2, v), P(R - w / 2, v), c);
  }
}

export function construireStade(pal: PaletteStade): ZonesStade {
  const pel = new Batisseur(false);
  const gr = new Batisseur(false);
  const reb = new Batisseur(false);
  const cag = new Batisseur(false);
  const filB = [new Batisseur(false), new Batisseur(false)];
  const f1 = new Batisseur(false);
  const f2 = new Batisseur(false);
  const lam = new Batisseur(false);
  const ext = new Batisseur(false);
  const extL = new Batisseur(false);

  // ---------- Pelouse rayée, abords, lignes
  const AX = HX0 - 0.5;
  const AZ = HZ0 - 0.5;
  pel.boite([0, -0.6, 0], [AX * 2 + 4, 1.2, AZ * 2 + 4], pal.abords);
  fl(pel, -AX, AX, -AZ, AZ, 0.0, pal.abords);
  const NB = 12;
  for (let k = 0; k < NB; k++) {
    const x0 = -LONG_X - 2 + (k * (2 * LONG_X + 4)) / NB;
    const x1 = -LONG_X - 2 + ((k + 1) * (2 * LONG_X + 4)) / NB;
    fl(pel, x0, x1, -LARG_Z - 2, LARG_Z + 2, 0.01, pal.herbe[k % 2]);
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
  rect(-LONG_X, LONG_X, -LARG_Z, LARG_Z);
  fl(pel, -w / 2, w / 2, -LARG_Z, LARG_Z, yl, L);
  arcSol(pel, 0, 0, 8.4, 0, 2 * PI, w, yl, L, 48);
  pel.disque([0, yl + 0.005, 0], 0.4, L, 12);
  for (const s of [-1, 1]) {
    const xb = s * LONG_X;
    rect(Math.min(xb, xb - s * 15), Math.max(xb, xb - s * 15), -18.5, 18.5);
    rect(Math.min(xb, xb - s * 5), Math.max(xb, xb - s * 5), -8.5, 8.5);
    pel.disque([xb - s * 10, yl + 0.005, 0], 0.35, L, 10);
    const th = Math.acos(5 / 8.4);
    if (s > 0) arcSol(pel, xb - 10, 0, 8.4, PI - th, PI + th, w, yl, L, 16);
    else arcSol(pel, xb + 10, 0, 8.4, -th, th, w, yl, L, 16);
    // poteaux de corner (petits fanions génériques jaunes)
    for (const sz of [-1, 1]) {
      pel.boite([xb, 1.1, sz * LARG_Z], [0.1, 2.2, 0.1], "#EDEDED");
      pel.boite([xb - s * 0.32, 1.95, sz * LARG_Z], [0.6, 0.45, 0.04], pal.panneaux[1]);
    }
  }
  // panneaux publicitaires vierges autour du terrain (bandes unies, sans inscription)
  for (const sz of [-1, 1]) {
    for (let k = -5; k < 5; k++) {
      const x0 = k * 9.6 + 0.2;
      pel.boite([x0 + 4.6, 0.55, sz * (LARG_Z + 4.5)], [9.2, 1.1, 0.3], pal.panneaux[k % 2]);
    }
  }
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) pel.boite([sx * (LONG_X + 5), 0.55, sz * 15], [0.3, 1.1, 18], pal.panneaux[0]);
  }
  // bancs de touche (abris bas, sans inscription)
  for (const sx of [-1, 1]) {
    pel.boite([sx * 10, 0.9, LARG_Z + 7.2], [9, 1.8, 2.2], "#2A2F3D");
    pel.boite([sx * 10, 1.95, LARG_Z + 6.6], [9.4, 0.15, 3.4], "#BFD6F0");
  }

  // ---------- Tribunes
  for (let i = 0; i < NB_RANGS; i++) {
    const hx = HX0 + DR * i + DR / 2;
    const hz = HZ0 + DR * i + DR / 2;
    const rc = RC0 + DR * i + DR / 2;
    const y = rangY(i);
    const pts = contour(hx, hz, rc, 3.2);
    const balcon = i === RANG_BALCON;
    for (let j = 0; j < pts.length; j++) {
      const [x, z, ry] = pts[j];
      const secteur = Math.floor(j / Math.max(1, pts.length / 16));
      const haut = i > RANG_BALCON;
      const cS = balcon ? pal.balcon : haut ? pal.sieges[2 + (secteur % 2)] : pal.sieges[secteur % 2];
      gr.boite([x, y / 2, z], [3.6, y, DR + 0.05], pal.contremarche, [0, ry, 0]);
      gr.boite([x, y + 0.04, z], [3.6, 0.1, DR + 0.06], cS, [0, ry, 0]);
      if (balcon) gr.boite([x, y + 0.9, z], [3.6, 1.6, DR + 0.02], pal.balcon, [0, ry, 0]);
    }
  }
  // rebord supérieur et mur extérieur
  {
    const pts = contour(HX_EXT + 0.6, HZ_EXT + 0.6, RC0 + DR * NB_RANGS + 0.6, 3.4);
    for (const [x, z, ry] of pts) {
      reb.boite([x, REBORD_Y / 2, z], [3.8, REBORD_Y, 1.4], pal.rebord, [0, ry, 0]);
      reb.boite([x, REBORD_Y + 0.15, z], [3.8, 0.3, 1.6], pal.balcon, [0, ry, 0]);
    }
  }
  // écrans géants : coque + pieds (les faces sont dessinées dans le décor)
  for (const s of ECRANS) {
    reb.dans(s.p, s.ry, () => {
      reb.boite([0, 0, -0.6], [ECRAN_W + 1.4, ECRAN_H + 1.4, 1.0], "#0E1018");
      reb.boite([-ECRAN_W / 3, -ECRAN_H / 2 - 4, -0.8], [0.8, 8, 0.8], "#2A2F3D");
      reb.boite([ECRAN_W / 3, -ECRAN_H / 2 - 4, -0.8], [0.8, 8, 0.8], "#2A2F3D");
    });
  }
  // projecteurs : rampes lumineuses sur mâts courts (la face émissive est une zone à part)
  for (const [x, z] of LAMPES) {
    const sz = Math.sign(z);
    reb.boite([x, REBORD_Y + 2.5, z + sz * 0.4], [0.6, 5, 0.6], "#2A2F3D");
    reb.boite([x, LAMPE_Y + 0.9, z + sz * 0.7], [9.4, 2.6, 0.6], "#20242F");
    lam.boite([x, LAMPE_Y + 0.9, z + sz * 0.2], [8.8, 2.1, 0.3], "#FFF6DE");
  }

  // ---------- Cages : poteaux, barre, filets (fines lanières)
  for (const s of [-1, 1]) {
    const xb = s * LONG_X;
    const xf = s * (LONG_X + BUT_P);
    const fil = filB[s < 0 ? 0 : 1];
    for (const z of [-BUT_Z, BUT_Z]) cag.boite([xb, BUT_Y / 2, z], [0.3, BUT_Y, 0.3], "#F4F4F4");
    cag.boite([xb, BUT_Y, 0], [0.3, 0.3, 2 * BUT_Z + 0.3], "#F4F4F4");
    for (const z of [-BUT_Z, BUT_Z]) cag.boite([(xb + xf) / 2, 0.08, z], [BUT_P, 0.12, 0.12], "#D9D9D9");
    cag.boite([xf, 0.08, 0], [0.12, 0.12, 2 * BUT_Z], "#D9D9D9");
    // filet : toit incliné, fond et côtés (lanières fines)
    const NETC = "#E6E8EC";
    const ep = 0.05;
    for (let k = 0; k <= 12; k++) {
      const z = -BUT_Z + (k * 2 * BUT_Z) / 12;
      fil.boite([xf, BUT_Y * 0.4, z], [ep, BUT_Y * 0.8, ep], NETC);
      // toit : de la barre (y = BUT_Y) au fond (y = BUT_Y * 0.8)
      const lt = Math.hypot(BUT_P, BUT_Y * 0.2);
      fil.boite([(xb + xf) / 2, BUT_Y * 0.9, z], [lt, ep, ep], NETC, [0, 0, -s * Math.atan2(BUT_Y * 0.2, BUT_P)]);
    }
    for (let k = 0; k <= 6; k++) {
      const y = (k * BUT_Y * 0.8) / 6;
      fil.boite([xf, y, 0], [ep, ep, 2 * BUT_Z], NETC);
    }
    for (let k = 0; k <= 4; k++) {
      const x = xb + ((xf - xb) * k) / 4;
      fil.boite([x, BUT_Y - (BUT_Y * 0.2 * k) / 4, 0], [ep, ep, 2 * BUT_Z], NETC);
      for (const z of [-BUT_Z, BUT_Z]) fil.boite([x, (BUT_Y - (BUT_Y * 0.2 * k) / 4) / 2, z], [ep, BUT_Y - (BUT_Y * 0.2 * k) / 4, ep], NETC);
    }
    for (let k = 0; k <= 5; k++) {
      const y = (k * BUT_Y * 0.8) / 5;
      for (const z of [-BUT_Z, BUT_Z]) fil.boite([(xb + xf) / 2, y, z], [BUT_P, ep, ep], NETC);
    }
  }

  // ---------- Foule : assise (f1) et debout bras levés (f2)
  let idx = 0;
  for (let i = 0; i < NB_RANGS; i++) {
    if (i === RANG_BALCON) continue;
    const haut = i > RANG_BALCON;
    const hx = HX0 + DR * i + DR * 0.62;
    const hz = HZ0 + DR * i + DR * 0.62;
    const rc = RC0 + DR * i + DR * 0.62;
    const y = rangY(i) + 0.08;
    const pts = contour(hx, hz, rc, haut ? 2.1 : 1.75);
    for (const [x0, z0, ry] of pts) {
      idx++;
      if (idx % 23 === 0) continue;
      if (alea(idx * 0.77) < 0.07) continue;
      const jx = (alea(idx * 1.3) - 0.5) * 0.5;
      const x = x0 + Math.cos(ry) * jx;
      const z = z0 - Math.sin(ry) * jx;
      const c = pal.chemises[Math.floor(alea(idx * 1.7) * pal.chemises.length)];
      const p = PEAUX[Math.floor(alea(idx * 2.3 + 5) * PEAUX.length)];
      if (haut) {
        f1.boite([x, y + 0.7, z], [1.0, 1.4, 0.8], c, [0, ry, 0]);
        f1.boite([x, y + 1.6, z], [0.62, 0.5, 0.62], p, [0, ry, 0]);
        const dy = 0.35;
        f2.boite([x, y + 0.7 + dy, z], [1.0, 1.4, 0.8], c, [0, ry, 0]);
        f2.boite([x, y + 1.6 + dy, z], [0.62, 0.5, 0.62], p, [0, ry, 0]);
      } else {
        f1.boite([x, y + 0.62, z], [0.9, 1.2, 0.7], c, [0, ry, 0]);
        f1.boite([x, y + 1.5, z], [0.6, 0.6, 0.6], p, [0, ry, 0]);
        const dy = 0.3 + alea(idx) * 0.1;
        f2.boite([x, y + 0.62 + dy, z], [0.9, 1.2, 0.7], c, [0, ry, 0]);
        f2.boite([x, y + 1.5 + dy, z], [0.6, 0.6, 0.6], p, [0, ry, 0]);
        if (alea(idx * 5.7 + 1) < 0.6) {
          const cx = Math.cos(ry);
          const sz = -Math.sin(ry);
          f2.boite([x - cx * 0.5, y + 1.75 + dy, z - sz * 0.5], [0.2, 1.1, 0.2], p, [0, ry, 0]);
          f2.boite([x + cx * 0.5, y + 1.75 + dy, z + sz * 0.5], [0.2, 1.1, 0.2], p, [0, ry, 0]);
        }
      }
    }
  }

  // ---------- Extérieur : sol sombre, ville basse aux fenêtres éclairées (plans aériens)
  ext.boite([0, -1.5, 0], [1800, 1, 1800], "#10131C");
  for (let k = 0; k < 140; k++) {
    const a = alea(k * 3.3) * 2 * PI;
    const r = 150 + alea(k * 5.1) * 300;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    const h = 8 + alea(k * 7.7) * (r > 300 ? 60 : 26);
    const wd = 12 + alea(k * 1.9) * 18;
    const c = ["#1A1E2A", "#222736", "#2A2F3E", "#1E2331"][k % 4];
    ext.boite([x, h / 2 - 1, z], [wd, h, wd], c);
    for (let f = 0; f < 5; f++) {
      if (alea(k * 31 + f) < 0.45) continue;
      const yy = 3 + alea(k * 13 + f) * (h - 6);
      const dx = (alea(k + f * 7) - 0.5) * (wd - 4);
      extL.boite([x + dx, yy, z + wd / 2 + 0.05], [2.4, 1.6, 0.1], "#FFD890");
      extL.boite([x - wd / 2 - 0.05, yy + 1.5, z + dx], [0.1, 1.6, 2.4], "#FFD890");
    }
  }
  // lampadaires des allées autour du stade
  for (const [x, z] of contour(HX_EXT + 14, HZ_EXT + 14, RC0 + DR * NB_RANGS + 14, 16)) extL.boite([x, 4, z], [0.8, 0.8, 0.8], "#FFE2A8");

  return {
    pelouse: pel.construire(),
    gradins: gr.construire(),
    rebord: reb.construire(),
    cages: cag.construire(),
    filets: filB.map((b) => b.construire()),
    foule: f1.construire(),
    foule2: f2.construire(),
    lampes: lam.construire(),
    ext: ext.construire(),
    extL: extL.construire(),
  };
}

/**
 * Lieu « miami » (vidéo Messi, scène 6) — géométrie fixe fusionnée par zones teintées (copie adaptée du stade du lieu « stade ») :
 *   - le stade générique rose et noir de Miami (AUCUN lettrage, aucun écusson), en fer à cheval ouvert à l'ouest pour voir le couchant ;
 *   - la ville de Miami en blocs autour : océan à l'est, plage, tours pastel aux néons roses, palmiers, maisons basses ;
 *   - un second stade générique (gris bleuté, fermé) pour la Coupe du monde 2026 et les adieux à la sélection, dans une ville de nuit.
 *   Repère commun : pelouse dans le plan y = 0, longueur le long de x (lignes de but en x = ±48), largeur le long de z (touches en z = ±31).
 *   Un adulte (échelle 1) mesure ≈ 3,2 unités.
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
export const NB_RANGS = 14;
export const RANG_BALCON = 7;
export const HX0 = 54;
export const HZ0 = 37;
export const RC0 = 16;
export const DR = 2.0;
export const DY = 1.15;
export const rangY = (i: number) => 0.7 + DY * (i + 1) + (i >= RANG_BALCON ? 1.4 : 0);
export const HX_EXT = HX0 + DR * NB_RANGS;
export const HZ_EXT = HZ0 + DR * NB_RANGS;
export const REBORD_Y = rangY(NB_RANGS - 1) + 2.2;
/** Écran géant derrière le but est (face au terrain). */
export const ECRAN_W = 30;
export const ECRAN_H = 12.2;
export const ECRAN: { p: V3; ry: number } = { p: [HX_EXT - 1.0, REBORD_Y + 7.5, 0], ry: -PI / 2 };
/** Projecteurs sur le rebord (x, z). */
export const LAMPES: Array<[number, number]> = (() => {
  const out: Array<[number, number]> = [];
  for (const sx of [-1, 1]) for (const k of [0.22, 0.6]) out.push([sx * k * (HX_EXT - 6), -(HZ_EXT - 2)], [sx * k * (HX_EXT - 6), HZ_EXT - 2]);
  return out;
})();
export const LAMPE_Y = REBORD_Y + 4.5;
/** Direction du soleil couchant (ouest, bas sur l'horizon). */
export const DIR_SOLEIL: V3 = [-0.97, 0.075, 0.23];

/** Points d'un contour « rectangle à coins arrondis » (demi-axes hx × hz, rayon de coin rc), tous les `pas` : [x, z, lacet de la tangente]. */
export function contour(hx: number, hz: number, rc: number, pas: number): Array<[number, number, number]> {
  const out: Array<[number, number, number]> = [];
  const lx = hx - rc;
  const lz = hz - rc;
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
      out.push([cx + rc * Math.cos(a), cz + rc * Math.sin(a), Math.atan2(-Math.cos(a), -Math.sin(a))]);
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
};
export type ZonesVille = { sol: THREE.BufferGeometry; mer: THREE.BufferGeometry; bati: THREE.BufferGeometry; neons: THREE.BufferGeometry; fenetres: THREE.BufferGeometry; palmiers: THREE.BufferGeometry };

export type PaletteStade = {
  herbe: [string, string];
  abords: string;
  sieges: [string, string, string, string];
  contremarche: string;
  balcon: string;
  rebord: string;
  panneaux: [string, string];
  chemises: string[];
  /** fer à cheval ouvert à l'ouest */
  ouvert: boolean;
};
export const PAL_MIAMI: PaletteStade = {
  herbe: ["#4C9A40", "#438C38"],
  abords: "#3A7A34",
  sieges: ["#E2629E", "#D4558F", "#26242C", "#1E1C24"],
  contremarche: "#17151C",
  balcon: "#F08CBA",
  rebord: "#1E1B24",
  panneaux: ["#F2A3C2", "#1E1C24"],
  chemises: ["#F2A3C2", "#E86AA6", "#F7C6DA", "#1C1A20", "#26242C", "#F2F2F2", "#FFFFFF", "#E8C547", "#9FD6FF", "#2A2830", "#D94F8E", "#F4B8D0"],
  ouvert: true,
};
export const PAL_NEUTRE: PaletteStade = {
  herbe: ["#3E8E3A", "#357F33"],
  abords: "#2F6E2E",
  sieges: ["#3C465C", "#343D52", "#465270", "#3E4864"],
  contremarche: "#15171F",
  balcon: "#C9CED8",
  rebord: "#1A1D26",
  panneaux: ["#2C3854", "#C9CED8"],
  chemises: ["#86C3EC", "#9FD6FF", "#F4F4F4", "#FFFFFF", "#86C3EC", "#C8202E", "#E8C030", "#B81C28", "#F2D040", "#2A2D36", "#F4F4F4", "#86C3EC"],
  ouvert: false,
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
/** Le fer à cheval : pas de tribune à l'ouest du plan x = -X_OUVERT. */
const X_OUVERT = 40;
const ouvertOk = (pal: PaletteStade, x: number) => !pal.ouvert || x > -X_OUVERT;

export function construireStade(pal: PaletteStade): ZonesStade {
  const pel = new Batisseur(false);
  const gr = new Batisseur(false);
  const reb = new Batisseur(false);
  const cag = new Batisseur(false);
  const filB = [new Batisseur(false), new Batisseur(false)];
  const f1 = new Batisseur(false);
  const f2 = new Batisseur(false);
  const lam = new Batisseur(false);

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
    for (const sz of [-1, 1]) {
      pel.boite([xb, 1.1, sz * LARG_Z], [0.1, 2.2, 0.1], "#EDEDED");
      pel.boite([xb - s * 0.32, 1.95, sz * LARG_Z], [0.6, 0.45, 0.04], pal.panneaux[0]);
    }
  }
  // panneaux vierges autour du terrain (bandes unies, sans inscription)
  for (const sz of [-1, 1]) {
    for (let k = -5; k < 5; k++) pel.boite([k * 9.6 + 4.8, 0.55, sz * (LARG_Z + 4.5)], [9.2, 1.1, 0.3], k % 2 ? pal.panneaux[0] : pal.panneaux[1]);
  }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) pel.boite([sx * (LONG_X + 5), 0.55, sz * 15], [0.3, 1.1, 18], pal.panneaux[1]);
  for (const sx of [-1, 1]) {
    pel.boite([sx * 10, 0.9, LARG_Z + 7.2], [9, 1.8, 2.2], "#2A2F3D");
    pel.boite([sx * 10, 1.95, LARG_Z + 6.6], [9.4, 0.15, 3.4], "#D8DCE6");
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
      if (!ouvertOk(pal, x)) continue;
      const secteur = Math.floor(j / Math.max(1, pts.length / 16));
      const haut = i > RANG_BALCON;
      const cS = balcon ? pal.balcon : haut ? pal.sieges[2 + (secteur % 2)] : pal.sieges[secteur % 2];
      gr.boite([x, y / 2, z], [3.6, y, DR + 0.05], pal.contremarche, [0, ry, 0]);
      gr.boite([x, y + 0.04, z], [3.6, 0.1, DR + 0.06], cS, [0, ry, 0]);
      if (balcon) gr.boite([x, y + 0.8, z], [3.6, 1.4, DR + 0.02], pal.balcon, [0, ry, 0]);
    }
  }
  // flancs des tribunes coupées (fer à cheval)
  if (pal.ouvert) {
    for (const sz of [-1, 1]) {
      const zIn = sz * (HZ0 - 2);
      const zOut = sz * (HZ_EXT + 1);
      const hm = REBORD_Y;
      reb.boite([-X_OUVERT, hm / 2, (zIn + zOut) / 2], [1.2, hm, Math.abs(zOut - zIn)], pal.rebord);
      reb.boite([-X_OUVERT - 0.2, hm + 0.15, (zIn + zOut) / 2], [1.6, 0.3, Math.abs(zOut - zIn)], pal.balcon);
    }
  }
  // rebord supérieur et mur extérieur
  for (const [x, z, ry] of contour(HX_EXT + 0.6, HZ_EXT + 0.6, RC0 + DR * NB_RANGS + 0.6, 3.4)) {
    if (!ouvertOk(pal, x)) continue;
    reb.boite([x, REBORD_Y / 2, z], [3.8, REBORD_Y, 1.4], pal.rebord, [0, ry, 0]);
    reb.boite([x, REBORD_Y + 0.15, z], [3.8, 0.3, 1.6], pal.balcon, [0, ry, 0]);
  }
  // écran géant : coque + pieds (la face est dessinée dans le décor)
  reb.dans(ECRAN.p, ECRAN.ry, () => {
    reb.boite([0, 0, -0.6], [ECRAN_W + 1.4, ECRAN_H + 1.4, 1.0], "#0E1018");
    reb.boite([-ECRAN_W / 3, -ECRAN_H / 2 - 3.5, -0.8], [0.8, 7, 0.8], "#2A2F3D");
    reb.boite([ECRAN_W / 3, -ECRAN_H / 2 - 3.5, -0.8], [0.8, 7, 0.8], "#2A2F3D");
  });
  // projecteurs
  for (const [x, z] of LAMPES) {
    const sz = Math.sign(z);
    reb.boite([x, REBORD_Y + 2.2, z + sz * 0.4], [0.6, 4.4, 0.6], "#2A2F3D");
    reb.boite([x, LAMPE_Y + 0.9, z + sz * 0.7], [9.4, 2.6, 0.6], "#20242F");
    lam.boite([x, LAMPE_Y + 0.9, z + sz * 0.2], [8.8, 2.1, 0.3], "#FFF6DE");
  }

  // ---------- Cages et filets (fines lanières)
  for (const s of [-1, 1]) {
    const xb = s * LONG_X;
    const xf = s * (LONG_X + BUT_P);
    const fil = filB[s < 0 ? 0 : 1];
    for (const z of [-BUT_Z, BUT_Z]) cag.boite([xb, BUT_Y / 2, z], [0.3, BUT_Y, 0.3], "#F4F4F4");
    cag.boite([xb, BUT_Y, 0], [0.3, 0.3, 2 * BUT_Z + 0.3], "#F4F4F4");
    for (const z of [-BUT_Z, BUT_Z]) cag.boite([(xb + xf) / 2, 0.08, z], [BUT_P, 0.12, 0.12], "#D9D9D9");
    cag.boite([xf, 0.08, 0], [0.12, 0.12, 2 * BUT_Z], "#D9D9D9");
    const NETC = "#E6E8EC";
    const ep = 0.05;
    for (let k = 0; k <= 12; k++) {
      const z = -BUT_Z + (k * 2 * BUT_Z) / 12;
      fil.boite([xf, BUT_Y * 0.4, z], [ep, BUT_Y * 0.8, ep], NETC);
      const lt = Math.hypot(BUT_P, BUT_Y * 0.2);
      fil.boite([(xb + xf) / 2, BUT_Y * 0.9, z], [lt, ep, ep], NETC, [0, 0, -s * Math.atan2(BUT_Y * 0.2, BUT_P)]);
    }
    for (let k = 0; k <= 6; k++) fil.boite([xf, (k * BUT_Y * 0.8) / 6, 0], [ep, ep, 2 * BUT_Z], NETC);
    for (let k = 0; k <= 4; k++) {
      const x = xb + ((xf - xb) * k) / 4;
      const hh = BUT_Y - (BUT_Y * 0.2 * k) / 4;
      fil.boite([x, hh, 0], [ep, ep, 2 * BUT_Z], NETC);
      for (const z of [-BUT_Z, BUT_Z]) fil.boite([x, hh / 2, z], [ep, hh, ep], NETC);
    }
    for (let k = 0; k <= 5; k++) for (const z of [-BUT_Z, BUT_Z]) fil.boite([(xb + xf) / 2, (k * BUT_Y * 0.8) / 5, z], [BUT_P, ep, ep], NETC);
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
    for (const [x0, z0, ry] of contour(hx, hz, rc, haut ? 2.0 : 1.75)) {
      idx++;
      if (!ouvertOk(pal, x0)) continue;
      if (idx % 23 === 0 || alea(idx * 0.77) < 0.07) continue;
      const jx = (alea(idx * 1.3) - 0.5) * 0.5;
      const x = x0 + Math.cos(ry) * jx;
      const z = z0 - Math.sin(ry) * jx;
      const c = pal.chemises[Math.floor(alea(idx * 1.7) * pal.chemises.length)];
      const p = PEAUX[Math.floor(alea(idx * 2.3 + 5) * PEAUX.length)];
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

  return {
    pelouse: pel.construire(),
    gradins: gr.construire(),
    rebord: reb.construire(),
    cages: cag.construire(),
    filets: filB.map((b) => b.construire()),
    foule: f1.construire(),
    foule2: f2.construire(),
    lampes: lam.construire(),
  };
}

// ------------------------------------------------------------------ Palmier (tronc courbé en blocs, palmes en lames)
function palmier(b: Batisseur, x: number, z: number, h: number, g: number) {
  const pench = (alea(g * 3.1) - 0.5) * 0.5;
  const dir = alea(g * 7.3) * 2 * PI;
  const n = 6;
  let px = x, pz = z;
  for (let k = 0; k < n; k++) {
    const u = k / n;
    const off = pench * u * u * h * 0.35;
    px = x + Math.cos(dir) * off;
    pz = z + Math.sin(dir) * off;
    b.boite([px, (h * (k + 0.5)) / n, pz], [0.55 - u * 0.15, h / n + 0.05, 0.55 - u * 0.15], k % 2 ? "#8A6A4A" : "#7A5C40");
  }
  const top: V3 = [px, h, pz];
  b.boite(top, [0.9, 0.7, 0.9], "#5E4A32");
  const nf = 7;
  for (let f = 0; f < nf; f++) {
    const a = (f / nf) * 2 * PI + alea(g + f) * 0.4;
    const L = 3.2 + alea(g * 2 + f) * 1.2;
    const c = f % 2 ? "#2F7A46" : "#3D8C50";
    // deux lames par palme : montante puis retombante
    b.boite([top[0] + Math.cos(a) * L * 0.3, top[1] + 0.35, top[2] + Math.sin(a) * L * 0.3], [L * 0.62, 0.12, 0.8], c, [0, -a, 0.25]);
    b.boite([top[0] + Math.cos(a) * L * 0.75, top[1] - 0.35, top[2] + Math.sin(a) * L * 0.75], [L * 0.5, 0.12, 0.7], c, [0, -a, -0.55]);
  }
}

/** La ville autour du stade : « miami » (océan à l'est, plage, tours pastel et néons, palmiers) ou « nuit » (ville générique de nuit). */
export function construireVille(genre: "miami" | "nuit"): ZonesVille {
  const sol = new Batisseur(false);
  const mer = new Batisseur(false);
  const bati = new Batisseur(false);
  const neons = new Batisseur(false);
  const fen = new Batisseur(false);
  const pal = new Batisseur(false);
  if (genre === "nuit") {
    sol.boite([0, -1.5, 0], [1800, 1, 1800], "#10131C");
    for (let k = 0; k < 150; k++) {
      const a = alea(k * 3.3) * 2 * PI;
      const r = 130 + alea(k * 5.1) * 300;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      const h = 8 + alea(k * 7.7) * (r > 280 ? 60 : 26);
      const wd = 12 + alea(k * 1.9) * 18;
      bati.boite([x, h / 2 - 1, z], [wd, h, wd], ["#1A1E2A", "#222736", "#2A2F3E", "#1E2331"][k % 4]);
      for (let f = 0; f < 5; f++) {
        if (alea(k * 31 + f) < 0.45) continue;
        const yy = 3 + alea(k * 13 + f) * (h - 6);
        const dx = (alea(k + f * 7) - 0.5) * (wd - 4);
        fen.boite([x + dx, yy, z + wd / 2 + 0.05], [2.4, 1.6, 0.1], "#FFD890");
        fen.boite([x - wd / 2 - 0.05, yy + 1.5, z + dx], [0.1, 1.6, 2.4], "#FFD890");
      }
    }
    for (const [x, z] of contour(HX_EXT + 14, HZ_EXT + 14, RC0 + DR * NB_RANGS + 14, 16)) fen.boite([x, 4, z], [0.8, 0.8, 0.8], "#FFE2A8");
  } else {
    // sol (asphalte et pelouses au couchant), plage, océan
    sol.boite([-300, -1.5, 0], [1400, 1, 1800], "#4A4252");
    for (const [x, z] of contour(HX_EXT + 10, HZ_EXT + 10, RC0 + DR * NB_RANGS + 10, 3)) sol.boite([x, -0.95, z], [3.2, 0.1, 10], "#5A6E4A");
    sol.boite([300, -1.2, 0], [70, 1, 1800], "#E8C79A");
    sol.boite([268, -1.1, 0], [4, 1, 1800], "#C9AE88");
    mer.boite([700, -1.6, 0], [740, 1, 1800], "#3C3A80");
    // reflets du couchant sur l'océan (bandes claires)
    for (let k = 0; k < 40; k++) {
      const x = 345 + alea(k * 2.7) * 400;
      const z = (alea(k * 5.9) - 0.5) * 900;
      mer.boite([x, -1.05, z], [1.2, 0.05, 18 + alea(k) * 40], "#8A70B8");
    }
    // tours du front de mer (pastels), néons roses au sommet, fenêtres éclairées
    const PAST = ["#E9B9CB", "#F2D3B4", "#BCC9E6", "#D9C9EE", "#F4E2C6", "#CFE3E8", "#E7A9C0"];
    for (let k = 0; k < 64; k++) {
      const x = 170 + alea(k * 4.1) * 70;
      const z = -420 + (k / 64) * 840 + (alea(k * 2.3) - 0.5) * 10;
      const h = 30 + alea(k * 6.7) * 85;
      const wx = 12 + alea(k * 1.7) * 8;
      const wz = 10 + alea(k * 3.9) * 10;
      bati.boite([x, h / 2 - 1, z], [wx, h, wz], PAST[k % PAST.length]);
      bati.boite([x, h + 0.6, z], [wx * 0.7, 1.2, wz * 0.7], "#5A4E66");
      // balcons (bandes horizontales)
      for (let y = 6; y < h - 4; y += 6) bati.boite([x, y, z], [wx + 0.3, 0.4, wz + 0.3], "#FFFFFF", undefined, 0.92);
      neons.boite([x, h - 1.4, z], [wx + 0.4, 0.8, wz + 0.4], k % 3 ? "#FF5FA8" : "#5FE0FF");
      for (let f = 0; f < 6; f++) {
        if (alea(k * 17 + f) < 0.4) continue;
        const yy = 4 + alea(k * 11 + f) * (h - 8);
        const dz = (alea(k + f * 5) - 0.5) * (wz - 3);
        fen.boite([x - wx / 2 - 0.06, yy, z + dz], [0.1, 1.5, 2.2], "#FFD9A0");
      }
    }
    // maisons basses et immeubles moyens pastel (intérieur des terres), toits plats
    for (let k = 0; k < 170; k++) {
      const a = alea(k * 3.3) * 2 * PI;
      const r = 120 + alea(k * 5.1) * 320;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      if (x > 150) continue;
      const h = 5 + alea(k * 7.7) * (r > 300 ? 34 : 14);
      const wd = 10 + alea(k * 1.9) * 14;
      bati.boite([x, h / 2 - 1, z], [wd, h, wd * (0.8 + alea(k) * 0.5)], ["#D8A8BC", "#E8CFB0", "#B4BEDC", "#CDBBE2", "#E2D2B8", "#9FB8C8"][k % 6]);
      if (alea(k * 9.1) < 0.35) neons.boite([x, h - 0.6, z + wd / 2 + 0.06], [wd * 0.7, 0.5, 0.1], k % 2 ? "#FF5FA8" : "#FF9A4A");
      if (alea(k * 3.7) < 0.6) fen.boite([x + wd / 2 + 0.06, h * 0.5, z], [0.1, 1.4, 2.0], "#FFD9A0");
    }
    // palmiers : couronne autour du stade, promenade du front de mer, avenues
    let g = 0;
    for (const [x, z] of contour(HX_EXT + 9, HZ_EXT + 9, RC0 + DR * NB_RANGS + 9, 13)) palmier(pal, x, z, 9 + alea(++g) * 4, g);
    for (let k = 0; k < 46; k++) palmier(pal, 258 + alea(k * 3.3) * 10, -420 + k * 18.5, 10 + alea(k) * 4, 500 + k);
    for (let k = 0; k < 40; k++) {
      const x = -60 - k * 9;
      for (const sz of [-1, 1]) palmier(pal, x, sz * (HZ_EXT + 28), 8 + alea(k * 5 + sz) * 4, 900 + k * 2 + sz);
    }
  }
  return { sol: sol.construire(), mer: mer.construire(), bati: bati.construire(), neons: neons.construire(), fenetres: fen.construire(), palmiers: pal.construire() };
}

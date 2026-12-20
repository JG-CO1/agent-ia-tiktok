/**
 * « Dans cette forêt, il est interdit de parler à voix haute » (foret) — construction du décor en listes de boîtes, cylindres et plaques.
 * - `ARBRES` : la forêt (≈ 1 300 arbres placés une fois, de façon déterministe : sapins, hêtres, bouleaux, chênes), hors sentiers, ruisseau,
 *   clairière, hameau et des zones laissées libres pour les caméras ;
 * - `foretFixe(automne)` (calculé une fois par saison) : les arbres lointains, le sous-bois (fougères, buissons, champignons, rochers,
 *   troncs couchés, fleurs, touffes d'herbe), le pont de bois, le panneau sculpté, le hameau (maison de la grand-mère, jardin, clôture,
 *   portillon, terrasse, deux maisons voisines), la clairière (le banc, les racines, les grosses branches et la couronne du chêne) ;
 * - `foretVivante()` (chaque image) : les arbres proches qui ondulent au vent (et se PENCHENT en S1), la chaise à bascule, le chantier
 *   (camion, souche, tronçonneuses, rubans), les ONDES dorées à l'oreille contre l'écorce (signature), le nuage de peinture, les rais de
 *   lumière, les poussières, les feuilles qui tombent, la bruine, les lucioles, la lampe torche et son faisceau, la lueur des fenêtres.
 */
import * as THREE from "three";
import { acteurs, ambiance, chantier, croix, lampeSol, lucioles, passe, penche, rubans, type Act, type Amb, type DonneesF } from "./histoire";
import {
  ARBRE_LISIERE, BANC, BASCULE, BOULEAU, BUCHES, C, CAMION, CLOTURE_X, DEMI_TRONC, FENETRE_N, HETRE, H_BANC, MAISON, PANNEAU, PONT, PORTE_M, PORTILLON_Z, RANDO, RY_PANNEAU, R_CLAIR, SAPIN,
  SOUCHE, VOISINES, dClairiere, dSentier, lisiere, solY, xS, type V3,
} from "./monde";
import { bx, cy, face, liste, pq, rayon, type Liste } from "./objets";
import { PI, alea, pt, squelette, tr, type M4 } from "./poses";
import { RATIO_PANNEAU, texEclat, texFeuille, texHaloBlanc, texHaloOr, texHaloRouge, texHaloLuciole, texOnde, texPanneau, texRayon } from "./toile";

const nrm = (v: V3): V3 => {
  const n = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / n, v[1] / n, v[2] / n];
};
/** Direction VERS le soleil (ou la lune) selon l'ambiance. */
export const SOLEIL: Record<Amb, V3> = {
  matin: nrm([0.78, 0.42, 0.3]),
  jour: nrm([0.45, 0.82, 0.3]),
  soir: nrm([-0.8, 0.3, 0.45]),
  gris: nrm([0.2, 0.9, 0.35]),
  nuit: nrm([-0.45, 0.62, 0.55]),
  passe: nrm([0.62, 0.48, 0.55]),
  aube: nrm([0.86, 0.24, 0.3]),
};

// ================================================================== La forêt
export type TypeArbre = "sapin" | "hetre" | "bouleau" | "chene";
export type Arbre = { p: V3; q: TypeArbre; h: number; r: number; g: number };
/** Zones gardées libres (caméras, actions) : [x, z, rayon]. */
export const LIBRES: Array<[number, number, number]> = [
  [RANDO[0] + 3, RANDO[2] + 4, 4],
  [PANNEAU[0] + 2, PANNEAU[2] + 3, 3.5],
  [BOULEAU[0] - 1.5, BOULEAU[2] + 2.5, 3],
  [SAPIN[0] + 2, SAPIN[2] + 2.5, 3],
  [HETRE[0] - 2, HETRE[2] + 1, 3.2],
  [ARBRE_LISIERE[0] + 2, ARBRE_LISIERE[2] + 3, 3.5],
  [-5, 18, 3],
  [8.5, 2, 3],
  [-1.3, 26.6, 2.6],
  [-6, -20, 3],
  [6, -36, 3],
];
/** Les arbres nommés (dessinés à part, écorce en texture). */
export const NOMMES: Array<{ p: V3; q: TypeArbre; h: number; r: number }> = [
  { p: BOULEAU, q: "bouleau", h: 15, r: 0.36 },
  { p: SAPIN, q: "sapin", h: 17, r: 0.45 },
  { p: HETRE, q: "hetre", h: 18, r: 0.95 },
  { p: ARBRE_LISIERE, q: "hetre", h: 15, r: 0.62 },
];
function placer(): Arbre[] {
  const out: Arbre[] = [];
  const pas = 4.3;
  let i = 0;
  for (let gz = -150; gz < 52; gz += pas)
    for (let gx = -90; gx <= 90; gx += pas) {
      i++;
      const x = gx + (alea(i * 3 + 1) - 0.5) * pas * 0.85;
      const z = gz + (alea(i * 5 + 2) - 0.5) * pas * 0.85;
      if (z > lisiere(x) - 1) continue;
      if (dSentier(x, z) < 3.3) continue;
      if (Math.abs(x - xS(z)) < 2.4) continue;
      const dc = dClairiere(x, z);
      if (dc < R_CLAIR + 1.5) continue;
      if (NOMMES.some((n) => Math.hypot(x - n.p[0], z - n.p[2]) < 3.4)) continue;
      if (LIBRES.some(([a, b, r]) => Math.hypot(x - a, z - b) < r)) continue;
      const u = alea(i * 7 + 3);
      // plus de sapins au loin et vers le nord ; bouleaux près des sentiers ; chênes autour de la clairière
      const pres = dSentier(x, z) < 14;
      let q: TypeArbre = u < 0.34 ? "sapin" : u < 0.7 ? "hetre" : u < 0.86 ? "bouleau" : "chene";
      if (pres && u < 0.2) q = "bouleau";
      if (dc < R_CLAIR + 14 && u > 0.6) q = "chene";
      const h = (q === "sapin" ? 13 : q === "bouleau" ? 11 : q === "chene" ? 12 : 14) * (0.8 + 0.45 * alea(i * 11 + 4));
      const r = (q === "sapin" ? 0.4 : q === "bouleau" ? 0.28 : q === "chene" ? 0.62 : 0.5) * (0.8 + 0.5 * alea(i * 13 + 5));
      out.push({ p: [x, Math.min(0, solY(x, z)) - 0.05, z], q, h, r, g: i });
    }
  return out;
}
export const ARBRES: Arbre[] = placer();
/** Les arbres « vivants » (recalculés chaque image) : ceux qui se penchent en S1, ceux qui bordent la clairière, ceux du sentier proches
 * des lieux d'action. Les autres sont fixes. */
const vivant = (a: Arbre) =>
  Math.hypot(a.p[0] - RANDO[0], a.p[2] - RANDO[2]) < 13 || (dClairiere(a.p[0], a.p[2]) < R_CLAIR + 9 && dClairiere(a.p[0], a.p[2]) > 0) || (dSentier(a.p[0], a.p[2]) < 6.5 && a.p[2] < 34 && a.p[2] > -48);
const VIVANTS = ARBRES.filter(vivant);
const FIXES = ARBRES.filter((a) => !vivant(a));

const VERTS = ["#3F7A34", "#4C8A3A", "#5A9640", "#356C30", "#6AA446", "#2E6230"];
const VERTS_SAPIN = ["#2E6238", "#386E40", "#285A32", "#407846"];
const AUTOMNE = ["#D2782A", "#E0A030", "#C8502A", "#B8862E", "#E8B84A", "#9A4A22"];
const TRONC = { sapin: "#4A3524", hetre: "#7E7A70", bouleau: "#E8E6DE", chene: "#5A4632" };

/** Un arbre, dans son repère (pied au sol) ; `M` : repère (penché, oscillant) ; `aut` : couleurs d'automne. */
function arbre(L: Liste, a: Arbre, M: M4, aut: boolean, sway = 0): void {
  const { h, r, g } = a;
  const coul = (k: number) => (aut && a.q !== "sapin" ? AUTOMNE[(g + k) % AUTOMNE.length] : a.q === "sapin" ? VERTS_SAPIN[(g + k) % VERTS_SAPIN.length] : VERTS[(g + k) % VERTS.length]);
  if (a.q === "sapin") {
    cy(L, [0, h * 0.2, 0], [r * 2, h * 0.4, r * 2], TRONC.sapin, "mat", undefined, M);
    const n = 5;
    for (let i = 0; i < n; i++) {
      const y = h * (0.32 + (0.62 * i) / n);
      const w = (1 - i / n) * h * 0.36 + 0.6;
      const s = sway * (0.3 + i / n);
      bx(L, [s * 0.4, y, 0], [w, h * 0.17, w], coul(i), "mat", [0, alea(g + i) * PI + s * 0.05, s * 0.04], M);
    }
    bx(L, [sway * 0.4, h * 0.97, 0], [0.5, h * 0.12, 0.5], coul(9), "mat", [0, 0.6, 0], M);
    return;
  }
  const bou = a.q === "bouleau";
  const che = a.q === "chene";
  const hT = h * (bou ? 0.62 : che ? 0.45 : 0.55);
  cy(L, [0, hT / 2, 0], [r * 2, hT, r * 2], TRONC[a.q], "mat", undefined, M);
  if (bou)
    for (let i = 0; i < 5; i++) bx(L, [0, 0.8 + i * hT * 0.17, 0], [r * 2.04, 0.1 + 0.08 * alea(g + i), r * 1.2], "#1E1C1A", "mat", [0, alea(g * 3 + i) * PI, 0], M);
  // pied élargi (racines) pour les chênes et hêtres
  if (!bou) cy(L, [0, 0.35, 0], [r * 2.7, 0.7, r * 2.7], TRONC[a.q], "mat", undefined, M);
  // deux branches maîtresses
  for (let i = 0; i < (che ? 3 : 2); i++) {
    const ang = alea(g * 7 + i) * 2 * PI;
    const yb = hT * (0.85 + 0.1 * i);
    bx(L, [Math.sin(ang) * h * 0.1, yb + h * 0.06, Math.cos(ang) * h * 0.1], [r * 0.9, h * 0.28, r * 0.9], TRONC[a.q], "mat", [Math.cos(ang) * 0.75, 0, -Math.sin(ang) * 0.75], M);
  }
  // la couronne : grappe de blocs
  const nb = che ? 7 : bou ? 4 : 6;
  const larg = h * (che ? 0.36 : bou ? 0.2 : 0.3);
  for (let i = 0; i < nb; i++) {
    const ang = (i / nb) * 2 * PI + alea(g + i * 3);
    const rr = i === 0 ? 0 : larg * (0.45 + 0.35 * alea(g * 5 + i));
    const y = hT + h * (0.08 + 0.3 * alea(g * 9 + i)) + (i === 0 ? h * 0.16 : 0);
    const s = larg * (0.95 + 0.4 * alea(g * 11 + i)) * (i === 0 ? 1.15 : 1);
    const sw = sway * (y / h);
    bx(L, [Math.sin(ang) * rr + sw * 0.5, y, Math.cos(ang) * rr], [s, s * 0.72, s], coul(i), "mat", [0, alea(g * 13 + i) * PI, sw * 0.03], M);
  }
}
const matArbre = (a: Arbre, lean: number, lx: number, lz: number): M4 => {
  if (lean === 0) return tr(null, a.p, [0, 0, 0]);
  const phi = Math.atan2(lx, lz);
  return tr(null, a.p, [lean, phi, 0], undefined, "YXZ");
};

// ================================================================== Le décor fixe
function boite(L: Liste, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: string, k: "mat" | "lisse" | "metal" | "lum" | "sans" = "mat", lum?: number): void {
  bx(L, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)], c, k, undefined, null, lum);
}
/** Barre (boîte allongée) de `a` à `b`, section `ep`. */
export function barre(L: Liste, a: V3, b: V3, ep: number, c: string, k: "mat" | "lisse" | "metal" | "lum" = "mat", lum?: number): void {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const long = d.length();
  if (long < 1e-4) return;
  const y = d.clone().normalize();
  const ref = Math.abs(y.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
  const x = new THREE.Vector3().crossVectors(ref, y).normalize();
  const z = new THREE.Vector3().crossVectors(x, y).normalize();
  const m = new THREE.Matrix4().makeBasis(x.multiplyScalar(ep), y.multiplyScalar(long), z.multiplyScalar(ep)).setPosition((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  L.b.push({ m, c, k, lum });
}
const sol = (x: number, z: number) => Math.max(-0.4, solY(x, z));

function sousBois(M: (x: number, z: number, r: number, h: number) => Liste, aut: boolean): void {
  let i = 0;
  // on sème autour des sentiers et de la clairière (là où la caméra regarde)
  for (let gz = -95; gz < 50; gz += 1.6)
    for (let gx = -34; gx <= 34; gx += 1.6) {
      i++;
      const x = gx + (alea(i * 3 + 7) - 0.5) * 1.5;
      const z = gz + (alea(i * 5 + 8) - 0.5) * 1.5;
      const ds = dSentier(x, z);
      const dc = dClairiere(x, z);
      const u = alea(i * 7 + 9);
      if (Math.abs(x - xS(z)) < 1.4) continue;
      const y = sol(x, z);
      const L = M(x, z, 1.0, 1.8);
      const zl = lisiere(x);
      if (z > zl - 1) {
        // le pré du hameau : herbes hautes et fleurs
        if (z > 49 && x > CLOTURE_X - 0.3 && x < MAISON.x1 + 1) continue;
        if (ds < 1.8) continue;
        if (u < 0.12) bx(L, [x, y + 0.12, z], [0.1, 0.24, 0.1], ["#F2E8F0", "#F2D23A", "#D84A8A", "#9A7AE0"][i % 4], "mat");
        else if (u < 0.32) bx(L, [x, y + 0.2, z], [0.4, 0.4, 0.4], "#5E9A3E", "mat", [0, u * 9, 0]);
        continue;
      }
      if (dc < R_CLAIR) {
        if (ds < 1.6) continue;
        if (Math.hypot(x - C[0], z - C[2]) < DEMI_TRONC + 3.2) continue;
        // la clairière : herbe, fleurs blanches et jaunes
        if (u < 0.1) bx(L, [x, y + 0.1, z], [0.12, 0.2, 0.12], aut ? "#E8C04A" : ["#F4F2EA", "#F2D23A", "#B8A0E8"][i % 3], "mat");
        else if (u < 0.36) bx(L, [x, y + 0.16, z], [0.3, 0.32, 0.3], aut ? "#8A8A3A" : "#5EA040", "mat", [0, u * 9, 0]);
        continue;
      }
      if (ds < 1.7) continue;
      if (ds > 26 && u > 0.35) continue;
      if (u < 0.28) {
        // fougère : deux lames croisées, penchées
        const s = 0.8 + 0.7 * alea(i * 11);
        const cf = aut ? (u < 0.14 ? "#B8742A" : "#9A8A3A") : u < 0.14 ? "#4E8E36" : "#3E7A2E";
        for (let j = 0; j < 3; j++) bx(L, [x, y + 0.35 * s, z], [1.1 * s, 0.06, 0.32 * s], cf, "mat", [0.35, (j * PI) / 3 + u * 20, 0]);
      } else if (u < 0.36 && ds > 3.5) {
        // buisson
        const s = 0.9 + 0.8 * alea(i * 13);
        bx(L, [x, y + 0.45 * s, z], [1.3 * s, 0.9 * s, 1.2 * s], aut ? "#A85A28" : "#3A6E2E", "mat", [0, u * 30, 0]);
        bx(L, [x + 0.4 * s, y + 0.75 * s, z - 0.2], [0.8 * s, 0.6 * s, 0.8 * s], aut ? "#C87A2E" : "#4A8034", "mat", [0, u * 50, 0]);
      } else if (u < 0.39 && ds < 9) {
        // champignons rouges à pois blancs
        for (let j = 0; j < 3; j++) {
          const ox = (alea(i + j) - 0.5) * 0.6;
          const oz = (alea(i * 2 + j) - 0.5) * 0.6;
          const s = 0.7 + 0.5 * alea(i * 3 + j);
          cy(L, [x + ox, y + 0.1 * s, z + oz], [0.07 * s, 0.2 * s, 0.07 * s], "#F2EEE2", "mat");
          cy(L, [x + ox, y + 0.22 * s, z + oz], [0.26 * s, 0.09 * s, 0.26 * s], "#D2281E", "lisse");
          bx(L, [x + ox + 0.05 * s, y + 0.27 * s, z + oz], [0.05, 0.02, 0.05], "#FFFFFF", "mat");
        }
      } else if (u < 0.43) {
        // rocher moussu
        const s = 0.5 + 0.9 * alea(i * 17);
        bx(L, [x, y + 0.2 * s, z], [1.1 * s, 0.7 * s, 0.9 * s], "#7A7A72", "mat", [0.1, u * 40, 0.08]);
        bx(L, [x, y + 0.56 * s, z], [0.9 * s, 0.12 * s, 0.7 * s], "#4E7A34", "mat", [0.1, u * 40, 0.08]);
      } else if (u < 0.44 && ds > 3) {
        // tronc couché
        const ang = alea(i * 19) * PI;
        cy(L, [x, y + 0.3, z], [0.6, 3.2, 0.6], "#5A4632", "mat", [0, ang, PI / 2]);
        cy(L, [x, y + 0.56, z], [0.3, 2.4, 0.2], "#4E7A34", "mat", [0, ang, PI / 2]);
      } else if (u < 0.62) {
        // touffe d'herbe / mousse
        bx(L, [x, y + 0.12, z], [0.5, 0.24, 0.5], aut ? "#8A7A3A" : "#4E8A34", "mat", [0, u * 9, 0]);
      }
    }
}

function pont(L: Liste): void {
  const z = PONT.z;
  const n = 14;
  for (let i = 0; i < n; i++) {
    const x = PONT.x0 + ((i + 0.5) / n) * (PONT.x1 - PONT.x0);
    const y = 0.26 + 0.18 * Math.sin((PI * (x - PONT.x0)) / (PONT.x1 - PONT.x0));
    bx(L, [x, y, z], [(PONT.x1 - PONT.x0) / n - 0.04, 0.1, PONT.l], i % 2 ? "#8A6A44" : "#7E5E3A", "mat", [0, 0, 0]);
  }
  for (const s of [-1, 1]) {
    const zz = z + s * (PONT.l / 2 - 0.05);
    for (let i = 0; i <= 4; i++) {
      const x = PONT.x0 + (i / 4) * (PONT.x1 - PONT.x0);
      const y = 0.26 + 0.18 * Math.sin((PI * i) / 4);
      bx(L, [x, y + 0.5, zz], [0.12, 1.0, 0.12], "#6A4A2A", "mat");
    }
    for (let i = 0; i < 4; i++) {
      const xa = PONT.x0 + (i / 4) * (PONT.x1 - PONT.x0);
      const xb = PONT.x0 + ((i + 1) / 4) * (PONT.x1 - PONT.x0);
      barre(L, [xa, 1.0 + 0.26 + 0.18 * Math.sin((PI * i) / 4), zz], [xb, 1.0 + 0.26 + 0.18 * Math.sin((PI * (i + 1)) / 4), zz], 0.1, "#7A5632");
    }
  }
  // pierres du gué en aval
  for (let i = 0; i < 5; i++) {
    const zz = 9 + i * 0.9;
    bx(L, [xS(zz) + (i - 2) * 0.3, -0.25, zz], [0.6, 0.3, 0.5], "#8A8A84", "mat", [0, i, 0]);
  }
}

function panneau(L: Liste): void {
  const [x, , z] = PANNEAU;
  const ry = RY_PANNEAU;
  const M = tr(null, [x, 0, z], [0, ry, 0]);
  for (const s of [-1, 1]) bx(L, [s * 1.05, 1.3, 0], [0.18, 2.6, 0.18], "#5A3E24", "mat", undefined, M);
  bx(L, [0, 2.0, -0.02], [2.5, 1.5, 0.12], "#7A5630", "mat", undefined, M);
  bx(L, [0, 2.82, -0.02], [2.7, 0.14, 0.24], "#4E3620", "mat", undefined, M);
  pq(L, [0, 2.0, 0.045], [2.36, 2.36 / RATIO_PANNEAU], texPanneau(), { M, rug: 0.75 });
  // un peu de mousse sur le toit du panneau
  bx(L, [0.3, 2.92, 0], [1.4, 0.06, 0.2], "#5A8A3A", "mat", undefined, M);
}

/** Maison de la grand-mère : murs crème, colombages, toit de tuiles, porte bleue à l'ouest, fenêtre côté forêt (nord), terrasse. */
function maison(L: Liste): void {
  const { x0, x1, z0, z1, h, toit } = MAISON;
  const MUR = "#E8DCC2";
  const BOIS = "#5A3A24";
  const fy0 = FENETRE_N.y0;
  const fy1 = FENETRE_N.y1;
  const fx0 = FENETRE_N.x - FENETRE_N.l / 2;
  const fx1 = FENETRE_N.x + FENETRE_N.l / 2;
  const e = 0.25;
  // mur nord (avec le trou de la fenêtre)
  boite(L, x0, fx0, 0, h, z0, z0 + e, MUR);
  boite(L, fx1, x1, 0, h, z0, z0 + e, MUR);
  boite(L, fx0, fx1, 0, fy0, z0, z0 + e, MUR);
  boite(L, fx0, fx1, fy1, h, z0, z0 + e, MUR);
  // cadre (sans croisillon : le visage reste lisible), volets verts ouverts, rebord fleuri
  boite(L, fx0 - 0.1, fx1 + 0.1, fy0 - 0.12, fy0, z0 - 0.08, z0 + 0.05, "#F2EEE6");
  boite(L, fx0 - 0.1, fx1 + 0.1, fy1, fy1 + 0.1, z0 - 0.06, z0 + 0.05, "#F2EEE6");
  for (const xx of [fx0 - 0.05, fx1 + 0.05]) boite(L, xx - 0.05, xx + 0.05, fy0, fy1, z0 - 0.06, z0 + 0.05, "#F2EEE6");
  for (const s of [-1, 1]) boite(L, s < 0 ? fx0 - 1.0 : fx1 + 0.12, s < 0 ? fx0 - 0.12 : fx1 + 1.0, fy0, fy1, z0 - 0.08, z0 - 0.02, "#3E7A52");
  boite(L, fx0 - 0.1, fx1 + 0.1, fy0 - 0.4, fy0 - 0.12, z0 - 0.3, z0, "#8A5A3A");
  for (let i = 0; i < 6; i++) bx(L, [fx0 + 0.1 + i * 0.3, fy0 - 0.06, z0 - 0.16], [0.18, 0.16, 0.18], ["#E8406A", "#F2D23A", "#F4F0F0"][i % 3], "mat");
  // les trois autres murs
  boite(L, x0, x1, 0, h, z1 - e, z1, MUR);
  boite(L, x1 - e, x1, 0, h, z0, z1, MUR);
  // mur ouest avec la porte (z ~ PORTE_M.z) et une fenêtre
  const pz0 = PORTE_M.z - PORTE_M.l / 2;
  const pz1 = PORTE_M.z + PORTE_M.l / 2;
  boite(L, x0, x0 + e, 0, h, z0, pz0, MUR);
  boite(L, x0, x0 + e, 0, h, pz1, z1, MUR);
  boite(L, x0, x0 + e, PORTE_M.h, h, pz0, pz1, MUR);
  boite(L, x0 + 0.1, x0 + 0.18, 0, PORTE_M.h, pz0, pz1, "#2E5A8A", "lisse");
  bx(L, [x0 + 0.06, 1.35, pz1 - 0.2], [0.08, 0.1, 0.1], "#D8B84A", "metal");
  boite(L, x0 - 0.06, x0 + 0.02, PORTE_M.h, PORTE_M.h + 0.14, pz0 - 0.1, pz1 + 0.1, BOIS);
  // fenêtre ouest éclairée (rideaux)
  boite(L, x0 - 0.04, x0 + 0.02, 1.3, 2.6, 58.6, 60.0, "#F2E0B0", "lum", 0.55);
  boite(L, x0 - 0.08, x0 - 0.02, 1.9, 1.96, 58.6, 60.0, "#F2EEE6");
  for (const zz of [58.2, 60.4]) boite(L, x0 - 0.08, x0 - 0.02, 1.3, 2.6, zz - 0.35, zz + 0.35, "#3E7A52");
  // colombages
  for (const zz of [z0 + 0.1, z1 - 0.1]) for (const xx of [x0 + 0.1, x1 - 0.1]) boite(L, xx - 0.12, xx + 0.12, 0, h, zz - 0.12, zz + 0.12, BOIS);
  boite(L, x0 - 0.04, x1 + 0.04, h - 0.18, h, z0 - 0.04, z0 + 0.06, BOIS);
  boite(L, x0 - 0.06, x0 + 0.04, h - 0.18, h, z0, z1, BOIS);
  // le toit (deux pans, faîtage nord-sud) et la cheminée
  const xm = (x0 + x1) / 2;
  const demi = (x1 - x0) / 2 + 0.5;
  const pente = Math.atan2(toit, demi);
  const lp = Math.hypot(toit, demi);
  for (const s of [-1, 1]) {
    bx(L, [xm + (s * demi) / 2, h + toit / 2, (z0 + z1) / 2], [lp, 0.2, z1 - z0 + 0.9], "#9A3E2A", "mat", [0, 0, -s * pente]);
    for (let i = 1; i < 6; i++) bx(L, [xm + (s * demi * i) / 6, h + toit * (1 - i / 6) + 0.12, (z0 + z1) / 2], [0.1, 0.06, z1 - z0 + 0.92], "#7A2E1E", "mat", [0, 0, -s * pente]);
  }
  // pignons
  for (const zz of [z0 + 0.12, z1 - 0.12]) for (let i = 0; i < 6; i++) {
    const w = (x1 - x0) * (1 - (i + 0.5) / 6);
    boite(L, xm - w / 2, xm + w / 2, h + (toit * i) / 6, h + (toit * (i + 1)) / 6, zz - 0.12, zz + 0.12, MUR);
  }
  boite(L, x1 - 2.2, x1 - 1.4, h + 1.2, h + toit + 0.9, z0 + 2, z0 + 2.8, "#8A7A6A");
  // l'intérieur (vu par la fenêtre nord) : mur du fond chaud, étagère, cadre, lampe
  boite(L, x0 + e, x1 - e, 0, 0.06, z0 + e, z1 - e, "#8A6A4A");
  boite(L, x0 + e, x1 - e, h - 0.1, h, z0 + e, z1 - e, "#E8DCC2");
  boite(L, x0 + e, x1 - e, 0, h, z0 + 3.6, z0 + 3.7, "#E2C69A");
  boite(L, 7.0, 9.8, 1.9, 1.98, z0 + 3.3, z0 + 3.6, BOIS);
  for (let i = 0; i < 6; i++) bx(L, [7.2 + i * 0.42, 2.18, z0 + 3.45], [0.14, 0.4, 0.22], ["#9A2E2E", "#2E5A8A", "#E8C04A"][i % 3], "mat");
  bx(L, [9.0, 2.7, z0 + 3.58], [0.6, 0.5, 0.04], "#C8A060", "mat");
  boite(L, 6.9, 7.3, 0, 1.6, z0 + 3.0, z0 + 3.4, BOIS);
  bx(L, [7.1, 1.75, z0 + 3.2], [0.36, 0.3, 0.36], "#FFE0A0", "lum", undefined, null, 1.2);
  // la terrasse (planches), la chaise à bascule est dessinée à part
  boite(L, 1.6, x0, 0, 0.12, 57.6, 61.2, "#8A6A44");
  for (let i = 0; i < 8; i++) boite(L, 1.6, x0, 0.12, 0.13, 57.65 + i * 0.45, 57.65 + i * 0.45 + 0.04, "#6A4A2A");
  // pots de fleurs, banc de jardin
  for (const [xx, zz] of [[4.1, 55.4], [4.1, 57.9], [1.9, 61.0]] as Array<[number, number]>) {
    cy(L, [xx, 0.25, zz], [0.5, 0.5, 0.5], "#B8623A", "mat");
    bx(L, [xx, 0.62, zz], [0.55, 0.3, 0.55], "#E8406A", "mat");
  }
}
function jardin(L: Liste): void {
  // clôture de piquets blancs (x = CLOTURE_X), portillon ouvert
  for (let z = 49.6; z <= 62.2; z += 0.4) {
    if (Math.abs(z - PORTILLON_Z) < 0.65) continue;
    bx(L, [CLOTURE_X, 0.5, z], [0.08, 1.0, 0.12], "#F2F0EA", "mat");
  }
  for (const y of [0.35, 0.8]) {
    boite(L, CLOTURE_X - 0.04, CLOTURE_X + 0.04, y - 0.04, y + 0.04, 49.6, PORTILLON_Z - 0.65, "#F2F0EA");
    boite(L, CLOTURE_X - 0.04, CLOTURE_X + 0.04, y - 0.04, y + 0.04, PORTILLON_Z + 0.65, 62.2, "#F2F0EA");
  }
  bx(L, [CLOTURE_X + 0.45, 0.55, PORTILLON_Z - 0.6], [0.9, 0.9, 0.06], "#F2F0EA", "mat", [0, -1.1, 0]);
  // le long de la maison au nord : clôture basse vers l'est
  for (let x = CLOTURE_X; x <= MAISON.x0; x += 0.4) bx(L, [x, 0.5, 49.6], [0.12, 1.0, 0.08], "#F2F0EA", "mat");
  // potager (rangs), arrosoir, fleurs le long de l'allée
  for (let i = 0; i < 4; i++) {
    boite(L, 13.5, 18.5, 0, 0.18, 52 + i * 1.2, 52.6 + i * 1.2, "#5A3E2A");
    for (let j = 0; j < 8; j++) bx(L, [13.8 + j * 0.62, 0.32, 52.3 + i * 1.2], [0.36, 0.28, 0.36], i % 2 ? "#6AAE46" : "#4E9A3A", "mat");
  }
  for (let i = 0; i < 9; i++) {
    const x = CLOTURE_X + 0.4 + i * 0.4;
    for (const s of [-1, 1]) bx(L, [x, 0.18, PORTILLON_Z + s * 0.95], [0.16, 0.34, 0.16], ["#E8406A", "#F2D23A", "#9A7AE0", "#F4F0F0"][(i + (s > 0 ? 1 : 0)) % 4], "mat");
  }
  // la boîte aux lettres au portillon (sans inscription)
  bx(L, [CLOTURE_X - 0.35, 0.6, PORTILLON_Z + 1.0], [0.1, 1.2, 0.1], "#5A3A24", "mat");
  bx(L, [CLOTURE_X - 0.35, 1.28, PORTILLON_Z + 1.0], [0.5, 0.36, 0.34], "#2E5A8A", "lisse");
  // les deux maisons voisines
  for (const v of VOISINES) {
    const [cx, , cz] = v.c;
    boite(L, cx - v.dx, cx + v.dx, 0, v.h, cz - v.dz, cz + v.dz, v.mur);
    const t = 2.2;
    const pente = Math.atan2(t, v.dx + 0.4);
    for (const s of [-1, 1]) bx(L, [cx + (s * (v.dx + 0.4)) / 2, v.h + t / 2, cz], [Math.hypot(t, v.dx + 0.4), 0.2, v.dz * 2 + 0.6], "#7A3A2A", "mat", [0, 0, -s * pente]);
    for (let i = 0; i < 4; i++) {
      const w = 2 * v.dx * (1 - (i + 0.5) / 4);
      for (const zz of [cz - v.dz, cz + v.dz]) boite(L, cx - w / 2, cx + w / 2, v.h + (t * i) / 4, v.h + (t * (i + 1)) / 4, zz - 0.1, zz + 0.1, v.mur);
    }
    for (const s of [-1, 1]) {
      boite(L, cx + s * 1.6 - 0.5, cx + s * 1.6 + 0.5, 1.2, 2.3, cz - v.dz - 0.05, cz - v.dz, "#FFD49A", "lum", 0.4);
      for (const t2 of [-1, 1]) boite(L, cx + s * 1.6 + t2 * 0.75 - 0.22, cx + s * 1.6 + t2 * 0.75 + 0.22, 1.2, 2.3, cz - v.dz - 0.08, cz - v.dz - 0.02, v.volet);
    }
  }
  // un puits en pierre et un chariot de bois sur la place
  cy(L, [-6.5, 0.45, 58], [1.6, 0.9, 1.6], "#8A847A", "mat");
  for (const s of [-1, 1]) bx(L, [-6.5 + s * 0.7, 1.4, 58], [0.12, 1.9, 0.12], "#5A3A24", "mat");
  bx(L, [-6.5, 2.45, 58], [1.9, 0.5, 1.2], "#7A2E1E", "mat", [0, 0, 0]);
}

/** Le grand chêne : racines, grosses branches, couronne (le tronc à écorce et la croix sont des maillages à part, dans Decor). */
function cheneHaut(L: Liste, aut: boolean): void {
  const [cx, , cz] = C;
  const BR = "#4E3C2A";
  // racines rampantes (pas devant, là où l'on s'assoit et s'écoute)
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * 2 * PI + 0.3 * alea(i);
    const dir = [Math.sin(a), Math.cos(a)];
    if (dir[1] > 0.55) continue;
    const l = 2.2 + 1.6 * alea(i * 3);
    barre(L, [cx + dir[0] * 1.2, 0.9, cz + dir[1] * 1.2], [cx + dir[0] * (1.7 + l), -0.05, cz + dir[1] * (1.7 + l)], 0.55 - 0.1 * alea(i * 5), BR);
  }
  // grosses branches maîtresses
  const brs: Array<[number, number, number, number]> = [
    // angle, élévation de départ, longueur, inclinaison
    [0.4, 7.2, 8.5, 0.9],
    [2.2, 7.8, 8.0, 0.8],
    [3.6, 7.0, 9.0, 1.0],
    [5.0, 8.4, 7.5, 0.7],
    [1.3, 9.6, 6.5, 0.55],
    [4.3, 10.2, 6.0, 0.5],
  ];
  const bouts: V3[] = [];
  for (const [a, y0, l, inc] of brs) {
    const o: V3 = [cx + Math.sin(a) * 1.0, y0, cz + Math.cos(a) * 1.0];
    const b: V3 = [cx + Math.sin(a) * (1 + l * Math.sin(inc)), y0 + l * Math.cos(inc), cz + Math.cos(a) * (1 + l * Math.sin(inc))];
    barre(L, o, b, 0.75, BR);
    const c2: V3 = [b[0] + Math.sin(a + 0.5) * 2.5, b[1] + 1.6, b[2] + Math.cos(a + 0.5) * 2.5];
    barre(L, b, c2, 0.45, BR);
    bouts.push(b, c2);
  }
  // la couronne : grands blocs de feuillage autour des bouts de branches et au-dessus
  const cols = aut ? AUTOMNE : ["#3E7A30", "#4A8A36", "#2E6628", "#5A9A3E", "#3A7230"];
  let i = 0;
  for (const b of bouts) {
    for (let j = 0; j < 3; j++) {
      i++;
      const s = 3.6 + 2.4 * alea(i * 7);
      bx(L, [b[0] + (alea(i) - 0.5) * 3, b[1] + 0.8 + (alea(i * 3) - 0.3) * 2.5, b[2] + (alea(i * 5) - 0.5) * 3], [s, s * 0.7, s], cols[i % cols.length], "mat", [0, alea(i * 9) * PI, 0]);
    }
  }
  for (let j = 0; j < 8; j++) {
    i++;
    const a = (j / 8) * 2 * PI;
    const s = 5 + 2 * alea(i);
    bx(L, [cx + Math.sin(a) * 4.5, 15.5 + 1.5 * alea(i * 3), cz + Math.cos(a) * 4.5], [s, s * 0.6, s], cols[i % cols.length], "mat", [0, a, 0]);
  }
  bx(L, [cx, 18, cz], [7, 3, 7], cols[2], "mat", [0, 0.4, 0]);
  // le creux (ouverture sombre à la base, côté ouest-sud)
  const ac = -0.85;
  bx(L, [cx + Math.sin(ac) * 1.6, 1.25, cz + Math.cos(ac) * 1.6], [0.75, 1.5, 0.3], "#140E08", "mat", [0, ac, 0]);
  bx(L, [cx + Math.sin(ac) * 1.66, 2.05, cz + Math.cos(ac) * 1.66], [0.95, 0.18, 0.32], "#4E3C2A", "mat", [0, ac, 0]);
  // le banc (deux bûches, une planche épaisse)
  const [bxx, , bzz] = BANC;
  for (const s of [-1, 1]) cy(L, [bxx + s * 0.7, H_BANC / 2 - 0.05, bzz], [0.42, H_BANC - 0.1, 0.42], "#6A4E32", "mat");
  bx(L, [bxx, H_BANC - 0.05, bzz], [2.1, 0.12, 0.52], "#8A6A44", "mat");
  // les bûches (au bord de la clairière)
  for (let j = 0; j < 9; j++) {
    const r = j < 4 ? 0 : j < 7 ? 1 : 2;
    const k = j < 4 ? j : j < 7 ? j - 4 : j - 7;
    cy(L, [BUCHES[0] + (k - (r === 0 ? 1.5 : r === 1 ? 1 : 0.5)) * 0.62, 0.3 + r * 0.54, BUCHES[2]], [0.6, 2.6, 0.6], "#7A5A3A", "mat", [PI / 2, 0, 0]);
    cy(L, [BUCHES[0] + (k - (r === 0 ? 1.5 : r === 1 ? 1 : 0.5)) * 0.62, 0.3 + r * 0.54, BUCHES[2] + 1.31], [0.5, 0.02, 0.5], "#D8B888", "mat", [PI / 2, 0, 0]);
  }
}

const memoFixe = new Map<boolean, Liste>();
/** Le décor fixe (une fois par saison). */
export function foretFixe(aut: boolean): Liste {
  let L = memoFixe.get(aut);
  if (L) return L;
  L = liste();
  // la rangée de l'horizon (au-delà du placement)
  for (let i = 0; i < 90; i++) {
    const a = (i / 90) * 2 * PI;
    const x = 120 * Math.sin(a);
    const z = -40 + 150 * Math.cos(a);
    if (z > 60) continue;
    const h = 22 + 10 * alea(i);
    bx(L, [x, h / 2, z], [14, h, 14], aut ? AUTOMNE[i % AUTOMNE.length] : VERTS_SAPIN[i % 4], "mat", [0, a, 0]);
  }
  // les collines boisées derrière le hameau
  for (let i = 0; i < 26; i++) {
    const x = -110 + i * 9;
    const z = 120 + 15 * alea(i * 3);
    bx(L, [x, 6, z], [12, 14 + 8 * alea(i), 10], aut ? AUTOMNE[i % AUTOMNE.length] : VERTS[i % VERTS.length], "mat", [0, alea(i) * PI, 0]);
  }
  pont(L);
  panneau(L);
  maison(L);
  jardin(L);
  cheneHaut(L, aut);
  memoFixe.set(aut, L);
  return L;
}

// ================================================================== Arbres et sous-bois, masqués s'ils cachent le sujet
type Morceau = { x: number; z: number; r: number; h: number; L: Liste };
const memoMorceaux = new Map<boolean, Morceau[]>();
function morceaux(aut: boolean): Morceau[] {
  let out = memoMorceaux.get(aut);
  if (out) return out;
  const res: Morceau[] = [];
  for (const a of FIXES) {
    const L = liste();
    arbre(L, a, matArbre(a, 0, 0, 1), aut);
    res.push({ x: a.p[0], z: a.p[2], r: Math.max(0.6, a.r * 1.3), h: a.h, L });
  }
  sousBois((x, z, r, h) => {
    const L = liste();
    res.push({ x, z, r, h, L });
    return L;
  }, aut);
  out = res;
  memoMorceaux.set(aut, out);
  return out;
}
/** Vrai si l'objet (pied en x, z ; rayon r ; hauteur h) gêne la caméra : trop près d'elle, ou entre elle et ce qu'elle regarde. */
export function gene(x: number, z: number, r: number, h: number, cam: V3, look: V3): boolean {
  const dx = x - cam[0];
  const dz = z - cam[2];
  const dc = Math.hypot(dx, dz);
  if (dc < r + 1.4) return true;
  const vx = look[0] - cam[0];
  const vz = look[2] - cam[2];
  const Lv = Math.hypot(vx, vz);
  const u = Lv < 0.5 ? 0 : (dx * vx + dz * vz) / Lv;
  // un houppier proche, devant ou à côté de la caméra : bande sombre en haut de l'image
  if (h > 4 && cam[1] < h + 8 && dc < 8.5 && u > -1.5) return true;
  if (cam[1] > 7 || Lv < 0.5) return false;
  if (u <= 0 || u > Math.min(Lv - 1.0, 30)) return false;
  const lat = Math.abs(dx * vz - dz * vx) / Lv;
  return lat < r + (h > 4 ? 1.1 : 0.45) + 0.1 * u;
}
/** La forêt et le sous-bois, sans ce qui gênerait la caméra (références partagées : rien n'est recalculé). */
export function foretFiltree(aut: boolean, cam: V3, look: V3): Liste {
  const out = liste();
  for (const m of morceaux(aut)) {
    if (gene(m.x, m.z, m.r, m.h, cam, look)) continue;
    for (const b of m.L.b) out.b.push(b);
    for (const c of m.L.c) out.c.push(c);
    for (const q of m.L.p) out.p.push(q);
  }
  return out;
}

// ================================================================== Ce qui vit
const vent = (T: number, g: number) => 0.32 * Math.sin(T * 0.9 + g * 0.7) + 0.14 * Math.sin(T * 2.1 + g * 1.3);

/** Le camion forestier (sans inscription) : cabine verte, plateau, grue repliée, gyrophare orange. */
function camion(L: Liste, gyro: number): void {
  const M = tr(null, CAMION, [0, -0.5, 0]);
  bx(L, [0, 1.6, 3.2], [2.5, 2.2, 2.2], "#2E5A3A", "lisse", undefined, M);
  bx(L, [0, 2.05, 4.32], [2.2, 0.9, 0.04], "#9AB4C8", "lisse", undefined, M);
  bx(L, [0, 0.75, 0], [2.4, 0.4, 9], "#2A2A2C", "metal", undefined, M);
  bx(L, [0, 1.15, -1.2], [2.5, 0.2, 6.4], "#5A5A5A", "metal", undefined, M);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) bx(L, [s * 1.2, 1.7, -4 + i * 1.7], [0.12, 1.1, 0.12], "#3A3A3C", "metal", undefined, M);
  for (const z of [3.0, -0.8, -3.0]) for (const s of [-1, 1]) cy(L, [s * 1.15, 0.55, z], [1.1, 0.4, 1.1], "#1A1A1C", "lisse", [0, 0, PI / 2], M);
  bx(L, [0, 2.2, 1.6], [0.5, 1.6, 0.5], "#E8A020", "lisse", undefined, M);
  bx(L, [0, 3.0, -0.6], [0.36, 0.36, 4.4], "#E8A020", "lisse", [0.12, 0, 0], M);
  bx(L, [0.5, 2.82, 3.4], [0.3, 0.2, 0.3], "#FF8A1A", "lum", undefined, M, 0.6 + 1.4 * gyro);
  // des grumes sur le plateau
  for (let i = 0; i < 3; i++) cy(L, [-0.7 + i * 0.7, 1.6, -1.5], [0.6, 5.6, 0.6], "#7A5A3A", "mat", [PI / 2, 0, 0], M);
}
function tronconneuse(L: Liste, p: V3, ry: number): void {
  const M = tr(null, p, [0, ry, 0]);
  bx(L, [0, 0.15, 0], [0.26, 0.3, 0.5], "#F07A12", "lisse", undefined, M);
  bx(L, [0, 0.3, -0.05], [0.27, 0.08, 0.3], "#2A2A2A", "lisse", undefined, M);
  bx(L, [0, 0.08, 0.62], [0.06, 0.14, 0.78], "#B8BCC0", "metal", undefined, M);
}
function chantierListe(L: Liste, d: DonneesF, T: number): void {
  const as = acteurs(d, T);
  camion(L, Math.max(0, Math.sin(T * 6)));
  // la souche (avec les tronçonneuses posées, tant que les bûcherons ne les tiennent pas)
  cy(L, [SOUCHE[0], 0.4, SOUCHE[2]], [1.4, 0.8, 1.4], "#6A4E32", "mat");
  cy(L, [SOUCHE[0], 0.81, SOUCHE[2]], [1.3, 0.02, 1.3], "#D8B888", "mat");
  const tenues = as.filter((a) => a.role === "bucheron" && (a.tient ?? []).includes("scie")).length;
  for (let i = 0; i < 3 - tenues; i++) tronconneuse(L, [SOUCHE[0] - 0.3 + i * 0.35, 0.82, SOUCHE[2] - 0.1 + i * 0.1], 0.3 + i * 0.4);
  // le bidon, la caisse à outils
  bx(L, [SOUCHE[0] + 1.1, 0.35, SOUCHE[2] + 0.6], [0.4, 0.7, 0.3], "#C82A1E", "lisse");
  bx(L, [SOUCHE[0] - 1.2, 0.2, SOUCHE[2] + 0.9], [0.8, 0.4, 0.4], "#2E4A8A", "lisse");
  // les rubans rouge et blanc autour du chêne (4,4 u)
  if (rubans(d, T)) {
    const n = 10;
    const pts: V3[] = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 2 * PI + 0.2;
      const p: V3 = [C[0] + Math.sin(a) * 4.6, 0, C[2] + Math.cos(a) * 4.6];
      bx(L, [p[0], 0.55, p[2]], [0.08, 1.1, 0.08], "#E8E8E2", "mat");
      bx(L, [p[0], 1.05, p[2]], [0.1, 0.12, 0.1], "#D82A1E", "mat");
      pts.push(p);
    }
    for (let i = 0; i < n; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % n];
      const ondule = 0.04 * Math.sin(T * 3 + i);
      for (let j = 0; j < 4; j++) {
        const u0 = j / 4;
        const u1 = (j + 1) / 4;
        const y = (u: number) => 0.98 - 0.12 * Math.sin(PI * u) + ondule;
        barre(L, [a[0] + (b[0] - a[0]) * u0, y(u0), a[2] + (b[2] - a[2]) * u0], [a[0] + (b[0] - a[0]) * u1, y(u1), a[2] + (b[2] - a[2]) * u1], 0.07, j % 2 ? "#F2F2EE" : "#D82A1E");
      }
    }
  }
}

/** La chaise à bascule de la terrasse (bascule avec la grand-mère quand elle y est). */
function chaise(L: Liste, as: Act[]): void {
  const m = as.find((a) => a.role === "mamie" && Math.hypot(a.p[0] - BASCULE[0], a.p[2] - BASCULE[2]) < 0.3);
  const rx = m?.rx ?? 0;
  const ry = m ? m.ry : -PI / 2 - 0.3;
  const M = tr(null, [BASCULE[0], 0.12, BASCULE[2]], [0, ry, 0]);
  const R = tr(M, [0, 0, 0], [rx, 0, 0]);
  const W = "#6A4224";
  for (const s of [-1, 1]) {
    bx(L, [s * 0.42, 0.06, 0], [0.08, 0.1, 1.3], W, "lisse", [0, 0, 0], R);
    bx(L, [s * 0.42, 0.3, 0.32], [0.07, 0.5, 0.07], W, "lisse", undefined, R);
    bx(L, [s * 0.42, 0.55, -0.3], [0.07, 1.0, 0.07], W, "lisse", undefined, R);
    bx(L, [s * 0.42, 0.85, 0.02], [0.07, 0.07, 0.7], W, "lisse", undefined, R);
  }
  bx(L, [0, 0.55, 0.02], [0.9, 0.08, 0.7], W, "lisse", undefined, R);
  bx(L, [0, 1.25, -0.34], [0.86, 1.3, 0.07], W, "lisse", [-0.15, 0, 0], R);
  bx(L, [0, 0.64, 0.02], [0.8, 0.1, 0.6], "#C8503A", "mat", undefined, R);
}

/** Les ondes dorées (signature) : anneaux qui partent du point de contact, halo, paillettes qui montent le long du tronc. */
function ondes(L: Liste, a: Act, T: number, cam: V3): void {
  const o = a.ecoute;
  if (!o || o.k < 0.05) return;
  const f = o.fort ? 1.35 : 1;
  for (let i = 0; i < 4; i++) {
    const u = (T * 0.75 + i / 4) % 1;
    face(L, o.p, (0.25 + 1.7 * u) * f, cam, texOnde(0), o.k * 0.8 * (1 - u) * Math.min(1, u * 6));
  }
  face(L, o.p, 0.9 * f, cam, texHaloOr(), 0.55 * o.k);
  for (let i = 0; i < 10; i++) {
    const u = (T * 0.4 + alea(i * 7)) % 1;
    const ang = alea(i * 3) * 2 * PI;
    const p: V3 = [o.p[0] + Math.sin(ang) * (0.4 + 0.5 * u), o.p[1] - 0.6 + 3.2 * u, o.p[2] + Math.cos(ang) * (0.25 + 0.4 * u)];
    face(L, p, 0.12 + 0.08 * alea(i), cam, texEclat(), 0.9 * o.k * Math.sin(PI * u));
  }
}

/** Tout ce qui change à chaque image. */
export function foretVivante(d: DonneesF, T: number, cam: V3, look: V3): Liste {
  const L = liste();
  const amb = ambiance(d, T);
  const aut = amb === "passe";
  const as = acteurs(d, T);
  // -------------------------------------------------------------- les arbres proches (vent ; en S1, ils se penchent vers le randonneur)
  const pch = penche(d, T);
  const fort = amb === "gris" ? 1.6 : amb === "nuit" ? 0.6 : 1;
  for (const a of VIVANTS) {
    if (gene(a.p[0], a.p[2], Math.max(0.6, a.r * 1.3), a.h, cam, look)) continue;
    const dr = Math.hypot(a.p[0] - RANDO[0], a.p[2] - RANDO[2]);
    let lean = 0;
    let lx = 0;
    let lz = 1;
    if (pch > 0 && dr < 13) {
      lean = pch * 0.2 * (1 - dr / 16);
      lx = RANDO[0] - a.p[0];
      lz = RANDO[2] - a.p[2];
    }
    arbre(L, a, matArbre(a, lean, lx, lz), aut, vent(T, a.g) * fort);
  }
  NOMMES.forEach((n, i) => arbre(L, { ...n, g: 977 + i * 13 }, matArbre({ ...n, g: 0 }, 0, 0, 1), aut, vent(T, 977 + i) * 0.6 * fort));
  // -------------------------------------------------------------- hameau, chantier
  chaise(L, as);
  if (chantier(d, T)) chantierListe(L, d, T);
  // -------------------------------------------------------------- les ondes de l'écorce
  for (const a of as) ondes(L, a, T, cam);
  // -------------------------------------------------------------- la bombe : petit nuage rouge
  const cx = croix(d, T);
  if (cx.k > 0 && cx.k < 1) {
    for (let i = 0; i < 4; i++) face(L, [C[0] + (alea(i + Math.floor(T * 10)) - 0.5) * 1.2, 3.0 + (alea(i * 3 + Math.floor(T * 10)) - 0.5) * 1.1, C[2] + DEMI_TRONC + 0.25], 0.5, cam, texHaloRouge(), 0.25);
  }
  // -------------------------------------------------------------- la lumière : rais, poussières, feuilles, bruine, lucioles
  const dl = Math.hypot(look[0] - cam[0], look[2] - cam[2]);
  const k = Math.min(1, 16 / Math.max(1e-3, dl));
  const foyer: V3 = [cam[0] + (look[0] - cam[0]) * k, 0, cam[2] + (look[2] - cam[2]) * k];
  const sous = foyer[2] < lisiere(foyer[0]) - 2;
  const sun = SOLEIL[amb];
  if ((amb === "matin" || amb === "jour" || amb === "passe" || amb === "aube") && sous) {
    const tex = texRayon("or");
    for (let i = 0; i < 6; i++) {
      const ox = (alea(i * 5) - 0.5) * 22;
      const oz = (alea(i * 7) - 0.5) * 22;
      const o: V3 = [foyer[0] + ox + sun[0] * 14, 14 * sun[1] + 2, foyer[2] + oz + sun[2] * 14];
      const br = (amb === "jour" ? 0.1 : 0.16) * (0.6 + 0.4 * Math.sin(T * 0.4 + i * 1.7));
      rayon(L, o, [-sun[0], -sun[1], -sun[2]], 22, 1.2 + 1.6 * alea(i * 3), cam, tex, br);
    }
    for (let i = 0; i < 30; i++) {
      const u = (T * 0.05 + alea(i * 13)) % 1;
      const p: V3 = [foyer[0] + (alea(i * 3) - 0.5) * 10 + 0.4 * Math.sin(T * 0.3 + i), 0.6 + 4 * alea(i * 5) + 0.5 * Math.sin(T * 0.2 + i * 2), foyer[2] + (alea(i * 7) - 0.5) * 10];
      face(L, p, 0.06 + 0.04 * alea(i), cam, texEclat(), 0.5 * Math.sin(PI * u));
    }
  }
  if (amb !== "nuit" && amb !== "gris") {
    // feuilles qui tombent en tourbillonnant
    const nb = aut ? 40 : 18;
    for (let i = 0; i < nb; i++) {
      const per = 7 + 4 * alea(i * 3);
      const u = ((T + alea(i * 5) * per) % per) / per;
      const ox = (alea(i * 7) - 0.5) * 14;
      const oz = (alea(i * 11) - 0.5) * 14;
      const p: V3 = [foyer[0] + ox + 0.8 * Math.sin(T * 1.3 + i), 9 * (1 - u) + 0.1, foyer[2] + oz + 0.6 * Math.cos(T * 1.1 + i)];
      const v = aut ? 1 + (i % 4) : i % 5 === 0 ? 3 : 0;
      pq(L, p, [0.22, 0.22], texFeuille(v), { r: [T * 2.1 + i, T * 1.7 + i * 2, T * 0.9], alpha: true, rug: 0.8 });
    }
  }
  if (amb === "gris") {
    // la bruine : fines stries claires
    for (let i = 0; i < 220; i++) {
      const per = 0.7 + 0.3 * alea(i);
      const u = ((T + alea(i * 3) * per) % per) / per;
      const p: V3 = [cam[0] + (look[0] - cam[0]) * 0.3 + (alea(i * 5) - 0.5) * 16, 10 * (1 - u), cam[2] + (look[2] - cam[2]) * 0.3 + (alea(i * 7) - 0.5) * 16];
      bx(L, p, [0.012, 0.42, 0.012], "#C8D2DC", "lum", undefined, null, 0.35);
    }
  }
  // un halo (luciole, lampe) entre la caméra et le visage visé, ou tout près de lui, le délave : on ne le dessine pas
  const vx = look[0] - cam[0];
  const vy = look[1] - cam[1];
  const vz = look[2] - cam[2];
  const Lv = Math.hypot(vx, vy, vz);
  const voile = (p: V3, marge: number) => {
    const dx = p[0] - cam[0];
    const dy = p[1] - cam[1];
    const dz = p[2] - cam[2];
    const u = (dx * vx + dy * vy + dz * vz) / Math.max(1e-3, Lv);
    if (u < 0.2 || u > Lv + 0.8) return false;
    const lat = Math.sqrt(Math.max(0, dx * dx + dy * dy + dz * dz - u * u));
    return lat < marge;
  };
  if (amb === "nuit") {
    for (const l of lucioles(d, T)) {
      if (l.a < 0.05) continue;
      if (Lv < 8 && voile(l.p, 1.1)) continue;
      face(L, l.p, 0.55, cam, texHaloLuciole(), 0.7 * l.a);
      bx(L, l.p, [0.05, 0.05, 0.05], "#E8FF9A", "lum", undefined, null, 2.5 * l.a);
    }
  }
  // -------------------------------------------------------------- la lampe torche (faisceau), la lampe posée par terre
  for (const a of as) {
    if (!a.allumee || !(a.tient ?? []).includes("torche")) continue;
    const b = torcheBout(a);
    if (Lv < 8 && voile(b.p, 1.0)) continue; // gros plan : pas d'éclat de lampe sur le visage
    face(L, b.p, 0.6, cam, texHaloBlanc(), 0.75);
    rayon(L, b.p, b.dir, 7, 1.6, cam, texRayon("blanc"), 0.14);
    rayon(L, b.p, b.dir, 5, 0.6, cam, texRayon("blanc"), 0.2);
  }
  const ls = lampeSol(d, T);
  if (ls) {
    cy(L, ls.p, [0.16, 0.42, 0.16], "#2A2C30", "metal", [PI / 2 - 0.5, Math.atan2(ls.dir[0], ls.dir[2]), 0]);
    face(L, ls.p, 0.6, cam, texHaloBlanc(), 0.7);
    rayon(L, ls.p, nrm(ls.dir), 6, 2.2, cam, texRayon("blanc"), 0.13);
  }
  // -------------------------------------------------------------- les fenêtres le soir, la nuit, par temps gris
  if (amb === "soir" || amb === "gris" || amb === "nuit") {
    const fx = FENETRE_N;
    face(L, [fx.x, (fx.y0 + fx.y1) / 2, MAISON.z0 - 0.3], 3.2, cam, texHaloOr(), amb === "gris" ? 0.22 : 0.4);
  }
  return L;
}
/** Le bout de la lampe torche et la direction du faisceau. */
export function torcheBout(a: Act): { p: V3; dir: V3 } {
  const sq = squeletteDe(a);
  const M = tr(sq.coudeD, [0, -0.52, 0.02]);
  const p = pt(M, [0, -0.26, 0]);
  const q = pt(M, [0, -1.26, 0]);
  const dir = nrm([q[0] - p[0], q[1] - p[1], q[2] - p[2]]);
  return { p, dir };
}
const squeletteDe = (a: Act) => squelette(a.p, a.ry, a.pose, a.ech ?? 1, a.rx ?? 0);

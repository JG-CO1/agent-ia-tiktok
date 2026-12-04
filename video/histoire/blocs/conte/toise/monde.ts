/**
 * « Règle n°1 » — décors fixes en blocs (ombrage cuit par face), quatre lieux éloignés de plus de 400 unités :
 *   PLACE      (0, 0, 0)     place de la Toise : pavés ocre, maisons à colombages rouille/ocre/crème qui l'entourent, hôtel de ville et sa tour
 *                            (cadran) au fond, fontaine, marché, lanternes, bannières à la règle, guirlandes ; au centre-fond (z = -6) la TOISE : estrade
 *                            de bois, deux stalles (enfant à gauche x = -4,6 ; mère à droite x = +4,6), colonne graduée centrale, plaque « RÈGLE N°1 »
 *   CUISINE    (600, 0, 0)   cuisine familiale (haut plafond : tout est trop grand pour la mère) : papier peint à fleurs, poêle, plan de travail
 *                            trop haut, étagères hautes, table ronde, tabouret, arche vers l'escalier ; au fond (z = -9) le CADRE DE PORTE caché
 *                            derrière trois lés de papier peint qu'on arrache
 *   FILS       (-600, 0, 0)  chambre du narrateur : lit trop petit (2,8 de long), dessins d'enfant, fenêtre à la lune
 *   MERE       (0, 0, 600)   chambre de la mère : grand lit, armoire aux robes trop longues, coiffeuse, fenêtre
 * Repères : 1 m = 1,85 unité ; un adulte (échelle 1) mesure ≈ 3 unités (1,60 m) ; l'estrade est à y = 0,4.
 */
import * as THREE from "three";
import { Batisseur, type V3 } from "../../geo";
import { toitPignon } from "../../minuit/monde";

export const PLACE: V3 = [0, 0, 0];
export const CUIS: V3 = [600, 0, 0];
export const FILS: V3 = [-600, 0, 0];
export const MERE: V3 = [0, 0, 600];
const at = (o: V3) => (x: number, y: number, z: number): V3 => [o[0] + x, o[1] + y, o[2] + z];
export const pl = at(PLACE);
export const cu = at(CUIS);
export const fi = at(FILS);
export const me = at(MERE);

export const U = 1.85;
export const alea = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const ext = (b: Batisseur, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: string, lum = 1) =>
  b.boite([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [x1 - x0, y1 - y0, z1 - z0], c, undefined, lum);
const BOITE1 = new THREE.BoxGeometry(1, 1, 1).toNonIndexed();

export const C = {
  platre: ["#E2B15A", "#D79A48", "#EACB8A", "#CE7E43", "#E7C27A", "#C98B58", "#DDA866"],
  bois: "#4A2C1B",
  boisM: "#6B4527",
  boisC: "#9A6B3F",
  boisF: "#33200F",
  toit: ["#A8431F", "#B8582B", "#8E3A22", "#A4502A"],
  pierre: ["#B79B6E", "#A58A64", "#C2A678"],
  volet: ["#8E3B1F", "#6B4A2A", "#5C6B3A", "#9A5A24", "#7A3A28"],
  laiton: "#D9A93C",
  laitonF: "#8B6420",
  cuivre: "#B5612F",
  fer: "#2E2A28",
  vitre: "#3E2F2A",
  chaud: "#FFC870",
  chaudC: "#FFE3A8",
  rouille: "#A9482A",
  creme: "#EDD8A4",
  feuille: ["#B8641F", "#D18A2B", "#9A4A1E", "#C9A23A"],
  vert: "#5C6B3A",
};
const dans2 = (bs: Batisseur[], p: V3, ry: number, f: () => void): void => {
  if (!bs.length) return f();
  bs[0].dans(p, ry, () => dans2(bs.slice(1), p, ry, f));
};

// ================================================================== PLACE
export const STAGE_Y = 0.4;
export const Z_STALLE = -5.0;
export const X_STALLE_G = -4.6;
export const X_STALLE_D = 4.6;
export const Z_POINTEUR = -5.84; // face avant de la colonne
export const Z_RAIL = -6.55; // poutres des curseurs (derrière les têtes)
export const PLAQUE_Y = 9.1;
export const COLONNE_X = 1.0;
/** Z des bords de l'estrade et marches */
export const ESTRADE = { x0: -9.6, x1: 9.6, z0: -8.4, z1: -2.4 };
export const TOUR = { x: 4, z: -36, yCadran: 27, rCadran: 4.2 };
export const FONTAINE: V3 = [-19, 0, 7];

export type DonneesPlace = { lampes: V3[]; fenetres: V3[]; lanternesToise: V3[]; bannieres: Array<{ p: V3; ry: number }>; fenetresProches: V3[] };

type OptMaison = { w: number; d: number; etages: number; plat: string; toit: string; seed: number; porteX?: number; lum?: number; hr?: number; cheminee?: boolean; volet?: string };
function maison(b: Batisseur, L: Batisseur, p: V3, ry: number, o: OptMaison, fen: V3[], ban: Array<{ p: V3; ry: number }>) {
  const { w, d, etages } = o;
  const fh = 3.9;
  const hBase = 2.3;
  const h = hBase + etages * fh;
  dans2([b, L], p, ry, () => {
    // soubassement de pierre
    ext(b, -w / 2 - 0.1, w / 2 + 0.1, 0, hBase, -d, 0.12, C.pierre[Math.floor(alea(o.seed) * 3)]);
    for (let x = -w / 2; x < w / 2 - 0.5; x += 1.4) ext(b, x + 0.02, x + 0.05, 0.1, hBase - 0.05, 0.1, 0.14, "#8C7350");
    ext(b, -w / 2 - 0.16, w / 2 + 0.16, hBase - 0.14, hBase + 0.12, -d, 0.2, C.bois);
    const nb = Math.max(2, Math.round(w / 3.6));
    for (let e = 0; e < etages; e++) {
      const y0 = hBase + e * fh;
      const sail = e > 0 ? 0.55 : 0;
      ext(b, -w / 2 - sail * 0.0, w / 2, y0, y0 + fh, -d, sail + 0.02, o.plat);
      // poutres horizontales (sablière, entrait) et montants
      ext(b, -w / 2 - 0.1, w / 2 + 0.1, y0 - 0.1, y0 + 0.24, -d, sail + 0.2, C.bois);
      ext(b, -w / 2 - 0.1, w / 2 + 0.1, y0 + fh - 0.3, y0 + fh, -d, sail + 0.14, C.bois);
      if (e > 0) {
        // encorbellement : consoles sous l'étage
        for (let k = 0; k <= nb; k++) {
          const x = -w / 2 + (k * w) / nb;
          ext(b, x - 0.16, x + 0.16, y0 - 0.55, y0, sail - 0.55, sail + 0.1, C.bois);
        }
      }
      for (let k = 0; k <= nb; k++) {
        const x = -w / 2 + (k * w) / nb;
        ext(b, x - 0.17, x + 0.17, y0, y0 + fh, sail - 0.02, sail + 0.14, C.bois);
      }
      // croix de Saint-André dans quelques panneaux
      for (let k = 0; k < nb; k++) {
        const x = -w / 2 + ((k + 0.5) * w) / nb;
        const wx = w / nb;
        const lenD = Math.hypot(wx - 0.4, fh - 0.5);
        const a = Math.atan2(fh - 0.5, wx - 0.4);
        if (alea(o.seed * 7 + e * 3 + k) > 0.55) b.boite([x, y0 + fh / 2, sail + 0.08], [lenD, 0.15, 0.1], C.bois, [0, 0, a]);
        else if (alea(o.seed * 11 + e * 5 + k) > 0.6) b.boite([x, y0 + fh / 2, sail + 0.08], [lenD, 0.15, 0.1], C.bois, [0, 0, -a]);
        // fenêtre du panneau
        const wy = y0 + 0.95;
        const porte = e === 0 && o.porteX !== undefined && Math.abs(x - o.porteX) < 1.9;
        if (porte) continue;
        const allume = alea(o.seed * 13 + e * 7 + k * 3) < (o.lum ?? 0.4);
        ext(b, x - 0.78, x + 0.78, wy - 0.12, wy + 2.15, sail, sail + 0.2, C.boisF);
        if (allume) {
          ext(L, x - 0.62, x + 0.62, wy, wy + 1.95, sail + 0.02, sail + 0.24, C.chaud, 0.95);
          fen.push([p[0] + x * Math.cos(ry) + (sail + 0.6) * Math.sin(ry), wy + 1, p[2] - x * Math.sin(ry) + (sail + 0.6) * Math.cos(ry)]);
        } else ext(b, x - 0.62, x + 0.62, wy, wy + 1.95, sail + 0.02, sail + 0.24, C.vitre);
        ext(b, x - 0.04, x + 0.04, wy, wy + 1.95, sail + 0.22, sail + 0.3, C.boisF);
        ext(b, x - 0.62, x + 0.62, wy + 0.95, wy + 1.03, sail + 0.22, sail + 0.3, C.boisF);
        // volets
        const vol = o.volet ?? C.volet[Math.floor(alea(o.seed + k) * C.volet.length)];
        for (const s of [-1, 1]) {
          ext(b, x + s * 0.84 - 0.2, x + s * 0.84 + 0.2, wy - 0.05, wy + 2.05, sail + 0.0, sail + 0.14, vol);
          for (let l = 0; l < 6; l++) ext(b, x + s * 0.84 - 0.18, x + s * 0.84 + 0.18, wy + 0.1 + l * 0.32, wy + 0.18 + l * 0.32, sail + 0.12, sail + 0.17, "#00000022".length ? "#3B2412" : vol);
        }
        // bac à fleurs
        if (alea(o.seed * 17 + e * 9 + k) > 0.4) {
          ext(b, x - 0.7, x + 0.7, wy - 0.5, wy - 0.05, sail + 0.1, sail + 0.5, "#6B4527");
          for (let f = 0; f < 5; f++) b.boule([x - 0.55 + f * 0.28, wy - 0.02 + alea(f + k) * 0.12, sail + 0.32], [0.16, 0.16, 0.16], ["#C23B22", "#E8A21E", "#E8D3A0", "#B5532E", "#D86A2A"][(f + k) % 5], 0);
        }
      }
    }
    // porte au rez-de-chaussée : arc de bois, ferrures, marches
    if (o.porteX !== undefined) {
      const x = o.porteX;
      ext(b, x - 1.3, x + 1.3, 0, 3.8, 0.0, 0.34, C.pierre[1]);
      ext(b, x - 1.0, x + 1.0, 0.12, 3.35, 0.2, 0.46, C.boisF);
      ext(b, x - 0.92, x + 0.92, 0.2, 3.25, 0.4, 0.5, C.boisM);
      ext(b, x - 0.02, x + 0.02, 0.2, 3.25, 0.48, 0.54, C.boisF);
      for (const yy of [0.9, 2.3]) ext(b, x - 0.9, x + 0.9, yy, yy + 0.18, 0.48, 0.55, C.fer);
      ext(b, x + 0.5, x + 0.68, 1.55, 1.73, 0.5, 0.62, C.laiton);
      for (let i = 0; i < 2; i++) ext(b, x - 1.5 + i * 0.2, x + 1.5 - i * 0.2, 0, 0.2 + i * 0.2, 0.3, 1.6 - i * 0.55, C.pierre[i + 1]);
      // auvent à tuiles au-dessus
      ext(b, x - 1.7, x + 1.7, 3.8, 4.0, 0.0, 1.3, C.boisM, 1);
      b.boite([x, 4.28, 0.64], [3.5, 0.2, 1.6], C.toit[0], [0.38, 0, 0]);
    }
    toitPignon(b, w, d, h, o.plat, C.toit[Math.floor(alea(o.seed * 3) * C.toit.length)], o.hr ?? w * 0.42);
    // lucarne dans le pignon
    const hr = o.hr ?? w * 0.42;
    ext(b, -0.8, 0.8, h + hr * 0.18, h + hr * 0.18 + 1.6, 0.0, 0.1, C.boisF);
    if (alea(o.seed * 5) > 0.5) ext(L, -0.62, 0.62, h + hr * 0.18 + 0.12, h + hr * 0.18 + 1.45, 0.05, 0.14, C.chaud, 0.9);
    else ext(b, -0.62, 0.62, h + hr * 0.18 + 0.12, h + hr * 0.18 + 1.45, 0.05, 0.14, C.vitre);
    ext(b, -0.9, 0.9, h + hr * 0.18 + 1.6, h + hr * 0.18 + 1.78, -0.05, 0.3, C.boisM);
    if (o.cheminee) {
      ext(b, w * 0.18, w * 0.18 + 1.2, h + 1.5, h + 5.6, -d * 0.6, -d * 0.6 + 1.2, "#8A5A3A");
      ext(b, w * 0.18 - 0.14, w * 0.18 + 1.34, h + 5.6, h + 5.9, -d * 0.6 - 0.14, -d * 0.6 + 1.34, "#4A2C1B");
    }
    // enseigne en fer forgé (pictogramme sans texte)
    if (alea(o.seed * 19) > 0.45 && o.porteX !== undefined) {
      const sx = o.porteX + 2.0;
      ext(b, sx - 0.08, sx + 0.08, 4.1, 4.2, 0.1, 1.5, C.fer);
      ext(b, sx - 0.5, sx + 0.5, 3.2, 4.0, 1.2, 1.28, ["#C28A3A", "#8E3B1F", "#E8D3A0", "#5C6B3A"][Math.floor(alea(o.seed) * 4)]);
      ext(b, sx - 0.3, sx + 0.3, 3.4, 3.8, 1.28, 1.32, "#FFE3A8");
    }
    if (alea(o.seed * 23) > 0.5) ban.push({ p: [p[0] + 0, 7.5, p[2]], ry });
  });
}

/** Lanterne sur poteau de bois ferré : renvoie la position de la flamme. */
function lanterne(b: Batisseur, L: Batisseur, p: V3, h = 6.0): V3 {
  ext(b, p[0] - 0.3, p[0] + 0.3, 0, 0.4, p[2] - 0.3, p[2] + 0.3, C.pierre[1]);
  b.cylindre([p[0], 0.4, p[2]], 0.16, h, C.fer, 6, 0.1);
  ext(b, p[0] - 0.5, p[0] + 0.5, h + 0.2, h + 0.34, p[2] - 0.5, p[2] + 0.5, C.fer);
  ext(L, p[0] - 0.36, p[0] + 0.36, h + 0.34, h + 1.2, p[2] - 0.36, p[2] + 0.36, C.chaud, 1.0);
  for (const [dx, dz] of [[-0.4, -0.4], [0.4, -0.4], [-0.4, 0.4], [0.4, 0.4]]) ext(b, p[0] + dx - 0.04, p[0] + dx + 0.04, h + 0.34, h + 1.2, p[2] + dz - 0.04, p[2] + dz + 0.04, C.fer);
  b.cone([p[0], h + 1.2, p[2]], 0.64, 0.5, C.fer, 4, Math.PI / 4);
  ext(b, p[0] - 0.62, p[0] + 0.62, h - 1.2, h - 1.14, p[2] - 0.03, p[2] + 0.03, C.fer);
  return [p[0], h + 0.8, p[2]];
}
/** Guirlande de fanions (triangles de couleur) entre deux points. */
function fanions(b: Batisseur, a: V3, c: V3, n = 14, creux = 1.4, seed = 0) {
  const cols = ["#A9482A", "#E3B04A", "#EDD8A4", "#7E2F18", "#C98A3E", "#5C6B3A"];
  const pt = (k: number): V3 => [a[0] + (c[0] - a[0]) * k, a[1] + (c[1] - a[1]) * k - creux * 4 * k * (1 - k), a[2] + (c[2] - a[2]) * k];
  for (let i = 0; i < n; i++) {
    const k0 = i / n;
    const k1 = (i + 0.6) / n;
    const p0 = pt(k0);
    const p1 = pt(k1);
    const pm = pt((k0 + k1) / 2);
    const col = cols[Math.floor(alea(seed + i * 3) * cols.length)];
    b.quad(p0, p1, [pm[0], pm[1] - 1.1, pm[2]], [pm[0], pm[1] - 1.1, pm[2]], col, 1.05);
    b.quad(p1, p0, [pm[0], pm[1] - 1.1, pm[2]], [pm[0], pm[1] - 1.1, pm[2]], col, 0.8);
  }
}
function arbre(b: Batisseur, p: V3, h: number, seed: number) {
  ext(b, p[0] - 0.7, p[0] + 0.7, 0, 0.7, p[2] - 0.7, p[2] + 0.7, C.pierre[0]);
  ext(b, p[0] - 0.3, p[0] + 0.3, 0.7, h, p[2] - 0.3, p[2] + 0.3, C.boisF);
  for (let k = 0; k < 6; k++) {
    const a = k * 1.1 + alea(seed + k) * 2;
    b.boule([p[0] + Math.sin(a) * 1.6, h + 1.2 + alea(seed + k * 3) * 1.8, p[2] + Math.cos(a) * 1.6], [1.9, 1.5, 1.9], C.feuille[(k + seed) % 4], 0, a);
  }
  b.boule([p[0], h + 2.7, p[2]], [2.2, 1.6, 2.2], C.feuille[seed % 4], 0);
}
function etal(b: Batisseur, p: V3, seed: number) {
  // étal de marché : quatre poteaux, auvent à rayures, table et caisses de fruits
  for (const [dx, dz] of [[-2.2, -1.5], [2.2, -1.5], [-2.2, 1.5], [2.2, 1.5]]) ext(b, p[0] + dx - 0.1, p[0] + dx + 0.1, 0, dz < 0 ? 5.2 : 4.4, p[2] + dz - 0.1, p[2] + dz + 0.1, C.boisM);
  for (let i = 0; i < 8; i++) {
    const x = p[0] - 2.6 + i * 0.65;
    b.boite([x + 0.32, 4.85, p[2]], [0.64, 0.12, 3.9], i % 2 ? "#EDD8A4" : C.rouille, [0.2, 0, 0]);
  }
  ext(b, p[0] - 2.4, p[0] + 2.4, 1.9, 2.1, p[2] - 0.9, p[2] + 0.5, C.boisC);
  for (const dx of [-2.1, 2.1]) ext(b, p[0] + dx - 0.12, p[0] + dx + 0.12, 0, 1.9, p[2] - 0.8, p[2] - 0.55, C.boisM);
  for (let i = 0; i < 9; i++) {
    const cc = ["#C23B22", "#D8892B", "#E8C34A", "#7A9A3A", "#B5532E", "#C98A3E"][(i + seed) % 6];
    b.boule([p[0] - 2.0 + i * 0.5, 2.28, p[2] - 0.3 + (i % 2) * 0.3], [0.26, 0.24, 0.26], cc, 0);
  }
  ext(b, p[0] - 1.9, p[0] - 0.5, 0, 1.0, p[2] + 0.7, p[2] + 1.6, C.boisC);
  ext(b, p[0] + 0.4, p[0] + 1.9, 0, 0.9, p[2] + 0.7, p[2] + 1.5, C.boisM);
  b.boule([p[0] - 1.2, 1.15, p[2] + 1.15], [0.6, 0.35, 0.5], "#D8892B", 0);
  b.boule([p[0] + 1.1, 1.05, p[2] + 1.1], [0.55, 0.3, 0.45], "#C23B22", 0);
}
function tonneau(b: Batisseur, p: V3, h = 1.7, r = 0.8) {
  b.cylindre([p[0], 0, p[2]], r * 0.88, h, C.boisC, 9, r);
  b.cylindre([p[0], h * 0.28, p[2]], r * 1.02, 0.1, C.fer, 9);
  b.cylindre([p[0], h * 0.7, p[2]], r * 1.02, 0.1, C.fer, 9);
}
function caisse(b: Batisseur, p: V3, s = 1, ry = 0) {
  b.dans(p, ry, () => {
    ext(b, -0.7 * s, 0.7 * s, 0, 1.1 * s, -0.55 * s, 0.55 * s, C.boisC);
    for (const y of [0.3, 0.7]) ext(b, -0.72 * s, 0.72 * s, y * s, (y + 0.07) * s, -0.57 * s, 0.57 * s, C.boisM);
  });
}
function banc(b: Batisseur, p: V3, ry: number) {
  b.dans(p, ry, () => {
    ext(b, -1.6, 1.6, 1.05, 1.22, -0.35, 0.35, C.boisC);
    ext(b, -1.6, 1.6, 1.8, 1.95, -0.4, -0.3, C.boisC);
    ext(b, -1.6, 1.6, 1.4, 1.5, -0.4, -0.3, C.boisC);
    for (const x of [-1.3, 1.3]) ext(b, x - 0.1, x + 0.1, 0, 1.05, -0.3, 0.3, C.fer);
    for (const x of [-1.3, 1.3]) ext(b, x - 0.08, x + 0.08, 1.05, 1.95, -0.42, -0.34, C.fer);
  });
}

function fontaine(b: Batisseur, p: V3) {
  b.dans(p, 0, () => {
    b.cylindre([0, 0, 0], 4.1, 1.05, C.pierre[1], 8);
    b.cylindre([0, 1.05, 0], 3.7, 0.14, C.pierre[2], 8);
    b.cylindre([0, 0.8, 0], 3.5, 0.06, "#7FA9A6", 8);
    b.cylindre([0, 0.86, 0], 0.9, 3.0, C.pierre[0], 8, 0.55);
    b.cylindre([0, 3.7, 0], 1.9, 0.5, C.pierre[1], 8, 1.5);
    b.cylindre([0, 4.2, 0], 1.55, 0.1, "#7FA9A6", 8);
    b.cylindre([0, 4.2, 0], 0.3, 1.1, C.pierre[0], 6, 0.18);
    b.boule([0, 5.5, 0], [0.5, 0.5, 0.5], C.laiton, 1);
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4 + Math.PI / 8;
      ext(b, Math.sin(a) * 3.6 - 0.35, Math.sin(a) * 3.6 + 0.35, 1.2, 1.55, Math.cos(a) * 3.6 - 0.35, Math.cos(a) * 3.6 + 0.35, C.pierre[2]);
    }
  });
}

/** Hôtel de ville avec sa tour (cadran dessiné par Decor) : au fond de la place, derrière la Toise. */
function hotelDeVille(b: Batisseur, L: Batisseur) {
  dans2([b, L], [TOUR.x - 4, 0, -30], 0, () => {
    const W = 36;
    ext(b, -W / 2, W / 2, 0, 2.6, -14, 0.5, C.pierre[0]);
    ext(b, -W / 2, W / 2, 2.6, 13.4, -14, 0.0, "#E0B976");
    ext(b, -W / 2 - 0.3, W / 2 + 0.3, 13.4, 14.2, -14.4, 0.8, C.bois);
    for (let i = 0; i < 6; i++) {
      const x = -W / 2 + 3 + i * 5.8;
      ext(b, x - 1.2, x + 1.2, 0, 2.8, 0.3, 2.0, C.pierre[1]);
      ext(b, x - 0.9, x + 0.9, 0.0, 2.4, 0.2, 0.6, C.boisF);
      ext(b, x - 1.1, x + 1.1, 5.0, 9.2, 0.0, 0.3, C.boisF);
      ext(L, x - 0.9, x + 0.9, 5.2, 9.0, 0.02, 0.36, C.chaud, 0.92);
      ext(b, x - 0.04, x + 0.04, 5.2, 9.0, 0.3, 0.4, C.boisF);
      ext(b, x - 0.9, x + 0.9, 7.0, 7.08, 0.3, 0.4, C.boisF);
    }
    for (let i = 0; i < 7; i++) {
      const x = -W / 2 + 4.5 + i * 4.6;
      ext(b, -0.3 + x - 0.0, x + 0.3, 2.6, 13.4, 0.0, 0.32, C.bois);
    }
    toitPignon(b, 12, 12, 13.4, "#E0B976", C.toit[0], 4.4);
    // tour carrée
    dans2([b, L], [4, 0, -6], 0, () => {
      ext(b, -3.8, 3.8, 13.4, 31, -5, 2.4, "#D79A48");
      for (const x of [-3.8, 3.7]) ext(b, x - 0.2, x + 0.35, 13.4, 31, -5.2, 2.6, C.bois);
      for (const y of [18, 24, 30.4]) ext(b, -4.2, 4.2, y, y + 0.5, -5.4, 2.8, C.bois);
      b.cone([0, 31, -1.3], 6.3, 8.5, C.toit[2], 4, Math.PI / 4);
      ext(b, -0.1, 0.1, 39, 42, -1.4, -1.2, C.fer);
      ext(b, -0.8, 0.8, 41, 41.3, -1.4, -1.2, C.fer);
      // beffroi : baies
      ext(b, -2.4, 2.4, 31, 36, -3.7, 1.0, "#C98B58");
    });
  });
}

function place(b: Batisseur, L: Batisseur): DonneesPlace {
  const fen: V3[] = [];
  const lampes: V3[] = [];
  const ban: Array<{ p: V3; ry: number }> = [];
  const lanternesToise: V3[] = [];
  b.dans(PLACE, 0, () => {
    // sol : base sombre (les pavés sont une texture posée par Decor)
    ext(b, -220, 220, -0.5, 0, -220, 220, "#5E4A36");
    // trottoirs et soubassement des façades
    ext(b, -34, 34, 0, 0.18, -31.5, -29.5, C.pierre[2]);
    ext(b, -34, 34, 0, 0.18, 33.5, 35.5, C.pierre[2]);
    // hôtel de ville au fond
    hotelDeVille(b, L);
    // rangées de maisons à colombages autour de la place
    const rang = (n: number, x0: number, step: number, mk: (i: number, x: number) => { p: V3; ry: number }, seed0: number, skip: (i: number) => boolean = () => false) => {
      for (let i = 0; i < n; i++) {
        if (skip(i)) continue;
        const x = x0 + i * step;
        const { p, ry } = mk(i, x);
        const w = 11 + alea(seed0 + i * 3) * 4;
        maison(b, L, p, ry, {
          w,
          d: 12,
          etages: 2 + (alea(seed0 + i * 5) > 0.5 ? 1 : 0),
          plat: C.platre[(i * 3 + seed0) % C.platre.length],
          toit: "",
          seed: seed0 + i,
          porteX: alea(seed0 + i * 9) > 0.3 ? (alea(seed0 + i) - 0.5) * (w - 6) : undefined,
          lum: 0.45,
          cheminee: alea(seed0 + i * 7) > 0.5,
        }, fen, ban);
      }
    };
    // rangée du fond (façades vers +z), de part et d'autre de l'hôtel de ville
    rang(9, -64, 14.4, (_i, x) => ({ p: [x, 0, -30], ry: 0 }), 10, (i) => Math.abs(-64 + i * 14.4 - 4) < 20);
    // côtés gauche (x = -32, façades vers +x) et droit (x = 32, façades vers -x)
    rang(7, -26, 14.2, (_i, z) => ({ p: [-32, 0, z], ry: Math.PI / 2 }), 30);
    rang(7, -26, 14.2, (_i, z) => ({ p: [32, 0, z], ry: -Math.PI / 2 }), 50, (i) => i === 3 || i === 4);
    // rangée de devant (façades vers -z)
    rang(8, -50, 14.4, (_i, x) => ({ p: [x, 0, 36], ry: Math.PI }), 70, (i) => Math.abs(-50 + i * 14.4) < 3);
    // rue qui s'éloigne à droite (z de 8 à 22) : deux murs d'ombre au loin
    ext(b, 32, 66, 0, 16, 7.4, 8.2, "#C98B58");
    ext(b, 32, 66, 0, 18, 22.2, 23.0, "#D79A48");
    ext(b, 66, 68, 0, 20, 7.4, 23, "#B8641F");
    // fontaine, arbres, étals, bancs
    fontaine(b, FONTAINE);
    arbre(b, [-27, 0, -14], 3.2, 1);
    arbre(b, [-24, 0, 22], 3.4, 2);
    arbre(b, [26, 0, -20], 3.2, 3);
    arbre(b, [14, 0, 27], 3.0, 4);
    etal(b, [24, 0, -2], 1);
    etal(b, [24, 0, 4.4], 2);
    etal(b, [-27, 0, -4], 3);
    for (const [x, z, ry] of [[-19, 14, 0], [-12, 8, -1.5708], [11.5, 11, 1.5708], [-11, -2, 1.5708], [20, 18, Math.PI]] as Array<[number, number, number]>) banc(b, [x, 0, z], ry);
    for (const [x, z] of [[-26, -24], [-26.6, -22.6], [27, -27], [-12, -28], [8, 31], [-30, 12]] as Array<[number, number]>) tonneau(b, [x, 0, z]);
    for (const [x, z, s, r] of [[-22, -27, 1, 0.3], [-20.6, -27, 0.9, -0.2], [-21.4, -27, 0.8, 0.1], [20, -27.5, 1, 0.4], [13, 31, 1, 0.2], [14.5, 31.3, 0.8, -0.3], [-29, 24, 1, 1]] as Array<[number, number, number, number]>) caisse(b, [x, 0, z], s, r);
    // lanternes le long de la file et autour de la Toise
    for (const [x, z] of [[-8.4, 3], [8.4, 3], [-8.4, 11], [8.4, 11], [-8.4, 19], [8.4, 19], [-14, -9], [14, -9], [-22, 18], [22, 12], [-22, -16], [23, -14]] as Array<[number, number]>) lampes.push(lanterne(b, L, [x, 0, z], 5.6));
    // guirlandes de fanions entre les lanternes et les façades
    for (const z of [3, 11, 19]) fanions(b, [-8.4, 7.4, z], [8.4, 7.4, z], 16, 1.1, z * 3);
    fanions(b, [-8.4, 7.4, 3], [-8.4, 7.4, 19], 12, 0.7, 40);
    fanions(b, [8.4, 7.4, 3], [8.4, 7.4, 19], 12, 0.7, 41);
    fanions(b, [-22, 7.4, 18], [-8.4, 7.4, 11], 12, 1.2, 55);
    fanions(b, [22, 7.4, 12], [8.4, 7.4, 11], 12, 1.2, 56);
    fanions(b, [-31.6, 10.5, -6], [-14, 7.4, -9], 14, 1.6, 57);
    fanions(b, [31.6, 10.5, -6], [14, 7.4, -9], 14, 1.6, 58);

    // ----------------------------------------------------------- LA TOISE
    const E = ESTRADE;
    ext(b, E.x0, E.x1, 0, STAGE_Y, E.z0, E.z1, C.boisC);
    for (let x = E.x0; x < E.x1; x += 1.2) ext(b, x, x + 0.04, STAGE_Y, STAGE_Y + 0.02, E.z0, E.z1, C.boisM);
    ext(b, E.x0 - 0.2, E.x1 + 0.2, 0, STAGE_Y + 0.05, E.z1, E.z1 + 0.25, C.boisM);
    for (let i = 0; i < 2; i++) ext(b, -3.4 + 0.0, 3.4, 0, 0.2 + i * 0.2, E.z1 + 0.25 + (1 - i) * 0.0, E.z1 + 0.25 + 1.5 - i * 0.7, C.boisC);
    // poteaux extérieurs, colonne centrale, linteau
    const poteau = (x: number) => {
      ext(b, x - 0.3, x + 0.3, STAGE_Y, 7.6, Z_RAIL - 0.3, Z_RAIL + 0.3, C.boisM);
      ext(b, x - 0.42, x + 0.42, STAGE_Y, STAGE_Y + 0.5, Z_RAIL - 0.42, Z_RAIL + 0.42, C.bois);
      ext(b, x - 0.38, x + 0.38, 7.2, 7.6, Z_RAIL - 0.38, Z_RAIL + 0.38, C.laiton);
      b.boule([x, 8.0, Z_RAIL], [0.34, 0.45, 0.34], C.laiton, 1);
      ext(b, x - 0.09, x + 0.09, STAGE_Y + 0.5, 7.2, Z_RAIL + 0.3, Z_RAIL + 0.36, C.laiton); // rail de laiton
    };
    poteau(-8.2);
    poteau(8.2);
    ext(b, -COLONNE_X, COLONNE_X, STAGE_Y, 7.4, -6.9, -5.9, C.boisM);
    ext(b, -COLONNE_X - 0.2, COLONNE_X + 0.2, STAGE_Y, STAGE_Y + 0.6, -7.1, -5.7, C.bois);
    ext(b, -COLONNE_X - 0.15, COLONNE_X + 0.15, 7.0, 7.5, -7.05, -5.75, C.laiton);
    ext(b, -8.7, 8.7, 7.0, 7.9, Z_RAIL - 0.45, Z_RAIL + 0.45, C.bois);
    ext(b, -8.7, 8.7, 7.6, 7.74, Z_RAIL + 0.45, Z_RAIL + 0.52, C.laiton);
    ext(b, -8.7, 8.7, 7.2, 7.3, Z_RAIL + 0.45, Z_RAIL + 0.52, C.laiton);
    // panneau du fond (planches graduées) derrière les stalles, dessiné par Decor ; cadre
    ext(b, -8.2, 8.2, STAGE_Y, 7.0, -7.9, -7.6, C.bois);
    // pupitre du Toiseur (livre ouvert), banc de l'estrade
    ext(b, -1.5, 1.5, STAGE_Y, 2.3, -3.9, -3.2, C.boisM);
    b.boite([0, 2.55, -3.55], [3.3, 0.14, 1.1], C.boisC, [0.35, 0, 0]);
    ext(b, -1.2, 1.2, 2.5, 2.62, -3.9, -3.2, C.boisF);
    ext(b, -1.5, 1.5, 2.3, 2.42, -3.95, -3.15, C.laiton);
    // panneau de fond du toit de la Toise : petit toit à deux pans au-dessus de la plaque
    ext(b, -5.0, 5.0, 10.35, 10.5, Z_RAIL - 0.05, Z_RAIL + 0.1, C.bois);
    toitPignonLocal(b, [0, 10.4, Z_RAIL + 0.6], 11, 3.2, 1.7, C.toit[0]);
    for (const x of [-4.4, 4.4]) ext(b, x - 0.2, x + 0.2, 7.9, 10.4, Z_RAIL - 0.2, Z_RAIL + 0.2, C.boisM);
    ext(b, -4.7, 4.7, PLAQUE_Y - 1.65, PLAQUE_Y - 1.5, Z_RAIL + 0.1, Z_RAIL + 0.45, C.laiton);
    ext(b, -4.7, 4.7, PLAQUE_Y + 1.5, PLAQUE_Y + 1.65, Z_RAIL + 0.1, Z_RAIL + 0.45, C.laiton);
    ext(b, -4.7, -4.55, PLAQUE_Y - 1.65, PLAQUE_Y + 1.65, Z_RAIL + 0.1, Z_RAIL + 0.45, C.laiton);
    ext(b, 4.55, 4.7, PLAQUE_Y - 1.65, PLAQUE_Y + 1.65, Z_RAIL + 0.1, Z_RAIL + 0.45, C.laiton);
    // lanternes de l'estrade (quatre coins) et lampes d'alerte rouges sur les poteaux
    for (const [x, z] of [[-9.0, -2.8], [9.0, -2.8], [-9.0, -8.0], [9.0, -8.0]] as Array<[number, number]>) lanternesToise.push(lanterne(b, L, [x, STAGE_Y, z], 5.0));
    // barrière basse devant l'estrade
    for (let x = -9.4; x <= 9.4; x += 1.88) ext(b, x - 0.07, x + 0.07, STAGE_Y, 1.6, E.z1 - 0.08, E.z1 + 0.06, C.bois);
    // colliers de chaque côté, pile de souliers déposés (scène 9) : sur les marches
    // petits drapeaux sur le toit, girouette
    ext(b, -0.04, 0.04, 12.0, 14.2, Z_RAIL + 0.55, Z_RAIL + 0.63, C.fer);
    b.boite([0.5, 13.5, Z_RAIL + 0.6], [1.0, 0.7, 0.05], C.rouille);
    // bannières à la règle sur les façades proches (accrochées par Decor)
    // bordures de la place : plots de pierre
    for (let a = 0; a < 26; a++) {
      const t = (a / 26) * Math.PI * 2;
      if (Math.sin(t) > 0.1 && Math.cos(t) < 0) continue;
      ext(b, Math.sin(t) * 29 - 0.4, Math.sin(t) * 29 + 0.4, 0, 0.7, Math.cos(t) * 26 - 0.4, Math.cos(t) * 26 + 0.4, C.pierre[a % 3]);
    }
    // lointain : toits d'une ville qui monte dans la brume ambrée
    for (let k = 0; k < 60; k++) {
      const a = (k / 60) * Math.PI * 2;
      const r = 100 + alea(k * 3) * 50;
      const w = 12 + alea(k * 5) * 10;
      const h = 16 + alea(k * 7) * 30;
      b.boite([Math.sin(a) * r, h / 2, Math.cos(a) * r], [w, h, w * 0.9], k % 3 ? "#B8803F" : "#A86A3A", [0, a, 0]);
      b.cone([Math.sin(a) * r, h, Math.cos(a) * r], w * 0.7, 8 + alea(k) * 6, k % 2 ? "#8E3A22" : "#A4502A", 4, a + Math.PI / 4);
    }
  });
  return { lampes: lampes.map((l) => [l[0], l[1], l[2]] as V3), fenetres: fen, lanternesToise, bannieres: ban, fenetresProches: fen.filter((_, i) => i % 2 === 0) };
}
/** Petit toit à deux pans (ridge selon x) au-dessus de la plaque. */
function toitPignonLocal(b: Batisseur, p: V3, w: number, d: number, h: number, couleur: string) {
  const a = Math.atan2(h, d / 2);
  const L = Math.hypot(d / 2, h) + 0.3;
  for (const s of [-1, 1]) b.boite([p[0], p[1] + h / 2 + 0.1, p[2] + (s * d) / 4], [w, 0.22, L], couleur, [s * a, 0, 0]);
  b.boite([p[0], p[1] + h + 0.2, p[2]], [w, 0.24, 0.5], C.bois);
  // pignons pleins aux deux bouts
  for (const s of [-1, 1]) {
    const sh = new THREE.Shape();
    sh.moveTo(-d / 2, 0);
    sh.lineTo(d / 2, 0);
    sh.lineTo(0, h);
    sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.2, bevelEnabled: false });
    const ng = g.toNonIndexed();
    b.geo(ng, C.boisM, new THREE.Matrix4().compose(new THREE.Vector3(p[0] + s * (w / 2 - 0.1), p[1], p[2]), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI / 2, 0)), new THREE.Vector3(1, 1, 1)));
    g.dispose();
  }
}

// ================================================================== CUISINE
export const KC = { x0: -16, x1: 16, z0: -9, z1: 9, h: 7.2 };
export const CADRE = { x0: -2.88, x1: 2.88, jambe: 1.44, haut: 5.75, z: -8.78 };
export const COMPTOIR_H = 3.2;
export const TABLE = { x: -1.0, z: 2.6, r: 3.4, h: 2.5 };
export const TABOURET: V3 = [-6.2, 0, -6.1];
export const TABOURET_H = 1.05;
export const FENETRE_C = { z0: -3.4, z1: 3.4, y0: 2.6, y1: 6.2 };
export const ARCHE = { z0: -2.4, z1: 4.2, h: 5.4 };

export type DonneesCuisine = { lampe: V3; poele: V3 };
function cuisine(b: Batisseur, L: Batisseur): DonneesCuisine {
  const K = KC;
  b.dans(CUIS, 0, () => {
    // plancher (planches claires et foncées), plafond à poutres, murs en retrait
    for (let k = 0; k < 24; k++) ext(b, K.x0 + k * 1.34, K.x0 + k * 1.34 + 1.3, -0.2, 0, K.z0, K.z1, k % 2 ? "#A5764A" : "#946A42");
    for (const x of [-12, -6, 0, 6, 12]) ext(b, x - 0.3, x + 0.3, K.h - 0.5, K.h, K.z0, K.z1, C.bois);
    b.quad([K.x0, K.h, K.z0], [K.x0, K.h, K.z1], [K.x1, K.h, K.z1], [K.x1, K.h, K.z0], "#A6865A");
    ext(b, K.x0 - 0.8, K.x1 + 0.8, 0, K.h + 0.5, K.z0 - 0.8, K.z0, "#D7B57A"); // mur du fond (papier peint posé par Decor)
    ext(b, K.x0 - 0.8, K.x1 + 0.8, 0, K.h + 0.5, K.z1, K.z1 + 0.8, "#D7B57A");
    ext(b, K.x0 - 0.8, K.x0, 0, K.h + 0.5, K.z0, K.z1, "#D7B57A");
    // mur de droite (x = 16) : arche vers l'escalier
    ext(b, K.x1, K.x1 + 0.8, 0, K.h + 0.5, K.z0, ARCHE.z0, "#D7B57A");
    ext(b, K.x1, K.x1 + 0.8, 0, K.h + 0.5, ARCHE.z1, K.z1, "#D7B57A");
    ext(b, K.x1, K.x1 + 0.8, ARCHE.h, K.h + 0.5, ARCHE.z0, ARCHE.z1, "#D7B57A");
    // plinthes et lambris bas (sauf autour du cadre de porte)
    const lambris = (x0: number, x1: number, z: number, face: 1 | -1) => {
      ext(b, x0, x1, 0, 1.95, z, z + 0.12 * face, "#7A5334");
      ext(b, x0, x1, 1.95, 2.1, z - 0.03 * face, z + 0.2 * face, C.boisC);
      for (let x = x0 + 0.9; x < x1 - 0.3; x += 1.8) ext(b, x - 0.55, x + 0.55, 0.35, 1.7, z + 0.1 * face, z + 0.16 * face, "#8E6340");
    };
    lambris(K.x0, -3.2, K.z0, 1);
    lambris(3.2, K.x1, K.z0, 1);
    lambris(K.x0, K.x1, K.z1 - 0.12, -1);
    // lambris du mur gauche
    ext(b, K.x0, K.x0 + 0.12, 0, 1.95, K.z0, K.z1, "#7A5334");
    ext(b, K.x0, K.x0 + 0.2, 1.95, 2.1, K.z0, K.z1, C.boisC);
    ext(b, K.x1 - 0.12, K.x1, 0, 1.95, K.z0, ARCHE.z0, "#7A5334");
    ext(b, K.x1 - 0.12, K.x1, 0, 1.95, ARCHE.z1, K.z1, "#7A5334");
    // corniche
    ext(b, K.x0, K.x1, K.h - 0.6, K.h, K.z0, K.z0 + 0.3, C.boisC);
    ext(b, K.x0, K.x1, K.h - 0.6, K.h, K.z1 - 0.3, K.z1, C.boisC);

    // ---- le CADRE DE PORTE : jambages (traits dessinés par Decor), linteau, vantail condamné
    const c = CADRE;
    ext(b, c.x0, c.x0 + c.jambe, 0, c.haut, K.z0, c.z + 0.0, "#B79B6C");
    ext(b, c.x1 - c.jambe, c.x1, 0, c.haut, K.z0, c.z + 0.0, "#B79B6C");
    ext(b, c.x0 - 0.35, c.x1 + 0.35, c.haut, c.haut + 0.6, K.z0, c.z - 0.06, "#7A5334");
    ext(b, c.x0 - 0.5, c.x1 + 0.5, c.haut + 0.6, c.haut + 0.82, K.z0, c.z - 0.16, C.boisC);
    ext(b, c.x0 + c.jambe, c.x1 - c.jambe, 0, c.haut, K.z0, K.z0 + 0.16, "#3E2814");
    for (let x = c.x0 + c.jambe + 0.45; x < c.x1 - c.jambe; x += 0.9) ext(b, x - 0.02, x + 0.02, 0.05, c.haut - 0.05, K.z0 + 0.15, K.z0 + 0.2, "#2A1A0A");
    ext(b, c.x0 + c.jambe, c.x1 - c.jambe, 2.6, 2.8, K.z0 + 0.15, K.z0 + 0.22, "#2A1A0A");
    ext(b, c.x0 + c.jambe + 0.25, c.x0 + c.jambe + 0.5, 2.9, 3.9, K.z0 + 0.2, K.z0 + 0.3, C.laitonF);
    ext(b, c.x0 + c.jambe, c.x1 - c.jambe, 0, 0.12, K.z0, c.z, "#7A5334");
    ext(b, c.x0 - 0.2, c.x1 + 0.2, 0, 0.35, K.z0, c.z + 0.1, "#7A5334");

    // ---- poêle à bois (fond gauche), tuyau, casseroles suspendues
    ext(b, -14.2, -10.4, 0, 3.4, -8.6, -5.8, "#2E2A28");
    ext(b, -14.4, -10.2, 3.4, 3.7, -8.8, -5.6, "#1E1B1A");
    ext(b, -13.5, -11.1, 0.5, 2.2, -5.84, -5.7, "#1A1514");
    ext(L, -13.1, -11.5, 0.8, 1.7, -5.8, -5.72, "#FF9A3C", 1.3);
    for (const x of [-13.9, -10.7]) ext(b, x - 0.12, x + 0.12, 0, 0.5, -8.4, -8.2, "#1E1B1A");
    b.cylindre([-12.3, 3.7, -7.2], 0.55, K.h - 3.7, "#2E2A28", 8);
    b.cylindre([-12.0, 3.7, -7.0], 0.9, 0.5, "#8E3B1F", 8, 0.7);
    b.cylindre([-12.8, 3.7, -7.0], 0.8, 0.8, C.cuivre, 8, 0.7);
    ext(b, -14.4, -10.2, 0.0, 0.2, -8.8, -5.6, "#1E1B1A");
    // plan de travail trop haut (3,2), éviers, armoires basses
    ext(b, -9.2, -3.5, 0, COMPTOIR_H - 0.25, -8.8, -7.0, "#8A5E38");
    ext(b, -9.4, -3.3, COMPTOIR_H - 0.25, COMPTOIR_H, -8.9, -6.8, "#C9A878");
    for (let i = 0; i < 4; i++) {
      const x = -8.6 + i * 1.4;
      ext(b, x - 0.6, x + 0.6, 0.3, COMPTOIR_H - 0.5, -7.04, -7.0, "#A57544");
      ext(b, x - 0.1, x + 0.1, 1.5, 1.9, -7.1, -7.0, C.laiton);
    }
    ext(b, -7.2, -5.8, COMPTOIR_H, COMPTOIR_H + 0.12, -8.4, -7.4, "#6E7A7C"); // évier
    ext(b, -7.9, -7.8, COMPTOIR_H, COMPTOIR_H + 1.2, -8.6, -8.5, C.cuivre);
    ext(b, -7.9, -7.0, COMPTOIR_H + 1.15, COMPTOIR_H + 1.3, -8.6, -8.4, C.cuivre);
    // planche à découper, pain, pots, bols sur le plan de travail
    ext(b, -5.2, -4.0, COMPTOIR_H, COMPTOIR_H + 0.1, -8.3, -7.4, C.boisC);
    b.boule([-4.6, COMPTOIR_H + 0.45, -7.9], [0.7, 0.35, 0.4], "#C98B3E", 0);
    for (const [x, col] of [[-8.9, "#B5532E"], [-4.0, "#5C6B3A"], [-3.7, "#C98A3E"]] as Array<[number, string]>) b.cylindre([x, COMPTOIR_H, -8.2], 0.28, 0.8, col, 8);
    // étagères hautes (hors de portée de la mère) : bocaux, assiettes
    for (const y of [4.7, 5.9]) {
      ext(b, -9.4, -3.3, y, y + 0.16, -8.95, -8.1, C.boisC);
      for (const x of [-9.2, -3.5]) ext(b, x - 0.08, x + 0.08, y - 0.5, y, -8.9, -8.2, C.bois);
    }
    for (let i = 0; i < 9; i++) {
      const x = -9.0 + i * 0.65;
      b.cylindre([x, 4.86, -8.55], 0.24, 0.55 + (i % 3) * 0.1, ["#B5532E", "#C98A3E", "#5C6B3A", "#EDD8A4", "#8E3B1F"][i % 5], 8);
    }
    for (let i = 0; i < 6; i++) ext(b, -9.0 + i * 0.95, -8.2 + i * 0.95, 6.06, 6.8, -8.7, -8.62, i % 2 ? "#EDD8A4" : "#6B8A8A");
    // crochets à casseroles
    ext(b, -10.2, -3.8, 5.6, 5.68, -8.5, -8.42, C.fer);
    for (let i = 0; i < 4; i++) b.cylindre([-9.6 + i * 1.4, 4.7, -8.3], 0.45, 0.4, i % 2 ? C.cuivre : "#7A6A58", 8, 0.38);

    // ---- buffet à droite du cadre
    ext(b, 4.4, 10.8, 0, 3.8, -8.8, -7.2, "#7A4A2C");
    ext(b, 4.2, 11.0, 3.8, 4.0, -8.9, -7.0, C.boisC);
    for (let i = 0; i < 3; i++) {
      const x = 5.5 + i * 2.1;
      ext(b, x - 0.9, x + 0.9, 0.3, 3.5, -7.24, -7.2, "#8E6340");
      ext(b, x - 0.1, x + 0.1, 1.7, 2.1, -7.3, -7.2, C.laiton);
    }
    ext(b, 4.6, 10.6, 4.0, 7.0, -8.8, -8.3, "#6B4527");
    for (const y of [5.0, 6.0]) ext(b, 4.8, 10.4, y, y + 0.12, -8.35, -7.9, C.boisC);
    for (let i = 0; i < 6; i++) ext(b, 5.2 + i * 0.9, 5.9 + i * 0.9, 5.12, 5.9, -8.25, -8.2, i % 2 ? "#EDD8A4" : "#6B8A8A");
    for (let i = 0; i < 6; i++) ext(b, 5.2 + i * 0.9, 5.9 + i * 0.9, 6.12, 6.8, -8.25, -8.2, i % 2 ? "#6B8A8A" : "#EDD8A4");
    // horloge au mur
    ext(b, 11.4, 12.8, 5.0, 7.0, -8.9, -8.7, C.bois);
    b.cylindre([12.1, 5.4, -8.65], 0.6, 0.1, "#EDD8A4", 10);

    // ---- table ronde, tapis, chaises hautes, tabouret
    b.cylindre([TABLE.x, 0.01, TABLE.z], 4.8, 0.03, "#A9482A", 24);
    b.cylindre([TABLE.x, 0, TABLE.z], 0.55, TABLE.h - 0.1, "#6B4527", 8, 0.45);
    b.cylindre([TABLE.x, 0, TABLE.z], 1.7, 0.3, "#6B4527", 8, 0.5);
    for (const [dx, dz, a] of [[-4.4, 0.2, 1.5708], [0.4, 4.4, 3.1416], [3.8, -1.2, -1.2]] as Array<[number, number, number]>) {
      b.dans([TABLE.x + dx, 0, TABLE.z + dz], a, () => {
        ext(b, -0.75, 0.75, 1.55, 1.72, -0.7, 0.7, C.boisC);
        for (const x of [-0.62, 0.62]) for (const z of [-0.58, 0.58]) ext(b, x - 0.08, x + 0.08, 0, 1.55, z - 0.08, z + 0.08, C.boisM);
        ext(b, -0.72, 0.72, 1.72, 4.0, -0.74, -0.6, C.boisM);
        for (const x of [-0.4, 0, 0.4]) ext(b, x - 0.06, x + 0.06, 2.2, 3.8, -0.64, -0.56, C.boisF);
      });
    }
    const t0 = TABOURET;
    ext(b, t0[0] - 0.6, t0[0] + 0.6, TABOURET_H - 0.14, TABOURET_H, t0[2] - 0.6, t0[2] + 0.6, C.boisC);
    for (const [dx, dz] of [[-0.45, -0.45], [0.45, -0.45], [-0.45, 0.45], [0.45, 0.45]]) ext(b, t0[0] + dx - 0.07, t0[0] + dx + 0.07, 0, TABOURET_H - 0.14, t0[2] + dz - 0.07, t0[2] + dz + 0.07, C.boisM);
    ext(b, t0[0] - 0.5, t0[0] + 0.5, 0.4, 0.46, t0[2] - 0.5, t0[2] + 0.5, C.boisM);

    // ---- mur de gauche : fenêtre à rideaux
    const f = FENETRE_C;
    ext(b, K.x0 + 0.0, K.x0 + 0.5, f.y0 - 0.4, f.y1 + 0.4, f.z0 - 0.4, f.z1 + 0.4, C.boisC);
    ext(L, K.x0 + 0.05, K.x0 + 0.2, f.y0, f.y1, f.z0, f.z1, "#FFE0A0", 1.0);
    ext(b, K.x0 + 0.2, K.x0 + 0.34, f.y0, f.y1, (f.z0 + f.z1) / 2 - 0.08, (f.z0 + f.z1) / 2 + 0.08, C.boisM);
    ext(b, K.x0 + 0.2, K.x0 + 0.34, (f.y0 + f.y1) / 2 - 0.08, (f.y0 + f.y1) / 2 + 0.08, f.z0, f.z1, C.boisM);
    ext(b, K.x0 + 0.1, K.x0 + 1.1, f.y0 - 0.4, f.y0 - 0.2, f.z0 - 0.6, f.z1 + 0.6, C.boisC);
    for (let i = 0; i < 3; i++) b.cylindre([K.x0 + 0.6, f.y0 - 0.2, f.z0 + 1.2 + i * 2.4], 0.24, 0.5, ["#B5532E", "#C98A3E", "#5C6B3A"][i], 7, 0.3);
    ext(b, K.x0 + 0.1, K.x0 + 0.2, f.y1 + 0.5, f.y1 + 0.62, f.z0 - 1.2, f.z1 + 1.2, C.laitonF);
    // buffet bas sous la fenêtre ? non : bahut et panier
    ext(b, K.x0 + 0.1, K.x0 + 2.2, 0, 2.2, 5.0, 8.4, "#7A4A2C");
    ext(b, K.x0 + 0.0, K.x0 + 2.4, 2.2, 2.35, 4.9, 8.5, C.boisC);
    ext(b, K.x0 + 3.0, K.x0 + 4.4, 0, 1.4, -8.2, -6.8, "#A57544");
    for (let y = 0.3; y < 1.4; y += 0.3) ext(b, K.x0 + 2.95, K.x0 + 4.45, y, y + 0.06, -8.25, -6.75, "#7A5334");

    // ---- mur de droite : arche, crochets à manteaux, bois en pile ; escalier derrière
    for (const z of [-7.4, -6.2, -5.0, -3.8]) {
      ext(b, K.x1 - 0.2, K.x1, 4.4, 4.5, z - 0.06, z + 0.06, C.fer);
      ext(b, K.x1 - 0.5, K.x1 - 0.2, 4.4, 4.5, z - 0.04, z + 0.04, C.fer);
    }
    ext(b, K.x1 - 0.9, K.x1, 0, 0.9, -8.6, -7.6, "#8E6340");
    // les trois manteaux
    ext(b, K.x1 - 0.6, K.x1 - 0.2, 1.4, 4.4, -7.45, -6.9, "#6B3A28");
    ext(b, K.x1 - 0.55, K.x1 - 0.2, 0.2, 4.4, -6.15, -5.5, "#3E5A4A");
    ext(b, K.x1 - 0.5, K.x1 - 0.2, 0.9, 4.4, -4.95, -4.5, "#8E6340");
    // arche : encadrement de bois et hall derrière
    ext(b, K.x1 - 0.5, K.x1 + 0.5, 0, ARCHE.h + 0.5, ARCHE.z0 - 0.3, ARCHE.z0, C.boisM);
    ext(b, K.x1 - 0.5, K.x1 + 0.5, 0, ARCHE.h + 0.5, ARCHE.z1, ARCHE.z1 + 0.3, C.boisM);
    ext(b, K.x1 - 0.5, K.x1 + 0.5, ARCHE.h, ARCHE.h + 0.5, ARCHE.z0 - 0.3, ARCHE.z1 + 0.3, C.boisM);
    // hall + escalier (x 16 → 28) : sol, murs, marches hautes (1,1 de haut chacune), rampe
    ext(b, K.x1, 28, -0.2, 0, -9, 9, "#8A5E38");
    ext(b, K.x1, 28, 0, 8.4, -9.4, -9, "#C98B58");
    ext(b, K.x1, 28, 0, 8.4, 9, 9.4, "#C98B58");
    ext(b, 28, 28.4, 0, 8.4, -9.4, 9.4, "#C98B58");
    b.quad([K.x1, 8.4, -9], [K.x1, 8.4, 9], [28, 8.4, 9], [28, 8.4, -9], "#5E4128");
    for (let i = 0; i < 8; i++) {
      ext(b, 18.5 + i * 1.2, 19.7 + i * 1.2, 0, 0.95 * (i + 1), -8.8, -4.6, i % 2 ? "#9A6B3F" : "#A5764A");
    }
    ext(b, 18.4, 28, 0, 0.3, -4.7, -4.5, C.boisM);
    for (let i = 0; i < 8; i++) {
      ext(b, 18.5 + i * 1.2 - 0.06, 18.5 + i * 1.2 + 0.06, 0.95 * (i + 1), 0.95 * (i + 1) + 2.4, -4.9, -4.7, C.boisM);
    }
    b.boite([23.6, 5.2, -4.8], [11.2, 0.2, 0.2], C.boisM, [0, 0, 0.62]);
    // ombre du couloir : plafond bas du hall
    ext(b, K.x1, 28, 6.2, 6.6, -9, 9, C.bois);
    // mur de devant (z = 9) : étagère à livres, miroir, patère
    ext(b, -12.4, -6.4, 3.4, 3.6, K.z1 - 0.7, K.z1, C.boisC);
    ext(b, -12.4, -6.4, 5.0, 5.2, K.z1 - 0.7, K.z1, C.boisC);
    for (let i = 0; i < 9; i++) ext(b, -12.2 + i * 0.64, -11.7 + i * 0.64, 3.6, 4.4 + (i % 3) * 0.3, K.z1 - 0.5, K.z1 - 0.2, ["#8E3B1F", "#5C6B3A", "#C98A3E", "#6B8A8A", "#B5532E"][i % 5]);
    ext(b, 2.0, 5.6, 2.6, 6.2, K.z1 - 0.2, K.z1, "#C9A878");
    ext(L, 2.2, 5.4, 2.8, 6.0, K.z1 - 0.24, K.z1 - 0.2, "#6B7A82", 0.8);

    // ---- bibelots : seau, balai, panier de bois, plantes
    b.cylindre([-14.6, 0, 2.0], 0.8, 1.3, "#6E7A7C", 8, 0.7);
    ext(b, -14.9, -14.8, 0, 4.0, 2.8, 2.9, C.boisM);
    ext(b, -15.4, -14.2, 3.9, 4.0, 2.7, 3.0, C.boisC);
    for (let i = 0; i < 6; i++) b.cylindre([-9 + i * 0.5, 0, 4.9], 0.22, 1.2, C.boisC, 6);
  });
  return { lampe: cu(TABLE.x, 5.4, TABLE.z), poele: cu(-12.3, 1.2, -5.5) };
}

// ================================================================== CHAMBRE DU FILS
export const KF = { x0: -11, x1: 11, z0: -8, z1: 8, h: 6.4 };
export const LIT_FILS = { x0: -9.0, x1: -6.2, z0: -6.4, z1: -4.2, h: 1.3 };
export const FENETRE_F = { x0: 2.6, x1: 6.6, y0: 2.2, y1: 5.6 };
function chambreFils(b: Batisseur, L: Batisseur) {
  const K = KF;
  b.dans(FILS, 0, () => {
    for (let k = 0; k < 17; k++) ext(b, K.x0 + k * 1.34, K.x0 + k * 1.34 + 1.3, -0.2, 0, K.z0, K.z1, k % 2 ? "#946A42" : "#85603B");
    for (const x of [-7, 0, 7]) ext(b, x - 0.25, x + 0.25, K.h - 0.45, K.h, K.z0, K.z1, C.bois);
    b.quad([K.x0, K.h, K.z0], [K.x0, K.h, K.z1], [K.x1, K.h, K.z1], [K.x1, K.h, K.z0], "#9A7A52");
    b.quad([K.x0, K.h, K.z0], [K.x1, K.h, K.z0], [K.x1, K.h, K.z1], [K.x0, K.h, K.z1], "#9A7A52");
    // murs : lambris peint ocre (planches verticales)
    const mur = (x0: number, x1: number, z0: number, z1: number, d: V3) => {
      ext(b, x0 + d[0], x1 + d[0], 0, K.h + 0.5, z0 + d[2], z1 + d[2], "#C98B52");
    };
    mur(K.x0, K.x1, K.z0, K.z0, [0, 0, -0.8]);
    ext(b, K.x0, K.x1, 0, K.h + 0.5, K.z0 - 0.8, K.z0, "#C98B52");
    ext(b, K.x0, K.x1, 0, K.h + 0.5, K.z1, K.z1 + 0.8, "#C98B52");
    ext(b, K.x0 - 0.8, K.x0, 0, K.h + 0.5, K.z0, K.z1, "#C98B52");
    ext(b, K.x1, K.x1 + 0.8, 0, K.h + 0.5, K.z0, K.z1, "#C98B52");
    for (let x = K.x0 + 0.9; x < K.x1; x += 1.8) ext(b, x - 0.04, x + 0.04, 0, K.h, K.z0, K.z0 + 0.06, "#8E5A2C");
    for (let x = K.x0 + 0.9; x < K.x1; x += 1.8) ext(b, x - 0.04, x + 0.04, 0, K.h, K.z1 - 0.06, K.z1, "#8E5A2C");
    ext(b, K.x0, K.x1, 0, 0.7, K.z0, K.z0 + 0.1, "#7A4A2C");
    ext(b, K.x0, K.x1, 0, 0.7, K.z1 - 0.1, K.z1, "#7A4A2C");
    ext(b, K.x0, K.x0 + 0.1, 0, 0.7, K.z0, K.z1, "#7A4A2C");
    // lit trop petit : cadre en fer, matelas, oreiller, couverture rapiécée
    const l = LIT_FILS;
    ext(b, l.x0 - 0.15, l.x0 + 0.1, 0, l.h + 1.6, l.z0 - 0.1, l.z1 + 0.1, "#2E2A28");
    ext(b, l.x1 - 0.1, l.x1 + 0.15, 0, l.h + 0.8, l.z0 - 0.1, l.z1 + 0.1, "#2E2A28");
    ext(b, l.x0, l.x1, l.h - 0.4, l.h - 0.25, l.z0, l.z1, "#2E2A28");
    for (const x of [l.x0 - 0.05, l.x1 + 0.05]) for (const z of [l.z0 - 0.05, l.z1 + 0.05]) ext(b, x - 0.06, x + 0.06, 0, l.h - 0.4, z - 0.06, z + 0.06, "#2E2A28");
    ext(b, l.x0 + 0.1, l.x1 - 0.1, l.h - 0.25, l.h + 0.12, l.z0 + 0.1, l.z1 - 0.1, "#E8D3A0");
    ext(b, l.x0 + 0.2, l.x0 + 1.0, l.h + 0.12, l.h + 0.4, l.z0 + 0.35, l.z1 - 0.35, "#F2E3BA");
    // table de chevet, bougie, chevalet à dessin, bureau, fenêtre
    ext(b, -5.6, -4.2, 0, 1.4, -7.6, -6.4, "#7A4A2C");
    ext(b, -5.7, -4.1, 1.4, 1.55, -7.7, -6.3, C.boisC);
    b.cylindre([-4.9, 1.55, -7.0], 0.16, 0.5, "#EDD8A4", 6);
    // dessins punaisés (texture posée par Decor) : encadrement
    ext(b, -10.6, -2.4, 3.4, 3.5, K.z0 + 0.06, K.z0 + 0.14, C.boisM);
    // bureau d'écolier sous la fenêtre + chaise
    ext(b, 2.2, 7.2, 2.0, 2.2, K.z0 + 0.1, K.z0 + 2.4, C.boisC);
    for (const x of [2.4, 7.0]) ext(b, x - 0.1, x + 0.1, 0, 2.0, K.z0 + 0.2, K.z0 + 0.4, C.boisM);
    ext(b, 2.4, 3.2, 0, 2.0, K.z0 + 0.2, K.z0 + 2.2, C.boisM);
    ext(b, 3.4, 4.6, 2.2, 2.32, K.z0 + 0.8, K.z0 + 1.8, "#F5ECD2");
    ext(b, 5.4, 5.7, 2.2, 3.0, K.z0 + 0.6, K.z0 + 0.9, "#8E3B1F");
    const f = FENETRE_F;
    ext(b, f.x0 - 0.35, f.x1 + 0.35, f.y0 - 0.35, f.y1 + 0.35, K.z0 + 0.06, K.z0 + 0.3, C.boisC);
    ext(L, f.x0, f.x1, f.y0, f.y1, K.z0 + 0.1, K.z0 + 0.2, "#5C74B8", 0.9);
    ext(b, (f.x0 + f.x1) / 2 - 0.08, (f.x0 + f.x1) / 2 + 0.08, f.y0, f.y1, K.z0 + 0.2, K.z0 + 0.3, C.boisM);
    ext(b, f.x0, f.x1, (f.y0 + f.y1) / 2 - 0.08, (f.y0 + f.y1) / 2 + 0.08, K.z0 + 0.2, K.z0 + 0.3, C.boisM);
    ext(b, f.x0 - 0.5, f.x1 + 0.5, f.y0 - 0.55, f.y0 - 0.35, K.z0 + 0.1, K.z0 + 0.8, C.boisC);
    ext(b, 3.9, 4.4, 5.8, 6.2, K.z0 + 0.1, K.z0 + 0.4, C.laiton); // lune en carton
    // coffre à jouets, cheval à bascule, chaise, tas de vêtements
    ext(b, 6.4, 9.6, 0, 1.4, 0.2, 2.2, "#7A4A2C");
    ext(b, 6.3, 9.7, 1.4, 1.58, 0.1, 2.3, C.boisC);
    ext(b, 6.4, 8.6, 1.6, 1.8, 0.6, 1.8, "#8E3B1F");
    b.boule([8.0, 1.8, 1.2], [0.7, 0.5, 0.5], "#C98A3E", 0);
    // le cheval à bascule
    b.dans([-2.6, 0, 3.4], 0.4, () => {
      for (const s of [-1, 1]) b.boite([0, 0.3, s * 0.45], [2.4, 0.12, 0.1], C.boisM, [0, 0, 0]);
      ext(b, -0.7, 0.9, 0.6, 1.5, -0.38, 0.38, "#B5885A");
      ext(b, 0.7, 1.3, 1.1, 2.1, -0.3, 0.3, "#B5885A");
      ext(b, 1.1, 1.9, 1.7, 2.1, -0.28, 0.28, "#B5885A");
      ext(b, -1.0, -0.6, 0.9, 1.7, -0.2, 0.2, "#33200F");
      ext(b, 0.6, 1.0, 1.9, 2.5, -0.06, 0.06, "#33200F");
    });
    ext(b, -10.4, -9.4, 0, 0.25, 0.4, 2.0, "#8E3B1F");
    ext(b, -10.2, -9.5, 0.25, 0.6, 0.6, 1.8, "#5C6B3A");
    // tapis rond
    b.cylindre([-2.4, 0.01, 0.5], 3.0, 0.03, "#A9482A", 20);
    b.cylindre([-2.4, 0.04, 0.5], 2.0, 0.03, "#EDD8A4", 20);
    b.cylindre([-2.4, 0.07, 0.5], 1.0, 0.03, "#C98A3E", 20);
    // étagère murale et livres
    ext(b, -10.4, -6.2, 4.6, 4.8, K.z0 + 0.1, K.z0 + 1.0, C.boisC);
    for (let i = 0; i < 7; i++) ext(b, -10.2 + i * 0.58, -9.8 + i * 0.58, 4.8, 5.4 + (i % 3) * 0.3, K.z0 + 0.2, K.z0 + 0.8, ["#8E3B1F", "#5C6B3A", "#C98A3E", "#6B8A8A"][i % 4]);
  });
}

// ================================================================== CHAMBRE DE LA MÈRE
export const KM = { x0: -13, x1: 13, z0: -9, z1: 9, h: 7.0 };
export const LIT_MERE = { x0: -3.0, x1: 3.0, z0: -4.2, z1: 0.6, h: 1.5 };
export const ARMOIRE = { x0: 5.6, x1: 12.6, z0: -8.6, z1: -5.4, h: 6.2 };
function chambreMere(b: Batisseur, L: Batisseur) {
  const K = KM;
  b.dans(MERE, 0, () => {
    for (let k = 0; k < 20; k++) ext(b, K.x0 + k * 1.34, K.x0 + k * 1.34 + 1.3, -0.2, 0, K.z0, K.z1, k % 2 ? "#946A42" : "#85603B");
    for (const x of [-9, -3, 3, 9]) ext(b, x - 0.3, x + 0.3, K.h - 0.5, K.h, K.z0, K.z1, C.bois);
    b.quad([K.x0, K.h, K.z0], [K.x0, K.h, K.z1], [K.x1, K.h, K.z1], [K.x1, K.h, K.z0], "#A6865A");
    b.quad([K.x0, K.h, K.z0], [K.x1, K.h, K.z0], [K.x1, K.h, K.z1], [K.x0, K.h, K.z1], "#A6865A");
    ext(b, K.x0, K.x1, 0, K.h + 0.5, K.z0 - 0.8, K.z0, "#B87D4C");
    ext(b, K.x0, K.x1, 0, K.h + 0.5, K.z1, K.z1 + 0.8, "#B87D4C");
    ext(b, K.x0 - 0.8, K.x0, 0, K.h + 0.5, K.z0, K.z1, "#B87D4C");
    ext(b, K.x1, K.x1 + 0.8, 0, K.h + 0.5, K.z0, K.z1, "#B87D4C");
    for (let x = K.x0 + 0.9; x < K.x1; x += 1.8) {
      ext(b, x - 0.04, x + 0.04, 0, K.h, K.z0, K.z0 + 0.06, "#8E5A2C");
      ext(b, x - 0.04, x + 0.04, 0, K.h, K.z1 - 0.06, K.z1, "#8E5A2C");
    }
    ext(b, K.x0, K.x1, 0, 0.8, K.z0, K.z0 + 0.1, "#6B3A28");
    ext(b, K.x0, K.x1, 0, 0.8, K.z1 - 0.1, K.z1, "#6B3A28");
    // grand lit à colonnes basses, trop grand : tête au nord
    const l = LIT_MERE;
    ext(b, l.x0 - 0.2, l.x1 + 0.2, 0, 5.2, l.z0 - 0.3, l.z0 - 0.05, C.boisM);
    ext(b, l.x0 - 0.4, l.x1 + 0.4, 5.2, 5.5, l.z0 - 0.35, l.z0, C.bois);
    ext(b, l.x0 - 0.2, l.x1 + 0.2, 0, 1.95, l.z1 + 0.05, l.z1 + 0.3, C.boisM);
    ext(b, l.x0, l.x1, 0.55, l.h - 0.3, l.z0, l.z1, C.boisM);
    ext(b, l.x0 + 0.05, l.x1 - 0.05, l.h - 0.3, l.h + 0.1, l.z0 + 0.05, l.z1 - 0.05, "#EDD8A4");
    ext(b, l.x0 + 0.5, l.x1 - 0.5, l.h + 0.1, l.h + 0.45, l.z0 + 0.15, l.z0 + 1.45, "#F2E3BA"); // oreiller
    for (const [x, z] of [[l.x0 - 0.1, l.z0], [l.x1 + 0.1, l.z0], [l.x0 - 0.1, l.z1], [l.x1 + 0.1, l.z1]] as Array<[number, number]>) ext(b, x - 0.2, x + 0.2, 0, 0.8, z - 0.2, z + 0.2, C.boisM);
    // tables de chevet et bougies
    for (const x of [-4.8, 4.8]) {
      ext(b, x - 0.7, x + 0.7, 0, 1.9, -4.1, -2.9, "#7A4A2C");
      ext(b, x - 0.8, x + 0.8, 1.9, 2.05, -4.2, -2.8, C.boisC);
      b.cylindre([x, 2.05, -3.5], 0.2, 0.55, "#EDD8A4", 6);
    }
    // grande armoire à deux portes ouvertes : des robes bien trop longues
    const a = ARMOIRE;
    ext(b, a.x0, a.x1, 0, a.h, a.z0, a.z1, "#6B3A28");
    ext(b, a.x0 - 0.2, a.x1 + 0.2, a.h, a.h + 0.5, a.z0 - 0.2, a.z1 + 0.1, C.boisM);
    ext(b, a.x0 + 0.3, a.x1 - 0.3, 0.4, a.h - 0.3, a.z1 - 0.2, a.z1 + 0.02, "#2A1A0F"); // intérieur sombre
    ext(b, a.x0 + 0.35, a.x1 - 0.35, 5.7, 5.8, a.z1 - 0.9, a.z1 - 0.1, C.laitonF); // barre
    const robes = ["#7B3A5E", "#5C6B3A", "#C98A3E", "#6B4A2A", "#8E3B1F", "#3E5A4A"];
    for (let i = 0; i < 6; i++) {
      const x = a.x0 + 0.9 + i * 1.1;
      ext(b, x - 0.45, x + 0.45, 0.05, 5.6, a.z1 - 0.65, a.z1 - 0.3, robes[i]); // robe qui traîne par terre
      ext(b, x - 0.5, x + 0.5, 0.0, 0.18, a.z1 - 0.75, a.z1 - 0.1, robes[i]);
      ext(b, x - 0.1, x + 0.1, 5.6, 5.9, a.z1 - 0.5, a.z1 - 0.44, C.laitonF);
      ext(b, x - 0.55, x + 0.55, 4.0, 5.3, a.z1 - 0.62, a.z1 - 0.34, robes[i]);
    }
    // portes ouvertes (battants rabattus sur les côtés)
    b.dans([a.x0, 0, a.z1], 0.9, () => ext(b, -1.5, 0.0, 0.3, a.h - 0.3, 0, 0.14, "#7A4A2C"));
    b.dans([a.x1, 0, a.z1], -0.9, () => ext(b, 0.0, 1.5, 0.3, a.h - 0.3, 0, 0.14, "#7A4A2C"));
    // coiffeuse à miroir rond, tabouret, chaise de vêtements
    ext(b, -11.6, -8.0, 0, 2.4, -8.4, -6.6, "#7A4A2C");
    ext(b, -11.7, -7.9, 2.4, 2.55, -8.5, -6.5, C.boisC);
    ext(b, -10.4, -9.2, 2.55, 2.65, -8.0, -7.2, "#EDD8A4");
    b.cylindre([-9.8, 3.0, -8.4], 1.3, 0.12, C.laiton, 14);
    b.cylindre([-9.8, 3.0, -8.28], 1.15, 0.06, "#7A8A90", 14);
    ext(b, -9.9, -9.7, 2.55, 3.0, -8.5, -8.3, C.laitonF);
    ext(b, -10.2, -9.2, 0, 1.5, -5.6, -4.6, C.boisC);
    // fenêtre à rideaux (mur du fond)
    ext(b, -3.6, 3.6, 2.8, 6.3, K.z0 + 0.06, K.z0 + 0.3, C.boisC);
    ext(L, -3.3, 3.3, 3.1, 6.0, K.z0 + 0.1, K.z0 + 0.2, "#FFE0A0", 1.0);
    ext(b, -0.08, 0.08, 3.1, 6.0, K.z0 + 0.2, K.z0 + 0.3, C.boisM);
    ext(b, -3.3, 3.3, 4.5, 4.62, K.z0 + 0.2, K.z0 + 0.3, C.boisM);
    ext(b, -3.9, 3.9, 2.55, 2.8, K.z0 + 0.1, K.z0 + 0.9, C.boisC);
    // tapis, panier à linge, miroir psyché
    b.cylindre([0, 0.01, 4.4], 4.0, 0.03, "#A9482A", 22);
    b.cylindre([0, 0.04, 4.4], 2.8, 0.03, "#EDD8A4", 22);
    b.cylindre([0, 0.07, 4.4], 1.6, 0.03, "#7B3A5E", 22);
    ext(b, 9.2, 11.4, 0, 1.6, 2.0, 3.6, "#A57544");
    for (let y = 0.3; y < 1.6; y += 0.3) ext(b, 9.15, 11.45, y, y + 0.06, 1.95, 3.65, "#7A5334");
    ext(b, 9.5, 11.1, 1.6, 2.4, 2.3, 3.3, "#EDD8A4");
    ext(b, K.x1 - 0.3, K.x1, 1.8, 5.8, 0.4, 2.8, C.boisM);
    ext(L, K.x1 - 0.34, K.x1 - 0.3, 2.1, 5.5, 0.6, 2.6, "#8FA3AA", 0.7);
  });
}

// ================================================================== Construction
export type ZonesToise = {
  place: THREE.BufferGeometry;
  placeLum: THREE.BufferGeometry;
  cuisine: THREE.BufferGeometry;
  cuisineLum: THREE.BufferGeometry;
  fils: THREE.BufferGeometry;
  filsLum: THREE.BufferGeometry;
  mere: THREE.BufferGeometry;
  mereLum: THREE.BufferGeometry;
  donneesPlace: DonneesPlace;
  donneesCuisine: DonneesCuisine;
};
export function construireToise(): ZonesToise {
  const P = new Batisseur(false);
  const PL = new Batisseur(false);
  const dp = place(P, PL);
  const K = new Batisseur(true);
  const KL = new Batisseur(false);
  const dk = cuisine(K, KL);
  const F = new Batisseur(true);
  const FL = new Batisseur(false);
  chambreFils(F, FL);
  const M = new Batisseur(true);
  const ML = new Batisseur(false);
  chambreMere(M, ML);
  return {
    place: P.construire(),
    placeLum: PL.construire(),
    cuisine: K.construire(),
    cuisineLum: KL.construire(),
    fils: F.construire(),
    filsLum: FL.construire(),
    mere: M.construire(),
    mereLum: ML.construire(),
    donneesPlace: dp,
    donneesCuisine: dk,
  };
}
void BOITE1;

/**
 * « Règle n°5 » — la géométrie du monde (sans React) : une petite ville pastel en blocs, un matin lumineux.
 * LA PLACE (x ∈ [-16, 16], z ∈ [-10, 12]) pavée en damier pastel avec une rose des vents au centre ; la MAIRIE au nord (z = -13,5 : façade, clocheton à horloge, perron, une échelle et un pot de peinture) ;
 * la BOULANGERIE à l'ouest (façade x = -17,5, auvent rayé, vitrine, enseigne) ; un ÉTAL DE FLEURS au nord-est ; le BANC de maman à l'est (x = 11,5, tourné vers l'ouest : on s'y assoit en regardant la place) ;
 * le PANNEAU de la règle devant la mairie ; des maisons pastel en couronne, lampadaires, arbres (cerisiers roses), fumées de cheminées. La rue du sud (x ∈ [-4, 4]) part vers l'horizon.
 * Repère : x vers l'est, z vers le sud, y vers le haut ; un bâtiment « de face » regarde +z (le sud) à lacet 0. Hauteur d'un banc : 0,5 (un adulte assis a les pieds au sol).
 */
import * as THREE from "three";
import { Batisseur, type V3 } from "../../geo";
import { alea } from "../../maths";

export const PI = Math.PI;
export const PLACE = { x0: -16, x1: 16, z0: -10, z1: 12 };
export const H_BANC = 0.5;
/** Le centre de la place (rose des vents, ronde des poignées de main). */
export const CENTRE: V3 = [-0.4, 0, 2.0];
/** Le banc de maman : centre, lacet (il regarde vers l'ouest, vers la place), deux places (maman au nord, Hugo au sud). Le bassin d'un assis est à x = 11,74. */
export const BANC = { p: [11.5, 0, 3.0] as V3, ry: -PI / 2 };
export const SIEGE_M: V3 = [11.74, 0, 2.1];
export const SIEGE_H: V3 = [11.74, 0, 3.9];
/** Façade de la boulangerie (x), et porte (z). */
export const BOULANGERIE = { x: -17.5, z: -2.5 };
/** La mairie : façade (z), porte, clocheton. */
export const MAIRIE = { z: -13.5, porte: [0, 0, -13.5] as V3 };
export const CADRAN = { p: [0, 11.6, -13.04] as V3, r: 1.75 };
/** Le panneau de la règle (devant la mairie, à gauche du perron). */
export const PANNEAU = { p: [-10.2, 0, -8.6] as V3, centre: [-10.2, 2.5, -8.52] as V3, w: 4.6, h: 2.88 };
export const ETAL = { p: [11.6, 0, -6.8] as V3, ry: -0.35 };

export type Enseigne = { p: V3; ry: number; w: number; h: number; texte: string; fond: string; encre: string; taille: number };
export const ENSEIGNES: Enseigne[] = [
  { p: [BOULANGERIE.x + 0.62, 5.0, BOULANGERIE.z], ry: PI / 2, w: 6.4, h: 1.6, texte: "BOULANGERIE", fond: "#8A4A22", encre: "#FFE9B0", taille: 132 },
  { p: [0, 5.15, MAIRIE.z + 0.2], ry: 0, w: 4.4, h: 1.1, texte: "MAIRIE", fond: "#2F5FB8", encre: "#FFFFFF", taille: 150 },
  { p: [ETAL.p[0] + 0.0, 3.55, ETAL.p[2] + 0.62], ry: ETAL.ry, w: 3.0, h: 0.75, texte: "FLEURS", fond: "#D9507A", encre: "#FFF6E0", taille: 150 },
];

// ------------------------------------------------------------------ Palettes
const MURS = ["#F6A5A0", "#F7CE72", "#8FD9BE", "#8EC6F2", "#F4B07C", "#C9A8EA", "#F4E8A4", "#FFB8CE", "#B9E3A8", "#F9D6B0"];
const TOITS = ["#C65A3A", "#B84A4A", "#2E7E8A", "#D9783A", "#7A4A9A", "#3A6AA8", "#9A5A3A"];
const pick = <T,>(l: T[], i: number) => l[Math.floor(alea(i * 7.31) * l.length) % l.length];

type Bati = { b: Batisseur; l: Batisseur };

/** Une maison (façade vers +z locale). `lit` : proportion de fenêtres éclairées. Renvoie le sommet de la cheminée. */
function maison(B: Bati, x: number, z: number, ry: number, w: number, d: number, h: number, i: number, lit = 0.5, murForce?: string, fum?: V3[]) {
  const { b, l } = B;
  const mur = murForce ?? pick(MURS, i);
  const toit = pick(TOITS, i + 3);
  const nf = Math.max(2, Math.round(h / 3.2));
  const rh = 2.6 + alea(i * 3.3) * 1.4;
  b.dans([x, 0, z], ry, () =>
    l.dans([x, 0, z], ry, () => {
      b.boite([0, h / 2, 0], [w, h, d], mur);
      b.boite([0, 0.5, 0.05], [w + 0.3, 1.0, d + 0.1], "#F2E6D0");
      for (let f = 1; f < nf; f++) b.boite([0, (h * f) / nf, 0.05], [w + 0.25, 0.2, d + 0.1], "#FFF8EC");
      b.pignon([0, h, 0], w + 1.0, rh, d + 1.0, toit);
      b.pignon([0, h, d / 2 + 0.52], w + 0.05, rh * 0.84, 0.1, mur);
      b.boite([w * 0.27, h + rh * 0.9, -d * 0.2], [1.0, 2.2, 1.0], "#B8714A");
      b.boite([w * 0.27, h + rh * 0.9 + 1.2, -d * 0.2], [1.25, 0.28, 1.25], "#8A4E32");
      if (fum) {
        const c = Math.cos(ry);
        const s = Math.sin(ry);
        const lx = w * 0.27;
        const lz = -d * 0.2;
        fum.push([x + lx * c + lz * s, h + rh * 0.9 + 1.5, z - lx * s + lz * c]);
      }
      const porteX = i % 2 ? -w * 0.2 : w * 0.2;
      b.boite([porteX, 1.6, d / 2 + 0.05], [2.0, 3.2, 0.18], pick(["#B8402C", "#2E7E8A", "#E0A030", "#6A4A9A"], i));
      b.boite([porteX, 3.3, d / 2 + 0.06], [2.5, 0.24, 0.22], "#FFF8EC");
      l.boite([porteX, 3.95, d / 2 + 0.32], [0.5, 0.6, 0.5], "#FFD48A");
      const ncol = w > 9 ? 3 : 2;
      for (let f = 0; f < nf; f++) {
        for (let c = 0; c < ncol; c++) {
          const wx = (c - (ncol - 1) / 2) * (w / ncol) * 0.9;
          const wy = 2.0 + f * (h / nf) + 0.7;
          if (f === 0 && Math.abs(wx - porteX) < 2.0) continue;
          if (wy > h - 0.9) continue;
          const allume = alea(i * 13.7 + f * 5.1 + c * 2.3) < lit;
          b.boite([wx, wy, d / 2 + 0.03], [1.6, 2.1, 0.12], "#FFF8EC");
          if (allume) l.boite([wx, wy, d / 2 + 0.1], [1.2, 1.7, 0.06], "#FFE7AE");
          else b.boite([wx, wy, d / 2 + 0.1], [1.2, 1.7, 0.06], "#9CC4E8");
          b.boite([wx, wy, d / 2 + 0.16], [1.26, 0.09, 0.06], "#FFF8EC");
          b.boite([wx - 1.0, wy, d / 2 + 0.1], [0.46, 2.0, 0.1], pick(["#2E7E8A", "#B8402C", "#E0A030", "#6AA84A"], i + c));
          b.boite([wx + 1.0, wy, d / 2 + 0.1], [0.46, 2.0, 0.1], pick(["#2E7E8A", "#B8402C", "#E0A030", "#6AA84A"], i + c));
          b.boite([wx, wy - 1.2, d / 2 + 0.3], [1.6, 0.4, 0.5], "#8A4E32");
          for (let k = 0; k < 4; k++) b.boite([wx - 0.6 + k * 0.4, wy - 0.9, d / 2 + 0.3], [0.3, 0.3, 0.3], ["#FF5A7A", "#FFD84A", "#FFFFFF", "#FF8A3A"][(k + i) % 4]);
        }
      }
    }),
  );
}

const FEUILLES = ["#F6A5BF", "#F8C0D0", "#7ACB6A", "#5FBF7A", "#9BD66A", "#F0A0B8", "#8ACB70"];
function arbre(b: Batisseur, x: number, z: number, h: number, i: number) {
  b.cylindre([x, 0, z], 0.4, h * 0.55, "#7A4E2C", 6);
  const c = pick(FEUILLES, i);
  b.boule([x, h * 0.72, z], [h * 0.42, h * 0.38, h * 0.42], c, 0);
  b.boule([x + h * 0.16, h * 0.97, z - h * 0.05], [h * 0.3, h * 0.28, h * 0.3], c, 0);
  b.boule([x - h * 0.2, h * 0.84, z + h * 0.08], [h * 0.26, h * 0.24, h * 0.26], c, 0);
}

function lampadaire(B: Bati, x: number, z: number, h = 6.0) {
  const { b, l } = B;
  b.cylindre([x, 0, z], 0.18, h, "#3C3A4A", 6);
  b.boite([x, 0.4, z], [0.6, 0.8, 0.6], "#3C3A4A");
  b.boite([x, h + 0.1, z], [0.85, 0.16, 0.85], "#3C3A4A");
  l.boite([x, h + 0.5, z], [0.58, 0.7, 0.58], "#FFE2A0");
  b.boite([x, h + 0.95, z], [0.85, 0.16, 0.85], "#3C3A4A");
}

export type Ville = { ext: THREE.BufferGeometry; lum: THREE.BufferGeometry; lampes: V3[]; fumees: V3[] };
export function construireVille(): Ville {
  const b = new Batisseur(false);
  const l = new Batisseur(false);
  const B: Bati = { b, l };
  const lampes: V3[] = [];
  const fumees: V3[] = [];

  // ---- sol : herbe, rue du sud, place pavée en damier pastel, trottoir
  b.boite([0, -0.45, 0], [900, 0.9, 900], "#A6D87E");
  b.boite([0, 0.02, 40], [8, 0.06, 60], "#EAC896");
  b.boite([0, 0.02, -50], [8, 0.06, 60], "#EAC896");
  b.boite([-45, 0.02, 1], [60, 0.06, 7], "#EAC896");
  b.boite([45, 0.02, 1], [60, 0.06, 7], "#EAC896");
  b.boite([0, 0.04, 1], [PLACE.x1 * 2 + 4, 0.08, PLACE.z1 - PLACE.z0 + 4], "#E3C08A");
  const cx = (PLACE.x0 + PLACE.x1) / 2;
  const cz = (PLACE.z0 + PLACE.z1) / 2;
  for (let i = 0; i < 16; i++) {
    for (let j = 0; j < 11; j++) {
      const x = PLACE.x0 + 1 + i * 2;
      const z = PLACE.z0 + 1 + j * 2;
      b.boite([x, 0.08, z], [1.96, 0.1, 1.96], (i + j) % 2 ? "#F6E4C0" : "#F1D6A4");
    }
  }
  void [cx, cz];
  // rose des vents au centre : anneaux de couleur et rayons
  const anneaux: Array<[number, number, string]> = [[6.4, 0.15, "#F2B77E"], [5.5, 0.16, "#F8E6C4"], [4.5, 0.17, "#EE9F86"], [3.5, 0.18, "#F8E6C4"], [2.4, 0.19, "#8EC6F2"], [1.5, 0.2, "#F8E6C4"], [0.7, 0.21, "#E8805A"]];
  for (const [r, y, c] of anneaux) b.disque([CENTRE[0], y, CENTRE[2]], r, c, 48);
  for (let k = 0; k < 8; k++) b.boite([CENTRE[0], 0.24, CENTRE[2]], [13.6, 0.04, k % 2 ? 0.36 : 0.6], k % 2 ? "#FFF3D6" : "#E8805A", [0, (k * PI) / 8, 0]);
  // trottoir
  const tr = (x: number, z: number, w: number, d: number) => b.boite([x, 0.14, z], [w, 0.28, d], "#EFD7A8");
  tr(0, PLACE.z0 - 1.0, 36, 2.0);
  tr(PLACE.x0 - 0.9, 1, 1.8, 24);
  tr(PLACE.x1 + 0.9, 1, 1.8, 24);
  tr(-10, PLACE.z1 + 1.0, 16, 2.0);
  tr(10, PLACE.z1 + 1.0, 16, 2.0);

  // ---- la mairie : corps, toit, clocheton, perron, porte, fenêtres, échelle
  const zc = MAIRIE.z - 3.5;
  b.boite([0, 4.1, zc], [18, 8.2, 7], "#FBEBCB");
  b.boite([0, 0.5, zc], [18.4, 1.0, 7.4], "#E9D2A4");
  b.boite([0, 8.35, zc], [19, 0.4, 7.8], "#FFF6E6");
  b.dans([0, 8.55, zc], PI / 2, () => b.pignon([0, 0, 0], 8.0, 2.8, 19.4, "#C65A3A"));
  // clocheton central
  b.boite([0, 11.0, MAIRIE.z - 2.2], [5.2, 5.6, 4.6], "#FFF1D8");
  b.boite([0, 8.6, MAIRIE.z - 2.0], [5.6, 0.4, 4.8], "#E9D2A4");
  b.boite([0, 13.9, MAIRIE.z - 2.2], [5.6, 0.5, 5.0], "#FFF6E6");
  b.cone([0, 14.1, MAIRIE.z - 2.2], 4.2, 3.6, "#C65A3A", 4, PI / 4);
  b.cylindre([0, 17.6, MAIRIE.z - 2.2], 0.08, 2.0, "#3C3A4A", 5);
  for (let k = 0; k < 3; k++) b.boite([0.55, 19.2 - k * 0.45, MAIRIE.z - 2.2], [1.0, 0.4, 0.05], ["#2F5FD0", "#FFFFFF", "#E04040"][k]);
  b.boite([0, CADRAN.p[1], CADRAN.p[2] - 0.1], [CADRAN.r * 2 + 0.9, CADRAN.r * 2 + 0.9, 0.2], "#E0A030");
  // fenêtres de part et d'autre de la porte
  for (const sx of [-1, 1]) {
    for (const k of [1, 2, 3]) {
      const x = sx * (2.7 + (k - 1) * 2.2);
      for (const y of [2.7, 6.0]) {
        b.boite([x, y, MAIRIE.z + 0.04], [1.5, 2.2, 0.16], "#FFFFFF");
        l.boite([x, y, MAIRIE.z + 0.1], [1.15, 1.85, 0.08], "#FFE6A8");
        b.boite([x, y - 1.25, MAIRIE.z + 0.2], [1.7, 0.2, 0.3], "#E9D2A4");
        b.boite([x - 0.95, y, MAIRIE.z + 0.12], [0.34, 2.1, 0.1], "#2E7E8A");
        b.boite([x + 0.95, y, MAIRIE.z + 0.12], [0.34, 2.1, 0.1], "#2E7E8A");
      }
    }
  }
  // perron : trois marches, porte à double battant, encadrement, lanternes
  for (let k = 0; k < 3; k++) b.boite([0, 0.2 * (k + 1) - 0.08, MAIRIE.z + 0.4 + (2 - k) * 0.7], [6.0 + (2 - k) * 0.6, 0.4, 0.9], k % 2 ? "#EBD6B0" : "#F2E2C4");
  b.boite([0, 2.0, MAIRIE.z + 0.04], [3.4, 3.9, 0.2], "#6A3E26");
  b.boite([-0.85, 1.9, MAIRIE.z + 0.18], [1.5, 3.5, 0.1], "#8A5632");
  b.boite([0.85, 1.9, MAIRIE.z + 0.18], [1.5, 3.5, 0.1], "#8A5632");
  b.boite([0, 4.1, MAIRIE.z + 0.2], [3.9, 0.4, 0.4], "#FFF6E6");
  b.boite([-2.0, 2.2, MAIRIE.z + 0.2], [0.4, 4.4, 0.4], "#FFF6E6");
  b.boite([2.0, 2.2, MAIRIE.z + 0.2], [0.4, 4.4, 0.4], "#FFF6E6");
  for (const sx of [-1, 1]) l.boite([sx * 2.5, 3.2, MAIRIE.z + 0.5], [0.4, 0.55, 0.4], "#FFE2A0");
  // l'échelle appuyée contre la façade (à droite), un pot de peinture, une bande fraîchement repeinte
  const ex = 6.9;
  b.boite([ex, 5.3, MAIRIE.z + 0.14], [3.4, 6.2, 0.04], "#FFE9D0");
  const inc = Math.atan2(1.4, 6.2);
  for (const dx of [-0.5, 0.5]) b.boite([ex + dx, 3.15, MAIRIE.z + 0.7], [0.12, 6.5, 0.12], "#B58A52", [-inc, 0, 0]);
  for (let k = 0; k < 9; k++) {
    const y = 0.65 + k * 0.66;
    b.boite([ex, y, MAIRIE.z + 1.4 - (y / 6.2) * 1.4], [1.0, 0.09, 0.1], "#9A6E3C");
  }
  b.cylindre([ex + 1.5, 0, MAIRIE.z + 1.9], 0.34, 0.5, "#E8805A", 8);
  b.cylindre([ex + 1.5, 0.5, MAIRIE.z + 1.9], 0.26, 0.05, "#FFD0B0", 8);
  // le panneau de la règle : deux poteaux, un toit ; la planche est dessinée dans Decor
  for (const dx of [-2.4, 2.4]) b.boite([PANNEAU.p[0] + dx, 2.05, PANNEAU.p[2]], [0.22, 4.1, 0.22], "#6A3E22");
  b.boite([PANNEAU.p[0], 4.2, PANNEAU.p[2] - 0.05], [5.4, 0.2, 0.7], "#8A4E32", [0.18, 0, 0]);
  b.boite([PANNEAU.p[0], PANNEAU.centre[1], PANNEAU.p[2] - 0.06], [PANNEAU.w + 0.3, PANNEAU.h + 0.3, 0.1], "#6A3E22");

  // ---- la boulangerie (ouest, façade vers l'est) : vitrine, auvent rayé, tables
  maison(B, BOULANGERIE.x - 3.5, BOULANGERIE.z, PI / 2, 11, 7, 7.4, 41, 0.8, "#FFD58C", fumees);
  b.dans([BOULANGERIE.x, 0, BOULANGERIE.z], PI / 2, () => {
    b.boite([0, 1.9, 0.25], [9.6, 3.8, 0.3], "#B8743C");
    b.boite([-0.2, 2.1, 0.45], [5.6, 2.3, 0.1], "#BFE6F8");
    for (const px of [-2.0, -0.7, 0.6, 1.9]) b.boite([px, 1.2, 0.58], [0.8, 0.14, 0.4], "#D9A55A");
    for (const px of [-2.0, -0.7, 0.6, 1.9]) b.boite([px, 1.5, 0.6], [0.7, 0.3, 0.3], "#E0A44A");
    b.boite([-0.2, 2.1, 0.5], [0.12, 2.3, 0.14], "#B8743C");
    b.boite([3.8, 1.75, 0.45], [1.7, 3.3, 0.14], "#2E7E8A");
    b.boite([3.8, 1.75, 0.55], [1.2, 2.8, 0.1], "#3A9AA8");
    b.boite([3.2, 1.8, 0.65], [0.2, 0.2, 0.12], "#E0A030");
    // auvent rayé
    for (let k = 0; k < 11; k++) b.boite([-4.5 + k * 0.9, 3.95 - 0.35, 1.0], [0.9, 0.16, 2.2], k % 2 ? "#FFFFFF" : "#E0502C", [0.32, 0, 0]);
    for (const sx of [-4.7, 4.7]) b.boite([sx, 1.7, 2.0], [0.12, 3.4, 0.12], "#8A4E32");
    // petite table devant, panier de baguettes
    b.boite([-2.6, 0.9, 2.5], [1.8, 0.12, 1.0], "#8A4E32");
    for (const sx of [-1.2, 1.2]) for (const sz of [-0.3, 0.3]) b.boite([-2.6 + sx * 0.7, 0.45, 2.5 + sz], [0.1, 0.9, 0.1], "#6A3E22");
    for (let k = 0; k < 4; k++) b.boite([-3.1 + k * 0.4, 1.12, 2.5], [0.24, 0.24, 0.9], "#E0A44A", [0, 0.1 * (k - 1.5), 0]);
    // tonneau fleuri
    b.cylindre([2.0, 0, 2.7], 0.5, 0.9, "#8A5632", 8);
    for (let k = 0; k < 5; k++) b.boite([1.7 + (k % 3) * 0.3, 1.2, 2.5 + Math.floor(k / 3) * 0.4], [0.3, 0.3, 0.3], ["#FF5A7A", "#FFD84A", "#FFFFFF", "#FF8A3A", "#B58AF0"][k]);
  });

  l.dans([BOULANGERIE.x, 0, BOULANGERIE.z], PI / 2, () => {
    l.boite([-0.2, 2.1, 0.5], [5.2, 1.9, 0.06], "#FFE9B8");
  });

  // ---- l'étal de fleurs (nord-est)
  b.dans(ETAL.p, ETAL.ry, () => {
    b.boite([0, 0.5, 0], [3.8, 1.0, 1.2], "#C8905A");
    b.boite([0, 1.05, 0], [4.0, 0.14, 1.4], "#8A4E32");
    for (const sx of [-1.9, 1.9]) b.boite([sx, 1.7, -0.5], [0.12, 3.4, 0.12], "#8A4E32");
    for (const sx of [-1.9, 1.9]) b.boite([sx, 1.7, 0.5], [0.12, 3.4, 0.12], "#8A4E32");
    for (let k = 0; k < 8; k++) b.boite([-1.75 + k * 0.5, 3.45, 0.0], [0.5, 0.14, 1.9], k % 2 ? "#FFFFFF" : "#F07AA0", [0.12, 0, 0]);
    const cols = ["#FF5A7A", "#FFD84A", "#FFFFFF", "#FF8A3A", "#B58AF0", "#F7A8C8", "#7AC8F0"];
    for (let k = 0; k < 7; k++) {
      const x = -1.5 + k * 0.5;
      b.cylindre([x, 1.12, 0.1], 0.22, 0.34, "#D9C8A8", 6);
      for (let f = 0; f < 5; f++) b.boite([x + (f % 2) * 0.16 - 0.08, 1.58 + (f % 3) * 0.1, 0.1 + (f % 2) * 0.08 - 0.04], [0.2, 0.2, 0.2], cols[(k + f) % cols.length]);
    }
    // seaux au sol
    for (let k = 0; k < 4; k++) {
      const x = -1.4 + k * 0.95;
      b.cylindre([x, 0, 1.3], 0.3, 0.5, "#9AB8C8", 6);
      for (let f = 0; f < 4; f++) b.boite([x + (f % 2) * 0.2 - 0.1, 0.7, 1.3 + (f > 1 ? 0.12 : -0.1)], [0.26, 0.26, 0.26], cols[(k * 2 + f) % cols.length]);
    }
  });

  // ---- couronne de maisons (façades vers la place)
  let n = 0;
  const pose = (x: number, z: number, ry: number, w = 8.6, d = 7.0, h?: number) => {
    n++;
    maison(B, x, z, ry, w, d, h ?? 6.6 + alea(n * 3) * 4.5, n + 5, 0.5, undefined, fumees);
  };
  // nord (de part et d'autre de la mairie)
  pose(-14.5, -16.5, 0, 9.4, 7);
  pose(14.5, -16.5, 0, 9.4, 7);
  pose(-23.5, -15.5, 0);
  pose(23.5, -15.5, 0);
  // ouest (autour de la boulangerie)
  pose(-21, -13, PI / 2, 8.6, 7);
  pose(-21, 7.5, PI / 2, 9, 7, 8.6);
  pose(-21, 15.5, PI / 2, 8.6, 7);
  // est
  pose(21, -9.5, -PI / 2, 9, 7, 8.0);
  pose(21, -0.5, -PI / 2, 9, 7, 7.4);
  pose(21, 8.5, -PI / 2, 9, 7, 9.0);
  pose(21, 16.5, -PI / 2, 8.6, 7);
  // sud (la rue au milieu)
  for (const x of [-20, -12.5, -7.5, 7.5, 12.5, 20]) pose(x, 18.5, PI, 8.2, 7);
  // deuxième couronne, plus loin
  for (let k = 0; k < 36; k++) {
    const a = (k / 36) * PI * 2 + 0.07;
    const r = 56 + alea(k) * 16;
    const x = Math.sin(a) * r * 1.2;
    const z = -Math.cos(a) * r;
    if (Math.abs(x) < 9 && z > 0) continue;
    maison(B, x, z, Math.atan2(-x, -z), 9 + alea(k * 3) * 3, 9, 6 + alea(k * 5) * 6, 100 + k, 0.5);
  }

  // ---- lampadaires, arbres, bancs, jardinières, guirlandes
  for (const [x, z] of [[-13.5, -8.4], [13.5, -8.4], [-13.5, 0.5], [-13.5, 10.6], [13.5, 10.6], [-5.5, 11.4], [5.5, 11.4], [14.4, 7.5], [0, -8.6]] as Array<[number, number]>) {
    lampadaire(B, x, z, 6.0);
    lampes.push([x, 6.5, z]);
  }
  // fanions entre les lampadaires du sud et ceux de l'ouest
  const FC = ["#FF9AB0", "#FFD84A", "#8ED8F0", "#9BE08A", "#FFB070", "#C8A0F0"];
  const guirlande = (A: V3, C: V3, creux = 0.9) => {
    const ry = Math.atan2(C[0] - A[0], C[2] - A[2]);
    for (let k = 1; k < 11; k++) {
      const s = k / 11;
      const x = A[0] + (C[0] - A[0]) * s;
      const z = A[2] + (C[2] - A[2]) * s;
      const y = A[1] - creux * Math.sin(PI * s) - 0.1;
      b.boite([x, y - 0.35, z], [0.1, 0.7, 0.62], FC[(k + Math.round(A[0])) % FC.length], [0, ry, 0.0]);
    }
  };
  guirlande([-5.5, 6.7, 11.4], [-13.5, 6.7, 10.6]);
  guirlande([5.5, 6.7, 11.4], [13.5, 6.7, 10.6]);
  guirlande([-13.5, 6.7, 0.5], [-13.5, 6.7, 10.6]);
  guirlande([-13.5, 6.7, -8.4], [-13.5, 6.7, 0.5]);
  guirlande([13.5, 6.7, -8.4], [0, 6.7, -8.6]);
  guirlande([-13.5, 6.7, -8.4], [0, 6.7, -8.6]);
  const T: Array<[number, number, number]> = [[-14.6, 9.4, 7.2], [14.8, 1.2, 7.8], [14.6, 10.2, 6.8], [-14.8, -9.2, 7.4], [15.0, -9.0, 7.0], [-9, 11.6, 6.4], [9.5, 11.7, 6.6], [-14.9, 3.5, 6.8], [15.2, 5.6, 5.4]];
  T.forEach(([x, z, h], i) => arbre(b, x, z, h, i * 3 + 1));
  for (const [x, z, h] of [[-30, 28, 8], [30, 29, 8], [-44, 8, 8], [44, 6, 8], [-26, -30, 8.5], [28, -32, 8.5], [-6, 52, 8], [8, 56, 8]] as number[][]) arbre(b, x, z, h, x + z);
  // bancs
  const banc = (x: number, z: number, ry: number, c = "#B8743C") =>
    b.dans([x, 0, z], ry, () => {
      b.boite([0, H_BANC - 0.07, 0], [3.4, 0.14, 1.1], c);
      b.boite([0, 1.0, -0.52], [3.4, 0.9, 0.12], c);
      for (const sx of [-1.5, 1.5]) b.boite([sx, 0.25, 0], [0.18, 0.5, 1.0], "#3C3A4A");
    });
  banc(BANC.p[0], BANC.p[2], BANC.ry, "#C8803C");
  banc(-12.0, 8.2, PI + 0.3);
  banc(2.5, -8.6, 0.1);
  // haie et massif derrière le banc de maman
  b.boite([BANC.p[0] + 1.8, 0.55, BANC.p[2]], [1.0, 1.1, 6.8], "#6AB05A");
  for (let k = 0; k < 8; k++) b.boite([BANC.p[0] + 1.8 + (k % 2) * 0.1, 1.15 + (k % 3) * 0.1, BANC.p[2] - 3.0 + k * 0.85], [0.8, 0.3, 0.7], ["#FF7AA0", "#FFD84A", "#FFFFFF", "#FF9A5A"][k % 4]);
  // massifs de fleurs en bordure de place
  for (let k = 0; k < 14; k++) {
    const t = k / 14;
    const x = PLACE.x0 + 1.2 + t * (PLACE.x1 - PLACE.x0 - 2.4);
    if (Math.abs(x) < 5) continue;
    const z = PLACE.z1 - 0.9;
    b.boite([x, 0.35, z], [1.6, 0.5, 1.0], "#A05E36");
    for (let f = 0; f < 4; f++) b.boite([x - 0.5 + f * 0.33, 0.78, z], [0.32, 0.32, 0.32], ["#FF5A7A", "#FFD84A", "#FFFFFF", "#FF8A3A", "#B58AF0"][(f + k) % 5]);
  }
  // collines lointaines
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * PI * 2;
    const r = 240 + alea(k) * 60;
    b.boule([Math.sin(a) * r, 4, -Math.cos(a) * r], [50 + alea(k + 3) * 30, 26 + alea(k + 5) * 20, 42], ["#8CCB74", "#9CD680", "#E9B070", "#A8BE70"][k % 4], 0);
  }
  return { ext: b.construire(), lum: l.construire(), lampes, fumees };
}

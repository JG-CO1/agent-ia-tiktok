/**
 * « Règle n°7 » (routes) — la géométrie du monde (sans React, sans DOM). Une petite ville labyrinthe au crépuscule : maisons à colombages aux crépis pêche et lavande, toits d'ardoise violette,
 * rues pavées, un canal à l'est (quais, ponts de pierre, passerelle de bois en dos d'âne), des toits-terrasses reliés par des planches (le chemin du boulanger), un escalier extérieur,
 * une galerie couverte au-dessus de la Grand-rue, et partout des poteaux à flèches de bois peint (les flèches elles-mêmes sont animées dans objets.tsx).
 * Repère : x vers l'est, z vers le sud, y vers le haut ; un bâtiment « de face » regarde +z à lacet 0.
 *   - la PLACE (carrefour central, x et z entre -13,5 et 13,5), fermée au sud par l'ÉCOLE (façade à z = 13, tournée vers le nord) ;
 *   - la GRAND-RUE part vers le nord (x = 0, demi-largeur 4,5) : carrefour 1 (z = -40), carrefour 2 (z = -80, la BOUTIQUE au coin nord-est), puis l'ARCHE (z = -119) ;
 *   - derrière l'arche, la RUE D'ENFANCE (dorée) : murs de craie à l'ouest (z -121…-150) et à l'est (z -131…-154,5), « notre maison » au bout (façade à z = -179,5) ;
 *   - le CHEMIN NEUF : la ruelle qui part vers l'est à z = -158, passe le canal sur un pont et file vers le portique « RÈGLE N°8 » (x = 47).
 */
import * as THREE from "three";
import { Batisseur, type V3, versMonde } from "../../geo";
import { alea } from "../../maths";

export const PI = Math.PI;
/** Demi-largeurs : Grand-rue, rues transversales. */
export const RUE = 4.5;
export const TRAV = 4;
export const PLACE = 13.5;
export const C1 = -40;
export const C2 = -80;
export const ARCHE = -119;
export const CANAL = { x0: 29, x1: 39, xc: 34, eau: -1.0, z0: -236, z1: 96 };
/** Façades côté quai (ouest du canal) et rive est. */
export const QUAI_O = 25;
export const QUAI_E = 43;
export const OUEST = { x0: -38.5, x1: -29.5 };
/** Toits-terrasses du boulanger (rangée ouest de la Grand-rue, entre la place et le carrefour 1). */
export const TOITS = { x: -9, y: 9.3, z0: -36, z1: -13.5 };
/** Passerelle de bois en dos d'âne au-dessus du canal. */
export const PASSERELLE = { z: -22, demi: 1.9 };
export const hPasserelle = (x: number) => {
  const u = (x - 26.5) / 15; // 26,5 … 41,5
  if (u <= 0 || u >= 1) return 0;
  return 2.5 * Math.sin(u * PI) ** 0.85;
};
/** La boutique qui s'efface (coin nord-est du carrefour 2) : emprise au sol. */
export const BOUTIQUE = { x0: 4.5, x1: 15.5, z0: -94, z1: -84, h: 7.2 };
/** Murs de craie de la rue d'enfance : face tournée vers la rue. */
export const MUR_O = { x: -4.5, z0: -150, z1: -121, h: 4.6 };
export const MUR_E = { x: 4.5, z0: -154.5, z1: -131, h: 4.6 };
export const MAISON = { x: 0, z: -184, w: 14, d: 9, h: 8.2, facade: -179.5 };
/** Le chemin neuf (ruelle vers l'est) et son portique « RÈGLE N°8 ». */
export const RUELLE = { z: -158, demi: 3.5 };
export const PORTIQUE = { x: 47, y: 5.5, w: 5.6, h: 2.5 };
export const ECOLE = { facade: 13, porte: [0, 0, 12.4] as V3, horloge: [0, 12.6, 12.35] as V3 };
/** Mât central de la place : le panneau de la règle (face au sud). */
export const MAT = { x: -5.2, z: -3.4, h: 8.6, panneau: [-5.2, 6.2, -2.75] as V3, w: 4.4, hp: 2.7 };
/** Hauteur du sol praticable (passerelle en dos d'âne ; ailleurs 0). */
export const sol = (x: number, z: number) => (Math.abs(z - PASSERELLE.z) < PASSERELLE.demi + 0.2 ? hPasserelle(x) : 0);

export type Geo = { ext: THREE.BufferGeometry; lum: THREE.BufferGeometry };
export type Fleche = { y: number; a0: number; c: number; label: string; long: number; haut: number };
export type ZonePoteau = "place" | "c1" | "c2" | "hier" | "neuf" | "rue";
export type Poteau = { id: number; p: V3; h: number; zone: ZonePoteau; fleches: Fleche[] };
export type BlocB = { p: V3; s: V3; c: string; lum?: boolean; craie?: boolean };
export type Monde = { ville: Geo; enfance: Geo; loin: Geo; lanternes: V3[]; lanternesEnfance: V3[] };

const MURS = ["#F0C9A8", "#E8B79A", "#F4D9B8", "#DDAA9C", "#CDB6C8", "#EFC0A0", "#E2BCA4", "#F2D2C2", "#D8C0A8"];
const MURS_DORES = ["#F6DDB0", "#F2CFA0", "#F8E4C0", "#EEC89C", "#F4D8B4"];
const TOITS_C = ["#5A4A7C", "#6A4A70", "#7C4A52", "#4C4A76", "#70506A", "#584468"];
const VOLETS = ["#3F6E8E", "#6A4A8A", "#A8483A", "#2F6A62", "#C28A2E", "#7A3A5A"];
const PORTES = ["#6A3A2A", "#2F5A6A", "#5A3A6A", "#8A3A2E", "#3A5A3A"];
const BOIS = "#5A3A30";
const PIERRE = "#8E7E86";
const pick = <T,>(l: T[], i: number) => l[Math.floor(alea(i * 7.31 + 0.7) * l.length) % l.length];

type Bati = { b: Batisseur; l: Batisseur };
type OptMaison = { plat?: boolean; dore?: boolean; lanternes?: V3[]; sansLanterne?: boolean; porte?: string; mur?: string; toit?: string; simple?: boolean };

/** Maison à colombages : soubassement de pierre, étage en encorbellement, toit d'ardoise (pignon sur rue ou faîtage parallèle), cheminée, volets peints, fenêtres allumées, jardinière, lanterne. */
function maison(B: Bati, x: number, z: number, ry: number, w: number, d: number, h: number, i: number, o: OptMaison = {}) {
  const { b, l } = B;
  const mur = o.mur ?? pick(o.dore ? MURS_DORES : MURS, i);
  const toit = o.toit ?? pick(TOITS_C, i + 3);
  const volet = pick(VOLETS, i + 5);
  const porte = o.porte ?? pick(PORTES, i + 9);
  const rh = 2.6 + alea(i * 3.3) * 1.5;
  const e1 = 3.7;
  const zf = d / 2 + 0.2; // façade de l'étage (encorbellement)
  b.dans([x, 0, z], ry, () =>
    l.dans([x, 0, z], ry, () => {
      b.boite([0, e1 / 2, 0], [w, e1, d], mur);
      b.boite([0, 0.45, 0.04], [w + 0.2, 0.9, d + 0.16], PIERRE);
      b.boite([0, e1 + (h - e1) / 2, 0.1], [w + 0.24, h - e1, d + 0.2], mur);
      b.boite([0, e1, 0.14], [w + 0.44, 0.28, d + 0.36], BOIS);
      if (!o.simple) {
        // colombages : poteaux, sablière haute, une écharpe en diagonale
        const nb = w > 10 ? 4 : 3;
        for (let k = 0; k <= nb; k++) b.boite([(-0.5 + k / nb) * (w + 0.04), e1 + (h - e1) / 2, zf + 0.04], [0.24, h - e1, 0.14], BOIS);
        b.boite([0, h - 0.14, zf + 0.04], [w + 0.28, 0.28, 0.14], BOIS);
        b.boite([(i % 2 ? 1 : -1) * w * 0.33, e1 + (h - e1) * 0.3, zf + 0.04], [0.2, (h - e1) * 0.62, 0.12], BOIS, [0, 0, (i % 2 ? 1 : -1) * 0.62]);
      }
      // toit
      if (o.plat) {
        b.boite([0, h + 0.15, 0.1], [w + 0.5, 0.3, d + 0.6], "#7A6A72");
        b.boite([0, h + 0.6, -d / 2 - 0.05], [w + 0.5, 0.6, 0.3], "#8E7E86");
        for (let k = 0; k < 5; k++) b.boite([(k / 4 - 0.5) * w * 0.86, h + 0.36, 0.1], [w * 0.17, 0.12, d * 0.62], k % 2 ? "#A07E5C" : "#8E6E50");
        b.boite([w * 0.3, h + 0.9, -d * 0.3], [1.1, 1.2, 1.1], "#8A6A62");
        b.boite([w * 0.3, h + 1.6, -d * 0.3], [1.3, 0.22, 1.3], "#5A4A52");
      } else if (i % 2) {
        b.pignon([0, h, 0.1], w + 1.0, rh, d + 1.3, toit);
        b.pignon([0, h, zf + 0.42], w + 0.1, rh * 0.86, 0.12, mur);
        b.boite([0, h + rh * 0.3, zf + 0.5], [0.22, rh * 0.52, 0.12], BOIS);
        b.boite([w * 0.26, h + rh * 0.82, -d * 0.2], [1.0, 2.2, 1.0], "#8A6A62");
        b.boite([w * 0.26, h + rh * 0.82 + 1.2, -d * 0.2], [1.25, 0.26, 1.25], "#5A4A52");
      } else {
        b.dans([0, h, 0.1], PI / 2, () => b.pignon([0, 0, 0], d + 1.3, rh * 0.9, w + 1.0, toit));
        // lucarne
        b.boite([-w * 0.18, h + rh * 0.34, d * 0.26], [1.5, 1.3, 1.6], mur);
        b.boite([-w * 0.18, h + rh * 0.34 + 0.75, d * 0.3], [1.8, 0.22, 1.9], toit);
        if (alea(i * 4.1) < 0.7) l.boite([-w * 0.18, h + rh * 0.34, d * 0.26 + 0.82], [0.9, 0.8, 0.06], "#FFD890");
        b.boite([-w * 0.3, h + rh * 0.9, -d * 0.1], [1.0, 1.9, 1.0], "#8A6A62");
        b.boite([-w * 0.3, h + rh * 0.9 + 1.05, -d * 0.1], [1.25, 0.26, 1.25], "#5A4A52");
      }
      // porte, marche, imposte allumée
      const px = i % 3 === 0 ? 0 : i % 2 ? -w * 0.24 : w * 0.24;
      b.boite([px, 1.62, d / 2 + 0.05], [1.9, 3.1, 0.2], porte);
      b.boite([px, 3.3, d / 2 + 0.08], [2.3, 0.26, 0.3], BOIS);
      b.boite([px, 0.14, d / 2 + 0.55], [2.4, 0.28, 0.9], PIERRE);
      b.boite([px + 0.6, 1.6, d / 2 + 0.19], [0.14, 0.14, 0.1], "#E8C060");
      // fenêtres du rez-de-chaussée
      for (const s of [-1, 1]) {
        const wx = px + s * (w > 10 ? 3.4 : 2.9);
        if (Math.abs(wx) > w / 2 - 1.2) continue;
        b.boite([wx, 2.1, d / 2 + 0.05], [1.7, 1.8, 0.14], "#F6EBDD");
        if (alea(i * 11.3 + s) < 0.75) l.boite([wx, 2.1, d / 2 + 0.11], [1.3, 1.4, 0.06], alea(i + s) > 0.5 ? "#FFD27A" : "#FFB85A");
        else b.boite([wx, 2.1, d / 2 + 0.11], [1.3, 1.4, 0.06], "#4A3E5E");
        b.boite([wx, 1.05, d / 2 + 0.4], [1.8, 0.32, 0.5], "#6A4A3A");
        b.boite([wx, 1.32, d / 2 + 0.4], [1.6, 0.3, 0.4], i % 2 ? "#C8607A" : "#6E9A5A");
      }
      // fenêtres de l'étage, volets peints
      const ncol = w > 11 ? 3 : 2;
      const nf = h > 9.4 ? 2 : 1;
      for (let f = 0; f < nf; f++)
        for (let c = 0; c < ncol; c++) {
          const wx = (c - (ncol - 1) / 2) * (w / ncol) * 0.92;
          const wy = e1 + 1.75 + f * 2.7;
          if (wy > h - 0.8) continue;
          b.boite([wx, wy, zf + 0.04], [1.6, 2.0, 0.16], "#F6EBDD");
          if (alea(i * 13.7 + f * 5.1 + c * 2.3) < 0.7) l.boite([wx, wy, zf + 0.12], [1.2, 1.6, 0.06], alea(i + f + c) > 0.5 ? "#FFD27A" : "#FFC060");
          else b.boite([wx, wy, zf + 0.12], [1.2, 1.6, 0.06], "#4A3E5E");
          b.boite([wx - 1.05, wy, zf + 0.1], [0.5, 1.9, 0.12], volet);
          b.boite([wx + 1.05, wy, zf + 0.1], [0.5, 1.9, 0.12], volet);
        }
      // lanterne sur potence
      if (!o.sansLanterne && i % 2 === 0) {
        const lx = px > 0 ? -w * 0.36 : w * 0.36;
        b.boite([lx, 3.5, d / 2 + 0.6], [0.1, 0.1, 1.0], "#2E2630");
        b.boite([lx, 3.2, d / 2 + 1.0], [0.08, 0.5, 0.08], "#2E2630");
        l.boite([lx, 2.8, d / 2 + 1.0], [0.42, 0.52, 0.42], "#FFD080");
        b.boite([lx, 3.1, d / 2 + 1.0], [0.56, 0.1, 0.56], "#2E2630");
        o.lanternes?.push(versMonde([x, 0, z], ry, [lx, 2.8, d / 2 + 1.0]));
      }
    }),
  );
}

/** Rangée de maisons dont la façade est sur la droite x = fx (cote = +1 : les maisons s'étendent vers +x et regardent l'ouest ; -1 : l'inverse). */
function rangeeNS(B: Bati, fx: number, cote: 1 | -1, za: number, zb: number, n0: number, o: OptMaison & { h?: number; d?: number } = {}) {
  const z0 = Math.min(za, zb);
  const L = Math.abs(zb - za);
  if (L < 3) return;
  const n = Math.max(1, Math.round(L / 10.5));
  const ws = Array.from({ length: n }, (_, k) => 0.8 + 0.45 * alea(n0 * 7.7 + k * 3.1));
  const sum = ws.reduce((a, c) => a + c, 0);
  const d = o.d ?? 9;
  let z = z0;
  for (let k = 0; k < n; k++) {
    const w = (ws[k] / sum) * L;
    const h = o.h ?? 7.6 + alea((n0 + k) * 5.3) * 3.4;
    maison(B, fx + (cote * d) / 2, z + w / 2, cote > 0 ? -PI / 2 : PI / 2, w, d, h, n0 + k, o);
    z += w;
  }
}
/** Rangée dont la façade est sur la droite z = fz (cote = +1 : les maisons s'étendent vers +z et regardent le nord ; -1 : vers -z, elles regardent le sud). */
function rangeeEO(B: Bati, fz: number, cote: 1 | -1, xa: number, xb: number, n0: number, o: OptMaison & { h?: number; d?: number } = {}) {
  const x0 = Math.min(xa, xb);
  const L = Math.abs(xb - xa);
  if (L < 3) return;
  const n = Math.max(1, Math.round(L / 10.5));
  const ws = Array.from({ length: n }, (_, k) => 0.8 + 0.45 * alea(n0 * 6.1 + k * 2.3));
  const sum = ws.reduce((a, c) => a + c, 0);
  const d = o.d ?? 9;
  let x = x0;
  for (let k = 0; k < n; k++) {
    const w = (ws[k] / sum) * L;
    const h = o.h ?? 7.6 + alea((n0 + k) * 4.7) * 3.4;
    maison(B, x + w / 2, fz + (cote * d) / 2, cote > 0 ? PI : 0, w, d, h, n0 + k, o);
    x += w;
  }
}
/** Arbre rond d'automne. */
function arbre(b: Batisseur, x: number, z: number, h: number, i: number, dore = false) {
  const f = dore ? ["#E8B040", "#F0C860", "#D89A3A"] : ["#B8643E", "#8E5A6A", "#C8884A", "#7A6A4A"];
  b.cylindre([x, 0, z], 0.38, h * 0.5, "#5A4038", 6, 0.26);
  b.boule([x, h * 0.72, z], [h * 0.36, h * 0.34, h * 0.36], pick(f, i), 1, alea(i) * 3);
  b.boule([x + h * 0.2, h * 0.56, z + h * 0.1], [h * 0.24, h * 0.22, h * 0.24], pick(f, i + 1), 1, alea(i + 2) * 3);
}
/** Mur de jardin crépi coiffé de tuiles (mur de craie) : le long de z (face vers la rue à x = fx) ou le long de x. */
function murNS(b: Batisseur, fx: number, cote: 1 | -1, z0: number, z1: number, h: number, c = "#EFE2CC") {
  const L = Math.abs(z1 - z0);
  const zc = (z0 + z1) / 2;
  b.boite([fx + cote * 0.35, h / 2, zc], [0.7, h, L], c);
  b.boite([fx + cote * 0.35, 0.35, zc], [0.86, 0.7, L + 0.02], "#A8988E");
  b.boite([fx + cote * 0.35, h + 0.16, zc], [1.1, 0.32, L + 0.2], "#8A5648");
}
function murEO(b: Batisseur, fz: number, cote: 1 | -1, x0: number, x1: number, h: number, c = "#EFE2CC") {
  const L = Math.abs(x1 - x0);
  const xc = (x0 + x1) / 2;
  b.boite([xc, h / 2, fz + cote * 0.35], [L, h, 0.7], c);
  b.boite([xc, 0.35, fz + cote * 0.35], [L + 0.02, 0.7, 0.86], "#A8988E");
  b.boite([xc, h + 0.16, fz + cote * 0.35], [L + 0.2, 0.32, 1.1], "#8A5648");
}
/** Pont de pierre à tablier plat (dessus à y = 0), parapets, deux piles. */
function pont(b: Batisseur, z: number, demi: number) {
  const { x0, x1, xc } = CANAL;
  b.boite([xc, -0.3, z], [x1 - x0, 0.6, demi * 2], "#9A8A90");
  for (const s of [-1, 1]) {
    b.boite([xc, 0.55, z + s * (demi - 0.25)], [x1 - x0 + 1.2, 1.1, 0.5], "#A8989C");
    b.boite([xc, 1.16, z + s * (demi - 0.25)], [x1 - x0 + 1.4, 0.16, 0.66], "#8A7A80");
    b.boite([xc + s * 2.6, -1.6, z], [1.2, 2.2, demi * 2 - 0.3], "#8A7A80");
  }
}

// ------------------------------------------------------------------ Poteaux à flèches
const LABELS = ["ÉCOLE", "CANAL", "TOITS", "PONT", "PLACE", "MARCHÉ", "FOUR", "QUAI", "JARDIN", "LAVOIR", "MOULIN", "PORT"];
function poteau(id: number, x: number, z: number, zone: ZonePoteau, h0: number, n: number): Poteau {
  const fleches: Fleche[] = [];
  // la flèche la plus basse reste au-dessus des têtes (3,4 u au moins sous la planche) : personne ne la traverse
  const h = Math.max(h0, 4.2 + (n - 1) * 0.86 + alea(id * 1.9) * 0.5);
  // dans les rues, les flèches sont plus courtes (elles ne touchent jamais une façade)
  const long = zone === "place" ? 2.3 : 2.1;
  for (let k = 0; k < n; k++) {
    fleches.push({ y: h - 0.45 - k * 0.86, a0: Math.round(alea(id * 3.7 + k * 5.1) * 8) * (PI / 4) + (alea(id + k * 9) - 0.5) * 0.3, c: Math.floor(alea(id * 2.3 + k * 7.9) * 6) % 6, label: LABELS[Math.floor(alea(id * 5.9 + k * 3.3) * LABELS.length) % LABELS.length], long, haut: 0.68 });
  }
  return { id, p: [x, 0, z], h, zone, fleches };
}
/** Tous les poteaux de la ville (positions fixes ; les angles vivent dans histoire.ts). */
export const POTEAUX: Poteau[] = (() => {
  const P: Poteau[] = [];
  let id = 0;
  // la forêt de panneaux de la place (les deux allées centrales et le parvis de l'école restent libres)
  for (let gx = -4; gx <= 4; gx++)
    for (let gz = -4; gz <= 4; gz++) {
      const x = gx * 2.9 + (alea(gx * 13 + gz * 7) - 0.5) * 1.5;
      const z = gz * 2.9 + (alea(gx * 5 + gz * 17) - 0.5) * 1.5;
      if (Math.abs(x) < 2.9 || Math.abs(z) < 2.5) continue;
      if (Math.abs(x - MAT.x) < 2.7 && z > MAT.z) continue; // le panneau de la règle reste visible depuis le sud
      if (Math.hypot(x - MAT.x, z - MAT.z) < 3.0) continue;
      if (alea(gx * 31 + gz * 3) < 0.16) continue;
      if (z > 9.2 || (z > 6.4 && Math.abs(x) < 6.5)) continue; // rien devant la caméra de l'accroche
      P.push(poteau(id++, x, z, "place", 3.9 + alea(id * 3) * 2.2, 2 + Math.floor(alea(id * 7) * 3)));
    }
  // carrefours 1 et 2 : un poteau à chaque coin
  for (const [zc, zone] of [[C1, "c1"], [C2, "c2"]] as Array<[number, ZonePoteau]>)
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      if (zone === "c2" && sx > 0 && sz < 0) continue; // le coin de la boutique
      P.push(poteau(id++, sx * 3.1, zc + sz * 3.0, zone, 4.6 + alea(id) * 0.9, 3));
    }
  // au milieu du carrefour 1 : un grand poteau (celui que le narrateur regarde tourner)
  P.push(poteau(id++, -1.9, C1 - 0.6, "c1", 5.6, 4));
  // le long de la Grand-rue, des quais
  for (const [x, z] of [[2.9, -24], [-2.9, -30], [2.9, -52], [-2.9, -62], [-2.9, -70], [27.2, -6], [27.2, -30], [27.2, -50], [-27, -4.5], [-27, 4.5], [-2.9, -112], [2.9, -114]] as Array<[number, number]>) P.push(poteau(id++, x, z, "rue", 4.4 + alea(id) * 0.8, 2 + (id % 2)));
  // « HIER », « AVANT », « TROP TARD » : trois grands panneaux après la boutique
  const H = (x: number, z: number, avant: string, apres: string): Poteau => ({ id: id++, p: [x, 0, z], h: 5.3, zone: "hier", fleches: [{ y: 4.7, a0: 0, c: 6, label: `${avant}>${apres}`, long: 3.2, haut: 1.1 }] });
  P.push(H(3.3, -97.5, "PLACE", "HIER"), H(-3.3, -103, "ÉCOLE", "AVANT"), H(3.3, -108.5, "PONT", "TROP TARD"));
  // le chemin neuf : flèches de travers qui se redressent (poteaux hauts : les flèches passent au-dessus des murs de jardin)
  for (const [x, z] of [[3.6, -152.0], [7.5, -155.2], [12.5, -155.2], [14.8, -160.8], [27.4, -154.8], [27.4, -161.4], [40.6, -154.8], [40.6, -161.4]] as Array<[number, number]>) P.push(poteau(id++, x, z, "neuf", 6.0 + alea(id) * 0.5, 2));
  return P;
})();

// ------------------------------------------------------------------ La boutique (blocs dessinés un par un : elle s'efface)
export const BLOCS_BOUTIQUE: BlocB[] = (() => {
  const { x0, x1, z0, z1, h } = BOUTIQUE;
  const xc = (x0 + x1) / 2;
  const zc = (z0 + z1) / 2;
  const w = x1 - x0;
  const d = z1 - z0;
  const L: BlocB[] = [];
  const e1 = 3.8;
  L.push({ p: [xc, e1 / 2, zc], s: [w, e1, d], c: "#E9B48E", craie: true });
  L.push({ p: [xc, e1 + (h - e1) / 2, zc], s: [w + 0.3, h - e1, d + 0.3], c: "#F2D2B4", craie: true });
  L.push({ p: [xc, e1, zc], s: [w + 0.5, 0.3, d + 0.5], c: BOIS });
  // toit à deux pans (trois dalles en gradins)
  L.push({ p: [xc, h + 0.45, zc], s: [w + 1.0, 0.9, d + 1.0], c: "#6A4A70", craie: true });
  L.push({ p: [xc, h + 1.3, zc], s: [w * 0.7, 0.9, d + 0.8], c: "#5E4266", craie: true });
  L.push({ p: [xc, h + 2.1, zc], s: [w * 0.36, 0.8, d + 0.6], c: "#543A5C", craie: true });
  L.push({ p: [xc + w * 0.3, h + 2.6, zc - d * 0.2], s: [1.0, 2.0, 1.0], c: "#8A6A62", craie: true });
  // façade ouest (sur la Grand-rue) : vitrine, porte, store rayé, enseigne
  const fx = x0 - 0.08;
  L.push({ p: [fx, 1.9, zc + 1.6], s: [0.16, 2.3, 4.4], c: "#FFD890", lum: true, craie: true });
  L.push({ p: [fx - 0.02, 1.9, zc + 1.6], s: [0.2, 2.5, 0.16], c: BOIS });
  L.push({ p: [fx, 0.5, zc + 1.6], s: [0.3, 0.6, 4.8], c: "#7A4A3A" });
  L.push({ p: [fx, 1.6, zc - 2.7], s: [0.18, 3.1, 1.9], c: "#2F5A6A", craie: true });
  for (let k = 0; k < 7; k++) L.push({ p: [x0 - 1.0, 3.55 - 0.0, zc - 3.9 + k * 1.3], s: [2.0, 0.14, 1.3], c: k % 2 ? "#F4EBDD" : "#B8503E" });
  L.push({ p: [x0 - 2.0, 3.3, zc], s: [0.1, 0.5, 9.1], c: "#B8503E", craie: true });
  L.push({ p: [x0 - 0.3, 5.0, zc], s: [0.3, 1.3, 6.2], c: "#3A2A30", craie: true });
  // façade sud (sur la rue transversale) : deux fenêtres, volets
  for (const dx of [-2.6, 2.6]) {
    L.push({ p: [xc + dx, 2.1, z1 + 0.06], s: [1.8, 1.8, 0.14], c: "#FFC870", lum: true, craie: true });
    L.push({ p: [xc + dx, 5.5, z1 + 0.2], s: [1.5, 1.8, 0.14], c: "#FFD890", lum: true, craie: true });
    L.push({ p: [xc + dx - 1.1, 5.5, z1 + 0.22], s: [0.5, 1.8, 0.1], c: "#3F6E8E" });
    L.push({ p: [xc + dx + 1.1, 5.5, z1 + 0.22], s: [0.5, 1.8, 0.1], c: "#3F6E8E" });
  }
  // fenêtres de l'étage côté Grand-rue
  for (const dz of [-3, 0, 3]) L.push({ p: [x0 - 0.2, 5.6, zc + dz], s: [0.14, 1.5, 1.3], c: "#FFD27A", lum: true });
  // étal : cageots et paniers devant la vitrine
  L.push({ p: [x0 - 1.1, 0.4, zc + 2.8], s: [1.1, 0.8, 1.4], c: "#A07A52", craie: true });
  L.push({ p: [x0 - 1.1, 0.95, zc + 2.8], s: [0.9, 0.3, 1.2], c: "#D8623A" });
  L.push({ p: [x0 - 1.1, 0.35, zc + 0.9], s: [1.0, 0.7, 1.2], c: "#8E6A48", craie: true });
  L.push({ p: [x0 - 1.1, 0.85, zc + 0.9], s: [0.8, 0.3, 1.0], c: "#7FA24E" });
  return L;
})();

export function construireMonde(): Monde {
  const mk = (): Bati => ({ b: new Batisseur(false), l: new Batisseur(false) });
  const V = mk();
  const E = mk();
  const F = mk();
  const lanternes: V3[] = [];
  const lanternesEnfance: V3[] = [];
  const o = { lanternes };
  let n = 1;
  const suiv = (k = 9) => (n += k);

  // ---------------------------------------------------------------- Grand-rue
  rangeeNS(V, RUE, 1, -36, -13.5, suiv(), o);
  rangeeNS(V, -RUE, -1, TOITS.z0, TOITS.z1, suiv(), { ...o, plat: true, h: 9, mur: "#E8B79A" });
  rangeeNS(V, RUE, 1, -76, -44, suiv(), o);
  rangeeNS(V, -RUE, -1, -76, -44, suiv(), o);
  rangeeNS(V, RUE, 1, -116.5, BOUTIQUE.z0, suiv(), o);
  rangeeNS(V, -RUE, -1, -116.5, -84, suiv(), o);
  // ---------------------------------------------------------------- quais (rive ouest, face au canal) et rive est
  for (const [a, c] of [[-36, -13.5], [-76, -44], [-116.5, -84], [-154.5, -121], [-205, -161.5], [44, 13.5]] as Array<[number, number]>) rangeeNS(V, QUAI_O, -1, a, c, suiv(), o);
  for (const [a, c] of [[-36, 4], [-76, -44], [-116.5, -84], [-154.5, -121], [-205, -161.5], [44, 12]] as Array<[number, number]>) rangeeNS(V, QUAI_E, 1, a, c, suiv(), { ...o, d: 10 });
  // ---------------------------------------------------------------- rue de l'Ouest
  for (const [a, c] of [[-36, -13.5], [-76, -44], [-116.5, -84], [-205, -121], [44, 13.5]] as Array<[number, number]>) {
    rangeeNS(V, OUEST.x1, 1, a, c, suiv(), o);
  }
  rangeeNS(V, OUEST.x0, -1, -205, 44, suiv(), { ...o, d: 10 });
  // ---------------------------------------------------------------- autour de la place et de la rue transversale z = 0
  rangeeEO(V, -TRAV, -1, PLACE, QUAI_O, suiv(), o);
  rangeeEO(V, -TRAV, -1, OUEST.x1, -PLACE, suiv(), o);
  rangeeEO(V, TRAV, 1, PLACE, QUAI_O, suiv(), o);
  rangeeEO(V, TRAV, 1, OUEST.x1, -PLACE, suiv(), o);
  // fonds de cour (îlots ouest : une maison entre les deux rangées ; îlots est : un mur à portillon)
  for (const z of [-36, -76, -116.5]) {
    maison(V, -17, z + 4.5, PI, 7, 9, 7.4 + alea(z) * 2, suiv(), o);
    murEO(V.b, z, 1, 13.5, 16, 4.2, "#E2BCA4");
  }
  for (const z of [-44, -84]) {
    maison(V, -17, z - 4.5, 0, 7, 9, 7.4 + alea(z) * 2, suiv(), o);
    murEO(V.b, z, -1, 13.5, 16, 4.2, "#E2BCA4");
  }
  murEO(V.b, -121, -1, 13.5, 16, 4.2, "#E2BCA4");
  // au sud de la place : derrière l'école
  rangeeEO(V, 44, -1, -29.5, 25, suiv(), { ...o, d: 8 });
  rangeeEO(V, 52, 1, -70, 70, suiv(), { ...o, d: 10 });
  for (let k = 0; k < 7; k++) arbre(V.b, -24 + k * 7.4 + alea(k) * 2, 31 + alea(k * 3) * 4, 6 + alea(k * 5) * 3, k);

  // ---------------------------------------------------------------- l'école (façade nord sur la place)
  {
    const { b, l } = V;
    const zf = ECOLE.facade;
    b.boite([0, 4.4, zf + 5.5], [27, 8.8, 11], "#EAD2B2");
    b.boite([0, 0.5, zf + 5.45], [27.2, 1.0, 11.1], PIERRE);
    b.dans([0, 8.8, zf + 5.5], PI / 2, () => b.pignon([0, 0, 0], 12.2, 3.4, 28, "#6A4A70"));
    // tour de l'horloge
    b.boite([0, 7.2, zf + 1.6], [5.4, 14.4, 4.2], "#F0DCC0");
    b.boite([0, 14.6, zf + 1.6], [6.2, 0.5, 5.0], BOIS);
    b.cone([0, 14.8, zf + 1.6], 4.3, 4.6, "#5A4A7C", 4, PI / 4);
    b.boite([0, 12.6, zf - 0.56], [3.4, 3.4, 0.12], "#3A2A30");
    // porte double, perron, imposte
    b.boite([0, 2.0, zf - 0.58], [3.6, 4.0, 0.2], "#2F5A4A");
    b.boite([0, 2.0, zf - 0.7], [0.1, 4.0, 0.06], "#1E3A30");
    b.boite([0, 4.3, zf - 0.62], [4.2, 0.4, 0.3], BOIS);
    l.boite([0, 5.2, zf - 0.6], [2.6, 1.0, 0.1], "#FFD890");
    b.boite([0, 0.15, zf - 1.6], [6.0, 0.3, 2.2], PIERRE);
    b.boite([0, 0.4, zf - 1.1], [5.0, 0.3, 1.2], "#A8989C");
    // hautes fenêtres
    for (const sx of [-1, 1])
      for (let k = 0; k < 3; k++) {
        const x = sx * (5.6 + k * 3.4);
        b.boite([x, 4.3, zf - 0.06], [2.0, 4.6, 0.16], "#F6EBDD");
        l.boite([x, 4.3, zf - 0.12], [1.6, 4.2, 0.06], k % 2 ? "#FFD27A" : "#FFC060");
        b.boite([x, 4.3, zf - 0.17], [1.7, 0.14, 0.06], "#F6EBDD");
        b.boite([x, 4.3, zf - 0.17], [0.14, 4.2, 0.06], "#F6EBDD");
      }
    // la cloche de l'école
    b.boite([0, 16.6, zf + 1.6], [0.2, 0.9, 0.2], "#2E2630");
    for (const sx of [-1, 1]) {
      b.boite([sx * 3.4, 2.1, zf - 2.2], [0.5, 4.2, 0.5], "#A8989C");
      l.boite([sx * 3.4, 4.55, zf - 2.2], [0.6, 0.7, 0.6], "#FFD080");
      lanternes.push([sx * 3.4, 4.55, zf - 2.2]);
    }
  }

  // ---------------------------------------------------------------- mobilier : poteaux des panneaux, mât de la règle, bancs, fontaine basse
  {
    const { b, l } = V;
    for (const p of POTEAUX) {
      const dore = p.p[2] < ARCHE;
      const bb = dore ? E.b : b;
      bb.cylindre(p.p, 0.13, p.h, "#6A4A3A", 6);
      bb.boite([p.p[0], 0.2, p.p[2]], [0.6, 0.4, 0.6], PIERRE);
      bb.boite([p.p[0], p.h + 0.12, p.p[2]], [0.34, 0.24, 0.34], "#E8C060");
    }
    b.cylindre([MAT.x, 0, MAT.z], 0.26, MAT.h, "#5A3A30", 8);
    b.cylindre([MAT.x, 0, MAT.z], 1.5, 0.6, PIERRE, 10);
    b.cylindre([MAT.x, 0.6, MAT.z], 1.0, 0.4, "#A8989C", 10);
    b.boite([MAT.panneau[0], MAT.panneau[1], MAT.panneau[2] - 0.2], [MAT.w + 0.5, MAT.hp + 0.5, 0.3], "#4A2E28");
    b.boite([MAT.panneau[0], MAT.panneau[1] + MAT.hp / 2 + 0.5, MAT.panneau[2] - 0.2], [MAT.w + 1.3, 0.3, 1.0], "#5A4A7C");
    l.boite([MAT.x, MAT.h + 0.4, MAT.z], [0.6, 0.7, 0.6], "#FFD080");
    lanternes.push([MAT.x, MAT.h + 0.4, MAT.z]);
    for (const [x, z, ry] of [[10.5, 9.5, -PI / 4], [-10.5, 9.8, PI / 4], [11, -9.5, -2.2]] as Array<[number, number, number]>)
      b.dans([x, 0, z], ry, () => {
        b.boite([0, 0.62, 0], [2.6, 0.14, 0.8], "#8E6E50");
        b.boite([0, 1.1, -0.36], [2.6, 0.6, 0.12], "#8E6E50");
        for (const s of [-1, 1]) b.boite([s * 1.1, 0.3, 0], [0.16, 0.6, 0.7], "#3A2E30");
      });
  }

  // ---------------------------------------------------------------- toits du boulanger : escalier extérieur (côté carrefour 1), planches, garde-corps, pots
  {
    const { b } = V;
    for (let k = 0; k < 18; k++) {
      b.boite([-5.0 - k * 0.5, 0.25 + k * 0.5, TOITS.z0 - 0.75], [0.52, 0.5 + k * 0.0, 1.4], k % 2 ? "#A8989C" : "#9A8A90");
      if (k % 3 === 0) b.boite([-5.0 - k * 0.5, (0.25 + k * 0.5) / 2 - 0.1, TOITS.z0 - 0.75], [0.3, 0.3 + k * 0.5, 1.2], "#8A7A80");
    }
    b.boite([-9.5, 9.0, TOITS.z0 - 1.3], [9.2, 0.12, 0.12], "#3A2E30", [0, 0, -0.785]);
    for (let z = TOITS.z0 + 1; z < TOITS.z1; z += 2.4) b.boite([-4.75, 9.9, z], [0.14, 1.0, 0.14], "#3A2E30");
    b.boite([-4.75, 10.4, (TOITS.z0 + TOITS.z1) / 2], [0.12, 0.12, TOITS.z1 - TOITS.z0 - 1], "#3A2E30");
    for (let k = 0; k < 6; k++) {
      const z = TOITS.z0 + 2.5 + k * 3.6;
      b.boite([-12.3, 9.75, z], [0.8, 0.6, 0.8], "#A8604A");
      b.boule([-12.3, 10.5, z], [0.6, 0.6, 0.6], k % 2 ? "#6E9A5A" : "#C8607A", 0);
    }
  }
  // galerie couverte au-dessus de la Grand-rue
  {
    const { b, l } = V;
    b.boite([0, 7.3, -58], [9.6, 2.6, 3.2], "#E8B79A");
    b.boite([0, 5.9, -58], [9.8, 0.3, 3.5], BOIS);
    b.dans([0, 8.6, -58], 0, () => b.pignon([0, 0, 0], 4.2, 1.5, 10.2, "#5A4A7C"));
    for (const s of [-1, 1]) for (const x of [-2.6, 0, 2.6]) l.boite([x, 7.4, -58 + s * 1.63], [1.2, 1.3, 0.06], "#FFD27A");
    l.boite([0, 5.3, -58], [0.44, 0.56, 0.44], "#FFD080");
    lanternes.push([0, 5.3, -58]);
  }
  // guirlandes de lanternes en travers de la Grand-rue
  for (const z of [-20, -30, -50, -66, -90, -102, -112]) {
    V.b.boite([0, 6.4, z], [9.2, 0.05, 0.05], "#2E2630");
    for (let k = 0; k < 5; k++) {
      const x = -3.2 + k * 1.6;
      const y = 6.25 - Math.sin((k / 4) * PI) * 0.7;
      V.l.boite([x, y, z], [0.3, 0.36, 0.3], k % 2 ? "#FFD080" : "#FFB870");
      if (k === 2) lanternes.push([x, y, z]);
    }
  }

  // ---------------------------------------------------------------- canal : murs de quai, margelles, ponts, passerelle, bornes d'amarrage, réverbères
  {
    const { b, l } = V;
    const L = CANAL.z1 - CANAL.z0;
    const zc = (CANAL.z0 + CANAL.z1) / 2;
    b.boite([CANAL.x0 - 0.3, -1.4, zc], [0.6, 2.8, L], "#8A7A84");
    b.boite([CANAL.x1 + 0.3, -1.4, zc], [0.6, 2.8, L], "#8A7A84");
    b.boite([CANAL.x0 - 0.45, 0.14, zc], [0.9, 0.28, L], "#B8A8A8");
    b.boite([CANAL.x1 + 0.45, 0.14, zc], [0.9, 0.28, L], "#B8A8A8");
    for (const z of [0, C1, C2, RUELLE.z]) pont(b, z, z === RUELLE.z ? RUELLE.demi : TRAV);
    // passerelle de bois en dos d'âne (segments inclinés), garde-corps
    const N = 10;
    for (let k = 0; k < N; k++) {
      const xa = 26.5 + (k / N) * 15;
      const xb = 26.5 + ((k + 1) / N) * 15;
      const ya = hPasserelle(xa);
      const yb = hPasserelle(xb);
      const ang = Math.atan2(yb - ya, xb - xa);
      const len = Math.hypot(xb - xa, yb - ya) + 0.06;
      b.boite([(xa + xb) / 2, (ya + yb) / 2 - 0.1, PASSERELLE.z], [len, 0.2, PASSERELLE.demi * 2], k % 2 ? "#A07E5C" : "#8E6E50", [0, 0, ang]);
      for (const s of [-1, 1]) {
        b.boite([(xa + xb) / 2, (ya + yb) / 2 + 1.1, PASSERELLE.z + s * (PASSERELLE.demi - 0.08)], [len, 0.12, 0.12], "#5A3A30", [0, 0, ang]);
        b.boite([xa, ya + 0.55, PASSERELLE.z + s * (PASSERELLE.demi - 0.08)], [0.12, 1.2, 0.12], "#5A3A30");
      }
    }
    for (const x of [30.6, 37.4]) for (const s of [-1, 1]) b.boite([x, -0.4, PASSERELLE.z + s * 1.5], [0.3, 3.6, 0.3], "#5A3A30");
    for (let z = CANAL.z0 + 14; z < CANAL.z1; z += 13) {
      if ([0, C1, C2, RUELLE.z, PASSERELLE.z].some((q) => Math.abs(z - q) < 6)) continue;
      for (const [x, s] of [[CANAL.x0 - 1.4, -1], [CANAL.x1 + 1.4, 1]] as Array<[number, number]>) {
        b.cylindre([x, 0, z + s * 3], 0.14, 4.6, "#2E2630", 6);
        b.boite([x, 4.7, z + s * 3], [0.7, 0.12, 0.7], "#2E2630");
        l.boite([x, 5.05, z + s * 3], [0.5, 0.6, 0.5], "#FFD080");
        lanternes.push([x, 5.05, z + s * 3]);
        b.cylindre([x + s * -0.6, 0.28, z - s * 2], 0.2, 0.6, "#5A4A52", 6);
      }
    }
  }

  // ---------------------------------------------------------------- l'arche (entrée de la rue d'enfance)
  {
    const { b, l } = V;
    for (const s of [-1, 1]) {
      b.boite([s * 5.0, 3.6, ARCHE], [1.6, 7.2, 2.4], "#D8C0A8");
      b.boite([s * 5.0, 0.5, ARCHE], [1.9, 1.0, 2.7], PIERRE);
    }
    b.boite([0, 8.0, ARCHE], [11.8, 1.8, 2.4], "#D8C0A8");
    b.boite([0, 7.0, ARCHE], [11.9, 0.3, 2.6], BOIS);
    b.dans([0, 8.9, ARCHE], PI / 2, () => b.pignon([0, 0, 0], 3.4, 1.6, 12.6, "#5A4A7C"));
    l.boite([0, 6.2, ARCHE], [0.5, 0.64, 0.5], "#FFE0A0");
    b.boite([0, 6.7, ARCHE], [0.08, 0.5, 0.08], "#2E2630");
    lanternes.push([0, 6.2, ARCHE]);
  }

  // ---------------------------------------------------------------- la rue d'enfance (zone dorée)
  {
    const oe: OptMaison = { dore: true, lanternes: lanternesEnfance };
    // côté ouest : le grand mur de craie, une maison, un mur de jardin
    murNS(E.b, MUR_O.x, -1, MUR_O.z0, MUR_O.z1, MUR_O.h);
    rangeeNS(E, -RUE, -1, -162, MUR_O.z0, 301, oe);
    murNS(E.b, -RUE, -1, -175.5, -162, 4.0);
    // côté est : une maison, le mur de craie, la ruelle (chemin neuf), une maison
    rangeeNS(E, RUE, 1, MUR_E.z1, -121, 311, oe);
    murNS(E.b, MUR_E.x, 1, MUR_E.z0, MUR_E.z1, MUR_E.h);
    rangeeNS(E, RUE, 1, -175.5, RUELLE.z - RUELLE.demi, 321, oe);
    // notre maison, au bout
    maison(E, MAISON.x, MAISON.z, 0, MAISON.w, MAISON.d, MAISON.h, 333, { dore: true, mur: "#F8E4C0", toit: "#6A4A70", porte: "#3F6DB5", lanternes: lanternesEnfance });
    for (const s of [-1, 1]) {
      murNS(E.b, s * 7.0, s as 1 | -1, -179.6, -175.5, 4.0);
      murEO(E.b, -175.5, -1, s * 4.5, s * 7.7, 4.0);
      E.b.boite([s * 2.9, 0.5, MAISON.facade + 0.7], [0.9, 1.0, 0.9], "#A8604A");
      E.b.boule([s * 2.9, 1.5, MAISON.facade + 0.7], [0.75, 0.8, 0.75], s > 0 ? "#C8607A" : "#E8B040", 0);
    }
    E.b.boite([-4.4, 0.62, MAISON.facade + 1.0], [2.6, 0.14, 0.8], "#8E6E50");
    for (const s of [-1, 1]) E.b.boite([-4.4 + s * 1.1, 0.3, MAISON.facade + 1.0], [0.16, 0.6, 0.7], "#3A2E30");
    // jardins derrière les murs : arbres dorés
    for (let k = 0; k < 7; k++) arbre(E.b, -12 - alea(k) * 6, -124 - k * 4.4, 6.5 + alea(k * 3) * 3, k, true);
    for (let k = 0; k < 6; k++) arbre(E.b, 10.5 + alea(k + 9) * 3.5, -134 - k * 3.6, 6 + alea(k * 7) * 3, k + 3, true);
    for (let k = 0; k < 5; k++) arbre(E.b, -14 + k * 7, -196 - alea(k) * 5, 8 + alea(k * 5) * 4, k + 5, true);
    // lanternes sur les murs de craie
    for (const [x, z, s] of [[MUR_O.x, -128, 1], [MUR_O.x, -142, 1], [MUR_E.x, -137, -1], [MUR_E.x, -149, -1]] as Array<[number, number, number]>) {
      E.b.boite([x + s * 0.35, MUR_O.h + 0.9, z], [0.1, 1.2, 0.1], "#2E2630");
      E.l.boite([x + s * 0.35, MUR_O.h + 1.6, z], [0.44, 0.56, 0.44], "#FFE0A0");
      lanternesEnfance.push([x + s * 0.35, MUR_O.h + 1.6, z]);
    }
  }

  // ---------------------------------------------------------------- le chemin neuf : murs de jardin de la ruelle, rue de l'autre côté du canal, portique « RÈGLE N°8 »
  {
    const { b, l } = V;
    murEO(E.b, RUELLE.z + RUELLE.demi, 1, 5.2, 16, 4.2);
    murEO(E.b, RUELLE.z - RUELLE.demi, -1, 13.5, 16, 4.2);
    rangeeEO(V, RUELLE.z + RUELLE.demi, 1, 53, 110, suiv(), o);
    rangeeEO(V, RUELLE.z - RUELLE.demi, -1, 53, 110, suiv(), o);
    for (const s of [-1, 1]) {
      b.boite([PORTIQUE.x, 3.6, RUELLE.z + s * 3.25], [0.5, 7.2, 0.5], "#5A3A30");
      b.boite([PORTIQUE.x, 0.4, RUELLE.z + s * 3.25], [0.9, 0.8, 0.9], PIERRE);
      l.boite([PORTIQUE.x - 0.5, 4.0, RUELLE.z + s * 3.25], [0.42, 0.54, 0.42], "#FFD080");
      lanternes.push([PORTIQUE.x - 0.5, 4.0, RUELLE.z + s * 3.25]);
    }
    b.boite([PORTIQUE.x, 7.3, RUELLE.z], [0.6, 0.4, 7.6], "#5A3A30");
    b.boite([PORTIQUE.x + 0.2, PORTIQUE.y, RUELLE.z], [0.24, PORTIQUE.h + 0.4, PORTIQUE.w + 0.4], "#4A2E28");
    b.dans([PORTIQUE.x, 7.5, RUELLE.z], 0, () => b.pignon([0, 0, 0], 1.8, 0.9, 8.2, "#5A4A7C"));
    for (let x = 56; x < 108; x += 12) {
      b.boite([x, 6.2, RUELLE.z], [0.05, 0.05, 7.0], "#2E2630");
      l.boite([x, 5.8, RUELLE.z], [0.36, 0.44, 0.36], "#FFD080");
      lanternes.push([x, 5.8, RUELLE.z]);
    }
  }

  // ---------------------------------------------------------------- lointains : faubourgs (silhouettes), collines
  {
    const { b, l } = F;
    for (let k = 0; k < 150; k++) {
      const a = alea(k * 3.1) * PI * 2;
      const r = 75 + alea(k * 7.7) * 150;
      const x = Math.cos(a) * r * 1.1;
      const z = -70 + Math.sin(a) * r * 1.15;
      if (x > -52 && x < 60 && z > -212 && z < 62) continue;
      if (Math.abs(z - RUELLE.z) < 14 && x > 40 && x < 120) continue;
      const w = 9 + alea(k * 5) * 6;
      const h = 7 + alea(k * 9) * 7;
      const ry = Math.round(alea(k * 11) * 4) * (PI / 2);
      b.dans([x, 0, z], ry, () => {
        b.boite([0, h / 2, 0], [w, h, 9], pick(MURS, k));
        b.pignon([0, h, 0], w + 1, 3 + alea(k) * 2, 10, pick(TOITS_C, k));
      });
      if (alea(k * 13) < 0.6) l.boite([x + Math.sin(ry) * 4.6, h * 0.6, z + Math.cos(ry) * 4.6], [Math.abs(Math.cos(ry)) * 1.4 + 0.2, 1.6, Math.abs(Math.sin(ry)) * 1.4 + 0.2], "#FFD27A");
    }
    for (let k = 0; k < 26; k++) {
      const a = (k / 26) * PI * 2;
      const r = 290 + alea(k * 3) * 60;
      b.cone([Math.cos(a) * r, -4, -70 + Math.sin(a) * r], 70 + alea(k * 7) * 50, 46 + alea(k * 5) * 60, k % 2 ? "#7A6A98" : "#8A7098", 6, alea(k));
    }
    // un clocher lointain (la cloche du soir)
    b.boite([-88, 14, -150], [8, 28, 8], "#D8C0A8");
    b.cone([-88, 28, -150], 7, 12, "#5A4A7C", 4, PI / 4);
    l.boite([-88, 22, -145.9], [2.2, 3.0, 0.2], "#FFD27A");
  }

  const fin = (m: Bati): Geo => ({ ext: m.b.construire(), lum: m.l.construire() });
  return { ville: fin(V), enfance: fin(E), loin: fin(F), lanternes, lanternesEnfance };
}

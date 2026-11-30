/**
 * « Prénom vivant » — décors fixes en blocs (ombrage cuit par face), palette menthe / crème / or / ocre, soleil bas de fin d'après-midi.
 * Deux lieux éloignés de plus de 400 unités (Decor n'affiche que celui où se trouve la caméra) :
 *   VILLE (0, 0, 0)    la rue de Léo (maisons menthe à toits ocre, fanions, perron et porte à plaque « LÉO ») qui débouche, au sud (-z),
 *                      sur la place principale (estrade dorée, fontaines, mairie à horloge, bâtiments en couronne).
 *   INT   (0, 0, 600)  la chambre de Léo, plancher en bois, fenêtre dorée, coffre ; les liasses de billets (dynamiques) s'y empilent.
 * Soleil bas dans l'axe de la rue (au bout, côté place) : les maisons de droite jettent de longues ombres obliques sur la chaussée.
 */
import * as THREE from "three";
import { Batisseur, versMonde, type V3 } from "../../geo";

export const VILLE: V3 = [0, 0, 0];
export const INT: V3 = [0, 0, 600];
const add = (o: V3, p: V3): V3 => [o[0] + p[0], o[1] + p[1], o[2] + p[2]];
export const IN = (p: V3): V3 => add(INT, p);

export const COUL = {
  menthe: "#8EDDB5", mentheC: "#B9F0D3", mentheF: "#5DBE90", creme: "#FFF3D3", cremeF: "#EAD7A8", ocre: "#D8933C", ocreF: "#B8742B",
  or: "#FFC43A", orClair: "#FFE48A", orFonce: "#D99A00", corail: "#F2604E", corailC: "#FF9A82", bleu: "#6FB6D8", vitre: "#A5E3F2",
  route: "#CBB99A", trottoir: "#FAEECB", bois: "#7A5334", boisF: "#3B2416", herbe: "#B9E08E", sable: "#EBD9A4", sableF: "#E0CB92",
};

// ------------------------------------------------------------------ Repères
/** Place : disque centré en C (z négatif), la rue arrive par le côté +z. */
export const PLACE: V3 = [0, 0, -14];
export const R_PLACE = 19;
export const ESTRADE_H = 1.22;
/** Maison de Léo : façade à l'ouest de la rue (x = -11,5), le devant de la maison regarde vers +x. */
export const LEO = { x: -11.5, z: 18, ry: Math.PI / 2 };
/** Point (x local le long de la façade vers la droite de qui regarde la porte, y, z local vers la rue) → monde. */
export const locLeo = (p: V3): V3 => versMonde([LEO.x, 0, LEO.z], LEO.ry, p);
export const PALIER_H = 0.9;
export const PLAQUE = { y: PALIER_H + 2.9, dx: 1.0 };

type Imm = { x: number; z: number; ry: number; w: number; d: number; h: number; mur: string; toit: string; sens: "pignon" | "faitage"; boutique?: string; fenetres?: number; leo?: boolean };
export const COTE_G: Imm[] = [];
export const COTE_D: Imm[] = [];
{
  const murs = [COUL.menthe, COUL.creme, COUL.mentheC, "#FFD9C2", COUL.menthe, COUL.mentheC, COUL.creme];
  const toits = [COUL.ocre, COUL.corail, COUL.ocre, COUL.ocreF, COUL.ocre, COUL.corail, COUL.ocre];
  const hs = [9.2, 10.4, 8.8, 9.8, 9.0, 10.6, 9.4];
  const zG = [LEO.z, 34, 50, 66, 82];
  const zD = [14, 30, 46, 62, 78];
  zG.forEach((z, i) => COTE_G.push({ x: -11.5, z, ry: Math.PI / 2, w: 13, d: 11, h: hs[i], mur: i === 0 ? COUL.mentheC : murs[i], toit: i === 0 ? COUL.ocre : toits[i], sens: i === 0 ? "pignon" : i % 2 ? "faitage" : "pignon", leo: i === 0, boutique: i === 2 ? "FLEURS" : undefined }));
  zD.forEach((z, i) => COTE_D.push({ x: 11.5, z, ry: -Math.PI / 2, w: 13, d: 11, h: hs[i + 2], mur: murs[i + 2], toit: toits[i + 2], sens: i % 2 ? "pignon" : "faitage", boutique: i === 0 ? "BOULANGERIE" : i === 1 ? "CAFÉ" : i === 3 ? "ÉPICERIE" : undefined }));
}
/** Enseignes dessinées en canevas (texte lisible) : placées dans le repère local d'un immeuble. */
export const ENSEIGNES: Array<{ imm: Imm; nom: string; fond: string; encre: string }> = [];
for (const im of [...COTE_G, ...COTE_D]) if (im.boutique) ENSEIGNES.push({ imm: im, nom: im.boutique, fond: im.boutique === "CAFÉ" ? "#3B2416" : im.boutique === "FLEURS" ? "#F2604E" : "#17353A", encre: im.boutique === "CAFÉ" ? "#FFE48A" : "#FFFFFF" });

// ------------------------------------------------------------------ Ombres au sol (soleil bas au bout de la rue)
const OMB = "#7E6D9A";
function ombreSol(b: Batisseur, x0: number, z0: number, x1: number, z1: number, dx: number, dz: number, y: number, lum = 1) {
  // parallélogramme : arête (x0,z0)-(x1,z1) déplacée de (dx, dz)
  const A: V3 = [x0, y, z0];
  const B: V3 = [x1, y, z1];
  const C: V3 = [x1 + dx, y, z1 + dz];
  const D: V3 = [x0 + dx, y, z0 + dz];
  // sens trigonométrique vu de dessus (normale vers +y)
  const aire = (B[0] - A[0]) * (C[2] - A[2]) - (B[2] - A[2]) * (C[0] - A[0]);
  if (aire > 0) b.quad(A, D, C, B, OMB, lum);
  else b.quad(A, B, C, D, OMB, lum);
}

// ------------------------------------------------------------------ Éléments de façade
function fenetre(b: Batisseur, x: number, y: number, w: number, h: number, volet: string, fleurs = true) {
  b.boite([x, y, 0.02], [w + 0.5, h + 0.5, 0.12], COUL.creme);
  b.boite([x, y, 0.09], [w, h, 0.08], COUL.vitre, undefined, 1.35);
  b.boite([x, y, 0.15], [0.12, h, 0.06], COUL.creme);
  b.boite([x, y, 0.15], [w, 0.12, 0.06], COUL.creme);
  for (const s of [-1, 1]) b.boite([x + s * (w / 2 + 0.55), y, 0.12], [0.55, h + 0.3, 0.1], volet);
  if (fleurs) {
    b.boite([x, y - h / 2 - 0.3, 0.45], [w + 0.6, 0.4, 0.55], COUL.bois);
    for (let i = 0; i < 4; i++) b.boite([x - w / 2 + 0.3 + i * (w / 3.2), y - h / 2 + 0.05, 0.5], [0.34, 0.42, 0.34], i % 2 ? COUL.corail : COUL.orClair);
  }
}
function porte(b: Batisseur, x: number, y0: number, w: number, h: number, couleur: string) {
  b.boite([x, y0 + h / 2, 0.04], [w + 0.5, h + 0.4, 0.14], COUL.creme);
  b.boite([x, y0 + h / 2 - 0.1, 0.12], [w, h - 0.2, 0.1], couleur);
  b.boite([x + w / 2 - 0.4, y0 + h / 2 - 0.2, 0.2], [0.18, 0.18, 0.1], COUL.or, undefined, 1.3);
}

function immeuble(b: Batisseur, o: Imm) {
  const { w, d, h } = o;
  b.dans([o.x, 0, o.z], o.ry, () => {
    b.boite([0, h / 2, -d / 2], [w, h, d], o.mur);
    b.boite([0, 0.3, 0.12], [w + 0.3, 0.6, 0.5], COUL.cremeF);
    b.boite([0, h * 0.5, 0.1], [w + 0.2, 0.28, 0.3], COUL.creme); // cordon d'étage
    b.boite([0, h + 0.1, -d / 2 + 0.2], [w + 0.5, 0.3, d + 0.5], COUL.creme);
    if (!o.leo) {
      for (const x of [-3.8, 3.8]) fenetre(b, x, 2.9, 2.0, 2.3, o.toit === COUL.corail ? "#5FB8C4" : COUL.corailC);
      if (!o.boutique) porte(b, 0, 0.55, 2.6, 3.6, o.toit === COUL.corail ? "#F2604E" : COUL.mentheF);
    }
    if (o.leo) for (const x of [-5.1, 5.1]) fenetre(b, x, 2.9, 1.5, 2.3, COUL.corailC);
    for (const x of [-3.8, 0, 3.8]) fenetre(b, x, h * 0.5 + 2.4, 1.9, 2.1, o.toit === COUL.corail ? "#5FB8C4" : COUL.corailC, false);
    if (o.boutique) {
      // vitrine, porte vitrée et auvent rayé
      b.boite([-2.8, 2.5, 0.06], [6.2, 3.2, 0.1], COUL.vitre, undefined, 1.4);
      b.boite([-2.8, 0.9, 0.12], [6.6, 0.3, 0.2], COUL.creme);
      b.boite([-2.8, 4.2, 0.12], [6.6, 0.3, 0.2], COUL.creme);
      b.boite([3.6, 2.0, 0.08], [2.4, 3.6, 0.14], COUL.creme);
      b.boite([3.6, 2.1, 0.16], [1.7, 3.0, 0.06], COUL.vitre, undefined, 1.4);
      for (let i = 0; i < 12; i++) b.boite([-5.8 + (i + 0.5) * (12 / 12), 4.75, 1.4], [1.0, 0.16, 2.8], i % 2 ? COUL.creme : COUL.corail, [0.32, 0, 0]);
    }
    // toit
    if (o.sens === "pignon") {
      b.pignon([0, h + 0.25, -d / 2], w + 1.2, 4.2, d + 1.2, o.toit);
      b.pignon([0, h + 0.25, 0.62], w + 0.8, 3.7, 0.16, COUL.creme);
      b.boite([0, h + 1.9, 0.78], [0.9, 0.9, 0.12], COUL.vitre, undefined, 1.3);
    } else {
      b.dans([0, h + 0.25, -d / 2], Math.PI / 2, () => b.pignon([0, 0, 0], d + 1.4, 3.6, w + 1.2, o.toit));
    }
    b.boite([w * 0.28, h + 3.4, -d * 0.55], [1.2, 2.8, 1.2], COUL.ocreF);
    b.boite([w * 0.28, h + 4.9, -d * 0.55], [1.5, 0.3, 1.5], COUL.cremeF);
  });
}

/** Maison de Léo : perron de trois marches, porte large, plaque en bois sombre (les lettres dorées sont dynamiques). */
function perronLeo(b: Batisseur) {
  b.dans([LEO.x, 0, LEO.z], LEO.ry, () => {
    // marches (z local vers la rue) : palier 0,9 puis 0,6 puis 0,3
    b.boite([0, PALIER_H / 2, 0.9], [5.4, PALIER_H, 1.8], COUL.cremeF);
    b.boite([0, 0.3, 2.4], [5.4, 0.6, 1.4], COUL.sable);
    b.boite([0, 0.15, 3.3], [5.4, 0.3, 0.6], COUL.cremeF);
    for (const s of [-1, 1]) {
      b.boite([s * 2.75, 0.9, 1.5], [0.3, 1.8, 3.0], COUL.creme);
      b.boite([s * 2.75, 1.9, 0.3], [0.4, 0.4, 0.4], COUL.or, undefined, 1.2);
    }
    // porte large et plaque
    const hp = 4.6;
    b.boite([0, PALIER_H + hp / 2, 0.02], [4.0, hp + 0.3, 0.16], COUL.creme);
    b.boite([0, PALIER_H + hp / 2 - 0.05, 0.12], [3.5, hp - 0.2, 0.12], COUL.mentheF);
    for (const s of [-1, 1]) b.boite([s * 1.4, PALIER_H + 1.6, 0.2], [0.9, 2.2, 0.08], COUL.menthe);
    b.boite([1.35, PALIER_H + 2.1, 0.26], [0.2, 0.2, 0.12], COUL.or, undefined, 1.3);
    // plaque : planche de bois sombre encadrée d'or
    b.boite([0, PLAQUE.y, 0.2], [3.4, 1.5, 0.1], COUL.boisF);
    b.boite([0, PLAQUE.y, 0.17], [3.6, 1.7, 0.08], COUL.orFonce);
    b.boite([0, PLAQUE.y, 0.23], [3.0, 1.1, 0.03], "#2A170C");
    // lanternes de chaque côté de la porte
    for (const s of [-1, 1]) {
      b.boite([s * 2.5, PALIER_H + 3.8, 0.5], [0.5, 0.8, 0.5], COUL.orFonce);
      b.boite([s * 2.5, PALIER_H + 3.8, 0.5], [0.34, 0.6, 0.34], "#FFE9A8", undefined, 1.7);
    }
    // auvent au-dessus de la porte
    b.boite([0, PALIER_H + hp + 0.9, 1.1], [5.0, 0.2, 2.6], COUL.ocre, [0.18, 0, 0]);
  });
}

function lampadaire(b: Batisseur, x: number, z: number) {
  b.cylindre([x, 0, z], 0.45, 0.5, COUL.cremeF, 8);
  b.cylindre([x, 0.5, z], 0.17, 5.4, COUL.creme, 8);
  b.boite([x, 6.0, z], [0.9, 0.7, 0.9], COUL.orFonce);
  b.boite([x, 5.95, z], [0.62, 0.55, 0.62], "#FFEFB0", undefined, 1.8);
  b.boite([x, 6.5, z], [1.1, 0.2, 1.1], COUL.ocre);
}
export const LAMPES: V3[] = [];
for (const z of [70, 54, 38, 6]) LAMPES.push([-7.6, 0, z]);
for (const z of [78, 62, 46, 30, 14]) LAMPES.push([7.6, 0, z]);
export function fanions(b: Batisseur, z: number) {
  const n = 26;
  const cols = [COUL.corail, COUL.or, "#43B6A6", COUL.creme, "#FF8A4C", COUL.menthe];
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const x = -11.3 + 22.6 * u;
    const y = 10.8 - 1.5 * Math.sin(Math.PI * u);
    b.boite([x, y, z], [0.5, 0.8, 0.05], cols[i % cols.length], [0, 0, 0.12 * (i % 2 ? 1 : -1)]);
  }
  b.boite([0, 11.1, z], [22.8, 0.05, 0.05], "#2B2B33");
}
function arbre(b: Batisseur, x: number, z: number, s = 1) {
  b.boite([x, 0.35, z], [1.5, 0.7, 1.5], COUL.sableF);
  b.cylindre([x, 0.6, z], 0.3 * s, 2.4 * s, COUL.bois, 6);
  b.boule([x, 3.6 * s, z], [1.7 * s, 1.5 * s, 1.7 * s], "#6CCB8B", 0);
  b.boule([x + 0.5 * s, 4.7 * s, z - 0.3 * s], [1.2 * s, 1.0 * s, 1.2 * s], "#8FE0A5", 0);
}

// ------------------------------------------------------------------ La place
export const COURONNE: Imm[] = [];
for (let i = 2; i <= 10; i++) {
  const a = (i * Math.PI) / 6;
  const p: V3 = [PLACE[0] + 27 * Math.sin(a), 0, PLACE[2] + 27 * Math.cos(a)];
  const mur = [COUL.menthe, COUL.creme, "#FFD9C2", COUL.mentheC][i % 4];
  const toit = [COUL.ocre, COUL.corail, COUL.ocreF][i % 3];
  COURONNE.push({ x: p[0], z: p[2], ry: a + Math.PI, w: i === 6 ? 22 : 12.5, d: 11, h: i === 6 ? 14 : 9 + (i % 3) * 1.2, mur, toit, sens: i % 2 ? "pignon" : "faitage", boutique: i === 4 ? "LIBRAIRIE" : i === 8 ? "BIJOUX" : undefined });
}
for (const c of COURONNE) if (c.boutique) ENSEIGNES.push({ imm: c, nom: c.boutique, fond: c.boutique === "BIJOUX" ? "#5B2B6E" : "#17353A", encre: c.boutique === "BIJOUX" ? "#FFE48A" : "#FFFFFF" });
export const MAIRIE = COURONNE.find((c) => c.w === 22)!;
ENSEIGNES.push({ imm: MAIRIE, nom: "MAIRIE", fond: "#17353A", encre: "#FFE48A" });
export const FONTAINES: V3[] = [[-10.5, 0, -28.4], [10.5, 0, -28.4]];

function place(b: Batisseur) {
  const [cx, , cz] = PLACE;
  b.disque([cx, 0.0, cz], R_PLACE, COUL.sable, 56);
  // pavés : bandes radiales alternées
  const N = 28;
  for (let i = 0; i < N; i++) {
    if (i % 2) continue;
    const a0 = (i / N) * Math.PI * 2;
    const a1 = ((i + 1) / N) * Math.PI * 2;
    const pt = (r: number, a: number): V3 => [cx + r * Math.sin(a), 0.03, cz + r * Math.cos(a)];
    b.quad(pt(10.5, a0), pt(R_PLACE - 0.6, a0), pt(R_PLACE - 0.6, a1), pt(10.5, a1), COUL.sableF);
  }
  b.anneau([cx, 0, cz], 9.6, 10.6, 0.05, COUL.orFonce, COUL.orFonce, 0, 56);
  b.anneau([cx, 0, cz], R_PLACE - 0.8, R_PLACE + 1.0, 0.22, COUL.trottoir, COUL.cremeF, 0.46, 56);
  // estrade centrale en gradins dorés
  b.cylindre([cx, 0, cz], 7.8, 0.4, COUL.cremeF, 28);
  b.cylindre([cx, 0.4, cz], 7.0, 0.4, COUL.creme, 28);
  b.cylindre([cx, 0.8, cz], 6.3, 0.42, COUL.cremeF, 28);
  b.cylindre([cx, 1.18, cz], 6.5, 0.1, COUL.or, 28);
  b.cylindre([cx, ESTRADE_H - 0.04, cz], 3.4, 0.08, COUL.orClair, 28);
  b.cylindre([cx, ESTRADE_H - 0.02, cz], 2.0, 0.06, COUL.or, 28);
  for (const [dx, dz] of [[-5, -5], [5, -5], [-5, 5], [5, 5]] as Array<[number, number]>) {
    b.cylindre([cx + dx, ESTRADE_H, cz + dz], 0.14, 6.4, COUL.orFonce, 6);
    b.boite([cx + dx + 0.7, ESTRADE_H + 5.7, cz + dz], [1.4, 0.9, 0.06], COUL.corail);
    b.boule([cx + dx, ESTRADE_H + 6.5, cz + dz], [0.3, 0.3, 0.3], COUL.or, 0);
  }
  // fontaines
  for (const f of FONTAINES) {
    b.cylindre([f[0], 0, f[2]], 3.6, 1.0, COUL.creme, 18);
    b.cylindre([f[0], 1.0, f[2]], 3.0, 0.08, "#7CD6E4", 18);
    b.cylindre([f[0], 0.0, f[2]], 3.9, 0.3, COUL.cremeF, 18);
    b.cylindre([f[0], 1.0, f[2]], 0.5, 2.6, COUL.or, 8);
    b.cylindre([f[0], 3.4, f[2]], 1.3, 0.3, COUL.orClair, 12);
    b.cylindre([f[0], 3.7, f[2]], 0.3, 0.8, COUL.or, 8);
  }
  // bâtiments en couronne et mairie
  for (const c of COURONNE) {
    immeuble(b, c);
    if (c === MAIRIE) mairie(b, c);
  }
  // lampadaires de la place
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2 + 0.2;
    const x = cx + 18.2 * Math.sin(a);
    const z = cz + 18.2 * Math.cos(a);
    if (z > cz + 12 && Math.abs(x) < 9) continue; // l'entrée de la rue
    if (FONTAINES.some((f) => Math.hypot(f[0] - x, f[2] - z) < 5)) continue;
    lampadaire(b, x, z);
  }
  for (const [x, z] of [[-11.5, 6], [11.5, 6]] as Array<[number, number]>) arbre(b, x, z, 0.9);
}
function mairie(b: Batisseur, c: Imm) {
  b.dans([c.x, 0, c.z], c.ry, () => {
    // perron, colonnes, fronton, tour de l'horloge
    b.boite([0, 0.4, 2.6], [10, 0.8, 5], COUL.cremeF);
    b.boite([0, 0.15, 5.4], [11, 0.3, 1.2], COUL.creme);
    for (const x of [-4, -1.4, 1.4, 4]) b.boite([x, 4.0, 2.4], [0.9, 7.2, 0.9], COUL.creme);
    b.boite([0, 7.9, 2.4], [10.4, 0.8, 1.4], COUL.creme);
    b.pignon([0, 8.3, 2.4], 10.8, 3.0, 1.4, COUL.creme);
    b.boite([0, 5.6, 0.1], [4.4, 5.2, 0.12], COUL.boisF);
    b.boite([0, 5.5, 0.18], [3.8, 4.6, 0.08], "#FFEBB0", undefined, 1.5);
    b.boite([0, 12.8, -4.5], [8.6, 14.5, 8.6], COUL.creme);
    b.boite([0, 20.2, -4.5], [9.4, 0.8, 9.4], COUL.orFonce);
    b.cone([0, 20.6, -4.5], 7.0, 8.0, COUL.ocre, 4, Math.PI / 4);
    b.boule([0, 29.0, -4.5], [0.7, 0.7, 0.7], COUL.or, 0);
    b.boite([0, 16.6, -0.1], [5.8, 5.8, 0.4], COUL.orFonce);
    b.boite([0, 16.6, 0.12], [5.2, 5.2, 0.2], "#FFF6DC", undefined, 1.4);
    b.boite([0, 16.9, 0.28], [0.3, 2.2, 0.14], "#3B2416");
    b.boite([0.9, 16.6, 0.28], [1.9, 0.3, 0.14], "#3B2416");
    for (const s of [-1, 1]) b.boite([s * 2.4, 13.4, -0.05], [1.1, 2.2, 0.16], COUL.vitre, undefined, 1.35);
  });
}

// ------------------------------------------------------------------ Rue
function rue(b: Batisseur) {
  // sol : grande esplanade herbeuse, chaussée en contrebas, trottoirs crème
  b.boite([0, -0.55, -20], [600, 1, 520], COUL.herbe);
  b.boite([0, -0.12, 48], [14.4, 0.2, 100], COUL.route);
  for (let z = 92; z > 4; z -= 7) b.boite([0, -0.005, z], [0.35, 0.02, 3.2], "#F6E7B8");
  for (const s of [-1, 1]) {
    b.boite([s * 9.3, 0.0, 48], [4.6, 0.16, 100], COUL.trottoir);
    b.boite([s * 7.0, 0.04, 48], [0.45, 0.2, 100], COUL.creme);
    for (let z = 94; z > 4; z -= 2.6) b.boite([s * 9.3, 0.081, z], [4.5, 0.01, 0.07], "#E8D6A4");
  }
  // ombres obliques des maisons de droite sur la chaussée (soleil bas au fond de la rue)
  for (const im of COTE_D) {
    const L = im.h * 2.4;
    ombreSol(b, 7.0, im.z - im.w / 2 + 1, 7.0, im.z + im.w / 2 - 1, -L * 0.36, L * 0.93 * 0.4, 0.1);
  }
  // ombre des lampadaires
  for (const p of LAMPES) ombreSol(b, p[0] - 0.1, p[2], p[0] + 0.1, p[2], p[0] < 0 ? 1.2 : -3.6, 6.4, 0.1);
  for (const im of COTE_G) immeuble(b, im);
  for (const im of COTE_D) immeuble(b, im);
  perronLeo(b);
  for (const p of LAMPES) lampadaire(b, p[0], p[2]);
  for (const z of [64, 48, 32, 14]) fanions(b, z);
  for (const z of [52, 30, 8]) {
    arbre(b, -8.7, z + 6, 0.85);
    arbre(b, 8.7, z - 4, 0.85);
  }
  // bancs, poubelles, caisses de fleurs
  for (const [x, z] of [[-9.2, 40], [9.2, 36], [9.2, 62], [-9.2, 70]] as Array<[number, number]>) {
    b.boite([x, 0.9, z], [1.0, 0.18, 2.6], COUL.bois);
    b.boite([x + (x < 0 ? -0.4 : 0.4), 1.5, z], [0.16, 1.0, 2.6], COUL.bois);
    for (const dz of [-1.1, 1.1]) b.boite([x, 0.45, z + dz], [0.8, 0.9, 0.16], COUL.orFonce);
  }
  // collines lointaines, silhouette de la ville
  for (const [x, z, r, h, c] of [[-90, -150, 80, 34, "#8BD3A4"], [80, -170, 90, 40, "#79C99A"], [220, -40, 80, 30, "#8BD3A4"], [-230, -30, 90, 34, "#79C99A"], [-120, 190, 90, 34, "#8BD3A4"], [120, 200, 90, 36, "#79C99A"], [0, 220, 110, 44, "#8BD3A4"]] as Array<[number, number, number, number, string]>) b.cone([x, -0.2, z], r, h, c, 7, x);
}

// ------------------------------------------------------------------ Chambre de Léo (intérieur)
export const CH = { demiX: 11, demiZ: 9, h: 9 };
export const COFFRE: V3 = [0, 0, -2.6];
/** Positions des liasses de billets (ordre d'apparition) : un monticule autour du coffre. */
export type Liasse = { p: V3; ry: number; k: number };
export const LIASSES: Liasse[] = [];
{
  const alea = (i: number) => {
    const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  // couches concentriques : plus on avance, plus la pile monte et s'étale
  let k = 0;
  for (let c = 0; c < 9; c++) {
    const rayon = 1.2 + c * 0.95;
    const n = Math.round(4 + c * 3.2);
    for (let j = 0; j < n; j++) {
      const a = (j / n) * Math.PI * 2 + c * 0.7 + alea(k) * 0.3;
      const x = COFFRE[0] + Math.sin(a) * rayon * 1.25 + (alea(k + 3) - 0.5) * 0.5;
      const z = COFFRE[2] + 1.2 + Math.cos(a) * rayon * 0.95 + (alea(k + 7) - 0.5) * 0.5;
      const etage = Math.max(0, Math.floor((9 - c) / 2.2 - alea(k + 11) * 0.8));
      for (let e = 0; e <= etage; e++) LIASSES.push({ p: [x, 0.26 + e * 0.5, z], ry: alea(k + e) * 3.14, k: k++ });
    }
  }
}

function chambre(b: Batisseur) {
  const { demiX: X, demiZ: Z, h: H } = CH;
  // plancher en lattes
  for (let i = 0; i < 14; i++) b.boite([-X + 0.8 + i * (2 * X / 14) + X / 14 - 0.8, -0.1, 0], [2 * X / 14 - 0.04, 0.2, 2 * Z + 2], i % 2 ? "#C58E57" : "#B67F49");
  // murs (épais, pour que la caméra reste entre les murs), plafond
  b.boite([0, H / 2, -Z - 0.5], [2 * X + 2, H, 1], COUL.creme);
  b.boite([-X - 0.5, H / 2, 0], [1, H, 2 * Z + 2], COUL.mentheC);
  b.boite([X + 0.5, H / 2, 0], [1, H, 2 * Z + 2], COUL.mentheC);
  b.boite([0, H / 2, Z + 0.5], [2 * X + 2, H, 1], COUL.creme);
  b.boite([0, H + 0.3, 0], [2 * X + 2, 0.6, 2 * Z + 2], "#F4E8C6");
  b.boite([0, 1.1, -Z + 0.05], [2 * X, 2.2, 0.1], COUL.mentheF); // lambris
  b.boite([0, 2.25, -Z + 0.08], [2 * X, 0.16, 0.16], COUL.creme);
  // grande fenêtre dorée au fond
  b.boite([0, 5.2, -Z + 0.06], [9.4, 5.6, 0.14], COUL.creme);
  b.boite([0, 5.2, -Z + 0.14], [8.6, 4.8, 0.1], "#FFE9A6", undefined, 2.1);
  b.boite([0, 5.2, -Z + 0.22], [0.2, 4.8, 0.1], COUL.creme);
  b.boite([0, 5.2, -Z + 0.22], [8.6, 0.2, 0.1], COUL.creme);
  b.boite([0, 2.5, -Z + 0.5], [9.8, 0.3, 0.8], COUL.creme);
  for (const s of [-1, 1]) b.boite([s * 5.1, 5.4, -Z + 0.5], [1.5, 6.2, 0.3], COUL.corail);
  // coffre : caisse en bois sombre cerclée d'or, couvercle ouvert
  b.boite([COFFRE[0], 0.9, COFFRE[2]], [4.4, 1.8, 2.8], COUL.bois);
  for (const x of [-1.9, 1.9]) b.boite([COFFRE[0] + x, 0.9, COFFRE[2]], [0.4, 1.9, 2.9], COUL.orFonce, undefined, 1.1);
  b.boite([COFFRE[0], 1.82, COFFRE[2] + 1.2], [4.4, 0.16, 0.4], COUL.orFonce);
  b.boite([COFFRE[0], 3.0, COFFRE[2] - 1.7], [4.4, 2.4, 0.4], COUL.bois, [0.0, 0, 0]);
  b.boite([COFFRE[0], 3.0, COFFRE[2] - 1.9], [4.5, 2.5, 0.12], COUL.orFonce, undefined, 1.1);
  // lit dans l'angle, bureau, tapis, étagère
  b.boite([-8.2, 0.55, -5.4], [5.2, 1.1, 7.6], COUL.corail);
  b.boite([-8.2, 1.25, -5.0], [4.8, 0.6, 6.8], COUL.creme);
  b.boite([-8.2, 1.65, -3.6], [4.8, 0.3, 4.2], COUL.menthe);
  b.boite([-8.2, 1.7, -8.4], [3.4, 0.4, 1.0], COUL.creme);
  b.boite([-8.2, 2.5, -9.1], [5.4, 2.6, 0.3], COUL.bois);
  b.boite([8.0, 1.9, -7.4], [5.8, 0.22, 2.4], COUL.bois);
  for (const s of [-1, 1]) b.boite([8.0 + s * 2.6, 0.95, -7.4], [0.3, 1.9, 2.2], COUL.bois);
  b.boite([6.6, 2.7, -7.6], [1.8, 1.4, 0.2], "#2B2F3A");
  b.boite([6.6, 2.7, -7.5], [1.6, 1.2, 0.1], "#FFE9A6", undefined, 1.6);
  b.cylindre([9.2, 2.0, -7.3], 0.3, 1.0, COUL.or, 8);
  b.boite([9.2, 3.1, -7.3], [0.9, 0.5, 0.9], "#FFEFB0", undefined, 1.8);
  b.cylindre([0, 0.04, 2.2], 5.6, 0.06, "#2E8F86", 36);
  b.cylindre([0, 0.08, 2.2], 4.6, 0.06, "#F2C777", 36);
  b.cylindre([0, 0.12, 2.2], 3.2, 0.06, "#2E8F86", 36);
  b.boite([10.4, 3.4, -1.0], [0.6, 6.4, 3.2], COUL.bois);
  for (let i = 0; i < 4; i++) b.boite([10.0, 1.1 + i * 1.5, -1.0], [0.5, 0.12, 3.0], COUL.boisF);
  for (let i = 0; i < 12; i++) b.boite([10.0, 1.7 + Math.floor(i / 3) * 1.5, -2.2 + (i % 3) * 1.2], [0.6, 1.0, 0.7], ["#5FB8C4", COUL.corail, COUL.or][i % 3]);
  // plantes
  for (const [x, z] of [[-9.6, 6.6], [9.6, 6.6]] as Array<[number, number]>) {
    b.cylindre([x, 0, z], 0.8, 1.2, COUL.corail, 8);
    b.boule([x, 2.4, z], [1.4, 1.5, 1.4], "#5CC47F", 0);
  }
  // cadre au mur : un grand « $ » doré (cadre de bois)
  b.boite([-5.0, 6.0, -Z + 0.07], [2.6, 2.6, 0.1], COUL.boisF);
  b.boite([-5.0, 6.0, -Z + 0.13], [2.2, 2.2, 0.08], COUL.creme);
}

export type Zones = { ville: THREE.BufferGeometry; chambre: THREE.BufferGeometry };
export function construirePrenomvivant(): Zones {
  const v = new Batisseur(false);
  rue(v);
  place(v);
  const c = new Batisseur(true);
  chambre(c);
  return { ville: v.construire(), chambre: c.construire() };
}

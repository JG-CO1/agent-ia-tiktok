/**
 * « Je reviens » (humour) — la géométrie du monde (sans React). Une petite ville de blocs en plein jour, colorée et cohérente d'une scène à l'autre
 * (mêmes couleurs, mêmes enseignes, la même mairie à colonnes) ; chaque scène vit à son propre décalage en x (400 unités par scène) :
 *   0 place centrale (fontaine, kiosque, panneau municipal, circulation bloquée, mairie au fond) ; 1 boulangerie (devanture, vitrine, guichet, porte vitrée) ;
 *   2 station-service (pompes, auvent, atelier) ; 3 commissariat (bureau, lampe d'interrogatoire, toise, recherchés) ; 4 salle de réunion de la mairie (table, horloge, portrait) ;
 *   5 extérieur de la mairie (façade à colonnes, perron, balcon, gyrophare).
 * Repère local d'une scène : x vers la droite de l'écran (caméra qui regarde -z), z vers la caméra, y vers le haut ; un bâtiment « de face » regarde +z à lacet 0.
 * Les avatars mesurent ~2,8 unités ; un étage fait ~5.
 */
import * as THREE from "three";
import { Batisseur, type V3 } from "../../geo";
import { alea } from "../../maths";

export const PI = Math.PI;
/** Décalage en x de chaque scène. */
export const DX = 400;
export const X0 = (sc: number) => sc * DX;
/** Point local d'une scène -> monde. */
export const G = (sc: number, x: number, y: number, z: number): V3 => [sc * DX + x, y, z];

export type SceneGeo = { ext: THREE.BufferGeometry; lum: THREE.BufferGeometry };
type B = { b: Batisseur; l: Batisseur };
const mk = (interieur = false): B => ({ b: new Batisseur(interieur), l: new Batisseur(false) });
const fin = (m: B): SceneGeo => ({ ext: m.b.construire(), lum: m.l.construire() });
const pick = <T,>(l: T[], i: number) => l[Math.floor(alea(i * 7.31) * l.length) % l.length];

// ------------------------------------------------------------------ Palette
export const HERBE = "#74D14B";
const PAVE = "#F1E4C6";
const PAVE2 = "#E6D6B0";
const ASPH = "#6C7280";
const TROTT = "#DDD2BC";
const MURS = ["#FF9AA2", "#FFD36E", "#7FD1F5", "#9BE3A0", "#C7A6F2", "#FFB77A", "#F6EEDA", "#8FE0D0"];
const TOITS = ["#D9534F", "#3F6FB5", "#8A5A36", "#2FA39A"];
const VOITURES = ["#E8433A", "#2F7BE8", "#FFC21E", "#33B35A", "#9B59D8", "#FF8A2B"];

/** Panneaux plats (textures dessinées dans toile.ts, choisies par `tex` dans Decor). */
export type Panneau = { tex: string; p: V3; ry?: number; w: number; h: number };

// ------------------------------------------------------------------ Briques communes
function fenetre(B: B, x: number, y: number, z: number, w = 2.6, h = 3.2, volets = false) {
  const { b } = B;
  b.boite([x, y, z], [w, h, 0.16], "#FFFFFF");
  b.boite([x, y, z + 0.08], [w - 0.5, h - 0.5, 0.12], "#8ED3FF");
  b.boite([x - w * 0.18, y + h * 0.12, z + 0.15], [0.3, h * 0.36, 0.05], "#E6F7FF");
  b.boite([x, y, z + 0.16], [w - 0.4, 0.14, 0.06], "#FFFFFF");
  b.boite([x, y, z + 0.16], [0.14, h - 0.4, 0.06], "#FFFFFF");
  b.boite([x, y - h / 2 - 0.14, z + 0.2], [w + 0.5, 0.3, 0.5], "#E8E0D0");
  if (volets) {
    b.boite([x - w / 2 - 0.55, y, z + 0.1], [0.9, h, 0.2], "#2FB4A8");
    b.boite([x + w / 2 + 0.55, y, z + 0.1], [0.9, h, 0.2], "#2FB4A8");
  }
}
/** Maison de blocs : murs pastel, soubassement, fenêtres, porte, toit (pignon ou terrasse). `i` = graine de variété. */
function maison(B: B, x: number, z: number, ry: number, w: number, d: number, h: number, mur: string, toit: string, i: number, o: { plat?: boolean; porte?: string; sansPorte?: boolean; auvent?: string } = {}) {
  const { b } = B;
  b.dans([x, 0, z], ry, () => {
    b.boite([0, h / 2, 0], [w, h, d], mur);
    b.boite([0, 0.6, 0.04], [w + 0.3, 1.2, d + 0.1], "#BFB6A2");
    const nf = Math.max(1, Math.round((h - 1) / 5.2));
    const nc = Math.max(2, Math.round(w / 6.4));
    for (let f = 0; f < nf; f++) {
      for (let c = 0; c < nc; c++) {
        const wx = (c - (nc - 1) / 2) * (w / nc);
        const wy = 3.7 + f * 5.2;
        if (wy + 1.8 > h - 0.6) continue;
        if (f === 0 && !o.sansPorte && Math.abs(wx - (nc % 2 ? 0 : w / nc / 2)) < 1.0 && nc % 2) continue;
        fenetre(B, wx, wy, d / 2 + 0.04, 2.6, 3.2, i % 3 === 0);
      }
    }
    if (!o.sansPorte) {
      const px = nc % 2 ? 0 : w / nc / 2;
      b.boite([px, 2.3, d / 2 + 0.07], [3.0, 4.6, 0.16], "#FFFFFF");
      b.boite([px, 2.2, d / 2 + 0.16], [2.5, 4.3, 0.12], o.porte ?? pick(["#C0392B", "#2F6FB5", "#8A5A36", "#F39C12"], i));
      b.boite([px + 0.8, 2.1, d / 2 + 0.26], [0.22, 0.22, 0.12], "#F4C20D");
      b.boite([px, 0.12, d / 2 + 0.8], [3.4, 0.24, 1.6], "#CFC6B2");
    }
    if (o.auvent) {
      b.boite([0, h * 0.0 + 5.2, d / 2 + 1.1], [w * 0.6, 0.3, 2.4], o.auvent, [0.12, 0, 0]);
    }
    if (o.plat || i % 2) {
      b.boite([0, h + 0.4, 0], [w + 0.8, 0.8, d + 0.8], toit);
      b.boite([0, h + 0.9, 0], [w * 0.5, 1.0, d * 0.5], "#E8E0D0");
      b.boite([w * 0.28, h + 2.1, -d * 0.2], [1.2, 2.4, 1.2], "#B5483A");
    } else {
      b.dans([0, h, 0], PI / 2, () => b.pignon([0, 0, 0], d + 1.4, 3.6 + (i % 3) * 0.7, w + 1.4, toit));
      b.boite([w * 0.28, h + 3.0, -d * 0.18], [1.2, 2.6, 1.2], "#B5483A");
    }
  });
}
function arbre(B: B, x: number, z: number, s = 1, i = 0) {
  const { b } = B;
  b.boite([x, 2 * s, z], [1.1 * s, 4 * s, 1.1 * s], "#8B5A2B");
  b.boite([x, 5.9 * s, z], [6 * s, 4.2 * s, 6 * s], "#4FBF48", [0, 0.3 + i * 0.1, 0]);
  b.boite([x, 8.3 * s, z], [4.2 * s, 3.4 * s, 4.2 * s], "#69D95A", [0, 0.5 + i * 0.1, 0]);
  b.boite([x + 1.2 * s, 7.2 * s, z + 2.4 * s], [1.4 * s, 1.4 * s, 1.4 * s], "#FF6B8A");
}
function lampadaire(B: B, x: number, z: number, h = 7) {
  const { b, l } = B;
  b.cylindre([x, 0, z], 0.22, h, "#3F4B5B", 6);
  b.boite([x, 0.4, z], [0.9, 0.8, 0.9], "#3F4B5B");
  b.boite([x, h + 0.2, z], [1.0, 0.3, 1.0], "#3F4B5B");
  l.boite([x, h + 0.9, z], [0.8, 0.9, 0.8], "#FFF3B0");
}
function banc(B: B, x: number, z: number, ry: number, c = "#8A5A36") {
  const { b } = B;
  b.dans([x, 0, z], ry, () => {
    b.boite([0, 1.1, 0], [4.2, 0.28, 1.3], c);
    b.boite([0, 1.9, -0.55], [4.2, 1.3, 0.24], c);
    for (const sx of [-1.8, 1.8]) b.boite([sx, 0.55, 0], [0.3, 1.1, 1.1], "#3F4B5B");
  });
}
function voiture(B: B, x: number, z: number, ry: number, c: string) {
  const { b, l } = B;
  b.dans([x, 0, z], ry, () => {
    b.boite([0, 1.25, 0], [7.4, 1.6, 3.4], c);
    b.boite([-0.3, 2.6, 0], [3.8, 1.5, 3.0], c);
    b.boite([-0.3, 2.7, 0], [3.95, 1.0, 3.1], "#A6E3FF");
    b.boite([-0.3, 3.5, 0], [3.5, 0.3, 2.9], sombre(c));
    for (const sx of [-2.3, 2.3]) for (const sz of [-1.8, 1.8]) {
      b.boite([sx, 0.85, sz], [1.7, 1.7, 0.5], "#2B2B33");
      b.boite([sx, 0.85, sz + Math.sign(sz) * 0.02], [0.8, 0.8, 0.54], "#D0D4DC");
    }
    b.boite([3.75, 0.8, 0], [0.3, 0.5, 3.3], "#3B3B44");
    b.boite([-3.75, 0.8, 0], [0.3, 0.5, 3.3], "#3B3B44");
    for (const sz of [-1.1, 1.1]) {
      l.boite([3.72, 1.5, sz], [0.16, 0.55, 0.8], "#FFF6B0");
      l.boite([-3.72, 1.5, sz], [0.16, 0.55, 0.8], "#FF4B4B");
    }
  });
}
function sombre(hex: string) {
  const c = new THREE.Color(hex);
  c.multiplyScalar(0.8);
  return `#${c.getHexString()}`;
}
/** Mairie à colonnes (même bâtiment en scène 0 et en scène 5) ; ancre (x, zM) = centre de la façade arrière, façade avant à zM + 9. */
function mairie(B: B, x: number, zM: number) {
  const { b, l } = B;
  const zF = zM + 9;
  b.dans([x, 0, 0], 0, () => {
    b.boite([0, 10, zM], [44, 20, 18], "#F4E6C4");
    b.boite([0, 1.2, zM + 0.1], [45, 2.4, 19], "#CDBE98");
    // ailes : fenêtres de deux rangées
    for (const sx of [-1, 1]) {
      for (let k = 0; k < 3; k++) {
        const wx = sx * (10.5 + k * 5.2);
        fenetre(B, wx, 6.2, zF + 0.06, 2.8, 4.4, true);
        fenetre(B, wx, 13.6, zF + 0.06, 2.8, 4.4, true);
      }
    }
    // podium et perron
    b.boite([0, 1.2, zF + 2.6], [40, 2.4, 10], "#E8DAB8");
    for (let k = 1; k <= 4; k++) b.boite([0, (2.4 - 0.48 * k) / 2, zF + 7.6 + k * 1.9 - 0.95], [26, 2.4 - 0.48 * k, 1.9], k % 2 ? "#E8DAB8" : "#DFCFA8");
    // portique : six colonnes, entablement, fronton
    for (let k = 0; k < 6; k++) {
      const cx = -15 + k * 6;
      b.boite([cx, 2.7, zF + 6.2], [2.5, 0.6, 2.5], "#FFF9EA");
      b.boite([cx, 9.2, zF + 6.2], [1.9, 13, 1.9], "#FFF9EA");
      b.boite([cx, 16.0, zF + 6.2], [2.6, 0.7, 2.6], "#FFF9EA");
    }
    b.boite([0, 17.2, zF + 2.4], [40, 2.0, 10], "#F0E0BC");
    b.boite([0, 18.4, zF + 2.4], [41, 0.5, 10.6], "#D8C48E");
    b.pignon([0, 18.6, zF + 2.4], 40, 6.2, 10, "#E8D6A8");
    b.pignon([0, 18.6, zF + 7.5], 34, 5.0, 0.4, "#2FB4A8");
    // toit plat et lanterne du gyrophare
    b.boite([-14, 20.6, zM], [14, 1.2, 18], "#D9534F");
    b.boite([14, 20.6, zM], [14, 1.2, 18], "#D9534F");
    b.boite([0, 20.4, zM - 4], [14, 0.8, 8], "#C9B98C");
    b.boite([0, 25.4, zF + 2.4], [0.5, 3.0, 0.5], "#3F4B5B");
    b.boite([0, 24.0, zF + 2.4], [1.6, 1.2, 1.6], "#3F4B5B");
    // porte principale, encadrement, balcon à l'étage
    b.boite([0, 5.0, zF + 0.2], [8.6, 10.2, 0.6], "#FFF9EA");
    b.boite([0, 4.4, zF + 0.5], [7.0, 8.8, 0.5], "#7A4B2B");
    b.boite([-1.8, 4.4, zF + 0.8], [3.2, 7.8, 0.2], "#8E5B34");
    b.boite([1.8, 4.4, zF + 0.8], [3.2, 7.8, 0.2], "#8E5B34");
    l.boite([-0.5, 4.2, zF + 1.0], [0.4, 0.4, 0.2], "#F4C20D");
    l.boite([0.5, 4.2, zF + 1.0], [0.4, 0.4, 0.2], "#F4C20D");
    // balcon (porte-fenêtre à l'étage)
    b.boite([0, 13.95, zF + 0.3], [5.4, 4.5, 0.4], "#FFFFFF");
    b.boite([0, 13.9, zF + 0.55], [4.4, 3.9, 0.3], "#8ED3FF");
    b.boite([0, 11.6, zF + 2.2], [13, 0.5, 4.0], "#EADFC4");
    for (let k = 0; k <= 12; k++) b.boite([-6.3 + k * 1.05, 12.6, zF + 4.0], [0.34, 1.6, 0.34], "#FFF9EA");
    b.boite([0, 13.5, zF + 4.0], [13, 0.4, 0.5], "#EADFC4");
    b.boite([-6.3, 12.6, zF + 2.2], [0.4, 1.6, 4.0], "#FFF9EA");
    b.boite([6.3, 12.6, zF + 2.2], [0.4, 1.6, 4.0], "#FFF9EA");
    // mâts et drapeaux (les drapeaux sont dessinés dans Decor)
    for (const sx of [-1, 1]) b.cylindre([sx * 19.5, 2.4, zF + 6.0], 0.2, 15, "#CFCFD6", 6);
  });
}
/** Chaîne de petits massifs fleuris. */
function massif(B: B, x: number, z: number, w: number, d: number, i = 0) {
  const { b } = B;
  b.boite([x, 0.4, z], [w, 0.8, d], "#8A5A36");
  b.boite([x, 0.85, z], [w - 0.4, 0.3, d - 0.4], "#5BC04A");
  const cs = ["#FF6B8A", "#FFD23F", "#FFFFFF", "#B57BFF"];
  for (let k = 0; k < Math.round(w * d * 0.7); k++) b.boite([x + (alea(k * 3 + i) - 0.5) * (w - 0.8), 1.2, z + (alea(k * 5 + i) - 0.5) * (d - 0.8)], [0.45, 0.5, 0.45], cs[k % 4]);
}

// ------------------------------------------------------------------ Scène 0 : la place centrale
export const PLACE = {
  /** toit des voitures arrêtées (klaxons) */
  klaxons: [] as V3[],
  fontaine: [0, 0, -6] as V3,
  policier: [4, 0, 22] as V3,
  habitant: [-6, 0, 6] as V3,
  panneau: { x: 15, y: 5.4, z: 6, w: 9.4, h: 5.3 },
  zMairie: -46,
};
function placeCentrale(): { geo: SceneGeo; pann: Panneau[] } {
  const B = mk();
  const { b, l } = B;
  b.boite([0, -0.5, 0], [800, 1, 800], HERBE);
  b.boite([0, 0.06, -4], [66, 0.12, 40], PAVE);
  for (let i = 0; i < 8; i++) for (let j = 0; j < 5; j++) if ((i + j) % 2) b.boite([-28.875 + i * 8.25, 0.13, -20 + j * 8], [8.25, 0.04, 8], PAVE2);
  // route : deux voies, ligne axiale pointillée, passage piéton, trottoirs
  b.boite([0, 0.05, 23.5], [800, 0.1, 14], ASPH);
  for (let k = -30; k <= 30; k++) b.boite([k * 6, 0.11, 23.5], [3, 0.02, 0.35], "#FFF5C8");
  for (let k = 0; k < 9; k++) b.boite([-3.6 + k * 0.9, 0.11, 23.5], [0.55, 0.02, 12.6], "#FFFFFF");
  b.boite([0, 0.09, 15.4], [800, 0.18, 3.4], TROTT);
  b.boite([0, 0.09, 32.2], [800, 0.18, 4.2], TROTT);
  // fontaine
  const [fx, , fz] = PLACE.fontaine;
  b.boite([fx, 0.55, fz], [10, 1.1, 10], "#B9C6D6");
  b.boite([fx, 1.12, fz], [8.6, 0.1, 8.6], "#6EC8F5");
  l.boite([fx, 1.18, fz], [8.2, 0.05, 8.2], "#8FDDFF");
  b.boite([fx, 2.4, fz], [1.8, 2.6, 1.8], "#D4DCE6");
  b.boite([fx, 4.1, fz], [5.2, 0.7, 5.2], "#B9C6D6");
  l.boite([fx, 4.5, fz], [4.8, 0.1, 4.8], "#8FDDFF");
  b.boite([fx, 5.6, fz], [1.0, 2.4, 1.0], "#D4DCE6");
  b.boite([fx, 7.2, fz], [2.4, 0.5, 2.4], "#F4C20D");
  // kiosque à rayures
  const [kx, kz] = [-22, -10];
  b.boite([kx, 0.4, kz], [9, 0.8, 9], "#CFC6B2");
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.boite([kx + sx * 3.6, 3.4, kz + sz * 3.6], [0.7, 5.4, 0.7], "#FFFFFF");
  for (let k = 0; k < 7; k++) b.boite([kx - 3.9 + k * 1.3, 6.7, kz], [1.3, 0.5, 9.6], k % 2 ? "#FFFFFF" : "#E8433A");
  b.boite([kx, 7.4, kz], [6.6, 0.8, 6.6], "#E8433A");
  b.boite([kx, 8.2, kz], [3.4, 0.8, 3.4], "#FFFFFF");
  b.boite([kx, 9.2, kz], [0.5, 1.4, 0.5], "#F4C20D");
  b.boite([kx, 1.9, kz - 3.2], [6.4, 2.2, 0.4], "#FFD23F");
  // panneau municipal sur deux poteaux
  const p = PLACE.panneau;
  for (const dx of [-4.2, 4.2]) b.boite([p.x + dx, 3.4, p.z - 0.2], [0.55, 6.8, 0.55], "#6B4A2B");
  b.boite([p.x, p.y, p.z - 0.1], [p.w + 0.5, p.h + 0.5, 0.4], "#6B4A2B");
  // bancs, arbres, lampadaires, massifs
  banc(B, -10, 4, PI);
  banc(B, 10, -14, 0);
  banc(B, -16, -16, 0);
  banc(B, 22, -4, -PI / 2);
  [[-30, 8], [30, 6], [-27, -22], [28, -22], [-34, -34], [34, -34], [-20, 12], [24, 12]].forEach(([x, z], i) => arbre(B, x, z, 1 + (i % 3) * 0.12, i));
  for (const x of [-26, -12, 12, 26]) lampadaire(B, x, 14.2, 7);
  for (const [x, z] of [[-17, -28], [17, -28], [-9, -1], [9, -1]]) massif(B, x, z, 5, 3, x + z);
  // voitures arrêtées : voie du dessus (vers +x) et voie du dessous (vers -x)
  const cars: Array<[number, number, number]> = [[-6, 20.2, 0], [-16, 20.2, 1], [-27, 20.2, 2], [-38, 20.2, 3], [9.5, 26.8, 4], [20, 26.8, 5], [31, 26.8, 0]];
  cars.forEach(([x, z, ci], i) => {
    voiture(B, x, z, z < 23.5 ? 0 : PI, VOITURES[ci % VOITURES.length]);
    PLACE.klaxons.push([x, 5.4, z]);
    void i;
  });
  // façades autour de la place : la mairie au fond, rangées latérales et boutiques en face de la route
  mairie(B, 0, PLACE.zMairie);
  const fond: Array<[number, number, number]> = [[-34, 15, 13], [34, 16, 14], [-50, 18, 15], [50, 17, 16], [-67, 16, 14], [67, 17, 14]];
  fond.forEach(([x, h, w], i) => maison(B, x, PLACE.zMairie + 2, 0, w, 16, h, MURS[i % MURS.length], pick(TOITS, i), i + 3, { plat: i % 2 === 0 }));
  const gauche: Array<[number, number]> = [[-9, 14], [-27, 13], [8, 16]];
  gauche.forEach(([z, h], i) => {
    maison(B, -46, z, PI / 2, 14, 14, h, MURS[(i + 2) % MURS.length], pick(TOITS, i + 5), i + 11);
    maison(B, 46, z, -PI / 2, 14, 14, h + 1, MURS[(i + 5) % MURS.length], pick(TOITS, i + 7), i + 17);
  });
  // en face de la route : boulangerie, fleurs, journaux (mêmes couleurs qu'en scène 1)
  maison(B, -24, 44, PI, 22, 14, 14, "#F6EEDA", "#D9534F", 21, { sansPorte: true });
  maison(B, 0, 44, PI, 20, 14, 15, "#FF9AA2", "#3F6FB5", 22, { sansPorte: true });
  maison(B, 24, 44, PI, 22, 14, 14, "#8FE0D0", "#8A5A36", 23, { sansPorte: true });
  maison(B, -52, 44, PI, 18, 14, 16, "#FFD36E", "#2FA39A", 24, { sansPorte: true });
  maison(B, 52, 44, PI, 18, 14, 16, "#C7A6F2", "#D9534F", 25, { sansPorte: true });
  const pann: Panneau[] = [
    { tex: "reglement", p: [p.x, p.y, p.z + 0.15], w: p.w, h: p.h },
    { tex: "ens-mairie", p: [0, 20.5, PLACE.zMairie + 9 + 7.8], w: 14, h: 2.6 },
    { tex: "ens-boulangerie", p: [-24, 8.2, 44 - 7.1], ry: PI, w: 17, h: 3.4 },
    { tex: "ens-fleurs", p: [0, 8.2, 44 - 7.1], ry: PI, w: 15, h: 3.4 },
    { tex: "ens-journaux", p: [24, 8.2, 44 - 7.1], ry: PI, w: 17, h: 3.4 },
  ];
  return { geo: fin(B), pann };
}

// ------------------------------------------------------------------ Scène 1 : la boulangerie
export const BOUL = {
  /** guichet (fenêtre de service), porte vitrée */
  guichet: { x: -3.5, y: 2.3, w: 6 },
  porte: { x: 5, w: 4, h: 6.4 },
  habitant: [-8, 0, 3.6] as V3,
  boulanger: [-3.5, 0, -2.6] as V3,
};
function boulangerie(): { geo: SceneGeo; pann: Panneau[] } {
  const B = mk();
  const { b, l } = B;
  const I = mk(true);
  b.boite([0, -0.5, 0], [800, 1, 800], HERBE);
  b.boite([0, 0.09, 3.5], [800, 0.18, 7], TROTT);
  for (let k = -20; k <= 20; k++) b.boite([k * 2, 0.19, 3.5], [0.06, 0.01, 7], "#C9BEA6");
  b.boite([0, 0.1, 7.2], [800, 0.2, 0.5], "#B8AF9C");
  b.boite([0, 0.04, 16], [800, 0.08, 17.4], ASPH);
  for (let k = -30; k <= 30; k++) b.boite([k * 6, 0.09, 16], [3, 0.02, 0.35], "#FFF5C8");
  b.boite([0, 0.09, 26.3], [800, 0.18, 4], TROTT);
  // la boulangerie : rez-de-chaussée à ouvertures
  const pieces: Array<[number, number, number, number]> = [
    [-17, -14.5, 0, 8], [-8.5, -6.5, 0, 8], [-0.5, 3, 0, 8], [7, 17, 0, 8], // pleins
    [-14.5, -8.5, 0, 1.6], [-14.5, -8.5, 6.8, 8], // sous / sur la vitrine
    [-6.5, -0.5, 0, 2.3], [-6.5, -0.5, 6.4, 8], // sous / sur le guichet
    [3, 7, 6.4, 8], // sur la porte
  ];
  for (const [x0, x1, y0, y1] of pieces) b.boite([(x0 + x1) / 2, (y0 + y1) / 2, -0.35], [x1 - x0, y1 - y0, 0.7], "#F7E3B5");
  b.boite([0, 0.7, 0.06], [35, 1.4, 0.2], "#B5483A");
  // étage et toit
  b.boite([0, 14.0, -8], [34, 6, 16], "#F7E3B5");
  for (const wx of [-11, -3.5, 4, 11.5]) fenetre(B, wx, 14.0, 0.06, 3.0, 3.8, true);
  for (const wx of [-11, -3.5, 4, 11.5]) {
    b.boite([wx, 11.5, 0.7], [3.4, 0.9, 0.9], "#8A5A36");
    for (let k = 0; k < 5; k++) b.boite([wx - 1.2 + k * 0.6, 12.1, 0.7], [0.4, 0.5, 0.5], ["#FF6B8A", "#FFD23F", "#FFFFFF"][k % 3]);
  }
  b.dans([0, 17, -8], PI / 2, () => b.pignon([0, 0, 0], 18, 5.2, 36, "#D9534F"));
  b.boite([10, 22.4, -9], [1.6, 3.4, 1.6], "#B5483A");
  // bandeau d'enseigne
  b.boite([0, 9.2, 0.12], [35, 2.8, 0.34], "#B5483A");
  // piliers de la porte et du guichet, encadrements
  for (const x of [3.0, 7.0]) b.boite([x, 3.3, 0.2], [0.5, 6.6, 0.6], "#8A5A36");
  b.boite([5, 6.6, 0.2], [4.5, 0.5, 0.6], "#8A5A36");
  for (const x of [-6.5, -0.5]) b.boite([x, 4.4, 0.2], [0.5, 4.2, 0.6], "#8A5A36");
  b.boite([-3.5, 6.5, 0.2], [6.5, 0.5, 0.6], "#8A5A36");
  b.boite([-3.5, 2.3, 0.55], [6.6, 0.4, 1.4], "#E8C58A"); // appui du guichet
  for (const x of [-14.5, -8.5]) b.boite([x, 4.2, 0.2], [0.5, 5.4, 0.6], "#8A5A36");
  b.boite([-11.5, 6.9, 0.2], [6.5, 0.5, 0.6], "#8A5A36");
  // auvent rayé
  for (let k = 0; k < 15; k++) b.boite([-16 + k * 2.4, 8.2, 2.2], [2.4, 0.25, 4.6], k % 2 ? "#FFFFFF" : "#E8433A", [0.3, 0, 0]);
  for (let k = 0; k < 15; k++) b.boite([-16 + k * 2.4, 6.9, 4.1], [2.4, 0.9, 0.2], k % 2 ? "#FFFFFF" : "#E8433A");
  // vitrine : étagères de baguettes et de pains (visibles à travers la vitre)
  for (const y of [2.4, 4.4]) b.boite([-11.5, y, -1.0], [5.6, 0.25, 1.8], "#C98A4B");
  for (let k = 0; k < 6; k++) b.boite([-13.6 + k * 0.85, 3.4, -1.2], [0.5, 1.9, 0.5], "#E8A75C", [0.0, 0.0, 0.18]);
  for (let k = 0; k < 5; k++) b.boule([-13.4 + k * 1.2, 5.0, -0.9], [0.55, 0.45, 0.55], "#D9953F", 0);
  for (let k = 0; k < 5; k++) b.boite([-13.2 + k * 1.3, 1.9, -1.0], [0.6, 0.6, 1.0], "#F2C27A");
  // intérieur (ombrage d'intérieur) : sol, fond, comptoir, étagères
  I.b.boite([0, 0.05, -8], [34, 0.1, 16], "#D7A572");
  I.b.boite([0, 4, -15.7], [34, 8, 0.6], "#F2E2BD");
  I.b.boite([-17.2, 4, -8], [0.6, 8, 16], "#F2E2BD");
  I.b.boite([17.2, 4, -8], [0.6, 8, 16], "#F2E2BD");
  I.b.boite([0, 8.2, -8], [34, 0.5, 16], "#FFF3D6");
  I.b.boite([-8.5, 1.3, -1.9], [14, 2.6, 1.8], "#C98A4B");
  I.b.boite([-8.5, 2.7, -1.9], [14.4, 0.25, 2.2], "#F3D9A8");
  I.b.boite([-9.5, 3.5, -2.0], [7, 1.0, 1.6], "#BFE6FF");
  for (let k = 0; k < 7; k++) I.b.boite([-12.0 + k * 0.9, 3.3, -2.0], [0.5, 0.45, 0.5], k % 2 ? "#E9B36B" : "#C97C4A");
  for (const y of [3.0, 5.2, 7.2]) I.b.boite([2, y, -15.0], [26, 0.3, 1.8], "#C98A4B");
  for (let k = 0; k < 22; k++) {
    const y = [3.0, 5.2, 7.2][k % 3];
    I.b.boite([-8.5 + (k % 11) * 2.2, y + 0.6, -15.0], [0.55, 0.9, 1.2], k % 2 ? "#E8A75C" : "#D9953F");
  }
  I.b.boite([11.8, 2.6, -13], [6.2, 5.2, 3.6], "#8A5A4A");
  I.l.boite([11.8, 2.4, -11.15], [3.2, 1.8, 0.1], "#FF8A2B");
  I.b.boite([6, 1.2, -9], [3.4, 2.4, 3.4], "#C98A4B");
  I.b.boite([6, 2.55, -9], [3.5, 0.2, 3.5], "#F3D9A8");
  I.l.boite([-9.0, 7.9, -4], [10, 0.2, 0.7], "#FFF8D8");
  // la rue : lampadaires, boîte aux lettres, poubelle, banc, arbres, bacs à fleurs
  lampadaire(B, -22, 6.5, 7.5);
  lampadaire(B, 22, 6.5, 7.5);
  b.boite([13.5, 1.3, 5.2], [1.6, 2.6, 1.2], "#F4C20D");
  b.boite([13.5, 2.7, 5.2], [1.8, 0.4, 1.4], "#E8A800");
  b.cylindre([-21, 0, 3.6], 0.9, 2.2, "#5C6B7C", 8);
  banc(B, 15, 4, PI);
  massif(B, -19.4, 4.2, 3.0, 1.4, 2);
  arbre(B, -30, 5, 1, 1);
  arbre(B, 30, 5, 1.1, 2);
  // voisins : fleuriste à gauche, journaux à droite, immeubles de l'autre côté
  maison(B, -33, -4, 0, 30, 16, 14, "#FF9AA2", "#3F6FB5", 31, { sansPorte: true, plat: true });
  maison(B, 33, -4, 0, 30, 16, 14, "#8FE0D0", "#8A5A36", 32, { sansPorte: true, plat: true });
  maison(B, -64, -2, 0, 24, 16, 16, "#FFD36E", "#D9534F", 33);
  maison(B, 64, -2, 0, 24, 16, 18, "#C7A6F2", "#2FA39A", 34);
  for (let k = 0; k < 6; k++) maison(B, -62 + k * 25, 40, PI, 20, 14, 14 + (k % 3) * 2, pick(MURS, k + 7), pick(TOITS, k), k + 40, { plat: k % 2 === 0 });
  const pann: Panneau[] = [
    { tex: "ens-boulangerie", p: [0, 9.2, 0.32], w: 28, h: 2.6 },
    { tex: "ens-pain", p: [-11.5, 7.5, 0.5], w: 5.2, h: 1.0 },
    { tex: "ens-fleurs", p: [-33, 9.4, 4.1], w: 17, h: 2.6 },
    { tex: "ens-journaux", p: [33, 9.4, 4.1], w: 17, h: 2.6 },
  ];
  return { geo: merge(fin(B), fin(I)), pann };
}
function merge(a: SceneGeo, c: SceneGeo): SceneGeo {
  const f = (xs: THREE.BufferGeometry[]) => {
    const pos: number[] = [];
    const col: number[] = [];
    for (const g of xs) {
      pos.push(...(g.getAttribute("position").array as Float32Array));
      col.push(...(g.getAttribute("color").array as Float32Array));
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    g.computeBoundingSphere();
    return g;
  };
  return { ext: f([a.ext, c.ext]), lum: f([a.lum, c.lum]) };
}

// ------------------------------------------------------------------ Scène 2 : la station-service
export const STATION = {
  policier: [-9, 0, 7] as V3,
  mecanicien: [1, 0, 7] as V3,
  atelier: [26, 0, -6] as V3,
};
function stationService(): { geo: SceneGeo; pann: Panneau[] } {
  const B = mk();
  const { b, l } = B;
  const I = mk(true);
  b.boite([0, -0.5, 0], [800, 1, 800], "#8CD65A");
  b.boite([0, 0.05, 2], [96, 0.1, 54], "#9AA0AD");
  b.boite([0, 0.1, 6], [44, 0.1, 24], "#CFCFD6");
  for (let k = 0; k < 10; k++) b.boite([-20 + k * 4.4, 0.16, 18.6], [0.25, 0.02, 3.4], "#FFFFFF");
  b.boite([0, 0.05, 44], [800, 0.1, 16], ASPH);
  for (let k = -30; k <= 30; k++) b.boite([k * 6, 0.11, 44], [3, 0.02, 0.35], "#FFF5C8");
  b.boite([0, 0.09, 34.6], [800, 0.18, 3.4], TROTT);
  // auvent
  for (const sx of [-13.5, 13.5]) for (const sz of [-3, 13]) {
    b.boite([sx, 6.4, sz], [1.5, 12.8, 1.5], "#F2F2F6");
    b.boite([sx, 0.7, sz], [2.2, 1.4, 2.2], "#FF8A2B");
  }
  b.boite([0, 13.4, 5], [33, 1.5, 19], "#F2F2F6");
  b.boite([0, 12.4, 5], [31, 0.5, 17], "#FFD23F");
  b.boite([0, 14.4, 14.8], [33.4, 3.4, 0.5], "#FFC21E");
  b.boite([0, 12.9, 14.9], [33.4, 0.7, 0.55], "#1FB5A8");
  for (const x of [-9, 0, 9]) l.boite([x, 12.0, 5], [4, 0.2, 14], "#FFFBE0");
  // îlots et pompes (couleurs inventées, aucun logo)
  for (const [px, c] of [[-7.5, "#FF5A4A"], [7.5, "#2FB4E8"]] as Array<[number, string]>) {
    b.boite([px, 0.4, 5], [3.4, 0.8, 7], "#B8B8C4");
    b.boite([px, 3.2, 5], [2.4, 5.2, 1.9], c);
    b.boite([px, 6.0, 5], [2.7, 0.6, 2.2], "#2B2B33");
    l.boite([px, 4.5, 6.0], [1.7, 0.9, 0.1], "#B8FFB0");
    b.boite([px, 2.5, 6.0], [1.9, 0.25, 0.15], "#FFFFFF");
    b.boite([px + 1.55, 2.6, 5.9], [0.5, 1.8, 0.5], "#2B2B33");
    b.boite([px + 1.9, 1.3, 5.9], [0.25, 0.25, 1.6], "#FFD23F");
    for (const sz of [-1, 1]) l.boite([px, 6.5, 5 + sz * 1.15], [1.6, 0.25, 0.1], c);
  }
  // pylône d'enseigne
  b.boite([-27, 9, 18], [1.2, 18, 1.2], "#3F4B5B");
  b.boite([-27, 19.5, 18], [9, 6.2, 1.0], "#FFC21E");
  // atelier : bâtiment au fond à droite
  const ax = 26;
  b.boite([ax - 9.5, 5, -14], [9, 10, 16], "#E9573F");
  b.boite([ax + 9.5, 5, -14], [9, 10, 16], "#E9573F");
  b.boite([ax, 11, -14], [28, 3.4, 16], "#E9573F");
  b.boite([ax, 12.9, -14], [29, 0.8, 17], "#B8392A");
  b.boite([ax, 9.8, -6.1], [11, 1.8, 0.4], "#9AA3B2");
  for (let k = 0; k < 5; k++) b.boite([ax, 9.4 + k * 0.01, -5.9], [10.6, 0.2, 0.1], "#7E8798");
  b.boite([ax - 5.7, 4.5, -6.0], [0.6, 9, 0.8], "#FFFFFF");
  b.boite([ax + 5.7, 4.5, -6.0], [0.6, 9, 0.8], "#FFFFFF");
  // intérieur de l'atelier
  I.b.boite([ax, 0.05, -14], [28, 0.1, 16], "#B4B8C2");
  I.b.boite([ax, 5, -21.7], [28, 10, 0.6], "#F0E8D8");
  I.b.boite([ax + 5, 8, -21.2], [12, 5, 0.3], "#B8A27C");
  for (let k = 0; k < 14; k++) I.b.boite([ax + 0.6 + (k % 7) * 1.6, 9.2 - Math.floor(k / 7) * 2.0, -21.0], [0.34, 1.7, 0.2], pick(["#D12B2B", "#2D5DB8", "#E0E0E8", "#F4C20D"], k), [0, 0, (k % 3) * 0.1]);
  I.b.boite([ax - 5, 2.6, -17], [6.4, 0.6, 4.4], "#2B2B33");
  I.b.boite([ax - 5, 4.6, -17], [6.0, 2.8, 3.2], "#2F7BE8");
  I.b.boite([ax - 5, 6.4, -17], [3.4, 1.4, 2.8], "#2F7BE8");
  I.b.boite([ax - 5, 1.3, -17], [0.8, 2.6, 0.8], "#E8433A");
  I.b.boite([ax + 9.2, 1.6, -12], [2.4, 3.2, 2.4], "#2B6FB5");
  I.b.boite([ax + 9.2, 4.4, -12], [2.2, 2.4, 2.2], "#2B6FB5");
  I.b.boite([ax + 10.6, 1.0, -7.4], [2.6, 2, 2.6], "#2B2B33");
  I.b.boite([ax + 10.6, 3.0, -7.4], [2.6, 2, 2.6], "#2B2B33");
  I.b.boite([ax - 11.4, 1.4, -10], [2.2, 2.8, 2.2], "#E8433A");
  I.l.boite([ax, 9.4, -14], [18, 0.2, 1.2], "#FFFBE0");
  // abords : cônes, pneus, bidons, haie, arbres, bâtiments au fond
  for (const [x, z] of [[-18, 16], [-14, 17.5], [17, 13]] as Array<[number, number]>) {
    b.cone([x, 0, z], 0.9, 1.9, "#FF7A1A", 8);
    b.boite([x, 0.12, z], [1.9, 0.24, 1.9], "#2B2B33");
    b.boite([x, 0.9, z], [1.1, 0.34, 1.1], "#FFFFFF");
  }
  for (let k = 0; k < 4; k++) b.cylindre([6 + k * 0.1, k * 0.7, -7.6], 1.4, 0.7, "#2B2B33", 12);
  for (let k = 0; k < 3; k++) b.cylindre([-4 + k * 2.4, 0, -10], 1.1, 2.6, k % 2 ? "#2F7BE8" : "#E8433A", 10);
  for (let k = 0; k < 10; k++) b.boite([-40 + k * 3.2, 1.6, -24], [3.2, 3.2, 2.6], "#58C24B");
  arbre(B, -36, -10, 1.15, 3);
  arbre(B, -44, 4, 1.0, 4);
  arbre(B, 46, 20, 1.1, 5);
  for (let k = 0; k < 7; k++) maison(B, -66 + k * 22, -36, 0, 18, 14, 15 + (k % 3) * 2, pick(MURS, k + 3), pick(TOITS, k + 1), k + 60, { plat: k % 2 === 0, sansPorte: true });
  for (let k = 0; k < 6; k++) maison(B, -60 + k * 24, 62, PI, 18, 14, 14 + (k % 2) * 3, pick(MURS, k + 9), pick(TOITS, k + 2), k + 70, { plat: k % 2 === 1, sansPorte: true });
  const pann: Panneau[] = [
    { tex: "ens-station", p: [0, 14.4, 15.1], w: 18, h: 2.9 },
    { tex: "ens-station-haut", p: [-27, 19.5, 18.55], w: 8.4, h: 5.6 },
    { tex: "ens-atelier", p: [ax, 11.0, -5.7], w: 16, h: 2.8 },
  ];
  return { geo: merge(fin(B), fin(I)), pann };
}

// ------------------------------------------------------------------ Scène 3 : le commissariat
export const COMMISSARIAT = {
  chaiseSuspect: [-5.5, 0, -2] as V3,
  chairePolicier: [5.5, 0, -2] as V3,
  table: [0, 0, -2] as V3,
};
function commissariat(): { geo: SceneGeo; pann: Panneau[] } {
  const B = mk(true);
  const { b, l } = B;
  // sol à damier, murs, plafond
  b.boite([0, -0.1, 0], [60, 0.2, 54], "#E9E1CA");
  for (let i = 0; i < 12; i++) for (let j = 0; j < 12; j++) if ((i + j) % 2) b.boite([-22 + i * 4, 0.02, -20 + j * 4], [4, 0.06, 4], "#C9D6E4");
  b.boite([0, 9, -16.3], [52, 18, 0.6], "#F7E9B8");
  b.boite([0, 2.2, -15.9], [52, 4.4, 0.4], "#7FB3D6");
  b.boite([-25.7, 9, 4], [0.6, 18, 44], "#F7E9B8");
  b.boite([25.7, 9, 4], [0.6, 18, 44], "#F7E9B8");
  b.boite([0, 9, 26], [52, 18, 0.6], "#F7E9B8");
  b.boite([0, 18.2, 4], [52, 0.5, 44], "#FFF8E0");
  b.boite([0, 17.6, -15.9], [52, 0.5, 0.5], "#D8C48E");
  // table d'interrogatoire, chaises
  const [tx, , tz] = COMMISSARIAT.table;
  b.boite([tx, 1.35, tz], [7.4, 0.3, 5.2], "#B5784A");
  for (const sx of [-3.2, 3.2]) for (const sz of [-2.2, 2.2]) b.boite([tx + sx, 0.6, tz + sz], [0.4, 1.2, 0.4], "#8A5A36");
  const [cx, , cz] = COMMISSARIAT.chaiseSuspect;
  b.boite([cx, 0.65, cz], [2.4, 0.3, 2.4], "#8A5A36");
  b.boite([cx - 1.1, 1.55, cz], [0.3, 1.8, 2.4], "#8A5A36");
  for (const sx of [-1.0, 1.0]) for (const sz of [-1.0, 1.0]) b.boite([cx + sx, 0.25, cz + sz], [0.3, 0.5, 0.3], "#6B4A2B");
  // tableau de service : bureau de fond, armoires, plante
  b.boite([14, 1.2, -9], [8, 2.4, 3.6], "#9B6A3F");
  b.boite([14, 2.55, -9], [8.2, 0.25, 3.8], "#D9B684");
  b.boite([14.4, 3.3, -9.3], [2.6, 1.6, 0.3], "#2B2B33");
  l.boite([14.4, 3.3, -9.12], [2.3, 1.3, 0.05], "#9FE8FF");
  for (const sx of [-22, -19.2, -16.4]) {
    b.boite([sx, 4.5, -14.8], [2.6, 9, 2.0], "#8E99AA");
    b.boite([sx, 6.5, -13.7], [2.2, 0.16, 0.2], "#D0D6E0");
    b.boite([sx, 3.0, -13.7], [2.2, 0.16, 0.2], "#D0D6E0");
  }
  b.boite([21.5, 1.0, 0], [2.4, 2.0, 2.4], "#B5483A");
  b.boite([21.5, 3.0, 0], [3.4, 2.8, 3.4], "#4FBF48");
  // cellule à gauche : barreaux
  for (let k = 0; k < 11; k++) b.boite([-24.2, 5.2, 8 + k * 1.5], [0.3, 10.4, 0.3], "#3F4B5B");
  b.boite([-24.2, 10.4, 15], [0.5, 0.5, 17], "#3F4B5B");
  b.boite([-24.2, 0.3, 15], [0.5, 0.6, 17], "#3F4B5B");
  b.boite([-22.8, 1.6, 14], [2.4, 0.5, 6.6], "#CFCFD6");
  // lampe d'interrogatoire suspendue
  b.boite([cx, 12.4, cz], [0.18, 11.6, 0.18], "#2B2B33");
  b.cone([cx, 6.1, cz], 1.9, 1.8, "#2F6F4F", 12);
  l.boite([cx, 5.95, cz], [1.0, 0.3, 1.0], "#FFFBE0");
  // fenêtre, drapeau (pied), horloge
  b.cylindre([17.5, 0, -12.5], 0.18, 12.6, "#CFCFD6", 6);
  b.boite([17.5, 0.5, -12.5], [1.4, 1.0, 1.4], "#6B4A2B");
  b.boite([0, 6.8, -15.9], [11.8, 12.6, 0.5], "#16213E");
  b.boite([-14.5, 7.4, -15.9], [9.6, 8.6, 0.5], "#6B4A2B");
  b.boite([14, 8.4, -15.9], [8, 9.6, 0.6], "#FFFFFF");
  b.boite([-5.5, 4.0, -15.9], [0.01, 0.01, 0.01], "#FFFFFF");
  const pann: Panneau[] = [
    { tex: "graduations", p: [0, 6.8, -15.55], w: 11.2, h: 12.0 },
    { tex: "recherches", p: [-14.5, 7.4, -15.6], w: 9.2, h: 8.2 },
    { tex: "fenetre", p: [14, 8.4, -15.55], w: 7.4, h: 9.0 },
    { tex: "ens-commissariat", p: [0, 15.4, -15.55], w: 20, h: 3.2 },
  ];
  return { geo: fin(B), pann };
}

// ------------------------------------------------------------------ Scène 4 : la salle de réunion de la mairie
export const SALLE = {
  table: [5, 0, -5] as V3,
  porte: { x: -17, w: 5.6, h: 8.6 },
  horloge: [0, 11.4, -15.4] as V3,
  centre: [5, 0, -5] as V3,
};
function salleReunion(): { geo: SceneGeo; pann: Panneau[] } {
  const B = mk(true);
  const { b, l } = B;
  b.boite([0, -0.1, 0], [60, 0.2, 54], "#C98D52");
  for (let j = 0; j < 14; j++) b.boite([0, 0.02, -22 + j * 3.4], [60, 0.04, 1.6], "#BE8248");
  b.boite([0, 9.5, -16.3], [56, 19, 0.6], "#EAD9B5");
  b.boite([0, 2.6, -15.9], [56, 5.2, 0.4], "#8A5A3A");
  b.boite([0, 5.4, -15.8], [56, 0.5, 0.6], "#D9B684");
  b.boite([-27.7, 9.5, 4], [0.6, 19, 44], "#EAD9B5");
  b.boite([27.7, 9.5, 4], [0.6, 19, 44], "#EAD9B5");
  b.boite([0, 9.5, 26], [56, 19, 0.6], "#EAD9B5");
  b.boite([0, 19.2, 4], [56, 0.5, 44], "#FFF3D6");
  b.boite([0, 18.4, -15.8], [56, 1.0, 0.7], "#D9B684");
  // porte (cadre ; le battant est dynamique)
  const p = SALLE.porte;
  b.boite([p.x, 4.6, -15.8], [p.w + 1.2, p.h + 0.6, 0.5], "#FFF9EA");
  b.boite([p.x, 4.4, -15.55], [p.w - 0.4, p.h - 0.4, 0.3], "#3A2A1C");
  // grande table et chaises
  const [tx, , tz] = SALLE.table;
  b.boite([tx, 1.35, tz], [18, 0.3, 6.4], "#8B5A33");
  b.boite([tx, 1.1, tz], [17.4, 0.2, 5.8], "#6B4220");
  for (const sx of [-8.2, 0, 8.2]) for (const sz of [-2.6, 2.6]) b.boite([tx + sx, 0.6, tz + sz], [0.8, 1.2, 0.8], "#6B4220");
  for (let k = 0; k < 4; k++) {
    const x = -0.8 + k * 4.2;
    for (const [z, ry] of [[tz - 4.4, 0], [tz + 4.4, PI]] as Array<[number, number]>) {
      b.dans([x, 0, z], ry, () => {
        b.boite([0, 0.7, 0], [2.4, 0.35, 2.4], "#3F6FB5");
        b.boite([0, 1.7, -1.1], [2.4, 2.0, 0.4], "#3F6FB5");
        b.boite([0, 0.3, 0], [1.8, 0.6, 1.8], "#6B4220");
      });
    }
  }
  // fauteuil du maire en bout de table (à droite)
  b.boite([16.6, 0.8, tz], [2.6, 0.4, 2.6], "#8E44AD");
  b.boite([17.8, 2.0, tz], [0.5, 2.8, 2.6], "#8E44AD");
  b.boite([16.6, 0.3, tz], [2.0, 0.6, 2.0], "#6B4220");
  // objets sur la table : dossiers, carafes, gobelets, nom
  for (let k = 0; k < 8; k++) {
    const x = -2.4 + k * 2.2;
    b.boite([x, 1.56, tz - 1.9 + (k % 2) * 0.3], [1.5, 0.1, 1.1], "#FFFFFF");
    b.boite([x + 0.1, 1.95, tz + 1.9 - (k % 3) * 0.3], [0.6, 0.7, 0.6], pick(["#E8433A", "#2F7BE8", "#FFC21E", "#33B35A"], k));
  }
  b.boite([5, 2.1, tz], [0.8, 1.2, 0.8], "#BFE6FF");
  // drapeau, portrait, fenêtres, bibliothèque
  b.cylindre([19, 0, -13], 0.2, 14, "#CFCFD6", 6);
  b.boite([19, 0.5, -13], [1.6, 1.0, 1.6], "#6B4A2B");
  for (const z of [-4, 6, 16]) {
    b.boite([27.2, 10, z], [0.4, 12, 6], "#FFFFFF");
    b.boite([27.0, 10, z], [0.3, 11, 5.2], "#BEE6FF");
    l.boite([26.9, 10, z], [0.1, 11, 5.0], "#E6F6FF");
    b.boite([27.0, 10, z], [0.35, 0.3, 5.4], "#FFFFFF");
    b.boite([26.9, 15.8, z - 3.4], [0.8, 4.6, 1.2], "#8E44AD");
    b.boite([26.9, 15.8, z + 3.4], [0.8, 4.6, 1.2], "#8E44AD");
  }
  for (let k = 0; k < 7; k++) {
    b.boite([-27.1, 4.6 + k * 0, -2 + k * 0], [0.01, 0.01, 0.01], "#FFFFFF");
  }
  b.boite([-27.0, 6.2, 8], [1.2, 12.4, 14], "#6B4220");
  for (let r = 0; r < 4; r++) {
    b.boite([-26.3, 2.0 + r * 3.0, 8], [0.2, 0.2, 13.4], "#D9B684");
    for (let k = 0; k < 16; k++) b.boite([-26.3, 2.9 + r * 3.0, 1.9 + k * 0.82], [0.4, 1.4, 0.55], pick(["#E8433A", "#2F7BE8", "#FFC21E", "#33B35A", "#8E44AD", "#FF8A2B"], k + r * 7));
  }
  // lustres
  for (const x of [-12, 12]) {
    b.boite([x, 17.4, -5], [0.15, 3.6, 0.15], "#2B2B33");
    b.boite([x, 15.2, -5], [5, 0.5, 5], "#F4C20D");
    l.boite([x, 14.8, -5], [3.8, 0.4, 3.8], "#FFF6C8");
  }
  const pann: Panneau[] = [
    { tex: "cadran", p: [SALLE.horloge[0], SALLE.horloge[1], SALLE.horloge[2] + 0.1], w: 6.6, h: 6.6 },
    { tex: "portrait", p: [10, 10.6, -15.5], w: 5.6, h: 7.0 },
    { tex: "drapeau-mur", p: [-5, 12, -15.55], w: 5.6, h: 3.7 },
  ];
  return { geo: fin(B), pann };
}

// ------------------------------------------------------------------ Scène 5 : l'extérieur de la mairie
export const MAIRIE = {
  zMairie: -22,
  /** façade avant, balcon (sol), haut du perron */
  zF: -13,
  balcon: [0, 11.85, -13 + 2.4] as V3,
  toit: [0, 26.2, -13 + 2.4] as V3,
  perron: [0, 2.4, -13 + 8] as V3,
  porte: [0, 0, -13 + 0.9] as V3,
};
function mairieExterieur(): { geo: SceneGeo; pann: Panneau[] } {
  const B = mk();
  const { b } = B;
  const zM = MAIRIE.zMairie;
  b.boite([0, -0.5, 0], [800, 1, 800], HERBE);
  b.boite([0, 0.06, 20], [90, 0.12, 80], PAVE);
  for (let i = 0; i < 11; i++) for (let j = 0; j < 10; j++) if ((i + j) % 2) b.boite([-41.25 + i * 8.25, 0.13, -18 + j * 8], [8.25, 0.04, 8], PAVE2);
  b.boite([0, 0.05, 66], [800, 0.1, 14], ASPH);
  for (let k = -30; k <= 30; k++) b.boite([k * 6, 0.11, 66], [3, 0.02, 0.35], "#FFF5C8");
  b.boite([0, 0.09, 57.4], [800, 0.18, 3.4], TROTT);
  mairie(B, 0, zM);
  for (const [x, z] of [[-17, 30], [17, 30], [-17, 12], [17, 12]] as Array<[number, number]>) massif(B, x, z, 7, 4, x + z);
  for (const x of [-32, -20, 20, 32]) lampadaire(B, x, 8, 7.5);
  [[-40, 18], [40, 18], [-40, 40], [40, 40], [-52, 4], [52, 4]].forEach(([x, z], i) => arbre(B, x, z, 1.1 + (i % 3) * 0.1, i));
  banc(B, -26, 24, 0);
  banc(B, 26, 24, 0);
  const lat: Array<[number, number]> = [[-8, 14], [14, 15]];
  lat.forEach(([z, h], i) => {
    maison(B, -58, z, PI / 2, 14, 14, h, MURS[(i + 1) % MURS.length], pick(TOITS, i + 1), i + 80);
    maison(B, 58, z, -PI / 2, 14, 14, h + 1, MURS[(i + 4) % MURS.length], pick(TOITS, i + 3), i + 90);
  });
  for (let k = 0; k < 7; k++) maison(B, -66 + k * 22, 78, PI, 18, 14, 14 + (k % 3) * 2, pick(MURS, k + 2), pick(TOITS, k + 5), k + 100, { plat: k % 2 === 0, sansPorte: true });
  for (let k = 0; k < 5; k++) maison(B, -50 + k * 25, -58, 0, 20, 16, 16 + (k % 3) * 2, pick(MURS, k + 4), pick(TOITS, k + 4), k + 120, { plat: k % 2 === 1, sansPorte: true });
  // l'anneau fixé au pilier de la porte (cadenas posé dans Decor)
  b.boite([-4.6, 1.2, MAIRIE.zF + 0.9], [0.6, 0.6, 0.6], "#3F4B5B");
  const pann: Panneau[] = [
    { tex: "ens-mairie", p: [0, 20.5, MAIRIE.zF + 7.8], w: 14, h: 2.6 },
  ];
  return { geo: fin(B), pann };
}

// ------------------------------------------------------------------ Le monde
export type Monde = { scenes: SceneGeo[]; panneaux: Panneau[][] };
let cache: Monde | null = null;
export function construireMonde(): Monde {
  if (cache) return cache;
  const a = [placeCentrale(), boulangerie(), stationService(), commissariat(), salleReunion(), mairieExterieur()];
  cache = { scenes: a.map((s) => s.geo), panneaux: a.map((s) => s.pann) };
  return cache;
}

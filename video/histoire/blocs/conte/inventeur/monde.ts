/**
 * « Dans cette ville, TOUT existait déjà » (humour) — la géométrie du monde (sans React). Une ville cartoon cubique en plein jour : maisons pastel, route, lampadaires, arbres géométriques,
 * meubles en primitives. Chaque lieu vit à son propre décalage en x (400 unités par lieu) ; une seule géométrie est dessinée à la fois (celle où se trouve la caméra) :
 *   0 la place et le piédestal du gros bouton rouge (S1) ; 1 la façade d'une boutique et sa porte automatique (S2) ; 2 le parc sous la pluie (S3) ;
 *   3 la table de pique-nique du sandwich (S4) ; 4 la rue de la maison du héros, sac à main de la mère (S5) ; 5 le parc, ses arbres et ses bancs (S6 : le craquage) ;
 *   6 la place devant la mairie : le panneau du twist (S7) et la chute (S8).
 * Repère local d'un lieu : x vers la droite de l'écran (caméra qui regarde -z), z vers la caméra, y vers le haut ; un bâtiment « de face » regarde +z à lacet 0.
 * Les avatars mesurent ~3 unités de haut ; un étage fait ~5. Aucun logo, aucune marque : tout est inventé.
 */
import * as THREE from "three";
import { Batisseur, type V3 } from "../../geo";
import { alea } from "../../maths";

export const PI = Math.PI;
/** Décalage en x de chaque lieu. */
export const DX = 400;
export const NB_LIEUX = 7;
export const G = (sc: number, x: number, y: number, z: number): V3 => [sc * DX + x, y, z];

export type SceneGeo = { ext: THREE.BufferGeometry; lum: THREE.BufferGeometry };
type B = { b: Batisseur; l: Batisseur };
const mk = (): B => ({ b: new Batisseur(false), l: new Batisseur(false) });
const fin = (m: B): SceneGeo => ({ ext: m.b.construire(), lum: m.l.construire() });
const pick = <T,>(l: T[], i: number) => l[Math.floor(alea(i * 7.31) * l.length) % l.length];

// ------------------------------------------------------------------ Palette
export const HERBE = "#74D14B";
const PAVE = "#F1E4C6";
const PAVE2 = "#E6D6B0";
const ASPH = "#6C7280";
const TROTT = "#DDD2BC";
const MURS = ["#FF9AA2", "#FFD36E", "#7FD1F5", "#9BE3A0", "#C7A6F2", "#FFB77A", "#F6EEDA", "#8FE0D0"];
const TOITS = ["#D9534F", "#3F6FB5", "#8A5A36", "#2FA39A", "#7A4FB5"];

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
function maison(B: B, x: number, z: number, ry: number, w: number, d: number, h: number, mur: string, toit: string, i: number, o: { plat?: boolean; porte?: string; sansPorte?: boolean } = {}) {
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
  const v = ["#4FBF48", "#43B25B", "#5CC84A"][i % 3];
  b.boite([x, 2 * s, z], [1.1 * s, 4 * s, 1.1 * s], "#8B5A2B");
  b.boite([x, 5.9 * s, z], [6 * s, 4.2 * s, 6 * s], v, [0, 0.3 + i * 0.1, 0]);
  b.boite([x, 8.3 * s, z], [4.2 * s, 3.4 * s, 4.2 * s], "#69D95A", [0, 0.5 + i * 0.1, 0]);
  b.boite([x + 1.2 * s, 7.2 * s, z + 2.4 * s], [1.4 * s, 1.4 * s, 1.4 * s], i % 2 ? "#FF6B8A" : "#FFD23F");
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
function massif(B: B, x: number, z: number, w: number, d: number, i = 0) {
  const { b } = B;
  b.boite([x, 0.4, z], [w, 0.8, d], "#8A5A36");
  b.boite([x, 0.85, z], [w - 0.4, 0.3, d - 0.4], "#5BC04A");
  const cs = ["#FF6B8A", "#FFD23F", "#FFFFFF", "#B57BFF"];
  for (let k = 0; k < Math.round(w * d * 0.7); k++) b.boite([x + (alea(k * 3 + i) - 0.5) * (w - 0.8), 1.2, z + (alea(k * 5 + i) - 0.5) * (d - 0.8)], [0.45, 0.5, 0.45], cs[k % 4]);
}
function buisson(B: B, x: number, z: number, s = 1, i = 0) {
  B.b.boite([x, 0.9 * s, z], [2.6 * s, 1.8 * s, 2.2 * s], i % 2 ? "#3FAE4A" : "#58C24B", [0, 0.2 * i, 0]);
}
function poubelle(B: B, x: number, z: number) {
  B.b.cylindre([x, 0, z], 0.9, 2.2, "#5C6B7C", 8);
  B.b.cylindre([x, 2.2, z], 1.0, 0.3, "#47566A", 8);
}
function fontaine(B: B, x: number, z: number) {
  const { b, l } = B;
  b.boite([x, 0.55, z], [10, 1.1, 10], "#B9C6D6");
  b.boite([x, 1.12, z], [8.6, 0.1, 8.6], "#6EC8F5");
  l.boite([x, 1.18, z], [8.2, 0.05, 8.2], "#8FDDFF");
  b.boite([x, 2.4, z], [1.8, 2.6, 1.8], "#D4DCE6");
  b.boite([x, 4.1, z], [5.2, 0.7, 5.2], "#B9C6D6");
  l.boite([x, 4.5, z], [4.8, 0.1, 4.8], "#8FDDFF");
  b.boite([x, 5.6, z], [1.0, 2.4, 1.0], "#D4DCE6");
  b.boite([x, 7.2, z], [2.4, 0.5, 2.4], "#F4C20D");
}
function parasol(B: B, x: number, z: number, c1: string, c2: string) {
  const { b } = B;
  b.cylindre([x, 0, z], 0.16, 6.2, "#E8E0D0", 6);
  for (let k = 0; k < 5; k++) b.boite([x - 3.2 + k * 1.6, 6.5, z], [1.6, 0.3, 6.6], k % 2 ? c1 : c2, [0, 0, 0]);
  b.boite([x, 7.0, z], [4.2, 0.4, 4.2], c1);
  b.boite([x, 7.4, z], [1.6, 0.4, 1.6], c2);
}

/** Sol : herbe à perte de vue, une place pavée (damier), un trottoir. */
function sol(B: B, pave: [number, number, number, number], damier = true) {
  const { b } = B;
  b.boite([0, -0.5, 0], [900, 1, 900], HERBE);
  const [x0, x1, z0, z1] = pave;
  b.boite([(x0 + x1) / 2, 0.06, (z0 + z1) / 2], [x1 - x0, 0.12, z1 - z0], PAVE);
  if (damier) {
    const nx = Math.round((x1 - x0) / 8.25);
    const nz = Math.round((z1 - z0) / 8);
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) if ((i + j) % 2) b.boite([x0 + (i + 0.5) * ((x1 - x0) / nx), 0.13, z0 + (j + 0.5) * ((z1 - z0) / nz)], [(x1 - x0) / nx, 0.04, (z1 - z0) / nz], PAVE2);
  }
}
/** Rue : route à deux voies avec ligne pointillée et trottoirs, le long de x. */
function route(B: B, z: number) {
  const { b } = B;
  b.boite([0, 0.05, z], [900, 0.1, 14], ASPH);
  for (let k = -40; k <= 40; k++) b.boite([k * 6, 0.11, z], [3, 0.02, 0.35], "#FFF5C8");
  b.boite([0, 0.09, z - 8.6], [900, 0.18, 3.4], TROTT);
  b.boite([0, 0.09, z + 8.6], [900, 0.18, 3.4], TROTT);
}
/** Rangée de maisons de face (regardent +z), au fond. */
function rangee(B: B, z: number, n: number, x0: number, pas: number, hmin: number, graine: number, o: { sansPorte?: boolean } = {}) {
  for (let k = 0; k < n; k++) {
    const h = hmin + (k % 3) * 2 + (k % 2) * 1;
    maison(B, x0 + k * pas, z, 0, pas - 3, 14, h, pick(MURS, k + graine), pick(TOITS, k * 2 + graine), k + graine * 3, { plat: k % 2 === 0, sansPorte: o.sansPorte ?? true });
  }
}
/** Rangées latérales (regardent le centre) pour fermer les côtés d'une place. */
function flancs(B: B, x: number, zs: number[], graine: number) {
  zs.forEach((z, i) => {
    maison(B, -x, z, PI / 2, 14, 14, 13 + (i % 2) * 2, pick(MURS, i + graine), pick(TOITS, i + graine), i + graine * 2, { sansPorte: true });
    maison(B, x, z, -PI / 2, 14, 14, 14 + (i % 2) * 2, pick(MURS, i + graine + 3), pick(TOITS, i + graine + 2), i + graine * 2 + 1, { sansPorte: true });
  });
}

// ------------------------------------------------------------------ Lieu 0 : la place et le piédestal du bouton
export const BOUTON = { x: 4.5, z: 2.5, yTop: 2.2, r: 1.5 };
export const CANAPE = { x: 12.5, z: 3.5 };
function placeBouton(): { geo: SceneGeo; pann: Panneau[] } {
  const B = mk();
  const { b, l } = B;
  sol(B, [-44, 44, -26, 18]);
  // piédestal : socle sombre, bande jaune et noire, plaque du dessus, câbles
  const { x, z } = BOUTON;
  b.boite([x, 0.6, z], [4.6, 1.2, 4.6], "#3B4252");
  for (let k = 0; k < 8; k++) b.boite([x - 2.0 + k * 0.57, 1.28, z + 2.31], [0.57, 0.42, 0.06], k % 2 ? "#16161C" : "#FFD23F");
  for (let k = 0; k < 8; k++) b.boite([x + 2.31, 1.28, z - 2.0 + k * 0.57], [0.06, 0.42, 0.57], k % 2 ? "#16161C" : "#FFD23F");
  b.boite([x, 1.35, z], [3.8, 0.3, 3.8], "#6D7686");
  b.boite([x, 1.55, z], [2.9, 0.12, 2.9], "#2B2B33");
  b.boite([x + 2.6, 0.12, z + 1.0], [1.4, 0.16, 0.5], "#222228");
  b.boite([x + 3.2, 0.12, z + 0.2], [1.4, 0.16, 0.5], "#222228", [0, 0.6, 0]);
  // disque lumineux au sol autour du piédestal
  l.boite([x, 0.14, z], [8.0, 0.03, 8.0], "#FFE9A8", [0, PI / 4, 0], 0.55);
  // le fond : mairie cubique (petite), maisons, arbres, lampadaires
  rangee(B, -34, 7, -54, 18, 15, 1);
  rangee(B, -54, 6, -70, 24, 17, 5);
  flancs(B, 52, [-14, 6], 2);
  [[-30, 4], [30, 2], [-22, -18], [24, -18], [-38, -12], [40, -6]].forEach(([ax, az], i) => arbre(B, ax, az, 1 + (i % 3) * 0.12, i));
  for (const lx of [-24, -8, 22]) lampadaire(B, lx, -4, 7);
  banc(B, -14, -10, 0);
  banc(B, 26, -12, 0);
  massif(B, -6, -17, 7, 3, 3);
  massif(B, 14, -17, 7, 3, 4);
  buisson(B, -34, -6, 1.2, 1);
  buisson(B, 36, 8, 1.1, 2);
  poubelle(B, 20, -2);
  return { geo: fin(B), pann: [] };
}

// ------------------------------------------------------------------ Lieu 1 : la boutique et sa porte automatique
export const PORTE = { x: 4.2, w: 4.6, h: 6.9, zMur: -9, hautMur: 15 };
function boutiquePorte(): { geo: SceneGeo; pann: Panneau[] } {
  const B = mk();
  const { b, l } = B;
  sol(B, [-48, 48, -9, 20], false);
  b.boite([0, 0.07, 3], [96, 0.14, 24], TROTT);
  for (let k = -20; k <= 20; k++) b.boite([k * 2.4, 0.16, 3], [0.06, 0.01, 24], "#C9BEA6");
  // façade : murs autour de l'ouverture de la porte, l'intérieur sombre derrière
  const { x, w, h, zMur, hautMur } = PORTE;
  const x0 = x - w / 2;
  const x1 = x + w / 2;
  const mur = "#F7E3B5";
  b.boite([(-26 + x0) / 2, hautMur / 2, zMur - 3], [x0 + 26, hautMur, 6], mur);
  b.boite([(x1 + 26) / 2, hautMur / 2, zMur - 3], [26 - x1, hautMur, 6], mur);
  b.boite([x, (h + hautMur) / 2, zMur - 3], [w, hautMur - h, 6], mur);
  b.boite([0, 0.7, zMur + 0.06], [52, 1.4, 0.3], "#B5483A");
  // intérieur sombre vu par l'ouverture
  b.boite([x, hautMur / 2 - 1, zMur - 8.2], [w + 2, hautMur, 0.4], "#262B3F");
  b.boite([x, 0.04, zMur - 4], [w + 1.4, 0.1, 8], "#5A5F78");
  l.boite([x, 5.2, zMur - 7.8], [2.4, 1.2, 0.2], "#FFE9A8");
  // encadrement blanc, linteau et capteur au-dessus de la porte
  for (const sx of [x0 - 0.3, x1 + 0.3]) b.boite([sx, h / 2, zMur + 0.2], [0.6, h + 0.4, 0.7], "#FFFFFF");
  b.boite([x, h + 0.15, zMur + 0.2], [w + 1.2, 0.5, 0.7], "#FFFFFF");
  b.boite([x, h + 1.25, zMur + 0.45], [2.4, 1.3, 0.7], "#EDEFF4");
  l.boite([x - 0.7, h + 1.25, zMur + 0.82], [0.34, 0.34, 0.06], "#42E38A");
  l.boite([x + 0.7, h + 1.25, zMur + 0.82], [0.34, 0.34, 0.06], "#FF5A4A");
  b.boite([x, 0.14, zMur + 1.3], [w + 1.6, 0.2, 2.4], "#CFC6B2");
  // fenêtres de la façade (vitrines à gauche, volets à droite) et auvent rayé
  for (const wx of [-17, -9]) {
    b.boite([wx, 6.0, zMur + 0.3], [6, 7.2, 0.4], "#FFFFFF");
    b.boite([wx, 6.0, zMur + 0.55], [5.2, 6.4, 0.3], "#8ED3FF");
    l.boite([wx - 1.0, 6.8, zMur + 0.75], [0.5, 3.0, 0.05], "#E6F7FF");
    b.boite([wx, 2.5, zMur + 0.9], [6.4, 0.4, 1.2], "#C98A4B");
    for (let k = 0; k < 3; k++) b.boite([wx - 1.8 + k * 1.8, 3.4, zMur + 0.9], [1.0, 1.6, 0.8], ["#E8A75C", "#FF6B8A", "#7FD1F5"][k]);
  }
  for (const wx of [14, 20]) fenetre(B, wx, 5.5, zMur + 0.12, 3.4, 4.2, true);
  for (let k = 0; k < 14; k++) b.boite([-21 + k * 2.4, 9.3, zMur + 2.3], [2.4, 0.25, 4.6], k % 2 ? "#FFFFFF" : "#E8433A", [0.3, 0, 0]);
  for (let k = 0; k < 14; k++) b.boite([-21 + k * 2.4, 8.0, zMur + 4.2], [2.4, 0.9, 0.2], k % 2 ? "#FFFFFF" : "#E8433A");
  // étage et toit
  b.boite([0, 18.6, zMur - 3], [52, 6.4, 6], "#F2DDA8");
  for (const wx of [-18, -9, 0, 9, 18]) fenetre(B, wx, 18.4, zMur + 0.1, 3.2, 3.8, true);
  b.boite([0, 22.2, zMur - 3], [53, 0.9, 7], "#D9534F");
  // mobilier de rue
  lampadaire(B, -26, 4, 7.5);
  lampadaire(B, 26, 4, 7.5);
  banc(B, -12, 8, PI);
  banc(B, 17, 9, PI);
  poubelle(B, 11, 7);
  massif(B, -27, 6, 3, 1.6, 2);
  arbre(B, -34, -2, 1, 1);
  arbre(B, 35, -1, 1.1, 2);
  // voisins et fond
  maison(B, -62, -14, 0, 24, 16, 16, "#FFD36E", "#D9534F", 33, { sansPorte: true });
  maison(B, 62, -14, 0, 24, 16, 18, "#C7A6F2", "#2FA39A", 34, { sansPorte: true });
  rangee(B, -40, 7, -66, 22, 15, 7);
  return { geo: fin(B), pann: [{ tex: "ens-boutique", p: [0, 11.6, zMur + 0.36], w: 30, h: 2.6 }, { tex: "porte-auto", p: [x, h + 1.25, zMur + 0.82], w: 2.2, h: 0.55 }] };
}

// ------------------------------------------------------------------ Lieu 2 : le parc sous la pluie
function parcPluie(): { geo: SceneGeo; pann: Panneau[] } {
  const B = mk();
  sol(B, [-44, 44, -22, 18]);
  fontaine(B, -4, -12);
  rangee(B, -40, 7, -54, 18, 16, 3);
  rangee(B, -60, 6, -66, 24, 18, 9);
  flancs(B, 52, [-18, 4], 4);
  [[-28, 6], [30, 4], [-22, -22], [24, -22], [-38, -8], [40, -10], [14, -28], [-12, -28]].forEach(([ax, az], i) => arbre(B, ax, az, 1 + (i % 3) * 0.12, i + 1));
  for (const lx of [-20, 14, 28]) lampadaire(B, lx, -3, 7);
  banc(B, -16, -2, 0, "#7A4B2B");
  banc(B, 20, -8, 0, "#7A4B2B");
  poubelle(B, 8, -6);
  massif(B, 6, -20, 7, 3, 5);
  buisson(B, -32, -12, 1.2, 3);
  return { geo: fin(B), pann: [] };
}

// ------------------------------------------------------------------ Lieu 3 : la table de pique-nique
export const TABLE = { x: 0, z: -1, yTop: 2.7, w: 11, d: 5.2 };
function piqueNique(): { geo: SceneGeo; pann: Panneau[] } {
  const B = mk();
  const { b } = B;
  sol(B, [-44, 44, -22, 18]);
  const { x, z, yTop, w, d } = TABLE;
  b.boite([x, yTop, z], [w, 0.4, d], "#B5784A");
  b.boite([x, yTop + 0.22, z], [w - 0.4, 0.06, d - 0.4], "#C98A5A");
  for (const sx of [-w / 2 + 0.9, w / 2 - 0.9]) b.boite([x + sx, yTop / 2, z], [0.5, yTop, d - 0.4], "#8A5A36");
  b.boite([x, 1.0, z], [w - 1.2, 0.3, 0.4], "#8A5A36");
  // banc du devant (côté caméra)
  b.boite([x, 1.35, z + d / 2 + 1.5], [w, 0.4, 1.8], "#9B6A3F");
  for (const sx of [-w / 2 + 0.9, w / 2 - 0.9]) b.boite([x + sx, 0.65, z + d / 2 + 1.5], [0.5, 1.3, 1.4], "#8A5A36");
  // nappe à carreaux (damier rouge et blanc) au centre de la table
  for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) b.boite([x - 3 + i, yTop + 0.28, z - 1.5 + j], [1, 0.03, 1], (i + j) % 2 ? "#E8433A" : "#FFFFFF");
  parasol(B, 14, -6, "#FFC21E", "#FFFFFF");
  rangee(B, -34, 7, -54, 18, 15, 8);
  rangee(B, -54, 6, -70, 24, 17, 12);
  flancs(B, 52, [-16, 6], 7);
  [[-30, 6], [32, 2], [-22, -20], [24, -20], [-38, -10], [40, -8]].forEach(([ax, az], i) => arbre(B, ax, az, 1 + (i % 3) * 0.12, i + 2));
  for (const lx of [-24, 22]) lampadaire(B, lx, -6, 7);
  massif(B, -14, -17, 7, 3, 2);
  massif(B, 12, -17, 7, 3, 6);
  poubelle(B, -16, 2);
  return { geo: fin(B), pann: [] };
}

// ------------------------------------------------------------------ Lieu 4 : la rue de la maison du héros
export const MAISON_HEROS = { x: -26, z: -12, porteX: -26 };
function rueMaison(): { geo: SceneGeo; pann: Panneau[] } {
  const B = mk();
  const { b } = B;
  sol(B, [-50, 50, -28, 8], false);
  b.boite([0, 0.09, 4], [900, 0.18, 8], TROTT);
  route(B, 24);
  // la maison du héros (bleue, toit rouge, porte orange), jardin et boîte aux lettres
  maison(B, MAISON_HEROS.x, MAISON_HEROS.z, 0, 20, 16, 14, "#7FD1F5", "#D9534F", 3, { porte: "#FF8A1F" });
  massif(B, -34, -2, 5, 2, 1);
  massif(B, -18, -2, 5, 2, 2);
  b.boite([-17, 1.0, 0.6], [0.3, 2.0, 0.3], "#6B4A2B");
  b.boite([-17, 2.2, 0.6], [1.6, 1.1, 1.0], "#E8433A");
  maison(B, 0, -14, 0, 20, 16, 15, "#FFD36E", "#3F6FB5", 6, { sansPorte: true });
  maison(B, 22, -14, 0, 22, 16, 14, "#9BE3A0", "#8A5A36", 7, { sansPorte: true });
  maison(B, 46, -14, 0, 20, 16, 16, "#FFB77A", "#7A4FB5", 8, { sansPorte: true });
  maison(B, -50, -14, 0, 20, 16, 15, "#C7A6F2", "#2FA39A", 9, { sansPorte: true });
  rangee(B, -42, 7, -60, 22, 15, 4);
  arbre(B, -8, 3, 1, 1);
  arbre(B, 30, 3, 1.1, 2);
  arbre(B, -42, 3, 1.05, 3);
  for (const lx of [-8, 14, 36]) lampadaire(B, lx, 6.5, 7);
  banc(B, 12, 4, PI);
  buisson(B, 6, -4, 1.1, 2);
  buisson(B, 28, -4, 1.0, 3);
  return { geo: fin(B), pann: [] };
}

// ------------------------------------------------------------------ Lieu 5 : le parc (craquage)
export const PARC = { banc: { x: 5, z: 2.5 } };
function parc(): { geo: SceneGeo; pann: Panneau[] } {
  const B = mk();
  const { b } = B;
  sol(B, [-46, 46, -24, 18]);
  // grandes pelouses et allées
  b.boite([0, 0.09, -2], [90, 0.16, 7], PAVE2);
  // arbres : grande allée au fond et bosquet sur les côtés
  [[-30, -16, 1.4], [-16, -20, 1.5], [-2, -22, 1.6], [12, -20, 1.5], [26, -16, 1.4], [40, -12, 1.3], [-42, -8, 1.3], [-24, 8, 1.1], [32, 10, 1.1], [-10, -12, 1.2], [18, -12, 1.2]].forEach(([ax, az, s], i) => arbre(B, ax, az, s, i));
  rangee(B, -48, 7, -60, 20, 16, 11);
  flancs(B, 56, [-22, 0], 9);
  // bancs d'ambiance et lampadaires
  banc(B, -22, 2, 0);
  banc(B, 26, -2, 0);
  banc(B, -4, -8, 0);
  for (const lx of [-34, -12, 12, 34]) lampadaire(B, lx, -5, 7);
  massif(B, -34, 2, 7, 3, 1);
  massif(B, 38, 4, 7, 3, 2);
  buisson(B, -14, 4, 1.2, 1);
  buisson(B, 20, 6, 1.1, 2);
  poubelle(B, 14, -4);
  return { geo: fin(B), pann: [] };
}

// ------------------------------------------------------------------ Lieu 6 : la place de la mairie (twist et chute)
export const PANNEAU = { x: 0, y: 9.8, z: -5, w: 13, h: 9.75 };
function placeMairie(): { geo: SceneGeo; pann: Panneau[] } {
  const B = mk();
  const { b, l } = B;
  sol(B, [-44, 44, -26, 22]);
  // mairie cubique à colonnes et fronton, drapeaux
  const zM = -30;
  b.boite([0, 9, zM], [34, 18, 14], "#F4E6C4");
  b.boite([0, 1.0, zM + 0.1], [35, 2.0, 15], "#CDBE98");
  b.boite([0, 1.2, zM + 8.0], [24, 2.4, 6], "#E8DAB8");
  for (let k = 0; k < 5; k++) {
    const cx = -9 + k * 4.5;
    b.boite([cx, 8.2, zM + 9.0], [1.6, 11.6, 1.6], "#FFF9EA");
  }
  b.boite([0, 14.4, zM + 8.6], [24, 1.6, 4.2], "#F0E0BC");
  b.dans([0, 15.2, zM + 8.6], 0, () => b.pignon([0, 0, 0], 24, 4.6, 4.2, "#E8D6A8"));
  b.pignon([0, 15.2, zM + 10.8], 21, 4.0, 0.4, "#2FB4A8");
  b.boite([0, 5.0, zM + 7.1], [6.4, 7.6, 0.4], "#7A4B2B");
  b.boite([-1.6, 4.9, zM + 7.4], [2.7, 7.0, 0.2], "#8E5B34");
  b.boite([1.6, 4.9, zM + 7.4], [2.7, 7.0, 0.2], "#8E5B34");
  l.boite([-0.5, 4.6, zM + 7.6], [0.36, 0.36, 0.1], "#F4C20D");
  l.boite([0.5, 4.6, zM + 7.6], [0.36, 0.36, 0.1], "#F4C20D");
  for (const sx of [-1, 1]) {
    for (let k = 0; k < 2; k++) fenetre(B, sx * (12.5 + k * 3.8), 7.2, zM + 7.1, 2.6, 4.2, true);
    b.cylindre([sx * 22, 2.4, zM + 9], 0.2, 14, "#CFCFD6", 6);
  }
  b.boite([0, 17.6, zM + 2], [36, 1.0, 15], "#D9534F");
  // fond urbain et arbres
  rangee(B, -52, 7, -66, 22, 15, 14);
  flancs(B, 52, [-16, 4], 6);
  [[-34, 6], [34, 4], [-30, -14], [30, -14], [-40, -2], [42, -4]].forEach(([ax, az], i) => arbre(B, ax, az, 1.05 + (i % 3) * 0.1, i + 4));
  fontaine(B, 20, -14);
  for (const lx of [-22, -10, 26]) lampadaire(B, lx, -8, 7);
  banc(B, -18, -12, 0);
  massif(B, -6, -20, 6, 3, 9);
  massif(B, 8, -20, 6, 3, 10);
  poubelle(B, 28, -4);
  buisson(B, -38, -6, 1.2, 1);
  return { geo: fin(B), pann: [{ tex: "ens-mairie", p: [0, 11.6, zM + 8.7 + 2.15], w: 12, h: 1.8 }] };
}

// ------------------------------------------------------------------ Le monde
export type Monde = { scenes: SceneGeo[]; panneaux: Panneau[][] };
let cache: Monde | null = null;
export function construireMonde(): Monde {
  if (cache) return cache;
  const a = [placeBouton(), boutiquePorte(), parcPluie(), piqueNique(), rueMaison(), parc(), placeMairie()];
  cache = { scenes: a.map((s) => s.geo), panneaux: a.map((s) => s.pann) };
  return cache;
}

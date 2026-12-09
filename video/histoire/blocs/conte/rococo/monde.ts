/**
 * « Rococo » (humour) — la géométrie du monde (sans React) : UNE ville continue de blocs en plein jour, façon jeu de ville RP.
 * Repère : x vers la droite de l'écran (la rue court le long de x), z vers la caméra principale (sud), y vers le haut ; un bâtiment « de face » regarde +z à lacet 0.
 *   trottoir nord z ∈ [3,5 ; 13,5] (devant les bâtiments), chaussée z ∈ [13,5 ; 32] (voie nord z = 18,5 vers -x, voie sud z = 26,5 vers +x), trottoir sud z ∈ [32 ; 40].
 *   de gauche à droite (côté nord) : maisons, abri-bus (x = -58), SUPÉRETTE (x = -30), petite maison (x = -9), passage piéton (x = -6), MAIRIE (x = 14), COMMISSARIAT (x = 46), maisons.
 * Les avatars mesurent ~3 unités de haut ; un étage fait ~5. Aucun logo, aucune marque, aucun emblème réel : tout est inventé.
 */
import * as THREE from "three";
import { Batisseur, type V3 } from "../../geo";
import { alea } from "../../maths";

export const PI = Math.PI;
export type SceneGeo = { ext: THREE.BufferGeometry; lum: THREE.BufferGeometry };
type B = { b: Batisseur; l: Batisseur };
const mk = (): B => ({ b: new Batisseur(false), l: new Batisseur(false) });
const pick = <T,>(l: T[], i: number) => l[Math.floor(alea(i * 7.31) * l.length) % l.length];

// ------------------------------------------------------------------ Repères du monde
export const TROTT = { z0: 3.5, z1: 13.5 };
export const ROUTE = { z0: 13.5, z1: 32, centre: 22.5, voieN: 18.5, voieS: 26.5 };
export const SUP = { x: -30, w: 28, d: 14, h: 11, porteX: -30, front: 3.5 };
export const ABRI = { x: -58, z: 9.4 };
export const HAB = { x: -9, w: 10, h: 10, porteX: -9, front: 3.5 };
export const PASSAGE = { x: -6, w: 5 };
export const MAIRIE = { x: 14, w: 30, front: -8 };
export const COMMIS = { x: 46, w: 22, h: 10, front: 3.5 };
/** Centre de la scène de danse : devant la supérette, sur le bord du trottoir et de la chaussée. */
export const SCENE = { x: -27, z: 11 };

// ------------------------------------------------------------------ Palette
const HERBE = "#74D14B";
const TROTTOIR = "#E4DCCB";
const TROTTOIR2 = "#D6CDB8";
const ASPH = "#5C6372";
const MURS = ["#FF9AA2", "#FFD36E", "#7FD1F5", "#9BE3A0", "#C7A6F2", "#FFB77A", "#F6EEDA", "#8FE0D0"];
const TOITS = ["#D9534F", "#3F6FB5", "#8A5A36", "#2FA39A", "#7A4FB5"];

export type Panneau = { tex: string; p: V3; ry?: number; w: number; h: number };

// ------------------------------------------------------------------ Briques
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
/** Maison de blocs (face +z à lacet 0) : murs pastel, soubassement, fenêtres, porte, toit. */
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
function poubelle(B: B, x: number, z: number) {
  B.b.cylindre([x, 0, z], 0.9, 2.2, "#5C6B7C", 8);
  B.b.cylindre([x, 2.2, z], 1.0, 0.3, "#47566A", 8);
}
function buisson(B: B, x: number, z: number, s = 1, i = 0) {
  B.b.boite([x, 0.9 * s, z], [2.6 * s, 1.8 * s, 2.2 * s], i % 2 ? "#3FAE4A" : "#58C24B", [0, 0.2 * i, 0]);
}
/** Voiture cubique garée (couleur vive, vitres, roues) : `ry` = 0 regarde +x (le capot est à +x). */
export function voitureGeo(b: Batisseur, x: number, z: number, ry: number, c: string) {
  b.dans([x, 0, z], ry, () => {
    b.boite([0, 1.0, 0], [7.0, 1.2, 3.4], c);
    b.boite([-0.4, 2.1, 0], [3.8, 1.2, 3.1], c);
    b.boite([-0.4, 2.15, 0], [3.9, 0.9, 3.12], "#8ED3FF");
    b.boite([-0.4, 2.8, 0], [3.9, 0.15, 3.14], c);
    for (const sx of [-2.2, 2.2]) for (const sz of [-1.7, 1.7]) b.boite([sx, 0.55, sz], [1.3, 1.1, 0.4], "#23262E");
    b.boite([3.52, 1.05, -1.0], [0.1, 0.4, 0.6], "#FFF3B0");
    b.boite([3.52, 1.05, 1.0], [0.1, 0.4, 0.6], "#FFF3B0");
    b.boite([-3.52, 1.05, -1.0], [0.1, 0.4, 0.6], "#D8322A");
    b.boite([-3.52, 1.05, 1.0], [0.1, 0.4, 0.6], "#D8322A");
  });
}

// ------------------------------------------------------------------ Le monde
function supérette(B: B, pann: Panneau[]) {
  const { b, l } = B;
  const { x, w, d, h, front } = SUP;
  const zc = front - d / 2;
  b.boite([x, h / 2, zc], [w, h, d], "#F4EBD8");
  b.boite([x, 0.6, zc + 0.05], [w + 0.3, 1.2, d + 0.1], "#BFB6A2");
  // bandeau vert sous le toit, toit plat
  b.boite([x, h - 0.9, front + 0.12], [w + 0.4, 1.8, 0.5], "#3DBE6C");
  b.boite([x, h + 0.4, zc], [w + 1.2, 0.8, d + 1.2], "#B9B2A0");
  // vitrines de chaque côté de la porte (rayons de couleurs derrière la vitre)
  for (const sx of [-1, 1]) {
    const cx = x + sx * 9.2;
    b.boite([cx, 3.6, front + 0.08], [7.6, 5.0, 0.3], "#FFFFFF");
    b.boite([cx, 3.6, front + 0.26], [7.0, 4.4, 0.18], "#A9E4FF");
    l.boite([cx - 1.6, 4.4, front + 0.40], [0.6, 2.4, 0.04], "#E6F9FF");
    for (let k = 0; k < 4; k++) b.boite([cx - 2.4 + k * 1.6, 2.2, front - 0.7], [1.0, 1.4, 0.8], ["#FF6B6B", "#FFD23F", "#7FD1F5", "#9BE3A0"][(k + (sx > 0 ? 2 : 0)) % 4]);
  }
  // porte automatique : cadre, deux vantaux de verre, auvent
  b.boite([x, 3.4, front + 0.1], [6.0, 6.8, 0.3], "#FFFFFF");
  b.boite([x, 3.2, front + 0.28], [5.2, 6.2, 0.14], "#9FDCFF");
  b.boite([x, 3.2, front + 0.42], [0.18, 6.2, 0.1], "#FFFFFF");
  b.boite([x, 7.6, front + 1.2], [8.2, 0.4, 2.4], "#2FB4A8");
  b.boite([x, 0.15, front + 1.4], [6.6, 0.24, 2.6], "#CFC6B2");
  // plaque d'enseigne (la toile « SUPÉRETTE » est posée dessus)
  b.boite([x, 9.4, front + 0.3], [20.4, 3.0, 0.5], "#FFFFFF");
  pann.push({ tex: "ens-sup", p: [x, 9.4, front + 0.6], w: 20, h: 2.7 });
  // caddies et plantes devant
  for (let k = 0; k < 3; k++) {
    const cx = x + w / 2 - 3.6 + k * 0.5;
    b.boite([cx, 1.5, 6.3 + k * 0.15], [1.7, 0.9, 2.4], "#B7C4D2");
    b.boite([cx, 0.5, 6.3 + k * 0.15], [1.5, 0.5, 2.2], "#8E9EB0");
    b.boite([cx, 2.4, 5.2 + k * 0.15], [1.7, 0.2, 0.2], "#FF6B6B");
  }
  b.boite([x - w / 2 - 0.4, 0.8, 5.6], [1.6, 1.6, 1.6], "#8A5A36");
  buisson(B, x - w / 2 - 0.4, 5.6, 0.8, 1);
}
function abriBus(B: B, pann: Panneau[]) {
  const { b } = B;
  const { x, z } = ABRI;
  b.boite([x, 5.9, z], [8.2, 0.4, 3.8], "#F4C20D");
  b.boite([x, 6.35, z], [8.4, 0.3, 4.0], "#3F4B5B");
  for (const sx of [-3.8, 3.8]) b.boite([sx + x, 2.9, z + 1.7], [0.3, 5.8, 0.3], "#3F4B5B");
  b.boite([x, 2.9, z - 1.8], [8.0, 5.4, 0.25], "#AEE3FF");
  for (const sx of [-4.0, 4.0]) b.boite([x + sx, 2.9, z - 0.1], [0.2, 5.4, 3.6], "#AEE3FF");
  b.boite([x, 1.3, z - 1.0], [6.0, 0.28, 1.2], "#8A5A36");
  b.boite([x - 2.6, 0.65, z - 1.0], [0.3, 1.3, 1.0], "#3F4B5B");
  b.boite([x + 2.6, 0.65, z - 1.0], [0.3, 1.3, 1.0], "#3F4B5B");
  // poteau et panneau d'arrêt (texte générique « BUS »)
  b.cylindre([x + 6.4, 0, z + 1.6], 0.16, 6.4, "#3F4B5B", 6);
  b.boite([x + 6.4, 6.7, z + 1.6], [2.4, 1.4, 0.25], "#2F6FB5");
  pann.push({ tex: "ens-bus", p: [x + 6.4, 6.7, z + 1.78], w: 2.2, h: 1.2 });
  pann.push({ tex: "ens-bus", p: [x + 6.4, 6.7, z + 1.42], ry: PI, w: 2.2, h: 1.2 });
}
function mairie(B: B, pann: Panneau[]) {
  const { b, l } = B;
  const { x, w } = MAIRIE;
  const zB = -16; // centre du corps (z ∈ [-24 ; -8])
  b.boite([x, 9, zB], [w, 18, 16], "#F4E6C4");
  b.boite([x, 1.0, zB], [w + 1, 2.0, 17], "#CDBE98");
  // escalier : 5 marches de 1,5 de profondeur du trottoir (z = 3,5) vers le portique (z = -8)
  for (let i = 0; i < 5; i++) {
    const z1 = 3.5 - i * 1.5;
    b.boite([x, 0.2 + i * 0.2, z1 - 0.75], [24, 0.4 + i * 0.4, 1.5], i % 2 ? "#E8DAB8" : "#EDE0C4");
  }
  b.boite([x, 1.1, -5.1], [24, 2.2, 5.3], "#E8DAB8"); // palier
  for (let k = 0; k < 6; k++) b.boite([x - 11 + k * 4.4, 7.4, -5.6], [1.7, 10.4, 1.7], "#FFF9EA");
  b.boite([x, 13.4, -5.6], [25, 1.6, 4.4], "#F0E0BC");
  b.dans([x, 14.2, -5.6], 0, () => b.pignon([0, 0, 0], 25, 4.8, 4.4, "#E8D6A8"));
  b.boite([x, 17.2, -5.6], [14, 0.4, 0.6], "#2FB4A8");
  b.boite([x, 4.6, -8.1], [6.4, 7.8, 0.4], "#7A4B2B");
  b.boite([x - 1.6, 4.5, -7.8], [2.7, 7.0, 0.2], "#8E5B34");
  b.boite([x + 1.6, 4.5, -7.8], [2.7, 7.0, 0.2], "#8E5B34");
  l.boite([x - 0.5, 4.3, -7.6], [0.36, 0.36, 0.1], "#F4C20D");
  l.boite([x + 0.5, 4.3, -7.6], [0.36, 0.36, 0.1], "#F4C20D");
  for (const sx of [-1, 1]) for (let k = 0; k < 2; k++) fenetre(B, x + sx * (11.2 + k * 0, 0) + 0, 7.0, -7.7, 2.6, 4.2, true);
  b.boite([x, 17.6, zB], [w + 1.2, 1.0, 17], "#D9534F");
  // plaque d'enseigne « MAIRIE » sur la frise du portique
  b.boite([x, 12.2, -3.2], [11.4, 1.7, 0.4], "#FFFFFF");
  pann.push({ tex: "ens-mairie", p: [x, 12.2, -2.95], w: 11, h: 1.5 });
  // mât du drapeau (le drapeau lui-même est dessiné dans Decor)
  b.cylindre([x + 17.5, 0, -3], 0.2, 15, "#CFCFD6", 6);
  b.boite([x + 17.5, 15.2, -3], [0.7, 0.7, 0.7], "#F4C20D");
  // petits massifs
  buisson(B, x - 14.6, 1, 1.0, 1);
  buisson(B, x + 14.6, 1, 1.0, 2);
}
function commissariat(B: B, pann: Panneau[]) {
  const { b, l } = B;
  const { x, w, h, front } = COMMIS;
  const d = 12;
  const zc = front - d / 2;
  b.boite([x, h / 2, zc], [w, h, d], "#2F66B8");
  b.boite([x, 0.6, zc + 0.05], [w + 0.3, 1.2, d + 0.1], "#1F4F94");
  b.boite([x, h - 2.4, front + 0.08], [w + 0.2, 0.8, 0.3], "#FFFFFF");
  b.boite([x, h + 0.4, zc], [w + 1.2, 0.8, d + 1.2], "#E8EEF8");
  b.boite([x, 3.0, front + 0.1], [3.6, 6.0, 0.3], "#FFFFFF");
  b.boite([x, 2.9, front + 0.26], [3.0, 5.6, 0.14], "#9FDCFF");
  b.boite([x, 0.15, front + 1.2], [4.6, 0.24, 2.2], "#CFC6B2");
  for (const sx of [-7.4, 7.4]) {
    b.boite([x + sx, 4.0, front + 0.08], [4.4, 3.4, 0.3], "#FFFFFF");
    b.boite([x + sx, 4.0, front + 0.26], [3.8, 2.8, 0.14], "#8ED3FF");
  }
  l.boite([x, h + 1.7, zc], [1.4, 1.2, 1.4], "#4DA3FF");
  b.boite([x, h - 1.0, front + 0.4], [12.4, 2.4, 0.5], "#FFFFFF");
  pann.push({ tex: "ens-police", p: [x, h - 1.0, front + 0.7], w: 12, h: 2.1 });
  lampadaire(B, x + w / 2 + 1.6, 12.4, 6.5);
}

function ville(): { geo: SceneGeo; pann: Panneau[] } {
  const B = mk();
  const { b, l } = B;
  const pann: Panneau[] = [];
  // sol : herbe à perte de vue, trottoirs, chaussée
  b.boite([0, -0.5, 0], [900, 1, 900], HERBE);
  b.boite([0, 0.04, (TROTT.z0 + TROTT.z1) / 2], [420, 0.1, TROTT.z1 - TROTT.z0], TROTTOIR);
  for (let k = -52; k <= 52; k++) b.boite([k * 4, 0.115, (TROTT.z0 + TROTT.z1) / 2], [0.1, 0.03, TROTT.z1 - TROTT.z0], TROTTOIR2);
  b.boite([0, 0.03, (ROUTE.z0 + ROUTE.z1) / 2], [420, 0.08, ROUTE.z1 - ROUTE.z0], ASPH);
  b.boite([0, 0.1, 40 - 4], [420, 0.1, 8], TROTTOIR);
  b.boite([0, 0.12, ROUTE.z0 + 0.15], [420, 0.1, 0.3], "#FFFFFF");
  b.boite([0, 0.12, ROUTE.z1 - 0.15], [420, 0.1, 0.3], "#FFFFFF");
  for (let k = -52; k <= 52; k++) b.boite([k * 4, 0.092, ROUTE.centre], [2.2, 0.03, 0.3], "#FFE066");
  // passage piéton (bandes parallèles à la circulation)
  for (let k = 0; k < 8; k++) b.boite([PASSAGE.x, 0.095, ROUTE.z0 + 1.0 + k * 2.3], [PASSAGE.w, 0.03, 1.2], "#FFFFFF");
  // bâtiments du côté nord
  supérette(B, pann);
  abriBus(B, pann);
  maison(B, HAB.x, HAB.front - 7, 0, HAB.w, 14, HAB.h, "#FFD36E", "#D9534F", 3, { porte: "#FF8A1F" });
  mairie(B, pann);
  commissariat(B, pann);
  // maisons de part et d'autre
  [-100, -84, -68].forEach((x, i) => maison(B, x, -4, 0, 14, 14, 9 + (i % 2) * 2, pick(MURS, i + 2), pick(TOITS, i + 1), i + 7, { sansPorte: i !== 1 }));
  [72, 88, 104].forEach((x, i) => maison(B, x, -4, 0, 14, 14, 10 + (i % 2), pick(MURS, i + 5), pick(TOITS, i + 3), i + 12, { sansPorte: true }));
  // deuxième rangée, plus loin (profondeur de champ)
  for (let k = 0; k < 14; k++) maison(B, -120 + k * 20, -34, 0, 17, 14, 13 + (k % 3) * 2, pick(MURS, k + 4), pick(TOITS, k + 6), k + 20, { sansPorte: true, plat: k % 2 === 0 });
  // côté sud : maisons qui regardent la rue (-z)
  for (let k = 0; k < 12; k++) maison(B, -110 + k * 20, 47, PI, 16, 14, 10 + (k % 3), pick(MURS, k), pick(TOITS, k + 2), k + 40, { sansPorte: false });
  for (let k = 0; k < 8; k++) maison(B, -90 + k * 26, 78, PI, 18, 14, 14 + (k % 2) * 2, pick(MURS, k + 3), pick(TOITS, k + 1), k + 60, { sansPorte: true });
  // flancs de la ville (fermeture des vues latérales)
  for (let k = 0; k < 5; k++) {
    maison(B, -140, -20 + k * 22, PI / 2, 16, 14, 11 + (k % 2) * 2, pick(MURS, k + 1), pick(TOITS, k), k + 80, { sansPorte: true });
    maison(B, 140, -20 + k * 22, -PI / 2, 16, 14, 11 + (k % 2) * 2, pick(MURS, k + 6), pick(TOITS, k + 4), k + 90, { sansPorte: true });
  }
  // arbres, lampadaires, bancs, poubelles
  [[-72, 12.2], [-44, 12.4], [1, 12.4], [32, 12.2], [62, 12.2], [-80, 36], [-40, 36.4], [4, 36.4], [48, 36.4], [86, 36.4]].forEach(([ax, az], i) => arbre(B, ax, az, 0.95 + (i % 3) * 0.08, i));
  for (const lx of [-66, -48, -14, 24, 58, 84]) lampadaire(B, lx, 13.0, 7);
  for (const lx of [-72, -24, 20, 66]) lampadaire(B, lx, 33.2, 7);
  banc(B, -48, 12.2, PI, "#8A5A36");
  banc(B, 36, 12.2, PI, "#8A5A36");
  poubelle(B, -17.5, 12.6);
  poubelle(B, 2, 12.6);
  buisson(B, -48.5, 5.2, 1.1, 1);
  buisson(B, 60, 5.0, 1.1, 2);
  // voitures garées côté sud
  voitureGeo(b, -52, 30.2, 0, "#F4C20D");
  voitureGeo(b, -14, 30.2, PI, "#2F7BE8");
  voitureGeo(b, 22, 30.2, 0, "#E8433A");
  voitureGeo(b, 60, 30.2, PI, "#2FBF71");
  void l;
  return { geo: { ext: b.construire(), lum: l.construire() }, pann };
}

export type Monde = { scene: SceneGeo; panneaux: Panneau[] };
let cache: Monde | null = null;
export function construireMonde(): Monde {
  if (cache) return cache;
  const v = ville();
  cache = { scene: v.geo, panneaux: v.pann };
  return cache;
}

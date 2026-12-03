/**
 * « Bébés de l'horloge » — décors fixes en blocs (ombrage cuit par face), quatre lieux éloignés de plus de 400 unités :
 *   PLACE      (0, 0, 0)    place pavée d'une petite ville de nuit (puis d'aube) : fontaine, lampadaires, guirlandes éteintes, anneau de maisons
 *                           pêche / ivoire / menthe, MAIRIE au nord (z = -25) et sa tour d'horloge (cadran dynamique dessiné par Decor), maternité
 *                           éclairée à l'est, rues au sud (+z) et à l'est (+x)
 *   MATERNITÉ  (-600, 0, 0) salle des berceaux : 47 berceaux alignés (x de -57,2 à 85,4, z = -3,5, têtes vers le mur du fond), mur du fond menthe
 *                           à fenêtres, mobiles en étoiles, veilleuses, moniteurs, plafond ivoire ; cloison vitrée au sud (z = 8) avec une porte
 *                           (x -10 … -5) sur le couloir (z 8 … 18) ; la ville (et sa tour) est visible par les fenêtres
 *   MAISON     (600, 0, 0)  séjour d'Odette : mur du fond à fenêtre (z = -9), fauteuil à bascule (dynamique), table de chevet, tricot, table à manger,
 *                           cuisinière ; le côté sud (+z) est ouvert pour la caméra
 *   RUE        (0, 0, 600)  rue des anciens : façades nord (z = -9) et sud (z = +9), portes ouvertes, lumières allumées, porches à bascules
 * Repères : un adulte mesure ≈ 3 unités ; un bébé (stylisé) ≈ 1,2 de long ; un berceau 1,7 × 2,5, matelas à 1,05.
 */
import * as THREE from "three";
import { Batisseur, versMonde, type V3 } from "../../geo";
import { toitPignon } from "../../minuit/monde";

export const PLACE: V3 = [0, 0, 0];
export const MAT: V3 = [-600, 0, 0];
export const MAISON: V3 = [600, 0, 0];
export const RUE: V3 = [0, 0, 600];
export const MA = (x: number, y: number, z: number): V3 => [MAT[0] + x, y, MAT[2] + z];
export const MS = (x: number, y: number, z: number): V3 => [MAISON[0] + x, y, MAISON[2] + z];
export const RU = (x: number, y: number, z: number): V3 => [RUE[0] + x, y, RUE[2] + z];

// ------------------------------------------------------------------ Palette (bleu nuit, pêche, ivoire, menthe)
export const COUL = {
  menthe: "#8FC9B3",
  mentheF: "#4F8F7A",
  mentheC: "#B9E0D0",
  ivoire: "#F2E8D2",
  ivoireF: "#D8CBAE",
  peche: "#EDB596",
  pecheF: "#D58B69",
  pecheC: "#F6CDB2",
  marine: "#27345F",
  ardoise: ["#2B3764", "#323F72", "#263058"],
  pave: "#8E8AA3",
  paveLigne: "#6F6B86",
  route: "#4A4A66",
  sol: "#2B3659",
  bois: "#7B5A44",
  boisC: "#A27B5C",
  boisF: "#523B2C",
  ambre: "#FFC670",
  ambreC: "#FFE0A8",
  vitre: "#14204A",
  or: "#D6A733",
  facades: ["#EDB596", "#F2E8D2", "#9ED0BB", "#A8BDE0", "#F0C8A8", "#E8DCC0"],
};
const alea = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const ext = (b: Batisseur, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: string, lum = 1) =>
  b.boite([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [x1 - x0, y1 - y0, z1 - z0], c, undefined, lum);
function dans2(bs: Batisseur[], p: V3, ry: number, f: () => void) {
  if (!bs.length) return f();
  bs[0].dans(p, ry, () => dans2(bs.slice(1), p, ry, f));
}
const entre2 = (a: number, b: number): [number, number] => (a < b ? [a, b] : [b, a]);

// ------------------------------------------------------------------ Maison de ville (façade en z = 0, tournée vers +z)
type OptMaison = { w: number; d: number; h: number; mur: string; toit: string; seed: number; porteX?: number; lum?: number; hr?: number; cheminee?: boolean; porche?: boolean; ouverte?: boolean };
type SortieMaison = { fen: V3[]; porche?: V3; porte?: V3 };
function maison(b: Batisseur, L: Batisseur, p: V3, ry: number, o: OptMaison): SortieMaison {
  const out: SortieMaison = { fen: [] };
  const { w, d, h } = o;
  dans2([b, L], p, ry, () => {
    ext(b, -w / 2 - 0.15, w / 2 + 0.15, 0, 1.0, -d, 0.15, COUL.marine);
    ext(b, -w / 2, w / 2, 1.0, h, -d, 0, o.mur);
    // chaînage d'angle ivoire
    for (let i = 0, y = 1.0; y < h - 0.6; y += 0.9, i++) for (const s of [-1, 1]) {
        const [x0, x1] = entre2(s * (w / 2) - (i % 2 ? 0.65 : 0.45) * s, s * (w / 2) + 0.06 * s);
        ext(b, x0, x1, y, y + 0.8, -0.02, 0.08, COUL.ivoire);
      }
    const etages = Math.max(2, Math.round((h - 1.0) / 3.4));
    const fy = (h - 1.0) / etages;
    for (let e = 1; e <= etages; e++) ext(b, -w / 2 - 0.12, w / 2 + 0.12, 1.0 + e * fy - 0.16, 1.0 + e * fy + 0.1, -d, 0.16, COUL.ivoire);
    const n = Math.max(2, Math.floor(w / 3.4));
    for (let e = 0; e < etages; e++) {
      for (let i = 0; i < n; i++) {
        const x = -w / 2 + ((i + 0.5) * w) / n;
        const y0 = 1.0 + e * fy + 0.85;
        if (e === 0 && o.porteX !== undefined && Math.abs(x - o.porteX) < 1.9) continue;
        const allume = alea(o.seed * 13 + e * 7 + i * 3) < (o.lum ?? 0.3);
        ext(b, x - 0.8, x + 0.8, y0 - 0.12, y0 + 1.95, 0, 0.18, COUL.ivoire);
        if (allume) {
          ext(L, x - 0.62, x + 0.62, y0, y0 + 1.75, 0.0, 0.22, COUL.ambre, 1.0);
          ext(b, x - 0.62, x + 0.62, y0 + 0.82, y0 + 0.9, 0.2, 0.26, COUL.boisF);
          ext(b, x - 0.04, x + 0.04, y0, y0 + 1.75, 0.2, 0.26, COUL.boisF);
          out.fen.push(versMonde(p, ry, [x, y0 + 0.9, 0.5]));
        } else {
          ext(b, x - 0.62, x + 0.62, y0, y0 + 1.75, 0.0, 0.22, COUL.vitre);
          ext(b, x - 0.04, x + 0.04, y0, y0 + 1.75, 0.2, 0.26, "#2A3560");
          ext(b, x - 0.62, x + 0.62, y0 + 0.82, y0 + 0.9, 0.2, 0.26, "#2A3560");
        }
        ext(b, x - 1.08, x - 0.82, y0, y0 + 1.75, 0.0, 0.12, COUL.mentheF);
        ext(b, x + 0.82, x + 1.08, y0, y0 + 1.75, 0.0, 0.12, COUL.mentheF);
      }
    }
    if (o.porteX !== undefined) {
      const x = o.porteX;
      ext(b, x - 1.25, x + 1.25, 0, 3.7, 0, 0.3, COUL.ivoire);
      if (o.ouverte) {
        // porte ouverte : embrasure illuminée de l'intérieur, battant rabattu vers l'extérieur
        ext(L, x - 0.95, x + 0.95, 0, 3.3, 0.05, 0.12, COUL.ambreC, 1.1);
        ext(b, x - 0.95, x + 0.95, 0, 0.12, 0.1, 1.6, "#FFD9A0", 1.15);
        b.boite([x - 1.0, 1.65, 0.62], [0.12, 3.3, 1.2], COUL.mentheF, [0, 0.45, 0]);
        out.porte = versMonde(p, ry, [x, 1.6, 0.6]);
      } else {
        ext(b, x - 0.95, x + 0.95, 0, 3.3, 0.1, 0.36, COUL.mentheF);
        ext(b, x + 0.55, x + 0.7, 1.5, 1.65, 0.34, 0.46, COUL.or);
      }
      ext(b, x - 1.7, x + 1.7, 0, 0.4, 0.3, 1.9, COUL.ivoire);
      if (o.porche) {
        // porche : dalle, deux poteaux, petit auvent
        ext(b, x - 2.6, x + 2.6, 0, 0.3, 0.3, 3.4, COUL.boisC);
        for (const s of [-1, 1]) ext(b, x + s * 2.4 - 0.12, x + s * 2.4 + 0.12, 0.3, 3.7, 3.1, 3.34, COUL.ivoire);
        ext(b, x - 2.9, x + 2.9, 3.7, 3.95, 0.1, 3.6, o.toit);
        out.porche = versMonde(p, ry, [x + (o.porteX > 0 ? -1.2 : 1.2), 0.3, 1.8]);
      }
    }
    toitPignon(b, w, d, h, o.mur, o.toit, o.hr ?? w * 0.4);
    if (o.cheminee) {
      ext(b, w * 0.22, w * 0.22 + 1.1, h + 2.0, h + 5.0, -d * 0.7, -d * 0.7 + 1.1, COUL.pecheF);
      ext(b, w * 0.22 - 0.12, w * 0.22 + 1.22, h + 5.0, h + 5.25, -d * 0.7 - 0.12, -d * 0.7 + 1.22, COUL.marine);
    }
  });
  return out;
}

function lampadaire(b: Batisseur, L: Batisseur, p: V3, h = 5.2): V3 {
  dans2([b, L], p, 0, () => {
    ext(b, -0.32, 0.32, 0, 0.5, -0.32, 0.32, COUL.marine);
    b.cylindre([0, 0.5, 0], 0.12, h - 0.9, COUL.marine, 6);
    ext(b, -0.5, 0.5, h - 0.4, h - 0.2, -0.5, 0.5, COUL.marine);
    ext(L, -0.38, 0.38, h - 0.2, h + 0.7, -0.38, 0.38, COUL.ambre, 1.0);
    b.cone([0, h + 0.7, 0], 0.62, 0.55, COUL.marine, 4, Math.PI / 4);
  });
  return [p[0], h + 0.25, p[2]];
}
/** Guirlande éteinte (ampoules ternes sur un fil qui s'affaisse) entre deux points. */
function guirlande(b: Batisseur, a: V3, c: V3, n = 18, creux = 1.1) {
  for (let i = 0; i <= n; i++) {
    const k = i / n;
    const x = a[0] + (c[0] - a[0]) * k;
    const z = a[2] + (c[2] - a[2]) * k;
    const y = a[1] + (c[1] - a[1]) * k - creux * 4 * k * (1 - k);
    b.boite([x, y, z], [0.07, 0.07, 0.07], "#1B2140");
    if (i % 2 === 0) b.boite([x, y - 0.2, z], [0.2, 0.28, 0.2], ["#6B7A9C", "#8C7E92", "#6E9488", "#9C8272"][(i / 2) % 4]);
  }
}
const arbre = (b: Batisseur, p: V3, h: number, c: string) => {
  ext(b, p[0] - 0.35, p[0] + 0.35, 0, h, p[2] - 0.35, p[2] + 0.35, COUL.boisF);
  b.boule([p[0], h + 1.6, p[2]], [2.6, 2.2, 2.6], c);
  b.boule([p[0] + 1.3, h + 0.9, p[2] + 0.6], [1.8, 1.6, 1.8], c);
  b.boule([p[0] - 1.1, h + 1.0, p[2] - 0.5], [1.7, 1.5, 1.7], c);
};

// ------------------------------------------------------------------ Place, mairie et tour de l'horloge
export const R_PLACE = 24;
export const TOUR = { z: -24, yDial: 24, rDial: 4.3, yCompteur: 17.6, y1: 47 };
/** Centre du cadran et de la plaque du compteur (monde). */
export const CADRAN: V3 = [0, TOUR.yDial, TOUR.z + 0.06];
export const COMPTEUR: V3 = [0, TOUR.yCompteur, TOUR.z + 0.1];
export const MATERNITE_EXT: V3 = [44, 0, -6]; // façade de la maternité sur la place (est)
export type DonneesPlace = { lampes: V3[]; fenetres: V3[]; lampesProches: V3[] };

function mairie(b: Batisseur, L: Batisseur) {
  dans2([b, L], [0, 0, 0], 0, () => {
    // corps de la mairie : ivoire, soubassement marine, colonnes, perron
    ext(b, -19, 19, 0, 1.2, -37, -23.6, COUL.marine);
    ext(b, -18.6, 18.6, 1.2, 12, -37, -24.2, COUL.ivoire);
    for (let x = -17; x <= 17; x += 3.4) {
      if (Math.abs(x) < 6.6) continue;
      ext(b, x - 0.9, x + 0.9, 3.0, 5.4, -24.25, -24.1, COUL.vitre);
      ext(L, x - 0.72, x + 0.72, 3.1, 5.3, -24.2, -24.1, COUL.ambre, 0.9);
      ext(b, x - 1.1, x + 1.1, 5.4, 5.7, -24.3, -24.0, COUL.peche);
      ext(b, x - 1.1, x + 1.1, 2.8, 3.0, -24.3, -23.9, COUL.peche);
      ext(b, x - 0.9, x + 0.9, 7.6, 10.0, -24.25, -24.1, COUL.vitre);
      if (alea(x * 3) > 0.45) ext(L, x - 0.72, x + 0.72, 7.7, 9.9, -24.2, -24.1, COUL.ambre, 0.8);
      ext(b, x - 1.1, x + 1.1, 10.0, 10.3, -24.3, -24.0, COUL.peche);
    }
    ext(b, -19, 19, 12, 12.6, -37.5, -23.4, COUL.peche);
    ext(b, -19, 19, 12.6, 13.0, -37.5, -23.2, COUL.marine);
    // toit plat bas en bandeaux d'ardoise
    ext(b, -18, 18, 13.0, 14.4, -36.5, -25, COUL.ardoise[0]);
    // perron et porte centrale
    for (let i = 0; i < 4; i++) ext(b, -6, 6, 0, 0.25 * (i + 1), -24.2, -24.2 + (4 - i) * 0.6, i % 2 ? COUL.ivoireF : COUL.ivoire);
    ext(b, -2.4, 2.4, 1.2, 5.8, -24.3, -24.0, COUL.peche);
    ext(b, -1.9, 1.9, 1.2, 5.4, -24.2, -23.9, COUL.mentheF);
    ext(L, -1.7, -0.1, 1.5, 5.0, -23.95, -23.9, COUL.ambreC, 0.8);
    ext(L, 0.1, 1.7, 1.5, 5.0, -23.95, -23.9, COUL.ambreC, 0.8);
    // colonnes devant la porte
    for (const x of [-4.6, -2.4, 2.4, 4.6]) {
      b.cylindre([x, 0.3, -22.2], 0.38, 10.6, COUL.ivoire, 8);
      ext(b, x - 0.55, x + 0.55, 10.9, 11.3, -22.8, -21.6, COUL.peche);
    }
    ext(b, -5.6, 5.6, 11.3, 12.4, -23.2, -21.4, COUL.ivoire);
    b.pignon([0, 12.4, -22.3], 11.6, 2.6, 1.8, COUL.ivoire);
    // tour de l'horloge : fût ivoire, bandeaux pêche, beffroi, flèche d'ardoise
    ext(b, -6.6, 6.6, 14.4, 30.5, -37, -24.6, COUL.ivoire);
    for (let y = 16; y < 30; y += 2.0) ext(b, -6.7, 6.7, y, y + 0.14, -37.1, -24.5, COUL.ivoireF);
    for (const s of [-1, 1]) for (let y = 14.4; y < 30; y += 1.6) ext(b, s * 6.6 - (s > 0 ? 0.7 : 0), s * 6.6 + (s > 0 ? 0 : 0.7), y, y + 0.8, -24.8, -24.5, COUL.pecheC);
    // encadrement du cadran
    ext(b, -5.4, 5.4, TOUR.yDial - 5.4, TOUR.yDial + 5.4, TOUR.z - 0.6, TOUR.z + 0.0, COUL.marine);
    ext(b, -5.0, 5.0, TOUR.yDial - 5.0, TOUR.yDial + 5.0, TOUR.z - 0.1, TOUR.z + 0.04, COUL.ivoireF);
    // plaque du compteur (cadre ; la plaque lumineuse est dessinée par Decor)
    ext(b, -4.5, 4.5, TOUR.yCompteur - 1.7, TOUR.yCompteur + 1.7, TOUR.z - 0.4, TOUR.z + 0.04, COUL.marine);
    // beffroi : arcades sombres éclairées de l'intérieur
    ext(b, -6.0, 6.0, 30.5, 36.5, -36.4, -25.2, COUL.ivoire);
    for (const x of [-3.6, 0, 3.6]) {
      ext(b, x - 1.1, x + 1.1, 31.6, 35.4, -25.3, -25.1, COUL.vitre);
      ext(L, x - 0.9, x + 0.9, 31.8, 35.0, -25.2, -25.1, COUL.ambre, 0.5);
    }
    ext(b, -6.6, 6.6, 36.5, 37.3, -37, -24.6, COUL.peche);
    b.cone([0, 37.3, -30.8], 9.4, 13.5, COUL.ardoise[1], 4, Math.PI / 4);
    ext(b, -0.12, 0.12, 50.5, 53.2, -30.9, -30.7, COUL.or);
    b.boule([0, 50.8, -30.8], [0.7, 0.7, 0.7], COUL.or);
    // petits clochetons aux angles
    for (const sx of [-1, 1]) {
      ext(b, sx * 6.2 - 0.6, sx * 6.2 + 0.6, 30.5, 34, -26.0, -25.0, COUL.ivoire);
      b.cone([sx * 6.2, 34, -25.5], 0.9, 3, COUL.ardoise[2], 4, Math.PI / 4);
    }
    // drapeaux (hampes) de part et d'autre
    for (const sx of [-1, 1]) {
      ext(b, sx * 14 - 0.1, sx * 14 + 0.1, 12.6, 18, -24.6, -24.4, COUL.marine);
      ext(b, sx * 14 + (sx > 0 ? 0.1 : -1.9), sx * 14 + (sx > 0 ? 1.9 : -0.1), 15.8, 17.7, -24.55, -24.5, sx > 0 ? COUL.peche : COUL.menthe);
    }
  });
}

function maternite(b: Batisseur, L: Batisseur, P: V3) {
  // façade de la maternité, éclairée, sur le côté est de la place (tournée vers l'ouest : ry = -π/2)
  dans2([b, L], P, -Math.PI / 2, () => {
    ext(b, -13, 13, 0, 1.2, -12, 0.3, COUL.marine);
    ext(b, -12.6, 12.6, 1.2, 15, -12, 0, COUL.menthe);
    ext(b, -13.2, 13.2, 15, 15.7, -12.2, 0.4, COUL.ivoire);
    for (let e = 0; e < 3; e++) for (let i = 0; i < 6; i++) {
        const x = -9.6 + i * 3.84;
        const y = 2.4 + e * 4.1;
        ext(b, x - 1.25, x + 1.25, y - 0.2, y + 2.6, 0, 0.2, COUL.ivoire);
        ext(L, x - 1.05, x + 1.05, y, y + 2.4, 0.0, 0.24, i === 2 && e === 1 ? "#FFF0C8" : alea(e * 9 + i) < 0.78 ? COUL.ambreC : COUL.vitre, 1.0);
        ext(b, x - 0.04, x + 0.04, y, y + 2.4, 0.24, 0.3, COUL.ivoire);
        ext(b, x - 1.05, x + 1.05, y + 1.18, y + 1.26, 0.24, 0.3, COUL.ivoire);
      }
    // entrée vitrée et auvent
    ext(b, -3.2, 3.2, 0, 4.6, 0, 0.3, COUL.ivoire);
    ext(L, -2.8, 2.8, 0.1, 4.2, 0.1, 0.34, COUL.ambreC, 1.05);
    ext(b, -0.06, 0.06, 0.1, 4.2, 0.34, 0.4, COUL.ivoire);
    ext(b, -4.2, 4.2, 4.6, 5.0, 0.0, 3.6, COUL.peche);
    for (const s of [-1, 1]) ext(b, s * 3.9 - 0.15, s * 3.9 + 0.15, 0, 4.6, 3.2, 3.5, COUL.ivoire);
    ext(b, -3.6, 3.6, 0, 0.5, 0.3, 3.6, COUL.ivoireF);
    // enseigne : cadre (le texte est une plaque dessinée par Decor)
    ext(b, -6.4, 6.4, 5.4, 7.4, 0.0, 0.3, COUL.marine);
    // toit à pente douce
    ext(b, -13.4, 13.4, 15.7, 16.8, -12.4, 0.6, COUL.ardoise[0]);
  });
}

function place(b: Batisseur, L: Batisseur): DonneesPlace {
  const lampes: V3[] = [];
  const fenetres: V3[] = [];
  b.disque([0, -0.02, 0], 230, COUL.sol, 48);
  b.disque([0, 0.05, 0], R_PLACE, COUL.pave, 56);
  for (const r of [8, 14.5, 20]) b.anneau([0, 0, 0], r, r + 0.3, 0.08, COUL.paveLigne, COUL.paveLigne, 0, 56);
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8 + 0.1;
    b.boite([Math.sin(a) * 14, 0.09, Math.cos(a) * 14], [0.24, 0.04, 12.5], COUL.paveLigne, [0, a, 0]);
  }
  b.anneau([0, 0, 0], R_PLACE, R_PLACE + 1.2, 0.35, COUL.ivoireF, COUL.paveLigne, 0.2, 56);
  ext(b, -5, 5, 0.03, 0.09, R_PLACE - 0.5, 200, COUL.route);
  for (let z = 28; z < 190; z += 6) ext(b, -0.12, 0.12, 0.09, 0.13, z, z + 3, COUL.ivoireF);
  // fontaine : bassin, vasque, jet figé
  b.cylindre([0, 0.05, 0], 5.2, 0.9, COUL.ivoireF, 16);
  b.cylindre([0, 0.8, 0], 4.5, 0.18, "#5B86B8", 16);
  b.cylindre([0, 0.8, 0], 0.9, 3.0, COUL.ivoire, 8);
  b.cylindre([0, 3.4, 0], 2.0, 0.5, COUL.ivoire, 12);
  b.cylindre([0, 3.9, 0], 0.4, 1.0, COUL.ivoire, 6);
  // mairie
  mairie(b, L);
  // maternité (est) : place de la façade
  maternite(b, L, MATERNITE_EXT);
  // anneau de maisons
  const N = 15;
  for (let i = 0; i < N; i++) {
    const th = ((i + 0.5) * 2 * Math.PI) / N + 0.1;
    const s = Math.sin(th);
    const c = Math.cos(th);
    if (Math.abs(Math.atan2(s, c)) < 0.34) continue; // rue du sud
    if (c < -0.55 && Math.abs(s) < 0.62) continue; // mairie, au nord
    if (s > 0.8 && Math.abs(c) < 0.5) continue; // maternité à l'est
    const R = 36 + alea(i) * 3;
    const w = 11 + alea(i + 20) * 2.5;
    const h = 10.5 + alea(i + 40) * 4.5;
    const f = maison(b, L, [R * s, 0, R * c], th + Math.PI, { w, d: 9, h, mur: COUL.facades[i % COUL.facades.length], toit: COUL.ardoise[i % 3], seed: i + 1, porteX: i % 3 === 0 ? 0 : undefined, lum: 0.26, cheminee: i % 2 === 0 });
    fenetres.push(...f.fen);
  }
  // couronne lointaine (silhouettes)
  for (let i = 0; i < 28; i++) {
    const th = ((i + 0.3) * 2 * Math.PI) / 28;
    const s = Math.sin(th);
    const c = Math.cos(th);
    if (Math.abs(Math.atan2(s, c)) < 0.12 || (c < -0.4 && Math.abs(s) < 0.7)) continue;
    const R = 70 + alea(i + 70) * 16;
    fenetres.push(...maison(b, L, [R * s, 0, R * c], th + Math.PI, { w: 14 + alea(i + 90) * 5, d: 10, h: 13 + alea(i + 110) * 8, mur: COUL.facades[(i + 2) % COUL.facades.length], toit: COUL.ardoise[(i + 1) % 3], seed: 50 + i, lum: 0.14 }).fen);
  }
  // maisons le long de la rue du sud
  for (let k = 0; k < 6; k++) {
    for (const s of [-1, 1]) {
      const z = 48 + k * 17;
      fenetres.push(...maison(b, L, [s * 9.6, 0, z], s > 0 ? -Math.PI / 2 : Math.PI / 2, { w: 12, d: 9, h: 10 + alea(k + s * 5 + 9) * 4, mur: COUL.facades[(k + (s > 0 ? 1 : 3)) % 6], toit: COUL.ardoise[k % 3], seed: 200 + k + (s > 0 ? 10 : 0), lum: 0.22 }).fen);
    }
  }
  // lampadaires, guirlandes éteintes, arbres, bancs
  const NL = 10;
  const pL: V3[] = [];
  for (let i = 0; i < NL; i++) {
    const a = (i * 2 * Math.PI) / NL + 0.2;
    const p: V3 = [Math.sin(a) * 21.2, 0.35, Math.cos(a) * 21.2];
    pL.push(p);
    lampes.push(lampadaire(b, L, p));
  }
  for (let i = 0; i < NL; i++) guirlande(b, [pL[i][0], 5.1, pL[i][2]], [pL[(i + 1) % NL][0], 5.1, pL[(i + 1) % NL][2]], 22, 1.5);
  for (let i = 0; i < NL; i += 2) guirlande(b, [pL[i][0], 5.1, pL[i][2]], [0, 3.9, 0], 20, 1.0);
  for (const a of [0.5, 1.6, 2.5, 3.5, 4.4, 5.5]) arbre(b, [Math.sin(a) * 27.5, 0, Math.cos(a) * 27.5], 3.6, i2c(a));
  for (const a of [0.9, 2.2, 3.9, 5.2]) {
    b.dans([Math.sin(a) * 16.5, 0.1, Math.cos(a) * 16.5], a + Math.PI, () => {
      ext(b, -1.6, 1.6, 0, 0.7, -0.5, 0.5, COUL.boisC);
      ext(b, -1.7, 1.7, 0.7, 0.85, -0.6, 0.6, COUL.bois);
    });
  }
  // collines et sapins lointains
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    b.boule([Math.sin(a) * 250, -4, Math.cos(a) * 250], [60 + alea(i) * 30, 26 + alea(i + 3) * 14, 60 + alea(i + 5) * 20], i % 2 ? "#1F2B50" : "#26345C", 0);
  }
  return { lampes, fenetres, lampesProches: lampes };
}
const i2c = (a: number) => (Math.floor(a * 10) % 2 ? "#6FA58E" : "#8FBFA8");

// ------------------------------------------------------------------ Salle des berceaux
export const X0 = -57.2;
export const PAS = 3.1;
export const BZ = -3.5; // z du centre des berceaux
export const H_MAT = 1.05; // dessus du matelas
export const HALL = { x0: -66, x1: 94, z0: -10, z1: 8, h: 9 };
export const PORTE = { x0: -10, x1: -5 };
export const COULOIR = { z0: 8, z1: 18 };
export const xBerceau = (i: number) => X0 + PAS * (i - 1);
/** Centre du berceau `i` (1..47), au niveau du dessus du matelas (monde). */
export const BERCEAU = (i: number): V3 => MA(xBerceau(i), H_MAT, BZ);
export const N_BEBES = 47;

function berceau(b: Batisseur, cx: number, i: number) {
  const z0 = BZ - 1.25;
  const z1 = BZ + 1.25;
  const bois = COUL.ivoire;
  const accent = [COUL.pecheC, COUL.mentheC, "#F6E3A8", "#D5D0F0"][i % 4];
  // pieds et châssis
  for (const sx of [-1, 1]) for (const z of [z0 + 0.1, z1 - 0.1]) ext(b, cx + sx * 0.78 - 0.07, cx + sx * 0.78 + 0.07, 0, 0.62, z - 0.07, z + 0.07, bois);
  ext(b, cx - 0.84, cx + 0.84, 0.62, 0.82, z0, z1, bois);
  ext(b, cx - 0.78, cx + 0.78, 0.82, H_MAT, z0 + 0.04, z1 - 0.04, "#CFE8DA");
  // barreaux latéraux et lisses
  for (const sx of [-1, 1]) {
    for (let z = z0 + 0.2; z < z1 - 0.1; z += 0.34) ext(b, cx + sx * 0.8 - 0.035, cx + sx * 0.8 + 0.035, H_MAT, 1.95, z - 0.035, z + 0.035, bois);
    ext(b, cx + sx * 0.8 - 0.06, cx + sx * 0.8 + 0.06, 1.95, 2.05, z0, z1, bois);
    ext(b, cx + sx * 0.8 - 0.06, cx + sx * 0.8 + 0.06, 1.35, 1.42, z0, z1, bois);
  }
  // tête (panneau haut, plein) et pied (panneau plus bas)
  ext(b, cx - 0.86, cx + 0.86, 0.6, 2.55, z0 - 0.06, z0 + 0.1, accent);
  ext(b, cx - 0.9, cx + 0.9, 2.55, 2.68, z0 - 0.08, z0 + 0.12, bois);
  ext(b, cx - 0.86, cx + 0.86, 0.6, 1.25, z1 - 0.1, z1 + 0.06, accent);
  ext(b, cx - 0.9, cx + 0.9, 1.25, 1.37, z1 - 0.12, z1 + 0.08, bois);
  // draps : lit fait, bordure pêche
  ext(b, cx - 0.72, cx + 0.72, H_MAT, H_MAT + 0.03, z0 + 0.1, z1 - 0.1, "#F9F3E4");
}

function mobile(b: Batisseur, L: Batisseur, cx: number, i: number) {
  const zz = BZ - 1.0;
  // potence au mur du fond, tige, trois étoiles pastel suspendues par un fil
  ext(b, cx - 0.04, cx + 0.04, 4.5, 4.58, HALL.z0, zz + 0.3, COUL.ivoireF);
  ext(b, cx - 0.04, cx + 0.04, 4.4, 4.7, zz + 0.26, zz + 0.34, COUL.ivoireF);
  const cols = ["#F8D66A", "#F2A79A", "#9ED8C0"];
  for (let k = 0; k < 3; k++) {
    const x = cx + (k - 1) * 0.5;
    const y = 3.6 - (k === 1 ? 0.28 : 0) - alea(i * 3 + k) * 0.15;
    const z = zz + 0.0 + (k === 1 ? 0.16 : 0);
    ext(b, x - 0.008, x + 0.008, y, 4.5, z - 0.008, z + 0.008, "#8C93B0");
    const e = k === 1 ? 0.26 : 0.2;
    b.boite([x, y, z], [e * 2, e * 0.5, 0.05], cols[(k + i) % 3], [0, 0, 0.785]);
    b.boite([x, y, z], [e * 2, e * 0.5, 0.05], cols[(k + i) % 3], [0, 0, 0]);
    b.boite([x, y, z], [e * 0.5, e * 2, 0.05], cols[(k + i) % 3], [0, 0, 0]);
    b.boite([x, y, z], [e * 0.5, e * 2, 0.05], cols[(k + i) % 3], [0, 0, 0.785]);
    L.boite([x, y, z + 0.03], [e * 0.8, e * 0.8, 0.02], "#FFF3C0", undefined, 1.0);
  }
}

export type DonneesMat = { veilleuses: V3[]; fenetres: V3[]; plafonniers: V3[] };
function salle(C: Batisseur, L: Batisseur, D: Batisseur): DonneesMat {
  const veilleuses: V3[] = [];
  const plafonniers: V3[] = [];
  const fen: V3[] = [];
  const { x0, x1, z0, z1, h } = HALL;
  dans2([C, L, D], MAT, 0, () => {
    // sol : linoléum menthe clair à joints, bande centrale ivoire dans l'allée
    ext(C, x0, x1, -0.2, 0, z0, COULOIR.z1, "#A9CBBF");
    for (let x = x0; x < x1; x += 4) ext(C, x, x + 0.05, 0, 0.012, z0, COULOIR.z1, "#8DB3A5");
    for (let z = z0; z < COULOIR.z1; z += 4) ext(C, x0, x1, 0, 0.012, z, z + 0.05, "#8DB3A5");
    ext(C, x0, x1, 0.012, 0.03, 0.3, 4.3, "#D9D4BE");
    // plafond (faces vers le bas)
    C.quad([x0, h, z0], [x1, h, z0], [x1, h, COULOIR.z1], [x0, h, COULOIR.z1], "#E7E0CC");
    for (let x = x0; x < x1; x += 6.2) ext(C, x, x + 0.4, h - 0.3, h, z0, COULOIR.z1, "#C9C0A4");
    // plafonniers (barres lumineuses)
    for (let x = x0 + 4; x < x1; x += 12.4) {
      ext(L, x - 2.2, x + 2.2, h - 0.12, h - 0.02, -5.2, -4.4, "#E4FFF2", 0.85);
      ext(L, x - 2.2, x + 2.2, h - 0.12, h - 0.02, 2.4, 3.2, "#E4FFF2", 0.85);
      plafonniers.push(MA(x, h - 0.2, -4.8), MA(x, h - 0.2, 2.8));
    }
    // mur du fond : bas menthe, haut ivoire, plinthe et lisse pêche, fenêtres sur la nuit
    ext(C, x0, x1, 0, 3.4, z0 - 0.5, z0, COUL.menthe);
    ext(C, x0, x1, 3.4, 3.62, z0 - 0.5, z0 + 0.12, COUL.peche);
    ext(C, x0, x1, 0, 0.35, z0, z0 + 0.1, COUL.mentheF);
    ext(C, x0, x1, 7.5, h, z0 - 0.5, z0, COUL.ivoire);
    for (let x = x0; x < x1; x += 12.4) {
      const c0 = x + 0.0;
      // pilier plein entre deux fenêtres
      ext(C, c0, c0 + 6.4, 3.62, 7.5, z0 - 0.5, z0, COUL.ivoire);
      // fenêtre : fond de nuit, cadre, croisillon, appui
      const wx0 = c0 + 6.4;
      const wx1 = c0 + 12.4;
      ext(D, wx0, wx1, 3.62, 7.5, z0 - 0.52, z0 - 0.5, "#16245A", 1.0);
      ext(C, wx0 - 0.15, wx0 + 0.15, 3.62, 7.5, z0 - 0.5, z0 + 0.1, COUL.ivoire);
      ext(C, wx1 - 0.15, wx1 + 0.15, 3.62, 7.5, z0 - 0.5, z0 + 0.1, COUL.ivoire);
      ext(C, wx0 + 2.9, wx0 + 3.1, 3.62, 7.5, z0 - 0.5, z0 + 0.1, COUL.ivoire);
      ext(C, wx0, wx1, 5.5, 5.62, z0 - 0.5, z0 + 0.1, COUL.ivoire);
      ext(C, wx0 - 0.3, wx1 + 0.3, 3.5, 3.7, z0 - 0.5, z0 + 0.5, COUL.ivoire);
    }
    // murs d'extrémité
    ext(C, x0 - 0.6, x0, 0, h, z0 - 0.5, COULOIR.z1, COUL.menthe);
    ext(C, x1, x1 + 0.6, 0, h, z0 - 0.5, COULOIR.z1, COUL.menthe);
    ext(C, x0, x1, 0, h, COULOIR.z1, COULOIR.z1 + 0.6, COUL.mentheC);
    // cloison vitrée sud (z = 8) : soubassement menthe, meneaux, linteau ; la vitre est translucide (Decor)
    const g0 = 8;
    ext(C, x0, x1, 0, 1.1, g0 - 0.15, g0 + 0.15, COUL.mentheF);
    ext(C, x0, x1, 7.2, h, g0 - 0.15, g0 + 0.15, COUL.menthe);
    ext(C, x0, x1, 1.1, 1.22, g0 - 0.2, g0 + 0.2, COUL.ivoire);
    ext(C, x0, x1, 7.1, 7.22, g0 - 0.2, g0 + 0.2, COUL.ivoire);
    for (let x = x0; x <= x1; x += 6.2) {
      if (x > PORTE.x0 - 1 && x < PORTE.x1 + 1) continue;
      ext(C, x - 0.1, x + 0.1, 1.1, 7.2, g0 - 0.18, g0 + 0.18, COUL.ivoire);
    }
    // encadrement de la porte (ouverte) : montants menthe foncé et linteau
    ext(C, PORTE.x0 - 0.3, PORTE.x0, 0, 7.2, g0 - 0.25, g0 + 0.25, COUL.mentheF);
    ext(C, PORTE.x1, PORTE.x1 + 0.3, 0, 7.2, g0 - 0.25, g0 + 0.25, COUL.mentheF);
    ext(C, PORTE.x0 - 0.3, PORTE.x1 + 0.3, 6.2, 7.2, g0 - 0.25, g0 + 0.25, COUL.mentheF);
    // couloir : mur du fond avec portes, bandeau pêche, lampes de plafond
    for (let x = x0 + 6; x < x1; x += 16) {
      ext(C, x - 1.4, x + 1.4, 0, 6.2, COULOIR.z1 - 0.1, COULOIR.z1, COUL.pecheF);
      ext(C, x - 1.1, x + 1.1, 3.4, 5.4, COULOIR.z1 - 0.14, COULOIR.z1 - 0.1, COUL.ivoire);
    }
    ext(C, x0, x1, 2.2, 2.4, COULOIR.z1 - 0.1, COULOIR.z1 + 0.02, COUL.peche);
    for (let x = x0 + 3; x < x1; x += 9.6) ext(L, x - 1.6, x + 1.6, h - 0.1, h - 0.02, 12.6, 13.4, "#FFFFFF", 0.9);
    // berceaux, mobiles, veilleuses et moniteurs au mur
    for (let i = 1; i <= N_BEBES; i++) {
      const cx = xBerceau(i);
      berceau(C, cx, i);
      mobile(C, L, cx, i);
      // veilleuse au mur (croissant de lune ambre) et moniteur à côté
      ext(C, cx - 1.38, cx - 1.0, 2.0, 2.36, z0, z0 + 0.1, COUL.ivoire);
      ext(L, cx - 1.3, cx - 1.08, 2.04, 2.32, z0 + 0.1, z0 + 0.16, COUL.ambre, 1.1);
      veilleuses.push(MA(cx - 1.19, 2.18, z0 + 0.6));
      ext(C, cx + 0.5, cx + 1.4, 2.0, 2.7, z0, z0 + 0.14, "#1B2038");
      ext(L, cx + 0.58, cx + 1.32, 2.08, 2.62, z0 + 0.14, z0 + 0.18, "#4FD6C0", 0.7);
      ext(L, cx + 0.64, cx + 0.7, 2.16, 2.54, z0 + 0.18, z0 + 0.2, "#CFFFF0", 1.0);
      for (let k = 0; k < 6; k++) ext(L, cx + 0.74 + k * 0.1, cx + 0.8 + k * 0.1, 2.3 + (k % 3 === 1 ? 0.12 : k % 3 === 2 ? -0.08 : 0), 2.4 + (k % 3 === 1 ? 0.16 : 0), z0 + 0.18, z0 + 0.21, "#CFFFF0", 1.0);
    }
    // poste des infirmières : comptoir, lampe, dossiers
    ext(C, 14, 24, 0, 1.6, 3.6, 5.0, COUL.peche);
    ext(C, 13.8, 24.2, 1.6, 1.74, 3.4, 5.2, COUL.ivoire);
    ext(L, 16, 17.2, 1.74, 2.5, 4.0, 4.6, "#FFE9B8", 1.0);
    ext(C, 19, 21.6, 1.74, 1.8, 3.8, 4.8, "#F5F1E6");
    // petits fauteuils d'attente dans le couloir
    for (let x = 30; x < 70; x += 8) {
      ext(C, x, x + 2.8, 0.5, 1.0, 14.4, 16.4, COUL.pecheF);
      ext(C, x, x + 2.8, 1.0, 2.4, 16.0, 16.4, COUL.pecheF);
    }
    // enseigne murale (fond de la plaque : Decor dessine le cadre texturé)
    // ville visible par les fenêtres : silhouettes de toits et de fenêtres allumées, clocher de la mairie
    for (let i = 0; i < 64; i++) {
      const x = x0 - 30 + i * 3.3 + alea(i) * 2;
      const z = -34 - alea(i + 11) * 40;
      const w = 6 + alea(i + 3) * 6;
      const hh = 8 + alea(i + 5) * 12;
      ext(D, x - w / 2, x + w / 2, 0, hh, z - 5, z + 5, i % 2 ? "#1C2A55" : "#16224A");
      D.boite([x, hh + 2.0, z], [w + 0.6, 4, 8.4], "#121B3C", [0, 0, 0], 1);
      if (alea(i + 8) < 0.34) ext(D, x - 0.6, x + 0.6, hh * 0.5, hh * 0.5 + 1.5, z + 5, z + 5.2, COUL.ambre, 0.95);
      if (alea(i + 18) < 0.22) ext(D, x + 1.4, x + 2.4, hh * 0.7, hh * 0.7 + 1.3, z + 5, z + 5.2, COUL.ambre, 0.95);
    }
    ext(D, x0 - 80, x1 + 80, -0.5, 0, -150, -30, "#101A3C");
    // la mairie et sa tour, très reconnaissables au loin (cadran lumineux)
    const tx = -18;
    const tz = -88;
    ext(D, tx - 6, tx + 6, 0, 36, tz - 5, tz + 5, "#2A3668");
    ext(D, tx - 10, tx + 10, 0, 14, tz - 6, tz + 6, "#232E5E");
    D.cone([tx, 36, tz], 8, 14, "#161E44", 4, Math.PI / 4);
    ext(D, tx - 3.2, tx + 3.2, 24 - 3.2, 24 + 3.2, tz + 5.0, tz + 5.2, "#FFE9B8", 1.25);
    ext(D, tx - 0.18, tx + 0.18, 24, 27, tz + 5.2, tz + 5.3, "#27345F", 1.0);
    ext(D, tx, tx + 2.1, 23.85, 24.15, tz + 5.2, tz + 5.3, "#27345F", 1.0);
  });
  void fen;
  return { veilleuses, fenetres: fen, plafonniers };
}

// ------------------------------------------------------------------ Séjour d'Odette
export const SALON = { x0: -11, x1: 11, z0: -9, z1: 9, h: 7.5 };
export const BERCEUSE_POS: V3 = [-5.6, 0, -3.4]; // local au séjour
export const FAUTEUIL_POS: V3 = [3.0, 0, 6.2];
export const TABLE_POS: V3 = [4.8, 0, -2.0];
export const CUISINIERE_POS: V3 = [8.6, 0, -7.4];
export const TASSE_POS: V3 = [-9.0, 2.15, -3.3];
export type DonneesMaison = { lampes: V3[] };
export const SPECTRE_ASSISE = 1.05; // hauteur d'assise (bassin d'un avatar) sur la bascule
/** Un fauteuil à bascule en blocs, centré sur l'origine, face à +z (le Decor le fait balancer autour de l'axe x). */
export function fauteuilBascule(b: Batisseur, c1 = "#7B4F3A", c2 = "#E88F6A") {
  for (const s of [-1, 1]) {
    // patins courbes : trois segments inclinés
    b.boite([s * 0.9, 0.12, 0.0], [0.14, 0.14, 2.4], c1);
    b.boite([s * 0.9, 0.2, 1.3], [0.14, 0.14, 0.7], c1, [0.45, 0, 0]);
    b.boite([s * 0.9, 0.2, -1.3], [0.14, 0.14, 0.7], c1, [-0.45, 0, 0]);
    b.boite([s * 0.9, 0.7, 0.9], [0.12, 1.1, 0.12], c1);
    b.boite([s * 0.9, 0.7, -0.9], [0.12, 1.1, 0.12], c1);
    b.boite([s * 0.9, 1.5, -0.9], [0.14, 1.6, 0.12], c1, [0.12, 0, 0]);
    b.boite([s * 0.9, 1.35, 0.1], [0.14, 0.12, 1.9], c1);
  }
  b.boite([0, 1.3, 0.0], [1.7, 0.2, 1.9], c2);
  b.boite([0, 2.35, -1.05], [1.7, 1.7, 0.18], c2, [0.12, 0, 0]);
  for (let x = -0.6; x <= 0.6; x += 0.3) b.boite([x, 2.35, -1.15], [0.07, 1.55, 0.06], c1, [0.12, 0, 0]);
}

function salon(C: Batisseur, L: Batisseur, D: Batisseur): DonneesMaison {
  const lampes: V3[] = [];
  const { x0, x1, z0, z1, h } = SALON;
  dans2([C, L, D], MAISON, 0, () => {
    // plancher, tapis rond menthe et pêche
    ext(C, x0, x1, -0.2, 0, z0, z1 + 4, "#8A5E45");
    for (let z = z0; z < z1 + 4; z += 1.1) ext(C, x0, x1, 0, 0.012, z, z + 0.05, "#6B4635");
    C.disque([-2.6, 0.02, 1.8], 5.4, COUL.mentheF, 28);
    C.disque([-2.6, 0.03, 1.8], 4.6, COUL.pecheC, 28);
    C.disque([-2.6, 0.04, 1.8], 3.0, COUL.menthe, 28);
    // plafond et poutres
    C.quad([x0, h, z0], [x1, h, z0], [x1, h, z1 + 4], [x0, h, z1 + 4], "#EADFC4");
    for (let z = z0 + 1; z < z1 + 4; z += 4) ext(C, x0, x1, h - 0.35, h, z, z + 0.4, COUL.boisC);
    // mur du fond (z = -9) : papier peint pêche à rayures, lambris menthe sombre, fenêtre sur la nuit
    ext(C, x0, x1, 0, 2.4, z0 - 0.5, z0, COUL.mentheF);
    ext(C, x0, x1, 2.4, 2.6, z0 - 0.5, z0 + 0.12, COUL.ivoire);
    const w0 = -3.6;
    const w1 = 3.6;
    ext(C, x0, w0, 2.6, h, z0 - 0.5, z0, COUL.peche);
    ext(C, w1, x1, 2.6, h, z0 - 0.5, z0, COUL.peche);
    ext(C, w0, w1, 2.6, 3.0, z0 - 0.5, z0, COUL.peche);
    ext(C, w0, w1, 6.4, h, z0 - 0.5, z0, COUL.peche);
    for (let x = x0 + 0.6; x < x1; x += 1.3) if (x < w0 - 0.2 || x > w1 + 0.2) ext(C, x, x + 0.09, 2.6, h, z0, z0 + 0.03, COUL.pecheF);
    ext(D, w0, w1, 3.0, 6.4, z0 - 0.52, z0 - 0.5, "#16245A");
    ext(C, w0 - 0.2, w0, 3.0, 6.4, z0 - 0.5, z0 + 0.14, COUL.ivoire);
    ext(C, w1, w1 + 0.2, 3.0, 6.4, z0 - 0.5, z0 + 0.14, COUL.ivoire);
    ext(C, w0, w1, 4.64, 4.76, z0 - 0.5, z0 + 0.14, COUL.ivoire);
    ext(C, -0.06, 0.06, 3.0, 6.4, z0 - 0.5, z0 + 0.14, COUL.ivoire);
    ext(C, w0 - 0.4, w1 + 0.4, 2.8, 3.0, z0 - 0.5, z0 + 0.6, COUL.ivoire);
    // rideaux menthe
    ext(C, w0 - 1.0, w0 + 0.1, 2.8, 6.7, z0 + 0.1, z0 + 0.35, COUL.menthe);
    ext(C, w1 - 0.1, w1 + 1.0, 2.8, 6.7, z0 + 0.1, z0 + 0.35, COUL.menthe);
    // dehors : lune et toits
    D.boule([-8, 11, z0 - 30], [4, 4, 4], "#FFF6DA", 1);
    for (let i = 0; i < 9; i++) ext(D, -22 + i * 5.4, -22 + i * 5.4 + 3.8, 0, 4 + alea(i) * 4, z0 - 26, z0 - 20, "#101A3C");
    // mur de gauche : bibliothèque et cadres ; mur de droite : porte ouverte sur le couloir lumineux
    ext(C, x0 - 0.5, x0, 0, h, z0 - 0.5, z1 + 4, COUL.peche);
    ext(C, x0, x0 + 0.1, 0, 2.4, z0, z1 + 4, COUL.mentheF);
    ext(C, x1, x1 + 0.5, 0, h, z0 - 0.5, -1.4, COUL.peche);
    ext(C, x1, x1 + 0.5, 0, h, 2.4, z1 + 4, COUL.peche);
    ext(C, x1, x1 + 0.5, 6.2, h, -1.4, 2.4, COUL.peche);
    ext(C, x1 - 0.2, x1 + 0.5, 0, 6.2, -1.7, -1.4, COUL.ivoire);
    ext(C, x1 - 0.2, x1 + 0.5, 0, 6.2, 2.4, 2.7, COUL.ivoire);
    ext(L, x1 + 0.6, x1 + 0.7, 0, 6.2, -1.4, 2.4, "#FFF3D2", 1.1);
    // bibliothèque contre le mur du fond gauche
    ext(C, x0 + 0.1, x0 + 1.5, 0, 6.2, -8.6, -3.6, COUL.boisF);
    for (let k = 0; k < 4; k++) {
      ext(C, x0 + 0.1, x0 + 1.6, 1.4 + k * 1.3, 1.5 + k * 1.3, -8.6, -3.6, COUL.boisC);
      for (let j = 0; j < 9; j++) ext(C, x0 + 0.5, x0 + 1.3, 1.5 + k * 1.3, 2.4 + k * 1.3 - (j % 3) * 0.15, -8.4 + j * 0.52, -8.4 + j * 0.52 + 0.4, ["#C96F5A", "#4F8F7A", "#D6A733", "#7A86C0", "#F2E8D2"][(j + k) % 5]);
    }
    // cadres photo sur le mur du fond : Odette jeune, bébé, famille
    const cadres: Array<[number, number, string, string]> = [[-9.2, 4.6, COUL.or, "#B8D9C9"], [-7.8, 5.7, COUL.or, "#F0C8A8"], [6.2, 4.8, COUL.or, "#F2E8D2"], [7.8, 5.8, COUL.boisF, "#A8BDE0"], [9.3, 4.5, COUL.or, "#E8B8A0"]];
    for (const [x, y, c1, c2] of cadres) {
      ext(C, x - 0.55, x + 0.55, y - 0.7, y + 0.7, z0, z0 + 0.1, c1);
      ext(C, x - 0.42, x + 0.42, y - 0.57, y + 0.57, z0 + 0.1, z0 + 0.13, c2);
      ext(C, x - 0.18, x + 0.18, y - 0.3, y + 0.1, z0 + 0.13, z0 + 0.16, "#E3BC9C");
    }
    // table de chevet, lampe, tasse
    ext(C, -10.2, -8.0, 0, 1.9, -4.4, -2.4, COUL.boisC);
    ext(C, -10.3, -7.9, 1.9, 2.05, -4.5, -2.3, COUL.bois);
    ext(C, -9.6, -8.6, 2.05, 2.3, -3.1, -2.7, COUL.marine);
    C.cylindre([-9.6, 2.05, -3.75], 0.12, 0.7, COUL.marine, 6);
    ext(L, -10.0, -9.2, 2.75, 3.7, -4.15, -3.35, "#FFE7B0", 1.15);
    ext(C, -10.1, -9.1, 3.7, 3.8, -4.25, -3.25, COUL.marine);
    lampes.push(MS(-9.6, 3.2, -3.75));
    // panier de tricot : pelotes, aiguilles, ouvrage inachevé (rayures pêche et menthe) qui pend
    ext(C, -9.2, -7.6, 0, 0.9, -1.6, 0.1, "#C99A68");
    C.boule([-8.7, 1.15, -0.9], [0.4, 0.4, 0.4], COUL.pecheF, 1);
    C.boule([-8.1, 1.1, -0.5], [0.34, 0.34, 0.34], COUL.menthe, 1);
    for (let k = 0; k < 6; k++) ext(C, -8.9, -7.9, 0.9 + k * 0.1, 1.0 + k * 0.1, -1.4 + k * 0.05, -0.5 + k * 0.05, k % 2 ? COUL.pecheC : COUL.menthe);
    C.boite([-8.4, 1.8, -0.9], [0.05, 1.5, 0.05], COUL.boisC, [0.3, 0, 0.2]);
    C.boite([-8.2, 1.8, -0.9], [0.05, 1.5, 0.05], COUL.boisC, [0.3, 0, -0.2]);
    // table à manger, deux chaises, bols
    const [tx, , tz] = TABLE_POS;
    ext(C, tx - 2.7, tx + 2.7, 1.05, 1.25, tz - 1.7, tz + 1.7, COUL.ivoire);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) ext(C, tx + sx * 2.4 - 0.15, tx + sx * 2.4 + 0.15, 0, 1.05, tz + sz * 1.45 - 0.15, tz + sz * 1.45 + 0.15, COUL.boisC);
    ext(C, tx - 2.6, tx + 2.6, 1.25, 1.27, tz - 0.3, tz + 0.3, COUL.pecheC);
    for (const sz of [-1, 1]) {
      const cz = tz + sz * 2.5;
      ext(C, tx - 0.6, tx + 0.6, 0.62, 0.74, cz - 0.6, cz + 0.6, COUL.boisC);
      for (const [a, b2] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) ext(C, tx + a * 0.5 - 0.06, tx + a * 0.5 + 0.06, 0, 0.62, cz + b2 * 0.5 - 0.06, cz + b2 * 0.5 + 0.06, COUL.boisC);
      ext(C, tx - 0.6, tx + 0.6, 0.74, 2.1, cz + sz * 0.55 - 0.06, cz + sz * 0.55 + 0.06, COUL.boisC);
    }
    // cuisinière et marmite
    const [cx, , cz] = CUISINIERE_POS;
    ext(C, cx - 1.8, cx + 1.8, 0, 2.3, cz - 1.0, cz + 1.0, COUL.ivoireF);
    ext(C, cx - 1.9, cx + 1.9, 2.3, 2.45, cz - 1.1, cz + 1.1, "#2A2438");
    C.cylindre([cx - 0.6, 2.45, cz], 0.75, 0.9, "#9AA3B8", 10);
    C.cylindre([cx + 0.9, 2.45, cz], 0.5, 0.35, "#C96F5A", 10);
    ext(L, cx - 1.1, cx - 0.2, 0.7, 1.4, cz + 1.0, cz + 1.04, "#FFB347", 0.9);
    ext(C, cx - 1.9, cx + 1.9, 3.3, 3.4, cz - 1.0, cz - 0.2, COUL.boisC);
    // fauteuil bas vide à droite, guéridon
    dans2([C], MS(...FAUTEUIL_POS), Math.PI, () => {
      ext(C, -1.3, 1.3, 0.4, 1.3, -1.2, 1.2, COUL.mentheF);
      ext(C, -1.3, 1.3, 1.3, 3.0, 0.9, 1.3, COUL.mentheF);
      for (const s of [-1, 1]) ext(C, s * 1.3 - (s > 0 ? 0 : 0.35), s * 1.3 + (s > 0 ? 0.35 : 0), 0.4, 2.0, -1.2, 1.3, COUL.menthe);
    });
  });
  return { lampes };
}
void THREE;

// ------------------------------------------------------------------ Rue des anciens
export type DonneesRue = { fenetres: V3[]; portes: V3[]; porches: Array<{ p: V3; ry: number }>; lampes: V3[] };
function rue(b: Batisseur, L: Batisseur): DonneesRue {
  const fenetres: V3[] = [];
  const portes: V3[] = [];
  const porches: Array<{ p: V3; ry: number }> = [];
  const lampes: V3[] = [];
  dans2([b, L], RUE, 0, () => {
    ext(b, -120, 120, -0.3, 0, -70, 70, COUL.sol);
    ext(b, -120, 120, 0, 0.06, -6.4, 6.4, COUL.route);
    for (let x = -118; x < 118; x += 3.4) ext(b, x, x + 1.2, 0.06, 0.09, -0.12, 0.12, COUL.ivoireF);
    for (const s of [-1, 1]) {
      ext(b, -120, 120, 0, 0.32, s > 0 ? 6.4 : -8, s > 0 ? 8 : -6.4, COUL.pave);
      ext(b, -120, 120, 0.32, 0.4, s > 0 ? 6.4 : -6.6, s > 0 ? 6.6 : -6.4, COUL.ivoire);
    }
    let x = -100;
    let i = 0;
    while (x < 100) {
      const w = 10.5 + alea(i + 3) * 3.5;
      const cx = x + w / 2;
      const base = { w, d: 9, h: 9.5 + alea(i + 6) * 3, lum: 0.62, porche: true, ouverte: true };
      const n = maison(b, L, [cx, 0, -9], 0, { ...base, mur: COUL.facades[i % 6], toit: COUL.ardoise[i % 3], seed: 600 + i, porteX: (alea(i) - 0.5) * 3, cheminee: i % 2 === 0 });
      fenetres.push(...n.fen);
      if (n.porte) portes.push(n.porte);
      if (n.porche) porches.push({ p: n.porche, ry: 0 });
      const s2 = maison(b, L, [cx + 2, 0, 9], Math.PI, { ...base, h: 9.5 + alea(i + 8) * 3, mur: COUL.facades[(i + 3) % 6], toit: COUL.ardoise[(i + 1) % 3], seed: 700 + i, porteX: (alea(i + 9) - 0.5) * 3, ouverte: i % 3 !== 1 });
      fenetres.push(...s2.fen);
      if (s2.porte) portes.push(s2.porte);
      if (s2.porche) porches.push({ p: s2.porche, ry: Math.PI });
      x += w + 0.5;
      i++;
    }
    for (const px of [-52, -30, -8, 14, 36, 58, -74, 80]) {
      lampes.push(lampadaire(b, L, [px, 0.4, -5.2]));
      lampes.push(lampadaire(b, L, [px + 9, 0.4, 5.2]));
    }
    for (let k = 0; k < 14; k++) guirlande(b, [-110 + k * 17, 5.6, -5.4], [-93 + k * 17, 5.6, 5.4], 14, 1.0);
    for (const [ax, az] of [[-20, 6.9], [24, 6.9], [-40, -6.9], [46, -6.9]] as Array<[number, number]>) arbre(b, [ax, 0.4, az], 3.4, "#6FA58E");
    // objets laissés sur la chaussée : canne tombée, chapeau, pantoufles
    b.boite([-6, 0.15, 1.5], [0.12, 0.12, 3.2], COUL.boisF, [0, 0.6, 0]);
    b.boite([-4.7, 0.15, 3.0], [0.5, 0.12, 0.12], COUL.boisF, [0, 0.3, 0]);
    b.boite([12.5, 0.12, -1.8], [1.4, 0.1, 1.4], "#5A4A6A");
    b.boite([12.5, 0.38, -1.8], [0.8, 0.4, 0.8], "#5A4A6A");
  });
  const dec = (p: V3): V3 => [p[0] + RUE[0], p[1], p[2] + RUE[2]];
  return { fenetres: fenetres.map(dec), portes: portes.map(dec), porches: porches.map((o) => ({ p: dec(o.p), ry: o.ry })), lampes: lampes.map(dec) };
}

// ------------------------------------------------------------------ Construction
export type ZonesBebes = {
  place: THREE.BufferGeometry;
  placeLum: THREE.BufferGeometry;
  mat: THREE.BufferGeometry;
  matLum: THREE.BufferGeometry;
  matDehors: THREE.BufferGeometry;
  maison: THREE.BufferGeometry;
  maisonLum: THREE.BufferGeometry;
  maisonDehors: THREE.BufferGeometry;
  rue: THREE.BufferGeometry;
  rueLum: THREE.BufferGeometry;
  donneesPlace: DonneesPlace;
  donneesMat: DonneesMat;
  donneesMaison: DonneesMaison;
  donneesRue: DonneesRue;
  bascule: THREE.BufferGeometry;
};
export function construireBebeshorloge(): ZonesBebes {
  const P = new Batisseur(false);
  const PL = new Batisseur(false);
  const dp = place(P, PL);
  const C = new Batisseur(true);
  const CL = new Batisseur(false);
  const CD = new Batisseur(false);
  const dm = salle(C, CL, CD);
  const S = new Batisseur(true);
  const SL = new Batisseur(false);
  const SD = new Batisseur(false);
  const ds = salon(S, SL, SD);
  const R = new Batisseur(false);
  const RL = new Batisseur(false);
  const dr = rue(R, RL);
  const F = new Batisseur(true);
  fauteuilBascule(F);
  return {
    place: P.construire(), placeLum: PL.construire(),
    mat: C.construire(), matLum: CL.construire(), matDehors: CD.construire(),
    maison: S.construire(), maisonLum: SL.construire(), maisonDehors: SD.construire(),
    rue: R.construire(), rueLum: RL.construire(),
    donneesPlace: dp, donneesMat: dm, donneesMaison: ds, donneesRue: dr, bascule: F.construire(),
  };
}

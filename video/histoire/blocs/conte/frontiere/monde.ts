/**
 * « Règle n°6 » — la géométrie du monde (sans React). Une ville coupée en deux par une frontière lumineuse qui court le long de l'axe z (la ligne est à x = 0 puis recule vers l'est).
 * CÔTÉ ROUGE (x < 0, ouest) : sol calciné aux fissures de braise, maisons de brique noircie à toits de tuiles sombres, cheminées, arbres morts, collines de cendre rougeoyantes.
 * CÔTÉ BLEU (x > 0, est) : neige, chalets aux toits enneigés et glaçons, igloo-maisons, sapins givrés, congères, pics glacés au loin.
 * Au centre : la porte-horloge (arche à cadran) au nord (z = -48), les bornes peintes laissées à x = 0, le panneau de la règle, le balcon du narrateur (maison rouge, z = 0)
 * et le porche de grand-mère (maison bleue, z = 0). Les maisons existent en trois rangs ; le souvenir (incendie d'il y a trente ans) montre les maisons rouges des deux côtés (« miroir »),
 * puis la vague de givre fait apparaître, rang par rang, les maisons bleues.
 * Repère : x vers l'est, z vers le sud, y vers le haut ; un bâtiment « de face » regarde +z à lacet 0. Caméra principale : regarde vers le nord (-z) → rouge à gauche, bleu à droite.
 */
import * as THREE from "three";
import { Batisseur, type V3, versMonde } from "../../geo";
import { alea } from "../../maths";

export const PI = Math.PI;
export const FACADE = 17;
/** Porche de grand-mère et balcon du narrateur. */
export const PORCHE = { x: 14.6, haut: 0.6 };
export const BALCON = { x: -15.2, y: 4.95, z: 0 };
/** La porte-horloge. */
export const PORTE = { z: -48, cadran: [0, 17.4, -46.3] as V3, r: 3.3 };
export const LIGNE_Z = 300;
/** Panneau de la règle : centre, taille (face au sud). */
export const PANNEAU = { x: -4.2, y: 3.7, z: 12.2, w: 7.2, h: 4.5 };

export type Flamme = { p: V3; s: number; id: number; rang: number; cote: -1 | 1 };
export type Geo = { ext: THREE.BufferGeometry; lum: THREE.BufferGeometry };
export type Monde = {
  /** [rang 0, rang 1, rang 2] */
  rouge: Geo[];
  bleu: Geo[];
  /** les maisons rouges recopiées à l'est (souvenir) */
  miroir: Geo[];
  commun: Geo;
  flammes: Flamme[];
  fumees: V3[];
  fissures: Array<{ p: V3; s: V3; r: number }>;
  cristaux: Array<{ p: V3; h: number; r: number; s: number }>;
  rayon: number;
};

const MURS_R = ["#7A3A2A", "#5C2E24", "#8A5030", "#6A3A34", "#4A2A26", "#8E4A2E"];
const TOITS_R = ["#2A1C1C", "#34201C", "#241818", "#3C2420"];
const MURS_B = ["#C9B49A", "#9FB4CC", "#E8DCC8", "#8AA6C6", "#D6C4A8", "#B7C8DE"];
const pick = <T,>(l: T[], i: number) => l[Math.floor(alea(i * 7.31) * l.length) % l.length];

type Bati = { b: Batisseur; l: Batisseur };
/** Position monde d'un point local d'une maison (centre x, z, lacet ry). */
const mondeDe = (x: number, z: number, ry: number, p: V3): V3 => versMonde([x, 0, z], ry, p);

/** Maison de brique noircie : toit de tuiles sombres troué, façade roussie, fenêtres de braise. Pousse les positions de flammes. */
function maisonRouge(B: Bati, x: number, z: number, ry: number, w: number, d: number, h: number, i: number, rang: number, fl: Flamme[] | null, fum: V3[] | null, cote: -1 | 1, special = false) {
  const { b, l } = B;
  const mur = pick(MURS_R, i);
  const toit = pick(TOITS_R, i + 3);
  const rh = 2.8 + alea(i * 3.3) * 1.6;
  const nf = Math.max(2, Math.round(h / 3.4));
  b.dans([x, 0, z], ry, () =>
    l.dans([x, 0, z], ry, () => {
      b.boite([0, h / 2, 0], [w, h, d], mur);
      b.boite([0, 0.45, 0.05], [w + 0.3, 0.9, d + 0.1], "#2E1C18");
      for (let f = 1; f < nf; f++) b.boite([0, (h * f) / nf, 0.05], [w + 0.2, 0.18, d + 0.1], "#3A2420");
      b.pignon([0, h, 0], w + 1.0, rh, d + 1.0, toit);
      b.pignon([0, h, d / 2 + 0.52], w + 0.05, rh * 0.84, 0.1, mur);
      // toit éventré : chevrons noircis qui percent
      if (alea(i * 5.5) > 0.35) {
        for (let k = 0; k < 3; k++) b.boite([-w * 0.25 + k * w * 0.22, h + rh * 0.55, 0.3], [0.3, rh * 0.9, 0.3], "#120A08", [0.0, 0.0, -0.5 + k * 0.5]);
        l.boite([0, h + rh * 0.35, 0.1], [w * 0.4, 0.5, d * 0.5], "#FF7A24");
      }
      // suie sur la façade
      for (let k = 0; k < 3; k++) b.boite([(alea(i * 9 + k) - 0.5) * w * 0.8, h * 0.78, d / 2 + 0.07], [1.6 + alea(k + i) * 1.4, h * 0.34, 0.06], "#160E0C");
      // cheminée
      b.boite([w * 0.27, h + rh * 0.9, -d * 0.2], [1.1, 2.4, 1.1], "#3A2420");
      b.boite([w * 0.27, h + rh * 0.9 + 1.3, -d * 0.2], [1.35, 0.28, 1.35], "#241614");
      if (fum) fum.push(mondeDe(x, z, ry, [w * 0.27, h + rh * 0.9 + 1.6, -d * 0.2]));
      // porte et fenêtres de braise
      const porteX = i % 2 ? -w * 0.2 : w * 0.2;
      b.boite([porteX, 1.6, d / 2 + 0.05], [2.0, 3.2, 0.18], "#1E1210");
      b.boite([porteX, 3.3, d / 2 + 0.06], [2.5, 0.24, 0.22], "#2E1C18");
      const ncol = w > 9 ? 3 : 2;
      for (let f = 0; f < nf; f++) {
        for (let c = 0; c < ncol; c++) {
          const wx = (c - (ncol - 1) / 2) * (w / ncol) * 0.9;
          const wy = 2.0 + f * (h / nf) + 0.7;
          if (f === 0 && Math.abs(wx - porteX) < 2.0) continue;
          if (wy > h - 0.9) continue;
          b.boite([wx, wy, d / 2 + 0.03], [1.7, 2.2, 0.12], "#1A0F0C");
          const allume = alea(i * 13.7 + f * 5.1 + c * 2.3) < 0.7;
          if (allume) l.boite([wx, wy, d / 2 + 0.1], [1.25, 1.75, 0.06], alea(i + f + c) > 0.5 ? "#FF8A2C" : "#FFB040");
          else b.boite([wx, wy, d / 2 + 0.1], [1.25, 1.75, 0.06], "#0E0807");
          b.boite([wx - 1.0, wy, d / 2 + 0.1], [0.44, 2.0, 0.1], "#2A1612");
          b.boite([wx + 1.0, wy, d / 2 + 0.1], [0.44, 2.0, 0.1], "#2A1612");
        }
      }
      void special;
    }),
  );
  // flammes : une sur le toit, une à la façade (les maisons de rang 0 et 1 seulement)
  if (fl && rang < 2) {
    const id = Math.round(i);
    fl.push({ p: mondeDe(x, z, ry, [w * 0.1, h + rh * 0.6, 0.2]), s: 4.8 + alea(i) * 1.6, id, rang, cote });
    fl.push({ p: mondeDe(x, z, ry, [-w * 0.28, h * 0.7, d / 2 + 0.5]), s: 3.4, id: id + 1000, rang, cote });
    fl.push({ p: mondeDe(x, z, ry, [w * 0.32, 1.2, d / 2 + 1.2]), s: 2.4, id: id + 2000, rang, cote });
  }
}

/** Chalet aux murs de bois pâle, toit couvert d'une épaisse couche de neige, glaçons, fenêtres chaudes. */
function chalet(B: Bati, x: number, z: number, ry: number, w: number, d: number, h: number, i: number, sansFenetre = false) {
  const { b, l } = B;
  const mur = pick(MURS_B, i);
  const rh = 2.6 + alea(i * 3.3) * 1.4;
  b.dans([x, 0, z], ry, () =>
    l.dans([x, 0, z], ry, () => {
      b.boite([0, h / 2, 0], [w, h, d], mur);
      b.boite([0, 0.45, 0.05], [w + 0.3, 0.9, d + 0.1], "#8A9DB8");
      for (let k = 0; k < Math.floor(h / 0.9); k++) b.boite([0, 1.2 + k * 0.9, d / 2 + 0.03], [w, 0.07, 0.04], "#6B7E9A");
      b.pignon([0, h, 0], w + 1.2, rh, d + 1.2, "#4A5A7C");
      b.pignon([0, h + 0.3, 0], w + 1.4, rh * 0.98, d + 1.4, "#F4FAFF");
      b.pignon([0, h, d / 2 + 0.62], w + 0.1, rh * 0.84, 0.1, mur);
      // glaçons sous l'avant-toit
      for (let k = 0; k < 9; k++) b.boite([(k / 8 - 0.5) * (w + 0.4), h - 0.45 - (k % 3) * 0.25, d / 2 + 0.55], [0.14, 0.7 + (k % 3) * 0.5, 0.14], "#CFEFFF");
      // cheminée enneigée (sans fumée)
      b.boite([w * 0.27, h + rh * 0.85, -d * 0.2], [1.1, 2.2, 1.1], "#6B7E9A");
      b.boite([w * 0.27, h + rh * 0.85 + 1.2, -d * 0.2], [1.4, 0.4, 1.4], "#F4FAFF");
      const porteX = i % 2 ? -w * 0.2 : w * 0.2;
      b.boite([porteX, 1.6, d / 2 + 0.05], [2.0, 3.2, 0.18], "#5A4A66");
      b.boite([porteX, 3.4, d / 2 + 0.08], [2.4, 0.5, 0.4], "#F4FAFF");
      l.boite([porteX, 4.2, d / 2 + 0.4], [0.5, 0.55, 0.5], "#FFD890");
      const ncol = w > 9 ? 3 : 2;
      const nf = Math.max(2, Math.round(h / 3.4));
      for (let f = 0; f < nf; f++) {
        for (let c = 0; c < ncol; c++) {
          const wx = (c - (ncol - 1) / 2) * (w / ncol) * 0.9;
          const wy = 2.0 + f * (h / nf) + 0.7;
          if (f === 0 && Math.abs(wx - porteX) < 2.0) continue;
          if (wy > h - 0.9) continue;
          if (sansFenetre && f === 0) continue;
          b.boite([wx, wy, d / 2 + 0.03], [1.7, 2.2, 0.12], "#F4FAFF");
          if (alea(i * 13.7 + f * 5.1 + c * 2.3) < 0.75) l.boite([wx, wy, d / 2 + 0.1], [1.25, 1.75, 0.06], "#FFE2A0");
          else b.boite([wx, wy, d / 2 + 0.1], [1.25, 1.75, 0.06], "#7AA6D6");
          b.boite([wx, wy + 1.28, d / 2 + 0.16], [1.9, 0.3, 0.3], "#F4FAFF");
        }
      }
    }),
  );
}
/** Igloo-maison : dôme de glace, tunnel d'entrée, fenêtre ronde chaude. */
function igloo(B: Bati, x: number, z: number, ry: number, r: number, i: number) {
  const { b, l } = B;
  b.dans([x, 0, z], ry, () =>
    l.dans([x, 0, z], ry, () => {
      b.boule([0, 0.5, 0], [r, r * 0.8, r], "#E4F2FF", 1);
      b.boule([0, 0.5, 0], [r * 1.02, r * 0.72, r * 1.02], "#CFE6F8", 0);
      for (let k = 0; k < 6; k++) b.boite([0, 0.4 + k * 0.5, r * 0.55 + Math.sin(k) * 0.1], [r * 1.6 - k * 0.2, 0.06, r * 0.9], "#B8D4EC", [0.0, k * 0.4, 0.0]);
      b.boite([0, 1.2, r * 0.95], [2.4, 2.4, 2.2], "#EAF6FF");
      b.boite([0, 1.0, r * 1.62], [1.5, 1.8, 0.2], "#2A3A66");
      l.boite([r * 0.15, r * 0.7, r * 0.9], [0.9, 0.9, 0.3], "#FFDC96");
      // lanterne de glace
      l.boite([-1.9, 0.9, r * 1.4], [0.45, 0.6, 0.45], "#BFE8FF");
    }),
  );
}
/** Sapin givré. */
function sapin(b: Batisseur, x: number, z: number, h: number, i: number) {
  b.cylindre([x, 0, z], 0.35, h * 0.3, "#5A4A44", 6);
  for (let k = 0; k < 4; k++) {
    const y = h * (0.2 + k * 0.2);
    const r = h * (0.34 - k * 0.07);
    b.cone([x, y, z], r, h * 0.3, k % 2 ? "#3A6A7A" : "#2E5A6E", 6, i + k);
    b.cone([x, y + h * 0.08, z], r * 0.82, h * 0.22, "#F4FAFF", 6, i + k);
  }
}
/** Arbre mort calciné. */
function arbreMort(b: Batisseur, x: number, z: number, h: number, i: number) {
  b.cylindre([x, 0, z], 0.4, h, "#150C0A", 5, 0.2);
  for (let k = 0; k < 4; k++) {
    const a = alea(i * 4 + k) * PI * 2;
    b.boite([x + Math.cos(a) * h * 0.16, h * (0.55 + k * 0.1), z + Math.sin(a) * h * 0.16], [0.18, h * 0.38, 0.18], "#150C0A", [Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9]);
  }
}

export function construireMonde(): Monde {
  const mk = () => ({ b: new Batisseur(false), l: new Batisseur(false) });
  const R = [mk(), mk(), mk()];
  const Bl = [mk(), mk(), mk()];
  const Mi = [mk(), mk(), mk()];
  const C = mk();
  const flammes: Flamme[] = [];
  const fumees: V3[] = [];
  const fissures: Monde["fissures"] = [];
  const cristaux: Monde["cristaux"] = [];

  // ---- rang 0 (x = ±21, façades à x = ±17), rang 1 (x = ±38), rang 2 (anneau lointain)
  let n = 0;
  const ZS = [-100, -80, -60, -40, -20, 0, 20, 40, 60, 80, 100, 120];
  for (const z of ZS) {
    const special = z === 0;
    const gabarit = (k: number) => ({ w: 11 + alea(k * 3) * 3, d: 8, h: 8 + alea(k * 5) * 3 });
    // côté rouge, rang 0
    n++;
    const g = gabarit(n);
    const zz = z + (special ? 0 : (alea(n) - 0.5) * 4);
    maisonRouge(R[0], -21, zz, PI / 2, special ? 14 : g.w, g.d, special ? 9.5 : g.h, n, 0, flammes, fumees, -1, special);
    maisonRouge(Mi[0], 21, zz, -PI / 2, special ? 14 : g.w, g.d, special ? 9.5 : g.h, n, 0, null, null, 1);
    // côté bleu, rang 0 : chalet ou igloo ; grand-mère : chalet à porche
    n++;
    const g2 = gabarit(n);
    if (special) chalet(Bl[0], 21, 0, -PI / 2, 14, 8, 8.5, n, true);
    else if (n % 3 === 0) igloo(Bl[0], 21, z + (alea(n) - 0.5) * 3, -PI / 2, 5.2 + alea(n) * 1.4, n);
    else chalet(Bl[0], 21, z + (alea(n) - 0.5) * 4, -PI / 2, g2.w, g2.d, g2.h, n);
    // rang 1
    n++;
    const g3 = gabarit(n);
    maisonRouge(R[1], -38, z + 10 + (alea(n) - 0.5) * 3, PI / 2, g3.w + 1, g3.d + 2, g3.h + 2, n, 1, flammes, fumees, -1);
    maisonRouge(Mi[1], 38, z + 10 + (alea(n) - 0.5) * 3, -PI / 2, g3.w + 1, g3.d + 2, g3.h + 2, n, 1, null, null, 1);
    n++;
    const g4 = gabarit(n);
    if (n % 3 === 1) igloo(Bl[1], 38, z + 10, -PI / 2, 6.5, n);
    else chalet(Bl[1], 38, z + 10 + (alea(n) - 0.5) * 3, -PI / 2, g4.w + 1, g4.d + 2, g4.h + 2, n);
  }
  // rang 2 : maisons lointaines
  for (let k = 0; k < 40; k++) {
    const z = -180 + alea(k * 3) * 360;
    const x = 62 + alea(k * 7) * 70;
    const w = 11 + alea(k * 5) * 5;
    const h = 9 + alea(k * 9) * 7;
    n++;
    maisonRouge(R[2], -x, z, PI / 2 + (alea(k) - 0.5) * 0.5, w, 9, h, n, 2, null, null, -1);
    maisonRouge(Mi[2], x, z, -PI / 2 + (alea(k) - 0.5) * 0.5, w, 9, h, n, 2, null, null, 1);
    if (k % 2) igloo(Bl[2], x, z, -PI / 2, 6.5, n);
    else chalet(Bl[2], x, z + 5, -PI / 2, w, 9, h, n + 1);
  }

  // ---- sapins et arbres morts, congères, trous de braise
  for (let k = 0; k < 90; k++) {
    const x = 26 + alea(k * 3) * 120;
    const z = -190 + alea(k * 5) * 380;
    if (Math.abs(z) < 7 && x < 34) continue;
    sapin(Bl[k % 3 === 0 ? 1 : 0].b, x, z, 7 + alea(k * 9) * 5, k);
  }
  for (let k = 0; k < 70; k++) {
    const x = -(24 + alea(k * 4) * 120);
    const z = -190 + alea(k * 6) * 380;
    if (Math.abs(z) < 7 && x > -34) continue;
    arbreMort(R[k % 3 === 0 ? 1 : 0].b, x, z, 6 + alea(k * 8) * 6, k);
  }
  for (let k = 0; k < 60; k++) {
    const x = 6 + alea(k * 7) * 150;
    const z = -190 + alea(k * 3) * 380;
    Bl[0].b.boule([x, 0.1, z], [2.4 + alea(k) * 3.2, 0.9 + alea(k + 9) * 1.1, 2.2 + alea(k + 3) * 3], "#F4FAFF", 0);
  }
  // pics glacés à l'est, collines de cendre rougeoyantes à l'ouest
  for (let k = 0; k < 22; k++) {
    const x = 170 + alea(k * 3) * 130;
    const z = -240 + (k / 22) * 480 + alea(k) * 14;
    const h = 60 + alea(k * 5) * 70;
    C.b.cone([x, 0, z], 38 + alea(k * 7) * 30, h, k % 2 ? "#DCEBFA" : "#BFD4EC", 5, alea(k));
    C.b.cone([x, h * 0.55, z], (38 + alea(k * 7) * 30) * 0.45, h * 0.46, "#F6FBFF", 5, alea(k));
    const x2 = -(170 + alea(k * 4) * 130);
    const h2 = 40 + alea(k * 6) * 50;
    C.b.cone([x2, 0, z + 6], 44 + alea(k * 8) * 30, h2, "#2A1612", 5, alea(k + 1));
    C.l.cone([x2, h2 * 0.62, z + 6], (44 + alea(k * 8) * 30) * 0.4, h2 * 0.4, k % 3 ? "#FF6A1C" : "#FFA030", 5, alea(k + 1));
  }

  // ---- fissures de braise (visibles quand la ligne a reculé) et cristaux de glace près de la ligne
  for (let k = 0; k < 90; k++) {
    fissures.push({ p: [alea(k * 3) * 14, 0.05, -150 + alea(k * 7) * 300], s: [0.18 + alea(k) * 0.2, 0.05, 1.6 + alea(k + 4) * 3.5], r: (alea(k * 5) - 0.5) * 1.2 });
  }
  for (let k = 0; k < 70; k++) {
    cristaux.push({ p: [0.8 + alea(k * 11) * 16, 0, -120 + alea(k * 7) * 240], h: 0.8 + alea(k * 3) * 2.6, r: 0.25 + alea(k) * 0.4, s: alea(k * 13) });
  }

  // ---- bornes peintes à x = 0 (restent dans la zone brûlée quand la ligne recule), lampadaires
  for (let k = -14; k <= 14; k++) {
    const z = k * 10;
    C.b.boite([0, 0.5, z], [0.5, 1.0, 0.5], "#F2EDE4");
    C.b.boite([0, 0.9, z], [0.52, 0.2, 0.52], "#C8381C");
    C.l.boite([0, 1.15, z], [0.22, 0.14, 0.22], "#FF7A30");
  }
  for (const z of [-90, -70, -50, -30, -10, 10, 30, 50, 70, 90]) {
    for (const s of [-1, 1] as const) {
      const x = s * 12.5;
      C.b.cylindre([x, 0, z], 0.16, 6.0, s < 0 ? "#2A1A16" : "#5A6C8C", 6);
      C.b.boite([x, 6.1, z], [0.8, 0.14, 0.8], s < 0 ? "#2A1A16" : "#5A6C8C");
      C.l.boite([x, 6.5, z], [0.55, 0.6, 0.55], s < 0 ? "#FF8A34" : "#BFEFFF");
    }
  }

  // ---- la porte-horloge (arche à cadran) au nord
  {
    const z = PORTE.z;
    const piliers: Array<[number, string]> = [[-10.5, "#6A3226"], [10.5, "#9FB8D6"]];
    for (const [x, c] of piliers) {
      C.b.boite([x, 6.5, z], [3.2, 13, 3.6], c);
      C.b.boite([x, 0.6, z], [3.8, 1.2, 4.2], x < 0 ? "#2E1C18" : "#7A92B2");
      C.b.boite([x, 13.2, z], [3.8, 0.5, 4.2], x < 0 ? "#2E1C18" : "#F4FAFF");
    }
    C.b.boite([-5.5, 12.2, z], [11, 2.4, 3.2], "#6A3226");
    C.b.boite([5.5, 12.2, z], [11, 2.4, 3.2], "#9FB8D6");
    C.b.boite([0, 13.7, z], [23.5, 0.6, 3.8], "#2A2A40");
    // fronton et clocheton
    C.b.boite([0, 15.5, z - 0.4], [8.4, 4.4, 2.6], "#E4DED2");
    C.b.pignon([0, 17.7, z - 0.4], 9.4, 3.2, 3.0, "#3A3A58");
    C.b.boite([0, PORTE.cadran[1], PORTE.cadran[2] - 0.4], [PORTE.r * 2 + 0.7, PORTE.r * 2 + 0.7, 0.3], "#E0A030");
    C.l.boite([-10.5, 11.4, z + 1.95], [0.7, 0.7, 0.3], "#FF7A30");
    C.l.boite([10.5, 11.4, z + 1.95], [0.7, 0.7, 0.3], "#9FE0FF");
  }

  // ---- le balcon du narrateur (rouge) et le porche de grand-mère (bleu)
  {
    const { b, l } = R[0];
    b.boite([BALCON.x - 0.1, BALCON.y - 0.15, 0], [3.2, 0.3, 8.2], "#3A2420");
    for (const sz of [-3.9, 3.9]) b.boite([BALCON.x - 0.1, BALCON.y + 0.7, sz], [3.2, 0.12, 0.12], "#1E1210");
    b.boite([BALCON.x + 1.45, BALCON.y + 0.65, 0], [0.12, 1.3, 8.2], "#1E1210");
    for (let k = 0; k < 9; k++) b.boite([BALCON.x + 1.45, BALCON.y + 0.65, -3.9 + k * 0.97], [0.14, 1.3, 0.14], "#1E1210");
    for (const sz of [-3.7, 3.7]) b.boite([BALCON.x + 1.2, BALCON.y / 2 - 0.1, sz], [0.3, BALCON.y - 0.3, 0.3], "#2A1A16");
    l.boite([BALCON.x - 1.0, BALCON.y + 0.2, 3.5], [0.4, 0.5, 0.4], "#FFA040");
    // pot calciné et chaise
    b.boite([BALCON.x - 0.8, BALCON.y + 0.25, -3.0], [0.8, 0.5, 0.8], "#3A2420");
    b.boite([BALCON.x - 0.8, BALCON.y + 0.85, -3.0], [0.3, 0.7, 0.3], "#150C0A");
    // fenêtre ouverte, derrière le narrateur
    l.boite([BALCON.x - 2.1, BALCON.y + 1.6, -1.8], [0.1, 1.8, 1.6], "#FF9A3A");
  }
  {
    const { b, l } = Bl[0];
    const x = PORCHE.x;
    b.boite([x + 0.4, 0.3, 0], [4.2, 0.6, 8.2], "#8A6E52");
    b.boite([x + 0.4, 0.62, 0], [4.2, 0.08, 8.2], "#C8B290");
    for (const sz of [-3.9, 3.9]) b.boite([x - 1.6, 2.3, sz], [0.3, 3.4, 0.3], "#6A5240");
    b.boite([x - 0.6, 4.2, 0], [4.0, 0.3, 8.4], "#F4FAFF");
    b.boite([x - 0.6, 3.95, 0], [3.8, 0.3, 8.2], "#4A5A7C");
    // glaçons du porche
    for (let k = 0; k < 14; k++) if (-3.8 + k * 0.58 < -1.9 || -3.8 + k * 0.58 > 2.9) b.boite([x - 2.5, 3.55 - (k % 3) * 0.08, -3.8 + k * 0.58], [0.14, 0.5 + (k % 3) * 0.16, 0.14], "#CFEFFF");
    // fauteuil à bascule (bois et laine bleue)
    const cx = x - 0.4;
    b.boite([cx, 1.1, 0.5], [1.7, 0.14, 1.7], "#8A5A3A");
    b.boite([cx + 0.78, 1.8, 0.5], [0.14, 1.5, 1.7], "#8A5A3A");
    for (const sz of [-0.7, 0.7]) {
      b.boite([cx, 0.75, 0.5 + sz], [1.7, 0.1, 0.16], "#6A4128");
      b.boite([cx - 0.7, 0.9, 0.5 + sz], [0.14, 0.6, 0.14], "#6A4128");
      b.boite([cx + 0.7, 0.9, 0.5 + sz], [0.14, 0.6, 0.14], "#6A4128");
    }
    b.boite([cx + 0.6, 1.25, 0.5], [0.5, 0.26, 1.6], "#7FB0E8");
    // panier de pelotes
    b.boite([cx - 0.2, 0.85, -1.4], [0.9, 0.5, 0.9], "#A8845A");
    for (let k = 0; k < 4; k++) b.boite([cx - 0.4 + (k % 2) * 0.4, 1.2, -1.6 + (k > 1 ? 0.4 : 0)], [0.34, 0.34, 0.34], ["#7FB0E8", "#FFFFFF", "#B8D8F8", "#5C8CD6"][k]);
    l.boite([x - 1.6, 3.2, 3.9], [0.1, 0.1, 0.1], "#FFD890");
    void l;
  }

  // ---- le panneau de la règle (planche dessinée dans Decor) : deux poteaux et un toit, sur le côté rouge, face au sud
  for (const dx of [-3.9, 3.9]) C.b.boite([PANNEAU.x + dx, 3.1, PANNEAU.z - 0.1], [0.3, 6.2, 0.3], "#2A1A16");
  C.b.boite([PANNEAU.x, 6.3, PANNEAU.z - 0.1], [8.6, 0.3, 0.9], "#2A1A16");
  C.b.boite([PANNEAU.x, PANNEAU.y, PANNEAU.z - 0.14], [PANNEAU.w + 0.4, PANNEAU.h + 0.4, 0.14], "#2A1A16");

  const fin = (m: { b: Batisseur; l: Batisseur }): Geo => ({ ext: m.b.construire(), lum: m.l.construire() });
  return { rouge: R.map(fin), bleu: Bl.map(fin), miroir: Mi.map(fin), commun: fin(C), flammes, fumees, fissures, cristaux, rayon: 0 };
}

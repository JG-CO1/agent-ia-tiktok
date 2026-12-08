/**
 * « Allo doudou » — la géométrie du monde (sans React).
 * LA VILLE : place centrale ronde (rayon 17) pavée de couleurs, au centre de laquelle tout le monde danse ; la MAIRIE au nord (z ≈ -28) avec sa tour à horloge (cadran à 17 h 17,
 * cloche dans le beffroi) ; la boulangerie à l'ouest, la maison de Théo à l'est (fenêtre éclairée), des maisons pastel en couronne, des rues, des arbres, des guirlandes de fanions,
 * des lampadaires. Le banc de Théo est au sud de la place (x = -5, z = 9,5), tourné vers le SUD : Théo tourne le dos aux danseurs, qui dansent face au NORD (la mairie).
 * Repère : x vers l'est, z vers le sud, y vers le haut ; un bâtiment « de face » regarde +z (le sud) à lacet 0.
 * QUATRE DIORAMAS éloignés (intérieurs) : la chambre de Théo (x = 400, z = 0), le bureau du maire (x = 400, z = 100), le hall de la mairie (x = 400, z = 200),
 * la cuisine du souvenir (z = -900, lumière dorée).
 */
import * as THREE from "three";
import { Batisseur, type V3 } from "../../geo";
import { alea } from "../../maths";

export const PI = Math.PI;
export const R_PLACE = 17;
export const CADRAN = { p: [0, 14.2, -22.14] as V3, r: 2.9 };
export const CLOCHE_P: V3 = [0, 24.7, -26.1];
export const BANC: V3 = [-5, 0, 9.5];
export const H_BANC = 0.62;
/** Façade de la maison de Théo (est) et position de sa fenêtre éclairée. */
export const MAISON_THEO = { p: [28.5, 0, 3.5] as V3, fenetre: [27.55, 7.4, 3.5] as V3 };
export const BOULANGERIE = { p: [-28.5, 0, -1.5] as V3 };

export const CH: V3 = [400, 0, 0];
export const BU: V3 = [400, 0, 100];
export const HA: V3 = [400, 0, 200];
export const CU: V3 = [0, 0, -900];
const loc = (O: V3) => (x: number, y: number, z: number): V3 => [O[0] + x, y, O[2] + z];
export const ch = loc(CH);
export const bu = loc(BU);
export const ha = loc(HA);
export const cu = loc(CU);

export type Lieu = "place" | "chambre" | "bureau" | "hall" | "cuisine";
export const lieuDe = (c: V3): Lieu => (c[0] > 300 ? (c[2] < 50 ? "chambre" : c[2] < 150 ? "bureau" : "hall") : c[2] < -600 ? "cuisine" : "place");

/** Éléments des intérieurs repris par le décor et les plans. */
export const TIROIR = { p: ch(4.2, 0.66, -2.0) as V3, ouvertureMax: 1.25 };
export const BUREAU_DESSUS = 1.18;
export const LETTRE_P: V3 = bu(0.1, BUREAU_DESSUS + 0.035, 0.95);
export const HORLOGE_HALL = { p: ha(0, 5.0, -5.6) as V3, r: 1.9 };
export const CUISINE_DANSE: V3 = cu(0, 0, 1.4);

// ------------------------------------------------------------------ Palettes
const MURS = ["#F6A5A0", "#F7CE72", "#8FD9BE", "#8EC6F2", "#F4B07C", "#C9A8EA", "#F4E8A4", "#FFB8CE"];
const TOITS = ["#C65A3A", "#B84A4A", "#2E7E8A", "#D9783A", "#7A4A9A", "#3A6AA8"];
const pick = <T,>(l: T[], i: number) => l[Math.floor(alea(i * 7.31) * l.length) % l.length];

type Bati = { b: Batisseur; l: Batisseur };

// ------------------------------------------------------------------ Maisons
/** Une maison (façade vers +z locale). `lit` : proportion de fenêtres éclairées. */
function maison(B: Bati, x: number, z: number, ry: number, w: number, d: number, h: number, i: number, lit = 0.6, murForce?: string) {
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
          if (allume) l.boite([wx, wy, d / 2 + 0.1], [1.2, 1.7, 0.06], "#FFD58C");
          else b.boite([wx, wy, d / 2 + 0.1], [1.2, 1.7, 0.06], "#5A7AA8");
          b.boite([wx, wy, d / 2 + 0.16], [1.26, 0.09, 0.06], "#FFF8EC");
          b.boite([wx - 1.0, wy, d / 2 + 0.1], [0.46, 2.0, 0.1], pick(["#2E7E8A", "#B8402C", "#E0A030"], i + c));
          b.boite([wx + 1.0, wy, d / 2 + 0.1], [0.46, 2.0, 0.1], pick(["#2E7E8A", "#B8402C", "#E0A030"], i + c));
          // jardinière fleurie
          b.boite([wx, wy - 1.2, d / 2 + 0.3], [1.6, 0.4, 0.5], "#8A4E32");
          for (let k = 0; k < 4; k++) b.boite([wx - 0.6 + k * 0.4, wy - 0.9, d / 2 + 0.3], [0.3, 0.3, 0.3], ["#FF5A7A", "#FFD84A", "#FFFFFF", "#FF8A3A"][(k + i) % 4]);
        }
      }
    }),
  );
}

function arbre(b: Batisseur, x: number, z: number, h: number, i: number) {
  b.cylindre([x, 0, z], 0.38, h * 0.55, "#7A4E2C", 6);
  const c = pick(["#5FBF5F", "#7ACB5A", "#4AA86A", "#F08AA8", "#8ACB70"], i);
  b.boule([x, h * 0.7, z], [h * 0.42, h * 0.38, h * 0.42], c, 0);
  b.boule([x + h * 0.14, h * 0.95, z - h * 0.05], [h * 0.3, h * 0.28, h * 0.3], c, 0);
}

function lampadaire(B: Bati, x: number, z: number, h = 6.2) {
  const { b, l } = B;
  b.cylindre([x, 0, z], 0.18, h, "#33323E", 6);
  b.boite([x, 0.4, z], [0.6, 0.8, 0.6], "#33323E");
  b.boite([x, h + 0.1, z], [0.85, 0.16, 0.85], "#33323E");
  l.boite([x, h + 0.5, z], [0.58, 0.7, 0.58], "#FFE2A0");
  b.boite([x, h + 0.95, z], [0.85, 0.16, 0.85], "#33323E");
}

// ------------------------------------------------------------------ La ville
export type Ville = { ext: THREE.BufferGeometry; lum: THREE.BufferGeometry; lampes: V3[] };
export function construireVille(): Ville {
  const b = new Batisseur(false);
  const l = new Batisseur(false);
  const B: Bati = { b, l };
  const lampes: V3[] = [];

  // ---- sol : herbe, rues, place pavée
  b.boite([0, -0.45, 0], [900, 0.9, 900], "#92CE70");
  const rue = (x: number, z: number, w: number, d: number) => b.boite([x, 0.02, z], [w, 0.06, d], "#E2BE8A");
  rue(0, 40, 8, 50);
  rue(0, -40, 8, 40);
  rue(-40, 0, 50, 8);
  rue(40, 0, 50, 8);
  b.boite([0, 0.03, 0], [96, 0.06, 7], "#DDB27A", [0, PI / 4, 0]);
  b.boite([0, 0.03, 0], [96, 0.06, 7], "#DDB27A", [0, -PI / 4, 0]);
  b.disque([0, 0.07, 0], R_PLACE + 3, "#D5A872", 56);
  b.disque([0, 0.1, 0], R_PLACE, "#F5DAA6", 56);
  // anneaux de couleur sur la place
  const anneaux: Array<[number, number, string]> = [[16, 0.12, "#F2B77E"], [13.2, 0.13, "#F5DAA6"], [10.5, 0.14, "#EE9F86"], [8.0, 0.15, "#F5DAA6"], [5.6, 0.16, "#F7C86A"], [3.2, 0.17, "#F5DAA6"], [1.4, 0.18, "#E8805A"]];
  for (const [r, y, c] of anneaux) b.disque([0, y, 0], r, c, 56);
  // étoile de pavés au centre, rayons
  for (let k = 0; k < 8; k++) b.boite([0, 0.2, 0], [30, 0.04, 0.5], k % 2 ? "#FFF3D6" : "#E8805A", [0, (k * PI) / 8, 0]);
  // trottoir autour de la place
  b.anneau([0, 0, 0], R_PLACE + 0.2, R_PLACE + 2.6, 0.22, "#EFD3A0", "#C99A62", 0, 60);

  // ---- la mairie : corps, toit, perron, portes, fenêtres, drapeaux
  b.boite([0, 4.6, -28.0], [28, 9.2, 10], "#F7E4C6");
  b.boite([0, 0.6, -28.0], [28.4, 1.2, 10.4], "#E9CFA2");
  b.boite([0, 9.35, -28.0], [29, 0.5, 11], "#FFF6E6");
  b.dans([0, 9.6, -28.0], PI / 2, () => b.pignon([0, 0, 0], 11.4, 3.2, 29, "#C65A3A"));
  for (let k = -5; k <= 5; k++) {
    if (Math.abs(k) <= 1) continue;
    const x = k * 2.4;
    b.boite([x, 4.4, -22.95], [1.7, 2.9, 0.18], "#FFFFFF");
    l.boite([x, 4.4, -22.9], [1.3, 2.5, 0.08], "#FFD68C");
    b.boite([x, 5.95, -22.9], [1.9, 0.2, 0.3], "#E9CFA2");
    b.boite([x, 2.0, -22.9], [1.0, 0.1, 0.1], "#2E7E8A");
  }
  // perron en gradins
  for (let k = 0; k < 4; k++) b.boite([0, 0.22 * (k + 1) - 0.1, -22.2 + k * 0.9 + 0.2], [9.6 + (3 - k) * 0.4, 0.44, 1.0], k % 2 ? "#EBD6B0" : "#F2E2C4");
  b.boite([0, 2.3, -22.82], [3.4, 4.2, 0.26], "#6A3E26");
  b.boite([-0.85, 2.3, -22.66], [1.45, 3.8, 0.12], "#8A5632");
  b.boite([0.85, 2.3, -22.66], [1.45, 3.8, 0.12], "#8A5632");
  b.boite([0, 4.7, -22.7], [3.8, 0.4, 0.5], "#FFF6E6");
  b.boite([-2.3, 2.6, -22.6], [0.4, 5.2, 0.5], "#FFF6E6");
  b.boite([2.3, 2.6, -22.6], [0.4, 5.2, 0.5], "#FFF6E6");
  l.boite([0, 5.3, -22.5], [0.7, 0.7, 0.3], "#FFE2A0");
  // la tour de l'horloge : fût, corniche, beffroi ouvert, toit en pyramide, girouette
  b.boite([0, 11.0, -26.1], [9.2, 22.0, 7.8], "#F7E4C6");
  b.boite([0, 7.0, -26.1], [9.6, 0.5, 8.2], "#E9CFA2");
  b.boite([0, 20.0, -26.1], [10.2, 0.8, 8.8], "#FFF6E6");
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.boite([sx * 4.1, 23.0, -26.1 + sz * 3.4], [1.0, 6.0, 1.0], "#FFF6E6");
  b.boite([0, 26.2, -26.1], [10.0, 0.8, 8.6], "#FFF6E6");
  b.boite([0, 22.4, -26.1 + 3.3], [7.0, 0.3, 0.3], "#E9CFA2");
  b.cone([0, 26.6, -26.1], 8.2, 6.2, "#C65A3A", 4, PI / 4);
  b.cylindre([0, 32.6, -26.1], 0.1, 3.0, "#33323E", 5);
  b.boite([0, 34.8, -26.1], [0.9, 0.5, 0.1], "#E0A030");
  // encadrement du cadran
  b.boite([0, CADRAN.p[1], CADRAN.p[2] - 0.12], [CADRAN.r * 2 + 1.5, CADRAN.r * 2 + 1.5, 0.3], "#E0A030");
  b.boite([0, CADRAN.p[1] + CADRAN.r + 1.45, CADRAN.p[2] - 0.1], [CADRAN.r * 2 + 2.2, 0.4, 0.4], "#FFF6E6");
  // mâts et drapeaux de la mairie
  for (const sx of [-1, 1]) {
    b.cylindre([sx * 10.5, 9.5, -22.9], 0.09, 5.5, "#33323E", 5);
    for (let k = 0; k < 3; k++) b.boite([sx * 10.5 + 0.7, 14.2 - k * 0.65, -22.9], [1.3, 0.6, 0.06], ["#E0502C", "#FFE08A", "#2E7E8A"][k]);
  }

  // ---- la boulangerie (ouest, façade vers l'est) et la maison de Théo (est, façade vers l'ouest)
  maison(B, BOULANGERIE.p[0], BOULANGERIE.p[2], PI / 2, 10.5, 9.5, 8.0, 41, 0.8, "#FFD58C");
  b.dans([BOULANGERIE.p[0] + 5.3, 0, BOULANGERIE.p[2]], PI / 2, () => {
    // auvent rayé, comptoir, paniers de pains
    for (let k = 0; k < 8; k++) b.boite([-3.5 + k, 3.7, 1.3], [1.0, 0.18, 2.8], k % 2 ? "#FFFFFF" : "#E0502C", [0.35, 0, 0]);
    b.boite([0, 1.0, 1.2], [8.0, 0.2, 1.4], "#8A4E32");
    b.boite([0, 0.5, 1.2], [7.8, 1.0, 1.2], "#C8905A");
    for (let k = 0; k < 5; k++) b.boite([-3 + k * 1.5, 1.3, 1.2], [0.4, 0.3, 1.0], "#E0A44A", [0, 0, 0.25 * (k % 2 ? 1 : -1)]);
  });
  maison(B, MAISON_THEO.p[0], MAISON_THEO.p[2], -PI / 2, 9.5, 9.5, 9.6, 52, 0.45, "#FFB8A0");

  // ---- couronne de maisons
  let n = 0;
  const pose = (x: number, z: number, w = 8.6, d = 8.5) => {
    n++;
    const ry = Math.atan2(-x, -z);
    maison(B, x, z, ry, w + alea(n) * 2, d, 6.6 + alea(n * 3) * 4.5, n + 3, 0.55);
  };
  // ouest et est
  for (const z of [-15, -8.5, 6.5, 13.5, 20.5]) {
    pose(-28.5 + (alea(z) - 0.5) * 2, z);
    pose(28.5 + (alea(z + 5) - 0.5) * 2, z);
  }
  // sud
  for (const x of [-26, -19, -12, 12, 19, 26]) pose(x, 25.5 + (alea(x) - 0.5) * 2);
  for (const x of [-30, 30]) pose(x * 0.9, 18);
  // nord (de part et d'autre de la mairie)
  for (const x of [-26, -20.5, 20.5, 26]) pose(x, -20 + (alea(x) - 0.5) * 2);
  // deuxième couronne, plus loin (volumes simples)
  for (let k = 0; k < 34; k++) {
    const a = (k / 34) * PI * 2 + 0.07;
    const r = 52 + alea(k) * 14;
    const x = Math.sin(a) * r;
    const z = -Math.cos(a) * r;
    if (Math.abs(x) < 7 && z > 0) continue;
    const ry = Math.atan2(-x, -z);
    maison(B, x, z, ry, 9 + alea(k * 3) * 3, 9, 6 + alea(k * 5) * 6, 100 + k, 0.5);
  }

  // ---- lampadaires, arbres, bancs, jardinières, guirlandes
  const posts: V3[] = [];
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * PI * 2 + PI / 12;
    const x = Math.sin(a) * (R_PLACE + 1.0);
    const z = -Math.cos(a) * (R_PLACE + 1.0);
    if (z < -17 && Math.abs(x) < 9) continue; // devant la mairie
    lampadaire(B, x, z, 6.6);
    lampes.push([x, 7.1, z]);
    posts.push([x, 6.9, z]);
  }
  // guirlandes de fanions entre les poteaux voisins
  const FC = ["#FF5A7A", "#FFD84A", "#4AC7E8", "#7ADB6A", "#FF9A3A", "#B58AF0"];
  for (let i = 0; i < posts.length; i++) {
    const A = posts[i];
    const C = posts[(i + 1) % posts.length];
    if (Math.hypot(A[0] - C[0], A[2] - C[2]) > 14) continue;
    const ry = Math.atan2(C[0] - A[0], C[2] - A[2]) + PI / 2;
    for (let k = 1; k < 12; k++) {
      const s = k / 12;
      const x = A[0] + (C[0] - A[0]) * s;
      const z = A[2] + (C[2] - A[2]) * s;
      const y = A[1] - 1.1 * Math.sin(PI * s) - 0.1;
      b.boite([x, y - 0.4, z], [0.12, 0.78, 0.62], FC[(k + i) % FC.length], [0, ry - PI / 2, 0.0]);
    }
  }
  for (let k = 0; k < 14; k++) {
    const a = (k / 14) * PI * 2 + 0.2;
    arbre(b, Math.sin(a) * (R_PLACE + 4.6), -Math.cos(a) * (R_PLACE + 4.6), 5.5 + alea(k) * 2.5, k);
  }
  for (const [x, z, h] of [[-21, 30, 7], [21, 31, 7.5], [-34, 6, 6.5], [35, -8, 7], [-17, -35, 8], [16, -36, 8], [-44, 28, 8], [44, 24, 8], [-6, 46, 7.5], [8, 50, 7]] as number[][]) arbre(b, x, z, h, x + z);
  // bancs autour de la place (face au centre)
  const banc = (x: number, z: number, ry: number, c = "#9A6A3E") =>
    b.dans([x, 0, z], ry, () => {
      b.boite([0, H_BANC - 0.07, 0], [3.4, 0.14, 1.1], c);
      b.boite([0, 1.2, -0.52], [3.4, 0.95, 0.12], c);
      for (const sx of [-1.5, 1.5]) b.boite([sx, 0.3, 0], [0.18, 0.6, 1.0], "#3A3944");
    });
  banc(BANC[0], BANC[2], 0, "#B8743C");
  banc(10.5, 12, PI + 0.5);
  banc(-13.5, -11.5, -PI / 2 - 0.4);
  banc(14.5, -8, PI / 2 + 0.3);
  // massifs de fleurs
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * PI * 2 + 0.31;
    const x = Math.sin(a) * (R_PLACE - 0.4);
    const z = -Math.cos(a) * (R_PLACE - 0.4);
    b.boite([x, 0.4, z], [1.8, 0.6, 1.8], "#8A4E32");
    for (let f = 0; f < 5; f++) b.boite([x - 0.6 + (f % 3) * 0.6, 0.85, z - 0.4 + Math.floor(f / 3) * 0.7], [0.4, 0.4, 0.4], ["#FF5A7A", "#FFD84A", "#FFFFFF", "#FF8A3A", "#B58AF0"][(f + k) % 5]);
  }
  // collines lointaines
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * PI * 2;
    const r = 230 + alea(k) * 60;
    b.boule([Math.sin(a) * r, 4, -Math.cos(a) * r], [50 + alea(k + 3) * 30, 26 + alea(k + 5) * 20, 42], ["#7DBE6A", "#8DCB78", "#E7A86A", "#9BB46A"][k % 4], 0);
  }
  return { ext: b.construire(), lum: l.construire(), lampes };
}

// ------------------------------------------------------------------ Intérieurs
export type Interieur = { sol: THREE.BufferGeometry; lum: THREE.BufferGeometry };

/** Coque d'une pièce : sol, quatre murs, plafond. Dimensions x ∈ [-w/2, w/2], z ∈ [-d/2, d/2]. */
function coque(b: Batisseur, w: number, d: number, h: number, mur: string, bas: string, plancher: (k: number) => string) {
  const nx = Math.round(w / 0.96);
  for (let k = 0; k < nx; k++) b.boite([-w / 2 + 0.48 + k * (w / nx), -0.1, 0], [w / nx - 0.04, 0.2, d], plancher(k));
  b.boite([0, h / 2, -d / 2 - 0.3], [w + 1.2, h, 0.6], mur);
  b.boite([0, h / 2, d / 2 + 0.3], [w + 1.2, h, 0.6], mur);
  b.boite([-w / 2 - 0.3, h / 2, 0], [0.6, h, d], mur);
  b.boite([w / 2 + 0.3, h / 2, 0], [0.6, h, d], mur);
  b.boite([0, h + 0.2, 0], [w + 1.2, 0.4, d + 1.2], "#E8DCC4");
  // plinthes / lambris
  b.boite([0, 0.55, -d / 2 + 0.02], [w, 1.1, 0.12], bas);
  b.boite([0, 0.55, d / 2 - 0.02], [w, 1.1, 0.12], bas);
  b.boite([-w / 2 + 0.02, 0.55, 0], [0.12, 1.1, d], bas);
  b.boite([w / 2 - 0.02, 0.55, 0], [0.12, 1.1, d], bas);
}

// ---- La chambre de Théo (lumière du soir bleutée dehors, lampe de chevet chaude)
export function construireChambre(): Interieur {
  const b = new Batisseur(true);
  const l = new Batisseur(true);
  b.dans(CH, 0, () => {
    coque(b, 12, 10, 6.4, "#F2D9A8", "#6FA8C8", (k) => (k % 2 ? "#B8803E" : "#A8702E"));
    // le lit (tête au nord, côté ouest) : cadre, matelas, couverture orange, oreiller, ours en peluche
    b.boite([-3.2, 0.4, -2.4], [2.6, 0.8, 5.0], "#8A5632");
    b.boite([-3.2, 0.95, -2.2], [2.4, 0.5, 4.6], "#F6EEDC");
    b.boite([-3.2, 1.25, -1.2], [2.5, 0.16, 3.0], "#F28A2E");
    b.boite([-3.2, 1.36, -1.2], [2.5, 0.06, 0.4], "#FFD08A");
    b.boite([-3.2, 1.4, -4.1], [1.6, 0.3, 0.8], "#FFFFFF");
    b.boite([-3.2, 2.0, -4.8], [2.8, 2.2, 0.2], "#8A5632");
    b.boite([-3.9, 1.7, -3.5], [0.55, 0.55, 0.45], "#B8803E");
    b.boite([-3.9, 2.1, -3.5], [0.4, 0.4, 0.4], "#B8803E");
    b.boite([-3.9, 2.4, -3.45], [0.12, 0.2, 0.12], "#B8803E");
    b.boite([-3.55, 2.4, -3.45], [0.12, 0.2, 0.12], "#B8803E");
    // table de chevet et lampe
    b.boite([-0.9, 0.55, -4.2], [1.2, 1.1, 1.2], "#A8702E");
    b.boite([-0.9, 1.2, -4.2], [0.6, 0.12, 0.6], "#33323E");
    b.boite([-0.9, 1.5, -4.2], [0.1, 0.6, 0.1], "#33323E");
    l.boite([-0.9, 2.0, -4.2], [0.8, 0.7, 0.8], "#FFD48A");
    // le bureau (mur est) : plateau, pieds, bloc de tiroirs ; la face avant du tiroir vit dans Decor (animée)
    b.boite([5.05, 1.1, -1.0], [1.9, 0.16, 4.6], "#B8803E");
    b.boite([5.05, 0.5, -3.0], [1.9, 1.0, 0.16], "#8A5632");
    b.boite([5.05, 0.5, 1.0], [1.9, 1.0, 0.16], "#8A5632");
    b.boite([5.1, 0.45, -2.0], [1.8, 0.9, 1.7], "#9A6632");
    b.boite([4.2, 0.22, -2.0], [0.05, 0.36, 1.5], "#8A5632");
    b.boite([4.2, 0.22, -2.0], [0.06, 0.06, 0.5], "#E0A030");
    // objets sur le bureau : pot à crayons, livres, lampe d'étude, avion en papier
    b.boite([5.6, 1.5, 0.3], [0.5, 0.6, 0.5], "#2E7E8A");
    for (let k = 0; k < 4; k++) b.boite([5.5, 1.35 + k * 0.16, -2.6], [1.0, 0.14, 0.8], ["#E0502C", "#4A8AD8", "#F7CE72", "#5FBF5F"][k]);
    b.boite([5.6, 1.4, -0.7], [0.5, 0.5, 0.5], "#33323E");
    l.boite([5.6, 2.1, -0.7], [0.6, 0.35, 0.8], "#FFE2A0");
    // chaise
    b.boite([3.0, 0.85, 1.6], [1.0, 0.16, 1.0], "#E0502C");
    b.boite([3.4, 1.5, 1.6], [0.14, 1.3, 1.0], "#E0502C");
    for (const [x, z] of [[-0.4, -0.4], [0.4, -0.4], [-0.4, 0.4], [0.4, 0.4]]) b.boite([3.0 + x, 0.4, 1.6 + z], [0.12, 0.8, 0.12], "#33323E");
    // fenêtre (mur ouest) : cadre ; le ciel de nuit est dessiné dans Decor
    for (const [y, sy, sz] of [[2.4, 0.2, 3.6], [5.6, 0.2, 3.6]] as number[][]) b.boite([-5.85, y, 0.6], [0.3, sy, sz], "#FFFFFF");
    for (const z of [-1.2, 2.4]) b.boite([-5.85, 4.0, z], [0.3, 3.4, 0.2], "#FFFFFF");
    b.boite([-5.85, 4.0, 0.6], [0.3, 0.14, 3.6], "#FFFFFF");
    b.boite([-5.8, 2.3, 0.6], [0.7, 0.18, 4.1], "#FFFFFF");
    // étagère aux jouets, affiches, tapis
    b.boite([-1.0, 3.4, 4.8], [4.0, 0.14, 0.8], "#8A5632");
    for (const [x, c, s] of [[-2.4, "#E0502C", 0.7], [-1.6, "#4AC7E8", 0.55], [-0.6, "#F7CE72", 0.8], [0.4, "#7ADB6A", 0.6]] as Array<[number, string, number]>) b.boite([x, 3.5 + s / 2, 4.8], [0.6, s, 0.6], c);
    b.boite([-2.0, 3.0, -4.84], [1.8, 2.4, 0.06], "#4AC7E8");
    b.boite([-2.0, 3.0, -4.8], [0.9, 0.9, 0.04], "#FFD84A");
    b.boite([1.4, 3.6, -4.84], [2.2, 1.6, 0.06], "#F4B07C");
    b.boite([-0.2, 0.03, 0.4], [5.0, 0.06, 4.0], "#4A8AD8");
    b.boite([-0.2, 0.04, 0.4], [3.6, 0.06, 2.6], "#FFE08A");
    // cartable
    b.boite([2.6, 0.45, 3.9], [1.1, 0.9, 0.5], "#2E7E8A");
  });
  return { sol: b.construire(), lum: l.construire() };
}

// ---- Le bureau du maire (lumière du jour, bois, livres)
export function construireBureau(): Interieur {
  const b = new Batisseur(true);
  const l = new Batisseur(true);
  b.dans(BU, 0, () => {
    coque(b, 10, 8, 6.2, "#E9D2A0", "#7A4A2A", (k) => (k % 2 ? "#8A5632" : "#7A4A2A"));
    // tapis rouge, bureau massif (plateau à BUREAU_DESSUS), fauteuil, lampe verte, sous-main
    b.boite([0, 0.03, 0.4], [6.4, 0.06, 4.6], "#B8402C");
    b.boite([0, 0.04, 0.4], [5.6, 0.06, 3.8], "#D8584A");
    b.boite([0.0, BUREAU_DESSUS - 0.1, 0.95], [5.2, 0.2, 3.7], "#7A4A2A");
    b.boite([-2.35, 0.55, 0.95], [0.5, 1.1, 3.4], "#6A3E26");
    b.boite([2.35, 0.55, 0.95], [0.5, 1.1, 3.4], "#6A3E26");
    b.boite([0, 0.6, -0.8], [4.4, 1.0, 0.16], "#6A3E26");
    b.boite([0.1, BUREAU_DESSUS + 0.01, 0.95], [3.0, 0.02, 3.5], "#2E4A3A");
    // fauteuil côté nord
    b.boite([0, 0.8, -2.3], [1.5, 0.3, 1.4], "#B8402C");
    b.boite([0, 2.0, -3.0], [1.6, 2.4, 0.3], "#B8402C");
    b.boite([-0.9, 1.2, -2.3], [0.2, 0.7, 1.2], "#6A3E26");
    b.boite([0.9, 1.2, -2.3], [0.2, 0.7, 1.2], "#6A3E26");
    b.boite([0, 0.35, -2.3], [0.2, 0.7, 0.2], "#33323E");
    // lampe verte
    b.boite([2.1, BUREAU_DESSUS + 0.35, -0.5], [0.14, 0.7, 0.14], "#C8A040");
    b.boite([2.1, BUREAU_DESSUS + 0.8, -0.5], [0.8, 0.3, 0.5], "#2E7E5A");
    l.boite([2.1, BUREAU_DESSUS + 0.62, -0.5], [0.5, 0.1, 0.3], "#FFE2A0");
    // plaque « MAIRE » et encrier
    b.boite([-1.9, BUREAU_DESSUS + 0.15, 2.4], [1.0, 0.3, 0.1], "#E0A030");
    b.boite([-2.0, BUREAU_DESSUS + 0.1, 0.1], [0.3, 0.2, 0.3], "#33323E");
    // bibliothèque (mur nord) : étagères pleines de livres colorés
    for (const y of [1.6, 3.4, 5.0]) b.boite([0, y, -3.85], [9.6, 0.18, 0.8], "#6A3E26");
    for (let k = 0; k < 42; k++) {
      const x = -4.5 + k * 0.215;
      const row = k % 3;
      const hh = 1.0 + alea(k) * 0.5;
      b.boite([x, [1.69, 3.49, 5.09][row] + hh / 2, -3.85], [0.17, hh, 0.55], ["#B8402C", "#2E7E8A", "#E0A030", "#4A6AA8", "#7A4A9A", "#F4E8A4", "#5FBF5F"][Math.floor(alea(k * 3) * 7)]);
    }
    // fenêtre est (lumière du jour) : cadre ; ciel dessiné dans Decor
    for (const y of [1.9, 5.4]) b.boite([4.85, y, 0.4], [0.3, 0.2, 3.8], "#FFFFFF");
    for (const z of [-1.4, 2.2]) b.boite([4.85, 3.65, z], [0.3, 3.6, 0.2], "#FFFFFF");
    b.boite([4.85, 3.65, 0.4], [0.3, 0.14, 3.8], "#FFFFFF");
    for (const z of [-2.6, 3.4]) b.boite([4.7, 3.6, z], [0.2, 4.2, 0.8], "#E0502C");
    // globe, plante, drapeau du village, tableau
    b.cylindre([-3.8, 0, 2.6], 0.5, 1.3, "#6A3E26", 6);
    b.boule([-3.8, 2.0, 2.6], [0.7, 0.7, 0.7], "#4A8AD8", 0);
    b.cylindre([3.6, 0, 3.0], 0.55, 0.9, "#B8402C", 6);
    b.boule([3.6, 1.7, 3.0], [0.9, 1.0, 0.9], "#4AA86A", 0);
    b.boite([-4.85, 3.6, -0.6], [0.1, 1.6, 2.4], "#6A3E26");
    b.boite([-4.8, 3.6, -0.6], [0.08, 1.3, 2.1], "#9ED8C0");
    b.boite([-4.78, 3.4, -0.6], [0.06, 0.3, 1.4], "#F7CE72");
  });
  return { sol: b.construire(), lum: l.construire() };
}

// ---- Le hall de la mairie : damier, colonnes, la grande horloge arrêtée à 17 h 17
export function construireHall(): Interieur {
  const b = new Batisseur(true);
  const l = new Batisseur(true);
  b.dans(HA, 0, () => {
    // sol en damier (carrés de 2)
    for (let i = 0; i < 7; i++) for (let j = 0; j < 6; j++) b.boite([-6 + i * 2, -0.06, -5 + j * 2], [2, 0.12, 2], (i + j) % 2 ? "#D8A47A" : "#F5E6C8");
    b.boite([0, 3.9, -6.3], [15.6, 7.8, 0.6], "#F1E4C8");
    b.boite([0, 3.9, 6.3], [15.6, 7.8, 0.6], "#F1E4C8");
    b.boite([-7.3, 3.9, 0], [0.6, 7.8, 12], "#F1E4C8");
    b.boite([7.3, 3.9, 0], [0.6, 7.8, 12], "#F1E4C8");
    b.boite([0, 8.0, 0], [15.6, 0.4, 13.2], "#E8DCC4");
    // lambris vert, corniche, colonnes
    for (const [x, z, w, d] of [[0, -5.95, 14, 0.2], [0, 5.95, 14, 0.2], [-6.95, 0, 0.2, 12], [6.95, 0, 0.2, 12]] as number[][]) b.boite([x, 1.3, z], [w, 2.6, d], "#5E8E7C");
    for (const [x, z] of [[-4.6, -4.4], [4.6, -4.4], [-4.6, 3.4], [4.6, 3.4]]) {
      b.boite([x, 3.8, z], [1.1, 7.6, 1.1], "#FFF6E6");
      b.boite([x, 0.3, z], [1.5, 0.6, 1.5], "#E9CFA2");
      b.boite([x, 7.5, z], [1.5, 0.6, 1.5], "#E9CFA2");
    }
    // la grande horloge murale : cadre doré, boîtier, fronton ; le cadran est une texture, les aiguilles sont en 3D (Decor)
    b.boite([0, 5.0, -5.78], [4.8, 4.8, 0.3], "#B8802C");
    b.boite([0, 5.0, -5.6], [4.2, 4.2, 0.2], "#2A1F18");
    b.boite([0, 7.7, -5.7], [3.2, 0.6, 0.5], "#E0A030");
    // boîtier à balancier sous l'horloge (immobile)
    b.boite([0, 1.7, -5.7], [1.6, 2.6, 0.5], "#6A3E26");
    b.boite([0, 1.7, -5.42], [1.0, 2.0, 0.06], "#2A1F18");
    b.boite([0, 1.25, -5.38], [0.12, 1.2, 0.05], "#E0A030");
    b.boite([0, 0.62, -5.38], [0.6, 0.6, 0.06], "#E0A030");
    // porte du bureau du maire (mur ouest), grand portail (mur sud)
    b.boite([-6.9, 2.1, 0.0], [0.3, 4.2, 2.6], "#6A3E26");
    b.boite([-6.7, 2.1, -0.65], [0.1, 3.8, 1.1], "#8A5632");
    b.boite([-6.7, 2.1, 0.65], [0.1, 3.8, 1.1], "#8A5632");
    b.boite([-6.7, 4.5, 0.0], [0.14, 0.5, 1.6], "#E0A030");
    b.boite([0, 2.4, 5.9], [3.8, 4.8, 0.3], "#6A3E26");
    // fenêtres hautes à l'est : cadres (le ciel et le faisceau sont dans Decor)
    for (const z of [-2.2, 2.2]) {
      for (const [y, sy, sz] of [[2.6, 0.2, 2.2], [6.2, 0.2, 2.2]] as number[][]) b.boite([6.9, y, z], [0.3, sy, sz], "#FFFFFF");
      b.boite([6.9, 4.4, z - 1.0], [0.3, 3.8, 0.2], "#FFFFFF");
      b.boite([6.9, 4.4, z + 1.0], [0.3, 3.8, 0.2], "#FFFFFF");
    }
    // tapis rouge, banc, panneau d'affichage, plantes, console et buste
    b.boite([0, 0.04, 0.5], [3.2, 0.08, 11.2], "#B8402C");
    b.boite([4.9, 0.7, 4.6], [0.8, 0.14, 3.0], "#7A4A2A");
    b.boite([4.9, 0.3, 3.6], [0.7, 0.6, 0.12], "#33323E");
    b.boite([4.9, 0.3, 5.6], [0.7, 0.6, 0.12], "#33323E");
    b.boite([-6.8, 3.6, 3.6], [0.1, 2.2, 3.0], "#8A5632");
    b.boite([-6.74, 3.6, 3.6], [0.08, 1.9, 2.6], "#E7D8A8");
    for (let k = 0; k < 4; k++) b.boite([-6.7, 3.9 - (k % 2) * 0.8, 2.6 + k * 0.7], [0.06, 0.55, 0.45], ["#FFFFFF", "#FFD8D0", "#D0F0E8", "#FFF0B0"][k]);
    for (const [x, z] of [[-6.0, -5.0], [6.0, 5.0]]) {
      b.cylindre([x, 0, z], 0.5, 1.0, "#B8402C", 6);
      b.boule([x, 1.8, z], [0.9, 1.0, 0.9], "#4AA86A", 0);
    }
    b.boite([-2.6, 0.8, -5.5], [1.6, 1.6, 0.6], "#6A3E26");
    b.boite([-2.6, 1.9, -5.5], [0.5, 0.7, 0.4], "#E8DCC4");
    b.boite([-2.6, 2.4, -5.5], [0.4, 0.4, 0.4], "#E8DCC4");
  });
  return { sol: b.construire(), lum: l.construire() };
}

// ---- La cuisine du souvenir (diorama doré, loin au nord : z ≈ -900)
export function construireCuisine(): Interieur {
  const b = new Batisseur(true);
  const l = new Batisseur(true);
  b.dans(CU, 0, () => {
    coque(b, 12, 10, 6.2, "#F7D88A", "#E8A24A", (k) => (k % 2 ? "#F0B870" : "#E0A058"));
    // carrelage en damier sous la danse
    for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) b.boite([-5 + i * 2, 0.02, -4 + j * 2], [2, 0.05, 2], (i + j) % 2 ? "#FFF3D6" : "#EDA85A");
    // fenêtre est : cadre (ciel doré dans Decor), rideaux
    for (const y of [1.8, 5.2]) b.boite([5.85, y, 0.0], [0.3, 0.2, 4.0], "#FFFFFF");
    for (const z of [-2.0, 2.0]) b.boite([5.85, 3.5, z], [0.3, 3.6, 0.2], "#FFFFFF");
    b.boite([5.85, 3.5, 0.0], [0.3, 0.14, 4.0], "#FFFFFF");
    for (const z of [-2.6, 2.6]) b.boite([5.6, 3.6, z], [0.2, 4.3, 1.0], "#E0502C");
    // cuisinière, hotte, casseroles, étagère de bocaux, plan de travail, frigo avec le dessin
    b.boite([-3.0, 0.9, -4.1], [2.6, 1.8, 1.4], "#FFF8EC");
    b.boite([-3.0, 1.84, -4.1], [2.6, 0.08, 1.4], "#33323E");
    for (const x of [-3.7, -2.3]) b.cylindre([x, 1.88, -4.1], 0.34, 0.12, "#55535F", 8);
    b.cylindre([-3.7, 2.0, -4.1], 0.42, 0.5, "#B8402C", 8);
    b.boite([-3.0, 4.2, -4.4], [2.0, 1.2, 1.0], "#C8C8D0");
    b.boite([0.0, 3.3, -4.84], [4.4, 0.16, 0.7], "#8A5632");
    for (let k = 0; k < 6; k++) b.boite([-1.8 + k * 0.72, 3.65, -4.82], [0.5, 0.6, 0.5], ["#F4B07C", "#9ED8C0", "#F7CE72", "#FFB8CE", "#C9A8EA", "#FFFFFF"][k]);
    b.boite([1.6, 0.9, -4.1], [3.0, 1.8, 1.4], "#C8905A");
    b.boite([1.6, 1.84, -4.1], [3.2, 0.1, 1.5], "#7A4A2A");
    b.boite([-4.8, 1.9, 1.0], [1.3, 3.8, 1.3], "#F4E8D8");
    // table ronde avec nappe à carreaux, chaises, panier de jouets, tapis
    b.cylindre([3.4, 0, 3.0], 0.2, 1.1, "#7A4A2A", 6);
    b.cylindre([3.4, 1.0, 3.0], 1.5, 0.14, "#E0502C", 12);
    b.cylindre([3.4, 1.12, 3.0], 1.5, 0.04, "#FFFFFF", 12);
    for (const [x, z] of [[1.3, 3.0], [5.0, 3.0]]) {
      b.boite([x, 0.7, z], [0.8, 0.14, 0.8], "#E0A030");
      b.boite([x + (x < 3.4 ? -0.36 : 0.36), 1.2, z], [0.12, 1.0, 0.8], "#E0A030");
    }
    b.boite([3.4, 1.35, 3.0], [0.5, 0.3, 0.5], "#FF8A3A");
    b.boite([-0.2, 0.05, 1.6], [5.0, 0.06, 4.0], "#F2736A");
    b.boite([-0.2, 0.06, 1.6], [4.2, 0.06, 3.2], "#FFE08A");
    b.boite([-4.6, 0.3, 4.0], [1.2, 0.6, 1.2], "#C8905A");
    b.boite([-4.6, 0.7, 4.0], [0.5, 0.5, 0.5], "#FF8A3A");
    // guirlande d'ampoules chaudes
    for (let k = 0; k < 9; k++) l.boite([-4.4 + k * 1.1, 5.4 - Math.sin((k / 8) * PI) * 0.5, -4.85], [0.3, 0.3, 0.3], "#FFE2A0");
    // lumière suspendue
    l.boite([0, 5.2, 1.2], [0.9, 0.7, 0.9], "#FFE2A0");
    b.boite([0, 5.9, 1.2], [0.06, 0.8, 0.06], "#33323E");
  });
  return { sol: b.construire(), lum: l.construire() };
}

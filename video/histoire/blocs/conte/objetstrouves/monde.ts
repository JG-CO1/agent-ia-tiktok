/**
 * « Tout ce que tu trouves devient à toi » — décors fixes en blocs (ombrage cuit par face). Quatre lieux à plus de 400 unités
 * les uns des autres (Decor n'affiche que celui où se trouve la caméra) :
 *   RUE      (0, 0, 0)     rue résidentielle d'automne : pavillons ocre, rouille et crème aux volets turquoise, érables roux,
 *                          trottoirs semés de feuilles et d'objets abandonnés ; la rue file vers -z
 *   CHAMBRE  (-500, 0, 0)  chambre de Sacha : étagères, plafond et sol débordant de trésors accumulés
 *   RUELLE   (500, 0, 0)   ruelle des Brocanteurs : étals, enseignes, lanternes, muret où dort la montre ; construite DEUX fois
 *                          (couleurs d'automne et sépia) avec le même ordre de sommets pour fondre l'une dans l'autre
 *   TABLE    (0, 0, 600)   gros plan de la montre : table de bois sombre, lueur chaude
 * Repères : un adulte mesure ≈ 3 unités ; Sacha 2,7 ; la hauteur du muret est 1,25.
 */
import * as THREE from "three";
import { Batisseur, type V3 } from "../../geo";
import { alea } from "../../maths";
import { maisonSimple, voiture } from "../../minuit/monde";

export const RUE: V3 = [0, 0, 0];
export const CHAMBRE: V3 = [-500, 0, 0];
export const RUELLE: V3 = [500, 0, 0];
export const TABLE: V3 = [0, 0, 600];
const add = (o: V3, p: V3): V3 => [o[0] + p[0], o[1] + p[1], o[2] + p[2]];
export const CH = (p: V3): V3 => add(CHAMBRE, p);
export const RL = (p: V3): V3 => add(RUELLE, p);
export const TB = (p: V3): V3 => add(TABLE, p);

// ------------------------------------------------------------------ Palette d'automne
export const COUL = {
  ocre: "#D9A441",
  rouille: "#B5532B",
  creme: "#EAD9B0",
  brique: "#A8583A",
  sauge: "#9DB59A",
  toits: ["#7A3322", "#5B3A2E", "#6E4A3A", "#8A4A2B"],
  turquoise: "#2BB5A8",
  portes: ["#2E8F86", "#8A2E1F", "#2B6E9C", "#B5532B", "#3E7A4A"],
  route: "#5E5C66",
  trottoir: "#C9BCA2",
  bordure: "#9A8F7C",
  herbe: ["#8F9A3A", "#7C8A34", "#A6A042"],
  feuilles: ["#E07A1F", "#C4451C", "#E8B22A", "#B8321A", "#F0A030"],
};

// ------------------------------------------------------------------ RUE
export type MaisonDef = { p: V3; ry: number; porteX: number; mur: string; toit: string; porteC: string; cote: 1 | -1 };
export const HZ = [44, 28, 12, -4, -20, -36, -52, -68, -84];
const MURS = [COUL.ocre, COUL.rouille, COUL.creme, COUL.brique, COUL.sauge, COUL.ocre, COUL.creme, COUL.rouille, COUL.brique];
export const MAISONS: MaisonDef[] = [
  ...HZ.map((z, i): MaisonDef => ({ p: [-17, 0, z], ry: Math.PI / 2, porteX: -2.2, mur: MURS[i % MURS.length], toit: COUL.toits[i % 4], porteC: COUL.portes[i % 5], cote: 1 })),
  ...HZ.map((z, i): MaisonDef => ({ p: [17, 0, z], ry: -Math.PI / 2, porteX: 2.2, mur: MURS[(i + 4) % MURS.length], toit: COUL.toits[(i + 2) % 4], porteC: COUL.portes[(i + 3) % 5], cote: -1 })),
];
export const ARBRES_RUE: Array<{ x: number; z: number; s: number; c: number }> = [];
HZ.forEach((z, i) => {
  ARBRES_RUE.push({ x: -7.6, z: z + 7.5, s: 1.0 + (i % 3) * 0.12, c: i % 5 });
  if (z - 0.5 < -10 || z - 0.5 > 14) ARBRES_RUE.push({ x: 7.6, z: z - 0.5, s: 1.05 + ((i + 1) % 3) * 0.1, c: (i + 2) % 5 });
});
export const LAMPES_RUE: V3[] = [];
HZ.forEach((z, i) => LAMPES_RUE.push([i % 2 ? -6.5 : 6.5, 0, z + 7.5 - 8 * (i % 2)]));

export type ObjetRue = { id: string; genre: "piece" | "velo" | "parapluie" | "parapluieOuvert" | "lunettes" | "cles" | "ballon" | "soulier"; p: V3; ry: number; pris?: string };
/** Objets abandonnés : `pris` = événement (histoire.ts) à partir duquel Sacha les a ramassés. */
export const OBJETS_RUE: ObjetRue[] = [
  { id: "p0", genre: "piece", p: [1.6, 0.12, 17], ry: 0.4, pris: "piece0" },
  { id: "p1", genre: "piece", p: [3.6, 0.12, -3], ry: 1.1, pris: "piece1" },
  { id: "v0", genre: "velo", p: [-5.0, 0.0, -6], ry: 0.35, pris: "velo" },
  { id: "u0", genre: "parapluie", p: [4.4, 0.12, -10.5], ry: 0.8, pris: "parapluie" },
  { id: "l0", genre: "lunettes", p: [0.6, 0.12, 11.4], ry: 0.5, pris: "lunettes" },
  { id: "k0", genre: "cles", p: [3.2, 0.12, 14.2], ry: 2.2, pris: "cles" },
  { id: "b0", genre: "ballon", p: [-0.8, 0.7, 8.8], ry: 0, pris: "ballon" },
  // objets qui restent (la rue est pleine)
  { id: "p2", genre: "piece", p: [-3.4, 0.12, 26], ry: 0.2 },
  { id: "p3", genre: "piece", p: [5.2, 0.12, 31], ry: 1.7 },
  { id: "p4", genre: "piece", p: [-4.6, 0.12, 9], ry: 2.5 },
  { id: "p5", genre: "piece", p: [2.4, 0.12, 4], ry: 0.9 },
  { id: "p6", genre: "piece", p: [-1.0, 0.12, -7], ry: 0.1 },
  { id: "p7", genre: "piece", p: [7.6, 0.2, 21], ry: 0.6 },
  { id: "u1", genre: "parapluieOuvert", p: [-7.9, 0.5, 27], ry: 0.5 },
  { id: "u2", genre: "parapluieOuvert", p: [3.2, 0.35, 36], ry: -0.4 },
  { id: "v1", genre: "velo", p: [8.2, 0.0, 14], ry: 1.2 },
  { id: "l1", genre: "lunettes", p: [6.6, 0.2, 2], ry: 1.1 },
  { id: "s0", genre: "soulier", p: [-2.0, 0.12, 15], ry: 0.6 },
  { id: "k1", genre: "cles", p: [-6.8, 0.2, 18], ry: 0.9 },
  { id: "b1", genre: "ballon", p: [5.8, 0.7, 24], ry: 0 },
];

function arbreAutomne(b: Batisseur, x: number, z: number, s: number, c: number) {
  const F = COUL.feuilles;
  b.boite([x, 1.2 * s, z], [0.7 * s, 2.4 * s, 0.7 * s], "#5B3C26");
  b.boite([x, 3.6 * s, z], [3.2 * s, 2.6 * s, 3.2 * s], F[c % 5]);
  b.boite([x + 0.3 * s, 5.5 * s, z - 0.1 * s], [2.2 * s, 1.8 * s, 2.2 * s], F[(c + 1) % 5]);
  b.boite([x - 1.5 * s, 3.1 * s, z + 0.7 * s], [1.4 * s, 1.5 * s, 1.4 * s], F[(c + 2) % 5]);
  b.boite([x + 1.4 * s, 3.4 * s, z - 0.8 * s], [1.3 * s, 1.4 * s, 1.3 * s], F[(c + 3) % 5]);
  // longue ombre dure sur la chaussée (soleil bas à gauche)
  b.boite([x + 3.8, 0.17, z], [6.6, 0.02, 2.4], "#4A4852");
}
function lampadaire(b: Batisseur, p: V3) {
  const s = p[0] < 0 ? 1 : -1;
  b.boite([p[0], 0.25, p[2]], [0.6, 0.5, 0.6], "#2F2A28");
  b.cylindre([p[0], 0.4, p[2]], 0.13, 5.7, "#3B3532", 8);
  b.boite([p[0] + s * 0.7, 6.05, p[2]], [1.6, 0.16, 0.2], "#3B3532");
  b.boite([p[0] + s * 1.35, 5.85, p[2]], [0.7, 0.22, 0.45], "#2F2A28");
  b.boite([p[0] + s * 1.35, 5.66, p[2]], [0.5, 0.1, 0.32], "#FFE9B0");
  b.boite([p[0] + 2.6, 0.17, p[2]], [5.0, 0.02, 0.35], "#4A4852"); // ombre du mât
}
function haie(b: Batisseur, x: number, z: number, l: number, c = "#B8872F") {
  b.boite([x, 0.55, z], [0.95, 1.1, l], c);
  b.boite([x, 1.15, z], [0.75, 0.2, l - 0.2], "#C9992F");
}

export function construireRue(): THREE.BufferGeometry {
  const b = new Batisseur();
  // sol : herbe jaunie par plaques, chaussée, trottoirs, bordures
  b.boite([0, -0.1, -20], [170, 0.2, 330], COUL.herbe[0]);
  for (let i = 0; i < 70; i++) {
    const x = (alea(i * 3 + 1) - 0.5) * 70;
    if (Math.abs(x) < 9.5) continue;
    b.boite([x, 0.012, 55 - alea(i * 3 + 2) * 150], [3 + alea(i * 3 + 3) * 6, 0.02, 3 + alea(i + 9) * 8], COUL.herbe[1 + (i % 2)]);
  }
  b.boite([0, 0.02, -20], [12, 0.04, 330], COUL.route);
  for (let z = 58; z > -110; z -= 6) b.boite([0, 0.05, z], [0.22, 0.02, 2.6], "#E3C84A");
  for (const s of [-1, 1]) {
    b.boite([s * 7.6, 0.07, -20], [3.2, 0.14, 330], COUL.trottoir);
    b.boite([s * 6.0, 0.08, -20], [0.4, 0.16, 330], COUL.bordure);
    for (let z = 58; z > -110; z -= 3.2) b.boite([s * 7.6, 0.145, z], [3.2, 0.005, 0.07], "#A99D86");
  }
  // chemins d'entrée
  for (const md of MAISONS) {
    const zw = md.p[2] + 2.2;
    b.boite([-md.cote * 13, 0.05, zw], [8.2, 0.08, 1.9], "#D8CCB0");
  }
  // pavillons
  for (const md of MAISONS) {
    b.dans(md.p, md.ry, () => {
      maisonSimple(b, { w: 10, d: 8, h: 4.6, mur: md.mur, toit: md.toit, porteX: md.porteX, porteC: md.porteC, fen: [{ x: -md.porteX * 0.78, w: 2.3 }], volets: COUL.turquoise, cheminee: -md.porteX * 0.4 });
      // haie d'automne devant la façade
      b.boite([md.porteX * -1.7, 0.45, 0.9], [2.6, 0.9, 0.9], "#B8872F");
    });
    // rangée de feuilles mortes sur la pelouse devant la maison
    for (let k = 0; k < 6; k++) {
      const s = md.cote;
      b.boite([-s * (10 + alea(md.p[2] + k) * 6), 0.04, md.p[2] + (alea(md.p[2] * 3 + k) - 0.5) * 8], [0.6, 0.03, 0.45], COUL.feuilles[k % 5]);
    }
  }
  for (const a of ARBRES_RUE) arbreAutomne(b, a.x, a.z, a.s, a.c);
  for (const p of LAMPES_RUE) lampadaire(b, p);
  voiture(b, [4.0, 0, -16], 0, "#B5452A");
  voiture(b, [-4.0, 0, 5], Math.PI, "#2B7E9C");
  voiture(b, [4.0, 0, 38], 0.04, "#E8C060");
  // feuilles mortes éparpillées sur la chaussée et les trottoirs
  for (let i = 0; i < 220; i++) {
    const x = (alea(i * 5 + 11) - 0.5) * 17;
    const z = 52 - alea(i * 5 + 12) * 110;
    const y = Math.abs(x) > 6 ? 0.17 : 0.06;
    b.boite([x, y, z], [0.5 + alea(i) * 0.3, 0.02, 0.38], COUL.feuilles[i % 5], [0, alea(i * 7) * 3, 0]);
  }
  // fond : collines rousses et rangées d'arbres
  for (let i = 0; i < 14; i++) {
    const x = (i - 7) * 13 + alea(i) * 4;
    b.boule([x, 0, -170 - alea(i + 5) * 30], [18, 12 + alea(i + 2) * 8, 18], i % 2 ? "#B5601F" : "#C98A2E", 1);
  }
  // haies près des maisons du fond
  haie(b, -10.2, 14, 4);
  haie(b, 10.2, 26, 4);
  return b.construire();
}

// ------------------------------------------------------------------ CHAMBRE
export const CH_DIM = { w: 9, d: 8, h: 9 };
export const CH_POILE_OR: V3 = [3.0, 0, 2.5];

function bibelot(b: Batisseur, x: number, y: number, z: number, i: number) {
  const k = Math.floor(alea(i * 7.1) * 8);
  const cols = ["#C4451C", "#E8B22A", "#2BB5A8", "#B8321A", "#F0A030", "#2B6E9C", "#EAD9B0", "#6E3A5A", "#4E7A3A"];
  const col = cols[Math.floor(alea(i * 3.3) * cols.length)];
  const s = 0.7 + alea(i * 1.9) * 0.7;
  switch (k) {
    case 0:
      b.boite([x, y + 0.45 * s, z], [0.9 * s, 0.9 * s, 0.8 * s], col);
      break;
    case 1: // horloge
      b.boite([x, y + 0.6 * s, z], [0.95 * s, 1.2 * s, 0.5], "#7A5230");
      b.boite([x, y + 0.7 * s, z + 0.26], [0.7 * s, 0.7 * s, 0.04], "#F4E7C0");
      b.boite([x, y + 0.72 * s, z + 0.29], [0.07, 0.3 * s, 0.03], "#2A2118");
      b.boite([x + 0.1, y + 0.7 * s, z + 0.29], [0.24 * s, 0.07, 0.03], "#2A2118");
      break;
    case 2: // lampe
      b.cylindre([x, y, z], 0.22 * s, 0.7 * s, "#7A5230", 6);
      b.cone([x, y + 0.6 * s, z], 0.62 * s, 0.7 * s, col, 6);
      break;
    case 3: // vase
      b.cylindre([x, y, z], 0.34 * s, 1.0 * s, col, 6, 0.2 * s);
      break;
    case 4: // pile de livres
      for (let j = 0; j < 3; j++) b.boite([x + (j - 1) * 0.04, y + 0.12 + j * 0.24, z], [1.0 * s, 0.22, 0.7 * s], cols[(i + j * 2) % cols.length]);
      break;
    case 5: // théière
      b.boite([x, y + 0.3 * s, z], [0.8 * s, 0.6 * s, 0.6 * s], col);
      b.boite([x + 0.5 * s, y + 0.34 * s, z], [0.3, 0.12, 0.12], col);
      b.boite([x, y + 0.66 * s, z], [0.3, 0.14, 0.3], "#F4E7C0");
      break;
    case 6: // boîte ronde
      b.cylindre([x, y, z], 0.45 * s, 0.5 * s, col, 8);
      break;
    default: // globe
      b.boule([x, y + 0.55 * s, z], [0.55 * s, 0.55 * s, 0.55 * s], "#2B6E9C", 1);
      b.boite([x, y + 0.08, z], [0.3, 0.16, 0.3], "#7A5230");
  }
}
function etagere(b: Batisseur, o: V3, ry: number, w: number, niveaux: number, seed: number) {
  b.dans(o, ry, () => {
    const h = niveaux * 1.9 + 0.4;
    b.boite([-w / 2 - 0.12, h / 2, 0], [0.24, h, 1.4], "#7A5230");
    b.boite([w / 2 + 0.12, h / 2, 0], [0.24, h, 1.4], "#7A5230");
    b.boite([0, h / 2, -0.62], [w, h, 0.16], "#5E3E22");
    for (let n = 0; n <= niveaux; n++) {
      const y = 0.2 + n * 1.9;
      b.boite([0, y, 0], [w + 0.5, 0.18, 1.4], "#9A6B3E");
      if (n === niveaux) break;
      let x = -w / 2 + 0.5;
      let k = 0;
      while (x < w / 2 - 0.5) {
        const i = seed * 100 + n * 20 + k++;
        bibelot(b, x, y + 0.09, 0.05, i);
        x += 0.85 + alea(i * 2.3) * 0.5;
      }
    }
  });
}
function roueXY(b: Batisseur, c: V3, r: number, col: string) {
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    b.boite([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, c[2]], [2 * r * Math.sin(Math.PI / 8) * 1.08, 0.16, 0.14], col, [0, 0, a + Math.PI / 2]);
  }
  b.boite(c, [0.28, 0.28, 0.2], "#C9C9C9");
  b.boite(c, [2 * r * 0.95, 0.05, 0.05], "#9A9A9A", [0, 0, 0.5]);
}
/** Vélo vu de profil (plan XY, centre au milieu du cadre). */
function veloProfil(b: Batisseur, p: V3, ry: number, col: string, s = 1) {
  b.dans(p, ry, () => {
    const r = 0.9 * s;
    roueXY(b, [-1.15 * s, 0, 0], r, "#1D1D22");
    roueXY(b, [1.15 * s, 0, 0], r, "#1D1D22");
    b.boite([0, 0.45 * s, 0], [2.0 * s, 0.14, 0.14], col, [0, 0, 0.1]);
    b.boite([-0.5 * s, 0.1 * s, 0], [0.14, 1.1 * s, 0.14], col, [0, 0, -0.45]);
    b.boite([0.7 * s, 0.38 * s, 0], [0.14, 1.2 * s, 0.14], col, [0, 0, 0.32]);
    b.boite([-0.6 * s, 0.95 * s, 0], [0.6, 0.14, 0.3], "#1D1D22");
    b.boite([1.0 * s, 1.0 * s, 0], [0.14, 0.14, 0.9 * s], "#1D1D22");
  });
}
function suspendu(b: Batisseur, x: number, z: number, yBas: number, genre: number, i: number) {
  const H = CH_DIM.h;
  const col = ["#C4451C", "#2BB5A8", "#E8B22A", "#6E3A5A", "#2B6E9C"][i % 5];
  b.boite([x, (H + yBas) / 2 + 0.5, z], [0.06, H - yBas - 0.9, 0.06], "#3A2A1C");
  switch (genre % 4) {
    case 0: // vélo
      veloProfil(b, [x, yBas - 0.5, z], i * 0.7, col, 1.0);
      break;
    case 1: // parapluie ouvert, la pointe vers le bas
      b.cone([x, yBas - 0.9, z], 1.5, 0.9, col, 8);
      b.boite([x, yBas, z], [0.08, 1.3, 0.08], "#2A2118");
      break;
    case 2: // horloge ronde
      b.boite([x, yBas - 0.6, z], [1.5, 1.5, 0.3], "#7A5230");
      b.boite([x, yBas - 0.6, z + 0.16], [1.15, 1.15, 0.04], "#F4E7C0");
      b.boite([x, yBas - 0.45, z + 0.19], [0.08, 0.46, 0.03], "#2A2118");
      b.boite([x + 0.18, yBas - 0.6, z + 0.19], [0.4, 0.08, 0.03], "#2A2118");
      break;
    default: // lampe à abat-jour
      b.cone([x, yBas - 0.9, z], 0.8, 0.9, "#F0A030", 6);
      b.boite([x, yBas - 0.95, z], [0.18, 0.18, 0.18], "#FFE9B0");
  }
}

export function construireChambre(): THREE.BufferGeometry {
  const b = new Batisseur(true);
  b.dans(CHAMBRE, 0, () => {
    const { w, d, h } = CH_DIM;
    // sol en lames, murs à rayures, plafond à poutres
    b.boite([0, -0.1, 0], [w * 2 + 0.8, 0.2, d * 2 + 0.8], "#9C6B3E");
    for (let z = -d + 0.8; z < d; z += 1.6) b.boite([0, 0.012, z], [w * 2, 0.02, 0.09], "#7F5530");
    const mur = "#E6CD97";
    b.boite([0, h / 2, -d - 0.2], [w * 2 + 0.8, h, 0.4], mur);
    b.boite([0, h / 2, d + 0.2], [w * 2 + 0.8, h, 0.4], mur);
    b.boite([-w - 0.2, h / 2, 0], [0.4, h, d * 2 + 0.8], mur);
    b.boite([w + 0.2, h / 2, 0], [0.4, h, d * 2 + 0.8], mur);
    for (let x = -w + 0.6; x < w; x += 1.5) {
      b.boite([x, h / 2, -d + 0.01], [0.3, h - 0.4, 0.03], "#D8B873");
      b.boite([x, h / 2, d - 0.01], [0.3, h - 0.4, 0.03], "#D8B873");
    }
    for (let z = -d + 0.6; z < d; z += 1.5) {
      b.boite([-w + 0.01, h / 2, z], [0.03, h - 0.4, 0.3], "#D8B873");
      b.boite([w - 0.01, h / 2, z], [0.03, h - 0.4, 0.3], "#D8B873");
    }
    b.boite([0, h + 0.1, 0], [w * 2 + 0.8, 0.2, d * 2 + 0.8], "#EBDDBB");
    for (const z of [-6, -2, 2, 6]) b.boite([0, h - 0.3, z], [w * 2, 0.6, 0.55], "#7A5230");
    for (const [x, z, sx, sz] of [[0, -d + 0.1, w * 2, 0.3], [0, d - 0.1, w * 2, 0.3], [-w + 0.1, 0, 0.3, d * 2], [w - 0.1, 0, 0.3, d * 2]] as number[][]) b.boite([x, 0.28, z], [sx, 0.56, sz], "#6F4A2C");
    // fenêtre au fond, rideaux turquoise
    b.boite([0, 5.0, -d + 0.15], [5.6, 4.6, 0.2], "#F0EBDD");
    b.boite([0, 5.0, -d + 0.26], [5.0, 4.0, 0.1], "#FFE9B0");
    b.boite([0, 5.0, -d + 0.34], [0.14, 4.0, 0.08], "#F0EBDD");
    b.boite([0, 5.0, -d + 0.34], [5.0, 0.14, 0.08], "#F0EBDD");
    for (const s of [-1, 1]) b.boite([s * 3.4, 4.8, -d + 0.5], [1.3, 5.4, 0.3], "#2BB5A8");
    b.boite([0, 7.9, -d + 0.5], [8.4, 0.3, 0.4], "#7A5230");
    // lit
    b.boite([-6.3, 0.7, -4.4], [4.4, 1.0, 7.6], "#8A5A36");
    b.boite([-6.3, 1.5, -4.3], [4.0, 0.55, 7.2], "#F4EBD7");
    b.boite([-6.3, 1.85, -3.0], [4.1, 0.22, 4.6], COUL.turquoise);
    for (let i = 0; i < 5; i++) b.boite([-6.3, 1.97, -1.4 - i * 0.9], [4.1, 0.03, 0.2], "#E8B22A");
    b.boite([-6.3, 2.1, -7.2], [2.4, 0.5, 1.3], "#FFFFFF");
    b.boite([-6.3, 2.8, -d + 0.3], [4.8, 3.6, 0.3], "#6E4524");
    // bureau et chaise
    b.boite([6.6, 2.4, -5.6], [4.6, 0.3, 2.6], "#B98A57");
    for (const [x, z] of [[4.5, -6.6], [8.7, -6.6], [4.5, -4.6], [8.7, -4.6]]) b.boite([x, 1.2, z], [0.3, 2.4, 0.3], "#7A5230");
    b.boite([6.6, 1.0, -3.4], [1.6, 0.25, 1.6], "#2BB5A8");
    b.boite([6.6, 1.9, -2.6], [1.6, 1.8, 0.2], "#2BB5A8");
    // porte
    b.boite([w - 0.3, 3.0, 3.8], [0.2, 6.0, 3.0], "#8A5A36");
    b.boite([w - 0.4, 3.0, 4.6], [0.1, 0.35, 0.35], "#D5AF55");
    // étagères pleines à craquer sur les quatre murs
    etagere(b, [-w + 0.9, 0, 3.5], Math.PI / 2, 6.6, 4, 1);
    etagere(b, [w - 0.9, 0, -1.4], -Math.PI / 2, 5.4, 4, 2);
    etagere(b, [-3.0, 0, d - 0.9], Math.PI, 5.6, 4, 3);
    etagere(b, [4.2, 0, d - 0.9], Math.PI, 5.6, 4, 4);
    etagere(b, [-6.5, 0, -d + 0.9], 0, 3.6, 4, 5);
    // vélos adossés au mur, parapluies en gerbe
    veloProfil(b, [w - 1.6, 1.0, 5.6], Math.PI / 2 + 0.3, "#C4451C", 1.05);
    veloProfil(b, [-3.0, 1.0, d - 2.2], 0.15, "#2B6E9C", 1.0);
    veloProfil(b, [1.8, 1.0, -d + 1.6], -0.2, "#E8B22A", 1.0);
    for (let i = 0; i < 7; i++) {
      b.boite([-8.2 + i * 0.28, 1.5, -1.2 + (i % 2) * 0.3], [0.14, 3.0, 0.14], ["#C4451C", "#2BB5A8", "#E8B22A", "#6E3A5A", "#2B6E9C"][i % 5], [0.1 * (i % 3 - 1), 0, 0.2]);
    }
    // piles de caisses
    for (let i = 0; i < 9; i++) {
      const x = 6.2 + (i % 3) * 1.2;
      const z = 1.8 + Math.floor(i / 3) * 1.1;
      b.boite([x, 0.5, z], [1.1, 1.0, 1.0], ["#B98A57", "#C4451C", "#2BB5A8"][i % 3]);
      if (i % 2 === 0) b.boite([x + 0.05, 1.4, z], [0.9, 0.8, 0.9], ["#E8B22A", "#6E3A5A", "#2B6E9C"][i % 3]);
    }
    // le tas de pièces d'or au milieu de la pièce
    for (let i = 0; i < 110; i++) {
      const r = Math.sqrt(alea(i * 1.3 + 4)) * 2.4;
      const a = alea(i * 2.9 + 1) * Math.PI * 2;
      const y = Math.max(0.1, 1.5 - r * 0.62 + alea(i) * 0.3);
      b.boite([CH_POILE_OR[0] + Math.cos(a) * r, y, CH_POILE_OR[2] + Math.sin(a) * r], [0.5, 0.1, 0.5], ["#F2C230", "#E0A818", "#FFD95A"][i % 3], [alea(i) * 0.7, alea(i * 3) * 3, alea(i * 5) * 0.7]);
    }
    // plafond encombré : vélos, parapluies, horloges et lampes suspendus
    const pts: Array<[number, number, number]> = [[-5.5, 5.8, 0], [-1, 6.4, 1], [4.8, 5.6, 2], [-6.5, 5.7, 1], [1.2, 5.4, 3], [6.8, 6.0, 0], [-3, 6.8, 2], [3, 6.9, 3], [-0.5, 5.7, 1], [5.2, 6.4, 2], [-7.2, 6.5, 3], [0.8, 6.6, 0], [-2.8, 5.5, 3], [2.8, 5.5, 1], [7.4, 5.5, 3]];
    pts.forEach(([x, y, g], i) => suspendu(b, x, -6 + ((i * 2.9) % 13), y, g, i));
  });
  return b.construire();
}

// ------------------------------------------------------------------ RUELLE (construite en couleurs puis en sépia)
let sep = 0;
const hex2 = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0");
/** Passe une couleur d'aplat en sépia (luminance teintée) quand la construction « sépia » est active. */
export function versSepia(h: string): string {
  const n = parseInt(h.slice(1), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const bl = n & 255;
  const L = 0.3 * r + 0.59 * g + 0.11 * bl;
  const k = 1.0;
  return `#${hex2(L * 1.03 * k + r * 0.1)}${hex2(L * 0.95 * k + g * 0.1)}${hex2(L * 0.8 * k + bl * 0.1)}`;
}
const c = (h: string) => (sep ? versSepia(h) : h);

export const RL_DIM = { zMin: -34, zMax: 26, demi: 6 };
export const MURET = { x0: 3.6, x1: 5.4, z0: 2.5, z1: 10, h: 1.25 };
export const MONTRE_MURET: V3 = [3.9, MURET.h + 0.12, 6.2];
export const ARCHE_Z = 24;
/** Enseignes (texte canvas) : position locale à la ruelle, lacet, taille. */
export const ENSEIGNES: Array<{ texte: string; fond: string; encre: string; p: V3; ry: number; w: number; h: number }> = [
  { texte: "RUELLE DES BROCANTEURS", fond: "#7A3322", encre: "#F6E3B0", p: [0, 8.6, ARCHE_Z + 0.9], ry: 0, w: 11.4, h: 2.1 },
  { texte: "HORLOGES", fond: "#2B6E9C", encre: "#FFF1CC", p: [-6.05, 6.1, 12], ry: Math.PI / 2, w: 4.6, h: 1.1 },
  { texte: "BRIC-À-BRAC", fond: "#C4451C", encre: "#FFF1CC", p: [6.05, 6.2, -9], ry: -Math.PI / 2, w: 5.2, h: 1.2 },
  { texte: "ANTIQUITÉS", fond: "#3E7A4A", encre: "#FFF1CC", p: [-6.05, 6.2, -8], ry: Math.PI / 2, w: 5.0, h: 1.2 },
  { texte: "BROCANTE", fond: "#E8B22A", encre: "#3A2410", p: [6.05, 6.0, 15], ry: -Math.PI / 2, w: 4.2, h: 1.1 },
];
export const LANTERNES_RL: V3[] = [];
for (const z of [20, 9, -2, -13, -24]) for (const x of [-4.2, -1.4, 1.4, 4.2]) LANTERNES_RL.push([x, 7.0 - Math.abs(x) * 0.16, z + (x > 0 ? 0.5 : -0.5)]);
/** Étals : table, position locale, côté (+1 = contre le mur droit). */
export const ETALS: Array<{ x: number; z: number; cote: 1 | -1; toile: string }> = [
  { x: -4.1, z: 17, cote: -1, toile: "#C4451C" },
  { x: -4.1, z: 2, cote: -1, toile: "#2BB5A8" },
  { x: -4.1, z: -15, cote: -1, toile: "#E8B22A" },
  { x: 4.1, z: 19, cote: 1, toile: "#2B6E9C" },
  { x: 4.1, z: -6, cote: 1, toile: "#C4451C" },
  { x: 4.1, z: -20, cote: 1, toile: "#3E7A4A" },
];

function etalBloc(b: Batisseur, e: { x: number; z: number; cote: 1 | -1; toile: string }, i: number) {
  b.dans([e.x, 0, e.z], 0, () => {
    b.boite([0, 1.2, 0], [2.4, 0.16, 3.2], c("#8A5A36"));
    for (const [px, pz] of [[-1.1, -1.5], [1.1, -1.5], [-1.1, 1.5], [1.1, 1.5]]) b.boite([px, 0.6, pz], [0.16, 1.2, 0.16], c("#5E3E22"));
    for (const [px, pz] of [[-1.15, -1.55], [1.15, -1.55], [-1.15, 1.55], [1.15, 1.55]]) b.boite([px, 2.6, pz], [0.12, 2.8, 0.12], c("#5E3E22"));
    // toile rayée inclinée
    for (let k = 0; k < 8; k++) b.boite([0, 4.1 - k * 0.03, -1.6 + (k + 0.5) * 0.4], [2.9, 0.1, 0.4], c(k % 2 ? e.toile : "#F4E7C0"), [0.12 * e.cote, 0, 0]);
    // bibelots sur l'étal
    for (let k = 0; k < 8; k++) {
      const xx = -0.8 + (k % 2) * 1.6;
      const zz = -1.3 + Math.floor(k / 2) * 0.85;
      const kk = Math.floor(alea(i * 11 + k) * 4);
      const col = ["#C4451C", "#E8B22A", "#2BB5A8", "#6E3A5A", "#2B6E9C", "#EAD9B0"][Math.floor(alea(i * 5 + k * 2) * 6)];
      if (kk === 0) {
        b.boite([xx, 1.72, zz], [0.7, 0.8, 0.5], c("#7A5230"));
        b.boite([xx, 1.78, zz + 0.26], [0.5, 0.5, 0.03], c("#F4E7C0"));
      } else if (kk === 1) {
        b.cylindre([xx, 1.28, zz], 0.2, 0.5, c("#7A5230"), 6);
        b.cone([xx, 1.7, zz], 0.5, 0.55, c(col), 6);
      } else if (kk === 2) b.cylindre([xx, 1.28, zz], 0.3, 0.8, c(col), 6, 0.18);
      else b.boite([xx, 1.5, zz], [0.8, 0.45, 0.6], c(col));
    }
  });
}
function facade(b: Batisseur, side: 1 | -1, z: number, len: number, hauteur: number, mur: string, i: number) {
  const x = side * (RL_DIM.demi + 1.5);
  b.boite([x, hauteur / 2, z], [3, hauteur, len], c(mur));
  // toit en pente vers l'allée, rebord
  b.boite([side * (RL_DIM.demi - 0.2), hauteur + 0.2, z], [2.0, 0.4, len + 0.3], c(COUL.toits[i % 4]));
  // vitrine, porte, auvent de bois
  const xf = side * RL_DIM.demi;
  b.boite([xf - side * 0.02, 2.3, z - 2.6], [0.14, 2.6, 4.4], c("#2A241E"));
  b.boite([xf - side * 0.1, 2.3, z - 2.6], [0.1, 2.2, 3.9], c("#F2C86A"));
  b.boite([xf - side * 0.12, 2.3, z - 2.6], [0.1, 0.12, 3.9], c("#5E3E22"));
  b.boite([xf - side * 0.1, 1.6, z + 2.4], [0.2, 3.2, 1.7], c(COUL.portes[i % 5]));
  for (let k = 0; k < 6; k++) b.boite([xf - side * 0.8, 3.95 - k * 0.04, z - 1.5 + k * 0.5], [1.9, 0.08, 0.5], c(k % 2 ? "#F4E7C0" : ["#C4451C", "#2B6E9C", "#E8B22A", "#3E7A4A"][i % 4]), [0, 0, side * 0.2]);
  // fenêtres de l'étage
  for (let k = 0; k < 3; k++) {
    b.boite([xf - side * 0.05, 7.0, z - 3.6 + k * 3.6], [0.1, 1.9, 1.7], c("#3A3338"));
    b.boite([xf - side * 0.1, 7.0, z - 3.6 + k * 3.6], [0.08, 1.7, 1.5], c(k === 1 ? "#F2C86A" : "#5D6E7A"));
    b.boite([xf - side * 0.25, 6.0, z - 3.6 + k * 3.6], [0.4, 0.12, 1.9], c("#B8872F"));
  }
  void i;
}

function construireRuelleMode(mode: number): THREE.BufferGeometry {
  sep = mode;
  const b = new Batisseur();
  b.dans(RUELLE, 0, () => {
    const { zMin, zMax, demi } = RL_DIM;
    const lg = zMax - zMin + 40;
    const zc = (zMax + zMin) / 2;
    // pavés
    b.boite([0, -0.1, zc], [demi * 2 + 6, 0.2, lg], c("#8B7B6A"));
    for (let z = zMin - 6; z < zMax + 6; z += 1.6) {
      for (let x = -demi; x < demi; x += 1.6) {
        const k = alea(z * 13.1 + x * 7.7);
        if (k > 0.55) b.boite([x + 0.8, 0.02, z + 0.8], [1.5, 0.03, 1.5], c(["#9C8C7A", "#7B6B5C", "#A89684"][Math.floor(k * 10) % 3]));
      }
    }
    // feuilles de la ruelle
    for (let i = 0; i < 70; i++) b.boite([(alea(i + 40) - 0.5) * 11, 0.06, zMin + alea(i + 80) * (zMax - zMin)], [0.5, 0.02, 0.36], c(COUL.feuilles[i % 5]), [0, alea(i) * 3, 0]);
    // façades à gauche et à droite
    const murs = ["#A8583A", "#C9893F", "#8E4F3A", "#B5532B", "#D9A441", "#9A5B3E"];
    for (let k = 0; k < 5; k++) {
      const z = 20 - k * 12;
      facade(b, -1, z, 11.6, 9.5 + (k % 2) * 1.5, murs[k], k);
      if (k !== 1 && k !== 2) facade(b, 1, z - (k === 3 ? 0 : 0), 11.6, 9.5 + ((k + 1) % 2) * 1.5, murs[(k + 2) % 6], k + 1);
    }
    // le jardinet derrière le muret : mur de fond, haie basse contre le mur, érable roux au fond (l'espace entre le muret et la haie reste libre)
    b.boite([demi + 3.0, 5, 6.2], [1, 10, 12], c("#9A5B3E"));
    b.boite([demi + 2.3, 0.7, 6.2], [0.8, 1.4, 11], c("#B8872F"));
    b.boite([demi + 1.6, 3.2, 10.6], [2.6, 3.0, 2.6], c(COUL.feuilles[0]));
    b.boite([demi + 1.6, 1.0, 10.6], [0.6, 2.0, 0.6], c("#5B3C26"));
    b.boite([demi - 0.1, 0.03, 6.2], [2.8, 0.04, 9], c("#7E8F3A"));
    // muret : pierre de taille, chaperon plus clair
    b.boite([(MURET.x0 + MURET.x1) / 2, MURET.h / 2 - 0.05, (MURET.z0 + MURET.z1) / 2], [MURET.x1 - MURET.x0, MURET.h - 0.1, MURET.z1 - MURET.z0], c("#9B8F7E"));
    b.boite([(MURET.x0 + MURET.x1) / 2, MURET.h - 0.02, (MURET.z0 + MURET.z1) / 2], [MURET.x1 - MURET.x0 + 0.2, 0.18, MURET.z1 - MURET.z0 + 0.2], c("#C4B8A2"));
    for (let k = 0; k < 6; k++) b.boite([MURET.x0 - 0.01, 0.3 + (k % 3) * 0.38, MURET.z0 + 0.8 + k * 1.3], [0.04, 0.02, 1.2], c("#6B6052"));
    // étals
    ETALS.forEach((e, i) => etalBloc(b, e, i));
    // arche d'entrée : deux piliers, linteau, planche portant l'enseigne
    for (const s of [-1, 1]) b.boite([s * (demi + 0.3), 5.5, ARCHE_Z], [1.8, 11, 1.8], c("#8E4F3A"));
    b.boite([0, 10.2, ARCHE_Z], [demi * 2 + 2.4, 1.6, 1.8], c("#8E4F3A"));
    b.boite([0, 8.6, ARCHE_Z + 0.82], [11.8, 2.3, 0.14], c("#4A2E1C"));
    // lanternes (cordes + boîtiers lumineux, lumière ajoutée dans Decor)
    for (const z of [20, 9, -2, -13, -24]) b.boite([0, 7.4, z], [demi * 2 + 2, 0.06, 0.06], c("#2A1A10"));
    for (const p of LANTERNES_RL) b.boite([p[0], p[1], p[2]], [0.42, 0.55, 0.42], c("#FFD27A"));
    // fond de la ruelle : mur, grande fenêtre éclairée
    b.boite([0, 6, zMin - 1], [demi * 2 + 6, 12, 2], c("#8E4F3A"));
    b.boite([0, 5.5, zMin + 0.1], [4.2, 3.6, 0.2], c("#F2C86A"));
    b.boite([0, 5.5, zMin + 0.2], [4.6, 0.2, 0.1], c("#3A2410"));
    // quelques bibelots posés au sol, bocaux d'objets, caisses
    for (let i = 0; i < 12; i++) {
      const x = (i % 2 ? 1 : -1) * (1.6 + alea(i * 3) * 0.8);
      b.boite([x, 0.4, 22 - i * 4.6], [0.9, 0.8, 0.9], c(["#B98A57", "#8A5A36", "#C4451C"][i % 3]));
    }
  });
  const g = b.construire();
  sep = 0;
  return g;
}
export function construireRuelle(): { couleur: THREE.BufferGeometry; sepia: Float32Array } {
  const g = construireRuelleMode(0);
  const s = construireRuelleMode(1);
  const sc = s.getAttribute("color").array as Float32Array;
  return { couleur: g, sepia: new Float32Array(sc) };
}

// ------------------------------------------------------------------ TABLE (gros plan de la montre)
export const TABLE_Y = 0;
export function construireTable(): THREE.BufferGeometry {
  const b = new Batisseur();
  b.dans(TABLE, 0, () => {
    b.boite([0, -0.6, 0], [60, 1.2, 40], "#5A3A22");
    for (let x = -28; x < 28; x += 3.6) b.boite([x, 0.01, 0], [0.12, 0.02, 40], "#3E2616");
    for (let i = 0; i < 24; i++) b.boite([(alea(i) - 0.5) * 50, 0.012, (alea(i * 3) - 0.5) * 30], [2.2, 0.02, 0.5], "#6B4628");
    b.boite([0, 8, -16], [60, 20, 1], "#2A1810");
    b.boite([-14, 6, -15.4], [5, 3.4, 0.2], "#F2C86A");
    b.boite([-14, 6, -15.3], [0.18, 3.4, 0.1], "#3A2410");
  });
  return b.construire();
}

// ------------------------------------------------------------------ Montre posée sur la paume de Sacha (lieu TABLE)
export const MONTRE_TB = { p: TB([0, 0.98, 0]), s: 1.55 };
/** Point du boîtier (repère local de la montre : x, y, z) en repère monde, couvercle ouvert à `ouv` (0 → 1). */
export function pointMontre(local: V3, couvercle = false, ouv = 1): V3 {
  const s = MONTRE_TB.s;
  let [x, y, z] = local;
  if (couvercle) {
    const a = -Math.min(1, Math.max(0, ouv)) * 1.95;
    // charnière en (0, 0.16, -1) ; `local` est exprimé dans le repère du couvercle (z = 0 au centre du disque, + 1 vers l'avant)
    const lz = z + 1.0;
    const ly = y + 0.07;
    const ny = ly * Math.cos(a) - lz * Math.sin(a);
    const nz = ly * Math.sin(a) + lz * Math.cos(a);
    y = 0.16 + ny;
    z = -1.0 + nz;
  }
  return [MONTRE_TB.p[0] + x * s, MONTRE_TB.p[1] + y * s, MONTRE_TB.p[2] + z * s];
}

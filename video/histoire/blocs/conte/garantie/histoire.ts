/**
 * « Ma mère m'a ramené au magasin… et j'suis plus sous garantie » (humour-garantie) — le TEMPS : découpage calé sur les mots, événements nommés, places.
 * PUR (aucun DOM). Indices des mots : `npx tsx scripts/mots.ts humour-garantie`.
 * Repère du magasin : comptoir le long de x à z = 0 ; la vendeuse est côté +z (la caméra principale aussi : elle voit Théo, sa mère et toute la file de face).
 */
import { f, horloge, t, type Donnees } from "../atelier/temps";
import type { V3 } from "../fleurs/poses";
export { bavarde, dit, f, N, t, type Donnees } from "../atelier/temps";

export const DECOUPE = [
  ["s1p1", 0, 0], ["s1p2", 0, 6],
  ["s2p1", 1, 0], ["s2p2", 1, 6], ["s2p3", 1, 8],
  ["s3p1", 2, 0], ["s3p2", 2, 6], ["s3p3", 2, 11], ["s3p4", 2, 17],
  ["s4p1", 3, 0], ["s4p2", 3, 7],
  ["s5p1", 4, 0], ["s5p2", 4, 4], ["s5p3", 4, 11], ["s5p4", 4, 14],
  ["s6p1", 5, 0], ["s6p2", 5, 2], ["s6p3", 5, 6], ["s6p4", 5, 12],
  ["s7p1", 6, 0], ["s7p2", 6, 8], ["s7p3", 6, 18], ["s7p4", 6, 25],
  ["s8p1", 7, 0], ["s8p2", 7, 5], ["s8p3", 7, 9],
  ["s9p1", 8, 0], ["s9p2", 8, 5], ["s9p3", 8, 9],
  ["s10p1", 9, 0], ["s10p2", 9, 3],
  ["s11p1", 10, 0],
] as const;
export type Plan = (typeof DECOUPE)[number][0];
const H0 = horloge(DECOUPE), coupesX = new WeakMap<Donnees, number[]>();
/** Même comparaison que le moteur, à la virgule flottante près : sans elle, une coupe qui tombe pile sur une image montre un acteur du plan suivant. */
const exactes = (d: Donnees): number[] => coupesX.get(d) ?? (coupesX.set(d, DECOUPE.map(([, s, k]) => (s + k === 0 ? 0 : d.mots.filter((m) => m.scene === s)[k].debut - 0.06))), coupesX.get(d)!);
export const H = { ...H0, seg: (d: Donnees, T: number): Plan => { const c = exactes(d); let i = 0; for (let j = 0; j < c.length; j++) if (T >= c[j]) i = j; return DECOUPE[i][0]; } };
export type Lieu = "retours" | "parking" | "rayon" | "noir" | "chambre" | "dehors" | "matin" | "rayonMatin" | "sortie";
export function lieuDe(d: Donnees, T: number): Lieu {
  const p = H.seg(d, T), e = E(d);
  if (p === "s6p2") return "parking";
  if (p === "s7p4" && T >= e.nuit) return "noir";
  if (p.startsWith("s7")) return "rayon";
  if (p === "s8p1") return "noir";
  if (p === "s8p2") return T < e.lampe ? "noir" : "chambre";
  if (p === "s8p3") return T < e.dehors ? "chambre" : "dehors";
  if (p === "s9p2" || p === "s9p3") return "rayonMatin";
  if (p === "s9p1" || p.startsWith("s10")) return "matin";
  if (p === "s11p1") return "sortie";
  return "retours";
}

// ------------------------------------------------------------------ Événements (s)
export type Ev = ReturnType<typeof calcul>;
const memo = new WeakMap<Donnees, Ev>();
export const E = (d: Donnees): Ev => memo.get(d) ?? (memo.set(d, calcul(d)), memo.get(d)!);
function calcul(d: Donnees) {
  const c = (p: Plan) => H.bornes(d, p)[0], fc = (p: Plan) => H.bornes(d, p)[1];
  const nuit = f(d, 6, 28) + 0.22;
  return {
    c, fc,
    /** bips du scanner */ bip1: -0.04, bip2: 0.86, bip3: t(d, 0, 8) - 0.05,
    bulle: c("s2p1") + 0.3, plaque: t(d, 1, 7) - 0.04, penche: t(d, 1, 9) - 0.12,
    vide: c("s3p2") + 0.18, chaussette: t(d, 2, 9) - 0.02, clic1: t(d, 2, 13) - 0.02, clic2: t(d, 2, 14) - 0.1, clic3: t(d, 2, 16) + 0.04, debout: t(d, 2, 17), fier: t(d, 2, 20),
    grogne: t(d, 3, 4) - 0.1, croque: c("s4p2") + 0.16,
    deroule: c("s5p1") + 0.1, tampon: t(d, 4, 8) + 0.02, ha: t(d, 4, 9) - 0.04, bouton: t(d, 4, 12) + 0.1, rideau: c("s5p4") + 0.02,
    ting: c("s6p2") - 0.4, tourne: t(d, 5, 14),
    eti1: t(d, 6, 10) - 0.02, eti2: t(d, 6, 12) - 0.04, sang: t(d, 6, 15), toc: t(d, 6, 22), crie: t(d, 6, 25),
    /** coupe dans la chambre noire */ nuit, yeux: c("s8p1") + 0.02, reveil: t(d, 7, 1) - 0.08,
    lampe: c("s8p2") + 0.16, montre: t(d, 7, 7) - 0.15, cri: t(d, 7, 9), dehors: t(d, 7, 9) + 0.98,
    freine: t(d, 8, 1) + 0.3, vite: t(d, 8, 3), calin: t(d, 8, 9) - 0.02, montreCaddie: t(d, 8, 10) + 0.05,
    sort: c("s10p2") + 0.02, bip: t(d, 9, 6) + 0.05, reduc: t(d, 9, 8),
    surgit: f(d, 10, 6) + 0.28, fin: d.fin,
  };
}

// ------------------------------------------------------------------ Places du magasin
/** dessus du comptoir, demi-profondeur */
export const HC = 1.3;
export const PC = 0.48;
export const ECH = { theo: 0.86, mere: 0.98, vendeuse: 0.97, parfait: 0.86, cliente: 0.84 };
export const T1: V3 = [0, 0, 0.3];
export const V1: V3 = [-1.63, 0, 1.10];
/** la vendeuse se rapproche pour appuyer sur le nez, enlever le téléphone, tamponner */
export const V3P: V3 = [-1.39, 0.36, 1.26];
export const M1: V3 = [1.12, 0, -0.98];
export const M3: V3 = [0.98, 0, -0.98];
/** les clients derrière le comptoir : la file, et ceux qui flânent de chaque côté des sangles (`r` = ordre de réaction) */
export const FILE: Array<{ p: V3; i: number; r: number }> = [
  { p: [-1.28, 0, -3.35], i: 0, r: 0 }, { p: [-0.3, 0, -4.15], i: 1, r: 1 }, { p: [-1.75, 0, -5.6], i: 2, r: 4 }, { p: [1.5, 0, -3.6], i: 3, r: 2 }, { p: [-0.55, 0, -6.4], i: 4, r: 5 }, { p: [2.35, 0, -5.4], i: 5, r: 6 }, { p: [-3.15, 0, -4.4], i: 6, r: 3 }, { p: [0.95, 0, -7.2], i: 7, r: 7 },
];
/** le lendemain matin, l'allée est libre : ils sont sur les côtés quand le caddie déboule */
export const FILE9: Array<{ p: V3; i: number; r: number }> = [
  { p: [2.05, 0, -7.6], i: 0, r: 1 }, { p: [-2.16, 0, -6.0], i: 1, r: 0 }, { p: [2.0, 0, -5.6], i: 5, r: 3 }, { p: [-2.2, 0, -8.2], i: 7, r: 2 }, { p: [0.85, 0, -9.8], i: 4, r: 4 }, { p: [-2.75, 0, -4.4], i: 6, r: 5 },
];
/** tapis roulant : sort du rideau de lanières (z0) et avance vers la caméra */
export const TAPIS = { x: 5.0, y: 0.8, z0: -3.2, z1: 4.4 };
export const PT0 = -4.3, PT1 = 2.3;
export const M6: V3 = [0.62, 0, -1.75];
export const P6: V3 = [-0.78, 0, -2.2];
export const SOCLE: V3 = [1.5, 0.5, 0.95];
/** caddie à la caisse */
export const K10: V3 = [0, 0, 2.75];
export const M10: V3 = [0.98, 0, 1.3];
export const V10: V3 = [-1.2, 0, 1.5];
// ------------------------------------------------------------------ Rayon
/** plancher des boîtes du bas, pas entre deux boîtes */
export const YB = 0.4;
export const PAS = 2.2;
export const BOITE: V3 = [1.96, 2.95, 1.3];
export const T7: V3 = [0, YB, 0.02];
export const C7: V3 = [0.12, 0, 1.72];
export const T9: V3 = [-0.42, 0, 1.75];
export const M9: V3 = [0.9, 0, 1.6];
export const K9: V3 = [1.75, 0, 3.3];
// ------------------------------------------------------------------ Chambre : tête du lit vers −z
export const LIT_H = 0.72;
export const PARF8: V3 = [0.02, 0, 1.75];
export const PARF8B: V3 = [1.74, 0, -1.75];
export const MERE8: V3 = [0, 0, -2.0];
// ------------------------------------------------------------------ Caddie (avant vers +z local)
export const FOND = 0.66;
export const cap = (a: V3, b: V3): number => Math.atan2(b[0] - a[0], b[2] - a[2]);
export { f as finMot };

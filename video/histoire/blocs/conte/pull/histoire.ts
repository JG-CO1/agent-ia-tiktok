/**
 * « Règle n°23 : un cadeau, tu l'revends pas » (pull) — découpage calé sur les mots, événements nommés, trajets, positions. PUR.
 * LE FIL DU RÉCIT : les manches du pull ont la longueur des bras de papa (montré trois fois : dans le miroir, sur le bateau, à la porte).
 */
import { cut, dit, f, horloge, t, N, type Donnees } from "../atelier/temps";
import { borne, k01, lisse, mel, type V3 } from "../fleurs/poses";
import { parcouru, trajet, type Trajet } from "../physique/mouvement";
export { N, cut, dit, f, t, k01, lisse, type Donnees };

export const DECOUPE = [
  ["retour", 0, 0], ["pied", 0, 6],
  ["panneau", 1, 0], ["cadeau", 1, 7], ["grillepain", 1, 17], ["boude", 1, 26],
  ["veux", 2, 0], ["miroir", 2, 7], ["traine", 2, 14],
  ["bateau", 3, 0], ["mesure", 3, 8],
  ["vend", 4, 0], ["carte", 4, 5], ["bon", 4, 13],
  ["toc1", 5, 3], ["toc2", 5, 4], ["toc3", 5, 5],
  ["trempe", 6, 0], ["trou", 6, 3], ["ticket", 6, 9],
  ["pourquoi", 7, 0], ["taille", 7, 5],
  ["leve", 8, 0], ["autour", 8, 7],
  ["tour", 9, 0],
  ["comprend", 10, 0], ["papa", 10, 6],
  ["visio", 11, 0],
  ["huit", 12, 0], ["serre", 12, 7],
  ["abonne", 13, 0], ["question", 13, 8],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export const H = horloge(DECOUPE);
export type Plan = (typeof DECOUPE)[number][0];
export const ECH = { lou: 0.8, papa: 1.4, vendeur: 1.0, dame: 0.98 };

const calc = (d: Donnees) => {
  const c = Object.fromEntries(DECOUPE.map(([p, s, k]) => [p, cut(d, s, k)])) as Record<Plan, number>;
  return {
    c,
    /** la peluche s'arrête derrière lui ; il la sent */ peluche: t(d, 1, 14) + 0.1, sent: t(d, 1, 15) + 0.05,
    /** bouffée de vexation du grille-pain */ pouf: t(d, 1, 32) + 0.05,
    /** le col du pull tombe : « j'en voulais plus » */ vexe: t(d, 2, 6) - 0.05,
    moche: [t(d, 2, 9), t(d, 2, 11), t(d, 2, 12)],
    /** elle marche sur sa manche */ marche: t(d, 2, 18) - 0.05, trebuche: t(d, 2, 18) + 0.34,
    vague: t(d, 3, 7) - 0.1, eclair: t(d, 3, 4) + 0.1, /** la manche atteint le poignet de papa */ mesure: c.mesure + 0.12, pile0: c.mesure + 0.95,
    fourre: t(d, 4, 2) - 0.1, scotch: t(d, 4, 4) + 0.05,
    roule: c.carte - 0.1, livre: t(d, 4, 12) - 0.02,
    /** trois pages du calendrier */ pages: [t(d, 5, 0) - 0.02, t(d, 5, 1) + 0.0, t(d, 5, 2) + 0.12],
    toc: [t(d, 5, 3) + 0.04, t(d, 5, 4) + 0.04, t(d, 5, 5) + 0.05],
    ouvre: c.trempe, goutte: t(d, 6, 2) + 0.1,
    coude: c.trou + 0.28, doigt: t(d, 6, 8),
    tend: t(d, 6, 12) - 0.2, tic: t(d, 6, 15) - 0.05,
    crie: t(d, 7, 1), baisse: t(d, 7, 9) - 0.05, lache: t(d, 7, 10) + 0.25,
    /** EFFET : un souffle, puis les manches montent */ souffle: t(d, 8, 1) + 0.15, leve: t(d, 8, 4) - 0.18, haut: t(d, 8, 6) + 0.5,
    genoux: t(d, 8, 7) + 0.1, passe: t(d, 8, 13) - 0.35, serre: t(d, 8, 18) + 0.45,
    pile: t(d, 9, 2) + 0.12,
    yeux: t(d, 10, 2) + 0.1, larme: t(d, 10, 3) + 0.2,
    /** fondu doré vers papa, puis retour au pull */ fondu: c.papa, retour: t(d, 10, 11) + 0.62,
    parle0: t(d, 11, 0), parle1: f(d, 11, 6),
    huit: t(d, 12, 5) + 0.02, ouvreBras: t(d, 12, 6) - 0.1, court: c.serre - 0.1, contact: t(d, 12, 8) + 0.34, ferme: t(d, 12, 9) + 0.2,
    abonne: t(d, 13, 0), demain: t(d, 13, 5), signe: t(d, 13, 9) - 0.1, toast: t(d, 13, 13) + 0.1, fin: t(d, 13, 17),
  };
};
const memo = new WeakMap<Donnees, ReturnType<typeof calc>>();
export const E = (d: Donnees) => { let e = memo.get(d); if (!e) memo.set(d, (e = calc(d))); return e; };
export const seg = (d: Donnees, T: number): Plan => H.seg(d, T);

// ------------------------------------------------------------------ Trajets
/** Point et cap d'un trajet à la distance `s`. */
export function surT(j: Trajet, s0: number): { x: number; z: number; cap: number } {
  const s = borne(s0, 0, j.l), g = (q: number): [number, number] => { let i = 1; while (i < j.cum.length - 1 && j.cum[i] < q) i++; const k = borne((q - j.cum[i - 1]) / Math.max(1e-6, j.cum[i] - j.cum[i - 1])); return [mel(j.pts[i - 1][0], j.pts[i][0], k), mel(j.pts[i - 1][1], j.pts[i][1], k)]; };
  const [x, z] = g(s), a = g(Math.max(0, s - 0.3)), b = g(Math.min(j.l, s + 0.3));
  return { x, z, cap: Math.atan2(b[0] - a[0], b[1] - a[1]) };
}
/** Objet qui trottine sur un trajet : position, cap, distance, vitesse. */
export function trotte(j: Trajet, T: number, y = 0): { p: V3; ry: number; s: number; v: number } {
  const s = parcouru(j, T), q = surT(j, s), v = (parcouru(j, T + 0.02) - parcouru(j, T - 0.02)) / 0.04;
  return { p: [q.x, y, q.z], ry: q.cap, s, v };
}
/** Le pull revient à pied : du bout de la rue jusque devant la maison. */
export const RETOUR = trajet([[-2.3, -40], [-1.7, -10], [-1.0, -2.6], [0.12, 1.0], [0.3, 4.4]], -60, 0.78, { arrivee: 4.9 });
/** La peluche vendue rentre chez le vendeur. */
export const PELUCHE = (d: Donnees) => trajet([[-3.0, -9.5], [-0.4, -5.2], [0.62, -1.75]], E(d).c.cadeau - 1.2, 2, { arrivee: E(d).peluche });
export const VENDEUR: V3 = [-0.42, 0, -0.35];
export const GP_J = (d: Donnees) => trajet([[-1.9, -9.8], [-1.5, -5], [-0.55, -1.0], [0.1, 3.4]], E(d).c.grillepain - 1.6, 1.9, { arrivee: E(d).c.boude + 2.6 });
/** Lou traverse sa chambre dans le pull. */
export const TRAVERSE = (d: Donnees) => trajet([[-1.1, -1.9], [-0.35, 0.6], [0.1, 2.9]], E(d).c.traine - 0.7, 1.5, { arrivee: E(d).trebuche + 1.6 });
export const COURSE = (d: Donnees) => trajet([[-1.9, 3.4], [-0.6, 1.5], [CALIN_CH[0], CALIN_CH[2] + 0.6]], E(d).court, 3.6, { ryFin: Math.PI, arrivee: E(d).contact });

// ------------------------------------------------------------------ Positions
/** Devant la maison : milieu de la porte, seuil. */
export const PORTE_X = 1.35, SEUIL = 0.14;
/** Dans l'entrée : le pull sur le paillasson, Lou en face, puis à genoux contre lui. */
export const PULL_E: V3 = [0.12, 0, -1.02], LOU_E: V3 = [-0.62, 0, 0.42], LOU_G: V3 = [0.12, 0, -0.42];
/** Dans la chambre : le pull debout AU BORD DU LIT, Lou vient s'y jeter. */
export const LIT: V3 = [1.1, 0, -2.15], LIT_L = 3.0, LIT_P = 1.75, LIT_H = 0.75;
export const CALIN_CH: V3 = [0.35, LIT_H + 0.14, -1.52];
/** Le papa dans sa cabine. */
export const PAPA_C: V3 = [0.25, 0, -0.75];
/** À quel point l'effet est lancé : 0 → 1 → s'apaise une fois les manches refermées. */
export const magie = (d: Donnees, T: number): number => { const e = E(d); return k01(T, e.souffle, e.haut) * (1 - 0.82 * k01(T, e.pile, e.pile + 1.1)); };
/** Est-on dans le souvenir (papa) ? */
export const souvenir = (d: Donnees, T: number): boolean => seg(d, T) === "papa" && T < E(d).retour;

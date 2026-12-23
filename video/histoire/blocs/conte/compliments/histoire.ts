/**
 * « On paye tout en compliments. Et moi, j'suis nulle » (humour-compliments) — le TEMPS : découpage calé sur les mots, événements nommés, places.
 * PUR (aucun DOM). Indices des mots : `npx tsx scripts/mots.ts humour-compliments`.
 */
import { f, horloge, t, type Donnees } from "../atelier/temps";
import type { V3 } from "../fleurs/poses";
import { trajet, type Trajet } from "../physique/mouvement";
export { bavarde, dit, f, N, t, type Donnees } from "../atelier/temps";

export const DECOUPE = [
  ["s1p1", 0, 0], ["s1p2", 0, 5],
  ["s2p1", 1, 0], ["s2p2", 1, 7], ["s2p3", 1, 13], ["s2p4", 1, 18],
  ["s3p1", 2, 0], ["s3p2", 2, 7], ["s3p3", 2, 13],
  ["s4p1", 3, 0], ["s4p2", 3, 11], ["s4p3", 3, 16], ["s4p4", 3, 21],
  ["s5p1", 4, 0], ["s5p2", 4, 7], ["s5p3", 4, 14],
  ["s6p1", 5, 0], ["s6p2", 5, 8], ["s6p3", 5, 9], ["s6p4", 5, 11], ["s6p5", 5, 15],
  ["s7p1", 6, 0], ["s7p2", 6, 9], ["s7p3", 6, 14], ["s7p4", 6, 21], ["s7p5", 6, 25],
  ["s8p1", 7, 0],
  ["s9p1", 8, 0], ["s9p2", 8, 4], ["s9p3", 8, 8],
  ["s10p1", 9, 0], ["s11p1", 10, 0],
] as const;
export const H = horloge(DECOUPE);
export type Plan = (typeof DECOUPE)[number][0];
/** boutique ; vague = la même sans comptoir (il flotte) ; pleine = remplie de pains ; rue ; palier */
export type Lieu = "boutique" | "vague" | "pleine" | "rue" | "palier";
export function lieuDe(d: Donnees, T: number): Lieu {
  const p = H.seg(d, T);
  if (p === "s4p4" || p.startsWith("s5")) return "rue";
  if (p.startsWith("s6")) return "palier";
  if (p === "s8p1") return T < E(d).vague ? "boutique" : "vague";
  if (p === "s9p1") return "vague";
  if (p === "s9p2" || p === "s9p3" || p === "s10p1" || p === "s11p1") return "pleine";
  return "boutique";
}

// ------------------------------------------------------------------ Événements (s)
export type Ev = ReturnType<typeof calcul>;
const memo = new WeakMap<Donnees, Ev>();
export const E = (d: Donnees): Ev => memo.get(d) ?? (memo.set(d, calcul(d)), memo.get(d)!);
function calcul(d: Donnees) {
  const c = (p: Plan) => H.bornes(d, p)[0], fc = (p: Plan) => H.bornes(d, p)[1];
  const surf = c("s9p1");
  return {
    c, fc,
    /** la mouche se pose, patine, tombe */ mouche: c("s1p2") + 0.02, tombe: c("s1p2") + 1.25,
    /** le voyant FAUX s'allume (avant même qu'il hurle) */ faux: c("s2p1") + 0.1,
    /** le client paye : le compliment part, VRAI, la baguette arrive */ paye: t(d, 1, 13) + 0.12, vrai: t(d, 1, 15) + 0.02, donne: t(d, 1, 17) + 0.05,
    /** le porte-compliments s'ouvre, une mite en sort */ mite: t(d, 1, 21) - 0.05,
    vrais: t(d, 2, 5),
    /** elle montre la porte ; la porte se dégonde */ montre: t(d, 2, 10) - 0.1, degonde: t(d, 2, 12) + 0.12,
    /** la piécette tombe, roule, tombe du comptoir */ piece: c("s3p3") + 0.1, bord: fc("s3p3") - 0.24,
    /** mamie Rose s'accoude */ accoude: t(d, 3, 2) - 0.1,
    pleure: t(d, 3, 11) + 0.02, pousse: c("s4p3") - 0.25, lunettes: t(d, 3, 18) - 0.12, milliard: t(d, 3, 27),
    /** Kévin colle ses notes */ colle1: t(d, 4, 4) + 0.02, colle2: t(d, 4, 14) + 0.1, dort: t(d, 4, 9),
    /** la porte de la propriétaire */ ouvre: t(d, 5, 6) + 0.1, oreille1: t(d, 5, 12) - 0.02, oreille2: t(d, 5, 13) + 0.12, ferme: t(d, 5, 17) + 0.1,
    /** retour chez Dédé */ entre: c("s7p1") + 0.05, pose: t(d, 6, 8) + 0.06, larme: t(d, 6, 30) + 0.15,
    /** la machine tremble ; silence ; VRAI explose ; la vague (plan large) ; elle saute sur le comptoir ; surf */
    tremble: t(d, 7, 0) + 0.25, gros: t(d, 7, 3) + 0.38, boum: surf - 1.12, vague: surf - 0.74, saut: surf - 0.72, surf,
    finVague: c("s9p2"), tete: t(d, 8, 4), nulle: t(d, 8, 8), lina: t(d, 8, 11),
    serre: c("s10p1") + 0.1, grande: t(d, 9, 5), toi: t(d, 10, 1), /** le croissant qui tombe sur le crâne de Dédé */ pluie: t(d, 10, 1) + 0.95,
    fin: d.fin,
  };
}

// ------------------------------------------------------------------ Places — la boulangerie : comptoir le long de x (z = 0), Dédé derrière (z < 0), clients devant (z > 0)
export const ECH = { lina: 0.8, dede: 1.1, rose: 0.9, kevin: 1.0, proprio: 1.02 };
export const H_C = 1.12;
export const COMPTOIR = { x0: -1.7, x1: 2.9, z: 0.45 };
/** la machine à vérifier les compliments, posée sur le comptoir comme une caisse */
export const MACHINE: V3 = [1.12, H_C, 0];
export const ZMUR = -4.2, ZVITRE = 8.0, XMUR = 4.7, PLAFOND = 5.0;
/** porte de la boutique (dans la vitrine) */
export const PORTE: V3 = [3.45, 0, ZVITRE];
export const D1: V3 = [-0.55, 0, -1.2];
export const LINA1: V3 = [-2.08, 0.46, -0.3]; // debout sur un cageot, au bout du comptoir
export const D2: V3 = [-0.12, 0, -1.2];
export const LINA2: V3 = [0.02, 0, 1.45];
export const LINA3: V3 = [-0.55, 0, 1.45];
export const CLIENTS: V3[] = [[-0.85, 0, 3.3], [1.2, 0, 3.4], [-0.2, 0, 4.9], [2.0, 0, 4.9]];
export const PAYEUR: V3 = [0.2, 0, 1.55];
export const ROSE4: V3 = [0.12, 0, 1.55];
export const ROSE4B: V3 = [0.88, 0, 3.75];
/** le four à roulettes : sa place contre le mur, puis devant le comptoir (plan « prenez l'four ») */
export const FOUR0: V3 = [-3.4, 0, -3.35];
export const XFOUR = -0.72;
/** Dédé derrière le four : le four roule 1,25 u devant lui */
export const jFour = (d: Donnees): Trajet => trajet([[XFOUR, 0.92], [XFOUR, 1.95]], E(d).pousse, 0.85, { ryFin: 0 });
// ------------------------------------------------------------------ La rue (elle file vers −z)
export const Y_TR = 0.14;
export const KEVIN5: V3 = [-3.5, Y_TR, 0.4];
export const POTELET: V3 = [-2.62, Y_TR, 0.62];
/** la limousine-caddie roule vers nous, au milieu de la rue */
export const jLimo = (d: Donnees): Trajet => trajet([[0.62, -3.6], [0.62, -0.7]], E(d).c("s4p4") - 0.45, 0.85, { ryFin: 0 });
export const CARTON5: V3 = [-3.75, Y_TR, 0.2];
// ------------------------------------------------------------------ Le palier : la porte de la propriétaire est dans le mur z = −1
export const PROPRIO6: V3 = [0, 0, -0.55];
export const LINA6: V3 = [0.02, 0, 1.25];
export const LINA6A: V3 = [-0.72, 0, 1.15];
// ------------------------------------------------------------------ Après l'avalanche
export const D9: V3 = [-0.05, 0, -1.25];
export const LINA10: V3 = [0.0, 0, 1.5];
export const LINA11: V3 = [-0.62, 0, 1.45];
export const ROSE11: V3 = [0.68, 0, 1.4];
export const cap = (a: V3, b: V3): number => Math.atan2(b[0] - a[0], b[2] - a[2]);

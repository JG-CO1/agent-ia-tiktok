/**
 * « Une vétérinaire prête une voix aux animaux » (veto-une-minute) — PUR : découpage calé sur les mots, lieux, positions, instants clés et LE sablier.
 * Tout se déduit des mots (`t`, `f`) et des coupes : aucune seconde en dur, chaque plan reste juste si une scène s'allonge ou raccourcit.
 * 1 u ≈ 0,6 m. +z vers nous. Nino a 12 ans (éch. 0,8) ; il y a huit ans, 0,5.
 */
import { PI, borne, k01, lisse, mel, type V3 } from "../fleurs/poses";
import { cut, f, horloge, t, type Donnees } from "../atelier/temps";

export const DECOUPE = [
  ["s1p1", 0, 0], ["s1p2", 0, 4], ["s1p3", 0, 6],
  ["s2p1", 1, 0], ["s2p2", 1, 10],
  ["s3p1", 2, 0], ["s3p2", 2, 4], ["s3p3", 2, 12],
  ["s4p1", 3, 0], ["s4p2", 3, 5], ["s4p3", 3, 11], ["s4p4", 3, 18],
  ["s5p1", 4, 0], ["s5p2", 4, 9],
  ["s6p1", 5, 0],
  ["s7p1", 6, 0], ["s7p2", 6, 5],
  ["s8p1", 7, 0], ["s8p2", 7, 3], ["s8p3", 7, 7], ["s8p4", 7, 11], ["s8p5", 7, 14],
  ["s9p1", 8, 0], ["s9p2", 8, 6], ["s9p3", 8, 10],
  ["s10p1", 9, 0], ["s10p2", 9, 7],
  ["s11p1", 10, 0], ["s11p2", 10, 4], ["s11p3", 10, 9],
  ["s12p1", 11, 0], ["s12p2", 11, 4],
  ["s13p1", 12, 0], ["s13p2", 12, 4], ["s13p3", 12, 8], ["s13p4", 12, 11], ["s13p5", 12, 19],
  ["s14p1", 13, 0],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export const H = horloge(DECOUPE);
export type Plan = (typeof DECOUPE)[number][0];

// ------------------------------------------------------------------ Lieux
export type Lieu = "cabinet" | "attente" | "couloir" | "chambre" | "immeuble" | "facade" | "entree" | "jadis";
const OU: Partial<Record<Plan, Lieu>> = {
  s3p1: "attente", s3p2: "attente", s3p3: "attente", s4p1: "attente", s4p2: "couloir", s4p3: "chambre", s4p4: "immeuble", s5p1: "entree", s5p2: "entree",
  s8p1: "jadis", s8p2: "jadis", s8p3: "jadis", s8p4: "jadis", s8p5: "jadis", s11p1: "entree", s11p2: "entree",
  s13p1: "chambre", s13p2: "couloir", s13p3: "facade", s13p4: "couloir", s13p5: "couloir", s14p1: "couloir",
};
export const lieuDe = (d: Donnees, T: number): Lieu => OU[H.seg(d, T)] ?? "cabinet";

// ------------------------------------------------------------------ Tailles et places
export const EN = 0.8, EP = 0.5, EV = 1.06, EA = 1.0, /** Biscotte aujourd'hui, et chiot */ EB = 0.9, EC = 0.44;
/** Table d'examen : ronde et basse, les vieux chiens montent tout seuls. */
export const TABLE = { c: [0.85, 0, -0.15] as V3, r: 1.5, h: 0.24 };
/** Le sablier posé entre eux, sur le bord de la table. */
export const SAB: V3 = [-0.14, TABLE.h, -0.34], SAB_H = 1.12, SAB_R = 0.33;
export const NINO_C: V3 = [-1.12, 0, 0.12], RN = PI / 2 - 0.55;
export const BIS_C: V3 = [1.12, TABLE.h, -0.02], RB = -PI / 2 + 0.62;
/** Desserte aux gants, derrière Nino. */
export const DESSERTE: V3 = [-2.55, 0, -0.62], DESS_H = 1.24;
/** Le grand sablier « TORTUE » : contre le mur, ou devant pour la démonstration. */
export const TORTUE_MUR: V3 = [-3.35, 0, -2.45], TORTUE_AV: V3 = [-0.98, 0, 0.05];
/** Salle d'attente. */
export const CHATTE_P: V3 = [-2.95, 0, -0.75], BASSE: V3 = [-1.3, 0, -0.25], BASSE_H = 0.92, PERCHOIR: V3 = [1.62, 0, -0.95], PERCH_H = 1.5, CHAISE_N: V3 = [-0.42, 0, -2.2], PORTE_A = { x0: 1.95, l: 1.6 }, /** assise de la chaise de Nino */ ASSISE_N = 0.488;
/** Couloir : porte de Nino (charnière à gauche), fenêtre, coussin, fond du couloir. */
export const ZC = -1.6, PORTE_N = { x0: -0.98, l: 1.6, h: 3.4 }, FEN_C = { x: 1.95, y: 2.08, l: 1.5, h: 1.75 }, COUSSIN: V3 = [-0.1, 0, -0.45], FOND: number = -9.6;
/** Entrée : la porte de l'appartement au milieu du mur du fond. */
export const ZE = -2.7, PORTE_E = { x0: -0.9, l: 1.8, h: 3.5 }, VALISE_P: V3 = [1.5, 0, -1.35];
/** Chambre d'il y a huit ans. */
export const LIT_J: V3 = [-1.55, 0, -1.75], ARMOIRE: V3 = [1.95, 0, -2.75], FEN_J = { x: 0.0, y: 2.95, l: 1.7, h: 1.9 }, ZJ = -3.5, CHIOT: V3 = [-0.42, 0, 0.75], RC = PI / 2 - 0.3;
/** Chambre d'aujourd'hui. */
export const LIT_N: V3 = [-0.35, 0, -1.35], REVEIL: V3 = [-0.62, 1.0, 1.15], /** hauteur du lit bas, assise au bord */ LIT_H = 0.42, BORD_LIT: V3 = [-0.35, 0, -0.66];
/** Immeuble en coupe : 4 étages, 3 pièces. */
export const IMM = { l: 3.1, h: 3.0, y0: 1.1, z: 0, p: 2.4 };
export const pieceDe = (i: number): { x: number; y: number; et: number; col: number } => { const et = Math.floor(i / 3), col = i % 3; return { x: (col - 1) * IMM.l, y: IMM.y0 + et * IMM.h, et, col }; };
/** Ordre où les fenêtres s'allument (une par une) ; la pièce 4 est la chambre de Nino, déjà allumée par la lampe. */
export const ORDRE = [4, 5, 1, 3, 7, 8, 0, 6, 2, 10, 9, 11];

// ------------------------------------------------------------------ Instants
const calc = (d: Donnees) => {
  const c = (p: Plan) => H.bornes(d, p)[0], z = (p: Plan) => H.bornes(d, p)[1];
  const retourne = t(d, 5, 0) - 0.02, dix = c("s10p1") + 0.1, vide = f(d, 11, 3) - 0.12;
  const parle: Array<[number, number]> = [[t(d, 0, 0) - 0.02, f(d, 0, 0) + 0.02]]; // image 0 : le collier s'allume tout seul
  for (const [s, a, b] of [[6, 5, 8], [7, 0, 16], [8, 10, 13], [10, 0, 8]] as const) for (let k = a; k <= b; k++) if (f(d, s, k) - t(d, s, k) > 0.06) parle.push([t(d, s, k), f(d, s, k)]);
  const debutAll = t(d, 3, 18) + 0.05, finAll = f(d, 3, 21) + 0.1;
  return {
    c, z, retourne, pose6: retourne + 0.62, dix, vide,
    /** les dix derniers grains : le dernier tombe sur « vide » */ grains: Array.from({ length: 10 }, (_, i) => mel(dix + 0.15, vide - 0.26, (i / 9) ** 0.96)),
    parle,
    // 1. l'image 0
    flip: 0.02, bond: 0.03, gants: 0.24,
    // 2. la tortue
    tourne: t(d, 1, 10) + 0.02, eteint: f(d, 1, 14) + 0.02, prend: t(d, 1, 5),
    // 3. salle d'attente
    gamelle: t(d, 2, 0) - 0.05, oublie: t(d, 2, 9), repart: t(d, 2, 11) - 0.1, aile: t(d, 2, 18) - 0.1, cava: t(d, 2, 21),
    // 4. trois heures
    clac: t(d, 3, 11) + 0.06, wouf4: [c("s4p2") + 0.12, c("s4p2") + 0.62, t(d, 3, 7) + 0.42, t(d, 3, 9) + 0.12], sursaut: t(d, 3, 14) - 0.12,
    allume: ORDRE.map((_, i) => mel(debutAll, finAll, i / (ORDRE.length - 1))),
    // 8. le cauchemar
    armoire: c("s8p1") + 0.02, penche: c("s8p2"), wouf8: t(d, 7, 7) + 0.06, eclate: Math.min(t(d, 7, 7) + 0.42, t(d, 7, 9)), caresse: t(d, 7, 15) - 0.1,
    // 9. de rien
    hausse: t(d, 8, 12) - 0.08, genou: f(d, 8, 13) + 0.12,
    // 10. mille questions
    ouvre: t(d, 9, 5) - 0.12, une: t(d, 9, 10) - 0.1,
    // 11. la porte
    ferme: t(d, 10, 3) + 0.05, ouvre2: t(d, 10, 6) + 0.12, front: c("s11p3") + 0.05,
    // 12. vide
    wouf12: t(d, 11, 6) - 0.1, queue: t(d, 11, 7) - 0.05,
    // 13. merci
    clac13: t(d, 12, 2) - 0.1, wouf13: [t(d, 12, 5) - 0.05, t(d, 12, 7) + 0.05], rideau: c("s13p3") + 0.12, posecou: t(d, 12, 15) - 0.1, monte: t(d, 12, 16) + 0.05, porte13: c("s13p5") + 0.02, demi: t(d, 12, 22) - 0.1, merci: t(d, 12, 23),
    fin: d.fin,
  };
};
const memo = new WeakMap<Donnees, ReturnType<typeof calc>>();
export const E = (d: Donnees): ReturnType<typeof calc> => { let e = memo.get(d); if (!e) memo.set(d, (e = calc(d))); return e; };

// ------------------------------------------------------------------ Le sablier : une seule horloge pour toute la minute
/** Part de sable encore en haut (1 → 0), en continu depuis le retournement ; les dix derniers grains tombent un par un. */
export function niveau(d: Donnees, T: number): number {
  const e = E(d);
  if (T < e.c("s2p1")) return 1 - 0.02 * borne(T / Math.max(0.5, e.c("s2p1"))); // l'image 0 : la minute vient de commencer
  if (T <= e.pose6) return 1;
  return Math.max(0, 1 - (T - e.pose6) / Math.max(0.5, e.dix - e.pose6));
}
/** Chute de chaque dernier grain : < 0 encore en haut, 0..1 en train de tomber, 1 posé. */
export const chutes = (d: Donnees, T: number): number[] => E(d).grains.map((g) => borne((T - g) / 0.26, -1, 1));
/** Lumière du collier : elle monte et descend doucement avec chaque mot de Biscotte (jamais un clignotement sec). */
export function lueur(d: Donnees, T: number): number {
  const e = E(d);
  if (T < e.c("s1p2")) return 0.55 + 0.45 * k01(T, 0.0, 0.16);
  if (T < e.c("s2p1")) return mel(1, 0.6, k01(T, e.c("s1p2"), e.c("s1p2") + 0.4));
  if (T < e.pose6 || T > e.vide + 0.45) return 0;
  const fond = 0.42 * k01(T, e.pose6, e.pose6 + 0.35) * (1 - k01(T, e.vide, e.vide + 0.4));
  let k = 0;
  for (const [a, b] of e.parle) if (T > a - 0.1 && T < b + 0.3) k = Math.max(k, lisse(borne((T - a + 0.1) / 0.14)) * (1 - lisse(borne((T - b) / 0.3))));
  return fond + (1 - 0.42) * k * (fond > 0 ? 1 : 0);
}
/** Ouverture de la gueule quand il parle : à peine. */
export function gueule(d: Donnees, T: number): number {
  for (const [a, b] of E(d).parle) if (T >= a && T <= b) return 0.16 + 0.14 * Math.abs(Math.sin((T - a) * 15));
  return 0;
}
/** Aboiement parti à `t0` : 0..1..0 en 0,3 s. */
export const wouf = (T: number, t0: number): number => (T < t0 || T > t0 + 0.34 ? 0 : Math.sin(PI * borne((T - t0) / 0.34)) ** 0.7);
export const woufs = (T: number, L: number[]): number => Math.max(0, ...L.map((x) => wouf(T, x)));
export { cut };

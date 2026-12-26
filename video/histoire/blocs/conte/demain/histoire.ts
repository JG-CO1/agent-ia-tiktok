/**
 * « Le moi de demain est entré dans ma cuisine. » (humour-demain) — le TEMPS : découpage calé sur les mots, événements nommés, places, et LA PORTE JAUNE
 * (angle du battant, ampoule, volet des jours : une seule mécanique pour toutes les arrivées). PUR (aucun DOM). Indices : `npx tsx scripts/mots.ts humour-demain`.
 *
 * TROIS IDÉES D'ACCROCHE (0 à 3 s), écrites avant de dessiner :
 *  1. GARDÉE : la porte jaune s'ouvre d'un coup de pied ; Théo en ciré rouge, une pile d'assiettes plus haute que lui, nez à nez avec… Théo, cuillère dans la bouche. Même mèche,
 *     même grimace au même instant ; une page du calendrier (« DEMAIN ») se colle sur la figure du premier. Bandeau « ILS SONT DEUX ?! ».
 *  2. Six garçons identiques autour d'une table, une louche en maillet. Drôle, mais ça dévoile la scène 7.
 *  3. Un garçon au bras plâtré se regarde passer en skate. Mystérieux, mais il faut connaître la règle pour en rire.
 */
import { dit, f, horloge, t, type Donnees } from "../atelier/temps";
import { PI, alea, borne, fen, k01, lisse, mel, pt, sursaut, tr, type V3 } from "../fleurs/poses";
export { PI, alea, borne, dit, f, fen, k01, lisse, mel, pt, sursaut, t, tr };
export { N, type Donnees } from "../atelier/temps";
export type { V3 };

export const DECOUPE = [
  ["s1p1", 0, 0], ["s1p2", 0, 4], ["s1p3", 0, 8],
  ["s2p1", 1, 0], ["s2p2", 1, 5], ["s2p3", 1, 10], ["s2p4", 1, 15],
  ["s3p1", 2, 0], ["s3p2", 2, 9], ["s3p3", 2, 11], ["s3p4", 2, 12], ["s3p5", 2, 14], ["s3p6", 2, 17],
  ["s4p1", 3, 0], ["s4p2", 3, 6], ["s4p3", 3, 18],
  ["s5p1", 4, 0], ["s5p2", 4, 6],
  ["s6p1", 5, 0],
  ["s7p1", 6, 0], ["s7p2", 6, 10],
  ["s8p1", 7, 0], ["s8p2", 7, 6], ["s8p3", 7, 9],
  ["s9p1", 8, 0], ["s9p2", 8, 6], ["s9p3", 8, 8],
  ["s10p1", 9, 0], ["s10p2", 9, 8], ["s10p3", 9, 13],
  ["s11p1", 10, 0], ["s11p2", 10, 5], ["s11p3", 10, 8], ["s11p4", 10, 13],
  ["s12p1", 11, 0],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export const H = horloge(DECOUPE);
export type PlanF = (typeof DECOUPE)[number][0];
/** m1, m2 : les deux miniatures, posées exprès, hors du film. */
export type Plan = PlanF | "m1" | "m2";
/** sale = la cuisine d'avant ; vide = le même décor sans la vaisselle (elle vole) ; propre = après les douze minutes */
export type Lieu = "sale" | "vide" | "propre";
export const planDe = (d: Donnees, T: number): Plan => (T >= 200 ? (T < 201.9 ? "m1" : "m2") : H.seg(d, T));
export const lieuDe = (d: Donnees, T: number): Lieu => { const p = planDe(d, T); return p === "s10p1" ? "vide" : /^s1[0-2]/.test(p) ? "propre" : "sale"; };

// ------------------------------------------------------------------ Événements (s)
const calcul = (d: Donnees) => {
  const c = (p: PlanF) => H.bornes(d, p)[0], fc = (p: PlanF) => H.bornes(d, p)[1];
  const part = (p: PlanF, k: number) => c(p) + k * (fc(p) - c(p));
  const v = c("s2p2"), vl = (fc("s2p2") - v) / 1.36, tj = t(d, 4, 1) - 0.16, tv = t(d, 4, 2) - 0.06, dv = tv - tj;
  return {
    c, fc,
    /** 1 : il arrive devant l'autre */ arrive: c("s1p2") - 0.14, /** la page du calendrier part, se colle, tombe */ page: c("s1p3") - 0.1, colle: c("s1p3") + 0.2, decolle: c("s2p1") + 0.62,
    /** 2 : l'assiette glisse, est rattrapée, repart, se repose */ glisse: v + 0.1 * vl, attrape: v + 0.5 * vl, relance: v + 0.72 * vl, repose: v + 1.12 * vl, moi: t(d, 1, 13), ah: t(d, 1, 15),
    /** 3 */ avoue: t(d, 2, 1), dossier: c("s3p3") + 0.42 * (fc("s3p3") - c("s3p3")), yaourt: t(d, 2, 13), quel: t(d, 2, 14), bouge: t(d, 2, 19) - 0.02,
    /** 4 */ porte4: t(d, 3, 2), entre4: t(d, 3, 3) + 0.05, lui1: t(d, 3, 18), lui2: t(d, 3, 21),
    /** 5 : mercredi claque la porte, jeudi passe, vendredi entre */ claque1: c("s5p1") + 0.05, jeudi: tj, claque2: tj + 0.68 * dv, vendredi: tv, platre: t(d, 4, 5), evite: t(d, 4, 9),
    /** 6 : la pancarte cogne, passe, se lève */ samedi: c("s6p1") + 0.06, cogne: part("s6p1", 0.16), passe: part("s6p1", 0.32), leve: part("s6p1", 0.56),
    /** 7 */ tape1: t(d, 6, 1), tape2: t(d, 6, 3), faute: t(d, 6, 6), hier: t(d, 6, 10),
    /** 8 */ nappe: c("s8p1") + 0.18, oeil: c("s8p2") + 0.22 * (fc("s8p2") - c("s8p2")), mange: c("s8p2") + 0.42 * (fc("s8p2") - c("s8p2")), referme: c("s8p2") + 0.78 * (fc("s8p2") - c("s8p2")), classique: t(d, 7, 9),
    /** 9 */ soeur: t(d, 8, 3) - 0.1, sept: t(d, 8, 6), parfait: t(d, 8, 8), balais: t(d, 8, 9) + 0.02,
    /** 10 : le ballet part, tout se fige */ ballet: c("s10p1"), fige: Math.min(f(d, 9, 3) - 0.05, c("s10p1") + 0.62 * (fc("s10p1") - c("s10p1"))), rien: t(d, 9, 9), check: c("s10p3") + 0.1,
    /** 11 */ porte11: t(d, 10, 2), age: t(d, 10, 6), lunettes: t(d, 10, 8) + 0.1, chute: t(d, 10, 13), sourire: Math.min(f(d, 10, 15) + 0.05, fc("s11p4") - 0.8), saute: fc("s11p4") - 0.42,
    question: c("s12p1"), fin: d.fin,
  };
};
const memo = new WeakMap<Donnees, ReturnType<typeof calcul>>();
export const E = (d: Donnees): ReturnType<typeof calcul> => { let e = memo.get(d); if (!e) memo.set(d, (e = calcul(d))); return e; };

// ------------------------------------------------------------------ Tailles et places
/** Théo (tous), la sœur, Théo à soixante-dix ans. */
export const ET = 0.78, ES = 0.94, EV = 0.82;
/** Plafond : assez haut pour ne jamais voir le haut d'un mur. */
export const PLAF = 11;
export const CUIS = { x0: -7, x1: 7, zf: -4.1, z1: 13 };
/** La porte jaune : ouverture et charnière (à droite). */
export const PO = { x0: 0.25, x1: 2.15, h: 3.5, z: -4.1 }, XP = 1.2;
/** La table ronde : centre, rayon, hauteur. */
export const TAB: V3 = [-2.2, 0, 1], RT = 1.05, HT = 0.92, SIEGE_T = 0.36;
/** Le calendrier et l'ardoise au mur. */
export const CAL: V3 = [-0.78, 2.35, -4.02], ARD: V3 = [-2.72, 3.15, -4.05];
/** Le plan de travail et l'évier. */
export const H_PLAN = 1.22, Z_PLAN = -3.0, X_EVIER = -5.15;
export const RADIA: V3 = [4.75, 0, -3.72], L_RAD = 2.5, H_RAD = 1.35;

// ------------------------------------------------------------------ LA PORTE JAUNE
const OUVERT = 1.76;
/** Angle du battant (rad, 0 = fermé, s'ouvre vers nous, charnière à droite). */
export function angPorte(d: Donnees, T: number): number {
  const p = planDe(d, T), e = E(d), claque = (x: number) => 0.05 * Math.max(0, sursaut(T, x, 26, 0.06));
  if (p === "s1p1" || p === "s1p2") { const u = borne(T / 0.2); return mel(1.12, OUVERT + 0.18, 1 - (1 - u) ** 2) - 0.16 * k01(T, 0.2, 0.42) + 0.05 * sursaut(T, 0.42, 16, 0.12) * (T > 0.42 ? 1 : 0); }
  if (p === "s1p3" || p.startsWith("s2") || p === "m1") return OUVERT;
  if (p.startsWith("s3")) return 0;
  if (p === "s4p1") return OUVERT * (0.24 * k01(T, e.porte4, e.porte4 + 0.22) + 0.76 * k01(T, e.porte4 + 0.24, e.porte4 + 0.62));
  if (p.startsWith("s4")) return OUVERT;
  if (p === "s5p1") {
    if (T < e.jeudi) return OUVERT * (1 - k01(T, e.claque1, e.claque1 + 0.18)) + claque(e.claque1 + 0.18);
    if (T < e.vendredi - 0.02) return OUVERT * k01(T, e.jeudi, e.jeudi + 0.17) * (1 - k01(T, e.claque2, e.claque2 + 0.16)) + claque(e.claque2 + 0.16);
    return OUVERT * k01(T, e.vendredi - 0.02, e.vendredi + 0.17) * (1 - k01(T, e.platre + 0.42, e.platre + 0.6)) + claque(e.platre + 0.6);
  }
  if (p === "s6p1") return OUVERT * k01(T, e.samedi, e.samedi + 0.22);
  if (p === "s9p1") return OUVERT * k01(T, e.c("s9p1") + 0.16, e.c("s9p1") + 0.62);
  if (p === "s9p2" || p === "s9p3" || p === "m2" || p === "s10p3" || p === "s11p2") return OUVERT;
  if (p === "s11p1") return OUVERT * k01(T, e.porte11 - 0.1, e.porte11 + 0.75);
  if (p === "s12p1") return 1.22 + 0.03 * Math.sin(T * 2.3);
  return 0;
}
/** Le volet des jours : texte d'avant, texte d'après, avancement du basculement (0..1). */
export function volet(d: Donnees, T: number): { a: string; b: string; k: number } {
  const p = planDe(d, T), e = E(d), L: Array<[number, string]> = [[-9, "AUJOURD'HUI"], [0.03, "DEMAIN"], [e.c("s4p1") + 0.3, "APRÈS-DEMAIN"], [e.c("s5p1") + 0.02, "MERCREDI"], [e.jeudi - 0.1, "JEUDI"], [e.vendredi - 0.08, "VENDREDI"], [e.samedi - 0.02, "SAMEDI"], [e.hier + 0.1, "HIER"], [e.c("s9p1") + 0.2, "OUPS"], [e.fige - 0.2, "FINI !"],
    [e.c("s11p1") + 0.1, "DANS 1 AN"], [e.c("s11p1") + 0.36, "DANS 10 ANS"], [e.c("s11p1") + 0.62, "DANS 30 ANS"], [e.c("s11p1") + 0.9, "DANS 57 ANS"], [e.question - 0.3, "À DEMAIN !"]];
  if (p === "m1") return { a: "DEMAIN", b: "DEMAIN", k: 1 }; if (p === "m2") return { a: "OUPS", b: "OUPS", k: 1 };
  let i = 0; for (let j = 0; j < L.length; j++) if (T >= L[j][0]) i = j;
  return { a: L[Math.max(0, i - 1)][1], b: L[i][1], k: borne((T - L[i][0]) / 0.24) };
}
/** L'ampoule au-dessus de la porte (0 éteinte .. 1) : elle s'allume à chaque arrivée, en douceur (jamais un clignotement). */
export function ampoule(d: Donnees, T: number): number {
  const p = planDe(d, T), e = E(d), m = (a: number, b: number, x: number, l = 0.2) => mel(a, b, k01(T, x, x + l));
  if (p === "s1p1") return m(0.35, 1, 0.02); if (/^s[12]/.test(p) && p.length === 4 && !/^s1[0-2]/.test(p)) return 1;
  if (p.startsWith("s3")) return 0.25; if (p === "s4p1") return m(0.1, 1, e.c("s4p1") + 0.12, 0.25); if (p.startsWith("s4")) return 1;
  if (p === "s5p1") return T < e.jeudi - 0.2 ? 1 - 0.55 * k01(T, e.jeudi - 0.5, e.jeudi - 0.25) : T < e.claque2 + 0.1 ? m(0.45, 1, e.jeudi - 0.18, 0.2) : 0.7 + 0.3 * k01(T, e.vendredi - 0.1, e.vendredi + 0.15);
  if (p === "s6p1") return m(0.35, 1, e.samedi - 0.04); if (p === "s9p1") return m(0.3, 1, e.c("s9p1") + 0.05, 0.25);
  if (p === "s11p1") return k01(T, e.c("s11p1") + 0.05, e.c("s11p1") + 0.5) * (0.78 + 0.14 * Math.sin(T * 9) + 0.08 * Math.sin(T * 5.3 + 1));
  if (p === "s11p2" || p === "s11p3") return 0.82 + 0.1 * Math.sin(T * 6);
  if (p === "s11p4") return (0.85 + 0.65 * k01(T, e.saute - 0.22, e.saute)) * (T > e.saute ? 0 : 1);
  if (p === "s12p1") return 0; return p === "s10p1" || p === "s10p2" ? 0.5 : 1;
}

// ------------------------------------------------------------------ Qui parle, mot par mot (une seule bouche à la fois)
type MotDe = { s: number; k: number; qui: string };
const memoQ = new WeakMap<Donnees, MotDe[]>();
export function quiDit(d: Donnees): MotDe[] {
  let m = memoQ.get(d); if (m) return m; m = [];
  const n: number[] = [];
  for (const w of d.mots as ReadonlyArray<{ scene: number; texte: string; muet?: boolean }>) {
    const s = w.scene, k = (n[s] = (n[s] ?? -1) + 1), q = (t(d, s, k) + f(d, s, k)) / 2, R = d.rep.filter((x) => x.scene === s), r = [...R].reverse().find((x) => q >= x.debut - 0.03) ?? R[0];
    if (!w.muet && !/^[^\p{L}\d]+$/u.test(w.texte)) m.push({ s, k, qui: r?.perso ?? "theo" });
  }
  memoQ.set(d, m); return m;
}
/** Aujourd'hui raconte en voix off ; il ne parle à l'écran que sur ces mots-là : [scène, premier, dernier]. */
const ECRAN: Array<[number, number, number]> = [[1, 15, 15], [2, 0, 13], [2, 17, 19], [3, 18, 20], [6, 4, 9], [10, 13, 15], [11, 0, 10]];
export type Voix = "theo" | "demain" | "apres" | "vendredi" | "soeur" | "vieux";
export function parle(d: Donnees, T: number, qui: Voix): 0 | 1 | 2 {
  for (const w of quiDit(d)) if (w.qui === qui && T >= t(d, w.s, w.k) && T <= f(d, w.s, w.k)) return qui === "theo" && !ECRAN.some(([s, a, b]) => w.s === s && w.k >= a && w.k <= b) ? 0 : dit(d, T, w.s, w.k, w.k);
  return 0;
}

/**
 * « Règle n°34 » (regle-attendre) — le TEMPS : découpage calé sur les mots, lieux, événements nommés, places, trajets, et LE bronze
 * (une seule table d'instants par partie du corps : il monte, et ne redescend qu'à « Quand même »). PUR (aucun DOM). Indices : `npx tsx scripts/mots.ts regle-attendre`.
 */
import { dit, f, horloge, t, type Donnees } from "../atelier/temps";
import { PI, alea, borne, fen, k01, lisse, mel, type V3 } from "../fleurs/poses";
import { parcouru, trajet, type P2, type Trajet } from "../physique/mouvement";
export { PI, alea, borne, dit, f, fen, k01, lisse, mel, t };
export { N, type Donnees } from "../atelier/temps";
export type { V3 };

export const DECOUPE = [
  ["signe", 0, 0], ["cloche", 0, 3], ["doigts", 0, 4],
  ["panneau", 1, 0], ["interdit", 1, 7], ["statue", 1, 11], ["vrai", 1, 16],
  ["place", 2, 0], ["dame", 2, 8], ["gardien", 2, 12], ["monsieur", 2, 16],
  ["moi", 3, 0], ["ami", 3, 3], ["quatre", 3, 6], ["promis", 3, 11],
  ["cinq", 4, 0], ["pigeon", 4, 2],
  ["six", 5, 0], ["pieds", 5, 2],
  ["partir", 6, 0], ["mais", 6, 3],
  ["nuit", 7, 0], ["menton", 7, 4],
  ["bottes", 8, 0], ["petite", 8, 1], ["pyjama", 8, 4],
  ["onattend", 9, 0],
  ["assise", 10, 0], ["quandmeme", 10, 4], ["doigt", 10, 6],
  ["regarde", 11, 0], ["quarante", 11, 8], ["effet", 11, 14],
  ["soir", 12, 3], ["assoit", 12, 7], ["trois", 12, 13],
  ["abonne", 13, 0], ["demain", 13, 6], ["question", 13, 9],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export const H = horloge(DECOUPE);
export type Plan = (typeof DECOUPE)[number][0];
/** jour, soir, nuit = la même place à trois lumières ; fete = la ville est descendue ; angleJ/S/N = le même angle de rue, vide, trois fois. */
export type Lieu = "jour" | "soir" | "nuit" | "fete" | "angleJ" | "angleS" | "angleN";
const LIEU: Record<Plan, Lieu> = {
  signe: "jour", cloche: "jour", doigts: "jour", panneau: "jour", interdit: "jour", statue: "jour", vrai: "jour", place: "jour", dame: "jour", gardien: "jour", monsieur: "jour",
  moi: "jour", ami: "jour", quatre: "jour", promis: "angleJ", cinq: "angleS", pigeon: "soir", six: "soir", pieds: "soir", partir: "soir", mais: "soir",
  nuit: "angleN", menton: "nuit", bottes: "nuit", petite: "nuit", pyjama: "nuit", onattend: "nuit", assise: "nuit", quandmeme: "nuit", doigt: "nuit", regarde: "nuit", quarante: "nuit", effet: "nuit",
  soir: "fete", assoit: "fete", trois: "fete", abonne: "fete", demain: "fete", question: "fete",
};
/** Miniatures : deux scènes posées hors du film (T ≥ 200) ; 201 = Malo à moitié en bronze, 202 = Lucie et le monsieur. */
export const MINI = 200;
export const lieuDe = (d: Donnees, T: number): Lieu => (T >= MINI ? (T < 201.5 ? "jour" : "nuit") : LIEU[H.seg(d, T)]);
export const estAngle = (ou: string): boolean => ou.startsWith("angle");

// ------------------------------------------------------------------ La place : où est quoi
/** Malo, Lucie, le monsieur. */
export const EM = 0.8, EL = 0.6, EV = 1.0;
/** LE banc, devant la fontaine ; hauteur d'assise commune. */
export const HB = 0.46, LB = 4.6;
export const BANC: V3 = [0, 0, 0.8];
/** Places assises : Malo seul au milieu, puis poussé ; Lucie à sa droite (à gauche de l'image). */
export const XM0 = 0.0, XM1 = 0.52, XL = -0.74, ZA = BANC[2] - 0.1;
export const FONT: V3 = [0.3, 0, -4.4];
/** Le banc du monsieur, sous l'horloge à deux faces. */
export const BV: { p: V3; ry: number; l: number } = { p: [3.7, 0, -1.2], ry: -0.22, l: 2.9 };
export const HORL: V3 = [3.9, 0, -2.45];
const dansBV = (x: number, z: number): V3 => [BV.p[0] + Math.cos(BV.ry) * x + Math.sin(BV.ry) * z, 0, BV.p[2] - Math.sin(BV.ry) * x + Math.cos(BV.ry) * z];
export const surBV = dansBV;
/** Le monsieur est à droite de son banc ; la place vide est à gauche (côté fontaine). Lucie s'y assoit. */
export const XV = 0.62, XLV = -0.86, PV = dansBV(XV, -0.1), PLV = dansBV(XLV, -0.1), XVP = 0.86;
/** Le panneau de la règle, et l'homme qui attend tout seul (la preuve). */
export const PAN: V3 = [-10.2, 0, 3.4], SEUL: V3 = [13.4, 0, 2.4];
/** Le balcon du père, en face. */
export const PERE: V3 = [-2.95, 3.62, -11.35];

// ------------------------------------------------------------------ Événements (s)
const calcul = (d: Donnees) => {
  const c = (p: Plan) => H.bornes(d, p)[0], fc = (p: Plan) => H.bornes(d, p)[1], q = (p: Plan, k: number) => mel(c(p), fc(p), k);
  return {
    c, fc, q, fin: d.fin,
    /** l'ouverture : cinq doigts, un par un, pendant le signe ; puis la main sur le banc : cloche */ d0: [0, 0.2, 0.4, 0.6, 0.78].map((k) => q("signe", k) - 0.04), yeux: q("signe", 0.42), frappe: c("cloche") + 0.2, regardeMain: t(d, 0, 4),
    /** il toque sur le panneau */ toque: t(d, 1, 7) + 0.12, toque2: t(d, 1, 9) - 0.02,
    /** l'homme seul devient une statue */ homme0: t(d, 1, 11) - 0.1, homme1: t(d, 1, 15) + 0.35, pige1: t(d, 1, 16) + 0.12,
    /** « ils sont douze » : envol */ envol2: c("place") + 0.35,
    lance: c("moi") + 0.35, tend: t(d, 3, 3) + 0.05,
    pigVient: c("pigeon") - 0.05, pigPose: t(d, 4, 4) - 0.02, tour1: t(d, 4, 5) + 0.02, cale: t(d, 4, 8) + 0.05,
    leve: t(d, 6, 0) + 0.45, tient: t(d, 6, 2) + 0.25, repose: t(d, 6, 9) - 0.3,
    eteint: t(d, 7, 7) - 0.05, balle: t(d, 7, 5),
    /** les bottes : on les entend avant de les voir */ pas0: t(d, 8, 0) - 1.0, saute: q("bottes", 0.34), pousse: q("bottes", 0.62),
    colle: t(d, 10, 1), casse: t(d, 10, 3) + 0.12, donne: t(d, 10, 4) + 0.12, lache: t(d, 10, 5) + 0.25, bouge: t(d, 10, 8) + 0.02, fele: t(d, 10, 10) - 0.05,
    voit: t(d, 11, 3) - 0.1,
    /** L'EFFET */ monte: c("effet") - 0.35, assis: t(d, 11, 15) - 0.12, colleV: t(d, 11, 15) + 0.1, tic: mel(t(d, 11, 15), t(d, 12, 0), 0.4), oeil: mel(t(d, 11, 15), t(d, 12, 0), 0.5), repart: mel(t(d, 11, 15), t(d, 12, 0), 0.72), jaillit: mel(t(d, 11, 15), t(d, 12, 0), 0.86),
    bouton: t(d, 13, 0) + 0.15, tournePan: t(d, 13, 6) - 0.05,
  };
};
const memo = new WeakMap<Donnees, ReturnType<typeof calcul>>();
export const E = (d: Donnees): ReturnType<typeof calcul> => { let e = memo.get(d); if (!e) memo.set(d, (e = calcul(d))); return e; };

// ------------------------------------------------------------------ LE BRONZE : pour chaque partie, quand il monte [début, fin], et quand il s'écaille
export const PARTIES = ["mainD", "mainG", "avantD", "avantG", "hautD", "hautG", "pied", "tibia", "cuisse", "torse", "menton"] as const;
export type Partie = (typeof PARTIES)[number];
export type Temps = { monte: Record<Partie, [number, number]>; tombe: Record<Partie, [number, number]>; /** cinq doigts, du pouce au petit doigt */ dD: number[]; dG: number[]; fD: number[]; fG: number[] };
const JAMAIS: [number, number] = [1e6, 1e6 + 1];
const rien = (): Record<Partie, [number, number]> => Object.fromEntries(PARTIES.map((p) => [p, JAMAIS])) as Record<Partie, [number, number]>;
const cb = (d: Donnees) => {
  const e = E(d), S = (a: number, n: number, b: number) => Array.from({ length: n }, (_, i) => mel(a, b, i / Math.max(1, n - 1))), non = [1e6, 1e6, 1e6, 1e6, 1e6];
  // 1. l'ouverture (racontée après coup) : la main droite
  const A: Temps = { monte: { ...rien(), mainD: [e.q("signe", 0.72), e.frappe - 0.05], avantD: [t(d, 0, 6), t(d, 0, 8) + 1.4] }, tombe: rien(), dD: e.d0, dG: non, fD: non, fG: non };
  // 2. le récit, depuis quatre heures : il ne redescend jamais avant « Quand même »
  const B: Temps = {
    monte: {
      mainD: [t(d, 4, 6), t(d, 4, 8) + 0.1], mainG: [t(d, 4, 8), t(d, 4, 8) + 0.4], pied: [t(d, 5, 2), t(d, 5, 6) + 0.1], tibia: [t(d, 5, 6), t(d, 5, 6) + 0.7],
      avantD: [t(d, 6, 4), t(d, 6, 9)], avantG: [t(d, 6, 5), t(d, 6, 9) + 0.2], cuisse: [t(d, 7, 4), t(d, 7, 5) + 0.45], hautD: [t(d, 7, 5) + 0.2, t(d, 7, 7)], hautG: [t(d, 7, 5) + 0.3, t(d, 7, 7) + 0.1],
      torse: [t(d, 7, 5) + 0.45, t(d, 7, 8) + 0.1], menton: [t(d, 7, 9) - 0.2, t(d, 7, 9) + 0.35],
    },
    tombe: {
      mainD: [e.fele, e.fele + 0.3], avantD: [e.fele + 0.15, e.fele + 0.5], hautD: [e.fele + 0.35, e.fele + 0.7], torse: [e.fele + 0.5, e.fele + 1.0], menton: [e.fele + 0.75, e.fele + 1.0], hautG: [e.fele + 0.8, e.fele + 1.1], avantG: [e.fele + 0.95, e.fele + 1.25], mainG: [e.fele + 1.1, e.fele + 1.35],
      cuisse: [e.fele + 0.95, e.fele + 1.3], tibia: [e.fele + 1.15, e.fele + 1.5], pied: [e.fele + 1.35, e.fele + 1.7],
    },
    dD: S(e.c("pigeon") + 0.1, 5, t(d, 4, 6)), dG: S(t(d, 4, 5) + 0.1, 5, t(d, 4, 8) + 0.1), fD: [e.fele + 0.2, e.fele + 0.14, e.fele + 0.08, e.fele + 0.02, e.bouge + 0.04], fG: S(e.fele + 1.2, 5, e.fele + 1.45),
  };
  // 3. miniature 1 : à moitié en bronze
  const M: Temps = { monte: { ...rien(), mainD: [0, 1], mainG: [0, 1], avantD: [0, 1], avantG: [0, 1], pied: [0, 1], tibia: [0, 1], cuisse: [0, 1], hautD: [200.6, 201.7], hautG: [200.2, 201.2], torse: [200, 201.75], menton: [1e6, 1e6 + 1] }, tombe: rien(), dD: [0, 0, 0, 0, 0], dG: [0, 0, 0, 0, 0], fD: non, fG: non };
  return { A, B, M };
};
const mb = new WeakMap<Donnees, ReturnType<typeof cb>>();
export function bronze(d: Donnees, T: number): Temps { let x = mb.get(d); if (!x) mb.set(d, (x = cb(d))); return T >= MINI ? x.M : T < E(d).c("moi") ? x.A : x.B; }
/** Part de bronze d'une partie (0..1) : pour la lourdeur du geste, les bruits, les contrôles. */
export const part = (d: Donnees, T: number, p: Partie): number => { const b = bronze(d, T); return borne((T - b.monte[p][0]) / Math.max(1e-3, b.monte[p][1] - b.monte[p][0])) * (1 - borne((T - b.tombe[p][0]) / Math.max(1e-3, b.tombe[p][1] - b.tombe[p][0]))); };

// ------------------------------------------------------------------ L'horloge, la fontaine, la lueur
/** Heure affichée (en heures) : elle avance pendant qu'il attend ; à l'effet, les aiguilles filent. */
export function heure(d: Donnees, T: number): number {
  if (T >= MINI) return T < 201.5 ? 18.02 : 21.7;
  const pl = H.seg(d, T), e = E(d);
  if (T < e.c("panneau")) return 17.55 + 0.01 * T;
  if (T < e.c("moi")) return 17.6;
  if (T < e.c("cinq")) return 15.93 + 0.08 * k01(T, e.c("quatre") + 0.1, e.c("quatre") + 0.5);
  if (T < e.c("six")) return 17.02;
  if (T < e.c("nuit")) return 17.97 + 0.05 * k01(T, e.c("six") + 0.1, e.c("six") + 0.45);
  if (T < e.repart) return 21.7;
  if (pl === "effet") { const u = T - e.repart; return 21.7 + 0.35 * u + 1.6 * u * u; }
  return 20.5;
}
/** Force du jet (0..1) et part d'or de l'eau (0..1). */
export function eau(d: Donnees, T: number): { f: number; or: number; lampe: number } {
  if (T >= MINI) return T < 201.5 ? { f: 0.5, or: 0.1, lampe: 0.4 } : { f: 0.9, or: 1, lampe: 1 };
  const e = E(d), ou = LIEU[H.seg(d, T)];
  if (ou === "fete") return { f: 0.85, or: 0.9, lampe: 1 };
  if (T < e.c("nuit")) return { f: 0.55, or: 0, lampe: ou === "soir" ? 0.45 : 0 };
  if (T < e.repart) { const k = 1 - k01(T, e.eteint, e.eteint + 0.5); return { f: 0.55 * k, or: 0, lampe: k }; }
  return { f: 1.15 * k01(T, e.jaillit, e.jaillit + 0.4), or: 1, lampe: k01(T, e.jaillit - 0.05, e.jaillit + 0.45) };
}
/** La lueur au cœur des statues : une seule montée, douce. */
export const lueur = (d: Donnees, T: number): number => (T >= MINI ? (T < 201.5 ? 0 : 0.75) : T < E(d).oeil || H.seg(d, T) !== "effet" ? (LIEU[H.seg(d, T)] === "fete" ? 0.55 : 0) : k01(T, E(d).repart - 0.1, E(d).jaillit + 0.45));

// ------------------------------------------------------------------ Trajets
const mt = new WeakMap<Donnees, Record<string, Trajet>>();
const garde = (nom: string, fait: (d: Donnees) => Trajet) => (d: Donnees): Trajet => { let m = mt.get(d); if (!m) mt.set(d, (m = {})); return (m[nom] ??= fait(d)); };
const passe = (pts: P2[], s: number, T1: number, v: number, o: Parameters<typeof trajet>[3] = {}): Trajet => trajet(pts, T1 - s / v - 0.16, v, o);
/** Lucie arrive dans la nuit : d'abord ses bottes. */
export const J_LUCIE = garde("lucie", (d) => trajet([[-5.2, 3.3], [-2.2, 2.5], [XL - 0.3, 1.68]], E(d).pas0 - 0.4, 2.6, { ryFin: 0.5, arrivee: E(d).saute }));
/** Lucie court jusqu'au banc du monsieur. */
export const J_LUCIE2 = garde("lucie2", (d) => { const a = surBV(XLV, 0.75); return trajet([[0.5, 2.7], [2.6, 2.0], [a[0] + 0.12, a[2] + 0.9], [a[0], a[2]]], E(d).c("effet") - 1.7, 2.4, { arrivee: E(d).monte }); });
/** Deux passants qui se dépêchent (personne n'attend seul). */
export const J_PASSE = garde("passe", (d) => passe([[-11, 2.95], [-3, 2.95], [8, 2.6]], 7.6, E(d).c("place"), 1.7));
export const J_PASSE2 = garde("passe2", (d) => passe([[-3, -0.6], [-15, -0.8]], 3.4, E(d).c("panneau"), 1.4));
/** La ville descend : dix personnes, chacune sa chaise ou son thermos. */
export const VILLE: Array<{ a: P2; m?: P2; b: P2; r: number }> = [
  { a: [-8.8, 3.2], b: [-3.5, 2.1], r: 0.6 }, { a: [-8.5, 5.4], b: [-2.35, 3.7], r: 0.45 }, { a: [8.6, 5.4], b: [3.3, 2.1], r: -0.5 }, { a: [7.6, 7.2], b: [2.35, 3.7], r: -0.45 }, { a: [4.9, 0.2], m: [2.7, -0.4], b: [0.86, -1.15], r: -0.05 }, { a: [-6.6, -0.15], m: [-2.7, -0.2], b: [-0.88, -1.1], r: 0.1 },
];
export const J_VILLE = (k: number) => garde(`ville${k}`, (d) => { const v = VILLE[k], P: P2[] = v.m ? [v.a, v.m, v.b] : [v.a, v.b], l = P.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - P[i][0], p[1] - P[i][1]), 0); return trajet(P, E(d).c("soir") - (l - 3.2 - 0.5 * (k % 3)) / 1.5, 1.5, { ryFin: v.r }); });

/** Bouche de celui ou celle qui parle à l'image : Malo nous raconte (panneau, bouton, question), et répond ; Lucie. */
export function parle(d: Donnees, T: number, qui: "malo" | "lucie"): 0 | 1 | 2 {
  const D = (s: number, a: number, b: number) => dit(d, T, s, a, b), pl = H.seg(d, T);
  if (qui === "lucie") return D(8, 0, 0) || D(9, 0, 3) || D(9, 5, 7) || D(9, 10, 10) || D(11, 14, 15);
  if (pl === "panneau" || pl === "interdit") return D(1, 0, 10);
  if (pl === "doigts") return D(0, 4, 8);
  if (pl === "moi" || pl === "ami") return D(3, 0, 5);
  if (pl === "abonne" || pl === "demain" || pl === "question") return D(13, 0, 17);
  return D(9, 4, 4) || D(9, 8, 9);
}
/** Pas réels d'un trajet humain (un son par appui). */
export function pas(j: Trajet, ech = 1): number[] { const n = 0.62 * ech * borne(0.72 + 0.13 * j.v, 0.7, 1.55), r: number[] = []; let s = n * 0.7; for (let T = j.t0; T <= j.t1; T += 1 / 60) if (parcouru(j, T) >= s) { r.push(T); s += n; } return r; }

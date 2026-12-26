/**
 * « Règle n°36 » (regle-laisse) — le TEMPS : découpage calé sur les mots, lieux, événements nommés, et LE paramètre de la vidéo : `efface(d, T, main)` (0 = main entière,
 * 1 = verre dépoli), continu d'un plan à l'autre. PUR. Indices des mots : `npx tsx scripts/mots.ts regle-laisse`. Aucune seconde en dur.
 */
import { dit, f, horloge, t, type Donnees } from "../atelier/temps";
import { PI, alea, borne, fen, k01, lisse, mel, type V3 } from "../fleurs/poses";
import { parcouru, trajet, type P2, type Trajet } from "../physique/mouvement";
export { PI, alea, borne, dit, f, fen, k01, lisse, mel, parcouru, t, trajet };
export { N, type Donnees } from "../atelier/temps";
export type { P2, Trajet, V3 };

export const DECOUPE = [
  ["tasse", 0, 0], ["cuillere", 0, 5], ["compte", 0, 9],
  ["panneau", 1, 0], ["laisse1", 1, 7], ["laisse2", 1, 16], ["tesmains", 1, 22],
  ["petit", 2, 0], ["faittout", 2, 5], ["deuxdoigts", 2, 9],
  ["savait", 3, 0], ["pain", 3, 6], ["rideaux", 3, 8], ["velo0", 3, 10],
  ["ans80", 4, 0], ["gentil", 4, 7], ["tante", 4, 14], ["voisin", 4, 20],
  ["courses", 5, 0], ["vaisselle", 5, 2], ["boutons", 5, 4], ["aidait", 5, 9], ["effacait", 5, 11],
  ["dimanche", 6, 0], ["rien", 6, 7],
  ["pardon", 7, 0], ["merci", 7, 6],
  ["velo", 8, 0], ["jypas", 8, 9], ["montres", 8, 13],
  ["undoigt", 9, 0], ["cambouis", 9, 4], ["deux", 9, 7], ["dix", 9, 9],
  ["tiens", 10, 0], ["non", 10, 2],
  ["lendemain", 11, 0], ["rue", 11, 3],
  ["abonne", 12, 0], ["demain", 12, 6], ["question", 12, 9],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export const H = horloge(DECOUPE);
export type Plan = (typeof DECOUPE)[number][0];
/** cuisine = en couleurs ; terne = la même, éteinte ; vague = la même, redessinée pendant que les couleurs reviennent en cercle ; rue = la rue en pente ; garage = vu du fond, ouvert sur la rue. */
export type Lieu = "cuisine" | "terne" | "vague" | "rue" | "garage";
const LIEU: Record<Plan, Lieu> = {
  tasse: "cuisine", cuillere: "cuisine", compte: "cuisine", panneau: "rue", laisse1: "rue", laisse2: "rue", tesmains: "rue", petit: "rue", faittout: "rue", deuxdoigts: "rue",
  savait: "cuisine", pain: "cuisine", rideaux: "cuisine", velo0: "garage", ans80: "cuisine", gentil: "cuisine", tante: "cuisine", voisin: "cuisine",
  courses: "rue", vaisselle: "cuisine", boutons: "cuisine", aidait: "cuisine", effacait: "terne", dimanche: "terne", rien: "terne", pardon: "terne", merci: "terne",
  velo: "terne", jypas: "terne", montres: "terne", undoigt: "vague", cambouis: "vague", deux: "vague", dix: "vague", tiens: "cuisine", non: "cuisine",
  lendemain: "garage", rue: "rue", abonne: "garage", demain: "rue", question: "garage",
};
/** Miniatures : deux scènes posées hors du film (T ≥ 200) ; 201 = Gabin et la tasse ; 202 = mamie, les mains de verre levées. */
export const MINI = 200;
export const lieuDe = (d: Donnees, T: number): Lieu => (T >= MINI ? "cuisine" : LIEU[H.seg(d, T)]);
export const planDe = (d: Donnees, T: number): Plan | "mini1" | "mini2" => (T >= MINI ? (T < MINI + 1.5 ? "mini1" : "mini2") : H.seg(d, T));

// ------------------------------------------------------------------ Tailles et places
/** Gabin, mamie, la tante, le voisin, le petit de six ans. */
export const EG = 0.84, EM = 0.92, ET = 1.0, EV = 1.13, EP = 0.58;
/** La table (centre à l'origine), hauteur des sièges. */
export const HT = 1.2, LT = 2.8, PT = 1.5, HC = 0.5;
export const MAM: { p: V3; ry: number } = { p: [0, 0, -1.2], ry: 0 };
/** Gabin assis au bout de la table. */
export const GAB: { p: V3; ry: number } = { p: [1.92, 0, -0.12], ry: -0.62 };
/** Le point de la nappe où leurs deux mains se posent. */
export const QM: V3 = [0.95, HT + 0.1, -0.52];
/** Gabin debout derrière la table, à côté d'elle, avec le vélo. */
export const GAB2: { p: V3; ry: number } = { p: [1.44, 0, -1.2], ry: -0.16 };
/** La chaise devant la table (« on l'effaçait »). */
export const CHD: V3 = [0, 0, 2.3];
/** Cuisine : mur du fond, murs de côté ; fenêtre et machine à coudre à gauche, armoire et boîte à outils au milieu, four à droite. */
export const MZ = -4.9, MX = 5.2;
export const FEN: V3 = [-2.05, 3.15, MZ], COUT: V3 = [-2.05, 0, MZ + 0.75], ARM: V3 = [0.12, 0, MZ + 0.5], HARM = 3.05, FOUR: V3 = [2.25, 0, MZ + 0.8];
export const OUTILS: V3 = [ARM[0], HARM, ARM[2] + 0.12];
/** Rue : plate devant (z > 0), elle monte vers le fond. */
export const PENTE = 0.13;
export const solRue = (_x: number, z: number): number => { const u = -z; return u <= -1 ? 0 : u < 1 ? (PENTE * (u + 1) * (u + 1)) / 4 : PENTE * u; };
/** Le panneau de la règle ; le garage, à droite de la rue. */
export const PAN: V3 = [0.62, 0, 1.0], GARX = 4.7, GARZ = 0.6;
/** Garage : l'ouverture sur la rue est au fond (z = OUVZ), l'établi au milieu, le banc devant. */
export const OUVZ = -2.6, ETA: V3 = [0, 0, 0.55], HE = 1.28, BANC: V3 = [0, 0, 1.1];

// ------------------------------------------------------------------ Événements (s)
const calcul = (d: Donnees) => {
  const c = (p: Plan) => H.bornes(d, p)[0], fc = (p: Plan) => H.bornes(d, p)[1], q = (p: Plan, k: number) => mel(c(p), fc(p), k);
  return {
    c, fc, q, fin: d.fin,
    boit: q("tasse", 0.86),
    /** la règle : trois passants, trois « laisse » */ l1: t(d, 1, 11) + 0.1, l2: t(d, 1, 17) + 0.02, l3: t(d, 1, 21) - 0.05, regardeMains: t(d, 1, 24) - 0.1,
    bonnet: t(d, 2, 2) - 0.05, compote: t(d, 2, 7), vv: t(d, 2, 12) - 0.16,
    lance: q("savait", 0.3), rattrape: q("savait", 0.68), claque: t(d, 3, 7) + 0.02, tombe: t(d, 3, 9) - 0.05, tourne: t(d, 3, 10),
    souffle: t(d, 4, 5) + 0.05,
    /** les visites en accéléré */ v: [0, 1, 2, 3].map((i) => q("gentil", 0.13 + i * 0.235)),
    prendT: t(d, 4, 14) + 0.42, prendV: t(d, 4, 20) + 0.22, tourneV: t(d, 4, 21) - 0.02, haut: t(d, 4, 21) + 0.78,
    prendC: q("courses", 0.36), prendA: q("vaisselle", 0.4), bouton: t(d, 5, 5),
    pose: t(d, 6, 3) - 0.05, prise: t(d, 6, 5) + 0.05, vide: t(d, 6, 8) - 0.05,
    pardon: t(d, 7, 2) - 0.08, pose1: t(d, 7, 4) - 0.02, merci: t(d, 7, 8) - 0.08, pose2: t(d, 7, 11) - 0.05,
    pousse: q("velo", 0.06), levee: t(d, 8, 2) - 0.15, surTable: t(d, 8, 7) - 0.02,
    baisse: t(d, 8, 10) - 0.05, yeux: t(d, 8, 15) - 0.02,
    /** L'EFFET */ un: t(d, 9, 1), deux: t(d, 9, 8), dix: t(d, 9, 10) - 0.12, boite: t(d, 9, 10) + 0.12,
    donne: t(d, 10, 0) + 0.12, tape: t(d, 10, 2) + 0.12, tape2: t(d, 10, 4) - 0.02,
    leve: t(d, 11, 0) - 0.02, visse: t(d, 12, 0) + 0.06, tournePan: t(d, 12, 6) - 0.02, main: t(d, 12, 17) - 0.1,
  };
};
const memo = new WeakMap<Donnees, ReturnType<typeof calcul>>();
export const E = (d: Donnees): ReturnType<typeof calcul> => { let e = memo.get(d); if (!e) memo.set(d, (e = calcul(d))); return e; };

// ------------------------------------------------------------------ LE paramètre
/** Effacement des mains de mamie : 0 = entières, 1 = du verre dépoli. Une seule courbe par main, sans saut d'un plan à l'autre (hors souvenirs dorés : elles étaient entières). */
export function efface(d: Donnees, T: number, main: "g" | "d"): number {
  if (T >= MINI) return 1;
  const e = E(d), pl = H.seg(d, T);
  if (T < e.c("panneau")) return 1; // l'ouverture : aujourd'hui, presque plus rien
  if (T < e.c("gentil") || ["pain", "rideaux", "velo0", "savait", "ans80"].includes(pl)) return 0;
  const M: Array<[number, number, number]> = [
    ...e.v.map((x, i): [number, number, number] => [x, x + 0.32, 0.115]), // quatre visites
    [e.prendT, e.prendT + 0.7, 0.14], [e.prendV, e.prendV + 0.7, 0.12], [e.prendC, e.prendC + 0.5, 0.08], [e.prendA, e.prendA + 0.45, 0.07], [e.bouton, e.bouton + 0.9, 0.06], [e.c("aidait"), e.fc("aidait"), 0.03], [e.c("effacait"), e.fc("dimanche"), 0.04],
  ];
  let k = 0; for (const [a, b, q] of M) k += q * k01(T, a, b);
  if (main === "d") k -= 0.2 * k01(T, e.un - 0.12, e.un + 0.5) + 0.2 * k01(T, e.deux - 0.16, e.deux + 0.34) + 0.6 * k01(T, e.dix, e.dix + 0.55);
  else k -= k01(T, e.dix, e.dix + 0.6);
  return borne(k);
}
/** Les couleurs autour d'elle : 0 = vives, 1 = éteintes (elle, et tout ce qui l'entoure). */
export function gris(d: Donnees, T: number): number {
  if (T >= MINI) return 0; const e = E(d);
  if (T < e.c("panneau")) return 0.12; if (T < e.c("gentil")) return 0;
  const m = 0.3 * k01(T, e.c("gentil"), e.fc("gentil")) + 0.18 * k01(T, e.prendT, e.fc("tante")) + 0.14 * k01(T, e.prendV, e.fc("voisin")) + 0.14 * k01(T, e.c("courses"), e.fc("vaisselle")) + 0.1 * k01(T, e.c("boutons"), e.fc("boutons")) + 0.14 * k01(T, e.c("aidait"), e.fc("effacait"));
  return borne(m * (1 - k01(T, e.un, e.dix + 0.35)));
}
/** Rayon du cercle de couleurs qui repart de ses mains. */
export function rayon(d: Donnees, T: number): number { const e = E(d); return T >= MINI ? 30 : 1.1 * k01(T, e.un - 0.1, e.un + 0.8) + 0.9 * k01(T, e.deux - 0.1, e.deux + 0.45) + 13 * lisse(borne((T - e.dix) / 1.15)); }

// ------------------------------------------------------------------ Trajets
const mt = new WeakMap<Donnees, Record<string, Trajet>>();
export const garde = (nom: string, fait: (d: Donnees) => Trajet) => (d: Donnees): Trajet => { let m = mt.get(d); if (!m) mt.set(d, (m = {})); return (m[nom] ??= fait(d)); };
/** Trajet déjà lancé quand le plan commence : il est au point `s` (u) à l'instant T1. */
export const passe = (pts: P2[], s: number, T1: number, v: number, o: Parameters<typeof trajet>[3] = {}): Trajet => trajet(pts, T1 - s / v - 0.16, v, o);

/** Bouche de celui ou celle qui parle à l'image (Gabin raconte : il ne parle à l'image que face à nous ou dans ses répliques). */
export function parle(d: Donnees, T: number, qui: "gabin" | "mamie" | "tante" | "voisin"): 0 | 1 | 2 {
  if (T >= MINI) return 0;
  const D = (s: number, a: number, b: number) => dit(d, T, s, a, b), pl = H.seg(d, T);
  if (qui === "mamie") return D(10, 0, 5);
  if (qui === "tante") return pl === "tante" ? D(4, 14, 19) : 0;
  if (qui === "voisin") return pl === "voisin" ? D(4, 20, 21) : 0;
  if (pl === "panneau") return D(1, 0, 6);
  if (pl === "velo" || pl === "jypas" || pl === "montres") return D(8, 9, 15);
  if (pl === "demain") return D(12, 6, 8);
  if (pl === "question") return D(12, 9, 20);
  return 0;
}
/** Instants des appuis d'un trajet (pour les bruits de pas). */
export function pas(j: Trajet, ech: number): number[] {
  const n0 = 0.62 * ech * borne(0.72 + 0.13 * j.v, 0.7, 1.55), n = j.l > 1.2 * n0 ? j.l / (Math.round(j.l / n0 - 0.5) + 0.5) : n0, R: number[] = [];
  for (let T = j.t0, i = 1; T < j.t1; T += 1 / 60) if (parcouru(j, T) >= (i - 0.5) * n) { R.push(T); i++; }
  return R;
}

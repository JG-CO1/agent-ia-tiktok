/**
 * « Règle n°33 » (regle-numero) — le TEMPS : découpage calé sur les mots, lieux, événements nommés, places, et les deux gestes qui reviennent
 * (LE dessert poussé, la poignée de main secrète). PUR (aucun DOM). Tout part d'un mot ou d'une coupe. Indices : `npx tsx scripts/mots.ts regle-numero`.
 */
import { dit, f, horloge, t, type Donnees } from "../atelier/temps";
import { PI, alea, borne, fen, k01, lisse, mel, type V3 } from "../fleurs/poses";
import { parcouru, trajet, type P2, type Trajet } from "../physique/mouvement";
export { PI, alea, borne, dit, f, fen, k01, lisse, mel, t };
export { N, type Donnees } from "../atelier/temps";
export type { V3 };

export const DECOUPE = [
  ["claque", 0, 0], ["polie", 0, 3], ["prenom", 0, 4],
  ["panneau", 1, 0], ["ciel", 1, 7], ["eteint", 1, 12],
  ["six", 2, 0], ["neuf", 2, 7], ["place", 2, 13], ["desserts", 2, 18], ["chanson", 2, 23], ["secrete", 2, 27],
  ["duel", 3, 0], ["feutre", 3, 5],
  ["nuit", 4, 0], ["ecran", 4, 4],
  ["lendemain", 5, 0], ["nouvelle", 5, 6], ["expres", 5, 11],
  ["main", 6, 0], ["photos", 6, 6], ["chante", 6, 14],
  ["remis", 7, 0], ["sens", 7, 4],
  ["midi", 8, 0], ["fond", 8, 6],
  ["plateau", 9, 0], ["enface", 9, 6],
  ["saispas", 10, 0], ["deuxd", 10, 5], ["pourquoi", 10, 10],
  ["tete", 11, 0], ["effet", 11, 4],
  ["zoe", 12, 0], ["recommence", 12, 6], ["debut", 12, 10],
  ["abonne", 13, 0], ["demain", 13, 6], ["question", 13, 9],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export const H = horloge(DECOUPE);
export type Plan = (typeof DECOUPE)[number][0];
/** cour = la cour du collège ; rue = le panneau et le bouton ; toits = la ville vue du ciel ; cantine ; chambre = la nuit. */
export type Lieu = "cour" | "rue" | "toits" | "cantine" | "chambre";
const LIEU: Record<Plan, Lieu> = {
  claque: "cour", polie: "cour", prenom: "cour", panneau: "rue", ciel: "toits", eteint: "toits",
  six: "cantine", neuf: "cantine", place: "cantine", desserts: "cantine", chanson: "cour", secrete: "cour", duel: "cour", feutre: "cour",
  nuit: "chambre", ecran: "chambre", lendemain: "cour", nouvelle: "cour", expres: "cour", main: "cour", photos: "cour", chante: "cour",
  remis: "cour", sens: "cour", midi: "cantine", fond: "cantine", plateau: "cantine", enface: "cantine", saispas: "cantine", deuxd: "cantine", pourquoi: "cantine",
  tete: "cantine", effet: "cantine", zoe: "cantine", recommence: "cantine", debut: "cantine", abonne: "rue", demain: "rue", question: "cantine",
};
/** Miniatures : deux scènes posées hors du film (T ≥ 200) ; 201 = la tresse claque, 202 = le plateau. */
export const MINI = 200;
export const lieuDe = (d: Donnees, T: number): Lieu => (T >= MINI ? (T < 201.5 ? "cour" : "cantine") : LIEU[H.seg(d, T)]);

// ------------------------------------------------------------------ Les trois âges, LA table (la même pour toute la vidéo)
export type Age = 6 | 9 | 13;
/** échelles d'Inès et de Zoé, écart de leur chaise au milieu de la table, hauteur d'assise (deux gros livres à six ans, un coussin à neuf). */
export const AGES: Record<Age, { ei: number; ez: number; x: number; h: number }> = { 6: { ei: 0.6, ez: 0.61, x: 0.93, h: 0.62 }, 9: { ei: 0.74, ez: 0.75, x: 1.05, h: 0.54 }, 13: { ei: 0.86, ez: 0.88, x: 1.17, h: 0.42 } };
export const EI = AGES[13].ei, EZ = AGES[13].ez;
export const TB = { hx: 0.6, z0: -1.0, z1: 0.52, h: 0.96 } as const, Z_CH = -0.35, RY = 0.74;
/** Place assise : côté −1 = Inès (à gauche), +1 = Zoé (à droite). */
export const place = (cote: 1 | -1, age: Age): { p: V3; ry: number } => ({ p: [cote * AGES[age].x, 0, Z_CH], ry: -cote * RY });
export const ageDe = (pl: Plan): Age => (pl === "six" ? 6 : pl === "neuf" ? 9 : 13);

// ------------------------------------------------------------------ LE geste : Zoé pousse le deuxième dessert (une seule fonction : six ans, neuf ans, treize ans, et à la fin)
export const D0: V3 = [0.33, TB.h, -0.56], D2: V3 = [-0.36, TB.h, -0.2], D1: V3 = [0.36, TB.h, -0.12];
const DL = Math.hypot(D2[0] - D0[0], D2[2] - D0[2]), DIR: V3 = [(D2[0] - D0[0]) / DL, 0, (D2[2] - D0[2]) / DL], LACHE = 0.47;
/** `u` = secondes depuis le début du geste. d = le dessert ; h = la main droite de Zoé ; k = main engagée 0..1 ; pen = buste penché. Fini en 1,2 s. */
export function pousse(u: number): { d: V3; h: V3; k: number; pen: number } {
  const s = lisse(borne((u - 0.3) / 0.86)), m = Math.min(s, LACHE), lach = 0.3 + 0.86 * 0.48, d: V3 = [mel(D0[0], D2[0], s), TB.h + 0.045 * (1 - lisse(borne((s - 0.42) / 0.14))), mel(D0[2], D2[2], s)];
  const h: V3 = [mel(D0[0], D2[0], m) - DIR[0] * 0.27, TB.h + 0.17 + 0.16 * (1 - lisse(borne(u / 0.28))), mel(D0[2], D2[2], m) - DIR[2] * 0.27];
  return { d, h, k: k01(u, 0, 0.28) * (1 - k01(u, lach + 0.04, lach + 0.44)), pen: 0.2 * k01(u, 0.1, 0.6) * (1 - k01(u, lach, lach + 0.5)) };
}
export const DUREE_POUSSE = 1.2;

// ------------------------------------------------------------------ La poignée de main secrète (une seule fonction : secrète, toute seule, et qui recommence)
/** Un temps de la poignée (s) : cinq temps. Renvoie, pour un côté (−1 Inès, +1 Zoé), les deux mains autour du milieu `[0,0,0]` à hauteur de hanche : `a` = main du fond, `b` = main de devant. */
export const TEMPS_MAIN = 0.34;
export function poignee(u: number, s: 1 | -1): { a: V3; b: V3 } {
  const Q: Array<{ a: V3; b: V3 }> = [
    { a: [0.52, 1.2, -0.28], b: [0.62, 1.15, 0.4] }, { a: [0.15, 1.45, -0.24], b: [0.66, 1.1, 0.42] }, { a: [0.5, 1.2, -0.28], b: [0.15, 1.36, 0.34] },
    { a: [0.15, 1.5, -0.2], b: [0.15, 1.5, 0.22] }, { a: [0.15, 2.02, -0.2], b: [0.2, 1.98, 0.2] }, { a: [0.5, 1.34, 0.02], b: [0.56, 1.32, 0.3] },
  ];
  const x = borne(u / TEMPS_MAIN, 0, 4.999), i = Math.floor(x), k = lisse(x - i), A = Q[i], B = Q[i + 1], g = (p: V3, q: V3): V3 => [s * mel(p[0], q[0], k), mel(p[1], q[1], k) + 0.05 * Math.sin(PI * k), mel(p[2], q[2], k)];
  return { a: g(A.a, B.a), b: g(A.b, B.b) };
}

// ------------------------------------------------------------------ Événements (s)
/** Zones de la cour : A = l'ouverture et la dispute ; B = la grille (le lendemain) ; C = le préau (tout essayé). */
export const XB = 9, XC = -9;
/** Le banc d'où part le fil neuf, et l'endroit où Zoé rit avec d'autres. */
export const BANC: V3 = [-1.7, 0, -3.3], ZSENS: V3 = [1.3, 0, -0.8];
const calcul = (d: Donnees) => {
  const c = (p: Plan) => H.bornes(d, p)[0], fc = (p: Plan) => H.bornes(d, p)[1];
  return {
    c, fc, fin: d.fin,
    /** la tresse a claqué une fraction de seconde avant l'image 0 */ casse: -0.05, cligne: 0.18, penche: 0.42, tend: t(d, 0, 6) - 0.12,
    /** un seul fil s'éteint */ eteint: t(d, 1, 13) - 0.1, tourneDos: t(d, 1, 15) + 0.1,
    p6: c("six") + 0.5, p9: c("neuf") + 0.24, p13: c("desserts") + 0.3, non: c("place") + 0.12,
    main0: c("secrete") + 0.08, tombe: c("feutre") + 0.18,
    appuie: t(d, 4, 3), clic: t(d, 4, 4) + 0.16,
    vient: c("lendemain"), coucou: t(d, 5, 6) - 0.05, triste: t(d, 5, 14), seuleMain: c("main") + 0.22, rien: t(d, 6, 5), montre: t(d, 6, 9), applaudit: t(d, 6, 17) - 0.05, tape: c("remis") + 0.1, jaillit: t(d, 7, 3) - 0.25,
    arrive: t(d, 7, 6), retombe: t(d, 7, 8),
    poseFeutre: t(d, 8, 2), bruit: t(d, 9, 0) - 0.42, entre: c("plateau") + 0.1, pose: t(d, 9, 3) + 0.12, assied: c("enface") + 0.08,
    regardeD: t(d, 10, 8) - 0.15, hausse: t(d, 10, 11),
    /** L'EFFET : le geste ; un fil sur « non » ; dix ; cent */ p: c("effet") + 0.27, fil1: t(d, 11, 6) - 0.04, dix: mel(t(d, 11, 6), t(d, 12, 0), 0.34), cent: mel(t(d, 11, 6), t(d, 12, 0), 0.62), plein: t(d, 12, 2) + 0.35,
    tendZ: t(d, 12, 3) - 0.1, main1: c("recommence") + 0.1, rire: t(d, 12, 9) + 0.12,
    bouton: t(d, 13, 0) + 0.12, tournePan: t(d, 13, 6) - 0.05, clin: mel(t(d, 13, 14), d.fin, 0.5),
  };
};
const memo = new WeakMap<Donnees, ReturnType<typeof calcul>>();
export const E = (d: Donnees): ReturnType<typeof calcul> => { let e = memo.get(d); if (!e) memo.set(d, (e = calcul(d))); return e; };
/** La cantine s'éclaire : 0 = grise et froide (elle est seule), 1 = chaude, toute la tresse refaite. Une seule montée, jamais un éclair. */
export function clarte(d: Donnees, T: number): number {
  const pl = H.seg(d, T), e = E(d);
  if (pl === "six" || pl === "neuf" || pl === "place" || pl === "desserts") return 0.8;
  if (T < e.fil1) return 0;
  return mel(0.35 * k01(T, e.fil1, e.cent), 1, k01(T, e.dix, e.plein));
}
/** Part de la tresse refaite (0..1) : un fil, dix, cent. */
export const refait = (d: Donnees, T: number): number => { const e = E(d); return T < e.fil1 ? 0 : 0.1 * k01(T, e.fil1, e.fil1 + 0.3) + 0.25 * k01(T, e.dix, e.dix + 0.4) + 0.65 * k01(T, e.cent, e.plein); };

// ------------------------------------------------------------------ Trajets
const mt = new WeakMap<Donnees, Record<string, Trajet>>();
const garde = (nom: string, fait: (d: Donnees) => Trajet) => (d: Donnees): Trajet => { let m = mt.get(d); if (!m) mt.set(d, (m = {})); return (m[nom] ??= fait(d)); };
const passe = (pts: P2[], s: number, T1: number, v: number, o: Parameters<typeof trajet>[3] = {}): Trajet => trajet(pts, T1 - s / v - 0.16, v, o);
/** L'homme de la place : il s'en va, il ne la connaît plus. */
export const J_OUBLI = garde("oubli", (d) => trajet([[1.15, 0.1], [1.4, -1.6], [1.1, -9]], E(d).tourneDos, 1.15, { ry0: -0.75 }));
/** Zoé, le lendemain : elle traverse la cour vers Inès. */
export const J_VIENT = garde("vient", (d) => trajet([[XB + 4.4, -2.6], [XB + 1.12, 0.2]], E(d).vient - 0.9, 2.3, { ryFin: -0.55, arrivee: E(d).coucou - 0.12 }));
/** Après la dispute : chacune de son côté. */
export const J_PART_I = garde("partI", (d) => trajet([[-1.12, 0.1], [-1.7, -1.1], [-3.4, -3.8]], E(d).tombe - 0.35, 1.9, { ry0: 0.7 }));
export const J_PART_Z = garde("partZ", (d) => trajet([[1.12, 0.1], [1.5, -1.4], [1.25, -6]], E(d).tombe - 0.25, 1.9, { ry0: -0.7 }));
/** À six, neuf et treize ans : quelqu'un voudrait la place, elle est gardée. */
export const J_GARCON = garde("garcon", (d) => trajet([[-1.5, -1.6], [-3.1, -1.95], [-6, -1.8]], E(d).non + 0.55, 1.45, { ry0: 0.45 }));
/** Les passants de la rue des règles. */
export const J_RUE = garde("rue", (d) => passe([[-9, -1.5], [9, -1.5]], 7.2, E(d).c("panneau"), 1.5));
export const J_RUE2 = garde("rue2", (d) => passe([[9, -1.5], [-9, -1.5]], 8.6, E(d).c("abonne"), 1.3));
/** Le chariot des desserts traverse le fond, pendant qu'elle est seule. */
export const J_DAME = garde("dame", (d) => passe([[6.2, -2.8], [2.6, -2.8], [-4, -2.8]], 0.5, E(d).c("midi"), 0.95));

/** Bouche de celle qui parle à l'image : Inès nous raconte (panneau, bouton, question), Zoé quand elle lui parle. */
export function parle(d: Donnees, T: number, qui: "ines" | "zoe"): 0 | 1 | 2 {
  const D = (s: number, a: number, b: number) => dit(d, T, s, a, b), pl = H.seg(d, T);
  if (qui === "zoe") return D(5, 6, 10) || D(10, 0, 14) || D(12, 0, 5);
  if (pl === "panneau" || pl === "abonne" || pl === "demain" || pl === "question") return D(1, 0, 6) || D(13, 0, 15);
  return pl === "expres" ? D(5, 11, 15) : 0;
}

/** Pas réels d'un trajet humain (un son par appui). */
export function pas(j: Trajet, ech = 1): number[] { const n = 0.62 * ech * borne(0.72 + 0.13 * j.v, 0.7, 1.55), r: number[] = []; let s = n * 0.7; for (let T = j.t0; T <= j.t1; T += 1 / 60) if (parcouru(j, T) >= s) { r.push(T); s += n; } return r; }

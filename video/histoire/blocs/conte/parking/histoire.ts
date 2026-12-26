/**
 * « Dans ce parking, les voitures qu'on a vendues refont leur dernier voyage » (parking-voiture) — le TEMPS : découpage calé sur les mots, lieux, instants
 * nommés, places, dimensions de LA VERTE, trajets, et la CHANSON (huit notes à nous) avec les bouches qui la chantent. PUR (aucun DOM).
 * Tout part d'un mot ou d'une coupe. Indices : `npx tsx scripts/mots.ts parking-voiture`.
 */
import { f, horloge, t, type Donnees } from "../atelier/temps";
import { trajet, type Trajet } from "../physique/mouvement";
import { PI, borne, k01, type V3 } from "../fleurs/poses";
export { PI, alea, borne, fen, k01, lisse, mel, pt, tr, type M4, type Mb, type Pose, type V3 } from "../fleurs/poses";
export { N, bavarde, dit, f, t, type Donnees } from "../atelier/temps";

export const DECOUPE = [
  ["ouverture", 0, 0], ["roue", 0, 2], ["petale", 0, 5],
  ["ascenseur", 1, 0], ["allee", 1, 6], ["vendues", 1, 14], ["voyages", 1, 18],
  ["notre", 2, 0], ["verte", 2, 4],
  ["ouvre", 3, 0], ["dehors", 3, 4], ["dedans", 3, 8],
  ["tousla", 4, 0], ["papa", 4, 4], ["maman", 4, 7], ["frere", 4, 12], ["moi", 4, 19], ["casque", 4, 23],
  ["souvenais", 5, 0], ["bouchons", 5, 6], ["nul", 5, 10],
  ["coton", 6, 0], ["entendu", 6, 7], ["chantent", 6, 10], ["faux", 6, 13], ["fort", 6, 14], ["bruits", 6, 16],
  ["retro", 7, 0], ["effet", 7, 5],
  ["main", 8, 0], ["enleve", 8, 5],
  ["riais", 9, 0],
  ["remonte", 10, 0], ["vaisselle", 10, 5], ["chantait", 10, 9], ["fin", 10, 13],
  ["comment", 11, 0], ["toujours", 11, 5], ["rien", 11, 9], ["trompette", 11, 15],
  ["question", 12, 0], ["chanson", 12, 6],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export const H = horloge(DECOUPE);
export type Plan = (typeof DECOUPE)[number][0];
/** box = la place de la verte (parking) ; allee = l'allée et l'ascenseur ; ete = la route de l'été (la voiture avance vraiment) ; bouchon ; retro = la suite des rétroviseurs ; cuisine. */
export type Lieu = "box" | "allee" | "ete" | "bouchon" | "retro" | "cuisine";
const LIEU: Record<Plan, Lieu> = {
  ouverture: "box", roue: "box", petale: "box", ascenseur: "allee", allee: "allee", vendues: "allee", voyages: "allee", notre: "box", verte: "box", ouvre: "box", dehors: "box", dedans: "box",
  tousla: "ete", papa: "ete", maman: "ete", frere: "ete", moi: "ete", casque: "ete", souvenais: "ete", bouchons: "bouchon", nul: "bouchon",
  coton: "ete", entendu: "ete", chantent: "ete", faux: "ete", fort: "ete", bruits: "ete", retro: "ete", effet: "retro", main: "ete", enleve: "ete", riais: "ete",
  remonte: "allee", vaisselle: "cuisine", chantait: "cuisine", fin: "cuisine", comment: "cuisine", toujours: "cuisine", rien: "cuisine", trompette: "cuisine", question: "box", chanson: "box",
};
/** Miniatures : deux scènes posées hors du film ; 201 = Louane dans l'or de la portière, 202 = la verte à toute allure entre deux piliers. */
export const MINI = 200;
export const planDe = (d: Donnees, T: number): Plan | "mini1" | "mini2" => (T >= MINI + 1.5 ? "mini2" : T >= MINI ? "mini1" : H.seg(d, T));
export const lieuDe = (d: Donnees, T: number): Lieu => (T >= MINI ? "box" : LIEU[H.seg(d, T)]);

// ------------------------------------------------------------------ Tailles
/** Louane à 13 et à 7 ans ; papa, maman, le petit frère (3 ans) dans la voiture ; papa et le frère (9 ans) aujourd'hui. */
export const EL = 0.8, E7 = 0.58, EP = 0.82, EM = 0.78, EF = 0.46, EP2 = 1.04, EF9 = 0.66;
/** LA VERTE (repère de la voiture : y = 0 au sol, +z = l'avant, +x = le côté du conducteur). Tout en découle. */
export const V = {
  belt: 1.22, toit: 2.64, sol: 0.45, mi: 1.56, me: 1.66, nez: 2.78, cul: -2.86,
  roue: 0.44, rav: 1.8, rar: -2.1,
  /** sièges : hauteur d'assise, face du dossier */ hAv: 0.7, dAv: 0, hAr: 0.66, dAr: -1.72,
  papa: [0.82, 0, 0.21] as V3, maman: [-0.82, 0, 0.2] as V3, petite: [-1.05, 0, -1.565] as V3, grande: [0.08, 0, -1.5] as V3, frere: [1.15, 0, -1.58] as V3,
  volant: [0.82, 1.4, 0.8] as V3, retro: [0, 2.36, 0.98] as V3,
  /** la portière arrière du côté +x, charnière À L'ARRIÈRE (vieille portière qui s'ouvre à l'envers) */ pz0: -1.72, pz1: -0.02,
} as const;
/** L'allée : une voiture tous les `pas`, nez vers l'allée ; l'ascenseur au bout, à z = `asc`. */
export const ALLEE = { pas: 4.3, n: 9, x: 5.35, z0: -3.6, asc: 2.6, plafond: 4.5 } as const;
/** Le box de la verte. */
export const BOX = { pas: 5.7, mur: -5.4, plafond: 4.5, pilX: 2.85, pilZ: -2.6 } as const;
/** La cuisine : mur du fond, évier, porte ouverte. */
export const CUI = { mur: -3.2, h: 11, evX: -0.72, evL: 2.5, evP: 0.95, evH: 1.2, pX0: 0.92, pX1: 2.42, pH: 3.35 } as const;
export const PAPA_C: V3 = [-0.72, 0, -1.72], LOU_C: V3 = [1.52, 0, -2.35];
/** Vitesse de la route de l'été (u/s). */
export const VR = 10;

// ------------------------------------------------------------------ LA CHANSON : huit notes à nous, sans paroles
/** [temps en temps musicaux, degré de la gamme, durée] ; la phrase dure 6 temps. Papa en chante trois, Louane finit les cinq autres. */
export const CHANSON: ReadonlyArray<readonly [number, number, number]> = [[0, 5, 0.9], [1, 8, 0.42], [1.5, 7, 0.42], [2, 5, 0.9], [3, 6, 0.9], [4, 4, 0.42], [4.5, 3, 0.42], [5, 1, 0.95]];
export const MESURE = 6;
export type Note = { t: number; deg: number; dur: number; i: number };
/** Les notes jouées entre `a` et `b`, un temps = `b1` s. */
export function notes(a: number, b: number, b1: number, de = 0, n = 99): Note[] {
  const r: Note[] = [];
  for (let k = 0; k < n; k++) { const m = Math.floor((de + k) / 8), i = (de + k) % 8, q = CHANSON[i], x = a + (m * MESURE + q[0] - CHANSON[de % 8][0]) * b1; if (x >= b) break; r.push({ t: x, deg: q[1], dur: q[2] * b1, i }); }
  return r;
}
/** Bouche qui chante ces notes : grande ouverte à l'attaque, se referme. */
export function chante(T: number, N: Note[]): 0 | 1 | 2 { for (const n of N) if (T >= n.t - 0.03 && T < n.t + n.dur * 0.86) return T < n.t + n.dur * 0.6 ? 2 : 1; return 0; }
/** Temps fort : 1 à l'attaque de la note, retombe (têtes qui dansent, mains qui claquent). */
export function coup(T: number, N: Note[], tau = 0.12): number { let k = 0; for (const n of N) if (T >= n.t - 0.05) k = Math.max(k, T < n.t ? (T - n.t + 0.05) / 0.05 : Math.exp(-(T - n.t) / tau)); return k; }

// ------------------------------------------------------------------ Instants (s)
const calcul = (d: Donnees) => {
  const c = (p: Plan) => H.bornes(d, p)[0], fc = (p: Plan) => H.bornes(d, p)[1];
  const c0 = c("chantent"), r0 = c("retro"), ch = c("chantait"), fi = t(d, 10, 14) - 0.06, tr = t(d, 11, 15) - 0.02, q0 = c("question") + 0.35;
  const B = 0.36, BC = 0.4;
  return {
    c, fc, fin: d.fin,
    /** 0 : le pétale quitte la fenêtre à l'image 0, se pose dans sa main */ pose0: c("petale") + 0.42 * (fc("petale") - c("petale")),
    /** 1 : l'afficheur descend, les portes s'ouvrent */ etage: [0.02, 0.17, 0.32].map((k) => c("ascenseur") + k * (fc("ascenseur") - c("ascenseur"))), ding: c("ascenseur") + 0.34 * (fc("ascenseur") - c("ascenseur")), portes: c("ascenseur") + 0.42 * (fc("ascenseur") - c("ascenseur")),
    /** 2 */ touche2: t(d, 2, 3) - 0.1, doigt: c("verte") + 0.08, doigtF: Math.max(f(d, 2, 5) + 0.05, fc("verte") - 0.25),
    /** 3 */ poignee: t(d, 3, 0) + 0.1, tire: t(d, 3, 2) - 0.02, ouvert: t(d, 3, 3) + 0.42, entre3: c("dedans") + 0.3,
    /** 4 */ salut: c("tousla"), volant: t(d, 4, 4), carte: t(d, 4, 10) - 0.05, ronfle: t(d, 4, 15), boude: t(d, 4, 19), soupir: t(d, 4, 21),
    /** 5 */ chien: c("souvenais") + 0.55, klax: t(d, 5, 6) + 0.05, escargot: c("bouchons"),
    /** 6 : le son s'ouvre */ penche: t(d, 6, 7) - 0.05, son: c0, coton: c("coton"),
    /** 7 */ regard7: t(d, 7, 4) - 0.1, zoom: t(d, 7, 3), entre7: c("effet"), sort7: fc("effet"),
    /** 8 */ tend: c("main") + 0.12, touche: t(d, 8, 4) - 0.05, leve: t(d, 8, 7) - 0.18, ote: f(d, 8, 9) + 0.02,
    /** 9 */ rire: t(d, 9, 4) - 0.1, rireF: fc("riais"),
    /** 10 */ entre10: c("chantait") + 0.05, chanteP: ch + 0.18, chanteL: fi,
    /** 11 */ tourne: c("comment") - 0.02, gonfle: t(d, 11, 9) + 0.25, gonfleP: tr + 0.62, frere11: tr + 0.95, tr,
    /** 12 */ part: c("question"), finQ: f(d, 12, 10),
    /** la chanson : dans la voiture, dans la cuisine, à la fin */
    voiture: notes(c0 + 0.02, t(d, 8, 5) - 0.1, B), sourde: notes(c("coton") - 3 * B, c0 - 0.1, B), papaC: notes(ch + 0.18, ch + 9, BC, 0, 3), louC: notes(fi, fi + 9, BC, 3, 5),
    trompL: notes(tr, tr + 9, 0.3, 3, 5), trompP: notes(tr + 0.75, tr + 9, 0.3, 5, 3), dernier: notes(q0, d.fin - 0.25, B), rires: r0,
  };
};
export type Evts = ReturnType<typeof calcul>;
const memo = new WeakMap<Donnees, Evts>();
export function E(d: Donnees): Evts { let e = memo.get(d); if (!e) memo.set(d, (e = calcul(d))); return e; }

// ------------------------------------------------------------------ Trajets
const memoT = new WeakMap<Donnees, Record<string, Trajet>>();
export type Trajets = Record<"sort" | "marche" | "longe" | "arrive" | "recule" | "remonte" | "avance", Trajet>;
export function trajets(d: Donnees): Trajets {
  let q = memoT.get(d); if (q) return q as Trajets; const e = E(d);
  memoT.set(d, (q = {
    /** elle sort de l'ascenseur, dos à nous */ sort: trajet([[0, 1.5], [0.05, -1.6]], e.c("allee") - 0.6, 1.5, { ry0: PI, ryFin: PI }),
    /** elle avance dans l'allée, face à nous (vue depuis le fond) */ marche: trajet([[0.95, -9.2], [0.85, -15.2]], e.c("vendues") - 0.5, 1.75),
    longe: trajet([[-0.95, -11.0], [-0.95, -17]], e.c("voyages") - 0.5, 1.75),
    arrive: trajet([[3.5, 2.1], [2.95, 0.5]], e.c("notre") - 0.35, 1.5, { ryFin: -0.45 }),
    recule: trajet([[2.3, 0.18], [2.62, 0.9]], e.tire + 0.12, 1.5, { ry0: -1.95, ryFin: -1.25 }),
    remonte: trajet([[0.35, -17], [-0.1, -3]], e.c("remonte") - 0.4, 5.2, { arrivee: e.fc("remonte") + 0.7 }),
    avance: trajet([[LOU_C[0], LOU_C[2]], [1.22, -1.35]], e.c("fin") - 0.1, 1.6, { ry0: -0.55, ryFin: -0.72 }),
  }));
  return q as Trajets;
}
/** Vitesse de la verte : elle tourne toujours à fond, sauf dans les bouchons. */
export const tours = (T: number, v = 1): number => T * 17.5 * v;
export const respireV = (T: number): number => 0.012 * Math.sin(T * 21) + 0.008 * Math.sin(T * 34 + 1);
export const vers = (T: number, a: number, b: number): number => k01(T, a, b);
export const cale = (x: number): number => borne(x);

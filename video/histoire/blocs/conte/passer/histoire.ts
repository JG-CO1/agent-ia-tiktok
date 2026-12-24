/**
 * « J'ai un bouton « PASSER » à côté des gens » (humour-passer) — le TEMPS : découpage calé sur les mots, événements nommés, places, et l'état du bouton
 * (`boutonDe` : où il flotte, son décompte, s'il est enfoncé). PUR (aucun DOM). Indices des mots : `npx tsx scripts/mots.ts humour-passer`.
 *
 * TROIS IDÉES D'ACCROCHE (0 à 3 s) :
 *  1. GARDÉE : la tante en plein récit, bras en croix, bouche grande ouverte ; à côté de sa tête, un énorme bouton « PASSER ▸ » qui rebondit et décompte ; Rayan le découvre.
 *     Tout le monde connaît ce bouton ; le voir à côté d'une VRAIE personne fait sourire et donne envie d'appuyer. La question (« il va le faire ? ») tient douze secondes.
 *  2. Un prof coupé net, la classe déjà dehors : drôle, mais on ne sait pas pourquoi avant 3 s.
 *  3. Un tapis de souvenirs qui défile sous un garçon affolé : beau, trop abstrait pour une première image.
 *
 * RÈGLE DU SAUT (toujours la même) : la main entière appuie, bande de vitesse de 6 images, puis tout a changé d'un cran SAUF la pose et le bras de celui qui a appuyé.
 * Composition des sept sauts : celui qui parle à gauche, le bouton au milieu, celui qui passe à droite. À la fin, c'est Rayan qui est à gauche.
 */
import { dit, f, horloge, t, type Donnees } from "../atelier/temps";
import { PI, borne, fen, k01, lisse, mel, type V3 } from "../fleurs/poses";
import { trajet, type Trajet } from "../physique/mouvement";
export { dit, f, N, t, type Donnees } from "../atelier/temps";

export const DECOUPE = [
  ["s1p1", 0, 0], ["s1p2", 0, 3], ["s1p3", 0, 5], ["s1p4", 0, 12], ["s1p5", 0, 15],
  ["s2p1", 1, 0], ["s2p2", 1, 3], ["s2p3", 1, 9], ["s2p4", 1, 14],
  ["s3p1", 2, 0], ["s3p2", 2, 9],
  ["s4p1", 3, 0], ["s4p2", 3, 5], ["s4p3", 3, 12], ["s4p4", 3, 16], ["s4p5", 3, 20], ["s4p6", 3, 26],
  ["s5p1", 4, 0], ["s5p2", 4, 12], ["s5p3", 4, 17],
  ["s6p1", 5, 0], ["s6p2", 5, 3], ["s6p3", 5, 7], ["s6p4", 5, 10],
  ["s7p1", 6, 0], ["s7p2", 6, 10], ["s7p3", 6, 16],
  ["s8p1", 7, 0], ["s8p2", 7, 6], ["s8p3", 7, 9], ["s8p4", 7, 15],
  ["s9p1", 8, 0], ["s9p2", 8, 5], ["s9p3", 8, 9],
  ["s10p1", 9, 0], ["s10p2", 9, 3], ["s10p3", 9, 6], ["s10p4", 9, 12], ["s10p5", 9, 20], ["s10p6", 9, 23],
  ["s11p1", 10, 0], ["s11p2", 10, 9], ["s11p3", 10, 17],
  ["s12p1", 11, 0], ["s12p2", 11, 3],
] as const;
export const H = horloge(DECOUPE);
export type Plan = (typeof DECOUPE)[number][0] | "mini1" | "mini2";
/** Miniatures posées exprès, hors du film. */
export const MINI1 = 201, MINI2 = 202;
export const planDe = (d: Donnees, T: number): Plan => (T >= 200 ? (T < 201.9 ? "mini1" : "mini2") : H.seg(d, T));
export const scene = (p: Plan): string => (p.startsWith("mini") ? p : p.slice(0, p.indexOf("p")));

/** Un lieu par état du monde : le chiffre monte d'un cran à chaque saut. */
export type Lieu = "table1" | /** miniature : sans écriteau ni lampe */ "tableM" | "table2" | "table3" | "rue1" | "rue2" | "rue3" | "boul1" | "boul2" | "parc1" | "parc2" | "parc3" | "parc4" | "couloir1" | "couloir2" | "theatre" | "theatreF" | "papy1" | "papy2" | "papy3" | "facade" | "douche";
export function lieuDe(d: Donnees, T: number): Lieu {
  const p = planDe(d, T), s = scene(p), e = E(d);
  if (p === "mini1") return "tableM"; if (p === "mini2") return "theatreF";
  if (s === "s1" || s === "s2") return T < e.saut1 ? "table1" : "table2"; if (s === "s3") return "table2";
  if (p === "s4p1") return "rue1"; if (p === "s4p2") return T < e.saut2 ? "boul1" : "boul2"; if (p === "s4p3") return T < e.saut3 ? "rue2" : "rue3"; if (s === "s4") return T < e.saut4 ? "parc1" : "parc2";
  if (s === "s5") return T < e.saut5 ? "couloir1" : "couloir2"; if (s === "s6") return p === "s6p2" ? "theatre" : "theatreF"; if (s === "s7") return T < e.saut6 ? "papy1" : "papy2"; if (s === "s8" || s === "s9") return "papy2";
  if (p === "s10p1" || p === "s10p2") return "facade"; if (p === "s10p6") return "douche"; if (s === "s10") return "table3";
  if (s === "s11") return T < e.saut7 ? "parc3" : "parc4"; return "papy3";
}

// ------------------------------------------------------------------ Événements (s)
export type Ev = ReturnType<typeof calcul>;
const memo = new WeakMap<Donnees, Ev>();
export const E = (d: Donnees): Ev => memo.get(d) ?? (memo.set(d, calcul(d)), memo.get(d)!);
/** la main touche ; le monde saute quatre images plus tard */
const D = 4 / 30;
/** toujours une image entière : l'image d'avant et l'image d'après sont nettes */
const im = (x: number): number => Math.round(x * 30) / 30;
function calcul(d: Donnees) {
  const c = (p: (typeof DECOUPE)[number][0]) => H.bornes(d, p)[0], fc = (p: (typeof DECOUPE)[number][0]) => H.bornes(d, p)[1];
  const a1 = im(t(d, 1, 14) + 0.24), a2 = im(t(d, 3, 11) + 0.06), a3 = im(t(d, 3, 15) + 0.0), a4 = im(t(d, 3, 26) + 0.1), a5 = im(t(d, 4, 4) + 0.02), a6 = im(t(d, 6, 21) + 0.05), a7 = im(t(d, 10, 18) + 0.12);
  return {
    c, fc,
    /** la main touche le bouton */ appui1: a1, appui2: a2, appui3: a3, appui4: a4, appui5: a5, appui6: a6, appui7: a7,
    /** le monde a sauté */ saut1: a1 + D, saut2: a2 + D, saut3: a3 + D, saut4: a4 + D, saut5: a5 + D, saut6: a6 + D, saut7: a7 + D,
    /** image 0 : le bouton rebondit ; Rayan le voit */ vu: 0.42, pop: c("s1p2") + 0.06, reveil: t(d, 0, 17) - 0.08,
    /** la tête de la tante part à gauche, puis à droite : le bouton suit */ penche1: c("s2p2") + 0.1, penche2: c("s2p2") + 0.62,
    /** il touche la crème */ nez: t(d, 2, 11) - 0.1,
    /** « TOUT » : il fait craquer ses doigts */ tout: t(d, 3, 4), chute: a3 + D + 0.14, cheval: t(d, 3, 25) - 0.1,
    /** Inès dit oui ; « à QUOI ?! » */ oui: t(d, 4, 15), quoi: t(d, 4, 19),
    /** LA SCÈNE : le rideau s'ouvre, le projecteur claque, les confettis partent */ rideau: c("s6p1") + 0.06, projo: c("s6p1") + 0.42, grelot: f(d, 5, 10) - 0.48, clap: f(d, 5, 10) + 0.23,
    /** Papy : il se tourne, pose sa main ; la main de Rayan se retire */ tourne: c("s7p1") + 0.25, pose: t(d, 6, 4) + 0.05, part: t(d, 6, 18) - 0.1,
    /** Papy sourit ; « qu'une fois » */ sourit: t(d, 7, 6) - 0.25, epaule: t(d, 7, 11) - 0.05,
    /** il cherche ; il attrape le bouton */ derriere: c("s9p1") + 0.25, cote2: c("s9p1") + 0.95, souleve: c("s9p2") + 0.2, attrape: t(d, 8, 11) + 0.32,
    /** il le jette ; il rebondit sur le camion */ jette: c("s10p1") + 0.42, rebond: c("s10p2") + 0.42,
    /** la photo du jour neuf ; le lama tourne la tête */ photo: t(d, 9, 21) - 0.15, lama: t(d, 9, 25) - 0.06, macher: t(d, 9, 28),
    /** le bouton apparaît à côté de SA tête ; Inès le voit */ sien: t(d, 10, 11), voit: t(d, 10, 14), rit: t(d, 10, 19) + 0.25,
    /** la question : le bouton arrive vers nous, il le repousse */ arrive: t(d, 11, 4) - 0.1, pousse: f(d, 11, 8) + 0.35, fin: d.fin,
  };
}
/** Le saut en cours (pour la bande de vitesse) : écart en secondes au saut le plus proche. */
export const ecartSaut = (d: Donnees, T: number): number => { const e = E(d); return [e.saut1, e.saut2, e.saut3, e.saut4, e.saut5, e.saut6, e.saut7].map((x) => T - x).sort((a, b) => Math.abs(a) - Math.abs(b))[0]; };

// ------------------------------------------------------------------ Places (celui qui parle à gauche, Rayan à droite)
export const ECH = { rayan: 0.84, tante: 1.0, ines: 0.82, kevin: 0.86, papy: 0.98 } as const;
export const cap = (a: V3, b: V3): number => Math.atan2(b[0] - a[0], b[2] - a[2]);
/** chez la tante : elle est debout, il est perché sur un tabouret */
export const TANTE: V3 = [-0.7, 0, -0.14], RY_T = 0.24, RAY1: V3 = [1.0, 0, 0.05], RY_R = -0.6, H_TAB = 0.62;
/** la rue, Rayan vient vers nous */
export const jRue = (d: Donnees): Trajet => trajet([[0.15, -7.2], [0.1, 1.5]], E(d).c("s4p1") - 0.9, 2.35, { ry0: 0, ryFin: 0 });
/** la boulangerie */
export const RAY2: V3 = [1.0, 0, 0.1], CLI2: V3 = [-0.68, 0, -0.1];
/** les lacets */
export const RAY3: V3 = [0.62, 0, 0.1], RY_3 = -0.55;
/** le banc : Kévin debout devant sa place, Rayan assis à droite */
export const S_BANC = 0.52, BANC: V3 = [0.1, 0, -0.55], KEV: V3 = [-0.82, 0, 0.35], RAY4: V3 = [1.05, 0, -0.5], RY_4 = -0.4;
/** le couloir */
export const INES5: V3 = [-0.7, 0, 0.0], RAY5: V3 = [1.0, 0, 0.05];
/** la scène : bord à z = 1.7, plancher à h = 1.1 ; la salle descend vers +z */
export const H_SC = 1.1, RAY6: V3 = [0, H_SC, 0.35], BORD = 1.75;
/** la dame du premier rang */
export const Y_FOSSE = -0.9, DAME6I: V3 = [0.92, Y_FOSSE, BORD + 3.4];
/** le canapé de Papy */
export const S_CAN = 0.5, CANAPE: V3 = [0, 0, -0.75], PAPY: V3 = [-0.78, 0, -0.62], RAY7: V3 = [0.82, 0, -0.62];
/** la fenêtre d'où il jette le bouton */
export const FEN: V3 = [-0.7, 1.35, -2.0], RAY10: V3 = [-0.7, 0.55, -2.55];
/** le banc, à la fin : Rayan à gauche, Inès à droite */
export const RAY11: V3 = [-0.7, 0, 0.1], INES11: V3 = [0.98, 0, 0.05];
export const RAY12: V3 = [0.98, 0, 1.0];

// ------------------------------------------------------------------ Le bouton
export type Bouton = { p: V3; /** taille */ e: number; /** décompte (0 = prêt) */ n: number; /** part du cercle déjà écoulée 0..1 */ u: number; /** enfoncé 0..1 */ appui: number; /** apparition 0..1 */ k: number; /** penché */ rz?: number; ry?: number; rx?: number; /** queue de bulle : -1 vers la gauche, 1 vers la droite, 0 aucune */ queue?: -1 | 0 | 1; opac?: number };
/** Rebond d'apparition : 0 → 1,16 → 1. */
export const pop = (T: number, t0: number): number => { const u = T - t0; return u <= 0 ? 0 : 1 - Math.exp(-u / 0.07) * Math.cos(u * 24); };
/** Décompte 3, 2, 1, prêt : une valeur toutes les `pas` secondes, qui finit à `fin`. */
export function decompte(T: number, fin: number, pas = 0.42): { n: number; u: number } { const r = fin - T; if (r <= 0) return { n: 0, u: 1 }; const n = Math.min(3, Math.ceil(r / pas)); return { n, u: r > 3 * pas ? 0 : 1 - (r / pas - (n - 1)) }; }
const appuie = (T: number, t0: number): number => k01(T, t0 - 0.02, t0 + 0.07);
/** Place du bouton de chaque saut, fixe dans le monde (la main doit le toucher). */
export const BT = { tante: [0.62, 2.76, 0.28] as V3, boul: [0.62, 2.76, 0.3] as V3, lacet: [-0.42, 0.98, 0.62] as V3, kevin: [0.6, 2.6, -0.1] as V3, ines: [0.6, 2.72, 0.28] as V3, papy: [0.5, 2.66, -0.3] as V3, sien: [0.6, 2.7, 0.28] as V3 };
export function boutonDe(d: Donnees, T: number): Bouton | null {
  const p = planDe(d, T), s = scene(p), e = E(d), bob = (a = 0.035) => a * Math.sin(T * 3.1), plus = (q: V3, x = 0, y = 0, z = 0): V3 => [q[0] + x, q[1] + y, q[2] + z];
  /** plus il est près d'être touché, moins il bouge */ const pose = (t0: number, a?: number) => bob(a) * (1 - k01(T, t0 - 0.45, t0 - 0.1));
  if (p === "mini1") return { p: [0.5, 3.0, 0.4], e: 0.74, n: 0, u: 1, appui: 0, k: 1, queue: -1 };
  if (s === "s1") {
    const cyc = (T * 0.62) % 1, saute = 0.13 * Math.abs(Math.sin(T * 7.5)) * Math.exp(-T / 0.55) + 0.1 * Math.abs(Math.sin((T - e.pop) * 9)) * (T > e.pop ? Math.exp(-(T - e.pop) / 0.28) : 0), n = T < 1.34 ? 3 : T < 2.6 ? 2 : T < 4.1 ? 1 : 0;
    return { p: plus(BT.tante, 0, bob() + saute), e: 1 + 0.12 * Math.exp(-T / 0.16) + 0.1 * (T > e.pop ? Math.exp(-(T - e.pop) / 0.12) : 0), n, u: n ? (T < 1.34 ? T / 1.34 : T < 2.6 ? (T - 1.34) / 1.26 : (T - 2.6) / 1.5) : cyc, appui: 0, k: 1, rz: 0.05 * Math.sin(T * 9) * Math.exp(-T / 0.4), queue: -1 };
  }
  if (s === "s2" && T < e.saut1) {
    if (p === "s2p2") { const x = penche(d, T - 0.09); return { p: plus(BT.tante, 0.42 * x, bob() - 0.12 * Math.abs(x)), e: 1, n: 3, u: 0, appui: 0, k: 1, rz: -0.22 * penche(d, T - 0.05), queue: -1 }; }
    const q = decompte(T, e.appui1 - 0.28, 0.42); return { p: plus(BT.tante, 0, pose(e.appui1)), e: 1, n: p === "s2p1" ? 3 : q.n, u: p === "s2p1" ? 0 : q.u, appui: appuie(T, e.appui1), k: 1, queue: -1 };
  }
  if (p === "s4p2" && T < e.saut2) { const q = decompte(T, e.appui2 - 0.2, 0.36); return { p: plus(BT.boul, 0, pose(e.appui2)), e: 0.92, n: q.n, u: q.u, appui: appuie(T, e.appui2), k: pop(T, e.c("s4p2") - 0.1), queue: -1 }; }
  if (p === "s4p3" && T < e.saut3) { const q = decompte(T, e.appui3 - 0.2, 0.3); return { p: plus(BT.lacet, 0, pose(e.appui3, 0.025)), e: 0.78, n: q.n, u: q.u, appui: appuie(T, e.appui3), k: pop(T, e.c("s4p3") - 0.05), queue: 0 }; }
  if (s === "s4" && p !== "s4p1" && p !== "s4p2" && p !== "s4p3" && T < e.saut4) { const n = p === "s4p4" ? 3 : p === "s4p5" ? (T < e.c("s4p5") + 1.1 ? 2 : 1) : 0; return { p: plus(BT.kevin, 0, pose(e.appui4)), e: 0.94, n, u: n ? borne((T - e.c("s4p4")) % 1) : 1, appui: appuie(T, e.appui4), k: 1, queue: -1 }; }
  if (p === "s5p1" && T < e.saut5) { const q = decompte(T, e.appui5 - 0.2, 0.34); return { p: plus(BT.ines, 0, pose(e.appui5)), e: 0.92, n: q.n, u: q.u, appui: appuie(T, e.appui5), k: pop(T, e.c("s5p1") - 0.05), queue: -1 }; }
  if (s === "s7" && T < e.saut6) { const n = T < e.c("s7p2") ? 3 : T < e.part ? 1 : 0, k = p === "s7p1" ? k01(T, e.pose + 0.35, e.pose + 0.95) : 1; return { p: plus(BT.papy, 0, pose(e.appui6, 0.02)), e: 0.76, n, u: n ? 0.5 : 1, appui: appuie(T, e.appui6), k, queue: -1, opac: 0.8 }; }
  if (p === "s9p3" && T < e.attrape + 0.02) return null;
  if (s === "s11" && T > e.sien && T < e.saut7) { const q = decompte(T, e.appui7 - 0.3, 0.75); return { p: plus(BT.sien, 0, pose(e.appui7)), e: 0.92, n: q.n, u: q.u, appui: appuie(T, e.appui7), k: pop(T, e.sien), queue: -1 }; }
  return null;
}
/** « À côté de sa tête ! » : elle se penche à gauche (-1), puis à droite (1) ; tête et bouton suivent. */
export const penche = (d: Donnees, T: number): number => { const e = E(d); return -k01(T, e.penche1, e.penche1 + 0.26) + 1.35 * k01(T, e.penche2, e.penche2 + 0.3) ; };
export { PI, borne, fen, k01, lisse, mel };

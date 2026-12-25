/**
 * « Ma mamie, elle a le wifi. Le code fait trois pages. » (humour-wifi) — le TEMPS : découpage calé sur les mots, événements nommés, places.
 * PUR (aucun DOM). Indices des mots : `npx tsx scripts/mots.ts humour-wifi`.
 *
 * TROIS IDÉES D'ACCROCHE (0 à 3 s), écrites avant de dessiner :
 *  1. GARDÉE : le parchemin du code dévale l'escalier, un chat surfe dessus, il fauche un vase et fonce sur Tiago, qui saute par-dessus. Une catastrophe en cours, une question (c'est QUOI, ce papier ?),
 *     la réponse au plan suivant (le code du wifi, trois pages, et mamie, là-haut, qui n'a pas bougé un cil).
 *  2. Une box posée sous un napperon, deux cierges, un rayon de lumière : on croit à une relique. Drôle, mais rien ne bouge.
 *  3. Quatorze cousins assis par terre qui tapent sur leur téléphone en rythme. Mystérieux, mais ça dévoile la scène 7.
 */
import { dit, f, horloge, t, type Donnees } from "../atelier/temps";
import { PI, alea, borne, fen, k01, lisse, mel, pt, tr, type V3 } from "../fleurs/poses";
export { PI, alea, borne, dit, f, fen, k01, lisse, mel, pt, t, tr };
export { N, type Donnees } from "../atelier/temps";
export type { V3 };

export const DECOUPE = [
  ["s1p1", 0, 0], ["s1p2", 0, 5],
  ["s2p1", 1, 0], ["s2p2", 1, 7], ["s2p3", 1, 10],
  ["s3p1", 2, 0], ["s3p2", 2, 5], ["s3p3", 2, 10],
  ["s4p1", 3, 0], ["s4p2", 3, 6], ["s4p3", 3, 8],
  ["s5p1", 4, 0], ["s5p2", 4, 2], ["s5p3", 4, 4], ["s5p4", 4, 11],
  ["s6p1", 5, 0], ["s6p2", 5, 5], ["s6p3", 5, 8],
  ["s7p1", 6, 0], ["s7p2", 6, 6], ["s7p3", 6, 8],
  ["s8p1", 7, 0], ["s8p2", 7, 4], ["s8p3", 7, 8], ["s8p4", 7, 10],
  ["s9p1", 8, 0], ["s9p2", 8, 9], ["s9p3", 8, 11],
  ["s10p1", 9, 0], ["s10p2", 9, 1], ["s10p3", 9, 5], ["s10p4", 9, 9],
  ["s11p1", 10, 0], ["s11p2", 10, 5],
  ["s12p1", 11, 0], ["s12p2", 11, 4], ["s12p3", 11, 8], ["s12p4", 11, 10],
  ["s13p1", 12, 0], ["s13p2", 12, 6], ["s13p3", 12, 10],
  ["s14p1", 13, 0],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export const H = horloge(DECOUPE);
export type PlanF = (typeof DECOUPE)[number][0];
/** m1, m2 : les deux miniatures, posées exprès, hors du film. */
export type Plan = PlanF | "m1" | "m2";
/** salon = l'escalier, la relique, les chiens ; rue = « dans ma ville » ; galerie = les dix-sept cadres ; champ = le tracteur ; cousins ; touches = la ville clavier ; tricot = le salon, le soir, autour du guéridon ; cuisine = la nuit */
export type Lieu = "salon" | "rue" | "galerie" | "champ" | "cousins" | "touches" | "tricot" | "cuisine";
const LIEU: Record<Plan, Lieu> = {
  s1p1: "salon", s1p2: "salon", s2p1: "salon", s2p2: "salon", s2p3: "salon",
  s3p1: "rue", s3p2: "rue", s3p3: "rue",
  s4p1: "salon", s4p2: "salon", s4p3: "salon",
  s5p1: "galerie", s5p2: "galerie", s5p3: "galerie", s5p4: "galerie",
  s6p1: "champ", s6p2: "champ", s6p3: "champ",
  s7p1: "cousins", s7p2: "cousins", s7p3: "cousins",
  s8p1: "cousins", s8p2: "touches", s8p3: "touches", s8p4: "touches",
  s9p1: "tricot", s9p2: "tricot", s9p3: "tricot", s10p1: "tricot", s10p2: "tricot", s10p3: "cousins", s10p4: "tricot", s11p1: "tricot",
  s11p2: "cuisine", s12p1: "cuisine", s12p2: "cuisine", s12p3: "cuisine", s12p4: "cuisine", s13p1: "cuisine", s13p2: "cuisine", s13p3: "cuisine",
  s14p1: "salon", m1: "tricot", m2: "salon",
};
export const planDe = (d: Donnees, T: number): Plan => (T >= 200 ? (T < 201.9 ? "m1" : "m2") : H.seg(d, T));
export const lieuDe = (d: Donnees, T: number): Lieu => LIEU[planDe(d, T)];

// ------------------------------------------------------------------ Événements (s)
const calcul = (d: Donnees) => {
  const c = (p: PlanF) => H.bornes(d, p)[0], fc = (p: PlanF) => H.bornes(d, p)[1];
  const vit = 1.54 / Math.max(0.5, c("s1p2")), canne = t(d, 1, 10) + 0.02, colle = t(d, 3, 8) + 0.3, connecte = t(d, 11, 4), oui = t(d, 11, 6);
  return {
    c, fc,
    /** l'ouverture : le vase, le saut */ vit, vase: 0.66 / vit, saute: 0.72 / vit,
    envoie: t(d, 1, 4), canne, stylo: canne + 0.3, cahier: canne + 0.62, classeur: canne + 0.96,
    raconte: t(d, 2, 10), pointe: t(d, 3, 2), tetes: t(d, 3, 6) + 0.05, glisse: c("s4p3") - 0.1, colle,
    premier: t(d, 4, 13), montre: t(d, 5, 2), lierre: t(d, 5, 6) - 0.12, frotte: c("s6p3"),
    recule: c("s7p2"), tiret: t(d, 7, 4), cache: f(d, 7, 12) - 0.02,
    mamie: t(d, 8, 0), si: t(d, 8, 9), silence: f(d, 8, 14) - 0.02, mailles: t(d, 8, 13),
    ah: t(d, 9, 0), pose: t(d, 9, 4) + 0.1, dominos: c("s10p3") + 0.06, assis: c("s10p3") + 0.5,
    medor1: t(d, 10, 2) - 0.1, rire: c("s11p2"),
    lettre: t(d, 11, 3) + 0.1, connecte, oui, tombe: oui + 0.18, batterie: c("s12p3"), eteint: f(d, 11, 12) + 0.24,
    boite: t(d, 12, 3), cadenas: t(d, 12, 6), album: t(d, 12, 7) + 0.1, regarde: t(d, 12, 10) + 0.05, assoit: f(d, 12, 10) + 0.12,
    question: c("s14p1"), fin: d.fin,
  };
};
const memo = new WeakMap<Donnees, ReturnType<typeof calcul>>();
export const E = (d: Donnees): ReturnType<typeof calcul> => { let e = memo.get(d); if (!e) memo.set(d, (e = calcul(d))); return e; };

// ------------------------------------------------------------------ Tailles et places
export const ET = 0.8, EM = 0.76;
/** Plafond des intérieurs : assez haut pour ne jamais voir le haut d'un mur. */
export const PLAF = 11;
export type Piece = { x0: number; x1: number; zf: number; z1: number };
export const SALON: Piece = { x0: -5.2, x1: 5.2, zf: -4.6, z1: 13 }, COUSINS: Piece = { x0: -5.4, x1: 5.4, zf: -6.4, z1: 16 }, CUISINE: Piece = { x0: -4.9, x1: 4.9, zf: -3.9, z1: 13 };
/** L'escalier : largeur, pied, marches, palier. */
export const ESC = { x0: -1.65, x1: 1.45, z0: -3.4, n: 11, h: 0.42, g: 0.52 };
export const ESC_HAUT = ESC.n * ESC.h, ESC_Z = ESC.z0 - ESC.n * ESC.g, PALIER = ESC_Z - 2.3;
/** Le parchemin : axe et largeur. */
export const XR = -0.1, LR = 1.3;
export const AUTEL: V3 = [-2.62, 0, -3.75], H_AUTEL = 1.42;
export const TI1: V3 = [0.02, 0, 0.95], MA1: V3 = [0.98, ESC_HAUT, ESC_Z - 0.62];
export const TI2: V3 = [0.78, 0, 1.35], MA2: V3 = [-0.95, 0, 1.0];
/** Le mur des chiens et le fauteuil qui avance tout seul. */
export const MA4: V3 = [2.05, 0, -1.95], TI4: V3 = [3.75, 0, -1.55], H_FAUT = 0.44, FAUT0: V3 = [3.75, 0, -3.72], FAUT1: V3 = [3.75, 0, -1.92], SAL_CAM = 2.9;
/** La galerie : dix-sept cadres tous les `PAS` u. */
export const PAS = 2.3, CADRE_Z = -1.55, cadreX = (i: number): number => i * PAS, MEDOR2 = 17 * PAS + 1.4;
/** Le tricot, le soir : guéridon, chaise de mamie, chaise vide. */
export const GUER: V3 = [0.0, 0, 0.5], H_GUER = 0.98, R_GUER = 0.62, MA9: V3 = [-1.22, 0, 0.55], RY9 = 0.62, VIDE: V3 = [1.2, 0, 0.45], RYV = -0.7, TI9: V3 = [2.05, 0, -0.05], FAUT9: V3 = [0.98, 0, -1.25];
/** La cuisine. */
export const TAB: V3 = [0, 0, 0.0], TABS: V3 = [1.7, 0.96, 1.5], MAK: V3 = [-1.42, 0, 0.35], TIK: V3 = [1.42, 0, 0.35], RYK = 0.72;
/** Les cousins : quatorze, en cercle ouvert vers nous. */
export const CERCLE: V3 = [0, 0, -1.4];
export const placeC = (i: number): { p: V3; ry: number } => { const a = PI + ((i - 6.5) / 13) * 2 * PI * 0.81, rx = 2.75, rz = 3.5, p: V3 = [CERCLE[0] + rx * Math.sin(a), 0, CERCLE[2] + rz * Math.cos(a)]; return { p, ry: Math.atan2(CERCLE[0] - p[0], CERCLE[2] + 1.4 - p[2]) }; };

// ------------------------------------------------------------------ Qui parle, mot par mot
type MotDe = { s: number; k: number; qui: string };
const memoQ = new WeakMap<Donnees, MotDe[]>();
function motsDe(d: Donnees): MotDe[] {
  let m = memoQ.get(d); if (m) return m; m = [];
  const n: number[] = [];
  for (const w of d.mots as ReadonlyArray<{ scene: number; texte: string; muet?: boolean }>) {
    const s = w.scene, k = (n[s] = (n[s] ?? -1) + 1), q = (t(d, s, k) + f(d, s, k)) / 2, R = d.rep.filter((x) => x.scene === s), r = [...R].reverse().find((x) => q >= x.debut - 0.03) ?? R[0];
    if (!w.muet && !/^[^\p{L}\d]+$/u.test(w.texte)) m.push({ s, k, qui: s === 5 && k === 5 ? "tiago" : r?.perso ?? "tiago" });
  }
  memoQ.set(d, m); return m;
}
/** Bouche (0, 1 ou 2) de `qui`, sur ses mots à lui seulement. */
export function parle(d: Donnees, T: number, qui: "tiago" | "mamie" | "cousin"): 0 | 1 | 2 { for (const w of motsDe(d)) if (w.qui === qui && T >= t(d, w.s, w.k) && T <= f(d, w.s, w.k)) return dit(d, T, w.s, w.k, w.k); return 0; }
/** Pour les contrôles : le découpage locuteur par locuteur. */
export const quiDit = motsDe;

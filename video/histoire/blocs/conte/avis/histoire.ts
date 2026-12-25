/**
 * « Ma mère m'a mis deux étoiles. » (humour-avis) — le TEMPS : découpage calé sur les mots, événements nommés, places, et LE TABLEAU DES NOTES.
 * PUR (aucun DOM). Indices des mots : `npx tsx scripts/mots.ts humour-avis`.
 *
 * TROIS IDÉES D'ACCROCHE (0 à 3 s), écrites avant de dessiner :
 *  1. GARDÉE : un panneau de cinq étoiles tombe du plafond et s'accroche, sur son ressort, au-dessus de la tête d'une fille ; trois étoiles s'éteignent, clac clac clac ; la tartine
 *     s'arrête devant sa bouche. Coupe : sa mère appuie sur son téléphone, d'un doigt très sérieux. Une catastrophe, une question (qui note les gens ?), la réponse tout de suite.
 *  2. Un grille-pain sur un podium, sous les confettis : « LE PRÉFÉRÉ ». Drôle, mais ça dévoile la scène 9, et l'héroïne n'est pas là.
 *  3. Un petit chien à lunettes remplit un formulaire : « TRÈS DÉÇU ». Mystérieux, mais lent, et on ne sait pas encore que c'est une famille.
 */
import { dit, f, horloge, t, type Donnees } from "../atelier/temps";
import { PI, alea, borne, fen, k01, lisse, mel, pt, tr, type V3 } from "../fleurs/poses";
export { PI, alea, borne, dit, f, fen, k01, lisse, mel, pt, t, tr };
export { N, type Donnees } from "../atelier/temps";
export type { V3 };

export const DECOUPE = [
  ["s1p1", 0, 0], ["s1p2", 0, 4], ["s1p3", 0, 6],
  ["s2p1", 1, 0], ["s2p2", 1, 6],
  ["s3p1", 2, 0], ["s3p2", 2, 10],
  ["s4p1", 3, 0], ["s4p2", 3, 6],
  ["s5p1", 4, 0], ["s5p2", 4, 7], ["s5p3", 4, 13], ["s5p4", 4, 19],
  ["s6p1", 5, 0], ["s6p2", 5, 4], ["s6p3", 5, 6], ["s6p4", 5, 8],
  ["s7p1", 6, 0],
  ["s8p1", 7, 0], ["s8p2", 7, 4], ["s8p3", 7, 7], ["s8p4", 7, 9],
  ["s9p1", 8, 0], ["s9p2", 8, 6], ["s9p3", 8, 8],
  ["s10p1", 9, 0], ["s10p2", 9, 10], ["s10p3", 9, 14],
  ["s11p1", 10, 0], ["s11p2", 10, 4], ["s11p3", 10, 10],
  ["s12p1", 11, 0], ["s12p2", 11, 5], ["s12p3", 11, 9], ["s12p4", 11, 12],
  ["s13p1", 12, 0],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export const H = horloge(DECOUPE);
export type PlanF = (typeof DECOUPE)[number][0];
/** m1, m2 : les deux miniatures, posées exprès, hors du film. */
export type Plan = PlanF | "m1" | "m2";
/** ciel = la cuisine quand les murs sont partis */
export type Lieu = "cuisine" | "ciel" | "chambre" | "rue" | "salon" | "couloir" | "porche" | "porcheNuit";
const LIEU: Record<Plan, Lieu> = {
  s1p1: "cuisine", s1p2: "cuisine", s1p3: "cuisine",
  s2p1: "chambre", s2p2: "chambre",
  s3p1: "rue", s3p2: "rue",
  s4p1: "cuisine", s4p2: "cuisine",
  s5p1: "salon", s5p2: "salon", s5p3: "salon", s5p4: "cuisine",
  s6p1: "couloir", s6p2: "cuisine", s6p3: "couloir", s6p4: "porche", s7p1: "porche",
  s8p1: "cuisine", s8p2: "cuisine", s8p3: "cuisine", s8p4: "cuisine",
  s9p1: "cuisine", s9p2: "cuisine", s9p3: "cuisine",
  s10p1: "cuisine", s10p2: "salon", s10p3: "salon",
  s11p1: "cuisine", s11p2: "cuisine", s11p3: "cuisine",
  s12p1: "cuisine", s12p2: "cuisine", s12p3: "cuisine", s12p4: "cuisine", s13p1: "cuisine",
  m1: "cuisine", m2: "cuisine",
};
export const planDe = (d: Donnees, T: number): Plan => (T >= 200 ? (T < 201.9 ? "m1" : "m2") : H.seg(d, T));
export const lieuDe = (d: Donnees, T: number): Lieu => { const p = planDe(d, T); return p === "s10p1" && T >= E(d).murs ? "ciel" : p === "s7p1" && T >= E(d).minuterie ? "porcheNuit" : LIEU[p]; };

// ------------------------------------------------------------------ Événements (s)
const calcul = (d: Donnees) => {
  const c = (p: PlanF) => H.bornes(d, p)[0], fc = (p: PlanF) => H.bornes(d, p)[1], u = c("s1p2");
  const noir = c("s10p1") + 0.05, allume = noir + 0.42, pas = Math.min(0.22, (t(d, 9, 2) + 0.06 - allume) / 4), murs = allume + 4 * pas + 0.34;
  return {
    c, fc,
    /** l'ouverture : le panneau s'accroche, trois étoiles s'éteignent */ accroche: 0.27 * u, clacs: [0.42 * u, 0.62 * u, 0.82 * u], appuie: c("s1p2") + 0.42, publie: t(d, 0, 6) + 0.12,
    recule: c("s2p1") + 0.35, pull: t(d, 1, 7) - 0.12,
    trois: t(d, 2, 13), rideau: t(d, 2, 15) - 0.25,
    trempe: t(d, 3, 1) - 0.1, sort: t(d, 3, 4) + 0.1, tiede: t(d, 3, 5), indigne: t(d, 3, 6),
    soupir: t(d, 4, 2), secoue: t(d, 4, 5), coupe: c("s5p2") - 0.42, court: c("s5p2"), video: c("s5p4"),
    porte: t(d, 5, 10), minuterie: c("s7p1") + 0.42, demitour: c("s7p1") + 0.6,
    neuf: t(d, 7, 2), allez: t(d, 7, 4), pluche: t(d, 7, 7) - 0.75, atchoum: t(d, 7, 7) + 0.16, prevenus: t(d, 7, 9),
    crie: t(d, 8, 0), non: t(d, 8, 6), ejecte: t(d, 8, 11) - 0.05,
    noir, allume, pas, /** les étoiles se détachent, les murs partent */ murs, spectacle: murs + 1.0, effetFin: c("s10p2"),
    mere: t(d, 10, 7) + 0.1, pere: t(d, 10, 11) + 0.02, chien: t(d, 10, 12) + 0.25,
    merci: t(d, 11, 3), sponso: t(d, 11, 8) - 0.05, parQui: t(d, 11, 9), frites: t(d, 11, 12) + 0.05,
    question: c("s13p1"), colere: t(d, 12, 7) + 0.1, fin: d.fin,
  };
};
const memo = new WeakMap<Donnees, ReturnType<typeof calcul>>();
export const E = (d: Donnees): ReturnType<typeof calcul> => { let e = memo.get(d); if (!e) memo.set(d, (e = calcul(d))); return e; };

// ------------------------------------------------------------------ LE TABLEAU DES NOTES (note de Maya, instant par instant ; rien d'autre ne l'écrit)
/** ouverture 5,0 → 2,0 · chambre 2,0 · rue 2,0 · « tiède » 1,9 · le chien 1,8 · vaisselle 2,1 · sourire 2,3 · porte 2,5 · dix-huit minutes 2,6 · montée 2,7 / 2,8 / 2,9 (presque 3) · « Atchoum » 2,4 · le noir 0, puis une étoile après l'autre : le ciel 5,0 · les téléphones 3,0 → 3,5 → 4,0 · frites 4,0 */
export function noteMaya(d: Donnees, T: number): number {
  const p = planDe(d, T), e = E(d), m = (a: number, b: number, t0: number, l = 0.3) => mel(a, b, k01(T, t0, t0 + l));
  if (p === "m1") return 2.0; if (p === "m2") return 2.1;
  if (p === "s1p1") { let n = 5; for (const q of e.clacs) n -= k01(T, q, q + 0.12); return n; }
  if (p.startsWith("s1p") || p.startsWith("s2") || p.startsWith("s3")) return 2.0;
  if (p.startsWith("s4")) return m(2.0, 1.9, e.tiede + 0.1); if (p.startsWith("s5")) return m(1.9, 1.8, e.secoue + 0.2);
  if (p === "s6p1") return 1.8; if (p === "s6p2") return m(1.8, 2.1, e.c("s6p2") + 0.45, 0.35); if (p === "s6p3") return m(2.1, 2.3, e.c("s6p3") + 0.45, 0.35); if (p === "s6p4") return m(2.3, 2.5, e.porte, 0.4); if (p === "s7p1") return m(2.5, 2.6, e.minuterie + 0.5, 0.3);
  if (p === "s8p1") { const a = e.c("s8p1"), g = (e.neuf + 0.1 - a) / 3; return 2.6 + 0.1 * (k01(T, a + 0.1, a + 0.1 + g * 0.8) + k01(T, a + 0.1 + g, a + 0.1 + g * 1.8) + k01(T, a + 0.1 + 2 * g, a + 0.1 + 2 * g + g * 0.8)); }
  if (p === "s8p2") return 2.9 + 0.045 * k01(T, e.allez, e.c("s8p3")) + 0.022 * k01(T, e.allez, e.allez + 0.5) * Math.sin(T * 19);
  if (p === "s8p3") return m(2.945, 2.4, e.atchoum + 0.1, 0.55); if (p === "s8p4" || p.startsWith("s9")) return 2.4;
  if (p === "s10p1") { let n = 2.4 * (1 - k01(T, e.noir, e.noir + 0.28)); for (let i = 0; i < 5; i++) n += k01(T, e.allume + i * e.pas, e.allume + i * e.pas + 0.13); return n; } if (p.startsWith("s10")) return 5;
  if (p === "s11p1") return 3.0; if (p === "s11p2") return m(3.0, 3.5, e.mere, 0.4); if (p === "s11p3") return m(3.5, 4.0, e.pere, 0.4);
  return 4.0;
}
/** Le grille-pain : 4,8 ; à la toute fin, vexé, 4,7. */
export const noteGrille = (d: Donnees, T: number): number => (T < 200 && planDe(d, T) === "s13p1" ? mel(4.8, 4.7, k01(T, E(d).colere, E(d).colere + 0.35)) : 4.8);

// ------------------------------------------------------------------ Tailles et places
export const EY = 0.8, EM = 0.88, EP = 0.92, EG = 0.76, EF = 0.58;
/** Plafond des intérieurs : assez haut pour ne jamais voir le haut d'un mur. */
export const PLAF = 11;
export type Piece = { x0: number; x1: number; zf: number; z1: number };
export const CUIS: Piece = { x0: -4.9, x1: 4.9, zf: -4.1, z1: 13 }, CHAMB: Piece = { x0: -4.6, x1: 4.6, zf: -4.3, z1: 12 }, SAL: Piece = { x0: -4.9, x1: 4.9, zf: -4.0, z1: 13 }, COUL: Piece = { x0: -2.9, x1: 2.9, zf: -6.2, z1: 13 };
/** Le plan de travail (dos au mur) : hauteur et bord avant. */
export const H_PLAN = 1.34, Z_PLAN = -3.05;
/** Le podium du grille-pain, plan par plan, et la table du soir. */
export const H_POD = 1.5;
export const podium = (p: Plan): V3 => (p === "s13p1" ? [0.02, 0, -1.75] : p === "m2" ? [-0.62, 0, 0.2] : p === "s9p1" ? [2.2, 0, -1.9] : p === "s9p2" || p === "s9p3" ? [0.28, 0, -0.35] : p === "s6p2" ? [-3.4, 0, -1.6] : p.startsWith("s11") || p.startsWith("s12") ? [2.55, 0, -2.2] : [1.95, 0, -2.2]);
/** L'ouverture de la porte de l'immeuble. */
export const PO = { x0: -0.15, x1: 1.95, h: 3.7, z: -1.9 };
export const TABS: V3 = [1.7, 0.94, 1.3];
/** Où est la table : repoussée au fond à gauche le jour, au milieu pour le repas du soir. */
export const table0 = (p: Plan): { p: V3; ry: number } | null => (p.startsWith("s11") || p.startsWith("s12") || p === "s13p1" ? { p: [0, 0, 0.1], ry: 0 } : p === "s9p1" || p === "s9p2" || p === "s9p3" || p === "m2" || p === "s6p2" || p.startsWith("s8") ? null : { p: [-2.75, 0, -1.35], ry: 0 });

// ------------------------------------------------------------------ Qui parle, mot par mot
type MotDe = { s: number; k: number; qui: string };
const memoQ = new WeakMap<Donnees, MotDe[]>();
function motsDe(d: Donnees): MotDe[] {
  let m = memoQ.get(d); if (m) return m; m = [];
  const n: number[] = [];
  for (const w of d.mots as ReadonlyArray<{ scene: number; texte: string; muet?: boolean }>) {
    const s = w.scene, k = (n[s] = (n[s] ?? -1) + 1), q = (t(d, s, k) + f(d, s, k)) / 2, R = d.rep.filter((x) => x.scene === s), r = [...R].reverse().find((x) => q >= x.debut - 0.03) ?? R[0];
    if (!w.muet && !/^[^\p{L}\d]+$/u.test(w.texte)) m.push({ s, k, qui: r?.perso ?? "maya" });
  }
  memoQ.set(d, m); return m;
}
/** Bouche (0, 1 ou 2) de `qui`, sur ses mots à lui seulement. */
export function parle(d: Donnees, T: number, qui: "maya" | "mere" | "pere" | "mamie" | "frere"): 0 | 1 | 2 { for (const w of motsDe(d)) if (w.qui === qui && T >= t(d, w.s, w.k) && T <= f(d, w.s, w.k)) return dit(d, T, w.s, w.k, w.k); return 0; }
/** Pour les contrôles : le découpage locuteur par locuteur. */
export const quiDit = motsDe;

/**
 * « J'ai le hoquet. À chaque hic, tout le monde change de touche » (humour-hoquet) — le TEMPS. PUR (aucun DOM).
 * L'HORLOGE DU MONDE `tMonde(d, T)` : pause / lecture / arrière / avance rapide, calée sur les « hic » prononcés. TOUT en dépend (famille, sauce,
 * vapeur, chat, petits pois, lustre, soleil, télé). Seuls Noé et la caméra vivent à l'heure réelle `T`.
 * Indices des mots : `npx tsx scripts/mots.ts humour-hoquet`.
 */
import { horloge, t, type Donnees } from "../atelier/temps";
import { borne, mel, type V3 } from "../fleurs/poses";
export { bavarde, dit, f, N, t, type Donnees } from "../atelier/temps";

export const DECOUPE = [
  ["s1p1", 0, 0], ["s1p2", 0, 3],
  ["s2p1", 1, 0], ["s2p2", 1, 6],
  ["s3p1", 2, 0], ["s3p2", 2, 6], ["s3p3", 2, 10],
  ["s4p1", 3, 0], ["s4p2", 3, 6], ["s4p3", 3, 12],
  ["s5p1", 4, 0], ["s5p2", 4, 4], ["s5p3", 4, 7], ["s5p4", 4, 10], ["s5p5", 4, 14], ["s5p6", 4, 19],
  ["s6p1", 5, 0], ["s6p2", 5, 4],
  ["s7p1", 6, 0], ["s7p2", 6, 6], ["s7p3", 6, 13],
  ["s8p1", 7, 0], ["s8p2", 7, 8], ["s8p3", 7, 13], ["s8p4", 7, 17],
  ["s9p1", 8, 0], ["s9p2", 8, 7], ["s9p3", 8, 13],
  ["s10p1", 9, 0], ["s10p2", 9, 3], ["s10p3", 9, 5],
  ["s11p1", 10, 0],
] as const;
export const H = horloge(DECOUPE);
export type Plan = (typeof DECOUPE)[number][0];

// ------------------------------------------------------------------ L'horloge du monde
export type Mode = "pause" | "lecture" | "arriere" | "avance";
/** À l'instant réel `T`, l'horloge du monde marque `m` ; elle file ensuite jusqu'au nœud suivant (`mode` = la touche enfoncée). */
export type Noeud = { T: number; m: number; mode: Mode };

/** Repères de l'heure du MONDE (s) : une seule histoire, lue dans tous les sens. */
export const M0 = 10; // l'image 0 : la sauce vient de quitter la louche
export const W = {
  /** mamie pique la purée, la met en bouche, a fini de mâcher (vu à l'envers) */ pique: 1.85, bouche: 2.85, avale: 3.9,
  /** elle se lève, arrive derrière Noé */ leve: 4.9, servir: 7.2,
  /** la louche se penche ; le chat décolle ; les pois partent ; la sauce tombe */ penche: 9.3, saut: 9.22, pois: 9.5, verse: 9.7,
  /** la sauce touche l'assiette, le chat la salade */ plouf: 10.09, salade: 10.34, finVerse: 10.95,
  /** l'avance rapide arrive ici : assiettes vides, soleil couchant */ apres: 27,
  /** Zoé sous la nappe */ cache: 28.4,
} as const;

export type Ev = ReturnType<typeof calcul>;
const memo = new WeakMap<Donnees, Ev>();
export const E = (d: Donnees): Ev => memo.get(d) ?? (memo.set(d, calcul(d)), memo.get(d)!);
function calcul(d: Donnees) {
  const c = (p: Plan) => H.bornes(d, p)[0], fc = (p: Plan) => H.bornes(d, p)[1];
  const h1 = t(d, 2, 8) + 0.05, h2 = t(d, 3, 0) + 0.05, h3 = t(d, 4, 14) + 0.05, h4 = t(d, 5, 6) + 0.05, h5 = t(d, 9, 0) + 0.05;
  const reprise = h5 + 0.5; // une demi-seconde de rien
  const r1 = c("s4p2"), r2 = c("s5p1") - 0.06, voila = t(d, 4, 16) - 0.1, eff = c("s10p3"), q = c("s11p1");
  const h6 = d.fin - 1.12, boucle = d.fin - 0.1;
  const X: Noeud[] = [];
  const pose = (T: number, m: number, mode: Mode) => X.push({ T, m, mode });
  pose(0, M0, "pause");
  pose(h1, M0, "lecture");
  pose(h2, M0 + (h2 - h1), "arriere");
  pose(r1, 4.25, "arriere");
  pose(r2, 0.35, "lecture");
  pose(h3, 0.35 + (h3 - r2), "avance");
  pose(voila, W.apres, "lecture");
  const p2 = W.apres + (h4 - voila);
  pose(h4, p2, "pause");
  pose(reprise, p2, "lecture");
  const mEff = p2 + (eff - reprise);
  pose(eff, mEff, "lecture"); // l'explosion : lecture au ralenti
  const mQ = mEff + 0.72 * (q - eff);
  pose(q, mQ, "lecture");
  const mFin = mQ + (h6 - q);
  pose(h6, mFin, "arriere");
  pose(h6 + 0.34, 13.3, "arriere"); // tout le repas défile, puis on voit la sauce, les pois et le chat repartir en l'air
  pose(boucle, M0, "pause");
  return {
    c, fc, X,
    /** les hoquets, à l'oreille */ hics: [h1 - 0.05, h2 - 0.05, h3 - 0.05, h4 - 0.05, h5 - 0.05, h6 - 0.05],
    /** force du sursaut : le cinquième est minuscule */ forces: [1, 1, 1.15, 1.2, 0.35, 1],
    h1, h2, h3, h4, h5, h6, reprise, r1, r2, voila, eff, q, boucle,
    /** heure du monde de la seconde pause, du début de l'explosion, de la question, du dernier hoquet */ p2, mEff, mQ, mFin,
    /** heure du monde du « BOUH » (elle surgit juste avant) et du moment où mamie reprend la louche */
    bouh: W.apres + (t(d, 5, 4) - voila) - 0.12, bon: W.apres + (t(d, 5, 0) - voila), veut: W.apres + (t(d, 5, 1) - voila),
    /** la louche verse une seconde fois juste avant la pause */ verse2: p2 - 0.27,
    /** « jure », « regarde », « bloquée » ; le doigt touche la sauce */ jure: t(d, 1, 1), regarde: t(d, 1, 3), bloquee: t(d, 1, 5), touche: t(d, 1, 8) + 0.05,
    dormi: t(d, 2, 2), telec: t(d, 2, 5), bouge: t(d, 2, 6),
    fin: d.fin,
  };
}
const seg = (d: Donnees, T: number): [Noeud, Noeud | undefined] => { const X = E(d).X; let i = 0; while (i < X.length - 1 && T >= X[i + 1].T) i++; return [X[i], X[i + 1]]; };
/** L'heure du monde. Au millième près : en pause, elle rend EXACTEMENT la même valeur à chaque image. */
export function tMonde(d: Donnees, T: number): number {
  const [a, b] = seg(d, T);
  if (a.mode === "pause" || !b) return a.m;
  let u = borne((T - a.T) / Math.max(1e-4, b.T - a.T));
  if (a.mode === "avance") u = u < 0.5 ? 2 * u * u * 0.9 + 0.1 * u : 1 - (0.9 * 2 * (1 - u) * (1 - u) + 0.1 * (1 - u)); // la bande s'emballe puis freine
  return mel(a.m, b.m, u);
}
/** La touche enfoncée et depuis quand (heure réelle). */
export function modeMonde(d: Donnees, T: number): { mode: Mode; T0: number } { const [a] = seg(d, T); return { mode: a.mode, T0: a.T }; }
/** Vitesse de la bande (1 = normale) : pour les traînées et la lumière. */
export const vitesse = (d: Donnees, T: number): number => (tMonde(d, T + 0.02) - tMonde(d, T - 0.02)) / 0.04;
/** Les changements de touche : [instant réel, touche], pour l'image et le son. */
export const touches = (d: Donnees): Array<[number, Mode]> => { const X = E(d).X, r: Array<[number, Mode]> = []; X.forEach((n, i) => { if (!i || X[i - 1].mode !== n.mode) r.push([n.T, n.mode]); }); return r; };
/** Sursaut du hoquet de Noé : 1 au pic, oscille et s'éteint ; `leve` monte un rien avant (le diaphragme). */
export function hoquet(d: Donnees, T: number): number {
  const e = E(d); let s = 0;
  e.hics.forEach((h, i) => { const u = T - h; if (u > -0.05 && u < 0.8) s += e.forces[i] * (u < 0.04 ? (u + 0.05) / 0.09 : Math.exp(-(u - 0.04) / 0.11) * Math.cos((u - 0.04) * 15)); });
  return s;
}
/** Bouche du « hic » : ouverte un quart de seconde. */
export const bouheHic = (d: Donnees, T: number): boolean => E(d).hics.some((h, i) => T > h - 0.03 && T < h + (i === 4 ? 0.2 : 0.3));

// ------------------------------------------------------------------ Le lieu : salle à manger de mamie, la table file vers la caméra
export const ECH = { noe: 0.84, mamie: 0.86, tonton: 1.02, zoe: 0.72, papi: 0.92 } as const;
export const TABLE = { x: 1.15, z0: -1.15, z1: 3.35, y: 1.2 };
/** chaises : bout de table (Noé), trois à gauche (mamie, la place libre, papi), trois à droite (tonton, Zoé, une de plus) */
export const NOE0: V3 = [0, 0, -1.75];
export const S_NOE = 0.6, S_ADU = 0.44, S_ZOE = 0.66;
export const MAMIE_S: V3 = [-1.56, 0, -0.25];
export const NOE_S: V3 = [-1.56, 0, 1.27];
export const PAPI_S: V3 = [-1.56, 0, 2.8];
export const TONTON_S: V3 = [1.56, 0, -0.25];
export const ZOE_S: V3 = [1.56, 0, 1.27];
export const VIDE_S: V3 = [1.56, 0, 2.8];
/** debout, autour du bout de table */
export const MAM0: V3 = [-1.0, 0, -2.42];
export const TON0: V3 = [1.22, 0, -2.4];
export const ZOE_B: V3 = [-1.26, 0, -1.95];
/** assiettes */
export const ASSIETTES: V3[] = [[0, TABLE.y, -0.72], [-0.76, TABLE.y, -0.25], [-0.76, TABLE.y, 1.27], [-0.76, TABLE.y, 2.8], [0.76, TABLE.y, -0.25], [0.76, TABLE.y, 1.27], [0.76, TABLE.y, 2.8]];
export const SALADIER: V3 = [0.12, TABLE.y, 0.86];
export const MARMITE: V3 = [-0.12, TABLE.y, 0.12];
export const LUSTRE: V3 = [0, 3.62, 0.9];
export const PLAFOND = 5.0;
export const PIECE = { x: 4.6, z0: -8.4, z1: 10.2 };
/** papi dort de trois quarts, sa pancarte sur le ventre */
export const RY_PAPI = 0.92;
export const cap = (a: V3, b: V3): number => Math.atan2(b[0] - a[0], b[2] - a[2]);

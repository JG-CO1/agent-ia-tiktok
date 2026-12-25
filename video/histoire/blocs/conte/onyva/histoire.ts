/**
 * « Dans ma ville, quand tes parents disent ON Y VA… enlève ton manteau » (humour-on-y-va) — le TEMPS : découpage calé sur les mots, événements nommés, places.
 * PUR (aucun DOM). Indices des mots : `npx tsx scripts/mots.ts humour-on-y-va`.
 *
 * TROIS IDÉES D'ACCROCHE (0 à 3 s), écrites avant de dessiner :
 *  1. GARDÉE : Salomé, emmitouflée, coule le long du mur en fondant ; le thermomètre éclate au-dessus d'elle ; au fond, papa, la main presque sur la porte, éclate de rire. Une chute en cours, une cause visible
 *     (la porte), une question (pourquoi fond-elle ?), trois coupes en 3,3 s. Tout le monde a déjà cuit dans son manteau.
 *  2. Un couloir où quarante manteaux tiennent debout tout seuls ; l'un d'eux bâille. Étrange, mais il dévoile le couloir avant la scène 4.
 *  3. Une main sur une poignée pendant que les saisons défilent à la fenêtre. Joli, mais on ne voit ni l'héroïne ni la chaleur.
 */
import { dit, f, horloge, t, type Donnees } from "../atelier/temps";
import { PI, alea, borne, fen, k01, lisse, mel, pt, tr, type V3 } from "../fleurs/poses";
import { parcouru, trajet, type Trajet } from "../physique/mouvement";
export { PI, alea, borne, dit, f, fen, k01, lisse, mel, t };
export { N, type Donnees } from "../atelier/temps";
export type { V3 };

export const DECOUPE = [
  ["s1p1", 0, 0], ["s1p2", 0, 4], ["s1p3", 0, 9],
  ["s2p1", 1, 0], ["s2p2", 1, 6], ["s2p3", 1, 11],
  ["s3p1", 2, 0], ["s3p2", 2, 8], ["s3p3", 2, 13], ["s3p4", 2, 20], ["s3p5", 2, 26], ["s3p6", 2, 31],
  ["s4p1", 3, 0], ["s4p2", 3, 3],
  ["s5p1", 4, 0], ["s5p2", 4, 6], ["s5p3", 4, 9],
  ["s6p1", 5, 0], ["s6p2", 5, 4], ["s6p3", 5, 6], ["s6p4", 5, 10],
  ["s7p1", 6, 0], ["s7p2", 6, 5], ["s7p3", 6, 13], ["s7p4", 6, 16],
  ["s8p1", 7, 0], ["s8p2", 7, 2], ["s8p3", 7, 6], ["s8p4", 7, 11], ["s8p5", 7, 16], ["s8p6", 7, 19],
  ["s9p1", 8, 0], ["s9p2", 8, 3], ["s9p3", 8, 7], ["s9p4", 8, 11], ["s9p5", 8, 14], ["s9p6", 8, 19],
  ["s10p1", 9, 0],
  ["s11p1", 10, 0], ["s11p2", 10, 5],
  ["s12p1", 11, 0], ["s12p2", 11, 5], ["s12p3", 11, 9],
  ["s13p1", 11, 15],
  ["s14p1", 13, 0],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export const H = horloge(DECOUPE);
export type PlanF = (typeof DECOUPE)[number][0];
/** m1, m2 : les deux miniatures, posées exprès, hors du film. */
export type Plan = PlanF | "m1" | "m2";
/** entree = l'entrée chez tonton (image 0) ; salon ; rue = « dans ma ville » ; long = le couloir aux quarante manteaux ; ancien ; ecole, marche, foot, ville = la ville couloir ; seuil = la ville, devant la porte ; allee = la voiture */
export type Lieu = "entree" | "salon" | "rue" | "long" | "ancien" | "ecole" | "marche" | "foot" | "ville" | "seuil" | "allee";
const LIEU: Record<Plan, Lieu> = {
  s1p1: "entree", s1p2: "entree", s1p3: "entree", s2p1: "entree", s2p2: "entree", s2p3: "entree",
  s3p1: "rue", s3p2: "entree", s3p3: "salon", s3p4: "salon", s3p5: "entree", s3p6: "entree",
  s4p1: "long", s4p2: "long", s5p1: "ancien", s5p2: "ancien", s5p3: "ancien",
  s6p1: "ecole", s6p2: "marche", s6p3: "foot", s6p4: "marche",
  s7p1: "ville", s7p2: "ville", s7p3: "ville", s7p4: "salon",
  s8p1: "seuil", s8p2: "seuil", s8p3: "seuil", s8p4: "seuil", s8p5: "seuil", s8p6: "seuil",
  s9p1: "allee", s9p2: "allee", s9p3: "allee", s9p4: "allee", s9p5: "allee", s9p6: "allee", s10p1: "allee",
  s11p1: "seuil", s11p2: "seuil", s12p1: "entree", s12p2: "seuil", s12p3: "entree", s13p1: "seuil", s14p1: "seuil",
  m1: "entree", m2: "long",
};
export const planDe = (d: Donnees, T: number): Plan => (T >= 200 ? (T < 201.9 ? "m1" : "m2") : H.seg(d, T));
export const lieuDe = (d: Donnees, T: number): Lieu => LIEU[planDe(d, T)];

// ------------------------------------------------------------------ Événements (s)
const calcul = (d: Donnees) => {
  const c = (p: PlanF) => H.bornes(d, p)[0], fc = (p: PlanF) => H.bornes(d, p)[1];
  const bon1 = c("s3p3"), bon2 = c("s3p4"), bon3 = c("s3p5"), touche = t(d, 7, 3) + 0.12, eteint = t(d, 7, 11) - 0.04;
  return {
    c, fc,
    /** le thermomètre a éclaté juste avant l'image 0 */ eclate: -0.05,
    /** elle montre son manteau, puis son bonnet */ montreM: t(d, 1, 3) - 0.02, montreB: t(d, 1, 5) - 0.02,
    /** l'écharpe descend */ echarpe: t(d, 1, 7) - 0.2, cuis: t(d, 1, 9) - 0.05, raconte: t(d, 1, 11),
    trois: t(d, 2, 9) - 0.1, bon1, bon2, bon3, pire: c("s3p6"),
    cafe: t(d, 4, 5) - 0.1, ce1: t(d, 4, 8) - 0.05, barbe: t(d, 4, 12) - 0.1,
    tir: c("s6p3") + 0.34, but: c("s6p3") + 0.72, croque: t(d, 5, 13) - 0.05, clac: c("s7p1") - 0.62,
    /** le manteau tombe ; papa surgit ; elle le remet ; il est déjà rassis */ tombe: t(d, 6, 2) - 0.12, sol: t(d, 6, 2) + 0.3, surgit: c("s7p2"), remet: t(d, 6, 15) - 0.1, rassis: c("s7p4"),
    /** les doigts touchent ; la lumière ; tout le couloir se lève ; elle s'éteint ; les pompons retombent */ touche, lumiere: touche + 0.06, leve: c("s8p3") + 0.12, eteint, retombe: c("s8p5") + 0.06, non: t(d, 7, 19) - 0.04,
    ferme: c("s9p1") + 0.1, moteur: t(d, 8, 4) - 0.06, tape: t(d, 8, 7), aufait: t(d, 8, 11), baisse: t(d, 8, 15), jamais: t(d, 8, 20) - 0.05,
    hier: t(d, 9, 5) - 0.05, bonS: c("s11p1"), enleve: t(d, 10, 1) + 0.1, pile: c("s11p2"),
    papas: c("s12p1"), encore: t(d, 11, 5), heures: t(d, 11, 11),
    /** elle se tourne vers nous ; « Pardon ?! » ; la porte s'ouvre toute seule */ regard: c("s13p1"), pardon: t(d, 12, 0), seule: c("s13p1") + 0.75,
    question: c("s14p1"), doigt: t(d, 13, 11) - 0.1, fin: d.fin,
  };
};
const memo = new WeakMap<Donnees, ReturnType<typeof calcul>>();
export const E = (d: Donnees): ReturnType<typeof calcul> => { let e = memo.get(d); if (!e) memo.set(d, (e = calcul(d))); return e; };

/** Combien elle est cuite (0 fraîche, 1 à point) : ça monte de plan en plan, ça retombe dès que le manteau tombe. */
export function cuisson(d: Donnees, T: number): number {
  const e = E(d), p = planDe(d, T); if (p === "m1") return 1; if (p === "m2") return 0.75;
  if (T >= e.enleve + 0.5) return 0.12; if (p === "s7p1") return mel(0.62, 0.2, k01(T, e.tombe, e.tombe + 0.7)); if (p === "s7p2") return 0.2;
  return borne(0.3 + 0.7 * (T / e.hier));
}
export { lent as RAL };
/** Le temps du chœur : la poignée est au ralenti (tout ce qui vibre va deux fois moins vite). */
export function lent(d: Donnees, T: number): number { const e = E(d), a = e.c("s8p2"), b = e.eteint; return T <= a || T >= 200 ? T : T < b ? a + (T - a) * 0.45 : a + (b - a) * 0.45 + (T - b); }

// ------------------------------------------------------------------ Tailles et places
export const ES = 0.82, EP = 1.0, ET = 0.99, EA = 1.04;
export const PLAF = 7.2;
/** Un couloir : bords, porte d'entrée (bord gauche de la porte, profondeur du mur du fond), début côté caméra. */
export type Couloir = { x0: number; x1: number; dx: number; zp: number; z1: number };
export const COULOIRS = {
  entree: { x0: -2.9, x1: 4.3, dx: 1.75, zp: -5.2, z1: 13 }, long: { x0: -2.9, x1: 2.9, dx: 0.0, zp: -56, z1: 20 }, ancien: { x0: -2.9, x1: 3.3, dx: 0.9, zp: -30, z1: 12 },
  ecole: { x0: -2.9, x1: 3.0, dx: 0.9, zp: -26, z1: 12 }, marche: { x0: -3.0, x1: 2.9, dx: -2.4, zp: -24, z1: 12 }, foot: { x0: -2.9, x1: 2.9, dx: 0.6, zp: -28, z1: 12 },
  ville: { x0: -2.9, x1: 2.9, dx: 0.6, zp: -32, z1: 12 }, seuil: { x0: -2.9, x1: 2.9, dx: 0.95, zp: -8, z1: 32 },
} as const satisfies Record<string, Couloir>;
export type NomC = keyof typeof COULOIRS;
export const L_PORTE = 1.7, H_PORTE = 3.55, Y_POIGNEE = 1.52;
/** La poignée, face couloir. */
export const poignee = (c: Couloir): V3 => [c.dx + 0.24, Y_POIGNEE, c.zp + 0.3];
/** Où papa se plante pour « partir ». */
export const placePapa = (c: Couloir): V3 => [c.dx + 0.24 - 0.92, 0, c.zp + 0.98];
/** Le retour de mur où Salomé fond (image 0) et où, à la fin, attendent papa et tonton. */
export const RETOUR = { x1: 0.35, ep: 1.6 }, SAL1: V3 = [-0.95, 0, 0.42], PAPA12: V3 = [-0.95, 0, 0.44], TONTON12: V3 = [0.76, 0, 0.42], THERMO: V3 = [-0.95, 3.72, 0.03];
/** Le salon */
export const FAUTEUIL: V3 = [0, 0, -0.62], H_FAUT = 0.46, PAPA3: V3 = [0, 0, -0.38], PAPA3D: V3 = [0, 0, 0.02], CANAPE: V3 = [2.75, 0, -1.35];
/** La voiture (elle regarde la caméra, un peu tournée pour montrer la vitre du passager) et l'allée. `vp` : du repère de la voiture au monde. */
export const VOIT: V3 = [0.45, 0, 0], RV = 0.42, H_SIEGE = 0.5, PLANCHER = 0.42, REHAUSSE = 0.3;
/** profondeur de la console de l'école */ export const CONSOLE_Z = -0.95;
export const VM = tr(null, VOIT, [0, RV, 0]);
export const vp = (p: V3): V3 => pt(VM, p);
export const SAL9: V3 = vp([-0.8, PLANCHER, -0.1]), PAPA9: V3 = vp([0.8, PLANCHER, -0.12]), TONTON9: V3 = vp([-2.66, 0, 0.5]), VITRE9: V3 = [-1.62, 2.0, 0.28];
export const J_TONTON = (d: Donnees): Trajet => trajet([[-3.9, -6.2], [-3.7, -2.8], [-3.0, -0.2], [TONTON9[0], TONTON9[2]]], E(d).c("s9p2") - 0.7, 2.6, { ryFin: 0.3, arrivee: E(d).tape - 0.42 });
/** Elle file jouer, raquette à la main. */
export const J_JOUE = (d: Donnees): Trajet => trajet([[0.55, 0.9], [1.25, 4.0], [1.5, 8.6]], E(d).c("s11p2") + 0.72, 3.3, {});

/** Pas réels d'un trajet humain (un son par appui). */
export function pas(j: Trajet, ech = 1): number[] {
  const n = 0.62 * ech * borne(0.72 + 0.13 * j.v, 0.7, 1.55), r: number[] = []; let s = n * 0.7;
  for (let T = j.t0; T <= j.t1; T += 1 / 60) if (parcouru(j, T) >= s) { r.push(T); s += n; }
  return r;
}

// ------------------------------------------------------------------ Qui parle, mot par mot
type MotDe = { s: number; k: number; qui: string };
const memoQ = new WeakMap<Donnees, MotDe[]>();
function motsDe(d: Donnees): MotDe[] {
  let m = memoQ.get(d); if (m) return m; m = [];
  const n: number[] = [];
  for (const w of d.mots as ReadonlyArray<{ scene: number; texte: string; muet?: boolean }>) {
    const s = w.scene, k = (n[s] = (n[s] ?? -1) + 1), q = (t(d, s, k) + f(d, s, k)) / 2, R = d.rep.filter((x) => x.scene === s), r = R.find((x) => q >= x.debut - 0.03 && q <= x.fin + 0.05) ?? [...R].reverse().find((x) => q >= x.debut - 0.1);
    if (!w.muet && !/^[^\p{L}\d]+$/u.test(w.texte)) m.push({ s, k, qui: r?.perso ?? "salome" });
  }
  memoQ.set(d, m); return m;
}
/** Bouche (0, 1 ou 2) de `qui`, sur ses mots à lui seulement. */
export function parle(d: Donnees, T: number, qui: "salome" | "papa" | "tonton" | "ancien"): 0 | 1 | 2 { for (const w of motsDe(d)) if (w.qui === qui && T >= t(d, w.s, w.k) && T <= f(d, w.s, w.k)) return dit(d, T, w.s, w.k, w.k); return 0; }

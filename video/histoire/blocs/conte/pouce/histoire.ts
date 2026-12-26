/**
 * « Mon pouce a démissionné » (humour-pouce) — le TEMPS : découpage calé sur les mots, événements nommés, places. PUR (aucun DOM). Indices : `npx tsx scripts/mots.ts humour-pouce`.
 *
 * TROIS IDÉES D'ACCROCHE (0 à 3 s), écrites avant de dessiner (fiche : scripts/lots/lot52.json) :
 *  1. GARDÉE : le pouce saute du téléphone comme un routier de son camion, jette son badge, rattrape son casque, valise à la main ; l'écran, tout seul, défile encore une seconde
 *     puis freine ; Ambre regarde sa main, puis nous. Bandeau « IL VA OÙ ?! ».
 *  2. Une fille tape son téléphone avec son nez. Drôle, mais il faut savoir pourquoi.
 *  3. Deux jambes lèvent la main au milieu d'un salon. Belle image, mais elle dévoile la scène 5.
 */
import { dit, f, horloge, t, type Donnees } from "../atelier/temps";
import { PI, alea, borne, fen, k01, lisse, mel, mixM, pt, sursaut, tr, type M4, type V3 } from "../fleurs/poses";
export { PI, alea, borne, dit, f, fen, k01, lisse, mel, mixM, pt, sursaut, t, tr };
export { N, type Donnees } from "../atelier/temps";
export type { M4, V3 };

export const DECOUPE = [
  ["s1p1", 0, 0], ["s1p2", 0, 4],
  ["s2p1", 1, 0], ["s2p2", 1, 4], ["s2p3", 1, 7],
  ["s3p1", 2, 0], ["s3p2", 2, 5], ["s3p3", 2, 9],
  ["s4p1", 3, 0], ["s4p2", 3, 6], ["s4p3", 3, 14], ["s4p4", 3, 15],
  ["s5p1", 4, 0], ["s5p2", 4, 8], ["s5p3", 4, 13],
  ["s6p1", 5, 0], ["s6p2", 5, 7], ["s6p3", 5, 14],
  ["s7p1", 6, 0], ["s7p2", 6, 8], ["s7p3", 6, 11],
  ["s8p1", 7, 0], ["s8p2", 7, 4], ["s8p3", 7, 10], ["s8p4", 7, 13],
  ["s9p1", 8, 0], ["s9p2", 8, 4], ["s9p3", 8, 10],
  ["s10p1", 9, 0], ["s10p2", 9, 7], ["s10p3", 9, 13],
  ["s11p1", 10, 0], ["s11p2", 10, 6],
  ["s12p1", 11, 0],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export const H = horloge(DECOUPE);
export type PlanF = (typeof DECOUPE)[number][0];
/** m1, m2 : les deux miniatures, posées exprès, hors du film. */
export type Plan = PlanF | "m1" | "m2";
/** salon = table basse devant le canapé ; salonB = table poussée ; salonC = rideaux ouverts, après le parc ; vitrine = les pouces du dimanche */
export type Lieu = "salon" | "salonB" | "salonC" | "parc" | "vitrine";
export const planDe = (d: Donnees, T: number): Plan => (T >= 200 ? (T < 201.9 ? "m1" : "m2") : H.seg(d, T));
export function lieuPlan(p: Plan): Lieu {
  if (p === "m2" || /^s[78]p/.test(p) || p === "s9p1") return "parc"; if (p === "s9p3") return "vitrine";
  if (/^s1[0-2]p/.test(p)) return "salonC"; return /^s[456]p/.test(p) ? "salonB" : "salon";
}
export const lieuDe = (d: Donnees, T: number): Lieu => lieuPlan(planDe(d, T));

// ------------------------------------------------------------------ Événements (s)
const calcul = (d: Donnees) => {
  const c = (p: PlanF) => H.bornes(d, p)[0], fc = (p: PlanF) => H.bornes(d, p)[1], part = (p: PlanF, k: number) => c(p) + k * (fc(p) - c(p));
  return {
    c, fc, part,
    /** 1 : il touche la table ; le badge claque sur l'écran ; il remet son casque */ saute: 0.16, badge: 0.42, casque: 0.62,
    /** l'écran freine, s'arrête */ freine: part("s1p2", 0.2), arret: part("s1p2", 0.74),
    /** 2 : elle regarde sa main, puis nous */ nous: part("s2p1", 0.46), deroule: c("s2p2") + 0.02, boucle: part("s2p2", 0.86), suis: t(d, 1, 7), eponge: t(d, 1, 11) - 0.05,
    /** 3 */ prend: c("s3p1") + 0.12, bord: part("s3p1", 0.62), plop: c("s3p2") + 0.14, demande: t(d, 2, 6), papier: c("s3p3") + 0.06, ligne: t(d, 2, 12) - 0.1, plie: Math.min(f(d, 2, 15) + 0.02, c("s4p1") - 0.42),
    /** 4 : trois coups de nez, le cœur, le rouge, le lancer */ nez: [t(d, 3, 1), t(d, 3, 3), t(d, 3, 5)].map((x) => x + 0.06), coeur: t(d, 3, 9) - 0.02, rouge0: t(d, 3, 9) + 0.4, rouge1: t(d, 3, 14) + 0.62, lance: t(d, 3, 16) + 0.12, plante: t(d, 3, 18) + 0.06,
    /** 5 */ leve: t(d, 4, 5) - 0.12, penche: t(d, 4, 7), libres: t(d, 4, 11), juillet: t(d, 4, 14),
    /** 6 : elles se lèvent, la page tourne, la porte */ debout: t(d, 5, 1) - 0.34, tourne: t(d, 5, 11) - 0.05, montre: t(d, 5, 13), porte: c("s6p3") + 0.1, blanc: fc("s6p3") - 0.42,
    /** 7 : l'effet */ effet: c("s7p1"), arbre: t(d, 6, 1), vent: t(d, 6, 3), gens: t(d, 6, 5), entier: t(d, 6, 7), toc: t(d, 6, 9), zoom: c("s7p3") + 0.1,
    /** 8 */ banc: t(d, 7, 3), pouce: t(d, 7, 5), glace: t(d, 7, 9), metier: t(d, 7, 16),
    /** 9 : la poignée de main (quatre temps), l'heure, le dimanche */ signe: t(d, 8, 3), heure: t(d, 8, 5), sonne: t(d, 8, 9) - 0.05, dimanche: c("s9p3"),
    /** 10 */ rentre: c("s10p1"), regarde: t(d, 9, 6) - 0.1, muette: c("s10p3"), porte11: c("s11p1"), oh: t(d, 10, 0), valise: t(d, 10, 1), stylo: t(d, 10, 6), question: c("s12p1"), fin: d.fin,
  };
};
const memo = new WeakMap<Donnees, ReturnType<typeof calcul>>();
export const E = (d: Donnees): ReturnType<typeof calcul> => { let e = memo.get(d); if (!e) memo.set(d, (e = calcul(d))); return e; };
/** Instants des dix pouces du dimanche (jamais plus d'un petit cadre à la fois : aucune pleine image ne change). */
export const pop = (d: Donnees, i: number): number => { const [a, b] = H.bornes(d, "s9p3"); return a + 0.04 + ((b - a) * 0.8 * i) / 10; };

// ------------------------------------------------------------------ Tailles et places
/** Ambre, Milan ; le pouce (haut comme un verre), l'index, la bouche (hauteur de leur corps, en u). */
export const EA = 0.84, EM = 0.64, HP = 0.62, HI = 0.94, HB = 0.98;
export const PLAF = 11, SAL = { x0: -6.2, x1: 6.2, zf: -4.0, z1: 13 };
/** Le canapé : centre en x, avant et arrière, hauteur d'assise. */
export const XC = -0.9, CAN = { l: 3.5, av: -1.45, dos: -1.96, ar: -2.46, h: 0.4 };
/** Ambre assise, Milan assis. */
export const AP: V3 = [XC, 0, -1.66], MP: V3 = [XC + 0.95, 0, -1.6];
/** La table basse. */
export const TB = { x: XC, z: 0, l: 2.7, p: 2.0, h: 0.62 }, TB2: V3 = [-4.75, 0, 2.5];
/** La porte (ouverture, charnière à droite, s'ouvre vers le palier) ; le tableau à feuilles ; la plante ; le calendrier. */
export const PO = { x0: 1.75, x1: 3.35, h: 3.4 }, XD = 2.55, TAB: V3 = [1.42, 0, -1.15], PL: V3 = [-2.72, 0, -0.78], CAL: V3 = [-2.55, 3.35, SAL.zf + 0.04];
/** Le parc : le grand arbre, le banc. */
export const ARBRE: V3 = [-2.7, 0, -7.5], HA = 9.5, BANC: V3 = [3.4, 0, 3.0], H_BANC = 0.46;

/** Ouverture de la porte (0..1). */
export function ouvre(d: Donnees, T: number): number {
  const p = planDe(d, T), e = E(d); if (p === "s6p3") return k01(T, e.porte, e.porte + 0.6);
  if (p === "s10p1") return k01(T, e.rentre - 0.3, e.rentre + 0.2); if (p === "s10p2" || p === "s10p3") return 0.55; if (p === "s11p1") return 1; if (p === "s11p2") return 0.8;
  return 0;
}

// ------------------------------------------------------------------ Qui parle, mot par mot
type MotDe = { s: number; k: number; qui: string };
const memoQ = new WeakMap<Donnees, MotDe[]>();
export function quiDit(d: Donnees): MotDe[] {
  let m = memoQ.get(d); if (m) return m; m = []; const n: number[] = [];
  for (const w of d.mots as ReadonlyArray<{ scene: number; texte: string; muet?: boolean }>) {
    const s = w.scene, k = (n[s] = (n[s] ?? -1) + 1), q = (t(d, s, k) + f(d, s, k)) / 2, R = d.rep.filter((x) => x.scene === s), r = [...R].reverse().find((x) => q >= x.debut - 0.03) ?? R[0];
    if (!w.muet && !/^[^\p{L}\d]+$/u.test(w.texte)) m.push({ s, k, qui: r?.perso ?? "ambre" });
  }
  memoQ.set(d, m); return m;
}
/** Ambre raconte en voix off ; elle ne parle à l'écran que sur ces mots-là : [scène, premier, dernier]. */
const ECRAN: Array<[number, number, number]> = [[2, 5, 8], [6, 8, 10]];
export type Voix = "ambre" | "pouce" | "index" | "jambes" | "milan";
export function parle(d: Donnees, T: number, qui: Voix): 0 | 1 | 2 {
  for (const w of quiDit(d)) if (w.qui === qui && T >= t(d, w.s, w.k) && T <= f(d, w.s, w.k)) return qui === "ambre" && !ECRAN.some(([s, a, b]) => w.s === s && w.k >= a && w.k <= b) ? 0 : dit(d, T, w.s, w.k, w.k);
  return 0;
}

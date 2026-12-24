/**
 * « Dans ma ville, on négocie TOUT » (humour-negocie) — le TEMPS : découpage calé sur les mots, événements nommés, places, et surtout ce qui est ÉCRIT à la
 * craie sur chaque ardoise à chaque instant (`ardoiseDe`). PUR (aucun DOM). Indices des mots : `npx tsx scripts/mots.ts humour-negocie`.
 */
import { f, horloge, t, type Donnees } from "../atelier/temps";
import { k01, type V3 } from "../fleurs/poses";
import { trajet, type Trajet } from "../physique/mouvement";
export { dit, f, N, t, type Donnees } from "../atelier/temps";

export const DECOUPE = [
  ["s1p1", 0, 0], ["s1p2", 0, 3], ["s1p3", 0, 4],
  ["s2p1", 1, 0], ["s2p2", 1, 4], ["s2p3", 1, 6], ["s2p4", 1, 8],
  ["s3p1", 2, 0], ["s3p2", 2, 3], ["s3p3", 2, 4], ["s3p4", 2, 10], ["s3p5", 2, 12], ["s3p6", 2, 15],
  ["s4p1", 3, 0], ["s4p2", 3, 4], ["s4p3", 3, 8],
  ["s5p1", 4, 0], ["s5p2", 4, 5], ["s5p3", 4, 6], ["s5p4", 4, 10], ["s5p5", 4, 11], ["s5p6", 4, 13], ["s5p7", 4, 15],
  ["s6p1", 5, 0], ["s6p2", 5, 4], ["s6p3", 5, 11],
  ["s7p1", 6, 0], ["s7p2", 6, 3], ["s7p3", 6, 6],
  ["s8p1", 7, 0], ["s8p2", 7, 5], ["s8p3", 7, 8], ["s8p4", 7, 11], ["s8p5", 7, 18],
  ["s9p1", 8, 0], ["s9p2", 8, 6], ["s9p3", 8, 10],
  ["s10p1", 9, 0], ["s10p2", 9, 5], ["s10p3", 9, 7],
  ["s11p1", 10, 0], ["s11p2", 10, 13], ["s11p3", 10, 14],
  ["s12p1", 11, 0], ["s12p2", 11, 3],
] as const;
export const H = horloge(DECOUPE);
export type Plan = (typeof DECOUPE)[number][0];
export const scene = (p: Plan): string => p.slice(0, p.indexOf("p"));
/** marche = le marché couvert ; place = la grande place (Mamie) ; trottoir = devant chez Yanis */
export type Lieu = "marche" | "classe" | "trottoir" | "place" | "salon";
const LIEU: Record<string, Lieu> = { s1: "marche", s2: "marche", s3: "classe", s4: "trottoir", s5: "marche", s6: "place", s7: "place", s8: "marche", s9: "trottoir", s10: "salon", s11: "salon", s12: "salon" };
export function lieuDe(d: Donnees, T: number): Lieu { const p = H.seg(d, T); if (p === "s6p1") return "marche"; if (p === "s9p3") return "salon"; return LIEU[scene(p)]; }

// ------------------------------------------------------------------ Événements (s)
export type Ev = ReturnType<typeof calcul>;
const memo = new WeakMap<Donnees, Ev>();
export const E = (d: Donnees): Ev => memo.get(d) ?? (memo.set(d, calcul(d)), memo.get(d)!);
function calcul(d: Donnees) {
  const c = (p: Plan) => H.bornes(d, p)[0], fc = (p: Plan) => H.bornes(d, p)[1];
  return {
    c, fc,
    /** la pyramide éclate juste AVANT l'image 0 ; il touche le tas ; une pomme sur la tête de Yanis ; la dernière sur le front de Bruno */ boum: -0.17, tas: 0.3, toc: c("s1p2") + 0.3, tac: t(d, 0, 10) + 0.12,
    /** « TOUT » : trois marchés conclus */ troc: c("s2p1") + 0.5, oui: c("s2p2") + 0.62, miette: c("s2p3") + 0.45, tarif: t(d, 1, 10),
    /** le tableau : 2, 18, 8, vendu */ n2: t(d, 2, 0) + 0.02, n18: t(d, 2, 3) + 0.02, n8: t(d, 2, 4) + 0.02, gomme: t(d, 2, 9) - 0.25, tope: t(d, 2, 10) + 0.12, baisse: t(d, 2, 15), neuf: t(d, 2, 18) + 0.05,
    /** le basset : une, deux, trois, il s'assoit */ cr1: t(d, 3, 8) + 0.02, cr2: t(d, 3, 9) + 0.2, cr3: t(d, 3, 10) + 0.12, assis: t(d, 3, 11) + 0.1,
    /** l'ardoise de Bruno */ p10: t(d, 4, 8), p100: t(d, 4, 11), pleure: c("s5p7") + 0.1,
    /** Mamie */ pas0: c("s6p1") + 0.2, tire: c("s6p3"), devoile: t(d, 5, 13) - 0.05, rend: c("s7p1") + 0.35, lunettes: t(d, 6, 4) - 0.12, craque7: t(d, 6, 8) + 0.1,
    /** le duel */ duel: f(d, 7, 4) + 0.05, p4: t(d, 7, 6) - 0.02, yeux: f(d, 7, 7) + 0.12, p2: t(d, 7, 9) - 0.02, cadeau: t(d, 7, 13) - 0.02, cageot: t(d, 7, 16), camion: t(d, 7, 18), cles: t(d, 7, 20),
    /** chez lui */ entre: c("s9p3"), range: t(d, 8, 10), chambre: t(d, 8, 12), fige: f(d, 8, 12) + 0.1, baisse10: t(d, 9, 3) + 0.05, tasse: t(d, 9, 6) + 0.05, regard: t(d, 9, 7), pendule: f(d, 9, 12) + 0.08, sueur: f(d, 9, 12) + 0.75,
    craque: t(d, 10, 0) - 0.05, genoux: t(d, 10, 2), vaisselle: t(d, 10, 7), cave: t(d, 10, 11), vendu: t(d, 10, 13), glisse: t(d, 10, 14) - 0.1, tope11: t(d, 10, 19), 
    /** la question */ baisse12: f(d, 11, 10) - 0.1, attend: f(d, 11, 10) + 0.15, fin: d.fin,
  };
}

// ------------------------------------------------------------------ Ce qui est écrit à la craie : l'ancien mot s'efface, le nouveau s'écrit
export type Craie = { avant: string; txt: string; /** 0..1 */ k: number; t0: number };
export function craie(T: number, L: Array<[number, string]>, duree = 0.3): Craie {
  let i = 0; for (let j = 0; j < L.length; j++) if (T >= L[j][0]) i = j;
  const u = Math.min(1, Math.max(0, (T - L[i][0]) / duree)); return { avant: i ? L[i - 1][1] : "", txt: L[i][1], k: i ? Math.round(u * 8) / 8 : 1, t0: L[i][0] };
}
/** L'ardoise de Bruno. */
export function prixDe(d: Donnees, T: number): Craie {
  const e = E(d);
  if (T < e.c("s5p1")) return craie(T, [[-9, "1 €"]]);
  if (T < e.c("s8p1")) return craie(T, [[-9, "1 €"], [e.p10, "10 €"], [e.p100, "100 €"]]);
  return craie(T, [[-9, "5 €"], [e.p4, "4 €"], [e.p2, "2 €"], [e.cadeau, "CADEAU"]]);
}
/** Le tableau de la classe : la note d'Inès. */
export const noteInes = (d: Donnees, T: number): Craie => { const e = E(d); return craie(T, [[-9, ""], [e.n2, "2/20"], [e.n18, "18/20"], [e.n8, "8/20"]], 0.24); };
/** La copie de Yanis, qui baisse toute seule. */
export function noteYanis(d: Donnees, T: number): { n: number; t0: number } { const e = E(d); if (T < e.baisse) return { n: 15, t0: -9 }; const u = (T - e.baisse) / (e.neuf - e.baisse), i = Math.min(6, 1 + Math.floor(Math.max(0, u) * 5.99)); return { n: 15 - i, t0: e.baisse + ((i - 1) * (e.neuf - e.baisse)) / 6 }; }
/** L'ardoise du basset : combien de croquettes sont posées. */
export const croquettes = (d: Donnees, T: number): number => { const e = E(d); return T >= e.cr3 ? 3 : T >= e.cr2 ? 2 : T >= e.cr1 ? 1 : 0; };
/** L'ardoise des corvées, dans le salon. */
export const corvees = (d: Donnees, T: number): Array<{ txt: string; k: number }> => { const e = E(d), k = (t0: number) => Math.round(8 * Math.min(1, Math.max(0, (T - t0) / 0.32))) / 8; return [{ txt: "CHAMBRE", k: k(e.chambre) }, { txt: "VAISSELLE", k: k(e.vaisselle) }, { txt: "CAVE", k: k(e.cave) }].filter((x) => x.k > 0); };

// ------------------------------------------------------------------ Places
export const ECH = { yanis: 0.84, bruno: 1.08, mamie: 0.75, prof: 1.0, ines: 0.82, papa: 1.06 } as const;
export const cap = (a: V3, b: V3): number => Math.atan2(b[0] - a[0], b[2] - a[2]);
/** la pyramide de pommes (caisse au sol) ; l'ardoise pendue à la charpente */
export const PYR: V3 = [-1.6, 0, -1.7], H_CAISSE = 0.42, ARD: V3 = [0.25, 4.0, -2.3], S_ARD: [number, number] = [2.0, 1.3];
/** scène 1 : Bruno part à la renverse, le torse au-dessus de la caisse ; Yanis devant, puis penché sur lui */
export const RY_B1 = 0.85, B1: V3 = [-0.44, 0, -0.68], Y1: V3 = [1.08, 0, 0.5], Y1B: V3 = [-0.3, 0, -2.95];
/** scènes 5 et 8 : face à face */
export const BRU: V3 = [-0.86, 0, -0.15], YAN: V3 = [0.98, 0, 0.2], RY_BRU = 0.5, RY_YAN = -0.5, BRU7: V3 = [-0.12, 0, 0.12];
/** scène 2 : trois marchés conclus le long de l'allée, puis Yanis au milieu */
export const Z_BEB = -7.6, Z_MAR = -12.6, Z_PIG = -17.2, Y2: V3 = [0, 0, -4.6];
/** la classe */
export const PROF: V3 = [-0.95, 0, -0.1], INES: V3 = [0.92, 0, 0.12], Y3: V3 = [0.02, 0, -1.25], Y3B: V3 = [0.05, 0, 1.25];
export const jC1 = (d: Donnees): Trajet => trajet([[Y3[0], Y3[2]], [Y3B[0], Y3B[2]]], E(d).tope + 0.1, 2.0, { ry0: 0, ryFin: 0 });
export const jC2 = (d: Donnees): Trajet => trajet([[Y3B[0], Y3B[2]], [0.3, 3.6]], E(d).c("s3p6") + 0.35, 1.05, { ry0: 0, ryFin: 0 });
/** le basset */
export const CHIEN: V3 = [-0.72, 0, 0.1], RY_CH = 0.3, E_CH = 1.05, Y4: V3 = [1.0, 0, -0.05];
/** Mamie : elle remonte l'allée, puis la place */
export const jMamie1 = (d: Donnees): Trajet => trajet([[0, -21], [0, -9]], E(d).c("s6p1") - 1.4, 2.3, { ry0: 0 });
export const M6: V3 = [-0.2, 0, 0.1], jMamie3 = (d: Donnees): Trajet => trajet([[0, -8], [0, 5]], E(d).c("s6p3") - 1.1, 1.55, { ry0: 0 });
export const M7: V3 = [-0.82, 0, 0.1], Y7: V3 = [0.92, 0, 0.05];
/** le bolide tiré par le basset */
export const Z9 = (d: Donnees, T: number): number => -13.5 + 2.5 * (T - E(d).c("s9p1")), X9 = 0.3, H9 = 0.38;
/** le salon : papa et Mamie sur le MÊME canapé (les plans d'avant la laissent hors champ) */
export const S_CANAPE = 0.5, PAPA: V3 = [-0.76, 0, -1.16], MAM: V3 = [-2.36, 0, -1.24], Y10: V3 = [1.3, 0, 0.15], Y12: V3 = [0.62, 0, 0.75];
/** dessus du guéridon, au bout du canapé */
export const GUER: V3 = [0.52, 0.98, -0.74];
export const jEntre = (d: Donnees): Trajet => trajet([[3.0, 1.5], [Y10[0], Y10[2]]], E(d).c("s9p3") - 0.75, 2.2, { ryFin: -0.55 });
export const jCave = (d: Donnees): Trajet => trajet([[Y10[0], Y10[2]], [3.0, 1.5]], E(d).cave - 0.05, 2.3, { ry0: 0.2 });
/** les ardoises du salon */
export const ARD10: V3 = [0.85, 3.72, -2.6], PEND: V3 = [2.4, 3.3, -2.62];
/** lunettes baissées 0..1 */
export const baisse = (T: number, t0: number, dur = 0.42): number => k01(T, t0, t0 + dur);
export { f as finDe, t as debutDe };

/**
 * « Règle n°29 : on ne se retourne pas quand on part » (retourne) — PUR : découpage calé sur les mots, instants des gestes, géographie des lieux.
 * CE QUI DIT QUE C'EST LA MÊME : la mèche en point d'interrogation, le gros bouton jaune, le rire (yeux en croissants). La petite Zoé (6 ans, salopette rouge) a ses couleurs et un halo doré ;
 * la grande Zoé (18 ans, manteau bleu, valise) les perd dès qu'elle s'est retournée. Lila (11 ans, pull rayé vert) est entre les deux. 1 u ≈ 0,6 m.
 * MAISON : façade à z = 0 tournée vers +z, perron (0,5) puis une marche (0,25), portail à z = 5,6. RUE : elle file vers −z. PIÈCE, CHAMBRE, TRAIN : mur du fond à z < 0, caméra côté +z.
 */
import { PI, alea, borne, fen, k01, lisse, mel, type V3 } from "../fleurs/poses";
import { f, horloge, t, type Donnees } from "../atelier/temps";

export const DECOUPE = [
  ["meme", 0, 0], ["partie", 0, 5], ["encore", 0, 7], ["sixans", 0, 11],
  ["regle", 1, 0], ["marche", 1, 7], ["sinon", 1, 13], ["reste", 1, 14],
  ["partait", 2, 0], ["valise", 2, 5], ["tourne", 2, 10], ["seconde", 2, 14],
  ["perron", 3, 0], ["ptite", 3, 5], ["dents", 3, 7], ["joue", 3, 12],
  ["oreillers", 4, 0], ["cabane", 4, 5], ["crepes", 4, 10], ["dodo", 4, 17],
  ["soir", 5, 0], ["grande", 5, 5], ["jsais", 5, 10], ["envie", 5, 12],
  ["rigolait", 6, 0], ["dessinait", 6, 3], ["chanson", 6, 6], ["oubliee", 6, 14],
  ["moi", 7, 0], ["la", 7, 8],
  ["train", 8, 0], ["heures", 8, 4], ["main", 8, 6], ["rendre", 8, 13],
  ["porte", 9, 0], ["saute", 9, 4], ["une", 9, 11], ["rire", 9, 16], ["immeuble", 9, 20],
  ["partir", 10, 0], ["droit", 10, 6], ["file", 10, 11], ["devant", 10, 14],
  ["abonne", 11, 0], ["demain", 11, 5], ["question", 11, 8],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export const H = horloge(DECOUPE);
export type Plan = (typeof DECOUPE)[number][0];
export type { Donnees };

/** Tailles : grande Zoé (18 ans), Lila (11 ans), petite Zoé (6 ans), adultes, papi. */
export const EZ = 1.0, EL = 0.79, EP = 0.58, EA = 0.98, EV = 0.93;
// ------------------------------------------------------------------ La maison
export const HP = 0.5, HM = 0.25, ZPER = 2.3, ZMAR = 3.0, ZG = 5.6, /** milieu du portail */ XG = -1.3, XPORTE = -1.45, XTOISE = 1.5;
/** Hauteur du sol : perron, marche, allée. */
export const solM = (x: number, z: number): number => (Math.abs(x) > 2.7 ? 0 : z < ZPER ? HP : z < ZMAR ? HM : 0);
// ------------------------------------------------------------------ La rue
export const PANNEAU: V3 = [-1.95, 0, -3.3];
/** Les trois perrons : [x, z, lacet du petit bout resté]. */
export const PERRONS: Array<[number, number, number]> = [[3.3, -2.6, -0.72], [3.3, -5.6, -0.5], [3.3, -8.6, -0.42]], HPR = 0.3;
// ------------------------------------------------------------------ La pièce (salon, cuisine), la chambre, le train, le quai
export const SOFA: V3 = [-1.15, 0, -1.95], ASS = 0.44;
export const LIT: V3 = [0.45, 0, -1.8], HLIT = 0.5, ZLIT = -1.12, /** gond de la porte */ PCH: V3 = [-2.9, 0, -1.7], TABLE: V3 = [1.72, 0, -0.55];
export const BANQ = 0.4, ZB = -0.55, LT: V3 = [-0.5, 0, 0.0], PT: V3 = [0.52, 0, 0.02];
/** Chambre : où se tiennent les deux Zoé quand la porte s'ouvre. */
export const Z_CH: V3 = [0.62, 0, 0.3], P_CH: V3 = [-1.12, 0, 0.0], L_CH: V3 = [-1.85, 0, -0.95];

// ------------------------------------------------------------------ Instants
const calc = (d: Donnees) => {
  const c = (n: Plan) => H.bornes(d, n)[0];
  return {
    c, fin: d.fin,
    fane: c("partie") + 0.38, boing: c("encore") + 0.1, toise: c("sixans") + 0.42,
    montre: t(d, 1, 2) - 0.1, vire: c("sinon") + 0.16, eclair: c("sinon") + 0.72,
    portail: t(d, 2, 8) - 0.35, tourne: c("tourne") + 0.12, detache: c("seconde") + 0.06, pose: c("seconde") + 0.98,
    voit: c("perron") + 0.3, elle: t(d, 3, 4) - 0.05, pirouette: c("ptite") + 0.12, dents: t(d, 3, 9) - 0.15,
    coussin: t(d, 4, 0) + 0.12, coussin2: t(d, 4, 3) - 0.02, drap: t(d, 4, 9) - 0.42, crepe: t(d, 4, 14) - 0.35, retombe: t(d, 4, 16) + 0.02, tete: t(d, 4, 20) - 0.1,
    sonne: c("soir") + 0.42, decroche: t(d, 5, 2) + 0.1, baisse: t(d, 5, 14) + 0.1,
    diable: c("rigolait") + 0.2, crayon: t(d, 6, 5) - 0.1, chante: t(d, 6, 10) - 0.05, notes: t(d, 6, 11), oublie: t(d, 6, 14),
    comprend: t(d, 7, 5) - 0.1, regarde: c("la") + 0.15,
    gare1: c("heures") + 0.42, gare2: c("heures") + 0.8, serre: t(d, 8, 9) - 0.1,
    ouvre: c("porte") - 0.32, leve: t(d, 9, 1) - 0.1, livre: t(d, 9, 2) + 0.05, court: c("saute") + 0.02, bond: t(d, 9, 7) - 0.02, choc: t(d, 9, 10) - 0.02,
    onde: t(d, 9, 13) - 0.05, eclate: t(d, 9, 19) - 0.06, etages: c("immeuble") + 0.08,
    donne: c("partir") + 0.75, prend: c("partir") + 1.45, marche: c("droit") - 0.5, crie: t(d, 10, 11), main: t(d, 10, 15) - 0.1,
    pan: t(d, 11, 6) - 0.1, bouton: c("question") + 0.55, regardeB: t(d, 11, 11) - 0.1, revient: t(d, 11, 13), final: t(d, 11, 15) + 0.35,
  };
};
const memo = new WeakMap<Donnees, ReturnType<typeof calc>>();
export const E = (d: Donnees) => { let e = memo.get(d); if (!e) memo.set(d, (e = calc(d))); return e; };

const DANS: Record<Plan, string> = {
  meme: "seuil", partie: "facade", encore: "perron", sixans: "perron", regle: "rue", marche: "rue", sinon: "rue", reste: "rueFin",
  partait: "perron", valise: "facade", tourne: "seuil", seconde: "seuil", perron: "perron", ptite: "perron", dents: "perron", joue: "perron",
  oreillers: "piece", cabane: "jardin", crepes: "piece", dodo: "jardinNuit", soir: "pieceSoir", grande: "chambre", jsais: "pieceSoir", envie: "chambre",
  rigolait: "chambre", dessinait: "chambre", chanson: "chambre", oubliee: "chambre", moi: "pieceSoir", la: "pieceSoir",
  train: "train", heures: "train", main: "train", rendre: "train", porte: "chambreP", saute: "chambreP", une: "chambreV", rire: "chambreV", immeuble: "immeuble",
  partir: "quai", droit: "quai", file: "quai", devant: "quai", abonne: "rueFin", demain: "rueFin", question: "perron",
};
/** T ≥ 200 : hors du film, poses des deux miniatures (perron vu de la porte). */
export const lieuDe = (d: Donnees, T: number): string => (T >= 200 ? "seuil" : DANS[H.seg(d, T)]);
/** Rayon de l'onde de couleurs qui repeint la chambre (0 avant l'embrassade). */
export const rayonOnde = (d: Donnees, T: number): number => { const u = T - E(d).onde; return u < 0 ? 0 : 0.3 + 5.4 * u ** 1.35; };
/** Couleurs perdues par la grande Zoé : 0 = toutes ses couleurs, 1 = étalonnage froid. */
export function froidZ(d: Donnees, T: number): number {
  const p = H.seg(d, T), e = E(d), s = DECOUPE.findIndex((q) => q[0] === p), i = (n: Plan) => DECOUPE.findIndex((q) => q[0] === n);
  if (T >= 200) return 0.35;
  if (p === "meme") return 0.12; if (p === "partie") return mel(0.12, 0.85, k01(T, e.fane, e.fane + 0.35));
  if (s < i("seconde")) return 0; if (p === "seconde") return 0.8 * k01(T, e.detache, e.pose);
  return T < e.onde ? 1 : 1 - k01(T, e.onde - 0.05, e.onde + 0.3);
}
export { PI, alea, borne, f, fen, k01, lisse, mel, t };
export type { V3 };

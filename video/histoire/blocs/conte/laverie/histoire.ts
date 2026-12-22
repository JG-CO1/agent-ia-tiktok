/**
 * « La treize » (laverie) — PUR : découpage calé sur les mots, instants des gestes, trajectoires, états de la machine et de l'eau.
 * Repères (monde.ts) : la treize au fond (z = −6,45, façade −5,65), rangées à gauche et à droite, banc en z = 1, arrière-boutique à droite (z ≈ 4,8).
 */
import { borne, fen, k01, lisse, mel, type V3 } from "../fleurs/poses";
import { cut, horloge, t, type Donnees } from "../atelier/temps";
import { parcouru, trajet } from "../physique/mouvement";
import type { EtatTreize } from "./monde";

const PI = Math.PI;
export const DECOUPE = [
  ["saute", 0, 0], ["zoeOr", 0, 8], ["facade", 1, 0], ["douze", 1, 6], ["treize", 1, 10],
  ["client", 2, 5], ["pasSurElle", 2, 19], ["zoeDoute", 3, 0],
  ["soir", 4, 0], ["raconte", 4, 10], ["epie", 4, 16],
  ["veste", 5, 0], ["clic", 5, 10], ["tire", 5, 12],
  ["vague", 6, 0], ["accourt", 7, 0], ["regard", 7, 5], ["silence", 7, 14],
  ["mamie", 8, 0], ["bouton", 8, 12], ["larmes", 8, 19],
  ["honte", 9, 0], ["fond", 9, 8],
  ["pull", 10, 0], ["trou", 10, 6],
  ["immense", 11, 0], ["ombre", 11, 14],
  ["enfile", 12, 0], ["calin", 12, 4],
  ["trophee", 13, 0], ["ensemble", 13, 12], ["fin", 14, 0],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export const H = horloge(DECOUPE);
export type Plan = (typeof DECOUPE)[number][0];

// ------------------------------------------------------------------ Instants
const calc = (d: Donnees) => {
  const pose = t(d, 2, 11) + 0.02, prend = t(d, 2, 14) + 0.12, clic = t(d, 5, 11) + 0.02, tire = t(d, 5, 14);
  return {
    /** panier posé sur la treize, repris par papi */ pose, prend, leve: prend + 0.28, recule: pose + 0.3,
    /** la main dans la poche, la clé sort */ poche: t(d, 5, 4) - 0.2, cle: t(d, 5, 7) - 0.12,
    clic, tire, boum: tire + 0.42,
    /** papi traverse le rideau, s'arrête net */ rideau: cut(d, 7, 0) + 0.02, arret: cut(d, 7, 0) + 1.3,
    leveYeux: t(d, 7, 10) + 0.05,
    /** le bouton caressé */ caresse: t(d, 8, 15), porteM: t(d, 9, 7) - 0.1, penche: cut(d, 9, 8),
    rouge: t(d, 9, 13), deplie: cut(d, 10, 0) + 0.1, immense: t(d, 11, 12) - 0.12, rire: t(d, 11, 16), manches: cut(d, 12, 0) + 0.15, bouche: t(d, 12, 2),
    camera: t(d, 14, 1) - 0.1,
  };
};
const memo = new WeakMap<Donnees, ReturnType<typeof calc>>();
export const E = (d: Donnees) => { let e = memo.get(d); if (!e) memo.set(d, (e = calc(d))); return e; };

// ------------------------------------------------------------------ Le temps qui ralentit
const J = (u: number, a: number, w: number) => { const x = (u - a) / w; return u <= a ? 0 : x < 1 ? w * (x ** 3 - x ** 4 / 2) : w * 0.5 + (u - a - w); };
/** Secondes « vécues » depuis l'explosion : 0,3 s à vitesse réelle, ralenti ×0,2, puis retour. Négatif avant. */
export const vecu = (d: Donnees, T: number): number => { const u = T - E(d).boum; return u < 0 ? u : u - 0.8 * J(u, 0.3, 0.3) + 0.8 * J(u, 2.0, 0.5); };
/** Zoé projetée : position (assise au sol à l'arrivée), hauteur du vol, 0..1 = vol → assise. */
export const PULL0: V3 = [1.0, 0, -4.86], BANC0: V3 = [-0.05, 0, 0.3];
export function projetee(tau: number): { p: V3; vol: number; k: number } {
  const x = borne(tau / 1.75), s = 1 - (1 - x) ** 2.1;
  const h = 0.62 * Math.sin(PI * borne(tau / 0.62)) + 0.1 * Math.sin(PI * borne((tau - 0.62) / 0.24));
  return { p: [mel(PULL0[0], BANC0[0], s), Math.max(0, h), mel(PULL0[2], BANC0[2], s)], vol: borne(tau / 0.16) * (1 - k01(tau, 0.45, 0.7)), k: k01(tau, 0.06, 0.55) };
}

// ------------------------------------------------------------------ Trajets
export const PAPI_CLIENT = (d: Donnees) => trajet([[2.2, -1.4], [2.15, -3.9], [0.92, -4.92]], E(d).prend - 1.95, 2.7, { ryFin: PI, arrivee: E(d).prend - 0.02 });
export const CLIENT = (d: Donnees) => trajet([[1.0, -1.4], [0.06, -4.9]], E(d).pose - 2.2, 2.2, { ryFin: PI, arrivee: E(d).pose - 0.3 });
export const CLIENT2 = (d: Donnees) => trajet([[0.06, -4.9], [-1.15, -4.3]], E(d).recule, 2.3, { ry0: PI, ryFin: 1.85 });
export const PAPI_SOIR = (d: Donnees) => trajet([[2.4, -1.0], [1.35, -4.3], [0.02, -4.68]], t(d, 4, 0) - 0.5, 2.5, { ryFin: PI, arrivee: t(d, 4, 7) - 0.25 });
export const ZOE_VESTE = (d: Donnees) => trajet([[1.9, 2.1], [2.6, 3.3], [3.42, 3.2]], cut(d, 5, 0) - 0.35, 1.9, { ryFin: PI / 2, arrivee: t(d, 5, 1) + 0.25 });
export const PAPI_COURT = (d: Donnees) => trajet([[5.2, 4.8], [3.5, 4.35], [2.1, 3.35], [1.82, 1.15]], E(d).rideau - 0.2, 5, { ryFin: PI, arrivee: E(d).arret });
export const ZOE_HONTE = (d: Donnees) => trajet([[-0.35, -2.7], [-0.28, -4.3]], t(d, 9, 5) - 0.15, 1.7, { ry0: PI - 0.1, ryFin: PI + 0.15, arrivee: E(d).porteM });
/** Pas d'un trajet (un son tous les 0,62 u environ). */
export function pas(j: ReturnType<typeof trajet>, ech = 1): number[] {
  const n = 0.62 * ech * borne(0.72 + 0.13 * j.v, 0.7, 1.55), r: number[] = [];
  let s = n * 0.7;
  for (let T = j.t0; T <= j.t1; T += 1 / 60) if (parcouru(j, T) >= s) { r.push(T); s += n; }
  return r;
}

// ------------------------------------------------------------------ La treize
/** Sauts de la première image : la machine bondit, retombe, repart. */
export const PERIODE = 0.46;
export const saut0 = (T: number): number => 0.3 * Math.max(0, Math.sin(((T + 0.14) / PERIODE) * PI)) ** 1.0 * (0.8 + 0.2 * Math.sin(T * 2.7));
export function treizeA(d: Donnees, T: number): EtatTreize {
  const e = E(d), pl = H.seg(d, T);
  const r: EtatTreize = { dx: 0, saut: 0, roulis: 0, tangage: 0, porte: 0, vitre: true, tour: -T * 5.2, lux: 1, plein: "eau", rouge: 0 };
  const vib = (a: number) => { r.dx = a * Math.sin(T * 47); r.roulis = a * 0.35 * Math.sin(T * 39 + 1); r.saut = a * 0.5 * Math.abs(Math.sin(T * 31)); };
  if (pl === "saute" || pl === "zoeOr") {
    r.saut = saut0(T); r.roulis = 0.075 * Math.sin((T / PERIODE) * PI + 0.6); r.dx = 0.03 * Math.sin(T * 21); r.tangage = 0.03 * Math.sin(T * 13);
    r.lux = 1.15 + 0.2 * Math.sin(T * 9) + 0.1 * Math.sin(T * 23); r.tour = -T * 9;
  } else if (T < e.clic) {
    vib(pl === "client" ? 0.012 + 0.02 * fen(T, e.pose, e.pose + 0.1, e.prend, e.prend + 0.3) : pl === "treize" ? 0.013 : 0.006);
    r.lux = (pl === "soir" || pl === "raconte" || pl === "epie" ? 1.05 : 0.8) + 0.08 * Math.sin(T * 2.1);
  } else if (T < e.boum) {
    const k = k01(T, e.clic, e.boum);
    vib(0.015 + 0.05 * k); r.lux = 1 + 0.6 * k; r.tour = -T * 5.2 - 9 * k; r.porte = 0.07 * k01(T, e.tire, e.boum) * (1 + 0.5 * Math.sin(T * 55));
  } else if (T < cut(d, 13, 0)) {
    const u = T - e.boum, tau = vecu(d, T);
    r.vitre = false;
    r.porte = mel(0.08, 1.95, lisse(borne(tau / 0.16))) + 0.42 * Math.exp(-tau / 0.5) * Math.sin(tau * 9) * (tau > 0.16 ? 1 : 0);
    r.saut = 0.34 * Math.max(0, Math.sin(tau * 7)) * Math.exp(-tau / 0.35); r.roulis = 0.09 * Math.exp(-tau / 0.4) * Math.sin(tau * 17);
    r.lux = 1.6 * (1 - k01(u, 1.4, 3.6)); r.tour = -e.boum * 5.2 - 9 - 3 * (1 - Math.exp(-tau));
    r.plein = u < 0.7 ? "eau" : T < cut(d, 10, 0) ? "pull" : "vide";
    r.rouge = k01(T, e.rouge - 0.75, e.rouge + 0.1);
    if (pl === "honte" || pl === "fond") r.porte = 1.95 - 0.2 * k01(T, e.porteM, e.porteM + 0.6);
    if (T > cut(d, 11, 0)) r.lux = pl === "ombre" ? 0.4 + 0.75 * k01(T, cut(d, 11, 14) - 0.1, cut(d, 11, 14) + 0.5) : pl === "immense" ? 0.35 * k01(T, e.immense, e.immense + 0.8) : 0.5;
    r.appui = pl === "bouton" ? 0.35 * fen(T, e.caresse, e.caresse + 0.3, e.caresse + 0.7, e.caresse + 1) : 0;
  } else {
    r.plein = "chemise"; r.tour = -T * 4.2; r.lux = 0.92 + 0.08 * Math.sin(T * 1.9); vib(0.004);
  }
  return r;
}
/** Chaîne : tendue par papi | en croix | en tas | trophée. */
export const etatChaine = (d: Donnees, T: number): "tendue" | "croix" | "tas" | "trophee" => {
  const pl = H.seg(d, T);
  return pl === "saute" || pl === "zoeOr" ? "tendue" : T < cut(d, 5, 12) ? "croix" : T < cut(d, 13, 0) ? "tas" : "trophee";
};
export const inonde = (d: Donnees, T: number) => T >= cut(d, 6, 0) && T < cut(d, 13, 0);
export const lieuDe = (d: Donnees, T: number): string => (H.seg(d, T) === "facade" ? "dehors" : inonde(d, T) ? "inonde" : "salle");

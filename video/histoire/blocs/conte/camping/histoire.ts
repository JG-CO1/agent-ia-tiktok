/**
 * « Les tentes se souviennent » (camping-ombres) — le TEMPS : découpage calé sur les mots, lieux, instants nommés, mesures de la tente. PUR (aucun DOM).
 * Tout part d'un mot ou d'une coupe. Indices : `npx tsx scripts/mots.ts camping-ombres`.
 */
import { f, horloge, t, type Donnees } from "../atelier/temps";
import { trajet, type Trajet } from "../physique/mouvement";
import type { V3 } from "../fleurs/poses";
export { PI, alea, borne, fen, k01, lisse, mel, pt, tr, type M4, type Mb, type Pose, type V3 } from "../fleurs/poses";
export { N, bavarde, dit, f, t, type Donnees } from "../atelier/temps";

export const DECOUPE = [
  ["dresse", 0, 0], ["ouvre", 0, 7], ["vide", 0, 10],
  ["rien", 1, 0], ["rejouent", 1, 7], ["enombres", 1, 16],
  ["rouge", 2, 0], ["verte", 2, 7], ["triche", 2, 18],
  ["nous", 3, 0], ["ete1", 3, 9], ["ete2", 3, 14], ["ete3", 3, 19],
  ["nuit", 4, 0], ["ombre", 4, 3], ["lui", 4, 7],
  ["bon", 5, 0], ["non1", 5, 6], ["salut", 5, 9], ["non2", 5, 13],
  ["sac", 6, 0], ["repete", 6, 7],
  ["pere", 7, 0], ["cherches", 7, 8], ["loin", 7, 15],
  ["avant1", 8, 0], ["avant2", 8, 8], ["effet", 9, 0],
  ["matin1", 10, 0], ["matin2", 10, 3], ["matin3", 10, 7],
  ["laisse", 11, 0], ["dehors", 11, 6], ["lue", 12, 0], ["plus", 12, 8], ["enleve", 12, 15],
  ["matin4", 13, 0], ["midi", 13, 6],
  ["question", 14, 0], ["check", 14, 7],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export const H = horloge(DECOUPE);
export type Plan = (typeof DECOUPE)[number][0];
/** camp = la tente orange, la nuit, le lac derrière ; soir = la même, qu'on monte ; allee = les autres tentes ; tente = dedans ; rive = la table du matin, vue du lac ; quai = le ponton, la tente allumée derrière. */
export type Lieu = "camp" | "soir" | "allee" | "tente" | "rive" | "quai";
const LIEU: Partial<Record<Plan, Lieu>> = {
  vide: "tente", rien: "allee", rejouent: "allee", enombres: "allee", rouge: "allee", verte: "allee", triche: "allee", nous: "soir",
  ete1: "rive", ete2: "rive", ete3: "rive", sac: "tente", matin1: "rive", matin2: "rive", matin3: "rive", laisse: "tente", matin4: "rive", midi: "rive", question: "quai", check: "quai",
};
/** Miniatures : deux scènes posées hors du film ; 201 = l'ombre géante et la lampe, 202 = les trois ombres à genoux. */
export const MINI = 200;
export const lieuDe = (d: Donnees, T: number): Lieu => (T >= MINI ? "camp" : LIEU[H.seg(d, T)] ?? "camp");

// ------------------------------------------------------------------ LA tente (mesures communes au décor, à la toile dessinée et aux ombres)
/** Demi-largeur, hauteur des petits murs, faîte, profondeur. */
export const TW = 2.9, TM = 1.9, TF = 5.4, TP = 5.2;
/** Hauteur de la toile à l'abscisse x. */
export const hToile = (x: number): number => (Math.abs(x) > TW ? 0 : TF - (Math.abs(x) * (TF - TM)) / TW);
/** La porte : fermeture éclair au milieu, à droite du pignon. */
export const PORTE = { x: 1.3, l: 0.78, bas: 0.7, haut: 1.98 } as const;
/** Ouverture de la porte à la hauteur y (demi-largeur) quand le curseur est à `h` et les pans écartés de `e` (0..1). */
export const trouPorte = (y: number, h: number, e: number): number => (y >= h ? 0 : Math.min(PORTE.l, (h - y) * (0.16 + 1.5 * e)) * (0.18 + 0.82 * e));

// ------------------------------------------------------------------ Les trois étés : tailles d'Alma, lunettes et coiffure de Marc
export type Ete = 1 | 2 | 3;
export const ETES: Record<Ete, { ea: number; lun: string; r: number }> = { 1: { ea: 0.66, lun: "#2A2A34", r: 0.135 }, 2: { ea: 0.74, lun: "#C8442E", r: 0.165 }, 3: { ea: 0.82, lun: "#8A5A2A", r: 0.15 } };
export const EA = ETES[3].ea, EM = 1.04;
export const eteDe = (p: Plan): Ete => (p === "ete1" || p === "matin1" ? 1 : p === "ete2" || p === "matin2" ? 2 : 3);

// ------------------------------------------------------------------ Places
/** Alma écoute, assise dans l'herbe ; la même place, tout le film. Marc s'arrêtera au même endroit. */
export const ECOUTE: V3 = [1.22, 0, 3.0];
/** La table du matin (vue du lac) : les deux tabourets, puis le sien à côté de l'autre. */
export const TABLE = { p: [0.02, 0, 0.35] as V3, s: [1.5, 0.96, 0.9] as V3 }, T_MARC: V3 = [-1.38, 0, 0.55], T_ALMA: V3 = [1.42, 0, 0.55], T_PRES: V3 = [0.02, 0, 1.62], H_TAB = 0.42;
/** Le bord du ponton. */
export const QUAI = { z: 3.6, y: 0.14, l: 3.7 } as const;

// ------------------------------------------------------------------ Instants (s)
const calcul = (d: Donnees) => {
  const c = (p: Plan) => H.bornes(d, p)[0], fc = (p: Plan) => H.bornes(d, p)[1];
  const ouvre = c("ouvre") - 0.28;
  return {
    c, fc, fin: d.fin,
    /** 0 : l'ombre se dresse, Alma sursaute et lâche sa lampe */ dresse: -0.32, lache: 0.16, sol: 0.52,
    ouvre, zip: ouvre + 0.42, zipFin: c("ouvre") + 0.72, ecarte: c("ouvre") + 0.7, regarde: c("vide") + 0.3,
    /** 1 : les cartes, la tricheuse */ carte: t(d, 2, 12), cache: t(d, 2, 16) - 0.1, triche: t(d, 2, 18) + 0.02, vus: t(d, 2, 19) - 0.12,
    /** trois étés */ lunVrai: Math.min(fc("ete3") - 1.12, t(d, 3, 21) + 0.12), hoche3: t(d, 3, 19) + 0.05, merci: t(d, 3, 20),
    /** la nuit : il s'agenouille, il remonte ses lunettes juste avant « c'est lui » */ genou: t(d, 4, 3) - 0.25, lunOmbre: c("lui") - 0.98, main: c("lui") + 0.06,
    bon: c("bon") + 0.02, non1: t(d, 5, 6) - 0.1, pouce: t(d, 5, 9) - 0.14, check: t(d, 5, 10) + 0.12, front1: t(d, 5, 14) - 0.4,
    dire: t(d, 5, 2) - 0.1, sac: c("sac"), rep: c("repete"),
    pere: t(d, 7, 0), sais: t(d, 7, 5), mais: t(d, 7, 8) - 0.12, loin: t(d, 7, 15) - 0.1, finLoin: f(d, 7, 18),
    /** les étés d'avant reviennent */ vient2: t(d, 8, 5) - 0.1, vient1: t(d, 8, 9) - 0.15, phrase: c("effet") + 0.05, deborde: c("effet") + 0.3,
    /** elle aussi */ chaussure: c("laisse") + 0.1, front2: t(d, 11, 3) - 0.62, front3: c("dehors") + 0.32,
    revient: c("dehors") + 0.34, arrete: t(d, 12, 2) - 0.1, glisse: t(d, 12, 7) - 0.12, tombe: t(d, 12, 7) + 0.42, moi: t(d, 12, 9), loin2: t(d, 12, 14) - 0.5, ote: c("enleve") + 0.18,
    /** le tabouret, midi, le check réussi */ pousse: c("matin4") + 0.1, pousseFin: c("matin4") + 1.18, midi: c("midi"), toi: t(d, 14, 1), checkQ: t(d, 14, 9) + 0.05, dire2: t(d, 14, 11),
  };
};
export type Evts = ReturnType<typeof calcul>;
const memo = new WeakMap<Donnees, Evts>();
export function E(d: Donnees): Evts { let e = memo.get(d); if (!e) memo.set(d, (e = calcul(d))); return e; }

// ------------------------------------------------------------------ Trajets
const memoT = new WeakMap<Donnees, Record<string, Trajet>>();
export type Trajets = Record<"alma" | "marc", Trajet>;
export function trajets(d: Donnees): Trajets {
  let q = memoT.get(d); if (q) return q as Trajets; const e = E(d);
  memoT.set(d, (q = {
    /** dans l'allée, entre les tentes */ alma: trajet([[0.5, -9.5], [0.1, -4.2]], e.c("rejouent") - 0.6, 2.0, { ryFin: 0 }),
    /** il revient avec la vaisselle */ marc: trajet([[4.1, 4.0], [ECOUTE[0] + 0.1, ECOUTE[2] + 0.1]], e.revient, 2.2, { arrivee: e.arrete, ryFin: -1.02 }),
  }));
  return q as Trajets;
}
/** Ouverture de la porte de la tente orange : hauteur du curseur, écart des pans. */
export function porteDe(d: Donnees, T: number): { h: number; e: number } {
  if (T >= MINI) return { h: PORTE.bas, e: 0 };
  const e = E(d), pl = H.seg(d, T), u = Math.min(1, Math.max(0, (T - e.zip) / (e.zipFin - e.zip))), L = (k: number) => k * k * (3 - 2 * k);
  if (pl === "dresse" || pl === "ouvre") return { h: PORTE.bas + (PORTE.haut - PORTE.bas) * L(u), e: 0.12 + 0.88 * L(Math.min(1, Math.max(0, (T - e.ecarte) / 0.42))) };
  if (pl === "vide" || pl === "sac") return { h: PORTE.haut, e: 1 };
  return { h: PORTE.bas, e: 0.12 };
}

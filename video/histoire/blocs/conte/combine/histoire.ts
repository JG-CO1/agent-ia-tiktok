/**
 * « Règle n°26 » (combine) — « T'as pas l'droit d'raccrocher le premier. Sinon, l'autre… il t'oublie. » LE TEMPS : la table des plans et les instants clés
 * (mots réels). Téléphones à fil : un par habitant, chacun sa couleur, et un fil tire-bouchon interminable. Le fil JAUNE relie papa à son frère. PUR.
 */
import { cut, f, horloge, t, type Donnees } from "../atelier/temps";
import type { V3 } from "../fleurs/poses";

export { N, cut, dit, f, t } from "../atelier/temps";
export type { Donnees } from "../atelier/temps";

export const DECOUPE = [
  ["debout", 0, 0], ["oreille", 0, 6],
  ["douche", 1, 0], ["mange", 1, 3], ["dort", 1, 6], ["ne", 1, 9],
  ["regle", 2, 0], ["raccroche", 2, 7], ["oublie", 2, 13],
  ["nez", 3, 0], ["bonjour", 3, 10],
  ["coup", 4, 0], ["pieds", 4, 5],
  ["jamais", 5, 0], ["qui", 5, 9],
  ["nuit", 6, 0], ["allo", 6, 8], ["coupe", 6, 10], ["frere", 6, 21],
  ["savais", 7, 0], ["gueule", 7, 7], ["aucun", 7, 16],
  ["truc", 8, 0], ["pates", 8, 7],
  ["sonne", 9, 0], ["la", 9, 5], ["bon", 9, 11],
  ["ensemble", 10, 0], ["trois", 10, 5],
  ["temps", 11, 0], ["calin", 11, 3],
  ["abonne", 12, 0], ["question", 12, 8],
] as const;
export type Plan = (typeof DECOUPE)[number][0];
export const H = horloge(DECOUPE);
export const seg = (d: Donnees, T: number): Plan => H.seg(d, T);

const memoE = new WeakMap<Donnees, Ev>();
export type Ev = ReturnType<typeof calcule>;
function calcule(d: Donnees) {
  const c = Object.fromEntries(DECOUPE.map(([id, s, k]) => [id, cut(d, s, k)])) as Record<Plan, number>;
  return {
    c, fin: d.fin,
    trempe: t(d, 1, 4) + 0.2, // le combiné plonge dans la soupe
    raccroche: t(d, 2, 10) + 0.05, // « raccrocher » : le passant repose le combiné
    oublie: t(d, 2, 14) - 0.1, lache: t(d, 2, 15) - 0.15,
    nez: t(d, 3, 4) + 0.02, vide: t(d, 3, 8) - 0.05, // le boulanger raccroche ; son pote se vide
    bras: t(d, 3, 11), main: t(d, 3, 13) - 0.02, connait: t(d, 3, 16),
    ecoute: t(d, 5, 7), tourne: t(d, 5, 12) + 0.1, personne: t(d, 5, 15), pousse: t(d, 5, 16) - 0.08,
    approche: t(d, 6, 2), decolle: t(d, 6, 6), pris: t(d, 6, 7) + 0.1, allo: t(d, 6, 8), file: t(d, 6, 8) + 0.12, sursaut: t(d, 6, 11) - 0.3, toi: t(d, 6, 19), frere: t(d, 6, 21),
    photo: t(d, 7, 3) - 0.1, leve: t(d, 7, 5),
    descend: t(d, 7, 19) - 0.35, hesite: t(d, 7, 22), remonte: t(d, 7, 24) + 0.12,
    truc: t(d, 8, 1), dimanche: t(d, 8, 7), pates: t(d, 8, 11), baisse: t(d, 8, 9),
    sonne: t(d, 9, 2) - 0.12, sonne2: t(d, 9, 4), court: t(d, 9, 3) - 0.15, ouvre: t(d, 9, 5) + 0.05, ouvert: t(d, 9, 7), tel: t(d, 9, 10),
    bon: t(d, 9, 11), non: t(d, 9, 15),
    ben: t(d, 10, 0), un: t(d, 10, 3), deux: t(d, 10, 4), trois: t(d, 10, 5) + 0.12,
    temps: t(d, 11, 2), calin: t(d, 11, 3), abonne: t(d, 12, 0), demain: t(d, 12, 5), question: t(d, 12, 8), tend: t(d, 12, 9), finq: f(d, 12, 15),
  };
}
export const E = (d: Donnees): Ev => { let e = memoE.get(d); if (!e) memoE.set(d, (e = calcule(d))); return e; };

// ------------------------------------------------------------------ Couleurs et tailles
export const JAUNE = "#FFC21A";
export const COULS = ["#E8413A", "#2F7FE0", "#37B45A", "#F06AA8", "#FF8A2A", "#8A56D8", "#24B8B0", "#F4F0E6"];
export const ECH = { bilal: 0.78, papa: 1.04, tonton: 1.04, boul: 1.0, pote: 1.02, femme: 0.95, mari: 1.02, facteur: 1.0, mamie: 0.88, bebe: 0.3 };

// ------------------------------------------------------------------ Lieux
/** Cuisine : mur du fond, fenêtre (le fil jaune sort par là). */
export const CUIS = { z: -2.5, x: 3.3, h: 4.9, fen: [1.55, 2.62, -2.5] as V3, fl: 1.75, fh: 1.75 };
/** Où papa se tient dans la cuisine. */
export const PAPA_C: V3 = [0.42, 0, -0.55];
/** Rue : demi-largeur entre façades ; places des scènes (le long de z). */
export const RUE = { x: 5.6, trottoir: 3.7 };
export const REGLE_P: V3 = [0.95, 0, -3.2];
/** Les deux socles sur la valise de tonton, entre les deux frères. */
export const SOCLES: V3 = [0, 0, -0.2];

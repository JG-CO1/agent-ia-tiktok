/**
 * « Règle n°22 : le soir de Noël, on ne regarde pas dehors » (fenetre) — découpage calé sur les mots, événements nommés, positions des lieux. PUR.
 * LA RÈGLE VISIBLE : une fenêtre NOIRE = quelqu'un mange tout seul ; la main de pierre se pose sur le toit, la fenêtre devient OR.
 */
import { cut, dit, f, horloge, t, N, type Donnees } from "../atelier/temps";
import { type V3 } from "../fleurs/poses";
export { N, cut, dit, f, t, type Donnees };

export const DECOUPE = [
  ["oeil", 0, 0], ["pupille", 0, 5],
  ["regle", 1, 0], ["volets", 1, 7],
  ["verre", 2, 0], ["boum", 2, 5], ["traces", 2, 8],
  ["mamie", 3, 0], ["tel", 3, 7], ["leve", 3, 15],
  ["elle", 4, 0], ["place", 4, 2], ["chut", 4, 12],
  ["suit", 5, 0], ["maisons", 5, 5],
  ["rene", 6, 0], ["dame", 6, 3], ["boulanger", 6, 8], ["main", 6, 10], ["lampe", 6, 18],
  ["capte", 7, 0], ["effet", 7, 4],
  ["chez", 8, 0],
  ["dehors", 9, 0], ["seule", 9, 8], ["assiettes", 9, 16],
  ["courant", 10, 0], ["deranger", 10, 9],
  ["part", 11, 0], ["regarde", 11, 10],
  ["abonne", 12, 0], ["question", 12, 8],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export const H = horloge(DECOUPE);
export type Plan = (typeof DECOUPE)[number][0];
export const seg = (d: Donnees, T: number): Plan => H.seg(d, T);
export const ECH = { nino: 0.78, mamie: 0.94, rene: 0.98, dame: 0.96, boul: 1.02 };

const calc = (d: Donnees) => {
  const c = Object.fromEntries(DECOUPE.map(([p, s, k]) => [p, cut(d, s, k)])) as Record<Plan, number>;
  return {
    c,
    /** l'œil cherche, puis se pose sur Nino ; Nino tourne la tête */ trouve: t(d, 0, 1) + 0.1, tourne: t(d, 0, 4) - 0.1,
    /** les volets claquent l'un après l'autre */ clacs: [t(d, 1, 9), t(d, 1, 11) + 0.02, t(d, 1, 13), t(d, 1, 15) + 0.02], secoue: t(d, 1, 19),
    /** les trois pas */ boums: [t(d, 2, 5) + 0.05, t(d, 2, 6) + 0.05, t(d, 2, 7) + 0.05], vibre: t(d, 2, 2),
    /** il s'assoit dans la trace */ assied: t(d, 2, 17) - 0.05, bain: t(d, 2, 20) - 0.1,
    /** mamie montre l'assiette ; il ne lève pas les yeux */ tend: t(d, 3, 4) - 0.35, rate: t(d, 3, 5),
    /** l'ombre passe, il lève les yeux */ ombre: t(d, 3, 15) - 0.1, yeux: t(d, 3, 17) - 0.12,
    /** la neige de sa manche tombe sur la place : tout le monde sursaute */ paquet: t(d, 4, 10) - 0.14,
    /** le doigt devant la bouche */ doigt: t(d, 4, 13) - 0.15, chut: t(d, 4, 16), repart: t(d, 4, 18) - 0.05,
    /** le pied de pierre se pose devant nous */ pied: t(d, 5, 1) + 0.12, ouais: t(d, 5, 4) - 0.05,
    /** elle soulève la guirlande */ souleve: t(d, 5, 6) - 0.1, passe: t(d, 5, 10),
    /** mains posées sur les toits */ mR: t(d, 6, 1) + 0.12, mD: t(d, 6, 5) + 0.05, mB: t(d, 6, 9) + 0.02, pose: t(d, 6, 14) - 0.02, or: t(d, 6, 20) + 0.02,
    /** la traînée d'or */ onde: t(d, 7, 9) - 0.55, seuls: t(d, 7, 11),
    /** sauf que : il se retourne */ sauf: t(d, 8, 2) - 0.1, nous: t(d, 8, 6),
    /** son nez contre la vitre ; il voit */ nez: t(d, 9, 3) - 0.1, voit: t(d, 9, 10),
    /** la porte, la chaise */ ouvre: c0(d), assis: t(d, 10, 7) - 0.05,
    part: t(d, 11, 2), statue: t(d, 11, 9), dedans: t(d, 11, 13), sourit: t(d, 11, 12) - 0.1, abo: t(d, 12, 0), demande: t(d, 12, 8),
  };
};
const c0 = (d: Donnees) => cut(d, 10, 0) + 0.12;
const memo = new WeakMap<Donnees, ReturnType<typeof calc>>();
export const E = (d: Donnees) => { let e = memo.get(d); if (!e) memo.set(d, (e = calc(d))); return e; };

// ------------------------------------------------------------------ Repères des lieux
/** Fenêtre de la chambre (mur z = 0, la pièce est en z > 0) et de la salle à manger : même taille, même place à l'image. */
export const FEN = { l: 1.95, h: 1.95 }, FEN_CH = 3.3, FEN_MA = 2.35;
/** Le sol de la rue, vu depuis la chambre sous les toits. */
export const RUE_CH = -7.2;
/** Chambre : lit sous la fenêtre. */
export const LIT_CH: V3 = [-0.1, 0.82, 0.98], ASSIS_CH: V3 = [-0.62, 0, 1.75];
/** Salle à manger : table en long, mamie à gauche, la chaise vide à droite, la porte dans le mur de droite. */
export const TABLE: V3 = [0.1, 1.14, 2.55], MAMIE_P: V3 = [-1.2, 0, 2.55], CHAISE_N: V3 = [1.42, 0, 2.55], PORTE_MA = 4.35, MUR_X = 4.4;
/** La rue de Noël : façades en x = ± FAC, l'axe est z ; la statue marche au milieu. */
export const FAC = 8.4;
export const RENE = { z: -14, h: 4.3, l: 7 }, DAME = { z: -4, h: 13.8, l: 6.4 }, BOUL = { z: 6, h: 5.4, l: 8.6 }, MAMIE = { z: 17, h: 9.4, l: 7.6 };
/** Pente des toits (rad) et hauteur de la neige du toit au-dessus de la gouttière, à la profondeur `u` derrière la façade. */
export const PENTE = 0.66;
export const toitY = (h: number, u: number) => h + 0.38 + (u + 0.55) * Math.tan(PENTE);

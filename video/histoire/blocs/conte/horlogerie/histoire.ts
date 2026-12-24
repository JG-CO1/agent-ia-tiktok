/**
 * « J'ai vendu mon dimanche » (horlogerie-heures) — le temps et les lieux. PUR. Tout est calé sur les mots : aucune seconde en dur.
 * Unité ≈ 0,6 m. Boutique : comptoir le long de x, Elias au bout gauche, l'horloger derrière sur son estrade, le balancier géant au fond.
 */
import { PI, k01, type V3 } from "../fleurs/poses";
import { cut, f, horloge, t, type Donnees } from "../atelier/temps";

/** [plan, scène, mot] : chaque plan démarre sur ce mot. */
export const DECOUPE = [
  ["ouvre", 0, 0], ["claque", 0, 3],
  ["sort", 1, 0], ["brille", 1, 11], ["range", 1, 13],
  ["rue", 2, 0], ["mur", 2, 7], ["ennui", 2, 15], ["jamais", 2, 21],
  ["alors", 3, 0], ["cantine", 3, 4], ["devoirs", 3, 9], ["dimanches", 3, 11],
  ["garde", 4, 0], ["veut", 4, 9], ["deux", 4, 17],
  ["cligne", 5, 0], ["lundi", 5, 7], ["console", 5, 10],
  ["etagere", 6, 0], ["vide", 6, 7], ["toutes", 6, 13],
  ["qui", 7, 0], ["cache", 7, 6],
  ["porte", 8, 0], ["mains", 8, 4], ["bonjour", 8, 12], ["contre", 8, 17],
  ["tirelire", 9, 0], ["sousLit", 9, 5], ["effet", 9, 10],
  ["ramene", 10, 3], ["rend", 10, 8], ["anniv", 10, 20],
  ["ouverte", 11, 0], ["pluie", 11, 4], ["joue", 11, 14], ["temps", 11, 19],
  ["question", 12, 0],
] as const;
export const H = horloge(DECOUPE);
export type Plan = (typeof DECOUPE)[number][0];

// ------------------------------------------------------------------ Tailles et places
export const EE = 0.82, ET = 0.6, EH = 0.97;
/** Le comptoir : dessus à HC, de X0 à X1, profondeur ± DC ; l'estrade de l'horloger derrière. */
export const HC = 1.6, CX0 = -0.6, CX1 = 2.45, DC = 0.5, HE = 0.35;
export const PE: V3 = [-1.72, 0, 0.16], RE = 0.8, PH: V3 = [-0.42, HE, -0.88], RH = -0.72;
/** Le grand balancier : axe, centre du disque au repos, socle. */
export const XB = -0.9, YP = 7.0, LB = 3.45, ZB = -3.2, HS = 1.5;
export const balance = (T: number): number => 0.2 * Math.sin(PI * T);
/** Le rayon d'Elias : 3 étages × 4 bocaux. */
export const RAYON_Y = [0.95, 1.92, 2.89], RAYON_X = [0.06, 0.58, 1.1, 1.62], RAYON_Z = -0.95;
/** La chambre : lit superposé contre le mur du fond, fenêtre à gauche, tapis au milieu. */
export const LIT = { x: 1.5, z: -1.55, l: 2.9, p: 1.35, bas: 0.95, haut: 2.78 }, FEN: V3 = [-1.45, 2.45, -2.38], MURZ = -2.5;

// ------------------------------------------------------------------ Les instants
const calc = (d: Donnees) => {
  const c = (p: Plan): number => H.bornes(d, p)[0], fin = (p: Plan): number => H.bornes(d, p)[1], m = (p: Plan, k: number) => c(p) + k * (fin(p) - c(p));
  return {
    c, fin, m,
    clac: c("claque") + 0.1, etiq: Math.min(c("claque") + 0.32, m("claque", 0.55)),
    pieces: t(d, 0, 4) - 0.04, sorti: t(d, 1, 4), dehors: f(d, 1, 7), entre: t(d, 1, 16), bocal: t(d, 1, 19) + 0.12,
    moi: t(d, 2, 14), dix: t(d, 2, 19), jamais: t(d, 2, 26),
    tout: t(d, 3, 2), saut1: m("cantine", 0.52), saut2: m("devoirs", 0.52), range12: t(d, 3, 11) + 0.1,
    donne: t(d, 4, 6), bras: t(d, 4, 13), joue: t(d, 4, 15),
    ferme: Math.min(t(d, 5, 6) + 0.1, fin("cligne") - 0.16), allume: t(d, 5, 13),
    vois: t(d, 6, 6), vide: t(d, 6, 7), client: t(d, 6, 17), lundi: t(d, 6, 21),
    ouvre: t(d, 8, 2) - 0.12, main1: t(d, 8, 6), main2: t(d, 8, 7) + 0.12, auto: t(d, 8, 9), sous: t(d, 8, 11) + 0.18,
    casse: t(d, 9, 2) + 0.06, souleve: t(d, 9, 6), pop: c("effet") + 0.24, palit: f(d, 9, 12) + 0.12, seul: f(d, 9, 12) + 1.05,
    poseC: t(d, 10, 4), poseB: t(d, 10, 6), prend: t(d, 10, 15), voila: t(d, 10, 19), tend: t(d, 10, 22),
    ouverte: t(d, 11, 2) - 0.1, uni: Math.min(t(d, 11, 2) + 0.75, fin("ouverte") - 0.15), rit: t(d, 11, 16), tapis: t(d, 11, 9), nuit0: c("temps"), nuit1: t(d, 11, 25),
    toi: t(d, 12, 1), qui: t(d, 12, 9),
  };
};
const memo = new WeakMap<Donnees, ReturnType<typeof calc>>();
export const E = (d: Donnees): ReturnType<typeof calc> => { let e = memo.get(d); if (!e) memo.set(d, (e = calc(d))); return e; };
export { cut };

// ------------------------------------------------------------------ Les lieux
const LIEU: Partial<Record<Plan, string>> = {
  rue: "rue", cantine: "cantine", devoirs: "bureau", dimanches: "rayon", etagere: "rayon", vide: "rayon", toutes: "rayon", qui: "rayon", lundi: "ecole", porte: "envers", mains: "envers",
  garde: "chambre", veut: "chambre", deux: "chambre", cligne: "chambre", console: "chambre", tirelire: "chambre", sousLit: "chambre", effet: "chambre",
  ouverte: "chambre", pluie: "chambre", joue: "chambre", temps: "chambre", question: "chambre",
};
export const lieuDe = (d: Donnees, T: number): string => LIEU[H.seg(d, T)] ?? "horlo";
/** L'or qui remplit la chambre (0..1), et la nuit qui vient sans qu'on la voie. */
export const or = (d: Donnees, T: number): number => { const p = H.seg(d, T), e = E(d); return p === "ouverte" ? k01(T, e.ouverte, e.ouverte + 0.7) : p === "pluie" || p === "joue" || p === "temps" ? 1 : p === "question" ? 0.72 : 0; };
export const soir = (d: Donnees, T: number): number => { const p = H.seg(d, T), e = E(d); return p === "temps" ? k01(T, e.nuit0 + 0.1, e.nuit1) : p === "question" ? 1 : 0; };
/** La lumière du bocal pendant l'effet : elle monte, puis pâlit. */
export const effetK = (d: Donnees, T: number): number => { const e = E(d); return H.seg(d, T) !== "effet" ? 0 : k01(T, e.pop, e.pop + 0.3) * (1 - k01(T, e.palit, e.seul)); };

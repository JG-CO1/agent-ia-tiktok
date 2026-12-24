/**
 * « Règle n°31 : le masque des autres, tu l'essaies jamais » (masque31) — PUR : découpage calé sur les mots, instants des gestes, géographie des lieux.
 * CE QUI DIT À QUI EST LE MASQUE : celui de Jade porte une petite couronne dorée peinte, celui de Lina est rond avec une étoile jaune. Quand un masque couvre un visage, la bouche peinte
 * ne parle pas : la pensée tombe en petits papiers. Jade n'est vue SANS masque qu'à partir de « Elle était derrière moi » (scène 8). 1 u ≈ 0,6 m.
 * VESTIAIRE : mur du fond à z = ZM, casiers turquoise à gauche, long miroir à droite (un vrai trou dans le mur : la pièce reflétée est construite derrière, symétrique par rapport à ZM).
 * COUR : le collège au fond (z < 0), caméra côté +z. RUE : elle file vers −z. MUR : le long mur des casiers de la question.
 */
import { PI, alea, borne, fen, k01, lisse, mel, type V3 } from "../fleurs/poses";
import { f, horloge, t, type Donnees } from "../atelier/temps";

export const DECOUPE = [
  ["pose", 0, 0], ["dehors", 0, 3], ["entend", 0, 5],
  ["regle", 1, 0], ["chacun", 1, 7], ["autres", 1, 10], ["jamais", 1, 14],
  ["celuila", 2, 0], ["reine", 2, 7], ["moque", 2, 11], ["rire", 2, 18], ["sandwich", 2, 21], ["chauss", 2, 24], ["droles", 2, 27], ["humains", 2, 32],
  ["vestiaire", 3, 0], ["depasse", 3, 3], ["minute", 3, 12], ["lareine", 3, 15],
  ["ventre", 4, 0], ["controle", 4, 7], ["arrete", 4, 11],
  ["voix", 5, 0], ["dedans", 5, 6], ["ilsvont", 5, 7], ["nulle", 5, 13], ["blague", 5, 17], ["vite", 5, 20],
  ["peur1", 6, 0], ["peur2", 6, 3], ["journee", 6, 7], ["jours", 6, 10],
  ["passe", 7, 0], ["yeux", 7, 7], ["vois", 7, 13], ["elle", 7, 17], ["aimerais", 7, 23], ["copine", 7, 25],
  ["enleve", 8, 0], ["derriere", 8, 4], ["sans", 8, 8],
  ["repeter", 9, 0], ["dit", 9, 8], ["moitie", 9, 12],
  ["quoi", 10, 0], ["thon", 10, 5], ["bizarre", 10, 6], ["ri", 10, 9],
  ["abonne", 11, 0], ["demain", 11, 6], ["question", 11, 9],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export const H = horloge(DECOUPE);
export type Plan = (typeof DECOUPE)[number][0];
export type { Donnees };

/** Tailles : Lina et Jade (12 ans), les copines, les élèves, les adultes. */
export const EL = 0.84, EJ = 0.88, EC = 0.85, EA = 1.0;
// ------------------------------------------------------------------ Le vestiaire
/** Plan du miroir, et l'ouverture : milieu, largeur, bas, haut. */
export const ZM = -2.85, XM = 2.72, LM = 2.5, YM0 = 0.22, YM1 = 4.0;
/** Casiers : abscisses des milieux, largeur, hauteur, profondeur ; celui de Jade. */
export const CAS = [-4.13, -3.19, -2.25, -1.31, -0.37, 0.57], LC = 0.92, HC = 3.5, PC = 0.72, ZC = ZM + PC, CJ = 4;
/** Banc le long du mur de gauche (assise vers +x). */
export const BANCV: V3 = [-3.95, 0, 0.3], HB = 0.4;
/** Lina devant la glace ; Jade derrière elle. */
export const LMIR: V3 = [XM, 0, -1.35], LTOUCHE: V3 = [XM + 0.1, 0, -2.0], JMIR: V3 = [1.42, 0, 1.25], /** face à face, devant la glace */ LS: V3 = [2.75, 0, -0.95], JS: V3 = [0.95, 0, -0.7];
/** Où elle met le masque, devant les casiers. */
export const QV: V3 = [-0.25, 0, -0.55];
export const refl = (p: V3): V3 => [p[0], p[1], 2 * ZM - p[2]];
// ------------------------------------------------------------------ La cour
/** La moquerie : Lina, Jade, les deux copines (mêmes places aux deux passages). */
export const L0: V3 = [-0.98, 0, 0.4], RL0 = 0.72, J0: V3 = [0.72, 0, 0.1], RJ0 = -0.72, C10: V3 = [-0.08, 0, -1.55], C20: V3 = [2.05, 0, -0.1];
export const BANC: V3 = [-3.6, 0, 1.6], RB = 0.0, HBC = 0.42;
// ------------------------------------------------------------------ La rue, le mur
export const PANNEAU: V3 = [-1.5, 0, -3.2];
/** Le mur des casiers de la question : colonnes, rangées, pas ; la case vide [colonne, rangée]. */
export const COL = 7, RAN = 4, PX = 1.02, PY = 1.12, VIDE: [number, number] = [4, 2], ZMUR = -1.6;
export const caseMur = (i: number, j: number): V3 => [(i - (COL - 1) / 2) * PX, 0.72 + j * PY, ZMUR];

// ------------------------------------------------------------------ Instants
const calc = (d: Donnees) => {
  const c = (n: Plan) => H.bornes(d, n)[0];
  return {
    c, fin: d.fin,
    entre: Math.min(0.4, c("dehors") * 0.55), tourne0: t(d, 0, 7) - 0.12,
    ajuste: t(d, 1, 8) - 0.05, prend: t(d, 1, 11) - 0.1, non: t(d, 1, 14) + 0.05,
    ecarte: c("reine") + 0.1, vise: t(d, 2, 13) - 0.1, vise2: t(d, 2, 15) + 0.02, imite: c("rire") + 0.05, croque: c("sandwich") + 0.25, regarde: t(d, 2, 25), pointe: c("droles") + 0.28, retard: t(d, 2, 36) + 0.2,
    voit: t(d, 3, 6) - 0.15, sort: t(d, 3, 9), decroche: t(d, 3, 13) - 0.1, met: c("lareine") + 0.12, reine: t(d, 3, 19) - 0.35,
    plie: t(d, 4, 3) - 0.05, assise: c("controle") + 0.1, encore: t(d, 4, 14),
    ecoute: t(d, 5, 3) - 0.1, plonge: c("dedans") + 0.3, bloc: t(d, 5, 9) - 0.12, tombe: t(d, 5, 14), penche: c("blague") + 0.1, tourbillon: c("vite"),
    tremble: c("peur2"),
    arrive: c("yeux") - 0.2, or: t(d, 7, 13), moi: t(d, 7, 16), rit: t(d, 7, 19) - 0.1, touche: t(d, 7, 25),
    baisse: t(d, 8, 1) - 0.12, apparait: t(d, 8, 6) - 0.35, face: c("sans") + 0.1,
    crie: t(d, 9, 3), rend: c("dit") + 0.1, coupe: c("moitie") + 0.12, tend: t(d, 9, 14) - 0.1, sprend: f(d, 9, 19) + 0.15,
    mord: t(d, 10, 5) - 0.35, grimace: c("bizarre") + 0.05, ri: t(d, 10, 11) - 0.12,
    pan: t(d, 11, 7) - 0.1, allume: t(d, 11, 15) - 0.1, penchent: t(d, 11, 17) - 0.05,
  };
};
const memo = new WeakMap<Donnees, ReturnType<typeof calc>>();
export const E = (d: Donnees) => { let e = memo.get(d); if (!e) memo.set(d, (e = calc(d))); return e; };

const DANS: Record<Plan, string> = {
  pose: "vest", dehors: "vest", entend: "vest", regle: "rue", chacun: "rue", autres: "rue", jamais: "rue",
  celuila: "cour", reine: "cour", moque: "cour", rire: "cour", sandwich: "cour", chauss: "cour", droles: "cour", humains: "cour",
  vestiaire: "vest", depasse: "vest", minute: "vest", lareine: "vest", ventre: "vest", controle: "vest", arrete: "vest", voix: "vest", dedans: "vest",
  ilsvont: "cour", nulle: "vest", blague: "cour", vite: "vest", peur1: "cour", peur2: "cour", journee: "cour", jours: "courSoir",
  passe: "vest", yeux: "vest", vois: "vest", elle: "vest", aimerais: "vest", copine: "vest", enleve: "vest", derriere: "vest", sans: "vest",
  repeter: "cour", dit: "vest", moitie: "vest", quoi: "courSoir", thon: "courSoir", bizarre: "courSoir", ri: "courSoir", abonne: "rueFin", demain: "rueFin", question: "mur",
};
/** T ≥ 200 : hors du film, poses des deux miniatures (vestiaire). */
export const lieuDe = (d: Donnees, T: number): string => (T >= 200 ? "vest" : DANS[H.seg(d, T)]);
/** Plans vus de l'INTÉRIEUR du masque. */
export const DEDANS: ReadonlyArray<Plan> = ["entend", "ilsvont", "blague", "yeux", "vois"];
/** Force des bords du masque à l'écran, 0..1. */
export const bords = (d: Donnees, T: number): number => {
  if (T >= 200) return 0;
  const p = H.seg(d, T), e = E(d);
  if (p === "pose") return k01(T, e.entre - 0.05, e.entre + 0.06);
  if (p === "dedans") return k01(T, H.bornes(d, "dedans")[1] - 0.14, H.bornes(d, "dedans")[1] - 0.03);
  return DEDANS.includes(p) ? 1 : 0;
};
/** Part d'or dans la glace : 0 = reflet ordinaire, 1 = Lina telle que Jade la voit. */
export const or = (d: Donnees, T: number): number => {
  if (T >= 200) return 1;
  const e = E(d), p = H.seg(d, T);
  if (p === "yeux") return 0.25 * k01(T, e.c("yeux"), e.or);
  if (p === "vois") return mel(0.25, 1, k01(T, e.or - 0.1, e.or + 0.5));
  if (p === "elle" || p === "aimerais" || p === "copine") return 1;
  if (p === "enleve") return 1 - k01(T, e.baisse + 0.1, e.baisse + 0.55);
  return 0;
};
/** Où sont les yeux quand la caméra est DANS le masque, devant la glace ; son reflet se tient de l'autre côté, à la même distance. */
export const oeil = (d: Donnees, T: number): V3 => { const e = E(d), a = lisse(borne((T - e.c("yeux")) / (e.c("vois") - e.c("yeux")))), b = lisse(borne((T - e.c("vois")) / (e.c("elle") - e.c("vois")))); const p = H.seg(d, T); if (p === "derriere") return [XM, 1.98, 0.35]; return p === "vois" ? [XM, 1.98, mel(0.3, -0.3, b)] : [mel(2.0, XM, a), 1.98, mel(2.6, 0.7, a)]; };
export const dansGlace = (d: Donnees, T: number): V3 => { const o = oeil(d, T); return [o[0], 0, 2 * ZM - o[2]]; };
/** Battement des casiers (« comme un cœur ») : deux coups, puis rien ; `f` = force. */
export const battement = (T: number): number => { const u = (T * 1.25) % 1; return Math.exp(-u / 0.09) + 0.65 * (u > 0.24 ? Math.exp(-(u - 0.24) / 0.1) : 0); };
export const forceBat = (d: Donnees, T: number): number => {
  if (T >= 200) return 0;
  const e = E(d), p = H.seg(d, T);
  if (p === "ventre") return k01(T, e.plie, e.plie + 0.25); if (p === "controle") return 0.8; if (p === "arrete") return mel(0.9, 1.35, k01(T, e.c("arrete"), e.encore + 0.5));
  if (p === "voix") return 1 - 0.6 * k01(T, e.ecoute, e.ecoute + 0.5); if (p === "nulle" || p === "vite") return 0.6;
  return 0;
};
export { PI, alea, borne, f, fen, k01, lisse, mel, t };
export type { V3 };

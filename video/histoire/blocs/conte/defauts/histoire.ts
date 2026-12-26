/**
 * « Le marché aux défauts » (marche-defauts) — le TEMPS : découpage calé sur les mots, lieux, instants nommés, places, trajets, et LES DEUX GESTES du film :
 * la démarche de la maladresse (`demarche`) et la main du père (`DOS`, l'endroit du dos où elle a toujours été). PUR (aucun DOM).
 * Tout part d'un mot ou d'une coupe. Indices : `npx tsx scripts/mots.ts marche-defauts`.
 */
import { f, horloge, t, type Donnees } from "../atelier/temps";
import { trajet, type Trajet } from "../physique/mouvement";
import { PI, borne, fen, k01, type V3 } from "../fleurs/poses";
export { PI, alea, borne, fen, k01, lisse, mel, pt, tr, type M4, type Mb, type Pose, type V3 } from "../fleurs/poses";
export { N, bavarde, dit, f, t, type Donnees } from "../atelier/temps";

export const DECOUPE = [
  ["tire", 0, 0], ["pieces", 0, 4],
  ["coucou", 1, 0], ["gauches", 1, 2], ["suivait", 1, 7],
  ["marche", 2, 0], ["etals", 2, 5], ["colere", 2, 10], ["retard", 2, 12], ["timidite", 2, 14],
  ["verre", 3, 0], ["marches", 3, 5], ["photo", 3, 9],
  ["sure", 4, 0], ["ni", 4, 4], ["part", 4, 8],
  ["parfaite", 5, 0], ["zverre", 5, 4], ["ztache", 5, 6], ["zmarche", 5, 8],
  ["petite", 6, 0], ["huit", 6, 3], ["douze", 6, 7], ["cas", 6, 11], ["soir", 6, 14], ["poche", 6, 16],
  ["personne", 7, 0],
  ["court", 8, 0], ["panier", 8, 5], ["monsieur", 8, 8], ["montre", 8, 13],
  ["rentre", 9, 0], ["filet", 9, 3], ["cling", 9, 6],
  ["ouvre", 10, 0], ["effet", 10, 2],
  ["gens", 11, 0], ["tienne", 11, 8],
  ["reprise", 12, 0], ["pas", 12, 3], ["rattrape", 12, 7],
  ["question", 13, 0],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export const H = horloge(DECOUPE);
export type Plan = (typeof DECOUPE)[number][0];
/**
 * etal = l'étal du marchand ; allee = l'allée du marché ; rang = la rangée d'étals ; chemin0..2 = le même muret au printemps, en été, en automne ; escalier ; ecole ;
 * cuisine (le mur aux deux vaisseliers ; « Nette » : la table recentrée, tout d'équerre) ; seuil = la porte de la cuisine, vue du dedans ; porte = la même, vue du couloir ; couloir = le long couloir. « Soir » : le même lieu, le soir.
 */
export type Lieu = "etal" | "etalSoir" | "allee" | "alleeSoir" | "rang" | "chemin0" | "chemin1" | "chemin2" | "escalier" | "escalierNet" | "ecole" | "cuisine" | "cuisineNette" | "cuisineSoir" | "seuil" | "porte" | "couloir" | "couloirSoir";
const LIEU: Record<Plan, Lieu> = {
  tire: "etal", pieces: "etal", coucou: "etal", gauches: "etal", suivait: "chemin2", marche: "allee", etals: "rang", colere: "rang", retard: "rang", timidite: "rang",
  verre: "cuisine", marches: "escalier", photo: "ecole", sure: "etal", ni: "etal", part: "etal", parfaite: "couloir", zverre: "cuisineNette", ztache: "cuisineNette", zmarche: "escalierNet",
  petite: "chemin0", huit: "chemin1", douze: "chemin2", cas: "chemin2", soir: "cuisineSoir", poche: "cuisineSoir", personne: "couloirSoir", court: "alleeSoir", panier: "etalSoir", monsieur: "etalSoir", montre: "etalSoir",
  rentre: "couloirSoir", filet: "porte", cling: "porte", ouvre: "seuil", effet: "cuisineSoir", gens: "cuisineSoir", tienne: "cuisineSoir", reprise: "cuisineSoir", pas: "cuisineSoir", rattrape: "cuisineSoir", question: "allee",
};
/** Miniatures : deux scènes posées hors du film ; 201 = l'élastique et Margot bouche bée, 202 = la petite chose dans son panier. */
export const MINI = 200;
export const planDe = (d: Donnees, T: number): Plan | "mini" => (T >= MINI ? "mini" : H.seg(d, T));
export const lieuDe = (d: Donnees, T: number): Lieu => (T >= MINI ? "etal" : LIEU[H.seg(d, T)]);

// ------------------------------------------------------------------ Tailles et places
/** Margot à 4, 8 et 12 ans ; le père ; le marchand ; la maladresse (≈ 0,7 u : un ballon). */
export const AGES = [0.56, 0.7, 0.84] as const, EM = AGES[2], EP = 1.12, EV = 1.0, ED = 0.95;
/** L'étal : plateau, panier ; là où l'on se tient. */
export const ETAL = { x: 0.1, z: -1.75, l: 4.4, p: 1.0, h: 1.12 } as const, PANIER: V3 = [0.1, ETAL.h, -1.6], M_ETAL: V3 = [-1.22, 0, 0.35], V_ETAL: V3 = [1.2, 0, 0.15];
/** La rangée : un étal tous les 4,6 u. */
export const RANG = { x: [-4.6, 0, 4.6, 9.2], z: -1.0, h: 1.12 } as const;
/** Le muret : hauteur, profondeur. */
export const MURET = { h: 0.42, p: 0.62 } as const;
/** L'escalier : marches vers le fond. */
export const ESC = { n: 9, h: 0.26, p: 0.52, l: 3.6, z0: 1.3 } as const;
export const solEsc = (_x: number, z: number): number => { const i = Math.ceil((ESC.z0 - z) / ESC.p - 1e-6); return i <= 0 ? 0 : Math.min(i, ESC.n) * ESC.h; };
/** La cuisine : le mur du fond, la place du père par terre, la hauteur des tables ; la porte. */
export const MUR_C = -3.5, SOL_P: V3 = [0, 0, 0.9], H_TAB = 1.06, TABLE: V3 = [1.95, 0, 0.15], L_TAB: [number, number] = [2.0, 1.4], PORTE = { l: 1.6, h: 3.5, z: -1.6 } as const;
/** L'endroit du dos (repère du buste de Margot) où la main du père a toujours été. */
export const DOS: V3 = [0.04, 0.74, -0.27];

// ------------------------------------------------------------------ LA DÉMARCHE de la maladresse : une seule fonction, partout
/** Trois pas, les deux pieds gauches s'emmêlent, elle tombe à plat ventre, rebondit, se relève, contente. */
export const TOUR = 2.0, PAS = 0.86;
export type Dem = { /** distance parcourue (u) */ av: number; /** bascule vers l'avant */ rx: number; rz: number; y: number; /** pieds levés 0..1 */ g: number; d: number; /** écrasement 0..1 */ mou: number; /** par terre 0..1 */ chute: number; joie: number };
export function demarche(u: number): Dem {
  const n = Math.floor(u / TOUR), q = u - n * TOUR, w = 1 - k01(q, 0.94, 1.06), ph = (q / 1.0) * 3 * PI, chute = k01(q, 1.0, 1.2) * (1 - k01(q, 1.5, 1.78)), joie = fen(q, 1.62, 1.76, 1.84, 2.0);
  const av = (n + (0.72 * borne(q) + 0.28 * k01(q, 1.0, 1.24))) * PAS;
  return { av, rx: 0.1 * w * Math.max(0, Math.sin(ph)) + 1.42 * chute, rz: 0.17 * Math.sin(ph) * w, y: 0.045 * Math.abs(Math.sin(ph)) * w + 0.07 * fen(q, 1.2, 1.27, 1.29, 1.38) + 0.16 * joie, g: w * Math.max(0, Math.sin(ph)), d: w * Math.max(0, -Math.sin(ph)), mou: fen(q, 1.14, 1.2, 1.22, 1.34) * 0.8 + 0.5 * fen(q, 1.96, 1.99, 2.0, 2.01), chute, joie };
}
/** Le moment de la chute dans un tour. */
export const CHUTE = 1.0;

// ------------------------------------------------------------------ Instants (s)
const calcul = (d: Donnees) => {
  const c = (p: Plan) => H.bornes(d, p)[0], fc = (p: Plan) => H.bornes(d, p)[1];
  const p0 = c("pieces"), dp = (t(d, 0, 5) - p0) / 5;
  return {
    c, fc, fin: d.fin,
    /** 0 : elle s'étire dès l'image 0 ; elle lâche ; elle tombe dans le panier */ clac: t(d, 0, 1) - 0.14, plop: fc("tire") - 0.13,
    /** trois pièces dans la main, la quatrième roule */ piece: [0, 1, 2, 3].map((k) => p0 + 0.16 + dp * k * 1.05), roule: p0 + 0.16 + dp * 3.15,
    /** 1 */ leve: c("coucou") + 0.06, coucou: t(d, 1, 1) - 0.12, montre1: t(d, 1, 4) - 0.1, tombe1: t(d, 1, 6) - 0.05, lacet: t(d, 1, 10) - 0.05, trebuche: t(d, 1, 11) - 0.14,
    /** 2 */ caresse: c("colere") + 0.52, etiqR: c("retard") - 0.1, escargot: c("retard") + 0.24, baisse: t(d, 2, 16) - 0.32, voit: t(d, 2, 17) + 0.12, remonte: t(d, 2, 19) - 0.12,
    /** 3 */ verre: t(d, 3, 2) - 0.02, rate: t(d, 3, 6) + 0.02, domino: t(d, 3, 14) - 0.08, flash: t(d, 3, 20) + 0.02,
    /** 4 */ sourcil: t(d, 4, 2) - 0.12, montreP: t(d, 4, 4) - 0.1, sure: t(d, 4, 8), part: c("part") + 0.16, tendu: c("part") + 0.72,
    /** 5 */ pose: t(d, 5, 5) - 0.02, goutte: c("ztache") + 0.2, attrape: t(d, 5, 7) + 0.05,
    /** 6 */ avance: c("soir") + 0.1, regarde: c("poche") + 0.12, poche: t(d, 6, 20) + 0.0, pocheFin: t(d, 6, 22) + 0.1,
    /** 8 */ tard: t(d, 8, 5), vendu: t(d, 8, 7) - 0.12, haut: t(d, 8, 8) - 0.05, poignet: t(d, 8, 10) - 0.18, comprend: t(d, 8, 14) + 0.42,
    /** 9 */ entre9: c("rentre"), roule9: t(d, 9, 6) - 0.42, tourne: t(d, 9, 7) + 0.06, cling: t(d, 9, 8),
    /** 10 : l'effet */ ouvre: c("ouvre") + 0.02, bond: c("effet") + 0.12, retombe: Math.max(t(d, 10, 10) + 0.42, fc("effet") - 0.72),
    /** 11 */ genee: t(d, 11, 0), tend: t(d, 11, 8) - 0.12,
    /** 12 */ prend: t(d, 12, 1) - 0.18, serre: t(d, 12, 2) - 0.05, marche12: t(d, 12, 3) - 0.1, emmele: t(d, 12, 6) - 0.02, contact: c("rattrape") - 0.1, rit: t(d, 12, 9) + 0.1,
    /** 13 */ tombe13: t(d, 13, 3) - 0.1, souleve: t(d, 13, 5) - 0.12, regard: t(d, 13, 7) - 0.05, finQ: f(d, 13, 8),
  };
};
export type Evts = ReturnType<typeof calcul>;
const memo = new WeakMap<Donnees, Evts>();
export function E(d: Donnees): Evts { let e = memo.get(d); if (!e) memo.set(d, (e = calcul(d))); return e; }

/**
 * LE TEMPS RALENTI : horloge propre à l'effet et au dernier pas. Entre `a` et `b`, le temps ne coule plus qu'à `v` ; entrée et sortie en douceur. Renvoie le temps vécu (s) depuis `a`.
 */
export function ralenti(T: number, a: number, b: number, v: number, e = 0.22): number {
  const u = T - a; if (u <= 0) return u;
  const D = b - a, q = (x: number): number => { const z = borne(x / e); return x <= 0 ? 0 : x >= e ? x - e / 2 : e * (z ** 3 - z ** 4 / 2); }; // intégrale d'un passage lissé
  // vitesse = 1 -> v (autour de a) -> 1 (autour de b)
  return u - (1 - v) * (q(u) - q(u - D + e));
}

// ------------------------------------------------------------------ Trajets
const memoT = new WeakMap<Donnees, Record<string, Trajet>>();
export type Trajets = Record<"margot1" | "pere1" | "margot2" | "part" | "parfaite" | "zmarche" | "m0" | "p0" | "m1" | "p1" | "m2" | "p2" | "soir" | "soirP" | "court" | "arrive" | "rentre" | "porte" | "seuil" | "pas" | "pasP" | "qM" | "qP", Trajet>;
/** Elle va vers la droite ; le père marche derrière elle, un peu plus loin de nous : son bras droit passe devant lui, on ne voit que cette main. */
export const DERRIERE = { dx: -1.2, dz: -0.8 } as const;
export function trajets(d: Donnees): Trajets {
  let q = memoT.get(d); if (q) return q as Trajets; const e = E(d);
  const mur = (n: "petite" | "huit" | "douze", v: number, x0: number, de: number, dx: number = DERRIERE.dx, dz: number = DERRIERE.dz): [Trajet, Trajet] => { const a = e.c(n) - 0.5, b = e.fc(n === "douze" ? "cas" : n) + 0.4, l = v * (b - a), X = x0 - (v * de) / 2; return [trajet([[X - 0.5 * v, 0], [X - 0.5 * v + l, 0]], a, v), trajet([[X - 0.5 * v + dx, dz], [X - 0.5 * v + l + dx, dz]], a, v)]; };
  const [m0, p0] = mur("petite", 0.95, 0.5, e.fc("petite") - e.c("petite"), -0.98), [m1, p1] = mur("huit", 1.15, 0.5, e.fc("huit") - e.c("huit"), -1.08), [m2, p2] = mur("douze", 1.05, 0.5, e.fc("douze") - e.c("douze"), -1.34);
  const v1 = 1.25, a1 = e.c("suivait") - 0.5;
  memoT.set(d, (q = {
    margot1: trajet([[-0.95, 1.75], [0.62, 1.75]], a1, v1, { arrivee: e.trebuche + 0.02 }), pere1: trajet([[-0.95 + DERRIERE.dx, 1.75 + DERRIERE.dz], [0.62 + DERRIERE.dx, 1.75 + DERRIERE.dz]], a1, v1, { arrivee: e.trebuche + 0.02 }),
    margot2: trajet([[-0.15, -2.0], [0.05, 0.9]], e.c("marche") - 0.35, 1.15),
    part: trajet([[-1.2, 0.55], [-1.24, 1.3], [-1.3, 2.5]], e.part, 1.6, { ry0: 0.55 }),
    parfaite: trajet([[0, -4.4], [0, 1.4]], e.c("parfaite") - 0.6, 2.05),
    zmarche: trajet([[0, -2.45], [0, 2.1]], e.c("zmarche") - 0.55, 1.85),
    m0, p0, m1, p1, m2, p2,
    soir: trajet([[0.02, 0.5], [0.42, 0.44]], e.avance, 1.1, { ry0: 1.0, ryFin: 0.95 }), soirP: trajet([[-1.24, -0.3], [0.42 + DERRIERE.dx, 0.44 + DERRIERE.dz]], e.avance + 0.1, 1.1, { ry0: 1.57, ryFin: 1.57 }),
    court: trajet([[0.4, -6.8], [-0.3, -3.8], [0.25, -0.8], [0, 2.8]], e.c("court") - 0.3, 4.0, { arrivee: e.fc("court") + 0.35 }),
    arrive: trajet([[-3.3, 1.1], [-1.12, 0.55]], e.c("panier") - 0.4, 3.4, { ryFin: 0.8 }),
    rentre: trajet([[0.05, -4.8], [0, 0.9]], e.c("rentre") - 0.35, 3.4, { arrivee: e.fc("rentre") + 0.3 }),
    porte: trajet([[3.4, 0.35], [1.28, 0.3]], e.c("filet") - 0.4, 2.1, { ryFin: -0.62 }),
    seuil: trajet([[0.06, -3.0], [0.06, -0.62]], e.ouvre + 0.12, 2.2, { ryFin: 0 }),
    pas: trajet([[-0.12, 1.35], [0.5, 1.35]], e.marche12, 1.0, { ry0: 0.95, arrivee: e.emmele + 0.1 }), pasP: trajet([[-1.38, 0.55], [-0.66, 0.55]], e.marche12 + 0.2, 1.0, { ry0: 1.57, arrivee: e.contact }),
    qM: trajet([[1.14, -1.6], [1.14, 0.7]], e.c("question") - 0.4, 1.45, { ryFin: -0.1 }), qP: trajet([[-1.18, -1.6], [-1.18, 0.7]], e.c("question") - 0.4, 1.45, { ryFin: 0.1 }),
  }));
  return q as Trajets;
}
/** Chute balistique d'une pièce (de la main du marchand à celle de Margot). */
export const chutePiece = (T: number, fin: number, h = 0.72): number => { const u = borne((fin - T) / 0.26); return h * (1 - (1 - u) ** 2) * (T > fin ? 0 : 1); };

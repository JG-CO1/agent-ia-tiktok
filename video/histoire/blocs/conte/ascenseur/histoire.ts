/**
 * « Dans cet ascenseur, les boutons, c'est des âges » (ascenseur-ages) — le TEMPS : découpage calé sur les mots, événements nommés, places, âges affichés, portes.
 * PUR (aucun DOM). Indices des mots : `npx tsx scripts/mots.ts ascenseur-ages`.
 * Un seul axe : la cabine est derrière la porte (z < 0, miroir au fond en z = −4,6), le palier et le couloir devant (z > 0). 1 u ≈ 0,6 m.
 */
import { dit, f, horloge, t, type Donnees } from "../atelier/temps";
import { PI, alea, borne, fen, k01, lisse, mel, type V3 } from "../fleurs/poses";
export { PI, alea, borne, dit, f, fen, k01, lisse, mel, t };
export { N, type Donnees } from "../atelier/temps";
export type { V3 };

export const DECOUPE = [
  ["s1p1", 0, 0], ["s1p2", 0, 5],
  ["s2p1", 1, 0], ["s2p2", 1, 2], ["s2p3", 1, 9], ["s2p4", 1, 12],
  ["s3p1", 2, 0], ["s3p2", 2, 5], ["s3p3", 2, 8], ["s3p4", 2, 11], ["s3p5", 2, 15],
  ["s4p1", 3, 0], ["s4p2", 3, 5], ["s4p3", 3, 9],
  ["s5p1", 4, 0], ["s5p2", 4, 4], ["s5p3", 4, 13],
  ["s6p1", 5, 0], ["s6p2", 5, 5], ["s6p3", 5, 12], ["s6p4", 5, 20],
  ["s7p1", 6, 0], ["s7p2", 6, 4], ["s7p3", 6, 8], ["s7p4", 6, 13], ["s7p5", 6, 17],
  ["s8p1", 7, 0], ["s8p2", 7, 6],
  ["s9p1", 8, 0], ["s9p2", 8, 5], ["s9p3", 8, 13], ["s9p4", 8, 14],
  ["s10p1", 9, 0], ["s10p2", 9, 3], ["s10p3", 9, 8],
  ["s11p1", 10, 0], ["s11p2", 10, 4], ["s11p3", 10, 9], ["s11p4", 10, 14], ["s11p5", 10, 21],
  ["s12p1", 11, 0],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export const H = horloge(DECOUPE);
export type Plan = (typeof DECOUPE)[number][0];

/**
 * cab = la cabine ET le couloir (caméra sur le palier, porte ouverte, ou dans la cabine) ; devant = la cabine sans sa façade (la caméra est dans la cabine, porte fermée derrière elle) ;
 * fond = sans le mur du miroir (la caméra est contre le miroir) ; hall = l'entrée de la tour ; chateau = le couloir et les cartons ; cabane ; tour, tourN = la façade, de jour et de nuit.
 */
export type Lieu = "cab" | "lasso" | "devant" | "fond" | "hall" | "chateau" | "cabane" | "tour" | "tourN";
const LIEU: Record<Plan, Lieu> = {
  s1p1: "devant", s1p2: "fond", s2p1: "cab", s2p2: "cab", s2p3: "cab", s2p4: "cab", s3p1: "tour", s3p2: "cab", s3p3: "hall", s3p4: "hall", s3p5: "hall",
  s4p1: "cab", s4p2: "devant", s4p3: "devant", s5p1: "devant", s5p2: "cab", s5p3: "cab", s6p1: "fond", s6p2: "cab", s6p3: "cab", s6p4: "cab",
  s7p1: "cab", s7p2: "cab", s7p3: "cab", s7p4: "chateau", s7p5: "lasso", s8p1: "cab", s8p2: "cab", s9p1: "cabane", s9p2: "cabane", s9p3: "cabane", s9p4: "cabane",
  s10p1: "tourN", s10p2: "cab", s10p3: "cab", s11p1: "cab", s11p2: "cab", s11p3: "cab", s11p4: "cab", s11p5: "cab", s12p1: "cab",
};
/** Plan à l'image : au « ding », l'effet commence tout de suite (le plan du pouce lui cède la place avant la coupe du mot suivant). */
export const plan = (d: Donnees, T: number): Plan => { const p = H.seg(d, T); return p === "s4p3" && T >= E(d).ding ? "s5p1" : p; };
export const lieuDe = (d: Donnees, T: number): Lieu => LIEU[plan(d, T)];
/** Nom du décor fixe : « ! » = le couloir la nuit (fenêtre ronde). */
export const soirLieu = (d: Donnees, T: number): string => lieuDe(d, T) + (soir(d, T) && ["cab", "fond"].includes(lieuDe(d, T)) ? "!" : "");
/** Le soir (après « Il était tard ») et l'après-midi des jeux. */
export const soir = (d: Donnees, T: number): boolean => T >= H.bornes(d, "s10p1")[0];

// ------------------------------------------------------------------ Événements (s)
const calcul = (d: Donnees) => {
  const c = (p: Plan) => H.bornes(d, p)[0], fc = (p: Plan) => H.bornes(d, p)[1], ding = t(d, 3, 11) + 0.34;
  return {
    c, fc,
    /** l'ouverture : la porte s'ouvre sur Maya */ ouvre: c("s1p2") + 0.04,
    /** serment de Maya, retour en arrière */ jure: t(d, 1, 1), costume: t(d, 1, 9), cravate: t(d, 1, 10), tel: t(d, 1, 11), leve: t(d, 1, 12) + 0.05, baisse: t(d, 1, 16) + 0.05,
    /** les deux lettres tombent */ lettres: c("s3p2") + 0.42,
    /** la main glisse, appuie ; DING ; l'effet ; le petit est là */ glisse: c("s4p3") + 0.02, appuie: t(d, 3, 11) + 0.02, ding, petit: c("s5p2"), manche: t(d, 4, 6), ouvre2: t(d, 4, 9), qui: t(d, 4, 13),
    /** elle ment très mal */ ment: t(d, 5, 8), voisine: t(d, 5, 10), jouer: t(d, 5, 12), personne: t(d, 5, 18), epaules: t(d, 5, 21),
    bataille: t(d, 6, 6), lache: t(d, 6, 20) - 0.12,
    rit: c("s8p1"), fort: t(d, 7, 4), ecoute: t(d, 7, 8),
    promis: t(d, 8, 13), crache: t(d, 8, 13) - 0.04, tend: t(d, 8, 13) + 0.5, aie: t(d, 8, 14), serre: t(d, 8, 14) + 0.72,
    baille: c("s10p2") + 0.1, appuie42: t(d, 9, 7), ferme: c("s10p3") + 0.25,
    revient: c("s11p1") + 0.05, joue: t(d, 10, 5), sonne: t(d, 10, 11), regarde: t(d, 10, 16), range: t(d, 10, 20) - 0.12, accroupi: t(d, 10, 20) + 0.55, dis: t(d, 10, 21),
    toi: t(d, 11, 0), quel: t(d, 11, 4), fin: d.fin,
  };
};
const memo = new WeakMap<Donnees, ReturnType<typeof calcul>>();
export const E = (d: Donnees): ReturnType<typeof calcul> => { let e = memo.get(d); if (!e) memo.set(d, (e = calcul(d))); return e; };

// ------------------------------------------------------------------ Les trois gags (« C'est des âges »)
export type Gag = "s3p3" | "s3p4" | "s3p5";
export const GAGS: Gag[] = ["s3p3", "s3p4", "s3p5"];
/** porte : ouverte, fermée d'un coup, l'aiguille tourne, rouverte sur le même en autre âge. Âges avant et après. */
export const AGES: Record<Gag, [number, number]> = { s3p3: [81, 1], s3p4: [30, 74], s3p5: [15, 52] };
export const tempsGag = { ferme: 0.36, clos: 0.52, ouvre: 0.68, ouvert: 0.84 };

// ------------------------------------------------------------------ L'effet : l'âge de papa, seconde par seconde
/** 42 → 30 → 20 → 15 → 10 : il se vide par paliers, un palier par battement. */
export function age(d: Donnees, T: number): number {
  const u = T - E(d).ding; if (u < 0.12) return 42;
  const P: Array<[number, number]> = [[0.16, 30], [0.52, 20], [0.86, 15], [1.18, 10]]; let a = 42;
  for (const [x, v] of P) a = mel(a, v, k01(u, x, x + 0.24));
  return a;
}
/** Échelle du corps selon l'âge (petit 0,62 ; adulte 1,02). */
export const EPAPA = 1.02, EPETIT = 0.62, EMAYA = 0.8;
export const echAge = (a: number): number => (a >= 20 ? mel(0.98, EPAPA, borne((a - 20) / 22)) : a >= 15 ? mel(0.86, 0.98, (a - 15) / 5) : mel(EPETIT, 0.86, (a - 10) / 5));

/** Âge affiché sur la grosse lentille du palier et par l'aiguille en demi-lune (0..1 = 1 à 100). */
export function affiche(d: Donnees, T: number): { n: number; aiguille: number; bat: number } {
  const e = E(d), p = plan(d, T), q = (n: number) => (n - 1) / 99;
  if (p === "s3p3" || p === "s3p4" || p === "s3p5") {
    const u = T - e.c(p), [a, b] = AGES[p], g = tempsGag, k = k01(u, g.ferme, g.ouvre), n = Math.round(mel(a, b, k));
    return { n, aiguille: mel(q(a), q(b), k) + 0.2 * Math.sin(PI * k) * Math.sin(k * 9), bat: fen(u, g.ouvre - 0.05, g.ouvre, g.ouvre + 0.1, g.ouvre + 0.4) };
  }
  if (p === "s4p3" || p === "s5p1" || p === "s5p2") {
    const a = age(d, T), u = T - e.ding; return { n: Math.round(a), aiguille: q(a) + (u > 0 && u < 1.7 ? 0.09 * Math.sin(u * 17) : 0), bat: fen(u, 0, 0.05, 0.2, 0.7) };
  }
  if (p === "s10p2") { const k = k01(T, e.appuie42 + 0.05, e.appuie42 + 0.1); return { n: k > 0.5 ? 42 : 10, aiguille: q(10) + 0.03 * k * Math.sin(T * 14), bat: 0 }; }
  if (p === "s10p3") { const k = k01(T, e.ferme + 0.55, e.fc("s10p3") - 0.1); return { n: Math.round(mel(10, 42, k)), aiguille: mel(q(10), q(42), k), bat: 0 }; }
  const petit = ["s1p1", "s1p2", "s2p1", "s5p3", "s6p1", "s6p2", "s6p3", "s6p4", "s7p1", "s7p2", "s7p3", "s7p4", "s7p5", "s8p1", "s8p2"].includes(p);
  return { n: petit ? 10 : 42, aiguille: petit ? q(10) : q(42), bat: 0 };
}
/** Ouverture des deux battants de cuivre (0 = clos, 1 = grand ouvert). */
export function battants(d: Donnees, T: number): number {
  const e = E(d), p = plan(d, T);
  if (p === "s1p2") return k01(T, e.ouvre, e.ouvre + 0.42);
  if (p === "s3p3" || p === "s3p4" || p === "s3p5") { const u = T - e.c(p), g = tempsGag; return 1 - k01(u, g.ferme, g.clos) + k01(u, g.ouvre, g.ouvert); }
  if (p === "s5p2") return k01(T, e.petit + 0.02, e.petit + 0.46);
  if (p === "s3p2" || p === "s1p1") return 0;
  if (p === "s10p3") return 1 - k01(T, e.ferme, e.ferme + 0.85);
  if (p === "s11p1") return k01(T, e.revient - 0.12, e.revient + 0.42);
  return 1;
}

// ------------------------------------------------------------------ Places
/** Cabine : demi-largeur, fond, hauteur ; porte : demi-largeur, hauteur ; couloir : demi-largeur, hauteur, longueur. */
export const CAB = { x: 2.5, z: -4.6, h: 4.7 }, PORTE = { x: 1.6, h: 3.6 }, COUL = { x: 2.9, h: 5.3, l: 26 };
/** Le tableau de cent boutons, au fond à droite : 1 en bas à gauche, 10 en bas à droite, 100 tout en haut. Centre au sol, lacet, pas des boutons, hauteur du rang du haut. */
export const TAB = { c: [1.25, 0, -4.6] as V3, ry: 0, px: 0.212, py: 0.236, y0: 3.32 };
/** Portes du couloir : de chaque côté, tous les quatre u. */
export const PORTES_Z = [3.4, 7.4, 11.4, 15.4, 19.4, 23.4];
/** La grosse lentille ronde du palier. */
export const LENT: V3 = [2.12, 2.42, 0.08];
/** Le miroir du fond (trou dans le mur : on voit la cabine retournée derrière). */
export const MIR = { x0: -2.3, x1: -0.08, y0: 0.62, y1: 3.95 };
/** Où se tient papa (et donc le petit) dans la cabine ; la plante du lasso ; la cabane de cartons. */
export const PLACE: V3 = [-0.4, 0, -2.5], /** … et pendant l'effet, à côté de son reflet */ PEFFET: V3 = [-0.1, 0, -2.5], PLANTE: V3 = [1.42, 0, 9.6];

/** Bouche : seulement quand le personnage parle VRAIMENT à l'image (Maya, le reste du temps, est une voix off). */
export function parle(d: Donnees, T: number, qui: "maya" | "petit" | "papa"): 0 | 1 | 2 {
  if (qui === "petit") return dit(d, T, 4, 13, 15) || dit(d, T, 5, 12, 22) || dit(d, T, 8, 0, 13);
  if (qui === "papa") return dit(d, T, 10, 21, 24);
  return dit(d, T, 5, 8, 11) || dit(d, T, 11, 0, 5);
}

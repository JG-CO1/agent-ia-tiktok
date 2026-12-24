/**
 * « Mes chaussures marchent toutes seules… » (cordonnerie-soeur) — le TEMPS : découpage calé sur les mots, événements nommés, places, trajets.
 * PUR (aucun DOM). Aucune seconde en dur : tout part d'un mot ou d'une coupe. Indices des mots : `npx tsx scripts/mots.ts cordonnerie-soeur`.
 */
import { dit, f, horloge, t, type Donnees } from "../atelier/temps";
import { PI, alea, borne, fen, k01, lisse, mel, type V3 } from "../fleurs/poses";
import { parcouru, trajet, type P2, type Trajet } from "../physique/mouvement";
export { PI, alea, borne, dit, f, fen, k01, lisse, mel, t };
export { N, type Donnees } from "../atelier/temps";
export type { V3 };

export const DECOUPE = [
  ["s1p1", 0, 0], ["s1p2", 0, 3], ["s1p3", 0, 6],
  ["s2p1", 1, 0], ["s2p2", 1, 9],
  ["s3p1", 2, 0], ["s3p2", 2, 6], ["s3p3", 2, 13], ["s3p4", 2, 18],
  ["s4p1", 3, 0], ["s4p2", 3, 4], ["s4p3", 3, 11],
  ["s5p1", 4, 0], ["s5p2", 4, 7],
  ["s6p1", 5, 0], ["s6p2", 5, 6],
  ["s7p1", 6, 0], ["s7p2", 6, 7],
  ["s8p1", 7, 0], ["s8p2", 7, 6],
  ["s9p1", 8, 0], ["s9p2", 8, 8],
  ["s10p1", 9, 0], ["s10p2", 9, 3], ["s10p3", 9, 6],
  ["s11p1", 10, 0], ["s11p2", 10, 3], ["s11p3", 10, 10], ["s11p4", 10, 13],
  ["s12p1", 11, 0], ["s12p2", 11, 10], ["s12p3", 11, 15],
  ["s13p1", 12, 0],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export const H = horloge(DECOUPE);
export type Plan = (typeof DECOUPE)[number][0];
/** pente = la rue qui descend ; coin = le virage ; chambre = chez Anaïs ; cordonnerie ; devanture = devant la cordonnerie ; quartier = cinéma et maison de l'amoureux ; ecole = l'arbre, la grille, la cour ; appel = l'image partagée par le tronc. */
export type Lieu = "pente" | "coin" | "chambre" | "cordonnerie" | "devanture" | "quartier" | "ecole" | "appel";
const LIEU: Record<Plan, Lieu> = {
  s1p1: "pente", s1p2: "pente", s1p3: "pente", s2p1: "coin", s2p2: "coin", s3p1: "chambre", s3p2: "chambre", s3p3: "chambre", s3p4: "chambre",
  s4p1: "cordonnerie", s4p2: "cordonnerie", s4p3: "cordonnerie", s5p1: "devanture", s5p2: "devanture", s6p1: "quartier", s6p2: "quartier",
  s7p1: "ecole", s7p2: "ecole", s8p1: "ecole", s8p2: "ecole", s9p1: "ecole", s9p2: "ecole", s10p1: "ecole", s10p2: "ecole", s10p3: "ecole",
  s11p1: "ecole", s11p2: "ecole", s11p3: "appel", s11p4: "appel", s12p1: "ecole", s12p2: "ecole", s12p3: "ecole", s13p1: "ecole",
};
export const lieuDe = (d: Donnees, T: number): Lieu => LIEU[H.seg(d, T)];

// ------------------------------------------------------------------ Places
/** échelles : Manon (10 ans), Manon au CP, Anaïs (13 ans), Anaïs (18 ans), cordonnier, amoureux, petit du CP */
export const EM = 0.8, E6 = 0.62, EA = 0.94, EG = 1.0, EC = 1.08, EL = 0.98, EPT = 0.64;
/** Pente de la rue : on descend vers +z. */
export const PENTE = 0.17, solP = (_x: number, z: number): number => -PENTE * z;
/** Cordonnerie : l'enclume, sa hauteur, le cordonnier derrière, Manon à côté. */
export const ENCL: V3 = [0, 0, 0.34], H_ENCL = 1.02, P_CORD: V3 = [-0.12, 0, -0.62], P_MAN_C: V3 = [1.24, 0, 0.5], MUR_C = -2.4;
/** Quartier : le cinéma et l'amoureux. */
export const X_CINE = 3.6, X_AM = 12.2;
/** L'école : le platane, les deux empreintes creusées (vues de la cour, à gauche du tronc on voit dépasser quelqu'un), la grille, le banc rouge. */
export const TRONC: V3 = [1.05, 0, 0], EMP: V3 = [0.12, -0.05, 1.12], GRILLE = -4, BANC: V3 = [-0.55, 0, -8.4], H_BANC = 0.38, ECART = 0.32;

// ------------------------------------------------------------------ Événements (s)
const calcul = (d: Donnees) => {
  const c = (p: Plan) => H.bornes(d, p)[0], fc = (p: Plan) => H.bornes(d, p)[1], e0 = c("s10p3"), e1 = t(d, 9, 12);
  return {
    c, fc, fin: d.fin,
    /** les chaussures tournent ; le corps ne suit qu'au second « gauche » ; elle hausse les épaules */ vire: t(d, 1, 3) - 0.1, suitV: t(d, 1, 8) - 0.05, choix: t(d, 1, 10),
    /** elle part ; le coucou à la porte ; la sonnette ; l'orteil */ part: t(d, 2, 7) + 0.1, coucou: t(d, 2, 10) - 0.1, sonne: t(d, 2, 17), orteil: t(d, 2, 21) - 0.05,
    /** un seul coup de marteau ; il renifle ; il sourit ; le film de lumière */ coup: t(d, 3, 3), renifle: t(d, 3, 6) - 0.1, sourit: t(d, 3, 10), film: t(d, 3, 11), or: t(d, 3, 17),
    /** elle jubile ; les baskets démarrent sans elle */ hop: [t(d, 4, 3) - 0.05, t(d, 4, 5) - 0.05] as [number, number], demarre: t(d, 4, 7) + 0.12,
    cine: t(d, 5, 1), amour: t(d, 5, 6) + 0.42, accel: t(d, 5, 8) - 0.05,
    /** arrêt sec derrière l'arbre, demi-tour ; elle découvre l'école */ arret: t(d, 6, 5) - 0.12, decouvre: t(d, 6, 10) - 0.05,
    /** elle baisse les yeux ; les baskets se posent dans les empreintes, l'une puis l'autre */ baisse: t(d, 7, 3), cle1: t(d, 7, 11) - 0.05, cle2: t(d, 7, 12),
    /** « ça va aller » ; elle part ; elle passe la grille */ vaAller: t(d, 8, 13), sEnVa: t(d, 8, 16) + 0.05,
    revient: c("s10p1"), cachee: t(d, 9, 3) - 0.3,
    /** L'EFFET : quatre saisons, douze paires d'empreintes, une petite fille, elle file */ sais: [0, 0.3, 0.55, 0.78, 1].map((k) => mel(e0, e1, k)) as number[], recule: mel(e0, e1, 0.55), fille: e1 - 0.35, assise: t(d, 9, 13) + 0.1, soupir: t(d, 9, 14), file: t(d, 9, 15) + 0.1,
    appel: t(d, 10, 2), decroche: t(d, 10, 6), regarde: t(d, 10, 11), autres: t(d, 10, 16),
    /** les baskets se tournent ; elle regarde ses pieds, puis le petit ; elle les laisse faire */ tourne: t(d, 11, 12) - 0.05, tourne2: t(d, 11, 14) - 0.05, laisse: t(d, 11, 17),
    qui: t(d, 12, 0), ou: t(d, 12, 7),
  };
};
const memo = new WeakMap<Donnees, ReturnType<typeof calcul>>();
export const E = (d: Donnees): ReturnType<typeof calcul> => { let e = memo.get(d); if (!e) memo.set(d, (e = calcul(d))); return e; };

// ------------------------------------------------------------------ Trajets
/** Trajet à vitesse `v` qui passe à la distance `s` pile à l'instant `T1` (départ lancé avant la coupe). */
const passe = (pts: P2[], s: number, T1: number, v: number, o: Parameters<typeof trajet>[3] = {}): Trajet => trajet(pts, T1 - s / v - 0.16, v, o);
const mt = new WeakMap<Donnees, Record<string, Trajet>>();
const garde = (nom: string, fait: (d: Donnees) => Trajet) => (d: Donnees): Trajet => { let m = mt.get(d); if (!m) mt.set(d, (m = {})); return (m[nom] ??= fait(d)); };
/** Les trois plans de l'ouverture : elle dévale déjà la rue à l'image 0. */
export const J_P1 = garde("p1", (d) => passe([[0.35, -9], [-0.15, 14]], 6.6, E(d).c("s1p1"), 4.3));
export const J_P2 = garde("p2", (d) => passe([[0, -9], [0.1, 14]], 6.0, E(d).c("s1p2"), 4.1));
export const J_P3 = garde("p3", (d) => passe([[-0.2, -10], [0.3, 16]], 5.0, E(d).c("s1p3"), 4.1));
/** Le virage : elle arrive par la droite, les baskets prennent à gauche (vers nous). */
export const J_COIN = garde("coin", (d) => passe([[9, -0.6], [0, -0.6], [0.05, 14]], 9, E(d).vire, 3.5));
export const J_COIN2 = garde("coin2", (d) => passe([[0, -6], [0, 12]], 4.4, E(d).c("s2p2"), 3.6));
/** Anaïs quitte la chambre. */
export const J_PART = garde("part", (d) => trajet([[0.15, 0.35], [1.0, -0.9], [1.95, -2.1]], E(d).part, 2.5, { ry0: -1.05, ryFin: -0.3, arrivee: E(d).coucou + 0.3 }));
/** Devant la cordonnerie : les baskets démarrent sans elle. */
export const J_DEM = garde("dem", (d) => trajet([[-0.75, 1.6], [0.2, 1.75], [9, 2.0]], E(d).demarre, 4.0, { ry0: 0 }));
/** Cinéma, puis l'amoureux : on ralentit devant lui… et on accélère. */
export const J_Q1 = garde("q1", (d) => trajet([[-3.2, 0], [6.5, 0.1], [X_AM - 0.9, 0.95]], E(d).c("s6p1") - 0.75, 3.4, { arrivee: E(d).amour + 0.12 }));
export const J_Q2 = garde("q2", (d) => trajet([[X_AM - 0.9, 0.95], [X_AM + 1.5, 1.05], [X_AM + 22, 0.9]], E(d).accel - 0.15, 5.2));
/** Elle arrive au platane par le trottoir, sur la pointe. */
export const J_ARBRE = garde("arbre", (d) => trajet([[-5.4, 2.7], [-1.3, 2.6], [EMP[0], EMP[2] + 0.95]], E(d).c("s7p1") - 0.7, 2.4, { ryFin: PI + 0.0, arrivee: E(d).arret }));
/** Anaïs s'en va au collège (souvenir), puis revient sur la pointe se cacher derrière l'arbre. */
export const J_COLL = garde("coll", (d) => trajet([[0.36, -9.2], [1.55, -9.0], [1.62, -7.1], [0.2, -4.4], [-0.5, 1.6], [-5.5, 3.2]], E(d).sEnVa, 2.7, { ry0: -2.4 }));
export const J_CACHE = garde("cache", (d) => trajet([[-3.1, 3.0], [-1.5, 2.5], [EMP[0], EMP[2]]], E(d).revient - 0.1, 3, { ry0: -PI / 2, ryFin: PI, arrivee: E(d).cachee }));
/** L'effet : la petite fille vient s'asseoir ; Anaïs file, très en retard. */
export const J_FILLE = garde("fille", (d) => trajet([[3.4, -11.0], [1.6, -10.2], [BANC[0] + 0.98, BANC[2] - 0.62]], E(d).fille - 0.9, 3, { ryFin: PI, arrivee: E(d).assise - 0.25 }));
export const J_FILE = garde("file", (d) => trajet([[EMP[0], EMP[2]], [-1.2, 2.2], [-9, 3.4]], E(d).file, 5.0, { ry0: PI }));
/** Manon passe la grille et va s'asseoir près du petit. */
export const J_ENTRE = garde("entre", (d) => trajet([[EMP[0], EMP[2] - 0.0], [-0.35, -0.9], [0.0, -4.0], [1.5, -6.8], [1.5, -8.7], [0.75, -9.5]], E(d).c("s12p3") - 0.35, 2.7, { ry0: PI, ryFin: PI }));

/** Pas réels d'un trajet humain (un son par appui). */
export function pas(j: Trajet, ech = 1): number[] { const n = 0.62 * ech * borne(0.72 + 0.13 * j.v, 0.7, 1.55), r: number[] = []; let s = n * 0.7; for (let T = j.t0; T <= j.t1; T += 1 / 60) if (parcouru(j, T) >= s) { r.push(T); s += n; } return r; }
/** Qui parle à l'image : Manon nous raconte (ouverture, téléphone, question), le cordonnier, Anaïs au bout du fil. */
export function parle(d: Donnees, T: number, qui: "manon" | "cordonnier" | "anais"): 0 | 1 | 2 {
  if (qui === "cordonnier") return dit(d, T, 3, 0, 19);
  if (qui === "anais") return dit(d, T, 10, 10, 18) || dit(d, T, 8, 13, 15);
  return dit(d, T, 0, 0, 9) || dit(d, T, 1, 9, 12) || dit(d, T, 10, 3, 9) || dit(d, T, 12, 0, 8);
}

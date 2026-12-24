/**
 * « Mon grand-père va chez le coiffeur tous les jours… il a zéro cheveu » (coiffeur-papi) — le TEMPS : découpage calé sur les mots, événements nommés, places.
 * PUR (aucun DOM). Indices des mots : `npx tsx scripts/mots.ts coiffeur-papi`.
 */
import { dit, f, horloge, t, type Donnees } from "../atelier/temps";
import { PI, alea, borne, fen, k01, lisse, mel, type V3 } from "../fleurs/poses";
import { parcouru, trajet, type Trajet } from "../physique/mouvement";
export { PI, alea, borne, dit, f, fen, k01, lisse, mel, t };
export { N, type Donnees } from "../atelier/temps";
export type { V3 };

export const DECOUPE = [
  ["s1p1", 0, 0], ["s1p2", 0, 5], ["s1p3", 0, 8],
  ["s2p1", 1, 0], ["s2p2", 1, 3], ["s2p3", 1, 14],
  ["s3p1", 2, 0], ["s3p2", 2, 7], ["s3p3", 2, 17],
  ["s4p1", 3, 0], ["s4p2", 3, 4],
  ["s5p1", 4, 0], ["s5p2", 4, 3], ["s5p3", 4, 7], ["s5p4", 4, 9], ["s5p5", 4, 11], ["s5p6", 4, 18],
  ["s6p1", 5, 0], ["s6p2", 5, 6],
  ["s7p1", 6, 0], ["s7p2", 6, 4], ["s7p3", 6, 11], ["s7p4", 6, 17],
  ["s8p1", 7, 0], ["s8p2", 7, 8],
  ["s9p1", 8, 0], ["s9p2", 8, 7], ["s9p3", 8, 10], ["s9p4", 8, 17],
  ["s10p1", 9, 0], ["s10p2", 9, 6], ["s10p3", 9, 10], ["s10p4", 9, 17], ["s10p5", 9, 20],
  ["s11p1", 10, 0], ["s11p2", 10, 5], ["s11p3", 10, 10],
  ["s12p1", 11, 0],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export const H = horloge(DECOUPE);
export type Plan = (typeof DECOUPE)[number][0];
/**
 * salon = vu des miroirs, vers la vitrine (la rue est derrière) ; miroirs = vu de la vitrine, vers le mur de miroirs ; pluie = le salon, le tout premier jour ;
 * facade = le trottoir devant la vitrine ; rue = la rue du matin ; entree, palier, sofa = chez Papi ; ecole ; feuilles = le calendrier ; maquette = les trois rues vues d'en haut ;
 * cuisine ; envol = la cuisine dont les murs s'en vont ; scene = l'immense scène ; soirs = trois soirs, trois étages ; voisins = la cuisine pleine.
 */
export type Lieu = "salon" | "miroirs" | "pluie" | "facade" | "rue" | "entree" | "palier" | "sofa" | "ecole" | "feuilles" | "maquette" | "cuisine" | "envol" | "scene" | "soirs" | "voisins";
const LIEU: Record<Plan, Lieu> = {
  s1p1: "salon", s1p2: "salon", s1p3: "salon", s2p1: "miroirs", s2p2: "entree", s2p3: "palier", s3p1: "ecole", s3p2: "ecole", s3p3: "ecole", s4p1: "rue", s4p2: "salon",
  s5p1: "facade", s5p2: "salon", s5p3: "salon", s5p4: "salon", s5p5: "miroirs", s5p6: "miroirs", s6p1: "salon", s6p2: "salon", s7p1: "miroirs", s7p2: "pluie", s7p3: "pluie", s7p4: "feuilles",
  s8p1: "maquette", s8p2: "sofa", s9p1: "cuisine", s9p2: "cuisine", s9p3: "cuisine", s9p4: "cuisine", s10p1: "cuisine", s10p2: "cuisine", s10p3: "cuisine", s10p4: "envol", s10p5: "scene",
  s11p1: "soirs", s11p2: "voisins", s11p3: "rue", s12p1: "cuisine",
};
export const lieuDe = (d: Donnees, T: number): Lieu => { const p = H.seg(d, T); return p === "s10p5" && T >= E(d).retour ? "cuisine" : LIEU[p]; };

// ------------------------------------------------------------------ Événements (s)
const calcul = (d: Donnees) => {
  const c = (p: Plan) => H.bornes(d, p)[0], fc = (p: Plan) => H.bornes(d, p)[1];
  /** coups de ciseaux réguliers entre deux instants */
  const serie = (a: number, b: number, pas: number) => { const r: number[] = []; for (let x = a; x < b; x += pas) r.push(x); return r; };
  const danseur = t(d, 9, 25);
  return {
    c, fc,
    /** la mouche se pose, puis glisse */ mouche: t(d, 0, 10) - 0.05, glisse: t(d, 0, 11) - 0.12,
    /** les trois gestes du matin */ noeud: c("s2p2"), parfum1: t(d, 1, 12), parfum2: t(d, 1, 13) + 0.12, coiffe: t(d, 1, 7) - 0.08, sort: c("s2p3"),
    /** à l'école : les ciseaux mimés sur l'oreille ; elle remonte son casque */ mime: t(d, 2, 14) - 0.05, casqueHaut: t(d, 2, 17) + 0.3, casqueBas: t(d, 2, 19),
    /** il s'arrête, elle devient un arbre */ stop: t(d, 3, 2) + 0.1, colle: t(d, 3, 6) - 0.1,
    /** elle se tourne vers nous ; le petit miroir ; il vérifie */ voit: t(d, 4, 1) - 0.05, souffle: t(d, 4, 10) + 0.25, miroir: t(d, 4, 12), verifie: t(d, 4, 16),
    /** la porte s'ouvre d'un coup ; « Madame ! » ; « pas d'cheveux » */ porte: c("s6p1") + 0.06, madame: t(d, 5, 6), montre: t(d, 5, 9) - 0.1,
    sait: t(d, 6, 1), hesite: t(d, 6, 14), retire: t(d, 6, 15) + 0.1, /** mardi… samedi : quatre feuilles s'envolent */ feuille: t(d, 6, 17) - 0.02, samedi: t(d, 6, 19) - 0.02,
    /** les trois rues s'allument l'une après l'autre */ rues: [t(d, 7, 2), t(d, 7, 6), t(d, 7, 7)] as [number, number, number],
    ouvre: t(d, 7, 11) - 0.1, referme: t(d, 7, 13) - 0.1,
    pose: t(d, 8, 6) + 0.12, table: t(d, 8, 9) - 0.1, serviette: t(d, 8, 11) - 0.12, ciseaux: t(d, 8, 16) - 0.02, accent: t(d, 8, 17),
    oh: t(d, 9, 0), nuit: t(d, 9, 9) - 0.05,
    /** L'EFFET : trois coups de ciseaux, trois mèches ; puis tout déborde ; la scène ; retour */ meches: [t(d, 9, 11) - 0.02, t(d, 9, 13) - 0.04, t(d, 9, 15) - 0.12, t(d, 9, 17) - 0.1] as number[], deborde: c("s10p4"), scene: c("s10p5"), saut: danseur - 0.62, danseur, retour: Math.min(f(d, 9, 25) + 0.12, fc("s10p5") - 0.62),
    soirs: [c("s11p1"), t(d, 10, 1) - 0.02, t(d, 10, 3)] as number[], mouche2: t(d, 10, 7) - 0.1, glisse2: t(d, 10, 8) + 0.05, etoile: t(d, 10, 13) - 0.02,
    tend: t(d, 11, 4) - 0.1, fin: d.fin,
    clics: [
      ...serie(0.13, c("s1p3") - 0.1, 0.36), ...serie(c("s5p1") + 0.35, c("s5p3") - 0.05, 0.42), ...serie(c("s5p3") + 0.16, c("s5p4") - 0.05, 0.28), ...serie(c("s5p4") + 0.2, t(d, 4, 10) + 0.15, 0.36),
      t(d, 8, 16) - 0.02, t(d, 8, 16) + 0.3, t(d, 8, 18) + 0.55, t(d, 9, 11) - 0.02, t(d, 9, 13) - 0.04, t(d, 9, 15) - 0.12, t(d, 9, 17) - 0.1, ...serie(c("s10p4") + 0.2, c("s10p5"), 0.24), ...serie(c("s11p1") + 0.25, c("s11p2"), 0.36), ...serie(c("s11p2") + 0.2, t(d, 10, 7) - 0.2, 0.32),
    ].sort((a, b) => a - b),
  };
};
const memo = new WeakMap<Donnees, ReturnType<typeof calcul>>();
export const E = (d: Donnees): ReturnType<typeof calcul> => { let e = memo.get(d); if (!e) memo.set(d, (e = calcul(d))); return e; };

/** Ciseaux : ouverture 0..1 (ils claquent PILE sur chaque coup) et numéro du coup en cours. */
export function lame(d: Donnees, T: number): { o: number; n: number; dep: number } {
  const C = E(d).clics; let i = -1; while (i + 1 < C.length && C[i + 1] <= T) i++;
  const p = i < 0 ? T - 0.3 : C[i], q = C[i + 1] ?? T + 9;
  return { o: k01(T, p + 0.05, p + 0.19) * (1 - k01(T, q - 0.075, q)), n: i + 1, dep: k01(T, p + 0.02, p + 0.2) };
}
/** Une mouche : elle arrive en zigzag, se pose sur le crâne, glisse… et tombe. `C` = sommet du crâne. */
export function mouche(T: number, t0: number, pose: number, glisse: number, C: V3, cote = 1): { p: V3; sol: number } | null {
  if (T < t0 || T > glisse + 0.75) return null;
  if (T < pose) { const u = borne((T - t0) / Math.max(0.1, pose - t0)), r = (1 - u) * 1.25; return { p: [C[0] + cote * (r * Math.cos(u * 9) + 0.06), C[1] + 0.05 + 0.75 * (1 - u) + 0.12 * Math.sin(T * 21) * (1 - u), C[2] + 0.32 * (1 - u) + 0.12], sol: 0 }; }
  if (T < glisse) return { p: [C[0] + cote * 0.06, C[1] + 0.05, C[2] + 0.12], sol: 1 };
  const g = T - glisse, x = 0.06 + 0.62 * Math.min(1, (g / 0.32) ** 2) + Math.max(0, g - 0.32) * 0.9; return { p: [C[0] + cote * x, C[1] + 0.05 - (g < 0.32 ? 0.12 * (g / 0.32) ** 3 : 0.12 + 3.4 * (g - 0.32) ** 2), C[2] + 0.14], sol: g < 0.32 ? 1 : 0 };
}

// ------------------------------------------------------------------ Places
/** échelles : Papi, Mireille, Nour */
export const EP = 0.92, EM = 1.0, EN = 0.82;
/** Salon : le fauteuil de Papi, hauteur du repose-pieds, de l'assise ; le tabouret de Mireille ; la vitrine et la porte. */
export const FAUT: V3 = [-0.9, 0, 0], H_PIED = 0.1, H_SIEGE = 0.42, TAB_M = 0.95, VITRE_Z = -3.6, PORTE_X = 1.85, NOUR_VITRE: V3 = [-2.45, 0, VITRE_Z - 0.55];
/** Miroirs : le fauteuil devant le mur de miroirs (repère propre à ce côté du salon). */
export const FAUT_M: V3 = [0, 0, -0.9], MUR_M = -3.3;
/** Façade : la vitrine est en z = 0, le salon derrière. */
export const FAUT_F: V3 = [0.35, 0, -2.3], MUR_F = -5.2;
/** Cuisine : la chaise sous la lampe, l'escabeau derrière, la table. */
export const CHAISE: V3 = [0, 0, 0.2], H_CH = 0.44, ESC: V3 = [0, 0, -0.68], H_ESC = 1.32, TABLE: V3 = [2.1, 0, -1.3], H_TABLE = 1.1, LAMPE: V3 = [0, 4.7, 0.4], PATERE: V3 = [1.5, 2.75, -2.43];
export const J_RUE = (d: Donnees): Trajet => trajet([[0.45, -3.4], [0.35, 0.6]], E(d).c("s4p1") - 0.45, 1.9, { ryFin: 0, arrivee: E(d).stop + 0.12 });
export const J_ENTRE = (d: Donnees): Trajet => trajet([[PORTE_X, -4.7], [PORTE_X - 0.12, -2.4], [1.12, 0.15]], E(d).porte - 0.2, 3.4, { ryFin: -0.55 });
export const J_FIER = (d: Donnees): Trajet => trajet([[0, -3.4], [0, 1.6]], E(d).c("s11p3") - 0.5, 1.75, { ryFin: 0 });
export const J_CHAISE = (d: Donnees): Trajet => trajet([[-2.15, 0.15], [-1.02, 0.7]], E(d).c("s9p1") - 0.55, 1.5, { ryFin: 0.75, arrivee: E(d).pose - 0.12 });

/** Pas réels d'un trajet humain (un son par appui). */
export function pas(j: Trajet, ech = 1): number[] {
  const n = 0.62 * ech * borne(0.72 + 0.13 * j.v, 0.7, 1.55), r: number[] = []; let s = n * 0.7;
  for (let T = j.t0; T <= j.t1; T += 1 / 60) if (parcouru(j, T) >= s) { r.push(T); s += n; }
  return r;
}
/** Bouche de `qui` : seulement quand le personnage dit VRAIMENT sa réplique à l'image (Nour, le reste du temps, est une voix off). */
export function parle(d: Donnees, T: number, qui: "nour" | "mireille" | "papi"): 0 | 1 | 2 {
  if (qui === "mireille") return dit(d, T, 4, 11, 16) || (H.seg(d, T) === "s7p1" ? dit(d, T, 6, 0, 3) : 0);
  if (qui === "papi") return dit(d, T, 4, 18, 19) || dit(d, T, 9, 0, 4);
  return dit(d, T, 5, 6, 12) || dit(d, T, 8, 17, 23) || dit(d, T, 11, 0, 9);
}

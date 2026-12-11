/**
 * Lieu « epoques » (introduction de la vidéo LeBron, scène 0, mots 0 à 104) — repères, personnages et instants clés calés sur les MOTS
 * (`npx tsx scripts/mots.ts sportif-lebron`). Cinq décors indépendants, éloignés de 1 000 m sur l'axe x (un seul est dessiné à la fois,
 * celui où se trouve la caméra) :
 *  - G (x = 0)     : gymnase immense et sombre (balle cubique, coupes et trophées, ligne du record, porte en contre-jour) ;
 *  - Q (x = 1000)  : terrain de quartier la nuit (maisons à porche, poteaux électriques, panier sur poteau de bois, lampadaire au sodium) ;
 *  - A (x = 2000)  : grande arène illuminée (foule, écran cubique, couronne de projecteurs) ;
 *  - L (x = 3000)  : gymnase de lycée (briques, gradins de bois, projecteurs qui s'éteignent) ;
 *  - O (x = 4000)  : terrain olympique (salle blanche et bleue, bannières unies, aucun symbole).
 * Repère local de chaque décor : x le long du terrain, z vers le « sud » (côté caméra), y vers le haut.
 */
import type { V3 } from "../../../../geo";
import type { Etape, Habitant } from "../../../../ville/foule";
import { E_LBJ, E_LBJ_ENFANT, T_LBJ_CLEVELAND, T_LBJ_ENFANT } from "../../cast";
import type { Rebonds } from "./outils";

type Mot = (s: number, k: number) => number;
export const SC = 0;
export const PI = Math.PI;

export const G: V3 = [0, 0, 0];
export const Q: V3 = [1000, 0, 0];
export const A: V3 = [2000, 0, 0];
export const L: V3 = [3000, 0, 0];
export const O: V3 = [4000, 0, 0];
export const off = (o: V3, p: V3): V3 => [o[0] + p[0], o[1] + p[1], o[2] + p[2]];
export type Decor = "G" | "Q" | "A" | "L" | "O";
/** Décor où se trouve la caméra. */
export const decorDe = (x: number): Decor => (x < 500 ? "G" : x < 1500 ? "Q" : x < 2500 ? "A" : x < 3500 ? "L" : "O");

// ------------------------------------------------------------------ Gymnase G
export const H_PANIER = 5.0;
export const COUPES: V3[] = [-9, -3, 3, 9].map((x) => [x, 0, -7] as V3);
export const TROPHEES: V3[] = [-9, -3, 3, 9].map((x) => [x, 0, 7] as V3);
export const PORTE_X = -47.6;
/** la grande porte est décalée vers le sud pour ne pas être masquée par le panier ouest */
export const PORTE_Z = 10;
export const POS_BALLE_FIN: V3 = [0.6, 0, 1.2];
/** Ligne du record (décor G) : points de passage (x, y) sur un plan vertical z = Z_LIGNE, devant le mur nord. */
export const Z_LIGNE = -16;
export const Y_MARQUE = 15.5;
export const LIGNE: Array<[number, number]> = [
  [-22, 1.0], [-19, 2.9], [-16, 4.8], [-13, 5.6], [-10, 7.9], [-7, 8.6], [-4, 10.6], [-1, 11.4], [2, 13.2], [5, 14.1], [8, 15.0], [11, 16.9], [14, 18.2], [17, 20.4], [20, 22.0],
];

// ------------------------------------------------------------------ Ligne du record : géométrie pure
/** abscisse où la ligne franchit la marque */
export const X_FRANCHIT = (() => {
  for (let i = 0; i < LIGNE.length - 1; i++) {
    const [x0, y0] = LIGNE[i];
    const [x1, y1] = LIGNE[i + 1];
    if (y0 <= Y_MARQUE && y1 > Y_MARQUE) return x0 + ((Y_MARQUE - y0) / (y1 - y0)) * (x1 - x0);
  }
  return 10;
})();
export const yLigne = (x: number) => {
  if (x <= LIGNE[0][0]) return LIGNE[0][1];
  for (let i = 0; i < LIGNE.length - 1; i++) {
    const [x0, y0] = LIGNE[i];
    const [x1, y1] = LIGNE[i + 1];
    if (x <= x1) return y0 + ((x - x0) / (x1 - x0)) * (y1 - y0);
  }
  return LIGNE[LIGNE.length - 1][1];
};
/** abscisse de la tête de la ligne à l'instant T */
export function teteLigne(T: number, ev: Record<string, number>): number {
  const x0 = LIGNE[0][0];
  const x1 = LIGNE[LIGNE.length - 1][0];
  if (T < ev.ep_record) return x0;
  if (T < ev.ep_franchit) return melL(x0, X_FRANCHIT, Math.pow((T - ev.ep_record) / (ev.ep_franchit - ev.ep_record), 1.25));
  return melL(X_FRANCHIT, x1, Math.min(1, 1 - Math.pow(1 - Math.min(1, (T - ev.ep_franchit) / (ev.ep_avant - 0.3 - ev.ep_franchit)), 2)));
}

const melL = (a: number, b: number, k: number) => a + (b - a) * k;

// ------------------------------------------------------------------ Quartier Q (local)
export const Q_HOOP: V3 = [0, H_PANIER - 0.4, -12.9];
export const Q_ENFANT: V3 = [0.4, 0, -8.2];
export const Q_TROTTOIR: V3 = [-6.5, 0, -4.6];
export const Q_LAMPE: V3 = [7.2, 9.6, -6.2];

export function evenements(mot: Mot): Record<string, number> {
  const a = (k: number) => mot(SC, k);
  return {
    ep_debut: 0,
    ep_coupes: a(12),
    ep_c0: a(15) - 0.02,
    ep_c1: a(16),
    ep_c2: (a(16) + a(17)) / 2 + 0.05,
    ep_c3: a(17),
    ep_trophees: a(18),
    ep_t0: a(18) + 0.05,
    ep_t1: a(19) + 0.05,
    ep_t2: a(21),
    ep_t3: a(22) + 0.05,
    ep_record: a(26),
    ep_mot_record: a(33),
    ep_franchit: a(35) + 0.25,
    ep_avant: a(39),
    ep_arenes: a(43),
    ep_projecteurs: a(47),
    ep_proj_off: a(49) + 0.05,
    ep_enfant: a(50),
    ep_ohio: a(61),
    ep_nom: a(62),
    ep_lebron: a(65),
    ep_histoire: a(67),
    ep_difficultes: a(76),
    ep_attentes: a(83),
    ep_echecs: a(87),
    ep_retours: a(89),
    ep_volonte: a(91),
    ep_voici: a(100),
    ep_akron: a(104),
  };
}

// ------------------------------------------------------------------ Trajets de la balle cubique (fonctions pures du temps)
export function balles(ev: Record<string, number>): Record<string, Rebonds> {
  return {
    // ouverture : la balle tombe du noir dans le faisceau et rebondit seule vers la caméra
    ouverture: { t0: -0.48, p0: [-7.2, 0, -1.6], v: [1.35, 0, 0.42], periode: 0.96, haut: 3.6, amorti: 0.965, tourne: 2.6 },
    // le long des coupes, puis des trophées
    coupes: { t0: ev.ep_coupes - 0.3, p0: [-12.5, 0, -3.6], v: [3.6, 0, 0], periode: 0.62, haut: 1.6, tourne: 4 },
    trophees: { t0: ev.ep_trophees - 0.3, p0: [12.5, 0, 3.6], v: [-3.6, 0, 0], periode: 0.62, haut: 1.6, tourne: -4 },
    // rembobinage : la balle file à l'envers dans chaque époque (vitesse négative le long de x)
    olympique: { t0: ev.ep_avant - 0.2, p0: [14, 0, 1.5], v: [-11, 0, 0], periode: 0.55, haut: 2.2, tourne: -7 },
    arene: { t0: ev.ep_arenes - 0.2, p0: [12, 0, 1.0], v: [-11, 0, 0], periode: 0.55, haut: 2.4, tourne: -7 },
    lycee: { t0: ev.ep_projecteurs - 0.2, p0: [10, 0, 1.0], v: [-9, 0, 0], periode: 0.55, haut: 2.2, tourne: -6 },
  };
}

const ec = (t: number, p: V3, ry: number, extra: Partial<Etape> = {}): Etape => ({ t, p, mode: "debout", ry, ...extra });

export function habitants(mot: Mot): Habitant[] {
  const ev = evenements(mot);
  const porte: V3 = [PORTE_X + 2.6, 0, PORTE_Z];
  return [
    // la silhouette adulte (tenue de Cleveland) : dans la porte en contre-jour, s'avance, puis s'éloigne en laissant la balle
    {
      id: "epoques.lbj",
      tenue: T_LBJ_CLEVELAND,
      echelle: E_LBJ,
      graine: 1.3,
      etapes: [
        ec(0, porte, PI / 2 + 0.25),
        ec(ev.ep_histoire + 0.2, porte, PI / 2 + 0.25),
        { t: ev.ep_difficultes, p: [PORTE_X + 9.5, 0, PORTE_Z - 2.6], mode: "marche", ry: PI / 2 + 0.25 },
        { t: ev.ep_volonte - 0.15, p: [-1.8, 0, -0.4], mode: "debout", ry: -PI / 2 },
        { t: ev.ep_volonte + 0.25, p: [-1.8, 0, -0.4], mode: "marche", ry: -PI / 2 },
        { t: ev.ep_akron + 3.2, p: [-20, 0, 4], mode: "marche", ry: -PI / 2 },
        ec(ev.ep_akron + 9, [-20, 0, 4], -PI / 2),
      ],
    },
    // la même silhouette au centre de la grande arène (attentes, échecs, retours)
    { id: "epoques.lbj_arene", tenue: T_LBJ_CLEVELAND, echelle: E_LBJ, graine: 2.2, etapes: [ec(0, [A[0] + 0, 0, 0.6], 0)] },
    // l'enfant seul sous le panier de rue
    { id: "epoques.enfant", tenue: T_LBJ_ENFANT, echelle: E_LBJ_ENFANT, graine: 3.1, etapes: [ec(0, [Q[0] + Q_ENFANT[0], 0, Q_ENFANT[2]], PI)] },
    // l'enfant assis sur le trottoir sous la pluie (difficultés)
    { id: "epoques.enfant_assis", tenue: T_LBJ_ENFANT, echelle: E_LBJ_ENFANT, graine: 4.2, etapes: [{ t: 0, p: [Q[0] + Q_TROTTOIR[0], 0, Q_TROTTOIR[2]], mode: "assis", h: 0.42, ry: 0.35 }] },
  ];
}

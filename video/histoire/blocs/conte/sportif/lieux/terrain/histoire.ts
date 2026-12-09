/**
 * Lieu « terrain » — repères, personnages (habitants) et événements calés sur les MOTS (`npx tsx scripts/mots.ts sportif-jordan`).
 * Scène 0 (introduction, indice 0) : terrain de quartier de NUIT ; scène 1 (indice 1), mots 159 à 191 : le même terrain à l'AUBE.
 * Repère : x vers l'est, z vers le sud, y vers le haut ; court en asphalte x ∈ [-21, 21], z ∈ [-13, 13] ; panier à l'est (x = 14,5, y = 5) ;
 * le mur de trophées est à l'ouest (x = -17,5), le portail grillagé au sud (z = 13,5, x ∈ [-3, 2]) d'où part la route vers le campus (z > 14).
 */
import type { V3 } from "../../../../geo";
import type { Tenue } from "../../../../avatar";
import { type Etape, type Habitant } from "../../../../ville/foule";
import { T_MJ_ENFANT, E_MJ_ENFANT, T_MJ_LYCEE, E_MJ_LYCEE, T_MJ_PRO, E_MJ } from "../../cast";
import { PI, k01, joueurTir, periodeTir, type CfgTir, type EtatJoueur } from "./pure";

type Mot = (s: number, k: number) => number;
export const SC0 = 0; // scène « introduction »
export const SC1 = 1; // chapitre 1 (mots 159 à 191)

export const HOOP: V3 = [14.5, 5.0, 0];
export const SPOT: V3 = [8.0, 0, 0.3];
export const RY_HOOP = PI / 2;
export const POS_PRO: V3 = [-9, 0, 0.4];
export const POS_GENOU: V3 = [0.5, 0, -0.5];
export const TROPHEES: V3[] = [-8, -4.8, -1.6, 1.6, 4.8, 8].map((z) => [-17.2, 0, z] as V3);
export const GATE_X0 = -3;
export const GATE_X1 = 2;
export const Z_FENCE = 12.5;
export const POS_GATE_ENFANT: V3 = [-1.9, 0, 15.4];
export const BALLE_CENTRE: V3 = [-1.2, 0.3, 1.6];
/** poteaux de lumière : [x, z] ; le panier a son propre projecteur */
export const POTEAUX: Array<[number, number]> = [[-16, -13.6], [3, -13.6], [-14, 14.0]];
export const LAMPE_PANIER: V3 = [16.3, 11.2, 0];

export const ec = (t: number, p: V3, ry: number, extra: Partial<Etape> = {}): Etape => ({ t, p, mode: "debout", ry, ...extra });

export function evenements(mot: Mot): Record<string, number> {
  const a = (k: number) => mot(SC0, k);
  const b = (k: number) => mot(SC1, k);
  return {
    terrain_s0: a(0),
    terrain_tr0: a(0),
    terrain_tr1: a(1),
    terrain_tr2: a(2),
    terrain_tr3: a(3),
    terrain_tr4: a(6),
    terrain_tr5: a(8),
    terrain_carriere: a(9),
    terrain_pourtant: a(12),
    terrain_avant: a(13),
    terrain_connu: a(24),
    terrain_refus: a(29),
    terrain_defaites: a(31),
    terrain_retraite: a(33),
    terrain_lampe1: a(34) - 0.1,
    terrain_lampe2: a(35) + 0.05,
    terrain_lampe3: a(36),
    terrain_voici: a(37),
    terrain_aube: b(159),
    terrain_prog: b(171),
    terrain_apres: b(179),
    terrain_univ: b(187),
  };
}

// ------------------------------------------------------------------ Tenues
export const T_PRO = T_MJ_PRO;
/** Départ de la scène suivante (le lieu `campus` démarre à `scène 2, mot 0`) : le dernier plan de l'aube s'achève par un fondu. */
export function habitants(mot: Mot): Habitant[] {
  const ev = evenements(mot);
  const gate: V3 = [-0.6, 0, 11.4];
  const sortie: V3 = [-0.6, 0, 60];
  const tDep = ev.terrain_apres + 0.3;
  const marche: Etape[] = [
    ec(ev.terrain_aube - 0.1, [8.2, 0, 0.6], RY_HOOP),
    ec(tDep, [8.2, 0, 0.6], RY_HOOP),
    ec(tDep + Math.hypot(gate[0] - 8.2, gate[2] - 0.6) / 3.0, gate, 0),
    ec(tDep + Math.hypot(sortie[0] - 8.2, sortie[2] - 0.6) / 3.0 + 1.5, sortie, 0),
    ec(tDep + 80, sortie, 0),
  ];
  const T_FIG: Tenue = T_MJ_PRO;
  return [
    // la silhouette de Michael Jordan (tenue pro), de dos, face au mur de trophées
    { id: "terrain.mj_pro", tenue: T_FIG, etapes: [ec(0, POS_PRO, -PI / 2)], graine: 0.4, echelle: E_MJ },
    // les deux images fortes (défaite, retraite) : même tenue, autres positions
    { id: "terrain.mj_genou", tenue: T_FIG, etapes: [ec(0, POS_GENOU, PI / 2 + 0.3)], graine: 1.2, echelle: E_MJ },
    { id: "terrain.mj_retraite", tenue: T_FIG, etapes: [ec(0, [-7.0, 0, 0.8], -PI / 2), ec(ev.terrain_retraite - 0.05, [-7.0, 0, 0.8], -PI / 2), ec(ev.terrain_voici + 0.1, [-11.8, 0, 0.8], -PI / 2)], graine: 2.1, echelle: E_MJ },
    // le jeune garçon qui tire seul, la nuit
    { id: "terrain.garcon", tenue: T_MJ_ENFANT, etapes: [ec(0, SPOT, RY_HOOP)], graine: 3.3, echelle: E_MJ_ENFANT },
    // l'enfant devant le portail fermé (le refus)
    { id: "terrain.garcon_portail", tenue: T_MJ_ENFANT, etapes: [ec(0, POS_GATE_ENFANT, PI)], graine: 4.4, echelle: E_MJ_ENFANT },
    // le jeune joueur (lycée) à l'aube, puis qui part vers la route du campus
    { id: "terrain.ado", tenue: T_MJ_LYCEE, etapes: marche, graine: 5.5, echelle: E_MJ_LYCEE },
  ];
}
export const lampeEteinte = (T: number, i: number, ev: Record<string, number>) => (i === 0 ? T >= ev.terrain_lampe1 : i === 1 ? T >= ev.terrain_lampe2 : T >= ev.terrain_lampe3);
/** Éclat d'un trophée : 0 éteint, 1 allumé (montée rapide), avec le fondu lent de « Pourtant… ». */
export function trophee(T: number, i: number, ev: Record<string, number>): number {
  const t0 = ev[`terrain_tr${i}`];
  const monte = k01(T, t0, t0 + 0.18);
  const baisse = 1 - k01(T, ev.terrain_pourtant, ev.terrain_pourtant + 1.4);
  return monte * baisse;
}

// ------------------------------------------------------------------ Les tireurs (cycle dribble / tir / retour du ballon, fonction du temps seul)
/** Le garçon de la nuit : un panier réussi pendant le travelling de « avant de devenir… ». */
export function cfgGarcon(ev: Record<string, number>): CfgTir {
  const base: CfgTir = { spot: SPOT, ry: RY_HOOP, hoop: HOOP, e: E_MJ_ENFANT, t0: 0, graine: 1 };
  const P = periodeTir(base);
  // un tir réussi tombe ~ 3,2 s après « avant de devenir » ; les cycles se répètent avant et après
  const lache = 1.56 + 0.3 + 0.62 * 1.0;
  const cible = ev.terrain_avant + 3.2 - lache - 0.95;
  return { ...base, t0: cible - Math.ceil((cible - 0) / P) * P };
}
export const etatGarcon = (T: number, ev: Record<string, number>): EtatJoueur => joueurTir(T, cfgGarcon(ev));
/** L'adolescent de l'aube : même panier, tenue du lycée. */
export function cfgAdo(ev: Record<string, number>): CfgTir {
  const base: CfgTir = { spot: [8.2, 0, 0.6], ry: RY_HOOP, hoop: HOOP, e: E_MJ_LYCEE, t0: 0, graine: 2, dribble: 1.04 };
  const P = periodeTir(base);
  const lache = 1.04 + 0.3 + 0.62 * 1.0;
  const cible = ev.terrain_aube + 2.2 - lache - 0.95;
  return { ...base, t0: cible - Math.ceil((cible - 0) / P) * P };
}
export const etatAdo = (T: number, ev: Record<string, number>): EtatJoueur => joueurTir(T, cfgAdo(ev));

/**
 * Lieu « gare » — personnages et événements calés sur les MOTS de la scène 6 (indice 5 ; `npx tsx scripts/mots.ts longue-dimanche`).
 *   gare.nar         le narrateur (cast.ts) : lit l'affiche de la règle, trouve le billet sous un banc
 *   gare.controleur  le contrôleur (képi et pèlerine bleu nuit, lanterne) : explique que le train n'est sur aucun horaire
 *   gare.voyageur    le voyageur solitaire (manteau gris, chapeau, valise) : monte dans la voiture 2 et ne revient jamais
 * Le train arrive (m30–m41), repart (m53) ; sa position le long de la voie est `dzTrain` (utilisée par le décor ET par les plans).
 */
import type { V3 } from "../../../../geo";
import type { Tenue } from "../../../../avatar";
import { type Etape, type Habitant, duree } from "../../../../ville/foule";
import { T_NAR, E_NAR } from "../../cast";
import { PORTE_Z, Y_P } from "./monde";

type Mot = (s: number, k: number) => number;
const PI = Math.PI;
export const S = 5; // indice de la scène

export const T_CONTROLEUR: Tenue = { genre: "figurant", peau: "#E6B48C", haut: "#27324A", bas: "#1E2638", chaussures: "#141418", cheveux: "#7A7A7A", casquette: "#27324A", echarpe: "#C4503A" };
export const T_VOYAGEUR: Tenue = { genre: "figurant", peau: "#E0B898", haut: "#6A6A70", bas: "#3A3A44", chaussures: "#2A2420", cheveux: "#4A4A4A", feutre: "#2E2A28" };

// ------------------------------------------------------------------ Repères
export const NAR_AFFICHE: V3 = [-13.0, Y_P, -9.0];
export const CONTR_P: V3 = [-12.0, Y_P, -4.6];
export const NAR_BANC: V3 = [-12.9, Y_P, 9.4];
export const BILLET_P: V3 = [-14.55, Y_P + 0.03, 9.4];
export const PORTE_V2: V3 = [-2.7, Y_P, PORTE_Z(1)];
export const DOOR_NORD: V3 = [-16.6, Y_P, -14.5];

export function evenements(mot: Mot): Record<string, number> {
  return {
    gare_s: mot(S, 0),
    gare_fin: mot(S, 138) + 0.7,
    gare_controleur: mot(S, 20),
    gare_arrive0: mot(S, 30),
    gare_arrive1: mot(S, 41) + 0.8,
    gare_voyageur: mot(S, 42),
    gare_depart: mot(S, 54),
    gare_carte: mot(S, 73),
    gare_banc: mot(S, 87),
    gare_billet: mot(S, 91),
    gare_nom: mot(S, 95),
    gare_dos: mot(S, 105),
    gare_coeur: mot(S, 119),
    gare_papier: mot(S, 124),
    gare_monte: tVoyageurMonte(mot),
  };
}

/** Décalage en z du train (0 = à quai, locomotive en z = 42). */
export function dzTrain(ev: Record<string, number>, T: number): number {
  const D = 150;
  if (T < ev.gare_arrive1) {
    if (T < ev.gare_arrive0) return -D;
    const u = (T - ev.gare_arrive0) / (ev.gare_arrive1 - ev.gare_arrive0);
    return -D * Math.pow(1 - u, 1.6);
  }
  if (T < ev.gare_depart) return 0;
  const t = T - ev.gare_depart;
  const a = 5.5;
  const vm = 22;
  const tc = vm / a;
  return t < tc ? 0.5 * a * t * t : 0.5 * a * tc * tc + vm * (t - tc);
}

const st = (p: V3, ry: number | undefined, t: number, e: Partial<Etape> = {}): Etape => ({ t, p, mode: "debout", ry, ...e });

export function habitants(mot: Mot): Habitant[] {
  const t0 = mot(S, 0);
  // narrateur : devant l'affiche, puis vers le banc
  const tBanc = mot(S, 86);
  const dBanc = duree(NAR_AFFICHE, [-12.4, Y_P, -2.0], 3.0) + duree([-12.4, Y_P, -2.0], NAR_BANC, 3.0);
  const nar: Habitant = {
    id: "gare.nar",
    tenue: T_NAR,
    graine: 0.3,
    echelle: E_NAR,
    etapes: [
      st(NAR_AFFICHE, -PI / 2, t0 - 1),
      st(NAR_AFFICHE, -PI / 2, tBanc - dBanc),
      st([-12.4, Y_P, -2.0], undefined, tBanc - dBanc + duree(NAR_AFFICHE, [-12.4, Y_P, -2.0], 3.0), { mode: "marche" }),
      st(NAR_BANC, -PI / 2, tBanc, { mode: "marche" }),
      st(NAR_BANC, -PI / 2, mot(S, 95) - 0.1),
      st(NAR_BANC, PI / 2, mot(S, 95), {}),
      st(NAR_BANC, PI / 2, mot(S, 138) + 3),
    ],
  };
  // contrôleur : sort du bâtiment par la porte nord, vient près du narrateur
  const tC = mot(S, 20);
  const dC = duree(DOOR_NORD, [-13.5, Y_P, -11.5], 2.6) + duree([-13.5, Y_P, -11.5], CONTR_P, 2.6);
  const controleur: Habitant = {
    id: "gare.controleur",
    tenue: T_CONTROLEUR,
    graine: 0.55,
    etapes: [
      st(DOOR_NORD, -PI / 2, tC - dC - 0.2),
      st([-13.5, Y_P, -11.5], undefined, tC - dC + duree(DOOR_NORD, [-13.5, Y_P, -11.5], 2.6), { mode: "marche" }),
      st(CONTR_P, -3.0, tC, { mode: "marche" }),
      st(CONTR_P, -3.0, mot(S, 138) + 3),
    ],
  };
  // voyageur : de la porte nord au marchepied de la voiture 2
  const tV = mot(S, 34);
  const pts: V3[] = [[-6.5, Y_P, -11.2], [-3.4, Y_P, PORTE_V2[2]], [-0.8, Y_P + 0.2, PORTE_V2[2]]];
  const ev: Etape[] = [st(DOOR_NORD, -PI / 2, tV)];
  let t = tV;
  let prev: V3 = DOOR_NORD;
  for (const p of pts) {
    t += duree(prev, p, 3.2);
    ev.push(st(p, undefined, t, { mode: "marche" }));
    prev = p;
  }
  ev.push(st(prev, PI / 2, t + 6));
  const voyageur: Habitant = { id: "gare.voyageur", tenue: T_VOYAGEUR, graine: 0.8, etapes: ev };
  return [nar, controleur, voyageur];
}
/** Instant où le voyageur est monté (il disparaît alors du quai : sa silhouette est assise dans la voiture). */
export function tVoyageurMonte(mot: Mot): number {
  const tV = mot(S, 34);
  const pts: V3[] = [DOOR_NORD, [-6.5, Y_P, -11.2], [-3.4, Y_P, PORTE_V2[2]], [-0.8, Y_P + 0.2, PORTE_V2[2]]];
  let t = tV;
  for (let i = 1; i < pts.length; i++) t += duree(pts[i - 1], pts[i], 3.2);
  return t;
}

/**
 * Lieu « atelier » — personnages (habitants) et événements calés sur les MOTS de la scène 4 (indice 3 ; `npx tsx scripts/mots.ts longue-dimanche`).
 *   atelier.nar     le narrateur (cast.ts) : entre dans l'atelier, s'arrête devant l'établi
 *   atelier.vieille la réparatrice : cardigan brun, tablier de cuir, lunettes, chignon gris
 *   atelier.jeune   le garçon du récit (jeune homme, pull rouille, casquette sarcelle) : souvenir translucide qui jette le verre préféré de son père
 *   atelier.mere    la mère (cast.ts), dans la cuisine du morceau de verre, qui tient le narrateur bébé
 *   atelier.p1..p3  passants de la place (tenues fixes), atelier.marchand : marchand d'agrumes
 */
import type { V3 } from "../../../../geo";
import type { Tenue } from "../../../../avatar";
import { type Etape, type Habitant, duree } from "../../../../ville/foule";
import { T_NAR, T_MERE, E_NAR, E_MERE } from "../../cast";
import { KX } from "./monde";

type Mot = (s: number, k: number) => number;
const PI = Math.PI;
export const S = 3; // indice de la scène

export const T_VIEILLE: Tenue = { genre: "dame", peau: "#E0B898", haut: "#9A5A3A", bas: "#3C3446", chaussures: "#2B2420", cheveux: "#B8B8B8", bas2: "#B3A398", lunettes: "#33333C", tablier: "#6A4A2A" };
export const E_VIEILLE = 0.94;
export const T_JEUNE: Tenue = { genre: "figurant", peau: "#F0C09A", haut: "#B5533C", bas: "#2E3A4E", chaussures: "#2A2A2E", cheveux: "#2A1D14", casquette: "#2F5E6A" };
export const E_JEUNE = 0.98;
export const T_P1: Tenue = { genre: "figurant", peau: "#E0A97E", haut: "#D96A4E", bas: "#5B4636", chaussures: "#3A2A24", cheveux: "#2A1D14", robe: "#D96A4E", bas2: "#E0A97E", longs: "#2A1D14", sac: "#8A5A30" };
export const T_P2: Tenue = { genre: "figurant", peau: "#F0C4A0", haut: "#6E8A44", bas: "#4A3A2E", chaussures: "#2A2A2E", cheveux: "#8A8A8A", feutre: "#3A2E28" };
export const T_P3: Tenue = { genre: "figurant", peau: "#C9966C", haut: "#E9D9B0", bas: "#3A5A6A", chaussures: "#3A2A24", cheveux: "#1E1612", casquette: "#C98A3E" };
export const T_MARCHAND: Tenue = { genre: "figurant", peau: "#F0C09A", haut: "#E58B2E", bas: "#3E3A4A", chaussures: "#2A2A2E", cheveux: "#5A3A22", tablier: "#F4EBD8" };

// ------------------------------------------------------------------ Repères
export const VIEILLE_P: V3 = [-2.2, 0, -15.7];
export const NAR_DEVANT: V3 = [-2.4, 0, -10.3];
export const JEUNE_P: V3 = [6.5, 0, -7.5];
export const MERE_P: V3 = [KX + 1.4, 0, -1.5];
/** Table du café où le verre tombe (place). */
export const TABLE_CAFE: V3 = [-6, 2.18, 11];
export const MARCHAND_P: V3 = [-22, 0, 26.6];

export function evenements(mot: Mot): Record<string, number> {
  return {
    atelier_s: mot(S, 0),
    atelier_fin: mot(S, 135) + 0.7,
    atelier_jeter: mot(S, 8),
    atelier_casse: mot(S, 11),
    atelier_conserve: mot(S, 16),
    atelier_entre: mot(S, 21),
    atelier_repare: mot(S, 27),
    atelier_explique: mot(S, 33),
    atelier_garcon: mot(S, 37),
    atelier_jete: mot(S, 41),
    atelier_visage: mot(S, 56),
    atelier_voix: mot(S, 62),
    atelier_existence: mot(S, 68),
    atelier_objets: mot(S, 75),
    atelier_folle: mot(S, 92),
    atelier_tende: mot(S, 97),
    atelier_dedans: mot(S, 104),
    atelier_cuisine: mot(S, 107),
    atelier_table: mot(S, 110),
    atelier_femme: mot(S, 113),
    atelier_mere: mot(S, 122),
    atelier_pull: mot(S, 127),
    atelier_photo: mot(S, 132),
  };
}

const deb = (p: V3, ry: number, t: number, e: Partial<Etape> = {}): Etape => ({ t, p, mode: "debout", ry, ...e });

export function habitants(mot: Mot): Habitant[] {
  const t0 = mot(S, 0);
  const tEntre = mot(S, 14); // il quitte la place pour l'atelier
  const tPorte = mot(S, 21);
  const tFond = mot(S, 33) - 0.2;
  const P0: V3 = [2.5, 0, 13.5];
  const PORTE: V3 = [0.3, 0, 2.4];
  const DANS: V3 = [0.4, 0, -6.2];
  const nar: Habitant = {
    id: "atelier.nar",
    tenue: T_NAR,
    graine: 0.3,
    echelle: E_NAR,
    etapes: [
      deb(P0, PI, 0),
      deb(P0, PI, tEntre),
      deb(PORTE, PI, tPorte - 0.1, { mode: "marche" }),
      deb(DANS, PI, tPorte + 2.0, { mode: "marche" }),
      deb(NAR_DEVANT, PI, tFond, { mode: "marche" }),
      deb(NAR_DEVANT, PI, tFond + 0.5),
    ],
  };
  const vieille: Habitant = { id: "atelier.vieille", tenue: T_VIEILLE, graine: 0.5, echelle: E_VIEILLE, etapes: [deb(VIEILLE_P, 0, 0)] };
  const jeune: Habitant = { id: "atelier.jeune", tenue: T_JEUNE, graine: 0.7, echelle: E_JEUNE, fantome: true, etapes: [deb(JEUNE_P, 0, 0, { emotion: "triste" })] };
  const mere: Habitant = { id: "atelier.mere", tenue: T_MERE, graine: 0.2, echelle: E_MERE, etapes: [deb(MERE_P, -0.3, 0, { mode: "serre", emotion: "apaise" })] };
  // passants : fixés dans le temps (marche lente sur la place), ils continuent leur chemin pendant toute la scène
  const marche = (id: string, tenue: Tenue, graine: number, pts: Array<[number, V3]>, echelle = 1): Habitant => ({
    id,
    tenue,
    graine,
    echelle,
    etapes: pts.map(([t, p], i) => ({ t: t0 + t, p, mode: i === 0 ? "debout" : "marche" })),
  });
  const p1 = marche("atelier.p1", T_P1, 0.1, [[-8, [-33, 0, 30]], [20, [-14, 0, 17]], [44, [-12, 0, 4.5]]]);
  const p2 = marche("atelier.p2", T_P2, 0.4, [[-4, [30, 0, 11.5]], [10, [12, 0, 12.5]], [30, [-6, 0, 20]], [60, [-26, 0, 40]]]);
  const p3 = marche("atelier.p3", T_P3, 0.8, [[-10, [-16, 0, 46]], [12, [10, 0, 34]], [42, [28, 0, 24]]], 0.78);
  const marchand: Habitant = { id: "atelier.marchand", tenue: T_MARCHAND, graine: 0.6, etapes: [deb(MARCHAND_P, 0, 0, { emotion: "sourire" })] };
  return [nar, vieille, jeune, mere, p1, p2, p3, marchand];
}
void duree;

// ------------------------------------------------------------------ Verres qui éclatent (paramètres purs : utilisés par le décor ET par les plans)
export type ParamsEclats = {
  /** début de la chute (s, temps global) */
  t0: number;
  /** position de départ du verre */
  depart: V3;
  /** vitesse initiale du verre */
  v0?: V3;
  /** hauteur du sol à l'impact */
  sol: number;
  /** gravité du verre (u/s²) et des éclats */
  g: number;
  gE: number;
  /** nombre d'éclats, taille moyenne, vitesse d'éclatement */
  n?: number;
  taille?: number;
  vit?: number;
};
/** Instant d'impact du verre. */
export function impact(p: ParamsEclats): number {
  const vy = p.v0?.[1] ?? 0;
  const a = p.g / 2;
  const c = p.depart[1] - p.sol;
  const d = vy * vy + 4 * a * c;
  return p.t0 + (vy + Math.sqrt(Math.max(0, d))) / (2 * a);
}
/** Position du verre entier à l'instant T (au sol, le point d'impact). */
export function posVerre(p: ParamsEclats, T: number): V3 {
  const ti = impact(p);
  const t = Math.min(Math.max(0, T - p.t0), ti - p.t0);
  const v = p.v0 ?? [0, 0, 0];
  return [p.depart[0] + v[0] * t, p.depart[1] + v[1] * t - 0.5 * p.g * t * t, p.depart[2] + v[2] * t];
}
export function eclats1(ev: Record<string, number>): ParamsEclats {
  return { t0: ev.atelier_casse - 1.05, depart: [-4.75, 2.5, 10.9], v0: [0.9, 0.3, 0.4], sol: 0.03, g: 5.2, gE: 2.1, n: 40, taille: 1, vit: 2.3 };
}
export function eclats2(ev: Record<string, number>): ParamsEclats {
  return { t0: ev.atelier_jete, depart: [6.0, 2.2, -6.5], v0: [-0.4, 1.8, 3.0], sol: 0.03, g: 14, gE: 8, n: 30, taille: 0.9, vit: 3.2 };
}

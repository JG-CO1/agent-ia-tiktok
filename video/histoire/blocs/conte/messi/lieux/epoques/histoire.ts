/**
 * Lieu « epoques » (introduction de la vidéo Messi, scène 0) — repères, personnages et instants clés calés sur les MOTS
 * (`npx tsx scripts/mots.ts sportif-messi`). Un seul décor : un grand stade de football GÉNÉRIQUE, la nuit, vide et sombre
 * (aucune inscription, aucun logo), qui sert de « salle des souvenirs » : huit sphères dorées, quatre coupes, une grande coupe
 * stylisée générique, le « 91 », le tunnel d'où sort la silhouette adulte, la valise, l'avion, la pluie, l'horloge, la lumière dorée.
 * Les plans de rue (le petit garçon, l'ombre plus courte) sont dessinés par le lieu « rosario » (même quartier que la scène 1).
 * Repère : x le long du terrain (buts à x = ±40), z vers le sud (tunnel en z = +32), y vers le haut.
 */
import type { V3 } from "../../../../geo";
import type { Habitant } from "../../../../ville/foule";
import { E_LM, T_LM_ARG_CAPITAINE } from "../../cast";
import { R_BALLON } from "../../commun/ballon";
import { PI, alea, arc, k01, surPiste, type Piste } from "./pure";

type Mot = (s: number, k: number) => number;
export const SC = 0;

// ------------------------------------------------------------------ Stade
export const TX = 40; // demi-longueur du terrain
export const TZ = 26; // demi-largeur
export const BUT = { l: 5.6, h: 3.9, p: 2.6 };
export const TRIB = { X: 46, Z: 32, N: 16, PAS: 1.7, HAUT: 1.05 };
export const TUNNEL = { l: 4.2, h: 6.2, z0: 32, z1: 57 };
export const SPHERES: V3[] = Array.from({ length: 8 }, (_, i) => [-10.5 + i * 3, 0, -10] as V3);
export const COUPES: V3[] = [-7.5, -2.5, 2.5, 7.5].map((x) => [x, 0, 10] as V3);
export const VALISE: V3 = [-1.7, 0, 2.2];
export const HORLOGE: V3 = [0, 30.5, -TRIB.Z - TRIB.N * TRIB.PAS + 0.6];
export const MATS: V3[] = [[-70, 0, -52], [70, 0, -52], [-70, 0, 52], [70, 0, 52]];
export const H_MAT = 44;
export const LM_FIN: V3 = [-1.4, 0, -5.2];

export function evenements(mot: Mot): Record<string, number> {
  const a = (k: number) => mot(SC, k);
  return {
    ep_huit: a(3),
    ep_coupes: a(12),
    ep_quatre: a(15),
    ep_cdm: a(21),
    ep_but: a(26),
    ep_91: a(30),
    ep_record: a(37),
    ep_avant: a(39),
    ep_stades: a(42),
    ep_trophees: a(46),
    ep_garcon: a(51),
    ep_hormone: a(68),
    ep_nom: a(79),
    ep_lionel: a(82),
    ep_histoire: a(84),
    ep_depart: a(93),
    ep_finales: a(103),
    ep_patience: a(106),
    ep_reve: a(108),
    ep_voici: a(118),
    ep_rosario: a(123),
    ep_fin: mot(1, 0),
  };
}

/** Allumage de la sphère i (0..7) et de la coupe i (0..3). */
export const tSphere = (ev: Record<string, number>, i: number) => ev.ep_huit + 0.05 + i * 0.3;
export const tCoupe = (ev: Record<string, number>, i: number) => ev.ep_quatre + i * 0.2;

// ------------------------------------------------------------------ Le ballon (fonction pure du temps)
const R = R_BALLON;
export function pisteLm(ev: Record<string, number>): Piste {
  return [
    [0, 0, 0, 37],
    [ev.ep_lionel + 0.1, 0, 0, 37],
    [ev.ep_depart, 0, 0, 22.5],
  ];
}
/** Position du ballon du stade à l'instant T (null : pas de ballon) ; `roule` = vitesse de rotation. */
export function ballon(T: number, ev: Record<string, number>): { p: V3; roule: number; lueur: number } | null {
  if (T < ev.ep_coupes) {
    const pi: Piste = [[0, -15, R, 1.5], [2.2, -7.5, R, -1.2], [4.2, -3, R, -2.8], [ev.ep_coupes, -1.2, R, -3.3]];
    const s = surPiste(pi, T);
    return { p: s.p, roule: s.v * 0.35, lueur: 0 };
  }
  if (T < ev.ep_but) {
    const s = surPiste([[ev.ep_coupes, -13, R, 6.6], [ev.ep_but, 11, R, 6.6]], T);
    return { p: s.p, roule: s.v * 0.35, lueur: 0 };
  }
  if (T < ev.ep_avant) {
    const t0 = ev.ep_but + 0.25;
    const dep: V3 = [24, R, -3];
    const fil: V3 = [TX + 1.2, 2.3, 1.6];
    if (T < t0) return { p: dep, roule: 0, lueur: 0 };
    const k = (T - t0) / 0.62;
    if (k < 1) return { p: arc(dep, fil, 1.6, k), roule: 3, lueur: 0 };
    const k2 = Math.min(1, (T - t0 - 0.62) / 0.35);
    return { p: [TX + 1.2 + 0.6 * k2, Math.max(R, 2.3 - 2.0 * k2), 1.6], roule: 0.3 * (1 - k2), lueur: 0 };
  }
  if (T < ev.ep_garcon + 0.5) {
    const s = surPiste([[ev.ep_avant, 0, R, 0], [ev.ep_avant + 0.5, 0, R, 1.4], [ev.ep_trophees + 0.5, 0, R, 22], [ev.ep_garcon + 0.5, 0, R, 46]], T);
    return { p: s.p, roule: s.v * 0.3, lueur: 0 };
  }
  if (T < ev.ep_nom - 0.3) return null;
  if (T < ev.ep_depart) {
    // au pied de la silhouette adulte qui s'avance
    const s = surPiste(pisteLm(ev), T);
    const avance = s.v > 0.2 ? 0.95 + 0.25 * Math.abs(Math.sin(s.dist * 1.2)) : 0.95;
    return { p: [s.p[0] + 0.25, R, s.p[2] - avance * E_LM], roule: s.v * 0.35, lueur: 0 };
  }
  if (T < ev.ep_reve) return { p: [VALISE[0] + 3.0, R, VALISE[2] + 0.6], roule: 0, lueur: 0 };
  return { p: [0, R, 0], roule: 0.05, lueur: k01(T, ev.ep_reve, ev.ep_reve + 1.2) * (1 + 1.4 * k01(T, ev.ep_voici, ev.ep_rosario)) };
}
/** Ballons fantômes dorés du « 91 » : départ, arrivée dans le filet, instant de départ. */
export const NB_FANTOMES = 22;
export function fantome(i: number, ev: Record<string, number>): { t0: number; a: V3; b: V3; h: number } {
  const t0 = ev.ep_91 - 0.1 + i * 0.12;
  const a: V3 = [12 + alea(i * 3.1) * 16, R, -14 + alea(i * 5.7) * 28];
  const b: V3 = [TX + 0.8 + alea(i * 2.3) * 1.4, 0.6 + alea(i * 7.9) * 2.8, -4.6 + alea(i * 4.1) * 9.2];
  return { t0, a, b, h: 1.5 + alea(i * 8.3) * 3.5 };
}

export function habitants(mot: Mot): Habitant[] {
  const ev = evenements(mot);
  const pl = pisteLm(ev);
  return [
    {
      id: "epoques.lm",
      tenue: T_LM_ARG_CAPITAINE,
      echelle: E_LM,
      graine: 1.7,
      etapes: [
        { t: 0, p: [pl[0][1], 0, pl[0][3]], mode: "debout", ry: PI },
        { t: pl[1][0], p: [pl[1][1], 0, pl[1][3]], mode: "marche", ry: PI },
        { t: pl[2][0], p: [pl[2][1], 0, pl[2][3]], mode: "debout", ry: PI },
        { t: ev.ep_reve - 0.2, p: LM_FIN, mode: "debout", ry: PI },
      ],
    },
  ];
}
export { k01 };

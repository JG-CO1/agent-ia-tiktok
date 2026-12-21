/**
 * Lieu « legende » (introduction de la vidéo Ronaldo, scène 0) — repères, instants clés calés sur les MOTS
 * (`npx tsx scripts/mots.ts sportif-ronaldo`), trajectoire du ballon et du personnage. Un seul décor : un grand stade de football
 * GÉNÉRIQUE la nuit, vide et sombre (tribunes rouge sombre / vert sombre, aucune inscription, aucun logo), qui sert de « salle des
 * souvenirs » : cinq sphères dorées génériques, cinq coupes génériques, une coupe portant un brassard blanc, six globes de lumière,
 * le tunnel d'où sort la silhouette adulte, la pluie, le banc et le genou bandé, l'avion, le ballon qui roule toujours.
 * Les plans de l'océan, de l'île, de la ruelle et du port (scène 0) sont dessinés par le lieu « madere ».
 * Repère : x le long du terrain (buts à x = ±40), z vers le sud (tunnel en z = +32), y vers le haut.
 */
import type { V3 } from "../../../../geo";
import type { Habitant } from "../../../../ville/foule";
import { R_BALLON } from "../../commun/ballon";
import { PI, arc, k01, mel, surPiste, type Piste } from "./pure";

type Mot = (s: number, k: number) => number;
export const SC = 0;

// ------------------------------------------------------------------ Stade
export const TX = 40; // demi-longueur du terrain
export const TZ = 26; // demi-largeur
export const BUT = { l: 5.6, h: 3.9, p: 2.6 };
export const TRIB = { X: 46, Z: 32, N: 16, PAS: 1.7, HAUT: 1.05 };
export const TUNNEL = { l: 4.2, h: 6.2, z0: 32, z1: 57 };
/** cinq sphères dorées génériques (au nord du rond central) */
export const SPHERES: V3[] = Array.from({ length: 5 }, (_, i) => [-7.2 + i * 3.6, 0, -12] as V3);
/** cinq coupes génériques (au sud du rond central) */
export const COUPES: V3[] = Array.from({ length: 5 }, (_, i) => [-9.6 + i * 4.8, 0, 12] as V3);
/** la coupe du capitaine (point central) */
export const CAP: V3 = [0, 0, 0];
/** six globes de lumière en arc au-dessus de la moitié nord */
export const GLOBES: V3[] = Array.from({ length: 6 }, (_, i) => {
  const a = -PI * 0.86 + (i * PI * 0.72) / 5;
  return [Math.cos(a) * 19, 10.5, Math.sin(a) * 15 - 2] as V3;
});
export const MATS: V3[] = [[-70, 0, -52], [70, 0, -52], [-70, 0, 52], [70, 0, 52]];
export const H_MAT = 44;
/** banc de touche (nord-ouest) et point de frappe sous la pluie */
export const BANC: V3 = [-31, 0, -28.3];
export const FRAPPE: V3 = [-33.2, 0, -24.4];

export function evenements(mot: Mot): Record<string, number> {
  const a = (k: number) => mot(SC, k);
  return {
    lg_or: a(3),
    lg_lc: a(14),
    lg_mene: a(22),
    lg_cap: a(26),
    lg_trophee: a(31),
    lg_six: a(43),
    lg_avant: a(48),
    lg_enfant: a(59),
    lg_nom: a(73),
    lg_cr: a(76),
    lg_histoire: a(78),
    lg_depart: a(87),
    lg_travail: a(96),
    lg_blessure: a(100),
    lg_nouveaux: a(102),
    lg_volonte: a(105),
    lg_voici: a(113),
    lg_fin: mot(1, 0),
  };
}
type Ev = Record<string, number>;

/** Allumage de la sphère i (0..4), de la coupe i (0..4), du globe i (0..5). */
export const tSphere = (ev: Ev, i: number) => ev.lg_or + 0.02 + i * 0.16;
export const tCoupe = (ev: Ev, i: number) => ev.lg_lc + i * 0.16;
export const tGlobe = (ev: Ev, i: number) => ev.lg_six + 0.05 + i * 0.17;
/** le brassard descend sur la coupe du capitaine */
export const tBrassard = (ev: Ev) => [ev.lg_mene + 0.2, ev.lg_cap + 0.25] as const;

// ------------------------------------------------------------------ La silhouette adulte (tunnel, puis pluie et banc)
const R = R_BALLON;
export function pisteCr(ev: Ev): Piste {
  return [
    [ev.lg_nom - 0.6, 0, 0, 42],
    [ev.lg_cr + 0.1, 0, 0, 42],
    [ev.lg_depart - 0.1, 0, 0, 33.5],
  ];
}
/** Sous la pluie : il frappe, puis marche jusqu'au banc et s'assoit. */
export function pistePluie(ev: Ev): Piste {
  const t = ev.lg_travail;
  return [
    [t - 0.5, FRAPPE[0] + 1.2, 0, FRAPPE[2] - 0.4],
    [t + 0.05, FRAPPE[0], 0, FRAPPE[2]],
    [t + 0.55, FRAPPE[0], 0, FRAPPE[2]],
    [ev.lg_blessure - 0.15, BANC[0], 0, BANC[2] + 0.55],
    [ev.lg_nouveaux + 3, BANC[0], 0, BANC[2] + 0.55],
  ];
}
export const tFrappePluie = (ev: Ev) => ev.lg_travail + 0.25;
export type EtatCr = { p: V3; ry: number; act: "debout" | "marche" | "frappe" | "assis" | "regarde_haut"; k: number; v: number; dist: number };
export function cr(T: number, ev: Ev): EtatCr | null {
  if (T >= ev.lg_nom - 0.6 && T < ev.lg_depart) {
    const s = surPiste(pisteCr(ev), T);
    return { p: s.p, ry: PI, act: s.v > 0.2 ? "marche" : "debout", k: 0, v: s.v, dist: s.dist };
  }
  if (T >= ev.lg_travail - 0.5 && T < ev.lg_voici) {
    const pi = pistePluie(ev);
    const s = surPiste(pi, T);
    const tf = tFrappePluie(ev);
    if (T >= tf - 0.25 && T < tf + 0.25) return { p: s.p, ry: Math.atan2(-41 - FRAPPE[0], -3 - FRAPPE[2]), act: "frappe", k: (T - (tf - 0.25)) / 0.5, v: 0, dist: s.dist };
    if (T >= ev.lg_blessure - 0.15) {
      const leve = T >= ev.lg_nouveaux + 0.2 && T < ev.lg_nouveaux + 2.4;
      return { p: s.p, ry: 0.15, act: leve ? "regarde_haut" : "assis", k: k01(T, ev.lg_blessure - 0.15, ev.lg_blessure + 0.25), v: 0, dist: s.dist };
    }
    return { p: s.p, ry: s.v > 0.2 ? s.cap : Math.atan2(-41 - FRAPPE[0], -3 - FRAPPE[2]), act: s.v > 0.2 ? "marche" : "debout", k: 0, v: s.v, dist: s.dist };
  }
  return null;
}

// ------------------------------------------------------------------ Le ballon (fonction pure du temps)
export function ballon(T: number, ev: Ev): { p: V3; roule: number; lueur: number } | null {
  if (T < ev.lg_lc) {
    const s = surPiste([[0, -15, R, 4.5], [2.4, -6.5, R, -2.6], [ev.lg_lc, -2.2, R, -6.8]], T);
    return { p: s.p, roule: s.v * 0.35, lueur: 0 };
  }
  if (T < ev.lg_mene) {
    const s = surPiste([[ev.lg_lc - 0.3, -13, R, 8.6], [ev.lg_mene, 9, R, 8.6]], T);
    return { p: s.p, roule: s.v * 0.35, lueur: 0 };
  }
  if (T < ev.lg_avant + 0.2) {
    const s = surPiste([[ev.lg_mene, 3.4, R, 4.2], [ev.lg_six, 1.9, R, 2.2]], T);
    return { p: s.p, roule: s.v * 0.35, lueur: k01(T, ev.lg_six, ev.lg_avant) * 0.4 };
  }
  if (T < ev.lg_enfant + 0.4) {
    // le ballon s'élève, lumineux, et quitte le stade par-dessus la tribune sud, vers la nuit
    const k = Math.min(1, (T - (ev.lg_avant + 0.2)) / (ev.lg_enfant + 0.4 - (ev.lg_avant + 0.2)));
    const kk = Math.pow(k, 1.35);
    return { p: arc([1.9, R, 2.2], [6, 46, 150], 22, kk), roule: 2.5, lueur: 0.8 + 0.6 * k };
  }
  if (T < ev.lg_nom - 0.6) return null;
  if (T < ev.lg_depart) {
    const s = surPiste(pisteCr(ev), T);
    const av = s.v > 0.2 ? 0.95 + 0.25 * Math.abs(Math.sin(s.dist * 1.2)) : 0.95;
    return { p: [s.p[0] + 0.25, R, s.p[2] - av * 1.04], roule: s.v * 0.35, lueur: 0 };
  }
  if (T < ev.lg_travail - 0.5) return null;
  if (T < ev.lg_nouveaux) {
    const tf = tFrappePluie(ev);
    const dep: V3 = [FRAPPE[0] - 0.75, R, FRAPPE[2] + 0.35];
    const fil: V3 = [-TX - 1.0, 1.7, -2.6];
    if (T < tf) return { p: dep, roule: 0, lueur: 0 };
    const k = (T - tf) / 0.55;
    if (k < 1) return { p: arc(dep, fil, 2.0, k), roule: 3, lueur: 0 };
    const k2 = Math.min(1, (T - tf - 0.55) / 0.35);
    return { p: [fil[0] - 0.7 * k2, Math.max(R, 1.7 - 1.4 * k2), fil[2]], roule: 0.3 * (1 - k2), lueur: 0 };
  }
  if (T < ev.lg_voici) {
    // le ballon roule toujours : il traverse la pelouse jusqu'au point central
    const s = surPiste([[ev.lg_nouveaux, -22, R, -1.2], [ev.lg_voici - 0.15, 0, R, 0]], T);
    return { p: s.p, roule: s.v * 0.35, lueur: 0.25 * k01(T, ev.lg_volonte, ev.lg_voici) };
  }
  return { p: [0, R, 0], roule: 0.05, lueur: k01(T, ev.lg_voici, ev.lg_voici + 1.0) * (1 + 1.6 * k01(T, ev.lg_voici + 1.5, ev.lg_fin - 0.5)) };
}

/** Les personnages du lieu sont dessinés directement par le Decor (voir `cr`) : rien à déclarer au moteur. */
export function habitants(_mot: Mot): Habitant[] {
  return [];
}
export { k01, mel };

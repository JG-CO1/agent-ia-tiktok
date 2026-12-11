/**
 * Aides de bande son communes aux lieux « lycee », « draft » et « paris » de la vidéo LeBron (SANS React) : détection des rebonds et des « filets » d'un ballon à partir de sa trajectoire
 * (fonction pure du temps), pas déduits des étapes d'un habitant, boucles avec fondus.
 */
import type { Son } from "../../../minuit/sons";
import type { Habitant } from "../../../ville/foule";
import type { V3 } from "../../../geo";
import { R_BALLE } from "./pure";

export type Balle = { balle: V3 | null; swish: number };
export type Rebond = { t: number; v: number };
/**
 * Parcourt `etat(T)` de `t0` à `t1` : un rebond = minimum local de la hauteur du ballon au ras du sol (v = chute précédente, 0 à 1) ; un filet = passage de `swish` de ≤ 0 à > 0.
 */
export function detecterBalle(etat: (T: number) => Balle, t0: number, t1: number, pas = 1 / 120): { rebonds: Rebond[]; filets: number[] } {
  const rebonds: Rebond[] = [];
  const filets: number[] = [];
  let yPrec = Infinity;
  let yPrec2 = Infinity;
  let hMax = 0;
  let swPrec = -1;
  for (let T = t0; T <= t1; T += pas) {
    const e = etat(T);
    const y = e.balle ? e.balle[1] : Infinity;
    if (e.balle) {
      hMax = Math.max(hMax, y);
      if (yPrec < yPrec2 && yPrec <= y && yPrec < R_BALLE + 0.09) {
        rebonds.push({ t: T - pas, v: Math.min(1, Math.max(0.25, (hMax - R_BALLE) / 2.4)) });
        hMax = 0;
      }
    } else hMax = 0;
    if (swPrec <= 0 && e.swish > 0) filets.push(T);
    swPrec = e.swish;
    yPrec2 = yPrec;
    yPrec = y;
  }
  // deux rebonds à moins de 0,12 s : on garde le premier
  return { rebonds: rebonds.filter((r, i) => i === 0 || r.t - rebonds[i - 1].t > 0.12), filets };
}

/** Pas d'un habitant déduits de ses étapes (un pas tous les `foulee` mètres) : `fn(t, indice)`. */
export function pasDeHabitant(h: Habitant | undefined, t0: number, t1: number, foulee: number, fn: (t: number, k: number) => void) {
  if (!h) return;
  let k = 0;
  for (let i = 1; i < h.etapes.length; i++) {
    const a = h.etapes[i - 1];
    const b = h.etapes[i];
    const dist = Math.hypot(b.p[0] - a.p[0], b.p[2] - a.p[2]);
    const dt = b.t - a.t;
    if (dist < 0.25 || dt <= 0.05 || dt > 60) continue;
    const n = Math.max(1, Math.round(dist / foulee));
    for (let s = 0; s < n; s++) {
      const t = a.t + ((s + 0.5) * dt) / n;
      if (t >= t0 && t < t1) fn(t, k++);
    }
  }
}

/** Boucle de `t0` à `t1`, fondus d'entrée / sortie. */
export const bouclePro = (src: string, t0: number, t1: number, volume: number, ent = 1.0, sor = 1.0): Son => {
  const d = Math.max(0.3, t1 - t0);
  return { src, t: Math.max(0, t0), volume, duree: d, boucle: true, enveloppe: [[0, 0], [Math.min(ent, d / 2), 1], [Math.max(d - sor, d / 2), 1], [d, 0]] };
};

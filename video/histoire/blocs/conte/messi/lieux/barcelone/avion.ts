/** Lieu « barcelone » (vidéo Messi) — trajectoires de l'avion (module sans React, partagé par plans.ts et Decor.tsx). */
import type { V3 } from "../../../../geo";

/** Position de l'avion : vol 1 (B01, jour) d'ouest en est ; vol 2 (B10, soir) qui descend doucement vers la côte. */
export function avionPos(T: number, ev: Record<string, number>, soir: boolean): V3 {
  if (!soir) {
    const t = T - ev.bcn_debut;
    return [-150 + t * 30, 96, 0];
  }
  const t = T - ev.bcn_vol;
  return [-60 + t * 32, 96 - t * 2.2, 40];
}

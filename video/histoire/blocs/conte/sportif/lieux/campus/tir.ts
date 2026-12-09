/**
 * Lieu « campus » — moteur de tir (SANS React) : un tir est une suite de dates (prise, élan, lâcher, filet, atterrissage, retour du ballon). Il donne la pose du tireur,
 * son décalage vertical (suspension) et la position du ballon à tout instant. Les tirs de l'action décisive (ralenti) et des entraînements (cycles) utilisent le même code.
 */
import type { V3 } from "../../../../geo";
import type { Pose } from "../../../../avatar";
import { lisse, mel3 } from "../../../../maths";
import { P_DIP, P_FOLLOW, P_GATHER, P_LAND, P_LAUNCH, P_RELEASE, animeT } from "./poses";

export type Tir = {
  /** pieds du tireur */
  p: V3;
  /** centre de l'anneau */
  h: V3;
  tG: number;
  tRise: number;
  tRel: number;
  tNet: number;
  tLand: number;
  tNext: number;
  /** hauteur de suspension (unités) */
  saut: number;
  /** hauteur de l'arc du ballon au-dessus de la ligne droite */
  arc: number;
};

/** Tir d'entraînement à vitesse normale (période 2,6 s). */
export const tirNormal = (p: V3, h: V3, tG: number, saut = 1.0): Tir => ({ p, h, tG, tRise: tG + 0.5, tRel: tG + 1.0, tNet: tG + 1.5, tLand: tG + 1.5, tNext: tG + 2.7, saut, arc: 1.8 });
/** Cycles de tirs d'entraînement entre t0 et t1. */
export function cycles(p: V3, h: V3, t0: number, t1: number, per = 2.7, saut = 1.0): Tir[] {
  const out: Tir[] = [];
  for (let t = t0; t < t1; t += per) out.push({ ...tirNormal(p, h, t, saut), tNext: t + per, tNet: t + 1.42, tLand: t + 1.5 });
  return out;
}
export const tirActif = (L: Tir[], T: number): Tir | null => L.find((s) => T >= s.tG - 0.05 && T < s.tNext) ?? (L.length && T < L[0].tG ? L[0] : null);

const dirVers = (s: Tir): [number, number] => {
  const dx = s.h[0] - s.p[0];
  const dz = s.h[2] - s.p[2];
  const d = Math.hypot(dx, dz) || 1;
  return [dx / d, dz / d];
};
/** Lacet du tireur (face à l'anneau). */
export const ryTir = (s: Tir) => Math.atan2(s.h[0] - s.p[0], s.h[2] - s.p[2]);

/** Décalage vertical du tireur (suspension : montée de tRise à tRel, redescente jusqu'à tLand). */
export function dyTir(s: Tir, T: number): number {
  if (T <= s.tRise || T >= s.tLand) return 0;
  const u = (T - s.tRise) / (s.tLand - s.tRise);
  return s.saut * Math.sin(Math.PI * u);
}
/** Pose du tireur. */
export function poseTirT(s: Tir, T: number): Pose {
  const dip = s.tG + 0.6 * (s.tRise - s.tG);
  return animeT(T, [
    [s.tG, P_GATHER],
    [dip, P_DIP],
    [s.tRise + 0.3 * (s.tRel - s.tRise), P_LAUNCH],
    [s.tRel, P_RELEASE],
    [s.tRel + 0.3 * (s.tLand - s.tRel), P_FOLLOW],
    [s.tLand, P_LAND],
    [s.tLand + 0.45, P_GATHER],
  ]);
}
/** Position du ballon (monde). */
export function posBalleTir(s: Tir, T: number): V3 {
  const [fx, fz] = dirVers(s);
  const main = (dy: number, av: number, hy: number): V3 => [s.p[0] + fx * av, hy + dy, s.p[2] + fz * av];
  const H0 = main(0, 0.7, 1.75);
  const jRel = s.saut;
  const Rel = main(jRel, 0.45, 3.35);
  if (T < s.tG) return H0;
  if (T < s.tRel) {
    const u = lisse((T - (s.tRise - 0.25)) / (s.tRel - s.tRise + 0.25));
    const dy = dyTir(s, T);
    const base = mel3([H0[0], 1.75, H0[2]], [Rel[0], 3.35, Rel[2]], u);
    return [base[0], base[1] + dy * u, base[2]];
  }
  if (T < s.tNet) {
    const v = (T - s.tRel) / (s.tNet - s.tRel);
    const q = mel3(Rel, s.h, v);
    return [q[0], q[1] + s.arc * Math.sin(Math.PI * v), q[2]];
  }
  const f = Math.min(1, (T - s.tNet) / 0.34);
  if (T < s.tNet + 0.34) return [s.h[0], s.h[1] - 0.4 - 3.4 * f * f, s.h[2]];
  const sol: V3 = [s.h[0], 0.4, s.h[2]];
  const w = Math.min(1, (T - s.tNet - 0.34) / Math.max(0.3, s.tNext - s.tNet - 0.34));
  const q = mel3(sol, H0, lisse(w));
  return [q[0], q[1] + 1.6 * Math.abs(Math.sin(Math.PI * w * 2.2)) * (1 - w), q[2]];
}

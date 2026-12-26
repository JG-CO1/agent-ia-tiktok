/**
 * Les bruitages communs aux cinq lieux (`src/audio/synth-longuecimetiere.ts`). Dans `lieux/<lieu>/sons.ts` :
 *   const c = chef(m, d), COM = communs(c, [bornes(d, "minuit"), bornes(d, "mars")]);   // tout est coupé à mes passages
 *   COM.S("terre-monte", t, 0.5);                       un son commun
 *   COM.sonnerie("bronze-sol", t0, t1, 0.4, { net })    toutes les frappes d'une cloche, aux instants de `sonne(L, …, t0, t1)`
 *   COM.notes("bronze", QUESTION, berceuse(t0), 0.5)     la berceuse (`"petite"` = la petite cloche ; `"boite"` = la boîte à musique)
 */
import type { chef } from "../numbers";
import { P_CLOCHE, frappes } from "./cimetiere";
import DUREES from "./durees.json";

export type SonCommun = keyof typeof DUREES;
export type OptSon = { duck?: number; duree?: number; fade?: number };
export const SFX = (n: SonCommun): string => `sfx/longuecimetiere/${n}.wav`;
export function communs(c: ReturnType<typeof chef>, passages: Array<readonly [number, number]>) {
  const S = (n: SonCommun, t: number, vol: number, o: OptSon = {}): void => {
    const q = passages.find(([x, y]) => t >= x - 0.15 && t < y); if (!q) return;
    const dur = Math.min(o.duree ?? DUREES[n], DUREES[n], q[1] + 0.2 - t); if (dur < 0.08) return;
    c.hit(SFX(n), Math.max(0, t), Math.min(vol, 0.62), { duck: o.duck ?? 0.35, duree: dur, fade: Math.max(o.fade ?? 0, dur < DUREES[n] - 0.02 ? Math.min(0.35, dur * 0.4) : 0) });
  };
  /** `net` : la cloche s'arrête d'un coup (la résonance est coupée en 0,2 s à t1). */
  const sonnerie = (n: SonCommun, t0: number, t1: number, vol: number, o: OptSon & { p?: number; net?: boolean } = {}): void => frappes(t0, t1, o.p ?? P_CLOCHE).forEach((t) => S(n, t, vol, { ...o, duree: o.net ? Math.min(o.duree ?? 9, t1 + 0.2 - t) : Math.min(o.duree ?? 2.4, 2.4), fade: o.net ? 0.15 : 0.6 }));
  const notes = (instrument: "bronze" | "petite" | "boite", N: readonly ("sol" | "la" | "si" | "re" | "do")[], T: number[], vol: number, o: OptSon = {}): void => T.forEach((t, i) => S(`${instrument}-${N[i]}` as SonCommun, t, vol, o));
  return { S, sonnerie, notes };
}

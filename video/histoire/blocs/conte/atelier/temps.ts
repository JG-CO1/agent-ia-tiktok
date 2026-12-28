/**
 * ATELIER — le temps d'un récit, calé sur les MOTS réels. PUR (aucun DOM). Un monde écrit sa table DECOUPE ([plan, scène, mot]…) puis
 * `const H = horloge(DECOUPE)` : `H.seg(d, T)` = plan courant, `H.bornes(d, plan)` = [début, fin], `H.k(d, T)` = 0..1 dans le plan.
 * `t(d, s, k)` / `f(d, s, k)` = début / fin réels du mot k de la scène s (indices : `npx tsx scripts/mots.ts <id>`).
 */
import type { Minutage, RecitBlocs } from "../../decoupage";
import { preparerConte, type DonneesConte } from "../lib";

export type Donnees = DonneesConte & { mots: Minutage["mots"]; dec: number; mw: Array<Array<[number, number]>>; rep: Array<{ scene: number; perso: string; debut: number; fin: number }>; bouche?: { ips: number; o: string } };
export const N = (c: { data: unknown }): Donnees => c.data as Donnees;
/** À exporter dans `mise.ts` : `export const preparer = preparerAtelier;` */
export function preparerAtelier(r: RecitBlocs, m: Minutage): Donnees {
  const base = preparerConte(r, m, { habitants: () => [], evenements: () => ({}) });
  const dec = -((r as unknown as { decalage_mots?: number }).decalage_mots ?? 0);
  const mw: Donnees["mw"] = m.scenes.map(() => []);
  for (const w of m.mots) (mw[w.scene] ??= []).push([w.debut + dec, w.fin + dec]);
  const rep = ((m as unknown as { repliques?: Array<Record<string, unknown>> }).repliques ?? []).map((q) => ({ scene: Number(q.scene ?? 0), perso: String(q.perso ?? q.qui ?? ""), debut: Number(q.debut) + dec, fin: Number(q.fin) + dec }));
  return { ...base, mots: m.mots, dec, mw, rep, bouche: (m as unknown as { bouche?: Donnees["bouche"] }).bouche };
}
export const t = (d: Donnees, s: number, k: number): number => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[0] ?? 0;
export const f = (d: Donnees, s: number, k: number): number => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[1] ?? 0;
/** Instant de la coupe d'un plan qui démarre sur ce mot (même règle que le moteur). */
export const cut = (d: Donnees, s: number, k: number): number => (s === 0 && k === 0 ? 0 : t(d, s, k) - d.dec - 0.06);
/** Bouche qui parle entre `a` et `b`. */
export function bavarde(T: number, a: number, b: number, g = 0): 0 | 1 | 2 {
  if (T < a || T > b) return 0;
  return ([1, 2, 1, 0, 2, 1] as const)[Math.floor((T - a) * 10 + g * 1.7) % 6];
}
/** Mot retiré de la voix après coup (`muet`, scripts/lots/muet.py) : la bouche reste fermée. */
const memoTus = new WeakMap<Donnees, boolean[][]>();
function tu(d: Donnees, s: number, k: number): boolean {
  let m = memoTus.get(d);
  if (!m) {
    memoTus.set(d, (m = []));
    for (const w of d.mots as ReadonlyArray<{ scene: number; muet?: boolean }>) (m[w.scene] ??= []).push(!!w.muet);
  }
  return m[s]?.[Math.min(k, (m[s]?.length ?? 1) - 1)] ?? false;
}
/** Bouche calée sur les mots de la scène `s`, de `k0` à `k1`. Si `scripts/bouche.py` a écrit « bouche » dans le minutage, elle suit le vrai son de la voix (à faire pour toute nouvelle vidéo) ; sinon, mouvement automatique pendant les mots. */
export function dit(d: Donnees, T: number, s: number, k0: number, k1: number): 0 | 1 | 2 {
  if (d.bouche) {
    if (T < t(d, s, k0) - 0.1 || T > f(d, s, k1) + 0.15) return 0;
    for (let k = k0; k <= k1; k++) if (tu(d, s, k) && T >= t(d, s, k) && T <= f(d, s, k)) return 0;
    const v = Number(d.bouche.o[Math.max(0, Math.round((T - d.dec) * d.bouche.ips))] ?? 0);
    return v < 2 ? 0 : v < 6 ? 1 : 2;
  }
  for (let k = k0; k <= k1; k++) if (T >= t(d, s, k) && T <= f(d, s, k) && !tu(d, s, k)) return bavarde(T, t(d, s, k), f(d, s, k), k) || 1;
  return 0;
}
export function horloge<const D extends ReadonlyArray<readonly [string, number, number]>>(DECOUPE: D) {
  type Seg = D[number][0];
  const memo = new WeakMap<Donnees, number[]>();
  const coupes = (d: Donnees): number[] => {
    let c = memo.get(d);
    if (!c) memo.set(d, (c = DECOUPE.map(([, s, k]) => cut(d, s, k))));
    return c;
  };
  const index = (d: Donnees, T: number): number => {
    const c = coupes(d);
    let i = 0;
    for (let j = 0; j < c.length; j++) if (T >= c[j] - 1e-6) i = j;
    return i;
  };
  const seg = (d: Donnees, T: number): Seg => DECOUPE[index(d, T)][0] as Seg;
  const bornes = (d: Donnees, s: Seg): [number, number] => {
    const i = DECOUPE.findIndex((q) => q[0] === s), c = coupes(d);
    return [c[i], c[i + 1] ?? d.fin];
  };
  /** Avancement 0..1 dans le plan courant. */
  const k = (d: Donnees, T: number): number => {
    const [a, b] = bornes(d, seg(d, T));
    return Math.min(1, Math.max(0, (T - a) / Math.max(0.1, b - a)));
  };
  return { seg, bornes, k, index };
}

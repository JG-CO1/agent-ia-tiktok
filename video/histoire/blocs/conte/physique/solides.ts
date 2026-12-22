/**
 * Solides d'une scène, déduits de ce qui est DESSINÉ (atelier/dessin.tsx) : ce qu'on voit est ce que le détecteur contrôle. PUR (aucun DOM).
 * Une pièce est solide si elle a un nom, ou si elle est assez grosse ; `nom: false` = traversable (tissu léger, feuillage, détail), `nom: "~…"` = souple.
 */
import { boiteDe, type Acteur, type MondePhysique, type Prise, type Solide } from "./corps";

type B = { m: Parameters<typeof boiteDe>[0]; k?: string; nom?: string | false };
export type ListeSolide = { b: B[]; c: B[]; s: B[]; p?: Array<{ m: Parameters<typeof boiteDe>[0]; alpha?: boolean }> };
const memo = new WeakMap<object, Solide[]>();
export function solidesDe(L: ListeSolide): Solide[] {
  let S = memo.get(L);
  if (S) return S;
  S = [];
  const pousse = (x: B, k: number) => {
    if (x.nom === false || (x.k === "lum" && !x.nom)) return;
    const q = boiteDe(x.m, x.nom || undefined);
    const t = [...q.h].sort((a, b) => b - a);
    if (!x.nom && (t[0] < 0.16 || t[1] < 0.08)) return; // tiges, boutons, bibelots
    const souple = !!x.nom && x.nom[0] === "~";
    if (k < 1) q.h = [q.h[0] * k, k === 0.86 ? q.h[1] : q.h[1] * k, q.h[2] * k];
    S!.push({ ...q, souple });
  };
  for (const x of L.b) pousse(x, 1);
  for (const x of L.c) pousse(x, 0.86);
  for (const x of L.s) pousse(x, 0.72);
  memo.set(L, S);
  return S;
}
/** Contrat physique d'un monde de l'atelier : à exporter dans `<monde>/physique.ts`. */
export function physiqueDe<D>(def: { acteurs: (d: D, T: number) => Acteur[]; lieu: (d: D, T: number) => string; fixe: (ou: string, d: D) => ListeSolide; mobile?: (d: D, T: number, ou: string) => ListeSolide; prises?: (d: D, T: number) => Prise[] }): (data: unknown) => MondePhysique {
  return (data) => {
    const d = data as D;
    return {
      acteurs: (T) => def.acteurs(d, T),
      solides: (T) => {
        const ou = def.lieu(d, T);
        const S = solidesDe(def.fixe(ou, d));
        return def.mobile ? [...S, ...solidesDe(def.mobile(d, T, ou))] : S;
      },
      prises: def.prises ? (T) => def.prises!(d, T) : undefined,
    };
  };
}

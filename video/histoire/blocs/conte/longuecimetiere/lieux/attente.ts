/** Lieu en attente : le cimetière, un ciel, le narrateur de dos ; un plan lent par passage. Chaque agent remplace `lieu.ts`, `plans.ts` et `sons.ts` de SON dossier. PUR. */
import { liste } from "../../atelier/dessin";
import { PL, vise, type PlanLong } from "../../atelier/longue";
import { PI, debout, type V3 } from "../../fleurs/poses";
import { plante } from "../../physique/mouvement";
import { FACE, HEURE, cimetiere, cloches, perso, type LieuLC } from "../commun";
import { TEMPS } from "../histoire";

const P: V3 = [0, 0, 16];
export const lieuVide = (id: string, heure: keyof typeof HEURE): LieuLC => ({
  id,
  acteurs: (_d, T) => [perso("moi", P, PI, plante(P, PI, 1, debout(T)), FACE.calme)],
  fixe: () => cimetiere({ saison: heure === "hiver" ? "hiver" : "automne" }),
  effets: (_d, T) => { const L = liste(); cloches(L, T); return L; },
  lumiere: () => HEURE[heure],
});
export const plansVides = (id: string): PlanLong[] => TEMPS.filter((x) => x[1] === id).map(([nom, , s, k]) => PL(id, `${id}-${nom}`, `En attente : ${nom}`, s, k, (c) => vise([3.4 - 1.4 * c.p, 3.4, 23.5], [0, 1.6, 16], 42, 0.42, 0.55)));

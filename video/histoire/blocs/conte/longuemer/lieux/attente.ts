/** Lieu en attente : le sable, la mer, un ciel, le garçon de dos ; un plan fixe par passage. Chaque agent remplace `lieu.ts`, `plans.ts` et `sons.ts` de SON dossier. PUR. */
import { liste, type ListeO } from "../../atelier/dessin";
import { PL, vise, type PlanLong } from "../../atelier/longue";
import { plante } from "../../physique/mouvement";
import { FACE, FACE_MER, HEURE, eau, mer, perso, plage, surface, ySable, type LieuLM } from "../commun";
import { TEMPS } from "../histoire";
import { debout, type V3 } from "../../fleurs/poses";

const P: V3 = [0, ySable(6), 6];
let fixe: ListeO | null = null;
export const lieuVide = (id: string, heure: keyof typeof HEURE): LieuLM => ({
  id,
  acteurs: (_d, T) => [perso("garcon", P, FACE_MER, plante(P, FACE_MER, 0.8, debout(T)), FACE.loin)],
  fixe: () => { if (!fixe) { fixe = liste(); plage(fixe); } return fixe; },
  lumiere: () => HEURE[heure],
  eaux: (_d, T) => [eau("mer", surface(mer(T)))],
  champs: () => ({ sable: true }),
});
export const plansVides = (id: string): PlanLong[] => TEMPS.filter((x) => x[1] === id).map(([nom, , s, k]) => PL(id, `${id}-${nom}`, `En attente : ${nom}`, s, k, (c) => vise([2.6 - 1.2 * c.p, 3.0, 13.5], [0, 1.6, 6], 40, 0.42, 0.5)));

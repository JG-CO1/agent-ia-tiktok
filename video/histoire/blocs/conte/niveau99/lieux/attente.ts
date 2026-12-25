/** Lieu en attente : un sol, le ciel, la tour au loin, Nino et son 0, un plan par passage dans chaque vidéo. Chaque agent remplace `lieu.ts`, `plans.ts` et `sons.ts` de SON dossier. PUR. */
import { bx, liste, type ListeO } from "../../atelier/dessin";
import { debout, type V3 } from "../../fleurs/poses";
import { plante } from "../../physique/mouvement";
import { FACE, HEURE, PE, PF, TEMPS, chiffre, cielOublies, perso, tourLoin, vise, viser, vue, type LieuAtelier, type PlanLong } from "../commun";

const P: V3 = [0, 0, 0];
let fixe: ListeO | null = null;
const nino = (T: number) => perso("nino", P, 0, plante(P, 0, 0.72, debout(T)), FACE.calme);
export const lieuVide = (id: string, heure: keyof typeof HEURE): LieuAtelier => ({
  id,
  acteurs: (_d, T) => [nino(T)],
  fixe: () => { if (!fixe) { fixe = liste(); bx(fixe, [0, -0.5, -40], [160, 1, 120], "#8FA0B8", "pave", undefined, null, undefined, "sol"); } return fixe; },
  effets: (_d, T, cam) => { const L = liste(); tourLoin(L, [22, 0, -130], { cam: cam.pos, T }); cielOublies(L, T, { centre: [0, 0, -40] }); chiffre(L, nino(T), 0, T, cam); return L; },
  lumiere: () => HEURE[heure],
});
export const plansVides = (id: string): { FILM: PlanLong[]; EP1: PlanLong[] } => ({
  FILM: TEMPS.film.filter((x) => x[1] === id).map(([nom]) => PF(id, `${id}-${nom}`, `En attente : ${nom}`, nom, (c) => vue(vise([1.6 - 0.8 * c.p, 1.7, 9], [0, 1.5, 0], 40, 0.42, 0.5), [0, 1.5, 0]))),
  EP1: TEMPS.ep1.filter((x) => x[1] === id).map(([nom]) => PE(id, `v-${id}-${nom}`, `En attente : ${nom}`, nom, (c) => vue(viser([1 - 0.6 * c.p, 1.7, 9], [0, 1.6, 0], 44, 0.5, 0.5), [0, 1.6, 0]))),
});

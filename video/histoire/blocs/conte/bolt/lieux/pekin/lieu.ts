/** Lieu « pekin » : ESSAI du socle (à remplacer entièrement par le vrai lieu). PUR. */
import { liste } from "../../../atelier/dessin";
import { ECLAIRAGES } from "../../../atelier/Scene";
import type { LieuAtelier } from "../../../atelier/longue";
import { tr } from "../../../fleurs/poses";
import { BOLT, ECH, F, PISTE, athlete, bloc, chrono, couloir, crampe, depart, lacet, nuggets, palmier, piste, point, rival, sprint, stade, trainee } from "../../commun";

const zB = (T: number) => (T < 6 ? 0 : 20 + (T - 6) * 11);
export const LIEU: LieuAtelier = {
  id: "pekin",
  acteurs: (_d, T) => {
    if (T < 6) return [3, 4, 5].map((i) => { const bo = i === 4, e = bo ? ECH.adulte : 1, d = depart(T, 1.5, 3, [couloir(i), 0, -1.1 * e], 0, e); return athlete(bo ? "bolt" : `r${i}`, d.p, 0, d.pose, bo ? BOLT.course : rival(i), { ech: e, mot: bo ? "BOLT" : undefined, plus: bo ? (L, sq, t) => lacet(L, sq as never, t, d.v) : undefined }); });
    if (T < 11) return [3, 4, 5].map((i) => { const bo = i === 4, e = bo ? ECH.adulte : 1, z = zB(T) - (bo ? 0 : 2.2); return athlete(bo ? "bolt" : `r${i}`, [couloir(i), 0, z], 0, sprint(z, e, bo ? (T - 9) / 0.7 : 0), bo ? BOLT.course : rival(i), { ech: e, mot: bo ? "BOLT" : undefined, plus: bo ? (L, sq, t) => lacet(L, sq as never, t, 10) : undefined }); });
    return [athlete("bolt", [0, 0, 50], 0, crampe(T, (T - 11) / 3), BOLT.course, { ech: ECH.adulte, face: F("plisse", "triste", "force", [0, 0], ["sueur"]) })];
  },
  fixe: () => { const L = liste(); piste(L); for (const i of [3, 4, 5]) bloc(L, [couloir(i), 0, -1.1 * (i === 4 ? 1.12 : 1)], 0, i === 4 ? 1.12 : 1); return L; },
  effets: (_d, T, cam) => { const L = liste(); stade(L, T, { z: cam.look[2] }); if (T > 6 && T < 11) trainee(L, T, [couloir(4), 0, zB(T)], 0, 0.9); chrono(L, tr(null, [9.6, 1.4, PISTE.l], [0, -2.2, 0]), "9,69", "100 M", "RECORD DU MONDE"); if (T > 11) { palmier(L, [-4, 0, 54], T); nuggets(L, tr(null, [1.6, 0, 52]), 9); } return L; },
  lumiere: () => ECLAIRAGES.jour,
};
void point;

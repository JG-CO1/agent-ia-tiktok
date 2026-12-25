/** Lieu « maison » — provisoire : le décor seul. PUR. */
import { liste } from "../../../atelier/dessin";
import { debout, type V3 } from "../../../fleurs/poses";
import { plante } from "../../../physique/mouvement";
import { FACE, HEURE, chiffre, cielOublies, perso, tourLoin, type LieuAtelier } from "../../commun";
import { decor } from "./decor";
import { DEDANS, ELIO_0, RY_U, CACHE, TOUR } from "./geo";
const G = (T: number) => { const a: V3 = DEDANS; return [perso("n99", a, -0.6, debout(T), FACE.vide), perso("elio", ELIO_0, 2.6, plante(ELIO_0, 2.6, 1.02, debout(T)), FACE.decide), perso("nino", CACHE, RY_U, debout(T), FACE.peur)]; };
export const LIEU: LieuAtelier = {
  id: "maison", acteurs: (_d, T) => G(T), fixe: () => decor(),
  effets: (_d, T, cam) => { const L = liste(); tourLoin(L, TOUR, { cam: cam.pos, T }); cielOublies(L, T, { centre: [0, 0, -60] }); G(T).forEach((a, i) => chiffre(L, a, [99, 61, 0][i], T, cam)); return L; },
  lumiere: () => ({ ...HEURE.nuit, lampes: [{ p: [3.4, 3.3, 1.0], c: "#FFDDB8", i: 26, dd: 14 }, { p: [-13, 2.2, -4.6], c: "#FFDDB8", i: 16, dd: 11 }] }),
};

/** Lieu « melbourne » : ESSAI du socle (à remplacer entièrement par le vrai lieu). PUR. */
import { liste } from "../../../atelier/dessin";
import { ECLAIRAGES } from "../../../atelier/Scene";
import type { LieuAtelier } from "../../../atelier/longue";
import { PI, tr } from "../../../fleurs/poses";
import { ECH, F, GENS, SERENA, VENUS, acteur, balle, casquette, chaise, coupDroit, court, echange, empreintes, filet, grillage, joueuse, lueur, mou, panier, revers, service, stade, tableau, tamis, vitrine, type Joueuse } from "../../commun";

const S0: [number, number, number] = [-1.2, 0, 12.4], V0: [number, number, number] = [1.4, 0, -12];
const S = (T: number, g = service(T, 1.6)): Joueuse => joueuse("serena", S0, PI, SERENA.melbourne, { geste: T < 2.4 ? g : T < 5.2 ? coupDroit(T, 3.8) : revers(T, 6.4), T, face: F("plisse", "colere", "force"), plus: (L, sq, t) => { if (T > 8) lueur(L, sq as never, t); } });
const V = (T: number): Joueuse => joueuse("venus", V0, 0, VENUS.match, { ech: ECH.adulte[1], geste: T < 4 ? coupDroit(T, 2.7) : revers(T, 5.1), T });
const C = (_T: number, q: Joueuse) => tamis(q);
export const LIEU: LieuAtelier = {
  id: "melbourne",
  ou: (_d, T) => (T < 9 ? "stade" : "compton"),
  acteurs: (_d, T) => (T < 9 ? [S(T), V(T)] : [joueuse("petite", [0.2, 0, 6.2], PI, SERENA.compton, { ech: ECH.neuf[0], T, perles: true, eRaq: 1.1 }), joueuse("grande", [-1.4, 0, 5.4], PI * 0.9, VENUS.compton, { ech: ECH.neuf[1], T, perles: true }), acteur("pere", [2.4, 0, 6.4], -2.2, 1.12, { bg: [-0.4, 0.2, -0.6], bd: [-0.3, 0.2, -0.4], jg: [0, 0, 0], jd: [0, 0, 0] }, GENS.pere, F("joie", "doux", "sourire"), { plus: (L, sq) => casquette(L, sq as never, "#F2EEE4") })]),
  fixe: (ou) => { const L = liste(); court(L, ou === "stade" ? "melbourne" : "compton"); filet(L, { trous: ou !== "stade" }); if (ou === "stade") chaise(L, [-8.4, 0, 0], PI / 2); else { grillage(L, [-12, 0, -16], [12, 0, -16]); panier(L, [3.6, 0, 7.6], 0.4); vitrine(L, [-6, 0, 2], 0.5, 23, 23, 8, true); } return L; },
  effets: (_d, T) => { const L = liste(); if (T < 9) { stade(L, T); const b = echange(T, [{ t: 1.6, p: C(T, S(1.6)) }, { t: 2.7, p: C(T, V(2.7)) }, { t: 3.8, p: C(T, S(3.8)) }, { t: 5.1, p: C(T, V(5.1)) }, { t: 6.4, p: C(T, S(6.4)) }]); balle(L, b.p, T * 9); tableau(L, tr(null, [0, 6.5, -19]), "23", "MELBOURNE", "2017", 1.6); } else { empreintes(L, [-3, 0, 9.5], [1, 0, 3.5], 9, 1); balle(L, mou(T, 9.4, [-0.6, 0, 7.4], 2.4, true), 0, true, 2); balle(L, mou(T, 9.4, [0.9, 0, 7.6], 2.4), 0, false, 2); } return L; },
  lumiere: () => ECLAIRAGES.jour,
};

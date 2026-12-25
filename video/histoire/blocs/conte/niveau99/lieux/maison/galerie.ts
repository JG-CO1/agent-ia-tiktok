/** Temporaire : planche de tous les personnages (T > 900), pour régler le socle. */
import { bx, liste, type ListeO } from "../../../atelier/dessin";
import { debout, type V3 } from "../../../fleurs/poses";
import { plante } from "../../../physique/mouvement";
import { FACE, HEURE, bille, chiffre, eclat, habitant, onde, perso, photo, type Cam3, type LieuAtelier, type Nom } from "../../commun";
const RANG: Array<[Nom, number, number, object, number?]> = [["nino0", -9.4, 0, {}], ["nino6", -8.5, 0, {}], ["nino", -7.2, 0, {}], ["nino", -5.8, 0, { n: 41, id: "n41" }], ["nino", -4.4, 0, { n: 97, id: "n97" }], ["elio8", -3.1, 0, {}], ["elio14", -1.6, 0, {}], ["elio", 0.2, 0, {}], ["elio", 2.2, 0, { eteint: 1, id: "e2" }], ["mere", 4.1, 0, {}], ["fils", 5.6, 0, {}], ["voisine", 7.0, 0, {}], ["elio", 9.0, 0, { eteint: 0.5, id: "e3" }]];
const RANG2: Array<[Nom, number, number, object, number?]> = [["n99", -8.6, 0, {}], ["n99", -5.2, 0, { n: 45, id: "x45" }], ["n99", -2.6, 0, { n: 0, id: "x0", etiquette: 1 }], ["boulanger", 0.2, 0.5, {}], ["bako", 3.8, 0, {}], ["g40", 7.0, 0, {}], ["g60", 9.8, 0, {}]];
let fx: ListeO | null = null;
const gens = (T: number) => [...RANG.map(([n, x, ry, o]) => { const p: V3 = [x, 0, 0]; return perso(n, p, ry, plante(p, ry, n === "nino" ? 0.72 : 1, debout(T)), FACE.calme, o); }), ...RANG2.map(([n, x, ry, o]) => { const p: V3 = [x, 0, 30]; return perso(n, p, ry, debout(T), FACE.vide, o); }), ...Array.from({ length: 12 }, (_, i) => habitant(`h${i}`, i, [-13.5 + i * 2.7, 0, 60], 0, null, FACE.calme, { T }))];
export const GALERIE: Pick<LieuAtelier, "acteurs" | "fixe" | "effets" | "lumiere"> = {
  acteurs: (_d, T) => gens(T),
  fixe: () => { if (!fx) { fx = liste(); bx(fx, [0, -0.5, 30], [60, 1, 90], "#8FA0B8", "pave", undefined, null, undefined, "sol"); bx(fx, [0, 4, -4], [40, 9, 0.4], "#B8C4D8", "platre"); bx(fx, [0, 4, 26], [40, 9, 0.4], "#B8C4D8", "platre"); bx(fx, [0, 4, 56], [44, 9, 0.4], "#B8C4D8", "platre"); photo(fx, [-3, 3.6, -3.78], 0, { s: 1.8 }); photo(fx, [0, 3.6, -3.78], 0, { s: 1.8, noms: 1 }); photo(fx, [3, 3.6, -3.78], 0, { s: 1.8, noms: 0, grand: 0 }); } return fx; },
  effets: (_d, T, cam) => { const L = liste(); const N = [0, 0, 0, 41, 97, 0, 12, 61, 61, 0, 0, 44, 61, 99, 45, 0, 30, 20, 40, 60, 23, 31, 17, 35, 27, 14, 52, 38, 33, 46, 29, 9]; gens(T).forEach((a, i) => chiffre(L, a, N[i], T, cam as Cam3, { id: a.id, fixe: true, roule: i === 2 ? { t0: T - 0.2, de: 9, vers: 10 } : undefined })); bille(L, [-6, 3.4, 1], { T, cam: cam as Cam3, dedans: "ecole" }); bille(L, [-4.6, 3.4, 1], { T, cam: cam as Cam3, doree: true }); bille(L, [6, 3.6, 1], { T, cam: cam as Cam3, dedans: "maman", etiquette: "SAUVEGARDE" }); eclat(L, [8, 3.6, 1], T, T - 0.3, { cam: cam as Cam3, doree: true }); onde(L, [-8.6, 3.4, 1], 0, T, T - 0.2, { r: 1 }); return L; },
  lumiere: () => HEURE.jour,
};

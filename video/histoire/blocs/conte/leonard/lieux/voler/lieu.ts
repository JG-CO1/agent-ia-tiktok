/** Lieu « voler » (ESSAI des outils, à remplacer). PUR. */
import { bx, liste } from "../../../atelier/dessin";
import { ECLAIRAGES } from "../../../atelier/Scene";
import type { LieuAtelier } from "../../../atelier/longue";
import { debout, tr, type V3 } from "../../../fleurs/poses";
import { mainDe } from "../../../physique/mouvement";
import * as E from "../../commun";

const F = E.F;
export const essai = (T: number): number => Math.floor(T / 2) % 11;
const A = E.LEO, G = E.GENS, FEM = ["caterina", "mamie", "lisa"], ROB = ["pere", "laurent", "moine"];
const rang = (n: number, i: number, k = 1.45): V3 => [(i - (n - 1) / 2) * k, 0, 0];
export const LIEU: LieuAtelier = {
  id: "voler",
  acteurs: (_d, T) => {
    const e = essai(T);
    if (e === 0) return ([["petit", 0.58], ["apprenti", 0.86], ["maitre", 1], ["milan", 1], ["gris", 1], ["vieux", 1]] as const).map(([n, k], i) => E.leonard(n, rang(6, i, 1.7), 0, k, debout(T + i), A[n], F("normal", "plat", "sourire"), { plus: n === "maitre" ? (L, sq, t) => E.cape(L, sq, "#8A3A4A", t, 0.3) : undefined }));
    if (e === 1 || e === 2) return Object.entries(G).slice(e === 1 ? 0 : 9, e === 1 ? 9 : 18).map(([n, s], i, t) => (FEM.includes(n) || ROB.includes(n) ? E.robe : E.acteur)(n, rang(t.length, i), 0, n === "francois" ? 1.12 : 1, debout(T + i), s as never, F("normal", "plat", "sourire"), { plus: (L, sq, tt) => { if (n === "moine") E.capuche(L, sq, tt); if (n === "sforza") E.collier(L, sq); if (n === "francois") { E.collier(L, sq); E.plumeToque(L, sq, tt); E.barbe(L, sq as never, G.francois.poil, "courte"); } } }) as never);
    if (e === 5) return [E.leonard("leo", [0, 1.55, 0.3], 0, 1, { ...debout(T), bg: [-0.4, 0.5, -0.4], bd: [-0.4, 0.5, -0.4] }, A.milan, F("joie", "haut", "rire"))];
    if (e === 8) return [E.chevalier("ch1", [-1.3, 0, 0], 0, 1, debout(T), { visiere: 0, ouvert: 0 }), E.chevalier("ch2", [1.3, 0, 0], -0.2, 1, { ...debout(T), bd: [-2.6, 0.2, -0.3] }, { visiere: 1, ouvert: 1, a: T })];
    if (e === 9) return [E.leonard("leo", [-1.5, 0, 0.4], 0.5, 1, { ...debout(T), bd: [-1.35, -0.1, -0.5] }, A.gris, F("normal", "doux", "doux"), { plus: (L, sq) => E.pinceau(L, mainDe(sq as never, "d")) })];
    return [];
  },
  fixe: () => { const L = liste(); bx(L, [0, -0.1, 0], [40, 0.2, 40], "#9A7A58", "bois"); return L; },
  mobile: (_d, T) => {
    const L = liste(), e = essai(T);
    if (e === 3) { E.carnet(L, tr(null, [-0.75, 1.5, 0], [-0.3, 0.1, 0]), 1, 1.5, "machines", 1); E.carnet(L, tr(null, [1.1, 1.5, 0], [0, -0.3, 0]), 0, 1.2); E.plumeOie(L, tr(null, [0.5, 1.5, 0.4]), 1); E.pinceau(L, tr(null, [1.8, 1.5, 0]), "#C85A72", 1); E.bougie(L, [-2.2, 1, 0], T, 1.4); }
    if (e === 4) (["parachute", "char", "robot", "aile", "vis", "lyre", "arbalete", "cheval", "homme", "oiseau", "coeur", "main", "lion", "fleur"] as const).forEach((n, i) => { const M = tr(null, [-6 + (i % 7) * 2, i < 7 ? 3.4 : 1.3, 0]); if (i % 2) E.page(L, M, n, 1, 2.6); else E.encre(L, M, n, i === 0 ? 0.6 : 1, 0.85); });
    if (e === 5) E.machineAiles(L, tr(null, [0, 3.2, 0], [0.1, 0, 0]), 0.1, 1);
    if (e === 6) { E.parachute(L, tr(null, [-2.6, 1.2, 0], [0, 0.5, 0]), 1, 1, T); E.visAerienne(L, tr(null, [3.2, 0, 0]), T, 1); }
    if (e === 7) { E.charCouvert(L, tr(null, [-1.6, 0, 0], [0, 0.5, 0]), T, T, 1); E.roue(L, tr(null, [2.4, 1, 0]), 0.9, T); E.engrenage(L, tr(null, [4.2, 1.2, 0]), 0.7, T); }
    if (e === 9) { const M = E.chevalet(L, tr(null, [0.6, 0, 0], [0, -0.3, 0])); E.joconde(L, M, 1.25, 0.5, 0); }
    if (e === 10) { E.joconde(L, tr(null, [-1.3, 1.5, 0]), 1.5, 1, 0); E.joconde(L, tr(null, [1.3, 1.5, 0]), 1.5, 1, 1, true); }
    return L;
  },
  lumiere: () => ECLAIRAGES.interieur,
};

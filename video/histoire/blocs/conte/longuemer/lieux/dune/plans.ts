/** Plans du lieu « dune » : une caméra par plan (60). PUR. Personnages entiers par défaut ; jamais deux fois de suite le même cadre ; un lent mouvement partout. */
import type { Cam } from "../../../../maths";
import type { CtxGen } from "../../../../types";
import type { EtatA } from "../../../atelier/Scene";
import { PL, vise, type PlanLong } from "../../../atelier/longue";
import type { Donnees } from "../../../atelier/temps";
import { PI, borne, k01, lisse, mel, type V3 } from "../../../fleurs/poses";
import { CABANE, FACE_MER, Y_PROM, Z_CAB_AV, ou as corps } from "../../commun";
import { P_LEVE } from "../ponton/jeu";
import { M_ASSISE } from "../rochers/decor";
import { COUPE, K, ouDe, type Seg } from "./coupe";
import { CH, PO } from "./decor";
import { G0, P_BOND, P_DEHORS, P_ECHOUE, P_GLACIER, P_SEUL, jeu, qui, tour } from "./jeu";

const D = (c: CtxGen) => c.data as Donnees, Y = Y_PROM, T30 = (c: CtxGen) => Math.round(c.T * 30) / 30;
type Cine = NonNullable<EtatA["cine"]>;
const PRES: Cine = { ouverture: 0.0006, flou: 0.006 }, MOYEN: Cine = { ouverture: 0.00035, flou: 0.0045 }, NET: Cine = { ouverture: 0.00008, flou: 0.0014 };
type R = { cam: Cam; cine?: Cine; fx?: EtatA["fx"]; brouillard?: EtatA["brouillard"] };
const m = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** Étalonnage de chaque moment. */
function ton(s: Seg): { cine: Cine; brouillard: EtatA["brouillard"] } {
  const ou = ouDe(s), bas = ["FLA-1", "LOU-1", "TOUR", "GLA-1", "ARR-1", "ARR-2", "ARR-3", "VIE-1", "VIE-2", "DUN-1", "LEV-1", "LEV-2", "LEV-3", "ATT-1", "PAP-1", "COU-1"].includes(s);
  if (ou === "fete") return bas ? { cine: { bloom: 0.36, seuil: 1.2, chaud: 0.02, sat: 1.12, contraste: 1.06, vignette: 0.32, ombres: [0.9, 0.97, 1.14] }, brouillard: ["#3A4478", 40, 190] } : { cine: { bloom: 0.42, seuil: 1.15, chaud: 0.03, sat: 1.12, contraste: 1.05, vignette: 0.28 }, brouillard: ["#6E72A8", 60, 260] };
  if (ou === "souvenir") return { cine: { bloom: 0.34, seuil: 1.25, chaud: 0.06, sat: 1.12, vignette: 0.24 }, brouillard: ["#F2D2A6", 60, 260] };
  if (ou === "cabane") return { cine: { bloom: 0.36, seuil: 1.2, chaud: 0.05, sat: 1.08, contraste: 1.04, vignette: 0.34 }, brouillard: ["#3A2E34", 14, 60] };
  if (ou === "versant") return { cine: { bloom: 0.3, seuil: 1.3, chaud: -0.02, sat: 1.04, contraste: 1.06, vignette: 0.34 }, brouillard: ["#3A4A70", 16, 110] };
  if (ou === "porte") return { cine: { bloom: 0.36, seuil: 1.2, chaud: 0.03, sat: 1.1, contraste: 1.05, vignette: 0.3 }, brouillard: ["#4A5E90", 24, 90] };
  if (ou === "fenetre") return { cine: { bloom: 0.32, seuil: 1.25, chaud: 0.03, sat: 1.08, contraste: 1.04, vignette: 0.3 }, brouillard: ["#C8CCD8", 60, 320] };
  if (s.startsWith("AUB")) return { cine: { bloom: 0.36, seuil: 1.2, chaud: 0.05, sat: 1.12, contraste: 1.04, vignette: 0.22 }, brouillard: ["#EBC4B8", 70, 280] };
  if (["TAS-1", "TAS-2", "MER-1", "MER-2", "TOI-1", "TOI-2", "FIN-1"].includes(s)) return { cine: { bloom: 0.36, seuil: 1.2, chaud: 0.04, sat: 1.12, contraste: 1.04, vignette: 0.26 }, brouillard: ["#D8A8A8", 70, 300] };
  return { cine: { bloom: 0.4, seuil: 1.18, chaud: 0.01, sat: 1.1, contraste: 1.05, vignette: 0.28 }, brouillard: ["#5E6EA4", 60, 260] };
}
const pl = (id: Seg, titre: string, f: (c: CtxGen, k: number) => R): PlanLong => {
  const [, s, w] = COUPE.find((x) => x[0] === id)!, q = ton(id);
  return PL("dune", id, titre, s, w, (c) => { const r = f(c, lisse(c.p)); return { cam: r.cam, fx: r.fx, brouillard: r.brouillard ?? q.brouillard, cine: { ...q.cine, ...r.cine } } as EtatA; });
};
/** De `p` vers `s` (placé en sx, sy de l'écran), mise au point sur `s` ou `net`. */
const vue = (p: V3, s: V3, fov: number, sx: number, sy: number, cine: Cine = MOYEN, net?: V3): R => ({ cam: vise(p, s, fov, sx, sy), cine: { ...cine, focus: dist(p, net ?? s) } });
const va = (a: V3, b: V3, s: V3, s2: V3, fov: number, fov2: number, sx = 0.5, sy = 0.52, cine: Cine = MOYEN, net?: V3) => (_c: CtxGen, k: number): R => vue(m(a, b, k), m(s, s2, k), mel(fov, fov2, k), sx, sy, cine, net);
const pied = (c: CtxGen, id: string): V3 => qui(jeu(D(c), T30(c)), id).p;
const [cx, cy, cz] = CABANE, G = (h: number): V3 => [G0[0], Y + h, G0[2]], S = (h: number): V3 => [P_SEUL[0], P_SEUL[1] + h, P_SEUL[2]], ROC: V3 = [-43.85, 3.2, -3.1];
/** LE demi-tour : la caméra tourne avec lui, toujours devant son visage, puis recule jusqu'au cadre de la toute première image. */
export function camTour(d: Donnees, T: number): R {
  const q = tour(d, T), a = FACE_MER + q.cam, r = mel(mel(4.15, 3.75, Math.sin(Math.min(1, q.cam / PI) * PI)), 6.2, q.recul), v = k01(T, K(d).mer + 0.4, K(d).gens + 0.6), tr0 = 0.02 * v * Math.sin(T * 31);
  const p: V3 = [G0[0] + r * Math.sin(a) + 0.2 * q.recul, Y + mel(1.42 + 1.25 * (1 - k01(q.cam, 0.0, 1.15)), 1.05, q.recul) + tr0, G0[2] + r * Math.cos(a)];
  return vue(p, G(mel(1.24, 1.25, q.recul)), mel(47, 52, q.recul), 0.5, mel(0.52, 0.66, q.recul), { ouverture: mel(0.0003, 0.0001, q.recul), flou: 0.004 });
}

export const PLANS: PlanLong[] = [
  // ================================================================= Il se retourne
  pl("FLA-1", "Dans la flaque : trois coups. Une flaque sur la promenade, trois lumières jaunes à ses pieds", va([1.8, 6.1, 18.4], [1.2, 5.9, 18.9], [0.3, Y + 0.95, 23.9], [0.3, Y + 0.95, 23.9], 41, 39, 0.5, 0.47)),
  pl("LOU-1", "Lou m'a pris la main. « Vas-y. » : côte à côte, face à la mer", va([-1.5, 5.0, 18.0], [-0.5, 4.9, 18.7], [0.5, Y + 1.14, 24.2], [0.52, Y + 1.16, 24.2], 34, 32, 0.5, 0.53)),
  pl("TOUR", "Et je me suis retourné. Dos à la mer : le tour complet, la caméra avec lui, la vague qui se lève derrière", (c) => camTour(D(c), c.T)),
  pl("GLA-1", "Le marchand de glaces a tout lâché : quatre cornets en l'air", va([P_GLACIER[0] + 1.5, 5.1, 17.4], [P_GLACIER[0] + 0.9, 5.0, 17.9], [P_GLACIER[0], Y + 1.7, 24], [P_GLACIER[0], Y + 1.75, 24], 42, 40, 0.5, 0.52)),
  pl("ARR-1", "Et puis d'un coup, plus un bruit : le cadre de la toute première image, la vague s'arrête", (_c, k) => vue(m([0.2, 3.45, 30.4], [0.1, 3.55, 31.5], k), G(1.25), 52, 0.5, 0.66, NET)),
  pl("ARR-2", "Derrière moi, les vagues s'étaient arrêtées : lui, les yeux qui glissent de côté, la lèvre de la vague au-dessus", va([2.3, 3.0, 29.3], [1.8, 2.9, 28.8], G(1.3), G(1.3), 46, 44, 0.36, 0.6)),
  pl("ARR-3", "Net. Suspendues dans l'air : sous le rouleau, les gouttes et une mouette arrêtées", va([-12.6, 5.3, 18.2], [-10.9, 5.1, 18.6], [0, Y + 1.7, 23.4], [0, Y + 1.6, 23.4], 46, 45, 0.62, 0.66, NET)),
  pl("VIE-1", "Et pour la première fois de ma vie : son visage s'ouvre", va([1.3, 4.3, 29.2], [0.6, 4.2, 27.4], G(1.4), G(1.6), 36, 33, 0.5, 0.55, PRES)),
  pl("VIE-2", "J'ai vu ce qu'il y avait derrière nous : de dos, la rue, les murs aveugles, la dune et une lumière", va([1.0, 5.2, 18.9], [0.55, 5.4, 18.1], G(1.1), G(1.1), 52, 53, 0.5, 0.71, NET)),
  pl("DUN-1", "Une dune : on avance dans la rue, elle monte derrière les toits", va([0.5, 4.2, 27.4], [0.2, 5.6, 33.0], [0, 14.5, 60], [0, 15.2, 60], 42, 40, 0.5, 0.42, NET)),
  pl("DUN-2", "Tout en haut, une vieille cabane : la caméra gravit la dune", va([6.4, 13.4, 46.5], [4.4, 16.6, 51.5], [cx, cy + 0.9, cz - 1.7], [cx, cy + 1.3, cz - 1.7], 38, 36, 0.5, 0.48, NET)),
  // ================================================================= La cabane, morceau par morceau
  pl("PLA-1", "Au-dessus de la porte, une planche jaune", va([3.9, 17.6, 56.6], [2.4, 18.6, 58.0], [cx + 1.05, cy + 1.3, Z_CAB_AV], [cx + 1.0, cy + 2.35, Z_CAB_AV], 38, 34, 0.5, 0.5)),
  pl("PLA-2", "Avec un œil peint dessus : on s'approche de l'œil", va([-0.4, 19.0, 58.7], [0.5, 19.35, 59.6], [cx + 1.1, cy + 2.52, Z_CAB_AV - 0.2], [cx + 1.25, cy + 2.55, Z_CAB_AV - 0.2], 28, 25, 0.5, 0.5)),
  pl("OEI-1", "Un œil plus gros que l'autre : la barque jaune de ses cinq ans, l'avant et ses deux yeux", va([-21.9, 2.35, 15.9], [-21.2, 2.05, 14.6], [-20.5, 1.4, 8.7], [-20.5, 1.42, 8.7], 34, 33, 0.5, 0.52)),
  pl("FEN-1", "À la fenêtre, une lampe : une main la tient, on ne voit qu'elle", va([1.5, 18.5, 57.0], [1.0, 18.7, 57.7], [cx - 0.7, cy + 1.85, 62.4], [cx - 0.75, cy + 1.9, 62.4], 30, 28, 0.3, 0.52)),
  pl("HOM-1", "Et un homme qui la tient : il est assis derrière sa fenêtre, il regarde en bas", va([-0.9, 18.7, 56.7], [-0.65, 18.85, 57.8], [cx - 0.6, cy + 1.8, 62.6], [cx - 0.72, cy + 1.9, 62.6], 34, 31, 0.5, 0.52)),
  // ================================================================= Trois coups, dans l'autre sens
  pl("LEV-1", "J'ai levé ma lampe de poche : à bout de bras, vers la dune", va([-2.4, 3.1, 29.9], [-1.9, 3.0, 29.4], G(1.5), G(1.55), 42, 41, 0.54, 0.56)),
  pl("LEV-2", "Elle marchait à peine : il tape dessus, elle tremble", va([1.9, 4.2, 27.9], [1.5, 4.1, 27.4], G(1.5), G(1.52), 36, 34, 0.5, 0.52, PRES)),
  pl("LEV-3", "Un coup. Deux coups. Trois coups : de dos, vers la petite lumière tout en haut", va([-1.5, 5.2, 18.3], [-1.15, 5.1, 18.8], G(1.35), G(1.4), 52, 51, 0.6, 0.71, NET)),
  pl("ATT-1", "Je t'attends : son visage dans la lumière de sa lampe", va([-0.95, 4.2, 27.1], [-0.8, 4.2, 26.8], G(1.72), G(1.74), 30, 29, 0.5, 0.5, PRES)),
  pl("HAU-1", "Là-haut, l'homme a plus bougé : par-dessus son épaule, la fenêtre, la mer arrêtée et la petite lampe jaune, en bas", va([cx - 0.2, 19.95, 65.38], [cx - 0.26, 19.9, 65.2], [cx - 0.62, cy + 1.85, 62.4], [cx - 0.6, cy + 1.85, 62.4], 56, 53, 0.5, 0.5, NET)),
  pl("SOR-1", "Et puis il est sorti : il se baisse sous la porte", va([5.4, 17.6, 57.2], [4.7, 17.4, 57.6], [1.3, cy + 0.95, 61.6], [1.35, cy + 0.15, 60.9], 43, 43, 0.5, 0.52)),
  pl("SOR-2", "Plus vieux. La barbe toute blanche : on remonte jusqu'à son visage", va([-0.9, 16.9, 54.6], [-0.2, 17.3, 55.9], [P_DEHORS[0], P_DEHORS[1] + 1.5, P_DEHORS[2]], [P_DEHORS[0], P_DEHORS[1] + 1.95, P_DEHORS[2]], 38, 31, 0.5, 0.52)),
  pl("PAP-1", "Papa", va([0.55, 4.0, 27.5], [0.45, 4.0, 27.2], G(1.6), G(1.62), 34, 33, 0.5, 0.5, PRES)),
  // ================================================================= La course, le bond
  pl("COU-1", "J'ai couru : il fonce vers nous dans la rue, la mer arrêtée derrière lui", (c, k) => { const p = pied(c, "garcon"); return vue(m([1.5, 3.2, 37.6], [1.2, 3.6, 38.2], k), [p[0], p[1] + 1.2, p[2]], 40, 0.5, 0.62, NET); }),
  pl("COU-2", "Dans le sable, à fond : le sable gicle, on court à côté de lui", (c, k) => { const p = pied(c, "garcon"); return vue([p[0] + mel(3.0, 2.3, k), p[1] + mel(5.2, 5.4, k), p[2] + mel(5.3, 5.6, k)], [p[0], p[1] + 1.12, p[2] - 0.1], 44, 0.47, 0.67, NET); }),
  pl("COU-3", "Jusqu'en haut : papa ouvre les bras", (c, k) => { const p = pied(c, "garcon"); return vue(m([9.6, 15.0, 49.4], [8.2, 15.2, 50.8], k), [mel(p[0], P_BOND[0], 0.5), mel(p[1], P_BOND[1], 0.5) + 1.1, mel(p[2], P_BOND[2], 0.5)], mel(57, 47, k), 0.5, 0.5, NET); }),
  pl("BON-1", "Et il m'a attrapé : le même geste, le même cadre qu'au ponton", (_c, k) => vue(m([P_BOND[0] + 2.9, P_BOND[1] + 0.8, P_BOND[2] - 8.6], [P_BOND[0] + 2.5, P_BOND[1] + 0.7, P_BOND[2] - 8.4], k), [P_BOND[0], P_BOND[1] + 1.95, P_BOND[2]], 40, 0.5, 0.52, MOYEN)),
  pl("BON-2", "Comme quand j'avais cinq ans : le ponton doré, papa jeune, la mouette", (_c, k) => vue(m([P_LEVE[0] + 2.5, P_LEVE[1] + 0.7, P_LEVE[2] - 8.4], [P_LEVE[0] + 2.1, P_LEVE[1] + 0.6, P_LEVE[2] - 8.2], k), [P_LEVE[0], P_LEVE[1] + 1.95, P_LEVE[2]], 40, 0.5, 0.52, MOYEN)),
  pl("BON-3", "« T'as vu ma lampe, moussaillon. » : ses mains sur mes épaules", va([4.2, 17.0, 54.0], [3.4, 16.9, 54.7], [1.4, 16.75, 59.9], [1.42, 16.75, 59.9], 41, 40, 0.5, 0.5)),
  // ================================================================= Ce que papa raconte
  pl("REC-1", "La nuit de la tempête : dans la cabane, sur un bout de bateau, il raconte", va([1.6, 2.1, -4.7], [1.1, 2.0, -4.2], [0.1, 1.3, 2.2], [0.0, 1.3, 2.2], 36, 34, 0.5, 0.52)),
  pl("REC-2", "Son bateau s'était cassé de l'autre côté de la dune : l'avant ici, l'arrière là", va([-3.6, 3.7, -1.9], [-2.0, 3.2, -1.0], [2.9, 0.95, 5.2], [3.1, 0.95, 5.4], 44, 40, 0.5, 0.54, NET)),
  pl("REC-3", "Lui, il était vivant : trempé, debout", va([-3.9, 2.0, 1.7], [-3.3, 1.95, 2.3], [P_ECHOUE[0] + 0.3, P_ECHOUE[1] + 1.45, P_ECHOUE[2]], [P_ECHOUE[0] + 0.2, P_ECHOUE[1] + 1.5, P_ECHOUE[2]], 41, 39, 0.45, 0.52)),
  pl("REC-4", "Et pour rentrer chez nous, y'avait qu'un seul chemin : la dune, et la lueur de la ville derrière", va([-3.3, 2.9, 1.0], [-2.7, 3.3, 0.6], [P_ECHOUE[0], P_ECHOUE[1] + 1.5, P_ECHOUE[2]], [P_ECHOUE[0], P_ECHOUE[1] + 1.5, P_ECHOUE[2]], 46, 48, 0.42, 0.68, NET)),
  pl("REC-5", "Marcher vers la maison. Et donc tourner le dos à la mer : il se détourne, elle gronde derrière lui", va([2.0, 3.8, 15.2], [1.3, 3.7, 14.4], [P_ECHOUE[0], P_ECHOUE[1] + 1.45, P_ECHOUE[2]], [P_ECHOUE[0], P_ECHOUE[1] + 1.5, P_ECHOUE[2]], 38, 36, 0.52, 0.55)),
  pl("REC-6", "Il a pas hésité : il monte", (c, k) => { const p = pied(c, "pere"); return vue([p[0] + mel(6.0, 5.6, k), p[1] + mel(1.9, 2.3, k), p[2] + mel(1.0, 2.2, k)], [p[0], p[1] + 1.4, p[2]], 41, 0.52, 0.54, MOYEN); }),
  pl("REC-7", "Y'avait quelque chose de plus important qu'elle. Nous : sa main se pose sur mon épaule", va([-1.9, 1.8, -4.4], [-1.0, 1.75, -3.3], [0.0, 1.3, 2.2], [0.05, 1.35, 2.2], 36, 33, 0.5, 0.52)),
  // ----------------------------------------------------------------- l'eau
  pl("EAU-1", "Sauf que celui qui lui a tourné le dos : arrivé en haut, la ville à ses pieds", va([6.9, 20.0, 66.6], [6.3, 19.7, 65.9], S(1.5), S(1.5), 44, 43, 0.36, 0.58, NET)),
  pl("EAU-2", "Il a plus le droit de redescendre : tout petit, tout en haut", va([-2.8, 9.9, 46.8], [-1.6, 9.5, 46.0], [2.4, 17.2, 60.6], [2.4, 17.3, 60.6], 38, 40, 0.52, 0.44, NET)),
  pl("EAU-3", "Il avait essayé : un pas vers le bas", va([8.9, 16.0, 58.2], [8.3, 15.8, 58.3], [P_SEUL[0], P_SEUL[1] + 1.35, 59.9], [P_SEUL[0], P_SEUL[1] + 1.2, 59.7], 38, 37, 0.52, 0.53)),
  pl("EAU-4", "À chaque pas, l'eau montait : trois pas, trois marches d'eau dans la ville", va([7.2, 25.2, 66.2], [6.6, 24.6, 65.2], [0.6, 6.4, 42], [0.5, 6.0, 41], 50, 48, 0.5, 0.52, NET)),
  pl("EAU-5", "Vers nos maisons. Vers nous : l'eau vient jusqu'à la marche, et s'arrête", va([1.7, 2.6, -9.0], [0.9, 2.3, -7.9], [0.1, 1.55, 0], [0, 1.6, 0], 40, 38, 0.5, 0.49)),
  pl("EAU-6", "Alors il est resté là-haut, tout près : l'eau redescend", va([0.9, 8.4, 29.2], [0.5, 9.6, 27.8], [1.8, 14.0, 58], [1.8, 14.0, 58], 45, 43, 0.5, 0.32, NET)),
  // ----------------------------------------------------------------- sept hivers
  pl("HIV-1", "Pendant sept ans. Il voyait maman, tous les soirs : un seul cadre, sept hivers", va([0.75, 2.75, 5.3], [0.35, 2.7, 4.7], [0.05, 1.85, 0.4], [0.0, 1.85, 0.4], 40, 38, 0.5, 0.5, NET)),
  pl("HIV-2", "Avec ses deux tasses : maman, vue de là-haut", va([-3.4, 25.5, 60.4], [-3.6, 25.5, 60.4], [M_ASSISE[0] + 0.3, 3.3, M_ASSISE[2]], [M_ASSISE[0] + 0.45, 3.2, M_ASSISE[2]], 6.4, 4.7, 0.5, 0.52, NET)),
  pl("CRE-1", "Il criait : les mains en porte-voix", va([0.6, 16.6, 53.6], [1.2, 16.6, 54.3], S(1.55), S(1.6), 38, 36, 0.5, 0.53)),
  pl("CRE-2", "Mais avec le bruit des vagues, personne l'entendait : elle, tout près ; lui, minuscule, là-haut", va([-46.6, 4.5, -10.2], [-46.2, 4.3, -9.7], [M_ASSISE[0], 3.15, M_ASSISE[2]], [M_ASSISE[0], 3.2, M_ASSISE[2]], 48, 46, 0.66, 0.68, { ouverture: 0.00006, flou: 0.001 })),
  pl("LAM-1", "Alors chaque soir, il allumait sa lampe : un, deux, trois", va([5.0, 17.5, 53.0], [4.5, 17.3, 53.8], S(1.75), S(1.8), 38, 36, 0.46, 0.54)),
  pl("LAM-2", "En attendant que quelqu'un se retourne : aujourd'hui, tous les deux devant la cabane", va([3.6, 17.5, 53.2], [2.9, 17.3, 54.2], [1.95, 17.05, 60.2], [1.95, 17.1, 60.2], 39, 37, 0.5, 0.51)),
  // ================================================================= Le lendemain matin
  pl("AUB-1", "Et le lendemain matin : l'ombre des toits se retire de la plage", va([-27, 12.5, -10], [-23.5, 11.2, -8], [-8, 2.0, 17], [-7, 2.2, 18], 44, 43, 0.5, 0.55, NET)),
  pl("AUB-2", "On a découvert un truc : deux cents visages, éclairés de face", va([-8.6, 9.6, 27.0], [-10.6, 8.6, 25.4], [-12.6, 1.6, 10.4], [-12.6, 1.6, 10.2], 42, 40, 0.5, 0.52, NET)),
  pl("AUB-3", "Que personne avait jamais vu : le facteur, le glacier, madame Perle, papa, moi, maman, Lou", va([-1.8, 17.5, 62.0], [-0.6, 17.2, 61.4], [-0.35, 13.9, 55.2], [-0.35, 13.9, 55.2], 48, 47, 0.5, 0.52)),
  pl("AUB-4", "Chez nous, le soleil se lève derrière : la cabane en ombre, le soleil sort de la dune", va([-4.6, 10.6, 43.6], [-3.4, 11.4, 44.8], [0, 13.4, 55], [0, 13.9, 55.5], 46, 44, 0.5, 0.6, NET)),
  // ================================================================= Trois tasses
  pl("TAS-1", "Et le soir, on sort trois tasses : trois, posées sur la pierre", va([-42.4, 4.5, -10.3], [-43.0, 4.25, -9.5], ROC, [ROC[0], 3.15, ROC[2]], 34, 32, 0.5, 0.53)),
  pl("TAS-2", "Y'en a plus une seule qui refroidit : elles fument, on boit", va([-46.6, 4.3, -8.6], [-46.0, 4.1, -8.2], [ROC[0], 3.0, ROC[2]], [ROC[0], 2.95, ROC[2]], 42, 41, 0.5, 0.52)),
  pl("MER-1", "La mer nous a jamais oubliés : elle respire, toute douce", va([-38.6, 5.6, 3.6], [-39.6, 4.9, 1.0], [-50, 1.6, -30], [-51, 1.6, -30], 42, 40, 0.5, 0.58, NET)),
  pl("MER-2", "Elle attendait juste qu'on regarde ailleurs : vus de la mer, ils tournent la tête", va([-40.4, 3.0, -17.4], [-41.6, 3.3, -14.6], ROC, ROC, 34, 32, 0.5, 0.55)),
  pl("TOI-1", "Alors peut-être que derrière toi aussi : eux, de dos, on s'approche", va([-40.6, 6.2, 7.4], [-42.2, 5.6, 4.9], [-43.85, 3.7, -2.6], [-43.85, 3.7, -2.6], 38, 37, 0.5, 0.56)),
  pl("TOI-2", "Y'a quelqu'un qui allume sa lampe, tous les soirs : la ville, la dune, trois coups tout en haut", va([-19, 7.4, -12], [-14.5, 7.6, -7], [0, 13.4, 52], [0, 13.8, 52], 34, 32, 0.52, 0.46, NET)),
  pl("FIN-1", "Et toi, pour qui tu te retournerais ? : trois silhouettes, trois tasses ; il se retourne vers nous et allume sa lampe", (c) => { const k = borne(c.t / 11.8), a = mel(-0.12, 0.09, lisse(k)), r = mel(9.0, 7.7, 0.55 * k + 0.45 * lisse(k)); return vue([-43.85 + r * Math.sin(a), mel(5.35, 5.0, k), -2.6 + r * Math.cos(a)], [-43.85, 3.75, -2.6], 38, 0.5, 0.635, { ouverture: 0.00022, flou: 0.0036 }); }),
];
void corps; void CH; void PO;

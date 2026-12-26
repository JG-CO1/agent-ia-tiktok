/**
 * NIVEAU 99 (version 2) — « QUATRE SECONDES » : les caméras. PUR. `A(id, x, …)` : le plan démarre `x` secondes après « Une seconde » (les mêmes secondes que `duel.ts`).
 * Toujours du même côté : Elio à gauche, Cendre à droite, et la porte derrière lui. Les ondes partent donc vers la droite, et on va voir dehors ce qu'elles cassent.
 */
import type { CtxGen } from "../../../../types";
import { PL, vise, type PlanLong } from "../../../atelier/longue";
import { k01, lisse, mel, pt, type V3 } from "../../../fleurs/poses";
import { add, choc } from "../../combat";
import { N, m3, vue, type Donnees, type EtatA } from "../../commun";
import { ici } from "../../temps";
import { D, GOUTTE_P, U as duT, cendreD, elioD, type DuelM } from "./duel";
import { brumeDuel } from "./duel-lumiere";
import { ELIO_1, U as VERS, yRue } from "./geo";
import { TETE_N } from "./jeu";

type C = { d: Donnees; T: number; q: number; p: number; t: DuelM; u: number };
type Carton = { nom: string; niveau: string; sous?: string; k: number; cote: "g" | "d" };
const RUE: Array<[number, number]> = [];
/** La caméra est-elle dans la rue ? (la lumière et la brume changent avec elle) */
const X = (d: Donnees, T: number): number => T - D(d).a;
export const dehors = (d: Donnees, T: number): boolean => { const x = X(d, T) + 1e-3; return RUE.some(([a, b]) => x >= a && x < b); };
const S = (id: string, mot: string, dt: number, titre: string, f: (x: C) => EtatA & { carton?: Carton }): PlanLong => { const [s, w] = ici("film", mot); return { ...PL("maison", `QD-${id}`, titre, s, w, (c: CtxGen) => { const d = N(c); return { ...f({ d, T: c.T, p: c.p, q: lisse(c.p), t: D(d), u: duT(d, c.T) }), brouillard: brumeDuel(d, c.T, dehors(d, c.T)) }; }), dt: dt + 0.19, vif: true } as PlanLong; };
const A = (id: string, x: number, titre: string, f: (x: C) => EtatA & { carton?: Carton }, rueA?: number): PlanLong => { if (rueA) RUE.push([x, rueA]); return S(id, "un", x, titre, f); };
/** Après « Deux. Le mec a pas bougé. » : mêmes secondes, mais le plan s'accroche au mot « pas » (les plans se suivent dans l'ordre des mots). */
const B = (id: string, x: number, titre: string, f: (x: C) => EtatA & { carton?: Carton }, rueA?: number): PlanLong => { if (rueA) RUE.push([x, rueA]); return S(id, "bouge", x - 25.3357, titre, f); };
const V = (pos: V3, look: V3, fov: number, o: Parameters<typeof vue>[2] & { sx?: number; sy?: number; foc?: V3 } = {}): EtatA => vue(vise(pos, look, fov, o.sx ?? 0.5, o.sy ?? 0.5), o.foc ?? look, { flou: 0, ...o });
const te = (d: Donnees, T: number): V3 => pt(elioD(d, T).sq.tete, [0, 0.4, 0]), ce = (d: Donnees, T: number): V3 => pt(elioD(d, T).sq.torse, [0, 0.45, 0]), t9 = (d: Donnees, T: number): V3 => pt(cendreD(d, T).sq.tete, [0, 0.4, 0]);
const vib = (T: number, a: number): V3 => [a * Math.sin(T * 61), a * Math.sin(T * 73), a * Math.sin(T * 53)], C2: V3 = [0.05, 2.75, -2.6];

export const DUEL: PlanLong[] = [
  // ---------------------------------------------------------------- « Une seconde. Mon frère frappe. »
  A("01", -0.19, "Une seconde : d'un revers il pousse la table, et le petit dessous", ({ q, T, t }) => V(add(m3([5.9, 3.0, 5.7], [5.5, 2.8, 5.1], q), choc(T, t.pousse, 0.12, 0.4)), m3([-0.35, 2.55, -1.5], [-0.45, 2.55, -1.4], q), 53, { flou: 0.04 })),
  A("02", 0.98, "Il se ramasse", ({ q, d, T }) => V(m3([1.5, 0.45, -0.4], [1.25, 0.4, -0.5], q), add(ce(d, T), [0.2, 0.25, 0]), 50, { flou: 0.2 })),
  A("03", 1.36, "Il traverse la pièce d'un bond", ({ q, d, T }) => V(m3([6.6, 1.4, -1.0], [6.0, 1.6, -1.5], q), m3(ce(d, T), [0.05, 3.0, -3.3], 0.4), 54, { flou: 0.03 })),
  A("04", 1.95, "Elio « Tonnerre », niveau 61", ({ q, d, T, t }) => ({ ...V(m3([2.7, 1.75, -3.7], [2.45, 1.85, -3.45], q), add(ce(d, T), [0, 0.1, 0]), 42, { flou: 0.15, sx: 0.33 }), carton: T >= t.carton && T < t.reprise ? { nom: "ELIO «\u00a0TONNERRE\u00a0»", niveau: "NIVEAU 61", k: T - t.carton, cote: "d" } : undefined })),
  A("05", 3.08, "Le premier coup : le plus beau de tout le quartier", ({ T, t }) => V(add(m3([6.6, 2.0, -1.4], [5.6, 2.2, -1.9], k01(T, t.h1 - 0.2, t.h1 + 0.3)), choc(T, t.h1 + 0.066, 0.3, 0.35)), C2, 52, { flou: 0.02 })),
  A("06", 3.86, "Derrière Cendre, la porte s'envole dans la rue", ({ q, T, t }) => V(add(m3([2.3, 1.7, -17], [2.0, 1.6, -15.6], q), choc(T, t.porte, 0.14, 0.4)), [0, 2.9, -6], 44, { flou: 0.02 }), 4.52),
  // ---------------------------------------------------------------- Soixante coups
  A("07", 4.52, "Vingt coups en deux secondes : chacun touche", ({ q, T }) => V(add(m3([4.2, 2.5, -1.3], [3.5, 2.6, -1.7], q), vib(T, 0.03)), [0.05, 2.75, -2.3], 50, { flou: 0.02 })),
  A("08", 5.24, "Par-dessus l'épaule de Cendre : le visage d'Elio", ({ q, T, d }) => V(add(m3([1.9, 1.95, -2.35], [1.7, 2.0, -2.3], q), vib(T, 0.035)), add(te(d, T), [0.05, -0.15, -0.1]), 52, { flou: 0.12 })),
  A("09", 5.86, "Le coude : tout le mur se fend", ({ q, T, t }) => V(add(m3([4.6, 0.9, -1.5], [4.0, 1.0, -1.7], q), choc(T, t.coude, 0.26, 0.4)), m3([0, 2.9, -2.2], [0.05, 3.2, -2.6], q), 56, { flou: 0.02 })),
  A("10", 6.82, "Le mur autour de la porte part dans la rue", ({ q, T, t }) => V(add(m3([4.4, 2.4, -14.6], [4.0, 2.6, -14.0], q), choc(T, t.mur, 0.2, 0.5)), [-0.1, 3.0, -6], 52, { flou: 0.02 }), 7.6),
  A("11", 7.6, "Tout ce qu'il a", ({ q, T, d }) => { const h = te(d, T); return V(add(m3([h[0] + 0.95, h[1] - 0.35, h[2] - 2.1], [h[0] + 0.7, h[1] - 0.25, h[2] - 1.8], q), vib(T, 0.02)), add(h, [0, -0.12, 0]), 40, { flou: 0.1 }); }),
  A("12", 8.55, "Les réverbères claquent, l'un après l'autre, jusqu'à la place", ({ q, T, t }) => V(add(m3([0.9, yRue(-55) + 1.9, -57], [0.7, yRue(-55) + 1.7, -55.5], q), t.lampe(0) < T ? vib(T, 0.02) : [0, 0, 0]), m3([0, 3.4, -10], [0, 3.6, -10], q), 40, { flou: 0 }), 10.16),
  A("13", 10.16, "Le genou", ({ q, T, t }) => V(add(m3([2.9, 0.75, -0.7], [2.5, 0.8, -1.0], q), choc(T, t.genou, 0.26, 0.4)), [0.05, 2.5, -2.4], 54, { flou: 0.02 })),
  A("14", 10.86, "Il est partout à la fois", ({ q, T }) => V(add(m3([5.2, 2.7, -0.9], [4.4, 2.8, -1.4], q), vib(T, 0.03)), [0, 2.7, -2.4], 54, { flou: 0 })),
  A("15", 11.62, "Vu d'en haut : Cendre au milieu, et lui tout autour", ({ q, T }) => V(add(m3([2.6, 6.9, 0.6], [2.0, 6.8, 0.2], q), vib(T, 0.03)), [0, 2.4, -2.7], 58, { flou: 0 })),
  A("16", 12.36, "Le coup de pied retourné", ({ q, T, t }) => V(add(m3([4.3, 1.1, -1.2], [3.8, 1.3, -1.5], q), choc(T, t.pied + 0.066, 0.36, 0.4)), m3([0.1, 2.5, -1.4], [0.1, 3.0, -2.2], q), 56, { flou: 0.02 })),
  A("17", 13.54, "L'onde descend toute la rue, jusqu'à la place", ({ q, T, t }) => V(add(m3([2.6, 13.2, -5.5], [1.6, 14.8, -8.0], q), choc(T, t.rue, 0.3, 0.8)), m3([0.2, 0.6, -26], [0, 1.2, -36], q), 58, { flou: 0 }), 14.72),
  // ---------------------------------------------------------------- Le plafond, la charge, le silence
  A("18", 14.72, "Il prend appui au plafond", ({ q, T, t }) => V(add(m3([1.6, 0.8, 1.9], [1.45, 0.7, 1.6], q), choc(T, t.colle, 0.12, 0.35)), [0.15, 5.1, -1.9], 58, { flou: 0.02 })),
  A("19", 15.62, "Il met tout dans un seul poing", ({ q, d, T }) => V(add(m3([-2.35, 5.35, -3.9], [-2.0, 5.45, -3.6], q), vib(T, 0.012)), add(te(d, T), [-0.3, 0.42, 0.1]), 50, { flou: 0.12 })),
  A("20", 16.42, "En dessous, Cendre n'a pas bougé d'un doigt", ({ q, d, T }) => V(m3([1.9, 5.45, -1.75], [1.7, 5.35, -1.95], q), add(t9(d, T), [0.05, -0.4, 0.05]), 44, { flou: 0.1 })),
  A("21", 17.16, "Sous la nappe, le petit regarde", ({ q }) => V(m3(add(TETE_N, [2.55 * VERS[0], -0.05, 2.55 * VERS[2]]), add(TETE_N, [2.2 * VERS[0], 0, 2.2 * VERS[2]]), q), add(TETE_N, [0, 0.05, 0]), 36, { flou: 0.3 })),
  A("22", 17.6, "Plus un bruit : une goutte d'eau tient en l'air", ({ q }) => V(m3([3.18, 1.25, -1.24], [3.12, 1.28, -1.26], q), GOUTTE_P, 56, { flou: 0.45, foc: GOUTTE_P, sx: 0.62, sy: 0.6 })),
  A("23", 17.88, "Le coup le plus fort du quartier", ({ T, t }) => V(add(m3([5.9, 1.1, -1.4], [5.2, 1.0, -1.7], k01(T, t.saute, t.grand + 0.3)), choc(T, t.grand + 0.066, 0.55, 0.5)), m3([0.1, 4.6, -1.8], [0.05, 3.0, -2.6], k01(T, t.saute, t.grand)), 60, { flou: 0 })),
  A("24", 18.72, "Un sillon de cinquante mètres", ({ q, T, t }) => V(add(m3([3.1, yRue(-47) + 1.5, -48], [2.9, yRue(-47) + 1.3, -46.6], q), choc(T, t.sillon, 0.12, 1.2)), [0, 2.0, -14], 46, { flou: 0 }), 19.58),
  A("25", 19.58, "La maison se soulève, toutes les lumières du quartier clignotent", ({ q, T, t }) => V(add(m3([2.6, 12.8, -45], [2.2, 12.2, -42.5], q), choc(T, t.pose, 0.3, 0.5)), [-1.6, 5.6, -6], 42, { flou: 0 }), 21.28),
  A("26", 21.28, "La poussière", ({ q }) => V(m3([4.9, 2.3, -0.2], [4.4, 2.3, -0.6], q), [0.0, 2.5, -2.5], 52, { flou: 0.02 })),
  // ---------------------------------------------------------------- « Deux. Le mec a pas bougé. »
  S("27", "deux", -0.12, "Deux : la poussière tombe, il est toujours là", ({ q }) => V(m3([1.5, 1.0, 1.35], [1.3, 1.05, 1.0], q), [0.15, 2.9, -2.8], 50, { flou: 0.03 })),
  B("28", 26.2, "Derrière lui, cinquante mètres de rue ouverte", ({ q, T, t }) => ({ ...V(add(m3([1.0, yRue(-47) + 1.6, -47], [0.6, yRue(-39) + 1.5, -39], q), choc(T, t.nomme, 0.14, 0.3)), [0, 3.0, -6], 24, { flou: 0, sx: 0.36 }), carton: T >= t.nomme && T < t.nomme + 1.42 ? { nom: "CENDRE", niveau: "NIVEAU 99", sous: "vrai nom : oublié", k: T - t.nomme, cote: "d" } : undefined }), 28.5),
  B("29", 28.5, "Ses pieds sont au même endroit", ({ q }) => V(m3([1.75, 0.5, -1.75], [1.6, 0.45, -1.85], q), [0.1, 0.35, -3.7], 40, { flou: 0.05 })),
  B("30", 29.6, "Une seule mèche a bougé", ({ q, d, T }) => { const h = t9(d, T); return V(m3(add(h, [-0.75, 0.2, 2.5]), add(h, [-0.72, 0.2, 2.2]), q), add(h, [0, 0.12, 0]), 34, { flou: 0.12 }); }),
  B("31", 30.75, "Il baisse les yeux vers Elio, presque triste", ({ q, d, T }) => V(m3([-1.25, 2.5, 0.6], [-1.2, 2.55, 0.35], q), add(t9(d, T), [-0.3, -0.8, 0]), 44, { flou: 0.1 })),
  // ---------------------------------------------------------------- Il recommence, plus lent, plus désespéré
  B("32", 32.0, "Elio recommence", ({ q, T, t }) => V(add(m3([0.7, 1.7, 2.2], [0.55, 1.75, 1.8], q), choc(T, t.r1, 0.09, 0.25)), [-0.55, 2.65, -2.9], 50, { flou: 0.02 })),
  B("33", 33.32, "Il n'a plus que ça", ({ q, d, T, t }) => V(add(m3([0.6, 2.4, -1.15], [0.45, 2.45, -1.3], q), choc(T, t.r2, 0.05, 0.25)), add(te(d, T), [0.2, -0.1, -0.1]), 46, { flou: 0.2 })),
  B("34", 34.62, "Deux doigts : l'onde s'arrête net", ({ q, T, t }) => V(add(m3([1.0, 2.35, 0.25], [0.75, 2.4, -0.1], q), choc(T, t.prend, 0.05, 0.15)), [-0.95, 2.5, -2.65], 42, { flou: 0.08 })),
  B("35", 35.95, "Il comprend", ({ q, d, T }) => V(m3([0.55, 2.7, -1.45], [0.4, 2.7, -1.55], q), add(te(d, T), [0.1, 0.05, -0.05]), 42, { flou: 0.25 })),
];
void mel; void ELIO_1;

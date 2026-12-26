/**
 * NIVEAU 99 (version 2) — RAFALE : les caméras. PUR. `S(id, x, …)` : le plan démarre à la seconde `x` de `duel40.ts`, accroché au dernier mot déjà dit.
 * D'abord la caméra court derrière lui ; puis Nino ne bouge plus, et elle non plus.
 */
import type { CtxGen } from "../../../../types";
import { PL, vise, type PlanLong } from "../../../atelier/longue";
import { k01, lisse, mel, pt, type V3 } from "../../../fleurs/poses";
import { add, choc } from "../../combat";
import { N, m3, vue, type Donnees, type EtatA } from "../../commun";
import { ici } from "../../temps";
import { D4, NEZ, NF, POSEE, U4, X, ninoD4, rafaleD, surRoute, type Duel40 } from "./duel40";
import { brume } from "./lieu";

type C = { d: Donnees; T: number; q: number; p: number; t: Duel40; u: number };
type Carton = { nom: string; niveau: string; sous?: string; k: number; cote: "g" | "d" };
/** Le dernier mot déjà dit à la seconde `x` : [seconde où un plan posé sur ce mot commencerait, repère]. */
const MOTS: Array<[number, string]> = [[423.6565, "quarante"], [425.1765, "e40"], [427.8165, "efrappe"], [428.5765, "ebouge"], [443.8765, "elui"], [445.1165, "evisages"], [445.9165, "etous"], [446.7165, "ealors"], [447.0765, "edecroche"], [448.6765, "edevant"]];
const S = (id: string, x: number, titre: string, f: (x: C) => EtatA & { carton?: Carton }): PlanLong => {
  const m = MOTS.filter((q, i) => i === 0 || q[0] <= x).pop()!, [s, w] = ici("film", m[1]);
  return { ...PL("etages", `QR-${id}`, titre, s, w, (c: CtxGen) => { const d = N(c); return { ...f({ d, T: c.T, p: c.p, q: lisse(c.p), t: D4(d), u: U4(d, c.T) }), brouillard: brume(d, c.T) }; }), dt: x - m[0], vif: true } as PlanLong;
};
const V = (pos: V3, look: V3, fov: number, o: Parameters<typeof vue>[2] & { sx?: number; sy?: number; foc?: V3 } = {}): EtatA => vue(vise(pos, look, fov, o.sx ?? 0.5, o.sy ?? 0.5), o.foc ?? look, { flou: 0, ...o });
const tn = (d: Donnees, T: number): V3 => pt(ninoD4(d, T).sq.tete, [0, 0.4, 0]), cn = (d: Donnees, T: number): V3 => pt(ninoD4(d, T).sq.torse, [0, 0.4, 0]), tr4 = (d: Donnees, T: number): V3 => pt(rafaleD(d, T).sq.tete, [0, 0.4, 0]), cr = (d: Donnees, T: number): V3 => pt(rafaleD(d, T).sq.torse, [0, 0.4, 0]);
const vib = (T: number, a: number): V3 => [a * Math.sin(T * 61), a * Math.sin(T * 73), a * Math.sin(T * 53)];

export const DUEL40: PlanLong[] = [
  S("01", 423.6565, "Deuxième étage : il se bat contre une mouche, il est partout à la fois", ({ q }) => V(m3([-1.6, 2.1, 8.4], [-1.0, 2.05, 7.2], q), m3([0.2, 2.9, -2], [0.6, 2.7, -2], q), 47, { flou: 0.02 })),
  S("02", 425.18, "Nino se fige sur la pointe des pieds", ({ q, d, T }) => V(m3([-2.6, 1.7, 0.9], [-2.9, 1.7, 0.5], q), add(cn(d, T), [0.15, 0.35, 0]), 44, { flou: 0.1 })),
  S("03", 426.22, "Rafale, niveau 40", ({ q, d, T, t }) => ({ ...V(m3([-4.6, 1.0, 3.3], [-4.2, 1.05, 2.9], q), add(cr(d, t.nomme + 0.02), [0.1, 0.35, 0]), 44, { flou: 0.08, sx: 0.34 }), carton: T >= t.nomme && T < t.reprise ? { nom: "RAFALE", niveau: "NIVEAU 40", k: T - t.nomme, cote: "d" } : undefined })),
  // ---------------------------------------------------------------- « Il frappe tout ce qui bouge. »
  S("04", 427.64, "La mouche, le rideau, le balancier", ({ q, T, t }) => V(add(m3([3.2, 1.9, 5.6], [5.6, 1.8, 3.9], q), choc(T, t.pend, 0.14, 0.3)), m3([2.6, 2.5, -3.2], [6.9, 2.3, -4.2], k01(T, t.mouche, t.pend)), 50, { flou: 0.02 })),
  S("05", 429.06, "Un courant d'air soulève l'ourlet de Nino", ({ q, d, T }) => V(m3([-2.2, 0.75, 1.3], [-2.4, 0.9, 1.0], q), add(cn(d, T), [0, 0.0, 0]), 46, { flou: 0.06 })),
  S("06", 429.58, "Le masque se tourne", ({ q, d, T }) => V(m3([4.5, 2.35, -1.5], [4.9, 2.4, -1.9], q), add(tr4(d, T), [0, -0.1, 0]), 36, { flou: 0.12, sx: 0.55 })),
  // ---------------------------------------------------------------- La première charge
  S("07", 430.0, "Quatorze coups dans la garde", ({ q, T, t }) => V(add(add(m3([-3.6, 1.35, 3.9], [-4.7, 1.3, 3.3], q), vib(T, 0.02)), choc(T, t.a0, 0.1, 0.25)), m3([-3.7, 1.75, -1.2], [-4.9, 1.6, -1.3], q), 52, { flou: 0.02 })),
  S("08", 431.24, "Le quinzième", ({ q, T, t }) => V(add(m3([-6.9, 0.8, 1.9], [-7.1, 0.85, 1.5], q), choc(T, t.ventre + 0.066, 0.3, 0.4)), [-5.0, 1.5, -1.5], 56, { flou: 0.02 })),
  S("09", 431.68, "Le banc, le mur, une rangée de cadres", ({ q, T, t }) => V(add(m3([-9.0, 1.5, 0.4], [-9.1, 1.45, 0.0], q), choc(T, t.mur, 0.26, 0.4)), [-7.1, 1.4, -4.9], 54, { flou: 0.02 })),
  // ---------------------------------------------------------------- Dix croisements
  S("10", 432.5, "On ne voit que les traces", ({ q, T, t }) => V(add(m3([-1.6, 2.4, 9.6], [-1.2, 2.6, 9.0], q), t.x.slice(0, 3).reduce((a, x) => add(a, choc(T, x, 0.09, 0.2)), [0, 0, 0] as V3)), m3([-2.4, 3.6, -2.5], [-1.2, 4.2, -2.5], q), 56, { flou: 0 })),
  S("11", 434.02, "Ils courent sur le mur ; les cadres explosent en ligne", ({ d, T, t }) => { const x = surRoute(d, Math.max(T, t.run0), 0).p[0]; return V(add([x + 2.4, 3.1, 2.6], vib(T, 0.03)), [x + 0.1, 6.2, -4.0], 56, { flou: 0 }); }),
  S("12", 435.0, "Le contre", ({ q, T, t }) => V(add(m3([0.1, 1.5, 3.6], [0.35, 1.6, 2.9], q), choc(T, t.x[6], 0.16, 0.25)), add(X[6], [0, 0.35, 0]), 50, { flou: 0.02 })),
  S("13", 435.66, "Sous les poutres", ({ q, T, t }) => V(add(m3([0.4, 0.7, 5.2], [-0.4, 0.8, 5.0], q), add(choc(T, t.x[7], 0.09, 0.2), choc(T, t.x[8], 0.09, 0.2))), m3([0.6, 6.6, -1.8], [-1.2, 7.0, -1.4], q), 60, { flou: 0 })),
  S("14", 436.3, "Poing contre poing", ({ q, T, t }) => V(add(m3([0.4, 2.6, 6.6], [0.2, 2.6, 6.2], q), choc(T, t.x[9] + 0.066, 0.4, 0.6)), [0, 3.5, -1.0], 54, { flou: 0 })),
  S("15", 436.94, "Nino freine d'une main", ({ q, d, T }) => V(m3([0.6, 0.7, -0.4], [-0.3, 0.85, -1.0], q), m3(add(cn(d, T), [-0.2, 0.2, 0]), add(tn(d, T), [-0.1, -0.35, 0]), q), 48, { flou: 0.05 })),
  // ---------------------------------------------------------------- La mouche, posée
  S("16", 437.86, "Il passe devant la mouche posée, et il ne la voit pas", ({ q }) => V(m3([-0.8, 4.42, -4.85], [-0.7, 4.42, -4.85], q), m3([1.5, 3.8, -4.9], [1.6, 3.7, -4.86], q), 56, { flou: 0.04, foc: POSEE })),
  S("17", 438.9, "Nino comprend. Plus un geste.", ({ q, d, T }) => V(m3([-0.9, 1.45, -1.2], [-1.15, 1.6, -1.6], q), m3(tn(d, T), [NF[0], 1.55, NF[2]], 0.5), 42, { flou: 0.12 })),
  S("18", 439.68, "Il part de l'autre bout de la salle", ({ q, T }) => V(add(m3([-4.5, 1.75, -1.6], [-4.3, 1.75, -1.9], q), vib(T, 0.012)), m3([-0.6, 2.1, -3.2], [-1.4, 2.1, -3.4], q), 50, { flou: 0.02 })),
  S("19", 440.18, "Un doigt", ({ q, T, t }) => V(add(m3([-2.15, 1.66, -0.35], [-2.15, 1.72, -1.05], q), choc(T, t.stop, 0.05, 0.2)), m3([-1.7, 1.95, -3.4], [-1.85, 1.86, -3.4], q), 46, { flou: 0.06 })),
  S("20", 441.3, "Une goutte tombe", ({ q, d, T }) => V(m3([-2.2, 1.3, -1.75], [-2.2, 1.1, -1.85], q), m3([NF[0] + 0.32, 1.6, NF[2] + 0.05], [NF[0] + 0.34, 1.05, NF[2] + 0.1], k01(T, D4(d).tombe - 0.1, D4(d).goutte)), 42, { flou: 0.1, foc: [NF[0] + 0.34, 1.3, NF[2] + 0.1] })),
  S("21", 442.3, "Il pulvérise la goutte", ({ q, T, t }) => V(add(m3([-4.7, 1.0, -0.7], [-4.6, 1.15, -0.4], q), choc(T, t.goutte, 0.34, 0.6)), [-1.9, 1.3, -3.4], 52, { flou: 0.02 })),
  S("22", 443.02, "Le masque écoute", ({ q }) => V(m3([-3.75, 1.95, -1.7], [-3.7, 1.95, -1.85], q), [NEZ[0] + 0.1, 1.85, NEZ[2]], 42, { flou: 0.1 })),
  // ---------------------------------------------------------------- « Lui, il a donné les visages. Tous. »
  S("23", 443.88, "Lui, il a donné les visages", ({ q, d, T }) => V(m3([3.7, 1.7, 0.2], [3.3, 1.9, -0.6], q), m3(add(cr(d, T), [-0.3, 0.5, 0]), [1.1, 2.75, -4.6], 0.5), 44, { flou: 0.06, foc: [1.2, 2.7, -4.6] })),
  S("24", 445.94, "Tous", ({ q, T, t }) => V(add(m3([-1.35, 2.75, -4.7], [-1.2, 2.75, -4.75], q), choc(T, t.cadre, 0.08, 0.2)), [1.2, 2.72, -4.72], 48, { flou: 0.05, foc: [1.2, 2.8, -4.6] })),
  // ---------------------------------------------------------------- « Alors j'ai décroché un miroir, et j'l'ai mis devant lui. »
  S("25", 446.72, "Une pierre", ({ q, T, d, t }) => V(m3([-3.6, 1.25, -0.4], [-3.3, 1.4, -0.7], q), m3(add(tn(d, T), [0.7, 0.05, 0]), [1.6, 2.3, -3.4], k01(T, t.pierre, t.casse) * 0.6), 50, { flou: 0.04, foc: [-2.4, 1.6, -3.5] })),
  S("26", 447.44, "Il court après les éclats ; Nino emporte le miroir", ({ q }) => V(m3([-3.4, 2.0, 5.4], [-2.4, 2.1, 5.6], q), m3([1.0, 2.1, -2.6], [1.8, 2.1, -1.6], q), 52, { flou: 0.02 })),
  S("27", 448.7, "Quelque chose de grand a bougé", ({ q, T, t }) => V(add(m3([2.6, 1.6, 4.8], [2.3, 1.65, 4.4], q), vib(T, 0.015)), m3([3.0, 2.1, -1.2], [0.6, 2.15, 0.2], k01(T, t.charge, t.arrive)), 52, { flou: 0.02 })),
];
void mel;

/** Lieu « etages » : les caméras du film (16:9). PUR. `EP1` : ce lieu n'est pas dans le Short n°1. Les gestes sont dans jeu.ts : un Short les rejouera avec d'autres caméras. */
import type { CtxGen } from "../../../../types";
import { PL, vise, type PlanLong } from "../../../atelier/longue";
import { lisse, mel, pt, type V3 } from "../../../fleurs/poses";
import { N, coup, m3, vue, type Donnees, type EtatA } from "../../commun";
import { K, place, type Instants, type Seg } from "./coupe";
import { LEVEE, REPOND, jeu, pres } from "./jeu";
import { DUEL40 } from "./duel40-plans";
import { DUEL60 } from "./duel60-plans";
import { brume } from "./lieu";

type C = { c: CtxGen; d: Donnees; T: number; p: number; /** p lissé */ q: number; k: Instants };
const pl = (id: Seg, titre: string, f: (x: C) => EtatA): PlanLong => {
  const [s, w] = place(id); return PL("etages", `ET-${id}`, titre, s, w, (c) => { const d = N(c); return { ...f({ c, d, T: c.T, p: c.p, q: lisse(c.p), k: K(d) }), brouillard: brume(d, c.T) }; });
};
const v2 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** Avance de 0 à 1 entre deux instants, doucement. */
const de = (T: number, a: number, b: number): number => lisse((T - a) / Math.max(0.05, b - a));
const V = (cam: V3, suj: V3, fov: number, foc: V3 = suj, flou = 0.1): EtatA => vue(vise(cam, suj, fov, 0.5, 0.5), foc, { flou });

export const FILM: PlanLong[] = [
  // ---------------------------------------------------------------- Le 40
  pl("QUA-1", "Deuxième étage : le 40 se bat contre une mouche ; Nino se fige", ({ q }) => V(m3([-3.2, 2.2, 9.6], [-3.0, 2.2, 8.7], q), [-2.6, 3.25, -2], 46, [-1, 2, -1.5])),
  pl("QUA-2", "Le rideau, puis son ombre", ({ q, T, k }) => V(v2(m3([-0.7, 2.9, 0.9], [-0.2, 2.8, 0.7], q), coup(T, k.bouge + 0.12, 0.05)), [4.7, 2.4, -4], 47, [5.2, 2.4, -4])),
  pl("QUA-3", "Cent cadres, pas un visage : le miroir est tout au bout", ({ q }) => V(m3([3.0, 1.9, 5.6], [0.0, 2.0, 5.4], q), m3([0.9, 2.9, -4], [-1.9, 2.85, -4], q), 48, [0, 2.4, -4])),
  pl("QUA-4", "Un miroir à deux pattes traverse la salle", ({ q }) => V(m3([-2.2, 2.2, 9.8], [-1.2, 2.2, 9.1], q), m3([-0.7, 2.9, -1.4], [0.1, 2.9, 0], q), 44, [-0.4, 2, -0.6])),
  pl("QUA-5", "Le poing s'arrête ; l'autre aussi", ({ q }) => V(pres(mel(5.0, 4.6, q), mel(6.1, 5.7, q), 2.5), pres(0.55, 0.1, 2.42), 47.5, pres(0.6, -0.8, 2.6), 0.1)),
  pl("QUA-6", "« T'es qui, toi ? »", ({ q }) => V(pres(mel(2.7, 2.4, q), mel(4.5, 4.2, q), 2.75), pres(0.35, -0.35, 2.95), 47, pres(-0.3, -0.7, 2.9), 0.25)),
  pl("QUA-7", "Il attend encore la réponse", ({ q }) => V(m3([-1.2, 2.3, 8.6], [-0.4, 2.5, 10.0], q), m3([1.0, 2.75, 0], [2.4, 2.75, -0.4], q), 46, [0.6, 2.4, 0.2])),
  // ---------------------------------------------------------------- La 60
  pl("SOI-1", "Troisième étage : la 60 ; il vole", ({ q, T, k }) => V(v2(m3([0, 2.3, 10.4], [0, 2.3, 10.0], q), coup(T, k.q60 + 0.62, 0.05)), [0, 2.75, -1.2], 45, [0, 2, -1])),
  pl("SOI-2", "Il revole", ({ q, T, k }) => V(v2(m3([0, 2.2, 8.7], [0, 2.2, 8.5], q), coup(T, k.par + 0.7, 0.05)), [0, 2.65, -1.2], 45, [0, 2, -1])),
  pl("SOI-3", "Trois fois", ({ q, T, k }) => V(v2(m3([0, 2.15, 7.6], [0, 2.15, 7.4], q), coup(T, k.trois + 0.72, 0.05)), [-0.4, 2.55, -1.0], 45, [0, 2, -1])),
  pl("SOI-4", "Autour du cou, un vieux téléphone", ({ q }) => V(m3([2.6, 1.9, 5.2], [1.5, 2.0, 3.8], q), m3([0, 2.75, -1.1], [0, 2.8, -0.9], q), mel(46, 48, q), [0, 2, -0.7], 0.3)),
  pl("SOI-5", "Il sonne. Il sonne tout le temps.", ({ q }) => V(m3([2.3, 2.3, 7.4], [1.7, 2.3, 6.6], q), m3([-2.3, 3.0, -1.6], [-2.0, 2.9, -1.6], q), 46, [0, 2.2, -0.8])),
  pl("SOI-7", "« C'est qui ? »", ({ q }) => V(m3([-0.7, 2.1, 6.6], [-0.8, 2.1, 5.9], q), [-0.85, 2.6, -0.9], 46, [-0.5, 2, -0.7])),
  pl("SOI-8", "« Quelqu'un qui se trompe de numéro »", ({ q }) => V(m3([2.9, 1.8, 5.0], [2.6, 1.8, 4.5], q), [-0.35, 2.4, -0.9], 50, [0, 2, -0.8])),
  pl("SOI-9", "Il décroche", ({ q }) => V(m3([3.6, 2.3, 4.9], [3.1, 2.4, 4.3], q), [-0.35, 2.7, -0.9], 48, [-0.2, 2.2, -0.7])),
  pl("SOI-10", "« Maman, tu viens me chercher quand ? »", ({ q }) => V(m3([-0.7, 2.4, 5.6], [-0.6, 2.5, 4.7], q), m3([-0.75, 2.75, -0.9], [-0.55, 2.95, -0.9], q), 48, [0, 2.7, -0.8], 0.2)),
  pl("SOI-11", "Ses jambes savent", ({ q, T, k }) => { const u = de(T, k.mais, k.genoux + 0.3); return V(v2(m3([-1.8, 1.7, 6.9], [-1.6, 1.3, 5.9], q), coup(T, k.genoux + 0.12, 0.05)), [-0.6, mel(2.6, 2.0, u), -0.9], 47, [0, 1.6, -0.9]); }),
  pl("SOI-12", "Sa tête a oublié, pas le reste", ({ q }) => V(m3([4.2, 1.5, 5.0], [3.5, 1.5, 4.5], q), [-1.2, 2.2, -1.2], 50, [0, 1.4, -0.9], 0.15)),
  // ---------------------------------------------------------------- « Et toi ? »
  pl("QUI-1", "Gagné ? Il peut monter", ({ q }) => V(m3([2.2, 2.0, 8.0], [2.7, 2.1, 7.4], q), [1.7, 2.45, -2.4], 48, [2, 2, -2])),
  pl("QUI-2", "« Et toi, mon petit… comment il s'appelle ? »", ({ q }) => V(m3([4.4, 2.5, 4.4], [4.0, 2.35, 4.0], q), [1.3, 2.35, -2.2], 50, [0, 1.8, -1], 0.15)),
  pl("QUI-3", "Il ouvre la bouche. Il ne trouve rien.", ({ q, p }) => V(m3([3.3, 2.15, 1.35], [3.55, 2.2, 0.35], 0.35 * p + 0.65 * q), [REPOND[0] - 0.05, REPOND[1] + 1.52, REPOND[2]], 43, [REPOND[0], REPOND[1] + 1.7, REPOND[2]], 0.4)),
  // ---------------------------------------------------------------- Le grand
  pl("GRA-1", "Il sort la photo", ({ q, d, T }) => { const n = jeu(d, T).nino; return V(v2(n.p, m3([3.2, 1.5, 6.2], [2.7, 1.5, 5.4], q)), v2(n.p, [0.2, 1.5, 0]), 44, v2(n.p, [0, 1.5, 0])); }),
  pl("GRA-2", "« Y avait que deux silhouettes : moi, et le grand »", ({ q, d, T }) => { const n = jeu(d, T).nino, f: V3 = pt(n.sq.torse, LEVEE); return V(pt(n.sq.torse, m3([-1.62, 1.7, -2.1], [-1.2, 1.68, -1.25], q) as V3), pt(n.sq.torse, [LEVEE[0] + 0.12, LEVEE[1] - 0.06, LEVEE[2]]), mel(41, 34, q), f, 0.1); }),
  pl("GRA-3", "Il monte ; il n'a presque plus de couleur", ({ q, d, T }) => { const n = jeu(d, T).nino; return V([mel(-1.6, -0.2, q), n.p[1] + mel(1.9, 1.1, q), 2.6], [n.p[0] * 0.9, n.p[1] + 1.45, n.p[2]], 46, n.p, 0.1); }),
];
/** Version 2 : le combat contre Rafale remplace la mouche et le rideau ; celui contre Madame Silence remplace les trois chutes. */
const REFAITS = ["ET-QUA-1", "ET-QUA-2", "ET-QUA-3", "ET-QUA-4", "ET-SOI-1", "ET-SOI-2", "ET-SOI-3", "ET-SOI-4", "ET-SOI-5"];
export const V2: PlanLong[] = [...FILM.filter((p) => !REFAITS.includes(p.id)), ...DUEL40, ...DUEL60];
export const EP1: PlanLong[] = [];

/**
 * NIVEAU 99 (version 2) — MADAME SILENCE : les caméras. PUR. `S(id, x, …)` : le plan démarre à la seconde `x` du film (la même horloge que `duel60.ts`), accroché au dernier mot déjà dit.
 * Elle est au centre, face à nous, et elle ne bouge presque pas ; c'est lui qui traverse l'image. Une fois à droite et en haut, une fois à droite et en bas, une fois dans le sol.
 */
import type { CtxGen } from "../../../../types";
import { PL, vise, type PlanLong } from "../../../atelier/longue";
import { k01, lisse, mel, pt, type V3 } from "../../../fleurs/poses";
import { add, choc } from "../../combat";
import { N, m3, vue, type Donnees, type EtatA } from "../../commun";
import { ici } from "../../temps";
import { D, N3, U as duT, affaisse, ninoD, silenceD, type Duel60 } from "./duel60";
import { brume } from "./lieu";

type C = { d: Donnees; T: number; q: number; p: number; t: Duel60; u: number };
type Carton = { nom: string; niveau: string; sous?: string; k: number; cote: "g" | "d" };
/** Le dernier mot déjà dit à la seconde `x` : [seconde du mot, repère]. */
const MOTS: Array<[number, string]> = [[442.4844, "soixante"], [444.0044, "e60"], [447.0644, "epar"], [447.5444, "epar+3"], [448.2644, "etrois+1"], [468.8444, "eautour"], [471.0044, "esonne"]];
const S = (id: string, x: number, titre: string, f: (x: C) => EtatA & { carton?: Carton }): PlanLong => {
  const m = MOTS.filter((q, i) => i === 0 || q[0] <= x).pop()!, [s, w] = ici("film", m[1]);
  return { ...PL("etages", `QE-${id}`, titre, s, w, (c: CtxGen) => { const d = N(c); return { ...f({ d, T: c.T, p: c.p, q: lisse(c.p), t: D(d), u: duT(d, c.T) }), brouillard: brume(d, c.T) }; }), dt: x - m[0] + 0.06, vif: true } as PlanLong;
};
const V = (pos: V3, look: V3, fov: number, o: Parameters<typeof vue>[2] & { sx?: number; sy?: number; foc?: V3 } = {}): EtatA => vue(vise(pos, look, fov, o.sx ?? 0.5, o.sy ?? 0.5), o.foc ?? look, { flou: 0, ...o });
const tn = (d: Donnees, T: number): V3 => pt(ninoD(d, T).sq.tete, [0, 0.4, 0]), cn = (d: Donnees, T: number): V3 => pt(ninoD(d, T).sq.torse, [0, 0.4, 0]), ts = (d: Donnees, T: number): V3 => pt(silenceD(d, T).sq.tete, [0, 0.4, 0]);
/** Le téléphone, sur sa hanche droite à elle. */
const TEL: V3 = [-0.62, 1.45, -0.55];
const vib = (T: number, a: number): V3 => [a * Math.sin(T * 61), a * Math.sin(T * 73), a * Math.sin(T * 53)];

export const DUEL60: PlanLong[] = [
  S("01", 442.42, "Troisième étage : elle attend, toute droite, sur son tapis rond", ({ q }) => V(m3([-8.5, 2.5, 6.9], [-7.6, 2.25, 6.0], q), m3([-2.0, 2.2, -0.9], [-1.6, 2.25, -0.9], q), 46, { flou: 0.03 })),
  S("02", 444.9, "Madame Silence, niveau 60", ({ q, d, T, t }) => ({ ...V(m3([-2.9, 1.25, 3.3], [-2.55, 1.35, 2.9], q), add(ts(d, T), [0, -0.85, 0]), 44, { flou: 0.12, sx: 0.7 }), carton: T >= t.nomme && T < t.reprise ? { nom: "MADAME SILENCE", niveau: "NIVEAU 60", k: T - t.nomme, cote: "g" } : undefined })),
  // ---------------------------------------------------------------- Une : la rampe
  S("03", 446.4, "Il se ramasse, il fonce", ({ q, d, T }) => V(m3([-3.0, 0.65, 3.6], [-2.3, 0.75, 3.1], q), add(cn(d, T), [0.1, 0.1, 0]), 50, { flou: 0.06 })),
  S("04", 447.36, "Un pas de côté, une paume dans le dos", ({ q, T, t }) => V(add(m3([0.2, 1.9, 5.4], [0.7, 1.95, 5.0], q), choc(T, t.p1, 0.04, 0.2)), m3([-0.2, 2.05, -1.1], [0.4, 2.15, -1.2], q), 52, { flou: 0.02 })),
  S("05", 448.14, "Il traverse la rampe", ({ q, T, t }) => V(add(m3([10.4, 5.3, 0.6], [10.1, 5.1, 0.2], q), choc(T, t.mur1, 0.2, 0.4)), [7.2, 3.6, -4.2], 52, { flou: 0.02 })),
  S("06", 448.98, "Elle lisse sa manche ; lui, il descend l'escalier", ({ q }) => V(m3([-2.9, 2.0, 4.6], [-2.6, 2.0, 4.3], q), m3([2.6, 2.05, -2.6], [2.4, 1.95, -2.6], q), 47, { flou: 0.04, foc: [2, 2, -3] })),
  // ---------------------------------------------------------------- Deux : la rafale, une seule main
  S("07", 450.2, "Il se relève, il saute", ({ q, d, T }) => V(m3([6.6, 1.2, -1.0], [6.2, 1.3, -0.7], q), m3(cn(d, T), [3.6, 1.8, -3.0], 0.35), 50, { flou: 0.04 })),
  S("08", 451.04, "Chaque poing trouve la même main", ({ q, T }) => V(add(m3([2.3, 1.55, 4.5], [1.9, 1.6, 3.9], q), vib(T, 0.012)), [1.15, 2.0, -0.8], 50, { flou: 0.02 })),
  S("09", 452.28, "Elle ne le regarde même pas", ({ q, T, d }) => V(add(m3([-2.0, 2.15, 2.5], [-1.8, 2.25, 2.1], q), vib(T, 0.012)), add(ts(d, T), [0.55, -0.6, 0.4]), 48, { flou: 0.05 })),
  S("10", 453.0, "Le téléphone, lui, ne bouge pas", ({ q }) => V(m3([-1.25, 1.0, 1.9], [-1.15, 1.02, 1.55], q), [-0.1, 1.38, -0.7], 46, { flou: 0.1, foc: [-0.6, 1.1, -0.6] })),
  S("11", 453.52, "Par-dessus : tout ce qu'il a", ({ q, T }) => V(add(m3([3.6, 0.7, 3.4], [3.2, 0.75, 3.0], q), vib(T, 0.02)), [0.95, 2.45, -0.5], 54, { flou: 0.02 })),
  S("12", 454.72, "Une paume, posée ; plus un bruit", ({ q, T, t }) => V(add(m3([2.0, 1.55, 3.2], [1.85, 1.55, 2.8], q), choc(T, t.boum, 0.26, 0.4)), [1.45, 1.75, -0.6], 44, { flou: 0.05 })),
  S("13", 455.5, "Il passe à travers l'escalier", ({ q, T, t }) => V(add(m3([4.3, 1.5, 1.7], [4.6, 1.55, 1.3], q), choc(T, t.esc + 0.02, 0.32, 0.5)), m3([5.9, 1.6, -3.4], [6.4, 1.35, -4.2], k01(T, 455.5, 455.85)), 54, { flou: 0.02 })),
  S("14", 456.56, "Il ressort du trou ; elle n'a pas bougé d'un pas", ({ q }) => V(m3([9.0, 2.7, 2.6], [8.6, 2.6, 2.3], q), m3([3.5, 1.3, -2.5], [3.2, 1.35, -2.3], q), 48, { flou: 0.03 })),
  // ---------------------------------------------------------------- « Reste par terre, petit. »
  S("15", 458.4, "« Reste par terre, petit. »", ({ q, d, T }) => V(m3([6.9, 0.62, -1.3], [6.6, 0.66, -1.25], q), m3([1.0, 1.75, -1.4], add(ts(d, T), [0.9, -1.6, 0]), q), 44, { flou: 0.08, foc: [0.5, 2.5, -1.2] })),
  S("16", 460.44, "« J'peux pas. J'ai promis. »", ({ q, d, T }) => V(m3([2.15, 0.95, -0.35], [2.4, 1.2, -0.5], q), m3(tn(d, T), [N3[0], 1.3, N3[2]], 0.35), 42, { flou: 0.12 })),
  S("17", 462.52, "« Promis à qui ? »", ({ q, d, T }) => V(m3([2.3, 2.5, 2.7], [2.1, 2.55, 2.4], q), add(ts(d, T), [0.2, -0.45, 0]), 40, { flou: 0.1 })),
  S("18", 463.7, "Il ouvre la bouche. Rien ne vient.", ({ q, d, T }) => V(m3([2.75, 1.7, -0.75], [3.0, 1.72, -1.0], q), add(tn(d, T), [0, -0.1, 0]), 40, { flou: 0.16 })),
  // ---------------------------------------------------------------- Trois : le coup qui fend le mur
  S("19", 464.62, "Alors il charge", ({ q, T, t, d }) => V(add(m3([2.6, 0.55, 0.6], [2.8, 0.5, 0.3], q), [0.02 * k01(T, t.serre, t.fonce) * Math.sin(T * 67), 0.02 * k01(T, t.serre, t.fonce) * Math.sin(T * 79), 0]), add(cn(d, T), [0, 0.15, 0]), 52, { flou: 0.03 })),
  S("20", 465.7, "Le mur se fend derrière lui", ({ q, T }) => V(add(m3([3.6, 1.7, 3.7], [1.2, 1.9, 4.0], q), vib(T, 0.03)), m3([3.4, 1.8, -2.6], [0.4, 2.2, -2.2], q), 56, { flou: 0.02 })),
  S("21", 466.06, "Elle lui prend le poignet, et elle tourne", ({ q, T, t }) => V(add(m3([4.0, 2.4, 3.9], [3.6, 2.3, 4.3], q), choc(T, t.p3, 0.16, 0.3)), m3([-1.6, 2.7, -1.0], [-1.4, 2.0, -0.6], q), 54, { flou: 0.02 })),
  S("22", 466.6, "Le palier entier s'affaisse", ({ q, T, t, d }) => { const y: V3 = [0, affaisse(d, T), 0]; return V(add(add(m3([3.0, 5.6, 8.4], [2.8, 5.4, 8.0], q), y), choc(T, t.choc3 + 0.066, 0.42, 0.8)), add(m3([-1.0, 0.9, -0.7], [-0.8, 1.0, -0.8], q), y), 52, { flou: 0.02 }); }),
  S("23", 467.78, "Elle, sur son rond de tapis, pas un cheveu de travers", ({ q }) => V(m3([-5.2, 0.85, 4.9], [-4.9, 0.95, 4.6], q), m3([-0.6, 1.95, -1.0], [-0.5, 2.05, -1.0], q), 46, { flou: 0.05 })),
  // ---------------------------------------------------------------- Dans la poussière, le téléphone sonne encore
  S("24", 468.84, "Autour du cou, un vieux téléphone", ({ q, d, T }) => V(m3([-2.2, 1.35, 4.3], [-1.5, 1.45, 2.5], q), m3([-1.3, 1.25, -0.5], TEL, q), 42, { flou: 0.1, foc: TEL, sx: 0.56 })),
  S("25", 471.0, "Il rampe jusqu'à elle", ({ q }) => V(m3([0.7, 0.55, 3.0], [0.55, 0.7, 2.7], q), m3([-2.0, 0.85, 0.5], [-1.7, 1.2, -0.3], q), 46, { flou: 0.05 })),
];
void mel;

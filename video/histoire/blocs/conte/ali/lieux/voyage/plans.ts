/** Lieu « voyage » : 30 plans (1960 et l'avion 16, le gamin qui parlait trop 8, le nom 6). Un tiers en gros plan, caméra toujours en mouvement. */
import { PL, vise } from "../../../atelier/longue";
import type { Donnees } from "../../../atelier/temps";
import type { CtxGen } from "../../../../types";
import type { EtatA } from "../../../atelier/Scene";
import type { Cam } from "../../../../maths";
import { k01, lisse, mel, type V3 } from "../../../fleurs/poses";
import { point } from "../../commun";
import { COUPE, K, deb, type Seg } from "./coupe";
import { P, S, TOMBE, billetLache, coupsDe, jeu, qui } from "./jeu";
import { E1, loc, m3 } from "./outils";

const D = (c: CtxGen) => c.data as Donnees;
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const secoue = (T: number, ts: number[], amp: number, tau = 0.11): V3 => { let q = 0; for (const t0 of ts) if (T >= t0) q += Math.exp(-(T - t0) / tau); return [Math.sin(T * 61) * amp * q, Math.sin(T * 53 + 1) * amp * q, Math.sin(T * 47 + 2) * amp * 0.6 * q]; };
const plus = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const tete = (c: CtxGen, id = "ali"): V3 => point(qui(jeu(D(c), c.T), id), "tete");
const GROS = { ouverture: 0.0011, flou: 0.0095 }, MOYEN = { ouverture: 0.0004, flou: 0.0055 }, NET = { ouverture: 0.0001, flou: 0.0016 };
type Cine = NonNullable<EtatA["cine"]>;
const AMB: Record<string, { cine: Cine; brouillard?: EtatA["brouillard"] }> = {
  dedans: { cine: { bloom: 0.22, seuil: 1.45, chaud: 0.06, sat: 1.1, vignette: 0.2 } }, dehors: { cine: { bloom: 0.18, seuil: 1.55, chaud: 0.05, sat: 1.12, vignette: 0.16 }, brouillard: ["#D8E4EA", 60, 190] },
  rome: { cine: { bloom: 0.18, seuil: 1.55, chaud: 0.09, sat: 1.14, vignette: 0.16 } }, orage: { cine: { bloom: 0.3, seuil: 1.4, chaud: -0.04, contraste: 1.1, sat: 1.05, vignette: 0.32 } }, ring: { cine: { bloom: 0.3, seuil: 1.4, chaud: 0.05, sat: 1.14, contraste: 1.08, vignette: 0.28 } },
  reve: { cine: { bloom: 0.55, seuil: 1.15, chaud: 0.0, sat: 1.18, contraste: 1.08, vignette: 0.34 } }, nom: { cine: { bloom: 0.34, seuil: 1.35, chaud: 0.03, sat: 1.1, vignette: 0.26 } },
};
type R = { cam: Cam; cine?: Cine; fx?: EtatA["fx"] };
const DEHORS: Seg[] = ["VOY-04", "VOY-06", "VOY-08", "VOY-09", "VOY-10"], ROME: Seg[] = ["VOY-14", "VOY-15", "VOY-16", "VOY-20"], RING: Seg[] = ["VOY-05", "VOY-21"], REVE: Seg[] = ["VOY-26", "VOY-27"], NOM: Seg[] = ["VOY-32", "VOY-33", "VOY-34", "VOY-35"];
const amb = (id: Seg) => AMB[DEHORS.includes(id) ? "dehors" : ROME.includes(id) ? "rome" : RING.includes(id) ? "ring" : REVE.includes(id) ? "reve" : NOM.includes(id) ? "nom" : id === "VOY-07" ? "orage" : "dedans"];
const pl = (id: Seg, titre: string, f: (c: CtxGen) => R) => {
  const [, s, k] = COUPE.find((x) => x[0] === id)!, q = amb(id);
  return PL("voyage", id, titre, s, k, (c) => { const r = f(c); return { cam: r.cam, fx: r.fx, brouillard: q.brouillard, cine: { ...q.cine, ...r.cine } } as EtatA; });
};

export const PLANS = [
  // ================================================================= 1960
  pl("VOY-01", "1960 : une enveloppe glisse par la porte", (c) => { const a = deb(D(c), "VOY-01"), k = k01(c.T, a + 0.35, a + 1.0), u = c.p; return { cam: vise(m3([2.2, 2.3, 1.5], [2.05, 2.0, 0.75], u), m3([2.2, 1.95, -2.9], [2.0, 1.0, -2.4], k), 42, 0.5, mel(0.5, 0.42, k)), cine: { ...MOYEN, focus: 4.1 } }; }),
  pl("VOY-02", "Cassius, dix-huit ans, gagne sa place", (c) => { const p = m3([1.9, 2.35, 5.3], [1.05, 2.3, 4.4], lisse(c.p)), s = tete(c); return { cam: vise(p, m3([-0.15, 1.95, 0.6], [0.05, 2.0, 0.7], c.p), 40, 0.5, 0.45), cine: { ...MOYEN, focus: dist(p, s) } }; }),
  pl("VOY-03", "Gros plan : Rome… puis son sourire", (c) => { const d = D(c), k = k01(c.T, K(d).reve - 0.75, K(d).reve - 0.05), q = P.maison, a = loc(q, 0.12, [0.0, 1.34, 0.86], E1), p = m3(loc(q, 0.12, [0.1, 1.45, 2.5], E1), loc(q, 0.12, [0.32, 1.95, 3.05], E1), k), s = m3(a, loc(q, 0.12, [0, 2.0, 0.4], E1), k); return { cam: vise(p, s, mel(38, 40, k), 0.5, mel(0.5, 0.47, k)), cine: { ...GROS, focus: mel(dist(p, a), dist(p, tete(c)), k), flou: 0.007 } }; }),
  pl("VOY-04", "Sauf qu'il y a un souci… un gros souci", (c) => { const d = D(c), k = k01(c.T, K(d).souci - 0.55, K(d).gros + 0.25), p = m3([2.3, 2.3, 8.0], [2.6, 0.95, 13.4], k), s = m3([1.6, 2.15, 4.6], [0.7, 4.35, 2.6], k); return { cam: vise(plus(p, [0, 0, 0.25 * c.p]), s, mel(40, 55, k), mel(0.42, 0.5, k), mel(0.42, 0.5, k)), cine: { ...NET, focus: dist(p, tete(c)), ouverture: mel(0.0008, 0.0001, k), flou: mel(0.007, 0.0016, k) } }; }),
  pl("VOY-05", "Sur un ring, il n'a peur de personne", (c) => { const d = D(c), p = plus(m3([-3.55, S + 1.45, 2.2], [-3.3, S + 1.6, 1.85], lisse(c.p)), secoue(c.T, coupsDe(d, "VOY-05").map((x) => x.t), 0.05)), s = tete(c); return { cam: vise(p, [s[0] + 0.55, S + 2.0, s[2] + 0.45], 46, 0.48, 0.44), cine: { ...MOYEN, focus: dist(p, s) } }; }),
  pl("VOY-06", "Gros plan : une peur bleue", (c) => { const p = plus(m3(loc(P.helice, 0.25, [-0.5, 2.05, 3.0], E1), loc(P.helice, 0.25, [-0.15, 2.2, 1.95], E1), lisse(c.p)), [0.008 * Math.sin(c.T * 31), 0.008 * Math.sin(c.T * 37), 0]), s = tete(c); return { cam: vise(p, [s[0], s[1] - 0.12, s[2]], 40, 0.4, 0.41), cine: { ...GROS, focus: dist(p, s), flou: 0.007 } }; }),
  pl("VOY-07", "Le vol secoué : tout saute", (c) => { const T = c.T, q: V3 = [0.09 * Math.sin(T * 29) + 0.05 * Math.sin(T * 47), 0.12 * Math.sin(T * 25 + 1) + 0.05 * Math.sin(T * 41), 0.05 * Math.sin(T * 33)], p = plus(m3([0.75, 2.2, 4.5], [0.45, 2.1, 3.9], c.p), q); return { cam: vise(p, [-0.45 - 0.5 * q[0], 1.85 + 0.8 * q[1], 0], 48, 0.5, 0.47), cine: { ...MOYEN, focus: 4.4 } }; }),
  pl("VOY-08", "Jamais il ne remontera dedans", (c) => { const s = tete(c), p = m3([-16.4, 1.35, -0.9], [-15.8, 1.6, -1.2], lisse(c.p)); return { cam: vise(p, m3([-9.6, 2.9, -7.2], [-10.2, 2.8, -6.4], c.p), 50, 0.5, 0.45), cine: { ...MOYEN, focus: dist(p, s), ouverture: 0.0003 } }; }),
  pl("VOY-09", "Gros plan : le billet qu'il lâche", (c) => { const d = D(c), b = billetLache(d, c.T).p, k = k01(c.T, K(d).lacher + 0.1, K(d).lacher + 0.6), p = m3(loc(P.corbeille, 0.24, [0.6, 1.95, 3.3], E1), loc(P.corbeille, 0.24, [0.5, 1.85, 3.0], E1), c.p); void b; return { cam: vise(p, m3([10.6, 1.85, 4.7], [10.65, 1.65, 4.7], k), 42, 0.5, 0.45), cine: { ...GROS, focus: mel(dist(p, main(c)), dist(p, tete(c)), k), flou: 0.006 } }; }),
  pl("VOY-10", "Son entraîneur vient le convaincre", (c) => { const p = m3([8.0, 2.2, 9.3], [8.6, 2.35, 8.6], lisse(c.p)); return { cam: vise(p, [9.25, 2.2, 4.1], 40, 0.5, 0.45), cine: { ...MOYEN, focus: 5.1 } }; }),
  pl("VOY-11", "Un surplus de l'armée", (c) => { const p = m3([0.5, 2.2, 7.4], [1.35, 2.4, 6.1], lisse(c.p)); return { cam: vise(p, m3([-0.7, 2.75, -2.4], [0.5, 2.7, -1.6], lisse(c.p)), 46, 0.5, 0.45), cine: { ...NET, focus: 7 } }; }),
  pl("VOY-12", "Gros plan : le parachute tombe sur le comptoir", (c) => { const a = deb(D(c), "VOY-12"), p = plus(m3([3.35, 2.35, 1.75], [3.0, 2.25, 1.6], lisse(c.p)), secoue(c.T, [a + 0.36, a + 0.62], 0.05)); return { cam: vise(p, [0.35, 1.85, 0.3], 42, 0.5, 0.45), cine: { ...MOYEN, focus: 2.9 } }; }),
  pl("VOY-13", "Dans l'avion… avec son parachute", (c) => { const p = m3([0.35, 2.15, 4.9], [-0.25, 2.1, 3.9], lisse(c.p)); return { cam: vise(p, m3([-0.3, 1.8, 0], [-0.75, 1.75, 0.2], c.p), 48, 0.5, 0.47), cine: { ...MOYEN, focus: dist(p, tete(c)) } }; }),
  pl("VOY-14", "Rome : il serre toutes les mains", (c) => { const p = m3([-1.7, 2.1, 7.4], [-0.7, 2.25, 6.2], lisse(c.p)); return { cam: vise(p, [0.05, 2.35, 0], 44, 0.5, 0.48), cine: { ...NET, focus: 6 } }; }),
  pl("VOY-15", "Gros plan : les épinglettes, puis tout le monde", (c) => { const d = D(c), k = k01(c.T, K(d).pins + 0.15, K(d).parle + 0.5), p = m3([0.35, 1.95, 2.75], [2.1, 2.5, 6.4], k), s = m3([-0.12, 1.6, 0.5], [0, 2.1, 0], k); return { cam: vise(plus(p, [0.35 * c.p, 0, -0.2 * c.p]), s, mel(38, 43, k), 0.5, 0.46), cine: { ...(k < 0.5 ? GROS : MOYEN), focus: mel(dist(p, [0, 1.5, 0.7]), dist(p, tete(c)), k), flou: 0.006 } }; }),
  pl("VOY-16", "Le maire du village olympique", (c) => { const k = lisse(c.p), p = m3([3.2, 1.35, 3.6], [0.4, 2.7, 3.4], k); return { cam: vise(p, m3([-0.1, 3.0, -3.8], [0, 3.25, -3.8], k), 46, 0.5, 0.47), cine: { ...NET, focus: dist(p, tete(c)) } }; }),
  // ================================================================= Le gamin qui parlait trop
  pl("VOY-20", "Il passe pro, il enchaîne : les affiches claquent", (c) => { const s = tete(c), x = s[0]; return { cam: vise([x + mel(0.9, 0.4, c.p), 2.25, 7.4], [x - mel(0.7, 0.3, c.p), 2.45, 0.2], 44, 0.5, 0.47), cine: { ...MOYEN, focus: 5.9 } }; }),
  pl("VOY-21", "Personne ne tient devant lui", (c) => { const d = D(c), p = plus(m3([-3.0, S + 0.8, 3.3], [-2.6, S + 0.95, 3.1], c.p), secoue(c.T, [coupsDe(d, "VOY-21")[0].t, TOMBE(d) + 0.72], 0.07)), s = tete(c); return { cam: vise(p, [s[0] + 0.45, S + 1.95, s[2]], 52, 0.44, 0.44), cine: { ...MOYEN, focus: dist(p, s) } }; }),
  pl("VOY-22", "Gros plan : et surtout, il parle", (c) => { const s = tete(c), p = m3([0.75, 2.15, 1.75], [0.4, 2.3, 1.3], lisse(c.p)); return { cam: vise(p, [s[0], s[1] - 0.06, s[2]], 40, 0.46, 0.42), cine: { ...GROS, focus: dist(p, s), flou: 0.006 } }; }),
  pl("VOY-23", "Il parle, il parle : les journalistes débordés", (c) => { const w = mel(1.62, 1.2, lisse(c.p)), r = mel(5.4, 5.0, c.p), p: V3 = [Math.sin(w) * r, mel(2.7, 3.1, c.p), -0.6 + Math.cos(w) * r]; return { cam: vise(p, [-0.75, 1.95, 0.2], 48, 0.5, 0.46), cine: { ...MOYEN, focus: dist(p, tete(c)), ouverture: 0.0003 } }; }),
  pl("VOY-24", "Avant ses combats, il se vante : le crayon fume", (c) => { const s = tete(c), p = m3([-0.62, 2.2, 4.75], [-0.5, 2.24, 4.45], lisse(c.p)); return { cam: vise(p, [-0.12, 2.0, -1], 40, 0.5, 0.46), cine: { ...MOYEN, focus: dist(p, s), ouverture: 0.0005 } }; }),
  pl("VOY-25", "Le plus grand, c'est lui", (c) => { const s = tete(c), p = m3([1.15, 1.75, 2.8], [0.75, 1.66, 2.3], lisse(c.p)); return { cam: vise(p, [s[0] + 0.3, 2.6, s[2]], 50, 0.46, 0.47), cine: { ...MOYEN, focus: dist(p, s) } }; }),
  pl("VOY-26", "Il flotte comme un papillon", (c) => { const d = D(c), k = k01(c.T, K(d).flotte - 0.7, K(d).papillon), p = m3([0.75, 2.2, 3.2], [-0.35, 2.05, 7.6], k); return { cam: vise(plus(p, [0.3 * c.p, 0.1 * c.p, -0.35 * c.p]), m3([0, 2.15, -1.05], [0, 3.6, -1.4], k), mel(42, 50, k), 0.5, mel(0.43, 0.49, k)), cine: { ...NET, focus: dist(p, tete(c)) } }; }),
  pl("VOY-27", "Il pique comme une abeille", (c) => { const d = D(c), k = K(d), p = plus(m3([-0.75, 2.45, 3.5], [-0.45, 2.55, 3.0], lisse(c.p)), secoue(c.T, [k.pique + 0.02, k.abeille + 0.04], 0.07)); return { cam: vise(p, [0.22, 2.3, -0.9], 50, 0.5, 0.45), cine: { ...MOYEN, focus: 4.1 } }; }),
  // ================================================================= Le lendemain : le nom
  pl("VOY-30", "26 février 1964 : la même salle, le calme", (c) => { const p = m3([-1.7, 2.75, 6.3], [-1.25, 2.6, 5.3], lisse(c.p)); return { cam: vise(p, [1.2, 2.25, -1.5], 44, 0.5, 0.46), cine: { ...NET, focus: dist(p, tete(c)) } }; }),
  pl("VOY-31", "Gros plan : grave, il explique", (c) => { const s = tete(c), p = m3([1.15, 2.3, 1.55], [0.85, 2.3, 1.05], lisse(c.p)); return { cam: vise(p, [s[0], s[1] - 0.08, s[2]], 38, 0.42, 0.42), cine: { ...GROS, focus: dist(p, s), flou: 0.007 } }; }),
  pl("VOY-32", "Le panneau : Cassius Clay", (c) => { const k = lisse(Math.min(1, c.p * 1.75)), p = plus(m3([-3.8, 3.5, 5.0], [1.1, 2.6, 7.6], k), [0, 0.1 * c.p, -0.25 * c.p]); return { cam: vise(p, m3([-2.6, 4.5, -0.5], [1.1, 3.55, 0], k), mel(40, 48, k), 0.5, 0.46), cine: { ...NET, focus: dist(p, [0, 4, -0.5]) } }; }),
  pl("VOY-33", "Cassius Clay, c'est terminé : les lettres tombent", (c) => { const d = D(c), k = lisse(c.p), p = plus(m3([-1.6, 1.5, 8.0], [-1.0, 1.7, 7.0], k), secoue(c.T, [K(d).cassius + 0.95, K(d).clay + 0.8], 0.03)); return { cam: vise(p, [0.75, 3.2, 0], 50, 0.5, 0.47), cine: { ...NET, focus: 7 } }; }),
  pl("VOY-34", "Gros plan : la première lettre du nouveau nom", (c) => { const p = m3([-3.55, 5.4, 3.7], [-3.85, 5.35, 3.15], lisse(c.p)); return { cam: vise(p, [-4.65, 5.05, 0], 42, 0.5, 0.45), cine: { ...MOYEN, focus: dist(p, tete(c)) } }; }),
  pl("VOY-35", "Il s'appelle Muhammad Ali", (c) => { const p = m3([-1.5, 1.35, 9.6], [-1.1, 1.5, 8.6], lisse(c.p)); return { cam: vise(p, [0, 3.55, -0.3], 48, 0.5, 0.47), cine: { ...NET, focus: dist(p, tete(c)) } }; }),
];
function main(c: CtxGen): V3 { return point(qui(jeu(D(c), c.T), "ali"), "gantG"); }

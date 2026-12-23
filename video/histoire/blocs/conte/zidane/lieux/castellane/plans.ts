/** Lieu « castellane » : ouverture et chapitre 1. Personnages entiers (réglages : cadres.ts), gros plans courts ; caméra toujours en mouvement ; un cadre différent à chaque coupe. */
import type { CtxGen } from "../../../../types";
import type { Cam } from "../../../../maths";
import { PL, vise, type PlanLong } from "../../../atelier/longue";
import type { EtatA } from "../../../atelier/Scene";
import type { Donnees } from "../../../atelier/temps";
import { recadrer } from "../../../../cadrage";
import { CADRES } from "./cadres";
import { point } from "./foot";
import { COUPE, K, prise, type Seg } from "./coupe";
import { TABLEAU, chute, jeu, qui, zJ } from "./jeu";
import { PI, dist, k01, lisse, m3, mel, secoue, type V3 } from "./outils";

const D = (c: CtxGen) => c.data as Donnees;
const tete = (c: CtxGen, id: string): V3 => point(qui(jeu(D(c), c.T), id), "tete");
type Cine = NonNullable<EtatA["cine"]>;
const FAM: Record<string, Cine> = {
  LUN: { bloom: 0.42, seuil: 1.2, chaud: 0.0, sat: 1.12, vignette: 0.32, contraste: 1.08, ombres: [0.94, 0.97, 1.12] },
  BEB: { bloom: 0.3, seuil: 1.35, chaud: 0.05, sat: 1.1, vignette: 0.24, contraste: 1.05 },
  RUE: { bloom: 0.26, seuil: 1.4, chaud: 0.04, sat: 1.12, vignette: 0.22, contraste: 1.07 },
  GES: { bloom: 0.26, seuil: 1.4, chaud: 0.04, sat: 1.12, vignette: 0.22, contraste: 1.07 },
  CDC: { bloom: 0.34, seuil: 1.3, chaud: 0.05, sat: 1.12, vignette: 0.26, contraste: 1.07 },
  STA: { bloom: 0.26, seuil: 1.4, chaud: 0.02, sat: 1.12, vignette: 0.22, contraste: 1.07 },
  DRI: { bloom: 0.32, seuil: 1.32, chaud: 0.02, sat: 1.14, vignette: 0.24, contraste: 1.08 },
  SAC: { bloom: 0.32, seuil: 1.32, chaud: 0.05, sat: 1.1, vignette: 0.28, contraste: 1.06 },
};
const GROS = { ouverture: 0.001, flou: 0.0092 }, MOYEN = { ouverture: 0.00042, flou: 0.0056 }, NET = { ouverture: 0.00012, flou: 0.0018 };
const JOUR: EtatA["brouillard"] = ["#CFE2EE", 70, 420], DORE: EtatA["brouillard"] = ["#F4D8B0", 60, 340], NUIT: EtatA["brouillard"] = ["#1E2A52", 60, 420], PRE: EtatA["brouillard"] = ["#CFE0E4", 60, 300];
type R = { cam: Cam; cine?: EtatA["cine"]; fx?: EtatA["fx"]; b?: EtatA["brouillard"] };
const pl = (id: Seg, titre: string, f: (c: CtxGen, p: number, T: number) => R): PlanLong => { const [, s, k] = COUPE.find((x) => x[0] === id)!; return PL("castellane", id, titre, s, k, (c) => { const r = f(c, lisse(c.p), c.T), g = id.slice(0, 3); return { cam: r.cam, fx: r.fx, brouillard: r.b ?? (g === "LUN" ? NUIT : g === "STA" || g === "DRI" ? PRE : JOUR), cine: { ...FAM[g], ...r.cine } } as EtatA; }); };

const ECRITS: PlanLong[] = [
  // ------------------------------------------------------------------ L'ouverture
  pl("LUN-01", "Un ballon passe devant la Lune et tombe le long de l'immeuble", (c, p, T) => { const b = chute(D(c), T), q = lisse(Math.min(1, c.p / 0.75)); return { cam: vise([b[0] + mel(3.4, 2.4, q), b[1] + mel(-6.4, 1.5, q), b[2] + mel(12.6, 7.2, q)], b, mel(46, 54, q), 0.5, mel(0.42, 0.5, q)), cine: { ...NET, focus: 22 } }; }),
  pl("LUN-02", "Rebond, semelle, et tout l'immeuble au-dessus de lui", (c, _p, T) => {
    const d = D(c), k = K(d), b = chute(d, T);
    if (T < k.leve) { const q = k01(T, k.chute, k.leve); return { cam: secoue(vise([0.55 - 0.3 * q, 0.34, 6.4 - 0.7 * q], m3(b, [-1, 0.55, 2.3], 0.45 + 0.55 * q), 40, 0.5, 0.56), T, [k.chute, k.chute + 0.945], 0.05), cine: { ...MOYEN, focus: 4.4 } }; }
    const q = lisse((T - k.leve) / 2.4); return { cam: vise([mel(1.5, 0.9, q), mel(0.42, 0.7, q), mel(7.4, 8.8, q)], [mel(-0.4, 0.4, q), 5.7, -6], 61, 0.5, 0.5), cine: { ...NET, focus: 7 } };
  }),
  // ------------------------------------------------------------------ Le bébé
  pl("BEB-01", "Marseille : le linge, puis la mer entre deux tours", (_c, p) => ({ cam: vise([mel(-1.6, 4.6, p), mel(5.4, 11.6, p), mel(17.4, 13.2, p)], [mel(8.5, 13.8, p), mel(5.6, 5.0, p), -20], 48, 0.5, 0.5), cine: { ...NET, focus: 26, bloom: 0.34 } })),
  pl("BEB-02", "Le bébé tape dans la pelote", (_c, p) => ({ cam: vise([mel(1.15, 0.66, p), mel(2.45, 2.3, p), mel(1.5, 1.05, p)], [0.03, 1.3, -0.4], 40, 0.5, 0.5), cine: { ...GROS, ouverture: 0.0007, focus: mel(2.5, 2.0, p) } })),
  pl("BEB-03", "La photo des montagnes, puis les parents penchés", (c, p, T) => { const k = K(D(c)), f = k01(T, k.parents + 0.55, k.parents + 1.05); return { cam: vise([mel(-1.25, -0.2, p), mel(2.3, 2.45, p), mel(5.0, 3.7, p)], [mel(-0.35, 0.0, p), 2.08, -1.7], mel(38, 34, p), 0.52, 0.45), cine: { ...GROS, ouverture: 0.0006, focus: mel(2.7, dist([-0.9, 2.4, 4.4], [0, 2.1, -1.5]), f) } }; }),
  pl("BEB-04", "Au-dessus du berceau : les grands apparaissent un par un", (_c, p) => ({ cam: vise([mel(0.85, 0.4, p), mel(3.5, 3.3, p), mel(-3.0, -2.8, p)], [0, 1.12, 1.0], mel(53, 50, p), 0.5, 0.5), cine: { ...NET, focus: 4.6 } })),
  // ------------------------------------------------------------------ La rue
  pl("RUE-01", "La Castellane", (c, p) => { const z = tete(c, "zz"); return { cam: vise([mel(9.2, 5.8, p), mel(1.3, 1.7, p), mel(10.8, 9.4, p)], [z[0] - 1.8, z[1] + 1.5, z[2] - 3], 60, 0.5, 0.5), cine: { ...NET, focus: 6 } }; }),
  pl("RUE-02", "L'ascenseur est en panne : le petit prend un sac", (_c, p) => ({ cam: vise([mel(0.5, 0.6, p), 1.7, mel(5.6, 5.0, p)], [0.55, 1.62, -0.6], 40, 0.5, 0.5), cine: { ...MOYEN, ouverture: 0.00025, focus: 5.4 } })),
  pl("RUE-03", "La semelle sur le ballon, puis son regard", (c, p, T) => { const k = K(D(c)), r = k01(T, k.arrete + 0.12, k.arrete + 0.55); return { cam: secoue(vise([mel(1.05, 0.85, p), mel(0.24, 0.34, r), mel(4.1, 3.7, p)], m3([-0.1, 0.4, 1.25], [0.12, 1.22, 0.9], r), mel(43, 42, r), 0.5, mel(0.6, 0.45, r)), T, [k.arrete], 0.03, 0.1), cine: { ...GROS, ouverture: 0.0007, focus: mel(2.9, 3.1, r) } }; }),
  pl("RUE-04", "Le cercle vu du ciel, le ballon monte jusqu'à nous", (_c, p) => ({ cam: vise([mel(-0.5, 0.3, p), 14.6, mel(2.4, 2.0, p)], [0, 0.6, mel(0.2, 0, p)], 40, 0.5, 0.48), cine: { ...NET, focus: 13 } })),
  // ------------------------------------------------------------------ Le geste
  pl("GES-01", "Le but est vide : il s'arrête sur la ligne", (c, p) => { const z = tete(c, "zz"); return { cam: vise([mel(1.5, 0.75, p), mel(0.62, 0.85, p), mel(-9.6, -9.0, p)], [z[0] * 0.5, 1.05, -5.0], 40, 0.5, 0.5), cine: { ...MOYEN, focus: 4.4 } }; }),
  pl("GES-02", "La semelle caresse le ballon", (_c, p) => ({ cam: vise([mel(1.25, 0.7, p), mel(0.34, 0.46, p), mel(2.5, 2.3, p)], [-0.08, 0.42, 0.2], 28, 0.5, 0.48), cine: { ...GROS, focus: mel(2.5, 2.1, p) } })),
  pl("GES-03", "Le geste, dessiné à la craie", (_c, p) => ({ cam: vise([mel(2.6, 3.0, p), mel(3.55, 3.2, p), mel(8.5, 8.1, p)], [3.15, 0.3, 4.4], 45, 0.5, 0.46), cine: { ...NET, focus: 4.2 } })),
  pl("GES-04", "Encore, et encore : huit essais, huit lumières", (c, _p, T) => { const q = prise(D(c), T); return { cam: vise([1.25 - 0.1 * q.u, 0.95, 6.7 - 0.35 * q.u], [-0.05, 0.92, 1.8], 40, 0.5, 0.5), b: q.i === 4 ? NUIT : q.i === 2 || q.i === 6 ? ["#A8B4BE", 26, 150] : JOUR, cine: { ...MOYEN, focus: 4.8 } }; }),
  pl("GES-05", "La démonstration : roulette, coup du sombrero, ballon mort", (c, p, T) => { const k = K(D(c)), z = tete(c, "zz"), f = k01(T, k.pose - 0.5, k.pose + 0.1); return { cam: vise([mel(z[0] + 4.0, 2.7, f), mel(1.7, 1.25, f), mel(6.4, 5.3, f)], [mel(z[0] + 0.4, 2.2, f), mel(1.25, 0.92, f), 0.6], 42, 0.5, 0.5), cine: { ...MOYEN, ouverture: 0.00026, focus: mel(6.4, 4.2, f) } }; }),
  pl("GES-06", "« Pas avant ! »", (c, p) => { const z = tete(c, "zz"); return { cam: vise([z[0] + 0.34, z[1] + 0.05, z[2] + mel(2.1, 1.85, p)], [z[0], z[1] + 0.02, z[2]], 36, 0.5, 0.47), cine: { ...GROS, focus: 1.8 } }; }),
  pl("GES-07", "La folie des copains", (_c, p) => { const a = mel(-0.42, 0.34, p); return { cam: vise([2.3 + 4.9 * Math.sin(a), mel(0.5, 0.75, p), 0.7 + 4.9 * Math.cos(a)], [2.3, 1.5, 0.2], 48, 0.5, 0.5), cine: { ...MOYEN, ouverture: 0.00026, focus: 4.9 } }; }),
  pl("GES-08", "Son ombre est déjà celle d'un grand joueur", (_c, p) => ({ cam: vise([mel(1.6, 0.3, p), mel(1.3, 1.8, p), mel(8.6, 7.8, p)], [-0.5, 3.35, -2.2], 50, 0.5, 0.48), cine: { ...NET, focus: 9 }, b: DORE })),
  // ------------------------------------------------------------------ La coupe des copains
  pl("CDC-01", "Une boîte de conserve, du papier alu", (_c, p) => ({ cam: vise([mel(2.1, 1.35, p), mel(1.5, 1.3, p), mel(5.0, 4.6, p)], [mel(-0.1, 0.0, p), 1.02, 2.72], 34, 0.5, 0.48), cine: { ...GROS, ouverture: 0.0008, focus: mel(2.9, 1.95, p) } })),
  pl("CDC-02", "Le tableau de la Coupe du monde des copains", (_c, p) => ({ cam: vise([mel(3.1, 2.85, p), 1.7, mel(-2.3, -2.9, p)], [2.95, 1.45, -8.6], 41, 0.5, 0.5), cine: { ...NET, focus: 5 } })),
  pl("CDC-03", "Le podium de cagettes", (c, p, T) => ({ cam: secoue(vise([mel(8.8, 9.9, p), mel(0.6, 0.75, p), mel(3.6, 2.4, p)], [10.5, 2.2, -2.6], 48, 0.5, 0.5), T, [K(D(c)).leveC], 0.04), b: DORE, cine: { ...MOYEN, ouverture: 0.00026, focus: 5.6 } })),
  pl("CDC-04", "Retiens bien cette coupe", (_c, p) => ({ cam: vise([mel(11.35, 10.9, p), mel(2.75, 2.62, p), mel(0.3, -0.25, p)], [10.55, mel(2.45, 2.08, k01(p, 0, 0.45)), -2.6], mel(47, 38, k01(p, 0, 0.5)), 0.5, 0.48), b: DORE, cine: { ...GROS, focus: mel(2.4, 1.75, p) } })),
  // ------------------------------------------------------------------ Le stage
  pl("STA-01", "Même semelle, même ballon : il a quatorze ans", (c, p, T) => { const k = K(D(c)), r = k01(T, k.quatorze - 0.55, k.quatorze + 0.15), z = tete(c, "zz"); return { cam: vise([mel(6.0, 5.95, r), mel(0.3, 1.7, r), mel(-0.9, -0.75, r) - 0.25 * p], m3([4.95, 0.5, -3.4], [z[0], z[1] - 0.25, z[2]], r), mel(38, 36, r), 0.5, 0.48), cine: { ...GROS, ouverture: 0.0007, focus: mel(2.8, 3.2, r) } }; }),
  pl("STA-02", "Cinq grands gaillards, et lui", (_c, p) => ({ cam: vise([mel(9.0, 5.9, p), mel(2.5, 1.75, p), mel(1.3, 0.4, p)], [mel(7.6, 5.4, p), mel(2.15, 1.72, p), -4], 42, 0.5, 0.5), cine: { ...MOYEN, focus: mel(5.4, 4.3, p) } })),
  pl("STA-03", "Derrière la barrière, un recruteur", (_c, p) => ({ cam: vise([mel(0.2, -0.6, p), 2.1, mel(9.0, 8.6, p)], [-9.4, 1.95, 3.5], 22, 0.5, 0.48), cine: { ...MOYEN, focus: 10.4 } })),
  pl("STA-04", "Jean Varraud", (c, p) => { const z = tete(c, "varraud"); return { cam: vise([mel(-6.95, -7.25, p), 2.62, mel(5.2, 4.9, p)], [z[0], z[1] - 0.12, z[2]], 32, 0.5, 0.45), cine: { ...GROS, focus: mel(3.2, 2.85, p) } }; }),
  pl("STA-05", "L'épaule du géant", (c, _p, T) => { const d = D(c), k = K(d), z = -1 + 5.2 * (T - k.costaud); return { cam: secoue(vise([3.3, 1.15, z + 6.3], [2.1, 1.5, z - 0.2], 40, 0.5, 0.5), T, [k.costaud], 0.07), cine: { ...MOYEN, focus: 6.4 } }; }),
  // ------------------------------------------------------------------ Les six dribbles
  pl("DRI-01", "Au sprint, il arrive dernier", (_c, p) => ({ cam: vise([0.34, mel(1.0, 1.3, p), mel(1.9, 1.5, p)], [0.32, mel(1.5, 1.55, p), -7], 42, 0.5, 0.5), cine: { ...MOYEN, focus: mel(9, 5, p) } })),
  pl("DRI-02", "Lui, il pense qu'à dribbler", (_c, p) => ({ cam: vise([mel(1.35, 1.0, p), mel(0.42, 0.6, p), mel(-16.7, -17.0, p)], [0.12, 1.14, -20], 46, 0.5, 0.5), cine: { ...GROS, ouverture: 0.0006, focus: 2.9 } })),
  pl("DRI-03", "Six joueurs, un seul mouvement", (c, p, T) => { const d = D(c), z = zJ(d, T); return { cam: secoue(vise([6.5 - 0.7 * Math.sin(PI * p), mel(3.3, 4.0, p) + 1.4 * Math.sin(PI * p), z + mel(3.9, 2.4, p)], [0.0, mel(1.0, 1.35, p), z + 0.6], 41, 0.48, 0.5), T, [...K(d).six], 0.035, 0.1), cine: { ...MOYEN, ouverture: 0.00022, focus: 6.6 } }; }),
  pl("DRI-04", "Le crayon du recruteur tombe", (_c, p) => ({ cam: vise([mel(-7.1, -7.4, p), mel(2.2, 2.3, p), mel(5.4, 5.05, p)], [-9.35, 1.95, 3.35], 40, 0.5, 0.48), cine: { ...GROS, ouverture: 0.0006, focus: 2.9 } })),
  pl("DRI-05", "Ses pieds parlaient avec le ballon", (_c, p) => ({ cam: vise([mel(-8.5, -7.0, p), mel(17.4, 21, p), -3.3], [0.2, 0, -3.3], 43, 0.5, 0.45), cine: { ...NET, bloom: 0.55, seuil: 1.15, focus: 21 } })),
  // ------------------------------------------------------------------ Le départ
  pl("SAC-01", "La coupe des copains dans le sac", (_c, p) => ({ cam: vise([mel(-1.7, -1.1, p), mel(2.6, 2.45, p), mel(2.4, 1.7, p)], [0.75, 1.62, -1.3], 38, 0.5, 0.48), cine: { ...MOYEN, focus: mel(4.2, 3.4, p) } })),
  pl("SAC-02", "Le train part", (_c, p) => ({ cam: vise([mel(1.5, 0.95, p), mel(2.85, 2.95, p), mel(4.4, 3.7, p)], [mel(-0.1, 0.12, p), 2.95, -0.7], 34, 0.5, 0.47), cine: { ...MOYEN, ouverture: 0.0006, focus: mel(5.2, 4.3, p) } })),
];
void TABLEAU;
/** Plans livrés : caméra recadrée (cadres.ts). */
export const PLANS = recadrer(ECRITS, CADRES) as PlanLong[];

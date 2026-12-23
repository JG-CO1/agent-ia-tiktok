/** Lieu « epreuves » : plans (1967 : 15, Chicago 4, Cour suprême 5, 1981-1984 : 6, les enfants 3, Atlanta 11, 1998 : 2). Un tiers en gros plan ; caméra toujours en mouvement. */
import { PL, vise } from "../../../atelier/longue";
import type { EtatA } from "../../../atelier/Scene";
import type { Donnees } from "../../../atelier/temps";
import type { Cam } from "../../../../maths";
import type { CtxGen } from "../../../../types";
import { point } from "../../commun";
import { COUPE, K, deb, type Seg } from "./coupe";
import { CALEND, CARTE, RCHI, RINGC, SACC } from "./decor-a";
import { NAPPE, TABLEAU, VASQUE } from "./decor-b";
import { MAIN_D, ceintureM, gantsEtat, jeu, qui } from "./jeu";
import { k01, lisse, mel, pt, type V3 } from "./outils";

const D = (c: CtxGen) => c.data as Donnees;
const m = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const plus = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** Secousse amortie à chaque instant de `ts`. */
const secoue = (T: number, ts: number[], amp: number, d = 0.12): V3 => {
  let q = 0; for (const t0 of ts) if (T >= t0) q += Math.exp(-(T - t0) / d);
  return [Math.sin(T * 61) * amp * q, Math.sin(T * 53 + 1) * amp * q, Math.sin(T * 47 + 2) * amp * 0.6 * q];
};
const tete = (c: CtxGen, id: string): V3 => point(qui(jeu(D(c), c.T), id), "tete");
/** Réglages d'image par famille ; les plans précisent mise au point et flou. */
type Cine = NonNullable<EtatA["cine"]>;
const FAM: Record<string, Cine> = {
  ARM: { bloom: 0.22, seuil: 1.4, chaud: 0, sat: 1.02, vignette: 0.24, contraste: 1.06 },
  PER: { bloom: 0.26, seuil: 1.4, chaud: 0.05, sat: 1.1, vignette: 0.34, contraste: 1.1 },
  POR: { bloom: 0.36, seuil: 1.3, chaud: 0.03, sat: 1.14, vignette: 0.3, contraste: 1.1, ombres: [0.94, 0.97, 1.1] },
  CHI: { bloom: 0.28, seuil: 1.4, chaud: 0.05, sat: 1.12, vignette: 0.26, contraste: 1.08 },
  COU: { bloom: 0.24, seuil: 1.45, chaud: 0.03, sat: 1.1, vignette: 0.16 },
  VES: { bloom: 0.26, seuil: 1.4, chaud: 0.07, sat: 1.1, vignette: 0.28, contraste: 1.08 },
  ENF: { bloom: 0.24, seuil: 1.45, chaud: 0.05, sat: 1.14, vignette: 0.14 },
  VAS: { bloom: 0.42, seuil: 1.3, chaud: 0.03, sat: 1.16, vignette: 0.26, contraste: 1.1, ombres: [0.95, 0.97, 1.12] },
  PAI: { bloom: 0.34, seuil: 1.35, chaud: 0.02, sat: 1.12, vignette: 0.18 },
};
const GROS = { ouverture: 0.0011, flou: 0.0095 }, MOYEN = { ouverture: 0.0004, flou: 0.0055 }, NET = { ouverture: 0.0001, flou: 0.0016 };
type R = { cam: Cam; cine?: EtatA["cine"]; fx?: EtatA["fx"]; brouillard?: EtatA["brouillard"] };
const pl = (id: Seg, titre: string, f: (c: CtxGen) => R) => {
  const [, s, k] = COUPE.find((x) => x[0] === id)!;
  return PL("epreuves", id, titre, s, k, (c) => { const r = f(c); return { cam: r.cam, fx: r.fx, brouillard: r.brouillard, cine: { ...FAM[id.slice(0, 3)], ...r.cine } } as EtatA; });
};
const NUIT: EtatA["brouillard"] = ["#1C2856", 60, 230];

export const PLANS = [
  // ================================================================= Avril 1967 : le centre de recrutement
  pl("ARM-01", "1967 : la file des appelés", (c) => { const k = lisse(c.p); return { cam: vise(m([9.4, 5.3, 7.7], [6.2, 3.5, 7.4], k), m([0.6, 1.5, 0], [0.2, 1.8, 0], k), 48, 0.53, 0.52), cine: NET }; }),
  pl("ARM-02", "Un pas en avant : tous, sauf lui", (c) => { const p = m([1.5, 2.3, 7.6], [0.7, 2.35, 6.3], lisse(c.p)); return { cam: vise(p, [0, 2.15, 0], 44, 0.5, 0.38), cine: { ...MOYEN, focus: dist(p, [0, 2.2, 0]), flou: 0.004 } }; }),
  pl("ARM-03", "Gros plan : non", (c) => { const s = tete(c, "ali"), p = m([0.75, 2.45, 2.7], [0.45, 2.45, 2.15], lisse(c.p)); return { cam: vise(p, s, 36, 0.58, 0.4), cine: { ...GROS, focus: dist(p, s) } }; }),
  pl("ARM-04", "Au guichet : sa religion le lui interdit", (c) => { const s = tete(c, "ali"), p = m([11.3, 2.95, 0.35], [10.6, 2.75, -0.05], lisse(c.p)); return { cam: vise(p, [s[0], s[1] - 0.12, s[2]], 40, 0.42, 0.38), cine: { ...MOYEN, focus: dist(p, s) } }; }),
  // ================================================================= Tout lui tombe dessus
  pl("PER-01", "Tout lui tombe dessus, il est arrêté", (c) => { const k = K(D(c)), p = plus(m([1.5, 0.85, 6.9], [0.7, 1.2, 5.4], lisse(c.p)), secoue(c.T, k.tombe, 0.11, 0.14)); return { cam: vise(p, [0, 1.95, -1], 46, 0.5, 0.42), cine: { ...MOYEN, focus: dist(p, [0, 2, -1]), flou: 0.0035 } }; }),
  pl("PER-02", "La ceinture quitte la vitrine", (c) => { const k = K(D(c)), q = k01(c.T, k.titre + 0.2, k.monde), M = pt(ceintureM(D(c), c.T), [0, 0, 0]), s = tete(c, "ali"), p = m([-0.85, 2.25, 4.1], [-0.35, 2.4, 3.3], lisse(c.p)); return { cam: vise(p, m([0.05, 2.05, 0], [0.05, 2.2, -0.6], q), 42, 0.5, 0.44), cine: { ...MOYEN, focus: mel(dist(p, M), dist(p, s), q), ouverture: 0.0007 } }; }),
  pl("PER-03", "La licence : « SUSPENDUE »", (c) => { const p = plus(m([-0.35, 4.0, 2.35], [-0.1, 3.45, 1.75], lisse(c.p)), secoue(c.T, [K(D(c)).tampon], 0.05, 0.09)); return { cam: vise(p, CARTE, 42, 0.5, 0.46), cine: { ...MOYEN, focus: dist(p, CARTE) } }; }),
  pl("PER-04", "Le tribunal : cinq ans de prison", (c) => { const k = K(D(c)), p = plus(m([-1.05, 3.95, -7.35], [-1.15, 3.6, -5.9], lisse(c.p)), secoue(c.T, [k.marteau], 0.05)), s = tete(c, "ali"); return { cam: vise(p, [s[0], s[1] - 0.05, s[2]], 36, 0.55, 0.42), cine: { ...MOYEN, focus: dist(p, s) } }; }),
  pl("PER-05", "En appel : la grille se relève, il reste libre", (c) => { const s = tete(c, "ali"), p = m([-1.1, 2.3, -2.6], [-0.75, 2.4, -1.75], lisse(c.p)); return { cam: vise(p, [s[0] + 0.35, s[1], s[2]], 42, 0.46, 0.38), cine: { ...MOYEN, focus: dist(p, s) } }; }),
  // ================================================================= La porte géante
  pl("POR-01", "On lui prend la boxe : le ring s'éteint", (c) => { const p = m([-2.9, 1.9, 9.4], [-2.2, 2.1, 8.2], lisse(c.p)); return { cam: vise(p, [1.0, 2.9, 1.5], 46, 0.54, 0.42), cine: NET }; }),
  pl("POR-02", "Trois ans : les pages tombent", (c) => { const p = m([0.55, 2.65, -2.4], [0.1, 2.75, -2.75], lisse(c.p)); return { cam: vise(p, [CALEND[0], CALEND[1] - 0.05, CALEND[2]], 42, 0.5, 0.44), cine: { ...MOYEN, focus: dist(p, CALEND), flou: 0.007 } }; }),
  pl("POR-03", "Vingt-cinq ans, vingt-six ans : le banc, trois saisons", (c) => { const s = tete(c, "ali"), p = m([-6.9, 1.85, 6.9], [-7.6, 1.9, 5.6], c.p); return { cam: vise(p, [s[0], s[1] - 0.2, s[2]], 40, 0.6, 0.42), cine: { ...MOYEN, focus: dist(p, s) } }; }),
  pl("POR-04", "Les plus belles années : il boxe son ombre", (c) => { const p = m([12.6, 1.5, 7.2], [11.6, 1.6, 6.6], lisse(c.p)); return { cam: vise(p, [8.3, 1.95, 2.0], 42, 0.46, 0.45), cine: { ...MOYEN, focus: dist(p, [8.4, 2, 2.5]), flou: 0.004 } }; }),
  pl("POR-05", "La porte commence à se refermer", (c) => { const k = K(D(c)), p = plus(m([0.5, 2.35, -2.9], [0.2, 2.4, -1.9], lisse(c.p)), secoue(c.T, [k.bouge], 0.02, 0.4)), s = tete(c, "ali"); return { cam: vise(p, [s[0], s[1] - 0.05, s[2]], 44, 0.5, 0.4), cine: { ...MOYEN, focus: dist(p, s) } }; }),
  pl("POR-06", "Elle claque", (c) => { const k = K(D(c)), p = plus(m([7.6, 1.0, 9.4], [6.9, 1.05, 8.6], lisse(c.p)), secoue(c.T, [k.claque], 0.17, 0.2)); return { cam: vise(p, [0, 3.9, 1.2], 58, 0.46, 0.46), cine: NET }; }),
  // ================================================================= Chicago
  pl("CHI-01", "Chicago : le sac", (c) => { const k = K(D(c)), s = tete(c, "ali"), p = plus(m([-1.9, 2.15, -2.6], [-1.75, 2.25, -2.1], lisse(c.p)), secoue(c.T, k.frappe, 0.035)); return { cam: vise(p, [s[0] - 0.25, s[1] - 0.15, s[2]], 44, 0.52, 0.4), cine: { ...MOYEN, focus: dist(p, s) } }; }),
  pl("CHI-02", "La corde à sauter, la neige à la fenêtre", (c) => { const p = m([1.1, 1.35, 6.3], [0.4, 1.5, 5.7], lisse(c.p)); return { cam: vise(p, [-1.0, 1.75, 1.0], 46, 0.42, 0.47), cine: { ...MOYEN, focus: dist(p, [-1.35, 1.7, 1.7]), flou: 0.004 } }; }),
  pl("CHI-03", "Boxeur contre boxeur", (c) => { const p = m([8.9, 2.75, 3.6], [8.2, 2.75, 3.3], lisse(c.p)); return { cam: vise(p, [RINGC[0] - 0.3, RCHI.h + 1.75, RINGC[2]], 44, 0.52, 0.43), cine: { ...MOYEN, focus: dist(p, RINGC), flou: 0.004 } }; }),
  pl("CHI-04", "Le suivant", (c) => { const s = tete(c, "ali"), p = m([6.9, 2.95, 0.7], [6.2, 3.0, 0.75], lisse(c.p)); return { cam: vise(p, m([RINGC[0], RCHI.h + 2.0, RINGC[2]], s, 0.45), 50, 0.5, 0.4), cine: { ...MOYEN, focus: dist(p, s) } }; }),
  // ================================================================= Juin 1971 : la Cour suprême
  pl("COU-01", "Juin 1971 : la Cour suprême", (c) => { const k = lisse(c.p); return { cam: vise(m([-12.5, 2.2, 17.5], [-10.4, 3.6, 15.6], k), m([0.5, 6.4, 0], [0.2, 5.4, 0], k), 52, 0.5, 0.48), cine: NET }; }),
  pl("COU-02", "Il monte les marches", (c) => { const s = tete(c, "ali"), p = m([0.7, 4.0, 0.2], [0.25, 4.7, -0.55], lisse(c.p)); return { cam: vise(p, [s[0], s[1] - 0.25, s[2]], 40, 0.44, 0.42), cine: { ...MOYEN, focus: dist(p, s) } }; }),
  pl("COU-03", "La condamnation, immense", (c) => { const k = lisse(c.p); return { cam: vise(m([5.6, 3.0, 9.4], [4.7, 3.3, 8.2], k), [-0.4, 6.0, -0.6], 54, 0.5, 0.48), cine: NET }; }),
  pl("COU-04", "Annulée !", (c) => { const p = plus(m([1.3, 3.1, 4.3], [0.9, 3.0, 3.9], lisse(c.p)), secoue(c.T, [K(D(c)).annule], 0.05, 0.3)), s = tete(c, "ali"); return { cam: vise(p, [s[0] + 0.5, s[1] + 0.7, s[2]], 52, 0.42, 0.42), cine: { ...MOYEN, focus: dist(p, s), flou: 0.004 } }; }),
  pl("COU-05", "Il peut de nouveau boxer", (c) => { const k = k01(c.T, K(D(c)).boxer - 0.4, K(D(c)).partout + 0.2), s = tete(c, "ali"), p = m([-0.6, 5.0, 4.9], [-0.35, 4.3, 7.4], k); return { cam: vise(p, [s[0] + 0.1, mel(s[1], s[1] - 0.2, k), s[2]], 38, mel(0.42, 0.46, k), 0.4), cine: { ...MOYEN, focus: dist(p, s) } }; }),
  // ================================================================= 1981 : les gants au clou ; 1984 : l'annonce
  pl("VES-01", "Les gants au clou", (c) => { const g = gantsEtat(D(c), c.T), p = m([-0.95, 2.35, 3.6], [-1.05, 2.4, 2.7], lisse(c.p)); return { cam: vise(p, m(tete(c, "ali"), g.p, 0.45), 42, 0.52, 0.4), cine: { ...MOYEN, focus: dist(p, tete(c, "ali")), flou: 0.004 } }; }),
  pl("VES-02", "Cinquante-six victoires, cinq défaites", (c) => { const p = m([-0.1, 2.35, 2.9], [0.35, 2.35, 2.3], lisse(c.p)); return { cam: vise(p, [TABLEAU[0] - 0.45, 2.3, -3], 48, 0.5, 0.42), cine: { ...MOYEN, focus: dist(p, TABLEAU), flou: 0.004 } }; }),
  pl("VES-03", "1984 : il l'annonce lui-même", (c) => { const p = m([2.0, 2.25, 4.7], [1.1, 2.15, 3.5], lisse(c.p)), s = tete(c, "ali"); return { cam: vise(p, [s[0], s[1] - 0.15, s[2]], 40, 0.44, 0.4), cine: { ...MOYEN, focus: dist(p, s) } }; }),
  pl("VES-04", "Gros plan : son visage", (c) => { const s = tete(c, "ali"), p = m([-1.15, 2.1, 1.75], [-0.8, 2.1, 1.35], lisse(c.p)); return { cam: vise(p, [s[0], s[1] - 0.05, s[2]], 34, 0.56, 0.4), cine: { ...GROS, focus: dist(p, s) } }; }),
  pl("VES-05", "Gros plan : une main posée sur l'autre", (c) => { const p = m([0.85, NAPPE.y + 0.78, 1.55], [0.55, NAPPE.y + 0.68, 1.4], lisse(c.p)), s: V3 = [MAIN_D[0], MAIN_D[1] + 0.12, MAIN_D[2]]; return { cam: vise(p, [s[0], s[1], s[2]], 27, 0.52, 0.5), cine: { ...GROS, focus: dist(p, s), ouverture: 0.0008, flou: 0.007 } }; }),
  pl("VES-06", "Il relève la tête", (c) => { const s = tete(c, "ali"), p = m([-1.6, 2.35, 4.2], [-0.9, 2.2, 2.9], lisse(c.p)); return { cam: vise(p, [s[0], s[1] - 0.35, s[2]], 40, 0.54, 0.36), cine: { ...MOYEN, focus: dist(p, s) } }; }),
  // ================================================================= Les voyages, les enfants malades
  pl("ENF-01", "Il voyage, il aide", (c) => { const k = lisse(c.p); return { cam: vise(m([-2.6, 0.8, 4.4], [-0.7, 0.2, 2.1], k), m([0.7, -0.1, 0], [0.1, 0, -0.9], k), 46, 0.52, 0.45), cine: { ...MOYEN, flou: 0.004 } }; }),
  pl("ENF-02", "La salle de jeux de l'hôpital", (c) => { const p = m([1.5, 2.3, 6.3], [0.7, 2.05, 5.0], lisse(c.p)); return { cam: vise(p, [0.15, 1.4, -0.3], 46, 0.5, 0.45), cine: { ...MOYEN, focus: dist(p, [0, 1.4, 0]), flou: 0.003 } }; }),
  pl("ENF-03", "Gros plan : le petit boxeur rit", (c) => { const p = m([0.0, 1.5, 3.5], [-0.15, 1.55, 3.0], lisse(c.p)), s = tete(c, "petit"); return { cam: vise(p, [s[0] - 0.62, s[1] + 0.32, s[2] - 0.1], 36, 0.5, 0.42), cine: { ...MOYEN, focus: dist(p, s) } }; }),
  // ================================================================= Atlanta, 19 juillet 1996
  pl("VAS-01", "Atlanta, le stade dans la nuit", (c) => { const k = lisse(c.p); return { cam: vise(m([-17, 15, -15], [-7.5, 11.5, -6], k), m([0, -2, 60], [0, 7, 80], k), 50, 0.5, 0.48), cine: NET, brouillard: NUIT }; }),
  pl("VAS-02", "La vasque attend sa flamme", (c) => { const k = lisse(c.p); return { cam: vise(m([3.3, -1.7, 15.5], [2.6, -0.6, 11.5], k), m([-1.6, 5.6, 4], [-3.2, 8.2, -4], k), 52, 0.5, 0.5), cine: NET, brouillard: NUIT }; }),
  pl("VAS-03", "La dernière relayeuse", (c) => { const s = tete(c, "relais"), p = m([1.1, 1.7, -0.6], [-1.6, 2.0, -3.1], lisse(c.p)); return { cam: vise(p, [s[0], s[1] + 0.1, s[2]], 44, 0.46, 0.44), cine: { ...MOYEN, focus: dist(p, s) }, brouillard: NUIT }; }),
  pl("VAS-04", "Dans la lumière, c'est lui", (c) => { const s = tete(c, "ali"), p = m([1.0, 2.1, 5.4], [0.7, 2.2, 3.9], lisse(c.p)); return { cam: vise(p, [s[0], s[1] - 0.25, s[2]], 40, 0.54, 0.38), cine: { ...MOYEN, focus: dist(p, s) }, brouillard: NUIT }; }),
  pl("VAS-05", "Gros plan : Muhammad Ali, la torche", (c) => { const s = tete(c, "ali"), p = m([0.7, 2.35, 2.5], [0.4, 2.4, 2.05], lisse(c.p)); return { cam: vise(p, [s[0] - 0.25, s[1] + 0.1, s[2]], 40, 0.52, 0.4), cine: { ...GROS, focus: dist(p, s) }, brouillard: NUIT }; }),
  pl("VAS-06", "Le monde entier le regarde", (c) => { const p = m([3.9, 2.35, 1.0], [4.4, 2.75, 0.7], lisse(c.p)); return { cam: vise(p, [0, 2.4, -0.3], 50, 0.68, 0.42), cine: NET, brouillard: NUIT }; }),
  pl("VAS-07", "Il lève la torche", (c) => { const s = tete(c, "ali"), k = lisse(c.p), p = m([1.5, 1.35, 3.4], [1.2, 1.2, 3.1], k); return { cam: vise(p, [s[0] - 0.35, mel(s[1], s[1] + 0.55, k), s[2]], 46, 0.5, 0.46), cine: { ...MOYEN, focus: dist(p, s) }, brouillard: NUIT }; }),
  pl("VAS-08", "La vasque s'embrase", (c) => { const k = K(D(c)), q = k01(c.T, k.vasque - 0.2, k.flamme + 0.2), p = plus(m([3.1, 1.2, 6.6], [3.8, 0.9, 8.6], lisse(c.p)), secoue(c.T, [k.flamme], 0.1, 0.35)); return { cam: vise(p, m([-1.4, 4.6, 0], [-3.2, 8.6, -4], q), mel(48, 60, q), 0.5, 0.5), cine: NET, brouillard: NUIT }; }),
  pl("VAS-09", "Son visage dans l'or", (c) => { const s = tete(c, "ali"), p = m([1.35, 1.85, 2.9], [1.0, 1.95, 2.45], lisse(c.p)); return { cam: vise(p, [s[0] - 0.4, s[1] + 0.25, s[2]], 44, 0.54, 0.44), cine: { ...MOYEN, focus: dist(p, s) }, brouillard: NUIT }; }),
  pl("VAS-10", "L'écrin vide de Rome", (c) => { const p = m([-15.1, 2.35, 4.2], [-14.95, 2.35, 3.7], lisse(c.p)), q = k01(c.T, K(D(c)).vide - 0.1, K(D(c)).vide + 0.6), s = tete(c, "ali"); return { cam: vise(p, [-13.2, 1.95, -0.4], 42, 0.5, 0.48), cine: { ...MOYEN, focus: mel(dist(p, [-14, 1.4, 0.6]), dist(p, s), q), ouverture: 0.0007 } }; }),
  pl("VAS-11", "On lui repasse la médaille au cou", (c) => { const k = lisse(c.p), s = tete(c, "ali"), p = m([-1.15, 2.6, 3.6], [-0.75, 2.45, 2.5], k); return { cam: vise(p, [s[0] + 0.3, s[1] - 0.2, s[2]], 42, 0.5, 0.42), cine: { ...MOYEN, focus: dist(p, s) } }; }),
  // ================================================================= 1998 : messager de la paix
  pl("PAI-01", "1998 : messager de la paix", (c) => { const k = lisse(c.p); return { cam: vise(m([3.4, 2.0, 9.6], [2.2, 2.3, 7.9], k), m([0, 3.7, -2], [-0.2, 3.5, -2], k), 50, 0.5, 0.45), cine: NET }; }),
  pl("PAI-02", "La colombe s'envole", (c) => { const s = tete(c, "ali"), p = m([0.35, 2.35, 3.1], [0.6, 2.45, 3.6], lisse(c.p)); return { cam: vise(p, [s[0] + 0.05, s[1] + 0.25, s[2]], 42, 0.45, 0.46), cine: { ...MOYEN, focus: dist(p, s) } }; }),
];
void VASQUE; void SACC; void deb;

/** Lieu « monde » : plans du chapitre 5. Un tiers en gros plan ; caméra toujours en mouvement ; un cadre différent à chaque coupe. */
import type { CtxGen } from "../../../../types";
import type { Cam } from "../../../../maths";
import { PL, vise, type PlanLong } from "../../../atelier/longue";
import type { EtatA } from "../../../atelier/Scene";
import type { Donnees } from "../../../atelier/temps";
import { point } from "../../commun";
import { COUPE, K, type Seg } from "./coupe";
import { ACA, BUR, EIN, SOLV } from "./decor-a";
import { COF, GAL, STO, ecranHop } from "./decor-b";
import { CHEF, EIN_P, LAMPE_F, MAR_S, NOB2, avance, cahot, jeu, qui, tacheP } from "./jeu";
import { telegrammeM } from "./lieu";
import { k01, lisse, m3 as m, mel, pt, type V3 } from "./outils";
import { CAB, EQ } from "./voiture";

const D = (c: CtxGen) => c.data as Donnees;
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const plus = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** Secousse amortie à chaque instant de `ts`. */
const secoue = (T: number, ts: number[], amp: number, d = 0.12): V3 => { let q = 0; for (const t0 of ts) if (T >= t0) q += Math.exp(-(T - t0) / d); return [Math.sin(T * 61) * amp * q, Math.sin(T * 53 + 1) * amp * q, Math.sin(T * 47 + 2) * amp * 0.6 * q]; };
const tete = (c: CtxGen, id: string): V3 => point(qui(jeu(D(c), c.T), id), "tete");
type Cine = NonNullable<EtatA["cine"]>;
const FAM: Record<string, Cine> = {
  ACA: { bloom: 0.26, seuil: 1.4, chaud: 0.05, sat: 1.1, vignette: 0.28, contraste: 1.08 },
  SOL: { bloom: 0.26, seuil: 1.4, chaud: 0.05, sat: 1.1, vignette: 0.24, contraste: 1.07 },
  EIN: { bloom: 0.26, seuil: 1.4, chaud: 0.05, sat: 1.12, vignette: 0.28, contraste: 1.08 },
  JOU: { bloom: 0.24, seuil: 1.45, chaud: 0.01, sat: 1.06, vignette: 0.32, contraste: 1.09 },
  NOB: { bloom: 0.36, seuil: 1.32, chaud: 0.06, sat: 1.14, vignette: 0.3, contraste: 1.1 },
  GUE: { bloom: 0.24, seuil: 1.4, chaud: 0.03, sat: 1.0, vignette: 0.32, contraste: 1.08 },
  BAN: { bloom: 0.3, seuil: 1.35, chaud: 0.04, sat: 1.06, vignette: 0.3, contraste: 1.08 },
  VOI: { bloom: 0.34, seuil: 1.32, chaud: 0.0, sat: 1.08, vignette: 0.28, contraste: 1.1, ombres: [0.95, 0.98, 1.1] },
  VOL: { bloom: 0.34, seuil: 1.32, chaud: 0.02, sat: 1.1, vignette: 0.3, contraste: 1.1, ombres: [0.95, 0.97, 1.12] },
  MIL: { bloom: 0.42, seuil: 1.25, chaud: 0.03, sat: 1.14, vignette: 0.26, contraste: 1.1, ombres: [0.95, 0.97, 1.12] },
};
const GROS = { ouverture: 0.0011, flou: 0.0095 }, MOYEN = { ouverture: 0.0004, flou: 0.0055 }, NET = { ouverture: 0.0001, flou: 0.0016 };
type R = { cam: Cam; cine?: EtatA["cine"]; fx?: EtatA["fx"]; brouillard?: EtatA["brouillard"] };
const pl = (id: Seg, titre: string, f: (c: CtxGen) => R): PlanLong => { const [, s, k] = COUPE.find((x) => x[0] === id)!; return PL("monde", id, titre, s, k, (c) => { const r = f(c); return { cam: r.cam, fx: r.fx, brouillard: r.brouillard, cine: { ...FAM[id.slice(0, 3)], ...r.cine } } as EtatA; }); };
const PLUIE: EtatA["brouillard"] = ["#6A7690", 24, 90], NUIT: EtatA["brouillard"] = ["#2A3458", 40, 230];

export const PLANS: PlanLong[] = [
  // ================================================================= 1911 : l'Académie
  pl("ACA-01", "1911 : la grande porte s'ouvre", (c) => { const s = tete(c, "marie"), p = m([1.7, 1.75, 0.2], [1.15, 1.95, -1.5], lisse(c.p)); return { cam: vise(p, [mel(0.1, s[0], 0.6), 2.55, -7], 44, 0.54, 0.46), cine: { ...MOYEN, focus: dist(p, s), flou: 0.003 } }; }),
  pl("ACA-02", "La table immense : ça part en vrille", (c) => { const p = plus(m([-6.0, 4.1, -3.7], [-4.2, 3.3, -2.5], lisse(c.p)), secoue(c.T, [K(D(c)).vrille - 0.1], 0.05, 0.2)); return { cam: vise(p, [0.1, 1.95, 3.2], 52, 0.52, 0.44), cine: NET }; }),
  pl("ACA-03", "La science, aux hommes", (c) => { const s = tete(c, "aca2"), p = m([-2.0, 2.3, 0.15], [-2.2, 2.35, 0.5], lisse(c.p)); return { cam: vise(p, [s[0] + 0.12, s[1] + 0.02, s[2]], 42, 0.46, 0.42), cine: { ...GROS, focus: dist(p, s), flou: 0.007 } }; }),
  pl("ACA-04", "Les doigts montrent la porte", (c) => { const s = tete(c, "marie"), p = m([0.55, 2.05, 1.1], [0.3, 2.15, 0.2], lisse(c.p)); return { cam: vise(p, [s[0] + 0.05, s[1] - 0.05, s[2]], 40, 0.5, 0.36), cine: { ...MOYEN, focus: dist(p, s) } }; }),
  pl("ACA-05", "Le vote : une boule noire de trop", (c) => { const x = ACA.tubes[0] + ACA.ecart / 2, z = ACA.tubes[2], p = plus(m([x - 0.75, 2.45, z - 3.3], [x - 0.45, 2.3, z - 2.75], lisse(c.p)), secoue(c.T, [K(D(c)).perd + 0.02], 0.03, 0.08)); return { cam: vise(p, [x, 2.0, z], 42, 0.52, 0.47), cine: { ...MOYEN, focus: dist(p, [x, 2, z]), ouverture: 0.0008, flou: 0.007 } }; }),
  pl("ACA-06", "De pas grand-chose", (c) => { const s = tete(c, "marie"), p = m([1.35, 2.35, 2.35], [1.15, 2.4, 2.0], lisse(c.p)); return { cam: vise(p, [s[0] + 0.12, s[1] - 0.12, s[2]], 40, 0.42, 0.38), cine: { ...GROS, focus: dist(p, s), flou: 0.007 } }; }),
  // ================================================================= Bruxelles : Solvay, Einstein
  pl("SOL-01", "Bruxelles, le congrès Solvay", (c) => { const k = lisse(c.p), q = k01(c.T, K(D(c)).bruxelles, K(D(c)).solvay + 0.5), p = m([-6.4, 2.6, 8.4], [-3.4, 3.4, 8.2], k); return { cam: vise(p, m([-6.6, 2.3, 2.6], [0.6, 2.0, -1.4], q), 50, mel(0.52, 0.5, q), 0.46), cine: { ...MOYEN, focus: mel(dist(p, SOLV.chevalet), dist(p, [0, 2, -1]), q), flou: 0.003 } }; }),
  pl("SOL-02", "Les plus grands physiciens du monde dans une seule pièce", (c) => { const p = m([-1.2, 2.75, 8.55], [-0.5, 2.7, 7.7], lisse(c.p)), e = c.T > K(D(c)).piece - 0.02 ? Math.exp(-(c.T - K(D(c)).piece) * 9) : 0; return { cam: vise(p, [0.35, 2.15, -1.6], 57, 0.5, 0.44), cine: NET, fx: e > 0.03 ? { flash: ["#FFF6E0", Math.round(e * 0.42 * 50) / 50] } : undefined }; }),
  pl("SOL-03", "Un visage après l'autre, jusqu'à elle", (c) => { const k = K(D(c)), q = lisse((c.T - (k.vingt4 - 0.35)) / (k.femme - k.vingt4 + 0.2)), z = k01(c.T, k.femme - 0.2, k.elle + 0.5), x = mel(-5.7, MAR_S[0] - 0.1, q), p: V3 = [x + mel(0.35, -0.32, z), mel(2.5, 2.2, z), mel(3.3, 1.75, z)], s = tete(c, "marie"); return { cam: vise(p, m([x + 0.1, 2.12, -1.2], [s[0], s[1] - 0.06, s[2]], z), mel(46, 40, z), 0.5, mel(0.44, 0.4, z)), cine: { ...MOYEN, focus: mel(3.9 + 0.3, dist(p, s), z), flou: 0.004 } }; }),
  pl("EIN-01", "Un certain Albert Einstein", (c) => { const s = tete(c, "einstein"), p = m([EIN_P[0] - 0.75, 2.75, 1.9], [EIN_P[0] - 0.45, 2.8, 1.1], lisse(c.p)); return { cam: vise(p, [EIN_P[0], mel(s[1], EIN_P[1] + 2.4, 0.8), s[2]], 42, 0.54, 0.44), cine: { ...MOYEN, focus: dist(p, s) } }; }),
  pl("EIN-02", "Gros plan : scotché", (c) => { const s = tete(c, "einstein"), p = m([EIN_P[0] + 1.55, 2.98, -0.35], [EIN_P[0] + 1.3, 2.95, -0.72], lisse(c.p)); return { cam: vise(p, [s[0], s[1] - 0.04, s[2]], 44, 0.5, 0.45), cine: { ...GROS, focus: dist(p, s), flou: 0.007 } }; }),
  // ================================================================= Les journaux, la lettre
  pl("JOU-01", "Les journaux s'acharnent", (c) => { const s = tete(c, "marie"), p = m([0.75, 2.3, 4.7], [0.4, 2.2, 3.2], lisse(c.p)); return { cam: vise(p, [s[0] + 0.05, s[1] - 0.02, s[2]], 48, 0.48, 0.42), cine: { ...MOYEN, focus: dist(p, s), flou: 0.004 } }; }),
  pl("JOU-02", "Il lui écrit une lettre", (c) => { const s = tete(c, "einstein"), p = m([1.7, 2.75, 2.7], [1.25, 2.6, 2.35], lisse(c.p)); return { cam: vise(p, m(s, [0.1, EIN.y, 0.1], 0.36), 46, 0.52, 0.45), cine: { ...MOYEN, focus: dist(p, s), flou: 0.004 } }; }),
  pl("JOU-03", "Ces bêtises, elle les laisse tomber", (c) => { const s = tete(c, "marie"), p = m([-0.95, 2.35, 2.1], [-0.6, 2.3, 1.45], lisse(c.p)); return { cam: vise(p, [s[0] + 0.05, s[1] - 0.22, s[2]], 44, 0.54, 0.42), cine: { ...MOYEN, focus: dist(p, s) } }; }),
  // ================================================================= Le deuxième Nobel
  pl("NOB-01", "Un télégramme tombe", (c) => { const k = K(D(c)), M = telegrammeM(D(c), c.T), t = pt(M, [0, 0, 0]), s = tete(c, "marie"), p = m([1.15, 3.1, 3.9], [0.62, 2.85, 2.95], lisse(c.p)), v = k01(c.T, k.tombe - 0.2, k.tombe + 0.3); return { cam: vise(p, m([0.1, mel(s[1], t[1], 0.35), -0.4], [0.1, 1.86, -0.2], v), 48, 0.5, 0.46), cine: { ...MOYEN, focus: mel(dist(p, s), dist(p, t), v), flou: 0.003 } }; }),
  pl("NOB-02", "Deuxième prix Nobel", (c) => { const k = K(D(c)), s = tete(c, "marie"), M: V3 = [NOB2[0], NOB2[1] + 1.62, NOB2[2] + 0.86], v = k01(c.T, k.nobel + 0.3, k.chimie + 0.2), p = m([-0.75, 2.45, 3.6], [-0.35, 2.75, 3.95], lisse(c.p)); return { cam: vise(p, m(M, [0, 2.62, 0.7], v), mel(34, 38, v), mel(0.5, 0.5, v), mel(0.5, 0.46, v)), cine: { ...MOYEN, focus: mel(dist(p, M), dist(p, s), v), ouverture: 0.0007 } }; }),
  pl("NOB-03", "Pour elle toute seule", (c) => { const p = m([-3.6, 3.7, 11.2], [-2.6, 3.9, 10.2], lisse(c.p)); return { cam: vise(p, [0, 2.9, 0], 40, 0.5, 0.5), cine: NET }; }),
  pl("NOB-04", "Elle partage l'honneur avec Pierre", (c) => { const s = tete(c, "marie"), p = m([-0.9, 2.55, 6.2], [-0.35, 2.4, 5.2], lisse(c.p)); return { cam: vise(p, [0.12, mel(2.1, s[1], 0.25), 0], 42, 0.5, 0.45), cine: { ...MOYEN, focus: dist(p, s), flou: 0.003 } }; }),
  pl("NOB-05", "Deux tubes, deux médailles", (c) => { const X = STO.table, p = m([X[0] - 0.7, 2.7, 4.2], [X[0] + 0.25, 2.45, 3.7], lisse(c.p)); return { cam: vise(p, [X[0], 1.62, X[2]], 42, 0.5, 0.46), cine: { ...MOYEN, focus: dist(p, [X[0], 1.6, X[2] - 0.2]), flou: 0.004 } }; }),
  pl("NOB-06", "La seule personne à l'avoir fait", (c) => { const k = lisse(c.p), s = tete(c, "marie"), p = m([0.9, 2.35, 4.0], [0.3, 4.3, 8.6], k); return { cam: vise(p, m([0.25, 1.95, 0], [0.4, 1.7, -2.4], k), 44, mel(0.52, 0.5, k), mel(0.46, 0.5, k)), cine: { ...MOYEN, focus: dist(p, s), flou: 0.0025 } }; }),
  // ================================================================= 1914
  pl("GUE-01", "1914 : le labo se vide", (c) => { const p = m([-1.1, 2.7, 6.6], [-0.5, 2.65, 5.7], lisse(c.p)); return { cam: vise(p, [-1.35, 1.95, 0.2], 54, 0.5, 0.45), cine: NET }; }),
  pl("GUE-02", "Ses recherches en pause", (c) => { const s = tete(c, "marie"), p = m([0.45, 2.5, 3.1], [0.7, 2.45, 2.7], lisse(c.p)); return { cam: vise(p, m(s, [1.35, 1.5, 0.4], 0.3), 42, 0.56, 0.45), cine: { ...MOYEN, focus: dist(p, s) } }; }),
  pl("BAN-01", "Seule dans un train bondé, une caissette très lourde", (c) => { const s = tete(c, "marie"), b: V3 = [0, 0.012 * Math.sin(c.T * 11), 0], p = plus(m([1.5, 2.25, 4.3], [0.95, 2.2, 3.4], lisse(c.p)), b); return { cam: vise(p, [s[0] - 0.05, 1.72, -0.7], 44, 0.52, 0.46), cine: { ...MOYEN, focus: dist(p, s), flou: 0.004 } }; }),
  pl("BAN-02", "Le coffre d'une banque, à Bordeaux", (c) => { const n = COF.niche, p = m([1.35, 2.3, 4.6], [1.0, 2.15, 3.9], lisse(c.p)), q = k01(c.T, K(D(c)).banque, K(D(c)).bordeaux + 0.3); return { cam: vise(p, m([0.05, 2.0, -1.2], [n[0] - 0.1, 1.95, n[2]], q), 44, 0.5, 0.45), cine: { ...MOYEN, focus: mel(dist(p, [-1.1, 2.3, -4.6]), dist(p, n), q), flou: 0.004 } }; }),
  // ================================================================= Les voitures
  pl("VOI-01", "Elle a une idée", (c) => { const s = tete(c, "marie"), p = m([0.85, 2.05, 2.55], [1.05, 2.1, 2.1], lisse(c.p)); return { cam: vise(p, [s[0] - 0.05, s[1] - 0.2, s[2]], 46, 0.54, 0.4), cine: { ...MOYEN, focus: dist(p, s) } }; }),
  pl("VOI-02", "Voir où est la balle", (c) => { const s = tete(c, "chirurgien"), q = tacheP(), p = m([-0.35, 2.45, 4.3], [-0.5, 2.5, 3.2], lisse(c.p)), v = k01(c.T, K(D(c)).voie - 0.2, K(D(c)).est); return { cam: vise(p, m([0.2, 2.3, -0.7], [mel(q[0], s[0], 0.42), 2.42, -0.7], v), 48, 0.5, 0.45), cine: { ...MOYEN, focus: mel(dist(p, s), dist(p, q), v * 0.5), flou: 0.0025 } }; }),
  pl("VOI-03", "La voiture se déplie", (c) => { const p = m([-3.2, 2.9, 14.6], [-1.2, 2.7, 11.6], lisse(c.p)); return { cam: vise(p, [-0.35, 2.2, 4.6], 46, 0.5, 0.48), cine: NET, brouillard: PLUIE }; }),
  pl("VOI-04", "Une main, blanche sur noir", (c) => { const k = K(D(c)), q = lisse((c.T - (k.x + 0.42)) / 1.1), p = m([-0.15, 2.5, 8.75], [0.35, 2.55, 11.1], q); return { cam: vise(p, m([EQ.ecran[0] + 0.45, EQ.ecran[1] - 0.02, EQ.ecran[2]], [0.55, 2.25, 5.4], q), 44, 0.5, 0.46), cine: { ...MOYEN, focus: dist(p, EQ.ecran), flou: 0.0025 }, brouillard: PLUIE }; }),
  pl("VOI-05", "Les phares s'allument un par un", (c) => { const p = m([-7.6, 1.35, 9.2], [-6.2, 1.5, 8.4], c.p); return { cam: vise(p, [0.8, 2.05, -0.5], 50, 0.54, 0.46), cine: { ...NET, bloom: 0.42 }, brouillard: PLUIE }; }),
  pl("VOI-06", "Vingt voitures démarrent ensemble", (c) => { const k = lisse(c.p), z = CHEF[2] + avance(D(c), c.T, -1), p = m([2.9, 3.4, 18.4], [5.2, 8.2, 25.5], k); return { cam: vise(p, m([0.6, 3.0, z - 2], [0, 1.4, z - 10], k), 50, 0.5, mel(0.44, 0.47, k)), cine: NET, brouillard: PLUIE }; }),
  // ================================================================= Au volant
  pl("VOL-01", "Elle forme des jeunes femmes", (c) => { const s = tete(c, "marie"), p = m([1.5, 2.35, 13.0], [2.1, 2.4, 11.9], lisse(c.p)); return { cam: vise(p, [2.95, 1.98, 6.6], 42, 0.5, 0.44), cine: { ...MOYEN, focus: dist(p, s), flou: 0.003 }, brouillard: PLUIE }; }),
  pl("VOL-02", "Elle prend le volant elle-même", (c) => { const s = tete(c, "marie"), b: V3 = [0, 0.4 * cahot(c.T + 0.1), 0], p = plus(m([-0.75, 3.35, 5.3], [-0.2, 3.25, 4.5], lisse(c.p)), b); return { cam: vise(p, [s[0] - 0.08, s[1] - 0.18, s[2]], 40, 0.6, 0.42), cine: { ...MOYEN, focus: dist(p, s), flou: 0.004 }, brouillard: NUIT }; }),
  pl("VOL-03", "Irène, la carte sur les genoux", (c) => { const s = tete(c, "irene"), b: V3 = [0, 0.4 * cahot(c.T + 0.1), 0], p = plus(m([-1.75, 3.2, 4.4], [-1.45, 3.2, 3.7], lisse(c.p)), b); return { cam: vise(p, [s[0] + 0.3, s[1] - 0.24, s[2]], 44, 0.5, 0.42), cine: { ...MOYEN, focus: dist(p, s), flou: 0.004 }, brouillard: NUIT }; }),
  // ================================================================= Un million
  pl("MIL-01", "Une fenêtre s'allume", (c) => { const p = m([1.1, 2.35, 8.2], [0.45, 2.5, 5.4], lisse(c.p)); return { cam: vise(p, [0.0, 2.5, -1], 42, 0.5, 0.45), cine: { ...MOYEN, focus: dist(p, [LAMPE_F[0], 2.4, -1]), flou: 0.003 } }; }),
  pl("MIL-02", "Leurs visages dans la lumière", (c) => { const s = tete(c, "marie"), p = m([-0.7, 2.2, 5.0], [-0.25, 2.25, 4.1], lisse(c.p)); return { cam: vise(p, [0.1, 2.2, 0.2], 42, 0.5, 0.42), cine: { ...MOYEN, focus: dist(p, s), flou: 0.004 }, brouillard: NUIT }; }),
  pl("MIL-03", "Un million", (c) => { const k = c.p * (2 - c.p); return { cam: vise(m([-5, 11, 16], [3, 27, 30], k), m([-2, 2.5, -46], [0, 0, -120], k), 50, 0.5, mel(0.42, 0.4, k)), cine: { ...NET, bloom: 0.4 }, brouillard: ["#2C3864", 90, 620] }; }),
];
void BUR; void GAL; void CAB; void ecranHop;

/** Lieu « rings » : plans (Rome 9, Miami 18, Atlanta 4, New York 10). Un tiers en gros plan ; caméra toujours en mouvement, secouée par les coups. */
import { PL, vise } from "../../../atelier/longue";
import type { Donnees } from "../../../atelier/temps";
import type { CtxGen } from "../../../../types";
import type { EtatA } from "../../../atelier/Scene";
import type { Cam } from "../../../../maths";
import { PI, k01, lisse, mel, type V3 } from "../../../fleurs/poses";
import { point } from "../../commun";
import { COUPE, K, deb, type Seg } from "./coupe";
import { AFFICHE, CLOCHE } from "./decor";
import { S, coupsDe, jeu, loc, qui } from "./jeu";

const D = (c: CtxGen) => c.data as Donnees;
const m = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const az = (r: number, a: number, y: number): V3 => [Math.sin(a) * r, y, Math.cos(a) * r];
/** Secousse amortie à chaque instant de `ts`. */
const secoue = (T: number, ts: number[], amp: number): V3 => {
  let q = 0;
  for (const t0 of ts) if (T >= t0) q += Math.exp(-(T - t0) / 0.11);
  return [Math.sin(T * 61) * amp * q, Math.sin(T * 53 + 1) * amp * q, Math.sin(T * 47 + 2) * amp * 0.6 * q];
};
const plus = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const touches = (c: CtxGen, s: Seg) => coupsDe(D(c), s).filter((x) => !x.rate && x.vers !== "x").map((x) => x.t);
const tete = (c: CtxGen, id: string): V3 => point(qui(jeu(D(c), c.T), id), "tete");
/** Réglages d'image par salle ; les plans précisent mise au point et flou. */
const SALLE: Record<string, { cine: NonNullable<EtatA["cine"]>; brouillard?: EtatA["brouillard"] }> = {
  ROM: { cine: { bloom: 0.2, seuil: 1.5, chaud: 0.05, sat: 1.12, vignette: 0.14 } },
  MIA: { cine: { bloom: 0.42, seuil: 1.35, chaud: 0.03, contraste: 1.12, vignette: 0.4, ombres: [0.9, 0.98, 1.12] }, brouillard: ["#0C121C", 15, 46] },
  ATL: { cine: { bloom: 0.4, seuil: 1.35, chaud: 0.1, sat: 1.14, vignette: 0.3, lumieres: [1.06, 1.0, 0.9] } },
  NYC: { cine: { bloom: 0.38, seuil: 1.4, chaud: 0.0, sat: 1.14, contraste: 1.1, vignette: 0.3, ombres: [0.94, 0.95, 1.12] }, brouillard: ["#141536", 26, 74] },
};
const GROS = { ouverture: 0.0011, flou: 0.0095 }, MOYEN = { ouverture: 0.0004, flou: 0.0055 }, NET = { ouverture: 0.0001, flou: 0.0016 };
type R = { cam: Cam; cine?: EtatA["cine"]; fx?: EtatA["fx"] };
const pl = (id: Seg, titre: string, f: (c: CtxGen) => R) => {
  const [, s, k] = COUPE.find((x) => x[0] === id)!, q = SALLE[id.slice(0, 3)];
  return PL("rings", id, titre, s, k, (c) => { const r = f(c); return { cam: r.cam, fx: r.fx, brouillard: q.brouillard, cine: { ...q.cine, ...r.cine } } as EtatA; });
};

export const PLANS = [
  // ================================================================= ROME 1960
  pl("ROM-01", "Rome : la coupole, le ring, il s'échauffe", (c) => { const k = lisse(c.p); return { cam: vise(m([8.6, 8.4, 13.2], [4.6, 5.0, 9.6], k), m([0, 4.2, 0], [0.1, S + 1.7, 0.3], k), mel(52, 44, k), 0.54, mel(0.6, 0.55, k)), cine: NET }; }),
  pl("ROM-02", "Un mètre quatre-vingt-dix : la toise", (c) => { const k = lisse(Math.min(1, c.p * 1.25)); return { cam: vise(m([1.5, S + 0.75, 4.3], [1.15, S + 2.25, 3.75], k), m([0.2, S + 0.75, 0], [0.3, S + 2.25, 0], k), 42, 0.46, mel(0.5, 0.42, k)), cine: MOYEN }; }),
  pl("ROM-03", "Gros plan : des jambes qui dansent", (c) => { const p: V3 = [mel(1.9, 0.7, c.p), S + 0.34, mel(1.7, 2.35, c.p)], s: V3 = [0.05, S + 0.52, 0]; return { cam: vise(p, s, 38, 0.52, 0.47), cine: { ...GROS, focus: dist(p, s) } }; }),
  pl("ROM-04", "Trois combats, trois victoires", (c) => ({ cam: vise(m([-1.0, S + 2.55, 5.7], [-0.3, S + 2.45, 5.1], lisse(c.p)), [0.1, S + 1.95, 0.4], 44, 0.4, 0.5), cine: NET })),
  pl("ROM-05", "En finale : par-dessus l'épaule, le Polonais", (c) => { const p = m([1.9, S + 2.95, 3.5], [1.25, S + 2.75, 3.25], c.p), s = tete(c, "polonais"); return { cam: vise(p, s, 40, 0.6, 0.38), cine: { ...MOYEN, focus: dist(p, s) } }; }),
  pl("ROM-06", "Gros plan : plus vieux, plus costaud", (c) => { const p = plus(m([-1.05, S + 1.75, 1.75], [-0.62, S + 2.0, 1.2], lisse(c.p)), secoue(c.T, [K(D(c)).poings], 0.02)), s: V3 = [0.02, S + 2.45, -0.95]; return { cam: vise(p, s, 36, 0.57, 0.36), cine: { ...GROS, focus: dist(p, s) } }; }),
  pl("ROM-07", "Premier round : Cassius dans les cordes", (c) => { const p = plus(m([0.75, S + 3.3, 3.1], [0.05, S + 2.75, 3.1], c.p), secoue(c.T, touches(c, "ROM-07"), 0.06)); return { cam: vise(p, [-2.3, S + 1.95, 0], 42, 0.47, 0.44), cine: MOYEN }; }),
  pl("ROM-08", "Troisième round : il danse, il domine", (c) => { const w = 0.35 + 0.52 * (c.T - deb(D(c), "ROM-08")), p = plus(az(3.55, w + PI - 1.05 + 0.5 * lisse(c.p), S + mel(1.5, 2.3, c.p)), secoue(c.T, touches(c, "ROM-08"), 0.045)); return { cam: vise(p, [0, S + 2.0, 0], 52, 0.47, 0.44), cine: MOYEN }; }),
  pl("ROM-09", "Médaille d'or ! Le podium", (c) => ({ cam: vise(m([3.9, 2.5, 6.9], [2.7, 2.7, 5.7], lisse(c.p)), m([0.1, 3.3, 0.3], [0.05, 3.45, 0.1], c.p), 42, 0.47, 0.42), cine: MOYEN })),
  // ================================================================= MIAMI 1964
  pl("MIA-01", "Miami : le hangar noir, un seul projecteur", (c) => { const k = lisse(c.p); return { cam: vise(m([-8.2, 3.7, 12.4], [-5.2, 3.2, 9.9], k), [0, 3.4, 0], 46, 0.54, 0.52), cine: NET }; }),
  pl("MIA-02", "Gros plan : il faut assumer", (c) => { const p = m([0.75, S + 2.1, 0.45], [0.98, S + 2.2, 0.72], c.p), s = tete(c, "ali"); return { cam: vise(p, s, 34, 0.42, 0.4), cine: { ...GROS, focus: dist(p, s) } }; }),
  pl("MIA-03", "Sonny Liston entre dans la lumière", (c) => { const p = m([1.05, S + 0.4, 0.25], [0.85, S + 0.65, 0.7], c.p), s = tete(c, "liston"); return { cam: vise(p, [s[0], s[1] - 0.45, s[2]], 50, 0.5, 0.34), cine: MOYEN }; }),
  pl("MIA-04", "Gros plan : les gants qui se cognent", (c) => { const p = plus(m([0.35, S + 1.45, 0.05], [0.12, S + 1.5, -0.1], c.p), secoue(c.T, [K(D(c)).monstre, K(D(c)).monstre - 0.95], 0.03)), s: V3 = [-0.75, S + 2.05, -0.75]; return { cam: vise(p, s, 50, 0.5, 0.42), cine: { ...GROS, focus: dist(p, [-0.8, S + 1.7, -0.8]) } }; }),
  pl("MIA-05", "Au premier rang : personne n'y croit", (c) => { const p: V3 = [mel(-0.35, 0.45, lisse(c.p)), 2.75, mel(10.4, 10.0, c.p)], q = k01(c.T, K(D(c)).imbattable - 0.75, K(D(c)).imbattable - 0.35); return { cam: vise(p, [0.12, 2.55, 6.4], 36, 0.5, 0.5), cine: { ...MOYEN, focus: mel(3.0, 9.3, q), ouverture: 0.0007 } }; }),
  pl("MIA-06", "Derrière l'épaule de Liston : le gamin", (c) => { const k = lisse(Math.min(1, c.p * 1.3)), p = m([-3.05, S + 2.75, -2.75], [-1.75, S + 2.6, -3.55], k), s = tete(c, "ali"); return { cam: vise(p, s, 38, mel(0.4, 0.34, k), 0.42), cine: { ...MOYEN, focus: dist(p, s) } }; }),
  pl("MIA-07", "L'affiche : 25 février 1964", (c) => { const d = mel(4.7, 4.1, lisse(c.p)), u = mel(-0.5, 0.35, c.p), p: V3 = [AFFICHE[0] - 0.707 * d + 0.707 * u, 2.75, AFFICHE[2] + 0.707 * d + 0.707 * u]; return { cam: vise(p, [AFFICHE[0], AFFICHE[1] + 0.02, AFFICHE[2]], 40, 0.52, 0.47), cine: { ...MOYEN, focus: d, flou: 0.007 } }; }),
  pl("MIA-08", "Gros plan : la cloche sonne", (c) => { const p = plus(m([6.5, S + 1.35, -2.25], [6.15, S + 1.25, -1.9], lisse(c.p)), secoue(c.T, [K(D(c)).cloche1], 0.02)), s: V3 = [CLOCHE[0] + 0.1, S + 1.05, CLOCHE[2]]; return { cam: vise(p, s, 38, 0.38, 0.46), cine: { ...GROS, focus: dist(p, s) - 0.1 } }; }),
  pl("MIA-09", "Et le gamin danse : orbite", (c) => ({ cam: vise(az(mel(7.4, 6.6, c.p), mel(-0.75, 0.3, c.p), S + 3.2), [0, S + 1.45, 0], 40, 0.5, 0.48), cine: NET })),
  pl("MIA-10", "Il pique, il repart", (c) => { const p = plus(m([0.35, S + 2.35, 3.0], [-0.75, S + 2.25, 3.05], lisse(c.p)), secoue(c.T, touches(c, "MIA-10"), 0.035)); return { cam: vise(p, m([0.1, S + 2.2, 0], [-0.65, S + 2.05, 0], lisse(c.p)), 42, 0.5, 0.42), cine: MOYEN }; }),
  pl("MIA-11", "Vu du projecteur : un, deux, trois rounds", (c) => ({ cam: vise([mel(1.6, -0.9, c.p), 8.9, mel(1.3, 1.9, c.p)], [0, S, 0.15], mel(58, 54, c.p), 0.5, 0.47), cine: { ...NET, vignette: 0.45 } })),
  pl("MIA-12", "Avant le septième : il est prêt", (c) => { const p = m([0.05, S + 2.15, -0.5], [0.2, S + 2.2, -0.15], c.p), s = tete(c, "ali"); return { cam: vise(p, s, 40, 0.36, 0.4), cine: { ...MOYEN, focus: dist(p, s) } }; }),
  pl("MIA-13", "La cloche… et Liston, au fond, reste assis", (c) => { const p = m([6.45, S + 1.5, 1.2], [6.1, S + 1.45, 0.95], c.p), q = k01(c.T, K(D(c)).cloche7 + 0.25, K(D(c)).cloche7 + 0.65); return { cam: vise(p, [-2.95, S + 1.35, -2.95], 31, 0.35, 0.45), cine: { ...GROS, focus: mel(dist(p, [CLOCHE[0], S + 1, CLOCHE[2]]), 9.9, q), flou: 0.008 } }; }),
  pl("MIA-14", "Gros plan : le tabouret", (c) => { const p = m([-1.15, S + 0.42, -1.45], [-1.45, S + 0.5, -1.72], c.p), s: V3 = [-2.7, S + 0.62, -2.72]; return { cam: vise(p, s, 42, 0.52, 0.45), cine: { ...GROS, focus: dist(p, s) - 0.2, sat: 0.95 } }; }),
  pl("MIA-15", "Gros plan : il ne se relève pas", (c) => { const p = m([-1.2, S + 1.55, -1.42], [-1.4, S + 1.6, -1.58], c.p), s = tete(c, "liston"); return { cam: vise(p, s, 38, 0.55, 0.4), cine: { ...GROS, focus: dist(p, s) - 0.3, sat: 0.95 } }; }),
  pl("MIA-16", "C'est fini ! La joie explose", (c) => { const k = 1 - (1 - c.p) ** 3, p = plus(m([-2.5, S + 0.55, 0.0], [-3.5, S + 1.35, -0.5], k), secoue(c.T, [K(D(c)).fini + 0.02, K(D(c)).fini + 0.7], 0.05)); return { cam: vise(p, m([0.7, S + 2.6, 0.9], [0.3, S + 2.1, 0.7], k), 56, 0.46, 0.44), cine: { ...NET, expo: 1.06 } }; }),
  pl("MIA-17", "Champion du monde", (c) => { const p = m([-2.35, S + 0.85, -0.35], [-2.0, S + 1.05, -0.1], c.p); return { cam: vise(p, [0.2, S + 2.6, 0.6], 50, 0.5, 0.42), cine: MOYEN }; }),
  pl("MIA-18", "Dix ans après : le gamin au vélo", (c) => { const p = m([-1.75, 1.85, 12.5], [-1.15, 1.75, 11.5], lisse(c.p)); return { cam: vise(p, [0.55, 2.35, 7.5], 40, 0.54, 0.5), cine: { ...MOYEN, focus: mel(5.5, 7.5, c.p) } }; }),
  // ================================================================= ATLANTA 1970
  pl("ATL-01", "Atlanta : le petit théâtre attend", (c) => { const k = lisse(c.p); return { cam: vise(m([5.4, 5.6, 7.4], [2.6, 4.8, 4.9], k), m([0, 5.4, -8], [0, 5.0, -8], k), 54, 0.47, 0.5), cine: NET }; }),
  pl("ATL-02", "Le rideau s'ouvre", (c) => { const k = lisse(c.p); return { cam: vise(m([1.9, S + 1.6, -3.7], [0.9, S + 1.35, -4.3], k), m([0, S + 2.3, -8.4], [0, S + 2.0, -8.0], k), 48, 0.5, 0.45), cine: { ...MOYEN, focus: 4.6 } }; }),
  pl("ATL-03", "Il remonte sur un ring", (c) => { const k = lisse(Math.min(1, c.p * 1.2)), p = m([5.7, 0.95, 6.3], [5.75, 2.9, 5.7], k); return { cam: vise(p, m([3.1, 0.75, 5.7], [3.1, S + 2.1, 4.35], k), 46, 0.45, 0.46), cine: MOYEN }; }),
  pl("ATL-04", "Et il gagne", (c) => ({ cam: vise(m([-1.5, S + 0.9, 3.5], [-1.0, S + 1.1, 3.25], c.p), [0.25, S + 2.25, 0.3], 58, 0.48, 0.45), cine: NET })),
  // ================================================================= NEW YORK 1971
  pl("NYC-01", "New York : l'arène géante", (c) => { const k = lisse(c.p); return { cam: vise(m([13.5, 12.6, 17.5], [7.6, 6.6, 11.6], k), m([0, 6.0, 0], [0, 5.0, 0], k), 52, 0.5, 0.5), cine: NET }; }),
  pl("NYC-02", "Face à face : Joe Frazier", (c) => { const k = lisse(c.p), p = m([-1.6, S + 2.35, 3.2], [0.35, S + 2.4, 2.75], k); return { cam: vise(p, m([-0.6, S + 2.35, 0], [0.55, S + 2.3, 0], k), 38, mel(0.46, 0.55, k), 0.4), cine: MOYEN }; }),
  pl("NYC-03", "Le combat du siècle", (c) => { const p = plus(az(mel(6.2, 5.4, c.p), mel(0.1, 1.15, c.p), S + mel(2.9, 2.5, c.p)), secoue(c.T, touches(c, "NYC-03"), 0.05)); return { cam: vise(p, [0, S + 1.9, 0], 46, 0.5, 0.46), cine: NET }; }),
  pl("NYC-04", "Gros plan : quinze rounds", (c) => { const p = m([-0.35, S + 2.4, 8.4], [-0.55, S + 2.35, 7.7], c.p), s: V3 = [-1.35, S + 2.25, 4.9]; return { cam: vise(p, s, 38, 0.3, 0.45), cine: { ...MOYEN, focus: dist(p, s) } }; }),
  pl("NYC-05", "Quinzième round : le crochet du gauche", (c) => { const h = K(D(c)).gauche + 0.16, k = lisse(k01(c.T, deb(D(c), "NYC-05"), h)), p = plus(m([2.6, S + 2.6, 4.1], [1.75, S + 2.3, 2.75], k), secoue(c.T, [h], 0.07)); return { cam: vise(p, m([1.8, S + 2.0, 0], [1.35, S + 2.3, 0], k), 42, 0.5, 0.42), cine: MOYEN }; }),
  pl("NYC-06", "Au ralenti : Ali au tapis", (c) => { const h = K(D(c)).tapis + 0.22, k = lisse(c.p), p = plus(m([-2.3, S + 0.75, 3.7], [-2.75, S + 0.42, 3.05], k), secoue(c.T, [h], 0.07)); return { cam: vise(p, m([0.3, S + 1.9, 0], [-0.75, S + 0.55, 0], k), 54, mel(0.52, 0.5, k), mel(0.42, 0.52, k)), cine: { ...MOYEN, ouverture: 0.0003 } }; }),
  pl("NYC-07", "Il se relève, tout de suite", (c) => { const k = lisse(Math.min(1, c.p * 1.1)), s = tete(c, "ali"), p = m([-2.35, S + 0.5, 2.7], [-0.6, S + 2.0, 3.35], k); return { cam: vise(p, m([-1.1, S + 0.7, 0], [s[0], Math.min(s[1], S + 2.3), 0], k), 46, 0.46, 0.44), cine: MOYEN }; }),
  pl("NYC-08", "Les juges, puis le bras de Frazier", (c) => { const p = m([-1.0, 3.35, 10.3], [0.35, 3.15, 9.7], lisse(c.p)), q = k01(c.T, K(D(c)).victoire - 0.3, K(D(c)).victoire + 0.1); return { cam: vise(p, [0.1, 3.0, 4], 42, 0.5, 0.48), cine: { ...MOYEN, focus: mel(3.5, 8.8, q), ouverture: 0.0006 } }; }),
  pl("NYC-09", "Trente-et-une victoires, une défaite", (c) => { const p = m([1.5, 2.6, 9.9], [0.9, 2.7, 9.1], c.p); return { cam: vise(p, [0, 9.5, 2.2], 54, 0.58, 0.3), cine: { ...MOYEN, focus: 10, ouverture: 0.0003 } }; }),
  pl("NYC-10", "Gros plan : digne", (c) => { const p = m([0.15, S + 2.2, 3.15], [-0.15, S + 2.3, 2.75], lisse(c.p)), s = tete(c, "ali"); return { cam: vise(p, s, 38, 0.4, 0.4), cine: { ...GROS, focus: dist(p, s) - 0.3 } }; }),
];
export { loc };

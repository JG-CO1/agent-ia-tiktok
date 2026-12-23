/** Lieu « rings » : plans (Rome 9, Miami 18, Atlanta 4, New York 11). Un tiers en gros plan ; caméra toujours en mouvement, secouée par les coups. */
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
/** Point repéré sur l'axe d'un duel d'angle `w` : `s` vers le premier boxeur, `l` de côté, hauteur `y`. */
const axe = (w: number, s: number, l: number, y: number): V3 => [s * Math.sin(w) + l * Math.cos(w), y, s * Math.cos(w) - l * Math.sin(w)];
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
  pl("ROM-03", "Gros plan : des jambes qui dansent", (c) => { const p: V3 = [mel(3.2, 2.7, c.p), S + 0.42, mel(1.2, -0.9, c.p)], s: V3 = [0.05, S + 0.42, 0]; return { cam: vise(p, s, 36, 0.52, 0.53), cine: { ...GROS, focus: dist(p, s) } }; }),
  pl("ROM-04", "Trois combats, trois victoires", (c) => ({ cam: vise(m([-1.0, S + 2.55, 5.7], [-0.3, S + 2.45, 5.1], lisse(c.p)), [0.1, S + 1.95, 0.4], 44, 0.4, 0.5), cine: NET })),
  pl("ROM-05", "En finale : le Polonais, plus vieux", (c) => { const k = lisse(c.p), p = m([-0.95, S + 2.15, 4.3], [0.45, S + 2.25, 3.75], k); return { cam: vise(p, m([-0.15, S + 2.1, 0.2], [0.35, S + 2.1, 0.2], k), 42, 0.5, 0.42), cine: { ...MOYEN, focus: dist(p, [0.3, S + 2, 0.5]) } }; }),
  pl("ROM-06", "Gros plan : plus vieux, plus costaud", (c) => { const p = plus(m([-1.1, S + 1.8, 2.0], [-0.72, S + 2.0, 1.5], lisse(c.p)), secoue(c.T, [K(D(c)).poings], 0.02)), s: V3 = [0.02, S + 2.45, -0.95]; return { cam: vise(p, s, 36, 0.56, 0.38), cine: { ...GROS, focus: dist(p, s) } }; }),
  pl("ROM-07", "Premier round : Cassius dans les cordes", (c) => { const p = plus(m([-1.45, S + 3.0, 2.15], [-1.75, S + 2.95, 1.75], c.p), secoue(c.T, touches(c, "ROM-07"), 0.05)); return { cam: vise(p, [-2.75, S + 2.0, 0], 50, 0.5, 0.42), cine: MOYEN }; }),
  pl("ROM-08", "Troisième round : il danse, on ne voit plus que lui", (c) => { const w = 0.35 + 0.52 * (c.T - deb(D(c), "ROM-08")), k = lisse(c.p), p = plus(axe(w, mel(-0.75, -0.45, k), mel(3.45, 2.75, k), S + mel(2.85, 2.6, k)), secoue(c.T, touches(c, "ROM-08"), 0.04)), s = tete(c, "ali"); return { cam: vise(p, m([s[0], S + 2.15, s[2]], [0, S + 2.1, 0], mel(0.3, 0.12, k)), 39, 0.46, 0.42), cine: { ...MOYEN, focus: dist(p, s), ouverture: 0.0007 } }; }),
  pl("ROM-09", "Médaille d'or ! Le podium", (c) => ({ cam: vise(m([3.6, 2.6, 6.9], [2.2, 2.8, 5.9], lisse(c.p)), m([0.1, 3.0, 0.3], [0.05, 3.1, 0.1], c.p), 42, 0.5, 0.42), cine: MOYEN })),
  // ================================================================= MIAMI 1964
  pl("MIA-01", "Miami : le hangar noir, un seul projecteur", (c) => { const k = lisse(c.p); return { cam: vise(m([-5.4, 4.3, 9.6], [-3.1, 3.5, 7.6], k), m([0.2, 3.5, 0], [0.3, 3.2, 0.2], k), 48, 0.52, 0.5), cine: NET }; }),
  pl("MIA-02", "Gros plan : il faut assumer", (c) => { const p = m([0.75, S + 2.1, 0.45], [0.98, S + 2.2, 0.72], c.p), s = tete(c, "ali"); return { cam: vise(p, s, 34, 0.42, 0.4), cine: { ...GROS, focus: dist(p, s) } }; }),
  pl("MIA-03", "Sonny Liston entre dans la lumière", (c) => { const p = m([1.05, S + 0.4, 0.25], [0.85, S + 0.65, 0.7], c.p), s = tete(c, "liston"); return { cam: vise(p, [s[0], s[1] - 0.45, s[2]], 50, 0.5, 0.34), cine: MOYEN }; }),
  pl("MIA-04", "Gros plan : les gants qui se cognent", (c) => { const p = plus(m([0.35, S + 1.45, 0.05], [0.12, S + 1.5, -0.1], c.p), secoue(c.T, [K(D(c)).monstre, K(D(c)).monstre - 0.95], 0.03)), s: V3 = [-0.75, S + 2.05, -0.75]; return { cam: vise(p, s, 50, 0.5, 0.42), cine: { ...GROS, focus: dist(p, [-0.8, S + 1.7, -0.8]) } }; }),
  pl("MIA-05", "Au premier rang : personne n'y croit", (c) => { const p = m([-0.95, S + 1.2, 0.7], [-0.6, S + 1.14, 1.35], lisse(c.p)), s: V3 = [-1.0, 1.72, 7.3]; return { cam: vise(p, s, 35, 0.47, 0.44), cine: { ...MOYEN, focus: dist(p, s), ouverture: 0.0006 } }; }),
  pl("MIA-06", "Par-dessus l'épaule de Liston : le gamin sourit", (c) => { const k = lisse(Math.min(1, c.p * 1.2)), p = axe(PI / 4, mel(-3.3, -2.8, k), mel(1.75, 1.62, k), S + mel(2.6, 2.45, k)), s = tete(c, "ali"); return { cam: vise(p, [s[0], S + 2.2, s[2]], 30, 0.42, 0.41), cine: { ...MOYEN, focus: dist(p, s), ouverture: 0.0007 } }; }),
  pl("MIA-07", "L'affiche : 25 février 1964", (c) => { const d = mel(5.9, 5.1, lisse(c.p)), u = mel(-0.5, 0.35, c.p), p: V3 = [AFFICHE[0] - 0.707 * d + 0.707 * u, 2.75, AFFICHE[2] + 0.707 * d + 0.707 * u]; return { cam: vise(p, [AFFICHE[0], AFFICHE[1] + 0.02, AFFICHE[2]], 40, 0.52, 0.42), cine: { ...MOYEN, focus: d, flou: 0.007 } }; }),
  pl("MIA-08", "Gros plan : la cloche sonne", (c) => { const p = plus(m([6.5, S + 1.35, -2.25], [6.15, S + 1.25, -1.9], lisse(c.p)), secoue(c.T, [K(D(c)).cloche1], 0.02)), s: V3 = [CLOCHE[0] + 0.1, S + 1.05, CLOCHE[2]]; return { cam: vise(p, s, 38, 0.38, 0.46), cine: { ...GROS, focus: dist(p, s) - 0.1 } }; }),
  pl("MIA-09", "Et le gamin danse : orbite", (c) => { const w = 0.2 + 0.95 * (c.T - deb(D(c), "MIA-09")), k = lisse(c.p), p = axe(w, mel(0.2, 0.6, k), mel(3.6, 2.9, k), S + mel(2.95, 2.75, k)); return { cam: vise(p, axe(w, 1.55, 0, S + 1.95), 44, 0.5, 0.43), cine: { ...MOYEN, focus: dist(p, tete(c, "ali")) } }; }),
  pl("MIA-10", "Il pique, il repart", (c) => { const k = lisse(c.p), p = plus(m([0.9, S + 2.9, 3.4], [0.55, S + 2.6, 2.95], k), secoue(c.T, touches(c, "MIA-10"), 0.035)); return { cam: vise(p, m([-0.4, S + 2.1, 0], [-0.95, S + 2.05, 0], k), 45, 0.5, 0.42), cine: { ...MOYEN, focus: dist(p, tete(c, "ali")) } }; }),
  pl("MIA-11", "Vu du projecteur : un, deux, trois rounds", (c) => ({ cam: vise([mel(1.6, -0.9, c.p), 8.9, mel(1.3, 1.9, c.p)], [0, S, 0.15], mel(58, 54, c.p), 0.5, 0.47), cine: { ...NET, vignette: 0.45 } })),
  pl("MIA-12", "Avant le septième : Liston épuisé", (c) => { const p = m([-0.62, S + 1.95, -0.98], [-0.9, S + 1.85, -1.12], c.p), s = tete(c, "liston"); return { cam: vise(p, s, 40, 0.37, 0.44), cine: { ...MOYEN, focus: dist(p, s) - 0.3 } }; }),
  pl("MIA-13", "La cloche… et Liston, au fond, reste assis", (c) => { const p = m([6.45, S + 1.5, 1.2], [6.1, S + 1.45, 0.95], c.p), q = k01(c.T, K(D(c)).cloche7 + 0.25, K(D(c)).cloche7 + 0.65); return { cam: vise(p, [-2.95, S + 1.35, -2.95], 31, 0.35, 0.45), cine: { ...GROS, focus: mel(dist(p, [CLOCHE[0], S + 1, CLOCHE[2]]), 9.9, q), flou: 0.008 } }; }),
  pl("MIA-14", "De profil, entre les cordes : assis sur son tabouret", (c) => { const p = m([-0.45, S + 1.22, -5.55], [-0.75, S + 1.18, -5.3], c.p), s: V3 = [-2.75, S + 1.35, -2.85]; return { cam: vise(p, s, 50, 0.5, 0.5), cine: { ...NET, focus: dist(p, s), sat: 0.95 } }; }),
  pl("MIA-15", "Gros plan : il ne se relève pas", (c) => { const p = m([-1.2, S + 1.55, -1.42], [-1.4, S + 1.6, -1.58], c.p), s = tete(c, "liston"); return { cam: vise(p, s, 38, 0.55, 0.4), cine: { ...GROS, focus: dist(p, s) - 0.3, sat: 0.95 } }; }),
  pl("MIA-16", "C'est fini ! La joie explose", (c) => { const k = 1 - (1 - c.p) ** 3, p = plus(m([-2.5, S + 0.55, 0.0], [-3.5, S + 1.35, -0.5], k), secoue(c.T, [K(D(c)).fini + 0.02, K(D(c)).fini + 0.7], 0.05)); return { cam: vise(p, m([0.7, S + 2.6, 0.9], [0.3, S + 2.1, 0.7], k), 56, 0.46, 0.44), cine: { ...NET, expo: 1.06 } }; }),
  pl("MIA-17", "Champion du monde", (c) => { const p = m([-2.85, S + 1.65, -0.45], [-2.35, S + 1.8, -0.2], c.p); return { cam: vise(p, [0.2, S + 2.55, 0.6], 46, 0.5, 0.45), cine: MOYEN }; }),
  pl("MIA-18", "Dix ans après : le gamin au vélo", (c) => { const p = m([-1.75, 1.85, 12.5], [-1.15, 1.75, 11.5], lisse(c.p)); return { cam: vise(p, [0.55, 2.35, 7.5], 40, 0.54, 0.5), cine: { ...MOYEN, focus: mel(5.5, 7.5, c.p) } }; }),
  // ================================================================= ATLANTA 1970
  pl("ATL-01", "Atlanta : le petit théâtre attend", (c) => { const k = lisse(c.p); return { cam: vise(m([5.4, 5.6, 7.4], [2.6, 4.8, 4.9], k), m([0, 5.4, -8], [0, 5.0, -8], k), 54, 0.47, 0.5), cine: NET }; }),
  pl("ATL-02", "Le rideau s'ouvre", (c) => { const k = lisse(c.p); return { cam: vise(m([1.9, S + 1.6, -3.7], [0.9, S + 1.35, -4.3], k), m([0, S + 2.3, -8.4], [0, S + 2.0, -8.0], k), 48, 0.5, 0.45), cine: { ...MOYEN, focus: 4.6 } }; }),
  pl("ATL-03", "Il remonte sur un ring", (c) => { const s = tete(c, "ali"), p = m([3.4, S + 3.35, 1.75], [2.85, S + 2.8, 1.0], lisse(c.p)); return { cam: vise(p, [s[0], s[1] - 0.35, s[2]], 38, 0.48, 0.42), cine: { ...MOYEN, focus: dist(p, s) } }; }),
  pl("ATL-04", "Et il gagne", (c) => ({ cam: vise(m([-1.5, S + 0.9, 3.5], [-1.0, S + 1.1, 3.25], c.p), [0.55, S + 2.15, 0.3], 58, 0.48, 0.46), cine: NET })),
  // ================================================================= NEW YORK 1971
  pl("NYC-01", "New York : l'arène géante", (c) => { const k = lisse(c.p); return { cam: vise(m([13.5, 12.6, 17.5], [7.6, 6.6, 11.6], k), m([0, 6.0, 0], [0, 5.0, 0], k), 52, 0.5, 0.5), cine: NET }; }),
  pl("NYC-02", "Face à face : Joe Frazier", (c) => { const k = lisse(c.p), p = m([-1.6, S + 2.35, 3.2], [0.35, S + 2.4, 2.75], k); return { cam: vise(p, m([-0.6, S + 2.35, 0], [0.55, S + 2.3, 0], k), 38, mel(0.46, 0.55, k), 0.4), cine: MOYEN }; }),
  pl("NYC-03", "Le combat du siècle", (c) => { const w = -0.9 + 0.3 * (c.T - deb(D(c), "NYC-03")), k = lisse(c.p), p = plus(axe(w, mel(-1.35, -1.0, k), mel(2.95, 2.35, k), S + mel(2.95, 2.65, k)), secoue(c.T, touches(c, "NYC-03"), 0.05)); return { cam: vise(p, axe(w, 0.35, 0, S + 2.0), 46, 0.5, 0.43), cine: { ...MOYEN, focus: dist(p, tete(c, "ali")) } }; }),
  pl("NYC-04", "Quinze rounds : la pancarte défile, ils tiennent", (c) => { const p = m([-0.25, S + 2.95, 8.2], [-0.2, S + 2.88, 7.85], c.p); return { cam: vise(p, [0.9, S + 2.15, 1.5], 36, 0.67, 0.42), cine: { ...NET, focus: 5.0 } }; }),
  pl("NYC-05", "Quinzième round : le crochet du gauche", (c) => { const h = K(D(c)).gauche + 0.16, k = lisse(k01(c.T, deb(D(c), "NYC-05"), h)), p = plus(m([3.45, S + 2.95, 3.1], [2.95, S + 2.7, 2.3], k), secoue(c.T, [h], 0.07)); return { cam: vise(p, m([1.6, S + 2.1, 0], [1.2, S + 2.15, 0], k), 44, 0.5, 0.42), cine: { ...MOYEN, focus: dist(p, tete(c, "ali")) } }; }),
  pl("NYC-06", "Au ralenti : Ali au tapis", (c) => { const h = K(D(c)).tapis + 0.22, k = lisse(Math.min(1, c.p * 1.12)), s = tete(c, "ali"), p = plus(m([1.75, S + 1.7, 3.45], [-2.35, S + 0.55, 2.95], k), secoue(c.T, [h], 0.06)); return { cam: vise(p, [s[0] + mel(0.75, 0.6, k), s[1] - mel(0.3, -0.05, k), 0], 46, 0.5, mel(0.44, 0.52, k)), cine: { ...MOYEN, focus: dist(p, tete(c, "ali")), ouverture: 0.0003 } }; }),
  pl("NYC-07", "Il se relève, tout de suite", (c) => { const k = lisse(Math.min(1, c.p * 1.1)), s = tete(c, "ali"), p = m([0.35, S + 0.95, 3.5], [2.55, S + 2.1, 2.5], k); return { cam: vise(p, [s[0] + mel(0.8, 0.15, k), s[1] - mel(-0.1, 0.12, k), 0], 44, 0.48, 0.43), cine: { ...MOYEN, focus: dist(p, s) } }; }),
  pl("NYC-08", "Les juges", (c) => { const p = m([-1.5, 2.25, 3.95], [-0.7, 2.15, 4.15], lisse(c.p)); return { cam: vise(p, [0.0, 1.55, 6.75], 46, 0.5, 0.42), cine: { ...MOYEN, focus: 2.9 } }; }),
  pl("NYC-09", "Le bras de Frazier", (c) => { const p = m([0.5, S + 2.75, 6.3], [-0.15, S + 2.45, 5.5], lisse(c.p)); return { cam: vise(p, [-0.35, S + 2.2, 1.0], 42, 0.5, 0.45), cine: MOYEN }; }),
  pl("NYC-10", "Trente-et-une victoires, une défaite", (c) => { const p = m([1.5, 2.6, 9.9], [0.9, 2.7, 9.1], c.p); return { cam: vise(p, [0, 9.5, 2.2], 54, 0.58, 0.3), cine: { ...MOYEN, focus: 10, ouverture: 0.0003 } }; }),
  pl("NYC-11", "Gros plan : digne", (c) => { const p = m([0.15, S + 2.2, 3.15], [-0.15, S + 2.3, 2.75], lisse(c.p)), s = tete(c, "ali"); return { cam: vise(p, s, 38, 0.4, 0.4), cine: { ...GROS, focus: dist(p, s) - 0.3 } }; }),
];
export { loc };

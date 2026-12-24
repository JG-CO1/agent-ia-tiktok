/** « J'ai vendu mon dimanche » (horlogerie-heures) — les plans : coupes sur les mots, personnages entiers, un mouvement autour de chaque coupe. */
import type { PlanGen } from "../../types";
import { P, secousse, viser, type Cam } from "../cam";
import { N } from "../atelier/temps";
import type { EtatA } from "../atelier/Scene";
import { fen, k01, lisse, mel, type V3 } from "../fleurs/poses";
import { DECOUPE, E, H, type Plan } from "./histoire";

type O = { flou?: number; texte?: number; fx?: EtatA["fx"]; focus?: number; vig?: number; chaud?: number };
function vue(cam: Cam, sujet: V3, o: O = {}): EtatA {
  const q = o.flou ?? 0.3, d = o.focus ?? Math.hypot(cam.pos[0] - sujet[0], cam.pos[1] - sujet[1], cam.pos[2] - sujet[2]);
  return { cam, texte: o.texte, fx: o.fx, cine: { focus: d, ouverture: mel(0.0002, 0.0016, q), flou: mel(0.003, 0.0105, q), chaud: o.chaud ?? 0.05, sat: 1.2, contraste: 1.08, bloom: 0.14, seuil: 1.9, vignette: o.vig ?? 0.15, ao: 1.0 } };
}
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const v = (pos: V3, s: V3, fov: number, sx = 0.5, sy = 0.46, o: O = {}): EtatA => vue(viser(pos, s, fov, sx, sy), s, o);
const plusV = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** Démarre vite puis se pose (jamais un mouvement linéaire). */
const pose = (c: { t: number }, s = 0.6): number => 1 - (1 - Math.min(1, c.t / s)) ** 3;
type Ctx = Parameters<Parameters<typeof P>[4]>[0];
const F = new Map<Plan, (c: Ctx) => EtatA>();
/**
 * Un plan du découpage : la scène et le mot viennent de histoire.ts (une seule source). Si la vraie voix rend un plan si bref que le découpeur l'absorbe
 * (moins de 0,7 s), la caméra suit quand même les personnages : c'est l'horloge du monde qui dit quel cadre montrer.
 */
const pl = (id: Plan, titre: string, f: (c: Ctx) => EtatA): PlanGen => {
  const q = DECOUPE.find((x) => x[0] === id)!; F.set(id, f);
  return P(id, titre, q[1], q[2], (c) => { const d = N(c), s = H.seg(d, c.T); if (s === id) return f(c); const [a, b] = H.bornes(d, s); return F.get(s)!({ ...c, t: c.T - a, d: b - a, p: Math.min(1, Math.max(0, (c.T - a) / (b - a))) }); });
};
const RAYON = (c: Ctx, k: number): EtatA => { void c; return v(m3([0.1, 2.1, 7.0], [0.2, 2.05, 6.5], k), [0.12, 1.8, -0.3], 52, 0.5, 0.53, { flou: 0.1 }); };
const CLIGNE = (z: number): EtatA => v([0.2, 1.75, z], [0.2, 1.3, 0.75], 47, 0.5, 0.54, { flou: 0.2 });

export const PLANS_HORLOGERIE: PlanGen[] = [
  // 1. 10 € L'HEURE ?!
  pl("ouvre", "l'horloger tire de sa poitrine une montre de lumière ; dix pièces roulent vers lui", (c) => { const k = pose(c, 0.7); return v(m3([-1.2, 2.2, 3.95], [-0.5, 2.0, 6.1], k), m3([-1.16, 1.84, 0.0], [-1.0, 1.72, -0.2], k), mel(51, 52, k), 0.5, mel(0.5, 0.52, k), { flou: 0.08, texte: 1 - k01(c.T, 0.62, 0.8) }); }),
  pl("claque", "le bocal claque, l'étiquette : DIMANCHE 15 H", (c) => { const e = E(N(c)); return v(plusV(m3([0.85, 3.5, 3.7], [0.42, 3.42, 3.2], pose(c, 0.5)), secousse(c.T, 0.03 * fen(c.T, e.etiq - 0.01, e.etiq, e.etiq + 0.08, e.etiq + 0.25))), [0.3, 2.3, -0.1], 47, 0.5, 0.385, { flou: 0.2 }); }),
  // 2. COMME UNE MONTRE
  pl("sort", "le geste entier : la montre sort du cœur au bout de sa chaîne", (c) => { const k = lisse(c.p); return v(m3([-1.75, 2.05, 5.7], [-0.1, 2.15, 5.7], k), [-1.08, 1.72, -0.2], 52, 0.5, 0.52, { flou: 0.12 }); }),
  pl("brille", "ça brillait : l'or sur les deux visages", (c) => v(m3([-0.75, 2.15, 5.6], [-0.95, 2.2, 5.1], lisse(c.p)), [-1.16, 2.0, -0.2], 50, 0.5, 0.42, { flou: 0.5 })),
  pl("range", "elle descend dans le bocal", (c) => v(m3([1.35, 2.15, 6.6], [0.95, 2.25, 6.4], lisse(c.p)), [-0.44, 1.75, -0.1], 56, 0.5, 0.52, { flou: 0.2 })),
  // 3. L'HORLOGERIE BIZARRE
  pl("rue", "« Dans ma rue » : l'enseigne", (c) => v(m3([1.0, 2.0, 10.2], [0.25, 1.9, 9.4], lisse(c.p)), [-0.1, 2.55, 1.5], 51, 0.5, 0.52, { flou: 0.03 })),
  pl("mur", "le mur d'heures ; en bas, le garçon et l'horloger", (c) => { const k = lisse(Math.min(1, c.t / Math.max(1.2, 0.55 * c.d))); return v(m3([0.55, 5.6, 5.0], [-0.1, 2.15, 7.1], k), m3([0.75, 5.3, -2.6], [-0.46, 1.72, 0], k), mel(54, 53, k), 0.5, mel(0.47, 0.52, k), { flou: 0.03 }); }),
  pl("ennui", "« Une heure d'ennui ? Dix euros. »", (c) => v(m3([0.7, 2.15, 5.7], [0.45, 2.1, 5.2], lisse(c.p)), [0.24, 1.72, -0.2], 47, 0.5, 0.5, { flou: 0.2 })),
  pl("jamais", "« Et tu ne la vivras jamais. »", (c) => v(m3([-1.3, 2.0, 5.9], [-0.95, 2.0, 5.4], lisse(c.p)), [-1.08, 1.72, -0.2], 52, 0.5, 0.52, { flou: 0.2 })),
  // 4. TOUT VENDU
  pl("alors", "trois montres d'un coup", (c) => { const e = E(N(c)); return v(plusV(m3([-1.5, 2.0, 5.9], [-0.6, 2.1, 5.7], pose(c, 1)), secousse(c.T, 0.02 * fen(c.T, e.tout - 0.3, e.tout - 0.2, e.tout, e.tout + 0.2))), [-1.18, 1.72, -0.2], 57, 0.5, 0.52, { flou: 0.12 }); }),
  pl("cantine", "il cligne : la queue a disparu", (c) => v([0.25, 1.95, mel(7.2, 6.9, lisse(c.p))], [0.02, 1.42, 1.0], 48, 0.5, 0.55, { flou: 0.18 })),
  pl("devoirs", "il cligne : 20/20", (c) => v([0.2, 2.15, mel(5.7, 5.4, lisse(c.p))], [0, 1.45, 0], 45, 0.5, 0.52, { flou: 0.2 })),
  pl("dimanches", "douze dimanches, un par un, sur l'étagère", (c) => RAYON(c, lisse(c.p))),
  // 5. MON PETIT FRÈRE
  pl("garde", "Tom tourne autour de lui, voiture en l'air", (c) => v(m3([0.55, 2.3, 7.4], [0.1, 2.2, 6.9], lisse(c.p)), [0, 1.28, 0.75], 50, 0.5, 0.54, { flou: 0.15 })),
  pl("veut", "la petite voiture monte le long du bras, jusqu'à la joue", (c) => v(m3([0.75, 1.65, 5.9], [0.25, 1.55, 5.4], lisse(c.p)), [-0.34, 1.0, 0.7], 48, 0.5, 0.51, { flou: 0.3 })),
  pl("deux", "DEUX heures : elle roule au plafond du lit", (c) => v(m3([0.55, 1.9, 4.9], [0.85, 1.85, 4.5], lisse(c.p)), [1.24, 1.55, -1.1], 48, 0.5, 0.5, { flou: 0.2 })),
  // 6. IL CLIGNE
  pl("cligne", "il tend le bocal, il ferme les yeux", (c) => CLIGNE(mel(7.4, 7.0, lisse(c.p)))),
  pl("lundi", "c'était lundi : même pose, même cadre", (c) => CLIGNE(mel(7.0, 6.8, lisse(c.p)))),
  pl("console", "sa console ; Tom, tout seul, le regarde", (c) => v(m3([-0.75, 1.95, 7.3], [-0.35, 1.9, 6.7], lisse(c.p)), [-0.15, 1.3, 0], 48, 0.5, 0.53, { flou: 0.12 })),
  // 7. VIDE
  pl("etagere", "le même cadre : l'étagère est vide", (c) => RAYON(c, lisse(Math.min(1, c.p * 1.1)))),
  pl("vide", "douze ronds dans la poussière", (c) => v(m3([1.3, 3.3, 5.0], [1.05, 3.1, 4.5], lisse(c.p)), [-0.2, 1.72, -0.3], 49, 0.5, 0.49, { flou: 0.15 })),
  pl("toutes", "« Toujours le même client. Il vient le lundi. »", (c) => v(m3([-0.4, 1.95, 7.5], [0.05, 1.9, 6.9], lisse(c.p)), [-0.02, 1.52, 0.4], 48, 0.5, 0.53, { flou: 0.15 })),
  // 8. CACHÉ
  pl("qui", "qui paierait pour mon ennui ?", (c) => v(m3([-0.5, 1.9, 6.3], [-0.05, 1.85, 5.7], lisse(c.p)), [0.06, 1.35, 0.72], 47, 0.5, 0.52, { flou: 0.35 })),
  pl("cache", "derrière le balancier : son œil, au rythme", (c) => v(m3([-0.35, 3.3, 2.7], [-0.75, 3.2, 2.2], lisse(c.p)), [-0.9, 2.95, -3.5], 45, 0.5, 0.45, { flou: 0.2 })),
  // 9. DEUX PETITES MAINS
  pl("porte", "la porte s'ouvre à hauteur d'adulte : personne", (c) => v([0.0, 2.25, mel(-2.9, -2.6, lisse(c.p))], [0.02, 2.05, 5.0], 42, 0.5, 0.45, { flou: 0.05 })),
  pl("mains", "deux petites mains, une voiture verte, des centimes", (c) => v([0.0, 2.72, mel(-2.3, -2.05, lisse(c.p))], [0.0, 1.66, 0.2], 42, 0.5, 0.52, { flou: 0.35 })),
  pl("bonjour", "« C'est combien, une heure avec… »", (c) => v(m3([-0.05, 1.95, 5.9], [-0.45, 1.9, 5.5], lisse(c.p)), [-0.72, 1.7, -0.2], 50, 0.5, 0.52, { flou: 0.2 })),
  pl("contre", "« … mon frère ? » : Elias derrière le balancier", (c) => v(m3([-0.6, 3.2, 1.0], [-0.72, 3.2, 0.5], pose(c, 1.4)), [-0.9, 3.12, -3.6], 43, 0.5, 0.42, { flou: 0.6 })),
  // 10. DOUZE BOCAUX
  pl("tirelire", "il a cassé sa tirelire", (c) => { const e = E(N(c)); return v(plusV(m3([0.25, 1.4, 5.0], [0.0, 1.3, 4.6], lisse(c.p)), secousse(c.T, 0.03 * fen(c.T, e.casse - 0.01, e.casse, e.casse + 0.08, e.casse + 0.25))), [-0.33, 0.95, 0.65], 46, 0.5, 0.52, { flou: 0.3 }); }),
  pl("sousLit", "sous son lit : douze bocaux vides", (c) => v(m3([0.5, 1.2, 5.6], [0.72, 0.85, 4.9], lisse(c.p)), [0.48, 0.95, -0.4], 50, 0.5, 0.5, { flou: 0.08 })),
  pl("effet", "le frère de lumière : il joue, il rit, il pâlit ; Tom reste seul", (c) => v(m3([-0.4, 1.5, 6.5], [-0.05, 1.4, 5.9], lisse(c.p)), [-0.18, 0.98, 0.75], 48, 0.5, 0.52, { flou: 0.12, vig: 0.24 })),
  // 11. IL EN RESTE UNE
  pl("ramene", "la console, les billets, tout", (c) => v(m3([-0.05, 2.0, 5.9], [-0.35, 2.0, 5.6], lisse(c.p)), [-0.86, 1.7, -0.15], 51, 0.5, 0.52, { flou: 0.2 })),
  pl("rend", "« Une heure, ça ne se rend pas. Mais il en reste une. »", (c) => v(m3([-1.35, 2.0, 5.9], [-0.7, 2.05, 5.6], lisse(c.p)), [-0.98, 1.72, -0.2], 52, 0.5, 0.52, { flou: 0.2 })),
  pl("anniv", "« Il la gardait pour son anniversaire. »", (c) => v(m3([-0.35, 2.15, 5.3], [-0.65, 2.15, 4.9], lisse(c.p)), [-1.08, 1.92, -0.1], 53, 0.5, 0.47, { flou: 0.45 })),
  // 12. ENSEMBLE
  pl("ouverte", "on l'a ouverte ensemble : les deux Elias se rejoignent", (c) => v(m3([0.05, 1.5, 5.5], [-0.25, 1.55, 5.9], pose(c, 1)), [-0.2, 1.02, 0.75], 46, 0.5, 0.52, { flou: 0.1, vig: 0.1 })),
  pl("pluie", "la pluie sur la vitre, soudain belle ; puis le tapis, les petites voitures", (c) => {
    const e = E(N(c)), a = e.tapis - 0.06, T = c.T; if (T < a) { const k = lisse(Math.min(1, (T - e.c("pluie")) / Math.max(0.3, a - e.c("pluie")))); return v(m3([-1.75, 2.3, 1.5], [-1.6, 2.4, 0.9], k), [-1.45, 2.42, -2.4], 50, 0.5, 0.5, { flou: 0.05, vig: 0.1 }); }
    return v(m3([0.35, 2.9, 5.5], [0.0, 2.6, 5.2], pose({ t: T - a }, 1.4)), [-0.22, 0.9, 0.8], 51, 0.5, 0.5, { flou: 0.1, vig: 0.1 });
  }),
  pl("joue", "on a joué deux heures", (c) => v(m3([0.55, 1.5, 6.0], [0.05, 1.45, 5.5], lisse(c.p)), [-0.15, 1.0, 0.7], 50, 0.5, 0.52, { flou: 0.25, vig: 0.1 })),
  pl("temps", "les aiguilles filent, la nuit tombe, personne ne regarde", (c) => v([0.05, 1.9, mel(6.6, 7.0, lisse(c.p))], [-0.35, 1.75, 0.3], 50, 0.5, 0.54, { flou: 0.05, vig: 0.15 })),
  // 13. ET TOI ?
  pl("question", "les deux frères ; la voiture verte roule jusqu'à nous", (c) => v(m3([0.3, 1.75, 6.5], [-0.02, 1.5, 5.6], lisse(Math.min(1, c.p * 1.15))), [-0.12, 1.05, 0.7], 48, 0.5, 0.5, { flou: 0.18 })),
];

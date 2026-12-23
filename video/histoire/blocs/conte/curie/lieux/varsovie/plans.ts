/** Lieu « varsovie » — les 38 plans du chapitre 1 : un gros plan sur trois environ, jamais deux fois le même cadre de suite, toujours un lent mouvement. */
import type { ReglageCine } from "../../../../cinema";
import type { CtxGen } from "../../../../types";
import { PL, vise, type PlanLong } from "../../../atelier/longue";
import type { Donnees } from "../../../atelier/temps";
import { k01, lisse, mel, type V3 } from "../../../fleurs/poses";
import { COUPE, K, deb, type Seg } from "./coupe";
import { acteurs, teteDe } from "./jeu";
import { mel3 } from "./outils";

const D = (c: CtxGen) => c.data as Donnees;
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const GROS: ReglageCine = { ouverture: 0.0009, flou: 0.008 }, MOYEN: ReglageCine = { ouverture: 0.00045, flou: 0.006 }, NET: ReglageCine = { ouverture: 0.00015, flou: 0.002 };
/** Tête d'un acteur à l'instant T0 (visée fixe : on ne suit pas ses tremblements). */
const tete = (c: CtxGen, id: string, T0 = c.T): V3 => { const a = acteurs(D(c), T0).find((q) => q.id === id); return a ? teteDe(a) : [0, 2, 0]; };
const pl = (id: Seg, titre: string, f: Parameters<typeof PL>[5]): PlanLong => { const q = COUPE.find((x) => x[0] === id)!; return PL("varsovie", id, titre, q[1], q[2], f); };
/** Plan simple : de `a` à `b`, visée de `ca` à `cb`. */
const tr2 = (c: CtxGen, a: V3, b: V3, ca: V3, cb: V3, fov: [number, number], sx = 0.5, sy = 0.45, o: ReglageCine = {}, k = lisse(c.p)) => { const pos = mel3(a, b, k), s = mel3(ca, cb, k); return { cam: vise(pos, s, mel(fov[0], fov[1], k), sx, sy), cine: { focus: dist(pos, s), ...o } }; };

export const PLANS: PlanLong[] = [
  // ------------------------------------------------------------ Naissance
  pl("VAR-01", "Varsovie sous la neige, 1867", (c) => tr2(c, [-12.5, 11.2, 14.5], [-6.6, 6.9, 5.2], [1.5, 4.6, -8], [-3.6, 5.35, -6], [46, 42], 0.54, 0.5, NET)),
  pl("VAR-02", "Un bébé arrive", (c) => tr2(c, [2.35, 2.75, 3.9], [1.75, 2.6, 3.4], [-0.15, 1.72, -0.5], [-0.15, 1.68, -0.5], [42, 41], 0.5, 0.46, MOYEN)),
  pl("VAR-03", "L'étiquette : Maria Skłodowska", (c) => tr2(c, [0.24, 2.3, 1.42], [0.06, 2.1, 1.16], [0.0, 1.04, -0.12], [0, 1.04, -0.1], [40, 38], 0.5, 0.5, { ...GROS, ouverture: 0.0004, bloom: 0.2 })),
  pl("VAR-04", "Quatre têtes au bord du berceau", (c) => tr2(c, [0.14, 2.12, 3.3], [-0.1, 2.0, 2.85], [0, 1.32, -0.7], [0, 1.36, -0.7], [44, 43], 0.5, 0.47, { ...MOYEN, focus: mel(3.7, 3.6, c.p) })),
  // ------------------------------------------------------------ Famille
  pl("VAR-05", "Papa et maman sont profs", (c) => tr2(c, [0.95, 2.25, 5.1], [0.4, 2.15, 4.45], [0.16, 1.82, -1.4], [0.12, 1.8, -1.4], [46, 45], 0.5, 0.46, NET)),
  pl("VAR-06", "L'œil dans la loupe", (c) => { const u = k01(c.T, K(D(c)).tout - 0.15, K(D(c)).tout + 0.35); return tr2(c, [1.05, 1.62, -0.02], [1.3, 1.66, 0.12], mel3([1.26, 1.42, -2.0], [1.62, 1.5, -1.9], u), mel3([1.26, 1.42, -2.0], [1.66, 1.5, -1.9], u), [33, 38], 0.5, 0.46, { ...GROS, ouverture: 0.0007, focus: 1.75 }); }),
  // ------------------------------------------------------------ Le deuil
  pl("VAR-07", "Onze ans, entre deux chaises vides", (c) => tr2(c, [0.55, 2.65, 4.9], [0.15, 2.45, 4.25], [0, 1.4, -0.9], [0, 1.42, -0.9], [40, 39], 0.5, 0.47, NET)),
  pl("VAR-08", "La chaise de sa mère", (c) => tr2(c, [-3.55, 2.05, 1.5], [-3.35, 1.95, 1.1], [-0.95, 1.42, -1.05], [-0.95, 1.42, -1.05], [36, 35], 0.5, 0.47, { ...MOYEN, focus: mel(3.1, 3.0, c.p) })),
  pl("VAR-09", "Le ruban de sa grande sœur", (c) => tr2(c, [2.35, 2.05, 1.42], [2.1, 1.92, 1.16], [1.42, 1.34, -0.7], [1.42, 1.36, -0.7], [38, 36], 0.5, 0.47, { ...GROS, ouverture: 0.0005 })),
  pl("VAR-10", "Sa main sur la nappe", (c) => { const u = k01(c.p, 0.3, 0.6); return tr2(c, [0.55, 1.95, 0.98], [0.28, 1.86, 0.9], mel3([0.16, 1.4, -0.8], [0.02, 1.68, -1.1], u), mel3([0.16, 1.4, -0.8], [0.02, 1.68, -1.1], u), [36, 34], 0.5, 0.47, { ...GROS, focus: mel(1.7, 1.88, u) }); }),
  pl("VAR-11", "Elle s'accroche", (c) => tr2(c, [-2.0, 1.4, 1.55], [-2.12, 1.32, 1.12], [-3.02, 1.42, -1.3], [-3.02, 1.46, -1.3], [38, 36], 0.56, 0.44, MOYEN)),
  // ------------------------------------------------------------ L'école
  pl("VAR-12", "Premier rang, le doigt levé", (c) => tr2(c, [0.75, 2.0, 3.9], [0.42, 1.95, 3.45], [0.12, 1.62, -0.2], [0.12, 1.66, -0.2], [44, 43], 0.55, 0.47, { ...NET, ouverture: 0.0003, focus: mel(3.7, 3.3, c.p) })),
  // ------------------------------------------------------------ « C'est non »
  pl("VAR-13", "La grande porte de l'université", (c) => tr2(c, [-5.6, 2.5, 15.2], [-4.7, 2.3, 12.9], [-0.35, 4.75, 0], [-0.4, 4.7, 0], [50, 49], 0.5, 0.48, { ...NET, focus: 14 })),
  pl("VAR-14", "C'est non", (c) => tr2(c, [0.75, 2.8, 3.95], [0.62, 2.85, 3.65], [0.04, 2.98, 0.3], [0.04, 3.0, 0.3], [37, 36], 0.52, 0.43, GROS)),
  pl("VAR-15", "La porte se referme sur elle", (c) => tr2(c, [0.24, 2.55, -4.3], [0.0, 2.6, -3.7], [0, 2.78, 1.5], [0, 2.8, 1.5], [34, 31], 0.5, 0.45, { ...MOYEN, focus: mel(5.8, 5.2, c.p) })),
  pl("VAR-16", "Immense", (c) => tr2(c, [2.0, 1.15, 9.3], [1.35, 1.05, 7.7], [-0.1, 4.2, 0.6], [-0.08, 3.75, 0.6], [56, 54], 0.5, 0.47, { ...NET, focus: 7.5 })),
  // ------------------------------------------------------------ L'université volante
  pl("VAR-17", "Elle file dans la nuit", (c) => { const h = tete(c, "maria"), T = c.T - deb(D(c), "VAR-17"), x = -7.2 + 3 * T; return { cam: vise([x + mel(4.1, 3.5, c.p), mel(1.95, 2.1, c.p), -4.62], [x + 0.35, 1.92, -3.9], 38, 0.46, 0.44), cine: { ...MOYEN, focus: Math.max(2.4, x + mel(4.1, 3.5, c.p) - h[0]) } }; }),
  pl("VAR-18", "Trois coups à une porte", (c) => { const u = k01(c.T, K(D(c)).cachette[0] - 0.55, K(D(c)).cachette[0] - 0.05); return tr2(c, [4.3, 2.3, 0.7], [4.05, 2.2, 0.45], mel3([-0.6, 1.0, -0.4], [1.3, 1.85, -1.1], u), mel3([-0.6, 1.0, -0.4], [1.35, 1.95, -1.1], u), [42, 38], 0.5, 0.46, { ...MOYEN, focus: mel(5.2, 3.2, u) }); }),
  pl("VAR-19", "L'université volante", (c) => tr2(c, [2.55, 2.45, 5.6], [1.55, 2.3, 4.9], [1.15, 1.85, -1.4], [1.2, 2.05, -1.5], [50, 52], 0.5, 0.47, { ...NET, ouverture: 0.0002 })),
  pl("VAR-20", "Chut : une patrouille", (c) => tr2(c, [0.28, 1.88, 1.62], [0.08, 1.86, 1.38], [-1.1, 1.98, -1.3], [-1.12, 2.0, -1.3], [40, 39], 0.5, 0.45, { ...GROS, ouverture: 0.0005, focus: 2.7 })),
  pl("VAR-21", "Les formules s'envolent", (c) => tr2(c, [0.85, 1.4, 2.0], [1.5, 1.35, 3.9], [-0.5, 2.25, -1.2], [-0.3, 2.62, -1.6], [46, 56], 0.5, 0.52, { ...NET, focus: mel(2.6, 5.0, lisse(c.p)), bloom: 0.36 })),
  // ------------------------------------------------------------ Le pacte
  pl("VAR-22", "Avec sa sœur Bronia", (c) => tr2(c, [0.95, 2.2, 5.2], [0.35, 2.1, 4.5], [0, 1.62, -0.3], [0, 1.66, -0.3], [40, 39], 0.5, 0.46, NET)),
  pl("VAR-23", "Partir étudier à l'étranger", (c) => tr2(c, [-0.35, 2.05, 3.15], [-0.05, 1.98, 2.7], [0, 1.72, 0.4], [0, 1.74, 0.4], [42, 42], 0.5, 0.48, { ...NET, ouverture: 0.0003, focus: mel(2.7, 2.3, c.p) })),
  pl("VAR-24", "Quelques pièces, c'est tout", (c) => { const u = lisse(k01(c.p, 0.3, 0.56)); return { cam: vise(mel3([0.5, 1.75, 1.3], [-0.45, 2.0, 3.7], u), mel3([0.02, 0.8, -0.5], [0, 1.78, -0.25], u), mel(34, 38, u), 0.5, 0.46), cine: { ...MOYEN, focus: mel(2.0, 3.9, u) } }; }),
  pl("VAR-25", "Le pacte des deux doigts", (c) => { const k = K(D(c)), u = lisse(k01(c.T, k.pacte + 0.3, k.soeurs + 0.25)); return { cam: vise(mel3([0.18, 1.45, 1.95], [0.35, 1.55, 3.55], u), mel3([0, 1.31, 0.5], [0, 1.68, 0.2], u), mel(23, 38, u), 0.5, 0.47), cine: { ...GROS, focus: mel(1.48, 3.1, u) } }; }),
  pl("VAR-26", "Bronia part la première", (c) => { const h = tete(c, "bronia"), k = lisse(c.p), pos: V3 = [mel(3.2, 3.5, k), 2.3, mel(1.7, 1.5, k)]; return { cam: vise(pos, [h[0] - 0.02, 2.4, -2.3], 37, 0.52, 0.45), cine: { ...MOYEN, focus: dist(pos, h) - 0.2 } }; }),
  pl("VAR-27", "Je bosse pour te payer ça", (c) => tr2(c, [0.72, 2.15, 2.75], [0.42, 2.06, 2.3], [0.08, 1.66, -0.45], [0.1, 1.68, -0.4], [40, 39], 0.5, 0.46, { ...MOYEN, focus: mel(3.1, 2.8, c.p) })),
  pl("VAR-28", "Et après, on échange", (c) => tr2(c, [0.75, 1.62, 0.98], [0.42, 1.52, 0.86], [0.02, 0.78, -0.76], [0, 0.78, -0.76], [38, 36], 0.5, 0.49, { ...GROS, ouverture: 0.0005 })),
  // ------------------------------------------------------------ Gouvernante
  pl("VAR-29", "Des enfants qui courent", (c) => tr2(c, [1.1, 2.55, 9.2], [0.4, 2.35, 8.4], [0, 1.5, 2.3], [0, 1.5, 2.3], [38, 37], 0.5, 0.47, NET)),
  pl("VAR-30", "Elle donne des cours", (c) => tr2(c, [1.55, 2.15, 1.7], [1.1, 2.05, 1.35], [0.32, 1.6, -1.6], [0.3, 1.62, -1.6], [43, 42], 0.5, 0.45, MOYEN)),
  pl("VAR-31", "Une minute, un livre", (c) => tr2(c, [0.55, 2.0, 4.95], [0.2, 1.95, 4.35], [-0.62, 1.85, 0.9], [-0.75, 1.88, 0.9], [38, 37], 0.5, 0.45, MOYEN)),
  pl("VAR-32", "Physique, chimie, maths", (c) => tr2(c, [0.3, 1.95, 2.95], [0.05, 1.92, 2.6], [-0.32, 1.68, -0.3], [-0.32, 1.74, -0.3], [36, 35], 0.5, 0.46, { ...MOYEN, focus: mel(2.95, 2.7, c.p) })),
  pl("VAR-33", "Toute seule", (c) => tr2(c, [2.35, 3.5, 6.3], [1.95, 3.3, 5.7], [-0.1, 1.95, -0.8], [-0.1, 1.95, -0.8], [46, 45], 0.5, 0.48, NET)),
  pl("VAR-34", "Cinq ans, cinq bougies", (c) => tr2(c, [0.0, 2.25, 0.35], [-0.35, 2.15, 0.05], [-0.5, 2.05, -2.4], [-0.5, 2.05, -2.4], [42, 41], 0.5, 0.47, { ...MOYEN, ouverture: 0.0003 })),
  // ------------------------------------------------------------ Le départ
  pl("VAR-35", "1891", (c) => tr2(c, [1.45, 2.72, -0.35], [1.75, 2.74, -0.55], [2.05, 2.74, -2.7], [2.1, 2.74, -2.7], [40, 38], 0.5, 0.48, { ...NET, ouverture: 0.0002 })),
  pl("VAR-36", "C'est enfin son tour", (c) => tr2(c, [1.75, 2.1, 3.85], [1.5, 2.12, 3.45], [0.42, 2.12, 1.4], [0.42, 2.2, 1.4], [37, 36], 0.46, 0.45, GROS)),
  pl("VAR-37", "Elle fait sa valise", (c) => tr2(c, [0.75, 2.35, 2.95], [0.35, 2.2, 2.55], [0.02, 1.68, -0.4], [0.02, 1.68, -0.4], [41, 40], 0.5, 0.46, { ...MOYEN, focus: mel(3.2, 2.8, c.p) })),
  pl("VAR-38", "Direction Paris", (c) => { const k = lisse(c.p); return { cam: vise(mel3([1.75, 2.15, 4.9], [0.95, 2.25, 3.0], k), mel3([-0.55, 1.75, 0.4], [0.1, 2.12, 0.45], k), mel(42, 38, k), 0.5, mel(0.47, 0.43, k)), cine: { ...MOYEN, focus: mel(4.9, 2.5, k) } }; }),
];

/** Lieu « munich » — les 46 plans de l'ouverture et du chapitre 1 : personnages entiers par défaut, gros plans rares et brefs, toujours un mouvement adouci. */
import type { ReglageCine } from "../../../../cinema";
import type { CtxGen } from "../../../../types";
import { PL, vise, type PlanLong } from "../../../atelier/longue";
import type { Donnees } from "../../../atelier/temps";
import { k01, lisse, mel, type V3 } from "../../../fleurs/poses";
import { COUPE, K, deb, finLieu, type Seg } from "./coupe";
import { teteRayon } from "./decor-espace";
import { surTabouret } from "./decor-maison";
import { COMPAS_PAPA, acteurs, jFugue, teteDe } from "./jeu";
import { mel3 } from "./outils";

const D = (c: CtxGen) => c.data as Donnees;
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const GROS: ReglageCine = { ouverture: 0.0007, flou: 0.007 }, MOYEN: ReglageCine = { ouverture: 0.0004, flou: 0.0055 }, NET: ReglageCine = { ouverture: 0.00016, flou: 0.0025 };
const pl = (id: Seg, titre: string, f: Parameters<typeof PL>[5]): PlanLong => { const q = COUPE.find((x) => x[0] === id)!; return PL("munich", id, titre, q[1], q[2], f); };
/** Tête d'un acteur à l'instant T0. */
const tete = (c: CtxGen, id: string, T0 = c.T): V3 => { const a = acteurs(D(c), T0).find((q) => q.id === id); return a ? teteDe(a) : [0, 2, 0]; };
/** Champ de vision pour qu'une hauteur `h` placée en `s` occupe la part `f` de l'image. */
const champ = (pos: V3, s: V3, h: number, f: number): number => (Math.atan(h / f / 2 / dist(pos, s)) * 360) / Math.PI;
/** Plan sur pied : de `a` à `b`, sujet de `ca` à `cb` (milieu du corps ou du groupe), hauteur `h` occupant `f[0]` → `f[1]` de l'image. */
const pied = (c: CtxGen, a: V3, b: V3, ca: V3, cb: V3, h: number, f: [number, number], sx = 0.5, sy = 0.47, o: ReglageCine = {}, k = lisse(c.p)) => { const pos = mel3(a, b, k), s = mel3(ca, cb, k); return { cam: vise(pos, s, champ(pos, s, h, mel(f[0], f[1], k)), sx, sy), cine: { focus: dist(pos, s), ...o } }; };
const jusqua = (c: CtxGen, f: number) => Math.min(1, Math.max(0, c.t / Math.max(0.1, f - (c.T - c.t))));

export const PLANS: PlanLong[] = [
  // ------------------------------------------------------------ L'ouverture à froid
  pl("MUN-01", "Un gamin court après la lumière", (c) => pied(c, [4.9, 0.05, 1.5], [3.3, 2.3, 4.6], [0.2, 0.85, 0], [0.35, 0.8, 0], 1.8, [0.66, 0.5], 0.47, 0.42, NET, 1 - (1 - c.p) ** 2)),
  pl("MUN-02", "Droit sur nous", (c) => pied(c, [5.6, 1.9, 0.9], [4.2, 1.45, 1.35], [0.3, 0.82, 0], [0.3, 0.82, 0], 1.8, [0.44, 0.6], 0.5, 0.45, NET)),
  pl("MUN-03", "Un rayon de lumière", (c) => pied(c, [2.2, 4.6, 8.6], [4.0, 1.7, 5.0], [-0.6, 0.6, 0], [0.4, 0.85, 0], 1.8, [0.3, 0.55], 0.5, 0.44, NET)),
  pl("MUN-04", "Juste pour voir", (c) => pied(c, [3.9, 0.4, 3.1], [3.4, 0.7, 3.6], [0.35, 1.0, 0], [0.45, 1.2, 0], 1.85, [0.52, 0.62], 0.46, 0.47, NET)),
  pl("MUN-05", "Et à cause de cette question", (c) => pied(c, [-4.4, 2.6, 4.2], [-5.6, 3.6, 5.2], [0.3, 0.85, 0], [0.9, 0.9, 0], 1.8, [0.46, 0.34], 0.42, 0.5, NET)),
  pl("MUN-06", "Un jour, ton téléphone saura où t'es", (c) => pied(c, [2.6, 1.6, 6.4], [2.0, 0.5, 7.4], [0.15, 0.5, 0], [0.12, -0.5, 0], 1.8, [0.42, 0.33], 0.5, 0.44, NET, lisse(Math.min(1, c.t / 1.1)))),
  pl("MUN-07", "Lui, c'est Albert Einstein", (c) => pied(c, [2.6, 0.9, 6.0], [2.3, 1.15, 4.4], [0.25, 0.85, 0], [0.25, 0.9, 0], 1.8, [0.42, 0.62], 0.47, 0.46, NET)),
  pl("MUN-08", "L'espace se replie", (c) => pied(c, [0.35, 1.15, 5.6], [0.1, 1.0, 4.7], [0, 0.7, 0.4], [0, 0.72, 0.5], 1.4, [0.42, 0.5], 0.5, 0.52, NET)),
  pl("MUN-09", "Deux têtes inquiètes", (c) => pied(c, [0.5, 0.85, 5.4], [0.3, 0.95, 5.2], [0, 1.18, 0.1], [0, 1.22, 0.1], 2.9, [0.8, 0.8], 0.5, 0.49, NET)),
  pl("MUN-10", "Ses parents pensaient qu'il avait un problème", (c) => pied(c, [-0.5, 1.35, 5.9], [0.35, 1.75, 7.4], [0, 1.3, 0.1], [0, 1.4, 0.1], 3.0, [0.76, 0.66], 0.5, 0.47, NET, lisse(Math.min(1, c.t / 5.6)))),
  // ------------------------------------------------------------ Ulm
  pl("MUN-11", "La ville d'Ulm", (c) => { const k = lisse(c.p), pos = mel3([-13, 15.5, 25], [-7.5, 9.5, 19], k), s = mel3([4.5, 15.5, -28], [3.0, 11.5, -24], k); return { cam: vise(pos, s, mel(47, 50, k), 0.58, 0.46), cine: { ...NET, focus: 32 } }; }),
  pl("MUN-12", "Le 14 mars 1879", (c) => pied(c, [-2.6, 2.1, 5.6], [-1.2, 1.9, 5.4], [-2.3, 1.75, -0.6], [-0.55, 1.6, -0.4], 3.2, [0.76, 0.76], 0.5, 0.48, NET)),
  pl("MUN-13", "Un bébé arrive : Albert", (c) => pied(c, [1.6, 2.2, 6.2], [0.4, 2.0, 5.6], [0.55, 1.45, 0.1], [0.55, 1.45, 0.1], 3.0, [0.72, 0.78], 0.5, 0.48, NET)),
  // ------------------------------------------------------------ Le silence
  pl("MUN-14", "À deux ans, presque rien", (c) => pied(c, [1.7, 1.5, 6.2], [0.2, 1.3, 5.1], [0, 0.78, 0.1], [0, 0.78, 0.2], 1.75, [0.6, 0.74], 0.5, 0.5, NET)),
  pl("MUN-15", "Chez le docteur", (c) => pied(c, [-1.0, 1.9, 6.4], [0.1, 1.85, 5.9], [-0.7, 1.5, -0.2], [-0.4, 1.5, -0.2], 3.0, [0.72, 0.76], 0.5, 0.47, NET)),
  pl("MUN-16", "Des pauses bizarres", (c) => pied(c, [-0.15, 1.75, 5.8], [-0.55, 1.7, 5.1], [-0.5, 1.5, -0.2], [-0.45, 1.52, -0.2], 3.0, [0.74, 0.8], 0.5, 0.47, NET)),
  pl("MUN-17", "La dame qui bosse à la maison", (c) => pied(c, [-1.6, 1.75, 6.4], [-0.7, 1.55, 5.7], [0.45, 1.45, 0], [0.4, 1.45, 0], 3.0, [0.72, 0.77], 0.5, 0.48, NET)),
  pl("MUN-18", "Un peu bête ?", (c) => pied(c, [-0.35, 1.05, 5.3], [0.2, 0.95, 5.0], [0.25, 1.25, 0], [0.3, 1.3, 0], 2.95, [0.78, 0.8], 0.5, 0.49, NET)),
  // ------------------------------------------------------------ La boussole
  pl("MUN-19", "Un cadeau de papa", (c) => pied(c, [0.9, 1.75, 5.7], [0.2, 1.6, 4.9], [-0.55, 1.2, -0.1], [-0.6, 1.15, -0.1], 2.5, [0.7, 0.78], 0.5, 0.48, NET)),
  pl("MUN-20", "Une boussole", (c) => { const b = COMPAS_PAPA, s: V3 = [b[0], b[1] + 0.04, b[2]]; const pos = mel3([b[0] + 0.62, b[1] + 0.8, b[2] + 1.55], [b[0] + 0.25, b[1] + 0.95, b[2] + 1.0], lisse(c.p)); return { cam: vise(pos, s, mel(32, 30, lisse(c.p)), 0.5, 0.47), cine: { ...GROS, ouverture: 0.0004, focus: dist(pos, s) } }; }),
  pl("MUN-21", "Elle bouge toute seule", (c) => pied(c, [0.5, 2.75, 4.7], [-0.1, 2.45, 4.0], [-0.5, 1.12, -0.1], [-0.5, 1.1, -0.1], 2.4, [0.74, 0.82], 0.5, 0.47, NET)),
  pl("MUN-22", "Personne la touche", (c) => { const s = surTabouret(), pos = mel3([0.1, 1.75, 1.35], [-0.05, 1.7, 1.15], lisse(c.p)); return { cam: vise(pos, [s[0], s[1] + 0.04, s[2] - 0.05], mel(38, 36, c.p), 0.5, 0.5), cine: { ...GROS, ouverture: 0.0004, focus: dist(pos, s) } }; }),
  pl("MUN-23", "Tu tournes, elle revient", (c) => { const s = surTabouret(), k = lisse(c.p), pos = mel3([0.3, 2.35, 1.5], [-0.12, 2.5, 1.15], k); return { cam: vise(pos, [s[0], s[1] + 0.02, s[2] - 0.05], mel(27, 25, k), 0.5, 0.47), cine: { ...GROS, ouverture: 0.0003, focus: dist(pos, s) } }; }),
  pl("MUN-24", "Scotché", (c) => pied(c, [0.55, 1.55, 4.1], [0.25, 1.35, 3.1], [-0.15, 0.95, -0.3], [0.03, 0.92, -0.4], 1.75, [0.68, 0.8], 0.5, 0.48, MOYEN)),
  pl("MUN-25", "Un truc invisible", (c) => pied(c, [-0.1, 1.5, 3.9], [-1.7, 2.2, 6.1], [0.05, 0.98, -0.4], [0.3, 1.35, -0.4], 1.75, [0.78, 0.4], 0.5, 0.5, NET, lisse(Math.min(1, c.p * 1.15)))),
  pl("MUN-26", "Ça va plus jamais le lâcher", (c) => pied(c, [2.2, 0.95, 4.4], [-0.6, 1.15, 4.3], [0.1, 1.0, -0.4], [0.1, 0.95, -0.4], 1.75, [0.55, 0.74], 0.5, 0.5, NET)),
  pl("MUN-27", "Retiens bien la boussole", (c) => pied(c, [0.45, 1.75, 5.4], [0.1, 1.62, 4.7], [0, 0.88, 1.1], [0, 0.9, 1.2], 1.75, [0.64, 0.8], 0.5, 0.47, { ...MOYEN, ouverture: 0.0003 })),
  // ------------------------------------------------------------ Le violon
  pl("MUN-28", "Maman le met au violon", (c) => pied(c, [1.7, 1.8, 5.9], [0.8, 1.6, 5.3], [-0.45, 1.45, 0.1], [-0.35, 1.42, 0.1], 2.95, [0.74, 0.78], 0.5, 0.48, NET)),
  pl("MUN-29", "Fan de Mozart", (c) => pied(c, [-1.5, 1.2, 4.9], [1.4, 1.5, 5.3], [-0.05, 1.05, 0.4], [-0.1, 1.35, 0.2], 1.8, [0.72, 0.52], 0.52, 0.52, NET)),
  // ------------------------------------------------------------ L'école
  pl("MUN-30", "L'école au cordeau", (c) => pied(c, [3.8, 3.4, 8.3], [3.0, 3.0, 7.6], [-0.7, 1.3, 0.2], [-0.7, 1.3, 0.2], 3.1, [0.62, 0.66], 0.5, 0.48, NET)),
  pl("MUN-31", "Une légende", (c) => { const k = lisse(k01(c.T, K(D(c)).legende - 0.2, K(D(c)).nul + 0.2)); return pied(c, [0.9, 1.7, 2.4], [-0.35, 1.75, 1.7], [-0.5, 1.6, -2.8], [-0.95, 1.85, -3.0], 3.0, [0.7, 0.8], 0.5, 0.5, NET, mel(0.12 * c.p, 1, k)); }),
  pl("MUN-32", "C'est faux", (c) => { const k = lisse(k01(c.T, K(D(c)).fort - 0.7, K(D(c)).fort + 0.1)); return pied(c, [-1.0, 1.9, 2.9], [0.55, 1.7, 2.2], [-0.2, 1.8, -3.0], [1.35, 1.8, -3.1], 3.5, [0.78, 0.86], 0.5, 0.5, NET, mel(0.1 * c.p, 0.9 + 0.1 * c.p, k)); }),
  pl("MUN-33", "La façon dont on lui apprend", (c) => pied(c, [-2.6, 2.6, 6.8], [0.5, 1.95, 5.3], [-0.6, 1.2, 0.4], [0, 1.12, 0.8], 2.2, [0.52, 0.72], 0.5, 0.48, NET)),
  pl("MUN-34", "Lui, il veut comprendre", (c) => pied(c, [2.9, 1.75, 5.2], [2.1, 1.7, 4.7], [0, 1.0, 1.1], [0, 1.0, 1.1], 1.75, [0.62, 0.72], 0.46, 0.5, MOYEN)),
  // ------------------------------------------------------------ L'atelier
  pl("MUN-35", "À côté de l'école", (c) => pied(c, [-1.4, 2.0, 7.4], [-0.6, 1.7, 6.0], [0.7, 1.6, 0], [-0.55, 1.65, 0], 3.2, [0.62, 0.74], 0.5, 0.49, NET)),
  pl("MUN-36", "Attraper des x", (c) => pied(c, [1.1, 1.5, 6.2], [-0.3, 1.55, 5.6], [-0.05, 1.5, 0.1], [0, 1.55, 0.1], 3.1, [0.74, 0.78], 0.5, 0.49, NET)),
  // ------------------------------------------------------------ L'étudiant et les livres
  pl("MUN-37", "L'étudiant vient manger", (c) => pied(c, [1.5, 2.45, 5.4], [0.1, 2.25, 4.7], [0.2, 1.55, -1.1], [0.1, 1.6, -1.1], 2.6, [0.68, 0.76], 0.5, 0.46, NET)),
  pl("MUN-38", "Des livres de science", (c) => pied(c, [-1.4, 2.1, 4.2], [-0.4, 2.05, 3.6], [-0.35, 1.6, -0.9], [-0.25, 1.6, -0.9], 2.5, [0.76, 0.84], 0.5, 0.47, NET)),
  pl("MUN-39", "Il se met à rêver de lumière", (c) => pied(c, [0.9, 1.9, 3.2], [-0.5, 2.1, 5.0], [0.35, 1.55, -1.0], [0.35, 2.05, -0.9], 2.1, [0.8, 0.56], 0.5, 0.48, NET)),
  // ------------------------------------------------------------ Le contrat, le train
  pl("MUN-40", "Un gros contrat perdu", (c) => pied(c, [-0.9, 1.9, 7.6], [0.2, 1.65, 6.2], [-0.35, 1.7, 0.2], [-0.25, 1.55, 0.3], 3.2, [0.62, 0.8], 0.5, 0.48, NET)),
  pl("MUN-41", "Toute la famille part", (c) => pied(c, [2.4, 1.6, 6.9], [2.9, 1.7, 6.7], [-1.2, 1.75, -0.8], [0.5, 1.75, -0.8], 3.6, [0.76, 0.76], 0.46, 0.49, NET)),
  pl("MUN-42", "Lui, on le laisse à Munich", (c) => { const k = lisse(Math.min(1, c.p * 1.04)); return pied(c, [1.6, 1.7, 5.4], [-3.4, 6.4, 15.5], [0.6, 1.4, -0.4], [0.5, 1.6, -0.6], 2.7, [0.72, 0.17], 0.5, 0.5, NET, k); }),
  // ------------------------------------------------------------ La fugue
  pl("MUN-43", "Il tient pas", (c) => { const k = lisse(k01(c.T, K(D(c)).tient + 0.5, K(D(c)).docteur2)); return pied(c, [-1.2, 1.95, 5.3], [0.0, 1.8, 3.9], [-0.25, 1.4, -1.1], [-0.35, 1.45, -1.1], 2.7, [0.66, 0.82], 0.5, 0.47, NET, mel(0.1 * c.p, 1, k)); }),
  pl("MUN-44", "Et il se casse", (c) => { const h = tete(c, "albert"), k = lisse(c.p), pos: V3 = [mel(2.75, 2.65, k), mel(1.7, 1.55, k), -5.75]; const s: V3 = [mel(h[0], 2.3, 0.35), 1.3, h[2]]; void jFugue; return { cam: vise(pos, s, mel(46, 58, k), 0.5, 0.48), cine: { ...NET, focus: Math.max(1.6, dist(pos, h)) } }; }),
  // ------------------------------------------------------------ L'Italie
  pl("MUN-45", "Il débarque en Italie", (c) => pied(c, [-3.4, 1.7, 7.0], [-1.0, 1.75, 5.9], [1.3, 1.6, -0.4], [0.45, 1.55, -0.8], 3.1, [0.6, 0.74], 0.52, 0.48, NET, lisse(Math.min(1, c.p * 1.3)))),
  pl("MUN-46", "Qu'est-ce qu'il va devenir ?", (c) => pied(c, [0.55, 1.75, 5.0], [-0.35, 2.0, 6.6], [0, 1.52, -0.4], [0, 1.62, -0.4], 3.05, [0.82, 0.64], 0.5, 0.48, NET, lisse(jusqua(c, finLieu(D(c)))))),
];
void tete; void teteRayon; void deb;

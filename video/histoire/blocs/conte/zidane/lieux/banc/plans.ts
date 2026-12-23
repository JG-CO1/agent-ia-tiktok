/** Lieu « banc » — les plans du dernier chapitre (398,3 → 495,8 s) : une caméra par idée, mise au point réglée plan par plan. */
import type { PlanLong } from "../../../atelier/longue";
import { PL, vise } from "../../../atelier/longue";
import type { EtatA } from "../../../atelier/Scene";
import { N } from "../../../atelier/temps";
import type { CtxGen } from "../../../../types";
import { point } from "../../commun";
import { recadrer } from "../../../../cadrage";
import { CADRES } from "./cadres";
import { COUPE, K, type Seg } from "./coupe";
import { SPOT, balleVers, jeu, louche } from "./jeu";
import { B, borne, courbe, dist, fen, k01, lisse, m3, mel, secoue, type Cam, type V3 } from "./outils";

type R = { cam: Cam; cine?: EtatA["cine"]; b?: EtatA["brouillard"] };
type C = NonNullable<EtatA["cine"]>;
const FAM: Record<string, C> = {
  ADI: { bloom: 0.34, seuil: 1.3, chaud: 0.06, sat: 1.12, vignette: 0.24, contraste: 1.07 }, PEN: { bloom: 0.38, seuil: 1.25, chaud: 0, sat: 1.14, vignette: 0.28, contraste: 1.1 },
  ROU: { bloom: 0.3, seuil: 1.2, chaud: -0.05, sat: 0.92, vignette: 0.42, contraste: 1.12 }, COU: { bloom: 0.3, seuil: 1.3, chaud: 0.06, sat: 1.12, vignette: 0.24, contraste: 1.06 },
  LAC: { bloom: 0.3, seuil: 1.3, chaud: 0.07, sat: 1.12, vignette: 0.24, contraste: 1.06 }, ZER: { bloom: 0.28, seuil: 1.35, chaud: 0.02, sat: 1.1, vignette: 0.24, contraste: 1.08 },
  REA: { bloom: 0.42, seuil: 1.18, chaud: 0.02, sat: 1.12, vignette: 0.28, contraste: 1.1 }, SEL: { bloom: 0.36, seuil: 1.2, chaud: 0.02, sat: 1.12, vignette: 0.26, contraste: 1.08 },
  GAM: { bloom: 0.42, seuil: 1.15, chaud: 0.08, sat: 1.12, vignette: 0.26, contraste: 1.05 }, QUE: { bloom: 0.44, seuil: 1.12, chaud: 0.08, sat: 1.12, vignette: 0.26, contraste: 1.05 },
};
const GROS: C = { ouverture: 0.001, flou: 0.0092 }, MOYEN: C = { ouverture: 0.00042, flou: 0.0056 }, NET: C = { ouverture: 0.00012, flou: 0.0018 };
const JOUR: EtatA["brouillard"] = ["#CFE2EE", 60, 320], SOIR: EtatA["brouillard"] = ["#E8D0C0", 70, 340], NUIT: EtatA["brouillard"] = ["#141A34", 60, 260], NOIR: EtatA["brouillard"] = ["#05060C", 26, 130], AUBE: EtatA["brouillard"] = ["#F4D0B4", 34, 190], INT: EtatA["brouillard"] = ["#D8C8B0", 60, 300];
const BR: Record<string, EtatA["brouillard"]> = { ADI: SOIR, PEN: NUIT, ROU: NOIR, COU: INT, LAC: INT, ZER: JOUR, REA: NUIT, SEL: NUIT, GAM: AUBE, QUE: AUBE };
const pl = (id: Seg, titre: string, f: (c: CtxGen, p: number, T: number) => R): PlanLong => { const [, s, k] = COUPE.find((x) => x[0] === id)!, g = id.slice(0, 3); return PL("banc", id, titre, s, k, (c) => { const r = f(c, lisse(c.p), c.T); return { cam: r.cam, brouillard: r.b ?? BR[g], cine: { ...FAM[g], ...r.cine } } as EtatA; }); };
const D = (c: CtxGen) => N(c), tete = (c: CtxGen, id = "zz"): V3 => { const j = jeu(D(c), c.T), a = j.A.find((x) => x.id === id) ?? j.A[0]; return a ? point(a, "tete") : [0, 2, 0]; };
const net = (cam: Cam, s: V3, o: C): C => ({ ...o, focus: dist(cam.pos as V3, s) });

const ECRITS: PlanLong[] = [
  // ------------------------------------------------------------------ Les adieux
  pl("ADI-01", "Dernière saison : il entre, tout le stade est en blanc", (c, p) => { const t = tete(c), cam = vise([t[0] + mel(-1.9, -0.5, p), t[1] + mel(-1.35, -0.5, p), t[2] + mel(5.8, 4.5, p)], [t[0], t[1] - 0.05, t[2]], mel(40, 36, p), 0.57, 0.38); return { cam, cine: net(cam, t, MOYEN) }; }),
  pl("ADI-02", "La main sur le cœur", (c, p) => { const t = tete(c), cam = vise([t[0] + mel(-0.9, -0.5, p), 2.3, t[2] + mel(3.7, 3.2, p)], [t[0], t[1] - 0.12, t[2]], 34, 0.54, 0.42); return { cam, cine: net(cam, t, GROS) }; }),
  pl("ADI-03", "Quatre-vingt mille numéros 5, vus de dos", (c) => { const q = k01(c.p, 0.34, 0.95); return { cam: vise([mel(1.4, 0.3, q) - 0.5 * c.p, mel(4.95, 8.2, q), mel(-53.95, -54.9, q)], m3([0.2, 3.35, -50.4], [0, 1.4, -28], q), mel(40, 50, q), 0.5, mel(0.5, 0.42, q)), cine: { ...MOYEN, ouverture: mel(0.0004, 0.00012, q), focus: mel(3.4, 26, k01(c.p, 0.45, 0.8)) } }; }),
  pl("ADI-04", "Le message des tribunes : un cœur et un 5", (_c, p) => ({ cam: vise([mel(-0.6, -0.1, p), mel(1.15, 1.35, p), mel(12.7, 13.5, p)], [mel(4.6, 3.6, p), mel(10.2, 10.8, p), 55], mel(40, 36, p), 0.5, 0.46), cine: { ...NET, focus: 34, sat: 1.16 } })),
  pl("ADI-05", "Le centre arrive, il s'élance", (c, p, T) => { const j = jeu(D(c), T), t = tete(c), q = k01(c.p, 0.1, 0.8), cam = vise([mel(6.4, 5.4, p), mel(0.9, 1.4, p), mel(38.6, 38.0, p)], m3(m3(t, j.b ?? t, 0.26), m3(t, j.b ?? t, 0.1), q), mel(46, 39, q), 0.5, 0.46); return { cam, cine: net(cam, t, MOYEN) }; }),
  pl("ADI-06", "De la tête", (c, p, T) => { const k = K(D(c)), t = tete(c), cam = secoue(vise([mel(2.7, 2.2, p), mel(3.1, 2.7, p), mel(37.6, 37.2, p)], [t[0] + 0.1, t[1], t[2] + 0.2], 34, 0.46, 0.45), T, [k.tete], 0.09); return { cam, cine: net(cam, t, GROS) }; }),
  pl("ADI-07", "« Évidemment »", (c, p) => { const t = tete(c), cam = vise([-0.985, 1.63, 43.75 - 0.15 * p], [t[0], t[1] - 0.6, t[2]], mel(24, 21, p), 0.53, 0.44); return { cam, cine: { ...net(cam, t, GROS), ouverture: 0.0007 } }; }),
  // ------------------------------------------------------------------ La louche
  pl("PEN-01", "Du toit du stade jusqu'au point de penalty", (_c, p) => ({ cam: vise(courbe([[10, 22, 47], [8.4, 9.5, 42.5], [5.6, 2.6, 37.4], [1.7, 0.82, 34.5]], Math.min(1, p * 1.12)), m3([0, 0, 12], [0, 1.35, 30.6], k01(p, 0, 0.75)), mel(54, 42, p), 0.5, 0.5), cine: { ...NET, focus: mel(34, 4.2, p) } })),
  pl("PEN-02", "Ras du gazon : trois pas, un tout petit coup", (c, p, T) => { const k = K(D(c)), t = tete(c), cam = secoue(vise([mel(1.35, 1.0, p), 0.3, mel(34.2, 33.9, p)], m3(m3(t, SPOT, 0.38), [t[0], t[1] - 0.5, t[2]], k01(T, k.louche, k.louche + 0.4)), 44, 0.5, 0.46), T, [k.louche], 0.025); return { cam, cine: { ...net(cam, t, MOYEN) } }; }),
  pl("PEN-03", "La louche, la barre, derrière la ligne", (c, p, T) => { const k = K(D(c)), b = louche(D(c), T).b, cam = secoue(vise([mel(7.6, 7.0, p), mel(1.1, 1.3, p), mel(35.6, 36.2, p)], m3([0, 2.5, 39.2], b, 0.55), 42, 0.5, 0.46), T, [k.barre], 0.07); return { cam, cine: { ...net(cam, b, MOYEN) } }; }),
  // ------------------------------------------------------------------ Le carton, sans rien montrer
  pl("ROU-01", "Il s'arrête, seul, sous le ciel noir", (c, p) => { const t = tete(c); return { cam: vise([mel(1.7, 1.2, p), mel(0.9, 1.1, p), mel(11.4, 10.7, p)], [t[0], t[1] - 0.2, 5.2], mel(38, 33, p), 0.47, 0.42), cine: { ...MOYEN, focus: 6 } }; }),
  pl("ROU-02", "Un carton rouge sur le ciel noir", (_c, p) => ({ cam: vise([0, mel(1.0, 1.3, p), mel(0.16, -0.1, p)], [0.02, 4.55, -3.0], 36, 0.5, 0.5), cine: { ...MOYEN, focus: 4.4, sat: 1.15 } })),
  pl("ROU-03", "Ses coéquipiers baissent la tête", (_c, p) => ({ cam: vise([mel(1.6, 0.9, p), mel(0.55, 0.66, p), mel(-6.6, -6.2, p)], [0, 1.62, 2], 42, 0.5, 0.45), cine: { ...MOYEN, focus: 7.8 } })),
  pl("ROU-04", "Le couloir, de dos, les chaussures à la main", (c, p) => { const t = tete(c); return { cam: vise([mel(0.95, 0.75, p), mel(0.8, 0.95, p), mel(-1.6, -2.3, p)], [t[0] + 0.1, 1.75, t[2]], 40, 0.47, 0.47), cine: { ...MOYEN, focus: 5.5 } }; }),
  pl("ROU-05", "Les chaussures par terre, la porte se ferme", (_c, p) => ({ cam: vise([mel(1.98, 1.86, p), 0.72, mel(-9.5, -9.7, p)], [1.0, 0.46, -11.9], 36, 0.5, 0.5), cine: { ...GROS, focus: 2.55 } })),
  // ------------------------------------------------------------------ Retour en cours
  pl("COU-01", "La porte se rouvre : il reprend les chaussures", (c, p, T) => { const k = K(D(c)), t = tete(c), q = k01(T, k.porte + 0.02, k.porte + 0.42), h = k01(T, k.chaussures - 0.3, k.chaussures + 0.6); return { cam: vise([mel(1.86, 1.55, q), mel(0.72, 1.25, q), mel(-9.7, -7.6, q) - 0.4 * p], m3([1.0, 0.5, -11.9], [t[0] * 0.6 + 0.3, mel(t[1] - 0.62, t[1] - 0.5, h), -12.1], q), mel(36, 41, q), 0.5, 0.48), cine: { ...MOYEN, focus: mel(2.6, 4.6, q) }, b: NOIR }; }),
  pl("COU-02", "Tranquille chez lui, le pied qui s'ennuie", (_c, p) => ({ cam: vise([mel(-1.5, -1.0, p), mel(1.5, 1.4, p), mel(3.5, 2.9, p)], [-0.3, 0.92, -1.4], 41, 0.5, 0.46), cine: { ...MOYEN, focus: 4.6 } })),
  pl("COU-03", "Bah non", (_c, p) => ({ cam: vise([-0.5, 1.45, 3.3 - 0.12 * p], [0.95, 1.2, -1.9], 43, 0.5, 0.48), cine: { ...MOYEN, focus: 4.8 } })),
  pl("COU-04", "La table est beaucoup trop petite", (_c, p) => ({ cam: vise([mel(-2.7, -2.3, p), mel(1.1, 1.2, p), mel(5.3, 5.1, p)], [0.0, 1.0, 0.7], mel(46, 42, p), 0.5, 0.46), cine: { ...MOYEN, focus: 5.6 } })),
  pl("COU-05", "Main ouverte : moi, moi, moi", (_c, p) => ({ cam: vise([mel(1.15, 0.9, p), 1.75, mel(4.2, 3.8, p)], [-0.14, 1.95, 0.3], 39, 0.52, 0.47), cine: { ...GROS, ouverture: 0.0007, focus: 3.7 } })),
  pl("COU-06", "Trois diplômes, trois coups de tampon", (c, p, T) => ({ cam: secoue(vise([mel(-0.3, 0.05, p), mel(3.3, 3.1, p), mel(3.9, 3.7, p)], [0.02, 1.22, 0.85], 41, 0.5, 0.45), T, K(D(c)).tampons, 0.05, 0.1), cine: { ...MOYEN, focus: 3.5 } })),
  // ------------------------------------------------------------------ Guy Lacombe
  pl("LAC-01", "La porte s'ouvre dans son dos", (c, p, T) => { const k = K(D(c)), f = k01(T, k.ouvre + 0.5, k.ouvre + 1.0), cam = vise([mel(-0.1, 0.1, p), mel(1.95, 2.05, p), mel(4.1, 3.7, p)], [mel(1.05, 1.3, p), 1.72, -1.8], mel(42, 39, p), 0.5, 0.46); return { cam, cine: { ...GROS, ouverture: 0.0006, focus: mel(3.5, 8.8, f) } }; }),
  pl("LAC-02", "Guy Lacombe, cheveux blancs", (c, p) => { const t = tete(c, "lacombe"), cam = vise([t[0] - 0.95, t[1] - 0.35, t[2] + mel(3.9, 3.5, p)], [t[0], t[1] - 0.52, t[2]], 38, 0.52, 0.46); return { cam, cine: net(cam, t, GROS) }; }),
  pl("LAC-03", "Le seau, puis l'éponge, sur le bureau", (c, p, T) => { const k = K(D(c)); return { cam: secoue(vise([mel(1.95, 1.6, p), mel(1.7, 1.8, p), mel(1.1, 1.35, p)], [0.5, 1.76, 4.5], 43, 0.5, 0.46), T, [k.seau, k.eponge], 0.06), cine: { ...MOYEN, focus: 3.2 } }; }),
  pl("LAC-04", "Trente ans après, les deux sourires", (_c, p) => ({ cam: vise([mel(0.95, 0.8, p), 1.95, mel(4.9, 4.5, p)], [0.74, 1.9, 0.2], 37, 0.5, 0.46), cine: { ...GROS, ouverture: 0.0006, focus: 4.5 } })),
  // ------------------------------------------------------------------ De zéro
  pl("ZER-01", "Il pose les plots", (_c, p) => ({ cam: vise([mel(-0.5, -0.1, p), mel(0.3, 0.42, p), mel(5.6, 5.9, p)], [0.35, 1.25, 0.6], 40, 0.5, 0.47), cine: { ...MOYEN, focus: 5.2 } })),
  pl("ZER-02", "Adjoint : c'est lui qui porte les ballons", (c) => { const t = tete(c); return { cam: vise([t[0] + 3.9, 1.2, 5.9], [t[0] - 0.15, 1.66, 0.4], 38, 0.5, 0.46), cine: { ...MOYEN, focus: 6.8 } }; }),
  pl("ZER-03", "La réserve, sous la pluie, douze spectateurs", (_c, p) => ({ cam: vise([mel(2.5, 1.9, p), mel(0.95, 1.15, p), mel(6.4, 5.6, p)], [-0.3, 1.85, -0.6], 40, 0.46, 0.44), cine: { ...MOYEN, ouverture: 0.0002, focus: 6.0 } })),
  // ------------------------------------------------------------------ Madrid
  pl("REA-01", "L'immense tunnel de Madrid", (c, p) => { const t = tete(c); return { cam: vise([mel(1.2, 0.7, p), mel(0.7, 1.0, p), t[2] + mel(5.6, 5.0, p)], [0, 3.0, t[2] - 12], 56, 0.5, 0.5), cine: { ...NET, focus: 7 } }; }),
  pl("REA-02", "Il débouche dans la lumière", (c, p) => { const t = tete(c), cam = vise([mel(-1.5, -0.9, p), mel(0.95, 1.4, p), t[2] - mel(4.5, 3.5, p)], [t[0], t[1] - 0.12, t[2]], 36, 0.5, 0.41); return { cam, cine: net(cam, t, MOYEN) }; }),
  pl("REA-03", "Une coupe tombe du ciel", (c, p, T) => { const k = K(D(c)), t = tete(c), h = fen(T, k.c1 - 0.75, k.c1 - 0.35, k.c1 - 0.22, k.c1 + 0.05), cam = secoue(vise(m3(B(2.0, 0.85, 8.6), B(1.0, 1.9, 7.4), p), [t[0], 1.72 + 0.75 * h, t[2]], mel(42, 40, p), 0.5, 0.46), T, [k.c1], 0.08); return { cam, cine: { ...MOYEN, focus: 5.4 } }; }),
  pl("REA-04", "La deuxième, l'année d'après", (c, p, T) => { const k = K(D(c)), h = fen(T, k.c2 - 0.6, k.c2 - 0.3, k.c2 - 0.18, k.c2 + 0.06), cam = secoue(vise(m3(B(-2.6, 1.0, 7.0), B(-2.0, 1.2, 6.5), p), [B(-0.4, 0, 2.7)[0], 1.85 + 0.7 * h, -0.4], 40, 0.5, 0.45), T, [k.c2], 0.08); return { cam, cine: { ...MOYEN, focus: 4.6 } }; }),
  pl("REA-05", "La troisième, plein les bras", (c, p, T) => { const k = K(D(c)), h = fen(T, k.c3 - 0.75, k.c3 - 0.35, k.c3 - 0.2, k.c3 + 0.06), cam = secoue(vise(m3(B(1.2, 1.35, 8.4), B(0.4, 1.75, 6.9), p), [B(0, 0, 2.7)[0], 1.8 + 0.85 * h, -0.4], mel(42, 38, p), 0.5, 0.45), T, [k.c3], 0.11, 0.2); return { cam, cine: { ...MOYEN, focus: 4.8 } }; }),
  pl("REA-06", "Trois d'affilée", (c, p) => { const t = tete(c), cam = vise(m3(B(0.35, 2.75, 6.3), B(-0.2, 2.65, 5.9), p), [t[0], t[1] - 0.28, t[2]], 33, 0.5, 0.42); return { cam, cine: { ...net(cam, t, GROS), ouverture: 0.0006 } }; }),
  pl("REA-07", "Plus assez de mains : il reste le pied gauche", (c, p, T) => { const k = K(D(c)); return { cam: secoue(vise(m3(B(2.1, 0.95, 8.4), B(1.6, 1.05, 7.7), p), [B(0, 0, 2.7)[0], 1.42, -0.32], 40, 0.5, 0.46), T, [k.pied], 0.03), cine: { ...MOYEN, focus: 6.2 } }; }),
  // ------------------------------------------------------------------ Sélectionneur
  pl("SEL-01", "28 juillet 2026 : la salle, les flashs", (_c, p) => ({ cam: vise(courbe([[-1.7, 2.0, 7.4], [-0.5, 2.55, 6.2], [0.25, 2.7, 4.9]], p), [mel(-0.6, 0, p), mel(2.5, 2.7, p), -3], mel(50, 44, p), 0.5, 0.46), cine: { ...NET, focus: 7.4 } })),
  pl("SEL-02", "La nouvelle tombe", (c, p, T) => ({ cam: secoue(vise([mel(1.5, 1.2, p), mel(2.9, 2.6, p), mel(3.6, 3.2, p)], [0, 0.72, -0.05], 38, 0.5, 0.46), T, [K(D(c)).journaux], 0.12, 0.2), cine: { ...MOYEN, focus: 4.2 }, b: JOUR })),
  pl("SEL-03", "Derrière le pupitre bleu", (c, p) => { const t = tete(c), cam = vise([mel(-1.1, -0.6, p), 2.7, mel(2.0, 1.2, p)], [t[0], t[1] - 0.2, t[2]], 34, 0.52, 0.42); return { cam, cine: net(cam, t, GROS) }; }),
  pl("SEL-04", "Il lève le maillot bleu, les flashs explosent", (_c, p) => ({ cam: vise([mel(2.4, 2.15, p), mel(1.6, 1.75, p), mel(5.2, 4.8, p)], [2.0, 1.9, 0], mel(44, 41, p), 0.5, 0.46), cine: { ...MOYEN, focus: 4.4 } })),
  pl("SEL-05", "Non merci, non merci : il garde la bleue", (_c, p) => ({ cam: vise([mel(0.9, 0.5, p), mel(2.6, 2.45, p), mel(6.3, 5.7, p)], [0, 1.66, 1.1], 37, 0.5, 0.45), cine: { ...MOYEN, focus: 4.9 }, b: INT })),
  pl("SEL-06", "L'aube, le stade vide, il s'assoit", (_c, p) => ({ cam: vise(m3(B(4.4, 1.0, 10.4), B(2.7, 1.25, 8.2), p), B(mel(-0.9, -0.35, p), 1.62, 0.5), mel(44, 38, p), 0.5, 0.45), cine: { ...MOYEN, ouverture: 0.0003, focus: mel(10, 8.2, p), chaud: 0.08 }, b: AUBE })),
  // ------------------------------------------------------------------ Le gamin
  pl("GAM-01", "La coupe en papier d'alu, posée à côté de lui", (c, p) => {
    if (c.t > c.d - 0.86) { const q = (c.t - c.d + 0.86) / 0.86, cam = vise(m3(B(0.7, 1.72, 4.6), B(0.62, 1.74, 4.4), q), B(-0.5, 1.82, 0.45), 27, 0.5, 0.46); return { cam, cine: { ...GROS, focus: 4.2 } }; } // le regard sur la coupe : moins d'une seconde de gros plan
    const cam = vise(m3(B(1.4, 1.4, 5.1), B(0.95, 1.5, 4.5), p), B(mel(-0.02, -0.25, p), mel(1.38, 1.5, p), 0.35), 38, 0.5, 0.46); return { cam, cine: { ...GROS, ouverture: 0.0007, focus: 4.2 } }; }),
  pl("GAM-02", "Au bout du banc, un petit balance ses jambes", (_c, p) => { const q = k01(p, 0.05, 0.6), cam = vise(m3(B(1.0, 1.4, 5.4), B(1.15, 1.35, 6.6), q), B(mel(-0.1, 0.85, q), mel(1.5, 1.38, q), 0.1), mel(36, 38, q), 0.5, 0.45); return { cam, cine: { ...MOYEN, focus: mel(5.4, 6.5, q) } }; }),
  pl("GAM-03", "Les copains entrent, et leurs maillots deviennent bleus", (_c, p) => ({ cam: vise(m3(B(0.75, 2.95, -3.5), B(0.7, 3.05, -3.8), p), B(0.75, 1.0, 7.6), mel(39, 37, p), 0.5, 0.5), cine: { ...MOYEN, ouverture: 0.0002, focus: 10 } })),
  pl("QUE-01", "Le pied gauche de l'un, la tête de l'autre", (_c, p) => ({ cam: vise(m3(B(0.35, 1.0, 9.6), B(0.6, 1.2, 9.0), p), B(0.6, 1.72, 2.2), 39, 0.5, 0.46), cine: { ...MOYEN, focus: 7.0 } })),
  pl("QUE-02", "« Et toi ? » : le ballon roule vers nous, puis le silence", (c, _p, T) => {
    const d = D(c), k = K(d);
    if (T < k.q1) { const q = lisse((T - c.T + c.t) / Math.max(0.1, k.q1 - (c.T - c.t))), b = balleVers(d, T).b, cam = vise(m3(B(0.1, 0.72, 8.9), B(0.12, 0.66, 8.3), q), B(0.16, 1.2, 2.6), 37, 0.5, 0.45); return { cam, cine: { ...MOYEN, focus: mel(5.8, dist(cam.pos as V3, b), 0.35 * k01(T, k.roule + 0.4, k.arrive)) } }; }
    if (T < k.q2) { const q = lisse((T - k.q1) / (k.q2 - k.q1)), b = balleVers(d, T).b, cam = vise(m3(B(1.95, 0.34, 8.5), B(1.75, 0.46, 8.25), q), B(mel(0.02, 0.0, q), mel(1.06, 1.18, q), 3), mel(40, 38, q), 0.5, 0.47); return { cam, cine: { ...GROS, ouverture: 0.0008, focus: mel(dist(cam.pos as V3, b), 4.7, k01(T, k.q1 + 0.5, k.q1 + 1.2)) } }; }
    if (T < k.q3) { const q = lisse((T - k.q2) / (k.q3 - k.q2)), cam = vise(m3(B(1.1, 1.3, 6.4), B(0.3, 1.42, 5.75), q), B(0.02, mel(1.32, 1.4, q), 0.1), 36, 0.5, 0.45); return { cam, cine: { ...GROS, ouverture: 0.0006, focus: mel(6.3, 5.2, q) } }; }
    const q = borne((T - k.q3) / (k.fin - k.q3)), e = lisse(q), cam = vise(m3(B(0.0, 2.45, -4.2), B(0.0, 2.9, -5.8), e), B(0.0, mel(0.9, 3.9, e), 12), mel(52, 61, e), 0.5, 0.5); return { cam, cine: { ...MOYEN, ouverture: 0.0002, focus: mel(4.6, 9, k01(q, 0, 0.4)) } };
  }),
];

export const PLANS = recadrer(ECRITS, CADRES) as PlanLong[];

/** Lieu « stade98 » — les plans : ouverture (scène 0) et chapitre 4 (scène 4). */
import { PL, vise, type PlanLong } from "../../../atelier/longue";
import type { CtxGen } from "../../../../types";
import { cut, type Donnees } from "../../../atelier/temps";
import { k01, lisse, mel, type V3 } from "../../../fleurs/poses";
import { recadrer } from "../../../../cadrage";
import { point } from "../../commun";
import { CADRES } from "./cadres";
import { ACCOLADE, CARTE, DUO, MEC, OR_P, PODIUM, POSE_BALLE, REVE, TOUCHES, choc3, coupeReve, deuxCoupes, gens98 } from "./jeu";
import { K, courbe, flou, mel3, secoue } from "./outils";
import { RUELLE, solCote } from "./decor";

const L = "stade98";
const D = (c: CtxGen) => c.data as Donnees;
const de = (c: CtxGen, id: string, T = c.T) => gens98(D(c), T).find((a) => a.id === id)!;
const tete = (c: CtxGen, id = "zidane", T = c.T): V3 => point(de(c, id, T), "tete");
/** Avancée 0..1 du plan avec une fin connue (le mot où l'histoire part ailleurs), même si le lieu suivant n'a pas encore ses plans. */
const jusqua = (c: CtxGen, fin: number) => Math.min(1, Math.max(0, c.t / Math.max(0.1, fin - (c.T - c.t))));

const ECRITS: PlanLong[] = [
  // ================================================================ OUVERTURE
  PL(L, "OUV-01", "La tête suspendue", 0, 0, (c) => { const k = lisse(c.p), h = tete(c), a = mel(0.42, 0.2, k), r = mel(3.0, 2.35, k), cam = vise([h[0] + Math.sin(a) * r, h[1] + mel(-0.35, -0.05, k), h[2] + Math.cos(a) * r], [h[0] - 0.44, h[1] + 0.03, h[2] + 0.3], 41, 0.5, 0.45); return { cam, cine: flou(cam, [h[0], h[1], h[2] + 0.35], { ouverture: 0.0013, flou: 0.011 }) }; }),
  PL(L, "OUV-02", "Le pied gauche", 0, 8, (c) => { const p = POSE_BALLE, k = lisse(c.p), s: V3 = [p[0] + 0.24, 0.55, p[2] + 0.45], cam = vise([p[0] + mel(1.9, 1.35, k), mel(0.42, 0.55, k), p[2] + mel(2.5, 2.1, k)], s, 38, 0.5, 0.47); return { cam, cine: flou(cam, s) }; }),
  PL(L, "OUV-03", "C'est lui qui le dit", 0, 12, (c) => { const { w0 } = K(D(c)), k = lisse(k01(c.T, w0(17) - 0.35, w0(17) + 0.6)), h = tete(c), cam = vise(mel3([h[0] - 1.5, 2.1, h[2] + 4.3], [h[0] - 0.35, 2.55, h[2] + 2.05], k), mel3([h[0], 1.75, h[2]], [h[0], h[1] - 0.04, h[2]], k), mel(44, 40, k) - 1.2 * c.p, 0.5, mel(0.46, 0.44, k)); return { cam, cine: flou(cam, h, { ouverture: mel(0.0006, 0.0012, k) }) }; }),
  PL(L, "OUV-04", "La finale de la Coupe du monde", 0, 20, (c) => { const k = lisse(c.p), a = mel(2.75, 2.35, k); return { cam: vise([Math.sin(a) * 30, mel(25, 19, k), Math.cos(a) * 40], [0, 1, mel(2, 6, k)], 56, 0.5, 0.5), cine: { focus: 46, ouverture: 0.00012 } }; }),
  PL(L, "OUV-05", "Il arrive", 0, 27, (c) => { const h = tete(c), cam = vise([mel(-2.7, -2.5, c.p), mel(1.5, 1.9, c.p), mel(37.4, 38.0, c.p)], [h[0], h[1] - 0.35, h[2]], 40, 0.5, 0.45); return { cam, cine: flou(cam, h, { ouverture: 0.0007 }) }; }),
  PL(L, "OUV-06", "De la tête", 0, 30, (c) => { const { w0 } = K(D(c)), cam = secoue(vise([mel(-8.9, -8.2, c.p), 2.9, mel(36.4, 36.8, c.p)], [mel(-0.5, 0.5, lisse(c.p)), mel(3.5, 2.7, lisse(c.p)), 38.2], 50, 0.5, 0.47), c.T, [w0(32), w0(32) + 0.33], 0.12); return { cam, cine: { focus: 8, ouverture: 0.0003 } }; }),
  PL(L, "OUV-07", "Deux fois", 0, 33, (c) => { const { w0, o } = K(D(c)), p = jusqua(c, o(35)), cam = secoue(vise([mel(3.6, 3.3, p), mel(2.6, 2.8, p), 46.2], [1.2, 2.75, 38], 44, 0.5, 0.47), c.T, [w0(33) + 0.04, w0(33) + 0.32], 0.12); return { cam, cine: { focus: 9.5, ouverture: 0.0003 } }; }),
  PL(L, "OUV-08", "Ce mec, c'est Zinédine Zidane", 0, 49, (c) => { const k = lisse(jusqua(c, K(D(c)).o(54))); return { cam: vise(mel3([MEC[0] + 0.9, 2.35, MEC[2] - 3.1], [MEC[0] - 2.4, 2.5, MEC[2] - 5.6], k), mel3([MEC[0], 2.1, MEC[2]], [MEC[0] + 0.4, 2.7, MEC[2]], k), mel(42, 52, k), 0.5, mel(0.46, 0.5, k)), cine: { focus: mel(3.2, 6, k), ouverture: 0.00045 } }; }),

  // ================================================================ TURIN
  PL(L, "TUR-01", "La côte", 4, 0, (c) => { const k = lisse(c.p); return { cam: vise([mel(3.9, 2.7, k), mel(2.6, 1.6, k), mel(4.2, 1.2, k)], [mel(-0.5, 0.2, k), mel(0.6, solCote(0, -5) + 2.0, k), -5.5], mel(52, 46, k), 0.5, 0.5), cine: { focus: 7, ouverture: 0.0004 } }; }),
  PL(L, "TUR-02", "À genoux", 4, 7, (c) => { const h = tete(c), k = lisse(c.p), cam = vise([mel(-1.3, -0.7, k), mel(0.7, 0.95, k), mel(7.5, 6.9, k)], [mel(0.3, h[0], 0.8), mel(0.95, h[1] - 0.15, 0.75), h[2]], mel(44, 38, k), 0.5, 0.46); return { cam, cine: flou(cam, h, { ouverture: 0.0007 }) }; }),
  PL(L, "TUR-03", "Comparé à Platini", 4, 13, (c) => ({ cam: vise([mel(-1.4, 1.4, lisse(c.p)), 2.2, mel(4.6, 4.0, c.p)], [mel(-0.25, 0.25, lisse(c.p)), 2.55, -4.5], 44, 0.5, 0.5), cine: { focus: 7.4, ouverture: 0.0003 } })),
  PL(L, "TUR-04", "Marcello Lippi", 4, 21, (c) => { const k = lisse(c.p), m: V3 = [(DUO.z[0] + DUO.l[0]) / 2, 2.15, DUO.z[2]]; return { cam: vise([m[0] + mel(-0.9, -0.1, k), mel(2.0, 2.3, k), m[2] + mel(5.2, 4.3, k)], m, 40, 0.5, 0.47), cine: { focus: mel(5.4, 4.2, k), ouverture: 0.0007 } }; }),
  PL(L, "TUR-05", "Rester tranquille", 4, 30, (c) => { const k = lisse(c.p), m: V3 = [(DUO.z[0] + DUO.l[0]) / 2, 1.5, DUO.z[2]]; return { cam: vise([m[0] + mel(3.0, 2.4, k), 1.75, m[2] + mel(5.0, 4.7, k)], m, 42, 0.5, 0.45), cine: { focus: mel(5.8, 5.3, k), ouverture: 0.0006 } }; }),
  PL(L, "JOU-01", "Trois touches", 4, 37, (c) => { const p = TOUCHES; return { cam: vise([p[0] + mel(-1.7, -1.2, c.p), mel(0.65, 0.9, c.p), p[2] + mel(4.6, 4.2, c.p)], [p[0], 1.6, p[2]], 46, 0.5, 0.48), cine: { focus: 4.6, ouverture: 0.0006 } }; }),
  PL(L, "JOU-02", "Deux fois champion d'Italie", 4, 40, (c) => { const a = deuxCoupes(D(c), c.T).a, h = point(a, "tete"), cam = vise([mel(0.9, -0.5, lisse(c.p)), 2.3, h[2] + mel(3.7, 3.3, c.p)], [0, h[1] - 0.28, h[2]], 46, 0.5, 0.46); return { cam, cine: flou(cam, h, { ouverture: 0.0007 }) }; }),

  // ================================================================ LA PLACETTE
  PL(L, "NUI-01", "Vers onze heures", 4, 44, (c) => { const k = lisse(k01(c.p, 0.18, 1)); return { cam: vise(mel3([-1.2, 4.7, 0.0], [2.4, 3.4, 13.4], k), mel3([RUELLE.horloge[0], RUELLE.horloge[1] - 0.2, RUELLE.horloge[2]], [0.9, 2.3, -3], k), mel(40, 50, k), 0.5, mel(0.46, 0.5, k)), cine: { focus: mel(6.8, 14, k), ouverture: 0.0004 } }; }),
  PL(L, "NUI-02", "Le coach sort du restaurant", 4, 52, (c) => { const h = tete(c, "lippi"), { w } = K(D(c)), k = lisse(k01(c.T, w(55), w(62))); const cam = vise(mel3([-2.0, 2.0, 0.4], [-3.0, 2.55, -1.9], k), mel3([-4.8, 1.9, -6], [h[0], h[1] - 0.12, h[2]], k), mel(46, 40, k), 0.5, mel(0.48, 0.45, k)); return { cam, cine: flou(cam, h, { ouverture: 0.0006 }) }; }),
  PL(L, "NUI-03", "Sur Zidane", 4, 63, (c) => { const cam = vise([mel(2.1, 2.5, c.p), 1.5, mel(3.2, 2.8, c.p)], [3.5, 1.75, -1.6], 44, 0.5, 0.48); return { cam, cine: { focus: 4.6, ouverture: 0.0007 } }; }),
  PL(L, "NUI-04", "Avec des potes", 4, 65, (c) => { const k = lisse(c.p); return { cam: vise([mel(8.4, 7.2, k), mel(3.4, 2.7, k), mel(10.6, 9.2, k)], [mel(1.9, 1.0, k), 1.6, -3.0], mel(48, 45, k), 0.5, 0.5), cine: { focus: 11.5, ouverture: 0.0003 } }; }),
  PL(L, "NUI-05", "Ça lui fait plaisir", 4, 79, (c) => { const h = tete(c), k = lisse(c.p), cam = vise([h[0] + mel(-0.85, -0.45, k), h[1] + 0.02, h[2] + mel(2.5, 2.0, k)], [h[0], h[1] - 0.05, h[2]], 38, 0.5, 0.45); return { cam, cine: flou(cam, h, { expo: 1.05 }) }; }),

  // ================================================================ L'ÉTÉ 98
  PL(L, "ETE-01", "La France à la télé", 4, 87, (c) => { const k = lisse(c.p); return { cam: vise(courbe([[2.6, 5.6, 15], [1.6, 4.0, 5], [0.7, 2.5, -4.6]], k), mel3([0, 3.4, -4], [-0.75, 1.75, -11], k), mel(54, 46, k), 0.5, 0.49), cine: { focus: mel(18, 6.6, k), ouverture: 0.0003 } }; }),
  PL(L, "ETE-02", "Le numéro dix", 4, 99, (c) => { const z = de(c, "zidane"), k = lisse(c.p); return { cam: vise([mel(0.7, 1.25, k), mel(2.0, 2.35, k), z.p[2] - mel(3.6, 2.9, k)], [z.p[0], mel(1.95, 2.35, k), z.p[2]], 42, 0.5, 0.46), cine: { focus: 3.4, ouverture: 0.0006 } }; }),
  PL(L, "ETE-03", "Carton rouge", 4, 105, (c) => { return { cam: vise([CARTE[0] + mel(-0.9, -0.55, c.p), CARTE[1] - 1.45, CARTE[2] + mel(3.5, 3.0, c.p)], [CARTE[0], CARTE[1] + 0.1, CARTE[2]], 36, 0.5, 0.48), cine: { focus: 3.6, ouverture: 0.0009, flou: 0.008 } }; }),
  PL(L, "ETE-04", "Il revient", 4, 113, (c) => { const h = tete(c), cam = vise([-0.85, 1.7, h[2] + mel(3.5, 3.1, c.p)], [h[0], h[1] - 0.25, h[2]], 42, 0.5, 0.45); return { cam, cine: flou(cam, h, { ouverture: 0.0007 }) }; }),

  // ================================================================ LA FINALE
  PL(L, "FIN-01", "La finale", 4, 116, (c) => { const k = lisse(c.p); return { cam: vise(courbe([[46, 74, -96], [22, 46, -40], [-6, 20, 4], [-20.6, 2.1, 35.2]], k), courbe([[0, 0, -4], [-2, 0, 6], [-16, 2, 32], [-26, 1.7, 41]], k), mel(50, 46, k), 0.5, 0.5), cine: { focus: mel(110, 8, k), ouverture: 0.00012 } }; }),
  PL(L, "FIN-02", "Quatre-vingt mille", 4, 126, (c) => ({ cam: vise([-29.6, mel(3.1, 3.5, c.p), mel(-4.5, -1.6, c.p)], [-35.2, 3.7, mel(-9.5, -6.6, c.p)], 50, 0.5, 0.5), cine: { focus: 6, ouverture: 0.0005 } })),
  PL(L, "FIN-03", "Le Brésil", 4, 129, (c) => { const x = mel(3.2, 7.4, lisse(c.p)); return { cam: vise([x - 1.0, 2.35, -14.2], [x + 0.5, 2.2, -18], 42, 0.5, 0.46), cine: { focus: 4.1, ouverture: 0.0006 } }; }),
  PL(L, "B1-01", "Vingt-septième minute", 4, 138, (c) => ({ cam: vise([mel(-3, -1.5, c.p), 9.5, -24], [0, mel(20, 21, c.p), -54], 40, 0.5, 0.45), cine: { focus: 34, ouverture: 0.0002 } })),
  PL(L, "B1-02", "Corner", 4, 140, (c) => { const p = de(c, "tireur").p; return { cam: vise([-30.4, mel(3.3, 3.0, c.p), mel(41.6, 41.3, c.p)], [p[0] + 5, 1.5, p[2] - 1.2], 42, 0.5, 0.5), cine: { focus: 5.6, ouverture: 0.0003 } }; }),
  PL(L, "B1-03", "Le ballon arrive", 4, 141, (c) => { const p = de(c, "tireur").p, k = lisse(c.p); return { cam: vise([mel(-20.9, -20.5, k), mel(1.0, 1.25, k), mel(40.3, 40.1, k)], [p[0] + 0.25, mel(1.65, 1.95, k), p[2] - 0.1], mel(43, 40, k), 0.5, 0.48), cine: { focus: 5.0, ouverture: 0.0006 } }; }),
  PL(L, "B1-04", "Plus haut que tout le monde", 4, 144, (c) => { const h = tete(c), k = lisse(c.p); return { cam: vise([mel(-0.35, -0.75, k), mel(1.2, 2.2, k), mel(39.2, 38.6, k)], [h[0] - 0.1, h[1] - 0.45, h[2]], mel(46, 44, k), 0.5, 0.43), cine: { focus: 4.4, ouverture: 0.0006 } }; }),
  PL(L, "B1-05", "De la tête", 4, 152, (c) => { const { w } = K(D(c)), h = tete(c), k = lisse(c.p), cam = secoue(vise([h[0] + mel(0.55, 0.2, k), h[1] - mel(0.3, 0.55, k), h[2] + mel(2.85, 2.7, k)], [h[0] - mel(0.35, 0.15, k), h[1] + 0.02, h[2] + 0.2], 42, 0.5, 0.47), c.T, [w(154) + 0.04], 0.07); return { cam, cine: flou(cam, h, { ouverture: 0.001 }) }; }),
  PL(L, "B1-06", "But", 4, 155, (c) => { const { w } = K(D(c)), t0 = w(155) + 0.06, k = lisse(k01(c.T, t0 + 0.25, c.T - c.t + c.d - 0.15)), cam = secoue(vise(mel3([4.3, 1.3, 36.6], [1.2, 8.5, 27], k), mel3([2.3, 1.45, 42], [0, 14.5, 54], k), mel(48, 54, k), 0.5, 0.48), c.T, [t0], 0.14, 0.2); return { cam, cine: { focus: mel(6, 32, k), ouverture: 0.0003 } }; }),
  PL(L, "B2-01", "Encore un corner", 4, 161, (c) => { const p = de(c, "tireur").p; return { cam: vise([mel(20.2, 20.7, c.p), mel(2.5, 2.3, c.p), mel(38.2, 38.6, c.p)], [p[0] - 0.3, 1.65, p[2]], 42, 0.5, 0.47), cine: { focus: 5.6, ouverture: 0.0005 } }; }),
  PL(L, "B2-02", "Il monte encore", 4, 164, (c) => { const { w } = K(D(c)), k = lisse(c.p), t0 = w(170) + 0.02, cam = secoue(vise([mel(-0.3, 0.35, k), mel(1.9, 2.25, k), 46.0], [0.9, mel(2.45, 2.9, k01(c.T, w(166), w(169))), 35.5], mel(40, 38, k), 0.5, 0.47), c.T, [t0], 0.12, 0.2); return { cam, cine: { focus: 10.5, ouverture: 0.0003 } }; }),

  // ================================================================ SON TRUC
  PL(L, "TRU-01", "Ce soir-là, il le dit", 4, 172, (c) => { const h = tete(c), k = lisse(c.p), cam = vise([mel(0.55, 0.2, k), 2.5, h[2] + mel(3.4, 3.0, k)], [0, h[1] - 0.3, h[2]], 42, 0.5, 0.45); return { cam, cine: flou(cam, h, { ouverture: 0.0007 }) }; }),
  PL(L, "TRU-02", "La tête", 4, 179, (c) => { const h = tete(c), k = lisse(c.p), cam = vise([h[0] + mel(0.9, 0.62, k), h[1] + 0.02, h[2] + mel(2.2, 1.85, k)], [h[0] - 0.02, h[1] - 0.02, h[2]], 40, 0.5, 0.45); return { cam, cine: flou(cam, h) }; }),
  PL(L, "TRU-03", "Là, il l'a réussie", 4, 187, (c) => { const p = ACCOLADE, k = lisse(c.p); return { cam: vise([mel(1.7, 0.7, k), mel(2.45, 2.35, k), p[2] - mel(4.9, 4.2, k)], [mel(0.35, 0.1, k), 2.6, p[2]], 46, 0.5, 0.52), cine: { focus: 5, ouverture: 0.00035 } }; }),

  // ================================================================ CHAMPIONS
  PL(L, "CHA-01", "Petit met le troisième", 4, 194, (c) => { const h = choc3(D(c)), k = lisse(c.p); return { cam: secoue(vise([mel(3.4, 3.1, k), mel(1.5, 1.6, k), 45.9], [mel(-1.0, 0.6, k), mel(1.6, 1.35, k), 36], mel(38, 42, k), 0.5, 0.48), c.T, [h.t], 0.12), cine: { focus: 12, ouverture: 0.0003 } }; }),
  PL(L, "CHA-02", "Trois à zéro", 4, 201, (c) => ({ cam: vise([mel(9.5, 8, c.p), 2.6, -27.5], [mel(1.2, 0.8, c.p), 15.4, -54], 52, 0.5, 0.5), cine: { focus: 34, ouverture: 0.00015 } })),
  PL(L, "CHA-03", "Championne du monde", 4, 204, (c) => { const k = lisse(c.p); return { cam: vise(mel3([-3.4, 2.2, -0.2], [2.4, 3.4, 2.6], k), [0, mel(3.2, 3.5, k), -7.6], mel(50, 52, k), 0.5, 0.5), cine: { focus: 9, ouverture: 0.0002 } }; }),
  PL(L, "CHA-04", "Pour la première fois", 4, 211, (c) => { const h = tete(c), cam = vise([mel(0.9, 0.55, c.p), h[1] - 0.12, h[2] + mel(3.0, 2.7, c.p)], [h[0] + 0.36, h[1] - 0.12, h[2] + 0.2], 42, 0.5, 0.46); return { cam, cine: flou(cam, h, { ouverture: 0.0008 }) }; }),
  PL(L, "CHA-05", "Vingt-trois millions", 4, 216, (c) => { const k = lisse(c.p); return { cam: vise(mel3([1.4, 2.6, 3.2], [1.6, 6.4, 8.3], k), mel3([-1.0, 2.6, -5], [-0.6, 3.6, -5], k), mel(48, 54, k), 0.5, 0.5), cine: { focus: mel(7, 16, k), ouverture: 0.0003 } }; }),

  // ================================================================ LES COPAINS
  PL(L, "COP-01", "Tout en haut", 4, 224, (c) => { const h = tete(c), k = lisse(c.p), cam = vise([mel(1.5, 0.95, k), h[1] + mel(-0.75, 0.12, k), h[2] + mel(3.7, 3.0, k)], [h[0], h[1] - mel(0.0, 0.46, k), h[2] + 0.2], 42, 0.5, 0.47); return { cam, cine: flou(cam, [h[0], h[1], h[2] + 0.4], { ouverture: mel(0.0005, 0.001, k) }) }; }),
  PL(L, "COP-02", "La Coupe des copains", 4, 234, (c) => { const m = coupeReve(D(c), c.T).M.elements, s: V3 = [m[12], m[13] + 0.42, m[14]], cam = vise([s[0] - mel(0.95, 0.6, c.p), s[1] + 0.5, s[2] + mel(2.75, 2.45, c.p)], [s[0], s[1] + 0.34, s[2]], 40, 0.5, 0.47); return { cam, cine: flou(cam, s) }; }),
  PL(L, "COP-03", "À leur Coupe du monde", 4, 238, (c) => { const k = lisse(c.p), p = REVE; return { cam: vise([mel(-1.6, 0.6, k), mel(1.7, 2.1, k), p[2] + mel(5.8, 8.6, k)], [0, mel(1.6, 2.3, k), p[2]], mel(46, 52, k), 0.5, 0.52), cine: { focus: 8, ouverture: 0.0002 } }; }),
  PL(L, "COP-04", "Il les représente", 4, 245, (c) => { const k = lisse(c.p), p = REVE; return { cam: vise([mel(-0.9, 0.2, k), mel(1.9, 1.75, k), p[2] + mel(6.5, 5.7, k)], [mel(0.1, 0.08, k), 1.3, p[2] + 0.3], 42, 0.5, 0.47), cine: { focus: 4.3, ouverture: 0.0006 } }; }),

  // ================================================================ LE BALLON D'OR, 2000
  PL(L, "OR-01", "Le Ballon d'or", 4, 253, (c) => { const k = lisse(c.p); return { cam: vise(mel3([-2.2, 2.6, 5.8], [-0.4, 3.35, 2.7], k), [OR_P[0], mel(2.6, 2.78, k), OR_P[2]], mel(46, 42, k), 0.5, mel(0.5, 0.48, k)), cine: { focus: mel(7, 3.3, k), ouverture: 0.0006 } }; }),
  PL(L, "OR-02", "2000, rebelote", 4, 260, (c) => { const z = de(c, "zidane"), k = lisse(c.p); return { cam: vise([z.p[0] + mel(0.7, 1.7, k), mel(1.2, 1.5, k), z.p[2] + mel(5.2, 4.7, k)], [z.p[0] + 0.35, 2.05, z.p[2]], 46, 0.5, 0.5), cine: { focus: 5.2, ouverture: 0.0003 } }; }),
  PL(L, "OR-03", "Championne d'Europe", 4, 268, (c) => { const k = lisse(jusqua(c, cut(D(c), 5, 0))); return { cam: vise(mel3([1.9, 2.0, -2.0], [-1.0, 2.6, -1.2], k), [0, 3.45, PODIUM[2]], mel(46, 48, k), 0.5, 0.48), cine: { focus: 6.6, ouverture: 0.0003 } }; }),
];

/** Plans livrés : caméra recadrée (cadres.ts). */
export const PLANS = recadrer(ECRITS, CADRES) as PlanLong[];

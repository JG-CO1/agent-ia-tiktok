/** Lieu « glasgow » — les plans : ouverture (scène 0, mots 35 à 48) et chapitre 5 (scène 5). Chaque plan démarre sur un mot. */
import { PL, vise, type PlanLong } from "../../../atelier/longue";
import { recadrer } from "../../../../cadrage";
import type { CtxGen } from "../../../../types";
import { CADRES } from "./cadres";
import type { Donnees } from "../../../atelier/temps";
import { R, point } from "../../commun";
import { BALLE_OR, CAFE, CORPS_OR, MEUBLE, NICHE, SCENE, SOCLE } from "./decor";
import { ARB, FINI, FLAQUE, MAG, OH, PIED, PILE, POD, PRC, RANG, SEAU, TROIS_X, arrets, balleG, coupeMains, gensG, gensScene, montre, ohI, ohT, plouf, signe, tBris, tCloche, uVol, vitre } from "./jeu";
import { K, borne, courbe, flou, k01, lisse, mel, mel3, plus, pt, secoue, type V3 } from "./outils";
import { APP, CONTACT, U_NET } from "./volee";

const L = "glasgow";
const D = (c: CtxGen) => c.data as Donnees;
const de = (c: CtxGen, id: string, T = c.T) => { const a = gensG(D(c), T).find((x) => x.id === id); if (!a) throw new Error(`glasgow : ${id} absent à ${T.toFixed(3)} s`); return a; };
const tete = (c: CtxGen, id = "zidane", T = c.T): V3 => point(de(c, id, T), "tete");
const bal = (c: CtxGen, T = c.T): V3 => balleG(D(c), T)!.p;
/** Avancée 0..1 dans une coupe interne [a, b]. */
const av = (c: CtxGen, a: number, b: number) => borne((c.T - a) / Math.max(0.05, b - a));
const B0 = CONTACT.b;

const ECRITS: PlanLong[] = [
  // ================================================================ OUVERTURE : la volée, vue de sous le ballon
  PL(L, "OUV-G1", "Sous le ballon qui tombe", 0, 35, (c) => { const k = lisse(c.p), b = bal(c), z = de(c, "zidane").p, pos: V3 = [mel(3.3, 2.5, k), mel(0.3, 0.45, k), mel(32.2, 30.9, k)], dist = Math.hypot(pos[0] - z[0], pos[2] - z[2]), H = b[1] + 0.55; return { cam: vise(pos, [mel(z[0], b[0], 0.45), H / 2 - 0.05, mel(z[2], b[2], 0.5)], Math.min(62, (2 * Math.atan((H * 0.6) / dist) * 180) / Math.PI), 0.5, 0.46), cine: { focus: dist, ouverture: 0.0003 } }; }),
  PL(L, "OUV-G2", "La chaussure monte", 0, 43, (c) => { const k = lisse(c.p), b = bal(c); return { cam: vise([b[0] + mel(-0.5, -0.7, k), b[1] + mel(2.3, 1.9, k), b[2] + mel(1.7, 1.6, k)], [mel(0.95, 0.85, k), mel(1.9, 1.4, k), 26.0], mel(54, 50, k), 0.5, 0.5), cine: { focus: mel(4.4, 3.2, k), ouverture: 0.0004 } }; }),
  PL(L, "OUV-G3", "Du pied gauche", 0, 46, (c) => { const { w0 } = K(D(c)), h = w0(48) + 0.03, k = lisse(c.p), cam = secoue(vise([mel(5.1, 4.65, k), mel(0.55, 0.75, k), mel(28.9, 28.5, k)], [mel(0.55, 0.6, k), 1.5, B0[2] - 0.05], mel(40, 42, k), 0.5, 0.48), c.T, [h], 0.13, 0.2); return { cam, cine: flou(cam, B0, { ouverture: 0.0007, flou: 0.007 }) }; }),

  // ================================================================ LA COUPE QUI NE VEUT PAS DE LUI
  PL(L, "PER-01", "Une coupe qui veut pas de lui", 5, 0, (c) => { const h = tete(c), k = lisse(c.p); return { cam: vise([mel(-0.25, 0.2, k), 2.72, -2.2], [mel(0, 0.02, k), h[1] - 0.42, h[2]], mel(46, 43, k), 0.5, 0.48), cine: { focus: 3.6, ouverture: 0.0005 } }; }),
  PL(L, "PER-02", "La Ligue des champions", 5, 9, (c) => { const k = lisse(c.p), s: V3 = [0, 1.62, 0.1], cam = vise([mel(-1.35, -0.85, k), mel(1.5, 1.75, k), mel(3.95, 3.65, k)], [mel(0.15, 0.24, k), mel(1.14, 1.08, k), 0], 44, 0.5, 0.5); return { cam, cine: flou(cam, s, { ouverture: 0.0006, flou: 0.007 }) }; }),
  PL(L, "PER-03", "1997", 5, 13, (c) => { const p = de(c, "zidane").p, V = vitre(D(c), c.T).z, k = lisse(c.p); return { cam: vise([mel(2.35, 1.9, k), mel(1.75, 2.0, k), p[2] + mel(3.4, 4.0, k)], [mel(0.1, 0.12, k), mel(2.1, 2.5, k), mel(0.3, V, 0.55) - 0.6], mel(50, 47, k), 0.46, 0.5), cine: { focus: mel(5, 9, k), ouverture: 0.0003 } }; }),
  PL(L, "PER-04", "1998", 5, 18, (c) => { const V = vitre(D(c), c.T).z, h = tete(c), k = k01(c.T, K(D(c)).w(20), c.T - c.t + c.d); return { cam: vise([mel(-0.3, 0.25, lisse(c.p)), 2.74, V - 2.25], [0, mel(h[1] - 0.35, 2.55, k), h[2]], mel(45, 50, k), 0.5, mel(0.48, 0.52, k)), cine: { focus: mel(3.7, 16, k), ouverture: mel(0.0005, 0.00025, k) } }; }),
  PL(L, "PER-05", "Deux fois de suite", 5, 23, (c) => { const h = tete(c), k = lisse(c.p), cam = vise([h[0] + mel(0.75, 0.5, k), h[1] - 0.12, h[2] - mel(2.6, 2.15, k)], [h[0], h[1] - 0.06, h[2]], 40, 0.5, 0.45); return { cam, cine: flou(cam, h) }; }),

  // ================================================================ MADRID, 2001
  PL(L, "MAD-01", "Il signe", 5, 28, (c) => { const s = signe(D(c), c.T), k = lisse(c.p), cam = vise([mel(1.05, 0.7, k), mel(2.0, 2.15, k), mel(2.55, 2.15, k)], [mel(-0.35, -0.15, k), mel(1.62, 1.85, k), mel(-0.1, -0.5, k)], mel(42, 44, k), 0.5, 0.5); return { cam, cine: flou(cam, s.pointe, { ouverture: 0.0005, flou: 0.007 }) }; }),
  PL(L, "MAD-02", "Le numéro cinq", 5, 34, (c) => { const p = de(c, "zidane").p; return { cam: vise([mel(1.35, 1.0, c.p), mel(1.35, 1.5, c.p), p[2] - mel(3.7, 3.2, c.p)], [mel(0.1, 0.05, c.p), 1.95, p[2]], 46, 0.5, 0.49), cine: { focus: 3.7, ouverture: 0.0005 } }; }),
  PL(L, "MAD-03", "Le prix : la pile qui monte", 5, 36, (c) => ({ cam: vise([0.25, 1.15, 7.4], [0.35, 2.35, 0], 50, 0.5, 0.52), cine: { focus: 7.4, ouverture: 0.00025 } })),
  PL(L, "MAD-04", "Le jour où il arrive", 5, 51, (c) => { const h = tete(c), k = lisse(c.p); return { cam: vise([mel(0.75, -0.45, k), mel(1.5, 1.85, k), h[2] + mel(4.6, 3.7, k)], [h[0], h[1] - 0.4, h[2]], mel(48, 44, k), 0.5, 0.47), cine: { focus: 4.2, ouverture: 0.0005 } }; }),
  PL(L, "MAD-05", "Un truc tout simple", 5, 57, (c) => { const h = tete(c), k = lisse(c.p), cam = vise([mel(0.85, 0.5, k), mel(2.55, 2.45, k), h[2] + mel(2.75, 2.3, k)], [h[0] + 0.02, h[1] - 0.17, h[2]], 40, 0.5, 0.45); return { cam, cine: flou(cam, h, { ouverture: 0.0008, flou: 0.008 }) }; }),
  PL(L, "MAD-06", "La vitrine aux coupes", 5, 63, (c) => { const k = lisse(c.p); return { cam: vise([mel(-8.2, -1.5, k), mel(2.7, 2.15, k), mel(4.0, 7.9, k)], [mel(-6.0, 0.35, k), mel(2.5, 1.95, k), mel(-0.4, 0.6, k)], mel(46, 42, k), 0.5, 0.49), cine: { focus: mel(4.8, 7.4, k), ouverture: 0.0004 } }; }),
  PL(L, "MAD-07", "Ici", 5, 71, (c) => { // de côté, entier, la main qui part ; puis de l'intérieur de la niche
    const { w } = K(D(c)), h = tete(c), x = 0.55; if (c.t < x) { const k = lisse(c.t / x); return { cam: vise([mel(5.5, 5.1, k), mel(1.75, 1.85, k), mel(2.9, 2.6, k)], [0.2, 1.62, 0.75], 40, 0.5, 0.48), cine: { focus: 5.7, ouverture: 0.0004 } }; }
    const k = lisse((c.t - x) / Math.max(0.1, c.d - x)), cam = secoue(vise([mel(-0.62, -0.42, k), mel(2.35, 2.42, k), -1.02], [mel(0.16, 0.12, k), mel(1.9, 1.94, k), 0.55], mel(70, 66, k), 0.5, 0.49), c.T, [w(76) + 0.03], 0.02, 0.1); return { cam, cine: flou(cam, h, { ouverture: 0.0006, flou: 0.007 }) };
  }),

  // ================================================================ GLASGOW
  PL(L, "GLA-01", "15 mai 2002, Glasgow", 5, 77, (c) => { const k = lisse(k01(c.p, -0.12, 1.02)); return { cam: vise(courbe([[-150, 74, -168], [-88, 60, -118], [-30, 44, -62], [-5, 23, 5]], k), courbe([[30, 8, 10], [10, 6, 0], [0, 6, 14], [0, 16.5, 57]], k), mel(50, 54, k), 0.5, 0.5), cine: { focus: mel(200, 70, k), ouverture: 0.00004 } }; }),
  PL(L, "GLA-02", "On y est", 5, 83, (c) => { const cam = secoue(vise([FLAQUE[0] + mel(1.5, 1.25, c.p), 0.26, FLAQUE[2] + mel(2.9, 2.7, c.p)], [FLAQUE[0] - 0.05, 0.5, FLAQUE[2] + 0.1], 40, 0.5, 0.5), c.T, [plouf(D(c))], 0.05, 0.12); return { cam, cine: flou(cam, FLAQUE, { ouverture: 0.0007 }) }; }),
  PL(L, "GLA-03", "La finale", 5, 86, (c) => { const cam = vise([mel(0.65, 0.2, c.p), mel(1.35, 1.6, c.p), -8 + mel(4.7, 4.0, c.p)], [0, mel(2.0, 1.95, c.p), -8], 44, 0.5, 0.48); return { cam, cine: flou(cam, [0, 1.7, -8], { ouverture: 0.0006, flou: 0.007 }) }; }),
  PL(L, "GLA-04", "Blancs contre rouges", 5, 88, (c) => { const x = mel(-5.0, 4.6, 0.5 * c.p + 0.5 * lisse(c.p)); return { cam: vise([x - 1.6, 1.05, RANG.z + 7.4], [x + 0.3, 1.55, RANG.z], 40, 0.5, 0.47), cine: { focus: 7.4, ouverture: 0.0004 } }; }),
  PL(L, "GLA-05", "Un partout", 5, 92, (c) => ({ cam: vise([mel(4.2, 3.6, c.p), 0.7, 17], [mel(0.6, 0.3, c.p), 16.6, 57], 46, 0.5, 0.45), cine: { focus: 44, ouverture: 0.00012 } })),
  PL(L, "GLA-06", "La montre de l'arbitre", 5, 94, (c) => { const W = montre(D(c), c.T).W, k = lisse(k01(c.p, 0.1, 0.9)), cam = vise([ARB[0] + mel(1.7, 1.1, k), mel(2.6, 2.45, k), ARB[2] + mel(3.3, 2.75, k)], [mel(ARB[0] + 0.12, W[0], 0.35 * k), mel(2.02, 2.0, k), ARB[2] + 0.4], mel(44, 38, k), 0.5, 0.48); return { cam, cine: flou(cam, W, { ouverture: 0.0006, flou: 0.008 }) }; }),
  PL(L, "GLA-07", "Sur la gauche, Roberto Carlos", 5, 104, (c) => { const p = de(c, "carlos").p, k = lisse(c.p); return { cam: vise([mel(21.6, 21.0, k), mel(0.55, 0.9, k), p[2] + mel(5.6, 4.6, k)], [p[0] - 0.7, 1.5, p[2] + 0.3], mel(47, 44, k), 0.5, 0.49), cine: { focus: 5.6, ouverture: 0.0005 } }; }),

  // ================================================================ LA CLOCHE
  PL(L, "CLO-01", "Un ballon trop bizarre", 5, 109, (c) => { const t0 = tCloche(D(c)), b = bal(c), h = tete(c, "carlos"), k = lisse(k01(c.T, t0 + 0.04, t0 + 0.7)), s = mel3([PRC[0] + 0.1, 1.35, PRC[2] + 0.4], [mel(h[0], b[0], 0.5), mel(h[1], b[1], 0.46), mel(h[2], b[2], 0.5)], k); return { cam: secoue(vise([mel(16.7, 16.4, k), mel(0.5, 0.35, k), mel(31.4, 32.6, k)], s, mel(46, 62, k), 0.5, 0.5), c.T, [t0], 0.08, 0.15), cine: { focus: 5.4, ouverture: 0.0003 } }; }),
  PL(L, "CLO-02", "Une cloche", 5, 114, (c) => ({ cam: vise([mel(-1.5, 0.3, c.p), 2.7, 22.0], [mel(-0.5, 0.1, c.p), 2.15, 16.6], 43, 0.5, 0.47), cine: { focus: 5.4, ouverture: 0.0005 } })),
  PL(L, "CLO-03", "Et elle monte", 5, 116, (c) => { const b = bal(c); return { cam: vise([b[0] + 3.1, b[1] + mel(1.9, 1.5, c.p), b[2] + 1.7], [b[0] - 0.9, b[1] - 0.75, b[2] - 0.35], 54, 0.5, 0.52), cine: { focus: 4.2, ouverture: 0.0002 } }; }),
  PL(L, "CLO-04", "Et elle monte", 5, 119, (c) => { const b = bal(c), k = lisse(c.p); return { cam: vise([b[0] + mel(2.6, 3.4, k), b[1] + mel(0.4, 1.9, k), b[2] + mel(2.2, 2.7, k)], [b[0] - 1.0, b[1] - mel(0.4, 1.2, k), b[2] - 0.8], mel(58, 62, k), 0.5, mel(0.5, 0.46, k)), cine: { focus: 4.2, ouverture: 0.00016 } }; }),
  PL(L, "CLO-05", "Devant la lune", 5, 122, (c) => { const k = 1 - (1 - c.p) ** 2; return { cam: { pos: [0, 250, 372], look: [0, 250 - mel(1.1, 0.95, k), 362], fov: 52 }, cine: { focus: 4.8, ouverture: 0.00012 } }; }),
  PL(L, "CLO-06", "En dessous, Zidane", 5, 125, (c) => { const k = 1 - (1 - c.p) ** 2.4, h = tete(c); return { cam: vise(mel3([7, 76, 47], [1.35, 5.1, 30.2], k), mel3([2, 0, 24], [h[0], h[1] - 0.55, h[2]], Math.min(1, k * 1.15)), mel(52, 44, k), 0.5, 0.48), cine: { focus: mel(80, 4.8, k), ouverture: mel(0.00005, 0.0005, k) } }; }),
  PL(L, "CLO-07", "Il la regarde", 5, 130, (c) => { const z = de(c, "zidane"), k = lisse(c.p), q = z.sq.tete, cam = vise(pt(q, [mel(0.62, 0.34, k), mel(0.62, 0.52, k), mel(2.05, 1.45, k)]), pt(q, [0, 0.42, 0.2]), mel(37, 35, k), 0.5, 0.42); return { cam, cine: flou(cam, pt(q, [0.1, 0.45, 0.42]), { ouverture: 0.0011, flou: 0.01 }) }; }),
  PL(L, "CLO-08", "Il attend", 5, 133, (c) => { const k = lisse(c.p); return { cam: vise([0, 0.05, mel(5.4, 2.55, k)], [0, mel(0.18, 0.02, k), 0], 42, 0.5, 0.5), cine: { focus: mel(5.3, 2.4, k), ouverture: 0.0004 } }; }),

  // ================================================================ LA VOLÉE, VUE DE QUATRE CÔTÉS
  PL(L, "VOL-01", "Et elle tombe", 5, 135, (c) => { const b = bal(c), k = lisse(c.p), h = tete(c); return { cam: vise([b[0] + mel(1.5, 1.0, k), b[1] + mel(2.2, 0.5, k), b[2] + mel(2.2, 3.6, k)], mel3([b[0] - 0.7, b[1] - 1.4, b[2] - 0.1], [(b[0] + h[0]) / 2, (b[1] + h[1]) / 2 - 0.1, h[2]], k), mel(58, 52, k), 0.5, 0.48), cine: { focus: mel(3, 4, k), ouverture: 0.0003 } }; }),
  PL(L, "VOL-02", "Sur son pied gauche", 5, 139, (c) => { const k = lisse(c.p), f = point(de(c, "zidane"), "piedG"); return { cam: vise([mel(4.0, 3.5, k), mel(0.28, 0.42, k), mel(26.9, 26.6, k)], [mel(f[0], 0.35, 0.6), mel(1.5, 1.62, k), 26.0], mel(52, 49, k), 0.5, 0.49), cine: { focus: 3.7, ouverture: 0.0006, flou: 0.006 } }; }),
  PL(L, "VOL-03", "Le mauvais", 5, 143, (c) => { const k = lisse(c.p); return { cam: vise([mel(-2.1, -0.6, k), mel(1.15, 1.35, k), mel(22.4, 22.2, k)], [mel(0.35, 0.6, k), mel(1.65, 1.6, k), 26.6], mel(48, 46, k), 0.5, 0.49), cine: { focus: 4.5, ouverture: 0.0005, flou: 0.006 } }; }),
  PL(L, "VOL-04", "Volée", 5, 145, (c) => { const { w } = K(D(c)), t1 = w(145) + 0.32, h = tete(c); if (c.T < t1) { const k = av(c, c.T - c.t, t1), cam = secoue(vise([B0[0] + mel(2.35, 2.2, k), mel(0.5, 0.56, k), B0[2] + mel(2.35, 2.2, k)], [B0[0] - 0.42, 1.5, B0[2] - 0.05], 49, 0.5, 0.485), c.T, [w(145) + 0.07], 0.05, 0.14); return { cam, cine: flou(cam, B0, { ouverture: 0.0008, flou: 0.008 }) }; } const k = lisse(av(c, t1, c.T - c.t + c.d)), cam = vise([mel(-1.15, -0.75, k), mel(0.8, 0.95, k), mel(30.4, 30.0, k)], [mel(0.35, 0.3, k), 1.5, 26.5], mel(50, 48, k), 0.5, 0.485); return { cam, cine: { focus: 3.9, ouverture: 0.0004 } }; }),
  PL(L, "VOL-05", "En pleine lucarne", 5, 146, (c) => { const { w } = K(D(c)), h = w(148) + 0.08, u = uVol(D(c), c.T), b = bal(c), q = borne(u / U_NET), k = lisse(k01(c.T, h + 0.05, h + 0.75)); const suit: V3 = [mel(B0[0] - 0.5, 3.0, q), mel(B0[1] + 0.25, 2.75, q), mel(B0[2] - 2.6, 37.0, q)], fin: V3 = [2.35, 2.55, 36.6]; return { cam: secoue(vise(mel3(suit, fin, k), mel3([mel(b[0], 4.0, 0.35), mel(b[1], 3.3, 0.3), b[2] + 1.5], [3.35, 2.95, 41.4], Math.min(1, q * 0.6 + k)), mel(50, 46, q), 0.5, 0.48), c.T, [h], 0.16, 0.22), cine: { focus: mel(3, 5, q), ouverture: 0.0003 } }; }),
  PL(L, "VOL-06", "Oh là là : trois visages", 5, 150, (c) => { const d = D(c), i = ohI(d, c.T), Q = ohT(d), q = OH[i], h = tete(c, q.id), k = 1 - (1 - av(c, Q[i], i < 2 ? Q[i + 1] : c.T - c.t + c.d)) ** 2, a = q.ry + [0.32, -0.3, 0.26][i], r = mel(2.7, i === 2 ? 1.95 : 2.35, k), cam = vise([h[0] + Math.sin(a) * r, h[1] + [-0.3, 0.05, -0.15][i], h[2] + Math.cos(a) * r], [h[0], h[1] - 0.05, h[2]], 40, 0.5, 0.46); return { cam, cine: flou(cam, h) }; }),
  PL(L, "VOL-09", "Deux à un", 5, 153, (c) => { const p = de(c, "zidane").p; return { cam: vise([p[0] + mel(2.3, 2.0, c.p), mel(0.9, 0.95, c.p), p[2] + mel(7.6, 7.0, c.p)], [p[0], 1.5, p[2]], 43, 0.32, 0.56), cine: { focus: 7.4, ouverture: 0.00012 } }; }),

  // ================================================================ CASILLAS
  PL(L, "CAS-01", "Les Allemands poussent", 5, 156, (c) => { const p = de(c, "casillas").p, k = lisse(c.p); return { cam: vise([mel(2.9, 2.45, k), mel(2.5, 2.2, k), p[2] + mel(3.2, 2.9, k)], [mel(-0.9, -0.5, k), 1.5, 26], mel(48, 46, k), 0.5, 0.47), cine: { focus: mel(9, 7, k), ouverture: 0.0003 } }; }),
  PL(L, "CAS-02", "Mais Casillas", 5, 162, (c) => { const S = arrets(D(c)); return { cam: secoue(vise([mel(-1.4, -1.9, c.p), mel(0.65, 0.75, c.p), mel(34.6, 34.9, c.p)], [mel(-1.8, -3.3, lisse(c.p)), 1.55, 38.4], 52, 0.5, 0.49), c.T, [S.s1], 0.1, 0.14), cine: { focus: 4, ouverture: 0.0004 } }; }),
  PL(L, "CAS-03", "Le gardien, il arrête tout", 5, 164, (c) => {
    const S = arrets(D(c)), x = K(D(c)).c(166), h = tete(c, "casillas");
    if (c.T < x) { const k = av(c, c.T - c.t, x); return { cam: secoue(vise([mel(3.6, 3.9, k), mel(1.0, 1.15, k), 43.4], [mel(1.9, 2.7, lisse(k)), 1.85, 38.2], 52, 0.5, 0.48), c.T, [S.s2], 0.1, 0.14), cine: { focus: 5, ouverture: 0.0003 } }; }
    const k = lisse(k01(c.T, S.s3 + 0.2, S.s3 + 0.7)); return { cam: secoue(vise(mel3([1.5, 0.75, 34.2], [0.85, 1.95, 34.7], k), mel3([0.35, h[1] + 0.35, 37.6], [0.3, 2.0, 37.5], k), mel(54, 44, k), 0.5, mel(0.47, 0.46, k)), c.T, [S.s3], 0.08, 0.14), cine: { focus: mel(3.7, 3.0, k), ouverture: 0.0005 } };
  }),
  PL(L, "CAS-05", "C'est fini", 5, 169, (c) => { const a = mel(0.95, 0.6, c.p), r = mel(5.6, 5.0, c.p); return { cam: vise([FINI[0] + Math.sin(a) * r, mel(0.6, 0.85, c.p), FINI[2] + Math.cos(a) * r], [FINI[0], 1.28, FINI[2]], 43, 0.5, 0.5), cine: { focus: 5.2, ouverture: 0.0004 } }; }),

  // ================================================================ LA COUPE
  PL(L, "GLA-08", "La vitre a disparu", 5, 172, (c) => { const b = tBris(D(c)), k = lisse(c.p); return { cam: secoue(vise([mel(2.0, 1.7, k), mel(2.1, 3.1, k), POD[2] + mel(4.7, 3.9, k)], [mel(0.05, 0, k), mel(1.9, 2.08, k), POD[2] - 0.4], mel(46, 42, k), 0.5, 0.48), c.T, [b], 0.03, 0.12), cine: { focus: 4.2, ouverture: 0.0004 } }; }),
  PL(L, "GLA-09", "Dans ses mains", 5, 179, (c) => { const h = tete(c), k = lisse(c.p), a = mel(0.42, 0.2, k), r = mel(3.5, 2.55, k), s: V3 = [h[0] - mel(0.2, 0.24, k), h[1] - mel(0.3, 0.16, k), h[2] + 0.2], cam = vise([s[0] + Math.sin(a) * r, h[1] + mel(-0.2, -0.05, k), s[2] + Math.cos(a) * r], s, 40, 0.5, 0.46); return { cam, cine: flou(cam, plus(h, [0, 0, 0.42]), { ouverture: 0.0008, flou: 0.009 }) }; }),

  // ================================================================ 2020 : LE PLUS BEAU BUT
  PL(L, "BEA-01", "En 2020, le magazine", 5, 190, (c) => { const k = lisse(c.p); return { cam: vise([mel(0.35, 0.02, k), mel(4.45, 4.05, k), mel(1.62, 1.42, k)], [mel(0.12, -0.08, k), CAFE, mel(0.86, 0.92, k)], mel(46, 47, k), 0.5, 0.42), cine: { focus: mel(3.4, 2.9, k), ouverture: 0.0004 } }; }),
  PL(L, "BEA-02", "Le plus beau but", 5, 196, (c) => { const k = lisse(k01(c.p, 0.3, 1)); return { cam: vise([mel(0.02, 0.62, k), mel(4.5, 3.4, k), mel(1.5, 1.2, k)], [mel(-0.02, 0.64, k), CAFE, mel(0.78, 0.74, k)], mel(49, 46, k), 0.5, 0.42), cine: { focus: mel(3.3, 2.3, k), ouverture: 0.0004 } }; }),
  PL(L, "BEA-03", "C'est lequel, à ton avis ?", 5, 208, (c) => { const h = tete(c, "lecteur"), k = lisse(c.p), cam = vise([mel(-0.75, -0.35, k), mel(2.25, 2.3, k), h[2] - mel(2.75, 2.25, k)], [h[0], h[1] - 0.14, h[2]], 40, 0.5, 0.45); return { cam, cine: flou(cam, h, { ouverture: 0.0008 }) }; }),
  PL(L, "BEA-04", "C'est celui-là", 5, 214, (c) => { const k = 1 - (1 - c.p) ** 2, a = mel(-0.4, 0.45, k), r = mel(8.0, 7.2, k); return { cam: vise([Math.sin(a) * r, mel(1.7, 2.0, k), Math.cos(a) * r], [0.1, 2.55, 0], mel(45, 43, k), 0.5, 0.45), cine: { focus: 7.2, ouverture: 0.0003 } }; }),
  PL(L, "BEA-05", "Le pied gauche, frère", 5, 216, (c) => { const b = BALLE_OR.b, s: V3 = [0.2, 2.85, 0], k = lisse(c.p), a = mel(1.25, 0.85, k), r = mel(4.3, 3.7, k), cam = vise([s[0] + Math.sin(a) * r, s[1] + mel(-0.75, -0.2, k), s[2] + Math.cos(a) * r], s, mel(48, 50, k), 0.5, 0.48); return { cam, cine: flou(cam, b, { ouverture: 0.0004, flou: 0.006 }) }; }),
  PL(L, "BEA-06", "Le pied gauche", 5, 220, (c) => { const k = lisse(c.p), s: V3 = [PIED[0] + 0.24, mel(0.5, 0.62, k), PIED[2] + 0.42], cam = vise([s[0] - mel(1.5, 1.05, k), mel(0.34, 0.5, k), s[2] + mel(2.5, 2.15, k)], s, 40, 0.5, 0.48); return { cam, cine: flou(cam, [s[0], 0.4, s[2]], { ouverture: 0.0008, flou: 0.009 }) }; }),

  // ================================================================ 2003 : MEILLEUR JOUEUR DU MONDE
  PL(L, "MEI-01", "Et en 2003", 5, 223, (c) => { const k = lisse(c.p); return { cam: vise([mel(-0.9, 0.3, k), SCENE + mel(1.5, 1.75, k), mel(3.4, 2.7, k)], [0.1, SCENE + mel(2.05, 1.95, k), -2.5], mel(46, 42, k), 0.5, 0.47), cine: { focus: 5.6, ouverture: 0.0004 } }; }),
  PL(L, "MEI-02", "Meilleur joueur du monde", 5, 228, (c) => { const k = lisse(c.p); return { cam: vise([mel(0.7, 0.35, k), SCENE + mel(1.7, 1.55, k), mel(1.6, 1.75, k)], [mel(0, -0.1, k), SCENE + mel(1.9, 2.25, k), -2.2], mel(44, 50, k), 0.5, 0.47), cine: { focus: 3.9, ouverture: 0.0004 } }; }),
  PL(L, "MEI-03", "Pour la troisième fois", 5, 233, (c) => { const k = lisse(k01(c.p, 0.1, 0.95)); return { cam: vise(mel3([1.7, 2.45, 2.7], [0.35, 2.4, 3.3], k), mel3([1.05, 1.78, -0.7], [0.45, 1.82, -0.7], k), mel(46, 45, k), 0.5, 0.47), cine: { focus: mel(3.7, 4.4, k), ouverture: 0.0004 } }; }),
];
/** Plans livrés : caméra recadrée (cadres.ts). */
export const PLANS = recadrer(ECRITS, CADRES) as PlanLong[];
void R; void APP; void NICHE; void MEUBLE; void SOCLE; void PILE; void SEAU; void TROIS_X; void MAG; void coupeMains; void gensScene;

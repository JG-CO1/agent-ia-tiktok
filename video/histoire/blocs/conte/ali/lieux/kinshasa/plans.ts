/** Lieu « kinshasa » — les plans : ouverture à froid (scène 0) et chapitre 5 (scène 5). */
import type { Cam } from "../../../../maths";
import { PL, vise } from "../../../atelier/longue";
import type { CtxGen } from "../../../../types";
import type { Donnees } from "../../../atelier/temps";
import { PI, k01, lisse, mel, type V3 } from "../../../fleurs/poses";
import { teteDe, gantDe, mel3 } from "./boxe";
import { gensBase, gensManille, K, listeCorde, souvenir, tKO, tauOuv } from "./scene";

const L = "kinshasa";
const D = (c: CtxGen) => c.data as Donnees;
/** Secousse brève, amortie, après chaque instant de `t`. */
const sec = (cam: Cam, T: number, t: number[], a = 0.05, r = 0.16): Cam => {
  let k = 0; for (const q of t) if (T > q && T < q + 1) k = Math.max(k, Math.exp(-(T - q) / r));
  if (k < 0.01) return cam;
  const d: V3 = [a * k * Math.sin(T * 83), a * k * Math.cos(T * 71), a * k * Math.sin(T * 97 + 1)];
  return { ...cam, pos: [cam.pos[0] + d[0] * 0.5, cam.pos[1] + d[1], cam.pos[2] + d[2] * 0.5], look: [cam.look[0] - d[0], cam.look[1] - d[1] * 0.6, cam.look[2] + d[2]] };
};
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const flou = (cam: Cam, s: V3, o: Record<string, number> = {}) => ({ focus: dist(cam.pos, s), ouverture: 0.0011, flou: 0.009, ...o });
const tete = (c: CtxGen, id: string, T = c.T): V3 => teteDe((T > 361 && T < 381.7 ? gensManille(D(c), T) : gensBase(D(c), T)).find((a) => a.id === id)!);
/** Coups de la série des cordes tombant dans le plan. */
const coupsA = (c: CtxGen) => listeCorde(D(c)).filter((x) => x.but !== "vide" && x.but !== "glisse").map((x) => x.t);

export const PLANS = [
  // ================================================================ OUVERTURE À FROID
  PL(L, "OUV-01", "Le gant part", 0, 0, (c) => {
    const k = lisse(c.p), cam = sec(vise(mel3([-0.92, 2.78, 1.72], [-1.3, 2.9, 1.95], k), mel3([-3.2, 3.2, 0], [-3.35, 3.05, 0], k), mel(50, 46, k), mel(0.5, 0.47, k), 0.45), tauOuv(c.T), [0.95, 1.72], 0.09);
    return { cam, cine: { focus: 2.7, ouverture: 0.0005, flou: 0.005} };
  }),
  PL(L, "OUV-02", "Taper dessus", 0, 4, (c) => ({ cam: sec(vise([mel(-2.7, -2.5, c.p), 1.7, 3.5], [-2.5, 2.95, 0], 58, 0.5, 0.46), c.T, [2.38, 2.86, 3.2], 0.08), cine: { focus: 3 } })),
  PL(L, "OUV-03", "Exprès", 0, 6, (c) => { const h = tete(c, "ali"), cam = sec(vise([mel(-2.3, -2.42, c.p), 3.25, 1.05], [h[0] + 0.3, h[1] + 0.1, h[2]], 36, 0.5, 0.4), c.T, [3.86], 0.03); return { cam, cine: flou(cam, h, { expo: 1.05 }) }; }),
  PL(L, "OUV-04", "Le champion du monde", 0, 7, (c) => { const h = tete(c, "foreman"), cam = sec(vise([mel(-3.45, -3.2, c.p), mel(3.2, 3.35, c.p), mel(-1.75, -1.45, c.p)], [-1.75, 3.35, 0], 52, 0.52, 0.43), c.T, [5.0, 5.75], 0.05); return { cam, cine: { focus: dist(cam.pos, h), ouverture: 0.0004 } }; }),
  PL(L, "OUV-05", "Plus jeune, plus massif", 0, 15, (c) => ({ cam: sec(vise(mel3([1.75, 1.75, 1.7], [0.85, 2.15, 3.1], lisse(c.p)), [-1.9, 2.95, 0], 48, 0.5, 0.46), c.T, [6.95, 7.5, 8.25, 8.75], 0.05), cine: { focus: 3.3 } })),
  PL(L, "OUV-06", "Enfoncé dans les cordes", 0, 21, (c) => ({ cam: vise(mel3([5.6, 5.2, 8.6], [2.9, 6.1, 8.9], c.p), [-1.5, 2.6, 0], 42, 0.5, 0.5), cine: { focus: 11 } })),
  PL(L, "OUV-07", "Il attend", 0, 28, (c) => { const h = tete(c, "ali"), cam = sec(vise(mel3([-1.75, 2.75, 2.35], [-2.2, 3.0, 1.75], lisse(c.p)), [h[0] + 0.25, h[1] - 0.15, h[2]], 40, mel(0.44, 0.5, c.p), 0.42), c.T, [11.85, 12.5], 0.03); return { cam, cine: flou(cam, h, { ouverture: 0.0007 }) }; }),
  PL(L, "OUV-08", "Muhammad Ali", 0, 36, (c) => { const h = tete(c, "ali"), cam = vise([mel(-1.75, -2.0, lisse(c.p)), mel(3.0, 3.06, c.p), mel(0.55, 0.42, c.p)], [h[0] + 0.1, h[1] - 0.06, h[2]], 38, 0.5, 0.43); return { cam, cine: flou(cam, [h[0] + 0.35, h[1], h[2]], { expo: 1.05 }) }; }),
  PL(L, "OUV-09", "Les lampes s'éteignent", 0, 41, (c) => ({ cam: vise([mel(0.6, 0.2, c.p), mel(3.9, 4.3, c.p), mel(12.2, 11.4, c.p)], [0, 5.0, 0], 50, 0.5, 0.48), cine: { focus: 11.5 } })),
  PL(L, "OUV-10", "Un vélo volé", 0, 45, (c) => { const k = lisse(Math.min(1, c.p * 1.02)); return { cam: vise(mel3([-3.23, 1.735, 2.97], [-2.52, 2.91, 3.53], k), [0.1, mel(1.75, 1.95, k), 0.1], mel(38, 50, k), 0.5, mel(0.56, 0.54, k)), cine: { focus: mel(4.4, 5.3, k), ouverture: 0.0006 } }; }),

  // ================================================================ KINSHASA
  PL(L, "KIN-01", "30 octobre 1974", 5, 0, (c) => { const k = lisse(c.p); /* départ DEVANT le mur du dernier étage (rayon 30,7) : plus loin, la caméra le traversait */ return { cam: vise(mel3([13, 14.8, 25.6], [7.5, 9.2, 20], k), [0, 4.5, 0], mel(54, 50, k), mel(0.55, 0.52, k), 0.52), cine: { focus: 30, ouverture: 0.0001 } }; }),
  PL(L, "KIN-02", "La banderole", 5, 3, (c) => ({ cam: vise([mel(2.6, 1.2, c.p), mel(3.3, 3.6, c.p), 16.6], [0, 7.4, 7.35], 44, 0.5, 0.42), cine: { focus: 10, ouverture: 0.0004 } })),
  PL(L, "KIN-03", "La fête", 5, 6, (c) => ({ cam: vise([mel(-9.6, -8.6, c.p), 2.35, mel(5.0, 5.5, c.p)], [-8.4, 1.6, 10.3], 50, 0.5, 0.5), cine: { focus: 5 } })),
  PL(L, "KIN-04", "L'entrée", 5, 10, (c) => { const z = mel(13.35, 8.95, c.p) + 4.4; return { cam: vise([mel(3.9, 3.7, c.p), mel(4.3, 3.9, c.p), z], [1.9, 2.9, z - 8.5], 50, 0.5, 0.47), cine: { focus: 5, ouverture: 0.0005 } }; }),
  PL(L, "KIN-04b", "Le tout début", 5, 13, (c) => { const k = lisse(c.p), T = souvenir(D(c), c.T), cam = sec(vise(mel3([-0.92, 2.78, 1.72], [-1.15, 2.86, 1.85], k), mel3([-3.2, 3.2, 0], [-3.3, 3.1, 0], k), mel(50, 47, k), 0.5, 0.45), tauOuv(T), [0.95], 0.09); return { cam, cine: { focus: 2.7, ouverture: 0.0006, sat: 0.7, chaud: -0.08, contraste: 1.1, vignette: 0.5, grain: 0.05 }, fx: { flash: ["#FFF6E4", 0.3 * (1 - k01(c.T - K(D(c)).c(13), 0, 0.3))] } }; }),
  PL(L, "KIN-04c", "On y est", 5, 20, (c) => ({ cam: vise(mel3([-3.9, 3.75, 4.5], [-3.5, 3.6, 3.9], c.p), [-0.35, 3.1, -0.3], 46, 0.5, 0.45), cine: { focus: 5.2, ouverture: 0.0005 } })),
  PL(L, "KIN-05", "George Foreman", 5, 24, (c) => ({ cam: vise(mel3([-1.0, 1.62, 1.9], [-0.7, 1.75, 1.35], lisse(c.p)), [1.1, 3.05, -0.9], 52, 0.5, 0.46), cine: { focus: 3.4, ouverture: 0.0005 } })),
  PL(L, "KIN-06", "Champion du monde", 5, 30, (c) => { const k = lisse(k01(c.p, 0.28, 0.72)), cam = vise(mel3([0.05, 2.25, 0.45], [-0.5, 2.8, 1.1], k), mel3([1.0, 2.35, -0.82], [1.1, 3.52, -0.9], k), mel(40, 41, k), 0.5, 0.45); return { cam, cine: { focus: mel(1.25, 2.0, k), ouverture: 0.0008, flou: 0.007 } }; }),
  PL(L, "KIN-07", "Les poings qui démolissent", 5, 37, (c) => { const t0 = K(D(c)).w(41) + 0.1, f = gensBase(D(c), t0)[0], g = gantDe(f, "g"), h = gantDe(f, "d"), m: V3 = [(g[0] + h[0]) / 2, (g[1] + h[1]) / 2 + 0.12, (g[2] + h[2]) / 2], cam = sec(vise([m[0] - mel(1.35, 1.2, c.p), m[1] - 0.28, m[2] + mel(1.2, 1.05, c.p)], m, 46, 0.5, 0.47), c.T, [t0], 0.12, 0.2); return { cam, cine: flou(cam, m) }; }),
  PL(L, "KIN-08", "Ali, trente-deux ans", 5, 45, (c) => { const h = tete(c, "ali"), cam = vise([mel(-1.05, -1.2, c.p), 3.05, mel(2.75, 2.55, c.p)], [h[0], h[1] - 0.12, h[2]], 40, mel(0.55, 0.5, c.p), 0.43); return { cam, cine: flou(cam, h) }; }),
  PL(L, "KIN-09", "Face à face", 5, 50, (c) => ({ cam: vise([mel(0.8, -0.8, c.p), 2.6, 3.72], [0, 3.0, 0], 56, 0.5, 0.47), cine: { focus: 3.7, ouverture: 0.0006 } })),
  PL(L, "KIN-10", "Il recule tout seul", 5, 59, (c) => ({ cam: vise([mel(1.2, -0.6, c.p), 7.9, mel(2.6, 2.1, c.p)], [mel(-0.2, -1.5, lisse(c.p)), 1.6, 0], 58, 0.5, 0.5), cine: { focus: 6.8 } })),
  PL(L, "KIN-11", "Il s'adosse", 5, 67, (c) => ({ cam: sec(vise(mel3([-0.95, 2.85, 3.35], [-1.6, 3.05, 2.45], lisse(c.p)), [-2.8, 3.05, 0], 48, 0.5, 0.44), c.T, [K(D(c)).w(69)], 0.04), cine: { focus: 3.4, ouverture: 0.0006 } })),
  PL(L, "KIN-12", "Il le laisse taper", 5, 74, (c) => ({ cam: sec(vise([mel(-1.9, -2.15, c.p), mel(3.8, 3.7, c.p), mel(2.9, 2.55, c.p)], [-2.8, 3.12, 0], 52, 0.5, 0.45), c.T, coupsA(c), 0.07), cine: { focus: 3.1 } })),
  PL(L, "KIN-13", "Et taper encore", 5, 79, (c) => ({ cam: sec(vise([mel(-1.75, -2.15, c.p), mel(3.6, 3.75, c.p), mel(-3.1, -2.75, c.p)], [-2.65, 3.05, 0], 54, 0.5, 0.45), c.T, coupsA(c), 0.07), cine: { focus: 3.2, ouverture: 0.0005 } })),
  PL(L, "KIN-14", "Les cordes plient", 5, 84, (c) => { const cam = sec(vise([mel(-5.45, -5.15, c.p), mel(2.9, 3.05, c.p), mel(3.3, 3.0, c.p)], [-3.5, 2.8, 0], 50, 0.5, 0.45), c.T, coupsA(c), 0.05); return { cam, cine: flou(cam, [-4.1, 2.6, 0.3]) }; }),
  PL(L, "KIN-15", "Les coups glissent", 5, 87, (c) => { const cam = sec(vise([mel(-1.75, -1.95, c.p), 3.35, mel(2.35, 2.2, c.p)], [-2.95, 3.1, 0.05], 42, 0.5, 0.46), c.T, coupsA(c), 0.04); return { cam, cine: flou(cam, [-2.95, 3.1, 0.3], { ouverture: 0.0008 }) }; }),
  PL(L, "KIN-16", "Dans tous les sens", 5, 91, (c) => { const a = mel(0.35, 1.45, lisse(c.p)), R = 4.1; return { cam: sec(vise([-2.2 + Math.sin(a) * R, mel(2.2, 3.4, c.p), Math.cos(a) * R], [-2.3, 2.95, 0], 52, 0.5, 0.46), c.T, coupsA(c), 0.08), cine: { focus: 3.8 } }; }),
  PL(L, "KIN-17", "Il observe", 5, 101, (c) => { const h = tete(c, "ali"), cam = sec(vise([mel(-2.15, -2.4, lisse(c.p)), 3.2, -1.25], [h[0] + 0.25, h[1] + 0.02, h[2]], 38, 0.5, 0.42), c.T, coupsA(c), 0.03); return { cam, cine: flou(cam, h) }; }),
  PL(L, "KIN-18", "Le rope-a-dope", 5, 109, (c) => ({ cam: sec(vise([mel(-3.6, -3.9, c.p), 7.6, mel(1.0, 0.6, c.p)], [-3.1, 2.3, 0], 46, 0.5, 0.5), c.T, coupsA(c), 0.05), cine: { focus: 4.2 } })),
  PL(L, "KIN-19", "Huitième round", 5, 111, (c) => { const cam = vise([mel(4.1, 3.9, c.p), 2.6, 10.6], [2.2, 2.75, 5.75], 42, mel(0.62, 0.6, c.p), 0.46); return { cam, cine: { focus: dist(cam.pos, [2.35, 2.6, 5.9]), ouverture: 0.0009, flou: 0.007 } }; }),
  PL(L, "KIN-20", "Il sort des cordes", 5, 113, (c) => { const k = lisse(k01(c.p, 0.2, 1)); return { cam: vise(mel3([-2.75, 2.35, 4.0], [-0.95, 2.45, 4.1], k), mel3([-2.5, 2.95, 0], [-0.85, 2.95, 0.2], k), 52, 0.5, 0.46), cine: { focus: 3.9 } }; }),
  PL(L, "KIN-21", "Gauche", 5, 118, (c) => ({ cam: sec(vise([mel(-1.75, -1.6, c.p), 2.5, -2.6], [-0.7, 3.05, 0.2], 54, 0.5, 0.45), c.T, [K(D(c)).w(119) + 0.2], 0.12), cine: { focus: 2.6 } })),
  PL(L, "KIN-22", "Droite", 5, 121, (c) => { const cam = sec(vise([mel(-1.25, -1.05, c.p), 3.2, mel(2.35, 2.2, c.p)], [-0.15, 3.25, 0.1], 48, 0.5, 0.45), c.T, [tKO(D(c)).droite], 0.16, 0.12); return { cam, cine: flou(cam, [-0.2, 3.1, 0.35], { ouverture: 0.0007 }) }; }),
  PL(L, "KIN-23", "Le géant s'écroule", 5, 124, (c) => ({ cam: vise(mel3([0.4, 1.7, 4.0], [1.15, 1.42, 3.5], lisse(c.p)), mel3([0.1, 3.05, 0.1], [1.2, 2.45, 0], lisse(c.p)), 61, 0.5, 0.42), cine: { focus: 3.7, ouverture: 0.0005, bloom: 0.4 } })),
  PL(L, "KIN-24", "K.O.", 5, 127, (c) => ({ cam: sec(vise([mel(3.35, 3.1, c.p), mel(3.35, 3.7, c.p), mel(3.35, 3.5, c.p)], [0.75, 1.95, -0.1], 58, 0.5, 0.5), c.T, [tKO(D(c)).sol], 0.22, 0.2), cine: { focus: 5.4 } })),
  PL(L, "KIN-25", "Sept ans après", 5, 129, (c) => { const h = tete(c, "ali"), cam = vise([mel(-0.75, -0.9, c.p), 2.75, mel(2.9, 2.6, c.p)], [h[0] + 0.1, h[1] - 0.12, h[2]], 40, 0.38, 0.42); return { cam, cine: flou(cam, h, { ouverture: 0.0007 }) }; }),
  PL(L, "KIN-26", "La couronne", 5, 137, (c) => ({ cam: vise(mel3([-1.3, 2.15, 3.3], [0.9, 1.95, 3.72], lisse(c.p)), mel3([-0.2, 3.5, 0.5], [-0.1, 3.4, 0.3], c.p), mel(54, 66, lisse(c.p)), 0.5, 0.46), cine: { focus: 3.2, seuil: 1.7, bloom: 0.2 } })),

  // ================================================================ MANILLE
  PL(L, "MAN-01", "Aux Philippines", 5, 142, (c) => ({ cam: vise(mel3([9.5, 9.0, 13.5], [6.2, 7.2, 11.2], lisse(c.p)), [0, 4.2, 0], 52, 0.5, 0.52), cine: { focus: 14 } })),
  PL(L, "MAN-02", "Son pire adversaire", 5, 148, (c) => { const cam = vise(mel3([-1.95, 3.0, 3.15], [-1.35, 3.1, 2.9], lisse(c.p)), [0.05, 3.12, 0], 46, 0.5, 0.45); return { cam, cine: { focus: 3.4, ouverture: 0.0008, flou: 0.007 } }; }),
  PL(L, "MAN-03", "Une guerre", 5, 156, (c) => ({ cam: sec(vise([mel(0.9, 1.9, c.p), 1.75, mel(3.6, 3.2, c.p)], [0, 2.95, 0], 54, 0.5, 0.45), c.T, [157, 158, 160].map((k) => K(D(c)).w(k)), 0.1), cine: { focus: 3.7 } })),
  PL(L, "MAN-04", "Quatorze rounds", 5, 161, (c) => ({ cam: vise([mel(0.7, 0.25, c.p), mel(6.4, 6.1, c.p), mel(7.7, 7.2, c.p)], [0, 3.3, 0], 54, 0.5, 0.56), cine: { focus: 9, ouverture: 0.0003 } })),
  PL(L, "MAN-05", "Vidés", 5, 163, (c) => ({ cam: sec(vise(mel3([2.2, 5.6, 3.2], [1.4, 5.0, 3.6], c.p), [0, 2.55, 0], 44, 0.5, 0.46), c.T, [164, 167].map((k) => K(D(c)).w(k)), 0.06), cine: { focus: 4.6 } })),
  PL(L, "MAN-06", "Vraiment vidés", 5, 168, (c) => { const cam = vise([mel(0.25, 0.1, c.p), 2.75, 2.5], [0, 2.95, 0], 42, 0.5, 0.45); return { cam, cine: { focus: 2.2, ouverture: 0.0011, flou: 0.009 } }; }),
  PL(L, "MAN-07", "Stop", 5, 170, (c) => ({ cam: vise(mel3([2.0, 3.15, -0.45], [1.6, 3.1, -0.95], lisse(c.p)), [1.65, 2.78, 2.6], 52, 0.5, 0.45), cine: { focus: 3.6, ouverture: 0.0004 } })),
  PL(L, "MAN-08", "Il ne voyait presque plus", 5, 180, (c) => { const k = 0.5 + 0.5 * Math.sin((c.T - 373.6) * 2.4); return { cam: vise([2.5, mel(3.0, 2.96, c.p), 2.5], [1.2, 3.15, 1.2], 58, 0.5 + 0.02 * Math.sin(c.T * 1.4), 0.46), cine: { focus: 0.35, ouverture: 0.004, flou: mel(0.014, 0.028, k), expo: 1.05 }, fx: { noir: 0.04 + 0.3 * k ** 3, vignette: 0.55 } }; }),
  PL(L, "MAN-09", "Ali gagne", 5, 187, (c) => ({ cam: vise([mel(-0.2, 0.1, c.p), 1.75, mel(-0.7, -0.4, c.p)], [-2.35, 2.75, -2.35], 52, 0.5, 0.44), cine: { focus: 3 } })),
  PL(L, "MAN-10", "Il se rassoit", 5, 190, (c) => ({ cam: vise(mel3([1.6, 5.4, 2.6], [0.6, 4.6, 1.5], lisse(c.p)), [-2.3, 2.2, -2.3], 40, 0.5, 0.48), cine: { focus: 6 } })),
  PL(L, "MAN-11", "Le plus proche de mourir", 5, 201, (c) => { const h = tete(c, "ali"), cam = vise([mel(-1.35, -1.5, c.p), mel(2.3, 2.25, c.p), mel(-1.75, -1.85, c.p)], [h[0], h[1] - 0.12, h[2]], 48, 0.5, 0.45); return { cam, cine: flou(cam, h) }; }),

  // ================================================================ 1978
  PL(L, "SPI-01", "1978", 5, 209, (c) => ({ cam: vise([mel(-2.4, 1.2, lisse(c.p)), 2.15, mel(6.0, 5.2, c.p)], [mel(-0.6, 1.9, lisse(c.p)), 1.75, 0], 44, 0.5, 0.38), cine: { focus: 5.4, ouverture: 0.0006 } })),
  PL(L, "SPI-02", "Il perd son titre", 5, 212, (c) => ({ cam: vise([mel(0.35, 0.15, c.p), 3.5, mel(5.6, 5.3, c.p)], [0, 3.0, 0], 44, 0.5, 0.47), cine: { focus: 5, ouverture: 0.0005 } })),
  PL(L, "SPI-03", "Et le reprend", 5, 219, (c) => ({ cam: vise([mel(0.15, -0.15, c.p), 3.5, mel(5.4, 5.0, c.p)], [0, 3.0, 0], 44, 0.5, 0.47), cine: { focus: 4.7, ouverture: 0.0005 } })),
  PL(L, "SPI-04", "Champion pour la troisième fois", 5, 226, (c) => ({ cam: vise(mel3([-3.6, 2.3, 5.4], [0.5, 2.5, 6.9], lisse(c.p)), [mel(-1.6, 0, lisse(c.p)), 1.85, 0], 44, 0.5, 0.41), cine: { focus: 6 } })),
  PL(L, "SPI-05", "Personne avant lui", 5, 236, (c) => ({ cam: vise(mel3([-0.6, 2.1, 4.1], [0.7, 4.4, 8.4], lisse(c.p)), mel3([0, 3.25, 0.2], [0, 3.4, 0], c.p), mel(50, 48, c.p), 0.5, 0.41), cine: { focus: mel(4.0, 8.1, c.p), bloom: 0.3 } })),
];
void [PI];

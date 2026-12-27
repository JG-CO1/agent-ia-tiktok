/** LE DERNIER PRÉNOM — les plans, dans l'ordre (16:9). Essai du premier combat, 44 s. Personnages entiers par défaut, un gros plan sur quatre au plus. PUR. */
import type { Cam } from "../../maths";
import { PL, vise, type PlanLong } from "../atelier/longue";
import { borne, k01, lisse, mel, pt, type V3 } from "../fleurs/poses";
import { add, av, entre } from "../niveau99/combat";
import { ou } from "../niveau99/persos";
import { vue } from "../niveau99/commun";
import type { CalqueVu } from "./Calque";
import { B, F12, I, M0, OURLET, fige, mael, minuit, xMael, xb } from "./combat1";
import { T_CHUTE, T_SOL, poseChapeau, tremble } from "./combat1-decor";
import { PLANS_DUEL } from "./plans-duel";
import { PLANS_EP1A, PLANS_EP1B } from "./plans-ep1";
import { PLANS_EP2 } from "./plans-ep2";
import { PLANS_ENTRAINEMENT } from "./plans-entrainement";
import { HORLOGE } from "./rue";

type Rg = { flou?: number; vig?: number; sat?: number; expo?: number; tr?: number; calque?: CalqueVu; focus?: number };
type Fn = (T: number, t: number, p: number) => [Cam, V3, Rg?];
/** Un plan à l'instant `t0`. */
const PA = (id: string, titre: string, t0: number, f: Fn): PlanLong => ({ ...PL("rue", id, titre, 0, 0, (c) => { const [cam, s, o = {}] = f(c.T, c.t, c.p), k = tremble(c.T), q = o.tr ?? 1, C: Cam = { ...cam, pos: add(cam.pos as V3, k, 0.55 * q), look: add(cam.look as V3, k, 0.35 * q) }, e = vue(C, s, { flou: o.flou ?? 0.2, vig: o.vig ?? 0.2, sat: o.sat ?? 1.12, expo: o.expo, focus: o.focus }); return { ...e, cine: { ...e.cine, bloom: 0.2, seuil: 1.55 }, ...(o.calque ? { calque: o.calque } : {}) } as never; }), dt: t0 + 0.06, vif: true }) as PlanLong;
const V = (a: V3, b: V3, k: number): V3 => entre(a, b, k), T0 = (T: number): V3 => ou(mael(T), "torse"), TM = (T: number): V3 => ou(minuit(T), "torse");
/** Titre d'un coup : [texte, instant, durée, couleur]. */
const nom = (T: number, txt: string, t0: number, D: number, c: string): CalqueVu | undefined => (T >= t0 && T < t0 + D ? { titre: { txt, k: T - t0, D, c } } : undefined);
const milieu = (T: number): V3 => V(T0(T), TM(T), 0.5);

export const PLANS: PlanLong[] = [
  PA("A1", "Monsieur Minuit n'a pas d'ombre", 0, (T, _t, p) => [vise(V([-0.6, 3.1, 7.0], [-0.1, 2.9, 6.2], lisse(p)), [0.9, 1.45, -1.8], 47, 0.52, 0.5), M0, { flou: 0.25, calque: T > 1.22 ? { carton: { nom: "MONSIEUR MINUIT", sous: "AUCUNE OMBRE", k: T - 1.22, D: I.yeux - 1.22 } } : { regle: "DANS CETTE VILLE, PETITE OMBRE = GROS DANGER" } }]),
  PA("A2", "les yeux de Maël", I.yeux, (_T, _t, p) => [vise(V([-11.4, 1.8, 0.5], [-12.1, 1.8, 0.2], p), [-14.75, 1.98, -1], 30, 0.5, 0.46), [-14.6, 2.3, -1], { flou: 0.6 }]),
  PA("A3", "il court, l'eau s'ouvre", I.court, (T) => { const x = mael(T).p[0]; return [vise([x + 2.4 - 0.9 * k01(T, I.court, 4.6), 1.0, 5.8], [x + 0.7, 1.5, -1], 46, 0.4, 0.5), [x, 1.4, -1], { flou: 0.25 }]; }),
  PA("A4", "un seul doigt", 4.52, (_T, t) => [vise(V([-1.3, 1.1, 6.6], [-0.7, 1.0, 5.9], lisse(t / 1.6)), [0.75, 1.95, -1], 46, 0.5, 0.52), [0.6, 2, -1], { flou: 0.15 }]),
  PA("A5", "du doigt au sourire", 6.0, (T, _t, p) => [vise(V([-0.5, 1.95, 2.5], [-1.1, 1.85, 2.6], p), V([0.75, 2.0, -0.95], [1.75, 3.0, -1], lisse((T - 6.2) / 0.5)), 38, 0.5, 0.48), V([0.6, 2, -0.9], [1.9, 3, -1], lisse((T - 6.2) / 0.5)), { flou: 0.45 }]),
  PA("A6", "douze coups, il ne bouge pas", 7.0, (T) => { const a = mel(0.35, -0.25, lisse((T - 7) / 1.7)); return [vise([1.1 - 7.2 * Math.sin(a), 1.5, -1 + 7.2 * Math.cos(a)], [1.45, 2.0, -1], 44, 0.5, 0.52), [1.4, 2, -1]]; }),
  PA("A7", "les pieds de Minuit", F12[5] - 0.1, (_T, _t, p) => [vise(V([0.3, 0.42, 4.6], [0.7, 0.36, 4.3], p), [1.75, 1.35, -1], 48, 0.5, 0.55), [1.8, 1, -1], { flou: 0.3 }]),
  PA("A8", "le douzième", F12[9] - 0.05, (_T, _t, p) => [vise(V([-2.4, 2.9, 4.6], [-1.9, 2.7, 4.3], p), [1.3, 1.85, -1], 46, 0.5, 0.5), [1.3, 2, -1]]),
  PA("A9", "une seule médaille tinte", I.ting - 0.12, (T, _t, p) => { const q = pt(minuit(T).sq.torse, [0.3, 0.59, 0.4]); return [vise(add(q, V([-1.0, 0.42, 1.5], [-0.85, 0.36, 1.25], p)), q, 27, 0.5, 0.5), q, { flou: 0.7, tr: 0 }]; }),
  PA("A10", "il se penche", 11.0, (_T, _t, p) => [vise(V([-1.6, 1.35, 5.3], [-1.5, 1.4, 4.7], lisse(p)), [1.15, 2.05, -1], 46, 0.5, 0.5), [1.2, 2, -1], { flou: 0.2 }]),
  PA("A11", "une seconde", 11.82, (T, _t, p) => [vise(V([-1.35, 1.75, 3.3], [-1.05, 1.8, 2.7], p), [0.95, 2.5, -1], 40, 0.5, 0.5), [0.8, 2.4, -1], { flou: 0.4, tr: 0, calque: T >= I.page ? { page: { k: T - I.page } } : nom(T, "UNE SECONDE", 11.95, 0.7, "#B48CFF") }]),
  PA("A13", "à travers la laverie", I.vol, (T) => { const x = T0(T)[0]; return [vise([x + 2.6, 1.5, 6.2], [x - 0.3, 2.1, -1], 48, 0.5, 0.52), [x, 2, -1], { flou: 0.15, expo: 1 - 0.52 * k01(T, 13.2, 13.42) /* la laverie toute blanche ne doit pas éblouir */ }]; }),
  PA("A14", "l'arrêt de tram", I.v3 + 0.02, (T) => { const x = T0(T); return [vise([-58.5, 1.15, 2.2], [mel(-46, -52, k01(T, I.tram, I.sol + 0.1)), mel(2, 1.2, k01(T, I.tram, I.sol)), -1.2], 46, 0.5, 0.52), x, { flou: 0.2 }]; }),
  PA("A15", "il glisse dans la mousse", 14.42, (T) => [vise([-54.6, 1.0, 5.2], [mel(-54.4, -56.0, k01(T, 14.42, 15.1)), 1.0, -1], 46, 0.5, 0.55), [-55.6, 0.6, -1]]),
  PA("A16", "il se relève", 15.55, (_T, _t, p) => [vise(V([-52.4, 0.85, 3.8], [-52.9, 0.8, 3.4], p), [-56.3, 1.55, -1], 46, 0.5, 0.5), [-56.4, 1.3, -1]]),
  PA("A17", "il remet sa lettre", 17.05, (_T, _t, p) => [vise(V([-53.0, 2.1, 3.2], [-53.3, 2.1, 2.9], p), [-56.45, 2.3, -1], 42, 0.5, 0.52), [-56.4, 2.4, -1], { flou: 0.35 }]),
  PA("A18", "il repart", 18.05, (T) => { const x = mael(T).p[0]; return [vise([-52.9, 0.8, 3.4], [mel(-56.2, x, k01(T, 18.3, 18.5)), 1.4, -1], 50, 0.5, 0.52), [x, 1.3, -1]]; }),
  PA("A19", "sur le mur", I.rue, (T) => { const m = T0(T); return [vise([m[0] + 3.8, 2.4, -1.4], add(m, [0.7, 0.0, 0]), 52, 0.42, 0.5), m, { flou: 0.2 }]; }),
  PA("A20", "il plonge", 19.55, (T) => { const m = T0(T); return [vise([-3.4, 0.9, 5.4], V(m, [2.0, 2.4, -1], 0.5), 52, 0.5, 0.5), m]; }),
  PA("A21", "uppercut", 20.3, (T) => [vise(V([-1.5, 0.6, 5.4], [-1.3, 0.55, 5.9], k01(T, 20.6, 20.95)), [1.75, mel(2.2, 2.9, k01(T, 20.55, 21)), -1], 52, 0.5, 0.52), [1.5, 2.4, -1], { calque: undefined }]),
  PA("A22", "plus rien ne bouge", 21.05, (_T, _t, p) => [vise(V([2.4, 1.7, 9.4], [2.9, 1.75, 8.7], p), [3.4, 3.1, -1], 48, 0.5, 0.52), [3.4, 2.5, -1], { flou: 0.1 }]),
  PA("A23", "le chapeau", 22.85, (T) => { const c = poseChapeau(T).p; return [vise([1.1, 0.42, 5.2], [mel(c[0], 3.3, 0.5), Math.max(0.85, c[1] * 0.62), 0.3], 40, 0.5, 0.52), V(c, [3.6, 0.3, 1.4], 0.6), { flou: 0.45 }]; }),
  PA("A24", "il ne sourit plus", 24.02, (T, _t, p) => { const h = ou(minuit(T), "tete"); return [vise([4.9 - 0.3 * p, 2.65, 1.7], add(h, [0, -0.1, 0]), 36, 0.5, 0.47), h, { flou: 0.6 }]; }),
  PA("A25", "les douze coups", 24.62, (T, _t, p) => [vise(V([3.6, 1.0, 7.6], [3.8, 0.95, 7.0], p), [4.0, 2.2, -1], 48, 0.5, 0.52), [3.8, 2, -1], { calque: nom(T, "LES DOUZE COUPS", 24.72, 0.62, "#B48CFF") }]),
  PA("B1", "un", 25.12, (T) => { const x = xMael(T); return [vise([4.4 + 0.35 * (x - X), 1.4, 7.4], [mel(4.9, x - 0.6, 0.6), 2.5, -1], 50, 0.5, 0.52), [x, 1.6, -1]]; }),
  PA("B2", "deux", 26.1, (T) => { const x = xMael(T); return [vise([x + 4.4, 1.5, 1.6], [x - 1.1, 2.15, -1.3], 46, 0.46, 0.5), [x, 1.6, -1]]; }),
  PA("B3", "trois", 27.35, (T) => { const x = xMael(T); return [vise([x + 1.0, 0.8, 5.9], [x + 0.1, 2.5, -1.4], 52, 0.5, 0.52), [x - 0.5, 1.8, -1]]; }),
  PA("B4", "quatre", 28.45, (T) => { const x = xMael(T); return [vise([x + 0.4, 3.9, 6.8], [x - 0.6, 2.1, -1], 48, 0.5, 0.5), [x - 0.5, 1.8, -1]]; }),
  PA("B5", "cinq, six, sept", 29.3, (T) => { const x = xMael(T); return [vise([x + 2.8, 1.05, 6.4], [x - 0.3, 2.45, -1.4], 52, 0.5, 0.53), [x - 0.5, 1.8, -1]]; }),
  PA("B8", "huit, neuf, dix, onze", 31.15, (T) => { const x = xMael(T); return [vise([x + 7.6, 3.0, 5.0], [x - 1.8, 1.9, -1.5], 50, 0.47, 0.5), [x - 0.5, 1.6, -1]]; }),
  PA("B11", "sept braises", 32.98, (T, _t, p) => { const q = ou(mael(T), "torse"); return [vise([q[0] - 2.3 + 0.2 * p, 1.75, 3.0 - 0.3 * p], add(q, [-0.1, 0.35, 0]), 46, 0.52, 0.5), q, { flou: 0.4 }]; }),
  PA("B12", "le douzième, au ralenti", 33.62, (T, _t, p) => { const a = mel(0.5, -0.32, lisse(p)), R = mel(7.0, 5.6, p); return [vise([xb(11) - 1.0 + R * Math.sin(a), mel(1.5, 1.2, p), -1 + R * Math.cos(a)], [xb(11) - 1.05, 2.15, -1], 50, 0.5, 0.52), [xb(11) - 1, 1.8, -1], { flou: 0.2 }]; }),
  PA("C1", "l'horloge tombe", B[11] + 0.075, (T) => { const x = T0(T)[0], y = mel(2.6, 4.6, k01(T, 36.1, 36.5)) - 1.9 * k01(T, T_CHUTE + 0.35, T_SOL); return [vise([44.6, 1.05, 8.6], [mel(43.4, 45.2, k01(T, 36.1, 36.7)), y, -2.4], 54, 0.5, 0.52), T < 36.6 ? [x, 1.4, -1] : [HORLOGE[0], 3, -3], { flou: 0.12 }]; }),
  PA("C2", "quarante mètres", 38.0, (T, _t, p) => [vise(V([53.6, 6.0, 6.0], [54.4, 7.8, 6.2], lisse(p)), [34, 0.2, -2.0], 50, 0.5, 0.46), [42, 0.5, -1], { flou: 0.05 }]),
  PA("C3", "il s'en va", 39.72, (T, _t, p) => [vise(V([49.6, 1.1, 5.6], [50.2, 1.0, 5.2], p), [mel(47.6, 48.8, k01(T, 39.9, 41.4)), 1.75, -1.6], 47, 0.5, 0.52), [48.6, 1, -1]]),
  PA("C4", "il ne lâche pas", 41.55, (_T, _t, p) => [vise(V([52.0, 0.8, 1.7], [51.7, 0.78, 1.45], p), [49.45, 1.0, -0.95], 44, 0.5, 0.5), OURLET, { flou: 0.45, tr: 0 }]),
  PA("C5", "le manteau", 42.62, (T, _t, p) => [vise(V([48.4, 0.7, 5.0], [48.7, 0.62, 4.4], lisse(p)), [49.4, 2.0, -1.6], 48, 0.5, 0.52), [49, 1.2, -1.4], { flou: 0.2, vig: mel(0.2, 0.5, k01(T, 43.2, 44)) }]),
  ...PLANS_DUEL,
  ...PLANS_ENTRAINEMENT,
  ...PLANS_EP1A,
  ...PLANS_EP1B,
  ...PLANS_EP2,
];
const X = 5.5; void borne; void av; void milieu; void fige;

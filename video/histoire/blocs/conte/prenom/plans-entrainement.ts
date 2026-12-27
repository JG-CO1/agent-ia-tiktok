/** LE DERNIER PRÉNOM — ESSAI DE L'ENTRAÎNEMENT : les plans (16:9, 22,3 s). Chaque exercice garde le même cadrage pour ses trois essais : on voit le progrès sans qu'on nous l'explique. PUR. */
import type { Cam } from "../../maths";
import { vise, type PlanLong } from "../atelier/longue";
import { borne, k01, lisse, mel, type V3 } from "../fleurs/poses";
import { add, entre } from "../niveau99/combat";
import { ou } from "../niveau99/persos";
import type { CalqueVu } from "./Calque";
import { E, MP, bout, etage, jour, mael, metre } from "./entrainement";
import { TRAIN0, tremble } from "./entrainement-decor";
import { fabrique, metres } from "./plans-duel";

const P = fabrique(TRAIN0, tremble), V = entre;
const J = (T: number, t0: number, m: string, regle?: string): CalqueVu => ({ jour: { n: jour(T), k: T - t0, D: 9, m, ...(regle ? { regle } : {}), ...(T < E.p1 ? { grand: true } : {}) } });
const escalier = (T: number): [Cam, V3] => { const p = mael(T).p, x = Math.max(1.2, p[0]) + 0.35, y = p[1]; return [vise([x + 1.2, y + 1.9, 7.4], [x, y + 1.25, 0], 46, 0.56, 0.52), [p[0], p[1] + 1, 0]]; };
const cit = (p: number): Cam => vise(V([6.5, 1.25, 6.6], [6.6, 1.2, 6.0], p), [6.6, 1.95, -0.6], 50, 0.5, 0.52);
const ecoute = (p: number): Cam => vise(V([0.75, 1.35, 6.2], [0.8, 1.35, 5.8], p), [0.85, 1.55, 0.1], 48, 0.6, 0.52);
const craie = (T: number, t0: number, m: number): [Cam, V3] => { const k = lisse(k01(T, t0, t0 + 0.8)), b = bout(m); return [vise([mel(0.2, 0.6, k) + 0.12 * (b[0] - MP[0]), 3.7, 6.2], [mel(MP[0], b[0], 0.45), 0.85, mel(MP[2], b[2], 0.45)], 48, 0.58, 0.58), add(MP, [0, 1, 0])]; };
export const PLANS_ENTRAINEMENT: PlanLong[] = [
  P("E1", "neuf mètres d'ombre", 0, (T) => { const k = lisse(k01(T, 0.75, 1.9)), a = bout(9); return [vise(V([a[0] - 0.9, 1.15, a[2] + 3.7], [-0.9, 3.1, 8.6], k), V([a[0] - 0.1, 0.6, a[2]], [-0.25, 0.9, -0.2], k), mel(48, 54, k), mel(0.68, 0.58, k), mel(0.54, 0.62, k)), V(a, [0.5, 0.8, 0], k), { flou: 0.12, calque: J(T, T < 1.55 ? 0.05 : 1.55, metres(9).replace("OMBRE", "SON OMBRE"), T < 1.55 ? "DANS CETTE VILLE, PETITE OMBRE = GROS DANGER" : "LA SIENNE FAIT NEUF MÈTRES") }]; }),
  P("E2", "porter : troisième étage", E.p1, (T) => { const [c, s] = T < E.bute ? escalier(T) : (() => { const k = lisse(k01(T, E.bute + 0.2, E.bute + 0.9)), x = mel(3.4, 1.6, k), y = mel(1.55, 0.75, k); return [vise([x + 1.2, y + 1.9, 7.4], [x, y + 1.0, 0], 46, 0.52, 0.52), [x, y, 0]] as [Cam, V3]; })(); return [c, s, { flou: 0.14, calque: J(T, E.p1, `ÉTAGE ${etage(T)}`, "1. PORTER") }]; }),
  P("E3", "porter : septième étage", E.p9, (T, _t, p) => [vise(V([3.3, 2.7, 7.0], [3.2, 2.6, 6.2], p), [2.55, 2.0, 0], 44, 0.5, 0.52), [2.6, 2, 0], { flou: 0.14, calque: J(T, E.p9, `ÉTAGE ${etage(T)}`, "1. PORTER") }]),
  P("E4", "porter : douzième étage, pas une goutte", E.p20, (T) => { const [c, s] = escalier(Math.min(T, E.haut + 0.05)); return [c, s, { flou: 0.14, calque: J(T, E.p20, `ÉTAGE ${etage(T)}`, "1. PORTER") }]; }),
  P("E5", "six mètres", E.m6, (T) => [...craie(T, E.m6, 6), { flou: 0.1, calque: J(T, E.m6, metres(metre(T))) }]),
  P("E6", "frapper : poc", E.f21, (T, _t, p) => [cit(p), [6.6, 1.6, -0.6], { calque: J(T, E.f21, "LA CITERNE", "2. FRAPPER") }]),
  P("E7", "frapper : la tôle se creuse", E.f26, (T, _t, p) => [cit(p), [6.6, 1.6, -0.6], { calque: J(T, E.f26, "LA CITERNE", "2. FRAPPER") }]),
  P("E8", "frapper : l'eau saute", E.f30, (T) => { const k = lisse(k01(T, E.c30 + 0.12, E.c30 + 0.6)); return [T < E.c30 - 0.36 ? vise([7.2, 1.55, 2.5], ou(mael(T), "tete"), 42, 0.4, 0.5) : vise(V([6.3, 0.75, 6.3], [5.6, 0.9, 8.6], k), [mel(6.7, 7.3, k), mel(2.0, 3.1, k), -0.6], mel(52, 56, k), 0.5, 0.52), [6.6, 1.8, -0.6], { flou: T < E.c30 - 0.36 ? 0.45 : 0.14, calque: J(T, E.f30, "LA CITERNE", "2. FRAPPER") }]; }),
  P("E9", "quatre mètres", E.m4, (T) => [...craie(T, E.m4, 4), { flou: 0.1, calque: J(T, E.m4, metres(metre(T))) }]),
  P("E10", "écouter : raté", E.e45, (T, _t, p) => [ecoute(p), [0.6, 1.6, 0.2], { calque: J(T, E.e45, "LES YEUX FERMÉS", "3. ÉCOUTER") }]),
  P("E11", "écouter : une fois sur deux", E.e70, (T, _t, p) => [ecoute(p), [0.6, 1.6, 0.2], { calque: J(T, E.e70, "LES YEUX FERMÉS", "3. ÉCOUTER") }]),
  P("E12", "écouter : il attrape le balai", E.e88, (T) => { const k = lisse(k01(T, E.c88 + 0.25, E.prise + 0.1)); return [vise(V([0.75, 1.35, 6.1], [1.2, 1.15, 4.9], k), V([0.85, 1.6, 0.1], [0.65, 1.7, 0.2], k), 48, 0.6, 0.52), [0.6, 1.6, 0.2], { calque: J(T, E.e88, "LES YEUX FERMÉS", "3. ÉCOUTER") }]; }),
  P("E13", "une assiette", E.fin1, (T) => { const k = lisse(k01(T, E.fin1, E.fin1 + 1.25)), a = bout(8.6); return [vise(V([a[0] - 0.6, 1.5, a[2] + 3.2], [2.0, 2.9, 2.9], k), V([a[0] + 1.2, 0.2, a[2] - 0.8], [2.8, 0.95, -2.5], k), mel(50, 52, k), mel(0.5, 0.62, k), mel(0.52, 0.5, k)), V(a, [2.9, 1, -2.1], k), { flou: 0.12, calque: J(T, E.fin1, T < E.assiette ? "OMBRE : …" : "OMBRE : UNE ASSIETTE", T > E.assiette + 0.12 ? "JOUR 99 : IRIS" : undefined) }]; }),
]; void borne;

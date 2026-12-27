/** LE DERNIER PRÉNOM — épisode 1 : les plans de l'ouverture et de la fin (16:9). Personnages entiers par défaut. PUR. */
import { vise, type PlanLong } from "../atelier/longue";
import { k01, lisse, mel, type V3 } from "../fleurs/poses";
import { add, entre } from "../niveau99/combat";
import { ou } from "../niveau99/persos";
import { D, DEB0, PEL, elma2, presents, tremble } from "./ep1-debut";
import { F, FIN0, HP, presents as gensFin, tremble as trembleFin } from "./ep1-fin";
import { fabrique } from "./plans-duel";

const V = (a: V3, b: V3, k: number): V3 => entre(a, b, k), P = fabrique(DEB0, tremble);
export const PLANS_EP1A: PlanLong[] = [
  P("E1", "tu perds", 0, (T, _t, p) => [vise(V([20.6, 1.0, 5.5], [21.6, 0.85, 5.0], lisse(p)), [22.35, mel(1.7, 1.45, k01(T, 0.9, 1.5)), -1], 47, 0.5, 0.52), [22.2, 1.6, -1], { flou: 0.2 }]),
  P("E2", "on te prend ton prénom", D.r2, (_T, _t, p) => [vise(V([21.7, 1.25, 3.9], [21.9, 1.35, 3.4], lisse(p)), [22.8, 1.75, -1], 47, 0.5, 0.5), [22.9, 2.2, -1], { flou: 0.35 }]),
  P("E3", "plus ton ombre est petite", D.r3, (T, _t, p) => [vise(V([24.0, 5.4, 7.4], [23.6, 4.5, 6.8], lisse(p)), [20.9, 0.95, -0.1], 45, 0.5, 0.52), [21.5, 1, 0], { flou: 0.05, calque: { mesure: { txt: `OMBRE : ${mel(6, 2.6, k01(T, D.petite, D.petite + 0.42)).toFixed(1).replace(".", ",")} M`, k: T - D.r3, D: D.o1 - D.r3 } } }]),
  P("E4", "t'as vu mon ombre ?", D.o1, (T, _t, p) => [vise(V([-12.8, 1.3, 5.2], [-13.0, 1.35, 4.6], lisse(p)), [-13.8, 3.35, -8], 43, 0.5, 0.5), [-14.6, 1.6, -6.2], { flou: 0.05, calque: T > 6.5 ? { carton: { nom: "MAËL", sous: "OMBRE : 9 MÈTRES. LE PLUS FAIBLE DU QUARTIER", droite: true, k: T - 6.5, D: 1.75 } } : undefined }]),
  P("E5", "ben justement", D.o2, (T, _t, p) => [vise(V([-12.2, 1.15, -1.5], [-12.4, 1.15, -1.8], lisse(p)), [-13.6, 1.7, -6.1], 44, 0.5, 0.5), add(PEL, [0, 1.3, 0]), { flou: 0.2, calque: T > 8.5 && T < 10.2 ? { carton: { nom: "ELMA", sous: "SA PETITE SŒUR", droite: true, k: T - 8.5, D: 1.6 } } : undefined }]),
  P("E6", "ting", D.o3, (_T, _t, p) => [vise(V([-10.4, 1.5, -2.6], [-10.9, 1.5, -3.0], lisse(p)), [-14.2, 1.6, -6.2], 42, 0.5, 0.5), [-14.4, 1.7, -6.2], { flou: 0.4, vig: mel(0.2, 0.42, k01(_T, D.ting, 12)) }]),
  P("E7", "Monsieur Minuit n'a pas d'ombre", D.o4, (T, _t, p) => [vise(V([-4.6, 0.62, -2.6], [-3.7, 0.55, -2.4], lisse(p)), [4.0, mel(1.7, 2.0, p), -0.6], 46, 0.5, 0.52), ou(presents(T)[0], "torse"), { flou: 0.2, calque: T > 12.5 && T < 14.8 ? { carton: { nom: "MONSIEUR MINUIT", sous: "AUCUNE OMBRE", k: T - 12.5, D: 2.3 } } : undefined }]),
  P("E8", "il attire son prénom", D.o5, (T, _t, p) => { const e = elma2(T).p, k = k01(T, 15.4, 17.1); return [vise(V([3.5, 1.35, -8.7], [2.9, 1.2, -8.3], lisse(p)), V([-1.6, 1.75, -3.4], [-0.1, 1.75, -3.4], k), mel(60, 50, k), 0.5, 0.5), add(e, [0, 1.2, 0]), { flou: 0.12 }]; }),
];
const R = fabrique(FIN0, trembleFin), qui = (T: number, id: string): V3 => gensFin(T).find((a) => a.id === id)!.p;
export const PLANS_EP1B: PlanLong[] = [
  R("G1", "le gant descend", 0, (_T, _t, p) => [vise(V([47.8, 0.8, 4.7], [48.3, 0.75, 4.3], lisse(p)), [50.0, 1.75, -1.1], 50, 0.5, 0.52), [50, 1.4, -1], { flou: 0.2 }]),
  R("G2", "prends le mien", F.p2, (_T, _t, p) => [vise(V([50.3, 0.75, 4.5], [50.5, 0.7, 4.0], lisse(p)), [50.4, 1.75, -1], 48, 0.5, 0.52), [50.5, 1.4, -1], { flou: 0.2 }]),
  R("G3", "les quatre lettres", F.p3, (_T, _t, p) => [vise(V([50.2, 1.35, 3.5], [50.4, 1.45, 3.1], lisse(p)), [50.95, 1.95, -1], 45, 0.5, 0.5), [50.8, 1.6, -1], { flou: 0.25 }]),
  R("G4", "elle le regarde", F.visage, (_T, _t, p) => [vise(V([51.0, 0.95, 1.5], [50.85, 0.98, 1.25], p), [49.75, 1.12, -1], 42, 0.5, 0.5), [50.2, 1.4, -1], { flou: 0.5, tr: 0 }]),
  R("G5", "cent jours", F.p4, (_T, _t, p) => [vise(V([50.9, 0.8, 2.6], [50.8, 0.75, 2.9], p), [51.7, 2.2, -1.1], 47, 0.5, 0.5), [51.8, 2.6, -1.1], { flou: 0.45 }]),
  R("G6", "100", F.p5, (_T, _t, p) => [vise(V([37.9, 2.1, 4.2], [38.7, 2.0, 3.8], lisse(p)), [46.4, 4.1, -4.0], 54, 0.5, 0.5), HP, { flou: 0.08 }]),
  R("G7", "j'arrive, Elma", F.p6, (_T, _t, p) => [vise(V([52.9, 0.75, -2.1], [52.4, 0.72, -2.0], lisse(p)), [49.0, 1.1, -0.9], 42, 0.5, 0.52), [48.9, 1.1, -1], { flou: 0.4 }]),
  R("G8", "l'oiseau dans son dos", F.p7, (T, _t, p) => { const e = qui(T, "elma"); return [vise([e[0] - mel(2.6, 2.25, p), 1.0, e[2] + 1.2], [e[0] + 0.1, 0.98, e[2]], 38, 0.42, 0.5), [e[0], 0.8, e[2]], { flou: 0.5 }]; }),
  R("G9", "un bol", F.p8, (_T, _t, p) => [vise(V([49.4, 0.6, 3.2], [49.5, 0.65, 3.0], p), [49.7, 0.85, -0.6], 44, 0.5, 0.52), [49.7, 0.3, -0.3], { flou: 0.45 }]),
  R("G10", "t'as mangé ?", F.p9, (_T, _t, p) => [vise(V([47.6, 0.8, 4.5], [47.8, 0.8, 4.2], p), [49.8, 1.6, -0.6], 46, 0.5, 0.52), [50.4, 1.6, -0.3], { flou: 0.2 }]),
  R("G11", "99", F.p10, (_T, _t, p) => [vise(V([49.9, 0.9, 5.4], [49.6, 0.85, 5.0], lisse(p)), [47.4, 3.1, -3.0], 51, 0.5, 0.52), [48.4, 1.2, -1], { flou: 0.06 }]),
];

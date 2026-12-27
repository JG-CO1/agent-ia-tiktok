/** LE DERNIER PRÉNOM — ÉPISODE 2 : les plans du module (16:9). Personnages entiers, un gros plan sur quatre au plus. PUR. */
import { vise, type PlanLong } from "../atelier/longue";
import { borne, k01, lisse, mel, type V3 } from "../fleurs/poses";
import { add, entre } from "../niveau99/combat";
import { ou } from "../niveau99/persos";
import type { CalqueVu } from "./Calque";
import * as DU from "./duel";
import { CHEVILLE, EP2, S, TR4, X, duelT, iris, mael, tremble } from "./ep2";
import { fabrique, metres } from "./plans-duel";

const P = fabrique(EP2, tremble), V = entre, carton = (T: number, t0: number, D: number, nom: string, sous: string): CalqueVu | undefined => (T >= t0 && T < t0 + D ? { carton: { nom, sous, k: T - t0, D } } : undefined);
const J = (T: number, t0: number, D: number, n: number, m: number): CalqueVu | undefined => (T >= t0 && T < t0 + D ? { jour: { n, k: T - t0, D, m: metres(m) } } : undefined);
export const PLANS_EP2: PlanLong[] = [
  P("H1", "99 sur la tour", 0, (_T, _t, p) => [vise(V([-4.6, 5.2, 7.5], [-5.4, 4.0, 6.6], lisse(p)), V([-3.2, 17.5, -39], [-4.6, 12.0, -39], lisse(p)), 40, 0.5, 0.45), [-3, 20, -39], { flou: 0.05 }]),
  P("H2", "la porte", S.porte, (T, _t, p) => [vise(V([-8.5, 1.35, 5.2], [-8.7, 1.3, 4.7], p), [mel(-10.0, -8.8, lisse(k01(T, S.slam + 0.1, S.slam + 0.9))), 1.6, -1.8], 48, 0.5, 0.52), mael(T).p, { flou: 0.15 }]),
  P("H3", "deux seaux", S.seaux, (T, _t, p) => [vise(V([3.7, 1.15, 5.0], [3.6, 1.1, 4.3], lisse(p)), [3.6, 1.35, -1.1], 46, 0.57, 0.52), [3.4, 1.2, -1.1], { flou: 0.22, calque: J(T, S.seaux, S.iris - S.seaux, 1, 9) }]),
  P("H4", "Iris, sur l'antenne", S.iris, (T, _t, p) => [vise(V([13.0, 2.9, 2.6], [12.8, 3.1, 1.9], p), [11.3, 6.1, -5.2], 40, 0.46, 0.5), [12.3, 6, -5.2], { flou: 0.2, calque: carton(T, S.v16 + 0.35, 1.5, "IRIS", "OMBRE : 45 CENTIMÈTRES") }]),
  P("H5", "elle tombe du ciel", S.saut - 0.02, (_T, _t, p) => [vise(V([2.6, 1.15, 10.2], [0.6, 1.1, 8.8], lisse(p)), V([2.6, 3.3, -0.6], [-1.2, 1.9, -0.2], lisse(borne(p * 1.4))), 55, 0.5, 0.52), [-1, 1.5, 0], { flou: 0.1 }]),
  P("H6", "il sourit", S.face, (_T, _t, p) => [vise(V([-1.4, 1.35, 2.7], [-1.9, 1.35, 2.4], p), [-4.3, 1.55, 0.05], 42, 0.48, 0.5), [-4.4, 1.6, 0], { flou: 0.4 }]),
  P("H7", "il se relève", S.lever, (_T, _t, p) => [vise(V([-3.2, 0.7, 5.0], [-2.6, 0.7, 5.2], p), [0.0, 1.35, 0], 50, 0.58, 0.52), [-1.5, 1, 0], { flou: 0.15, calque: J(_T, S.lever, 1.3, 30, 4) }]),
  P("H8", "les quatre mêmes, plus vite", S.refait, (T) => { const u = duelT(T), k = k01(u, DU.I.a3, DU.I.a4); return [vise(V([2.9, 2.5, 5.4], [1.6, 0.7, 5.6], k), V([-0.4, 1.35, 0], [-1.0, 1.5, 0], k), 50, 0.5, 0.52), [-0.6, 1.4, 0], { flou: 0.12 }]; }),
  P("H9", "encore debout", S.kip, (_T, _t, p) => [vise(V([-4.4, 0.85, 4.3], [-4.0, 0.95, 4.2], p), [-0.7, 1.4, 0], 50, 0.5, 0.52), [-1.4, 1.2, 0], { flou: 0.18 }]),
  P("H10", "il tient trois échanges", S.tient, (_T, _t, p) => [vise(V([0.6, 1.5, 5.7], [-0.3, 1.35, 5.1], lisse(p)), [0.05, 1.6, 0], 47, 0.5, 0.52), [0, 1.6, 0]]),
  P("H11", "sa joue", S.x4 - 0.1, (T, _t, p) => [vise(V([0.0, 2.0, 3.0], [0.25, 1.95, 3.3], p), V([0.4, 2.0, 0.1], [0.7, 1.7, -1.6], k01(T, S.x4 + 0.4, S.x4 + 0.75)), 46, 0.5, 0.5), X.x4, { flou: 0.35 }]),
  P("H12", "elle ne sourit plus", S.joue + 0.1, (T, _t, p) => { const h = ou(iris(T)!, "tete"); return [vise(V([-0.1, 1.8, -0.72], [0.02, 1.82, -0.86], p), add(h, [0.0, -0.28, 0]), 46, 0.5, 0.48), h, { flou: 0.55 }]; }),
  P("H13", "fil de pluie", S.fil, (T, _t, p) => [vise(V([1.1, 0.8, 4.7], [0.95, 0.7, 4.3], lisse(p)), [0.05, 2.0, -1.3], 52, 0.5, 0.52), [0.6, 2, -2.4], { flou: 0.15, calque: T > S.fil + 0.45 && T < S.coupe - 0.05 ? { titre: { txt: "FIL DE PLUIE", k: T - S.fil - 0.45, D: S.coupe - S.fil - 0.5, c: "#35E6FF", haut: true } } : undefined }]),
  P("H14", "tout le toit", S.coupe + 0.17, (T) => { const m = ou(mael(T), "torse"); return [vise([-9.4, 1.7, 11.6], V([-2.6, 1.0, 3.6], [m[0], Math.max(-0.2, m[1]), m[2]], 0.65), 50, 0.5, 0.5), m, { flou: 0.1 }]; }),
  P("H15", "une main", S.bord + 0.1, (T, _t, p) => [vise(V([-7.0, 1.5, 11.0], [-6.8, 1.2, 10.8], p), [-5.0, -0.72, 9.0], 58, 0.5, 0.5), ou(mael(T), "tete"), { flou: 0.15, tr: 0.7 }]),
  P("H16", "le talon", S.talon, (T, _t, p) => [vise(V([-10.2, 0.75, 10.4], [-9.8, 0.75, 10.2], p), V([-4.75, 0.75, 8.3], [-4.75, 0.9, 8.2], lisse(k01(T, S.leve, S.leve + 0.7))), 50, 0.5, 0.5), [-4.7, 0.6, 8], { flou: 0.18 }]),
  P("H17", "un doigt", S.doigt - 0.15, (T, _t, p) => [vise(V([-6.0, 3.5, 9.9], [-5.9, 3.3, 9.75], p), [-5.1, 0.62, 8.0], 40, 0.5, 0.5), CHEVILLE(T), { flou: 0.4 }]),
  P("H17b", "« Il a pas fini sa soupe. »", S.v17 - 0.12, (T, _t, p) => [vise(V([-7.7, 1.45, 12.5], [-7.5, 1.4, 12.1], lisse(p)), [-5.1, 1.15, 7.7], 45, 0.5, 0.52), T < S.lache ? CHEVILLE(T) : [-5, 1, 7.4], { flou: 0.2 }]),
  P("H18", "un petit bracelet", S.bracelet, (_T, _t, p) => [vise(V([-2.7, 1.6, 9.0], [-2.8, 1.62, 8.6], lisse(p)), [-3.2, 1.72, 5.2], 38, 0.5, 0.5), [-3.0, 1.4, 5.5], { flou: 0.5 }]),
  P("H19", "il se hisse", S.hisse, (_T, _t, p) => [vise(V([-7.0, 0.9, 11.9], [-6.8, 1.1, 11.6], p), [-4.75, 0.75, 8.2], 48, 0.5, 0.52), [-4.7, 0.6, 8.2], { flou: 0.2 }]),
  P("H20", "il efface son trait", S.craie - 0.18, (T, _t, p) => [vise(V([-0.9, 2.5, 4.6], [-0.7, 1.7, 4.3], lisse(borne(p * 1.6))), V(add(TR4, [0.2, 0.75, 0]), add(TR4, [0.45, 1.3, 0]), lisse(borne(p * 1.6))), 47, 0.5, 0.52), add(TR4, [0.4, 1, 0]), { flou: 0.12, calque: J(T, S.efface + 0.7, 3.2, 31, 4) }]),
];
export type { V3 };

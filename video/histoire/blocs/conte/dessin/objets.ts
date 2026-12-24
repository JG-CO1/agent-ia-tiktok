/** « Règle n°30 » (dessin) — les objets : corbeille à grillage, crayons (dont le jaune usé), lampe champignon, lampe de poche, palmiers et feutre de Zoé, réfrigérateur, poubelle de la rue. PUR. */
import { nuance } from "../atelier/decors";
import { bx, cy, pq, sp, tube, type ListeO } from "../atelier/dessin";
import { texHalo, texHaloChaud } from "../atelier/toile";
import { mainDe, squelette } from "../physique/mouvement";
import { pt, tr, type M4 } from "../fleurs/poses";
import { PI, alea, type V3 } from "./histoire";
import { texPoubelle } from "./toile";

export const N = false as const;
export type Sq = ReturnType<typeof squelette>;
export const loc = (p: V3, ry: number, v: V3): V3 => [p[0] + v[0] * Math.cos(ry) + v[2] * Math.sin(ry), p[1] + v[1], p[2] - v[0] * Math.sin(ry) + v[2] * Math.cos(ry)];
export const rep = (p: V3, ry = 0, e = 1): M4 => tr(null, p, [0, ry, 0], e);
export const JAUNE = "#FFC812", ROUGE = "#E23A2E", CHATAIN = "#80502C";
export const halo = (L: ListeO, p: V3, cam: V3, s: number, o: number, chaud = true): void => { if (o > 0.04) pq(L, p, [s, s], chaud ? texHaloChaud() : texHalo(), { r: [0, Math.atan2(cam[0] - p[0], cam[2] - p[2]), 0], alpha: true, additif: true, opac: Math.round(o * 20) / 20, brut: 0.9 }); };

/** Corbeille en grillage : `M` au sol ; `g` = elle gonfle (0..1), les fils s'écartent. */
export const HCB = 0.92, RCB = 0.42;
export function corbeille(L: ListeO, M: M4, g = 0, nom: string | false = "~corbeille"): void {
  const n = 18, R = (v: number) => RCB * (0.74 + 0.26 * v) * (1 + 0.55 * g * Math.sin(PI * (0.15 + 0.8 * v))), c = "#2E3440", P = (a: number, v: number): V3 => [Math.sin(a) * R(v), 0.05 + HCB * v, Math.cos(a) * R(v)];
  cy(L, [0, 0.045, 0], [R(0) * 2, 0.07, R(0) * 2], c, "metal", undefined, M, undefined, nom);
  for (let i = 0; i < n; i++) { const a = (i / n) * 2 * PI; for (let k = 0; k < 4; k++) tube(L, pt(M, P(a, k / 4)), pt(M, P(a, (k + 1) / 4)), 0.022, c, "metal"); }
  for (const [v, e] of [[0.25, 0.018], [0.5, 0.018], [0.75, 0.018], [1, 0.05]] as const) for (let i = 0; i < n; i++) tube(L, pt(M, P((i / n) * 2 * PI, v)), pt(M, P(((i + 1) / n) * 2 * PI, v)), e, c, "metal");
}
/** Une boule de papier (dans la corbeille, par terre). */
export function boule(L: ListeO, p: V3, r: number, g = 0): void { for (let i = 0; i < 5; i++) bx(L, [p[0] + 0.1 * r * (alea(g + i) - 0.5), p[1], p[2] + 0.1 * r * (alea(g + i * 3) - 0.5)], [r * (1.25 + 0.3 * alea(g + i * 5)), r * (1.2 + 0.3 * alea(g + i * 7)), r * 1.25], i % 2 ? "#FFFDF4" : "#F2EDE0", "papier", [alea(g + i * 11) * 3, alea(g + i * 13) * 3, alea(g + i * 17) * 3], null, undefined, N); }
/** Crayon de couleur : la mine en −y local à l'origine, long de `l`. */
export function crayon(L: ListeO, M: M4, l: number, c: string, e = 0.075): void {
  cy(L, [0, 0.03, 0], [e * 0.36, 0.06, e * 0.36], c, "mat", undefined, M, undefined, N); cy(L, [0, 0.085, 0], [e * 0.72, 0.06, e * 0.72], "#EBC48E", "bois", undefined, M, undefined, N);
  cy(L, [0, 0.11 + (l - 0.11) / 2, 0], [e, Math.max(0.02, l - 0.11), e], c, "lisse", undefined, M, undefined, N); cy(L, [0, l + 0.005, 0], [e * 0.86, 0.02, e * 0.86], "#EBC48E", "bois", undefined, M, undefined, N);
}
/** Crayon tenu dans la main, mine en bas et en avant ; `l` = longueur. */
export const crayonEnMain = (L: ListeO, sq: Sq, cote: "g" | "d", l: number, c: string, e = 0.1, r: V3 = [0.5, 0, 0]): void => crayon(L, tr(mainDe(sq, cote), [0, -0.2, 0.14], r), l, c, e);
export const PALETTE = ["#E1362B", "#2F74DA", "#2F9F50", "#F5832A", "#8748C6", "#F0709F", "#7E4C26", "#34343E", "#6FB6EE"];
/** Crayons éparpillés par terre ou sur la table (`evite` : disque à laisser libre). */
export function crayonsAuSol(L: ListeO, x0: number, x1: number, z0: number, z1: number, y: number, n: number, g = 0, evite?: [number, number, number]): void { for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * alea(g + i * 3), z = z0 + (z1 - z0) * alea(g + i * 7); if (evite && Math.hypot(x - evite[0], z - evite[1]) < evite[2]) continue; crayon(L, tr(null, [x, y + 0.045, z], [PI / 2, alea(g + i * 11) * 6.3, 0], 1, "YXZ"), 0.42 + 0.22 * alea(g + i * 5), PALETTE[(i + Math.floor(g)) % PALETTE.length], 0.075); } }
/** Pot à crayons. */
export function pot(L: ListeO, p: V3, g = 0): void { cy(L, [p[0], p[1] + 0.13, p[2]], [0.24, 0.26, 0.24], "#58B6A8", "lisse", undefined, null, undefined, N); for (let i = 0; i < 6; i++) { const a = i * 1.05 + g; tube(L, [p[0] + 0.05 * Math.sin(a), p[1] + 0.14, p[2] + 0.05 * Math.cos(a)], [p[0] + 0.12 * Math.sin(a), p[1] + 0.46 + 0.07 * alea(g + i), p[2] + 0.12 * Math.cos(a)], 0.05, PALETTE[(i + 2) % 9]); } }
/** Lampe champignon : pied crème, chapeau rouge à pois, allumée. */
export function champignon(L: ListeO, p: V3, on: number): void { cy(L, [p[0], p[1] + 0.16, p[2]], [0.24, 0.32, 0.24], "#FFF2DC", on > 0.1 ? "lum" : "lisse", undefined, null, 0.7 + 0.35 * on, N); sp(L, [p[0], p[1] + 0.36, p[2]], [0.62, 0.42, 0.62], "#F0644C", on > 0.1 ? "lum" : "lisse", undefined, null, 0.62 + 0.45 * on); for (let i = 0; i < 7; i++) { const a = i * 0.9, r = i ? 0.2 : 0, y = i ? 0.15 : 0.205; sp(L, [p[0] + r * Math.sin(a), p[1] + 0.36 + y, p[2] + r * Math.cos(a)], [0.11, 0.06, 0.11], "#FFF6E6", on > 0.1 ? "lum" : "lisse", undefined, null, 1.1); } cy(L, [p[0], p[1] + 0.02, p[2]], [0.36, 0.04, 0.36], "#8AC46A", "lisse", undefined, null, undefined, N); }
/** Lampe de poche, faisceau vers −y de la main. */
export function torche(L: ListeO, sq: Sq, cote: "g" | "d"): void { const M = tr(mainDe(sq, cote), [0, -0.14, 0.06]); cy(L, [0, 0, 0], [0.15, 0.4, 0.15], "#F2B828", "lisse", undefined, M, undefined, N); cy(L, [0, -0.24, 0], [0.24, 0.12, 0.24], "#2E3440", "lisse", undefined, M, undefined, N); cy(L, [0, -0.305, 0], [0.2, 0.02, 0.2], "#FFF6D8", "lum", undefined, M, 2.2, N); }
/** Les deux palmiers sur la tête de Zoé, et le feutre bleu sur son nez. `v` = élan. */
export function palmiers(L: ListeO, sq: Sq, T: number, v = 0): void {
  for (const s of [-1, 1]) { const M = tr(sq.tete, [s * 0.27, 0.93, -0.02], [-0.05 + 0.2 * v, 0, -s * (0.3 + 0.05 * Math.sin(T * 4.3 + s) + 0.18 * v)]); cy(L, [0, 0.05, 0], [0.19, 0.1, 0.19], s > 0 ? "#FF7A59" : "#4CC3B4", "tissu", undefined, M, undefined, N); cy(L, [0, 0.13, 0], [0.13, 0.16, 0.13], CHATAIN, "laine", undefined, M, undefined, N);
    for (let i = 0; i < 9; i++) { const a = (i / 9) * 2 * PI, k = 0.75 + 0.35 * alea(i + (s > 0 ? 9 : 0)), Q = tr(M, [0, 0.19, 0], [0, a, 0]), t = 0.5 + 0.06 * Math.sin(T * 5 + i) + 0.2 * v; bx(L, [0, 0.12 * k, 0.05], [0.09, 0.28 * k, 0.08], i % 3 ? CHATAIN : nuance(CHATAIN, 1.2), "mat", [t, 0, 0], Q, undefined, N); bx(L, [0, 0.21 * k, 0.17], [0.075, 0.22 * k, 0.065], i % 3 ? nuance(CHATAIN, 0.88) : CHATAIN, "mat", [t + 0.95, 0, 0], Q, undefined, N); } }
  bx(L, [0.012, 0.325, 0.468], [0.075, 0.06, 0.012], "#3F7FE0", "mat", [0, 0, 0.3], sq.tete, undefined, N); bx(L, [-0.03, 0.35, 0.468], [0.04, 0.035, 0.012], "#3F7FE0", "mat", [0, 0, -0.4], sq.tete, undefined, N);
}
/** Réfrigérateur (face avant +z) : ses portes seront couvertes de dessins (effets.ts). */
export function frigo(L: ListeO, M: M4, c = "#BFE3DC"): void { bx(L, [0, 1.35, 0], [1.42, 2.7, 0.9], c, "lisse", undefined, M, undefined, "frigo"); bx(L, [0, 1.86, 0.455], [1.4, 0.03, 0.02], nuance(c, 0.6), "mat", undefined, M, undefined, N); for (const y of [1.2, 2.1]) bx(L, [-0.58, y, 0.5], [0.07, 0.5, 0.08], "#F4F4F0", "metal", undefined, M, undefined, N); }
/** Poubelle de la rue : corps vert à lattes, couvercle à charnière (`o` = ouverture), écriteau. */
export const HPB = 1.36;
export function poubelle(L: ListeO, M: M4, o: number): void {
  bx(L, [0, HPB / 2 + 0.04, 0], [0.84, HPB, 0.76], "#3E7A5A", "tole", undefined, M, undefined, "poubelle"); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) bx(L, [-0.35 + i * 0.14, HPB / 2 + 0.04, s * 0.39], [0.09, HPB - 0.12, 0.03], "#4E9270", "bois", undefined, M, undefined, N);
  bx(L, [0, 0.05, 0], [0.92, 0.1, 0.84], "#2A3A34", "metal", undefined, M, undefined, N); const C = tr(M, [0, HPB + 0.05, -0.4], [-1.75 * o, 0, 0]); bx(L, [0, 0.045, 0.42], [0.94, 0.09, 0.88], "#2E6248", "tole", undefined, C, undefined, N); bx(L, [0, 0.12, 0.74], [0.34, 0.06, 0.1], "#D8DCE0", "metal", undefined, C, undefined, N); pq(L, [0, 0.74, 0.418], [0.7, 0.55], texPoubelle(), { M });
}
export { mainDe, PI };

/** « Le parking des derniers voyages » (parking-voiture) — les petits objets : le gros casque jaune, l'assiette, les chips, la carte, les tournesols, l'escargot, les pétales. PUR. */
import { PI, alea, tr, type M4, type V3 } from "./histoire";
import { bx, cy, pq, sp, tube, type Fam, type ListeO } from "./outils";
import { texCarte, texChips } from "./toile";

const B = (L: ListeO, M: M4 | null, p: V3, s: V3, c: string, k: Fam = "mat", r?: V3, lum?: number): void => bx(L, p, s, c, k, r, M, lum, false);
export const JAUNE_C = "#FFC21E";
/** Le gros casque jaune (repère de la tête : même place que l'accessoire de l'atelier, en plus gros). */
export function casqueJaune(L: ListeO, H: M4): void {
  for (const s of [-1, 1]) { cy(L, [s * 0.53, 0.42, 0.0], [0.54, 0.2, 0.54], JAUNE_C, "lisse", [0, 0, PI / 2], H, undefined, false); cy(L, [s * 0.46, 0.42, 0], [0.56, 0.1, 0.56], "#2A2A32", "cuir", [0, 0, PI / 2], H, undefined, false); cy(L, [s * 0.64, 0.42, 0], [0.3, 0.05, 0.3], "#FFFFFF", "lisse", [0, 0, PI / 2], H, undefined, false); B(L, H, [s * 0.55, 0.78, 0], [0.08, 0.34, 0.2], "#D8960E", "lisse", [0, 0, s * 0.14]); }
  for (let i = 0; i < 7; i++) { const a = ((i - 3) / 3) * 1.12; B(L, H, [Math.sin(a) * 0.57, 0.52 + Math.cos(a) * 0.56, 0], [0.24, 0.1, 0.24], JAUNE_C, "lisse", [0, 0, -a]); }
}
/** Une assiette mouillée, face vers +z local. */
export function assiette(L: ListeO, M: M4, e = 1): void { cy(L, [0, 0, 0], [0.62 * e, 0.05, 0.62 * e], "#FFFFFF", "lisse", [PI / 2, 0, 0], M, undefined, false); cy(L, [0, 0, 0.02], [0.4 * e, 0.05, 0.4 * e], "#F2F6F8", "lisse", [PI / 2, 0, 0], M, undefined, false); for (let i = 0; i < 10; i++) { const a = i * 0.628; B(L, M, [Math.cos(a) * 0.255 * e, Math.sin(a) * 0.255 * e, 0.03], [0.05, 0.05, 0.012], i % 2 ? "#3A8AC8" : "#F2B23A"); } }
/** Le paquet de chips, ouvert, serré contre le petit. */
export function chipsSac(L: ListeO, M: M4, e = 1): void { B(L, M, [0, 0.1 * e, 0], [0.62 * e, 0.74 * e, 0.2 * e], "#E23A2E", "lisse"); pq(L, [0, 0.1 * e, 0.105 * e], [0.6 * e, 0.72 * e], texChips(), { M, rug: 0.3 }); for (let i = 0; i < 6; i++) sp(L, [(alea(i) - 0.5) * 0.46 * e, 0.5 * e + 0.05 * alea(i * 3), (alea(i * 5) - 0.5) * 0.12], [0.2 * e, 0.15 * e, 0.05], "#FFC83A", "mat", [alea(i) * 2, 0, alea(i * 7) * 3], M); }
/** La carte routière dépliée. De face on lit VACANCES tête en bas : elle la tient vraiment à l'envers. */
export function cartePapier(L: ListeO, M: M4): void { for (let i = 0; i < 4; i++) B(L, M, [-0.36 + i * 0.24, 0, i % 2 ? 0.012 : -0.012], [0.25, 0.64, 0.012], "#F6F2E0", "papier", [0, i % 2 ? 0.1 : -0.1, 0]); pq(L, [0, 0, 0.034], [0.94, 0.64], texCarte(), { M, r: [0, 0, PI], rug: 0.95 }); }
/** Un tournesol : `a` = vers où il regarde (rad), `b` = balancement. */
export function tournesol(L: ListeO, p: V3, h: number, a: number, b: number, g = 0): void {
  const c: V3 = [p[0] + b * h, p[1] + h, p[2]], H = tr(null, c, [-0.18, a, b * 0.6]), e = 0.86 + 0.3 * alea(g); tube(L, p, [c[0], c[1] - 0.05, c[2]], 0.085, "#4E8A2A");
  for (const s of [-1, 1]) bx(L, [p[0] + b * h * 0.5 + s * 0.24, p[1] + h * (0.45 + 0.12 * s), p[2] + 0.02], [0.46, 0.04, 0.3], s > 0 ? "#5E9E34" : "#4E8E2C", "mat", [0.3, s * 0.4, s * 0.42], null, undefined, false);
  for (const q of [0, 0.52, 1.04]) bx(L, [0, 0, 0.012 * q], [0.74 * e, 0.74 * e, 0.05], q === 0.52 ? "#FFB40E" : "#FFCB2A", "mat", [0, 0, q + g], H, undefined, false); cy(L, [0, 0, 0.05], [0.4 * e, 0.08, 0.4 * e], "#5A2E12", "tissu", [PI / 2, 0, 0], H, undefined, false); cy(L, [0, 0, 0.085], [0.2 * e, 0.05, 0.2 * e], "#7A4418", "tissu", [PI / 2, 0, 0], H, undefined, false);
}
/** L'escargot qui double tout le monde (avance vers +z local). */
export function escargot(L: ListeO, M: M4, T: number): void {
  const g = 1 + 0.07 * Math.sin(T * 6); bx(L, [0, 0.11, 0.05], [0.34, 0.2, 1.1 * g], "#E8B878", "cuir", undefined, M, undefined, false); bx(L, [0, 0.1, -0.56 * g], [0.22, 0.12, 0.3], "#D8A060", "cuir", undefined, M, undefined, false); sp(L, [0, 0.34, 0.52 * g], [0.32, 0.42, 0.36], "#E8B878", "cuir", undefined, M);
  sp(L, [0, 0.52, -0.1], [0.46, 0.8, 0.8], "#D8583A", "lisse", undefined, M); for (let i = 0; i < 15; i++) { const a = i * 0.55 - 0.4, r = 0.36 - i * 0.021; for (const s of [-1, 1]) sp(L, [s * (0.17 + 0.006 * i), 0.52 + Math.sin(a) * r, -0.1 + Math.cos(a) * r], [0.1, 0.1, 0.12], i % 2 ? "#FFE0A8" : "#F6C98A", "lisse", undefined, M); }
  for (const s of [-1, 1]) { tube(L, ptM(M, [s * 0.09, 0.48, 0.56 * g]), ptM(M, [s * 0.15, 0.82, 0.68 * g + 0.03 * Math.sin(T * 4 + s)]), 0.05, "#E8B878"); sp(L, [s * 0.15, 0.86, 0.69 * g], [0.17, 0.17, 0.17], "#FFFFFF", "lisse", undefined, M); sp(L, [s * 0.15, 0.87, 0.765 * g], [0.08, 0.09, 0.05], "#161010", "lisse", undefined, M); }
  bx(L, [0, 0.29, 0.69 * g], [0.16, 0.03, 0.03], "#8A4A2A", "mat", undefined, M, undefined, false);
}
const ptM = (M: M4, p: V3): V3 => { const m = tr(M, p).elements; return [m[12], m[13], m[14]]; };
/** Un pétale de tournesol. */
export function petale(L: ListeO, p: V3, r: V3, e = 1, i = 0): void { sp(L, p, [0.2 * e, 0.05 * e, 0.36 * e], i % 3 ? "#FFC21E" : "#FFD84A", "mat", r); }
/** Une feuille morte (platane) couchée au sol. */
export function feuille(L: ListeO, M: M4): void { for (const [a, l] of [[0, 0.42], [0.75, 0.34], [-0.75, 0.34], [1.5, 0.26], [-1.5, 0.26]]) bx(L, [Math.sin(a) * l * 0.42, 0.014, Math.cos(a) * l * 0.42], [0.15, 0.022, l], a ? "#C8672A" : "#D8782E", "papier", [0.05, a, 0.1 * Math.sign(a)], M, undefined, false); bx(L, [0, 0.03, -0.18], [0.03, 0.02, 0.3], "#7A4420", "mat", undefined, M, undefined, false); }
/** Siège enfant. */
export function siegeEnfant(L: ListeO, M: M4): void { bx(L, [0, 0.06, 0.18], [0.72, 0.14, 0.62], "#3A5AA8", "tissu", undefined, M, undefined, "siege enfant"); for (const s of [-1, 1]) bx(L, [s * 0.36, 0.55, -0.02], [0.08, 0.8, 0.26], "#2E4A90", "tissu", undefined, M, undefined, false); }

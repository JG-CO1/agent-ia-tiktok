/** « Règle n°33 » (regle-numero) — les objets : signes d'Inès et de Zoé, téléphone, plateau, crèmes caramel, feutre violet, chariot des desserts, photo trouée. PUR. */
import type { squelette } from "../physique/mouvement";
import { PI, mel, tr, type M4, type V3 } from "../fleurs/poses";
import { bx, cy, pq, type ListeO } from "./outils";
import type { Fam } from "../atelier/dessin";
import { texEcranLoin, texFiche, texPhotoTrou } from "./toile";

export type Sq = ReturnType<typeof squelette>;
export const S = (L: ListeO, p: V3, s: V3, c: string, k: Fam = "mat", M: M4 | null = null, lum?: number, r?: V3): void => { L.s.push({ m: tr(M, p, r, s), c, k, lum, nom: false }); };
export const B = (L: ListeO, p: V3, s: V3, c: string, k: Fam, M: M4 | null, r?: V3, lum?: number) => bx(L, p, s, c, k, r, M, lum, false);
export const Y = (L: ListeO, p: V3, s: V3, c: string, k: Fam, M: M4 | null, r?: V3, lum?: number) => cy(L, p, s, c, k, r, M, lum, false);
export const VIOLET = "#7A3FD0", ORANGE = "#FF8A1E";

// ------------------------------------------------------------------ Inès : cheveux courts en bataille, col de jean, soleil épinglé
export function signesInes(L: ListeO, sq: Sq): void {
  const H = sq.tete, T = sq.torse, n = "#17151C", l = "#2A2632";
  for (let i = 0; i < 9; i++) B(L, [-0.36 + 0.18 * (i % 5) + (i > 4 ? 0.09 : 0), i > 4 ? 0.95 : 0.9, i > 4 ? 0.02 : 0.27], [0.19, 0.13, 0.36], i % 2 ? n : l, "mat", H, [0.12, 0, 0.16 * ((i % 3) - 1)]);
  for (let i = 0; i < 4; i++) B(L, [-0.27 + 0.17 * i, 0.745, 0.42], [0.18, 0.13, 0.07], i % 2 ? l : n, "mat", H, [0, 0, -0.14]);
  // barrette jaune
  B(L, [0.3, 0.8, 0.465], [0.2, 0.055, 0.035], "#FFD23A", "lisse", H, [0, 0, -0.2]);
  // surpiqûres claires du jean et poche
  B(L, [-0.27, 0.62, 0.275], [0.25, 0.2, 0.02], "#3E6CA8", "tissu", T); B(L, [-0.27, 0.715, 0.29], [0.26, 0.03, 0.015], "#E8C27A", "tissu", T);
  // le soleil
  const M = tr(T, [0.27, 0.6, 0.3]); for (let i = 0; i < 4; i++) B(L, [0, 0, 0], [0.27, 0.05, 0.02], "#FF9A1E", "lisse", M, [0, 0, (i * PI) / 4]); Y(L, [0, 0, 0.014], [0.175, 0.035, 0.175], "#FFD23A", "lisse", M, [PI / 2, 0, 0]); for (const s of [-1, 1]) S(L, [s * 0.032, 0.02, 0.034], [0.025, 0.035, 0.015], "#7A4A10", "mat", M); B(L, [0, -0.03, 0.034], [0.06, 0.014, 0.01], "#7A4A10", "mat", M);
}
// ------------------------------------------------------------------ Zoé : grosses boucles blondes jusqu'aux épaules, rayures, bagues quand elle rit
const BL = ["#FFD25E", "#F6BE3C", "#FFDE86"];
export function signesZoe(L: ListeO, sq: Sq, dents = 0): void {
  const H = sq.tete, T = sq.torse;
  for (const s of [-1, 1]) for (let k = 0; k < 4; k++) for (let j = 0; j < 3; j++) { const a = (k * 5 + j * 3) % 3; S(L, [s * (0.5 + 0.06 * ((j + k) % 2)), 0.86 - 0.24 * k, 0.2 - 0.27 * j], [0.3, 0.3, 0.3], BL[a], "laine", H); }
  for (let i = 0; i < 8; i++) S(L, [-0.42 + 0.12 * i, 0.98 + 0.07 * Math.sin(i * 1.9), 0.3 - 0.1 * (i % 2)], [0.28, 0.27, 0.27], BL[i % 3], "laine", H);
  for (let i = 0; i < 6; i++) S(L, [-0.36 + 0.145 * i, 0.83 + 0.03 * (i % 2), 0.41], [0.2, 0.18, 0.15], BL[(i + 1) % 3], "laine", H);
  for (let i = 0; i < 8; i++) S(L, [-0.36 + 0.24 * (i % 4), 0.42 - 0.34 * Math.floor(i / 4), -0.44], [0.34, 0.36, 0.26], BL[i % 3], "laine", H);
  for (const y of [0.22, 0.79]) B(L, [0, y, 0], [0.955, 0.09, 0.535], "#FFFFFF", "laine", T);
  for (const m of [sq.brasG, sq.brasD]) for (const y of [-0.08, -0.26]) B(L, [0, y, 0], [0.432, 0.085, 0.452], "#FFFFFF", "laine", m); for (const m of [sq.coudeG, sq.coudeD]) B(L, [0, -0.13, 0], [0.412, 0.085, 0.422], "#FFFFFF", "laine", m);
  if (dents) { const l = dents === 2 ? 0.36 : 0.15, y = dents === 2 ? 0.262 : 0.235, n = dents === 2 ? 6 : 3; B(L, [0, y, 0.408], [l, 0.008, 0.008], "#9AA4B4", "metal", H); for (let i = 0; i < n; i++) B(L, [mel(-l / 2, l / 2, (i + 0.5) / n), y, 0.409], [0.024, 0.026, 0.01], "#8FB8E8", "metal", H); }
}
// ------------------------------------------------------------------ Téléphone (écran vers −z local : vers celle qui le tient)
export function telephone(L: ListeO, M: M4, lum = 0.7, coque = "#FFB23E", petit = true): void {
  B(L, [0, 0, 0], [0.26, 0.46, 0.045], coque, "lisse", M); if (petit) { pq(L, [0, 0, -0.026], [0.225, 0.41], texEcranLoin(), { M, r: [0, PI, 0], brut: lum }); }
  B(L, [-0.065, 0.16, 0.028], [0.08, 0.08, 0.014], "#3A3E4A", "lisse", M); S(L, [0.02, -0.03, 0.03], [0.12, 0.12, 0.02], "#FFE08A", "mat", M);
}
/** Le grand écran du plan « effacer » : `e` = miettes 0..4, `a` = bouton enfoncé. Face vers +z local. */
export function ecran(L: ListeO, M: M4, e: number, a: boolean): void { bx(L, [0, 0, -0.04], [1.16, 2.02, 0.08], "#FFB23E", "lisse", undefined, M, undefined, false); bx(L, [0, 0, 0.004], [1.1, 1.96, 0.02], "#1A1C26", "lisse", undefined, M, undefined, false); pq(L, [0, 0, 0.018], [1.04, 1.849], texFiche(e, a), { M, brut: 0.92 }); }

// ------------------------------------------------------------------ Cantine : plateau, crème caramel, couverts, feutre
export function plateau(L: ListeO, M: M4, l = 0.54, p = 0.9): void { bx(L, [0, 0.018, 0], [l, 0.03, p], ORANGE, "lisse", undefined, M, undefined, false); for (const s of [-1, 1]) { B(L, [s * (l / 2 - 0.018), 0.05, 0], [0.036, 0.055, p], "#F2741A", "lisse", M); B(L, [0, 0.05, s * (p / 2 - 0.018)], [l - 0.07, 0.055, 0.036], "#F2741A", "lisse", M); } }
/** Une crème caramel sur sa coupelle : base au point d'origine. Elle tremblote (`g`). */
export function creme(L: ListeO, M: M4, g = 0, cuil = false): void {
  Y(L, [0, 0.018, 0], [0.4, 0.025, 0.4], "#FFFFFF", "lisse", M); Y(L, [0, 0.036, 0], [0.33, 0.016, 0.33], "#C8691A", "lisse", M);
  const K = tr(M, [0, 0.04, 0], [0.05 * g, 0, 0.09 * g]); Y(L, [0, 0.05, 0], [0.29, 0.1, 0.29], "#FFD98A", "lisse", K); Y(L, [0, 0.12, 0], [0.265, 0.05, 0.265], "#FFDF9A", "lisse", K); Y(L, [0, 0.152, 0], [0.25, 0.026, 0.25], "#B4530F", "lisse", K);
  for (let i = 0; i < 5; i++) B(L, [Math.sin(i * 1.26) * 0.135, 0.1 - 0.018 * (i % 2), Math.cos(i * 1.26) * 0.135], [0.05, 0.09, 0.03], "#B4530F", "lisse", K, [0, i * 1.26, 0]);
  if (cuil) cuillere(L, tr(M, [0.02, 0.2, 0.02], [0, 0.6, 0.0]));
}
export function cuillere(L: ListeO, M: M4): void { Y(L, [0, 0.02, 0.13], [0.026, 0.3, 0.026], "#DDE2EA", "metal", M, [PI / 2, 0, 0]); S(L, [0, 0.012, -0.05], [0.09, 0.03, 0.12], "#DDE2EA", "metal", M); }
export function verre(L: ListeO, p: V3, c = "#7CC4FF"): void { Y(L, [p[0], p[1] + 0.12, p[2]], [0.16, 0.24, 0.16], c, "lisse", null); Y(L, [p[0], p[1] + 0.243, p[2]], [0.13, 0.008, 0.13], "#EAF6FF", "lisse", null); }
export function assiette(L: ListeO, p: V3, k = 0): void { Y(L, [p[0], p[1] + 0.02, p[2]], [0.46, 0.03, 0.46], "#FFFFFF", "lisse", null); S(L, [p[0] - 0.05, p[1] + 0.05, p[2]], [0.24, 0.11, 0.24], k ? "#F2D060" : "#FFE08A", "mat"); for (let i = 0; i < 5; i++) S(L, [p[0] + 0.1 + 0.05 * (i % 2), p[1] + 0.05, p[2] - 0.08 + 0.045 * i], [0.06, 0.06, 0.06], "#5EB04E", "lisse"); }
/** Le feutre violet : couché le long de x, longueur 0,46. */
export function feutre(L: ListeO, M: M4, e = 1): void { const K = tr(M, [0, 0, 0], undefined, e); Y(L, [0, 0, 0], [0.075, 0.34, 0.075], VIOLET, "lisse", K, [0, 0, PI / 2]); Y(L, [0.2, 0, 0], [0.086, 0.14, 0.086], "#4E2496", "lisse", K, [0, 0, PI / 2]); Y(L, [-0.02, 0, 0], [0.078, 0.12, 0.078], "#FFFFFF", "mat", K, [0, 0, PI / 2]); B(L, [0.2, 0.05, 0], [0.13, 0.018, 0.022], "#6A34B8", "lisse", K); }
/** Le chariot des desserts : deux étages, des crèmes, un store rayé. Origine au sol, long de 1,8 (axe x). */
export function chariot(L: ListeO, M: M4, T: number): void {
  for (const y of [0.42, 0.98]) bx(L, [0, y, 0], [1.8, 0.07, 0.8], "#F6F2E8", "tole", undefined, M, undefined, y > 0.6 ? "chariot" : false);
  for (const x of [-0.86, 0.86]) for (const z of [-0.36, 0.36]) { Y(L, [x, 1.0, z], [0.05, 1.8, 0.05], "#C9CFD6", "metal", M); Y(L, [x, 0.1, z], [0.2, 0.08, 0.2], "#2A2C36", "lisse", M, [PI / 2, 0, T * 6]); }
  for (let i = 0; i < 9; i++) B(L, [-0.8 + 0.2 * i, 1.94, 0], [0.2, 0.05, 0.92], i % 2 ? "#FFFDF4" : "#FF7F9C", "tissu", M); for (let i = 0; i < 9; i++) B(L, [-0.8 + 0.2 * i, 1.84, 0.45], [0.19, 0.16, 0.03], i % 2 ? "#FFFDF4" : "#FF7F9C", "tissu", M);
  for (let i = 0; i < 4; i++) creme(L, tr(M, [-0.6 + 0.4 * i, 1.015, 0.12]), 0.4 * Math.sin(T * 9 + i)); for (let i = 0; i < 4; i++) { Y(L, [-0.6 + 0.4 * i, 0.56, 0.12], [0.26, 0.2, 0.26], ["#FF7F9C", "#B4E6D8", "#FFD98A", "#C8A0F0"][i], "lisse", M); S(L, [-0.6 + 0.4 * i, 0.68, 0.12], [0.2, 0.12, 0.2], "#FFFDF6", "mat", M); }
}
export function louche(L: ListeO, M: M4): void { Y(L, [0, 0.26, 0], [0.04, 0.6, 0.04], "#C9CFD6", "metal", M); S(L, [0, -0.06, 0.04], [0.24, 0.16, 0.24], "#C9CFD6", "metal", M); }
/** La photo trouée (1,3 × 0,95) : face vers +z local. */
export function photo(L: ListeO, M: M4): void { pq(L, [0, 0, 0], [1.3, 0.953], texPhotoTrou(), { M, alpha: true, rug: 0.6 }); for (const s of [-1, 1]) { B(L, [s * 0.65, 0, -0.006], [0.05, 1.0, 0.03], "#FFFDF6", "papier", M); B(L, [0, s * 0.477, -0.006], [1.35, 0.05, 0.03], "#FFFDF6", "papier", M); } pq(L, [0, 0, -0.012], [1.3, 0.953], texPhotoTrou(), { M, alpha: true, rug: 0.6, r: [0, PI, 0] }); }
/** Le sac qui garde la place. */
export function sac(L: ListeO, M: M4): void { bx(L, [0, 0.36, 0], [0.62, 0.72, 0.36], "#2FA866", "tissu", undefined, M, undefined, "sac"); B(L, [0, 0.27, 0.2], [0.46, 0.34, 0.08], "#FFFFFF", "tissu", M); B(L, [0, 0.4, 0.246], [0.42, 0.03, 0.02], "#1F7A48", "metal", M); B(L, [0, 0.76, 0], [0.2, 0.09, 0.05], "#1F7A48", "tissu", M); S(L, [0.22, 0.52, 0.22], [0.13, 0.13, 0.09], "#FFD25E", "laine", M); }

/** Lieu « enterrement » : le linge, les parapluies du beau temps, les cordes, la terre qui borde, la fleur. PUR. Repère M = l'objet posé ou tenu ; +y en haut, +z devant. */
import { nuance } from "../../../atelier/decors";
import { bx, cy, sp, tube, type Fam, type ListeO } from "../../../atelier/dessin";
import { PI, alea, borne, lisse, mel, pt, tr, type M4, type V3 } from "../../../fleurs/poses";
import { BLANCHES, CITRON, CREME, FOSSES, TERRE, TERRE2, couronne, fleur, parapluie, tasDe } from "../../commun";
import { FIL } from "./decor";

const B = (L: ListeO, p: V3, s: V3, c: string, M: M4 | null, k: Fam = "tissu", r?: V3) => bx(L, p, s, c, k, r, M, undefined, false);
const F = FOSSES.maman;

// ------------------------------------------------------------------ Maman malade
/** La robe jaune et le tablier, seuls sur le fil, qui respirent dans le vent. */
export function linge(L: ListeO, T: number): void {
  const [a, b] = FIL, ry = Math.atan2(-(b[2] - a[2]), b[0] - a[0]), v = (g: number) => 0.13 + 0.1 * Math.sin(T * 1.7 + g) + 0.05 * Math.sin(T * 3.9 + g * 2), P = (u: number, y = 0): V3 => [mel(a[0], b[0], u), a[1] - 0.05 - 0.34 * 4 * u * (1 - u) + y, mel(a[2], b[2], u)];
  for (let i = 0; i < 8; i++) tube(L, P(i / 8), P((i + 1) / 8), 0.035, "#E8E2D4", "tissu");
  { // la robe : corsage, manches, jupe en trois bandes qui s'évase
    let M = tr(null, P(0.33), [v(0), ry, 0], 1, "YXZ"); B(L, [0, -0.36, 0], [0.82, 0.72, 0.16], CITRON, M); for (const s of [-1, 1]) { B(L, [s * 0.55, -0.2, 0], [0.36, 0.34, 0.15], CITRON, M, "tissu", [0, 0, s * 0.35]); B(L, [s * 0.26, 0.02, 0], [0.07, 0.15, 0.2], "#B08A5A", M, "bois"); }
    for (let i = 0; i < 2; i++) sp(L, [0.24, -0.26 - 0.17 * i, 0.09], [0.12, 0.12, 0.05], "#D8504A", "lisse", undefined, M); B(L, [0, -0.72, 0], [0.86, 0.1, 0.18], "#F2C22E", M);
    M = tr(M, [0, -0.74, 0], [0.1 + 0.6 * v(1), 0, 0]); for (let i = 0; i < 3; i++) { B(L, [0, -0.16, 0], [0.96 + 0.2 * i, 0.36, 0.17 + 0.03 * i], i === 1 ? nuance(CITRON, 0.96) : CITRON, M); M = tr(M, [0, -0.33, 0], [0.12 * Math.sin(T * 2.6 - i), 0, 0]); }
  }
  { let M = tr(null, P(0.7), [v(2), ry, 0], 1, "YXZ"); B(L, [0, -0.3, 0], [0.62, 0.62, 0.06], CREME, M); for (const s of [-1, 1]) B(L, [s * 0.24, 0.02, 0], [0.07, 0.15, 0.13], "#B08A5A", M, "bois"); M = tr(M, [0, -0.62, 0], [0.08 + 0.5 * v(3), 0, 0]); B(L, [0, -0.34, 0], [0.86, 0.7, 0.07], CREME, M); B(L, [0, -0.2, 0.045], [0.4, 0.28, 0.03], nuance(CREME, 0.9), M); }
}
/** Sacoche du médecin, pendue au point M. */
export function sacoche(L: ListeO, M: M4): void { B(L, [0, -0.32, 0], [0.26, 0.42, 0.66], "#5A3A24", M, "cuir"); B(L, [0, -0.1, 0], [0.2, 0.08, 0.56], "#6E4A2E", M, "cuir"); B(L, [0, -0.02, 0], [0.05, 0.1, 0.26], "#3A2618", M, "cuir"); B(L, [0, -0.16, 0], [0.28, 0.08, 0.1], "#D8B45A", M, "metal"); }

// ------------------------------------------------------------------ Les parapluies du beau temps
const E_PAR = 0.74;
/** Parapluie tenu par `h` (point de la main). `leve` 0 = en canne, pointe au sol ; 1 = au-dessus de la tête ; `k` = ouvert ; `n` = fleurs déjà tombées dessus. */
export function parapluieTenu(L: ListeO, h: V3, ry: number, leve: number, k: number, o: { c?: string; n?: number; g?: number; haut?: number } = {}): void {
  const u = lisse(leve), M = tr(null, h, [PI * (1 - u) * 0.985, ry, 0], E_PAR, "YXZ"), Q = tr(M, [0, mel(0.2, 0.72, u), 0]); parapluie(L, Q, k, o.c ?? "#2A2A34");
  if (k > 0.6) for (let i = 0; i < (o.n ?? 0); i++) { const a = alea(i * 7 + (o.g ?? 0)) * 6.283, r = 0.35 + 0.85 * alea(i * 3 + (o.g ?? 0)); fleur(L, tr(Q, [Math.sin(a) * r, 1.14 - 0.27 * r + 0.05, Math.cos(a) * r], [0.5 * Math.cos(a), a, -0.5 * Math.sin(a)]), i % 5 === 3 ? "#F7DC4A" : BLANCHES[i % 2], 0.72); }
}
/** Pliant de toile : on s'y assied (dessus à 0,5). */
export function pliant(L: ListeO, p: V3, ry: number): void { const M = tr(null, p, [0, ry, 0]); bx(L, [0, 0.47, 0], [0.82, 0.07, 0.62], "#6A7A5A", "tissu", undefined, M, undefined, "pliant"); for (const s of [-1, 1]) for (const q of [-1, 1]) bx(L, [s * 0.36, 0.24, 0], [0.06, 0.62, 0.06], "#A07A50", "bois", [q * 0.62, 0, 0], M, undefined, false); }
/** Un tricot noir et ses deux aiguilles, entre les mains (M) ; la pelote roule. */
export function tricot(L: ListeO, M: M4, T: number): void { B(L, [0, -0.2, 0.02], [0.42, 0.42, 0.05], "#C2452F", M, "laine"); for (const s of [-1, 1]) cy(L, [s * 0.14, 0.1, 0.05], [0.035, 0.62, 0.035], "#E8E2D0", "bois", [0.3, 0, s * (0.7 + 0.16 * Math.sin(T * 7 + s))], M, undefined, false); }
export function thermos(L: ListeO, M: M4): void { cy(L, [0, 0, 0], [0.24, 0.56, 0.24], "#4E7A6A", "tole", undefined, M, undefined, false); cy(L, [0, 0.32, 0], [0.17, 0.1, 0.17], "#D8D2C4", "metal", undefined, M, undefined, false); cy(L, [0, -0.1, 0], [0.25, 0.06, 0.25], "#F2E6CE", "tole", undefined, M, undefined, false); }
export function gobelet(L: ListeO, M: M4): void { cy(L, [0, 0, 0], [0.22, 0.2, 0.22], "#F2E6CE", "tole", undefined, M, undefined, false); cy(L, [0, 0.09, 0], [0.18, 0.03, 0.18], "#8A5A2A", "lisse", undefined, M, undefined, false); }

// ------------------------------------------------------------------ La descente : les cordes
/** Une corde : des mains (h1 devant, h2 derrière) au bord de la fosse, sous le cercueil (dont le centre est à `y`), et de l'autre côté. */
export function corde(L: ListeO, g: [V3, V3], dd: [V3, V3], z: number, y: number, fin: number): void {
  const c = "#D8C08A", x0 = F.x - F.l / 2, x1 = F.x + F.l / 2, b = y - 0.54, seg = (a: V3, q: V3) => tube(L, a, q, 0.075, c, "tissu"), xa = F.x - 0.76, xb = F.x + 0.76;
  seg([xa, b, z], [xb, b, z]); for (const [h, lip, bord, s] of [[g, x0 - 0.02, xa, -1], [dd, x1 + 0.02, xb, 1]] as Array<[[V3, V3], number, number, number]>) { const l: V3 = [lip, 0.05, z]; seg([bord, b, z], l); seg(l, h[0]); seg(h[0], h[1]); const q: V3 = [h[1][0] + s * 0.12, 0.08, h[1][2] + 0.3]; seg(h[1], q); for (let i = 0; i < 9; i++) { const a = i * 0.7, r = 0.28 * (1 - fin * 0.7); seg([q[0] + r * Math.sin(a), 0.05 + 0.01 * i, q[2] + r * Math.cos(a)], [q[0] + r * Math.sin(a + 0.7), 0.05 + 0.01 * i, q[2] + r * Math.cos(a + 0.7)]); } }
}
/** Les fleurs posées sur la terre refermée (avant qu'elle ne les recrache) ; `y` = hauteur du dôme au milieu, `n` = combien. */
export function fleursPosees(L: ListeO, y: number, n: number, cour = true): void {
  for (let i = 0; i < n; i++) { const u = alea(i * 5 + 2) * 1.5 - 0.75, v = alea(i * 11 + 4) * 1.5 - 0.75; fleur(L, tr(null, [F.x + u * F.l / 2, 0.06 + y * (1 - 0.75 * u * u) * (1 - 0.7 * v * v), F.z + v * F.L / 2], [1.3, alea(i * 3) * 6.28, 0.2], undefined, "YXZ"), i % 7 === 3 ? "#F7DC4A" : BLANCHES[i % 2], 0.72 + 0.3 * alea(i)); }
  if (cour) couronne(L, tr(null, [F.x - 0.1, y + 0.06, F.z - 0.5], [0.06, 1, 0]), 0.5);
}

// ------------------------------------------------------------------ L'aube : la terre borde maman
/** Grains de terre qui roulent d'eux-mêmes du tas vers la fosse, tout doucement (`k` 0..1 = combien). */
export function grains(L: ListeO, T: number, k: number): void {
  if (k < 0.03) return; const t = tasDe(F);
  for (let i = 0; i < 46; i++) { const p = 1.5 + 0.9 * alea(i * 3), u = (T / p + alea(i * 7)) % 1, z = t[2] + 2.6 * (alea(i * 11) - 0.5), x = mel(t[0] + 0.5, F.x - F.l / 2 + 0.9, u), s = (0.07 + 0.08 * alea(i * 5)) * k * Math.min(1, 6 * u, 6 * (1 - u)); if (s < 0.015) continue; sp(L, [x, 0.07 + 0.5 * (1 - u) ** 3 + 0.05 * Math.abs(Math.sin(u * 19)), z + 0.3 * Math.sin(u * 3 + i)], [s, s, s], i % 3 ? TERRE : TERRE2, "platre"); }
}
/** La couverture : la terre se tire de bas en haut (du pied vers la pierre), un petit pli devant, et l'herbe la suit. `k` 0..1 ; à la fin, le haut se retourne comme un drap. */
export function couverture(L: ListeO, k: number, T: number): void {
  const n = 16, m = 6, bord = mel(-0.06, 1.12, k), z0 = F.z + F.L / 2, dz = F.L / n;
  for (let j = 0; j < n; j++) { const u = (j + 0.5) / n, a = lisse(borne((bord - u) / 0.1)); if (a < 0.02) continue; const pli = Math.exp(-(((bord - u) / 0.075) ** 2)), vert = lisse(borne((bord - u - 0.12) / 0.24));
    for (let i = 0; i < m; i++) { const q = ((i + 0.5) / m) * 2 - 1, g = i * 31 + j, y = a * (0.1 + 0.13 * (1 - q * q)) + 0.24 * pli * (1 - 0.35 * q * q) * (k < 1 ? 1 : 0), h = vert > alea(g * 3) * 0.9; bx(L, [F.x + q * F.l / 2 * 1.06, y - 0.12, z0 - u * F.L], [F.l * 1.06 / m + 0.04, 0.26, dz + 0.05], h ? ["#8A9148", "#959748", "#7E9A46"][g % 3] : [TERRE, TERRE2, "#66482E"][g % 3], h ? "herbe" : "platre", [0.05 * (alea(g) - 0.5), 0, -0.13 * q], null, undefined, false);
      if (h) for (let w = 0; w < 2; w++) { const e = (0.16 + 0.14 * alea(g + w * 7)) * lisse(borne((vert - alea(g * 3) * 0.9) / 0.1)); bx(L, [F.x + q * F.l / 2 + 0.2 * (alea(g + w) - 0.5), y + e / 2, z0 - u * F.L + 0.16 * (alea(g * 2 + w) - 0.5)], [0.045, e, 0.03], w ? "#7E9A46" : "#A2AA58", "herbe", [0, g, 0.22 * Math.sin(T * 1.6 + g)], null, undefined, false); } } }
  const r = lisse(borne((k - 0.86) / 0.14)); // le revers du drap : trèfle et pâquerettes, tout contre la pierre
  if (r > 0.03) for (let i = 0; i < 26; i++) { const x = F.x - F.l / 2 + F.l * ((i + 0.5) / 26), z = F.z - F.L / 2 + 0.28 + 0.24 * (i % 3), y = 0.22 * r; sp(L, [x, y, z], [0.2 * r, 0.12 * r, 0.2 * r], i % 2 ? "#9CC45E" : "#B4D27A", "herbe"); if (i % 3 === 1) sp(L, [x, y + 0.1 * r, z], [0.12 * r, 0.06 * r, 0.12 * r], "#FFFFFF", "tissu"); }
}
/** La fleur qui pousse au milieu : tige, deux feuilles, puis les pétales qui s'ouvrent (`k` 0..1). Hauteur 1,0. */
export function pousse(L: ListeO, p: V3, k: number, T: number, c = "#F7DC4A"): void {
  if (k < 0.01) return; const h = 1.0 * lisse(borne(k / 0.6)), o = lisse(borne((k - 0.55) / 0.45)), s = 0.05 * Math.sin(T * 1.8) * h; let M = tr(null, p, [0.04, 0.3, s]); const n = 5;
  for (let i = 0; i < n; i++) { cy(L, [0, h / n / 2, 0], [0.065, h / n + 0.02, 0.065], "#5E9A3E", "herbe", undefined, M, undefined, false); if (i === 1 || i === 2) { const q = i === 1 ? 1 : -1, l = 0.34 * lisse(borne((k - 0.2) / 0.4)); if (l > 0.03) bx(L, [q * l * 0.5, 0.06, 0], [l, 0.035, 0.15], "#6CAA48", "herbe", [0, 0, q * 0.5], M, undefined, false); } M = tr(M, [0, h / n, 0], [0.02, 0, s * 0.5]); }
  sp(L, [0, 0.03, 0], [0.15 + 0.06 * o, 0.2 - 0.06 * o, 0.15 + 0.06 * o], o > 0.3 ? "#F2A83A" : "#8AB84E", o > 0.3 ? "tissu" : "herbe", undefined, M);
  for (let i = 0; i < 9; i++) { const a = (i / 9) * PI * 2, Q = tr(M, [0, 0.03, 0], [0, a, 0]), t = mel(1.35, 0.18, o); sp(L, [0, 0.19 * Math.sin(t), 0.05 + 0.19 * Math.cos(t) * (0.4 + 0.6 * o)], [0.15 * (0.4 + 0.6 * o), 0.07, 0.3 * (0.5 + 0.5 * o)], i % 2 ? c : "#F9E46A", "tissu", [-t, 0, 0], Q); }
}
/** Main, sol, point de la corde : milieu de deux points. */
export const milieu = (a: V3, b: V3, k = 0.5): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
export { pt };
/** Quelques fleurs du sol que la terre fait sauter en se refermant (`t0`), de plus en plus haut. */
export function saute(L: ListeO, T: number, t0: number, n: number, haut: number): void {
  for (let i = 0; i < n; i++) { const u = T - t0 - 0.05 * (i % 5), a = alea(i * 3 + 9) * 6.28, r = 0.5 + 0.9 * alea(i * 7), vy = haut * (0.7 + 0.5 * alea(i * 5)), tc = (2 * vy) / 9, w = Math.min(Math.max(u, 0), tc), k = w / tc; if (u < 0) continue; fleur(L, tr(null, [F.x + r * Math.sin(a) * (0.6 + 1.1 * k), Math.max(0.08, 0.5 * (1 - k) + vy * w - 4.5 * w * w), F.z + 0.6 + r * Math.cos(a) * (0.8 + 1.6 * k)], k < 1 ? [w * 3 + i, i, w * 4] : [1.35, i, 0.15], undefined, "YXZ"), BLANCHES[i % 2], 0.8); }
}

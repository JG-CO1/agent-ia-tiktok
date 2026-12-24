/** « J'ai vendu mon dimanche » (horlogerie-heures) — les objets : bocaux, montre de lumière et sa chaîne, pièces, voitures, console, tirelire, échelle. PUR. */
import { PI, alea, borne, k01, mel, pt, tr, type M4, type V3 } from "../fleurs/poses";
import { bx, cable, cy, pq, sp, tube, type ListeO } from "../atelier/dessin";
import { texBillet, texCadran, texEtiquette, texJeu } from "./toile";

const N = false as const;
export const OR = "#FFC24A", LAITON = "#D2A040", GRIS = "#8FA9D8", ARGENT = "#CFE0F0", VERTT = "#3FB65A";
/** Couleur des heures : l'ennui gris-bleu, la pluie argent, le dimanche or ; quelques-unes roses ou vertes. */
export const TEINTES = ["#6E9CFF", "#6E9CFF", "#86B4FF", "#B8E2FF", "#B8E2FF", OR, OR, OR, "#FF7FA6", "#6FE0A0", "#C08CFF"];

export type Bocal = { c?: string; lum?: number; /** étiquette dessinée */ etq?: [string, string?]; /** couvercle : 0 posé, 1 envolé */ ouvert?: number; sansCouvercle?: boolean; g?: number; ruban?: string };
/** Bocal de 0,42 × 0,58 (base à y = 0 dans `M`), étiquette vers +z. `T` fait flotter la petite lumière. */
export function bocal(L: ListeO, M: M4, T: number, o: Bocal = {}): V3 {
  const g = o.g ?? 0, y = 0.315 + 0.025 * Math.sin(T * 1.3 + g * 2.1), x = 0.03 * Math.sin(T * 0.9 + g), k = o.lum ?? 1;
  cy(L, [0, 0.02, 0], [0.4, 0.04, 0.4], "#A9CDD2", "verre", undefined, M, undefined, N);
  cy(L, [0, 0.25, 0], [0.42, 0.46, 0.42], "#CFE6EA", "verre", undefined, M, undefined, N);
  cy(L, [0, 0.5, 0], [0.34, 0.05, 0.34], "#E4F2F4", "verre", undefined, M, undefined, N);
  bx(L, [-0.135, 0.26, 0.155], [0.028, 0.3, 0.012], "#FFFFFF", "verre", [0, -0.7, 0], M, undefined, N);
  if (!o.sansCouvercle) couvercle(L, tr(M, [0.5 * (o.ouvert ?? 0), 0.55 + 0.3 * (o.ouvert ?? 0), 0], [0, 0, -0.9 * (o.ouvert ?? 0)]));
  if (o.etq) pq(L, [0, 0.21, 0.222], [0.31, 0.213], texEtiquette(o.etq[0], o.etq[1] ?? ""), { M, rug: 0.85 });
  if (o.ruban) { cy(L, [0, 0.475, 0], [0.37, 0.05, 0.37], o.ruban, "tissu", undefined, M, undefined, N); for (const s of [-1, 1]) sp(L, [s * 0.07, 0.48, 0.2], [0.13, 0.085, 0.05], o.ruban, "tissu", [0, 0, s * 0.5], M); }
  const q = pt(M, [x, y + 0.03, 0]);
  if (k > 0.03) { sp(L, [x, y + 0.03, 0], [0.19, 0.19, 0.19], o.c ?? OR, "lum", undefined, M, 1.25 * k); sp(L, [x, y + 0.03, 0.03], [0.1, 0.1, 0.17], "#FFF6DC", "lum", undefined, M, 1.3 * k); }
  return q;
}
export function couvercle(L: ListeO, M: M4): void { cy(L, [0, 0, 0], [0.37, 0.07, 0.37], LAITON, "metal", undefined, M, undefined, N); cy(L, [0, 0.045, 0], [0.28, 0.03, 0.28], "#E4B85A", "metal", undefined, M, undefined, N); sp(L, [0, 0.085, 0], [0.09, 0.08, 0.09], "#E4B85A", "metal", undefined, M); }
/** Bocal du décor (loin) : mêmes volumes, étiquette de papier unie, sans la petite lumière (elle est animée ailleurs). */
export function bocalLoin(L: ListeO, p: V3, ry: number, g: number, e = 1): void {
  const M = tr(null, p, [0, ry + 0.24 * (alea(g * 3) - 0.5), 0], e);
  cy(L, [0, 0.25, 0], [0.42, 0.5, 0.42], "#BFDAE0", "verre", undefined, M, undefined, N);
  cy(L, [0, 0.545, 0], [0.36, 0.09, 0.36], alea(g * 7) > 0.3 ? LAITON : "#8A5A34", alea(g * 7) > 0.3 ? "metal" : "bois", undefined, M, undefined, N);
  bx(L, [0, 0.2, 0.205], [0.27, 0.16, 0.02], "#F4E8CA", "papier", undefined, M, undefined, N); bx(L, [0, 0.215, 0.217], [0.18, 0.03, 0.004], "#6A4526", "mat", undefined, M, undefined, N); bx(L, [0, 0.165, 0.217], [0.12, 0.022, 0.004], "#6A4526", "mat", undefined, M, undefined, N);
}

/** La montre de lumière : `p` = la couronne (tenue du bout des doigts), le cadran pend dessous, face à `ry`. */
export function montre(L: ListeO, p: V3, ry: number, T: number, e = 1, k = 1, bal = 0): V3 {
  const M = tr(null, p, [0, ry, bal], e, "YXZ");
  cy(L, [0, -0.03, 0], [0.09, 0.1, 0.09], "#FFD878", "lum", undefined, M, 0.95 * k, N);
  cy(L, [0, -0.37, 0], [0.6, 0.075, 0.6], "#F2A93A", "lum", [PI / 2, 0, 0], M, 0.92 * k, N);
  pq(L, [0, -0.37, 0.043], [0.52, 0.52], texCadran(true), { M, alpha: true, brut: 1.0 * k });
  for (const [a, l, w] of [[T * 5.2, 0.19, 0.022], [T * 0.9 + 1, 0.13, 0.032]]) bx(L, [Math.sin(a) * l * 0.5, -0.37 + Math.cos(a) * l * 0.5, 0.055], [w, l, 0.01], "#8A4A10", "mat", [0, 0, -a], M, undefined, N);
  sp(L, [0, -0.37, 0.06], [0.045, 0.045, 0.02], "#8A4A10", "mat", undefined, M);
  return pt(M, [0, -0.37, 0.05]);
}
/** Chaîne de lumière : maillons de `a` à `b`, `creux` = mou. `part` 0..1 : partie déjà déroulée. */
export function chaine(L: ListeO, a: V3, b: V3, creux: number, T: number, k = 1): void {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) + creux, n = Math.max(3, Math.min(34, Math.round(d / 0.062)));
  for (let i = 0; i <= n; i++) { const u = i / n, w = 0.012 * Math.sin(T * 17 + i * 1.7) * Math.sin(PI * u); sp(L, [mel(a[0], b[0], u) + w, mel(a[1], b[1], u) - creux * 4 * u * (1 - u) + w, mel(a[2], b[2], u)], i % 2 ? [0.062, 0.062, 0.062] : [0.046, 0.046, 0.046], i % 2 ? "#FFD064" : "#FFF0B8", "lum", undefined, null, 1.05 * k); }
}
/** Pièce : debout sur la tranche si `roule` est donné (angle), sinon à plat. */
export function piece(L: ListeO, p: V3, o: { roule?: number; r?: number; cuivre?: boolean; ry?: number; pen?: number } = {}): void {
  const r = o.r ?? 0.13, c = o.cuivre ? "#C8713C" : "#F0C860", c2 = o.cuivre ? "#E09A62" : "#E6E9EE", M = o.roule === undefined ? tr(null, p, [o.pen ?? 0, o.ry ?? 0, 0]) : tr(null, p, [PI / 2, 0, o.roule], 1, "ZYX");
  cy(L, [0, 0, 0], [2 * r, 0.045, 2 * r], c, "metal", undefined, M, undefined, N);
  for (const s of [-1, 1]) { cy(L, [0, s * 0.019, 0], [1.4 * r, 0.02, 1.4 * r], c2, "metal", undefined, M, undefined, N); bx(L, [0, s * 0.031, 0], [0.2 * r, 0.01, 0.9 * r], o.cuivre ? "#8A4420" : "#A8843A", "mat", undefined, M, undefined, N); }
}
/** Petite voiture (roues à y = 0, avant vers +z), longueur ≈ 0,34 × e. */
export function voiture(L: ListeO, M: M4, c = VERTT, roule = 0, e = 1): void {
  const Q = tr(M, [0, 0, 0], [0, 0, 0], e), B = (p: V3, s: V3, k: string, f: "lisse" | "mat" | "verre" | "lum" = "lisse", r?: V3) => bx(L, p, s, k, f, r, Q, undefined, N);
  B([0, 0.075, 0], [0.18, 0.07, 0.36], c); B([0, 0.14, -0.02], [0.155, 0.075, 0.19], c); B([0, 0.142, -0.02], [0.16, 0.05, 0.15], "#22303A"); B([0, 0.14, 0.075], [0.13, 0.05, 0.012], "#CFE8F0"); B([0, 0.182, -0.02], [0.05, 0.012, 0.19], "#F6F2E4");
  for (const x of [-0.055, 0.055]) B([x, 0.085, 0.181], [0.04, 0.03, 0.01], "#FFF3C0", "mat"); B([0, 0.055, 0.183], [0.17, 0.02, 0.012], "#D8DDE4", "mat");
  for (const x of [-1, 1]) for (const z of [-0.105, 0.105]) { cy(L, [x * 0.09, 0.042, z], [0.085, 0.04, 0.085], "#1C1E24", "mat", [0, roule, PI / 2], Q, undefined, N); cy(L, [x * 0.112, 0.042, z], [0.04, 0.008, 0.04], "#E6E9EE", "mat", [0, 0, PI / 2], Q, undefined, N); }
}
export function billet(L: ListeO, M: M4, e = 1): void { pq(L, [0, 0, 0.004], [0.5 * e, 0.255 * e], texBillet(), { M, rug: 0.9 }); pq(L, [0, 0, -0.004], [0.5 * e, 0.255 * e], texBillet(), { M, rug: 0.9, r: [0, PI, 0] }); }
/** Console de poche : écran vers +z. */
export function console_(L: ListeO, M: M4, on = 1, e = 1): void {
  const Q = tr(M, [0, 0, 0], [0, 0, 0], e); bx(L, [0, 0, 0], [0.82, 0.38, 0.07], "#5B4BC8", "lisse", undefined, Q, undefined, N); for (const s of [-1, 1]) cy(L, [s * 0.38, 0, 0], [0.18, 0.38, 0.09], "#F2B23C", "lisse", undefined, Q, undefined, N);
  bx(L, [0, 0, 0.034], [0.54, 0.33, 0.01], "#14141E", "lisse", undefined, Q, undefined, N); if (on > 0.05) pq(L, [0, 0, 0.042], [0.49, 0.29], texJeu(), { M: Q, brut: 0.95 * on });
  for (const [x, y] of [[-0.35, 0.07], [0.35, -0.07]]) cy(L, [x, y, 0.05], [0.1, 0.03, 0.1], "#1E1E28", "mat", [PI / 2, 0, 0], Q, undefined, N); for (const [x, y, c] of [[0.35, 0.1, "#FF6A7A"], [-0.35, -0.08, "#4FD0B0"]] as Array<[number, number, string]>) cy(L, [x, y, 0.05], [0.06, 0.02, 0.06], c, "lisse", [PI / 2, 0, 0], Q, undefined, N);
}
/** Tirelire cochon : ventre à `M`, groin vers +z. */
export function cochon(L: ListeO, M: M4): void {
  const c = "#F4A0B4", f = "#E27F98"; sp(L, [0, 0.24, 0], [0.42, 0.38, 0.52], c, "lisse", undefined, M); sp(L, [0, 0.27, 0.23], [0.3, 0.28, 0.24], c, "lisse", undefined, M); cy(L, [0, 0.25, 0.35], [0.13, 0.06, 0.11], f, "lisse", [PI / 2, 0, 0], M, undefined, N);
  for (const s of [-1, 1]) { bx(L, [s * 0.1, 0.43, 0.2], [0.1, 0.11, 0.04], f, "lisse", [0.3, 0, s * 0.4], M, undefined, N); sp(L, [s * 0.075, 0.33, 0.33], [0.04, 0.05, 0.02], "#2A1E24", "mat", undefined, M); sp(L, [s * 0.03, 0.25, 0.383], [0.025, 0.035, 0.01], "#8A4458", "mat", undefined, M); for (const z of [-0.13, 0.13]) cy(L, [s * 0.12, 0.05, z], [0.1, 0.12, 0.1], f, "lisse", undefined, M, undefined, N); }
  bx(L, [0, 0.431, -0.04], [0.03, 0.012, 0.16], "#7A3A4C", "mat", undefined, M, undefined, N);
}
/** Ses morceaux : ils s'écartent puis restent au sol. `u` = secondes après le choc. */
export function morceaux(L: ListeO, p: V3, u: number): void {
  const k = 1 - Math.exp(-5 * Math.max(0, u));
  for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.3, r = (0.16 + 0.34 * alea(i * 3)) * k, h = 0.5 * Math.max(0, u) * Math.exp(-7 * u); bx(L, [p[0] + Math.sin(a) * r, p[1] + 0.05 + h, p[2] + Math.cos(a) * r * 0.8], [0.15 + 0.1 * alea(i), 0.045, 0.13 + 0.08 * alea(i * 5)], i % 3 ? "#F4A0B4" : "#E27F98", "lisse", [0.35 * (alea(i * 7) - 0.5) + 6 * h, a, 0.5 * (alea(i * 11) - 0.5)], null, undefined, N); }
  const M = tr(null, [p[0] - 0.4 * k, p[1] - 0.1 + 0.1 * Math.exp(-9 * u), p[2] + 0.26 * k], [0.25, 0.5, 0.5 * k]); sp(L, [0, 0.27, 0.0], [0.3, 0.28, 0.24], "#F4A0B4", "lisse", undefined, M); cy(L, [0, 0.25, 0.13], [0.13, 0.06, 0.11], "#E27F98", "lisse", [PI / 2, 0, 0], M, undefined, N); for (const s of [-1, 1]) { bx(L, [s * 0.1, 0.42, -0.02], [0.1, 0.11, 0.04], "#E27F98", "lisse", [0.3, 0, s * 0.4], M, undefined, N); sp(L, [s * 0.075, 0.32, 0.11], [0.04, 0.05, 0.02], "#2A1E24", "mat", undefined, M); }
}
/** Pièces d'un centime projetées puis posées au sol. */
export function centimes(L: ListeO, p: V3, u: number, n = 14, g = 0): void {
  for (let i = 0; i < n; i++) { const a = alea(g + i * 3) * 2 * PI, r = 0.25 + 0.75 * alea(g + i * 7), k = borne(u / (0.28 + 0.3 * alea(g + i))), h = 0.9 * k * (1 - k) * (0.5 + alea(i * 5)); piece(L, [p[0] + Math.sin(a) * r * k, p[1] + 0.026 + h, p[2] + Math.cos(a) * r * 0.75 * k], { r: 0.075, cuivre: true, ry: a * 3 + 7 * k, pen: k < 1 ? 5 * k : 0 }); }
}
/** Échelle de bibliothèque : roulettes en bas, crochets sur le rail à (y, z). */
export function echelle(L: ListeO, x: number, zBas: number, yHaut: number, zHaut: number, roule = 0): void {
  for (const s of [-1, 1]) { const a: V3 = [x + s * 0.42, 0.14, zBas], b: V3 = [x + s * 0.42, yHaut, zHaut]; tube(L, a, b, 0.11, "#A8672E", "bois"); cy(L, [x + s * 0.42, 0.1, zBas], [0.2, 0.08, 0.2], "#2A2420", "mat", [0, roule, PI / 2], null, undefined, N); cy(L, [b[0], b[1], b[2]], [0.16, 0.1, 0.16], LAITON, "metal", [0, 0, PI / 2], null, undefined, N); }
  const n = Math.round(yHaut / 0.48); for (let i = 1; i < n; i++) { const u = (i * 0.48) / yHaut; bx(L, [x, 0.14 + u * (yHaut - 0.14), mel(zBas, zHaut, u)], [0.82, 0.07, 0.17], "#C98A48", "bois", undefined, null, undefined, N); }
}
export { cable, k01, texCadran };

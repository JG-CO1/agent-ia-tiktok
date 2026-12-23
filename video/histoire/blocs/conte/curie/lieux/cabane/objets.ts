/** Lieu « cabane » : les objets (instruments de l'époque, minerai, sacs, barre de fer, lampe à pétrole) et les effets propres au lieu. PUR. */
import { bx, cy, pq, sp, tube, type ListeO } from "../../../atelier/dessin";
import { texHalo } from "../../../atelier/toile";
import { PI, alea, borne, k01, mel, tr, type M4, type V3 } from "../../../fleurs/poses";
import { LUEUR, LUEUR2 } from "../../commun";

// ------------------------------------------------------------------ Verrerie et instruments (repère `M` : centre du dessous)
/** Fiole conique : `h` = part remplie. */
export function fiole(L: ListeO, M: M4, liquide: string, h = 0.5, e = 1): void {
  cy(L, [0, 0.14 * e, 0], [0.32 * e, 0.28 * e, 0.32 * e], "#D8ECEC", "verre", undefined, M, undefined, false); cy(L, [0, 0.33 * e, 0], [0.21 * e, 0.14 * e, 0.21 * e], "#D8ECEC", "verre", undefined, M, undefined, false); cy(L, [0, 0.47 * e, 0], [0.12 * e, 0.18 * e, 0.12 * e], "#D8ECEC", "verre", undefined, M, undefined, false);
  cy(L, [0, 0.14 * e * h * 2 * 0.98, 0], [0.27 * e, 0.27 * e * h * 2 * 0.98, 0.27 * e], liquide, "lisse", undefined, M, undefined, false); cy(L, [0, 0.57 * e, 0], [0.13 * e, 0.07 * e, 0.13 * e], "#9A6E44", "bois", undefined, M, undefined, false);
}
/** Coupelle de porcelaine. */
export function coupelle(L: ListeO, M: M4, e = 1, c = "#E4DFD2"): void {
  cy(L, [0, 0.025 * e, 0], [0.2 * e, 0.05 * e, 0.2 * e], c, "lisse", undefined, M, undefined, false); cy(L, [0, 0.075 * e, 0], [0.34 * e, 0.06 * e, 0.34 * e], c, "lisse", undefined, M, undefined, false); cy(L, [0, 0.108 * e, 0], [0.29 * e, 0.012 * e, 0.29 * e], "#C9C2B2", "lisse", undefined, M, undefined, false);
}
/** Balance de précision en laiton, plateaux au bout de chaînettes ; `pen` = inclinaison du fléau. Renvoie le centre des deux plateaux (repère monde si `M` l'est). */
export function balance(L: ListeO, M: M4, pen = 0, e = 1): [M4, M4] {
  const N = tr(M, [0, 0, 0], undefined, e), c = "#C8963C", F = tr(N, [0, 0.98, 0], [0, 0, pen]);
  bx(L, [0, 0.05, 0], [1.1, 0.1, 0.44], "#5A3A26", "bois", undefined, N, undefined, "balance"); cy(L, [0, 0.54, 0], [0.06, 0.92, 0.06], c, "metal", undefined, N, undefined, false); sp(L, [0, 1.03, 0], [0.11, 0.11, 0.11], c, "metal", undefined, N);
  bx(L, [0, 0, 0], [1.0, 0.045, 0.05], c, "metal", undefined, F, undefined, false); bx(L, [0, -0.17, 0.03], [0.02, 0.34, 0.012], "#3A2A1A", "metal", undefined, F, undefined, false);
  const R: M4[] = [];
  for (const s of [-1, 1]) {
    const x = s * 0.48 * Math.cos(pen), y = 0.98 + s * 0.48 * Math.sin(pen), P = tr(N, [x, y - 0.56, 0]);
    for (let i = 0; i < 3; i++) { const a = (i * 2 * PI) / 3 + 0.5; const q = tr(P, [Math.cos(a) * 0.09, 0.28, Math.sin(a) * 0.09], [-Math.sin(a) * 0.32, 0, Math.cos(a) * 0.32]); cy(L, [0, 0, 0], [0.012, 0.58, 0.012], c, "metal", undefined, q, undefined, false); }
    cy(L, [0, 0, 0], [0.4, 0.025, 0.4], "#E0B456", "metal", undefined, P, undefined, false); cy(L, [0, 0.016, 0], [0.34, 0.01, 0.34], "#B8862E", "metal", undefined, P, undefined, false);
    R.push(P);
  }
  return [R[0], R[1]];
}
/** Électromètre : boîtier de bois, cadran, aiguille `k` (−1..1). Face vers +z. */
export function electrometre(L: ListeO, M: M4, k: number): void {
  bx(L, [0, 0.3, 0], [0.84, 0.6, 0.44], "#6A4228", "bois", undefined, M, undefined, "appareil"); bx(L, [0, 0.63, 0], [0.92, 0.07, 0.52], "#7E5436", "bois", undefined, M, undefined, false);
  cy(L, [0, 0.31, 0.225], [0.52, 0.04, 0.52], "#C8963C", "metal", [PI / 2, 0, 0], M, undefined, false); cy(L, [0, 0.31, 0.24], [0.45, 0.04, 0.45], "#F4ECD8", "papier", [PI / 2, 0, 0], M, undefined, false);
  for (let i = 0; i < 9; i++) { const a = -1.1 + i * 0.275; bx(L, [Math.sin(a) * 0.18, 0.27 + Math.cos(a) * 0.18, 0.263], [0.014, i % 4 ? 0.04 : 0.065, 0.006], "#3A2A20", "mat", [0, 0, -a], M, undefined, false); }
  const a = 1.05 * k, A = tr(M, [0, 0.27, 0.27], [0, 0, -a]); bx(L, [0, 0.09, 0], [0.018, 0.2, 0.008], "#B8322E", "lisse", undefined, A, undefined, false); cy(L, [0, 0, 0], [0.05, 0.02, 0.05], "#3A2A20", "metal", [PI / 2, 0, 0], A, undefined, false);
  cy(L, [0.24, 0.8, 0], [0.05, 0.3, 0.05], "#C8963C", "metal", undefined, M, undefined, false); cy(L, [0.24, 0.97, 0], [0.34, 0.03, 0.34], "#E0B456", "metal", undefined, M, undefined, false); cy(L, [-0.24, 0.76, 0], [0.16, 0.2, 0.16], "#D8ECEC", "verre", undefined, M, undefined, false);
}
/** Lampe à pétrole : `on` 0..1. Renvoie la flamme. */
export function lampePetrole(L: ListeO, p: V3, on: number, T: number): V3 {
  cy(L, [p[0], p[1] + 0.04, p[2]], [0.32, 0.08, 0.32], "#B8862E", "metal", undefined, null, undefined, false); sp(L, [p[0], p[1] + 0.2, p[2]], [0.32, 0.26, 0.32], "#C8963C", "metal"); cy(L, [p[0], p[1] + 0.35, p[2]], [0.16, 0.08, 0.16], "#8A6420", "metal", undefined, null, undefined, false);
  cy(L, [p[0], p[1] + 0.63, p[2]], [0.2, 0.5, 0.2], "#F4ECD8", "verre", undefined, null, undefined, false); cy(L, [p[0] + 0.12, p[1] + 0.34, p[2]], [0.03, 0.16, 0.03], "#8A6420", "metal", [0, 0, PI / 2], null, undefined, false);
  if (on > 0.04) { const v = 1 + 0.08 * Math.sin(T * 13) + 0.05 * Math.sin(T * 23); sp(L, [p[0], p[1] + 0.5, p[2]], [0.075 * on, 0.18 * v * on, 0.075 * on], "#FFC060", "lum", undefined, null, 1.5); }
  return [p[0], p[1] + 0.52, p[2]];
}
/** Sac de toile bourré de minerai, couché. */
export function sac(L: ListeO, p: V3, ry: number, e = 1, g = 0, solide = false): void {
  const M = tr(null, p, [0, ry, 0], e), c = ["#A88A5E", "#9A7C52", "#B4966A", "#8E7048"][Math.floor(alea(g * 7) * 4)];
  bx(L, [0, 0.21, 0], [0.86, 0.4, 0.62], c, "laine", [0, 0, 0.03 * (alea(g) - 0.5)], M, undefined, solide ? "sac" : false); bx(L, [0, 0.22, 0], [0.98, 0.28, 0.5], c, "laine", undefined, M, undefined, false); bx(L, [0, 0.22, 0], [0.66, 0.3, 0.7], c, "laine", undefined, M, undefined, false);
  bx(L, [0.52, 0.23, 0], [0.12, 0.14, 0.2], "#7E623C", "laine", [0.1, 0, 0.2], M, undefined, false); bx(L, [0.1, 0.405, 0.05], [0.3, 0.02, 0.24], "#8A6E48", "tissu", [0, 0.4 * alea(g * 3), 0], M, undefined, false);
}
/** Un caillou sombre (deux blocs), en un point quelconque. */
export function roche(L: ListeO, p: V3, e: number, g: number): void {
  const r: V3 = [alea(g) * 1.4, alea(g * 3) * 3, alea(g * 5) * 1.2];
  bx(L, p, [e, e * 0.8, e * 0.9], ["#3A3834", "#2C2A28", "#46423C", "#34302C"][Math.floor(alea(g * 7) * 4)], "pierre", r, null, undefined, false);
  bx(L, [p[0] + 0.2 * e, p[1] + 0.14 * e, p[2] + 0.12 * e], [e * 0.66, e * 0.66, e * 0.6], "#4A4640", "pierre", [r[2], r[0], r[1]], null, undefined, false);
  if (alea(g * 11) < 0.4) bx(L, [p[0] - 0.12 * e, p[1] + 0.36 * e, p[2] + 0.3 * e], [e * 0.16, e * 0.05, e * 0.14], "#A8A49A", "metal", r, null, undefined, false);
}
/** Pomme de terre avec ses yeux. */
export function patate(L: ListeO, p: V3, e: number, g: number): void {
  const N = tr(null, p, [0.3 * alea(g), alea(g * 3) * 3, 0.4 * (alea(g * 5) - 0.5)]);
  sp(L, [0, 0, 0], [e * 1.25, e * 0.86, e * 0.9], ["#C89A5A", "#BE8E4E", "#D2A666"][g % 3], "mat", undefined, N); sp(L, [e * 0.22, e * 0.05, 0], [e * 0.86, e * 0.78, e * 0.84], ["#C89A5A", "#BE8E4E", "#D2A666"][g % 3], "mat", undefined, N);
  for (let i = 0; i < 5; i++) { const a = i * 1.9 + g; sp(L, [Math.cos(a) * e * 0.42, e * 0.24 + 0.08 * e * Math.sin(a * 3), Math.sin(a) * e * 0.33], [e * 0.1, e * 0.05, e * 0.1], "#8A5E30", "mat", undefined, N); }
}
/** Tas sur la petite table : cailloux ou patates (`k` = échelle d'apparition). */
export function tas(L: ListeO, c: V3, patates: boolean, k = 1): void {
  if (k < 0.03) return;
  const P: Array<[number, number, number, number]> = [[-0.62, 0.17, 0.05, 0.36], [-0.24, 0.18, 0.2, 0.4], [0.18, 0.18, 0.12, 0.42], [0.56, 0.17, 0.02, 0.36], [-0.4, 0.17, -0.26, 0.38], [0.02, 0.17, -0.24, 0.38], [0.42, 0.17, -0.28, 0.36], [-0.3, 0.46, 0.0, 0.34], [0.08, 0.48, -0.04, 0.38], [0.4, 0.46, -0.08, 0.32], [0.0, 0.76, -0.05, 0.3]];
  P.forEach(([x, y, z, e], i) => { const q: V3 = [c[0] + x, c[1] + y * k, c[2] + z]; if (patates) patate(L, q, e * k, i + 3); else roche(L, q, e * k, i * 7 + 2); });
}
/** Barre de fer entre deux points (haut, bas). */
export function barre(L: ListeO, a: V3, b: V3): void {
  tube(L, a, b, 0.095, "#4A4C52", "metal");
  const n = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), u: V3 = [(b[0] - a[0]) / n, (b[1] - a[1]) / n, (b[2] - a[2]) / n];
  tube(L, [a[0] - u[0] * 0.02, a[1] - u[1] * 0.02, a[2] - u[2] * 0.02], [a[0] + u[0] * 0.12, a[1] + u[1] * 0.12, a[2] + u[2] * 0.12], 0.13, "#5C5E64", "metal");
  tube(L, [b[0] - u[0] * 0.75, b[1] - u[1] * 0.75, b[2] - u[2] * 0.75], b, 0.105, "#5A4632", "pierre");
}
/** Un cheval qui passe la tête : `M` = base de l'encolure, regard vers +z. */
export function cheval(L: ListeO, M: M4, T: number): void {
  const c = "#8A5A34", d = "#5A3820", B = (p: V3, s: V3, k = c, r?: V3, N = M) => bx(L, p, s, k, "mat", r, N, undefined, false);
  B([0, -0.1, -0.55], [0.72, 1.15, 0.9], c, [0.7, 0, 0]); B([0, 0.42, -0.1], [0.56, 0.9, 0.62], c, [0.6, 0, 0]);
  const m = Math.sin(T * 9), H = tr(M, [0, 0.86, 0.26], [0.42 + 0.04 * Math.sin(T * 2.2), 0.12 * Math.sin(T * 1.3), 0]);
  B([0, 0, 0.1], [0.5, 0.52, 0.62], c, undefined, H); B([0, -0.06, 0.6], [0.4, 0.4, 0.62], "#96653C", undefined, H); B([0, -0.09, 0.95], [0.42, 0.36, 0.22], "#B8875E", undefined, H); B([0, -0.29 - 0.03 * m, 0.72], [0.34, 0.12, 0.5], "#96653C", [0.05 + 0.06 * m, 0, 0], H);
  B([0, 0.14, 0.42], [0.14, 0.26, 0.7], "#F2E8D8", undefined, H);
  for (const s of [-1, 1]) { B([s * 0.17, 0.38, -0.06], [0.12, 0.28, 0.1], d, [0, 0, -s * 0.2], H); sp(L, [s * 0.25, 0.09, 0.26], [0.08, 0.13, 0.13], "#1A1210", "lisse", undefined, H); sp(L, [s * 0.28, 0.12, 0.29], [0.03, 0.04, 0.04], "#FFFFFF", "lisse", undefined, H); B([s * 0.12, -0.04, 1.065], [0.07, 0.08, 0.02], d, undefined, H); }
  for (let i = 0; i < 6; i++) B([0, 0.36 - i * 0.02, -0.02 - i * 0.12], [0.14, 0.26, 0.15], d, [0.1 * i, 0, 0], H); for (let i = 0; i < 5; i++) B([0, 0.72 - i * 0.24, -0.42 - i * 0.1], [0.16, 0.3, 0.24], d, [0.5, 0, 0]);
  B([0, 0.3, 0.33], [0.18, 0.2, 0.1], d, [0.3, 0, 0], H);
  for (let i = 0; i < 5; i++) tube(L, ptH(H, [0.1 - i * 0.05, -0.26, 1.0]), ptH(H, [0.26 - i * 0.16, -0.36 - 0.03 * m + 0.03 * (i % 2), 1.26]), 0.02, "#E0C070", "sans");
}
const ptH = (M: M4, p: V3): V3 => { const e = M.elements; return [e[0] * p[0] + e[4] * p[1] + e[8] * p[2] + e[12], e[1] * p[0] + e[5] * p[1] + e[9] * p[2] + e[13], e[2] * p[0] + e[6] * p[1] + e[10] * p[2] + e[14]]; };
/** Feuille de papier volante. */
export function feuille(L: ListeO, p: V3, r: V3, e = 1): void {
  bx(L, p, [0.42 * e, 0.012, 0.56 * e], "#F4ECD6", "papier", r, null, undefined, false); const N = tr(null, p, r); for (let i = 0; i < 4; i++) bx(L, [-0.02, 0.008, -0.18 * e + i * 0.1 * e], [0.3 * e, 0.004, 0.016 * e], "#6A6E8A", "papier", undefined, N, undefined, false);
}

// ------------------------------------------------------------------ Lumières et effets
/** Lueur douce tournée vers la caméra (jamais devant un visage). */
export function halo(L: ListeO, p: V3, e: number, cam: V3, force: number): void {
  if (force < 0.05) return;
  L.p.push({ m: tr(null, p, [0, Math.atan2(cam[0] - p[0], cam[2] - p[2]), 0], [e, e, 1]), tex: texHaloVert(), alpha: true, additif: true, opac: Math.round(force * 20) / 20, brut: 1 });
}
const texHaloVert = texHalo;
/** Point luisant de radium dans une coupelle ou une fiole : noyau + deux grains. */
export function luisant(L: ListeO, p: V3, e: number, k: number, g: number): void {
  if (k < 0.03) return;
  sp(L, p, [e * k, e * 0.6 * k, e * k], LUEUR, "lum", undefined, null, 1.35 * k); sp(L, [p[0] + 0.05 * (alea(g) - 0.5), p[1] + 0.02, p[2] + 0.06], [e * 0.4 * k, e * 0.4 * k, e * 0.4 * k], LUEUR2, "lum", undefined, null, 1.5 * k);
}
/** Première étincelle (polonium) : or et blanc, jamais verte. `t0` = naissance. */
export function etincelle(L: ListeO, T: number, t0: number, p: V3, e = 1): void {
  const u = T - t0; if (u < 0) return;
  const k = k01(u, 0, 0.12) * mel(1, 0.62, k01(u, 0.15, 0.7)), v = 1 + 0.12 * Math.sin(T * 11) + 0.08 * Math.sin(T * 17);
  sp(L, p, [0.12 * e * k, 0.12 * e * k, 0.12 * e * k], "#FFF4D0", "lum", undefined, null, 1.9);
  for (let i = 0; i < 4; i++) { const l = (i % 2 ? 0.34 : 0.62) * e * k * v; bx(L, p, [l, 0.018 * e, 0.018 * e], i % 2 ? "#FFD27A" : "#FFF0C0", "lum", [0, 0, (i * PI) / 4 + 0.15 * u], null, 1.7, false); }
  for (let i = 0; i < 16; i++) { const w = (u * (0.7 + 0.6 * alea(i)) + alea(i * 3)) % 1, a = alea(i * 7) * 2 * PI, r = 0.42 * e * w, s = 0.03 * e * (1 - w) * borne(u * 4); sp(L, [p[0] + Math.cos(a) * r, p[1] + 0.06 + r * (0.5 + 0.9 * alea(i * 5)) - 0.3 * w * w * e, p[2] + Math.sin(a) * r * 0.6], [s, s, s], i % 2 ? "#FFD27A" : "#FFFFFF", "lum", undefined, null, 1.7); }
}
/** Montagne de sacs : `k(j)` 0..1 = pose du rang j ; elle touche le toit au dernier rang. Rangs en retrait, derrière z = −0,6. */
export const RANGS = 14;
export function montagne(L: ListeO, pose: (j: number, u: number) => number): void {
  for (let j = 0; j < RANGS; j++) {
    const w = 7.0 * (1 - (j / RANGS) ** 1.35 * 0.86), n = Math.max(1, Math.round((2 * w) / 0.98)), z = -0.9 - j * 0.24, y = j * 0.41;
    let vu = 0;
    for (let i = 0; i < n; i++) {
      const g = j * 37 + i, u = alea(g * 3), k = pose(j, u); if (k <= 0) continue;
      vu = Math.max(vu, k);
      const x = -w + (i + 0.5) * ((2 * w) / n) + 0.16 * (alea(g) - 0.5), chute = (1 - k) * (1 - k) * 2.4 + 0.07 * Math.sin(borne((k - 0.8) * 5) * PI);
      sac(L, [x, y + chute, z + 0.2 * (alea(g * 5) - 0.5)], 0.22 * (alea(g * 7) - 0.5), 1.04, g);
      if (alea(g * 11) < 0.3 && k > 0.98) roche(L, [x + 0.3, y + 0.52, z + 0.32], 0.24, g);
    }
    if (vu > 0.98) bx(L, [0, y + 0.2, z - 0.6], [2 * w - 0.5, 0.42, 0.8], "#5E4A32", "laine", undefined, null, undefined, false);
  }
}
/** Pied de la montagne : cailloux noirs qui ont roulé jusque devant. */
export function eboulis(L: ListeO, k = 1): void {
  const n = Math.floor(74 * k);
  for (let i = 0; i < n; i++) { const a = (alea(i * 3) - 0.5) * 2, e = 0.2 + 0.34 * alea(i * 7) ** 2; roche(L, [a * 6.6, e * 0.36, -0.55 + 1.5 * alea(i * 5) ** 1.8 * (Math.abs(a) > 0.24 ? 1 : 0.25)], e, i * 5 + 1); }
}
export { pq };

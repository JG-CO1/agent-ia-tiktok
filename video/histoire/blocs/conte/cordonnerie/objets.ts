/** « Mes chaussures marchent toutes seules… » (cordonnerie-soeur) — les objets : LES BASKETS (oreilles = lacets, langue, bout qui renifle : jamais de visage), nattes, écharpe, vélo, valise, carnet, enclume, chien… PUR. */
import { PI, alea, mel, pt, tr, type M4, type V3 } from "../fleurs/poses";
import { bx, cy, nuance, pq, sp, tube, type ListeO } from "./outils";
import { texEcranAnais, texEmpreinte } from "./toile";

export const BORD = "#9A1F3E", CREME = "#FFF3DC", ROUX = "#D8622A", OR = "#FFC84A";
const h = (T: number, f: number, g = 0) => Math.sin(T * f + g);
/** Repère posé en `a`, axe +y vers `b`. */
export function vers(a: V3, b: V3): M4 { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], dh = Math.hypot(dx, dz); return tr(null, a, [Math.atan2(dh, dy), Math.atan2(dx, dz), 0], 1, "YXZ"); }

export type Jeu = { /** lacets : 0 = tombants, 1 = dressés comme des oreilles */ lac?: number; /** languette dressée 0..1 */ lang?: number; /** bout relevé (rad) : il renifle, il bat la mesure */ nez?: number; /** avant la cordonnerie : le trou, et l'orteil qui salue (0 = rentré) */ trou?: boolean; orteil?: number; salut?: number };
/** Une basket montante dans le repère de la cheville (dessous de semelle à −0,137). `c` = 1 gauche (celle du trou, puis de la pièce dorée), −1 droite. */
export function basket(L: ListeO, M: M4, c: 1 | -1, T: number, j: Jeu = {}): void {
  const { lac = 0.35, lang = 0.3, nez = 0 } = j, B = (p: V3, s: V3, k: string, f: Parameters<typeof bx>[4] = "tissu", r?: V3, m = M) => bx(L, p, s, k, f, r, m, undefined, false);
  B([0, -0.1, 0.05], [0.5, 0.072, 0.8], CREME, "mat"); B([0, -0.052, 0.05], [0.514, 0.028, 0.81], OR, "mat"); // semelle et liseré
  B([0, 0.02, 0.06], [0.478, 0.17, 0.78], BORD); B([0, 0.12, 0.13], [0.44, 0.17, 0.46], BORD, "tissu", [0.42, 0, 0]);
  B([0, 0.17, -0.13], [0.5, 0.32, 0.42], BORD); B([0, 0.335, -0.13], [0.53, 0.07, 0.45], CREME, "laine"); B([0, 0.14, -0.35], [0.3, 0.3, 0.035], CREME, "cuir");
  for (const s of [-1, 1]) { B([s * 0.254, 0.13, -0.1], [0.02, 0.2, 0.24], nuance(BORD, 0.78)); sp(L, [s * 0.262, 0.16, -0.1], [0.03, 0.13, 0.13], OR, "mat", undefined, M); }
  // le bout : il pivote (renifle, bat la mesure)
  const N = tr(M, [0, -0.07, 0.43], [-nez, 0, 0]);
  B([0, -0.03, 0.16], [0.5, 0.072, 0.34], CREME, "mat", undefined, N); B([0, 0.018, 0.16], [0.514, 0.028, 0.35], OR, "mat", undefined, N); B([0, 0.075, 0.11], [0.47, 0.13, 0.26], BORD, "tissu", undefined, N); sp(L, [0, 0.06, 0.2], [0.47, 0.24, 0.3], CREME, "mat", undefined, N); sp(L, [0, 0.12, 0.04], [0.44, 0.17, 0.32], BORD, "tissu", undefined, N);
  if (c > 0 && j.trou) {
    sp(L, [0.0, 0.165, 0.14], [0.26, 0.1, 0.26], "#2A0C16", "mat", undefined, N); for (let i = 0; i < 9; i++) { const a = (i * 2 * PI) / 9; bx(L, [0.135 * Math.sin(a), 0.2, 0.14 + 0.135 * Math.cos(a)], [0.018, 0.06, 0.018], i % 2 ? CREME : nuance(BORD, 1.3), "laine", [0.5 * Math.cos(a), 0, -0.5 * Math.sin(a)], N, undefined, false); }
    const o = j.orteil ?? 0; if (o > 0.02) { const O = tr(N, [0, 0.13, 0.14], [mel(0.9, 0.12, o), 0, 0.42 * (j.salut ?? 0)]); sp(L, [0, 0.12 * o, 0], [0.17, 0.32 * o + 0.05, 0.17], "#F6CDAE", "peau", undefined, O); sp(L, [0, 0.25 * o, 0], [0.18, 0.16, 0.17], "#F6CDAE", "peau", undefined, O); bx(L, [0, 0.29 * o, 0.07], [0.1, 0.07, 0.03], "#FFE6DA", "lisse", [-0.35, 0, 0], O, undefined, false); }
  } else if (c > 0) { // la pièce de cuir doré, cousue
    bx(L, [0.02, 0.185, 0.13], [0.25, 0.028, 0.22], "#E8A53C", "cuir", [0.1, 0.25, 0], N, undefined, false); for (let i = 0; i < 6; i++) bx(L, [0.02 + (i % 3 - 1) * 0.085, 0.204, 0.13 + (i < 3 ? -0.08 : 0.08)], [0.05, 0.014, 0.014], "#5A2A14", "mat", [0.1, 0.25, 0], N, undefined, false);
  }
  // languette
  const G = tr(M, [0, 0.2, 0.09], [mel(0.42, -0.42, lang), 0, 0]); B([0, 0.16, 0], [0.27, 0.36, 0.06], "#C8475F", "tissu", undefined, G); B([0, 0.27, 0.034], [0.15, 0.1, 0.014], OR, "mat", undefined, G);
  // lacets croisés, et la boucle : deux oreilles
  for (let i = 0; i < 3; i++) B([0, 0.235 - i * 0.052, 0.15 + i * 0.105], [0.33, 0.034, 0.045], "#FFFFFF", "laine", [0.42, (i % 2 ? -1 : 1) * 0.16, 0]);
  sp(L, [0, 0.27, 0.19], [0.1, 0.09, 0.1], "#FFFFFF", "laine", undefined, M);
  for (const s of [-1, 1]) {
    const O = tr(M, [s * 0.035, 0.28, 0.19], [mel(0.35, -0.12, lac) + 0.07 * h(T, 11, s + c), 0, -s * (mel(1.95, 0.32, lac) + 0.08 * h(T, 9, s * 2 + c))]);
    sp(L, [0, 0.2, 0], [0.15, 0.42, 0.075], "#FFFFFF", "laine", undefined, O); sp(L, [0, 0.21, 0.026], [0.075, 0.28, 0.05], "#FFB9C4", "laine", undefined, O);
    tube(L, pt(M, [s * 0.05, 0.25, 0.22]), pt(M, [s * 0.2, 0.05, 0.33]), 0.03 * Math.hypot(M.elements[0], M.elements[1], M.elements[2]), "#FFFFFF", "laine");
  }
}
/** La paire vide, posée (repère au sol, pointes vers +z). */
export function paire(L: ListeO, M: M4, T: number, g: Jeu = {}, d: Jeu = g, ec = 0.3): void { basket(L, tr(M, [ec, 0.137, 0]), 1, T, g); basket(L, tr(M, [-ec, 0.137, 0]), -1, T, d); }
/** Deux nattes : `vent` 0 = elles pendent, 1 = à l'horizontale derrière ; `cote` = déport latéral. */
export function nattes(L: ListeO, H: M4, T: number, vent = 0, cote = 0, n = 6, noeud = "#FFD24A"): void {
  for (const s of [-1, 1]) {
    let p: V3 = [s * 0.42, 0.42, -0.24]; cy(L, [s * 0.43, 0.47, -0.24], [0.2, 0.09, 0.2], noeud, "tissu", [0, 0, PI / 2 - s * 0.3], H, undefined, false);
    for (let i = 0; i < n; i++) {
      const a = mel(0.12, 1.5, vent) + (0.05 + 0.2 * vent) * h(T, mel(2.4, 17, vent), s * 0.8 - i * 0.9), l = 0.165, e = 0.25 - 0.018 * i, q: V3 = [p[0] + s * 0.02 + 0.13 * cote, p[1] - Math.cos(a) * l, p[2] - Math.sin(a) * l + 0.02 * (1 - vent)];
      sp(L, q, [e, e * 1.02, e], i % 2 ? "#EE7C38" : ROUX, "laine", undefined, H); p = q;
    }
    sp(L, [p[0], p[1], p[2]], [0.17, 0.1, 0.17], noeud, "tissu", undefined, H); sp(L, [p[0] + 0.06 * cote, p[1] - 0.12 * (1 - vent), p[2] - 0.13 * vent], [0.17, 0.17, 0.17], ROUX, "laine", undefined, H);
  }
}
/** L'écharpe bordeaux d'Anaïs : `gros` = épaisseur (hiver), `raies` = seconde couleur, `vent` = bout qui flotte. */
export function echarpe(L: ListeO, Ts: M4, T: number, gros = 1, raies?: string, vent = 0): void {
  const c = "#A8203F", c2 = raies ?? "#C43A58"; bx(L, [0, 0.98, 0.0], [0.74 * mel(0.92, 1, gros), 0.2 + 0.1 * gros, 0.7], c, "laine", undefined, Ts, undefined, false); bx(L, [0, 1.02 + 0.03 * gros, 0.02], [0.8, 0.09, 0.76], c2, "laine", [0.06, 0, 0.05], Ts, undefined, false);
  const F = tr(Ts, [0.2, 0.92, 0.34], [-0.1 - 1.2 * vent, 0, 0.08 + 0.05 * h(T, 3)]); for (let i = 0; i < 4; i++) bx(L, [0, -0.12 - i * 0.17, 0.01 * i], [0.24, 0.18, 0.07], i % 2 ? c2 : c, "laine", [0.05 * h(T, 4 + 8 * vent, i), 0, 0], F, undefined, false); for (let i = 0; i < 4; i++) bx(L, [-0.09 + i * 0.06, -0.75, 0.03], [0.03, 0.12, 0.03], c2, "laine", undefined, F, undefined, false);
}
/** Cartable bleu (dos), bretelles. */
export function cartable(L: ListeO, Ts: M4, c = "#2F74C8"): void { bx(L, [0, 0.5, -0.46], [0.8, 0.82, 0.34], c, "cuir", undefined, Ts, undefined, false); bx(L, [0, 0.66, -0.645], [0.74, 0.46, 0.06], nuance(c, 1.2), "cuir", undefined, Ts, undefined, false); for (const s of [-1, 1]) { bx(L, [s * 0.22, 0.42, -0.69], [0.09, 0.2, 0.04], OR, "metal", undefined, Ts, undefined, false); bx(L, [s * 0.31, 0.58, 0.0], [0.11, 0.86, 0.57], nuance(c, 0.75), "cuir", undefined, Ts, undefined, false); } }
/** Cartable posé. */
export function cartablePose(L: ListeO, p: V3, ry: number, c = "#2F74C8"): void { const M = tr(null, p, [0, ry, 0], 0.94); bx(L, [0, 0.38, 0], [0.8, 0.76, 0.34], c, "cuir", [-0.08, 0, 0], M, undefined, false); bx(L, [0, 0.53, 0.18], [0.74, 0.42, 0.06], nuance(c, 1.2), "cuir", [-0.08, 0, 0], M, undefined, false); for (const s of [-1, 1]) bx(L, [s * 0.22, 0.3, 0.21], [0.09, 0.18, 0.04], OR, "metal", [-0.08, 0, 0], M, undefined, false); }
/** Une paire d'empreintes de lumière, à plat (repère au sol, pointes vers +z local). `k` = éclat 0..1. */
export function empreintes(L: ListeO, p: V3, ry: number, k: number, e = 1, ec = ECART_OR): void {
  if (k < 0.03) return; const o = Math.round(Math.min(1, k) * 20) / 20;
  for (const s of [-1, 1]) L.p.push({ m: tr(null, [p[0] + Math.cos(ry) * ec * e * s, p[1], p[2] - Math.sin(ry) * ec * e * s], [-PI / 2, 0, ry + PI], [0.66 * e * s, 1.0 * e, 1]), tex: texEmpreinte(), alpha: true, additif: true, opac: o, brut: 1.15 });
}
const ECART_OR = 0.22;
/** Chaussure dépareillée d'étagère : `t` = tangage (elle bat du pied). */
const VRAC = ["#E8483A", "#2F9A56", "#3A78C8", "#F2B830", "#8E4AC8", "#F07FA8", "#6A4630", "#2EA8A0", "#F2E8D4", "#D8743A"];
export function vrac(L: ListeO, p: V3, ry: number, i: number, bat: number, e = 1): void {
  const c = VRAC[Math.floor(alea(i * 7) * 10)], c2 = VRAC[Math.floor(alea(i * 13) * 10)], g = i % 4, M = tr(null, p, [0, ry, 0], e), A = tr(M, [0, 0, -0.18], [-bat, 0, 0]), B = (q: V3, s: V3, k: string, f: Parameters<typeof bx>[4] = "cuir", r?: V3) => bx(L, q, s, k, f, r, A, undefined, false);
  B([0, 0.03, 0.18], [0.24, 0.06, 0.56], g === 2 ? "#3A2418" : CREME, "mat"); B([0, 0.12, 0.2], [0.22, 0.13, 0.5], c); B([0, g === 1 ? 0.3 : 0.2, 0.03], [0.23, g === 1 ? 0.42 : 0.24, 0.24], g === 3 ? c2 : c); if (g === 1) B([0, 0.5, 0.03], [0.26, 0.07, 0.27], c2, "laine"); else sp(L, [0, 0.2, 0.2], [0.1, 0.08, 0.1], g === 0 ? "#FFFFFF" : c2, "laine", undefined, A);
}
/** L'enclume sur son billot. */
export function enclume(L: ListeO, p: V3, H: number): void {
  cy(L, [p[0], 0.36, p[2]], [0.86, 0.72, 0.86], "#9A6436", "bois", undefined, null, undefined, "billot"); cy(L, [p[0], 0.73, p[2]], [0.8, 0.03, 0.8], "#D8A468", "bois", undefined, null, undefined, false); cy(L, [p[0], 0.2, p[2]], [0.9, 0.08, 0.9], "#5A6472", "metal", undefined, null, undefined, false); bx(L, [p[0], 0.81, p[2]], [0.62, 0.14, 0.44], "#5E6876", "metal", undefined, null, undefined, false); bx(L, [p[0], 0.94, p[2]], [0.34, 0.16, 0.26], "#6E7886", "metal", undefined, null, undefined, false); bx(L, [p[0], H - 0.08, p[2]], [0.86, 0.16, 0.36], "#8A96A6", "metal", undefined, null, undefined, "enclume"); cy(L, [p[0] + 0.54, H - 0.08, p[2]], [0.15, 0.36, 0.2], "#8A96A6", "metal", [0, 0, PI / 2], null, undefined, false);
}
export function marteau(L: ListeO, M: M4): void { cy(L, [0, 0.24, 0], [0.075, 0.7, 0.075], "#C88A4A", "bois", undefined, M, undefined, false); bx(L, [0, 0.58, 0.05], [0.16, 0.17, 0.42], "#7A8696", "metal", undefined, M, undefined, false); }
/** Le vélo d'Anaïs, beaucoup trop grand (repère au sol, avance vers +x local). */
export function velo(L: ListeO, M: M4, a: number): void {
  const R = 0.66, P = (q: V3) => pt(M, q), C = "#2EA8B8", T_ = (p: V3, q: V3, e: number, c = C) => tube(L, P(p), P(q), e, c, "metal"), av: V3 = [1.08, R, 0], ar: V3 = [-1.0, R, 0], ped: V3 = [-0.12, 0.55, 0], sel: V3 = [-0.42, 1.62, 0], gui: V3 = [0.74, 1.78, 0];
  for (const c of [av, ar]) { for (let i = 0; i < 18; i++) { const u = (i * PI) / 9, v = ((i + 1) * PI) / 9; T_([c[0] + R * Math.cos(u), c[1] + R * Math.sin(u), 0], [c[0] + R * Math.cos(v), c[1] + R * Math.sin(v), 0], 0.1, "#2E3040"); } for (let i = 0; i < 8; i++) { const u = a + (i * PI) / 4; T_(c, [c[0] + (R - 0.04) * Math.cos(u), c[1] + (R - 0.04) * Math.sin(u), 0], 0.02, "#E8ECF0"); } cy(L, c, [0.14, 0.16, 0.14], "#C8CCD4", "metal", [PI / 2, 0, 0], M, undefined, false); }
  T_(ar, ped, 0.07); T_(ped, sel, 0.08); T_(ar, [-0.36, 1.42, 0], 0.06); T_(ped, [0.68, 1.36, 0], 0.09); T_([-0.36, 1.4, 0], [0.7, 1.48, 0], 0.08); T_(av, gui, 0.08); T_([0.78, 1.8, -0.42], [0.78, 1.8, 0.42], 0.06, "#C8CCD4"); for (const s of [-1, 1]) { T_([0.78, 1.8, s * 0.42], [0.6, 1.8, s * 0.5], 0.09, "#E8483A"); }
  bx(L, sel, [0.5, 0.1, 0.28], "#8A4A26", "cuir", [0, 0, 0.05], M, undefined, false); cy(L, ped, [0.34, 0.05, 0.34], "#C8CCD4", "metal", [PI / 2, 0, 0], M, undefined, false); for (const s of [-1, 1]) { const q: V3 = [ped[0] + s * 0.28 * Math.cos(a), ped[1] + s * 0.28 * Math.sin(a), s * 0.16]; T_([ped[0], ped[1], s * 0.1], q, 0.045, "#C8CCD4"); bx(L, [q[0], q[1], s * 0.24], [0.24, 0.05, 0.16], "#2E3040", "mat", undefined, M, undefined, false); }
  // panier et sonnette dorée
  bx(L, [1.02, 1.5, 0], [0.44, 0.36, 0.5], "#D8A05A", "bois", undefined, M, undefined, false); for (let i = 0; i < 3; i++) bx(L, [1.02, 1.4 + i * 0.1, 0], [0.46, 0.03, 0.52], "#A8703A", "bois", undefined, M, undefined, false); sp(L, [0.74, 1.88, 0.24], [0.15, 0.12, 0.15], OR, "metal", undefined, M);
  T_([-0.12, 0.5, 0], [-0.3, 0.02, 0.4], 0.05, "#C8CCD4");
}
export function valise(L: ListeO, p: V3, ry: number, pen = 0): void { const M = tr(null, p, [pen, ry, 0], 1, "YXZ"); bx(L, [0, 0.62, 0], [0.8, 1.0, 0.4], "#F2B830", "lisse", undefined, M, undefined, false); for (let i = 0; i < 3; i++) bx(L, [0, 0.36 + i * 0.26, 0], [0.82, 0.04, 0.42], "#D8982A", "lisse", undefined, M, undefined, false); for (const s of [-1, 1]) { cy(L, [s * 0.28, 0.07, 0], [0.14, 0.12, 0.14], "#2A2A30", "mat", [0, 0, PI / 2], M, undefined, false); bx(L, [s * 0.18, 1.36, -0.1], [0.04, 0.5, 0.04], "#C8CCD4", "metal", undefined, M, undefined, false); } bx(L, [0, 1.6, -0.1], [0.44, 0.07, 0.08], "#2A2A30", "mat", undefined, M, undefined, false); }
export function carnet(L: ListeO, M: M4): void { bx(L, [0, 0, 0], [0.5, 0.64, 0.06], "#2F74C8", "papier", undefined, M, undefined, false); bx(L, [0, 0, 0.035], [0.45, 0.59, 0.03], "#FFFBEE", "papier", undefined, M, undefined, false); for (let i = 0; i < 5; i++) bx(L, [-0.02, 0.18 - i * 0.09, 0.053], [0.3 - 0.05 * (i % 2), 0.022, 0.008], "#4A6AA8", "papier", undefined, M, undefined, false); for (let i = 0; i < 6; i++) cy(L, [-0.23, 0.25 - i * 0.1, 0.03], [0.05, 0.03, 0.05], "#C8CCD4", "metal", undefined, M, undefined, false); }
export function crayon(L: ListeO, M: M4): void { cy(L, [0, 0.16, 0], [0.065, 0.5, 0.065], "#F2B830", "bois", undefined, M, undefined, false); cy(L, [0, 0.43, 0], [0.068, 0.06, 0.068], "#E8483A", "mat", undefined, M, undefined, false); }
/** Une fleur, une seule (pivot au bas de la tige). */
export function fleur(L: ListeO, M: M4, k = 1): void { cy(L, [0, 0.36, 0], [0.045, 0.72, 0.045], "#3E9A46", "mat", undefined, M, undefined, false); bx(L, [0.09, 0.3, 0], [0.2, 0.03, 0.09], "#4EB050", "mat", [0, 0, 0.5], M, undefined, false); const F = tr(M, [0, 0.76, 0], [0.5, 0, 0], k); for (let i = 0; i < 8; i++) { const a = (i * PI) / 4; sp(L, [0.15 * Math.cos(a), 0.15 * Math.sin(a), 0], [0.17, 0.17, 0.07], "#FF6A9A", "mat", undefined, F); } sp(L, [0, 0, 0.02], [0.17, 0.17, 0.12], "#FFD24A", "mat", undefined, F); }
export function arrosoir(L: ListeO, M: M4, T: number, verse: number, sol: number): void { cy(L, [0, -0.22, 0], [0.42, 0.42, 0.42], "#3AA85A", "tole", undefined, M, undefined, false); bx(L, [0, 0.02, 0], [0.06, 0.06, 0.4], "#2E8A48", "tole", undefined, M, undefined, false); const a = pt(M, [0, -0.3, 0.18]), b = pt(M, [0, 0.02, 0.62]); tube(L, a, b, 0.09, "#3AA85A", "tole"); sp(L, b, [0.16, 0.14, 0.16], "#2E8A48", "tole"); if (verse > 0.05) for (let i = 0; i < 16; i++) { const u = (i / 16 + T * 2.2) % 1; sp(L, [b[0] + 0.12 * u * h(i, 3), mel(b[1], sol, u * u), b[2] + 0.18 * u + 0.05 * h(i, 5)], [0.045, 0.12, 0.045], "#9ADCF6", "lisse"); } }
export const telephone = (L: ListeO, M: M4): void => { bx(L, [0, 0, 0], [0.34, 0.66, 0.05], "#2A2E3C", "lisse", undefined, M, undefined, false); bx(L, [0, 0, 0.028], [0.3, 0.6, 0.012], "#CFE6FF", "lum", undefined, M, 0.9, false); sp(L, [0.1, 0.24, -0.03], [0.07, 0.07, 0.03], "#5A6272", "lisse", undefined, M); };
/** Le téléphone vu de face, Anaïs à l'écran (`n` = expression 0..2). */
export const telephoneEcran = (L: ListeO, M: M4, n: 0 | 1 | 2): void => { bx(L, [0, 0, -0.03], [0.98, 1.92, 0.09], "#23283A", "lisse", undefined, M, undefined, false); pq(L, [0, 0, 0.022], [0.88, 1.76], texEcranAnais(n), { M, brut: 0.96 }); };
/** Petit chien saucisse : `saut` = il bondit de côté, `ab` = gueule ouverte. */
export function chien(L: ListeO, p: V3, ry: number, T: number, saut: number, ab: number): void {
  const M = tr(null, p, [0, ry, 0], 0.95), c = "#B8713A", d = "#6A3A1E", B = (q: V3, s: V3, k: string, r?: V3, m = M) => bx(L, q, s, k, "tissu", r, m, undefined, false);
  B([0, 0.42, 0], [0.4, 0.38, 1.05], c); B([0, 0.62, 0.02], [0.3, 0.05, 0.9], d); for (const x of [-1, 1]) for (const z of [-1, 1]) B([x * 0.13, 0.13, z * 0.38], [0.13, 0.28, 0.15], d, [saut * z * -0.6 + 0.25 * h(T, 16, x + z), 0, 0]);
  const H = tr(M, [0, 0.72, 0.6], [-0.15 - 0.35 * ab, 0, 0]); B([0, 0.02, 0], [0.4, 0.38, 0.4], c, undefined, H); B([0, -0.03, 0.3], [0.24, 0.16, 0.34], "#E0A870", undefined, H); B([0, -0.14 - 0.06 * ab, 0.26], [0.2, 0.06, 0.26], "#C88A50", [0.5 * ab, 0, 0], H); sp(L, [0, 0.05, 0.48], [0.12, 0.1, 0.1], "#1E1414", "lisse", undefined, H); for (const s of [-1, 1]) { sp(L, [s * 0.11, 0.1, 0.2], [0.09, 0.1, 0.05], "#1E1414", "lisse", undefined, H); sp(L, [s * 0.1, 0.12, 0.222], [0.03, 0.03, 0.02], "#FFFFFF", "lum", undefined, H, 1); B([s * 0.24, -0.02, -0.04], [0.09, 0.36, 0.24], d, [0, 0, s * (0.1 + 1.1 * saut + 0.2 * Math.abs(h(T, 13)))], H); }
  B([0, 0.62, -0.62], [0.09, 0.09, 0.4], d, [0.7, 0.5 * h(T, 18), 0]); cy(L, [0, 0.62, 0.44], [0.44, 0.09, 0.44], "#E8483A", "cuir", [0.9, 0, 0], M, undefined, false);
}

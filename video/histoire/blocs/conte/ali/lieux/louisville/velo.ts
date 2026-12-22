/**
 * Le vélo rouge : fil rouge du film (fier, volé, retrouvé). Vélo d'enfant des années 1950, sans marque : pneus à flancs blancs, garde-boue, rayons, faux réservoir,
 * guidon large à rubans, selle en cuir, porte-bagages, phare, béquille. Repère local : +z = l'avant, +x = à gauche, y = 0 au sol. PUR.
 */
import { bx, cy, sp, tube, type Fam, type ListeO } from "../../../atelier/dessin";
import { PI, pt, tr, type M4, type V3 } from "../../../fleurs/poses";

export const VELO = { R: 0.44, zAr: -0.66, zAv: 0.74, selle: [0, 0.75, -0.24] as V3, ped: [0, 0.4, 0.02] as V3, maniv: 0.17, tete: [0, 0.96, 0.42] as V3 };
const ROUGE = "#D2202A", CREME = "#F6EEDC", CHROME = "#D4D8DE", GOMME = "#232326";
export type SpecVelo = { /** rotation des roues (rad) */ roue?: number; /** angle du pédalier */ ped?: number; /** braquage de la roue avant */ guidon?: number; bequille?: boolean; T?: number; /** rubans soulevés par la vitesse 0..1 */ vent?: number };

/** Repère d'un vélo posé en `p`, tourné de `ry`, penché de `pen` (rad, > 0 : vers sa droite −x). */
export const poseVelo = (p: V3, ry: number, pen = 0): M4 => tr(tr(null, p, [0, ry, 0]), [0, 0, 0], [0, 0, pen]);
/** Repère de la roue avant et du guidon (axe de direction). */
const direction = (M: M4, a: number) => tr(M, [0, 0, 0.5], [0, a, 0]);
/** Poignées et pédales dans le monde, pour poser les mains et les pieds. */
export function prisesVelo(M: M4, ped = 0, guidon = 0): { gG: V3; gD: V3; pG: V3; pD: V3; selle: V3 } {
  const D = direction(M, guidon), [, y, z] = VELO.ped, r = VELO.maniv;
  return {
    gG: pt(D, [0.4, 1.2, -0.3]), gD: pt(D, [-0.4, 1.2, -0.3]), selle: pt(M, VELO.selle),
    pG: pt(M, [0.2, y + r * Math.cos(ped) + 0.03, z + r * Math.sin(ped)]), pD: pt(M, [-0.2, y - r * Math.cos(ped) + 0.03, z - r * Math.sin(ped)]),
  };
}
function roue(L: ListeO, M: M4, z: number, a: number, fin: boolean): void {
  const R = VELO.R, N = 26, q = (r: number, u: number, x = 0): V3 => pt(M, [x, R + Math.sin(u) * r, z + Math.cos(u) * r]);
  for (let i = 0; i < N; i++) {
    const u = a + (i * 2 * PI) / N, v = a + ((i + 1.08) * 2 * PI) / N;
    tube(L, q(R - 0.045, u), q(R - 0.045, v), 0.1, GOMME, "cuir");
    for (const x of [-0.036, 0.036]) tube(L, q(R - 0.085, u, x), q(R - 0.085, v, x), 0.042, "#F4F0E6", "mat");
    tube(L, q(R - 0.12, u), q(R - 0.12, v), 0.05, CHROME, "metal");
  }
  const n = fin ? 18 : 12;
  for (let i = 0; i < n; i++) { const u = a + (i * 2 * PI) / n, d = i % 2 ? 0.5 : -0.5; tube(L, q(0.05, u + d, i % 4 < 2 ? 0.05 : -0.05), q(R - 0.13, u), 0.012, "#E8EBF0", "metal"); }
  cy(L, [0, R, z], [0.1, 0.17, 0.1], CHROME, "metal", [0, 0, PI / 2], M, undefined, false);
  tube(L, pt(M, [-0.13, R, z]), pt(M, [0.13, R, z]), 0.04, "#9A9EA6", "metal");
}
function garde(L: ListeO, M: M4, z: number, a0: number, a1: number): void {
  const R = VELO.R + 0.055, n = 11;
  for (let i = 0; i < n; i++) {
    const u = a0 + ((a1 - a0) * (i + 0.5)) / n;
    bx(L, [0, VELO.R + Math.sin(u) * R, z + Math.cos(u) * R], [0.15, 0.028, (Math.abs(a1 - a0) * R) / n + 0.02], ROUGE, "lisse", [-(u - PI / 2), 0, 0], M, undefined, false);
    if (i % 2 === 0) bx(L, [0, VELO.R + Math.sin(u) * (R + 0.012), z + Math.cos(u) * (R + 0.012)], [0.03, 0.02, 0.06], CREME, "lisse", [-(u - PI / 2), 0, 0], M, undefined, false);
  }
}
export function velo(L: ListeO, M: M4, o: SpecVelo = {}, fin = true): void {
  const T = o.T ?? 0, t = (a: V3, b: V3, e: number, c = ROUGE, k: Fam = "lisse", N: M4 = M) => tube(L, pt(N, a), pt(N, b), e, c, k);
  const B = (p: V3, s: V3, c: string, k: Fam = "lisse", r?: V3, N: M4 = M) => bx(L, p, s, c, k, r, N, undefined, false);
  const P = VELO.ped, S = VELO.selle, H = VELO.tete, zA = VELO.zAr, R = VELO.R, a = o.ped ?? 0.6;
  roue(L, M, zA, o.roue ?? 0, fin);
  garde(L, M, zA, 0.55, PI + 0.35);
  // cadre : tube de selle, deux tubes cintrés, faux réservoir, tube diagonal, bases et haubans
  t(P, [0, 0.7, -0.22], 0.07);
  const haut: V3[] = [[0, 0.66, -0.2], [0, 0.8, 0.02], [0, 0.88, 0.24], [0, 0.9, 0.44]], bas: V3[] = [[0, 0.58, -0.15], [0, 0.66, 0.02], [0, 0.72, 0.22], [0, 0.76, 0.46]];
  for (const Q of [haut, bas]) for (let i = 0; i < 3; i++) { t(Q[i], Q[i + 1], 0.065); sp(L, pt(M, Q[i + 1]), [0.065, 0.065, 0.065], ROUGE, "lisse"); }
  B([0, 0.765, 0.13], [0.085, 0.13, 0.4], ROUGE, "lisse", [-0.42, 0, 0]);
  for (const s of [-1, 1]) B([s * 0.046, 0.77, 0.13], [0.012, 0.065, 0.3], CREME, "lisse", [-0.42, 0, 0]);
  t(P, [0, 0.74, 0.47], 0.07);
  for (const s of [-1, 1]) { t([s * 0.04, P[1], P[2]], [s * 0.1, R, zA], 0.045); t([s * 0.05, 0.68, -0.22], [s * 0.1, R, zA], 0.04); }
  cy(L, [0, 0.86, 0.46], [0.1, 0.26, 0.1], ROUGE, "lisse", [-0.12, 0, 0], M, undefined, false);
  // pédalier, chaîne, carter
  cy(L, [-0.09, P[1], P[2]], [0.26, 0.02, 0.26], CHROME, "metal", [0, 0, PI / 2], M, undefined, false);
  B([-0.125, 0.45, -0.3], [0.02, 0.1, 0.7], CREME, "lisse", [0.05, 0, 0]);
  B([-0.137, 0.45, -0.3], [0.01, 0.035, 0.6], ROUGE, "lisse", [0.05, 0, 0]);
  t([-0.09, P[1] - 0.1, P[2]], [-0.09, R - 0.05, zA], 0.018, "#6A6C72", "metal");
  for (const s of [1, -1]) {
    const y = P[1] + s * VELO.maniv * Math.cos(a), z = P[2] + s * VELO.maniv * Math.sin(a);
    t([s * 0.12, P[1], P[2]], [s * 0.12, y, z], 0.035, CHROME, "metal");
    B([s * 0.2, y, z], [0.15, 0.035, 0.12], GOMME, "mat");
  }
  // selle à ressorts, porte-bagages, feu rouge
  t([0, 0.62, -0.22], [0, 0.72, -0.24], 0.04, CHROME, "metal");
  B([0, S[1] - 0.02, S[2] - 0.06], [0.28, 0.07, 0.2], "#7A4424", "cuir", [0.06, 0, 0]);
  B([0, S[1] - 0.02, S[2] + 0.11], [0.12, 0.06, 0.2], "#7A4424", "cuir", [0.04, 0, 0]);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) cy(L, [s * 0.09, S[1] - 0.075 - i * 0.018, S[2] - 0.12], [0.055, 0.008, 0.055], CHROME, "metal", undefined, M, undefined, false);
  for (const s of [-1, 0, 1]) t([s * 0.1, 0.96, zA + 0.16], [s * 0.1, 0.96, zA - 0.3], 0.022, CHROME, "metal");
  for (const z of [0.12, -0.26]) t([-0.1, 0.96, zA + z], [0.1, 0.96, zA + z], 0.022, CHROME, "metal");
  for (const s of [-1, 1]) t([s * 0.1, 0.96, zA - 0.12], [s * 0.1, R, zA], 0.02, CHROME, "metal");
  sp(L, pt(M, [0, 0.72, zA - 0.44]), [0.08, 0.08, 0.05], "#E83A2A", "lisse");
  if (o.bequille) t([0.06, 0.36, -0.1], [0.26, 0.02, -0.2], 0.03, CHROME, "metal");
  // roue avant, fourche, phare, guidon
  const D = direction(M, o.guidon ?? 0), DZ = VELO.zAv - 0.5;
  const Df = tr(D, [0, 0, -0.5]);
  roue(L, Df, VELO.zAv, o.roue ?? 0, fin);
  garde(L, Df, VELO.zAv, 0.15, PI - 0.5);
  for (const s of [-1, 1]) { t([s * 0.09, 0.95, -0.03], [s * 0.09, R, DZ], 0.045, ROUGE, "lisse", D); t([s * 0.09, 0.72, 0.075], [s * 0.09, R, DZ], 0.05, CHROME, "metal", D); }
  B([0, 0.97, -0.03], [0.24, 0.05, 0.09], CHROME, "metal", undefined, D);
  sp(L, pt(D, [0, 1.0, 0.2]), [0.17, 0.17, 0.22], CHROME, "metal"); sp(L, pt(D, [0, 1.0, 0.285]), [0.13, 0.13, 0.06], "#FFF4D0", "lisse");
  t([0, 0.94, -0.03], [0, 1.1, -0.06], 0.05, CHROME, "metal", D);
  const G: V3[] = [[0, 1.1, -0.06], [0.13, 1.16, -0.03], [0.3, 1.22, -0.1], [0.4, 1.21, -0.22]];
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) { t([s * G[i][0], G[i][1], G[i][2]], [s * G[i + 1][0], G[i + 1][1], G[i + 1][2]], 0.04, CHROME, "metal", D); sp(L, pt(D, [s * G[i + 1][0], G[i + 1][1], G[i + 1][2]]), [0.04, 0.04, 0.04], CHROME, "metal"); }
    t([s * 0.4, 1.21, -0.2], [s * 0.4, 1.2, -0.42], 0.065, CREME, "mat", D);
    // rubans au bout des poignées
    for (let i = 0; i < 4; i++) { const v = o.vent ?? 0, w = 0.05 * Math.sin(T * 13 + i * 1.7 + s) * (0.2 + v), b: V3 = [s * 0.4 + 0.03 * (i - 1.5) + w, 1.2 - 0.2 * (1 - 0.8 * v), -0.43 - 0.24 * v - 0.02 * i]; t([s * 0.4, 1.2, -0.42], b, 0.016, i % 2 ? ROUGE : "#FFFFFF", "tissu", D); }
  }
  sp(L, pt(D, [0.2, 1.24, -0.07]), [0.09, 0.07, 0.09], CHROME, "metal"); // sonnette
}
/** Chaîne et cadenas. `k` 0 = attachée autour du poteau `p` (anneau), 1 = tombée au sol, coupée. */
export function chaine(L: ListeO, p: V3, k: number, r = 0.26, g = 0): void {
  const N = 17;
  for (let i = 0; i < N; i++) {
    const u = (i / N) * 2 * PI, a: V3 = [p[0] + Math.sin(u) * r * 1.5 + 0.12, p[1] + 0.52 + 0.05 * Math.sin(u * 2), p[2] + Math.cos(u) * r + 0.16];
    // au sol : deux brins ouverts autour du pied du poteau
    const w = i / (N - 1), b: V3 = [p[0] - 0.55 + w * 1.25 + 0.05 * Math.sin(w * 11 + g), p[1] + 0.035, p[2] + 0.42 + 0.2 * Math.sin(w * 6.5 + 0.6) + (w > 0.52 ? 0.12 : 0) + 0.02 * (i % 2)];
    if (w > 0.48 && w < 0.56 && k > 0.02) continue; // le maillon coupé manque
    const chute = Math.min(1, k * (1.15 + 0.35 * Math.sin(i * 5.1)) ), y = a[1] + (b[1] - a[1]) * chute * chute, q: V3 = [a[0] + (b[0] - a[0]) * chute, Math.max(p[1] + 0.035, y), a[2] + (b[2] - a[2]) * chute];
    const M = tr(null, q, [k > 0.5 ? PI / 2 : 0, u + i, i % 2 ? PI / 2 : 0.2]);
    for (const s of [-1, 1]) bx(L, [s * 0.026, 0, 0], [0.018, 0.105, 0.018], "#AEB4BE", "metal", undefined, M, undefined, false);
    for (const s of [-1, 1]) bx(L, [0, s * 0.048, 0], [0.066, 0.018, 0.018], "#AEB4BE", "metal", undefined, M, undefined, false);
  }
  const cad: V3 = k > 0.4 ? [p[0] + 0.86, p[1] + 0.07, p[2] + 0.72] : [p[0] + 0.14, p[1] + 0.4, p[2] + r + 0.2];
  const C = tr(null, cad, [k > 0.4 ? PI / 2 : 0, 0.4, 0]);
  bx(L, [0, 0, 0], [0.17, 0.15, 0.08], "#C89A2A", "metal", undefined, C, undefined, false);
  for (const s of [-1, 1]) tube(L, pt(C, [s * 0.05, 0.07, 0]), pt(C, [s * 0.05, 0.17, 0]), 0.024, "#C8CCD4", "metal");
  tube(L, pt(C, [-0.05, 0.17, 0]), pt(C, [0.05, 0.17, 0]), 0.024, "#C8CCD4", "metal");
}

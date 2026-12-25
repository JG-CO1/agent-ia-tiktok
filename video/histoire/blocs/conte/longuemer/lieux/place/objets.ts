/** Lieu « place » : objets qui bougent : bateaux, écharpe de madame Perle, tricot, canard, lettres, gerbes d'eau, boules de glace, oiseau. PUR. */
import * as THREE from "three";
import { gouttes, nuance } from "../../../atelier/decors";
import { bx, cy, pq, sp, tube, type ListeO } from "../../../atelier/dessin";
import { PI, alea, borne, k01, lisse, mel, pt, tr, type M4, type V3 } from "../../../fleurs/poses";
import type { Grille } from "../../commun";
import { BANC, FON, H_EAU, H_REV, REV, FEUX, R_INT, X0, Y, Z_QUAI } from "./decor";
import { LAINES, texLettre, texMailles, texNom } from "./toile";

// ------------------------------------------------------------------ L'eau du port
/** Eau calme entre les jetées, plus ample au large ; `gel` : la mer s'est arrêtée. Du quai (z = 12) à l'horizon. */
const LOIN = 30;
export function eauPort(T: number, o: { cx?: number; amp?: number } = {}): Grille {
  const cx = o.cx ?? X0, amp = o.amp ?? 1;
  return { nu: 150, nv: 116, f: (u, v) => {
    const a = (u - 0.5) * 2, x = cx + Math.sign(a) * (Math.abs(a) * 30 + Math.abs(a) ** 3.4 * 420), z = v < 0.72 ? Z_QUAI + 0.3 - (v / 0.72) ** 1.15 * 52 : -39.7 - ((v - 0.72) / 0.28) ** 2.3 * 440;
    const D = Math.max(0, Z_QUAI - z), loin = LOIN / (LOIN + D); // les rides grandissent avec la distance : rien ne scintille à l'horizon
    const large = lisse((-z - 4) / 26), A = amp * mel(0.07, 0.46, large), h = A * (0.5 * Math.sin(x * 0.55 + z * 0.35 - T * 1.1) + 0.5 * Math.sin(x * 0.23 - z * 0.5 + T * 0.9) + 0.3 * Math.sin(x * 1.3 + z * 1.1 + T * 1.7) + 0.2 * Math.sin(z * 2.3 - x * 0.7 + T * 2.1));
    return { p: [x, h * (z < -60 ? 0.5 : 1), z], l: [(x - cx) * loin, -LOIN * Math.log(1 + D / LOIN) * 0.9 - h * 1.2 * loin, 0], s: borne(mel(0.5, 0.2, large) + 0.5 * h + 0.05 * Math.sin(x * 0.3 + z * 0.5)), e: borne(large * lisse((h - 0.3) / 0.14) * 0.7 + 0.55 * lisse((z - Z_QUAI + 0.5) / 0.6) * (0.5 + 0.5 * Math.sin(x * 2.1 + T * 1.3))) };
  } };
}

// ------------------------------------------------------------------ Bateaux de pêche
export type Bateau = { p: V3; ry: number; c: string; c2: string; nom: string; g: number };
export const BATEAUX: Bateau[] = [{ p: [X0 + 7.6, 0, 3.4], ry: PI + 0.12, c: "#2E6AA0", c2: "#F4F0E4", nom: "La Perle", g: 0 }, { p: [X0 - 7.2, 0, 2.2], ry: PI - 0.16, c: "#C2452F", c2: "#F4ECD8", nom: "Le Têtu", g: 2 }];
/** Repère d'un bateau à l'instant T (roulis très doux). */
export const repBateau = (b: Bateau, T: number): M4 => tr(null, [b.p[0], 0.1 + 0.05 * Math.sin(T * 0.9 + b.g), b.p[2]], [0.012 * Math.sin(T * 0.7 + b.g), b.ry, 0.02 * Math.sin(T * 0.8 + b.g * 2)], 1, "YXZ");
/** Point du mât (hauteur au-dessus de la coque). */
export const mat = (b: Bateau, T: number, h: number): V3 => pt(repBateau(b, T), [0, h, 0.5]);
export function bateau(L: ListeO, b: Bateau, T: number, feu: number): void {
  const M = repBateau(b, T), B = (p: V3, s: V3, c: string, k: Parameters<typeof bx>[4] = "bois", r?: V3) => bx(L, p, s, c, k, r, M, undefined, false);
  B([0, 0.25, -0.2], [2.5, 1.1, 5.0], b.c, "lisse"); B([0, 0.25, 2.6], [1.9, 1.1, 1.0], b.c, "lisse"); B([0, 0.3, 3.3], [1.1, 1.1, 0.8], b.c, "lisse"); B([0, 0.36, 3.8], [0.4, 1.2, 0.5], b.c, "lisse", [-0.2, 0, 0]);
  for (const s of [-1, 1]) { B([s * 1.24, 0.86, -0.2], [0.14, 0.24, 5.1], b.c2); B([s * 0.98, 0.9, 2.6], [0.14, 0.24, 1.1], b.c2, "bois", [0, s * -0.36, 0]); B([s * 0.52, 0.94, 3.4], [0.14, 0.24, 1.0], b.c2, "bois", [0, s * -0.62, 0]); pq(L, [s * 1.262, 0.42, 1.2], [1.9, 0.42], texNom(b.nom), { r: [0, (s * PI) / 2, 0], M, alpha: true, rug: 0.6 }); }
  B([0, 0.86, -2.7], [2.5, 0.24, 0.14], b.c2); B([0, 0.8, 0], [2.3, 0.08, 4.8], "#B08A5A"); B([0, 1.5, -1.35], [1.5, 1.5, 1.6], b.c2, "tole"); B([0, 2.32, -1.3], [1.8, 0.12, 1.9], b.c, "tole");
  for (const s of [-0.38, 0.38]) B([s, 1.76, -0.54], [0.56, 0.5, 0.04], feu > 0.05 ? "#FFD88A" : "#4A6A80", feu > 0.05 ? "lum" : "lisse"); for (const s of [-1, 1]) B([s * 0.77, 1.76, -1.3], [0.04, 0.5, 0.7], "#4A6A80", "lisse");
  cy(L, [0, 3.4, 0.5], [0.16, 5.3, 0.16], "#C8A070", "bois", undefined, M, undefined, false); cy(L, [0, 5.7, 0.5], [0.05, 0.7, 0.05], "#3A3A44", "metal", undefined, M, undefined, false); B([0.2, 5.86, 0.5], [0.42, 0.26, 0.02], "#F2C21E", "tissu", [0, 0.3 * Math.sin(T * 3), 0]);
  tube(L, pt(M, [0, 5.4, 0.5]), pt(M, [0, 1.0, 3.7]), 0.035, "#6A5A4A"); tube(L, pt(M, [0, 5.4, 0.5]), pt(M, [0, 2.4, -2.0]), 0.035, "#6A5A4A");
  for (let i = 0; i < 6; i++) sp(L, [-0.7 + 0.28 * i, 0.98, 1.5 + 0.2 * (i % 2)], [0.42, 0.34, 0.42], i % 2 ? "#4A8A7A" : "#5A9A8A", "laine", undefined, M); sp(L, [0.8, 1.02, 0.9], [0.4, 0.4, 0.4], "#E8602E", "lisse", undefined, M);
}

// ------------------------------------------------------------------ L'écharpe : une seule bande continue
/** Point de la bande : position, `plat` (1 = couchée au sol, 0 = debout). */
type Q = { p: V3; plat: number };
export type Bande = { P: V3[]; plat: number[]; cum: number[]; l: number };
/** Pas de ré-échantillonnage (u). */
const PAS = 0.2;
export const LARG = 0.46;
const crV = (a: V3, b: V3, c: V3, d: V3, t: number): V3 => [0, 1, 2].map((i) => 0.5 * (2 * b[i] + (c[i] - a[i]) * t + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * t * t + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * t * t * t)) as V3;
/** Courbe lisse par les points donnés, ré-échantillonnée à pas constant. */
export function bande(N: Q[]): Bande {
  const D: Q[] = [];
  for (let i = 0; i < N.length - 1; i++) { const a = N[Math.max(0, i - 1)], b = N[i], c = N[i + 1], d = N[Math.min(N.length - 1, i + 2)], l = Math.hypot(c.p[0] - b.p[0], c.p[1] - b.p[1], c.p[2] - b.p[2]), n = Math.max(2, Math.ceil(l / 0.12)); for (let k = 0; k < n; k++) { const t = k / n; D.push({ p: crV(a.p, b.p, c.p, d.p, t), plat: mel(b.plat, c.plat, t) }); } }
  D.push(N[N.length - 1]);
  const cum = [0]; for (let i = 1; i < D.length; i++) cum.push(cum[i - 1] + Math.hypot(D[i].p[0] - D[i - 1].p[0], D[i].p[1] - D[i - 1].p[1], D[i].p[2] - D[i - 1].p[2]));
  const l = cum[cum.length - 1], n = Math.max(2, Math.round(l / PAS)), P: V3[] = [], plat: number[] = [], c2: number[] = []; let j = 1;
  for (let i = 0; i <= n; i++) { const s = (i / n) * l; while (j < D.length - 1 && cum[j] < s) j++; const k = borne((s - cum[j - 1]) / Math.max(1e-6, cum[j] - cum[j - 1])); P.push([0, 1, 2].map((q) => mel(D[j - 1].p[q], D[j].p[q], k)) as V3); plat.push(mel(D[j - 1].plat, D[j].plat, k)); c2.push(s); }
  return { P, plat, cum: c2, l };
}
/** Point de la bande à la distance `s` des aiguilles. */
export const surBande = (b: Bande, s: number): V3 => { const x = borne(s / b.l) * (b.P.length - 1), i = Math.min(b.P.length - 2, Math.floor(x)), k = x - i; return [0, 1, 2].map((q) => mel(b.P[i][q], b.P[i + 1][q], k)) as V3; };
const VT = new THREE.Vector3(), VS = new THREE.Vector3(), VU = new THREE.Vector3(), VW = new THREE.Vector3(), VN = new THREE.Vector3(), HAUT = new THREE.Vector3(0, 1, 0);
/** Dessine la bande : maillons qui se recouvrent, rayures tous les 0,8 u, franges au bout. `s0` : départ (u) après les aiguilles. */
export function dessineBande(L: ListeO, b: Bande, o: { larg?: number; franges?: boolean; s0?: number } = {}): void {
  const w = o.larg ?? LARG, n = b.P.length - 1; VS.set(1, 0, 0);
  for (let i = 0; i < n; i++) {
    if (b.cum[i] < (o.s0 ?? 0)) continue;
    const p = b.P[i], q = b.P[i + 1], l = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]); if (l < 1e-5) continue;
    VT.set((q[0] - p[0]) / l, (q[1] - p[1]) / l, (q[2] - p[2]) / l); VU.crossVectors(VT, HAUT);
    if (VU.lengthSq() > 0.05) { VU.normalize(); if (VU.dot(VS) < -0.2 && i > 0) VU.negate(); VS.lerp(VU, i ? 0.6 : 1).addScaledVector(VT, -VS.dot(VT)).normalize(); } else VS.addScaledVector(VT, -VS.dot(VT)).normalize();
    VU.crossVectors(VS, VT); if (VU.y < 0) VU.negate();
    const f = (1 - b.plat[i]) * (PI / 2); VW.copy(VS).multiplyScalar(Math.cos(f)).addScaledVector(VU, Math.sin(f)); VN.crossVectors(VT, VW);
    const c = LAINES[Math.floor(b.cum[i] / 0.8) % LAINES.length], e = 1 + 0.05 * Math.sin(i * 1.9);
    L.b.push({ m: new THREE.Matrix4().makeBasis(VW.multiplyScalar(w * e), VN.multiplyScalar(0.085), VT.multiplyScalar(l * 1.32)).setPosition((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2), c, k: "laine", nom: false });
  }
  if (o.franges !== false) { const p = b.P[n], q = b.P[n - 1], a = Math.atan2(p[0] - q[0], p[2] - q[2]); for (let k = 0; k < 6; k++) bx(L, [p[0] + Math.sin(a) * 0.16 + Math.cos(a) * (k - 2.5) * 0.08, p[1] + 0.01, p[2] + Math.cos(a) * 0.16 - Math.sin(a) * (k - 2.5) * 0.08], [0.045, 0.03, 0.3], LAINES[1], "laine", [0, a + 0.1 * (k - 2.5), 0], null, undefined, false); }
}
/** Spirale autour d'un poteau : `n` points de l'angle a0 à a1 (rad), hauteurs y0 → y1, rayon r. */
const spire = (c: [number, number], r: number, a0: number, a1: number, y0: number, y1: number): Q[] => { const n = Math.max(3, Math.round(Math.abs(a1 - a0) / 0.62)); return Array.from({ length: n + 1 }, (_, i) => { const u = i / n, a = mel(a0, a1, u); return { p: [c[0] + r * Math.cos(a), mel(y0, y1, u), c[1] + r * Math.sin(a)] as V3, plat: 0 }; }); };
/** Fil tendu entre deux points, le milieu pend. */
const pend = (a: V3, b: V3, creux: number, T: number, g: number, n = 5): Q[] => Array.from({ length: n }, (_, i) => { const u = (i + 1) / (n + 1); return { p: [mel(a[0], b[0], u) + 0.1 * Math.sin(T * 0.9 + g + u * 4) * Math.sin(PI * u), mel(a[1], b[1], u) - creux * 4 * u * (1 - u) + 0.06 * Math.sin(T * 1.3 + g + u * 6) * Math.sin(PI * u), mel(a[2], b[2], u)] as V3, plat: 0 }; });
/** Départ de la bande : sous les genoux de madame Perle (le tricot lui-même est sur ses genoux). */
export const X_PERLE = BANC[0] - 0.1, Z_PERLE = BANC[2] + 0.12;
const sol = (x: number, z: number): Q => ({ p: [x, Y + 0.075, z], plat: 1 });
/**
 * LE TOUR DU PORT : genoux → sol → banc (par derrière) → réverbère de droite → mât de « La Perle » → phare rouge → phare vert → mât du « Têtu » → réverbère de gauche → le long du quai → ses pieds.
 * Les repères (part de la longueur) servent à la caméra.
 */
export function tourDuPort(T: number, depart: V3): Bande {
  const x = X_PERLE, z = BANC[2], [rd, rg] = REV, r = 0.16;
  const m1 = mat(BATEAUX[0], T, 4.1), m1b = mat(BATEAUX[0], T, 4.5), m2 = mat(BATEAUX[1], T, 4.5), f1 = FEUX[0], f2 = FEUX[1];
  const Rd: [number, number] = [rd[0], rd[2]], Rg: [number, number] = [rg[0], rg[2]], y1 = Y + 2.9;
  const s1 = spire(Rd, r, PI, -2.4 * PI + 0.4, Y + 0.34, y1), s2 = spire([m1[0], m1[2]], r, 0.3, 0.3 + 3.2 * PI, m1[1], m1b[1]), s3 = spire([f1[0], f1[2]], 0.45, 1.2, 1.2 - 2.6 * PI, f1[1] + 2.3, f1[1] + 2.75), s4 = spire([f2[0], f2[2]], 0.45, 0.4, 0.4 - 2.8 * PI, f2[1] + 2.75, f2[1] + 2.35), s5 = spire([m2[0], m2[2]], r, -1.9, -1.9 + 3.1 * PI, m2[1], m2[1] - 0.4), s6 = spire(Rg, r, -1.2, -1.2 + 5.4 * PI + 0.2, y1, Y + 0.34);
  const bout = (q: Q[]) => q[q.length - 1].p;
  const N: Q[] = [
    { p: depart, plat: 1 }, { p: [depart[0], Y + 0.5, depart[2] - 0.13], plat: 1 }, { p: [depart[0] - 0.02, Y + 0.14, depart[2] - 0.3], plat: 1 }, sol(x - 0.4, z - 1.72), sol(x - 1.3, z - 1.62), sol(x - 2.15, z - 0.9), sol(x - 2.3, z + 0.3), sol(x - 1.7, z + 1.3), sol(x - 0.2, z + 1.55), sol(x + 1.6, z + 1.45), sol(x + 2.6, z + 0.6), sol(x + 3.5, z - 0.7), { p: [Rd[0] - 0.8, Y + 0.1, Rd[1] - 0.12], plat: 0.8 },
    ...s1, ...pend(bout(s1), s2[0].p, 0.9, T, 0), ...s2, ...pend(bout(s2), s3[0].p, 1.0, T, 2), ...s3, ...pend(bout(s3), s4[0].p, 2.0, T, 4, 9), ...s4, ...pend(bout(s4), s5[0].p, 0.9, T, 6), ...s5, ...pend(bout(s5), s6[0].p, 1.0, T, 8), ...s6,
    { p: [Rg[0] + 0.8, Y + 0.1, Rg[1] - 0.35], plat: 0.8 }, sol(Rg[0] + 1.8, 13.5), sol(X0 - 7.6, 13.1), sol(X0 - 4.0, 13.5), sol(X0, 13.05), sol(x - 4.2, 13.4), sol(x - 2.4, 13.1), sol(x - 0.6, 13.15), sol(x + 0.75, 13.35), sol(x + 1.1, 13.9), sol(x + 0.95, 14.35),
  ];
  return bande(N);
}
/** La vague qui court dans la bande couchée au sol : bosse de hauteur `h` centrée à la distance `s0` des aiguilles. */
export function soulever(b: Bande, s0: number, h: number, w = 1.0): Bande { return h < 0.01 ? b : { ...b, P: b.P.map((p, i) => [p[0], p[1] + b.plat[i] * h * Math.exp(-(((b.cum[i] - s0) / w) ** 2)), p[2]] as V3) }; }
/** Quand elle se lève et se retourne : la bande part de sa main `m`, balaie le sol autour d'elle (angle `a`), puis reprend le tour du port. */
export function bandeTournante(T: number, m: V3, c: V3, a: number, t1: number): Bande {
  const x = X_PERLE, z = BANC[2], r = 1.15 + 0.35 * k01(T, t1, t1 + 0.5), P = (u: number, y: number): V3 => [c[0] + r * u * Math.sin(a), y, c[2] + r * u * Math.cos(a)], tour = tourDuPort(T, GENOUX), i0 = tour.P.findIndex((p, i) => i > 8 && p[0] < x - 1.9 && p[2] > z - 1.0);
  const tete = bande([{ p: m, plat: 1 }, { p: [m[0] + 0.1 * Math.sin(a), mel(m[1], Y, 0.55), m[2] + 0.1 * Math.cos(a)], plat: 1 }, { p: P(0.72, Y + 0.12), plat: 1 }, { p: P(1.05, Y + 0.075), plat: 1 }, { p: [mel(P(1, 0)[0], tour.P[i0][0], 0.55), Y + 0.075, mel(P(1, 0)[2], tour.P[i0][2], 0.55) - 0.35], plat: 1 }, { p: tour.P[i0], plat: 1 }]);
  const reste = tour.cum.slice(i0).map((s) => s - tour.cum[i0] + tete.l), b: Bande = { P: [...tete.P.slice(0, -1), ...tour.P.slice(i0)], plat: [...tete.plat.slice(0, -1), ...tour.plat.slice(i0)], cum: [...tete.cum.slice(0, -1), ...reste], l: tete.l + tour.l - tour.cum[i0] };
  return soulever(b, 1.0 + 9.5 * Math.max(0, T - t1), 0.95 * k01(T, t1, t1 + 0.18) * (1 - k01(T, t1 + 1.1, t1 + 1.6)));
}
/** Le tricot sur les genoux : des aiguilles `a` (bord haut) aux genoux, face visible de la mer. Renvoie le départ de la bande. `file` : la maille qui file. */
export const GENOUX: V3 = [X_PERLE, Y + 0.92, BANC[2] - 0.93];
export function tricot(L: ListeO, haut: V3, T: number, file = 0): void {
  const b: V3 = [haut[0] * 0.5 + GENOUX[0] * 0.5, GENOUX[1], GENOUX[2]], dy = haut[1] - b[1], dz = haut[2] - b[2], l = Math.hypot(dy, dz), M = tr(null, [(haut[0] + b[0]) / 2, (haut[1] + b[1]) / 2, (haut[2] + b[2]) / 2], [Math.atan2(dz, dy), PI, 0], 1, "XYZ"); void T;
  bx(L, [0, 0, 0], [0.62, l + 0.06, 0.06], LAINES[0], "laine", undefined, M, undefined, false); pq(L, [0, 0, 0.034], [0.6, Math.max(l + 0.05, 0.5)], texMailles(0, file), { M, rug: 0.95 });
}
/** Les deux aiguilles, de la main vers le milieu. `k` −1..1 : le va-et-vient. */
export function aiguilles(L: ListeO, g: V3, d: V3, m: V3, k: number): void {
  for (const [h, s] of [[g, -1], [d, 1]] as const) { const u: V3 = [m[0] - h[0] - s * 0.18, m[1] - h[1] + 0.05 + 0.05 * k * s, m[2] - h[2] - 0.16], l = Math.hypot(...u), a: V3 = [h[0] - (u[0] / l) * 0.18, h[1] - (u[1] / l) * 0.18, h[2] - (u[2] / l) * 0.18], b: V3 = [a[0] + (u[0] / l) * 0.86, a[1] + (u[1] / l) * 0.86, a[2] + (u[2] / l) * 0.86]; tube(L, a, b, 0.045, "#D8B878", "bois"); sp(L, a, [0.12, 0.12, 0.12], "#C2452F", "lisse"); }
}
/** Panier à laine, trois pelotes. */
export function panier(L: ListeO, p: V3): void { for (let i = 0; i < 3; i++) cy(L, [p[0], p[1] + 0.1 + i * 0.14, p[2]], [0.62 + 0.05 * i, 0.15, 0.62 + 0.05 * i], i % 2 ? "#C89A5A" : "#B08040", "bois", undefined, null, undefined, i ? false : "panier"); for (const [dx, dz, c] of [[-0.14, 0.08, LAINES[0]], [0.16, 0.05, LAINES[3]], [0.0, -0.15, LAINES[2]]] as const) sp(L, [p[0] + dx, p[1] + 0.52, p[2] + dz], [0.36, 0.34, 0.36], c, "laine"); }

// ------------------------------------------------------------------ La fontaine qui éclabousse
/** Filets d'eau de la vasque et rides du bassin ; `agite` 0..1 après un plongeon. */
export function filets(L: ListeO, T: number, agite: number): void {
  for (let j = 0; j < 8; j++) { const a = (j * PI) / 4 + 0.2; for (let i = 0; i < 7; i++) { const u = (T * 1.55 + i / 7 + alea(j) * 0.9) % 1, r = 0.86 + 0.42 * u, y = 1.78 + 0.1 * u - 1.45 * u * u; sp(L, [FON[0] + r * Math.sin(a), Y + y, FON[2] - r * Math.cos(a)], [0.055, 0.12 + 0.1 * u, 0.055], "#DDF6FA", "lisse"); } }
  cy(L, [FON[0], Y + H_EAU - 0.03, FON[2]], [2 * R_INT + 0.06, 0.06, 2 * R_INT + 0.06], "#5FC4D2", "lisse", undefined, null, undefined, false);
  for (let i = 0; i < 26; i++) { const a = i * 2.4 + T * 0.12, r = R_INT * Math.sqrt((i + 0.5) / 26) * 0.94, e = 0.5 + 0.5 * Math.sin(T * 2.1 + i * 1.7); cy(L, [FON[0] + r * Math.cos(a), Y + H_EAU + 0.004 + 0.05 * agite * Math.sin(T * 13 + i * 2), FON[2] + r * Math.sin(a)], [0.34 + 0.3 * e, 0.012, 0.12 + 0.08 * e], e > 0.5 ? "#A8E6EC" : "#7FD4DE", "lisse", [0, a, 0], null, undefined, false); }
}
/** Le grand PLOUF : couronne, colonne, mousse et rides. `p` = point d'impact au ras de l'eau. */
export function gerbe(L: ListeO, T: number, t0: number, p: V3, f = 1): void {
  const t = T - t0; if (t < 0 || t > 1.6) return;
  gouttes(L, T, t0, p, { n: 90, v: 7.0 * f, dir: [0, 1, 0], c: "#D6F4F8", e: 0.2, sol: Y + 0.02, g: 40, duree: 0.1 }); gouttes(L, T, t0 + 0.03, p, { n: 60, v: 5.0 * f, dir: [0, 0.8, -0.35], c: "#8ADCE6", e: 0.24, sol: Y + 0.02, g: 400, duree: 0.16 });
  const k = lisse(t / 0.16) * (1 - lisse((t - 0.22) / 0.42)); // colonne d'écume
  if (k > 0.02) for (let i = 0; i < 44; i++) { // des jets fins, penchés vers l'extérieur, coiffés d'une goutte
    const a = i * 2.4, ti = 0.08 + 0.62 * alea(i * 3), h = f * k * (0.7 + 2.1 * alea(i * 5) * (1.1 - ti)), r = 0.35 + 0.75 * alea(i * 7) + 0.7 * t, d: V3 = [Math.sin(ti) * Math.cos(a), Math.cos(ti), Math.sin(ti) * Math.sin(a) * 0.8], o: V3 = [p[0] + r * Math.cos(a), p[1] - 0.05, p[2] + r * Math.sin(a) * 0.7], w = 0.1 + 0.09 * alea(i * 11);
    sp(L, [o[0] + d[0] * h * 0.5, o[1] + d[1] * h * 0.5, o[2] + d[2] * h * 0.5], [w * 1.5, h, w * 1.5], i % 3 ? "#F2FCFD" : "#A8E8EE", "lisse", [Math.atan2(d[2], d[1]), 0, -Math.asin(d[0])]); sp(L, [o[0] + d[0] * h * 1.05, o[1] + d[1] * h * 1.05, o[2] + d[2] * h * 1.05], [w * 1.2, w * 1.5, w * 1.2], "#FFFFFF", "lisse");
    if (i % 2) sp(L, [o[0], p[1] + 0.06, o[2]], [0.5 * k, 0.26 * k, 0.42 * k], "#FFFFFF", "lisse"); // l'écume au pied
  }
  for (let q = 0; q < 3; q++) { const u = t * 1.5 - q * 0.22, r = 0.4 + 2.0 * u; if (u < 0 || r > R_INT * 0.92) continue; for (let i = 0; i < 22; i++) { const a = (i * PI) / 11, x = p[0] + r * Math.cos(a), z = p[2] + r * Math.sin(a); if (Math.hypot(x - FON[0], z - FON[2]) > R_INT - 0.1) continue; sp(L, [x, Y + H_EAU + 0.03, z], [0.3, 0.1 * (1 - r / 2.6) + 0.02, 0.12], "#F2FCFD", "lisse", [0, -a + PI / 2, 0]); } }
}
/** Flaques et gouttes sur les pavés après le plongeon. */
export function flaques(L: ListeO, T: number, t0: number, n = 16): void { const k = k01(T, t0 + 0.35, t0 + 0.8); if (k < 0.02) return; for (let i = 0; i < n; i++) { const a = (alea(i * 3) - 0.5) * 2.6, r = 3.2 + 1.3 * alea(i * 7); cy(L, [FON[0] + r * Math.sin(a), Y + 0.05 + 0.002 * i, FON[2] - r * Math.cos(a)], [k * (0.3 + 0.7 * alea(i)), 0.012, k * (0.2 + 0.5 * alea(i * 5))], "#8AA8B0", "lisse", [0, i, 0], null, undefined, false); } }
/** Canard en plastique, bec vers +z du repère. */
export function canard(L: ListeO, M: M4): void {
  const B = (p: V3, s: V3, c: string, r?: V3) => sp(L, p, s, c, "lisse", r, M);
  B([0, 0.17, 0], [0.44, 0.34, 0.56], "#FFD42E"); B([0, 0.26, -0.26], [0.24, 0.16, 0.22], "#FFD42E", [0.7, 0, 0]); B([0, 0.44, 0.13], [0.32, 0.32, 0.32], "#FFD42E"); bx(L, [0, 0.41, 0.31], [0.17, 0.06, 0.15], "#F07A1E", "lisse", undefined, M, undefined, false);
  for (const s of [-1, 1]) { B([s * 0.11, 0.49, 0.25], [0.07, 0.08, 0.05], "#1A1A1E"); B([s * 0.21, 0.2, -0.03], [0.1, 0.2, 0.32], "#F6C010"); }
}
/** Lettres envolées de la sacoche au moment du plouf, qui redescendent en tournoyant. */
export function lettres(L: ListeO, T: number, t0: number, p: V3, n = 7): void {
  const t = T - t0; if (t < 0) return;
  for (let i = 0; i < n; i++) { const a = -0.4 + i * 0.95, v = 1.4 + 0.9 * alea(i * 3), h = p[1] + 1.0 + (4.2 + 1.6 * alea(i * 7)) * t - 3.1 * t * t, y = Math.max(Y + 0.06 + 0.01 * i, h), au = h <= Y + 0.06 + 0.01 * i, tt = au ? 2.2 : t; pq(L, [p[0] + v * Math.sin(a) * Math.min(t, 1.9) + 0.16 * Math.sin(tt * 5 + i), y, p[2] - v * Math.cos(a) * 0.7 * Math.min(t, 1.9)], [0.42, 0.28], texLettre(i), { r: au ? [-PI / 2, 0, i] : [0.6 * Math.sin(tt * 4 + i), 2.6 * Math.sin(tt * 1.6 + i * 2), 0.5 * Math.cos(tt * 3 + i)], rug: 0.9 }); }
}
/** Cornet au bout de la main (`M` = paume), `n` boules empilées. */
export const PARFUMS = ["#F29AB4", "#F6E8C0", "#8A5A3A"] as const;
export function cornet3(L: ListeO, p: V3, n: number, r: V3 = [0, 0, 0]): void {
  const M = tr(null, p, r); for (let i = 0; i < 5; i++) cy(L, [0, -0.2 + i * 0.09, 0], [0.1 + i * 0.05, 0.1, 0.1 + i * 0.05], i % 2 ? "#D8A45A" : "#C8904A", "papier", undefined, M, undefined, false);
  for (let i = 0; i < n; i++) boule(L, pt(M, [0, 0.3 + i * 0.27, 0]), i, 0);
}
/** Boule de glace ; `plat` 0..1 : écrasée au sol. */
export const boule = (L: ListeO, p: V3, i: number, plat: number): void => { sp(L, p, [0.38 * (1 + 0.9 * plat), 0.36 * (1 - 0.72 * plat), 0.38 * (1 + 0.9 * plat)], PARFUMS[i % 3], "mat"); if (plat < 0.5) sp(L, [p[0], p[1] - 0.12, p[2]], [0.42, 0.12, 0.42], nuance(PARFUMS[i % 3], 1.04), "mat"); };
/** Oiseau clair en vol (mouette), vers +z du repère. */
export function mouette(L: ListeO, p: V3, ry: number, T: number, e = 1, g = 0): void {
  const a = Math.sin(T * 7 + g) * 0.55, M = tr(null, p, [0.05, ry, 0.12 * Math.sin(T + g)], e); sp(L, [0, 0, 0], [0.26, 0.24, 0.72], "#FFFFFF", "mat", undefined, M); sp(L, [0, 0.09, 0.36], [0.22, 0.2, 0.24], "#FFFFFF", "mat", undefined, M); bx(L, [0, 0.07, 0.53], [0.06, 0.05, 0.16], "#F2A83A", "lisse", undefined, M, undefined, false); bx(L, [0, 0.02, -0.42], [0.2, 0.03, 0.22], "#E8ECF0", "mat", undefined, M, undefined, false);
  for (const s of [-1, 1]) { sp(L, [s * 0.09, 0.13, 0.42], [0.04, 0.04, 0.04], "#1E1E22", "lisse", undefined, M); const A = tr(M, [s * 0.1, 0.04, 0.05], [0, 0, s * a]); bx(L, [s * 0.32, 0, 0], [0.62, 0.035, 0.3], "#C4CCD6", "mat", undefined, A, undefined, false); const B = tr(A, [s * 0.62, 0, 0], [0, s * 0.3, -s * a * 0.7]); bx(L, [s * 0.26, 0, -0.03], [0.52, 0.03, 0.2], "#C4CCD6", "mat", undefined, B, undefined, false); }
}
void H_REV;

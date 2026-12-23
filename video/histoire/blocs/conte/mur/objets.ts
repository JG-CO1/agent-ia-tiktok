/**
 * « Le mur » — les objets qui comptent : le ballon blanc et orange (rond, crevé, rapiécé d'une étoile bleue), les vieux gants de gardienne, le fauteuil roulant,
 * le but rouillé au filet raccommodé, le camion de déménagement, les doigts qui comptent. PUR.
 */
import { nuance } from "../atelier/decors";
import { bx, cy, pq, sp, tube, type Fam, type ListeO } from "../atelier/dessin";
import { PI, alea, mel, pt, tr, type M4, type V3 } from "../fleurs/poses";
import type { squelette } from "../physique/mouvement";
import { BUT, DEMI, R, type Balle } from "./histoire";
import { texCamion, texIci } from "./toile";

export type SqP = ReturnType<typeof squelette>;
const N = false as const;
export const C = { orange: "#F47A1C", blanc: "#FBF6EA", etoile: "#2B62D8", gant: "#F6C62C", gantDos: "#D8342E", gantC: "#F4EFE2", survetR: "#2B62D8", vert: "#1FA24E", peauA: "#DFA077", peauR: "#F2C8AC", rouille: "#A65A32" };
const B = (L: ListeO, M: M4 | null, p: V3, s: V3, c: string, k: Fam = "mat", r?: V3, lum?: number) => bx(L, p, s, c, k, r, M, lum, N);

const PENTA: V3[] = (() => { const f = (1 + Math.sqrt(5)) / 2, P: V3[] = []; for (const a of [-1, 1]) for (const b of [-f, f]) P.push([0, a, b], [a, b, 0], [b, 0, a]); return P.map((q) => { const l = Math.hypot(...q); return [q[0] / l, q[1] / l, q[2] / l] as V3; }); })();
/** Étoile de tissu cousue sur la face +z du ballon (rayon 0,3). */
function etoile(L: ListeO, M: M4): void {
  for (let i = 0; i < 5; i++) {
    const a = PI / 2 + (i * 2 * PI) / 5, inc = 0.34;
    // cinq branches couchées sur la sphère, puis les points de couture blancs
    const Q = tr(tr(M, [0, 0, 0], [0, 0, a - PI / 2]), [0, 0, 0], [-inc, 0, 0]);
    B(L, Q, [0, 0, R + 0.002], [0.13, 0.13, 0.03], C.etoile, "tissu", [0, 0, PI / 4]);
    const Q2 = tr(tr(M, [0, 0, 0], [0, 0, a - PI / 2]), [0, 0, 0], [-0.62, 0, 0]);
    B(L, Q2, [0, 0, R + 0.001], [0.075, 0.12, 0.028], C.etoile, "tissu", [0, 0, 0]);
    const Q3 = tr(tr(M, [0, 0, 0], [0, 0, a - PI / 2]), [0, 0, 0], [-0.52, 0, 0]);
    B(L, Q3, [0, 0, R + 0.018], [0.018, 0.07, 0.012], "#FFFFFF", "tissu");
  }
  sp(L, [0, 0, R * 0.55], [0.36, 0.36, 0.3], C.etoile, "tissu", undefined, M);
}
/** Le ballon usé : blanc, pastilles orange, une couture sombre ; crevé, il s'étale. */
export function ballonA(L: ListeO, b: Balle, e = 1): void {
  const k = b.plat ?? 0, ex: V3 = [mel(1, 1.32, k) * e, mel(1, 0.34, k) * e, mel(1, 1.24, k) * e], M = tr(tr(null, b.p, b.rot), [0, 0, 0], undefined, ex);
  sp(L, [0, 0, 0], [2 * R, 2 * R, 2 * R], C.blanc, "lisse", undefined, M);
  for (const q of PENTA) { if (b.etoile && q[2] > 0.75) continue; sp(L, [q[0] * 0.1, q[1] * 0.1, q[2] * 0.1], [0.43, 0.43, 0.43], C.orange, "lisse", undefined, M); }
  if (k > 0.2) for (let i = 0; i < 6; i++) { const a = i * 1.05; B(L, tr(null, b.p, b.rot), [Math.sin(a) * 0.2, 0.1 * k + 0.02, Math.cos(a) * 0.18], [0.035, 0.035, 0.2 * k], "#C9BFA8", "lisse", [0, a, 0]); }
  if (b.etoile) etoile(L, M);
  if (b.neige) for (let i = 0; i < 9; i++) { const q = PENTA[i % 12]; sp(L, [q[0] * 0.27, Math.abs(q[1]) * 0.27, q[2] * 0.27], [0.16, 0.1, 0.16], "#FFFFFF", "neige", undefined, M); }
}
/** Un gros vieux gant de gardienne. `M` : poignet, les doigts vers −y local, la paume vers −z local. `o` = doigts écartés 0..1. */
export function gant(L: ListeO, M: M4, cote: 1 | -1, o = 0.6): void {
  B(L, M, [0, -0.02, 0], [0.4, 0.2, 0.34], C.gantC, "tissu"); B(L, M, [0, 0.02, 0], [0.42, 0.07, 0.36], C.gantDos, "tissu");
  B(L, M, [0, -0.3, 0.05], [0.5, 0.46, 0.17], C.gantDos, "cuir"); B(L, M, [0, -0.3, -0.07], [0.48, 0.45, 0.13], C.gant, "cuir");
  for (let i = 0; i < 4; i++) { const x = -0.18 + 0.12 * i, a = (i - 1.5) * 0.13 * o, Q = tr(M, [x, -0.5, 0], [0, 0, a]), h = [0.27, 0.32, 0.31, 0.24][i]; B(L, Q, [0, -h / 2, 0.035], [0.125, h, 0.1], C.gantDos, "cuir"); B(L, Q, [0, -h / 2, -0.05], [0.13, h + 0.01, 0.1], C.gant, "cuir"); }
  const P = tr(M, [-cote * 0.24, -0.2, -0.02], [0, 0, -cote * (0.75 + 0.35 * o)]); B(L, P, [0, -0.15, 0.03], [0.14, 0.3, 0.12], C.gantDos, "cuir"); B(L, P, [0, -0.15, -0.05], [0.14, 0.3, 0.1], C.gant, "cuir");
  // réparations : ruban adhésif, pièce cousue
  B(L, M, [0.1, -0.34, -0.14], [0.2, 0.09, 0.02], "#E8E2D2", "tissu", [0, 0, 0.5]); B(L, M, [-0.1, -0.24, 0.142], [0.16, 0.16, 0.02], C.etoile, "tissu", [0, 0, 0.2]);
}
/** Les deux gants sur les mains d'un squelette. */
export function gants(L: ListeO, sq: SqP, o = 0.6): void { gant(L, tr(sq.coudeG, [0, -0.38, 0]), 1, o); gant(L, tr(sq.coudeD, [0, -0.38, 0]), -1, o); }

/** Roue de fauteuil : pneu, main courante, rayons. `M` : centre, axe = x local. */
function roue(L: ListeO, M: M4, r: number, a: number, cote: number): void {
  const n = 18, W = tr(M, [0, 0, 0], [a, 0, 0]), q = (i: number, rr: number, x: number): V3 => pt(W, [x, rr * Math.cos((i * 2 * PI) / n), rr * Math.sin((i * 2 * PI) / n)]);
  for (let i = 0; i < n; i++) { tube(L, q(i, r - 0.04, 0), q(i + 1, r - 0.04, 0), 0.1, "#26272C", "mat"); tube(L, q(i, r - 0.13, cote * 0.08), q(i + 1, r - 0.13, cote * 0.08), 0.045, "#DDE2E8", "metal"); }
  for (let i = 0; i < 9; i++) tube(L, pt(W, [0, 0, 0]), q(i * 2, r - 0.06, 0), 0.028, "#C9CED6", "metal");
  for (const [i, c] of [[1, C.orange], [7, C.etoile], [13, C.gant]] as const) { const p = [0, (r * 0.62) * Math.cos((i * 2 * PI) / n), (r * 0.62) * Math.sin((i * 2 * PI) / n)] as V3; sp(L, p, [0.07, 0.14, 0.14], c, "lisse", undefined, W); }
  cy(L, [0, 0, 0], [0.16, 0.14, 0.16], "#8A9098", "metal", [0, 0, PI / 2], W, undefined, N);
}
/** Le fauteuil. Repère : sol entre les roues, +z devant. Assise à 0,62. */
export function fauteuil(L: ListeO, M: M4, a = 0): void {
  const c = "#2E3A52", m = "#C23A34", t = (p: V3, q: V3, e = 0.07, k = m) => tube(L, pt(M, p), pt(M, q), e, k, "lisse");
  bx(L, [0, 0.57, -0.02], [0.98, 0.1, 0.8], c, "cuir", undefined, M, undefined, "fauteuil"); B(L, M, [0, 0.61, -0.02], [0.86, 0.05, 0.7], "#3E5A8C", "tissu");
  bx(L, [0, 1.02, -0.46], [0.96, 0.82, 0.08], c, "cuir", [-0.08, 0, 0], M, undefined, "fauteuil"); B(L, M, [0, 1.1, -0.52], [0.5, 0.3, 0.02], C.gantC, "tissu", [-0.08, 0, 0]);
  for (const s of [-1, 1]) {
    roue(L, tr(M, [s * DEMI, 0.62, -0.12]), 0.62, a, s);
    t([s * 0.5, 0.5, 0.4], [s * 0.5, 0.5, -0.45]); t([s * 0.5, 0.5, -0.45], [s * 0.5, 1.55, -0.52]); t([s * 0.5, 1.5, -0.52], [s * 0.5, 1.52, -0.74], 0.09, "#26272C");
    t([s * 0.5, 0.5, 0.4], [s * 0.42, 0.14, 0.72]); t([s * 0.5, 0.86, -0.42], [s * 0.5, 0.86, 0.22], 0.06); t([s * 0.5, 0.86, 0.22], [s * 0.5, 0.5, 0.3], 0.06);
    B(L, M, [s * 0.5, 0.9, -0.08], [0.12, 0.07, 0.5], "#26272C", "cuir"); B(L, M, [s * 0.24, 0.09, 0.74], [0.34, 0.05, 0.36], "#4A4E58", "metal", [0.12, 0, 0]);
    const P = tr(M, [s * 0.44, 0.17, 0.5], [a * 2.6, 0, 0]); cy(L, [0, 0, 0], [0.34, 0.09, 0.34], "#26272C", "mat", [0, 0, PI / 2], P, undefined, N); cy(L, [0, 0, 0], [0.16, 0.1, 0.16], "#C9CED6", "metal", [0, 0, PI / 2], P, undefined, N);
  }
  t([-0.5, 0.5, 0.38], [0.5, 0.5, 0.38]); t([-0.5, 0.5, -0.45], [0.5, 0.5, -0.45]);
  // petit fanion accroché derrière
  t([-0.5, 1.5, -0.55], [-0.5, 2.3, -0.62], 0.035, "#E8E2D2"); B(L, M, [-0.5, 2.18, -0.79], [0.02, 0.2, 0.34], C.orange, "tissu");
}
/** Le but : poteaux rouillés (ou repeints), filet raccommodé. `choc` = le filet ondule. Le filet part vers −z. */
export function cage(L: ListeO, T: number, neuf = false, choc?: { t: number; x: number; y: number }): void {
  const { z, l, h } = BUT, d = 1.35, pc = neuf ? "#FFFFFF" : C.rouille, NX = 10, NY = 6, e = 0.03;
  for (const s of [-1, 1]) { cy(L, [s * l, h / 2, z], [0.19, h, 0.19], pc, neuf ? "lisse" : "tole", undefined, null, undefined, "poteau"); if (!neuf) for (let i = 0; i < 4; i++) cy(L, [s * l, 0.5 + i * 0.75, z], [0.205, 0.26, 0.205], "#EFE6D4", "lisse", undefined, null, undefined, N); }
  tube(L, [-l - 0.09, h, z], [l + 0.09, h, z], 0.19, pc, neuf ? "lisse" : "tole"); if (!neuf) for (let i = 0; i < 5; i++) tube(L, [-1.9 + i * 0.95, h, z], [-1.55 + i * 0.95, h, z], 0.205, "#EFE6D4", "lisse");
  const u = choc ? T - choc.t : -1;
  const f = (x: number, y: number): V3 => { let q = 0.05 * Math.sin(T * 1.4 + x) * Math.sin((PI * y) / h); if (choc && u > 0) { const r = Math.hypot(x - choc.x, y - choc.y); q += 0.7 * Math.exp(-(r * r) / 1.6) * Math.exp(-u / 0.5) * Math.cos(u * 10); } return [x, y, z - d * (1 - 0.45 * (y / h)) - q]; };
  const fil = (i: number) => (neuf ? "#FFFFFF" : ["#E9E3D4", "#E9E3D4", "#E9E3D4", C.etoile, "#E9E3D4", C.orange, "#E9E3D4"][Math.floor(alea(i * 1.7) * 7)]);
  for (let i = 0; i <= NX; i++) { const x = -l + (i * 2 * l) / NX; for (let j = 0; j < NY; j++) tube(L, f(x, (j * h) / NY), f(x, ((j + 1) * h) / NY), e, fil(i * 7 + j)); tube(L, f(x, h), [x, h, z], e, fil(i)); }
  for (let j = 0; j <= NY; j++) { const y = (j * h) / NY; for (let i = 0; i < NX; i++) tube(L, f(-l + (i * 2 * l) / NX, y), f(-l + ((i + 1) * 2 * l) / NX, y), e, fil(i * 3 + j * 11)); for (const s of [-1, 1]) tube(L, f(s * l, y), [s * l, y, z], e, fil(j)); }
  // pièces de tricot cousues dans les trous
  for (const [x, y, c] of [[-1.3, 1.7, C.etoile], [0.7, 0.9, "#E4506A"], [1.5, 2.0, C.gant]] as const) { const p = f(x, y); B(L, null, [p[0], p[1], p[2] + 0.02], [0.46, 0.44, 0.05], c, "laine", [-0.2, 0, 0.1]); }
}
/** La planche clouée sur la barre. */
export function plancheIci(L: ListeO, p: V3 = [0, BUT.h + 0.55, BUT.z + 0.06], r: V3 = [0, 0, -0.03]): void {
  bx(L, p, [2.5, 0.86, 0.09], "#7A4C2A", "bois", r, null, undefined, N); pq(L, [p[0], p[1], p[2] + 0.055], [2.36, 0.78], texIci(), { r, rug: 0.7 });
  for (const s of [-1, 1]) B(L, null, [p[0] + s * 0.8, p[1] - 0.4, p[2] - 0.04], [0.1, 0.9, 0.06], "#5E3A20", "bois");
}
/** Camion de déménagement vu de l'arrière, qui s'en va ; un bras à la fenêtre. `M` : sol, +z = l'avant. */
export function camion(L: ListeO, M: M4, a: number, signe: number, T: number): void {
  const or = C.orange, cr = "#FFF4E0";
  bx(L, [0, 2.15, -0.6], [2.7, 3.2, 4.4], cr, "tole", undefined, M, undefined, "camion"); B(L, M, [0, 1.1, -0.6], [2.74, 0.5, 4.44], or, "tole"); B(L, M, [0, 0.62, 0.4], [2.3, 0.35, 6.4], "#3A3C44", "metal");
  pq(L, [0, 2.45, -2.815], [2.3, 2.0], texCamion(), { M, r: [0, PI, 0], rug: 0.5 });
  for (const s of [-1, 1]) { B(L, M, [s * 1.2, 0.95, -2.84], [0.24, 0.3, 0.06], "#FF3A2A", "lum", undefined, 1.6); B(L, M, [s * 1.2, 3.65, -2.84], [0.24, 0.14, 0.06], "#FFB03A", "lum", undefined, 1.2); }
  bx(L, [0, 1.6, 2.5], [2.3, 2.0, 1.6], or, "tole", undefined, M, undefined, "camion"); for (const s of [-1, 1]) { B(L, M, [s * 1.16, 2.05, 2.55], [0.05, 0.75, 1.0], "#20303E", "lisse"); B(L, M, [s * 1.45, 2.1, 3.2], [0.5, 0.42, 0.1], "#2A2C34", "lisse"); }
  for (const s of [-1, 1]) for (const z of [-1.9, 2.4]) { const W = tr(M, [s * 1.12, 0.5, z], [a, 0, 0]); cy(L, [0, 0, 0], [1.0, 0.36, 1.0], "#23242A", "mat", [0, 0, PI / 2], W, undefined, N); cy(L, [0, 0, 0], [0.5, 0.38, 0.5], "#C9CED6", "metal", [0, 0, PI / 2], W, undefined, N); for (let i = 0; i < 4; i++) B(L, W, [s * 0.19, 0.17 * Math.cos(i * 1.57), 0.17 * Math.sin(i * 1.57)], [0.04, 0.07, 0.07], "#4A4E58", "metal"); }
  // le bras du copain : manche orange vif, la main fait au revoir
  const A = tr(M, [-1.12, 1.85, 2.5], [0, 0, -1.05 + 0.1 * signe]), F = tr(A, [0, 0.72, 0], [0, 0, -0.35 * 0 + 0.62 + 0.5 * signe]);
  B(L, A, [0, 0.36, 0], [0.32, 0.78, 0.32], "#E8482E", "tissu"); B(L, F, [0, 0.3, 0], [0.29, 0.66, 0.29], "#E8482E", "tissu"); B(L, F, [0, 0.76, 0], [0.32, 0.3, 0.18], "#A8683E", "peau");
  for (let i = 0; i < 4; i++) B(L, F, [-0.115 + 0.077 * i, 1.0, 0], [0.066, 0.24, 0.1], "#A8683E", "peau", [0, 0, (1.5 - i) * 0.07]);
  void T;
}
/** Main qui compte à la française : 1 = pouce, 2 = pouce et index, 3 = et le majeur. `M` : poignet, doigts vers −y local, paume vers −z. */
export function compte(L: ListeO, M: M4, n: number, cote: 1 | -1, peau: string): void {
  const e = 1.25, D = (p: V3, s: V3, r?: V3) => B(L, M, [p[0] * e, p[1] * e, p[2] * e], [s[0] * e, s[1] * e, s[2] * e], peau, "peau", r);
  D([0, -0.16, 0], [0.32, 0.3, 0.2]);
  for (let i = 0; i < 4; i++) { const x = cote * (-0.12 + 0.08 * i), leve = n >= 2 + i; if (leve) D([x, -0.45, 0], [0.076, 0.32, 0.09], [0, 0, cote * (0.5 - i) * 0.12]); else D([x, -0.29, -0.09], [0.076, 0.11, 0.17]); }
  if (n >= 1) D([-cote * 0.24, -0.24, 0], [0.09, 0.28, 0.1], [0, 0, cote * -0.85]); else D([-cote * 0.1, -0.2, -0.13], [0.2, 0.09, 0.09]);
}
/** Poubelles, vues de la rue. */
export function poubelle(L: ListeO, p: V3, ry: number, c: string, neige = false): void {
  const M = tr(null, p, [0, ry, 0]);
  bx(L, [0, 0.82, 0], [0.86, 1.3, 0.86], "#4A525C", "lisse", undefined, M, undefined, "poubelle"); B(L, M, [0, 1.52, 0.03], [0.94, 0.13, 0.98], c, "lisse", [0.05, 0, 0]); B(L, M, [0, 1.4, -0.48], [0.8, 0.1, 0.1], nuance(c, 0.8), "lisse");
  for (const s of [-1, 1]) cy(L, [s * 0.36, 0.17, -0.36], [0.34, 0.12, 0.34], "#23242A", "mat", [0, 0, PI / 2], M, undefined, N); if (neige) sp(L, [0, 1.6, 0], [1.0, 0.34, 1.0], "#FFFFFF", "neige", undefined, M);
}
/** L'œil derrière la fente du mur : `k` 0..1 ouvert. `M` : centre de la fente, face vers +z. */
export function oeilFente(L: ListeO, M: M4, k: number, rx = 0): void {
  if (k < 0.02) return;
  sp(L, [0, 0, 0.01], [0.34, 0.2 * k, 0.05], "#FFFFFF", "lum", undefined, M, 0.95); sp(L, [0.05 * rx, 0, 0.03], [0.15, 0.17 * k, 0.05], C.etoile, "lum", undefined, M, 0.8); sp(L, [0.05 * rx, 0, 0.05], [0.08, 0.1 * k, 0.04], "#12141C", "lisse", undefined, M); sp(L, [0.05 * rx + 0.03, 0.03, 0.068], [0.035, 0.035 * k, 0.02], "#FFFFFF", "lum", undefined, M, 1.6);
}

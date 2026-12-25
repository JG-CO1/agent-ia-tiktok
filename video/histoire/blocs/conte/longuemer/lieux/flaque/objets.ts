/** Lieu « flaque » : le double de chacun dans l'eau, la lueur, le crabe, la vague fine comme un doigt, le rétroviseur (entier, cassé, vu de près), et ce qu'on tient. PUR. */
import { Matrix4, Vector3 } from "three";
import { bx, cy, liste, pq, sp, type ListeO } from "../../../atelier/dessin";
import { personnage } from "../../../atelier/persos";
import { PI, alea, borne, lisse, mel, tr, type M4, type V3 } from "../../../fleurs/poses";
import { halo, retroviseur, type ActeurM, type Grille } from "../../commun";
import { Y_EAU, Z_RIVE, solF } from "./formes";
import { FENETRE, texAutour, texCarnet, texMiroir, texNuage, texRond, texToits, texTrace, texVerre } from "./toile";

export type Sq = Parameters<NonNullable<ActeurM["plus"]>>[1];
export type Cam3 = { pos: V3; look: V3; fov: number };

// ------------------------------------------------------------------ Le vrai reflet
/** Copie retournée de `src` sous la surface de l'eau. `amp` : l'eau tremble (0 = un miroir parfait). */
export function retourner(L: ListeO, src: ListeO, T: number, amp: number): void {
  const F = new Matrix4().makeScale(1, -1, 1).setPosition(0, 2 * Y_EAU, 0), G = new Matrix4().makeScale(-1, 1, 1);
  const m = (M: M4): M4 => { const r = F.clone().multiply(M).multiply(G), e = r.elements, y = e[13]; if (amp > 0.002) e[12] += amp * (Math.sin(y * 6.5 + T * 3.1) + 0.5 * Math.sin(y * 13 - T * 4.7)); return r; };
  for (const k of ["b", "c", "s"] as const) for (const x of src[k]) L[k].push({ ...x, m: m(x.m), nom: false });
  for (const x of src.p) if (!x.additif) L.p.push({ ...x, m: m(x.m) });
}
/** Le double de chaque personnage, exactement là où l'eau le montrerait. */
export function refletDe(L: ListeO, gens: ActeurM[], T: number, amp: number): void { const R = liste(); for (const a of gens) if (a.p[0] > -40) personnage(R, a, T); retourner(L, R, T, amp); }
/** Un point très loin sous l'eau, vu exactement en `P` à la surface depuis la caméra : ce que l'eau reflète du ciel et du fond de la ville. */
const loin = (cam: V3, P: V3, s: number): V3 => [cam[0] + (P[0] - cam[0]) * s, cam[1] + (P[1] - cam[1]) * s, cam[2] + (P[2] - cam[2]) * s];
/** Plaque tournée vers la caméra, bien droite. */
function face(L: ListeO, p: V3, cam: V3, l: number, h: number, tex: Parameters<typeof pq>[3], o: { opac?: number; brut?: number; additif?: boolean } = {}): void {
  const n = new Vector3(cam[0] - p[0], cam[1] - p[1], cam[2] - p[2]).normalize(), d = new Vector3(0, 1, 0).cross(n).normalize(), u = n.clone().cross(d);
  L.p.push({ m: new Matrix4().makeBasis(d.multiplyScalar(l), u.multiplyScalar(h), n).setPosition(p[0], p[1], p[2]), tex, alpha: true, brut: o.brut ?? 1, opac: o.opac, additif: o.additif });
}
const JAUNE = "#FFC63A";
/** La lueur : toute petite, toute jaune, au point `P` de la surface. `k` 0..1 ; `trouble` 0..1 : l'eau la casse en morceaux. */
export function lueur(L: ListeO, cam: V3, P: V3, k: number, T: number, trouble = 0, e = 1): void {
  if (k < 0.02) return; const S = 4, q = loin(cam, P, S), t = Math.min(1, trouble);
  if (t < 0.75) sp(L, q, [0.105 * S * e * (1 - 0.5 * t), 0.09 * S * e * (1 - 0.5 * t), 0.105 * S * e * (1 - 0.5 * t)], JAUNE, "lum", undefined, null, 0.35 + 2.3 * k * (1 - 0.6 * t));
  for (let i = 0; i < 6 && t > 0.05; i++) { const a = i * 1.05 + 0.4, r = (0.1 + 0.42 * t * alea(i + 2)) * S * e; sp(L, [q[0] + r * Math.cos(a) + 0.12 * Math.sin(T * 9 + i), q[1] + 0.32 * r * Math.sin(a) + 0.05 * Math.sin(T * 11 + i * 2), q[2]], [0.09 * S * t * e, 0.03 * S * t * e, 0.05 * S], JAUNE, "lum", undefined, null, 1.5 * k); }
  // un frisson de lumière sous le point : l'eau n'est jamais tout à fait lisse
  for (const [dy, w] of [[-0.075, 0.075], [-0.12, 0.045]]) sp(L, [q[0] + 0.05 * Math.sin(T * 3 + dy * 40), q[1] + dy * S * e, q[2]], [w * S * e, 0.016 * S * e, 0.05], JAUNE, "lum", undefined, null, (0.3 + 0.8 * k) * (1 - t));
  halo(L, q, cam, 0.36 * S * e, 0.55 * k * (1 - 0.4 * t)); halo(L, q, cam, 0.15 * S * e, 0.75 * k * (1 - 0.5 * t));
}
/** Le nuage du soir et les toits à l'envers, dans l'eau. `P` : points de la surface. */
export function cielDansEau(L: ListeO, cam: V3, o: { nuages: Array<[V3, number, number]>; toits?: [V3, number, number]; c1: string; c2: string; toit: string }): void {
  for (const [P, l, g] of o.nuages) face(L, loin(cam, P, 5.2), cam, l * 5.2, l * 0.42 * 5.2, texNuage(g, o.c1, o.c2));
  if (o.toits) face(L, loin(cam, o.toits[0], 4.7), cam, o.toits[1] * 4.7, o.toits[2] * 4.7, texToits(o.toit), { opac: 0.85 });
}
/** Ronds dans l'eau partis de `p` à `t0`. */
export function ronds(L: ListeO, T: number, t0: number, p: V3, o: { n?: number; r?: number; duree?: number; k?: number } = {}): void {
  const D = o.duree ?? 1.3; for (let i = 0; i < (o.n ?? 2); i++) { const u = (T - t0 - i * 0.2) / D; if (u <= 0 || u >= 1) continue; const r = 0.1 + (o.r ?? 0.8) * (1 - (1 - u) ** 1.7); pq(L, [p[0], Y_EAU + 0.004 + i * 0.001, p[2]], [2.25 * r, 2.25 * r], texRond(), { r: [-PI / 2, 0, 0], alpha: true, brut: 1, opac: Math.round(20 * (o.k ?? 0.8) * (1 - u) ** 1.3) / 20 }); }
}

// ------------------------------------------------------------------ Petites bêtes, petits objets
/** Le crabe, plus large que long, qui passe de travers. `e` = taille. */
export function crabe(L: ListeO, p: V3, ry: number, T: number, e = 1.5, pince = 0): void {
  const M = tr(null, p, [0, ry, 0], e), B = (q: V3, s: V3, c: string, r?: V3) => bx(L, q, s, c, "lisse", r, M, undefined, false);
  B([0, 0.1, 0], [0.26, 0.11, 0.18], "#E8602A"); B([0, 0.165, -0.01], [0.2, 0.03, 0.13], "#F27A3E");
  for (const s of [-1, 1]) {
    cy(L, [s * 0.06, 0.2, 0.08], [0.018, 0.08, 0.018], "#D8481E", "lisse", undefined, M, undefined, false); sp(L, [s * 0.06, 0.25, 0.085], [0.06, 0.065, 0.06], "#FFFFFF", "lisse", undefined, M); sp(L, [s * 0.06, 0.255, 0.112], [0.03, 0.035, 0.02], "#1A1A1A", "lisse", undefined, M);
    const h = 0.12 + 0.09 * pince + 0.012 * Math.sin(T * 5 + s); B([s * 0.19, h, 0.12], [0.1, 0.075, 0.075], "#D8481E", [0, 0, s * 0.3]); B([s * 0.215, h + 0.055, 0.14], [0.05, 0.05, 0.045], "#E8602A", [0, 0, s * 0.6]);
    for (let i = 0; i < 3; i++) B([s * 0.17, 0.05, -0.07 + 0.07 * i], [0.14, 0.026, 0.028], "#D8481E", [0, 0, s * (-0.5 + 0.4 * Math.sin(T * 19 + i * 2 + s))]);
  }
}
/** Le vieux réveil posé sur le sable : la même heure, chaque soir. */
export function reveil(L: ListeO, p: V3, ry: number, T: number): void {
  const M = tr(null, p, [0, ry, 0]), R = [PI / 2, 0, 0] as V3; cy(L, [0, 0.26, 0], [0.44, 0.16, 0.44], "#3E8A8C", "lisse", R, M, undefined, false); cy(L, [0, 0.26, 0.082], [0.37, 0.01, 0.37], "#FBF6E6", "papier", R, M, undefined, false);
  for (const s of [-1, 1]) { sp(L, [s * 0.13, 0.51, 0], [0.17, 0.14, 0.15], "#C8CCD4", "metal", undefined, M); bx(L, [s * 0.13, 0.05, 0.02], [0.05, 0.14, 0.05], "#C8CCD4", "metal", [0, 0, s * 0.35], M, undefined, false); }
  for (let i = 0; i < 12; i++) bx(L, [0.155 * Math.sin((i * PI) / 6), 0.26 + 0.155 * Math.cos((i * PI) / 6), 0.09], [0.015, i % 3 ? 0.025 : 0.045, 0.006], "#2A2A34", "mat", [0, 0, -(i * PI) / 6], M, undefined, false);
  for (const [a, l, w] of [[-2.55, 0.1, 0.028], [-1.25, 0.14, 0.02]]) bx(L, [0.5 * l * Math.sin(-a), 0.26 + 0.5 * l * Math.cos(a), 0.095], [w, l, 0.006], "#1E1E28", "mat", [0, 0, a], M, undefined, false); // neuf heures moins le quart, tous les soirs
  const s = Math.floor(T * 2) / 2 * 0.63; bx(L, [0.06 * Math.sin(s), 0.26 + 0.06 * Math.cos(s), 0.1], [0.008, 0.13, 0.004], "#C2452F", "mat", [0, 0, -s], M, undefined, false);
}
/** Un coquillage par soir, alignés au bord. */
export const soirs = (L: ListeO, p: V3, n: number): void => { for (let i = 0; i < n; i++) { const M = tr(null, [p[0] - i * 0.3, p[1], p[2]], [0.3, 0.3 * i, 0]); for (let k = -2; k <= 2; k++) bx(L, [k * 0.05, 0.05, -0.01 * k * k], [0.055, 0.05, 0.27 - 0.022 * k * k], ["#F6EEDC", "#F2C6BA", "#D8C4DC"][i % 3], "lisse", [0, k * 0.2, 0], M, undefined, false); } };
/** La loupe de Lou (`M` = paume). */
export function loupe(L: ListeO, M: M4): void { cy(L, [0, -0.02, 0.06], [0.08, 0.34, 0.08], "#5A3A22", "bois", [PI / 2, 0, 0], M, undefined, false); for (let i = 0; i < 14; i++) { const a = (i * PI) / 7; bx(L, [0.19 * Math.sin(a), -0.02, 0.42 + 0.19 * Math.cos(a)], [0.095, 0.05, 0.045], "#D8B24A", "metal", [0, a, 0], M, undefined, false); } cy(L, [0, -0.02, 0.42], [0.36, 0.015, 0.36], "#CFE6F4", "verre", undefined, M, undefined, false); }
/** Le carnet et le crayon du garçon (carnet dans la main gauche, crayon dans la droite). */
export function carnet(L: ListeO, Mg: M4, Md: M4): void { bx(L, [0, 0.0, 0.14], [0.34, 0.04, 0.44], "#C2452F", "papier", [0.25, 0, 0], Mg, undefined, false); pq(L, [0, 0.026, 0.142], [0.31, 0.41], texCarnet(), { r: [-PI / 2 + 0.25, 0, 0], M: Mg, rug: 0.9 }); cy(L, [0, -0.06, 0.08], [0.04, 0.3, 0.04], "#F2B01E", "bois", [0.5, 0, 0], Md, undefined, false); }
/** Le goûter : un long morceau de pain et ses deux barres de chocolat ; `mord` : une bouchée en moins. */
export function gouter(L: ListeO, M: M4, mord = false): void { bx(L, [0, 0, mord ? 0.12 : 0.16], [0.17, 0.13, mord ? 0.4 : 0.5], "#D89A4E", "platre", undefined, M, undefined, false); bx(L, [0, 0.05, mord ? 0.12 : 0.16], [0.09, 0.07, mord ? 0.36 : 0.46], "#F6E6C4", "platre", undefined, M, undefined, false); bx(L, [0, 0.075, mord ? 0.17 : 0.24], [0.075, 0.06, 0.34], "#4A2A1A", "lisse", undefined, M, undefined, false); }
/** Des doigts au bout de la main : `n` levés (1 à 3), la main reste un bloc. `M` = paume, doigts dans l'axe du bras. */
export function doigts(L: ListeO, M: M4, n: number, peau: string): void { for (let i = 0; i < 3; i++) { const l = 0.05 + 0.2 * borne(n - i); bx(L, [(i - 1) * 0.105, -0.05 - l / 2, -0.03], [0.085, l, 0.1], peau, "peau", undefined, M, undefined, false); } }

// ------------------------------------------------------------------ Le rétroviseur
export const COQUE = "#F2C21E";
/** Repère du miroir au poignet gauche (le même que `retroviseur` du socle). */
export const mMiroir = (sq: Sq): M4 => tr(sq.coudeG, [0, -0.3, 0.25], [-0.5, 0, 0]);
/** Au poignet : entier (son image défile avec `k`, texMiroir) ou vide, bris restés dans la coque. */
export function auPoignet(L: ListeO, sq: Sq, casse: boolean, k = 0.1): void {
  const M = retroviseur(L, sq, COQUE); if (!casse) return void pq(L, [0, 0.03, 0.183], [0.37, 0.235], texMiroir(k), { M, r: [0, 0, PI], rug: 0.3 });
  bx(L, [0, 0.03, 0.178], [0.385, 0.245, 0.012], "#2A2426", "mat", undefined, M, undefined, false); bx(L, [0, 0.03, 0.186], [0.3, 0.17, 0.008], "#4A3E3C", "papier", undefined, M, undefined, false);
  for (const [x, y, s, r] of [[-0.15, 0.115, 0.09, 0.5], [0.16, -0.05, 0.08, 1.1], [0.14, 0.12, 0.06, 0.2]]) bx(L, [x, y, 0.19], [s, s * 0.7, 0.01], "#C8D8EC", "metal", [0, 0, r], M, undefined, false);
}
/** Repère collé à la caméra (unités du monde), et taille de l'image à cette distance. */
export function devantCam(cam: Cam3, dist: number): { M: M4; W: number; H: number } {
  const f = new Vector3(cam.look[0] - cam.pos[0], cam.look[1] - cam.pos[1], cam.look[2] - cam.pos[2]).normalize(), d = new Vector3().crossVectors(f, new Vector3(0, 1, 0)).normalize(), h = new Vector3().crossVectors(d, f), H = 2 * dist * Math.tan((cam.fov * PI) / 360);
  return { M: new Matrix4().makeBasis(d, h, f.clone().negate()).setPosition(cam.pos[0] + f.x * dist, cam.pos[1] + f.y * dist, cam.pos[2] + f.z * dist), W: (H * 16) / 9, H };
}
/** Le miroir vu comme le garçon le voit : sa coque jaune tout autour, la mer floue derrière, son poignet qui arrive du bas du cadre. Ce qu'on voit DEDANS est la vraie plage. */
export function miroirDePres(L: ListeO, cam: Cam3, T: number, tremble: number): void {
  const D = 0.62, { M: M0, W, H } = devantCam(cam, D), M = tr(M0, [0.004 * tremble * Math.sin(T * 17), 0.005 * tremble * Math.sin(T * 13 + 1), 0], [0, 0, 0.012 * Math.sin(T * 1.7) + 0.006 * tremble * Math.sin(T * 21)]), F = FENETRE;
  L.p.push({ m: tr(M, [0, 0, -0.012], undefined, [W * 1.06, H * 1.06, 1]), tex: texAutour(), alpha: true, brut: 1 }); pq(L, [0, 0, -0.008], [W * 0.8, H * 0.76], texVerre(), { M, alpha: true, brut: 1 });
  const a = (F.x0 - 0.5) * W * 1.06, b = (F.x1 - 0.5) * W * 1.06, h = (0.5 - F.y0) * H * 1.06, g = (0.5 - F.y1) * H * 1.06, r = 0.103 * H * 1.06, ep = 0.052 * H, P: Array<[number, number]> = [];
  for (const [cx, cz, a0] of [[b - r, h - r, 0], [a + r, h - r, PI / 2], [a + r, g + r, PI], [b - r, g + r, 1.5 * PI]]) for (let i = 0; i <= 7; i++) { const q = a0 + (i / 7) * (PI / 2); P.push([cx + (r + ep * 0.3) * Math.cos(q), cz + (r + ep * 0.3) * Math.sin(q)]); }
  P.forEach((p, i) => { const q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]), an = Math.atan2(q[1] - p[1], q[0] - p[0]); bx(L, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 0.01], [l + 0.012, ep, 0.05], COQUE, "lisse", [0, 0, an], M, undefined, false); bx(L, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 0.034], [l + 0.004, ep * 0.24, 0.012], "#FFE07A", "lisse", [0, 0, an], M, undefined, false); });
  bx(L, [0.02 * W, -0.62 * H, -0.02], [0.2 * W, 0.62 * H, 0.05], "#EBC29E", "peau", [0, 0, 0.05], M, undefined, false); bx(L, [0.02 * W, -0.43 * H, 0.0], [0.22 * W, 0.07 * H, 0.06], "#2A2A30", "cuir", [0, 0, 0.05], M, undefined, false);
}

// ------------------------------------------------------------------ La vague fine comme un doigt
/** Chemin au sol, de la mer aux pieds du garçon : [x, z] ; puis elle se dresse jusqu'au miroir. */
export type Doigt = { sol: Array<[number, number]>; cible: V3; /** avance 0..1 au sol */ a: number; /** 0..1 : dressée jusqu'au miroir */ h: number; T: number; k?: number };
function surSol(P: Array<[number, number]>, s: number): { p: [number, number]; d: [number, number] } { // Catmull-Rom, s = 0..1
  const n = P.length - 1, x = borne(s) * n, i = Math.min(n - 1, Math.floor(x)), u = x - i, q = (j: number) => P[Math.min(n, Math.max(0, j))], c = (k: 0 | 1) => { const [a, b, d, e] = [q(i - 1)[k], q(i)[k], q(i + 1)[k], q(i + 2)[k]]; return [0.5 * (2 * b + (d - a) * u + (2 * a - 5 * b + 4 * d - e) * u * u + (3 * b - a - 3 * d + e) * u ** 3), 0.5 * (d - a + 2 * (2 * a - 5 * b + 4 * d - e) * u + 3 * (3 * b - a - 3 * d + e) * u * u)]; };
  const [x0, dx] = c(0), [z0, dz] = c(1), l = Math.hypot(dx, dz) || 1; return { p: [x0, z0], d: [dx / l, dz / l] };
}
/** Point de l'axe à la part `u` 0..1 de sa longueur actuelle. */
export function axeDoigt(o: Doigt, u: number): V3 {
  const part = 0.6, us = o.h > 0.001 ? Math.min(1, u / part) : u, g = surSol(o.sol, us * o.a), vag = 0.1 * Math.sin(us * 21 - o.T * 7) * (1 - us) + 0.04 * Math.sin(us * 40 - o.T * 11), x = g.p[0] - g.d[1] * vag, z = g.p[1] + g.d[0] * vag;
  if (o.h <= 0.001 || u <= part) return [x, solF(x, z) + 0.07, z];
  // la partie dressée : un quart d'arc, puis le bout se penche sur le miroir
  const v = (u - part) / (1 - part), c = o.cible, k = o.h, y0 = solF(x, z) + 0.07, w = v * k, wm = (1.16 * w * w) / (w + 0.16), monte = Math.sin((wm * PI) / 2 * 1.1);
  return [mel(x, c[0], lisse(w)) + 0.05 * Math.sin(v * 6 - o.T * 8) * (1 - v), mel(y0, c[1], borne(monte)) + 0.16 * Math.sin(PI * borne(w)) * k, mel(z, c[2], w ** 2.2)];
}
export function doigt(o: Doigt): Grille {
  const N = 150, A = Array.from({ length: N + 1 }, (_, i) => axeDoigt(o, i / N)), r0 = 0.15 * (o.k ?? 1), vec = (i: number): V3 => { const a = A[Math.max(0, i - 1)], b = A[Math.min(N, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l, (b[2] - a[2]) / l]; };
  const fin = surSol(o.sol, o.a).d, long = A.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - A[i - 1][0], p[1] - A[i - 1][1], p[2] - A[i - 1][2]) : 0), 0), bout = Math.min(0.3, 0.34 / Math.max(0.4, long));
  return { nu: N, nv: 28, f: (u, v) => {
    const i = Math.min(N, Math.round(u * N)), p = A[i], t = vec(i), hx = -t[2] - 0.4 * fin[1], hz = t[0] + 0.4 * fin[0], hl = Math.hypot(hx, hz) || 1, n: V3 = [hx / hl, 0, hz / hl], b: V3 = [t[1] * n[2] - t[2] * n[1], t[2] * n[0] - t[0] * n[2], t[0] * n[1] - t[1] * n[0]];
    // au sol : une langue de mer, large et plate, bordée d'écume ; dressée : elle s'affine, striée de mousse, sous une crête blanche
    const plat = o.h <= 0.001 ? 1 : 1 - lisse((u - 0.5) / 0.16), q = borne((1 - u) / bout), an = v * 2 * PI, L0 = u * long;
    const onde = 0.16 * Math.sin(L0 * 4.6 - o.T * 7) + 0.1 * Math.sin(L0 * 11.3 + o.T * 4 + 2 * Math.cos(an)), bord = Math.abs(Math.cos(an)) ** 3;
    const r = r0 * Math.sqrt(1 - (1 - q) ** 2) * (1 + onde + 0.34 * Math.exp(-(((1 - u) / bout - 1) ** 2) * 1.4)) * mel(0.72 + 0.5 * (1 - borne((u - 0.6) / 0.4)), 1, plat) * (0.85 + 0.7 * (1 - u) ** 6);
    const cs = Math.cos(an) * r * mel(1.1, 2.35 + 0.5 * Math.sin(L0 * 3.1 + 1.3 * Math.sign(Math.cos(an)) - o.T * 5), plat), sn = Math.sin(an) * r * mel(1, 0.86, plat);
    const dentelle = plat * bord * (0.72 + 0.4 * Math.sin(L0 * 15 - o.T * 6 + 3 * Math.cos(an))), stries = (1 - plat) * 0.85 * lisse((Math.sin(an * 4 + 2.2 * Math.sin(L0 * 3.4 - o.T * 6)) - 0.35) / 0.5), rides = plat * 0.5 * lisse((Math.sin(L0 * 7 - o.T * 9 + 2 * Math.cos(an)) - 0.62) / 0.3) * borne(Math.sin(an) * 1.6);
    return { p: [p[0] + n[0] * cs - b[0] * sn, p[1] + n[1] * cs - b[1] * sn, p[2] + n[2] * cs - b[2] * sn], l: [u * long * 1.6, v * 2, 0], s: borne(mel(0.2 + 0.5 * u, 0.34, plat) + 0.26 * Math.sin(an)), e: borne(Math.max(lisse((u - (1 - 0.55 * bout)) / (0.3 * bout)), dentelle, stries, rides)) };
  } };
}
/** Longueur [0..1] déjà mouillée du chemin, en traces sombres sur le sable. */
export function trace(L: ListeO, sol: Array<[number, number]>, a: number, w = 0.42): void { const n = 26; for (let i = 0; i < n * a; i++) { const q = surSol(sol, (i + 0.5) / n), x = q.p[0], z = q.p[1], q2 = surSol(sol, (i + 1.5) / n), l = Math.hypot(q2.p[0] - x, q2.p[1] - z); if (z < Z_RIVE + 0.8) continue; pq(L, [x, solF(x, z) + 0.032 + (i % 2) * 0.002, z], [w, l * 1.22], texTrace(), { r: [-PI / 2, 0, Math.atan2(q.d[0], q.d[1]) + PI], alpha: true, brut: 1 }); } }

/** Le sable qui tremble : grains et petits cailloux qui sautent. `k` 0..1. */
export function grains(L: ListeO, T: number, c: V3, s: [number, number], k: number, n = 150): void {
  if (k < 0.02) return; for (let i = 0; i < n; i++) { const f = 5.5 + 3.5 * alea(i * 3), u = (T * f + alea(i * 7)) % 1, x = c[0] + (alea(i * 11) - 0.5) * s[0], z = c[2] + (alea(i * 13) - 0.5) * s[1], e = 0.028 + 0.05 * alea(i * 5) ** 2; sp(L, [x, solF(x, z) + 0.02 + k * (0.1 + 0.34 * alea(i * 17)) * 4 * u * (1 - u), z], [e, e, e], ["#E8D4A8", "#8E8478", "#F4ECDC"][i % 3], "sans"); }
}

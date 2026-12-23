/** « Règle n°26 » (combine) — les objets : combiné, socle à cadran, fil tire-bouchon, barbe qui a poussé autour du fil, chien, toile d'araignée. PUR. */
import * as THREE from "three";
import { nuance } from "../atelier/decors";
import { bx, cy, pq, sp, tube, type ListeO } from "../atelier/dessin";
import { PI, alea, borne, mel, pt, tr, type M4, type V3 } from "../fleurs/poses";
import type { squelette } from "../physique/mouvement";
import { JAUNE } from "./histoire";
import { texCadran } from "./toile";

export type Sq = ReturnType<typeof squelette>;
const F = false as const;
export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const mv = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
export const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** Point du repère d'un personnage (pieds + lacet), en unités du monde. */
export const loc = (p: V3, ry: number, v: V3): V3 => [p[0] + v[0] * Math.cos(ry) + v[2] * Math.sin(ry), p[1] + v[1], p[2] - v[0] * Math.sin(ry) + v[2] * Math.cos(ry)];
/** Repère construit sur deux axes (y puis z), dans le repère `M`. */
export function axes(M: M4 | null, p: V3, y: V3, z: V3): M4 {
  const Y = new THREE.Vector3(...y).normalize(), Z = new THREE.Vector3(...z); Z.addScaledVector(Y, -Z.dot(Y)).normalize(); const X = new THREE.Vector3().crossVectors(Y, Z);
  const m = new THREE.Matrix4().makeBasis(X, Y, Z).setPosition(...p); return M ? M.clone().multiply(m) : m;
}
/** Mélange de deux repères (position et rotation). */
export function melRep(a: M4, b: M4, k: number): M4 {
  if (k <= 0.001) return a; if (k >= 0.999) return b;
  const p = [new THREE.Vector3(), new THREE.Vector3()], q = [new THREE.Quaternion(), new THREE.Quaternion()], s = [new THREE.Vector3(), new THREE.Vector3()]; a.decompose(p[0], q[0], s[0]); b.decompose(p[1], q[1], s[1]);
  return new THREE.Matrix4().compose(p[0].lerp(p[1], k), q[0].slerp(q[1], k), s[0].lerp(s[1], k));
}

// ------------------------------------------------------------------ Le combiné
/** Combiné : axe y (écouteur en haut), les deux pastilles vers +z. Longueur 0,92. */
export function combine(L: ListeO, M: M4, c: string = JAUNE, plante2 = 0, T = 0): void {
  const d = nuance(c, 0.8), l = nuance(c, 1.16);
  bx(L, [0, 0, -0.1], [0.16, 0.46, 0.15], c, "lisse", undefined, M, undefined, F); bx(L, [0, 0, -0.182], [0.07, 0.42, 0.02], l, "lisse", undefined, M, undefined, F);
  for (const s of [-1, 1]) {
    bx(L, [0, s * 0.29, -0.075], [0.17, 0.2, 0.16], c, "lisse", [s * 0.42, 0, 0], M, undefined, F);
    cy(L, [0, s * 0.36, 0.0], [0.31, 0.17, 0.31], c, "lisse", [PI / 2, 0, 0], M, undefined, F); cy(L, [0, s * 0.36, 0.09], [0.26, 0.04, 0.26], d, "lisse", [PI / 2, 0, 0], M, undefined, F); cy(L, [0, s * 0.36, 0.106], [0.17, 0.02, 0.17], "#2A2420", "mat", [PI / 2, 0, 0], M, undefined, F);
    sp(L, [0, s * 0.36, -0.08], [0.3, 0.3, 0.12], c, "lisse", undefined, M);
  }
  if (plante2 > 0) pousse(L, tr(M, [0, 0.4, -0.16], [-0.5, 0, 0]), plante2, T);
}
/** Petite plante qui a poussé sur le combiné : tige, feuilles, une marguerite. */
export function pousse(L: ListeO, M: M4, e: number, T: number): void {
  const v = 0.12 * Math.sin(T * 2.1); bx(L, [0, 0.16 * e, 0], [0.035, 0.34 * e, 0.035], "#3E8A3A", "mat", [0, 0, v * 0.5], M, undefined, F);
  for (const [s, y] of [[-1, 0.1], [1, 0.18], [-1, 0.26]] as Array<[number, number]>) bx(L, [s * 0.09 * e, y * e, 0], [0.17 * e, 0.03, 0.085 * e], s > 0 ? "#5CB04A" : "#4A9A40", "mat", [0, 0, s * (0.5 + v)], M, undefined, F);
  const H = tr(M, [-v * 0.3, 0.37 * e, 0.0], [0.5, 0, v]); for (let i = 0; i < 6; i++) bx(L, [Math.cos(i * PI / 3) * 0.075 * e, 0, Math.sin(i * PI / 3) * 0.075 * e], [0.09 * e, 0.03, 0.05 * e], "#FFFFFF", "mat", [0, -i * PI / 3, 0], H, undefined, F); sp(L, [0, 0.015, 0], [0.09 * e, 0.06 * e, 0.09 * e], "#FFB81A", "mat", undefined, H);
}
/** Place du combiné collé à l'oreille (côté +1 : gauche du personnage), écouteur sur l'oreille, micro devant la joue. */
export const aOreille = (tete: M4, cote: 1 | -1 = 1): M4 => axes(tete, [cote * 0.585, 0.27, 0.13], [0, 0.86, -0.5], [-cote, 0, 0]);
/** Bout du combiné d'où part le fil. */
export const sortie = (M: M4): V3 => pt(M, [0, -0.46, -0.06]);
/** Bandeau de sport qui tient le combiné : blanc, deux raies. */
export function bandeau(L: ListeO, tete: M4, cote: 1 | -1 = 1): void {
  for (const [y, h, c, e] of [[0.6, 0.15, "#F6F4EC", 0], [0.63, 0.03, "#D8322A", 0.012], [0.57, 0.03, "#2A62B8", 0.012]] as Array<[number, number, string, number]>) {
    bx(L, [0, y, 0.425 + e / 2], [0.88 + e, h, 0.04], c, "laine", undefined, tete, undefined, F); bx(L, [0, y, -0.475 - e / 2], [0.88 + e, h, 0.04], c, "laine", undefined, tete, undefined, F); bx(L, [-cote * (0.445 + e / 2), y, -0.02], [0.04, h, 0.92], c, "laine", undefined, tete, undefined, F);
    bx(L, [cote * (0.6 + e / 2), y, 0.12], [0.05, h, 0.36], c, "laine", undefined, tete, undefined, F); for (const z of [-1, 1]) bx(L, [cote * (0.52 + e / 2), y, z > 0 ? 0.355 : -0.24], [0.05, h, z > 0 ? 0.22 : 0.5], c, "laine", [0, z * cote * (z > 0 ? 0.75 : 0.34), 0], tete, undefined, F);
  }
}
/** Socle à cadran : dessous à l'origine de `M`, avant vers +z. */
export function socle(L: ListeO, M: M4, c: string = JAUNE): void {
  const d = nuance(c, 0.8);
  bx(L, [0, 0.13, 0], [0.74, 0.26, 0.56], c, "lisse", undefined, M, undefined, "~socle"); bx(L, [0, 0.27, -0.09], [0.6, 0.16, 0.34], c, "lisse", undefined, M, undefined, F); bx(L, [0, 0.025, 0], [0.8, 0.05, 0.62], d, "lisse", undefined, M, undefined, F);
  for (const s of [-1, 1]) { bx(L, [s * 0.23, 0.38, -0.09], [0.1, 0.14, 0.36], d, "lisse", undefined, M, undefined, F); }
  pq(L, [0, 0.22, 0.225], [0.36, 0.36], texCadran(), { M, r: [-0.72, 0, 0], alpha: true, rug: 0.4 }); bx(L, [0, 0.2, 0.2], [0.42, 0.04, 0.4], d, "lisse", [0.85, 0, 0], M, undefined, F);
}
/** Combiné reposé sur son socle (couché en travers, pastilles vers le bas). */
export const surSocle = (M: M4): M4 => axes(M, [0, 0.47, -0.09], [1, 0, 0], [0, -1, 0]);

// ------------------------------------------------------------------ Le fil tire-bouchon
/** Fil qui pend entre deux points, un peu balancé par le vent. */
export function pend(a: V3, b: V3, creux: number, n = 10, T = 0, vent = 0, g = 0): V3[] {
  const P: V3[] = []; for (let i = 0; i <= n; i++) { const u = i / n, q = 4 * u * (1 - u), v = vent * q * Math.sin(T * 1.3 + g + u * 2); P.push([mel(a[0], b[0], u) + v * 0.4, mel(a[1], b[1], u) - creux * q + v * 0.12, mel(a[2], b[2], u) + v]); } return P;
}
/** Courbe douce (Catmull-Rom) par les points donnés. */
export function courbe(Q: V3[], n = 6): V3[] {
  const P: V3[] = [], at = (i: number) => Q[borne(i, 0, Q.length - 1)];
  for (let i = 0; i < Q.length - 1; i++) for (let k = 0; k < n; k++) { const u = k / n, [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; P.push([0, 1, 2].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - e[j]) * u * u + (3 * b[j] - a[j] - 3 * c[j] + e[j]) * u * u * u)) as V3); }
  P.push(Q[Q.length - 1]); return P;
}
const Y = new THREE.Vector3(0, 1, 0), INCL = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.42, 0, 0));
type OptFil = { r?: number; pas?: number; c?: string; ame?: boolean; /** part visible : [début, fin] en 0..1 */ part?: [number, number]; lum?: number };
/** Fil tire-bouchon le long d'une ligne : une spire = un disque penché, l'âme au milieu. */
export function fil(L: ListeO, P: V3[], o: OptFil = {}): void {
  const r = o.r ?? 0.075, pas = o.pas ?? r * 1.45, c = o.c ?? JAUNE, d = nuance(c, 0.72), l = nuance(c, 1.06); let tot = 0; for (let i = 1; i < P.length; i++) tot += dist(P[i - 1], P[i]);
  const [s0, s1] = [(o.part?.[0] ?? 0) * tot, (o.part?.[1] ?? 1) * tot]; let s = 0, prochain = s0 + pas / 2, n = 0; const q = new THREE.Quaternion(), v = new THREE.Vector3(), e = new THREE.Vector3(2 * r, pas * 0.62, 2 * r);
  for (let i = 1; i < P.length; i++) {
    const a = P[i - 1], b = P[i], h = dist(a, b); if (h < 1e-5) continue;
    if (s + h > s0 && s < s1) { const u0 = borne((s0 - s) / h), u1 = borne((s1 - s) / h); if (o.ame !== false) tube(L, mv(a, b, u0), mv(a, b, u1), r * 1.25, d, "mat", o.lum);
      v.set((b[0] - a[0]) / h, (b[1] - a[1]) / h, (b[2] - a[2]) / h); q.setFromUnitVectors(Y, v).multiply(INCL);
      while (prochain <= s + h && prochain < s1) { const p = mv(a, b, (prochain - s) / h); L.c.push({ m: new THREE.Matrix4().compose(new THREE.Vector3(...p), q, e), c: n++ % 2 ? c : l, k: o.lum ? "lum" : "lisse", lum: o.lum, nom: F }); prochain += pas; } }
    s += h; if (s > s1) break;
  }
}
/** Vraie hélice (gros plan, effet) : `tours` spires de rayon `r` autour de la ligne. */
export function helice(L: ListeO, P: V3[], tours: number, r: number, ep: number, c: string, ph = 0, n = 12, lum?: number): void {
  const N = Math.max(2, Math.round(tours * n)), cum = [0]; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + dist(P[i - 1], P[i])); const tot = cum[cum.length - 1]; let av: V3 | null = null, j = 1; const v = new THREE.Vector3(), a1 = new THREE.Vector3(), a2 = new THREE.Vector3();
  for (let i = 0; i <= N; i++) { const s = (tot * i) / N; while (j < cum.length - 1 && cum[j] < s) j++; const a = P[j - 1], b = P[j], u = borne((s - cum[j - 1]) / Math.max(1e-6, cum[j] - cum[j - 1])); v.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(); a1.set(Math.abs(v.y) > 0.9 ? 1 : 0, Math.abs(v.y) > 0.9 ? 0 : 1, 0); a1.addScaledVector(v, -a1.dot(v)).normalize(); a2.crossVectors(v, a1);
    const g = ph + (i / n) * PI * 2, bout = Math.min(1, i / n, (N - i) / n), R = r * (0.35 + 0.65 * bout), p = mv(a, b, u), q: V3 = [p[0] + R * (Math.cos(g) * a1.x + Math.sin(g) * a2.x), p[1] + R * (Math.cos(g) * a1.y + Math.sin(g) * a2.y), p[2] + R * (Math.cos(g) * a1.z + Math.sin(g) * a2.z)];
    if (av) tube(L, av, q, ep, c, lum ? "lum" : "lisse", lum); av = q; }
}

// ------------------------------------------------------------------ Les deux frères : mêmes sourcils, même barbe
/** Sourcils épais, une petite entaille dans le gauche : la signature commune. `a` : + = froncés, − = tristes. */
export function sourcils(L: ListeO, tete: M4, c: string, a = 0, y = 0.61): void {
  for (const s of [-1, 1]) { const M = tr(tete, [s * 0.19, y, 0.425], [0, 0, s * a]); if (s < 0) bx(L, [0, 0, 0], [0.26, 0.085, 0.06], c, "laine", undefined, M, undefined, F); else { bx(L, [-0.045, 0, 0], [0.17, 0.085, 0.06], c, "laine", undefined, M, undefined, F); bx(L, [0.11, 0, 0], [0.045, 0.08, 0.06], c, "laine", undefined, M, undefined, F); } }
}
/** Barbe : `l` 0 = courte, 1 = onze ans de barbe qui descend sur la poitrine. */
export function barbe(L: ListeO, tete: M4, c: string, l: number, creux = false): void {
  const d = nuance(c, 1.25), B = (p: V3, s: V3, k = c, r?: V3) => bx(L, p, s, k, "laine", r, tete, undefined, F);
  B([0, 0.02, 0.33], [0.82, 0.17, 0.28]); for (const s of [-1, 1]) { B([s * 0.395, 0.21, 0.2], [0.09, 0.42, 0.44]); B([s * 0.13, 0.235, 0.43], [0.26, 0.08, 0.08], c, [0, 0, -s * 0.2]); }
  if (l <= 0.02) return;
  B([0, -0.14 * l, 0.37], [0.68, 0.26 * l + 0.06, 0.28]); B([0, -0.36 * l, 0.39], [0.52, 0.26 * l + 0.03, 0.25], d); B([0, -0.56 * l, 0.4], [0.36, 0.22 * l, 0.21]); B([0.02, -0.71 * l, 0.41], [0.2, 0.14 * l, 0.16], d); for (let i = 0; i < 5; i++) B([-0.22 + 0.11 * i, (-0.24 - 0.09 * alea(i * 3)) * l, 0.52], [0.05, 0.3 * l, 0.04], i % 2 ? d : c, [0.05, 0, 0.1 * (alea(i) - 0.5)]);
  if (creux) for (let i = 0; i < 4; i++) B([0, (-0.1 - 0.16 * i) * l, 0.528 - 0.012 * i], [0.62 - 0.11 * i, 0.045, 0.03], nuance(c, 0.55), [0, 0, 0.2]); // la marque du fil est restée
}
/** Le fil enroulé dans la barbe : de la sortie du combiné jusqu'au bas de la barbe (points du monde). */
export function filBarbe(tete: M4, M: M4, l = 1): V3[] {
  const P: V3[] = [sortie(M)], n = 30; for (let i = 0; i <= n; i++) { const u = i / n, a = 0.4 + u * PI * 2 * 3.1, w = mel(0.4, 0.21, u), y = mel(-0.02, -0.66, u) * l; P.push(pt(tete, [Math.sin(a + PI / 2) * w, y, 0.385 + Math.cos(a + PI / 2) * mel(0.2, 0.15, u)])); } return P;
}
/** Toile d'araignée tendue entre le combiné et l'épaule. */
export function toile(L: ListeO, a: V3, b: V3, c: V3, T: number): void {
  const m: V3 = [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3 + 0.004 * Math.sin(T * 2), (a[2] + b[2] + c[2]) / 3], R = [a, mv(a, b, 0.5), b, mv(b, c, 0.5), c, mv(c, a, 0.5)];
  for (const r of R) tube(L, m, r, 0.012, "#FFFFFF", "mat"); for (const k of [0.3, 0.55, 0.8]) for (let i = 0; i < 6; i++) tube(L, mv(m, R[i], k), mv(m, R[(i + 1) % 6], k), 0.01, "#F4F8FF", "mat");
  const s = add(m, [0, -0.14 - 0.05 * Math.sin(T * 1.7), 0.02]); tube(L, m, s, 0.008, "#FFFFFF"); sp(L, s, [0.08, 0.07, 0.08], "#2A2024", "mat"); for (const x of [-1, 1]) for (let i = 0; i < 3; i++) tube(L, s, add(s, [x * 0.075, 0.03 - 0.03 * i, 0.03]), 0.012, "#2A2024");
}

// ------------------------------------------------------------------ Petits compagnons
/** Chien roux : `M` au sol, museau vers +z ; `v` = cadence du trot (0 = assis debout sur place). */
export function chien(L: ListeO, M: M4, T: number, v = 1): void {
  const c = "#C8803E", b = "#FFF2DC", w = T * 15 * (v ? 1 : 0), y = 0.55 + (v ? 0.04 * Math.abs(Math.sin(w)) : 0), B = (p: V3, s: V3, k: string, r?: V3) => bx(L, p, s, k, "laine", r, M, undefined, F);
  B([0, y, 0], [0.42, 0.4, 0.86], c); B([0, y - 0.16, 0.02], [0.36, 0.12, 0.7], b); B([0, y + 0.3, 0.52], [0.42, 0.4, 0.42], c); B([0, y + 0.2, 0.79], [0.24, 0.2, 0.2], b); sp(L, [0, y + 0.28, 0.9], [0.1, 0.08, 0.08], "#1A1414", "lisse", undefined, M);
  for (const s of [-1, 1]) { sp(L, [s * 0.12, y + 0.38, 0.735], [0.075, 0.09, 0.05], "#1A1414", "lisse", undefined, M); B([s * 0.24, y + 0.36, 0.46], [0.07, 0.32, 0.2], nuance(c, 0.7), [0, 0, s * 0.2]); for (const z of [-0.3, 0.3]) B([s * 0.14, y / 2 - 0.1, z + (v ? 0.12 * Math.sin(w + (s * z > 0 ? 0 : PI)) : 0)], [0.13, y - 0.12, 0.14], z > 0 ? b : c, [v ? 0.5 * Math.sin(w + (s * z > 0 ? 0 : PI)) : 0, 0, 0]); }
  B([0, y + 0.3, -0.5], [0.11, 0.42, 0.11], c, [-0.5, 0, 0.5 * Math.sin(T * 13)]); B([0, y + 0.16, 0.42], [0.47, 0.1, 0.36], "#E0342E"); B([0.02, y + 0.06, 0.74], [0.12, 0.07, 0.04], "#F07A8A");
}
/** Valise de tonton : dessous à l'origine, poignée en haut, étiquettes. */
export function valise(L: ListeO, M: M4, nom: string | false = "~valise"): void {
  bx(L, [0, 0.46, 0], [1.36, 0.86, 0.5], "#8A4A2A", "cuir", undefined, M, undefined, nom); for (const x of [-0.45, 0.45]) { bx(L, [x, 0.46, 0], [0.13, 0.88, 0.53], "#5E3018", "cuir", undefined, M, undefined, F); bx(L, [x, 0.72, 0.27], [0.16, 0.12, 0.04], "#E0B84A", "metal", undefined, M, undefined, F); }
  for (const x of [-1, 1]) for (const y of [0.08, 0.84]) bx(L, [x * 0.63, y, 0], [0.16, 0.14, 0.54], "#5E3018", "cuir", undefined, M, undefined, F); bx(L, [-0.05, 0.4, 0.256], [0.34, 0.26, 0.012], "#FFF0C8", "papier", [0, 0, 0.12], M, undefined, F); bx(L, [0.12, 0.24, 0.258], [0.24, 0.2, 0.012], "#58B0D8", "papier", [0, 0, -0.2], M, undefined, F);
}

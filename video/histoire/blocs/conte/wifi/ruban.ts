/**
 * Humour-wifi — LE parchemin : une seule bande souple, recalculée à chaque instant depuis le temps. PUR.
 * `pts` = ligne médiane, `w` = sens de la largeur en chaque point. Le vrai rendu en fait une nappe texturée (Decor.tsx) ; les croquis, des segments de papier.
 */
import * as THREE from "three";
import type { ListeO } from "./outils";
import { ESC, ESC_HAUT, ESC_Z, E, LR, XR, borne, k01, mel, type Donnees, type V3 } from "./histoire";
import { PARCH, PARCH_O } from "./styles";
import { PAGE } from "./toile";

export type Ruban = { id: string; pts: V3[]; w: V3[]; /** largeur */ l: number; /** distance du premier point au début du texte (u) */ s0?: number; /** échelle du texte */ k?: number; n?: number };
/** Vrai seulement dans un navigateur : là, Decor.tsx dessine la vraie nappe. */
export const REEL = typeof navigator !== "undefined" && /Chrome|Firefox|Safari/.test(navigator.userAgent ?? "");

const L0 = 1.2 + ESC.g, HY = Math.hypot(ESC.h, ESC.g), LS = ESC.n * HY, SAG = 0.13;
/** Longueur du palier au pied de l'escalier. */
export const PIED = L0 + LS;
/** Abscisse du parchemin quand il passe au-dessus de la profondeur `z` du salon. */
export const sDe = (z: number): number => PIED + (z - ESC.z0 - ESC.g);
/** Un point du chemin : palier, nez de marche en nez de marche (la feuille creuse un peu entre deux), puis le plancher. `n` = vers le haut. */
export function chemin(s: number): { p: V3; n: V3 } {
  if (s <= L0) return { p: [XR, ESC_HAUT + 0.06, ESC_Z + ESC.g - L0 + s], n: [0, 1, 0] };
  if (s < PIED) {
    const q = (s - L0) / HY, i = Math.min(ESC.n - 1, Math.floor(q)), u = q - i, a = ESC.g / HY, b = ESC.h / HY, e = 0.11 - SAG * Math.sin(Math.PI * u) * (i === ESC.n - 1 ? 0.6 : 1);
    return { p: [XR, ESC_HAUT - (i + u) * ESC.h + e * a, ESC_Z + ESC.g + (i + u) * ESC.g + e * b], n: [0, a, b] };
  }
  const z = ESC.z0 + ESC.g + s - PIED, tapis = borne((z + 1.0) / 0.35) * borne((4.2 - z) / 0.35); // le tapis du salon est plus épais que le plancher
  return { p: [XR + 0.16 * Math.sin((s - PIED) * 0.55) * borne((s - PIED) / 3), 0.045 + 0.045 * tapis + 0.04 * borne(1 - (s - PIED) / 0.3), z], n: [0, 1, 0] };
}
/** Le front du rouleau dans l'ouverture (u). */
export const V_OUV = 9.4, S_OUV = 3.2 + ESC.g;
export const frontOuv = (d: Donnees, T: number): number => S_OUV + V_OUV * T * E(d).vit;
/** La bande posée sur l'escalier et le plancher, de 0 à `front`. `houle` : elle claque encore juste derrière le rouleau. */
export function surEscalier(id: string, front: number, T: number, o: { houle?: number; de?: number; bout?: number } = {}): Ruban {
  const pts: V3[] = [], w: V3[] = [], n = Math.ceil((front - (o.de ?? 0)) / 0.13), H = o.houle ?? 0;
  for (let i = 0; i <= n; i++) {
    const s = mel(o.de ?? 0, front, i / n), q = chemin(s), dt = (front - s) / V_OUV, a = H * Math.exp(-dt / 0.26) * Math.abs(Math.sin(s * 2.3 - T * 17)) * borne((front - s) / 0.5) + 0.012 * Math.abs(Math.sin(s * 3.1)) + (o.bout ?? 0) * borne(1 - (front - s) / 1.4) ** 2 * (0.5 + 0.28 * Math.sin(T * 9 - s * 2));
    pts.push([q.p[0] + q.n[0] * a, q.p[1] + q.n[1] * a, q.p[2] + q.n[2] * a]); const v = 0.05 * H * Math.sin(s * 1.7 - T * 9) * Math.exp(-dt / 0.3); w.push([Math.cos(v), Math.sin(v), 0]);
  }
  return { id, pts, w, l: LR, s0: o.de ?? 0 };
}
/** Le rouleau au bout de la bande : centre, rayon, angle. */
export function rouleau(front: number, r: number): { p: V3; r: number; a: number } { const q = chemin(front); return { p: [q.p[0] + q.n[0] * r, q.p[1] + q.n[1] * r, q.p[2] + q.n[2] * r], r, a: front / r }; }

/** Courbe douce passant par des points de passage `P` (chacun avec son sens de largeur). */
export function parPoints(id: string, P: Array<{ p: V3; w: V3 }>, l: number, pas = 0.12, o: { s0?: number; k?: number } = {}): Ruban {
  const c = new THREE.CatmullRomCurve3(P.map((q) => new THREE.Vector3(...q.p)), false, "catmullrom", 0.4); let tot = 0; for (let i = 1; i < P.length; i++) tot += Math.hypot(P[i].p[0] - P[i - 1].p[0], P[i].p[1] - P[i - 1].p[1], P[i].p[2] - P[i - 1].p[2]);
  const n = Math.max(6, Math.ceil(tot / pas)), pts: V3[] = [], w: V3[] = [], v = new THREE.Vector3();
  for (let i = 0; i <= n; i++) { const u = i / n; c.getPoint(u, v); pts.push([v.x, v.y, v.z]); const q = u * (P.length - 1), a = Math.min(P.length - 2, Math.floor(q)), k = q - a, A = P[a].w, B = P[a + 1].w, W: V3 = [mel(A[0], B[0], k), mel(A[1], B[1], k), mel(A[2], B[2], k)], m = Math.hypot(...W) || 1; w.push([W[0] / m, W[1] / m, W[2] / m]); }
  return { id, pts, w, l, ...o };
}
/** Bande qui pend d'une fenêtre ou d'une main : elle ondule. */
export function pendant(id: string, p: V3, h: number, T: number, l: number, o: { ry?: number; g?: number; s0?: number; vent?: number } = {}): Ruban {
  const pts: V3[] = [], w: V3[] = [], n = Math.max(6, Math.ceil(h / 0.14)), c = Math.cos(o.ry ?? 0), s = Math.sin(o.ry ?? 0), g = o.g ?? 0, V = o.vent ?? 1;
  for (let i = 0; i <= n; i++) { const u = i / n, d = u * h, z = V * (0.05 + 0.13 * u) * (1 + Math.sin(T * 2.6 - d * 1.9 + g)) * Math.min(1, d * 1.5); pts.push([p[0] + s * z, p[1] - d, p[2] + c * z]); const v = 0.1 * V * Math.sin(T * 1.9 + d + g) * u; w.push([c * Math.cos(v), Math.sin(v), -s * Math.cos(v)]); }
  return { id, pts, w, l, s0: o.s0, k: LR / l };
}

const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3();
/** Croquis : la même bande en segments de papier. */
export function enBoites(L: ListeO, r: Ruban): void {
  const k = r.k ?? 1; let s = r.s0 ?? 0;
  for (let i = 1; i < r.pts.length; i++) {
    const a = r.pts[i - 1], b = r.pts[i]; Z.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const l = Z.length(); if (l < 1e-4) continue; Z.divideScalar(l); X.set(...r.w[i]); X.addScaledVector(Z, -X.dot(Z)).normalize(); Y.crossVectors(Z, X); s += l * k;
    const m = new THREE.Matrix4().makeBasis(X.clone().multiplyScalar(r.l), Y.clone().multiplyScalar(0.02), Z.clone().multiplyScalar(l * 1.05)); m.setPosition((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
    const q = s % PAGE; L.b.push({ m, c: q > 0.1 && q < 0.45 ? "#D8372E" : i % 3 ? PARCH : PARCH_O, k: "sans", nom: false });
  }
}
void k01;

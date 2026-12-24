/** « Règle floue » — objets : téléphone, photo, tartine, cafetière, café qui coule, tasse, bol, chien, chaussons, chapeau, appareil photo, onde de lumière. PUR. */
import { PI, alea, borne, k01, lisse, mel, pt, tr, type M4, type V3 } from "../fleurs/poses";
import type { squelette } from "../physique/mouvement";
import { bx, cy, pq, sp, tube, type Fam, type ListeO } from "../atelier/dessin";
import type * as THREE from "three";
import { texHalo } from "../atelier/toile";
import { texChausson, texOnde, texTrace } from "./toile";

export type SqP = ReturnType<typeof squelette>;
export type Cam = { pos: V3; look: V3; fov: number };
export const h = (T: number, w: number, g = 0): number => Math.sin(T * w + g);
export const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
/** Boîte, cylindre, sphère sans collision. */
export const bn = (L: ListeO, p: V3, s: V3, c: string, k: Fam = "mat", r?: V3, M: M4 | null = null, lum?: number): void => bx(L, p, s, c, k, r, M, lum, false);
export const cn = (L: ListeO, p: V3, s: V3, c: string, k: Fam = "mat", r?: V3, M: M4 | null = null, lum?: number): void => cy(L, p, s, c, k, r, M, lum, false);
export const so = (L: ListeO, p: V3, s: V3, c: string, k: Fam = "mat", r?: V3, M: M4 | null = null, lum?: number): void => { L.s.push({ m: tr(M, p, r, s), c, k, lum, nom: false }); };
/** Opacité arrondie : peu de matériaux différents. */
export const op = (x: number): number => Math.round(borne(x) * 20) / 20;
export const face = (p: V3, cam: Cam): M4 => { const dx = cam.pos[0] - p[0], dy = cam.pos[1] - p[1], dz = cam.pos[2] - p[2]; return tr(null, p, [-Math.atan2(dy, Math.hypot(dx, dz)), Math.atan2(dx, dz), 0], 1, "YXZ"); };
export const halo = (L: ListeO, p: V3, cam: Cam, r: number, o: number): void => { if (op(o) > 0) pq(L, [0, 0, 0], [2 * r, 2 * r], texHalo(), { M: face(p, cam), alpha: true, additif: true, brut: 1, opac: op(o) }); };

// ------------------------------------------------------------------ Mains
export function doigts(L: ListeO, C: M4, peau: string): void { for (let i = 0; i < 4; i++) bn(L, [-0.123 + i * 0.082, -0.525, 0.03], [0.07, 0.09, 0.27], peau, "peau", undefined, C); }
export function mainOuverte(L: ListeO, M: M4, peau: string, s: 1 | -1 = 1, k: Fam = "peau"): void { bn(L, [0, 0, 0], [0.36, 0.3, 0.15], peau, k, undefined, M); for (let i = 0; i < 4; i++) bn(L, [(i - 1.5) * 0.1, 0.27 - 0.03 * Math.abs(i - 1.4), 0], [0.082, 0.28, 0.1], peau, k, [0, 0, -(i - 1.5) * 0.12], M); bn(L, [s * 0.23, 0.03, 0.02], [0.2, 0.1, 0.1], peau, k, [0, 0, s * 0.6], M); }
export function indexPointe(L: ListeO, M: M4, peau: string): void { bn(L, [0, 0, 0], [0.33, 0.37, 0.34], peau, "peau", undefined, M); bn(L, [0, 0.125, 0.31], [0.11, 0.105, 0.36], peau, "peau", undefined, M); for (let i = 0; i < 3; i++) bn(L, [0, 0.015 - i * 0.088, 0.185], [0.35, 0.074, 0.13], peau, "peau", undefined, M); bn(L, [0.17, 0.09, 0.08], [0.08, 0.1, 0.24], peau, "peau", [0.35, 0, 0], M); }

// ------------------------------------------------------------------ Téléphone, photos
/** Téléphone : écran vers +z de `M`, 0,38 × 0,76. */
export function tel(L: ListeO, M: M4, tex: THREE.Texture | null, lum = 0.9): void {
  bn(L, [0, 0, 0], [0.38, 0.76, 0.055], "#FF7A2E", "lisse", undefined, M); bn(L, [0, 0, 0.022], [0.35, 0.73, 0.03], "#0E1018", "lisse", undefined, M);
  if (tex) pq(L, [0, 0, 0.041], [0.33, 0.7], tex, { M, lum }); so(L, [-0.1, 0.26, -0.035], [0.1, 0.1, 0.05], "#1A1C26", "lisse", undefined, M); so(L, [-0.1, 0.26, -0.052], [0.05, 0.05, 0.03], "#7AB8E8", "lisse", undefined, M); so(L, [0.04, 0.28, -0.03], [0.05, 0.05, 0.03], "#FFF4D0", "lum", undefined, M, 1.1);
}
/** Tirage papier à bord blanc (face +z). */
export function tirage(L: ListeO, M: M4, l: number, tex: THREE.Texture, o: { lum?: number; ep?: number } = {}): void { const H = l * 1.25; bn(L, [0, 0, -0.012 - (o.ep ?? 0.02) / 2], [l * 1.1, H * 1.08, o.ep ?? 0.02], "#FFFFFF", "papier", undefined, M); pq(L, [0, 0, 0.002], [l, H], tex, o.lum ? { M, lum: o.lum } : { M, rug: 0.5 }); }
export function aimant(L: ListeO, p: V3, c: string, M: M4 | null = null): void { cn(L, p, [0.12, 0.05, 0.12], c, "lisse", [PI / 2, 0, 0], M); }
/** Appareil photo compact (objectif vers +z). */
export function appareil(L: ListeO, M: M4): void { bn(L, [0, 0, 0], [0.62, 0.4, 0.2], "#2A2E3A", "cuir", undefined, M); bn(L, [0, 0.21, 0], [0.6, 0.07, 0.2], "#D8DEE8", "metal", undefined, M); cn(L, [0, -0.01, 0.16], [0.3, 0.18, 0.3], "#D8DEE8", "metal", [PI / 2, 0, 0], M); cn(L, [0, -0.01, 0.26], [0.22, 0.03, 0.22], "#1E2A4A", "lisse", [PI / 2, 0, 0], M); bn(L, [0.2, 0.13, 0.11], [0.13, 0.09, 0.03], "#FFF8E0", "lum", undefined, M, 1.0); }

// ------------------------------------------------------------------ Le petit déjeuner
/** Tartine à la confiture : dessus vers +y de `M`. `croc` : une bouchée en moins. */
export function tartine(L: ListeO, M: M4, croc = true): void { bn(L, [0, 0, 0], [0.4, 0.075, 0.3], "#C8823A", "papier", undefined, M); bn(L, [0, 0.012, 0], [0.36, 0.07, 0.26], "#F2D0A0", "papier", undefined, M); bn(L, [-0.01, 0.05, 0], [0.31, 0.035, 0.2], "#D8143A", "lisse", undefined, M); for (let i = 0; i < 4; i++) so(L, [-0.12 + i * 0.08, 0.066, 0.05 * (i % 2 ? 1 : -1)], [0.08, 0.04, 0.07], "#E8284A", "lisse", undefined, M); if (croc) so(L, [0.2, 0.01, 0.12], [0.13, 0.12, 0.13], "#F2D0A0", "papier", undefined, M); }
/** Cafetière émaillée ; bec vers +x local, anse vers −x ; origine à l'anse (la main). */
export function cafetiere(L: ListeO, M: M4): void { const c = "#E8283A"; cn(L, [0.32, -0.02, 0], [0.4, 0.5, 0.4], c, "lisse", undefined, M); cn(L, [0.32, 0.25, 0], [0.32, 0.08, 0.32], "#FFFFFF", "lisse", undefined, M); so(L, [0.32, 0.33, 0], [0.1, 0.1, 0.1], "#FFFFFF", "lisse", undefined, M); bn(L, [0.58, 0.1, 0], [0.26, 0.1, 0.1], c, "lisse", [0, 0, 0.75], M); bn(L, [0.04, 0, 0], [0.07, 0.34, 0.09], "#2A2A32", "mat", undefined, M); for (const y of [-0.16, 0.16]) bn(L, [0.1, y, 0], [0.16, 0.06, 0.09], "#2A2A32", "mat", undefined, M); for (let i = 0; i < 5; i++) so(L, [0.32 + 0.19 * Math.sin(i * 1.26 + 0.3), -0.05 + 0.1 * (i % 2), 0.19 * Math.cos(i * 1.26 + 0.3)], [0.07, 0.07, 0.05], "#FFFFFF", "lisse", undefined, M); }
export const BEC: V3 = [0.68, 0.2, 0];
export const CAFE = "#4A2412";
/** Le café coule à côté du bol : filet, flaque qui grandit jusqu'au bord, cascade. `k` 0..1 = taille de la flaque ; `bec` : point d'où il coule (null = il ne coule plus). */
export function cafe(L: ListeO, T: number, tache: V3, bord: number, k: number, bec: V3 | null): void {
  if (bec) { for (let i = 0; i < 5; i++) { const u = i / 5, v = (i + 1) / 5, q = (w: number): V3 => [mel(bec[0], tache[0], lisse(w)), mel(bec[1], tache[1], w * w), mel(bec[2], tache[2], lisse(w))]; tube(L, q(u), q(v), 0.075 - 0.02 * u + 0.012 * h(T, 31, i), CAFE, "lisse"); } for (let i = 0; i < 7; i++) { const u = (T * 2.6 + i / 7) % 1, a = i * 2.3; so(L, [tache[0] + 0.34 * u * Math.sin(a), tache[1] + 0.05 + 0.5 * u * (1 - u), tache[2] + 0.34 * u * Math.cos(a)], [0.05, 0.05, 0.05], CAFE, "lisse"); } }
  const y = tache[1] + 0.008, D: Array<[number, number, number]> = [[0, 0, 0.62], [0.16, 0.16, 0.46], [-0.18, 0.2, 0.5], [0.05, 0.36, 0.42], [-0.1, 0.5, 0.34], [0.2, -0.1, 0.32]]; D.forEach(([x, z, r], i) => { const q = r * k01(k, i * 0.1, i * 0.1 + 0.4); if (q > 0.03) cn(L, [tache[0] + x, y + 0.002 * i, tache[2] + z], [q, 0.014, q * 0.86], CAFE, "lisse"); });
  if (k > 0.75) { const x = tache[0] + 0.0, z = bord + 0.03; for (let i = 0; i < 6; i++) { const u = (T * 1.9 + i / 6) % 1; bn(L, [x + 0.05 * (i % 3) - 0.05, mel(tache[1] - 0.04, 0.04, u * u), z], [0.06, 0.2, 0.05], CAFE, "lisse"); } cn(L, [x, 0.012, z + 0.1], [0.5 * k, 0.014, 0.34 * k], CAFE, "lisse"); }
}
export function tasse(L: ListeO, M: M4, c = "#FFFFFF", anse = 1): void { cn(L, [0, 0, 0], [0.3, 0.32, 0.3], c, "lisse", undefined, M); cn(L, [0, 0.161, 0], [0.25, 0.012, 0.25], CAFE, "lisse", undefined, M); bn(L, [anse * 0.2, 0, 0], [0.12, 0.05, 0.05], c, "lisse", [0, 0, 0.5], M); bn(L, [anse * 0.24, -0.02, 0], [0.05, 0.18, 0.05], c, "lisse", undefined, M); so(L, [0, 0.0, 0.152], [0.11, 0.1, 0.02], "#E8283A", "lisse", undefined, M); }
/** Bol à prénom, céréales dedans (origine : dessous). */
export function bol(L: ListeO, M: M4, plein = 1): void { cn(L, [0, 0.03, 0], [0.24, 0.06, 0.24], "#2E7AE8", "lisse", undefined, M); cn(L, [0, 0.14, 0], [0.5, 0.18, 0.5], "#FFFFFF", "lisse", undefined, M); cn(L, [0, 0.2, 0], [0.53, 0.05, 0.53], "#2E7AE8", "lisse", undefined, M); if (plein > 0) { cn(L, [0, 0.229, 0], [0.46, 0.01, 0.46], "#FFFDF4", "lisse", undefined, M); for (let i = 0; i < 9; i++) bn(L, [0.15 * Math.sin(i * 2.4) * (0.4 + (i % 3) / 3), 0.242, 0.15 * Math.cos(i * 2.4) * (0.4 + (i % 3) / 3)], [0.08, 0.03, 0.08], i % 2 ? "#E8A23A" : "#D88A2A", "papier", [0, i, 0], M); } }

// ------------------------------------------------------------------ La mère : cheveux qui dépassent, chaussons à pompon
export function mechesFolles(L: ListeO, sq: SqP, T: number, fou = 0.35, c = "#A8481E"): void {
  const D: Array<[V3, V3, number]> = [[[-0.36, 0.86, 0.3], [0.5, 0, 0.9], 0.34], [[0.38, 0.84, 0.28], [0.5, 0, -1.0], 0.36], [[0.12, 1.2, -0.3], [-0.5, 0, -0.5], 0.36], [[-0.14, 1.2, -0.34], [-0.6, 0, 0.6], 0.32], [[-0.42, 0.42, 0.18], [0.2, 0, 0.35], 0.42], [[0.42, 0.4, 0.18], [0.2, 0, -0.35], 0.46], [[0, 1.0, 0.36], [0.9, 0, 0.2], 0.26]];
  D.forEach(([p, r, l], i) => bn(L, [p[0] * (1 + 0.14 * fou), p[1] + 0.06 * fou, p[2]], [0.075, l * (0.8 + 0.9 * fou), 0.075], c, "mat", [r[0] * (0.6 + fou), 0, r[2] * (0.6 + 1.1 * fou) + 0.07 * h(T, 5 + i, i)], sq.tete));
}
export function pompons(L: ListeO, sq: SqP): void { for (const p of [sq.piedG, sq.piedD]) { bn(L, [0, 0.0, 0.1], [0.46, 0.15, 0.5], "#FF8AAE", "laine", undefined, p); so(L, [0, 0.1, 0.24], [0.24, 0.22, 0.24], "#FFFFFF", "laine", undefined, p); } }

// ------------------------------------------------------------------ Le chien
export type EtatChien = { court?: number; ph?: number; tete?: [number, number, number]; gueule?: number; queue?: number; cabre?: number };
/** Petit terrier crème et roux, collier rouge (origine : sol, avant vers +z). `cabre` : dressé sur les pattes arrière. */
export function chien(L: ListeO, M0: M4, T: number, o: EtatChien = {}): M4 {
  const P = "#F6E8CE", B = "#C87A3A", N = "#2A1A1E", ph = o.ph ?? 0, c = o.court ?? 0, cb = o.cabre ?? 0, C = tr(tr(M0, [0, 0.46 + 0.05 * c * Math.abs(Math.sin(ph)), -0.34]), [0, 0, 0], [-1.05 * cb + 0.12 * c * Math.sin(ph), 0, 0]);
  bn(L, [0, 0.06, 0.34], [0.42, 0.4, 0.86], P, "laine", undefined, C); bn(L, [0.02, 0.17, 0.2], [0.44, 0.22, 0.42], B, "laine", undefined, C);
  for (const s of [-1, 1]) { const a = tr(C, [s * 0.14, -0.08, 0.62], [cb ? -0.9 + 0.25 * h(T, 12, s) : 0.75 * c * Math.sin(ph + (s > 0 ? 0.5 : 0)), 0, 0]), r = tr(C, [s * 0.14, -0.08, 0.02], [1.05 * cb + 0.75 * c * Math.sin(ph + PI + (s > 0 ? 0.5 : 0)), 0, 0]); for (const q of [a, r]) { bn(L, [0, -0.17, 0], [0.14, 0.36, 0.15], P, "laine", undefined, q); bn(L, [0, -0.35, 0.03], [0.15, 0.08, 0.2], "#FFFFFF", "laine", undefined, q); } }
  bn(L, [0, 0.34, -0.12], [0.1, 0.4, 0.1], P, "laine", [-0.5, 0, 0.55 * h(T, 17) * (o.queue ?? 1)], C); bn(L, [0, 0.26, 0.78], [0.36, 0.1, 0.34], "#E8283A", "cuir", [0.5, 0, 0], C); so(L, [0, 0.12, 0.98], [0.11, 0.11, 0.06], "#F2C030", "metal", undefined, C);
  const t = o.tete ?? [0, 0, 0], Tt = tr(C, [0, 0.5, 0.86], [t[1] + 1.05 * cb, t[0], t[2]], 1, "YXZ"); bn(L, [0, 0, 0], [0.5, 0.46, 0.44], P, "laine", undefined, Tt); bn(L, [0.13, 0.1, 0.01], [0.25, 0.28, 0.46], B, "laine", undefined, Tt); bn(L, [0, -0.08, 0.3], [0.28, 0.2, 0.26], "#FFFFFF", "laine", undefined, Tt); bn(L, [0, 0.01, 0.44], [0.14, 0.1, 0.07], N, "lisse", undefined, Tt);
  const g = o.gueule ?? 0.6; bn(L, [0, -0.2 - 0.05 * g, 0.27], [0.22, 0.05, 0.2], "#8A3A3A", "mat", [0.3 * g, 0, 0], Tt); bn(L, [0, -0.22 - 0.07 * g, 0.37], [0.12, 0.04, 0.2], "#FF6A7E", "lisse", [0.7 * g, 0, 0], Tt); for (const s of [-1, 1]) { so(L, [s * 0.13, 0.08, 0.225], [0.1, 0.11, 0.05], N, "lisse", undefined, Tt); so(L, [s * 0.13 + 0.02, 0.105, 0.25], [0.035, 0.035, 0.02], "#FFFFFF", "lum", undefined, Tt, 0.95); bn(L, [s * 0.27, s > 0 ? 0.08 : 0.3, -0.02], [0.09, 0.3, 0.2], B, "laine", [0, 0, s > 0 ? 0.35 + 0.2 * h(T, 11) : 0.15], Tt); }
  return Tt;
}

// ------------------------------------------------------------------ Chaussons à carreaux, chapeau, silhouette de buée
/** Un chausson (pointe vers +z, semelle à y = 0). */
export function chausson(L: ListeO, M: M4): void { const D = { M, rug: 0.95 }; bn(L, [0, 0.03, 0], [0.44, 0.06, 0.82], "#5A3420", "mat", undefined, M); bn(L, [0, 0.13, 0.14], [0.42, 0.2, 0.5], "#C8283A", "laine", undefined, M); pq(L, [0, 0.232, 0.14], [0.42, 0.5], texChausson(), { ...D, r: [-PI / 2, 0, 0] }); pq(L, [0, 0.13, 0.392], [0.42, 0.2], texChausson(), D); for (const s of [-1, 1]) pq(L, [s * 0.212, 0.13, 0.14], [0.5, 0.2], texChausson(), { ...D, r: [0, (s * PI) / 2, 0] }); bn(L, [0, 0.11, -0.27], [0.42, 0.14, 0.26], "#FFF4E0", "laine", undefined, M); so(L, [0, 0.27, 0.24], [0.17, 0.15, 0.17], "#FFF4E0", "laine", undefined, M); }
export function chapeau(L: ListeO, M: M4, c = "#8A5A2E"): void { cn(L, [0, 0.04, 0], [1.1, 0.06, 1.1], c, "tissu", undefined, M); cn(L, [0, 0.24, 0], [0.7, 0.42, 0.7], c, "tissu", undefined, M); cn(L, [0, 0.12, 0], [0.73, 0.13, 0.73], "#E8283A", "tissu", undefined, M); }
export function trace(L: ListeO, p: V3, cam: Cam, H: number, o: number): void { if (op(o) > 0) pq(L, [0, H / 2, 0], [H * 0.57, H], texTrace(), { M: tr(null, p, [0, Math.atan2(cam.pos[0] - p[0], cam.pos[2] - p[2]), 0]), alpha: true, brut: 0.95, opac: op(o) }); }

// ------------------------------------------------------------------ L'éclair
/** Anneau de lumière qui s'élargit face à la caméra, et sa traîne d'étincelles. `r` : rayon (u). */
export function onde(L: ListeO, p: V3, cam: Cam, r: number, o: number, T = 0, n = 26): void {
  if (r < 0.05 || op(o) <= 0) return; pq(L, [0, 0, 0], [2 * r, 2 * r], texOnde(), { M: face(p, cam), alpha: true, additif: true, brut: 1, opac: op(o) });
  const M = face(p, cam); for (let i = 0; i < n; i++) { const a = i * 2.39996 + 0.2 * h(T, 3, i), q = r * (0.86 - 0.25 * alea(i * 3)), e = 0.03 + 0.05 * alea(i); bn(L, [q * Math.cos(a), q * Math.sin(a), 0.1 + 0.4 * alea(i * 7)], [e, e, e], i % 3 ? "#FFE28A" : "#FFFFFF", "lum", [a, a, 0], M, 0.5 + 1.1 * o); }
}
/** Éclat d'un déclencheur : étoile blanche qui claque puis s'éteint. */
export function eclair(L: ListeO, p: V3, cam: Cam, u: number, r: number): void { if (u < 0 || u > 0.42) return; const k = u < 0.05 ? 1 : Math.exp(-(u - 0.05) / 0.11); halo(L, p, cam, r * (0.7 + 0.5 * k), k); const M = face(p, cam); for (const a of [0, PI / 2, PI / 4, -PI / 4]) bn(L, [0, 0, 0.02], [r * (a === 0 || a === PI / 2 ? 1.5 : 0.8) * k, 0.05 * k * r + 0.002, 0.01], "#FFFFFF", "lum", [0, 0, a], M, 1.5 * k); }
export { pt };

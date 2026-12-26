/** Lieu « nuit » : petits objets et effets propres (rond de lumière, bocal de fleurs, soucoupe, mousse, ondes couchées sur la brume, voile de brume, notes qui montent). PUR. */
import type * as THREE from "three";
import { bx, cy, pq, sp, type ListeO } from "../../../atelier/dessin";
import { PI, alea, borne, k01, lisse, mel, tr, type M4, type V3 } from "../../../fleurs/poses";
import { JAUNES, OR, PETITE, fleur, petiteCuillere } from "../../commun";
import { texHalo, texHaloOr, texOnde, texture } from "../../toile";
import { CUILL, FLEURS } from "./decor";

const q20 = (x: number) => Math.round(20 * x) / 20;
/** Repère posé en `p`, +z tourné vers `cible` (lampe tenue ou posée). */
export function viseM(p: V3, cible: V3, e = 1): M4 { const dx = cible[0] - p[0], dy = cible[1] - p[1], dz = cible[2] - p[2]; return tr(null, p, [-Math.atan2(dy, Math.hypot(dx, dz)), Math.atan2(dx, dz), 0], e, "YXZ"); }

// ------------------------------------------------------------------ La lumière de la lampe torche
/** Rond de lumière couché sur le sol (ou debout contre la pierre : `debout`), rayon `r`, force `k`. */
export function rond(L: ListeO, p: V3, r: number, k: number, debout = false): void { if (k < 0.03) return; pq(L, p, [2 * r, 2 * r], texHaloOr(), { r: [debout ? 0 : -PI / 2, 0, 0], additif: true, alpha: true, brut: q20(k) }); }

// ------------------------------------------------------------------ Ce qui est posé devant la petite pierre
/** Le bocal de fleurs jaunes, les mêmes que dans la cuisine. */
export function bocal(L: ListeO, T: number): void {
  const M = tr(null, FLEURS); cy(L, [0, 0.17, 0], [0.3, 0.34, 0.3], "#CFE4E6", "verre", undefined, M, undefined, false); cy(L, [0, 0.12, 0], [0.26, 0.2, 0.26], "#8FC0CC", "verre", undefined, M, undefined, false); cy(L, [0, 0.345, 0], [0.33, 0.035, 0.33], "#E8EEF0", "verre", undefined, M, undefined, false); cy(L, [0, 0.27, 0], [0.325, 0.05, 0.325], "#D8504A", "tissu", undefined, M, undefined, false);
  for (let i = 0; i < 8; i++) { const a = i * 2.4, r = 0.36 * Math.sqrt((i + 0.4) / 8); fleur(L, tr(M, [0.04 * Math.cos(a), 0.16, 0.04 * Math.sin(a)], [r * Math.cos(a) + 0.02 * Math.sin(T * 1.3 + i), a, r * Math.sin(a)]), JAUNES[i % 2], 0.82 + 0.12 * (i % 3)); }
}
/** La soucoupe : la petite cuillère, et trois miettes de gâteau au citron. */
export function soucoupe(L: ListeO): void {
  const M = tr(null, CUILL, [0, 0.4, 0]); cy(L, [0, 0.02, 0], [0.86, 0.04, 0.86], "#FBFAF6", "lisse", undefined, M, undefined, false); cy(L, [0, 0.043, 0], [0.6, 0.01, 0.6], "#EDE8DC", "lisse", undefined, M, undefined, false); petiteCuillere(L, tr(M, [0.02, 0.05, 0.02], [0, 0.7, 0]), 1.05);
  for (const [x, z, e] of [[-0.2, -0.06, 0.09], [-0.12, 0.14, 0.06], [-0.24, 0.08, 0.05]]) bx(L, [x, 0.07, z], [e, e * 0.7, e], x < -0.2 ? "#F2D27E" : "#FFEFA0", "papier", [0.2, x * 9, 0], M, undefined, false);
}
/** La face de la petite pierre : milieu du texte, plan. */
export const FACE_P: V3 = [PETITE[0], 0.65, PETITE[2] + 0.138];
/** Où passe le doigt sur la pierre (`u` 0..1) : trois allers, du haut vers le bas. */
export function cheminDoigt(u: number): V3 { const P: Array<[number, number]> = [[0.33, 0.92], [-0.3, 0.88], [-0.33, 0.74], [0.32, 0.7], [0.34, 0.57], [-0.32, 0.53]], x = borne(u, 0, 0.9999) * (P.length - 1), i = Math.floor(x), v = x - i; return [FACE_P[0] + mel(P[i][0], P[i + 1][0], v), mel(P[i][1], P[i + 1][1], v), FACE_P[2]]; }
const N_M = 74;
const TOUFFES = Array.from({ length: N_M }, (_, i) => { const p: V3 = [FACE_P[0] + 0.78 * (alea(i * 3 + 1) - 0.5), 0.42 + 0.58 * alea(i * 7 + 2), FACE_P[2] + 0.012]; let u = 1; for (let k = 0; k <= 120; k++) { const c = cheminDoigt(k / 120); if (Math.hypot(c[0] - p[0], c[1] - p[1]) < 0.16) { u = k / 120; break; } } return { p, u, e: 0.13 + 0.09 * alea(i * 5) }; });
/** La mousse sur la date : `u(T)` = où en est le doigt. `tu` donne l'instant où il atteint l'avancement u. Les touffes tombent et restent au pied de la pierre. */
export function mousse(L: ListeO, T: number, tu: ((u: number) => number) | null): void {
  TOUFFES.forEach(({ p, u, e }, i) => {
    const s = tu ? T - tu(u) : -1, C = ["#6E8A44", "#5C7A3A", "#7E9A50"][i % 3]; if (s <= 0) { sp(L, p, [e, e * 0.86, 0.085], C, "laine", [0, 0, i]); return; }
    const y = p[1] + 0.35 * s - 4.6 * s * s, bas = 0.24 + 0.05 * alea(i), z = p[2] + Math.min(0.3 + 0.1 * alea(i * 9), 0.55 * s); sp(L, [p[0] + 0.1 * (alea(i * 11) - 0.5) * Math.min(1, 4 * s), Math.max(z > -31.98 ? 0.09 : bas, y), z], [e, e * 0.6, e * 0.7], C, "laine", [Math.min(3, s * 6), i, 0]);
  });
}

// ------------------------------------------------------------------ Les cloches qu'on voit : notes qui montent, cercles couchés sur la brume
const versCam = (p: V3, c: V3): V3 => [-Math.atan2(c[1] - p[1], Math.hypot(c[0] - p[0], c[2] - p[2])), Math.atan2(c[0] - p[0], c[2] - p[2]), 0];
/** Quatre notes, quatre anneaux d'or, chacun plus haut (`sens` 1) ou plus bas (-1) que le précédent. */
export function escalier(L: ListeO, p: V3, T: number, coups: number[], cam: V3, sens: 1 | -1, e = 1): void {
  coups.forEach((t0, i) => { const u = (T - t0) / 2.4; if (u < 0 || u > 1) return; const q: V3 = [p[0], p[1] + e * (sens > 0 ? 0.62 * i + 0.25 : 0.62 * (3 - i) + 0.25) + 0.35 * e * u, p[2]], k = lisse(borne(u / 0.08)) * (1 - lisse(borne((u - 0.45) / 0.55))), d = e * (1.0 + 0.75 * (1 - (1 - u) ** 2)); L.p.push({ m: tr(null, q, versCam(q, cam), [d, d, 1], "YXZ"), tex: texOnde(), brut: q20(0.95 * k), additif: true, alpha: true }); L.p.push({ m: tr(null, q, versCam(q, cam), [0.55 * e, 0.55 * e, 1], "YXZ"), tex: texHaloOr(), brut: q20(0.7 * k), additif: true, alpha: true }); });
}
export const V_ONDE = 8.2;
/** Cercles couchés sur la brume, partis d'une cloche à chaque coup ; à `t1` tout s'arrête : ils gardent leur taille, descendent et s'éteignent en `fin` secondes. */
export function ondesSol(L: ListeO, c: V3, T: number, coups: number[], t1: number, k: number, o: { rmax?: number; fin?: number; y?: number } = {}): void {
  const R = o.rmax ?? 17, y0 = o.y ?? 0.62, stop = Math.max(0, T - t1), fin = o.fin ?? 3;
  for (const t0 of coups) { if (T < t0) continue; const r = 0.5 + V_ONDE * (Math.min(T, t1) - t0); if (r > R) continue; const a = k * (1 - r / R) ** 0.7 * lisse(borne((T - t0) / 0.15)) * (1 - lisse(stop / fin)); if (a < 0.03) continue; const y = mel(y0, 0.06, lisse(stop / (fin * 0.55))); L.p.push({ m: tr(null, [c[0], y, c[2]], [-PI / 2, 0, 0], [2.17 * r, 2.17 * r, 1]), tex: texOnde(), brut: q20(a), additif: true, alpha: true }); }
}
/** Poussière d'or qui retombe après l'arrêt, autour de `p` (rayon `r`) : de moins en moins, puis plus rien. */
export function retombe(L: ListeO, p: V3, T: number, t1: number, r: number, n = 70, duree = 5.5): void {
  const s = T - t1; if (s < 0 || s > duree) return; const k = 1 - lisse(borne((s - duree * 0.55) / (duree * 0.45)));
  for (let i = 0; i < n; i++) { const a = alea(i * 3 + 5) * 6.283, q = Math.sqrt(alea(i * 7 + 1)) * r, h = 0.5 + 3.2 * alea(i * 11), v = 0.55 + 0.5 * alea(i * 5), y = Math.max(0.05, h - v * s * 0.8), e = 0.055 * k * (0.7 + 0.6 * alea(i * 13)); if (e < 0.006) continue; sp(L, [p[0] + Math.sin(a) * q + 0.14 * Math.sin(s * 1.6 + i) * (y > 0.06 ? 1 : 0), y, p[2] + Math.cos(a) * q], [e, e, e], OR, "lum", undefined, null, 1.7); }
}

// ------------------------------------------------------------------ La brume qui passe devant l'objectif
const texVoile = (): THREE.CanvasTexture => texture("ln-voile", 256, 256, (c) => { c.fillStyle = "#9FB2DC"; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 40; i++) { const x = alea(i * 3) * 256, y = alea(i * 7) * 256, r = 30 + 60 * alea(i * 5), g = c.createRadialGradient(x, y, 0, x, y, r), b = i % 2; g.addColorStop(0, b ? "rgba(190,206,240,0.4)" : "rgba(112,134,190,0.4)"); g.addColorStop(1, "rgba(150,170,220,0)"); c.fillStyle = g; c.fillRect(0, 0, 256, 256); } });
/** Le voile : `k` 0..1 (1 = on ne voit plus que la brume). Il glisse, il ne s'allume pas. */
export function voile(L: ListeO, cam: { pos: V3; look: V3; fov: number }, T: number, k: number): void {
  if (k < 0.03) return; const d: V3 = [cam.look[0] - cam.pos[0], cam.look[1] - cam.pos[1], cam.look[2] - cam.pos[2]], n = Math.hypot(...d), D = 0.7, p: V3 = [cam.pos[0] + d[0] / n * D, cam.pos[1] + d[1] / n * D, cam.pos[2] + d[2] / n * D];
  L.p.push({ m: tr(null, p, [-Math.atan2(-d[1], Math.hypot(d[0], d[2])), Math.atan2(-d[0], -d[2]), 0], [3.6, 2.4, 1], "YXZ"), tex: texVoile(), alpha: true, brut: 0.34, opac: q20(k) });
  for (let i = 0; i < 3; i++) { const x = (((T * 0.5 + i * 0.37) % 1) - 0.5) * 1.8, R = tr(null, p, [-Math.atan2(-d[1], Math.hypot(d[0], d[2])), Math.atan2(-d[0], -d[2]), 0], undefined, "YXZ"); L.p.push({ m: tr(R, [x, 0.25 * Math.sin(i * 2), 0.03 * (i + 1)], [0, 0, i], [1.5, 1.1, 1]), tex: texHalo(), alpha: true, additif: true, brut: q20(0.16 * k) }); }
}
void k01;

/** Objets suivis par le jeu ET par les effets (plat, frites, ballon, seau, éponge, miroir) : positions en fonction de T, calées sur les mots. PUR. */
import type { Donnees } from "../../../atelier/temps";
import { R, jongle, plongeon, pointFrappe, rebonds, roule, vol } from "../../commun";
import { CUIS, NUIT, BANC, V as VEST } from "./decor";
import { K, deb, fin } from "./coupe";
import { PI, alea, borne, k01, lisse, m3, mel, piste, sur, cap, trajet, suit, type Piste, type V3 } from "./outils";

/** Taille de Yazid : 15 ans, les années, 17 ans, 19 ans. */
export const E = { q: 0.88, a: [0.88, 0.92, 0.96], j: 0.96, d: 0.99 };

// ------------------------------------------------------------------ Chambre : la coupe en alu
export function coupeP(d: Donnees, T: number): V3 { const k = K(d), u = k01(T, k.coupe - 0.55, k.coupe); return m3([-1.8, 0.99, 0.7], [NUIT.p[0] + 0.12, NUIT.h, 0.36], u); }

// ------------------------------------------------------------------ Cuisine : le plat, les frites, la tartine
export const servante = (d: Donnees) => trajet([[4.1, -1.62], [2.8, -1.62], [1.88, -1.3]], deb(d, "FRI-2") - 0.75, 1.75, { ryFin: -0.42 });
export function platP(d: Donnees, T: number): V3 {
  const k = K(d), a = suit(servante(d), T, 0.98), s = Math.sin(a.ry), c = Math.cos(a.ry), porte: V3 = [a.p[0] + 0.86 * s, 1.34 + 0.02 * Math.sin(T * 9), a.p[2] + 0.86 * c];
  return m3(porte, CUIS.plat, k01(T, k.plat - 0.42, k.plat));
}
/** Neuf frites rangées sur la tranche : case i → point du monde (centre de la frite). */
export const caseF = (i: number): V3 => [CUIS.pain[0] - 0.38 + i * 0.095, CUIS.h + 0.175, CUIS.pain[2]];
/** Instant où la frite i est posée (les premières le sont déjà quand le plan commence). */
export const poseF = (d: Donnees, i: number): number => K(d).range + (i - 4) * 0.27;
/** Frite tenue : du plat vers la case. Renvoie l'indice en cours (ou −1) et la position. */
export function friteTenue(d: Donnees, T: number): { i: number; p: V3 } {
  for (let i = 5; i < 9; i++) { const t1 = poseF(d, i), t0 = t1 - 0.27; if (T >= t0 && T < t1) { const u = (T - t0) / 0.27, a: V3 = [CUIS.plat[0] - 0.6, CUIS.h + 0.42, CUIS.pain[2] + 0.12], b = caseF(i), v = lisse(u); return { i, p: [mel(a[0], b[0], v), mel(a[1], b[1] + 0.05, v) + 0.32 * Math.sin(PI * v), mel(a[2], b[2], v)] }; } }
  return { i: -1, p: caseF(8) };
}

// ------------------------------------------------------------------ Terrain
export const P1: Piste = piste([[-3.2, -15], [-1.4, -10], [1.5, -5.4], [-1.5, -1.2], [0.4, 3.2], [0.6, 8], [0.4, 16]]);
/** Conduite sur la piste : distance parcourue à T. */
export const s1 = (d: Donnees, T: number): number => 1.2 + 5.6 * (T - deb(d, "SUS-1") + 0.2);
export function balle1(d: Donnees, T: number): { p: V3; rot: V3 } { const s = s1(d, T), u = s / 2.2, k = u - Math.floor(u), a = s + 0.72 + 0.42 * Math.sin(PI * k), q = sur(P1, a); return { p: [q.x, R, q.z], rot: roule(a, cap(P1, a)) }; }
export const Z2 = -6.2, V2 = 5.3;
export function balle2(d: Donnees, T: number): { p: V3; rot: V3 } {
  const t0 = K(d).choc, D = deb(d, "SUS-2"), z = (t: number) => Z2 + V2 * (t - D) + 0.8 + 0.3 * Math.abs(Math.sin((t - D) * 4.2));
  if (T < t0 - 0.03) return { p: [0.08, R, z(T)], rot: roule(z(T), 0) };
  const q = rebonds(T, t0, [0.08, R, z(t0 - 0.03)], 0.9, [-4.2, 0, 3.4], 0.5); return { p: q, rot: roule(6 * (T - t0), -0.9) };
}
/** Longueur du banc vers −z et vers +z. */
export function long(d: Donnees, T: number): [number, number] {
  const k = K(d); if (T < k.stretch || T > fin(d, "LAC-5")) return [0, 0];
  if (T >= deb(d, "LAC-5")) return [150, 150];
  if (T >= deb(d, "LAC-4")) return [150, 0];
  const u = T - k.stretch; return [150 * borne(0.1 * u + 0.34 * u * u, 0, 1), 0];
}
/** LAC-5 : le ballon passe et repasse devant lui. */
export function balle5(d: Donnees, T: number): { p: V3; rot: V3 } { const u = T - deb(d, "LAC-5"), A: V3 = [BANC[0] + 3.0, R, -5.6], B: V3 = [BANC[0] + 4.0, R, 5.0], C: V3 = [BANC[0] + 3.4, R, -4.6], q = u < 1.35 ? vol(u, 0.05, 1.3, A, B, 0) : vol(u, 1.42, 2.75, B, C, 0.9); return { p: q.p, rot: roule(q.k * 11, u < 1.35 ? 0.1 : 3.0) }; }
/** Le seau que Lacombe pose devant lui. */
export function seauBanc(d: Donnees, T: number): V3 { const k = K(d), a: V3 = [BANC[0] + 0.98, 0, 0.02]; return [a[0], 0.62 * (1 - k01(T, k.seau - 0.36, k.seau) ** 2) + 0.05 * Math.max(0, Math.sin((T - k.seau) * 26)) * Math.exp(-Math.max(0, T - k.seau) / 0.07) * (T > k.seau ? 1 : 0), a[2]]; }

// ------------------------------------------------------------------ Vestiaire
export const ENTREE = (d: Donnees) => trajet([[8.2, 1.52], [5.4, 1.52], [2.2, 1.1]], deb(d, "SEA-1") - 0.55, 2.35, { ryFin: -1.25 });
/** Seau posé (SEA-2, 3, 4, 6, DEB-1) ; tenu à la main pendant l'entrée. */
export const SEAU: Record<string, V3> = { "SEA-2": [-0.86, 0, 1.12], "SEA-3": [-1.15, 0, 0.3], "SEA-4": [1.25, 0, 0.7], "SEA-5": [-4.7, 0, 2.55], "SEA-6": [1.05, 0, 0.55], "DEB-1": [1.75, 0, -0.5] };
/** SEA-2 : l'éponge plonge, s'essore, puis frotte le carreau. */
export function eponge2(d: Donnees, T: number): V3 {
  const k = K(d), S = SEAU["SEA-2"], haut: V3 = [S[0] + 0.1, 1.12, S[2] - 0.05], eau: V3 = [S[0] + 0.05, 0.62, S[2]];
  if (T < k.eponge) return m3(haut, eau, Math.sin(PI * borne((T - k.sseau + 0.25) / (k.eponge - k.sseau + 0.2))));
  const c: V3 = [0.12 + 0.34 * Math.sin((T - k.frotte) * 12.5), 0.09, 1.02 + 0.1 * Math.cos((T - k.frotte) * 6.2)];
  return m3(haut, c, k01(T, k.eponge + 0.05, k.frotte + 0.06));
}
/** SEA-3 : il s'arrête quand le copain passe, puis recommence. */
export function eponge3(d: Donnees, T: number): V3 { const k = K(d), a = deb(d, "SEA-3"), r = k01(T, k.recommence - 0.2, k.recommence + 0.05), av = 1 - k01(T, a + 0.35, a + 0.6), f = Math.max(av, r); return [-0.05 + 0.36 * f * Math.sin(T * 12.5), 0.09, 0.5 + 0.12 * f * Math.cos(T * 6.2)]; }
/** SEA-6 : gros plan, il frotte en rond. */
export const eponge6 = (T: number): V3 => [-0.08 + 0.3 * Math.sin(T * 11), 0.09, 0.98 + 0.12 * Math.cos(T * 11)];
/** SEA-4 : les deux coups d'éponge qui font passer les années. */
export const annees = (d: Donnees): [number, number] => { const a = deb(d, "SEA-4"); return [a + 0.6, a + 1.2]; };
export const rang = (d: Donnees, T: number): 0 | 1 | 2 => { const [a, b] = annees(d); return T < a ? 0 : T < b ? 1 : 2; };
/** Vitre imaginaire de SEA-4 : l'éponge passe devant l'objectif. */
export const VITRE4 = 1.5;
export function eponge4(d: Donnees, T: number): V3 { let x = -0.5 + 0.14 * Math.sin(T * 9), y = 1.62 + 0.05 * Math.cos(T * 9); for (const t of annees(d)) { const u = (T - t) / 0.2; if (Math.abs(u) < 1.6) { const w = Math.exp(-u * u * 1.4); y += 0.34 * w; x += 0.34 * w * Math.sin(u * 1.6); } } return [x, y, VITRE4 - 0.1]; }

// SEA-5 : le miroir. Chemin de l'éponge sur la glace [z, y], instants relatifs au début du plan
export const XM = -VEST.x + 0.06;
const CH: Array<[number, number, number]> = [[0, 0.95, 2.02], [0.24, 0.5, 2.4], [0.5, 0.18, 2.05], [0.75, 0.72, 1.86], [1.0, 0.3, 1.62], [1.25, 0.78, 1.5], [1.5, 0.5, 1.72], [2.6, 0.48, 1.78]];
export function epongeM(u: number): [number, number] { let i = 1; while (i < CH.length - 1 && CH[i][0] < u) i++; const a = CH[i - 1], b = CH[i], k = lisse(borne((u - a[0]) / (b[0] - a[0]))); return [mel(a[1], b[1], k), mel(a[2], b[2], k)]; }
export type Case = { z: number; y: number; t: number; g: number };
let CASES: Case[] | null = null;
/** Boue du miroir : une case toutes les 0,12 u, et l'instant (relatif) où elle lâche : au passage de l'éponge, puis la coulée s'élargit vers le bas. */
export function cases(): Case[] {
  if (CASES) return CASES; const C: Case[] = [], P = Array.from({ length: 60 }, (_, i) => { const u = i * 0.028 - 0.12; return { u, q: epongeM(u) }; });
  for (let i = 0; i < 45; i++) for (let j = 0; j < 23; j++) {
    const z = -2.64 + i * 0.12, y = VEST.my0 + 0.05 + j * 0.12, g = i * 31 + j * 7; let t = 99;
    for (const { u, q } of P) { const dz = z - q[0], dy = y - q[1], r = Math.hypot(dz * 0.8, dy > 0 ? dy : dy * 0.62); if (r < 0.27) t = Math.min(t, u); else if (r < 1.42) t = Math.min(t, u + 0.12 + (r - 0.27) * 0.72 + 0.14 * alea(g)); }
    C.push({ z, y, t: t > 2.6 ? 99 : t, g });
  }
  return (CASES = C);
}

// ------------------------------------------------------------------ 1989 et le premier but
export const JB = 0.52;
export const jongleur = (T: number) => jongle(T, [0, 0, 0.1], 0.12, "pied", JB, 0.85, E.j);
export const P3: Piste = piste([[-17, -9], [-11, -5], [-5, -1.5], [2, 1.5], [9, 3]]);
export const s3 = (d: Donnees, T: number): number => 2.5 + 4.3 * (T - deb(d, "DEB-3"));
export const PB: Piste = piste([[-2.4, 12], [-0.6, 17], [1.2, 22], [0.7, 27.5], [0.5, 34]]);
export const sB = (d: Donnees, T: number): number => 1.6 + 5.6 * (T - deb(d, "NAN-1"));
export function balleB(d: Donnees, T: number): { p: V3; rot: V3 } { const s = sB(d, T), u = s / 2.3, k = u - Math.floor(u), a = s + 0.72 + 0.4 * Math.sin(PI * k), q = sur(PB, a); return { p: [q.x, R, q.z], rot: roule(a, cap(PB, a)) }; }
export const TIR: V3 = [0.4, 0, 31.4];
const LUC: V3 = [2.55, 2.55, 41.5];
export function balleBut(d: Donnees, T: number): { p: V3; rot: V3 } {
  const k = K(d), a = pointFrappe(TIR, 0.05, "d", E.d); if (T < k.tir) return { p: a, rot: [0, 0, 0] };
  if (T < k.filet) { const q = vol(T, k.tir, k.filet, a, LUC, 0.55); return { p: q.p, rot: [q.k * 14, 0, 0] }; }
  return { p: rebonds(T, k.filet + 0.06, [LUC[0], 0, LUC[2]], LUC[1] - R, [0.2, 0, -0.7], 0.35), rot: [14, 0, 0] };
}
export const gardien = (d: Donnees, T: number) => plongeon(T, K(d).tir + 0.14, [0.2, 0, 39.4], PI, -1, 3.3, 0.9, 1.02);

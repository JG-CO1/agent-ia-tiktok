/** « Les pas de mon frère » — les objets : pieds nus, cartable, sac de voyage, chaussures bien droites, le chat, la sacoche, le bus, les cabines, le phare, les empreintes des croquis. PUR. */
import { nuance, repere } from "../atelier/decors";
import { bx, cy, liste, pq, sp, tube, type Fam, type ListeO } from "../atelier/dessin";
import { texHalo, texHaloChaud } from "../atelier/toile";
import { PI, alea, lisse, pt, tr, type M4, type V3 } from "./histoire";
import type { Trace } from "./sable";

export const NON = false as const;
export type Sq = { torse: M4; tete: M4; bassin: M4; coudeG: M4; coudeD: M4; genouG: M4; genouD: M4; piedG: M4; piedD: M4; racine: M4 };
/** Boule traversable (petit détail). */
export const boule = (L: ListeO, p: V3, s: number | V3, c: string, k: Fam = "lisse", M: M4 | null = null, r?: V3, lum?: number): void => { sp(L, p, typeof s === "number" ? [s, s, s] : s, c, k, r, M, lum); L.s[L.s.length - 1].nom = NON; };
export const b0 = (L: ListeO, p: V3, s: V3, c: string, k: Fam = "mat", r?: V3, M: M4 | null = null, lum?: number): void => bx(L, p, s, c, k, r, M, lum, NON);
export const c0 = (L: ListeO, p: V3, s: V3, c: string, k: Fam = "mat", r?: V3, M: M4 | null = null, lum?: number): void => cy(L, p, s, c, k, r, M, lum, NON);
export const halo = (L: ListeO, p: V3, cam: V3, s: number, o: number, chaud = true): void => { if (o > 0.04) pq(L, p, [s, s], chaud ? texHaloChaud() : texHalo(), { r: [0, Math.atan2(cam[0] - p[0], cam[2] - p[2]), 0], alpha: true, additif: true, opac: Math.round(o * 20) / 20, brut: 0.9 }); };

// ------------------------------------------------------------------ Sur les gens
/** Pieds nus : la peau par-dessus la chaussure du modèle, cinq orteils, la cheville. */
export function piedsNus(L: ListeO, sq: Sq, peau: string): void {
  const o = nuance(peau, 1.05);
  for (const [p, g, s] of [[sq.piedG, sq.genouG, 1], [sq.piedD, sq.genouD, -1]] as Array<[M4, M4, number]>) {
    b0(L, [0, -0.06, 0.02], [0.45, 0.155, 0.66], peau, "peau", undefined, p); b0(L, [0, 0.005, 0.02], [0.4, 0.12, 0.46], peau, "peau", undefined, p); b0(L, [0, -0.27, 0], [0.412, 0.16, 0.412], peau, "peau", undefined, g);
    for (let i = 0; i < 5; i++) boule(L, [s * (-0.17 + i * 0.085), -0.075, 0.385 - 0.012 * i * i * 0.5], [0.115 - 0.012 * i, 0.11, 0.16 - 0.012 * i], o, "peau", p);
  }
}
/** Le cartable vert, plus grand qu'elle. `k` = taille. */
export function cartable(L: ListeO, sq: Sq, k = 1): void {
  const T = sq.torse, V = "#2F9A5A"; b0(L, [0, 0.42, -0.54 * k], [1.16 * k, 1.08 * k, 0.46], V, "cuir", undefined, T); b0(L, [0, 0.68, -0.8 * k], [1.12 * k, 0.5 * k, 0.1], nuance(V, 0.86), "cuir", [-0.05, 0, 0], T); b0(L, [0, 0.12, -0.79 * k], [0.7 * k, 0.34 * k, 0.1], nuance(V, 1.12), "cuir", undefined, T);
  for (const s of [-1, 1]) { b0(L, [s * 0.34 * k, 0.36, -0.86 * k], [0.12, 0.2, 0.06], "#F2C14A", "metal", undefined, T); b0(L, [s * 0.31, 0.62, 0.0], [0.12, 0.84, 0.575], nuance(V, 0.72), "cuir", undefined, T); } tube(L, pt(T, [-0.16, 0.98 * k, -0.56 * k]), pt(T, [0.16, 0.98 * k, -0.56 * k]), 0.05, nuance(V, 0.6), "cuir");
}
/** Les grandes chaussures de Ruben : la semelle a la taille exacte de l'empreinte. `n47` : on lit 47 dessous. */
export function godillots(L: ListeO, sq: Sq, tex?: ListeO["p"][number]["tex"]): void {
  for (const p of [sq.piedG, sq.piedD]) { b0(L, [0, -0.114, 0.114], [0.485, 0.06, 0.91], "#D8A24A", "mat", undefined, p); b0(L, [0, -0.03, 0.02], [0.47, 0.14, 0.66], "#6A452C", "cuir", undefined, p); b0(L, [0, -0.035, 0.4], [0.46, 0.13, 0.32], "#6A452C", "cuir", [0.1, 0, 0], p); b0(L, [0, 0.06, -0.06], [0.45, 0.16, 0.44], "#5A3A24", "cuir", undefined, p); for (let i = 0; i < 3; i++) b0(L, [0, 0.048 - i * 0.014, 0.18 + i * 0.09], [0.3, 0.025, 0.035], "#F2C14A", "mat", [0.1, 0, 0], p); }
  if (tex) pq(L, [0, -0.1455, 0.114], [0.475, 0.9], tex, { M: sq.piedD, r: [PI / 2, 0, PI], alpha: true, rug: 0.8 });
}
export function sacVoyage(L: ListeO, M: M4, c = "#8A3E34"): void { b0(L, [0, -0.42, 0], [0.5, 0.56, 1.2], c, "tissu", undefined, M); for (const z of [-0.42, 0.42]) b0(L, [0, -0.42, z], [0.53, 0.59, 0.1], "#D8A860", "cuir", undefined, M); b0(L, [0, -0.13, 0], [0.42, 0.05, 1.1], nuance(c, 0.7), "metal", undefined, M); for (const x of [-0.14, 0.14]) { b0(L, [x, -0.06, -0.24], [0.05, 0.2, 0.05], "#D8A860", "cuir", undefined, M); b0(L, [x, -0.06, 0.24], [0.05, 0.2, 0.05], "#D8A860", "cuir", undefined, M); b0(L, [x * 0.6, 0.03, 0], [0.06, 0.05, 0.52], "#D8A860", "cuir", undefined, M); } }
/** Une petite botte verte, posée par terre. */
export function botte(L: ListeO, M: M4): void { b0(L, [0, 0.02, 0.05], [0.29, 0.04, 0.54], "#F2EEE6", "mat", undefined, M); b0(L, [0, 0.1, 0.05], [0.27, 0.14, 0.5], "#2E8A5A", "lisse", undefined, M); b0(L, [0, 0.28, -0.07], [0.26, 0.36, 0.26], "#2E8A5A", "lisse", undefined, M); b0(L, [0, 0.46, -0.07], [0.29, 0.06, 0.29], "#F2D24A", "lisse", undefined, M); b0(L, [0, 0.462, -0.07], [0.2, 0.065, 0.2], "#17452C", "mat", undefined, M); }
export function sacoche(L: ListeO, sq: Sq): void { const T = sq.torse; b0(L, [0.0, 0.36, 0.52], [0.78, 0.56, 0.32], "#B4702E", "cuir", [0.1, 0, 0], T); b0(L, [0.0, 0.48, 0.69], [0.8, 0.32, 0.05], "#96591F", "cuir", [0.1, 0, 0], T); b0(L, [0, 0.36, 0.715], [0.16, 0.1, 0.04], "#F2C14A", "metal", undefined, T); for (const s of [-1, 1]) b0(L, [s * 0.3, 0.78, 0.32], [0.08, 0.5, 0.08], "#7A4618", "cuir", [0.3, 0, s * 0.18], T); for (let i = 0; i < 3; i++) b0(L, [-0.2 + i * 0.2, 0.67 + 0.02 * i, 0.5], [0.24, 0.16, 0.02], ["#FFFFFF", "#FFE9B8", "#D8ECFF"][i], "papier", [0.1, 0, 0.1 * (i - 1)], T); }

// ------------------------------------------------------------------ Le chat
/** Un vrai chat gris, assis. `tete` = [lacet, tangage], `blase` 0..1 = paupières mi-closes ; `patte` 0..1 = la patte levée devant lui. */
export function chat(L: ListeO, M: M4, T: number, o: { tete?: [number, number]; blase?: number; ferme?: number; patte?: number; queue?: number } = {}): M4 {
  const G = "#8C8A94", C = "#6E6C78", W = "#F2EEE8", r = 0.012 * Math.sin(T * 2.1);
  boule(L, [0, 0.34, -0.08], [0.62, 0.74 + r, 0.7], G, "laine", M); boule(L, [0, 0.62, 0.08], [0.46, 0.66, 0.46], G, "laine", M); boule(L, [0, 0.56, 0.23], [0.3, 0.46, 0.22], W, "laine", M);
  for (const s of [-1, 1]) { boule(L, [s * 0.24, 0.2, 0.04], [0.28, 0.4, 0.5], G, "laine", M); boule(L, [s * 0.24, 0.06, 0.28], [0.2, 0.13, 0.28], W, "laine", M); const q = s > 0 ? lisse(o.patte ?? 0) : 0; b0(L, [s * 0.12, 0.27 + 0.32 * q, 0.27 + 0.24 * q], [0.15, 0.5, 0.15], G, "laine", [-1.5 * q, 0, 0], M); boule(L, [s * 0.12, 0.06 + 0.56 * q, 0.31 + 0.46 * q], [0.19, 0.13, 0.22], W, "laine", M); }
  for (let i = 0; i < 8; i++) { const a = i / 7, w = 0.25 * Math.sin(T * 2.2 - i * 0.5) * (o.queue ?? 1); boule(L, [0.3 + 0.32 * Math.sin(a * 2.2), 0.1 + 0.1 * a + 0.16 * a * a, -0.3 + 0.62 * a + w * a * 0.5], 0.19 - 0.05 * a, i % 2 ? C : G, "laine", M); }
  const H = tr(M, [0, 0.98, 0.14], [o.tete?.[1] ?? 0, o.tete?.[0] ?? 0, 0.03 * Math.sin(T * 1.3)], 1, "YXZ");
  boule(L, [0, 0.1, 0], [0.62, 0.52, 0.52], G, "laine", H); for (const s of [-1, 1]) { b0(L, [s * 0.2, 0.36, -0.01], [0.17, 0.22, 0.09], G, "laine", [0, 0, -s * 0.32], H); b0(L, [s * 0.195, 0.35, 0.036], [0.1, 0.14, 0.03], "#E8A8A0", "peau", [0, 0, -s * 0.32], H); boule(L, [s * 0.09, 0.0, 0.23], [0.2, 0.15, 0.14], W, "laine", H); }
  for (const x of [-0.12, 0, 0.12]) b0(L, [x, 0.31, 0.16], [0.045, 0.13, 0.06], C, "laine", [-0.6, 0, 0], H); boule(L, [0, 0.055, 0.29], [0.075, 0.05, 0.05], "#E88A86", "lisse", H);
  const f = Math.max(o.ferme ?? 0, 0.45 * (o.blase ?? 0)); for (const s of [-1, 1]) { boule(L, [s * 0.135, 0.155, 0.225], [0.17, 0.165, 0.09], "#F2D24A", "lisse", H); boule(L, [s * 0.13, 0.15, 0.268], [0.06, 0.12, 0.04], "#14141A", "lisse", H); boule(L, [s * 0.112, 0.19, 0.285], 0.03, "#FFFFFF", "lum", H); if (f > 0.03) b0(L, [s * 0.135, 0.245 - 0.075 * f, 0.255], [0.185, 0.15 * f + 0.02, 0.085], G, "laine", undefined, H); for (let i = 0; i < 2; i++) tube(L, pt(H, [s * 0.14, 0.02 - 0.03 * i, 0.27]), pt(H, [s * 0.42, 0.04 - 0.07 * i, 0.24]), 0.012, "#FFFFFF", "mat"); }
  return H;
}

// ------------------------------------------------------------------ Bord de mer
export function cabineRayee(L: ListeO, p: V3, ry: number, c: string, ouverte = false): void {
  const M = repere(p, ry); bx(L, [0, 1.55, -0.8], [1.9, 3.1, 1.6], "#FFF9EE", "bois", undefined, M, undefined, "cabine"); for (let i = 0; i < 4; i++) b0(L, [-0.72 + i * 0.48, 1.55, 0.012], [0.25, 3.06, 0.05], c, "bois", undefined, M); for (const q of [-1, 1]) b0(L, [q * 0.52, 3.42, -0.8], [1.32, 0.12, 1.95], nuance(c, 0.8), "bois", [0, 0, -q * 0.62], M); for (let i = 0; i < 3; i++) b0(L, [0, 3.18 + i * 0.2, -0.05], [1.5 - i * 0.55, 0.2, 0.08], "#FFF9EE", "bois", undefined, M);
  b0(L, [0, 1.25, 0.05], [0.95, 2.3, 0.05], ouverte ? "#3A2A26" : nuance(c, 1.08), "bois", undefined, M); boule(L, [0.34, 1.2, 0.1], 0.09, "#F2C14A", "metal", M); boule(L, [0, 2.75, 0.06], [0.34, 0.34, 0.06], "#FFFFFF", "lisse", M);
}
export function phare(L: ListeO, p: V3, h: number, lum = 0): void { const M = repere(p); for (let i = 0; i < 7; i++) cy(L, [0, (h * (i + 0.5)) / 7, 0], [h * (0.2 - 0.011 * i), h / 7 + 0.02, h * (0.2 - 0.011 * i)], i % 2 ? "#E2503A" : "#FFF9EE", "platre", undefined, M, undefined, "phare"); c0(L, [0, h + 0.1, 0], [h * 0.2, 0.24, h * 0.2], "#3A4250", "metal", undefined, M); c0(L, [0, h * 1.07, 0], [h * 0.1, h * 0.12, h * 0.1], "#FFE9A8", "lum", undefined, M, 1.1 + lum); c0(L, [0, h * 1.15, 0], [h * 0.15, h * 0.05, h * 0.15], "#C8402E", "metal", undefined, M); for (let i = 0; i < 7; i++) boule(L, [Math.sin(i) * h * 0.16, 0.1, Math.cos(i * 1.9) * h * 0.16], [h * 0.16, h * 0.1, h * 0.14], i % 2 ? "#8A7A74" : "#75686A", "pierre", M); }
export function mouette(L: ListeO, p: V3, ry: number, T: number, g = 0, e = 1): void { const M = tr(null, p, [0, ry, 0.1 * Math.sin(T * 0.7 + g)], e), w = 0.55 * Math.sin(T * 6.2 + g * 2) * (0.5 + 0.5 * Math.sin(T * 0.9 + g)); boule(L, [0, 0, 0], [0.24, 0.2, 0.62], "#FFFFFF", "mat", M); boule(L, [0, 0.06, 0.32], 0.19, "#FFFFFF", "mat", M); b0(L, [0, 0.04, 0.45], [0.05, 0.05, 0.14], "#F2A03A", "mat", undefined, M); for (const s of [-1, 1]) { b0(L, [s * 0.32 * Math.cos(w), 0.05 + 0.32 * Math.sin(w), 0], [0.62, 0.035, 0.24], "#F4F4F6", "sans", [0, 0, s * w], M); b0(L, [s * (0.62 * Math.cos(w) + 0.24), 0.05 + 0.62 * Math.sin(w) - 0.04, -0.04], [0.5, 0.03, 0.17], "#8A92A0", "sans", [0, -s * 0.2, s * (w - 0.45)], M); } }
export function oyats(L: ListeO, x: number, y: number, z: number, n: number, T: number, g = 0, r = 0.5): void { for (let i = 0; i < n; i++) { const a = i * 2.4 + g, q = r * Math.sqrt(alea(g + i * 3)), h = 0.5 + 0.6 * alea(g + i * 5); bx(L, [x + Math.sin(a) * q, y + h / 2, z + Math.cos(a) * q], [0.05, h, 0.03], ["#8AA05A", "#A8B46A", "#C8BC78"][i % 3], "herbe", [0.14 * Math.sin(T * 1.7 + i), a, 0.28 * Math.sin(i * 1.9) + 0.06 * Math.sin(T * 2 + i)], null, undefined, NON); } }

// ------------------------------------------------------------------ Le bus de la ville
export const BUS = { l: 10.4, h: 5.2, p: 3.0, sol: 0.62 } as const;
/** `M` = au sol, au milieu du flanc visible (z local = 0, l'intérieur vers −z) ; il roule vers +x local. */
export function bus(L: ListeO, M: M4, T: number, v: number): void {
  const { l, h, p, sol } = BUS, J = "#F2B632", O = "#E8E0CE"; const S = (q: V3, s: V3, c: string, k: Fam = "tole", nom: string | false = "bus") => bx(L, q, s, c, k, undefined, M, undefined, nom);
  S([0, sol - 0.1, -p / 2], [l, 0.2, p], "#5A5E68"); S([0, 1.24, -0.06], [l, 1.24, 0.12], J); S([0, 1.95, -0.05], [l, 0.2, 0.15], "#2F6FB0", "tole", NON); S([0, h - 0.32, -0.06], [l, 0.64, 0.12], O); S([0, h / 2 + 0.3, -p + 0.06], [l, h - 0.6, 0.12], O); S([0, h, -p / 2], [l, 0.16, p], O); S([l / 2 - 0.06, 1.24, -p / 2], [0.12, 1.24, p], J); S([-l / 2 + 0.06, h / 2 + 0.2, -p / 2], [0.12, h - 0.8, p], J); S([l / 2 - 0.06, h - 0.32, -p / 2], [0.12, 0.64, p], O);
  for (const x of [-5.12, -2.55, 0, 2.55, 5.12]) S([x, 3.3, -0.06], [0.17, 2.7, 0.13], O, "tole", NON); for (const x of [-3.83, -1.28, 1.28, 3.83]) bx(L, [x, 3.3, -0.05], [2.36, 2.56, 0.03], "#CFE6F4", "verre", undefined, M, undefined, NON);
  for (const x of [-3.6, 3.4]) { c0(L, [x, 0.55, -0.1], [1.12, 0.36, 1.12], "#1E2026", "mat", [PI / 2, 0, 0], M); c0(L, [x, 0.55, 0.1], [0.56, 0.06, 0.56], "#C8CCD4", "metal", [PI / 2, 0, 0], M); for (let i = 0; i < 3; i++) b0(L, [x, 0.55, 0.14], [0.5, 0.08, 0.03], "#7A8290", "metal", [0, 0, -v + (i * PI) / 3], M); }
  for (const x of [-3.1, -0.6, 1.9]) { bx(L, [x, sol + 0.34, -1.15], [1.0, 0.68, 1.0], "#3A5E96", "tissu", undefined, M, undefined, "siege"); bx(L, [x - 0.58, sol + 1.2, -1.15], [0.18, 1.7, 1.0], "#3A5E96", "tissu", undefined, M, undefined, NON); } boule(L, [l / 2 + 0.02, 1.2, -0.5], [0.12, 0.34, 0.34], "#FFF4C8", "lum", M, undefined, 1.2); boule(L, [-l / 2 - 0.02, 1.2, -0.4], [0.1, 0.26, 0.3], "#E2352B", "lum", M, undefined, 0.8); void T;
}

// ------------------------------------------------------------------ Les empreintes en blocs (croquis)
export function tracesEnBlocs(L: ListeO, S: Trace[]): void { for (const { e, s, vieux = 0 } of S) { const M = tr(null, [e.x, 0, e.z], [0, e.ry, 0]), c = vieux > 0.2 ? "#C09058" : "#8A5C38"; b0(L, [0, 0.004, s.av + s.l * 0.16], [s.w * 0.92, 0.02, s.l * 0.62], c, "sans", undefined, M); b0(L, [0, 0.004, s.av - s.l * 0.34], [s.w * 0.74, 0.02, s.l * 0.28], c, "sans", undefined, M); } }
export { liste };

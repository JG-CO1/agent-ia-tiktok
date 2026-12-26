/** Humour-pouce — LES PETITS : le pouce (casque, moustache, valise), l'index (nœud papillon), les genoux qui parlent, la bouche muette, et leurs objets. Repère : pieds en 0, hauteur 1, +z devant. PUR. */
import * as THREE from "three";
import { bx, cy, nuance, pq, sp, tube, type Fam, type ListeO } from "./outils";
import { PI, borne, mel, pt, tr, type M4, type V3 } from "./histoire";
import { GANT, JAUNE, PEAU, POIL } from "./styles";
import { texEnseigne, texFerme } from "./toile";

const N = false as const, UP = new THREE.Vector3(0, 1, 0);
export const J0 = (L: ListeO, p: V3, s: V3, c: string, k: Fam, M: M4 | null, r?: V3, lum?: number): void => bx(L, p, s, c, k, r, M, lum, N);
export const Y0 = (L: ListeO, p: V3, s: V3, c: string, k: Fam, M: M4 | null, r?: V3, lum?: number): void => cy(L, p, s, c, k, r, M, lum, N);
const S0 = (L: ListeO, p: V3, s: V3, c: string, k: Fam, M: M4 | null, r?: V3, lum?: number): void => sp(L, p, s, c, k, r, M, lum);
/** Tube entre deux points du repère `M` (échelle uniforme). */
export function tl(L: ListeO, M: M4, a: V3, b: V3, ep: number, c: string, k: Fam = "mat"): void {
  const v = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), l = v.length(); if (l < 1e-4) return;
  L.c.push({ m: new THREE.Matrix4().compose(new THREE.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), new THREE.Quaternion().setFromUnitVectors(UP, v.normalize()), new THREE.Vector3(ep, l, ep)).premultiply(M), c, k, nom: N });
}
/** Bras souple : épaule, coude (poussé de `pli`), main. */
function bras(L: ListeO, M: M4, a: V3, b: V3, pli: V3, ep: number, c: string, k: Fam): void { const m: V3 = [(a[0] + b[0]) / 2 + pli[0], (a[1] + b[1]) / 2 + pli[1], (a[2] + b[2]) / 2 + pli[2]]; tl(L, M, a, m, ep, c, k); tl(L, M, m, b, ep, c, k); S0(L, m, [ep, ep, ep], c, k, M); }
/** Gant blanc : 0 = poing, 1 = main ouverte, 2 = pouce levé. */
export function gant(L: ListeO, M: M4, p: V3, d: number, g: 0 | 1 | 2 = 0, r: V3 = [0, 0, 0], c = GANT): void {
  const Q = tr(M, p, r, d); S0(L, [0, 0, 0], [1, 1, 0.9], c, "mat", Q);
  if (g === 1) { for (let i = 0; i < 3; i++) S0(L, [-0.32 + 0.32 * i, 0.62 - 0.08 * Math.abs(i - 1), 0], [0.34, 0.8, 0.36], c, "mat", Q, [0, 0, 0.28 * (1 - i)]); S0(L, [0.6, 0.12, 0.05], [0.7, 0.34, 0.34], c, "mat", Q, [0, 0, 0.5]); }
  if (g === 2) { const P = tr(Q, [0, 0, 0], undefined, 1.22); S0(L, [0, -0.02, 0], [1.24, 1.08, 0.96], c, "mat", P); S0(L, [0.2, 0.4, 0], [0.62, 0.62, 0.62], c, "mat", P); S0(L, [0.16, 0.78, 0], [0.48, 0.8, 0.5], c, "mat", P, [0, 0, 0.2]); for (let i = 0; i < 4; i++) S0(L, [-0.1, 0.27 - 0.2 * i, 0.38], [0.98, 0.23, 0.4], nuance(c, i % 2 ? 0.9 : 0.95), "mat", P); }
}
/** Un œil : blanc, pupille, reflet, paupière. `o` 1 = ouvert ; `joie` = arc. */
function oeil(L: ListeO, M: M4, x: number, y: number, z: number, w: number, h: number, re: [number, number], y0: Yeux, peau: string): void {
  if (y0 === "ferme" || y0 === "joie") { const s = y0 === "joie" ? 1 : -1; for (const k of [-1, 1]) J0(L, [x + k * w * 0.24, y - (s > 0 ? 0 : 0.012), z + w * 0.3], [w * 0.62, w * 0.17, w * 0.14], POIL, "lisse", M, [0, 0, -k * s * 0.5]); return; }
  const g = y0 === "grand" ? 1.16 : 1; S0(L, [x, y, z], [w * g, h * g, w * 0.62], "#FFFFFF", "lisse", M); const px = x + re[0] * w * 0.23, py = y + re[1] * h * 0.23; S0(L, [px, py, z + w * 0.25], [w * 0.5, w * 0.54, w * 0.22], "#1C1626", "lisse", M); S0(L, [px + w * 0.09, py + w * 0.12, z + w * 0.345], [w * 0.15, w * 0.15, w * 0.06], "#FFFFFF", "sans", M);
  if (y0 === "plisse") { S0(L, [x, y + h * 0.34, z + w * 0.05], [w * 1.12, h * 0.5, w * 0.72], peau, "peau", M); S0(L, [x, y - h * 0.38, z + w * 0.05], [w * 1.12, h * 0.36, w * 0.72], peau, "peau", M); }
}
export type Yeux = "normal" | "grand" | "ferme" | "joie" | "plisse";
export type OPouce = {
  /** mains (repère du pouce) et leur forme */ g?: V3; d?: V3; fg?: 0 | 1 | 2; fd?: 0 | 1 | 2;
  ouv?: 0 | 1 | 2; yeux?: Yeux; regard?: [number, number]; /** sourcils : > 0 fâchés, < 0 inquiets */ sourcil?: number; haut?: number; /** phase de marche */ pas?: number; amp?: number;
  /** écrasé (> 0), étiré (< 0) */ ecrase?: number; penche?: number; roulis?: number; casque?: { p: V3; r: V3 } | false; sueur?: number; noires?: boolean; serviette?: boolean; valise?: "g" | "d" | null; /** tour de la valise : -1,1 = son grand côté face à nous */ valr?: number; assis?: boolean; couronne?: boolean; bas?: "bleu" | "short";
};
/** LE POUCE. Renvoie le repère de son corps (écrasement compris). */
export function pouce(L: ListeO, M0: M4, o: OPouce = {}): M4 {
  const e = o.ecrase ?? 0, M = tr(tr(M0, [0, 0, 0], [o.penche ?? 0, 0, o.roulis ?? 0], undefined, "YXZ"), [0, 0, 0], undefined, [1 + 0.3 * e, 1 - 0.34 * e, 1 + 0.3 * e]), sh = o.bas === "short", bl = sh ? "#FF5A4A" : "#46536E", gi = "#C9EE2A", ph = o.pas ?? 0, am = o.pas === undefined ? 0 : o.amp ?? 1;
  // bottes et jambes
  for (const s of [-1, 1]) {
    const f = s * Math.sin(ph) * 0.15 * am, l = Math.max(0, s * Math.cos(ph)) * 0.09 * am, z = o.assis ? 0.26 : f, y = o.assis ? 0.03 : l;
    tl(L, M, [s * 0.11, 0.24, 0], [s * 0.115, y + (sh ? 0.05 : 0.1), z], sh ? 0.11 : 0.15, sh ? PEAU : bl, sh ? "peau" : "tissu");
    if (sh) { J0(L, [s * 0.115, y + 0.035, z + 0.05], [0.16, 0.03, 0.26], "#FFC81E", "mat", M); J0(L, [s * 0.115, y + 0.06, z + 0.07], [0.17, 0.04, 0.05], "#E8336F", "mat", M); } else { J0(L, [s * 0.115, y + 0.025, z + 0.045], [0.2, 0.05, 0.31], "#3A2418", "mat", M); J0(L, [s * 0.115, y + 0.085, z + 0.03], [0.18, 0.12, 0.26], "#B5651D", "cuir", M, [o.pas === undefined ? 0 : -f * 1.2, 0, 0]); Y0(L, [s * 0.115, y + 0.15, z - 0.01], [0.18, 0.05, 0.18], "#8A4A14", "cuir", M); }
  }
  // corps : un vrai pouce (phalange, pli, ongle dans le dos)
  Y0(L, [0, 0.4, 0], [0.44, 0.5, 0.42], PEAU, "peau", M); S0(L, [0, 0.655, 0], [0.485, 0.52, 0.46], PEAU, "peau", M); S0(L, [0, 0.44, 0], [0.47, 0.2, 0.45], PEAU, "peau", M);
  for (const y of [0.485, 0.525]) J0(L, [0, y, -0.205], [0.24, 0.012, 0.04], nuance(PEAU, 0.76), "peau", M);
  J0(L, [0, 0.665, -0.212], [0.27, 0.25, 0.06], "#FFD9D2", "lisse", M, [0.1, 0, 0]); J0(L, [0, 0.79, -0.19], [0.25, 0.04, 0.06], "#FFFFFF", "lisse", M, [0.1, 0, 0]);
  // salopette
  Y0(L, [0, 0.27, 0], [0.48, 0.2, 0.46], bl, "tissu", M);
  if (!sh) { Y0(L, [0, 0.335, 0], [0.492, 0.09, 0.472], gi, "tissu", M); Y0(L, [0, 0.33, 0], [0.5, 0.034, 0.48], "#EEF2F4", "tissu", M); J0(L, [0, 0.4, 0.205], [0.25, 0.09, 0.06], gi, "tissu", M); for (const s of [-1, 1]) { J0(L, [s * 0.155, 0.42, 0], [0.06, 0.14, 0.43], gi, "tissu", M, [0, 0, s * 0.1]); } }
  else for (const s of [-1, 0, 1]) S0(L, [s * 0.13, 0.27, 0.225], [0.05, 0.05, 0.03], "#FFFFFF", "tissu", M);
  if (o.serviette) { J0(L, [0, 0.43, -0.03], [0.5, 0.07, 0.46], "#FFFFFF", "laine", M); for (const s of [-1, 1]) { J0(L, [s * 0.15, 0.36, 0.225], [0.12, 0.22, 0.05], "#FFFFFF", "laine", M); J0(L, [s * 0.15, 0.3, 0.232], [0.122, 0.04, 0.05], "#28B8C8", "laine", M); } }
  // visage
  const yx = o.yeux ?? "normal", re = o.regard ?? [0, 0]; if (!o.noires) for (const s of [-1, 1]) oeil(L, M, s * 0.1, 0.665, 0.185, 0.155, 0.175, re, yx, PEAU);
  else { for (const s of [-1, 1]) { J0(L, [s * 0.115, 0.665, 0.225], [0.2, 0.13, 0.05], "#16141E", "lisse", M, [0, s * 0.22, s * -0.06]); J0(L, [s * 0.115 - 0.035, 0.69, 0.253], [0.05, 0.03, 0.01], "#FFFFFF", "sans", M, [0, s * 0.22, 0.4]); J0(L, [s * 0.225, 0.68, 0.1], [0.03, 0.035, 0.2], "#16141E", "lisse", M); } J0(L, [0, 0.69, 0.235], [0.08, 0.03, 0.04], "#16141E", "lisse", M); }
  const sc = o.sourcil ?? 0, hs = o.haut ?? 0; for (const s of [-1, 1]) J0(L, [s * 0.105, 0.775 + hs * 0.03 + (o.noires ? 0.01 : 0), 0.225], [0.15, 0.04, 0.05], "#5A3018", "laine", M, [0, s * 0.3, s * (sc * 0.4 - 0.05)]);
  S0(L, [0, 0.575, 0.25], [0.1, 0.1, 0.1], nuance(PEAU, 0.93), "peau", M);
  const ov = o.ouv ?? 0; S0(L, [0, 0.445 - 0.012 * ov, 0.2], [0.13 + 0.02 * ov, 0.035 + 0.045 * ov, 0.09], "#5A1218", "lisse", M); if (ov) S0(L, [0, 0.42 - 0.02 * ov, 0.225], [0.08, 0.03 + 0.01 * ov, 0.04], "#FF7A8A", "lisse", M);
  for (const s of [-1, 1]) { S0(L, [s * 0.08, 0.512 - 0.004 * ov, 0.238], [0.2, 0.1, 0.1], "#6A3A1E", "laine", M, [0, s * 0.3, s * -0.28]); S0(L, [s * 0.175, 0.5, 0.215], [0.1, 0.07, 0.07], "#6A3A1E", "laine", M, [0, s * 0.4, s * 0.55]); }
  // casque de chantier
  if (o.casque !== false) { const c = o.casque ?? { p: [0, 0, 0] as V3, r: [0, 0, 0] as V3 }, C = tr(M, [c.p[0], 0.8 + c.p[1], -0.01 + c.p[2]], c.r); S0(L, [0, 0.035, 0], [0.56, 0.36, 0.56], JAUNE, "lisse", C); Y0(L, [0, 0.012, 0.02], [0.63, 0.034, 0.66], JAUNE, "lisse", C); J0(L, [0, 0.02, 0.32], [0.36, 0.03, 0.14], nuance(JAUNE, 0.93), "lisse", C, [0.12, 0, 0]); J0(L, [0, 0.19, 0], [0.09, 0.07, 0.46], nuance(JAUNE, 1.05), "lisse", C); for (const s of [-1, 1]) J0(L, [s * 0.13, 0.17, 0], [0.05, 0.05, 0.42], nuance(JAUNE, 0.92), "lisse", C, [0, 0, -s * 0.4]); }
  if (o.sueur) for (let i = 0; i < 3; i++) { const u = (o.sueur * 1.7 + i / 3) % 1, a = -0.9 + i * 0.9; S0(L, [Math.sin(a) * (0.27 + 0.16 * u), 0.8 + 0.1 * u - 0.22 * u * u, 0.18 + 0.1 * u], [0.045 * (1 - 0.6 * u), 0.07 * (1 - 0.6 * u), 0.04], "#6FC8FF", "lisse", M); }
  // bras
  const G = o.g ?? [0.34, 0.26, 0.08], D = o.d ?? [-0.34, 0.26, 0.08]; bras(L, M, [0.2, 0.42, 0], G, [0.05, -0.035, -0.02], 0.085, PEAU, "peau"); bras(L, M, [-0.2, 0.42, 0], D, [-0.05, -0.035, -0.02], 0.085, PEAU, "peau");
  gant(L, M, G, 0.135, o.fg ?? 0, [0, 0, -0.1]); gant(L, M, D, 0.135, o.fd ?? 0, [0, 0, 0.1]);
  if (o.valise) { const w = o.valise === "g" ? G : D; valise(L, tr(M, [w[0], w[1] - 0.02, w[2]], [0, PI / 2 - 0.25 + (o.valr ?? 0), 0.06 * Math.sin(ph)])); }
  return M;
}
/** Valise : l'origine est la poignée. */
export function valise(L: ListeO, M: M4, c = "#B5542A", c2 = "#FFE45A", rose = false): void {
  J0(L, [0, 0, 0], [0.13, 0.03, 0.035], "#3A2418", "cuir", M); for (const s of [-1, 1]) J0(L, [s * 0.06, -0.025, 0], [0.025, 0.05, 0.03], "#3A2418", "cuir", M); J0(L, [0, -0.17, 0], [0.38, 0.25, 0.14], c, "cuir", M);
  for (const s of [-1, 1]) { J0(L, [s * 0.115, -0.17, 0], [0.035, 0.256, 0.147], nuance(c, 0.62), "cuir", M); for (const q of [-1, 1]) J0(L, [s * 0.175, -0.17 + q * 0.11, 0], [0.045, 0.045, 0.148], "#FFD98A", "metal", M); }
  for (const z of [-1, 1]) { if (!rose) { S0(L, [-0.02, -0.13, z * 0.071], [0.09, 0.09, 0.01], c2, "papier", M); J0(L, [0.05, -0.22, z * 0.071], [0.1, 0.06, 0.008], "#28B8C8", "papier", M, [0, 0, 0.2]); } else { for (const s of [-1, 1]) S0(L, [s * 0.026, -0.14, z * 0.072], [0.07, 0.07, 0.012], "#FFFFFF", "papier", M); J0(L, [0, -0.168, z * 0.072], [0.062, 0.062, 0.01], "#FFFFFF", "papier", M, [0, 0, PI / 4]); } }
}
export type OIndex = Pick<OPouce, "g" | "d" | "fg" | "fd" | "ouv" | "yeux" | "regard" | "sourcil" | "haut" | "pas" | "amp" | "ecrase" | "roulis" | "penche">;
/** L'INDEX : long, maigre, costume rayé, nœud papillon, lunettes. */
export function index(L: ListeO, M0: M4, o: OIndex = {}): M4 {
  const e = o.ecrase ?? 0, M = tr(tr(M0, [0, 0, 0], [o.penche ?? 0, 0, o.roulis ?? 0], undefined, "YXZ"), [0, 0, 0], undefined, [1 + 0.3 * e, 1 - 0.34 * e, 1 + 0.3 * e]), bl = "#2A2F6B", ph = o.pas ?? 0, am = o.pas === undefined ? 0 : o.amp ?? 1;
  for (const s of [-1, 1]) { const f = s * Math.sin(ph) * 0.12 * am, l = Math.max(0, s * Math.cos(ph)) * 0.07 * am; tl(L, M, [s * 0.075, 0.22, 0], [s * 0.08, l + 0.06, f], 0.1, bl, "tissu"); J0(L, [s * 0.08, l + 0.032, f + 0.045], [0.12, 0.064, 0.23], "#17151F", "lisse", M); }
  Y0(L, [0, 0.52, 0], [0.31, 0.62, 0.3], PEAU, "peau", M); S0(L, [0, 0.82, 0], [0.325, 0.36, 0.315], PEAU, "peau", M); S0(L, [0, 0.62, 0], [0.33, 0.14, 0.32], PEAU, "peau", M);
  J0(L, [0, 0.87, -0.135], [0.19, 0.2, 0.05], "#FFD9D2", "lisse", M, [0.14, 0, 0]);
  Y0(L, [0, 0.355, 0], [0.35, 0.37, 0.34], bl, "tissu", M); for (let i = 0; i < 12; i++) { const a = (i * PI) / 6 + 0.26; J0(L, [Math.sin(a) * 0.176, 0.355, Math.cos(a) * 0.171], [0.012, 0.366, 0.012], "#8C96E8", "tissu", M, [0, a, 0]); }
  J0(L, [0, 0.45, 0.165], [0.12, 0.17, 0.025], "#FFFFFF", "tissu", M); for (const s of [-1, 1]) J0(L, [s * 0.075, 0.44, 0.172], [0.06, 0.2, 0.03], nuance(bl, 1.35), "tissu", M, [0, 0, -s * 0.3]);
  for (const s of [-1, 1]) S0(L, [s * 0.075, 0.555, 0.18], [0.14, 0.11, 0.06], "#E3202B", "lisse", M, [0, 0, s * 0.25]); S0(L, [0, 0.555, 0.195], [0.05, 0.06, 0.05], "#A8121C", "lisse", M);
  const yx = o.yeux ?? "normal"; for (const s of [-1, 1]) { Y0(L, [s * 0.082, 0.8, 0.138], [0.15, 0.03, 0.15], "#17151F", "lisse", M, [PI / 2, 0, 0]); oeil(L, M, s * 0.082, 0.8, 0.142, 0.122, 0.125, o.regard ?? [0, 0], yx, PEAU); } J0(L, [0, 0.81, 0.165], [0.05, 0.018, 0.02], "#17151F", "lisse", M);
  const sc = o.sourcil ?? 0; for (const s of [-1, 1]) J0(L, [s * 0.082, 0.905 + 0.03 * (o.haut ?? 0), 0.135], [0.11, 0.024, 0.04], POIL, "laine", M, [0, s * 0.3, s * sc * 0.4]);
  S0(L, [0, 0.725, 0.172], [0.055, 0.08, 0.07], nuance(PEAU, 0.93), "peau", M); const ov = o.ouv ?? 0; S0(L, [0, 0.65, 0.158], [0.07 + 0.015 * ov, 0.018 + 0.034 * ov, 0.04], "#5A1218", "lisse", M);
  const G = o.g ?? [0.26, 0.28, 0.06], D = o.d ?? [-0.26, 0.28, 0.06]; bras(L, M, [0.15, 0.5, 0], G, [0.045, -0.03, -0.02], 0.07, bl, "tissu"); bras(L, M, [-0.15, 0.5, 0], D, [-0.045, -0.03, -0.02], 0.07, bl, "tissu"); gant(L, M, G, 0.095, o.fg ?? 0); gant(L, M, D, 0.095, o.fd ?? 0);
  return M;
}
/** LA BOUCHE : muette, deux jambes, un canotier, une valise rose. */
export function bouche(L: ListeO, M0: M4, o: { g?: V3; d?: V3; fg?: 0 | 1 | 2; fd?: 0 | 1 | 2; pas?: number; amp?: number; ouv?: number; valise?: "g" | "d" | null; ecrase?: number; roulis?: number } = {}): void {
  const e = o.ecrase ?? 0, M = tr(M0, [0, 0, 0], [0, 0, o.roulis ?? 0], [1 + 0.25 * e, 1 - 0.3 * e, 1 + 0.25 * e]), q = "#F5264F", ph = o.pas ?? 0, am = o.pas === undefined ? 0 : o.amp ?? 1, ov = o.ouv ?? 0;
  for (const s of [-1, 1]) { const f = s * Math.sin(ph) * 0.13 * am, l = Math.max(0, s * Math.cos(ph)) * 0.08 * am; tl(L, M, [s * 0.12, 0.42, 0], [s * 0.13, l + 0.08, f], 0.07, "#FFB8C8", "peau"); J0(L, [s * 0.13, l + 0.045, f + 0.04], [0.14, 0.09, 0.25], "#FFFFFF", "lisse", M); J0(L, [s * 0.13, l + 0.012, f + 0.04], [0.15, 0.025, 0.27], q, "mat", M); }
  S0(L, [0, 0.6, -0.01], [0.62, 0.24, 0.2], "#5A1218", "lisse", M); if (ov > 0.05) J0(L, [0, 0.6 + 0.05 * ov, 0.085], [0.42, 0.08, 0.05], "#FFFFFF", "lisse", M);
  for (const s of [-1, 1]) { S0(L, [s * 0.165, 0.685 + 0.05 * ov, 0.03], [0.44, 0.21, 0.27], q, "lisse", M, [0, 0, -s * 0.3]); S0(L, [s * 0.36, 0.6 + 0.02 * ov, 0], [0.16, 0.13, 0.2], q, "lisse", M); S0(L, [s * 0.15, 0.73 + 0.05 * ov, 0.135], [0.13, 0.04, 0.03], "#FF9AB0", "lisse", M, [0, 0, -s * 0.3]); }
  S0(L, [0, 0.5 - 0.05 * ov, 0.035], [0.68, 0.24, 0.29], nuance(q, 0.95), "lisse", M); S0(L, [0.06, 0.5 - 0.05 * ov, 0.17], [0.24, 0.05, 0.03], "#FF9AB0", "lisse", M);
  Y0(L, [0.02, 0.825 + 0.05 * ov, 0], [0.46, 0.03, 0.42], "#FFE9A8", "papier", M, [0, 0, -0.1]); Y0(L, [0.03, 0.88 + 0.05 * ov, 0], [0.27, 0.11, 0.26], "#FFE9A8", "papier", M, [0, 0, -0.1]); Y0(L, [0.027, 0.85 + 0.05 * ov, 0], [0.28, 0.04, 0.27], "#2F6FE0", "tissu", M, [0, 0, -0.1]);
  const G = o.g ?? [0.5, 0.36, 0.06], D = o.d ?? [-0.5, 0.36, 0.06]; bras(L, M, [0.36, 0.56, 0], G, [0.05, -0.02, -0.02], 0.07, "#FFB8C8", "peau"); bras(L, M, [-0.36, 0.56, 0], D, [-0.05, -0.02, -0.02], 0.07, "#FFB8C8", "peau"); gant(L, M, G, 0.13, o.fg ?? 0); gant(L, M, D, 0.13, o.fd ?? 0);
  if (o.valise) { const w = o.valise === "g" ? G : D; valise(L, tr(M, [w[0], w[1] - 0.02, w[2]], [0, 0.35, 0], 1.15), "#FF5FA2", "#FFFFFF", true); }
}
export type OGenou = { ouv?: 0 | 1 | 2; yeux?: Yeux; regard?: [number, number]; sourcil?: number };
/** Le visage d'un genou : `M` = la surface du genou, +z dehors, unité = largeur du genou. */
export function genou(L: ListeO, M: M4, bas: string, o: OGenou = {}): void {
  for (const s of [-1, 1]) { oeil(L, M, s * 0.23, 0.14, 0.02, 0.4, 0.46, o.regard ?? [0, 0], o.yeux ?? "normal", bas); J0(L, [s * 0.24, 0.45, 0.06], [0.36, 0.09, 0.1], "#FFD23F", "laine", M, [0, 0, s * (o.sourcil ?? -0.2) * 0.6]); }
  const ov = o.ouv ?? 0; S0(L, [0, -0.24, 0.0], [0.42 + 0.06 * ov, 0.09 + 0.15 * ov, 0.16], "#5A1218", "lisse", M); if (ov) { S0(L, [0, -0.3 - 0.03 * ov, 0.05], [0.26, 0.1, 0.1], "#FF7A8A", "lisse", M); J0(L, [0, -0.19 + 0.02 * ov, 0.06], [0.28, 0.06, 0.06], "#FFFFFF", "lisse", M); } else S0(L, [0, -0.215, 0.05], [0.4, 0.05, 0.1], bas, "tissu", M);
}
/** Petit bras ganté, du monde au monde. */
export function brasGant(L: ListeO, a: V3, b: V3, pli: V3, c: string, g: 0 | 1 | 2, d = 0.2, r: V3 = [0, 0, 0]): void { const m: V3 = [(a[0] + b[0]) / 2 + pli[0], (a[1] + b[1]) / 2 + pli[1], (a[2] + b[2]) / 2 + pli[2]]; tube(L, a, m, 0.085, c, "tissu"); tube(L, m, b, 0.085, c, "tissu"); S0(L, m, [0.085, 0.085, 0.085], c, "tissu", null); gant(L, tr(null, b), [0, 0, 0], d, g, r); }

// ------------------------------------------------------------------ Le téléphone
export const TEL = { l: 0.56, h: 1.0, e: 0.075 };
const COUL = ["#FF5A4A", "#FFC81E", "#28B8C8", "#8A5AD0", "#7ACB3A", "#FF8FB4", "#2F6FE0", "#FF9E1B"];
/** Le fil : des cartes de couleurs (formes seules, aucune application), rognées au bord de l'écran. */
function fil(L: ListeO, M: M4, w: number, h: number, defil: number): void {
  const z = TEL.e / 2 + 0.008, pas = 0.46, R = (x: number, y: number, a: number, b: number, c: string, k = 0): void => { const y0 = Math.max(-h / 2, y - b / 2), y1 = Math.min(h / 2, y + b / 2); if (y1 - y0 > 0.004) J0(L, [x, (y0 + y1) / 2, z + 0.006 * k], [a, y1 - y0, 0.008], c, "lum", M, undefined, 0.92); };
  R(0, 0, w, h, "#EAF2FF"); const i0 = Math.floor((defil - h / 2) / pas) - 1;
  for (let i = i0; i < i0 + 5; i++) { const y = defil - i * pas, a = ((i % 8) + 8) % 8, c = COUL[a], b = COUL[(a + 3) % 8]; R(0, y, w * 0.9, pas * 0.88, "#FFFFFF", 1); R(0, y + 0.02, w * 0.82, pas * 0.5, c, 2); if (a % 3 === 0) { R(-0.09, y + 0.05, 0.12, 0.12, b, 3); R(0.1, y - 0.02, 0.16, 0.16, "#FFFFFF", 3); } else if (a % 3 === 1) { for (let k = 0; k < 3; k++) R(-0.13 + 0.13 * k, y - 0.06 + 0.05 * k, 0.09, 0.12 + 0.05 * k, k % 2 ? "#FFFFFF" : b, 3); } else { R(0, y + 0.02, 0.2, 0.2, b, 3); R(0, y + 0.02, 0.09, 0.09, "#FFFFFF", 4); } R(-w * 0.31, y - pas * 0.34, w * 0.18, 0.06, b, 2); R(w * 0.1, y - pas * 0.34, w * 0.5, 0.03, "#B8C4DA", 2); }
}
/** Centre du téléphone, +z = l'écran, +y = le haut. */
export function telephone(L: ListeO, M: M4, o: { defil?: number; tex?: THREE.Texture; ferme?: boolean; coque?: string } = {}): void {
  const { l, h, e } = TEL, c = o.coque ?? "#FF7A14"; J0(L, [0, 0, -0.008], [l + 0.05, h + 0.05, e], c, "lisse", M); J0(L, [0, 0, 0.006], [l, h, e], "#17151F", "lisse", M);
  const w = l - 0.06, H = h - 0.1; if (o.tex || o.ferme) pq(L, [0, 0, e / 2 + 0.014], [w, H], o.tex ?? texFerme(), { M, brut: 0.95 }); else fil(L, M, w, H, o.defil ?? 0);
  Y0(L, [0, 0, -e / 2 - 0.012], [0.16, 0.02, 0.16], "#FFFFFF", "lisse", M, [PI / 2, 0, 0]); S0(L, [-0.17, 0.36, -e / 2 - 0.01], [0.13, 0.13, 0.04], "#17151F", "lisse", M);
}
/** Le cornet géant : la pointe en 0, hauteur `h`. */
export function cornet(L: ListeO, M: M4, h = 1): void {
  const Q = tr(M, [0, 0, 0], undefined, h); for (let i = 0; i < 9; i++) { const u = (i + 0.5) / 9; Y0(L, [0, 0.5 * u, 0], [0.04 + 0.34 * u, 0.062, 0.04 + 0.34 * u], i % 2 ? "#E8A048" : "#D08A30", "papier", Q); }
  const B = [["#FF8FB4", 0, 0.58, 0, 0.46], ["#FFF1C8", -0.12, 0.76, 0.04, 0.36], ["#7FE0B8", 0.13, 0.78, 0.02, 0.35], ["#8A4A2A", 0.0, 0.94, 0.02, 0.34]] as const; for (const [c, x, y, z, d] of B) { S0(L, [x, y, z], [d, d * 0.92, d], c, "neige", Q); for (let k = 0; k < 6; k++) { const a = k * 1.05 + y * 7; S0(L, [x + Math.sin(a) * d * 0.42, y - d * 0.26, z + Math.cos(a) * d * 0.42], [d * 0.3, d * 0.26, d * 0.3], c, "neige", Q); } }
  S0(L, [0.02, 1.13, 0.03], [0.12, 0.12, 0.12], "#E3202B", "lisse", Q); tl(L, Q, [0.02, 1.18, 0.03], [0.08, 1.27, 0.02], 0.014, "#3A7A2A"); for (const s of [-1, 1]) J0(L, [0.17 + 0.05 * s, 1.0, -0.05], [0.06, 0.3, 0.02], "#D08A30", "papier", Q, [0, 0, -0.35 + 0.1 * s]);
  for (let i = 0; i < 14; i++) { const a = i * 2.4; S0(L, [Math.sin(a) * 0.17, 0.98 + 0.05 * Math.cos(i), 0.02 + Math.cos(a) * 0.15], [0.03, 0.03, 0.03], ["#FFE45A", "#28B8C8", "#FFFFFF"][i % 3], "lisse", Q); }
}
/** Le petit panneau « POSTE À POURVOIR », planté en `b` (monde), face à `ry`. `k` : il sort de la main. */
export function poste(L: ListeO, tex: THREE.Texture, b: V3, ry: number, k = 1, s = 1, penche = 0): void {
  if (k < 0.03) return; const M = tr(null, b, [0, ry, penche], s * k); tl(L, M, [0, -0.04, 0], [0, 0.3, 0], 0.05, "#B8743A", "bois"); J0(L, [0, 0.45, -0.012], [0.74, 0.46, 0.035], "#B8743A", "bois", M); pq(L, [0, 0.45, 0.008], [0.72, 0.448], tex, { M, rug: 0.85 });
}
/** Boîtes de cadrage d'un petit : tête, bassin, pieds. */
export const boites = (p: V3, h: number, l = 0.56): Array<{ c: V3; h: V3 }> => [{ c: [p[0], p[1] + h * 0.72, p[2]], h: [h * l * 0.52, h * 0.27, h * 0.26] }, { c: [p[0], p[1] + h * 0.35, p[2]], h: [h * l * 0.6, h * 0.13, h * 0.22] }, { c: [p[0], p[1] + h * 0.1, p[2]], h: [h * 0.24, h * 0.1, h * 0.2] }];
export const enseigne = (L: ListeO, M: M4, s: [number, number], txt: string, fond: string, encre: string, bord: string): void => { J0(L, [0, 0, -0.03], [s[0] + 0.06, s[1] + 0.06, 0.06], bord, "bois", M); pq(L, [0, 0, 0.004], s, texEnseigne(txt, fond, encre, bord, s[1] / s[0]), { M, rug: 0.8 }); };
export { borne, mel, pt };

/** Humour-avis — les héros qui ne sont pas des gens : le chien critique, l'escargot, le grille-pain sur son podium, la caméra sur pied. PUR. */
import { PI, alea, mel, pt, tr, type V3 } from "./histoire";
import type { M4 } from "../fleurs/poses";
import { bx, cy, pq, repere, sp, tube, type Fam, type ListeO } from "./outils";
import { CREME, OR } from "./styles";
import { texSigne } from "./toile";

const N = false as const;
const B = (L: ListeO, p: V3, s: V3, c: string, M: M4, r?: V3, k: Fam = "laine", lum?: number) => bx(L, p, s, c, k, r, M, lum, N);
// ------------------------------------------------------------------ Le chien : petit, blanc et brun, très sérieux
const BL = "#FBF6EC", BR = "#7A4A2A", NR = "#1E1418";
export const EC = 0.92;
export type EtatChien = { /** tête : lacet, tangage (+ bas), roulis */ tete?: V3; yeux?: "las" | "ferme" | "normal"; /** respiration, soupir 0..1 */ gonfle?: number; /** patte avant gauche levée 0..1, et vers où */ patte?: number; queue?: number; feutre?: boolean };
/** Assis, face à +z. Hauteur 1,55 u × échelle. Renvoie le repère de la tête. */
export function chien(L: ListeO, M: M4, s: EtatChien): M4 {
  const g = s.gonfle ?? 0, w = 1 + 0.12 * g; B(L, [0, 0.45, -0.04], [0.52 * w, 0.78, 0.44 * w], BL, M, [-0.12, 0, 0]); B(L, [0.06, 0.6, -0.2], [0.42, 0.4, 0.2], BR, M, [-0.12, 0, 0]); B(L, [0, 0.5, 0.18 + 0.03 * g], [0.36, 0.5, 0.1], "#FFFFFF", M, [-0.12, 0, 0]);
  for (const q of [-1, 1]) { const u = q > 0 ? s.patte ?? 0 : 0, K = tr(M, [q * 0.17, 0.5, 0.2], [-1.15 * u, 0, 0]); B(L, [0, -0.22, 0], [0.16, 0.5, 0.17], BL, K); B(L, [0, -0.45, 0.05], [0.19, 0.11, 0.26], q > 0 ? BR : BL, K); B(L, [q * 0.34, 0.17, 0.0], [0.25, 0.34, 0.44], q > 0 ? BR : BL, M); B(L, [q * 0.36, 0.05, 0.16], [0.2, 0.1, 0.34], BL, M); }
  const Q = tr(M, [0.1, 0.18, -0.26], [0.5, 0, -0.5 + 0.35 * Math.sin((s.queue ?? 0) * 6)]); for (let i = 0; i < 3; i++) B(L, [0, 0.1 + i * 0.13, -0.03 * i], [0.13 - 0.02 * i, 0.17, 0.13 - 0.02 * i], i === 2 ? "#FFFFFF" : BR, Q);
  B(L, [0, 0.83, 0.02], [0.46, 0.11, 0.4], "#C8242E", M, undefined, "cuir"); for (const q of [-1, 1]) B(L, [q * 0.12, 0.77, 0.27], [0.2, 0.16, 0.08], "#2C6FCE", M, [0, 0, q * 0.25], "lisse"); B(L, [0, 0.77, 0.29], [0.08, 0.1, 0.09], "#1E4A9A", M, undefined, "lisse");
  const H = tr(M, [0, 0.86, 0.04], s.tete ? [s.tete[1], s.tete[0], s.tete[2]] : [0, 0, 0], 1, "YXZ"); tetedechien(L, H, s); return H;
}
function tetedechien(L: ListeO, H: M4, s: EtatChien): void {
  B(L, [0, 0.31, 0], [0.68, 0.58, 0.54], BL, H); B(L, [0.17, 0.42, 0.01], [0.36, 0.4, 0.56], BR, H); B(L, [0, 0.18, 0.34], [0.36, 0.28, 0.32], "#F2E6D2", H); B(L, [0, 0.29, 0.5], [0.2, 0.15, 0.1], NR, H, undefined, "lisse"); B(L, [0, 0.085, 0.49], [0.2, 0.03, 0.05], NR, H, undefined, "mat"); for (const q of [-1, 1]) B(L, [q * 0.12, 0.065, 0.48], [0.07, 0.03, 0.05], NR, H, [0, 0, q * 0.7], "mat"); // la bouche, coins vers le bas
  for (const q of [-1, 1]) { B(L, [q * 0.4, 0.27, -0.03], [0.13, 0.52, 0.32], BR, H, [0, 0, q * 0.16]); const x = q * 0.18, y = s.yeux ?? "las";
    if (y === "ferme") B(L, [x, 0.37, 0.285], [0.16, 0.035, 0.03], NR, H, [0, 0, q * -0.12], "mat"); else { sp(L, [x, 0.385, 0.27], [0.17, 0.17, 0.08], "#FFFFFF", "lisse", undefined, H); sp(L, [x * 0.96, 0.375, 0.305], [0.1, 0.105, 0.05], NR, "lisse", undefined, H); if (y === "las") B(L, [x, 0.445, 0.292], [0.21, 0.085, 0.075], q > 0 ? BR : BL, H); } B(L, [x, 0.53, 0.285], [0.17, 0.045, 0.05], q > 0 ? "#4A2A18" : BR, H, [0, 0, q * 0.22]); }
  if (s.feutre) { const K = tr(H, [0, 0.06, 0.56], [0, 0, PI / 2]); cy(L, [0, 0.02, 0], [0.09, 0.6, 0.09], "#FFD02E", "lisse", undefined, K, undefined, N); cy(L, [0, -0.33, 0], [0.06, 0.12, 0.06], NR, "mat", undefined, K, undefined, N); }
}
/** Boîtes du chien pour le contrôle de cadrage : tête, bassin. */
export const boitesChien = (p: V3, e = EC): Array<{ c: V3; h: V3 }> => [{ c: [p[0], p[1] + 1.18 * e, p[2] + 0.1], h: [0.45 * e, 0.34 * e, 0.4 * e] }, { c: [p[0], p[1] + 0.3 * e, p[2]], h: [0.42 * e, 0.3 * e, 0.4 * e] }];
/** Tabouret rond à coussin. */
export function tabouret(L: ListeO, p: V3, h: number, c = "#C8242E"): void { cy(L, [p[0], p[1] + h - 0.07, p[2]], [0.98, 0.14, 0.98], c, "tissu", undefined, null, undefined, "tabouret"); cy(L, [p[0], p[1] + h - 0.17, p[2]], [0.86, 0.07, 0.86], OR, "metal", undefined, null, undefined, N); for (let i = 0; i < 4; i++) { const a = PI / 4 + (i * PI) / 2; tube(L, [p[0] + 0.3 * Math.sin(a), p[1] + h - 0.18, p[2] + 0.3 * Math.cos(a)], [p[0] + 0.42 * Math.sin(a), p[1], p[2] + 0.42 * Math.cos(a)], 0.085, "#6A3A22", "bois"); } }
/** Petite caméra sur pied, objectif vers +z local ; `rec` : le voyant rouge. */
export function cameraPied(L: ListeO, p: V3, ry: number, h: number, rec: boolean): void {
  const M = repere(p, ry); for (let i = 0; i < 3; i++) { const a = (i * 2 * PI) / 3 + 0.5; tube(L, pt(M, [0, h - 0.14, 0]), pt(M, [0.46 * Math.sin(a), 0, 0.46 * Math.cos(a)]), 0.06, "#2A2E3E", "metal"); } B(L, [0, h, 0], [0.36, 0.34, 0.52], "#2A2E3E", M, undefined, "lisse"); cy(L, [0, h + 0.01, 0.34], [0.26, 0.2, 0.26], "#14161E", "lisse", [PI / 2, 0, 0], M, undefined, N); cy(L, [0, h + 0.01, 0.445], [0.19, 0.03, 0.19], "#5A8AC8", "lisse", [PI / 2, 0, 0], M, undefined, N); B(L, [0, h + 0.22, -0.02], [0.12, 0.12, 0.3], "#3A4056", M, undefined, "lisse"); B(L, [-0.24, h + 0.02, -0.05], [0.05, 0.24, 0.34], "#3A4056", M, undefined, "lisse"); sp(L, [0.13, h + 0.12, 0.27], [0.08, 0.08, 0.05], rec ? "#FF3A34" : "#5A2A2E", rec ? "lum" : "mat", undefined, M, rec ? 1.6 : undefined);
}
// ------------------------------------------------------------------ L'escargot (géant pour nous : on doit le voir)
export function escargot(L: ListeO, p: V3, ry: number, T: number, k = 1, v = 1): V3 {
  const M = repere(p, ry, k), u = Math.sin(T * 5) * v; for (let i = 0; i < 5; i++) sp(L, [0, 0.075, -0.3 + i * 0.16 + 0.012 * u * (i % 2 ? 1 : -1)], [0.24 - 0.02 * Math.abs(i - 2), 0.15, 0.22], "#D8A878", "lisse", undefined, M); sp(L, [0, 0.2, 0.42], [0.2, 0.26, 0.2], "#E2B68A", "lisse", [0.35, 0, 0], M);
  for (const s of [-1, 1]) { const a = pt(M, [s * 0.05, 0.3, 0.46]), b = pt(M, [s * (0.11 + 0.01 * u), 0.5, 0.52 + 0.02 * u]); tube(L, a, b, 0.045 * k, "#E2B68A", "lisse"); sp(L, pt(M, [s * 0.11, 0.52, 0.53]), [0.12 * k, 0.12 * k, 0.12 * k], "#FFFFFF", "lisse"); sp(L, pt(M, [s * 0.115, 0.52, 0.575]), [0.055 * k, 0.06 * k, 0.05 * k], "#1E1418", "lisse"); } B(L, [0, 0.17, 0.515], [0.09, 0.018, 0.02], "#6A3A22", M, undefined, "mat");
  const C = tr(M, [0, 0.36, -0.08], [0.08 * u * 0.3, 0, 0]); cy(L, [0, 0, 0], [0.56, 0.26, 0.56], "#E8643A", "lisse", [0, 0, PI / 2], C, undefined, N); for (const s of [-1, 1]) for (let i = 0; i < 11; i++) { const a = i * 0.72, r = 0.235 - i * 0.02; sp(L, [s * 0.13, Math.sin(a) * r, Math.cos(a) * r], [0.07, 0.1, 0.1], i % 2 ? "#FFD08A" : "#FFE6B8", "lisse", undefined, C); }
  return pt(M, [0, 0.64, 0]);
}
// ------------------------------------------------------------------ Le grille-pain
/** Podium doré à marche, tapis rouge, plaque. Hauteur `h`. */
export function podiumOr(L: ListeO, p: V3, h: number, ry = 0): void { const M = repere(p, ry), q = (y: number, s: V3, c: string, k: Fam) => bx(L, [0, y, 0], s, c, k, undefined, M, undefined, "podium"); q(0.09, [1.56, 0.18, 1.16], "#A81E3E", "tissu"); q(h / 2 + 0.05, [1.16, h - 0.28, 0.8], CREME, "pierre"); q(h - 0.05, [1.36, 0.1, 0.98], OR, "metal"); for (const s of [-1, 1]) B(L, [s * 0.55, h / 2 + 0.04, 0.4], [0.09, h - 0.3, 0.06], OR, M, undefined, "metal"); pq(L, [0, h * 0.52, 0.405], [0.9, 0.62], texSigne(["GRILLE-PAIN", "DU MOIS"], "#C8242E", "#FFF2C0", 0.69, "#FFD96A"), { M, rug: 0.5 }); }
/** Grille-pain chromé ; `k` 0..1 hauteur des tartines éjectées ; `fache` 0..1 ; `rouge` : les fils chauffent. `M` = centre du dessous. */
export function grillePain(L: ListeO, M: M4, k: number, fache = 0, rouge = 0): void {
  const C = "#DCE3EE"; B(L, [0, 0.06, 0], [1.02, 0.12, 0.58], "#3A2A4E", M, undefined, "lisse"); B(L, [0, 0.37, 0], [0.98, 0.54, 0.54], C, M, undefined, "metal"); for (const s of [-1, 1]) { cy(L, [s * 0.49, 0.37, 0], [0.54, 0.1, 0.54], "#E5302E", "lisse", [0, 0, PI / 2], M, undefined, N); } B(L, [0, 0.645, 0], [0.86, 0.03, 0.44], "#B8C2D2", M, undefined, "metal");
  for (const z of [-0.11, 0.11]) B(L, [0, 0.655, z], [0.62, 0.025, 0.11], rouge > 0.05 ? "#FF6A2A" : "#1A1622", M, undefined, rouge > 0.05 ? "lum" : "mat", rouge > 0.05 ? 0.5 + rouge : undefined);
  // deux boutons et un tiroir à miettes : on jurerait un visage
  for (const s of [-1, 1]) { cy(L, [s * 0.2, 0.42, 0.29], [0.19, 0.06, 0.19], "#FFFFFF", "lisse", [PI / 2, 0, 0], M, undefined, N); cy(L, [s * 0.2, 0.42, 0.325], [0.09, 0.03, 0.09], "#1E1418", "lisse", [PI / 2, 0, 0], M, undefined, N); B(L, [s * 0.2, 0.545, 0.3], [0.2, 0.045, 0.05], "#3A2A4E", M, [0, 0, s * mel(-0.12, 0.45, fache)], "lisse"); } B(L, [0, 0.24, 0.285], [mel(0.32, 0.2, fache), 0.05, 0.04], "#1E1418", M, undefined, "mat"); if (fache < 0.5) for (const s of [-1, 1]) B(L, [s * 0.175, 0.262, 0.285], [0.07, 0.045, 0.04], "#1E1418", M, [0, 0, s * 0.6], "mat");
  B(L, [0.58, mel(0.5, 0.3, rouge), 0], [0.12, 0.08, 0.18], "#1E1418", M, undefined, "lisse");
  for (const z of [-0.11, 0.11]) { const y = 0.44 + k * (z > 0 ? 1 : 0.94) * 1.0, T = tr(M, [z * 0.5 * k, y + 0.12, z], [0, 0, z * 2.2 * k]); if (k > 0.02 || rouge < 0.5) tartine(L, T, 0.62); }
}
/** Une tartine parfaite (face vers z), largeur `l`. */
export function tartine(L: ListeO, M: M4, l = 0.6, o: { mordu?: boolean; confiture?: boolean } = {}): void { B(L, [0, -0.04, 0], [l, l * 0.78, 0.09], "#C47E3A", M, undefined, "mat"); for (const s of [-1, 1]) sp(L, [s * l * 0.27, l * 0.34, 0], [l * 0.56, l * 0.4, 0.09], "#C47E3A", "mat", undefined, M); for (const z of [-1, 1]) { B(L, [0, -0.03, z * 0.045], [l * 0.82, l * 0.72, 0.02], o.confiture && z > 0 ? "#D8242E" : "#F2C47A", M, undefined, "mat"); } if (o.confiture) for (let i = 0; i < 4; i++) sp(L, [(alea(i) - 0.5) * l * 0.6, (alea(i * 3) - 0.5) * l * 0.5, 0.055], [0.07, 0.07, 0.03], "#F0505A", "lisse", undefined, M); }
export const boitesGrille = (p: V3): Array<{ c: V3; h: V3 }> => [{ c: [p[0], p[1] + 0.35, p[2]], h: [0.55, 0.36, 0.3] }, { c: [p[0], p[1] + 0.1, p[2]], h: [0.55, 0.1, 0.3] }];

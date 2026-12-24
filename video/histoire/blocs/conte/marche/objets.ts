/**
 * « Marché » — les objets : pommes (pyramide, explosion, avalanche), l'ardoise, la pièce, les copies, les lunettes (rondes, noires, qui glissent) et LE regard,
 * le basset banquier, les étals, le sac à roulettes, le manège, la vache, le camion, le cageot à roulettes, l'aspirateur, le tricot. PUR (listes de pièces).
 */
import type * as THREE from "three";
import { PI, alea, borne, k01, lisse, mel, pt, tr, type M4, type V3 } from "../fleurs/poses";
import { nuance } from "../atelier/decors";
import { bx, cy, pq, tube, type Fam, type ListeO } from "../atelier/dessin";
import type { squelette } from "../physique/mouvement";
import { bn, m3, so } from "../soustitres/objets";
import type { Craie } from "./histoire";
import { texArdoise, texCadran, texCopie, texEnseigne, texEtiquette, texJournal, texPiece } from "./toile";
export { bn, doigts, indexPointe, m3, mainOuverte, so } from "../soustitres/objets";

export type SqP = ReturnType<typeof squelette>;
export type Cam = { pos: V3; look: V3; fov: number };
export const cn = (L: ListeO, p: V3, s: V3, c: string, k: Fam = "mat", r?: V3, M: M4 | null = null, lum?: number): void => cy(L, p, s, c, k, r, M, lum, false);

// ------------------------------------------------------------------ Pommes
export const ROUGE = ["#E0202A", "#D0141E", "#EE3A32"];
export function pomme(L: ListeO, p: V3, e = 0.27, r?: V3, M: M4 | null = null, i = 0, detail = true): void {
  const Q = tr(M, p, r); so(L, [0, 0, 0], [e, e * 0.92, e], ROUGE[i % 3], "lisse", undefined, Q); if (!detail) return;
  bn(L, [0, e * 0.52, 0], [e * 0.1, e * 0.24, e * 0.1], "#5A3420", "bois", [0, 0, 0.2], Q); if (i % 2 === 0) bn(L, [e * 0.2, e * 0.55, 0], [e * 0.34, e * 0.05, e * 0.2], "#3EA83E", "papier", [0, 0, 0.4], Q);
}
/** Pyramide de `n` étages sur un plateau à `p` ; `saut(i)` = hauteur ajoutée à chaque pomme (elles sautillent). */
export function pyramide(L: ListeO, p: V3, n: number, e: number, coul: (i: number) => string | null, saut?: (i: number) => number): void {
  let i = 0; for (let y = 0; y < n; y++) for (let a = 0; a < n - y; a++) for (let b = 0; b < n - y; b++) { const q: V3 = [p[0] + (a - (n - 1 - y) / 2) * e, p[1] + e * 0.46 + y * e * 0.72 + (saut?.(i) ?? 0), p[2] + (b - (n - 1 - y) / 2) * e], c = coul(i); if (c) so(L, q, [e * 0.99, e * 0.93, e * 0.99], c, "lisse"); else pomme(L, q, e, [0.3 * alea(i), i, 0.3 * alea(i * 3)], null, i, y > 0 || b === n - 1 - y); i++; }
}
/** L'explosion : `n` pommes parties du tas à `t0`, deux rebonds, puis elles roulent ; `dir` = poussée commune (vers nous). Les places sont calculées, jamais tirées au sort. */
export function explosion(L: ListeO, T: number, t0: number, c: V3, n: number, dir: V3, o: { e?: number; v?: number; g?: number; temps?: number; larg?: number } = {}): void {
  const t = (T - t0) * (o.temps ?? 1); if (t < 0) return; const G = 13;
  for (let i = 0; i < n; i++) {
    const g = (o.g ?? 0) + i * 1.37, a = 2 * PI * alea(g * 3), b = alea(g * 5), w = o.larg ?? 0.55, p0: V3 = [c[0] + w * (alea(g * 7) - 0.5) * 2, c[1] + 0.9 * b, c[2] + w * (alea(g * 11) - 0.5) * 2], v = (o.v ?? 3.4) * (0.45 + 0.8 * alea(g * 13));
    const vx = v * Math.cos(a) * 0.8 + dir[0] * (0.4 + alea(g * 17)), vz = v * Math.sin(a) * 0.8 + dir[2] * (0.4 + alea(g * 17)), vy = v * (0.5 + 0.7 * b) + dir[1], e = (o.e ?? 0.27) * (0.88 + 0.24 * alea(g * 19)), h = p0[1] - e * 0.46;
    const t1 = (vy + Math.sqrt(vy * vy + 2 * G * h)) / G, r1 = 0.42 * (G * t1 - vy), t2 = t1 + (2 * r1) / G, r2 = 0.4 * r1, t3 = t2 + (2 * r2) / G;
    const y = t < t1 ? h + vy * t - (G / 2) * t * t : t < t2 ? r1 * (t - t1) - (G / 2) * (t - t1) ** 2 : t < t3 ? r2 * (t - t2) - (G / 2) * (t - t2) ** 2 : 0, roule = t < t1 ? t : t1 + 1.1 * (1 - Math.exp(-(t - t1) / 1.1)) * 0.8;
    pomme(L, [p0[0] + vx * roule, e * 0.46 + Math.max(0, y), p0[2] + vz * roule], e, [vz * roule / e * 0.8 + g, 0.4 * g, -vx * roule / e * 0.8], null, i, true);
  }
}
/** Une chose qui tombe de `h` sur `sol` à l'instant `t0`, puis rebondit une fois. Renvoie sa hauteur. */
export const chute = (T: number, t0: number, h: number, sol: number, r = 0.35): number => { const G = 15, d = Math.sqrt((2 * h) / G), u = T - (t0 - d); if (u < 0) return sol + h; if (T < t0) return sol + h - (G / 2) * u * u; const v = r * G * d, w = T - t0, f = (2 * v) / G; return w < f ? sol + v * w - (G / 2) * w * w : sol; };

// ------------------------------------------------------------------ L'ardoise
/** Ardoise encadrée de bois ; `M` au centre, face +z ; le bâton de craie écrit tout seul, la poudre tombe. */
export function ardoise(L: ListeO, M: M4, s: [number, number], c: Craie, T: number, o: { chaines?: number; encre?: string; pied?: number } = {}): void {
  const [w, h] = s, u = T - c.t0, tremble = u > 0 && u < 0.5 ? 0.03 * Math.exp(-u / 0.15) * Math.sin(u * 40) : 0, Q = tr(M, [0, 0, 0], [0, 0, tremble]);
  bn(L, [0, 0, -0.03], [w, h, 0.05], "#1E2A2E", "mat", undefined, Q); for (const y of [-1, 1]) bn(L, [0, y * (h / 2 + 0.035), 0], [w + 0.24, 0.13, 0.12], "#C8803E", "bois", undefined, Q); for (const x of [-1, 1]) bn(L, [x * (w / 2 + 0.05), 0, 0], [0.13, h + 0.04, 0.115], "#B86E30", "bois", undefined, Q);
  pq(L, [0, 0, 0.004], [w, h], texArdoise(c.avant, c.txt, c.k, Math.round((h / w) * 100) / 100, o.encre), { M: Q, rug: 0.95 });
  if (o.chaines) for (const x of [-1, 1]) { const a = pt(Q, [x * w * 0.4, h / 2 + 0.1, 0]); tube(L, a, [a[0], a[1] + o.chaines, a[2]], 0.045, "#8A929E", "metal"); for (let i = 0; i < 5; i++) bn(L, [a[0], a[1] + 0.12 + i * 0.2, a[2]], [0.09, 0.05, 0.05], "#D8DEE8", "metal"); }
  if (o.pied) { for (const x of [-1, 1]) { const a = pt(Q, [x * w * 0.4, 0, -0.09]); tube(L, [a[0], a[1] + h / 2, a[2]], [a[0] + x * 0.1, a[1] - o.pied, a[2] + 0.05], 0.09, "#B86E30", "bois"); } const a = pt(Q, [0, 0.1, -0.09]); tube(L, a, [a[0], a[1] - o.pied - 0.1, a[2] - 0.62], 0.08, "#A8602A", "bois"); }
  if (c.k < 1 && c.t0 > 0) { const k = borne((c.k - 0.3) / 0.7), x = mel(-0.42, 0.42, k) * w, y = 0.2 * h * Math.sin(T * 34); bn(L, [x + 0.05, y - 0.05, 0.12], [0.075, 0.34, 0.075], "#FFFFFF", "mat", [0.3, 0, -0.6], Q); }
  if (u > 0 && u < 1.1) for (let i = 0; i < 16; i++) { const g = i * 2.7, v = u - 0.018 * i; if (v < 0) continue; const q = pt(Q, [(alea(g) - 0.5) * w * 0.9, (alea(g * 3) - 0.2) * h * 0.5 - 1.5 * v * v, 0.1 + 0.3 * v * alea(g * 5)]), e = 0.05 * (1 - v) * (0.5 + alea(g * 7)); if (e > 0.008) so(L, q, [e, e, e], "#FFFFFF", "mat"); }
}
/** Étiquette de prix plantée dans les fruits. */
export const etiquette = (L: ListeO, M: M4, t: string, s: [number, number] = [0.46, 0.28], fond?: string, encre?: string): void => { bn(L, [0, 0, -0.012], [s[0], s[1], 0.02], fond ?? "#FFE21E", "papier", undefined, M); pq(L, [0, 0, 0.004], s, texEtiquette(t, fond, encre, s[1] / s[0]), { M, rug: 0.8 }); };
export const enseigne = (L: ListeO, M: M4, t: string, s: [number, number], fond: string, encre = "#FFF4DC"): void => { bn(L, [0, 0, -0.06], [s[0] + 0.12, s[1] + 0.12, 0.1], nuance(fond, 0.72), "bois", undefined, M); pq(L, [0, 0, 0.004], s, texEnseigne(t, fond, encre, Math.round((s[1] / s[0]) * 100) / 100), { M, rug: 0.6 }); };

// ------------------------------------------------------------------ Petites choses tenues en main
/** La pièce d'1 €, tournée vers +z de `M`. */
export function piece(L: ListeO, M: M4, e = 0.3): void { cn(L, [0, 0, 0], [e, e * 0.1, e], "#E8B030", "metal", [PI / 2, 0, 0], M); for (const s of [1, -1]) pq(L, [0, 0, s * e * 0.058], [e * 0.97, e * 0.97], texPiece(), { M, r: [0, s > 0 ? 0 : PI, 0], alpha: true, rug: 0.35 }); }
/** Pince entre le pouce et l'index : poing, deux doigts vers +y de `M`. */
export function pince(L: ListeO, M: M4, peau: string): void { bn(L, [0, -0.06, 0], [0.32, 0.26, 0.32], peau, "peau", undefined, M); for (const i of [-1, 0, 1]) bn(L, [i * 0.105, 0.12, -0.09], [0.095, 0.22, 0.09], peau, "peau", [0.08, 0, -0.06 * i], M); bn(L, [-0.03, 0.1, 0.12], [0.26, 0.11, 0.1], peau, "peau", [0, 0.1, 0.42], M); }
export function copie(L: ListeO, M: M4, n: number, s: [number, number] = [0.72, 0.96]): void { bn(L, [0, 0, -0.012], [s[0], s[1], 0.018], "#FFFDF4", "papier", undefined, M); pq(L, [0, 0, 0.004], s, texCopie(n), { M, rug: 0.9 }); }
export const journal = (L: ListeO, M: M4): void => { for (const s of [-1, 1]) { bn(L, [s * 0.36, 0, -0.02], [0.72, 0.92, 0.02], "#F2EAD8", "papier", [0, -s * 0.3, 0], M); pq(L, [s * 0.36, 0, -0.035], [0.7, 0.9], texJournal(), { M, r: [0, PI - s * 0.3, 0], rug: 0.95 }); pq(L, [s * (0.36 - 0.0059), 0, -0.0009], [0.7, 0.9], texJournal(), { M, r: [0, -s * 0.3, 0], rug: 0.95 }); } };
export function gomme(L: ListeO, M: M4): void { bn(L, [0, 0, 0], [0.3, 0.16, 0.16], "#FF8AB0", "lisse", undefined, M); bn(L, [0.09, 0, 0], [0.16, 0.18, 0.18], "#2E7AE8", "papier", undefined, M); }
export function cle(L: ListeO, M: M4, e = 1): void { cn(L, [0, 0.16 * e, 0], [0.24 * e, 0.05 * e, 0.24 * e], "#F2C030", "metal", [PI / 2, 0, 0], M); cn(L, [0, 0.16 * e, 0], [0.11 * e, 0.06 * e, 0.11 * e], "#7A4A1A", "metal", [PI / 2, 0, 0], M); bn(L, [0, -0.1 * e, 0], [0.06 * e, 0.36 * e, 0.045 * e], "#F2C030", "metal", undefined, M); for (const y of [-0.15, -0.24]) bn(L, [0.06 * e, y * e, 0], [0.1 * e, 0.05 * e, 0.045 * e], "#F2C030", "metal", undefined, M); bn(L, [0.02 * e, 0.4 * e, 0], [0.13 * e, 0.24 * e, 0.05 * e], "#E0202A", "cuir", [0, 0, 0.2], M); }
export function tetine(L: ListeO, M: M4): void { cn(L, [0, 0, 0], [0.24, 0.05, 0.24], "#FF6AA0", "lisse", [PI / 2, 0, 0], M); so(L, [0, 0, 0.1], [0.12, 0.12, 0.15], "#FFE2B0", "lisse", undefined, M); so(L, [0, 0, -0.07], [0.17, 0.17, 0.06], "#FFFFFF", "lisse", undefined, M); }
export function doudou(L: ListeO, M: M4): void { so(L, [0, 0, 0], [0.32, 0.4, 0.26], "#B07AE8", "laine", undefined, M); so(L, [0, 0.27, 0.02], [0.28, 0.26, 0.24], "#B07AE8", "laine", undefined, M); for (const s of [-1, 1]) { bn(L, [s * 0.07, 0.48, 0], [0.08, 0.28, 0.05], "#B07AE8", "laine", [0, 0, -s * 0.16], M); so(L, [s * 0.05, 0.29, 0.13], [0.04, 0.05, 0.03], "#1E1A2A", "lisse", undefined, M); bn(L, [s * 0.18, 0.04, 0.03], [0.16, 0.08, 0.08], "#B07AE8", "laine", [0, 0, s * 0.4], M); } so(L, [0, -0.02, 0.11], [0.2, 0.24, 0.1], "#F0E0FF", "laine", undefined, M); }
export function eventail(L: ListeO, M: M4): void { for (let i = 0; i < 9; i++) { const a = -1.05 + i * 0.2625; bn(L, [0.26 * Math.sin(a), 0.26 * Math.cos(a), 0.004 * (i % 2)], [0.15, 0.4, 0.014], i % 2 ? "#FF5E8A" : "#FFF0D8", "papier", [0, 0, -a], M); } so(L, [0, 0.03, 0], [0.07, 0.07, 0.05], "#F2C030", "metal", undefined, M); }
export function croquette(L: ListeO, p: V3, e = 0.2, M: M4 | null = null): void { bn(L, p, [e * 1.1, e * 0.42, e * 0.42], "#B86A2A", "pierre", [0, 0.3, 0], M); for (const s of [-1, 1]) for (const q of [-1, 1]) so(L, [p[0] + s * e * 0.55, p[1], p[2] + q * e * 0.17 - s * e * 0.16], [e * 0.42, e * 0.42, e * 0.42], "#C87A34", "pierre", undefined, M); }
export function plumeau(L: ListeO, M: M4): void { cn(L, [0, 0, 0], [0.07, 0.62, 0.07], "#C8803E", "bois", undefined, M); for (let i = 0; i < 22; i++) { const a = i * 2.4, y = 0.36 + 0.4 * alea(i * 3); bn(L, [0.12 * Math.cos(a), y, 0.12 * Math.sin(a)], [0.1, 0.34, 0.06], ["#FF6AA0", "#FFB0CC", "#FF4A8A"][i % 3], "laine", [0.6 * Math.sin(a), 0, -0.6 * Math.cos(a)], M); } }
export function pommeEnMain(L: ListeO, M: M4, e = 0.34): void { pomme(L, [0, 0, 0], e, [0.1, 0, 0.1], M, 0); }

// ------------------------------------------------------------------ Lunettes et LE regard
/** Lunettes rondes (`noir` = verres noirs) ; `k` 0..1 : elles glissent au bout du nez. */
export function lunettes(L: ListeO, tete: M4, k: number, noir: boolean, c = "#1A1A22"): void {
  const M = tr(tete, [0, mel(0.435, 0.225, k), mel(0.455, 0.515, k)], [mel(0, 0.24, k), 0, 0]), R = noir ? 0.168 : 0.178;
  for (const s of [-1, 1]) {
    const x = s * 0.185; if (noir) { cn(L, [x, 0, 0], [2 * R, 0.035, 2 * R], "#0E0E16", "lisse", [PI / 2, 0, 0], M); bn(L, [x - 0.05, 0.05, 0.022], [0.035, 0.12, 0.008], "#6A7490", "lisse", [0, 0, -0.6], M); }
    for (let i = 0; i < 14; i++) { const a = (i * 2 * PI) / 14; bn(L, [x + R * Math.cos(a), R * Math.sin(a), 0.006], [0.038, (2 * PI * R) / 14 + 0.014, 0.05], c, "lisse", [0, 0, a], M); }
    bn(L, [s * 0.4, 0.03, -0.24], [0.035, 0.045, 0.5], c, "lisse", [mel(0, 0.1, k), 0, 0], M);
  }
  bn(L, [0, 0.03, 0.005], [0.08, 0.04, 0.045], c, "lisse", undefined, M);
}
/** LE regard : deux yeux énormes qui sortent du visage. `k` = taille 0..1, `r` = direction, `paup` = paupières lourdes. */
export function regardGeant(L: ListeO, tete: M4, k: number, r: [number, number] = [0, 0], iris = "#5A3218", peau = "#D9A074", paup = 0.18): void {
  if (k < 0.03) return; const e = mel(0.7, 1.16, k);
  for (const s of [-1, 1]) { const M = tr(tete, [s * 0.2, 0.47 + 0.03 * k, 0.395], undefined, e); so(L, [0, 0, 0], [0.37, 0.41, 0.2], "#FFFFFF", "lisse", undefined, M); const x = r[0] * 0.07, y = r[1] * 0.07; so(L, [x, y - 0.01, 0.073], [0.2, 0.22, 0.09], iris, "lisse", undefined, M); so(L, [x, y - 0.01, 0.098], [0.11, 0.12, 0.06], "#0E0A0A", "lisse", undefined, M); so(L, [x + 0.045, y + 0.055, 0.12], [0.05, 0.055, 0.03], "#FFFFFF", "lum", undefined, M, 1.05); so(L, [x - 0.035, y - 0.06, 0.118], [0.026, 0.028, 0.02], "#FFFFFF", "lum", undefined, M, 0.95); so(L, [0, 0.205 - 0.2 * paup, 0.012], [0.41, 0.13 + 0.16 * paup, 0.23], nuance(peau, 0.88), "peau", undefined, M); }
}
/** Goutte de sueur qui descend du front (`u` 0..1). */
export function goutte(L: ListeO, tete: M4, u: number, x = 0.29, e = 1): void { if (u <= 0 || u >= 1) return; const y = mel(0.72, 0.02, u * u), k = e * Math.min(1, u * 6); so(L, [x, y, 0.425], [0.09 * k, 0.12 * k, 0.07 * k], "#8AD8FF", "lisse", undefined, tete); so(L, [x, y + 0.07 * k, 0.425], [0.045 * k, 0.09 * k, 0.045 * k], "#8AD8FF", "lisse", undefined, tete); so(L, [x - 0.02, y + 0.01, 0.462], [0.022 * k, 0.03 * k, 0.012], "#FFFFFF", "lum", undefined, tete, 1.05); }
export function moustache(L: ListeO, H: M4, c = "#3A2015", bouge = 0): void { for (const s of [-1, 1]) { bn(L, [s * 0.11, 0.225, 0.44], [0.2, 0.1, 0.07], c, "laine", [0, 0, s * (0.16 + bouge)], H); bn(L, [s * 0.24, 0.225 + 0.012, 0.425], [0.13, 0.075, 0.06], c, "laine", [0, 0, s * (0.75 + bouge)], H); } }
/** Le foulard violet de Mamie, noué sous le menton. */
export function foulard(L: ListeO, H: M4, c = "#8A2EC8"): void {
  bn(L, [0, 0.86, -0.04], [0.96, 0.17, 0.86], c, "tissu", undefined, H); bn(L, [0, 0.48, -0.42], [0.95, 0.94, 0.14], c, "tissu", undefined, H); for (const s of [-1, 1]) { bn(L, [s * 0.455, 0.42, -0.08], [0.11, 1.0, 0.8], c, "tissu", undefined, H); bn(L, [s * 0.29, -0.06, 0.24], [0.42, 0.1, 0.18], c, "tissu", [0, 0, s * 0.42], H); bn(L, [s * 0.13, -0.24, 0.36], [0.15, 0.26, 0.06], nuance(c, 1.15), "tissu", [0, 0, s * 0.4], H); }
  bn(L, [0, 0.84, 0.4], [0.92, 0.1, 0.06], nuance(c, 1.2), "tissu", undefined, H); so(L, [0, -0.13, 0.35], [0.15, 0.13, 0.12], nuance(c, 1.2), "tissu", undefined, H); for (let i = 0; i < 14; i++) { const a = i * 1.9, q: V3 = i % 2 ? [(i % 4 === 1 ? 0.514 : -0.514), 0.1 + 0.7 * alea(i), -0.36 + 0.5 * alea(i * 3)] : [-0.36 + 0.72 * alea(i * 5), 0.948, -0.34 + 0.62 * alea(i * 7)]; so(L, q, i % 2 ? [0.02, 0.1, 0.1] : [0.1, 0.02, 0.1], ["#FFE21E", "#FF8AC0"][(i >> 1) % 2], "mat", [0, a * 0, 0], H); }
}
export const craieOreille = (L: ListeO, H: M4): void => bn(L, [0.47, 0.6, 0.12], [0.07, 0.07, 0.36], "#FFFFFF", "mat", [0.3, 0.1, 0], H);

// ------------------------------------------------------------------ Le basset, en cravate
export type EtatChien = { tete?: [number, number, number]; assis?: number; course?: number; queue?: number; ouv?: number; oreilles?: number; /** paupières lourdes 0..1 */ paup?: number; regard?: [number, number]; lunettes?: number };
const POIL = "#C8803E", BL = "#FBF3E4", NO = "#2C221E";
export function repereChien(p: V3, ry: number, e: number, o: EtatChien): { corps: M4; tete: M4; as: number; sol: M4 } {
  const as = o.assis ?? 0, g = o.course !== undefined ? 0.09 * Math.abs(Math.sin(o.course)) : 0, sol = tr(null, p, [0, ry, 0], e), B = tr(null, pt(tr(null, [p[0], p[1] + g * e, p[2]], [0, ry, 0], e), [0, 0.5 + 0.1 * as, 0.1 * as]), [-0.42 * as + (o.course !== undefined ? 0.1 * Math.sin(o.course * 2) : 0), ry, 0], e, "YXZ"), h = o.tete ?? [0, 0, 0];
  return { corps: B, as, sol, tete: tr(B, [0, 0.42, 0.72], [h[1] + 0.42 * as, h[0], h[2]], 1, "YXZ") };
}
export function basset(L: ListeO, p: V3, ry: number, e: number, o: EtatChien = {}): { tete: M4; corps: M4; collier: V3 } {
  const { corps: B, tete: H, as, sol } = repereChien(p, ry, e, o), b = (M: M4, q: V3, s: V3, c: string, r?: V3, k: Fam = "mat") => bn(L, q, s, c, k, r, M);
  b(B, [0, 0.02, -0.05], [0.62, 0.52, 1.5], POIL); b(B, [0, 0.21, -0.12], [0.65, 0.2, 1.05], NO); b(B, [0, -0.2, 0.1], [0.5, 0.16, 1.16], BL); b(B, [0, 0.06, 0.64], [0.56, 0.6, 0.34], BL); b(B, [0, 0.26, 0.6], [0.5, 0.46, 0.4], POIL, [0.35, 0, 0]);
  // col blanc, cravate rouge : un homme d'affaires
  b(B, [0, 0.33, 0.71], [0.58, 0.12, 0.43], "#FFFFFF", [0.35, 0, 0], "tissu"); b(B, [0, 0.21, 0.94], [0.17, 0.15, 0.09], "#C8141E", [0.1, 0, 0], "lisse"); b(B, [0, -0.02, 0.94], [0.21, 0.36, 0.05], "#E0202A", [-0.06, 0, 0], "lisse"); for (const y of [0.06, -0.1]) b(B, [0, y, 0.968], [0.2, 0.05, 0.012], "#FFD84A", [0, 0, 0.5], "lisse");
  for (const [x, z, i] of [[-0.22, 0.5, 0], [0.22, 0.5, 1], [-0.23, -0.55, 1], [0.23, -0.55, 0]] as Array<[number, number, number]>) {
    const s = o.course !== undefined ? Math.sin(o.course + i * PI + (z < 0 ? 0.7 : 0)) : 0;
    if (z < 0 && as > 0.5) { b(sol, [x * 1.35, 0.13, -0.18], [0.24, 0.22, 0.56], POIL); b(sol, [x * 1.35, 0.08, 0.16], [0.26, 0.16, 0.3], BL); continue; }
    const M = tr(B, [x, -0.16, z], [s * 0.75 + 0.42 * as, 0, 0]); b(M, [0, -0.08, 0], [0.2, 0.26, 0.24], POIL); b(M, [0, -0.25, 0.05], [0.24, 0.17, 0.34], BL);
  }
  { const w = o.queue ?? 0, M = tr(B, [0, 0.16, -0.78], [0.6, 0.75 * w, 0]); b(M, [0, 0, -0.2], [0.13, 0.13, 0.44], POIL); b(M, [0, 0.02, -0.45], [0.1, 0.1, 0.2], BL); }
  b(H, [0, 0.16, 0], [0.58, 0.52, 0.52], POIL); b(H, [0, 0.27, 0.262], [0.14, 0.3, 0.02], BL); b(H, [0, 0.0, 0.36], [0.4, 0.28, 0.42], BL); for (const s of [-1, 1]) b(H, [s * 0.16, -0.12, 0.36], [0.15, 0.24, 0.38], nuance(BL, 0.95)); so(L, [0, 0.12, 0.58], [0.19, 0.14, 0.12], NO, "lisse", undefined, H);
  const g = o.ouv ?? 0; if (g > 0.05) { b(H, [0, -0.19 - 0.06 * g, 0.33], [0.24, 0.07, 0.32], "#8A3A3A", [0.25 * g, 0, 0]); b(H, [0, -0.2 - 0.12 * g, 0.44], [0.16, 0.05, 0.36], "#F08A9A", [0.5 * g, 0, 0]); }
  const pa = o.paup ?? 0.5, r = o.regard ?? [0, 0];
  for (const s of [-1, 1]) {
    so(L, [s * 0.17, 0.24, 0.255], [0.22, 0.22, 0.1], "#FFFFFF", "lisse", undefined, H); so(L, [s * 0.17 + 0.035 * r[0], 0.225 + 0.03 * r[1], 0.292], [0.125, 0.14, 0.05], "#3A2216", "lisse", undefined, H); so(L, [s * 0.17 + 0.035 * r[0] + 0.03, 0.262, 0.316], [0.035, 0.04, 0.02], "#FFFFFF", "lum", undefined, H, 1.05);
    b(H, [s * 0.17, mel(0.375, 0.262, pa), 0.282], [0.245, mel(0.05, 0.13, pa), 0.09], nuance(POIL, 0.82)); b(H, [s * 0.17, 0.385, 0.29], [0.24, 0.06, 0.07], nuance(POIL, 0.6), [0, 0, -s * 0.12]); b(H, [s * 0.18, 0.115, 0.275], [0.2, 0.045, 0.07], "#D88A78", [0, 0, s * 0.18]);
    const f = o.oreilles ?? 0, E = tr(H, [s * 0.31, 0.34, -0.02], [0.05 + 0.6 * f, 0, s * (0.1 + 0.5 * f)]); b(E, [0, -0.3, 0], [0.11, 0.66, 0.34], nuance(POIL, 0.72)); b(E, [s * 0.01, -0.62, 0], [0.12, 0.12, 0.36], nuance(POIL, 0.62));
  }
  return { tete: H, corps: B, collier: pt(B, [0, 0.44, 0.6]) };
}

// ------------------------------------------------------------------ Étals
export type Fruit = "pomme" | "orange" | "citron" | "tomate" | "aubergine" | "chou" | "pasteque" | "poire";
const FR: Record<Fruit, { c: string[]; e: V3; k: Fam }> = { pomme: { c: ROUGE, e: [1, 0.92, 1], k: "lisse" }, orange: { c: ["#FF8A1E", "#FF9A2E"], e: [1, 0.96, 1], k: "peau" }, citron: { c: ["#FFE21E", "#FFEB4A"], e: [1.2, 0.84, 0.84], k: "peau" }, tomate: { c: ["#F0382A", "#E02A1E"], e: [1, 0.8, 1], k: "lisse" }, aubergine: { c: ["#5A2A7A", "#6A348A"], e: [1.5, 0.72, 0.72], k: "lisse" }, chou: { c: ["#7AC84A", "#8AD85A"], e: [1.25, 1.1, 1.25], k: "laine" }, pasteque: { c: ["#2E8A3E", "#3A9A4A"], e: [1.5, 1.35, 1.35], k: "lisse" }, poire: { c: ["#B8D83E", "#C8E04A"], e: [0.86, 1.2, 0.86], k: "peau" } };
/** Un étal (repère au sol, face au client = +z) : comptoir, trois bacs inclinés, store rayé, poteaux, étiquettes. `l` de large. */
export function etal(L: ListeO, M: M4, l: number, c: [string, string], F: Fruit[], prix: string[], o: { dur?: boolean; saut?: (i: number) => number; store?: boolean; g?: number } = {}): void {
  const nom = o.dur === false ? false : "etal", g = o.g ?? 0; bx(L, [0, 0.46, -0.1], [l, 0.92, 1.0], "#B87236", "bois", undefined, M, undefined, nom); for (let i = 0; i < Math.round(l / 0.42); i++) bn(L, [-l / 2 + 0.21 + i * 0.42, 0.46, 0.415], [0.37, 0.84, 0.05], i % 2 ? "#D08A48" : "#C47C3C", "bois", undefined, M); bn(L, [0, 0.95, 0.42], [l + 0.06, 0.1, 0.1], "#F2D8A8", "bois", undefined, M);
  const n = F.length, w = l / n;
  F.forEach((f, j) => {
    const B = tr(M, [-l / 2 + w * (j + 0.5), 1.02, -0.08], [0.34, 0, 0]), q = FR[f], e = f === "pasteque" ? 0.34 : f === "chou" ? 0.32 : 0.235, nx = Math.max(2, Math.floor((w - 0.16) / (e * q.e[0]))), nz = Math.max(2, Math.floor(0.86 / (e * q.e[2]))); bn(L, [0, 0, 0], [w - 0.05, 0.08, 0.98], "#E0B070", "bois", undefined, B); for (const s of [-1, 1]) bn(L, [s * (w / 2 - 0.04), 0.09, 0], [0.05, 0.16, 0.98], "#C8904A", "bois", undefined, B); bn(L, [0, 0.09, 0.47], [w - 0.05, 0.16, 0.05], "#C8904A", "bois", undefined, B);
    let k = 0; for (let y = 0; y < 2; y++) for (let a = 0; a < nx - y; a++) for (let b = 0; b < nz - y; b++) { const s = o.saut?.(k + j * 17) ?? 0; so(L, [(a - (nx - 1 - y) / 2) * e * q.e[0], 0.12 + e * 0.4 + y * e * 0.68 + s, (b - (nz - 1 - y) / 2) * e * q.e[2] - 0.02], [e * q.e[0], e * q.e[1], e * q.e[2]], q.c[(k + j) % q.c.length], q.k, [0.2 * alea(k), alea(k * 3 + g), 0.2 * alea(k * 5)], B); k++; }
    if (prix[j]) { const E = tr(M, [-l / 2 + w * (j + 0.5), 1.62, -0.2], [-0.1, 0, 0.05 * (j - 1)]); bn(L, [0, -0.24, -0.02], [0.035, 0.34, 0.03], "#C8903A", "bois", undefined, E); etiquette(L, E, prix[j]); }
  });
  for (const s of [-1, 1]) cy(L, [s * (l / 2 - 0.06), 1.8, -0.56], [0.09, 3.6, 0.09], "#F2EEE6", "metal", undefined, M, undefined, false); if (o.store === false) return;
  const m = Math.round(l / 0.4), wb = l / m; for (let i = 0; i < m; i++) { const x = -l / 2 + wb * (i + 0.5); bn(L, [x, 3.42, 0.06], [wb + 0.004, 0.06, 1.72], c[i % 2], "tissu", [0.36, 0, 0], M); bn(L, [x, 2.99, 0.88], [wb + 0.004, 0.24, 0.045], c[i % 2], "tissu", undefined, M); so(L, [x, 2.87, 0.88], [wb, 0.16, 0.045], c[i % 2], "tissu", undefined, M); }
}
/** Cageot de lattes ; `M` au centre du dessous. */
export function cageot(L: ListeO, M: M4, s: V3, nom: string | false = false, c = "#E0B070"): void {
  bx(L, [0, 0.03, 0], [s[0], 0.06, s[2]], c, "bois", undefined, M, undefined, nom); for (const y of [0.3, 0.78]) { for (const z of [-1, 1]) bx(L, [0, s[1] * y, z * (s[2] / 2 - 0.025)], [s[0], s[1] * 0.34, 0.05], nuance(c, y < 0.5 ? 0.92 : 1), "bois", undefined, M, undefined, nom); for (const x of [-1, 1]) bn(L, [x * (s[0] / 2 - 0.025), s[1] * y, 0], [0.05, s[1] * 0.34, s[2]], nuance(c, y < 0.5 ? 0.86 : 0.94), "bois", undefined, M); } for (const x of [-1, 1]) for (const z of [-1, 1]) bn(L, [x * (s[0] / 2 - 0.07), s[1] / 2, z * (s[2] / 2 - 0.07)], [0.08, s[1], 0.08], nuance(c, 0.74), "bois", undefined, M);
}
/** Caisse retournée : siège ou table. */
export function caisse(L: ListeO, M: M4, s: V3, nom: string | false = "caisse", c = "#D8A05A"): void { bx(L, [0, s[1] / 2, 0], [s[0] - 0.06, s[1], s[2] - 0.06], nuance(c, 0.7), "bois", undefined, M, undefined, nom); for (let i = 0; i < 3; i++) for (const z of [-1, 1]) bn(L, [0, s[1] * (0.18 + i * 0.32), z * (s[2] / 2 - 0.02)], [s[0], s[1] * 0.25, 0.05], c, "bois", undefined, M); for (let i = 0; i < 4; i++) bn(L, [(-0.375 + i * 0.25) * s[0], s[1] - 0.005, 0], [s[0] * 0.22, 0.05, s[2]], nuance(c, 1.08), "bois", undefined, M); }

// ------------------------------------------------------------------ Mamie et le marché en laisse
/** Sac à roulettes à carreaux ; `M` au sol, `roule` = angle des roues ; la poignée est à ~1,25 u, penchée vers −z… */
export function sacRoulettes(L: ListeO, M: M4, roule: number, penche = 0.42): V3 {
  for (const s of [-1, 1]) { cn(L, [s * 0.27, 0.13, 0], [0.26, 0.07, 0.26], "#22222A", "mat", [0, 0, PI / 2], M); bn(L, [s * 0.31, 0.13, 0], [0.02, 0.2, 0.05], "#D8DEE8", "metal", [roule, 0, 0], M); } const B = tr(M, [0, 0.14, 0], [penche, 0, 0]);
  bn(L, [0, 0.46, 0.1], [0.56, 0.74, 0.38], "#E0304A", "tissu", undefined, B); for (let i = 0; i < 2; i++) { bn(L, [-0.13 + i * 0.26, 0.46, 0.1], [0.07, 0.75, 0.39], "#FFF0D8", "tissu", undefined, B); bn(L, [0, 0.3 + i * 0.3, 0.1], [0.57, 0.07, 0.391], "#2E4AB8", "tissu", undefined, B); } bn(L, [0, 0.87, 0.12], [0.6, 0.1, 0.42], "#A81E34", "tissu", undefined, B);
  for (const s of [-1, 1]) tube(L, pt(B, [s * 0.2, 0.05, -0.12]), pt(B, [s * 0.2, 1.26, -0.12]), 0.045, "#D8DEE8", "metal"); bn(L, [0, 1.28, -0.12], [0.46, 0.07, 0.07], "#22222A", "cuir", undefined, B); return pt(B, [0, 1.28, -0.12]);
}
/** Ficelle qui ondule entre deux points. */
export function ficelle(L: ListeO, a: V3, b: V3, creux: number, T: number, ep = 0.05, n = 9, c1 = "#F2E2B8", c2 = c1): void { let q: V3 = a; for (let i = 1; i <= n; i++) { const u = i / n, p = m3(a, b, u); p[1] -= creux * 4 * u * (1 - u); p[1] += 0.03 * Math.sin(T * 9 + i * 1.4) * Math.sin(PI * u); tube(L, q, p, ep, i % 2 ? c1 : c2, "laine"); q = p; } }
/** Plateau à roulettes sous chaque chose tirée. */
export const plateau = (L: ListeO, M: M4, l: number, p: number, roule: number): void => { bn(L, [0, 0.24, 0], [l, 0.12, p], "#A8602A", "bois", undefined, M); for (const x of [-1, 1]) for (const z of [-1, 1]) { cn(L, [x * (l / 2 - 0.1), 0.16, z * (p / 2 - 0.25)], [0.32, 0.12, 0.32], "#22222A", "mat", [0, 0, PI / 2], M); bn(L, [x * (l / 2 - 0.03), 0.16, z * (p / 2 - 0.25)], [0.02, 0.26, 0.06], "#FFD84A", "metal", [roule, 0, 0], M); } };
/** Manège : plateau, toit pointu rayé, quatre chevaux qui montent et descendent. */
export function manege(L: ListeO, M0: M4, T: number): void {
  const M = tr(M0, [0, 0.3, 0], [0, T * 1.2, 0]); cn(L, [0, 0.12, 0], [4.0, 0.24, 4.0], "#F2C84A", "bois", undefined, M); cn(L, [0, 0.0, 0], [4.2, 0.14, 4.2], "#C8283A", "bois", undefined, M); cn(L, [0, 1.8, 0], [0.7, 3.4, 0.7], "#FFF0D8", "lisse", undefined, M); for (let i = 0; i < 8; i++) { const a = (i * PI) / 4; bn(L, [0.36 * Math.sin(a), 1.8, 0.36 * Math.cos(a)], [0.12, 3.3, 0.05], i % 2 ? "#E8485A" : "#2E9AD8", "lisse", [0, a, 0], M); }
  for (let k = 0; k < 6; k++) cn(L, [0, 3.55 + k * 0.24, 0], [4.3 - k * 0.7, 0.26, 4.3 - k * 0.7], k % 2 ? "#FFF4E0" : "#E0304A", "tissu", undefined, M); so(L, [0, 5.05, 0], [0.34, 0.34, 0.34], "#FFD84A", "lum", undefined, M, 1.0); for (let i = 0; i < 12; i++) { const a = (i * PI) / 6; so(L, [2.12 * Math.sin(a), 3.4, 2.12 * Math.cos(a)], [0.18, 0.18, 0.18], "#FFF2B0", "lum", undefined, M, 1.1); }
  for (let i = 0; i < 4; i++) { const a = (i * PI) / 2, y = 1.15 + 0.22 * Math.sin(T * 5 + i * 1.6), c = ["#FFFFFF", "#7AC8F0", "#FFB0C8", "#C8E87A"][i], H = tr(M, [1.45 * Math.sin(a), y, 1.45 * Math.cos(a)], [0, a + PI / 2, 0]); tube(L, pt(M, [1.45 * Math.sin(a), 0.2, 1.45 * Math.cos(a)]), pt(M, [1.45 * Math.sin(a), 3.4, 1.45 * Math.cos(a)]), 0.07, "#F2C84A", "metal"); bn(L, [0, 0, 0], [0.32, 0.36, 0.95], c, "lisse", undefined, H); bn(L, [0, 0.36, 0.48], [0.24, 0.6, 0.26], c, "lisse", [0.5, 0, 0], H); bn(L, [0, 0.62, 0.74], [0.22, 0.24, 0.42], c, "lisse", [0.2, 0, 0], H); bn(L, [0, 0.2, 0], [0.36, 0.08, 0.36], "#E0304A", "cuir", undefined, H); for (const x of [-1, 1]) for (const z of [-1, 1]) bn(L, [x * 0.11, -0.34, z * 0.34], [0.09, 0.42, 0.1], c, "lisse", [z * 0.5, 0, 0], H); }
}
/** Une vache, qui mâche. */
export function vache(L: ListeO, M: M4, T: number, pas = 0): void {
  const B = "#FFFFFF", N = "#2A2228"; bn(L, [0, 1.2, 0], [0.95, 0.95, 1.9], B, "mat", undefined, M); for (const [x, y, z, a, b] of [[0.481, 1.35, 0.3, 0.55, 0.6], [0.481, 1.1, -0.5, 0.4, 0.5], [-0.481, 1.3, -0.1, 0.6, 0.7], [-0.481, 1.2, 0.7, 0.35, 0.3]]) bn(L, [x, y, z], [0.012, a, b], N, "mat", undefined, M); bn(L, [0.1, 1.682, 0.25], [0.6, 0.012, 0.7], N, "mat", undefined, M); bn(L, [0, 0.72, -0.35], [0.42, 0.24, 0.46], "#FFB8C4", "peau", undefined, M);
  for (const [x, z, s] of [[-0.3, 0.7, 1], [0.3, 0.7, -1], [-0.3, -0.7, -1], [0.3, -0.7, 1]]) { const J = tr(M, [x, 0.8, z], [0.3 * s * Math.sin(pas), 0, 0]); bn(L, [0, -0.36, 0], [0.26, 0.74, 0.26], B, "mat", undefined, J); bn(L, [0, -0.72, 0.02], [0.28, 0.14, 0.3], N, "mat", undefined, J); }
  const H = tr(M, [0, 1.75, 1.15], [0.12 + 0.05 * Math.sin(T * 3), 0.12 * Math.sin(T * 1.3), 0], 1, "YXZ"); bn(L, [0, 0, 0], [0.62, 0.62, 0.62], B, "mat", undefined, H); bn(L, [0.2, 0.08, 0.02], [0.24, 0.48, 0.64], N, "mat", undefined, H); const m = 0.04 * Math.sin(T * 7); bn(L, [m, -0.22, 0.36], [0.52, 0.32, 0.26], "#FFB8C4", "peau", undefined, H); for (const s of [-1, 1]) { bn(L, [s * 0.12 + m, -0.2, 0.5], [0.08, 0.07, 0.02], "#8A4A5A", "mat", undefined, H); so(L, [s * 0.17, 0.1, 0.32], [0.17, 0.2, 0.08], "#FFFFFF", "lisse", undefined, H); so(L, [s * 0.17, 0.09, 0.36], [0.09, 0.11, 0.05], "#1A1418", "lisse", undefined, H); bn(L, [s * 0.44, 0.16, -0.05], [0.32, 0.16, 0.1], s > 0 ? N : B, "mat", [0, 0, -s * 0.3], H); tube(L, pt(H, [s * 0.2, 0.3, 0]), pt(H, [s * 0.32, 0.52, 0.04]), 0.09, "#F2E0B8", "lisse"); }
  bn(L, [0, 1.5, 0.86], [0.7, 0.12, 0.6], "#E0304A", "cuir", [0.7, 0, 0], M); so(L, [0, 1.12, 1.06], [0.24, 0.26, 0.22], "#F2C030", "metal", undefined, M);
}
/** Le camion de Bruno (avant vers +z) : cabine rouge, plateau bâché, enseigne. */
export function camion(L: ListeO, M: M4, roue = 0, coffre = 0): void {
  const c = "#E0304A"; bn(L, [0, 1.05, 1.75], [2.2, 1.3, 1.5], c, "lisse", undefined, M); bn(L, [0, 2.1, 1.5], [2.1, 0.95, 1.05], c, "lisse", undefined, M); bn(L, [0, 2.12, 2.04], [1.85, 0.72, 0.05], "#BFE8FA", "lisse", undefined, M); bn(L, [0, 1.15, 2.52], [1.5, 0.5, 0.05], "#FFF4E0", "lisse", undefined, M); for (let i = 0; i < 4; i++) bn(L, [0, 1.0 + i * 0.1, 2.55], [1.4, 0.03, 0.03], "#A8B0BC", "metal", undefined, M); for (const s of [-1, 1]) { so(L, [s * 0.88, 1.15, 2.52], [0.34, 0.34, 0.14], "#FFF6D8", "lisse", undefined, M); bn(L, [s * 1.12, 2.1, 1.5], [0.02, 0.6, 0.7], "#BFE8FA", "lisse", undefined, M); } bn(L, [0, 0.56, 2.56], [2.3, 0.22, 0.2], "#E8ECF2", "metal", undefined, M);
  bn(L, [0, 0.75, -0.9], [2.3, 0.3, 3.9], "#8A929E", "metal", undefined, M); for (const s of [-1, 1]) bn(L, [s * 1.12, 1.85, -0.9], [0.06, 1.95, 3.8], "#FFF4E0", "tissu", undefined, M); bn(L, [0, 2.86, -0.9], [2.36, 0.12, 3.9], "#2EA85A", "tissu", undefined, M); bn(L, [0, 1.85, -2.8], [2.24, 1.95, 0.06], "#FFF4E0", "tissu", undefined, M); for (const s of [-1, 1]) pq(L, [s * 1.155, 1.95, -0.9], [3.2, 0.95], texEnseigne("CHEZ BRUNO", "#2EA85A", "#FFF4DC", 0.3), { M, r: [0, s * PI / 2, 0], rug: 0.7 }); for (const s of [-1, 1]) for (const z of [1.65, -2.0]) { cn(L, [s * 1.02, 0.46, z], [0.92, 0.34, 0.92], "#1E1E26", "mat", [0, 0, PI / 2], M); cn(L, [s * 1.2, 0.46, z], [0.5, 0.03, 0.5], "#FFD84A", "metal", [0, 0, PI / 2], M); bn(L, [s * 1.215, 0.46, z], [0.02, 0.46, 0.09], "#C8901E", "metal", [roue, 0, 0], M); } void coffre;
}
/** Le bolide de Yanis : un cageot sur quatre roulettes, volant de salade. Renvoie l'attache avant. */
export function bolide(L: ListeO, M: M4, roule: number, T: number): V3 {
  cageot(L, tr(M, [0, 0.3, 0]), [1.36, 0.62, 1.9]); for (const x of [-1, 1]) for (const z of [-1, 1]) { cn(L, [x * 0.76, 0.27, z * 0.66], [0.54, 0.14, 0.54], "#22222A", "mat", [0, 0, PI / 2], M); cn(L, [x * 0.84, 0.27, z * 0.66], [0.3, 0.03, 0.3], "#FFD84A", "metal", [0, 0, PI / 2], M); bn(L, [x * 0.86, 0.27, z * 0.66], [0.02, 0.28, 0.07], "#C8901E", "metal", [roule, 0, 0], M); }
  for (let i = 0; i < 26; i++) { const a = alea(i * 3), b = alea(i * 7); pomme(L, [(a - 0.5) * 1.1, 0.52 + 0.24 * alea(i * 5), -0.78 + 0.46 * b], 0.25, [0, i, 0], M, i, i % 2 === 0); } for (let i = 0; i < 3; i++) so(L, [-0.42 + i * 0.42, 0.98 + 0.05 * Math.sin(T * 9 + i), -0.6], [0.42, 0.38, 0.42], ["#FF8A1E", "#7AC84A", "#FFE21E"][i], "laine", undefined, M); return pt(M, [0, 0.62, 0.96]);
}
/** Aspirateur traîneau rouge et sa brosse ; `a` = main haute, `s` = point au sol de la brosse. */
export function aspirateur(L: ListeO, M: M4, a: V3, s: V3, T: number): void { bn(L, [0, 0.32, 0], [0.62, 0.42, 0.86], "#E0304A", "lisse", undefined, M); so(L, [0, 0.52, 0.1], [0.6, 0.34, 0.66], "#F04A5E", "lisse", undefined, M); so(L, [0.0, 0.42, 0.44], [0.3, 0.24, 0.12], "#22222A", "lisse", undefined, M); for (const x of [-1, 1]) cn(L, [x * 0.34, 0.2, -0.22], [0.4, 0.1, 0.4], "#22222A", "mat", [0, 0, PI / 2], M); tube(L, s, a, 0.085, "#D8DEE8", "metal"); bn(L, [s[0], 0.08, s[2] + 0.02], [0.66, 0.13, 0.3], "#22222A", "lisse"); const o = pt(M, [0, 0.5, 0.42]); let q = o; for (let i = 1; i <= 10; i++) { const u = i / 10, p = m3(o, a, u); p[1] += 0.5 * Math.sin(PI * u) + 0.03 * Math.sin(T * 20 + i); tube(L, q, p, 0.11, i % 2 ? "#3A3A46" : "#5A5A68", "lisse"); q = p; } }
/** Tricot rouge à pommes entre deux aiguilles ; `T` anime les pointes. */
export function tricot(L: ListeO, a: V3, b: V3, T: number): void { const c = m3(a, b, 0.5), k = 0.05 * Math.sin(T * 13); for (const [p, s] of [[a, 1], [b, -1]] as Array<[V3, number]>) { tube(L, [p[0], p[1] - 0.05, p[2]], [c[0] + s * 0.18, c[1] + 0.34 + s * k, c[2] + 0.14], 0.03, "#F2C84A", "metal"); so(L, [p[0], p[1] - 0.07, p[2]], [0.07, 0.07, 0.07], "#F2C84A", "metal"); } for (let i = 0; i < 6; i++) bn(L, [c[0], c[1] - 0.02 - i * 0.105, c[2] + 0.1 + 0.02 * Math.sin(T * 3 + i)], [0.6, 0.108, 0.05], i % 2 ? "#FFF0D8" : "#8A2EC8", "laine"); }
/** Pendule de salon : cadran, balancier. `on` = secondes (l'aiguille saute à chaque tic). */
export function pendule(L: ListeO, M: M4, T: number, tic: number): void { bn(L, [0, 0, -0.06], [0.98, 2.1, 0.22], "#8A4A2A", "bois", undefined, M); bn(L, [0, 1.12, -0.04], [1.14, 0.2, 0.3], "#6A3420", "bois", undefined, M); bn(L, [0, -0.52, 0.06], [0.66, 0.86, 0.02], "#3A1E14", "bois", undefined, M); pq(L, [0, 0.5, 0.075], [0.84, 0.84], texCadran(), { M, alpha: true, rug: 0.5 }); const n = Math.floor(tic), u = Math.min(1, (tic - n) / 0.12), a = ((n - 1 + lisse(u) * (1 + 0.12 * Math.sin(u * 9))) * PI) / 6; for (const [an, l, e] of [[a, 0.33, 0.035], [a / 12 + 2.2, 0.2, 0.055]]) bn(L, [Math.sin(an) * l / 2, 0.5 + Math.cos(an) * l / 2, 0.095], [e, l, 0.02], "#2A1A14", "metal", [0, 0, -an], M); so(L, [0, 0.5, 0.1], [0.08, 0.08, 0.05], "#C8901E", "metal", undefined, M); const b = 0.34 * Math.sin(tic * PI); tube(L, pt(M, [0, -0.12, 0.1]), pt(M, [Math.sin(b) * 0.62, -0.12 - Math.cos(b) * 0.62, 0.1]), 0.03, "#F2C84A", "metal"); cn(L, [Math.sin(b) * 0.66, -0.12 - Math.cos(b) * 0.66, 0.1], [0.26, 0.05, 0.26], "#FFD84A", "metal", [PI / 2, 0, 0], M); void T; }
void k01; void ({} as THREE.Texture);

/** « Compliments » — objets : crâne de Dédé, machine à vérifier les compliments, pains, mouche, porte-compliments, lunettes papillon, étole, sac, limousine-caddie, carton de Kévin. PUR. */
import { PI, alea, mel, pt, tr, type M4, type V3 } from "../fleurs/poses";
import { bx, cy, pq, sp, tube, type Fam, type ListeO } from "../atelier/dessin";
import type { squelette } from "../physique/mouvement";
import { JAUNE, texCompteur, texEnseigne, texEtiquette, texFausseFenetre, texNote, texPrix, texVoyant } from "./toile";
import { nuance } from "../atelier/decors";

export type SqP = ReturnType<typeof squelette>;
/** Ellipsoïde qui ne compte jamais pour la physique (pains, décor mou). */
export const so = (L: ListeO, p: V3, s: V3, c: string, k: Fam = "mat", r?: V3, M: M4 | null = null, lum?: number): void => void L.s.push({ m: tr(M, p, r, s), c, k, lum, nom: false });

// ------------------------------------------------------------------ Le crâne
export const CRANE_C: V3 = [0, 0.98, -0.02];
export const CRANE_R: V3 = [0.62, 0.54, 0.59];
const PEAU_D = "#F0B08A";
export function crane(L: ListeO, sq: SqP): void {
  const H = sq.tete;
  sp(L, CRANE_C, [CRANE_R[0] * 2, CRANE_R[1] * 2, CRANE_R[2] * 2], PEAU_D, "lisse", undefined, H);
  // éclats de lumière : petites calottes qui affleurent
  for (const [n, r, e] of [[[-0.55, 0.62, 0.56], 0.2, 0.014], [[-0.36, 0.83, 0.42], 0.08, 0.008], [[0.62, 0.42, 0.66], 0.1, 0.007]] as Array<[V3, number, number]>) {
    const l = Math.hypot(...n), u: V3 = [n[0] / l, n[1] / l, n[2] / l], R = r - e;
    sp(L, [CRANE_C[0] + u[0] * (CRANE_R[0] - R), CRANE_C[1] + u[1] * (CRANE_R[1] - R), CRANE_C[2] + u[2] * (CRANE_R[2] - R)], [2 * r, 2 * r, 2 * r], "#FFFFFF", "lum", undefined, H, 1.0);
  }
  for (const s of [-1, 1]) for (let i = 0; i < 2; i++) sp(L, [s * 0.425, 0.24 + i * 0.09, -0.18], [0.07, 0.13, 0.26], "#4A2A1A", "laine", undefined, H); // une touffe derrière chaque oreille
}
/** Point du crâne (azimut `a`, hauteur `b`, écart `e`) dans le monde. */
export const surCrane = (sq: SqP, a: number, b: number, e = 0): V3 => pt(sq.tete, [CRANE_C[0] + (CRANE_R[0] + e) * Math.cos(b) * Math.sin(a), CRANE_C[1] + (CRANE_R[1] + e) * Math.sin(b), CRANE_C[2] + (CRANE_R[2] + e) * Math.cos(b) * Math.cos(a)]);
export function mouche(L: ListeO, M: M4, T: number): void {
  sp(L, [0, 0.05, -0.03], [0.075, 0.07, 0.12], "#22242E", "lisse", undefined, M); sp(L, [0, 0.06, 0.05], [0.07, 0.065, 0.06], "#2E3240", "lisse", undefined, M);
  for (const s of [-1, 1]) { sp(L, [s * 0.028, 0.075, 0.068], [0.042, 0.046, 0.034], "#D8322E", "lisse", undefined, M); const w = 0.5 + 0.5 * Math.sin(T * 70 + s); bx(L, [s * 0.07, 0.1 + 0.03 * w, -0.05], [0.085, 0.006, 0.12], "#EAF8FF", "verre", [0, s * 0.5, s * (0.3 + 0.6 * w)], M, undefined, false); for (let i = 0; i < 3; i++) tube(L, pt(M, [s * 0.03, 0.03, -0.03 + i * 0.035]), pt(M, [s * (0.085 + 0.02 * Math.sin(T * 40 + i * 2)), 0, -0.05 + i * 0.05]), 0.009, "#22242E"); }
}

// ------------------------------------------------------------------ La machine à vérifier les compliments
export type VieMachine = { v: 0 | 1 | 2; T: number; n?: string; gyro?: number; tremble?: number; sans?: boolean };
/** Posée comme une caisse : origine au milieu du dessous ; l'avant (+z) regarde les clients, l'arrière montre la même chose à Dédé. */
export function machine(L: ListeO, M0: M4, o: VieMachine): void {
  const k = o.tremble ?? 0, T = o.T, M = tr(M0, [0.02 * k * Math.sin(T * 71), 0.03 * k * Math.abs(Math.sin(T * 47)), 0.015 * k * Math.sin(T * 59)], [0, 0, 0.055 * k * Math.sin(T * 63)]);
  bx(L, [0, 0.05, 0], [0.98, 0.1, 0.7], "#8A1622", "lisse", undefined, M, undefined, "machine"); bx(L, [0, 0.34, 0], [0.86, 0.52, 0.56], "#D8283A", "lisse", undefined, M, undefined, "machine"); bx(L, [0, 0.62, 0], [0.92, 0.06, 0.62], "#F2C84A", "metal", undefined, M, undefined, false);
  bx(L, [0, 0.72, 0], [0.18, 0.2, 0.16], "#C8A040", "metal", undefined, M, undefined, false);
  // grand voyant à deux faces
  bx(L, [0, 1.03, 0], [1.0, 0.56, 0.14], "#2A2030", "lisse", undefined, M, undefined, "machine");
  for (const s of [1, -1]) {
    pq(L, [0, 1.03, s * 0.075], [0.92, 0.48], texVoyant(o.v), { M, r: [0, s > 0 ? 0 : PI, 0], lum: o.v ? 1.0 : 0.7 });
    bx(L, [0, 0.45, s * 0.285], [0.62, 0.2, 0.02], "#14141C", "lisse", undefined, M, undefined, false); pq(L, [0, 0.45, s * 0.3], [0.58, 0.17], texCompteur(o.n ?? "000 214"), { M, r: [0, s > 0 ? 0 : PI, 0], lum: 0.75 });
    for (let i = 0; i < 5; i++) cy(L, [-0.28 + i * 0.14, 0.24, s * 0.3], [0.085, 0.05, 0.085], ["#FFF4DC", "#4AC0E0", "#FFF4DC", "#FFC81E", "#FFF4DC"][i], "lisse", [PI / 2, 0, 0], M, undefined, false);
  }
  // les deux lampes, le gyrophare
  for (const s of [-1, 1]) { const on = s < 0 ? o.v === 1 : o.v === 2; cy(L, [s * 0.3, 1.33, 0], [0.24, 0.05, 0.24], "#C8A040", "metal", undefined, M, undefined, false); sp(L, [s * 0.3, 1.39, 0], [0.23, 0.26, 0.23], s < 0 ? (on ? "#4AFF7A" : "#1A6A3A") : on ? "#FF4A3A" : "#7A1A1E", on ? "lum" : "lisse", undefined, M, 1.7); }
  if (o.v === 2 && !o.sans) for (const s of [0, PI]) { const a = T * 9 + s; bx(L, [0.3 + 0.1 * Math.sin(a), 1.4, 0.1 * Math.cos(a)], [0.05, 0.1, 0.05], "#FFFFFF", "lum", [0, a, 0], M, 2.4, false); }
  // le pavillon qui écoute (vers le client) et la manivelle
  for (let i = 0; i < 5; i++) cy(L, [-0.56 - 0.03 * i, 0.5 + 0.055 * i, 0.1 + 0.075 * i], [0.08 + 0.075 * i, 0.09, 0.08 + 0.075 * i], i % 2 ? "#F2C84A" : "#E0B03A", "metal", [1.05, 0, 0.3], M, undefined, false);
  sp(L, [-0.71, 0.75, 0.44], [0.27, 0.27, 0.1], "#5A3A14", "lisse", [-0.5, -0.3, 0], M);
  cy(L, [0.47, 0.34, 0], [0.09, 0.1, 0.09], "#C8A040", "metal", [0, 0, PI / 2], M, undefined, false); bx(L, [0.53, 0.44, 0.06], [0.04, 0.26, 0.05], "#C8A040", "metal", [0.6, 0, 0], M, undefined, false); sp(L, [0.56, 0.54, 0.13], [0.11, 0.11, 0.11], "#2A2030", "lisse", undefined, M);
  // la goulotte à monnaie (côté clients, à gauche)
  bx(L, [-0.36, 0.13, 0.35], [0.2, 0.05, 0.2], "#C8A040", "metal", [0.35, 0, 0], M, undefined, false);
}
export function piece(L: ListeO, M: M4, r = 0.075): void { cy(L, [0, 0, 0], [2 * r, 0.026, 2 * r], "#F2B632", "metal", [PI / 2, 0, 0], M, undefined, false); cy(L, [0, 0, 0], [1.5 * r, 0.032, 1.5 * r], "#FFD86A", "metal", [PI / 2, 0, 0], M, undefined, false); }

// ------------------------------------------------------------------ Les pains (toutes les pièces : traversables)
const CROUTES = ["#D9923C", "#C97E2E", "#E0A24C", "#CE8834"];
export function baguette(L: ListeO, M: M4, g = 0, fin = true): void {
  const c = CROUTES[Math.floor(alea(g) * 4)]; so(L, [0, 0, 0], [0.19, 0.17, 1.15], c, "papier", undefined, M);
  if (fin) for (let i = 0; i < 4; i++) so(L, [0, 0.066 - 0.012 * Math.abs(i - 1.5), -0.33 + i * 0.22], [0.085, 0.045, 0.19], "#F6D79A", "papier", [0, 0.55, 0], M);
}
export function croissant(L: ListeO, M: M4, g = 0): void {
  const c = ["#D98A34", "#E09A44", "#C87A2A"][Math.floor(alea(g) * 3)];
  for (let i = -2; i <= 2; i++) { const a = i * 0.5, e = 1 - 0.17 * Math.abs(i); so(L, [0.24 * Math.sin(a), 0, 0.24 * Math.cos(a) - 0.2], [0.17 * e, 0.2 * e, 0.24 * e], i % 2 ? nuance(c, 0.88) : c, "lisse", [0, a, 0], M); }
}
export function chouquette(L: ListeO, M: M4, g = 0): void { so(L, [0, 0, 0], [0.27, 0.23, 0.27], "#DE9A48", "papier", undefined, M); for (let i = 0; i < 5; i++) { const a = i * 1.26 + g, r = i ? 0.075 : 0; bx(L, [r * Math.cos(a), 0.108 - r * 0.25, r * Math.sin(a)], [0.032, 0.03, 0.032], "#FFFFFF", "mat", [0, a, 0], M, undefined, false); } }
export function brioche(L: ListeO, M: M4): void { so(L, [0, 0, 0], [0.46, 0.34, 0.46], "#C97A2A", "lisse", undefined, M); so(L, [0, 0.18, 0], [0.24, 0.22, 0.24], "#DE9440", "lisse", undefined, M); }
/** n'importe quel pain, choisi par la graine */
export function pain(L: ListeO, M: M4, g: number, fin = true): void { const x = alea(g * 1.7 + 3); if (x < 0.6) baguette(L, M, g, fin); else if (x < 0.8) croissant(L, M, g); else if (x < 0.94) chouquette(L, M, g); else brioche(L, M); }

// ------------------------------------------------------------------ Accessoires
/** Cœur lumineux : un compliment, un vrai. */
export function compliment(L: ListeO, M: M4, r: number, lum = 1.4, c = "#FF3F6E"): void { for (const s of [-1, 1]) so(L, [s * r * 0.44, r * 0.3, 0], [r * 1.12, r * 1.12, r * 0.7], c, "lum", undefined, M, lum); bx(L, [0, -r * 0.13, 0], [r * 1.03, r * 1.03, r * 0.62], c, "lum", [0, 0, PI / 4], M, lum, false); }
/** Porte-compliments à fermoir : ouvert de `o` (0..1), vide. */
export function porteCompliments(L: ListeO, M: M4, o: number): void {
  for (const s of [-1, 1]) { const N = tr(M, [0, 0, 0], [s * 0.55 * o, 0, 0]); sp(L, [0, 0.14, s * 0.045], [0.52, 0.36, 0.13], "#E0486A", "cuir", undefined, N); bx(L, [0, 0.3, s * 0.03], [0.46, 0.05, 0.05], "#F2C84A", "metal", undefined, N, undefined, false); sp(L, [s * 0.05, 0.36, s * 0.03], [0.09, 0.09, 0.09], "#F2C84A", "metal", undefined, N); }
}
export function mite(L: ListeO, p: V3, T: number, e = 1): void { const M = tr(null, p, [0.4, T * 2.2, 0.3 * Math.sin(T * 5)], e), w = Math.sin(T * 30); sp(L, [0, 0, 0], [0.05, 0.05, 0.14], "#A89078", "laine", undefined, M); for (const s of [-1, 1]) bx(L, [s * 0.09, 0.02, 0], [0.17, 0.012, 0.14], "#D8C4A4", "papier", [0, s * 0.3, s * (0.3 + 0.8 * w)], M, undefined, false); }
/** Lunettes papillon (claires ou de soleil), posées sur le visage ; `dy` : relevées ou en route vers le nez. */
export function papillon(L: ListeO, sq: SqP, noires: boolean, dy = 0, dz = 0): void {
  const M = tr(sq.tete, [0, 0.445 + dy, 0.425 + dz]), c = noires ? "#1A1420" : "#18C0C8";
  for (const s of [-1, 1]) {
    const N = tr(M, [s * 0.165, 0, 0.02], [0, 0, s * 0.13]);
    if (noires) { bx(L, [0, 0, 0.012], [0.27, 0.2, 0.03], "#241A30", "lisse", undefined, N, undefined, false); bx(L, [-s * 0.05, 0.04, 0.03], [0.09, 0.03, 0.006], "#FFFFFF", "lum", [0, 0, 0.5], N, 0.8, false); }
    for (const q of [-1, 1]) { bx(L, [0, q * 0.115, 0.012], [0.31, 0.045, 0.05], c, "lisse", undefined, N, undefined, false); bx(L, [q * 0.145, 0, 0.012], [0.045, 0.24, 0.05], c, "lisse", undefined, N, undefined, false); }
    bx(L, [s * 0.19, 0.15, 0.012], [0.17, 0.07, 0.05], c, "lisse", [0, 0, s * 0.75], N, undefined, false); sp(L, [s * 0.2, 0.17, 0.045], [0.05, 0.05, 0.03], "#FFE88A", "metal", undefined, N);
    bx(L, [s * 0.33, 0.04, -0.17], [0.03, 0.04, 0.4], c, "lisse", undefined, M, undefined, false);
  }
  bx(L, [0, 0.03, 0.03], [0.08, 0.035, 0.04], c, "lisse", undefined, M, undefined, false);
}
export function etole(L: ListeO, sq: SqP, T: number): void {
  for (let i = 0; i < 17; i++) { const u = i / 16, a = mel(-2.35, 2.35, u), x = 0.66 * Math.sin(a), z = -0.3 * Math.cos(a) + 0.02, bas = Math.max(0, Math.abs(a) - 1.5); sp(L, [x * (1 - 0.35 * bas), 0.93 - 0.42 * bas + 0.012 * Math.sin(T * 3 + i), z + 0.09 * bas], [0.33, 0.29, 0.31], i % 2 ? "#FFE6F0" : "#F6CFE0", "laine", undefined, sq.torse); }
}
/** L'immense sac à compliments, bourré à craquer. */
export function sac(L: ListeO, M: M4, T: number): void {
  bx(L, [0, 0.42, 0], [1.02, 0.78, 0.46], "#F2B632", "cuir", undefined, M, undefined, false); bx(L, [0, 0.8, 0], [1.06, 0.07, 0.5], "#FFE48A", "metal", undefined, M, undefined, false); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) bx(L, [-0.36 + i * 0.24, 0.42, s * 0.235], [0.015, 0.76, 0.01], "#C88A1E", "cuir", [0, 0, 0.35], M, undefined, false);
  pq(L, [0, 0.45, 0.245], [0.86, 0.258], texEtiquette("COMPLIMENTS", "#E8288A", "#FFFFFF", 0.3, false), { M });
  for (const s of [-1, 1]) tube(L, pt(M, [s * 0.34, 0.82, 0]), pt(M, [s * 0.12, 1.18, 0]), 0.045, "#FFE48A", "metal"); tube(L, pt(M, [-0.12, 1.18, 0]), pt(M, [0.12, 1.18, 0]), 0.05, "#FFE48A", "metal");
  for (let i = 0; i < 6; i++) compliment(L, tr(M, [-0.36 + i * 0.145, 0.9 + 0.09 * alea(i * 3) + 0.02 * Math.sin(T * 3 + i), -0.08 + 0.16 * (i % 2)], [0, 0, 0.5 * (alea(i) - 0.5)]), 0.1, 1.25, i % 2 ? "#FF7A9A" : "#FFD23A");
}
export function note(L: ListeO, M: M4, n: string, e = 1): void { bx(L, [0, 0, 0], [0.5 * e, 0.344 * e, 0.012], "#FFFFF6", "papier", undefined, M, undefined, false); pq(L, [0, 0, 0.008], [0.5 * e, 0.344 * e], texNote(n), { M }); bx(L, [0, 0.17 * e, 0.014], [0.17 * e, 0.07 * e, 0.006], "#F2D86A", "papier", [0, 0, 0.1], M, undefined, false); }
export const etiquettePrix = (L: ListeO, M: M4, n: string, e = 1): void => { bx(L, [0, 0, -0.006], [0.34 * e, 0.21 * e, 0.01], "#FFFFFF", "papier", undefined, M, undefined, false); pq(L, [0, 0, 0.002], [0.33 * e, 0.2 * e], texPrix(n), { M }); };

// ------------------------------------------------------------------ Le four à roulettes
export function four(L: ListeO, M: M4, T: number, chaud = 1): void {
  bx(L, [0, 1.0, 0], [1.3, 1.62, 0.95], "#9AA6B0", "metal", undefined, M, undefined, "four"); bx(L, [0, 1.84, 0], [1.38, 0.08, 1.02], "#E8EEF2", "metal", undefined, M, undefined, "four"); bx(L, [0, 0.24, 0], [1.36, 0.1, 1.0], "#5A6470", "metal", undefined, M, undefined, "four");
  bx(L, [0, 0.92, 0.485], [1.04, 0.98, 0.04], "#2A2E36", "lisse", undefined, M, undefined, false); bx(L, [0, 0.92, 0.5], [0.9, 0.84, 0.03], "#FF8A2A", "lum", undefined, M, 1.05 + 0.12 * chaud * Math.sin(T * 9), false);
  for (let r = 0; r < 3; r++) { bx(L, [0, 0.62 + r * 0.27, 0.53], [0.9, 0.022, 0.03], "#3A2A20", "metal", undefined, M, undefined, false); for (let i = 0; i < 4; i++) so(L, [-0.32 + i * 0.215, 0.69 + r * 0.27, 0.53], [0.17, 0.12, 0.09], "#8A4A16", "papier", undefined, M); }
  bx(L, [0, 1.5, 0.56], [0.9, 0.06, 0.06], "#F2F4F6", "metal", undefined, M, undefined, false); for (let i = 0; i < 4; i++) cy(L, [-0.42 + i * 0.2, 1.68, 0.5], [0.12, 0.05, 0.12], i ? "#22242C" : "#E6202E", "lisse", [PI / 2, 0, 0], M, undefined, false); sp(L, [0.5, 1.68, 0.49], [0.11, 0.11, 0.06], "#5AFF8A", "lum", undefined, M, 1.4);
  for (const x of [-0.52, 0.52]) for (const z of [-0.36, 0.36]) { cy(L, [x, 0.1, z], [0.2, 0.09, 0.2], "#22242C", "lisse", [0, 0, PI / 2], M, undefined, false); }
  for (const s of [-1, 1]) tube(L, pt(M, [s * 0.46, 1.86, -0.3]), pt(M, [s * 0.46, 2.0, -0.42]), 0.06, "#5A6470", "metal"); tube(L, pt(M, [-0.5, 2.0, -0.44]), pt(M, [0.5, 2.0, -0.44]), 0.07, "#5A6470", "metal");
}

// ------------------------------------------------------------------ La limousine-caddie (l'avant regarde +z, longueur ≈ 6 u)
export const LIMO = { l: 5.9, w: 1.42, sol: 0.62, h: 1.28 };
export function limousine(L: ListeO, M: M4, T: number, tour: number): void {
  const { l, w, sol, h } = LIMO, ch = "#E4ECF4", z0 = -l / 2, z1 = l / 2;
  bx(L, [0, sol - 0.05, 0], [w, 0.1, l], "#B8C4D0", "metal", undefined, M, undefined, "limousine");
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) tube(L, pt(M, [s * w / 2, sol + 0.12 + i * 0.17, z0]), pt(M, [s * w / 2, sol + 0.12 + i * 0.17, z1]), 0.035, ch, "metal");
    tube(L, pt(M, [s * w / 2, h, z0 - 0.05]), pt(M, [s * w / 2, h, z1 + 0.05]), 0.085, "#F2C84A", "metal");
    for (let i = 0; i <= 14; i++) tube(L, pt(M, [s * w / 2, sol, mel(z0, z1, i / 14)]), pt(M, [s * w / 2, h, mel(z0, z1, i / 14)]), 0.028, ch, "metal");
    bx(L, [s * w / 2, sol + 0.02, 0], [0.05, 0.14, l + 0.04], "#1A1A24", "lisse", undefined, M, undefined, false);
    for (const z of [z0 + 0.5, z0 + 1.2, z1 - 1.2, z1 - 0.5]) { const N = tr(M, [s * (w / 2 - 0.02), 0.29, z], [tour, 0, 0]); cy(L, [0, 0, 0], [0.56, 0.2, 0.56], "#1E1E26", "lisse", [0, 0, PI / 2], N, undefined, false); cy(L, [s * 0.09, 0, 0], [0.32, 0.06, 0.32], "#F2C84A", "metal", [0, 0, PI / 2], N, undefined, false); for (let i = 0; i < 3; i++) bx(L, [s * 0.125, 0, 0], [0.02, 0.27, 0.05], "#FFF2C0", "metal", [(i * PI) / 3, 0, 0], N, undefined, false); }
    sp(L, [s * 0.5, sol + 0.22, z1 + 0.09], [0.27, 0.27, 0.14], "#FFF6D0", "lum", undefined, M, 1.25); tube(L, pt(M, [s * 0.62, h, z1]), pt(M, [s * 0.62, h + 0.5, z1]), 0.022, "#F2C84A", "metal"); bx(L, [s * 0.62 - 0.0, h + 0.4, z1 - 0.15], [0.012, 0.19, 0.28], "#E8288A", "tissu", [0, 0.2 * Math.sin(T * 9 + s), 0], M, undefined, false);
  }
  // calandre et plaque
  bx(L, [0, sol + 0.26, z1 + 0.05], [0.62, 0.44, 0.09], "#F4F8FC", "metal", undefined, M, undefined, false); for (let i = 0; i < 7; i++) bx(L, [-0.24 + i * 0.08, sol + 0.26, z1 + 0.105], [0.026, 0.38, 0.03], "#8A98A8", "metal", undefined, M, undefined, false);
  bx(L, [0, sol - 0.1, z1 + 0.08], [w + 0.08, 0.16, 0.14], "#F4F8FC", "metal", undefined, M, undefined, false); pq(L, [0, sol - 0.1, z1 + 0.157], [0.74, 0.13], texEtiquette("ROSE 1", "#FFFDF4", "#22202A", 0.176, false), { M });
  for (const z of [z0, z1]) for (let i = 0; i < 4; i++) tube(L, pt(M, [-w / 2, sol + 0.12 + i * 0.17, z]), pt(M, [w / 2, sol + 0.12 + i * 0.17, z]), 0.035, ch, "metal");
  // poignée du chauffeur
  for (const s of [-1, 1]) tube(L, pt(M, [s * 0.5, h, z0]), pt(M, [s * 0.5, h + 0.32, z0 - 0.42]), 0.06, ch, "metal"); tube(L, pt(M, [-0.62, h + 0.32, z0 - 0.42]), pt(M, [0.62, h + 0.32, z0 - 0.42]), 0.09, "#E8288A", "lisse");
  // la montagne de croissants
  for (let i = 0; i < 118; i++) { const z = mel(z0 + 0.25, z1 - 0.25, alea(i * 3.1)), x = (alea(i * 5.3) - 0.5) * (w - 0.3), b = 1 - Math.abs(x) / w, y = sol + 0.16 + (0.2 + 0.72 * b) * Math.sqrt(alea(i * 7.7)) + 0.3 * b; croissant(L, tr(M, [x, y, z], [0.7 * (alea(i) - 0.5), alea(i * 9) * 6.3, 0.8 * (alea(i * 2) - 0.5)], 1.15), i); }
  bx(L, [0, sol + 0.3, 0], [w - 0.12, 0.6, l - 0.2], "#C07A2C", "papier", undefined, M, undefined, false);
}

// ------------------------------------------------------------------ Le carton de Kévin (ouvert vers +z local)
export const BOITE = { l: 1.95, h: 2.5, p: 1.75, e: 0.06 };
export function cartonKevin(L: ListeO, M: M4, nu = false): void {
  const { l, p, e } = BOITE, h = nu ? 1.12 : BOITE.h, c = "#CE9C62", d = "#B98448", nom = nu ? false : "carton";
  bx(L, [0, e / 2, 0], [l, e, p], d, "papier", undefined, M, undefined, false); bx(L, [0, h / 2, -p / 2], [l, h, e], d, "papier", undefined, M, undefined, nom);
  if (nu) { // emporté par la vague : la boîte, retournée en barque, rabats au vent
    bx(L, [0, h / 2, p / 2], [l, h, e], c, "papier", undefined, M, undefined, false); pq(L, [0, h * 0.5, p / 2 + 0.035], [1.3, 0.5], texEtiquette("BOF", "#CE9C62", "#5A3010", 0.385, false), { M });
    for (const s of [-1, 1]) { bx(L, [s * l / 2, h / 2, 0], [e, h, p], c, "papier", undefined, M, undefined, false); bx(L, [0, 0, 0.18], [l - 0.06, 0.035, 0.36], c, "papier", undefined, tr(M, [0, h, s * p / 2], [0.5, s > 0 ? 0 : PI, 0]), undefined, false); }
    return;
  }
  bx(L, [0, h, 0], [l, e, p], c, "papier", undefined, M, undefined, nom);
  for (const s of [-1, 1]) { bx(L, [s * l / 2, h / 2, 0], [e, h, p], c, "papier", undefined, M, undefined, nom); const N = tr(M, [s * l / 2, h / 2, p / 2], [0, s * -0.62, 0]); bx(L, [s * 0.4, 0, 0], [0.8, h - 0.06, 0.04], c, "papier", undefined, N, undefined, false); if (s > 0) pq(L, [0.4, 0.28, 0.03], [0.62, 0.62], texFausseFenetre(), { M: N, alpha: true }); else { bx(L, [-0.4, 0.45, 0.026], [0.5, 0.07, 0.006], "#E6C890", "lisse", undefined, N, undefined, false); pq(L, [-0.4, 0.12, 0.028], [0.42, 0.3], texEtiquette("7 BIS", "#CE9C62", "#2A2030", 0.7), { M: N }); } }
  { const N = tr(M, [0, h, p / 2], [-0.42, 0, 0]); bx(L, [0, 0, 0.3], [l - 0.04, 0.04, 0.6], c, "papier", undefined, N, undefined, false); bx(L, [0, 0.024, 0.3], [0.16, 0.006, 0.6], "#E6C890", "lisse", undefined, N, undefined, false); }
  bx(L, [0, h + 0.034, 0], [0.18, 0.008, p], "#E6C890", "lisse", undefined, M, undefined, false);
  // paillasson, coussin
  bx(L, [0, 0.19, 0.12], [0.96, 0.26, 0.62], "#C8485A", "tissu", undefined, M, undefined, "coussin");
  if (!nu) { bx(L, [0, 0.03, p / 2 + 0.62], [1.1, 0.06, 0.6], "#7A5230", "laine", undefined, M, undefined, false); pq(L, [0, 0.064, p / 2 + 0.62], [1.0, 0.5], texEtiquette("BOF", "#8A5E38", "#2A1A10", 0.5, false), { M, r: [-PI / 2, 0, 0], rug: 0.95 }); }
}
export function boiteLettres(L: ListeO, M: M4): void {
  cy(L, [0, 0.62, 0], [0.09, 1.24, 0.09], "#8A5A34", "bois", undefined, M, undefined, "poteau"); bx(L, [0, 1.42, 0], [0.62, 0.42, 0.4], "#D0A068", "papier", undefined, M, undefined, "boite"); bx(L, [0, 1.655, 0], [0.68, 0.05, 0.46], "#B98448", "papier", [0.1, 0, 0], M, undefined, false);
  bx(L, [0, 1.53, 0.205], [0.4, 0.035, 0.01], "#1E1610", "mat", undefined, M, undefined, false); pq(L, [0, 1.37, 0.206], [0.52, 0.2], texEtiquette("KÉVIN", "#FFFDF0", "#22202A", 0.385), { M }); bx(L, [0.13, 1.6, 0.2], [0.24, 0.16, 0.012], "#FFFFFF", "papier", [0.2, 0, 0.2], M, undefined, false);
}
/** Un peigne neuf, avec son étiquette (repère : milieu du dos). */
export function peigne(L: ListeO, M: M4): void { bx(L, [0, 0, 0], [0.92, 0.12, 0.05], "#FF7A3A", "lisse", undefined, M, undefined, false); for (let i = 0; i < 12; i++) bx(L, [-0.42 + i * 0.0765, -0.17, 0], [0.04, 0.26, 0.04], "#FF7A3A", "lisse", undefined, M, undefined, false); }
/** Quatre doigts repliés au bout de la main (repère du coude) : avec le pouce, une main se lit toujours comme une main, jamais comme un doigt seul. */
export function doigts(L: ListeO, C: M4, peau: string): void { for (let i = 0; i < 4; i++) bx(L, [-0.123 + i * 0.082, -0.525, 0.03], [0.07, 0.09, 0.27], peau, "peau", undefined, C, undefined, false); }
/** Main qui MONTRE : poing fermé, index à l'horizontale au BORD du poing (côté pouce), tendu vers +z de `M`, trois doigts repliés dessous, pouce couché. */
export function indexPointe(L: ListeO, M: M4, peau: string): void {
  bx(L, [0, 0, 0], [0.33, 0.37, 0.34], peau, "peau", undefined, M, undefined, false); bx(L, [0, 0.125, 0.31], [0.11, 0.105, 0.36], peau, "peau", undefined, M, undefined, false);
  for (let i = 0; i < 3; i++) bx(L, [0, 0.015 - i * 0.088, 0.185], [0.35, 0.074, 0.13], peau, "peau", undefined, M, undefined, false); bx(L, [0.17, 0.09, 0.08], [0.08, 0.1, 0.24], peau, "peau", [0.35, 0, 0], M, undefined, false);
}
/** Main qui COMPTE deux : paume vers +z, index et majeur écartés, annulaire et auriculaire repliés, pouce couché dessus (+x = côté du pouce si `s` = 1). */
export function compteDeux(L: ListeO, M: M4, peau: string, s: 1 | -1 = 1): void {
  bx(L, [0, 0, 0], [0.38, 0.34, 0.26], peau, "peau", undefined, M, undefined, false); for (const k of [0, 1]) bx(L, [s * (0.125 - k * 0.11), 0.31, 0], [0.095, 0.36, 0.11], peau, "peau", [0, 0, s * (k ? 0.17 : -0.2)], M, undefined, false);
  for (const k of [0, 1]) bx(L, [s * (-0.055 - k * 0.095), 0.1, 0.13], [0.085, 0.17, 0.12], peau, "peau", undefined, M, undefined, false); bx(L, [s * 0.02, -0.04, 0.16], [0.27, 0.09, 0.1], peau, "peau", [0, 0, s * -0.25], M, undefined, false);
}
export function saliere(L: ListeO, M: M4): void { cy(L, [0, 0, 0], [0.17, 0.3, 0.17], "#EAF4FA", "verre", undefined, M, undefined, false); cy(L, [0, -0.04, 0], [0.14, 0.19, 0.14], "#FFFFFF", "mat", undefined, M, undefined, false); cy(L, [0, 0.18, 0], [0.19, 0.08, 0.19], "#C8D0D8", "metal", undefined, M, undefined, false); }
export { texEnseigne, JAUNE };

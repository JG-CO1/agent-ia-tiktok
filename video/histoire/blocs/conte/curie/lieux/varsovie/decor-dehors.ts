/** Décors du dehors : la rue de Varsovie sous la neige (crépuscule de 1867, puis la nuit de l'université volante), le quai de gare et son train. PUR. */
import { maison, nuance, repere } from "../../../atelier/decors";
import { B, C, PI, alea, bande, becDeGaz, bx, cy, pq, sp, tr, tube, type ListeO, type M4, type V3 } from "./outils";
import { texPlaque } from "./toile";

const NEIGE = "#BCC9E0", TOIT = "#C4D0E6";
/** Une maison de ville sous la neige, façade en z = `z` vers +z. `lum(i)` : fenêtres allumées. */
function immeuble(L: ListeO, x: number, z: number, l: number, h: number, c: string, et: number, volets: string, lum: (i: number) => number, ry = 0): void {
  const M = repere([x, 0, z], ry); maison(L, M, { l, h, p: 7, c, toit: TOIT, etages: et, volets, lum, porte: "#5A3222" });
  B(L, [0, h + 0.12, 0.28], [l + 0.5, 0.22, 0.6], NEIGE, "neige", undefined, M); const n = Math.max(2, Math.round(l / 2.3)); for (let e = 1; e < et; e++) for (let i = 0; i < n; i++) B(L, [-l / 2 + (l * (i + 0.5)) / n, 1.9 + e * (h / et) - 0.66, 0.16], [1.3, 0.09, 0.26], NEIGE, "neige", undefined, M);
  B(L, [0, 0.12, 0.35], [l, 0.3, 0.7], NEIGE, "neige", [0.35, 0, 0], M); for (let i = 0; i < 5; i++) C(L, [-l / 2 + 0.7 + i * (l / 5), h - 0.12 - 0.1 * alea(i + x), 0.42], [0.05, 0.3 + 0.26 * alea(i * 3 + x), 0.05], "#D8E6F6", "lisse", undefined, M);
}
const FACADES = ["#B98A62", "#A2655A", "#C2A272", "#7E7A94", "#B0745A", "#9A8E7E"], VOLETS = ["#5A4A6A", "#4E5E7A", "#7A3E3A", "#4A3E4E"];
/** Fenêtre de la naissance (étage, au centre de la maison x = −3,5). */
export const NAISSANCE: V3 = [-3.5, 5.5, -6];
export const LAMPES_RUE: V3[] = [[-9.5, 0, -2.7], [-1.0, 0, -2.7], [7.5, 0, -2.7], [16, 0, -2.7]];
export function rue(L: ListeO, nuit: boolean): void {
  bx(L, [0, -0.15, 0], [76, 0.3, 34], nuit ? "#A2B2D2" : NEIGE, "neige", undefined, null, undefined, "sol");
  // traces de patins et de pas, bourrelets de neige au bord du trottoir
  for (const z of [-0.9, 0.35, 1.5]) bande(L, 0.014, z, 70, 0.08, 0.16, nuit ? "#7E8EB4" : "#93A3C2", "neige"); for (let i = 0; i < 34; i++) B(L, [-33 + i * 2 + alea(i), 0.05, -3.0 + 0.2 * alea(i * 3)], [1.7, 0.24 + 0.16 * alea(i * 5), 0.5], NEIGE, "neige", [0, 0.2 * (alea(i) - 0.5), 0]);
  for (let i = 0; i < 6; i++) { const x = -17.5 + i * 7; immeuble(L, x, -6, 6.9, i === 2 ? 7.2 : 7.4 + 2.2 * alea(i * 7), FACADES[i], i === 2 ? 2 : 2 + (i % 2), VOLETS[i % 4], (k) => (i === 2 && k === 4 ? 1 : alea(i * 13 + k * 5) > (nuit ? 0.72 : 0.6) ? 0.55 : 0)); }
  // seconde ligne de toits, clocher à bulbe, au loin
  for (let i = 0; i < 8; i++) { const x = -28 + i * 8, h = 8.5 + 3.5 * alea(i * 11); immeuble(L, x, -19 - 3 * alea(i), 7.4, h, FACADES[(i + 2) % 6], 3, VOLETS[(i + 1) % 4], (k) => (alea(i * 17 + k * 3) > 0.66 ? 0.4 : 0)); }
  bx(L, [9, 9, -30], [3.4, 18, 3.4], "#8E86A0", "pierre", undefined, null, undefined, false); sp(L, [9, 19.4, -30], [4.4, 4.6, 4.4], "#7E9AB8", "metal"); C(L, [9, 22.6, -30], [0.24, 3, 0.24], "#C8B070", "metal"); for (const x of [8.2, 9.8]) B(L, [x, 14, -28.25], [0.7, 1.8, 0.1], "#3A3450", "mat");
  for (const p of LAMPES_RUE) becDeGaz(L, p);
  // bouts de rue fermés, charrette, tonneau, tas de bûches
  for (const s of [-1, 1]) immeuble(L, s * 33, 2, 16, 10, FACADES[s > 0 ? 1 : 3], 3, VOLETS[1], (k) => (k % 3 === 0 ? 0.5 : 0), -s * (PI / 2));
  cy(L, [2.9, 0.55, -5.1], [0.9, 1.1, 0.9], "#6A4A30", "bois", undefined, null, undefined, "tonneau"); C(L, [2.9, 1.14, -5.1], [0.94, 0.12, 0.94], NEIGE, "neige"); for (let i = 0; i < 9; i++) C(L, [5.4 + 0.34 * (i % 4) + 0.17 * Math.floor(i / 4), 0.18 + 0.3 * Math.floor(i / 4), -5.3], [0.32, 1.0, 0.32], "#7A5636", "bois", [PI / 2, 0, 0]); B(L, [6.0, 1.0, -5.3], [1.1, 0.14, 1.0], NEIGE, "neige");
  if (nuit) for (let i = 0; i < 6; i++) immeuble(L, -17.5 + i * 7, 7.5, 6.9, 7.6 + 2 * alea(i * 5), FACADES[(i + 3) % 6], 2 + (i % 2), VOLETS[(i + 2) % 4], (k) => (alea(i * 29 + k * 5) > 0.75 ? 0.5 : 0), PI);
}

// ------------------------------------------------------------------ La gare
/** Wagon de bois : `M` = sol du quai sous le milieu du wagon, flanc côté quai en z = 0 local, l'intérieur vers −z. Fenêtres OUVERTES (vide) : on y voit les gens. */
export const WAGON = { plancher: 0.3, l: 11.6, fen: [-4.2, -1.4, 1.4, 4.2], y: 2.45, h: 1.75, w: 1.7 };
export function wagon(L: ListeO, M: M4, c = "#6E2E30", solide = false): void {
  const { l, fen, y, h, w } = WAGON, nom = solide ? "wagon" : false, P = (p: V3, s: V3, col: string, k: Parameters<typeof bx>[4] = "bois", n: string | false = false) => bx(L, p, s, col, k, undefined, M, undefined, n);
  const bas = y - h / 2, haut = y + h / 2; P([0, (0.2 + bas) / 2, 0], [l, bas - 0.2, 0.14], c, "tole", nom); P([0, (haut + 4.5) / 2, 0], [l, 4.5 - haut, 0.14], nuance(c, 1.12), "tole", nom);
  const X = [-l / 2, ...fen, l / 2]; for (let i = 0; i < X.length - 1; i++) { const a = i ? X[i] + w / 2 : X[0], b = i < X.length - 2 ? X[i + 1] - w / 2 : X[i + 1]; if (b > a) P([(a + b) / 2, y, 0], [b - a, h, 0.14], c, "tole", nom); }
  for (const x of fen) { for (const s of [-1, 1]) P([x + s * (w / 2), y, 0.03], [0.09, h + 0.1, 0.16], "#C8A254", "bois"); for (const s of [-1, 1]) P([x, y + s * (h / 2), 0.03], [w + 0.1, 0.09, 0.18], "#C8A254", "bois"); }
  for (const q of [0.55, bas - 0.22, haut + 0.24]) for (const s of [-1, 1]) P([(s * l) / 4, q, 0.08], [l / 2 + 0.01, 0.06, 0.06], "#D8B062", "metal"); // deux tronçons : jamais de longue lame à cheval sur la caméra
  P([0, 0.12, -1.3], [l, 0.2, 2.6], "#2A2628", "metal"); P([0, 0.26, -1.4], [l - 0.1, 0.08, 2.6], "#6A4A30", "bois");
  P([0, 2.4, -2.75], [l, 4.2, 0.12], "#8E6A4A", "bois"); for (let i = 0; i < 4; i++) { P([fen[i], 1.2, -2.35], [2.1, 1.0, 0.7], "#7A3A34", "cuir"); P([fen[i], 2.1, -2.6], [2.1, 1.2, 0.16], "#8A443C", "cuir"); }
  P([0, 4.62, -1.3], [l + 0.2, 0.26, 3.1], "#3A3436", "tole"); P([0, 4.8, -1.3], [l, 0.16, 2.6], "#B8C4DA", "neige"); for (const s of [-1, 1]) P([s * (l / 2 - 0.02), 2.4, -1.35], [0.12, 4.3, 2.7], c, "tole"); for (const x of [-4.4, -3.0, 3.0, 4.4]) C(L, [x, -0.35, 0.02], [0.95, 0.14, 0.95], "#3A3A40", "metal", [PI / 2, 0, 0], M);
  for (const x of [-2.8, 2.8]) { B(L, [x, 3.75, 0.12], [0.2, 0.3, 0.16], "#FFD488", "lum", undefined, M, 0.9); }
}
export const GARE = { bord: -1.9 };
export function gare(L: ListeO): void {
  bx(L, [0, -0.6, 3], [60, 1.2, 9.8], "#8E8A90", "pave", undefined, null, undefined, "sol"); bande(L, 0.025, GARE.bord + 0.24, 60, 0.08, 0.44, "#B8B2A6", "pierre"); B(L, [0, -1.25, -5.5], [60, 0.3, 9], "#A8B4CC", "neige"); for (const z of [-3.0, -4.6]) bande(L, -0.91, z, 60, 0.14, 0.12, "#5A5A62", "metal"); for (let i = 0; i < 30; i++) B(L, [-29 + i * 2, -1.08, -3.8], [0.5, 0.12, 2.6], "#4A3A30", "bois");
  // marquise : colonnes de fonte, verrière, neige dessus
  for (const x of [-12, -6, 6, 12]) { cy(L, [x, 2.7, 1.9], [0.3, 5.4, 0.3], "#3A4450", "metal", undefined, null, undefined, "colonne"); cy(L, [x, 0.35, 1.9], [0.66, 0.7, 0.66], "#3A4450", "metal", undefined, null, undefined, "colonne"); C(L, [x, 5.2, 1.9], [0.56, 0.3, 0.56], "#4A5664", "metal"); for (const s of [-1, 1]) tube(L, [x, 4.5, 1.9], [x, 5.6, 1.9 + s * 1.5], 0.1, "#3A4450", "metal"); }
  B(L, [0, 5.66, 1.6], [40, 0.16, 6.6], "#4A5664", "sans"); for (let i = 0; i < 20; i++) B(L, [-19 + i * 2, 5.5, 1.6], [0.1, 0.14, 6.6], "#38424E", "sans");
  // fond : bois enneigés et fumées de la ville (vus sous les wagons et au bout du quai)
  for (let i = 0; i < 10; i++) { const x = -34 + i * 7.6, h = 6 + 4 * alea(i * 3); B(L, [x, h / 2 - 1, -26], [5.4, h, 4], ["#5E6688", "#6E7294", "#545C7E"][i % 3], "platre"); B(L, [x, h - 0.9, -26], [5.7, 0.4, 4.3], NEIGE, "neige"); for (let k = 0; k < 4; k++) if (alea(i * 7 + k) > 0.4) B(L, [x - 1.8 + k * 1.2, h * 0.5 - 0.6 + (k % 2) * 1.4, -23.95], [0.5, 0.7, 0.06], "#FFCB7A", "lum", undefined, null, 0.7); }
  // quai : panneau « Varsovie », horloge, chariot à bagages, banc
  B(L, [-3.6, 4.4, 1.0], [2.5, 0.8, 0.1], "#22304A", "bois"); pq(L, [-3.6, 4.4, 1.056], [2.42, 0.756], texPlaque("VARSOVIE"), { rug: 0.6 }); for (const s of [-1, 1]) tube(L, [-3.6 + s, 4.8, 1.0], [-3.6 + s, 5.6, 1.0], 0.05, "#38424E", "metal");
  for (const [x, z] of [[-7.6, 0.6], [8.2, 0.4]]) { bx(L, [x, 0.42, z], [2.0, 0.14, 1.0], "#7A5636", "bois", undefined, null, undefined, "chariot"); for (const s of [-1, 1]) C(L, [x + s * 0.65, 0.22, z + 0.52], [0.44, 0.1, 0.44], "#3A3A40", "metal", [PI / 2, 0, 0]); bx(L, [x - 0.35, 0.86, z], [1.0, 0.7, 0.7], "#6A3E2A", "cuir", undefined, null, undefined, "malle"); bx(L, [x + 0.55, 0.75, z], [0.66, 0.5, 0.6], "#4E5E7A", "cuir", undefined, null, undefined, "malle"); bx(L, [x - 0.3, 1.38, z], [0.7, 0.32, 0.5], "#8A6A42", "cuir", [0, 0.2, 0], null, undefined, "malle"); }
}
/** Valise de cuir : `M` = centre du dessous, face vers +z. `ouv` 0..1 = couvercle ouvert ; `k` = part du nom écrite sur l'étiquette. */
export function valise(L: ListeO, M: M4, ouv = 0, c = "#8A5630"): M4 {
  B(L, [0, 0.2, 0], [1.3, 0.4, 0.84], c, "cuir", undefined, M); if (ouv > 0.02) B(L, [0, 0.395, 0], [1.2, 0.03, 0.74], "#C8A878", "tissu", undefined, M);
  const N = tr(M, [0, 0.4, -0.42], [-1.75 * ouv, 0, 0]); B(L, [0, 0.09, 0.42], [1.32, 0.18, 0.86], nuance(c, 1.1), "cuir", undefined, N); for (const x of [-0.4, 0.4]) { B(L, [x, 0.2, 0.004], [0.12, 0.42, 0.86], "#4A2C1A", "cuir", undefined, M); B(L, [x, 0.09, 0.424], [0.12, 0.19, 0.87], "#4A2C1A", "cuir", undefined, N); B(L, [x, 0.36, 0.44], [0.16, 0.13, 0.04], "#D0A64E", "metal", undefined, M); B(L, [x, 0.06, 0.87], [0.12, 0.12, 0.03], "#D0A64E", "metal", undefined, N); }
  for (const x of [-0.62, 0.62]) for (const z of [-0.38, 0.38]) B(L, [x, 0.06, z], [0.12, 0.13, 0.12], "#4A2C1A", "cuir", undefined, M); return N;
}

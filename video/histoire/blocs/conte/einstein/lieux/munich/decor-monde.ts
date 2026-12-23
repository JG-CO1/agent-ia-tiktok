/** Décors « du monde » du lieu « munich » : Ulm et son clocher en chantier, la classe au cordeau, l'atelier aux dynamos, le quai de gare, la maison d'Italie. PUR. */
import { cadre, etagere, maison, repere, table } from "../../../atelier/decors";
import { B, C, PI, alea, bande, becDeGaz, bx, cy, mel, nuance, piece, pq, pt, sp, tr, tube, type Fam, type ListeO, type M4, type V3 } from "./outils";
import { texArdoise, texBulletin, texEnseigne, texEquation, texLegende, texPlan } from "./toile";

// ------------------------------------------------------------------ 1. Ulm
const FACADES = ["#D8B078", "#C88A62", "#E0C89A", "#B0705A", "#CBB48C", "#A89A7E", "#D09A6A"], TOITS = ["#A8492E", "#B85A36", "#944028", "#A65238"], VOLETS = ["#4E6E5A", "#7A3E34", "#3E5A7A", "#6A5A3A"];
/** Le grand clocher, encore en chantier : tour de pierre, pinacles, échafaudage au sommet. */
function clocher(L: ListeO, M: M4): void {
  const P = (p: V3, s: V3, c = "#B8A88E", k: Fam = "pierre", r?: V3) => B(L, p, s, c, k, r, M);
  P([0, 9, 0], [7, 18, 7]); P([0, 22, 0], [6, 9, 6], "#C2B298"); P([0, 29, 0], [4.8, 6, 4.8], "#B8A88E");
  for (const y of [6, 12, 18.2, 26.4, 32]) P([0, y, 0], [y > 27 ? 5.4 : y > 19 ? 6.6 : 7.6, 0.5, y > 27 ? 5.4 : y > 19 ? 6.6 : 7.6], "#D0C2A8");
  for (const f of [0, 1, 2]) { const N = tr(M, [0, 0, 0], [0, (f - 1) * (PI / 2), 0]); for (const [y, h, z] of [[8, 6, 3.52], [15, 4, 3.52], [22, 6, 3.02], [29, 4, 2.42]] as const) for (const x of [-1.1, 1.1]) { B(L, [x, y, z], [0.95, h, 0.08], "#4A4654", "mat", undefined, N); B(L, [x, y + h / 2 + 0.1, z], [0.68, 0.68, 0.08], "#4A4654", "mat", [0, 0, PI / 4], N); } }
  for (const x of [-1, 1]) for (const z of [-1, 1]) { P([x * 3.5, 9.5, z * 3.5], [1.1, 19, 1.1], "#A89880"); P([x * 3.5, 20, z * 3.5], [0.8, 2.4, 0.8], "#C2B298"); P([x * 3.5, 21.8, z * 3.5], [0.4, 1.6, 0.4], "#D0C2A8"); P([x * 2.5, 33.6, z * 2.5], [0.6, 3, 0.6], "#C2B298"); P([x * 2.5, 35.6, z * 2.5], [0.3, 1.4, 0.3], "#D0C2A8"); }
  P([0, 33.4, 0], [3.4, 2.8, 3.4], "#C2B298"); P([0, 35.6, 0], [2.2, 2.0, 2.2], "#B8A88E"); // la flèche pas encore finie
  for (const x of [-3.2, 0, 3.2]) for (const z of [-3.2, 3.2]) C(L, [x, 33.5, z], [0.16, 9, 0.16], "#8A6238", "bois", undefined, M); for (const y of [31.4, 34.2, 37]) { for (const z of [-3.2, 3.2]) P([0, y, z], [6.9, 0.14, 0.5], "#A87A48", "bois"); for (const x of [-3.2, 3.2]) P([x, y, 0], [0.5, 0.14, 6.9], "#A87A48", "bois"); }
}
export function ulm(L: ListeO): void {
  bx(L, [0, -0.15, 4], [70, 0.3, 40], "#A89A88", "pave", undefined, null, undefined, "sol"); for (let i = 0; i < 9; i++) bande(L, 0.012, -3 + i * 1.6, 60, 0.07, 0.08, "#8E8274", "pave");
  for (let i = 0; i < 9; i++) { const x = -23 + i * 5.7, h = 6.6 + 2.4 * alea(i * 7); maison(L, repere([x, 0, -6 - 0.7 * (i % 2)]), { l: 5.4, h, p: 7.5, c: FACADES[i % 7], toit: TOITS[i % 4], volets: VOLETS[i % 4], porte: "#5E3A26", etages: 2, lum: (k) => (alea(i * 13 + k) > 0.8 ? 0.4 : 0) }); for (let k = 0; k < 4; k++) B(L, [x - 1.9 + k * 1.27, h * 0.52, -5.9 - 0.7 * (i % 2)], [0.14, h * 0.96, 0.1], "#6E4A32", "bois"); B(L, [x, h * 0.52, -5.88 - 0.7 * (i % 2)], [5.4, 0.16, 0.1], "#6E4A32", "bois"); }
  for (let i = 0; i < 10; i++) { const x = -34 + i * 7.6, h = 9 + 4 * alea(i * 11); maison(L, repere([x, 0, -18 - 4 * alea(i * 3)]), { l: 7, h, p: 8, c: FACADES[(i + 3) % 7], toit: TOITS[(i + 1) % 4], etages: 3, volets: VOLETS[(i + 2) % 4], cheminee: i % 2 === 0 }); }
  clocher(L, tr(null, [7.5, 0, -34], [0, 0.25, 0])); B(L, [7.5, 7, -45], [11, 14, 16], "#B0A088", "pierre"); for (const s of [-1, 1]) B(L, [7.5 + s * 2.9, 16.2, -45], [8, 0.5, 16.6], "#8E4A34", "beton", [0, 0, -s * 0.9]);
  // enseignes suspendues : la boulangerie, la ville
  for (const [x, m, c] of [[-3.6, "BÄCKEREI", "#7A3E2A"], [2.3, "ULM", "#2E4A3E"]] as const) { const M = tr(null, [x, 4.0, -4.3], [0, 0.3, 0]); B(L, [0, 0, 0], [2.0, 0.66, 0.08], "#4A3222", "bois", undefined, M); pq(L, [0, 0, 0.045], [1.92, 0.56], texEnseigne(m, c), { M, rug: 0.7 }); for (const s of [-1, 1]) tube(L, pt(M, [s * 0.8, 0.33, 0]), pt(M, [s * 0.8, 0.8, -1.2]), 0.05, "#3A3A40", "metal"); }
  for (const x of [-7.5, 5.6]) becDeGaz(L, [x, 0, 0.4], 0.02); cy(L, [-0.6, 0.55, -4.6], [0.9, 1.1, 0.9], "#7A5434", "bois", undefined, null, undefined, "tonneau"); // la fontaine au milieu de la place
  cy(L, [-1.4, 0.4, 2.6], [3.2, 0.8, 3.2], "#B8AC98", "pierre", undefined, null, undefined, "fontaine"); C(L, [-1.4, 0.72, 2.6], [2.8, 0.2, 2.8], "#6EA2C8", "lisse"); cy(L, [-1.4, 1.2, 2.6], [0.6, 2.2, 0.6], "#C8BCA6", "pierre", undefined, null, undefined, "fontaine"); C(L, [-1.4, 2.3, 2.6], [1.5, 0.2, 1.5], "#B8AC98", "pierre"); sp(L, [-1.4, 2.62, 2.6], [0.5, 0.5, 0.5], "#C8BCA6", "pierre");
}
/** Hirondelles : deux ailes qui battent. */
export function oiseaux(L: ListeO, T: number, c: V3, n = 9): void { for (let i = 0; i < n; i++) { const a = T * (0.5 + 0.2 * alea(i)) + i * 0.7, r = 5 + 5 * alea(i * 3), M = tr(null, [c[0] + Math.cos(a) * r, c[1] + 2.4 * alea(i * 5) + 0.5 * Math.sin(T * 2 + i), c[2] + Math.sin(a) * r * 0.5], [0, -a, 0]), b = 0.7 * Math.sin(T * 11 + i * 2); B(L, [0, 0, 0], [0.14, 0.12, 0.5], "#2E3444", "mat", undefined, M); for (const s of [-1, 1]) B(L, [s * 0.32, 0.12 * b, 0], [0.62, 0.06, 0.22], "#3A4256", "mat", [0, 0, s * b], M); } }

// ------------------------------------------------------------------ 2. La classe
export const CLASSE = { places: [[0, 1.0], [-2.1, 1.0], [2.1, 1.0], [-2.1, -0.75], [0, -0.75], [2.1, -0.75], [-2.1, -2.5], [0, -2.5], [2.1, -2.5]] as Array<[number, number]>, assise: 0.36, h: 0.86, legende: [-1.75, 3.0, -3.86] as V3, tableau: [1.55, 2.2, -3.82] as V3 };
export function classe(L: ListeO): void {
  piece(L, { w: 6.0, d: 4.1, h: 5.0, c: "#A8A07E", sol: "#86583A", soub: { h: 1.35, c: "#5E6E5A", k: "bois" }, gauche: [{ d: 2.6, l: 1.9, h: 2.5, y: 1.6 }, { d: 6.6, l: 1.9, h: 2.5, y: 1.6 }], avant: 6.5 });
  // fenêtres hautes sur la gauche (les fenêtres sont posées dans les percées du mur, comptées depuis l'avant)
  for (const z of [6.5 - 2.6 - 0.95, 6.5 - 6.6 - 0.95]) { B(L, [-6.12, 2.85, z], [0.04, 2.5, 1.9], "#D8E8F8", "lum", undefined, null, 0.95); for (const s of [-1, 0, 1]) B(L, [-6.0, 2.85, z + s * 0.9], [0.12, 2.5, 0.1], "#EFE8D8", "bois"); B(L, [-6.0, 3.1, z], [0.12, 0.1, 1.9], "#EFE8D8", "bois"); }
  const T = CLASSE.tableau; B(L, T, [3.5, 1.98, 0.08], "#6A4228", "bois"); B(L, [T[0], T[1] - 1.02, T[2] + 0.1], [3.4, 0.07, 0.2], "#7E5232", "bois"); for (let i = 0; i < 4; i++) B(L, [T[0] - 1 + i * 0.32, T[1] - 0.96, T[2] + 0.12], [0.17, 0.05, 0.05], i % 2 ? "#F2C96A" : "#F2F0E6", "mat", [0, 0.3 * i, 0]);
  cadre(L, [4.5, 3.2, -3.9], 0, [1.5, 0.45], texEnseigne("ÉCOLE", "#5A2E2A"), "#8A6A34"); // patères et bérets
  B(L, [4.6, 2.35, -3.9], [2.0, 0.14, 0.1], "#5E3E28", "bois"); for (let i = 0; i < 4; i++) { B(L, [3.9 + i * 0.46, 2.25, -3.8], [0.05, 0.1, 0.16], "#C8A24A", "metal"); if (i % 2 === 0) C(L, [3.9 + i * 0.46, 2.12, -3.72], [0.46, 0.12, 0.46], ["#3E4E6A", "#7A3E34"][i / 2], "laine", [0.9, 0, 0]); }
}
/** Pupitres et bancs, alignés au cordeau (seulement dans les plans où la classe est pleine). */
export function pupitres(L: ListeO, sauf = -1): void { CLASSE.places.forEach(([x, z], i) => { if (i === sauf) return; bx(L, [x, CLASSE.assise - 0.05, z - 0.02], [1.1, 0.1, 0.44], "#8A5C38", "bois", undefined, null, undefined, "banc"); for (const s of [-1, 1]) { B(L, [x + s * 0.48, (CLASSE.assise - 0.1) / 2, z - 0.02], [0.08, CLASSE.assise - 0.1, 0.38], "#6E4629", "bois"); B(L, [x + s * 0.52, CLASSE.h / 2 - 0.04, z + 0.62], [0.07, CLASSE.h - 0.1, 0.4], "#6E4629", "bois"); } bx(L, [x, CLASSE.h - 0.05, z + 0.62], [1.2, 0.08, 0.6], "#9A6A40", "bois", [0.06, 0, 0], null, undefined, "pupitre"); C(L, [x + 0.46, CLASSE.h + 0.03, z + 0.78], [0.12, 0.1, 0.12], "#2A2E4A", "lisse"); B(L, [x - 0.02, CLASSE.h + 0.0, z + 0.6], [0.4, 0.025, 0.34], "#3A4A44", "lisse", [0.06, 0, 0]); }); }
/** La légende encadrée : elle penche, se décroche, tombe et éclate. `k` 0..1 = penche ; `y` = chute. */
export function legende(L: ListeO, pen: number, y: number, bascule: number): void { const [x, Y, z] = CLASSE.legende, M = tr(null, [x - 0.7, Y + 0.6 - y, z + 0.1], [bascule, 0, -pen]), N = tr(M, [0.7, -0.6, 0]); B(L, [0, 0, -0.02], [1.62, 1.38, 0.07], "#B8893A", "bois", undefined, N); B(L, [0, 0, 0.0], [1.48, 1.24, 0.07], "#6A4A26", "bois", undefined, N); pq(L, [0, 0, 0.045], [1.4, 1.1667], texLegende(), { M: N, rug: 0.9 }); }
export function ardoise(L: ListeO, n: number): void { const T = CLASSE.tableau; pq(L, [T[0], T[1], T[2] + 0.05], [3.28, 1.794], texArdoise(n), { rug: 0.95 }); }
/** Le vrai bulletin : il se déroule à la place de la légende. */
export function bulletin(L: ListeO, k: number, coche: number): void { if (k <= 0.01) return; const [x, Y, z] = CLASSE.legende, h = 1.62 * k; B(L, [x, Y + 0.78 - h / 2, z + 0.02], [1.36, h + 0.06, 0.03], "#C8A86A", "papier"); if (k > 0.98) pq(L, [x, Y + 0.78 - h / 2, z + 0.04], [1.296, 1.62], texBulletin(coche), { rug: 0.9 }); C(L, [x, Y + 0.8 - h, z + 0.08], [0.13, 1.5, 0.13], "#D8BC82", "papier", [0, 0, PI / 2]); C(L, [x, Y + 0.84, z + 0.04], [0.1, 1.56, 0.1], "#6A4228", "bois", [0, 0, PI / 2]); }

// ------------------------------------------------------------------ 3. L'atelier aux dynamos
export const ATELIER = { a: [-3.5, 0, -2.1] as V3, b: [3.6, 0, -2.3] as V3, arbre: 4.35, z: -2.7, ampoules: [[-3.4, 3.35, -0.1], [-1.75, 3.55, 0.3], [0, 3.35, -0.5], [1.75, 3.55, 0.3], [3.4, 3.35, -0.1]] as V3[] };
export function atelier(L: ListeO): void {
  piece(L, { w: 6.0, d: 3.6, h: 5.4, c: "#9A6450", k: "brique", sol: "#6E625A", solK: "pave", soub: { h: 1.0, c: "#5A6A6E", k: "tole" }, avant: 7, plafond: "#4A3A34" });
  for (const x of [-4.6, 0, 4.6]) { B(L, [x, 5.0, 1.2], [0.3, 0.36, 9.6], "#5A3E2C", "bois"); } C(L, [0, ATELIER.arbre, ATELIER.z], [0.16, 11.6, 0.16], "#7E848E", "metal", [0, 0, PI / 2]); for (const x of [-5, -1.6, 1.6, 5]) B(L, [x, 4.7, ATELIER.z], [0.2, 0.7, 0.3], "#3E444E", "metal");
  cadre(L, [-0.05, 3.15, -3.4], 0, [1.7, 1.275], texPlan(), "#5A3A26"); cadre(L, [-2.0, 2.0, -3.4], 0, [1.7, 0.5], texEnseigne("DYNAMOS", "#2E3E5A"), "#8A6A34"); B(L, [1.75, 2.1, -3.4], [1.5, 0.66, 0.06], "#5E3E28", "bois"); pq(L, [1.75, 2.1, -3.365], [1.4, 0.583], texEquation(), { rug: 0.95 });
  table(L, repere([5.0, 0, 0.6], -PI / 2), [2.6, 1.25, 0.9], "#7A5434"); for (let i = 0; i < 5; i++) B(L, [5.0 + 0.2 * (alea(i) - 0.5), 1.32, -0.3 + i * 0.42], [0.14, 0.12, 0.34], ["#C87A3A", "#7E848E", "#B8483A", "#7E848E", "#D8B44A"][i], "metal", [0, i, 0]); for (let i = 0; i < 3; i++) { cy(L, [-5.2, 0.3 + 0.6 * (i === 2 ? 1 : 0), 0.5 + 0.86 * (i % 2)], [0.8, 0.58, 0.8], "#B8703A", "metal", undefined, null, undefined, "bobine"); C(L, [-5.2, 0.6 + 0.6 * (i === 2 ? 1 : 0), 0.5 + 0.86 * (i % 2)], [0.9, 0.06, 0.9], "#6E4A32", "bois"); }
  for (const p of ATELIER.ampoules) tube(L, [p[0], p[1] + 0.2, p[2]], [p[0], 5.3, p[2]], 0.035, "#2A2A2E", "mat"); for (const p of [ATELIER.a, ATELIER.b]) { bx(L, [p[0], 0.25, p[2]], [2.3, 0.5, 1.5], "#4A5058", "beton", undefined, null, undefined, "socle"); bx(L, [p[0], 1.0, p[2]], [1.9, 1.0, 1.1], "#2E5A5E", "metal", undefined, null, undefined, "dynamo"); for (const s of [-1, 1]) { cy(L, [p[0] + s * 0.62, 1.95, p[2]], [0.62, 0.95, 0.62], "#C8763A", "metal", undefined, null, undefined, "dynamo"); for (let i = 0; i < 6; i++) C(L, [p[0] + s * 0.62, 1.56 + i * 0.155, p[2]], [0.68, 0.06, 0.68], i % 2 ? "#D8894A" : "#A85E2C", "metal"); } bx(L, [p[0], 2.52, p[2]], [2.0, 0.24, 0.8], "#2E5A5E", "metal", undefined, null, undefined, "dynamo"); }
}
/** Ce qui tourne : poulies, courroies, collecteurs, ampoules. `f` = phase ; `on(i)` = lumière de l'ampoule i. */
export function machines(L: ListeO, f: number, on: (i: number) => number, T: number): void {
  for (const p of [ATELIER.a, ATELIER.b]) {
    const bas: V3 = [p[0], 1.15, p[2] + 0.72], haut: V3 = [p[0], ATELIER.arbre, p[2] + 0.72]; // courroie devant la machine
    for (const [c, r] of [[bas, 0.44], [haut, 0.3]] as const) { const M = tr(null, c, [0, 0, -f * (0.44 / r)]); C(L, [0, 0, 0], [2 * r, 0.22, 2 * r], "#3A4048", "metal", [PI / 2, 0, 0], M); C(L, [0, 0, 0.05], [2 * r * 0.72, 0.18, 2 * r * 0.72], "#C8923A", "metal", [PI / 2, 0, 0], M); for (let i = 0; i < 4; i++) B(L, [0, 0, 0.15], [1.7 * r, 0.09, 0.03], "#3A4048", "metal", [0, 0, (i * PI) / 4], M); }
    C(L, [haut[0], haut[1], (haut[2] + ATELIER.z) / 2], [0.12, Math.abs(haut[2] - ATELIER.z), 0.12], "#7E848E", "metal", [PI / 2, 0, 0]);
    for (const s of [-1, 1]) { const A: V3 = [bas[0] + s * 0.44, bas[1], bas[2] - 0.02], Z: V3 = [haut[0] + s * 0.3, haut[1], haut[2] - 0.02], n = 9, u0 = (((s > 0 ? 1 : -1) * f * 0.14) % (1 / n) + 1 / n) % (1 / n), pen = Math.atan2(-(Z[0] - A[0]), Z[1] - A[1]); B(L, [(A[0] + Z[0]) / 2, (A[1] + Z[1]) / 2, A[2]], [0.06, Math.hypot(Z[0] - A[0], Z[1] - A[1]), 0.17], "#7A4A2C", "cuir", [0, 0, pen]); for (let i = 0; i < n; i++) { const u = i / n + u0; if (u < 1) B(L, [mel(A[0], Z[0], u), mel(A[1], Z[1], u), A[2]], [0.09, 0.12, 0.19], "#E0B070", "cuir", [0, 0, pen]); } }
  }
  ATELIER.ampoules.forEach((p, i) => { const k = on(i); C(L, [p[0], p[1] + 0.16, p[2]], [0.16, 0.16, 0.16], "#B88A3A", "metal"); C(L, [p[0], p[1] + 0.3, p[2]], [0.6, 0.06, 0.6], "#3E5A50", "tole"); sp(L, [p[0], p[1], p[2]], [0.27, 0.32, 0.27], k > 0.04 ? "#FFE2A0" : "#8E8A80", k > 0.04 ? "lum" : "lisse", undefined, null, k > 0.04 ? 0.5 + 1.2 * k * (1 + 0.04 * Math.sin(T * 19 + i)) : undefined); });
}
/** Un « x » de bois. */
export const xBois = (L: ListeO, M: M4, e = 1, c = "#E0A84A"): void => { for (const s of [-1, 1]) B(L, [0, 0, 0.004 * s], [0.15 * e, 0.72 * e, 0.13 * e], s > 0 ? c : nuance(c, 1.08), "bois", [0, 0, s * 0.62], M); };

// ------------------------------------------------------------------ 4. La gare
/** Wagon de bois : `M` = sol du quai sous le milieu du wagon, flanc côté quai en z = 0 local, l'intérieur vers −z. Fenêtres OUVERTES (vide) : on y voit les gens. */
export const WAGON = { plancher: 0.3, l: 11.6, fen: [-4.2, -1.4, 1.4, 4.2], y: 2.45, h: 1.75, w: 1.7 };
export function wagon(L: ListeO, M: M4, c = "#2E5A4A", solide = false): void {
  const { l, fen, y, h, w } = WAGON, nom = solide ? "wagon" : false, P = (p: V3, s: V3, col: string, k: Parameters<typeof bx>[4] = "bois", n: string | false = false) => bx(L, p, s, col, k, undefined, M, undefined, n);
  const bas = y - h / 2, haut = y + h / 2; P([0, (0.2 + bas) / 2, 0], [l, bas - 0.2, 0.14], c, "tole", nom); P([0, (haut + 4.5) / 2, 0], [l, 4.5 - haut, 0.14], nuance(c, 1.12), "tole", nom);
  const X = [-l / 2, ...fen, l / 2]; for (let i = 0; i < X.length - 1; i++) { const a = i ? X[i] + w / 2 : X[0], b = i < X.length - 2 ? X[i + 1] - w / 2 : X[i + 1]; if (b > a) P([(a + b) / 2, y, 0], [b - a, h, 0.14], c, "tole", nom); }
  for (const x of fen) { for (const s of [-1, 1]) P([x + s * (w / 2), y, 0.03], [0.09, h + 0.1, 0.16], "#C8A254", "bois"); for (const s of [-1, 1]) P([x, y + s * (h / 2), 0.03], [w + 0.1, 0.09, 0.18], "#C8A254", "bois"); }
  for (const q of [0.55, bas - 0.22, haut + 0.24]) for (const s of [-1, 1]) P([(s * l) / 4, q, 0.08], [l / 2 + 0.01, 0.06, 0.06], "#D8B062", "metal"); // deux tronçons : jamais de longue lame à cheval sur la caméra
  P([0, 0.12, -1.3], [l, 0.2, 2.6], "#2A2628", "metal"); P([0, 0.26, -1.4], [l - 0.1, 0.08, 2.6], "#6A4A30", "bois");
  P([0, 2.4, -2.75], [l, 4.2, 0.12], "#8E6A4A", "bois"); for (let i = 0; i < 4; i++) { P([fen[i], 1.2, -2.35], [2.1, 1.0, 0.7], "#7A3A34", "cuir"); P([fen[i], 2.1, -2.6], [2.1, 1.2, 0.16], "#8A443C", "cuir"); }
  P([0, 4.62, -1.3], [l + 0.2, 0.26, 3.1], "#3A3436", "tole"); P([0, 4.78, -1.3], [l, 0.12, 2.5], "#4A4448", "tole"); for (const s of [-1, 1]) P([s * (l / 2 - 0.02), 2.4, -1.35], [0.12, 4.3, 2.7], c, "tole"); for (const x of [-4.4, -3.0, 3.0, 4.4]) C(L, [x, -0.35, 0.02], [0.95, 0.14, 0.95], "#3A3A40", "metal", [PI / 2, 0, 0], M);
  for (const x of [-2.8, 2.8]) { B(L, [x, 3.75, 0.12], [0.2, 0.3, 0.16], "#FFD488", "lum", undefined, M, 0.9); }
}
export const GARE = { bord: -1.9 };
export function gare(L: ListeO): void {
  bx(L, [0, -0.6, 5], [64, 1.2, 13.8], "#A09684", "pave", undefined, null, undefined, "sol"); bande(L, 0.03, GARE.bord + 0.26, 60, 0.08, 0.4, "#D0C6AE", "pierre"); B(L, [0, -1.25, -7], [64, 0.3, 12], "#7E7466", "herbe"); for (const z of [-3.0, -4.6]) bande(L, -0.91, z, 60, 0.14, 0.12, "#5A5A62", "metal"); for (let i = 0; i < 30; i++) B(L, [-29 + i * 2, -1.08, -3.8], [0.5, 0.12, 2.6], "#5A4434", "bois");
  // l'autre côté des voies : collines, toits, ciel du soir
  for (let i = 0; i < 9; i++) { const x = -34 + i * 8.4, h = 5 + 4 * alea(i * 3); maison(L, repere([x, -1.1, -22 - 3 * alea(i * 5)]), { l: 6.6, h, p: 6, c: FACADES[(i + 1) % 7], toit: TOITS[i % 4], etages: 2, lum: (k) => (alea(i * 7 + k) > 0.6 ? 0.5 : 0) }); }
  for (let i = 0; i < 7; i++) sp(L, [-40 + i * 13, -2, -46], [24, 13 + 6 * alea(i), 10], i % 2 ? "#5E7A5A" : "#6E8A62", "herbe");
  for (const [x, z] of [[-6.4, 1.6], [7.4, 1.4]] as const) { bx(L, [x, 0.42, z], [2.0, 0.14, 1.0], "#7A5636", "bois", undefined, null, undefined, "chariot"); for (const s of [-1, 1]) C(L, [x + s * 0.65, 0.22, z + 0.52], [0.44, 0.1, 0.44], "#3A3A40", "metal", [PI / 2, 0, 0]); bx(L, [x - 0.35, 0.86, z], [1.0, 0.7, 0.7], "#6A3E2A", "cuir", undefined, null, undefined, "malle"); bx(L, [x + 0.55, 0.75, z], [0.66, 0.5, 0.6], "#4E5E7A", "cuir", undefined, null, undefined, "malle"); }
  for (const x of [-11, 11, -4.3]) becDeGaz(L, [x, 0, 3.6], 1); // panneau de la ville sur deux poteaux
  for (const s of [-1, 1]) cy(L, [4.2 + s * 1.2, 1.7, 2.9], [0.13, 3.4, 0.13], "#3E4650", "metal", undefined, null, undefined, "poteau"); B(L, [4.2, 3.2, 2.9], [2.9, 0.86, 0.1], "#22304A", "bois"); pq(L, [4.2, 3.2, 2.956], [2.8, 0.78], texEnseigne("MÜNCHEN", "#22304A"), { rug: 0.6 });
}
/** Valise de cuir : `M` = centre du dessous, face vers +z. `ouv` 0..1 = couvercle ouvert ; `k` = part du nom écrite sur l'étiquette. */
export function valise(L: ListeO, M: M4, ouv = 0, c = "#8A5630"): M4 {
  B(L, [0, 0.2, 0], [1.3, 0.4, 0.84], c, "cuir", undefined, M); if (ouv > 0.02) B(L, [0, 0.395, 0], [1.2, 0.03, 0.74], "#C8A878", "tissu", undefined, M);
  const N = tr(M, [0, 0.4, -0.42], [-1.75 * ouv, 0, 0]); B(L, [0, 0.09, 0.42], [1.32, 0.18, 0.86], nuance(c, 1.1), "cuir", undefined, N); for (const x of [-0.4, 0.4]) { B(L, [x, 0.2, 0.004], [0.12, 0.42, 0.86], "#4A2C1A", "cuir", undefined, M); B(L, [x, 0.09, 0.424], [0.12, 0.19, 0.87], "#4A2C1A", "cuir", undefined, N); B(L, [x, 0.36, 0.44], [0.16, 0.13, 0.04], "#D0A64E", "metal", undefined, M); B(L, [x, 0.06, 0.87], [0.12, 0.12, 0.03], "#D0A64E", "metal", undefined, N); }
  for (const x of [-0.62, 0.62]) for (const z of [-0.38, 0.38]) B(L, [x, 0.06, z], [0.12, 0.13, 0.12], "#4A2C1A", "cuir", undefined, M); return N;
}

// ------------------------------------------------------------------ 5. L'Italie
export const ITALIE = { seuil: -2.0, marche: 0.16 };
export function italie(L: ListeO): void {
  bx(L, [0, -0.15, 3], [44, 0.3, 26], "#C89468", "carrelage", undefined, null, undefined, "sol"); const c = "#E8B468", z = ITALIE.seuil;
  // façade ocre percée d'une grande porte ouverte à deux battants
  for (const s of [-1, 1]) { bx(L, [s * 4.35, 2.9, z - 0.25], [6.1, 5.8, 0.5], c, "platre", undefined, null, undefined, "maison"); B(L, [s * 4.35, 0.4, z - 0.22], [6.1, 0.8, 0.56], nuance(c, 0.72), "pierre"); B(L, [s * 1.3, 1.85, z + 0.02], [0.24, 3.7, 0.2], "#F2E4C8", "pierre"); B(L, [s * 2.02, 1.8, z + 0.12], [1.24, 3.5, 0.1], "#3E7A5E", "bois"); for (let i = 0; i < 9; i++) B(L, [s * 2.02, 0.5 + i * 0.33, z + 0.18], [1.0, 0.1, 0.05], "#2E6A50", "bois"); }
  bx(L, [0, 4.75, z - 0.25], [2.7, 2.1, 0.5], c, "platre", undefined, null, undefined, "maison"); B(L, [0, 3.74, z + 0.02], [2.9, 0.26, 0.22], "#F2E4C8", "pierre"); B(L, [0, 5.95, z + 0.3], [15.4, 0.2, 1.7], "#B85A36", "beton", [0.3, 0, 0]); for (let i = 0; i < 30; i++) C(L, [-7.3 + i * 0.5, 6.0, z + 0.36], [0.24, 1.7, 0.24], i % 2 ? "#C8683E" : "#B4552E", "beton", [PI / 2 + 0.3, 0, 0]);
  for (const x of [-4.6, 4.6]) { B(L, [x, 3.5, z + 0.03], [1.2, 1.7, 0.08], "#4A5A6E", "lisse"); for (const s of [-1, 1]) B(L, [x + s * 0.95, 3.5, z + 0.1], [0.66, 1.8, 0.1], "#3E7A5E", "bois"); B(L, [x, 2.52, z + 0.2], [1.5, 0.14, 0.4], "#F2E4C8", "pierre"); for (let i = 0; i < 5; i++) sp(L, [x - 0.5 + i * 0.25, 2.76 + 0.06 * (i % 2), z + 0.26], [0.26, 0.26, 0.24], ["#D8483E", "#4C9558", "#E8607A", "#4C9558", "#D8483E"][i], "herbe"); }
  // l'intérieur frais, vu par la porte ouverte
  bx(L, [0, -0.1, z - 2.4], [4.4, 0.24, 3.9], "#A8623E", "carrelage", undefined, null, undefined, "sol"); B(L, [0, 2.4, z - 4.2], [4.4, 5, 0.1], "#D8C098", "platre"); for (const s of [-1, 1]) B(L, [s * 2.2, 2.4, z - 2.4], [0.1, 5, 3.7], "#C8AE84", "platre"); B(L, [0, 0.55, z - 3.5], [1.9, 1.1, 0.7], "#7A4C2C", "bois"); sp(L, [-0.2, 1.3, z - 3.5], [0.7, 0.4, 0.5], "#F2C040", "herbe");
  B(L, [-3.35, 3.95, z + 0.05], [1.6, 0.52, 0.07], "#5A3A24", "bois"); pq(L, [-3.35, 3.95, z + 0.09], [1.52, 0.443], texEnseigne("CASA", "#2E5A7E"), { rug: 0.6 });
  // citronniers en pot, table d'été, cyprès et collines
  for (const [x, Z] of [[-3.0, -1.0], [3.0, -1.0]] as const) { cy(L, [x, 0.35, Z], [0.8, 0.7, 0.8], "#B8603A", "beton", undefined, null, undefined, "pot"); C(L, [x, 1.0, Z], [0.12, 0.8, 0.12], "#7A5434", "bois"); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.42; sp(L, [x + Math.cos(a) * r, 1.6 + 0.4 * Math.sin(i * 1.7), Z + Math.sin(a) * r], [0.66, 0.56, 0.66], i % 2 ? "#4C8A4A" : "#5E9A52", "herbe"); if (i % 2) sp(L, [x + Math.cos(a) * 0.72, 1.5 + 0.38 * Math.sin(i * 1.7), Z + Math.sin(a) * 0.72], [0.2, 0.24, 0.2], "#F2C830", "lisse"); } }
  for (const x of [-11, -8.8, 9.2, 11.6]) { for (let i = 0; i < 5; i++) B(L, [x, 1 + i * 1.5, -3 - 0.6 * (x > 0 ? 1 : 2)], [1.5 - 0.2 * i, 1.7, 1.5 - 0.2 * i], i % 2 ? "#3E6E48" : "#366440", "herbe", [0, 0.5 * i, 0]); }
  for (let i = 0; i < 6; i++) sp(L, [-40 + i * 16, -3, -38], [30, 15 + 7 * alea(i), 12], i % 2 ? "#8AA65E" : "#7A9A5A", "herbe"); void etagere;
}
/** Linge qui sèche au soleil, sur un fil. */
export function linge(L: ListeO, T: number, a: V3, b: V3): void { for (let i = 0; i < 8; i++) { const u = i / 8, v = (i + 1) / 8, y = (q: number) => mel(a[1], b[1], q) - 0.5 * 4 * q * (1 - q); tube(L, [mel(a[0], b[0], u), y(u), mel(a[2], b[2], u)], [mel(a[0], b[0], v), y(v), mel(a[2], b[2], v)], 0.05, "#E8E0D0", "mat"); } for (let i = 0; i < 5; i++) { const u = 0.14 + i * 0.18, w = 0.2 * Math.sin(T * 2.1 + i * 1.3), h = [1.1, 0.8, 1.3, 0.7, 1.0][i], M = tr(null, [mel(a[0], b[0], u), mel(a[1], b[1], u) - 2 * u * (1 - u), mel(a[2], b[2], u)], [w, Math.atan2(-(b[2] - a[2]), b[0] - a[0]), 0]); for (let k = 0; k < 3; k++) B(L, [(k - 1) * 0.28, -h / 2, 0.04 * Math.sin(T * 3 + k + i)], [0.29, h, 0.05], ["#F2ECDE", "#C8E0F0", "#F2D8C0", "#F2ECDE", "#E8C0B8"][i], "tissu", undefined, M); } }

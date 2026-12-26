/** « T'as mangé ? » (humour-tas-mange) — les décors qui ne bougent pas : la rue dorée, la cuisine de Léo, la salle à manger de la mamie. */
import { memoLieu } from "../atelier/Scene";
import { AUV, CUI, FEN, LARG, PI, PORTE_X, TAB, alea, pt, tr, type M4, type V3 } from "./histoire";
import { arbre, banc, bx, cable, commode, cy, etagere, liste, maison, mur, nuance, plante, pq, sol, sp, tapis, touffes, tube, type ListeO, type SpecMaison } from "./briques";
import { texDessin, texEnseigne, texVichy } from "./toile";

/** Les maisons de la rue : côté (−1 gauche, +1 droite), z du milieu, façade l × h, couleurs. */
const M_: Array<{ s: -1 | 1; z: number; q: SpecMaison }> = [
  { s: -1, z: 12.6, q: { l: 6.4, h: 7.0, p: 5, c: "#F2C98E", toit: "#B8583E", volets: "#4E8A84", porte: "#3E6E68" } }, { s: -1, z: 5.9, q: { l: 6.4, h: 6.2, p: 5, c: "#E79A7A", toit: "#8A4A3A", volets: "#F4E8D0", porte: "#8A3E2E" } },
  { s: -1, z: -0.8, q: { l: 6.4, h: 7.6, p: 5, c: "#F6DDA8", toit: "#C0623E", volets: "#5E86B8", porte: "#3E5E92" } }, { s: -1, z: -7.5, q: { l: 6.4, h: 6.4, p: 5, c: "#C8D8B0", toit: "#A85238", volets: "#C8684A", porte: "#7A3E2A" } },
  { s: -1, z: -14.2, q: { l: 6.4, h: 7.8, p: 5, c: "#F0B8A0", toit: "#B8583E", volets: "#6A8A5A", porte: "#4A6A3E" } }, { s: 1, z: 11.8, q: { l: 6.4, h: 6.6, p: 5, c: "#DCE2C0", toit: "#A85238", volets: "#B85A6E", porte: "#8A3A4E" } },
  { s: 1, z: 5.1, q: { l: 6.4, h: 7.4, p: 5, c: "#F6CFA0", toit: "#C0623E", volets: "#5A8A9A", porte: "#3A6A7A" } }, { s: 1, z: AUV.z, q: { l: 6.4, h: 6.6, p: 5, c: "#F4E2C4", toit: "#9A4A34", volets: "#A8583A" } },
  { s: 1, z: -8.3, q: { l: 6.4, h: 7.2, p: 5, c: "#E8A888", toit: "#B8583E", volets: "#F0E4CC", porte: "#6A4A8A" } }, { s: 1, z: -15, q: { l: 6.4, h: 6.2, p: 5, c: "#F2D898", toit: "#A85238", volets: "#4E7A9A", porte: "#2E5A7A" } },
];
const repereM = (q: (typeof M_)[number]): M4 => tr(null, [q.s * LARG, 0, q.z], [0, (-q.s * PI) / 2, 0]);
/** Le haut de chaque cheminée : les ballons y sont attachés. */
export const CHEMINEES: V3[] = M_.map((q) => pt(repereM(q), [q.q.l * 0.28, q.q.h + q.q.p * 0.69, -q.q.p * 0.6]));
export const FOND_CHEM: V3 = [1.6, 9.8, -23.4];

function rue(soir: boolean): ListeO {
  const L = liste(), lum = (i: number) => (soir ? (alea(i * 7 + 3) > 0.35 ? 0.9 : 0) : alea(i * 5 + 1) > 0.8 ? 0.35 : 0);
  sol(L, 0, -3, 7.2, 40, "#C9A98A", "pave"); for (const s of [-1, 1]) { bx(L, [s * 4.35, -0.13, -3], [1.5, 0.3, 40], "#D8C4A8", "pierre", undefined, null, undefined, "sol"); bx(L, [s * 3.62, -0.12, -3], [0.16, 0.29, 40], "#B09A84", "pierre", undefined, null, undefined, false); }
  bx(L, [0, -0.2, -3], [60, 0.3, 80], "#A8B070", "herbe", undefined, null, undefined, false);
  M_.forEach((q, i) => { maison(L, repereM(q), { ...q.q, etages: 2, lum: (j) => lum(i * 10 + j) }); });
  // jardinières aux fenêtres du premier
  M_.forEach((q, i) => { const M = repereM(q); for (let k = 0; k < 3; k++) { const x = -q.q.l / 2 + (q.q.l * (k + 0.5)) / 3, y = 1.9 + q.q.h / 2 - 0.62; { const w = pt(M, [x, y, 0.3]); if (w[0] > 0 && Math.abs(w[2] - AUV.z) < 2.9) continue; } /* l'enseigne reste lisible */ bx(L, [x, y, 0.3], [1.1, 0.2, 0.26], "#8A5232", "bois", undefined, M, undefined, false); for (let j = 0; j < 6; j++) { sp(L, [x - 0.45 + j * 0.18, y + 0.2 + 0.05 * alea(j + k), 0.32], [0.2, 0.2, 0.2], ["#E8506A", "#F2B43A", "#FF8AB0", "#FFFFFF"][(i + j + k) % 4], "laine", undefined, M); sp(L, [x - 0.4 + j * 0.17, y + 0.1, 0.36], [0.19, 0.16, 0.2], "#5E9A46", "herbe", undefined, M); } } });
  // la boulangerie
  { const M = tr(null, [LARG, 0, AUV.z], [0, -PI / 2, 0]); bx(L, [0, 1.8, 0.05], [5.5, 3.6, 0.2], "#3E7A74", "bois", undefined, M, undefined, "maison"); pq(L, [0, 4.75, 0.2], [4.4, 0.82], texEnseigne(), { M, rug: 0.6 }); bx(L, [0, 4.75, 0.12], [4.6, 0.96, 0.12], "#6A3820", "bois", undefined, M, undefined, false);
    bx(L, [-0.95, 1.95, 0.16], [2.9, 2.2, 0.04], "#FFDFA0", "lum", undefined, M, 0.62, false); for (const x of [-2.42, -0.95, 0.52]) bx(L, [x, 1.95, 0.2], [0.1, 2.3, 0.1], "#2E625C", "bois", undefined, M, undefined, false); bx(L, [-0.95, 0.72, 0.36], [3.1, 0.14, 0.5], "#8A5A34", "bois", undefined, M, undefined, "etal"); bx(L, [-0.95, 1.72, 0.28], [2.9, 0.08, 0.3], "#8A5A34", "bois", undefined, M, undefined, false);
    for (let i = 0; i < 6; i++) { sp(L, [-2.2 + i * 0.5, 0.92, 0.38], [0.42, 0.28, 0.3], i % 2 ? "#D8944A" : "#C27A34", "mat", undefined, M); sp(L, [-2.15 + i * 0.5, 1.88, 0.3], [0.36, 0.22, 0.24], i % 2 ? "#E8B468" : "#D08A40", "mat", undefined, M); }
    bx(L, [1.72, 1.65, 0.17], [1.5, 3.3, 0.1], "#2E625C", "bois", undefined, M, undefined, false); bx(L, [1.72, 2.0, 0.23], [1.1, 2.1, 0.04], "#FFE0A8", "lum", undefined, M, 0.5, false); sp(L, [1.18, 1.45, 0.3], [0.14, 0.14, 0.14], "#D8B44A", "metal", undefined, M); }
  // le bout de la rue : la place, l'église, les arbres
  maison(L, tr(null, [-3.4, 0, -23]), { l: 8, h: 7, p: 5, c: "#F2D2A8", toit: "#B05A40", volets: "#7A9A8A", lum: (j) => lum(90 + j) }); maison(L, tr(null, [4.2, 0, -23]), { l: 7, h: 8, p: 5, c: "#E8B090", toit: "#9A4A34", volets: "#F0E4CC", lum: (j) => lum(100 + j) });
  bx(L, [0.4, 6.5, -27.5], [3.2, 13, 3.2], "#F0E0C4", "pierre", undefined, null, undefined, false); cy(L, [0.4, 14.6, -27.5], [0.5, 3.6, 0.5], "#8A5A48", "beton"); bx(L, [0.4, 13.4, -27.5], [3.6, 0.5, 3.6], "#C8A888", "pierre", undefined, null, undefined, false); bx(L, [0.4, 14.1, -27.5], [2.4, 1.1, 2.4], "#8A5A48", "beton", [0, PI / 4, 0], null, undefined, false); cy(L, [0.4, 10.6, -25.85], [1.5, 0.1, 1.5], "#FFF8EA", "lisse", [PI / 2, 0, 0], null, undefined, false);
  maison(L, tr(null, [-3.2, 0, 17], [0, PI, 0]), { l: 8, h: 7.2, p: 5, c: "#F0C890", toit: "#B05A40", volets: "#5A8A7A" }); maison(L, tr(null, [4.4, 0, 17], [0, PI, 0]), { l: 7, h: 6.4, p: 5, c: "#E89A80", toit: "#9A4A34", volets: "#F0E4CC" });
  for (const [x, z, h] of [[-2.9, -18.6, 5.2], [3.1, -18.8, 4.6], [-3.0, 14.4, 4.8]] as const) { cy(L, [x, 0.1, z], [1.5, 0.22, 1.5], "#8A7A64", "pierre", undefined, null, undefined, false); arbre(L, [x, 0, z], h, 1.3, { c: soir ? "#5E7A5A" : "#8AAE4A", g: x * 3 }); }
  banc(L, tr(null, [-4.25, 0, -4.4], [0, PI / 2, 0]), 2.2); banc(L, tr(null, [4.25, 0, 6.6], [0, -PI / 2, 0]), 2.2);
  for (const [x, z] of [[4.35, 2.6], [-4.35, 8.4], [4.35, -5.4], [-4.4, -10.4]] as const) { cy(L, [x, 0.32, z], [0.72, 0.64, 0.72], "#B8603E", "beton", undefined, null, undefined, "bac"); for (let i = 0; i < 8; i++) sp(L, [x + 0.26 * Math.cos(i), 0.78 + 0.12 * alea(i), z + 0.26 * Math.sin(i)], [0.34, 0.34, 0.34], i % 3 ? "#6AA04A" : "#F2B43A", "herbe"); }
  // fanions d'une fenêtre à l'autre
  for (const [z, y] of [[2.4, 5.9], [-4.6, 6.2], [-11.4, 6.0]] as const) { const P = cable(L, [-LARG, y, z], [LARG, y + 0.2, z - 0.6], 0.8, 0.03, "#7A6A5A", 12); P.forEach((p, i) => { if (i && i < 12) bx(L, [p[0], p[1] - 0.2, p[2]], [0.34, 0.34, 0.02], ["#E8604C", "#F2B43A", "#5AA8A0", "#FFF4E0"][i % 4], "tissu", [0, 0, PI / 4], null, undefined, false); }); }
  touffes(L, 0, -21, 9, 1.4, 20, 1, "#8FA850", 0, 5); return L;
}

/** La table de Léo : plateau, pieds, nappe à carreaux qui tombe presque au sol. `front` : le pan de devant est là. */
export const VICHY = ["#F6F1E6", "#5E8CC8"] as const;
export function pan(L: ListeO, a: [number, number], b: [number, number], leve: (u: number) => number = () => 0): void {
  const n = 22, l = Math.hypot(b[0] - a[0], b[1] - a[1]), ry = -Math.atan2(b[1] - a[1], b[0] - a[0]), h = TAB.h - TAB.bas;
  for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, x = a[0] + (b[0] - a[0]) * u, z = a[1] + (b[1] - a[1]) * u, v = leve(u), g = 0.05 * Math.sin(i * 1.9), hh = h * (1 - 0.72 * v), M = tr(null, [x + Math.sin(ry) * g, TAB.h, z + Math.cos(ry) * g], [0, ry, 0]); bx(L, [0, -hh / 2, -0.35 * v * hh], [l / n + 0.012, hh, 0.035], i % 2 ? VICHY[0] : nuance(VICHY[1], 1.12), "tissu", [0.62 * v, 0, 0], M, undefined, false); for (let k = 0; k < 4; k++) bx(L, [0, -hh * (0.14 + 0.24 * k), -0.35 * v * hh * (0.28 + 0.48 * k) + 0.004], [l / n + 0.013, hh * 0.11, 0.04], i % 2 ? nuance(VICHY[1], 1.22) : nuance(VICHY[1], 0.86), "tissu", [0.62 * v, 0, 0], M, undefined, false); }
}
const X0 = TAB.p[0] - TAB.l / 2 - 0.02, X1 = TAB.p[0] + TAB.l / 2 + 0.02, Z0 = TAB.p[2] - TAB.w / 2 - 0.02, Z1 = TAB.p[2] + TAB.w / 2 + 0.02;
export const COINS = { X0, X1, Z0, Z1 };
export function tableLeo(L: ListeO, o: { front?: boolean; fond?: boolean; haut?: boolean } = {}): void {
  const [x, , z] = TAB.p; bx(L, [x, TAB.h - 0.07, z], [TAB.l, 0.12, TAB.w], "#9A6A3E", "bois", undefined, null, undefined, "table"); if (o.haut !== false) bx(L, [x, TAB.h - 0.2, z], [TAB.l - 0.3, 0.16, TAB.w - 0.3], "#7E5430", "bois", undefined, null, undefined, false);
  for (const q of [-1, 1]) for (const r of [-1, 1]) bx(L, [x + q * (TAB.l / 2 - 0.2), (TAB.h - 0.12) / 2, z + r * (TAB.w / 2 - 0.2)], [0.17, TAB.h - 0.12, 0.17], "#8A5C34", "bois", undefined, null, undefined, "pied de table");
  if (o.haut !== false) pq(L, [x, TAB.h + 0.012, z], [TAB.l + 0.06, TAB.w + 0.06], texVichy(VICHY[0], VICHY[1], 14), { r: [-PI / 2, 0, 0], rug: 0.95 });
  pan(L, [X0, Z1], [X0, Z0]); pan(L, [X1, Z0], [X1, Z1]); if (o.fond !== false) pan(L, [X1, Z0], [X0, Z0]); if (o.front !== false) pan(L, [X0, Z1], [X1, Z1]);
}
function cuisine(dessous: boolean): ListeO {
  const L = liste(), { x0, x1, z0, z1, h } = CUI, c = "#9AB8C4";
  sol(L, 0, 0.2, x1 - x0, z1 - z0, "#C89A6A", "parquet"); bx(L, [0, h + 0.1, 0.2], [x1 - x0, 0.2, z1 - z0], "#D8D4C8", "platre", undefined, null, undefined, false);
  mur(L, [x0, z0], [x1, z0], h, { c, soubassement: { h: 1.5, c: "#E8DFC8", k: "bois" }, ouv: [{ d: PORTE_X - 0.8 - x0, l: 1.6, h: 3.4 }, { d: FEN.x - FEN.l / 2 - x0, l: FEN.l, h: FEN.h, y: FEN.y - FEN.h / 2 }] });
  mur(L, [x0, z1], [x0, z0], h, { c: nuance(c, 0.95), soubassement: { h: 1.5, c: "#E2D8C0", k: "bois" } }); mur(L, [x1, z0], [x1, z1], h, { c: nuance(c, 0.98), soubassement: { h: 1.5, c: "#E2D8C0", k: "bois" } }); mur(L, [x1, z1], [x0, z1], h, { c });
  // croisillons, rideaux
  for (const x of [-1, 0, 1]) bx(L, [FEN.x + x * (FEN.l / 2 - 0.05), FEN.y, z0], [0.09, FEN.h, 0.1], "#F4EEE0", "bois", undefined, null, undefined, false); bx(L, [FEN.x, FEN.y + 0.25, z0], [FEN.l, 0.09, 0.1], "#F4EEE0", "bois", undefined, null, undefined, false);
  tube(L, [FEN.x - 1.75, FEN.y + 1.3, z0 + 0.28], [FEN.x + 1.75, FEN.y + 1.3, z0 + 0.28], 0.06, "#8A6A3A", "metal"); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) bx(L, [FEN.x + s * (FEN.l / 2 + 0.32 - i * 0.15), FEN.y - 0.05, z0 + 0.28 + 0.05 * (i % 2)], [0.17, FEN.h + 0.5, 0.08], i % 2 ? "#E8A04A" : "#F2B45E", "tissu", undefined, null, undefined, false);
  if (!dessous) { // plan de travail à droite, évier, étagère à gauche
    bx(L, [x1 - 0.55, 0.75, 0.7], [1.0, 1.5, 6.0], "#E8E0CC", "bois", undefined, null, undefined, "meuble"); bx(L, [x1 - 0.55, 1.54, 0.7], [1.14, 0.12, 6.1], "#8A5E38", "bois", undefined, null, undefined, "plan de travail"); for (let i = 0; i < 5; i++) { bx(L, [x1 - 1.07, 0.78, -1.75 + i * 1.2], [0.05, 1.2, 1.04], "#F4EEDC", "bois", undefined, null, undefined, false); sp(L, [x1 - 1.12, 1.1, -1.4 + i * 1.2], [0.1, 0.1, 0.1], "#C8A050", "metal"); }
    bx(L, [x1 - 0.3, 3.3, 0.7], [0.5, 1.3, 5.2], "#EFE8D6", "bois", undefined, null, undefined, "placard"); for (let i = 0; i < 4; i++) bx(L, [x1 - 0.57, 3.3, -1.25 + i * 1.3], [0.05, 1.1, 1.14], "#FBF6EA", "bois", undefined, null, undefined, false); cy(L, [x1 - 0.55, 1.78, 0.2], [0.42, 0.4, 0.42], "#D85A4A", "tole"); cy(L, [x1 - 0.6, 1.72, 2.2], [0.5, 0.28, 0.5], "#4A5A6A", "metal");
    etagere(L, tr(null, [x0 + 0.35, 0, 1.4], [0, PI / 2, 0]), [2.4, 3.9, 0.6], 4); commode(L, tr(null, [x0 + 0.5, 0, -1.6], [0, PI / 2, 0]), [1.8, 1.5, 0.8], "#A8743E"); plante(L, [x0 + 0.6, 1.5, -1.6], 1.0, 0.4, "#E8A04A", 3);
    tapis(L, [TAB.p[0], 0, 0.4], [5.6, 4.6], "#C8604A", "#F2D8A8"); for (let i = 0; i < 3; i++) pq(L, [x0 + 0.17, 3.3 + 0.3 * (i % 2), -2.6 + i * 0.95], [0.72, 0.72], texDessin(i), { r: [0, PI / 2, 0.06 * (i - 1)] });
    cy(L, [-1.15, 4.35, z0 + 0.2], [0.86, 0.1, 0.86], "#F6F1E6", "lisse", [PI / 2, 0, 0], null, undefined, false); cy(L, [-1.15, 4.35, z0 + 0.18], [0.98, 0.1, 0.98], "#D85A4A", "tole", [PI / 2, 0, 0], null, undefined, false); bx(L, [-1.15, 4.48, z0 + 0.27], [0.05, 0.3, 0.02], "#2A2A34", "mat", undefined, null, undefined, false); bx(L, [-1.03, 4.35, z0 + 0.27], [0.28, 0.05, 0.02], "#2A2A34", "mat", undefined, null, undefined, false);
  } else tapis(L, [TAB.p[0], 0, 0.4], [5.6, 4.6], "#C8604A", "#F2D8A8");
  tableLeo(L, dessous ? { front: false, fond: false, haut: false } : {});
  // dehors, la nuit : les toits d'en face
  bx(L, [0, -0.6, -16], [50, 0.4, 22], "#26305A", "mat", undefined, null, undefined, false); for (const [x, z, hh, k] of [[-5.5, -13, 3.2, 0], [0.6, -14.5, 2.6, 1], [6.2, -13.4, 3.4, 2]] as const) maison(L, tr(null, [x, -1.4, z]), { l: 5.4, h: hh + 1, p: 4, c: ["#6A74A8", "#7A6E9A", "#5E7AA0"][k], toit: "#3E3A66", volets: "#4A4A7A", lum: (i) => ((i + k) % 3 === 0 ? 0.7 : 0) });
  return L;
}
/** Chez la mamie, un dimanche à midi : longue table qui part vers le fond, elle au bout, cheminée derrière elle, fenêtres des deux côtés. */
export const DI = { h: 6.0, z0: -6.2, z1: 14, x: 4.4, tz: 0.2, tl: 7.0, tw: 2.1, th: 1.36, sieges: [2.95, 1.05, -0.7, -2.3] as const, fz: [2.2, -1.9] as const, porte: -2.7, foyer: [1.75, 0, -5.9] as V3 };
function dimanche(): ListeO {
  const L = liste(), { h, z0, z1, x } = DI, c = "#F6E2BC", s = { h: 1.4, c: "#C88A5A", k: "bois" as const };
  sol(L, 0, 0.6, x * 2, z1 - z0, "#C8905A", "parquet"); bx(L, [0, h + 0.1, 0.6], [x * 2, 0.2, z1 - z0], "#FBF4E4", "platre", undefined, null, undefined, false); for (let i = 0; i < 6; i++) bx(L, [0, h - 0.14, -5 + i * 2.2], [x * 2, 0.26, 0.3], "#A8743E", "bois", undefined, null, undefined, false);
  mur(L, [-x, z0], [x, z0], h, { c, soubassement: s, ouv: [{ d: DI.porte - 0.8 + x, l: 1.6, h: 3.4 }] }); const o = DI.fz.map((z) => ({ d: z1 - z - 0.95, l: 1.9, h: 2.5, y: 1.45 })); mur(L, [-x, z1], [-x, z0], h, { c, soubassement: s, ouv: o }); mur(L, [x, z0], [x, z1], h, { c, soubassement: s, ouv: DI.fz.map((z) => ({ d: z - 0.95 - z0, l: 1.9, h: 2.5, y: 1.45 })) });
  // la cheminée
  { const [fx, , fz] = DI.foyer; for (const q of [-1, 1]) bx(L, [fx + q * 1.05, 1.15, fz + 0.3], [0.5, 2.3, 0.9], "#C8826A", "brique", undefined, null, undefined, "cheminee"); bx(L, [fx, 2.45, fz + 0.3], [2.9, 0.4, 1.1], "#8A5A34", "bois", undefined, null, undefined, "cheminee"); bx(L, [fx, 4.3, fz + 0.1], [1.9, 3.5, 0.6], "#C8826A", "brique", undefined, null, undefined, "cheminee"); bx(L, [fx, 1.1, fz + 0.02], [1.7, 2.3, 0.1], "#3A2A2A", "brique", undefined, null, undefined, false); for (let i = 0; i < 3; i++) cy(L, [fx - 0.3 + i * 0.3, 0.16, fz + 0.35], [0.18, 0.9, 0.18], "#7A4A2A", "bois", [PI / 2, 0.3 * (i - 1), 0], null, undefined, false); for (const [q, k] of [[-0.9, 0], [0.0, 1], [0.85, 2]] as const) { if (k === 1) { cy(L, [fx, 2.95, fz + 0.4], [0.6, 0.6, 0.12], "#F6F1E6", "lisse", undefined, null, undefined, false); } else cy(L, [fx + q, 2.86, fz + 0.4], [0.24, 0.42, 0.24], "#E8A04A", "lisse", undefined, null, undefined, false); } }
  tapis(L, [0, 0, DI.tz], [5.6, 9.0], "#8A5AA8", "#F2D8A8"); // la table et sa nappe
  bx(L, [0, DI.th - 0.06, DI.tz], [DI.tw, 0.12, DI.tl], "#9A6A3E", "bois", undefined, null, undefined, "table"); pq(L, [0, DI.th + 0.008, DI.tz], [DI.tw + 0.06, DI.tl + 0.06], texVichy("#FFF9EE", "#E8788C", 22), { r: [-PI / 2, 0, 0], rug: 0.95 }); for (const q of [-1, 1]) { for (let i = 0; i < 28; i++) bx(L, [q * (DI.tw / 2 + 0.02 + 0.02 * Math.sin(i * 1.7)), DI.th - 0.24, DI.tz - DI.tl / 2 + ((i + 0.5) * DI.tl) / 28], [0.03, 0.48, DI.tl / 28 + 0.01], i % 2 ? "#FFF9EE" : "#EE98A6", "tissu", undefined, null, undefined, false); for (let i = 0; i < 9; i++) bx(L, [-DI.tw / 2 + ((i + 0.5) * DI.tw) / 9, DI.th - 0.24, DI.tz + q * (DI.tl / 2 + 0.02)], [DI.tw / 9 + 0.01, 0.48, 0.03], i % 2 ? "#FFF9EE" : "#EE98A6", "tissu", undefined, null, undefined, false); for (const r of [-1, 1]) bx(L, [q * (DI.tw / 2 - 0.16), 0.62, DI.tz + r * (DI.tl / 2 - 0.2)], [0.16, 1.24, 0.16], "#8A5C34", "bois", undefined, null, undefined, "pied de table"); }
  for (const q of [-1, 1]) for (const z of DI.fz) { for (const r of [-1, 1]) for (let i = 0; i < 3; i++) bx(L, [q * (x - 0.26 - 0.05 * (i % 2)), 2.75, z + r * (1.2 - i * 0.16)], [0.08, 3.0, 0.18], i % 2 ? "#F2F6F0" : "#FFFFFF", "tissu", undefined, null, undefined, false); tube(L, [q * (x - 0.26), 4.25, z - 1.4], [q * (x - 0.26), 4.25, z + 1.4], 0.06, "#8A6A3A", "metal"); }
  commode(L, tr(null, [x - 0.55, 0, -4.4], [0, -PI / 2, 0]), [1.6, 1.5, 0.8], "#A8703E"); plante(L, [x - 0.55, 1.5, -4.4], 1.0, 0.4, "#5A8AA0", 5);
  // dehors : le soleil, l'herbe, les maisons d'en face
  bx(L, [0, -0.35, 0], [60, 0.3, 60], "#9AB85A", "herbe", undefined, null, undefined, false); for (const q of [-1, 1]) { maison(L, tr(null, [q * 15, 0, 2], [0, (-q * PI) / 2, 0]), { l: 9, h: 6, p: 4, c: q > 0 ? "#F2C98E" : "#E79A7A", toit: "#B8583E", volets: "#5E86B8" }); arbre(L, [q * 9.6, 0, -2.6], 4.4, 0.7, { g: q * 3 }); }
  return L;
}
export const fixe = memoLieu((ou) => (ou === "rue" ? rue(false) : ou === "rueSoir" ? rue(true) : ou === "cuisine" ? cuisine(false) : ou === "dessous" ? cuisine(true) : dimanche()));

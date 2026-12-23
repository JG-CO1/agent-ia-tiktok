/**
 * « Le p'tit déj » (metro) — LA STATION FANTÔME : voûte de petits carreaux jaunis, quai poussiéreux, vieux bancs, horloge arrêtée, affiches effacées, plaque dont les
 * lettres sont tombées, câbles qui pendent. Deux états : « noir » (fermée depuis quarante ans) et « fete » (réveillée). La petite table de papa ; la grande tablée. PUR.
 */
import { bx, cable, cy, liste, pq, sp, tube, type ListeO } from "../atelier/dessin";
import { banc, chaise, repere } from "../atelier/decors";
import { alea, tr, type M4, type V3 } from "../fleurs/poses";
import { BANQ, FOND, LONG, QUAI } from "./histoire";
import { N, PI, al, base, memo, nuance, sombre } from "./outils";
import { texCadran, texCarreaux, texJournal, texLivre, texVichy, texVieille } from "./toile";

const ZC = 3.5, RA = 7.1, YB = 1.6, RB = 5.3, NF = 12;
/** Point de la voûte à l'angle `a` (0 = mur du quai, π = mur d'en face). */
export const voute = (a: number, r = 0): [number, number] => [ZC + (RA - r) * Math.cos(a), YB + (RB - r) * Math.sin(a)];
/** Horloge suspendue. */
export const HORLOGE: V3 = [-1.0, 4.35, 7.3];
export const NEONS = Array.from({ length: 9 }, (_, i) => -14.4 + i * 3.6);

function commun(k: number): ListeO {
  const L = liste();
  for (let i = 0; i < 6; i++) {
    const l = (2 * LONG) / 6, x = -LONG + (i + 0.5) * l;
    bx(L, [x, -0.2, (QUAI + FOND) / 2], [l, 0.4, FOND - QUAI], "#A49A88", "carrelage", undefined, null, undefined, "sol"); bx(L, [x, -0.02, QUAI + 0.22], [l, 0.06, 0.44], "#D8CDB2", "pierre", undefined, null, undefined, N); bx(L, [x, 0.012, QUAI + 0.66], [l, 0.05, 0.26], "#E0A93A", "beton", undefined, null, undefined, N);
    bx(L, [x, -0.6, QUAI + 0.05], [l, 0.8, 0.12], "#6E675A", "beton", undefined, null, undefined, N); bx(L, [x, -1.15, -0.3], [l, 0.2, 6.2], "#4A463F", "pave", undefined, null, undefined, "sol");
    for (const z of [-0.95, 0.95]) bx(L, [x, -0.96, z], [l, 0.16, 0.12], "#8A7F74", "metal", undefined, null, undefined, N); for (let q = 0; q < 6; q++) bx(L, [x - l / 2 + (q + 0.5) * (l / 6), -1.04, 0], [0.34, 0.1, 2.9], "#5A4636", "bois", undefined, null, undefined, N);
    bx(L, [x, 0.72, FOND + 0.12], [l, 1.44, 0.3], "#1F6E66", "carrelage", undefined, null, undefined, "mur"); bx(L, [x, 1.5, FOND + 0.02], [l, 0.16, 0.34], "#B8863A", "lisse", undefined, null, undefined, N);
    bx(L, [x, 0.2, -3.75], [l, 2.8, 0.3], "#1F6E66", "carrelage", undefined, null, undefined, "mur");
  }
  // la voûte : facettes de petits carreaux
  for (let j = 0; j < NF; j++) {
    const a0 = (PI * j) / NF, a1 = (PI * (j + 1)) / NF, [z0, y0] = voute(a0), [z1, y1] = voute(a1), h = Math.hypot(z1 - z0, y1 - y0);
    for (let i = 0; i < 3; i++) L.p.push({ m: base([-LONG + (i + 0.5) * ((2 * LONG) / 3), (y0 + y1) / 2, (z0 + z1) / 2], [-1, 0, 0], [0, y1 - y0, z1 - z0], (2 * LONG) / 3 + 0.02, h + 0.04), tex: texCarreaux(k, [6, 1], (j * 2 + i) % 3), rug: 0.34 });
  }
  for (const x of [-LONG + 0.1, -5.7, 5.7, LONG - 0.1]) for (let j = 0; j < NF; j++) { // arcs
    const a0 = (PI * j) / NF, a1 = (PI * (j + 1)) / NF, [z0, y0] = voute(a0, 0.08), [z1, y1] = voute(a1, 0.08);
    bx(L, [x, (y0 + y1) / 2, (z0 + z1) / 2], [0.56, Math.hypot(z1 - z0, y1 - y0) + 0.06, 0.16], "#2A7A70", "sans", [Math.atan2(z1 - z0, y1 - y0), 0, 0], null, undefined, N);
  }
  // le bout du quai : mur, grille fermée, tunnel noir
  for (const s of [-1, 1]) {
    bx(L, [s * (LONG + 0.2), 3.4, 7.4], [0.3, 7.2, 7.2], "#CDBF9A", "carrelage", undefined, null, undefined, "mur"); bx(L, [s * (LONG + 0.4), 2.2, 0], [0.2, 7.4, 8.2], "#07080C", "sans", undefined, null, undefined, N); bx(L, [s * (LONG + 0.2), 5.6, 0], [0.3, 3.0, 8.0], "#CDBF9A", "carrelage", undefined, null, undefined, N);
    bx(L, [s * (LONG + 0.02), 1.7, 7.6], [0.16, 3.4, 2.6], "#14181E", "mat", undefined, null, undefined, N); for (let i = 0; i < 9; i++) tube(L, [s * (LONG - 0.1), 0, 6.4 + i * 0.3], [s * (LONG - 0.1), 3.3, 6.4 + i * 0.3], 0.07, "#6A6458", "metal"); for (const y of [0.4, 1.7, 3.0]) bx(L, [s * (LONG - 0.1), y, 7.6], [0.08, 0.12, 2.6], "#6A6458", "metal", undefined, null, undefined, N);
  }
  // affiches effacées, plaque aux lettres tombées, bancs
  [-10.6, -3.2, 3.2, 10.6].forEach((x, i) => { const z = FOND - 0.14; for (const [dx, dy, l, h] of [[0, 1.06, 2.3, 0.14], [0, -1.06, 2.3, 0.14], [-1.1, 0, 0.14, 2.2], [1.1, 0, 0.14, 2.2]]) bx(L, [x + dx, 2.75 + dy, z - 0.18], [l, h, 0.16], "#B8762E", "lisse", undefined, null, undefined, N); pq(L, [x, 2.75, z - 0.2], [2.1, 2.05], texVieille(i, k), { r: [0, PI, 0], rug: 0.9 }); });
  for (const x of [-7, 7]) { bx(L, [x, 3.0, FOND - 0.34], [3.4, 0.86, 0.1], "#2E4A86", "lisse", undefined, null, undefined, N); for (const y of [-0.4, 0.4]) bx(L, [x, 3.0 + y, FOND - 0.4], [3.4, 0.07, 0.05], "#D8D2BE", "lisse", undefined, null, undefined, N); for (let i = 0; i < 7; i++) if (i % 3) bx(L, [x - 1.2 + i * 0.4, 3.0, FOND - 0.4], [0.24, 0.4, 0.02], "#44609C", "lisse", undefined, null, undefined, N); }
  for (const x of [-13, -6.8, 6.8]) banc(L, repere([x, 0, FOND - 0.75], PI), 3.0, "#7A5436");
  // distributeur rouillé, chariot, seau, escabeau
  bx(L, [0, 1.3, FOND - 0.5], [1.3, 2.6, 0.7], "#8A4636", "tole", undefined, null, undefined, "distributeur"); bx(L, [0, 1.75, FOND - 0.87], [0.9, 1.1, 0.05], "#2A2A2E", "lisse", undefined, null, undefined, N); for (let i = 0; i < 6; i++) bx(L, [-0.25 + 0.25 * (i % 3), 1.95 - 0.4 * Math.floor(i / 3), FOND - 0.91], [0.16, 0.26, 0.04], ["#A07A3A", "#7A5A4A", "#5E7A74"][i % 3], "mat", undefined, null, undefined, N); bx(L, [0.2, 0.7, FOND - 0.87], [0.6, 0.3, 0.06], "#1E1E22", "mat", undefined, null, undefined, N);
  cy(L, [2.2, 0.22, FOND - 0.6], [0.44, 0.44, 0.44], "#7A8290", "tole", undefined, null, undefined, "seau"); for (let i = 0; i < 16; i++) pq(L, [-15 + 30 * al(i * 3 + 1), 0.025 + 0.002 * i, 3.6 + 6.4 * al(i * 7 + 2)], [0.34 + 0.2 * al(i), 0.4], texJournal(i % 2), { r: [-PI / 2, 0, 6 * al(i * 5)], rug: 0.95 });
  // câbles qui pendent de la voûte
  for (const [x, z, h] of [[-8.6, 8.6, 1.3], [4.4, 9.0, 1.6], [9.4, 5.2, 1.0], [-3.6, 9.4, 1.1]]) { const y = YB + RB * Math.sqrt(1 - ((z - ZC) / RA) ** 2) - 0.1; cable(L, [x - 1.2, y, z], [x + 1.0, y, z], h * 0.6, 0.06, "#2A2620"); tube(L, [x, y, z], [x + 0.15, y - h, z + 0.05], 0.05, "#2A2620"); }
  // supports des néons
  for (const x of NEONS) { for (const q of [-0.9, 0.9]) tube(L, [x + q, 6.72, 5.7], [x + q, 5.62, 5.7], 0.05, "#5A5A56", "metal"); bx(L, [x, 5.6, 5.7], [2.9, 0.12, 0.56], "#D9D2BE", "tole", undefined, null, undefined, N); }
  // la potence de l'horloge
  tube(L, [HORLOGE[0], HORLOGE[1], HORLOGE[2]], [HORLOGE[0], 6.6, HORLOGE[2]], 0.1, "#2E3038", "metal"); cy(L, HORLOGE, [1.5, 0.34, 1.5], "#2E3038", "metal", [0, 0, PI / 2], null, undefined, N);
  for (const s of [-1, 1]) pq(L, [HORLOGE[0] + s * 0.18, HORLOGE[1], HORLOGE[2]], [1.34, 1.34], texCadran(k > 0.9 ? 1 : 0.45), { r: [0, (s * PI) / 2, 0], alpha: true, rug: 0.4 });
  return L;
}
export const stationNoire = memo(() => sombre(commun(0.34), 0.42));
/** La station vue de la rame quand la caméra a reculé hors de la voiture : sans ce qui serait derrière ou devant elle (z < 1). */
export const stationQuai = memo(() => { const L = liste(), S = stationNoire(), o = (q: { m: { elements: ArrayLike<number> } }) => q.m.elements[14] > 1; for (const k of ["b", "c", "s"] as const) for (const q of S[k]) if (o(q)) L[k].push(q); for (const q of S.p) if (o(q)) L.p.push(q); return L; });
export const stationFete = memo(() => { const L = commun(1); tablee(L); return L; });

/** Aiguilles de l'horloge : heure et minute (tours). */
export function aiguilles(L: ListeO, mn: number): void {
  for (const s of [-1, 1]) for (const [a, l, e] of [[(mn / 60 / 12) * 2 * PI, 0.36, 0.1], [(mn / 60) * 2 * PI, 0.54, 0.065]]) { const M = tr(null, [HORLOGE[0] + s * 0.21, HORLOGE[1], HORLOGE[2]], [0, (s * PI) / 2, 0]); const R = tr(M, [0, 0, 0], [0, 0, -a]); bx(L, [0, l / 2 - 0.05, 0.02], [e, l, 0.05], "#1A1E2A", "mat", undefined, R, undefined, N); }
}
/** Un tube néon : éteint, clignotant, allumé (`on` 0..1). */
export function neon(L: ListeO, x: number, on: number): void { for (const z of [5.58, 5.82]) bx(L, [x, 5.5, z], [2.7, 0.1, 0.12], on > 0.05 ? "#FFF0CF" : "#8E8A7C", on > 0.05 ? "lum" : "lisse", undefined, null, 0.4 + 2.0 * on, N); }

// ------------------------------------------------------------------ Vaisselle
/** Bol (posé en 0) : cinq anneaux qui s'évasent, liseré ; `ebreche` : un éclat au bord. */
export function bol(L: ListeO, M: M4, o: { c?: string; plein?: string; ebreche?: boolean; e?: number } = {}): void {
  const c = o.c ?? "#3E7CC8", Q = tr(M, [0, 0, 0], undefined, o.e ?? 1), R = [0.24, 0.34, 0.42, 0.48, 0.52];
  cy(L, [0, 0.02, 0], [0.24, 0.05, 0.24], nuance(c, 0.85), "lisse", undefined, Q, undefined, N);
  R.forEach((r, i) => cy(L, [0, 0.07 + i * 0.066, 0], [r, 0.07, r], i === 3 ? "#F4EFE4" : c, "lisse", undefined, Q, undefined, N));
  cy(L, [0, 0.372, 0], [0.44, 0.02, 0.44], o.plein ?? "#4A2A18", "lisse", undefined, Q, undefined, N);
  if (o.ebreche) { bx(L, [0.17, 0.345, 0.2], [0.13, 0.1, 0.1], "#F4EFE4", "mat", [0, 0.75, 0.4], Q, undefined, N); bx(L, [0.18, 0.385, 0.215], [0.1, 0.05, 0.09], "#1C2430", "mat", [0, 0.75, 0.4], Q, undefined, N); }
}
/** Gobelets et tasses des passagers. */
export function gobelet(L: ListeO, M: M4, k: "etoile" | "carton" | "fleur" | "alu" | "brique" | "biberon" | "vert" | "rouge"): void {
  const cyl = (y: number, d: number, h: number, c: string, f: "lisse" | "mat" | "metal" | "papier" = "lisse") => cy(L, [0, y, 0], [d, h, d], c, f, undefined, M, undefined, N);
  if (k === "etoile") { cyl(0.18, 0.36, 0.36, "#1F2F78"); cyl(0.365, 0.38, 0.04, "#F2C23C"); cyl(0.372, 0.31, 0.04, "#5A3320"); for (let i = 0; i < 5; i++) { const a = i * 1.257 + 0.3; for (const r of [0, PI / 4]) bx(L, [Math.sin(a) * 0.182, 0.18 + 0.06 * (i % 2 ? 1 : -1), Math.cos(a) * 0.182], [0.085, 0.085, 0.03], "#FFD84A", "mat", [0, a, r], M, undefined, N); } }
  else if (k === "carton") { cyl(0.18, 0.3, 0.36, "#C89A66", "papier"); cyl(0.18, 0.325, 0.16, "#7A5230", "papier"); cyl(0.38, 0.33, 0.05, "#F4EFE4"); }
  else if (k === "fleur") { cyl(0.14, 0.36, 0.28, "#F6E9EE"); cyl(0.285, 0.31, 0.02, "#A8642A"); bx(L, [0.24, 0.14, 0], [0.13, 0.18, 0.06], "#F6E9EE", "lisse", undefined, M, undefined, N); for (let i = 0; i < 5; i++) { const a = i * 1.257; sp(L, [Math.sin(a) * 0.18, 0.15, Math.cos(a) * 0.18], [0.1, 0.1, 0.03], i % 2 ? "#E8506E" : "#7AA8E0", "mat", [0, a, 0], M); } }
  else if (k === "alu") { cyl(0.2, 0.28, 0.4, "#C6CCD6", "metal"); cyl(0.4, 0.3, 0.05, "#3A4252"); }
  else if (k === "brique") { bx(L, [0, 0.2, 0], [0.24, 0.4, 0.2], "#F28A2E", "papier", undefined, M, undefined, N); bx(L, [0, 0.2, 0], [0.245, 0.16, 0.205], "#FFF3D8", "papier", undefined, M, undefined, N); cy(L, [0.05, 0.48, 0.03], [0.05, 0.2, 0.05], "#FFFFFF", "mat", [0, 0, -0.2], M, undefined, N); }
  else if (k === "biberon") { cyl(0.13, 0.17, 0.26, "#F8F2E6"); cyl(0.27, 0.19, 0.05, "#5ABCE0"); cyl(0.33, 0.08, 0.09, "#F2C08A"); }
  else { cyl(0.17, 0.32, 0.34, k === "vert" ? "#3E9A5A" : "#D8443A"); cyl(0.345, 0.27, 0.02, "#4A2A18"); bx(L, [0.21, 0.17, 0], [0.12, 0.2, 0.06], k === "vert" ? "#3E9A5A" : "#D8443A", "lisse", undefined, M, undefined, N); }
}
/** Thermos à étoiles. */
export function thermos(L: ListeO, M: M4, bouchon = false): void {
  cy(L, [0, 0.42, 0], [0.38, 0.8, 0.38], "#1F2F78", "lisse", undefined, M, undefined, N); cy(L, [0, 0.05, 0], [0.4, 0.1, 0.4], "#F2C23C", "lisse", undefined, M, undefined, N); cy(L, [0, 0.8, 0], [0.4, 0.06, 0.4], "#F2C23C", "lisse", undefined, M, undefined, N); cy(L, [0, 0.9, 0], [0.24, 0.16, 0.24], "#C6CCD6", "metal", undefined, M, undefined, N);
  if (bouchon) { cy(L, [0, 0.98, 0], [0.36, 0.3, 0.36], "#1F2F78", "lisse", undefined, M, undefined, N); }
  for (let i = 0; i < 9; i++) { const a = i * 2.2, y = 0.2 + 0.065 * i; for (const r of [0, PI / 4]) bx(L, [Math.sin(a) * 0.192, y, Math.cos(a) * 0.192], [0.09, 0.09, 0.03], "#FFD84A", "mat", [0, a, r], M, undefined, N); }
}
export function croissant(L: ListeO, p: V3, ry = 0, e = 1): void {
  const M = tr(null, p, [0, ry, 0], e);
  for (let i = -3; i <= 3; i++) { const a = i * 0.42, w = 0.2 - 0.028 * Math.abs(i) ** 1.2; sp(L, [Math.sin(a) * 0.26, 0.08, 0.26 - Math.cos(a) * 0.26], [0.16, w, w * 1.15], i % 2 ? "#D8893A" : "#C2742A", "mat", [0, -a, 0], M); }
}
/** La lampe de papa : pied de laiton, abat-jour crème allumé. Ampoule à +0,8. */
export const LAMPE_D: V3 = [0.5, 0, -0.18], E_LAMPE = 0.72;
export function lampe(L: ListeO, q: V3, on = 1): void {
  const M0 = tr(null, q, undefined, E_LAMPE), p: V3 = [0, 0, 0];
  cy(L, [p[0], p[1] + 0.03, p[2]], [0.42, 0.06, 0.42], "#B8863A", "metal", undefined, M0, undefined, N); cy(L, [p[0], p[1] + 0.32, p[2]], [0.09, 0.56, 0.09], "#B8863A", "metal", undefined, M0, undefined, N);
  for (let i = 0; i < 5; i++) { const r = 0.74 - i * 0.075; cy(L, [p[0], p[1] + 0.6 + i * 0.085, p[2]], [r, 0.09, r], on > 0.05 ? "#FFC46A" : "#C8B48A", on > 0.05 ? "lum" : "tissu", undefined, M0, (1.5 - 0.13 * i) * (0.4 + 0.6 * on), N); }
  cy(L, [p[0], p[1] + 0.555, p[2]], [0.76, 0.03, 0.76], "#E8504A", "tissu", undefined, M0, undefined, N);
}
export type SpecTable = { nappe?: string | null; livre?: boolean; fleurs?: boolean; lampe?: number; /** lampe décalée */ lx?: number; leve?: number; croissants?: boolean };
export const H_TAB = 1.06;
/** La petite table pliante, son tabouret, ce qu'il y a dessus. Centre `c` (au sol) ; `leve` 0..1 : la nappe vole encore. */
export function petiteTable(L: ListeO, c: V3, o: SpecTable = {}, assise: V3 | null = null): void {
  const h = H_TAB, M = repere(c);
  bx(L, [0, h - 0.04, 0], [1.5, 0.08, 1.1], "#9A6A3E", "bois", undefined, M, undefined, "table"); for (const x of [-1, 1]) { tube(L, [c[0] + x * 0.62, 0, c[2] - 0.42], [c[0] - x * 0.62, h - 0.08, c[2] - 0.42], 0.07, "#C4CBD6", "metal"); tube(L, [c[0] + x * 0.62, 0, c[2] + 0.42], [c[0] - x * 0.62, h - 0.08, c[2] + 0.42], 0.07, "#C4CBD6", "metal"); }
  if (o.nappe !== undefined && o.nappe !== null) {
    const u = o.leve ?? 0, y = h + 0.015 + 0.9 * u, tx = texVichy(o.nappe, [2.5, 1.9]), tv = texVichy(o.nappe, [2.5, 0.75]), tl = texVichy(o.nappe, [1.9, 0.75]), V = tr(M, [0, y, 0.25 * u], [-0.55 * u, 0, 0.12 * u]);
    pq(L, [0, 0, 0], [1.62, 1.22], tx, { r: [-PI / 2, 0, 0], M: V, rug: 0.95 }); if (u > 0.02) pq(L, [0, -0.012, 0], [1.62, 1.22], tx, { r: [PI / 2, 0, 0], M: V, rug: 0.95 });
    for (const s of [-1, 1]) { pq(L, [0, -0.235, s * 0.61], [1.62, 0.48], tv, { r: [s * 0.9 * u, s > 0 ? 0 : PI, 0], M: V, rug: 0.95 }); pq(L, [s * 0.81, -0.235, 0], [1.22, 0.48], tl, { r: [0, (s * PI) / 2, 0], M: V, rug: 0.95 }); }
  }
  const y = h + 0.03; if (o.lampe !== undefined) lampe(L, [c[0] + LAMPE_D[0] + (o.lx ?? 0), y, c[2] + LAMPE_D[2]], o.lampe);
  if (o.livre) livre(L, tr(null, [c[0] - 0.36, y + 0.06, c[2] - 0.2], [0, PI + 0.25, 0])); if (o.croissants) { cy(L, [c[0] - 0.05, y + 0.02, c[2] - 0.28], [0.5, 0.04, 0.5], "#F4EFE4", "lisse", undefined, null, undefined, N); croissant(L, [c[0] - 0.05, y + 0.04, c[2] - 0.34], 0.3); }
  if (o.fleurs) bouquet(L, [c[0] - 0.12, y, c[2] + 0.22]);
  if (assise) { const [x, , z] = assise; cy(L, [x, 0.4, z], [0.8, 0.12, 0.8], "#C8503E", "cuir", undefined, null, undefined, "tabouret"); for (let i = 0; i < 4; i++) { const a = i * 1.57 + 0.78; tube(L, [x + Math.sin(a) * 0.34, 0, z + Math.cos(a) * 0.34], [x + Math.sin(a) * 0.2, 0.36, z + Math.cos(a) * 0.2], 0.07, "#8A93A2", "metal"); } }
}
/** Le gros livre, à plat (couverture vers le haut) dans le repère `M`. */
export function livre(L: ListeO, M: M4, marque = false): void {
  bx(L, [0, 0, 0], [0.62, 0.13, 0.8], "#F2EAD6", "papier", undefined, M, undefined, N); for (const s of [-1, 1]) bx(L, [0, s * 0.075, 0], [0.68, 0.035, 0.86], "#24408A", "cuir", undefined, M, undefined, N); bx(L, [-0.33, 0, 0], [0.05, 0.18, 0.86], "#1B3170", "cuir", undefined, M, undefined, N);
  pq(L, [0, 0.0955, 0], [0.66, 0.84], texLivre(), { r: [-PI / 2, 0, 0], M, rug: 0.5 });
  if (marque) bx(L, [0.12, 0.02, 0.5], [0.24, 0.02, 0.3], "#FFE98A", "papier", undefined, M, undefined, N);
}
export function bouquet(L: ListeO, p: V3): void {
  cy(L, [p[0], p[1] + 0.17, p[2]], [0.2, 0.34, 0.2], "#8AC4D8", "lisse", undefined, null, undefined, N); const C = ["#F6D03A", "#F0614A", "#F08AB0", "#FFFFFF", "#8A6AD0"];
  for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.07 + 0.13 * al(i), y = p[1] + 0.52 + 0.16 * al(i * 3); tube(L, [p[0], p[1] + 0.3, p[2]], [p[0] + Math.sin(a) * r, y, p[2] + Math.cos(a) * r], 0.05, "#4E8E4A"); sp(L, [p[0] + Math.sin(a) * r * 1.2, y + 0.04, p[2] + Math.cos(a) * r * 1.2], [0.19, 0.16, 0.19], C[i % 5], "laine"); }
}

// ------------------------------------------------------------------ La grande tablée du réveil
export const SEATS = Array.from({ length: 7 }, (_, i) => BANQ.x0 + 1.3 + i * 2.42);
function tablee(L: ListeO): void {
  const { x0, x1, z, l, h } = BANQ, n = 3, w = (x1 - x0) / n;
  for (let i = 0; i < n; i++) {
    const x = x0 + (i + 0.5) * w; bx(L, [x, h - 0.06, z], [w, 0.12, l], "#A8743E", "bois", undefined, null, undefined, "grande table"); for (const q of [-1, 1]) for (const s of [-1, 1]) bx(L, [x + q * (w / 2 - 0.3), (h - 0.1) / 2, z + s * (l / 2 - 0.25)], [0.16, h - 0.1, 0.16], "#7A5230", "bois", undefined, null, undefined, N);
    pq(L, [x, h + 0.012, z], [w, l + 0.12], texVichy("#D8362E", [w * 1.55, (l + 0.12) * 1.55]), { r: [-PI / 2, 0, 0], rug: 0.95 }); for (const s of [-1, 1]) pq(L, [x, h - 0.24, z + s * (l / 2 + 0.06)], [w, 0.52], texVichy("#D8362E", [w * 1.55, 0.8]), { r: [0, s > 0 ? 0 : PI, 0], rug: 0.95 });
  }
  for (const [x, s] of [[x0, -1], [x1, 1]]) pq(L, [x + s * 0.01, h - 0.24, z], [l + 0.12, 0.52], texVichy("#D8362E", [(l + 0.12) * 1.55, 0.8]), { r: [0, (s * PI) / 2, 0], rug: 0.95 });
  const G = ["fleur", "vert", "rouge", "fleur", "vert", "rouge", "fleur"] as const, B = ["#3E7CC8", "#E8A03A", "#4E9A6A", "#D8506A", "#7A5AB8", "#3E9AA8", "#E8764A"];
  SEATS.forEach((x, i) => {
    for (const s of [-1, 1]) { if (s < 0 || i !== 3) chaise(L, repere([x, 0, z + s * 1.62], s > 0 ? PI : 0), undefined, ["#B8743E", "#4E8A84", "#C8604A"][(i + (s > 0 ? 1 : 0)) % 3]); if (s < 0 || i !== 3) bol(L, tr(null, [x + 0.12, h + 0.02, z + s * 0.62]), { c: B[(i + (s > 0 ? 3 : 0)) % 7], plein: i % 2 ? "#6A3A20" : "#4A2A18" }); }
    if (i % 2 === 0) { cy(L, [x + 1.0, h + 0.05, z], [0.86, 0.06, 0.86], "#C89A5A", "laine", undefined, null, undefined, N); for (let q = 0; q < 5; q++) croissant(L, [x + 1.0 + 0.2 * Math.sin(q * 1.4), h + 0.08 + 0.07 * (q > 2 ? 1 : 0), z + 0.2 * Math.cos(q * 1.4)], q * 1.3, 0.9); }
    else { bouquet(L, [x + 1.1, h + 0.02, z + 0.1]); cy(L, [x + 0.5, h + 0.25, z - 0.1], [0.32, 0.46, 0.32], "#F4EFE4", "lisse", undefined, null, undefined, N); bx(L, [x + 0.72, h + 0.27, z - 0.1], [0.14, 0.26, 0.06], "#F4EFE4", "lisse", undefined, null, undefined, N); }
    gobelet(L, tr(null, [x - 0.42, h + 0.02, z + 0.3]), G[i]); cy(L, [x - 0.1, h + 0.13, z - 0.02], [0.24, 0.22, 0.24], i % 2 ? "#C8323A" : "#E88A2A", "lisse", undefined, null, undefined, N); cy(L, [x - 0.1, h + 0.26, z - 0.02], [0.26, 0.05, 0.26], "#F4EFE4", "tissu", undefined, null, undefined, N);
  });
  for (const x of [x0 + 2.6, x1 - 3.2]) for (let i = 0; i < 3; i++) bx(L, [x + 0.18 * i, h + 0.1, z + 0.55 - 0.06 * i], [0.16, 0.14, 0.95], "#D89A4A", "mat", [0, 0.5, 0], null, undefined, N); // baguettes
}
/** Guirlandes : fanions et ampoules, allumées au passage de la vague `vx`. */
export function guirlandes(L: ListeO, T: number, vx: number): void {
  const C = ["#F0614A", "#FFC23A", "#3E9AA8", "#F08AB0", "#6AB858"];
  for (const [z, y] of [[4.3, 5.2], [8.3, 4.9]]) for (let j = 0; j < 4; j++) {
    const xa = -14 + j * 7.2, P = cable(L, [xa, y, z], [xa + 7.2, y, z], 0.75, 0.05, "#3A3430", 8);
    P.slice(0, 8).forEach((p, i) => { const q = P[i + 1], m: V3 = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, z]; if (i % 2) bx(L, [m[0], m[1] - 0.24, z], [0.34, 0.34, 0.05], C[(i + j) % 5], "tissu", [0, 0, PI / 4 + 0.12 * Math.sin(T * 2 + i)], null, undefined, N); else { const on = p[0] < vx; sp(L, [m[0], m[1] - 0.14, z], [0.2, 0.24, 0.2], on ? "#FFD98A" : "#6A6458", on ? "lum" : "lisse", undefined, null, 2.2); } });
  }
}
void alea;

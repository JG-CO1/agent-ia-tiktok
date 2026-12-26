/** « Petit rugissement ? » (humour-lionceau) — les décors fixes : la rue de « T'as mangé ? » (son clocher a pris un coup de rugissement), la chambre de Léo, l'intérieur de l'armoire, le jardin la nuit, la photo de classe. */
import { memoLieu } from "../atelier/Scene";
import { fixe as fixeTM } from "../tasmange/lieux";
import { CH, DA, MIR, PI, alea, pt, tr, type M4, type V3 } from "./histoire";
import { affiche, arbre, bx, chaise, cy, etagere, fenetre, liste, maison, nuance, plante, pq, sol, sp, table, tapis, touffes, tube, type ListeO } from "./outils";
import { texArdoise, texDemain, texEtoiles, texPhoto } from "./toile";

/** Copie d'une liste, déplacée d'un bloc par `R` (`garde` choisit les pièces). */
export function bouge(dst: ListeO, src: ListeO, R: M4 | null, garde: (m: M4) => boolean = () => true): void {
  for (const k of ["b", "c", "s", "p"] as const) for (const q of src[k] as Array<{ m: M4 }>) if (garde(q.m)) (dst[k] as Array<{ m: M4 }>).push(R ? { ...q, m: q.m.clone().premultiply(R) } : q);
}
export const autour = (c: V3, r: V3, d: V3 = [0, 0, 0]): M4 => tr(tr(null, [c[0] + d[0], c[1] + d[1], c[2] + d[2]], r), [-c[0], -c[1], -c[2]]);
function rue(): ListeO {
  const L = liste(), S = fixeTM("rue"), tour = (m: M4) => m.elements[14] < -25.3 && Math.abs(m.elements[12] - 0.4) < 2.4 && m.elements[13] > 0.4 && m.elements[13] < 40;
  bouge(L, S, null, (m) => !tour(m)); bouge(L, S, autour([0.4, 0, -27.5], [0, 0, -0.26]), tour); return L;
}
function chambre(): ListeO {
  const L = liste(), c = "#6684C4", { x0, x1, z, h } = CH, a = MIR.x - MIR.l / 2, b = MIR.x + MIR.l / 2, W = (p: V3, s: V3, n = "mur") => bx(L, p, s, c, "platre", undefined, null, undefined, n);
  sol(L, 0.2, 1.5, 8.6, 7.4, "#B07A4E", "parquet"); bx(L, [0.2, -0.16, -4.2], [8.6, 0.3, 4.6], "#8A6244", "parquet", undefined, null, undefined, false);
  W([(x0 + a) / 2, h / 2, z - 0.1], [a - x0, h, 0.2]); W([(b + x1) / 2, h / 2, z - 0.1], [x1 - b, h, 0.2]); W([MIR.x, (h + MIR.y + MIR.h) / 2, z - 0.1], [MIR.l, h - MIR.y - MIR.h, 0.2]); W([MIR.x, MIR.y / 2, z - 0.1], [MIR.l, MIR.y, 0.2]); W([x0 - 0.1, h / 2, 1.5], [0.2, h, 7.2]); W([x1 + 0.1, h / 2, 1.5], [0.2, h, 7.2]);
  pq(L, [(b + x1) / 2, h / 2 + 0.4, z + 0.012], [x1 - b, x1 - b], texEtoiles(), { rug: 0.95 }); bx(L, [0.2, 0.12, z + 0.05], [7.8, 0.24, 0.08], "#EEF0F6", "bois", undefined, null, undefined, false);
  // de l'autre côté du miroir : la même chambre, plus sombre
  bx(L, [MIR.x, h / 2, -6.1], [5.2, h, 0.2], "#54709E", "platre", undefined, null, undefined, false); pq(L, [MIR.x, 2.6, -5.98], [4.6, 4.6], texEtoiles(), { rug: 0.95 }); for (const s of [-1, 1]) bx(L, [MIR.x + s * 2.4, h / 2, -4.1], [0.2, h, 4.0], "#4A6492", "platre", undefined, null, undefined, false);
  // le mur de derrière (vu depuis le miroir) : la porte, une affiche, une veilleuse
  W([(x0 + x1) / 2, h / 2, 5.3], [x1 - x0, h, 0.2]); bx(L, [(x0 + x1) / 2, 0.12, 5.18], [x1 - x0, 0.24, 0.06], "#EEF0F6", "bois", undefined, null, undefined, false); pq(L, [0.2, h / 2 + 0.4, 5.19], [7.4, 4.4], texEtoiles(), { r: [0, PI, 0], rug: 0.95 }); bx(L, [-2.6, 1.6, 5.17], [1.5, 3.2, 0.08], "#F2E8D4", "bois", undefined, null, undefined, false); for (const y of [0.85, 2.3]) bx(L, [-2.6, y, 5.12], [1.1, 1.15, 0.05], "#E0D2B4", "bois", undefined, null, undefined, false); sp(L, [-2.02, 1.5, 5.08], [0.13, 0.13, 0.13], "#E8C050", "metal"); affiche(L, [-0.55, 2.9, 5.16], PI, [0.9, 1.15], texDemain(), 0.03); etagere(L, tr(null, [3.0, 0, 4.95], [0, PI, 0]), [1.7, 1.7, 0.4], 9, "#8A5A3A");
  // le cadre du miroir
  const f = "#E8B84E", ym = MIR.y + MIR.h / 2; for (const s of [-1, 1]) bx(L, [MIR.x + s * (MIR.l / 2 + 0.05), ym, z + 0.06], [0.2, MIR.h + 0.3, 0.2], f, "metal", undefined, null, undefined, "miroir"); for (const y of [MIR.y - 0.05, MIR.y + MIR.h + 0.05]) bx(L, [MIR.x, y, z + 0.06], [MIR.l + 0.3, 0.2, 0.2], f, "metal", undefined, null, undefined, "miroir"); for (const s of [-1, 1]) for (const y of [MIR.y - 0.05, MIR.y + MIR.h + 0.05]) sp(L, [MIR.x + s * (MIR.l / 2 + 0.05), y, z + 0.12], [0.3, 0.3, 0.26], nuance(f, 1.1), "metal");
  tapis(L, [-0.6, 0, 1.0], [3.4, 2.4], "#E8745A", "#F6D9A0"); fenetre(L, [3.35, 3.2, z + 0.06], 0, 1.0, 1.7, { dehors: "#22346E", lum: 0.6, rideau: "#F2B45A" }); affiche(L, [0.05, 3.35, z + 0.03], 0, [0.62, 0.78], texDemain(), 0.04);
  etagere(L, tr(null, [-3.2, 0, 1.6], [0, PI / 2, 0]), [1.6, 2.2, 0.5], 6, "#8A5A3A"); sp(L, [-2.7, 0.24, 0.5], [0.48, 0.48, 0.48], "#F2C440", "lisse"); for (const s of [-1, 1]) bx(L, [-0.2 + 0.2 * s, 0.09, 2.2 + 0.1 * s], [0.22, 0.17, 0.5], "#F2842A", "cuir", [0, 0.3 * s, 0], null, undefined, false);
  return L;
}
/** Un manteau sur son cintre. */
export function manteau(L: ListeO, p: V3, c: string, ry = 0, e = 1, penche = 0): void {
  const M = tr(null, p, [penche, ry, 0], e); cy(L, [0, 0.02, 0], [0.04, 0.34, 0.04], "#C8CCD4", "metal", undefined, M, undefined, false); bx(L, [0, -0.2, 0], [0.86, 0.16, 0.34], c, "laine", undefined, M, undefined, false); bx(L, [0, -0.95, 0], [0.8, 1.5, 0.36], c, "laine", undefined, M, undefined, false); bx(L, [0, -1.7, 0], [0.88, 0.14, 0.4], nuance(c, 0.85), "laine", undefined, M, undefined, false);
  for (const s of [-1, 1]) { bx(L, [s * 0.5, -0.78, 0.02], [0.24, 1.15, 0.3], nuance(c, 0.92), "laine", [0, 0, s * 0.07], M, undefined, false); bx(L, [s * 0.14, -0.28, 0.19], [0.2, 0.34, 0.05], nuance(c, 1.16), "laine", [0, 0, s * 0.4], M, undefined, false); bx(L, [s * 0.22, -1.2, 0.19], [0.26, 0.05, 0.03], nuance(c, 0.7), "laine", undefined, M, undefined, false); }
  for (let i = 0; i < 4; i++) sp(L, [0.05, -0.55 - i * 0.28, 0.2], [0.09, 0.09, 0.05], "#F2D48A", "lisse", undefined, M);
}
function dedans(): ListeO {
  const L = liste(), b = "#9A6238", { l, h, z0 } = DA; bx(L, [0, -0.08, 0.6], [l + 0.4, 0.16, 4.4], nuance(b, 0.8), "bois", undefined, null, undefined, "sol"); bx(L, [0, h / 2, z0 - 0.08], [l + 0.4, h, 0.16], b, "bois", undefined, null, undefined, "armoire"); for (let i = 0; i < 6; i++) bx(L, [-l / 2 + (i + 0.5) * (l / 6), h / 2, z0 + 0.01], [0.03, h, 0.03], nuance(b, 0.62), "bois", undefined, null, undefined, false);
  for (const s of [-1, 1]) bx(L, [s * (l / 2 + 0.1), h / 2, 0.4], [0.2, h, 4.0], nuance(b, 0.88), "bois", undefined, null, undefined, "armoire"); bx(L, [0, h + 0.08, 0.4], [l + 0.4, 0.16, 4.0], nuance(b, 0.7), "bois", undefined, null, undefined, "armoire"); tube(L, [-l / 2, h - 0.3, -0.95], [l / 2, h - 0.3, -0.95], 0.09, "#D8B44A", "metal");
  [["#C8483A", -1.5], ["#3E6EA8", -1.02], ["#5E8A4A", -0.5]].forEach(([c, x], i) => manteau(L, [x as number, h - 0.4, -0.98], c as string, 1.2 - 0.1 * i, 0.98)); manteau(L, [1.62, h - 0.4, -0.98], "#7A5AA8", 1.3, 0.98);
  bx(L, [-0.66, 0.31, 0.6], [1.0, 0.62, 0.8], "#D8A468", "papier", undefined, null, undefined, "boite"); bx(L, [-0.66, 0.5, 1.006], [1.0, 0.06, 0.01], "#F4E2C0", "papier", undefined, null, undefined, false); for (const [x, z, c] of [[1.25, 0.9, "#E8506A"], [1.5, 1.0, "#E8506A"], [-1.45, 1.2, "#3E6EA8"]] as const) bx(L, [x, 0.1, z], [0.2, 0.18, 0.5], c, "cuir", [0, 0.2, 0], null, undefined, false);
  return L;
}
function nuit(): ListeO {
  const L = liste(); bx(L, [0, -0.15, 0], [60, 0.3, 60], "#5E8A4E", "herbe", undefined, null, undefined, "sol"); bx(L, [0, 0.01, 6], [1.7, 0.04, 11], "#C8B090", "pave", undefined, null, undefined, "sol"); touffes(L, -2.6, 6, 3.2, 6, 16, 0); touffes(L, 2.8, 6, 3.2, 6, 16, 0, "#5E9A46", 0, 40);
  [[-11, -9, 5.4, "#D8B8A0"], [11.5, -10, 6.4, "#C8D0B0"], [-17, -16, 7, "#E0C890"], [18, -17, 6.6, "#D8A890"]].forEach(([x, z, h, c], i) => maison(L, tr(null, [x as number, 0, z as number], [0, x as number > 0 ? -0.25 : 0.25, 0]), { l: 6, h: h as number, p: 4.6, c: c as string, toit: "#9A5038", volets: "#5E7A8A", etages: 2, lum: (j) => (alea(j * 5 + i) > 0.75 ? 0.7 : 0) }));
  arbre(L, [-6.6, 0, -4.4], 5.2, 0, { c: "#3E7A3A", g: 1 }); arbre(L, [7.4, 0, -5.4], 6.0, 0, { c: "#4A8440", g: 3 }); bx(L, [1.35, 0.55, 8.2], [0.16, 1.1, 0.16], "#6A4A32", "bois", undefined, null, undefined, "boite"); bx(L, [1.35, 1.2, 8.2], [0.5, 0.36, 0.62], "#D8483A", "tole", undefined, null, undefined, "boite");
  return L;
}
export const RANGS = { n: 6, c: 5, dy: 0.56, dz: 0.78, dx: 0.9 };
function classe(): ListeO {
  const L = liste(); sol(L, 0, 2, 16, 16, "#C89A62", "parquet"); bx(L, [0, 5.5, -6.3], [16, 11, 0.2], "#F2D9A4", "platre", undefined, null, undefined, "mur"); bx(L, [0, 0.7, -6.18], [16, 1.4, 0.06], "#8FB8A8", "bois", undefined, null, undefined, false); bx(L, [0, 1.42, -6.15], [16, 0.09, 0.1], "#FFF4DC", "bois", undefined, null, undefined, false);
  for (let r = 1; r < RANGS.n; r++) bx(L, [0, (r * RANGS.dy) / 2, -r * RANGS.dz], [4.9, r * RANGS.dy, RANGS.dz], r % 2 ? "#B8794A" : "#A86C40", "bois", undefined, null, undefined, "gradin");
  bx(L, [0, 7.0, -6.15], [5.2, 1.25, 0.08], "#C8483A", "bois", undefined, null, undefined, false); pq(L, [0, 7.0, -6.1], [5.0, 1.08], texPhoto(), { rug: 0.7 }); for (const s of [-1, 1]) { tube(L, [s * 2.4, 7.6, -6.1], [s * 1.9, 9.4, -6.1], 0.04, "#6A4A32"); plante(L, [s * 3.3, 0, -4.2], 1.9, 0); }
  // guirlande de fanions
  for (let i = 0; i < 13; i++) { const u = i / 12, x = -4.2 + 8.4 * u, y = 8.9 - 0.9 * Math.sin(u * PI); bx(L, [x, y, -6.05], [0.46, 0.5, 0.02], ["#E8506A", "#F2B43A", "#4AA87A", "#4A86D8"][i % 4], "tissu", [0, 0, PI / 4], null, undefined, false); if (i) { const v = (i - 1) / 12; tube(L, [-4.2 + 8.4 * v, 9.15 - 0.9 * Math.sin(v * PI), -6.05], [x, y + 0.25, -6.05], 0.035, "#8A6A4A"); } }
  // l'ardoise de la classe
  bx(L, [0, 0.42, 1.15], [1.5, 0.84, 0.07], "#C89A5E", "bois", [-0.16, 0, 0], null, undefined, "ardoise"); pq(L, [0, 0.42, 1.195], [1.36, 0.74], texArdoise(), { r: [-0.16, 0, 0], rug: 0.8 }); return L;
}
function studio(): ListeO {
  const L = liste(); sol(L, 0, 1, 12, 12, "#C89A62", "parquet"); bx(L, [0, 3.6, -2.4], [12, 7.2, 0.2], "#F2D9A4", "platre", undefined, null, undefined, "mur"); bx(L, [0, 0.7, -2.28], [12, 1.4, 0.06], "#8FB8A8", "bois", undefined, null, undefined, false); bx(L, [0, 1.42, -2.25], [12, 0.09, 0.1], "#FFF4DC", "bois", undefined, null, undefined, false);
  affiche(L, [-1.7, 3.6, -2.28], 0, [1.1, 1.4], texDemain(), 0.03); table(L, tr(null, [-2.6, 0, -1.4]), [1.4, 1.3, 0.8], "#8A5A3A"); chaise(L, tr(null, [-3.0, 0, 0.4], [0, 0.6, 0]), 0.8, "#A8703E");
  tube(L, [-0.05, 3.75, -0.62], [3.4, 3.75, -0.62], 0.1, "#D8B44A", "metal"); sp(L, [-0.1, 3.75, -0.62], [0.24, 0.24, 0.24], "#E8C860", "metal"); cy(L, [-0.05, 1.87, -0.62], [0.08, 3.75, 0.08], "#D8B44A", "metal", undefined, null, undefined, false);
  // le parapluie de lumière
  cy(L, [-1.95, 1.6, -0.7], [0.07, 3.2, 0.07], "#3A3E4A", "metal", undefined, null, undefined, false); sp(L, [-1.95, 3.4, -0.6], [1.3, 1.3, 0.5], "#FFFDF0", "tissu", [-0.3, 0.4, 0]); return L;
}
export const fixe = memoLieu((ou) => (ou === "rue" ? rue() : ou === "chambre" ? chambre() : ou === "dedans" ? dedans() : ou === "nuit" ? nuit() : ou === "classe" ? classe() : studio()));
void pt;

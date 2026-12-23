/**
 * La petite salle de boxe (1954, soir du 3 juin 2016, dernière image) : brique peinte, hautes fenêtres à gauche d'où tombent des rais de lumière, grand miroir au fond,
 * mini-ring à droite, sacs, vieux bancs, affiches. Le MIROIR est un vrai trou dans le mur : derrière, soit le reflet de la pièce, soit l'arène du futur champion. PUR.
 */
import { affiche, mur, radiateur, repere, sol, banc } from "../../../atelier/decors";
import { liste, fondre } from "../../../atelier/dessin";
import { memoLieu } from "../../../atelier/Scene";
import { ring, foule, rampe } from "../../commun";
import { texAfficheBoxe, texEnseigne } from "./toile";
import { PI, bx, cy, pt, sp, tr, tube, type ListeO, type M4, type V3 } from "./outils";
import { pq } from "../../../atelier/dessin";

export const SZ = -5, H = 5.4;
/** Miroir : de x = −5,5 à −2,1, de y = 0,35 à 4. */
export const MIROIR = { x0: -5.5, x1: -2.1, y0: 0.35, y1: 4.1 };
export const RINGLET = { c: [2.75, 0, -2.15] as V3, r: 1.55, h: 0.55 };
/** Porte de la salle, dans le mur de droite (x = 6,6), entre z = 1,6 et 3,5. */
export const PORTE = { x: 6.6, z0: 1.6, z1: 3.5, h: 3.5 };
/** Le vélo contre le mur, sous la fenêtre de gauche, dans le rai de lumière. */
export const PLACE_VELO: V3 = [-5.72, 0, 0.35];
export const salle = memoLieu(() => {
  const L = liste(), M1 = "#B8AE98", M2 = "#5E7A78";
  sol(L, 0, 1, 13.2, 12, "#8A6442", "parquet");
  const s = { h: 1.7, c: M2, k: "brique" as const };
  mur(L, [-6.6, SZ], [6.6, SZ], H, { c: M1, k: "brique", soubassement: undefined, plinthe: null, ouv: [{ d: 6.6 + MIROIR.x0, l: MIROIR.x1 - MIROIR.x0, h: MIROIR.y1 - MIROIR.y0, y: MIROIR.y0 }], cadre: "#7A5230" });
  bx(L, [2.2, 0.85, SZ + 0.17], [8.6, 1.7, 0.05], M2, "brique", undefined, null, undefined, false); bx(L, [-6.05, 0.85, SZ + 0.17], [1.0, 1.7, 0.05], M2, "brique", undefined, null, undefined, false); bx(L, [2.2, 1.72, SZ + 0.2], [8.6, 0.07, 0.1], "#3E5250", "bois", undefined, null, undefined, false);
  mur(L, [-6.6, 7], [-6.6, SZ], H, { c: M1, k: "brique", soubassement: s, plinthe: "#3E3630", ouv: [{ d: 3.0, l: 2.2, h: 2.3, y: 2.2 }, { d: 7.2, l: 2.2, h: 2.3, y: 2.2 }], cadre: "#5A5A5E" });
  mur(L, [6.6, SZ], [6.6, 7], H, { c: M1, k: "brique", soubassement: s, plinthe: "#3E3630", ouv: [{ d: PORTE.z0 - SZ, l: PORTE.z1 - PORTE.z0, h: PORTE.h }], cadre: "#7A5230" });
  // plafond : planches qui ne portent pas d’ombre (le soleil des fenêtres entre), poutres et tuyaux
  for (let i = 0; i < 17; i++) bx(L, [-6.4 + i * 0.8, H + 0.12, 1.0], [0.78, 0.06, 12.4], i % 2 ? "#6A5440" : "#5E4A38", "sans", undefined, null, undefined, false);
  for (const z of [-3.4, -0.4, 2.6, 5.6]) bx(L, [0, H - 0.1, z], [13.2, 0.3, 0.26], "#5A4632", "bois", undefined, null, undefined, false);
  tube(L, [-6.5, 4.9, -4.6], [6.5, 4.9, -4.6], 0.14, "#8A8E92", "metal");
  // montants des hautes fenêtres (les vitres, dont la couleur suit l'heure, sont dans `vitres`)
  for (const z of [2.9, -1.3]) { for (let i = 1; i < 4; i++) bx(L, [-6.6, 3.35, z - 1.1 + i * 0.55], [0.12, 2.3, 0.06], "#4A4A50", "metal", undefined, null, undefined, false); for (const y of [2.95, 3.75]) bx(L, [-6.6, y, z], [0.12, 0.06, 2.2], "#4A4A50", "metal", undefined, null, undefined, false); }
  ring(L, RINGLET.c, { r: RINGLET.r, h: RINGLET.h, tapis: "#C4BCA6", jupe: "#6A2A2A", coins: ["#A8242C", "#E8E0D0", "#23418E", "#E8E0D0"] });
  // sol usé, scotch, corde à sauter, seau, serviette, haltères, banc, médecine-ball
  for (const [x, z, a, l] of [[-3.8, -1.2, 0, 2.2], [-3.8, 0.3, 0.03, 2.2], [-4.9, -0.45, PI / 2, 1.5], [-2.7, -0.45, PI / 2, 1.5]]) bx(L, [x, 0.006, z], [l, 0.01, 0.07], "#E8DCB4", "mat", [0, a, 0], null, undefined, false);
  banc(L, repere([4.6, 0, 5.5], PI), 2.8, "#8A6038"); cy(L, [5.9, 0.3, -0.1 + 1.1], [0.62, 0.6, 0.62], "#8A9098", "tole", undefined, null, undefined, "seau"); bx(L, [5.75, 0.62, 1.2], [0.4, 0.05, 0.7], "#F2EEE4", "tissu", [0.1, 0.3, 0.12], null, undefined, false);
  sp(L, [-5.7, 0.34, 4.1], [0.68, 0.68, 0.68], "#7A4A2A", "cuir"); sp(L, [-5.1, 0.28, 4.7], [0.56, 0.56, 0.56], "#8A5A34", "cuir");
  for (let i = 0; i < 3; i++) { const z = 5.6 - i * 0.42, x = -4.0; tube(L, [x - 0.24, 0.16, z], [x + 0.24, 0.16, z], 0.06, "#B8BCC4", "metal"); for (const q of [-1, 1]) cy(L, [x + q * 0.27, 0.16, z], [0.32, 0.16, 0.32], "#2E3036", "metal", [0, 0, PI / 2], null, undefined, false); }
  radiateur(L, repere([-6.2, 0, 5.2], PI / 2), 1.5, 1.0);
  // murs : affiches, photo de groupe, horloge, patères et gants
  affiche(L, [-0.95, 3.0, SZ + 0.17], 0, [1.15, 1.65], texAfficheBoxe(0), 0.02); affiche(L, [0.65, 3.15, SZ + 0.17], 0, [1.0, 1.45], texAfficheBoxe(1), -0.03); affiche(L, [5.75, 3.0, SZ + 0.17], 0, [1.05, 1.5], texAfficheBoxe(2), 0.04); affiche(L, [6.43, 3.0, -1.6], -PI / 2, [1.1, 1.6], texAfficheBoxe(3), 0.03); affiche(L, [6.43, 3.1, -3.3], -PI / 2, [1.0, 1.4], texAfficheBoxe(1), -0.02);
  pq(L, [3.2, 4.5, SZ + 0.18], [4.6, 0.62], texEnseigne("SALLE DE BOXE", "#E8DCC0", "#8A2A2A", 0.135), { rug: 0.9 });
  cy(L, [5.75, 4.4, SZ + 0.22], [0.8, 0.1, 0.8], "#F6F2E6", "lisse", [PI / 2, 0, 0], null, undefined, false); cy(L, [5.75, 4.4, SZ + 0.18], [0.92, 0.1, 0.92], "#2A2622", "metal", [PI / 2, 0, 0], null, undefined, false); bx(L, [5.75, 4.52, SZ + 0.29], [0.05, 0.26, 0.02], "#1A1A1E", "mat", undefined, null, undefined, false); bx(L, [5.86, 4.38, SZ + 0.29], [0.24, 0.05, 0.02], "#1A1A1E", "mat", [0, 0, -0.3], null, undefined, false);
  // verre du miroir : léger voile, bord biseauté
  const m: V3 = [(MIROIR.x0 + MIROIR.x1) / 2, (MIROIR.y0 + MIROIR.y1) / 2, SZ + 0.03]; bx(L, m, [MIROIR.x1 - MIROIR.x0, MIROIR.y1 - MIROIR.y0, 0.02], "#CFE0E8", "verre", undefined, null, undefined, "miroir");
  return L;
});
/** Vitres dépolies des hautes fenêtres : jour, soir orangé, matin doré. */
export function vitres(L: ListeO, c: string, lum: number): void { for (const z of [2.9, -1.3]) bx(L, [-6.72, 3.35, z], [0.03, 2.3, 2.2], c, "lum", undefined, null, lum, false); }
// ------------------------------------------------------------------ Ce qu'on voit DANS le miroir
/** Image d'une liste dans le plan du miroir (z → 2·SZ − z) : chaque bloc est symétrique, sa réflexion reste donc une vraie rotation. */
export function reflet(src: ListeO): ListeO {
  const F = tr(null, [0, 0, 0], undefined, [1, 1, -1]), D = tr(null, [0, 0, 2 * SZ]), Y = tr(null, [0, 0, 0], [0, PI, 0]);
  const f = (m: M4): M4 => D.clone().multiply(F).multiply(m).multiply(F);
  return { b: src.b.map((x) => ({ ...x, m: f(x.m), nom: false })), c: src.c.map((x) => ({ ...x, m: f(x.m), nom: false })), s: src.s.map((x) => ({ ...x, m: f(x.m) })), p: src.p.map((x) => ({ ...x, m: f(x.m).multiply(Y) })) };
}
/** Reflet de la pièce : tout, sauf le mur du miroir lui-même. */
export const refletSalle = memoLieu(() => {
  const S = salle("salle"), garde = (m: M4) => m.elements[14] > SZ + 0.6, L = liste();
  for (const k of ["b", "c", "s", "p"] as const) (L[k] as unknown[]).push(...(S[k] as Array<{ m: M4 }>).filter((x) => garde(x.m)));
  const R = reflet(L);
  bx(R, [0, H / 2, 2 * SZ - 7.2], [13.4, H, 0.2], "#A89E88", "brique", undefined, null, undefined, false);
  return R;
});
/** Point où se tient le champion dans le miroir. */
export const CHAMPION: V3 = [-3.8, 0.9, -8.0];
const areneFixe = memoLieu(() => {
  const L = liste();
  bx(L, [-3.8, 0.4, -9.4], [14, 1.0, 7], "#B8B2A4", "tissu", undefined, null, undefined, false);
  bx(L, [-3.8, 6, -30], [60, 26, 0.4], "#0C1024", "sans", undefined, null, undefined, false);
  return L;
});
/** L'arène : public debout, projecteurs, faisceaux ; `k` 0..1 = lumière. */
export function arene(L: ListeO, T: number, k: number): void {
  fondre(L, areneFixe("arene"));
  foule(L, T, { c: [-3.8, 0.2, -13.2], ry: 0, rangs: 7, parRang: 17, energie: 0.9 * k, nuit: 0.75, g: 40 });
  rampe(L, [-3.8, 0, -9.4], 6.2, k, 2.6);
  for (const s of [-1, 0, 1]) for (let i = 0; i < 3; i++) tube(L, [-3.8 + s * 2.2, 0.95 + 0.7 + i * 0.5, -10.9], [-3.8 + s * 2.2 + 2.3, 0.95 + 0.7 + i * 0.5, -10.9], 0.07, ["#C8262E", "#F6F2EA", "#2B4AA0"][i], "tissu");
}
/** Sac de frappe pendu à une chaîne ; `bal`, `bal2` = balancement (rad). */
export function sac(L: ListeO, p: V3, bal: number, bal2: number, c = "#7A3A2A", l = 1.75): V3 {
  const h = H - 0.2, y = 1.1, M = tr(null, [p[0], h, p[2]], [bal2, 0, bal]), d = h - y - l;
  tube(L, pt(M, [0, 0, 0]), pt(M, [0, -d + 0.35, 0]), 0.05, "#A8ACB4", "metal"); for (let i = 0; i < 4; i++) tube(L, pt(M, [0, -d + 0.35, 0]), pt(M, [0.26 * Math.sin(i * 1.57), -d, 0.26 * Math.cos(i * 1.57)]), 0.03, "#A8ACB4", "metal");
  cy(L, [0, -d - l / 2, 0], [0.72, l, 0.72], c, "cuir", undefined, M, undefined, "~sac"); for (const u of [0.16, 0.5, 0.84]) cy(L, [0, -d - l * u, 0], [0.735, 0.07, 0.735], "#4A2418", "cuir", undefined, M, undefined, false);
  return pt(M, [0, -d - l * 0.5, 0]);
}

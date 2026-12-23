/** Le terrain du stage : pelouse tondue, main courante, arbres, vestiaires, plots, but au loin. Le couloir des dribbles suit +z autour de x = 0 ; le recruteur est derrière la barre, côté −x. PUR. */
import { arbre, banc, touffes } from "../../../atelier/decors";
import { but } from "../../commun";
import { PI, alea, bx, cy, nuance, sp, tr, tube, type ListeO, type V3 } from "./outils";

export const BARRIERE = -8.6;
export const VARRAUD: V3 = [-9.75, 0, 3.4];
export function stage(L: ListeO): void {
  bx(L, [6, -0.2, 0], [120, 0.3, 130], "#5E9446", "herbe", undefined, null, undefined, "sol");
  for (let i = -9; i <= 9; i++) if (i % 2 === 0) bx(L, [7, -0.03, i * 3.6], [31, 0.06, 3.6], "#6CA650", "herbe", undefined, null, undefined, false);
  for (let i = -8; i <= 8; i++) if (i % 2) bx(L, [7, -0.035, i * 3.6], [31, 0.06, 3.6], "#5C9644", "herbe", undefined, null, undefined, false);
  const W = (x: number, z: number, sx: number, sz: number) => bx(L, [x, 0.006, z], [sx, 0.014, sz], "#F0F2E8", "mat", undefined, null, undefined, false);
  for (let i = -5; i <= 5; i++) { W(-7.2, i * 6, 0.16, 6); W(22, i * 6, 0.16, 6); } for (let i = 0; i < 5; i++) { W(-4.3 + i * 5.84, 30, 5.84, 0.16); W(-4.3 + i * 5.84, 0, 5.84, 0.12); }
  for (let i = 0; i < 30; i++) { const t = (i / 30) * 2 * PI; bx(L, [7.4 + 6.4 * Math.sin(t), 0.006, 6.4 * Math.cos(t)], [1.36, 0.014, 0.12], "#F0F2E8", "mat", [0, t, 0], null, undefined, false); }
  // main courante
  for (let i = -9; i <= 9; i++) { cy(L, [BARRIERE, 0.85, i * 3], [0.13, 1.7, 0.13], "#F2F0E8", "metal", undefined, null, undefined, "barriere"); if (i < 9) bx(L, [BARRIERE, 1.7, i * 3 + 1.5], [0.15, 0.15, 3], "#F2F0E8", "metal", undefined, null, undefined, "barriere"); }
  bx(L, [-12, -0.03, 0], [5.6, 0.07, 60], "#CDB88E", "beton", undefined, null, undefined, false);
  // vestiaires bas, bancs, arbres
  bx(L, [-23, 2, 7], [6, 4, 20], "#EFE2C4", "platre", undefined, null, undefined, "vestiaire"); bx(L, [-22.6, 4.2, 7], [7.6, 0.4, 21], "#B8603A", "tole", undefined, null, undefined, "vestiaire"); for (let i = 0; i < 5; i++) { bx(L, [-19.95, 1.9, -0.4 + i * 3.7], [0.08, i % 2 ? 1.3 : 3.0, i % 2 ? 1.8 : 1.4], i % 2 ? "#5E7A8A" : "#3E6A8A", i % 2 ? "lisse" : "bois", undefined, null, undefined, false); } for (let i = 0; i < 4; i++) bx(L, [-19.4, 2, -2.4 + i * 6.2], [0.22, 4, 0.22], "#F2F0E8", "metal", undefined, null, undefined, "poteau");
  banc(L, tr(null, [-13.4, 0, 9], [0, PI / 2, 0]), 3); banc(L, tr(null, [-13.4, 0, -6], [0, PI / 2, 0]), 3);
  for (let i = 0; i < 11; i++) arbre(L, [-15.6 - 9 * alea(i * 3) - (i > 3 && i < 8 ? 12 : 0), 0, -34 + i * 7.4], 7 + 4 * alea(i * 5), 0, { g: i * 1.7, c: ["#4E8E3E", "#5E9A46", "#3E7A3A"][i % 3] });
  for (let i = 0; i < 9; i++) arbre(L, [30 + 6 * alea(i * 7), 0, -32 + i * 8], 7 + 4 * alea(i * 9), 0, { g: i * 2.1, c: ["#4E8E3E", "#5E9A46"][i % 2] }); for (let i = 0; i < 8; i++) arbre(L, [-14 + i * 6, 0, 46 + 4 * alea(i)], 8 + 4 * alea(i * 3), 0, { g: i, c: ["#3E7A3A", "#5E9A46"][i % 2] }); for (let i = 0; i < 8; i++) arbre(L, [-14 + i * 6, 0, -46 - 4 * alea(i)], 8 + 4 * alea(i * 3), 0, { g: i + 3, c: ["#3E7A3A", "#5E9A46"][i % 2] });
  for (const [x, z, l, h] of [[-80, 0, 70, 44], [-70, 60, 80, 34], [-60, -70, 90, 40], [80, 40, 80, 36], [20, 120, 110, 38], [20, -120, 110, 40]] as const) { sp(L, [x, -4, z], [l, h, 60], "#A8B494", "herbe"); sp(L, [x * 1.2, -4, z * 1.2], [l * 0.8, h * 1.4, 50], "#B8BCB4", "pierre"); }
  // plots, ballons au repos, piquets de coin
  for (let i = 0; i < 7; i++) { cone(L, [15.4, 0, -9 + i * 3]); } for (const [x, z] of [[17.4, 3], [18.0, 3.4], [17.6, 3.9]] as const) sp(L, [x, 0.3, z], [0.6, 0.6, 0.6], "#F4F0E4", "cuir");
  touffes(L, -8.6, 0, 0.8, 52, 90, 0, "#5E9A3E", 0, 7); touffes(L, 4, 4, 18, 30, 60, 0, "#6CA84E", 0, 300);
  const G = { b: [] as typeof L.b, c: [] as typeof L.c, s: [] as typeof L.s, p: [] as typeof L.p }; but(G, 0, 30, 1); const D = tr(null, [7.4, 0, 0]); for (const k of ["b", "c", "s"] as const) for (const x of G[k]) L[k].push({ ...x, m: D.clone().multiply(x.m) });
}
export function cone(L: ListeO, p: V3, c = "#F07A2A"): void { cy(L, [p[0], 0.03, p[2]], [0.6, 0.06, 0.6], c, "lisse", undefined, null, undefined, false); for (let i = 0; i < 4; i++) cy(L, [p[0], 0.15 + i * 0.17, p[2]], [0.4 - i * 0.09, 0.18, 0.4 - i * 0.09], i === 2 ? "#F8F4EA" : c, "lisse", undefined, null, undefined, false); }
/** Mottes d'herbe arrachées par un tacle le long de `dir` : posées après le vol. */
export function sillon(L: ListeO, p: V3, dir: number, l: number, k: number): void { const n = 7; for (let i = 0; i < n; i++) if (i / n < k) bx(L, [p[0] + Math.sin(dir) * l * (i / n) + 0.14 * (alea(i) - 0.5), 0.012, p[2] + Math.cos(dir) * l * (i / n)], [0.34, 0.02, l / n + 0.12], nuance("#7A5A36", 0.85 + 0.3 * alea(i * 3)), "herbe", [0, dir, 0], null, undefined, false); }
export { tube };

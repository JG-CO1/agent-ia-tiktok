/**
 * « Règle n°24 » (lits) — LES LIEUX : la ville des règles sous la neige vue du ciel (rues, toits blancs, cheminées, lampadaires, clocher), la chambre pour
 * deux où il n'y a plus qu'un lit (la marque claire de l'autre), la façade du départ, la mer de nuages et la lune énorme. PUR.
 */
import { lampadaire, mur, nuance } from "../atelier/decors";
import { bx, cy, liste, pq, sp, tube, type Fam, type ListeO } from "../atelier/dessin";
import { texHalo, texHaloChaud, texPanneau } from "../atelier/toile";
import { PI, alea, borne, lisse, mel, pt, tr, type M4, type V3 } from "../fleurs/poses";
import { LUNE, PLACE_I, PLACE_N } from "./histoire";
import { RATIO_REGLE, texEnseigne, texFusee, texRegle, texToise } from "./toile";

const F = false as const;
export const PAS = 24; // écart entre deux rues
const NG = "#E6EEFF", MURS = ["#D8A878", "#C8705A", "#E0C890", "#8FB0B8", "#C89AA0", "#A8B88A", "#D8B8A0", "#9A9AC0", "#E0A868"], TOITS = ["#5A3A3A", "#4A4A5E", "#6A4632"], VITRES = ["#FFC36A", "#FFD48A", "#FFB04E"];
type Mz = { x: number; z: number; dx: 1 | -1; l: number; h: number; g: number; pres: boolean };
/** Toutes les maisons : deux rangs par pâté, dos à dos ; `dx` = sens de la façade. */
export const MAISONS: Mz[] = (() => {
  const R: Mz[] = [];
  for (let k = -4; k <= 4; k++) for (const s of [-1, 1] as const) for (let j = -17; j <= 9; j++) {
    if ((j + 40) % 6 === 0) continue; // rue de traverse
    const g = (k + 9) * 1000 + (s > 0 ? 500 : 0) + (j + 40), x = PAS * k + s * 7.4, z = j * 8.3 + (k % 2) * 3;
    if (k === 0 && s === -1 && j === -6) continue; // le clocher
    R.push({ x, z, dx: -s as 1 | -1, l: 6.9 + 0.9 * alea(g), h: 4.8 + 3.0 * alea(g * 3), g, pres: Math.abs(x) < 40 && z > -62 });
  }
  return R;
})();
export const CLOCHER: V3 = [-7.6, 0, -49.8];
export type Vitre = { m: M4; p: V3; g: number };
let VIT: Vitre[] | undefined;
const matMaison = (q: Mz): M4 => tr(null, [q.x + q.dx * 3.5, 0, q.z], [0, q.dx * (PI / 2), 0]);
export function vitres(): Vitre[] {
  if (VIT) return VIT;
  VIT = [];
  for (const q of MAISONS) {
    const M = matMaison(q), n = 3; let i = 0;
    const V = (p: V3, s: V3) => { const m = tr(M, p, undefined, s); VIT!.push({ m, p: [m.elements[12], m.elements[13], m.elements[14]], g: q.g * 13 + i++ }); };
    for (let e = 0; e < 2; e++) for (let k = 0; k < n; k++) if (!(e === 0 && k === 1) && (q.pres || k !== 1)) V([-q.l / 2 + (q.l * (k + 0.5)) / n, 1.75 + e * q.h * 0.46, 0.02], [1.15, 1.35, 0.12]);
    for (const s of q.pres ? [-1, 1] : [1]) for (let e = 0; e < 2; e++) V([s * (q.l / 2 + 0.01), 1.9 + e * q.h * 0.46, -3.5 + (e ? 0.8 : -0.9)], [0.12, 1.3, 1.1]);
    V([0, 1.9 + q.h * 0.46, -7.02], [1.2, 1.35, 0.12]);
  }
  return VIT;
}
/** Une fenêtre allumée (lumière `k`) ou éteinte. */
export const vitre = (L: ListeO, v: Vitre, k: number): void => { L.b.push(k > 0.04 ? { m: v.m, c: VITRES[v.g % 3], k: "lum", lum: 0.35 + 1.25 * k, nom: false } : { m: v.m, c: "#26305A", k: "lisse", nom: false }); };
function maisonV(L: ListeO, q: Mz): void {
  const M = matMaison(q), { l, h, g } = q, p = 7, c = MURS[g % MURS.length], pignon = alea(g * 7) > 0.55, pe = 0.72;
  const B = (P: V3, t: V3, C: string, k: Fam = "mat", r?: V3, nom: string | false = F) => bx(L, P, t, C, k, r, M, undefined, nom);
  B([0, h / 2, -p / 2], [l, h, p], c, g % 4 === 1 ? "brique" : "platre", undefined, "maison");
  const toit = TOITS[g % 3];
  if (pignon) { const lp = (l / 2 + 0.4) / Math.cos(pe), H = (l / 2) * Math.tan(pe); for (let i = 0; i < 4; i++) B([0, h + (H * (i + 0.5)) / 4, -p / 2], [l * (1 - (i + 0.5) / 4), H / 4 + 0.02, p - 0.1], c); for (const s of [-1, 1]) { const x = (s * (l / 2 + 0.4)) / 2, y = h + (l / 4) * Math.tan(pe) - 0.1; B([x, y, -p / 2], [lp, 0.18, p + 0.7], toit, "bois", [0, 0, -s * pe]); B([x * 0.97, y + 0.3, -p / 2], [lp - 0.04, 0.36, p + 0.8], NG, "neige", [0, 0, -s * pe], s > 0 ? "toit" : "toit"); } }
  else { const lp = (p / 2 + 0.5) / Math.cos(pe), y = h + (p / 4) * Math.tan(pe) - 0.1, H = (p / 2) * Math.tan(pe); for (let i = 0; i < 3; i++) for (const s of [-1, 1]) B([s * (l / 2 - 0.12), h + (H * (i + 0.5)) / 3, -p / 2], [0.24, H / 3 + 0.02, p * (1 - (i + 0.5) / 3)], c); for (const s of [-1, 1]) { const z = -p / 2 + (s * (p / 2 + 0.5)) / 2; B([0, y, z], [l + 0.3, 0.18, lp], toit, "bois", [s * pe, 0, 0]); B([0, y + 0.3, z], [l + 0.36, 0.38, lp], NG, "neige", [s * pe, 0, 0], "toit"); } }
  const hc = h + (pignon ? l : p) * 0.4, xc = l * (alea(g * 5) > 0.5 ? 0.27 : -0.27); B([xc, hc, -p * 0.62], [0.8, 2.3, 0.8], "#9A5A48", "brique", undefined, "cheminee"); B([xc, hc + 1.24, -p * 0.62], [0.98, 0.24, 0.98], NG, "neige");
  if (!q.pres) return;
  B([0, 1.5, 0.03], [1.5, 3.0, 0.14], ["#8E2F2A", "#2F6A5A", "#33508E", "#A8742E"][g % 4], "bois"); B([0, 3.12, 0.16], [2.0, 0.2, 0.6], NG, "neige"); B([0, 0.1, 0.5], [2.0, 0.2, 0.9], NG, "neige");
  for (let k = 0; k < 3; k++) for (let e = 0; e < 2; e++) if (!(e === 0 && k === 1)) { const x = -l / 2 + (l * (k + 0.5)) / 3, y = 1.75 + e * h * 0.46; B([x, y - 0.78, 0.14], [1.4, 0.16, 0.34], NG, "neige"); for (const s of [-1, 1]) B([x + s * 0.78, y, 0.06], [0.34, 1.4, 0.08], ["#33508E", "#2F6A5A", "#8E4A2A"][g % 3], "bois"); }
}
export const LAMPES_RUE: V3[] = (() => { const R: V3[] = []; for (let k = -2; k <= 2; k++) for (let j = -9; j <= 2; j++) { const s = (j + k) & 1 ? 1 : -1; if (Math.abs(k) === 2 && j % 2) continue; R.push([PAS * k + s * 3.0, 0, j * 14 + 6]); } return R; })();
function sols(L: ListeO): void {
  bx(L, [0, -0.35, -40], [260, 0.6, 260], "#C2D0F2", "neige", undefined, null, undefined, "sol");
  for (let k = -4; k <= 4; k++) for (let j = 0; j < 11; j++) { const z = -132 + j * 20 + 10; bx(L, [PAS * k, -0.14, z], [5.0, 0.3, 20.02], "#8C9ED0", "neige", undefined, null, undefined, "sol"); if (Math.abs(k) < 3) for (const s of [-1, 1]) { bx(L, [PAS * k + s * 0.8, -0.125, z], [0.34, 0.3, 20.02], "#6E80B8", "sans", undefined, null, undefined, F); for (let i = 0; i < 4; i++) bx(L, [PAS * k + s * 2.75, 0.08, z - 7.5 + i * 5], [0.7, 0.34 + 0.12 * alea(i + j * 5 + k), 4.7], NG, "neige", [0, 0.03 * (alea(i * 3 + j) - 0.5), 0], null, undefined, F); } }
  for (let j = -17; j <= 9; j++) if ((j + 40) % 6 === 0) for (let k = -5; k < 5; k++) bx(L, [PAS * (k + 0.5), -0.145, j * 8.3], [PAS + 0.02, 0.3, 5.0], "#8C9ED0", "neige", undefined, null, undefined, "sol");
  for (let k = -4; k < 4; k++) for (let j = 0; j < 16; j++) { const g = (k + 5) * 100 + j, x = PAS * (k + 0.5) + 1.2 * (alea(g) - 0.5), z = -118 + j * 12 + 4 * alea(g * 3), h = 3.4 + 2.2 * alea(g * 7); cy(L, [x, h * 0.3, z], [0.4, h * 0.6, 0.4], "#4A3A3A", "bois", undefined, null, undefined, F); sp(L, [x, h * 0.75, z], [2.6, h * 0.7, 2.6], "#C6D4F6", "neige"); sp(L, [x + 0.6, h * 0.55, z + 0.5], [1.8, 1.7, 1.8], NG, "neige"); }
  for (const [x, z, c] of [[1.9, -14, "#B8432E"], [-1.9, -31, "#2F6A9A"], [1.9, -52, "#D8A03A"], [25.8, -22, "#2F7A62"], [22.1, 7, "#8E4A9A"], [-22.2, -27, "#C86A3A"]] as Array<[number, number, string]>) { bx(L, [x, 0.75, z], [1.9, 0.9, 4.2], c, "tole", undefined, null, undefined, "voiture"); bx(L, [x, 1.45, z - 0.2], [1.65, 0.7, 2.2], "#2A3560", "lisse", undefined, null, undefined, F); bx(L, [x, 1.92, z - 0.2], [1.8, 0.34, 2.4], NG, "neige", undefined, null, undefined, F); bx(L, [x, 1.27, z + 1.5], [1.8, 0.2, 1.1], NG, "neige", undefined, null, undefined, F); }
}
function clocher(L: ListeO): void {
  const [x, , z] = CLOCHER; bx(L, [x, 11, z], [6, 22, 6], "#B8A890", "pierre", undefined, null, undefined, "clocher"); for (const y of [7.5, 15.5, 22.2]) bx(L, [x, y, z], [6.6, 0.5, 6.6], "#D8CCB4", "pierre", undefined, null, undefined, F); bx(L, [x, 22.6, z], [6.9, 0.4, 6.9], NG, "neige", undefined, null, undefined, F);
  for (let i = 0; i < 6; i++) { const e = 5.6 * (1 - i / 6.4); bx(L, [x, 23.6 + i * 1.8, z], [e, 1.9, e], "#4A4A66", "bois", undefined, null, undefined, F); bx(L, [x, 24.5 + i * 1.8, z], [e + 0.1, 0.26, e + 0.1], NG, "neige", undefined, null, undefined, F); } sp(L, [x, 35.2, z], [0.7, 0.7, 0.7], "#F0C860", "metal");
  for (const r of [0, PI / 2, -PI / 2, PI]) { const M = tr(null, [x, 18.8, z], [0, r, 0]); cy(L, [0, 0, 3.04], [3.9, 0.16, 3.9], "#FFE9B8", "lum", [PI / 2, 0, 0], M, 1.15, F); bx(L, [0.0, 0.62, 3.16], [0.2, 1.3, 0.08], "#2A2A40", "mat", undefined, M, undefined, F); bx(L, [0.42, -0.2, 3.16], [0.2, 1.0, 0.08], "#2A2A40", "mat", [0, 0, 1.1], M, undefined, F); for (let i = 0; i < 12; i++) bx(L, [1.62 * Math.sin((i * PI) / 6), 1.62 * Math.cos((i * PI) / 6), 3.14], [0.14, 0.3, 0.06], "#2A2A40", "mat", [0, 0, (-i * PI) / 6], M, undefined, F); }
}
/** Le panneau de la règle, planté sur un toit au bord de la rue (il tremble quand le lit le frôle : dessiné par `mobile`). */
export const PANNEAU: V3 = [6.0, 13.4, 0];
export function panneauRegle(L: ListeO, a: number, b: number): void {
  const M = tr(null, [PANNEAU[0], PANNEAU[1] - 2.0, PANNEAU[2]], [a, -0.12, b]), l = 2.7, h = l * RATIO_REGLE;
  for (const s of [-1, 1]) { bx(L, [s * 0.95, -0.6, -0.1], [0.2, 3.8, 0.16], "#6A4A30", "bois", undefined, M, undefined, "poteau"); bx(L, [s * 0.95, -1.5, 0.5], [0.16, 2.4, 0.16], "#6A4A30", "bois", [0.62, 0, 0], M, undefined, F); }
  bx(L, [0, 2.0, 0], [l + 0.18, h + 0.18, 0.14], "#6A4A30", "bois", undefined, M, undefined, "panneau"); pq(L, [0, 2.0, 0.08], [l, h], texRegle(), { M, brut: 1.0 }); bx(L, [0, 2.0 + h / 2 + 0.2, 0], [l + 0.4, 0.28, 0.5], NG, "neige", [0, 0, 0.02], M, undefined, F);
  for (const s of [-1, 1]) { bx(L, [s * 1.05, 2.0 + h / 2 + 0.5, 0.5], [0.1, 0.1, 1.0], "#2E3440", "metal", undefined, M, undefined, F); bx(L, [s * 1.05, 2.0 + h / 2 + 0.44, 1.0], [0.34, 0.12, 0.26], "#FFE6B0", "lum", undefined, M, 1.5, F); }
}
/** Petite enseigne : planche, bord, texte sur la face avant (+z du repère `M`). */
export function enseigne(L: ListeO, M: M4, mots: string[], l: number, h: number, fond: string, encre: string, bois = "#6A4A30"): void { bx(L, [0, 0, -0.04], [l + 0.12, h + 0.12, 0.08], bois, "bois", undefined, M, undefined, F); pq(L, [0, 0, 0.012], [l, h], texEnseigne(mots, fond, encre, h / l), { M, brut: 0.92 }); }
/** Vrais nuages au-dessus de la ville : amas de boules, crêtes argentées par la lune, ventres bleus. */
function cumulus(L: ListeO): void {
  for (let i = 0; i < 17; i++) { const g = 900 + i * 17, x = -104 + (208 * (i + 0.7 * alea(g))) / 17, z = -84 - 52 * alea(g * 3), y = 39 + 19 * alea(g * 5), n = 6 + Math.floor(5 * alea(g * 7)), e = 5 + 4.5 * alea(g * 11);
    for (let j = 0; j < n; j++) { const u = (j + 0.5) / n - 0.5, h = 1 - 2.6 * u * u, r = e * (0.75 + 0.5 * alea(g + j * 3)) * (0.55 + 0.6 * h); const p: V3 = [x + u * e * 4.4, y + r * 0.22 + 1.5 * alea(g + j * 5), z + 3 * alea(g + j * 7)]; sp(L, p, [r * 1.5, r * 0.95, r * 1.2], "#5E74C4", "sans"); sp(L, [p[0], p[1] + r * 0.2, p[2] - 0.8], [r * 1.42, r * 0.84, r * 1.14], "#DCE6FF", "sans"); } }
}
export type AmbV = "nuit" | "or" | "eteinte";
export function ville(amb: AmbV): ListeO {
  const L = liste(); sols(L); clocher(L); if (amb !== "eteinte") cumulus(L); for (const q of MAISONS) maisonV(L, q);
  if (amb !== "eteinte") for (const v of vitres()) vitre(L, v, amb === "or" ? 0.75 + 0.5 * alea(v.g * 3) : alea(v.g) > 0.56 ? 0.45 + 0.6 * alea(v.g * 3) : 0);
  for (const p of LAMPES_RUE) { const s = Math.sign(p[0] - PAS * Math.round(p[0] / PAS)); lampadaire(L, p, -s * (PI / 2), 0.9, 5.2); L.p.push({ m: tr(null, [p[0] - s * 1.0, 0.06, p[2]], [-PI / 2, 0, 0], [9, 9, 1]), tex: texHaloChaud(), alpha: true, additif: true, opac: 0.55, brut: 1 }); sp(L, [p[0], 5.35, p[2]], [0.5, 0.22, 0.5], NG, "neige"); }
  return L;
}
/** La même ville, posée loin sous les nuages. */
export function descendue(L0: ListeO, y: number): ListeO {
  const D = tr(null, [0, y, 0]), L = liste(); for (const k of ["b", "c", "s"] as const) for (const q of L0[k]) L[k].push({ ...q, m: q.m.clone().premultiply(D), nom: false }); for (const q of L0.p) L.p.push({ ...q, m: q.m.clone().premultiply(D) }); return L;
}

// ------------------------------------------------------------------ La chambre pour deux
export const MUR_Z = -3.85, FEN = { x: 0, l: 3.3, y: 2.6, h: 2.05 };
export type AmbC = "nuit" | "or" | "matin";
export function chambre(amb: AmbC): ListeO {
  const L = liste(), B = (p: V3, t: V3, c: string, k: Fam = "mat", r?: V3, nom: string | false = F, M: M4 | null = null) => bx(L, p, t, c, k, r, M, undefined, nom), PAPIER = "#7FA6C8";
  B([0, -0.15, 0.6], [7.6, 0.3, 9.4], "#A8713E", "parquet", undefined, "sol");
  mur(L, [-3.7, MUR_Z], [3.7, MUR_Z], 5.4, { c: PAPIER, soubassement: { h: 0.95, c: "#F0E6D2", k: "bois" }, cadre: "#F4ECDC", ouv: [{ d: 3.7 + FEN.x - FEN.l / 2, l: FEN.l, h: FEN.h, y: FEN.y }] });
  mur(L, [-3.7, 5.2], [-3.7, MUR_Z], 5.4, { c: "#89AFCE", soubassement: { h: 0.95, c: "#F0E6D2", k: "bois" } }); mur(L, [3.7, MUR_Z], [3.7, 5.2], 5.4, { c: "#89AFCE", soubassement: { h: 0.95, c: "#F0E6D2", k: "bois" } });
  B([0, 5.5, 0.6], [7.6, 0.2, 9.4], "#E8E4DC", "sans", undefined, "plafond");
  // la marque claire de l'autre lit : au mur, sur le parquet, et les quatre ronds des pieds
  const x = PLACE_N[0], z = PLACE_N[2];
  B([x, 0.86, MUR_Z + 0.163], [1.72, 1.5, 0.03], "#C4DDF0", "platre"); B([x, 0.5, MUR_Z + 0.19], [1.7, 0.86, 0.05], "#FFFBEF", "bois"); B([x, 0.012, z + 0.02], [1.66, 0.03, 3.2], "#E2B47C", "parquet"); for (const a of [-1, 1]) for (const b of [-1, 1]) cy(L, [x + a * 0.8, 0.03, z + b * 1.5], [0.26, 0.03, 0.26], "#7A4A22", "mat", undefined, null, undefined, F);
  for (const [a, y] of [[-0.55, 1.9], [0.2, 2.15], [0.62, 1.86]]) { sp(L, [x + a, y, MUR_Z + 0.17], [0.05, 0.05, 0.04], "#D8D8E0", "metal"); }
  // côté d'Ilyes : dessins, étoiles collées, étagère
  pq(L, [-2.72, 2.0, MUR_Z + 0.17], [1.0, 1.3], texFusee(), { r: [0, 0, 0.03], rug: 0.8 }); pq(L, [2.86, 2.35, MUR_Z + 0.17], [0.62, 2.5], texToise(), { rug: 0.8 });
  for (let i = 0; i < 16; i++) { const a = alea(i * 3), b = alea(i * 7); if (i % 2) B([-3.53, 2.6 + 2.2 * a, -3.2 + 5.5 * b], [0.03, 0.14, 0.14], "#D8F2A0", "mat", [PI / 4, 0, 0]); else B([-3.3 + 6.6 * b, 5.38, -3.2 + 5 * a], [0.14, 0.03, 0.14], "#D8F2A0", "mat", [0, PI / 4, 0]); }
  B([-3.36, 2.15, 0.4], [0.5, 0.08, 2.6], "#B87A44", "bois", undefined, "etagere"); for (let i = 0; i < 9; i++) B([-3.36, 2.38 + 0.03 * (i % 3), -0.7 + i * 0.13], [0.34, 0.42 + 0.06 * (i % 3), 0.11], ["#C8573E", "#E8B84A", "#3E7C8C", "#6E9A6A", "#8A5AA0"][i % 5], "papier");
  { const M = tr(null, [-3.32, 2.2, 1.15], [0, 0.4, 0]); cy(L, [0, 0.42, 0], [0.26, 0.6, 0.26], "#F4F0E6", "lisse", undefined, M, undefined, F); sp(L, [0, 0.76, 0], [0.26, 0.42, 0.26], "#FF5A3C", "lisse", undefined, M); for (const s of [-1, 1]) B([s * 0.17, 0.2, 0], [0.12, 0.26, 0.05], "#FF5A3C", "lisse", undefined, F, M); }
  enseigne(L, tr(null, [0, 5.06, MUR_Z + 0.2], [0, 0, -0.012]), ["BASE DES FRÈRES"], 2.3, 0.44, "#FFE9A8", "#27357A"); // au-dessus de la fenêtre : entière dès qu'on voit la fenêtre
  // mobile de planètes, tapis, jouets
  { const C: V3 = [-2.2, 4.4, 0.6]; tube(L, [C[0], 5.38, C[2]], C, 0.03, "#8A8A92"); for (let i = 0; i < 4; i++) { const a = i * 1.57 + 0.4, p: V3 = [C[0] + 0.62 * Math.cos(a), 3.75 - 0.18 * (i % 2), C[2] + 0.62 * Math.sin(a)]; tube(L, C, [p[0], C[1] - 0.05, p[2]], 0.03, "#B8863A"); tube(L, [p[0], C[1] - 0.05, p[2]], p, 0.02, "#C8C8D0"); sp(L, p, [0.34 - 0.04 * i, 0.34 - 0.04 * i, 0.34 - 0.04 * i], ["#E8A03A", "#5AA0D8", "#D8604A", "#9AD0A0"][i], "mat"); } }
  B([0, 0.02, 1.7], [3.4, 0.05, 2.0], "#D8604A", "laine"); B([0, 0.032, 1.7], [2.9, 0.05, 1.5], "#F4E2C0", "laine"); B([0, 0.044, 1.7], [2.3, 0.05, 0.9], "#3E7C8C", "laine");
  { const M = tr(null, [2.95, 0, 1.2], [0, -0.3, 0]); B([0, 0.55, 0], [0.9, 1.1, 1.5], "#C88A52", "bois", undefined, "commode", M); for (let i = 0; i < 3; i++) { B([-0.46, 0.24 + i * 0.33, 0], [0.03, 0.28, 1.3], "#DDA26A", "bois", undefined, F, M); sp(L, [-0.5, 0.24 + i * 0.33, 0], [0.08, 0.08, 0.08], "#D8B44A", "metal", undefined, M); } sp(L, [0, 1.42, 0.25], [0.6, 0.6, 0.6], "#4A90C8", "lisse", undefined, M); cy(L, [0, 1.12, 0.25], [0.34, 0.06, 0.34], "#8A5A34", "bois", undefined, M, undefined, F); sp(L, [0.1, 1.46, 0.4], [0.3, 0.24, 0.36], "#7AB86A", "lisse", undefined, M); }
  for (const [px, pz, c, r] of [[-2.7, 1.9, "#E8B84A", 0.3], [-2.45, 2.2, "#3E7C8C", 1.1], [-2.9, 2.4, "#C8573E", 0.7]] as Array<[number, number, string, number]>) B([px, 0.14, pz], [0.28, 0.28, 0.28], c, "bois", [0, r, 0]);
  // dehors, un étage plus bas : les toits blancs
  const V = liste(); for (let i = 0; i < 9; i++) maisonV(V, { x: -26 + i * 6.6, z: -21 - (i % 3) * 5, dx: 1, l: 7, h: 4.6 + (i % 3), g: 300 + i * 7, pres: false }); const R = tr(null, [0, -6.2, 0]); for (const k of ["b", "c", "s"] as const) for (const q of V[k]) L[k].push({ ...q, m: q.m.clone().premultiply(R), nom: false });
  if (amb !== "matin") for (let i = 0; i < 22; i++) B([-9 + 18 * alea(i * 3), -1.6 + 2.6 * alea(i * 5), -17.2 - 3 * alea(i)], [0.5, 0.62, 0.1], VITRES[i % 3], "lum");
  bx(L, [0, -6.5, -30], [80, 0.5, 44], "#C2D0F2", "neige", undefined, null, undefined, F);
  return L;
}
/** Les deux battants de la fenêtre (charnières sur les côtés), ouverts vers le dehors de `a`. */
export function battants(L: ListeO, a: number, givre = 0): void {
  for (const s of [-1, 1]) { const M = tr(null, [FEN.x + s * (FEN.l / 2 - 0.1), FEN.y + 0.06, MUR_Z], [0, s * a, 0]), w = FEN.l / 2 - 0.12, h = FEN.h - 0.16, B = (p: V3, t: V3, c = "#F4ECDC", k: Fam = "bois") => bx(L, p, t, c, k, undefined, M, undefined, F);
    for (const x of [-s * 0.05, -s * (w - 0.05)]) B([x, h / 2, 0], [0.11, h, 0.12]); for (const y of [0.05, h * 0.52, h - 0.05]) B([-s * w / 2, y, 0], [w, 0.1, 0.11]); B([-s * w / 2, h / 2, 0], [w - 0.1, h - 0.1, 0.03], "#BFE0EA", "verre"); if (givre) for (const y of [0.13, h * 0.52 + 0.08]) B([-s * w / 2, y, -0.03], [w - 0.2, 0.1, 0.06], NG, "neige"); }
}

// ------------------------------------------------------------------ Le départ : la façade, la fenêtre du petit
export const FEN_ILYES: V3 = [-1.15, 4.35, -6.2];
export function facade(): ListeO {
  const L = liste(), Z = -6.0, B = (p: V3, t: V3, c: string, k: Fam = "mat", r?: V3, nom: string | false = F) => bx(L, p, t, c, k, r, null, undefined, nom);
  B([0, -0.3, -2], [40, 0.6, 34], "#C9D6F4", "neige", undefined, "sol"); for (let j = 0; j < 5; j++) B([1.2, 0.0, -4.4 + j * 5.0], [3.0, 0.04, 5.02], "#AEBEE6", "neige");
  mur(L, [-5.2, Z], [4.4, Z], 8.4, { c: "#E0C088", ep: 0.4, soubassement: { h: 0.8, c: "#A8907A", k: "pierre" }, cadre: "#F4ECDC", ouv: [{ d: 5.2 - 2.35, l: 2.4, h: 2.3, y: 3.3 }, { d: 5.2 + 1.6, l: 1.7, h: 3.3 }] });
  // la chambre éclairée derrière la fenêtre
  B([-1.15, 4.4, -9.4], [6, 5, 0.2], "#8FB6D8", "platre", undefined, F); B([-1.15, 3.14, -7.8], [5, 0.24, 3.2], "#A8713E", "parquet", undefined, "sol"); B([-3.9, 4.8, -7.8], [0.2, 4, 3.2], "#8FB6D8", "platre"); B([1.6, 4.8, -7.8], [0.2, 4, 3.2], "#8FB6D8", "platre"); B([-1.15, 6.6, -7.8], [5, 0.2, 3.2], "#E8E4DC", "sans"); sp(L, [-0.2, 6.2, -8.3], [0.44, 0.4, 0.44], "#FFE3A8", "lum", undefined, null, 1.4);
  B([2.45, 1.62, Z - 0.1], [1.6, 3.24, 0.14], "#2F7A62", "bois", undefined, "porte"); for (const [y, h] of [[0.95, 1.2], [2.4, 1.2]]) B([2.45, y, Z - 0.02], [1.1, h, 0.06], "#3A9278", "bois"); sp(L, [3.05, 1.6, Z + 0.08], [0.16, 0.16, 0.16], "#D8B44A", "metal"); B([2.45, 0.1, Z + 0.7], [2.2, 0.2, 1.2], NG, "neige", undefined, "marche"); B([2.45, 3.5, Z + 0.4], [2.4, 0.26, 0.9], NG, "neige");
  B([-1.15, 3.2, Z + 0.35], [2.9, 0.22, 0.5], NG, "neige"); for (const s of [-1, 1]) { B([-1.15 + s * 1.72, 4.45, Z + 0.24], [0.8, 2.4, 0.1], "#2F7A62", "bois"); for (let i = 0; i < 6; i++) B([-1.15 + s * 1.72, 3.55 + i * 0.36, Z + 0.3], [0.6, 0.08, 0.05], "#25634E", "bois"); }
  for (const [x, y, k] of [[-4.0, 4.4, 0], [3.4, 6.2, 1], [-4.0, 1.9, 0]] as Array<[number, number, number]>) { bx(L, [x, y, Z + 0.21], [1.2, 1.5, 0.06], k ? "#FFC878" : "#3A4A78", k ? "lum" : "lisse", undefined, null, 1.0, F); B([x, y - 0.85, Z + 0.34], [1.5, 0.2, 0.4], NG, "neige"); }
  B([-0.4, 8.7, Z + 0.4], [10.4, 0.5, 1.6], NG, "neige"); for (let i = 0; i < 17; i++) { const h = 0.3 + 0.6 * alea(i * 3); cy(L, [-5.0 + i * 0.58, 8.45 - h / 2, Z + 0.95], [0.09, h, 0.09], "#DDF0FF", "lisse", undefined, null, undefined, F); }
  const V = liste(); maisonV(V, { x: -10.2, z: -9.5, dx: 1, l: 7.5, h: 7, g: 41, pres: true }); maisonV(V, { x: 9.6, z: -10, dx: -1, l: 8, h: 6.2, g: 57, pres: true }); for (const k of ["b", "c", "s"] as const) for (const q of V[k]) L[k].push(q);
  for (let i = 0; i < 11; i++) if (Math.abs(i - 7) > 0) sp(L, [-5.4 + i * 1.0, 0.1, Z + 0.7 + 0.2 * alea(i)], [1.5, 0.7 + 0.3 * alea(i * 3), 1.1], NG, "neige");
  lampadaire(L, [-3.7, 0, -2.2], 0.6, 1, 5.4); L.p.push({ m: tr(null, [-3.1, 0.04, -1.3], [-PI / 2, 0, 0], [7, 7, 1]), tex: texHaloChaud(), alpha: true, additif: true, opac: 0.6, brut: 1 });
  void texPanneau;
  return L;
}

// ------------------------------------------------------------------ Au-dessus des nuages
/** La lune : énorme, posée sur la mer de nuages. `x` : glisse dans le ciel d'une nuit à l'autre. */
export function lune(L: ListeO, x = 0, y = 0, op = 1): void {
  const C: V3 = [LUNE[0] + x, LUNE[1] + y, LUNE[2]], R = 80; L.p.push({ m: tr(null, [C[0], C[1], C[2] - 90], undefined, [560, 560, 1]), tex: texHalo(), alpha: true, additif: true, opac: 0.6 * op, brut: 0.62 });
  sp(L, C, [2 * R, 2 * R, 2 * R], "#FFF0CC", "lum", undefined, null, 1.02);
  for (const [a, b, e, k] of [[-0.42, 0.28, 0.34, 0.9], [0.2, 0.48, 0.26, 0.92], [0.42, -0.02, 0.3, 0.9], [-0.1, -0.12, 0.42, 0.93], [-0.52, -0.2, 0.18, 0.88], [0.02, 0.2, 0.12, 0.86], [0.55, 0.36, 0.14, 0.87], [-0.2, 0.62, 0.13, 0.88], [0.24, -0.38, 0.2, 0.9], [-0.36, -0.48, 0.16, 0.88], [0.68, -0.28, 0.1, 0.86], [-0.7, 0.1, 0.1, 0.86]]) { const z = Math.sqrt(Math.max(0.05, 1 - a * a - b * b)); sp(L, [C[0] + a * R, C[1] + b * R, C[2] + z * R * 0.985], [e * R, e * R, 5], "#EAD6A4", "lum", [-Math.asin(b), Math.atan2(a, z), 0], null, k); }
}
type Bouffee = { x: number; y: number; z: number; e: V3; g: number };
const BOUFFEES: Bouffee[] = (() => {
  const R: Bouffee[] = [], zone = (x0: number, x1: number, z0: number, z1: number, pas: number, g0: number, hors?: (x: number, z: number) => boolean) => { let i = 0; for (let x = x0; x < x1; x += pas) for (let z = z0; z < z1; z += pas) { const g = g0 + i++, px = x + pas * 0.7 * alea(g * 3), pz = z + pas * 0.7 * alea(g * 5); if (hors?.(px, pz)) continue; const h = pas * (0.42 + 0.3 * alea(g * 7)), w = pas * (1.45 + 0.5 * alea(g * 11)); R.push({ x: px, z: pz, y: -h * 0.36 + 0.10 * pas * alea(g * 13), e: [w, h, w * (0.8 + 0.3 * alea(g * 17))], g }); if (alea(g * 19) > 0.42) R.push({ x: px + pas * 0.35 * (alea(g * 23) - 0.5), z: pz + pas * 0.3 * (alea(g * 29) - 0.5), y: h * 0.12, e: [w * 0.55, h * 0.8, w * 0.5], g: g + 7000 }); } };
  zone(-36, 36, -48, 34, 6.2, 1000); zone(-110, 110, -130, 34, 15, 20000, (x, z) => Math.abs(x) < 38 && z > -50); zone(-260, 260, -330, -118, 32, 40000);
  return R;
})();
const TON = ["#B4C6FA", "#C2D1FF", "#A6B9F2"], LOIN = ["#93A6E6", "#8297DE"], OR = ["#F6C88C", "#FFE2B4", "#DDBCD6"];
/** La mer de nuages : elle respire, s'écarte (`trou`), et l'onde d'or (`r`) la traverse. */
export function nuages(L: ListeO, T: number, trou = 0, r = 0, dy = 0): void {
  for (const b of BOUFFEES) {
    const d0 = Math.hypot(b.x, b.z), dehors = trou > 0 ? Math.max(0, 1 - d0 / (trou * 1.15 + 0.01)) : 0; if (dehors > 0.62) continue;
    const pousse = trou > 0 ? (d0 < trou * 1.25 ? mel(trou * 1.02, d0, borne((d0 / (trou * 1.25)) ** 3)) : d0) : d0, f = d0 > 0.01 ? pousse / d0 : 1, X = b.x * f, Z = b.z * f, D = Math.hypot(X, Z), o = r > 0 ? Math.max(0, 1 - Math.abs(D - r) / (3 + r * 0.13)) : 0, apres = r > D ? 0.55 : 0, e = 1 - 0.75 * dehors;
    const loin = b.z < -118, k = Math.max(o, apres * lisse((r - D) / 14)), chemin = !loin && Math.abs(X - 2) < 5 + 0.09 * Math.abs(Z) && Z < -6;
    const y = b.y + dy + 0.12 * Math.sin(T * 0.7 + b.g) + 1.7 * o * lisse(r / 6) - 2.2 * dehors - (loin ? 1.5 : 0), c = k > 0.35 ? OR[b.g % 3] : chemin ? "#DCE2FA" : loin ? LOIN[b.g % 2] : TON[b.g % 3];
    L.s.push({ m: tr(null, [X + 0.5 * Math.sin(T * 0.25 + b.g), y, Z], [0, b.g, 0], [b.e[0] * e, b.e[1] * e, b.e[2] * e]), c, k: k > 0.55 ? "lum" : "sans", lum: 0.8 + 0.5 * o });
  }
}
export { pt, nuance };

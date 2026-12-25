/**
 * Lieu « bako » : ce qui ne bouge pas. PUR.
 * « halle » : le premier étage de la tour, une grande salle de pierre éventrée. Dessus du sol y = 0 ; mur du fond z = −6,5 (l'arche par où entre Bako, x = −2) ; mur de gauche x = −10,5 (la petite
 * porte de l'escalier) ; à droite (x > 0) et devant (z > 5,5), plus de murs : le ciel, et la mer de nuages 12 u plus bas. Le sol fendu (x > 1,6, et le coin de devant) est fait de dalles : `sol.ts`.
 * « pied » : la tour vue d'en bas, l'escalier, les nuages, encore la tour.
 */
import { affiche, nuance } from "../../../atelier/decors";
import { bx, cy, fondre, liste, pq, sp, tube, type ListeO } from "../../../atelier/dessin";
import { PI, alea, tr, type V3 } from "../../../fleurs/poses";
import { tourLoin } from "../../loin";
import { nombre } from "../../objets";
import { RATIO_ARDOISE, RATIO_ETAGE, texArdoise, texBatons, texEtage, texPansements } from "./toile";

export const PIERRE = "#A9B5CB", SOMBRE = "#8494B2", CORNICHE = "#6F82A8", DALLE = "#B4BED0", JOINT = "#97A3B8", DEDANS = "#7E8BA6";
/** Bord du sol solide (x), avant du sol, limite du coin de devant qui tombe aussi. */
export const BORD = 1.6, X_BOUT = 7.2, Z_AV = 5.5, Z_COIN = 2.75, X_COIN = -1.2, Z_MUR = -6.5, X_MUR = -10.5, EP = 0.55;
/** L'arche : milieu, demi-largeur, dessous du linteau. Bako mesure 5,1 u avec ses bosses : son front arrive au linteau. */
export const ARCHE = { x: -2.4, l: 2.25, h: 4.42 } as const;
export const PILIER: V3 = [-7.5, 0, -1.2], R_PIL = 0.46;
/** La petite porte de l'escalier, dans le mur de gauche. */
export const PORTE_Z = 3.6;
const H_SALLE = 10.6;

/** Un mur de gros blocs, bord droit rongé en marches (de `x0` à `x1`, ce dernier variant avec la hauteur). */
function rangs(L: ListeO, z: number, x0: number, x1: (i: number) => number, y0: number, y1: number, ep: number, c = PIERRE): void {
  const n = Math.round((y1 - y0) / 1.18), h = (y1 - y0) / n;
  for (let i = 0; i < n; i++) { const b = x1(i); if (b > x0 + 0.1) bx(L, [(x0 + b) / 2, y0 + h * (i + 0.5), z], [b - x0, h + 0.004, ep + 0.05 * (i % 2)], i % 3 === 1 ? nuance(c, 0.96) : c, "pierre", undefined, null, undefined, "mur"); }
}
/** Touffe d'herbe folle entre deux pierres. */
function herbe(L: ListeO, p: V3, n: number, g: number, h = 0.3): void { for (let i = 0; i < n; i++) { const a = alea(g + i * 3) * 6.3, r = 0.16 * alea(g + i * 7), q = h * (0.6 + 0.7 * alea(g + i)); bx(L, [p[0] + r * Math.cos(a), p[1] + q / 2, p[2] + r * Math.sin(a)], [0.035, q, 0.05], i % 3 ? "#7FA878" : "#A3C48E", "herbe", [0.35 * Math.sin(a), a, 0.35 * Math.cos(a)], null, undefined, false); } }

/** La tour au-dessus et au-dessous de la halle, vue du vide : étages, corniches, fenêtres, le 40, le 60, et une seule lumière tout en haut. */
export function tourAutour(L: ListeO): void {
  const cx = -13.4, cz = -5.2, B = (p: V3, s: V3, c: string, k: "pierre" | "lum" | "sans" = "pierre", lum?: number, nom: string | false = false) => bx(L, p, s, c, k, undefined, null, lum, nom);
  // dessous : le mur de la tour, en retrait de 3 u sous la dalle (des poutres cassées en sortent)
  B([-12.2, -21.2, -5.6], [21.4, 40, 20], SOMBRE, "pierre", undefined, "mur"); B([-12.2, -12.6, -5.6], [22.6, 1.3, 21.2], CORNICHE);
  for (const z of [-4.6, -1.7, 1.2]) B([-0.7, -1.0, z], [2.2 + 0.8 * alea(z * 9), 0.5, 0.5], "#7A6656", "sans");
  for (const [y, z] of [[-6, -9.4], [-6.8, -4.6], [-6.2, 0.6]] as const) { B([-1.44, y, z], [0.12, 2.6, 1.2], "#4A5C86", "sans"); B([-1.4, y - 1.45, z], [0.3, 0.3, 1.7], CORNICHE); }
  // dessus : trois étages de plus en plus étroits
  const ET: Array<[number, number, number]> = [[H_SALLE + 0.9, 11, 19.4], [H_SALLE + 11.9, 13, 16.4], [H_SALLE + 24.9, 12, 13]];
  for (const [y, h, l] of ET) { B([cx, y + h / 2, cz], [l, h, l], PIERRE, "pierre", undefined, "mur"); B([cx, y + h - 0.6, cz], [l + 1.5, 1.4, l + 1.5], CORNICHE); for (const x of [-1, 1]) for (const z of [-1, 1]) B([cx + x * l * 0.46, y + h / 2, cz + z * l * 0.46], [1.7, h, 1.7], SOMBRE); }
  const yT = H_SALLE + 36.9; B([cx, yT + 4, cz], [9.4, 8, 9.4], PIERRE); B([cx, yT + 8.4, cz], [10.8, 1.2, 10.8], CORNICHE); for (const x of [-1, 1]) for (const z of [-1, 1]) B([cx + x * 4.4, yT + 10.4, cz + z * 4.4], [1.2, 3, 1.2], CORNICHE);
  for (const f of [0, 1]) { // les deux faces qu'on voit : vers le vide (+x) et vers l'avant (+z)
    const pose = (u: number, y: number, r: number, s: [number, number], c: string, k: "sans" | "lum", lum?: number, d = 0) => B(f ? [cx + u, y, cz + r + d] : [cx + r + d, y, cz - u], f ? [s[0], s[1], 0.3] : [0.3, s[1], s[0]], c, k, lum);
    for (const [y, r, n, k] of [[H_SALLE + 17.8, 8.2, 40, 0.34], [H_SALLE + 30.4, 6.5, 60, 0.26]] as const) { pose(0, y, r, [9.6, 7.6], "#2F4A84", "sans", undefined, 0.1); for (const s of [-1, 1]) { pose(s * 5.1, y, r, [0.8, 9.0], CORNICHE, "sans", undefined, 0.2); pose(0, y + s * 4.2, r, [11, 0.8], CORNICHE, "sans", undefined, 0.2); } nombre(L, tr(null, f ? [cx, y, cz + r + 0.8] : [cx + r + 0.8, y, cz], [0, f ? 0 : PI / 2, 0], 5.2), n, k, false); }
    for (const [y, r, u] of [[H_SALLE + 5.6, 9.7, 5.8], [H_SALLE + 5.6, 9.7, -5.8], [H_SALLE + 6.6, 9.7, 0.6], [H_SALLE + 17.4, 8.2, -7.0], [H_SALLE + 18.4, 8.2, 7.0]] as const) { pose(u, y, r, [1.4, 3.4], "#4A5C86", "sans", undefined, 0.05); pose(u, y - 1.9, r, [2.0, 0.36], CORNICHE, "sans", undefined, 0.2); }
    pose(0, yT + 4.2, 4.7, [2.8, 4.6], "#FFE9D0", "lum", 1.5, 0.1);
  }
}

/** La halle : sol solide, murs, arche, pilier, plafond crevé, et la vie du gardien. */
function halle(): ListeO {
  const L = liste();
  // le sol solide (le reste est en dalles, dans `sol.ts`) ; sa tranche, plus sombre
  for (const [x0, x1, z0, z1] of [[X_MUR - 0.6, BORD, Z_MUR - 0.6, Z_COIN], [X_MUR - 0.6, X_COIN, Z_COIN, Z_AV]] as const) { bx(L, [(x0 + x1) / 2, -EP / 2, (z0 + z1) / 2], [x1 - x0, EP, z1 - z0], DALLE, "carrelage", undefined, null, undefined, "sol"); }
  bx(L, [(X_MUR + X_COIN) / 2 - 0.4, -EP - 0.3, -0.5], [X_COIN - X_MUR - 0.4, 0.62, 11.2], DEDANS, "pierre", undefined, null, undefined, false);
  for (let i = 0; i < 9; i++) bx(L, [BORD - 0.18 - 0.3 * alea(i * 3), -EP - 0.12 - 0.1 * alea(i), -6 + i * 1.02], [0.5 + 0.5 * alea(i * 7), 0.3, 0.8], nuance(DEDANS, 0.9 + 0.2 * alea(i)), "pierre", [0, alea(i) - 0.5, 0], null, undefined, false);
  bx(L, [2.3, -EP / 2, -6.3], [1.4, EP, 1.6], DALLE, "carrelage", undefined, null, undefined, "sol");
  // mur du fond, l'arche, le bout rongé à droite
  const A = ARCHE, ga = A.x - A.l, dr = A.x + A.l, fini = [2.9, 2.5, 2.7, 1.7, 1.3, 0.6, 0.9, -0.4, -1.4];
  rangs(L, Z_MUR - 0.45, X_MUR - 0.6, () => ga, 0, H_SALLE, 0.9);
  rangs(L, Z_MUR - 0.45, dr, (i) => fini[i] ?? 0, 0, H_SALLE, 0.9);
  bx(L, [(ga + dr) / 2, (A.h + 1.35 + H_SALLE) / 2, Z_MUR - 0.45], [2 * A.l, H_SALLE - A.h - 1.35, 0.9], PIERRE, "pierre", undefined, null, undefined, "mur");
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) bx(L, [A.x + s * (A.l + 0.16), 0.56 + i * 1.12, Z_MUR + 0.04], [0.5 + 0.2 * (i % 2), 1.08, 0.3], SOMBRE, "pierre", undefined, null, undefined, "mur");
  // derrière l'arche : un couloir clair, le bleu du ciel au bout
  bx(L, [A.x, 3.4, -13.2], [9, 9, 0.4], "#8FA6CC", "platre", undefined, null, undefined, "mur"); bx(L, [A.x, -EP / 2, -9.9], [6.2, EP, 6.4], JOINT, "carrelage", undefined, null, undefined, "sol");
  for (const s of [-1, 1]) bx(L, [A.x + s * 3.3, 3.4, -10], [0.5, 9, 6.2], SOMBRE, "pierre", undefined, null, undefined, "mur"); bx(L, [A.x, 6.9, -10], [6.6, 0.4, 6.2], SOMBRE, "pierre", undefined, null, undefined, false);
  // mur de gauche et la petite porte de l'escalier (trois marches descendent, de la lumière)
  const m = (z0: number, z1: number, y0: number, y1: number) => bx(L, [X_MUR - 0.45, (y0 + y1) / 2, (z0 + z1) / 2], [0.9, y1 - y0, z1 - z0], PIERRE, "pierre", undefined, null, undefined, "mur");
  m(Z_MUR, PORTE_Z - 0.95, 0, H_SALLE); m(PORTE_Z + 0.95, Z_AV, 0, 7.4); m(PORTE_Z - 0.95, PORTE_Z + 0.95, 3.0, 8.6);
  bx(L, [X_MUR - 0.85, 1.5, PORTE_Z], [0.1, 3, 1.9], "#CFE0F4", "lum", undefined, null, 0.75, false); for (const s of [-1, 1]) bx(L, [X_MUR + 0.06, 1.55, PORTE_Z + s * 1.02], [0.22, 3.1, 0.24], SOMBRE, "pierre", undefined, null, undefined, false); bx(L, [X_MUR + 0.06, 3.14, PORTE_Z], [0.24, 0.3, 2.4], SOMBRE, "pierre", undefined, null, undefined, false);
  // le pilier fendu, son chapiteau, un autre abattu : deux tronçons couchés
  cy(L, [PILIER[0], H_SALLE / 2, PILIER[2]], [2 * R_PIL, H_SALLE, 2 * R_PIL], PIERRE, "pierre", undefined, null, undefined, "pilier"); for (const [y, e] of [[0.16, 1.5], [0.44, 1.26], [H_SALLE - 0.5, 1.7]]) cy(L, [PILIER[0], y, PILIER[2]], [e, 0.3, e], SOMBRE, "pierre", undefined, null, undefined, "pilier");
  for (let i = 0; i < 9; i++) { const a = 0.5 + 0.35 * Math.sin(i * 1.7), y = 1.5 + i * 0.42; bx(L, [PILIER[0] + (R_PIL + 0.005) * Math.sin(a), y, PILIER[2] + (R_PIL + 0.005) * Math.cos(a)], [0.05, 0.5, 0.03], "#3E4A66", "sans", [0, a, 0.5 * (i % 2 ? 1 : -1)], null, undefined, false); }
  cy(L, [-8.6, 0.5, -4.9], [1.0, 1.9, 1.0], PIERRE, "pierre", [PI / 2, 0, 0.5], null, undefined, "tronçon"); cy(L, [-5.9, 0.42, -5.4], [0.84, 0.84, 0.84], nuance(PIERRE, 0.95), "pierre", undefined, null, undefined, "tronçon");
  // plafond crevé : des poutres qui dépassent, une chaîne et la lanterne sont dans ce qui bouge
  bx(L, [-8.2, H_SALLE + 0.45, -0.6], [6.6, 0.9, 13], SOMBRE, "pierre", undefined, null, undefined, "plafond"); for (const [z, l] of [[-5.2, 6.2], [-2.4, 11.2], [0.9, 5.4], [3.4, 4.6]]) bx(L, [-11 + l / 2 + 1.4, H_SALLE - 0.28, z], [l + 2.6, 0.5, 0.46], "#7E6A5A", "bois", undefined, null, undefined, "poutre");
  // les deux panneaux d'histoire
  affiche(L, [-7.45, 4.55, Z_MUR + 0.09], 0, [4.7, 4.7 * RATIO_ETAGE], texEtage(), 0.025); bx(L, [-7.45, 4.55, Z_MUR + 0.04], [4.9, 4.9 * RATIO_ETAGE, 0.07], "#8A6A4C", "bois", [0, 0, 0.025], null, undefined, false);
  affiche(L, [1.42, 2.95, Z_MUR + 0.09], 0, [2.1, 2.1 * RATIO_ARDOISE], texArdoise(), -0.05);
  pq(L, [X_MUR + 0.03, 3.1, -1.6], [4.6, 2.3], texBatons(), { r: [0, PI / 2, 0], alpha: true, rug: 0.95 });
  // la vie du gardien : une corde à linge et ses maillots, un tabouret trop petit et son bol, la boîte de pansements, un nid, des herbes
  const c0: V3 = [-10.4, 6.5, 3.4], c1: V3 = [-7.5, 6.4, -1.0]; tube(L, c0, c1, 0.05, "#E8E2D2", "laine");
  for (const [u, c] of [[0.25, "#7B5134"], [0.62, "#8E6A4A"]] as const) { const M = tr(null, [c0[0] + (c1[0] - c0[0]) * u, 5.55, c0[2] + (c1[2] - c0[2]) * u], [0, 0.95, 0.04]); bx(L, [0, 0, 0], [1.3, 1.2, 0.07], c, "tissu", undefined, M, undefined, false); for (const s of [-1, 1]) bx(L, [s * 0.4, 0.68, 0], [0.24, 0.3, 0.07], c, "tissu", undefined, M, undefined, false); }
  cy(L, [-9.5, 0.42, -3.9], [1.1, 0.84, 1.1], "#8E6A4A", "bois", undefined, null, undefined, "tabouret"); cy(L, [-9.5, 0.98, -3.9], [0.72, 0.28, 0.72], "#E6EDF2", "lisse", undefined, null, undefined, false); tube(L, [-9.5, 1.0, -3.9], [-9.15, 1.5, -3.7], 0.06, "#A8B2BE", "metal");
  bx(L, [-7.9, 0.42, -5.75], [1.5, 0.84, 0.7], "#E9F1F6", "papier", [0, 0.12, 0], null, undefined, "boîte"); pq(L, [-7.86, 0.45, -5.385], [1.46, 0.73], texPansements(), { r: [0, 0.12, 0], rug: 0.8 });
  for (let i = 0; i < 12; i++) { const a = i * 0.55; bx(L, [PILIER[0] + 0.62 * Math.cos(a), H_SALLE - 0.24, PILIER[2] + 0.62 * Math.sin(a)], [0.5, 0.07, 0.07], "#9A7E5C", "bois", [0.2 * (i % 3), -a + 1.4, 0.1], null, undefined, false); }
  for (const [x, z, n, g] of [[-5.4, -6.15, 9, 1], [2.4, -6.2, 8, 40], [-10.1, 2.2, 7, 80], [-5.55, 2.0, 8, 120], [-4.6, 5.2, 8, 160], [0.6, -5.9, 6, 200], [-10.0, -5.8, 9, 240]] as const) herbe(L, [x, 0, z], n, g, 0.34);
  for (const [x, z, s, g] of [[-9.7, 5.0, 0.62, 3], [-8.9, 4.9, 0.36, 5], [2.0, -5.7, 0.42, 9], [-4.7, -5.9, 0.34, 11], [-9.9, -0.4, 0.3, 14]] as const) bx(L, [x, s * 0.42, z], [s, s * 0.84, s * 0.9], g % 2 ? PIERRE : SOMBRE, "pierre", [0, g, 0], null, undefined, "gravat");
  tourAutour(L);
  return L;
}

/** Le pied : trente marches de face, la porte, l'escalier qui tourne, la tour (118 u) et son anneau de nuages. */
export const PIED: V3 = [0, 0, -19];
export const MARCHES = { n: 16, h: 0.3, p: 0.62, z0: 6.2 } as const;
export const yMarche = (z: number): number => { const i = Math.floor((MARCHES.z0 - z) / MARCHES.p); return i < 0 ? 0 : MARCHES.h * Math.min(MARCHES.n, i + 1); };
function pied(): ListeO {
  const L = liste(), q = MARCHES, y1 = q.n * q.h, z1 = q.z0 - q.n * q.p;
  bx(L, [0, -0.5, 20], [90, 1, 60], "#B9C4AE", "herbe", undefined, null, undefined, "sol"); bx(L, [0, 0.012, 14], [5.4, 0.03, 16], DALLE, "pave", undefined, null, undefined, false);
  for (let i = 0; i < q.n; i++) bx(L, [0, (q.h * (i + 1)) / 2, q.z0 - q.p * (i + 0.5) - (i === q.n - 1 ? 1.9 : 0)], [5.6, q.h * (i + 1), q.p + (i === q.n - 1 ? 3.8 : 0)], i % 2 ? DALLE : nuance(DALLE, 0.95), "pierre", undefined, null, undefined, "marche");
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const z = q.z0 - 0.4 - i * 2.2, y = yMarche(z); bx(L, [s * 3.2, y / 2 + 0.5, z], [0.7, y + 1, 0.7], PIERRE, "pierre", undefined, null, undefined, "borne"); sp(L, [s * 3.2, y + 1.2, z], [0.6, 0.6, 0.6], "#DDE6F2", "pierre"); }
  bx(L, [0, y1 + 2.4, -8.0], [3.6, 4.8, 0.5], "#34487C", "sans", undefined, null, undefined, "mur"); for (const s of [-1, 1]) bx(L, [s * 2.1, y1 + 2.5, -7.8], [0.7, 5, 1], CORNICHE, "pierre", undefined, null, undefined, "mur"); bx(L, [0, y1 + 5.2, -7.8], [5.4, 0.9, 1.2], CORNICHE, "pierre", undefined, null, undefined, "mur");
  // l'escalier qui s'enroule sur la façade, vers la fenêtre 20
  for (let i = 0; i < 22; i++) { const u = i / 22, x = 11.6 - 23 * u; bx(L, [x, 3.6 + 7.4 * u, -7.4], [1.1, 0.42, 1.5], DALLE, "pierre", undefined, null, undefined, false); if (i % 3 === 0) bx(L, [x, 3.0 + 7.4 * u, -7.7], [0.4, 1, 0.8], CORNICHE, "pierre", undefined, null, undefined, false); }
  for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1, x = s * (5 + 14 * alea(i * 3)), z = 8 - 22 * alea(i * 7) * (Math.abs(x) > 12 ? 1 : 0.3); herbe(L, [x, 0, z], 8, i * 31, 0.8); }
  tourLoin(L, PIED, { a20: 1, a40: 0.5, a60: 0.4, haut: 1, ech: 1, nuages: false });
  return L;
}

const MEMO = new Map<string, ListeO>();
export function fixe(ou: string): ListeO { let L = MEMO.get(ou); if (!L) { L = ou === "pied" ? pied() : halle(); MEMO.set(ou, L); } return L; }
export { fondre };

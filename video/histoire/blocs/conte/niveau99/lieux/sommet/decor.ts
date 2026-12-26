/**
 * Lieu « sommet » : ce qui ne bouge pas. PUR.
 * « c0 » … « c4 » : la chambre d'enfant du dernier étage, immense et vide, sous le toit ouvert ; le numéro dit combien de couleurs elle a retrouvées. Sol y = 0 ; mur du fond z = −9 (papier peint, craie,
 * dessins ; éventré à droite, x 7 à 12 : le ciel et la mer de nuages) ; mur de gauche x = −14 ; mur de droite x = 14 avec la porte (z −2,4 à 1,4) et, derrière, le palier ; rien devant (z > 9).
 * « soir » : la petite chambre du soir, dans la bille dorée. Le berceau est à l'origine, Elio à z > 0.
 */
import { affiche, commode, etagere, lit, mur, nuance, tapis } from "../../../atelier/decors";
import { bx, cable, cy, liste, pq, sp, tube, type ListeO } from "../../../atelier/dessin";
import { PI, alea, tr, type V3 } from "../../../fleurs/poses";
import { gris } from "../../persos";
import { RATIO_GRAND, RATIO_PALIER, texBienvenue, texDessin, texGrandDessin, texOublie, texPalier, texPapier, texPorteSoir, texToise } from "./toile";

export const PIERRE = "#A9B5CB", SOMBRE = "#8494B2", CORNICHE = "#6F82A8";
export const Z_MUR = -9, X_G = -14, X_D = 14, H_MUR = 9.2;
/** La porte : charnière, largeur, hauteur. */
export const PORTE = { x: X_D, z0: -2.4, l: 3.8, h: 6.2 } as const;
/** Le petit lit, au milieu du vide : on s'assied sur son côté droit. */
export const LIT: V3 = [-7.4, 0, -2.6], H_LIT = 0.8;
export const DESSIN: V3 = [-6.0, 4.7, Z_MUR + 0.06], L_DESSIN = 3.5, OUBLIE: V3 = [2.5, 6.35, Z_MUR + 0.07], LE: V3 = [3.5, 4.6, Z_MUR + 0.032], T_LE: [number, number] = [8.4, 9.1];
/** Le bord éventré du mur, à droite. */
export const BRECHE = { x0: 7.2, x1: 12.2 } as const;

/** La chambre du haut ; `q` 0..4. */
function chambre(q: number): ListeO {
  const L = liste(), v = 0.86 * (1 - q / 4), g = (c: string, w = 1) => gris(c, v * w), B = (p: V3, s: V3, c: string, k: Parameters<typeof bx>[4] = "mat", r?: V3, nom?: string | false, lum?: number) => bx(L, p, s, c, k, r, null, lum, nom);
  // sol : de larges lames, et la dalle de la tour dessous
  B([3.6, -0.15, 1.9], [37.2, 0.3, 23.4], g("#C8AB8C"), "parquet", undefined, "sol"); B([0, -0.75, 1.9], [30.4, 0.9, 24.2], CORNICHE, "pierre", undefined, false);
  // mur du fond : rangs de pierre rongés à droite, papier peint, plinthe
  const bouts = [7.7, 7.35, 7.9, 7.1, 6.5, 6.8, 5.9, 4.9]; bouts.forEach((x, i) => B([(X_G - 0.8 + x) / 2, 0.575 + i * 1.15, Z_MUR - 0.4], [x - X_G + 0.8, 1.154, 0.8 + 0.04 * (i % 2)], i % 3 === 1 ? nuance(PIERRE, 0.96) : PIERRE, "pierre", undefined, "mur"));
  pq(L, [-7.3, 4.6, Z_MUR + 0.03], [13.4, 9.1], texPapier(q), { rug: 0.95 }); pq(L, LE, T_LE, texPapier(q, true), { rug: 0.95, alpha: true });
  B([-4.0, 0.2, Z_MUR + 0.08], [19.6, 0.4, 0.14], g("#F2EDE2"), "bois", undefined, false);
  // la brèche : un muret d'éboulis, et le pilier du coin
  for (let i = 0; i < 9; i++) { const x = BRECHE.x0 + 0.3 + i * 0.58, h = 0.34 + 0.4 * alea(i * 7) * (i > 1 && i < 5 ? 0.5 : 1); B([x, h / 2, Z_MUR - 0.45 + 0.12 * (alea(i) - 0.5)], [0.66, h, 0.8], i % 2 ? PIERRE : SOMBRE, "pierre", [0, 0.24 * (alea(i * 3) - 0.5), 0], "muret"); }
  [8, 7, 6, 5, 4, 3, 2, 1].forEach((_x, i) => B([13.35 + 0.1 * (i % 2), 0.5 + i * 1.0, Z_MUR - 0.4], [2.1 - 0.12 * i * (i % 2 ? 1 : 0.6), 1.004, 0.84], i % 3 ? PIERRE : SOMBRE, "pierre", undefined, "mur"));
  // mur de gauche, plein ; mur de droite, avec la porte
  for (let i = 0; i < 8; i++) B([X_G - 0.4, 0.575 + i * 1.15, 0.2 - 0.35 * (i > 5 ? i - 5 : 0)], [0.8 + 0.04 * (i % 2), 1.154, 19.2 - 0.7 * (i > 5 ? i - 5 : 0)], i % 3 === 1 ? nuance(PIERRE, 0.96) : PIERRE, "pierre", undefined, "mur");
  pq(L, [X_G + 0.03, 4.1, -1.6], [14.6, 8.1], texPapier(q), { r: [0, PI / 2, 0], rug: 0.95 }); B([X_G + 0.08, 0.2, 0.2], [0.14, 0.4, 18.2], g("#F2EDE2"), "bois", undefined, false);
  const m = (z0: number, z1: number, y0: number, y1: number) => B([X_D + 0.4, (y0 + y1) / 2, (z0 + z1) / 2], [0.8, y1 - y0, z1 - z0], PIERRE, "pierre", undefined, "mur"); m(Z_MUR - 0.8, PORTE.z0, 0, H_MUR); m(PORTE.z0 + PORTE.l, 9.2, 0, 8.2); m(PORTE.z0, PORTE.z0 + PORTE.l, PORTE.h, H_MUR);
  pq(L, [X_D - 0.03, 4.1, -5.75], [6.4, 8.1], texPapier(q), { r: [0, -PI / 2, 0], rug: 0.95 }); pq(L, [X_D - 0.03, 4.1, 5.0], [7.0, 8.1], texPapier(q), { r: [0, -PI / 2, 0], rug: 0.95 });
  for (const s of [0, 1]) B([X_D + 0.4, PORTE.h / 2, PORTE.z0 + s * PORTE.l], [1.08, PORTE.h, 0.24], g("#F2EDE2"), "bois", undefined, false); B([X_D + 0.4, PORTE.h + 0.1, PORTE.z0 + PORTE.l / 2], [1.1, 0.3, PORTE.l + 0.5], g("#F2EDE2"), "bois", undefined, false);
  // le toit ouvert : ce qui reste du plafond, les poutres cassées
  B([-12.2, H_MUR + 0.2, -1.4], [4.6, 0.4, 16.4], g("#D8D2C6"), "platre", undefined, false); B([12.9, H_MUR + 0.2, 1.4], [3.4, 0.4, 14], g("#D8D2C6"), "platre", undefined, false);
  for (const [x, l, r] of [[-9.2, 18, 0], [-5.4, 10.5, 0.03], [-1.8, 6.4, -0.05], [2.4, 4.6, 0.06], [5.9, 3.0, -0.08], [10.6, 15, 0]] as const) B([x, H_MUR + 0.25, Z_MUR - 0.2 + l / 2], [0.5, 0.62, l], g("#A88A70"), "bois", [r, 0, 0], false);
  B([-7.6, H_MUR + 0.7, 2.6], [13.2, 0.5, 0.5], g("#A88A70"), "bois", [0, 0, -0.03], false); B([0.2, H_MUR + 0.7, -5.6], [21.6, 0.5, 0.5], g("#A88A70"), "bois", undefined, false);
  // au mur : le grand dessin, la craie, les petits dessins punaisés, la toise
  affiche(L, DESSIN, 0, [L_DESSIN, L_DESSIN * RATIO_GRAND], texGrandDessin(q), 0.02); pq(L, [LE[0], LE[1], OUBLIE[2]], T_LE, texOublie(), { alpha: true, rug: 0.95 });
  for (const [i, x, y, s, a] of [[0, -9.4, 5.6, 1.5, -0.05], [1, -9.6, 3.9, 1.35, 0.06], [2, -2.6, 6.0, 1.5, 0.05], [3, -2.3, 3.4, 1.3, -0.06], [4, 0.1, 4.2, 1.25, 0.04], [5, 2.2, 3.6, 1.4, -0.04], [1, 4.6, 4.0, 1.2, 0.07], [0, -11.6, 6.4, 1.3, 0.05]] as const) affiche(L, [x, y, Z_MUR + 0.07], 0, [s, s * 0.78], texDessin(i, q), a);
  for (const [i, z, y, s, a] of [[2, -5.6, 5.2, 1.6, 0.05], [3, -3.0, 4.4, 1.4, -0.06], [4, 0.6, 5.0, 1.5, 0.04], [5, 3.2, 4.2, 1.4, -0.05]] as const) affiche(L, [X_G + 0.07, y, z], PI / 2, [s, s * 0.78], texDessin(i, q), a);
  pq(L, [-11.7, 2.55, Z_MUR + 0.075], [1.05, 4.2], texToise(q), { rug: 0.9 });
  // le petit lit, sa table de nuit, le tapis rond
  const M = tr(null, LIT); lit(L, M, [1.7, 3.3], g("#6E93C4"), g("#F4F1E8"), g("#7DB59A"), H_LIT); for (let i = 0; i < 9; i++) B([LIT[0] - 0.56 + 0.56 * (i % 3), H_LIT + 0.155, LIT[2] - 0.32 + 0.78 * Math.floor(i / 3)], [0.5, 0.02, 0.7], g(["#9CCDB4", "#8FB6E2", "#C9BBE8"][(i * 2 + Math.floor(i / 3)) % 3]), "tissu", undefined, false);
  for (let i = 0; i < 16; i++) { const a = (i / 16) * 2 * PI; for (const [r, c] of [[2.6, "#9CC9B4"], [1.9, "#E8EEF6"], [1.15, "#8FB6E2"]] as const) if (r !== 1.9 || i % 2) B([0.1 + 0.5 * r * Math.cos(a), 0.012 + 0.006 * (3 - r), 0.1 + 0.5 * r * Math.sin(a)], [r * 0.98, 0.016, 0.25 * r], g(c), "laine", [0, -a, 0], false); }
  // les jouets, qui attendent : un train, des cubes (L, O, U sont là, chacun de son côté), un cheval à bascule, un cerf-volant
  jouets(L, g);
  // une étagère presque vide, une chaise d'enfant couchée, des cartons
  etagere(L, tr(null, [-12.95, 0, -4.4], [0, PI / 2, 0]), [2.4, 3.2, 0.6], 4, g("#B79A7A"), 4, 0);
  for (const [z, y, n] of [[-3.75, 0.095, 5], [-5.1, 0.87, 4], [-3.9, 1.645, 3], [-4.9, 2.42, 4]] as const) for (let i = 0; i < n; i++) B([-12.9, y + 0.05 + 0.26 - 0.03 * (i % 3), z - 0.13 * i], [0.4, 0.52 - 0.06 * (i % 3), 0.1], g(["#5E93C4", "#9CCDB4", "#C9BBE8", "#F2EDE2"][(i * 3 + n) % 4]), "papier", undefined, false);
  for (const [x, z, a, w] of [[-12.6, 5.6, 0.3, 1.1], [-12.5, 7.0, -0.2, 0.85]] as const) { B([x, 0.4 * w, z], [w, 0.8 * w, 0.85 * w], g("#C2B49E"), "papier", [0, a, 0], "carton"); B([x, 0.4 * w, z], [0.14, 0.8 * w + 0.012, 0.85 * w + 0.012], g("#DCD2C2"), "papier", [0, a, 0], false); }
  palier(L); dehors(L); return L;
}
function jouets(L: ListeO, g: (c: string) => string): void {
  const cube = (p: V3, ry: number, c: string, l?: string, s = 0.62) => { bx(L, [p[0], p[1] + s / 2, p[2]], [s, s, s], g(c), "bois", [0, ry, 0], null, undefined, "cube"); if (l) lettre(L, tr(null, [p[0] + (s / 2 + 0.012) * Math.sin(ry), p[1] + s / 2, p[2] + (s / 2 + 0.012) * Math.cos(ry)], [0, ry, 0], s), l); };
  cube([-4.4, 0, 1.2], 0.35, "#8FB6E2", "L"); cube([2.7, 0, -2.3], -0.3, "#9CCDB4", "O"); cube([-9.6, 0, 0.9], 0.2, "#C9BBE8", "U"); cube([-9.0, 0, 1.75], -0.5, "#F2EDE2"); cube([-9.3, 0.62, 1.25], 0.7, "#8FB6E2", undefined, 0.5); cube([3.5, 0, -1.9], 0.6, "#F2EDE2");
  // le train de bois
  for (let i = 0; i < 4; i++) { const M = tr(null, [-4.9 + i * 1.02, 0, -8.2], [0, 0, 0]); bx(L, [0, 0.34, 0], [0.86, 0.3, 0.5], g(["#5E93C4", "#9CCDB4", "#C9BBE8", "#8FB6E2"][i]), "bois", undefined, M, undefined, "train"); if (!i) { bx(L, [0.2, 0.66, 0], [0.4, 0.4, 0.46], g("#5E93C4"), "bois", undefined, M, undefined, "train"); cy(L, [-0.22, 0.62, 0], [0.18, 0.34, 0.18], g("#3E587E"), "bois", undefined, M, undefined, false); } for (const x of [-0.26, 0.26]) for (const z of [-0.27, 0.27]) cy(L, [x, 0.15, z], [0.3, 0.08, 0.3], g("#6E5A48"), "bois", [PI / 2, 0, 0], M, undefined, false); }
  // le cheval à bascule
  const H = tr(null, [-11.0, 0, 2.6], [0, 0.9, 0]); for (const z of [-0.3, 0.3]) for (let i = 0; i < 7; i++) { const a = -0.55 + i * 0.183; bx(L, [2.2 * Math.sin(a), 0.07 + 2.2 * (1 - Math.cos(a)), z], [0.42, 0.1, 0.12], g("#B79A7A"), "bois", [0, 0, a], H, undefined, false); }
  bx(L, [0, 1.15, 0], [1.3, 0.5, 0.5], g("#D9C7AE"), "bois", undefined, H, undefined, "cheval"); for (const x of [-0.5, 0.5]) for (const z of [-0.2, 0.2]) bx(L, [x, 0.6, z], [0.16, 0.9, 0.14], g("#D9C7AE"), "bois", [0, 0, -x * 0.2], H, undefined, "cheval"); bx(L, [0.72, 1.62, 0], [0.34, 0.8, 0.32], g("#D9C7AE"), "bois", [0, 0, -0.35], H, undefined, false); bx(L, [1.02, 1.92, 0], [0.62, 0.32, 0.3], g("#D9C7AE"), "bois", undefined, H, undefined, false); for (let i = 0; i < 5; i++) bx(L, [0.52 + 0.06 * i, 1.35 + 0.18 * i, 0], [0.18, 0.2, 0.12], g("#7A9AC4"), "laine", undefined, H, undefined, false);
  // un ballon, un cerf-volant accroché au mur
  sp(L, [4.9, 0.42, -2.4], [0.84, 0.84, 0.84], g("#8FB6E2"), "lisse"); bx(L, [4.9, 0.42, -2.4], [0.845, 0.2, 0.3], g("#F2EDE2"), "lisse", [0, 0.4, 0.5], null, undefined, false);
}
/** Lettres des cubes, en volume. */
function lettre(L: ListeO, M: ReturnType<typeof tr>, l: string): void {
  const b = (x: number, y: number, w: number, h: number) => bx(L, [x, y, 0], [w, h, 0.05], "#33456E", "bois", undefined, M, undefined, false); if (l === "L") { b(-0.13, 0, 0.13, 0.62); b(0.04, -0.245, 0.36, 0.13); } if (l === "O" || l === "U") { b(-0.17, 0, 0.13, 0.62); b(0.17, 0, 0.13, 0.62); b(0, -0.245, 0.4, 0.13); if (l === "O") b(0, 0.245, 0.4, 0.13); }
}
/** Le palier : trois marches qui arrivent, une fenêtre sur les nuages, le panneau. */
function palier(L: ListeO): void {
  const B = (p: V3, s: V3, c: string, k: Parameters<typeof bx>[4] = "pierre", nom?: string | false, lum?: number) => bx(L, p, s, c, k, undefined, null, lum, nom);
  for (const [x0, x1, y0, y1] of [[14.8, 16.2, 0, 7.4], [19.0, 22.4, 0, 7.4], [16.2, 19.0, 0, 1.5], [16.2, 19.0, 5.2, 7.4]] as const) B([(x0 + x1) / 2, (y0 + y1) / 2, -5.4], [x1 - x0, y1 - y0, 0.8], "#B9C3D6", "pierre", "mur");
  for (const x of [16.2, 19.0]) B([x, 3.35, -4.94], [0.24, 3.9, 0.24], CORNICHE, "pierre", false); for (const y of [1.45, 5.25]) B([17.6, y, -4.9], [3.3, 0.26, 0.4], CORNICHE, "pierre", false); for (const x of [17.13, 18.07]) B([x, 3.35, -5.2], [0.12, 3.8, 0.12], CORNICHE, "pierre", false);
  B([22.8, 3.7, -0.4], [0.8, 7.4, 10.8], "#B9C3D6", "pierre", "mur"); B([18.6, 7.7, -2.6], [8.4, 0.6, 6.4], SOMBRE, "pierre", false);
  bx(L, [21.0, 3.75, -4.93], [2.96, 2.96 * RATIO_PALIER + 0.1, 0.07], "#8A6A4C", "bois", [0, 0, -0.03], null, undefined, false); affiche(L, [21.0, 3.75, -4.88], 0, [2.8, 2.8 * RATIO_PALIER], texPalier(), -0.03);
  // une rampe de fer, un paillasson, des chaussures d'enfant, usées, qui attendent
  B([15.65, 0.03, -0.5], [1.3, 0.05, 2.2], "#8FA0B8", "laine", false); for (const s of [0, 1]) { bx(L, [15.5 + 0.08 * s, 0.13, 1.9 + 0.32 * s], [0.5, 0.2, 0.2], "#7E90AC", "cuir", [0, 0.2 * s, 0], null, undefined, false); bx(L, [15.4 + 0.08 * s, 0.26, 1.9 + 0.32 * s], [0.26, 0.16, 0.2], "#7E90AC", "cuir", [0, 0.2 * s, 0], null, undefined, false); }
}
/** La tour, dehors, sous la chambre : pour le plan vu des nuages. */
function dehors(L: ListeO): void {
  const B = (p: V3, s: V3, c = PIERRE, k: Parameters<typeof bx>[4] = "pierre", lum?: number) => bx(L, p, s, c, k, undefined, null, lum, false);
  B([0, -21.3, 0.6], [29.4, 40.4, 20.8]); B([0, -1.6, 0.6], [31.4, 1.2, 22.8], CORNICHE); B([0, -14.6, 0.6], [31, 1.2, 22.4], CORNICHE); for (const x of [-1, 1]) B([x * 13.6, -21.4, -9.6], [2.4, 40.2, 1.6], SOMBRE); for (const x of [-7.6, 0, 7.6]) { B([x, -7.6, -9.9], [2.2, 5.4, 0.2], "#4A5C86", "sans"); B([x, -10.6, -9.95], [3.0, 0.4, 0.5], CORNICHE); }
  for (const [x, h] of [[-14.3, 2.4], [-10, 1.6], [-5.6, 1.5], [14.0, 2.2]] as const) B([x, H_MUR + h / 2, Z_MUR - 0.4], [1.5, h, 1.0], SOMBRE);
}

// ------------------------------------------------------------------ Dans la bille : la petite chambre du soir
/** Le berceau : matelas, bord ; le petit tabouret d'Elio. */
export const BERCEAU = { l: 1.75, p: 0.98, matelas: 0.66, bord: 0.9 } as const;
function soir(): ListeO {
  const L = liste(), B = (p: V3, s: V3, c: string, k: Parameters<typeof bx>[4] = "mat", nom?: string | false, lum?: number, r?: V3) => bx(L, p, s, c, k, r, null, lum, nom), q = BERCEAU, P = "#AFC8E6", PL = "#F6F2E8";
  B([0.6, -0.15, 0.4], [11.4, 0.3, 9.6], "#C49E78", "parquet", "sol"); mur(L, [-4.4, -4], [6, -4], 5.2, { c: P, corniche: PL, plinthe: PL }); mur(L, [-4.4, 5], [-4.4, -4], 5.2, { c: P, corniche: PL, plinthe: PL }); mur(L, [6, 4.9], [-4.4, 4.9], 5.2, { c: P, corniche: PL, plinthe: PL });
  B([0.8, 5.3, 0.45], [10.8, 0.2, 9.4], "#EEF2F8", "platre", false);
  // la fenêtre du mur de gauche : le soir, une lune, trois étoiles
  const x = -4.26; B([x, 3.05, -1.7], [0.04, 2.1, 1.9], "#34508E", "sans", false); sp(L, [x + 0.03, 3.5, -1.35], [0.05, 0.5, 0.5], "#F4F8FF", "lum", undefined, null, 1.1); for (const [y, z] of [[3.75, -2.25], [2.6, -1.2], [3.05, -2.0]]) sp(L, [x + 0.03, y, z], [0.03, 0.07, 0.07], "#FFFFFF", "lum", undefined, null, 1.2);
  for (const z of [-2.7, -1.7, -0.7]) B([x + 0.05, 3.05, z], [0.12, 2.24, 0.11], PL, "bois", false); for (const y of [1.98, 3.05, 4.12]) B([x + 0.05, y, -1.7], [0.12, 0.11, 2.1], PL, "bois", false); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) B([x + 0.16 + 0.04 * (i % 2), 2.95, -1.7 + s * (1.28 - 0.13 * i)], [0.09, 2.8, 0.15], i % 2 ? "#8FB0DA" : "#A4C2E8", "tissu", false);
  // la banderole, à moitié de travers, et ses ficelles
  pq(L, [-4.2, 4.35, 1.75], [4.2, 0.84], texBienvenue(), { r: [0, PI / 2, 0], alpha: true, rug: 0.9 }); affiche(L, [-4.21, 2.5, 3.6], PI / 2, [1.2, 0.9], texPorteSoir(), -0.05);
  // la commode, sa veilleuse, le doudou ; une chaise à bascule ; un tapis
  commode(L, tr(null, [-3.75, 0, 2.05], [0, PI / 2, 0]), [1.9, 1.35, 0.8], "#D9C2A2", 3); cy(L, [-3.8, 1.46, 2.5], [0.3, 0.2, 0.3], "#E9E2D4", "lisse", undefined, null, undefined, false); sp(L, [-3.8, 1.78, 2.5], [0.52, 0.5, 0.52], "#FFE3C4", "lum", undefined, null, 1.25);
  for (const [a, s] of [[[-3.72, 1.6, 1.6], 0.44], [[-3.7, 1.94, 1.6], 0.34]] as const) sp(L, a as unknown as V3, [s, s, s], "#C9B8A2", "laine"); for (const z of [-0.12, 0.12]) sp(L, [-3.7, 2.1, 1.6 + z], [0.13, 0.13, 0.1], "#B8A48C", "laine");
  tapis(L, [0.5, 0.01, 1.2], [4.6, 3.6], "#8FB8A8", "#DDEBE4"); cable(L, [-4.2, 4.9, -0.3], [-4.2, 4.72, 0.0], 0.0, 0.03, "#F4EFE0", 2); cable(L, [-4.2, 4.72, 3.8], [-4.2, 4.95, 4.2], 0, 0.03, "#F4EFE0", 2);
  // la porte entrouverte du mur d'en face : la lumière du couloir (on la voit derrière Elio, depuis le berceau)
  B([1.9, 1.75, 4.74], [0.62, 3.4, 0.06], "#FFEAD2", "lum", false, 1.0); B([1.5, 1.8, 4.72], [0.14, 3.6, 0.16], PL, "bois", false); B([3.1, 1.8, 4.72], [0.14, 3.6, 0.16], PL, "bois", false); B([2.3, 3.62, 4.72], [1.74, 0.14, 0.16], PL, "bois", false); B([2.62, 1.75, 4.7], [0.84, 3.4, 0.09], "#EDF1F6", "bois", "porte");
  for (const [i, xx, y] of [[4, -1.5, 3.3], [2, -0.05, 3.7], [1, -2.8, 3.8]] as const) affiche(L, [xx, y, 4.73], PI, [1.15, 0.9], texDessin(i, 4), 0.04 * (i - 2));
  // le berceau : bois clair, barreaux, matelas, couverture d'étoiles
  const W = "#E6D6BE"; for (const z of [-1, 1]) { B([0, q.bord, (z * q.p) / 2], [q.l, 0.09, 0.07], W, "bois", "berceau"); B([0, 0.46, (z * q.p) / 2], [q.l, 0.09, 0.07], W, "bois", "berceau"); for (let i = 0; i < 8; i++) B([-q.l / 2 + 0.14 + i * 0.21, 0.68, (z * q.p) / 2], [0.05, 0.4, 0.05], W, "bois", false); }
  for (const s of [-1, 1]) { B([(s * q.l) / 2, 0.86, 0], [0.09, 0.8, q.p + 0.06], W, "bois", "berceau"); B([(s * q.l) / 2, 1.3, 0], [0.09, 0.12, q.p * 0.62], W, "bois", "berceau"); for (const z of [-1, 1]) B([(s * q.l) / 2, 0.28, z * 0.36], [0.09, 0.5, 0.12], W, "bois", "berceau", undefined, [z * 0.24, 0, 0]); for (let i = 0; i < 5; i++) { const a = -0.5 + i * 0.25; B([(s * q.l) / 2, 0.05 + 1.1 * (1 - Math.cos(a)), 1.1 * Math.sin(a)], [0.1, 0.09, 0.3], W, "bois", false, undefined, [-a, 0, 0]); } }
  B([0, q.matelas - 0.1, 0], [q.l - 0.1, 0.2, q.p - 0.1], "#FFFFFF", "tissu", "~matelas"); B([-0.58, q.matelas + 0.04, 0], [0.4, 0.09, 0.62], "#EAF2FC", "tissu", "~oreiller"); B([0.3, q.matelas + 0.09, 0], [0.76, 0.2, q.p - 0.16], "#A9C8EC", "laine", "~couverture"); for (const [xx, h, l, z] of [[0.17, 0.235, 0.5, 0.62], [0.14, 0.27, 0.4, 0.42], [0.155, 0.295, 0.17, 0.32]]) B([xx, q.matelas + h / 2, 0.02], [l, h, z], "#A9C8EC", "laine", "~couverture"); // la bosse des petites jambes, bien au chaud
  B([-0.055, q.matelas + 0.14, 0.02], [0.09, 0.28, 0.46], "#F4F8FF", "laine", "~couverture"); B([-0.04, q.matelas + 0.1, 0], [0.09, 0.22, q.p - 0.14], "#F4F8FF", "laine", "~couverture");
  return L;
}
const MEMO = new Map<string, ListeO>();
export function fixe(ou: string): ListeO { let L = MEMO.get(ou); if (!L) { L = ou === "soir" ? soir() : chambre(Number(ou.slice(1)) || 0); MEMO.set(ou, L); } return L; }
void tube;

/**
 * « Règle n°18 » (chaise) — le décor : un bourg de montagne ORIGINAL au début de l'hiver, en listes de boîtes, cylindres, sphères et plaques.
 * La rue et ses maisons aux grandes BAIES ouvertes sur la salle à manger (table, chaises de bois, la chaise bleue vide), boîtes aux lettres
 * aux prénoms, toits enneigés, guirlandes ; l'ATELIER-CUISINE de Basile (établi, outils au mur, horloges réparées, poêle, fauteuil, table
 * ronde) ; la place (sapin, panneau, boulangerie, école) ; les montagnes.
 * Ce qui s'anime : les prénoms qui s'écrivent, aiguilles et balanciers, le feu, les lampes (celle de l'atelier se balance), la neige, l'éclat.
 */
import { BAS, C3, ECOLE_X, ETABLI, FACT, FAC_N, FAC_S, FAUTEUIL, H_BAIE, H_BOITE, H_PAN, H_PLAF, H_TABLE, L_PAN, MAISONS, PANNEAU, POELE, R_TB, RUE_Z, SAPIN, TABLE_D, TABLE_L, TB, Y_RUE, al, boiteDe, type Maison, type V3 } from "./monde";
import { E, balance, boite, eclatVol, heure, noel, nuitPeinture, periode, type DonneesC, type Periode, type Scene } from "./histoire";
import { bx, chaise, cy, face, liste, neige, pq, sp, tache, tube, type ListeO } from "./objets";
import { PI, k01, tr, type M4 } from "./poses";
import { RATIO_ENSEIGNE, RATIO_P18, texAffiche19, texCadran, texEnseigne, texHaloChaud, texPanneau18, texPaves, texPhoto, texPlanches, texPlaque } from "./toile";

const BLANC = "#F4F0E6";
const NEIGE = "#F1F5FB";
const BOIS = "#7A4E2C";
const BOIS_F = "#55341C";
const BOIS_C = "#B98550";
const VERRE = "#2A3A50";
const FER = "#2A2A30";
const CHAUD = "#FFC878";

type Fen = { M: M4; x: number; y: number; l: number; h: number };
const FEN: Fen[] = [];

// ================================================================== Maisons
function fenetre(L: ListeO, M: M4, x: number, y: number, l: number, h: number, volet: string): void {
  FEN.push({ M, x, y, l, h });
  bx(L, [x, y, 0.02], [l, h, 0.06], VERRE, "lisse", undefined, M);
  bx(L, [x, y, 0.08], [0.07, h, 0.05], BLANC, "mat", undefined, M);
  bx(L, [x, y + h * 0.12, 0.08], [l, 0.07, 0.05], BLANC, "mat", undefined, M);
  bx(L, [x, y - h / 2 - 0.07, 0.16], [l + 0.3, 0.12, 0.3], BLANC, "mat", undefined, M);
  bx(L, [x, y - h / 2 + 0.04, 0.2], [l + 0.2, 0.1, 0.22], NEIGE, "mat", undefined, M);
  for (const s of [-1, 1]) bx(L, [x + s * (l / 2 + 0.28), y, 0.09], [0.5, h + 0.08, 0.07], volet, "mat", undefined, M);
}
/** Toit à deux pans (faîtage parallèle à la rue), couche de neige, cheminée. `zf` = façade, `dir` = +1 vers le nord. */
function toit(L: ListeO, cx: number, w: number, p: number, h: number, zc: number, coul: string, mur: string, R: number): void {
  const demi = p / 2 + 0.7;
  const th = Math.atan2(R, p / 2);
  const lg = demi / Math.cos(th);
  for (const s of [1, -1]) {
    const c: V3 = [cx, h + R - (Math.tan(th) * demi) / 2, zc + (s * demi) / 2];
    const n: V3 = [0, Math.cos(th), s * Math.sin(th)];
    const at = (d: number): V3 => [c[0], c[1] + n[1] * d, c[2] + n[2] * d];
    bx(L, at(0.12), [w + 0.5, 0.22, lg], coul, "mat", [s * th, 0, 0]);
    bx(L, at(0.32), [w + 0.3, 0.2, lg * 0.94], NEIGE, "mat", [s * th, 0, 0]);
  }
  // pignons
  const Pg = tr(null, [cx, h, zc], undefined, [1, R / (p / 2), 1]);
  bx(L, [0, 0, 0], [w - 0.06, p / Math.SQRT2 - 0.05, p / Math.SQRT2 - 0.05], mur, "mat", [PI / 4, 0, 0], Pg);
  const xc = cx + w * 0.27;
  bx(L, [xc, h + R + 0.1, zc - 0.7], [0.85, 1.9, 0.85], "#8A5A44");
  bx(L, [xc, h + R + 1.12, zc - 0.7], [1.0, 0.2, 1.0], NEIGE);
}
/** Façade basse percée (ouvertures triées par x). */
function murBas(L: ListeO, m: Maison): void {
  const z = FAC_N - 0.15;
  const ouv = [m.porte, m.baie].slice().sort((a, b) => a[0] - b[0]);
  const bord = (a: number, b: number) => {
    if (b - a > 0.02) {
      bx(L, [m.cx + (a + b) / 2, H_BAIE / 2, z], [b - a, H_BAIE, 0.3], m.mur);
      bx(L, [m.cx + (a + b) / 2, 0.3, z + 0.18], [b - a, 0.6, 0.12], "#8E8680");
    }
  };
  bord(-m.w / 2, ouv[0][0]);
  bord(ouv[0][1], ouv[1][0]);
  bord(ouv[1][1], m.w / 2);
  // appui de la baie et cadre de bois
  const [a, b] = m.baie;
  bx(L, [m.cx + (a + b) / 2, 0.11, z], [b - a, 0.22, 0.36], m.mur);
  bx(L, [m.cx + (a + b) / 2, 0.25, z + 0.06], [b - a + 0.16, 0.08, 0.5], BLANC);
  for (const x of [a, b]) bx(L, [m.cx + x, H_BAIE / 2 + 0.1, z + 0.08], [0.14, H_BAIE - 0.2, 0.34], BLANC);
  for (const x of m.porte) bx(L, [m.cx + x, H_BAIE / 2, z + 0.08], [0.12, H_BAIE, 0.34], BLANC);
}
function coque(L: ListeO, m: Maison): void {
  const { cx, w, p, h } = m;
  const zc = FAC_N - p / 2;
  const zb = FAC_N - p;
  // sol, mur du fond, murs de côté (dedans : papier peint ; dehors : crépi), plafond, étage
  bx(L, [cx, -0.1, zc], [w, 0.18, p], BOIS_F);
  pq(L, [cx, 0.012, zc], [w - 0.4, p], texPlanches([3, 3], m.id === "basile" ? "#9A6A40" : "#B4824E", "rgba(50,26,10,0.5)"), { r: [-PI / 2, 0, 0], rug: 0.6 });
  bx(L, [cx, H_PLAF / 2, zb + 0.1], [w, H_PLAF, 0.2], m.papier);
  bx(L, [cx, 0.55, zb + 0.23], [w - 0.3, 1.1, 0.06], m.id === "basile" ? BOIS : BLANC);
  for (const s of [-1, 1]) {
    bx(L, [cx + s * (w / 2 - 0.1), H_PLAF / 2, zc], [0.2, H_PLAF, p], m.mur);
    bx(L, [cx + s * (w / 2 - 0.23), H_PLAF / 2, zc], [0.06, H_PLAF, p - 0.3], m.papier);
    bx(L, [cx + s * (w / 2 - 0.27), 0.55, zc], [0.05, 1.1, p - 0.4], m.id === "basile" ? BOIS : BLANC);
  }
  bx(L, [cx, (H_PLAF + h) / 2, zc], [w, h - H_PLAF, p], m.mur);
  bx(L, [cx, H_PLAF - 0.06, zc - 0.1], [w - 0.3, 0.1, p - 0.4], m.id === "basile" ? "#8A6238" : "#E8D6B4");
  for (let i = 0; i < 4; i++) bx(L, [cx, H_PLAF - 0.18, FAC_N - 0.9 - (i * (p - 1.6)) / 3], [w - 0.4, 0.2, 0.22], BOIS);
  // linteau, poutre, plinthe d'étage
  bx(L, [cx, (H_BAIE + H_PLAF) / 2, FAC_N - 0.15], [w, H_PLAF - H_BAIE, 0.3], m.mur);
  bx(L, [cx, H_BAIE + 0.12, FAC_N + 0.06], [w + 0.1, 0.24, 0.2], BOIS);
  bx(L, [cx, H_BAIE + 0.28, FAC_N + 0.1], [w, 0.1, 0.24], NEIGE);
  const R = m.id === "basile" ? 2.6 : 2.1;
  toit(L, cx, w, p, h, zc, m.toit, m.mur, R);
  const Mf = tr(null, [cx, 0, FAC_N], undefined);
  for (const x of m.id === "basile" ? [-3, 0, 3] : [-1.75, 1.75]) fenetre(L, Mf, x, h - 1.25, 1.1, 1.25, m.volet);
  // glaçons sous l'avant-toit
  for (let i = 0; i < 9; i++) {
    const hh = 0.18 + 0.3 * al(i * 3 + cx);
    bx(L, [cx - w / 2 + 0.4 + (i * (w - 0.8)) / 8, h - 0.32 - hh / 2, FAC_N + 0.62], [0.07, hh, 0.07], "#DCEBFA", "lisse");
  }
}
function boiteFixe(L: ListeO, m: Maison): void {
  const [x, , z] = boiteDe(m);
  bx(L, [x, 0.65, z], [0.16, 1.3, 0.16], BOIS_F);
  bx(L, [x, H_BOITE, z], [1.24, 0.9, 0.62], m.pCoul);
  bx(L, [x, H_BOITE + 0.5, z], [1.36, 0.1, 0.74], BOIS_F);
  bx(L, [x, H_BOITE + 0.61, z], [1.3, 0.13, 0.7], NEIGE);
}
/** La salle à manger d'une maison ordinaire. */
function salle(L: ListeO, m: Maison, i: number): void {
  const X = (x: number) => m.cx + x;
  const zb = FAC_N - m.p;
  const [tx, , tz] = TABLE_L;
  const [tw, td] = TABLE_D;
  bx(L, [X(tx), H_TABLE - 0.05, tz], [tw, 0.1, td], BOIS_C, "lisse");
  for (const a of [-1, 1]) for (const b of [-1, 1]) bx(L, [X(tx + a * (tw / 2 - 0.14)), 0.5, tz + b * (td / 2 - 0.14)], [0.14, 1, 0.14], BOIS);
  // chemin de table, soupière, assiettes, pain
  bx(L, [X(tx), H_TABLE + 0.012, tz], [tw - 0.02, 0.02, 0.5], ["#C8303A", "#3A7A5A", "#2E5A9A", "#E0A030"][i % 4]);
  cy(L, [X(tx + 0.25), H_TABLE + 0.16, tz + 0.05], [0.5, 0.26, 0.5], BLANC, "lisse");
  sp(L, [X(tx + 0.25), H_TABLE + 0.32, tz + 0.05], [0.4, 0.14, 0.4], BLANC, "lisse");
  for (const [x, z] of [[0.35, -8.72], [1.65, -8.72], [1.95, -8.3]]) cy(L, [X(x), H_TABLE + 0.04, z], [0.42, 0.05, 0.42], BLANC, "lisse");
  bx(L, [X(0.3), H_TABLE + 0.12, -8.05], [0.55, 0.18, 0.22], "#C88A3A", "mat", [0, 0.4, 0]);
  // tapis, buffet, cadres, rideaux
  bx(L, [X(0.6), 0.022, -8.3], [5.0, 0.02, 3.6], ["#A8483E", "#3E6E8A", "#8A6A3A", "#4A7A5A"][(i + 1) % 4]);
  bx(L, [X(-2.35), 0.6, zb + 0.55], [1.7, 1.2, 0.6], BOIS);
  bx(L, [X(-2.35), 1.23, zb + 0.55], [1.8, 0.08, 0.7], BOIS_F);
  sp(L, [X(-2.7), 1.45, zb + 0.55], [0.34, 0.4, 0.34], "#C8303A", "lisse");
  if (i !== FACT) for (const [x, y, c] of [[0.3, 2.5, "#5A8AB8"], [1.7, 2.35, "#C88A5A"], [-1.0, 2.6, "#6A9A6A"]] as Array<[number, number, string]>) {
    bx(L, [X(x), y, zb + 0.24], [0.8, 0.62, 0.08], BOIS_F);
    bx(L, [X(x), y, zb + 0.29], [0.62, 0.44, 0.04], c);
  }
  // suspension
  bx(L, [X(tx - 0.3), 3.35, tz], [0.04, 0.8, 0.04], FER);
}
/** L'atelier-cuisine de Basile. */
export const HORLOGES: Array<[number, number, number, string, number]> = [[21.0, 2.75, 0.42, "#F4EBD2", 0], [22.0, 2.95, 0.3, "#E8F0F4", 2.1], [22.75, 2.55, 0.36, "#F4EBD2", 4.4], [23.7, 2.9, 0.5, "#FFF6E0", 1.2], [24.75, 2.6, 0.32, "#E4F0E0", 3.3], [25.5, 2.95, 0.38, "#F4EBD2", 5.2]];
const Z_FOND = FAC_N - BAS.p + 0.2;
function atelier(L: ListeO): void {
  // table ronde
  cy(L, [TB[0], H_TABLE - 0.05, TB[2]], [R_TB * 2, 0.11, R_TB * 2], BOIS_C, "lisse");
  cy(L, [TB[0], 0.5, TB[2]], [0.3, 1.0, 0.3], BOIS);
  cy(L, [TB[0], 0.06, TB[2]], [1.2, 0.1, 1.2], BOIS_F);
  bx(L, [TB[0], 0.02, TB[2] + 0.3], [5.4, 0.02, 4.4], "#8A3E32");
  bx(L, [TB[0], 0.026, TB[2] + 0.3], [4.9, 0.02, 3.9], "#C89A5A");
  // établi contre le mur ouest : plateau épais, étau, tiroirs, pots de peinture (marron, blanc, vert, ocre)
  const [ex, , ez] = ETABLI;
  bx(L, [ex, 1.02, ez], [1.25, 0.16, 4.2], BOIS_C);
  bx(L, [ex - 0.1, 0.48, ez], [0.95, 0.94, 3.9], BOIS);
  for (let i = 0; i < 4; i++) {
    bx(L, [ex + 0.4, 0.66, ez - 1.45 + i * 0.97], [0.06, 0.4, 0.85], BOIS_C);
    sp(L, [ex + 0.46, 0.66, ez - 1.45 + i * 0.97], [0.1, 0.1, 0.1], "#E0B050", "metal");
  }
  bx(L, [ex + 0.35, 1.25, ez + 1.6], [0.4, 0.3, 0.4], "#5A6470", "metal");
  ([["#74431F", -1.7], ["#F0ECE0", -1.25], ["#4A8A5A", 1.05], ["#C8862E", -0.85]] as Array<[string, number]>).forEach(([c, dz]) => {
    cy(L, [ex - 0.2, 1.27, ez + dz], [0.34, 0.34, 0.34], "#C8CCD4", "metal");
    cy(L, [ex - 0.2, 1.45, ez + dz], [0.3, 0.04, 0.3], c, "lisse");
  });
  // l'horloge en réparation, engrenages
  bx(L, [ex + 0.15, 1.45, -9.75], [0.36, 0.7, 0.62], BOIS_F, "lisse");
  for (let i = 0; i < 5; i++) cy(L, [ex + 0.3 + 0.1 * (i % 2), 1.13, -10.5 - 0.22 * i], [0.2, 0.04, 0.2], "#E0B050", "metal");
  // panneau d'outils (mur ouest) : marteau, scie, clés, équerre
  const xm = BAS.cx - BAS.w / 2 + 0.34;
  bx(L, [xm, 2.45, ez], [0.08, 1.5, 3.8], "#6A4426");
  for (let i = 0; i < 6; i++) {
    const z = ez - 1.55 + i * 0.62;
    bx(L, [xm + 0.08, 2.35, z], [0.06, 0.75, 0.1], i % 2 ? "#D0402E" : "#D9AE74");
    bx(L, [xm + 0.09, 2.8, z], [0.08, 0.2, 0.36 - 0.04 * i], "#A8B0BA", "metal");
  }
  // mur du fond : étagère, bocaux ; horloges (cadrans ici, aiguilles animées) ; petite fenêtre
  bx(L, [23.2, 1.75, Z_FOND + 0.25], [3.6, 0.09, 0.45], BOIS_F);
  for (let i = 0; i < 8; i++) cy(L, [21.7 + i * 0.42, 1.95, Z_FOND + 0.25], [0.24, 0.3 + 0.08 * (i % 3), 0.24], ["#C8862E", "#8A3E32", "#4A8A5A", "#E8D8B0"][i % 4], "lisse");
  for (const [x, y, r, c] of HORLOGES) {
    cy(L, [x, y, Z_FOND + 0.1], [r * 2.25, 0.14, r * 2.25], BOIS_F, "lisse", [PI / 2, 0, 0]);
    pq(L, [x, y, Z_FOND + 0.19], [r * 2, r * 2], texCadran(c), { alpha: true, rug: 0.6 });
  }
  bx(L, [23.0, 0.55, Z_FOND + 0.4], [2.6, 1.1, 0.7], BOIS);
  bx(L, [23.0, 1.13, Z_FOND + 0.4], [2.7, 0.09, 0.8], BOIS_C);
  // poêle de fonte, tuyau, marmite
  const [px, , pz] = POELE;
  bx(L, [px, 0.75, pz], [1.4, 1.1, 1.0], "#26262C", "lisse");
  for (const a of [-0.55, 0.55]) for (const b of [-0.35, 0.35]) bx(L, [px + a, 0.1, pz + b], [0.12, 0.2, 0.12], "#26262C");
  bx(L, [px, 1.33, pz], [1.55, 0.09, 1.12], "#34343C", "lisse");
  cy(L, [px + 0.35, 2.6, pz - 0.2], [0.3, 2.5, 0.3], "#34343C", "lisse");
  cy(L, [px - 0.25, 1.6, pz + 0.1], [0.72, 0.46, 0.72], "#B4522E", "metal");
  cy(L, [px - 0.25, 1.84, pz + 0.1], [0.62, 0.04, 0.62], "#D88A3A", "lisse");
  // le fauteuil près du mur du fond
  const M = tr(null, [FAUTEUIL.x, 0, FAUTEUIL.z], [0, FAUTEUIL.ry, 0]);
  bx(L, [0, 0.35, 0], [1.5, 0.5, 1.2], "#5E7A4E", "mat", undefined, M);
  bx(L, [0, 1.05, -0.5], [1.5, 1.3, 0.32], "#6A8A58", "mat", undefined, M);
  for (const s of [-1, 1]) bx(L, [s * 0.7, 0.72, 0], [0.28, 0.5, 1.2], "#6A8A58", "mat", undefined, M);
  // suspension : la tige est animée
}

// ================================================================== Montagnes, sapins, place
function montagne(L: ListeO, x: number, z: number, s: number, g: number): void {
  const n = 9;
  for (let i = 0; i < n; i++) {
    const u = i / n;
    const l = s * (1 - u) * (0.96 + 0.08 * al(g + i));
    const nei = u > 0.42 + 0.1 * al(g * 3 + i);
    bx(L, [x + (al(g + i * 5) - 0.5) * s * 0.05, (u + 0.5 / n) * s * 0.72 - 2, z], [l, (s * 0.74) / n, l], nei ? "#E8EEF8" : ["#6E7E98", "#7A8AA2", "#64748E"][i % 3], "sans", [0, PI / 4 + 0.12 * (al(g * 7 + i) - 0.5), 0]);
  }
}
function pin(L: ListeO, x: number, z: number, h: number, g: number): void {
  bx(L, [x, h * 0.08, z], [h * 0.08, h * 0.2, h * 0.08], BOIS_F);
  for (let i = 0; i < 5; i++) {
    const u = i / 5;
    const l = h * 0.46 * (1 - u * 0.86);
    bx(L, [x, h * (0.24 + 0.165 * i), z], [l, h * 0.13, l], ["#2E5A40", "#27503A"][i % 2], "mat", [0, g + i * 0.5, 0]);
    bx(L, [x, h * (0.31 + 0.165 * i), z], [l * 0.86, h * 0.03, l * 0.86], NEIGE, "mat", [0, g + i * 0.5, 0]);
  }
}
function place(L: ListeO): void {
  bx(L, [46, -0.12, 0], [32, 0.24, 34], "#B8AEA2");
  pq(L, [46, 0.012, 0], [31, 33], texPaves([12, 13]), { r: [-PI / 2, 0, 0], rug: 0.9 });
  // école : façade vers l'ouest
  const M = tr(null, [ECOLE_X + 4, 0, 0.5], [0, -PI / 2, 0]);
  bx(L, [0, 3.2, 0], [17, 6.4, 8], "#E2B070", "mat", undefined, M);
  bx(L, [0, 0.4, 4.06], [17.05, 0.8, 0.14], "#8E8680", "mat", undefined, M);
  bx(L, [0, 6.6, 0.2], [17.8, 0.4, 8.8], "#7A3E2E", "mat", undefined, M);
  bx(L, [0, 6.9, 0.2], [17.4, 0.24, 8.4], NEIGE, "mat", undefined, M);
  bx(L, [0, 8.2, 2.4], [2.4, 2.6, 2.4], "#E2B070", "mat", undefined, M);
  bx(L, [0, 9.7, 2.4], [3.0, 0.5, 3.0], "#7A3E2E", "mat", undefined, M);
  bx(L, [0, 10.05, 2.4], [2.6, 0.24, 2.6], NEIGE, "mat", undefined, M);
  sp(L, [0, 8.3, 3.75], [0.9, 0.9, 0.5], "#E0B050", "metal", undefined, M);
  const Mf = tr(M, [0, 0, 4.0], undefined);
  for (const y of [2.1, 4.9]) for (const x of [-6.6, -4.1, 4.1, 6.6]) fenetre(L, Mf, x, y, 1.3, 1.5, "#A33A34");
  bx(L, [0, 1.5, 0.05], [2.4, 3.0, 0.12], "#8A3A2E", "mat", undefined, Mf);
  bx(L, [0, 1.5, 0.13], [0.08, 2.9, 0.06], BLANC, "mat", undefined, Mf);
  pq(L, [0, 3.75, 0.3], [4.4, 4.4 / RATIO_ENSEIGNE], texEnseigne("ÉCOLE", "#F4F0E6", "#1F4E7A"), { M: Mf, brut: 0.95 });
  // boulangerie, côté sud, tournée vers la place
  const Mb = tr(null, [40, 0, 14.5], [0, PI, 0]);
  bx(L, [0, 2.9, 0], [9, 5.8, 7], "#F0C8C0", "mat", undefined, Mb);
  bx(L, [0, 6.0, 0], [9.6, 0.4, 7.8], "#7A3E2E", "mat", undefined, Mb);
  bx(L, [0, 6.3, 0], [9.2, 0.24, 7.4], NEIGE, "mat", undefined, Mb);
  bx(L, [0, 1.6, 3.55], [6, 2.2, 0.1], CHAUD, "lum", undefined, Mb, 0.9);
  for (let i = 0; i < 6; i++) bx(L, [-3 + i * 1.2, 3.1, 4.1], [1.2, 0.1, 1.4], i % 2 ? BLANC : "#D8607A", "mat", [0.35, 0, 0], Mb);
  pq(L, [0, 4.2, 3.85], [5.4, 5.4 / RATIO_ENSEIGNE], texEnseigne("BOULANGERIE", "#F4F0E6", "#A33A54"), { M: Mb, brut: 0.95 });
  // sapin de la place
  const [sx, , sz] = SAPIN;
  bx(L, [sx, 0.35, sz], [0.6, 0.8, 0.6], BOIS_F);
  for (let i = 0; i < 8; i++) {
    const l = 4.6 * (1 - i * 0.115);
    cy(L, [sx, 1.1 + i * 0.95, sz], [l, 0.75, l], ["#2E6A44", "#27593A"][i % 2]);
    cy(L, [sx, 1.52 + i * 0.95, sz], [l * 0.84, 0.12, l * 0.84], NEIGE);
  }
  // panneau de la règle
  const [nx, , nz] = PANNEAU;
  const hp = L_PAN / RATIO_P18;
  for (const s of [-1, 1]) bx(L, [nx + s * (L_PAN / 2 - 0.2), H_PAN / 2 + 0.3, nz - 0.12], [0.16, H_PAN + 0.6, 0.16], BOIS_F);
  bx(L, [nx, H_PAN, nz - 0.1], [L_PAN + 0.24, hp + 0.24, 0.12], BOIS);
  bx(L, [nx, H_PAN + hp / 2 + 0.22, nz - 0.06], [L_PAN + 0.5, 0.14, 0.5], BOIS_F);
  bx(L, [nx, H_PAN + hp / 2 + 0.36, nz - 0.06], [L_PAN + 0.4, 0.16, 0.46], NEIGE);
  // des tas de neige, un banc
  for (let i = 0; i < 14; i++) sp(L, [31.5 + al(i * 3) * 20, 0, i % 2 ? 9.5 + al(i) * 2 : -9 - al(i) * 3], [1.6 + al(i * 5) * 1.6, 0.7, 1.4], NEIGE);
}

export type Decor = { fixe: ListeO; facade: ListeO; neigeRue: ListeO };
let memo: Decor | null = null;
export function decor(): Decor {
  if (memo) return memo;
  FEN.length = 0;
  const L = liste();
  const Fa = liste();
  const Nr = liste();
  // sol lointain enneigé, chaussée, trottoirs
  bx(L, [0, -0.45, 0], [420, 0.4, 420], NEIGE, "sans");
  pq(L, [-15, Y_RUE, (RUE_Z[0] + RUE_Z[1]) / 2], [90, RUE_Z[1] - RUE_Z[0]], texPaves([34, 3.3]), { r: [-PI / 2, 0, 0], rug: 0.85 });
  bx(L, [-15, -0.12, (FAC_N + RUE_Z[0]) / 2], [90, 0.23, RUE_Z[0] - FAC_N], "#C2B8AA");
  bx(L, [-15, -0.12, (FAC_S + RUE_Z[1]) / 2], [90, 0.23, FAC_S - RUE_Z[1]], "#C2B8AA");
  for (const z of [RUE_Z[0], RUE_Z[1]]) bx(L, [-15, -0.08, z], [90, 0.2, 0.16], "#98908A");
  MAISONS.forEach((m, i) => {
    coque(L, m);
    murBas(L, m);
    boiteFixe(L, m);
    salle(L, m, i);
    // porte ouverte, rabattue vers l'intérieur
    bx(L, [m.cx + m.porte[0] + 0.12, 1.6, FAC_N - 0.95], [0.1, 3.1, 1.3], m.volet);
    // bourrelets de neige au pied des murs
    for (const x of [-3.4, 3.35]) sp(L, [m.cx + x, 0, FAC_N + 0.3], [0.9, 0.45, 0.6], NEIGE);
  });
  coque(L, BAS);
  murBas(Fa, BAS);
  boiteFixe(L, BAS);
  atelier(L);
  // bardage de bois de la maison de Basile (étage)
  for (let i = 0; i < 6; i++) bx(L, [BAS.cx, H_PLAF + 0.15 + i * 0.46, FAC_N + 0.02], [BAS.w, 0.05, 0.06], "#7A4E2C");
  // rangée sud : façades simples, tournées vers le nord
  const murs = ["#E0A862", "#D27A5A", "#EADCC0", "#C88A5A", "#E6C478", "#D8A08A", "#C46A4A", "#E8D2A8"];
  for (let i = 0; i < 8; i++) {
    const cx = -29 + i * 7.9;
    const h = 5.0 + 0.5 * al(i * 3.1);
    bx(L, [cx, h / 2, FAC_S + 3], [7.4, h, 6], murs[i]);
    toit(L, cx, 7.4, 6, h, FAC_S + 3, "#6A3A2E", murs[i], 1.9);
    const M = tr(null, [cx, 0, FAC_S], [0, PI, 0]);
    for (const y of [1.7, 4.1]) for (const x of [-2.2, 0.3, 2.4]) {
      if (y < 2 && x === 0.3) continue;
      fenetre(L, M, x, y, 1.05, 1.25, ["#3E6B4E", "#A33A34", "#2E5A7A"][i % 3]);
    }
    bx(L, [0.3, 1.35, 0.05], [1.2, 2.7, 0.12], "#5A3A24", "mat", undefined, M);
    sp(L, [cx + 2.9, 0, FAC_S - 0.5], [1.2, 0.5, 0.8], NEIGE);
  }
  // bout ouest : deux chalets et des pins
  for (const [z, c] of [[-1.5, "#C8784E"], [6.5, "#E4C486"]] as Array<[number, string]>) {
    bx(L, [-52, 2.9, z], [6, 5.8, 7.4], c);
    bx(L, [-52, 6.1, z], [7, 0.5, 8.2], NEIGE);
    const M = tr(null, [-49, 0, z], [0, PI / 2, 0]);
    for (const y of [1.8, 4.4]) for (const x of [-2, 2]) fenetre(L, M, x, y, 1.1, 1.3, "#3E6B4E");
  }
  place(L);
  for (let i = 0; i < 34; i++) {
    const nord = i % 3 !== 0;
    pin(L, -60 + al(i * 3.3) * 130, nord ? -19 - al(i * 5.1) * 16 : 24 + al(i * 2.3) * 14, 5 + al(i * 7.7) * 5, i);
  }
  ([[-70, -90, 80], [-10, -110, 95], [48, -95, 82], [120, -50, 90], [130, 40, 80], [-130, -30, 90], [-125, 50, 78], [20, 130, 90], [-50, 125, 80]] as Array<[number, number, number]>).forEach(([x, z, s], i) => montagne(L, x, z, s, i * 13 + 5));
  // souvenir : la rue sous la neige épaisse
  bx(Nr, [-1, -0.03, (FAC_N + FAC_S) / 2 + 0.1], [64, 0.16, FAC_S - FAC_N - 0.2], NEIGE);
  for (let i = 0; i < 26; i++) sp(Nr, [14 + al(i * 3.7) * 20, 0.02, -3.6 + al(i * 5.9) * 11], [1.6 + al(i) * 2, 0.28 + 0.2 * al(i * 7), 1.2 + al(i * 2) * 1.4], NEIGE);
  memo = { fixe: L, facade: Fa, neigeRue: Nr };
  return memo;
}

// ================================================================== Ce qui s'anime
/** Force des lampes intérieures, des fenêtres et des guirlandes par période. */
export const LUMIERES: Record<Periode, { lampe: number; fen: number; guir: number }> = {
  matin: { lampe: 1.1, fen: 0, guir: 0.5 },
  noel: { lampe: 0.8, fen: 1, guir: 1 },
  cuisine: { lampe: 1.7, fen: 0, guir: 0.5 },
  ecole: { lampe: 1, fen: 0, guir: 0.4 },
  soir: { lampe: 1.35, fen: 1, guir: 1.3 },
  souvenir: { lampe: 1.3, fen: 1, guir: 0 },
  clair: { lampe: 1.0, fen: 0, guir: 0.5 },
  crepuscule: { lampe: 1.6, fen: 1.1, guir: 2.2 },
};
/** Ampoule de la lampe de l'atelier (qui se balance après le choc). */
export function lampeAtelier(d: DonneesC, T: number): V3 {
  const a = balance(d, T);
  const l = 0.95;
  return [TB[0] + Math.sin(a) * l, 3.75 - Math.cos(a) * l, TB[2]];
}
function boites(L: ListeO, d: DonneesC, T: number, cam: V3): void {
  [...MAISONS.map((m, i) => [m, i] as const), [BAS, -1] as const].forEach(([m, i]) => {
    const [x, , z] = boiteDe(m);
    const b = boite(d, T, i);
    const der = b.noms[b.noms.length - 1];
    const anime = b.k < 1 || (i >= 0 && b.noms.length > m.noms.length) || (i < 0 && periode(d, T) === "souvenir");
    const n = anime ? Math.floor(b.k * der.length + 0.001) : der.length;
    pq(L, [x, H_BOITE, z + 0.33], [1.1, 0.8], texPlaque(b.noms, n, anime), { rug: 0.8, brut: anime ? 0.95 : undefined });
    if (anime && b.k > 0) {
      // la pointe de lumière qui écrit, et la poussière d'or
      const l = b.noms.length;
      const y = H_BOITE + 0.4 - (0.8 * (230 + ((l - 1) / 2) * (380 / Math.max(2, l)))) / 460;
      const xp = x - 0.4 + 0.8 * b.k;
      if (b.k < 1) face(L, [xp, y, z + 0.42], 0.55, 1, cam, texHaloChaud());
      face(L, [x, y, z + 0.38], 1.5, 0.3, cam, texHaloChaud());
      for (let j = 0; j < 9; j++) {
        const u = (((T * 0.7 + al(j * 3.1)) % 1) + 1) % 1;
        sp(L, [x - 0.5 + al(j * 5.7) * 1.0, y - 0.1 + u * 0.75, z + 0.42 + 0.1 * al(j)], [0.035, 0.035, 0.035], "#FFC840", "lum", undefined, null, 2.2 * (1 - u));
      }
    }
  });
}
export function anime(d: DonneesC, T: number, cam: V3, look: V3, sc: Scene, mini = false, ouvert = false): ListeO {
  const L = liste();
  const e = E(d);
  const per = mini ? "soir" : periode(d, T);
  const lu = LUMIERES[per];
  for (const q of sc.chaises) chaise(L, q, cam);
  boites(L, d, T, cam);
  // suspensions des salles à manger ; fenêtres allumées
  for (const m of MAISONS) {
    const x = m.cx + TABLE_L[0] - 0.3;
    cy(L, [x, 2.95, TABLE_L[2]], [0.75, 0.26, 0.75], "#E0A848", "lisse");
    sp(L, [x, 2.78, TABLE_L[2]], [0.34, 0.3, 0.34], "#FFE2A8", "lum", undefined, null, lu.lampe);
  }
  if (lu.fen > 0) FEN.forEach((q, i) => (al(i * 4.4) < 0.72 ? bx(L, [q.x, q.y, 0.045], [q.l, q.h, 0.05], CHAUD, "lum", undefined, q.M, lu.fen * (0.7 + 0.5 * al(i))) : undefined));
  // guirlandes au-dessus de la rue
  if (per !== "souvenir") for (let g = 0; g < 7; g++) {
    const x = -30 + g * 8;
    let av: V3 | null = null;
    for (let i = 0; i <= 14; i++) {
      const u = i / 14;
      const p: V3 = [x + 1.6 * u, 5.5 - 1.3 * 4 * u * (1 - u) + 0.05 * Math.sin(T * 1.2 + i + g), FAC_N + 0.7 + u * (FAC_S - FAC_N - 1.2)];
      if (av) tube(L, av, p, 0.035, "#2A2A30");
      if (i > 0 && i < 14) sp(L, [p[0], p[1] - 0.13, p[2]], [0.17, 0.2, 0.17], ["#FFD070", "#FF7A5A", "#7AC8FF", "#A8E07A"][(i + g) % 4], "lum", undefined, null, lu.guir);
      av = p;
    }
  }
  // sapin de la place
  for (let i = 0; i < 46; i++) {
    const u = al(i * 1.9);
    const r = 2.35 * (1 - u * 0.82);
    const a = i * 2.4;
    const cl = 0.7 + 0.5 * Math.sin(T * 3 + i);
    sp(L, [SAPIN[0] + Math.cos(a) * r, 1.2 + u * 6.9, SAPIN[2] + Math.sin(a) * r], [0.2, 0.2, 0.2], ["#FFD070", "#FF6A5A", "#7AC8FF"][i % 3], "lum", undefined, null, Math.max(0.3, lu.guir) * cl);
  }
  sp(L, [SAPIN[0], 9.1, SAPIN[2]], [0.6, 0.6, 0.6], "#FFE08A", "lum", undefined, null, 1 + lu.guir * 0.6);
  // panneau : règle 18, puis l'affiche 19 (S10)
  pq(L, [PANNEAU[0], H_PAN, PANNEAU[2] + 0.02], [L_PAN, L_PAN / RATIO_P18], per === "crepuscule" ? texAffiche19() : texPanneau18(), { brut: 0.95 });

  // ---------------------------------------------------------------- l'atelier de Basile
  const la = lampeAtelier(d, T);
  const Ml = tr(null, la, [0, 0, balance(d, T)]);
  if (!mini) {
  tube(L, [TB[0], 3.85, TB[2]], [la[0], la[1] + 0.12, la[2]], 0.04, FER);
  cy(L, [0, 0.16, 0], [0.95, 0.2, 0.95], "#3E6A54", "lisse", undefined, Ml);
  cy(L, [0, 0.3, 0], [0.45, 0.16, 0.45], "#3E6A54", "lisse", undefined, Ml);
  sp(L, [0, 0.02, 0], [0.34, 0.3, 0.34], "#FFE6B4", "lum", undefined, Ml, lu.lampe);
  }
  // horloges : aiguilles et balanciers (elles s'arrêtent entre le choc et « bleu »)
  const h = heure(d, T);
  for (const [x, y, r, , g] of HORLOGES) {
    const z = Z_FOND + 0.23;
    const sec = -Math.floor(h * 2) * (PI / 30) - g;
    for (const [a, l, w] of [[-g * 1.3, 0.5, 0.07], [sec * 0.2 - g, 0.76, 0.05]] as Array<[number, number, number]>) bx(L, [x - Math.sin(a) * r * l * 0.42, y + Math.cos(a) * r * l * 0.42, z], [w * r * 2.2, r * l * 0.95, 0.03], "#1E1A18", "mat", [0, 0, a]);
    const b = 0.32 * Math.sin(h * PI * 2 + g);
    bx(L, [x + Math.sin(b) * r * 0.75, y - r - Math.cos(b) * r * 0.55, Z_FOND + 0.12], [0.03, r * 1.2, 0.03], "#E0B050", "metal", [0, 0, b]);
    cy(L, [x + Math.sin(b) * r * 1.4, y - r - Math.cos(b) * r * 1.1, Z_FOND + 0.14], [r * 0.5, 0.05, r * 0.5], "#E0B050", "metal", [PI / 2, 0, 0]);
  }
  // le feu du poêle (vitre rougeoyante), la vapeur de la marmite
  const fl = 0.8 + 0.2 * Math.sin(T * 11) * Math.sin(T * 7.3);
  bx(L, [POELE[0], 0.78, POELE[2] + 0.51], [0.8, 0.5, 0.05], "#FF7A2A", "lum", undefined, null, 1.3 * fl);
  for (let i = 0; i < 5; i++) {
    const hh = 0.2 + 0.18 * Math.abs(Math.sin(T * (7 + i) + i * 2));
    sp(L, [POELE[0] - 0.3 + i * 0.15, 0.58 + hh / 2, POELE[2] + 0.54], [0.13, hh, 0.04], "#FFC040", "lum", undefined, null, 1.9);
  }
  // la porte : ouverte dans le souvenir (la neige entre) ; fermée sinon
  const ouverte = per === "souvenir" ? 1 - k01(T, e.s8 - 0.1, e.s8) : 0;
  const Mp = tr(null, [BAS.cx + BAS.porte[1] - 0.06, 0, FAC_N - 0.15], [0, ouverte * 1.55, 0]);
  if (!ouvert && !mini) {
    bx(L, [-0.69, 1.62, 0], [1.36, 3.2, 0.12], BAS.pCoul, "mat", undefined, Mp);
    bx(L, [-0.69, 2.2, 0.08], [0.8, 0.9, 0.06], VERRE, "lisse", undefined, Mp);
    sp(L, [-1.22, 1.45, 0.14], [0.14, 0.14, 0.14], "#E0B050", "metal", undefined, Mp);
  }
  if (ouverte > 0.5 && !ouvert) {
    // la lumière chaude sur la neige, devant la porte et la baie
    tache(L, [BAS.cx + 3.65, 0.09, FAC_N + 2.0], [3.4, 5.4], 0.8);
    tache(L, [BAS.cx - 1, 0.085, FAC_N + 2.2], [9, 5], 0.6);
  }
  // sur la table : l'horloge qu'il répare / les assiettes
  const met = per === "souvenir" || per === "crepuscule" || per === "clair";
  if (met) {
    for (const [x, z] of [[23.35, -9.55], [24.65, -9.55]]) {
      cy(L, [x, H_TABLE + 0.04, z], [0.46, 0.05, 0.46], BLANC, "lisse");
      cy(L, [x, H_TABLE + 0.08, z], [0.32, 0.05, 0.32], "#E0803A", "lisse");
    }
    cy(L, [24, H_TABLE + 0.16, -10.1], [0.46, 0.3, 0.46], "#B4522E", "metal");
    if (per !== "souvenir") cy(L, [C3.x, H_TABLE + 0.04, -8.95], [0.46, 0.05, 0.46], BLANC, "lisse");
  } else {
    const p: V3 = [23.3, H_TABLE, -9.55];
    bx(L, [p[0], p[1] + 0.27, p[2]], [0.34, 0.54, 0.5], BOIS_F, "lisse", [0, 0.3, 0]);
    pq(L, [p[0] + 0.06, p[1] + 0.3, p[2] + 0.28], [0.36, 0.36], texCadran("#FFF6E0"), { r: [0, 0.3, 0], alpha: true });
    for (let i = 0; i < 4; i++) cy(L, [23.75 + 0.2 * i, H_TABLE + 0.03, -9.2 - 0.1 * (i % 2)], [0.15, 0.04, 0.15], "#E0B050", "metal");
    for (const x of [24.55]) {
      cy(L, [x, H_TABLE + 0.04, -9.75], [0.46, 0.05, 0.46], BLANC, "lisse");
      cy(L, [x + 0.05, H_TABLE + 0.14, -10.25], [0.2, 0.26, 0.2], "#8AC0E0", "lisse");
    }
  }
  // couverture de l'enfant endormi ; pots de peinture au sol
  if (nuitPeinture(d, T)) {
    const M = tr(null, [FAUTEUIL.x, 0, FAUTEUIL.z], [0, FAUTEUIL.ry, 0]);
    bx(L, [0, 0.78, 0.42], [1.06, 0.3, 0.8], "#B8433A", "mat", [0.15, 0, 0], M);
    for (const x of [-0.3, 0, 0.3]) bx(L, [x, 0.94, 0.42], [0.1, 0.03, 0.81], "#F0D8A8", "mat", [0.15, 0, 0], M);
  }
  const pot = (x: number, z: number, c: string, y = 0) => {
    cy(L, [x, y + 0.2, z], [0.42, 0.4, 0.42], "#C8CCD4", "metal");
    cy(L, [x, y + 0.41, z], [0.37, 0.03, 0.37], c, "lisse");
    bx(L, [x + 0.19, y + 0.3, z + 0.08], [0.06, 0.2, 0.06], c, "lisse");
  };
  if (nuitPeinture(d, T) && T + 0.02 >= e.repeintP) pot(25.3, -6.75, "#8E5528");
  if (per === "clair") pot(24.95, -6.5, "#1668F2");
  if (per === "matin" && T > e.s3 - 0.1 && T + 0.02 < e.ilYP) pot(-0.1, 1.75, "#1668F2", Y_RUE);
  // Noël chez le facteur : sapin, photos de chaque année, bûche
  const mf = MAISONS[FACT];
  if (per === "noel" || T > e.s3) {
    const nb = per === "noel" ? noel(d, T) + 1 : 10;
    const zb = FAC_N - mf.p + 0.24;
    for (let i = 0; i < nb; i++) {
      const x = mf.cx - 0.95 + (i % 5) * 0.88;
      const y = 3.05 - Math.floor(i / 5) * 0.74;
      bx(L, [x, y, zb], [0.78, 0.64, 0.07], "#C89A3A", "lisse");
      pq(L, [x, y, zb + 0.06], [0.68, 0.54], texPhoto(i), { brut: 0.85 });
    }
  }
  if (per === "noel") {
    const x = mf.cx - 2.55;
    const z = -10.3;
    for (let i = 0; i < 6; i++) cy(L, [x, 0.5 + i * 0.45, z], [1.9 * (1 - i * 0.15), 0.38, 1.9 * (1 - i * 0.15)], ["#2E6A44", "#27593A"][i % 2]);
    for (let i = 0; i < 22; i++) {
      const u = al(i * 2.1);
      const a = i * 2.4;
      sp(L, [x + Math.cos(a) * 0.98 * (1 - u * 0.75), 0.6 + u * 2.4, z + Math.sin(a) * 0.98 * (1 - u * 0.75)], [0.15, 0.15, 0.15], ["#FFD070", "#FF5A4A", "#7AC8FF"][i % 3], "lum", undefined, null, 1.5);
    }
    sp(L, [x, 3.25, z], [0.34, 0.34, 0.34], "#FFE08A", "lum", undefined, null, 2.2);
    bx(L, [mf.cx + 0.75, H_TABLE + 0.16, -8.0], [0.9, 0.24, 0.3], "#6A3A1E");
    for (let i = 0; i < 4; i++) sp(L, [mf.cx + 0.45 + i * 0.2, H_TABLE + 0.3, -8.0], [0.1, 0.1, 0.1], "#E0304A", "lisse");
  }
  // l'éclat de peinture qui vole
  if (!mini) {
    const q = eclatVol(d, T);
    if (q) {
      const M = tr(null, q.p, q.r);
      // marron dessus, apprêt crème dessous
      for (const [p, s, r] of [[[0, 0, 0], [0.26, 0.14], 0], [[0.12, 0, 0.05], [0.16, 0.1], 0.6], [[-0.12, 0, -0.02], [0.13, 0.13], 0.9]] as Array<[V3, [number, number], number]>) {
        bx(L, p, [s[0], 0.016, s[1]], "#A0622E", "lisse", [0, r, 0], M);
        bx(L, [p[0], p[1] - 0.012, p[2]], [s[0] * 0.98, 0.01, s[1] * 0.98], "#EBD4AA", "mat", [0, r, 0], M);
      }
    }
  }
  // neige qui tombe
  if (per === "souvenir") {
    const dehors = cam[2] > FAC_N - 0.2;
    if (dehors) neige(L, cam, look, T, 1.3, 330, 3);
    // la neige qui entre par la porte ouverte / qu'on voit dehors
    if (!nuitPeinture(d, T)) for (let i = 0; i < 90; i++) {
      const u = (((T * (0.3 + 0.2 * al(i)) + al(i * 3.7)) % 1) + 1) % 1;
      const ent = i < 26;
      sp(L, [27.0 + al(i * 5.3) * (ent ? 1.4 : 3) + 0.2 * Math.sin(T + i), 3.2 * (1 - u), ent ? FAC_N - 0.3 - 1.8 * u * al(i * 7) : FAC_N + 0.6 + al(i * 9.1) * 7], [0.07, 0.07, 0.07], "#F4F8FF", "lum", undefined, null, 0.85);
    }
  } else if (per === "soir" || per === "crepuscule" || per === "matin") {
    if (cam[2] > FAC_N + 0.5 && look[2] > FAC_N - 1 && cam[2] > look[2]) neige(L, cam, look, T, per === "matin" ? 0.18 : 0.35, 260, 4.5);
  }
  return L;
}

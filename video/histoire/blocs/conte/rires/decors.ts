/**
 * « Règle n°19 » (rires) — les décors, en blocs. `LIEUX` = parties fixes de chaque lieu (une fois pour toutes) ; `anime()` = tout ce qui vit :
 * fenêtres qui s'allument d'or quand on rit, flaques et halos de lumière, linge au vent, rais entre les lattes du plancher, porte de la cave,
 * horloge, livre de papi, souffles de lumière. AUCUNE lampe nulle part : les réverbères n'ont pas d'ampoule (un nid d'oiseau à la place).
 */
import { COLLINE, BOUL, BX, ESC, FAUTEUIL, FX, HX, H_ASSISE, H_CAISSE, H_FAUTEUIL, H_LIT, H_PORTE, H_TABLE, JX, LEVIER, LIT_N, LIT_P, LIT_T, L_PAN, MAISONS, MX, NOUS, PANNEAU, PORTE_Z, PROF, TABLE, TOM, TROU, X_CLOISON, XD, XG, Y_CAVE, Y_ETAGE, Y_TOIT, al, pente, surMaison, type MaisonR, type Petite, type V3 } from "./monde";
import { E, bornes, luxColline, luxMaison, luxPiece, luxTom, monteeOr, seg, vib, type DonneesR, type Scene, type Seg } from "./histoire";
import { bx, cy, face, liste, livre, pq, souffle, sp, tache, tube, type ListeO } from "./objets";
import { PI, k01, mel, tr, type M4 } from "./poses";
import { RATIO_ENSEIGNE, RATIO_PAN, texAffiche20, texBatons, texEnseigne, texHaloChaud, texPanneau19, texPaves, texPlanches, texPortrait, texRai } from "./toile";

export type Lieu = "rue" | "mur" | "maison" | "boul" | "jum" | "fern";
export function lieu(s: Seg): Lieu {
  if (["s1p1", "s1p3", "s2p2", "s3p5", "s4p3", "s9p7", "s10p1", "s10p4"].includes(s)) return "rue";
  if (s === "s1p2" || s === "s10p2") return "mur";
  if (s === "s2p1") return "boul";
  if (s === "s2p3" || s === "s2p4") return "jum";
  if (s === "s2p5" || s === "s2p6" || s === "s9p8") return "fern";
  return "maison";
}
/** Mur de pierre devant la cave (tant qu'on ne doit pas voir ce qui s'y passe). */
export const cache = (s: Seg) => /^s[345]p/.test(s) || s === "s6p1" || s === "s10p3";

const OR = "#FFC45A";
const ORANGE = "#FF9440";
const CADRE = "#F0E4F4";
const BOIS = "#8A5638";
const BOIS_F = "#5A3428";
const FER = "#34304A";
const NOIR_F = "#3C3A74";

// ================================================================== Maisons
type Fen = { x: number; y: number; l: number; h: number };
function fenetres(i: number): Fen[] {
  const m = MAISONS[i];
  if (i === BOUL) return [{ x: -0.95, y: 1.42, l: 2.9, h: 1.85 }, { x: 0.4, y: 4.45, l: 1.5, h: 2.0 }, { x: -1.75, y: 4.6, l: 1.0, h: 1.3 }, { x: 0, y: m.h + 1.2, l: 0.9, h: 0.9 }];
  if (i === NOUS) return [{ x: -1.2, y: 1.7, l: 2.2, h: 1.6 }, { x: -1.55, y: 4.5, l: 1.25, h: 1.45 }, { x: 1.45, y: 4.5, l: 1.25, h: 1.45 }, { x: 0, y: m.h + 1.25, l: 0.95, h: 0.95 }];
  if (i === 6) return [{ x: 1.4, y: 1.7, l: 1.8, h: 1.5 }, { x: -2.1, y: 4.2, l: 1.2, h: 1.5 }, { x: 0, y: 4.2, l: 1.2, h: 1.5 }, { x: 2.1, y: 4.2, l: 1.2, h: 1.5 }, { x: -2.1, y: 6.9, l: 1.2, h: 1.4 }, { x: 0, y: 6.9, l: 1.2, h: 1.4 }, { x: 2.1, y: 6.9, l: 1.2, h: 1.4 }, { x: 0, y: m.h + 1.5, l: 1.2, h: 1.2 }];
  return [{ x: 1.15, y: 1.65, l: 1.9, h: 1.4 }, { x: -1.5, y: 4.6, l: 1.25, h: 1.5 }, { x: 1.5, y: 4.6, l: 1.25, h: 1.5 }, { x: 0, y: m.h + 1.2, l: 0.9, h: 0.9 }];
}
/** Toit pointu, pignon vers +z. */
function toit(L: ListeO, M: M4, w: number, p: number, h: number, r: number, c: string, mur: string, n = 7): void {
  const hw = w / 2 + 0.4;
  const lg = Math.hypot(hw, r);
  const a = Math.atan2(r, hw);
  for (const s of [-1, 1]) bx(L, [s * (hw / 2), h + r / 2 - 0.05, 0], [lg + 0.12, 0.26, p + 0.8], c, "mat", [0, 0, -s * a], M);
  for (let i = 0; i < n; i++) bx(L, [0, h + (r * (i + 0.5)) / n, 0], [Math.max(0.1, 2 * hw * (1 - (i + 1) / n)), r / n + 0.01, p - 0.02 * (i % 2)], mur, "mat", undefined, M);
}
const repere = (m: MaisonR) => tr(null, [m.x, m.y, m.z], [0, m.ry, 0]);
function maison(L: ListeO, m: MaisonR, i: number): void {
  const M = repere(m);
  const f = m.p / 2;
  bx(L, [0, m.h / 2 - 2, 0], [m.w, m.h + 4, m.p], m.mur, "mat", undefined, M);
  bx(L, [0, 0.12, 0], [m.w + 0.3, 0.55, m.p + 0.3], "#8A7A9A", "mat", undefined, M);
  bx(L, [0, 3.18, f + 0.04], [m.w + 0.12, 0.16, 0.2], CADRE, "mat", undefined, M);
  bx(L, [0, m.h - 0.06, 0], [m.w + 0.3, 0.2, m.p + 0.34], CADRE, "mat", undefined, M);
  toit(L, M, m.w, m.p, m.h, m.r, m.toit, m.mur);
  bx(L, [m.w * 0.3, m.h + m.r * 0.66, -0.8], [0.7, 1.7, 0.7], "#8A5A6A", "mat", undefined, M);
  for (const q of fenetres(i)) {
    for (const s of [-1, 1]) {
      bx(L, [q.x + s * (q.l / 2 + 0.05), q.y, f + 0.08], [0.12, q.h + 0.2, 0.18], CADRE, "mat", undefined, M);
      if (q.y > 3 && q.y < m.h) bx(L, [q.x + s * (q.l / 2 + 0.4), q.y, f + 0.07], [0.55, q.h + 0.1, 0.12], m.volet, "mat", undefined, M);
    }
    for (const s of [-1, 1]) bx(L, [q.x, q.y + s * (q.h / 2 + 0.06), f + 0.09], [q.l + 0.24, 0.13, s < 0 ? 0.34 : 0.18], CADRE, "mat", undefined, M);
    bx(L, [q.x, q.y, f + 0.11], [0.07, q.h, 0.07], CADRE, "mat", undefined, M);
    bx(L, [q.x, q.y + 0.1, f + 0.115], [q.l, 0.07, 0.06], CADRE, "mat", undefined, M);
  }
  // porte
  const xp = i === BOUL ? 1.75 : i === NOUS ? 1.6 : i === 6 ? -1.4 : -1.55;
  bx(L, [xp, 1.3, f + 0.05], [1.5, 2.7, 0.16], CADRE, "mat", undefined, M);
  bx(L, [xp, 1.25, f + 0.12], [1.24, 2.5, 0.12], m.volet === "#F2E6D2" ? "#C8503E" : m.volet, "mat", undefined, M);
  sp(L, [xp + 0.45, 1.2, f + 0.22], [0.13, 0.13, 0.13], "#E8C050", "metal", undefined, M);
  bx(L, [xp, 0.06, f + 0.55], [1.9, 0.3, 0.9], "#A89ABC", "mat", undefined, M);
  if (i === BOUL) {
    pq(L, [-0.1, 2.86, f + 0.3], [3.7, 3.7 / RATIO_ENSEIGNE], texEnseigne("BOULANGERIE", "#B4405E", "#FFF1D6"), { M, rug: 0.7, brut: 0.75 });
    bx(L, [-0.1, 2.86, f + 0.2], [3.8, 0.8, 0.14], "#7A2A44", "mat", undefined, M);
    // balcon
    bx(L, [0.4, 3.42, f + 0.85], [2.9, 0.18, 1.6], CADRE, "mat", undefined, M);
    for (let k = 0; k <= 8; k++) bx(L, [-0.95 + k * 0.3375, 3.86, f + 1.58], [0.05, 0.72, 0.05], FER, "mat", undefined, M);
    bx(L, [0.4, 4.24, f + 1.58], [2.8, 0.07, 0.09], FER, "mat", undefined, M);
    for (const s of [-1, 1]) bx(L, [0.4 + s * 1.38, 4.24, f + 0.85], [0.07, 0.07, 1.5], FER, "mat", undefined, M);
    // vitrine : pains sur l'étal
    bx(L, [-0.95, 0.5, f + 0.3], [3.0, 0.14, 0.6], BOIS, "mat", undefined, M);
    for (let k = 0; k < 6; k++) sp(L, [-2.1 + k * 0.46, 0.7, f + 0.32], [0.42, 0.28, 0.34], k % 2 ? "#D8933E" : "#C27A2E", "mat", undefined, M);
  }
  if (i === NOUS) {
    // jardinière, boîte aux lettres
    bx(L, [-1.2, 0.72, f + 0.3], [2.3, 0.3, 0.42], "#C8503E", "mat", undefined, M);
    for (let k = 0; k < 7; k++) sp(L, [-2.1 + k * 0.3, 0.98, f + 0.32], [0.3, 0.34, 0.3], k % 2 ? "#4E8A54" : "#E888A8", "mat", undefined, M);
  }
}
function petite(L: ListeO, q: Petite): void {
  const M = tr(null, [q.x, q.y, q.z], [0, q.ry, 0]);
  bx(L, [0, q.h / 2 - 1.5, 0], [q.w, q.h + 3, 4.6], q.mur, "mat", undefined, M);
  toit(L, M, q.w, 4.6, q.h, q.r, q.toit, q.mur, 5);
}
/** Fenêtres d'une petite maison (repère local). */
const FEN_P: Array<[number, number, number, number]> = [[0, 6.6, 0.9, 1.0], [-1.25, 1.5, 0.95, 1.2], [1.25, 1.5, 0.95, 1.2], [-1.25, 3.7, 0.95, 1.2], [1.25, 3.7, 0.95, 1.2]];

function rue(L: ListeO): void {
  const a = Math.atan(0.13);
  // chaussée plate puis en pente
  bx(L, [0, -0.35, 8], [70, 0.6, 24.2], "#8A7AA0");
  pq(L, [0, 0.0, 6], [36, 20], texPaves([12, 8]), { r: [-PI / 2, 0, 0], rug: 0.95 });
  const lg = 52;
  const zc = -4 - (lg / 2) * Math.cos(a);
  const yc = (lg / 2) * Math.sin(a);
  bx(L, [0, yc - 0.34, zc], [70, 0.6, lg], "#8A7AA0", "mat", [a, 0, 0]);
  pq(L, [0, yc + 0.0, zc], [36, lg], texPaves([12, 8]), { r: [-PI / 2 + a, 0, 0], rug: 0.95 });
  MAISONS.forEach((m, i) => maison(L, m, i));
  for (const q of COLLINE) petite(L, q);
  // terrasses de la colline, rebords clairs
  for (let r = 0; r < 7; r++) {
    const y = 6 + r * 6.2;
    const z = -54 - r * 8.5;
    bx(L, [0, y / 2 - 0.5, z - 1.4], [190, y + 1, 9.4], ["#6E5A8E", "#76629A"][r % 2]);
    bx(L, [0, y + 0.12, z + 3.2], [190, 0.3, 0.5], "#C8B4DC");
    for (let i = 0; i < 9 + r * 2; i++) sp(L, [-60 + i * 13 + al(i + r * 20) * 6, y + 0.8, z + 2.4], [2.2, 2.0, 1.8], i % 2 ? "#4E6A8E" : "#5A7A86");
  }
  // cordes à linge, réverbères sans ampoule
  for (const [x, z, y] of [[-3.5, -12.2, 1], [3.8, -14.0, 0], [-3.6, -21.5, 0], [3.7, -23.5, 1]] as V3[]) {
    const h0 = pente(z);
    cy(L, [x, h0 + 1.9, z], [0.15, 3.8, 0.15], FER);
    cy(L, [x, h0 + 0.15, z], [0.42, 0.3, 0.42], FER);
    bx(L, [x, h0 + 3.85, z], [0.62, 0.08, 0.62], FER);
    for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) bx(L, [x + u * 0.26, h0 + 4.25, z + v * 0.26], [0.05, 0.75, 0.05], FER);
    bx(L, [x, h0 + 4.68, z], [0.7, 0.12, 0.7], FER);
    bx(L, [x, h0 + 4.82, z], [0.4, 0.2, 0.4], FER);
    // le nid à la place de l'ampoule
    sp(L, [x, h0 + 4.0, z], [0.5, 0.26, 0.5], "#A8784A");
    if (y) {
      sp(L, [x, h0 + 4.24, z], [0.26, 0.26, 0.3], "#F2B84A");
      bx(L, [x, h0 + 4.26, z + 0.17], [0.06, 0.05, 0.12], "#E0602A");
    }
  }
  // tonneaux, caisses fleuries le long des murs
  for (const [x, z, k] of [[-3.2, -3.2, 0], [3.0, -5.0, 1], [-3.4, -13.6, 1], [3.6, -15.4, 0]] as V3[]) {
    const y = pente(z);
    cy(L, [x, y + 0.4, z], [0.75, 0.85, 0.75], k ? "#B0567E" : BOIS);
    for (let i = 0; i < 5; i++) sp(L, [x + 0.25 * Math.cos(i * 1.26), y + 1.0, z + 0.25 * Math.sin(i * 1.26)], [0.4, 0.44, 0.4], i % 2 ? "#5A8A5E" : "#F0A0C0");
  }
}
/** Cordes à linge de la ruelle. */
const CORDES: Array<[V3, V3]> = [
  [[-4.3, 5.4 + pente(-10), -10.4], [4.4, 5.2 + pente(-10), -11.0]],
  [[-4.6, 5.8 + pente(-20), -20.4], [4.8, 5.5 + pente(-20), -21.0]],
  [[-4.8, 5.6 + pente(-30), -30.4], [4.8, 5.8 + pente(-30), -31.0]],
];

function mur(L: ListeO): void {
  bx(L, [MX, -0.3, 3], [44, 0.6, 18], "#8A7AA0");
  pq(L, [MX, 0.01, 4], [36, 16], texPaves([12, 8]), { r: [-PI / 2, 0, 0], rug: 0.95 });
  bx(L, [MX + 0.2, 3.4, -0.35], [8.4, 7.4, 0.8], "#B49AD0");
  bx(L, [MX + 0.2, 7.2, -0.35], [8.9, 0.35, 1.3], CADRE);
  bx(L, [MX + 0.2, 7.55, -0.35], [8.2, 0.4, 1.0], "#5A48A8");
  bx(L, [MX + 0.2, 0.35, 0.12], [8.6, 0.8, 0.3], "#8A74AE");
  for (let i = 0; i < 22; i++) bx(L, [MX - 3.6 + al(i) * 7.6, 1.2 + al(i * 3) * 5.4, 0.06], [0.7, 0.26, 0.05], i % 2 ? "#A088C0" : "#C4AEDC");
  // panneau : cadre de bois, clous
  bx(L, [PANNEAU[0], PANNEAU[1], 0.14], [L_PAN + 1.3, (L_PAN + 1.1) / RATIO_PAN + 0.28, 0.14], BOIS_F);
  // l'interrupteur condamné
  bx(L, [LEVIER[0], LEVIER[1], 0.12], [0.86, 1.1, 0.16], "#F6F0E0", "lisse");
  bx(L, [LEVIER[0], LEVIER[1], 0.22], [0.42, 0.56, 0.1], "#D8CEC0", "lisse");
  bx(L, [LEVIER[0], LEVIER[1] + 0.06, 0.32], [0.18, 0.32, 0.18], "#E0463A", "lisse", [0.5, 0, 0]);
  for (const s of [-1, 1]) {
    bx(L, [LEVIER[0], LEVIER[1], 0.46 + 0.07 * s], [2.05, 0.27, 0.1], s > 0 ? "#A86A3E" : "#8E5632", "mat", [0, 0, s * 0.72]);
    for (const u of [-1, 1]) sp(L, [LEVIER[0] + u * 0.68, LEVIER[1] + u * s * 0.6, 0.6 + 0.07 * s], [0.12, 0.12, 0.08], "#C8CCD8", "metal");
  }
  for (const [x, z] of [[-9, -6], [9.5, -6], [-14, -12], [15, -13], [-4, -14], [4.5, -15], [-20, -9], [21, -8]]) petite(L, { x: MX + x, y: 0, z, w: 5.6, h: 6.4, r: 4.6, mur: x > 0 ? "#CDBBE4" : "#E3BFB0", toit: x > 0 ? "#6A4AB0" : "#3F5FB4", ry: x < 0 ? 0.3 : -0.3, g: 700 + x });
  bx(L, [MX, -0.4, -12], [70, 0.6, 14], "#76629A");
}

// ================================================================== Meubles
function table(L: ListeO, x: number, z: number, l: number, p: number, h: number, c = BOIS): void {
  bx(L, [x, h - 0.06, z], [l, 0.12, p], c);
  bx(L, [x, h - 0.2, z], [l - 0.3, 0.16, p - 0.3], BOIS_F);
  for (const s of [-1, 1]) for (const t of [-1, 1]) bx(L, [x + s * (l / 2 - 0.14), h / 2 - 0.1, z + t * (p / 2 - 0.14)], [0.14, h - 0.2, 0.14], BOIS_F);
}
function chaise(L: ListeO, p: V3, ry: number, c: string, h = H_ASSISE): void {
  const M = tr(null, p, [0, ry, 0]);
  bx(L, [0, h - 0.06, 0], [0.92, 0.12, 0.86], c, "mat", undefined, M);
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) bx(L, [s * 0.38, (h - 0.1) / 2, t * 0.35], [0.1, h - 0.1, 0.1], c, "mat", undefined, M);
    bx(L, [s * 0.38, h + 0.6, -0.42], [0.1, 1.3, 0.1], c, "mat", undefined, M);
  }
  for (const y of [0.55, 1.05]) bx(L, [0, h + y, -0.42], [0.8, 0.2, 0.07], c, "mat", undefined, M);
}
function lit(L: ListeO, x: number, z: number, l: number, p: number, sens: 1 | -1, drap: string, bois = BOIS, h = H_LIT): void {
  const y = Y_ETAGE;
  bx(L, [x, y + h - 0.32, z], [l, 0.36, p], bois);
  bx(L, [x, y + h - 0.08, z], [l - 0.12, 0.2, p - 0.12], "#F4F0F8");
  bx(L, [x + (sens * l) / 2, y + 0.75, z], [0.16, 1.7, p + 0.12], bois);
  bx(L, [x - (sens * l) / 2, y + 0.45, z], [0.16, 1.0, p + 0.12], bois);
  for (const s of [-1, 1]) for (const t of [-1, 1]) bx(L, [x + s * (l / 2 - 0.1), y + 0.15, z + t * (p / 2 - 0.1)], [0.16, 0.34, 0.16], BOIS_F);
  bx(L, [x + sens * (l / 2 - 0.5), y + h + 0.12, z], [0.62, 0.26, p - 0.5], "#FFFFFF");
  bx(L, [x - sens * 0.2, y + h - 0.2, z + p / 2 - 0.02], [l - 1.0, 0.44, 0.1], drap);
}
function fenetreNuit(L: ListeO, x: number, y: number, z: number, l: number, h: number, rideau: string): void {
  bx(L, [x, y, z], [l + 0.3, h + 0.3, 0.12], CADRE);
  bx(L, [x, y, z + 0.05], [l, h, 0.1], "#6A72C8", "lum", undefined, null, 0.75);
  bx(L, [x, y, z + 0.12], [0.08, h, 0.06], CADRE);
  bx(L, [x, y, z + 0.13], [l, 0.08, 0.05], CADRE);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) bx(L, [x + s * (l / 2 + 0.05 + i * 0.17), y - 0.1, z + 0.2 + 0.05 * (i % 2)], [0.17, h + 0.7, 0.1], rideau);
  bx(L, [x, y + h / 2 + 0.32, z + 0.22], [l + 1.2, 0.09, 0.09], BOIS_F);
}

// ================================================================== La maison de Nina en coupe
const LATTES_N = 16;
const DZ = PROF / LATTES_N;
function coupe(L: ListeO): void {
  const X = (x: number) => HX + x;
  const cx = X((XG + XD) / 2);
  const W = XD - XG;
  const TERRE = "#5A4462";
  // terre autour et dessous, herbe
  for (const [x0, x1] of [[-26, XG - 0.5], [XD + 0.5, 26]]) {
    bx(L, [X((x0 + x1) / 2), -8.6, -3.6], [x1 - x0, 16, 7.6], TERRE);
    bx(L, [X((x0 + x1) / 2), -0.52, -3.55], [x1 - x0 + 0.02, 0.26, 7.8], "#5C8A6E");
    for (let i = 0; i < 14; i++) sp(L, [X(x0 + (x1 - x0) * al(i * 3 + x0)), -1.6 - al(i * 7) * 7, 0.2], [0.7, 0.45, 0.3], i % 2 ? "#6E5678" : "#4C3A54");
  }
  bx(L, [cx, -11.1, -3.3], [W + 1.02, 11, 7.6], TERRE);
  // cailloux et trésors enfouis sous la maison
  for (let i = 0; i < 34; i++) sp(L, [X(-9 + al(i * 3.1) * 18.5), -6.3 - al(i * 7.7) * 6.5, 0.55], [0.5 + 0.7 * al(i), 0.35 + 0.35 * al(i * 5), 0.3], ["#7E6A8E", "#6A567A", "#8E7A9E"][i % 3], "mat", [0, 0, al(i * 9) * 3]);
  bx(L, [cx, -0.6, -16], [70, 0.5, 18], "#5C7A7A");
  for (const [x, z, k] of [[-11, -12, 0], [-17.5, -10.5, 1], [12, -12, 2], [18.5, -11, 3], [-6, -19, 4], [1, -21, 5], [8, -19, 6], [-23, -16, 7], [24.5, -16, 8]]) petite(L, { x: X(x), y: -0.4, z, w: 5.8, h: 6.4, r: 4.8, mur: ["#CDBBE4", "#E3BFB0", "#A8BEE0"][k % 3], toit: ["#6A4AB0", "#3F5FB4", "#8A4AA6"][k % 3], ry: x < 0 ? 0.3 : -0.3, g: 800 + k });
  // ---- cave : pierre
  const PIERRE = "#8C7E9E";
  bx(L, [cx, Y_CAVE - 0.2, -PROF / 2], [W, 0.4, PROF], "#7A6C8A");
  bx(L, [cx, (Y_CAVE - 0.4) / 2, -PROF - 0.2], [W + 1, -Y_CAVE - 0.4, 0.4], PIERRE);
  for (const x of [XG - 0.25, XD + 0.25]) bx(L, [X(x), Y_CAVE / 2 - 0.2, -PROF / 2], [0.5, -Y_CAVE, PROF + 0.4], PIERRE);
  for (let i = 0; i < 40; i++) bx(L, [X(XG + 0.6 + al(i * 3) * (W - 1.2)), Y_CAVE + 0.4 + al(i * 5) * 4, -PROF + 0.02], [0.75 + 0.4 * al(i), 0.34, 0.08], i % 3 ? "#9A8CAC" : "#7C6E90");
  for (let i = 0; i < 12; i++) bx(L, [X(XG + 0.02), Y_CAVE + 0.4 + al(i * 5 + 1) * 4, -0.6 - al(i * 9) * 5.4], [0.08, 0.34, 0.9], i % 3 ? "#9A8CAC" : "#7C6E90");
  for (let i = 0; i < 18; i++) bx(L, [X(XG + 0.8 + al(i * 2.2) * (W - 1.6)), Y_CAVE + 0.01, -0.5 - al(i * 6.1) * 5.6], [1.0, 0.05, 0.7], i % 2 ? "#85779A" : "#6E607E");
  // cloison et encadrement de la porte
  const zc0 = (-PROF + PORTE_Z[0]) / 2;
  const zc1 = PORTE_Z[1] / 2;
  const hc = -Y_CAVE - 0.4;
  bx(L, [X(X_CLOISON), Y_CAVE + hc / 2, zc0], [0.34, hc, PROF + PORTE_Z[0]], PIERRE);
  bx(L, [X(X_CLOISON), Y_CAVE + hc / 2, zc1], [0.34, hc, -PORTE_Z[1]], PIERRE);
  bx(L, [X(X_CLOISON), Y_CAVE + H_PORTE + (hc - H_PORTE) / 2, (PORTE_Z[0] + PORTE_Z[1]) / 2], [0.34, hc - H_PORTE, PORTE_Z[1] - PORTE_Z[0]], PIERRE);
  for (const z of PORTE_Z) bx(L, [X(X_CLOISON), Y_CAVE + H_PORTE / 2, z], [0.5, H_PORTE, 0.16], BOIS_F);
  bx(L, [X(X_CLOISON), Y_CAVE + H_PORTE + 0.05, (PORTE_Z[0] + PORTE_Z[1]) / 2], [0.5, 0.18, 1.7], BOIS_F);
  // soupirail
  bx(L, [X(-5.0), -1.35, -PROF + 0.08], [1.3, 0.8, 0.14], CADRE);
  bx(L, [X(-5.0), -1.35, -PROF + 0.14], [1.1, 0.6, 0.12], "#6A7AD0", "lum", undefined, null, 0.8);
  for (let i = 0; i < 3; i++) bx(L, [X(-5.3 + i * 0.3), -1.35, -PROF + 0.24], [0.06, 0.6, 0.06], FER);
  // étagères à bocaux, tonneaux, caisses, balai
  for (const y of [1.5, 2.5]) {
    bx(L, [X(-0.55), Y_CAVE + y, -PROF + 0.45], [2.0, 0.1, 0.7], BOIS);
    for (let i = 0; i < 5; i++) {
      cy(L, [X(-1.35 + i * 0.4), Y_CAVE + y + 0.28, -PROF + 0.45], [0.3, 0.44, 0.3], ["#C8503E", "#D89A2E", "#7A9A4E", "#8A4A8A"][(i + (y > 2 ? 1 : 0)) % 4], "lisse");
      cy(L, [X(-1.35 + i * 0.4), Y_CAVE + y + 0.53, -PROF + 0.45], [0.32, 0.08, 0.32], "#E4DCE8");
    }
  }
  for (const [x, z] of [[-5.3, -5.6], [-5.2, -1.3]]) {
    cy(L, [X(x), Y_CAVE + 0.75, z], [1.2, 1.5, 1.2], BOIS);
    for (const y of [0.3, 1.2]) cy(L, [X(x), Y_CAVE + y, z], [1.25, 0.12, 1.25], FER, "metal");
  }
  bx(L, [X(-0.2), Y_CAVE + 0.4, -PROF + 0.75], [1.1, 0.8, 0.8], "#A87A4E", "mat", [0, 0.2, 0]);
  pq(L, [X(-3.55), Y_CAVE + 3.0, -PROF + 0.1], [2.3, 1.15], texBatons(), { alpha: true, brut: 0.6 });
  // la caisse de Tom, une deuxième à côté (Nina s'y assiéra)
  const caisse = (x: number, z: number, h: number, ry: number) => {
    const M = tr(null, [X(x), Y_CAVE, z], [0, ry, 0]);
    bx(L, [0, h / 2, 0], [0.98, h, 0.86], "#A06A3E", "mat", undefined, M);
    for (const s of [-1, 1]) {
      bx(L, [0, h / 2 + s * (h / 2 - 0.07), 0.45], [1.04, 0.13, 0.05], "#C48A56", "mat", undefined, M);
      bx(L, [s * 0.46, h / 2, 0.46], [0.12, h, 0.06], "#C48A56", "mat", undefined, M);
    }
  };
  // Tom est assis tout au bord, les jambes ballantes
  caisse(TOM[0] - 0.33 * Math.sin(0.42), TOM[2] - 0.33 * Math.cos(0.42), H_CAISSE, 0.42);
  caisse(-1.95, -4.2, 0.5, -0.1);
  // escalier de la cave
  for (let i = 0; i < ESC.n; i++) {
    const u = (i + 0.5) / ESC.n;
    const x = ESC.x0 + (ESC.x1 - ESC.x0) * u;
    const y = Y_CAVE + -Y_CAVE * ((i + 0.6) / ESC.n);
    bx(L, [X(x), y - 0.05, ESC.z], [0.4, 0.13, ESC.l], i % 2 ? "#A87046" : "#9A6440");
  }
  for (const s of [-1, 1]) {
    const lg = Math.hypot(ESC.x1 - ESC.x0, Y_CAVE);
    bx(L, [X((ESC.x0 + ESC.x1) / 2), Y_CAVE / 2 - 0.12, ESC.z + s * (ESC.l / 2 + 0.03)], [lg, 0.26, 0.1], BOIS_F, "mat", [0, 0, Math.atan2(-Y_CAVE, ESC.x1 - ESC.x0)]);
  }
  // ---- plancher du salon : solives puis lattes séparées par un vrai jour
  const zT0 = ESC.z - ESC.l / 2 - 0.08;
  const zT1 = ESC.z + ESC.l / 2 + 0.08;
  bx(L, [X((XG + TROU[0]) / 2), -0.28, -PROF / 2], [TROU[0] - XG, 0.22, PROF], BOIS_F);
  bx(L, [X((TROU[1] + XD) / 2), -0.28, -PROF / 2], [XD - TROU[1], 0.22, PROF], BOIS_F);
  bx(L, [X((TROU[0] + TROU[1]) / 2), -0.28, (-PROF + zT0) / 2], [TROU[1] - TROU[0], 0.22, PROF + zT0], BOIS_F);
  bx(L, [X((TROU[0] + TROU[1]) / 2), -0.28, zT1 / 2], [TROU[1] - TROU[0], 0.22, -zT1], BOIS_F);
  for (let i = 0; i < LATTES_N; i++) {
    const z = -(i + 0.5) * DZ;
    const col = ["#B47A50", "#A87048", "#BC8258", "#A06A44"][i % 4];
    const dansTrou = z < zT1 && z > zT0;
    const pose = (a: number, b: number) => bx(L, [X((a + b) / 2), -0.08, z], [b - a, 0.16, DZ - 0.055], col);
    if (dansTrou) {
      pose(XG, TROU[0]);
      pose(TROU[1], XD);
    } else pose(XG, XD);
  }
  // rampe autour de la trémie (au fond et au bout, jamais devant)
  for (let i = 0; i <= 6; i++) bx(L, [X(TROU[0] + (i * (TROU[1] - TROU[0])) / 6), 0.55, zT0 - 0.06], [0.08, 1.1, 0.08], BOIS_F);
  bx(L, [X((TROU[0] + TROU[1]) / 2), 1.13, zT0 - 0.06], [TROU[1] - TROU[0] + 0.1, 0.1, 0.12], BOIS_F);
  // ---- murs du salon et des chambres
  const SALON = "#D8B8A4";
  bx(L, [cx, 2.3, -PROF - 0.2], [W + 1, 4.65, 0.4], SALON);
  bx(L, [cx, 0.62, -PROF + 0.04], [W, 1.2, 0.12], "#9A6A86");
  bx(L, [cx, 1.26, -PROF + 0.08], [W, 0.1, 0.2], CADRE);
  for (let i = 0; i < 18; i++) bx(L, [X(XG + 0.4 + i * 0.72), 2.9, -PROF + 0.01], [0.16, 3.2, 0.04], "#E4C8B0");
  for (const x of [XG - 0.25, XD + 0.25]) bx(L, [X(x), 4.6, -PROF / 2], [0.5, 10.0, PROF + 0.4], x < 0 ? "#93A6DC" : "#93A6DC");
  bx(L, [cx, Y_ETAGE - 0.22, -PROF / 2], [W, 0.42, PROF], BOIS);
  bx(L, [cx, Y_ETAGE - 0.2, 0.06], [W + 1, 0.46, 0.2], CADRE);
  bx(L, [X((XG + 0.3) / 2), (Y_ETAGE + Y_TOIT) / 2, -PROF - 0.2], [0.3 - XG + 0.5, Y_TOIT - Y_ETAGE, 0.4], "#A8A0E0");
  bx(L, [X((0.3 + XD) / 2), (Y_ETAGE + Y_TOIT) / 2, -PROF - 0.2], [XD - 0.3 + 0.5, Y_TOIT - Y_ETAGE, 0.4], "#A4C0D4");
  bx(L, [X(0.3), (Y_ETAGE + Y_TOIT) / 2, -PROF / 2], [0.26, Y_TOIT - Y_ETAGE, PROF], "#C8B8DC");
  bx(L, [cx, Y_TOIT - 0.1, -PROF / 2], [W, 0.36, PROF], BOIS);
  bx(L, [cx, Y_TOIT - 0.06, 0.06], [W + 1, 0.4, 0.2], CADRE);
  // toit ouvert devant : grenier
  const hw = W / 2 + 0.95;
  const r = 4.8;
  const a = Math.atan2(r, hw);
  for (const s of [-1, 1]) bx(L, [cx + s * (hw / 2), Y_TOIT + r / 2 + 0.1, -PROF / 2], [Math.hypot(hw, r) + 0.2, 0.34, PROF + 0.9], "#7A3FA6", "mat", [0, 0, -s * a]);
  for (let i = 0; i < 8; i++) bx(L, [cx, Y_TOIT + (r * (i + 0.5)) / 8, -PROF - 0.1], [2 * (hw - 0.4) * (1 - (i + 0.8) / 8) + 0.1, r / 8 + 0.02, 0.3], "#8A7AB0");
  bx(L, [X(-1.8), Y_TOIT + 0.55, -4.6], [1.3, 0.9, 1.0], "#A87A4E", "mat", [0, 0.3, 0]);
  bx(L, [X(1.4), Y_TOIT + 0.45, -4.2], [1.0, 0.7, 0.9], "#B8804E", "mat", [0, -0.2, 0]);
  bx(L, [X(4.2), Y_TOIT + 2.6, -4.4], [0.9, 3.6, 0.9], "#8A5A6A");
  // ---- salon : fauteuil de papi, bibliothèque, table, horloge, fenêtre, escalier de l'étage
  bx(L, [X(-3.2), 0.02, -3.6], [4.2, 0.03, 3.0], "#4E6AB0");
  bx(L, [X(-3.2), 0.03, -3.6], [3.7, 0.03, 2.5], "#6E8AD0");
  const F = tr(null, [X(FAUTEUIL.x), 0, FAUTEUIL.z], [0, FAUTEUIL.ry, 0]);
  const V = "#B4405E";
  const V2 = "#983450";
  bx(L, [0, 0.3, 0.02], [1.7, 0.42, 1.3], V2, "mat", undefined, F);
  bx(L, [0, H_FAUTEUIL - 0.08, 0.1], [1.12, 0.2, 1.1], "#CC5872", "mat", undefined, F);
  bx(L, [0, 1.3, -0.62], [1.62, 1.9, 0.34], V, "mat", [-0.12, 0, 0], F);
  bx(L, [0, 1.35, -0.42], [1.1, 1.5, 0.12], "#CC5872", "mat", [-0.12, 0, 0], F);
  for (const s of [-1, 1]) {
    bx(L, [s * 0.78, 0.68, 0.05], [0.32, 0.72, 1.3], V, "mat", undefined, F);
    cy(L, [s * 0.78, 1.06, 0.05], [0.42, 1.34, 0.42], V, "mat", [PI / 2, 0, 0], F);
    for (const z of [-0.5, 0.55]) cy(L, [s * 0.65, 0.06, z], [0.14, 0.2, 0.14], BOIS_F, "mat", undefined, F);
  }
  // bibliothèque à gauche
  bx(L, [X(-5.65), 1.75, -5.6], [0.6, 3.5, 1.7], BOIS_F);
  for (let e2 = 0; e2 < 4; e2++) for (let i = 0; i < 6; i++) bx(L, [X(-5.32), 0.55 + e2 * 0.82, -6.2 + i * 0.24], [0.2, 0.5 + 0.12 * al(i + e2 * 7), 0.18], ["#4A86C8", "#C8503E", "#7A9A4E", "#8A5AA8", "#E4DCE8"][(i * 3 + e2) % 5]);
  table(L, X(TABLE[0]), TABLE[2], 2.1, 1.3, H_TABLE);
  for (const [x, c] of [[-0.4, "#D8933E"], [0.15, "#E4DCE8"], [-0.95, "#E4DCE8"]] as Array<[number, string]>) cy(L, [X(x), H_TABLE + 0.04, TABLE[2] + 0.1], [0.42, 0.07, 0.42], c, "lisse");
  chaise(L, [X(TABLE[0]), 0, TABLE[2] - 1.0], 0, "#7A5AA8");
  chaise(L, [X(TABLE[0] + 1.5), 0, TABLE[2] + 0.1], -PI / 2 + 0.6, "#7A5AA8", H_ASSISE + 0.28);
  fenetreNuit(L, X(0.9), 2.75, -PROF + 0.1, 1.3, 1.5, "#C86A86");
  // escalier de l'étage, le long du mur du fond, à droite
  for (let i = 0; i < 11; i++) bx(L, [X(3.0 + i * 0.32), 0.21 + i * 0.42, -5.75], [0.36, 0.42, 1.3], i % 2 ? "#A87046" : "#9A6440");
  for (let i = 0; i < 11; i += 2) bx(L, [X(3.0 + i * 0.32), 1.0 + i * 0.42, -5.06], [0.07, 1.2, 0.07], CADRE);
  // ---- chambres
  lit(L, X(LIT_N[0]), LIT_N[2], 3.6, 1.9, -1, "#5A6AD0");
  lit(L, X(LIT_P[0]), LIT_P[2], 3.8, 1.9, 1, "#4A7AA8");
  // le petit lit de Tom, VIDE, couverture rejetée
  lit(L, X(LIT_T[0]), LIT_T[2] + 0.4, 1.7, 1.05, -1, "#4DB35C", BOIS, 0.5);
  bx(L, [X(LIT_T[0] + 0.45), Y_ETAGE + 0.62, LIT_T[2] + 0.45], [0.8, 0.22, 0.9], "#4DB35C", "mat", [0, 0.25, 0.12]);
  fenetreNuit(L, X(-3.0), 7.5, -PROF + 0.1, 1.5, 1.5, "#F0D27A");
  fenetreNuit(L, X(2.6), 7.5, -PROF + 0.1, 1.4, 1.4, "#7AAEE0");
  bx(L, [X(-0.65), Y_ETAGE + 0.9, -5.9], [1.3, 1.8, 0.8], "#7A5AA8");
  bx(L, [X(-4.0), Y_ETAGE + 0.02, -2.6], [3.4, 0.04, 1.0], "#E88AA8");
  for (const [x, y, c] of [[-5.0, 8.1, "#F0705A"], [-1.2, 8.0, "#F2C23C"]] as Array<[number, number, string]>) bx(L, [X(x), y, -PROF + 0.05], [0.8, 0.8, 0.08], c);
}
function socle(L: ListeO): void {
  const cx = HX + (XG + XD) / 2;
  const W = XD - XG + 1.0;
  bx(L, [cx, -2.9, 0.22], [W + 0.04, 5.3, 0.36], "#8A7CA0");
  for (let i = 0; i < 46; i++) bx(L, [HX + XG + 0.1 + al(i * 3.3) * (W - 1.3), -0.5 - Math.floor(al(i * 5) * 8) * 0.42, 0.4], [0.8 + 0.5 * al(i), 0.34, 0.1], i % 3 ? "#9A8CB0" : "#786A90");
  bx(L, [cx, -0.2, 0.3], [W + 0.3, 0.2, 0.6], CADRE);
  bx(L, [cx, -3.6, 9.6], [60, 0.6, 18.4], "#4E7266");
  pq(L, [cx, -3.28, 9.6], [36, 16], texPaves([12, 8]), { r: [-PI / 2, 0, 0], rug: 0.95 });
}

// ================================================================== Trois petites pièces
function piece(L: ListeO, X0: number, mu: string, bas: string, sol: string, w = 7.6, p = 5.4, h = 5.0): void {
  bx(L, [X0, -0.2, -p / 2], [w, 0.4, p], sol);
  for (let i = 1; i < 11; i++) bx(L, [X0, 0.005, -(i * p) / 11], [w, 0.012, 0.03], "#4A2E30");
  bx(L, [X0, h / 2, -p - 0.15], [w + 0.6, h, 0.3], mu);
  bx(L, [X0, 0.6, -p + 0.04], [w, 1.2, 0.1], bas);
  bx(L, [X0, 1.24, -p + 0.08], [w, 0.1, 0.18], CADRE);
  for (const s of [-1, 1]) {
    bx(L, [X0 + s * (w / 2 + 0.15), h / 2, -p / 2], [0.3, h, p + 0.3], mu);
    bx(L, [X0 + s * (w / 2 - 0.02), 0.6, -p / 2], [0.1, 1.2, p], bas);
  }
  bx(L, [X0, h + 0.15, -p / 2], [w + 0.6, 0.3, p + 0.3], "#6A4A7A");
  // devant : la rue ; autour : rien que le ciel
  bx(L, [X0, -0.75, 6], [30, 0.6, 12.6], "#76629A");
  bx(L, [X0, -1.0, -12], [60, 0.6, 14], "#76629A");
}
function boulangerie(L: ListeO): void {
  piece(L, BX, "#F0D2B0", "#B4607A", "#A87048", 8.4, 5.4, 5.4);
  // comptoir et rayons de pains, derrière eux
  bx(L, [BX + 0.4, 0.6, -4.1], [5.4, 1.2, 0.7], "#B4405E");
  bx(L, [BX + 0.4, 1.24, -4.1], [5.6, 0.1, 0.9], CADRE);
  for (let i = 0; i < 7; i++) sp(L, [BX - 1.8 + i * 0.72, 1.45, -4.1], [0.56, 0.36, 0.44], i % 2 ? "#D8933E" : "#C27A2E");
  for (const y of [2.3, 3.2, 4.1]) {
    bx(L, [BX + 0.2, y, -5.1], [6.4, 0.1, 0.6], BOIS);
    for (let i = 0; i < 9; i++) sp(L, [BX - 2.7 + i * 0.72, y + 0.24, -5.05], i % 3 === 0 ? [0.3, 0.7, 0.3] : [0.6, 0.38, 0.4], ["#D8933E", "#C27A2E", "#E4AE62"][i % 3]);
  }
  // panier de baguettes, sacs de farine
  cy(L, [BX - 3.3, 0.55, -3.4], [0.9, 1.1, 0.9], "#C89A5A");
  for (let i = 0; i < 6; i++) sp(L, [BX - 3.3 + 0.24 * Math.cos(i), 1.4, -3.4 + 0.24 * Math.sin(i)], [0.2, 1.7, 0.2], "#D8933E", "mat", [0.1 * Math.sin(i), 0, 0.12 * Math.cos(i)]);
  for (const [x, z] of [[3.4, -3.2], [3.5, -2.3]]) sp(L, [BX + x, 0.55, z], [0.95, 1.2, 0.8], "#F2E8D6");
}
function jumeaux(L: ListeO): void {
  piece(L, JX, "#A8CDE0", "#5A8AC0", "#B47A50", 7.6, 5.4, 5.2);
  table(L, JX, -2.35, 3.1, 1.0, 0.98, "#D8A05E");
  for (const [x, c] of [[-0.72, "#F0705A"], [0.72, "#7A5AC8"]] as Array<[number, string]>) {
    bx(L, [JX + x, 1.0, -2.4], [0.98, 0.04, 0.66], c, "mat", [0, x > 0 ? -0.1 : 0.1, 0]);
    for (const s of [-1, 1]) bx(L, [JX + x + s * 0.23, 1.03, -2.4], [0.44, 0.03, 0.6], "#FFFDF4", "mat", [0, x > 0 ? -0.1 : 0.1, 0]);
    chaise(L, [JX + x, 0, -3.32], x > 0 ? -0.25 : 0.2, x > 0 ? "#28A0A0" : "#E0A81C");
  }
  // lits superposés
  for (const y of [0.8, 2.6]) {
    bx(L, [JX + 1.9, y, -4.7], [3.2, 0.24, 1.2], BOIS);
    bx(L, [JX + 1.9, y + 0.2, -4.7], [3.0, 0.24, 1.1], y > 1 ? "#28B4B0" : "#F6C21C");
    sp(L, [JX + 3.0, y + 0.42, -4.7], [0.7, 0.3, 0.8], "#FFFFFF");
  }
  for (const x of [0.32, 3.5]) bx(L, [JX + x, 1.9, -4.15], [0.14, 3.8, 0.14], BOIS_F);
  fenetreNuit(L, JX - 1.9, 3.0, -5.3, 1.5, 1.5, "#F0A0C0");
  bx(L, [JX - 3.0, 0.5, -4.8], [1.1, 1.0, 0.8], "#E0704A");
  sp(L, [JX - 3.0, 1.3, -4.8], [0.7, 0.7, 0.7], "#C8503E");
  for (let i = 0; i < 3; i++) bx(L, [JX - 3.2 + i * 0.4, 0.16, -1.2 - 0.3 * (i % 2)], [0.34, 0.34, 0.34], ["#F6C21C", "#28B4B0", "#F0705A"][i], "mat", [0, i, 0]);
}
function fernand(L: ListeO): void {
  piece(L, FX, "#8E86B4", "#5E5488", "#7A5A60", 7.6, 5.4, 5.2);
  table(L, FX, -2.55, 2.7, 1.1, 1.05, "#9A6A4A");
  chaise(L, [FX, 0, -3.52], 0, BOIS);
  cy(L, [FX - 0.05, 1.13, -2.55], [0.78, 0.18, 0.78], "#F4F0F8", "lisse");
  cy(L, [FX - 0.05, 1.2, -2.55], [0.64, 0.08, 0.64], "#E08A3A", "lisse");
  bx(L, [FX + 0.95, 1.14, -2.5], [0.5, 0.12, 0.34], "#E4C48A", "mat", [0, 0.4, 0]);
  fenetreNuit(L, FX - 2.1, 3.1, -5.3, 1.4, 1.6, "#6A5A9A");
  // étagère : des SAVONS roses (indice), un seau, une horloge arrêtée
  bx(L, [FX + 2.0, 2.7, -5.1], [2.6, 0.1, 0.6], BOIS);
  for (let i = 0; i < 4; i++) bx(L, [FX + 1.1 + i * 0.6, 2.86, -5.05], [0.46, 0.22, 0.36], "#F49AC0", "lisse", [0, 0.15 * i, 0]);
  bx(L, [FX + 2.4, 0.8, -4.7], [1.8, 1.6, 0.9], "#4E4A66");
  bx(L, [FX + 2.4, 1.63, -4.7], [1.9, 0.08, 1.0], "#2E2A40", "metal");
  cy(L, [FX + 2.4, 1.92, -4.7], [0.8, 0.5, 0.8], "#B4562E", "metal");
  bx(L, [FX - 3.2, 1.9, -4.9], [0.9, 3.4, 0.7], BOIS_F);
}
const FAIRE: Record<Lieu, (L: ListeO) => void> = { rue, mur, maison: coupe, boul: boulangerie, jum: jumeaux, fern: fernand };
const memo = new Map<string, ListeO>();
export function fixe(q: Lieu | "socle"): ListeO {
  let L = memo.get(q);
  if (!L) {
    L = liste();
    (q === "socle" ? socle : FAIRE[q])(L);
    memo.set(q, L);
  }
  return L;
}

// ================================================================== Ce qui vit
/** Une vitre : sombre et mauve, ou pleine d'or. */
function vitre(L: ListeO, p: V3, s: [number, number], k: number, M: M4 | null, g = 0, amp = 1): void {
  if (k < 0.04) bx(L, p, [s[0], s[1], 0.08], g % 3 ? NOIR_F : "#4A4888", "lisse", undefined, M);
  else bx(L, p, [s[0], s[1], 0.08], k < 0.35 ? ORANGE : OR, "lum", undefined, M, (0.3 + 1.05 * k) * amp);
}
const EV_RIRE = "#FFD98A";
function ruelle(L: ListeO, d: DonneesR, T: number, cam: V3): void {
  MAISONS.forEach((m, i) => {
    const M = repere(m);
    const k = luxMaison(d, T, i);
    fenetres(i).forEach((q, j) => vitre(L, [q.x, q.y, m.p / 2 + 0.06], [q.l, q.h], k * (i === BOUL && j === 0 ? 1.15 : 0.85 + 0.2 * al(i * 7 + j)), M, i + j));
    if (k > 0.05) {
      // la lumière déborde : halo sur la façade, longue flaque d'or dans la ruelle
      const g = i === NOUS || i === BOUL ? 1 : 0.8;
      for (const q of fenetres(i).slice(0, 3)) face(L, surMaison(i, [q.x, q.y, 0.75]), 1.6 + q.l * 1.4, 0.34 * k, cam);
      const z = surMaison(i, [-0.3, 0, 3.0]);
      const a = z[2] > -4 ? 0 : Math.atan(0.13);
      for (const [dz, lg, f] of [[2.4, 6.5, 0.7], [3.9, 9, 0.45]]) {
        const p = surMaison(i, [-0.3, 0, dz]);
        const q = Math.round(f * k * g * 10) / 10;
        if (q > 0) pq(L, [p[0], pente(p[2]) + 0.07 + 0.03 * dz, p[2]], [lg * 0.9, lg], texHaloChaud(), { r: [-PI / 2 + a, 0, m.ry], brut: q, additif: true });
      }
      // notes de lumière qui s'échappent des fenêtres
      for (let n = 0; n < 7; n++) {
        const u = (((T * 0.45 + al(n * 3 + i)) % 1) + 1) % 1;
        const p = surMaison(i, [-1.6 + 3.2 * al(n * 5 + i), 1.4 + 3.2 * al(n * 7 + i) + u * 1.4, 0.3 + u * 2.2]);
        const s = 0.09 * (1 - u);
        if (s > 0.01) sp(L, p, [s, s, s], EV_RIRE, "lum", undefined, null, 2 * k * (1 - u));
      }
    }
  });
  for (const q of COLLINE) {
    const rang = Math.max(0, Math.round((-54 - q.z) / 8.5));
    const k = luxColline(d, T, q.g, rang);
    const M = tr(null, [q.x, q.y, q.z], [0, q.ry, 0]);
    for (const [j, [x, y, l, h]] of FEN_P.entries()) vitre(L, [x, y, 2.34], [l * 1.1, h], k * (0.8 + 0.3 * al(q.g + j)), M, q.g + j, 0.95);
    if (k > 0.3 && q.g < 500 && q.g % 2 === 0) face(L, [q.x, q.y + 4.2, q.z + 3.2], 9, 0.3 * k, cam);
  }
  // linge au vent
  CORDES.forEach(([a, b], c) => {
    let av: V3 | null = null;
    for (let i = 0; i <= 10; i++) {
      const u = i / 10;
      const p: V3 = [mel(a[0], b[0], u), mel(a[1], b[1], u) - 0.45 * 4 * u * (1 - u), mel(a[2], b[2], u)];
      if (av) tube(L, av, p, 0.035, "#F0E8F4");
      if (i > 0 && i < 10 && (i + c) % 4 !== 0) {
        const w = 0.22 * Math.sin(T * 2.3 + i * 0.9 + c) + 0.1 * Math.sin(T * 5.1 + i);
        const h = 0.7 + 0.35 * al(i + c * 11);
        const M = tr(null, [p[0], p[1], p[2]], [w, 0, 0.04 * Math.sin(T * 3 + i)]);
        bx(L, [0, -h / 2 - 0.03, 0], [0.62, h, 0.05], ["#F4F0F8", "#F0A0B8", "#7AB8E0", "#F6D27A", "#B8A0E8"][(i + c) % 5], "mat", undefined, M);
      }
      av = p;
    }
  });
}
/** Rais de lumière entre les lattes, au-dessus de la cave de Tom. */
function rais(L: ListeO, T: number, k: number, chaud: boolean, haut = 1.7, x0 = -5.7, x1 = -0.4, zVoile = 9): void {
  if (k < 0.04) return;
  for (let i = 1; i < LATTES_N; i++) {
    const z = -i * DZ;
    // devant `zVoile`, les rais restent bas et légers : ils ne voilent pas le visage (miniature)
    const dev = z > zVoile;
    const kk = k * (dev ? (z > -0.9 ? 0 : 0.42) : 1) * (0.75 + 0.25 * Math.sin(T * 6.1 + i * 1.7));
    const fz = Math.max(0.25, 1 - Math.abs(z + 3.6) / 4.2);
    bx(L, [HX + (x0 + x1) / 2, -0.045, z], [x1 - x0, 0.05, 0.052], chaud ? OR : ORANGE, "lum", undefined, null, 1.7 * kk * fz);
    const q = Math.round(kk * fz * (i % 2 ? 1.0 : 0.6) * 10) / 10;
    if (q > 0) pq(L, [HX + (x0 + x1) / 2, ((dev ? 1.5 : haut) / 2) + 0.005, z], [x1 - x0, (dev ? 1.5 : haut) * (0.8 + 0.25 * al(i))], texRai(i % 4, chaud), { brut: q, additif: true });
  }
}
/** Force des rais sous le plancher (S5, S6) : la lueur de Tom, vue d'en haut. */
export const lueurSol = (d: DonneesR, T: number) => (/^s5|^s6p1/.test(seg(d, T)) ? 0.55 + 0.75 * luxTom(d, T) : 0);

function horloge(L: ListeO, d: DonneesR, T: number): void {
  const x = HX - 1.75;
  const z = -PROF + 0.42;
  const minuit = seg(d, T).startsWith("s6");
  bx(L, [x, 1.9, z], [0.86, 3.8, 0.6], BOIS_F);
  bx(L, [x, 3.85, z], [1.05, 0.16, 0.74], BOIS);
  bx(L, [x, 1.5, z + 0.31], [0.5, 1.7, 0.06], "#2A1E34");
  cy(L, [x, 3.1, z + 0.32], [0.74, 0.06, 0.74], "#F8F0DC", "lisse", [PI / 2, 0, 0]);
  for (let i = 0; i < 12; i++) bx(L, [x + 0.29 * Math.sin((i * PI) / 6), 3.1 + 0.29 * Math.cos((i * PI) / 6), z + 0.36], [0.03, 0.06, 0.02], "#3A2A34", "mat", [0, 0, (-i * PI) / 6]);
  const am = minuit ? -0.02 : 2.2;
  const ah = minuit ? 0 : -1.2;
  bx(L, [x - Math.sin(am) * 0.12, 3.1 + Math.cos(am) * 0.12, z + 0.38], [0.035, 0.26, 0.02], "#1E161E", "mat", [0, 0, am]);
  bx(L, [x - Math.sin(ah) * 0.08, 3.1 + Math.cos(ah) * 0.08, z + 0.4], [0.05, 0.18, 0.02], "#1E161E", "mat", [0, 0, ah]);
  const b = 0.22 * Math.sin(T * PI);
  tube(L, [x, 2.2, z + 0.38], [x + Math.sin(b) * 1.0, 2.2 - Math.cos(b) * 1.0, z + 0.38], 0.04, "#E8C050", "metal");
  sp(L, [x + Math.sin(b) * 1.05, 2.2 - Math.cos(b) * 1.05, z + 0.4], [0.28, 0.28, 0.08], "#E8C050", "metal");
}
function porteCave(L: ListeO, d: DonneesR, T: number): void {
  const e = E(d);
  const s = seg(d, T);
  const o = s >= "s7p1" && s < "s7p2" ? k01(T, e.ouvre - 0.05, e.ouvre + 0.55) : s > "s7p1" || s.startsWith("s10") ? 1 : 0;
  const lp = PORTE_Z[1] - PORTE_Z[0] - 0.12;
  // charnière au fond, s'ouvre vers la cave (côté de Tom)
  const M = tr(null, [HX + X_CLOISON - 0.12, Y_CAVE, PORTE_Z[0] + 0.06], [0, -1.75 * o, 0]);
  bx(L, [0, H_PORTE / 2 + 0.05, lp / 2], [0.13, H_PORTE - 0.16, lp], "#7A4A34", "mat", undefined, M);
  for (const y of [0.6, 2.3]) bx(L, [0.02, y, lp / 2], [0.17, 0.2, lp - 0.1], "#5A3428", "mat", undefined, M);
  for (const k of [-1, 1]) {
    sp(L, [k * 0.17, 1.35, lp - 0.2], [0.2, 0.2, 0.2], "#E8C050", "metal", undefined, M);
    bx(L, [k * 0.08, 1.3, lp - 0.2], [0.04, 0.44, 0.2], "#C89A3A", "metal", undefined, M);
  }
  if (/^s6p[2345]/.test(s)) {
    // la lueur sous la porte et dans les fentes, la nappe sur les dalles
    const k = 0.5 + 0.8 * luxTom(d, T);
    const xp = HX + X_CLOISON + 0.2;
    bx(L, [xp - 0.12, Y_CAVE + 0.045, (PORTE_Z[0] + PORTE_Z[1]) / 2], [0.3, 0.08, lp], ORANGE, "lum", undefined, null, 1.8 * k);
    for (const z of [PORTE_Z[0] + 0.1, PORTE_Z[1] - 0.1]) bx(L, [xp - 0.24, Y_CAVE + 1.45, z], [0.1, 2.8, 0.05], ORANGE, "lum", undefined, null, 1.3 * k);
    tache(L, [xp + 0.6, Y_CAVE + 0.09, -2.6], [2.8, 3.0], 0.9 * k);
    pq(L, [xp + 0.05, Y_CAVE + 0.55, -2.6], [lp, 1.1], texRai(1), { r: [0, PI / 2, 0], brut: Math.round(9 * k) / 10, additif: true });
  }
}
/** Une grande nappe d'or qui remplit une pièce en coupe. */
const nappe = (L: ListeO, p: V3, s: [number, number], f: number) => {
  const q = Math.round(f * 10) / 10;
  if (q > 0) pq(L, p, s, texHaloChaud(), { brut: q, additif: true });
};
function interieurMaison(L: ListeO, d: DonneesR, T: number, cam: V3, sc: Scene, mini: boolean): void {
  const e = E(d);
  const s = seg(d, T);
  horloge(L, d, T);
  porteCave(L, d, T);
  if (mini) {
    rais(L, 0.35, 1.25, true, 3.4, -6, 1, -3.1);
    // miniature : de vrais faisceaux d'or qui montent entre les lattes, de chaque côté de Nina (derrière elle, puis deux bas devant)
    [-1.02, -0.82, -0.66, 0.62, 0.8, 1.0].forEach((x, i) => {
      for (const [l, q] of [[0.2, 1.1], [0.07, 2.2]] as const) pq(L, [HX - 2.32 + x * 1.06, 1.9, -3.32 - 0.02 * i - l * 0.1], [l, 3.8 - 0.5 * (i % 3)], texRai(i % 4, true), { r: [0, 0, -x * 0.07], brut: q, additif: true });
    });
    [-0.52, 0.5].forEach((x, i) => pq(L, [HX - 2.32 + x, 0.85, -1.25 - 0.03 * i], [0.12, 1.7], texRai(i + 1, true), { r: [0, 0, -x * 0.1], brut: 1.6, additif: true }));
    return;
  }
  rais(L, T, lueurSol(d, T), false);
  // la lueur chétive de Tom sur le mur et les dalles de la cave
  if (/^s7|^s8p2|^s9p[1234]/.test(s)) {
    const l = Math.min(1, luxTom(d, T) * 1.5);
    nappe(L, [HX - 3.5, Y_CAVE + 1.5, -PROF + 0.35], [5.6, 4.6], 0.75 * l);
    tache(L, [HX - 2.8, Y_CAVE + 0.1, -3.3], [4.6, 3.8], 0.6 * l);
  }
  // chaise de Nina à table (S4) / de papa près du fauteuil (S10) / de Nina (S3)
  if (s === "s10p3") chaise(L, [HX - 1.95, 0, -3.9], -0.5, "#7A5AA8");
  else if (/^s3p[1234]/.test(s)) chaise(L, [HX - 2.0, 0, -3.7], -0.45, "#7A5AA8");
  else chaise(L, [HX + TABLE[0] - 1.55, 0, TABLE[2] + 0.1], PI / 2 - 0.55, "#7A5AA8");
  if (!/^s3/.test(s)) {
    bx(L, [HX - 3.3, 3.15, -PROF + 0.12], [1.35, 1.35, 0.12], "#E0B050", "lisse");
    pq(L, [HX - 3.3, 3.15, -PROF + 0.2], [1.12, 1.12], texPortrait(), { rug: 0.8 });
  }
  // couvertures
  const ninaAuLit = sc.acts.some((a) => a.id === "nina" && a.p[1] > 4);
  const dort = s === "s8p3";
  bx(L, [HX + LIT_N[0] + (ninaAuLit ? 0.55 : 0.75), Y_ETAGE + H_LIT + (ninaAuLit ? (dort ? 0.4 : 0.32) : 0.12), LIT_N[2] + 0.02], [ninaAuLit ? 2.3 : 1.6, ninaAuLit ? (dort ? 0.62 : 0.55) : 0.26, 1.86], "#5A6AD0", "mat", [0, 0, ninaAuLit ? 0 : 0.05]);
  if (ninaAuLit) for (let i = 0; i < 6; i++) sp(L, [HX + LIT_N[0] - 0.3 + 0.4 * i, Y_ETAGE + H_LIT + 0.62 + (dort ? 0.09 : 0), LIT_N[2] - 0.5 + 0.9 * al(i)], [0.16, 0.06, 0.16], "#FFD85A");
  const pr = s === "s9p6" || s === "s9p7" ? k01(T, e.papa, e.papa + 0.25) : 0;
  bx(L, [HX + LIT_P[0] - 0.7, Y_ETAGE + H_LIT + mel(0.4, 0.2, pr), LIT_P[2] + 0.02], [2.3, mel(0.66, 0.34, pr), 1.86], "#4A7AA8");
  // montée de l'or (S9)
  if (s === "s9p5" || s === "s9p6") {
    const o = monteeOr(d, T);
    const v = vib(T);
    if (s === "s9p5") nappe(L, [HX - 2.6, Y_CAVE + 2.2, -PROF + 0.4], [11, 9], 0.7 * o.cave * v);
    else nappe(L, [HX - 2.4, Y_CAVE + 2.3, -1.4], [8, 6], 0.4 * o.cave * v);
    if (s === "s9p6") {
      nappe(L, [HX + 3.6, -2.4, -1.3], [6.5, 7.2], 0.8 * o.esc * v);
      nappe(L, [HX + 0.2, 2.3, -1.4], [15, 6.6], 1.0 * o.salon * v);
      rais(L, T, 1.3 * o.salon, true, 2.6, -5.9, 2.9);
      nappe(L, [HX - 3, 7.3, -1.4], [8, 6], 0.8 * o.chambres * v);
      nappe(L, [HX + 3.6, 7.3, -1.4], [8, 6], 0.9 * o.chambres * v);
      nappe(L, [HX + 0.2, 11, -1.4], [11, 6], 0.7 * o.chambres * v);
      // la vague : grelots de lumière qui montent
      for (let i = 0; i < 80; i++) {
        const u = k01(T, e.monte + 0.02 + 0.5 * al(i), e.monte + 0.75 + 0.6 * al(i));
        if (u <= 0.01 || u >= 0.99) continue;
        const x = u < 0.3 ? mel(-2.4, 3.2, u / 0.3) : mel(3.2, -4 + 9 * al(i * 3), (u - 0.3) / 0.7);
        sp(L, [HX + x, mel(Y_CAVE + 1, 12, u), -1.0 - 2 * al(i * 5)], [0.13, 0.13, 0.13], OR, "lum", undefined, null, 2.4);
      }
      if (o.dehors > 0) for (const x of [-9.5, 10]) nappe(L, [HX + x, 1.2, 0.6], [10, 9], 0.6 * o.dehors * v);
    }
  }
  // salon qui explose d'or (S3, S10)
  if (/^s3p[134]|^s10p3/.test(s)) {
    const k = s === "s3p4" ? k01(T, bornes(d, s)[0], e.explose3) : s === "s3p1" ? 0.45 : s === "s10p3" ? 0.7 : 0.12;
    nappe(L, [HX - 1.6, 2.4, -PROF + 0.5], [12, 6], 0.7 * k * vib(T));
    tache(L, [HX - 3.2, 0.08, -3.2], [8, 6], 0.6 * k);
    if (s === "s3p4") for (let i = 0; i < 46; i++) {
      const u = (((T * (0.5 + 0.3 * al(i)) + al(i * 3)) % 1) + 1) % 1;
      const q = al(i * 7) * PI * 2;
      const r = 0.6 + u * 4.2;
      const p: V3 = [HX - 3.5 + Math.cos(q) * r, 1.9 + Math.sin(q) * r * 0.6 + u * 0.6, -4.6 + u * 1.6 * al(i * 9)];
      if (p[1] > 0.1) sp(L, p, [0.09, 0.09, 0.09], OR, "lum", undefined, null, 2.4 * (1 - u) * k);
    }
  }
  // S4 : la lumière du dernier rire s'éteint ; pétales de printemps à la fenêtre
  if (s === "s4p1") {
    const [a0, a1] = bornes(d, s);
    const k = 1 - k01(T, a0 + 0.35, Math.min(a1 - 0.25, e.mort + 0.55));
    nappe(L, [HX - 3.4, 2.2, -PROF + 0.5], [8, 6], 0.8 * k * vib(T));
    tache(L, [HX - 3.4, 0.08, -3.4], [6, 5], 0.6 * k);
    for (let i = 0; i < 12; i++) {
      const u = (((T * 0.16 + al(i * 3)) % 1) + 1) % 1;
      bx(L, [HX - 0.4 - 5 * u + 0.3 * Math.sin(T + i), 3.6 - 3.4 * u, -5.4 + 3 * al(i * 5)], [0.13, 0.02, 0.1], "#F6B8D0", "mat", [T * 1.3 + i, i, T]);
    }
  }
}

export function anime(d: DonneesR, T: number, cam: V3, sc: Scene, mini = false): ListeO {
  const L = liste();
  const e = E(d);
  const s = seg(d, T);
  const q = mini ? "maison" : lieu(s);
  if (sc.livre) livre(L, sc.livre);
  for (const a of sc.acts) souffle(L, a, T, cam);
  switch (q) {
    case "rue":
      ruelle(L, d, T, cam);
      break;
    case "mur": {
      const w = L_PAN + 1.0;
      pq(L, [PANNEAU[0], PANNEAU[1], 0.225], [w, w / RATIO_PAN], s === "s10p2" ? texAffiche20() : texPanneau19(), { brut: 0.92 });
      const k = s === "s10p2" ? 1 : 0;
      for (const [x, z] of [[-9, -6], [9.5, -6], [-14, -12], [15, -13], [-4, -14], [4.5, -15], [-20, -9], [21, -8]]) {
        const M = tr(null, [MX + x, 0, z], [0, x < 0 ? 0.3 : -0.3, 0]);
        for (const [j, [a, b, l, h]] of FEN_P.entries()) vitre(L, [a, b, 2.34], [l * 1.1, h], k || (j + Math.round(x)) % 5 === 0 ? 0.9 * vib(T, j) : 0, M, j, 0.95);
      }
      break;
    }
    case "maison":
      interieurMaison(L, d, T, cam, sc, mini);
      break;
    case "boul":
      nappe(L, [BX, 2.6, -5.0 + 0.4], [12, 8], 0.5 * vib(T, 1));
      tache(L, [BX, 0.06, -2.4], [9, 6], 0.6 * vib(T, 1));
      break;
    case "jum": {
      const k = luxPiece(d, T, "jum");
      nappe(L, [JX, 2.2, -4.0], [10, 6], 0.5 * k);
      tache(L, [JX, 0.06, -2.4], [8, 6], 0.5 * k);
      break;
    }
    case "fern": {
      const k = luxPiece(d, T, "fern");
      if (k > 0.03) {
        nappe(L, [FX, 2.6, -5.0], [11, 7], 0.55 * k);
        tache(L, [FX, 0.06, -2.4], [8, 6], 0.6 * k);
        // les bulles de savon
        for (let i = 0; i < 16; i++) {
          const u = (((T * 0.32 + al(i * 3)) % 1) + 1) % 1;
          const r = 0.1 + 0.16 * al(i * 5);
          sp(L, [FX - 0.7 + 1.5 * al(i * 7) + 0.2 * Math.sin(T * 2 + i), 1.9 + u * 2.4, -2.7 + 0.5 * al(i)], [r, r, r], i % 2 ? "#F4FBFF" : "#FFD8EC", "lisse");
        }
      }
      break;
    }
  }
  void e;
  return L;
}

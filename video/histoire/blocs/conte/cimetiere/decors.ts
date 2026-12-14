/**
 * « Dans ce cimetière, les morts peuvent refuser leur enterrement » (cimetiere) — construction du décor en listes de boîtes et de plaques.
 * `decorFixe()` (calculé une fois) : la colline et la vallée, le village en bas, les collines au loin ; l'enceinte de pierre, le PORTAIL et son arche
 * « CIMETIÈRE DU VAL », le panneau de la règle ; les allées de gravier, l'herbe d'automne (le sol est découpé autour des fosses : elles ont de vrais murs
 * de terre) ; les tombes (stèles, croix, chapelles familiales, obélisques, dalles), leurs arceaux et leurs cloches immobiles ; la CHAPELLE (vitraux,
 * clocher) ; les cyprès et les arbres roux ; le coin du fossoyeur ; le banc de la veuve ; le lierre du mur du fond ; la tombe minuscule.
 * `decorVivant()` (chaque image) : les cinq cloches de l'histoire (balancement, onde dorée), la terre des fosses (fond qui remonte, tas, blocs qui volent,
 * bouffées), le cercueil, la couronne, la photo, les fleurs, la porte arrière de la chapelle, les vitraux, les lanternes, la brume, les feuilles qui tombent,
 * les fenêtres du village, le faisceau de la lampe torche.
 */
import type * as THREE from "three";
import { ALLEES, ARBRES, BANC_VEUVE, CABANE, CHAP, CHEVALET, CYPRES, ENC, FOSSES, LANTERNES, PETITE, TOMBES, TOMBE_VEUVE, TRETEAUX, Z_MUR_N, arceauDe, H_CLOCHE, tasDe, type Fosse, type Tombe, type V3 } from "./monde";
import { E, aube, cercueil, cloche, cut, fleursS3, fleursS8, fosse, periode, photo, porteChapelle, soir, type DonneesC } from "./histoire";
import { bx, cy, liste, pq, type Liste } from "./objets";
import { PI, alea, mel, tr, type M4 } from "./poses";
import { fleur, lanterneObjet } from "./persos";
import { RATIO_ARCHE, RATIO_PETITE, RATIO_PHOTO, RATIO_REGLE, texArche, texBrume, texCalendrier, texHaloOr, texLierre, texOndeOr, texPetite, texPhoto, texPierre, texPoussiere, texRegle, texVitrail } from "./toile";

const HERBE = "#6E7444";
const HERBE2 = "#7A7A46";
const TERRE = "#4E3624";
const TERRE_F = "#3A2618";
const GRAVIER = "#B3A992";
const PIERRE = "#8C867A";
const PIERRE_F = "#6E695F";
const FER = "#26221F";
const BRONZE = "#B07E36";
const BOIS = "#7A5636";
const PIERRES = ["#A8A296", "#8E8A80", "#B8B2A4", "#7E7A72", "#9A9488", "#A49C8C"];

// ================================================================== Sol découpé
type R = [number, number, number, number];
/** Découpe le rectangle `r` en morceaux qui évitent tous les `trous`. */
function decoupe(r: R, trous: R[]): R[] {
  for (let i = 0; i < trous.length; i++) {
    const t = trous[i];
    const x0 = Math.max(r[0], t[0]);
    const x1 = Math.min(r[1], t[1]);
    const z0 = Math.max(r[2], t[2]);
    const z1 = Math.min(r[3], t[3]);
    if (x1 - x0 < 1e-6 || z1 - z0 < 1e-6) continue;
    const reste = trous.slice(i + 1);
    const out: R[] = [];
    const morceaux: R[] = [
      [r[0], x0, r[2], r[3]],
      [x1, r[1], r[2], r[3]],
      [x0, x1, r[2], z0],
      [x0, x1, z1, r[3]],
    ];
    for (const m of morceaux) if (m[1] - m[0] > 1e-6 && m[3] - m[2] > 1e-6) out.push(...decoupe(m, reste));
    return out;
  }
  return [r];
}
const rectFosse = (f: Fosse): R => [f.x - f.l / 2, f.x + f.l / 2, f.z - f.L / 2, f.z + f.L / 2];
function dalle(L: Liste, r: R, y0: number, y1: number, c: string): void {
  bx(L, [(r[0] + r[1]) / 2, (y0 + y1) / 2, (r[2] + r[3]) / 2], [r[1] - r[0], y1 - y0, r[3] - r[2]], c, "mat");
}

// ================================================================== Briques
/** Arceau de fer forgé d'une cloche (deux montants, traverse, volutes), dans le repère M (pied au sol). */
function arceau(L: Liste, M: M4, h: number, petite: boolean): void {
  const e = petite ? 0.2 : 0.28;
  for (const s of [-1, 1]) bx(L, [s * e, h / 2 + 0.08, 0], [0.05, h + 0.16, 0.05], FER, "metal", undefined, M);
  bx(L, [0, h + 0.14, 0], [2 * e + 0.1, 0.05, 0.05], FER, "metal", undefined, M);
  for (const s of [-1, 1]) bx(L, [s * e * 0.55, h + 0.24, 0], [0.04, 0.16, 0.04], FER, "metal", [0, 0, s * 0.6], M);
  bx(L, [0, 0.04, 0], [2 * e + 0.2, 0.08, 0.22], PIERRE_F, "lisse", undefined, M);
}
/** Cloche de bronze suspendue à `piv` (repère M du pivot), balancée de l'angle `a` ; chaînette jusqu'à `ancre` (monde). */
export function clocheBronze(L: Liste, M: M4, a: number, petite: boolean, ancre?: V3): void {
  const s = petite ? 0.78 : 1;
  const B = tr(M, [0, 0, 0], [0, 0, a]);
  bx(L, [0, 0.02, 0], [0.05, 0.1, 0.05], FER, "metal", undefined, B);
  cy(L, [0, -0.08 * s, 0], [0.14 * s, 0.08 * s, 0.14 * s], BRONZE, "metal", undefined, B);
  cy(L, [0, -0.2 * s, 0], [0.22 * s, 0.18 * s, 0.22 * s], BRONZE, "metal", undefined, B);
  cy(L, [0, -0.32 * s, 0], [0.3 * s, 0.08 * s, 0.3 * s], BRONZE, "metal", undefined, B);
  cy(L, [0, -0.37 * s, 0], [0.34 * s, 0.03 * s, 0.34 * s], "#C89444", "metal", undefined, B);
  // battant
  bx(L, [0, -0.36 * s, 0], [0.04, 0.1, 0.04], FER, "metal", [0, 0, -a * 0.6], B);
  if (ancre) {
    const bas: V3 = [0, -0.4 * s, 0];
    const v = new Float32Array(3);
    const m = B.elements;
    v[0] = m[0] * bas[0] + m[4] * bas[1] + m[8] * bas[2] + m[12];
    v[1] = m[1] * bas[0] + m[5] * bas[1] + m[9] * bas[2] + m[13];
    v[2] = m[2] * bas[0] + m[6] * bas[1] + m[10] * bas[2] + m[14];
    segment(L, [v[0], v[1], v[2]], ancre, 0.018, "#3A3632");
  }
}
/** Segment fin (chaînette, corde, filet d'eau) entre deux points. */
export function segment(L: Liste, a: V3, b: V3, e: number, c: string, k: "mat" | "metal" | "lum" = "metal"): void {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const dz = b[2] - a[2];
  const l = Math.hypot(dx, dy, dz);
  if (l < 1e-4) return;
  const ry = Math.atan2(dx, dz);
  const rx = Math.atan2(Math.hypot(dx, dz), dy);
  L.b.push({ m: tr(null, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [rx, ry, 0], [e, l, e], "YXZ"), c, k });
}
/** Repère au pied de l'arceau d'une tombe. */
const repereArceau = (t: Tombe): M4 => {
  const a = arceauDe(t);
  return tr(null, a, [0, t.ry, 0]);
};
/** Point d'ancrage de la chaînette sur la pierre. */
export function ancreDe(t: Tombe): V3 {
  const a = arceauDe(t);
  return [a[0] - 0.18 * Math.cos(t.ry), t.id === "petite" ? 0.35 : 0.55, a[2] + 0.12];
}
/** Une tombe (pierre, dalle, décor) ; la cloche immobile est ajoutée si `cloche`. */
function tombe(L: Liste, t: Tombe, avecCloche: boolean): void {
  const M = tr(null, [t.x, 0, t.z], [0, t.ry, 0]);
  const c = PIERRES[t.v % PIERRES.length];
  const petite = t.id === "petite";
  if (petite) {
    // petite stèle d'enfant : socle, pierre arrondie, inscription « 12 MARS »
    bx(L, [0, 0.08, 0], [0.86, 0.16, 0.44], PIERRE_F, "lisse", undefined, M);
    bx(L, [0, 0.47, 0], [0.62, 0.62, 0.18], "#A39C8E", "mat", undefined, M);
    cy(L, [0, 0.78, 0], [0.62, 0.18, 0.62], "#A39C8E", "mat", [PI / 2, 0, 0], M);
    pq(L, [0, 0.5, 0.15], [0.56, 0.56 / RATIO_PETITE], texPetite(), { M, rug: 0.75 });
    bx(L, [0, 0.07, 0.62], [0.7, 0.14, 0.8], PIERRE_F, "lisse", undefined, M);
    for (let i = 0; i < 6; i++) bx(L, [-0.3 + i * 0.12, 0.17, 0.4 + (i % 2) * 0.25], [0.06, 0.06, 0.06], "#5A7A3A", "mat", [0, i, 0], M);
  } else if (t.forme === "chapelle") {
    bx(L, [0, 0.15, 0.2], [2.0, 0.3, 2.2], PIERRE_F, "lisse", undefined, M);
    bx(L, [0, 1.25, 0], [1.7, 2.2, 1.5], c, "lisse", undefined, M);
    bx(L, [0, 2.35 + 0.55, 0], [1.24, 1.24, 1.8], c, "lisse", [0, 0, PI / 4], M);
    for (const s of [-1, 1]) bx(L, [s * 0.5, 2.92, 0], [1.25, 0.12, 1.9], "#5A5E66", "lisse", [0, 0, -s * PI / 4], M);
    bx(L, [0, 0.95, 0.76], [0.8, 1.5, 0.04], "#2A2624", "lisse", undefined, M);
    bx(L, [0, 3.55, 0.0], [0.07, 0.5, 0.07], FER, "metal", undefined, M);
    bx(L, [0, 3.66, 0.0], [0.3, 0.07, 0.07], FER, "metal", undefined, M);
  } else if (t.forme === "croix") {
    bx(L, [0, 0.12, 0], [0.9, 0.24, 0.5], PIERRE_F, "lisse", undefined, M);
    bx(L, [0, 0.95, 0], [0.18, 1.5, 0.18], c, "lisse", undefined, M);
    bx(L, [0, 1.25, 0], [0.8, 0.18, 0.18], c, "lisse", undefined, M);
    bx(L, [0, 0.16, 1.25], [1.0, 0.32, 2.1], c, "lisse", undefined, M);
  } else if (t.forme === "obelisque") {
    bx(L, [0, 0.2, 0], [0.9, 0.4, 0.9], PIERRE_F, "lisse", undefined, M);
    bx(L, [0, 1.0, 0], [0.55, 1.2, 0.55], c, "lisse", undefined, M);
    bx(L, [0, 1.8, 0], [0.42, 0.4, 0.42], c, "lisse", undefined, M);
    bx(L, [0, 2.1, 0], [0.24, 0.24, 0.24], c, "lisse", [0, PI / 4, PI / 4], M);
    bx(L, [0, 0.16, 1.25], [1.0, 0.32, 2.1], c, "lisse", undefined, M);
  } else if (t.forme === "plate") {
    bx(L, [0, 0.2, 1.05], [1.1, 0.4, 2.3], c, "lisse", undefined, M);
    bx(L, [0, 0.55, -0.02], [0.9, 0.7, 0.2], c, "lisse", undefined, M);
    pq(L, [0, 0.56, 0.11], [0.8, 0.6], texPierre(t.v, c), { M, rug: 0.8 });
  } else {
    // stèle arrondie
    bx(L, [0, 0.12, 0], [1.1, 0.24, 0.48], PIERRE_F, "lisse", undefined, M);
    bx(L, [0, 0.8, 0], [0.92, 1.1, 0.22], c, "lisse", undefined, M);
    cy(L, [0, 1.35, 0], [0.92, 0.22, 0.92], c, "lisse", [PI / 2, 0, 0], M);
    pq(L, [0, 0.95, 0.12], [0.8, 1.0], texPierre(t.v, c), { M, rug: 0.8 });
    if (!t.fosse) bx(L, [0, 0.16, 1.25], [1.0, 0.32, 2.1], c, "lisse", undefined, M);
  }
  // petits objets : vases de fleurs, pots, lumignons
  if (!petite && !t.fosse && t.forme !== "chapelle") {
    const r = alea(t.v * 13 + 1);
    if (r < 0.45) {
      const V = tr(M, [0.3 - 0.6 * (t.v % 2), 0.32, 0.7]);
      cy(L, [0, 0.13, 0], [0.18, 0.26, 0.18], t.v % 3 ? "#5A6A72" : "#8A5A3A", "lisse", undefined, V);
      const fc = ["#D84A4A", "#E8C040", "#F2EEE6", "#B85AA8", "#E88A3A"][t.v % 5];
      for (let i = 0; i < 4; i++) bx(L, [(i - 1.5) * 0.06, 0.36 + (i % 2) * 0.05, 0], [0.09, 0.09, 0.09], fc, "mat", [0, i, 0.3], V);
    } else if (r < 0.6) bx(L, [0.25, 0.42, 1.6], [0.3, 0.2, 0.22], "#6A5A4A", "mat", undefined, M);
  }
  if (avecCloche) {
    const A = repereArceau(t);
    const h = H_CLOCHE(t);
    arceau(L, A, h, petite);
    clocheBronze(L, tr(A, [0, h + 0.1, 0]), 0, petite, ancreDe(t));
  }
}
/** Cyprès : tronc et quatre cônes empilés (cylindres qui rétrécissent). */
function cypres(L: Liste, p: V3, h: number): void {
  cy(L, [p[0], 0.6, p[2]], [0.35, 1.2, 0.35], "#4A3626", "mat");
  const n = 6;
  for (let i = 0; i < n; i++) {
    const k = i / n;
    const d = mel(1.9, 0.4, k) * (h / 9);
    cy(L, [p[0], 1.2 + (h - 1.2) * (k + 0.5 / n), p[2]], [d, (h - 1.2) / n + 0.3, d], i % 2 ? "#26381F" : "#2C4224", "mat", [0, i * 0.7, 0]);
  }
}
/** Arbre d'automne : tronc, branches, grappes de feuilles rousses. */
function arbre(L: Liste, p: V3, s: number, g: number): void {
  cy(L, [p[0], 1.8 * s, p[2]], [0.5 * s, 3.6 * s, 0.5 * s], "#4A382A", "mat");
  for (const [a, h] of [[0.6, 2.8], [2.4, 3.1], [4.2, 3.4]]) bx(L, [p[0] + Math.cos(a + g) * 0.7 * s, h * s, p[2] + Math.sin(a + g) * 0.7 * s], [0.2 * s, 1.6 * s, 0.2 * s], "#4A382A", "mat", [Math.sin(a) * 0.6, 0, Math.cos(a) * 0.6]);
  const cols = ["#B85A2A", "#D88A3A", "#A0442A", "#C87030", "#8A5A2A"];
  for (let i = 0; i < 14; i++) {
    const a = alea(g * 31 + i) * PI * 2;
    const r = (0.6 + alea(g * 17 + i) * 1.6) * s;
    bx(L, [p[0] + Math.cos(a) * r, (3.6 + alea(g * 7 + i) * 2.4) * s, p[2] + Math.sin(a) * r], [1.5 * s, 1.1 * s, 1.5 * s], cols[(i + g) % cols.length], "mat", [alea(i) * 0.5, a, alea(i + 3) * 0.4]);
  }
}
/** Banc (pierre et bois) tourné de `ry` (face +z local). */
function banc(L: Liste, p: V3, ry: number): void {
  const M = tr(null, p, [0, ry, 0]);
  for (const x of [-0.75, 0.75]) bx(L, [x, 0.22, 0], [0.18, 0.44, 0.5], PIERRE_F, "lisse", undefined, M);
  bx(L, [0, 0.5, 0], [1.9, 0.1, 0.56], BOIS, "lisse", undefined, M);
  bx(L, [0, 0.9, -0.26], [1.9, 0.36, 0.08], BOIS, "lisse", [-0.12, 0, 0], M);
}
/** Mur de pierre bas avec chaperon. */
function mur(L: Liste, x0: number, x1: number, z0: number, z1: number, h: number): void {
  bx(L, [(x0 + x1) / 2, h / 2, (z0 + z1) / 2], [Math.max(ENC.ep, x1 - x0), h, Math.max(ENC.ep, z1 - z0)], PIERRE, "mat");
  bx(L, [(x0 + x1) / 2, h + 0.08, (z0 + z1) / 2], [Math.max(ENC.ep, x1 - x0) + 0.16, 0.16, Math.max(ENC.ep, z1 - z0) + 0.16], PIERRE_F, "lisse");
}
/** Maison du village (en bas de la colline). */
function maison(L: Liste, p: V3, l: number, h: number, ry: number, c: string): void {
  const M = tr(null, p, [0, ry, 0]);
  bx(L, [0, h / 2, 0], [l, h, l * 0.8], c, "mat", undefined, M);
  bx(L, [0, h + l * 0.18, 0], [l * 0.6, l * 0.6, l * 0.86], "#7A3E2E", "mat", [0, 0, PI / 4], M);
}

// ================================================================== Le décor fixe
let MEMO: Liste | null = null;
export function decorFixe(): Liste {
  if (MEMO) return MEMO;
  const L = liste();
  const enc: R = [ENC.x0, ENC.x1, ENC.z0, ENC.z1];
  const pits = FOSSES.map(rectFosse);
  // ---------------------------------------------------------------- sol : herbe (couche fine), terre en dessous, gravier des allées, fonds des fosses
  for (const r of decoupe(enc, [...pits, ...ALLEES])) dalle(L, r, -0.25, 0, (Math.round(r[0] + r[2]) & 1) === 0 ? HERBE : HERBE2);
  for (const a of ALLEES) dalle(L, a, -0.25, 0, GRAVIER);
  for (const r of decoupe(enc, pits)) dalle(L, r, -3.2, -0.25, TERRE);
  for (const f of FOSSES) dalle(L, rectFosse(f), -3.2, -f.D, TERRE_F);
  // dehors : le plateau, le chemin qui descend vers le village, les pentes, la vallée
  const dehors: R[] = [
    [-70, 70, -70, ENC.z0],
    [-70, ENC.x0, ENC.z0, ENC.z1],
    [ENC.x1, 70, ENC.z0, ENC.z1],
    [-70, 70, ENC.z1, 34],
  ];
  for (const r of decoupe(dehors[3], [[-1.6, 1.6, ENC.z1, 34]])) dalle(L, r, -3.2, 0, HERBE);
  dalle(L, [-1.6, 1.6, ENC.z1, 34], -3.2, 0, GRAVIER);
  for (const r of dehors.slice(0, 3)) dalle(L, r, -3.2, 0, HERBE);
  // pentes (vers le sud, l'est, l'ouest, le nord) et vallée
  bx(L, [0, -14, 34 + 30], [180, 2, 64], "#5E6A3C", "mat", [0.42, 0, 0]);
  bx(L, [0, -2.5, 64], [3.2, 0.3, 60], "#A89E86", "mat", [0.42, 0, 0]);
  bx(L, [70 + 28, -12, -18], [60, 2, 140], "#5A663A", "mat", [0, 0, -0.42]);
  bx(L, [-70 - 28, -12, -18], [60, 2, 140], "#5A663A", "mat", [0, 0, 0.42]);
  bx(L, [0, -12, -70 - 28], [260, 2, 60], "#56623A", "mat", [-0.42, 0, 0]);
  bx(L, [0, -27, 200], [900, 2, 260], "#4E5A36", "mat");
  // le village en bas (maisons, clocher), les champs
  for (let i = 0; i < 46; i++) {
    const x = -90 + alea(i * 3 + 1) * 180;
    const z = 120 + alea(i * 7 + 2) * 90;
    maison(L, [x, -26, z], 4 + alea(i * 11) * 4, 3 + alea(i * 13) * 3, alea(i * 17) * PI, ["#D8CCB4", "#C8B89A", "#E0D4BE", "#B8A890"][i % 4]);
  }
  bx(L, [12, -20, 150], [3, 12, 3], "#C8BCA4", "mat");
  bx(L, [12, -13.4, 150], [2.2, 2.2, 2.2], "#6A4A3A", "mat", [0, PI / 4, PI / 4]);
  for (let i = 0; i < 14; i++) bx(L, [-200 + i * 32, -25.9, 280 + (i % 3) * 20], [30, 0.4, 18], ["#8A8A4A", "#9A7A3A", "#6A7A3A"][i % 3], "mat", [0, alea(i) * 0.5, 0]);
  // collines au loin (bleutées)
  for (let i = 0; i < 12; i++) {
    const a = -PI * 0.95 + (i / 11) * PI * 1.25;
    const r = 260 + alea(i * 5) * 80;
    const c = i % 2 ? "#4A5A52" : "#566656";
    const w = 150 + alea(i) * 90;
    cy(L, [Math.cos(a) * r, -36, Math.sin(a) * r - 40], [w, 56 + alea(i * 3) * 20, w * 0.7], c, "mat");
    cy(L, [Math.cos(a) * r, -4, Math.sin(a) * r - 40], [w * 0.6, 20 + alea(i * 7) * 14, w * 0.45], c, "mat");
  }
  // ---------------------------------------------------------------- l'enceinte, le portail, le panneau
  mur(L, ENC.x0, -3.6, ENC.z1, ENC.z1, ENC.h);
  mur(L, 3.6, ENC.x1, ENC.z1, ENC.z1, ENC.h);
  mur(L, ENC.x0, ENC.x0, ENC.z0, ENC.z1, ENC.h);
  mur(L, ENC.x1, ENC.x1, ENC.z0, ENC.z1, ENC.h);
  mur(L, ENC.x0, ENC.x1, ENC.z0, ENC.z0, 3.2);
  for (const s of [-1, 1]) {
    bx(L, [s * 3.0, 2.2, ENC.z1], [1.2, 4.4, 1.2], "#958F82", "lisse");
    bx(L, [s * 3.0, 4.5, ENC.z1], [1.45, 0.2, 1.45], PIERRE_F, "lisse");
    cy(L, [s * 3.0, 4.85, ENC.z1], [0.7, 0.5, 0.7], "#958F82", "lisse");
    // vantaux ouverts vers l'intérieur (barreaux, lances)
    const V = tr(null, [s * 2.4, 0, ENC.z1], [0, s * 1.25, 0]);
    for (let i = 0; i < 12; i++) {
      const x = -s * (0.12 + i * 0.19);
      bx(L, [x, 1.4, 0], [0.04, 2.8, 0.04], FER, "metal", undefined, V);
      bx(L, [x, 2.9, 0], [0.07, 0.14, 0.07], FER, "metal", [0, PI / 4, PI / 4], V);
    }
    for (const y of [0.25, 1.4, 2.6]) bx(L, [-s * 1.15, y, 0], [2.3, 0.06, 0.05], FER, "metal", undefined, V);
  }
  // arche de fer et plaque « CIMETIÈRE DU VAL »
  bx(L, [0, 4.8, ENC.z1], [4.8, 0.1, 0.1], FER, "metal");
  for (let i = 0; i < 9; i++) {
    const a = PI * (0.1 + (0.8 * i) / 8);
    bx(L, [Math.cos(a) * -2.2, 4.8 + Math.sin(a) * 1.25, ENC.z1], [0.5, 0.08, 0.08], FER, "metal", [0, 0, a - PI / 2]);
  }
  bx(L, [0, 5.45, ENC.z1], [4.5, 0.86, 0.1], "#1A1816", "lisse");
  pq(L, [0, 5.45, ENC.z1 + 0.11], [4.3, 4.3 / RATIO_ARCHE], texArche(), { rug: 0.5 });
  pq(L, [0, 5.45, ENC.z1 - 0.11], [4.3, 4.3 / RATIO_ARCHE], texArche(), { rug: 0.5, r: [0, PI, 0] });
  // panneau de la règle (dehors, à droite du portail, tourné vers la montée)
  {
    const M = tr(null, [6.2, 0, 22.2], [0, 0.25, 0]);
    for (const x of [-1.6, 1.6]) bx(L, [x, 1.25, -0.1], [0.16, 2.5, 0.16], "#4A3220", "mat", undefined, M);
    bx(L, [0, 1.95, -0.12], [3.7, 1.75, 0.12], "#3A2618", "mat", undefined, M);
    pq(L, [0, 1.95, 0.0], [3.5, 3.5 / RATIO_REGLE], texRegle(), { M, rug: 0.7 });
    bx(L, [0, 2.92, -0.1], [3.9, 0.12, 0.3], "#2A1A10", "mat", undefined, M);
  }
  // ---------------------------------------------------------------- les tombes et leurs cloches (immobiles : sauf celles de l'histoire, dessinées à part)
  const ANIMEES = ["p0", "p1", "m", "veuve", "petite"];
  for (const t of TOMBES) tombe(L, t, !ANIMEES.includes(t.id));
  for (const id of ANIMEES) {
    const t = TOMBES.find((u) => u.id === id)!;
    arceau(L, repereArceau(t), H_CLOCHE(t), id === "petite");
  }
  // ---------------------------------------------------------------- la chapelle
  {
    const xc = 0;
    const zc = (CHAP.z0 + CHAP.z1) / 2;
    const W = CHAP.x1 - CHAP.x0;
    const D = CHAP.z1 - CHAP.z0;
    const C = "#A39A8A";
    // murs (porte arrière : ouverture x ∈ [0,95 ; 2,25], h 2,4)
    bx(L, [xc, CHAP.h / 2, CHAP.z1 - 0.3], [W, CHAP.h, 0.6], C, "mat");
    bx(L, [CHAP.x0 + 0.3, CHAP.h / 2, zc], [0.6, CHAP.h, D], C, "mat");
    bx(L, [CHAP.x1 - 0.3, CHAP.h / 2, zc], [0.6, CHAP.h, D], C, "mat");
    bx(L, [(CHAP.x0 + 0.95) / 2, CHAP.h / 2, CHAP.z0 + 0.3], [0.95 - CHAP.x0, CHAP.h, 0.6], C, "mat");
    bx(L, [(2.25 + CHAP.x1) / 2, CHAP.h / 2, CHAP.z0 + 0.3], [CHAP.x1 - 2.25, CHAP.h, 0.6], C, "mat");
    bx(L, [1.6, (2.4 + CHAP.h) / 2, CHAP.z0 + 0.3], [1.3, CHAP.h - 2.4, 0.6], C, "mat");
    // intérieur sombre (vu par la porte ouverte)
    bx(L, [xc, CHAP.h / 2, zc], [W - 1.2, CHAP.h - 0.1, D - 1.2], "#1C1814", "mat");
    // chaînages d'angle, soubassement
    for (const [x, z] of [[CHAP.x0, CHAP.z0], [CHAP.x1, CHAP.z0], [CHAP.x0, CHAP.z1], [CHAP.x1, CHAP.z1]]) bx(L, [x, CHAP.h / 2, z], [0.85, CHAP.h + 0.1, 0.85], "#8E8676", "lisse");
    bx(L, [xc, 0.25, zc], [W + 0.4, 0.5, D + 0.4], "#7E776A", "lisse");
    // pignons (losanges dont la moitié haute dépasse) et toit d'ardoise
    const s = W / Math.SQRT2;
    bx(L, [xc, CHAP.h, zc], [s, s, D], C, "mat", [0, 0, PI / 4]);
    for (const k of [-1, 1]) bx(L, [xc + k * (W / 4 + 0.12), CHAP.h + W / 4 + 0.12, zc], [W / Math.SQRT2 + 0.7, 0.22, D + 0.8], "#464A54", "lisse", [0, 0, -k * PI / 4]);
    bx(L, [xc, CHAP.h + W / 2 + 0.2, zc], [0.3, 0.3, D + 0.8], "#3A3E46", "lisse");
    // porte de bois (sud), marches, vitrail rond au-dessus
    bx(L, [xc, 1.35, CHAP.z1 + 0.06], [1.7, 2.7, 0.14], "#5A3A22", "lisse");
    bx(L, [xc, 1.35, CHAP.z1 + 0.14], [0.06, 2.6, 0.04], "#3A2414", "lisse");
    for (let i = 0; i < 2; i++) bx(L, [xc, 0.12 + i * 0.12, CHAP.z1 + 0.55 - i * 0.25], [2.6 - i * 0.4, 0.24 + i * 0.24, 0.6], "#8E8676", "lisse");
    cy(L, [xc, 3.85, CHAP.z1 + 0.02], [2.3, 0.1, 2.3], "#7E776A", "lisse", [PI / 2, 0, 0]);
    cy(L, [1.6, 3.65, CHAP.z0 - 0.02], [1.5, 0.1, 1.5], "#7E776A", "lisse", [PI / 2, 0, 0]);
    // clocher (côté sud du toit) : tour, baie, petite cloche, flèche
    const zt = CHAP.z1 - 1.3;
    bx(L, [xc, CHAP.h + 3.2, zt], [1.5, 2.2, 1.5], C, "mat");
    bx(L, [xc, CHAP.h + 3.3, zt + 0.77], [0.7, 1.0, 0.04], "#141210", "mat");
    cy(L, [xc, CHAP.h + 3.2, zt + 0.2], [0.42, 0.42, 0.42], BRONZE, "metal");
    for (let i = 0; i < 4; i++) bx(L, [xc, CHAP.h + 4.5 + i * 0.45, zt], [1.6 - i * 0.38, 0.45, 1.6 - i * 0.38], "#464A54", "lisse", [0, PI / 4, 0]);
    bx(L, [xc, CHAP.h + 6.6, zt], [0.08, 0.7, 0.08], FER, "metal");
    bx(L, [xc, CHAP.h + 6.75, zt], [0.36, 0.08, 0.08], FER, "metal");
    // lierre sur l'angle nord-est de la chapelle
    pq(L, [CHAP.x1 + 0.33, 1.6, CHAP.z0 + 2.0], [3.0, 3.2], texLierre(), { r: [0, PI / 2, 0], alpha: true, rug: 0.9 });
  }
  // ---------------------------------------------------------------- lierre du vieux mur du fond, mousse
  const zl = Z_MUR_N + 0.31;
  for (let x = ENC.x0 + 2; x < ENC.x1 - 1; x += 7.6) pq(L, [x + 3.5, 1.55, zl + (Math.round(x) % 2 ? 0.02 : 0)], [8.0, 3.1], texLierre(), { alpha: true, rug: 0.9 });
  pq(L, [PETITE[0] + 0.6, 1.9, zl + 0.08], [5.5, 2.8], texLierre(), { alpha: true, rug: 0.9 });
  for (let i = 0; i < 40; i++) bx(L, [ENC.x0 + 1 + alea(i * 3) * 46, 3.3 + alea(i * 5) * 0.15, ENC.z0 + (alea(i * 7) - 0.5) * 0.6], [0.6 + alea(i) * 0.8, 0.25, 0.55], i % 2 ? "#2A4A26" : "#355A2E", "mat", [0, alea(i * 9), 0]);
  // ---------------------------------------------------------------- arbres
  for (const p of CYPRES) cypres(L, p, 7.5 + alea(p[0] * 3 + p[2]) * 2.5);
  ARBRES.forEach((p, i) => arbre(L, p, 1.0 + 0.2 * alea(i), i + 1));
  // ---------------------------------------------------------------- bancs, le banc de la veuve, ses bougies et son calendrier
  for (const [x, z, ry] of [[-6.5, 6.4, PI], [6.5, 6.4, PI], [-16, 1.6, 0], [16, 6.4, PI]] as Array<[number, number, number]>) banc(L, [x, 0, z], ry);
  banc(L, BANC_VEUVE, -PI / 2);
  {
    const tv = TOMBE_VEUVE;
    for (let i = 0; i < 7; i++) {
      const h = 0.06 + alea(i * 5) * 0.16;
      cy(L, [tv[0] - 0.35 + (i % 4) * 0.22, 0.32 + h / 2, tv[2] - 0.2 + Math.floor(i / 4) * 0.3], [0.09, h, 0.09], "#F0E6D0", "lisse");
      bx(L, [tv[0] - 0.35 + (i % 4) * 0.22, 0.33, tv[2] - 0.2 + Math.floor(i / 4) * 0.3], [0.16, 0.02, 0.16], "#E8DCC0", "lisse");
    }
    bx(L, [tv[0] + 0.85, 0.6, tv[2] - 0.9], [0.06, 1.2, 0.06], BOIS, "mat");
    bx(L, [tv[0] + 0.85, 1.2, tv[2] - 0.9], [0.06, 0.5, 0.5], "#3A2A1E", "mat");
    pq(L, [tv[0] + 0.89, 1.2, tv[2] - 0.9], [0.44, 0.44], texCalendrier(), { r: [0, PI / 2, 0], rug: 0.9 });
    // dalle de la tombe de la veuve (avec une couronne fanée)
    bx(L, [tv[0], 0.16, tv[2]], [1.2, 0.32, 2.3], "#8E8A80", "lisse");
  }
  // ---------------------------------------------------------------- le coin du fossoyeur : cabane, brouette, pelles, planches, tas de terre
  {
    const M = tr(null, CABANE, [0, 0.4, 0]);
    bx(L, [0, 1.4, 0], [3.2, 2.8, 2.6], "#6A4A2E", "mat", undefined, M);
    for (let i = 0; i < 8; i++) bx(L, [-1.4 + i * 0.4, 1.4, 1.31], [0.04, 2.8, 0.03], "#4A321E", "mat", undefined, M);
    bx(L, [0.4, 1.05, 1.34], [0.9, 2.0, 0.04], "#3A2614", "mat", undefined, M);
    bx(L, [0, 3.0, 0.1], [3.7, 0.16, 3.3], "#3E4248", "lisse", [0.18, 0, 0], M);
    for (const [x, r] of [[1.9, 0.15], [2.15, -0.1], [2.4, 0.2]] as Array<[number, number]>) {
      bx(L, [x, 1.0, 1.0], [0.07, 2.0, 0.07], "#8A6440", "lisse", [0.2, 0, r], M);
      bx(L, [x + 0.05, 0.25, 1.2], [0.34, 0.4, 0.04], "#8E949A", "metal", [0.2, 0, r], M);
    }
    const B = tr(M, [-2.6, 0, 2.2], [0, 0.6, 0]);
    bx(L, [0, 0.62, 0], [0.8, 0.4, 1.2], "#5A6A72", "metal", [0.1, 0, 0], B);
    cy(L, [0, 0.22, 0.7], [0.4, 0.1, 0.4], "#1E1E20", "lisse", [0, 0, PI / 2], B);
    for (const x of [-0.3, 0.3]) bx(L, [x, 0.5, -0.9], [0.06, 0.06, 0.9], BOIS, "mat", [-0.25, 0, 0], B);
    for (let i = 0; i < 5; i++) bx(L, [2.6, 0.08 + i * 0.1, -0.6], [0.4, 0.08, 2.6], "#9A7A52", "mat", [0, 0.05 * i, 0], M);
    for (let i = 0; i < 9; i++) bx(L, [-0.6 + alea(i) * 1.2 + 3.2, 0.25 + alea(i * 3) * 0.3, 2.6 + alea(i * 5) * 1.0], [0.9, 0.6, 0.9], TERRE, "mat", [alea(i * 7), alea(i * 9) * 3, 0], M);
  }
  // ---------------------------------------------------------------- les lanternes posées (verre allumé la nuit : décor vivant)
  for (const p of LANTERNES) {
    const M = tr(null, [p[0], p[1], p[2]]);
    bx(L, [0, -0.3, 0], [0.34, 0.06, 0.34], "#1E1E22", "metal", undefined, M);
    bx(L, [0, 0.3, 0], [0.36, 0.08, 0.36], "#1E1E22", "metal", undefined, M);
    for (const [x, z] of [[-0.15, -0.15], [0.15, -0.15], [-0.15, 0.15], [0.15, 0.15]]) bx(L, [x, 0, z], [0.04, 0.56, 0.04], "#1E1E22", "metal", undefined, M);
    bx(L, [p[0], (p[1] - 0.33) / 2, p[2]], [0.3, Math.max(0.05, p[1] - 0.33), 0.3], "#7E7A72", "lisse");
  }
  // ---------------------------------------------------------------- feuilles mortes au sol, touffes d'herbe
  for (let i = 0; i < 700; i++) {
    const x = ENC.x0 + 0.6 + alea(i * 3 + 1) * (ENC.x1 - ENC.x0 - 1.2);
    const z = ENC.z0 + 0.6 + alea(i * 7 + 2) * (ENC.z1 - ENC.z0 - 1.2);
    if (FOSSES.some((f) => Math.abs(x - f.x) < f.l / 2 + 0.2 && Math.abs(z - f.z) < f.L / 2 + 0.2)) continue;
    const feuille = i % 3 !== 0;
    bx(L, [x, 0.03, z], feuille ? [0.22, 0.04, 0.16] : [0.18, 0.22, 0.18], feuille ? ["#B85A2A", "#D88A3A", "#8A5A2A", "#C87030"][i % 4] : "#5A6A34", "mat", [0, alea(i * 11) * 3, 0]);
  }
  MEMO = L;
  return L;
}

// ================================================================== Le décor vivant
/** Plaque tournée vers la caméra (halo, onde). */
function face(L: Liste, p: V3, s: number, cam: V3, tex: THREE.Texture, brut: number): void {
  const ry = Math.atan2(cam[0] - p[0], cam[2] - p[2]);
  const rx = -Math.atan2(cam[1] - p[1], Math.hypot(cam[0] - p[0], cam[2] - p[2]));
  const b = Math.round(brut * 10) / 10;
  if (b <= 0) return;
  L.p.push({ m: tr(null, p, [rx, ry, 0], [s, s, 1], "YXZ"), tex, brut: b, additif: true });
}
/** Le cercueil fermé (bois clair), sa couronne, sa photo. */
function cercueilObjet(L: Liste, p: V3, ry: number, couronne: boolean, avecPhoto: boolean): void {
  const M = tr(null, p, [0, ry, 0]);
  const BC = "#C9A27A";
  bx(L, [0, -0.06, 0], [0.84, 0.5, 2.2], BC, "lisse", undefined, M);
  bx(L, [0, 0.24, 0], [0.92, 0.12, 2.3], "#D4AE86", "lisse", undefined, M);
  bx(L, [0, 0.33, 0], [0.72, 0.08, 2.0], "#C29A72", "lisse", undefined, M);
  for (const z of [-0.7, 0, 0.7]) for (const s of [-1, 1]) bx(L, [s * 0.46, -0.05, z], [0.06, 0.06, 0.3], "#C8A850", "metal", undefined, M);
  if (couronne) {
    const C = tr(M, [0, 0.4, 0.35]);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * PI * 2;
      bx(L, [Math.cos(a) * 0.3, 0.04, Math.sin(a) * 0.3], [0.16, 0.1, 0.12], "#2E5A2A", "mat", [0, -a, 0], C);
      if (i % 2 === 0) bx(L, [Math.cos(a) * 0.3, 0.1, Math.sin(a) * 0.3], [0.1, 0.1, 0.1], i % 4 === 0 ? "#E8E2D6" : "#C83A4A", "mat", [0, a, 0], C);
    }
  }
  if (avecPhoto) {
    const P = tr(M, [0, 0.62, -0.82], [-0.35, 0, 0]);
    bx(L, [0, 0, -0.03], [0.5, 0.62, 0.04], "#8A6A2A", "lisse", undefined, P);
    pq(L, [0, 0, 0.0], [0.46, 0.46 / RATIO_PHOTO], texPhoto(), { M: P, rug: 0.4 });
    bx(L, [0, -0.2, -0.16], [0.06, 0.42, 0.04], "#6A4A22", "lisse", [0.6, 0, 0], P);
  }
}
/** Tréteaux (deux chevalets de bois) sous le cercueil. */
function treteaux(L: Liste, p: V3): void {
  for (const dz of [-0.75, 0.75]) {
    const M = tr(null, [p[0], 0, p[2] + dz]);
    bx(L, [0, 0.72, 0], [1.0, 0.08, 0.16], BOIS, "lisse", undefined, M);
    for (const s of [-1, 1]) for (const t of [-1, 1]) bx(L, [s * 0.36, 0.36, t * 0.1], [0.06, 0.76, 0.06], BOIS, "lisse", [t * 0.18, 0, s * 0.12], M);
  }
}

const CL_ANIMEES = ["p0", "p1", "m", "veuve", "petite"];
export function decorVivant(d: DonneesC, T: number, cam: V3): Liste {
  const L = liste();
  const e = E(d);
  const per = periode(d, T);
  const nuit = per === "nuit";
  const ab = aube(d, T);
  // ---------------------------------------------------------------- les cinq cloches de l'histoire (balancement, onde dorée, lueur)
  for (const id of CL_ANIMEES) {
    const t = TOMBES.find((u) => u.id === id)!;
    const petite = id === "petite";
    const h = H_CLOCHE(t);
    const A = repereArceau(t);
    const c = cloche(d, T, id);
    clocheBronze(L, tr(A, [0, h + 0.1, 0]), c.a, petite, ancreDe(t));
    if (c.frappe !== null) {
      const piv = arceauDe(t);
      const centre: V3 = [piv[0], h - 0.15, piv[2]];
      for (let k = 0; k < 3; k++) {
        const u = (T - c.frappe + k * 0.45) / 1.35;
        if (u < 0 || u > 1) continue;
        face(L, centre, 0.4 + (petite ? 1.6 : 2.1) * u, cam, texOndeOr(), (nuit ? 0.75 : 0.6) * (1 - u) * Math.max(c.vive, 0));
      }
      face(L, [centre[0], centre[1] - 0.05, centre[2]], petite ? 0.8 : 1.0, cam, texHaloOr(), (nuit ? 0.5 : 0.3) * Math.max(0, c.vive) * (0.7 + 0.3 * Math.cos(T * 9)));
    }
  }
  // ---------------------------------------------------------------- la terre des fosses
  for (const f of FOSSES) {
    const s = fosse(d, T, f.id);
    const r = rectFosse(f);
    // le fond qui remonte (et le monticule quand la fosse est pleine)
    const top = -f.D + s.fill * (f.D + 0.22);
    if (top > -f.D + 0.02) dalle(L, r, -f.D, top, s.fill > 0.97 ? "#5A3E28" : TERRE);
    if (s.fill > 0.97) {
      bx(L, [f.x, 0.26, f.z], [f.l - 0.2, 0.12, f.L - 0.3], "#5E422C", "mat");
      bx(L, [f.x, 0.34, f.z], [f.l - 0.5, 0.08, f.L - 0.7], "#634630", "mat");
    }
    // le tas de terre à côté (il diminue quand la fosse se remplit)
    const tp = tasDe(f);
    const k = s.tas;
    if (k > 0.05)
      for (let i = 0; i < 7; i++) {
        const a = alea(i * 5 + f.x) * PI * 2;
        const rr = (0.2 + alea(i * 7) * 0.4) * k;
        bx(L, [tp[0] + Math.cos(a) * rr * 0.8, 0.22 * k + (i % 3) * 0.12 * k, tp[2] + Math.sin(a) * rr * 1.6], [0.9 * k + 0.1, 0.5 * k, 1.4 * k + 0.2], i % 2 ? TERRE : "#5A3E28", "mat", [alea(i) * 0.3, a, 0]);
      }
    // les planches au bord de la fosse ouverte
    if (s.fill < 0.5 && f.id !== "m") for (const dz of [-0.9, 0.9]) bx(L, [f.x, 0.04, f.z + dz], [f.l + 1.0, 0.08, 0.26], "#8A6A46", "mat");
    for (const b of s.blocs) bx(L, b.p, [b.s, b.s * 0.8, b.s], TERRE, "mat", [b.r, b.r * 0.7, 0]);
    if (s.bouffee > 0.02)
      for (let i = 0; i < 6; i++) {
        const u = T - Math.floor(T) + i * 0.17;
        face(L, [f.x + (alea(i * 3) - 0.5) * 1.6, 0.6 + 0.5 * (u % 1), f.z + (alea(i * 5) - 0.5) * 2.4], 1.6 + i * 0.2, cam, texPoussiere(), 0.9 * s.bouffee);
      }
  }
  // poutres et sangles de l'enterrement (S3, avant le refus)
  if (T >= cut(d, 2, 0) && T < e.terre3) {
    const m = FOSSES.find((u) => u.id === "m")!;
    for (const dz of [-0.75, 0.75]) bx(L, [m.x, 0.06, m.z + dz], [m.l + 1.3, 0.12, 0.2], "#8A6A46", "mat");
  }
  // ---------------------------------------------------------------- le cercueil, les tréteaux, la photo, les fleurs
  if (T >= cut(d, 2, 0)) treteaux(L, TRETEAUX);
  const cc = cercueil(d, T);
  if (cc) {
    cercueilObjet(L, cc.p, cc.ry, cc.couronne, cc.photo);
    if (cc.sangles) {
      const m = FOSSES.find((u) => u.id === "m")!;
      for (const dz of [-0.6, 0.6])
        for (const s of [-1, 1]) segment(L, [cc.p[0] + s * 0.43, cc.p[1] - 0.3, cc.p[2] + dz], [m.x + s * (m.l / 2 + 0.6), 0.12, m.z + dz], 0.05, "#C8B890", "mat");
    }
    if (cc.ondule > 0.02) {
      // la terre qui se referme doucement : un anneau de terre meuble qui gonfle puis retombe
      const m = FOSSES.find((u) => u.id === "m")!;
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * PI * 2;
        bx(L, [m.x + Math.cos(a) * 0.7, 0.32 + 0.16 * cc.ondule * (0.6 + 0.4 * Math.sin(T * 3 + i)), m.z + Math.sin(a) * 1.35], [0.6, 0.22, 0.7], "#5E422C", "mat", [0, a, 0]);
      }
    }
  }
  const ph = photo(d, T);
  if (ph && (T < cut(d, 3, 0) || T >= cut(d, 7, 0))) {
    const M = tr(null, [CHEVALET[0], 0, CHEVALET[2]], [0, ph.ry, 0]);
    for (const s of [-1, 1]) bx(L, [s * 0.3, 0.7, 0], [0.05, 1.45, 0.05], BOIS, "lisse", [0.08, 0, s * 0.1], M);
    bx(L, [0, 0.62, -0.32], [0.05, 1.3, 0.05], BOIS, "lisse", [-0.25, 0, 0], M);
    bx(L, [0, 0.92, 0.05], [0.7, 0.05, 0.12], BOIS, "lisse", undefined, M);
    const P = tr(M, [0, 1.28, 0.02], [ph.rx, 0, 0]);
    bx(L, [0, 0, -0.03], [0.56, 0.7, 0.04], "#8A6A2A", "lisse", undefined, P);
    pq(L, [0, 0, 0.0], [0.52, 0.52 / RATIO_PHOTO], texPhoto(), { M: P, rug: 0.4 });
  }
  for (const fl of [...fleursS3(d, T), ...fleursS8(d, T)]) fleur(L, tr(null, fl.p, fl.r), fl.c, 1.2);
  // ---------------------------------------------------------------- la porte arrière de la chapelle (le fossoyeur sort), le vitrail
  {
    const k = porteChapelle(d, T);
    const M = tr(null, [2.25, 0, CHAP.z0 - 0.05], [0, -1.7 * k, 0]);
    bx(L, [-0.65, 1.2, -0.05], [1.3, 2.4, 0.1], "#5A3A22", "lisse", undefined, M);
    bx(L, [-1.15, 1.2, -0.12], [0.08, 0.08, 0.06], "#2A2A2A", "metal", undefined, M);
    if (k > 0.05) bx(L, [1.6, 1.2, CHAP.z0 + 0.62], [1.2, 2.3, 0.04], "#E8A060", "lum", undefined, null, Math.round(0.7 * k * 10) / 10);
  }
  const vit = nuit ? 1.9 : per === "soir" ? 0.6 + soir(d, T) : 0.35 + 0.4 * (1 - ab);
  pq(L, [0, 3.85, CHAP.z1 + 0.1], [2.1, 2.1], texVitrail(), { lum: Math.round(vit * 10) / 10, alpha: true });
  pq(L, [1.6, 3.65, CHAP.z0 - 0.1], [1.35, 1.35], texVitrail(), { lum: Math.round(vit * 10) / 10, alpha: true, r: [0, PI, 0] });
  if (nuit) {
    face(L, [0, 3.85, CHAP.z1 + 0.6], 4.2, cam, texHaloOr(), 0.35);
    face(L, [1.6, 3.65, CHAP.z0 - 0.6], 3.0, cam, texHaloOr(), 0.3);
  }
  // ---------------------------------------------------------------- lanternes des tombes, bougies de la veuve
  for (const p of LANTERNES) {
    if (nuit || per === "soir") {
      bx(L, p, [0.26, 0.5, 0.26], "#FFC870", "lum", undefined, null, nuit ? 2.6 : 1.2);
      face(L, p, 1.2, cam, texHaloOr(), nuit ? 0.35 : 0.15);
    } else bx(L, p, [0.26, 0.5, 0.26], "#8A8070", "lisse");
  }
  if (per === "jour") {
    const tv = TOMBE_VEUVE;
    for (let i = 0; i < 7; i += 2) {
      const h = 0.06 + alea(i * 5) * 0.16;
      const q: V3 = [tv[0] - 0.35 + (i % 4) * 0.22, 0.36 + h + 0.03 * Math.sin(T * 13 + i), tv[2] - 0.2 + Math.floor(i / 4) * 0.3];
      bx(L, q, [0.04, 0.08, 0.04], "#FFD080", "lum", undefined, null, 2.2);
    }
  }
  // ---------------------------------------------------------------- les fenêtres du village (soir, nuit, aube)
  const vil = nuit ? 2.2 : per === "soir" ? 1.6 * soir(d, T) : per === "aube" ? 1.2 * (1 - ab) : 0;
  if (vil > 0.05)
    for (let i = 0; i < 46; i += 1) {
      if (alea(i * 23) < 0.35) continue;
      const x = -90 + alea(i * 3 + 1) * 180;
      const z = 120 + alea(i * 7 + 2) * 90;
      bx(L, [x, -24.6, z - 2.2], [1.0, 0.9, 0.2], "#FFC070", "lum", undefined, null, Math.round(vil * 10) / 10);
    }
  // ---------------------------------------------------------------- brume basse (nuit) qui se lève à l'aube ; un voile léger au soir
  const brume = nuit ? 0.4 : per === "aube" ? 0.4 * (1 - ab) : per === "soir" ? 0.2 * soir(d, T) : 0;
  if (brume > 0.03) {
    const y0 = nuit ? 0.3 : 0.3 + 0.4 * ab;
    const cx = Math.round(cam[0] / 12) * 12;
    const cz = Math.round(cam[2] / 12) * 12;
    for (let i = -3; i <= 3; i++)
      for (let j = -4; j <= 2; j++) {
        const x = cx + i * 12 + 6 * Math.sin(T * 0.05 + j);
        const z = cz + j * 12 + 3 * Math.sin(T * 0.04 + i);
        for (const [dy, o] of [[0, 1], [0.55, 0.6]] as Array<[number, number]>)
          pq(L, [x, y0 + dy + 0.12 * ((i + j + 9) % 3), z], [19, 19], texBrume(), { r: [-PI / 2, 0, (i * 0.7 + j) % 3], brut: nuit ? 0.3 : 0.6, opac: Math.round(brume * o * 10) / 10 });
      }
  }
  // ---------------------------------------------------------------- feuilles mortes qui tombent (jour, soir, aube)
  if (!nuit) {
    const cx = cam[0];
    const cz = cam[2];
    for (let i = 0; i < 46; i++) {
      const per_ = 5 + alea(i * 3) * 4;
      const u = ((T + alea(i * 5) * per_) % per_) / per_;
      const x = cx + (alea(i * 7) - 0.5) * 26 + Math.sin(T * 0.9 + i) * 0.8 + u * 2.5;
      const z = cz + (alea(i * 11) - 0.5) * 26 - 8;
      const y = mel(9 + alea(i) * 3, 0.1, u);
      bx(L, [x, y, z], [0.24, 0.03, 0.17], ["#C8642A", "#E09A3A", "#A0442A", "#D07A30"][i % 4], "mat", [T * 2 + i, T * 1.3 + i, T * 1.7]);
    }
  }
  return L;
}

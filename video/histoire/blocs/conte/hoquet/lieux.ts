/** « Hoquet » — la salle à manger de mamie un dimanche : longue table à nappe brodée qui file vers la caméra, buffet, télé sur la mire, canapé à fleurs, lustre,
 * enseignes de la maison (« FINIS TON ASSIETTE », « SAUCE ILLIMITÉE », « PAS TOUCHER ! », « DESSERT : PEUT-ÊTRE »), dehors flou et nuages. */
import { PI, alea, borne, k01, lisse, mel, pt, tr, type M4, type V3 } from "../fleurs/poses";
import { cadre, canape, chaise, commode, fenetre, lampadaireSalon, mur, nuance, pileLivres, plante, porte, radiateur, repere, sol, table, tapis } from "../atelier/decors";
import { bx, cy, liste, pq, sp, tube, type ListeO } from "../atelier/dessin";
import { ECLAIRAGES, type Eclairage, type Lampe } from "../atelier/Scene";
import { E, H, LUSTRE, MAMIE_S, NOE0, NOE_S, PAPI_S, PIECE, PLAFOND, RY_PAPI, S_ADU, S_NOE, S_ZOE, TABLE, TONTON_S, VIDE_S, ZOE_S, modeMonde, tMonde, type Donnees } from "./histoire";
import { texCadran, texCanevas, texDehors, texDessert, texFleuri, texMire, texNappe, texNuage, texPapier, texPasTouche, texPhoto, texSieste } from "./toile";

const MUR = "#78C2B4", CREME = "#F2E2C4", BOIS = "#8A4E2C", ZM = PIECE.z0 + 0.16;
export const HORLOGE: V3 = [-0.12, 3.78, PIECE.z0 + 0.2];
/** fenêtres : [centre, lacet, largeur, hauteur] ; la grande est au fond, l'autre à gauche, derrière la place de mamie */
export const FEN: Array<[V3, number, number, number]> = [[[1.95, 3.0, PIECE.z0 + 0.06], 0, 2.6, 2.3], [[-4.54, 2.75, 0.5], PI / 2, 2.4, 2.1]];
export const TELE: V3 = [-3.45, 0, -4.35];
const TELE_RY = 0.62;
export const CANAPE: V3 = [-3.72, 0, 5.9];
export const H_CAN = 0.46;
const tapisse = (L: ListeO, c: V3, ry: number, l: number, h: number) => pq(L, c, [l, h], texPapier([Math.round((l / 0.95) * 100) / 100, Math.round((h / 0.95) * 100) / 100]), { r: [0, ry, 0], rug: 0.92 });

function buffet(L: ListeO): void {
  const M = repere([-1.35, 0, PIECE.z0 + 0.56]); bx(L, [0, 0.68, 0], [2.9, 1.36, 0.72], BOIS, "bois", undefined, M, undefined, "buffet"); bx(L, [0, 1.39, 0], [3.05, 0.1, 0.82], nuance(BOIS, 1.2), "bois", undefined, M, undefined, "buffet"); bx(L, [0, 0.07, 0], [2.96, 0.14, 0.76], nuance(BOIS, 0.7), "bois", undefined, M, undefined, false);
  for (const x of [-1.05, -0.35, 0.35, 1.05]) { bx(L, [x, 0.62, 0.37], [0.62, 0.86, 0.05], nuance(BOIS, 1.12), "bois", undefined, M, undefined, false); bx(L, [x, 0.62, 0.4], [0.42, 0.62, 0.03], nuance(BOIS, 0.9), "bois", undefined, M, undefined, false); sp(L, [x + 0.22, 0.66, 0.43], [0.08, 0.08, 0.08], "#E8C050", "metal", undefined, M); bx(L, [x, 1.2, 0.37], [0.62, 0.18, 0.05], nuance(BOIS, 1.12), "bois", undefined, M, undefined, false); }
  bx(L, [0, 1.45, 0.05], [1.5, 0.02, 0.6], "#F2E6D0", "tissu", undefined, M, undefined, false); sp(L, [0, 1.66, 0], [0.62, 0.42, 0.5], "#F4EEE2", "lisse", undefined, M); sp(L, [0, 1.86, 0], [0.4, 0.18, 0.36], "#5A86C0", "lisse", undefined, M); sp(L, [0, 1.98, 0], [0.09, 0.09, 0.09], "#5A86C0", "lisse", undefined, M);
  for (const x of [-1.15, 1.12]) { cy(L, [x, 1.76, -0.2], [0.58, 0.04, 0.58], "#F4EEE2", "lisse", [PI / 2 - 0.16, 0, 0], M, undefined, false); cy(L, [x, 1.76, -0.175], [0.4, 0.04, 0.4], "#5A86C0", "lisse", [PI / 2 - 0.16, 0, 0], M, undefined, false); cy(L, [x, 1.76, -0.165], [0.3, 0.04, 0.3], "#F4EEE2", "lisse", [PI / 2 - 0.16, 0, 0], M, undefined, false); }
  bx(L, [0.62, 1.6, 0.02], [0.34, 0.3, 0.3], "#D8384A", "tole", [0, 0.2, 0], M, undefined, false); bx(L, [0.62, 1.77, 0.02], [0.36, 0.06, 0.32], "#F2C24A", "tole", [0, 0.2, 0], M, undefined, false);
}
const de = (M: M4, a: V3): V3 => pt(M, a);
function tele(L: ListeO): void {
  const M = repere(TELE, TELE_RY); commode(L, M, [1.7, 0.95, 0.76], "#9A5E34", 2); bx(L, [0, 1.55, 0], [1.52, 1.16, 0.72], "#6A3E24", "bois", undefined, M, undefined, "tele"); bx(L, [-0.14, 1.57, 0.35], [1.16, 0.96, 0.06], "#22202A", "lisse", undefined, M, undefined, false);
  for (let i = 0; i < 3; i++) cy(L, [0.61, 1.8 - i * 0.2, 0.38], [0.13, 0.06, 0.13], "#D8D0C0", "metal", [PI / 2, 0, 0], M, undefined, false); for (const s of [-1, 1]) tube(L, de(M, [0, 2.13, 0]), de(M, [s * 0.5, 2.85, -0.1]), 0.05, "#C8CCD4", "metal"); sp(L, [0, 2.15, 0], [0.26, 0.12, 0.26], "#22202A", "lisse", undefined, M);
  pq(L, [-0.42, 2.36, 0.375], [0.62, 0.62], texPasTouche(), { M, r: [0.02, 0, 0.07], rug: 0.9 }); bx(L, [-0.42, 2.36, 0.352], [0.6, 0.6, 0.03], "#E8C83A", "papier", [0.02, 0, 0.07], M, undefined, false);
}
/** Écran de la télé : la mire, dont les parasites descendent à l'heure du monde. */
export function mire(L: ListeO, m: number): void { const k = ((Math.floor(m * 9) % 8) + 8) % 8; pq(L, [-0.14, 1.57, 0.385], [1.08, 0.88], texMire(k), { M: repere(TELE, TELE_RY), brut: 0.9 }); }
function dresse(L: ListeO): void {
  const M = repere([0, 0, (TABLE.z0 + TABLE.z1) / 2]), l = TABLE.z1 - TABLE.z0, x = TABLE.x; table(L, M, [2 * x, TABLE.y - 0.01, l], "#9A6236");
  bx(L, [0, TABLE.y - 0.022, 0], [2 * x + 0.1, 0.052, l + 0.1], "#EBDCC0", "tissu", undefined, M, undefined, false); pq(L, [0, TABLE.y + 0.0055, 0], [2 * x + 0.08, l + 0.08], texNappe([3, 5.8]), { M, r: [-PI / 2, 0, 0], rug: 0.95 });
  for (const s of [-1, 1]) { bx(L, [s * (x + 0.024), TABLE.y - 0.25, 0], [0.052, 0.5, l + 0.1], "#EBDCC0", "tissu", undefined, M, undefined, false); pq(L, [s * (x + 0.053), TABLE.y - 0.25, 0], [l + 0.08, 0.5], texNappe([9, 1], true), { M, r: [0, (s * PI) / 2, 0], rug: 0.95 }); bx(L, [0, TABLE.y - 0.25, s * (l / 2 + 0.024)], [2 * x + 0.1, 0.5, 0.052], "#EBDCC0", "tissu", undefined, M, undefined, false); pq(L, [0, TABLE.y - 0.25, s * (l / 2 + 0.053)], [2 * x + 0.08, 0.5], texNappe([4.6, 1], true), { M, r: [0, s < 0 ? PI : 0, 0], rug: 0.95 }); }
  // le petit chevalet de papi, au bout de la table
  { const N = tr(null, [-0.36, TABLE.y + 0.29, 3.12], [-0.16, 0.03, 0]); bx(L, [0, 0, 0], [0.92, 0.57, 0.05], "#C8902E", "bois", undefined, N, undefined, false); pq(L, [0, 0, 0.028], [0.86, 0.516], texSieste(), { M: N, rug: 0.85 }); for (const s of [-1, 1]) bx(L, [s * 0.3, -0.05, -0.12], [0.06, 0.5, 0.05], "#8A4E2C", "bois", [0.42, 0, 0], N, undefined, false); }
  // baguette, carafe, sel et poivre, couverts, serviettes, bouquet
  const Y = TABLE.y; bx(L, [0.5, Y + 0.03, 2.05], [0.42, 0.05, 1.0], "#A8703E", "bois", [0, 0.25, 0], null, undefined, false); cy(L, [0.5, Y + 0.13, 2.05], [0.2, 0.92, 0.17], "#D89A4A", "mat", [PI / 2, 0, -0.25], null, undefined, false); for (let i = 0; i < 4; i++) bx(L, [0.5 + (i - 1.5) * 0.055, Y + 0.215, 2.05 + (i - 1.5) * 0.21], [0.15, 0.02, 0.05], "#F2CE8E", "mat", [0, 0.75, 0], null, undefined, false);
  cy(L, [-0.36, Y + 0.24, 2.05], [0.27, 0.48, 0.27], "#D8F0F8", "verre", undefined, null, undefined, false); cy(L, [-0.36, Y + 0.16, 2.05], [0.24, 0.3, 0.24], "#A8E0F4", "lisse", undefined, null, undefined, false); for (const [q, c] of [[0.3, "#F4EEE2"], [0.42, "#3A3440"]] as Array<[number, string]>) cy(L, [-0.2 + q * 0.5, Y + 0.08, 1.12], [0.09, 0.16, 0.09], c, "lisse", undefined, null, undefined, false);
  for (const [p, ry] of [[NOE0, 0], [MAMIE_S, PI / 2], [NOE_S, PI / 2], [PAPI_S, PI / 2], [ZOE_S, -PI / 2], [VIDE_S, -PI / 2]] as Array<[V3, number]>) { const N = tr(null, [p[0], Y, p[2]], [0, ry, 0]); const z = ry ? 0.79 : 1.03; for (const s of [-1, 1]) { bx(L, [s * 0.41, 0.016, z], [0.045, 0.02, 0.36], "#C8D0DC", "metal", undefined, N, undefined, false); bx(L, [s * 0.41, 0.018, z + (s > 0 ? 0.14 : 0.16)], [s > 0 ? 0.06 : 0.11, 0.022, 0.14], "#DCE2EA", "metal", undefined, N, undefined, false); } bx(L, [-0.56, 0.02, z], [0.18, 0.03, 0.3], "#D8384A", "tissu", undefined, N, undefined, false); }
  cy(L, [-0.02, Y + 0.13, 2.75], [0.24, 0.26, 0.24], "#5A86C0", "lisse", undefined, null, undefined, false); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.14 + 0.05 * alea(i), q: V3 = [-0.02 + Math.sin(a) * r, Y + 0.44 + 0.1 * alea(i * 3), 2.75 + Math.cos(a) * r]; tube(L, [-0.02, Y + 0.22, 2.75], q, 0.03, "#4E8A4E", "herbe"); sp(L, q, [0.15, 0.13, 0.15], ["#F49A3A", "#FFF0DA", "#E8506A"][i % 3], "mat"); sp(L, [q[0], q[1] + 0.05, q[2]], [0.06, 0.05, 0.06], "#FFD84A", "mat"); }
}
function salle(): ListeO {
  const L = liste(), { x: X, z0, z1 } = PIECE, zc = (z0 + z1) / 2, lz = z1 - z0;
  sol(L, 0, zc, 2 * X + 0.4, lz + 0.4, "#B07A48"); tapis(L, [0, 0, 1.1], [5.6, 5.9], "#8E2E46", "#F0D8B0"); tapis(L, [0.35, 0, 7.0], [3.9, 3.1], "#2E6E8E", "#F0D8B0"); tapis(L, [0.3, 0, -5.4], [5.0, 3.0], "#C8742E", "#F0D8B0");
  const S = { h: 1.15, c: CREME, k: "bois" as const }, o = { c: MUR, soubassement: S, corniche: CREME, plinthe: "#D8C49C" }, [fx, , fl, fh] = FEN[0], [gx, , gl, gh] = FEN[1];
  mur(L, [-X, z0], [X, z0], PLAFOND, { ...o, ouv: [{ d: fx[0] + X - fl / 2, l: fl, h: fh, y: fx[1] - fh / 2 }] }); mur(L, [-X, z1], [-X, z0], PLAFOND, { ...o, ouv: [{ d: z1 - gx[2] - gl / 2, l: gl, h: gh, y: gx[1] - gh / 2 }] }); mur(L, [X, z0], [X, z1], PLAFOND, o); mur(L, [X, z1], [-X, z1], PLAFOND, o);
  const h1 = PLAFOND - 1.2, ym = 1.2 + h1 / 2, a = fx[0] - fl / 2, b = fx[0] + fl / 2, ht = fx[1] + fh / 2, bs = fx[1] - fh / 2;
  tapisse(L, [(-X + a) / 2, ym, ZM], 0, a + X, h1); tapisse(L, [(b + X) / 2, ym, ZM], 0, X - b, h1); tapisse(L, [fx[0], (ht + PLAFOND) / 2, ZM], 0, fl, PLAFOND - ht); tapisse(L, [fx[0], (bs + 1.2) / 2, ZM], 0, fl, bs - 1.2);
  const zf = gx[2], g2 = gx[1] + gh / 2, g1 = gx[1] - gh / 2, xg = -X + 0.158; tapisse(L, [xg, ym, (z0 + zf - gl / 2) / 2], PI / 2, zf - gl / 2 - z0, h1); tapisse(L, [xg, ym, (zf + gl / 2 + z1) / 2], PI / 2, z1 - zf - gl / 2, h1); tapisse(L, [xg, (g2 + PLAFOND) / 2, zf], PI / 2, gl, PLAFOND - g2); tapisse(L, [xg, (g1 + 1.2) / 2, zf], PI / 2, gl, g1 - 1.2);
  tapisse(L, [X - 0.158, ym, zc], -PI / 2, lz, h1); tapisse(L, [0, ym, z1 - 0.158], PI, 2 * X, h1);
  bx(L, [0, PLAFOND + 0.07, zc], [2 * X + 0.4, 0.14, lz + 0.4], "#F4E8D2", "sans", undefined, null, undefined, "plafond"); for (const z of [-5.9, -2.6, 4.4, 7.8]) for (const x of [-1, 1]) bx(L, [x * X / 2, PLAFOND - 0.09, z], [X, 0.2, 0.26], "#A8703E", "sans", undefined, null, undefined, false);
  for (const [p, ry, l, h] of FEN) fenetre(L, p, ry, l, h, { c: "#FFF6E8", dehors: "#CFE8FF", lum: 0.9, rideau: "#E8A03A" });
  buffet(L); tele(L); dresse(L);
  // enseignes : le canevas brodé et l'ardoise du dessert
  { const M = tr(null, [-1.55, 3.55, ZM + 0.03], [0, 0, 0.025]); bx(L, [0, 0, 0], [1.94, 1.28, 0.07], "#C8902E", "bois", undefined, M, undefined, false); pq(L, [0, 0, 0.038], [1.76, 1.1], texCanevas(), { M, rug: 0.95 }); }
  { const M = tr(null, [3.98, 3.05, -5.2], [0, -PI / 2 + 0.62, -0.03]); bx(L, [0, 0, 0], [1.12, 1.3, 0.07], "#A8703E", "bois", undefined, M, undefined, false); pq(L, [0, 0, 0.038], [0.98, 1.14], texDessert(), { M, rug: 0.95 }); }
  // horloge
  cy(L, [HORLOGE[0], HORLOGE[1], HORLOGE[2]], [1.12, 0.12, 1.12], "#C8506A", "lisse", [PI / 2, 0, 0], null, undefined, false); pq(L, [HORLOGE[0], HORLOGE[1], HORLOGE[2] + 0.066], [1.0, 1.0], texCadran(), { alpha: true, rug: 0.5 });
  // chaises
  chaise(L, repere(NOE0), S_NOE, "#A8683A", "bois", "#F2B63A"); for (const [p, h, c, ry] of [[MAMIE_S, S_ADU, "#E8508A", PI / 2], [NOE_S, S_NOE, "#F2B63A", PI / 2], [PAPI_S, S_ADU, "#4E8A5A", RY_PAPI], [TONTON_S, S_ADU, "#17A5B8", -PI / 2], [ZOE_S, S_ZOE, "#FFD23E", -PI / 2], [VIDE_S, S_ADU, "#E8508A", -PI / 2]] as Array<[V3, number, string, number]>) chaise(L, repere(p, ry), h, "#A8683A", "bois", c);
  // mur de gauche : photos, canapé à fleurs, guéridon ; deux lampadaires allumés
  [[-1.55, 3.0, 1], [-2.45, 2.85, 2], [2.6, 3.1, 3], [4.6, 3.3, 0], [6.1, 3.15, 5], [7.5, 3.3, 6]].forEach(([z, y, g]) => cadre(L, [-X + 0.18, y, z], PI / 2, [0.6, 0.74], texPhoto(g), ["#C8902E", "#8A4E2C", "#F2E2C4"][g % 3], 0.03 * (alea(g) - 0.5)));
  { const M = repere(CANAPE, PI / 2); canape(L, M, 3.5, "#E88A9C", H_CAN, ["#F2B63A", "#3E8AA8"]); pq(L, [0, H_CAN + 0.5, -0.39], [2.7, 0.94], texFleuri([2.7, 0.94]), { M, r: [-0.14, 0, 0], rug: 0.95 }); pq(L, [0, H_CAN + 0.022, 0.1], [2.7, 1.16], texFleuri([2.7, 1.16]), { M, r: [-PI / 2, 0, 0], rug: 0.95 }); pq(L, [0, H_CAN / 2 - 0.02, 0.685], [2.95, H_CAN - 0.16], texFleuri([2.95, 0.3]), { M, rug: 0.95 }); }
  cy(L, [-3.6, 0.78, 8.3], [0.9, 0.08, 0.9], "#9A5E34", "bois", undefined, null, undefined, "gueridon"); cy(L, [-3.6, 0.38, 8.3], [0.14, 0.76, 0.14], "#9A5E34", "bois", undefined, null, undefined, "gueridon"); pileLivres(L, [-3.6, 0.82, 8.3], 3, 2);
  lampadaireSalon(L, [-3.95, 0, -2.6], 1, "#FFD9A0"); lampadaireSalon(L, [3.95, 0, -7.4], 1, "#FFD9A0");
  // mur de droite : porte, commode, radiateur, photos, plantes
  porte(L, [X - 0.16, 0, 6.3], -PI / 2, 0, { c: "#C8743A", l: 1.5 }); commode(L, repere([X - 0.62, 0, 1.4], -PI / 2), [2.0, 1.15, 0.7], "#3E8AA8"); plante(L, [X - 0.62, 1.17, 1.9], 0.9, 0, "#F2B63A", 2); pileLivres(L, [X - 0.62, 1.2, 0.9], 4, 6); radiateur(L, repere([X - 0.32, 0, -1.6], -PI / 2), 1.7, 0.95);
  [[1.4, 3.05, 4], [0.3, 3.2, 7], [-1.6, 3.1, 8], [3.2, 3.15, 9]].forEach(([z, y, g]) => cadre(L, [X - 0.18, y, z], -PI / 2, [0.62, 0.78], texPhoto(g), ["#8A4E2C", "#C8902E", "#F2E2C4"][g % 3], 0.03 * (alea(g) - 0.5))); plante(L, [3.85, 0, -3.4], 1.7, 0, "#C86A3E", 5); plante(L, [-3.9, 0, -7.6], 1.9, 0, "#C86A3E", 7);
  return L;
}
let memo: ListeO | null = null;
export const decor = (_ou: string): ListeO => (memo ??= salle());

// ------------------------------------------------------------------ Ce qui suit l'heure du monde
/** 0 = plein midi, 1 = soleil couchant. */
export const soir = (m: number): number => lisse(borne((m - 13.4) / 12.6));
const hx = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const melC = (a: string, b: string, k: number): string => { const A = hx(a), B = hx(b), q = Math.round(borne(k) * 40) / 40; return `#${A.map((v, i) => Math.round(mel(v, B[i], q)).toString(16).padStart(2, "0")).join("")}`; };
/** Dehors flou, nuages qui dérivent et soleil qui passe : tout à l'heure du monde (en une seconde pendant l'avance rapide). */
export function ciels(L: ListeO, m: number): void {
  const s = soir(m), q = Math.round(s * 20) / 20;
  for (const [p, ry, l, h] of FEN) {
    const M = tr(null, p, [0, ry, 0]); if (q < 1) pq(L, [0, 0, -0.078], [l, h], texDehors(0), { M, brut: 1.0 }); if (q > 0) pq(L, [0, 0, -0.074], [l, h], texDehors(1), { M, brut: 0.95, alpha: true, opac: q });
    for (let i = 0; i < 4; i++) { const u = (alea(i * 7 + ry) + m * 0.012 + (m > 13.4 ? borne((m - 13.4) / 13.6) * 1.7 : 0)) % 1, x = mel(-l / 2 - 0.5, l / 2 + 0.5, u); pq(L, [x, h * (0.06 + 0.32 * alea(i * 3 + ry)), -0.07 + 0.002 * i], [1.1 + 0.5 * alea(i), 0.5 + 0.2 * alea(i)], texNuage(i % 3, s > 0.55 ? 1 : 0), { M, brut: 1.0, alpha: true, opac: 0.9 }); }
  }
  const u = borne((m - 14.5) / 9.5); if (u > 0 && u < 1) { const M = tr(null, FEN[0][0]); sp(L, [mel(-1.05, 1.05, u), -0.35 + 1.15 * Math.sin(PI * u), -0.055], [0.5, 0.5, 0.03], melC("#FFFBE0", "#FF7A3A", u), "lum", undefined, M, 1.5); }
  if (s > 0.8) { const M = tr(null, FEN[1][0], [0, PI / 2, 0]); sp(L, [0.62, mel(0.5, -0.3, (s - 0.8) / 0.2), -0.055], [0.5, 0.5, 0.03], "#FF8E4E", "lum", undefined, M, 1.35); }
}
/** Heure de l'horloge murale : elle avance avec le monde, s'affole en avance rapide, s'arrête en pause. */
export function aiguilles(L: ListeO, m: number): void {
  const h = m < 13.4 ? 12.75 + m / 3600 : mel(12.753, 17.2, borne((m - 13.4) / 13.6)) + Math.max(0, m - 27) / 3600, [x, y, z] = HORLOGE;
  const A = (a: number, l: number, e: number, c: string, dz: number) => bx(L, [x + Math.sin(a) * l * 0.38, y + Math.cos(a) * l * 0.38, z + dz], [e, l, 0.02], c, "lisse", [0, 0, -a], null, undefined, false);
  A(((h % 12) * PI) / 6, 0.3, 0.06, "#3A2A36", 0.085); A((h % 1) * 2 * PI, 0.44, 0.045, "#3A2A36", 0.1); A((Math.floor(m) + lisse(borne((m % 1) / 0.12)) - 1) * (PI / 30), 0.46, 0.025, "#D8384A", 0.115); cy(L, [x, y, z + 0.12], [0.07, 0.03, 0.07], "#D8384A", "lisse", [PI / 2, 0, 0], null, undefined, false);
}
/** Balancement du lustre (rad), à l'heure du monde. */
export function balance(d: Donnees, m: number): number {
  const e = E(d), coup = (t0: number, a: number, f = 4.2) => (m > t0 ? a * Math.exp(-(m - t0) / 1.8) * Math.sin((m - t0) * f) : 0);
  return 0.012 * Math.sin(m * 1.3) + coup(9.25, 0.11) + coup(10.34, 0.07) + (m > 13.4 && m < 27 ? 0.16 * Math.sin(m * 2.1) * k01(m, 13.4, 15) * (1 - k01(m, 25.5, 27)) : 0) + coup(e.bouh, 0.15, 5) + coup(e.mEff + 0.1, 0.13, 5);
}

// ------------------------------------------------------------------ Lumière
const modePrec = (d: Donnees, T0: number) => modeMonde(d, T0 - 0.02).mode;
export function lumiere(d: Donnees, T: number, _ou: string): Eclairage {
  const p = H.seg(d, T), m = tMonde(d, T), { mode, T0 } = modeMonde(d, T), s = soir(m), I = ECLAIRAGES.interieur, doux = p.startsWith("s9") || p.startsWith("s10") ? 1 : 0;
  // en pause, le monde refroidit d'un rien ; il se réchauffe dès que la bande repart
  const fige = T0 === 0 ? 1 : mode === "pause" ? k01(T, T0, T0 + 0.12) : modePrec(d, T0) === "pause" ? 1 - k01(T, T0, T0 + 0.18) : 0, gele = fige * (doux ? 0.2 : 0.7);
  const hemi: [string, string, number] = [melC(melC("#FFF2DE", "#FFD6AE", s), "#CFE0FF", gele), melC(melC("#C89A84", "#A8687A", s), "#8A8AAE", gele * 0.8), mel(0.8, 0.7, s)];
  const L: Lampe[] = [{ p: [LUSTRE[0], LUSTRE[1] - 0.65, LUSTRE[2]], c: melC("#FFDFA8", "#FFE8CC", gele), i: mel(10, 13, s), dd: 9 }, { p: [1.9, 2.9, -6.6], c: melC("#D8ECFF", "#FF9A54", s), i: 9, dd: 8 }, { p: [-3.9, 2.8, 0.6], c: melC("#DCEEFF", "#FF9448", s), i: mel(6, 14, s), dd: 8 }, { p: [-3.4, 2.7, -3.2], c: "#FFC880", i: 6, dd: 6 }];
  const ajoute = (q: V3, i: number, c = "#FFE9CC", dd = 7) => L.push({ p: q, c, i, dd });
  if (p === "s8p1") ajoute([-1.9, 2.9, 6.4], 9); else if (p === "s8p4") ajoute([0.6, 3.6, 7.6], 12); else if (doux) ajoute([0.5, 2.9, 0.6], 8, "#FFE2BC"); else if (p === "s8p2") ajoute([0, 3.9, 5.5], 12, "#FFE9CC", 9); else ajoute([0.1, 3.3, -0.2], 7);
  return { ...I, ciel: { ...I.ciel, hor: melC("#E8F0F4", "#FFD2A0", s) }, envI: 0.3, hemi, soleil: { dir: doux ? [0.75, 0.85, 0.35] : [mel(0.42, -0.4, s), mel(0.95, 0.8, s), 0.62], c: melC("#FFF0D6", "#FFC088", s), i: mel(1.85, 1.7, s), ombre: 0.75 }, appoint: [melC("#FFF4E8", "#FFE4C8", s), 0.2], lampes: L };
}
export type { M4 };

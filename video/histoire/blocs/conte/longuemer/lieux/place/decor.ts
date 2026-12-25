/**
 * Lieu « place » : décors fixes. PUR. Repères : la mer vers −z ; arête du quai z = 12 ; fontaine en FON ; façades z = 30 ; l'arrière des maisons (variante « dos ») z = 38.
 * Le même port en trois saisons (jour, automne, hiver), à l'heure bleue (bleu), à la fin de la nuit (nuit), aujourd'hui (neuf), et vu de derrière (dos).
 */
import { arbre, banc, maison, nuance, repere, touffes } from "../../../atelier/decors";
import { bx, cable, cy, liste, pq, sp, type ListeO } from "../../../atelier/dessin";
import { PI, alea, tr, type V3 } from "../../../fleurs/poses";
import { FACE_MER, X_PORT, Y_PROM, maisonDos } from "../../commun";
import type { Ou } from "./coupe";
import { texEnseigne } from "./toile";

export const X0 = X_PORT, Y = Y_PROM, Z_QUAI = 12, Z_FAC = 30, Z_DOS = 38;
/** Fontaine : centre, rayons de la margelle, hauteur, niveau de l'eau, fond (au-dessus de la place). */
export const FON: V3 = [X0, Y, 20.5], R_EXT = 2.9, R_INT = 2.46, H_MARG = 0.62, H_EAU = 0.42, H_FOND = 0.08;
/** Plaque du compteur : angle sur la margelle (0 = plein sur la mer, > 0 : vers les x croissants). */
export const A_COMPT = 0.62;
export const BANC: V3 = [X0 + 7.4, Y, 15.9], L_BANC = 3.8;
export const BOITE: V3 = [X0 - 5.6, Y, 17.6], CHARIOT: V3 = [X0 - 9.0, Y, 15.9];
/** Réverbères du quai (droite, gauche) puis du fond de la place ; hauteur de la lanterne. */
export const REV: V3[] = [[X0 + 12.2, Y, 14.4], [X0 - 12.6, Y, 14.4], [X0 + 4.4, Y, 27.2], [X0 - 4.4, Y, 27.2]], H_REV = 4.7;
/** Les deux jetées et leurs petits phares. */
export const X_JET = 14.8, Z_JET = -6, FEUX: V3[] = [[X0 + X_JET, Y - 0.3, -4.4], [X0 - X_JET, Y - 0.3, -4.4]];
/** Façades de la place, de gauche à droite de l'écran quand on regarde la ville depuis la mer (x décroissant n'a pas d'importance : i × 8,3). */
export const MAISONS = [
  { i: -4, h: 8.2, c: "#CFE3D0", t: "#A8553A", v: "#3E6E7A", n: "" }, { i: -3, h: 9.9, c: "#F2C6BA", t: "#B4583A", v: "#7A8AA8", n: "BOULANGERIE", f: "#7A3A2A", e: "#FFE9C8" }, { i: -2, h: 7.4, c: "#F4EEE2", t: "#8E4A36", v: "#2E8A8C", n: "" },
  { i: -1, h: 9.0, c: "#F2DDA4", t: "#B4583A", v: "#4E8E6E", n: "CAFÉ DU PORT", f: "#1E5A50", e: "#FFF4D0" }, { i: 0, h: 8.4, c: "#BFD8E8", t: "#6A5A62", v: "#F4EEE2", n: "LA POSTE DU PORT", f: "#F2C21E", e: "#22305C" }, { i: 1, h: 7.6, c: "#F6D8C2", t: "#A8553A", v: "#C2452F", n: "" },
  { i: 2, h: 9.6, c: "#E6E2D2", t: "#8E4A36", v: "#5A7AA8", n: "LAINES ET BOUTONS", f: "#6A4A8A", e: "#FFF0E0" }, { i: 3, h: 8.0, c: "#F0D2A0", t: "#B4583A", v: "#3E7A5A", n: "" }, { i: 4, h: 9.2, c: "#D8CCE6", t: "#6A5A62", v: "#E8E0D0", n: "" },
] as const;
export const PAS_M = 8.3;

const memo = new Map<string, ListeO>();
const garder = (cle: string, f: (L: ListeO) => void): ListeO => { let L = memo.get(cle); if (!L) { L = liste(); f(L); memo.set(cle, L); } return L; };

/** Point de la margelle à l'angle `a` (0 = côté mer), au rayon `r`. */
export const surMargelle = (a: number, r: number, y = 0): V3 => [FON[0] + r * Math.sin(a), Y + y, FON[2] - r * Math.cos(a)];
function fontaine(L: ListeO, neige: boolean): void {
  const n = 24, m = (R_EXT + R_INT) / 2, l = 2 * R_EXT * Math.tan(PI / n) + 0.02;
  cy(L, [FON[0], Y + 0.015, FON[2]], [9.0, 0.03, 9.0], "#CDBFA6", "pierre", undefined, null, undefined, false);
  cy(L, [FON[0], Y + 0.025, FON[2]], [7.4, 0.03, 7.4], "#B4A68E", "pave", undefined, null, undefined, false);
  cy(L, [FON[0], Y + H_FOND / 2, FON[2]], [2 * R_INT + 0.2, H_FOND, 2 * R_INT + 0.2], "#6E8A8C", "carrelage", undefined, null, undefined, "fond du bassin");
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * PI) / n, p = surMargelle(a, m, H_MARG / 2 - 0.05), r: V3 = [0, -a, 0];
    bx(L, p, [l, H_MARG - 0.1, R_EXT - R_INT - 0.06], i % 2 ? "#D8CCB4" : "#D0C2A8", "pierre", r, null, undefined, "margelle");
    bx(L, surMargelle(a, m, H_MARG - 0.05), [l + 0.03, 0.12, R_EXT - R_INT + 0.08], "#E6DCC6", "pierre", r, null, undefined, "margelle");
    if (neige) bx(L, surMargelle(a, m, H_MARG + 0.045), [l + 0.02, 0.09 + 0.04 * alea(i), R_EXT - R_INT - 0.02], "#F8FBFF", "neige", r, null, undefined, false);
  }
  cy(L, [FON[0], Y + 0.75, FON[2]], [0.86, 1.5, 0.86], "#D0C2A8", "pierre", undefined, null, undefined, "colonne"); cy(L, [FON[0], Y + 0.62, FON[2]], [1.1, 0.16, 1.1], "#E6DCC6", "pierre", undefined, null, undefined, false);
  cy(L, [FON[0], Y + 1.55, FON[2]], [1.2, 0.12, 1.2], "#D0C2A8", "pierre", undefined, null, undefined, false); cy(L, [FON[0], Y + 1.7, FON[2]], [1.76, 0.22, 1.76], "#E6DCC6", "pierre", undefined, null, undefined, "vasque"); cy(L, [FON[0], Y + 1.815, FON[2]], [1.54, 0.03, 1.54], "#9ADCE4", "lisse", undefined, null, undefined, false);
  cy(L, [FON[0], Y + 2.05, FON[2]], [0.34, 0.5, 0.34], "#D0C2A8", "pierre", undefined, null, undefined, false); // un petit poisson de pierre, tourné vers la mer
  sp(L, [FON[0], Y + 2.5, FON[2] - 0.05], [0.42, 0.5, 0.86], "#E6DCC6", "pierre"); bx(L, [FON[0], Y + 2.62, FON[2] + 0.5], [0.1, 0.5, 0.36], "#D0C2A8", "pierre", [0.5, 0, 0], null, undefined, false); bx(L, [FON[0], Y + 2.78, FON[2]], [0.08, 0.24, 0.4], "#D0C2A8", "pierre", undefined, null, undefined, false);
  for (const s of [-1, 1]) sp(L, [FON[0] + s * 0.19, Y + 2.56, FON[2] - 0.3], [0.08, 0.1, 0.1], "#3A4656", "lisse");
  if (neige) sp(L, [FON[0], Y + 2.76, FON[2] - 0.05], [0.36, 0.16, 0.7], "#F8FBFF", "neige");
  const q = surMargelle(A_COMPT, R_EXT + 0.07, 0.33); bx(L, q, [1.72, 0.62, 0.14], "#D8CCB4", "pierre", [0, -A_COMPT, 0], null, undefined, "margelle"); // la plaque du compteur (le nombre est peint dans `effets`)
}
/** Réverbère ancien : fût, bras, lanterne à quatre vitres. */
function reverbere(L: ListeO, p: V3, on: number): void {
  const M = repere(p), c = "#2A3A44";
  cy(L, [0, 0.22, 0], [0.5, 0.44, 0.5], c, "metal", undefined, M, undefined, "réverbère"); cy(L, [0, 0.5, 0], [0.34, 0.16, 0.34], c, "metal", undefined, M, undefined, false); cy(L, [0, H_REV / 2, 0], [0.17, H_REV, 0.17], c, "metal", undefined, M, undefined, "réverbère");
  for (const s of [-1, 1]) bx(L, [s * 0.22, H_REV - 0.34, 0], [0.5, 0.07, 0.07], c, "metal", [0, 0, s * 0.5], M, undefined, false);
  cy(L, [0, H_REV + 0.02, 0], [0.5, 0.1, 0.5], c, "metal", undefined, M, undefined, false); bx(L, [0, H_REV + 0.4, 0], [0.44, 0.64, 0.44], on > 0.05 ? "#FFD88A" : "#DCE8EA", on > 0.05 ? "lum" : "lisse", undefined, M, 0.9 + 1.2 * on, false);
  for (const a of [-1, 1]) for (const b of [-1, 1]) bx(L, [a * 0.23, H_REV + 0.4, b * 0.23], [0.05, 0.68, 0.05], c, "metal", undefined, M, undefined, false);
  bx(L, [0, H_REV + 0.78, 0], [0.66, 0.1, 0.66], c, "metal", undefined, M, undefined, false); bx(L, [0, H_REV + 0.9, 0], [0.4, 0.18, 0.4], c, "metal", undefined, M, undefined, false); sp(L, [0, H_REV + 1.06, 0], [0.16, 0.18, 0.16], "#C8A03A", "metal", undefined, M);
}
function boiteAuxLettres(L: ListeO): void {
  const M = repere(BOITE, FACE_MER), j = "#F2C21E"; bx(L, [0, 0.5, 0], [0.5, 1.0, 0.4], "#3A4250", "metal", undefined, M, undefined, "boîte aux lettres"); bx(L, [0, 1.45, 0], [1.0, 1.1, 0.7], j, "tole", undefined, M, undefined, "boîte aux lettres"); bx(L, [0, 2.04, 0], [1.1, 0.12, 0.8], nuance(j, 0.82), "tole", undefined, M, undefined, false);
  bx(L, [0, 1.76, 0.36], [0.62, 0.09, 0.03], "#22262E", "mat", undefined, M, undefined, false); pq(L, [0, 1.4, 0.362], [0.86, 0.28], texEnseigne("LETTRES", "#F2C21E", "#22305C", 0.33), { M, rug: 0.5 });
}
/** Chariot du marchand de glaces : rayé rose et blanc, parasol, trois bacs ; côté mer = −z. */
function chariot(L: ListeO): void {
  const M = repere(CHARIOT, FACE_MER);
  bx(L, [0, 0.86, 0], [2.5, 0.9, 1.0], "#FFF6F4", "tole", undefined, M, undefined, "chariot"); for (let i = 0; i < 6; i++) bx(L, [-1.04 + i * 0.416, 0.86, 0], [0.2, 0.91, 1.02], "#F29AB4", "tole", undefined, M, undefined, false);
  bx(L, [0, 1.34, 0], [2.66, 0.1, 1.16], "#F8F4EE", "lisse", undefined, M, undefined, "chariot");
  for (const s of [-1, 1]) { cy(L, [s * 0.86, 0.36, 0.56], [0.72, 0.09, 0.72], "#3A3A44", "metal", [PI / 2, 0, 0], M, undefined, false); cy(L, [s * 0.86, 0.36, 0.61], [0.2, 0.05, 0.2], "#F2C21E", "metal", [PI / 2, 0, 0], M, undefined, false); bx(L, [s * 0.86, 0.2, -0.3], [0.12, 0.4, 0.12], "#3A3A44", "metal", undefined, M, undefined, false); }
  (["#F29AB4", "#F6E8C0", "#8A5A3A", "#A8D8A0"] as const).forEach((c, i) => { cy(L, [-0.86 + i * 0.56, 1.4, 0.12], [0.46, 0.1, 0.46], "#C8CCD4", "metal", undefined, M, undefined, false); sp(L, [-0.86 + i * 0.56, 1.43, 0.12], [0.4, 0.26, 0.4], c, "mat", undefined, M); });
  pq(L, [0, 0.86, 0.515], [1.9, 0.42], texEnseigne("GLACES", "#FFFFFF", "#D0386A", 0.22), { M, rug: 0.5 });
  cy(L, [1.12, 2.3, -0.36], [0.08, 2.0, 0.08], "#F4F0E8", "metal", undefined, M, undefined, "chariot"); // parasol, haut : aucun visage caché
  for (let i = 0; i < 8; i++) { const P = tr(M, [1.12, 3.68, -0.36], [0, (i * PI) / 4, 0]); bx(L, [0, -0.24, 0.62], [0.98, 0.07, 1.34], i % 2 ? "#F29AB4" : "#FFFFFF", "tissu", [0.36, 0, 0], P, undefined, false); }
  sp(L, [1.12, 3.72, -0.36], [0.16, 0.18, 0.16], "#D0386A", "lisse", undefined, M); for (let i = 0; i < 4; i++) cy(L, [-1.16, 1.46 + i * 0.1, -0.3], [0.2 - 0.02 * i, 0.13, 0.2 - 0.02 * i], "#D8A45A", "papier", undefined, M, undefined, false);
}
/** Sol, quai, jetées, petits phares, bittes d'amarrage, casiers et filets : le port. */
function port(L: ListeO, ou: Ou): void {
  const soir = ou === "bleu" || ou === "nuit", pave = ou === "hiver" ? "#C8C4BC" : "#B9AB94";
  bx(L, [X0, Y - 2, (Z_QUAI + 62) / 2], [120, 4, 62 - Z_QUAI], pave, "pave", undefined, null, undefined, "sol"); bx(L, [X0, Y + 0.02, Z_QUAI + 0.4], [120, 0.08, 0.8], "#D8CCB4", "pierre", undefined, null, undefined, "sol"); bx(L, [X0, Y - 0.35, Z_QUAI - 0.05], [120, 0.3, 0.2], "#CDBFA6", "pierre", undefined, null, undefined, false);
  for (const s of [-1, 1]) {
    bx(L, [X0 + s * X_JET, Y - 2.3, (Z_QUAI + Z_JET) / 2], [2.6, 4, Z_QUAI - Z_JET], "#B8AC96", "pierre", undefined, null, undefined, "jetée"); for (let i = 0; i < 16; i++) sp(L, [X0 + s * (X_JET + 2.0 + 0.9 * alea(i)), 0.1 + 0.3 * alea(i * 3), Z_JET + 1 + i * 1.05], [1.5 + 0.7 * alea(i * 5), 1.2 + 0.8 * alea(i * 7), 1.5], i % 2 ? "#6E6A66" : "#7E7A74", "pierre");
    const c = s > 0 ? "#D8402E" : "#2E9A62", f = FEUX[s > 0 ? 0 : 1]; cy(L, [f[0], f[1] + 0.2, f[2]], [1.3, 0.4, 1.3], "#E6DCC6", "pierre", undefined, null, undefined, "phare"); cy(L, [f[0], f[1] + 1.7, f[2]], [0.72, 2.8, 0.72], "#F6F2E8", "lisse", undefined, null, undefined, "phare"); for (const y of [0.9, 2.0]) cy(L, [f[0], f[1] + y, f[2]], [0.74, 0.5, 0.74], c, "lisse", undefined, null, undefined, false);
    cy(L, [f[0], f[1] + 3.14, f[2]], [1.0, 0.1, 1.0], "#3A4250", "metal", undefined, null, undefined, false); cy(L, [f[0], f[1] + 3.42, f[2]], [0.44, 0.5, 0.44], soir ? "#FFD88A" : "#DCE8EA", soir ? "lum" : "lisse", undefined, null, 1.7, false); sp(L, [f[0], f[1] + 3.72, f[2]], [0.62, 0.4, 0.62], c, "lisse");
  }
  for (let i = -3; i <= 3; i++) { const x = X0 + i * 5.2 + 2.4; cy(L, [x, Y + 0.24, Z_QUAI + 0.42], [0.34, 0.42, 0.34], "#2E3440", "metal", undefined, null, undefined, false); cy(L, [x, Y + 0.48, Z_QUAI + 0.42], [0.5, 0.12, 0.5], "#2E3440", "metal", undefined, null, undefined, false); }
  // casiers, caisses de poissons, bouées : le long du quai, loin des trajets
  for (const [x, z, n] of [[-16.4, 14.6, 3], [16.2, 13.8, 2]] as const) for (let k = 0; k < n; k++) { const q: V3 = [X0 + x + (k === 2 ? 0.7 : k * 1.45), Y + (k === 2 ? 1.2 : 0.35), z]; bx(L, q, [1.2, 0.62, 0.9], "#8A6A44", "bois", [0, 0.1 * k, 0], null, undefined, k ? false : "casier"); for (let j = 0; j < 5; j++) bx(L, [q[0] - 0.5 + j * 0.25, q[1] + 0.02, q[2]], [0.05, 0.66, 0.94], "#5E4A32", "bois", [0, 0.1 * k, 0], null, undefined, false); }
  for (let i = 0; i < 3; i++) sp(L, [X0 + 15 + i * 0.55, Y + 0.26, 15.4 + 0.2 * (i % 2)], [0.5, 0.5, 0.5], ["#E8602E", "#F2C21E", "#E8602E"][i], "lisse");
}
/** La rangée de façades (vers la mer), leurs enseignes, le café et la neige des toits. */
function facades(L: ListeO, ou: Ou): void {
  const soir = ou === "bleu" || ou === "nuit";
  MAISONS.forEach((m, k) => {
    const x = X0 + m.i * PAS_M; maisonDos(L, [x, Y, Z_FAC], { l: PAS_M - 0.06, h: m.h, p: 8, c: m.c, toit: m.t, volets: m.v, porte: nuance(m.v, 0.8), etages: m.h > 9.3 ? 3 : 2, lum: soir ? (j) => (alea(k * 13 + j * 5) > 0.42 ? 0.7 + 0.3 * alea(j) : 0) : undefined, cheminee: k % 3 === 1, fleurs: ou === "hiver" ? ["#F4F8FF"] : ou === "automne" ? ["#D8893A", "#B8542E", "#E8B84A"] : undefined });
    if (m.n) { bx(L, [x, Y + 4.02, Z_FAC - 0.12], [5.5, 0.92, 0.16], nuance(m.f, 0.8), "bois", undefined, null, undefined, false); pq(L, [x, Y + 4.02, Z_FAC - 0.21], [5.2, 0.78], texEnseigne(m.n, m.f, m.e, 0.15), { r: [0, PI, 0], rug: 0.6, brut: soir ? 0.55 : undefined }); }
    if (ou === "hiver") { const pente = 0.72, lp = 4.4 / Math.cos(pente); bx(L, [x, Y + m.h + 2 * Math.tan(pente) + 0.24, Z_FAC + 4 - 2.2], [PAS_M + 0.3, 0.2, lp], "#F8FBFF", "neige", [-pente, 0, 0], null, undefined, false); }
  });
  const xc = X0 - PAS_M - 1.2; for (let i = 0; i < 9; i++) bx(L, [xc - 2.2 + i * 0.55, Y + 3.2, Z_FAC - 0.85], [0.56, 0.08, 1.7], i % 2 ? "#F4F0E4" : "#1E7A6A", "tissu", [-0.32, 0, 0], null, undefined, false); // store du café
  for (const dx of [-1.9, 1.5]) { cy(L, [xc + dx, Y + 1.0, 27.9], [1.1, 0.08, 1.1], "#F4F0E8", "lisse", undefined, null, undefined, "guéridon"); cy(L, [xc + dx, Y + 0.5, 27.9], [0.1, 1.0, 0.1], "#2E3440", "metal", undefined, null, undefined, false); cy(L, [xc + dx, Y + 1.12, 27.9], [0.18, 0.18, 0.18], "#C2452F", "lisse", undefined, null, undefined, false); for (const s of [-1, 1]) { cy(L, [xc + dx + s * 0.95, Y + 0.46, 27.9], [0.62, 0.07, 0.62], "#C8923A", "bois", undefined, null, undefined, "tabouret"); cy(L, [xc + dx + s * 0.95, Y + 0.23, 27.9], [0.1, 0.46, 0.1], "#2E3440", "metal", undefined, null, undefined, false); } }
}
export const ARBRES: Array<[number, number, number]> = [[-7.6, 25.4, 6.6], [7.9, 25.0, 7.0], [17.6, 24.2, 6.4], [-17.2, 24.6, 6.8]];
/** Arbres et sol de la saison. */
function saison(L: ListeO, ou: Ou): void {
  const c = ou === "automne" ? "#D8802E" : ou === "bleu" || ou === "nuit" ? "#3E6E4A" : ou === "neuf" ? "#5EA84A" : "#F0A8C0";
  ARBRES.forEach(([x, z, h], i) => {
    const p: V3 = [X0 + x, Y, z]; arbre(L, p, h, 0, { c: ou === "automne" && i % 2 ? "#C8542A" : c, g: i * 1.7, nu: ou === "hiver" }); cy(L, [p[0], Y + 0.06, p[2]], [2.0, 0.12, 2.0], ou === "hiver" ? "#F4F8FF" : "#7A5A3E", ou === "hiver" ? "neige" : "beton", undefined, null, undefined, false);
    if (ou === "hiver") for (let k = 0; k < 9; k++) { const a = k * 0.7 + i; sp(L, [p[0] + Math.sin(a) * h * 0.16, Y + h * (0.5 + 0.05 * k), p[2] + Math.cos(a) * h * 0.16], [0.7, 0.24, 0.6], "#F8FBFF", "neige"); }
    if (ou === "jour") for (let k = 0; k < 26; k++) { const a = k * 2.4, r = h * 0.3 * Math.sqrt(alea(k + i * 7)); sp(L, [p[0] + Math.sin(a) * r, Y + h * (0.6 + 0.4 * alea(k * 3 + i)), p[2] + Math.cos(a) * r], [0.36, 0.3, 0.36], k % 3 ? "#FBE0EA" : "#FFFFFF", "herbe"); }
  });
  const tapis = (n: number, coul: string[], e: number, g: number) => { for (let i = 0; i < n; i++) { const x = X0 + (alea(g + i * 3) - 0.5) * 38, z = 13.6 + 14.6 * alea(g + i * 7); if (Math.hypot(x - FON[0], z - FON[2]) < 3.2) continue; bx(L, [x, Y + 0.03 + 0.012 * (i % 3), z], [e * (0.7 + 0.6 * alea(i)), 0.015, e * 0.7], coul[i % coul.length], "mat", [0, i, 0], null, undefined, false); } };
  if (ou === "jour") tapis(420, ["#FBE0EA", "#F4B8CC", "#FFFFFF"], 0.17, 3);
  if (ou === "automne") { tapis(900, ["#D8893A", "#B8542E", "#E8B84A", "#8E3E22"], 0.26, 5); }
  if (ou === "hiver") { bx(L, [X0, Y + 0.03, 21.2], [90, 0.05, 17.4], "#F4F8FF", "neige", undefined, null, undefined, false); for (let i = 0; i < 60; i++) { const x = X0 + (alea(i * 3) - 0.5) * 50, z = 14 + 15 * alea(i * 7); if (Math.hypot(x - FON[0], z - FON[2]) < 4.6 || Math.abs(x - X0) < 1.6) continue; sp(L, [x, Y + 0.04, z], [2.2 + 2 * alea(i), 0.16 + 0.16 * alea(i * 5), 1.4 + alea(i)], "#FFFFFF", "neige"); } }
  if (ou === "neuf") for (const x of [-10.6, -3.4, 10.6]) { const z = 28.7; bx(L, [X0 + x, Y + 0.3, z], [2.0, 0.6, 0.7], "#8A5A36", "bois", undefined, null, undefined, "jardinière"); touffes(L, X0 + x, z, 1.7, 0.4, 14, 0, "#5EA84A", Y + 0.6, x); for (let i = 0; i < 12; i++) sp(L, [X0 + x - 0.8 + i * 0.145, Y + 0.86 + 0.14 * alea(i), z + 0.2 * (alea(i * 3) - 0.5)], [0.2, 0.2, 0.2], ["#E0506A", "#F2C21E", "#FFFFFF"][i % 3], "tissu"); }
}
/** Guirlande de fanions entre deux points. */
export function fanions(L: ListeO, a: V3, b: V3, creux: number, n: number, T = 0): void {
  const P = cable(L, a, b, creux, 0.035, "#6A5A4A", 16), C = ["#E0506A", "#F2C21E", "#4AB8C8", "#F4F2EC", "#8AC86A"];
  for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, x = u * (P.length - 1), j = Math.floor(x), k = x - j, q = P[Math.min(P.length - 1, j + 1)], p = P[j]; bx(L, [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k - 0.2, p[2] + (q[2] - p[2]) * k], [0.3, 0.3, 0.02], C[i % 5], "tissu", [0.14 * Math.sin(T * 2.2 + i), Math.atan2(-(b[2] - a[2]), b[0] - a[0]), PI / 4], null, undefined, false); }
}

// ------------------------------------------------------------------ L'arrière des maisons (« aujourd'hui »)
/** Trois maisons vues de derrière : `x` relatif, largeur, hauteur, couleur ; deux yeux (fenêtres) et un sourire de fleurs. La première est celle du plan rapproché. */
export const ARRIERE = [
  { x: 0, l: 7.6, h: 8.0, c: "#F6E2B8", t: "#B4583A", v: "#2E8A8C" }, { x: -8.9, l: 7.4, h: 7.2, c: "#F2C6BA", t: "#8E4A36", v: "#3E6EB0" }, { x: 8.9, l: 7.4, h: 8.6, c: "#BFD8E8", t: "#A8553A", v: "#E8602E" },
  { x: -17.8, l: 7.6, h: 8.8, c: "#CFE3D0", t: "#B4583A", v: "#C2452F" }, { x: 17.8, l: 7.6, h: 7.4, c: "#F4EEE2", t: "#6A5A62", v: "#7A5AA8" }, { x: -26.7, l: 7.6, h: 7.8, c: "#D8CCE6", t: "#8E4A36", v: "#4E8E6E" }, { x: 26.7, l: 7.6, h: 8.4, c: "#F0D2A0", t: "#B4583A", v: "#2E8A8C" },
] as const;
/** Fenêtres percées : centre (monde), largeur, hauteur. */
export const OEILS = ARRIERE.flatMap((m, i) => [-1, 1].map((s) => ({ i, s, p: [X0 + m.x + s * m.l * 0.25, Y + m.h * 0.62, Z_DOS] as V3, l: 1.5, h: 1.7, v: m.v })));
function dos(L: ListeO): void {
  bx(L, [X0, Y - 2, 50], [160, 4, 76], "#D9C394", "platre", undefined, null, undefined, "sol"); bx(L, [X0, Y + 0.01, 41.4], [160, 0.05, 3.2], "#CDBFA6", "pave", undefined, null, undefined, false);
  ARRIERE.forEach((m) => { maison(L, repere([X0 + m.x, Y, Z_FAC], FACE_MER), { l: m.l, h: m.h, p: 8, c: m.c, toit: m.t, volets: m.v, etages: 2, cheminee: false }); bx(L, [X0 + m.x + m.l * 0.3, Y + m.h + 3.0, 33.6], [0.7, 2.6, 0.7], "#A85A42", "brique", undefined, null, undefined, false); });
  touffes(L, X0, 40.2, 60, 1.2, 150, 0, "#7EA856", Y, 4); touffes(L, X0, 45.5, 60, 4, 220, 0, "#9AAA5E", Y, 9);
  for (let i = 0; i < 90; i++) { const x = X0 - 28 + 56 * alea(i * 3), z = 39.2 + 0.7 * alea(i * 5); sp(L, [x, Y + 0.3 + 0.16 * alea(i), z], [0.2, 0.2, 0.2], ["#E0506A", "#F2C21E", "#FFFFFF", "#F0903A"][i % 4], "tissu"); }
}

/** Décor fixe d'une variante. */
export const fixe = (v: string): ListeO => garder(v, (L) => {
  const ou = v as Ou; if (ou === "dos") return dos(L);
  const soir = ou === "bleu" || ou === "nuit";
  port(L, ou); fontaine(L, ou === "hiver"); facades(L, ou); saison(L, ou); boiteAuxLettres(L); REV.forEach((p) => reverbere(L, p, soir ? 1 : 0)); chariot(L);
  banc(L, repere(BANC, FACE_MER), L_BANC, "#9A6A3E"); bx(L, [BANC[0], Y + 0.02, BANC[2] - 0.6], [5.2, 0.03, 3.6], ou === "hiver" ? "#EEF2F8" : "#C8BBA2", "pierre", undefined, null, undefined, false);
  if (ou === "neuf") { fanions(L, [REV[0][0], Y + 4.5, REV[0][2]], [REV[2][0], Y + 4.5, REV[2][2]], 0.8, 16); fanions(L, [REV[1][0], Y + 4.5, REV[1][2]], [REV[3][0], Y + 4.5, REV[3][2]], 0.8, 16); fanions(L, [REV[3][0], Y + 4.5, REV[3][2]], [REV[2][0], Y + 4.5, REV[2][2]], 0.9, 12); }
});

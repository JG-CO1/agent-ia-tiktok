/** Humour-demain — LA CUISINE (sale, vide, propre) et le couloir des jours derrière la porte jaune. PUR. */
import { memoLieu } from "../atelier/Scene";
import type { M4 } from "../fleurs/poses";
import { bx, cadre, cy, fenetre, liste, nuance, plante, pq, repere, sol, sp, suspension, tube, type Fam, type ListeO } from "./outils";
import { ARD, CUIS, H_PLAN, H_RAD, L_RAD, PI, PLAF, PO, RADIA, X_EVIER, XP, Z_PLAN, alea, tr, type V3 } from "./histoire";
import { CREME, JAUNE, JOURS, TEINTE } from "./styles";
import { texArdoise, texCadran, texDessin, texHaloChaud, texPapier } from "./toile";

const N = false as const, SOUB = 1.15, TU = 2.42;
export const B0 = (L: ListeO, p: V3, s: V3, c: string, k: Fam = "mat", M: M4 | null = null, r?: V3, lum?: number): void => bx(L, p, s, c, k, r, M, lum, N);
const MUR = "#2F55B4", BOISERIE = "#1E3A86", MENTHE = "#58CBAA", MENTHE2 = "#7ADFC2", BOIS = "#A8632E";

/** Pan de mur tapissé sur 11 u ; `bas` : au-dessus d'une ouverture. */
function pan(L: ListeO, p: V3, ry: number, l: number, bas = 0): void {
  const M = tr(null, p, [0, ry, 0]), ep = 0.3, h0 = bas || SOUB, n = Math.max(1, Math.ceil(l / 5.5));
  if (!bas) bx(L, [l / 2, SOUB / 2, -ep / 2], [l, SOUB, ep], BOISERIE, "bois", undefined, M, undefined, "mur");
  bx(L, [l / 2, (h0 + PLAF) / 2, -ep / 2 - 0.02], [l, PLAF - h0, ep], MUR, "platre", undefined, M, undefined, "mur");
  for (let i = 0; i < n; i++) { const w = l / n, x = (i + 0.5) * w; if (!bas) { B0(L, [x, 0.13, 0.03], [w, 0.26, 0.08], CREME, "bois", M); B0(L, [x, SOUB, 0.03], [w, 0.1, 0.1], CREME, "bois", M); } B0(L, [x, PLAF - 0.14, 0.05], [w, 0.28, 0.14], CREME, "platre", M); }
  if (!bas) { const q = Math.max(1, Math.round(l / 1.25)), w = l / q; for (let i = 0; i < q; i++) B0(L, [(i + 0.5) * w, 0.69, 0.012], [w - 0.22, 0.62, 0.05], nuance(BOISERIE, 1.3), "bois", M); }
  const hh = PLAF - 0.28 - h0, e = hh / Math.max(1, Math.round(hh / TU)), q = Math.max(1, Math.round(l / e)), w = l / q, tx = texPapier(MUR, "#FFB347", "#CFE2FF", "#6E93EA");
  for (let i = 0; i < q; i++) for (let j = 0; j < Math.round(hh / e); j++) pq(L, [(i + 0.5) * w, h0 + (j + 0.5) * e, 0.004], [w, e], tx, { M, rug: 0.92 });
}
/** Assiette (axe y) : `t` = tache de sauce. */
export function assiette(L: ListeO, p: V3, d = 0.54, c = "#FFFFFF", r?: V3, t?: string, M: M4 | null = null): void {
  const Q = tr(M, p, r); cy(L, [0, 0, 0], [d, 0.04, d], c, "lisse", undefined, Q, undefined, N); cy(L, [0, 0.014, 0], [d * 0.66, 0.03, d * 0.66], nuance(c, 0.9), "lisse", undefined, Q, undefined, N);
  if (t) sp(L, [d * 0.1, 0.032, d * 0.06], [d * 0.42, 0.02, d * 0.34], t, "lisse", undefined, Q);
}
export const VAISS = ["#FFFFFF", "#FFE9A8", "#FFFFFF", "#BFE4FF", "#FFFFFF", "#FFC2C2"];
function coque(L: ListeO): void {
  const l = CUIS.z1 - CUIS.zf; pan(L, [CUIS.x0, 0, CUIS.z1], PI / 2, l); pan(L, [CUIS.x1, 0, CUIS.zf], -PI / 2, l);
  pan(L, [CUIS.x0, 0, CUIS.zf], 0, PO.x0 - CUIS.x0); pan(L, [PO.x1, 0, CUIS.zf], 0, CUIS.x1 - PO.x1); pan(L, [PO.x0, 0, CUIS.zf], 0, PO.x1 - PO.x0, PO.h);
  // carrelage : damier crème et abricot
  const w = CUIS.x1 - CUIS.x0, u = 1.22, nx = Math.round(w / u), nz = Math.round(l / u), a = w / nx, b = l / nz; sol(L, 0, (CUIS.zf + CUIS.z1) / 2, w + 0.6, l + 0.6, "#FFF1D8", "carrelage");
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) if ((i + j) % 2) B0(L, [CUIS.x0 + (i + 0.5) * a, 0.004, CUIS.zf + (j + 0.5) * b], [a - 0.02, 0.014, b - 0.02], "#F59B62", "lisse");
  bx(L, [0, PLAF + 0.1, (CUIS.z1 + CUIS.zf) / 2 - 3], [w + 0.9, 0.2, l + 8], "#F4ECE0", "sans", undefined, null, undefined, N);
  for (const [x, y, z, c] of [[-4.6, 5.4, -0.9, "#E3202B"], [-2.2, 5.3, 1.0, "#FF7A14"], [3.6, 5.5, -0.8, "#1FA84C"]] as const) { suspension(L, [x, y, z], PLAF, c, 1); cy(L, [x, PLAF - 0.04, z], [0.34, 0.08, 0.34], CREME, "metal", undefined, null, undefined, N); }
  // le couloir des jours : murs violets, pages de calendrier, lumière chaude au fond
  const z0 = PO.z - 0.3, z1 = -8.6; bx(L, [XP, -0.15, (z0 + z1) / 2], [5.2, 0.3, z0 - z1 + 0.4], "#7A4A9A", "parquet", undefined, null, undefined, "sol");
  for (const s of [-1, 1]) { bx(L, [XP + s * 2.45, 2.6, (z0 + z1) / 2], [0.2, 5.2, z0 - z1 + 0.2], "#4A2E8E", "platre", undefined, null, undefined, "mur"); for (let i = 0; i < 12; i++) { const y = 1.0 + 0.95 * (i % 4), z = -5.0 - 1.15 * Math.floor(i / 4), Q = tr(null, [XP + s * 2.33, y, z], [0, (-s * PI) / 2, 0.12 * (alea(i + s * 9) - 0.5)]); B0(L, [0, 0, 0], [0.62, 0.62, 0.03], "#FFFDF4", "papier", Q); B0(L, [0, 0.23, 0.01], [0.62, 0.16, 0.03], "#E3202B", "papier", Q); } }
  bx(L, [XP, 2.6, z1], [5.2, 5.2, 0.2], "#5A3AA8", "platre", undefined, null, undefined, "mur"); bx(L, [XP, 5.1, (z0 + z1) / 2], [5.2, 0.2, z0 - z1], "#3A2478", "sans", undefined, null, undefined, N);
  pq(L, [XP, 1.9, z1 + 0.14], [4.6, 5.6], texHaloChaud(), { alpha: true, additif: true, opac: 0.85, brut: 1 });
  // l'encadrement de la porte, le boîtier du volet, l'applique
  for (const x of [PO.x0 - 0.09, PO.x1 + 0.09]) bx(L, [x, PO.h / 2 + 0.05, PO.z - 0.02], [0.2, PO.h + 0.1, 0.44], "#FF9E1B", "bois", undefined, null, undefined, "cadre"); bx(L, [XP, PO.h + 0.09, PO.z - 0.02], [PO.x1 - PO.x0 + 0.38, 0.2, 0.46], "#FF9E1B", "bois", undefined, null, undefined, "cadre");
  B0(L, [XP, 4.08, PO.z + 0.09], [2.62, 0.82, 0.2], "#E3202B", "lisse"); for (const s of [-1, 1]) sp(L, [XP + s * 1.23, 4.08, PO.z + 0.2], [0.09, 0.09, 0.06], "#FFE45A", "metal");
  cy(L, [XP, 4.66, PO.z + 0.12], [0.3, 0.14, 0.3], "#2A2E44", "metal", [PI / 2, 0, 0], null, undefined, N); tube(L, [XP, 4.66, PO.z + 0.12], [XP, 4.72, PO.z + 0.42], 0.08, "#2A2E44", "metal");
  // la fenêtre du soir, l'ardoise des corvées
  fenetre(L, [X_EVIER, 3.0, CUIS.zf + 0.04], 0, 1.9, 1.9, { dehors: "#FFB56A", lum: 1.05, rideau: "#FF7A14" });
  B0(L, [ARD[0], ARD[1], ARD[2]], [1.5, 1.66, 0.09], BOIS, "bois"); pq(L, [ARD[0], ARD[1], ARD[2] + 0.052], [1.34, 1.5], texArdoise("CORVÉES", "DEMAIN !"), { rug: 0.9 }); B0(L, [ARD[0], ARD[1] - 0.86, ARD[2] + 0.1], [1.3, 0.06, 0.16], BOIS, "bois"); for (const [x, c] of [[-0.3, "#FFFFFF"], [0.1, "#FFE45A"]] as const) B0(L, [ARD[0] + x, ARD[1] - 0.8, ARD[2] + 0.12], [0.22, 0.05, 0.05], c, "mat");
  // plan de travail, placards menthe, crédence, évier
  const x0 = CUIS.x0 + 0.02, x1 = -1.62, wp = x1 - x0; bx(L, [(x0 + x1) / 2, (H_PLAN - 0.12) / 2 + 0.04, (CUIS.zf + Z_PLAN - 0.12) / 2], [wp, H_PLAN - 0.2, Z_PLAN - 0.12 - CUIS.zf], MENTHE, "bois", undefined, null, undefined, "placard");
  for (let i = 0; i < 2; i++) bx(L, [x0 + (i + 0.5) * (wp / 2), H_PLAN - 0.05, (CUIS.zf + Z_PLAN) / 2], [wp / 2, 0.1, Z_PLAN - CUIS.zf], BOIS, "bois", undefined, null, undefined, "plan");
  for (let i = 0; i < 5; i++) { const x = x0 + (i + 0.5) * (wp / 5); B0(L, [x, 0.62, Z_PLAN - 0.1], [wp / 5 - 0.12, 0.86, 0.06], MENTHE2, "bois"); sp(L, [x + (i % 2 ? -0.38 : 0.38), 0.86, Z_PLAN - 0.04], [0.12, 0.12, 0.12], JAUNE, "metal"); }
  for (let i = 0; i < 9; i++) for (let j = 0; j < 2; j++) B0(L, [x0 + 0.3 + i * 0.6, H_PLAN + 0.22 + j * 0.42, CUIS.zf + 0.03], [0.57, 0.39, 0.06], (i + j) % 2 ? "#FFFFFF" : "#FFE2B0", "lisse");
  B0(L, [X_EVIER, H_PLAN + 0.012, -3.5], [1.5, 0.03, 0.74], "#C8D2E0", "metal"); B0(L, [X_EVIER, H_PLAN + 0.03, -3.5], [1.24, 0.03, 0.54], "#5A6A7E", "metal"); tube(L, [X_EVIER + 0.5, H_PLAN, -3.9], [X_EVIER + 0.5, H_PLAN + 0.66, -3.9], 0.09, "#E4ECF6", "metal"); tube(L, [X_EVIER + 0.5, H_PLAN + 0.64, -3.9], [X_EVIER + 0.35, H_PLAN + 0.6, -3.46], 0.08, "#E4ECF6", "metal");
  // en haut : sept lanternes, une par jour ; la pendule
  { const X = (i: number) => -6.3 + (5.9 * i) / 6, Y = (i: number) => 5.75 - 0.6 * Math.sin((i / 6) * PI); for (let i = 0; i < 7; i++) { if (i) tube(L, [X(i - 1), Y(i - 1), CUIS.zf + 0.22], [X(i), Y(i), CUIS.zf + 0.22], 0.04, CREME, "tissu"); const c = TEINTE[JOURS[i]]; sp(L, [X(i), Y(i) - 0.32, CUIS.zf + 0.24], [0.44, 0.5, 0.36], c, "lisse"); cy(L, [X(i), Y(i) - 0.06, CUIS.zf + 0.24], [0.2, 0.08, 0.2], "#2A2E44", "metal", undefined, null, undefined, N); } }
  cy(L, [3.35, 4.3, CUIS.zf + 0.1], [1.0, 0.14, 1.0], "#E3202B", "lisse", [PI / 2, 0, 0], null, undefined, N); pq(L, [3.35, 4.3, CUIS.zf + 0.18], [0.86, 0.86], texCadran(), { alpha: true, rug: 0.6 });
  // à droite : le gros radiateur, deux dessins, une plante
  const R = repere(RADIA); bx(L, [0, 0.2 + H_RAD / 2, 0], [L_RAD, H_RAD, 0.16], "#C8C2B4", "tole", undefined, R, undefined, "radiateur");
  cadre(L, [4.3, 2.95, CUIS.zf + 0.02], 0, [0.8, 1.0], texDessin(1), JAUNE, 0.05); cadre(L, [5.45, 2.8, CUIS.zf + 0.02], 0, [0.8, 1.0], texDessin(3), "#E3202B", -0.04); plante(L, [6.4, 0, -1.6], 1.7, 0, "#E3202B", 3);
  for (const s of [-1, 1]) for (let i = 0; i < 2; i++) cadre(L, [s * (CUIS.x1 - 0.04), 3.0, 1.4 + 2.6 * i], (-s * PI) / 2, [1.1, 1.36], texDessin(i + (s > 0 ? 2 : 0)), i ? JAUNE : "#E3202B");
  // contre le mur de droite : le frigo
  const F = repere([6.38, 0, 2.6], -PI / 2); bx(L, [0, 1.9, 0], [1.5, 3.8, 1.2], "#FF7A14", "lisse", undefined, F, undefined, "frigo"); B0(L, [0, 1.32, 0.62], [1.4, 2.4, 0.06], "#FF9440", "lisse", F); B0(L, [0, 3.18, 0.62], [1.4, 1.1, 0.06], "#FF9440", "lisse", F); for (const [y, h] of [[1.9, 1.0], [3.0, 0.6]] as const) B0(L, [-0.56, y, 0.71], [0.08, h, 0.09], "#E8EEF6", "metal", F);
}
/** Tout ce qu'on a laissé à demain : la montagne de vaisselle, les taches, les chaussettes. */
function salete(L: ListeO): void {
  const S = ["#B8481E", "#7A9A2E", "#D88A1E", "#8E3A1E"];
  const tas = (x: number, z: number, n: number, g: number, b = H_PLAN + 0.04, d = 0.62) => { let y = b; for (let i = 0; i < n; i++) { const e = 0.055 + 0.03 * alea(g + i), a = 0.2 * (alea(g + i * 3) - 0.5); assiette(L, [x + 0.12 * (alea(g + i * 5) - 0.5), y + e / 2, z + 0.1 * (alea(g + i * 7) - 0.5)], d * (0.85 + 0.25 * alea(g + i * 11)), VAISS[(i + g) % 6], [a, 0, a * 0.7], i % 2 ? S[(i + g) % 4] : undefined); y += e; } };
  tas(X_EVIER - 0.5, -3.5, 14, 1); tas(X_EVIER + 0.08, -3.4, 21, 7); tas(X_EVIER - 0.18, -3.66, 25, 3); tas(X_EVIER + 0.74, -3.42, 11, 5); tas(X_EVIER + 1.35, -3.55, 17, 9); tas(X_EVIER - 1.2, -3.5, 9, 13);
  const casserole = (p: V3, c: string, r: V3, d = 0.6) => { const Q = tr(null, p, r); cy(L, [0, 0, 0], [d, 0.36, d], c, "lisse", undefined, Q, undefined, N); cy(L, [0, 0.17, 0], [d * 0.86, 0.04, d * 0.86], S[1], "mat", undefined, Q, undefined, N); B0(L, [d * 0.86, 0.08, 0], [0.6, 0.08, 0.12], "#2A2E44", "lisse", Q); };
  casserole([X_EVIER + 2.05, H_PLAN + 0.2, -3.5], "#E3202B", [0, 0.6, 0]); casserole([X_EVIER + 2.1, H_PLAN + 0.52, -3.5], "#4E8CF0", [0.18, 2.4, 0.1], 0.5); casserole([X_EVIER + 0.08, H_PLAN + 1.72, -3.4], "#1FA84C", [0.12, 0.2, -0.12], 0.56);
  for (let i = 0; i < 9; i++) { const x = X_EVIER - 1.1 + 0.34 * i; cy(L, [x, H_PLAN + 0.17, -3.12 + 0.05 * (i % 2)], [0.17, 0.3, 0.17], ["#BFE4FF", "#FFC2C2", "#FFE9A8"][i % 3], "lisse", [0, 0, 0.12 * (alea(i) - 0.5)], null, undefined, N); if (i % 2) tube(L, [x, H_PLAN + 0.2, -3.12], [x + 0.08, H_PLAN + 0.5, -3.08], 0.035, "#D8E0EC", "metal"); }
  for (let i = 0; i < 8; i++) B0(L, [-6.5 + 0.62 * i, 0.95 - 0.09 * (i % 3), Z_PLAN - 0.055], [0.07, 0.34 + 0.16 * alea(i), 0.03], S[i % 4], "lisse"); // coulures
  for (let i = 0; i < 26; i++) { const x = -6 + 12 * alea(i * 3 + 1), z = -2.6 + 8.6 * alea(i * 5 + 2), e = 0.12 + 0.24 * alea(i * 7); cy(L, [x, 0.014, z], [e * 1.5, 0.012, e], S[i % 4], "lisse", [0, i, 0], null, undefined, N); }
  for (const [x, z, c, r] of [[3.7, 2.9, "#E8343E", 0.5], [5.4, 0.7, "#28A85A", -0.7], [-5.6, 1.7, "#4E8CF0", 1.2]] as const) { B0(L, [x, 0.06, z], [0.2, 0.1, 0.52], c, "laine", null, [0, r, 0]); B0(L, [x + 0.16 * Math.sin(r + 1.4), 0.06, z + 0.2 * Math.cos(r + 1.4)], [0.2, 0.1, 0.34], c, "laine", null, [0, r + 1.3, 0]); }
  for (let i = 0; i < 3; i++) sp(L, [-6.4 + 0.5 * i, 0.26 - 0.03 * i, 0.6 - 0.3 * (i % 2)], [0.62, 0.62 - 0.07 * i, 0.6], i % 2 ? "#3A4056" : "#2A2E44", "lisse"); // sacs
}
/** Tout brille : piles au cordeau, fleurs, carrelage lustré. */
function proprete(L: ListeO): void {
  for (let i = 0; i < 3; i++) sp(L, [-2.1 + 0.1 * i, H_PLAN + 0.62 + 0.08 * (i % 2), -3.5], [0.24, 0.24, 0.24], ["#FF6FA8", "#FFE45A", "#FFFFFF"][i], "laine"); cy(L, [-2.0, H_PLAN + 0.24, -3.5], [0.26, 0.46, 0.26], "#FFFFFF", "lisse", undefined, null, undefined, N); for (let i = 0; i < 3; i++) tube(L, [-2.0, H_PLAN + 0.4, -3.5], [-2.1 + 0.1 * i, H_PLAN + 0.6, -3.5], 0.03, "#1FA84C");
  for (let i = 0; i < 5; i++) cy(L, [X_EVIER - 1.1 + 0.26 * i, H_PLAN + 0.18, -3.2], [0.18, 0.32, 0.18], ["#BFE4FF", "#FFE9A8", "#FFC2C2", "#C8F4D8", "#E0CCFF"][i], "lisse", undefined, null, undefined, N);
}
/** Les tours d'assiettes propres (aussi : cibles du ballet). */
export const TOURS: V3[] = [[-4.15, H_PLAN + 0.02, -3.5], [-3.5, H_PLAN + 0.02, -3.5], [-2.85, H_PLAN + 0.02, -3.5]], PAR_TOUR = 14;
export const surTour = (i: number): V3 => { const t = TOURS[i % 3], k = Math.floor(i / 3); return [t[0], t[1] + 0.03 + 0.056 * k, t[2]]; };
export const fixe: (ou: string) => ListeO = memoLieu((ou) => { const L = liste(); coque(L); if (ou === "sale") salete(L); else { proprete(L); if (ou === "propre") for (let i = 0; i < 3 * PAR_TOUR; i++) assiette(L, surTour(i), 0.56, VAISS[i % 6]); } return L; });

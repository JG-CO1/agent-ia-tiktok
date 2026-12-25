/** Humour-wifi — les lieux : le salon de mamie (l'escalier, la relique, les napperons), la rue, la galerie des chiens, le champ, le salon des cousins, la ville clavier, la cuisine la nuit. PUR. */
import { memoLieu } from "../atelier/Scene";
import type { M4 } from "../fleurs/poses";
import { arbre, banc, bx, cadre, canape, chaise, commode, cy, fenetre, lampadaire, lampadaireSalon, liste, maison, nuance, pancarte, plante, pq, radiateur, repere, sol, sp, suspension, table, tapis, tasse, touffes, tube, type Fam, type ListeO } from "./outils";
import { AUTEL, CADRE_Z, COUSINS, CUISINE, EM, ESC, ESC_HAUT, ESC_Z, ET, GUER, H_AUTEL, H_GUER, MA9, MAK, MEDOR2, PALIER, PAS, PI, PLAF, RY9, RYK, R_GUER, SALON, TAB, TABS, TIK, alea, cadreX, tr, type Piece, type V3 } from "./histoire";
import { CREME, FLEURS, OR } from "./styles";
import { texAvis, texDentelle, texFenetres, texLettre, texPapier, texPlaque, texRetombe, texSigne } from "./toile";

const N = false as const;
const H_SOUB = 1.3, TU = 2.42;
const B0 = (L: ListeO, p: V3, s: V3, c: string, k: Fam = "mat", M: M4 | null = null, r?: V3, lum?: number) => bx(L, p, s, c, k, r, M, lum, N);
type Papier = { fond: string; m1: string; m2: string; coeur: string; soub: string };
export const ROSE: Papier = { fond: "#D9607A", m1: "#F6A8B4", m2: "#B8405E", coeur: "#FFE08A", soub: "#7A2A48" }, BLEU: Papier = { fond: "#2A8C98", m1: "#7ACCD0", m2: "#1C6C7A", coeur: "#FFD86A", soub: "#175262" }, VERTP: Papier = { fond: "#3E8A62", m1: "#8ACBA0", m2: "#2A6A48", coeur: "#FFE08A", soub: "#1E4A34" }, OCRE: Papier = { fond: "#E8A83E", m1: "#FFD98A", m2: "#C47E22", coeur: "#D8442E", soub: "#2F6E74" };

/** Pan de mur tapissé sur 11 u, face vers `ry`, bas gauche en `p` : soubassement, papier sur deux étages, moulures. */
function pan(L: ListeO, p: V3, ry: number, l: number, P: Papier, o: { ep?: number; nu?: boolean; loin?: boolean } = {}): void {
  if (l < 0.05) return; const M = tr(null, p, [0, ry, 0]), ep = o.ep ?? 0.3, h0 = o.nu ? 0 : H_SOUB, n = Math.max(1, Math.ceil(l / 5.5));
  if (!o.nu) bx(L, [l / 2, H_SOUB / 2, -ep / 2], [l, H_SOUB, ep], P.soub, "bois", undefined, M, undefined, "mur"); bx(L, [l / 2, (h0 + PLAF) / 2, -ep / 2 - 0.02], [l, PLAF - h0, ep], P.fond, "platre", undefined, M, undefined, "mur");
  for (let i = 0; i < n; i++) { const w = l / n, x = (i + 0.5) * w; if (!o.nu) { B0(L, [x, 0.13, 0.03], [w, 0.26, 0.08], CREME, "bois", M); B0(L, [x, H_SOUB, 0.03], [w, 0.1, 0.1], CREME, "bois", M); } B0(L, [x, PLAF - 0.14, 0.05], [w, 0.28, 0.14], CREME, "platre", M); }
  if (!o.nu && !o.loin) { const q = Math.max(1, Math.round(l / 1.3)), w = l / q; for (let i = 0; i < q; i++) B0(L, [(i + 0.5) * w, 0.77, 0.012], [w - 0.22, 0.72, 0.05], nuance(P.soub, 1.18), "bois", M); }
  const hh = PLAF - 0.28 - h0, e = hh / Math.max(1, Math.round(hh / TU)), q = Math.max(1, Math.round(l / e)), w = l / q, tx = texPapier(P.fond, P.m1, P.m2, P.coeur); for (let i = 0; i < q; i++) for (let j = 0; j < Math.round(hh / e); j++) pq(L, [(i + 0.5) * w, h0 + (j + 0.5) * e, 0.004], [w, e], tx, { M, rug: 0.92 });
}
/** Sol, plafond fermé, murs de côté et (sauf `trou`) mur du fond. */
function piece(L: ListeO, C: Piece, P: Papier, parq: string, o: { trou?: [number, number]; k?: Fam } = {}): void {
  const l = C.z1 - C.zf, zc = (C.z1 + C.zf) / 2, w = C.x1 - C.x0, cx = (C.x0 + C.x1) / 2; sol(L, cx, zc, w + 0.6, l + 0.6, parq, o.k); bx(L, [cx, PLAF + 0.1, zc - 3], [w + 0.9, 0.2, l + 8], "#F4ECE0", "sans", undefined, null, undefined, N);
  pan(L, [C.x0, 0, C.z1], PI / 2, l, P); pan(L, [C.x1, 0, C.zf], -PI / 2, l, P); const t = o.trou; pan(L, [C.x0, 0, C.zf], 0, (t ? t[0] : C.x1) - C.x0, P); if (t) pan(L, [t[1], 0, C.zf], 0, C.x1 - t[1], P);
}
/** Lampe pendue au vrai plafond. */
const lampe = (L: ListeO, x: number, y: number, z: number, c = "#F2B83A", on = 1) => { suspension(L, [x, y, z], PLAF, c, on); cy(L, [x, PLAF - 0.04, z], [0.34, 0.08, 0.34], CREME, "metal", undefined, null, undefined, N); };
/** Napperon posé à plat. */
export const napperon = (L: ListeO, p: V3, d: number) => pq(L, p, [d, d], texDentelle(), { r: [-PI / 2, 0, 0.3], alpha: true, rug: 0.95 });
const bibelot = (L: ListeO, p: V3, g: number) => { const c = ["#3A86E0", "#E8443A", "#F2B83A", "#2EA86A"][g % 4]; if (g % 3 === 0) { cy(L, [p[0], p[1] + 0.16, p[2]], [0.2, 0.32, 0.2], c, "lisse", undefined, null, undefined, N); for (let i = 0; i < 3; i++) { const x = p[0] + 0.1 * (i - 1); tube(L, [p[0], p[1] + 0.3, p[2]], [x, p[1] + 0.62, p[2]], 0.025, "#3E8A3A"); sp(L, [x, p[1] + 0.66, p[2]], [0.17, 0.17, 0.17], FLEURS[(g + i) % 4], "laine"); } } else if (g % 3 === 1) { sp(L, [p[0], p[1] + 0.14, p[2]], [0.3, 0.28, 0.24], "#FFF6E8", "lisse"); sp(L, [p[0], p[1] + 0.34, p[2] + 0.04], [0.2, 0.2, 0.18], "#FFF6E8", "lisse"); for (const s of [-1, 1]) sp(L, [p[0] + s * 0.09, p[1] + 0.42, p[2]], [0.08, 0.13, 0.05], c, "lisse"); } else { B0(L, [p[0], p[1] + 0.17, p[2]], [0.3, 0.32, 0.05], OR, "metal", null, [-0.12, 0, 0]); B0(L, [p[0], p[1] + 0.17, p[2] + 0.03], [0.22, 0.24, 0.03], c, "papier", null, [-0.12, 0, 0]); } };

// ------------------------------------------------------------------ La relique
/** La box sous son napperon, sur son guéridon : deux cierges, un coussin rouge, quatre voyants verts qui dépassent. */
export function relique(L: ListeO, p: V3, o: { ry?: number } = {}): void {
  const M = repere(p, o.ry ?? 0), h = H_AUTEL; cy(L, [0, 0.06, 0], [0.9, 0.12, 0.9], "#6A3A22", "bois", undefined, M, undefined, "guéridon"); cy(L, [0, h / 2, 0], [0.2, h - 0.1, 0.2], "#7E4A2A", "bois", undefined, M, undefined, "guéridon"); cy(L, [0, h - 0.05, 0], [1.6, 0.1, 1.3], "#8E5630", "bois", undefined, M, undefined, "guéridon");
  B0(L, [0, h + 0.09, 0.02], [1.02, 0.18, 0.74], "#C8242E", "tissu", M); for (const x of [-0.5, 0.5]) for (const z of [-0.34, 0.38]) sp(L, [x, h + 0.09, z], [0.13, 0.13, 0.13], OR, "metal", undefined, M);
  B0(L, [0, h + 0.34, 0.02], [0.92, 0.32, 0.56], "#2A2E3E", "lisse", M); for (const x of [-0.36, 0.36]) { B0(L, [x, h + 0.78, -0.18], [0.07, 0.66, 0.05], "#2A2E3E", "lisse", M, [0, 0, x * -0.35]); } for (let i = 0; i < 4; i++) B0(L, [-0.27 + i * 0.18, h + 0.255, 0.307], [0.1, 0.055, 0.02], "#4AF08A", "lum", M, undefined, 1.7);
  B0(L, [0, h + 0.515, 0.02], [0.98, 0.03, 0.62], "#FFFDF6", "tissu", M); pq(L, [0, h + 0.4, 0.338], [0.98, 0.26], texRetombe(), { M, alpha: true, rug: 0.95 }); for (const s of [-1, 1]) pq(L, [s * 0.497, h + 0.38, 0.02], [0.6, 0.3], texRetombe(), { M, r: [0, s * PI / 2, 0], alpha: true, rug: 0.95 });
  for (const s of [-1, 1]) { cy(L, [s * 0.64, h + 0.03, 0.22], [0.24, 0.06, 0.24], OR, "metal", undefined, M, undefined, N); cy(L, [s * 0.64, h + 0.26, 0.22], [0.11, 0.42, 0.11], "#FFF8E8", "lisse", undefined, M, undefined, N); sp(L, [s * 0.64, h + 0.56, 0.22], [0.1, 0.2, 0.1], "#FFD070", "lum", undefined, M, 2.0); }
}

// ------------------------------------------------------------------ Le salon
function escalier(L: ListeO, P: Papier): void {
  const w = ESC.x1 - ESC.x0, cx = (ESC.x0 + ESC.x1) / 2;
  for (let i = 0; i < ESC.n; i++) { const y = (i + 1) * ESC.h, z = ESC.z0 - (i + 0.5) * ESC.g; bx(L, [cx, y / 2, z], [w, y, ESC.g + 0.01], "#F2E4CC", "bois", undefined, null, undefined, "marche"); B0(L, [cx, y - 0.03, z + 0.03], [w, 0.075, ESC.g + 0.06], "#A8623A", "bois"); }
  bx(L, [cx, ESC_HAUT / 2, (ESC_Z + PALIER) / 2], [w, ESC_HAUT, ESC_Z - PALIER], "#A8623A", "bois", undefined, null, undefined, "palier");
  const l = SALON.zf - PALIER; pan(L, [ESC.x0, 0, SALON.zf], PI / 2, l, P, { nu: true }); pan(L, [ESC.x1, 0, PALIER], -PI / 2, l, P, { nu: true }); pan(L, [ESC.x0 - 0.3, 0, PALIER], 0, w + 0.6, P, { nu: true });
  for (const x of [ESC.x0, ESC.x1]) B0(L, [x, PLAF / 2 + 0.6, SALON.zf + 0.02], [0.2, PLAF - 1.2, 0.14], CREME, "bois");
  // la porte du palier, une lampe, une rampe de chaque côté
  bx(L, [cx, ESC_HAUT + 1.7, PALIER + 0.05], [1.5, 3.4, 0.1], "#3E8A7E", "bois", undefined, null, undefined, N); for (const y of [0.95, 2.45]) B0(L, [cx, ESC_HAUT + y, PALIER + 0.12], [1.04, 1.16, 0.05], "#4EA294", "bois"); for (const s of [-1, 1]) B0(L, [cx + s * 0.83, ESC_HAUT + 1.72, PALIER + 0.07], [0.17, 3.5, 0.18], CREME, "bois"); B0(L, [cx, ESC_HAUT + 3.5, PALIER + 0.07], [1.9, 0.2, 0.2], CREME, "bois"); sp(L, [cx + 0.56, ESC_HAUT + 1.55, PALIER + 0.2], [0.15, 0.15, 0.15], OR, "metal");
  for (const s of [-1, 1]) { const x = s < 0 ? ESC.x0 + 0.13 : ESC.x1 - 0.13; bx(L, [x, 0.72, ESC.z0 + 0.16], [0.24, 1.44, 0.24], "#8E4E2C", "bois", undefined, null, undefined, "poteau"); sp(L, [x, 1.56, ESC.z0 + 0.16], [0.34, 0.34, 0.34], OR, "metal"); tube(L, [x, 1.32, ESC.z0 + 0.16], [x, ESC_HAUT + 1.2, ESC_Z], 0.13, "#8E4E2C", "bois"); for (let i = 0; i < ESC.n; i += 1) tube(L, [x, (i + 1) * ESC.h, ESC.z0 - (i + 0.5) * ESC.g], [x, (i + 1) * ESC.h + 0.98, ESC.z0 - (i + 0.5) * ESC.g], 0.06, CREME, "bois"); }
}
/** `soir` : la même pièce, autour du guéridon au tricot. */
function salon(soir: boolean): ListeO {
  const L = liste(), P = ROSE; piece(L, SALON, P, "#C98448", { trou: [ESC.x0, ESC.x1] }); escalier(L, P);
  relique(L, AUTEL); pq(L, [AUTEL[0], 3.22, SALON.zf + 0.03], [1.5, 0.56], texSigne(["LE WIFI"], "#FFF6DC", "#B8242E", 0.38), {}); B0(L, [AUTEL[0], 3.22, SALON.zf + 0.0], [1.66, 0.72, 0.05], OR, "metal"); for (const s of [-1, 1]) B0(L, [AUTEL[0] + s * 0.8, 1.95, SALON.zf + 0.12], [0.16, 2.0, 0.12], "#8E1E3A", "tissu"); napperon(L, [AUTEL[0], H_AUTEL + 0.008, AUTEL[2]], 1.5);
  // le buffet, sa vaisselle, ses napperons
  const X = -4.35; commode(L, repere([X, 0, -3.95], 0), [1.5, 1.5, 0.9], "#8A5230", 3); napperon(L, [X, 1.53, -3.95], 1.1); for (let i = 0; i < 4; i++) bibelot(L, [X - 0.5 + i * 0.34, 1.52, -3.95], i + (soir ? 2 : 0));
  // à droite : lampe, plante, table basse aux biscuits
  plante(L, [4.7, 0, 0.5], 2.0, 0, "#3A86E0", 1); lampadaireSalon(L, [4.75, 0, -4.05], 1, "#FFE0A0"); radiateur(L, repere([-5.0, 0, 0.4], PI / 2), 1.7, 1.0); fenetre(L, [SALON.x0 + 0.04, 3.4, 0.4], PI / 2, 2.0, 2.4, { dehors: soir ? "#4A4A9A" : "#A8DCF8", lum: soir ? 0.7 : 1.15, rideau: "#FFE2A8" });
  tapis(L, [0, 0, 1.6], [4.6, 4.4], "#7A3E9A", "#F6C860"); lampe(L, -2.1, 5.3, -0.9, "#2FB3A6"); lampe(L, 2.35, 5.5, 0.3, "#F2B83A"); lampe(L, -0.1, 9.2, -8.8, "#E8607A");
  if (!soir) { // un petit guéridon aux biscuits, au premier plan à gauche ; un pouf à pompons
    cy(L, [-2.35, 0.42, 2.6], [0.9, 0.08, 0.9], "#8E5630", "bois", undefined, null, undefined, "table basse"); cy(L, [-2.35, 0.2, 2.6], [0.16, 0.4, 0.16], "#6A3A22", "bois", undefined, null, undefined, N); napperon(L, [-2.35, 0.47, 2.6], 0.84); tasse(L, [-2.5, 0.47, 2.7], "#FFF6E4"); cy(L, [-2.15, 0.53, 2.5], [0.36, 0.13, 0.36], "#3A86E0", "metal", undefined, null, undefined, N); for (let i = 0; i < 4; i++) cy(L, [-2.2 + 0.09 * (i % 2), 0.62 + 0.03 * i, 2.45 + 0.08 * (i >> 1)], [0.17, 0.05, 0.17], "#E0A050", "bois", undefined, null, undefined, N);
    cy(L, [2.5, 0.24, 2.35], [0.95, 0.46, 0.95], "#2FA3A6", "tissu", undefined, null, undefined, "pouf"); for (let i = 0; i < 10; i++) sp(L, [2.5 + 0.47 * Math.sin(i * 0.63), 0.06, 2.35 + 0.47 * Math.cos(i * 0.63)], [0.11, 0.11, 0.11], CREME, "laine");
  } else { // le guéridon du tricot, la chaise de mamie, le panier à laine
    const g = GUER; cy(L, [g[0], 0.05, g[2]], [0.8, 0.1, 0.8], "#6A3A22", "bois", undefined, null, undefined, "guéridon"); cy(L, [g[0], H_GUER / 2, g[2]], [0.16, H_GUER - 0.1, 0.16], "#7E4A2A", "bois", undefined, null, undefined, "guéridon"); cy(L, [g[0], H_GUER - 0.05, g[2]], [R_GUER * 2, 0.1, R_GUER * 2], "#9A5E34", "bois", undefined, null, undefined, "guéridon"); napperon(L, [g[0], H_GUER + 0.008, g[2]], 1.12);
    chaise(L, tr(repere(MA9, RY9), [0, 0, 0.0]), 0.46 * EM, "#8E4E2C", "bois", "#E0508E"); const q: V3 = [-1.95, 0, 1.75]; cy(L, [q[0], 0.2, q[2]], [0.74, 0.4, 0.74], "#C89050", "bois", undefined, null, undefined, "panier"); for (let i = 0; i < 6; i++) sp(L, [q[0] + 0.19 * Math.sin(i * 1.3), 0.42 + 0.08 * (i % 2), q[2] + 0.19 * Math.cos(i * 1.3)], [0.32, 0.32, 0.32], ["#E8443A", "#2FA3A6", "#F2B83A", "#8A5AC8", "#F28AB0", "#3A86E0"][i], "laine");
  }
  return L;
}

// ------------------------------------------------------------------ Dans ma ville
/** Neuf fenêtres : colonne 0..2, étage 0..2 (centre, face vers nous). */
export const FEN = (i: number): V3 => [-2.35 + (i % 3) * 2.35, 3.05 + Math.floor(i / 3) * 2.75, -3.55];
export const BANC3: V3 = [1.0, 0, -0.45];
function rue(): ListeO {
  const L = liste(); sol(L, 0, 4, 40, 26, "#B8A088", "pave"); bx(L, [0, 0.07, -2.35], [16, 0.14, 2.3], "#D8CCB8", "beton", undefined, null, undefined, "trottoir");
  // la grande façade
  bx(L, [0, 5.6, -5.3], [8.2, 11.2, 3.4], "#F2C47A", "platre", undefined, null, undefined, "maison"); B0(L, [0, 0.55, -3.56], [8.3, 1.1, 0.1], "#C8784A", "pierre"); for (const y of [4.45, 7.2]) B0(L, [0, y, -3.52], [8.3, 0.16, 0.18], CREME, "pierre"); B0(L, [0, 11.2, -3.6], [8.7, 0.4, 0.8], CREME, "pierre"); bx(L, [0, 12.1, -5.0], [8.8, 0.24, 3.4], "#B8503A", "beton", [0.5, 0, 0], null, undefined, N);
  for (let i = 0; i < 9; i++) { const [x, y, z] = FEN(i); B0(L, [x, y, z - 0.02], [1.66, 1.86, 0.06], "#FFD48A", "lum", null, undefined, 0.62); for (const s of [-1, 1]) { B0(L, [x + s * 0.88, y, z + 0.07], [0.13, 2.0, 0.18], CREME, "bois"); B0(L, [x + s * 1.02, y, z + 0.1], [0.24, 1.86, 0.1], ["#2E8AA0", "#C8443A", "#3E9A62"][Math.floor(i / 3)], "bois"); B0(L, [x + s * 0.62, y + 0.2, z + 0.05], [0.3, 1.5, 0.05], "#FFFFFF", "tissu"); } B0(L, [x, y + 0.98, z + 0.07], [1.9, 0.13, 0.18], CREME, "bois"); B0(L, [x, y - 0.98, z + 0.24], [2.0, 0.14, 0.56], CREME, "pierre"); for (let k = 0; k < 4; k++) { const X = x + (k < 2 ? -0.86 + 0.2 * k : 0.66 + 0.2 * (k - 2)); sp(L, [X, y - 0.8, z + 0.34], [0.26, 0.26, 0.26], "#4E9A46", "laine"); sp(L, [X, y - 0.7, z + 0.38], [0.17, 0.17, 0.17], FLEURS[(i + k) % 4], "laine"); } }
  bx(L, [-2.6, 1.0, -3.5], [1.3, 1.95, 0.1], "#2E6E74", "bois", undefined, null, undefined, N); B0(L, [-2.6, 1.0, -3.44], [0.9, 1.5, 0.05], "#3E8A90", "bois"); sp(L, [-2.15, 1.0, -3.38], [0.13, 0.13, 0.13], OR, "metal");
  maison(L, repere([-8.0, 0, -2.0], 0.62), { l: 6.4, h: 7.4, p: 5, c: "#7AB8C8", toit: "#8A4438", volets: "#F2E4C8", porte: "#C8443A", lum: () => 0.6, etages: 2 }); maison(L, repere([8.0, 0, -2.0], -0.62), { l: 6.4, h: 8.2, p: 5, c: "#E88A78", toit: "#7A4438", volets: "#3E7E8A", porte: "#2E6E4A", lum: () => 0.6, etages: 2 });
  for (let i = 0; i < 6; i++) { const [x, z] = [[-0.5, 2.6], [-0.5, 3.25], [-0.83, 3.9], [-0.17, 3.9], [-0.5, 4.55], [-0.5, 5.2]][i], c = ["#FFFFFF", "#FFD84A", "#FF9AC0"][i % 3]; for (const s of [-1, 1]) { B0(L, [x + s * 0.3, 0.012, z], [0.05, 0.03, 0.62], c, "mat"); B0(L, [x, 0.012, z + s * 0.3], [0.62, 0.03, 0.05], c, "mat"); } sp(L, [x + 0.1 * (i % 2 ? 1 : -1), 0.02, z], [0.2, 0.03, 0.2], c, "mat"); }
  banc(L, repere(BANC3, -0.2), 2.5, "#9A5E34", 0.38); lampadaire(L, [-3.3, 0, 0.3], 0.5, 1, 5.4); pancarte(L, [-1.95, 0, -1.6], 0.12, [1.75, 0.82], texSigne(["RUE DES", "MAMIES"], "#1E4AA0", "#FFFFFF", 0.46), 3.15);
  arbre(L, [4.6, 0, -1.4], 5.6, 0, { c: "#5EA84A", g: 2 }); touffes(L, 4.6, -1.3, 1.6, 1.2, 10, 0, "#5E9A46", 0.02, 3); for (const x of [-1.5, 3.2]) { cy(L, [x, 0.3, -2.7], [0.6, 0.5, 0.6], "#C8643A", "beton", undefined, null, undefined, N); for (let i = 0; i < 6; i++) sp(L, [x + 0.2 * Math.sin(i), 0.68 + 0.08 * (i % 2), -2.7 + 0.2 * Math.cos(i)], [0.26, 0.26, 0.26], i % 2 ? "#4E9A46" : FLEURS[i % 4], "laine"); }
  return L;
}

// ------------------------------------------------------------------ La galerie des dix-sept
function galerie(): ListeO {
  const L = liste(), P = VERTP, x0 = -7, x1 = MEDOR2 + 6.5, w = x1 - x0, cx = (x0 + x1) / 2, zm = CADRE_Z - 0.15; sol(L, cx, 5, w + 0.6, 14, "#B87A44"); bx(L, [cx, PLAF + 0.1, 5], [w + 0.6, 0.2, 14], "#F4ECE0", "sans", undefined, null, undefined, N);
  pan(L, [x0, 0, zm], 0, w, P); pan(L, [x0, 0, 12], PI / 2, 12 - zm, P); pan(L, [x1, 0, zm], -PI / 2, 12 - zm, P);
  const n = Math.ceil(w / 5.5); for (let i = 0; i < n; i++) { const l = w / n, x = x0 + (i + 0.5) * l; B0(L, [x, 0.025, 1.0], [l, 0.05, 2.7], "#B8283E", "laine"); for (const s of [-1, 1]) B0(L, [x, 0.034, 1.0 + s * 1.2], [l, 0.05, 0.1], OR, "laine"); }
  for (let i = 0; i <= 16; i++) { const x = cadreX(i) + PAS2; B0(L, [x, 5.0, zm + 0.08], [0.14, 0.5, 0.12], OR, "metal"); sp(L, [x, 5.2, zm + 0.24], [0.28, 0.38, 0.28], "#FFE4A8", "lum", undefined, null, 1.5); if (i % 2) { bx(L, [x, 0.95, zm + 0.26], [0.86, 0.09, 0.44], "#8E5630", "bois", undefined, null, undefined, "console"); for (const s of [-1, 1]) B0(L, [x + s * 0.34, 0.47, zm + 0.26], [0.08, 0.92, 0.08], "#7E4A2A", "bois"); bibelot(L, [x - 0.16, 1.0, zm + 0.26], i); bibelot(L, [x + 0.2, 1.0, zm + 0.26], i + 1); } }
  // la niche de Médor Deux : rideaux rouges, cordon, plaque
  const X = MEDOR2; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) B0(L, [X + s * (1.62 + i * 0.2), 3.4, zm + 0.14 + 0.06 * (i % 2)], [0.22, 5.8, 0.14], i % 2 ? "#8E1426" : "#B81E34", "tissu"); B0(L, [X, 6.35, zm + 0.2], [4.7, 0.5, 0.3], "#B81E34", "tissu"); B0(L, [X, 6.08, zm + 0.36], [4.7, 0.12, 0.06], OR, "metal");
  bx(L, [X, 1.36, zm + 0.1], [2.05, 0.62, 0.1], "#6A3A22", "bois", undefined, null, undefined, N); pq(L, [X, 1.36, zm + 0.17], [1.9, 0.5], texSigne(["MÉDOR DEUX"], "#F0C24A", "#3A1E14", 0.27), {}); for (const s of [-1, 1]) { const z = zm + 0.95, x = X + s * 1.75; cy(L, [x, 0.06, z], [0.44, 0.1, 0.44], OR, "metal", undefined, null, undefined, N); cy(L, [x, 0.62, z], [0.09, 1.2, 0.09], OR, "metal", undefined, null, undefined, N); sp(L, [x, 1.25, z], [0.2, 0.2, 0.2], OR, "metal"); }
  // des pantoufles mâchouillées, un os et des feuilles tombées, devant la pile de classeurs
  { const x = 6.5 * PAS + 1.15, z = 3.2, O = tr(null, [x - 0.95, 0.13, z + 0.5], [0, -0.45, 0]); B0(L, [0, 0, 0], [0.62, 0.14, 0.15], "#FFF6DC", "lisse", O); for (const s of [-1, 1]) for (const q of [-1, 1]) sp(L, [s * 0.34, 0, q * 0.1], [0.24, 0.2, 0.22], "#FFF6DC", "lisse", undefined, O); for (const [dx, dz, a] of [[0.1, 0.9, 0.5], [0.62, 0.35, -0.7]] as const) { const M = tr(null, [x + dx, 0.0, z + dz], [0, a, 0]); B0(L, [0, 0.05, 0], [0.26, 0.1, 0.6], "#7A2A48", "mat", M); B0(L, [0, 0.15, 0.14], [0.27, 0.16, 0.32], "#E0508E", "tissu", M); sp(L, [0, 0.25, 0.2], [0.13, 0.12, 0.13], CREME, "laine", undefined, M); } for (const [dx, dz, a] of [[-0.35, -0.1, 0.4], [-0.6, 1.5, -0.3], [0.95, 1.3, 0.8]] as const) B0(L, [x + dx, 0.02, z + dz], [0.42, 0.03, 0.56], "#FFF6E4", "papier", null, [0, a, 0]); }
  // devant lui : sa gamelle d'or, son os, sa balle
  { const z = 3.3; cy(L, [X - 0.62, 0.13, z], [0.86, 0.22, 0.86], OR, "metal", undefined, null, undefined, N); cy(L, [X - 0.62, 0.245, z], [0.68, 0.03, 0.68], "#6A3A22", "mat", undefined, null, undefined, N); for (let i = 0; i < 9; i++) sp(L, [X - 0.62 + 0.2 * Math.sin(i * 2.4) * (i % 3 ? 1 : 0.4), 0.28, z + 0.2 * Math.cos(i * 2.4) * (i % 3 ? 1 : 0.4)], [0.17, 0.13, 0.17], i % 2 ? "#A8643A" : "#C8844A", "mat"); const O = tr(null, [X + 0.66, 0.13, z + 0.3], [0, 0.5, 0]); B0(L, [0, 0, 0], [0.7, 0.15, 0.16], "#FFF6DC", "lisse", O); for (const s of [-1, 1]) for (const q of [-1, 1]) sp(L, [s * 0.38, 0.0, q * 0.11], [0.26, 0.22, 0.24], "#FFF6DC", "lisse", undefined, O); sp(L, [X + 1.5, 0.2, z - 0.6], [0.4, 0.4, 0.4], "#E8443A", "lisse"); }
  return L;
}
const PAS2 = 1.15;

// ------------------------------------------------------------------ Le champ
export const TRACT: V3 = [0.55, 0, -2.4], RYT = -0.32;
/** Repère de la plaque du tracteur (centre). */
export const MT: M4 = tr(null, TRACT, [0, RYT, 0]), PLAQUE: V3 = [0, 0.86, 1.74];
function champ(): ListeO {
  const L = liste(); sol(L, 0, 2, 60, 60, "#7A5A3A", "beton"); B0(L, [0, 0.0, -16], [60, 0.4, 24], "#6A9A46", "herbe"); for (const [x, z, s] of [[-9, -24, 12], [6, -28, 16], [16, -22, 11]]) sp(L, [x, -1, z], [s * 2, s * 0.62, s], "#5E8E42", "herbe");
  for (let i = 0; i < 9; i++) for (let k = 0; k < 5; k++) B0(L, [-8 + i * 2 + (k % 2) * 0.1, 0.03, -3 + k * 3.4], [0.5, 0.16, 3.3], "#6A4A2E", "beton");
  // le tracteur : à l'arrêt depuis des lustres
  const M = MT, R = "#B8492A", rouille = "#8A4A2A", W = (x: number, z: number, d: number, e: number) => { cy(L, [x, d / 2, z], [d, e, d], "#26242A", "mat", [0, 0, PI / 2], M, undefined, "tracteur"); cy(L, [x, d / 2, z], [d * 0.56, e + 0.04, d * 0.56], "#D8A83A", "tole", [0, 0, PI / 2], M, undefined, N); cy(L, [x, d / 2, z], [d * 0.2, e + 0.12, d * 0.2], rouille, "metal", [0, 0, PI / 2], M, undefined, N); for (let i = 0; i < 14; i++) { const a = (i / 14) * 2 * PI; B0(L, [x, d / 2 + (d / 2) * Math.cos(a), z + (d / 2) * Math.sin(a)], [e + 0.02, 0.12, 0.2], "#1E1C22", "mat", M, [a, 0, 0]); } };
  W(-1.12, -1.3, 2.5, 0.62); W(1.12, -1.3, 2.5, 0.62); W(-0.86, 1.05, 1.25, 0.4); W(0.86, 1.05, 1.25, 0.4);
  bx(L, [0, 1.42, 0.55], [1.02, 1.0, 2.2], R, "tole", undefined, M, undefined, "tracteur"); B0(L, [0, 1.98, 0.5], [0.8, 0.16, 2.1], nuance(R, 1.12), "tole", M); bx(L, [0, 1.15, -1.1], [1.1, 0.9, 1.5], rouille, "tole", undefined, M, undefined, "tracteur"); for (let i = 0; i < 5; i++) B0(L, [0, 1.14 + i * 0.16, 1.665], [0.74, 0.07, 0.04], "#3A2A22", "metal", M); for (const s of [-1, 1]) { cy(L, [s * 0.4, 1.86, 1.72], [0.3, 0.12, 0.3], "#D8C8A0", "lisse", [PI / 2, 0, 0], M, undefined, N); B0(L, [s * 1.05, 2.6, -1.3], [0.7, 0.12, 1.5], R, "tole", M, [0, 0, s * -0.12]); }
  cy(L, [0.34, 2.75, 0.75], [0.15, 1.6, 0.15], "#4A3A32", "metal", undefined, M, undefined, N); cy(L, [0.34, 3.56, 0.75], [0.26, 0.1, 0.26], "#4A3A32", "metal", [0.3, 0, 0], M, undefined, N); cy(L, [0, 2.45, -0.45], [0.8, 0.06, 0.8], "#26242A", "lisse", [-0.7, 0, 0], M, undefined, N); B0(L, [0, 2.1, -1.35], [0.8, 0.16, 0.7], "#3E2A20", "cuir", M); B0(L, [0, 2.5, -1.7], [0.8, 0.7, 0.14], "#3E2A20", "cuir", M);
  bx(L, [0, PLAQUE[1], 1.66], [1.24, 0.6, 0.1], rouille, "tole", undefined, M, undefined, N); pq(L, [0, PLAQUE[1], 1.715], [1.12, 0.5], texPlaque(), { M });
  // clôture, épouvantail, saule, flaques
  for (let i = 0; i < 7; i++) { bx(L, [-9 + i * 3, 0.75, -7.5], [0.2, 1.5, 0.2], "#7A5A3E", "bois", undefined, null, undefined, "clôture"); if (i < 6) for (const y of [0.6, 1.15]) B0(L, [-7.5 + i * 3, y, -7.5], [3.0, 0.14, 0.09], "#8E6A48", "bois", null, [0, 0, 0.03 * (i % 2 ? 1 : -1)]); }
  const e: V3 = [-2.75, 0, -4.4]; tube(L, e, [e[0], 3.3, e[2]], 0.13, "#7A5A3E", "bois"); tube(L, [e[0] - 1.0, 2.2, e[2]], [e[0] + 1.0, 2.3, e[2]], 0.12, "#7A5A3E", "bois"); B0(L, [e[0], 1.95, e[2]], [0.9, 1.1, 0.4], "#3A6AB8", "tissu"); for (const s of [-1, 1]) B0(L, [e[0] + s * 0.66, 2.24, e[2]], [0.6, 0.34, 0.34], "#3A6AB8", "tissu"); B0(L, [e[0], 2.95, e[2]], [0.68, 0.7, 0.6], "#E8D0A0", "tissu"); B0(L, [e[0], 3.35, e[2]], [1.2, 0.08, 1.1], "#D8A83A", "bois"); B0(L, [e[0], 3.55, e[2]], [0.6, 0.36, 0.56], "#D8A83A", "bois"); for (const s of [-1, 1]) sp(L, [e[0] + s * 0.16, 3.0, e[2] + 0.31], [0.12, 0.12, 0.05], "#2A1A1E", "lisse"); B0(L, [e[0], 2.8, e[2] + 0.31], [0.3, 0.05, 0.03], "#2A1A1E", "mat");
  arbre(L, [6.2, 0, -9], 6.4, 0, { c: "#4E7E3E", g: 1 }); arbre(L, [-7.4, 0, -10], 5.6, 0, { c: "#5E8E42", g: 4 }); touffes(L, 0, -5.6, 16, 2.4, 60, 0, "#6A9A46", 0.02, 5); touffes(L, -3.2, 2.2, 2.6, 5, 26, 0, "#7AA050", 0.0, 9); touffes(L, 3.4, 2.4, 2.4, 5, 26, 0, "#7AA050", 0.0, 19);
  for (const [x, z, l, p] of [[-1.7, 2.7, 1.5, 0.8], [1.9, 3.3, 1.7, 0.9], [0.2, 4.3, 1.9, 0.7]]) { cy(L, [x, 0.012, z], [l, 0.02, p], "#8AA0B4", "lisse", undefined, null, undefined, N); }
  return L;
}

// ------------------------------------------------------------------ Le salon des cousins : Noël ET Pâques
export const SAPIN: V3 = [-3.75, 0, -4.6];
function cousins(): ListeO {
  const L = liste(), C = COUSINS; piece(L, C, BLEU, "#B87842"); const t = SAPIN;
  cy(L, [t[0], 0.28, t[2]], [0.95, 0.56, 0.95], "#C8242E", "tissu", undefined, null, undefined, "sapin"); cy(L, [t[0], 0.9, t[2]], [0.3, 0.9, 0.3], "#6A4A32", "bois", undefined, null, undefined, "sapin"); for (let i = 0; i < 6; i++) { const y = 1.25 + i * 0.72, d = 2.9 * (1 - i / 6.6); cy(L, [t[0], y, t[2]], [d, 0.5, d], i % 2 ? "#2E7E46" : "#266E3C", "laine", undefined, null, undefined, i < 2 ? "~sapin" : N); cy(L, [t[0], y + 0.34, t[2]], [d * 0.72, 0.34, d * 0.72], "#32884C", "laine", undefined, null, undefined, N); for (let k = 0; k < 8 - i; k++) { const a = k * (6.283 / (8 - i)) + i, x = t[0] + d * 0.5 * Math.sin(a), z = t[2] + d * 0.5 * Math.cos(a), oeuf = (i + k) % 2; sp(L, [x, y - 0.1, z], oeuf ? [0.22, 0.3, 0.22] : [0.22, 0.22, 0.22], ["#FFD84A", "#E8443A", "#7AD0F0", "#F28AB0"][(i + k) % 4], "lisse"); if (oeuf) cy(L, [x, y - 0.1, z], [0.228, 0.06, 0.228], "#FFFFFF", "lisse", undefined, null, undefined, N); } } sp(L, [t[0], 5.45, t[2]], [0.44, 0.44, 0.44], "#FFE070", "lum", undefined, null, 1.7);
  for (let i = 0; i < 9; i++) { const a = i < 5 ? -1.1 + i * 0.34 : 1.75 + (i - 5) * 0.34, x = t[0] + 1.2 * Math.sin(a), z = t[2] + 1.2 * Math.cos(a); if (i % 3 === 1) { bx(L, [x, 0.24, z], [0.6, 0.48, 0.5], ["#E8443A", "#F2B83A", "#8A5AC8"][i % 3], "papier", [0, a, 0], null, undefined, N); B0(L, [x, 0.24, z], [0.12, 0.5, 0.52], "#FFFFFF", "tissu", null, [0, a, 0]); } else { sp(L, [x, 0.2, z], [0.32, 0.42, 0.32], ["#F28AB0", "#7AD0F0", "#FFD84A"][i % 3], "lisse"); cy(L, [x, 0.2, z], [0.33, 0.07, 0.33], "#FFFFFF", "lisse", undefined, null, undefined, N); } }
  B0(L, [-0.4, 4.75, C.zf + 0.08], [2.8, 1.36, 0.06], "#FFF6DC", "tissu"); pq(L, [-0.4, 4.75, C.zf + 0.125], [2.7, 1.28], texSigne(["JOYEUSES", "PÂQUES"], "#FFF6DC", "#D8372E", 0.46), {}); for (const s of [-1, 1]) tube(L, [-0.4 + s * 1.38, 5.4, C.zf + 0.08], [-0.4 + s * 1.6, 6.0, C.zf + 0.05], 0.03, "#8A6A3A");
  canape(L, repere([1.0, 0, -5.86], 0), 3.6, "#E8B03E", 0.46, ["#E8443A", "#2EA86A"]); fenetre(L, [3.6, 3.0, C.zf + 0.04], 0, 1.7, 2.4, { dehors: "#FFE0A8", lum: 1.0, rideau: "#F28A6A" }); lampadaireSalon(L, [4.6, 0, -4.3], 1, "#FFE0A0"); plante(L, [-4.7, 0, -1.2], 1.9, 0, "#F2B83A", 3); commode(L, repere([4.85, 0, -1.2], -PI / 2), [1.9, 1.2, 0.8], "#8A5230", 2); for (let i = 0; i < 3; i++) bibelot(L, [4.8, 1.24, -1.7 + i * 0.5], i + 1);
  for (const [w, l, y, k] of [[7.2, 8.4, 0.02, 0], [6.1, 6.6, 0.026, 1], [5.0, 5.0, 0.032, 0]] as const) for (const s of [-1, 1]) B0(L, [0, y, -1.2 + (s * l) / 4], [w, 0.05, l / 2], k ? "#FFE2A8" : "#D8443A", "laine"); lampe(L, 0, 6.3, -1.6, "#F2B83A"); lampe(L, -3.4, 7.2, 0.8, "#E8607A"); lampe(L, 3.4, 7.2, 0.8, "#2FB3A6");
  for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.3, x = 1.05 * Math.sin(a) * (1 + 0.4 * alea(i)), z = -1.3 + 1.25 * Math.cos(a); if (i % 3 === 0) { cy(L, [x, 0.12, z], [0.34, 0.16, 0.34], "#FFF6E4", "lisse", undefined, null, undefined, N); } else if (i % 3 === 1) bx(L, [x, 0.13, z], [0.5, 0.18, 0.36], "#E8C080", "papier", [0, a, 0], null, undefined, N); else sp(L, [x, 0.13, z], [0.18, 0.2, 0.18], "#C87ADA", "lisse"); }
  return L;
}

// ------------------------------------------------------------------ LA VILLE CLAVIER
/** Une touche : 2 u de côté, dessus à y = 0, pied à −PRO ; rues de 1,5 u. */
export const PRO = 7, COTE = 2.0, RUEL = 1.35, RANGS = ["AZERTY", "QSDFGH", "WXCVBN", "UIOPLM", "JK;:!?"];
export type Touche = { l: string; x: number; z: number; j: number; i: number };
export const TOUCHES: Touche[] = RANGS.flatMap((r, j) => [...r].map((l, i) => ({ l, x: (i - 2.5) * (COTE + RUEL) + (j % 2 ? 0.9 : 0) - 0.45, z: 0.6 - j * (COTE + RUEL), j, i })));
/** La case vide : c'est là qu'il devrait être. */
export const ravin = (q: Touche) => q.j === 1 && q.i === 2;
function touches(): ListeO {
  const L = liste(); bx(L, [0, -PRO - 0.2, -8], [60, 0.4, 60], "#26306A", "mat", undefined, null, undefined, "fond");
  const tour = (l: string, x: number, z: number, g: number, h: number) => { const c = ["#33408C", "#3A3680", "#2C4C96"][g % 3]; bx(L, [x, -PRO / 2 + h / 2 - 0.14, z], [COTE - 0.1, PRO + h - 0.28, COTE - 0.1], c, "lisse", undefined, null, undefined, "touche"); bx(L, [x, h - 0.17, z], [COTE + 0.06, 0.34, COTE + 0.06], "#F4E8D0", "lisse", undefined, null, undefined, "touche"); B0(L, [x, h - 0.012, z], [COTE - 0.34, 0.05, COTE - 0.34], "#FFF6E4", "lisse"); if (l) pq(L, [x, h + 0.018, z], [1.3, 1.3], texLettre(l, "#D8372E"), { r: [-PI / 2, 0, 0], alpha: true }); pq(L, [x, -PRO / 2 + h / 2 - 0.2, z + COTE / 2 - 0.045], [COTE - 0.2, PRO + h - 0.5], texFenetres(g % 4, c), { brut: 0.85 }); for (const s of [-1, 1]) if (z > -8) pq(L, [x + s * (COTE / 2 - 0.045), -PRO / 2 + h / 2 - 0.2, z], [COTE - 0.2, PRO + h - 0.5], texFenetres((g + 2) % 4, c), { r: [0, s * PI / 2, 0], brut: 0.6 }); };
  TOUCHES.forEach((q, n) => { if (!ravin(q)) tour(q.l, q.x, q.z, n, 0); }); for (let i = 0; i < 9; i++) tour("0123456789"[i], (i - 4) * (COTE + RUEL) - 0.45, 0.6 - 5 * (COTE + RUEL) - 0.6, i + 3, 1.4 + 0.9 * alea(i)); for (let i = 0; i < 9; i++) tour("", (i - 4) * (COTE + RUEL) + 0.8, 0.6 - 6.4 * (COTE + RUEL), i + 5, 3 + 2.4 * alea(i * 3));
  // l'avis de recherche, planté sur une touche
  const a = TOUCHES.find((q) => q.l === "R")!; for (const s of [-1, 1]) cy(L, [a.x + 0.35 + s * 0.42, 0.9, a.z - 0.62], [0.09, 1.8, 0.09], "#D8DCE4", "metal", undefined, null, undefined, N); bx(L, [a.x + 0.35, 1.72, a.z - 0.6], [1.24, 1.56, 0.08], "#E8E0D0", "tole", undefined, null, undefined, "panneau"); pq(L, [a.x + 0.35, 1.72, a.z - 0.55], [1.14, 1.46], texAvis(), {});
  return L;
}

// ------------------------------------------------------------------ La cuisine, la nuit
export const FENK: V3 = [1.75, 4.05, CUISINE.zf + 0.06], LFK: [number, number] = [2.4, 2.5];
function cuisine(): ListeO {
  const L = liste(), C = CUISINE, P = OCRE; piece(L, C, P, "#C8B49A", { k: "carrelage" });
  // plan de travail, cuisinière, placards
  for (let i = 0; i < 4; i++) { const x = -4.05 + i * 1.3; bx(L, [x, 0.72, C.zf + 0.48], [1.28, 1.44, 0.9], i === 2 ? "#F4F0E8" : "#3E8A90", i === 2 ? "tole" : "bois", undefined, null, undefined, "meuble"); B0(L, [x, 0.66, C.zf + 0.945], [1.06, 1.0, 0.04], i === 2 ? "#2A2A34" : "#4EA2A8", i === 2 ? "lisse" : "bois"); B0(L, [x, 1.3, C.zf + 0.96], [0.5, 0.06, 0.06], OR, "metal"); } B0(L, [-2.1, 1.48, C.zf + 0.48], [5.3, 0.1, 1.0], "#F4ECDC", "pierre");
  cy(L, [-1.45, 1.78, C.zf + 0.48], [0.76, 0.5, 0.76], "#E8443A", "lisse", undefined, null, undefined, N); cy(L, [-1.45, 2.06, C.zf + 0.48], [0.8, 0.07, 0.8], "#C8342A", "lisse", undefined, null, undefined, N); sp(L, [-1.45, 2.15, C.zf + 0.48], [0.13, 0.13, 0.13], "#2A2A34", "lisse"); for (let i = 0; i < 3; i++) bibelot(L, [-4.2 + i * 0.5, 1.54, C.zf + 0.44], i * 2 + 1);
  B0(L, [-3.0, 4.6, C.zf + 0.3], [3.2, 0.12, 0.6], "#8E5630", "bois"); for (let i = 0; i < 6; i++) { cy(L, [-4.3 + i * 0.52, 4.92, C.zf + 0.32], [0.32, 0.5, 0.32], ["#E8443A", "#2FA3A6", "#FFF4DE"][i % 3], "lisse", undefined, null, undefined, N); cy(L, [-4.3 + i * 0.52, 5.2, C.zf + 0.32], [0.34, 0.07, 0.34], "#8E5630", "bois", undefined, null, undefined, N); }
  // frigo rond, sans marque, aimants-chiens
  bx(L, [4.05, 1.75, C.zf + 0.62], [1.5, 3.5, 1.2], "#F28A78", "lisse", undefined, null, undefined, "frigo"); B0(L, [4.05, 2.35, C.zf + 1.23], [1.4, 0.05, 0.03], "#B85A4A", "lisse"); B0(L, [3.5, 2.75, C.zf + 1.27], [0.09, 0.6, 0.1], "#E8ECF0", "metal"); for (let i = 0; i < 5; i++) sp(L, [3.75 + 0.2 * i, 1.5 + 0.3 * (i % 2), C.zf + 1.23], [0.18, 0.18, 0.07], FLEURS[i % 4], "lisse");
  // la fenêtre (le ciel et les feux sont dans effets) : cadre et rideaux
  const [x, y, z] = FENK, [l, h] = LFK; for (const s of [-1, 0, 1]) B0(L, [x + (s * l) / 2, y, z + 0.06], [0.12, h + 0.12, 0.16], CREME, "bois"); for (const s of [-1, 1]) { B0(L, [x, y + (s * h) / 2, z + 0.06], [l + 0.12, 0.12, 0.16], CREME, "bois"); for (let i = 0; i < 3; i++) B0(L, [x + s * (l / 2 + 0.1 + 0.13 * i), y, z + 0.18 + 0.05 * (i % 2)], [0.16, h + 0.5, 0.1], i % 2 ? "#D8423A" : "#F4604E", "tissu"); } B0(L, [x, y + h / 2 + 0.3, z + 0.2], [l + 0.9, 0.36, 0.18], "#F4604E", "tissu"); B0(L, [x, y - h / 2 - 0.12, z + 0.16], [l + 0.4, 0.12, 0.4], CREME, "bois");
  // la table (ses chaises : mobile), la nappe à carreaux
  const Q = repere(TAB); table(L, Q, TABS, "#8E5630", "bois"); B0(L, [0, TABS[1] + 0.012, 0], [TABS[0] - 0.1, 0.03, TABS[2] - 0.1], "#FFF6E8", "tissu", Q); for (let i = 0; i < 4; i++) { B0(L, [-0.6 + i * 0.4, TABS[1] + 0.03, 0], [0.13, 0.012, TABS[2] - 0.1], "#E8443A", "tissu", Q); if (i < 3) B0(L, [0, TABS[1] + 0.034, -0.45 + i * 0.45], [TABS[0] - 0.1, 0.012, 0.13], "#E8443A", "tissu", Q); }
  chaise(L, tr(repere(MAK, RYK), [0, 0, 0]), 0.46 * EM, "#3E8A90", "bois", "#F2B83A"); chaise(L, tr(repere(TIK, -RYK), [0, 0, 0]), 0.46 * ET, "#3E8A90", "bois", "#F2B83A");
  tapis(L, [0, 0, 1.6], [4.4, 2.9], "#2F6E74", "#FFE2A8"); lampe(L, 0, 5.35, 0.1, "#E8443A", 1.1); cadre(L, [-0.45, 6.6, C.zf + 0.02], 0, [1.1, 0.7], texSigne(["BON APPÉTIT"], "#FFF6DC", "#B8242E", 0.62), OR);
  return L;
}
export const fixe: (ou: string) => ListeO = memoLieu((ou) => ou === "salon" ? salon(false) : ou === "tricot" ? salon(true) : ou === "rue" ? rue() : ou === "galerie" ? galerie() : ou === "champ" ? champ() : ou === "cousins" ? cousins() : ou === "touches" ? touches() : cuisine());

/**
 * Lieu « maison » : tout le chapitre 2 (maman, le gâteau, la troisième part, la berceuse coupée, les dimanches), les fouilles du chapitre 3, la fin du chapitre 6.
 * Table des plans : `coupe.ts` ; décors fixes : `decor.ts` ; qui joue : `jeu.ts` ; objets : `objets.ts` ; textures : `toile.ts` ; caméras : `plans.ts` ; bruitages : `sons.ts`. PUR.
 */
import { eclats, neige, poussiere, suspension, vapeur } from "../../../atelier/decors";
import { bx, liste, sp, type ListeO } from "../../../atelier/dessin";
import type { Eclairage, Lampe } from "../../../atelier/Scene";
import type { Donnees } from "../../../atelier/temps";
import { PI, alea, borne, k01, lisse, mel, pt, tr, type V3 } from "../../../fleurs/poses";
import type { Boite } from "../../../physique/corps";
import { solidesDe } from "../../../physique/solides";
import { CHEMINEE, HEURE, MAISON_MAMAN, RY_MAISON, angle, chat, clocheBronze, cloches, envol, fenetres, frappes, fumee, gateau, halo, moufles, onde, partGateau, petiteCuillere, photo, vitraux, type LieuLC } from "../../commun";
import { H, K, age, deb, notesFin, notesMaman, ouA, sonneries, type Ou, type Seg } from "./coupe";
import { APPUI, A_ENF, A_GAT, A_MAMAN, A_TROIS, BUFFET, CHAT_F, CHEVET, CH_ENF, CRETE, E_ASS, E_GAT, HAUT, H_CHEV, H_LIT, H_TAB, LIT, MANTEAU_X, MOBILE, TAB, VASE, ZF, archeDe, clochesCrete, fixe, pivotCrete, porteEntree, tiroirs } from "./decor";
import { BOITE, COURSES, CREPES, CUILL, CUILL_RY, G_BOUGIES, PART_FIN, SALADIER, TOUR, cheval, crepe, eteint, jeu, ouvertA, pose, siege, soufflees } from "./jeu";
import { oeilFouilles } from "./plans";
import { HAUTEUR, B, C, assiette, bidule, boiteMusique, bol, bougie, crepes, empreinte, livre, mobileEtoiles, mottes, pelote, tasse2, vase, veilleuse } from "./objets";

// ------------------------------------------------------------------ Lumières : citron, nuit bleue, gris d'orage, hiver à la bougie
const la = (p: V3, c: string, i: number, dd = 12): Lampe => ({ p, c, i, dd });
const C0 = HEURE.citron, BEAU = HEURE.beau.ciel;
const CITRON_E: Eclairage = { ...C0, ciel: BEAU, envI: 0.34, hemi: ["#FFF6DC", "#D8A860", 0.82], soleil: { dir: [-0.5, 0.75, 0.75], c: "#FFECC0", i: 1.5, ombre: 0.5 }, appoint: ["#FFF6E4", 0.22], lampes: [la([1.2, 3.9, 0.9], "#FFE0A0", 8, 11), la([1.5, 3.1, -4.0], "#E8F4FF", 6, 8), la([-3.4, 3.4, -1.6], "#FFE2A8", 5, 9)] };
const FETE: Eclairage = { ...CITRON_E, hemi: ["#FFEBC4", "#C89850", 0.66], soleil: { ...CITRON_E.soleil, i: 1.0, c: "#FFDCA0" }, lampes: [la([1.86, 2.5, 0.2], "#FFB85A", 7, 7), la([1.2, 4.0, 1.4], "#FFD896", 6, 11), la([1.5, 3.1, -4.0], "#FFE4B8", 5, 8)] };
const MATIN: Eclairage = { ...C0, ciel: { ...HEURE.aube.ciel }, envI: 0.36, hemi: ["#E8EEFA", "#C8A468", 0.72], soleil: { dir: [0.28, 0.5, -0.82], c: "#FFE0A8", i: 3.0, ombre: 0.62 }, appoint: ["#F4F0FA", 0.26], lampes: [la([1.4, 2.9, -3.9], "#FFE6B8", 9, 9), la([-1.0, 3.2, 3.6], "#DCE6FA", 6, 11)] };
const SALON_H: Eclairage = { ...C0, ciel: HEURE.hiver.ciel, envI: 0.3, hemi: ["#FFE2C0", "#A86E46", 0.72], soleil: { dir: [0.4, 0.75, 0.75], c: "#FFDCB0", i: 1.2, ombre: 0.5 }, appoint: ["#FFEEDC", 0.2], lampes: [la([-9.6, 0.9, -3.9], "#FF8A3A", 9, 9), la([-6.2, 3.0, 0.2], "#FFD090", 7, 9), la([-9.8, 3.8, 2.2], "#FFDDB0", 6, 11)] };
const SALON_E: Eclairage = { ...C0, ciel: BEAU, envI: 0.34, hemi: ["#FFF0DC", "#B88654", 0.78], soleil: { dir: [0.45, 0.75, 0.7], c: "#FFE8C4", i: 1.5, ombre: 0.5 }, appoint: ["#FFF4E6", 0.22], lampes: [la([-10.2, 3.8, 1.6], "#FFE4BC", 7, 11), la([-12.4, 2.8, -4.2], "#EAF4FF", 6, 8), la([-6.9, 3.0, -4.1], "#EAF4FF", 4, 7)] };
const SOIR_E: Eclairage = { ...C0, ciel: HEURE.soir.ciel, envI: 0.26, hemi: ["#F0C8A8", "#7A5A4A", 0.6], soleil: { dir: [-0.5, 0.6, 0.75], c: "#FFB884", i: 0.8, ombre: 0.5 }, appoint: ["#FFE0C8", 0.18], lampes: [la([1.2, 3.7, 0.6], "#FFC878", 11, 9), la([1.5, 3.0, -4.0], "#FF9E78", 4, 7)] };
const CHAMBRE = (on: number): Eclairage => ({ ...HEURE.nuit, envI: 0.26, hemi: ["#90A4E0", "#4A4058", mel(0.5, 0.56, on)], soleil: { dir: [0.35, 0.8, 0.6], c: "#B4C4F6", i: 0.7, ombre: 0.5 }, appoint: ["#D0D8FF", 0.16], lampes: [la([CHEVET[0], H_CHEV + 0.95, CHEVET[2] + 0.5], "#FFC070", 10 * on, 9), la([0.4, 3.2, 1.6], on > 0.5 ? "#FFD8A8" : "#8AA4F0", mel(3, 4.5, on), 10), la([3.6, 2.9, -3.2], "#9AB4FF", 6, 8)] });
const GRIS: Eclairage = { ...C0, ciel: { ...HEURE.orage.ciel, zen: "#4E5C6E", mil: "#7C8A98", hor: "#C8CCC8" }, envI: 0.32, hemi: ["#D4DCE6", "#9A8468", 0.74], soleil: { dir: [0.3, 0.8, 0.75], c: "#E8E6E0", i: 1.15, ombre: 0.5 }, appoint: ["#F2F0EC", 0.22], lampes: [la([-19.2, 3.6, 0.6], "#FFDCA0", 8, 11), la([-9.8, 3.6, 0.8], "#FFD8A8", 8, 11), la([0.6, 4.0, 1.4], "#FFE2A8", 9, 12), la([-15.6, 2.9, -4.0], "#D8E6F6", 4, 6), la([-6.9, 2.9, -4.0], "#D8E6F6", 4, 6), la([1.5, 2.9, -4.0], "#D8E6F6", 5, 7)] };
const HIVER_E = (f: number): Eclairage => ({ ...C0, ciel: { ...HEURE.hiver.ciel, zen: "#6E8CC0", mil: "#A4BCDC", hor: "#E4E8F0" }, envI: 0.3, hemi: ["#BCD0F2", "#8A7A78", 0.62], soleil: { dir: [-0.4, 0.75, 0.75], c: "#D0DEFA", i: 0.85, ombre: 0.5 }, appoint: ["#E8EEFF", 0.2], lampes: [la([1.0, 2.5, 0.8], "#FFB45A", 8 * f, 7), la([1.2, 3.8, 1.6], "#FFD8A0", 5, 10), la([1.5, 3.0, -4.0], "#C4DAFF", 7, 8)] });
const NEIGE_D: Eclairage = { ...HEURE.hiver, ciel: { ...HEURE.hiver.ciel, zen: "#5E7CB4", mil: "#9AB2D8", hor: "#E8D8DC" }, hemi: ["#C4D4F0", "#A8B4CC", 0.86], soleil: { ...HEURE.hiver.soleil, c: "#E4E8FA", i: 1.05 }, lampes: [la([15.2, 2.4, 40.2], "#FFB860", 10, 9), la([14.8, 2.4, 44.2], "#FFB860", 7, 8)] };
const NEIGE_DOS: Eclairage = { ...NEIGE_D, envI: 0.34, hemi: ["#B8CCF0", "#98A4C0", 0.78], soleil: { dir: [-0.4, 0.8, -0.6], c: "#D4E0FA", i: 0.95, ombre: 0.5 }, lampes: [la([1.5, 3.3, -3.0], "#FFC070", 12, 9), la([1.2, 3.6, 1.6], "#FFCB80", 9, 11), la([1.5, 2.8, -6.6], "#FFC888", 4, 6)] };
function eclairage(d: Donnees, T: number): Eclairage {
  const s = H.seg(d, T), p = s.slice(0, 3), f = 0.92 + 0.08 * Math.sin(T * 11) * Math.sin(T * 6.3);
  if (s === "MER-1" || s === "MER-2") return HEURE.beau; if (s === "DIM-8") return { ...HEURE.soir, lampes: [la([15.4, 2.3, 38.0], "#FFB45A", 9, 9), la([15.4, 2.3, 44.4], "#FFB45A", 7, 8)] };
  if (p === "MER") return CITRON_E; if (p === "MOU") { const [a, ...r] = SALON_H.lampes!; return { ...SALON_H, lampes: [{ ...a, i: a.i * f }, ...r] }; }
  if (s === "ANN-1" || (s === "ANN-2" && T < soufflees(d))) return FETE; if (s === "ANN-9") return MATIN; if (p === "ANN") return CITRON_E;
  if (p === "BER") return CHAMBRE(1 - k01(T, eteint(d) - 0.02, eteint(d) + 0.1)); if (s === "DIM-7") return SOIR_E; if (p === "DIM") return SALON_E; if (p === "FOU") return GRIS;
  if (s === "GAT-1") return CITRON_E; if (s === "GAT-2" || s === "GAT-3") return CITRON_E; if (s === "GAT-4") return NEIGE_D; if (s === "GAT-5") return NEIGE_DOS; return HIVER_E(f);
}

// ------------------------------------------------------------------ Les fouilles : ce qui sort des tiroirs
type Vol = { t0: number; tc: number; p0: V3; v: V3; k: number; g: number; X: V3; ry: number };
const GRAV = 9.5, memoV = new WeakMap<Donnees, Vol[]>();
const dedans = (S: Boite[], p: V3, m: number): boolean => S.some((b) => { const v = [p[0] - b.c[0], p[1] - b.c[1], p[2] - b.c[2]]; return b.ax.every((x, i) => Math.abs(v[0] * x[0] + v[1] * x[1] + v[2] * x[2]) < b.h[i] + m); });
/** Toutes les trajectoires, triées : aucune ne traverse un meuble, ni l'endroit où il est, ni son chemin. */
export function vols(d: Donnees): Vol[] {
  let R = memoV.get(d); if (R) return R; R = []; const k = K(d), S = solidesDe(fixe("fouilles")).filter((b) => b.nom !== "sol" && b.nom !== "buffet"), J = COURSES(d), t0 = J[4].t1 - 0.1, t1 = k.confitures + 0.3, N = 130, chemin: Array<[number, number, number, number]> = J.slice(4).flatMap((j) => j.pts.slice(1).map((q, i) => [j.pts[i][0], j.pts[i][1], q[0], q[1]] as [number, number, number, number]));
  const loin = (x: number, z: number): boolean => chemin.every(([a, b, c, e]) => { const l = (c - a) ** 2 + (e - b) ** 2, u = l ? borne(((x - a) * (c - a) + (z - b) * (e - b)) / l) : 0; return Math.hypot(x - a - u * (c - a), z - b - u * (e - b)) > 0.75; }) && Math.hypot(x + 2.3, z + 1.3) > 1.05;
  for (let i = 0, essai = 0; i < N && essai < 6000; essai++) {
    const a = (q: number) => alea(essai * 7.3 + q * 3.1), c = essai % 2 ? 1 : -1, tir = Math.floor(a(1) * 3), t = mel(t0, t1, i / N), k2 = (t > k.lettres - 0.4 && t < k.listes ? [1, 2, 1, 7] : t >= k.listes && t < k.confitures - 0.8 ? [9, 6, 9, 0] : [0, 3, 4, 5, 8, 7, 2, 6])[Math.floor(a(2) * 8) % (t > k.lettres - 0.4 && t < k.confitures - 0.8 ? 4 : 8)];
    const p0: V3 = [BUFFET[0] + c * mel(0.55, 1.0, a(3)), 1.36 - 0.46 * (tir > 1 ? 1 : 0), BUFFET[2] + 0.62], y1 = HAUTEUR[k2] / 2 + 0.018 + 0.012 * (i % 5), vy = 6.2 + 4.2 * a(4), tc = (vy + Math.sqrt(vy * vy + 2 * GRAV * (p0[1] - y1))) / GRAV, X: V3 = [mel(-4.6, 5.9, a(5)), y1, mel(-2.5, 4.6, a(6) ** 0.8)], v: V3 = [(X[0] - p0[0]) / tc, vy, (X[2] - p0[2]) / tc];
    if (!loin(X[0], X[2]) || Math.hypot(v[0], v[2]) > 6.4) continue; let bon = true;
    for (let q = 1; q <= 26 && bon; q++) { const u = tc * q / 26, p: V3 = [p0[0] + v[0] * u, p0[1] + vy * u - GRAV / 2 * u * u, p0[2] + v[2] * u], o = oeilFouilles(d, t + u); if (Math.hypot(p[0] - o[0], p[1] - o[1], p[2] - o[2]) < 2.3) bon = false; if (dedans(S, p, 0.24) || (Math.abs(p[0] + 3.1) < 0.72 && p[2] > -4.1 && p[2] < -2.8 && p[1] < 3.3)) bon = false; } if (!bon) continue;
    R.push({ t0: t, tc, p0, v, k: k2, g: Math.floor(a(8) * 50), X, ry: a(9) * 6.28 }); i++;
  }
  memoV.set(d, R); return R;
}
function bazar(L: ListeO, d: Donnees, T: number): void {
  for (const v of vols(d)) { const u = T - v.t0; if (u < 0) continue; if (u < v.tc) { const w = 1 - u / v.tc; bidule(L, tr(null, [v.p0[0] + v.v[0] * u, v.p0[1] + v.v[1] * u - GRAV / 2 * u * u, v.p0[2] + v.v[2] * u], [w * (4 + (v.g % 5)), v.ry + 3 * w, w * (3 + (v.g % 3))], borne(u / 0.12, 0.3, 1)), v.k, v.g); } else { const g = Math.exp(-(u - v.tc) * 7); bidule(L, tr(null, [v.X[0], v.X[1] + 0.12 * Math.abs(Math.sin((u - v.tc) * 13)) * g, v.X[2]], [0.12 * g, v.ry, 0.1 * g]), v.k, v.g); } }
}
/** La cloche qui sonne derrière chaque fenêtre : numéro sur la crête. */
const SONNE = [10, 15, 14];
export const cloche3 = (): V3[] => SONNE.map(pivotCrete);

// ------------------------------------------------------------------ Ce qui est sur la table, selon le plan
const M0 = (p: V3, r: V3 = [0, 0, 0], e = 1) => tr(null, p, r, e);
const troisieme = (L: ListeO, o: { p?: V3; part?: boolean; cuillere?: boolean } = {}): void => { const p = o.p ?? A_TROIS; if (o.part ?? true) partGateau(L, M0(p, [0, 0.5, 0], E_ASS)); else assiette(L, M0(p, [0, 0, 0], E_ASS)); if (o.cuillere ?? true) petiteCuillere(L, M0([p[0] + CUILL[0] - A_TROIS[0], H_TAB + 0.01, p[2] + CUILL[2] - A_TROIS[2]], [0, CUILL_RY, 0])); };
const citronVert = (L: ListeO, p: V3, a = 0): void => { sp(L, [p[0], p[1] + 0.12, p[2]], [0.32, 0.24, 0.25], "#F7DC4A", "lisse", [0, a, 0]); sp(L, [p[0] + 0.15 * Math.cos(a), p[1] + 0.12, p[2] - 0.15 * Math.sin(a)], [0.09, 0.09, 0.09], "#F0C83A", "lisse"); };
function surTable(L: ListeO, d: Donnees, T: number, s: Seg, c: V3): void {
  const k = K(d), a = deb(d, s), y = H_TAB, p = s.slice(0, 3);
  if (p === "MER") {
    bol(L, M0(SALADIER, [0, 0, 0], 1.5), "#D8504A", "#FBF6E6"); if (s !== "MER-5") sp(L, [SALADIER[0], y + 0.36, SALADIER[2]], [0.6, s === "MER-3" ? 0.28 + 0.06 * Math.sin(T * 9) : 0.3, 0.56], "#F6EFD8", "tissu"); 
    for (const [i, q] of ([[0.0, 0.35], [0.36, 0.5], [0.1, 0.85], [0.5, 1.15], [1.0, 1.5]] as Array<[number, number]>).entries()) citronVert(L, [q[0], y, q[1]], i * 1.7); for (const [x, z] of [[1.05, 0.55], [1.42, 0.72]]) tasse2(L, M0([x, y, z], [0, 0.6, 0]), "#F7DC4A"); for (const [x, z] of [[1.9, 0.95], [2.25, 0.7]]) tasse2(L, M0([x, y, z], [0, -0.5, 0]), "#D8504A"); for (const [x, z, r] of [[1.3, 1.2, 0.3], [1.62, 1.32, -0.2]]) { C(L, [x, y + 0.2, z], [0.3, 0.4, 0.3], "#6A9AC8", null); C(L, [x, y + 0.41, z], [0.24, 0.02, 0.24], "#FFFFFF", null); B(L, [x + 0.2, y + 0.22, z], [0.12, 0.2, 0.05], "#6A9AC8", null, "lisse", [0, r, 0]); }
    troisieme(L, { p: [2.14, y, -0.16], cuillere: true }); for (let i = 0; i < 5; i++) sp(L, [2.3 + 0.14 * (i % 2), y + 0.09, 0.62 + 0.13 * i], [0.15, 0.19, 0.15], "#F2E0C4", "lisse"); 
    if (s === "MER-5") { const q = crepe(d, T), pen = 0.2 * Math.sin((T - a) * 2.3) + (q.tombee ? 0.16 * Math.exp(-(T - k.trop - 0.12) * 1.6) * Math.sin((T - k.trop) * 11) : 0); crepes(L, M0(TOUR), CREPES + (q.tombee ? 1 : 0), 0.55 * pen); if (!q.tombee) C(L, q.p, [0.78, 0.06, 0.78], "#E8B45A", null, "papier", [q.r, 0, 0.2]); for (const w of [0, 1]) vapeur(L, [TOUR[0], y + 1.1, TOUR[2]], T + w, c, { n: 4, h: 1.0, r: 0.3, force: 0.3 }); }
    if (s === "MER-3") { eclats(L, T, a + 0.1, [0.36, y + 0.4, -0.46], { n: 70, v: 3.2, dir: [0.2, 1.1, 0.5], c: ["#FFFFFF", "#FBF6EA"], k: "platre", e: 0.1, sol: y + 0.02, plat: false, g: 5 }); const u = T - a - 0.08; if (u > 0) for (let i = 0; i < 9; i++) { const w = i * 2.4, r = (0.3 + 0.7 * Math.sqrt(u)) * (0.4 + 0.6 * alea(i)); halo(L, [0.36 + r * Math.cos(w), y + 0.5 + 0.9 * Math.sqrt(u) * alea(i * 3) + 0.2, -0.46 + 0.5 * r * Math.sin(w)], c, 0.36 + 0.4 * u, 0.2 * Math.exp(-u * 1.5)); } }
    return;
  }
  if (s === "ANN-1" || s === "ANN-2") {
    for (const q of [[0.2, y, 0.3], [1.5, y, 1.2]] as V3[]) { assiette(L, M0(q, [0, 0, 0], E_ASS)); } troisieme(L, { p: [0.72, y, -0.46], part: false, cuillere: false }); for (const [x, z, q] of [[0.75, 0.5, "#F7DC4A"], [1.02, 0.36, "#F7DC4A"], [2.1, 1.05, "#D8504A"]] as Array<[number, number, string]>) tasse2(L, M0([x, y, z], [0, 0.5, 0]), q); const ts = soufflees(d);
    if (T > ts) for (let i = 0; i < 5; i++) { const w = i / 5 * PI * 2 + 0.3, u = T - ts; for (let j = 0; j < 3; j++) { const v = u - j * 0.12; if (v > 0) halo(L, [G_BOUGIES[0] + 0.25 * Math.sin(w) - 0.5 * v, y + 0.55 + 0.9 * v, G_BOUGIES[2] + 0.25 * Math.cos(w)], c, 0.12 + 0.3 * v, 0.4 * Math.exp(-v * 2)); } }
    return;
  }
  if (s === "ANN-9") { assiette(L, M0([A_TROIS[0], y, A_TROIS[2]], [0, 0, 0], E_ASS)); for (let i = 0; i < 3; i++) B(L, [A_TROIS[0] + 0.1 * i - 0.1, y + 0.05, A_TROIS[2] + 0.07 * (i % 2)], [0.04, 0.02, 0.03], "#E8C46A", null, "papier"); mottes(L, M0([A_TROIS[0] + 0.55, y, A_TROIS[2] + 0.2]), 3, 2, 0.7); petiteCuillere(L, M0([A_TROIS[0] + 0.02, y + 0.055, A_TROIS[2] + 0.02], [0, 1.1, 0], 0.9)); for (const [x, z] of [[2.0, 0.5], [2.35, 0.75]]) tasse2(L, M0([x, y, z], [0, 0.4, 0]), "#F7DC4A"); return; }
  if (p === "ANN") {
    gateau(L, M0(A_GAT, [0, -0.35, 0], E_GAT), { parts: 3 }); partGateau(L, M0(A_MAMAN, [0, 2.0, 0], E_ASS)); partGateau(L, M0(A_ENF, [0, -1.3, 0], E_ASS)); if (s !== "ANN-8" || T < K(d).faim - 1.6 || true) troisieme(L, { cuillere: s !== "ANN-6" || T >= k.cuillere }); for (const [x, z, q] of [[2.2, 1.18, "#D8504A"], [1.92, 1.42, "#F7DC4A"], [1.56, 1.58, "#F7DC4A"]] as Array<[number, number, string]>) tasse2(L, M0([x, y, z], [0, 0.5, 0]), q); return;
  }
  if (s === "DIM-7") { bol(L, M0([0.12, y, 0.42]), "#FBFAF6", "#E88A3A"); bol(L, M0([2.26, y, 0.42]), "#FBFAF6", "#E88A3A"); vapeur(L, [0.12, y + 0.25, 0.42], T, c, { n: 5, h: 0.9, r: 0.26, force: 0.34 }); vapeur(L, [2.26, y + 0.25, 0.42], T + 2, c, { n: 5, h: 0.9, r: 0.26, force: 0.34 }); troisieme(L); C(L, [1.2, y + 0.04, 0.75], [0.7, 0.08, 0.5], "#B07A44", null, "bois"); C(L, [1.2, y + 0.2, 0.75], [0.3, 0.52, 0.28], "#D8924A", null, "papier", [0, 0, PI / 2]); for (const [x, z] of [[0.6, 1.05], [0.9, 1.25]]) tasse2(L, M0([x, y, z], [0, 0.5, 0]), "#F7DC4A", "#CFE4EE"); return; }
  if (p === "FOU") { troisieme(L, { part: false }); for (const [x, z] of [[0.5, 0.5], [0.85, 0.7]]) tasse2(L, M0([x, y, z], [0, 0.5, 0]), "#F7DC4A"); C(L, [1.3, y + 0.16, 0.45], [0.3, 0.34, 0.3], "#D8504A", null); for (let i = 0; i < 6; i++) sp(L, [1.3 + 0.16 * Math.cos(i), y + 0.46, 0.45 + 0.16 * Math.sin(i)], [0.18, 0.14, 0.18], i % 2 ? "#D8BC5A" : "#E8C43A", "tissu"); return; }
  if (s === "GAT-1") { assiette(L, M0([0.2, y, 0.3], [0, 0, 0], E_ASS)); assiette(L, M0([1.5, y, 1.2], [0, 0, 0], E_ASS)); troisieme(L, { p: [0.72, y, -0.46], part: false, cuillere: false }); photo(L, M0([-0.02, y + 0.42, 0.62], [-0.12, 0.62, 0]), 0.56); if (T > pose(d, "GAT") + 9) gateau(L, M0(G_BOUGIES), {}); return; }
  if (s === "GAT-2" || s === "GAT-3") { // sa main coupe ; le portrait est à la place de maman
    gateau(L, M0([1.9, y, 0.98], [0, 0.9, 0], E_GAT), { parts: 3 }); photo(L, M0([-0.02, y + 0.42, 0.62], [-0.12, 0.62, 0]), 0.56); partGateau(L, M0(A_MAMAN, [0, 2.0, 0], E_ASS)); partGateau(L, M0([2.28, y, 0.02], [0, -1.3, 0], E_ASS)); troisieme(L); for (const [x, z] of [[0.52, 1.28], [0.84, 1.5]]) tasse2(L, M0([x, y, z], [0, 0.5, 0]), "#F7DC4A"); return;
  }
  // l'hiver : la bougie, trois parts, les moufles, les deux tasses
  const q = PART_FIN(d, T); if (s === "GAT-5" || s === "GAT-6") troisieme(L); else { partGateau(L, M0(q, [0, -0.35, 0], E_ASS)); petiteCuillere(L, M0([q[0] - 0.5, y + 0.01, q[2] + 0.08], [0, 0.2, 0], 1.05)); }
  bougie(L, M0([1.2, y, 0.2]), T, c); partGateau(L, M0([0.2, y, -0.35], [0, 2.0, 0], E_ASS)); partGateau(L, M0([2.2, y, -0.2], [0, -1.3, 0], E_ASS)); photo(L, M0([0.62, y + 0.42, -0.62], [-0.12, 0.25, 0]), 0.56); moufles(L, M0([0.14, y, 0.62], [0, 0.5, 0], 1), 0.62); moufles(L, M0([0.6, y, 1.18], [0, 0.25, 0], 1), 0.62); for (const [x, z] of [[1.12, 0.92], [1.46, 0.72]]) tasse2(L, M0([x, y, z], [0, 0.5, 0]), "#F7DC4A"); vapeur(L, [1.12, y + 0.32, 0.92], T, c, { n: 4, h: 0.7, r: 0.16, force: 0.3 });
}
/** Les pas de terre : de la porte à la cuisine, ou de la chaise vide vers le salon. */
function pas(L: ListeO, P: Array<[number, number]>, n0: number, g: number): void { let i = 0; for (let j = 1; j < P.length; j++) { const [a, b] = [P[j - 1], P[j]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), ry = Math.atan2(b[0] - a[0], b[1] - a[1]); for (let u = 0; u < l - 0.2; u += 0.62) { if (i >= n0) return; const s = i % 2 ? 0.2 : -0.2; empreinte(L, tr(null, [a[0] + (b[0] - a[0]) * u / l + s * Math.cos(ry), 0.012, a[1] + (b[1] - a[1]) * u / l - s * Math.sin(ry)], [0, ry, 0], 0.92), i + g); i++; } } }

// ------------------------------------------------------------------ Tout ce qui vit
function feu(L: ListeO, T: number, c: V3): void { for (let i = 0; i < 9; i++) { const u = (T * 1.5 + i * 0.37) % 1, x = MANTEAU_X - 0.42 + 0.105 * i; sp(L, [x + 0.05 * Math.sin(T * 9 + i), 0.36 + 0.6 * u, ZF + 0.36], [0.24 * (1 - 0.7 * u), 0.42 * (1 - 0.5 * u), 0.2 * (1 - 0.7 * u)], u < 0.4 ? "#FFC850" : u < 0.7 ? "#FF9A3A" : "#F06A2A", "lum", undefined, null, 1.8 * (1 - 0.6 * u)); } halo(L, [MANTEAU_X, 0.7, ZF + 0.62], c, 1.6, 0.34 + 0.05 * Math.sin(T * 9), true); }
/** Les fenêtres de la petite maison, vues du chemin. */
function vitres(L: ListeO, k: number, c: V3): void { const M = tr(null, MAISON_MAMAN, [0, RY_MAISON, 0]); for (const x of [-3.525, -1.175, 3.525]) { bx(L, [x, 1.9, 0.056], [1.04, 1.3, 0.02], "#FFCB70", "lum", undefined, M, 1.7 * k, false); halo(L, pt(M, [x, 1.9, 0.6]), c, 1.5, 0.34 * k, true); } }
function effets(d: Donnees, T: number, cam: { pos: V3; look: V3; fov: number }, ou0: string): ListeO {
  const L = liste(), s = H.seg(d, T), p = s.slice(0, 3), k = K(d), c = cam.pos, ou = ou0 as Ou, a = deb(d, s);
  if (ou === "dehors" || ou === "dehors-hiver") {
    const n = ou === "dehors-hiver", lx = cam.look; cloches(L, T, { maman: n, vent: n ? 0.7 : 0.5 }); vitraux(L, s === "DIM-8" ? 1.4 : 0.6, c); fumee(L, CHEMINEE, T, c, n ? 1 : 0.7);
    if (n) { neige(L, T, { c: [mel(c[0], lx[0], 0.45), 3.4, mel(c[2], lx[2], 0.45)], s: [22, 11, 20] }, 420, 1.3); vitres(L, 1, c); } else envol(L, T, [mel(c[0], lx[0], 0.5), Math.min(c[1], 2) - 1.5, mel(c[2], lx[2], 0.5)], "printemps", 44, 1); if (s === "DIM-8") { vitres(L, 1, c); fenetres(L, 0.8); } return L;
  }
  if (ou === "chambre") {
    const N = notesMaman(d), on = T < eteint(d) ? 1 : 0, lum = N.map((t) => (T < t ? 0 : s === "BER-2" ? 0.36 + 0.4 * Math.exp(-(T - t) * 3) : s === "BER-3" ? mel(0.42, 0.06, k01(T, k.arretait + 0.1, k.endroit + 0.5)) : 0.03)); if (s === "BER-1") lum.fill(0.05);
    mobileEtoiles(L, MOBILE, HAUT, T, lum, c); veilleuse(L, M0([CHEVET[0] - 0.02, H_CHEV, CHEVET[2] + 0.12]), on); if (on) halo(L, [CHEVET[0], H_CHEV + 0.7, CHEVET[2] + 0.2], c, 1.5, 0.36, true); boiteMusique(L, M0([CHEVET[0] + 0.1, 0, CHEVET[2] + 0.1], [0, 0, 0], 0.001), 0, 0);
    // la couette remonte sur ses genoux
    bx(L, [LIT[0] - 0.02, H_LIT + 0.3, LIT[2] - 0.62], [1.16, 0.34, 1.6], "#5E86C0", "tissu", [0.06, 0, 0], null, undefined, false); bx(L, [LIT[0] - 0.02, H_LIT + 0.34, LIT[2] - 1.3], [1.2, 0.3, 0.32], "#F6F2E8", "tissu", [0.1, 0, 0], null, undefined, false); for (let i = 0; i < 4; i++) sp(L, [LIT[0] - 0.4 + 0.26 * i, H_LIT + 0.47, LIT[2] - 0.8 + 0.3 * (i % 2)], [0.17, 0.05, 0.17], "#F2E2A8", "tissu");
    clochesCrete(L, T, archeDe(ou)); poussiere(L, T, { c: [0.6, 2.4, -1.4], s: [6, 3.4, 4] }, 34, "#FFE8B8", 0.9); return L;
  }
  // ---- la maison : cloches de la crête, poussière dans la lumière, suspension, chat
  const xa = archeDe(ou), fou = ou === "fouilles", hiver = ou === "salon-hiver" || ou === "cuisine-neige" || ou === "dos", cui = !ou.startsWith("salon");
  if (fou) { const S = sonneries(d), i = etape3(T, S); clochesCrete(L, T, xa, SONNE[i], 1.2); const [t0, t1] = S[i], pv = pivotCrete(SONNE[i]); clocheBronze(L, pv, 0, angle(T, t0, t1, { amp: 0.75 }), 1.35 * CRETE[SONNE[i]][2]); for (const t of frappes(t0, t1)) if (T >= t && T < t + 1.6) onde(L, [pv[0], pv[1] - 0.5, pv[2] + 0.4], T, t, c, 4.6, 1); }
  else clochesCrete(L, T, xa, -1, hiver ? 0.8 : 0.5);
  poussiere(L, T, { c: [cam.look[0], 2.4, -1], s: [8, 3.6, 5] }, 44, "#FFF2D0", 1.1); if (hiver) { neige(L, T, { c: ou === "salon-hiver" ? [-7, 4, -11] : [1.5, 4, ou === "dos" ? -8.6 : -11.4], s: ou === "dos" ? [12, 9, 5.6] : [16, 9, 11] }, ou === "dos" ? 260 : 300, 1.2); }
  if (cui) suspension(L, [TAB[0], fou ? 5.8 : 4.5, TAB[2]], HAUT, "#F2C22E", s === "DIM-7" ? 1 : p === "GAT" && ou !== "cuisine-moi" ? 0.35 : 0.5, 0.02 * Math.sin(T * 1.1)); else suspension(L, [-9.6, 4.7, 0.4], HAUT, "#D8604A", 0.6, 0.02 * Math.sin(T * 1.1));
  if (ou === "salon-hiver") { feu(L, T, c); pelote(L, [-8.75, 0.2, 0.55 + (s === "MOU-1" ? 0.12 * Math.sin(T * 2.1) : 0)], 0.2, T * 2); chat(L, [-10.75, 0.13, -3.4], 0.5, T, { assis: true, ferme: Math.sin(T * 0.9) > 0.2, e: 0.9 }); }
  if (ou === "salon") {
    cheval(L, M0([-8.55, 0.03, 0.15], [0, 1.0, 0])); for (const [x, z, q] of [[-8.3, 0.75, "#F7DC4A"], [-8.65, 0.95, "#D8504A"], [-10.0, 0.9, "#5E9A8A"]] as Array<[number, number, string]>) B(L, [x, 0.19, z], [0.28, 0.28, 0.28], q, null, "bois", [0, x * 3, 0]); chat(L, CHAT_F, 0.3, T, { assis: true, e: 0.8, regard: s === "DIM-6" || s === "DIM-5" ? -0.6 : -0.9 });
    const n = s === "DIM-3" ? Math.floor(borne((T - a + 0.55) * 2.9, 0, 30)) : s === "DIM-4" || s === "DIM-5" ? 30 : s === "DIM-6" ? 40 : 0; if (n) pas(L, s === "DIM-6" ? [[-12.45, -4.9], [-12.3, -4.2], [-11.45, -2.75], [-9.6, -3.1], [-7.4, -3.25]] : [[-12.45, -4.9], [-12.3, -4.2], [-11.75, -3.3]], n, 0); if (n > 6) mottes(L, M0([-11.2, 0.02, -2.4]), 6, 3, 1.1);
  }
  if (cui) {
    surTable(L, d, T, s, c); for (const x of [FOUR_X - 0.36, FOUR_X + 0.4]) if (ou === "cuisine" || ou === "cuisine-moi") vapeur(L, [x, 1.85, ZF + 0.42], T + x, c, { n: 5, h: 1.3, r: 0.34, force: 0.34 });
    if (s === "ANN-9") { pas(L, [[1.95, -1.1], [0.0, 2.6], [-2.2, 2.3], [-3.2, -1.6], [-4.7, -3.2]].slice(1) as Array<[number, number]>, 40, 3); mottes(L, M0([0.2, 0.02, 2.75]), 8, 5, 1.4); chat(L, [-1.75, 0.02, 0.35], 0.9, T, { assis: true, regard: 0.3, e: 0.85 }); }
    if (ou === "cuisine" && p === "MER") chat(L, [2.05, APPUI, ZF + 0.24], 0.1, T, { assis: true, e: 0.72 }); if (s === "GAT-1" || s === "GAT-2" || s === "GAT-3") { chat(L, [1.05, APPUI, ZF + 0.24], 0.2, T, { assis: true, e: 0.76 }); boiteMusique(L, M0(BOITE, [0, -0.2, 0]), 0, 0); }
    if (ou === "cuisine-neige" || ou === "dos") { const N = notesFin(d), tourne = s === "GAT-10" ? mel(0, 3.6, 1 - (1 - borne((T - a) / 6)) ** 2) : (T - N[0]) * 1.5; boiteMusique(L, M0(BOITE, [0, s === "GAT-5" ? PI - 0.3 : 0.35, 0], 1.12), tourne, 1); if (s === "GAT-6") { const n = N.filter((t) => T >= t).length; for (let i = Math.max(0, n - 3); i < n; i++) { const u = (T - N[i]) / 1.5; if (u < 1) halo(L, [BOITE[0] - 0.1 + 0.25 * Math.sin(i * 2 + u * 3), BOITE[1] + 0.7 + 1.1 * u, BOITE[2] + 0.1], c, 0.34, 0.55 * (1 - u), true); } } if (s === "GAT-7" || s === "GAT-8" || s === "GAT-9" || s === "GAT-10") chat(L, [1.02, APPUI, ZF + 0.24], s === "GAT-10" ? PI - 0.4 : 0.2, T, { assis: true, e: 0.78 }); }
  }
  if (fou) { livrePose(L, d, T); if (T < k.vase + 0.28 || T >= k.cloche2 - 0.2) vase(L, M0(VASE)); chat(L, CHAT_F, 0.42, T, { assis: true, e: 0.95, regard: mel(0.2, 0.75, k01(T, k.cloche1 + 0.6, k.vase)) }); tiroirs(L, [0, 1, 2, 3, 4, 5].map((i) => k01(T, COURSES(d)[4].t1 - 0.12 + i * 0.16, COURSES(d)[4].t1 + 0.12 + i * 0.16))); bazar(L, d, T); }
  return L;
}
const FOUR_X = 4.05;
const etape3 = (T: number, S: Array<[number, number]>): number => (T >= S[2][0] - 1.5 ? 2 : T >= S[1][0] - 1.5 ? 1 : 0);
/** Le livre resté sur le comptoir. */
function livrePose(L: ListeO, d: Donnees, T: number): void { if (T >= K(d).livre + 0.1) livre(L, M0([-18.98, 1.32, -1.42], [0, 0.2, 0])); }
function mobile(d: Donnees, T: number, ou: string): ListeO {
  const L = liste(); if (ou === "dehors" || ou === "dehors-hiver" || ou === "chambre") return L; const s = H.seg(d, T); porteEntree(L, ou === "salon" ? ouvertA(d, T, s) : 0);
  if (ou === "cuisine") { const h = siege(age(s)), n = Math.max(1, Math.round((h - 0.46) / 0.1)); for (let i = 0; i < n; i++) bx(L, [CH_ENF[0] + 0.02 * Math.sin(i * 3), 0.46 + (h - 0.46) * (i + 0.5) / n, CH_ENF[2] + 0.02 * Math.cos(i * 5)], [0.62, (h - 0.46) / n - 0.008, 0.7 - 0.03 * (i % 2)], ["#B84A3A", "#3A6A9A", "#D8A03A", "#4A8A5A"][i % 4], "papier", [0, 0.1 * Math.sin(i * 7), 0], null, undefined, i === n - 1 ? "livres" : false); }
  return L;
}
export const LIEU: LieuLC = { id: "maison", ou: ouA, acteurs: jeu, fixe, mobile, effets, lumiere: (d, T) => eclairage(d, T) };

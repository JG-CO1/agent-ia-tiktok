/** Humour-demain — ce qui bouge autour : LA PORTE JAUNE (battant, ampoule, volet des jours), la nappe, les chaises, la pile, la page du calendrier, la chose du radiateur, et les DOUZE MINUTES. PUR. */
import { sursaut, type M4 } from "../fleurs/poses";
import { BRAS_PLATRE, J0, MAIN_A, NP, PA, PLANCHE, PV, RONDE, RYA, RYV, acteurs, assietteN, avance, ctx, dossier, index, jeudiRoule, m3, pile, placeR, rR, theo, type Ctx } from "./acteurs";
import { chaise, cy, eclats, liste, nuance, poussiere, pq, porte, repere, sp, tube, type ListeO } from "./outils";
import { CAL, E, ET, EV, HT, H_PLAN, H_RAD, L_RAD, PI, PO, RADIA, RT, SIEGE_T, TAB, X_EVIER, XP, alea, ampoule, angPorte, borne, fen, k01, lisse, mel, planDe, pt, tr, volet, type Donnees, type Lieu, type V3 } from "./histoire";
import { PAR_TOUR, TOURS, VAISS, assiette, surTour } from "./lieux";
import { CHOCO, CREME, JAUNE, JOURS, PEAU, POIL, ROUGE, TEINTE } from "./styles";
import { texHalo, texHaloChaud, texJour, texPage, texPancarte } from "./toile";

const N = false as const;
type Cam = { pos: V3; look: V3; fov: number };
const h = (T: number, w: number, g = 0) => Math.sin(T * w + g);
void BRAS_PLATRE; void theo; void nuance;

// ------------------------------------------------------------------ Solides
function porteJaune(L: ListeO, d: Donnees, T: number): void {
  const M = porte(L, [PO.x1, 0, PO.z], PI, angPorte(d, T), { l: PO.x1 - PO.x0, h: PO.h, c: "#FFC21A" }); for (const s of [-1, 1]) { sp(L, [1.7, 1.56, s * 0.17], [0.24, 0.24, 0.2], ROUGE, "lisse", undefined, M); cy(L, [0.95, 2.52, s * 0.075], [0.86, 0.08, 0.86], "#FFF4DE", "lisse", [PI / 2, 0, 0], M, undefined, N); cy(L, [0.95, 2.52, s * 0.1], [0.66, 0.06, 0.66], "#FF9E1B", "lisse", [PI / 2, 0, 0], M, undefined, N); for (let i = 0; i < 8; i++) { const a = (i * PI) / 4; J0(L, [0.95 + 0.52 * Math.cos(a), 2.52 + 0.52 * Math.sin(a), s * 0.08], [0.18, 0.07, 0.05], "#FFF4DE", "lisse", M, [0, 0, a]); } }
}
/** Le volet des jours : deux moitiés, la feuille bascule. */
function voletJours(L: ListeO, d: Donnees, T: number): void {
  const v = volet(d, T), C: V3 = [XP, 4.08, PO.z + 0.2], W = 2.34, H = 0.343, k = lisse(v.k), a = k * PI; const pl = (s: string, m: 0 | 1, r: number, dz: number) => pq(L, [0, m ? -H / 2 : H / 2, dz], [W, H], texJour(s, m), { M: tr(null, C, [r, 0, 0]), brut: 0.95 });
  pl(k > 0.01 ? v.b : v.a, 0, 0, 0); pl(k > 0.99 ? v.b : v.a, 1, 0, 0); if (k > 0.01 && k < 0.99) { if (a < PI / 2) pl(v.a, 0, a, 0.006); else pl(v.b, 1, a - PI, 0.006); }
}
function applique(L: ListeO, d: Donnees, T: number, cam: Cam): void {
  const a = ampoule(d, T), q: V3 = [XP, 4.78, PO.z + 0.46], e = E(d); sp(L, [q[0], q[1] - 0.08, q[2]], [0.2, 0.18, 0.2], "#2A2E44", "metal"); if (T < 200 && T > e.saute && planDe(d, T) === "s11p4") { eclats(L, T, e.saute, q, { n: 26, v: 2.2, c: ["#FFF0B8", "#FFFFFF", "#FFC81E"], e: 0.12, k: "lisse", g: 5 }); return; }
  if (planDe(d, T) === "s12p1") return; sp(L, [q[0], q[1] + 0.12, q[2]], [0.36, 0.4, 0.36], a > 0.12 ? "#FFE9A0" : "#D8D0B8", a > 0.12 ? "lum" : "lisse", undefined, null, 0.6 + 1.3 * a); if (a > 0.12) { const y = Math.atan2(cam.pos[0] - q[0], cam.pos[2] - q[2]); L.p.push({ m: tr(null, [q[0], q[1] + 0.12, q[2] + 0.1], [0, y, 0], [1.9 * a, 1.9 * a, 1]), tex: texHaloChaud(), alpha: true, additif: true, opac: Math.round(0.6 * borne(a) * 20) / 20, brut: 1 }); }
}
/** La table ronde et sa nappe à rayures ; `lev` : le devant se soulève. */
function tableRonde(L: ListeO, lev: number): void {
  cy(L, [TAB[0], HT - 0.05, TAB[2]], [2 * RT, 0.1, 2 * RT], "#FFFFFF", "tissu", undefined, null, undefined, "table"); cy(L, [TAB[0], HT / 2, TAB[2] - 0.62], [0.26, HT - 0.1, 0.26], "#A8632E", "bois", undefined, null, undefined, "pied"); cy(L, [TAB[0], HT + 0.004, TAB[2]], [1.5 * RT, 0.01, 1.5 * RT], ROUGE, "tissu", undefined, null, undefined, N); cy(L, [TAB[0], HT + 0.009, TAB[2]], [1.3 * RT, 0.01, 1.3 * RT], "#FFFFFF", "tissu", undefined, null, undefined, N);
  const n = 28, l = (2 * PI * RT) / n; for (let i = 0; i < n; i++) { const a = ((i + 0.5) * 2 * PI) / n, dv = Math.atan2(Math.sin(a), Math.cos(a)), f = borne((1.35 - Math.abs(dv)) / 0.55), th = lisse(f) * lev * (2.45 + 0.1 * Math.cos(i)), M = tr(null, [TAB[0] + Math.sin(a) * RT, HT - 0.02, TAB[2] + Math.cos(a) * RT], [-th - 0.05 - 0.03 * (i % 2), a, 0], 1, "YXZ"); J0(L, [0, -0.36, 0], [l + 0.03, 0.72, 0.035], i % 2 ? ROUGE : "#FFFFFF", "tissu", M); J0(L, [0, -0.7, 0], [l + 0.035, 0.05, 0.045], "#FFC81E", "tissu", M); }
}
const siege = (L: ListeO, p: V3, ry: number, hs: number, c = "#1FA84C"): void => chaise(L, repere(p, ry, 0.8), hs / 0.8, c, "bois", "#FFE9A8");
export function mobile(d: Donnees, T: number, ou: Lieu): ListeO {
  void ou; const L = liste(), c = ctx(d, T), { p, e } = c; porteJaune(L, d, T); voletJours(L, d, T);
  tableRonde(L, p === "s8p1" ? k01(T, e.nappe - 0.05, e.nappe + 0.4) : p === "s8p2" || p === "s8p3" ? 1 : 0);
  if (p.startsWith("s7")) { const C = ["#1FA84C", "#7CC0FF", "", "", "#FF7A14", "#8B3FD0"]; RONDE.forEach(([, a, r, as], i) => { if (as) siege(L, placeR(a, r), rR(a), SIEGE_T, C[i]); }); }
  else if (p === "s11p3" || p === "s11p4" || p === "s12p1") { siege(L, PA, RYA, SIEGE_T); siege(L, PV, RYV, 0.4, "#FF7A14"); const M = tr(null, [TAB[0] + 0.3, HT + 0.13, TAB[2] + 0.36], [-1.22, 0.02, 0], 1, "YXZ"); dossier(L, M, 1, 0.74); }
  else if (p !== "s10p1") { siege(L, placeR(36, 1.72), -0.6, SIEGE_T); siege(L, placeR(-14, 1.72), 0.2, SIEGE_T, "#FF7A14"); }
  // le gros radiateur : il tremble quand quelque chose bouge
  const tr0 = p === "s3p6" ? 0.05 * sursaut(T, e.bouge, 42, 0.22) : 0, R = tr(null, [RADIA[0], 0, RADIA[2]], [0, 0, tr0 * 0.4]), n = Math.round(L_RAD / 0.25); for (let i = 0; i < n; i++) { const x = -L_RAD / 2 + (i + 0.5) * (L_RAD / n); J0(L, [x, 0.2 + H_RAD / 2, 0.02], [0.18, H_RAD, 0.3], "#F4EEE2", "tole", R); cy(L, [x, 0.2 + H_RAD, 0.02], [0.18, 0.14, 0.3], "#FFFFFF", "tole", undefined, R, undefined, N); } for (const s of [-1, 1]) J0(L, [s * (L_RAD / 2 - 0.2), 0.12, 0], [0.12, 0.24, 0.24], "#B8863A", "metal", R); tube(L, pt(R, [L_RAD / 2, 0.4, 0]), pt(R, [L_RAD / 2 + 0.3, 0.4, 0]), 0.09, "#B8863A", "metal"); sp(L, [L_RAD / 2 + 0.16, 0.42, 0.08], [0.2, 0.2, 0.2], ROUGE, "lisse", undefined, R);
  return L;
}
export const sujets = (): Array<{ id: string; boites: Array<{ c: V3; h: V3 }> }> => [];

// ------------------------------------------------------------------ Petites choses
/** Étincelle à quatre branches, tournée vers la caméra. */
export function eclat(L: ListeO, p: V3, s: number, cam: Cam, c = "#FFFFFF"): void { if (s < 0.03) return; const y = Math.atan2(cam.pos[0] - p[0], cam.pos[2] - p[2]), M = tr(null, p, [0, y, 0]); for (const [l, e] of [[1, 0.06], [0.62, 0.1], [0.32, 0.15]] as const) { J0(L, [0, 0, 0], [e * s, l * s, 0.01], c, "lum", M, undefined, 1.5); J0(L, [0, 0, 0], [l * s, e * s, 0.01], c, "lum", M, undefined, 1.5); } }
function calendrier(L: ListeO, c: Ctx, cam: Cam): void {
  const { T, p, e } = c, propre = p === "s10p1" ? T > e.fige - 0.2 : /^s1[0-2]/.test(p), u = p === "s10p1" ? k01(avance(c), 0.25, 0.95) : propre ? (p.startsWith("s10") ? 0.8 : 0) : 0; J0(L, [CAL[0], CAL[1], CAL[2]], [1.26, 1.42, 0.08], "#A8632E", "bois", null); for (const s of [-1, 1]) cy(L, [CAL[0] + s * 0.32, CAL[1] + 0.62, CAL[2] + 0.1], [0.08, 0.16, 0.08], "#D8DEE8", "metal", undefined, null, undefined, N);
  J0(L, [CAL[0], CAL[1] - 0.03, CAL[2] + 0.06], [1.12, 1.14, 0.07], "#F4EEDC", "papier", null); pq(L, [CAL[0], CAL[1] - 0.03, CAL[2] + 0.1], [1.1, 1.1], texPage(propre ? "FINI !" : "DEMAIN"), { rug: 0.9, r: [0, 0, 0] });
  if (u > 0.02) { for (let i = 0; i < 14; i++) { const a = (i * PI) / 7 + T * 0.35, l = 0.5 + 0.35 * (i % 2); J0(L, [CAL[0] + Math.cos(a) * (0.95 + l / 2), CAL[1] + Math.sin(a) * (0.95 + l / 2), CAL[2] + 0.02], [l * u, 0.09, 0.02], "#FFE45A", "lum", null, [0, 0, a], 0.9 + 0.5 * u); } L.p.push({ m: tr(null, [CAL[0], CAL[1], CAL[2] + 0.3], [0, Math.atan2(cam.pos[0] - CAL[0], cam.pos[2] - CAL[2]), 0], [3.6, 3.6, 1]), tex: texHaloChaud(), alpha: true, additif: true, opac: Math.round(0.55 * u * 20) / 20, brut: 1 }); }
}
/** La page « DEMAIN » : elle s'arrache, se colle sur sa figure, puis finit par terre. */
function page(L: ListeO, c: Ctx): void {
  const { d, T, e, p } = c, feuille = (M: M4, s = 0.74) => { J0(L, [0, 0, -0.006], [s, s, 0.012], "#FFFDF4", "papier", M); pq(L, [0, 0, 0.004], [s, s], texPage("DEMAIN"), { M, rug: 0.9 }); pq(L, [0, 0, -0.016], [s, s], texPage("DEMAIN"), { M, r: [0, PI, 0], rug: 0.9 }); };
  const a = p === "s1p3" || p === "s2p1" ? acteurs(d, T).find((x) => x.id === "auj") : undefined;
  if (p === "s1p2") { const k = k01(T, e.page - 0.5, e.page); if (k > 0.01) feuille(tr(null, [CAL[0], CAL[1] - 0.03 + 0.55, CAL[2] + 0.12], [-0.9 * k + 0.12 * h(T, 24) * k, 0, 0]).multiply(tr(null, [0, -0.55, 0]))); return; }
  if (!a) { if (/^s2p[2-4]/.test(p)) feuille(tr(null, [-0.62, 0.03, -0.25], [-PI / 2, 0, 0.4])); return; }
  const Hd = a.sq.tete as M4, F0 = pt(Hd, [0, 0.4, 0.5]);
  if (T < e.colle) { const k = borne((T - e.page) / (e.colle - e.page)), u = k * k * (3 - 2 * k), D0: V3 = [CAL[0], CAL[1], CAL[2] + 0.15], C1: V3 = [CAL[0] + 0.1, 4.3, -1.6], C2 = pt(Hd, [0, 1.1, 2.6]), w = 1 - u, q = [0, 1, 2].map((i) => w * w * w * D0[i] + 3 * w * w * u * C1[i] + 3 * w * u * u * C2[i] + u * u * u * F0[i]) as V3; feuille(tr(null, q, [-1.3 * Math.sin(PI * u) * (1 - u), a.ry * u, 0.6 * Math.sin(PI * u)], 1 - 0.1 * u)); }
  else if (T < e.decolle) feuille(tr(Hd, [0, 0.4, 0.475], [0.05 * h(T, 17) - 0.06, 0, 0.07], [1, 1, 1]), 0.86);
  else { const m = pt(a.sq.coudeD as M4, [0.05, -0.62, 0.12]), u = T - e.decolle - 0.42, k = k01(T, e.decolle, e.decolle + 0.14), dep = pt(Hd, [0, 0.4, 0.475]); if (u < 0) feuille(tr(null, m3(dep, [m[0], m[1] - 0.05, m[2] + 0.1], k), [-0.4 * k, a.ry - 0.25 * k, 0.35 * k], ET)); else { const v = lisse(u / 1.0); feuille(tr(null, [mel(m[0], -0.62, v) + 0.18 * Math.sin(u * 7) * (1 - v), Math.max(0.03, mel(m[1], 0.03, v)), mel(m[2] + 0.1, -0.25, v)], [mel(-0.4, -PI / 2, lisse(u / 0.5)), mel(a.ry, 0, v), 0.4 + 0.5 * Math.sin(u * 6) * (1 - v)], ET)); } }
}
const TACHE = ["#B8481E", "#7A9A2E", "#D88A1E", "#8E3A1E"];
/** La pile qui tangue, et l'assiette qui s'en va voir ailleurs. */
function pileAssiettes(L: ListeO, c: Ctx): void {
  const q = pile(c); if (!q) return; const { T, e, p } = c, vol = p === "s2p2" && T > e.glisse && T < e.repose; for (let i = 0; i < NP; i++) { if (vol && i === NP - 1) continue; const a = assietteN(q, T, i), b = assietteN(q, T, i + 1); assiette(L, a, 0.54, VAISS[i % 6], [(b[2] - a[2]) * 6, 0, -(b[0] - a[0]) * 6], i % 3 === 1 ? TACHE[i % 4] : undefined); }
  if (vol) { const S = assietteN(q, T, NP - 1), M: V3 = [MAIN_A[0], MAIN_A[1] + 0.06 - 0.12 * k01(T, e.attrape, e.attrape + 0.08) * (1 - k01(T, e.relance - 0.05, e.relance + 0.05)), MAIN_A[2]]; let r: V3; let w: number; if (T < e.attrape) { const k = borne((T - e.glisse) / (e.attrape - e.glisse)); r = m3(S, M, k); r[1] += 0.5 * 4 * k * (1 - k) * 0.6; w = k; } else if (T < e.relance) { r = M; w = 0; } else { const k = borne((T - e.relance) / (e.repose - e.relance)); r = m3(M, S, k); r[1] += 0.62 * 4 * k * (1 - k); w = k; } const f = Math.sin(PI * w); assiette(L, r, 0.54, "#FFC2C2", [0.9 * f, T * 9 * (w > 0 ? 1 : 0), 0.6 * f]); }
}
/** La chose derrière le radiateur : un pot de yaourt, du poil vert, deux yeux. */
function chose(L: ListeO, c: Ctx): void {
  const { T, e, p } = c, k = p === "s3p6" ? k01(T, e.bouge + 0.02, e.bouge + 0.26) : 0, x = RADIA[0] - 0.12 + 0.06 * h(T, 3) * k, y = mel(1.2, 2.02, k) + 0.04 * h(T, 7) * k, z = RADIA[2] - 0.06; for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.34 * Math.sqrt(i / 16); sp(L, [x + r * Math.cos(a) * 1.3, y - 0.14 + 0.16 * (1 - i / 16) + 0.03 * Math.sin(T * 9 + i), z + 0.12 * Math.sin(a)], [0.34, 0.4, 0.3], i % 3 ? "#7ED957" : "#4EB83A", "laine"); }
  for (const s of [-1, 1]) { const o = k > 0.6 ? ((T + 0.7) % 1.7 < 0.12 ? 0.25 : 1) : 0.2; sp(L, [x + s * 0.17, y + 0.1, z + 0.2], [0.23, 0.25 * o, 0.12], "#FFFFFF", "lisse"); sp(L, [x + s * 0.17 - 0.03, y + 0.09, z + 0.26], [0.1, 0.12 * o, 0.05], "#1B1E2C", "lisse"); } cy(L, [x + 0.05, y + 0.36, z], [0.38, 0.34, 0.38], "#FFFFFF", "lisse", [0.05, 0, -0.16 + 0.1 * h(T, 5)], null, undefined, N); cy(L, [x + 0.05, y + 0.34, z], [0.39, 0.12, 0.39], "#4E8CF0", "lisse", [0.05, 0, -0.16 + 0.1 * h(T, 5)], null, undefined, N); cy(L, [x + 0.09, y + 0.55, z], [0.44, 0.03, 0.44], "#DDE6F2", "metal", [0.3, 0, -0.3 + 0.1 * h(T, 5)], null, undefined, N);
}
/** La planche de jeudi. */
function planche(L: ListeO, c: Ctx): void { const q = jeudiRoule(c); if (!q) return; const M = tr(null, [q.p[0], 0, q.p[2]], [0, q.cap, 0]); J0(L, [0, PLANCHE - 0.06, 0], [0.5, 0.07, 1.5], "#FF4FA0", "bois", M); for (const s of [-1, 1]) { J0(L, [0, PLANCHE - 0.02, s * 0.84], [0.48, 0.07, 0.3], "#FF4FA0", "bois", M, [-s * 0.45, 0, 0]); for (const x of [-1, 1]) cy(L, [x * 0.2, 0.07, s * 0.5], [0.14, 0.1, 0.14], "#FFE45A", "lisse", [0, 0, PI / 2], M, undefined, N); } for (let i = 0; i < 4; i++) J0(L, [-0.3 + 0.2 * i, 0.4 + 0.35 * i, -1.3 - 0.2 * (i % 2)], [0.035, 0.035, 0.7], "#FFFFFF", "lum", M, undefined, 0.9); }

// ------------------------------------------------------------------ LES DOUZE MINUTES
/** Un petit Théo dans sa bulle. */
function mini(L: ListeO, p: V3, s: number, i: number, T: number, ry: number): void {
  const M = tr(null, p, [0.15 * h(T, 1.3, i), ry + 0.3 * h(T, 0.9, i), 0.25 * h(T, 1.1, i * 2)], s), c = TEINTE[JOURS[i % 7]], w = 0.4 * h(T, 6, i); J0(L, [0, 0.13, 0], [0.34, 0.34, 0.34], PEAU, "peau", M); J0(L, [0, 0.31, -0.01], [0.37, 0.09, 0.37], POIL, "mat", M); J0(L, [0.04, 0.39, 0.13], [0.1, 0.14, 0.09], POIL, "mat", M, [0, 0, -0.5]); for (const x of [-1, 1]) { J0(L, [x * 0.08, 0.15, 0.175], [0.055, 0.08, 0.02], "#23202E", "mat", M); J0(L, [x * 0.21, -0.02, 0], [0.09, 0.26, 0.1], c, "tissu", M, [0, 0, x * (2.4 + w * x)]); J0(L, [x * 0.07, -0.34, 0], [0.11, 0.16, 0.13], "#2F55A8", "tissu", M, [0.2 * x * w, 0, 0]); } J0(L, [0, 0.03, 0.175], [0.14, 0.035, 0.02], "#A82A2A", "mat", M); J0(L, [0, -0.16, 0], [0.28, 0.26, 0.2], c, "tissu", M);
}
const NB = 27;
function bulles(L: ListeO, c: Ctx, cam: Cam): void {
  const { T, e } = c, u = avance(c), ap = Math.max(0, T - e.fige); for (let i = 0; i < NB; i++) {
    const arr = i % 4 === 0, s0 = 0.02 + 0.5 * alea(i * 3), k = borne((u - s0) / 0.45), s = (0.62 + 0.62 * alea(i * 7)) * lisse(k * 2.2) * (1 + 0.03 * h(T, 3, i)); if (s < 0.05) continue; const x = -5.4 + 9.6 * alea(i * 11 + 2), z = arr ? -2.85 : -2.1 + 3.0 * alea(i * 5), y0 = arr ? 1.5 : 2.75, y1 = 2.95 + 2.9 * ((i * 0.618) % 1), y = mel(y0, y1, 1 - (1 - k) ** 1.6) + 0.1 * Math.min(ap, 2) + 0.05 * h(T, 1.4, i), p: V3 = [x + 0.12 * h(T, 1.1, i * 1.3), y, z], ry = Math.atan2(cam.pos[0] - p[0], cam.pos[2] - p[2]);
    mini(L, [p[0], p[1] - 0.02 * s, p[2]], s * 0.78, i, T, ry); sp(L, p, [s * 1.12, s * 1.12, s * 1.12], i % 2 ? "#CFEFFF" : "#F4DCFF", "verre"); const M = tr(null, p, [0, ry, 0]); sp(L, [-0.27 * s, 0.3 * s, 0.4 * s], [0.16 * s, 0.11 * s, 0.04], "#FFFFFF", "lum", [0, 0, 0.7], M, 1.1); sp(L, [0.3 * s, -0.28 * s, 0.38 * s], [0.08 * s, 0.05 * s, 0.03], "#FFFFFF", "lum", [0, 0, 0.7], M, 1); L.p.push({ m: tr(M, [0, 0, 0.02], undefined, [s * 1.5, s * 1.5, 1]), tex: texHalo(), alpha: true, additif: true, opac: 0.15, brut: 1 });
  }
}
/** La chaîne : l'évier, quatre Théo, un grand arc de retour, les tours d'assiettes. */
const TOTAL = 3 * PAR_TOUR, TASSE: V3 = [X_EVIER, H_PLAN, -3.42];
function chaine(L: ListeO, c: Ctx): void {
  const u = avance(c), H: V3[] = [[-3.6, 2.45, -1.6], [-2.3, 2.6, -1.3], [-1.0, 2.5, -1.5], [0.2, 2.65, -1.3]]; for (let i = 0; i < TOTAL; i++) { const r = TOTAL - 1 - i, d0: V3 = [TASSE[0] + 0.62 * ((r % 3) - 1), TASSE[1] + 0.06 + 0.07 * Math.floor(r / 3), TASSE[2] + 0.05 * ((r % 2) - 0.5)], w = borne((u - 0.01 - (0.6 * i) / TOTAL) / 0.38), P = [d0, ...H, surTour(i)], n = P.length - 1, q = Math.min(n - 1, Math.floor(w * n)), k = borne(w * n - q), a = m3(P[q], P[q + 1], k), g = q === n - 1 ? 2.1 : 0.55; a[1] += g * 4 * k * (1 - k); const f = w > 0 && w < 1 ? Math.sin(PI * k) : 0; assiette(L, a, 0.56, VAISS[i % 6], [1.1 * f, 0, 0.8 * f * (i % 2 ? 1 : -1)], w === 0 && i % 2 ? TACHE[i % 4] : undefined); }
  const a = 0.4 + lisse(u) * 2 * PI; if (u < 1) for (let i = 0; i < 16; i++) { const b = a - 0.16 * i, s = (0.5 - 0.024 * i) * (1 - lisse((u - 0.8) / 0.2)); if (s > 0.03) sp(L, [0.55 + 1.45 * Math.sin(b) + 0.2 * (alea(i) - 0.5), 0.05 + 0.1 * s, 0.5 + 0.62 * Math.cos(b)], [s, s * 0.5, s], "#FFFFFF", "laine"); }
  for (let i = 0; i < 26; i++) { const s = 0.22 * (1 - lisse((u - 0.15 - 0.6 * alea(i)) / 0.2)); if (s > 0.02) cy(L, [-6 + 12 * alea(i * 3 + 1), 0.014, -2.6 + 8.6 * alea(i * 5 + 2)], [s * 1.6, 0.012, s], TACHE[i % 4], "lisse", [0, i, 0], null, undefined, N); }
}
const BRILLE: V3[] = [[-5.15, 2.0, -3.4], [-4.15, 2.3, -3.2], [-3.5, 2.25, -3.2], [-2.85, 2.35, -3.2], [2.0, 1.7, -3.9], [0.35, 3.1, -3.95], [-0.2, 3.0, -3.85], [-1.4, 1.75, -3.85], [4.0, 1.7, -3.4], [5.4, 1.75, -3.4], [3.4, 4.5, -3.8], [-0.9, 0.06, 1.2], [1.7, 0.06, 1.6], [3.4, 0.06, 0.6], [-3.4, 0.06, 2.5], [0.4, 0.06, 2.9], [-2.6, 1.05, 1.5], [-1.7, 1.05, 0.7], [-6.0, 0.8, -2.8], [-3.2, 0.7, -2.85], [2.4, 0.06, 3.4], [-6.2, 3.0, -0.2], [5.9, 0.5, -3.3], [-5.0, 4.0, -3.85]];
function brillance(L: ListeO, c: Ctx, cam: Cam, k: number): void { const { T, e } = c, a = Math.max(0, T - e.fige); BRILLE.forEach((p, i) => { const v = Math.max(0, h(T, 1.5 + 0.5 * alea(i), i * 2.1)) ** 2, pop = k01(a, 0.02 * i, 0.02 * i + 0.16) * Math.exp(-a * 1.1); eclat(L, p, k * (0.3 + 0.35 * alea(i * 3)) * Math.max(v, 1.4 * pop), cam, i % 3 ? "#FFFFFF" : "#FFF3B0"); }); }

export function effets(d: Donnees, T: number, cam: Cam, ou: Lieu): ListeO {
  const L = liste(), c = ctx(d, T), { p, e } = c; applique(L, d, T, cam); calendrier(L, c, cam); page(L, c); pileAssiettes(L, c); planche(L, c); if (p.startsWith("s3")) chose(L, c);
  if (/^s1p1|^s2|^s3/.test(p)) poussiere(L, T, { c: [0.6, 2.2, -1.6], s: [5, 4, 3] }, 26, "#FFE0A8", 0.9);
  if (/^s7|^s8/.test(p)) { const M = tr(null, [-0.95, 0, -2.62], [-0.16, -0.12, 0.06]); J0(L, [0, 1.3, -0.05], [0.09, 2.5, 0.09], "#B8743A", "bois", M); J0(L, [0, 2.2, 0], [1.5, 1.0, 0.08], "#FFF8E6", "papier", M); pq(L, [0, 2.2, 0.045], [1.44, 0.93], texPancarte(), { M, rug: 0.85 }); }
  if (p === "s7p2") { // le septième index : il sort de la nappe
    const k = k01(T, e.hier - 0.02, e.hier + 0.16), z0 = TAB[2] + RT; J0(L, [TAB[0] + 0.3, mel(-0.3, 0.16, k), z0 + 0.2], [0.34, 0.36, 0.34], JAUNE, "tissu", null); J0(L, [TAB[0] + 0.3, mel(-0.1, 0.42, k), z0 + 0.2], [0.27, 0.4, 0.27], PEAU, "peau", null); index(L, tr(null, [TAB[0] + 0.3, mel(0.2, 0.74, k), z0 + 0.22], [2.2, 0, 0], ET), PEAU); }
  if (p.startsWith("s8")) for (let i = 0; i < 6; i++) { const x = [-3.5, -1.5, -2.5, -3.9, -0.7, -1.9][i], z = [2.7, 2.5, 3.3, 3.6, 3.1, 3.9][i], M = tr(null, [x, 0.05, z], [0, i * 1.9, 0.06]); J0(L, [0, 0, 0], [0.42, 0.05, 0.3], ROUGE, "papier", M); J0(L, [0.1, 0.004, 0], [0.1, 0.055, 0.31], "#FFE45A", "papier", M); J0(L, [-0.3, 0.01, 0.02], [0.2, 0.04, 0.27], "#E6E9F2", "metal", M, [0, 0.2, 0.25]); }
  if (p.startsWith("s8")) for (let i = 0; i < 15; i++) { const x = TAB[0] - 0.9 + 2.1 * alea(i * 3), z = TAB[2] + 0.75 + 0.75 * alea(i * 5), s = 0.1 + 0.16 * alea(i * 7); if (i % 3) sp(L, [x, 0.02, z], [s * 1.5, 0.03, s], CHOCO, "lisse", [0, i, 0]); else J0(L, [x, 0.05, z], [0.15, 0.06, 0.17], "#7A3E20", "lisse", null, [0, i, 0]); }
  if (p.startsWith("s9")) for (let i = 0; i < 5; i++) { const t0 = (T * 0.45 + i * 0.37) % 1, x = i % 2 ? 2.05 : -0.15; sp(L, [x + 0.12 * (i - 2), mel(2.15, 0.1, t0 * t0), i % 2 ? -0.62 : 0.62], [0.09, 0.12, 0.09], "#FFFFFF", "laine"); }
  if (p === "s10p1") { chaine(L, c); bulles(L, c, cam); brillance(L, c, cam, k01(avance(c), 0.85, 1)); } else if (ou === "propre") brillance(L, c, cam, p.startsWith("s10") ? 0.85 : 0.35);
  if (p === "s10p2") for (let i = 0; i < 6; i++) { const y = 3.6 + 1.6 * alea(i) + 0.15 * (T - e.c("s10p2")), q: V3 = [-1.6 + 0.95 * i, y, -2.6 + 0.4 * (i % 2)]; mini(L, q, 0.5, i + 1, T, 0.1); sp(L, q, [0.76, 0.76, 0.76], "#CFEFFF", "verre"); sp(L, [q[0] - 0.18, q[1] + 0.2, q[2] + 0.28], [0.1, 0.07, 0.03], "#FFFFFF", "lum", [0, 0, 0.7], null, 1.1); }
  void CREME; void JAUNE; void TOURS; void EV; void fen; return L;
}

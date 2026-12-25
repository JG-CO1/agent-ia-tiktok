/** Humour-wifi — ce qui bouge autour : le parchemin (toutes ses bandes), le vase, le chat, les chiens du mur, le fauteuil qui avance tout seul, le lierre, le tiret du bas, les feux d'artifice, le cadenas. PUR. */
import { fen, sursaut, type M4 } from "../fleurs/poses";
import { bx, chaise, canape, cy, devant, eclats, feuilles, gouttes, impacts, liste, pluie, poussiere, pq, rai, repere, sp, tasse, tube, vapeur, type Fam, type ListeO } from "./outils";
import { CAN14, CAD1, GRIMPE, H14, MI2, P9, RAPPEL, ZG, domino, fauteuilG, telephone, trouve, classeur, acteurs } from "./acteurs";
import { AUTEL, CADRE_Z, E, EM, ESC, ESC_HAUT, ET, FAUT0, FAUT1, FAUT9, GUER, H_AUTEL, H_FAUT, H_GUER, MA9, MEDOR2, PI, RYV, SALON, TAB, TABS, VIDE, XR, alea, borne, cadreX, k01, lisse, mel, placeC, planDe, pt, tr, type Donnees, type Lieu, type Plan, type V3 } from "./histoire";
import { cadreChien, chat, medorDeux } from "./chiens";
import { COTE, FEN, FENK, LFK, MT, PLAQUE, PRO, TOUCHES, TRACT } from "./lieux";
import { PIED, REEL, chemin, enBoites, frontOuv, parPoints, pendant, rouleau, sDe, surEscalier, V_OUV, type Ruban } from "./ruban";
import { COQUES, CREME, FLEURS, MAMIE, OR, PARCH, PARCH_O, TIAGO } from "./styles";
import { texBatterie, texCadran, texDentelle, texHalo, texHaloChaud, texNuit, texRetombe, texSigne, texSpirale } from "./toile";

const N = false as const;
type Cam = { pos: V3; look: V3; fov: number };
const h = (T: number, w: number, g = 0) => Math.sin(T * w + g);
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const B0 = (L: ListeO, p: V3, s: V3, c: string, k: Fam, M: M4 | null = null, r?: V3, lum?: number) => bx(L, p, s, c, k, r, M, lum, N);

// ------------------------------------------------------------------ Meubles qui bougent
/** Le fauteuil sous plastique : il couine, il roule, il attend vos genoux. */
export function fauteuil(L: ListeO, M: M4): void {
  const c = "#E8953A", c2 = "#F2B45E"; bx(L, [0, 0.21, -0.02], [1.36, 0.26, 0.62], "#C8702A", "tissu", undefined, M, undefined, "fauteuil"); bx(L, [0, H_FAUT - 0.07, 0.0], [0.98, 0.14, 0.62], c2, "tissu", undefined, M, undefined, "~assise"); bx(L, [0, 0.98, -0.24], [1.3, 1.24, 0.24], c, "tissu", [-0.06, 0, 0], M, undefined, "dossier"); B0(L, [0, 1.66, -0.28], [1.06, 0.2, 0.26], c2, "tissu", M, [-0.06, 0, 0]);
  for (const s of [-1, 1]) { bx(L, [s * 0.63, 0.5, -0.02], [0.24, 0.56, 0.66], c, "tissu", undefined, M, undefined, "accoudoir"); B0(L, [s * 0.63, 0.79, 0.0], [0.28, 0.1, 0.68], c2, "tissu", M); B0(L, [s * 0.63, 0.5, 0.33], [0.2, 0.5, 0.05], "#C8702A", "tissu", M); for (const z of [-0.24, 0.24]) sp(L, [s * 0.55, 0.05, z], [0.12, 0.1, 0.12], "#3A2A22", "lisse", undefined, M); }
  for (let i = 0; i < 6; i++) sp(L, [-0.44 + 0.18 * i, 1.1 + 0.26 * (i % 2), -0.115 - 0.02 * (i % 2)], [0.16, 0.16, 0.03], FLEURS[i % 4], "tissu", undefined, M); pq(L, [0, 1.42, -0.125], [0.7, 0.62], texDentelle(), { M, r: [-0.06, 0, 0], alpha: true, rug: 0.95 });
  // la housse en plastique
  B0(L, [0, 1.02, -0.24], [1.38, 1.36, 0.3], "#F4FBFF", "verre", M, [-0.06, 0, 0]); for (const s of [-1, 1]) B0(L, [s * 0.63, 0.52, 0], [0.31, 0.68, 0.74], "#F4FBFF", "verre", M);
}
/** Où est le fauteuil du salon : il glisse, tout seul, derrière les genoux de Tiago. */
export const glisse4 = (d: Donnees, T: number): number => { const e = E(d); return planDe(d, T) === "s4p3" ? k01(T, e.glisse, e.colle) : 0; };
export function mobile(d: Donnees, T: number, ou: Lieu): ListeO {
  const L = liste(), p = planDe(d, T);
  if (ou === "salon" && p !== "s14p1" && p !== "m2") fauteuil(L, repere(m3(FAUT0, FAUT1, glisse4(d, T)), 0)); if (ou === "salon" && p === "s14p1") canape(L, repere(CAN14, 0), 2.6, "#E8953A", H14, []);
  if (ou === "galerie") fauteuil(L, repere([fauteuilG(d, T).x, 0, ZG], p === "s5p2" ? 0 : 0.0));
  if (ou === "tricot") { fauteuil(L, repere(FAUT9, -0.2)); if (p.startsWith("s10") || p === "s11p1") chaise(L, repere(VIDE, RYV), 0.46 * ET, "#8E4E2C", "bois", "#2FA3A6"); }
  return L;
}

// ------------------------------------------------------------------ LE PARCHEMIN
/** Enroulé autour de Tiago, debout sur son fauteuil. `f` 0..1 : il retombe en tas à ses pieds. */
function emballage(d: Donnees, T: number, f: number, plan: Plan): Ruban[] {
  const a = trouve(d, T, "tiago"), sq = plan.startsWith("s9") || plan === "m1" ? a?.sq : undefined, R = tr(null, P9, [0, -0.25, 0], ET), y0 = mel(0.22, 0.02, f), y1 = mel(1.52, 0.34, f), g = mel(1, 1.12, f), P: Array<{ p: V3; w: V3 }> = [], tours = 3.25, n = 46;
  // du sol au fauteuil, puis il monte en spirale
  const S = (x: number, y: number, z: number): V3 => pt(R, [x, y, z]); const sol0: V3 = [P9[0] - 0.5, 0.09, 2.15];
  P.push({ p: sol0, w: [1, 0, 0.1] }, { p: [P9[0] - 0.38, 0.09, 1.3], w: [1, 0, 0.1] }, { p: [P9[0] - 0.26, 0.09, 0.2], w: [1, 0, 0] }, { p: [P9[0] - 0.1, 0.075, -0.4], w: [1, 0, 0] }, { p: [P9[0] - 0.02, 0.1, FAUT9[2] + 0.62], w: [1, 0, 0] }, { p: [P9[0], H_FAUT + 0.08, FAUT9[2] + 0.5], w: [0.8, 0.4, 0] });
  for (let i = 0; i <= n; i++) { const u = i / n, th = 0.35 + u * tours * 2 * PI, y = mel(y0, y1, u), lac = sq ? 0.02 * h(T, 3.1) * y : 0, rx = (0.66 + 0.015 * h(th, 2) + 0.012 * i / 10) * g, rz = (0.48 + 0.012 * i / 10) * g, c = Math.sin(th), s = Math.cos(th), q = S(c * rx + lac, y, s * rz), o = S(lac, y, 0); const r: V3 = [q[0] - o[0], 0, q[2] - o[2]], m = Math.hypot(r[0], r[2]) || 1; P.push({ p: q, w: [-0.12 * r[0] / m, 1, -0.12 * r[2] / m] }); }
  if (sq && f < 0.4) { const m = pt(sq.coudeG, [0, -0.56, 0.12]), e = P[P.length - 1].p; P.push({ p: [mel(e[0], m[0], 0.5) + 0.12, mel(e[1], m[1], 0.35), mel(e[2], m[2], 0.5) + 0.22], w: [0.4, 0.9, 0] }, { p: [m[0] + 0.02, m[1], m[2] + 0.06], w: [1, 0.15, 0] }, { p: [m[0] + 0.14, m[1] + 0.12, m[2] - 0.12], w: [1, 0.1, 0] }, { p: [m[0] + 0.24, m[1] - 0.3, m[2] - 0.24], w: [1, 0.1, 0] }, { p: [m[0] + 0.28 + 0.04 * h(T, 3), m[1] - 0.95, m[2] - 0.24], w: [1, 0, 0.1] }); }
  return [parPoints("emballe", P, 0.52, 0.07, { s0: 1.0, k: 2.3 })];
}
/** Toutes les bandes de papier visibles à l'instant T. */
export function rubans(d: Donnees, T: number): Ruban[] {
  const p = planDe(d, T), e = E(d);
  switch (p) {
    case "s1p1": { const f = frontOuv(d, T); return [surEscalier("long", f, T, { houle: 0.34 })]; }
    case "s1p2": return [surEscalier("long", sDe(9), T, { houle: 0.05 * (1 - k01(T, e.c("s1p2"), e.c("s1p2") + 0.7)) })];
    case "s2p1": case "s2p2": case "s2p3": case "s4p1": case "s4p2": case "s4p3": return [surEscalier("long", sDe(9), T)];
    case "s14p1": { const f = frontFin(d, T); return [surEscalier("long", f, T, { bout: 0 })]; }
    case "s3p1": case "s3p2": case "s3p3": { const R: Ruban[] = []; for (let i = 0; i < 9; i++) { const [x, y, z] = FEN(i), t0 = e.raconte - 0.1 + 0.07 * ((i * 4) % 9), k = p === "s3p3" ? 0.35 + 0.65 * k01(T, t0, t0 + 0.42) : 0.35; R.push(pendant(`f${i}`, [x + 1.17, y - 0.55, z + 0.5], 2.5 * k, T, 0.46, { g: i, s0: i * 0.9, vent: 0.55 })); } return R; }
    case "s5p1": case "s5p3": { const g = fauteuilG(d, T), v = borne(g.v / 5), P: Array<{ p: V3; w: V3 }> = []; for (let i = 0; i <= 14; i++) { const u = i / 14; P.push({ p: [g.x - 0.62 - u * mel(0.5, 3.6, v), mel(1.5, mel(0.25, 1.75, v), u) + 0.24 * u * h(T, 13, -u * 7) * v, ZG - 0.42 + 0.2 * u * h(T, 9, -u * 5)], w: [0, 1, 0.25 * h(T, 7, -u * 4)] }); } return [parPoints("traine", P, 0.6, 0.1, { s0: 5.2, k: 2 })]; }
    case "s7p1": case "s7p2": case "s7p3": case "s8p1": case "s10p3": { const P: Array<{ p: V3; w: V3 }> = []; for (let i = 0; i <= 8; i++) { const u = i / 8; P.push({ p: [0.1 + 0.35 * Math.sin(u * 5), 0.075, -0.55 + u * 8.4], w: [1, 0, -0.2 * Math.cos(u * 5)] }); } return [parPoints("tapis", P, 0.95, 0.14, { s0: 0, k: 1.35 })]; }
    case "s8p2": case "s8p3": case "s8p4": { const P: Array<{ p: V3; w: V3 }> = [], a = -1.36, b = 0.45; for (let i = 0; i <= 8; i++) { const u = i / 8; P.push({ p: [mel(a, b, u), 0.05 - 0.34 * 4 * u * (1 - u) + 0.02 * h(T, 4, u * 6), -0.05], w: [0, 0.06 * h(T, 3, u * 4), 1] }); } return [parPoints("pont", P, 0.72, 0.1, { s0: 1, k: 1.8 })]; }
    case "s9p1": case "s9p2": return emballage(d, T, 0, p);
    case "s9p3": return emballage(d, T, k01(T, e.silence, e.silence + 0.5), p);
    case "s10p1": case "s10p2": case "s10p4": case "s11p1": return emballage(d, T, 1, p);
    case "m1": return emballage(d, T, 0, p);
    case "m2": return [surEscalier("long", sDe(9), 0)];
    case "s11p2": case "s12p1": case "s12p2": case "s12p4": case "s13p1": case "s13p2": case "s13p3": { const y = TABS[1] + 0.06, z = TABS[2] / 2, x = p.startsWith("s13") ? -0.12 : 0.0, P: Array<{ p: V3; w: V3 }> = [{ p: [x, y, -0.55], w: [1, 0, 0] }, { p: [x, y, 0.1], w: [1, 0, 0] }, { p: [x, y + 0.005, z - 0.04], w: [1, 0, 0] }, { p: [x, y - 0.12, z + 0.1], w: [1, 0, 0] }, { p: [x, y - 0.5, z + 0.12], w: [1, 0, 0] }, { p: [x - 0.03, 0.12, z + 0.18], w: [1, 0, 0] }, { p: [x - 0.06, 0.075, z + 0.5], w: [1, 0, 0.05] }, { p: [x - 0.12, 0.07, z + 1.4], w: [1, 0, 0.1] }, { p: [x - 0.3, 0.07, z + 2.6], w: [1, 0, 0.2] }, { p: [x - 0.6, 0.05, z + 4.4], w: [1, 0, 0.2] }]; return [parPoints("table", P, 0.86, 0.1, { s0: 9.7, k: 1.5 })]; }
    default: return [];
  }
}
/** À la fin, le rouleau remonte l'escalier tout seul. */
const frontFin = (d: Donnees, T: number): number => { const e = E(d), u = borne((T - e.question - 0.15) / 3.3); return mel(PIED - 0.3, 2.6 + ESC.g, u) + 0.12 * h(T, 7); };
function tambour(L: ListeO, p: V3, r: number, a: number, l: number): void { cy(L, p, [2 * r, l, 2 * r], PARCH, "papier", [a, 0, PI / 2], null, undefined, N); for (const s of [-1, 1]) pq(L, [p[0] + s * (l / 2 + 0.006), p[1], p[2]], [2 * r, 2 * r], texSpirale(), { r: [0, s * PI / 2, 0], alpha: true, rug: 0.9 }); for (let i = 0; i < 6; i++) { const b = a + i * PI / 3; B0(L, [p[0], p[1] + r * Math.cos(b), p[2] + r * Math.sin(b)], [l * 0.7, 0.012, 0.09], i ? "#4A3A4E" : "#D8372E", "papier", null, [b, 0, 0]); } }

// ------------------------------------------------------------------ Le salon
/** Les cadres du salon : [x, y, z, lacet, échelle, chien]. */
const MUR_S: Array<[number, number, number, number, number, number]> = [
  [2.3, 2.1, SALON.zf + 0.02, 0, 0.62, 2], [3.45, 2.05, SALON.zf + 0.02, 0, 0.66, 0], [4.6, 2.1, SALON.zf + 0.02, 0, 0.6, 13], [2.35, 3.75, SALON.zf + 0.02, 0, 0.6, 8], [3.45, 3.75, SALON.zf + 0.02, 0, 0.64, 6], [4.55, 3.75, SALON.zf + 0.02, 0, 0.6, 3], [2.35, 5.35, SALON.zf + 0.02, 0, 0.6, 12], [3.45, 5.4, SALON.zf + 0.02, 0, 0.6, 4], [4.55, 5.35, SALON.zf + 0.02, 0, 0.6, 11],
  [-2.15, 4.0, SALON.zf + 0.02, 0, 0.6, 5], [-3.25, 4.0, SALON.zf + 0.02, 0, 0.6, 10], [-4.35, 3.4, SALON.zf + 0.02, 0, 0.6, 7], [-2.15, 5.55, SALON.zf + 0.02, 0, 0.6, 1], [-3.25, 5.55, SALON.zf + 0.02, 0, 0.6, 15],
  [ESC.x0 + 0.02, 5.6, -6.6, PI / 2, 0.62, 9], [ESC.x1 - 0.02, 5.6, -6.6, -PI / 2, 0.62, 14],
];
function chiensSalon(L: ListeO, T: number, cam: Cam, vers: V3 | null, k: number): void {
  for (const [x, y, z, ry, e, i] of MUR_S) { if (Math.hypot(cam.look[0] - x, cam.look[1] - y) > 9) continue; const t: V3 | undefined = vers ? [k * borne((y + 0.9 - vers[1]) * 0.3, -0.2, 0.9), k * borne((vers[0] - x) * 0.75, -1.0, 1.0), 0.06 * h(T, 1.3, i)] : [0, 0.12 * h(T, 0.9, i), 0.05 * h(T, 1.3, i)]; cadreChien(L, tr(null, [x, y, z], [0, ry, 0.025 * Math.sin(i * 7)], e), i, T, { tete: t }); }
}
function ouverture(L: ListeO, d: Donnees, T: number, cam: Cam): void {
  const e = E(d), v = e.vit, vv = e.vase, z0 = -1.92, x0 = 0.95, t = T - vv;
  // la sellette et son vase, fauchés par le rouleau
  const pen = t < 0 ? 0 : -1.42 * Math.min(1, (t / 0.42) ** 2), S = tr(null, [x0 + 0.1, 0, z0], [0, 0, pen]); cy(L, [0, 0.05, 0], [0.62, 0.1, 0.62], "#8E5630", "bois", undefined, S, undefined, N); cy(L, [0, 0.66, 0], [0.13, 1.2, 0.13], "#8E5630", "bois", undefined, S, undefined, N); cy(L, [0, 1.28, 0], [0.62, 0.08, 0.62], "#A8683A", "bois", undefined, S, undefined, N);
  const VASE = (M: M4) => { sp(L, [0, 0.32, 0], [0.56, 0.6, 0.56], "#2E6AD8", "lisse", undefined, M); cy(L, [0, 0.66, 0], [0.26, 0.2, 0.26], "#2E6AD8", "lisse", undefined, M, undefined, N); cy(L, [0, 0.33, 0], [0.57, 0.09, 0.57], "#FFF6E4", "lisse", undefined, M, undefined, N); for (let i = 0; i < 7; i++) { const a = i * 0.9, q = pt(M, [0.24 * Math.sin(a), 1.15 + 0.12 * (i % 3), 0.24 * Math.cos(a)]); tube(L, pt(M, [0, 0.7, 0]), q, 0.035, "#3E8A3A"); sp(L, q, [0.24, 0.24, 0.24], FLEURS[i % 4], "laine"); sp(L, [q[0], q[1] + 0.02, q[2] + 0.1], [0.09, 0.09, 0.07], "#D8443A", "laine"); } };
  const fl = 0.62; if (t < 0) VASE(tr(null, [x0 + 0.1, 1.32 + 0.02 * h(T, 40), z0], [0, 0, 0.05 * h(T, 30)])); else if (t < fl) { const u = t; VASE(tr(null, [x0 + 0.1 + 1.05 * u, 1.32 + 2.7 * u - 7 * u * u, z0 + 3.6 * u], [4.2 * u, 0, -5 * u])); }
  const im: V3 = [x0 + 0.1 + 1.05 * fl, 0.16, z0 + 3.6 * fl]; eclats(L, T, vv + fl, im, { n: 26, v: 2.4, dir: [0.2, 0.7, 0.2], c: ["#2E6AD8", "#FFF6E4", "#4A86F0"], k: "lisse", e: 0.24, g: 9 }); gouttes(L, T, vv + fl, im, { n: 24, v: 2.6, dir: [0.1, 0.9, 0.1], c: "#A8E0FA", e: 0.1 }); if (t >= fl) for (let i = 0; i < 7; i++) { const a = i * 0.9, k = 1 - Math.exp(-(t - fl) * 6), q: V3 = [im[0] + 0.7 * k * Math.sin(a), 0.1, im[2] + 0.6 * k * Math.cos(a)]; sp(L, q, [0.24, 0.2, 0.24], FLEURS[i % 4], "laine"); tube(L, q, [q[0] + 0.3 * Math.sin(a + 2), 0.04, q[2] + 0.3 * Math.cos(a + 2)], 0.035, "#3E8A3A"); }
  // le coussin emporté
  { const u = T * v, ph = Math.min(u / 1.25, 1), q: V3 = [mel(-0.3, -1.75, ph), mel(3.3, 0.18, ph) + 1.0 * Math.sin(PI * ph) * (1 - ph) + 0.42 * Math.abs(Math.sin(ph * 9)) * (1 - ph), mel(-5.4, 1.5, ph)]; B0(L, q, [0.74, 0.28, 0.74], "#8A5AC8", "tissu", null, [6.2 * ph, 0.6 * ph, 0.9 * (1 - ph)]); }
  // le chat surfe, puis saute de côté
  { const u = T * v, f = frontOuv(d, T), s = f - 1.25, saute = 0.72; if (u < saute) { const q = chemin(s), an = Math.atan2(q.n[2], q.n[1]); chat(L, tr(null, [q.p[0] - 0.1, q.p[1] + 0.03, q.p[2]], [an, 0, 0.12 * h(T, 21)], 1.15), 1, T); } else { const q = chemin(S0(saute)), w = borne((u - saute) / 0.55), r: V3 = [mel(q.p[0] - 0.1, -1.7, w), 0.03 + 1.1 * 4 * w * (1 - w) * 0.8, mel(q.p[2], -0.5, w)]; chat(L, tr(null, r, [0, mel(0, 0.7, w), 0], 1.15), mel(1, 0.6, w), T); } }
  const f = frontOuv(d, T), r = mel(0.66, 0.36, borne((f - 3 - ESC.g) / 17)), R = rouleau(f, r); if (f < sDe(9)) { tambour(L, R.p, r, R.a, 1.36); for (let i = 0; i < 9; i++) { const u = (T * 2.4 + i / 9) % 1, q = chemin(Math.max(0.2, f - 0.5 - u * 2)); sp(L, [q.p[0] + (i % 2 ? 0.8 : -0.8) + 0.2 * (alea(i) - 0.5), q.p[1] + 0.12 + 0.5 * u, q.p[2]], [0.2 * (1 - u), 0.2 * (1 - u), 0.2 * (1 - u)], "#F2E4C8", "laine"); } } void cam;
}
const S0 = (u: number): number => 3.2 + V_OUV * u - 1.25;
/** Le vase cassé et la sellette couchée restent là ensuite. */
function restes(L: ListeO, d: Donnees): void { const e = E(d), fl = 0.62, im: V3 = [1.05 + 1.05 * fl, 0.16, -1.92 + 3.6 * fl]; eclats(L, e.vase + fl + 9, e.vase + fl, im, { n: 26, v: 2.4, dir: [0.2, 0.7, 0.2], c: ["#2E6AD8", "#FFF6E4", "#4A86F0"], k: "lisse", e: 0.24, g: 9 }); for (let i = 0; i < 7; i++) { const a = i * 0.9, q: V3 = [im[0] + 0.7 * Math.sin(a), 0.1, im[2] + 0.6 * Math.cos(a)]; sp(L, q, [0.24, 0.2, 0.24], FLEURS[i % 4], "laine"); tube(L, q, [q[0] + 0.3 * Math.sin(a + 2), 0.04, q[2] + 0.3 * Math.cos(a + 2)], 0.035, "#3E8A3A"); } }

// ------------------------------------------------------------------ La rue
function rueVivante(L: ListeO, d: Donnees, T: number): void {
  const e = E(d), p = planDe(d, T), k = p === "s3p3" ? k01(T, e.c("s3p3"), e.c("s3p3") + 0.35) : 0, PE = ["#EBC0A0", "#C98E62", "#8A5638", "#F0C8A4"], BL = ["#E8703A", "#8A5AC8", "#1FA3A6", "#E0508E", "#3A86E0"], PO = ["#EDE8F2", "#D8D4E4", "#C8C4D4"];
  for (let i = 0; i < 9; i++) { const [x, y, z] = FEN(i), g = i * 1.7, u = h(T, 6, g), b = BL[i % 5], q = PE[i % 4], M = tr(null, [x - 0.3, y - 0.95, z + 0.12], [0, 0.25 + 0.1 * h(T, 2, g), 0.05 * h(T, 4, g)], 0.72);
    B0(L, [0, 0.38, 0], [0.86, 0.8, 0.46], b, "tissu", M); const H = tr(M, [0, 0.84, 0.02], [-0.1 * k + 0.06 * h(T, 5, g), 0.1 * u, 0.08 * h(T, 3, g)]); B0(L, [0, 0.36, 0], [0.76, 0.74, 0.7], q, "peau", H); B0(L, [0, 0.72, -0.04], [0.84, 0.2, 0.82], PO[i % 3], "laine", H); sp(L, [0, 0.94, -0.16], [0.44, 0.38, 0.42], PO[i % 3], "laine", undefined, H); for (const s of [-1, 1]) { B0(L, [s * 0.17, 0.42, 0.36], [0.2, 0.18, 0.03], "#FFF6E0", "lisse", H); B0(L, [s * 0.17, 0.42, 0.378], [0.09, 0.1, 0.02], "#2A1A2A", "mat", H); } B0(L, [0, 0.16, 0.36], [0.26, 0.05 + 0.12 * Math.max(0, h(T, 15, g)), 0.03], "#7A1E2A", "mat", H); const A = tr(M, [0.5, 0.66, 0.1], [-1.4 - 0.5 * u - 0.7 * k, 0, 0.5]); B0(L, [0, -0.3, 0], [0.24, 0.62, 0.26], b, "tissu", A); B0(L, [0, -0.66, 0], [0.2, 0.18, 0.22], q, "peau", A);
    const K = tr(null, [x + 0.42, y - 0.95, z + 0.2], [0, -0.3, 0], 0.54), c = ["#F2B83A", "#2EA86A", "#E8443A"][i % 3], q2 = PE[(i + 2) % 4]; B0(L, [0, 0.3, 0], [0.78, 0.66, 0.46], c, "tissu", K); const G = tr(K, [0, 0.66, 0.04], [0.3 + 0.08 * h(T, 11, g), 0, 0.05 * h(T, 7, g)]); B0(L, [0, 0.36, 0], [0.76, 0.74, 0.7], q2, "peau", G); B0(L, [0, 0.74, -0.03], [0.82, 0.22, 0.8], ["#3A2218", "#D89A3E", "#1E1418"][i % 3], "laine", G); for (const s of [-1, 1]) B0(L, [s * 0.17, 0.38, 0.36], [0.1, 0.12, 0.03], "#1E1418", "mat", G); B0(L, [0.1 + 0.06 * h(T, 19, g), 0.12, 0.5], [0.07, 0.3, 0.07], "#2E6AD8", "lisse", K, [0.4, 0, 0.3]); B0(L, [-0.05, 0.02, 0.5], [0.6, 0.05, 0.42], "#FFFDF4", "papier", K, [0.4, 0, 0]); }
  // un pigeon qui écoute, des pétales
  for (let i = 0; i < 3; i++) { const s = 1.9 + 0.5 * i, q: V3 = [s, 0.17, 1.3 + 0.5 * (i % 2)]; sp(L, q, [0.24, 0.24, 0.4], "#8E98AC", "laine", [0.2 * Math.max(0, h(T, 6, i * 2)), 0.6 * i, 0]); sp(L, [q[0] + 0.05, q[1] + 0.2 - 0.09 * Math.max(0, h(T, 6, i * 2)), q[2] + 0.16], [0.16, 0.17, 0.17], "#5A6A8E", "laine"); B0(L, [q[0] + 0.06, q[1] + 0.19 - 0.09 * Math.max(0, h(T, 6, i * 2)), q[2] + 0.27], [0.05, 0.04, 0.09], "#F2A83A", "mat"); }
  feuilles(L, T, { c: [0, 4, 0], s: [8, 8, 5] }, 14, ["#F28AB0", "#FFD84A", "#FFFFFF"], 0.8);
}

// ------------------------------------------------------------------ La galerie
function galerieVivante(L: ListeO, d: Donnees, T: number, cam: Cam): void {
  const p = planDe(d, T), e = E(d), g = fauteuilG(d, T); for (let i = -2; i <= 16; i++) { const x = cadreX(i), dx = Math.abs(x - cam.look[0]); if (dx > 7 || x > MEDOR2 - 2.6) continue; cadreChien(L, tr(null, [x, 2.05, CADRE_Z - 0.13], [0, 0, 0.03 * Math.sin(i * 5)], 1.08), (i + 16) % 16, T, { tete: [0.05 * h(T, 2, i), borne((g.x - x) * 0.4, -0.75, 0.75), 0] }); }
  if (Math.abs(MEDOR2 - cam.look[0]) < 9) { medorDeux(L, tr(null, [MEDOR2, 1.95, CADRE_Z - 0.13]), k01(T, e.c("s5p3") + 0.75, e.c("s5p3") + 1.25), T); if (p === "s5p3" || p === "s5p4") rai(L, [MEDOR2 + 1.2, 8.5, 1.5], [MEDOR2, 2.4, -1.2], 1.1, cam.pos, 0.28); }
  if (p === "s5p2") { const a = e.c("s5p2"), n = 3 + (T - a) * 9.5; for (let i = 0; i < 15; i++) { const u = borne(n - i); if (u <= 0) continue; const y = 0.08 + i * 0.235 + (1 - lisse(u)) * 1.6; classeur(L, tr(null, [g.x + 1.34 + 0.09 * h(i, 2.3), y, ZG + 0.1], [PI / 2, 0, 0.3 * h(i, 1.7)]), ["#8A5AC8", "#E8443A", "#2E6AB8", "#F2B83A", "#2EA86A"][i % 5], 0.98); } }
  if (p === "s5p1") for (let i = 0; i < 9; i++) { const u = (T * 3 + i / 9) % 1; B0(L, [g.x - 0.7 - 2.6 * u, 0.3 + 0.28 * i, ZG + 0.4 * h(i, 3)], [0.9, 0.025, 0.025], "#FFF6DC", "lum", null, undefined, 0.7 * (1 - u)); }
}

// ------------------------------------------------------------------ Le champ
function champVivant(L: ListeO, d: Donnees, T: number, cam: Cam): void {
  const e = E(d), p = planDe(d, T); pluie(L, T, { c: [0, 4.2, 0], s: [11, 9, 9] }, 210, "#DCEBFF", 0.14, 15); impacts(L, T, { c: [0, 0.03, 2], s: [7, 0, 6] }, 30);
  // le lierre qui cachait tout
  const V = ["#3E7E3A", "#4E9444", "#2E6A32", "#5EA84E"]; for (let i = 0; i < 74; i++) { const a = alea(i * 3) * 2 * PI, q = alea(i * 5), q0 = pt(MT, [1.35 * Math.sin(a) * (1 - 0.35 * q), 0.35 + 2.6 * q, 0.2 + 1.75 * Math.cos(a) * (1 - 0.3 * q)]), t = p === "s6p1" ? 0 : Math.max(0, T - e.lierre - 0.16 * (1 - q)), y = Math.max(0.12, q0[1] - 6.5 * t * t), po = y <= 0.13, s = 0.62 + 0.4 * alea(i * 7), w = 1 + Math.min(0.5, t * 1.2), M = tr(null, [TRACT[0] + (q0[0] - TRACT[0]) * w, y, TRACT[2] + (q0[2] - TRACT[2]) * w]); if (p === "s6p3" && (i % 2 || (M.elements[14] > -1.6 && M.elements[12] > -0.2))) continue; B0(L, [0, 0, 0], [s, po ? 0.16 : s * 0.55, s], V[i % 4], "herbe", M, [0.5 * (alea(i) - 0.5) + 0.06 * h(T, 3, i), a, 0.5 * (alea(i * 9) - 0.5)]); }
  // la mousse sur la plaque : elle part sous la manche
  const k = p === "s6p3" ? k01(T, e.frotte + 0.15, e.frotte + 0.9) : 0; for (let i = 0; i < 13; i++) { const x = -0.5 + 0.083 * i * 1.0, u = borne(k * 1.6 - 0.05 * i); if (u >= 0.98) continue; sp(L, [x, PLAQUE[1] + 0.2 * (alea(i * 3) - 0.5) - 0.3 * u * u, PLAQUE[2] + 0.02], [0.24 * (1 - u), 0.3 * (1 - u), 0.09], V[(i + 1) % 4], "herbe", undefined, MT); }
  if (p === "s6p3") gouttes(L, (T - e.frotte) % 0.4, 0, pt(MT, [-0.1, 0.8, PLAQUE[2] + 0.1]), { n: 8, v: 1.8, dir: [0, 0.4, 0.6], c: "#5A7A3A", e: 0.08 });
  // une grenouille à l'abri du parapluie
  const f: V3 = [-1.9, 0.16 + 0.12 * Math.abs(h(T, 3)), 2.6]; sp(L, f, [0.34, 0.26, 0.36], "#5ACB4E", "lisse"); for (const s of [-1, 1]) { sp(L, [f[0] + s * 0.1, f[1] + 0.15, f[2] + 0.1], [0.13, 0.13, 0.13], "#5ACB4E", "lisse"); sp(L, [f[0] + s * 0.1, f[1] + 0.16, f[2] + 0.155], [0.07, 0.08, 0.05], "#14141E", "lisse"); } void cam;
}

// ------------------------------------------------------------------ Les cousins
function cousinsVivants(L: ListeO, d: Donnees, T: number): void {
  const p = planDe(d, T); if (p === "s10p3") for (let i = 0; i < 14; i++) { const q = placeC(i), t0 = domino(d, i); if (T < t0 - 0.1) continue; const k = k01(T, t0 - 0.1, t0 + 0.06), D: V3 = [q.p[0] + 0.86 * Math.sin(q.ry), 0.0, q.p[2] + 0.86 * Math.cos(q.ry)]; telephone(L, tr(null, [D[0], mel(0.42, 0.1, k), D[2]], [mel(0.5, PI / 2, k), 0, -q.ry]), null, COQUES[i % 7], 0.9); }
  poussiere(L, T, { c: [0, 2.6, 0], s: [8, 4, 8] }, 34); void GRIMPE;
}

// ------------------------------------------------------------------ Le tiret du bas
/** Un petit « _ » blanc, deux yeux, deux petites jambes. */
export function tiret(L: ListeO, M: M4, T: number, k: { regard: V3; peur: number }): void {
  const y = 0.42 + 0.03 * Math.abs(h(T, 6)); B0(L, [0, y, 0], [1.5, 0.3, 0.36], "#FFFFFF", "lum", M, [0, 0, 0.04 * h(T, 3)], 1.05); for (const s of [-1, 1]) { B0(L, [s * 0.4, 0.14, 0], [0.13, 0.3, 0.13], "#26366E", "mat", M, [0.4 * h(T, 6, s) * k.peur, 0, 0]); B0(L, [s * 0.4, 0.04, 0.07], [0.2, 0.08, 0.3], "#E8443A", "lisse", M); const e = 0.27 + 0.05 * k.peur, X: V3 = [s * 0.24, y + 0.24, 0.12]; sp(L, X, [e, e * 1.15, 0.2], "#FFFFFF", "lisse", undefined, M); sp(L, [X[0], X[1], X[2] - 0.05], [e + 0.07, e * 1.15 + 0.07, 0.18], "#26366E", "lisse", undefined, M); sp(L, [X[0] + 0.06 * k.regard[0], X[1] + 0.06 * k.regard[1], X[2] + 0.09], [0.13, 0.15, 0.07], "#14101E", "lisse", undefined, M); } B0(L, [0, y - 0.04, 0.19], [0.14, 0.05 + 0.05 * k.peur, 0.02], "#26366E", "mat", M);
}
/** Au fond de la rue, entre les touches : il regarde, puis il file se cacher derrière la touche. */
export const TIR_Z = -4.35;
function clavierVivant(L: ListeO, d: Donnees, T: number, cam: Cam): void {
  const e = E(d), p = planDe(d, T); for (const a of acteurs(d, T)) { const H = a.sq.tete, A = pt(H, [0, 0.74, 0.6]), D = pt(H, [0, 0.5, 5.2]); rai(L, A, D, 0.5, cam.pos, 0.16); L.p.push({ m: tr(null, A, [0, Math.atan2(cam.pos[0] - A[0], cam.pos[2] - A[2]), 0], [0.5, 0.5, 1]), tex: texHaloChaud(), alpha: true, additif: true, opac: 0.42, brut: 1 }); }
  for (const q of RAPPEL) { const a = trouve(d, T, `c${q.i}`); if (!a) continue; const m = pt(a.sq.coudeG, [0, -0.55, 0.05]), b = pt(a.sq.bassin, [0, 0, 0.25]), hx = q.x < -0.4 ? -1.22 : 1.24; tube(L, [hx, 0.02, q.z], m, 0.06, "#FFB23A", "laine"); tube(L, m, b, 0.06, "#FFB23A", "laine"); tube(L, b, [b[0] + 0.1 * h(T, 2), b[1] - 2.4, b[2]], 0.05, "#FFB23A", "laine"); cy(L, [hx + (hx < 0 ? -0.2 : 0.2), 0.08, q.z], [0.13, 0.2, 0.13], "#E8443A", "metal", undefined, null, undefined, N); }
  // ce qu'on perd sous un clavier : miettes, trombone, bonbon, un cheveu
  for (let i = 0; i < 26; i++) { const x = -1.9 + 3.0 * alea(i * 3), z = -4.3 + 5.6 * alea(i * 5 + 1), s = 0.12 + 0.24 * alea(i * 7); B0(L, [x, -PRO + s * 0.4, z], [s, s * 0.8, s * 0.9], ["#E8B060", "#D89040", "#F4D090"][i % 3], "beton", null, [alea(i), i, alea(i * 2)]); }
  { const q: V3 = [0.42, -PRO + 0.05, -0.75]; for (const [x, z, l, r] of [[-0.14, 0, 0.9, 0], [0.14, 0.06, 0.8, 0], [0.04, -0.06, 0.6, 0]] as const) tube(L, [q[0] + x, q[1], q[2] + z - l / 2], [q[0] + x + r, q[1], q[2] + z + l / 2], 0.06, "#F28AB0", "metal"); for (const [z, a, b] of [[-0.42, -0.14, 0.14], [0.45, -0.14, 0.04]] as const) tube(L, [q[0] + a, q[1], q[2] + z], [q[0] + b, q[1], q[2] + z], 0.06, "#F28AB0", "metal"); sp(L, [-1.05, -PRO + 0.24, -1.1], [0.5, 0.48, 0.5], "#E8443A", "lisse"); cy(L, [-1.05, -PRO + 0.24, -1.1], [0.51, 0.1, 0.51], "#FFFFFF", "lisse", [0.5, 0, 0.4], null, undefined, N); for (let i = 0; i < 9; i++) tube(L, [-0.75 + 0.16 * i, -PRO + 0.03, 0.1 + 0.2 * Math.sin(i * 0.8)], [-0.59 + 0.16 * i, -PRO + 0.03, 0.1 + 0.2 * Math.sin((i + 1) * 0.8)], 0.03, "#6A4A32", "mat"); }
  if (p === "s8p4") { const k = k01(T, e.cache, e.cache + 0.36) - 0.33 * k01(T, e.cache + 0.44, e.cache + 0.62), vu = k01(T, e.c("s8p4") + 0.25, e.c("s8p4") + 0.5), M = tr(null, [mel(-0.45, 2.0, k), -PRO + 0.01 + 0.18 * Math.abs(Math.sin(k * 9)) * (1 - k), TIR_Z], [0, mel(0, 0.8, fen(T, e.cache - 0.05, e.cache + 0.1, e.cache + 0.5, e.cache + 0.7)), 0], 1.12); tiret(L, M, T, { regard: [0, mel(-0.6, 0.9, vu), 0], peur: vu }); const H = pt(M, [0, 0.5, 0]); L.p.push({ m: tr(null, [H[0], H[1], H[2] - 0.35], undefined, [3.6, 2.4, 1]), tex: texHalo(), alpha: true, additif: true, opac: 0.5, brut: 0.9 }); }
  poussiere(L, T, { c: [0, 0, 0], s: [9, 12, 8] }, 60, "#BFD0FF", 1.2); void [TOUCHES, COTE];
}

// ------------------------------------------------------------------ Le tricot
/** La box, sous son napperon, avec son cadenas (tenue par mamie sur la miniature). */
export function cadenas(L: ListeO, M: M4, k = 1, secoue = 0): void { const Q = tr(M, [0, 0, 0], [0, 0, secoue], k); for (const s of [-1, 1]) cy(L, [s * 0.1, 0.19, 0], [0.055, 0.2, 0.055], "#D8DCE4", "metal", undefined, Q, undefined, N); cy(L, [0, 0.29, 0], [0.055, 0.25, 0.055], "#D8DCE4", "metal", [0, 0, PI / 2], Q, undefined, N); B0(L, [0, 0, 0], [0.36, 0.3, 0.13], "#F2B62E", "metal", Q); for (let i = 0; i < 4; i++) { B0(L, [-0.114 + i * 0.076, -0.01, 0.07], [0.062, 0.15, 0.03], "#FFF6E4", "lisse", Q); B0(L, [-0.114 + i * 0.076, -0.01, 0.088], [0.026, 0.07, 0.006], "#2A2028", "mat", Q); } }
function tricotVivant(L: ListeO, d: Donnees, T: number, cam: Cam): void {
  const p = planDe(d, T), e = E(d), g = GUER, a = trouve(d, T, "mamie"); if (a && p !== "s11p1") { const m = pt(a.sq.coudeG, [0, -0.5, 0.2]), q: V3 = [-1.95, 0.55, 1.75], P: V3[] = []; for (let i = 0; i <= 8; i++) { const u = i / 8; P.push([mel(m[0], q[0], u), mel(m[1], q[1], u) - 0.3 * Math.sin(PI * u), mel(m[2], q[2], u)]); } for (let i = 0; i < 8; i++) tube(L, P[i], P[i + 1], 0.035, "#E8443A", "laine"); }
  const TA: V3 = p === "s11p1" ? [g[0] + 0.42, H_GUER + 0.01, g[2] - 0.12] : [g[0] - 0.32, H_GUER + 0.01, g[2] - 0.22]; tasse(L, TA, "#2FA3A6", "#8A4A1E"); vapeur(L, [TA[0], H_GUER + 0.25, TA[2]], T, cam.pos, { n: 4, h: 0.6, r: 0.22, force: 0.26 });
  if ((p === "s10p2" && T >= e.pose) || p === "s10p4" || p === "s11p1") telephone(L, tr(null, [0.24, H_GUER + 0.045, 0.24], [PI / 2, 0, 0.1]), null, "#E8443A");
  if (p === "s11p1") { const k = k01(T, e.medor1 - 0.35, e.medor1 + 0.05), m = m3([-0.72, 0.62, 1.05], CAD1, k); medorDeux(L, tr(null, [m[0], m[1] + 0.25 * Math.sin(PI * k), m[2]], [mel(-0.7, -0.09, k), mel(0.3, 0.04, k), 0.05 * sursaut(T, e.medor1 + 0.05, 18, 0.16)], 0.33), 0, T, "1"); }
  // l'écharpe : des mètres de tricot, du panier jusqu'à nos pieds
  { const W: Array<[number, number]> = [[-1.75, 2.35], [-1.35, 3.05], [-0.5, 3.5], [0.45, 3.85], [1.05, 4.5], [0.75, 5.35], [-0.2, 5.8], [-1.3, 6.1]], C = ["#E8443A", "#F2B83A", "#2FA3A6", "#FFF6DC"]; let n = 0; for (let i = 0; i + 1 < W.length; i++) for (let j = 0; j < 4; j++, n++) { const g2 = (u: number, k: 0 | 1) => { const a0 = W[Math.max(0, i - 1)][k], b0 = W[i][k], c0 = W[i + 1][k], d0 = W[Math.min(W.length - 1, i + 2)][k]; return 0.5 * (2 * b0 + (c0 - a0) * u + (2 * a0 - 5 * b0 + 4 * c0 - d0) * u * u + (3 * b0 - a0 - 3 * c0 + d0) * u * u * u); }, u0 = j / 4, u1 = (j + 1) / 4, x0 = g2(u0, 0), z0 = g2(u0, 1), x1 = g2(u1, 0), z1 = g2(u1, 1), l = Math.hypot(x1 - x0, z1 - z0); B0(L, [(x0 + x1) / 2, 0.095 + 0.004 * (n % 2), (z0 + z1) / 2], [0.62, 0.055, l + 0.09], C[Math.floor(n / 2) % 4], "laine", null, [0, Math.atan2(x1 - x0, z1 - z0), 0]); } }
  // le chat joue avec la pelote
  const x = 0.62 + 0.24 * h(T, 1.7), c: V3 = [-0.12, 0.04, 1.75]; chat(L, tr(null, c, [0, 0.95 + 0.2 * h(T, 1.1), 0], 0.7), 0, T, { tete: [0.25, 0.25 * h(T, 1.7), 0] }); sp(L, [x, 0.2, 2.35], [0.3, 0.3, 0.3], "#8A5AC8", "laine", [T * 2, 0, 0]);
}

// ------------------------------------------------------------------ La cuisine
function feu(L: ListeO, T: number, t0: number, p: V3, c: string, g: number): void { const u = T - t0; if (u < 0 || u > 1.5) return; const [X, Y, Z] = FENK, l = LFK[0] / 2 - 0.1, hh = LFK[1] / 2 - 0.1, k = 1 - Math.exp(-u * 3.4), f = 1 - k01(T, t0 + 0.6, t0 + 1.5); for (let i = 0; i < 30; i++) { const a = (i / 30) * 2 * PI + g, r = (0.45 + 0.5 * alea(i * 3 + g)) * k, x = p[0] + Math.cos(a) * r, y = p[1] + Math.sin(a) * r - 0.32 * u * u; if (Math.abs(x - X) > l || Math.abs(y - Y) > hh) continue; const s = 0.085 * f + 0.02; sp(L, [x, y, Z + 0.05], [s, s, 0.03], i % 3 ? c : "#FFF6D0", "lum", undefined, null, 0.6 + 1.6 * f); } }
/** Boîte à couture, cadenassée. */
function boite(L: ListeO, M: M4, sec: number): void { B0(L, [0, 0.25, 0], [1.06, 0.5, 0.66], "#C8283A", "bois", M); B0(L, [0, 0.43, 0], [1.1, 0.06, 0.7], OR, "metal", M); B0(L, [0, 0.53, 0], [1.1, 0.14, 0.7], "#D8384A", "bois", M); for (const x of [-0.47, 0.47]) B0(L, [x, 0.29, 0.335], [0.07, 0.56, 0.03], OR, "metal", M); pq(L, [0, 0.545, 0.356], [0.7, 0.12], texSigne(["COUTURE"], "#FFF6DC", "#8E1426", 0.2), { M }); sp(L, [0.0, 0.66, 0], [0.36, 0.26, 0.36], "#2FA3A6", "tissu", undefined, M); for (let i = 0; i < 6; i++) { const a = i * 1.05, q = pt(M, [0.13 * Math.sin(a), 0.86 + 0.03 * (i % 2), 0.13 * Math.cos(a)]); tube(L, pt(M, [0.08 * Math.sin(a), 0.74, 0.08 * Math.cos(a)]), q, 0.018, "#E8ECF0", "metal"); sp(L, q, [0.06, 0.06, 0.06], FLEURS[i % 4], "lisse"); } for (const [x, c] of [[-0.36, "#F2B83A"], [0.36, "#3A86E0"]] as const) { cy(L, [x, 0.7, 0], [0.16, 0.2, 0.16], c, "laine", undefined, M, undefined, N); for (const y of [0.6, 0.81]) cy(L, [x, y, 0], [0.21, 0.035, 0.21], "#E8D0A0", "bois", undefined, M, undefined, N); } cadenas(L, tr(M, [0, 0.27, 0.45]), 1.65, sec); }
/** L'album ouvert, posé à plat (`ou` 0..1). */
export function album(L: ListeO, M: M4, k: number, T: number): void { for (const s of [-1, 1]) { const Q = tr(M, [0, 0.03, 0], [0, 0, s * mel(1.5, 0.1, k)]); B0(L, [s * 0.36, 0, 0], [0.72, 0.05, 0.86], "#8E1E3A", "cuir", Q); B0(L, [s * 0.35, 0.045, 0], [0.66, 0.05, 0.8], "#FFF6E4", "papier", Q); if (k > 0.3) for (let i = 0; i < 2; i++) { const R = tr(Q, [s * 0.35, 0.08, -0.2 + 0.4 * i], [-PI / 2, 0, 0.06 * (i ? 1 : -1)]); B0(L, [0, 0, 0], [0.42, 0.3, 0.012], ["#2F8FC4", "#F2A83A", "#3FA873", "#8A6AC8"][i + (s > 0 ? 2 : 0)], "papier", R); B0(L, [0, 0.0, 0.012], [0.15, 0.15, 0.012], ["#C8843E", "#F4ECDC", "#5A4A44", "#E8B45A"][i + (s > 0 ? 2 : 0)], "papier", R); for (const q of [-1, 1]) B0(L, [q * 0.09, 0.02, 0.012], [0.04, 0.13, 0.012], "#4A2E22", "papier", R); } } if (k > 0.05 && k < 0.95) void T; }
function cuisineVivante(L: ListeO, d: Donnees, T: number, cam: Cam): void {
  const p = planDe(d, T), e = E(d), [X, Y, Z] = FENK, y = TABS[1] + 0.05, Q = (v: V3): V3 => [TAB[0] + v[0], y + v[1], TAB[2] + v[2]]; pq(L, [X, Y, Z], [LFK[0], LFK[1]], texNuit(), { brut: 0.95 });
  // l'horloge : minuit
  const H: V3 = [-1.35, 5.0, Z + 0.04], mi = p === "s11p2" ? mel(-1.3, 0, k01(T, e.rire + 0.2, e.rire + 1.5)) : p.startsWith("s12") ? 0.35 : 0.8; cy(L, H, [1.36, 0.1, 1.36], "#C8283A", "lisse", [PI / 2, 0, 0], null, undefined, N); pq(L, [H[0], H[1], H[2] + 0.06], [1.16, 1.16], texCadran(), { alpha: true }); for (const [a, l, w] of [[mi / 12, 0.32, 0.08], [mi, 0.48, 0.055]] as const) { const M = tr(null, [H[0], H[1], H[2] + 0.08], [0, 0, -a]); B0(L, [0, l / 2, 0], [w, l, 0.02], "#2A1A2E", "mat", M); }
  vapeur(L, [-1.45, 2.2, -3.4], T, cam.pos, { n: 5, h: 1.1, r: 0.4, force: 0.3 });
  tasse(L, Q([-0.62, 0, 0.45]), "#2FA3A6", "#8A4A1E"); tasse(L, Q([0.62, 0, 0.48]), "#F2B83A", "#8A4A1E"); if (!p.startsWith("s13")) { cy(L, Q([0.55, 0.03, -0.35]), [0.5, 0.05, 0.5], "#FFF6E4", "lisse", undefined, null, undefined, N); for (let i = 0; i < 6; i++) cy(L, Q([0.55 + 0.13 * Math.sin(i * 1.3), 0.08 + 0.02 * i, -0.35 + 0.13 * Math.cos(i * 1.3)]), [0.19, 0.05, 0.19], "#E0A050", "bois", undefined, null, undefined, N); }
  if (p === "s11p2") album(L, tr(null, Q([-0.2, 0.03, 0.1]), [0, 0.08, 0]), 1, T);
  if (p.startsWith("s12")) { for (const [dt, x, yy, c, g] of [[0.1, -0.45, 0.35, "#FF5A6A", 0], [0.55, 0.5, 0.0, "#6AD0FF", 1], [1.0, -0.1, 0.55, "#FFD84A", 2], [1.5, 0.45, 0.5, "#8AF0A0", 3], [2.0, -0.5, -0.05, "#FF9AE0", 4]] as const) feu(L, T, e.connecte + dt, [X + x, Y + yy, Z], c, g); }
  if (p === "s12p2" || p === "s12p4" || p === "s12p3") { const C = ["#E8443A", "#FFD84A", "#2EA86A", "#3A86E0", "#FF7AB0", "#FFFFFF"]; for (const [x, z, g] of [[-1.2, 0.6, 0], [1.3, -0.4, 70], [0.1, -1.6, 140]] as const) eclats(L, T, e.connecte + 0.06, [x, 2.2, z], { n: 58, v: 5.4, dir: [0, 0.95, 0.25], c: C, k: "papier", e: 0.17, g, temps: 0.62 }); feuilles(L, T, { c: [0, 3.6, 0.9], s: [5.4, 6.4, 3.4] }, p === "s12p2" ? 46 : 26, C, 1.4); }
  if (p === "s12p2") { const k = fen(T, e.connecte, e.connecte + 0.25, e.connecte + 0.7, e.connecte + 1.3); if (k > 0.02) pq(L, [0.4, 2.2, -0.6], [6, 6], texHaloChaud(), { alpha: true, additif: true, opac: Math.round(k * 6) / 20, brut: 0.8 }); }
  if (p === "s12p3") { // l'insert : le téléphone, tenu par le bas du cadre
    const f: V3 = [cam.look[0] - cam.pos[0], cam.look[1] - cam.pos[1], cam.look[2] - cam.pos[2]], ya = Math.atan2(-f[0], -f[2]), M = tr(null, devant(cam, 0.02, 0.06, 1.62), [0, ya, 0.03 * h(T, 2.2)]); telephone(L, M, texBatterie(), "#E8443A", 1.0, 1.26); const pe = TIAGO.peau; B0(L, [0.02, -0.36, -0.14], [0.36, 0.34, 0.16], pe, "peau", M); for (let i = 0; i < 4; i++) B0(L, [-0.27, -0.18 - 0.085 * i, 0.0], [0.1, 0.075, 0.17], pe, "peau", M); B0(L, [0.3, -0.36, -0.04], [0.14, 0.3, 0.2], pe, "peau", M); B0(L, [0.245, -0.2, 0.06], [0.24, 0.12, 0.11], pe, "peau", M, [0, 0, -0.35]); B0(L, [0.06, -0.9, -0.2], [0.32, 0.86, 0.3], pe, "peau", M, [0.05, 0, 0.08]); }
  if (p === "s12p4") { const a = trouve(d, T, "tiago"), u = T - e.eteint; if (a && u > 0 && u < 0.9) { const m = pt(a.sq.coudeG, [0, -0.5, 0.1]); vapeur(L, [m[0], m[1] + 0.35 + 0.4 * u, m[2] + 0.1], T, cam.pos, { n: 3, h: 0.5, r: 0.3, force: 0.5 * (1 - u / 0.9), vite: 0.9 }); } }
  if (p.startsWith("s13")) { const k = p === "s13p1" ? k01(T, e.boite - 0.4, e.boite + 0.05) : 1, sec = p === "s13p2" ? 0.16 * sursaut(T, e.cadenas + 0.02, 22, 0.16) : 0, z = mel(-0.3, 0.2, k); boite(L, tr(null, Q([mel(0.2, 0.36, k), 0.02 + 0.28 * Math.sin(PI * k), z]), [0, -0.06, 0], 0.92), sec); if (p !== "s13p1") album(L, tr(null, Q([-0.52, 0.03, 0.42]), [0, 0.2, 0], 0.48), k01(T, e.album, e.album + 0.4), T); }
}

// ------------------------------------------------------------------ Tout
export function effets(d: Donnees, T: number, cam: Cam, ou: Lieu): ListeO {
  const L = liste(), p = planDe(d, T), e = E(d); if (!REEL) for (const r of rubans(d, T)) enBoites(L, r);
  if (ou === "salon") {
    const c4 = p === "s4p2" ? k01(T, e.tetes, e.tetes + 0.35) : p === "s4p3" ? 1 : 0; chiensSalon(L, T, cam, c4 ? [3.75, 2.0, -1.5] : null, c4); poussiere(L, T, { c: [0, 3, -1], s: [8, 5, 7] }, 36);
    if (p === "s1p1" || p === "s1p2") ouverture(L, d, p === "s1p1" ? T : Math.max(T, e.vase + 1.0), cam); else if (p.startsWith("s2")) { restes(L, d); chat(L, tr(null, [-1.72, 0.04, 0.4], [0, 0.6, 0], 1.0), 0, T, { tete: [0, 0.5 * h(T, 1.4), 0.1 * h(T, 2)] }); } else if (p.startsWith("s4")) chat(L, tr(null, [2.72, 0.04, -2.95], [0, 0.25, 0], 0.95), p === "s4p3" ? 0.7 * k01(T, e.colle - 0.1, e.colle + 0.12) : 0, T, { tete: [0, 0.4 * h(T, 1.4), 0] });
    if (p === "s14p1") { const f = frontFin(d, T), r = mel(0.4, 0.28, borne(f / 9)), R = rouleau(f, r); tambour(L, R.p, r, R.a, 1.36); album(L, tr(null, [CAN14[0], H14 + 0.3, CAN14[2] + 0.62], [0.42, 0, 0], 0.86), 1, T); chat(L, tr(null, [CAN14[0] + 1.08, 0.04, CAN14[2] + 1.45], [0, -0.35, 0], 1.0), 0, T, { tete: [0.1, -0.5 + 0.7 * h(T, 0.9), 0.08 * h(T, 1.7)] }); }
    if (p === "m2") { const M = tr(null, [MI2[0] - 0.02, 0.98, MI2[2] + 0.62], [0, 0.1, 0], 0.96); B0(L, [0, 0, 0], [1.02, 0.42, 0.5], "#2A2E3E", "lisse", M); for (const x of [-0.4, 0.4]) B0(L, [x, 0.45, -0.2], [0.075, 0.6, 0.05], "#2A2E3E", "lisse", M, [0, 0, x * -0.3]); for (let i = 0; i < 4; i++) if (i !== 1 && i !== 2) B0(L, [-0.36 + i * 0.24, -0.13, 0.262], [0.13, 0.07, 0.02], "#4AF08A", "lum", M, undefined, 1.6); B0(L, [0, 0.225, 0.0], [1.08, 0.035, 0.56], "#FFFDF6", "tissu", M); pq(L, [0, 0.07, 0.29], [1.08, 0.36], texRetombe(), { M, alpha: true, rug: 0.95 }); cadenas(L, tr(M, [0, -0.12, 0.38]), 1.05); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) sp(L, [s * (0.22 + 0.1 * i), -0.02 + 0.05 * i, 0.32], [0.12, 0.07, 0.06], "#D8DCE4", "metal", [0, 0, s * (i % 2 ? 0.9 : 0.1)], M); for (const s of [-1, 1]) { const q: V3 = [s * 0.5, -0.14, 0.12]; for (let i = 0; i < 4; i++) B0(L, [s * 0.46, -0.24 + 0.075 * i, 0.31], [0.2, 0.065, 0.1], MAMIE.peau, "peau", M); } void EM; }
  }
  if (ou === "rue") rueVivante(L, d, T); if (ou === "galerie") galerieVivante(L, d, T, cam); if (ou === "champ") champVivant(L, d, T, cam); if (ou === "cousins") cousinsVivants(L, d, T); if (ou === "touches") clavierVivant(L, d, T, cam); if (ou === "tricot") tricotVivant(L, d, T, cam); if (ou === "cuisine") cuisineVivante(L, d, T, cam);
  return L;
}
void [AUTEL, H_AUTEL, ESC_HAUT, MA9, XR, CREME, PARCH_O];

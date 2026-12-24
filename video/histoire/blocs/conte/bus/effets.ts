/** « Le bus » (bus) — ce qui bouge : le bus dans la rue, la fenêtre d'Ilyan, la porte en accordéon ; puis tout ce qui ne compte pas pour la physique (neige, rideaux, chat, mètre ruban, vague d'eau et de lumière, ville qui défile, reflets). PUR. */
import { bx, cy, liste, pq, sp, tube, type ListeO } from "../atelier/dessin";
import { neige, vapeur } from "../atelier/decors";
import { bavarde, dit, type Donnees } from "../atelier/temps";
import { squelette } from "../physique/mouvement";
import { FEN, N, NEZ, PI, RT, YB, YR, alea, borne, fen, k01, lisse, mel, op, pose, pt, tr, type M4, type V3 } from "./communs";
import { RETRO, entier, sansVitre } from "./bus";
import { ILYAN, PAPA, PV, courseIlyan, voisinMarche } from "./acteurs";
import { E, H, bus, busRoute, defile, horsGrille, jaune, lieu, ralenti, type Plan } from "./histoire";
import { avant, halos, porteBus } from "./mobilebus";
import { BOITE, CP, FL } from "./lieux";
import { texBuste, texHalo, texHaloChaud, texPanneau } from "./toile";

export { lieu };
type Cam = { pos: V3; look: V3; fov: number };
export const lieu2 = (d: Donnees, T: number) => (horsGrille(T) ? (T < 300 ? "chambre" : "busT") : lieu(d, T));
const planDe = (d: Donnees, T: number): Plan => (horsGrille(T) ? (T < 300 ? "face" : "gars") : H.seg(d, T));
/** Ouverture de la fenêtre d'Ilyan (0..1). */
export function ouverte(d: Donnees, T: number): number {
  if (horsGrille(T)) return 1; const e = E(d), pl = H.seg(d, T);
  if (pl === "face" || pl === "museau" || pl === "honte" || pl === "couru" || pl === "tous" || pl === "question") return 1;
  if (pl === "crie") return lisse((T - e.cri + 0.75) / 0.4); if (pl === "encore") return lisse((T - e.c("encore") - 1.5) / 0.5); if (pl === "passe") return lisse((T - e.detale + 0.1) / 0.4); return 0;
}
function croisee(L: ListeO, k: number): void {
  const l = FEN.l / 2 - 0.1, h = FEN.h - 0.16;
  for (const s of [-1, 1]) {
    const M = tr(null, [s * (l + 0.03), FEN.y + 0.08 + h / 2, -0.17], [0, -s * k * 1.42, 0]), c = (-s * l) / 2, n = k > 0.02 && k < 0.98 ? N : "fenêtre";
    bx(L, [c, 0, 0], [l - 0.12, h - 0.1, 0.05], "#46588E", "verre", undefined, M, undefined, n); for (const q of [-1, 1]) { bx(L, [c + q * (l / 2 - 0.06), 0, 0], [0.12, h, 0.1], "#F8F3E6", "bois", undefined, M, undefined, N); bx(L, [c, q * (h / 2 - 0.05), 0], [l, 0.11, 0.1], "#F8F3E6", "bois", undefined, M, undefined, N); }
    sp(L, [-s * (l - 0.06), -0.1, -0.08], [0.09, 0.2, 0.09], "#D8B44A", "metal", undefined, M);
  }
}
export function mobile(d: Donnees, T: number, ou: string): ListeO {
  const L = liste();
  if (ou === "chambre") { croisee(L, ouverte(d, T)); if (horsGrille(T)) { const M = tr(null, [0, YB, NEZ]); pose(L, entier(), M); avant(L, M, { ph: 0.9, gir: "chez", buee: 0, trou: 1, ess: 0.35 }); porteBus(L, M, 0); return L; } const b = bus(d, T); if (b.vis) { pose(L, H.seg(d, T) === "crie" ? sansVitre() : entier(), b.M); avant(L, b.M, b); porteBus(L, b.M, 0); } return L; }
  if (ou === "route") { const r = busRoute(d, T); pose(L, entier(), r.M); avant(L, r.M, { ph: 1, gir: "sans", buee: 0, trou: 0, ess: 0 }); porteBus(L, r.M, r.porte); return L; }
  if (ou === "bus") { const u = T - E(d).c(H.seg(d, T)); avant(L, null, { ph: 1, gir: "chez", buee: 0, trou: 0, ess: H.seg(d, T) === "ligne" ? 0.5 * Math.sin(u * 4) : 0.4 }); porteBus(L, null, 0); }
  if (ou === "busA" || ou === "busB" || ou === "busT") porteBus(L, null, 0);
  return L;
}
// ------------------------------------------------------------------ Petites vies
function chat(L: ListeO, p: V3, ry: number, T: number): void {
  const M = tr(null, p, [0, ry, 0]), c = "#4A4658"; sp(L, [0, 0.3, -0.02], [0.44, 0.58, 0.5], c, "laine", undefined, M); sp(L, [0, 0.36, 0.14], [0.26, 0.36, 0.24], "#F2ECE6", "laine", undefined, M); const Q = tr(M, [0, 0.72, 0.1], [0, 0.35 * Math.sin(T * 0.9), 0.05 * Math.sin(T * 1.7)]); sp(L, [0, 0, 0], [0.42, 0.36, 0.36], c, "laine", undefined, Q);
  for (const s of [-1, 1]) { bx(L, [s * 0.13, 0.2, 0], [0.12, 0.16, 0.07], c, "laine", [0, 0, s * -0.3], Q, undefined, N); sp(L, [s * 0.09, 0.03, 0.16], [0.09, 0.1, 0.05], "#F7D84A", "lum", undefined, Q, 0.9); bx(L, [s * 0.09, 0.03, 0.188], [0.025, 0.08, 0.02], "#14121A", "mat", undefined, Q, undefined, N); sp(L, [s * 0.1, 0.05, 0.18], [0.13, 0.1, 0.2], "#F2ECE6", "laine", undefined, M); }
  sp(L, [0, -0.05, 0.18], [0.06, 0.045, 0.04], "#F29A9A", "lisse", undefined, Q); const w = 0.5 * Math.sin(T * 2.2); tube(L, pt(M, [0.18, 0.1, -0.2]), pt(M, [0.52, 0.02, -0.1 + 0.1 * w]), 0.12, c, "laine"); tube(L, pt(M, [0.52, 0.02, -0.1 + 0.1 * w]), pt(M, [0.72, 0.28 + 0.12 * w, 0.02]), 0.11, c, "laine");
}
function rideaux(L: ListeO, T: number, v: number): void {
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) for (let k = 0; k < 4; k++) { const q = (k + 0.5) / 4, g = v * q * q * (0.75 + 0.3 * Math.sin(T * 9 - q * 4 + i)); bx(L, [s * (2.28 + i * 0.17) - s * 0.18 * g * (4 - i) * 0.35, 4.0 - q * 3.1 + 0.55 * g * q, -0.5 - 1.25 * g - 0.05 * ((i + k) % 2) - 0.03 * Math.sin(T * 1.6 + i)], [0.2, 0.82, 0.06], i % 2 ? "#F2C86A" : "#E9B44C", "tissu", [g * 1.0, 0, s * 0.03], null, undefined, N); }
}
/** Tache de lumière jaune au sol et sur le lit, bande qui glisse sur le mur quand le bus passe. */
function clarte(L: ListeO, d: Donnees, T: number, pl: Plan): void {
  const e = E(d), j = jaune(d, T), y = horsGrille(T) ? 1 : j.k;
  if (y > 0.04) { pq(L, [-0.1 - 1.2 * borne(j.dir[0], -1, 1.6), 0.045, -2.9], [5.4, 5.2], texHaloChaud(), { r: [-PI / 2, 0, 0], additif: true, alpha: true, opac: op(0.42 * y) }); }
  if (pl === "passe") { // la bande : elle court du bureau vers la fenêtre, puis s'éteint
    const u = (T - e.ralenti + 0.1) / (e.noir - e.ralenti + 0.1), f = fen(u, 0, 0.15, 0.7, 1); if (f > 0.03) { const z = mel(-6.4, -0.9, lisse(u)); for (const [h, l, a] of [[2.6, 1.7, 0.75], [2.6, 0.5, 0.6]] as const) pq(L, [-3.17, 2.35, z + (l < 1 ? 1.0 : 0)], [l * 1.7, h * 1.5], texHaloChaud(), { r: [0, PI / 2, 0], additif: true, alpha: true, opac: op(a * f) }); pq(L, [mel(-2.8, 2.2, lisse(u)), 4.47, -2.6], [3.2, 3.4], texHaloChaud(), { r: [PI / 2, 0, 0], additif: true, alpha: true, opac: op(0.55 * f) }); }
  }
}
/** Ville de nuit qui défile derrière les vitres (repère du bus : elle recule vers +z). */
function ville(L: ListeO, s: number, T: number, cam: Cam): void {
  for (const x of [-22, -13.5, 13.5, 22]) for (let i = 0; i < 4; i++) bx(L, [x, -1.05, -24 + i * 18], [9, 0.2, 18], x * x < 200 ? "#C6D3EE" : "#AAB9DC", "neige", undefined, null, undefined, N);
  for (let i = 0; i < 5; i++) bx(L, [0, -1.06, -30 + i * 15], [18.2, 0.2, 15], "#46526F", "beton", undefined, null, undefined, N); for (let i = 0; i < 8; i++) { const z = ((i * 7 + s) % 56) - 28; bx(L, [-4.2, -0.95, z], [0.18, 0.02, 2.6], "#D3DCF0", "mat", undefined, null, undefined, N); }
  const C = ["#7A6A9A", "#5E7AB0", "#9A6E6A", "#6A8E8A", "#8A7450"];
  for (const q of [-1, 1]) for (let i = 0; i < 8; i++) {
    const z = ((i * 9.5 + s + (q > 0 ? 4 : 0)) % 76) - 38, n = i + (q > 0 ? 8 : 0), h = 4.4 + 2.6 * alea(n * 3), x = q * (11.6 + 1.2 * alea(n)), c = C[n % 5];
    bx(L, [x, -0.95 + h / 2, z], [4.6, h, 7.6], c, "platre", undefined, null, undefined, N); bx(L, [x - q * 0.3, h - 0.75, z], [5.4, 0.5, 8.2], "#E9F0FF", "neige", undefined, null, undefined, N); bx(L, [x, h - 0.1, z], [3.4, 1.1, 7.7], "#5A3E4E", "beton", [0, 0, 0], null, undefined, N);
    for (let k = 0; k < 6; k++) { const on = alea(n * 7 + k * 3) < 0.66; bx(L, [x - q * 2.32, 0.7 + 2.2 * Math.floor(k / 3), z - 2.3 + 2.3 * (k % 3)], [0.06, 1.15, 1.0], on ? ["#FFD07A", "#FFB85E", "#FFE3A4"][(n + k) % 3] : "#33405E", on ? "lum" : "lisse", undefined, null, on ? 0.72 : undefined, N); }
  }
  for (const q of [-1, 1]) for (let i = 0; i < 6; i++) { const z = ((i * 12.7 + s + (q > 0 ? 6 : 0)) % 76) - 38, x = q * 7.6; cy(L, [x, 1.9, z], [0.14, 5.7, 0.14], "#2A3044", "metal", undefined, null, undefined, N); bx(L, [x - q * 0.5, 4.72, z], [1.1, 0.12, 0.14], "#2A3044", "metal", undefined, null, undefined, N); bx(L, [x - q * 0.95, 4.62, z], [0.5, 0.07, 0.32], "#FFE0A0", "lum", undefined, null, 1.5, N); pq(L, [x - q * 0.95, 4.55, z], [2.2, 2.2], texHaloChaud(), { r: [0, Math.atan2(cam.pos[0] - x, cam.pos[2] - z), 0], additif: true, alpha: true, opac: 0.35 }); }
}
function feuTricolore(L: ListeO, vert: number, cam: Cam): void {
  const x = 1.55, z = -5.4; cy(L, [x + 1.4, 1.2, z], [0.18, 4.4, 0.18], "#2A3044", "metal", undefined, null, undefined, N); bx(L, [x + 0.7, 3.35, z], [1.5, 0.12, 0.12], "#2A3044", "metal", undefined, null, undefined, N); bx(L, [x, 2.75, z], [0.7, 1.9, 0.4], "#1A1D27", "lisse", undefined, null, undefined, N);
  [["#FF3B2E", 3.32, 1 - vert], ["#FFB030", 2.75, 0], ["#4AF08A", 2.18, vert]].forEach(([c, y, on]) => { cy(L, [x, y as number, z + 0.21], [0.46, 0.06, 0.46], (on as number) > 0.5 ? (c as string) : "#3A3440", (on as number) > 0.5 ? "lum" : "lisse", [PI / 2, 0, 0], null, 1.35, N); });
  void cam; pq(L, [x, vert > 0.5 ? 2.18 : 3.32, z + 0.3], [3.2, 3.2], texHalo(), { additif: true, alpha: true, opac: 0.4, brut: vert > 0.5 ? 0.35 : 0.6 });
}
/** L'EFFET : la vague d'eau et de lumière soulevée par la roue arrière, au ralenti, qui passe autour d'Ilyan. */
function vague(L: ListeO, d: Donnees, T: number, cam: Cam): void {
  const e = E(d), r = ralenti(d, T) - ralenti(d, e.vague) * 1.25 + 0.09; if (r <= 0.09) return; const g = 11, sol = -0.1;
  const P = (x0: number, vy: number, vz: number, vx: number, t0: number): V3 | null => { const u = r - t0; if (u <= 0) return null; const y = sol + vy * u - (g / 2) * u * u; return y < sol - 0.05 ? null : [x0 + vx * u, y, -1.15 + vz * u]; };
  // la lame : bandes translucides dorées, plus hautes au centre
  for (let i = 0; i < 26; i++) { const x0 = FL.x - 4.2 + i * 0.36, c = Math.sin((PI * (i + 0.5)) / 26), t0 = 0.012 * i; let q: V3 | null = [x0, sol, -1.15]; for (let k = 1; k <= 7; k++) { const p = P(x0, (3.2 + 5.2 * c + 0.7 * Math.sin(i * 1.7)) * (k / 7) + 0.6, 0.9 + 2.2 * (k / 7) + 0.3 * alea(i), 0.9, t0); if (p && q) { const l = Math.hypot(p[1] - q[1], p[2] - q[2]); if (l > 0.03 && l < 1.6) bx(L, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2], [0.38, l + 0.04, 0.05], k > 4 ? "#FFE7A8" : k > 2 ? "#FFCB62" : "#8FB4F0", "verre", [Math.atan2(p[2] - q[2], p[1] - q[1]), 0, 0], null, undefined, N); } q = p; } }
  // mille gouttes jaunes
  for (let i = 0; i < 620; i++) { const a = alea(i * 3 + 1), b = alea(i * 7 + 2), c = alea(i * 11 + 5), x0 = FL.x - 4.4 + 9.6 * a, m = Math.sin(PI * borne((x0 - FL.x + 4.4) / 9.6)), p = P(x0, 2.4 + (7.6 * m + 1.8) * b, 0.4 + 4.6 * c, (a - 0.35) * 3.2, 0.32 * a + 0.05 * c); if (!p) continue; const s = 0.045 + 0.13 * alea(i * 13) ** 2; sp(L, p, [s, s * 1.35, s], ["#FFD36A", "#FFB93E", "#FFF0C0", "#BFE0FF"][i % 4], i % 4 === 3 ? "lisse" : "lum", undefined, null, 1.05); }
  for (let i = 0; i < 5; i++) { const p = P(FL.x - 2.4 + i * 1.3, 5.4 - Math.abs(i - 2) * 0.8, 1.7, 0.6, 0.03 * i); if (p) pq(L, p, [2.6, 2.6], texHaloChaud(), { r: [0, Math.atan2(cam.pos[0] - p[0], cam.pos[2] - p[2]), 0], additif: true, alpha: true, opac: 0.3 }); }
}
const VP = { peau: PV, yeux: "normal" as const, sourcils: "triste" as const, bouche: "doux" as const, traits: ["moustache" as const], poil: PAPA.poil, iris: PAPA.iris };
export function effets(d: Donnees, T: number, cam: Cam, ou: string): ListeO {
  const L = liste(), pl = planDe(d, T), hg = horsGrille(T), e = E(d), u = T - e.c(pl);
  if (ou === "chambre") {
    const b = hg ? null : bus(d, T), M: M4 | null = hg ? tr(null, [0, YB, NEZ]) : b!.vis ? b!.M : null;
    neige(L, T, { c: [1.5, 3.0, 7.5], s: [24, 8.4, 14] }, 230, 1.0); neige(L, T + 9, { c: [0, 4.0, 26], s: [26, 11, 26] }, 130, 1.0);
    const vent = hg ? 0.8 : pl === "face" ? mel(1, 0.45, k01(T, 0.5, 1.4)) : pl === "museau" ? 0.35 : pl === "crie" || pl === "honte" ? 0.3 : pl === "couru" ? 0.7 : pl === "tous" || pl === "question" ? 0.18 : 0; rideaux(L, T, vent);
    if (M) halos(L, M, pl === "crie" ? 0 : cam.pos[2] < 0 ? 0.32 : 0.55, cam.pos[2] < 0 ? 1.9 : 3.4);
    if (cam.pos[2] < 0) clarte(L, d, T, pl);
    if (vent > 0.4 && pl !== "couru") { for (let i = 0; i < 9; i++) { const q = (hg ? 0.55 : T + 0.12) * (0.75 + 0.5 * alea(i)), a = i * 1.7; if (hg && i % 3) continue; bx(L, [(hg ? 1.6 : 0) - 2.4 + 1.7 * alea(i * 3) + 1.6 * q * Math.sin(a), 1.35 + 2.0 * q * (1 - 0.42 * q) + 0.7 * alea(i * 5), -4.4 + 1.6 * alea(i * 7) - 1.5 * q * Math.cos(a)], [0.42, 0.02, 0.56], i % 3 ? "#FFFFFF" : "#FFF0B8", "papier", [T * 5 + i, i, T * 4 + i * 2], null, undefined, N); } for (let i = 0; i < 40; i++) { const q = ((hg ? 0.4 : T) * (0.9 + 0.8 * alea(i)) + alea(i * 3)) % 1; bx(L, [-1.9 + 3.8 * alea(i * 5) + 0.4 * Math.sin(i + T * 3), 0.9 + 2.7 * alea(i * 7) - 0.8 * q, -0.4 - 4.2 * q], [0.06, 0.06, 0.06], "#FFFFFF", "lum", [i, i, 0], null, 0.9, N); } }
    if (cam.pos[2] > 0) { chat(L, [BOITE[0], YR + 1.99, BOITE[2]], 0.75, T); vapeur(L, [-3.4, 9.2, -5.6], T, cam.pos, { n: 6, h: 3.2, r: 1.6, force: 0.3, vite: 0.22 }); if (M) vapeur(L, pt(M, [1.9, -0.7, 20.4]), T, cam.pos, { n: 5, h: 1.4, r: 1.2, force: 0.35 }); }
    if (pl === "douze") { // le mètre ruban : accroché à l'arrière, tendu jusqu'au voisin
      const m = voisinMarche(d, T), sq = squelette(m.p, m.ry, { ...m.pose, bd: [0.5, 0.42, -0.25] }, 1), a = pt(sq.coudeD, [0, -0.5, 0.05]), z: V3 = [2.7, a[1] + 0.02, 21.6], n = 5; bx(L, [2.66, z[1], 21.6], [0.2, 0.3, 0.16], "#C8432E", "metal", undefined, null, undefined, N);
      for (let i = 0; i < n; i++) { const A: V3 = [mel(z[0], a[0], i / n), mel(z[1], a[1], i / n), mel(z[2], a[2], i / n)], B: V3 = [mel(z[0], a[0], (i + 1) / n), mel(z[1], a[1], (i + 1) / n), mel(z[2], a[2], (i + 1) / n)], l = Math.hypot(B[0] - A[0], B[2] - A[2]); if (l > 0.05) bx(L, [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2], [0.05, 0.2, l], "#FFF6DC", "lisse", [0, Math.atan2(B[0] - A[0], B[2] - A[2]), 0], null, undefined, N); }
      const lg = 21.6 - a[2]; for (let k = 1; k < 24; k++) { const w = k * 0.8; if (w > lg - 0.3) break; const f = w / lg; bx(L, [mel(z[0], a[0], f) + 0.035, mel(z[1], a[1], f) + 0.02, 21.6 - w], [0.05, k % 5 ? 0.08 : 0.17, 0.05], "#D8362A", "mat", undefined, null, undefined, N); }
      const me = Math.max(1, Math.min(12, Math.round(lg * 0.6 + 2.4))); pq(L, [m.p[0] + 0.1, YR + 3.55 + 0.04 * Math.sin(T * 5), m.p[2]], [1.7, 0.82], texPanneau({ lignes: [`${me} M`], fond: "#F7D02E", encre: "#2A2418", bord: "#2A2418", ratio: 0.48, neuf: true }), { r: [0, Math.atan2(cam.pos[0] - m.p[0], cam.pos[2] - m.p[2]), 0.04 * Math.sin(T * 9)], brut: 0.9 });
    }
    if (pl === "crie") for (let i = 0; i < 3; i++) vapeur(L, [0.1 + 0.22 * (i - 1), 1.35, 0.1 + 0.3 * i], T + i * 0.3, cam.pos, { n: 4, h: 0.45, r: 0.5, force: 0.32 * k01(T, e.cri - 0.05, e.cri + 0.15), vite: 1.3 });
    if (pl === "mains") { const k = fen(T, e.main - 0.02, e.main + 0.12, e.coucou, e.coucou + 0.3); if (k > 0.05) pq(L, [0.75, 1.9, -0.24], [1.3, 1.3], texHaloChaud(), { r: [0, PI, 0], additif: true, alpha: true, opac: op(0.55 * k) }); }
    if (pl === "couru" && u > 0.48) for (let i = 0; i < 26; i++) { const q = u - 0.5, a = alea(i) * 6.28, v = 1.6 + 2.6 * alea(i * 3); if (q > 0) sp(L, [1.2 + Math.cos(a) * v * q, Math.max(YR, YR + (1.8 + 2.4 * alea(i * 5)) * q - 6 * q * q), 3.2 + Math.sin(a) * v * q], [0.18, 0.15, 0.18], "#F4F8FF", "neige"); }
    return L;
  }
  if (ou === "coupe") {
    neige(L, T, { c: [0, 3.6, 2.2], s: [15, 11, 4] }, 170, 0.8); const xg = -(CP.l / 2 + 0.1);
    for (let i = 0; i < 3; i++) { const q = (T * 0.42 + i / 3) % 1, x = xg - 1.35 + 0.5 * q + 0.08 * Math.sin(T * 2 + i), y = 1.75 + 1.25 * q; pq(L, [x, y, -2.1], [0.34 + 0.24 * q, 0.34 + 0.24 * q], texPanneau({ lignes: ["Z"], fond: "rgba(0,0,0,0)", encre: "#F6F9FF", bord: "rgba(0,0,0,0)", ratio: 1, neuf: true }), { alpha: true, brut: 0.95, opac: op(Math.sin(PI * q)), r: [0, 0, 0.2 * Math.sin(T + i)] }); }
    vapeur(L, [1.7, CP.h + 3.8, -2.6], T, cam.pos, { n: 5, h: 2.2, r: 1.2, force: 0.3, vite: 0.25 }); return L;
  }
  if (ou === "route") {
    const m = pl === "monte" ? null : courseIlyan(d, T), T1 = pl === "effet" ? e.c("effet") + ralenti(d, T) : T, x0 = m ? m.p[0] : RT.stop; neige(L, T1, { c: [x0 + 1, 3.4, 0], s: [22, 8, 13] }, 240, 1.0);
    const r = busRoute(d, T); vapeur(L, pt(r.M, [-1.8, -0.6, 20.4]), T1, cam.pos, { n: 5, h: 1.3, r: 1.2, force: 0.35 }); halos(L, r.M, 0.5, 3.2);
    if (m && pl === "chaussettes") for (let i = 0; i < 26; i++) { const q = ((T * 3.1 + alea(i)) % 1) * 0.5, a = alea(i * 5) - 0.5; sp(L, [m.p[0] - 0.3 - 2.6 * q * (0.6 + alea(i * 3)), 0.05 + (2.6 * alea(i * 7) + 0.8) * q - 5 * q * q, m.p[2] + a * 1.0], [0.13, 0.11, 0.13], "#F4F8FF", "neige"); }
    if (m) vapeur(L, [m.p[0] + 0.4, 1.95, m.p[2] + 0.1], T1, cam.pos, { n: 3, h: 0.35, r: 0.5, force: 0.32, vite: 1.4 });
    if (pl === "effet") vague(L, d, T, cam);
    if (pl === "monte") { for (let i = 0; i < 3; i++) vapeur(L, [RT.stop - 2.1 + i * 0.6, 0.9 + 0.3 * i, -0.9], T + i * 0.4, cam.pos, { n: 4, h: 1.6, r: 1.3, force: 0.34 * r.porte, vite: 0.7 }); pq(L, [RT.stop - 1.45, 0.02, 0.1], [2.6, 2.6], texHaloChaud(), { r: [-PI / 2, 0, 0], additif: true, alpha: true, opac: op(0.5 * r.porte) }); }
    return L;
  }
  // ---- dans le bus
  const D = hg ? { v: 0, s: 26 } : defile(d, T); if (ou !== "busT") ville(L, D.s % 760, T, cam); else for (let i = 0; i < 5; i++) for (const q of [-1, 1]) bx(L, [q * 6.4, -1.05, -10 + i * 9], [7.4, 0.2, 9], q > 0 ? "#C6D3EE" : "#46526F", q > 0 ? "neige" : "beton", undefined, null, undefined, N);
  if (ou === "busT") { for (let i = 0; i < 10; i++) { const z = ((i * 5 + D.s) % 50) - 12; bx(L, [-5.2, -0.94, z], [0.2, 0.02, 2.4], "#E3EAF8", "mat", undefined, null, undefined, N); bx(L, [6.2 + alea(i), -0.8, z], [1.6, 0.4, 2.2], "#EAF1FF", "neige", [0, i, 0], null, undefined, N); } }
  neige(L, T + D.s * 0.1, { c: [5.8, 2.2, 6], s: [5.4, 6.4, 26] }, 90, 1.1); neige(L, T + D.s * 0.1, { c: [-5.8, 2.2, 6], s: [5.4, 6.4, 26] }, 90, 1.1); if (pl === "ligne") neige(L, T, { c: [0, 2.4, -5], s: [9, 7, 8] }, 90, 2.2);
  if (ou === "bus" || ou === "busD") { // le visage de papa dans le grand rétroviseur
    const ouv = pl === "retro" ? dit(d, T, 10, 0, 4) : pl === "feu" ? bavarde(T, e.c("feu"), e.c("photos"), 3) : 0, y = "normal" as const;
    if (pl !== "feu" && pl !== "photos") pq(L, [RETRO[0], RETRO[1], RETRO[2] + 0.005], [1.5, 0.75], texBuste({ ...VP, yeux: y, ouv, regard: pl === "retro" ? [0.2, 0] : undefined }, { bonnet: PAPA.c3, pompon: PAPA.c2, haut: PAPA.haut, fond: "#2C3A66", larg: 2 }), { brut: 0.8 }); else pq(L, [RETRO[0], RETRO[1], RETRO[2] + 0.005], [1.5, 0.75], texHalo(), { brut: 0.25 });
  }
  if (pl === "feu" || pl === "photos") { const v = pl === "photos" ? k01(u, 1.0, 1.05) : 0; feuTricolore(L, v, cam); }
  if (pl === "retro") { // les reflets d'Ilyan et de papa dans le pare-brise
    pq(L, [0.95, 2.0, -0.4], [1.5, 1.5], texBuste({ peau: ILYAN.peau, yeux: "bas", sourcils: "triste", bouche: "ferme", poil: ILYAN.poil }, { cheveux: ILYAN.poil, haut: ILYAN.haut }), { alpha: true, opac: 0.35, brut: 0.7 }); }
  if (pl === "ligne") for (let i = 0; i < 4; i++) { const q = ((D.s / 12.7 + i / 4) % 1), z = 0.02; pq(L, [mel(-2.2, 2.2, q), 2.3 + 0.7 * Math.sin(PI * q), z], [0.9, 2.2], texHaloChaud(), { r: [0, PI, 0.5 * (q - 0.5)], additif: true, alpha: true, opac: op(0.22 * Math.sin(PI * q)) }); }
  if (["dame", "cestoi", "gars", "maths", "retro"].includes(pl)) vapeur(L, [pl === "dame" ? 0.1 : pl === "retro" ? 0.62 : pl === "gars" ? -0.62 : 0.3, 2.2, pl === "gars" ? 2.95 : 3.5], T, cam.pos, { n: 4, h: 0.9, r: 0.8, force: 0.2, vite: 0.5 });
  return L;
}

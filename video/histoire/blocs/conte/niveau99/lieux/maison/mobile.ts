/** Lieu « maison » : ce qui bouge sans être quelqu'un (porte, lampe, vaisselle, chaises qui s'envolent et retombent, photo, bol de la mère, lumières de la rue). PUR. */
import { bx, cy, liste, pq, sp, tube, type ListeO } from "../../../atelier/dessin";
import { eclats, nuance, repere } from "../../../atelier/decors";
import { PI, alea, k01, lisse, mel, tr, type M4, type V3 } from "../../../fleurs/poses";
import { apres, bille, lueur, m3, nombre, ou, photo, type ActeurM, type Cam3, type Donnees } from "../../commun";
import { texAnneau } from "../../toile";
import { K, type Phase } from "./coupe";
import { VITRES, ampoule, chaise } from "./decor";
import { CH_ELIO, CH_NINO, HAUT, PORTE, REVERBERES, TABLE, TOUR } from "./geo";
import { D as DU, U as DUU, glisse } from "./duel";
import { MERE, billeToi, photoA, surTable, type Gens } from "./jeu";
import { v2 } from "../../temps";

const NUIT: Phase[] = ["ouv", "zero", "manteau", "quatre", "pleure"];
/** Angle du battant (rad, vers l'intérieur). */
export function angleP(d: Donnees, T: number, ph: Phase): number {
  const k = K(d); if (ph === "ouv") return -(1.62 + 0.24 * (1 - Math.exp(-T / 0.07)) - 0.1 * Math.exp(-T / 0.45) * Math.sin(T * 13)); if (ph === "mere") return -2.86; if (ph === "zero" || ph === "quatre") return -1.8; if (ph === "pleure") return -1.8 - 0.05 * Math.sin(T * 0.8);
  if (ph === "manteau") return -1.8 * lisse((T - k.manteau.a + 0.12) / 1.0); if (ph === "pates") { let a = 0; for (const t of k.pates.toc) if (T >= t) a = Math.max(a, 0.016 * Math.exp(-(T - t) / 0.09)); return -a; } return 0;
}
/** Balancement de la lampe. */
export function balance(d: Donnees, T: number, ph: Phase): number {
  const q = K(d).quatre; if (ph === "quatre" && v2(d)) { const t = DU(d), u = DUU(d, T); let a = 0.014 * Math.sin(T * 1.4); for (const [x, f] of [[t.pousse, 0.12], [t.h1, 0.4], [t.coude, 0.35], [t.genou, 0.3], [t.pied, 0.5], [t.grand, 0.75]]) if (u > x) a -= f * Math.exp(-(u - x) / 2.4) * Math.sin((u - x) * 3.4); return Math.max(-0.95, Math.min(0.95, a)); } if (ph === "ouv") return 0.52 * Math.exp(-T / 3.2) * Math.cos(T * 3.4 - 0.5); if (ph === "quatre" && T > q.frappe) return -0.6 * Math.exp(-(T - q.frappe) / 3.4) * Math.sin((T - q.frappe) * 3.4); if (ph === "pates") { const t = K(d).pates.toc[2]; return 0.012 * Math.sin(T * 1.4) + (T > t ? 0.05 * Math.exp(-(T - t) / 1.5) * Math.sin((T - t) * 3.4) : 0); } return 0.014 * Math.sin(T * 1.4);
}
/** Lumière de la lampe (0..1), et part de gris (0..1) : quand la bille est prise, la pièce n'a plus de couleur. */
export function eclairage(d: Donnees, T: number, ph: Phase): { on: number; gris: number } {
  const q = K(d).quatre; if (ph === "quatre") { const g = apres(T, q.referme + 0.05, 1.0); return { on: 1 - 0.42 * g, gris: g }; } if (ph === "pleure") return { on: 0.62, gris: 0.8 }; if (ph === "photo") return { on: 0.45, gris: 0.45 }; if (ph === "mere") return { on: 0, gris: 0 }; if (ph === "pates") return { on: 1 - 0.18 * apres(T, K(d).pates.eteint + 1.3, 0.2) + (T > K(d).pates.eteint + 1.3 && T < K(d).pates.eteint + 1.7 ? -0.3 : 0), gris: 0 }; return { on: 1, gris: 0 };
}
export const LAMPE: V3 = [TABLE.c[0], 4.75, TABLE.c[2]];
export function suspension(L: ListeO, bal: number, on: number): V3 {
  const l = HAUT - LAMPE[1], q: V3 = [LAMPE[0] + Math.sin(bal) * l, HAUT - Math.cos(bal) * l, LAMPE[2] + 0.3 * Math.sin(bal) * l], r: V3 = [0, 0, bal];
  tube(L, [LAMPE[0], HAUT, LAMPE[2]], q, 0.04, "#33404E"); cy(L, [q[0], q[1] + 0.06, q[2]], [0.22, 0.2, 0.22], "#33404E", "metal", r, null, undefined, false); cy(L, [q[0], q[1] - 0.1, q[2]], [0.8, 0.2, 0.8], "#4E79A6", "tole", r, null, undefined, false); cy(L, [q[0], q[1] - 0.24, q[2]], [1.14, 0.14, 1.14], "#4E79A6", "tole", r, null, undefined, false); sp(L, [q[0], q[1] - 0.3, q[2]], [0.3, 0.3, 0.3], "#FFF0DC", on > 0.05 ? "lum" : "lisse", undefined, null, 0.6 + 1.3 * on); return [q[0], q[1] - 0.45, q[2]];
}

// ------------------------------------------------------------------ Tout ce qui vole
type Obj = { id: string; p: V3; r: V3; air: V3; ra: V3; sol: V3; rs: V3; f: (L: ListeO, M: M4, pose: boolean, k: number) => void };
const BLANC = "#F4F3EC", TALON = "#8FB4CC";
const bol = (L: ListeO, M: M4, _p: boolean, plein: number): void => { cy(L, [0, 0.09, 0], [0.5, 0.18, 0.5], BLANC, "lisse", undefined, M, undefined, false); cy(L, [0, 0.17, 0], [0.62, 0.06, 0.62], TALON, "lisse", undefined, M, undefined, false); if (plein < 0.5) return; sp(L, [0, 0.19, 0], [0.5, 0.2, 0.5], "#F3E8CC", "mat", undefined, M); for (let i = 0; i < 7; i++) cy(L, [0.1 * Math.cos(i * 1.9), 0.24 + 0.02 * (i % 3), 0.1 * Math.sin(i * 1.9)], [0.26, 0.03, 0.26], i % 2 ? "#EFE0BC" : "#F8F0DA", "mat", [0.3 * Math.sin(i), i, 0.3 * Math.cos(i * 2)], M, undefined, false); for (let i = 0; i < 3; i++) bx(L, [0.09 * Math.cos(i * 2.1), 0.31, 0.09 * Math.sin(i * 2.1)], [0.13, 0.015, 0.08], "#4E9A5A", "mat", [0.2, i * 1.3, 0.1], M, undefined, false); };
const verre = (L: ListeO, M: M4): void => { cy(L, [0, 0.17, 0], [0.22, 0.34, 0.22], "#DCEEF4", "verre", undefined, M, undefined, false); cy(L, [0, 0.12, 0], [0.18, 0.22, 0.18], "#9CCFE8", "verre", undefined, M, undefined, false); };
const livre = (c: string) => (L: ListeO, M: M4): void => { bx(L, [0, 0.05, 0], [0.5, 0.09, 0.36], c, "papier", undefined, M, undefined, false); bx(L, [0.01, 0.05, 0.012], [0.48, 0.07, 0.36], "#F2EFE4", "papier", undefined, M, undefined, false); };
const feuille = (L: ListeO, M: M4): void => bx(L, [0, 0, 0], [0.4, 0.012, 0.52], "#F6F6F2", "papier", undefined, M, undefined, false);
const serviette = (L: ListeO, M: M4): void => { for (const s of [-1, 1]) bx(L, [s * 0.13, 0, 0], [0.28, 0.018, 0.5], s > 0 ? "#BFD8E8" : "#CFE3EE", "tissu", [0, 0, s * 0.35], M, undefined, false); };
const pomme = (L: ListeO, M: M4): void => { sp(L, [0, 0.12, 0], [0.26, 0.24, 0.26], "#8CC46A", "lisse", undefined, M); bx(L, [0, 0.26, 0], [0.025, 0.09, 0.025], "#6A5038", "mat", undefined, M, undefined, false); };
const tP = (ch: V3, a: number, c: number): V3 => { const q = surTable(ch, a, c); return [q[0], TABLE.h + 0.03, q[2]]; };
const C = TABLE.c, H = TABLE.h + 0.03;
const OBJETS: Obj[] = [
  { id: "bolE", p: tP(CH_ELIO.p, 0.66, 0.2), r: [0, 0, 0], air: [2.7, 4.7, -0.9], ra: [1.9, 0.4, 0.6], sol: [-3.4, 0.1, -4.6], rs: [2.7, 0.4, 0.3], f: bol }, { id: "bolN", p: tP(CH_NINO.p, 0.66, 0.2), r: [0, 1, 0], air: [4.7, 5.3, -2.6], ra: [-1.6, 1.2, 0.8], sol: [4.6, 0.1, -5.1], rs: [-2.6, 1.0, 0.2], f: bol },
  { id: "verreE", p: tP(CH_ELIO.p, 0.8, -0.85), r: [0, 0, 0], air: [-3.7, 4.6, -4.4], ra: [0.9, 0, 1.4], sol: [-4.2, 0.11, -3.4], rs: [0, 0.6, PI / 2], f: verre }, { id: "verreN", p: tP(CH_NINO.p, 0.8, -0.8), r: [0, 0, 0], air: [3.0, 3.4, -4.5], ra: [-0.8, 0, -1.2], sol: [5.3, 0.11, -3.7], rs: [0, 2.2, PI / 2], f: verre },
  { id: "carafe", p: [C[0] + 0.62, H, C[2] + 0.45], r: [0, 0, 0], air: [5.4, 4.0, 0.7], ra: [0.5, 0.3, -1.1], sol: [6.2, 0.2, -2.0], rs: [0, 0.9, PI / 2], f: (L, M) => { cy(L, [0, 0.26, 0], [0.34, 0.52, 0.34], "#DCEEF4", "verre", undefined, M, undefined, false); cy(L, [0, 0.62, 0], [0.18, 0.24, 0.18], "#DCEEF4", "verre", undefined, M, undefined, false); cy(L, [0, 0.2, 0], [0.29, 0.36, 0.29], "#9CCFE8", "verre", undefined, M, undefined, false); } },
  { id: "corbeille", p: [C[0] + 0.05, H, C[2] + 0.15], r: [0, 0.4, 0], air: [3.6, 5.5, -1.2], ra: [2.2, 0.5, 0.4], sol: [5.9, 0.2, 2.7], rs: [2.4, 0.5, 0.2], f: (L, M) => { cy(L, [0, 0.09, 0], [0.7, 0.18, 0.7], "#B08E68", "bois", undefined, M, undefined, false); cy(L, [0, 0.18, 0], [0.78, 0.05, 0.78], nuance("#B08E68", 1.15), "bois", undefined, M, undefined, false); } },
  ...[0, 1, 2].map((i): Obj => ({ id: `pomme${i}`, p: [C[0] + 0.05 + 0.17 * Math.cos(i * 2.1), H + 0.13, C[2] + 0.15 + 0.17 * Math.sin(i * 2.1)], r: [0, i, 0], air: [2.1 + 1.3 * i, 3.9 + 0.6 * i, -3.9 + 1.2 * i], ra: [i, 1, 2], sol: [[-2.9, 0, -5.2], [2.2, 0, -5.1], [6.2, 0, 1.7]][i] as V3, rs: [0.4, i, 0.7], f: pomme })),
  ...[0, 1, 2, 3, 4].map((i): Obj => ({ id: `livre${i}`, p: [-7.35, 1.26 + 0.1 * i, 5.2], r: [0, 1.4 + 0.2 * i, 0], air: [-6.0 + 0.62 * i, 2.7 + 0.9 * ((i * 2) % 3), -4.4 + 0.9 * ((i * 3) % 4)], ra: [0.8 + i, 0.6 * i, 1.1 - 0.5 * i], sol: [-6.0 + 0.55 * i, 0.02, -2.6 + 1.1 * ((i * 3) % 4)], rs: [0, 0.7 * i, 0], f: livre(["#4E7FA6", "#6FA58E", "#8C7FB6", "#3F5F86", "#B9C7D6"][i]) })),
  ...[0, 1, 2, 3, 4, 5].map((i): Obj => ({ id: `feuille${i}`, p: [-7.3, 1.26 + 0.013 * i, 3.9], r: [0, PI / 2 + 0.05 * i, 0], air: [[-4.6, 3.2, -4.6], [-3.4, 4.9, -5.0], [2.3, 5.2, -4.9], [3.4, 4.1, -3.7], [-5.3, 4.4, -3.4], [4.7, 3.3, -4.9]][i] as V3, ra: [0.5 * i, i, 0.9], sol: [[-5.2, 0.02, 0.9], [-3.9, 0.02, 1.6], [-1.2, 0.02, 2.2], [0.9, 0.02, 4.4], [3.4, 0.02, -5.3], [6.4, 0.02, -3.0]][i] as V3, rs: [0, i * 1.1, 0], f: feuille })),
  ...[0, 1].map((i): Obj => ({ id: `serviette${i}`, p: tP(i ? CH_NINO.p : CH_ELIO.p, 0.5, 1.1), r: [0, i, 0], air: [2.1 + 1.4 * i, 3.0 + 1.4 * i, -4.7 + 0.9 * i], ra: [0.6, 1.4 * i, 0.5], sol: [i ? 5.8 : -1.7, 0.03, i ? 0.7 : 1.4], rs: [0, 0.8 + i, 0], f: serviette })),
  { id: "chaiseE", p: [CH_ELIO.p[0] - 0.9, 0, CH_ELIO.p[2]], r: [0, CH_ELIO.ry, 0], air: [5.7, 3.6, 3.7], ra: [0.7, 2.4, 0.9], sol: [5.7, 0.44, 4.3], rs: [0, 2.1, PI / 2], f: (L, M, pose) => chaise(L, M, CH_ELIO.h, "#8A6A4C", pose ? "chaise" : false) }, { id: "chaiseN", p: [5.95, 0, 3.75], r: [0, 2.5, 0], air: [5.9, 3.1, -3.0], ra: [-0.8, 0.5, -0.7], sol: [6.3, 0.44, -4.4], rs: [0, 0.4, PI / 2], f: (L, M, pose) => chaise(L, M, CH_NINO.h, "#8A6A4C", pose ? "chaise" : false) },
];
/** Position d'un objet : soufflé, suspendu en l'air (deux secondes au ralenti), puis tout retombe d'un coup. */
function vol(o: Obj, i: number, T: number, frappe: number, tombe: number): { p: V3; r: V3; pose: boolean } {
  if (T <= frappe + 0.02) return { p: o.p, r: o.r, pose: true };
  const u = T - frappe - 0.02 - 0.05 * alea(i), a = 1 - Math.exp(-Math.max(0, u) / (0.2 + 0.14 * alea(i * 3))), dv = Math.max(0, u - 0.3), h = (t: number): { p: V3; r: V3 } => { const q = m3(o.p, o.air, a); return { p: [q[0] + 0.06 * dv * (alea(i) - 0.5), q[1] + 0.1 * Math.sin(t * 1.3 + i) * a, q[2] + 0.05 * dv], r: [mel(o.r[0], o.ra[0], a) + 0.35 * dv * (alea(i * 7) - 0.4), mel(o.r[1], o.ra[1], a) + 0.3 * dv, mel(o.r[2], o.ra[2], a)] }; };
  const t0 = tombe + 0.22 * alea(i * 5), q = h(Math.min(T, t0)); if (T <= t0) return { ...q, pose: false };
  const dt = T - t0, leger = o.id.startsWith("feuille") || o.id.startsWith("serviette"), g = leger ? 2.6 : 17, ch = Math.max(0.1, q.p[1] - o.sol[1]), tc = Math.sqrt((2 * ch) / g), k = Math.min(1, dt / tc), reb = dt > tc && !leger ? 0.22 * Math.max(0, Math.sin((PI * (dt - tc)) / 0.26)) * (dt < tc + 0.26 ? 1 : 0) : 0, bal = leger ? 0.25 * Math.sin(dt * 4 + i) * (1 - k) : 0;
  return { p: [mel(q.p[0], o.sol[0], k) + bal, Math.max(o.sol[1], q.p[1] - (g / 2) * dt * dt) + reb, mel(q.p[2], o.sol[2], k)], r: [mel(q.r[0], o.rs[0], lisse(k)), mel(q.r[1], o.rs[1], lisse(k)), mel(q.r[2], o.rs[2], lisse(k))], pose: dt > tc + 0.3 };
}
function table(L: ListeO, d: Donnees, T: number, ph: Phase, seul: boolean): void {
  const k = K(d), q = k.quatre, o = k.pates, deux = v2(d) && ph === "quatre", t0 = deux ? DU(d).pousse : q.frappe, g = glisse(d, T), vole = ph === "quatre" ? T : ph === "pleure" ? 1e6 : -1;
  OBJETS.forEach((x, i) => {
    if (seul && x.id === "chaiseE") return;
    let w = vole < 0 ? { p: x.p, r: x.r, pose: true } : vole > 1e5 ? { p: x.sol, r: x.rs, pose: true } : vol(x, i, T, t0, q.bouge - (k.F ? 0.5 : 0.35)); if (deux && w.pose && T < t0 + 0.1 && !/livre|feuille/.test(x.id)) w = { ...w, p: [w.p[0] + g[0], w.p[1], w.p[2] + g[2]] };
    if (ph === "poing" || ph === "doree" || ph === "photo" || ph === "mere" || ph === "toi") { if (/bol|verre|serv/.test(x.id)) return; if (x.id === "chaiseE") w = { ...w, p: CH_ELIO.p }; }
    if (x.id === "chaiseN" && ph !== "quatre" && ph !== "pleure" && ph !== "manteau" && !(ph === "pates" && T >= o.cache)) w = { p: [CH_NINO.p[0] - 0.1 * Math.sin(CH_NINO.ry), 0, CH_NINO.p[2] - 0.1 * Math.cos(CH_NINO.ry)], r: [0, CH_NINO.ry, 0], pose: true };
    if (ph === "pates" && x.id === "chaiseE") { const u = 0.5 * k01(T, o.leve - 0.65, o.leve - 0.15) + 0.4 * k01(T, o.leve + 0.2, o.leve + 0.6); w = { ...w, p: [CH_ELIO.p[0] - u * Math.sin(CH_ELIO.ry), 0, CH_ELIO.p[2] - u * Math.cos(CH_ELIO.ry)] }; }
    if (ph === "ouv" && x.id.startsWith("serviette")) { const n = +x.id.slice(-1), u = Math.min(1, T / 2.6), a: V3 = [[-4.3, 3.3, -2.2], [2.7, 4.4, -2.4]][n] as V3, b: V3 = [[-5.2, 0.03, 0.4], [1.6, 0.03, -3.4]][n] as V3, de = m3(x.p, a, 0.35); w = { p: u < 0.35 ? m3(de, a, u / 0.35) : m3(a, b, lisse((u - 0.35) / 0.65)), r: [u < 1 ? 2.2 * Math.sin(T * 5 + n) : 0, T * 1.6 * (u < 1 ? 1 : 0) + n, u < 1 ? 1.2 * Math.sin(T * 4 + n) : 0], pose: false }; }
    if (ph === "ouv" && x.id.startsWith("feuille")) { const n = +x.id.slice(-1), u = Math.min(1, T / (2.4 + 0.3 * n)), a = x.air, b = x.sol; w = { p: u < 0.3 ? m3(m3([0, 3, -4.5], a, 0.5), a, u / 0.3) : m3(a, b, lisse((u - 0.3) / 0.7)), r: [u < 1 ? T * 3 + n : 0, T * 2 * (u < 1 ? 1 : 0) + n, 0], pose: false }; }
    x.f(L, tr(null, w.p, w.r), w.pose && vole < 1e5 ? true : w.pose, /bol/.test(x.id) && vole > q.bouge ? 0 : 1);
  });
}
/** Fourchettes : le fil de pâtes tourne encore quand la main s'est arrêtée. */
function fourchettes(L: ListeO, d: Donnees, T: number, G: Gens): void {
  const o = K(d).pates, w = T < o.fige ? T * 6.5 : o.fige * 6.5 + 6.5 * 0.75 * (1 - Math.exp(-(T - o.fige) / 0.75));
  for (const [a, fin] of [[G.elio, o.leve], [G.nino, o.pousse]] as const) { if (!a || T > fin) continue; const h = ou(a, "mainD"), v: V3 = [Math.sin(a.ry), 0, Math.cos(a.ry)], b: V3 = [h[0] + 0.1 * v[0], h[1] - 0.24, h[2] + 0.1 * v[2]]; tube(L, [h[0] - 0.04 * v[0], h[1] + 0.12, h[2] - 0.04 * v[2]], b, 0.03, "#AEB9C2", "metal"); const M = tr(null, b, [0, w, 0]); sp(L, [0, -0.02, 0], [0.19, 0.17, 0.19], "#F3E8CC", "mat", undefined, M); for (let i = 0; i < 5; i++) bx(L, [0.075 * Math.cos(i * 1.26), -0.1 - 0.025 * (i % 3), 0.075 * Math.sin(i * 1.26)], [0.03, 0.16 + 0.05 * (i % 2), 0.03], i % 2 ? "#EFE0BC" : "#F8F0DA", "mat", [0.3 * Math.sin(i * 1.26), 0, 0.3 * Math.cos(i * 1.26)], M, undefined, false); }
}
export function mobile(d: Donnees, T: number, ph: Phase, G: Gens, sansPorte = false): ListeO {
  const L = liste(), l = PORTE.x1 - PORTE.x0 - 0.12, h = PORTE.h - 0.08, D = tr(null, [PORTE.x0 + 0.06, 0, -5.98], [0, angleP(d, T, ph), 0]), c = "#5D7FA0";
  if (!sansPorte) bx(L, [l / 2, h / 2, 0], [l - 0.03, h - 0.04, 0.14], c, "bois", undefined, D, undefined, "battant"); if (!sansPorte) for (const s of [-1, 1]) { for (const x of [0.28, 0.72]) for (const [y, q] of [[0.26, 0.36], [0.7, 0.42]]) bx(L, [l * x, h * y, s * 0.08], [l * 0.36, h * q, 0.04], nuance(c, 1.16), "bois", undefined, D, undefined, false); bx(L, [l - 0.2, h * 0.46, s * 0.1], [0.1, 0.44, 0.03], "#C2CBD3", "metal", undefined, D, undefined, false); tube(L, ...(([a, b]: V3[]): [V3, V3] => [a, b])([[l - 0.2, h * 0.47, s * 0.18], [l - 0.44, h * 0.47, s * 0.18]].map((v) => { const e = D.elements; return [e[0] * v[0] + e[4] * v[1] + e[8] * v[2] + e[12], e[1] * v[0] + e[5] * v[1] + e[9] * v[2] + e[13], e[2] * v[0] + e[6] * v[1] + e[10] * v[2] + e[14]] as V3; })), 0.06, "#C2CBD3", "metal"); }
  suspension(L, balance(d, T, ph), eclairage(d, T, ph).on); table(L, d, T, ph, ph === "manteau" && !G.elio /* la scène posée des miniatures */); if (ph === "pates") fourchettes(L, d, T, G);
  const f = photoA(d, T, ph); photo(L, [0, 0, 0], 0, { M: tr(null, f.p, [f.rx, f.ry, 0], undefined, "YXZ"), noms: f.noms, s: 1.05 });
  if (ph === "mere") { const o = K(d).mere, a: V3 = [MERE[0] - 0.62, 1.55, MERE[2] - 0.1], t = T - o.lache, tc = Math.sqrt((2 * 1.5) / 14), M = (p: V3, r: V3) => tr(null, p, r); if (t < tc) { cy(L, [0, 0.1, 0], [0.5, 0.2, 0.5], "#8FB4DC", "lisse", undefined, M([a[0] - 0.2 * Math.max(0, t), a[1] - 7 * Math.max(0, t) ** 2, a[2]], [1.6 * Math.max(0, t), 0, 0.8 * Math.max(0, t)]), undefined, false); cy(L, [0, 0.19, 0], [0.6, 0.05, 0.6], BLANC, "lisse", undefined, M([a[0] - 0.2 * Math.max(0, t), a[1] - 7 * Math.max(0, t) ** 2, a[2]], [1.6 * Math.max(0, t), 0, 0.8 * Math.max(0, t)]), undefined, false); } else eclats(L, T, o.lache + tc, [a[0] - 0.12, 0.08, a[2]], { n: 26, v: 2.4, dir: [0, 0.7, 0], c: ["#8FB4DC", "#F4F3EC", "#6F98C6"], k: "lisse", e: 0.2 }); }
  if (ph === "toi" && G.nino) toi(L, d, T, G.nino);
  return L;
}
/** Short, dernière scène : le « 20 » de la tour s'allume derrière la fenêtre, et la bille « SAUVEGARDE » dans sa paume, tournée vers nous (la caméra y reste de face). */
function toi(L: ListeO, d: Donnees, T: number, n: ActeurM): void {
  const face: V3 = [-15.2, 1.5, 3.2], v = k01(T, K(d).toi.vingt, K(d).toi.vingt + 0.12) * (T > K(d).toi.vingt + 0.2 && T < K(d).toi.vingt + 0.3 ? 0.45 : 1); if (v > 0.02) { nombre(L, tr(null, [TOUR[0], TOUR[1] + 16.5, TOUR[2] + 12.4], undefined, 5.6), 20, v, false); lueur(L, [TOUR[0], TOUR[1] + 16.5, TOUR[2] + 13.5], face, 13, 0.6 * v); }
  const b = billeToi(d, T, n); if (b.k > 0.02) bille(L, b.p, { T, cam: { pos: face, look: b.p, fov: 40 }, k: b.k, taille: (0.36 + 0.02 * Math.sin(PI * T)) * b.k + 0.001, etiquette: b.k > 0.5 ? "SAUVEGARDE" : undefined });
}
export const casse = eclats;

// ------------------------------------------------------------------ La rue s'allume, la rue s'éteint
/** 1 = allumé : pendant les pâtes, les réverbères s'éteignent un par un, de la tour vers la maison. */
export function allume(d: Donnees, T: number, ph: Phase, z: number): number {
  if (NUIT.includes(ph) || ph === "mere") return 0; if (ph !== "pates") return 1; const e = K(d).pates.eteint, t0 = e - 0.25 + (1.55 * (52 + z)) / 40; return 1 - k01(T, t0, t0 + 0.09);
}
export function lumieresRue(L: ListeO, d: Donnees, T: number, ph: Phase, cam: Cam3): void {
  REVERBERES.forEach((q, i) => { const p = ampoule(i), k = allume(d, T, ph, q[2]); sp(L, p, [0.42, 0.34, 0.42], k > 0.05 ? "#FFF0DA" : "#7C8AA6", k > 0.05 ? "lum" : "lisse", undefined, null, 0.5 + 1.2 * k); if (k > 0.05) lueur(L, p, cam.pos, 1.9, 0.85 * k, "#FFE4C4"); });
  for (const v of VITRES) { const k = allume(d, T, ph, v.z); if (k > 0.05) bx(L, v.p, [1.08, 1.34, 0.05], "#FFE8CC", "lum", undefined, v.M, 0.35 + 0.75 * k, false); }
}
/** Ronds dans l'eau des verres à chaque coup. */
export function ronds(L: ListeO, d: Donnees, T: number): void { for (const ch of [CH_ELIO.p, CH_NINO.p]) { const p = tP(ch, 0.8, ch === CH_ELIO.p ? -0.85 : -0.8); for (const t of K(d).pates.toc) { const u = (T - t) / 0.6; if (u > 0 && u < 1) pq(L, [p[0], p[1] + 0.245 + 0.012 * Math.sin(u * 30) * (1 - u), p[2]], [0.19 * (0.25 + 0.75 * u), 0.19 * (0.25 + 0.75 * u)], texAnneau(), { r: [-PI / 2, 0, 0], alpha: true, brut: 1, opac: Math.round(10 * (1 - u)) / 10 }); } } }
export { repere };

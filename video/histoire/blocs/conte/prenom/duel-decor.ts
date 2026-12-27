/** LE DERNIER PRÉNOM — ESSAI DU DUEL : le toit, ce qui casse, l'eau, les ombres, les chocs. PUR, fonctions de T (secondes de l'essai). */
import { bx, cy, liste, sp, type ListeO } from "../atelier/dessin";
import type { LieuAtelier } from "../atelier/longue";
import type { Eclairage, Lampe } from "../atelier/Scene";
import { personnage } from "../atelier/persos";
import { PI, alea, borne, k01, mel, pt, tr, type V3 } from "../fleurs/poses";
import { add, anneau, choc, etoile, gravats, lignes, rayons, sillons, sub, trainee } from "../niveau99/combat";
import { ou } from "../niveau99/persos";
import { eclabousse, goutte, onde } from "./combat1-decor";
import { C, CASSE, EI, I, OMBRE_IRIS, U, iris, jour, mael, mamie, ombreMael, presents } from "./duel";
import { contour, miroir } from "./encre";
import { ORANGE_PRENOM, etincelles, lueur, prenom, type Cam3 } from "./neon";
import { ombre } from "./ombre";
import { surTete } from "./persos";
import { pluie } from "./rue";
import { CITERNE, citerne, compte, linge, lumiereToit, toitFixe } from "./toit";

const CIEL = "#35E6FF", FEU = "#FFB050", TONS = ["#5E78D6", "#43579E", "#8EA2E6"];
/** Chaque choc : instant, lieu, force 1 (échange) à 3 (le direct), couleur de celui qui touche. */
export const CHOCS: Array<[number, V3, number, string]> = [[I.a1, C.a1, 0.8, CIEL], [I.a2, C.a2, 1.4, CIEL], [I.a3, C.a3, 1.2, CIEL], [I.a4, add(C.a4, [0, -0.7, 0]), 2.4, CIEL], [I.b1, C.b1, 0.8, CIEL], [I.b2, C.b2, 1.3, FEU], [I.b3, C.b3, 1.5, FEU], [I.b4, C.b4, 2.2, FEU], [I.r1, C.r1, 1.7, FEU], [I.r2, C.r2, 1.8, FEU], [I.r3, C.r3, 1.9, FEU], [I.r4, C.r4, 2.1, FEU], [I.e1, C.e1, 1.3, "#FFFFFF"], [I.e2, C.e2, 1.2, CIEL], [I.e4, C.e4, 1.5, CIEL], [I.e5, C.e5, 1.2, FEU], [I.direct, C.direct, 3, FEU]];
const FISS: Array<[number, V3, number, number]> = [[I.a4 + 0.02, CASSE, 2.1, 71], [I.b4, [-0.95, 0, -0.12], 2.7, 171], [I.direct, [2.1, 0, -0.3], 1.3, 271], [I.mur, [12.6, 0, -0.5], 1.3, 371]];
export function matiere(T: number): ListeO {
  const L = liste(), u = T - I.tank; citerne(L, u > 0 ? u : -1, T, T > I.direct ? 0 : 0); for (const [t, p, r, g] of FISS) if (T > t) etoile(L, tr(null, [p[0], 0.018, p[2]], [-PI / 2, 0, 0]), r, borne((T - t) / 0.07), g, { n: 11, e: 0.07 });
  if (T > I.a4) gravats(L, [CASSE[0], 0.2, CASSE[2]], T - I.a4, { n: 26, v: 4.2, dir: [0, 4.4, 0.6], e: 0.24, g: 700, reste: T < I.jours ? 9 : 0, tons: TONS }); if (T > I.b4) gravats(L, [-0.95, 0.15, 0.1], T - I.b4, { n: 22, v: 4.6, dir: [0, 3.6, 0.6], e: 0.2, g: 800, reste: 12, tons: TONS });
  if (T > I.direct + 0.44) gravats(L, [2.5, 0.15, 0.1], T - I.direct - 0.44, { n: 20, v: 4.0, dir: [2.4, 3.2, 0.5], e: 0.2, g: 900, reste: 9, tons: TONS }); if (T > I.mur) gravats(L, [13.2, 0.8, -0.5], T - I.mur, { n: 18, v: 3, dir: [-3, 2.6, 0.4], e: 0.22, g: 950, reste: 9, tons: TONS });
  return L;
}
/** L'eau de la citerne : elle sort par le trou, puis elle court sur le toit jusqu'à ses pieds. */
function flot(L: ListeO, T: number): void {
  const u = T - I.tank; if (u <= 0) return; const [x, , z] = CITERNE;
  for (let i = 0; i < 90; i++) { const q = i * 7 + 13, a = 2 * PI * alea(q), t = u - 0.25 * alea(q + 1); if (t <= 0 || t > 1.3) continue; const v: V3 = [5.5 * Math.cos(a) * alea(q + 2) + (alea(q + 5) - 0.35) * 5, 2 + 5.5 * alea(q + 3), 5 * Math.sin(a)], p: V3 = [x + 1.2 * Math.cos(a) + v[0] * t, 2.4 + v[1] * t - 7 * t * t, z + 1.2 * Math.sin(a) + v[2] * t]; if (p[1] < 0.03 || p[0] > 13.3 || p[2] < -5.9) continue; const r = 0.14 + 0.4 * alea(q + 4) * (1 - t / 1.4); if (i % 3) sp(L, p, [r, r * 1.2, r], i % 2 ? "#BFE6FF" : "#8FCBFF", "verre"); else goutte(L, p, [v[0], v[1] - 14 * t, v[2]], 0.09, 1); }
  const R = 9.5 * (1 - Math.exp(-u * 1.55)); cy(L, [x, 0.004, z], [2 * R, 0.012, 2 * R * 0.8], "#6FA4F2", "mouille", undefined, null, undefined, false);
  for (let i = 0; i < 64; i++) { const a = (i / 64) * 2 * PI, h = 0.62 * Math.exp(-u * 1.35) * (0.6 + 0.8 * alea(i * 3)), p: V3 = [x + R * Math.cos(a), h / 2, z + R * 0.8 * Math.sin(a)]; if (p[0] > 13.2 || p[2] < -5.9 || h < 0.02) continue; bx(L, p, [(2.2 * PI * R) / 64, h, 0.16], "#CDEBFF", "verre", [0, PI / 2 - a, 0]); bx(L, [p[0], h, p[2]], [(1.7 * PI * R) / 64, 0.05, 0.12], "#F2FAFF", "lum", [0, PI / 2 - a, 0], null, 0.95, false); }
}
const Lm = (T: number): string => (T < I.face ? "MAËL" : "MAËL"); void Lm;
export function effets(T: number, cam: Cam3): ListeO {
  const L = liste(), u = U(T), G = liste(), P = presents(T), m = mael(T), i = iris(T); for (const a of P) personnage(G, a, T); contour(L, G, cam); miroir(L, G);
  linge(L, T, Math.max(0, ...CHOCS.map(([t, , f]) => (T > t && T < t + 0.9 ? (f / 3) * Math.exp(-(T - t) * 4) : 0)))); compte(L, T < I.jours ? 70 : Math.max(1, 100 - jour(T)));
  ombre(L, m, T, ombreMael(T), { c: "#FF8A2A" }); if (i) ombre(L, i, T, OMBRE_IRIS, { c: CIEL }); ombre(L, mamie(T), T, 0.3, { c: "#FFD21E" });
  // les prénoms
  const a = ou(m, "tete"), b = i ? ou(i, "tete") : a, serre = i ? 0.62 * k01(1.75 - Math.abs(a[0] - b[0]), 0, 0.4) * k01(0.8 - Math.abs(a[1] - b[1]), 0, 0.3) : 0; const ko = T > I.a4 && T < I.jours, ki = T > I.mur; prenom(L, m, "MAËL", T, cam, { c: ORANGE_PRENOM, dy: surTete("mael"), k: T >= I.jours && T < I.face ? 0 : 1, etat: ko ? (j) => ({ k: alea(Math.floor(T * 18) * 5 + j * 11) > 0.45 ? 0.9 : 0.12 }) : undefined }); if (i && !(T > I.direct && T < I.mur)) prenom(L, i, "IRIS", T, cam, { c: CIEL, dy: surTete("iris") + serre, etat: ki ? (j) => ({ k: alea(Math.floor(T * 16) * 7 + j * 13) > 0.5 ? 0.9 : 0.1 }) : undefined });
  // la pluie, ralentie avec elle
  const Tp = T < I.lent ? T : T < I.direct ? I.lent + 0.16 * (T - I.lent) : I.lent + 0.16 * (I.direct - I.lent) + T - I.direct, len = T > I.lent && T < I.direct; pluie(L, Tp, cam, { n: 560, l: len ? 0.34 : 0.95, k: len ? 1.4 : 0.95, vent: [-0.14, 0, 0.05], v: 24 });
  // les traces et la vitesse
  for (const t0 of [0, I.court]) if (T > t0 + 0.05 && T < t0 + 0.98) { trainee(L, mael, T, { n: 3, dt: 0.045, c: "#FF9A50" }); lignes(L, ou(m, "torse"), [1, 0.02, 0], T, { n: 30, r0: 0.9, r: 2.2, v: 30, k: 0.9, l: 2.4 }); for (let j = 0; j < 5; j++) eclabousse(L, [m.p[0] - 0.5 - 1.1 * j, 0, 0], 0.05 + 0.12 * j, 8, 2.2, 40 + j * 9 + Math.floor(T * 8)); }
  if (T >= I.jours && T < I.face - 0.2) trainee(L, mael, T, { n: 2, dt: 0.05, c: "#FF9A50" });
  const viteM = (T > I.r1 - 0.12 && T < I.r4 + 0.02) || (T > I.dash && T < I.lent) || (T > I.direct - 0.15 && T < I.direct), viteI = (T > I.a2 - 0.12 && T < I.a4 + 0.05) || (T > I.b2 - 0.12 && T < I.b4) || (T > I.dash && T < I.lent + 0.2); if (viteM) trainee(L, mael, T, { n: 2, dt: 0.035, c: "#FF9A50" }); if (viteI) trainee(L, iris, T, { n: 2, dt: 0.035, c: "#7FE9FF" });
  if (i && T > I.r4 + 0.14 && T < I.stop) { sillons(L, [2.6, 0.02, 0.05], [i.p[0], 0.02, 0.05], 1, 31, { ecart: 0.36 }); for (let j = 0; j < 7; j++) eclabousse(L, [i.p[0] - 0.4 - 0.7 * j, 0, 0.1], 0.04 + 0.08 * j, 9, 2.6, 500 + j * 9 + Math.floor(T * 9)); }
  if (i && T > I.vol && T < I.mur) { trainee(L, (t) => (t > I.vol ? iris(t) : null), T, { n: 3, dt: 0.03, c: "#7FE9FF" }); lignes(L, ou(i, "torse"), [1, 0.1, 0], T, { n: 44, r0: 0.9, r: 2.6, v: 60, k: 1, l: 4 }); }
  // la lumière au bout du poing qui monte, pendant le ralenti
  if (T > I.lent + 0.5 && T < I.direct) { const k = k01(T, I.lent + 0.5, I.direct - 0.2), p = ou(m, "poingD"); lueur(L, p, cam.pos, 0.6 + 1.5 * k, 0.9 * k, "#FF8A2A"); for (let j = 0; j < 14; j++) { const v = (T * 1.6 + alea(j * 3)) % 1, a = 2 * PI * alea(j * 5), r = 1.5 * (1 - v); goutte(L, add(p, [r * Math.cos(a), r * Math.sin(a), 0.5 * r * Math.sin(a * 3)]), [-Math.cos(a), -Math.sin(a), 0], 0.04 * k, v); } }
  // les chocs
  for (const [t, p, f, c] of CHOCS) { const v = T - t; if (v < 0 || v > 0.8) continue; if (v < 0.1) rayons(L, cam, p, { n: Math.round(12 + 9 * f), g: Math.round(t * 30), r: 0.05 + 0.07 * f, l: 0.2 + 0.2 * f, e: 0.007 + 0.004 * f, c: "#FFFFFF", lum: 1.4 }); lueur(L, p, cam.pos, 1.2 + 0.8 * f, 1.15 * Math.exp(-v * 9), c); if (u > t) { anneau(L, p, f > 1.6 ? sub(cam.pos, p) : [1, 0, 0.2], u - t, { r: 0.9 + 0.9 * f, d: 0.42, e: 0.03 + 0.035 * f, c }); etincelles(L, p, u, t, c, Math.round(8 + 5 * f), 1.2 + 0.4 * f); } if (f >= 1.4) { onde(L, cam, u - t, [p[0], 0, p[2]], 2.2 + 1.9 * f, 0.5, 0.22 + 0.2 * f, Math.round(t * 17)); eclabousse(L, [p[0], 0.05, p[2]], u - t, Math.round(8 * f), 2.2 + 1.2 * f, Math.round(t * 23)); } }
  flot(L, T); void mel; void EI; void pt; return L;
}
export function tremble(T: number): V3 { let r: V3 = [0, 0, 0]; for (const [t, , f] of CHOCS) r = add(r, choc(T, t, 0.07 + 0.11 * f, 0.16 + 0.12 * f)); return add(add(r, choc(T, I.tank, 0.42, 0.45)), choc(T, I.mur, 0.36, 0.4)); }
export function lumieres(T: number): Eclairage {
  const a = mael(T).p[0], b = iris(T)?.p[0] ?? a, x = T > I.vol ? mel(3, 9, k01(T, I.vol, I.mur)) : (a + b) / 2; let e = 0, p: V3 = [0, 2, 1], c = FEU; for (const [t, q, f, col] of CHOCS) if (T >= t && T < t + 0.4) { const k = f * 30 * Math.exp(-(T - t) * 8); if (k > e) { e = k; p = add(q, [0, 0.2, 1.4]); c = col; } } const l: Lampe[] = e > 1 ? [{ p, c, i: Math.round(e), dd: 14 }] : T > I.lent + 0.5 && T < I.direct ? [{ p: add(ou(mael(T), "mainD"), [0, 0.1, 0.8]), c: "#FF8A2A", i: Math.round(26 * k01(T, I.lent + 0.5, I.direct - 0.2)), dd: 9 }] : []; return lumiereToit(x, l);
}
export const DUEL0 = 100;
export const DUEL: LieuAtelier = { id: "duel", ou: () => "toit", acteurs: (_d, T) => presents(T - DUEL0), fixe: () => toitFixe(), mobile: (_d, T) => matiere(T - DUEL0), effets: (_d, T, cam) => effets(T - DUEL0, cam), lumiere: (_d, T) => lumieres(T - DUEL0) };

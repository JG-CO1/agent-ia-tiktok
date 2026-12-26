/**
 * NIVEAU 99 (version 2) — MADAME SILENCE : le palier qui se casse (rampe, escalier, mur, puis tout le sol), l'air, la lumière, les images d'impact, les deux chiffres. PUR, fonctions de T.
 * Rien ne revient : ce qui est cassé le reste jusqu'à la fin de l'étage (`fixe60` et `casse60` sont donc lus aussi après le combat).
 */
import * as THREE from "three";
import type { Eclairage } from "../../../atelier/Scene";
import { nuance } from "../../../atelier/decors";
import { bx, cy, liste, type ListeO } from "../../../atelier/dessin";
import type { ActeurM } from "../../../atelier/persos";
import { PI, alea, k01, lisse, mel, pt, tr, type M4, type V3 } from "../../../fleurs/poses";
import { add, anneau, aspire, av, cratere, etoile, gravats, lance, lignes, lueurPoing, madrier, nor, rayons, repere, silhouette, sillons, sub, trainee } from "../../combat";
import { HEURE, chiffre, type Cam3, type Donnees } from "../../commun";
import { v2 } from "../../temps";
import { bouffee as bouffeeB, pierres } from "../bako/objets";
import { CORNICHE, DALLE, ESC, PIERRE, SOMBRE, Z_P, palierEsc, palierMurs, palierSol } from "./decor";
import { CHUTE, D, DOS1, IMPACT3, MUR1, MUR2, N3, P60, RAMPE, TORSE2, TROU, U, affaisse, coups, duel60, enDuel, etage, flash, ninoD, silenceD, type Etage } from "./duel60";

/** Une poussière fine : des grains plus petits, plus nombreux. */
const bouffee: typeof bouffeeB = (L, p, u, o = {}) => { const e = o.e ?? 0.34; bouffeeB(L, p, u, e > 0.2 ? { ...o, e: e * 0.52, n: Math.round((o.n ?? 14) * 1.7) } : o); };
const TONS = ["#C6CCD8", "#A9B5CB", "#8494B2", "#D8DEE8"], BOIS = "#7E6A5A", Y: V3 = [0, 1, 0];
const monte = (de: ListeO, L: ListeO, dy: number): void => { const M = new THREE.Matrix4().makeTranslation(0, dy, 0); for (const f of ["b", "c", "s", "p"] as const) for (const x of (de[f] ?? []) as Array<{ m: M4 }>) (L[f] as Array<{ m: M4 }>).push({ ...x, m: x.m.clone().premultiply(M) }); };
const troue = (i: number): boolean => i >= 5 && i <= 8;

// ------------------------------------------------------------------ Le sol en morceaux
/** Un îlot rond, intact, sous ses pieds à elle ; le tapis déchiré avec les dalles ; plus on s'éloigne, plus elles penchent. `k` 0 → 1 : du sol plat au sol cassé. */
export function dalles(L: ListeO, k: number): void {
  const G = 1.72; bx(L, [1, -0.35, 2.6], [24, 0.5, 13.6], "#46536F", "pierre", undefined, null, undefined, "sol");
  for (let i = -5; i <= 7; i++) for (let j = -2; j <= 5; j++) {
    const g = 700 + i * 31 + j * 7, x = i * G + 0.3 * (alea(g) - 0.5), z = 0.1 + j * G + 0.3 * (alea(g + 1) - 0.5); if (z < -4.0) continue; const r = Math.hypot(x - IMPACT3[0], z - IMPACT3[2]), c = Math.hypot(x, z + 1.0), loin = lisse((c - 3.4) / 5.5), pres = Math.exp(-((r / 1.3) ** 2));
    const y = k * (0.02 * (alea(g + 2) - 0.6) + loin * (0.1 + 0.32 * alea(g + 3)) - 0.03 * pres), t = 0.015 + 0.13 * loin, rx = k * t * (2 * alea(g + 4) - 1), rz = k * t * (2 * alea(g + 5) - 1), ry = k * 0.12 * (alea(g + 6) - 0.5), s = G - k * (0.07 + 0.05 * alea(g + 8));
    const M = tr(null, [x, y, z], [rx, ry, rz]); bx(L, [0, -0.16, 0], [s, 0.32, s - 0.03 * alea(g + 9)], nuance(DALLE, 0.92 + 0.12 * alea(g + 10)), "carrelage", undefined, M, undefined, false);
    const R = Math.hypot(x, z + 0.9); if (R < 3.5) { const w = s * (0.96 - 0.12 * k * alea(g + 11)); bx(L, [0, 0.012, 0], [w, 0.024, w * (1 - 0.1 * k * alea(g + 12))], R > 3.0 ? "#5E8E9C" : R > 2.6 ? "#9DBDC6" : "#78A3B0", "laine", undefined, M, undefined, false); }
  }
  cy(L, [P60[0], 0.02, P60[2]], [2.9, 0.06, 2.9], "#78A3B0", "laine", undefined, null, undefined, false); cy(L, [P60[0], -0.1, P60[2]], [3.05, 0.24, 3.05], DALLE, "pierre", undefined, null, undefined, false);
}
/** Ce qui tient encore aux murs : une corniche de vieux sol, déchirée, avec la console et les petites bottes dessus. */
function corniche(L: ListeO, dy: number): void {
  if (dy < 0.02) return; for (let i = 0; i < 17; i++) { const g = 40 + i * 3, x = -8.9 + i * 0.7, w = 0.76, z = 0.95 + 0.4 * alea(g); bx(L, [x, dy - 0.17, Z_P + z / 2], [w, 0.34, z], nuance(DALLE, 0.9 + 0.1 * alea(g + 1)), "pierre", undefined, null, undefined, false); }
  for (let i = 0; i < 12; i++) { const g = 140 + i * 3, w = 0.7 + 0.4 * alea(g); bx(L, [-9.2 + w / 2, dy - 0.17, -4.2 + i * 1.05], [w, 0.34, 1.1], nuance(DALLE, 0.9 + 0.1 * alea(g + 1)), "pierre", undefined, null, undefined, false); }
  bx(L, [1.5, dy / 2 - 0.3, Z_P - 0.06], [22, dy + 0.5, 0.2], "#5E6E90", "pierre", undefined, null, undefined, false); bx(L, [-9.28, dy / 2 - 0.3, 2], [0.2, dy + 0.5, 14], "#5E6E90", "pierre", undefined, null, undefined, false); bx(L, [12.68, dy / 2 - 0.3, 2], [0.2, dy + 0.5, 14], "#5E6E90", "pierre", undefined, null, undefined, false);
}
/** Les murs montent plus haut et plus loin qu'en version 1 : on filme d'en bas et de travers, on ne doit jamais voir le ciel par-dessus. */
const MURS = (): ListeO => { const L = liste(); palierMurs(L); const m = (p: V3, s: V3): void => bx(L, p, s, PIERRE, "pierre", undefined, null, undefined, false); m([1.5, 14.6, Z_P - 0.4], [24, 10, 0.8]); for (const s of [-1, 1]) { m([s > 0 ? 13 : -9.6, 14.6, 1.5], [0.8, 10, 14.6]); m([s > 0 ? 13 : -9.6, 9.5, 14.8], [0.8, 20, 12]); } return L; }; let MUR0: ListeO | null = null; const murs0 = (): ListeO => (MUR0 ??= MURS());
/** Le palier, selon ce qui y est déjà cassé. */
export function fixe60(ou: Etage): ListeO {
  const L = liste(); if (ou === "palier-tombe") { palierEsc(L, troue, (i) => i <= 9); return L; }
  if (ou === "palier-casse") { dalles(L, 1); corniche(L, CHUTE); monte(murs0(), L, CHUTE); } else { palierSol(L); monte(murs0(), L, 0); }
  palierEsc(L, ou === "palier-rampe" ? undefined : troue, ou === "palier-rampe" ? (i) => i >= 7 && i <= 9 : (i) => i <= 9); return L;
}

// ------------------------------------------------------------------ Ce qui casse (et reste par terre)
/** Une longue fente : deux bords de pierre qui se séparent, du noir au milieu. `P` = points du trait ; plan de normale `n`. */
function fente(L: ListeO, P: V3[], n: V3, k: number, e: number, g: number, dy: number): void {
  const N = P.length - 1, m = k * N; for (let i = 0; i < N; i++) { const q = Math.min(1, m - i); if (q <= 0) break; const a = add(P[i], Y, dy), b0 = add(P[i + 1], Y, dy), b: V3 = add(a, sub(b0, a), q), l = Math.hypot(...sub(b, a)), w = e * (0.55 + 0.7 * alea(g + i)) * Math.min(1, (m - i) * 0.8 + 0.25), c = add([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], n, 0.03), t = nor(sub(b, a)), y: V3 = nor([n[1] * t[2] - n[2] * t[1], n[2] * t[0] - n[0] * t[2], n[0] * t[1] - n[1] * t[0]]);
    L.b.push({ m: repere(c, t, y, [l * 1.1, w, 0.04]), c: "#323D59", k: "sans", nom: false } as ListeO["b"][number]); for (const s of [-1, 1]) for (let j = 0; j < 2; j++) { const h = g + i * 7 + j * 3 + s, z = 0.16 + 0.2 * alea(h), p = add(add(add(a, t, l * (0.25 + 0.5 * j)), y, s * (w / 2 + 0.3 * z)), n, 0.05 + 0.05 * alea(h + 1)); L.b.push({ m: repere(p, t, y, [z * 1.5, z, 0.2]).multiply(tr(null, [0, 0, 0], [0, 0, 0.5 * (alea(h + 2) - 0.5)])), c: nuance(PIERRE, 0.88 + 0.16 * alea(h + 4)), k: "pierre", nom: false } as ListeO["b"][number]); } }
}
/** Le long du mur du fond, pendant qu'il court (la fente s'arrête à la baie et repart après) ; puis, derrière elle, le mur de gauche, du sol au plafond. */
const LONG1: V3[] = Array.from({ length: 11 }, (_, i) => [2.9 - 0.3 * i, 2.55 + 0.75 * alea(60 + i * 3), Z_P + 0.02] as V3), LONG2: V3[] = Array.from({ length: 9 }, (_, i) => [-3.95 - 0.62 * i, 2.8 + 1.0 * alea(90 + i * 3) + (i > 1 ? 1.4 : 0.4), Z_P + 0.02] as V3);
const HAUT: V3[] = Array.from({ length: 12 }, (_, i) => [-9.18, 0.1 + 0.8 * i, -0.75 + 0.75 * (alea(30 + i * 7) - 0.5)] as V3);
/** Les morceaux de bois et de pierre, à partir du moment où ils cassent. */
export function casse60(d: Donnees, T0: number): ListeO {
  const L = liste(); if (!v2(d)) return L; const t = D(d), T = U(d, T0), dy = affaisse(d, T0), e = etage(d, T0); if (T < t.rampe) return L;
  // la rampe : trois barreaux, la main courante en quatre, des éclats
  const u = T - t.rampe, sol = (x: number): number => (x > 2.7 && x < 10.6 ? ESC.h * Math.min(14, Math.floor((x - 2.7) / ESC.p) + 1) : 0), bois = (i: number, p: V3, v: V3, l: number, ep: number, c: string): void => { const zf = p[2] + v[2] * 0.7, q = lance(p, v, u, (zf < -3.4 ? sol(p[0] + 0.3 * v[0]) : 0) + ep), a = q.r * (5 + 6 * alea(i * 7)) * (alea(i) > 0.5 ? 1 : -1), h = Math.max(0, 1 - q.r / 1.2), x: V3 = [Math.cos(a + i), Math.sin(a) * h + 0.02, Math.sin(a + i)]; madrier(L, add(q.p, nor(x), -l / 2), add(q.p, nor(x), l / 2), ep, c); };
  for (let i = 0; i < 3; i++) bois(i, [6.95 + 0.5 * i, 3.1 + 0.29 * i, -3.65], [2 + 2.4 * alea(i), 2.4 + 2 * alea(i + 9), (i - 1) * 2.6 + 0.8], 0.75, 0.09, "#E6EAF0"); for (let i = 0; i < 5; i++) bois(10 + i, [6.3 + 0.55 * i, 3.45 + 0.26 * i, -3.65], [1.2 + 3 * alea(i + 3), 2.6 + 2.6 * alea(i + 5), 3.2 * (alea(i + 7) - 0.35)], 0.62, 0.15, BOIS); for (let i = 0; i < 12; i++) bois(30 + i, [6.6 + 1.6 * alea(i), 3.2 + 0.9 * alea(i + 4), -3.65], [5 * (alea(i + 2) - 0.2), 4.5 * alea(i + 6), 5 * (alea(i + 8) - 0.4)], 0.16 + 0.16 * alea(i), 0.045, i % 2 ? "#E6EAF0" : BOIS);
  if (T > t.mur1) etoile(L, tr(null, [MUR1[0], MUR1[1] + dy, Z_P + 0.015]), 1.25, k01(T, t.mur1, t.mur1 + 0.1), 210, { n: 9, e: 0.1 });
  // l'escalier : quatre marches entières partent en blocs, et le mur derrière s'enfonce
  if (T > t.esc) { const w = T - t.esc; for (let i = 5; i <= 8; i++) for (let j = 0; j < 9; j++) { const g = 400 + i * 40 + j * 5, x = ESC.x0 + ESC.p * (i + 0.5), h = ESC.h * (i + 1), s = 0.28 + 0.34 * alea(g), devant = alea(g + 1) > 0.52, m = lance([x + 0.4 * (alea(g + 2) - 0.5), h * (0.15 + 0.8 * alea(g + 3)), ESC.z + (devant ? 0.55 : -0.1) + 0.5 * (alea(g + 4) - 0.5)], devant ? [3.4 * (alea(g + 5) - 0.5), 1.6 + 2.8 * alea(g + 6), 1.8 + 3.8 * alea(g + 7)] : [1.4 * (alea(g + 5) - 0.5), 1.2 + 2 * alea(g + 6), 0.5 * (alea(g + 7) - 0.6)], w, (devant ? 0.42 : 0.42 + 0.5 * alea(g + 8)) * s + (devant ? 0 : 0.38 * alea(g + 12))); bx(L, m.p, [s * 1.25, s * 0.85, s], TONS[(i + j) % 4], "pierre", [m.r * 4 * (alea(g + 9) - 0.5) + 0.3, m.r * 5 * (alea(g + 10) - 0.5), 0.4 * (alea(g + 11) - 0.5)], null, undefined, false); }
    for (let i = 0; i < 7; i++) { const g = 640 + i * 3; bx(L, [5.42 + 0.02 * i, 0.18 + 0.22 * i, ESC.z + 0.75 - 0.24 * i], [0.24, 0.3, 0.34], nuance(DALLE, 0.9 + 0.1 * alea(g)), "pierre", [0.4 * alea(g), 0.5 * alea(g + 1), 0], null, undefined, false); } // le bord déchiré des marches qui restent
    if (T > t.mur2) cratere(L, tr(null, [MUR2[0], MUR2[1] + dy * 0.4, Z_P + 0.01]), 0.85, k01(T, t.mur2, t.mur2 + 0.08), 230); }
  // le mur : la fente court avec lui ; le coup, lui, va jusqu'au mur d'en face
  const f1 = av(T, t.fonce + 0.05, t.p3, "lin"); fente(L, LONG1, [0, 0, 1], k01(f1, 0, 0.75), 0.17, 300, dy); fente(L, LONG2, [0, 0, 1], av(T, t.p3 + 0.03, t.p3 + 0.2, "lin"), 0.2, 340, dy); if (T > t.p3) fente(L, HAUT, [1, 0, 0], av(T, t.p3 + 0.05, t.p3 + 0.24, "lin"), 0.62, 380, dy);
  if (T > t.fonce) sillons(L, add(N3, [-0.4, 0.01, 0.1]), [1.3, 0.01, -0.95], e === "palier-casse" || e === "palier-tombe" ? 0 : av(T, t.fonce, t.p3 - 0.05, "lin"), 500, { ecart: 0.15 });
  if (e === "palier-tombe") { const k = av(T0, t.choc3 + 0.03, t.pose3, "part"); dalles(L, k); corniche(L, dy); monte(murs0(), L, dy); }
  // les blocs sautés du sol et de la corniche
  if (T > t.choc3) { const w = T - t.choc3; for (let i = 0; i < 34; i++) { const g = 820 + i * 9, a = alea(g) * 2 * PI, r = 0.8 + 5.4 * alea(g + 1), s = 0.12 + 0.34 * alea(g + 2) ** 2, p: V3 = [IMPACT3[0] + r * Math.cos(a), 0, IMPACT3[2] + r * 0.75 * Math.sin(a)]; if (Math.hypot(p[0] - P60[0], p[2] - P60[2]) < 1.7 || Math.hypot(p[0] + 2.3, p[2]) < 1.15 || p[2] < -3.9 || (p[0] > -2.6 && p[0] < 2.2 && p[2] > -1.4 && p[2] < 1.2)) continue; const m = lance(p, [1.4 * Math.cos(a), 3.4 + 4.6 * alea(g + 3) * Math.exp(-r / 5), 1.2 * Math.sin(a)], w - 0.02 * r, s * 0.4 + 0.02); bx(L, m.p, [s * 1.3, s * 0.8, s], TONS[i % 4], "pierre", [m.r * 6 * (alea(g + 5) - 0.5), a, m.r * 5 * (alea(g + 6) - 0.5)], null, undefined, false); } }
  return L;
}

// ------------------------------------------------------------------ L'air, la poussière, les traces
export function effets60(L: ListeO, d: Donnees, T0: number, cam: Cam3): void {
  if (!v2(d)) return; const t = D(d), T = U(d, T0), dy = affaisse(d, T0), u = (x: number): number => T - x;
  if (T > t.choc3 && T < t.pose3 + 4) { for (let i = 0; i < 14; i++) { const g = 60 + i * 11, a = i * 0.45; bouffee(L, [IMPACT3[0] + 1.2 * Math.cos(a), 0, IMPACT3[2] + 1.0 * Math.sin(a)], u(t.choc3 + 0.01 * i), { n: 18, r: 2.4, dir: [2.6 * Math.cos(a), 1.3, 1.8 * Math.sin(a)], duree: 1.5, e: 0.16, g }); } for (let i = 0; i < 12; i++) bouffee(L, [-8.4 + 0.95 * i, dy, Z_P + 1.1], u(t.tombe + 0.03 * i), { n: 14, r: 1.2, dir: [0, 1.4, 0.8], duree: 1.3, e: 0.15, g: 300 + i * 7 }); for (let i = 0; i < 6; i++) pierres(L, [-8 + 1.9 * i, 4.6 + dy, Z_P + 0.3], u(t.tombe + 0.35 + 0.31 * i), { n: 5, v: 0.7, dir: [0, 0, 0.6], e: 0.12, g: 900 + i * 5, sol: 0 }); }
  const pres = (): void => { L.b = L.b.filter((x) => x.k !== "lum" || Math.hypot(x.m.elements[12] - cam.pos[0], x.m.elements[13] - cam.pos[1], x.m.elements[14] - cam.pos[2]) > 1.5); L.s = L.s.filter((x) => x.k !== "neige" || Math.hypot(x.m.elements[12] - cam.pos[0], x.m.elements[13] - cam.pos[1], x.m.elements[14] - cam.pos[2]) > 2.6); }; // jamais une boule de poussière collée à l'objectif
  if (!enDuel(d, T0)) { pres(); return; } const j = duel60(d, T0)!, N = (x: number): ActeurM => ninoD(d, x), S = pt(j.g60.sq.torse, [0, 0.5, 0]), nc = pt(j.nino.sq.torse, [0, 0.45, 0]);
  // ---- le carton : l'air tourne autour d'elle
  if (T0 > t.nomme - 0.3 && T0 < t.part) { const k = k01(T0, t.nomme - 0.3, t.nomme) * (1 - k01(T0, t.reprise + 0.1, t.reprise + 0.5)); for (let i = 0; i < 34; i++) { const g = i * 5, a = alea(g) * 2 * PI + (T0 < t.reprise ? 0.25 : 1) * T0 * (0.8 + alea(g + 1)), r = 1.7 + 1.5 * alea(g + 2), y = 0.3 + 4.2 * alea(g + 3), p: V3 = [P60[0] + r * Math.cos(a), y, P60[2] + r * Math.sin(a)]; L.b.push({ m: repere(p, [-Math.sin(a), 0.12, Math.cos(a)], Y, [0.5 + 0.9 * alea(g + 4), 0.02, 0.02]), c: i % 3 ? "#F4F8FF" : "#A9DDE8", k: "lum", lum: 0.9 * k, nom: false } as ListeO["b"][number]); } }
  // ---- une
  if (T > t.part && T < t.p1 + 0.05) { lignes(L, nc, [1, 0.05, -0.35], T0, { n: 26, r0: 0.5, r: 1.6, l: 2.2, v: 24, per: 9, k: k01(T, t.part, t.part + 0.15), garde: (p) => p[1] > 0.05 }); if (T < t.p1) trainee(L, N, T0, { n: 3, dt: 0.045 }); } bouffee(L, [-5.4, 0, 1.75], u(t.part), { n: 16, r: 1.3, duree: 0.8, e: 0.32, g: 11, dir: [-1.2, 0.3, 0.5] });
  if (T > t.p1 && T < t.p1 + 0.5) { anneau(L, add(DOS1, [0.1, 0, 0]), nor(sub(RAMPE, DOS1)), u(t.p1), { r: 1.5, d: 0.42, e: 0.09 }); } if (T > t.p1 + 0.08 && T < t.mur1) { lignes(L, nc, sub(RAMPE, DOS1), T0, { n: 34, r0: 0.5, r: 1.5, l: 2.6, v: 34, per: 9, k: 1 }); if (T > t.p1 + 0.16) trainee(L, N, T0, { n: 3, dt: 0.035 }); }
  if (T > t.rampe && T < t.rampe + 1) { bouffee(L, RAMPE, u(t.rampe), { n: 14, r: 1.1, duree: 0.6, e: 0.26, g: 33, dir: [1.4, 0.6, 0.4] }); } if (T > t.mur1 && T < t.mur1 + 1.6) { bouffee(L, add(MUR1, [0, -0.2, 0.1]), u(t.mur1), { n: 18, r: 1.5, duree: 1.1, e: 0.36, g: 45, dir: [0, 0.2, 0.9] }); anneau(L, MUR1, [0, 0, 1], u(t.mur1), { r: 2.0, d: 0.4, e: 0.1 }); gravats(L, MUR1, u(t.mur1), { n: 14, v: 2.2, dir: [0, 1.2, 2.2], e: 0.16, g: 51, sol: 0.3, reste: 1.6 }); }
  for (const [i, x] of [0, 0.42, 0.82, 1].entries()) bouffee(L, [mel(7.3, 4.5, x), ESC.h * mel(9, 4, x) + 0.05, ESC.z + 0.2], u(mel(t.marche, t.bas1, x)), { n: 9, r: 0.8, duree: 0.6, e: 0.24, g: 70 + i * 9 });
  // ---- deux : un poing, une main, à chaque fois un petit anneau d'air ; elle, rien ne bouge derrière
  bouffee(L, [4.4, ESC.h * 3, ESC.z + 0.2], u(t.saut2), { n: 14, r: 1.2, duree: 0.7, e: 0.3, g: 121 }); if (T > t.saut2 + 0.03 && T < t.a0) trainee(L, N, T0, { n: 3, dt: 0.04 }); for (const [a, b] of [[t.a1, t.b0], [t.b1, t.c0]]) if (T > a + 0.02 && T < b + 0.1) trainee(L, N, T0, { n: 4, dt: 0.03 });
  if (T > t.a0 && T < t.paume) for (const c of coups(d, T)) { const v = T - c.t; if (v > 0.2) continue; const n = nor(sub(nc, c.p)); anneau(L, c.p, n, v, { r: 0.75, d: 0.2, e: 0.05, nb: 20 }); if (v < 0.075) rayons(L, cam, c.p, { n: 11, g: c.i * 13, r: 0.05, l: 0.16, e: 0.011, lum: 1.25 }); }
  if (T > t.a0 && T < t.paume - 0.1) lignes(L, add(nc, [-0.4, 0, -0.1]), sub(S, nc), T0, { n: 16, r0: 0.45, r: 0.9, l: 1.1, v: 20, per: 4, k: 0.7 });
  if (T0 > t.paume && T < t.boum) { const k = k01(T0, t.paume, t.paume + 0.3); for (let i = 0; i < 20; i++) { const a = (i / 20) * 2 * PI, r = 0.95 - 0.55 * k; L.b.push({ m: repere(add(TORSE2, [0.02, r * Math.sin(a), r * Math.cos(a)]), [0, Math.cos(a), -Math.sin(a)], [1, 0, 0], [0.1, 0.02, 0.02]), c: "#EAF6FF", k: "lum", lum: 0.7 + 0.5 * k, nom: false } as ListeO["b"][number]); } } // l'air se resserre sur la paume, sans un bruit
  if (T > t.boum && T < t.boum + 0.9) { const v = u(t.boum), D1 = nor(sub(TROU, TORSE2)); for (const [i, r] of [2.6, 3.6, 2.2].entries()) anneau(L, add(TORSE2, D1, 0.5 + 1.2 * i), D1, v - 0.03 * i, { r, d: 0.5, e: 0.16 }); if (T < t.mur2) { lignes(L, nc, D1, T0, { n: 46, r0: 0.5, r: 1.8, l: 3.0, v: 46, per: 10, k: 1, garde: (p) => p[1] > 0.05 }); if (T > t.boum + 0.1) trainee(L, N, T0, { n: 3, dt: 0.03 }); } for (let i = 0; i < 4; i++) bouffee(L, [1.9 + 1.1 * i, 0, -0.8 - 0.55 * i], v - 0.03 * i, { n: 12, r: 0.9, duree: 0.6, e: 0.15, g: 140 + i * 7, dir: [0.8, 0.2, -0.3] }); }
  if (T > t.esc && T < t.esc + 3.2) { const v = u(t.esc); for (let i = 0; i < 6; i++) bouffee(L, [5.7 + 0.42 * i, 0.2 + 1.5 * alea(i * 9), -3.5], v - 0.02 * i, { n: 22, r: 1.7, dir: [0.5 * (i - 2.5), 0.5 * alea(i * 5) - 0.2, 2.4 * alea(i * 3)], duree: 0.9, e: 0.13, g: 160 + i * 9 }); anneau(L, [TROU[0], TROU[1], -3.4], [0, 0, 1], v, { r: 2.8, d: 0.45, e: 0.16 }); for (let i = 0; i < 4; i++) pierres(L, [5.6 + 0.6 * i, 2.0, -3.7], v - 0.7 - 0.36 * i, { n: 4, v: 0.5, dir: [0, 0, 0.8], e: 0.13, g: 260 + i * 5, sol: 0 }); }
  bouffee(L, [N3[0] + 0.3, 0, N3[2]], u(t.sol2), { n: 14, r: 1.2, duree: 0.9, e: 0.3, g: 210 });
  // ---- trois : tout dans un poing ; le mur se fend avec lui
  if (T > t.serre && T < t.p3) { const k = k01(T, t.serre + 0.1, t.fonce), po = pt(j.nino.sq.coudeD, [0, -0.45, 0.05]); if (T < t.fonce + 0.05) aspire(L, po, T0, k, { r: 3.6, g: 77, n: 44, pierres: 30, c: [N3[0], 0, N3[2]] }); lueurPoing(L, po, T0, k, 0.42); }
  if (T > t.fonce && T < t.p3) { lignes(L, nc, [-1, 0, 0.25], T0, { n: 40, r0: 0.5, r: 1.8, l: 2.8, v: 40, per: 10, k: 1, garde: (p) => p[1] > 0.05 }); if (T > t.fonce + 0.08) trainee(L, N, T0, { n: 3, dt: 0.035 }); } bouffee(L, [N3[0] + 0.3, 0, N3[2] - 0.1], u(t.fonce), { n: 22, r: 1.8, duree: 0.9, e: 0.4, g: 221, dir: [1.5, 0.5, -0.4] }); if (T > t.fonce && T < t.fonce + 1.4) for (let i = 0; i < 5; i++) gravats(L, [2.7 - 0.62 * i, 2.9, Z_P + 0.15], u(t.fonce + 0.08 + 0.055 * i), { n: 7, v: 1.6, dir: [-0.6, 1.4, 2.8], e: 0.17, g: 240 + i * 31, reste: 1.4 });
  if (T > t.p3 && T < t.p3 + 1.4) { const v = u(t.p3); anneau(L, [-0.4, 2.6, -0.55], [1, 0, 0], v, { r: 2.6, d: 0.4, e: 0.14 }); if (T < t.p3 + 0.3) lignes(L, [-4.5, 2.6, -0.7], [-1, 0, 0], T0, { n: 40, r0: 0.3, r: 1.9, l: 3.2, v: 60, per: 9, k: 1 - k01(T, t.p3 + 0.16, t.p3 + 0.3) }); for (let i = 0; i < 6; i++) { gravats(L, [-9.0, 0.6 + 1.5 * i, -0.75], v - 0.06 - 0.02 * i, { n: 9, v: 2.2, dir: [4.2, 1.4, 0], e: 0.3, g: 500 + i * 37, reste: 1.4 }); bouffee(L, [-8.8, 0.4 + 1.5 * i, -0.75], v - 0.05 - 0.02 * i, { n: 9, r: 1.0, dir: [2.0, 0.2, 0], duree: 1.1, e: 0.38, g: 560 + i * 9 }); } }
  if (T > t.lacher - 0.2 && T < t.choc3) trainee(L, N, T0, { n: 3, dt: 0.03 }); if (T > t.choc3) { const v = u(t.choc3), M = tr(null, [IMPACT3[0], 0.05, IMPACT3[2]], [-PI / 2, 0, 0]); if (T < t.pose3) etoile(L, M, 5.6, k01(T, t.choc3, t.choc3 + 0.07), 610, { n: 13, e: 0.17, dans: (p) => p[2] > -4.6 && Math.hypot(p[0] - P60[0], p[2] - P60[2]) > 1.45 }); anneau(L, [IMPACT3[0], 0.35, IMPACT3[2]], Y, v, { r: 6.5, d: 0.55, e: 0.3 }); anneau(L, [IMPACT3[0], 0.9, IMPACT3[2]], Y, v - 0.06, { r: 4.2, d: 0.45, e: 0.18 }); }
  pres();
}
/** Une image d'impact, tous les tons à l'envers : la paume ; le sol. */
export function silhouettes60(L: ListeO, d: Donnees, T: number, cam: Cam3): void {
  const i = flash(d, T); if (!i) return; const t = D(d), n = Math.floor((T - [t.boum, t.choc3][i - 1]) * 30 + 0.5), c: V3 = i === 1 ? TORSE2 : [IMPACT3[0], 0.4, IMPACT3[2]]; silhouette(L, silenceD(d, T), T, n ? "#CFE9F2" : "#FFFFFF", 1.0); silhouette(L, ninoD(d, T), T, "#9CCBFF", 1.0); rayons(L, cam, c, { g: 7 * n + i * 31, n: 56, r: i === 1 ? 0.5 : 0.62, l: 1.9, e: 0.03 });
  if (i === 2) for (let k = 0; k < 11; k++) { const a = k * 0.57 + 0.2; bx(L, [c[0] + 3.4 * Math.cos(a), 0, c[2] + 3.4 * Math.sin(a)], [5.4, 0.05, 0.13], "#FFFFFF", "lum", [0, -a, 0], null, 1.1, false); }
}
/** Les deux niveaux : le sien ne tremble jamais ; celui de Nino est tout de travers. */
export function chiffres60(L: ListeO, d: Donnees, T: number, cam: Cam3): void {
  const j = duel60(d, T); if (!j) return; const t = D(d), u = U(d, T), R = (x: number, a: number, D0: number) => (u > x && u < x + D0 ? a * (1 - (u - x) / D0) : 0), vol = (u > t.p1 && u < t.mur1 + 0.1) || (u > t.boum && u < t.mur2 + 0.1) || (u > t.fonce && u < t.choc3) || (u > t.saut2 && u < t.a0), hd = (a: ActeurM): V3 => pt(a.sq.tete, [0, 0.4, 0]), h = vol ? hd(ninoD(d, T - 0.06)) : hd(j.nino);
  const b = R(t.p1, 0.4, 0.8) + R(t.mur1, 0.7, 1.4) + R(t.boum, 0.8, 0.7) + R(t.mur2, 0.8, 1.6) + R(t.choc3, 0.9, 2.2), sol = u > t.sol2 && u < t.debout ? 1 - k01(u, t.genou, t.debout) : 0, cache = (u > t.mur2 && u < t.sort2 - 0.1) ? 0 : 1;
  if (cache) chiffre(L, [h[0] + 0.05 * b * Math.sin(T * 61), h[1] + 0.68 + 0.05 * b * Math.sin(T * 53) + 0.012 * sol * Math.sin(T * 37), h[2]], 41, T, cam, { id: "nino", taille: 0.616, pen: 0.5 * b * Math.sin(T * 47) + 0.22 * sol + 0.18 * (u > t.pose3 ? 1 : 0) });
  chiffre(L, j.g60, 60, T, cam, { dy: 0.16 });
}

// ------------------------------------------------------------------ La lumière et la poussière
const NOIR: Eclairage = { ...HEURE.nuit, ciel: { ...HEURE.nuit.ciel, zen: "#0B1638", mil: "#0B1638", hor: "#0B1638", nuages: 0, nuit: 0, halo: 0, disque: 0 } };
export function lumiere60(d: Donnees, T0: number, base: Eclairage): Eclairage {
  if (!v2(d)) return base; const t = D(d), T = U(d, T0), dy = affaisse(d, T0); if (flash(d, T0)) return NOIR; if (T0 < t.deb) return base;
  const c = Math.round(12 * [t.rampe, t.boum, t.esc, t.p3, t.choc3].reduce((m, x) => (T > x ? Math.max(m, Math.exp(-(T - x) / 0.25)) : m), 0)) / 12, ch = k01(T, t.serre + 0.1, t.fonce) * (1 - k01(T, t.p3, t.p3 + 0.1)), f = T > t.choc3 ? 0.35 + 0.65 * k01(T0, t.choc3 + 0.2, t.fin - 0.3) * (Math.sin(T0 * 9) * Math.exp(-(T - t.choc3) / 0.8) * 0.4 + 1) : 1, sil = T0 > t.nomme - 0.2 && T0 < t.reprise + 0.3 ? k01(T0, t.nomme - 0.2, t.nomme) * (1 - k01(T0, t.reprise, t.reprise + 0.3)) : 0;
  return { ...base, hemi: [base.hemi[0], base.hemi[1], (base.hemi[2] as number) * mel(mel(1, 0.72, ch), 0.8, sil)] as Eclairage["hemi"], soleil: { ...base.soleil!, i: (base.soleil!.i as number) * mel(1, 0.75, ch) }, lampes: [...base.lampes!.map((l) => ({ ...l, p: [l.p[0], l.p[1] + dy, l.p[2]] as V3, i: l.i * mel(1, 0.5, ch) * f })), { p: T > t.p3 ? ([-1.5, 3.0, 0.8] as V3) : T > t.esc ? ([N3[0] - 0.4, 1.8, N3[2] + 0.6] as V3) : ([2.4, 2.4, 0.4] as V3), c: "#CFE4FF", i: 30 * c + 34 * ch + 10 * sil, dd: 12 }] };
}
/** Un peu de poussière après l'escalier ; beaucoup après la chute du palier : elle se couche pendant que le téléphone sonne. */
export function brume60(d: Donnees, T: number, base: [string, number, number]): [string, number, number] {
  if (!v2(d)) return base; const t = D(d), u = U(d, T), a = T > t.choc3 + 0.1 ? k01(T, t.choc3 + 0.1, t.choc3 + 0.35) * (1 - k01(T, t.pose3 + 0.5, t.pose3 + 3.6)) : 0, b = u > t.esc ? 0.55 * (1 - k01(T, t.esc + 0.4, t.esc + 2.4)) : 0, k = Math.max(a, b); if (k < 0.01) return base; return ["#AEB7D2", mel(base[1], 2.5, Math.sqrt(k)), mel(base[2], 21, k ** 0.35)];
}
void CORNICHE; void SOMBRE;

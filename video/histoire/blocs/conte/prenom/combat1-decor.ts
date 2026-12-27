/** LE DERNIER PRÉNOM — épisode 1, le premier combat : ce qui casse, l'eau, la lumière, les chiffres. PUR, fonctions de T (secondes de l'essai). */
import { nuance } from "../atelier/decors";
import { bx, cy, liste, pq, sp, tube, type ListeO } from "../atelier/dessin";
import type { Eclairage, Lampe } from "../atelier/Scene";
import { personnage, type ActeurM } from "../atelier/persos";
import { PI, alea, borne, k01, lisse, mel, pt, tr, type V3 } from "../fleurs/poses";
import { add, anneau, av, choc, entre, etoile, gravats, lance, lignes, rayons, repere, silhouette, sillons, sub, trainee } from "../niveau99/combat";
import { ou } from "../niveau99/persos";
import { B, EM, F12, FINM, I, M0, OURLET, PE, S, Tp, U, X0, braises, cible, elma, fige, mael, minuit, pasMur, presents, tCourse, tinte, vol, xMael, xb } from "./combat1";
import { contour, miroir } from "./encre";
import { BLEU_PRENOM, ORANGE_PRENOM, etincelles, lueur, mot, prenom, versCam, type Cam3, type EtatL } from "./neon";
import { chapeau, surTete } from "./persos";
import { CYAN, HORLOGE, JAUNE, LAVERIE, NUIT, ROSE, TRAM, VIOLET, horloge, laverie, pluie, tram } from "./rue";

const EAU = "#BFE0FF", TONS = ["#56689E", "#43528A", "#7384B8"], VERRE = ["#D8F1FF", "#A9DCFF", "#FFFFFF"];
// ------------------------------------------------------------------ Le chapeau, l'horloge
const HAUT_CH = 6.3;
/** Le chapeau : il saute, puis il descend tout seul pendant que plus rien ne bouge. */
export function poseChapeau(T: number): { p: V3; r: V3 } {
  const u = U(T), a = minuit(I.upper + 0.001), d = pt(a.sq.tete, [0, 0.9, 0]); if (u < I.upper + 0.75) { const k = av(u, I.upper, I.upper + 0.75, "arrive"); return { p: [mel(d[0], 3.1, k), mel(d[1], HAUT_CH, k), mel(d[2], -0.4, k)], r: [2.2 * k, 1.5 * k, 3.4 * k] }; }
  const k = borne((T - I.upper - 0.75) / (I.chapeau - I.upper - 0.75)), q = Math.sin(k * 11) * (1 - k * 0.6); return { p: [3.1 + 0.55 * k + 0.5 * q, mel(HAUT_CH, 0.09, k ** 1.15), mel(-0.4, 1.5, k)], r: [mel(2.2, 2 * PI, Math.min(1, k * 1.4)) + 0.22 * q * (1 - k), 1.5 + k, mel(3.4, 2 * PI, Math.min(1, k * 1.4)) - 0.35 * q * (1 - k)] };
}
/** L'enseigne-horloge : elle avance d'une minute par… cloche, et tombe après la douzième. */
export const T_CHUTE = B[11] + 0.42, T_SOL = T_CHUTE + 0.92;
function laHorloge(L: ListeO, T: number): void { let n = 0; for (const t of B) if (T > t) n++; const h = 11 + (47 + n + (n === 12 ? 1 : 0)) / 60, v = T - T_CHUTE; if (v <= 0) { const s = T > B[11] ? 0.05 * Math.sin((T - B[11]) * 45) : 0; horloge(L, h, s ? { d: [0, s, 0], r: [s, 0, 0] } : {}); return; } const k = Math.min(1, v / (T_SOL - T_CHUTE)), y = -(HORLOGE[1] - 3.15) * k * k, w = Math.max(0, T - T_SOL), r = w > 0 ? 0.32 * (1 - Math.exp(-w * 3)) + 0.05 * Math.sin(w * 16) * Math.exp(-w * 3) : 0; horloge(L, h, { d: [-1.3 * k, y + (w > 0 ? 0.16 * Math.abs(Math.sin(w * 11)) * Math.exp(-w * 5) : 0), -2.5 * k], r: [-r, 0.4 * k, 0.24 * k + 0.1 * r], lum: w > 0 ? (w < 1 && Math.floor(w * 14) % 3 === 0 ? 0.35 : 1.0) : 1.3 }); }

// ------------------------------------------------------------------ Ce qui casse
/** Morceaux de vitre : lancés, puis couchés au sol. */
function vitre(L: ListeO, x: number, t0: number, T: number, dir: number, g: number, n = 46, z0 = -4.4, z1 = 2.4): void { const u = T - t0; if (u <= 0) return; for (let i = 0; i < n; i++) { const q = g + i * 5, p: V3 = [x, 0.5 + 4 * alea(q), mel(z0, z1, alea(q + 1))], m = lance(p, [dir * (4 + 15 * alea(q + 2)), 1 + 3.4 * alea(q + 3), 5 * (alea(q + 4) - 0.5)], u, 0.03, 16), e = 0.12 + 0.42 * alea(q + 6) ** 2; if (Math.abs(m.p[0] - x) > 26) continue; const vole = m.p[1] > 0.06, r: V3 = vole ? [m.r * 7 * alea(q), m.r * 5, m.r * 8 * alea(q + 1)] : [0, i, 0]; bx(L, m.p, vole ? [e, e * 1.3, 0.02] : [e, 0.02, e * 1.3], VERRE[i % 3], i % 3 ? "lisse" : "lum", r, null, i % 3 ? undefined : 0.9, false); } }
/** La lessive : elle déborde des machines crevées, suit la glissade et fait un tas là où il s'arrête. */
function mousse(L: ListeO, T: number): void {
  const u = T - I.v2; if (u <= 0) return; const B1 = (p: V3, r: number, i: number) => { if (r > 0.04) L.s.push({ m: tr(null, [p[0], Math.max(0.3 * r, p[1]), p[2]], undefined, [r, r * 0.86, r]), c: i % 9 === 0 ? "#D9EEFF" : "#F6FAFF", k: "lisse", nom: false } as ListeO["s"][number]); };
  for (let i = 0; i < 70; i++) { const q = i * 7 + 11, t = u - 0.35 * alea(q); if (t <= 0) continue; const k = 1 - Math.exp(-t * 2.6), x = LAVERIE.x0 - 1 + (LAVERIE.x1 - LAVERIE.x0 + 1) * alea(q + 1), z = LAVERIE.z0 + 1.6 + (3.2 + 4.2 * alea(q + 2)) * k; B1([x, 0.12 + 1.1 * Math.sin(PI * Math.min(1, t * 1.6)) * alea(q + 3), z], (0.5 + 1.1 * alea(q + 4)) * k, i); }
  for (let i = 0; i < 64; i++) { const q = i * 5 + 501, x = mel(LAVERIE.x0 - 0.5, S[0] + 0.5, i / 63), t = u - 0.28 - 0.95 * (i / 63); if (t <= 0) continue; const k = 1 - Math.exp(-t * 5); B1([x + 0.6 * (alea(q) - 0.5), 0.1, -1 + (alea(q + 1) - 0.5) * (0.6 + 2.2 * k)], (0.22 + 0.5 * alea(q + 2)) * k, i); }
  const s = T - I.sol; if (s > 0) for (let i = 0; i < 84; i++) { const q = i * 9 + 901, k = 1 - Math.exp(-Math.max(0, s - 0.5 * alea(q)) * 3), a = 2 * PI * alea(q + 1), r = 0.7 + 2.5 * Math.sqrt(alea(q + 2)); B1([S[0] + 0.7 + r * Math.cos(a) * k * 1.25, 0.1 + 0.4 * k * Math.max(0, 1 - Math.abs(r - 1.7)), -1 + r * Math.sin(a) * k], (0.18 + 0.44 * alea(q + 4)) * k, i); }
  if (s > 0.3 && T < 19) for (let i = 0; i < 22; i++) { const v = (T * 0.32 + alea(i * 3)) % 1, e = 0.07 + 0.14 * alea(i * 5); sp(L, [S[0] + 0.6 + 5 * (alea(i * 7) - 0.5) + 0.2 * Math.sin(T * 2 + i), 0.4 + 3.4 * v, -1 + 4 * (alea(i * 11) - 0.5)], [e, e, e], i % 2 ? "#BFF0FF" : "#FFC8EA", "verre"); }
}
/** La rue ouverte : une tranchée noire, les pavés redressés de chaque côté, un cran à chaque cloche. */
function tranchee(L: ListeO, T: number): void {
  const u = U(T); for (let i = 0; i < 12; i++) {
    const v = u - B[i]; if (v <= 0) break; const g = 77 + i * 131, xa = xb(i) - 0.5, l = i === 11 ? 5.2 : DXR, k = av(v, 0, i === 11 ? 0.55 : 0.28, "arrive"), W = 1.15 + 0.13 * i;
    bx(L, [xa + (l * k) / 2, 0.012 + 0.0006 * i, -1], [l * k + 0.1, 0.024, W], "#070B24", "sans", undefined, null, undefined, false); bx(L, [xa + (l * k) / 2, 0.03, -1], [l * k, 0.02, 0.16], "#6A3AE8", "lum", undefined, null, 0.5 + 0.5 * Math.exp(-v * 3), false);
    for (let j = 0; j < 7; j++) for (const s of [-1, 1]) { const q = g + j * 11 + s * 3, x = xa + ((j + 0.5) / 7) * l, t = v - 0.045 * j; if (t <= 0) continue; const p = 1 - Math.exp(-t * 16), h = 0.42 + 0.36 * alea(q) + 0.03 * i, z = -1 + s * (W / 2 + 0.1 + 0.16 * alea(q + 1)); bx(L, [x, 0.3 * h * p, z], [(l / 7) * (0.86 + 0.3 * alea(q + 2)), 0.16, h * 1.5], TONS[Math.floor(alea(q + 3) * 3)], "beton", [-s * (0.45 + 0.5 * alea(q + 4)) * p * -1, 0.5 * (alea(q + 5) - 0.5), 0.2 * (alea(q + 6) - 0.5)], null, undefined, false); }
    etoile(L, tr(null, [xa + 0.6, 0.02, -1], [-PI / 2, 0, 0]), 2.3 + 0.24 * i, borne(v / 0.08), g, { n: 9, e: 0.1 });
    gravats(L, [xb(i), 0.4, -1], v, { n: 16 + i, v: 4.5, dir: [2.6, i === 10 ? 2.6 : 4.6 + 0.2 * i, 0.4], e: 0.3, g, reste: 30, tons: TONS });
    // les fenêtres d'en face éclatent
    if (i > 1) for (let j = 0; j < 12; j++) { const q = g + 700 + j * 7, p: V3 = [xb(i) + 5 * (alea(q) - 0.5), 6.4 + 2.7 * Math.floor(alea(q + 1) * 2) + alea(q + 2), -10.8], m = lance(p, [2 * (alea(q + 3) - 0.5), 1.2, 2.4 + 3.5 * alea(q + 4)], v - 0.05, 0.03, 15), e = 0.1 + 0.24 * alea(q + 5); if (v > 0.05) bx(L, m.p, [e, 0.03, e * 1.4], VERRE[j % 3], j % 2 ? "lisse" : "lum", [m.r * 6, j, m.r * 4], null, j % 2 ? undefined : 0.8, false); }
  }
}
const DXR = 3.35;
/** Ce qui pèse : la laverie, le tram, l'horloge, la rue ouverte, le chapeau. */
export function matiere(T: number): ListeO {
  const L = liste(), u = U(T); laverie(L, u > I.v3 ? 2 : u > I.v2 ? 1 : 0, T < I.v2 ? T : I.v2); tram(L, u > I.tram ? 1 : 0); vitre(L, LAVERIE.x1, I.v2, T, -1, 31); vitre(L, LAVERIE.x0, I.v3, T, -1, 331); vitre(L, TRAM.x1, I.tram - 0.03, T, -1, 631, 26, -4.6, 1.2); vitre(L, TRAM.x0, I.tram + 0.05, T, -1, 931, 30, -4.6, 1.2);
  if (T > I.vol) mousse(L, T); if (T > B[0]) { tranchee(L, T); laHorloge(L, T); const v = T - T_SOL; if (v > 0) { etoile(L, tr(null, [HORLOGE[0] - 1.3, 0.025, HORLOGE[2] - 2.5], [-PI / 2, 0, 0]), 3.6, borne(v / 0.08), 911, { n: 11, e: 0.12 }); gravats(L, [HORLOGE[0] - 1.3, 0.3, HORLOGE[2] - 2.5], v, { n: 34, v: 5, dir: [0, 4.6, 1.4], e: 0.3, g: 5000, reste: 30, tons: ["#FFE9C2", "#FFB84A", ...TONS] }); } } else horloge(L, 23.78);
  // les pas sur la façade
  for (let i = 0; i < 7; i++) { const k = (i + 0.4) / 7, t = I.mur + k * (I.quitte - I.mur), v = u - t; if (v <= 0) break; const p = pasMur(k); etoile(L, tr(null, [p[0], p[1] + 0.55, -10.98]), 0.6, borne(v / 0.05), 60 + i * 5, { n: 6, e: 0.06 }); if (T < 21.4) gravats(L, [p[0], p[1], -10.4], v, { n: 6, v: 1.6, dir: [-1.5, 1.0, 1.6], e: 0.16, g: 7000 + i * 40, reste: 2, tons: TONS }); }
  // le bas du manteau, tendu entre son poing et Minuit
  if (T > 41.62) { const k = k01(T, 41.62, 41.8), a = add(OURLET, [0.02, 0.0, 0]), b: V3 = [FINM[0] - 0.35, 0.95, FINM[2] + 0.72], n = 5, P = (u: number): V3 => add(entre(a, b, u), [0, -0.1 * Math.sin(PI * u), 0]); for (let i = 0; i < n; i++) { const p = P(i / n), q = P((i + 1) / n), d = sub(q, p), l = Math.hypot(...d) * 1.15 * k, h = 0.13 + 0.085 * i; for (const [dy, e, z, c] of [[0, h, 0.05, "#1B1730"], [-h / 2, 0.045, 0.07, "#7A3CF0"]] as const) L.b.push({ m: repere(add(entre(p, q, 0.5), [0, dy, 0]), d, [0, 1, 0], [l, e, z]), c, k: "tissu", nom: false } as ListeO["b"][number]); } }
  // le sol sous le premier appui, la marque de l'uppercut
  for (const [x, t, r] of [[-0.9, I.c1, 1.7], [0.2, I.upper, 2.2], [X0, I.repose, 1.5]] as const) if (u > t) etoile(L, tr(null, [x, 0.016, -1], [-PI / 2, 0, 0]), r, borne((u - t) / 0.07), 21 + Math.round(t), { n: 9, e: 0.07 });
  if (T >= I.upper) { const c = poseChapeau(T); if (T < 32) { chapeau(L, tr(null, c.p, c.r, 1.36)); } } return L;
}

// ------------------------------------------------------------------ L'eau
export const goutte = (L: ListeO, p: V3, v: V3, e: number, k = 1): void => { const l = Math.hypot(...v); L.b.push({ m: repere(p, v, Math.abs(v[1]) > 0.9 * l ? [1, 0, 0] : [0, 1, 0], [e * (1 + 0.14 * l), e, e]), c: EAU, k: "lum", lum: Math.round(8 * 0.85 * k) / 8, nom: false } as ListeO["b"][number]); };
/** L'eau s'ouvre de chaque côté du sprint. */
function sillage(L: ListeO, u: number): void { for (let j = 0; j < 36; j++) { const x = -14.6 + 0.39 * j, v = u - tCourse(x); if (v < 0 || v > 0.62) continue; const f = 0.4 + 0.6 * (j / 36); for (const s of [-1, 1]) { const h = 1.5 * f * Math.sin((PI * v) / 0.62), z = -1 + s * (0.42 + 1.5 * v * f + 0.2 * h); if (h > 0.05) bx(L, [x, h / 2, z], [0.44, h, 0.06], EAU, "verre", [s * 0.42, 0, 0]); for (let i = 0; i < 4; i++) { const q = j * 9 + i * 3 + s, vv: V3 = [2.2 * alea(q), 3.6 * f * (0.5 + 0.8 * alea(q + 1)) - 11 * v, s * (1.6 + 2.6 * alea(q + 2))], p: V3 = [x + 2.2 * alea(q) * v, 0.05 + 3.6 * f * (0.5 + 0.8 * alea(q + 1)) * v - 5.5 * v * v, -1 + s * 0.4 + vv[2] * v]; if (p[1] > 0.02) goutte(L, p, vv, 0.05 + 0.05 * alea(q + 4)); } } } }
/** L'onde qui vide les flaques : un mur d'eau en cercle, le sol sec derrière. */
export function onde(L: ListeO, cam: Cam3, u: number, c: V3, R0: number, D: number, h0: number, g: number): void { if (u <= 0 || u > D) return; const k = u / D, R = R0 * (1 - (1 - k) ** 2.2), n = 46; for (let i = 0; i < n; i++) { const a = (i / n) * 2 * PI, h = h0 * (1 - k) ** 0.8 * (0.6 + 0.7 * alea(g + i)) * Math.min(1, k * 8), p: V3 = [c[0] + R * Math.cos(a), h / 2, c[2] + R * Math.sin(a)]; if (p[2] < -10.4 || Math.hypot(p[0] - cam.pos[0], p[2] - cam.pos[2]) < 4.5) continue; bx(L, p, [(2.1 * PI * R) / n, h, 0.07], EAU, "verre", [0, PI / 2 - a, 0]); bx(L, [p[0], h, p[2]], [(1.6 * PI * R) / n, 0.05, 0.07], "#EAF6FF", "lum", [0, PI / 2 - a, 0], null, Math.round(8 * (1 - k)) / 8, false); if (i % 2) goutte(L, [p[0] * 1, h + 0.5 * alea(g + i * 3), p[2]], [6 * Math.cos(a), 3 - 6 * k, 6 * Math.sin(a)], 0.07 * (1 - k * 0.6), 1 - k); } }
export const eclabousse = (L: ListeO, c: V3, u: number, n: number, v: number, g: number): void => { if (u <= 0 || u > 0.7) return; for (let i = 0; i < n; i++) { const a = 2 * PI * alea(g + i * 3), h = v * (0.5 + 0.8 * alea(g + i * 5)), r = v * 0.5 * (0.3 + alea(g + i * 7)), p: V3 = [c[0] + r * Math.cos(a) * u, c[1] + h * u - 7 * u * u, c[2] + r * Math.sin(a) * u]; if (p[1] > 0) goutte(L, p, [r * Math.cos(a), h - 14 * u, r * Math.sin(a)], 0.05 + 0.05 * alea(g + i)); } };

// ------------------------------------------------------------------ Les prénoms
/** L'état des lettres de Maël : le L pend après la pichenette, il le remet d'un coup de paume ; tout grésille pendant les Douze Coups. */
export function lettres(T: number): (i: number) => EtatL {
  const pend = T > I.vol && T < I.lettre ? 1 : 0, v = T - I.lettre, coups = B.filter((t) => T > t).length;
  return (i) => { const g = Math.floor(T * 20) * 7 + i * 13; let k = 1; if (T > I.vol && T < I.lettre) k = i === 3 ? 0.55 + 0.45 * (alea(g) > 0.4 ? 1 : 0) : alea(g) > 0.12 ? 0.9 : 0.4; for (const t of B) if (T > t && T < t + 0.22) k *= alea(g + 1) > 0.5 ? 1 : 0.15; if (coups === 12) k *= i === 2 ? (alea(g + 3) > 0.7 ? 0.7 : 0.12) : alea(g + 2) > 0.08 ? 0.85 : 0.4;
    if (i === 3 && pend) return { k, r: [0, 0, 0.62 + 0.2 * Math.sin(T * 5.2)], pivot: "haut", d: [0.12, -0.16, 0] }; if (i === 3 && v >= 0 && v < 0.5) return { k: 1.4, d: [0, 0.35 * Math.exp(-v * 9) * Math.cos(v * 26), 0], r: [0, 0, -0.3 * Math.exp(-v * 9) * Math.sin(v * 26)] }; return { k, r: coups === 12 && i === 2 ? [0, 0, 0.1] : undefined }; };
}
/** L'ouverture : les quatre lettres d'Elma arrachées, avalées par le gant, une médaille de plus. */
function vol4(L: ListeO, T: number, cam: Cam3): void { if (T > I.hap + 0.3) return; const m = ou(minuit(T), "mainD"), c = add(m, [0, 0.35, 0.1]); [..."ELMA"].forEach((l, i) => { const k = av(T, 0.05 + 0.24 * i, 0.52 + 0.24 * i, "part"), a: V3 = [PE[0] - 0.75 + 0.5 * i, 2.25 + 0.06 * Math.sin(T * 6 + i), PE[2] + 0.3], p = entre(a, c, k), v = versCam(p, cam.pos, 0.9), t = 0.56 + 0.3 * k * (1 - k) * 4 - 0.2 * k ** 3; if (k < 0.995) { p[1] += 0.6 * Math.sin(PI * k); mot(L, tr(null, p, [v[0], v[1], 0.4 * Math.sin(T * 9 + i) + 2.4 * k], t, "YXZ"), l, { c: BLEU_PRENOM, ep: 0.14, lum: 1.7, fond: true, halo: 0.8 }); for (let j = 1; j < 5; j++) { const q = entre(a, c, Math.max(0, k - 0.07 * j)); if (k > 0.05) sp(L, q, [0.1 / j, 0.1 / j, 0.1 / j], BLEU_PRENOM, "lum", undefined, null, 1.6); } } }); const f = T - I.hap + 0.25; if (f > 0) { anneau(L, c, sub(cam.pos, c), f, { r: 1.2, d: 0.4, e: 0.07, c: "#9FD2FF" }); lueur(L, c, cam.pos, 1.6, 1.0 * Math.exp(-f * 5), BLEU_PRENOM); } else lueur(L, c, cam.pos, 1.1, 0.5, BLEU_PRENOM); }

// ------------------------------------------------------------------ L'image
const NOIR = "#050818";
/** Une image d'impact : deux silhouettes sur un fond franc. Deux images, aux trois plus gros chocs. */
export function flash(T: number): number { for (const [i, t] of [I.c1, I.upper, B[11]].entries()) if (T > t - 0.001 && T < t + 0.066) return i + 1; return 0; }
function impact(L: ListeO, T: number, cam: Cam3, n: number): void { const f: V3 = sub(cam.look, cam.pos), l = Math.hypot(...f), d: V3 = [f[0] / l, f[1] / l, f[2] / l], c = add(cam.pos, d, Math.hypot(...sub(ou(minuit(T), "torse"), cam.pos)) + 3.4), M = repere(c, [-d[2], 0, d[0]], [0, 1, 0], [90, 60, 0.1]); L.b.push({ m: M, c: n === 1 ? "#FF6A14" : n === 2 ? "#FFD21E" : "#5A22C8", k: "lum", lum: 1, nom: false } as ListeO["b"][number]); bx(L, [cam.look[0], 0.05, -1], [60, 0.02, 24], n === 1 ? "#E04E00" : n === 2 ? "#F0B400" : "#43129C", "lum", undefined, null, 1, false); const a = mael(T), b = minuit(T); silhouette(L, a, T, n === 3 ? "#FFE3C0" : "#FFFFFF", 1.2); silhouette(L, b, T, NOIR, 1); rayons(L, cam, n === 1 ? [0.75, 1.98, -0.9] : n === 2 ? pt(b.sq.tete, [0, 0.1, 0.4]) : [xb(11) - 0.4, 1.3, -1], { n: 56, g: n * 100, r: 0.42, l: 1.6, e: 0.03, c: n === 3 ? "#D9C4FF" : "#FFFFFF" }); }
const CHOCS: Array<[number, () => V3, number, string]> = [[I.c1, () => [0.62, 1.98, -0.92], 1.5, "#FFB050"], [I.upper, () => pt(minuit(I.upper + 0.001).sq.tete, [0, 0.0, 0.42]), 2.4, "#FFC060"], ...F12.map((t, i): [number, () => V3, number, string] => [t, () => cible(i), 0.85, "#FFB050"]), ...B.map((t, i): [number, () => V3, number, string] => [t, () => [xb(i) - 0.45, i === 11 ? 1.3 : 1.72, -1], 1.7 + 0.1 * i, "#B48CFF"])];
/** Où se dresse chaque chiffre (x depuis Maël, y, z, taille) : derrière les deux corps, entier dans le cadre du plan. */
const P5: [number, number, number, number] = [2.4, 5.4, -7.6, 4.2], P8: [number, number, number, number] = [-4.2, 5.0, -7.0, 3.6], PLACE: Array<[number, number, number, number]> = [[2.3, 5.3, -7.6, 4.4], [-7, 4.9, -9.2, 4.2], [2.7, 5.0, -7.8, 4.2], [2.4, 4.9, -7.8, 4.0], P5, P5, P5, P8, P8, P8, P8, [2.3, 5.8, -8.6, 5.2]];
/** Les chiffres : énormes, un par cloche. */
function chiffres(L: ListeO, T: number, cam: Cam3): void { for (let i = 0; i < 12; i++) { const v = T - B[i], D = i === 11 ? 1.0 : Math.min(1.0, (B[i + 1] - B[i]) * 0.96); if (v < 0 || v > D) continue; const k = 1 - av(v, D * 0.72, D), e = 1 + 0.5 * Math.exp(-v * 16), [qx, qy, qz, qt] = PLACE[Math.min(i, 11)], t = qt * e, p: V3 = [xb(i) + qx, qy, qz], ry = Math.atan2(cam.pos[0] - p[0], cam.pos[2] - p[2]); if (k > 0.03) { mot(L, tr(null, p, [0, borne(ry, -1.3, 1.3), -0.08], t), String(i + 1), { c: i === 11 ? "#FFE9C2" : "#C9A8FF", lum: 1.9 * k, ep: 0.17, fond: true, halo: 0.9 * k }); } } }

/** Tout ce qui ne pèse rien : contours, reflets, prénoms, pluie, eau, chocs. */
export function effets(T: number, cam: Cam3): ListeO {
  const L = liste(), u = U(T), f = flash(T); if (f) { impact(L, T, cam, f); return L; }
  const P = presents(T), C = liste(); for (const a of P) personnage(C, a, T); contour(L, C, cam); miroir(L, C);
  const m = P[1], N = P[0]; prenom(L, m, "MAËL", T, cam, { c: ORANGE_PRENOM, dy: T > I.pich && T < I.pousse ? 0.35 : surTete("mael"), etat: lettres(T), k: T > I.pich - 0.05 && T < I.sol ? 0 : 1 }); if (T < 1.4) vol4(L, T, cam);
  // la pluie
  const q = fige(T); pluie(L, Tp(T), cam, { n: 620, l: mel(0.95, 0.17, q), k: mel(0.95, 1.5, q), vent: [-0.14, 0, 0.05], v: 24 });
  // l'eau
  if (T > I.court && T < I.c1 + 0.4) sillage(L, Math.min(u, I.c1)); const o = T - I.c1 - 0.28; onde(L, cam, o, [0.2, 0, -1], 15, 1.0, 1.15, 5); const sec = T > I.c1 + 0.28 && T < 12 ? 14.5 * (1 - (1 - borne(o)) ** 2.2) * (1 - k01(T, 7.4, 11.5)) : 0; if (sec > 0.3) cy(L, [0.2, 0.004, -1], [2 * sec, 0.008, 2 * sec * 0.66], "#1C2A66", "beton", undefined, null, undefined, false);
  onde(L, cam, u - I.repose, [X0, 0, -1], 4, 0.5, 0.5, 9); if (T > I.chapeau) { const c = poseChapeau(I.chapeau).p; onde(L, cam, T - I.chapeau, [c[0], 0, c[2]], 2.2, 0.55, 0.22, 13); eclabousse(L, c, T - I.chapeau, 14, 1.9, 17); }
  for (let i = 0; i < 12; i++) { const v = u - B[i], p: V3 = [xb(i), 0, -1]; if (v > 0 && v < 1.2) { onde(L, cam, v, p, 6 + 0.35 * i, 0.6, i > 6 ? 0.45 : 0.9, 40 + i); eclabousse(L, [p[0], 0.1, p[2]], v, 22, 6, 300 + i * 90); } }
  if (T > I.sol) { eclabousse(L, [-50.6, 0, -1.3], u - I.sol, 26, 5, 7100); eclabousse(L, [-55.4, 0, -1], u - 14.78, 20, 3.6, 7200); }
  // les traces
  if (T > I.court + 0.5 && T < I.c1 - 0.05) { trainee(L, mael, T, { n: 3, dt: 0.05, c: "#FF9A50" }); lignes(L, ou(m, "torse"), [1, 0.02, 0], T, { n: 34, r0: 0.9, r: 2.4, v: 30, k: k01(T, I.court + 0.5, I.court + 1), l: 2.6 }); }
  if (T > I.b0 && T < F12[11] + 0.02) trainee(L, mael, T, { n: 2, dt: 0.05, c: "#FF9A50" }); if (T > I.vol && T < I.sol) { trainee(L, (t) => (t > I.vol ? mael(t) : null), T, { n: 3, dt: 0.035, c: "#FF9A50" }); lignes(L, ou(m, "torse"), [-1, 0, 0], T, { n: 46, r0: 0.9, r: 2.8, v: 60, k: 1, l: 4.2 }); }
  if (T > I.mur && T < I.upper) { trainee(L, mael, T, { n: 3, dt: 0.05, c: "#FF9A50" }); lignes(L, ou(m, "torse"), T < I.quitte ? [1, 0, 0] : [0.3, -1, 0.9], T, { n: 26, r0: 0.8, r: 1.9, v: 26, k: 0.8, l: 2.2 }); } if (T > B[3] && T < 33) trainee(L, minuit, T, { n: 2, dt: 0.05, c: "#8E55FF" });
  // les chocs
  for (const [t, p, r, c] of CHOCS) { const v = T - t; if (v < 0 || v > 0.75) continue; const x = p(), gros = r > 1.2; if (v < 0.1) rayons(L, cam, x, { n: gros ? (T > B[0] ? 24 : 34) : 16, g: Math.round(t * 30), r: gros ? (T > B[0] ? 0.34 : 0.2) : 0.07, l: gros ? 0.7 : 0.26, e: gros ? 0.016 : 0.008, c: "#FFFFFF", lum: 1.4 }); lueur(L, x, cam.pos, r * 1.9, 1.2 * Math.exp(-v * 9), c); if (u > t) anneau(L, x, gros ? sub(cam.pos, x) : [M0[0] - x[0], 0, M0[2] - x[2]], u - t, { r: r * 2.0, d: 0.45, e: gros ? 0.12 : 0.05, c }); if (gros && v < 0.5) etincelles(L, x, u, t, c, 22, 2.4); else etincelles(L, x, u, t, EAU, 9, 1.5); }
  if (T > B[0]) chiffres(L, T, cam); if (T > I.lettre && T < I.lettre + 0.6) { const h = ou(m, "mainD"); etincelles(L, add(h, [0, 0.3, 0]), T, I.lettre, "#FFD27A", 22, 1.6); lueur(L, add(h, [0, 0.3, 0]), cam.pos, 1.5, Math.exp(-(T - I.lettre) * 7), "#FF9A40"); }
  // les braises : fumée orange autour de ses bras quand elles sont pleines
  const b = braises(T); if (b > 0.5) for (const [c, k] of [[m.sq.coudeD, 1], [m.sq.coudeG, 0.75]] as const) { const p = pt(c, [0, -0.16, 0]); lueur(L, p, cam.pos, 0.9 + 0.12 * b, 0.1 * b * k * (0.8 + 0.2 * Math.sin(T * 9)), "#FF7A1E"); if (b > 3) for (let i = 0; i < 5; i++) { const v = (Tp(T) * 0.9 + alea(i * 7)) % 1; sp(L, add(p, [0.3 * (alea(i * 3) - 0.5), 0.15 + 1.1 * v, 0.3 * (alea(i * 5) - 0.5)]), [0.045 * (1 - v), 0.045 * (1 - v), 0.045 * (1 - v)], "#FFB050", "lum", undefined, null, 1.6); } }
  const ti = tinte(T); if (ti > 0.02) { const p = pt(N.sq.torse, [0.3, 0.59, 0.42]); lueur(L, p, cam.pos, 0.9, 1.1 * ti, "#FFFFFF"); for (let i = 0; i < 4; i++) { const a = (i * PI) / 2 + PI / 4, v = versCam(p, cam.pos); bx(L, [Math.cos(a) * 0.24, Math.sin(a) * 0.24, 0.12], [0.3 * ti, 0.02, 0.02], "#FFFFFF", "lum", [0, 0, a], tr(null, p, [v[0], v[1], 0], 1, "YXZ"), 1.8, false); } }
  if (T > 23.95 && T < 24.9) { const h = N.sq.tete; for (const s of [-1, 1]) lueur(L, pt(h, [s * 0.17, 0.42, 0.5]), cam.pos, 0.34, 0.45 * k01(T, 24.0, 24.4), VIOLET); }
  if (u > B[0] && u < 33) sillons(L, [xMael(u) - 1.6, 0.02, -1], [xMael(u), 0.02, -1], 1, 5, { ecart: 0.3 }); void vol; void elma; void lisse; void nuance; void tube; void pq; void EM; return L;
}
/** Secousses de caméra. */
export function tremble(T: number): V3 { let r: V3 = choc(T, I.c1 + 0.0, 0.34, 0.5); const p = (x: V3) => { r = add(r, x); }; for (const t of F12) p(choc(T, t, 0.06, 0.12)); p(choc(T, F12[11], 0.22, 0.35)); p(choc(T, I.vol, 0.4, 0.3)); p(choc(T, I.v2, 0.4, 0.3)); p(choc(T, I.v3, 0.4, 0.3)); p(choc(T, I.tram, 0.4, 0.35)); p(choc(T, I.sol, 0.35, 0.35)); p(choc(T, I.lettre, 0.14, 0.3)); p(choc(T, I.upper, 0.5, 0.6)); p(choc(T, I.repose, 0.2, 0.3)); B.forEach((t, i) => p(choc(T, t, 0.3 + 0.02 * i, 0.4))); p(choc(T, B[11], 0.5, 0.7)); p(choc(T, T_SOL, 0.45, 0.6)); return r; }
/** Six lampes qui suivent l'action : deux contre-jours de couleur, une douce de face, l'éclair des chocs. */
export function lumieres(T: number): Eclairage {
  const x = T < I.yeux ? 2 : T < I.c1 ? mael(T).p[0] : T < I.vol ? 0.8 : T < I.rue ? ou(mael(T), "torse")[0] : T < I.quitte ? ou(mael(T), "torse")[0] : T < B[0] ? 2.6 : T < 40 ? xMael(T) : 48.5, l: Lampe[] = [{ p: [x - 5, 4.6, -6.4], c: ROSE, i: 120, dd: 20 }, { p: [x + 5, 5.0, -6.2], c: CYAN, i: 120, dd: 20 }, { p: [x + (T < 13 ? -1.2 : 0), 3.7, 5.2], c: "#F2EEFF", i: T < 13 ? 88 : 62, dd: 17 }];
  if (T > I.v2 - 0.4 && T < 20) l.push({ p: [-28, 4.4, -1], c: "#EAF6FF", i: 60, dd: 16 }); let e = 0, p: V3 = [x, 2, 1], c = "#FFB050"; for (const [t, q, r, col] of CHOCS) if (T >= t && T < t + 0.4) { const k = r * 34 * Math.exp(-(T - t) * 8); if (k > e) { e = k; p = add(q(), [0, 0.2, 1.4]); c = col; } } if (e > 1) l.push({ p, c, i: Math.round(e), dd: 14 }); const b = braises(T); if (b > 0.5) { const m = ou(mael(T), "torse"); l.push({ p: [m[0], m[1] + 0.2, m[2] + 1.1], c: "#FF8A30", i: 1.1 * b, dd: 6 }); }
  return { ...NUIT, soleil: { ...NUIT.soleil, dir: [0.3, 0.75, 0.8], c: "#E2E6FF", i: 2.5 }, hemi: ["#B0BEFF", "#3E4396", 1.15], lampes: l.slice(0, 6) }; void JAUNE;
}
export type { ActeurM };

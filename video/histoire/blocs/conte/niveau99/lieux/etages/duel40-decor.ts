/**
 * NIVEAU 99 (version 2) — RAFALE : la galerie qui se casse (cent cadres, l'horloge, le banc, le parquet), les traces, l'air, la lumière, les images d'impact, les deux chiffres. PUR, fonctions de T.
 * Rien ne revient : `casse40` est lu jusqu'à la fin de l'étage. Un cadre ne se casse que quand quelqu'un passe devant : `quand(d)[i]`.
 */
import type { Eclairage } from "../../../atelier/Scene";
import { nuance } from "../../../atelier/decors";
import { bx, cy, liste, sp, type ListeO } from "../../../atelier/dessin";
import type { ActeurM } from "../../../atelier/persos";
import { PI, alea, k01, mel, pt, tr, type V3 } from "../../../fleurs/poses";
import { add, anneau, av, cratere, entre, etoile, gravats, lance, lignes, lueurPoing, madrier, nor, rayons, repere, silhouette, sillons, sub, trainee } from "../../combat";
import { HEURE, chiffre, type Cam3, type Donnees } from "../../commun";
import { v2 } from "../../temps";
import { bouffee as bouffeeB } from "../bako/objets";
import { CENT, Z_G, vide } from "./decor";
import { D4, MUR, NF, NP, R1, REB, SOLP, STOP, U4, X, coups4, duel40, eclats, enDuel4, flash4, goutte, ninoD4, rafaleD, route, surRoute, tete4 } from "./duel40";

const Y: V3 = [0, 1, 0], BOIS = "#8A6A4C", BLEU = "#DCEBFF", CREME = "#EFE4D2";
const bouffee: typeof bouffeeB = (L, p, u, o = {}) => { const e = o.e ?? 0.34; bouffeeB(L, p, u, e > 0.2 ? { ...o, e: e * 0.5, n: Math.round((o.n ?? 14) * 1.7) } : o); };

// ------------------------------------------------------------------ Les cent cadres
const TB = new WeakMap<object, number[]>();
/** L'instant où chaque cadre éclate (Infinity : il tient jusqu'au bout). */
export function quand(d: Donnees): number[] {
  let c = TB.get(d); if (c) return c; const t = D4(d);
  c = CENT.map(([x, y], i) => { const j = 0.03 * alea(i * 3), A: number[] = [Infinity], pres = (a: number, b: number, r: number): boolean => Math.hypot(x - a, y - b) < r;
    if (x < -5.9 && y < 3) A.push(t.mur + 0.015 + j); // Nino contre le mur
    if (x > -6 && x < 4.4 && y > 4.5 && y < 7.6) A.push(mel(t.run0, t.run1, (x + 6.0) / 10.6) + 0.02 + j + (y < 5.5 || y > 7 ? 0.03 : 0)); // ils courent sur le mur : une ligne, puis l'autre
    if (pres(-9.2, 5.4, 1.5)) A.push(mel(t.x[0], t.x[1], 0.47) + j); if (pres(-8.2, 7.2, 1.2)) A.push(mel(t.x[1], t.x[2], 0.47) + j);
    if (y > 7.6 && Math.abs(x) < 3.4) A.push(t.x[9] + 0.07 + Math.abs(x) / 26 + j); // poing contre poing
    if (x < -4.7 && x > -7 && y > 3 && y < 4.6) A.push(t.goutte + 0.1 + j); // le souffle du coup dans la goutte
    if (pres(1.39, 2.66, 0.2)) A.push(t.cadre); // celui qui a penché
    if (x > 8.2) A.push(t.casse + 0.1 + 0.055 * Math.floor(20 * alea(i * 7))); // les éclats de la pierre
    return Math.min(...A); });
  TB.set(d, c); return c;
}
/** Où un débris a le droit de finir : jamais sur le chemin du miroir, ni là où l'on se bat encore. */
const libre = (p: V3): boolean => !(p[0] > -4.2 && p[0] < 3.0 && p[2] > -4.7 && p[2] < 2.4);
type Eclat = { p: V3; v: V3; l: number; w: number; c: string; a: number; t: number; plat: boolean };
const ECL = new WeakMap<object, Eclat[]>();
function eclatsCadres(d: Donnees): Eclat[] {
  let R = ECL.get(d); if (R) return R; R = []; const Q = quand(d), t = D4(d);
  CENT.forEach(([x, y], i) => { const t0 = Q[i]; if (t0 === Infinity) return; const l = 0.74 + 0.16 * alea(i * 7), h = 0.84 + 0.18 * alea(i * 11), g = i * 13, bois = ["#7E6A5A", "#A28C74", "#D3CDC0", "#5F6B80", "#8C7A66"][Math.floor(alea(g) * 5)], fond = ["#B7C7D4", "#C8D0CE", "#C3C2D2", "#BCCBC6"][Math.floor(alea(g + 11) * 4)], ligne = t0 > t.run0 - 0.01 && t0 < t.run1 + 0.1;
    for (let j = 0; j < 7; j++) { const q = g * 7 + j * 11, plat = j > 3, o: V3 = j === 0 ? [0, h / 2, 0] : j === 1 ? [0, -h / 2, 0] : j === 2 ? [-l / 2, 0, 0] : j === 3 ? [l / 2, 0, 0] : [0.22 * (j - 5), 0.2 * (alea(q) - 0.5), 0], p: V3 = [x + o[0], y + o[1], Z_G + 0.14], v: V3 = [(ligne ? 3.4 : 0) + 3.6 * (alea(q + 1) - 0.5) + 3 * o[0], 1.2 + 2.6 * alea(q + 2) + 2 * o[1], 2.0 + 4.2 * alea(q + 3)]; if (!libre(lance(p, v, 9, 0.05).p)) v[2] = 0.15 + 0.35 * alea(q + 4); R!.push({ p, v, l: plat ? 0.42 : j < 2 ? l : h, w: plat ? 0.34 : 0.085, c: plat ? nuance(fond, 1.04) : bois, a: q, t: t0, plat }); } });
  ECL.set(d, R); return R;
}
function cadres(L: ListeO, d: Donnees, T: number, T0: number): void {
  const Q = quand(d), t = D4(d);
  CENT.forEach(([x, y], i) => { if (T >= Q[i]) return; let s = 0; for (const c of [t.mur, ...t.x, t.goutte]) if (T > c) s += Math.exp(-(T - c) / 0.5) * Math.sin((T - c) * 21 + i); const touche = Math.abs(x - 1.39) < 0.1 && Math.abs(y - 2.66) < 0.1, pen = touche ? 0.13 * k01(T, t.touche, t.touche + 0.3) + 0.5 * av(T, t.lache + 0.06, t.lache + 0.3, "part") : 0; const px = x + 0.07 * (alea(i * 3) - 0.5), py = y + 0.07 * (alea(i * 5) - 0.5), w = 0.74 + 0.16 * alea(i * 7), h = 0.84 + 0.18 * alea(i * 11), M = tr(null, [px - (touche ? w / 2 : 0), py + h / 2, Z_G], [0, 0, 0.05 * s - pen]); vide(L, touche ? w / 2 : 0, -h / 2, w, h, i * 13, M); });
  for (const e of eclatsCadres(d)) { const u = T - e.t; if (u <= 0) continue; const m = lance(e.p, e.v, u, 0.05), r = m.r, k = Math.max(0, 1 - Math.max(0, u - r) * 3); if (e.plat) bx(L, m.p, [e.l, 0.03, e.w], e.c, "papier", [r * 8 * (alea(e.a) - 0.5) * k, e.a, r * 7 * (alea(e.a + 1) - 0.5) * k], null, undefined, false); else { const a = r * (4 + 7 * alea(e.a)) * (alea(e.a + 2) > 0.5 ? 1 : -1) + e.a, x: V3 = nor([Math.cos(a), 0.9 * Math.sin(a) * k + 0.02, Math.sin(a * 0.7)]); madrier(L, add(m.p, x, -e.l / 2), add(m.p, x, e.l / 2), e.w, e.c); } }
  void T0;
}

// ------------------------------------------------------------------ L'horloge, le banc, le parquet
function horloge(L: ListeO, t: ReturnType<typeof D4>, T: number): void {
  const c = T - t.pend, M = tr(null, [8.25, 0, Z_G + 0.42], [0, 0, c > 0 ? -0.07 * (1 - Math.exp(-c / 0.1)) + 0.05 * Math.exp(-c / 0.35) * Math.sin(c * 19) : 0]), b = (p: V3, s: V3, k: string, f: Parameters<typeof bx>[4] = "bois", r?: V3): void => bx(L, p, s, k, f, r, M, undefined, false);
  b([0, 1.9, 0], [0.96, 3.8, 0.6], "#6A5546"); b([0, 3.98, 0], [1.14, 0.26, 0.76], "#5A473A"); cy(L, [0, 3.2, 0.32], [0.74, 0.05, 0.74], "#F1EDE0", "lisse", [PI / 2, 0, 0], M, undefined, false); b([0, 3.33, 0.36], [0.045, 0.28, 0.02], "#27303C", "mat"); b([0.08, 3.2, 0.36], [0.18, 0.045, 0.02], "#27303C", "mat"); b([0, 1.75, 0.31], [0.6, 1.9, 0.04], "#2F2A2A", "mat");
  const a = c < 0 ? 0.42 * Math.sin((T * 2 * PI) / 1.3) : 0; if (c < 0) { const S = tr(M, [0, 2.6, 0.36], [0, 0, a]); bx(L, [0, -0.7, 0], [0.05, 1.4, 0.03], "#B9C2CC", "metal", undefined, S, undefined, false); cy(L, [0, -1.4, 0.01], [0.32, 0.05, 0.32], "#B9C2CC", "metal", [PI / 2, 0, 0], S, undefined, false); return; }
  etoile(L, tr(M, [0, 1.75, 0.335]), 0.62, k01(c, 0, 0.06), 77, { n: 8, e: 0.07 }); const P: V3 = [8.25, 1.7, Z_G + 0.85]; for (let i = 0; i < 9; i++) { const m = lance(P, [3.4 * (alea(i * 3) - 0.62), 1.4 + 3 * alea(i * 5), 1.4 + 2.8 * alea(i * 7)], c, 0.05), k = Math.max(0, 1 - Math.max(0, c - m.r) * 3); if (i === 0) cy(L, m.p, [0.32, 0.05, 0.32], "#B9C2CC", "metal", [m.r * 9 * k, 0, m.r * 5 * k], null, undefined, false); else bx(L, m.p, [i % 2 ? 0.05 : 0.3, i % 2 ? 0.5 : 0.05, 0.05], i % 2 ? "#B9C2CC" : "#6A5546", i % 2 ? "metal" : "bois", [m.r * 8 * k + (i % 2 ? PI / 2 : 0), i, 0], null, undefined, false); }
}
function banc(L: ListeO, t: ReturnType<typeof D4>, T: number): void {
  const c = T - t.banc; if (c < 0) { bx(L, [-6.6, 0.44, -4.5], [2.4, 0.14, 0.5], BOIS, "bois", undefined, null, undefined, "banc"); for (const s of [-1, 1]) bx(L, [-6.6 + s * 0.95, 0.2, -4.5], [0.16, 0.4, 0.42], nuance(BOIS, 0.85), "bois", undefined, null, undefined, "banc"); return; }
  for (let i = 0; i < 9; i++) { const l = i < 4 ? 1.15 : 0.42, m = lance([-6.6 + 0.5 * (i - 4) * 0.5, 0.5, -4.4], [2.6 * (alea(i * 3) - 0.7), 2.2 + 3 * alea(i * 5), 2.4 * (alea(i * 7) - 0.25)], c, 0.08), k = Math.max(0, 1 - Math.max(0, c - m.r) * 3), a = m.r * 8 * (alea(i) - 0.5) + i, x: V3 = nor([Math.cos(a), Math.sin(m.r * 7 + i) * k + 0.02, Math.sin(a)]); madrier(L, add(m.p, x, -l / 2), add(m.p, x, l / 2), i < 4 ? 0.13 : 0.1, i % 2 ? BOIS : nuance(BOIS, 0.85)); }
}
/** Le plâtre où Nino s'est écrasé ; le parquet où le poing est tombé. */
function trous(L: ListeO, t: ReturnType<typeof D4>, T: number): void {
  if (T > t.mur) cratere(L, tr(null, [MUR[0], MUR[1] + 0.25, Z_G + 0.01]), 0.92, k01(T, t.mur, t.mur + 0.07), 130, "#B9C8D8"); if (T > t.a0) sillons(L, [NP[0] - 0.1, 0.03, NP[2]], [-5.75, 0.03, -1.4], av(T, t.a0, t.a1, "lin"), 40, { ecart: 0.16 });
  if (T > t.goutte) { const c = T - t.goutte, S: V3 = [SOLP[0], 0.02, SOLP[2]]; etoile(L, tr(null, S, [-PI / 2, 0, 0]), 2.5, k01(c, 0, 0.07), 330, { n: 12, e: 0.12 }); for (let i = 0; i < 13; i++) { const a = (i / 13) * 2 * PI, r = 0.42 + 0.26 * alea(i * 3), h = 0.13 * (1 - Math.exp(-c / 0.05)); bx(L, [S[0] + r * Math.cos(a), h * (0.5 + 0.6 * alea(i)), S[2] + r * Math.sin(a)], [0.62 + 0.3 * alea(i * 5), 0.05, 0.17], i % 2 ? "#B39B84" : "#9A836D", "bois", [0, -a, 0.42 + 0.2 * alea(i * 7)], null, undefined, false); } for (const [q, k] of [[0.62, "#5B4C40"], [0.4, "#3B3230"]] as const) cy(L, [S[0], 0.03, S[2]], [q, 0.03, q], k, "sans", undefined, null, undefined, false);
    for (let i = 0; i < 12; i++) { const m = lance([S[0], 0.15, S[2]], [(alea(i * 3) - 0.5) * 7, 3.5 + 4 * alea(i * 5), (alea(i * 7) - 0.75) * 4.5], c, 0.04); if (c > 2.6 || (c > 0.9 && !libre(m.p))) continue; const x: V3 = nor([Math.cos(m.r * 9 + i), Math.sin(m.r * 9 + i), 0.3]); madrier(L, add(m.p, x, -0.17), add(m.p, x, 0.17), 0.07, i % 2 ? "#B39B84" : "#9A836D"); } }
}
/** Tout ce qui se casse dans la galerie, et qui reste cassé. */
export function casse40(d: Donnees, T0: number): ListeO { const L = liste(); if (!v2(d)) return L; const t = D4(d), T = U4(d, T0); cadres(L, d, T, T0); horloge(L, t, T); banc(L, t, T); trous(L, t, T); return L; }

// ------------------------------------------------------------------ Les traces
/** Un ruban de lumière derrière lui, sur la route qu'il vient de faire : bleu pour Nino, clair comme du cuir usé pour Rafale. */
function trace(L: ListeO, d: Donnees, T: number, qui: 0 | 1): void {
  const N = route(d)[qui], D = 0.36, n = 26, larg = qui ? 0.16 : 0.24; let q: V3 | null = null;
  for (let i = 0; i <= n; i++) { const x = T - D * (1 - i / n), p = x < N[0].t ? null : add(surRoute(d, x, qui).p, [0, 0.15, 0]); if (p && q && Math.hypot(...sub(p, q)) > 0.02) { const u = i / n, a = q, l = Math.hypot(...sub(p, a)), dir = nor(sub(p, a)); for (const [k, o] of [[1, 0], [0.4, 0.3], [0.4, -0.28], [0.22, 0.52]] as const) L.b.push({ m: repere(add(entre(a, p, 0.5), Y, o * u), dir, Math.abs(dir[1]) > 0.9 ? [1, 0, 0] : Y, [l * 1.05, larg * k * u ** 0.8 + 0.008, larg * k * u ** 0.8 + 0.008]), c: k === 1 ? (qui ? BLEU : CREME) : qui ? "#9CCBFF" : "#C79F78", k: "lum", lum: Math.round((0.25 + 0.95 * u * u) * 8) / 8, nom: false } as ListeO["b"][number]); } q = p; }
}

// ------------------------------------------------------------------ L'air, la poussière
export function effets40(L: ListeO, d: Donnees, T0: number, cam: Cam3): void {
  if (!v2(d)) return; const t = D4(d), T = U4(d, T0), u = (x: number): number => T - x;
  for (const [i, q] of quand(d).entries()) if (T > q && T < q + 0.75 && i % 2 === 0) bouffee(L, [CENT[i][0], CENT[i][1] - 0.2, Z_G + 0.3], T - q, { n: 5, r: 0.6, dir: [0, 0.1, 0.8], duree: 0.7, e: 0.1, g: i * 7 });
  const net = (): void => { const loin = (x: { m: { elements: number[] } }): number => Math.hypot(x.m.elements[12] - cam.pos[0], x.m.elements[13] - cam.pos[1], x.m.elements[14] - cam.pos[2]); L.b = L.b.filter((x) => x.k !== "lum" || loin(x as never) > 1.3); L.s = L.s.filter((x) => x.k !== "neige" || loin(x as never) > 2.4); };
  if (!enDuel4(d, T0)) { // après : le miroir claque sur le sol, le poing s'arrête dessus
    const s = t.fin + 0.36; if (T0 > s && T0 < s + 0.6) anneau(L, [-0.05, 2.1, 0.75], [0.717, 0, 0.697], T0 - s, { r: 1.9, d: 0.35, e: 0.05 }); net(); return; }
  const A = (x: number): ActeurM => rafaleD(d, x), N = (x: number): ActeurM => ninoD4(d, x), a = A(T0), ca = pt(a.sq.torse, [0, 0.5, 0]);
  // ---- il est partout à la fois : son image reste là où il n'est plus
  const vite = (T < t.nomme - 0.02) || (T > t.reprise && T < t.a0 + 0.02) || (T > t.cherche - 0.13 && T < t.cherche + 0.16) || (T > t.repart && T < t.repart + 0.26) || (T > t.part2 && T < t.stop + 0.05) || (T > t.pierre + 0.18 && T < t.casse + 0.1) || (T > t.charge && T < t.arrive + 0.1); if (vite) trainee(L, A, T0, { n: T < t.nomme ? 4 : 3, dt: T < t.nomme ? 0.075 : 0.04 });
  if (T < t.nomme - 0.1 || (T > t.reprise && T < t.pend + 0.2)) for (const x of [...Array.from({ length: 7 }, (_, i) => t.deb + 0.18 + 0.4 * i), t.mouche, t.rideau, t.pend]) { const v = T - x; if (v < 0 || v > 0.22) continue; const f: V3 = [Math.sin(a.ry), 0, Math.cos(a.ry)]; anneau(L, add(add(a.p, f, 1.75), Y, 2.7), f, v, { r: 0.9, d: 0.22, e: 0.05, nb: 22 }); }
  if (T0 > t.nomme - 0.2 && T0 < t.reprise + 0.1) { const k = k01(T0, t.nomme - 0.16, t.nomme); for (let i = 0; i < 46; i++) { const g = i * 5, y = 0.15 + 4.2 * alea(g + 1), z = -2.6 + 5.2 * alea(g + 2), s = ((alea(g + 3) * 14 + (T0 < t.nomme ? 30 : 5) * T0) % 14) - 7; L.b.push({ m: repere([0.6 + s, y, z], [1, 0.02, -0.4], Y, [1 + 2.4 * alea(g + 4), 0.022, 0.022]), c: i % 3 ? "#F4F8FF" : "#D9B48E", k: "lum", lum: 0.85 * k, nom: false } as ListeO["b"][number]); } }
  if (T > t.pend && T < t.pend + 0.8) { bouffee(L, [8.25, 1.8, Z_G + 0.9], u(t.pend), { n: 14, r: 0.8, duree: 0.7, e: 0.24, g: 12, dir: [0, 0.2, 0.9] }); anneau(L, [8.25, 1.75, Z_G + 0.8], [0, 0, 1], u(t.pend), { r: 1.5, d: 0.3, e: 0.08 }); }
  // ---- la première charge
  bouffee(L, [7.35, 0, -3.5], u(t.part), { n: 18, r: 1.4, duree: 0.7, e: 0.3, g: 31, dir: [1.2, 0.4, 0] }); if (T > t.part && T < t.a0 + 0.05) lignes(L, [1.4, 1.7, -1.9], [-1, 0, 0.2], T0, { n: 44, r0: 0.4, r: 2.0, l: 3.2, v: 52, per: 13, k: 1, garde: (p) => p[1] > 0.05 });
  if (T > t.a0 && T < t.ventre) { for (const c of coups4(d, T)) { const v = T - c.t; if (v > 0.2) continue; anneau(L, c.p, [1, 0, 0.1], v, { r: 0.85, d: 0.2, e: 0.06, nb: 20 }); if (v < 0.07) rayons(L, cam, c.p, { n: 12, g: c.i * 13, r: 0.06, l: 0.2, e: 0.012, lum: 1.25 }); } lignes(L, add(ca, [-0.9, 0, 0]), [-1, 0, 0], T0, { n: 18, r0: 0.5, r: 1.1, l: 1.4, v: 26, per: 5, k: 0.75, garde: (p) => p[1] > 0.05 }); for (let i = 0; i < 4; i++) bouffee(L, [-4.9 - 0.25 * i, 0, -1.25], u(t.a0 + 0.25 * i), { n: 8, r: 0.8, duree: 0.6, e: 0.22, g: 50 + i * 9, dir: [-0.5, 0.2, 0.2] }); }
  if (T > t.a1 + 0.06 && T < t.ventre) lueurPoing(L, pt(a.sq.coudeD, [0, -0.45, 0.05]), T0, k01(T, t.a1 + 0.06, t.ventre - 0.05) * 0.8, 0.4);
  if (T > t.ventre && T < t.ventre + 0.7) { const D1 = nor(sub(MUR, [-5.7, 1.2, -1.4])); for (const [i, r] of [2.4, 3.3, 2.0].entries()) anneau(L, add([-5.7, 1.2, -1.4], D1, 0.4 + 1.1 * i), D1, u(t.ventre) - 0.03 * i, { r, d: 0.45, e: 0.14 }); if (T < t.mur) { lignes(L, pt(N(T0).sq.torse, [0, 0.4, 0]), D1, T0, { n: 40, r0: 0.4, r: 1.6, l: 2.8, v: 44, per: 9, k: 1, garde: (p) => p[1] > 0.05 }); if (T > t.ventre + 0.05) trainee(L, N, T0, { n: 3, dt: 0.03 }); } }
  if (T > t.mur && T < t.mur + 1.5) { bouffee(L, add(MUR, [0, -0.1, 0.2]), u(t.mur), { n: 22, r: 1.7, duree: 1.1, e: 0.34, g: 71, dir: [0, 0.2, 1.1] }); anneau(L, MUR, [0, 0, 1], u(t.mur), { r: 2.4, d: 0.4, e: 0.12 }); gravats(L, MUR, u(t.mur), { n: 16, v: 2.4, dir: [0, 1.4, 2.4], e: 0.15, g: 81, tons: ["#B9C8D8", "#93A9BF", "#E4EBF1"], reste: 1.5 }); }
  // ---- dix croisements : deux traces, une étoile, un anneau
  if (T > t.saute && T < t.x[9] + 0.3) {
    if (T < t.x[9] + 0.08) { trace(L, d, T, 0); trace(L, d, T, 1); } bouffee(L, [-7.2, 0.3, -4.8], u(t.saute), { n: 16, r: 1.3, duree: 0.7, e: 0.28, g: 91 });
    t.x.forEach((x, i) => { const v = T - x, gros = i === 6 || i === 9; if (v < 0 || v > 0.45) return; const n = nor(sub(surRoute(d, x, 0).p, surRoute(d, x, 1).p)); anneau(L, X[i], n, v, { r: gros ? 4.6 : 2.6, d: 0.42, e: gros ? 0.18 : 0.1 }); if (v < 0.09 && i !== 6) rayons(L, cam, X[i], { n: 20, g: i * 17 + Math.floor(v * 30), r: 0.07, l: 0.42, e: 0.013, lum: 1.25 }); });
    for (const [i, r] of REB.entries()) if (r) { const x = i === 3 ? t.run0 : mel(t.x[i - 1] + 0.05, t.x[i], 0.45); for (const [q, w] of r.entries()) { const v = T - x; if (v < 0 || v > 0.6) continue; bouffee(L, add(w[0], w[1], -0.6), v, { n: 9, r: 0.9, duree: 0.55, e: 0.2, g: 200 + i * 20 + q * 9, dir: w[1] }); anneau(L, add(w[0], w[1], -0.5), w[1], v, { r: 1.2, d: 0.28, e: 0.07 }); } }
    if (T > t.run0 && T < t.run1) lignes(L, [surRoute(d, T, 0).p[0], 6.3, -3.4], [1, 0, 0], T0, { n: 40, r0: 1.1, r: 2.0, l: 3.0, v: -40, per: 12, k: 1, garde: (p) => p[2] > -5.4 });
    if (T0 > t.x[6] - 0.02 && T < t.x[6] + 0.1) for (let i = 0; i < 30; i++) { const g = i * 7, an = alea(g) * 2 * PI, r = 1.5 + 1.8 * alea(g + 1), n: V3 = [Math.cos(an) * 1.3, Math.sin(an), 0.1]; L.b.push({ m: repere(add(X[6], n, r), n, [0, 0, 1], [0.4 + alea(g + 2), 0.02, 0.02]), c: i % 2 ? "#F4F8FF" : "#9CCBFF", k: "lum", lum: 1.05, nom: false } as ListeO["b"][number]); }
  }
  if (T > t.x[9] && T < t.sol + 0.1) { if (T > t.x[9] + 0.05) { trainee(L, N, T0, { n: 3, dt: 0.03 }); trainee(L, A, T0, { n: 2, dt: 0.04 }); } for (const [i, r] of [6.5, 4.5].entries()) anneau(L, X[9], i ? [1, 0.2, 0] : [0.2, 1, 0.1], u(t.x[9] + 0.05 * i), { r, d: 0.5, e: 0.2 }); }
  for (let i = 0; i < 4; i++) bouffee(L, [mel(NF[0] + 1.6, NF[0] + 0.3, i / 3), 0, mel(NF[2] + 0.6, NF[2] + 0.1, i / 3)], u(mel(t.sol, t.pose, i / 4)), { n: 10, r: 0.9, duree: 0.7, e: 0.24, g: 400 + i * 9, dir: [-0.6, 0.3, 0] }); bouffee(L, [5.6, 0, -2.2], u(t.sol4), { n: 16, r: 1.5, duree: 0.8, e: 0.28, g: 450 });
  // ---- la mouche posée ; un bout de papier qui tombe, lui, n'a aucune chance
  { const p0: V3 = [3.3, 5.6, -3.7], p = (x: number): V3 => [p0[0] - 0.55 + 0.25 * Math.sin(x * 5), mel(5.4, 2.9, k01(x, t.pose + 0.1, t.papier)), -3.55 + 0.1 * Math.cos(x * 4)]; if (T > t.pose + 0.1 && T < t.papier) bx(L, p(T), [0.34, 0.015, 0.26], "#E8E6DC", "papier", [0.5 * Math.sin(T * 6), T * 2, 0.4 * Math.cos(T * 5)], null, undefined, false); else if (T >= t.papier && T < t.papier + 1.2) { const v = u(t.papier), q = p(t.papier); anneau(L, q, [-0.8, 0, -0.5], v, { r: 1.1, d: 0.25, e: 0.06 }); for (let i = 0; i < 16; i++) { const m = lance(q, [6 * (alea(i) - 0.6), 3 * (alea(i * 3) - 0.3), 4 * (alea(i * 5) - 0.5)], v, 0.02, 5); bx(L, m.p, [0.07, 0.01, 0.06], "#E8E6DC", "papier", [i + v * 9, i, v * 7], null, undefined, false); } } }
  bouffee(L, [6.4, 0, -2.6], u(t.part2), { n: 20, r: 1.6, duree: 0.8, e: 0.3, g: 500, dir: [1.4, 0.4, 0] }); if (T > t.part2 && T < t.stop) lignes(L, add(ca, [-1.2, 0, 0]), [-1, 0, -0.05], T0, { n: 50, r0: 0.5, r: 2.0, l: 3.2, v: 46, per: 12, k: 1, garde: (p) => p[1] > 0.05 });
  // ---- le poing arrêté : tout le vent du coup passe, lui non
  if (T > t.stop && T < t.stop + 0.7) { const v = u(t.stop); for (const [i, r] of [2.4, 3.4, 1.8].entries()) anneau(L, add(STOP, [-0.5 - 1.0 * i, 0, 0]), [-1, 0, 0], v - 0.035 * i, { r, d: 0.5, e: 0.11 }); lignes(L, add(STOP, [-1.6, 0, 0]), [-1, 0, 0], T0, { n: 46, r0: 0.35, r: 1.7, l: 2.4, v: 40, per: 8, k: 1 - k01(v, 0.25, 0.6), garde: (p) => p[1] > 0.05 }); } bouffee(L, [NF[0] - 0.4, 0, NF[2]], u(t.stop), { n: 18, r: 1.4, duree: 0.9, e: 0.22, g: 520, dir: [-1.8, 0.2, 0] });
  { const g = goutte(d, T); if (g) { const s = 0.05 * g.k * (1 + 0.5 * g.e); sp(L, g.p, [s * 1.7, s * (2 + 0.9 * g.e), s * 1.7], "#CFEBFF", "lisse", undefined, null); sp(L, add(g.p, [-s * 0.4, s * 0.6, s * 0.7]), [s * 0.5, s * 0.6, s * 0.4], "#FFFFFF", "lum", undefined, null, 1.2); } }
  if (T > t.goutte && T < t.goutte + 1.4) { const v = u(t.goutte), S: V3 = [SOLP[0], 0.1, SOLP[2]]; for (let i = 0; i < 22; i++) { const m = lance([NF[0] + 0.36, 0.72, NF[2] + 0.1], [5 * (alea(i) - 0.5), 1 + 3 * alea(i * 3), 5 * (alea(i * 5) - 0.4)], v, 0.02, 9); if (v < 0.6) sp(L, m.p, [0.03, 0.03, 0.03], "#DDF1FF", "lum", undefined, null, 1.0); } anneau(L, add(S, [0, 0.2, 0]), Y, v, { r: 4.2, d: 0.5, e: 0.2 }); anneau(L, add(S, [0, 0.7, 0]), Y, v - 0.05, { r: 2.6, d: 0.4, e: 0.12 }); for (let i = 0; i < 9; i++) bouffee(L, [S[0] + 0.7 * Math.cos(i * 0.7), 0, S[2] + 0.7 * Math.sin(i * 0.7)], v - 0.01 * i, { n: 11, r: 1.2, dir: [1.3 * Math.cos(i * 0.7), 0.7, 1.3 * Math.sin(i * 0.7)], duree: 1.1, e: 0.13, g: 540 + i * 7 }); }
  // ---- la pierre : il court après chacun de ses éclats
  { const a0 = pt(N(t.pierre).sq.coudeD, [0, -0.45, 0]), E = eclats(d, 1e9), but = E[0].p; if (T > t.pierre && T < t.casse) { const k = (T - t.pierre) / (t.casse - t.pierre), p = add(entre(a0, but, k), Y, 5.2 * k * (1 - k)); bx(L, p, [0.2, 0.15, 0.17], "#C3CCDC", "pierre", [T * 20, T * 13, 0], null, undefined, false); for (let i = 1; i < 6; i++) { const q = k - 0.05 * i; if (q > 0) bx(L, add(entre(a0, but, q), Y, 5.2 * q * (1 - q)), [0.06, 0.06, 0.06], "#EAF3FF", "lum", undefined, null, 1 - 0.15 * i, false); } }
    if (T >= t.casse) for (const c of E) { const v = T - c.t, prev = E[Math.max(0, c.i - 1)]; if (v < 0) { const w = T - prev.t; if (c.i && w > 0) bx(L, entre(prev.p, c.p, k01(T, prev.t, c.t)), [0.13, 0.1, 0.11], "#C3CCDC", "pierre", [T * 17, T * 9, 0], null, undefined, false); continue; } if (v > 0.9) continue; const n = nor(sub(c.p, ca)); anneau(L, c.p, n, v, { r: 1.2, d: 0.24, e: 0.07, nb: 22 }); if (v < 0.07) rayons(L, cam, c.p, { n: 11, g: c.i * 19, r: 0.05, l: 0.2, e: 0.011, lum: 1.2 }); gravats(L, c.p, v, { n: 6, v: 2.6, dir: [n[0] * 2, 1.2, n[2] * 2], e: 0.09, g: 700 + c.i * 40, reste: 0.9 }); } }
  bouffee(L, [6.3, 0, -2.5], u(t.charge), { n: 16, r: 1.4, duree: 0.7, e: 0.28, g: 800, dir: [1.2, 0.3, -0.6] }); if (T > t.charge && T < t.arrive) lignes(L, ca, nor([-1, 0, 0.55]), T0, { n: 40, r0: 0.5, r: 1.8, l: 2.8, v: 42, per: 10, k: 1, garde: (p) => p[1] > 0.05 });
  net();
}
/** Une image d'impact, tous les tons à l'envers : le ventre ; poing contre poing. */
export function silhouettes40(L: ListeO, d: Donnees, T: number, cam: Cam3): void {
  const i = flash4(d, T); if (!i) return; const t = D4(d), n = Math.floor((T - [t.ventre, t.x[9]][i - 1]) * 30 + 0.5), c: V3 = i === 1 ? [-5.3, 1.15, -1.4] : X[9]; silhouette(L, rafaleD(d, T), T, n ? "#F3E6D4" : "#FFFFFF", 1.0); silhouette(L, ninoD4(d, T), T, "#9CCBFF", 1.0); rayons(L, cam, c, { g: 7 * n + i * 31, n: 56, r: i === 1 ? 0.5 : 0.6, l: 1.9, e: 0.03 });
}
/** Les deux niveaux : au milieu des traces, il ne reste qu'eux. */
export function chiffres40(L: ListeO, d: Donnees, T: number, cam: Cam3): void {
  const j = duel40(d, T); if (!j) return; const t = D4(d), u = U4(d, T), R = (x: number, a: number, D0: number) => (u > x && u < x + D0 ? a * (1 - (u - x) / D0) : 0), poste = (a: ActeurM): V3 => { const h = tete4(a); return [h[0], h[1] + 0.68, h[2]]; };
  if (j.nino && !(u > t.saute && u < t.x[9])) { const vol = u > t.ventre && u < t.bas, h = poste(vol ? ninoD4(d, T - 0.06) : j.nino), b = R(t.ventre, 0.8, 0.6) + R(t.mur, 0.8, 1.2) + R(t.x[9], 0.8, 0.8) + R(t.goutte, 0.35, 0.6) + (u > t.a0 && u < t.a1 ? 0.3 : 0); chiffre(L, [h[0] + 0.05 * b * Math.sin(T * 61), h[1] + 0.05 * b * Math.sin(T * 53), h[2]], 41, T, cam, { id: "nino", taille: 0.616, pen: 0.5 * b * Math.sin(T * 47) }); }
  if (!(u > t.saute && u < t.x[9]) && !(u > t.part && u < t.a0 - 0.03)) { const h = tete4(j.g40), b = R(t.x[9], 0.7, 0.8); chiffre(L, [h[0], h[1] + 0.95, h[2]], 40, T, cam, { id: "g40", taille: 0.86, pen: 0.4 * b * Math.sin(T * 43) }); }
}

// ------------------------------------------------------------------ La lumière
const NOIR: Eclairage = { ...HEURE.nuit, ciel: { ...HEURE.nuit.ciel, zen: "#0B1638", mil: "#0B1638", hor: "#0B1638", nuages: 0, nuit: 0, halo: 0, disque: 0 } };
export function lumiere40(d: Donnees, T0: number, base: Eclairage): Eclairage {
  if (!v2(d)) return base; const t = D4(d), T = U4(d, T0); if (flash4(d, T0)) return NOIR; if (!enDuel4(d, T0)) return base;
  const C = [t.ventre, t.mur, ...t.x, t.goutte, t.casse], c = Math.round(12 * C.reduce((m, x) => (T > x ? Math.max(m, Math.exp(-(T - x) / 0.16)) : m), 0)) / 12, i = C.reduce((m, x, n) => (T > x ? n : m), 0), P: V3[] = [[-5.4, 1.6, -0.4], [-7.4, 2, -3.6], ...X, [-2, 0.8, -2.6], [7, 2.6, -1.8]], x = T > t.saute && T < t.x[9] + 0.25 ? 1 : 0, sil = T0 > t.nomme - 0.16 && T0 < t.reprise ? k01(T0, t.nomme - 0.16, t.nomme) : 0, muet = T > t.stop && T < t.goutte ? k01(T, t.stop, t.stop + 0.25) : 0, g = mel(mel(mel(1, 0.62, x), 0.8, sil), 0.78, muet);
  return { ...base, hemi: [base.hemi[0], base.hemi[1], (base.hemi[2] as number) * g] as Eclairage["hemi"], soleil: { ...base.soleil!, i: (base.soleil!.i as number) * g }, lampes: [...base.lampes!, { p: add(P[i], [0, 0.3, 1.2]), c: "#CFE4FF", i: 26 * c + 8 * sil, dd: 12 }] };
}

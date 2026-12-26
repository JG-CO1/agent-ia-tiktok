/**
 * NIVEAU 99 (version 2) — LE COMBAT CONTRE BAKO : la salle qui se casse, le vent, la lumière, les images d'impact, les deux chiffres. PUR, fonctions de T.
 *  casse(d, T)     ce qui pèse : les deux piliers, le mur enfoncé, l'étai et sa poutre, la corde, le morceau de tour
 *  effets(…)       ce qui se voit sans peser : poussière, ondes, traces, lignes de vitesse, sillons, étoile, fantôme
 *  silhouettes(…)  une image d'impact : deux silhouettes claires sur bleu nuit, le centre vide
 */
import { nuance } from "../../../atelier/decors";
import { bx, cy, liste, sp, tube, type ListeO } from "../../../atelier/dessin";
import type { ActeurM } from "../../../atelier/persos";
import { PI, alea, borne, k01, lisse, mel, pt, tr, type V3 } from "../../../fleurs/poses";
import { add, anneau, aspire, av, colonne, cratere, etoile, gravats, lignes, lueurPoing, madrier, rayons, repere, sillons, silhouette, sub, trainee, tunnel } from "../../combat";
import { F, chiffre, eclat, lueur, ou, perso, type Cam3, type Donnees } from "../../commun";
import { BORD, CORNICHE, DALLE, PIERRE, SOMBRE, Z_MUR } from "./decor";
import { BORD_N, D, ETAI, FANTOME, MUR, P1, P2, PIVOT, POUTRE, RP, TROU, U, bakoA, bakoP, corde, coups, duel, enDuel, flash, lent2, murA, ninoA } from "./duel";
import { bouffee, fantome, pierres } from "./objets";
import { ETOILE, haut } from "./sol";

const HP = 10.05;
/** Le sol, le mur : repères des fissures. */
const auSol = (x: number, z: number, y = 0.015) => tr(null, [x, y, z], [-PI / 2, 0, 0]);
/** Tout ce que le combat a changé dans la salle. Reste cassé jusqu'à la fin du chapitre. */
export function casse(d: Donnees, T0: number): ListeO {
  const L = liste(), t = D(d), T = U(d, T0), net = T > t.regarde + 2.0;
  colonne(L, P1, HP, RP, T, t.p1, 1.7, [0.25, 0, -1], 11, { nettoye: net }); colonne(L, P2, HP, RP, T, t.p2, 1.9, [0.3, 0, -1], 47, { nettoye: net });
  if (net) for (let i = 0; i < 22; i++) { const x = -9.8 + 7.2 * alea(i * 3 + 1), z = i % 2 ? -1.9 - 2.6 * alea(i * 7) : 2.9 + 2.2 * alea(i * 7), e = 0.2 + 0.5 * alea(i * 11) ** 2; bx(L, [x, e * 0.38, z], [e, e * 0.76, e * 0.9], i % 3 ? "#B2BED3" : SOMBRE, "pierre", [0.2 * alea(i), i, 0.2], null, undefined, "gravat"); }
  const m = T - t.mur; if (m > 0) cratere(L, tr(null, [MUR[0] + 0.02, MUR[1], MUR[2]], [0, PI / 2, 0]), 1.15, borne(m / 0.07), 5);
  const p = T - t.poing; if (p > 0) cratere(L, tr(null, [TROU[0], TROU[1], Z_MUR + 0.03]), 0.9, borne(p / 0.06), 31);
  // les pas sur le mur du fond : six empreintes fendues
  for (let i = 0; i < 7; i++) { const u = (i + 0.3) / 7, ti = t.surmur + u * (t.poing - 0.07 - t.surmur); if (T < ti) break; const [x, y] = murA(u); etoile(L, tr(null, [x, y - 0.1, Z_MUR + (Math.abs(x + 2.4) < 2.3 && y < 5.9 ? 0.1 : 0.02)]), 0.42, borne((T - ti) / 0.05), 60 + i * 5, { n: 6, e: 0.05 }); }
  // l'étai et la poutre qu'il portait
  const e = T - t.etai, A = ETAI.bas, B = ETAI.haut, y = POUTRE.y, z = POUTRE.z, xc = A[0] + 0.05;
  if (e <= 0) { madrier(L, A, B, 0.42, "#8A6E54", "étai"); madrier(L, [POUTRE.x0, y, z], [POUTRE.x1, y, z], 0.56, "#7E6A5A", "poutre"); }
  else {
    const q = Math.min(1, e / 0.5); madrier(L, A, add(A, [-0.25 * q - 0.1, 1.7, -0.5 * q + 0.15]), 0.42, "#8A6E54", "étai");
    for (let i = 0; i < 2; i++) { const g = 15, h0 = i ? 3.4 : 6.8, l = i ? 2.4 : 3.2, vx = i ? -2.4 : -1.4, vz = i ? -1.8 : -2.6, tc = Math.sqrt((2 * (h0 - 0.22)) / g), u = Math.min(e, tc), a = PI / 2 - 0.25 + (i ? 1.1 : 1.32) * (u / tc), c: V3 = [xc + vx * u, h0 - (g / 2) * u * u, -0.9 + vz * u]; if (net) continue; madrier(L, add(c, [-Math.cos(a) * (l / 2), -Math.sin(a) * (l / 2) * (u < tc ? 1 : 0.08), 0]), add(c, [Math.cos(a) * (l / 2), Math.sin(a) * (l / 2) * (u < tc ? 1 : 0.08), 0.4]), 0.42, "#8A6E54"); }
    // la poutre plie, un morceau tombe sur sa tête et casse en deux
    const pl = 0.35 * lisse(e / 0.3) + 0.03 * Math.exp(-e / 0.4) * Math.sin(e * 24); madrier(L, [POUTRE.x0, y, z], [-3.6, y - pl * 0.8, z], 0.56, "#7E6A5A", "poutre"); madrier(L, [-0.1, y - pl, z], [POUTRE.x1, y, z], 0.56, "#7E6A5A", "poutre");
    for (const [x, s] of [[-3.55, -1], [-0.15, 1]] as const) for (let i = 0; i < 4; i++) bx(L, [x - s * 0.16, y - pl + 0.16 * (i - 1.5), z + 0.1 * (i % 2)], [0.5 + 0.3 * alea(i + x), 0.09, 0.1], "#B79A78", "bois", [0, 0, s * 0.15 * (i - 1.5)], null, undefined, false);
    const f0 = t.etai + 0.03, tt = t.tete, ya = y - 0.1, yb = 5.28; if (T < tt) { const u = av(T, f0, tt, "part"); madrier(L, [-3.5, mel(ya, yb, u) + 0.35 * u, mel(z, -0.5, u)], [-0.2, mel(ya, yb, u) - 0.2 * u, mel(z, -0.6, u)], 0.56, "#7E6A5A"); }
    else if (!net) for (const s of [-1, 1]) { const u0 = T - tt, g = 14, h0 = yb, vy = 1.6, tc = (vy + Math.sqrt(vy * vy + 2 * g * (h0 - 0.3))) / g, u = Math.min(u0, tc), v = s < 0 ? 1.7 : 1.5, a = s * (0.25 + (u / tc) * 2.75), c: V3 = [-1.85 + s * (0.85 + v * u), h0 + vy * u - (g / 2) * u * u, -0.55 - 0.9 * u]; madrier(L, add(c, [-0.8 * Math.cos(a), -0.8 * Math.sin(a) * (u < tc ? 1 : 0), 0]), add(c, [0.8 * Math.cos(a), 0.8 * Math.sin(a) * (u < tc ? 1 : 0), 0.2]), 0.56, "#7E6A5A"); }
  }
  // la corde
  const c = corde(d, T0), libre = T < t.corde || T > t.pieds - 0.16, prec: V3[] = [PIVOT]; for (let i = 1; i <= 8; i++) { const u = i / 8, dd = libre ? 0.05 * Math.sin(T * 2.1 - u * 3) * u : 0, a = c.a * (libre && T > t.pieds ? 1 - 0.35 * u * Math.sin(4 * (T - t.pieds)) * Math.exp(-(T - t.pieds) / 1.5) : 1), l = 6.1 * u; prec.push([PIVOT[0] + l * Math.sin(a) + dd, PIVOT[1] - l * Math.cos(a), PIVOT[2] + dd]); }
  for (let i = 0; i < 8; i++) tube(L, prec[i], prec[i + 1], 0.1, i % 2 ? "#D8C6A0" : "#C9B58C", "laine"); { const q = prec[8]; bx(L, [q[0], q[1] - 0.12, q[2]], [0.24, 0.34, 0.24], "#C9B58C", "laine", [0, 0, c.a], null, undefined, false); for (let i = 0; i < 3; i++) bx(L, [q[0] + 0.05 * (i - 1), q[1] - 0.42, q[2]], [0.05, 0.36, 0.05], "#D8C6A0", "laine", [0, 0, c.a + 0.2 * (i - 1)], null, undefined, false); }
  // les sillons du second coup, jusqu'au vide
  const s = T - t.coup2 - 0.42; if (s > 0) sillons(L, [-0.95, 0, 2.95], [BORD_N[0], 0, BORD_N[2] + 0.32], 1 - (1 - borne(s / (t.bord - t.coup2 - 0.42))) ** 1.7, 71, { ecart: 0.3 });
  // la charge : chaque pas casse une dalle ; puis l'étoile, jusqu'au fond de la salle
  for (const [i, x] of [-5.0, -3.5, -2.1, -0.9].entries()) { const ti = mel(t.court2 + 0.18, t.saute, (i / 3) ** 0.85); if (T > ti) etoile(L, auSol(x, -0.75 + 0.35 * (i % 2)), 0.9 + 0.2 * i, borne((T - ti) / 0.06), 90 + i * 9, { n: 7, e: 0.07 }); }
  const o = T - t.etoile; if (o > 0) { const k = borne(o / 1.35) ** 0.8; etoile(L, auSol(ETOILE[0] - 1.6, 0.2, 0.02), 12.5, k, 203, { n: 13, e: 0.2, lum: 1.3 * (1 - k01(o, 1.4, 3.2)) + 0.001, dans: (q) => q[0] < BORD - 0.15 && q[2] < 5.4 && q[2] > Z_MUR + 0.1 && haut(q[0], q[2], d, T0) > -0.06 }); }
  tourelle(L, T - t.tour); return L;
}
/** Un pan de mur, au coin de la tour, au-dessus du vide : l'étoile l'atteint, il part d'un bloc dans les nuages. */
function tourelle(L: ListeO, u: number): void {
  const O: V3 = [5.5, -0.3, -6.7], a = u > 0 ? 0.62 * Math.min(u, 2.6) ** 2 : 0, y = u > 0.55 ? -4.6 * (u - 0.55) ** 2 : 0; if (y < -60) return;
  const M = tr(null, [O[0] + (u > 0 ? 0.35 * u * u : 0), O[1] + y, O[2] - (u > 0 ? 0.5 * u : 0)], [-a, 0.12 * a, -0.25 * a]), n = u > 0 ? false : ("mur" as const), B = (p: V3, s: V3, c: string, k: "pierre" | "sans" = "pierre") => bx(L, p, s, c, k, undefined, M, undefined, n);
  B([0, 0, 0], [3.4, 0.6, 1.9], DALLE); B([0, -0.75, 0], [2.6, 0.9, 1.5], "#7E8BA6"); for (let i = 0; i < 6; i++) { const y0 = 0.3 + 1.15 * (i + 0.5), l = 3.0 - 0.18 * i, tr0 = i === 2 || i === 3; if (tr0) for (const s of [-1, 1]) B([s * 1.02, y0, 0], [0.92, 1.15, 0.9], i % 2 ? PIERRE : nuance(PIERRE, 0.95)); else B([0.1 * (i % 2), y0, 0], [l, 1.15, 0.9 + 0.05 * (i % 2)], i % 2 ? PIERRE : nuance(PIERRE, 0.95)); }
  B([0, 7.35, 0], [3.2, 0.5, 1.3], CORNICHE); for (const s of [-1, 0, 1]) B([s * 1.15, 7.9, 0], [0.7, 0.75, 1.0], SOMBRE); B([0, 2.55, 0], [1.3, 0.2, 1.1], CORNICHE); B([0, 4.95, 0], [1.4, 0.22, 1.1], CORNICHE);
}

/** Ce qui ne pèse rien. */
export function effetsDuel(L: ListeO, d: Donnees, T0: number, cam: Cam3): void {
  const t = D(d), T = U(d, T0), j = duel(d, T0); if (!j) { if (T0 > t.etoile && T0 < t.etoile + 3.5) apresEtoile(L, d, T0, cam); return; } const N = j.nino, B = j.bako, tn = (x: number) => ninoA(d, x), cn = pt(N.sq.torse, [0, 0.5, 0]);
  // les gantelets : gerbe d'étincelles bleues, l'image s'arrête dessus
  const u0 = T - t.clash; if (u0 > 0 && u0 < 1.25 && B) { const g = ou(B, "poingG"), h = ou(B, "poingD"), c: V3 = [(g[0] + h[0]) / 2, (g[1] + h[1]) / 2, (g[2] + h[2]) / 2], v = u0 < 1.0 ? 0.1 + 0.03 * u0 : 0.13 + (u0 - 1.0); anneau(L, c, sub(cam.pos, c), v, { r: 3.6, d: 0.5, e: 0.1 }); eclats(L, c, v * 1.4, 26, 5.2, 700); lueur(L, c, cam.pos, 2.2, 0.75 * (1 - k01(u0, 0.9, 1.2))); }
  // l'élan : le vent se range autour de lui, une dalle se fend sous son pied
  if (T > t.elan + 0.5 && T < t.coup1) { const k = k01(T, t.elan + 0.5, t.coup1 - 0.3), p = B ? ou(B, "poingG") : cn; aspire(L, p, T, k, { r: 5, n: 34, pierres: 16, c: [2.4, 0, 0] }); if (B) lueurPoing(L, p, T, 0.55 * k * (0.8 + 0.2 * Math.sin(T * 40)), 0.7); }
  const e1 = T - t.coup1 + 0.09; if (e1 > 0 && T < t.court) { etoile(L, auSol(0.05, 0.75), 1.5, borne(e1 / 0.05), 120, { n: 8, e: 0.09 }); bouffee(L, [0.2, 0, 0.6], e1, { n: 14, r: 1.6, duree: 0.8, g: 40, plat: true }); }
  const c1 = T - t.coup1; if (c1 > -0.001 && c1 < 0.9) { const c: V3 = [N.p[0] * 0 - 0.95, 1.45, 0.5]; anneau(L, c, [1, 0, 0], c1 + 0.03, { r: 4.6, d: 0.55, e: 0.24 }); anneau(L, c, [1, 0, 0.1], c1 - 0.05, { r: 7.5, d: 0.7, e: 0.14 }); eclats(L, c, c1 + 0.03, 24, 7, 300); bouffee(L, c, c1, { n: 16, r: 1.8, duree: 0.6, dir: [-2.6, 0, 0], g: 340, e: 0.3 }); }
  if (T > t.coup1 + 0.02 && T < t.mur) { trainee(L, tn, T0, { n: 3, dt: 0.036 }); lignes(L, add(cn, [2.2, 0, 0]), [-1, 0, 0], T, { n: 34, r0: 0.35, r: 1.5, l: 3.2, per: 9, v: 40, e: 0.035 }); bouffee(L, [-2.6, 0, 0.6], T - t.coup1 - 0.12, { n: 16, r: 1.3, duree: 0.8, plat: true, dir: [-1.4, 0, 0], g: 380 }); }
  for (const [ti, p, g] of [[t.p1, P1, 400], [t.p2, P2, 460]] as const) { const u = T - ti; if (u > 0 && u < 3.2) { bouffee(L, [p[0], 1.2, p[2]], u, { n: 24, r: 2.3, duree: 1.3, dir: [-1.4, 0.2, 0], g, e: 0.5 }); bouffee(L, [p[0], 0, p[2]], u - 0.55, { n: 22, r: 2.6, duree: 1.7, g: g + 30, e: 0.52, plat: true }); for (let i = 0; i < 4; i++) bouffee(L, [p[0], 9.3 - 2.2 * i, p[2]], u - 0.08 * i, { n: 7, r: 0.9, duree: 1.2, g: g + 60 + i * 9, e: 0.34, dir: [0, -2.4, 0] }); gravats(L, [p[0], 1.8, p[2]], u, { n: 18, v: 3.4, dir: [-5, 2.4, 0], e: 0.24, g: g + 5, reste: 3.2 }); } }
  const m = T - t.mur; if (m > 0 && m < 4) { anneau(L, [MUR[0] + 0.3, MUR[1], MUR[2]], [1, 0, 0], m, { r: 4.4, d: 0.5, e: 0.22 }); bouffee(L, [MUR[0] + 0.5, 0.5, MUR[2]], m, { n: 26, r: 2.1, duree: 1.5, dir: [1.4, 0.1, 0], g: 520, e: 0.55 }); gravats(L, [MUR[0] + 0.5, 2.4, MUR[2]], m, { n: 26, v: 2.6, dir: [3.4, 1.6, 0], e: 0.3, g: 540, reste: 4 }); for (let i = 0; i < 9; i++) { const u = m - 0.4 - 0.33 * i, q = 0.12 + 0.12 * alea(i); if (u > 0 && u < 0.6) bx(L, [MUR[0] + 0.35 + 0.3 * alea(i * 3), 3.2 - 5 * u * u, MUR[2] + 1.6 * (alea(i * 7) - 0.5)], [q, q, q], PIERRE, "pierre", [u * 6, i, 0], null, undefined, false); } }
  const g0 = T - t.genoux; if (g0 > 0 && g0 < 1.2) bouffee(L, [-9.2, 0, 1.5], g0, { n: 16, r: 1.2, duree: 0.9, g: 580, plat: true }); for (const dt of [0, 0.3]) { const u = T - t.tousse - dt - 0.05; if (u > 0 && u < 0.8) { const b = ou(N, "tete"); bouffee(L, [b[0] + 0.45, b[1] - 0.35, b[2]], u, { n: 9, r: 0.5, duree: 0.7, dir: [0.9, -0.3, 0], g: 600 + dt * 90, e: 0.2 }); } }
  // il court : traces bleues, poussière, il marche sur le mur
  if (T > t.court + 0.04 && T < t.poing) { trainee(L, (x) => (x > t.court + 0.02 ? tn(x) : null), T0, { n: 4, dt: 0.04 }); for (let i = 0; i < 6; i++) { const ti = t.court + 0.06 + i * 0.075; bouffee(L, [mel(-9.2, -8.35, (ti - t.court) / 0.48), 0, mel(1.5, -2.9, (ti - t.court) / 0.48)], T - ti, { n: 7, r: 0.7, duree: 0.6, g: 620 + i * 8, plat: true, e: 0.26 }); } }
  for (let i = 0; i < 7; i++) { const uu = (i + 0.3) / 7, ti = t.surmur + uu * (t.poing - 0.07 - t.surmur), [x, y] = murA(uu), u = T - ti; if (u > 0 && u < 1.2) { bouffee(L, [x, y, Z_MUR + 0.2], u, { n: 6, r: 0.6, duree: 0.6, dir: [-0.3, -0.3, 0.6], g: 660 + i * 7, e: 0.24 }); pierres(L, [x, y, Z_MUR + 0.2], u, { n: 4, v: 1.4, dir: [0, 0, 1.4], e: 0.12, g: 690 + i * 5 }); } }
  const p = T - t.poing; if (p > 0 && p < 3) { anneau(L, [TROU[0], TROU[1], Z_MUR + 0.3], [0, 0, 1], p, { r: 4.0, d: 0.5, e: 0.2 }); bouffee(L, [TROU[0], TROU[1] - 0.4, Z_MUR + 0.5], p, { n: 24, r: 2.0, duree: 1.2, dir: [0, -0.4, 1.2], g: 720, e: 0.46 }); gravats(L, [TROU[0], TROU[1], Z_MUR + 0.3], p, { n: 24, v: 2.4, dir: [0, 1.2, 3.0], e: 0.28, g: 740, reste: 3 }); }
  if (T > t.glisse0 && T < t.ventre) { const u = T - t.glisse0; trainee(L, (x) => (x > t.glisse0 && x < t.glisse1 + 0.05 ? tn(x) : null), T0, { n: 3, dt: 0.04 }); for (let i = 0; i < 6; i++) bouffee(L, [0.55, 0, -5.2 + i * 0.65], u - 0.07 * i, { n: 7, r: 0.6, duree: 0.7, g: 780 + i * 9, plat: true, e: 0.26 }); }
  if (T > t.ventre - 0.45 && T < t.ventre) lueurPoing(L, ou(N, "poingD"), T, 0.8 * k01(T, t.ventre - 0.45, t.ventre - 0.1), 0.34);
  const v = T - t.ventre; if (v > -0.001 && v < 1.3) { const c: V3 = [0.52, 2.12, -2.82]; anneau(L, c, [0, 0.05, 1], v + 0.03, { r: 4.2, d: 0.6, e: 0.2 }); anneau(L, c, [0, 0.05, 1], v - 0.06, { r: 2.4, d: 0.5, e: 0.12 }); eclats(L, c, v + 0.03, 18, 5, 820); for (const s of [-1, 1]) bouffee(L, [0.5 + s * 0.85, 0, -3.8], v, { n: 6, r: 0.55, duree: 0.7, g: 840 + s, plat: true, e: 0.2, dir: [0, 0, -0.4] }); }
  // la capuche, la corde
  if (T > t.tourne + 0.12 && T < t.jette + 0.4) { trainee(L, (x) => (x > t.tourne + 0.06 ? tn(x) : null), T0, { n: 5, dt: 0.028 }); for (let i = 0; i < 24; i++) { const a = T * 13 + i * 0.7, r = 1.4 + 2.2 * alea(i * 3); bx(L, [0.5 + r * Math.sin(a), 0.2 + 3.6 * alea(i * 7), -3.6 + r * Math.cos(a)], [0.7, 0.03, 0.03], "#F2F7FF", "lum", [0, a, 0], null, 0.7, false); } bouffee(L, [0.5, 0, -3.6], T - t.tourne - 0.1, { n: 22, r: 3.0, duree: 1.1, g: 860, plat: true }); }
  if (T > t.jette && T < t.corde + 0.15) lignes(L, cn, [1, 0.12, 0.3], T, { n: 22, r0: 0.5, r: 1.3, l: 2.4, per: 8, v: 30 });
  if (T > t.haut + 0.25 && T < t.pieds) { trainee(L, tn, T0, { n: 3, dt: 0.045 }); const k = k01(T, t.haut + 0.45, t.pieds - 0.2); lignes(L, cn, [-1, -0.35, 0], T, { n: 30, r0: 0.7, r: 2.0, l: 2.8, per: 11, v: 34, k }); }
  const q = T - t.pieds; if (q > -0.001 && q < 1.4) { const c: V3 = [-0.3, 4.15, 0.35]; anneau(L, c, [1, 0.25, 0.35], q + 0.03, { r: 3.4, d: 0.34, e: 0.12 }); eclats(L, c, q + 0.03, 24, 6.5, 880); }
  const r0 = T - t.pieds - 0.5; if (r0 > 0 && r0 < 1.2) { bouffee(L, [1.5, 0, 0.5], r0, { n: 16, r: 1.5, duree: 0.9, g: 900, plat: true }); etoile(L, auSol(1.2, 0.5), 0.8, borne(r0 / 0.05), 130, { n: 6, e: 0.05 }); }
  const e = T - t.etai; if (e > 0 && e < 2.2) { copeaux(L, [-2.45, 2.6, -1.0], e, 26, 920); bouffee(L, [-2.5, 2.4, -1.0], e, { n: 12, r: 1.1, duree: 0.8, g: 930, e: 0.3, c: "#E2D6C6" }); const h = T - t.tete; if (h > 0) { copeaux(L, [-1.85, 5.3, -0.5], h, 34, 960); bouffee(L, [-1.85, 5.2, -0.5], h, { n: 18, r: 1.5, duree: 1.0, g: 980, e: 0.36, c: "#E2D6C6" }); } }
  // la rafale : les poings laissent leur trace, un anneau par coup
  const pres = T > t.rafale0 + 0.42 && T < t.rafale0 + 0.92; /* vu du ventre : rien devant son visage */ if (T > t.rafale0 && T < t.rafale1 + 0.4) { if (!pres) for (const c of coups(Math.min(T, t.rafale1), t.rafale0)) { const u = T - c.t; anneau(L, c.p, [1, 0, 0.1], u + 0.02, { r: 1.0 + 0.5 * alea(c.i), d: 0.26, e: 0.08, nb: 20 }); eclats(L, c.p, u + 0.02, 7, 3.2, 1000 + c.i * 7); } if (T < t.rafale1 && !pres) { const s = pt(N.sq.torse, [0, 0.85, 0.1]); for (let i = 0; i < 9; i++) { const n = Math.floor(T0 * 30) - (i % 3), g = n * 11 + i * 3, a: V3 = [-0.98, 1.35 + 0.95 * alea(g), -0.45 + 1.0 * (alea(g + 1) - 0.5)], b = add(s, [0, 0.2 * (alea(g + 2) - 0.5), 0.5 * (alea(g + 3) - 0.5)]), l = Math.hypot(...sub(a, b)); L.b.push({ m: repere([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], sub(a, b), [0, 1, 0], [l, 0.2, 0.2]), c: i % 2 ? "#9CCBFF" : "#D6E8FF", k: "verre", nom: false } as ListeO["b"][number]); sp(L, a, [0.27, 0.27, 0.27], "#EAF3FF", "verre"); } } }
  // le second coup
  if (T > t.coup2 - 1.2 && T < t.coup2 && B) { const k = k01(T, t.coup2 - 1.2, t.coup2 - 0.3), pb = ou(B, "poingG"); aspire(L, pb, T, k, { r: 5.5, n: 40, pierres: 22, c: [-1.2, 0, 0.4], g: 50 }); lueurPoing(L, pb, T, 0.7 * k * (0.8 + 0.2 * Math.sin(T * 44)), 0.75); }
  const c2 = T - t.coup2; if (c2 > -0.001 && c2 < 1.3) { const c: V3 = [0, 1.4, -0.45]; anneau(L, c, [-0.2, 0.1, 1], c2 + 0.03, { r: 5.2, d: 0.55, e: 0.26 }); anneau(L, c, [-0.2, 0.1, 1], c2 - 0.05, { r: 8.5, d: 0.75, e: 0.15 }); eclats(L, c, c2 + 0.03, 28, 8, 1100); bouffee(L, c, c2, { n: 18, r: 2.0, duree: 0.6, dir: [-0.5, 0, 3], g: 1120, e: 0.32 }); etoile(L, auSol(-0.9, -0.3), 1.7, borne(c2 / 0.05), 140, { n: 8, e: 0.09 }); }
  if (T > t.coup2 + 0.02 && T < t.coup2 + 0.5) { trainee(L, tn, T0, { n: 3, dt: 0.04 }); lignes(L, add(cn, [0.3, 0, -1.4]), [-0.2, 0.1, 1], T, { n: 30, r0: 0.4, r: 1.6, l: 3, per: 8, v: 38 }); }
  for (let i = 0; i < 9; i++) { const u = lent2(d, T) - t.coup2 - 0.44 - 0.075 * i, k = i / 8; if (u > 0 && u < 1.6) { const z = mel(3.0, 5.2, 1 - (1 - k) ** 1.7), x = mel(-0.95, -1.9, 1 - (1 - k) ** 1.7); if (i < 7) bouffee(L, [x, 0, z - 0.2], u, { n: 8, r: 0.9, duree: 1.2, g: 1140 + i * 9, e: 0.24, plat: true }); pierres(L, [x, 0.1, z], u, { n: 3, v: 2.0, dir: [0, 0.8, 1.4], e: 0.14, g: 1160 + i * 5 }); } }
  { const u = lent2(d, T) - t.bord + 0.12; if (u > 0 && u < 3) for (let i = 0; i < 12; i++) { const v = u - 0.05 * i * alea(i); if (v <= 0) continue; const s = 0.13 + 0.2 * alea(i * 3) ** 2; bx(L, [-1.9 + 1.5 * (alea(i * 5) - 0.5), -0.05 + 0.6 * v - 6 * v * v, 5.6 + 0.9 * v * (0.5 + alea(i * 7))], [s, s * 0.8, s], i % 2 ? PIERRE : SOMBRE, "pierre", [v * 5, i, v * 4], null, undefined, false); } }
  if (T > t.bord && T < t.regarde + 0.8) { // tout est suspendu ; son frère est là
    const l = lent2(d, T), k = k01(T, t.bord + 0.2, t.bord + 0.7) * (1 - k01(T, t.regarde - 0.2, t.regarde + 0.4)); if (k > 0.02) for (let i = 0; i < 60; i++) sp(L, [-6.5 + 9 * alea(i * 3), 0.2 + 4.2 * alea(i * 7) + 0.25 * Math.sin(l + i), 1 + 6 * alea(i * 11)], [0.05, 0.05, 0.05].map((x) => x * k * (0.6 + alea(i))) as V3, i % 3 ? "#FFFFFF" : "#CFE6FF", "lum", undefined, null, 1.15); // ils grandissent (jamais de lumière à zéro : devant le ciel, ce seraient des points noirs)
    const f = k01(T, t.frere + 0.15, t.frere + 0.95) * (1 - k01(T, t.regarde + 0.25, t.regarde + 0.75)); if (f > 0.02) { const mo = k01(T, t.regarde - 0.35, t.regarde + 0.05), E = perso("elio", FANTOME, PI + 0.32, { y: -0.02, bg: [0.1, 0.12, -0.2], bd: [mel(-0.95, -1.35, mo), mel(0.72, 0.1, mo), mel(-0.35, -0.08, mo)], jg: [0], jd: [0], torse: 0.12, tete: [mel(-0.7, -0.35, mo), mel(0.22, 0, mo), 0] }, F("joie", "doux", "doux"), { id: "elio-souvenir" }); fantome(L, E, T, f, true); lueur(L, [FANTOME[0], 1.7, FANTOME[2] - 0.5], cam.pos, 2.8, 0.55 * f); }
  }
  // la charge : l'air aspiré, les cailloux qui montent, la lumière dans les deux bras
  if (T > t.charge && T < t.etoile && B) {
    const k = k01(T, t.charge, t.court2 - 0.2) * (T < t.court2 ? 1 : 0.9), g = ou(B, "poingG"), h = ou(B, "poingD"); if (T < t.court2) { aspire(L, [-6.2, 2.6, -0.9], T, k, { r: 7, n: 80, pierres: 46, c: [-5.4, 0, 0.2] }); for (let i = 0; i < 5; i++) anneau(L, [-6.2, 0.06, -0.9], [0, 1, 0], ((T - t.charge) * 1.1 + i / 5) % 1 * 0.6, { r: 4.5, d: 0.6, e: 0.06 * k }); }
    for (const q of [g, h]) lueurPoing(L, q, T, (0.75 + 0.25 * Math.sin(T * 46)) * k, 0.85); lueur(L, ou(B, "torse"), cam.pos, 3.2, 0.5 * k);
    for (let i = 0; i < 12; i++) { const y = ((alea(i) + T * 1.3) % 1) * 3.6 * k; sp(L, [B.p[0] + 0.9 * Math.cos(i * 2.4), B.p[1] + 0.3 + y, B.p[2] + 0.9 * Math.sin(i * 2.4)], [0.08, 0.16, 0.08], "#CFE6FF", "lum", undefined, null, k); }
    if (T > t.court2) { for (const [i, x] of [-5.0, -3.5, -2.1, -0.9].entries()) { const ti = mel(t.court2 + 0.18, t.saute, (i / 3) ** 0.85), u = T - ti; bouffee(L, [x, 0, -0.6], u, { n: 14, r: 1.7, duree: 0.8, g: 1300 + i * 20, plat: true, e: 0.4 }); gravats(L, [x, 0.05, -0.6], u, { n: 12, v: 2.6, dir: [0, 4.2, 0], e: 0.22, g: 1340 + i * 17, reste: 1.6 }); } if (T < t.plane) trainee(L, (x) => (x > t.court2 + 0.05 && Math.hypot(...bakoP(d, x).map((v, i) => v - bakoP(d, T0)[i])) > 0.4 ? bakoA(d, x) : null), T0, { n: 3, dt: 0.05 }); }
    if (T > t.tombe2) { trainee(L, (x) => bakoA(d, x), T0, { n: 4, dt: 0.03 }); lignes(L, add(B.p, [0.5, 3.5, 0]), [0.1, -1, 0], T, { n: 46, r0: 0.9, r: 2.6, l: 3.6, per: 12, v: 46, e: 0.045 }); }
  }
  if (T0 > t.etoile - 0.12 && T0 < t.etoile + 0.5) trainee(L, (x) => (x > t.etoile - 0.12 ? tn(x) : null), T0, { n: 3, dt: 0.045 });
  if (T0 > t.etoile) apresEtoile(L, d, T0, cam);
}
/** L'étoile : trois ondes, des dalles qui sautent, la poussière qui court jusqu'au bout de la salle, le pan de tour. */
function apresEtoile(L: ListeO, d: Donnees, T: number, cam: Cam3): void {
  const t = D(d), u = T - t.etoile, C: V3 = [ETOILE[0], 0.12, 0]; for (const [q, r, e] of [[0, 9, 0.34], [0.07, 14, 0.26], [0.16, 20, 0.18]]) anneau(L, C, [0, 1, 0], u - q, { r, d: 1.1, e, nb: 54 }); eclats(L, add(C, [0, 0.4, 0]), u, 40, 11, 1500);
  gravats(L, C, u, { n: 46, v: 6, dir: [0, 8.5, 0], e: 0.42, g: 1520, reste: 2.4 }); bouffee(L, C, u, { n: 46, r: 4.6, duree: 1.8, g: 1600, e: 0.75 });
  for (let i = 0; i < 26; i++) { const a = i * 0.7, r = 2 + 8 * alea(i * 3), x = ETOILE[0] - Math.abs(Math.cos(a)) * r, z = 0.6 * r * Math.sin(a), ti = 0.05 + 0.13 * r; if (x > BORD || z > 5 || z < -6) continue; bouffee(L, [x, 0, z], u - ti, { n: 6, r: 0.9, duree: 0.9, g: 1650 + i * 7, e: 0.32, plat: true }); gravats(L, [x, 0.05, z], u - ti, { n: 4, v: 1.2, dir: [0, 4.6, 0], e: 0.3, g: 1700 + i * 9, reste: 1.7 }); }
  const w = T - t.tour; if (w > -0.05) { bouffee(L, [5.5, 0, -6.6], w + 0.05, { n: 26, r: 2.4, duree: 1.6, g: 1900, e: 0.7 }); for (let i = 0; i < 4; i++) bouffee(L, [5.5, 2 + 1.7 * i, -6.6 - 0.8 * i], w - 0.2 * i, { n: 9, r: 1.3, duree: 1.4, g: 1930 + i * 11, e: 0.5, dir: [0, -2, -2] }); gravats(L, [5.5, 0, -6.4], w, { n: 26, v: 3, dir: [0, 2.6, -1.2], e: 0.5, g: 1960, sol: -30, reste: 4 }); }
  void cam; void eclat;
}
/** Éclats clairs et fins, en étoile, autour d'un choc. */
function eclats(L: ListeO, p: V3, u: number, n: number, v: number, g: number): void { const D0 = 0.42; if (u <= 0 || u >= D0) return; const k = u / D0; for (let i = 0; i < n; i++) { const a = alea(g + i * 3) * 2 * PI, z = 2 * alea(g + i * 5) - 1, q = Math.sqrt(1 - z * z), dir: V3 = [q * Math.cos(a), z, q * Math.sin(a)], r = v * (0.35 + 0.65 * alea(g + i * 7)) * (1 - (1 - k) ** 2.4) * 0.5 + 0.25, l = v * 0.24 * (1 - k) * (0.4 + alea(g + i * 11)); if (l < 0.03) continue; L.b.push({ m: repere(add(p, dir, r), dir, Math.abs(z) > 0.9 ? [1, 0, 0] : [0, 1, 0], [l, 0.05, 0.05]), c: i % 3 ? "#F4F8FF" : "#9CCBFF", k: "lum", lum: 1.2, nom: false } as ListeO["b"][number]); } }
/** Copeaux de bois. */
function copeaux(L: ListeO, p: V3, u: number, n: number, g: number): void { if (u <= 0 || u > 1.6) return; for (let i = 0; i < n; i++) { const a = alea(g + i) * 2 * PI, v = 2 + 4 * alea(g + i * 3), y = p[1] + (1 + 3 * alea(g + i * 5)) * u - 7 * u * u; if (y < 0.05) continue; bx(L, [p[0] + v * Math.cos(a) * u, y, p[2] + v * Math.sin(a) * u], [0.36 * (0.4 + alea(g + i * 7)), 0.06, 0.08], i % 2 ? "#B79A78" : "#8A6E54", "bois", [u * 9 * alea(i), a, u * 11], null, undefined, false); } }

/** Une image d'impact : le monde disparaît, il reste deux silhouettes et la force. */
export function silhouettes(L: ListeO, d: Donnees, T: number, cam: Cam3): void {
  const j = duel(d, T), t = D(d), i = flash(d, T); if (!j || !i) return; const c: V3 = i === 1 ? [-0.85, 1.45, 0.5] : i === 2 ? [-0.3, 4.2, 0.35] : i === 3 ? [0, 1.4, -0.4] : [4, 0.3, 0], n = Math.floor((T - [t.coup1, t.pieds, t.coup2, t.etoile][i - 1]) * 30 + 0.5);
  if (j.bako) silhouette(L, j.bako, T, n ? "#DCE9FF" : "#FFFFFF", 1.0); silhouette(L, j.nino, T, "#9CCBFF", 1.0); rayons(L, cam, c, { g: 7 * n + i * 31, n: 56, r: 0.62, l: 1.9, e: 0.03 }); if (i === 4) for (let k = 0; k < 9; k++) { const a = k * 0.7; bx(L, [4 + 3.4 * Math.cos(a), 0, 3.4 * Math.sin(a)], [6, 0.05, 0.14], "#FFFFFF", "lum", [0, -a, 0], null, 1.1, false); }
}
/** Le fond qui file, derrière un corps suivi de très près. */
export function fondFile(L: ListeO, d: Donnees, T: number, cam: Cam3): void { const t = D(d), u = U(d, T); if (u > t.coup1 + 0.02 && T < t.p1 - 0.1 + 0.02) { const N = ninoA(d, T), c = pt(N.sq.torse, [0, 0.5, 0]); tunnel(L, c, [-1, 0, 0.05], sub(cam.pos, c), T, { v: 80, loin: 3.4 }); } if (T > t.rafale0 + 0.42 && T < t.rafale0 + 0.92) { const N = ninoA(d, T), c = pt(N.sq.tete, [0, 0.4, 0]); tunnel(L, c, [-0.9, 0.15, -0.3], sub(cam.pos, c), T, { v: 70, loin: 2.6, g: 300 }); } }

/** Les deux niveaux : ils tremblent, penchent et traînent derrière un corps lancé. */
export function chiffresDuel(L: ListeO, d: Donnees, T: number, cam: Cam3): void {
  const j = duel(d, T); if (!j) return; const t = D(d), u = U(d, T), hd = (a: ActeurM): V3 => pt(a.sq.tete, [0, 0.4, 0]), R = (x: number, a: number, D0: number) => (u > x && u < x + D0 ? a * (1 - (u - x) / D0) : 0);
  const cache = T > t.rafale0 + 0.42 && T < t.rafale0 + 0.92, retard = u > t.coup1 && u < t.mur + 0.25 ? 0.09 : u > t.court && u < t.poing ? 0.07 : u > t.tourne && u < t.pieds + 0.5 ? 0.08 : u > t.coup2 && u < t.bord ? 0.09 : 0, h = retard ? hd(ninoA(d, Math.max(T - retard, u > t.coup2 ? t.coup2 : u > t.court ? t.court : t.coup1))) : hd(j.nino);
  const pn = R(t.coup1, 0.5, 1.4) + R(t.mur, 0.7, 1.2) + R(t.coup2, 0.6, 1.4), tn = pn * Math.sin(T * 47) * 0.5 + 0.32 * (u > t.mur && u < t.leve + 0.4 ? 1 - k01(u, t.leve, t.leve + 0.4) : 0); if (!cache) chiffre(L, [h[0] + 0.05 * pn * Math.sin(T * 61), h[1] + 0.68 + 0.05 * pn * Math.sin(T * 53), h[2]], 9, T, cam, { id: "nino", taille: 0.616, pen: tn });
  if (j.bako) { const k = u < t.linteau - 1 ? 0 : k01(T, t.linteau + 0.05, t.linteau + 0.3), b = R(t.linteau, 0.5, 0.7) + R(t.pieds, 0.8, 1.0) + R(t.tete, 0.6, 0.7) + (u > t.charge && u < t.saute ? 0.18 * k01(u, t.charge, t.court2) : 0); chiffre(L, j.bako, 20, T, cam, { k, dy: 0.16 + 0.06 * b * Math.sin(T * 51), dx: 0.2 * b * Math.sin(T * 43), pen: 0.45 * b * Math.sin(T * 33) }); }
}
export const visible = enDuel; void cy; void lisse;

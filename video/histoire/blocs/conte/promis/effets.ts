/**
 * « Règle n°21 » (promis) — ce qui n'est pas solide : LE FIL (toujours lisible : tendu = droit et vibrant, lâche = il pend et boucle), la neige, les gerbes,
 * les guirlandes, la pelote, les souffles de buée, l'avant-plan flou. PUR.
 */
import { devant, eclats, feuilles, neige, poussiere, rai, repere } from "../atelier/decors";
import { bx, cy, liste, sp, tube, type ListeO } from "../atelier/dessin";
import { texHalo, texHaloChaud } from "../atelier/toile";
import { PI, alea, borne, fen, k01, lisse, mel, pt, sursaut, tr, type V3 } from "../fleurs/poses";
import { FOULE, R_PEL, gens, pelote, saison, sqDe } from "./acteurs";
import { COL, E_MUR, FACADE, FAUTEUIL, GUIRLANDES, LINA_Z, PASSE, S_AVANT, S_FOND, S_H, S_X, pointG, sapin, solRue, tendue } from "./decors";
import { ROUGE, boucles, corde, melFil, pasEgaux, pend, tendu } from "./fil";
import { DEVANT, DIR_FIL, E, FILE_X, LINA_F, filFile, glissade, seg, t, vecu, versCol, type Donnees, type Plan } from "./histoire";
import { add, dist, mv, poignet, type SqP } from "./outils";

export type Cam = { pos: V3; look: V3; fov: number };
/** Le nœud du poignet : c'est de là que part le fil. */
export const nud = (sq: SqP, c: "g" | "d"): V3 => poignet(sq, c, [c === "g" ? 0.25 : -0.25, -0.3, 0.05]);
const loin = (a: V3, dir: V3, l: number): V3 => [a[0] + dir[0] * l, a[1] + dir[1] * l, a[2] + dir[2] * l];
const plaque = (L: ListeO, p: V3, cam: V3, w: number, h: number, op: number, o: { additif?: boolean; chaud?: boolean; brut?: number } = {}): void => {
  if (op < 0.03 || dist(p, cam) < 0.7) return;
  L.p.push({ m: tr(null, p, [0, Math.atan2(cam[0] - p[0], cam[2] - p[2]), 0], [w, h, 1]), tex: o.chaud ? texHaloChaud() : texHalo(), alpha: true, additif: o.additif, opac: Math.round(op * 20) / 20, brut: o.brut ?? 0.85 });
};
/** Buée de la respiration : petites volutes devant une bouche. */
function buee(L: ListeO, T: number, sq: SqP | undefined, cam: V3, g = 0): void {
  if (!sq) return;
  for (let i = 0; i < 3; i++) { const u = (T * 0.45 + g + i * 0.09) % 1; if (u > 0.55) continue; const k = u / 0.55, p = pt(sq.tete, [0.06 * i, 0.16 + 0.1 * k, 0.55 + 0.5 * k]); plaque(L, p, cam, 0.16 + 0.34 * k, 0.14 + 0.26 * k, 0.2 * Math.sin(PI * k)); }
}
/** Étincelles rouges et dorées. */
function etincelles(L: ListeO, T: number, t0: number, p: V3, n: number, v = 1.6, c = ["#FF4A3A", "#FFD27A"], vie = 0.6): void {
  const u = (T - t0) / vie;
  if (u < 0 || u > 1) return;
  for (let i = 0; i < n; i++) { const q = Math.round(t0 * 50) + i, a = alea(q * 3) * 2 * PI, b = alea(q * 5) * 2 - 1, w = v * (0.3 + 0.9 * alea(q * 7)), s = T - t0, e = 0.05 * (1 - u) * (0.5 + alea(q)); sp(L, [p[0] + Math.cos(a) * w * s, p[1] + (b + 0.3) * w * s - 1.4 * s * s, p[2] + Math.sin(a) * w * s], [e, e, e], c[i % c.length], "lum", undefined, null, 2.4); }
}
/** Flocons : assez gros pour se lire, jamais collés à l'objectif. */
function flocons(L: ListeO, T: number, cam: Cam, n: number, v = 1.1, tetes: V3[] = [], zMax = 1e9): void {
  const m = mv(cam.pos, cam.look, 0.6), S = liste();
  neige(S, T, { c: [m[0], m[1] + 0.6, m[2] - 2], s: [11, 9, 15] }, n, v);
  for (const b of S.b) { const e = b.m.elements; const q: V3 = [e[12], e[13], e[14]]; if (dist(q, cam.pos) > 1.3 && q[2] < zMax && !tetes.some((h) => devantVisage(q, h, cam.pos))) L.b.push(b); }
}
/** Un flocon entre l'objectif et un visage : on ne le dessine pas. */
const devantVisage = (q: V3, h: V3, c: V3): boolean => {
  const D = dist(h, c), u: V3 = [(h[0] - c[0]) / D, (h[1] - c[1]) / D, (h[2] - c[2]) / D], a = (q[0] - c[0]) * u[0] + (q[1] - c[1]) * u[1] + (q[2] - c[2]) * u[2];
  if (a < 0.1 || a > D + 0.3) return false;
  const k = D / a; return dist([c[0] + (q[0] - c[0]) * k, c[1] + (q[1] - c[1]) * k, c[2] + (q[2] - c[2]) * k], h) < 0.85;
};
/** Gerbe de neige soulevée par la glissade : jetée de part et d'autre, retombée calculée. */
function gerbe(L: ListeO, d: Donnees, T: number, cam: V3, plan: Plan, depuis = -9): void {
  const dt = 1 / 90, k0 = Math.floor(T / dt);
  for (let k = 0; k < 70; k++) {
    const te = (k0 - k) * dt, a = T - te, i = k0 - k;
    if (te < depuis) break;
    const p = glissade(d, te, plan);
    for (const s of [-1, 1]) {
      const q = i * 2 + (s > 0 ? 1 : 0), v = 1.6 + 2.6 * alea(q * 3), x = p[0] + s * (0.34 + v * a), z = p[2] + 0.35 + (2.5 + 3.5 * alea(q * 7)) * a, y = p[1] + 0.1 + (2.0 + 2.9 * alea(q * 5)) * a - 6.5 * a * a;
      if (y < solRue(x, z) || dist([x, y, z], cam) < 0.8) continue;
      const e = 0.05 + 0.13 * alea(q * 11);
      bx(L, [x, y, z], [e, e, e], "#F4F9FF", "neige", [q, a * 9, q * 2], null, undefined, false);
    }
    if (k % 5 === 0) { const s = i % 10 < 5 ? 1 : -1; plaque(L, [p[0] + s * (0.5 + 1.6 * a), p[1] + 0.35 + 0.9 * a, p[2] - 0.3], cam, 0.7 + 2.2 * a, 0.6 + 1.6 * a, 0.42 * (1 - a / 0.8)); }
  }
  // le sillon derrière elle
  for (let k = 1; k < 34; k++) { const te = T - k * 0.045; if (te < depuis) break; const a = glissade(d, te, plan), b = glissade(d, te - 0.045, plan); for (const x of [-0.3, 0.3]) tube(L, [a[0] + x, solRue(0, a[2]) + 0.0, a[2]], [b[0] + x, solRue(0, b[2]) + 0.0, b[2]], 0.17, "#B9CCE8", "neige"); }
}
const COUL = ["#FFC24A", "#FFE9A8", "#7AD8C0", "#FF9ACB", "#8AB8FF"];
/** Ampoules des guirlandes ; `on(i)` = éclat 0..1 de la guirlande i. */
function guirlandes(L: ListeO, on: (i: number) => number, T: number, cam: V3, ou: string): void {
  GUIRLANDES.forEach((g, i) => {
    if (!tendue(ou, i)) return;
    const k = on(i);
    for (let j = 0; j <= 14; j++) {
      const p = pointG(g, j / 14), q: V3 = [p[0], p[1] - 0.12, p[2]];
      if (dist(q, cam) < 0.9) continue;
      const v = k * (0.82 + 0.18 * Math.sin(T * 5 + i * 2 + j * 1.7));
      sp(L, q, [0.17, 0.21, 0.17], COUL[(i + j) % 5], k > 0.02 ? "lum" : "lisse", undefined, null, 0.5 + 2.1 * v);
      if (k > 0.3 && j % 2 === 0) plaque(L, q, cam, 0.85, 0.85, 0.24 * v, { additif: true, chaud: true });
    }
  });
}
const SAPINS: V3[] = [[-3.3, 9.4, 3.2], [3.3, -9.2, 3.4], [-3.3, -8.6, 2.9], [3.2, -15.5, 3.3], [-3.3, -20.5, 3.4], [3.3, 16.5, 3.2]];
function sapinsLumineux(L: ListeO, T: number, on: (i: number) => number): void {
  SAPINS.forEach(([x, z, h], i) => { const k = on(i); if (k < 0.02) return; for (let j = 0; j < 16; j++) { const u = j / 16, a = j * 2.4 + i, r = h * 0.27 * (1 - u * 0.86); sp(L, [x + Math.cos(a) * r, solRue(0, z) + h * (0.22 + 0.74 * u), z + Math.sin(a) * r], [0.11, 0.11, 0.11], COUL[j % 5], "lum", undefined, null, (0.6 + 1.8 * k) * (0.8 + 0.2 * Math.sin(T * 4 + j))); } });
}
/** La lumière du col : une fenêtre minuscule, là-haut (elle descend quand papa redescend). */
function lueur(L: ListeO, cam: V3, k: number, p: V3 = COL, T = 0): void {
  if (k < 0.02) return;
  const s = 0.8 + 0.2 * Math.sin(T * 3);
  sp(L, p, [1.1, 1.1, 1.1], "#FFD27A", "lum", undefined, null, 2.4 * k); plaque(L, p, cam, 9 * s, 9 * s, 0.5 * k, { additif: true, chaud: true });
}
// ------------------------------------------------------------------ La toile du coiffeur
type Toile = Array<{ m: keyof SqP; q: V3; a: V3; g: number }>;
const toiles = new Map<string, Toile>();
/** Deux cents fils : attachés à lui, tendus vers les murs, le plafond, la porte. Aucun ne passe devant un visage. */
function toileDe(d: Donnees, plan: "salon" | "mardi", yeux: V3[]): Toile {
  const c = toiles.get(plan);
  if (c) return c;
  const T0 = E(d).c[plan] + 0.9, sq = sqDe(d, T0, "coiffeur")!, cl = sqDe(d, T0, "cliente"), R: Toile = [];
  const visages = [pt(sq.tete, [0, 0.35, 0.3]), pt(sq.tete, [0.3, 0.2, 0.3]), pt(sq.tete, [-0.3, 0.2, 0.3]), ...(cl && plan === "salon" ? [pt(cl.tete, [0, 0.4, 0.2])] : [])];
  const membres: Array<[keyof SqP, V3]> = [["torse", [0.5, 0.8, 0]], ["torse", [-0.5, 0.8, 0]], ["torse", [0.5, 0.4, 0]], ["torse", [-0.5, 0.4, 0]], ["torse", [0, 0.2, -0.25]], ["bassin", [0.45, 0, 0]], ["bassin", [-0.45, 0, 0]], ["brasG", [0.2, -0.2, 0]], ["brasD", [-0.2, -0.2, 0]], ["coudeD", [-0.2, -0.2, 0]], ["jambeG", [0.22, -0.3, 0]], ["jambeD", [-0.22, -0.3, 0]], ["genouG", [0.2, -0.2, 0]], ["genouD", [-0.2, -0.2, 0]], ["piedG", [0.2, 0, 0.1]], ["piedD", [-0.2, 0, 0.1]]];
  for (let i = 0; R.length < 200 && i < 900; i++) {
    const [m, q] = membres[i % membres.length], s = q[0] >= 0 ? 1 : -1, r = alea(i * 3), h = 0.7 + 4.0 * alea(i * 7), z = S_FOND + 0.25 + (S_AVANT - S_FOND - 0.6) * alea(i * 11);
    const a: V3 = r < 0.56 ? [(alea(i * 5) > 0.12 ? s : -s) * (S_X - 0.17), h, z] : r < 0.84 ? [s * S_X * alea(i * 13), S_H - 0.02, z] : [s * S_X * alea(i * 17), h, S_FOND + 0.2];
    const b = pt(sq[m] as SqP["torse"], q);
    let ok = true;
    for (let k = 0; k <= 24 && ok; k++) { const p = mv(b, a, k / 24); for (const v of visages) for (const o of yeux) for (let j = 0; j <= 12 && ok; j++) if (dist(p, mv(v, o, j / 12)) < 0.3 - 0.17 * (j / 12)) ok = false; if (dist(p, yeux[0]) < 0.9 || dist(p, yeux[1] ?? yeux[0]) < 0.9) ok = false; }
    if (ok) R.push({ m, q, a, g: i });
  }
  toiles.set(plan, R);
  return R;
}
export const YEUX_SALON: V3[] = [[0.75, 2.2, 5.9], [0.3, 2.5, 5.1]], YEUX_MARDI: V3[] = [[0.95, 2.95, 3.0], [0.85, 3.0, 2.7]];
function toile(L: ListeO, d: Donnees, T: number, plan: "salon" | "mardi", cam: V3): void {
  const sq = sqDe(d, T, "coiffeur");
  if (!sq) return;
  for (const f of toileDe(d, plan, plan === "salon" ? YEUX_SALON : YEUX_MARDI)) {
    const b = pt(sq[f.m] as SqP["torse"], f.q), v = 0.012 * Math.sin(T * 41 + f.g), m = mv(b, f.a, 0.5), e = 0.02 + 0.012 * alea(f.g);
    const M: V3 = [m[0], m[1] + v, m[2]], ep = (p: V3) => Math.max(e, 0.0024 * dist(p, cam));
    tube(L, b, M, ep(m), ROUGE, "lum", 0.8 + 0.5 * alea(f.g * 3)); tube(L, M, f.a, ep(m), ROUGE, "lum", 0.8 + 0.5 * alea(f.g * 3));
    sp(L, f.a, [0.09, 0.09, 0.09], "#E8C060", "metal");
  }
}
// ------------------------------------------------------------------ La pelote
export function dessinePelote(L: ListeO, d: Donnees, T: number, cam: V3, neigeux = true): V3 {
  const { c, r, tour } = pelote(d, T), M = tr(null, c, [tour, 0.3, -tour * 0.8]), D = 2 * r * 0.955;
  sp(L, [0, 0, 0], [D, D, D], "#A80A1E", "laine", undefined, M);
  const fin = Math.max(0.042, 0.003 * dist(c, cam));
  for (let i = 0; i < 40; i++) { // écheveaux : faisceaux de trois brins parallèles, dans tous les sens
    const A = tr(M, [0, 0, 0], [alea(i * 3) * 6.3, alea(i * 5) * 6.3, alea(i * 7) * 6.3]), n = 26;
    for (let k = 0; k < 2; k++) { const h = (k - 0.5) * 0.075 + (alea(i * 11) - 0.5) * 0.7 * r, rr = Math.sqrt(Math.max(0.05, r * r - h * h)) * (0.985 + 0.03 * alea(i)); let p0: V3 | null = null; for (let j = 0; j <= n; j++) { const a = (j / n) * 2 * PI, p = pt(A, [Math.cos(a) * rr, h, Math.sin(a) * rr]); if (p0) tube(L, p0, p, fin * 1.45, i % 4 === 0 ? "#FF4250" : i % 3 ? "#E81A30" : "#C80E24", "laine"); p0 = p; } }
  }
  if (neigeux) for (let i = 0; i < 26; i++) { const a = i * 2.4, u = 0.25 + 0.72 * alea(i * 3), s = Math.sqrt(1 - u * u); sp(L, [c[0] + Math.cos(a) * s * r, c[1] + u * r, c[2] + Math.sin(a) * s * r], [0.17, 0.08, 0.17], "#F4F8FF", "neige"); }
  return c;
}
/** Objets accrochés au fil bien tendu, selon la saison : la vie s'est organisée autour. */
function surLeFil(L: ListeO, P: V3[], i: number, T: number): void {
  const a = pasEgaux(P, 60, 0.18);
  const q = (k: number): V3 => a[Math.min(60, Math.round(k))];
  if (i === 0 || i === 3) for (let k = 5; k < 26; k++) { const p = q(k * 0.8), e = 0.1 + 0.2 * alea(k + i * 9); cy(L, [p[0], p[1] - e / 2 - 0.02, p[2]], [0.045, e, 0.045], "#DDF0FF", "lisse", undefined, null, undefined, false); if (k % 2) sp(L, [p[0], p[1] + 0.035, p[2]], [0.13, 0.07, 0.13], "#F4F8FF", "neige"); }
  if (i === 1) { // la lessive
    [["#F6C92E", 0.16], ["#8AC8E8", 0.42], ["#F4EFE2", 0.3], ["#22B4B4", 0.16], ["#B89AE0", 0.4]].forEach(([c, l], j) => { const p = q(5 + j * 3.2), b = 0.14 * Math.sin(T * 2.4 + j); const M = tr(null, p, [b, Math.atan2(COL[0] - p[0], COL[2] - p[2]) + PI / 2, 0]); bx(L, [0, -0.24 - 0.1 * (j % 2), 0], [l as number, 0.42 + 0.2 * (j % 2), 0.03], c as string, "tissu", undefined, M, undefined, false); for (const s of [-1, 1]) bx(L, [s * 0.06, 0.0, 0], [0.035, 0.12, 0.05], "#C8A070", "bois", undefined, M, undefined, false); });
  }
  if (i === 2) { const p = q(8), M = tr(null, [p[0], p[1] + 0.12, p[2]], [0, 1.0 + 0.3 * Math.sin(T * 3), 0.05 * Math.sin(T * 20)]); sp(L, [0, 0.02, 0], [0.24, 0.22, 0.32], "#4A7AB8", "tissu", undefined, M); sp(L, [0, 0.16, 0.13], [0.17, 0.17, 0.17], "#4A7AB8", "tissu", undefined, M); bx(L, [0, 0.15, 0.24], [0.04, 0.04, 0.09], "#F0A83A", "lisse", undefined, M, undefined, false); bx(L, [0, 0.04, -0.22], [0.1, 0.03, 0.2], "#36609A", "tissu", [0.3, 0, 0], M, undefined, false); for (const s of [-1, 1]) sp(L, [s * 0.06, 0.18, 0.19], [0.035, 0.035, 0.035], "#1A1A22", "lisse", undefined, M); for (let k = 0; k < 6; k++) { const r = q(12 + k * 1.7); bx(L, [r[0], r[1] - 0.09, r[2]], [0.15, 0.17, 0.02], ["#D8893A", "#B8642E", "#E8B84A"][k % 3], "mat", [0.2, k, 0.4 * Math.sin(T * 3 + k)], null, undefined, false); } }
}
/** Le fil de la nuit du 24 : droit jusqu'au col ; à la rupture, il s'effondre et zigzague dans la neige. */
export function filNuit(d: Donnees, T: number, mains: V3 | null): { P: V3[]; mou: number } {
  const e = E(d), tau = vecu(d, T), k = tau <= 0 ? 0 : borne(tau / 0.5), P: V3[] = [];
  for (let z = FOULE[FOULE.length - 1].z + 0.6; z > -0.8; z -= 0.45) P.push(filFile(z));
  const n = 70;
  for (let i = 0; i <= n; i++) P.push(versCol((i / n) ** 2.4));
  void mains; void e;
  if (k <= 0) return { P, mou: 0 };
  const chute = k * k, Q = P.filter((p) => p[2] > -70).map((p, i): V3 => { const s = solRue(p[0], p[2]) + 0.05, y = Math.max(s, mel(p[1], s, chute) + 0.5 * Math.sin(p[2] * 1.4 + tau * 14) * (1 - k) * k * 3), m = lisse(k); return [p[0] + m * 0.42 * Math.sin(p[2] * 1.9 + 1.3 * alea(i)), y, p[2] + m * 0.3 * Math.cos(p[2] * 2.3)]; });
  return { P: Q, mou: k };
}
/** Fil détendu du plan « tout mou » : du poignet gauche au sol, boucles, puis la rue qui monte. */
const filMou = (a: V3, ph = 0, mou = 1): V3[] => boucles(a, [0.15, 0, -9], mou, { r: 0.42, tours: 7, ph, sol: solRue, n: 190, chute: 0.24 });
/** Le fil dans l'entrée : du poignet, au sol, jusque sous la porte. `file` = longueur déjà avalée. */
export function filEntree(d: Donnees, T: number, a: V3): { P: V3[]; file: number } {
  const e = E(d), u = Math.max(0, T - e.part), tic = 0.05 * k01(T, e.tic, e.tic + 0.1) + 0.05 * k01(T, e.tic + 0.42, e.tic + 0.5);
  const file = tic + 0.14 * u + 0.36 * u ** 2.3, fin = e.ouvre - e.part, m = 1 - 0.94 * lisse(borne(u / fin)) ** 0.9 - 0.03 * (tic > 0.04 ? 1 : 0);
  return { P: boucles(a, [0.12, 0, E_MUR - 0.35], m, { r: 0.44, tours: 5, ph: -file * 0.42, n: 180, chute: 0.26, ep: 0.055 }), file };
}
/** Flammes et poudreuse : gros nuage de neige soulevé par une chute. */
function nuage(L: ListeO, cam: V3, tau: number, p: V3, g: number, k = 1): void {
  if (tau < 0) return;
  for (let i = 0; i < 4; i++) { const u = borne(tau / (1.3 + 0.5 * alea(g + i))), a = alea(g * 3 + i) * 2 * PI, r = 0.35 + 1.25 * Math.sqrt(u); plaque(L, [p[0] + Math.cos(a) * r * 0.8, p[1] + 0.2 + 0.75 * Math.sqrt(u) * (0.4 + alea(g + i * 5)), p[2] + Math.sin(a) * r * 0.5], cam, (0.7 + 1.9 * u) * k, (0.6 + 1.5 * u) * k, 0.5 * Math.min(1, tau * 9) * (1 - u) ** 0.8); }
}
/** Poussière en suspension : jamais collée à l'objectif ni devant un visage (sinon on croit qu'il neige dedans). */
function grains(L: ListeO, T: number, zone: { c: V3; s: V3 }, n: number, c: string, v: number, cam: V3, tetes: V3[]): void {
  const S = liste(); poussiere(S, T, zone, n, c, v);
  for (const b of S.b) { const m = b.m.elements, q: V3 = [m[12], m[13], m[14]]; if (dist(q, cam) > 3 && !tetes.some((h) => devantVisage(q, h, cam))) L.b.push(b); }
}

export function effets(d: Donnees, T: number, cam: Cam, ou: string): ListeO {
  const L = liste(), s = seg(d, T), e = E(d), C = cam.pos, sq = (id: string) => sqDe(d, T, id), lina = sq("lina");
  const tetes = gens(d, T).filter((a) => !a.figurant).map((a) => pt((a.sq as SqP).tete, [0, 0.45, 0.4])) as V3[];
  const rue = ["jour", "gris", "or", "nuit", "fete"].includes(ou);
  if (rue) {
    const vil = (i: number) => (s === "ville" || s === "lache" ? k01(T, e.c.ville + 0.1 + 0.12 * i, e.c.ville + 0.3 + 0.12 * i) * (T > e.rupture ? 0.55 + 0.45 * Math.exp(-(T - e.rupture) * 6) : 1) : s === "mou" || s === "fini" ? 0.3 : s === "attrape" ? 0.34 : s === "renfort" ? 0.45 : ou === "fete" ? 1 : 0);
    guirlandes(L, vil, T, C, ou); if (ou === "nuit" || ou === "fete") sapinsLumineux(L, T, (i) => Math.max(ou === "fete" ? 1 : 0.35, vil(i)));
    flocons(L, T, cam, s === "mou" || s === "fini" ? 130 : ou === "or" ? 40 : 90, s === "mou" || s === "fini" ? 0.55 : 1.1, tetes);
  }
  if (ou === "nuit") lueur(L, C, 1, s === "fini" || s === "mou" ? mv([COL[0] + 3, COL[1] - 3, COL[2] + 20], [COL[0] + 7, COL[1] - 14, COL[2] + 34], k01(T, e.c.mou, e.c.rentre)) : COL, T);
  if (ou === "salon") grains(L, T, { c: [0, 2.6, 0.6], s: [6, 4, 6] }, 40, "#FFF0D0", 1.2, C, tetes);
  if (ou === "chambre") { grains(L, T, { c: [0, 2.2, -0.6], s: [5, 3.4, 3] }, 26, "#C8D8FF", 1.0, C, tetes); rai(L, [0.3, 3.4, -2.5], [0.1, 0.8, -1.2], 1.3, C, 0.12); }
  if (ou === "entree-jour") { flocons(L, T, { ...cam, look: [0, 1.6, -7] }, 60, 1.1, tetes, E_MUR - 0.1); grains(L, T, { c: [0, 2.2, -0.4], s: [4, 3.4, 3] }, 30, "#FFF0D0", 1.1, C, tetes); }
  if (ou === "entree-nuit") grains(L, T, { c: [0, 2.0, 0.4], s: [4.6, 3.6, 4] }, 14, "#C8D8FF", 0.8, C, tetes);
  switch (s) {
    case "traine": case "embarquee": case "panneau": case "chaussettes": {
      if (lina) { const a = nud(lina, "d"), b = loin(a, DIR_FIL[s], 60); corde(L, tendu(a, b, T, { amp: 0.028, n: 70 }), C, { ep: 0.085, lum: 1.3, glisse: 0 }); gerbe(L, d, T, C, s, s === "panneau" ? e.c.panneau - 0.6 : -9); }
      if (s === "embarquee" || s === "chaussettes") for (let i = 0; i < 16; i++) { const u = (alea(i) + T * 2.6) % 1, p = devant(cam, (i % 2 ? -1 : 1) * (0.55 + 0.7 * alea(i * 3)), -0.9 + 1.6 * alea(i * 5), 1.6 + 2 * u); sp(L, p, [0.05, 0.05, 0.05], "#FFFFFF", "neige"); }
      break;
    }
    case "noeud": {
      const r = sq("roux"), g = sq("gosse");
      if (!r || !g) break;
      const a = nud(g, "d"), N = nud(r, "g"), q = borne((T - e.fouet + 0.1) / (e.serre - e.fouet + 0.1)), se = k01(T, e.serre - 0.1, e.serre + 0.05);
      if (T < e.serre) {
        const H: V3[] = [], bl = pt(r.coudeG, [0.6, -0.1, 0.35]);
        for (let i = 0; i <= 14; i++) { const u = i / 14; H.push([mel(a[0], bl[0], u), mel(a[1], bl[1], u) + 0.42 * Math.sin(PI * u) * (1 - 0.6 * q), mel(a[2], bl[2], u) + 0.18 * Math.sin(PI * u * 2 + T * 9) * (1 - q)]); }
        for (let i = 0; i <= 54; i++) { const u = i / 54, w = 2 * PI * 3 * u + 0.6, rr = 0.36 - 0.06 * u; H.push(pt(r.coudeG, [Math.cos(w) * rr, -0.18 - 0.17 * u, Math.sin(w) * rr])); }
        corde(L, pasEgaux(H, 110, q), C, { ep: 0.055, lum: 1.35, pres: 9, glisse: T * 1.4 });
      } else { corde(L, melFil(pend(a, N, 0.2, 20), tendu(a, N, T, { n: 20, amp: 0.012 }), k01(T, e.serre + 0.05, e.serre + 0.35)), C, { ep: 0.055, lum: 1.35, pres: 9 }); void se; }
      etincelles(L, T, e.serre, N, 26, 1.5); etincelles(L, T, e.fouet, a, 12, 1.0);
      buee(L, T, r, C); 
      break;
    }
    case "tirent": {
      const r = sq("roux"), g = sq("gosse"), da = sq("dame");
      if (r && g && T < e.arrive + 0.02) corde(L, tendu(nud(r, "d"), nud(g, "d"), T, { amp: 0.035, n: 40 }), C, { ep: 0.07, lum: 1.35 });
      if (g && r) { const a = nud(r, "d"), b = nud(g, "d"); for (let i = 0; i < 5; i++) etincelles(L, T, e.arrive + 0.01 * i, mv(a, b, i / 4), 14, 2.0, ["#FF4A3A", "#FFD27A", "#FFFFFF"], 0.8); }
      if (da) corde(L, tendu(nud(da, "d"), [-9, nud(da, "d")[1] + 0.5, -14], T, { amp: 0.03, n: 40, g: 3 }), C, { ep: 0.06, lum: 1.3 });
      // les talons soulèvent la neige
      if (r && T > e.decroche && T < e.arrive + 0.5) for (let k = 0; k < 40; k++) { const te = Math.floor(T * 60) / 60 - k / 60, a = T - te; if (te < e.decroche || te > e.arrive) continue; const p = pt(sqDe(d, T, "roux")!.piedG, [0, 0, 0.3]), v = 1.2 + 2.2 * alea(k * 3 + Math.round(te * 60)), z = p[2] - 0.0 - 6 * a * 0.9, y = solRue(0, z) + 0.05 + v * a - 6 * a * a; if (y > solRue(0, z)) { const w = 0.05 + 0.1 * alea(Math.round(te * 60)); bx(L, [p[0] + (alea(Math.round(te * 60) * 3) - 0.5) * 2.4 * a, y, z + 6 * a], [w, w, w], "#F4F9FF", "neige", [k, k, 0], null, undefined, false); } }
      break;
    }
    case "promet": {
      if (!lina) break;
      const w = nud(lina, "d"), S: V3 = [-2.0, 1.9, -26], q = k01(T, e.entre, e.prend + 0.02), te = k01(T, e.sec - 0.1, e.sec + 0.05), onde = (1 - te) * (0.3 + 0.7 * (1 - k01(T, e.prend, e.sec)));
      if (te >= 1) { corde(L, tendu(w, S, T, { amp: 0.03, n: 50 }), C, { ep: 0.075, lum: 1.35 }); }
      else { const P: V3[] = []; for (let i = 0; i <= 80; i++) { const u = i / 80, l = (1 - u) ** 1.6, x = Math.min(1, u * 9) * Math.min(1, (1 - u) * 6); P.push([mel(w[0], S[0], 1 - l) + 0.34 * onde * x * Math.sin(u * 26 + T * 12), mel(w[1], S[1], 1 - l) + 0.3 * onde * x * Math.sin(u * 19 + T * 9), mel(w[2], S[2], 1 - l)]); } corde(L, pasEgaux(P.reverse(), 190, 1, 0).slice(0, Math.max(2, Math.round(190 * mel(0.72, 1, q)))), C, { ep: 0.07, lum: 1.35, glisse: -T * 3 }); }
      etincelles(L, T, e.prend + 0.04, w, 20, 1.4);
      if (T > e.fesses) for (let i = 0; i < 26; i++) { const a = T - e.fesses - 0.012 * i; if (a < 0 || a > 0.7) continue; const z = 0.3 - 7 * (e.fesses + 0.012 * i - e.fesses); bx(L, [0.7 * (alea(i) - 0.5) + 1.2 * (alea(i * 3) - 0.5) * a * 2, 0.15 + 2.2 * alea(i * 5) * a - 5 * a * a, z], [0.08, 0.08, 0.08], "#F4F9FF", "neige", [i, i, 0], null, undefined, false); }
      break;
    }
    case "sonne": {
      const c = sq("copine");
      if (lina && c) { const a = nud(lina, "d"), b = nud(c, "g"), k = k01(T, e.ding, e.ding + 0.3); corde(L, k <= 0 ? tendu(a, b, T, { amp: 0.03, n: 26 }) : melFil(tendu(a, b, T, { amp: 0, n: 26 }), pend(a, b, 0.42, 26), k), C, { ep: 0.07, lum: 1.3 }); }
      const S: V3 = [FACADE - 0.14, solRue(0, 5) + 1.42, 5.0];
      if (T > e.ding) for (let i = 0; i < 3; i++) { const u = ((T - e.ding) * 2.2 - i * 0.22) % 1.2; if (u > 0 && u < 1 && T < e.ding + 0.9) for (let j = 0; j < 14; j++) { const a = (j / 14) * 2 * PI, r = 0.3 + 0.6 * u; sp(L, [S[0] - 0.08, S[1] + 0.2 + Math.sin(a) * r, S[2] + Math.cos(a) * r], [0.05 * (1 - u), 0.05 * (1 - u), 0.05 * (1 - u)], "#FFE9A8", "lum", undefined, null, 2); } }
      eclats(L, T, e.ding + 0.05, [FACADE - 0.6, solRue(0, 4.6) + 5.6, 4.8], { n: 34, v: 1.0, dir: [-0.3, 0, 0], c: ["#F4F9FF"], k: "neige", e: 0.3, sol: solRue(0, 4.8), plat: false, g: 7 });
      if (T < e.ding) gerbe(L, d, T, C, "sonne", 1e9);
      buee(L, T, lina, C);
      break;
    }
    case "salon": case "mardi": {
      toile(L, d, T, s, C);
      const m = sq("mardi"), c = sq("coiffeur");
      if (m && c && T > e.clac - 0.3) { const a = nud(m, "g"), b = nud(c, "g"), q = k01(T, e.clac - 0.24, e.clac), P = melFil(pend(a, b, -0.3 * (1 - q), 24), tendu(a, b, T, { amp: 0.03, n: 24 }), k01(T, e.clac, e.clac + 0.12)); corde(L, pasEgaux(P, 60, q), C, { ep: 0.06, lum: 1.5, glisse: T * 2 }); etincelles(L, T, e.clac, b, 34, 2.0); }
      break;
    }
    case "vieux": case "depart": {
      if (s === "vieux" && lina) { const a = nud(lina, "g"), v = tendu(a, COL, T, { amp: 0.014, n: 80 }); corde(L, v, C, { ep: 0.062, lum: 1.15, vieux: true, pres: 6 }); buee(L, T, lina, C); }
      if (s === "depart") {
        const p = sq("papa");
        if (lina && p) { const a = nud(lina, "g"), b = nud(p, "d"), q = k01(T, e.noue - 0.5, e.noue); if (q > 0.01 && T < e.noue + 0.05) { const H: V3[] = []; for (let i = 0; i <= 90; i++) { const u = i / 90, w = 2 * PI * 2.5 * u + T * 3, r = 0.42 * (1 - 0.35 * u), c = mv(a, b, u); H.push([c[0] + Math.cos(w) * r * 0.35, c[1] + Math.sin(w) * r, c[2] + Math.cos(w) * r]); } corde(L, pasEgaux(H, 120, q), C, { ep: 0.055, lum: 1.5, glisse: T * 2, pres: 9 }); } if (T >= e.noue) { corde(L, pend(a, b, 0.24 * (1 - 0.4 * k01(T, e.noue, e.noue + 0.4)), 18), C, { ep: 0.055, lum: 1.5, pres: 9 }); } etincelles(L, T, e.noue, mv(a, b, 0.5), 40, 1.5, ["#FF4A3A", "#FFD27A"], 0.9); buee(L, T, p, C, 0.4); }
        buee(L, T, lina, C);
      }
      break;
    }
    case "saisons": {
      const u = saison(d, T);
      if (lina) { const P = tendu(nud(lina, "g"), COL, T, { amp: 0.012, n: 90 }); corde(L, P, C, { ep: 0.06, lum: 1.2 }); surLeFil(L, P, u.i, T); }
      if (u.i === 0 || u.i === 3) flocons(L, T, cam, 130, 1.8, tetes);
      if (u.i === 1) feuilles(L, T, { c: [-1.5, 3, LINA_Z + 1.5], s: [7, 7, 8] }, 34, ["#FFD0E0", "#FFFFFF", "#FFB8D0"], 0.8);
      if (u.i === 2) feuilles(L, T * 1.4, { c: [-1.5, 3, LINA_Z + 1.5], s: [7, 7, 8] }, 44, undefined, 1.4);
      break;
    }
    case "dort": {
      if (lina) { const a = nud(lina, "g"); corde(L, [...tendu(a, PASSE, T, { amp: 0.006, n: 20 }), ...tendu(PASSE, COL, T, { amp: 0.004, n: 60 }).slice(1)], C, { ep: 0.055, lum: 1.45 }); }
      lueur(L, C, 0.8, COL, T);
      for (let i = 0; i < 3; i++) { const u = (T * 0.32 + i / 3) % 1; if (lina) { const p = pt(lina.tete, [0.1 + 0.3 * u, 0.9 + 0.9 * u, 0.3]); void p; } }
      break;
    }
    case "coupe": case "non": {
      if (lina) { const a = nud(lina, "g"); const h = pt(lina.coudeG, [0, -0.5, 0]); void h; corde(L, tendu(a, COL, T, { amp: 0.012, n: 90 }), C, { ep: 0.062, lum: 1.2, vieux: true, pres: 6 }); buee(L, T, lina, C); }
      break;
    }
    case "attrape": {
      if (lina) {
        const k = k01(T, e.saisit - 0.05, e.saisit + 0.05), a = nud(lina, "g"), h = poignet(lina, "g", [0, -0.5, 0]), h2 = poignet(lina, "d", [0, -0.5, 0]);
        if (k <= 0) corde(L, tendu(a, COL, T, { amp: 0.014, n: 90 }), C, { ep: 0.062, lum: 1.45, vieux: true, pres: 6 });
        else { corde(L, tendu(h, COL, T, { amp: 0.03 * k01(T, e.saisit, e.saisit + 0.4), n: 90 }), C, { ep: 0.062, lum: 1.6, vieux: true, pres: 6 }); corde(L, tendu(h2, h, T, { amp: 0, n: 6 }), C, { ep: 0.062, lum: 1.6 }); corde(L, pend(a, h2, 0.12, 12), C, { ep: 0.055, lum: 1.4 }); }
        buee(L, T, lina, C);
      }
      break;
    }
    case "renfort": case "ville": case "lache": {
      const f = filNuit(d, T, null), amp = T < e.rupture ? (s === "renfort" ? 0.02 : 0.03 + 0.03 * k01(T, e.c.ville, e.rupture)) : 0;
      let P = f.P;
      if (s === "renfort") P = P.filter((p) => p[2] < (T > e.vois ? 3.4 : T > e.coif ? 1.9 : 0.35)); // le bout qui dépasse des mains
      P = P.map((p, i): V3 => [p[0] + amp * Math.sin(T * 63 + p[2] * 2.1), p[1] + amp * Math.sin(T * 79 + p[2] * 1.3 + i), p[2]]);
      corde(L, P, C, { ep: s === "ville" ? 0.11 : 0.07, lum: s === "ville" ? 2.0 : 1.7 - 0.7 * f.mou, pres: 5.5 });
      if (s === "ville" || (s === "lache" && T < e.rupture)) for (let z = -2; z > -120; z *= 1.32) { const u = (DEVANT[2] - z) / (DEVANT[2] - COL[2]), p = versCol(u); plaque(L, p, C, 0.6 + 0.016 * -z, 0.6 + 0.016 * -z, 0.3, { additif: true, chaud: true }); }
      if (s !== "renfort") { // la neige glisse des toits
        for (let i = 0; i < 46; i++) { const t0 = e.c.ville + 0.15 + 1.9 * alea(i * 3) + (i % 7) * 0.05, x = (i % 2 ? 1 : -1) * (FACADE - 0.35 - 0.5 * alea(i)), z = 6 - 30 * alea(i * 5), y0 = solRue(0, z) + 5.2; const a = T - t0; if (a < 0) continue; const ys = solRue(0, z); for (let j = 0; j < 5; j++) { const y = y0 - 0.2 * j - 4.6 * a * a, w = 0.25 + 0.3 * alea(i + j); if (y > ys) bx(L, [x + 0.3 * (alea(i * j) - 0.5) - Math.sign(x) * 0.5 * a, y, z + 0.5 * (j - 2)], [w, w * 0.7, w], "#EAF2FF", "neige", [i, j + a * 3, 0], null, undefined, false); } nuage(L, C, a - 1.06, [x - Math.sign(x) * 0.5, ys, z], i, 0.8); }
      }
      if (s === "lache") {
        const tau = vecu(d, T);
        [[LINA_F[0], LINA_F[2] + 0.5, 0], [FILE_X - 0.5, 2.6, 1], [FILE_X + 0.5, 4.1, 2], ...FOULE.map((q, i) => [q.x, q.z + 1.1, i + 3])].forEach(([x, z, i]) => { const t0 = 0.5 + (i as number) * 0.055, a = tau - t0; nuage(L, C, a, [x as number, solRue(0, z as number), z as number], (i as number) * 9, 1.15); if (a > 0) for (let j = 0; j < 9; j++) { const v = 1.6 + 2.6 * alea((i as number) * 7 + j), an = alea((i as number) * 3 + j) * 2 * PI, y = solRue(0, z as number) + 0.1 + v * a - 5 * a * a; if (y > solRue(0, z as number)) { const w = 0.06 + 0.12 * alea(j + (i as number)); bx(L, [(x as number) + Math.cos(an) * 1.5 * a, y, (z as number) + Math.sin(an) * 1.5 * a], [w, w, w], "#F4F9FF", "neige", [j, a * 6, 0], null, undefined, false); } } });
      }
      break;
    }
    case "mou": case "fini": {
      if (lina) { const a = nud(lina, "g"), ti = fen(T, t(d, 8, 10) - 0.25, t(d, 8, 10), t(d, 8, 11), t(d, 8, 11) + 0.4); corde(L, filMou(a, 0.02 * ti, 1 - 0.06 * ti), C, { ep: 0.06, lum: 1.0 - 0.15 * k01(T, e.c.fini, e.c.rentre), pres: 8 }); buee(L, T, lina, C); }
      buee(L, T, sq("voisin"), C, 0.5);
      break;
    }
    case "rentre": {
      if (lina) { const a = nud(lina, "g"), P = boucles(a, [0.05, 0, E_MUR - (T < e.ferme ? 3 : 0.3)], mel(0.35, 0.8, k01(T, e.c.rentre, e.c.bouge)), { r: 0.4, tours: 3.2, ph: 0.2, n: 130, chute: -0.18, ep: 0.055 }); corde(L, P, C, { ep: 0.055, lum: 1.0, pres: 6 }); }
      if (T < e.ferme + 0.3) for (let i = 0; i < 30; i++) { const u = (alea(i) + T * 0.5) % 1; bx(L, [-0.6 + 1.2 * alea(i * 3), 3.4 - 3.2 * u, E_MUR - 0.2 + 1.7 * u * alea(i * 7)], [0.045, 0.045, 0.045], "#F4F9FF", "neige", [i, i, 0], null, undefined, false); }
      break;
    }
    case "bouge": case "glisse": case "retient": {
      if (lina) {
        const f = filEntree(d, T, nud(lina, "g"));
        if (T < e.ouvre + 0.12) corde(L, f.P, C, { ep: 0.06, lum: 1.25, glisse: -f.file, pres: 8 });
        else { const p = pelote(d, T), b: V3 = [p.c[0], p.c[1] - 0.3, p.c[2] + p.r * 0.92]; corde(L, pend(nud(lina, "g"), b, 0.35, 20), C, { ep: 0.06, lum: 1.3 }); }
        for (const [t0, x] of [[e.tic, 0.5], [e.tic + 0.42, 0.42]] as Array<[number, number]>) etincelles(L, T, t0, [x, 0.08, 1.2], 7, 0.5, ["#FFD27A"], 0.5);
      }
      if (s === "retient" && T > e.ouvre - 0.1) dessinePelote(L, d, T, C);
      souslaporte(L, d, T, C);
      if (T > e.ouvre) flocons(L, T, { ...cam, look: [0, 1.8, -5] }, 60, 1.1, tetes, E_MUR - 0.1);
      break;
    }
    case "pelote": case "perdu": {
      const c = dessinePelote(L, d, T, C);
      if (lina && s === "pelote") corde(L, pend(nud(lina, "g"), [c[0] + 0.2, c[1] - 0.35, c[2] + R_PEL * 0.9], 0.55, 26), C, { ep: 0.06, lum: 1.35 });
      if (s === "perdu") corde(L, pend([c[0] + 0.25, c[1] - 0.35, c[2] + R_PEL * 0.88], [0.9, 0.2, 2.6], 0.3, 26), C, { ep: 0.06, lum: 1.35 });
      souslaporte(L, d, T, C); buee(L, T, sq("papa"), C);
      { const S = liste(); neige(S, T, { c: [0, 2.4, -6.4], s: [8, 6, 5.5] }, 110, 1.0); for (const b of S.b) L.b.push(b); }
      break;
    }
    case "calin": {
      const c = dessinePelote(L, d, T, C, false), p = sq("papa");
      if (lina && p) { const a = nud(lina, "g"), k = k01(T, e.contact - 0.2, e.contact + 0.2); if (k < 0.5) corde(L, pend(a, [c[0] - R_PEL * 0.8, c[1], c[2] + 0.3], 0.4, 20), C, { ep: 0.06, lum: 1.35 }); for (let i = 0; i < 16; i++) { const u = (T - e.contact) / 1.1; if (u > 0 && u < 1) { const q = i * 0.39, r = 0.4 + 0.9 * Math.sqrt(u); bx(L, [1.1 + Math.cos(q) * r * 0.8, 1.6 + 0.6 * alea(i) - 1.5 * u * u, -1.0 + Math.sin(q) * r], [0.07, 0.07, 0.07], "#F4F9FF", "neige", [i, u * 5, 0], null, undefined, false); } } }
      { const S = liste(); neige(S, T, { c: [0, 2.4, -6.4], s: [8, 6, 5.5] }, 90, 1.0); for (const b of S.b) L.b.push(b); }
      break;
    }
    case "poignets": {
      const p = sq("papa");
      if (lina && p) { const a = nud(lina, "g"), b = nud(p, "d"); corde(L, pend(a, b, 0.09 + 0.02 * Math.sin(T * 3), 14), C, { ep: 0.06, lum: 1.5, pres: 9, vieux: true }); plaque(L, mv(a, b, 0.5), C, 0.9, 0.9, 0.18, { additif: true, chaud: true }); }
      break;
    }
    case "abonne": case "question": {
      const p = sq("papa");
      if (lina && p) corde(L, pend(nud(lina, "g"), nud(p, "d"), 0.05, 12), C, { ep: 0.06, lum: 1.5 });
      dessinePelote(L, d, T, C, false);
      if (s === "question") { // un fil part de nous
        const k = k01(T, e.encore - 0.12, e.encore + 0.06), v = sursaut(T, e.encore + 0.05, 34, 0.2) * (T > e.encore + 0.05 ? 0.02 : 0), a = devant(cam, 1.25, -1.12, 1.35), b = devant(cam, -1.5, -0.6, 3.4);
        const lac = pend(a, b, 0.32 + 0.02 * Math.sin(T * 2), 30), ten = tendu(a, b, T, { amp: 0.012, n: 30 }); const P = melFil(lac, ten, k).map((q): V3 => [q[0], q[1] + v, q[2]]);
        corde(L, P, C, { ep: 0.032, lum: 1.2 + 0.7 * k, pres: 9 });
      }
      buee(L, T, lina, C);
      break;
    }
  }
  void gens; void sapin; void repere; void add; void S_H; void FAUTEUIL;
  return L;
}
/** La lumière du dehors sous la porte, et l'ombre de deux pieds qui s'y arrêtent. */
function souslaporte(L: ListeO, d: Donnees, T: number, cam: V3): void {
  const e = E(d), o = k01(T, e.ombre - 0.15, e.ombre + 0.25), av = 1 - k01(T, e.ouvre, e.ouvre + 0.3);
  if (av < 0.05) return;
  for (let i = 0; i < 22; i++) { const x = -0.8 + (1.6 * i) / 21, pied = o * Math.max(0, 1 - Math.min(Math.abs(x + 0.26), Math.abs(x - 0.26)) / 0.16); bx(L, [x, 0.045, E_MUR + 0.02], [0.08, 0.075, 0.2], "#FFC878", "lum", undefined, null, (2.4 - 2.2 * Math.min(1, pied * 1.6)) * av, false); }
  L.p.push({ m: tr(null, [0, 0.025, E_MUR + 0.75], [-PI / 2, 0, 0], [2.6, 1.7, 1]), tex: texHaloChaud(), alpha: true, additif: true, opac: Math.round((0.5 - 0.28 * o) * av * 20) / 20, brut: 1 });
  void cam;
}

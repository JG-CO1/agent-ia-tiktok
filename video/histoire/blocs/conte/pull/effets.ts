/**
 * « Règle n°23 » (pull) — ce qui n'est pas solide : la neige (qui se fige pendant l'effet), les traces, la SPIRALE DE FILS DORÉS, les guirlandes,
 * la mer derrière le hublot, les gouttes, les pages du calendrier, les miettes, l'avant-plan flou. PUR.
 */
import { devant, eclats, gouttes, neige, poussiere, rai, vapeur } from "../atelier/decors";
import { bx, cy, liste, pq, sp, tube, type ListeO } from "../atelier/dessin";
import { texHalo, texHaloChaud } from "../atelier/toile";
import { PI, alea, borne, fen, k01, lisse, mel, pt, tr, type V3 } from "../fleurs/poses";
import { gens, pullDe, sqDe, toc } from "./acteurs";
import { C_FOND, E_MUR, GUIRL, GUIRL_CH, HUBLOT, REVEIL, X_G, pointG } from "./decors";
import { CALIN_CH, E, GP_J, LOU_G, PORTE_X, PULL_E, RETOUR, SEUIL, VENDEUR, magie, seg, souvenir, surT, trotte, type Donnees } from "./histoire";
import { parcouru } from "../physique/mouvement";
import { add, dist, mv, type SqP } from "./outils";
import { LAINE, bout, geo, ptM } from "./pull";
import { texJour } from "./toile";

export type Cam = { pos: V3; look: V3; fov: number };
const plaque = (L: ListeO, p: V3, cam: V3, w: number, h: number, op: number, o: { additif?: boolean; chaud?: boolean; brut?: number } = {}): void => {
  if (op < 0.03 || dist(p, cam) < 0.7) return;
  L.p.push({ m: tr(null, p, [0, Math.atan2(cam[0] - p[0], cam[2] - p[2]), 0], [w, h, 1]), tex: o.chaud ? texHaloChaud() : texHalo(), alpha: true, additif: o.additif, opac: Math.round(op * 20) / 20, brut: o.brut ?? 0.85 });
};
function buee(L: ListeO, T: number, sq: SqP | null, cam: V3, g = 0): void {
  if (!sq) return;
  for (let i = 0; i < 3; i++) { const u = (T * 0.45 + g + i * 0.09) % 1; if (u > 0.55) continue; const k = u / 0.55, p = pt(sq.tete, [0.06 * i, 0.16 + 0.1 * k, 0.55 + 0.5 * k]); plaque(L, p, cam, 0.16 + 0.34 * k, 0.14 + 0.26 * k, 0.2 * Math.sin(PI * k)); }
}
/** Un flocon entre l'objectif et un visage : on ne le dessine pas. */
const devantVisage = (q: V3, h: V3, c: V3): boolean => {
  const D = dist(h, c), u: V3 = [(h[0] - c[0]) / D, (h[1] - c[1]) / D, (h[2] - c[2]) / D], a = (q[0] - c[0]) * u[0] + (q[1] - c[1]) * u[1] + (q[2] - c[2]) * u[2];
  if (a < 0.1 || a > D + 0.3) return false;
  const k = D / a; return dist([c[0] + (q[0] - c[0]) * k, c[1] + (q[1] - c[1]) * k, c[2] + (q[2] - c[2]) * k], h) < 0.95;
};
type Boite = { x0: number; x1: number; z0: number; z1: number };
/** Flocons : jamais collés à l'objectif, jamais dans une maison. */
function flocons(L: ListeO, T: number, cam: Cam, n: number, v: number, tetes: V3[], hors: Boite[] = [], s: V3 = [11, 9, 15]): void {
  const m = mv(cam.pos, cam.look, 0.6), S = liste();
  neige(S, T, { c: [m[0], m[1] + 0.6, m[2] - 2], s }, n, v);
  for (const b of S.b) { const e = b.m.elements, q: V3 = [e[12], e[13], e[14]]; if (q[1] > 0.02 && dist(q, cam.pos) > 2.3 && !hors.some((h) => q[0] > h.x0 && q[0] < h.x1 && q[2] > h.z0 && q[2] < h.z1) && !tetes.some((h) => devantVisage(q, h, cam.pos))) L.b.push(b); }
}
const MAISON: Boite = { x0: 0.1, x1: 6.8, z0: -6, z1: 0.05 };
const COUL = ["#FFC24A", "#FFE9A8", "#7AD8C0", "#FF9ACB", "#8AB8FF"];
function guirlandes(L: ListeO, T: number, k: number, cam: V3): void {
  GUIRL.forEach((g, i) => { for (let j = 0; j <= 14; j++) { const p = pointG(g, j / 14), q: V3 = [p[0], p[1] - 0.12, p[2]]; if (dist(q, cam) < 0.9) continue; const v = k * (0.82 + 0.18 * Math.sin(T * 5 + i * 2 + j * 1.7)); sp(L, q, [0.17, 0.21, 0.17], COUL[(i + j) % 5], "lum", undefined, null, 0.5 + 2.1 * v); if (k > 0.3 && j % 2 === 0) plaque(L, q, cam, 0.85, 0.85, 0.24 * v, { additif: true, chaud: true }); } });
}
/** Les traces du pull : petites empreintes de laine côtelée, et DEUX longues traînées ondulées (les manches). */
function traces(L: ListeO, T: number, s1 = parcouru(RETOUR, T)): void {
  const c = "#A9BEE2", c2 = "#C2D2EC";
  for (let i = 0; i < 90; i++) { const s = s1 - 0.12 - i * 0.36; if (s < 0) break; const n = Math.round((s1 - s) / 0.36), q = surT(RETOUR, s), k = Math.floor(s / 0.36) % 2 ? 1 : -1; void n; bx(L, [q.x + Math.cos(q.cap) * 0.2 * k, 0.016, q.z - Math.sin(q.cap) * 0.2 * k], [0.3, 0.012, 0.22], c, "neige", [0, q.cap, 0], null, undefined, false); }
  const pas = 0.24;
  for (const k of [-1, 1]) { let a: V3 | null = null; for (let i = 0; i < 100; i++) { const s = s1 - 0.95 - i * pas; if (s < 0) break; const q = surT(RETOUR, s), w = 0.98 * k + 0.13 * Math.sin(s * 2.6 + k), p: V3 = [q.x + Math.cos(q.cap) * w, 0.0, q.z - Math.sin(q.cap) * w]; if (a) { const m = mv(a, p, 0.5), l = dist(a, p), r = Math.atan2(p[0] - a[0], p[2] - a[2]); bx(L, [m[0], 0.017, m[2]], [0.24, 0.014, l * 1.06], c, "neige", [0, r, 0], null, undefined, false); for (const e of [-1, 1]) bx(L, [m[0] + Math.cos(r) * 0.16 * e, 0.03, m[2] - Math.sin(r) * 0.16 * e], [0.09, 0.05, l * 1.06], c2, "neige", [0, r, 0], null, undefined, false); } a = p; } }
}
/** Traces d'un objet qui trottine derrière lui. */
function petites(L: ListeO, p: V3, ry: number, n: number, e: number, l: number): void { for (let i = 1; i < n; i++) { const k = i % 2 ? 1 : -1; bx(L, [p[0] - Math.sin(ry) * i * 0.3 + Math.cos(ry) * e * k, 0.015, p[2] - Math.cos(ry) * i * 0.3 - Math.sin(ry) * e * k], [l, 0.012, l * 1.3], "#A9BEE2", "neige", [0, ry, 0], null, undefined, false); } }
export { petites };

// ------------------------------------------------------------------ L'EFFET
const vecus = new WeakMap<Donnees, number[]>();
/** Temps vécu par la neige : il s'arrête presque quand les manches se lèvent. */
export function vecu(d: Donnees, T: number): number {
  const e = E(d), t0 = e.souffle, dt = 1 / 30;
  if (T <= t0) return T;
  let A = vecus.get(d);
  if (!A) { A = [t0]; for (let i = 0; i < 900; i++) A.push(A[i] + dt * (1 - 0.94 * k01(t0 + i * dt, e.souffle, e.leve + 0.5) * (1 - 0.7 * k01(t0 + i * dt, e.pile + 0.6, e.pile + 2.4)))); vecus.set(d, A); }
  const f = (T - t0) / dt, i = Math.min(A.length - 2, Math.floor(f));
  return mel(A[i], A[i + 1], borne(f - i));
}
const FILS = ["#FFC44E", "#FFD98A", "#FF8FBE", "#FFB52E", "#7EDFA6", "#FFE7B4"];
/** Les mailles se défont : fils dorés en spirale autour d'eux, qui se resserrent avec les manches ; la neige prise dedans. */
function spirale(L: ListeO, d: Donnees, T: number, cam: Cam, tetes: V3[]): void {
  const e = E(d), k = magie(d, T);
  if (k < 0.01) return;
  const c: V3 = [PULL_E[0], 0, mel(PULL_E[2], (PULL_E[2] + LOU_G[2]) / 2 - 0.02, k01(T, e.leve, e.passe))], serre = k01(T, e.passe, e.pile), nait = k01(T, e.leve - 0.15, e.haut + 0.5), tour = 1.5 * (T - e.leve) + 0.9 * serre * (T - e.passe);
  for (let i = 0; i < Math.round(3 + 9 * k); i++) {
    const r0 = mel(0.95 + 1.15 * alea(i * 3), 0.92 + 0.42 * alea(i * 3), serre), y0 = 0.15 + 0.35 * alea(i * 5), h = (1.9 + 1.7 * alea(i * 7)) * nait, tours = 1.3 + 1.0 * alea(i * 11), ph = i * 2.4, s = i % 5 === 4 ? -1 : 1, n = 46, vu = borne(nait * 1.3 - 0.3 * alea(i * 13));
    let a: V3 | null = null;
    for (let j = 0; j <= n * vu; j++) {
      const u = j / n, an = ph + s * (tour * (0.8 + 0.4 * alea(i)) + u * tours * 2 * PI), r = r0 * (0.72 + 0.42 * Math.sin(u * PI)) + 0.1 * Math.sin(u * 9 + T * 1.6 + i), p: V3 = [c[0] + Math.cos(an) * r, y0 + u * h + 0.06 * Math.sin(an * 2 + i), c[2] + Math.sin(an) * r];
      if (a && dist(p, cam.pos) > 2.3 && !tetes.some((q) => devantVisage(p, q, cam.pos))) { const g = Math.sin(PI * borne(u * 1.06)); tube(L, a, p, (0.016 + 0.024 * g) * (0.4 + 0.6 * k), FILS[i % 6], "lum", 0.78 + 0.5 * fen((u * 2 + T * 0.55 + i * 0.37) % 1, 0, 0.12, 0.16, 0.34) * k); }
      a = p;
    }
  }
  // mailles en V qui flottent, poussière d'or
  for (let i = 0; i < 74; i++) {
    const r = mel(0.8 + 1.9 * alea(i * 3), 0.85 + 0.75 * alea(i * 3), serre), an = i * 2.4 + tour * (0.35 + 0.5 * alea(i * 5)), y = 0.2 + ((alea(i * 7) * 3.6 + 0.16 * (T - e.leve)) % 3.6), p: V3 = [c[0] + Math.cos(an) * r, y, c[2] + Math.sin(an) * r];
    if (dist(p, cam.pos) < 1.7 || tetes.some((q) => devantVisage(p, q, cam.pos))) continue;
    if (i % 3) { const q = 0.02 + 0.03 * alea(i); sp(L, p, [q, q, q], "#FFE2A0", "lum", undefined, null, 2.2 * k); }
    else for (const s of [-1, 1]) bx(L, [p[0], p[1], p[2]], [0.04, 0.12, 0.03], [LAINE.moutarde, LAINE.rose, LAINE.vert][i % 9 / 3 | 0], "lum", [0, an + T, s * 0.45], tr(null, [0, 0, 0]), 1.0 + 0.5 * k, false);
  }
  plaque(L, [c[0], 1.4, c[2]], cam.pos, 5.2, 4.6, mel(0.26, 0.1, serre) * k, { additif: true, chaud: true }); plaque(L, [c[0], 0.08, c[2]], cam.pos, 3.6, 1.2, 0.22 * k, { additif: true, chaud: true });
}
/** La neige entre par la porte et reste suspendue. */
function neigeDedans(L: ListeO, d: Donnees, T: number, cam: Cam, tetes: V3[], k: number): void {
  const v = vecu(d, T), or = magie(d, T);
  for (let i = 0; i < 190; i++) {
    const z0 = E_MUR - 3.2 + 6.4 * alea(i * 3), dedans = z0 > E_MUR, x = (dedans ? 2.1 : 3.6) * (alea(i * 5) - 0.5) * 2 + 0.2 * Math.sin(v * 0.9 + i), u = (alea(i * 7) + (v * 0.8 * (0.7 + 0.6 * alea(i))) / 4) % 1, y = 4 - 4 * u, p: V3 = [x, y, z0];
    if (dedans && (alea(i * 11) > k * (1.15 - (z0 - E_MUR) / 4.4))) continue;
    if (y < 0.05 || dist(p, cam.pos) < 1.9 || tetes.some((q) => devantVisage(p, q, cam.pos))) continue;
    const q = 0.035 + 0.035 * alea(i * 9); bx(L, p, [q, q, q], or > 0.3 && dedans ? "#FFF0CE" : "#FFFFFF", "lum", [i + v * 0.4, i, 0], null, 0.95 + 0.7 * or * (dedans ? 1 : 0), false);
  }
}
/** La mer derrière le hublot : elle monte, elle descend, elle éclabousse la vitre. */
function mer(L: ListeO, d: Donnees, T: number): void {
  const e = E(d), h = HUBLOT, y0 = h[1] - 0.25 + 0.42 * Math.sin(T * 1.7), i = 0.16 * Math.sin(T * 1.7 + 0.8);
  for (let k = 0; k < 4; k++) { const z = h[2] - 0.5 - k * 0.75, w = 0.32 * Math.sin(T * (1.7 + 0.3 * k) + k * 1.4); for (let j = -4; j < 5; j++) { const x = h[0] + j * 0.5, y = y0 + w + 0.16 * Math.sin(j * 0.9 + T * 2 + k * 2) + k * 0.12; bx(L, [x, y - 1.4, z], [0.54, 2.8, 0.6], ["#1F5E86", "#1A4E78", "#163F6A", "#12335A"][k], "lisse", [0, 0, i], null, undefined, false); bx(L, [x, y + 0.02, z + 0.05], [0.54, 0.1, 0.56], "#CFE8F4", "neige", [0, 0, i], null, undefined, false); } }
  const u = T - e.vague; if (u > 0 && u < 1.1) for (let j = 0; j < 34; j++) { const a = alea(j * 3) * 2 * PI, r = 0.75 * Math.sqrt(alea(j * 5)), q = 0.06 + 0.13 * alea(j * 7); sp(L, [h[0] + Math.cos(a) * r, h[1] + Math.sin(a) * r + 0.5 * borne(u * 2) * alea(j) - 1.2 * u * u * alea(j * 9), h[2] - 0.12], [q, q * 1.3, 0.05], "#DFF2FA", "lisse"); }
  for (let j = 0; j < 40; j++) { const v = (alea(j * 7) + T * 2.2) % 1; bx(L, [h[0] + (alea(j * 3) - 0.5) * 2.4 - 0.5 * v, h[1] + 1.4 - 2.8 * v, h[2] - 0.35 - 1.6 * alea(j)], [0.012, 0.26, 0.012], "#CFE4F4", "lum", [0, 0, -0.2], null, 0.6, false); }
}
/** Une page du calendrier se détache et tombe en tournoyant. */
export const CAL: V3 = [-0.17, 2.62, C_FOND + 0.19];
function calendrier(L: ListeO, d: Donnees, T: number): void {
  const e = E(d), n = e.pages.filter((x) => T > x).length;
  bx(L, [CAL[0], CAL[1], CAL[2]], [0.7, 0.82, 0.05], "#8A5E36", "bois", undefined, null, undefined, false); pq(L, [CAL[0], CAL[1], CAL[2] + 0.035], [0.62, 0.74], texJour(9 + n), { rug: 0.85 }); for (const x of [-0.2, 0.2]) bx(L, [CAL[0] + x, CAL[1] + 0.4, CAL[2] + 0.03], [0.05, 0.12, 0.05], "#D8DEE6", "metal", undefined, null, undefined, false);
  e.pages.forEach((x, i) => { const u = T - x; if (u < 0 || u > 2) return; const q = lisse(borne(u / 0.22)), y = CAL[1] - Math.max(0, u - 0.12) * 1.35, M = tr(null, [CAL[0] + 0.5 * Math.sin(u * 4.4 + i) * borne(u * 2), Math.max(0.05, y) + 0.1 * q, CAL[2] + 0.12 + 0.55 * borne(u) * (1 + 0.3 * i)], [-0.9 * q + 0.7 * Math.sin(u * 5), 0.5 * Math.sin(u * 3.4 + i), 0.5 * Math.sin(u * 4.4 + i + 0.6)]); bx(L, [0, 0, -0.004], [0.62, 0.74, 0.006], "#FFFBEF", "papier", undefined, M, undefined, false); pq(L, [0, 0, 0.004], [0.62, 0.74], texJour(9 + i), { M, rug: 0.85 }); });
}
const etincelles = (L: ListeO, T: number, t0: number, p: V3, n: number, v = 1.6, c = ["#FFE9A8", "#FFD27A"], vie = 0.6): void => {
  const u = (T - t0) / vie; if (u < 0 || u > 1) return;
  for (let i = 0; i < n; i++) { const q = Math.round(t0 * 50) + i, a = alea(q * 3) * 2 * PI, b = alea(q * 5) * 2 - 1, w = v * (0.3 + 0.9 * alea(q * 7)), s = T - t0, e = 0.05 * (1 - u) * (0.5 + alea(q)); sp(L, [p[0] + Math.cos(a) * w * s, p[1] + (b + 0.3) * w * s - 1.4 * s * s, p[2] + Math.sin(a) * w * s], [e, e, e], c[i % c.length], "lum", undefined, null, 2.4); }
};
/** Branche enneigée tout près de l'objectif, floue, dans un coin. */
function branche(L: ListeO, cam: Cam, u: number, v: number, s = 1): void {
  for (let i = 0; i < 7; i++) { const p = devant(cam, u + 0.035 * i * s, v + 0.012 * i, 1.0 + 0.03 * i); sp(L, p, [0.12, 0.075, 0.1], i % 2 ? "#F4F8FF" : "#2F6B4A", i % 2 ? "neige" : "herbe"); }
}

/** De gros nuages en blocs, très loin derrière les toits : ils dérivent lentement (le ciel n'est jamais vide). */
const CIEL: V3[] = [[-25, 27, -74], [-9, 36, -80], [7, 25, -76], [21, 33, -78], [-39, 37, -82], [36, 25, -74], [-2, 47, -84], [-3, 20, -78], [13, 18.5, -82], [-17, 19, -80]];
function nuages(L: ListeO, T: number, c: [string, string]): void {
  CIEL.forEach((n, i) => {
    const x = n[0] + T * (0.22 + 0.06 * (i % 3)), g = 0.8 + 0.35 * alea(i * 5);
    for (let j = 0; j < 6; j++) { const u = j / 5 - 0.5, h = (1 - 2.6 * u * u) * (0.8 + 0.4 * alea(i * 7 + j)); bx(L, [x + u * 11 * g, n[1] + 0.9 * h * g, n[2] + 1.6 * alea(i + j * 3)], [3.6 * g, 2.6 * h * g + 0.6, 2.6 * g], c[j % 3 === 1 ? 1 : 0], "neige", undefined, null, undefined, false); }
    bx(L, [x, n[1] - 0.35 * g, n[2] + 0.6], [10.5 * g, 1.1 * g, 3.2 * g], c[1], "neige", undefined, null, undefined, false);
  });
}
export function effets(d: Donnees, T: number, cam: Cam, ou: string): ListeO {
  const L = liste(), s = seg(d, T), e = E(d), A = gens(d, T), tetes = A.map((a) => pt(a.sq.tete, [0, 0.4, 0.1])), sq = (id: string) => sqDe(d, T, id), pl = pullDe(d, T);
  if (ou.startsWith("rue")) {
    nuages(L, T, ou === "rue-jour" ? ["#FFFFFF", "#DCE8F6"] : ou === "rue-soir" ? ["#FFD0BE", "#C893B0"] : ["#7688C4", "#50609C"]);
    if (ou !== "rue-jour") guirlandes(L, T, 1, cam.pos);
    flocons(L, T, cam, s === "boude" ? 60 : 130, 1.0, tetes, [MAISON]);
    if (s !== "boude") A.forEach((a, i) => buee(L, T, a.sq as SqP, cam.pos, i * 0.3));
  }
  switch (s) {
    case "retour": plaque(L, [PORTE_X, 1.8, 0.0], cam.pos, 3.4, 4.2, 0.2, { additif: true, chaud: true }); break;
    case "pied": traces(L, T); plaque(L, [PORTE_X, 1.8, 0.35], cam.pos, 3.4, 4.2, 0.3, { additif: true, chaud: true }); break;
    case "panneau": branche(L, cam, 0.02, 0.97); break;
    case "cadeau": {
      const u = T - e.peluche; if (u > -0.5 && u < 0.7) for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.4 + 0.9 * borne(u + 0.2), q = 0.07 * (1 - borne(u)); bx(L, [-1.35 + Math.cos(a) * r, 0.1 + 0.4 * borne(u + 0.2) * alea(i) - 0.5 * Math.max(0, u) ** 2, -0.65 + Math.sin(a) * r * 0.6], [q, q, q], "#F4F8FF", "neige", [i, i, 0], null, undefined, false); }
      void VENDEUR; break;
    }
    case "boude": { const q = trotte(GP_J(d), T), u = T - e.pouf; petites(L, q.p, q.ry, 26, 0.3, 0.16); if (u > 0 && u < 0.9) for (const x of [-1, 1]) for (let i = 0; i < 4; i++) { const k = borne(u / 0.8 - i * 0.05); if (k > 0) plaque(L, add(q.p, [x * (0.3 + 0.5 * k) + 0.05 * i, 1.35 + 0.8 * k + 0.1 * i, -0.05]), cam.pos, 0.25 + 0.55 * k, 0.22 + 0.5 * k, 0.5 * Math.sin(PI * k)); } break; }
    case "grillepain": { const j = GP_J(d); for (const x of [0, 0.95, 1.65]) { const q = trotte(j, T - x); petites(L, q.p, q.ry, 24, 0.24, 0.13); } branche(L, cam, 0.98, 0.95, -1); break; }
    case "veux": poussiere(L, T, { c: [0, 1.8, 0.4], s: [4, 3, 3] }, 34); break;
    case "miroir": poussiere(L, T, { c: [-2, 1.8, 0.7], s: [3, 3, 3] }, 26); break;
    case "traine": poussiere(L, T, { c: [0, 1.8, 0.8], s: [4, 3, 4] }, 34); { const u = T - e.trebuche; if (u > 0) for (let i = 0; i < 12; i++) { const a = i * 0.52, r = 0.2 + 0.7 * borne(u * 2), q = 0.05 * (1 - borne(u / 0.8)); sp(L, [0 + Math.cos(a) * r, 0.05 + 0.3 * u * alea(i), 1.3 + Math.sin(a) * r], [q, q, q], "#E9DCC4", "mat"); } } break;
    case "bateau": case "mesure": {
      mer(L, d, T);
      if (s === "bateau" && pl) { // le fil court de la pelote aux aiguilles
        const a: V3 = [1.25, 0.86, -0.15], f = geo(pl), b = add(f.epG, [0.06, 0.16, 0.12]); let q = a; for (let i = 1; i <= 16; i++) { const u = i / 16, p = mv(a, b, u); p[1] -= 0.36 * 4 * u * (1 - u) * (1 + 0.12 * Math.sin(T * 9)); tube(L, q, p, 0.03, LAINE.rose, "laine"); q = p; }
      }
      if (s === "mesure" && pl) etincelles(L, T, e.pile0, ptM(bout(pl, "g")), 14, 1.1);
      poussiere(L, T, { c: [0, 2, 0], s: [4, 3, 3] }, 24, "#FFD9A0", 1.0); break;
    }
    case "vend": if (T > e.scotch) etincelles(L, T, e.scotch + 0.05, [0.05, 1.5, 1.2], 8, 0.8, ["#FFFFFF", "#EAD9A8"], 0.4); poussiere(L, T, { c: [0, 1.8, 0.6], s: [4, 3, 3] }, 26); break;
    case "carte": for (let i = 0; i < 9; i++) { const x = ((alea(i * 3) * 12 + T * 0.35) % 12) - 6, z = -1.5 - 9 * alea(i * 7), y = 2.0 + 0.7 * alea(i * 5); if (z > -2.4 && Math.abs(x) < 2.0) continue; for (let j = 0; j < 4; j++) sp(L, [x + (j - 1.5) * 0.3, y + 0.08 * Math.sin(j * 2 + i), z], [0.5, 0.28 + 0.08 * (j % 2), 0.36], "#FFFFFF", "neige"); } flocons(L, T, cam, 60, 0.6, tetes, [{ x0: -20, x1: 20, z0: -40, z1: -5 }], [7, 5, 8]); break;
    case "bon": calendrier(L, d, T); poussiere(L, T, { c: [0, 2, -1], s: [5, 3, 3] }, 30); break;
    case "toc1": case "toc3": {
      const j = s === "toc1" ? 0 : 2, p: V3 = [PORTE_X + 0.02, 1.62, 0.14]; gouttes(L, T, e.toc[j], p, { n: 26, v: 1.5, dir: [0, 0.4, 1], c: "#D8EAFB", e: 0.05, sol: SEUIL, g: j * 40, duree: 0.05 });
      if (pl) goutte(L, T, [ptM(bout(pl, "g", 0.75)), ptM(bout(pl, "g", 0.55)), add(pl.p, [0.3, 0.6, -0.3]), add(pl.p, [-0.4, 0.7, -0.3])], SEUIL); void toc; break;
    }
    case "toc2": vapeur(L, [0.15, 1.42, 1.85], T, cam.pos, { n: 3, h: 0.16, r: 0.1, force: 0.2 }); poussiere(L, T, { c: [0, 1.8, 0], s: [3, 3, 4] }, 18, "#FFE2B4", 1); break;
    case "trempe": case "trou": case "ticket": case "pourquoi": case "taille": case "leve": case "autour": case "tour": case "comprend": case "papa": {
      if (s === "papa" && souvenir(d, T)) { rai(L, [1.0, 4.2, E_MUR - 1.5], [0, 0.2, 0.4], 1.0, cam.pos, 0.3); poussiere(L, T, { c: [0, 1.8, -0.5], s: [4, 3, 4] }, 60, "#FFE9B8", 1.7); break; }
      const k = k01(T, e.souffle, e.haut + 0.4);
      neigeDedans(L, d, T, cam, tetes, Math.max(0.1, k));
      if (T < e.leve + 0.6 && pl) { const v = 1 - k01(T, e.leve, e.leve + 0.6); if (v > 0.1) goutte(L, T, [ptM(bout(pl, "g", 0.4)), ptM(bout(pl, "d", 0.45)), add(pl.p, [0.25, 0.2, 0.3]), add(pl.p, [-0.3, 0.2, 0.3]), add(pl.p, [0.45, 0.25, 0.1])], 0.02); flaque(L, T, pl.p); }
      if (T > e.souffle) spirale(L, d, T, cam, tetes);
      if (T > e.pile) for (const j of [0, 0.22]) etincelles(L, T, e.pile + j, pl ? ptM(bout(pl, "g")) : LOU_G, 26, 1.5, ["#FFE9A8", "#FFC44E", "#FF9ACB"], 0.9);
      if (s === "ticket" && pl) plaque(L, ptM(bout(pl, "d")), cam.pos, 0.9, 0.8, 0.16, { additif: true, chaud: true });
      if (s === "pourquoi") buee(L, T * 2.4, sq("lou"), cam.pos);
      break;
    }
    case "visio": ampoules(L, T, cam.pos, 1); plaque(L, [CALIN_CH[0], CALIN_CH[1] + 0.5, CALIN_CH[2] + 0.8], cam.pos, 1.7, 1.7, 0.22, { additif: true }); break;
    case "huit": case "serre": {
      ampoules(L, T, cam.pos, 1);
      if (T > e.huit) for (let j = 0; j < 3; j++) { const u = borne((T - e.huit - j * 0.12) / 0.45); if (u > 0 && u < 1) for (const x of [-1, 1]) for (let i = -2; i < 3; i++) { const a = i * 0.28, r = 0.72 + 0.36 * u; bx(L, [REVEIL[0] + x * Math.cos(a) * r, REVEIL[1] + 0.36 + Math.sin(a) * r, REVEIL[2] + 0.2], [0.03, 0.16, 0.03], "#FFE2A0", "lum", [0, 0, x * a], null, 1.6 * (1 - u), false); } }
      if (T > e.contact) etincelles(L, T, e.contact, [CALIN_CH[0], 1.7, CALIN_CH[2] + 0.3], 20, 1.2, ["#FFE9A8", "#FF9ACB"], 0.7);
      poussiere(L, T, { c: [0, 2, -1], s: [5, 3, 3] }, 24, "#FFDCA0", 1.0); break;
    }
    case "abonne": case "question": if (T > e.toast) for (let i = 0; i < 12; i++) { const u = T - e.toast, a = i * 0.9; if (u > 0.9) break; bx(L, [GP_F[0] + Math.cos(a) * 0.9 * u, 1.35 + (1.7 + alea(i)) * u - 4 * u * u, GP_F[2] + Math.sin(a) * 0.7 * u], [0.035, 0.035, 0.035], "#C8843A", "papier", [i, u * 9, 0], null, undefined, false); } break;
    default: break;
  }
  // aucun flocon, aucune poussière ne vient boucher l'objectif
  const loin = (q: { m: { elements: ArrayLike<number> } }) => { const m = q.m.elements; return Math.hypot(m[12] - cam.pos[0], m[13] - cam.pos[1], m[14] - cam.pos[2]) > 1.25 || Math.max(Math.hypot(m[0], m[1], m[2]), Math.hypot(m[4], m[5], m[6]), Math.hypot(m[8], m[9], m[10])) > 0.2; };
  L.b = L.b.filter(loin); L.s = L.s.filter(loin);
  return L;
}
/** Place du grille-pain, le soir de fête. */
export const GP_F: V3 = [0.36, 0, 0.72];
function ampoules(L: ListeO, T: number, cam: V3, k: number): void { GUIRL_CH.forEach((p, i) => { const q: V3 = [p[0], p[1] - 0.07, p[2] + 0.02], v = k * (0.85 + 0.15 * Math.sin(T * 3 + i * 1.7)); sp(L, q, [0.1, 0.13, 0.1], COUL[i % 5], "lum", undefined, null, 1.7 * v); if (i % 2) plaque(L, q, cam, 0.55, 0.55, 0.24 * v, { additif: true, chaud: true }); }); }
/** Gouttes qui se forment et tombent, en boucle. */
function goutte(L: ListeO, T: number, P: V3[], sol: number): void {
  P.forEach((p, i) => { for (let j = 0; j < 2; j++) { const u = (T * 1.25 + alea(i * 7 + j * 3)) % 1, h = p[1] - 0.16 - sol, y = u < 0.35 ? 0 : 6.5 * (u - 0.35) ** 2 * 1.6; if (y > h) { const q = borne((u - 0.35 - Math.sqrt(h / 10.4)) * 6); if (q < 1) cy(L, [p[0], sol + 0.012, p[2]], [0.1 + 0.26 * q, 0.006, 0.1 + 0.26 * q], "#BFD8EE", "lisse", undefined, null, undefined, false); continue; } const e = u < 0.35 ? 0.03 + 0.09 * u : 0.05; sp(L, [p[0] + 0.02 * i, p[1] - 0.16 - y, p[2]], [e, e * 1.5, e], "#CFE4F6", "lisse"); } });
}
function flaque(L: ListeO, T: number, p: V3): void { for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.3, r = 0.3 + 0.35 * alea(i), q = 0.5 + 0.35 * alea(i * 3) + 0.01 * Math.sin(T * 3 + i); cy(L, [p[0] + Math.cos(a) * r, 0.024, p[2] + 0.1 + Math.sin(a) * r * 0.7], [q, 0.008, q * 0.7], "#7FA0B8", "lisse", undefined, null, undefined, false); } }
void eclats; void X_G;

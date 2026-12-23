/** « Hoquet » — objets : ruban de sauce, louche, pois, purée, vaisselle, télécommande, masque de cuillères, lustre, vague de sauce, symboles. PUR. */
import { PI, alea, borne, k01, lisse, mel, pt, tr, type M4, type V3 } from "../fleurs/poses";
import { nuance } from "../atelier/decors";
import { bx, cy, pq, sp, tube, type Fam, type ListeO } from "../atelier/dessin";
import type { squelette } from "../physique/mouvement";
import { METAL, POIS, PUREE, SALADE, SAUCE, SAUCE_CLAIR, SAUCE_FONCE } from "./styles";
import { texEmpreinte, texTelec } from "./toile";

export type SqP = ReturnType<typeof squelette>;
const Bx = (L: ListeO, M: M4 | null, p: V3, s: V3, c: string, k: Fam = "mat", r?: V3) => bx(L, p, s, c, k, r, M, undefined, false);
const Cy = (L: ListeO, M: M4 | null, p: V3, s: V3, c: string, k: Fam = "mat", r?: V3) => cy(L, p, s, c, k, r, M, undefined, false);
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];

// ------------------------------------------------------------------ La sauce
const G = 14, V0 = 0.6;
/** Hauteur perdue par une goutte d'âge `a` (s du monde). */
const chute = (a: number) => V0 * a + (G / 2) * a * a;
/** Ruban de sauce : versé de `t0` à `t1` au bord `bec`, jusqu'à `sol`. En pause, il pend dans l'air. `goutte` 0..1 : une perle glisse le long du ruban. */
export function ruban(L: ListeO, bec: V3, m: number, t0: number, t1: number, sol: number, o: { goutte?: number; e?: number } = {}): V3 | null {
  if (m <= t0) return null;
  const a0 = Math.max(0, m - t1), aSol = (-V0 + Math.sqrt(V0 * V0 + 2 * G * Math.max(0.01, bec[1] - sol))) / G, a1 = Math.min(m - t0, aSol), e = o.e ?? 1;
  if (a1 <= a0) return null;
  const P = (a: number): V3 => { const s = m - a; return [bec[0] + 0.05 * Math.sin(s * 9) * Math.min(1, a * 5) + 0.02 * Math.sin(a * 40 + s * 3), bec[1] - chute(a), bec[2] + 0.03 * Math.cos(s * 7) * Math.min(1, a * 5)]; };
  const n = Math.max(3, Math.ceil((chute(a1) - chute(a0)) / 0.028)), y0 = chute(a0), y1 = chute(a1), inv = (y: number) => (-V0 + Math.sqrt(V0 * V0 + 2 * G * y)) / G, libre = a1 < aSol - 1e-3;
  let tip: V3 = bec;
  for (let i = 0; i <= n; i++) {
    const u = i / n, a = inv(mel(y0, y1, u)), p = P(a), w = e * (0.135 - 0.06 * lisse(borne(a / 0.3)) + (libre ? 0.075 * lisse(borne((u - 0.86) / 0.12)) : 0) + 0.012 * Math.sin(u * 21 + 1));
    const l = Math.min(0.24, 0.05 + 2 * Math.max(0, p[1] - sol)); // perles très allongées : un filet lisse, pas des anneaux
    sp(L, p, [w, l, w * 0.9], SAUCE, "lisse"); if (u > 0.05 && u < 0.86) sp(L, [p[0] + w * 0.24, p[1], p[2] + w * 0.33], [w * 0.24, l * 0.9, w * 0.2], SAUCE_CLAIR, "lisse");
    tip = p;
  }
  if (libre) for (const [k, dx, r] of [[0.02, 0.02, 0.095], [0.045, -0.03, 0.07], [0.066, 0.045, 0.05]] as Array<[number, number, number]>) { const y = tip[1] - 0.06 - k * 5.2; if (y > sol) sp(L, [tip[0] + dx, y, tip[2] + dx * 0.6], [r * e, r * 1.3 * e, r * e], SAUCE, "lisse"); }
  if (o.goutte !== undefined) { const a = inv(mel(y0 + 0.28 * (y1 - y0), y1, o.goutte)), p = P(a); sp(L, [p[0] + 0.045, p[1], p[2] + 0.05], [0.1, 0.13, 0.1], SAUCE_CLAIR, "lisse"); sp(L, [p[0] + 0.065, p[1] + 0.025, p[2] + 0.095], [0.028, 0.036, 0.02], "#FFF2DC", "lisse"); }
  return tip;
}
/** Louche : `M` à la main, manche vers +z local, cuilleron au bout ; `pen` = penchée (rad) vers son bec (−y puis +x local). Renvoie le bec (monde). */
export const L_LOUCHE = 0.62;
export function louche(L: ListeO, M: M4, pen: number, plein = 1, bec: 1 | -1 = 1): V3 {
  for (let i = 0; i < 4; i++) Bx(L, M, [0, 0.015 * i * i * 0.6, -0.18 + 0.22 * i], [0.075 - 0.006 * i, 0.055, 0.24], METAL, "metal");
  Cy(L, M, [0, 0, -0.33], [0.12, 0.06, 0.12], METAL, "metal", [PI / 2, 0, 0]);
  const C = tr(M, [0, 0.0, L_LOUCHE + 0.06], [0, 0, -bec * pen]);
  sp(L, [0, -0.09, 0], [0.42, 0.34, 0.42], METAL, "metal", undefined, C); Cy(L, C, [0, 0.015, 0], [0.44, 0.05, 0.44], nuance(METAL, 1.05), "metal"); if (plein > 0.03) { Cy(L, C, [0, 0.032, 0], [0.38, 0.04, 0.38], SAUCE, "lisse"); sp(L, [-0.05, 0.05, 0.04], [0.16, 0.03, 0.12], SAUCE_CLAIR, "lisse", undefined, C); }
  return pt(C, [bec * 0.22, 0.03, 0]);
}
/** Flaque de sauce : disques qui se chevauchent. */
export function flaque(L: ListeO, p: V3, r: number, g = 0): void {
  if (r < 0.03) return;
  Cy(L, null, [p[0], p[1] + 0.012, p[2]], [2 * r, 0.03, 1.8 * r], SAUCE, "lisse");
  for (let i = 0; i < 6; i++) { const a = i * 1.05 + g, q = r * (0.75 + 0.25 * alea(g + i)); Cy(L, null, [p[0] + Math.sin(a) * q, p[1] + 0.01, p[2] + Math.cos(a) * q * 0.9], [r * (0.5 + 0.35 * alea(g + i * 3)), 0.026, r * 0.6], i % 3 ? SAUCE : SAUCE_CLAIR, "lisse"); }
}
/** Taches de sauce sur une personne (repères du squelette) ; `k` 0..1. */
export function taches(L: ListeO, sq: SqP, k: number, g = 0, pois = 0): void {
  if (k <= 0.02) return;
  const Z: Array<[M4, V3, V3]> = [[sq.tete, [-0.24, 0.84, 0.2], [0.36, 0.16, 0.4]], [sq.tete, [0.2, 0.9, 0.05], [0.3, 0.14, 0.3]], [sq.tete, [-0.33, 0.63, 0.42], [0.13, 0.2, 0.05]], [sq.tete, [0.31, 0.2, 0.415], [0.12, 0.13, 0.04]], [sq.torse, [-0.2, 0.7, 0.29], [0.26, 0.3, 0.08]], [sq.torse, [0.17, 0.42, 0.29], [0.3, 0.24, 0.08]], [sq.torse, [0.3, 0.8, 0.28], [0.14, 0.16, 0.07]], [sq.brasG, [0.05, -0.05, 0.2], [0.2, 0.24, 0.1]], [sq.brasD, [0.0, -0.16, 0.2], [0.22, 0.2, 0.1]]];
  Z.forEach(([M, p, s], i) => { const f = Math.min(1, k * (0.8 + 0.5 * alea(g + i))); sp(L, p, [s[0] * f, s[1] * f, s[2] * f], i % 3 === 1 ? SAUCE_CLAIR : SAUCE, "lisse", [0, 0, alea(g + i * 3) - 0.5], M); if (i === 0 || i === 4) sp(L, [p[0] + 0.03, p[1] - s[1] * 0.75 * f, p[2] + 0.01], [0.07 * f, 0.18 * f, 0.05 * f], SAUCE, "lisse", undefined, M); });
  for (let i = 0; i < pois; i++) sp(L, [-0.25 + 0.22 * i, 0.99 + 0.02 * (i % 2), 0.12 + 0.1 * alea(g + i)], [0.13, 0.13, 0.13], POIS, "lisse", undefined, sq.tete);
}
/** Hauteur de la vague au point (x, z) ; `u` = secondes du monde depuis « plein ». La crête file de la marmite vers la caméra. */
export const crete = (u: number) => mel(-0.7, 4.3, borne(u / 1.12) ** 1.15);
export function hauteurVague(x: number, z: number, u: number): number {
  if (u <= 0) return 0;
  const zc = crete(u) + 0.18 * Math.sin(x * 2.1 + u * 3), A = 0.86 * k01(u, 0, 0.5) * (1 - 0.12 * Math.abs(x)), d = z - zc;
  const bosse = d > 0 ? Math.exp(-((d / 0.42) ** 2)) : Math.exp(-((d / 1.15) ** 2));
  const fond = d < 0 ? 0.24 * k01(u, 0.05, 0.4) + 0.07 * Math.sin(x * 4 + z * 3.2 - u * 9) : 0;
  return Math.max(0, A * bosse + fond);
}
export function vague(L: ListeO, u: number, y0: number): void {
  if (u <= 0) return;
  const NX = 13, NZ = 30, DX = 0.22, DZ = 0.185, X0 = -1.32, Z0 = -1.15;
  for (let k = 0; k < NZ; k++) for (let i = 0; i < NX; i++) {
    const g = i * 7.3 + k * 3.1, x = X0 + i * DX + 0.07 * (alea(g) - 0.5), z = Z0 + (k + (i % 2) * 0.5) * DZ, h = hauteurVague(x, z, u); if (h < 0.05) continue;
    // de larges galets couchés dans la pente : une seule nappe lisse, avec de grandes veines caramel
    const px = Math.atan((hauteurVague(x + 0.06, z, u) - hauteurVague(x - 0.06, z, u)) / 0.12), pz = Math.atan((hauteurVague(x, z + 0.06, u) - hauteurVague(x, z - 0.06, u)) / 0.12);
    const veine = Math.sin(x * 2.3 + 1.7 * Math.sin(z * 1.4 - u * 2.2)) + 0.7 * Math.sin(z * 2.6 - u * 4 + x);
    if (h > 0.22) Bx(L, null, [x, y0 + (h - 0.16) / 2, z], [DX + 0.05, h - 0.16, DZ + 0.05], SAUCE, "lisse");
    sp(L, [x, y0 + h - 0.1, z], [0.62, 0.26, 0.62], veine > 1.05 ? SAUCE_CLAIR : SAUCE, "lisse", [-pz, 0, px]);
  }
  // crête qui s'enroule, mousse claire en paquets irréguliers, gouttes arrachées
  const A = k01(u, 0.05, 0.5);
  for (let i = 0; i < 27; i++) {
    const x = -1.3 + i * 0.1, zc = crete(u) + 0.18 * Math.sin(x * 2.1 + u * 3), h = hauteurVague(x, zc, u), r = 0.36 * A * (1 + 0.22 * Math.sin(x * 5 + u * 6));
    for (let j = 0; j < 4; j++) { const a = j * 0.5; sp(L, [x, y0 + h - 0.13 + r * Math.cos(a) * 0.6, zc + 0.14 + r * Math.sin(a) * 1.2], [0.42, 0.28, 0.36], SAUCE, "lisse", [0.5 * j, 0, 0]); }
    if (alea(i * 5.7) < 0.75) { const e = (0.13 + 0.17 * alea(i * 3.3)) * A, a = 0.5 + 0.9 * alea(i * 9.1); sp(L, [x + 0.05 * Math.sin(u * 9 + i), y0 + h + 0.0 + r * Math.cos(a) * 0.6, zc + 0.26 + r * Math.sin(a) * 1.2], [e, e * 0.85, e], i % 3 ? "#F0B878" : SAUCE_CLAIR, "lisse"); }
  }
  for (let i = 0; i < 90; i++) { const g = i * 2.7, v = (alea(g) + u * 1.5) % 1, x = (alea(g * 3) - 0.5) * 2.9, zc = crete(u) + 0.3, y = y0 + 0.85 * A + (0.5 + 1.5 * alea(g * 5)) * v * 1.4 - 3.0 * v * v; if (y < 0.1) continue; const e = 0.05 + 0.1 * alea(g * 7); sp(L, [x * (1 + 0.5 * v), y, zc + 1.7 * v * (0.4 + alea(g * 11))], [e, e * 1.25, e], i % 4 ? SAUCE : SAUCE_CLAIR, "lisse"); }
  // nappes qui débordent des deux côtés
  for (const s of [-1, 1]) for (let i = 0; i < 26; i++) { const g = 500 + i * 1.9 + s, z = crete(u) - 2.4 * alea(g), v = (alea(g * 3) + u * 1.8) % 1; if (z < -1.1 || z > 3.5) continue; const y = y0 + 0.12 - 1.2 * v * v; sp(L, [s * (1.24 + 0.16 * v), y, z], [0.16, 0.42 * (0.5 + v), 0.2], i % 3 ? SAUCE : SAUCE_FONCE, "lisse"); }
}

// ------------------------------------------------------------------ Vaisselle et nourriture
export function assiette(L: ListeO, p: V3, o: { puree?: number; pois?: number; sauce?: number; creux?: number; g?: number; k?: number } = {}): void {
  const e = o.k ?? 1; Cy(L, null, [p[0], p[1] + 0.02, p[2]], [0.62 * e, 0.035, 0.62 * e], "#DCE4EC", "lisse"); Cy(L, null, [p[0], p[1] + 0.036, p[2]], [0.6 * e, 0.012, 0.6 * e], "#5A86C0", "lisse"); Cy(L, null, [p[0], p[1] + 0.043, p[2]], [0.53 * e, 0.014, 0.53 * e], "#E2E8EE", "lisse"); Cy(L, null, [p[0], p[1] + 0.047, p[2]], [0.4 * e, 0.014, 0.4 * e], "#D4DCE6", "lisse");
  if ((o.puree ?? 0) > 0.03) puree(L, [p[0], p[1] + 0.05, p[2]], o.puree!, o.creux ?? 1);
  for (let i = 0; i < (o.pois ?? 0); i++) { const a = i * 2.4 + (o.g ?? 0), r = 0.17 + 0.05 * alea(i + (o.g ?? 0)); sp(L, [p[0] + Math.sin(a) * r * e, p[1] + 0.085, p[2] + Math.cos(a) * r * e], [0.085, 0.085, 0.085], POIS, "lisse"); }
  if ((o.sauce ?? 0) > 0.02) { const s = o.sauce!; flaque(L, [p[0], p[1] + 0.05, p[2]], 0.12 + 0.2 * Math.min(1, s), o.g ?? 0); if (s > 1) for (let i = 0; i < 5; i++) { const a = i * 1.3 + 0.4; sp(L, [p[0] + Math.sin(a) * 0.33, p[1] + 0.04 - 0.02 * i * (s - 1), p[2] + Math.cos(a) * 0.33], [0.16, 0.05 + 0.05 * (s - 1), 0.16], SAUCE, "lisse"); } }
}
/** Purée en dôme peigné, joli : gradins ronds et sillons de fourchette, petit cratère de beurre. */
export function puree(L: ListeO, p: V3, k: number, creux = 1): void {
  const r = 0.2 * Math.cbrt(k); Cy(L, null, [p[0], p[1] + 0.02, p[2]], [2.0 * r, 0.05, 2.0 * r], PUREE, "mat"); sp(L, [p[0], p[1] + 0.05, p[2]], [1.9 * r, 1.35 * r, 1.9 * r], PUREE, "mat");
  for (let i = 0; i < 9; i++) { const a = (i / 9) * 2 * PI; sp(L, [p[0] + Math.sin(a) * r * 0.62, p[1] + 0.05 + r * 0.36, p[2] + Math.cos(a) * r * 0.62], [0.085 * (r / 0.2), 0.12 * (r / 0.2), 0.085 * (r / 0.2)], "#FBEAB0", "mat", [0, a, 0]); }
  if (creux > 0.1) { Cy(L, null, [p[0], p[1] + 0.05 + r * 0.66, p[2]], [0.62 * r, 0.03, 0.62 * r], "#FFC63A", "lisse"); }
}
/** Fourchette : `M` à la main, manche le long de +z local, dents au bout. */
export const L_FOUR = 0.5;
export function fourchette(L: ListeO, M: M4, bouchee = 0): V3 {
  Bx(L, M, [0, 0, 0.1], [0.06, 0.04, 0.5], METAL, "metal"); Bx(L, M, [0, 0.0, 0.38], [0.15, 0.04, 0.09], METAL, "metal"); for (let i = 0; i < 4; i++) Bx(L, M, [-0.054 + 0.036 * i, 0.012, 0.485], [0.02, 0.028, 0.16], METAL, "metal", [-0.12, 0, 0]);
  const b = pt(M, [0, 0.07, L_FOUR]); if (bouchee > 0.03) { const e = 0.17 * bouchee; sp(L, b, [e * 1.15, e, e * 1.15], PUREE, "mat"); for (let i = 0; i < 5; i++) { const a = i * 1.26; sp(L, [b[0] + Math.sin(a) * e * 0.4, b[1] + e * 0.22, b[2] + Math.cos(a) * e * 0.4], [e * 0.4, e * 0.6, e * 0.4], "#FBEAB0", "mat"); } }
  return b;
}
export function verre(L: ListeO, M: M4, eau = 0.6, c = "#A8E0F4"): void {
  Cy(L, M, [0, 0.16, 0], [0.2, 0.32, 0.2], "#D8F0F8", "verre"); if (eau > 0.03) Cy(L, M, [0, 0.03 + 0.13 * eau, 0], [0.17, 0.26 * eau, 0.17], c, "lisse"); Cy(L, M, [0, 0.01, 0], [0.19, 0.025, 0.19], "#E8F6FA", "lisse");
}
/** Eau projetée hors d'un verre, `u` s après le sursaut (monde) : langue d'eau et perles. */
export function gerbe(L: ListeO, p: V3, u: number, dir: V3, sol: number): void {
  if (u <= 0) return;
  for (let i = 0; i < 34; i++) { const g = i * 2.3 + 7, v = 1.5 + 1.5 * alea(g), a = u - 0.1 * alea(g * 3); if (a <= 0) continue; const q: V3 = [p[0] + (dir[0] + 0.35 * (alea(g * 5) - 0.5)) * v * a, p[1] + (dir[1] + 0.35 * (alea(g * 7) - 0.5)) * v * a - 7 * a * a, p[2] + (dir[2] + 0.35 * (alea(g * 11) - 0.5)) * v * a]; if (q[1] < sol) continue; const e = i < 14 ? 0.12 + 0.06 * alea(g) : 0.05 + 0.05 * alea(g); sp(L, q, [e, e * 1.2, e], i % 3 ? "#8AD4F4" : "#E8FAFF", "lisse"); }
}
export function saladier(L: ListeO, M: M4, plein = 1): void {
  Cy(L, M, [0, 0.05, 0], [0.62, 0.1, 0.62], "#C8743A", "bois"); sp(L, [0, 0.22, 0], [1.16, 0.46, 1.16], "#C8743A", "bois", undefined, M); Cy(L, M, [0, 0.33, 0], [1.2, 0.12, 1.2], "#DE8E4E", "bois");
  if (plein > 0.05) for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.5 * Math.sqrt(alea(i * 3)); sp(L, [Math.sin(a) * r, 0.42 + 0.07 * alea(i * 5), Math.cos(a) * r], [0.36, 0.08, 0.27], i % 4 === 0 ? "#A8DC6A" : i % 4 === 1 ? "#3E9A3A" : SALADE, "herbe", [alea(i) - 0.5, a, alea(i * 7) - 0.5], M); if (i % 6 === 0) sp(L, [Math.sin(a) * r, 0.49, Math.cos(a) * r], [0.17, 0.15, 0.17], "#E8402E", "lisse", undefined, M); }
}
/** Feuille de salade posée ou envolée. */
export const feuille = (L: ListeO, p: V3, r: V3, e = 1, c = SALADE, M: M4 | null = null): void => { sp(L, p, [0.36 * e, 0.06 * e, 0.27 * e], c, "herbe", r, M); };
export function marmite(L: ListeO, p: V3, niveau: number, m: number): void {
  Cy(L, null, [p[0], p[1] + 0.24, p[2]], [0.74, 0.46, 0.74], "#D8384A", "lisse"); Cy(L, null, [p[0], p[1] + 0.462, p[2]], [0.79, 0.05, 0.79], "#C8586A", "lisse"); Cy(L, null, [p[0], p[1] + 0.03, p[2]], [0.68, 0.06, 0.68], "#8E2030", "lisse"); for (const s of [-1, 1]) Bx(L, null, [p[0] + s * 0.43, p[1] + 0.36, p[2]], [0.16, 0.08, 0.24], "#8E2030", "lisse");
  Cy(L, null, [p[0], p[1] + 0.48 + 0.05 * niveau, p[2]], [0.69, 0.04, 0.69], SAUCE, "lisse");
  for (let i = 0; i < 9; i++) { const u = (alea(i) + m * (0.7 + 0.5 * alea(i * 3))) % 1, a = i * 2.4, r = 0.24 * Math.sqrt(alea(i * 7)), e = 0.13 * Math.sin(PI * u) * (1 + niveau); sp(L, [p[0] + Math.sin(a) * r, p[1] + 0.498 + 0.05 * niveau, p[2] + Math.cos(a) * r], [e, e, e], i % 2 ? SAUCE_CLAIR : SAUCE, "lisse"); }
}
/** Un pois lancé de `a` à la vitesse `v`, `u` s après ; il rebondit une fois sur la table puis se pose. */
export function volPois(a: V3, v: V3, u: number, sol: number): V3 {
  if (u <= 0) return a;
  const h = a[1] - sol, tc = (v[1] + Math.sqrt(Math.max(0, v[1] * v[1] + 14 * h))) / 7, g = 3.5; // y = a + v t − 3,5 t²
  if (u < tc) return [a[0] + v[0] * u, a[1] + v[1] * u - g * u * u, a[2] + v[2] * u];
  const w = u - tc, vr = 1.3, t2 = vr / g, x = tc + 0.4 * Math.min(w, t2);
  return [a[0] + v[0] * x, sol + (w < t2 ? vr * w - g * w * w : 0), a[2] + v[2] * x];
}

// ------------------------------------------------------------------ Télécommande, empreinte, masque
/** Télécommande : `M` à la main, face vers +z local, haut vers +y. */
export function telecommande(L: ListeO, M: M4, e = 1): void {
  const N = tr(M, [0, 0, 0], undefined, e); Bx(L, N, [0, 0, 0], [0.31, 0.76, 0.09], "#20243A", "lisse"); pq(L, [0, 0, 0.0475], [0.285, 0.72], texTelec(), { M: N, rug: 0.5 }); Bx(L, N, [0, 0.385, 0], [0.12, 0.03, 0.06], "#8A1E2A", "lisse");
}
export const empreinte = (L: ListeO, sq: SqP, cote: 1 | -1): void => pq(L, [cote * 0.265, 0.2, 0.4075], [0.24, 0.24], texEmpreinte(), { M: sq.tete, alpha: true, r: [0, 0, -0.35 * cote] });
/** Cuillère : creux en haut (+y local), manche vers le bas. */
function cuillere(L: ListeO, M: M4, c = METAL): void { sp(L, [0, 0.22, 0], [0.19, 0.27, 0.08], c, "metal", undefined, M); sp(L, [0, 0.22, 0.02], [0.13, 0.2, 0.07], nuance(c, 0.86), "metal", undefined, M); Bx(L, M, [0, -0.06, 0], [0.05, 0.34, 0.05], c, "metal"); }
/** Masque de Zoé : couronne de cuillères en éventail, deux pinces en cornes, passoire sur la tête. Les yeux et la bouche restent libres. */
export function masque(L: ListeO, sq: SqP): void {
  const H = sq.tete; sp(L, [0, 0.92, -0.02], [1.02, 0.5, 1.02], "#C8D2DE", "metal", undefined, H); Cy(L, H, [0, 0.86, -0.02], [1.08, 0.07, 1.08], "#E2E8F0", "metal"); for (let i = 0; i < 12; i++) { const a = -1.3 + (i * 2.6) / 11; sp(L, [Math.sin(a) * 0.47, 1.0, Math.cos(a) * 0.45], [0.05, 0.05, 0.03], "#5A6478", "mat", undefined, H); }
  for (let i = 0; i < 7; i++) { const a = -1.32 + (i * 2.64) / 6; cuillere(L, tr(H, [Math.sin(a) * 0.62, 0.86 + Math.cos(a) * 0.34, 0.36], [-0.1, 0, -a], 1.15)); }
  for (const s of [-1, 1]) { cuillere(L, tr(H, [s * 0.5, 0.3, 0.38], [0, 0, -s * 2.2], 0.95)); cuillere(L, tr(H, [s * 0.47, 0.02, 0.36], [0, 0, -s * 2.6], 0.85)); }
}
/** Main ouverte devant le visage, doigts vers +y, dos vers +z : `v` écarte les doigts deux par deux, l'œil regarde dans le V. */
export function mainOuverte(L: ListeO, M: M4, peau: string, v = 0.3, sens: 1 | -1 = 1): void {
  Bx(L, M, [0, -0.02, 0], [0.33, 0.28, 0.12], peau, "peau"); for (let i = 0; i < 4; i++) Bx(L, tr(M, [-0.12 + 0.08 * i, 0.1, 0], [0, 0, (i < 2 ? 1 : -1) * v * (i === 1 || i === 2 ? 1 : 1.12)]), [0, 0.16, 0], [0.074, 0.34 - (i === 0 || i === 3 ? 0.05 : 0), 0.09], nuance(peau, i % 2 ? 1 : 0.97), "peau"); Bx(L, tr(M, [sens * 0.16, -0.04, 0.02], [0, 0, -sens * 0.85]), [0, 0.09, 0], [0.085, 0.22, 0.1], peau, "peau");
}
/** Poing, index tendu vers +z local (l'index est au bord du poing, les trois autres doigts repliés se voient). */
export function indexPointe(L: ListeO, M: M4, peau: string): void {
  const B = (p: V3, s: V3, r?: V3) => bx(L, p, s, peau, "peau", r, M, undefined, false);
  B([0, 0, 0], [0.33, 0.37, 0.34]); B([0, 0.125, 0.31], [0.11, 0.105, 0.34]); for (let i = 0; i < 3; i++) B([0, 0.015 - i * 0.088, 0.185], [0.35, 0.074, 0.13]); B([0.17, 0.09, 0.08], [0.08, 0.1, 0.24], [0.35, 0, 0]);
}
/** Bulle de ronflement au nez de papi. */
export const bulle = (L: ListeO, sq: SqP, m: number): void => { const u = 0.5 + 0.5 * Math.sin(m * 1.9), e = 0.1 + 0.26 * u; sp(L, [0.13 + e * 0.3, 0.27, 0.46 + e * 0.36], [e, e, e], "#CDEFFC", "verre", undefined, sq.tete); sp(L, [0.13 + e * 0.42, 0.27 + e * 0.22, 0.46 + e * 0.72], [e * 0.16, e * 0.16, e * 0.1], "#FFFFFF", "sans", undefined, sq.tete); };

// ------------------------------------------------------------------ Lustre
export function lustre(L: ListeO, p: V3, plafond: number, m: number, bal: number): void {
  const h = plafond - p[1], M = tr(null, [p[0], plafond, p[2]], [bal * 0.5, 0, bal]), O: V3 = [0, -h, 0];
  Cy(L, M, [0, -0.05, 0], [0.4, 0.1, 0.4], "#D8A83E", "metal"); tube(L, pt(M, [0, -0.05, 0]), pt(M, [0, -h + 0.35, 0]), 0.06, "#C8902E", "metal"); sp(L, [0, -h + 0.18, 0], [0.32, 0.4, 0.32], "#D8A83E", "metal", undefined, M); sp(L, [0, -h - 0.16, 0], [0.2, 0.24, 0.2], "#D8A83E", "metal", undefined, M);
  for (let i = 0; i < 6; i++) {
    const a = (i * PI) / 3 + 0.3, q: V3 = [O[0] + Math.sin(a) * 0.82, O[1] + 0.1, O[2] + Math.cos(a) * 0.82], mi: V3 = [Math.sin(a) * 0.45, O[1] - 0.1, Math.cos(a) * 0.45];
    tube(L, pt(M, [0, O[1] + 0.05, 0]), pt(M, mi), 0.065, "#D8A83E", "metal"); tube(L, pt(M, mi), pt(M, q), 0.065, "#D8A83E", "metal");
    Cy(L, M, [q[0], q[1] + 0.02, q[2]], [0.22, 0.05, 0.22], "#D8A83E", "metal"); Cy(L, M, [q[0], q[1] + 0.13, q[2]], [0.09, 0.2, 0.09], "#FFF6E0", "mat"); Cy(L, M, [q[0], q[1] + 0.34, q[2]], [0.36, 0.28, 0.36], "#FFE2A8", "lum"); L.c[L.c.length - 1].lum = 1.0;
    // pampilles : elles pendent à la verticale du lustre penché, elles tintent avec l'heure du monde
    for (let j = 0; j < 2; j++) { const w = 0.1 * Math.sin(m * 3.1 + i * 1.7 + j) + bal * 1.2, r = j ? 0.45 : 0.82, b = pt(M, [Math.sin(a) * r, O[1] - (j ? 0.12 : 0.02), Math.cos(a) * r]); tube(L, b, [b[0] + w * 0.12, b[1] - 0.12, b[2]], 0.018, "#E8C878", "metal"); sp(L, [b[0] + w * 0.2, b[1] - 0.2, b[2]], [0.095, 0.17, 0.095], i % 2 ? "#E8F6FF" : "#FFD8E8", "verre"); }
  }
}
export { m3 };

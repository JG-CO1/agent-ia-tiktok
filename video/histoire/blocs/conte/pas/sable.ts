/** LE SABLE — PUR : hauteur et couleur en tout point. Les empreintes de histoire.ts y sont creusées pour de bon (semelle, talon, dents, bourrelet). Le vrai rendu en fait un maillage (Sable.tsx). */
import { DERNIERS, FIN_L, FIN_R, GRANDS, GRANDS_E, GRANDS_V, PETITS, PETITS_E, PETITS_V, S_L12, S_LISON, S_PROFOND, S_RUBEN, alea, borne, lisse, mel, type Empreinte, type Lieu, type Semelle } from "./histoire";

export type Trace = { e: Empreinte; s: Semelle; /** effacée : 0 = nette, 1 = disparue */ vieux?: number };
/** Le relief sans les pas : plat au bord de l'eau ; il monte vers les dunes (x > 8), vers la digue (z > 4), vers l'école (z < −61). */
export function relief(x: number, z: number, ou: Lieu = "plage"): number {
  if (ou === "affiche" || ou === "ville" || ou === "bouton" || ou === "toit" || ou === "quai" || ou === "entrepot") return 0;
  const d = Math.max(0, Math.abs(x) * (ou === "ecole" ? 1 : x < 0 ? 0 : 1) - 8), v = ou === "vague" || ou === "finale" || ou === "ecole" ? 0 : Math.max(0, z - 4), e = ou === "ecole" ? 0 : Math.max(0, -61 - z);
  return Math.min(2.6, 0.055 * d ** 1.4) + Math.min(1.7, 0.085 * v ** 1.3) + Math.min(1.4, 0.06 * e ** 1.4);
}
const rides = (x: number, z: number): number => 0.011 * Math.sin(z * 4.3 + 1.7 * Math.sin(x * 0.9 + z * 0.23)) + 0.007 * Math.sin(x * 2.1 - z * 1.3);
/** Traces de l'esplanade : chacun les siennes ; `VILLE_DAME` = celle que le monsieur va toucher, `VILLE_CHAT` = les pattes. */
export const S_DAME: Semelle = { l: 0.62, w: 0.36, av: 0.05, prof: 0.055 }, S_HOMME: Semelle = { l: 0.78, w: 0.44, av: 0.06, prof: 0.06 }, S_PATTE: Semelle = { l: 0.26, w: 0.26, av: 0, prof: 0.04, nu: true };
const rang = (n: number, x0: number, z0: number, ry: number, pas: number, lat: number, courbe = 0): Empreinte[] => { let x = x0, z = z0, a = ry; return Array.from({ length: n }, (_, k) => { const c = (k % 2 ? 1 : -1) as 1 | -1, r = { x: x + Math.cos(a) * lat * c, z: z - Math.sin(a) * lat * c, cx: x, cz: z, ry: a, c }; x += Math.sin(a) * pas; z += Math.cos(a) * pas; a += courbe; return r; }); };
/** La dame s'est arrêtée à droite, la dernière trace nette est devant le monsieur ; le chat, lui, est au bout de ses pattes. */
export const DAME: Empreinte[] = rang(7, -2.62, 1.62, 1.5708, 0.62, 0.17), PATTES: Empreinte[] = rang(15, -5.4, 2.6, 1.5708, 0.42, 0.13);
/** La marelle : cinq passants, chacun sa ligne (z), son sens, ses points d'appel. Ils retombent toujours ENTRE les traces. */
export type Saut = { id: string; pts: Array<[number, number]>; ry: number; dt: number; dec: number };
const zigzag = (id: string, z: number, x0: number, s: 1 | -1, n: number, l: number, dt: number, dec: number): Saut => ({ id, ry: (s * 3.14159) / 2, dt, dec, pts: Array.from({ length: n }, (_, i) => [x0 + s * l * i, z + (i % 2 ? 0.17 : -0.17) + 0.06 * Math.sin(i * 2.3)] as [number, number]) });
export const SAUTS: Saut[] = [zigzag("presse", -1.9, -4.6, 1, 16, 0.78, 0.62, 0), zigzag("gamin", -3.2, -6.4, 1, 18, 0.66, 0.54, 0.35), zigzag("mamie", -4.85, 4.6, -1, 15, 0.58, 0.7, 0.2), zigzag("papa", -6.1, 3.0, -1, 14, 0.66, 0.7, 0.1)];
const libre = (e: Empreinte): boolean => SAUTS.every((q) => q.pts.every(([x, z]) => Math.hypot(e.x - x, e.z - z) > 0.56)) && Math.hypot(e.x + 0.95, e.z - 0.35) > 0.7 && !(Math.abs(e.z - 1.62) < 0.5 && e.x < 2.6);
export const MARELLE: Empreinte[] = [...rang(17, -5.6, -1.4, 1.75, 0.66, 0.2), ...rang(16, 5.0, -1.9, -1.72, 0.66, 0.2), ...rang(12, -2.4, -6.4, 0.25, 0.7, 0.2), ...rang(12, 2.6, 4.2, -2.95, 0.7, 0.2), ...rang(14, 4.6, -4.2, -1.4, 0.66, 0.2), ...rang(14, -4.4, -3.2, 1.9, 0.66, 0.2)].filter(libre);
const T = (E: Empreinte[], s: Semelle, vieux = 0): Trace[] => E.map((e) => ({ e, s, vieux }));
/** Les nouvelles traces de la fin : deux files, toutes neuves, qui s'arrêtent sous leurs pieds. */
export const TRACES: Partial<Record<Lieu, Trace[]>> = {
  vague: [...T(GRANDS_V, S_RUBEN), ...T(PETITS_V, S_LISON, 0.25)],
  plage: [...T(GRANDS, S_RUBEN), ...T(PETITS, S_LISON, 0.25)], jadis: [...T(GRANDS, S_RUBEN), ...T(PETITS, S_LISON)], matin: [...T(GRANDS, S_RUBEN), ...T(PETITS, S_LISON)],
  ecole: [...T(GRANDS_E, S_RUBEN), ...T(PETITS_E, S_LISON, 0.2), ...T(DERNIERS, S_PROFOND)],
  affiche: T(MARELLE, S_HOMME), ville: [...T(DAME, S_DAME), ...T(PATTES, S_PATTE), ...T(MARELLE, S_HOMME)],
  finale: [...T(FIN_R, S_RUBEN), ...T(FIN_L, S_L12)],
};

/** Distance signée au contour d'une semelle (négatif = dedans), dans son repère : `u` en travers, `v` vers la pointe. */
export function contour(u: number, v: number, s: Semelle): number {
  const L = s.l / 2, q = borne((v + L) / s.l), w = (s.w / 2) * (s.nu ? 1 : q < 0.34 ? 0.84 : q < 0.5 ? mel(0.84, 0.72, lisse((q - 0.34) / 0.1)) : mel(0.72, 1, lisse((q - 0.5) / 0.22))), r = Math.min(s.w * 0.36, w * 0.9);
  const a = Math.abs(u) - w + r, b = Math.abs(v) - L + r; return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - r;
}
const CASE = 1.6;
const casiers = new Map<Lieu, Map<string, Trace[]>>();
function pres(ou: Lieu, x: number, z: number): Trace[] {
  let g = casiers.get(ou);
  if (!g) { casiers.set(ou, (g = new Map())); for (const t of TRACES[ou] ?? []) for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const c = `${Math.floor(t.e.x / CASE) + i},${Math.floor(t.e.z / CASE) + j}`; (g.get(c) ?? g.set(c, []).get(c)!).push(t); } }
  return g.get(`${Math.floor(x / CASE)},${Math.floor(z / CASE)}`) ?? [];
}
export type PointSable = { y: number; /** clarté */ k: number; /** 0 = blond, 1 = brun mouillé */ m: number };
/** `traces` = false : le même sable avant que personne n'y ait marché. */
export function sable(ou: Lieu, x: number, z: number, traces = true): PointSable {
  let y = relief(x, z, ou) + rides(x, z) * (ou === "ville" || ou === "affiche" ? 0.6 : 1), k = 0.97 + 0.05 * Math.sin(x * 1.3 + 2 * Math.sin(z * 0.7)) + 0.035 * (alea(Math.round(x * 23) + Math.round(z * 23) * 57) - 0.5), m = 0;
  let creux = 0, bord = 0, fond = 0;
  for (const { e, s, vieux = 0 } of traces ? pres(ou, x, z) : []) {
    const dx = x - e.x, dz = z - e.z, c = Math.cos(e.ry), n = Math.sin(e.ry), u = dx * c - dz * n, v = dx * n + dz * c - s.av; if (Math.abs(u) > s.w && Math.abs(v) > s.l) continue;
    const dist = contour(u, v, s), f = 1 - vieux, p = lisse(-dist / 0.055 + 0.1); if (dist > 0.3) continue;
    const dent = s.nu || s.w < 0.3 ? 0 : 0.022 * lisse((Math.sin((v / s.l) * (s.w > 0.5 ? 46 : 38) + (Math.abs(u) / s.w) * 2.2) + 0.1) / 0.5) * lisse((-dist - 0.07) / 0.03);
    if (p > 0) { creux = Math.max(creux, (s.prof - dent) * p * f); fond = Math.max(fond, p * f * (dent > 0.01 ? 0.72 : 1)); }
    bord = Math.max(bord, f * Math.exp(-(((dist - 0.075) / 0.06) ** 2)) * (s.w > 0.5 ? 1 : 0.45));
  }
  const q = 1 - fond; y += 0.042 * bord * q - creux; k *= mel(1, 0.6, fond) * (1 + 0.09 * bord * q); m = Math.max(m, fond * 0.7);
  if (ou === "bouton") { const b = boutonSable(x, z); y += b.y; k *= b.k; }
  return { y, k, m };
}
/** Le bouton dessiné dans le sable : un grand rectangle arrondi, un sillon tout autour, le milieu lissé. */
export const BOUTON = { l: 4.3, p: 1.9, z: 0.2 } as const;
export function boutonDist(x: number, z: number): number { const r = 0.6, a = Math.abs(x) - BOUTON.l / 2 + r, b = Math.abs(z - BOUTON.z) - BOUTON.p / 2 + r; return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - r; }
function boutonSable(x: number, z: number): { y: number; k: number } { const d = boutonDist(x, z), s = Math.exp(-((d / 0.075) ** 2)), b = Math.exp(-(((Math.abs(d) - 0.17) / 0.07) ** 2)); return { y: -0.09 * s + 0.04 * b * (1 - s) + 0.02 * lisse(-d / 0.2), k: (1 - 0.42 * s) * (1 + 0.07 * b) }; }
/** Les axes du maillage : fins autour du chemin, larges au loin. `z` = [début, fin, pas] de la zone vue de près. */
export function axes(ou: Lieu, za: number, zb: number, pas: number): { xs: number[]; zs: number[] } {
  const A = axes0(ou, za, zb, pas); return ou === "ecole" ? { xs: A.xs, zs: [-3.52, ...A.zs.filter((z) => z > -3.5)] } : A;
}
function axes0(ou: Lieu, za: number, zb: number, pas: number): { xs: number[]; zs: number[] } {
  const seg = (S: Array<[number, number, number]>): number[] => { const v: number[] = []; for (const [a, b, p] of S) { const n = Math.max(1, Math.round((b - a) / p)); for (let i = 0; i < n; i++) v.push(a + ((b - a) * i) / n); } v.push(S[S.length - 1][1]); return v; };
  const gauche = ou === "ville" || ou === "affiche" ? 6 : ou === "bouton" ? 2.7 : ou === "finale" ? 1.9 : 1.15, droite = ou === "ville" || ou === "affiche" ? 6 : ou === "bouton" ? 2.7 : ou === "finale" ? 2.1 : 2.15, fx = ou === "ville" || ou === "affiche" ? Math.max(pas, 0.06) : pas;
  return { xs: seg([[-90, -14, 6], [-14, -gauche - 2, 1], [-gauche - 2, -gauche, 0.3], [-gauche, droite, fx], [droite, droite + 4, 0.45], [droite + 4, 46, 1.6]]), zs: seg([[-90, Math.min(za - 25, -70), 5], [Math.min(za - 25, -70), za - 24, 0.6], [za - 24, za, ou === "plage" || ou === "jadis" || ou === "matin" ? 0.16 : 0.6], [za, zb, pas], [zb, Math.max(zb + 2, 18), 0.6], [Math.max(zb + 2, 18), Math.max(zb + 6, 40), 4]]) };
}

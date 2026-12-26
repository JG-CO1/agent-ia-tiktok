/** « Le marché aux défauts » (marche-defauts) — LES DÉFAUTS (petites bêtes de laine et de boutons), la montre du père, les assiettes à fleurs, le panier, l'étal. PUR. */
import { PI, alea, borne, demarche, lisse, mel, pt, tr, type Dem, type M4, type V3 } from "./histoire";
import { bx, cable, cy, nuance, pq, sp, tube, type Fam, type ListeO } from "./outils";
import { texAssiette, texCadran, texEtiquette, texG, texTimide } from "./toile";

export const B = (L: ListeO, p: V3, s: V3, c: string, k: Fam = "mat", M: M4 | null = null, r?: V3, lum?: number): void => bx(L, p, s, c, k, r, M, lum, false);
export const Y = (L: ListeO, p: V3, s: V3, c: string, k: Fam = "mat", M: M4 | null = null, r?: V3, lum?: number): void => cy(L, p, s, c, k, r, M, lum, false);
export const S = (L: ListeO, p: V3, s: V3, c: string, k: Fam = "mat", M: M4 | null = null, r?: V3, lum?: number): void => sp(L, p, s, c, k, r, M, lum);
export const mc = (a: string, b: string, k: number): string => { const p = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), A = p(a), Q = p(b); return `#${A.map((v, i) => Math.max(0, Math.min(255, Math.round(v + (Q[i] - v) * k))).toString(16).padStart(2, "0")).join("")}`; };
/** Repère dont l'axe y va de `a` vers `b` (bras de laine, ficelle, élastique) ; z regarde plutôt la caméra (+z). */
function tige(L: ListeO, a: V3, b: V3, e: number, c: string, k: Fam = "laine"): void { tube(L, a, b, e, c, k); }
/** Bras de laine en trois morceaux entre deux points du monde, un peu mou. */
function bras(L: ListeO, a: V3, b: V3, e: number, c: string, mou: number): void {
  const m = (u: number): V3 => [mel(a[0], b[0], u), mel(a[1], b[1], u) - mou * 4 * u * (1 - u), mel(a[2], b[2], u) + 0.25 * mou * 4 * u * (1 - u)], q: V3[] = [a, m(0.34), m(0.67), b];
  for (let i = 0; i < 3; i++) { tige(L, q[i], q[i + 1], e, c); S(L, q[i + 1], [e * 1.02, e * 1.02, e * 1.02], c, "laine"); }
}
// ------------------------------------------------------------------ Étiquettes
/** Étiquette de carton pendue à une ficelle : `M` = l'œillet, l'étiquette pend vers −y. */
export function etiquette(L: ListeO, M: M4, s: string, l = 0.62, rouge = false, r?: V3): void {
  const G = tr(M, [0, 0, 0], r); B(L, [0.052 * l, -0.235 * l, -0.012], [l * 0.85, l * 0.44, 0.016], "#D8B67C", "papier", G); pq(L, [0, -0.235 * l, 0.004], [l, l * 0.47], texEtiquette(s, rouge), { M: G, alpha: true, rug: 0.9 });
}
// ------------------------------------------------------------------ LA MALADRESSE
export const JAUNE = "#F2B21E", JAUNE_F = "#C98A10", BORDEAUX = "#A3233F";
export type Yeux = "rond" | "joie" | "bas" | "grand" | "ferme" | "triste";
export type Bouche = "sourire" | "rire" | "o" | "triste" | "plat";
export type Mal = {
  dem?: Dem; /** étirement de la boule */ forme?: V3; /** où va la main du bras trop long (monde) */ main?: V3; /** et la courte */ courte?: V3; yeux?: Yeux; bouche?: Bouche; /** pupilles −1..1 */ regard?: [number, number];
  /** l'étiquette à son cou */ etiq?: string; /** ficelle de l'étiquette tendue vers ce point (monde) */ corde?: V3; /** assise : les pieds vers l'avant */ assis?: number; /** pieds pendants (tenue en l'air) */ pend?: number; /** jambes : pas de clignement */ fixe?: boolean; /** roulis ajouté */ roule?: number; penche?: number; mou?: number;
};
/** Deux gros boutons cousus en guise d'yeux : jamais la même taille. */
function oeil(L: ListeO, M: M4, p: V3, d: number, c: string, y: Yeux, rg: [number, number], T: number, fixe?: boolean): void {
  const cli = !fixe && (T * 0.37 + 0.2) % 1 < 0.05, z = p[2];
  if (y === "joie" || y === "ferme" || cli) { const a = y === "joie" ? 1 : -1; for (const s of [-1, 1]) B(L, [p[0] + s * d * 0.24, p[1] - a * d * 0.02, z + 0.02], [d * 0.62, d * 0.2, 0.04], "#2E1C10", "lisse", M, [0, 0, -s * a * 0.62]); return; }
  const g = y === "grand" ? 1.2 : 1, D = d * g; Y(L, p, [D * 1.22, 0.05, D * 1.22], c, "lisse", M, [PI / 2, 0, 0]); Y(L, [p[0], p[1], z + 0.02], [D, 0.05, D], "#FFFDF4", "lisse", M, [PI / 2, 0, 0]);
  const e = D * (y === "grand" ? 0.44 : 0.56), m = (D - e) * 0.42, q: V3 = [p[0] + rg[0] * m, p[1] + rg[1] * m, z + 0.045]; Y(L, q, [e, 0.04, e], "#241408", "lisse", M, [PI / 2, 0, 0]); S(L, [q[0] - e * 0.18, q[1] + e * 0.2, z + 0.07], [e * 0.32, e * 0.32, 0.03], "#FFFFFF", "lum", M, undefined, 1.1);
  if (y === "bas" || y === "triste") B(L, [p[0], p[1] + D * 0.34, z + 0.055], [D * 1.1, D * 0.42, 0.05], JAUNE_F, "laine", M, [0, 0, y === "triste" ? (p[0] > 0 ? -0.3 : 0.3) : 0]);
}
/**
 * LA MALADRESSE : boule de laine moutarde, deux pieds GAUCHES (un « G » sur chaque chaussure), un bras trop long, rapiécée avec la laine du pull de Margot.
 * `M` = le point du sol entre ses pieds, face vers +z ; ≈ 0,8 u de haut. Sa façon de bouger vient de `demarche` (une seule fonction pour tout le film).
 */
export function maladresse(L: ListeO, M0: M4, T: number, e = 1, o: Mal = {}): void {
  const d = o.dem, m = borne((d?.mou ?? 0) + (o.mou ?? 0), -0.6, 1), ch = d?.chute ?? 0, assis = o.assis ?? 0, pend = o.pend ?? 0;
  const M = tr(M0, [0, 0, 0], undefined, e), G = tr(M, [0, (d?.y ?? 0) + 0.24 * ch - 0.1 * assis, 0], [(d?.rx ?? 0) + (o.penche ?? 0), 0, (d?.rz ?? 0) + (o.roule ?? 0)]);
  const f = o.forme ?? [1 + 0.24 * m, 1 - 0.3 * m, 1 + 0.2 * m], res = 0.008 * Math.sin(T * 3.1), C = tr(G, [0, 0.46 - 0.08 * m, 0], undefined, [f[0], f[1] + res, f[2]]);
  // la boule : laine, coutures, une pièce de pull bordeaux, une houppe de brins
  S(L, [0, 0, 0], [0.68, 0.64, 0.6], JAUNE, "laine", C); S(L, [0, -0.09, 0.03], [0.6, 0.48, 0.55], nuance(JAUNE, 1.08), "laine", C);
  for (let i = 0; i < 5; i++) B(L, [Math.sin(-1.0 + i * 0.5) * 0.3, 0.22 - 0.09 * Math.abs(i - 2), -0.02 + Math.cos(-1.0 + i * 0.5) * 0.2], [0.02, 0.07, 0.02], "#8A5A0C", "mat", C, [0.4, 0, 0.3 * (i - 2)]);
  B(L, [0.215, -0.185, 0.2], [0.17, 0.15, 0.04], BORDEAUX, "laine", C, [0.4, 0.62, 0.12]); for (let i = 0; i < 4; i++) B(L, [0.215 + (i % 2 ? 0.075 : -0.075) * 0.9, -0.185 + (i < 2 ? 0.05 : -0.05), 0.225 - (i % 2 ? 0.05 : -0.02)], [0.05, 0.016, 0.02], "#FFF3D6", "mat", C, [0.4, 0.62, 0.3]);
  for (let i = 0; i < 7; i++) { const a = i * 0.9; tube(L, pt(C, [0.05 * Math.sin(a), 0.29, 0.05 * Math.cos(a)]), pt(C, [(0.13 + 0.05 * alea(i)) * Math.sin(a) + 0.03 * Math.sin(T * 5 + i), 0.42 + 0.1 * alea(i * 3), (0.12 + 0.04 * alea(i * 5)) * Math.cos(a)]), 0.045 * e, i % 2 ? JAUNE_F : "#FFCB3E", "laine"); }
  // le visage
  const y = o.yeux ?? "rond", rg = o.regard ?? [0.2 * Math.sin(T * 0.9), 0.1], z = 0.265; oeil(L, C, [-0.135, 0.07, z], 0.185, "#D8452E", y, rg, T, o.fixe); oeil(L, C, [0.125, 0.085, z + 0.005], 0.15, "#2E8FB8", y, rg, T, o.fixe);
  for (const s of [-1, 1]) S(L, [s * 0.245, -0.05, 0.2], [0.11, 0.075, 0.06], "#FF8A5C", "laine", C);
  const b = o.bouche ?? "sourire", yb = -0.075, zb = 0.3;
  if (b === "o") { S(L, [0, yb - 0.02, zb - 0.02], [0.11, 0.13, 0.07], "#4A1810", "lisse", C); S(L, [0, yb - 0.05, zb], [0.07, 0.05, 0.05], "#E8604A", "lisse", C); }
  else if (b === "rire") { S(L, [0, yb - 0.02, zb - 0.025], [0.23, 0.17, 0.08], "#4A1810", "lisse", C); B(L, [0, yb + 0.05, zb + 0.004], [0.26, 0.07, 0.05], nuance(JAUNE, 1.08), "laine", C); S(L, [0, yb - 0.065, zb + 0.002], [0.12, 0.06, 0.05], "#E8604A", "lisse", C); }
  else { const c = b === "triste" ? -1 : b === "plat" ? 0 : 1; for (let i = 0; i < 4; i++) { const u = (i - 1.5) / 1.5; B(L, [u * 0.075, yb + c * 0.04 * u * u - 0.02 * c, zb + 0.012 - 0.012 * Math.abs(u)], [0.062, 0.026, 0.03], "#4A1810", "mat", C, [0, 0, c * u * 0.62]); } }
  // les deux pieds gauches : même forme, même sens, un « G » sur chacun
  for (const s of [-1, 1]) {
    const lv = s < 0 ? d?.d ?? 0 : d?.g ?? 0, sur = d ? 1 - ch : 1, P: V3 = [s * 0.15, mel(0.1, 0.2, assis) - 0.1 * pend + 0.12 * lv * sur, 0.05 + 0.1 * lv + 0.26 * assis], K = tr(G, P, [mel(-0.25 * lv, -1.25, assis) + 0.75 * pend + 0.25 * Math.sin(T * 4 + s) * pend, -0.24, 0]);
    tube(L, pt(G, [s * 0.13, 0.26, 0.02]), pt(K, [0, 0.05, -0.05]), 0.1 * e, JAUNE_F, "laine");
    B(L, [0, -0.07, 0.03], [0.22, 0.05, 0.36], "#FFF6E0", "mat", K); B(L, [0, 0.0, -0.03], [0.2, 0.11, 0.24], "#C2281E", "cuir", K); S(L, [0.035, -0.005, 0.13], [0.25, 0.14, 0.2], "#C2281E", "cuir", K); S(L, [-0.05, -0.02, 0.15], [0.12, 0.1, 0.14], "#C2281E", "cuir", K);
    pq(L, [0.03, 0.074, 0.12], [0.15, 0.15], texG(), { M: K, r: [-PI / 2 + 0.16, 0, 0], alpha: true, rug: 0.8 });
  }
  // un bras court, un bras trop long
  const eg = pt(C, [0.3, -0.02, 0.06]), ed = pt(C, [-0.3, 0.0, 0.06]), v = Math.sin(T * 6.2) * 0.02;
  const cg = o.courte ?? pt(G, [0.44, 0.34 + 0.3 * (d?.joie ?? 0) + v, 0.14 + 0.1 * ch]), cd = o.main ?? pt(G, ((a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)])(d ? [-0.44 - 0.06 * Math.sin(T * 5), 0.12 + 0.62 * (d.joie ?? 0) + 0.1 * (d.g ?? 0), 0.16 + 0.1 * (d.d ?? 0)] : [-0.46, 0.09, 0.14], [-0.32, 0.78, 0.12], lisse(borne((ch - 0.05) / 0.8))));
  bras(L, eg, cg, 0.105 * e, JAUNE_F, 0.01); S(L, cg, [0.16 * e, 0.16 * e, 0.16 * e], "#FFCB3E", "laine");
  bras(L, ed, cd, 0.105 * e, JAUNE_F, o.main ? 0.015 : 0.05 * e); S(L, cd, [0.18 * e, 0.18 * e, 0.18 * e], "#FFCB3E", "laine"); S(L, [cd[0] + 0.07 * e, cd[1] + 0.05 * e, cd[2] + 0.02], [0.08 * e, 0.1 * e, 0.08 * e], "#FFCB3E", "laine");
  // l'étiquette, au cou
  if (o.etiq) { const c0 = pt(C, [0.0, -0.17, 0.3]); etiquette(L, tr(C, [0.02, -0.16, 0.315], [-0.16 + 0.5 * ch, 0, 0.06 + 0.05 * Math.sin(T * 2.6)]), o.etiq, 0.6); for (const s of [-1, 1]) tube(L, pt(C, [s * 0.28, 0.02, 0.17]), c0, 0.022 * e, "#B0502E", "laine"); if (o.corde) cable(L, c0, o.corde, 0.02, 0.028, "#B0502E", 4); }
}
/** Étirée comme un élastique entre deux points du monde : `a` = la chaussure où elle s'accroche de sa grande main, `b` = la main qui la tire par la houppe. `k` 1 = tendue à craquer. */
export function etiree(L: ListeO, a: V3, b: V3, T: number, k: number, e = 1.35): void {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), an = Math.atan2(b[1] - a[1], b[0] - a[0]), v = 0.012 * Math.sin(T * 70) * k, q = (u: number): V3 => [mel(a[0], b[0], u), mel(a[1], b[1], u) + v, mel(a[2], b[2], u)];
  const c = q(0.66), long = borne(l * 0.3, 0.5, 1.1), M = tr(null, c, [0, 0, an]);
  // le corps : un œuf de laine couché le long de l'élastique ; il s'effile des deux côtés
  S(L, [0, 0, 0], [long * 1.25, 0.6 * e * 0.86, 0.56 * e * 0.86], JAUNE, "laine", M); S(L, [-0.05, -0.05, 0.03], [long * 1.05, 0.44 * e, 0.5 * e * 0.86], nuance(JAUNE, 1.08), "laine", M);
  for (let i = 0; i < 6; i++) { const u = i / 5; S(L, [long * (0.5 + 0.34 * u), 0, 0], [0.36, mel(0.36, 0.13, u) * e, mel(0.34, 0.13, u) * e], i % 2 ? JAUNE_F : "#FFCB3E", "laine", M); S(L, [-long * (0.5 + 0.4 * u), 0, 0], [0.4, mel(0.4, 0.15, u) * e, mel(0.36, 0.15, u) * e], i % 2 ? JAUNE_F : JAUNE, "laine", M); }
  tige(L, pt(M, [long * 0.7, 0, 0]), b, 0.13 * e, "#FFCB3E"); tige(L, pt(M, [-long * 0.8, 0, 0]), a, 0.16 * e, JAUNE_F);
  for (let i = 1; i < 5; i++) { const w = mel(0, 1, i / 5), p: V3 = [mel(a[0], pt(M, [-long * 0.8, 0, 0])[0], w), mel(a[1], pt(M, [-long * 0.8, 0, 0])[1], w), a[2]]; S(L, p, [0.19 * e, 0.06, 0.19 * e], "#FFE08A", "laine", null, [0, 0, an - PI / 2]); }
  S(L, a, [0.3 * e, 0.24 * e, 0.3 * e], "#FFCB3E", "laine"); S(L, [a[0] - 0.05, a[1] + 0.13, a[2] + 0.12], [0.15 * e, 0.11 * e, 0.12 * e], "#FFCB3E", "laine");
  // le visage, droit malgré tout : elle trouve ça très drôle
  const F = tr(null, [c[0], c[1], c[2] + 0.2 * e], [0, 0, an * 0.55], e * 1.12); oeil(L, F, [-0.16, 0.08, 0.05], 0.21, "#D8452E", "grand", [0.3, 0.1], T, true); oeil(L, F, [0.13, 0.1, 0.055], 0.17, "#2E8FB8", "grand", [0.3, 0.1], T, true);
  S(L, [-0.02, -0.1, 0.045], [0.24, 0.16, 0.09], "#4A1810", "lisse", F); S(L, [-0.02, -0.14, 0.075], [0.13, 0.06, 0.05], "#E8604A", "lisse", F); for (const s of [-1, 1]) S(L, [s * 0.27, -0.03, 0.02], [0.11, 0.08, 0.05], "#FF8A5C", "laine", F);
  // ses deux pieds gauches battent l'air
  for (const s of [-1, 1]) { const K = tr(null, [c[0] + s * 0.2 - 0.05, c[1] - 0.4 * e + 0.05 * Math.sin(T * 26 + s * 2), c[2] + 0.12], [0.5 + 0.4 * Math.sin(T * 26 + s), -0.3, 0.2 * s], e); tube(L, [c[0] + s * 0.14, c[1] - 0.2 * e, c[2] + 0.05], pt(K, [0, 0.05, -0.04]), 0.11 * e, JAUNE_F, "laine"); B(L, [0, -0.07, 0.03], [0.22, 0.05, 0.36], "#FFF6E0", "mat", K); B(L, [0, 0, -0.03], [0.2, 0.11, 0.24], "#C2281E", "cuir", K); S(L, [0.03, 0, 0.13], [0.24, 0.14, 0.2], "#C2281E", "cuir", K); pq(L, [0.02, 0.074, 0.12], [0.15, 0.15], texG(), { M: K, r: [-PI / 2 + 0.16, 0, 0], alpha: true }); }
}
// ------------------------------------------------------------------ Les autres défauts
/** Une petite bête de laine quelconque de l'étal : couleur, forme et tics tirés de la graine. ≈ 0,55 u. */
export function bestiole(L: ListeO, M0: M4, c: string, g: number, T: number, e = 1, s?: string): void {
  const h = 0.75 + 0.6 * alea(g * 3), w = 1.15 - 0.3 * alea(g * 5), M = tr(M0, [0, 0.02 * Math.abs(Math.sin(T * 2.2 + g * 2)), 0], [0, 0.25 * Math.sin(T * 0.8 + g), 0.05 * Math.sin(T * 1.7 + g)], e);
  S(L, [0, 0.27 * h, 0], [0.5 * w, 0.54 * h, 0.46 * w], c, "laine", M); const y = 0.33 * h, cl = (T * 0.29 + g * 0.37) % 1 < 0.05;
  for (const q of [-1, 1]) { if (cl) B(L, [q * 0.1, y, 0.2 * w], [0.1, 0.022, 0.05], "#241408", "lisse", M); else { Y(L, [q * 0.1, y, 0.205 * w], [0.14, 0.04, 0.14], "#FFFDF4", "lisse", M, [PI / 2, 0, 0]); Y(L, [q * 0.1 + 0.02 * Math.sin(T * 0.7 + g), y, 0.215 * w], [0.075, 0.05, 0.075], "#241408", "lisse", M, [PI / 2, 0, 0]); } S(L, [q * 0.14, 0.05, 0.1], [0.16, 0.1, 0.2], nuance(c, 0.72), "laine", M); }
  B(L, [0, y - 0.12, 0.215 * w], [0.11, 0.024, 0.03], "#4A1810", "mat", M, [0, 0, 0.2 * (alea(g) - 0.5)]);
  const t = Math.floor(alea(g * 11) * 4); if (t === 0) for (const q of [-1, 1]) S(L, [q * 0.15, 0.55 * h, 0], [0.12, 0.26, 0.1], nuance(c, 1.15), "laine", M, [0, 0, -q * 0.4]); else if (t === 1) S(L, [0, 0.58 * h, 0], [0.16, 0.16, 0.16], nuance(c, 1.25), "laine", M); else if (t === 2) for (let i = 0; i < 4; i++) B(L, [-0.12 + 0.08 * i, 0.56 * h, 0], [0.035, 0.17, 0.035], nuance(c, 0.7), "laine", M, [0, 0, 0.3 - 0.2 * i]); else Y(L, [0, 0.55 * h, 0], [0.34, 0.06, 0.34], nuance(c, 0.7), "laine", M);
  if (s) etiquette(L, tr(M, [0, 0.17 * h, 0.25 * w], [-0.1, 0, 0.05]), s, 0.46);
}
/** LA COLÈRE : une bouilloire rouge qui siffle. `r` 0..1 = rage (tremble, couvercle qui saute) ; 0 = elle ronronne, yeux fermés. ≈ 1 u. */
export function colere(L: ListeO, M0: M4, T: number, r: number, e = 1): void {
  const v = r * 0.035, M = tr(M0, [v * Math.sin(T * 51), 0.03 * r * Math.abs(Math.sin(T * 23)), v * Math.sin(T * 43)], [0, 0, 0.05 * r * Math.sin(T * 37) + (1 - r) * 0.05 * Math.sin(T * 2)], e), res = 1 + (1 - r) * 0.03 * Math.sin(T * 5), c = mc("#D8402E", "#F0261A", r);
  S(L, [0, 0.42, 0], [0.92 * res, 0.8 / res, 0.86 * res], c, "laine", M); S(L, [0, 0.3, 0.02], [0.86, 0.56, 0.84], nuance(c, 1.06), "laine", M); Y(L, [0, 0.06, 0], [0.7, 0.1, 0.7], "#7A1C14", "laine", M);
  const lev = r * 0.09 * Math.abs(Math.sin(T * 19)); Y(L, [0, 0.8 + lev, 0], [0.52, 0.09, 0.52], "#8E2018", "lisse", M, [0.08 * r * Math.sin(T * 31), 0, 0.1 * r * Math.sin(T * 27)]); S(L, [0, 0.89 + lev, 0], [0.16, 0.16, 0.16], "#FFD04A", "lisse", M);
  for (let i = 0; i < 4; i++) S(L, [0.44 + 0.1 * i, 0.4 + 0.1 * i, 0], [0.24 - 0.02 * i, 0.2 - 0.015 * i, 0.22 - 0.02 * i], nuance(c, i % 2 ? 0.9 : 1), "laine", M); Y(L, [0.81, 0.77, 0], [0.18, 0.06, 0.18], "#FFD04A", "lisse", M, [0, 0, -0.7]);
  for (let i = 0; i < 7; i++) { const a = -0.2 + (i / 6) * (PI + 0.4); S(L, [Math.cos(a) * 0.4, 0.78 + Math.sin(a) * 0.36, -0.03], [0.13, 0.13, 0.13], i % 2 ? "#2E2A30" : "#4A444C", "laine", M); }
  for (const s of [-1, 1]) { if (r > 0.45) { Y(L, [s * 0.17, 0.5, 0.39], [0.21, 0.05, 0.21], "#FFFDF4", "lisse", M, [PI / 2, 0, 0]); Y(L, [s * 0.15, 0.49, 0.415], [0.1, 0.05, 0.1], "#241408", "lisse", M, [PI / 2, 0, 0]); B(L, [s * 0.17, 0.615, 0.4], [0.28, 0.08, 0.07], "#4A0E0A", "laine", M, [0, 0, s * 0.5]); } else for (const q of [-1, 1]) B(L, [s * 0.17 + q * 0.045, 0.5, 0.41], [0.12, 0.035, 0.04], "#241408", "lisse", M, [0, 0, -q * 0.6]); S(L, [s * 0.19, 0.03, 0.2], [0.24, 0.13, 0.3], "#7A1C14", "laine", M); }
  if (r > 0.45) { B(L, [0, 0.3, 0.425], [0.26, 0.09, 0.04], "#FFFDF4", "lisse", M); for (let i = 0; i < 4; i++) B(L, [-0.09 + 0.06 * i, 0.3, 0.45], [0.012, 0.09, 0.012], "#4A0E0A", "mat", M); } else for (const q of [-1, 1]) B(L, [q * 0.05, 0.32, 0.43], [0.12, 0.03, 0.04], "#4A0E0A", "mat", M, [0, 0, q * 0.45]);
}
/** LE RETARD : un escargot de laine verte, un réveil en guise de coquille. `av` = reptation (u). ≈ 1,2 u de long, tête vers +x. */
export function retard(L: ListeO, M0: M4, T: number, av: number, e = 1, sonne = 0): void {
  const M = tr(M0, [0, 0, 0], undefined, e), on = (i: number): number => 0.03 * Math.sin(av * 14 - i * 0.9), v = "#7FB84E";
  for (let i = 0; i < 7; i++) S(L, [-0.56 + i * 0.17, 0.12 + 0.02 * Math.min(i, 3) + on(i), 0], [0.3, 0.22 + 0.02 * Math.min(i, 4), 0.42 - 0.04 * Math.abs(i - 3)], i % 2 ? v : "#92C95E", "laine", M);
  S(L, [0.62, 0.38, 0], [0.32, 0.56, 0.36], v, "laine", M, [0, 0, -0.18]); S(L, [0.7, 0.66, 0.02], [0.44, 0.4, 0.42], "#92C95E", "laine", M);
  for (const s of [-1, 1]) { const P: V3 = [0.7 + s * 0.13, 1.03 + 0.02 * Math.sin(T * 2 + s), 0.06]; tube(L, pt(M, [0.7 + s * 0.09, 0.8, 0.04]), pt(M, P), 0.055 * e, v, "laine"); S(L, P, [0.19, 0.19, 0.19], "#FFFDF4", "lisse", M); Y(L, [P[0] + 0.01, P[1] - 0.01, P[2] + 0.085], [0.09, 0.04, 0.09], "#241408", "lisse", M, [PI / 2, 0, 0]); B(L, [P[0], P[1] + 0.055, P[2] + 0.05], [0.2, 0.09, 0.14], "#6AA03E", "laine", M); }
  B(L, [0.72, 0.6, 0.215], [0.15, 0.028, 0.03], "#33521E", "mat", M, [0, 0, 0.1]);
  const K = tr(M, [-0.12, 0.72, 0], [0, 0, 0.05 * Math.sin(av * 7) + sonne * 0.12 * Math.sin(T * 60)]); Y(L, [0, 0, 0], [1.02, 0.42, 1.02], "#E8602E", "lisse", K, [PI / 2, 0, 0]); Y(L, [0, 0, 0.2], [0.94, 0.05, 0.94], "#B8431A", "lisse", K, [PI / 2, 0, 0]); pq(L, [0, 0, 0.232], [0.86, 0.86], texCadran("#FFF6DC", 0.86, 0.17, true), { M: K, alpha: true, rug: 0.4 });
  for (const s of [-1, 1]) { S(L, [s * 0.3, 0.56, 0], [0.34, 0.24, 0.34], "#F2C230", "metal", K, [0, 0, -s * 0.5]); S(L, [s * 0.34, -0.45, 0.04], [0.14, 0.2, 0.14], "#B8431A", "lisse", K); } B(L, [0.03 * sonne * Math.sin(T * 60), 0.6, 0], [0.06, 0.2, 0.08], "#8A6A20", "metal", K);
}
/** LA TIMIDITÉ : bleue, cachée derrière sa propre étiquette ; `b` 0..1 = l'étiquette baissée (on voit ses yeux). ≈ 1 u. */
export function timidite(L: ListeO, M0: M4, T: number, b: number, e = 1): void {
  const M = tr(M0, [0, 0, 0], undefined, e), tr0 = 0.006 * Math.sin(T * 33), c = "#4F8FE0", yb = 0.56 - 0.44 * b;
  S(L, [0, 0.44, -0.1], [0.76, 0.86, 0.56], c, "laine", M); for (let i = 0; i < 9; i++) { const a = i * 0.7; S(L, [Math.sin(a) * 0.24, 0.84 + 0.05 * alea(i), -0.1 + Math.cos(a) * 0.14], [0.16, 0.18, 0.16], i % 2 ? "#6BA6F0" : c, "laine", M); }
  for (const s of [-1, 1]) { Y(L, [s * 0.15, 0.62, 0.155], [0.2, 0.05, 0.2], "#FFFDF4", "lisse", M, [PI / 2, 0, 0]); Y(L, [s * 0.15, 0.625, 0.18], [0.12, 0.05, 0.12], "#1A1C40", "lisse", M, [PI / 2, 0, 0]); S(L, [s * 0.15 - 0.02, 0.65, 0.21], [0.04, 0.04, 0.03], "#FFFFFF", "lum", M, undefined, 1.1); B(L, [s * 0.16, 0.76, 0.15], [0.15, 0.035, 0.05], "#2A5AA0", "laine", M, [0, 0, -s * 0.3]); S(L, [s * 0.27, 0.52, 0.14], [0.12, 0.08, 0.06], "#FF9AB0", "laine", M); S(L, [s * 0.18, 0.05, 0.08], [0.22, 0.13, 0.28], "#3A72C0", "laine", M); }
  const Q = tr(M, [tr0, yb, 0.33], [0.04 - 0.22 * b, 0, 0.03 * Math.sin(T * 1.3)]); B(L, [0, 0, -0.012], [1.04, 0.86, 0.03], "#D8B67C", "papier", Q); pq(L, [0, 0, 0.006], [1.04, 0.86], texTimide(), { M: Q, rug: 0.9 });
  for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) S(L, [s * (0.31 + 0.1 * i), 0.44, 0.03], [0.1, 0.17, 0.12], i % 2 ? "#6BA6F0" : c, "laine", Q); tube(L, pt(M, [s * 0.33, 0.42, -0.02]), pt(Q, [s * 0.44, 0.36, -0.06]), 0.12 * e, c, "laine"); }
}
// ------------------------------------------------------------------ LA MONTRE du père
/** Angle autour de l'avant-bras qui tourne le cadran vers la caméra. */
const versNous = (K: M4): number => { const m = K.elements; return Math.atan2(m[2] * 0.985 + m[1] * 0.17, m[10] * 0.985 + m[9] * 0.17); };
/**
 * La montre du père, puis du marchand : un gros cadran crème, un bracelet rouge à surpiqûres. Même dessin aux deux poignets. `coude` = repère de l'avant-bras ; le cadran est du côté qui regarde la caméra (+z monde), où que soit le bras.
 */
export function montre(L: ListeO, coude: M4, e = 1.12): void {
  const M = tr(coude, [0, -0.29, 0], [0, versNous(coude), 0]); B(L, [0, 0, 0], [0.45, 0.13, 0.46], "#C22A20", "cuir", M); for (const s of [-1, 1]) B(L, [0, s * 0.045, 0], [0.456, 0.014, 0.466], "#FFE9B8", "mat", M);
  Y(L, [0, 0, 0.25], [0.29 * e, 0.07, 0.29 * e], "#E8B83A", "metal", M, [PI / 2, 0, 0]); Y(L, [0, 0, 0.268], [0.25 * e, 0.05, 0.25 * e], "#FFF8E4", "mat", M, [PI / 2, 0, 0]); Y(L, [0.155 * e, 0, 0.25], [0.06, 0.05, 0.06], "#E8B83A", "metal", M, [0, 0, PI / 2]); pq(L, [0, 0, 0.298], [0.25 * e, 0.25 * e], texCadran("#FFF8E4", 0.42, 0.08), { M, alpha: true, rug: 0.5 });
}
/** Le poignet nu : la marque claire de la montre qu'il n'a plus. */
export const marque = (L: ListeO, coude: M4): void => { const M = tr(coude, [0, -0.345, 0]); B(L, [0, 0, 0], [0.335, 0.055, 0.345], "#FFE2C4", "peau", M); };
// ------------------------------------------------------------------ Vaisselle
/** Assiette à fleurs, couchée à plat dans le repère `M` (dessus vers +y), diamètre `e`. */
export function assiette(L: ListeO, M: M4, e = 0.72): void {
  Y(L, [0, 0.012, 0], [e * 0.56, 0.03, e * 0.56], "#E8E0CE", "lisse", M); Y(L, [0, 0.036, 0], [e, 0.026, e], "#FBF7EC", "lisse", M); Y(L, [0, 0.03, 0], [e * 1.012, 0.018, e * 1.012], "#2E62B8", "lisse", M);
  pq(L, [0, 0.052, 0], [e * 0.985, e * 0.985], texAssiette(), { M, r: [-PI / 2, 0, 0], alpha: true, rug: 0.25 }); pq(L, [0, 0.0, 0], [e * 0.98, e * 0.98], texAssiette(), { M, r: [PI / 2, 0, 0], alpha: true, rug: 0.25 });
}
/** Un tesson : porcelaine blanche, liseré bleu, un bout de fleur. */
export function tesson(L: ListeO, M: M4, i: number, e: number): void {
  const a = 0.6 + 0.9 * alea(i * 3), b = 0.4 + 0.8 * alea(i * 5); B(L, [0, 0, 0], [0.26 * a * e, 0.035, 0.2 * b * e], "#FBF7EC", "lisse", M); B(L, [0.06 * e, 0, 0.05 * e], [0.18 * a * e, 0.034, 0.18 * b * e], "#F6F0E0", "lisse", M, [0, 0.7, 0]);
  if (i % 2) B(L, [0, 0.004, 0.1 * b * e], [0.26 * a * e, 0.034, 0.035 * e], "#2E62B8", "lisse", M); const c = i % 3 ? "#E2453C" : "#3E7AD0"; for (const s of [-1, 1]) for (const q of [-1, 1]) Y(L, [s * 0.03 * e, 0.019 * q, 0.02 * s * e], [0.075 * e, 0.012, 0.075 * e], c, "lisse", M); Y(L, [0, 0, 0], [0.04 * e, 0.052, 0.04 * e], "#F6C94A", "lisse", M);
}
/** Pièce d'or. */
export function piece(L: ListeO, M: M4, e = 0.34): void { Y(L, [0, 0, 0], [e, 0.055, e], "#F2B828", "metal", M); for (const s of [-1, 1]) { Y(L, [0, s * 0.024, 0], [e * 0.76, 0.02, e * 0.76], "#FFD85A", "metal", M); B(L, [0, s * 0.034, 0], [e * 0.1, 0.012, e * 0.42], "#C8860E", "metal", M); } }
/** Verre d'eau : `n` = niveau 0..1. */
export function verre(L: ListeO, M: M4, n = 0.7, e = 1): void { Y(L, [0, 0.2 * e, 0], [0.3 * e, 0.4 * e, 0.3 * e], "#CFEAF6", "verre", M); Y(L, [0, 0.02 * e, 0], [0.3 * e, 0.045 * e, 0.3 * e], "#A8D4EA", "lisse", M); Y(L, [0, 0.4 * e, 0], [0.32 * e, 0.022, 0.32 * e], "#E8F6FC", "lisse", M); if (n > 0.02) Y(L, [0, (0.04 + 0.15 * n) * e, 0], [0.26 * e, 0.3 * n * e, 0.26 * e], "#58B4E8", "lisse", M); }
// ------------------------------------------------------------------ Marché
/** Panier d'osier, coussin au fond ; `vendu` = l'étiquette rouge. Diamètre ≈ 1,1 u. */
export function panier(L: ListeO, M: M4, vendu = 0, T = 0, e = 1, mou = 0): void {
  const G = tr(M, [0, 0, 0], undefined, [e * (1 + 0.05 * mou), e * (1 - 0.1 * mou), e * (1 + 0.05 * mou)]);
  for (let i = 0; i < 4; i++) for (let k = 0; k < 14; k++) { const a = (k / 14) * 2 * PI + (i % 2) * 0.22, r = 0.44 + 0.035 * i; B(L, [Math.sin(a) * r, 0.06 + i * 0.105, Math.cos(a) * r * 0.86], [0.24, 0.1, 0.06], (k + i) % 2 ? "#C98F4C" : "#A86E30", "bois", G, [0, a, 0]); }
  for (let k = 0; k < 14; k++) { const a = (k / 14) * 2 * PI; S(L, [Math.sin(a) * 0.56, 0.47, Math.cos(a) * 0.48], [0.27, 0.1, 0.13], k % 2 ? "#DDA85E" : "#B87C3A", "bois", G, [0, a, 0]); } Y(L, [0, 0.03, 0], [0.86, 0.05, 0.74], "#8A5A28", "bois", G); S(L, [0, 0.1, 0], [0.82, 0.2, 0.7], "#7A2E4A", "laine", G);
  if (vendu > 0) etiquette(L, tr(G, [0.03, 0.5, 0.55], [-0.12, 0, 0.09 * Math.sin(T * 2.4) * Math.exp(-0.2 * vendu) - 0.06]), "VENDU", 1.02, true);
}
/** Toile rayée d'un étal, bordure à festons. `pl` 0..1 : repliée. */
function auvent(L: ListeO, M: M4, l: number, c: string, T: number, pl = 0): void {
  const n = Math.round(l / 0.55), w = l / n, k = 1 - 0.86 * pl; for (let i = 0; i < n; i++) { const x = -l / 2 + w * (i + 0.5), q = i % 2 ? "#FFF4DE" : c; B(L, [x, 4.05 - 0.27 * k, -0.6 + 1.02 * k], [w + 0.004, 0.06, 2.1 * k], q, "tissu", M, [0.27, 0, 0]); B(L, [x, 3.42 + 0.35 * pl + 0.012 * Math.sin(T * 2 + i), -0.6 + 2.04 * k], [w * 0.94, 0.32, 0.05], q, "tissu", M, [0.05 * Math.sin(T * 1.7 + i), 0, 0]); S(L, [x, 3.27 + 0.35 * pl, -0.6 + 2.04 * k], [w * 0.9, 0.24, 0.05], q, "tissu", M); }
}
/** Un étal : plateau à `h`, nappe, poteaux, toile rayée. Face vers +z local, centre du plateau en z = 0. `plie` 0..1 : on remballe. */
export function etal(L: ListeO, M: M4, l: number, p: number, h: number, c: string, nappe: string, T: number, plie = 0): void {
  bx(L, [0, h - 0.05, 0], [l, 0.1, p], "#B07A44", "bois", undefined, M, undefined, "etal"); bx(L, [0, (h - 0.1) / 2, -0.04], [l - 0.12, h - 0.1, p - 0.16], nuance(nappe, 0.86), "tissu", undefined, M, undefined, "etal");
  const n = Math.round(l / 0.42), w = l / n; for (let i = 0; i < n; i++) B(L, [-l / 2 + w * (i + 0.5), h - 0.34, p / 2 + 0.01], [w * 0.98, 0.62 - 0.05 * (i % 2), 0.05], i % 2 ? nappe : nuance(nappe, 1.12), "tissu", M); B(L, [0, h + 0.005, 0], [l - 0.06, 0.02, p - 0.04], nuance(nappe, 1.1), "tissu", M);
  for (const x of [-1, 1]) { bx(L, [x * (l / 2 + 0.06), 2.05, -p / 2 - 0.06], [0.13, 4.1, 0.13], "#8A5A30", "bois", undefined, M, undefined, "poteau"); bx(L, [x * (l / 2 + 0.06), 1.86, p / 2 + 0.62], [0.12, 3.72, 0.12], "#8A5A30", "bois", undefined, M, undefined, "poteau"); }
  auvent(L, M, l + 0.5, c, T, plie);
}
/** Guirlande de fanions entre deux points, qui remue au vent. */
export function fanions(L: ListeO, a: V3, b: V3, creux: number, T: number, g = 0): void { const C = ["#F2453C", "#FFC52E", "#3E9AE8", "#6AC05A", "#FF8A3D", "#B56BE0"], n = Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / 0.55), ry = -Math.atan2(b[2] - a[2], b[0] - a[0]); cable(L, a, b, creux, 0.03, "#F6EFDC", 8); for (let i = 1; i < n; i++) { const u = i / n, M = tr(null, [mel(a[0], b[0], u), mel(a[1], b[1], u) - creux * 4 * u * (1 - u) - 0.02, mel(a[2], b[2], u)], [0.18 * Math.sin(T * 2.6 + i + g), ry, 0]); for (let k = 0; k < 3; k++) B(L, [0, -0.06 - 0.115 * k, 0], [0.32 - 0.11 * k, 0.12, 0.03], C[(i + g) % 6], "tissu", M); } }
export function ballon(L: ListeO, p: V3, e: number, c: string, T: number, g: number, fil: V3): void { const q: V3 = [p[0] + 0.09 * Math.sin(T * 1.1 + g), p[1] + 0.05 * Math.sin(T * 1.7 + g), p[2]], M = tr(null, q, [0.08 * Math.sin(T * 1.6 + g), g, 0.1 * Math.sin(T * 1.3 + g)]); S(L, [0, 0, 0], [0.74 * e, 0.9 * e, 0.74 * e], c, "lisse", M); S(L, [0, -0.48 * e, 0], [0.12 * e, 0.1 * e, 0.12 * e], nuance(c, 0.8), "lisse", M); const m: V3 = [(q[0] + fil[0]) / 2 + 0.08 * Math.sin(T * 1.9 + g), (q[1] + fil[1]) / 2, (q[2] + fil[2]) / 2]; tube(L, [q[0], q[1] - 0.5 * e, q[2]], m, 0.022, "#FFF4DC"); tube(L, m, fil, 0.022, "#FFF4DC"); }
export { demarche };

/** Aides du lieu « varsovie » : gens debout, assis, bougies, lampes à pétrole et à gaz, livres, cheval et traîneau, oiseaux de papier. PUR. */
import { F, acteur, paume, type ActeurM, type Face, type Style } from "../../../atelier/persos";
import { bx, cy, pq, sp, tube, type Fam, type ListeO } from "../../../atelier/dessin";
import { nuance } from "../../../atelier/decors";
import { PI, alea, debout, k01, mel, pt, tr, type M4, type Mb, type Pose, type V3 } from "../../../fleurs/poses";
import { assisSur, mainDe, plante, regarde, saisir, squelette, suit, type Trajet } from "../../../physique/mouvement";
import { femme } from "../../commun";
import { texAile } from "./toile";

export { F, acteur, paume, femme, bx, cy, pq, sp, tube, nuance, PI, alea, k01, mel, pt, tr, regarde, saisir, squelette, plante, suit, mainDe };
export type { ActeurM, Face, Style, Fam, ListeO, M4, Mb, Pose, V3 };

/** Boîte et cylindre TRAVERSABLES (petits détails, tissu, papier). */
export const B = (L: ListeO, p: V3, s: V3, c: string, k: Fam = "mat", r?: V3, M: M4 | null = null, lum?: number): void => bx(L, p, s, c, k, r, M, lum, false);
/** Longue bande le long de x, en tronçons de 6 u au plus : une lame très longue et très mince qui traverse le plan de la caméra peut donner des pixels noirs. `haut` = y du dessus, `e` = épaisseur (≥ 0,05, enfoncée dans le sol). */
export const bande = (L: ListeO, haut: number, z: number, l: number, e: number, w: number, c: string, k: Fam = "mat"): void => { const n = Math.ceil(l / 6), d = l / n; for (let i = 0; i < n; i++) B(L, [-l / 2 + (i + 0.5) * d, haut - e / 2, z], [d + 0.01, e, w], c, k); };
export const C = (L: ListeO, p: V3, s: V3, c: string, k: Fam = "mat", r?: V3, M: M4 | null = null, lum?: number): void => cy(L, p, s, c, k, r, M, lum, false);

// ------------------------------------------------------------------ Gens
export type Opt = { g?: number; regard?: V3; bg?: Mb; bd?: Mb; torse?: number; roulis?: number; y?: number; ouv?: number; tete?: [number, number, number]; ecart?: number; /** points du monde que les mains touchent */ mains?: { g?: V3; d?: V3 }; /** 0..1 : approche des mains */ km?: number; bord?: string; /** homme ou garçon : pas de jupe */ homme?: boolean } & Partial<ActeurM>;
const fin = (p: V3, ry: number, ech: number, q: Pose, o: Opt): Pose => (o.mains ? saisir(p, ry, ech, q, o.mains, o.km ?? 1) : q);
/** Debout, pieds plantés, qui respire et regarde quelque chose (jupe longue sauf `homme`). */
export function tient(id: string, p: V3, ry: number, ech: number, style: Style, face: Face, T: number, o: Opt = {}): ActeurM {
  const { g = 0, regard, bg, bd, torse, roulis, y, tete, ecart, ouv, mains, km, homme, bord, ...r } = o, base = debout(T, g), s = Math.sin(T * 1.7 + g);
  const q = plante(p, ry, ech, { ...base, y: (y ?? 0) - 0.015, torse: (torse ?? 0.02) + 0.01 * s, roulis: roulis ?? 0, tete: tete ?? (regard ? regarde(p, ry, ech, regard) : [0, 0, 0]), bg: bg ?? base.bg, bd: bd ?? base.bd }, ecart), P = fin(p, ry, ech, q, o);
  return homme ? acteur(id, p, ry, ech, P, style, face, { ouv: ouv ?? 0, ...r }) : femme(id, p, ry, ech, P, style, face, { ouv: ouv ?? 0, bord, ...r });
}
/** Assis sur une assise à `h` ; `p` = point du sol sous le bassin. */
export function assis(id: string, p: V3, ry: number, ech: number, h: number, style: Style, face: Face, T: number, o: Opt = {}): ActeurM {
  const { g = 0, regard, bg, bd, torse, tete, ouv, mains, km, homme, bord, roulis, y, ecart, ...r } = o, b = assisSur(T, h, ech, g);
  const q: Pose = { ...b, torse: torse ?? b.torse, roulis: roulis ?? 0, tete: tete ?? (regard ? regarde([p[0], p[1] + h - 0.72 * ech, p[2]], ry, ech, regard) : b.tete), bg: bg ?? b.bg, bd: bd ?? b.bd }, P = fin(p, ry, ech, q, o);
  return homme ? acteur(id, p, ry, ech, P, style, face, { posture: "assis", ouv: ouv ?? 0, ...r }) : femme(id, p, ry, ech, P, style, face, { posture: "assis", assise: true, ouv: ouv ?? 0, bord, ...r });
}
/** Quelqu'un qui marche sur un trajet (jupe longue sauf `homme`). */
export function marche(id: string, j: Trajet, T: number, ech: number, style: Style, face: Face, o: { sol?: (x: number, z: number) => number; amp?: number; g?: number; haut?: Partial<Pose>; regard?: V3; homme?: boolean } & Partial<ActeurM> = {}): ActeurM {
  const { sol, amp, g, haut, regard, homme, ...r } = o, m = suit(j, T, ech, sol, { amp, g, haut, regard });
  return (homme ? acteur : femme)(id, m.p, m.ry, ech, m.pose, style, face, r);
}
/** Un livre fermé serré contre la poitrine, les deux bras croisés dessus. Renvoie la pose et le repère du livre. */
export function serre(p: V3, ry: number, ech: number, pose: Pose, k = 1): { pose: Pose; M: M4 } {
  const sq = squelette(p, ry, pose, ech), M = tr(sq.torse, [0.02, 0.5, 0.38], [0, 0, 0.06]);
  return { pose: saisir(p, ry, ech, pose, { g: pt(M, [-0.12, -0.1, 0.13]), d: pt(M, [0.14, 0.12, 0.13]) }, k), M };
}
/** Cloche douce 0 → 1 → 0 sur 0..1. */
export const fen01 = (u: number): number => (u <= 0 || u >= 1 ? 0 : Math.sin(PI * u));
/** Point entre deux points. */
export const mel3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
export const FACES = {
  neutre: F("normal", "plat", "ferme"), doux: F("normal", "doux", "doux", undefined, ["joues"]), sourit: F("normal", "haut", "sourire", undefined, ["joues"]), rit: F("joie", "haut", "rire", undefined, ["joues"]),
  emue: F("grand", "doux", "doux", undefined, ["joues"]), peine: F("bas", "triste", "triste"), grave: F("normal", "triste", "pince"), decide: F("normal", "colere", "pince"), etonne: F("grand", "haut", "o"), lit: F("bas", "plat", "ferme"), dort: F("ferme", "doux", "doux", undefined, ["joues"]), souffle: F("plisse", "haut", "o"), concentre: F("bas", "doux", "doux"),
};

// ------------------------------------------------------------------ Feu : bougies, lampes
/** Bougie de hauteur `h` ; `on` 0..1 = flamme. `p` = pied. Renvoie la position de la flamme. */
export function bougie(L: ListeO, p: V3, h: number, on: number, T: number, g = 0, o: { r?: number; coupelle?: boolean; M?: M4 | null } = {}): V3 {
  const r = o.r ?? 0.14, M = tr(o.M ?? null, p);
  if (o.coupelle !== false) { C(L, [0, 0.02, 0], [r * 2.9, 0.04, r * 2.9], "#B08A3E", "metal", undefined, M); C(L, [0, 0.05, 0], [r * 1.7, 0.06, r * 1.7], "#C49C4A", "metal", undefined, M); B(L, [r * 1.7, 0.05, 0], [r * 0.9, 0.03, r * 0.5], "#B08A3E", "metal", undefined, M); }
  C(L, [0, h / 2 + 0.04, 0], [r, h, r], "#F0E2BE", "lisse", undefined, M);
  for (let i = 0; i < 3; i++) { const a = g + i * 2.3; C(L, [Math.sin(a) * r * 0.5, h * (0.86 - 0.12 * i) + 0.02, Math.cos(a) * r * 0.5], [r * 0.24, h * 0.26, r * 0.24], "#F6ECD0", "lisse", undefined, M); }
  C(L, [0, h + 0.07, 0], [0.02, 0.07, 0.02], "#2A2018", "mat", undefined, M);
  if (on > 0.03) {
    const v = Math.sin(T * 9.1 + g * 3) * 0.5 + Math.sin(T * 14.3 + g) * 0.5, e = on * (1 + 0.08 * v);
    sp(L, [0.008 * v, h + 0.16 * e + 0.05, 0], [0.095 * e, 0.24 * e, 0.095 * e], "#FFC45A", "lum", [0, 0, -0.08 * v], M, 1.7); sp(L, [0.004 * v, h + 0.12 * e + 0.05, 0], [0.055 * e, 0.12 * e, 0.055 * e], "#FFF2C8", "lum", undefined, M, 1.9);
  }
  return pt(M, [0, h + 0.2, 0]);
}
/** Lampe à pétrole : socle de laiton, réservoir, verre. Renvoie la flamme. */
export function lampePetrole(L: ListeO, p: V3, on: number, T: number, e = 1): V3 {
  const M = tr(null, p, [0, 0.4, 0], e);
  C(L, [0, 0.05, 0], [0.5, 0.1, 0.5], "#A8803A", "metal", undefined, M); C(L, [0, 0.2, 0], [0.2, 0.24, 0.2], "#B88E42", "metal", undefined, M); sp(L, [0, 0.42, 0], [0.5, 0.36, 0.5], "#7A3A34", "lisse", undefined, M); C(L, [0, 0.62, 0], [0.26, 0.1, 0.26], "#B88E42", "metal", undefined, M);
  for (const s of [-1, 1]) B(L, [s * 0.15, 0.6, 0], [0.06, 0.05, 0.05], "#C89E50", "metal", undefined, M);
  C(L, [0, 0.98, 0], [0.24, 0.66, 0.24], "#F4EEDC", "verre", undefined, M); sp(L, [0, 0.82, 0], [0.34, 0.36, 0.34], "#F4EEDC", "verre", undefined, M);
  const v = 1 + 0.04 * Math.sin(T * 7.3 + p[0]); if (on > 0.03) { sp(L, [0, 0.8, 0], [0.15 * on, 0.28 * on * v, 0.15 * on], "#FFC868", "lum", undefined, M, 1.6); sp(L, [0, 0.76, 0], [0.08 * on, 0.14 * on, 0.08 * on], "#FFF4D0", "lum", undefined, M, 1.8); }
  return pt(M, [0, 0.85, 0]);
}
/** Réverbère à gaz : fût cannelé, traverse, lanterne à quatre vitres, bonnet de neige. Renvoie la flamme. */
export function becDeGaz(L: ListeO, p: V3, on = 1, neige = true): V3 {
  const M = tr(null, p), N = "#22262C";
  cy(L, [0, 0.3, 0], [0.56, 0.6, 0.56], N, "metal", undefined, M, undefined, "réverbère"); C(L, [0, 0.66, 0], [0.4, 0.14, 0.4], N, "metal", undefined, M); cy(L, [0, 2.3, 0], [0.17, 3.4, 0.17], N, "metal", undefined, M, undefined, "réverbère");
  for (const y of [1.2, 3.7]) C(L, [0, y, 0], [0.26, 0.1, 0.26], N, "metal", undefined, M); C(L, [0, 3.55, 0], [0.06, 1.0, 0.06], N, "metal", [0, 0, PI / 2], M);
  C(L, [0, 4.05, 0], [0.3, 0.12, 0.3], N, "metal", undefined, M); B(L, [0, 4.42, 0], [0.42, 0.62, 0.42], on > 0.05 ? "#FFD68A" : "#6A7686", on > 0.05 ? "lum" : "lisse", undefined, M, 0.55 + 0.7 * on);
  for (const x of [-1, 1]) for (const z of [-1, 1]) B(L, [x * 0.22, 4.42, z * 0.22], [0.06, 0.68, 0.06], N, "metal", undefined, M);
  B(L, [0, 4.8, 0], [0.6, 0.1, 0.6], N, "metal", undefined, M); B(L, [0, 4.92, 0], [0.36, 0.16, 0.36], N, "metal", undefined, M); sp(L, [0, 5.06, 0], [0.14, 0.16, 0.14], N, "metal", undefined, M);
  if (neige) { B(L, [0, 4.88, 0], [0.62, 0.07, 0.62], "#D6E0F0", "neige", undefined, M); sp(L, [0, 0.02, 0], [1.3, 0.24, 1.3], "#C4D0E4", "neige", undefined, M); }
  return pt(M, [0, 4.4, 0]);
}

// ------------------------------------------------------------------ Livres
/** Livre fermé, à plat : `M` = centre du dessous. */
export function livreFerme(L: ListeO, M: M4, s: V3 = [0.62, 0.16, 0.86], c = "#7A2E2A"): void {
  B(L, [0, s[1] / 2, 0], [s[0] - 0.05, s[1] - 0.05, s[2] - 0.05], "#F0E6CC", "papier", undefined, M); for (const y of [0.018, s[1] - 0.018]) B(L, [0, y, 0], [s[0], 0.036, s[2]], c, "cuir", undefined, M); B(L, [-s[0] / 2 + 0.012, s[1] / 2, 0], [0.045, s[1], s[2]], nuance(c, 0.88), "cuir", undefined, M);
}
/** Livre OUVERT tenu : pages vers +z local, haut du livre vers +y, `v` = ouverture en V. */
export function livreOuvert(L: ListeO, M: M4, e = 1, c = "#7A2E2A", v = 0.28): void {
  for (const s of [-1, 1]) { const N = tr(M, [0, 0, 0], [0, -s * v, 0]); B(L, [s * 0.25 * e, 0, -0.045 * e], [0.5 * e, 0.68 * e, 0.035 * e], c, "cuir", undefined, N); B(L, [s * 0.235 * e, 0, 0], [0.45 * e, 0.62 * e, 0.06 * e], "#F4EACF", "papier", undefined, N); for (let i = 0; i < 6; i++) B(L, [s * 0.23 * e, (0.22 - i * 0.085) * e, 0.032 * e], [(0.32 - 0.05 * ((i * 3) % 4)) * e, 0.018 * e, 0.004], "#6A5A48", "papier", undefined, N); }
}
/** Repère d'un livre ouvert tenu au point `p` par quelqu'un tourné de `ry` : les pages lui font face, `inc` = inclinaison. */
export const versLecteur = (p: V3, ry: number, inc = 0.75): M4 => tr(null, p, [-inc, ry + PI, 0], 1, "YXZ");
/** Une petite main de blocs : quatre doigts repliés et, au bout, un seul doigt tendu (index ou auriculaire). `M` = paume (axe −y = vers le bout). */
export function doigt(L: ListeO, M: M4, x: number, peau: string, l = 0.24, crochet = 0): void {
  B(L, [x, -0.08 - l / 2, 0], [0.085, l, 0.085], peau, "peau", undefined, M); if (crochet) B(L, [x + crochet * 0.05, -0.08 - l, 0.0], [0.18, 0.085, 0.085], peau, "peau", undefined, M);
}

// ------------------------------------------------------------------ Le traîneau de Varsovie
/** Cheval de blocs au trot. `M` = sol sous le poitrail, tête vers +z ; `f` = phase. */
export function cheval(L: ListeO, M: M4, f: number, c = "#5A3A26"): void {
  const cr = "#241A16", y = 1.78 + 0.05 * Math.sin(f * 2), P = (p: V3, s: V3, col = c, r?: V3, N: M4 = M) => B(L, p, s, col, "peau", r, N);
  P([0, y, -0.9], [0.86, 0.94, 2.1]); P([0, y + 0.06, -1.7], [0.92, 0.98, 0.7]); P([0, y + 0.08, -0.05], [0.8, 0.9, 0.5]);
  const T = tr(M, [0, y + 0.3, 0.1], [0.55 + 0.05 * Math.sin(f * 2 + 1), 0, 0]); P([0, 0.5, 0], [0.46, 1.25, 0.6], c, undefined, T); P([0, 0.62, -0.32], [0.14, 1.2, 0.16], cr, undefined, T);
  const H0 = tr(T, [0, 1.12, 0.12], [0.75, 0, 0]); P([0, 0, 0.28], [0.42, 0.46, 0.92], c, undefined, H0); P([0, -0.03, 0.72], [0.34, 0.34, 0.24], nuance(c, 0.7), undefined, H0); for (const s of [-1, 1]) { P([s * 0.14, 0.34, -0.06], [0.11, 0.3, 0.08], c, undefined, H0); sp(L, [s * 0.215, 0.08, 0.26], [0.05, 0.1, 0.1], "#120C0A", "lisse", undefined, H0); P([s * 0.22, -0.02, 0.4], [0.02, 0.08, 0.8], "#7A2A22", undefined, H0); }
  P([0, y + 0.1, -2.12], [0.2, 0.9, 0.2], cr, [0.35, 0, 0]);
  [[-0.27, 0.0, 0], [0.27, 0.0, PI], [-0.27, -1.75, PI], [0.27, -1.75, 0]].forEach(([x, z, d]) => { const a = 0.5 * Math.sin(f + d), J = tr(M, [x, y - 0.4, z], [a, 0, 0]); P([0, -0.32, 0], [0.26, 0.68, 0.3], c, undefined, J); const G = tr(J, [0, -0.64, 0], [Math.max(0, 0.8 * Math.cos(f + d)), 0, 0]); P([0, -0.3, 0], [0.18, 0.62, 0.2], nuance(c, 0.85), undefined, G); P([0, -0.6, 0.03], [0.22, 0.14, 0.26], cr, undefined, G); });
  // collier de harnais et grelots
  B(L, [0, y + 0.1, 0.14], [0.96, 1.0, 0.16], "#7A2A22", "cuir", undefined, M); for (const s of [-1, 0, 1]) sp(L, [s * 0.32, y - 0.34, 0.26], [0.13, 0.13, 0.13], "#E0B450", "metal", undefined, M);
}
/** Traîneau attelé (tout traversable : décor de fond). `M` = sol sous la caisse, avant vers +z. Le cocher est dessiné par l'appelant. */
export function traineau(L: ListeO, M: M4, f: number, lum = 1): void {
  for (const s of [-1, 1]) { B(L, [s * 0.62, 0.08, 0.1], [0.1, 0.1, 3.4], "#3A2A20", "metal", undefined, M); B(L, [s * 0.62, 0.34, 1.92], [0.1, 0.6, 0.1], "#3A2A20", "metal", [0.5, 0, 0], M); for (const z of [-0.9, 0.8]) B(L, [s * 0.62, 0.32, z], [0.08, 0.46, 0.08], "#3A2A20", "metal", undefined, M); tube(L, pt(M, [s * 0.5, 0.7, 1.4]), pt(M, [s * 0.52, 1.5, 4.4]), 0.08, "#4A3222", "bois"); }
  B(L, [0, 0.62, 0], [1.4, 0.24, 2.6], "#7A2A2A", "bois", undefined, M); for (const s of [-1, 1]) B(L, [s * 0.7, 0.94, -0.3], [0.08, 0.5, 2.0], "#8A3232", "bois", undefined, M); B(L, [0, 1.2, -1.24], [1.42, 1.1, 0.12], "#8A3232", "bois", [-0.16, 0, 0], M); B(L, [0, 0.9, -0.7], [1.2, 0.34, 0.8], "#C8A878", "laine", undefined, M);
  B(L, [0.72, 1.35, 0.9], [0.2, 0.28, 0.2], "#FFD080", "lum", undefined, M, 1.1 * lum); cheval(L, tr(M, [0, 0, 5.3]), f);
}

// ------------------------------------------------------------------ Les formules-oiseaux
/** Oiseau de papier plié, une formule sur chaque aile. `M` = centre, bec vers +z ; `b` = battement des ailes (rad) ; `e` = taille. */
export function oiseau(L: ListeO, M: M4, b: number, i: number, e = 1, lum?: number): void {
  const c = "#FFF6DE", k: Fam = "papier";
  B(L, [0, 0, 0], [0.07 * e, 0.09 * e, 0.44 * e], c, k, undefined, M); B(L, [0, 0.07 * e, 0.27 * e], [0.05 * e, 0.17 * e, 0.09 * e], c, k, [0.5, 0, 0], M); B(L, [0, 0.12 * e, 0.36 * e], [0.045 * e, 0.05 * e, 0.17 * e], "#F2C66A", k, [0.35, 0, 0], M); B(L, [0, 0.06 * e, -0.28 * e], [0.05 * e, 0.17 * e, 0.12 * e], c, k, [-0.7, 0, 0], M);
  for (const s of [-1, 1]) { const A = tr(M, [s * 0.03 * e, 0.03 * e, 0], [0, 0, s * b]); B(L, [s * 0.24 * e, 0, 0], [0.48 * e, 0.012 * e, 0.3 * e], c, k, undefined, A); for (const f of [1, -1]) pq(L, [s * 0.24 * e, f * 0.009 * e, 0], [0.46 * e, 0.29 * e], texAile(i + (s > 0 ? 0 : 5)), { M: A, r: [f > 0 ? -PI / 2 : PI / 2, 0, 0], rug: 0.95, lum }); }
}

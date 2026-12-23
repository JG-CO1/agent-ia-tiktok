/** Aides du lieu « munich » : gens debout, assis, en marche, lampes, livres, pièces à trois murs. PUR. (Mêmes recettes que le lieu « varsovie » de Marie Curie.) */
import { F, acteur, paume, type ActeurM, type Face, type Style } from "../../../atelier/persos";
import { bx, cy, pq, sp, tube, type Fam, type ListeO } from "../../../atelier/dessin";
import { mur, nuance, sol, type Ouverture } from "../../../atelier/decors";
import { PI, alea, debout, k01, mel, pt, tr, type M4, type Mb, type Pose, type V3 } from "../../../fleurs/poses";
import { assisSur, mainDe, plante, regarde, saisir, squelette, suit, trajet, type P2, type Trajet } from "../../../physique/mouvement";
import { femme } from "../../commun";

export { F, acteur, paume, femme, bx, cy, pq, sp, tube, nuance, PI, alea, k01, mel, pt, tr, regarde, saisir, squelette, plante, suit, mainDe, trajet };
export type { ActeurM, Face, Style, Fam, ListeO, M4, Mb, Pose, V3, P2, Trajet };
export type Sq = ReturnType<typeof squelette>;
export type Plus = NonNullable<ActeurM["plus"]>;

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
export function becDeGaz(L: ListeO, p: V3, on = 1, neige = false): V3 {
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

// ------------------------------------------------------------------ Pièces
export type Piece = { w: number; d: number; h: number; c: string; sol: string; solK?: Fam; soub?: { h: number; c: string; k: Fam }; fond?: Ouverture[]; gauche?: Ouverture[]; droite?: Ouverture[]; cadre?: string; plafond?: string | null; k?: Fam; avant?: number };
/** Trois murs, un sol, un plafond sans ombre. Origine au centre ; le mur du fond est en z = −d, la caméra vient de +z. */
export function piece(L: ListeO, o: Piece): void {
  const q = { c: o.c, k: o.k, soubassement: o.soub, cadre: o.cadre ?? "#5E4630" }, av = o.avant ?? o.d + 3;
  sol(L, 0, (av - o.d) / 2, 2 * o.w + 1, av + o.d + 1, o.sol, o.solK ?? "parquet");
  mur(L, [-o.w, -o.d], [o.w, -o.d], o.h, { ...q, ouv: o.fond }); mur(L, [-o.w, av], [-o.w, -o.d], o.h, { ...q, ouv: o.gauche }); mur(L, [o.w, -o.d], [o.w, av], o.h, { ...q, ouv: o.droite });
  if (o.plafond !== null) for (const s of [-1, 1]) B(L, [(s * o.w) / 2, o.h + 0.06, (av - o.d) / 2], [o.w + 0.2, 0.1, av + o.d], o.plafond ?? "#8E7E6A", "sans");
}
/** Tabouret rond à trois pieds : dessus à `h`. */
export function tabouret(L: ListeO, p: V3, h: number, r = 0.42, c = "#8A5E36"): void {
  cy(L, [p[0], p[1] + h - 0.05, p[2]], [2 * r, 0.1, 2 * r], c, "bois", undefined, null, undefined, "tabouret");
  for (let i = 0; i < 3; i++) { const a = 0.5 + (i * 2 * PI) / 3; cy(L, [p[0] + Math.sin(a) * r * 0.62, p[1] + (h - 0.1) / 2, p[2] + Math.cos(a) * r * 0.62], [0.09, h - 0.1, 0.09], nuance(c, 0.82), "bois", undefined, null, undefined, "tabouret"); }
}
/** Petits nuages de blocs qui dérivent (décor de dehors). */
export function nuages(L: ListeO, T: number, y: number, z: number, n = 6, l = 70, g = 0): void {
  for (let i = 0; i < n; i++) { const x = ((((i * l) / n + 9 * alea(i + g) + T * 0.5) % l) + l) % l - l / 2, Y = y + 4 * alea(i * 3 + g), e = 1.6 + 1.6 * alea(i * 5 + g); for (let k = 0; k < 4; k++) B(L, [x + (k - 1.5) * e * 0.9, Y + 0.3 * e * Math.sin(k * 2 + i), z + 0.6 * (k % 2)], [1.5 * e, (0.7 + 0.35 * (k % 2)) * e, 1.2 * e], "#F4F2EE", "sans"); }
}

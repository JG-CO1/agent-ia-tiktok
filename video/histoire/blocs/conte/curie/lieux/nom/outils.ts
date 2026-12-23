/** Aides du lieu « nom » : acteurs debout / assis (mêmes règles que « paris »), mains seules pour les gros plans, plume, encrier, lampe, chapeau, parapluie, voiture à cheval, foule. PUR. */
import type * as THREE from "three";
import { Matrix4, Vector3 } from "three";
import { bx, cy, liste, pq, sp, tube, type Fam, type ListeO } from "../../../atelier/dessin";
import { nuance } from "../../../atelier/decors";
import { F, acteur, paume, type ActeurM, type Face, type Style } from "../../../atelier/persos";
import { G, PI, alea, borne, debout, fen, k01, lisse, mel, pt, tr, type M4, type Mb, type Pose, type V3 } from "../../../fleurs/poses";
import { assisSur, plante, regarde, respire, saisir } from "../../../physique/mouvement";
import { FOULE, jupeLongue } from "../../commun";
export { F, G, PI, acteur, alea, borne, bx, cy, debout, fen, k01, lisse, liste, mel, nuance, paume, pq, pt, sp, tr, tube };
export type { ActeurM, Fam, Face, ListeO, M4, Mb, Pose, Style, V3 };

export const EM = 0.97, EP = 1.04;
export const vers = (a: V3, b: V3) => Math.atan2(b[0] - a[0], b[2] - a[2]);
export const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
export const plus3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** Point du repère d'un corps (pieds, lacet) vers le monde. */
export const loc = (p: V3, ry: number, v: V3): V3 => [p[0] + Math.cos(ry) * v[0] + Math.sin(ry) * v[2], p[1] + v[1], p[2] - Math.sin(ry) * v[0] + Math.cos(ry) * v[2]];
/** Repère à l'origine `o`, axes x et y donnés (z = x × y) : poser une étiquette lisible dans n'importe quel sens. */
export function base(o: V3, X: V3, Y: V3): M4 {
  const x = new Vector3(...X).normalize(), y0 = new Vector3(...Y).normalize(), z = new Vector3().crossVectors(x, y0).normalize(), y = new Vector3().crossVectors(z, x);
  return new Matrix4().makeBasis(x, y, z).setPosition(o[0], o[1], o[2]);
}
export type Opt = { femme?: boolean; bord?: string; ech?: number; g?: number; regard?: V3; tete?: [number, number, number]; torse?: number; roulis?: number; y?: number; bg?: Mb; bd?: Mb; mg?: V3; md?: V3; kg?: number; kd?: number; fort?: number; ouv?: number; figurant?: boolean; touche?: string[]; saisit?: string[]; plus?: ActeurM["plus"]; ecart?: number };
const habille = (o: Opt, style: Style, assise: boolean): ActeurM["plus"] => (o.femme ? (L, sq, T) => { jupeLongue(L, sq, T, style.bas, assise, o.bord); o.plus?.(L, sq, T); } : o.plus);
/** Jupe longue à passer dans `plus` d'un acteur qui marche. */
export const jupePlus = (c: string): ActeurM["plus"] => (L, sq, T) => jupeLongue(L, sq, T, c);
/** Les mains rejoignent leurs cibles (chacune avec sa progression). */
const mains = (p: V3, ry: number, e: number, q: Pose, o: Opt): Pose => {
  let r = q;
  if (o.mg) r = saisir(p, ry, e, r, { g: o.mg }, o.kg ?? 1);
  if (o.md) r = saisir(p, ry, e, r, { d: o.md }, o.kd ?? 1);
  return r;
};
/** Debout, pieds plantés, qui respire et regarde quelque chose ; `mg` / `md` = points du monde que la main gauche / droite touche. */
export function tient(T: number, id: string, style: Style, face: Face, p: V3, ry: number, o: Opt = {}): ActeurM {
  const e = o.ech ?? 1, g = o.g ?? id.length * 1.3, b0 = debout(T, g);
  let q: Pose = { ...b0, y: -0.012 + (o.y ?? 0), torse: o.torse ?? 0.02, roulis: (o.roulis ?? 0) + 0.01 * Math.sin(T * 1.1 + g), bg: o.bg ?? b0.bg, bd: o.bd ?? b0.bd };
  q.tete = o.tete ?? (o.regard ? regarde(p, ry, e, o.regard) : [0.04 * Math.sin(T * 0.7 + g), 0.02, 0]);
  q = plante(p, ry, e, respire(q, T, g, o.fort ?? 0.06), o.ecart);
  return acteur(id, p, ry, e, mains(p, ry, e, q, o), style, face, { ouv: o.ouv ?? 0, figurant: o.figurant, plus: habille(o, style, false), etat: { touche: o.touche, saisit: o.saisit } });
}
/** Assis sur une assise à `h`. */
export function assis(T: number, id: string, style: Style, face: Face, p: V3, ry: number, h: number, o: Opt = {}): ActeurM {
  const e = o.ech ?? 1, g = o.g ?? id.length, b0 = assisSur(T, h, e, g, { bg: o.bg, bd: o.bd });
  const q: Pose = { ...b0, torse: (o.torse ?? 0.05) + 0.012 * Math.sin(T * 1.6 + g), roulis: o.roulis ?? 0, tete: o.tete ?? (o.regard ? regarde([p[0], p[1] - 0.6, p[2]], ry, e, o.regard) : [0, 0.03, 0]) };
  return acteur(id, p, ry, e, mains(p, ry, e, q, o), style, face, { posture: "assis", ouv: o.ouv ?? 0, figurant: o.figurant, plus: habille(o, style, true), etat: { touche: o.touche, saisit: o.saisit } });
}
/** Tourne la tête (lacet > 0 vers la main gauche) sans toucher au corps : le visage reste lisible de la caméra. */
export function tourne(a: ActeurM, lacet: number, tangage = 0): ActeurM {
  const t0 = a.pose.tete ?? [0, 0, 0], tete: [number, number, number] = [borne(t0[0] + lacet, -1.2, 1.2), borne(t0[1] + tangage, -0.7, 0.7), t0[2] ?? 0];
  return { ...a, pose: { ...a.pose, tete }, sq: { ...a.sq, tete: tr(a.sq.torse, [0, 1.0, 0], [tete[1], tete[0], tete[2]], 1, "YXZ") } };
}
/** Clignement discret : vrai pendant 0,1 s toutes les 3 s environ. */
export const cligne = (T: number, g = 0): boolean => (T * 0.37 + alea(g) * 3) % 1 < 0.035;

// ------------------------------------------------------------------ Une main seule (gros plans : la personne est hors champ)
export type Manche = { haut: string; peau?: string; poignet?: string; k?: Fam };
/** Avant-bras de `coude` à `main` (bout des doigts), pouce du côté `pouce` (axe monde). Même forme que celui des personnages. Renvoie le repère de la main (y = vers le coude). */
export function brasSeul(L: ListeO, coude: V3, main: V3, m: Manche, pouce: V3 = [0, 0, 1], e = 1): M4 {
  const Y: V3 = [coude[0] - main[0], coude[1] - main[1], coude[2] - main[2]], y = new Vector3(...Y).normalize(), z0 = new Vector3(...pouce), z = z0.sub(y.clone().multiplyScalar(z0.dot(y))).normalize(), x = new Vector3().crossVectors(y, z);
  const M = new Matrix4().makeBasis(x, y, z).setPosition(main[0], main[1], main[2]);
  const B = (p: V3, s: V3, c: string, k: Fam, r?: V3) => bx(L, [p[0] * e, p[1] * e, p[2] * e], [s[0] * e, s[1] * e, s[2] * e], c, k, r, M, undefined, false);
  B([0, 0.085, 0], [0.32, 0.17, 0.33], m.peau ?? "#F2D2B4", "peau"); B([0, 0.12, 0.19], [0.11, 0.13, 0.13], m.peau ?? "#F2D2B4", "peau", [-0.3, 0, 0]);
  for (let i = 0; i < 3; i++) B([-0.08 + i * 0.08, 0.03, 0.166], [0.012, 0.1, 0.01], nuance(m.peau ?? "#F2D2B4", 0.86), "peau");
  B([0, 0.2, 0], [0.42, 0.08, 0.43], m.poignet ?? "#F2EADC", m.k ?? "tissu"); B([0, 0.62, 0], [0.4, 0.8, 0.41], m.haut, m.k ?? "tissu"); B([0, 1.4, 0], [0.42, 0.9, 0.43], m.haut, m.k ?? "tissu");
  return M;
}

// ------------------------------------------------------------------ Objets d'époque
/** Lampe à pétrole en laiton, verre galbé ; renvoie la flamme. */
export function lampePetrole(L: ListeO, p: V3, T: number, on = 1, abat?: string, e = 1): V3 {
  const Y = (y: number): V3 => [p[0], p[1] + y * e, p[2]], S = (a: number, b: number): V3 => [a * e, b * e, a * e];
  cy(L, Y(0.04), S(0.46, 0.08), "#9A7432", "metal", undefined, null, undefined, false); cy(L, Y(0.16), S(0.16, 0.2), "#B08A3E", "metal", undefined, null, undefined, false);
  sp(L, Y(0.36), S(0.46, 0.3), "#C49A48", "metal"); cy(L, Y(0.53), S(0.2, 0.08), "#8A6A30", "metal", undefined, null, undefined, false);
  const v = 0.94 + 0.06 * Math.sin(T * 9 + p[0]);
  if (on > 0.03) { sp(L, Y(0.68), S(0.14, 0.26 * v), "#FFC25A", "lum", undefined, null, 1.7 * on); sp(L, Y(0.64), S(0.08, 0.14), "#FFF2C0", "lum", undefined, null, 2.2 * on); }
  cy(L, Y(0.84), S(0.2, 0.54), "#F4ECD8", "verre", undefined, null, undefined, false); sp(L, Y(0.7), S(0.32, 0.32), "#F4ECD8", "verre");
  if (abat) { cy(L, Y(0.98), S(0.86, 0.06), nuance(abat, 0.8), "tissu", undefined, null, undefined, false); for (let i = 0; i < 4; i++) cy(L, Y(1.04 + i * 0.09), S(0.84 - i * 0.13, 0.1), abat, on > 0.3 ? "lum" : "tissu", undefined, null, 0.55 + 0.25 * on, false); }
  return Y(0.7);
}
/** Porte-plume : `M` = pointe, manche vers +y. */
export function plume(L: ListeO, M: M4, c = "#8A3A2E"): void { cy(L, [0, 0.42, 0], [0.045, 0.62, 0.045], c, "lisse", undefined, M, undefined, false); cy(L, [0, 0.13, 0], [0.055, 0.1, 0.055], "#D8B44A", "metal", undefined, M, undefined, false); bx(L, [0, 0.045, 0], [0.03, 0.1, 0.014], "#C8CCD4", "metal", undefined, M, undefined, false); }
export function encrier(L: ListeO, p: V3, e = 1): void { bx(L, [p[0], p[1] + 0.1 * e, p[2]], [0.26 * e, 0.2 * e, 0.26 * e], "#C8D8E4", "verre", undefined, null, undefined, false); bx(L, [p[0], p[1] + 0.07 * e, p[2]], [0.21 * e, 0.13 * e, 0.21 * e], "#1A2450", "lisse", undefined, null, undefined, false); cy(L, [p[0], p[1] + 0.22 * e, p[2]], [0.15 * e, 0.05 * e, 0.15 * e], "#B08A3E", "metal", undefined, null, undefined, false); }
/** Livres empilés, couleurs éteintes d'une vieille bibliothèque. Renvoie le dessus. */
const LIVRES = ["#7A3A2E", "#2E4A6A", "#B8863A", "#5A3A5E", "#D8C8A0", "#8A5A34", "#3A4450", "#A84A3A"];
export function livres(L: ListeO, p: V3, n: number, g = 0, k = 1): number {
  let y = p[1];
  for (let i = 0; i < n; i++) { const h = 0.09 + 0.05 * alea(g + i * 5), dy = i === n - 1 ? (1 - k) * 0.7 : 0, r = 0.5 * (alea(g + i * 3) - 0.5), M = tr(null, [p[0] + 0.07 * (alea(g + i) - 0.5), y + h / 2 + dy, p[2]], [0, r, 0]), l = 0.62 - 0.12 * alea(g + i * 7); bx(L, [0, 0, 0], [l, h, 0.44], LIVRES[(i + g) % 8], "cuir", undefined, M, undefined, false); bx(L, [0.012, 0, 0.012], [l - 0.03, h - 0.03, 0.44], "#EDE2C6", "papier", undefined, M, undefined, false); y += h; }
  return y;
}
/** Tabouret de bois rond, assise à `h`. */
export function tabouretBois(L: ListeO, p: V3, h = 0.46, ry = 0, rx = 0, nom: string | false = "tabouret"): void {
  const M = tr(null, p, [rx, ry, 0]);
  cy(L, [0, h - 0.045, 0], [0.8, 0.09, 0.8], "#9A6A3E", "bois", undefined, M, undefined, nom);
  for (let i = 0; i < 4; i++) { const a = PI / 4 + (i * PI) / 2; bx(L, [Math.cos(a) * 0.27, (h - 0.08) / 2, Math.sin(a) * 0.27], [0.085, h - 0.08, 0.085], "#7A5230", "bois", undefined, M, undefined, false); }
}
export const etiquette = (L: ListeO, M: M4, l: number, tex: THREE.Texture, o: { brut?: number } = {}): void => { bx(L, [0, 0, -0.012], [l + 0.02, l / 4 + 0.02, 0.02], "#E8DCB8", "papier", undefined, M, undefined, false); pq(L, [0, 0, 0.004], [l, l / 4], tex, { M, rug: 0.9, ...o }); };

// ------------------------------------------------------------------ Raccourcis (détails traversables)
export const B = (L: ListeO, p: V3, s: V3, c: string, k: Fam = "mat", r?: V3, M: M4 | null = null, lum?: number): void => bx(L, p, s, c, k, r, M, lum, false);
export const C = (L: ListeO, p: V3, s: V3, c: string, k: Fam = "mat", r?: V3, M: M4 | null = null, lum?: number): void => cy(L, p, s, c, k, r, M, lum, false);
/** Repère de la pointe d'un porte-plume tenu au point `main` par quelqu'un tourné de `ry` : la pointe touche `y`. */
export const plumeEnMain = (main: V3, ry: number, y: number, e = 1): M4 => tr(null, [main[0] + Math.sin(ry) * 0.12 * e, y, main[2] + Math.cos(ry) * 0.12 * e], [-0.42, ry, -0.24], e, "YXZ");
/** Feuille de papier posée ou tenue : `M` = centre, face vers +z, haut +y. */
export function feuille(L: ListeO, M: M4, s: [number, number], tex: THREE.Texture | null, c = "#F4EAD2"): void {
  B(L, [0, 0, -0.008], [s[0], s[1], 0.016], c, "papier", undefined, M);
  if (tex) pq(L, [0, 0, 0.004], s, tex, { M, rug: 0.92 });
}
/** À plat sur une table, lisible depuis +z (tourné de `ry`). */
export const aPlat = (p: V3, ry = 0): M4 => tr(null, p, [-PI / 2, ry, 0], 1, "YXZ");

// ------------------------------------------------------------------ Chapeau, parapluie, manteau pendu
/** Chapeau de feutre (mêmes dimensions que l'accessoire « chapeau »). `M` = dessous du bord. */
export function chapeau(L: ListeO, M: M4, c = "#3A2E24", ruban = "#D8C6A6", e = 1): void {
  B(L, [0, 0.035 * e, 0], [1.24 * e, 0.07 * e, 1.24 * e], c, "tissu", undefined, M); B(L, [0, 0.28 * e, 0], [0.86 * e, 0.46 * e, 0.86 * e], c, "tissu", undefined, M); B(L, [0, 0.13 * e, 0], [0.885 * e, 0.12 * e, 0.885 * e], ruban, "tissu", undefined, M);
  B(L, [0, 0.005 * e, 0], [0.8 * e, 0.02 * e, 0.8 * e], "#1E1814", "tissu", undefined, M); B(L, [0.44 * e, 0.14 * e, 0.1 * e], [0.05 * e, 0.17 * e, 0.12 * e], nuance(ruban, 0.8), "tissu", undefined, M);
}
/** Parapluie ouvert : `M` = poignée, manche vers +y (longueur 1,9), toile en haut. */
export function parapluie(L: ListeO, M: M4, c = "#20222C", e = 1): void {
  const h = 1.9 * e, R = 1.28 * e, n = 10;
  C(L, [0, h / 2, 0], [0.055 * e, h, 0.055 * e], "#4A3222", "bois", undefined, M); B(L, [0.07 * e, 0.0, 0], [0.19 * e, 0.07 * e, 0.07 * e], "#6A4428", "bois", undefined, M); B(L, [0.14 * e, 0.07 * e, 0], [0.06 * e, 0.15 * e, 0.07 * e], "#6A4428", "bois", undefined, M);
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * PI) / n, N = tr(M, [0, h - 0.02 * e, 0], [0, a, 0]);
    B(L, [0, -0.1 * e, R * 0.27], [0.4 * e, 0.035 * e, R * 0.58], c, "tissu", [0.24, 0, 0], N); B(L, [0, -0.3 * e, R * 0.76], [0.8 * e, 0.035 * e, R * 0.54], i % 2 ? c : nuance(c, 1.25), "tissu", [0.5, 0, 0], N); tube(L, pt(N, [0, -0.02 * e, 0.04 * e]), pt(N, [0, -0.45 * e, R * 0.98]), 0.02 * e, "#8A8E98", "metal");
  }
  C(L, [0, h + 0.06 * e, 0], [0.06 * e, 0.2 * e, 0.06 * e], "#8A8E98", "metal", undefined, M);
}
/** Le manteau de Pierre, pendu par le col. `M` = crochet, face vers +z. */
export function manteauPendu(L: ListeO, M: M4, T: number, c: string, e = 1): void {
  const v = 0.012 * Math.sin(T * 0.9), P = (p: V3, s: V3, q: string, r?: V3) => B(L, [p[0] * e, p[1] * e, p[2] * e], [s[0] * e, s[1] * e, s[2] * e], q, "tissu", r, M);
  P([0, -0.16, 0.18], [0.5, 0.2, 0.26], nuance(c, 0.8)); P([0, -0.8, 0.2], [1.02, 1.12, 0.34], c, [0.02 + v, 0, 0]); P([0, -1.62, 0.21], [1.12, 0.74, 0.38], c, [0.03 + v, 0, 0]); P([0, -1.2, 0.385], [0.05, 1.5, 0.03], nuance(c, 0.6), [0.02 + v, 0, 0]);
  for (const s of [-1, 1]) {
    P([s * 0.6, -0.92, 0.2], [0.34, 1.32, 0.36], nuance(c, 0.92), [0, 0, s * 0.08]); P([s * 0.66, -1.6, 0.2], [0.36, 0.1, 0.38], nuance(c, 0.66), [0, 0, s * 0.08]); P([s * 0.17, -0.42, 0.4], [0.2, 0.46, 0.06], nuance(c, 1.2), [0.03, 0, -s * 0.3]);
    P([s * 0.29, -1.5, 0.41], [0.32, 0.08, 0.04], nuance(c, 0.7), [0.03, 0, s * 0.08]);
  }
  for (let i = 0; i < 3; i++) sp(L, pt(M, [0.09 * e, (-0.78 - i * 0.3) * e, 0.41 * e]), [0.09 * e, 0.09 * e, 0.05 * e], "#2A1E16", "lisse");
}

// ------------------------------------------------------------------ Voiture à cheval
/** Roue de bois cerclée de fer, dans le plan yz du repère, axe x. `a` = angle de rotation. */
export function roue(L: ListeO, M: M4, r: number, a: number, c = "#7A3E2A", n = 12, ep = 0.16): void {
  const m = 26;
  for (let i = 0; i < m; i++) { const q = a + (i * 2 * PI) / m, l = (2 * PI * r) / m + 0.03; B(L, [0, Math.cos(q) * r, Math.sin(q) * r], [ep, 0.07 * (r / 1.0), l], "#4A4C54", "metal", [q, 0, 0], M); B(L, [0, Math.cos(q) * r * 0.91, Math.sin(q) * r * 0.91], [ep * 0.86, 0.12 * r, l * 0.93], c, "bois", [q, 0, 0], M); }
  for (let i = 0; i < n; i++) { const q = a + (i * 2 * PI) / n; B(L, [0, Math.cos(q) * r * 0.5, Math.sin(q) * r * 0.5], [ep * 0.5, r * 0.78, ep * 0.55], nuance(c, 1.18), "bois", [q, 0, 0], M); }
  C(L, [0, 0, 0], [r * 0.34, ep * 1.9, r * 0.34], nuance(c, 0.8), "bois", [0, 0, PI / 2], M); C(L, [0, 0, 0], [r * 0.17, ep * 2.4, r * 0.17], "#5A5C64", "metal", [0, 0, PI / 2], M);
}
/** Cheval de blocs au pas ou au trot. `M` = sol sous le poitrail, tête vers +z ; `f` = phase. */
export function cheval(L: ListeO, M: M4, f: number, c = "#6A452C"): void {
  const cr = "#241A16", y = 1.86 + 0.05 * Math.sin(f * 2), P = (p: V3, s: V3, col = c, r?: V3, N: M4 = M) => B(L, p, s, col, "peau", r, N);
  P([0, y, -0.9], [0.9, 0.96, 2.1]); P([0, y + 0.06, -1.7], [0.96, 1.0, 0.7]); P([0, y + 0.08, -0.05], [0.84, 0.92, 0.5]);
  const T = tr(M, [0, y + 0.3, 0.1], [0.55 + 0.05 * Math.sin(f * 2 + 1), 0, 0]); P([0, 0.5, 0], [0.48, 1.25, 0.62], c, undefined, T); P([0, 0.62, -0.33], [0.14, 1.2, 0.16], cr, undefined, T);
  const H = tr(T, [0, 1.12, 0.12], [0.75, 0, 0]); P([0, 0, 0.28], [0.43, 0.47, 0.92], c, undefined, H); P([0, -0.03, 0.72], [0.35, 0.35, 0.24], nuance(c, 0.7), undefined, H); P([0, 0.2, 0.36], [0.12, 0.1, 0.6], "#E8DCC4", undefined, H);
  for (const s of [-1, 1]) { P([s * 0.14, 0.34, -0.06], [0.11, 0.3, 0.08], c, undefined, H); P([s * 0.235, 0.08, 0.2], [0.05, 0.2, 0.2], "#2A1E16", undefined, H); P([s * 0.22, -0.02, 0.46], [0.02, 0.07, 0.6], "#3A2A20", undefined, H); }
  P([0, y + 0.1, -2.12], [0.2, 0.9, 0.2], cr, [0.35, 0, 0]);
  [[-0.27, 0.0, 0], [0.27, 0.0, PI], [-0.27, -1.75, PI], [0.27, -1.75, 0]].forEach(([x, z, d]) => {
    const J = tr(M, [x, y - 0.4, z], [0.5 * Math.sin(f + d), 0, 0]); P([0, -0.34, 0], [0.27, 0.72, 0.31], c, undefined, J);
    const G = tr(J, [0, -0.68, 0], [Math.max(0, 0.8 * Math.cos(f + d)), 0, 0]); P([0, -0.32, 0], [0.19, 0.66, 0.21], nuance(c, 0.85), undefined, G); P([0, -0.56, 0.02], [0.3, 0.26, 0.32], "#D8CCB4", undefined, G); P([0, -0.68, 0.04], [0.26, 0.12, 0.3], cr, undefined, G);
  });
  B(L, [0, y + 0.1, 0.16], [1.02, 1.04, 0.2], "#3A2620", "cuir", undefined, M); B(L, [0, y + 0.5, -0.9], [0.94, 0.06, 0.24], "#3A2620", "cuir", undefined, M); for (const s of [-1, 1]) B(L, [s * 0.52, y - 0.05, -1.0], [0.06, 0.12, 2.4], "#4A3222", "cuir", undefined, M);
}
/** Rayon des roues arrière de la voiture. */
export const R_AR = 1.12;
/** Lourde voiture de charge, bâchée, à un cheval ; `M` = sol sous le milieu de la caisse, avant vers +z ; `s` = distance parcourue (les roues roulent sans glisser). */
export function voiture(L: ListeO, M: M4, s: number, cocher = true, cv = 1): void {
  for (const x of [-1.02, 1.02]) { roue(L, tr(M, [x, R_AR, -1.15]), R_AR, s / R_AR); roue(L, tr(M, [x, 0.82, 1.5]), 0.82, s / 0.82, "#7A3E2A", 10); }
  B(L, [0, 1.3, 0.05], [1.7, 0.3, 4.3], "#4A3024", "bois", undefined, M); for (const x of [-0.9, 0.9]) { B(L, [x, 1.75, -0.3], [0.1, 0.7, 3.6], "#5E4030", "bois", undefined, M); for (let i = 0; i < 5; i++) B(L, [x * 1.06, 1.75, -1.9 + i * 0.8], [0.07, 0.8, 0.12], "#7A5640", "bois", undefined, M); }
  B(L, [0, 1.75, -2.1], [1.8, 0.7, 0.1], "#5E4030", "bois", undefined, M); B(L, [0, 2.25, -0.45], [1.78, 0.9, 3.2], "#8E8676", "tissu", undefined, M); B(L, [0, 2.75, -0.45], [1.5, 0.36, 3.1], "#9E9684", "tissu", undefined, M); for (let i = 0; i < 4; i++) B(L, [0, 2.4, -1.85 + i * 0.95], [1.84, 1.16, 0.06], "#6A5E4C", "tissu", undefined, M);
  B(L, [0, 1.85, 1.62], [1.6, 0.14, 0.6], "#6A4632", "bois", undefined, M); B(L, [0, 1.62, 2.1], [1.6, 0.66, 0.1], "#5E4030", "bois", [0.2, 0, 0], M);
  for (const x of [-0.98, 0.98]) { B(L, [x, 2.05, 1.95], [0.2, 0.32, 0.2], "#FFD48A", "lum", undefined, M, 0.9); B(L, [x, 2.25, 1.95], [0.26, 0.08, 0.26], "#22242A", "metal", undefined, M); }
  if (cocher) { B(L, [0, 2.3, 1.55], [0.86, 0.86, 0.5], "#2E3240", "tissu", undefined, M); B(L, [0, 1.95, 1.9], [0.8, 0.3, 0.7], "#2A2A30", "tissu", undefined, M); B(L, [0, 3.0, 1.6], [0.6, 0.58, 0.6], "#E2B08A", "peau", undefined, M); B(L, [0, 2.86, 1.9], [0.5, 0.2, 0.06], "#5E4630", "mat", undefined, M); B(L, [0, 3.3, 1.6], [0.98, 0.07, 0.98], "#1E1E24", "tissu", undefined, M); B(L, [0, 3.5, 1.6], [0.62, 0.38, 0.62], "#1E1E24", "tissu", undefined, M); for (const x of [-1, 1]) { B(L, [x * 0.5, 2.3, 1.85], [0.24, 0.26, 0.8], "#2E3240", "tissu", [0.2, 0, -x * 0.1], M); tube(L, pt(M, [x * 0.4, 2.2, 2.25]), pt(M, [x * 0.35, 2.6, 5.2]), 0.035, "#2A1E16", "cuir"); B(L, [x * 0.13, 3.03, 1.905], [0.08, 0.1, 0.02], "#1A1412", "lisse", undefined, M); } }
  for (const x of [-0.62, 0.62]) tube(L, pt(M, [x, 1.2, 1.9]), pt(M, [x * 0.92, 1.8, 5.3]), 0.1, "#5A3E2A", "bois");
  if (cv) cheval(L, tr(M, [0, 0, 5.2]), s * 1.25);
}

// ------------------------------------------------------------------ La foule (amphi, passants) : personnages simplifiés, traversables
/** Quelqu'un d'assis ou debout dans la foule : `M` = assise (ou sol + 1 si debout). Visage simple tourné vers +z. `k` 0..1 = détails ; `n` = luminosité. */
export function spectateur(L: ListeO, M: M4, i: number, T: number, o: { chapeau?: boolean; femme?: boolean; n?: number; ouvert?: number; leve?: number } = {}): void {
  const n = o.n ?? 1, haut = nuance(FOULE.haut[Math.floor(alea(i * 5) * 7)], n), peau = nuance(FOULE.peau[Math.floor(alea(i * 11) * 4)], n), poil = nuance(FOULE.poil[Math.floor(alea(i * 17) * 6)], n);
  const N = tr(M, [0, 0.015 * Math.sin(T * 1.6 + i), 0], [0.03, (alea(i * 7) - 0.5) * 0.3 + 0.05 * Math.sin(T * 0.6 + i), 0.03 * Math.sin(T * 0.5 + i * 2)]);
  B(L, [0, 0.5, 0], [0.92, 1.0, 0.5], haut, "tissu", undefined, N); B(L, [0, 0.68, 0.255], [0.3, 0.6, 0.03], nuance("#F2EEE4", n), "tissu", undefined, N); if (!o.femme) B(L, [0, 0.9, 0.28], [0.32, 0.14, 0.05], alea(i) > 0.5 ? "#2A2430" : "#6A2A2E", "tissu", undefined, N);
  for (const s of [-1, 1]) { B(L, [s * 0.58, 0.62, 0.1], [0.3, 0.62, 0.36], haut, "tissu", [-0.3, 0, s * 0.06], N); B(L, [s * 0.44, 0.33, 0.5], [0.28, 0.26, 0.66], haut, "tissu", [0, -s * 0.3, 0], N); B(L, [s * 0.3, 0.33, 0.86], [0.24, 0.2, 0.22], peau, "peau", undefined, N); }
  const H = tr(N, [0, 1.42, 0.02], [0.02 * Math.sin(T + i), 0.06 * Math.sin(T * 0.8 + i * 3), 0]); B(L, [0, 0, 0], [0.76, 0.76, 0.74], peau, "peau", undefined, H); B(L, [0, 0.4, -0.02], [0.82, 0.2, 0.82], poil, "mat", undefined, H); B(L, [0, 0.12, -0.38], [0.8, 0.56, 0.12], nuance(poil, 0.8), "mat", undefined, H);
  for (const s of [-1, 1]) { B(L, [s * 0.17, 0.05, 0.375], [0.17, 0.17, 0.02], "#F8F4EC", "mat", undefined, H); B(L, [s * 0.17, 0.045, 0.388], [0.095, 0.13, 0.02], "#241A16", "lisse", undefined, H); B(L, [s * 0.17, 0.2, 0.38], [0.2, 0.05, 0.03], poil, "mat", [0, 0, s * (alea(i * 23) - 0.4) * 0.3], H); }
  B(L, [0, -0.06, 0.4], [0.11, 0.11, 0.08], nuance(peau, 1.04), "peau", undefined, H);
  if (o.femme) { sp(L, [0, 0.52, -0.2], [0.4, 0.38, 0.4], poil, "mat", undefined, H); B(L, [0, -0.2, 0.38], [0.16, 0.05, 0.02], "#A8504A", "mat", undefined, H); } else {
    const b = alea(i * 41); if (b > 0.3) B(L, [0, -0.17, 0.4], [0.36, 0.09, 0.06], poil, "mat", undefined, H); if (b > 0.62) B(L, [0, -0.36, 0.34], [0.56, 0.24, 0.14], poil, "mat", undefined, H); if (b <= 0.62) B(L, [0, -0.25, 0.38], [0.2, (o.ouvert ?? 0) > 0.3 ? 0.12 : 0.04, 0.02], "#8A4038", "mat", undefined, H);
    if (o.chapeau) { B(L, [0, 0.44, 0], [1.08, 0.07, 1.08], "#22222A", "tissu", undefined, H); B(L, [0, 0.72, 0], [0.74, 0.52, 0.74], "#22222A", "tissu", undefined, H); B(L, [0, 0.54, 0], [0.76, 0.1, 0.76], "#4A3A34", "tissu", undefined, H); }
  }
}

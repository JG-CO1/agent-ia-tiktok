/** Aides du lieu « paris » : acteurs debout / assis, mains seules pour les gros plans, objets d'époque (bougie, lampe à pétrole, bouilloire, plume, aimant, caillou). PUR. */
import type * as THREE from "three";
import { Matrix4, Vector3 } from "three";
import { bx, cy, liste, pq, sp, tube, type Fam, type ListeO } from "../../../atelier/dessin";
import { nuance } from "../../../atelier/decors";
import { F, acteur, paume, type ActeurM, type Face, type Style } from "../../../atelier/persos";
import { G, PI, alea, borne, debout, fen, k01, lisse, mel, pt, tr, type M4, type Mb, type Pose, type V3 } from "../../../fleurs/poses";
import { assisSur, plante, regarde, respire, saisir } from "../../../physique/mouvement";
import { jupeLongue } from "../../commun";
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
  B([0, 0.115, 0], [0.32, 0.12, 0.33], m.peau ?? "#F2D2B4", "peau"); B([0, 0.12, 0.19], [0.11, 0.13, 0.13], m.peau ?? "#F2D2B4", "peau", [-0.3, 0, 0]);
  for (let i = 0; i < 4; i++) B([-0.12 + i * 0.08, 0.05, 0.004], [0.077, 0.13, 0.325], nuance(m.peau ?? "#F2D2B4", i % 2 ? 0.985 : 1), "peau"); // quatre doigts pleins (un trait plus fin que son chanfrein ressort en pointe)
  B([0, 0.2, 0], [0.42, 0.08, 0.43], m.poignet ?? "#F2EADC", m.k ?? "tissu"); B([0, 0.62, 0], [0.4, 0.8, 0.41], m.haut, m.k ?? "tissu"); B([0, 1.4, 0], [0.42, 0.9, 0.43], m.haut, m.k ?? "tissu");
  return M;
}

// ------------------------------------------------------------------ Objets d'époque
/** Bougie de hauteur `h` dans son bougeoir ; renvoie la flamme. */
export function bougie(L: ListeO, p: V3, h: number, T: number, on = 1): V3 {
  cy(L, [p[0], p[1] + 0.025, p[2]], [0.42, 0.05, 0.42], "#B08A3E", "metal", undefined, null, undefined, false); cy(L, [p[0], p[1] + 0.09, p[2]], [0.17, 0.13, 0.17], "#C49A48", "metal", undefined, null, undefined, false);
  tube(L, [p[0] + 0.2, p[1] + 0.06, p[2]], [p[0] + 0.27, p[1] + 0.12, p[2]], 0.05, "#B08A3E", "metal");
  cy(L, [p[0], p[1] + 0.12 + h / 2, p[2]], [0.13, h, 0.13], "#F2E8D0", "lisse", undefined, null, undefined, false);
  for (let i = 0; i < 4; i++) { const a = i * 1.7 + 0.4, l = Math.min(h * 0.8, 0.1 + 0.12 * alea(i)); sp(L, [p[0] + Math.sin(a) * 0.062, p[1] + 0.12 + h - l / 2, p[2] + Math.cos(a) * 0.062], [0.045, l, 0.045], "#F8F0DC", "lisse"); }
  const y = p[1] + 0.12 + h;
  tube(L, [p[0], y, p[2]], [p[0], y + 0.05, p[2]], 0.018, "#2A2220");
  if (on > 0.03) { const v = 0.9 + 0.1 * Math.sin(T * 13 + p[0]) + 0.05 * Math.sin(T * 23), dx = 0.012 * Math.sin(T * 5.3); sp(L, [p[0] + dx, y + 0.12 * on, p[2]], [0.085 * on, 0.2 * v * on, 0.085 * on], "#FFB648", "lum", undefined, null, 2.1); sp(L, [p[0] + dx * 0.6, y + 0.085 * on, p[2]], [0.05 * on, 0.1 * v * on, 0.05 * on], "#FFF0B8", "lum", undefined, null, 2.6); }
  return [p[0], y + 0.12, p[2]];
}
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
/** Bouilloire de fer (bec vers +x du repère). `M` = dessous. */
export function bouilloire(L: ListeO, M: M4, c = "#5A6068"): V3 {
  cy(L, [0, 0.2, 0], [0.56, 0.36, 0.56], c, "metal", undefined, M, undefined, false); sp(L, [0, 0.36, 0], [0.54, 0.22, 0.54], c, "metal", undefined, M); sp(L, [0, 0.5, 0], [0.1, 0.1, 0.1], "#2A2624", "bois", undefined, M); cy(L, [0, 0.05, 0], [0.6, 0.06, 0.6], nuance(c, 0.75), "metal", undefined, M, undefined, false);
  bx(L, [0.36, 0.3, 0], [0.34, 0.1, 0.1], c, "metal", [0, 0, 0.7], M, undefined, false);
  for (let i = 0; i < 7; i++) { const a = (PI * (i + 0.5)) / 7; bx(L, [Math.cos(a) * 0.27, 0.42 + Math.sin(a) * 0.3, 0], [0.05, 0.14, 0.06], "#3A2A20", "bois", [0, 0, a], M, undefined, false); }
  return pt(M, [0.5, 0.44, 0]);
}
/** Tartine : tranche de pain, croûte, beurre qui brille ; `mord` = bouchées (0 à 2). Face vers +z, tenue par le bas. */
export function tartine(L: ListeO, M: M4, mord = 0): void {
  const B = (p: V3, s: V3, c: string, f: Fam = "papier", r?: V3) => bx(L, p, s, c, f, r, M, undefined, false);
  if (!mord) { B([0, 0, 0], [0.5, 0.34, 0.075], "#A8682E"); B([0, 0.005, 0.012], [0.44, 0.29, 0.075], "#EED29A"); B([-0.02, 0.0, 0.05], [0.37, 0.23, 0.035], "#FFE27A", "lisse", [0, 0, 0.05]); return; }
  // croquée : l'angle haut droit manque, la mie se voit sur la cassure
  B([-0.085, 0, 0], [0.33, 0.34, 0.075], "#A8682E"); B([0.15, -0.085, 0], [0.2, 0.17, 0.075], "#A8682E"); B([-0.07, 0.005, 0.012], [0.32, 0.29, 0.075], "#EED29A"); B([0.13, -0.065, 0.012], [0.19, 0.17, 0.075], "#EED29A"); B([0.1, 0.045, 0.006], [0.09, 0.1, 0.07], "#EED29A");
  B([-0.09, 0, 0.05], [0.24, 0.23, 0.035], "#FFE27A", "lisse"); B([0.08, -0.06, 0.05], [0.17, 0.11, 0.035], "#FFE27A", "lisse");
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
/** Livre ouvert à plat, `M` = milieu du dos (x = largeur, y = haut, z vers le lecteur). */
export function livreOuvert(L: ListeO, M: M4, e = 1, c = "#7A3A2E"): void {
  bx(L, [0, 0.015 * e, 0], [1.2 * e, 0.03 * e, 0.84 * e], c, "cuir", undefined, M, undefined, false);
  for (const s of [-1, 1]) { bx(L, [s * 0.29 * e, 0.055 * e, 0], [0.56 * e, 0.06 * e, 0.78 * e], "#F4EAD0", "papier", [0, 0, s * 0.05], M, undefined, false); for (let i = 0; i < 6; i++) bx(L, [s * 0.3 * e, 0.089 * e + 0.0012 * i, (-0.28 + i * 0.105) * e], [(0.42 - 0.1 * alea(i + s)) * e, 0.004, 0.02 * e], "#6A6258", "mat", [0, 0, s * 0.05], M, undefined, false); }
}
/** Tabouret de bois rond, assise à `h`. */
export function tabouretBois(L: ListeO, p: V3, h = 0.46, ry = 0, rx = 0, nom: string | false = "tabouret"): void {
  const M = tr(null, p, [rx, ry, 0]);
  cy(L, [0, h - 0.045, 0], [0.8, 0.09, 0.8], "#9A6A3E", "bois", undefined, M, undefined, nom);
  for (let i = 0; i < 4; i++) { const a = PI / 4 + (i * PI) / 2; bx(L, [Math.cos(a) * 0.27, (h - 0.08) / 2, Math.sin(a) * 0.27], [0.085, h - 0.08, 0.085], "#7A5230", "bois", undefined, M, undefined, false); }
}
/** Gros aimant en fer à cheval, pôles vers −y. `M` = sommet de la courbe. */
export function ferCheval(L: ListeO, M: M4, e = 1): void {
  const R = 0.36 * e, n = 11;
  for (let i = 0; i < n; i++) { const a = (PI * (i + 0.5)) / n; bx(L, [Math.cos(a) * R, -R + Math.sin(a) * R - 0.1 * e, 0], [0.24 * e, 0.17 * e, 0.24 * e], "#B0342E", "lisse", [0, 0, a], M, undefined, false); }
  for (const s of [-1, 1]) { bx(L, [s * R, -R - 0.28 * e, 0], [0.24 * e, 0.38 * e, 0.24 * e], "#B0342E", "lisse", undefined, M, undefined, false); bx(L, [s * R, -R - 0.57 * e, 0], [0.25 * e, 0.22 * e, 0.25 * e], "#C8CED6", "metal", undefined, M, undefined, false); }
}
/** Hauteur du bas des pôles sous le sommet de la courbe. */
export const BAS_AIMANT = 1.04;
/** Caillou d'uranium : roche brune, veines jaune paille (jamais de vert : le vert est réservé au radium). */
export function caillou(L: ListeO, M: M4, e = 0.4, g = 3): void {
  for (let i = 0; i < 7; i++) { const a = i * 2.4 + g, r = i ? 0.26 : 0; bx(L, [Math.cos(a) * r * e, (alea(g + i) - 0.4) * 0.34 * e, Math.sin(a) * r * e], [(0.66 - 0.05 * i) * e, (0.6 - 0.04 * i) * e, (0.62 - 0.03 * i) * e], ["#4A4038", "#5E5042", "#3A332E", "#6A5A46"][i % 4], "pierre", [alea(i + g) * 2, alea(i * 5 + g) * 3, alea(i * 7 + g) * 2], M, undefined, false); }
  for (let i = 0; i < 9; i++) { const a = i * 2.1 + g, b = (alea(g + i * 3) - 0.35) * 1.6; bx(L, [Math.cos(a) * Math.cos(b) * 0.47 * e, Math.sin(b) * 0.4 * e, Math.sin(a) * Math.cos(b) * 0.47 * e], [0.14 * e, 0.06 * e, 0.12 * e], i % 2 ? "#D8A83A" : "#E8C46A", "pierre", [a, b, i], M, undefined, false); }
}
/** Rayons dorés qui partent d'un point dans toutes les directions (traits courts qui s'éloignent et s'éteignent). */
export function rayons(L: ListeO, T: number, p: V3, o: { n?: number; r0?: number; r1?: number; e?: number; v?: number; haut?: number; c?: string; force?: number } = {}): void {
  const n = o.n ?? 26, r0 = o.r0 ?? 0.3, r1 = o.r1 ?? 1.6;
  for (let i = 0; i < n; i++) {
    const u = (T * (o.v ?? 0.7) * (0.8 + 0.4 * alea(i * 3)) + alea(i * 7)) % 1, a = i * 2.39996, b = Math.asin(mel(o.haut ?? -1, 1, (i + 0.5) / n)), D: V3 = [Math.cos(b) * Math.cos(a), Math.sin(b), Math.cos(b) * Math.sin(a)], r = mel(r0, r1, u), l = 0.16 * (r1 - r0) * Math.sin(PI * u);
    if (l < 0.01) continue;
    tube(L, [p[0] + D[0] * r, p[1] + D[1] * r, p[2] + D[2] * r], [p[0] + D[0] * (r + l), p[1] + D[1] * (r + l), p[2] + D[2] * (r + l)], (o.e ?? 0.022) * (1 - 0.5 * u), o.c ?? "#FFC85A", "lum", (o.force ?? 1.8) * (1 - u * 0.5));
  }
}
export const etiquette = (L: ListeO, M: M4, l: number, tex: THREE.Texture, o: { brut?: number } = {}): void => { bx(L, [0, 0, -0.012], [l + 0.02, l / 4 + 0.02, 0.02], "#E8DCB8", "papier", undefined, M, undefined, false); pq(L, [0, 0, 0.004], [l, l / 4], tex, { M, rug: 0.9, ...o }); };

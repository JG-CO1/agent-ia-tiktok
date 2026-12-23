/** Aides du lieu « lumiere » : acteurs debout / assis dont les mains touchent vraiment, livre serré contre la poitrine, petits objets de papier. PUR (repris des lieux voisins, isolé exprès). */
import type * as THREE from "three";
import { bx, cy, liste, pq, sp, tube, type Fam, type ListeO } from "../../../atelier/dessin";
import { nuance } from "../../../atelier/decors";
import { F, acteur, paume, type ActeurM, type Face, type Style } from "../../../atelier/persos";
import { G, PI, alea, borne, debout, fen, k01, lisse, mel, pt, tr, type M4, type Mb, type Pose, type V3 } from "../../../fleurs/poses";
import { assisSur, plante, regarde, respire, saisir, squelette } from "../../../physique/mouvement";
import { jupeLongue } from "../../commun";
export { F, G, PI, acteur, alea, borne, bx, cy, debout, fen, k01, lisse, liste, mel, nuance, paume, plante, pq, pt, regarde, respire, saisir, sp, squelette, tr, tube };
export type { ActeurM, Fam, Face, ListeO, M4, Mb, Pose, Style, V3 };

export const vers = (a: V3, b: V3) => Math.atan2(b[0] - a[0], b[2] - a[2]);
export const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
export const plus3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** Point du repère d'un corps (pieds, lacet) vers le monde. */
export const loc = (p: V3, ry: number, v: V3): V3 => [p[0] + Math.cos(ry) * v[0] + Math.sin(ry) * v[2], p[1] + v[1], p[2] - Math.sin(ry) * v[0] + Math.cos(ry) * v[2]];
export type Opt = { femme?: boolean; bord?: string; ech?: number; g?: number; regard?: V3; tete?: [number, number, number]; torse?: number; roulis?: number; y?: number; bg?: Mb; bd?: Mb; mg?: V3; md?: V3; kg?: number; kd?: number; fort?: number; ouv?: number; figurant?: boolean; touche?: string[]; saisit?: string[]; plus?: ActeurM["plus"]; ecart?: number };
const habille = (o: Opt, style: Style, assise: boolean): ActeurM["plus"] => (o.femme ? (L, sq, T) => { jupeLongue(L, sq, T, style.bas, assise, o.bord); o.plus?.(L, sq, T); } : o.plus);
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
/** Porte-plume : `M` = pointe, manche vers +y. */
export function plume(L: ListeO, M: M4, c = "#8A3A2E"): void { cy(L, [0, 0.42, 0], [0.045, 0.62, 0.045], c, "lisse", undefined, M, undefined, false); cy(L, [0, 0.13, 0], [0.055, 0.1, 0.055], "#D8B44A", "metal", undefined, M, undefined, false); bx(L, [0, 0.045, 0], [0.03, 0.1, 0.014], "#C8CCD4", "metal", undefined, M, undefined, false); }
export const etiquette = (L: ListeO, M: M4, l: number, tex: THREE.Texture, o: { brut?: number } = {}): void => { bx(L, [0, 0, -0.012], [l + 0.02, l / 4 + 0.02, 0.02], "#E8DCB8", "papier", undefined, M, undefined, false); pq(L, [0, 0, 0.004], [l, l / 4], tex, { M, rug: 0.9, ...o }); };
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
/** Un livre fermé serré contre la poitrine, les deux bras croisés dessus. Renvoie la pose et le repère du livre. */
export function serre(p: V3, ry: number, ech: number, pose: Pose, k = 1): { pose: Pose; M: M4 } {
  const sq = squelette(p, ry, pose, ech), M = tr(sq.torse, [0.02, 0.5, 0.38], [0, 0, 0.06]);
  return { pose: saisir(p, ry, ech, pose, { g: pt(M, [-0.12, -0.1, 0.13]), d: pt(M, [0.14, 0.12, 0.13]) }, k), M };
}
/** Le livre de Maria : couverture rouge brique, tranche crème, fermoir. `M` = centre, dos vers -x. */
export function livreFerme(L: ListeO, M: M4, e = 1, c = "#9A3E34"): void {
  bx(L, [0, 0, 0], [0.56 * e, 0.74 * e, 0.15 * e], c, "cuir", undefined, M, undefined, false); bx(L, [0.02 * e, 0, 0], [0.55 * e, 0.69 * e, 0.11 * e], "#F2E8CE", "papier", undefined, M, undefined, false);
  for (const y of [-0.24, 0.24]) bx(L, [-0.27 * e, y * e, 0], [0.05 * e, 0.05 * e, 0.17 * e], "#D8A848", "metal", undefined, M, undefined, false); bx(L, [0.02 * e, 0.1 * e, 0.078 * e], [0.3 * e, 0.06 * e, 0.01 * e], "#D8A848", "metal", undefined, M, undefined, false);
}
/** Bras le long du corps, presque immobiles. */
export const repos = (T: number, g = 0): { bg: Mb; bd: Mb } => ({ bg: [0.03 * Math.sin(T * 1.1 + g), 0.07, -0.14], bd: [-0.03 * Math.sin(T * 1.1 + g), 0.07, -0.14] });

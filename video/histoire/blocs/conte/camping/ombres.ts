/**
 * « Les tentes se souviennent » (camping-ombres) — LES OMBRES : une seule fonction pour toutes. Une ombre = un vrai personnage de l'atelier (mêmes blocs, même squelette, mêmes gestes),
 * vu exactement de profil et écrasé sur la toile : chaque bloc devient le contour de sa projection. Ce qui se voit de profil est ajouté dans le repère de la tête : nez, bouche qui
 * s'ouvre, lunettes rondes. PUR (aucun canevas ici) : `Decor.tsx` dessine ces contours, `effets.ts` en fait des blocs plats pour les croquis.
 */
import { liste, type ListeO } from "../atelier/dessin";
import { acteur, personnage, type ActeurM, type Face, type Style } from "../atelier/persos";
import { PI, pt, tr, type M4, type Pose, type V3 } from "../fleurs/poses";

export type P2 = [number, number];
/** Contours (repère de la toile : x à droite, y en haut), dans l'ordre du dessin : `corps`, puis `trous` (bouche, verre des lunettes : la toile éclairée), puis `bras` (posé devant, cerné d'un filet clair : on lit le geste même devant le corps). */
export type Contours = { corps: P2[][]; trous: P2[][]; bras: P2[][] };
/** Une ombre : ActeurM posé dans le repère de la toile, opacité 0..1, et ce qu'il tient. */
export type Ombre = { a: ActeurM; k: number; /** ouverture de la bouche 0..2 */ ouv: number; /** lunettes rondes : décalage, ou null */ lun: number | null; /** main droite */ index?: number; pouce?: number; ouverte?: number; /** objets plats en plus (repère de la toile) */ plus?: (L: ListeO) => void; /** bras allongés (l'ombre immense du début) */ allonge?: number; /** objets devant le bras */ tenu?: (L: ListeO, main: V3, k: number) => void };

/** Enveloppe convexe (chaîne monotone). */
export function enveloppe(P: P2[]): P2[] {
  const Q = [...P].sort((a, b) => a[0] - b[0] || a[1] - b[1]); if (Q.length < 4) return Q;
  const x = (o: P2, a: P2, b: P2) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const demi = (R: P2[]) => { const r: P2[] = []; for (const p of R) { while (r.length > 1 && x(r[r.length - 2], r[r.length - 1], p) <= 0) r.pop(); r.push(p); } r.pop(); return r; };
  return [...demi(Q), ...demi([...Q].reverse())];
}
const COINS: V3[] = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [(i & 1) - 0.5, ((i >> 1) & 1) - 0.5, ((i >> 2) & 1) - 0.5]);
const RONDS: V3[] = Array.from({ length: 24 }, (_, i): V3 => [0.5 * Math.cos((i % 12) * PI / 6), i < 12 ? -0.5 : 0.5, 0.5 * Math.sin((i % 12) * PI / 6)]);
export const projBoite = (m: M4, f: (p: V3) => P2 = (p) => [p[0], p[1]]): P2[] => enveloppe(COINS.map((c) => f(pt(m, c))));
export const projCyl = (m: M4, f: (p: V3) => P2 = (p) => [p[0], p[1]]): P2[] => enveloppe(RONDS.map((c) => f(pt(m, c))));
/** Contour d'un ellipsoïde vu de face (axes projetés). */
export function projSphere(m: M4): P2[] {
  const e = m.elements, a = [e[0], e[4], e[8]], b = [e[1], e[5], e[9]], xx = 0.25 * (a[0] ** 2 + a[1] ** 2 + a[2] ** 2), yy = 0.25 * (b[0] ** 2 + b[1] ** 2 + b[2] ** 2), xy = 0.25 * (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]);
  const l = Math.sqrt(Math.max(1e-9, xx)), m1 = xy / l, m2 = Math.sqrt(Math.max(1e-9, yy - m1 * m1));
  return Array.from({ length: 18 }, (_, i): P2 => { const t = (i * PI) / 9, c = Math.cos(t), s = Math.sin(t); return [e[12] + l * c, e[13] + m1 * c + m2 * s]; });
}
const rond = (M: M4, y: number, z: number, r: number, n = 20): P2[] => Array.from({ length: n }, (_, i) => { const t = (i * 2 * PI) / n, p = pt(M, [0, y + r * Math.sin(t), z + r * Math.cos(t)]); return [p[0], p[1]] as P2; });
const poly = (M: M4, P: Array<[number, number]>): P2[] => P.map(([z, y]) => { const p = pt(M, [0, y, z]); return [p[0], p[1]]; });

/** Acteur de profil sur la toile : `x` = où, `sens` = +1 regarde à droite, −1 à gauche, `ech` = taille. */
export const profil = (id: string, x: number, y: number, sens: 1 | -1, ech: number, pose: Pose, style: Style, face: Face, ouv = 0): ActeurM => acteur(id, [x, y, 0], (sens * PI) / 2, ech, pose, style, face, { ouv });

/** Un membre plat, bouts ronds, de `a` à `b`. */
function membre(a: P2, b: P2, la: number, lb: number): P2[] {
  const t = Math.atan2(b[1] - a[1], b[0] - a[0]), R: P2[] = [];
  for (let i = 0; i <= 4; i++) { const q = t + PI / 2 + (i * PI) / 4; R.push([a[0] + (la / 2) * Math.cos(q), a[1] + (la / 2) * Math.sin(q)]); }
  for (let i = 0; i <= 4; i++) { const q = t - PI / 2 + (i * PI) / 4; R.push([b[0] + (lb / 2) * Math.cos(q), b[1] + (lb / 2) * Math.sin(q)]); }
  return R;
}
/** Bras d'ombre : manche, avant-bras, puis la main (poing, main ouverte aux doigts écartés, pouce, index). */
function brasPlat(a: ActeurM, cote: "g" | "d", k: number, o: Ombre): P2[][] {
  const e = cote === "g" ? a.sq.brasG : a.sq.brasD, c = cote === "g" ? a.sq.coudeG : a.sq.coudeD, S = pt(e, [0, 0, 0]), g = o.allonge ?? 1, au = (p: V3): V3 => [S[0] + g * (p[0] - S[0]), S[1] + g * (p[1] - S[1]), 0], E = au(pt(c, [0, 0, 0])), M = au(pt(c, [0, -0.46, 0])), s: P2 = [S[0], S[1]], q: P2 = [E[0], E[1]], m: P2 = [M[0], M[1]];
  const R: P2[][] = [membre(s, q, 0.38 * k, 0.33 * k), membre(q, m, 0.32 * k, 0.25 * k)], d = Math.atan2(m[1] - q[1], m[0] - q[0]), court = Math.hypot(m[0] - q[0], m[1] - q[1]) < 0.12 * k, t = court ? PI / 2 : d;
  const va = (r: number, w: number): P2 => [m[0] + r * k * Math.cos(t + w), m[1] + r * k * Math.sin(t + w)], ouv = cote === "d" || g > 1.01 ? o.ouverte ?? 0 : 0;
  R.push(membre(va(-0.04, 0), va(0.09, 0), 0.31 * k, 0.29 * k));
  if (ouv > 0.05) for (let i = 0; i < 4; i++) { const w = (i - 1.5) * 0.27 * ouv; R.push(membre(va(0.12, w), va(0.14 + 0.22 * ouv, w), 0.085 * k, 0.075 * k)); }
  if (cote === "d") {
    if (ouv > 0.05 && !(o.pouce! > 0.05)) R.push(membre(va(0.06, 1.2), va(0.06 + 0.2 * ouv, 1.25), 0.09 * k, 0.08 * k));
    if ((o.pouce ?? 0) > 0.05) R.push(membre(m, [m[0], m[1] + 0.36 * k * o.pouce!], 0.13 * k, 0.12 * k));
    if ((o.index ?? 0) > 0.05) { const v = pt(a.sq.tete, [0, 0.42, 0.52]), l = Math.hypot(v[0] - m[0], v[1] - m[1]) || 1, r = Math.min(l, 0.42 * k) * o.index!; R.push(membre(m, [m[0] + ((v[0] - m[0]) / l) * r, m[1] + ((v[1] - m[1]) / l) * r], 0.11 * k, 0.09 * k)); }
  }
  return R;
}
/** LA fonction : le contour complet d'une ombre. */
export function silhouette(o: Ombre, T: number): Contours {
  const L = liste(), a = o.a, H = a.sq.tete, R: Contours = { corps: [], trous: [], bras: [] }, k = Math.hypot(H.elements[0], H.elements[1], H.elements[2]);
  // le corps en blocs, sans ses bras : ils sont redessinés plus fins, devant et derrière
  const loin = tr(null, [0, -500, 0]), nu: ActeurM = { ...a, plus: undefined, sq: { ...a.sq, brasG: loin, brasD: loin, coudeG: loin, coudeD: loin } };
  personnage(L, nu, T); o.plus?.(L);
  const verse = (l: ListeO, ou: P2[][]) => { for (const x of l.b) if (x.m.elements[13] > -400) ou.push(projBoite(x.m)); for (const x of l.c) if (x.m.elements[13] > -400) ou.push(projCyl(x.m)); for (const x of l.s) if (x.m.elements[13] > -400) ou.push(projSphere(x.m)); };
  verse(L, R.corps); R.corps.push(...brasPlat(a, "g", k, o));
  // le visage de profil : nez franc, menton qui descend, bouche qui s'ouvre
  R.corps.push(poly(H, [[0.36, 0.36], [0.63, 0.23], [0.6, 0.17], [0.36, 0.17]]));
  const ouv = Math.min(2, o.ouv); if (ouv > 0.02) { const g = 0.5 * ouv, b = 0.035 + 0.05 * ouv; R.corps.push(poly(H, [[-0.15, 0.1], [0.42, 0.06], [0.4, -0.1 * g], [0.02, -0.08 * g]])); R.trous.push(poly(H, [[0.1, 0.07], [0.7, 0.075 + b], [0.7, 0.06 - b]])); }
  // lunettes rondes : la monture dépasse devant l'œil, le verre laisse passer la lumière, une branche file vers l'oreille
  if (o.lun !== null) { const y = 0.47 + o.lun, z = 0.45; R.corps.push(rond(H, y, z, 0.215)); R.trous.push(rond(H, y, z, 0.145)); }
  R.bras.push(...brasPlat(a, "d", k, o));
  if (o.tenu) { const l = liste(); o.tenu(l, pt(a.sq.coudeD, [0, -0.5, 0]), k); verse(l, R.bras); }
  return R;
}

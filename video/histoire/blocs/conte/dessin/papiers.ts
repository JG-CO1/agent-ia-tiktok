/**
 * « Règle n°30 » (dessin) — LES FEUILLES : quel dessin, où, comment le papier se plie. PUR (aucun DOM) : `Papiers.tsx` les peint et les courbe ; sous Node (croquis, contrôles) `proxys` les remplace par des mosaïques de petites boîtes.
 */
import * as THREE from "three";
import { bx, type ListeO } from "../atelier/dessin";
import { tr, type M4 } from "../fleurs/poses";
import { CR, HAUT, LARG, Main, PI, ajuste, toileBras, toileChien, toileNoah, toileSoleil, toileToi, toileTrait, toileZoe, bonhomme, coeurP, type Op, type PoseP, type Toile } from "./crayon";
import { toileQ } from "./quarante";
import { UC, borne, lisse, mel, type V3 } from "./histoire";

/** Quel dessin. `n` (pages) : part déjà dessinée, 0..1. */
export type Dess = { k: "noah"; p: PoseP } | { k: "q"; i: number } | { k: "zoe"; bras?: boolean; ouverts?: number; cligne?: boolean } | { k: "soleil"; ph: number } | { k: "chien"; ph: number } | { k: "toi" } | { k: "page"; n?: number } | { k: "pageZoe"; /** corps, puis la cape en dernier ; -1 : la feuille vide, il ne reste que le nom */ n?: number; cape?: number };
export type Forme = { /** courbure autour de la verticale (rad sur toute la largeur) */ cb?: number; /** pli à la taille (rad, > 0 vers l'avant) et sa hauteur 0..1 */ pli?: number; yp?: number; /** ondulation (u) et sa phase */ ond?: number; ph?: number; /** vrille (rad du bas au haut) */ vr?: number; /** 1 = boule de papier, 0 = à plat */ fr?: number; /** pas : les deux jambes de papier s'écartent (u) */ pas?: number; };
export type Feuille = {
  id: string; d: Dess; /** version du trait */ b: number;
  /** point du sol sous les pieds (ou centre d'une carte) */ p: V3; ry?: number; rx?: number; rz?: number;
  /** taille : 1 = UC par unité de crayon */ e?: number;
  f?: Forme; /** lumière propre 0..1 */ lum?: number;
  /** feuille entière (rectangle [l, h] en u), le dessin au milieu ; sinon découpée au contour */ carte?: [number, number];
  /** papier plein (en vol, froissé) */ plein?: boolean; /** finesse de la toile (px par unité) */ res?: number; /** projette une ombre */ ombre?: boolean;
};
/** Bande de papier ou trait de crayon le long d'un chemin (points et normales du monde). */
export type Ruban = { id: string; t: "trait" | "bras" | "manche"; b: number; pts: V3[]; n: V3[]; l: number; lum?: number; coul?: string; /** longueur d'un motif (u) : le trait se répète */ rep?: number; ombre?: boolean };

// ------------------------------------------------------------------ Les toiles, gardées en mémoire
export type ToileA = Toile & { /** point d'ancrage (sol, axe du corps) */ cx: number; cy: number };
const memo = new Map<string, ToileA>();
export const cleDe = (d: Dess, b: number): string => `${JSON.stringify(d)}|${b}`;
const page = (b: number, n: number): Toile => { // la feuille de Zoé : NOAH écrit de travers, un cœur, le sol en herbe
  const M = new Main(1, b); bonhomme(M, { x: 84, y: 22, bras: [2.5, 0.7, -0.35], doigts: 5, jambes: [42, 30], bouche: "sourire" }); M.mot("NOAH", 18, 196, 24, CR.rouge, 3.4, [0]); M.colorie(coeurP(142, 208, 11), CR.rose, { pas: 1.8 });
  for (let i = 0; i < 26; i++) M.trait([[6 + i * 6, 8], [4 + i * 6.1, 20 + 5 * (i % 3)]], CR.herbe, 3, { passes: 1 }); const k = Math.max(1, Math.round(M.ops.length * borne(n))); return { w: 168, h: 232, dx: 0, dy: 0, ops: n >= 1 ? M.ops : M.ops.slice(0, k) }; };
const pageZoe = (b: number, n: number, cape: number): Toile => { // la cape se colorie en dernier, mais passe dessous
  const Z = toileZoe(b), dec = (o: Op): Op => ({ ...o, p: o.p.map((v, i) => v + (i % 2 ? 22 : 24)) }), C = Z.ops.slice(0, Z.nc).map(dec), R = Z.ops.slice(Z.nc).map(dec), M = new Main(9, b, 1.5); M.mot("ZOÉ", 44, 190, 24, CR.vert, 3.4);
  return { w: 168, h: 232, dx: 0, dy: 0, ops: n < 0 ? M.ops : [...C.slice(0, Math.round(C.length * borne(cape))), ...R.slice(0, Math.max(1, Math.round(R.length * borne(n)))), ...(n >= 1 ? M.ops : [])] }; };
export function toileDe(d: Dess, b: number): ToileA {
  const cle = cleDe(d, b); let q = memo.get(cle); if (q) { memo.delete(cle); memo.set(cle, q); return q; }
  if (d.k === "noah") q = { ...toileNoah(d.p, b), cx: LARG / 2, cy: 0.6 };
  else if (d.k === "q") { const v = toileQ(d.i, b), r = toileQ(d.i, 0); q = { ...v, cx: r.w / 2 + (v.dx - r.dx), cy: 1 + (v.dy - r.dy) }; }
  else if (d.k === "zoe") q = { ...toileZoe(b, { bras: d.bras, ouverts: d.ouverts, cligne: d.cligne }), cx: 60, cy: 1 };
  else if (d.k === "soleil") q = { ...toileSoleil(d.ph, b), cx: 60, cy: 1 }; else if (d.k === "chien") q = { ...toileChien(d.ph, b), cx: 62, cy: 1 };
  else if (d.k === "toi") q = { ...toileToi(b), cx: 50, cy: 2 }; else { const v = d.k === "page" ? page(b, d.n ?? 1) : pageZoe(b, d.n ?? 1, d.cape ?? 1); q = { ...v, cx: v.w / 2, cy: v.h / 2 }; }
  memo.set(cle, q); if (memo.size > 260) memo.delete(memo.keys().next().value as string); return q;
}
export const HAUTEUR = HAUT * UC;

// ------------------------------------------------------------------ Le papier qui se plie
const bruitP = (a: number, b: number): number => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
/** Rectangle de la feuille dans son plan (u) : [x0, x1, y0, y1], puis la part de toile [u0, u1, v0, v1]. */
export function cadreDe(f: Feuille): { x: [number, number]; y: [number, number]; u: [number, number]; v: [number, number]; e: number } {
  const T = toileDe(f.d, f.b);
  if (f.carte) { const [l, h] = f.carte, e = Math.min((l * 0.94) / T.w, (h * 0.94) / T.h), a = l / (T.w * e), b = h / (T.h * e); return { x: [-l / 2, l / 2], y: [-h / 2, h / 2], u: [0.5 - a / 2, 0.5 + a / 2], v: [0.5 - b / 2, 0.5 + b / 2], e }; }
  const e = UC * (f.e ?? 1); return { x: [-T.cx * e, (T.w - T.cx) * e], y: [-T.cy * e, (T.h - T.cy) * e], u: [0, 1], v: [0, 1], e };
}
/** Point (x, y) de la feuille plate → point plié, repère local de la feuille (face vers +z). `l`, `h` : largeur et hauteur. */
export function plier(F: Forme, x: number, y: number, x0: number, l: number, y0: number, h: number): V3 {
  let X = x, Y = y, Z = 0; const v = (y - y0) / h, u = (x - x0) / l, xm = x0 + l / 2;
  if (F.pas) { const j = borne((0.27 - v) / 0.27), s = x > 0 ? 1 : -1, w = borne(Math.abs(x) / (0.05 * h)); Z += s * w * F.pas * j; Y += 0.32 * Math.abs(F.pas) * j * (s * F.pas > 0 ? 0 : 0.7) * w; }
  if (F.ond) Z += F.ond * Math.sin(v * 5.2 + (F.ph ?? 0)) * (0.35 + 0.65 * v);
  if (F.cb) { const R = l / F.cb, a = (X - xm) / R; X = xm + R * Math.sin(a); Z += R * (1 - Math.cos(a)); }
  if (F.pli) { const yp = y0 + (F.yp ?? 0.4) * h, L = 0.22 * h, s = Y - (yp - L / 2); if (s > 0) { const k = F.pli / L, a = Math.min(s, L) * k, r = Math.max(0, s - L), sy = Math.abs(k) < 1e-4 ? Math.min(s, L) : Math.sin(a) / k, sz = Math.abs(k) < 1e-4 ? 0 : (1 - Math.cos(a)) / k, zo = Z; Y = yp - L / 2 + sy + r * Math.cos(a) - zo * Math.sin(a); Z = sz + r * Math.sin(a) + zo * Math.cos(a); } }
  if (F.vr) { const a = F.vr * v, c = Math.cos(a), s = Math.sin(a), q = X; X = q * c + Z * s; Z = -q * s + Z * c; }
  const fr = F.fr ?? 0;
  if (fr > 0.002) { // boule : la feuille s'enroule sur elle-même, pleine de facettes ; en s'ouvrant elle garde ses plis un moment
    const i = Math.round(u * 12), j = Math.round(v * 16), a = bruitP(i, j), b = bruitP(i + 7, j + 3), th = u * 2 * PI * 1.35 + v * 2.1, ph = (v - 0.5) * PI * 1.02 + 0.5 * (a - 0.5), R = 0.115 * Math.min(2.4, Math.max(l, h)) * (0.72 + 0.5 * b), k = lisse(borne(fr)), pl = 0.13 * h * fr * (1 - 0.5 * fr);
    const B: V3 = [xm + R * Math.cos(ph) * Math.sin(th), y0 + h * 0.36 * (1 - k) + R * 1.0 + R * Math.sin(ph) * 0.95 - 0.0 * h, R * Math.cos(ph) * Math.cos(th)];
    X = mel(X + pl * (b - 0.5), B[0], k); Y = mel(Y * (1 - 0.06 * fr) + pl * 0.5 * (a - 0.5), B[1], k); Z = mel(Z + pl * 1.5 * (a - 0.5), B[2], k);
  }
  return [X, Y, Z];
}
export const repF = (f: Feuille): M4 => tr(null, f.p, [f.rx ?? 0, f.ry ?? 0, f.rz ?? 0], 1, "YXZ");

// ------------------------------------------------------------------ Croquis : mosaïque de boîtes
type Mos = { nx: number; ny: number; c: Array<string | null> };
const mos = new Map<string, Mos>();
const COLL = new THREE.Color();
/** Couleur de chaque case (nul : pas de papier). */
export function mosaique(T: Toile, cle: string, pas: number): Mos {
  const k = `${cle}|${pas}`, m0 = mos.get(k); if (m0) return m0;
  const nx = Math.max(4, Math.round(T.w / pas)), ny = Math.max(4, Math.round(T.h / pas)), px = T.w / nx, py = T.h / ny, c: Array<string | null> = Array(nx * ny).fill(null);
  const pose = (x: number, y: number, r: number, coul: string | null) => { const i0 = Math.max(0, Math.floor((x - r) / px)), i1 = Math.min(nx - 1, Math.floor((x + r) / px)), j0 = Math.max(0, Math.floor((y - r) / py)), j1 = Math.min(ny - 1, Math.floor((y + r) / py)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) if (Math.hypot((i + 0.5) * px - x, (j + 0.5) * py - y) <= Math.max(r, 0.55 * px)) c[j * nx + i] = coul ?? c[j * nx + i] ?? "#FFFDF6"; };
  const long = (o: Op, r: number, coul: string | null) => { for (let i = 0; i + 3 < o.p.length; i += 2) { const [x0, y0, x1, y1] = [o.p[i], o.p[i + 1], o.p[i + 2], o.p[i + 3]], n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / (0.6 * px))); for (let q = 0; q <= n; q++) pose(mel(x0, x1, q / n), mel(y0, y1, q / n), r, coul); } };
  for (const o of T.ops) long(o, o.w / 2 + 4, null);
  for (const o of T.ops) { if (o.f === 2) continue; if (o.f === 1) { const n = o.p.length / 2; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = (i + 0.5) * px, y = (j + 0.5) * py; let d = false; for (let a = 0, b = n - 1; a < n; b = a++) { const [xa, ya, xb, yb] = [o.p[2 * a], o.p[2 * a + 1], o.p[2 * b], o.p[2 * b + 1]]; if (ya > y !== yb > y && x < ((xb - xa) * (y - ya)) / (yb - ya) + xa) d = !d; } if (d) c[j * nx + i] = o.a > 0.85 ? o.c : `#${COLL.set(o.c).lerp(new THREE.Color("#FFFFFF"), 0.35).getHexString()}`; } } else if (o.a > 0.5) long(o, o.w / 2, o.c); }
  const r = { nx, ny, c }; mos.set(k, r); return r;
}
/** Sous Node seulement (croquis, contrôles) : chaque feuille devient une mosaïque de boîtes fines. */
export const NODE = typeof process !== "undefined" && !!process.versions?.node;
export function proxys(L: ListeO, F: Feuille[], R: Ruban[]): void {
  for (const f of F) {
    const T = toileDe(f.d, f.b), C = cadreDe(f), l = C.x[1] - C.x[0], h = C.y[1] - C.y[0], M = repF(f), pas = f.res && f.res >= 5 ? 2.6 : 5.5, m = mosaique(T, cleDe(f.d, f.b), pas), lum = 0.72 + 0.3 * (f.lum ?? 0.2), N = [m.nx, m.ny];
    const pt3 = (u: number, v: number): V3 => plier(f.f ?? {}, mel(C.x[0], C.x[1], u), mel(C.y[0], C.y[1], v), C.x[0], l, C.y[0], h);
    const boite = (u0: number, u1: number, v0: number, v1: number, c: string, dz = 0) => { const a = pt3(u0, (v0 + v1) / 2), b = pt3(u1, (v0 + v1) / 2), d = pt3((u0 + u1) / 2, v0), e = pt3((u0 + u1) / 2, v1), X = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), Y = new THREE.Vector3(e[0] - d[0], e[1] - d[1], e[2] - d[2]), lx = X.length() || 1e-3, ly = Y.length() || 1e-3; X.normalize(); const Z = X.clone().cross(Y.normalize()).normalize(), Y2 = Z.clone().cross(X), q = new THREE.Matrix4().makeBasis(X.multiplyScalar(lx * 1.04), Y2.multiplyScalar(ly * 1.04), Z.multiplyScalar(0.012)).setPosition((a[0] + b[0]) / 2 + Z.x * dz, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2 + (dz ? dz : 0)); L.b.push({ m: M.clone().multiply(q), c, k: "lum", lum, nom: false }); };
    if (f.carte || f.plein || (f.f?.fr ?? 0) > 0.4) { const n = f.carte && !(f.f?.fr ?? 0) && !(f.f?.cb ?? 0) && !(f.f?.ond ?? 0) ? 1 : 6; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) boite(i / n, (i + 1) / n, j / n, (j + 1) / n, "#FFFDF6", f.carte ? -0.012 : 0); }
    if ((f.f?.fr ?? 0) > 0.7) continue;
    for (let j = 0; j < N[1]; j++) for (let i = 0; i < N[0]; ) { const c = m.c[j * N[0] + i]; let k = i + 1; while (k < N[0] && m.c[j * N[0] + k] === c && k - i < 4) k++; if (c) { const U = (x: number) => (x / N[0] - C.u[0]) / (C.u[1] - C.u[0]), V = (y: number) => (y / N[1] - C.v[0]) / (C.v[1] - C.v[0]); boite(U(i), U(k), V(j), V(j + 1), c); } i = k; }
  }
  for (const r of R) for (let i = 0; i + 1 < r.pts.length; i++) { const a = r.pts[i], b = r.pts[i + 1], Y = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), ly = Y.length(); if (ly < 1e-4) continue; const Z = new THREE.Vector3(...r.n[i]).normalize(), X = Y.clone().normalize().cross(Z).normalize(), m = new THREE.Matrix4().makeBasis(X.multiplyScalar(r.l * (r.t === "trait" ? 0.8 : 0.62)), Y.multiplyScalar(1.05), Z.multiplyScalar(0.014)).setPosition((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); L.b.push({ m, c: r.coul ?? (r.t === "trait" ? CR.rouge : i > r.pts.length * 0.84 ? CR.brun : r.t === "manche" ? CR.gris : CR.peau), k: "lum", lum: 0.9, nom: false }); }
}
/** Toiles des rubans. */
export const toileR = (t: Ruban["t"], b: number): Toile => (t === "trait" ? toileTrait(b) : toileBras(b, t === "manche" ? CR.gris : CR.peau));
export { bx, ajuste, type PoseP, type Toile };

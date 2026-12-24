/**
 * Humour-gps — LA flèche de Kenza (un vrai personnage), les flèches sages des autres, les petites cartes pliées, l'écriteau, le jeton. PUR.
 * La flèche : couchée (`leve` 0, elle s'étale au sol, le nez vers −z local) ou debout (`leve` 1, face à +z local). Tout est traversable : aucune pièce n'est un solide.
 */
import * as THREE from "three";
import { PI, alea, borne, mel, mixM, pt, tr, type M4, type Mb, type V3 } from "../fleurs/poses";
import { brasVers } from "../physique/mouvement";
import { bx, cy, pq, sp, tube, type ListeO } from "../atelier/dessin";
import type { Sq } from "../fleurs/poses";
import { texBouche, texBouton, texBulle, texCarte, texPerdu, type BoucheF } from "./toile";

const N = false as const;
export const INDIGO = "#3448E8", FONCE = "#2230A8", CREME = "#FFF0CC", ROUGE = "#E8242E", SCOTCH = "#FF9A2E";
export type FaceF = { yeux: "ouvert" | "grand" | "plisse" | "ferme" | "joie" | "bas"; /** > 0 fâchée, < 0 inquiète */ sour: number; bouche: BoucheF; ouv?: 0 | 1 | 2; regard?: V3 };
export type Fl = {
  p: V3; ry: number; leve?: number; ech?: number; /** lacet, tangage, roulis de la pointe */ tete?: V3; /** le corps penche sur le côté */ pench?: number; /** le corps penche en avant (debout) */ avant?: number;
  /** dégonflée 0..1 */ mou?: number; bg?: Mb; bd?: Mb; /** mains posées sur des points du monde */ mains?: { g?: V3; d?: V3 }; face: FaceF;
  /** ruban au sol : points de passage depuis les pieds de Kenza */ lien?: V3[] | null; /** barre rouge en travers */ barre?: number; /** phase de marche (petites jambes) */ pas?: number; /** chaussure gauche perdue */ nu?: boolean; saut?: number; opac?: number; larmes?: number; sueur?: number;
  /** les bras croisés (0..1 : le geste) */ croise?: boolean | number; /** éteinte : grise */ gris?: number;
};
const H1 = 1.18, HT = 1.16, W = 0.98;
type SqF = { base: M4; tete: M4; torse: M4; brasG: M4; coudeG: M4; brasD: M4; coudeD: M4; e: number };
const nCroise = (x?: boolean | number): number => (typeof x === "number" ? x : x ? 1 : 0);
/** Os (repère du torse) : articulation en `a`, qui file vers `b` ; `l` = longueur d'origine de l'os (il s'étire pour atteindre `b`). */
function os(a: V3, b: V3, l: number): M4 {
  const y = new THREE.Vector3(a[0] - b[0], a[1] - b[1], a[2] - b[2]), L = y.length(); y.normalize();
  const z = new THREE.Vector3(0, 0, 1).addScaledVector(y, -y.z).normalize(), x = new THREE.Vector3().crossVectors(y, z);
  return new THREE.Matrix4().makeBasis(x, y.clone().multiplyScalar(L / l), z).setPosition(a[0], a[1], a[2]);
}
/** Bras croisés pour de bon : les avant-bras à plat sur la poitrine, l'un devant l'autre, chaque main vers le coude opposé (`k` 0..1 : le geste). */
export function brasCroises<S extends { torse: M4; brasG: M4; coudeG: M4; brasD: M4; coudeD: M4 }>(s: S, k: number, o: { z?: number; y?: number } = {}): S {
  if (k <= 0.001) return s;
  const z = o.z ?? 0, y = o.y ?? 0, eG: V3 = [0.66, 0.56 + y, 0.24 + z], eD: V3 = [-0.66, 0.54 + y, 0.28 + z];
  const mix = (a: M4, l: M4): M4 => { const b = s.torse.clone().multiply(l), pa = new THREE.Vector3(), qa = new THREE.Quaternion(), sa = new THREE.Vector3(), pb = pa.clone(), qb = qa.clone(), sb = sa.clone(); a.decompose(pa, qa, sa); b.decompose(pb, qb, sb); return new THREE.Matrix4().compose(pa.lerp(pb, k), qa.slerp(qb, k), sa.lerp(sb, k)); };
  return { ...s, brasG: mix(s.brasG, os([0.68, 0.9, 0], eG, 0.4)), coudeG: mix(s.coudeG, os(eG, [-0.12, 0.6 + y, 0.46 + z], 0.5)), brasD: mix(s.brasD, os([-0.68, 0.9, 0], eD, 0.4)), coudeD: mix(s.coudeD, os(eD, [0.16, 0.42 + y, 0.64 + z], 0.5)) };
}
/** Repères de la flèche. */
export function sqF(f: Fl): SqF {
  const l = f.leve ?? 1, e = mel(0.07, 0.26, borne(l * 1.6)), s = f.ech ?? 1, m = f.mou ?? 0;
  const R = tr(null, [f.p[0], f.p[1] + (0.045 + 0.02 * (1 - l)) * s + (f.saut ?? 0), f.p[2]], [mel(-PI / 2, f.avant ?? 0, l), f.ry, f.pench ?? 0], s, "YXZ");
  const base = tr(R, [0, 0.24 * borne(l * 2 - 0.6) * (1 - 0.7 * m), 0]);
  const T = f.tete ?? [0, 0, 0], tete = tr(base, [0, H1 * (1 - 0.34 * m), 0.02], [T[1] + 0.55 * m, T[0], T[2]], 1, "YXZ");
  const torse = tr(base, [0, (H1 - 0.2) * (1 - 0.34 * m) - 0.648, 0], undefined, 0.72);
  const bras = (c: 1 | -1, b: Mb) => { const a = tr(torse, [c * 0.68, 0.9, 0], [b[0], 0, c * (b[1] ?? 0)]); return [a, tr(a, [0, -0.4, 0], [b[2] ?? 0, 0, 0])] as const; };
  let bg: Mb = f.bg ?? [0, 0.3, -0.4], bd: Mb = f.bd ?? [0, 0.3, -0.4];
  if (f.mains) { const q = { torse } as Sq; if (f.mains.g) bg = brasVers(q, "g", f.mains.g).m; if (f.mains.d) bd = brasVers(q, "d", f.mains.d).m; }
  const [brasG, coudeG] = bras(1, bg), [brasD, coudeD] = bras(-1, bd);
  return brasCroises({ base, tete, torse, brasG, coudeG, brasD, coudeD, e }, nCroise(f.croise), { z: -0.02 });
}
export const melF = (a: Fl, b: Fl, k: number): Fl => { if (k <= 0.001) return a; if (k >= 0.999) return b; const n = (x?: number, y?: number, d = 0) => mel(x ?? d, y ?? d, k), v = (x: V3 = [0, 0, 0], y: V3 = [0, 0, 0]): V3 => [mel(x[0], y[0], k), mel(x[1], y[1], k), mel(x[2], y[2], k)], r: Mb = [0, 0.3, -0.4]; return { ...(k < 0.5 ? a : b), p: v(a.p, b.p), ry: mel(a.ry, b.ry, k), leve: n(a.leve, b.leve, 1), ech: n(a.ech, b.ech, 1), tete: v(a.tete, b.tete), pench: n(a.pench, b.pench), avant: n(a.avant, b.avant), mou: n(a.mou, b.mou), bg: mixM(a.bg ?? r, b.bg ?? r, k), bd: mixM(a.bd ?? r, b.bd ?? r, k), croise: mel(nCroise(a.croise), nCroise(b.croise), k), saut: n(a.saut, b.saut), barre: n(a.barre, b.barre) }; };
/** Où est la main de la flèche (monde). */
export const mainF = (f: Fl, c: "g" | "d"): M4 => { const s = sqF(f); return tr(c === "g" ? s.coudeG : s.coudeD, [0, -0.5, 0]); };
/** Boîtes pour les contrôles de cadrage : tête, bassin, pieds. */
export function boitesF(f: Fl): Array<{ c: V3; h: V3 }> { const s = sqF(f), k = f.ech ?? 1, l = f.leve ?? 1, t = pt(s.tete, [0, 0.5, 0]), b = pt(s.base, [0, 0.5, 0]); return [{ c: t, h: [0.62 * k, mel(0.3, 0.5, l) * k, mel(0.5, 0.2, l) * k] }, { c: b, h: [0.42 * k, mel(0.12, 0.4, l) * k, 0.2 * k] }, { c: [f.p[0], f.p[1] + 0.12, f.p[2]], h: [0.4 * k, 0.12, 0.2 * k] }]; }

/** Ruban au sol, comme une ombre : des pieds de Kenza à la flèche (il enjambe ce qu'il faut). */
function ruban(L: ListeO, P: V3[], w: number, T: number, c: string): void {
  for (let j = 0; j + 1 < P.length; j++) {
    const a = P[j], b = P[j + 1], d = Math.hypot(b[0] - a[0], b[2] - a[2]); if (d + Math.abs(b[1] - a[1]) < 0.1) continue; const dy = b[1] - a[1], l = Math.hypot(d, dy), M = tr(tr(null, [a[0], a[1] + 0.03, a[2]], [0, Math.atan2(b[0] - a[0], b[2] - a[2]), 0]), [0, 0, 0], [-Math.atan2(dy, d), 0, 0]);
    bx(L, [0, 0, l / 2], [w, 0.03, l + 0.03], c, "lisse", undefined, M, undefined, N); for (const s of [-1, 1]) bx(L, [s * w * 0.5, 0.004, l / 2], [0.055, 0.036, l + 0.03], CREME, "lisse", undefined, M, undefined, N);
    const n = Math.max(1, Math.floor(l / 0.42)); for (let i = 0; i < n; i++) { const u = (((i + T * 0.9) % n) / n) * l; if (u < 0.1 || u > l - 0.1) continue; for (const s of [-1, 1]) bx(L, [s * w * 0.14, 0.022, u], [w * 0.36, 0.012, 0.075], CREME, "lisse", [0, s * 0.62, 0], M, undefined, N); }
  }
}
const gris = (c: string, k: number): string => { if (k <= 0) return c; const n = parseInt(c.slice(1), 16), v = [n >> 16, (n >> 8) & 255, n & 255], g = 0.3 * v[0] + 0.59 * v[1] + 0.11 * v[2] + 26; return `#${v.map((x) => Math.round(mel(x, g, k)).toString(16).padStart(2, "0")).join("")}`; };

/** Dessine la flèche. `cam` : pour que ses yeux nous trouvent quand elle ne regarde rien de précis. */
export function fleche(L: ListeO, f: Fl, T: number, cam: V3): void {
  const S = sqF(f), { base: B, tete: H, e } = S, l = f.leve ?? 1, m = f.mou ?? 0, g = f.gris ?? 0, I = gris(INDIGO, g), D = gris(FONCE, g), C = CREME, X = (p: V3, s: V3, c: string, M: M4, r?: V3, k: Parameters<typeof bx>[4] = "lisse") => bx(L, p, s, c, k, r, M, undefined, N);
  if (f.lien) ruban(L, [...f.lien, f.p], 0.5 * Math.min(1.1, f.ech ?? 1), T, I);
  // jambes et baskets : elles n'existent que quand elle se lève
  const j = borne(l * 2 - 0.6);
  if (j > 0.05) for (const s of [1, -1] as const) { const a = f.pas === undefined ? 0 : 0.75 * Math.sin(f.pas + (s > 0 ? 0 : PI)), Q = tr(B, [s * 0.24, 0.06, 0], [a, 0, 0]); X([0, -0.1 * j, 0], [0.13, 0.26 * j, 0.13], D, Q, undefined, "tissu"); if (s > 0 && f.nu) { X([0, -0.225 * j, 0.05], [0.2, 0.1, 0.3], "#FFE0E8", Q, undefined, "laine"); X([0.07, -0.21 * j, 0.18], [0.07, 0.07, 0.08], "#E8A8B8", Q, undefined, "laine"); } else { X([0, -0.21 * j, 0.06], [0.25, 0.14, 0.38], s > 0 ? "#FF5A3E" : "#FFC22E", Q); X([0, -0.275 * j, 0.06], [0.28, 0.04, 0.43], C, Q); } }
  // le corps
  const h = (H1 + 0.05) * (1 - 0.34 * m), w = 0.86 + 0.24 * m; X([0, h / 2, 0], [w, h, e], I, B); for (const s of [-1, 1]) X([s * (w / 2 + 0.01), h / 2, 0], [0.085, h, e + 0.035], C, B); X([0, 0.02, 0], [w + 0.1, 0.085, e + 0.035], C, B); X([0, h / 2, -e / 2 - 0.01], [w * 0.8, h * 0.9, 0.02], D, B);
  // bouton, chevron, sparadraps, bosses, rayures
  const zf = e / 2; pq(L, [0, h * 0.34, zf + 0.022], [0.42, 0.42], texBouton(g < 0.5), { M: B, alpha: true, rug: 0.5 }); for (const s of [-1, 1]) X([s * 0.15, h * 0.76, zf + 0.012], [0.38, 0.1, 0.022], C, B, [0, 0, -s * 0.55]);
  X([0.3, h * 0.12, zf + 0.012], [0.22, 0.05, 0.02], D, B, [0, 0, 0.7]); X([-0.31, h * 0.6, zf + 0.012], [0.18, 0.04, 0.02], D, B, [0, 0, -0.5]);
  // la pointe : trapèze puis bout tordu ; l'aile droite est pliée
  const HB = HT * 0.62, n = 6, pente = Math.atan2(W, HT), wd = (y: number) => W * (1 - y / HT);
  for (let i = 0; i < n; i++) { const y = ((i + 0.5) * HB) / n, d = i < 2 ? 0.3 - i * 0.05 : 0, x0 = -wd(y) + 0.02 + d, x1 = wd(y) - 0.02; X([(x0 + x1) / 2, y, 0], [x1 - x0, HB / n + 0.012, e], I, H); }
  X([0, HB / 2, -e / 2 - 0.01], [0.8, HB * 0.86, 0.02], D, H);
  const Lr = HB / Math.cos(pente); X([wd(HB / 2), HB / 2, 0], [0.1, Lr + 0.06, e + 0.04], C, H, [0, 0, pente]); X([-wd(HB / 2) + 0.09, HB / 2 + 0.11, 0], [0.1, Lr * 0.72, e + 0.04], C, H, [0, 0, -pente]);
  X([0.16, 0.01, 0], [2 * W - 0.36, 0.09, e + 0.04], C, H);
  { const A = tr(H, [-W + 0.36, 0.12, 0], [0.25, -0.55, 0.5]); X([-0.16, 0.0, 0], [0.34, 0.24, e * 0.96], I, A); X([-0.17, -0.13, 0], [0.38, 0.07, e + 0.03], C, A); X([-0.34, 0, 0], [0.07, 0.27, e + 0.03], C, A); X([-0.05, 0.02, zf + 0.02], [0.3, 0.13, 0.03], SCOTCH, A, [0, 0, 0.3], "papier"); }
  { const A = tr(H, [0, HB - 0.02, 0], [0, 0.1, -0.3]), h2 = HT - HB; for (let i = 0; i < 4; i++) { const y = ((i + 0.5) * h2) / 4, q = wd(HB) * (1 - y / h2); X([0, y, 0], [2 * q + 0.02, h2 / 4 + 0.012, e * 0.98], I, A); } const q = wd(HB) / 2; for (const s of [-1, 1]) X([s * q, h2 / 2, 0], [0.1, h2 / Math.cos(pente) + 0.05, e + 0.045], C, A, [0, 0, s * pente]); X([-0.1, 0.02, zf + 0.02], [0.46, 0.12, 0.03], SCOTCH, A, [0, 0, 0.42], "papier"); X([-0.1, 0.02, zf + 0.026], [0.12, 0.42, 0.03], "#FFB04A", A, [0, 0, 0.42], "papier"); }
  // le visage
  const F = f.face, inv = H.clone().invert(), oeil = (s: 1 | -1) => {
    const c: V3 = [s * 0.245, 0.3, zf + 0.035]; if (F.yeux === "ferme" || F.yeux === "joie") { const o = F.yeux === "joie" ? 1 : -1; for (const q of [-1, 1]) X([c[0] + q * 0.085, c[1], zf + 0.02], [0.21, 0.06, 0.04], "#0E1240", H, [0, 0, -q * o * 0.62]); return; }
    const big = F.yeux === "grand" ? 1.14 : 1; sp(L, c, [0.42 * big, 0.46 * big, 0.3], "#FFFFFF", "lisse", undefined, H); const v = pt(inv, F.regard ?? cam), d: V3 = [v[0] - c[0], v[1] - c[1], Math.max(0.35, v[2] - c[2])], k = Math.hypot(...d), u: V3 = [borne(d[0] / k, -0.62, 0.62), borne(d[1] / k, -0.6, 0.6), 0], z = Math.sqrt(Math.max(0.1, 1 - u[0] * u[0] - u[1] * u[1])), r = F.yeux === "grand" ? 0.15 : 0.19;
    const P: V3 = [c[0] + u[0] * 0.17 * big, c[1] + u[1] * 0.19 * big, c[2] + z * 0.125]; sp(L, P, [r, r * 1.08, 0.09], "#14122E", "mat", undefined, H); sp(L, [P[0] - 0.035, P[1] + 0.045, P[2] + 0.038], [0.055, 0.055, 0.03], "#FFFFFF", "lisse", undefined, H);
    if (F.yeux === "plisse" || F.yeux === "bas") { X([c[0], c[1] + 0.16, c[2] + 0.03], [0.44, F.yeux === "bas" ? 0.24 : 0.2, 0.3], I, H, [0, 0, -s * (F.yeux === "plisse" ? 0.18 : -0.12)]); if (F.yeux === "plisse") X([c[0], c[1] - 0.2, c[2] + 0.03], [0.42, 0.13, 0.27], I, H); }
  };
  oeil(1); oeil(-1);
  for (const s of [-1, 1]) X([s * 0.25, 0.585 + (F.yeux === "grand" ? 0.05 : 0) - 0.05 * Math.abs(F.sour), zf + 0.05], [0.36, 0.085, 0.08], "#141A66", H, [0, 0, s * F.sour * 0.6]);
  pq(L, [0, 0.0, zf + 0.055], [0.62, 0.41], texBouche(F.bouche, F.ouv ?? 0), { M: H, alpha: true, brut: 0.96 });
  if (f.larmes) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const u = (T * 1.3 + i / 3 + (s > 0 ? 0.15 : 0)) % 1; sp(L, [s * (0.36 + 0.42 * u), 0.2 + 0.24 * Math.sin(u * PI) - 0.42 * u * u, zf + 0.12 + 0.1 * u], [0.1, 0.13, 0.1], "#9ADCFF", "lisse", undefined, H); }
  if (f.sueur) for (let i = 0; i < 3; i++) { const u = (T * 1.7 + i / 3) % 1, s = i % 2 ? 1 : -1; sp(L, [s * (0.5 + 0.4 * u), 0.62 + 0.3 * u - 0.3 * u * u, zf], [0.09 * (1 - 0.5 * u), 0.14 * (1 - 0.5 * u), 0.09], "#9ADCFF", "lisse", undefined, H); }
  // la barre rouge : mauvaise direction
  if (f.barre && f.barre > 0.02) { const y = 0.6; X([0, y, zf + 0.05], [0.24, 2.0 * f.barre, 0.06], ROUGE, B, [0, 0, -0.82]); for (const s of [-1, 1]) X([s * 0.1, y - s * 0.09, zf + 0.055], [0.035, 1.9 * f.barre, 0.062], "#FFFFFF", B, [0, 0, -0.82]); }
  // bras en caoutchouc, gants crème
  if (l > 0.12) for (const [b, c, s] of [[S.brasG, S.coudeG, 1], [S.brasD, S.coudeD, -1]] as Array<[M4, M4, number]>) { const o = pt(b, [0, 0, 0]), q = pt(c, [0, 0, 0]), z = pt(c, [0, -0.36, 0]), k = 0.12 * (f.ech ?? 1); tube(L, o, q, k, D, "tissu"); tube(L, q, z, k, D, "tissu"); sp(L, [0, 0, 0], [0.19, 0.19, 0.19], D, "tissu", undefined, c); X([0, -0.36, 0], [0.27, 0.07, 0.27], SCOTCH, c); X([0, -0.48, 0.01], [0.3, 0.2, 0.27], C, c); X([-s * 0.15, -0.44, 0.13], [0.11, 0.14, 0.13], C, c, [0.3, 0, 0]); for (let i = 0; i < 4; i++) X([-0.112 + i * 0.075, -0.6, 0.02], [0.062, 0.1, 0.23], "#FFE6B0", c); }
}
/** Écriteau au bout d'un bâton : `M` = bas du bâton (y vers le haut). */
export function ecriteau(L: ListeO, M: M4, tex: Parameters<typeof pq>[3], s: [number, number], h = 0.9): void { cy(L, [0, h / 2, -0.03], [0.085, h, 0.085], "#C89A5E", "bois", undefined, M, undefined, N); bx(L, [0, h + s[1] / 2, 0], [s[0] + 0.1, s[1] + 0.1, 0.07], "#D8A868", "bois", undefined, M, undefined, N); pq(L, [0, h + s[1] / 2, 0.042], s, tex, { M, rug: 0.7 }); }
/** Flèche sage d'un passant : pâle, fine, à plat, juste devant ses pieds. */
export function flecheSage(L: ListeO, p: V3, ry: number, T: number, o: { c?: string; e?: number; g?: number } = {}): void {
  const e = o.e ?? 1, M = tr(null, [p[0], p[1], p[2]], [0, ry, 0], e), c = o.c ?? "#8FB4F4", d = 0.03 * Math.sin(T * 3 + (o.g ?? 0));
  bx(L, [0, 0.02, 0.28 + d], [0.3, 0.03, 0.66], c, "lisse", undefined, M, undefined, N); for (let i = 0; i < 4; i++) bx(L, [0, 0.021, 0.66 + d + i * 0.1], [0.72 - i * 0.18, 0.032, 0.104], c, "lisse", undefined, M, undefined, N); for (const s of [-1, 1]) bx(L, [s * 0.075, 0.04, 0.3 + d], [0.17, 0.012, 0.05], "#FFFFFF", "lisse", [0, s * 0.6, 0], M, undefined, N);
}
/** Petite carte pliée au-dessus d'une tête (trois volets), tournée vers la caméra. */
export function carte(L: ListeO, q: V3, cam: V3, T: number, g = 0, k = 1): void {
  const M = tr(null, [q[0], q[1] + 0.035 * Math.sin(T * 2.2 + g), q[2]], [0, Math.atan2(cam[0] - q[0], cam[2] - q[2]), 0.05 * Math.sin(T * 1.6 + g)], k);
  for (let i = 0; i < 3; i++) { const A = tr(M, [(i - 1) * 0.205, 0, i === 1 ? 0.045 : 0], [0, (i - 1) * 0.42 * -1 * 1, 0]); bx(L, [0, 0, 0], [0.21, 0.32, 0.03], "#E8DCC0", "papier", undefined, A, undefined, N); pq(L, [0, 0, 0.018], [0.205, 0.31], texCarte(i), { M: A, rug: 0.9 }); }
  bx(L, [0, -0.2, 0], [0.09, 0.09, 0.03], "#E8DCC0", "papier", [0, 0, PI / 4], M, undefined, N);
}
export type Bulle = "carte" | "recalcul" | "perdu" | "eteinte";
/** La carte de Kenza : cabossée, rafistolée, sur un ressort ; `mou` 0..1 : elle se dégonfle ; `noir` : elle clignote. */
export function bulleK(L: ListeO, tete: M4, cam: V3, T: number, etat: Bulle, mou = 0): void {
  const pied = pt(tete, [0.1, 0.98, -0.05]), e = 1 - 0.55 * mou, q: V3 = [pied[0] + 0.06 * Math.sin(T * 5), pied[1] + 0.42 - 0.2 * mou, pied[2]], M = tr(null, q, [0, Math.atan2(cam[0] - q[0], cam[2] - q[2]), 0.1 + 0.05 * Math.sin(T * 4.3) + 0.25 * mou]);
  for (let i = 0; i < 5; i++) { const u = i / 4; sp(L, [mel(pied[0], q[0], u) + 0.05 * (i % 2 ? 1 : -1), mel(pied[1], q[1] - 0.22 * e, u), pied[2]], [0.12, 0.05, 0.12], "#8A90A8", "metal"); }
  const w = 1.0 + 0.16 * mou, h = 0.54 * e; bx(L, [0, 0, 0], [w, h, 0.09], "#D8C08A", "papier", undefined, M, undefined, N);
  if (etat === "carte") for (let i = 0; i < 3; i++) pq(L, [(i - 1) * 0.32, 0, 0.05 + (i === 1 ? 0.012 : 0)], [0.32, h * 0.92], texCarte(i, true), { M, rug: 0.9 }); else pq(L, [0, 0, 0.05], [w * 0.95, h * 0.92], etat === "perdu" ? texPerdu(Math.floor(T * 8) % 4) : texBulle(etat === "eteinte" ? ["…"] : ["RECALCUL…"], etat === "eteinte" ? "#8A8EA0" : "#FFE07A", etat === "eteinte" ? "#4A4E60" : "#7A2A1E"), { M, rug: 0.7 });
  bx(L, [w * 0.44, h * 0.42, 0.05], [0.3, 0.1, 0.03], SCOTCH, "papier", [0, 0, -0.7], M, undefined, N); bx(L, [-w * 0.45, -h * 0.4, 0.05], [0.26, 0.1, 0.03], "#FFB04A", "papier", [0, 0, -0.8], M, undefined, N);
}
/** Le jeton : la flèche repliée, éteinte. */
export function jeton(L: ListeO, p: V3, r: V3, on = 0, k = 1): void { const M = tr(null, p, r, k); cy(L, [0, 0, 0], [0.34, 0.09, 0.34], on > 0.5 ? INDIGO : "#6A72B0", "lisse", undefined, M, undefined, N); cy(L, [0, 0, 0], [0.38, 0.05, 0.38], CREME, "lisse", undefined, M, undefined, N); pq(L, [0, 0.05, 0], [0.26, 0.26], texBouton(on > 0.5), { M, r: [-PI / 2, 0, 0], alpha: true, rug: 0.5 }); }
void alea;

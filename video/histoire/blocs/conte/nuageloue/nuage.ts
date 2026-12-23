/**
 * LE NUAGE — la vedette : une masse de boules moelleuses FONDUES en une seule peau (rayon calculé dans chaque direction : jamais d'arête entre deux
 * boules), un visage posé dessus (deux grands yeux, joues, petite bouche, lèvre du bas), un collier et sa laisse. Formes et maillage PURS (aucun DOM) :
 * NuageVif.tsx les habille de coton, d'yeux mouillés et de lumière ; les croquis et le détecteur lisent `nuageEnBoules`.
 */
import * as THREE from "three";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { alea, borne, lisse, mel, type M4, type V3 } from "../fleurs/poses";

export type Bouche = { /** demi-largeur */ l: number; /** courbure : > 0 sourire, < 0 moue */ c: number; /** ouverture 0..1 */ o: number; /** lèvre du bas qui avance 0..1 */ lev: number; /** tremblement 0..1 */ tr: number };
/** Obstacle mou : tout ce qui dépasse le plan (point `p`, normale `n` vers l'obstacle) s'écrase contre lui. */
export type Appui = { p: V3; n: V3; mou?: number };
export type EtatNuage = {
  c: V3; /** lacet, tangage, roulis */ r: V3; /** rayon ≈ e */ e: number; /** étirement propre (écrasé, gonflé) */ et: V3;
  /** 0 blanc, 1 gris perle, 2 bleu orage */ teinte: number;
  yeux: number; /** paupière du bas qui monte (sourire) */ joie: number; regard: [number, number]; pup: number; /** sourcils : angle (> 0 : inquiet), hauteur */ sour: [number, number];
  bouche: Bouche; joues: number; fronce: number; /** eau au bord des yeux 0..1 */ mouille: number;
  /** goutte qui pend sous l'œil : taille 0..1 */ larme: number; /** ondulation des boules 0..1 (peur, sanglot) */ remue: number;
  appuis?: Appui[]; T: number;
};
export const REPOS: Omit<EtatNuage, "c" | "T"> = { r: [0, 0, 0], e: 0.5, et: [1, 1, 1], teinte: 0, yeux: 1, joie: 0, regard: [0, 0], pup: 1, sour: [0, 0], bouche: { l: 0.15, c: 0.6, o: 0, lev: 0, tr: 0 }, joues: 0.8, fronce: 0, mouille: 0, larme: 0, remue: 0 };

// ------------------------------------------------------------------ Les boules (unités : rayon du nuage ≈ 1) — x, y, z, r
const B0: Array<[number, number, number, number]> = [
  [0, -0.02, 0.1, 0.8],
  [0.1, 0.61, -0.04, 0.47], [-0.42, 0.52, 0.02, 0.42], [0.57, 0.44, -0.02, 0.38], [-0.1, 0.7, -0.36, 0.38], [-0.78, 0.36, -0.2, 0.31],
  [-0.9, -0.02, -0.02, 0.38], [0.88, 0.04, -0.06, 0.43], [-0.72, -0.4, 0.04, 0.33], [0.7, -0.42, 0.0, 0.36], [1.12, -0.24, -0.14, 0.24], [-1.12, -0.24, -0.16, 0.25],
  [-0.3, -0.62, 0.0, 0.36], [0.26, -0.64, 0.02, 0.36], [0, 0.12, -0.66, 0.48], [-0.5, 0.2, -0.52, 0.42], [0.52, 0.24, -0.52, 0.45], [-0.38, -0.3, -0.52, 0.42], [0.4, -0.3, -0.5, 0.42],
];
const NB = B0.length, K = 0.055;
const B = new Float32Array(NB * 4);
function boules(E: EtatNuage): void {
  const T = E.T;
  B0.forEach(([x, y, z, r], i) => {
    const q = i ? 1 : 0.25, s = Math.sin(T * 1.7 + i * 1.9), v = E.remue * q * Math.sin(T * (27 + i) + i * 2.4);
    B[i * 4] = x * (1 + 0.018 * q * Math.sin(T * 1.3 + i)) + 0.022 * v; B[i * 4 + 1] = y * (1 + 0.02 * q * s) + 0.022 * E.remue * q * Math.sin(T * (31 - i) + i); B[i * 4 + 2] = z; B[i * 4 + 3] = r * (1 + 0.022 * q * s + 0.02 * v);
  });
}
let creux = 0;
/** Rayon de la peau dans la direction (x, y, z) unitaire ; `creux` = 1 au fond d'un pli entre deux boules. */
function rayon(x: number, y: number, z: number): number {
  let t = 0;
  for (let i = 0; i < NB; i++) { const j = i * 4, p = B[j] * x + B[j + 1] * y + B[j + 2] * z, q = p * p - (B[j] ** 2 + B[j + 1] ** 2 + B[j + 2] ** 2) + B[j + 3] ** 2; if (q > 0) { const s = p + Math.sqrt(q); if (s > t) t = s; } }
  t += 0.05;
  let S = 1, m = 0;
  for (let k = 0; k < 6; k++) {
    S = 0; m = 0;
    for (let i = 0; i < NB; i++) { const j = i * 4, a = t * x - B[j], b = t * y - B[j + 1], c = t * z - B[j + 2], w = Math.exp((B[j + 3] - Math.sqrt(a * a + b * b + c * c)) / K); S += w; if (w > m) m = w; }
    const f = -K * Math.log(S); t -= f; if (Math.abs(f) < 0.0012) break;
  }
  creux = 1 - m / S;
  return t;
}
const Q = new THREE.Quaternion(), EU = new THREE.Euler();
/** Repère du nuage (rotation seule) + échelle. */
export const repereNuage = (E: EtatNuage): M4 => new THREE.Matrix4().compose(new THREE.Vector3(...E.c), Q.setFromEuler(EU.set(E.r[1], E.r[0], E.r[2], "YXZ")).clone(), new THREE.Vector3(E.e * E.et[0], E.e * E.et[1], E.e * E.et[2]));
function appuie(E: EtatNuage, q: V3): V3 {
  for (const a of E.appuis ?? []) { const s = (q[0] - a.p[0]) * a.n[0] + (q[1] - a.p[1]) * a.n[1] + (q[2] - a.p[2]) * a.n[2], k = a.mou ?? 0.03; if (s > -k) { const u = s + k, d = u - (k * u) / (u + k) * 1.0; q[0] -= a.n[0] * d; q[1] -= a.n[1] * d; q[2] -= a.n[2] * d; } }
  return q;
}

// ------------------------------------------------------------------ Le maillage
const hache = (x: number, y: number, z: number) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
function bruit(x: number, y: number, z: number): number {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), l = (a: number) => a * a * (3 - 2 * a), u = l(x - i), v = l(y - j), w = l(z - k);
  const g = (a: number, b: number, c: number) => hache(i + a, j + b, k + c);
  return mel(mel(mel(g(0, 0, 0), g(1, 0, 0), u), mel(g(0, 1, 0), g(1, 1, 0), u), v), mel(mel(g(0, 0, 1), g(1, 0, 1), u), mel(g(0, 1, 1), g(1, 1, 1), u), v), w);
}
/** petites bosses rondes de chou-fleur : 0 au creux, 1 au sommet */
const bosses = (x: number, y: number, z: number, f: number) => 1 - Math.abs(2 * bruit(x * f + 7, y * f + 3, z * f + 5) - 1) ** 1.3;
export class PeauNuage {
  geo = new THREE.BufferGeometry(); n: number;
  private dir: Float32Array; private b1: Float32Array; private pos: Float32Array; private cr: Float32Array;
  constructor(detail = 34) {
    const g0 = new THREE.IcosahedronGeometry(1, detail); g0.deleteAttribute("normal"); g0.deleteAttribute("uv");
    const g = mergeVertices(g0, 1e-5); g0.dispose();
    this.dir = Float32Array.from(g.attributes.position.array as ArrayLike<number>); this.n = this.dir.length / 3;
    this.b1 = new Float32Array(this.n * 2); this.pos = new Float32Array(this.n * 3); this.cr = new Float32Array(this.n);
    for (let i = 0; i < this.n; i++) { const [x, y, z] = [this.dir[i * 3], this.dir[i * 3 + 1], this.dir[i * 3 + 2]], face = lisse(borne((z - 0.55) / 0.3)); for (const k of [0, 1]) this.b1[i * 2 + k] = (0.7 * bosses(x + 9 * k, y, z, 3.4) + 0.3 * bosses(x, y + 9 * k, z, 7.3) - 0.5) * (1 - 0.82 * face); }
    this.geo.setIndex(g.index); this.geo.setAttribute("position", new THREE.BufferAttribute(this.pos, 3)); this.geo.setAttribute("aDir", new THREE.BufferAttribute(this.dir, 3)); this.geo.setAttribute("aCreux", new THREE.BufferAttribute(this.cr, 1));
  }
  remplir(E: EtatNuage): THREE.BufferGeometry {
    boules(E); const M = repereNuage(E).elements, k = 0.5 + 0.5 * Math.sin(E.T * 0.8), q: V3 = [0, 0, 0];
    for (let i = 0; i < this.n; i++) {
      const x = this.dir[i * 3], y = this.dir[i * 3 + 1], z = this.dir[i * 3 + 2];
      let R = rayon(x, y, z) + 0.07 * (this.b1[i * 2] * (1 - k) + this.b1[i * 2 + 1] * k); this.cr[i] = creux;
      if (E.fronce > 0.01 && z > 0.4) { const a = Math.exp(-(((x / 0.3) ** 2 + ((y + 0.53) / 0.13) ** 2) ** 2)); R += E.fronce * a * (0.034 + 0.016 * Math.sin(x * 24 + 1.2 * Math.sin(y * 30)) * Math.cos(y * 27)); }
      const a = x * R, b = y * R, c = z * R;
      q[0] = M[0] * a + M[4] * b + M[8] * c + M[12]; q[1] = M[1] * a + M[5] * b + M[9] * c + M[13]; q[2] = M[2] * a + M[6] * b + M[10] * c + M[14];
      appuie(E, q); this.pos[i * 3] = q[0]; this.pos[i * 3 + 1] = q[1]; this.pos[i * 3 + 2] = q[2];
    }
    for (const n of ["position", "aCreux"]) this.geo.attributes[n].needsUpdate = true;
    this.geo.computeVertexNormals(); this.geo.computeBoundingSphere();
    return this.geo;
  }
}

// ------------------------------------------------------------------ Le visage, posé sur la peau
export type Visage = { M: M4; /** point du monde à (x, y) du visage, `dz` au-dessus de la peau (unités du nuage) */ pt: (x: number, y: number, dz?: number) => V3 };
export function visage(E: EtatNuage): Visage {
  boules(E); const M = repereNuage(E), v = new THREE.Vector3();
  return { M, pt: (x, y, dz = 0) => { const z = Math.sqrt(Math.max(0.05, 1 - x * x - y * y)), l = Math.hypot(x, y, z), R = rayon(x / l, y / l, z / l); v.set((x / l) * (R + dz), (y / l) * (R + dz), (z / l) * (R + dz)).applyMatrix4(M); return appuie(E, [v.x, v.y, v.z]); } };
}
export const OEIL = { x: 0.335, y: 0.13, l: 0.232, h: 0.3, p: 0.11 };
/** Repère d'un œil : sphère unité → ellipsoïde posé sur la peau. */
export function repereOeil(E: EtatNuage, V: Visage, s: 1 | -1): M4 {
  const p = V.pt(s * OEIL.x, OEIL.y, -0.012), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(E.r[1], E.r[0], E.r[2], "YXZ")).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.12, s * 0.3, 0, "YXZ")));
  return new THREE.Matrix4().compose(new THREE.Vector3(...p), q, new THREE.Vector3(OEIL.l * E.e, OEIL.h * E.e * mel(0.97, 1.04, E.yeux), OEIL.p * E.e));
}
export const Y_BOUCHE = -0.3;
/** Courbes de la bouche (monde) : lèvre du haut, bord du bas, axe de la grosse lèvre et son épaisseur. */
export function bouche(E: EtatNuage, V: Visage, n = 22): { haut: V3[]; bas: V3[]; levre: V3[]; ep: number[]; trait: number } {
  const b = E.bouche, T = E.T, haut: V3[] = [], bas: V3[] = [], levre: V3[] = [], ep: number[] = [];
  for (let i = 0; i <= n; i++) {
    const s = (2 * i) / n - 1, a = 1 - s * s, x = b.l * s, wob = b.tr * (0.01 * Math.sin(s * 2.6 + T * 41) + 0.013 * Math.sin(T * 33 + s * 1.4)) * (0.35 + 0.65 * a);
    const yc = Y_BOUCHE - 0.13 * b.c * (a - 0.5) + wob, yh = yc + 0.03 * b.o * a, yb = yc - 0.24 * b.o * a - 0.004, yl = Y_BOUCHE - 0.07 * b.c * (a - 0.5) - 0.24 * b.o * a + 1.25 * wob - 0.03 * b.lev;
    haut.push(V.pt(x, yh, 0.012)); bas.push(V.pt(x, yb, 0.012));
    const lev = b.lev, av = lev * (0.045 + 0.085 * a);
    levre.push(V.pt(x * 1.0, yl - 0.03 * lev * a, 0.0 + av)); ep.push(Math.max(0.004, lev * 0.084 * Math.sqrt(Math.max(0.02, a)) * (1 + 0.05 * b.tr * Math.sin(T * 37 + s * 2))));
  }
  return { haut, bas, levre, ep, trait: 0.0165 };
}
/** Sourcils : deux petites virgules. */
export function sourcil(E: EtatNuage, V: Visage, s: 1 | -1): V3[] { const [a, h] = E.sour, P: V3[] = []; for (let i = 0; i <= 8; i++) { const u = i / 8 - 0.5; P.push(V.pt(s * (OEIL.x + 0.0 + u * 0.24), OEIL.y + 0.335 + h * 0.07 - a * u * 0.2 + 0.03 * (1 - 4 * u * u), 0.045)); } return P; }
/** Le collier : anneau qui serre la peau sous le menton ; l'étiquette pend devant. */
export const LAT = -0.62;
export function collier(E: EtatNuage, V: Visage, n = 48): { P: V3[]; N: V3[] } {
  const P: V3[] = [], N: V3[] = [], v = new THREE.Vector3(), w = new THREE.Vector3(...E.c);
  for (let i = 0; i < n; i++) { const a = (i / n) * 2 * Math.PI, y = LAT - 0.05 * Math.cos(a), r = Math.sqrt(1 - y * y), x = Math.sin(a) * r, z = Math.cos(a) * r, R = rayon(x, y, z) * 0.985; v.set(x * R, y * R, z * R).applyMatrix4(V.M); const q = appuie(E, [v.x, v.y, v.z]); P.push(q); v.set(q[0], q[1], q[2]).sub(w).normalize(); N.push([v.x, v.y, v.z]); }
  // les creux entre les boules sont enjambés : l'anneau est lissé, puis posé AU-DESSUS de la peau
  const D = P.map((p) => Math.hypot(p[0] - w.x, p[1] - w.y, p[2] - w.z)); let G = D.map((_, i) => Math.max(...[-2, -1, 0, 1, 2].map((k) => D[(i + k + n) % n]))); for (let k = 0; k < 6; k++) { const C = G; G = C.map((_, i) => 0.25 * C[(i + n - 1) % n] + 0.5 * C[i] + 0.25 * C[(i + 1) % n]); }
  P.forEach((p, i) => { const f = (Math.max(G[i], D[i]) + 0.062 * E.e) / D[i]; p[0] = w.x + (p[0] - w.x) * f; p[1] = w.y + (p[1] - w.y) * f; p[2] = w.z + (p[2] - w.z) * f; });
  return { P, N };
}
/** Repère de l'étiquette « SENSIBLE » (face vers l'avant du nuage), accrochée à l'avant du collier. */
export function etiquette(E: EtatNuage, V: Visage, bal = 0): M4 {
  const [p] = [collier(E, V).P[0]], q = new THREE.Quaternion().setFromEuler(new THREE.Euler(E.r[1] * 0.4, E.r[0], E.r[2] * 0.5 + bal, "YXZ")), f = new THREE.Vector3(0, 0, 0.05 * E.e).applyQuaternion(q);
  return new THREE.Matrix4().compose(new THREE.Vector3(p[0] + f.x, p[1] + f.y, p[2] + f.z), q, new THREE.Vector3(E.e, E.e, E.e));
}

/** Tuyau souple le long de points : rayon variable, section aplatie possible (`plat` = épaisseur / largeur, le long de `N`). Remplit `geo` et le renvoie. */
export function tuyau(P: V3[], r: number | number[], o: { seg?: number; ferme?: boolean; N?: V3[]; plat?: number } = {}, geo = new THREE.BufferGeometry()): THREE.BufferGeometry {
  const n = P.length, seg = o.seg ?? 8, R = (i: number) => (typeof r === "number" ? r : r[i]), pos = new Float32Array(n * (seg + 1) * 3), nor = new Float32Array(n * (seg + 1) * 3), idx: number[] = [];
  const A = P.map((p) => new THREE.Vector3(...p)), t = new THREE.Vector3(), u = new THREE.Vector3(0.13, 0.2, 1), w = new THREE.Vector3(), v = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    const a = o.ferme ? A[(i + n - 1) % n] : A[Math.max(0, i - 1)], b = o.ferme ? A[(i + 1) % n] : A[Math.min(n - 1, i + 1)]; t.subVectors(b, a).normalize();
    if (o.N) u.set(...o.N[i]); u.addScaledVector(t, -u.dot(t)); if (u.lengthSq() < 1e-8) u.set(0.3, 1, 0.2).addScaledVector(t, -t.dot(new THREE.Vector3(0.3, 1, 0.2))); u.normalize(); w.crossVectors(t, u);
    for (let k = 0; k <= seg; k++) { const f = (k / seg) * 2 * Math.PI, j = (i * (seg + 1) + k) * 3, c = Math.cos(f) * (o.plat ?? 1), s = Math.sin(f); v.copy(u).multiplyScalar(c).addScaledVector(w, s).multiplyScalar(R(i)); pos[j] = A[i].x + v.x; pos[j + 1] = A[i].y + v.y; pos[j + 2] = A[i].z + v.z; v.copy(u).multiplyScalar(Math.cos(f) / (o.plat ?? 1)).addScaledVector(w, s).normalize(); nor[j] = v.x; nor[j + 1] = v.y; nor[j + 2] = v.z; }
  }
  const m = o.ferme ? n : n - 1; for (let i = 0; i < m; i++) for (let k = 0; k < seg; k++) { const a = i * (seg + 1) + k, b = ((i + 1) % n) * (seg + 1) + k; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setAttribute("normal", new THREE.BufferAttribute(nor, 3)); geo.setIndex(idx); geo.computeBoundingSphere();
  return geo;
}
/** Surface entre deux courbes (l'intérieur de la bouche). uv : x le long, y de haut en bas. */
export function nappe(a: V3[], b: V3[], geo = new THREE.BufferGeometry()): THREE.BufferGeometry {
  const n = a.length, pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let i = 0; i < n; i++) { pos.push(...a[i], ...b[i]); uv.push(i / (n - 1), 1, i / (n - 1), 0); if (i) idx.push(2 * i - 2, 2 * i - 1, 2 * i, 2 * i - 1, 2 * i + 1, 2 * i); }
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals(); return geo;
}
/** Une goutte d'eau : ronde en bas, pointue en haut (le point d'accroche est l'origine, elle pend vers −y ; hauteur ≈ 1). */
export const GOUTTE = (() => { const pts: THREE.Vector2[] = []; for (let i = 0; i <= 26; i++) { const a = (i / 26) * Math.PI; pts.push(new THREE.Vector2(Math.max(0.0001, 0.62 * Math.sin(a) * Math.max(0, Math.cos(a / 2)) ** 0.75), (-Math.cos(a) - 1) / 2)); } return new THREE.LatheGeometry(pts, 32); })();

// ------------------------------------------------------------------ Couleurs
const melC = (a: string, b: string, k: number): string => { const A = parseInt(a.slice(1), 16), C = parseInt(b.slice(1), 16), f = (s: number) => Math.round(mel((A >> s) & 255, (C >> s) & 255, k)).toString(16).padStart(2, "0"); return `#${f(16)}${f(8)}${f(0)}`; };
const TROIS = (a: string, b: string, c: string) => (k: number) => (k < 1 ? melC(a, b, borne(k)) : melC(b, c, borne(k - 1)));
export const COUL = { clair: TROIS("#FFFFFF", "#C3C7D6", "#5B6B9E"), ombre: TROIS("#BFD0F2", "#868DA8", "#27335F"), joue: TROIS("#FF8FA6", "#E08CA0", "#A86A9A"), levre: TROIS("#FFC2CC", "#EFA3B2", "#B07FA8"), encre: "#33284A" };

/** La place que prend le nuage dans l'image (contrôle de cadrage) : le visage, le menton et son collier, puis tout le corps. */
export function boitesNuage(E: EtatNuage): Array<{ c: V3; h: V3 }> {
  boules(E); const M = repereNuage(E), lo = [9e9, 9e9, 9e9], hi = [-9e9, -9e9, -9e9], v = new THREE.Vector3(), ec = [E.et[0] * E.e, E.et[1] * E.e, E.et[2] * E.e];
  for (let i = 0; i < NB; i++) { v.set(B[i * 4], B[i * 4 + 1], B[i * 4 + 2]).applyMatrix4(M); [v.x, v.y, v.z].forEach((x, k) => { lo[k] = Math.min(lo[k], x - B[i * 4 + 3] * ec[k]); hi[k] = Math.max(hi[k], x + B[i * 4 + 3] * ec[k]); }); }
  const c = lo.map((x, k) => (x + hi[k]) / 2) as V3, h = lo.map((x, k) => (hi[k] - x) / 2) as V3;
  return [{ c: [c[0], c[1] + 0.05 * h[1], c[2] + 0.4 * h[2]], h: [0.62 * h[0], 0.55 * h[1], 0.4 * h[2]] }, { c: [c[0], c[1] - 0.8 * h[1], c[2]], h: [0.5 * h[0], 0.2 * h[1], 0.4 * h[2]] }, { c, h: [0.9 * h[0], h[1], 0.8 * h[2]] }];
}

// ------------------------------------------------------------------ Version « en boules » (croquis)
import { bx, sp, tube, type ListeO } from "../atelier/dessin";
export function nuageEnBoules(L: ListeO, E: EtatNuage): void {
  boules(E); const M = repereNuage(E), c = COUL.clair(E.teinte), V0 = Array.from(B);
  for (let i = 0; i < NB; i++) { const [x, y, z, r] = V0.slice(i * 4, i * 4 + 4); sp(L, [x, y, z], [2 * r, 2 * r, 2 * r], c, "sans", undefined, M); }
  const V = visage(E);
  for (const s of [-1, 1] as const) { const O = repereOeil(E, V, s); sp(L, [0, 0, 0], [2.1, 2.1 * Math.max(0.15, E.yeux), 1.9], "#33284A", "lum", undefined, O, 1); sp(L, [0, 0, 0.12], [1.85, 1.85 * Math.max(0.1, E.yeux), 1.9], "#FFFFFF", "lum", undefined, O, 0.95); sp(L, [0.3 * E.regard[0], 0.3 * E.regard[1], 0.62], [1.1, 0.9 * Math.max(0.1, E.yeux), 0.9], "#22305E", "lum", undefined, O, 1); const S = sourcil(E, V, s); for (let i = 1; i < S.length; i++) tube(L, S[i - 1], S[i], 0.05 * E.e, "#8A93B8"); }
  const b = bouche(E, V, 10); for (let i = 1; i < b.haut.length; i++) { tube(L, b.haut[i - 1], b.haut[i], 0.035 * E.e, "#33284A"); if (E.bouche.o > 0.03) tube(L, b.haut[i], b.bas[i], 0.05 * E.e, "#6A1E34"); if (E.bouche.lev > 0.05) tube(L, b.levre[i - 1], b.levre[i], 2 * b.ep[i] * E.e, "#F49AAE"); }
  for (const s of [-1, 1]) { const q = V.pt(s * 0.57, -0.16, 0.0); sp(L, q, [0.2 * E.e, 0.14 * E.e, 0.05 * E.e], "#FF9FB2", "sans"); }
  const k = collier(E, V, 24).P; for (let i = 0; i < k.length; i++) tube(L, k[i], k[(i + 1) % k.length], 0.07 * E.e, "#E8202E");
  void bx; void alea;
}

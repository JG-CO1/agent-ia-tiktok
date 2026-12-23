/**
 * Patate — gros chat roux tigré, cravate bleue à pois un peu trop longue. Un vrai squelette : bassin, poitrail, quatre pattes à deux os (genou en avant,
 * coude en arrière), tête, queue annelée de quatorze anneaux, cravate en chaîne pesante. Une POSE est une liste de points : toutes les poses se mélangent
 * (`mixC`). Marche de chat à quatre temps, chaque patte posée reste fixe au sol (`marcheChat`). Repère local : +z devant, +x sa gauche ; pieds à y = 0. PUR.
 */
import * as THREE from "three";
import { PI, borne, k01, lisse, mel, pt, tr, type M4, type V3 } from "../fleurs/poses";
import { bx, cy, pq, sp, type Fam, type ListeO } from "../atelier/dessin";
import { melAngle, parcouru, type P2, type Trajet } from "../physique/mouvement";
import { nuance } from "../atelier/decors";
import { texYeuxChat } from "./toile";

export type Queue = { /** tangage au départ : 0 = à l'horizontale vers l'arrière, + = levée */ a0: number; /** courbure par anneau, puis courbure de la pointe */ da: number; b: number; /** lacet au départ et par anneau (queue enroulée) */ y0: number; dy: number; /** ampleur de l'ondulation */ A: number };
export type PoseC = { B: V3; C: V3; /** avant gauche, avant droite, arrière gauche, arrière droite (dessous de la patte) */ g: [V3, V3, V3, V3]; tete: V3; rt: V3; /** nœud de cravate */ K: V3; q: Queue; /** épaisseur des cuisses (1 debout … 1,5 assis) */ cu: number };
export type VieC = { /** paupière 0 (grand ouvert) … 1 (fermé) */ paup?: number; /** pupille 0 (fente) … 1 (ronde, énorme) */ pup?: number; reg?: [number, number]; /** paupière penchée : −1 triste … 1 sévère */ sour?: number; /** oreilles couchées 0..1, tournées */ or?: number; orY?: number; bouche?: number; humide?: boolean; /** la cravate se reflète dans ses yeux */ reflet?: boolean; cravate?: boolean; /** balancement de la cravate (avant, côté) */ bal?: [number, number]; /** phase de la queue */ ph?: number; /** nœud déjà serré 0..1 */ noeud?: number; tel?: string; sol?: number; c?: string };

export const ROUX = "#F08A2E", TIGRE = "#A8481A", CREME = "#FFF0DA", BLEU = "#2459D6", FUR: Fam = "herbe";
const c3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
export const mixC = (a: PoseC, b: PoseC, k0: number): PoseC => {
  const k = borne(k0);
  if (k < 0.001) return a;
  if (k > 0.999) return b;
  return { B: c3(a.B, b.B, k), C: c3(a.C, b.C, k), g: a.g.map((p, i) => c3(p, b.g[i], k)) as PoseC["g"], tete: c3(a.tete, b.tete, k), rt: c3(a.rt, b.rt, k), K: c3(a.K, b.K, k), cu: mel(a.cu, b.cu, k), q: { a0: mel(a.q.a0, b.q.a0, k), da: mel(a.q.da, b.q.da, k), b: mel(a.q.b, b.q.b, k), y0: mel(a.q.y0, b.q.y0, k), dy: mel(a.q.dy, b.q.dy, k), A: mel(a.q.A, b.q.A, k) } };
};

// ------------------------------------------------------------------ Poses
export const QUATRE: PoseC = { B: [0, 0.63, -0.42], C: [0, 0.65, 0.34], g: [[0.17, 0, 0.42], [-0.17, 0, 0.42], [0.2, 0, -0.48], [-0.2, 0, -0.48]], tete: [0, 1.03, 0.7], rt: [0, 0, 0], K: [0, 0.655, 0.68], q: { a0: 1.15, da: 0.03, b: -0.3, y0: 0, dy: 0, A: 0.1 }, cu: 1 };
export const ASSIS: PoseC = { B: [0, 0.33, -0.24], C: [0, 0.76, 0.08], g: [[0.13, 0, 0.3], [-0.13, 0, 0.3], [0.33, 0, 0.2], [-0.33, 0, 0.2]], tete: [0, 1.2, 0.2], rt: [0, 0, 0], K: [0, 0.83, 0.42], q: { a0: -0.5, da: 0.02, b: 0.16, y0: 0.7, dy: 0.17, A: 0.1 }, cu: 1.5 };
export const DRESSE: PoseC = { B: [0, 0.53, -0.08], C: [0, 1.04, 0.02], g: [[0.24, 0.78, 0.36], [-0.24, 0.78, 0.36], [0.2, 0, 0.08], [-0.2, 0, 0.08]], tete: [0, 1.48, 0.12], rt: [0, 0, 0], K: [0, 1.11, 0.37], q: { a0: -0.95, da: 0.1, b: 0.12, y0: 0.25, dy: 0.03, A: 0.1 }, cu: 1.25 };
/** En sphinx, pattes devant. */
export const SPHINX: PoseC = { B: [0, 0.29, -0.36], C: [0, 0.3, 0.22], g: [[0.17, 0, 0.62], [-0.17, 0, 0.62], [0.34, 0, 0.02], [-0.34, 0, 0.02]], tete: [0, 0.72, 0.52], rt: [0, 0, 0], K: [0, 0.4, 0.6], q: { a0: -0.4, da: 0.02, b: 0.1, y0: 0.9, dy: 0.16, A: 0.06 }, cu: 1.35 };
/** Il dort, la tête posée sur les pattes. */
export const DORT: PoseC = { ...SPHINX, C: [0, 0.28, 0.22], tete: [0.03, 0.36, 0.66], rt: [0.25, 0.12, 0.16], K: [0, 0.3, 0.55] };
/** Roulé en boule, tête et queue du côté de sa droite. */
export const BOULE: PoseC = { B: [0.05, 0.3, -0.34], C: [-0.08, 0.3, 0.16], g: [[0.1, 0, 0.44], [-0.24, 0, 0.36], [0.3, 0, -0.06], [-0.3, 0, -0.1]], tete: [-0.2, 0.36, 0.44], rt: [-0.95, 0.1, 0.12], K: [-0.1, 0.3, 0.5], q: { a0: -0.4, da: 0.03, b: 0, y0: -1.0, dy: -0.19, A: 0.03 }, cu: 1.45 };
/** Pattes avant posées sur des points du repère local (nœud, bouton, pion…). */
export const avec = (p: PoseC, o: { g?: V3; d?: V3; tete?: V3; rt?: V3; C?: V3; K?: V3; q?: Partial<Queue>; B?: V3 }): PoseC => ({ ...p, B: o.B ?? p.B, C: o.C ?? p.C, K: o.K ?? p.K, g: [o.g ?? p.g[0], o.d ?? p.g[1], p.g[2], p.g[3]], tete: o.tete ?? p.tete, rt: o.rt ?? p.rt, q: { ...p.q, ...(o.q ?? {}) } });
/** Respiration. */
export const souffleC = (p: PoseC, T: number, a = 1): PoseC => { const s = Math.sin(T * 1.9) * 0.008 * a; return { ...p, C: [p.C[0], p.C[1] + s, p.C[2]], tete: [p.tete[0], p.tete[1] + 1.4 * s, p.tete[2]], K: [p.K[0], p.K[1] + s, p.K[2]] }; };
/** Lacet et tangage de la tête pour regarder un point du monde. */
export function versC(p: V3, ry: number, e: number, pose: PoseC, cible: V3, maxY = 1.05): V3 {
  const h = pt(tr(null, p, [0, ry, 0], e), pose.tete), dx = cible[0] - h[0], dz = cible[2] - h[2], a = Math.atan2(dx, dz) - ry;
  return [borne(Math.atan2(Math.sin(a), Math.cos(a)), -maxY, maxY), borne(-Math.atan2(cible[1] - h[1], Math.max(0.3, Math.hypot(dx, dz))), -0.7, 0.7), 0];
}
/** Point du repère du chat vers le monde. */
export const monde = (p: V3, ry: number, e: number, v: V3): V3 => pt(tr(null, p, [0, ry, 0], e), v);
export const localC = (p: V3, ry: number, e: number, v: V3): V3 => pt(tr(null, p, [0, ry, 0], e).invert(), v);

// ------------------------------------------------------------------ La marche
function sur(j: Trajet, s: number): P2 {
  const q = j.pts, c = j.cum, n = q.length - 1;
  if (s <= 0) { const l = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]) || 1; return [q[0][0] + ((q[1][0] - q[0][0]) / l) * s, q[0][1] + ((q[1][1] - q[0][1]) / l) * s]; }
  if (s >= j.l) { const l = Math.hypot(q[n][0] - q[n - 1][0], q[n][1] - q[n - 1][1]) || 1, u = s - j.l; return [q[n][0] + ((q[n][0] - q[n - 1][0]) / l) * u, q[n][1] + ((q[n][1] - q[n - 1][1]) / l) * u]; }
  let i = 1; while (i < n && c[i] < s) i++;
  const k = (s - c[i - 1]) / Math.max(1e-6, c[i] - c[i - 1]);
  return [mel(q[i - 1][0], q[i][0], k), mel(q[i - 1][1], q[i][1], k)];
}
const capS = (j: Trajet, s: number, d = 0.3): number => { const a = sur(j, s - d), b = sur(j, s + d); return Math.atan2(b[0] - a[0], b[1] - a[1]); };
export const FOULEE = 1.02, APPUI = 0.66, PHASES = [0.25, 0.75, 0, 0.5];
export type MarcheC = { p: V3; ry: number; pose: PoseC; v: number; s: number };
/** Marche à quatre temps sur un trajet : chaque patte reste plantée pendant son appui. `sol(x, z)` = hauteur du terrain. */
export function marcheChat(j: Trajet, T: number, e: number, sol: (x: number, z: number) => number = () => 0): MarcheC {
  const s = parcouru(j, T), v = (parcouru(j, T + 1 / 60) - parcouru(j, T - 1 / 60)) * 30, [x, z] = sur(j, s);
  let ry = capS(j, s);
  if (j.ryFin !== undefined) ry = melAngle(ry, j.ryFin, k01(T, j.t1 - 0.4, j.t1 + 0.25));
  const cR = Math.cos(ry), sR = Math.sin(ry), av = 0.42 * e, ar = -0.48 * e, L = FOULEE * e;
  const y = (sol(x + sR * av, z + cR * av) + sol(x + sR * ar, z + cR * ar)) / 2, inc = (sol(x + sR * av, z + cR * av) - sol(x + sR * ar, z + cR * ar)) / e;
  const p: V3 = [x, y, z], R = tr(null, p, [0, ry, 0], e).invert(), repos = Math.max(1 - k01(T, j.t0 - 0.05, j.t0 + 0.12), k01(T, j.t1 - 0.12, j.t1 + 0.2));
  const g = [0, 1, 2, 3].map((i): V3 => {
    const dz = i < 2 ? av : ar, dx = (i % 2 ? -1 : 1) * (i < 2 ? 0.13 : 0.16) * e, cyc = s / L + PHASES[i], n = Math.floor(cyc), u = cyc - n;
    const pl = (m: number) => borne((m - PHASES[i] + APPUI / 2) * L, 0, j.l), a = pl(n), b = pl(n + 1), w = u < APPUI ? 0 : (u - APPUI) / (1 - APPUI);
    const sf = mel(a, b, lisse(w)) + dz, q = sur(j, sf), c = capS(j, sf, 0.2), X = q[0] + Math.cos(c) * dx, Z = q[1] - Math.sin(c) * dx;
    const h = Math.sin(PI * w) * (b - a > 0.02 ? 0.13 : 0) * e, W = pt(R, [X, sol(X, Z) + h, Z]), r0 = QUATRE.g[i], rw: V3 = pt(R, (() => { const m = pt(tr(null, p, [0, ry, 0], e), r0); return [m[0], sol(m[0], m[2]), m[2]] as V3; })());
    return c3(W, rw, repos);
  }) as PoseC["g"];
  const ph = (s / L) * 2 * PI, m = borne(v / 0.8) * (1 - repos), dy = 0.018 * Math.sin(2 * ph) * m, rou = 0.03 * Math.sin(ph) * m, dl = capS(j, s + 0.5 * e) - ry, lac = borne(Math.atan2(Math.sin(dl), Math.cos(dl)), -0.6, 0.6);
  const pose: PoseC = { ...QUATRE, B: [rou, QUATRE.B[1] - dy - inc / 2, QUATRE.B[2]], C: [-rou, QUATRE.C[1] + dy + inc / 2, QUATRE.C[2]], g, tete: [-rou * 0.5 + 0.12 * lac, QUATRE.tete[1] + 0.6 * dy + inc / 2, QUATRE.tete[2]], rt: [0.7 * lac, 0.03 * Math.sin(2 * ph + 0.6) * m, 0], K: [-rou, QUATRE.K[1] + dy + inc / 2, QUATRE.K[2]], q: { ...QUATRE.q, A: 0.1 + 0.08 * m } };
  return { p, ry, pose, v, s };
}
/** Instants où une patte se pose (sons, empreintes). */
export function posesChat(j: Trajet, e: number): Array<{ T: number; i: number }> {
  const r: Array<{ T: number; i: number }> = [], L = FOULEE * e, av = [0, 0, 0, 0].map((_, i) => Math.floor(PHASES[i]));
  for (let T = j.t0; T <= j.t1; T += 1 / 60) { const s = parcouru(j, T); for (let i = 0; i < 4; i++) { const n = Math.floor(s / L + PHASES[i]); if (n > av[i]) { av[i] = n; r.push({ T, i }); } } }
  return r;
}
/** Empreintes laissées jusqu'à T : position, cap. */
export function empreintes(j: Trajet, T: number, e: number): Array<{ p: P2; ry: number }> {
  const r: Array<{ p: P2; ry: number }> = [], L = FOULEE * e, s = parcouru(j, T);
  for (let i = 0; i < 4; i++) for (let n = 0; ; n++) { const a = (n - PHASES[i] + APPUI / 2) * L; if (a > j.l || (n - PHASES[i]) * L > s - 0.2) break; if (a < 0) continue; const sf = a + (i < 2 ? 0.42 : -0.48) * e, q = sur(j, sf), c = capS(j, sf, 0.2), dx = (i % 2 ? -1 : 1) * 0.14 * e; r.push({ p: [q[0] + Math.cos(c) * dx, q[1] - Math.sin(c) * dx], ry: c }); }
  return r;
}

// ------------------------------------------------------------------ Dessin
const Va = new THREE.Vector3(), Vb = new THREE.Vector3(), Vc = new THREE.Vector3(), Vh = new THREE.Vector3();
/** Bloc tendu de `a` à `b` (axe y), largeur `w` (vers `hint`), épaisseur `d`. */
export function os(L: ListeO, M: M4 | null, a: V3, b: V3, w: number, d: number, c: string, k: Fam = FUR, ov = 0, hint: V3 = [1, 0, 0], rond = false): void {
  Vb.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const l = Vb.length(); if (l < 1e-4) return; Vb.divideScalar(l);
  Vh.set(hint[0], hint[1], hint[2]); Va.copy(Vh).addScaledVector(Vb, -Vh.dot(Vb)); if (Va.lengthSq() < 1e-4) Va.set(0, 0, 1).addScaledVector(Vb, -Vb.z); Va.normalize(); Vc.crossVectors(Va, Vb);
  const m = new THREE.Matrix4().makeBasis(Va.multiplyScalar(w), Vb.multiplyScalar(l + ov), Vc.multiplyScalar(d)).setPosition((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  if (M) m.premultiply(M);
  (rond ? L.c : L.b).push({ m, c, k, nom: false });
}
/** Articulation d'un membre à deux os : le genou part vers `h`. */
function pli(a: V3, b: V3, l1: number, l2: number, h: V3): V3 {
  Va.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const l = Math.max(0.05, Va.length()); Va.divideScalar(Va.length() || 1);
  const x = l >= l1 + l2 ? (l * l1) / (l1 + l2) : (l1 * l1 - l2 * l2 + l * l) / (2 * l), r = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  Vh.set(h[0], h[1], h[2]).addScaledVector(Va, -(h[0] * Va.x + h[1] * Va.y + h[2] * Va.z)).normalize();
  return [a[0] + Va.x * x + Vh.x * r, a[1] + Va.y * x + Vh.y * r, a[2] + Va.z * x + Vh.z * r];
}
/** Repère de tronc : z le long de B → C, y vers le dos. */
function tronc(B: V3, C: V3): { M: M4; l: number } {
  Vc.set(C[0] - B[0], C[1] - B[1], C[2] - B[2]); const l = Vc.length(); Vc.normalize(); Va.set(1, 0, 0).addScaledVector(Vc, -Vc.x).normalize(); Vb.crossVectors(Vc, Va);
  return { M: new THREE.Matrix4().makeBasis(Va, Vb, Vc).setPosition((B[0] + C[0]) / 2, (B[1] + C[1]) / 2, (B[2] + C[2]) / 2), l };
}
/** Cravate bleue à pois : nœud en `K`, chaîne qui pend (balancée), pointe ; `sol` = hauteur où elle traîne ; `M` = repère. `l` = longueur. */
export function cravate(L: ListeO, M: M4 | null, K: V3, o: { bal?: [number, number]; l?: number; e?: number; sol?: number; T?: number; plaque?: number; avant?: boolean } = {}): V3[] {
  const e = o.e ?? 1, n = 5, l = ((o.l ?? 0.74) * e) / n, W = [0.115, 0.15, 0.185, 0.215, 0.235].map((x) => x * e), [bz, bxx] = o.bal ?? [0, 0], P: V3[] = [[K[0], K[1] - 0.04 * e, K[2] + 0.02 * e]];
  for (let i = 0; i < n; i++) { const a = P[i], k = (i + 1) / n, az = bz * k + (o.plaque ?? 0), ax = bxx * k; let q: V3 = [a[0] + Math.sin(ax) * l, a[1] - Math.cos(az) * Math.cos(ax) * l, a[2] + Math.sin(az) * l]; if (o.sol !== undefined && q[1] < o.sol + 0.03) q = [q[0], o.sol + 0.03, q[2] + (o.avant ? 1 : -1) * Math.sqrt(Math.max(0, l * l - (a[1] - o.sol - 0.03) ** 2)) * 0.9]; P.push(q); }
  const pois = (R: M4, w: number, h: number, g: number, z: number) => { const nx = w > 0.17 * e ? 3 : 2; for (let y = 0; y < 2; y++) for (let x = 0; x < nx - (y % 2 && nx > 2 ? 1 : 0); x++) { const u = nx - (y % 2 && nx > 2 ? 1 : 0); sp(L, [((x - (u - 1) / 2) * w * 0.86) / nx + (nx === 2 ? (y + g) % 2 ? 0.018 : -0.018 : 0) * e, (y ? 0.25 : -0.25) * h, z], [0.04 * e, 0.04 * e, 0.016 * e], "#FFFFFF", "mat", undefined, R); } };
  for (let i = 0; i < n; i++) {
    const a = P[i], b = P[i + 1];
    os(L, M, a, b, W[i], 0.036 * e, BLEU, "tissu", 0.012 * e);
    const S = liste1(a, b); pois(M ? S.premultiply(M) : S, W[i], l, i, 0.019 * e);
    pois(M ? tr(null, [0, 0, 0]).multiply(liste1(a, b)).premultiply(M) : liste1(a, b), W[i], l, i, -0.019 * e);
  }
  // la pointe : un carré sur l'angle, coupé par la dernière bande
  const a = P[n - 1], b = P[n], S = liste1(a, b), R = M ? S.premultiply(M) : S, w = W[n - 1];
  bx(L, [0, -l / 2, 0], [w / Math.SQRT2, w / Math.SQRT2, 0.034 * e], BLEU, "tissu", [0, 0, PI / 4], R, undefined, false);
  for (const s of [-1, 1]) { sp(L, [0, -l / 2 - 0.055 * e, s * 0.018 * e], [0.04 * e, 0.04 * e, 0.016 * e], "#FFFFFF", "mat", undefined, R); }
  // le nœud
  bx(L, [K[0], K[1], K[2] + 0.025 * e], [0.17 * e, 0.13 * e, 0.11 * e], nuance(BLEU, 1.12), "tissu", [0.12, 0, 0], M, undefined, false);
  bx(L, [K[0], K[1] - 0.075 * e, K[2] + 0.025 * e], [0.115 * e, 0.07 * e, 0.09 * e], nuance(BLEU, 0.92), "tissu", [0.12, 0, 0], M, undefined, false);
  for (const [x, y] of [[-0.045, 0.025], [0.045, 0.025], [0, -0.03]]) sp(L, [K[0] + x * e, K[1] + y * e, K[2] + 0.082 * e], [0.038 * e, 0.038 * e, 0.016 * e], "#FFFFFF", "mat", undefined, M);
  return P;
}
/** Repère centré entre a et b, y vers `a` (le haut), z devant. */
function liste1(a: V3, b: V3): M4 {
  const Y = new THREE.Vector3(a[0] - b[0], a[1] - b[1], a[2] - b[2]).normalize(), X = new THREE.Vector3(1, 0, 0).addScaledVector(Y, -Y.x).normalize(), Z = new THREE.Vector3().crossVectors(X, Y);
  return new THREE.Matrix4().makeBasis(X, Y, Z).setPosition((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
}

const quant = (x: number, n: number) => Math.round(x * n) / n;
/** Le chat entier. `e` = échelle, `bebe` = grosse tête, gros yeux. */
export function chat(L: ListeO, p: V3, ry: number, e: number, q: PoseC, v: VieC = {}, T = 0, bebe = false): void {
  const M = tr(null, p, [0, ry, 0], e), c = v.c ?? ROUX, f = TIGRE, clair = nuance(c, 1.1), B3 = (N: M4, P: V3, s: V3, k = c, r?: V3, fam: Fam = FUR) => bx(L, P, s, k, fam, r, N, undefined, false);
  // ---- tronc : hanches, ventre, poitrail d'une seule coque
  const { M: D0, l } = tronc(q.B, q.C), D = D0.premultiply(M), h = l / 2;
  B3(D, [0, 0, -h], [0.56, 0.54, 0.5]); B3(D, [0, -0.02, 0], [0.62, 0.58, l + 0.1]); B3(D, [0, 0.01, h], [0.54, 0.54, 0.44]);
  B3(D, [0, -0.2, 0.02], [0.44, 0.24, l + 0.34], CREME); B3(D, [0, -0.1, h + 0.1], [0.4, 0.4, 0.34], CREME); // ventre et plastron
  for (let i = 0; i < 6; i++) { const z = -h - 0.16 + (i * (l + 0.3)) / 5, lg = i === 0 || i === 5 ? 0.575 : 0.635; B3(D, [0, 0.17 - (i % 2) * 0.03, z], [lg, 0.26 + (i % 2) * 0.06, 0.066], f); }
  B3(D, [0, 0.275, -0.02], [0.11, 0.05, l + 0.4], f); // ligne du dos
  // ---- pattes
  const pat = (i: number) => {
    const av = i < 2, s = i % 2 ? -1 : 1, F = q.g[i], leve = lisse((F[1] - 0.16) / 0.22);
    const a = pt(D0invPt(D, M), av ? [s * 0.2, -0.1, h - 0.02] : [s * (0.2 + 0.05 * (q.cu - 1)), -0.12, -h + 0.02]);
    const P0: V3 = [F[0], F[1] + 0.085 * (1 - leve), F[2]], g = pli(a, P0, 0.29, av ? 0.3 : 0.29, av ? [s * 0.25, -0.3 - 0.5 * leve, -1] : [s * 0.12, 0.35, 1]);
    const lc = av ? 0.2 : 0.24 * q.cu, ec = av ? 0.23 : 0.31 * q.cu;
    os(L, M, a, g, lc, ec, c, FUR, 0.16); if (!av) os(L, M, c3(a, g, 0.42), c3(a, g, 0.62), lc + 0.012, ec + 0.012, f, FUR);
    os(L, M, g, P0, 0.165, 0.175, c, FUR, 0.1); for (const u of [0.22, 0.5]) os(L, M, c3(g, P0, u), c3(g, P0, u + 0.14), 0.178, 0.188, f, FUR);
    // le chausson crème : à plat au sol, dans l'axe de l'avant-bras quand la patte est levée
    Vb.set(P0[0] - g[0], P0[1] - g[1], P0[2] - g[2]).normalize(); const fx = Vb.x * leve, fy = Vb.y * leve, fz = mel(1, Vb.z, leve), n = Math.hypot(fx, fy, fz) || 1;
    const N = tr(M, P0, [Math.asin(borne(-fy / n, -1, 1)), Math.atan2(fx, fz || 1e-6), 0], 1, "YXZ");
    B3(N, [0, -0.012, 0.05], [0.2, 0.145, 0.28], CREME); for (const x of [-0.033, 0.033]) B3(N, [x, 0.0, 0.192], [0.012, 0.1, 0.012], "#C8A078", undefined, "mat");
    if (leve > 0.6) for (const [x, z, r] of [[0, 0.0, 0.075], [-0.055, 0.1, 0.038], [0, 0.12, 0.038], [0.055, 0.1, 0.038]]) sp(L, [x, -0.084, z], [r * 1.2, 0.02, r * 1.2], "#F0988E", "mat", undefined, N); // coussinets
  };
  for (let i = 0; i < 4; i++) pat(i);
  // ---- queue annelée
  {
    const n = 14, lg = 0.098, th = (i: number) => 0.175 - 0.045 * (i / n); let P0 = pt(D0invPt(D, M), [0, 0.12, -h - 0.2]), a = q.q.a0, y = q.q.y0;
    const mn = 0.075 + (v.sol ?? 0);
    for (let i = 0; i < n; i++) {
      const w = q.q.A * Math.sin((v.ph ?? T * 2.4) - i * 0.55) * (i / n) * 2.2, Y = y + w, A = i > n * 0.66 ? a + q.q.b * (i - n * 0.66) : a; a += q.q.da; y += q.q.dy;
      const b: V3 = [P0[0] + Math.cos(A) * Math.sin(Y) * lg, Math.max(mn, P0[1] + Math.sin(A) * lg), P0[2] - Math.cos(A) * Math.cos(Y) * lg];
      os(L, M, P0, b, th(i), th(i), i === n - 1 ? CREME : i % 3 === 1 ? f : c, FUR, 0.075); P0 = b;
    }
  }
  // ---- cravate
  if (v.cravate !== false) {
    const N0: V3 = [mel(q.C[0], q.tete[0], 0.5), q.K[1] + 0.02, mel(q.K[2], q.C[2], 0.52)], pen = Math.atan2(q.tete[2] - q.C[2], q.tete[1] - q.C[1]);
    B3(tr(M, N0, [pen * 0.55, 0, 0]), [0, 0, 0], [0.5, 0.1, Math.max(0.3, (q.K[2] - N0[2]) * 2 + 0.06)], BLEU, undefined, "tissu");
    cravate(L, M, q.K, { bal: v.bal ?? [0.03 * Math.sin(T * 2.1), 0.03 * Math.sin(T * 1.4)], sol: v.sol ?? 0, e: bebe ? 0.8 : 1 });
  }
  // ---- tête
  const et = bebe ? 1.34 : 1, H = tr(M, [q.tete[0], q.tete[1] + (bebe ? 0.08 : 0), q.tete[2]], [q.rt[1], q.rt[0], q.rt[2]], et, "YXZ");
  os(L, M, [q.C[0], q.C[1] + 0.1, q.C[2] + 0.04], [q.tete[0], q.tete[1] - 0.1, q.tete[2] - 0.06], 0.44, 0.4, c, FUR, 0.05); // cou
  B3(H, [0, 0.02, 0], [0.8, 0.6, 0.58]); B3(H, [0, -0.13, 0.0], [0.9, 0.32, 0.5]);
  for (const s of [-1, 1]) { B3(H, [s * 0.44, -0.16, 0.02], [0.13, 0.2, 0.34], clair, [0, 0, s * 0.35]); for (const y of [0.0, -0.13]) B3(H, [s * 0.452, y - 0.02, -0.02], [0.03, 0.05, 0.4], f, [0, 0, s * 0.1]); }
  for (const x of [-0.16, 0, 0.16]) B3(H, [x, 0.315, -0.02], [x ? 0.07 : 0.09, 0.03, 0.44 - Math.abs(x)], f);
  B3(H, [0, 0.0, -0.285], [0.12, 0.5, 0.03], f); for (const s of [-1, 1]) B3(H, [s * 0.2, 0.08, -0.285], [0.07, 0.34, 0.03], f, [0, 0, s * 0.25]);
  for (const s of [-1, 1]) { // oreilles : losanges enfoncés dans le crâne
    const co = v.or ?? 0, N = tr(H, [s * 0.255, 0.27, -0.03], [-0.55 * co, s * (0.25 + 0.5 * co) + (v.orY ?? 0), -s * (0.16 + 0.75 * co)], [1, 1.22, 1], "YXZ");
    B3(N, [0, 0, 0], [0.29, 0.29, 0.1], c, [0, 0, PI / 4]); B3(N, [0, 0.005, 0.04], [0.19, 0.19, 0.045], "#F0A79C", [0, 0, PI / 4], "tissu"); B3(N, [0, 0.155, -0.005], [0.075, 0.075, 0.103], f, [0, 0, PI / 4]);
  }
  pq(L, [0, 0.03, 0.2925], [0.78, 0.58], texYeuxChat({ paup: quant(v.paup ?? 0.3, 10), pup: quant(v.pup ?? 0.35, 6), rx: quant(v.reg?.[0] ?? 0, 5), ry: quant(v.reg?.[1] ?? 0, 5), sour: quant(v.sour ?? 0.15, 4), humide: !!v.humide, reflet: !!v.reflet }), { M: H, rug: 0.4, alpha: true });
  const mo = v.bouche ?? 0;
  for (const s of [-1, 1]) { sp(L, [s * 0.092, -0.155, 0.31], [0.23, 0.17, 0.2], CREME, FUR, undefined, H); for (let i = 0; i < 3; i++) { const y = -0.13 - i * 0.032, a: V3 = [s * 0.16, y, 0.385], m: V3 = [s * 0.4, y + 0.03 - i * 0.035, 0.38], b: V3 = [s * 0.66, y + 0.0 - i * 0.055, 0.32]; os(L, H, a, m, 0.0125, 0.0125, "#FFFFFF", "sans"); os(L, H, m, b, 0.009, 0.009, "#FFFFFF", "sans"); } }
  B3(H, [0, -0.245 - 0.05 * mo, 0.27], [0.22, 0.1, 0.15], CREME); // menton
  if (mo > 0.04) B3(H, [0, -0.215 - 0.025 * mo, 0.325], [0.13, 0.03 + 0.09 * mo, 0.06], "#6A1822", undefined, "mat");
  B3(H, [0, -0.0, 0.31], [0.13, 0.2, 0.07], clair); // arête du nez
  sp(L, [0, -0.092, 0.395], [0.105, 0.075, 0.07], "#E86A78", "lisse", undefined, H); B3(H, [0, -0.15, 0.402], [0.014, 0.07, 0.02], "#7A3A2A", undefined, "mat");
}
const D0invPt = (D: M4, M: M4): M4 => D.clone().premultiply(M.clone().invert());

/**
 * BISCOTTE — vieux chien couleur pain grillé, museau blanc, une oreille qui tombe, collier rouge où pend un petit sablier. Un vrai squelette de quadrupède :
 * bassin, poitrail, quatre pattes à deux os (coude en arrière, genou en avant), cou, tête, queue de sept anneaux. Une POSE est une liste de points : toutes
 * se mélangent (`mixD`). Marche en diagonale (avant gauche avec arrière droite), chaque patte posée reste fixe au sol pendant l'appui (`marcheChien`).
 * JAMAIS de bouche humaine ni de dents : la mâchoire s'entrouvre à peine, c'est le collier qui parle. Repère local : +z devant, +x sa gauche, pieds à y = 0. PUR.
 */
import * as THREE from "three";
import { PI, borne, k01, lisse, mel, pt, tr, type M4, type V3 } from "../fleurs/poses";
import { bx, cy, sp, type Fam, type ListeO } from "../atelier/dessin";
import { nuance } from "../atelier/decors";
import { melAngle, parcouru, type P2, type Trajet } from "../physique/mouvement";
import { sablier } from "./objets";

export type QueueD = { /** tangage au départ : 0 = à l'horizontale vers l'arrière, + = levée */ a0: number; da: number; /** lacet au départ, par anneau */ y0: number; dy: number; /** ampleur du battement */ A: number };
export type PoseD = { B: V3; C: V3; /** dessous des pattes : avant gauche, avant droite, arrière gauche, arrière droite */ g: [V3, V3, V3, V3]; tete: V3; /** lacet, tangage (+ vers le bas), roulis */ rt: V3; /** épaisseur des cuisses */ cu: number; /** épaules haussées (gauche, droite) */ ep: [number, number]; q: QueueD };
export type VieD = {
  /** paupière 0 (grand ouvert) … 1 (fermée) */ paup?: number; /** sourcils : −1 triste … 1 décidé */ sour?: number; reg?: [number, number]; /** joue qui remonte (content) */ joie?: number;
  /** oreilles : −1 couchées, 0 repos, 1 dressées */ or?: number; /** balancement des oreilles */ bat?: number; /** gueule entrouverte 0..1 */ mus?: number; langue?: boolean; /** phase de la queue */ ph?: number;
  /** collier : lumière, niveau du sable, demi-tour, balancement [avant, côté] */ lueur?: number; niv?: number; ang?: number; bal?: [number, number]; sansSablier?: boolean; humide?: boolean; T?: number;
};
export const GRILLE = "#C98A48", CROUTE = "#A5652C", MIE = "#F3DDB4", BLANC = "#FFF7EA", FUR: Fam = "herbe";
const c3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
export const mixD = (a: PoseD, b: PoseD, k0: number): PoseD => {
  const k = borne(k0);
  if (k < 0.001) return a;
  if (k > 0.999) return b;
  return { B: c3(a.B, b.B, k), C: c3(a.C, b.C, k), g: a.g.map((p, i) => c3(p, b.g[i], k)) as PoseD["g"], tete: c3(a.tete, b.tete, k), rt: c3(a.rt, b.rt, k), cu: mel(a.cu, b.cu, k), ep: [mel(a.ep[0], b.ep[0], k), mel(a.ep[1], b.ep[1], k)], q: { a0: mel(a.q.a0, b.q.a0, k), da: mel(a.q.da, b.q.da, k), y0: mel(a.q.y0, b.q.y0, k), dy: mel(a.q.dy, b.q.dy, k), A: mel(a.q.A, b.q.A, k) } };
};

// ------------------------------------------------------------------ Poses
export const QUATRE: PoseD = { B: [0, 0.8, -0.5], C: [0, 0.84, 0.36], g: [[0.2, 0, 0.42], [-0.2, 0, 0.42], [0.22, 0, -0.58], [-0.22, 0, -0.58]], tete: [0, 1.38, 0.74], rt: [0, 0, 0], cu: 1, ep: [0, 0], q: { a0: 0.5, da: 0.14, y0: 0, dy: 0, A: 0.1 } };
export const ASSIS: PoseD = { B: [0, 0.38, -0.34], C: [0, 0.94, 0.08], g: [[0.17, 0, 0.36], [-0.17, 0, 0.36], [0.4, 0, 0.18], [-0.4, 0, 0.18]], tete: [0, 1.58, 0.3], rt: [0, 0, 0], cu: 1.5, ep: [0, 0], q: { a0: -0.28, da: 0.05, y0: 0.5, dy: 0.16, A: 0.08 } };
/** Couché en sphinx. */
export const COUCHE: PoseD = { B: [0, 0.33, -0.48], C: [0, 0.36, 0.26], g: [[0.2, 0, 0.82], [-0.2, 0, 0.82], [0.42, 0, 0.0], [-0.42, 0, 0.0]], tete: [0, 0.92, 0.6], rt: [0, 0, 0], cu: 1.4, ep: [0, 0], q: { a0: -0.24, da: 0.02, y0: 0.6, dy: 0.17, A: 0.05 } };
/** Menton posé sur les pattes. */
export const DORT: PoseD = { ...COUCHE, C: [0, 0.34, 0.26], tete: [0.02, 0.38, 0.84], rt: [0.12, 0.02, 0.05] };
export const avec = (p: PoseD, o: { g?: V3; d?: V3; tete?: V3; rt?: V3; C?: V3; B?: V3; ep?: [number, number]; q?: Partial<QueueD> }): PoseD => ({ ...p, B: o.B ?? p.B, C: o.C ?? p.C, g: [o.g ?? p.g[0], o.d ?? p.g[1], p.g[2], p.g[3]], tete: o.tete ?? p.tete, rt: o.rt ?? p.rt, ep: o.ep ?? p.ep, q: { ...p.q, ...(o.q ?? {}) } });
/** Décale la tête (points du repère local). */
export const bouge = (p: PoseD, dt: V3, drt: V3 = [0, 0, 0]): PoseD => ({ ...p, tete: [p.tete[0] + dt[0], p.tete[1] + dt[1], p.tete[2] + dt[2]], rt: [p.rt[0] + drt[0], p.rt[1] + drt[1], p.rt[2] + drt[2]] });
/** Respiration : flancs et tête (vieux chien : lente, profonde ; `a` 2 = haletant). */
export const souffleD = (p: PoseD, T: number, a = 1): PoseD => { const s = Math.sin(T * (a > 1.5 ? 9 : 2.1)) * 0.013 * a; return { ...p, C: [p.C[0], p.C[1] + s, p.C[2]], tete: [p.tete[0], p.tete[1] + 1.2 * s, p.tete[2]] }; };
/** Tremblement (chiot) : petites secousses rapides et bornées. */
export const trembleD = (p: PoseD, T: number, k = 1): PoseD => { const s = (i: number) => k * 0.02 * Math.sin(T * (47 + i * 5.3) + i * 2.1); return { ...p, B: [p.B[0] + s(1), p.B[1], p.B[2] + 0.5 * s(2)], C: [p.C[0] + s(3), p.C[1], p.C[2] + 0.5 * s(4)], tete: [p.tete[0] + 1.2 * s(5), p.tete[1] + 0.5 * s(6), p.tete[2]] }; };
/** Aboiement `k` 0..1 : le poitrail se soulève, la tête part en avant et en l'air. */
export const aboieD = (p: PoseD, k: number): PoseD => bouge({ ...p, C: [p.C[0], p.C[1] + 0.05 * k, p.C[2] + 0.04 * k] }, [0, 0.12 * k, 0.12 * k], [0, -0.42 * k, 0]);
/** Lacet et tangage de la tête pour regarder un point du monde. */
export function versD(p: V3, ry: number, e: number, pose: PoseD, cible: V3, maxY = 1.0): V3 {
  const h = pt(tr(null, p, [0, ry, 0], e), pose.tete), dx = cible[0] - h[0], dz = cible[2] - h[2], a = Math.atan2(dx, dz) - ry;
  return [borne(Math.atan2(Math.sin(a), Math.cos(a)), -maxY, maxY), borne(-Math.atan2(cible[1] - h[1], Math.max(0.3, Math.hypot(dx, dz))), -0.75, 0.75), 0];
}
export const mondeD = (p: V3, ry: number, e: number, v: V3): V3 => pt(tr(null, p, [0, ry, 0], e), v);
export const localD = (p: V3, ry: number, e: number, v: V3): V3 => pt(tr(null, p, [0, ry, 0], e).invert(), v);
/** Accroche du sablier sous la gorge (repère du chien). */
export const pendD = (q: PoseD): V3 => { const n = c3(q.C, q.tete, 0.42), d: V3 = [q.tete[0] - q.C[0], q.tete[1] - q.C[1], q.tete[2] - q.C[2]], l = Math.hypot(...d) || 1; return [n[0], n[1] - 0.02 + (0.2 * -d[2]) / l * 0.4, n[2] + 0.27 + 0.05 * (d[1] / l)]; };
/** Milieu du sablier du collier, dans le monde. */
export const collierD = (p: V3, ry: number, e: number, q: PoseD): V3 => { const k = pendD(q); return mondeD(p, ry, e, [k[0], k[1] - 0.22, k[2] + 0.03]); };
/** Boîtes (tête, bassin, puis le reste) pour les outils de cadrage. */
export function boitesD(p: V3, ry: number, e: number, q: PoseD, bebe = false): Array<{ c: V3; h: V3 }> {
  const k = e * (bebe ? 1.35 : 1), b = (v: V3, h: V3) => ({ c: mondeD(p, ry, e, v), h });
  return [b([q.tete[0], q.tete[1] + 0.02, q.tete[2] + 0.05], [0.36 * k, 0.36 * k, 0.36 * k]), b(q.B, [0.32 * e, 0.3 * e, 0.32 * e]), b(q.C, [0.32 * e, 0.32 * e, 0.32 * e]), ...q.g.map((g) => b([g[0], g[1] + 0.08, g[2]], [0.12 * e, 0.08 * e, 0.12 * e]))];
}

// ------------------------------------------------------------------ La marche
function sur(j: Trajet, s: number): P2 {
  const q = j.pts, c = j.cum, n = q.length - 1;
  const bout = (i: number, u: number): P2 => { const l = Math.hypot(q[i + 1][0] - q[i][0], q[i + 1][1] - q[i][1]) || 1, o = u < 0 ? q[i] : q[i + 1]; return [o[0] + ((q[i + 1][0] - q[i][0]) / l) * u, o[1] + ((q[i + 1][1] - q[i][1]) / l) * u]; };
  if (s <= 0) return bout(0, s - 1e-9);
  if (s >= j.l) return bout(n - 1, s - j.l);
  let i = 1; while (i < n && c[i] < s) i++;
  const k = (s - c[i - 1]) / Math.max(1e-6, c[i] - c[i - 1]);
  return [mel(q[i - 1][0], q[i][0], k), mel(q[i - 1][1], q[i][1], k)];
}
const cap = (j: Trajet, s: number, d = 0.3): number => { const a = sur(j, s - d), b = sur(j, s + d); return Math.atan2(b[0] - a[0], b[1] - a[1]); };
/** Diagonales : avant gauche avec arrière droite, puis avant droite avec arrière gauche (l'arrière un rien en avance : le pas d'un vieux chien). */
export const FOULEE = 1.25, APPUI = 0.62, PHASES = [0, 0.5, 0.56, 0.06];
export type MarcheD = { p: V3; ry: number; pose: PoseD; v: number; s: number };
export function marcheChien(j: Trajet, T: number, e: number): MarcheD {
  const s = parcouru(j, T), v = (parcouru(j, T + 1 / 60) - parcouru(j, T - 1 / 60)) * 30, [x, z] = sur(j, s), L = FOULEE * e;
  let ry = cap(j, s);
  if (j.ryFin !== undefined) ry = melAngle(ry, j.ryFin, k01(T, j.t1 - 0.4, j.t1 + 0.25));
  const p: V3 = [x, 0, z], R = tr(null, p, [0, ry, 0], e).invert(), repos = Math.max(1 - k01(T, j.t0 - 0.05, j.t0 + 0.12), k01(T, j.t1 - 0.12, j.t1 + 0.2));
  const g = [0, 1, 2, 3].map((i): V3 => {
    const r0 = QUATRE.g[i], dz = r0[2] * e, dx = r0[0] * 0.85 * e, cyc = s / L + PHASES[i], n = Math.floor(cyc), u = cyc - n;
    const pl = (m: number) => borne((m - PHASES[i] + APPUI / 2) * L, 0, j.l), a = pl(n), b = pl(n + 1), w = u < APPUI ? 0 : (u - APPUI) / (1 - APPUI);
    const sf = mel(a, b, lisse(w)) + dz, q = sur(j, sf), c = cap(j, sf, 0.2), W = pt(R, [q[0] + Math.cos(c) * dx, Math.sin(PI * w) * (b - a > 0.02 ? 0.16 : 0) * e, q[1] - Math.sin(c) * dx]);
    return c3(W, r0, repos);
  }) as PoseD["g"];
  const ph = (s / L) * 2 * PI, m = borne(v / 0.8) * (1 - repos), dy = 0.024 * Math.sin(2 * ph) * m, rou = 0.03 * Math.sin(ph) * m, dl = cap(j, s + 0.5 * e) - ry, lac = borne(Math.atan2(Math.sin(dl), Math.cos(dl)), -0.6, 0.6);
  return { p, ry, v, s, pose: { ...QUATRE, B: [rou, QUATRE.B[1] - dy, QUATRE.B[2]], C: [-rou, QUATRE.C[1] + dy, QUATRE.C[2]], g, tete: [-rou * 0.5 + 0.12 * lac, QUATRE.tete[1] + 0.7 * dy, QUATRE.tete[2]], rt: [0.7 * lac, 0.04 * Math.sin(2 * ph + 0.6) * m, 0], q: { ...QUATRE.q, A: 0.1 + 0.12 * m } } };
}
/** Instants où une patte se pose (sons). */
export function posesChien(j: Trajet, e: number): Array<{ T: number; i: number }> {
  const r: Array<{ T: number; i: number }> = [], L = FOULEE * e, av = PHASES.map((x) => Math.floor(x));
  for (let T = j.t0; T <= j.t1; T += 1 / 60) { const s = parcouru(j, T); for (let i = 0; i < 4; i++) { const n = Math.floor(s / L + PHASES[i]); if (n > av[i]) { av[i] = n; r.push({ T, i }); } } }
  return r;
}

// ------------------------------------------------------------------ Dessin
const Va = new THREE.Vector3(), Vb = new THREE.Vector3(), Vc = new THREE.Vector3(), Vh = new THREE.Vector3();
/** Bloc tendu de `a` à `b` (axe y), largeur `w` (vers `hint`), épaisseur `d`. */
export function os(L: ListeO, M: M4 | null, a: V3, b: V3, w: number, d: number, c: string, k: Fam = FUR, ov = 0, hint: V3 = [1, 0, 0]): void {
  Vb.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const l = Vb.length(); if (l < 1e-4) return; Vb.divideScalar(l);
  Vh.set(hint[0], hint[1], hint[2]); Va.copy(Vh).addScaledVector(Vb, -Vh.dot(Vb)); if (Va.lengthSq() < 1e-4) Va.set(0, 0, 1).addScaledVector(Vb, -Vb.z); Va.normalize(); Vc.crossVectors(Va, Vb);
  const m = new THREE.Matrix4().makeBasis(Va.clone().multiplyScalar(w), Vb.clone().multiplyScalar(l + ov), Vc.clone().multiplyScalar(d)).setPosition((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  if (M) m.premultiply(M);
  L.b.push({ m, c, k, nom: false });
}
function pli(a: V3, b: V3, l1: number, l2: number, h: V3): V3 {
  Va.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const l = Math.max(0.05, Va.length()); Va.divideScalar(Va.length() || 1);
  const x = l >= l1 + l2 ? (l * l1) / (l1 + l2) : (l1 * l1 - l2 * l2 + l * l) / (2 * l), r = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  Vh.set(h[0], h[1], h[2]).addScaledVector(Va, -(h[0] * Va.x + h[1] * Va.y + h[2] * Va.z)).normalize();
  return [a[0] + Va.x * x + Vh.x * r, a[1] + Va.y * x + Vh.y * r, a[2] + Va.z * x + Vh.z * r];
}
/** Repère de tronc : z le long de B → C, y vers le dos. */
function tronc(B: V3, C: V3): { D: M4; l: number } {
  Vc.set(C[0] - B[0], C[1] - B[1], C[2] - B[2]); const l = Vc.length(); Vc.normalize(); Va.set(1, 0, 0).addScaledVector(Vc, -Vc.x).normalize(); Vb.crossVectors(Vc, Va);
  return { D: new THREE.Matrix4().makeBasis(Va, Vb, Vc).setPosition((B[0] + C[0]) / 2, (B[1] + C[1]) / 2, (B[2] + C[2]) / 2), l };
}
/** Un œil de chien en volume : blanc, iris noisette, pupille, deux reflets, paupière qui descend, sourcil clair. */
function oeil(L: ListeO, H: M4, s: number, v: VieD, k = 1, c = GRILLE): void {
  const O = tr(H, [s * 0.175, 0.06, 0.262], [0, s * 0.1, 0], k), p = borne(v.paup ?? 0.12), jo = v.joie ?? 0, so = v.sour ?? 0, [rx, ry] = v.reg ?? [0, 0];
  const B = (q: V3, t: V3, cc: string, r?: V3, f: Fam = "peau") => bx(L, q, t, cc, f, r, O, undefined, false);
  if (p > 0.93) { // fermé : la paupière bombée et l'arc des cils
    sp(L, [0, 0, 0.0], [0.23, 0.23, 0.1], nuance(c, 1.08), "peau", undefined, O); const f = jo > 0.5 ? 1 : -1;
    for (const [x, y, r] of [[-0.075, 0.018, -0.55], [0, -0.004, 0], [0.075, 0.018, 0.55]] as const) B([x, f * -y * 1.0 + (f > 0 ? 0.01 : -0.018), 0.047], [0.086, 0.026, 0.02], "#3A2014", [0, 0, f * -r], "mat");
  } else {
    sp(L, [0, 0, 0], [0.23, 0.245, 0.1], "#FFFDF6", "lisse", undefined, O);
    sp(L, [0.03 * rx, 0.028 * -ry, 0.02], [0.185, 0.2, 0.09], "#8A4E22", "lisse", undefined, O); sp(L, [0.036 * rx, 0.032 * -ry, 0.036], [0.128, 0.142, 0.07], "#1C100A", "lisse", undefined, O);
    sp(L, [0.036 * rx + 0.034, 0.032 * -ry + 0.04, 0.068], [0.048, 0.052, 0.02], "#FFFFFF", "lum", undefined, O, 1.25); sp(L, [0.036 * rx - 0.03, 0.032 * -ry - 0.034, 0.069], [0.024, 0.026, 0.014], "#FFFFFF", "lum", undefined, O, 1.05);
    if (v.humide) bx(L, [0, -0.096, 0.052], [0.14, 0.03, 0.02], "#DFF4FF", "lum", undefined, O, 1.1, false);
    const h = 0.26 * p + 0.012; B([0, 0.132 - h / 2, 0.012], [0.25, h, 0.115], nuance(c, 0.94), [0, 0, s * so * 0.24]);
    if (jo > 0.05) B([0, -0.135 + 0.06 * jo, 0.012], [0.24, 0.1 * jo, 0.112], nuance(c, 1.06));
  }
  // sourcil : une touche de mie, il porte toute l'expression
  B([-s * 0.012, 0.178 + 0.03 * Math.abs(so) - 0.02 * p, 0.012], [0.165, 0.056, 0.07], MIE, [0, 0, s * so * 0.42], FUR);
}
/** Le chien entier. `bebe` = chiot : grosse tête, museau court, encore brun. */
export function chien(L: ListeO, p: V3, ry: number, e: number, q: PoseD, v: VieD = {}, bebe = false): void {
  const M = tr(null, p, [0, ry, 0], e), c = GRILLE, B3 = (N: M4, P: V3, s: V3, k = c, r?: V3, fam: Fam = FUR) => bx(L, P, s, k, fam, r, N, undefined, false), T = v.T ?? 0;
  // ---- tronc
  const { D: D0, l } = tronc(q.B, q.C), D = D0.clone().premultiply(M), h = l / 2, dansM = (x: V3): V3 => pt(D0, x);
  B3(D, [0, 0, -h + 0.02], [0.6, 0.58, 0.54]); B3(D, [0, -0.01, 0], [0.62, 0.56, l]); B3(D, [0, 0.0, h], [0.64, 0.66, 0.5]);
  B3(D, [0, 0.285, -0.04], [0.4, 0.05, l + 0.42], CROUTE); for (const [z, w] of [[-h, 0.63], [0, 0.65], [h - 0.05, 0.67]] as const) B3(D, [0, 0.16, z], [w, 0.2, 0.34], CROUTE); // la croûte, sur le dos
  B3(D, [0, -0.24, 0], [0.46, 0.14, l + 0.3], MIE); B3(D, [0, -0.08, h + 0.12], [0.46, 0.46, 0.34], MIE); B3(D, [0, -0.06, h + 0.27], [0.3, 0.3, 0.1], BLANC); // ventre, plastron
  // ---- pattes
  for (let i = 0; i < 4; i++) {
    const av = i < 2, s = i % 2 ? -1 : 1, F = q.g[i], leve = lisse((F[1] - 0.18) / 0.22), ha = av ? q.ep[i] : 0;
    const a = dansM(av ? [s * 0.235, -0.1 + 0.11 * ha, h - 0.02] : [s * (0.22 + 0.06 * (q.cu - 1)), -0.12, -h + 0.02]), P0: V3 = [F[0], F[1] + 0.09, F[2]];
    const l1 = av ? 0.37 : 0.38, l2 = av ? 0.37 : 0.37, g = pli(a, P0, l1, l2, av ? [s * 0.2, -0.3 - 0.4 * leve, -1] : [s * 0.14, 0.35, 1]), lc = av ? 0.23 : 0.27 * q.cu, ec = av ? 0.27 : 0.36 * q.cu;
    os(L, M, a, g, lc, ec, c, FUR, 0.18); if (av) os(L, M, a, c3(a, g, 0.3), lc + 0.02, ec + 0.02, CROUTE, FUR, 0.12); // épaule
    os(L, M, g, P0, 0.185, 0.2, c, FUR, 0.1); os(L, M, c3(g, P0, 0.55), P0, 0.195, 0.21, MIE, FUR, 0.02); // chaussette
    B3(M, [P0[0], P0[1] - 0.015, P0[2] + 0.05], [0.23, 0.15, 0.32], BLANC); for (const x of [-0.04, 0.04]) B3(M, [P0[0] + x, P0[1] - 0.01, P0[2] + 0.208], [0.014, 0.1, 0.012], "#C8A078", undefined, "mat");
  }
  // ---- queue : sept anneaux, la pointe blanche
  { let P0 = dansM([0, 0.13, -h - 0.22]), a = q.q.a0, y = q.q.y0; const n = 7, lg = bebe ? 0.1 : 0.125;
    for (let i = 0; i < n; i++) { const w = q.q.A * Math.sin((v.ph ?? T * 2) - i * 0.42) * (0.5 + i / n), Y = y + w; a += q.q.da; y += q.q.dy; const b: V3 = [P0[0] + Math.cos(a) * Math.sin(Y) * lg, Math.max(0.09, P0[1] + Math.sin(a) * lg), P0[2] - Math.cos(a) * Math.cos(Y) * lg], th = 0.13 + 0.09 * Math.sin((PI * (i + 1)) / (n + 1)); os(L, M, P0, b, th, th, i >= n - 2 ? BLANC : i % 2 ? c : nuance(c, 0.92), FUR, 0.07); P0 = b; } }
  // ---- cou et collier
  const te = q.tete, et = bebe ? 1.36 : 1, dir: V3 = [te[0] - q.C[0], te[1] - q.C[1], te[2] - q.C[2]], pen = Math.atan2(dir[2], dir[1]);
  os(L, M, [q.C[0], q.C[1] + 0.08, q.C[2] + 0.04], [te[0], te[1] - 0.08, te[2] - 0.08], 0.5, 0.46, c, FUR, 0.06); os(L, M, c3(q.C, te, 0.2), c3(q.C, te, 0.75), 0.36, 0.5, MIE, FUR);
  { const n = c3(q.C, te, 0.42), K = tr(M, [n[0], n[1], n[2] - 0.01], [pen * 0.8, 0, 0]); B3(K, [0, 0, 0.0], [0.56, 0.115, 0.56], "#D8382E", undefined, "cuir"); for (const x of [-0.18, 0.18]) B3(K, [x, 0, 0.283], [0.05, 0.05, 0.012], "#F2D070", undefined, "metal"); }
  if (!v.sansSablier) { const k = pendD(q), [bz, bxx] = v.bal ?? [0, 0], S = tr(tr(M, k), [0, 0, 0], [-bz, 0, bxx]); B3(S, [0, -0.045, 0.02], [0.05, 0.08, 0.05], "#F2D070", undefined, "metal"); sablier(L, tr(S, [0, -0.42, 0.03]), { h: 0.35, r: 0.115, niv: v.niv ?? 0, ang: v.ang ?? PI, lueur: v.lueur ?? 0, coule: (v.niv ?? 0) > 0.01, T, monture: "#F2D070", nom: false }); }
  // ---- tête
  const H = tr(M, [te[0], te[1] + (bebe ? 0.06 : 0), te[2]], [q.rt[1], q.rt[0], q.rt[2]], et, "YXZ"), mu = v.mus ?? 0, lm = bebe ? 0.7 : 1, bl = bebe ? MIE : BLANC;
  B3(H, [0, 0.04, 0], [0.68, 0.48, 0.52]); B3(H, [0, 0.27, -0.02], [0.56, 0.1, 0.44], CROUTE); B3(H, [0, -0.13, 0.02], [0.72, 0.24, 0.46]); B3(H, [0, 0.05, -0.25], [0.6, 0.4, 0.06], CROUTE);
  for (const s of [-1, 1]) B3(H, [s * 0.3, -0.15, 0.2], [0.18, 0.22, 0.16], bebe ? c : MIE, [0, s * 0.35, 0]); // babines
  B3(H, [0, 0.14, 0.262], [0.09, 0.26, 0.035], bl); // liste blanche du front
  B3(H, [0, -0.1, 0.26 + 0.18 * lm], [0.4, 0.24, 0.4 * lm], bl); B3(H, [0, -0.02, 0.24 + 0.14 * lm], [0.27, 0.16, 0.36 * lm], bl); for (const s of [-1, 1]) B3(H, [s * 0.14, -0.17, 0.27 + 0.2 * lm], [0.17, 0.18, 0.36 * lm], bl);
  const J = tr(H, [0, -0.215, 0.2], [0.42 * mu, 0, 0]); B3(J, [0, -0.045, 0.2 * lm], [0.28, 0.085, 0.36 * lm], bl); if (mu > 0.03 || v.langue) { B3(J, [0, 0.012, 0.18 * lm], [0.23, 0.05, 0.32 * lm], "#5A2A2A", undefined, "mat"); if (v.langue) { B3(J, [0, 0.03, 0.27 * lm], [0.17, 0.035, 0.3 * lm], "#F08C94", undefined, "lisse"); B3(J, [0, -0.03, 0.42 * lm], [0.165, 0.13, 0.035], "#F08C94", [0.12, 0, 0], "lisse"); } }
  sp(L, [0, 0.012, 0.27 + 0.375 * lm], [0.2, 0.145, 0.14], "#2A1A18", "lisse", undefined, H); sp(L, [0.035, 0.045, 0.27 + 0.435 * lm], [0.05, 0.03, 0.02], "#FFFFFF", "lum", undefined, H, 0.9); B3(H, [0, -0.09, 0.272 + 0.385 * lm], [0.018, 0.11, 0.016], "#6A4A3A", undefined, "mat");
  for (const s of [-1, 1]) oeil(L, H, s, v, bebe ? 1.12 : 1, c);
  // ---- oreilles : la droite se dresse et casse à la pointe, la gauche tombe toujours
  const o = v.or ?? 0, ba = v.bat ?? 0;
  { const N = tr(H, [-0.27, 0.26, -0.03], [mel(0, -0.9, Math.max(0, -o)), 0.25, 0.34 - 0.16 * o + 0.1 * ba], 1, "YXZ"); B3(N, [0, 0.13, 0], [0.25, 0.32, 0.1], CROUTE); B3(N, [0, 0.13, 0.045], [0.16, 0.24, 0.03], "#E8A890", undefined, "peau"); const P = tr(N, [0, 0.27, 0.02], [mel(1.75, 0.5, Math.max(0, o)), 0, 0]); B3(P, [0, 0.09, 0], [0.2, 0.2, 0.085], CROUTE); }
  { const N = tr(H, [0.33, 0.24, -0.03], [0.1 * ba, -0.15, mel(-0.12, 0.62, Math.max(0, o)) + 0.12 * ba + 0.25 * Math.max(0, -o)], 1, "YXZ"); B3(N, [0.05, -0.02, 0], [0.18, 0.13, 0.27], CROUTE); B3(N, [0.1, -0.2, 0.01], [0.1, 0.38, 0.29], CROUTE); B3(N, [0.1, -0.42, 0.02], [0.095, 0.14, 0.21], nuance(CROUTE, 0.86)); }
}
/** Médaille-patte sur le collier (quand le sablier est rendu). */
export function medaille(L: ListeO, p: V3, ry: number, e: number, q: PoseD): void { const k = pendD(q), M = tr(null, p, [0, ry, 0], e); cy(L, [k[0], k[1] - 0.1, k[2] + 0.03], [0.17, 0.03, 0.17], "#F2D070", "metal", [PI / 2, 0, 0], M, undefined, false); }

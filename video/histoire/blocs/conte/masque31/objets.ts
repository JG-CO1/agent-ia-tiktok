/** « Règle n°31 » (masque31) — les objets : le masque (dessin des masques de porcelaine de conte/masques, un signe peint, un vrai bord), papiers de pensées, longue queue de cheval, grosses chaussures jaunes, sandwich, reflet symétrique, bords du masque vus de l'intérieur. PUR. */
import { bx, cy, liste, pq, repereEcran, sp, tube, type ListeO } from "../atelier/dessin";
import { nuance } from "../atelier/decors";
import { personnage, type ActeurM } from "../atelier/persos";
import { texHalo, texHaloChaud } from "../atelier/toile";
import { texMasque, texTraits, type Forme } from "../masques/toile";
import { mainDe, squelette } from "../physique/mouvement";
import { pt, tr, type M4, type Pose } from "../fleurs/poses";
import { PI, ZM, alea, borne, k01, lisse, type V3 } from "./histoire";
import { texBords, texDos, texMotif, texPapier, type Motif } from "./toile";

export const N = false as const;
export type Sq = ReturnType<typeof squelette>;
export type Cam = { pos: V3; look: V3; fov: number };
export const loc = (p: V3, ry: number, v: V3): V3 => [p[0] + v[0] * Math.cos(ry) + v[2] * Math.sin(ry), p[1] + v[1], p[2] - v[0] * Math.sin(ry) + v[2] * Math.cos(ry)];
export const rep = (p: V3, ry = 0, e = 1): M4 => tr(null, p, [0, ry, 0], e);
export const NACRE = "#F7F1F7", JAUNE = "#FFC61E", TURQ = "#2FB3A6", PRUNE = "#5A2350", OR = "#F2BC34";

// ------------------------------------------------------------------ Le masque
export type Masque = { forme: Forme; motif: Motif; bord: string; porcelaine?: string };
export const M_JADE: Masque = { forme: "ovale", motif: "couronne", bord: "#E3AE2C" }, M_LINA: Masque = { forme: "rond", motif: "etoile", bord: "#6FB7E0", porcelaine: "#EEF4FA" };
const RAY: Record<Forme, [number, number]> = { ovale: [0.373, 0.413], rond: [0.4, 0.4], long: [0.302, 0.4166], carre: [0.383, 0.376], angle: [0.383, 0.376] };
const tour = (f: Forme): Array<[number, number]> => {
  if (f === "angle") return [[-0.316, 0.356], [0.316, 0.356], [0.383, 0.034], [0.228, -0.289], [0, -0.39], [-0.228, -0.289], [-0.383, 0.034]];
  const [a, b] = RAY[f], n = 20;
  return Array.from({ length: n }, (_, i) => { const u = (i / n) * 2 * PI, c = Math.cos(u), s = Math.sin(u); if (f !== "carre") return [a * c, b * s] as [number, number]; const e = 0.42; return [a * Math.sign(c) * Math.abs(c) ** e, b * Math.sign(s) * Math.abs(s) ** e] as [number, number]; });
};
const TOURS = new Map<Forme, Array<[number, number]>>();
/** Un masque de porcelaine : `M` = son centre, face peinte vers +z. `sangles` : l'élastique derrière la tête ; `flotte` : les rubans volent (0..1). */
export function masque(L: ListeO, M: M4, s: Masque, o: { sangles?: boolean; flotte?: number; T?: number; /** yeux creux (fond prune) : masque tenu ou posé, rien ne transparaît derrière */ creux?: boolean } = {}): void {
  let P = TOURS.get(s.forme); if (!P) TOURS.set(s.forme, (P = tour(s.forme)));
  P.forEach(([x, y], i) => { const [u, w] = P[(i + 1) % P.length], l = Math.hypot(u - x, w - y); bx(L, [(x + u) / 2, (y + w) / 2, -0.028], [l + 0.03, 0.045, 0.088], s.bord, "lisse", [0, 0, Math.atan2(w - y, u - x)], M, undefined, N); });
  pq(L, [0, 0, 0], [0.86, 0.86], texMasque(s.porcelaine ?? NACRE, s.forme), { M, alpha: true, rug: 0.34 }); pq(L, [0, 0, 0.011], [0.86, 0.86], texTraits("sourire"), { M, alpha: true, rug: 0.5 }); pq(L, [0, 0, 0.022], [0.86, 0.86], texMotif(s.motif), { M, alpha: true, rug: 0.35 });
  pq(L, [0, 0, -0.088], [0.86, 0.86], texDos(s.forme), { M, alpha: true, rug: 0.8, r: [0, PI, 0] });
  if (!o.sangles) corps(L, M, P, s.porcelaine ?? NACRE); if (o.creux) for (const x of [-0.138, 0.138]) bx(L, [x, 0.037, -0.068], [0.17, 0.23, 0.014], PRUNE, "sans", undefined, M, undefined, N);
  if (o.sangles) for (const x of [-1, 1]) bx(L, [x * 0.487, 0.04, -0.36], [0.03, 0.1, 0.72], "#3A2A4A", "tissu", undefined, M, undefined, N);
  if (o.flotte) for (const x of [-1, 1]) { let a: V3 = [x * 0.38, 0.04, -0.06]; for (let i = 0; i < 4; i++) { const b: V3 = [a[0] + x * 0.08, a[1] + 0.09 * Math.sin((o.T ?? 0) * 17 + i * 1.3 + x) * o.flotte, a[2] - 0.22]; tube(L, pt(M, a), pt(M, b), 0.05, "#3A2A4A", "tissu"); a = b; } }
}
/** L'épaisseur de porcelaine derrière la peinture, en bandes, trous des yeux laissés ouverts : sans elle, l'ombre du décor se dessine à travers le masque. */
function corps(L: ListeO, M: M4, P: Array<[number, number]>, c: string): void {
  const demi = (y: number): number => { let w = 0; P.forEach(([x0, y0], i) => { const [x1, y1] = P[(i + 1) % P.length]; if ((y0 - y) * (y1 - y) <= 0 && Math.abs(y1 - y0) > 1e-6) w = Math.max(w, Math.abs(x0 + ((x1 - x0) * (y - y0)) / (y1 - y0))); }); return w; };
  const Y = [-0.42, -0.395, -0.365, -0.33, -0.28, -0.22, -0.14, -0.066, 0.14, 0.2, 0.26, 0.31, 0.35, 0.385, 0.42];
  for (let i = 0; i < Y.length - 1; i++) { const a = Y[i], b = Y[i + 1], w = demi((a + b) / 2) - 0.004; if (w < 0.04) continue; const m = (a + b) / 2, h = b - a + 0.002, B = (x0: number, x1: number) => { if (x1 - x0 > 0.01) bx(L, [(x0 + x1) / 2, m, -0.034], [x1 - x0, h, 0.04], c, "lisse", undefined, M, undefined, N); }; if (a > -0.07 && b < 0.145) { B(-w, -0.212); B(-0.064, 0.064); B(0.212, w); } else B(-w, w); }
}
/** Le masque sur le visage, ou relevé sur le front (devant les mèches). */
export const surVisage = (sq: Sq): M4 => tr(sq.tete, [0, 0.4, 0.515]);
export const surFront = (sq: Sq): M4 => tr(sq.tete, [0, 1.0, 0.64], [-0.36, 0, 0], 0.88);
/** Passage du front au visage (ou l'inverse) : `k` 0 = front, 1 = visage. */
export const front2visage = (sq: Sq, k: number): M4 => { const q = lisse(borne(k)); return tr(sq.tete, [0, 1.0 - 0.6 * q, 0.64 - 0.125 * q + 0.12 * Math.sin(PI * q)], [-0.36 * (1 - q), 0, 0], 0.88 + 0.12 * q); };
/** Tenu à deux mains : centre entre les mains, tourné de `ry` et penché de `rx`. */
export const entreMains = (sq: Sq, ry: number, rx: number, e: number, d: V3 = [0, 0, 0]): M4 => { const a = pt(mainDe(sq, "g"), [0, 0, 0.05]), b = pt(mainDe(sq, "d"), [0, 0, 0.05]); return tr(null, [(a[0] + b[0]) / 2 + d[0], (a[1] + b[1]) / 2 + d[1], (a[2] + b[2]) / 2 + d[2]], [rx, ry, 0], e, "YXZ"); };

// ------------------------------------------------------------------ Lina, Jade : ce qui les distingue
/** Les grosses chaussures jaunes. `or` : magnifiques (dorées, qui brillent). */
export function godasses(L: ListeO, sq: Sq, or = 0): void {
  for (const p of [sq.piedG, sq.piedD]) { bx(L, [0, -0.1, 0.1], [0.58, 0.075, 0.9], "#FFFDF2", "mat", undefined, p, undefined, N); bx(L, [0, 0.01, 0.0], [0.54, 0.17, 0.62], or > 0.5 ? "#FFCB1E" : JAUNE, or > 0.5 ? "lisse" : "cuir", undefined, p, undefined, N); bx(L, [0, -0.02, 0.36], [0.55, 0.13, 0.34], or > 0.5 ? "#FFD83A" : "#FFD03A", or > 0.5 ? "lisse" : "cuir", undefined, p, undefined, N); for (let i = 0; i < 3; i++) bx(L, [0, 0.105 - 0.012 * i, 0.06 + i * 0.09], [0.32, 0.03, 0.04], "#E2352B", "tissu", undefined, p, undefined, N); bx(L, [0, 0.12, -0.2], [0.5, 0.1, 0.2], "#F2A81A", "tissu", undefined, p, undefined, N); }
}
/** La longue queue de cheval noire de Jade, qui fouette ; `v` = élan de côté. */
export function queue(L: ListeO, sq: Sq, T: number, c: string, v = 0): void {
  let M = tr(sq.tete, [0, 0.76, -0.6], [0.5, 0, 0]); cy(L, [0, 0.05, 0.04], [0.26, 0.12, 0.26], OR, "lisse", [1.0, 0, 0], tr(sq.tete, [0, 0.74, -0.54]), undefined, N);
  for (let i = 0; i < 7; i++) { M = tr(M, [0, 0, 0], [i ? -0.09 : 0, 0, 0.05 * Math.sin(T * 3.1 - i * 0.6) + v * (0.16 + 0.05 * i)]); const w = [0.24, 0.27, 0.28, 0.26, 0.23, 0.18, 0.11][i]; bx(L, [0, -0.13, 0], [w, 0.3, w * 0.72], i % 2 ? nuance(c, 1.5) : c, "mat", undefined, M, undefined, N); M = tr(M, [0, -0.24, 0]); }
}
/** Moitié de sandwich (coupe vers +x local). */
export function sandwich(L: ListeO, M: M4, s = 1, entier = false): void {
  const w = (entier ? 0.62 : 0.34) * s, h = 0.09 * s, p = 0.4 * s; const C: Array<[string, number, number]> = [["#E8B870", 0, 1], ["#7AC25A", 0.075, 1.08], ["#F2C8A8", 0.12, 1.02], ["#FFE27A", 0.17, 1.04], ["#E2A65A", 0.24, 1]];
  for (const [c, y, k] of C) bx(L, [0, (y - 0.12) * s, 0], [w * k, c === "#E8B870" || c === "#E2A65A" ? h : 0.05 * s, p * k], c, c === "#7AC25A" ? "tissu" : "papier", undefined, M, undefined, N);
}
export function sac(L: ListeO, p: V3, ry: number, c: string): void { const M = rep(p, ry); bx(L, [0, 0.36, 0], [0.8, 0.72, 0.42], c, "tissu", undefined, M, undefined, "sac"); bx(L, [0, 0.3, 0.23], [0.56, 0.36, 0.1], nuance(c, 0.82), "tissu", undefined, M, undefined, N); bx(L, [0, 0.76, 0], [0.3, 0.12, 0.08], nuance(c, 0.6), "tissu", undefined, M, undefined, N); }

// ------------------------------------------------------------------ Lumières douces
export const halo = (L: ListeO, p: V3, cam: V3, s: number, o: number, chaud = true): void => { if (o > 0.04) pq(L, p, [s, s], chaud ? texHaloChaud() : texHalo(), { r: [0, Math.atan2(cam[0] - p[0], cam[2] - p[2]), 0], alpha: true, additif: true, opac: Math.round(o * 20) / 20, brut: 0.9 }); };
export function paillettes(L: ListeO, T: number, p: V3, r: number, h: number, n: number, k = 1, c = ["#FFE08A", "#FFF6D0", "#FFC24A"]): void {
  for (let i = 0; i < n; i++) { const u = (alea(i * 3) + T * (0.14 + 0.16 * alea(i * 5))) % 1, a = i * 2.4 + T * 0.6, q = r * (0.75 + 0.5 * alea(i * 7)), s = 0.05 * Math.sin(PI * u) * k * (0.7 + 0.7 * alea(i * 11)); if (s > 0.006) bx(L, [p[0] + Math.sin(a) * q, p[1] + h * u, p[2] + Math.cos(a) * q * 0.7], [s, s, s], c[i % 3], "lum", [T * 2 + i, T * 3 + i, 0], null, 1.4, N); }
}

// ------------------------------------------------------------------ Les papiers de pensées
export type Papier = { p: V3; r: V3; s: number; k: number };
/** Projection à l'écran : [u, v] de 0 à 1 (v vers le bas) et profondeur. */
export function ecran(cam: Cam, ratio = 9 / 16): (p: V3) => [number, number, number] {
  const f: V3 = [cam.look[0] - cam.pos[0], cam.look[1] - cam.pos[1], cam.look[2] - cam.pos[2]], l = Math.hypot(...f) || 1, n: V3 = [f[0] / l, f[1] / l, f[2] / l], r0 = Math.hypot(n[0], n[2]) || 1, d: V3 = [-n[2] / r0, 0, n[0] / r0];
  const h: V3 = [d[1] * n[2] - d[2] * n[1], d[2] * n[0] - d[0] * n[2], d[0] * n[1] - d[1] * n[0]], th = Math.tan((cam.fov * PI) / 360);
  return (p) => { const q: V3 = [p[0] - cam.pos[0], p[1] - cam.pos[1], p[2] - cam.pos[2]], z = q[0] * n[0] + q[1] * n[1] + q[2] * n[2], x = q[0] * d[0] + q[1] * d[1] + q[2] * d[2], y = q[0] * h[0] + q[1] * h[1] + q[2] * h[2]; const e = Math.max(0.05, z) * th; return [0.5 + (0.5 * x) / (e * ratio), 0.5 - (0.5 * y) / e, z]; };
}
/** Dessine les papiers ; ils se replient avant de passer devant un visage ou sous un sous-titre. */
export function papiers(L: ListeO, P: Papier[], cam: Cam, A: ActeurM[], tetes: Array<[V3, number]> = []): void {
  const E = ecran(cam), th = Math.tan((cam.fov * PI) / 360), H = [...A.map((a) => [pt(a.sq.tete, [0, 0.46, 0.2]), 0.66 * (a.ech ?? 1)] as [V3, number]), ...tetes].map(([q, r]) => [...E(q), r] as const);
  for (const x of P) {
    const [u, v, z] = E(x.p); if (z < 0.5 || u < -0.3 || u > 1.3 || v < -0.3 || v > 1.3) continue;
    const ry = (0.32 * x.s) / (2 * z * th), rx = ((0.5 * x.s) / (2 * z * th)) * (16 / 9); let k = 1;
    for (const [hu, hv, hz, r] of H) { if (hz < 0.3 || z > hz + 0.25) continue; const g = r / (2 * hz * th), q = Math.hypot(((u - hu) * 9) / 16, v - hv) - g - rx * 0.56; k = Math.min(k, k01(q, 0.0, 0.03)); }
    if (u + rx > 0.1 && u - rx < 0.9) k = Math.min(k, Math.max(k01(0.605 - ry - v, 0, 0.04), k01(v - ry - 0.795, 0, 0.04)));
    if (k < 0.06) continue;
    const M = tr(null, x.p, x.r, x.s * k, "YXZ"); bx(L, [0, 0, 0], [0.86, 0.53, 0.012], "#FFFBEA", "papier", undefined, M, undefined, N); pq(L, [0, 0, 0.013], [0.84, 0.52], texPapier(x.k), { M, rug: 0.95 }); pq(L, [0, 0, -0.013], [0.84, 0.52], texPapier(x.k + 1), { M, rug: 0.95, r: [0, PI, 0] });
  }
}
/** Pluie de papiers dans une zone (centre, taille), face à la caméra, qui tombent en se balançant. `t0` : début de la chute (avant : rien). */
export function pluie(T: number, c: V3, s: V3, n: number, o: { v?: number; t0?: number; taille?: number; ry?: number; g?: number; mot?: number } = {}): Papier[] {
  const P: Papier[] = [], v = o.v ?? 0.9, g = o.g ?? 0;
  for (let i = 0; i < n; i++) {
    const q = i + g, w = T - (o.t0 ?? -99), h = v * (0.75 + 0.5 * alea(q * 3)), y = alea(q * 5) * s[1] + h * T, tour = y / s[1], u = tour - Math.floor(tour);
    if (o.t0 !== undefined && (w < 0 || h * w < u * s[1])) continue;
    P.push({ p: [c[0] + (alea(q * 7 + Math.floor(tour)) - 0.5) * s[0] + 0.22 * Math.sin(T * 1.9 + q * 2), c[1] + s[1] / 2 - u * s[1], c[2] + (alea(q * 11) - 0.5) * s[2]], r: [0.35 * Math.sin(T * 2.3 + q), (o.ry ?? 0) + 0.5 * Math.sin(T * 1.6 + q * 1.7), 0.4 * Math.sin(T * 1.9 + q * 2.6)], s: (o.taille ?? 0.6) * (0.8 + 0.4 * alea(q * 13)) * Math.min(1, u * 9), k: o.mot ?? i });
  }
  return P;
}
/** Papiers posés au sol. */
export function auSol(L: ListeO, c: V3, s: [number, number], n: number, k = 1, g = 0): void { for (let i = 0; i < n * k; i++) { const M = tr(null, [c[0] + (alea(g + i * 3) - 0.5) * s[0], c[1] + 0.014 + 0.011 * (i % 6), c[2] + (alea(g + i * 7) - 0.5) * s[1]], [-PI / 2, 0, (alea(g + i) - 0.5) * 2.2], 0.6); bx(L, [0, 0, 0], [0.86, 0.53, 0.012], "#FFFBEA", "papier", undefined, M, undefined, N); pq(L, [0, 0, 0.0065], [0.84, 0.52], texPapier(i), { M, rug: 0.95 }); } }

// ------------------------------------------------------------------ Le reflet
/** Le même personnage de l'autre côté de la glace (plan z = ZM) : position, cap et gestes symétriques. */
export function reflet(a: ActeurM, o: Partial<ActeurM> = {}): ActeurM {
  const p: V3 = [a.p[0], a.p[1], 2 * ZM - a.p[2]], ry = PI - a.ry, q = a.pose, te = q.tete ?? [0, 0, 0];
  const pose: Pose = { ...q, bg: q.bd, bd: q.bg, jg: q.jd, jd: q.jg, pg: q.pd, pd: q.pg, roulis: q.roulis === undefined ? undefined : -q.roulis, tete: [-te[0], te[1], -(te[2] ?? 0)] };
  const f = o.face ?? a.face; return { ...a, ...o, p, ry, pose, face: { ...f, regard: f.regard ? [-f.regard[0], f.regard[1]] : undefined }, sq: squelette(p, ry, pose, a.ech ?? 1) };
}
export const dessine = (L: ListeO, a: ActeurM, T: number): void => personnage(L, a, T);

// ------------------------------------------------------------------ Vu de l'intérieur
/** Bords ovales du masque, collés à l'écran ; `k` 0..1 (ils se resserrent en arrivant), ils respirent. */
export function bordsMasque(L: ListeO, cam: Cam, T: number, k: number, dore: number): void {
  if (k <= 0.02) return; const e = 1.015 + 0.012 * Math.sin(T * 2.1) + 0.35 * (1 - k), m = (q: number, tx: ReturnType<typeof texBords>) => { if (q > 0.04) L.p.push({ m: repereEcran(cam, 2.2, 0.5, 0.5, e, 9 / 16), tex: tx, brut: 1, alpha: true, opac: Math.round(q * 20) / 20, dessus: true }); };
  m(k * (1 - dore), texBords(false)); m(k * dore, texBords(true));
}
export { liste, sp };

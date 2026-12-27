/**
 * SOUPLE — un corps humain d'un seul tenant (fini les blocs) : chaque vêtement est une surface lisse, sculptée par fusion douce de formes simples (champ de distance),
 * puis attachée au squelette. PUR : le maillage dépend seulement du personnage, la pose seulement du numéro d'image.
 *   const piece = maille(champ, pas)     surface lisse d'un champ de distance (« surface nets »)
 *   habiller(piece, squelette)           poids d'attache de chaque point
 */
export type V3 = [number, number, number];
export type Champ = (x: number, y: number, z: number) => number;
const hy = Math.hypot, mx = Math.max, mn = Math.min;
/** Fusion douce : les formes se fondent l'une dans l'autre sur `k`. */
export const fond = (a: number, b: number, k: number): number => { const h = mx(k - Math.abs(a - b), 0) / k; return mn(a, b) - h * h * k * 0.25; };
export const creuse = (a: number, b: number, k: number): number => -fond(-a, b, k);
/** Membre : de a (rayon ra) à b (rayon rb), légèrement aplati en z par `e`. */
export const membre = (a: V3, b: V3, ra: number, rb: number, e = 1): Champ => { const d: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = d[0] ** 2 + d[1] ** 2 + d[2] ** 2; return (x, y, z) => { const h = mx(0, mn(1, ((x - a[0]) * d[0] + (y - a[1]) * d[1] + (z - a[2]) * d[2]) / l)); return hy(x - a[0] - d[0] * h, y - a[1] - d[1] * h, (z - a[2] - d[2] * h) / e) - (ra + (rb - ra) * h); }; };
export const oeuf = (c: V3, r: V3): Champ => { const m = mn(...r); return (x, y, z) => { const k = hy((x - c[0]) / r[0], (y - c[1]) / r[1], (z - c[2]) / r[2]); return (k - 1) * m * (k > 1 ? 1 : 1); }; };
/** Boîte aux coins ronds. */
export const galet = (c: V3, d: V3, r: number): Champ => (x, y, z) => { const a = Math.abs(x - c[0]) - d[0] + r, b = Math.abs(y - c[1]) - d[1] + r, e = Math.abs(z - c[2]) - d[2] + r; return hy(mx(a, 0), mx(b, 0), mx(e, 0)) + mn(mx(a, b, e), 0) - r; };
export const somme = (k: number, ...f: Champ[]): Champ => (x, y, z) => { let v = f[0](x, y, z); for (let i = 1; i < f.length; i++) v = fond(v, f[i](x, y, z), k); return v; };
export const incline = (f: Champ, c: V3, r: V3): Champ => { const [a, b, g] = r, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cg = Math.cos(g), sg = Math.sin(g); return (x, y, z) => { let X = x - c[0], Y = y - c[1], Z = z - c[2]; let t = X * cg + Y * sg; Y = -X * sg + Y * cg; X = t; t = X * cb - Z * sb; Z = X * sb + Z * cb; X = t; t = Y * ca + Z * sa; Z = -Y * sa + Z * ca; Y = t; return f(X, Y, Z); }; };

export type Piece = { p: Float32Array; n: Float32Array; i: Uint32Array; c: Float32Array; /** os (4 par point) et poids */ o: Uint8Array; w: Float32Array; /** 0..1 : traîne derrière le mouvement (cheveux, bas de veste) */ mou: Float32Array };
/** Surface lisse du champ `f` dans la boîte [a, b], au pas `h`. */
export function maille(f: Champ, a: V3, b: V3, h: number): { p: number[]; i: number[] } {
  const nx = Math.ceil((b[0] - a[0]) / h) + 1, ny = Math.ceil((b[1] - a[1]) / h) + 1, nz = Math.ceil((b[2] - a[2]) / h) + 1, G = new Float32Array(nx * ny * nz), at = (i: number, j: number, k: number) => i + nx * (j + ny * k);
  // par paquets de 5 : loin de la surface, seul le signe compte
  const B = 5, R = ((B - 1) / 2) * h * Math.sqrt(3) * 1.9 + h; for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) {
    const c = f(a[0] + (i + (B - 1) / 2) * h, a[1] + (j + (B - 1) / 2) * h, a[2] + (k + (B - 1) / 2) * h), loin = Math.abs(c) > R;
    for (let z = k; z < mn(nz, k + B); z++) for (let y = j; y < mn(ny, j + B); y++) for (let x = i; x < mn(nx, i + B); x++) G[at(x, y, z)] = loin ? c : f(a[0] + x * h, a[1] + y * h, a[2] + z * h);
  }
  const id = new Int32Array(nx * ny * nz).fill(-1), v = new Float64Array(8), p: number[] = [], t: number[] = [];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let n = 0, X = 0, Y = 0, Z = 0; let s = 0; for (let q = 0; q < 8; q++) { v[q] = G[at(i + (q & 1), j + ((q >> 1) & 1), k + (q >> 2))]; if (v[q] < 0) s |= 1 << q; } if (s === 0 || s === 255) continue;
    for (let q = 0; q < 8; q++) for (const d of [1, 2, 4]) { if (q & d) continue; const r = q | d, A = v[q], B = v[r]; if (A < 0 === B < 0) continue; const u = A / (A - B); X += (q & 1) + (d === 1 ? u : 0); Y += ((q >> 1) & 1) + (d === 2 ? u : 0); Z += (q >> 2) + (d === 4 ? u : 0); n++; }
    id[at(i, j, k)] = p.length / 3; p.push(a[0] + (i + X / n) * h, a[1] + (j + Y / n) * h, a[2] + (k + Z / n) * h);
  }
  const quad = (q: number, r: number, s: number, w: number, d: boolean) => { if (q < 0 || r < 0 || s < 0 || w < 0) return; if (d) t.push(q, r, s, q, s, w); else t.push(q, s, r, q, w, s); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const c = G[at(i, j, k)] < 0; if (c !== G[at(i + 1, j, k)] < 0) quad(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], c); if (c !== G[at(i, j + 1, k)] < 0) quad(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], c); if (c !== G[at(i, j, k + 1)] < 0) quad(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], c);
  }
  return { p, i: t };
}
export type Os = { a: V3; b: V3; j: number; /** rayon d'influence */ r: number };
/** Attache : chaque point suit les os les plus proches, avec un raccord doux aux articulations. */
export function habiller(m: { p: number[]; i: number[] }, f: Champ, os: Os[], coul: (p: V3, n: V3) => [number, number, number], mou: (p: V3) => number, nf = 0.012): Piece {
  const N = m.p.length / 3, n = new Float32Array(N * 3), c = new Float32Array(N * 3), o = new Uint8Array(N * 4), w = new Float32Array(N * 4), l = new Float32Array(N);
  for (let q = 0; q < N; q++) {
    const x = m.p[q * 3], y = m.p[q * 3 + 1], z = m.p[q * 3 + 2], g: V3 = [f(x + nf, y, z) - f(x - nf, y, z), f(x, y + nf, z) - f(x, y - nf, z), f(x, y, z + nf) - f(x, y, z - nf)], L = hy(...g) || 1; n.set([g[0] / L, g[1] / L, g[2] / L], q * 3); c.set(coul([x, y, z], [g[0] / L, g[1] / L, g[2] / L]), q * 3); l[q] = mou([x, y, z]);
    const P = os.map((s) => { const d: V3 = [s.b[0] - s.a[0], s.b[1] - s.a[1], s.b[2] - s.a[2]], e = d[0] ** 2 + d[1] ** 2 + d[2] ** 2 || 1, h = mx(0, mn(1, ((x - s.a[0]) * d[0] + (y - s.a[1]) * d[1] + (z - s.a[2]) * d[2]) / e)); return { j: s.j, d: hy(x - s.a[0] - d[0] * h, y - s.a[1] - d[1] * h, z - s.a[2] - d[2] * h) / s.r }; }).sort((u, v) => u.d - v.d).slice(0, 4), d0 = P[0].d;
    const W = P.map((u) => Math.exp(-(((u.d - d0) / 0.42) ** 2) * 1.0) * (u.d - d0 < 1.1 ? 1 : 0)), S = W.reduce((u, v) => u + v, 0); P.forEach((u, k) => { o[q * 4 + k] = u.j; w[q * 4 + k] = W[k] / S; });
  }
  return { p: Float32Array.from(m.p), n, i: Uint32Array.from(m.i), c, o, w, mou: l };
}

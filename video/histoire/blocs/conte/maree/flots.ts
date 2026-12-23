/** LA GRANDE EAU — PUR : l'océan au bout de la rue, le ruban qui monte jusqu'à la porte, et les deux murs d'eau quand la mer s'ouvre. Des grilles de points. */
import { HMUR, YMER, ZMER, ZMUR, borne, lisse, mel, type V3 } from "./histoire";

/** Une grille : `f(u, v)` remplit la position, le repère des motifs, la hauteur 0..1 (couleur) et l'écume. */
export type Point = { p: V3; l: V3; s: number; e: number };
export type Grille = { nu: number; nv: number; f: (u: number, v: number) => Point };
export function indicesGrille(nu: number, nv: number): Uint32Array {
  const I: number[] = [], w = nu + 1;
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * w + i; I.push(a, a + 1, a + w, a + 1, a + w + 1, a + w); }
  return Uint32Array.from(I);
}
export function remplirGrille(G: Grille, P: Float32Array, L: Float32Array, SE: Float32Array): void {
  let n = 0;
  for (let j = 0; j <= G.nv; j++) for (let i = 0; i <= G.nu; i++, n++) {
    const q = G.f(i / G.nu, j / G.nv); P.set(q.p, n * 3); L.set(q.l, n * 3); SE[n * 2] = q.s; SE[n * 2 + 1] = q.e;
  }
}
const houle = (x: number, z: number, T: number): number => 0.09 * Math.sin(z * 0.9 + T * 1.5 + x * 0.12) + 0.05 * Math.sin(x * 0.7 - T * 1.1 + z * 0.4) + 0.03 * Math.sin(x * 1.7 + z * 1.3 + T * 2.1);

/** L'océan : `z0` = bord de l'eau, `y` = niveau, `trou` = demi-largeur du passage ouvert (0 = fermé). Va du rivage à l'horizon. */
export function ocean(T: number, o: { y: number; z0: number; x?: number; l?: number; prof?: number }): Grille {
  const l = o.l ?? 150, prof = o.prof ?? 190;
  return { nu: 90, nv: 70, f: (u, v) => {
    const a = (u - 0.5) * 2, x = (o.x ?? 0) + Math.sign(a) * Math.abs(a) ** 1.7 * l / 2, k = v ** 2.3, bord = o.z0 + 0.35 * Math.sin(x * 0.45 + T * 0.5) + 0.55 * Math.sin(T * 0.9) + 0.2 * Math.sin(x * 1.3), z = bord + k * prof, d = z - bord;
    const roule = 0.5 + 0.5 * Math.sin(d * 0.75 + T * 1.15 + 0.6 * Math.sin(x * 0.3)), am = lisse(d / 5) * mel(1, 2.2, lisse(d / 60));
    const e = Math.max(1 - lisse(d / 0.55), 0.72 * lisse((roule - 0.86) / 0.14) * lisse(d / 1.4) * (1 - lisse((d - 9) / 26)));
    return { p: [x, o.y + 0.03 + houle(x, z, T) * am + 0.16 * lisse((roule - 0.6) / 0.4) * lisse(d / 2) * (1 - lisse((d - 8) / 20)), z], l: [x, z * 0.8, 0], s: mel(0.82, 0.2, lisse(d / 26)), e };
  } };
}
/** Ruban d'eau qui suit la rue : `pts` = ligne au sol, demi-largeurs, un arrondi, de l'écume sur les bords. */
export function ruban(T: number, pts: Array<{ p: V3; w: number }>, h = 0.34): Grille {
  const n = pts.length - 1;
  const pos = (k: number): { p: V3; w: number } => { const x = borne(k) * n, i = Math.min(n - 1, Math.floor(x)), u = x - i, a = pts[i], b = pts[i + 1], s = u; return { p: [mel(a.p[0], b.p[0], s), mel(a.p[1], b.p[1], s), mel(a.p[2], b.p[2], s)], w: mel(a.w, b.w, s) }; };
  return { nu: 22, nv: 90, f: (u, v) => {
    const c = pos(v), q = pos(Math.min(1, v + 0.012)), r = pos(Math.max(0, v - 0.012)), dx = q.p[0] - r.p[0], dz = q.p[2] - r.p[2], m = Math.hypot(dx, dz) || 1, a = (u - 0.5) * 2;
    const w = c.w * (1 + 0.1 * Math.sin(v * 34 - T * 3) + 0.05 * Math.sin(v * 71 + T * 2)), t = 1 - Math.abs(a) ** 2.6, vague = 1 + 0.35 * Math.sin(v * 26 - T * 5.2) + 0.18 * Math.sin(v * 57 - T * 7 + a * 2);
    const long = v * n * 1.1;
    return { p: [c.p[0] + (dz / m) * a * w, c.p[1] + 0.02 + h * t * vague, c.p[2] - (dx / m) * a * w], l: [a * w, long * 1.4 + T * 1.6, 0], s: 0.5 + 0.22 * t * vague, e: Math.max(0.9 * lisse((Math.abs(a) - 0.72) / 0.24), 0.55 * lisse((vague - 1.32) / 0.2)) };
  } };
}
/** Un mur d'eau. `cote` = 1 (à droite du passage, +x) ou −1. En plan : on suit le passage vers la ville, on tourne au coin, puis on longe la plage. */
export function mur(T: number, cote: 1 | -1, o: { haut: number; w: number }): Grille {
  const R = 5.5, LONG = 78, LARGE = 62, total = LONG + (R * Math.PI) / 2 + LARGE;
  const plan = (d: number): [number, number, number, number] => { // x, z, normale (vers le vide)
    if (d < LONG) { const z = ZMUR + R + LONG - d; return [o.w, z, -1, 0]; }
    const a = (d - LONG) / R; if (a < Math.PI / 2) return [o.w + R - R * Math.cos(a), ZMUR + R - R * Math.sin(a), -Math.cos(a), -Math.sin(a)];
    const q = d - LONG - (R * Math.PI) / 2; return [o.w + R + q, ZMUR + 0.02 * q * q * 0.5, 0, -1];
  };
  return { nu: 130, nv: 44, f: (u, v) => {
    const d = total * (u < 0.5 ? LONG / total * lisse(u) * 2 : LONG / total + (1 - LONG / total) * (u - 0.5) * 2), [x, z, nx, nz] = plan(d), H = HMUR * o.haut * (1 + 0.05 * Math.sin(d * 0.21 + T * 0.8) + 0.03 * Math.sin(d * 0.53 - T * 1.3));
    // profil : pied évasé, face creuse, lèvre qui déferle vers le vide
    const s = v, lev = lisse((s - 0.8) / 0.2), creux = -1.5 * Math.sin(Math.PI * s) * 0.9 + 1.4 * (1 - lisse(s / 0.12)) + 4.4 * lev * lev * o.haut + 0.35 * Math.sin(d * 0.6 + T * 1.7 + s * 5) + 0.2 * Math.sin(s * 22 - T * 4 + d * 0.3);
    const y = YMER - 0.7 + H * (s - 0.1 * lev * lev), k = Math.min(1, o.haut * 1.3);
    return { p: [cote * (x + nx * creux * k), y, z + nz * creux * k], l: [cote * d * 0.42, s * HMUR * 0.42, 0], s: 0.1 + 0.86 * s, e: Math.max(lisse((s - 0.86 - 0.03 * Math.sin(d * 0.9)) / 0.1), 0.95 * (1 - lisse(s / 0.05)), 0.4 * lisse((s - 0.7) / 0.2)) };
  } };
}
/** Le fond sombre derrière les murs : on y voit passer les poissons à contre-jour. */
export const poissonsDesMurs = (T: number, o: { haut: number; w: number }): Array<{ p: V3; ry: number; e: number; c: number }> => {
  if (o.haut < 0.4) return [];
  return Array.from({ length: 34 }, (_, i) => {
    const a = (i * 0.618) % 1, b = (i * 0.3247 + 0.13) % 1, c: 1 | -1 = i % 2 ? 1 : -1, v = 1.4 + 1.6 * ((i * 0.77) % 1), sens = i % 3 ? 1 : -1, L = 46;
    const z = ZMUR + 4 + ((((a * L + sens * v * T) % L) + L) % L), y = YMER + 1.6 + b * HMUR * 0.62 + 0.5 * Math.sin(T * 1.3 + i);
    return { p: [c * (o.w + 1.5 + 0.8 * Math.sin(i * 2.1)), y * o.haut + YMER * (1 - o.haut), z], ry: sens > 0 ? 0 : Math.PI, e: 1.1 + 2.6 * ((i * 0.41) % 1) ** 2, c: i } as { p: V3; ry: number; e: number; c: number };
  });
};
export { YMER, ZMER };

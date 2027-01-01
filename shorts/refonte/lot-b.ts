/** Aides communes des films 16 à 29 : mains et bouche des acteurs, oiseaux, guirlandes, drapeaux, lettres volantes, grandes pièces lisses. */
import { V3, T, PI, w, mel, rp, lettre, oiseau } from "../moteur/short"; import type { Kit } from "../moteur/kit"; import type { F } from "../moteur/geo";
/** un point accroché à un os, dans le monde (après pers) */
export const os = (M: Kit, n: string, b: string, p: V3 = [0, 0, 0]): V3 => { const h = (M.A[n].b as any)[b]; h.updateWorldMatrix(true, false); const v = h.localToWorld(h.position.clone().set(...p)); return [v.x, v.y, v.z]; };
export const mn = (M: Kit, n: string, c = "D"): V3 => os(M, n, "main" + c), mid = (a: V3, b: V3): V3 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
/** une lettre tenue dans la main, ou à deux mains (c = "2") */
export const tenue = (M: Kit, n: string, c = "D", e = 0.3, d: V3 = [0, 0.14, -0.05], r: V3 | number = PI, o = {}) => { const m = c === "2" ? mid(mn(M, n, "G"), mn(M, n)) : mn(M, n, c); return lettre([m[0] + d[0], m[1] + d[1], m[2] + d[2]], r, e, o); };
/** pièces lisses (beaucoup de côtés), fixes, d'un seul maillage */
export const lisse = (M: Kit, p: V3, l: F[], ry = 0) => { const m = M.mesh(l); m.position.set(...p); m.rotation.y = ry; M.scene.add(m); return m; };
/** des oiseaux qui tournent */
export const ronde = (c: V3, n = 7, r = 8, e = 1.2, v = 0.5) => { for (let i = 0; i < n; i++) { const a = T * v + i * 2.4, R = r * (0.6 + 0.4 * ((i * 0.37) % 1)); oiseau([c[0] + R * Math.cos(a), c[1] + 1.6 * ((i * 0.618) % 1) * 2 + 0.4 * w(1.1, i), c[2] + R * Math.sin(a)], -a, e, "#ffffff", 0.8); } };
/** un fil qui pend entre deux points, avec ses ampoules ou ses fanions (à mettre dans fixe() ou à chaque image) */
export const fil = (a: V3, b: V3, n = 12, creux = 1, c = ["#ff4a6a", "#ffcf2a", "#3ac0ff", "#7ae05a"], o: { lu?: number; fanion?: boolean; e?: number } = {}) => { const q = rp([0, 0, 0]), P = (k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k) - creux * 4 * k * (1 - k), mel(a[2], b[2], k)], e = o.e ?? 1, cap = Math.atan2(b[0] - a[0], b[2] - a[2]) + PI / 2; for (let i = 0; i < n; i++) { q.t(P(i / n), P((i + 1) / n), 0.035 * e, "#3a3a42"); const p = P((i + 0.5) / n); o.fanion ? q.b([p[0], p[1] - 0.22 * e, p[2]], [0.34 * e, 0.4 * e, 0.03], c[i % c.length], { r3: [0.25 * w(3, i), cap, 0], r: 0.01 }) : q.s([p[0], p[1] - 0.1 * e, p[2]], [0.16 * e, 0.2 * e, 0.16 * e], c[i % c.length], { e: o.lu ?? 1.2 }); } };
/** un rond rouge tracé à la main sur la miniature (image de 1080 x 1920) */
export const rondRouge = (x: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, l = 26, a = -0.08) => { x.save(); x.lineCap = "round"; for (const [e, c] of [[l + 16, "#14100e"], [l + 8, "#ffffff"], [l, "#ff1f1f"]] as [number, string][]) { x.beginPath(); x.lineWidth = e; x.strokeStyle = c; x.ellipse(cx, cy, rx, ry, a, -2.1, 4.0); x.stroke(); } x.restore(); };

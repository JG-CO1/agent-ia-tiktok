/** CE QUE LES ÉPISODES PARTAGENT : le temps de l'épisode dans chaque scène, la bouche calée sur la voix, les mines par moment, les plans qui glissent. */
import * as THREE from "three";
import { k01, mel, type V3 } from "../fleurs/poses";
import { moteur, type Config, type Outils } from "./moteur";
import type { Mine } from "./visage";
export type Paroles = { bouches: Array<{ qui: string; a: number; b: number; o: string | number[]; r: string | number[] }> };
const U = 176 / 30;
export const lisse = (k: number): number => k * k * (3 - 2 * k);
export const cil = (t: number, g: number): number => ((t + g) % 3.3 < 0.1 ? 0.12 : 1);
/** Une mine par moment : [jusqu'à, mine]. */
export const suite = (n: number, l: Array<[number, Mine]>): Mine => (l.find(([a]) => n < a) ?? l[l.length - 1])[1];
type P = NonNullable<ReturnType<Config["plans"]>>[number];
/** un plan : de a à b, la caméra glisse d'un repère à l'autre [position, regard, champ] */
export const plan = (a: number, b: number, p0: V3, l0: V3, f0: number, p1: V3 = p0, l1: V3 = l0, f1 = f0, gros = false): P => ({ a, b, ...(gros ? { gros: true as const } : {}), c: (_T, k0) => { const k = lisse(k0), m = (u: V3, v: V3): V3 => [mel(u[0], v[0], k), mel(u[1], v[1], k), mel(u[2], v[2], k)]; return { pos: m(p0, p1), look: m(l0, l1), fov: mel(f0, f1, k) }; } });

/** TOUT LE MONDE ENTIER : un plan moyen recule et se recentre, d'une valeur fixe pour tout le plan, jusqu'à ce que chaque personnage visible tienne de la tête aux pieds (scripts/mouvement/cadrage.mts le contrôle). */
const POINTS: Array<[string, V3?]> = [["tete", [0, 2.2, 0]], ["tete", [0.22, 1.86, 0]], ["tete", [-0.22, 1.86, 0]], ["torse"], ["bassin"], ["mainG"], ["mainD"], ["piedG"], ["piedD"]];
export function entier(p: P, t0: number, qui: string[], Pt: Outils["P"], vu: (q: string, n: number) => boolean, marge = 0.93): P {
  if (p.gros) return p; const cam = new THREE.PerspectiveCamera(50, 1080 / 1920, 0.1, 950), [m0, m1] = p.mesure ?? [p.a + 0.01, p.b - 0.03], ech = Array.from({ length: 11 }, (_, i) => m0 + ((m1 - m0) * i) / 10).filter((n) => n >= t0), v = new THREE.Vector3(); let f = 1, dx = 0, dy = 0;
  const bouge = (c: { pos: V3; look: V3; fov: number }): { pos: V3; look: V3; fov: number } => { const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]], h = Math.hypot(d[0], d[2]) || 1, r: V3 = [-d[2] / h, 0, d[0] / h], look: V3 = [c.look[0] + r[0] * dx, c.look[1] + dy, c.look[2] + r[2] * dx]; return { pos: [look[0] - d[0] * f, Math.max(0.22, look[1] - d[1] * f), look[2] - d[2] * f], look, fov: c.fov }; };
  const image = (n: number): { c: { pos: V3; look: V3; fov: number }; z: (q: string, o: [string, V3?]) => [number, number] | null } => { const c = bouge(p.c(n, k01(n, p.a, p.b))); cam.fov = c.fov; cam.position.set(...c.pos); cam.lookAt(...c.look); cam.updateMatrixWorld(); cam.updateProjectionMatrix(); return { c, z: (q, [o, x]) => { v.set(...Pt(q, Math.max(0.02, n - t0), o as never, x)); const w = v.clone().sub(cam.position).dot(new THREE.Vector3(...c.look).sub(cam.position).normalize()); v.project(cam); return w > 0.3 ? [v.x, v.y] : null; } }; };
  const nb = new Map<string, number>(); for (const n of ech) { const im = image(n); for (const q of qui) { const z = vu(q, n) ? im.z(q, ["torse"]) : null; if (z && Math.abs(z[0]) < 1 && Math.abs(z[1]) < 1) nb.set(q, (nb.get(q) ?? 0) + 1); } } const gens = qui.filter((q) => (nb.get(q) ?? 0) >= 3); if (!gens.length) return p;
  for (let tour = 0; tour < 14; tour++) { let x0 = 9, x1 = -9, y0 = 9, y1 = -9, D = 0; for (const n of ech) { const im = image(n); D = Math.hypot(im.c.pos[0] - im.c.look[0], im.c.pos[1] - im.c.look[1], im.c.pos[2] - im.c.look[2]) * Math.tan((im.c.fov * Math.PI) / 360); for (const q of gens) if (vu(q, n)) for (const o of POINTS) { const z = im.z(q, o); if (!z) { f *= 1.05; continue; } x0 = Math.min(x0, z[0]); x1 = Math.max(x1, z[0]); y0 = Math.min(y0, z[1]); y1 = Math.max(y1, z[1]); } }
    const hors = Math.max(-x0, x1, -y0, y1); if (hors <= marge) break; if (-x0 > marge || x1 > marge) dx += 0.5 * (x0 + x1) * 0.5 * D * (1080 / 1920) * 1.0; if (-y0 > marge || y1 > marge) dy += 0.5 * (y0 + y1) * 0.5 * D; const g = Math.max((x1 - x0) / 2, (y1 - y0) / 2) / marge; f *= Math.max(1.015, Math.min(1.25, g)); }
  // les pieds en bas de l'image, pas au milieu : moins de sol vide, plus de ville au-dessus d'eux
  let bas = 9, D = 0; for (const n of ech) { const im = image(n); D = Math.hypot(im.c.pos[0] - im.c.look[0], im.c.pos[1] - im.c.look[1], im.c.pos[2] - im.c.look[2]) * Math.tan((im.c.fov * Math.PI) / 360); for (const q of gens) if (vu(q, n)) for (const o of POINTS) { const z = im.z(q, o); if (z) bas = Math.min(bas, z[1]); } } if (bas < 8 && bas > -0.68) dy += Math.min(0.5, bas + 0.68) * D;
  return { ...p, c: (T, k) => bouge(p.c(T, k)) };
}
export function outils(P0: Paroles) {
/** La bouche suit le vrai son, seulement quand c'est ce personnage qui parle. */
function parle(q: string, n: number, m0: Mine): Mine { const m = m0.larmes ? { ...m0, coule: Math.floor(n * 7) % 6 } : m0, b = P0.bouches.find((x) => x.qui === q && n >= x.a && n < x.b); if (!b) return m; const i = Math.min(b.o.length - 1, Math.floor((n - b.a) * 60)), o = Number(b.o[i]) / 9; return o < 0.08 ? { ...m, bouche: m.larmes ? "triste" : "ferme" } : { ...m, bouche: b.r[i] === "1" ? "o" : "cri", ouv: Math.min(1, 0.12 + 0.88 * o) }; }
const scene = (t0: number, t1: number, K: Omit<Config, "fin" | "u" | "serre">, /** qui doit être entier dans les plans moyens */ cadre?: string[]): ReturnType<typeof moteur> => { const d = (n: number): number => n + t0, P = K.plans, M = K.mine, A = K.aura; return moteur({ ...K, fin: t1 - t0, u: 1, serre: [[0, 0], [t1 - t0, (t1 - t0) * U]], plans: (h) => (cadre ? P(h).map((p) => entier(p, t0, cadre, h.P, (q, n) => !K.cache?.(q, n) && !((K.donnees as { teles?: Array<[string, number, number]> }).teles ?? []).some(([w, x, y]) => w === q && n - t0 >= x - 0.02 && n - t0 <= y + 0.02))) : P(h)).map((p) => ({ ...p, a: p.a - t0, b: p.b - t0, c: (T, k) => p.c(d(T), k) })), mine: (q, n, t, c) => M(q, d(n), t, c), aura: (q, n) => A(q, d(n)),
  ...(K.special ? { special: (L, t, cam, n, h) => K.special!(L, t, cam, d(n), h) } : {}), ...(K.ombres ? { ombres: (n, h, t) => K.ombres!(d(n), h, t) } : {}), ...(K.gris ? { gris: (q, n) => K.gris!(q, d(n)) } : {}), ...(K.sans ? { sans: (q, n) => K.sans!(q, d(n)) } : {}), ...(K.cache ? { cache: (q, n) => K.cache!(q, d(n)) } : {}), ...(K.eclaire ? { eclaire: (n, e) => K.eclaire!(d(n), e) } : {}), ...(K.pluie ? { pluie: (n: number, t: number) => K.pluie!(d(n), t) } : {}), ...(K.lumiere ? { lumiere: (n) => K.lumiere!(d(n)) } : {}), ...(K.echarpe ? { echarpe: (q, n) => K.echarpe!(q, d(n)) } : {}), ...(K.bd ? { bd: K.bd.map((b) => [b[0] - t0, ...b.slice(1)] as never) } : {}), ...(K.tings ? { tings: K.tings.map((x) => x - t0) } : {}) }); };

/** en larmes, une bouche grande ouverte a l'air de rire : elle reste petite et ronde, sauf dans un cri (`crie`) */
const sanglot = (q: string, n: number, m: Mine, crie = false): Mine => { const v = parle(q, n, m); return v.bouche === "cri" && !crie ? { ...v, bouche: "o", ouv: 0.55 * (v.ouv ?? 1) } : v; };
  return { parle, sanglot, scene };
}

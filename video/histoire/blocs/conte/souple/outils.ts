/** CE QUE LES ÉPISODES PARTAGENT : le temps de l'épisode dans chaque scène, la bouche calée sur la voix, les mines par moment, les plans qui glissent. */
import { k01, mel, type V3 } from "../fleurs/poses";
import { moteur, type Config } from "./moteur";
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

export function outils(P0: Paroles) {
/** La bouche suit le vrai son, seulement quand c'est ce personnage qui parle. */
function parle(q: string, n: number, m0: Mine): Mine { const m = m0.larmes ? { ...m0, coule: Math.floor(n * 7) % 6 } : m0, b = P0.bouches.find((x) => x.qui === q && n >= x.a && n < x.b); if (!b) return m; const i = Math.min(b.o.length - 1, Math.floor((n - b.a) * 60)), o = Number(b.o[i]) / 9; return o < 0.08 ? { ...m, bouche: m.larmes ? "triste" : "ferme" } : { ...m, bouche: b.r[i] === "1" ? "o" : "cri", ouv: Math.min(1, 0.12 + 0.88 * o) }; }
const scene = (t0: number, t1: number, K: Omit<Config, "fin" | "u" | "serre">): ReturnType<typeof moteur> => { const d = (n: number): number => n + t0, P = K.plans, M = K.mine, A = K.aura; return moteur({ ...K, fin: t1 - t0, u: 1, serre: [[0, 0], [t1 - t0, (t1 - t0) * U]], plans: (h) => P(h).map((p) => ({ ...p, a: p.a - t0, b: p.b - t0, c: (T, k) => p.c(d(T), k) })), mine: (q, n, t, c) => M(q, d(n), t, c), aura: (q, n) => A(q, d(n)),
  ...(K.special ? { special: (L, t, cam, n, h) => K.special!(L, t, cam, d(n), h) } : {}), ...(K.ombres ? { ombres: (n, h, t) => K.ombres!(d(n), h, t) } : {}), ...(K.gris ? { gris: (q, n) => K.gris!(q, d(n)) } : {}), ...(K.sans ? { sans: (q, n) => K.sans!(q, d(n)) } : {}), ...(K.cache ? { cache: (q, n) => K.cache!(q, d(n)) } : {}), ...(K.eclaire ? { eclaire: (n, e) => K.eclaire!(d(n), e) } : {}), ...(K.pluie ? { pluie: (n: number, t: number) => K.pluie!(d(n), t) } : {}), ...(K.lumiere ? { lumiere: (n) => K.lumiere!(d(n)) } : {}), ...(K.echarpe ? { echarpe: (q, n) => K.echarpe!(q, d(n)) } : {}), ...(K.bd ? { bd: K.bd.map((b) => [b[0] - t0, ...b.slice(1)] as never) } : {}), ...(K.tings ? { tings: K.tings.map((x) => x - t0) } : {}) }); };

  return { parle, scene };
}

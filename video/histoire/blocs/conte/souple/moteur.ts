/**
 * SOUPLE — LE MOTEUR DES SCÈNES : tout ce que le duel validé (duel.ts, « Exceptionnel », Gabriel, 29 déc. 2026) sait faire, pour n'importe quelle scène.
 *   const s = moteur({ donnees, plans, mine, … })   le temps, les impacts, les téléportations, l'aura, le mode BD, la caméra, l'eau, la casse
 * `n` compte les demi-temps des corps (fois `u` secondes ; u = 1 pour une scène parlée, n est alors en secondes).
 */
import * as THREE from "three";
import { nuance } from "../atelier/decors";
import { bx, cy, liste, type ListeO } from "../atelier/dessin";
import type { Eclairage } from "../atelier/Scene";
import { PI, alea, borne, k01, mel, tr, type V3 } from "../fleurs/poses";
import { add, etoile, gravats, nor, rayons } from "../niveau99/combat";
import { etincelles, lueur, type Cam3 } from "../prenom/neon";
import { miroir } from "../prenom/encre";
import { laverie, pluie, rueFixe } from "../prenom/rue";
import { eclaire as eclaireRue } from "../prenom/scene";
import { onoma, type EtatManga } from "./Manga";
import type { EtatAura, EtatSouffle } from "./Aura";
import { eclabousse, goutte, onde } from "./combat";
import { quartier, vie, type Secousses } from "./quartier";
import { J, REPOS, lire, point, qc, qv, type Coup, type Creux, type NomOs, type Pose } from "./squelette";
import type { Mine } from "./visage";

export const DEMI = 30 / 176;
export type Plan = { a: number; b: number; gros?: true; /** un plan large tourné comme un gros plan (pas de recadrage automatique) : le contrôle de cadrage le compte comme un plan moyen et y veut les personnages entiers */ large?: true; /** le moment sur lequel le recadrage automatique se cale, au lieu de tout le plan */ mesure?: [number, number]; c: (T: number, k: number) => Cam3 };
export type Outils = { B: (n: number) => number; P: (q: string, T: number, o: NomOs, p?: V3) => V3; C: (q: string, T: number, l?: number) => V3; moy: (f: (T: number) => V3, T: number, l?: number) => V3; vue: (c: V3, az: number, d0: number, y: number, h: number, fov?: number) => Cam3; entre: (a: Cam3, b: Cam3, k: number) => Cam3; doux: (k: number) => number; seconde: (n: number) => number; corpsA: (t: number) => number };
export type OmbreVue = { x: number; z: number; l: number; dx: number; dz: number; e: number; mot: string; c: string };
export type Config = {
  donnees: unknown; acteurs: string[]; ech: Record<string, number>; look: (q: string, n: number) => string; fin: number; u?: number;
  /** [n, demi-temps de la vidéo] */ serre: Array<[number, number]>; ancres?: number[]; gel?: (c: Coup, n: number) => number | undefined; faible?: (c: Coup) => boolean;
  /** [n, mot, hauteur, qui (couleur gardée), durée, décalage à droite, en haut, taille de la tache 0..1] */ bd?: Array<[number, string, number, "mael" | "minuit" | "iris", number, number, number, number]>; suite?: number[]; enchaine?: number[];
  /** l'image passe en BD sans coup : [n0, n1, point, couleur gardée, taille] */ encres?: Array<[number, number, V3 | ((c: Cam3) => V3), "mael" | "minuit" | "iris", number]>; tings?: number[]; plans: (h: Outils) => Plan[]; mine: (q: string, n: number, t: number, choc: { v: number; force: number } | null) => Mine; aura: (q: string, n: number) => number; teinte?: Record<string, V3>;
  /** la rue est-elle déjà cassée ? secondes (négatives = c'est du passé) */ rue?: Partial<Secousses>; casse?: boolean; special?: (L: ListeO, t: number, cam: Cam3, n: number, h: Outils) => void; ombres?: (n: number, h: Outils, t: number) => OmbreVue[];
  /** à l'intérieur : ni pluie ni rue */ dedans?: boolean; /** la rue sans sa vie : ni taxi, ni lanternes, ni étals */ morte?: boolean; /** en plein vol : ni fissures, ni ondes, ni flaques sous les coups */ vol?: boolean; /** la couleur des éclats du sol */ tons?: string[]; decor?: () => ListeO; eclaire?: (n: number, L: Eclairage) => Eclairage; echarpe?: (q: string, n: number) => boolean;
  lampe?: (n: number, h: Outils) => number; brume?: (n: number) => number; /** la pluie : [quantité 0..1, son temps] ; un temps arrêté la fige en l'air */ pluie?: (n: number, t: number) => [number, number]; gris?: (q: string, n: number) => number; sans?: (q: string, n: number) => string[]; cache?: (q: string, n: number) => boolean; rond?: (n: number) => boolean; lumiere?: (n: number) => number;
};
export type SceneJouee = ReturnType<typeof moteur>;
const fixes = new Map<number, ListeO>(), TONS = ["#4A55B8", "#6A78DC", "#5663C6"];
/** Le décor fixe : la laverie intacte et allumée, ou crevée et dans le noir. */
export function decorRue(casse: boolean): ListeO { const vu = fixes.get(+casse); if (vu) return vu; const L = liste(), A = liste(), R = liste(), V = quartier(casse, casse), F = rueFixe("avant-casse"); laverie(A, +casse); if (casse) for (const k of ["b", "c", "s"] as const) A[k] = A[k].map((x) => ({ ...x, c: nuance(x.c, 0.42), ...(x.lum !== undefined ? { lum: x.lum * 0.4 } : {}) })) as never; miroir(R, A, { seulLum: true, haut: 22, lum: 0.3 }); for (const k of ["b", "c", "s"] as const) L[k].push(...F[k], ...V[k], ...A[k], ...R[k]); for (const k of Object.keys(F) as Array<keyof ListeO>) if (!["b", "c", "s"].includes(k as string)) (L as Record<string, unknown>)[k as string] = Array.isArray(F[k]) ? [...(F[k] as unknown[]), ...((A[k] as unknown[] | undefined) ?? [])] : F[k]; fixes.set(+casse, L); return L; }
export function cratere(L: ListeO, u0: number, c: V3, tons = TONS): void {
  const u = u0 - 0.2; if (u <= 0) return; cy(L, [c[0], 0.012, c[2]], [4.6 * borne(u / 0.12), 0.01, 4.0 * borne(u / 0.12)], "#0A0E2E", "sans", undefined, null, undefined, false);
  for (let r = 0; r < 4; r++) for (let i = 0; i < 9 + 5 * r; i++) { const g = r * 40 + i * 3 + 900, a = ((i + 0.6 * alea(g)) / (9 + 5 * r)) * 2 * PI, R = 0.95 + 0.62 * r + 0.25 * alea(g + 1), v = u - 0.035 * r; if (v <= 0) continue; const k = 1 - Math.exp(-v * 15), re = k + 0.35 * Math.exp(-v * 7) * Math.sin(v * 16), inc = (0.3 + 0.75 * alea(g + 2)) * re * (1 - 0.14 * r), l = 0.5 + 0.35 * alea(g + 4), devant = Math.sin(a) > 0.35 ? 0.45 : 1; bx(L, [c[0] + R * Math.cos(a), 0.05 + 0.24 * inc * devant, c[2] + 0.86 * R * Math.sin(a)], [l * 1.15, 0.13, l], tons[Math.floor(alea(g + 5) * 3)], "beton", [0, -a, inc * devant], null, undefined, "dalle"); }
  gravats(L, [c[0], 0.3, c[2]], u, { n: 46, v: 5.5, dir: [0, 6.2, 0.6], e: 0.24, g: 4100, reste: 30, tons }); etoile(L, tr(null, [c[0], 0.022, c[2]], [-PI / 2, 0, 0]), 5.2, borne(u / 0.1), 911, { n: 13, e: 0.1 }); for (let i = 0; i < 9; i++) { const a = (i / 9) * 2 * PI + 0.3, l = 3.0 * borne(u / 0.16); bx(L, [c[0] + (1.0 + l / 2) * Math.cos(a), 0.03, c[2] + (1.0 + l / 2) * Math.sin(a)], [l, 0.012, 0.05], "#8A4CFF", "lum", [0, -a, 0], null, 0.35 + 0.65 * Math.exp(-u * 2), false); }
}
export function moteur(K: Config) {
  const FILM = lire(K.donnees as never), ECH = K.ech, U = K.u ?? DEMI, FIN_N = K.fin, COUPS = [...FILM.coups].sort((a, b) => a.T - b.T), TEINTE: Record<string, V3> = { mael: [1.35, 0.42, 0.07], minuit: [0.85, 0.25, 1.5], ...K.teinte };
  const B = (n: number): number => n * U, NB = (T: number): number => T / U, T1 = B(FIN_N), SERRE = K.serre;
const VB = (n: number): number => { const i = Math.max(1, SERRE.findIndex((q) => n <= q[0])), a = SERRE[i - 1], b = SERRE[i]; return a[1] + ((n - a[0]) / (b[0] - a[0])) * (b[1] - a[1]); };
const seconde = (n: number): number => VB(n) * DEMI;
  const ou = (t: number): number => corpsA(t) / U;
const base = (q: string, T: number): V3 => { const b = FILM.pose(q, T).p[0]; return [b[0], 0, b[2]]; };
const local = (q: string, T: number, p: V3): V3 => { const e = ECH[q], b = base(q, T); return [(p[0] - b[0]) / e, p[1] / e, (p[2] - b[2]) / e]; };
const P = (q: string, T: number, o: NomOs, p?: V3): V3 => { const v = point(FILM.pose(q, T), o, p), e = ECH[q], b = base(q, T); return [b[0] + e * (v[0] - b[0]), e * v[1], b[2] + e * (v[2] - b[2])]; };
const poseLocale = (q: string, T: number, T0 = T): Pose => { const p = FILM.pose(q, T), b = base(q, T0); return { q: p.q, p: p.p.map((v) => [v[0] - b[0], v[1], v[2] - b[2]] as V3) }; };
const origine = (q: string, T: number): V3 => base(q, T);
const bout = (q: string, m: string, T: number): V3 => { const g = m.endsWith("G"), s = g ? 1 : -1; return m.startsWith("poing") ? P(q, T, g ? "mainG" : "mainD", [s * 0.83, 1.5, -0.01]) : P(q, T, g ? "piedG" : "piedD", [s * 0.1, 0.05, 0.1]); };
  const serie = K.faible ?? ((): boolean => false), pare = (c: Coup): boolean => c.ou.startsWith("doigt");
  const BD = K.bd ?? [], enBD = (c: Coup): boolean => BD.some(([n]) => Math.abs(NB(c.T) - n) < 0.26);
  const GEL = (c: Coup): number => K.gel?.(c, NB(c.T)) ?? (c.force >= 2.4 ? 0.16 : c.force >= 1.5 ? 0.085 : serie(c) ? 0.055 : 0.045);
const TC = (c: Coup): number => Math.round(c.T * FILM.fps) / FILM.fps, LG = (c: Coup): number => 0.003 + 0.0015 * c.force;
  type Rdv = { T: number; n: number; c?: Coup };
  const RDV: Rdv[] = [{ T: 0.02, n: 0 }, ...(K.ancres ?? []).map((n) => ({ T: B(n), n: VB(n) })), ...COUPS.map((c) => ({ T: c.T, n: VB(U === 1 ? NB(c.T) : Math.round(NB(c.T) * 2) / 2), c })), { T: T1, n: VB(FIN_N) }].sort((a, b) => a.T - b.T);
const TRONCONS = RDV.slice(0, -1).map((r, i) => { const s = RDV[i + 1], a = r.c ? TC(r.c) - LG(r.c) : r.T, z = r.c ? TC(r.c) : r.T, b = s.c ? TC(s.c) - LG(s.c) : s.T, g = r.c ? GEL(r.c) : 0; return { a, z, b, g, t0: r.n * DEMI, t1: s.n * DEMI }; });
const DUREE = VB(FIN_N) * DEMI;
const corpsA = (t: number): number => { const x = borne(t, 0, DUREE), q = TRONCONS.find((s) => x < s.t1) ?? TRONCONS[TRONCONS.length - 1], u = x - q.t0; if (u < q.g) return mel(q.a, q.z, u / q.g); return mel(q.z, q.b, (u - q.g) / (q.t1 - q.t0 - q.g)); };
const sortieA = (T: number): number => { const q = TRONCONS.find((s) => T < s.b) ?? TRONCONS[TRONCONS.length - 1]; return T <= q.a ? q.t0 : T < q.z ? q.t0 + (q.g * (T - q.a)) / (q.z - q.a) : q.t0 + q.g + ((T - q.z) / (q.b - q.z)) * (q.t1 - q.t0 - q.g); };
const CHOCS: Array<[number, Coup]> = RDV.filter((r) => r.c).map((r) => [r.n * DEMI, r.c!]);
const TELES = (K.donnees as unknown as { teles?: Array<[string, number, number]> }).teles?.map(([q, a, b]) => ({ q, A: B(a), Z: B(b), ta: sortieA(B(a)), tz: sortieA(B(b)) })) ?? [];
const absent = (q: string, t: number): boolean => TELES.some((x) => x.q === q && t >= x.ta && t < x.tz);
function fantomes(t: number): Array<{ q: string; T: number; o: V3; k: number }> { return TELES.flatMap((x) => { const u = t - x.ta; if (u < 0 || u > 0.3) return []; const a = base(x.q, x.A - 0.012), b = base(x.q, x.Z + 0.012), D = x.tz - x.ta; return [0, 0.4, 0.75].flatMap((k, i) => { const v = u - k * D; if (v < 0 || v > 0.17) return []; return [{ q: x.q, T: i ? x.Z + 0.012 : x.A - 0.012, o: [mel(a[0], b[0], k), 0, mel(a[2], b[2], k)] as V3, k: 1 - v / 0.17 }]; }); }); }
const siege = (c: Coup): NomOs => (c.ou === "face" || c.ou === "menton" || c.ou === "nuque" ? "tete" : "dos2"), recus = (q: string): Array<[number, Coup]> => CHOCS.filter(([, c]) => c.sur === q && !pare(c));
const attache = (q: string, c: Coup, T: number, p: V3): V3 => { const o = siege(c), a = FILM.pose(q, c.T), b = FILM.pose(q, T), l = qv(qc(a.q[J[o]]), add(local(q, c.T, p), local(q, c.T, P(q, c.T, o)), -1)), v = local(q, T, P(q, T, o)); return add(v, qv(b.q[J[o]], l)); };
function creux(q: string, t: number, T: number): Creux[] {
  return recus(q).flatMap(([t0, c]) => { const u = t - t0; if (u < -0.01 || u > 0.9) return []; const tete = siege(c) === "tete", o = siege(c), a = FILM.pose(q, c.T), b = FILM.pose(q, T), g = GEL(c), am = (tete ? 0.10 : 0.15) * (0.6 + 0.4 * c.force) * (q === "minuit" ? 0.7 : 1) * (u < 0 ? 0 : u < g ? 0.75 + 0.25 * (u / g) : Math.exp(-(u - g) * 8.5) * Math.cos((u - g) * 30)); return [{ p: attache(q, c, T, c.p), u: qv(b.q[J[o]], qv(qc(a.q[J[o]]), c.u)), r: tete ? 0.15 : 0.18, a: am }]; });
}
const tremble = (q: string, t: number): V3 => { for (const [t0, c] of CHOCS) { const u = t - t0, g = GEL(c); if (u >= 0 && u < g && (c.sur === q || c.force > 1.9) && !(q === "minuit" && pare(c))) { const n = Math.floor(u * 60), a = (c.sur === q ? 0.03 : 0.006) * c.force * (1 - u / g); return [a * (n % 2 ? 1 : -1), a * 0.4 * ((n >> 1) % 2 ? 1 : -1), 0]; } } return [0, 0, 0]; };
const blanc = (q: string, t: number): number => { for (const [t0, c] of recus(q)) if (c.force >= 1.9 && t >= t0 - 0.002 && t < t0 + 0.032) return 0.05; return 0; };
function brulures(q: string, t: number, T: number): Array<{ p: V3; k: number; r: number }> {
  return recus(q).filter(([t0]) => t >= t0 && t < t0 + 1.1).slice(-2).map(([t0, c]) => { const u = t - t0, g = GEL(c), tt = siege(c) === "tete", k = borne(0.45 + 0.3 * c.force, 0, 1.2) * (tt ? 0.5 : 1) * (u < g ? 1 : Math.exp(-(u - g) * 3.2) * (0.75 + 0.25 * Math.cos((u - g) * 16))), l = attache(q, c, T, add(c.p, c.u, 0.05)), e = ECH[q], b = base(q, T); return { p: [b[0] + e * l[0], e * l[1], b[2] + e * l[2]] as V3, k, r: (0.1 + (0.1 + 0.05 * c.force) * (1 - Math.exp(-u * 14))) * (tt ? 0.62 : 1) }; });
}
const traces = (q: string, T: number): Array<{ p: V3; k: number }> => (COUPS.filter((c) => c.sur === q && T > c.T + 0.02).slice(-6).map((c) => { const o = siege(c), a = FILM.pose(q, c.T); return { p: add(REPOS[J[o]], qv(qc(a.q[J[o]]), add(local(q, c.T, add(c.p, c.u, 0.04)), local(q, c.T, P(q, c.T, o)), -1))), k: borne(0.5 + 0.4 * c.force) }; }));
/** Le corps s'écrase dans le sens du coup, puis s'étire et revient : on lit la force du coup sans le son. */
const ecrase = (q: string, t: number): V3 => { for (const [t0, c] of [...recus(q)].reverse()) { const u = t - t0, g = GEL(c); if (u < 0 || u > g + 0.32) continue; const f = Math.min(1.3, 0.55 + 0.35 * c.force), k = u < g ? 1 : Math.exp(-(u - g) * 13) * Math.cos((u - g) * 24), bas = c.ou === "menton" ? -1 : 1; return [1 - 0.16 * f * k * bas, 1 - 0.13 * f * k * bas, 1 + 0.15 * f * k * bas]; } return [1, 1, 1]; };
const etire = (t: number): number => { for (const [t0, c] of CHOCS) if (t >= t0 && t < t0 + GEL(c)) return 0.12; return 1; };
  const mine = (q: string, t: number): Mine => { const d = recus(q).filter(([t0]) => t >= t0 - 0.004).pop(); return K.mine(q, ou(t), t, d ? { v: t - d[0], force: d[1].force } : null); };
function aura(q: string, t: number): EtatAura {
  const T = corpsA(t), n = ou(t), mal = recus(q).reduce((s, [t0]) => (t > t0 ? Math.max(s, 0.75 * Math.exp(-(t - t0) * 1.6)) : s), 0); let k = K.aura(q, n) * (1 - mal * 0.7), m: V3 = [0, -9, 0], km = 0, r = 0.3;
  for (const [t0, c] of CHOCS) { if (c.qui !== q) continue; const v = t - t0, f = Math.max(0.8, c.force), a = k01(v, serie(c) ? -0.14 : -0.24, -0.04), e = a * (v < 0 ? 1 : (enBD(c) ? 0.45 : 1) * Math.exp(-Math.max(0, v - GEL(c)) * 6)) * (0.55 + 0.4 * f) * (serie(c) ? 0.45 : 1); if (e > km) { km = e; m = bout(q, c.m, T); } k += 0.22 * e * (serie(c) ? 0.4 : 1); }
  return { k: Math.min(1.35, k), c: TEINTE[q], m: local(q, T, m), km: Math.min(1.6, km), r, t };
}
function souffles(t: number): EtatSouffle[] {
  const r: EtatSouffle[] = []; for (const [t0, c] of CHOCS) { const f = c.force, D = 0.26 + 0.1 * f, v = t - t0, g = GEL(c), u = v < 0 ? -1 : v < g ? 0.1 * (v / g) : 0.1 + (0.9 * (v - g)) / D; if (u < 0 || u >= 1) continue; const s = serie(c); r.push({ p: add(c.p, c.u, pare(c) ? -0.1 : s ? 0.4 : 0.12), d: pare(c) ? [-c.u[0], 0.2, 0] : c.u, u, f: (pare(c) ? 0.6 : 0.95) * (enBD(c) ? 0.4 : 1) * (s ? 0.22 : c.force > 2 ? 0.7 : 1), c: TEINTE[c.qui], g: c.T * 3.7, taille: 0.62 + 0.42 * f }); if ((f >= 1.7) && !s && !K.vol && v > g * 0.6) r.push({ p: [c.p[0], 0, c.p[2]], d: c.u, u: Math.min(0.999, (v - g * 0.6) / (0.34 + 0.1 * f)), f: 0.6, c: TEINTE[c.qui], g: c.T, sol: true, taille: 1.0 + 1.1 * f }); }
  for (const x of TELES) for (const [t0, T] of [[x.ta, x.A - 0.012], [x.tz, x.Z + 0.012]]) { const u = (t - t0) / 0.24; if (u > 0 && u < 1) { const p = P(x.q, T, "dos2"); r.push({ p, d: [0, 1, 0], u, f: 0.3, c: TEINTE[x.q], g: t0 * 3, taille: 1.0 * ECH[x.q] }); } }
  return r;
}
const moy = (f: (T: number) => V3, T: number, l = 0.14): V3 => { let r: V3 = [0, 0, 0]; for (let i = -3; i <= 3; i++) r = add(r, f(borne(T + (i * l) / 3, 0.02, T1)), 1 / 7); return r; };
  const C = (q: string, T: number, l?: number): V3 => moy((x) => P(q, x, "bassin"), T, l);
const vue = (c: V3, az: number, d0: number, y: number, h: number, fov = 46, d = d0 * 1.26): Cam3 => ({ pos: [c[0] + d * Math.sin(az), y, c[2] + d * Math.cos(az)], look: [c[0], h, c[2]], fov });
const entre = (a: Cam3, b: Cam3, k: number): Cam3 => ({ pos: [0, 1, 2].map((i) => mel(a.pos[i], b.pos[i], k)) as V3, look: [0, 1, 2].map((i) => mel(a.look[i], b.look[i], k)) as V3, fov: mel(a.fov, b.fov, k) }), doux = (k: number): number => k * k * (3 - 2 * k);
  const h: Outils = { B, P, C, moy, vue, entre, doux, seconde, corpsA }, PLANS = K.plans(h);
const coupBD = (n: number): [number, Coup] => CHOCS.find(([, c]) => Math.abs(NB(c.T) - n) < 0.26)!;
  function manga(t: number): EtatManga | null {
    for (const [n, , , q, D, , , part] of [...BD].reverse()) { const [t0, c] = coupBD(n), u = t - t0; if (u < 0 || u > D) continue; const r = u < 0.07 && !K.suite?.includes(n) ? 1.5 * (u / 0.07) ** 0.7 : u > D - 0.1 && !K.enchaine?.includes(n) ? 1.5 * ((D - u) / 0.1) ** 1.4 : 1.5; return { p: c.p, r: r * part, c: q === "mael" ? [1.0, 0.42, 0.06] : q === "iris" ? [0.13, 0.72, 0.95] : [0.58, 0.22, 1.0], g: n }; }
    for (const [a, b, p, q, part] of K.encres ?? []) { const u = t - seconde(a), D = seconde(b) - seconde(a); if (u < 0 || u > D) continue; return { p: typeof p === "function" ? p(camera(t)) : p, r: part * (u < 0.09 ? 1.5 * (u / 0.09) ** 0.7 : u > D - 0.12 ? 1.5 * ((D - u) / 0.12) ** 1.4 : 1.5), c: q === "mael" ? [1.0, 0.42, 0.06] : q === "iris" ? [0.13, 0.72, 0.95] : [0.58, 0.22, 1.0], g: a }; } return null;
  }
function mots(L: ListeO, t: number, cam: Cam3): void { for (const [n, mot, h, q, D, sx, sy] of BD) { const [t0, c] = coupBD(n), u = t - t0; if (u < 0 || u > D) continue; const v = [c.p[0] - cam.pos[0], c.p[1] - cam.pos[1], c.p[2] - cam.pos[2]] as V3, l = Math.hypot(...v), dx = -v[2] / Math.hypot(v[0], v[2]), dz = v[0] / Math.hypot(v[0], v[2]); onoma(L, mot, [c.p[0] + (v[0] / l) * 1.0 + dx * sx, c.p[1] + sy, c.p[2] + (v[2] / l) * 1.0 + dz * sx], cam, h, q === "mael" ? "#FF7A1E" : q === "iris" ? "#1FB6E8" : "#8E3CFF", u, D); } }
const planA = (t: number): number => { const n = ou(t), i = PLANS.findIndex((p) => n < p.b); return i < 0 ? PLANS.length - 1 : i; };
const recul = (u: number, d: V3, a: number): V3 => { const k = a * Math.exp(-7 * u) * Math.sin(2 * PI * 4.5 * u) * 1.35; return [d[0] * k, (d[1] * 0.5 - 0.35) * k, 0]; };
function camera(t: number): Cam3 {
  const T = corpsA(t), i = planA(t), p = PLANS[i], ta = seconde(p.a), k = borne((t - ta) / (seconde(p.b) - ta)), c = p.c(T, k); let s: V3 = [0, 0, 0], z = 0;
  for (const [t0, q] of CHOCS) { const u = t - t0; if (u < 0 || u > 0.6 || t0 < ta - 0.02) continue; const f = q.force; s = add(s, recul(u, q.u, (0.03 + 0.03 * f) * (serie(q) ? 0.5 : 1))); z = Math.max(z, (serie(q) ? 0.025 : 0.05) * Math.min(2, f) * Math.exp(-u * 9)); }
  const w: V3 = [0.012 * Math.sin(t * 2.1), 0.01 * Math.sin(t * 2.9 + 1), 0]; return { pos: add(add(c.pos, s), w), look: add(add(c.look, s, 0.6), w, 0.4), fov: c.fov * (1 - Math.min(0.1, z)) };
}
function teleport(L: ListeO, t: number, cam: Cam3): void {
  TELES.forEach((x, n) => { const u = t - x.ta, D = x.tz - x.ta; if (u < 0 || u > D + 0.3) return; const e = ECH[x.q], a = P(x.q, x.A - 0.012, "bassin"), b = P(x.q, x.Z + 0.012, "bassin"), d = add(b, a, -1), l = Math.hypot(...d) || 1, ry = Math.atan2(-d[2], d[0]), rz = Math.asin(d[1] / l), c = x.q === "mael" ? "#FFB050" : x.q === "iris" ? "#5FE0FF" : "#B070FF", av = borne(u / D), q = borne((u - D * 0.35) / (D + 0.1)), f = 1 - q;
    for (let i = 0; i < 26; i++) { const g = n * 100 + i * 7, k0 = q * (0.8 + 0.4 * alea(g)), k1 = Math.min(1, av * (0.85 + 0.4 * alea(g + 1))); if (k1 - k0 < 0.03) continue; const m = add(a, d, (k0 + k1) / 2), y = e * (alea(g + 2) * 1.75 - 0.85), z = 0.34 * e * (alea(g + 3) - 0.5); bx(L, [m[0] - z * Math.sin(ry), Math.max(0.08, m[1] + y), m[2] + z * Math.cos(ry)], [l * (k1 - k0), (0.008 + 0.03 * alea(g + 4)) * (0.3 + f), 0.012], i % 3 ? c : "#FFFFFF", "lum", [0, ry, rz], null, 0.95, false); }
    for (let i = 0; i < 5; i++) { const k = (i + 0.5) / 5, p = add(a, d, k); eclabousse(L, [p[0], 0.03, p[2]], u - k * D, 7, 1.9, 6000 + n * 40 + i * 5, [0, 0.4, 0]); } etincelles(L, [a[0], a[1] + 0.3, a[2]], t, x.ta, c, 16, 1.2); etincelles(L, [b[0], b[1] + 0.3, b[2]], t, x.tz, c, 16, 1.3); onde(L, t - x.tz, [b[0], 0, b[2]], 1.5, 0.35, 0.14, 6500 + n); void cam; });
}
  const RUE: Secousses = { doigt: 999, up: 999, onze: 999, ko: 999, vitre: 999, sol: 999, ...K.rue, tous: [...CHOCS.map(([a, c]): [number, number] => [a + GEL(c) * 0.5, (serie(c) ? 0.35 : 0.55) * Math.min(2.2, c.force)]), ...(K.rue?.tous ?? [])] };
  function effets(t: number, cam: Cam3): ListeO {
    const L = liste(), T = corpsA(t), n = ou(t), feu = "#FFB050", vio = "#B070FF"; mots(L, t, cam); if (!K.dedans && !K.morte) vie(L, t, cam, RUE);
    if (K.acteurs.includes("minuit") && !absent("minuit", t) && !K.cache?.("minuit", n) && (K.rond?.(n) ?? true)) { const q = P("minuit", T, "bassin"); if (q[1] < 2.2) { cy(L, [q[0], 0.012, q[2]], [2.0, 0.004, 2.0], "#7A2BE0", "lum", undefined, null, 0.6, false); cy(L, [q[0], 0.015, q[2]], [1.9, 0.004, 1.9], "#141C54", "mouille", undefined, null, undefined, false); } }
    const [pk, pt] = K.pluie?.(n, t) ?? [1, t]; if (!K.dedans && pk > 0) pluie(L, pt + 40, cam, { n: Math.round(560 * pk), l: 0.8, k: 0.9, vent: [-0.14, 0, 0.05], v: 24 });
    if (K.acteurs.includes("mael")) for (const o of ["piedG", "piedD"] as const) for (let k = 0; k < 9; k++) { const s = Math.floor(T / 0.045 - k) * 0.045; if (s < 0.1) continue; const a = P("mael", s, o), b = P("mael", s - 0.045, o), v = Math.hypot(a[0] - b[0], a[2] - b[2]) / 0.045, y = (b[1] - a[1]) / 0.045; if (a[1] > 0.16 || v > 25 || (v < 1.7 && y < 1.4)) continue; eclabousse(L, [a[0], 0.02, a[2]], T - s, 4, 0.9 + 0.22 * Math.min(6, v), Math.round(s * 997) + (o === "piedG" ? 3 : 8)); }
  for (const [t0, c] of CHOCS) {
    const v = t - t0; if (v < 0 || v > 1.4) continue; const f = c.force, col = c.qui === "mael" ? feu : vio, p = c.p, g = Math.round(c.T * 100), s = serie(c), G = GEL(c), u = Math.max(0, v - 0.6 * G);
    if (v < 0.055 && f >= 1 && !s && !enBD(c)) rayons(L, cam, p, { n: Math.round(9 + 6 * f), g, r: 0.2 + 0.05 * f, l: 0.12 + 0.15 * f, e: 0.004 + 0.0025 * f, c: "#FFFFFF", lum: 1.4 }); lueur(L, p, cam.pos, (0.45 + 0.28 * f) * (s ? 0.6 : 1), (s ? 0.07 : f > 2 ? 0.26 : 0.36) * (enBD(c) ? 0.3 : 1) * Math.exp(-v * 13), col); if (u > 0) etincelles(L, p, t, t0 + 0.6 * G, col, Math.round(6 + 5 * f), 0.8 + 0.35 * f);
    if (f >= 1.2 && u > 0 && u < 0.42 && !pare(c)) { const d = nor(c.u), q0 = 1 - Math.exp(-u * 11), fin = 1 - u / 0.42; for (let i = 0; i < Math.round((s ? 7 : 14) * f); i++) { const a = 2 * PI * alea(g + i * 17), bord = i % 3 === 0, r0 = (bord ? 0.3 + 0.24 * f * q0 : 0.05 + 0.26 * alea(g + i * 19)) * (0.8 + 0.4 * alea(g + i * 31)), x = 0.2 + (bord ? 0.35 : 0.3 + 1.5 * f * alea(g + i * 23)) * q0, l = (bord ? 0.16 : 0.42 * f) * (0.4 + alea(g + i * 29)) * fin, e = (0.007 + 0.006 * f) * (0.5 + alea(g + i * 37)) * fin, ax = Math.atan2(d[1], d[0]), X = -Math.sin(ax), Y = Math.cos(ax); bx(L, [p[0] + d[0] * x + X * r0 * Math.sin(a), p[1] + d[1] * x + Y * r0 * Math.sin(a), p[2] + r0 * Math.cos(a)], [l, e, e], i % 4 ? "#FFFFFF" : col, "lum", [0, 0, ax], null, 1.1, false); } }
    const w = Math.max(0, T - c.T); if (w > 0.002 && w < 0.7) for (let i = 0; i < Math.round((s ? 12 : 24) * f); i++) { const a = 2 * PI * alea(g + i * 3), r = 0.4 + 1.5 * alea(g + i * 7), dx = pare(c) ? -c.u[0] : c.u[0], d: V3 = [dx * (1.5 + 4.2 * f * alea(g + i * 5)), 0.6 + 2.6 * alea(g + i * 11) + r * Math.sin(a), r * Math.cos(a) * 1.4], x: V3 = [p[0] + d[0] * w, p[1] + d[1] * w - 5 * w * w, p[2] + d[2] * w]; if (x[1] > 0.02) goutte(L, x, [d[0], d[1] - 10 * w, d[2]], 0.012 + 0.016 * alea(g + i), 1); }
    if (f >= 1.4 && !s && !K.vol) { onde(L, u, [p[0], 0, p[2]], 1.0 + 1.4 * f, 0.5, 0.1 + 0.13 * f, g); eclabousse(L, [p[0], 0.05, p[2]], u, Math.round(9 * f), 1.5 + 0.9 * f, g + 5); }
    // le coup ressort dans le dos : un cône de poussière et d'eau, et des éclats de rue
    if (!pare(c) && u > 0 && u < 0.5) { const d = nor(c.u), fin = 1 - u / 0.5; for (let i = 0; i < 26; i++) { const q0 = 1 - Math.exp(-u * (9 + 6 * alea(g + i))), a = 2 * PI * alea(g + i * 41), x = 0.25 + (0.6 + 2.0 * alea(g + i * 43)) * q0 * Math.min(1.6, f), r0 = (0.08 + 0.42 * x) * (0.4 + 0.6 * alea(g + i * 47)), e = (0.025 + 0.055 * alea(g + i * 53)) * fin; L.s.push({ m: tr(null, [p[0] + d[0] * x - d[1] * r0 * Math.sin(a), p[1] + d[1] * x + (Math.abs(d[0]) > 0.5 ? r0 * Math.sin(a) : 0), p[2] + d[2] * x + r0 * Math.cos(a)], undefined, [e, e, e]), c: i % 3 ? "#C9D6FF" : col, k: "sans", nom: false } as ListeO["s"][number]); } }
  }
    for (const [t0, c] of CHOCS) { const u = t - t0 - 0.05; if (u > 0 && c.force >= 1.5 && !pare(c) && c.p[1] < 2.4 && !K.vol) { etoile(L, tr(null, [c.p[0], 0.02 + 0.0005 * (c.T % 1), c.p[2] + 0.1], [-PI / 2, 0, 0]), 0.7 + 0.5 * c.force, borne(u / 0.07), Math.round(c.T * 77), { n: 8, e: 0.04 }); if (u < 2) gravats(L, [c.p[0], 0.1, c.p[2]], u, { n: Math.round(6 * c.force), v: 3.2, dir: [c.u[0] * 1.6, 3.6, 0.4], e: 0.12, g: Math.round(c.T * 100), reste: 2, tons: K.tons ?? TONS }); } }
    teleport(L, t, cam); K.special?.(L, t, cam, n, h);
    for (const t0 of (K.tings ?? []).map(seconde)) { const u = t - t0; if (u < 0 || u > 0.4 || !K.acteurs.includes("minuit")) continue; const p = P("minuit", T, "torse", [0, 1.36, 0.22]), k = Math.sin(PI * Math.min(1, u / 0.4)); lueur(L, p, cam.pos, 0.5 * k, 0.5 * k, "#FFD36A"); rayons(L, cam, p, { n: 4, g: 5, r: 0.02, l: 0.34 * k, e: 0.012 * k + 0.001, c: "#FFF4D0", lum: 1.4 }); }
    return L;
  }
  const lumieres = (t: number): Eclairage => { const e = eclaireRue(K.lampe?.(ou(t), h) ?? -15.4, 0, K.lumiere?.(ou(t)) ?? 1); return K.eclaire?.(ou(t), e) ?? e; };
  return { K, DUREE, PLANS, corpsA, sortieA, seconde, ou, CHOCS, TELES, TEINTE, planA, camera, effets, lumieres, souffles, fantomes, absent, origine, poseLocale, mine, creux, tremble, blanc, brulures, traces, ecrase, etire, aura, manga, P, decor: (): ListeO => K.decor?.() ?? decorRue(!!K.casse), ombres: (t: number): OmbreVue[] => K.ombres?.(ou(t), h, t) ?? [], tings: (K.tings ?? []).map(seconde), h };
}

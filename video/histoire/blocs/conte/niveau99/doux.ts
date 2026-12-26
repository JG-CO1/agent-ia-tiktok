/**
 * NIVEAU 99 — aucun à-coup. Les gestes sont écrits par morceaux : quand un morceau s'arrête en plein plan, le corps changeait parfois de pose d'une image à l'autre.
 * Ici, chaque saut de pose hors d'une coupe est repéré (déplacement d'un point du corps bien plus grand que dans les images voisines), puis rattrapé : le corps repart de là où il était
 * et rejoint sa nouvelle pose en 0,25 à 0,45 s. PUR : l'image n ne dépend que du récit et de n. Rien ne change ailleurs, ni aux coupes, ni pour un geste rapide mais continu.
 *   doux(d, T, "nino", (t) => corps(d, t), ech)   pour un corps ;  douxListe(d, T, "rue", (t) => jeu(d, t))   pour une liste de personnages.
 */
import type { ActeurM } from "../atelier/persos";
import { cut } from "../atelier/temps";
import { PI, pt, type Mb, type Pose, type V3 } from "../fleurs/poses";
import { squelette } from "../physique/mouvement";
import { v2, video, type Donnees, type Video } from "./temps";

type C = { p: V3; ry: number; pose: Pose; rx?: number };
type Vu = { v: number[]; q: V3[] } | null;
/** Un saut : plus de SEUIL (unités du monde) en une image, et NET fois plus que dans les images voisines (une foulée ou un coup rapide restent en dessous ; les jambes, plus vives : 4,5 fois). LONG : le plus long rattrapage (images). */
const SEUIL = 0.05, NET = 2.8, LONG = 14;

// ------------------------------------------------------------------ Les coupes (même règle que `decouper`) : le registre des plans les déclare
type Repere = { scene: number; mot: number; continu?: boolean; dt?: number; vif?: boolean };
const PLANS: Partial<Record<Video | "v2", ReadonlyArray<Repere>>> = {}, COUPES = new WeakMap<object, number[]>();
export const declarerPlans = (v: Video | "v2", l: ReadonlyArray<Repere>): void => { PLANS[v] = l; };
/** Première image de chaque plan. */
export function coupes(d: Donnees): number[] {
  const deja = COUPES.get(d); if (deja) return deja;
  const l = PLANS[v2(d) ? "v2" : video(d)]; if (!l) return [];
  const out: number[] = []; let prec = -1, coupe = 0;
  l.forEach((q) => {
    let t = prec < 0 ? 0 : Math.max(0, cut(d, q.scene, q.mot) + (q.dt ?? 0)); if (prec >= 0 && !q.continu && !q.vif && t - coupe < 0.7) return;
    if (prec >= 0) t = Math.max(t, prec + 0.1); if (!q.continu) coupe = t; prec = t; out.push(Math.ceil(t * 30 - 1e-6));
  });
  COUPES.set(d, out); return out;
}

// ------------------------------------------------------------------ Un corps en nombres
const tour = (x: number): number => x - 2 * PI * Math.round(x / (2 * PI)), mb = (m: Mb): [number, number, number] => [m[0], m[1] ?? 0, m[2] ?? 0];
/** Angle du pied, même quand il suit le tibia. */
const pied = (M: { elements: ArrayLike<number> }, ry: number): number => { const e = M.elements; return Math.atan2(e[4] * Math.sin(ry) + e[6] * Math.cos(ry), e[5]); };
function lire(a: C, ech: number): NonNullable<Vu> {
  const s = squelette(a.p, a.ry, a.pose, ech, a.rx ?? 0), o = a.pose;
  return {
    v: [...a.p, a.ry, a.rx ?? 0, o.y ?? 0, o.torse ?? 0, o.roulis ?? 0, o.tete?.[0] ?? 0, o.tete?.[1] ?? 0, o.tete?.[2] ?? 0, ...mb(o.bg), ...mb(o.bd), ...mb(o.jg), ...mb(o.jd), pied(s.piedG, a.ry), pied(s.piedD, a.ry)],
    q: [pt(s.tete, [0, 0.4, 0.5]), pt(s.tete, [0, 0.9, 0]), pt(s.torse, [0, 0.6, 0.3]), pt(s.coudeG, [0, -0.5, 0]), pt(s.coudeD, [0, -0.5, 0]), pt(s.genouG, [0, 0, 0.1]), pt(s.genouD, [0, 0, 0.1]), pt(s.piedG, [0, 0, 0.2]), pt(s.piedD, [0, 0, 0.2])],
  };
}
const ANGLE = (i: number): boolean => i === 3 || i === 4 || i >= 6;
const moins = (a: number[], b: number[]): number[] => a.map((x, i) => (ANGLE(i) ? tour(x - b[i]) : x - b[i]));
/** Ce qu'il faut retirer à la pose neuve pour repartir de l'ancienne (null : pas de saut à cette image), et la durée du rattrapage (images). */
function saut(vu: (n: number) => Vu, j: number, a: number, b: number): { o: number[]; n: number } | null {
  const x = vu(j), y = vu(j - 1); if (!x || !y) return null;
  const av = j - 2 >= a ? vu(j - 2) : null, ap = j + 1 < b ? vu(j + 1) : null; let m = 0; const seul = !av || !ap; // au bord d'un plan, un seul pas voisin pour juger : il faut un saut très net, et pas une foulée
  for (let i = 0; i < x.q.length; i++) {
    const e = (u: Vu, w: Vu): number => (u && w ? Math.hypot(u.q[i][0] - w.q[i][0], u.q[i][1] - w.q[i][1], u.q[i][2] - w.q[i][2]) : 0);
    const D = e(x, y), v = Math.max(e(y, av), e(ap, x)); if (seul && i >= 5) continue; if (D > (seul ? 8 : i >= 5 ? 4.5 : NET) * v) m = Math.max(m, D - v);
  }
  if (m < SEUIL) return null;
  const D = moins(x.v, y.v), P = av && moins(y.v, av.v), S = ap && moins(ap.v, x.v); // l'élan du corps, gardé : le plus petit des deux pas voisins
  return { o: D.map((q, i) => { const p = P?.[i] ?? S?.[i] ?? 0, s = S?.[i] ?? p; return Math.abs(q) < NET * Math.max(Math.abs(p), Math.abs(s)) ? 0 : q - (p * s > 0 ? Math.sign(p) * Math.min(Math.abs(p), Math.abs(s)) : 0); }), n: Math.min(LONG, 7 + 6 * m) };
}
/** Le décalage à retirer à l'instant T ; null : rien. */
function decalage(d: Donnees, T: number, vu: (n: number) => Vu): number[] | null {
  const n = Math.floor(T * 30 + 1e-4), L = coupes(d); let a = 0, b = Infinity; for (const c of L) { if (c <= n) a = c; else { b = c; break; } }
  if (!L.length) return null; let R: number[] | null = null;
  for (let j = Math.max(a + 1, n - LONG); j <= n; j++) {
    const s = saut(vu, j, a, b), u = s ? (T * 30 - j) / s.n : 1; if (!s || u >= 1) continue;
    const w = 1 - u * u * (3 - 2 * u); R = R ? R.map((x, i) => x + w * s.o[i]) : s.o.map((x) => w * x);
  }
  return R;
}
const NUL = (o: number[]): boolean => o.every((x) => Math.abs(x) < 1e-5);
function corrige<A extends C>(a: A, o: number[], ech: number): A {
  const v = lire(a, ech).v.map((x, i) => x - o[i]), z = a.pose, m = (i: number): Mb => [v[i], v[i + 1], v[i + 2]];
  const pose: Pose = { ...z, y: v[5], torse: v[6], roulis: v[7], tete: [v[8], v[9], v[10]], bg: m(11), bd: m(14), jg: m(17), jd: m(20), pg: v[23], pd: v[24] };
  return { ...a, p: [v[0], v[1], v[2]], ry: v[3], ...(a.rx || Math.abs(o[4]) > 1e-6 ? { rx: v[4] } : {}), pose };
}

// ------------------------------------------------------------------ Un corps ; une liste de personnages
const MEMO = new WeakMap<object, Map<string, Map<number, unknown>>>();
function memoire<X>(d: Donnees, cle: string, f: (n: number) => X): (n: number) => X {
  const q = MEMO.get(d) ?? new Map<string, Map<number, unknown>>(); MEMO.set(d, q); const m = q.get(cle) ?? new Map<number, unknown>(); q.set(cle, m);
  return (n) => { if (m.has(n)) return m.get(n) as X; if (m.size > 120) m.clear(); const x = f(n); m.set(n, x); return x; };
}
const sans = (): boolean => (globalThis as { __N99_BRUT?: boolean }).__N99_BRUT === true; // pour comparer avec et sans, dans les contrôles
export function doux<A extends C>(d: Donnees, T: number, cle: string, brut: (t: number) => A | null, ech: number): A | null {
  if (sans() || T < 0) return brut(T);
  const taille = (c: A): number => (c as { ech?: number }).ech ?? ech;
  const passe = (nom: string, f: (t: number) => A | null) => { const vu = memoire(d, nom, (n) => { const c = f(n / 30); return c && lire(c, taille(c)); }); return (t: number): A | null => { const a = f(t), o = a && decalage(d, t, vu); return a && o && !NUL(o) ? corrige(a, o, taille(a)) : a; }; };
  return passe(cle + "/2", passe(cle + "/1", brut))(T); // deux passes : certains sauts sont étalés sur deux images
}
export function douxListe(d: Donnees, T: number, cle: string, brut: (t: number) => ActeurM[]): ActeurM[] {
  if (sans() || T < 0) return brut(T);
  const passe = (nom: string, f: (t: number) => ActeurM[]) => {
    const vus = memoire(d, nom, (n) => new Map(f(n / 30).map((a) => [a.id, lire(a, a.ech)] as const)));
    return (t: number): ActeurM[] => f(t).map((a) => { const o = decalage(d, t, (n) => vus(n).get(a.id) ?? null); if (!o || NUL(o)) return a; const c = corrige(a, o, a.ech); return { ...c, sq: squelette(c.p, c.ry, c.pose, c.ech, c.rx ?? 0) }; });
  };
  return passe(cle + "/2", passe(cle + "/1", brut))(T);
}

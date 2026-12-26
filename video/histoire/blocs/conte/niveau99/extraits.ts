/**
 * NIVEAU 99 — les Shorts 2, 3 et 4, tirés du film. PUR. Rien n'est réécrit : chaque image d'un extrait rejoue une image exacte du film (mêmes gestes, mêmes objets, mêmes lumières) ;
 * seule la caméra change, pour l'écran vertical. Les morceaux sont dans extraits.json ; la voix, le récit et le minutage viennent de `python3 scripts/serie/extraire_niveau99.py`.
 *   duFilm(d), tFilm(d, T) : le film, et l'instant du film, à l'instant T du Short · PLANS_EXTRAITS[id] : les plans du film dans ces morceaux, avec les caméras verticales (verticaux.json).
 * verticaux.json est écrit par `npx tsx scripts/serie/verticaux.ts <id>` : QUI doit tenir dans l'image et d'OÙ on regarde ; `main: true` = réglé à la main, le programme n'y touche plus.
 */
import { appliquer, type CamR, type Reglage } from "../../cadrage";
import { decouper, tempsMot, type PlanMinute } from "../../decoupage";
import type { Cam } from "../../maths";
import type { CtxGen } from "../../types";
import type { EtatA } from "../atelier/Scene";
import type { PlanLong } from "../atelier/longue";
import type { ActeurM } from "../atelier/persos";
import { k01, lisse, mel, type V3 } from "../fleurs/poses";
import { coupes } from "./doux";
import DEFS from "./extraits.json";
import { entreR, points, tient, type Coupe, type Regard } from "./lieux/maison/cadre";
import { PLANS_FILM, PLANS_V2 } from "./plans";
import { extrait, v2, type Donnees } from "./temps";
import VUES from "./verticaux.json";

/** L'élan de la première image : la caméra part de plus loin (`d` × la distance), de côté (`a` radians), d'un champ plus large (`f` ×), et fonce jusqu'au cadrage prévu en `s` secondes. */
type Elan = { d?: number; a?: number; f?: number; h?: number; s?: number };
type Def = { accroche: string[]; duck?: number; elan?: Elan; coupes?: Record<string, number[]>; chute: [number, number]; fin: { vitesse: number; queue: number }; morceaux: Array<{ s: number; a: number; b: number }> };
export const EXTRAITS = Object.fromEntries(Object.entries(DEFS).filter(([k]) => k !== "_")) as unknown as Record<string, Def>;
export const ACCROCHES: Record<string, string[]> = Object.fromEntries(Object.entries(EXTRAITS).map(([k, v]) => [k, v.accroche]));

export const duFilm = (d: Donnees): Donnees => extrait(d)?.film ?? d;
const FREIN = new WeakMap<object, { v: number; t0: number; f0: number }>();
/** Fin du Short : l'action continue au ralenti, sans jamais passer la coupe suivante du film. */
function frein(d: Donnees): { v: number; t0: number; f0: number } {
  let q = FREIN.get(d); if (q) return q;
  const x = extrait(d)!, m = x.table[x.table.length - 1], suivante = (coupes(x.film).find((c) => c / 30 > m.f0 + 1e-6) ?? 1e9) / 30;
  FREIN.set(d, (q = { t0: m.t0, f0: m.f0, v: Math.min(m.v, Math.max(0, suivante - 1.5 / 30 - m.f0) / Math.max(0.5, d.fin - m.t0)) }));
  return q;
}
/** Instant du film à l'instant T du Short. */
export function tFilm(d: Donnees, T: number): number {
  const x = extrait(d); if (!x) return T;
  let m = x.table[0]; for (const y of x.table) if (y.t0 <= T + 1e-4) m = y;
  if (m.v === 1) return Math.round((m.f0 + T - m.t0) * 30) / 30;
  const f = frein(d); return f.f0 + Math.max(0, T - f.t0) * f.v;
}

// ------------------------------------------------------------------ Les plans : ceux du film, aux mêmes mots
/** Une vue verticale : `qui` doit tenir dans l'image (« nino », ou « bako:buste ») ; `az`, `el` d'où l'on regarde (0 = depuis +z) ; `vers` = où la caméra finit ; `suit` = elle suit les corps au lieu de les attendre. `film` = garder la caméra du film, champ multiplié, corrigée par `g` (lacet l, tangage t, recul r, côté c, hauteur h : cadrage.ts). */
export type Vue = { qui?: string[]; pts?: V3[]; r?: Regard; vers?: Partial<Regard>; suit?: boolean; film?: number; g?: Partial<Reglage>; main?: boolean; note?: string };
const V = VUES as unknown as Record<string, Record<string, Vue>>;
export const MV: [number, number, number, number] = [0.06, 0.06, 0.13, 0.21];
const lire = (q: string): [string, Coupe] => { const [a, b] = q.split(":"); return [a, (b as Coupe) ?? "entier"]; };
export function corps(d: Donnees, T: number, qui: string[], acteurs: (d: Donnees, T: number) => ActeurM[]): V3[] {
  const A = acteurs(d, T); return qui.flatMap((q) => { const [n, c] = lire(q), a = A.find((x) => x.id === n); return a ? points(a, c) : []; });
}
/** Les acteurs du film (donnés par def.ts : ce fichier ne peut pas l'importer). */
let ACTEURS: ((d: Donnees, T: number) => ActeurM[]) | undefined;
export const brancher = (f: (d: Donnees, T: number) => ActeurM[]): void => { ACTEURS = f; };
const MEMO = new WeakMap<object, Map<string, V3[]>>(), COUPE = new WeakMap<object, PlanMinute<PlanLong>[]>();
/** Le découpage du film : début et fin réels de chaque plan. */
export const planFilm = (d: Donnees, id: string): PlanMinute<PlanLong> | undefined => { const x = extrait(d)!; let L = COUPE.get(x.film); if (!L) COUPE.set(x.film, (L = decouper(x.recit, x.minutage, v2(x.film) ? PLANS_V2 : PLANS_FILM))); return L.find((p) => p.def.id === id); };
/** Caméra verticale d'un plan : `v` 0..1 dans le plan du Short ; [Ta, Tb] = la part du plan qu'on voit, en temps du film. */
export function camera(film: Donnees, cle: string, vue: Vue | undefined, cam: Cam, k: number, Ta: number, Tb: number, T: number): Cam {
  if (!vue || vue.film || !vue.r) return appliquer(cam as CamR, { r: 0, c: 0, h: 0, l: 0, t: 0, k: vue?.film ?? 1.25, ...vue?.g });
  const fixes = (): V3[] => {
    const m = MEMO.get(film) ?? new Map<string, V3[]>(); MEMO.set(film, m); let P = m.get(cle);
    if (!P) m.set(cle, (P = [0.03, 0.5, 0.97].flatMap((q) => corps(film, mel(Ta, Tb, q), vue.qui ?? [], ACTEURS!)))); return P;
  };
  // caméra qui suit : la moyenne d'une demi-seconde, sans jamais regarder au-delà du plan (pas de tremblement au rythme des pas)
  const suivis = (): V3[] => { const L = [-0.24, -0.12, 0, 0.12, 0.24].map((q) => corps(film, Math.min(Tb, Math.max(Ta, T + q)), vue.qui ?? [], ACTEURS!)); return L[2].map((_, i) => [0, 1, 2].map((j) => L.reduce((s, l) => s + (l[i] ?? L[2][i])[j], 0) / L.length) as V3); };
  const P = [...(vue.suit ? suivis() : fixes()), ...(vue.pts ?? [])];
  return P.length ? tient(P, entreR({ m: MV, ...vue.r }, vue.vers ?? { z: (vue.r.z ?? 1) * 0.94 }, k), 9 / 16) : cam;
}
function elan(cam: Cam, e: Elan | undefined, T: number): Cam {
  const u = T / (e?.s ?? 0.75); if (!e || u >= 1) return cam;
  const q = (1 - u) ** 2.4, v = [0, 1, 2].map((i) => cam.pos[i] - cam.look[i]), r = 1 + ((e.d ?? 1) - 1) * q, b = (e.a ?? 0) * q, c = Math.cos(b), s = Math.sin(b);
  return { ...cam, pos: [cam.look[0] + r * (v[0] * c + v[2] * s), Math.max(0.35, cam.look[1] + r * v[1] + (e.h ?? 0) * q), cam.look[2] + r * (v[2] * c - v[0] * s)], ...(cam.fov ? { fov: cam.fov * (1 + ((e.f ?? 1) - 1) * q) } : {}) } as Cam;
}
const SHORT: Record<string, string> = { "niveau99-ep2": "e2", "niveau99-ep3": "e3", "niveau99-ep4": "e4" };
function plansDe(id: string, E: Def): PlanLong[] {
  const L: PlanLong[] = [];
  E.morceaux.forEach((m, k) => {
    const avant = PLANS_FILM.filter((p) => p.scene < m.s || (p.scene === m.s && p.mot <= m.a)).pop(), dans = PLANS_FILM.filter((p) => p.scene === m.s && p.mot > m.a && p.mot <= m.b);
    // un plan du film peut être recoupé dans le Short (`coupes` : au n-ième mot du morceau, même action, autre caméra, nom suivi de « -2 »)
    const vues = [...(avant ? [avant] : []), ...dans].flatMap((p, i) => [{ p, i, bis: "", mot: i === 0 ? 0 : p.mot - m.a }, ...(E.coupes?.[`${SHORT[id]}-${p.id}`] ?? []).map((mot, j) => ({ p, i, bis: `-${j + 2}`, mot }))]);
    for (const { p, i, bis, mot } of vues) {
      const nom = `${SHORT[id]}-${p.id}${bis}`, dernier = k === E.morceaux.length - 1 && i === dans.length; // le dernier plan reste pendant la phrase de fin
      L.push({ ...p, continu: undefined, id: nom, scene: k, mot, etat: (c: CtxGen) => {
        const d = c.data as Donnees, x = extrait(d)!, pf = planFilm(d, p.id)!, T = tFilm(d, c.T), a = pf.debut, n = Math.max(0.2, pf.fin - a);
        const e = p.etat({ p: Math.min(1, Math.max(0, (T - a) / n)), t: T - a, d: n, T, frame: Math.round(T * 30), mot: (w: number) => tempsMot(x.recit, x.minutage, p.scene, w) - a, data: x.film } as CtxGen), s = ("cam" in e ? e : { cam: e }) as EtatA;
        const cam = elan(camera(x.film, nom, V[id]?.[nom], s.cam as Cam, dernier ? 1 - (1 - c.p) * (1 - c.p) : lisse(c.p), tFilm(d, c.T - c.t), tFilm(d, c.T - c.t + c.d - 0.04), T), k === 0 && mot === 0 ? E.elan : undefined, c.T), o = s.cam as Cam;
        const net = s.cine?.focus as number | undefined, g = Math.hypot(...([0, 1, 2].map((i2) => o.look[i2] - o.pos[i2]) as V3)) || 1, F = [0, 1, 2].map((i2) => o.pos[i2] + ((o.look[i2] - o.pos[i2]) / g) * (net ?? g)) as V3; // le point net reste au même endroit du décor
        return { ...s, cam, ...(net === undefined ? {} : { cine: { ...s.cine, focus: Math.hypot(...([0, 1, 2].map((i2) => F[i2] - cam.pos[i2]) as V3)) } }), texte: k === 0 && c.T < 2.6 ? k01(c.T, -0.2, 0.05) * (1 - k01(c.T, 1.9, 2.1)) : 0 } as EtatA;
      } } as PlanLong);
    }
  });
  return L;
}
export const PLANS_EXTRAITS: Record<string, PlanLong[]> = Object.fromEntries(Object.entries(EXTRAITS).map(([k, v]) => [k, plansDe(k, v)]));

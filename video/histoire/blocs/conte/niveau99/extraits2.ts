/**
 * NIVEAU 99 — les quatre Shorts de la version 2, coupés dans le film v2 (extraits2.json ; voix, récit et minutage : scripts/serie/extraire_niveau99_v2.py). PUR.
 * Comme pour la version 1 (extraits.ts), chaque image rejoue une image exacte du film. Les combats sont filmés par des caméras qui bougent : on les garde (élan, secousses, suivi) et on les tourne vers l'écran vertical.
 *   Le cadre vertical : à chaque image, on regarde où sont les corps dans la caméra du film, on pivote pour les centrer (moyenne sur 0,4 s : la secousse reste) et on ouvre le champ pour qu'ils tiennent.
 *   verticaux2.json corrige un plan à la main : qui (« nino », « bako:buste »), k (champ ×), l et t (pivot ajouté, en parts de la demi-image), r (vue refaite, comme en version 1), film (caméra du film, champ ×).
 */
import type { CamR } from "../../cadrage";
import { tempsMot } from "../../decoupage";
import type { Cam } from "../../maths";
import type { CtxGen } from "../../types";
import type { EtatA } from "../atelier/Scene";
import type { PlanLong } from "../atelier/longue";
import { k01, lisse, type V3 } from "../fleurs/poses";
import { camera, corps, planFilm, tFilm, type Vue } from "./extraits";
import DEFS from "./extraits2.json";
import PLANS from "./extraits2-plans.json";
import { PLANS_V2 } from "./plans";
import { extrait, type Donnees } from "./temps";
import VUES1 from "./verticaux.json";
import VUES2 from "./verticaux2.json";

type Def2 = { accroche: string[] };
type Vue2 = Vue & { choc?: boolean; m?: number; k?: number; l?: number; t?: number; /** repris tel quel de la version 1 */ v1?: boolean };
export const ACCROCHES_V2: Record<string, string[]> = Object.fromEntries(Object.entries(DEFS).filter(([k]) => k !== "_").map(([k, v]) => [k, (v as unknown as Def2).accroche]));
const V2 = VUES2 as unknown as Record<string, Record<string, Vue2>>;
/** Les plans calmes déjà cadrés à la verticale pour la version 1 : même action, même vue. */
const V1: Record<string, Vue> = Object.fromEntries(Object.values(VUES1 as unknown as Record<string, Record<string, Vue>>).flatMap((l) => Object.entries(l).map(([n, v]) => [n.slice(3), v])));

const A = 9 / 16, LARGE = 0.88, HAUT = 0.8, CHAMP = 0.86 /* tangente du demi-champ au plus : 81° */;
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], nor = (a: V3): V3 => { const n = Math.hypot(...a) || 1; return [a[0] / n, a[1] / n, a[2] / n]; };
const cro = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
type Boite = { x: number; y: number; hx: number; hy: number };
/** La boîte des corps dans la caméra du film (tangentes), coupée au cadre 16:9 ; rien si personne n'est à l'image. */
function boite(film: Donnees, cam: CamR, T: number, qui: string[], acteurs: (q: string[]) => V3[]): Boite | undefined {
  const F = nor(sub(cam.look, cam.pos)), R = nor(cro(F, [0, 1, 0])), U = cro(R, F), th = Math.tan((cam.fov * Math.PI) / 360), tw = (th * 16) / 9;
  let x0 = 9, x1 = -9, y0 = 9, y1 = -9, n = 0, tout = 0;
  for (const p of acteurs(qui)) {
    const v = sub(p, cam.pos), z = dot(v, F); tout++; if (z < 0.25) continue; const x = dot(v, R) / z, y = dot(v, U) / z;
    if (Math.abs(x) < tw && Math.abs(y) < th) n++;
    const X = Math.max(-tw, Math.min(tw, x)), Y = Math.max(-th, Math.min(th, y)); x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
  }
  return n < Math.max(1, tout * 0.12) ? undefined : { x: (x0 + x1) / 2, y: (y0 + y1) / 2, hx: (x1 - x0) / 2, hy: (y1 - y0) / 2 };
}
type Plan = { qui: string[]; /** les deux ne tiennent pas : on cadre l'endroit où ils se touchent */ choc?: boolean; k: number; /** recul de la caméra, en mètres, dans l'axe du regard */ m: number; tout: Map<number, Boite | null> };
const MEMO = new WeakMap<object, Map<string, Plan>>(), GENS = ["nino", "elio", "n99", "bako", "g60", "g40"], SERRE = 2.3 /* on n'ouvre pas un gros plan plus que cela */;
const champ = (b: Boite): number => Math.max(b.hx / (A * LARGE), b.hy / HAUT);
/** L'endroit où deux corps se touchent : entre leurs bords les plus proches, en largeur ; la hauteur, celle des deux. */
const contact = (a: Boite, b: Boite): Boite => { const [g, d] = a.x < b.x ? [a, b] : [b, a], x = (g.x + g.hx + d.x - d.hx) / 2, bas = Math.min(a.y - a.hy, b.y - b.hy), haut = Math.max(a.y + a.hy, b.y + b.hy); return { x: Math.max(g.x, Math.min(d.x, x)), y: (bas + haut) / 2, hx: 0, hy: (haut - bas) / 2 }; };
const cadrer = (film: Donnees, cam: CamR, T: number, P: { qui: string[]; choc?: boolean }): Boite | undefined => {
  const f = (q: string[]) => boite(film, cam, T, q, (w) => points(film, T, w)); if (!P.choc) return P.qui.length ? f(P.qui) : undefined;
  const a = f([P.qui[0]]), b = f([P.qui[1]]); return a && b ? contact(a, b) : (a ?? b);
};

const reculer = (c: CamR, m: number): CamR => { if (!m) return c; const F = nor(sub(c.look, c.pos)); return { ...c, pos: [0, 1, 2].map((i) => (i === 1 ? Math.max(0.25, c.pos[1] - F[1] * m) : c.pos[i] - F[i] * m)) as V3 }; };
const RECULS = [0, 0.4, 0.8, 1.2, 1.7, 2.3, 3, 4];
type Caisse = { nom: string; film: Donnees; camF: (T: number) => CamR; Ta: number; Tb: number; vue?: Vue2 };
function lePlan(c: Caisse): Plan {
  const m = MEMO.get(c.film) ?? new Map<string, Plan>(); MEMO.set(c.film, m); let P = m.get(c.nom); if (P) return P;
  const E = [0.04, 0.2, 0.4, 0.6, 0.8, 0.96].map((q) => c.Ta + (c.Tb - c.Ta) * q), t0 = Math.max(...E.map((T) => Math.tan((c.camF(T).fov * Math.PI) / 360))), max = Math.min(CHAMP, SERRE * t0);
  const voir = (q: { qui: string[]; choc?: boolean }, m = 0) => E.map((T) => cadrer(c.film, reculer(c.camF(T), m), T, q)), besoin = (q: { qui: string[]; choc?: boolean }, m = 0): number => Math.max(0, ...voir(q, m).map((b) => (b ? champ(b) : 0)));
  const seuls = GENS.map((g) => { const b = voir({ qui: [g] }).filter((x): x is Boite => !!x); return { g, n: b.length, a: b.reduce((s, x) => s + x.hx * x.hy, 0) / 6 }; }).filter((x) => x.n >= 3).sort((a, b) => b.a - a.a), noms = seuls.map((x) => x.g);
  const deux = seuls.length > 1 && seuls[1].a > 0.1 * seuls[0].a, un = noms[0];
  const essais: Array<{ qui: string[]; choc?: boolean }> = c.vue?.qui ? [{ qui: c.vue.qui, choc: c.vue.choc }] : [...(noms.length > 2 ? [{ qui: noms }] : []), ...(deux ? [{ qui: noms.slice(0, 2) }, { qui: noms.slice(0, 2), choc: true }] : un ? [{ qui: [un] }, { qui: [`${un}:buste`] }, { qui: [`${un}:tete`] }] : [{ qui: [] }])];
  // d'abord ouvrir, ensuite reculer (à deux seulement : un gros plan reste un gros plan), enfin cadrer le contact
  const recul = (x: { qui: string[]; choc?: boolean }): number | undefined => (c.vue?.m !== undefined ? c.vue.m : x.choc ? 0.8 : (x.qui.length > 1 ? RECULS : [0]).find((m) => besoin(x, m) <= max));
  const q = essais.find((x) => recul(x) !== undefined) ?? essais[essais.length - 1], dm = recul(q) ?? (q.qui.length > 1 ? RECULS[RECULS.length - 1] : 0);
  const k = c.vue?.k ?? Math.max(q.qui.length ? 1 : 1.25, (q.choc ? max : Math.min(max, besoin(q, dm))) / t0);
  m.set(c.nom, (P = { ...q, k, m: dm, tout: new Map() })); return P;
}
const points = (film: Donnees, T: number, qui: string[]): V3[] => corps(film, T, qui, ACT!);
let ACT: Parameters<typeof corps>[3] | undefined;
export const brancherV2 = (f: Parameters<typeof corps>[3]): void => { ACT = f; };
/** La caméra du film, tournée vers les corps et ouverte pour l'écran vertical. */
function pivote(c: Caisse, T: number): CamR {
  const P = lePlan(c), cam = reculer(c.camF(T), P.m), v = c.vue, lire = (n: number): Boite | null => { let b = P.tout.get(n); if (b === undefined) P.tout.set(n, (b = cadrer(c.film, reculer(c.camF(n / 30), P.m), n / 30, P) ?? null)); return b; };
  const n0 = Math.round(T * 30), a = Math.ceil(c.Ta * 30 - 1e-4), z = Math.max(a, Math.floor(c.Tb * 30 + 1e-4)), L: Boite[] = []; for (let i = -6; i <= 6; i++) { const b = lire(Math.max(a, Math.min(z, n0 + i))); if (b) L.push(b); }
  const mx = L.length ? L.reduce((s, b) => s + b.x, 0) / L.length : 0, my = L.length ? L.reduce((s, b) => s + b.y, 0) / L.length : 0, th = Math.min(CHAMP * 1.15, Math.tan((cam.fov * Math.PI) / 360) * P.k);
  // le corps un peu au-dessus du milieu : les mots sont en bas de l'écran
  const F = nor(sub(cam.look, cam.pos)), R = nor(cro(F, [0, 1, 0])), U = cro(R, F), x = mx + (v?.l ?? 0) * th * A, y = my - 0.07 * th + (v?.t ?? 0) * th, d = Math.hypot(...sub(cam.look, cam.pos)) || 1, G = nor([0, 1, 2].map((i) => F[i] + R[i] * x + U[i] * y) as V3);
  return { ...cam, look: [0, 1, 2].map((i) => cam.pos[i] + G[i] * d) as V3, fov: (Math.atan(th) * 360) / Math.PI };
}

type PlanX = { id: string; film: string; scene: number; dt: number };
export const PLANS_EXTRAITS_V2: Record<string, PlanLong[]> = Object.fromEntries(Object.entries(PLANS as Record<string, PlanX[]>).map(([id, L]) => [id, L.map((q, i): PlanLong => {
  const p = PLANS_V2.find((w) => w.id === q.film)!, dernier = i === L.length - 1, vue: Vue2 | undefined = V2[id]?.[q.id] ?? (/^(QD|BD|QE|CD|OV)-/.test(q.film) ? undefined : V1[q.film] ? { ...V1[q.film], v1: true } : undefined);
  return { ...p, continu: undefined, vif: true, id: q.id, scene: q.scene, mot: 0, dt: q.dt, etat: (c: CtxGen) => {
    const d = c.data as Donnees, x = extrait(d)!, pf = planFilm(d, p.id)!, T = tFilm(d, c.T), a = pf.debut, n = Math.max(0.2, pf.fin - a);
    const film = (Tf: number): EtatA => { const e = p.etat({ p: Math.min(1, Math.max(0, (Tf - a) / n)), t: Tf - a, d: n, T: Tf, frame: Math.round(Tf * 30), mot: (w: number) => tempsMot(x.recit, x.minutage, p.scene, w) - a, data: x.film } as CtxGen); return ("cam" in e ? e : { cam: e }) as EtatA; };
    const s = film(T), o = s.cam as CamR, Ta = tFilm(d, c.T - c.t), Tb = tFilm(d, c.T - c.t + c.d - 0.04);
    const cam = vue && (vue.r || vue.film) ? camera(x.film, q.id, vue, s.cam as Cam, dernier ? 1 - (1 - c.p) * (1 - c.p) : lisse(c.p), Ta, Tb, T) : (pivote({ nom: q.id, film: x.film, camF: (t) => film(t).cam as CamR, Ta, Tb, vue }, T) as Cam);
    const net = s.cine?.focus as number | undefined, g = Math.hypot(...sub(o.look, o.pos)) || 1, N = [0, 1, 2].map((j) => o.pos[j] + ((o.look[j] - o.pos[j]) / g) * (net ?? g)) as V3; // le point net reste au même endroit du décor
    return { ...s, cam, ...(net === undefined ? {} : { cine: { ...s.cine, focus: Math.hypot(...sub(N, (cam as unknown as CamR).pos)) } }), texte: q.scene === 0 && c.T < 2.3 ? k01(c.T, -0.2, 0.05) * (1 - k01(c.T, 1.8, 2.0)) : 0 } as EtatA;
  } } as PlanLong;
})]));

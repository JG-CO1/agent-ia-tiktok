/**
 * Lieu « kinshasa » — la boxe, réglée au gant près : pieds plantés qui font de vrais pas, garde posée DEVANT le visage, coups qui suivent une trajectoire
 * dans le monde (armé, arc, contact sur le gant / la joue / les côtes de l'autre, retour), dos posé sur des cordes qui plient à l'endroit exact du corps,
 * encaissements, chute au ralenti. Tout est fonction de T. PUR (aucun DOM).
 */
import { acteur, type ActeurM, type Face, type Style } from "../../../atelier/persos";
import { tube, type ListeO } from "../../../atelier/dessin";
import { PI, alea, borne, k01, lisse, mel, pt, type M4, type Pose, type V3 } from "../../../fleurs/poses";
import { brasVers, jambeVers, mixP, squelette } from "../../../physique/mouvement";
import { RING } from "../../commun";

export type Sqm = ReturnType<typeof squelette>;
export const SOL = RING.h;
export const mel3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const plus = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const moins = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const unit = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const inv = (M: M4, p: V3): V3 => pt(M.clone().invert(), p);
/** Courbe de temps : [T vidéo, temps du combat], linéaire par morceaux (ralentis). */
export function temps(c: Array<[number, number]>, T: number): number {
  if (T <= c[0][0]) return c[0][1] + (T - c[0][0]);
  for (let i = 1; i < c.length; i++) if (T <= c[i][0]) return mel(c[i - 1][1], c[i][1], (T - c[i - 1][0]) / Math.max(1e-6, c[i][0] - c[i - 1][0]));
  const f = c[c.length - 1];
  return f[1] + (T - f[0]);
}

// ------------------------------------------------------------------ Coups
export type But = "gants" | "tete" | "flanc" | "vide" | /** touche l'avant-bras puis glisse dehors */ "glisse";
export type Frappe = {
  /** instant du contact */ t: number; de: string; cote: "g" | "d"; genre: "direct" | "crochet" | "uppercut"; but: But;
  /** 0,4 (jab) à 1,5 */ force?: number; /** durée de l'aller (s) */ aller?: number; /** décalage du point visé (repère de la tête adverse) */ dec?: V3; /** maintien au contact (s) */ tient?: number;
};
export type Boxe = {
  id: string; ech: number; style: Style; face: Face; ouv?: number;
  pos: (T: number) => V3; ry: (T: number) => number;
  /** bascule du corps autour des pieds (< 0 : en arrière, sur les cordes) */ rx?: number; torse?: number; roulis?: number; y?: number;
  /** la tête regarde ce point du monde */ regard?: V3; /** correction de la tête [lacet, tangage, roulis] */ tete?: V3;
  /** 0 = gants bas, 1 = menton protégé (yeux visibles), 1,6 = fermée devant le visage */ garde?: number;
  /** gants imposés (repère de la tête) */ gants?: { g?: V3; d?: V3 };
  /** écart latéral, décalage avant/arrière, avance des pieds */ large?: number; avance?: number; recul?: number;
  /** durée d'un cycle de pas */ cycle?: number; /** rebond (danse) 0..1 */ danse?: number; /** souffle 0..1 */ souffle?: number;
  /** amplitude des cordes : le corps recule sous les coups */ cordes?: boolean; plus?: ActeurM["plus"]; etat?: ActeurM["etat"];
};
const S = (c: "g" | "d") => (c === "g" ? 1 : -1);
/** 0 → 1 au contact, puis retour amorti. */
const imp = (u: number, r = 0.2) => (u < -0.02 ? 0 : lisse(borne((u + 0.02) / 0.06)) * Math.exp(-Math.max(0, u - 0.04) / r));
const ressort = (u: number, f = 15, r = 0.3) => (u < 0 ? 0 : Math.exp(-u / r) * Math.sin(u * f));

/** Effet cumulé des coups reçus : recul (u), torse, roulis, tête. */
export function recus(T: number, id: string, F: Frappe[]): { recul: number; torse: number; roulis: number; tete: V3; y: number; gants: number } {
  const r = { recul: 0, torse: 0, roulis: 0, tete: [0, 0, 0] as V3, y: 0, gants: 0 };
  for (const c of F) {
    if (c.de === id || T < c.t - 0.05 || T > c.t + 1.6) continue;
    const f = c.force ?? 0.8, s = S(c.cote), u = T - c.t, k = imp(u, 0.12 + 0.14 * f), z = ressort(u) * f;
    if (c.but === "vide") continue;
    if (c.but === "glisse") { r.recul += 0.05 * k; r.roulis += -s * 0.05 * k; r.tete[0] += s * 0.1 * k; continue; }
    if (c.but === "gants") { r.recul += (0.17 * k + 0.05 * z) * f; r.torse -= 0.05 * k * f; r.roulis += (c.genre === "crochet" ? s * 0.09 : 0) * k * f; r.tete[0] -= s * (c.genre === "crochet" ? 0.16 : 0.03) * k * f; r.tete[1] -= 0.1 * k * f; r.gants = Math.max(r.gants, k * f); continue; }
    if (c.but === "flanc") { r.recul += (0.12 * k + 0.04 * z) * f; r.torse += 0.16 * k * f; r.roulis -= s * 0.1 * k * f; r.y -= 0.05 * k * f; r.tete[1] += 0.12 * k * f; continue; }
    // tête : rejetée dans le sens du coup
    if (c.genre === "crochet") { r.tete[0] -= s * 0.75 * k * f; r.tete[2] += s * 0.36 * k * f; r.roulis += s * 0.16 * k * f; } else { r.tete[1] -= (c.genre === "uppercut" ? 0.62 : 0.46) * k * f; r.tete[0] -= s * 0.22 * k * f; }
    r.torse -= 0.2 * k * f; r.recul += 0.1 * k * f;
  }
  return r;
}
/** Où se pose le gant de celui qui frappe : repère de la tête ou du torse de l'autre. `e` = rapport des échelles. */
function cible(c: Frappe, sq: Sqm, e: number): V3 {
  const s = S(c.cote), g = 0.27 * e, d = c.dec ?? [0, 0, 0];
  const H = (p: V3) => pt(sq.tete, plus(p, d));
  if (c.but === "tete") return c.genre === "crochet" ? H([-s * (0.4 + g), 0.3, 0.12]) : c.genre === "uppercut" ? H([-s * 0.05, 0.04 - g * 0.6, 0.42 + g * 0.6]) : H([-s * 0.04, 0.3, 0.42 + g]);
  if (c.but === "flanc") return pt(sq.torse, plus(c.genre === "crochet" ? [-s * (0.86 + g), 0.42, 0.22] : [-s * 0.16, 0.46, 0.62 + g], d));
  if (c.but === "vide") return H([-s * 0.1, 0.35, 0.95]);
  return c.genre === "crochet" ? H([-s * (0.56 + g), 0.2, 0.5]) : H([-s * 0.22, 0.2, 0.86 + g]);
}

// ------------------------------------------------------------------ Pieds
/** Vrais pas : chaque pied reste planté, puis rejoint sa place quand le corps s'est déplacé. */
export function pieds(T: number, b: Boxe): { g: V3; d: V3; lev: number } {
  const C = b.cycle ?? 0.56, la = b.large ?? 0.29, av = b.avance ?? 0.24, re = b.recul ?? 0, e = b.ech;
  const chez = (t: number, c: 1 | -1): V3 => { const p = b.pos(t), r = b.ry(t), s = Math.sin(r), k = Math.cos(r), x = c * la, z = c * av + re; return [p[0] + (k * x + s * z) * e, p[1], p[2] + (-s * x + k * z) * e]; };
  let lev = 0;
  const un = (c: 1 | -1): V3 => {
    const o = c > 0 ? 0 : 0.5, ph = T / C + o, k = Math.floor(ph), u = ph - k, VOL = 0.38;
    const A = chez((k - 1 + 0.72 - o) * C, c), B = chez((k + 0.72 - o) * C, c), q = lisse(borne(u / VOL)), d = Math.hypot(B[0] - A[0], B[2] - A[2]);
    const h = u < VOL ? Math.sin((PI * u) / VOL) * Math.min(0.16, d * 0.55) : 0;
    lev = Math.max(lev, h);
    return [mel(A[0], B[0], q), mel(A[1], B[1], q) + h, mel(A[2], B[2], q)];
  };
  return { g: un(1), d: un(-1), lev };
}

// ------------------------------------------------------------------ Un boxeur
type Etage = { p: V3; ry: number; rx: number; pose: Pose; sq: Sqm; ech: number; r: ReturnType<typeof recus>; el: number };
/** Élan de celui qui frappe : armé 0..1, contact 0..1. */
function elan(T: number, c: Frappe): { a: number; k: number; u: number } {
  const m = c.aller ?? 0.15, u = T - c.t, tn = c.tient ?? 0.05;
  return { a: k01(T, c.t - m - 0.3, c.t - m) * (1 - k01(T, c.t - m, c.t - m * 0.35)), k: u < 0 ? borne(1 + u / m) ** 1.5 : 1 - k01(u, tn, tn + 0.32), u };
}
/** Corps sans les bras : position, bascule, tête, réactions, rotation des épaules des coups donnés. */
function etage(T: number, b: Boxe, F: Frappe[]): Etage {
  const r = recus(T, b.id, F), g = b.id.length * 1.7, so = b.souffle ?? 0.25, d = b.danse ?? 0;
  const res = Math.sin(T * mel(2.2, 6.5, so) + g) * mel(0.012, 0.045, so);
  let ry = b.ry(T), torse = (b.torse ?? 0.18) + r.torse + res, roulis = (b.roulis ?? 0) + r.roulis + 0.03 * Math.sin(T * 2.7 + g), rx = b.rx ?? 0, y = (b.y ?? -0.14) + r.y + d * 0.06 * Math.abs(Math.sin((PI * T) / ((b.cycle ?? 0.56) / 2)));
  let p = b.pos(T), dy = 0, el = 0;
  for (const c of F) {
    if (c.de !== b.id || T < c.t - 0.7 || T > c.t + 0.6) continue;
    const { a, k } = elan(T, c), s = S(c.cote), f = c.force ?? 0.8;
    dy += -s * ((c.genre === "crochet" ? 0.56 : 0.46) * k - 0.34 * a);
    torse += (c.but === "flanc" ? 0.3 : 0.17) * k * (0.6 + 0.4 * f) - 0.05 * a; y -= (c.but === "flanc" ? 0.12 : 0.05) * k + 0.05 * a;
    roulis += c.genre === "crochet" ? s * 0.07 * k : 0;
    const v = 0.13 * k * f - 0.06 * a; p = [p[0] + Math.sin(b.ry(T)) * v, p[1], p[2] + Math.cos(b.ry(T)) * v];
    el = Math.max(el, k);
  }
  if (r.recul) { const v = -(b.cordes ? 0.35 : 1) * r.recul; p = [p[0] + Math.sin(ry) * v, p[1], p[2] + Math.cos(ry) * v]; if (b.cordes) rx -= 0.4 * r.recul; }
  ry += borne(dy, -0.75, 0.75);
  const pose: Pose = { y, torse, roulis, tete: [0, 0, 0], bg: [0], bd: [0], jg: [0], jd: [0] };
  let sq = squelette(p, ry, pose, b.ech, rx), t: V3 = b.tete ?? [0, 0, 0];
  if (b.regard) { const q = moins(inv(sq.torse, b.regard), [0, 1.4, 0]); t = [t[0] + borne(Math.atan2(q[0], q[2]), -1.1, 1.1), t[1] + borne(-Math.atan2(q[1], Math.hypot(q[0], q[2])), -0.6, 0.7), t[2]]; }
  else t = [t[0], t[1] - torse - rx, t[2]];
  pose.tete = [borne(t[0] + r.tete[0], -1.3, 1.3), borne(t[1] + r.tete[1], -0.85, 0.75), borne(t[2] + r.tete[2], -0.6, 0.6)];
  sq = squelette(p, ry, pose, b.ech, rx);
  return { p, ry, rx, pose, sq, ech: b.ech, r, el };
}
/** Place du gant en garde (monde). */
function enGarde(T: number, b: Boxe, E: Etage, c: "g" | "d"): V3 {
  const s = S(c), h = b.garde ?? 0.8, g = b.id.length, w = b.style.carrure ?? 1, o = 0.025 * Math.sin(T * 3.3 + g + s);
  const imposé = b.gants?.[c];
  if (imposé) return pt(E.sq.tete, plus(imposé, [0, o, 0]));
  const bas = pt(E.sq.torse, [s * 0.46, 0.5 + o, 0.5 * w]), men = pt(E.sq.tete, [s * 0.36, -0.02 + o, 0.6]), fer = pt(E.sq.tete, [s * 0.27, 0.27 + o, 0.68]);
  let q = h <= 1 ? mel3(bas, men, h) : mel3(men, fer, (h - 1) / 0.6);
  if (E.r.gants) q = plus(q, [-Math.sin(E.ry) * 0.12 * E.r.gants, 0, -Math.cos(E.ry) * 0.12 * E.r.gants]);
  return q;
}
function gant(T: number, b: Boxe, E: Etage, c: "g" | "d", F: Frappe[], autre: Etage | null): V3 {
  let G = enGarde(T, b, E, c);
  if (!autre) return G;
  for (const f of F) {
    if (f.de !== b.id || f.cote !== c || T < f.t - 0.7 || T > f.t + 0.6) continue;
    const s = S(c), m = f.aller ?? 0.15, u = T - f.t, tn = f.tient ?? 0.05, C = cible(f, autre.sq, b.ech / autre.ech), ep = pt(E.sq.torse, [s * 0.68, 0.9, 0]);
    const n = unit(moins(C, ep)), lat: V3 = [Math.cos(E.ry) * s, 0, -Math.sin(E.ry) * s];
    const W: V3 = f.genre === "crochet" ? plus(plus(plus(ep, lat, 0.42 * b.ech), n, 0.1), [0, -0.05, 0]) : f.genre === "uppercut" ? plus(plus(ep, n, 0.3), [0, -0.62 * b.ech, 0]) : plus(plus(G, n, -0.24), [0, 0.02, 0]);
    const a = k01(T, f.t - m - 0.3, f.t - m);
    let q: V3;
    if (u < -m) q = mel3(G, W, a);
    else if (u < 0) {
      const v = borne(1 + u / m) ** 1.45, P = f.genre === "crochet" ? plus(mel3(W, C, 0.55), lat, 0.5 * b.ech) : f.genre === "uppercut" ? plus(mel3(W, C, 0.6), [0, -0.35, 0]) : mel3(W, C, 0.5);
      const A = mel3(W, P, v), B = mel3(P, C, v);
      q = mel3(A, B, v);
    } else {
      let X = C;
      if (f.but === "glisse") X = plus(plus(C, lat, -0.55 * lisse(u / 0.34)), n, 0.42 * lisse(u / 0.34));
      q = mel3(X, G, k01(u, tn + (f.but === "glisse" ? 0.22 : 0), tn + (f.but === "glisse" ? 0.55 : 0.34)));
    }
    G = q;
  }
  return G;
}
function finir(T: number, b: Boxe, E: Etage, F: Frappe[], autre: Etage | null): ActeurM {
  const pose = { ...E.pose };
  pose.bg = brasVers(E.sq, "g", gant(T, b, E, "g", F, autre)).m;
  pose.bd = brasVers(E.sq, "d", gant(T, b, E, "d", F, autre)).m;
  const q = pieds(T, b);
  pose.jg = jambeVers(E.sq, "g", q.g); pose.jd = jambeVers(E.sq, "d", q.d); pose.pg = 0; pose.pd = 0;
  const vers = [...new Set(F.filter((c) => c.de !== b.id).map((c) => c.de))];
  return acteur(b.id, E.p, E.ry, b.ech, pose, b.style, b.face, { rx: E.rx, ouv: b.ouv ?? 0, plus: b.plus, etat: { glisse: true, recule: true, touche: vers, ...(b.etat ?? {}) } });
}
export const seul = (T: number, b: Boxe): ActeurM => finir(T, b, etage(T, b, []), [], null);
/** Deux boxeurs et leurs échanges : chacun vise le corps réel de l'autre. */
export function duo(T: number, a: Boxe, b: Boxe, F: Frappe[]): [ActeurM, ActeurM] {
  const A = etage(T, a, F), B = etage(T, b, F);
  const FA = F.map((c) => (c.de === a.id ? c : { ...c, de: b.id })), FB = FA;
  const ra = finir(T, a, A, FA, B), rb = finir(T, b, B, FB, A);
  ra.etat!.touche = [b.id]; rb.etat!.touche = [a.id];
  return [ra, rb];
}
/** Position du gant au contact (pour les gouttes, la caméra). */
export const gantDe = (a: ActeurM, c: "g" | "d"): V3 => pt(c === "g" ? a.sq.coudeG : a.sq.coudeD, [0, -0.52, 0.03]);
export const teteDe = (a: ActeurM): V3 => pt(a.sq.tete, [0, 0.4, 0]);

// ------------------------------------------------------------------ Chute au ralenti
/**
 * Il bascule en arrière d'un bloc, comme un arbre : genoux qui cèdent, bras qui s'envolent, dos sur le tapis à `t1`. `dep` = pose au départ (bras compris).
 */
export function chuteLente(T: number, t0: number, t1: number, p: V3, ry: number, ech: number, dep: Pose, w = 1.2): { p: V3; pose: Pose; rx: number; aTerre: boolean; posture?: "couche" } {
  const u = borne((T - t0) / (t1 - t0)), v = T - t1, k = u ** 2.1, reb = v > 0 ? Math.exp(-v / 0.13) * Math.abs(Math.sin(v * 15)) : 0;
  const rx = -(PI / 2) * k + 0.1 * reb;
  const pli = Math.sin(PI * borne(u / 0.86)) * 0.9;
  const vol: Pose = { y: -0.16 * pli, torse: 0.12 + 0.1 * pli, roulis: 0.06, tete: [0.3, 0.1 - 0.35 * pli, 0.16], bg: [-0.15, 1.05, -0.35], bd: [-0.4, 1.05, -0.5], jg: [-0.62 * pli, 0.1, 0.95 * pli], jd: [-0.3 * pli, 0.12, 0.6 * pli] };
  const sol: Pose = { y: 0, torse: 0.02, roulis: 0, tete: [0.42, 0.3, 0.05], bg: [-0.1, 1.2, -0.35], bd: [-0.12, 1.0, -0.55], jg: [-0.1, 0.16, 0.2], jd: [-0.5, 0.12, 0.95] };
  let pose = mixP(dep, vol, k01(u, 0, 0.45));
  pose = mixP(pose, sol, k01(T, t1 - 0.1, t1 + 0.16));
  return { p: [p[0], p[1] + 0.29 * w * ech * k01(u, 0.3, 1) + 0.05 * reb, p[2]], pose, rx, aTerre: u >= 1, posture: u > 0.55 ? "couche" : undefined };
}

// ------------------------------------------------------------------ Cordes souples
export type Pli = { cote: 0 | 1 | 2 | 3; u: number; /** enfoncement par corde, de bas en haut */ d: [number, number, number] };
export const HAUTEURS: [number, number, number] = [0.55, 1.18, 1.8];
/** Enfoncement exact des trois cordes derrière un dos (côté −x du ring). */
export function pliDos(a: ActeurM, r = RING.r + 0.32): Pli {
  const w = (a.style.carrure ?? 1) * 0.26, d: [number, number, number] = [0, 0, 0];
  let u = a.p[2];
  HAUTEURS.forEach((h, i) => {
    let m = 0;
    for (let k = 0; k <= 14; k++) { const s = k / 14, q = pt(a.sq.torse, [0, s * 1.12 - 0.12, -w - 0.03]); if (Math.abs(q[1] - SOL - h) < 0.09) { const e = -q[0] - r; if (e > m) { m = e; u = q[2]; } } }
    d[i] = m;
  });
  d[2] = Math.max(d[2], d[1] * 0.9);
  return { cote: 3, u, d };
}
/** Trois cordes gainées, attaches verticales, vibration après chaque choc (`vib` 0..1). */
export function cordesSouples(L: ListeO, T: number, plis: Pli[], CO: string[], vib = 0): void {
  const r = RING.r + 0.32, N = 22;
  for (let s = 0 as 0 | 1 | 2 | 3; s < 4; s = (s + 1) as 0 | 1 | 2 | 3) {
    const col: V3[][] = [];
    for (let q = 0; q < 3; q++) {
      const P: V3[] = [];
      for (let i = 0; i <= N; i++) {
        const u = -r + (2 * r * i) / N;
        let d = 0, v = -0.03 * (1 - (u / r) ** 2) + (0.004 + 0.05 * vib) * Math.sin(T * 34 + q * 1.3 + s) * Math.sin((PI * i) / N);
        for (const a of plis) if (a.cote === s) {
          const e = Math.abs(u - a.u), pl = 0.5; // largeur du dos : la corde épouse le corps puis file droit vers les poteaux
          const w = e < pl ? 1 : u < a.u ? (u + r) / Math.max(0.2, a.u - pl + r) : (r - u) / Math.max(0.2, r - a.u - pl);
          d += a.d[q] * Math.max(0, w); v -= 0.16 * a.d[q] * Math.max(0, w);
        }
        const y = SOL + HAUTEURS[q] + v;
        P.push(s === 0 ? [u, y, -r - d] : s === 1 ? [r + d, y, u] : s === 2 ? [u, y, r + d] : [-r - d, y, u]);
      }
      for (let i = 0; i < N; i++) tube(L, P[i], P[i + 1], 0.095, CO[q % CO.length], "tissu");
      col.push(P);
    }
    for (const i of [7, 15]) for (let q = 0; q < 2; q++) tube(L, col[q][i], col[q + 1][i], 0.035, "#D8D2C4", "tissu");
  }
}
export { alea };

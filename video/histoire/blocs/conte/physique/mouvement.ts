/**
 * Physique des mondes en blocs — le MOUVEMENT : trajets qui contournent les obstacles, pas posés au sol (aucun patinage), distance entre les
 * gens, portes qui s'ouvrent avant le passage, assise exacte, mains qui touchent vraiment l'objet, regards, poids, anticipation, recul.
 * Fichier PUR : tout est fonction du temps de la vidéo (T), jamais d'horloge ni de hasard non semé. Mode d'emploi : docs/PHYSIQUE-3D.md.
 */
import { HANCHE, PI, borne, debout, k01, lisse, mel, mixM, mixP as mixP0, pt, squelette as squelette0, tr, type M4, type Mb, type Pose, type Sq, type V3 } from "../fleurs/poses";
import { RAYON, type Boite } from "./corps";

export type P2 = [number, number];
const CUISSE = 0.475;
/** genou → cheville ; la chaussure fait le reste */
const TIBIA = 0.34;
export const CHEVILLE = 0.135;
const BRAS = 0.4;
const AVANT = 0.5;

// ------------------------------------------------------------------ Squelette à chevilles
/** Squelette des mondes « physique » : celui du dépôt + deux pieds articulés à la cheville (à plat au sol si la pose donne `pg` / `pd`). */
export function squelette(p: V3, ry: number, pose: Pose, ech = 1, rx = 0): Sq & { piedG: M4; piedD: M4 } {
  const sq = squelette0(p, ry, pose, ech, rx);
  const pied = (g: M4, t?: number) => (t === undefined ? tr(g, [0, -TIBIA, 0]) : tr(null, pt(g, [0, -TIBIA, 0]), [t, ry, 0], ech, "YXZ"));
  return { ...sq, piedG: pied(sq.genouG, pose.pg), piedD: pied(sq.genouD, pose.pd) };
}
/** Mélange de deux poses, pieds compris. */
export function mixP(a: Pose, b: Pose, k: number): Pose {
  if (k <= 0.001) return a;
  if (k >= 0.999) return b;
  return { ...mixP0(a, b, k), pg: a.pg === undefined && b.pg === undefined ? undefined : mel(a.pg ?? 0, b.pg ?? 0, k), pd: a.pd === undefined && b.pd === undefined ? undefined : mel(a.pd ?? 0, b.pd ?? 0, k) };
}

// ------------------------------------------------------------------ Cinématique inverse
/** Angles [x, z, pli] d'un membre à deux os (l1, l2) dont le bout doit atteindre `d` (repère de l'attache) ; `sens` = signe du pli. */
function deuxOs(d: V3, l1: number, l2: number, sens: 1 | -1, cote: 1 | -1): Mb {
  const max = l1 + l2 - 0.004;
  const l = Math.hypot(d[0], d[1], d[2]) || 1e-6;
  const e = Math.min(1, max / l);
  const [x, y, z] = [d[0] * e, d[1] * e, d[2] * e];
  const l2d = Math.max(0.08, Math.min(max, l));
  const pli = sens * Math.acos(borne((l2d * l2d - l1 * l1 - l2 * l2) / (2 * l1 * l2), -1, 1));
  const vy = -l1 - l2 * Math.cos(pli);
  const vz = -l2 * Math.sin(pli);
  const rz = Math.asin(borne(-x / (Math.abs(vy) < 1e-3 ? -1e-3 : vy), -0.95, 0.95));
  const rx = Math.atan2(z, y) - Math.atan2(vz, Math.cos(rz) * vy);
  return [Math.atan2(Math.sin(rx), Math.cos(rx)), cote * rz, pli];
}
const local = (M: M4, p: V3): V3 => pt(M.clone().invert(), p);
/** Bras qui pose la main sur le point `cible` (monde). Renvoie aussi l'écart restant (0 = la main touche). */
export function brasVers(sq: Sq, cote: "g" | "d", cible: V3): { m: Mb; ecart: number } {
  const c = cote === "g" ? 1 : -1;
  const q = local(sq.torse, cible);
  const d: V3 = [q[0] - c * 0.68, q[1] - 0.9, q[2]];
  const k = Math.hypot(sq.torse.elements[0], sq.torse.elements[1], sq.torse.elements[2]);
  return { m: deuxOs(d, BRAS, AVANT, -1, c), ecart: Math.max(0, Math.hypot(...d) - BRAS - AVANT) * k };
}
/** Pose dont la ou les mains touchent des points du monde (`k` 0..1 : approche progressive, main partie de la pose d'origine). */
export function saisir(p: V3, ry: number, ech: number, pose: Pose, mains: { g?: V3; d?: V3 }, k = 1, rx = 0): Pose {
  if (k <= 0.001) return pose;
  const sq = squelette(p, ry, pose, ech, rx);
  const r = { ...pose };
  if (mains.g) r.bg = mixM(pose.bg, brasVers(sq, "g", mains.g).m, lisse(k));
  if (mains.d) r.bd = mixM(pose.bd, brasVers(sq, "d", mains.d).m, lisse(k));
  return r;
}
/** Où se trouve le bout de la main (monde) : pour poser un objet DANS la main. */
export const mainDe = (sq: Sq, cote: "g" | "d"): M4 => tr(cote === "g" ? sq.coudeG : sq.coudeD, [0, -AVANT, 0]);
/** Jambe dont la semelle (pied à plat) est au point `cible` (monde). */
export function jambeVers(sq: Sq, cote: "g" | "d", cible: V3): Mb {
  const c = cote === "g" ? 1 : -1;
  const e = Math.hypot(sq.racine.elements[0], sq.racine.elements[1], sq.racine.elements[2]);
  const q = local(sq.bassin, [cible[0], cible[1] + CHEVILLE * e, cible[2]]);
  return deuxOs([q[0] - c * 0.23, q[1], q[2]], CUISSE, TIBIA, 1, c);
}

// ------------------------------------------------------------------ Routeur
/** Obstacles au sol : rectangles orientés des solides plus hauts qu'une marche, gonflés du rayon du corps. */
export type Obstacle = { x: number; z: number; ux: number; uz: number; a: number; b: number };
export function obstacles(S: Boite[], y = 0, rayon = RAYON): Obstacle[] {
  const r: Obstacle[] = [];
  for (const b of S) {
    const haut = b.c[1] + b.h[0] * Math.abs(b.ax[0][1]) + b.h[1] * Math.abs(b.ax[1][1]) + b.h[2] * Math.abs(b.ax[2][1]);
    const bas = 2 * b.c[1] - haut;
    if (haut < y + 0.35 || bas > y + 2.7) continue; // enjambé, ou au-dessus de la tête
    // axe horizontal le plus long
    const i = [0, 1, 2].filter((k) => Math.abs(b.ax[k][1]) < 0.7).sort((m, n) => b.h[n] - b.h[m])[0] ?? 0;
    const l = Math.hypot(b.ax[i][0], b.ax[i][2]) || 1;
    const ux = b.ax[i][0] / l, uz = b.ax[i][2] / l;
    let a = 0, c = 0;
    for (let k = 0; k < 3; k++) {
      a += b.h[k] * Math.abs(b.ax[k][0] * ux + b.ax[k][2] * uz);
      c += b.h[k] * Math.abs(-b.ax[k][0] * uz + b.ax[k][2] * ux);
    }
    r.push({ x: b.c[0], z: b.c[2], ux, uz, a: a + rayon, b: c + rayon });
  }
  return r;
}
const dedans = (o: Obstacle, x: number, z: number, m = 0) => {
  const dx = x - o.x, dz = z - o.z;
  return Math.abs(dx * o.ux + dz * o.uz) < o.a + m && Math.abs(-dx * o.uz + dz * o.ux) < o.b + m;
};
const libre = (O: Obstacle[], a: P2, b: P2): boolean => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const n = Math.max(2, Math.ceil(l / 0.12));
  for (let i = 0; i <= n; i++) {
    const x = mel(a[0], b[0], i / n), z = mel(a[1], b[1], i / n);
    for (const o of O) if (dedans(o, x, z)) return false;
  }
  return true;
};
/**
 * Chemin de `a` à `b` qui contourne les obstacles (graphe des coins + Dijkstra). Les extrémités DANS un obstacle (devant un comptoir, assis)
 * sont tolérées : l'obstacle qui les contient est ignoré. Renvoie la ligne droite si rien ne gêne.
 */
export function route(a: P2, b: P2, O: Obstacle[]): P2[] {
  const G = O.filter((o) => !dedans(o, a[0], a[1], -0.02) && !dedans(o, b[0], b[1], -0.02));
  if (libre(G, a, b)) return [a, b];
  const N: P2[] = [a, b];
  for (const o of G)
    for (const s of [-1, 1])
      for (const t of [-1, 1]) {
        const p: P2 = [o.x + s * (o.a + 0.06) * o.ux - t * (o.b + 0.06) * o.uz, o.z + s * (o.a + 0.06) * o.uz + t * (o.b + 0.06) * o.ux];
        if (!G.some((q) => dedans(q, p[0], p[1]))) N.push(p);
      }
  const d = N.map(() => Infinity);
  const prec = N.map(() => -1);
  const vu = N.map(() => false);
  d[0] = 0;
  for (;;) {
    let i = -1;
    for (let k = 0; k < N.length; k++) if (!vu[k] && d[k] < Infinity && (i < 0 || d[k] < d[i])) i = k;
    if (i < 0 || i === 1) break;
    vu[i] = true;
    for (let k = 0; k < N.length; k++) {
      if (vu[k]) continue;
      const l = d[i] + Math.hypot(N[k][0] - N[i][0], N[k][1] - N[i][1]);
      if (l < d[k] && libre(G, N[i], N[k])) {
        d[k] = l;
        prec[k] = i;
      }
    }
  }
  if (prec[1] < 0) return [a, b];
  const r: P2[] = [];
  for (let i = 1; i >= 0; i = prec[i]) r.unshift(N[i]);
  return r;
}

// ------------------------------------------------------------------ Trajets
/** Trajet chronométré : départ à `t0`, vitesse de croisière `v` (u/s : marche 2 à 2,6, pressé 3,4, course 5), départ et arrêt en douceur. */
export type Trajet = { pts: P2[]; cum: number[]; l: number; t0: number; t1: number; v: number; acc: number; ry0: number; ryFin?: number };
export function trajet(pts: P2[], t0: number, v = 2.3, o: { ry0?: number; ryFin?: number; arrivee?: number } = {}): Trajet {
  // coins adoucis : on coupe chaque angle par une petite courbe
  const q: P2[] = [];
  pts.forEach((p, i) => {
    if (i === 0 || i === pts.length - 1) return void q.push(p);
    const a = pts[i - 1], b = pts[i + 1];
    const la = Math.hypot(p[0] - a[0], p[1] - a[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]);
    const r = Math.min(0.55, la / 2, lb / 2);
    const A: P2 = [p[0] + ((a[0] - p[0]) / la) * r, p[1] + ((a[1] - p[1]) / la) * r];
    const B: P2 = [p[0] + ((b[0] - p[0]) / lb) * r, p[1] + ((b[1] - p[1]) / lb) * r];
    for (let k = 0; k <= 6; k++) {
      const u = k / 6;
      q.push([(1 - u) * (1 - u) * A[0] + 2 * u * (1 - u) * p[0] + u * u * B[0], (1 - u) * (1 - u) * A[1] + 2 * u * (1 - u) * p[1] + u * u * B[1]]);
    }
  });
  const cum = [0];
  for (let i = 1; i < q.length; i++) cum.push(cum[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]));
  const l = cum[cum.length - 1];
  const acc = 0.32; // s de mise en route et d'arrêt
  let vit = v;
  if (o.arrivee !== undefined) vit = l / Math.max(0.2, o.arrivee - t0 - acc);
  return { pts: q, cum, l, t0, t1: t0 + l / Math.max(0.05, vit) + acc, v: vit, acc, ry0: o.ry0 ?? cap(q, cum, 0.05), ryFin: o.ryFin };
}
/** Distance parcourue à T (accélération et freinage doux). */
export function parcouru(j: Trajet, T: number): number {
  const u = T - j.t0, D = j.t1 - j.t0, a = j.acc;
  if (u <= 0) return 0;
  if (u >= D) return j.l;
  const v = j.l / Math.max(1e-4, D - a);
  if (u < a) return (v * u * u) / (2 * a);
  if (u > D - a) return j.l - (v * (D - u) * (D - u)) / (2 * a);
  return v * (u - a / 2);
}
function surTrajet(q: P2[], cum: number[], s: number): P2 {
  let i = 1;
  while (i < cum.length - 1 && cum[i] < s) i++;
  const k = borne((s - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]));
  return [mel(q[i - 1][0], q[i][0], k), mel(q[i - 1][1], q[i][1], k)];
}
function cap(q: P2[], cum: number[], s: number): number {
  const l = cum[cum.length - 1];
  const a = surTrajet(q, cum, Math.max(0, Math.min(l, s) - 0.25)), b = surTrajet(q, cum, Math.min(l, Math.max(0, s) + 0.25));
  return Math.atan2(b[0] - a[0], b[1] - a[1]);
}
/** Écart d'angle le plus court, et mélange d'angles. */
export const angle = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
export const melAngle = (a: number, b: number, k: number) => a + angle(b - a) * k;

export type Marche = { p: V3; ry: number; pose: Pose; s: number; v: number; enMarche: boolean };
/**
 * Personnage qui suit un trajet, PIEDS POSÉS : chaque pied reste fixe au sol pendant l'appui, l'autre passe devant (cinématique inverse), le bassin
 * monte et descend, les bras balancent à l'opposé, le corps est tourné vers la marche. Avant et après : debout, tourné vers `ryFin`.
 * `sol(x, z)` = hauteur du terrain ; `amp` = ampleur des bras ; `base` = pose du haut du corps à garder (porter un sac, tenir un téléphone).
 */
export function suit(j: Trajet, T: number, ech = 1, sol: (x: number, z: number) => number = () => 0, o: { amp?: number; g?: number; haut?: Partial<Pose>; regard?: V3 } = {}): Marche {
  const m = allure(j, T, ech, sol, o);
  if (!m.pieds) return m;
  // bassin lissé sur 5 images : aucune secousse au changement de pied d'appui
  let h = 0, w = 0;
  const marches = Math.abs(sol(m.pieds[0][0], m.pieds[0][2]) - sol(m.pieds[1][0], m.pieds[1][2])) + Math.abs(m.p[1] - sol(m.p[0], m.p[2])) > 0.01; // escalier, pente : lissage plus long
  for (let i = -3; i <= 3; i++) {
    const q = allure(j, T + i / (marches ? 22 : 45), ech, sol, o);
    const k = 4 - Math.abs(i);
    h += k * (q.p[1] + (q.pose.y ?? 0) * ech);
    w += k;
  }
  const pose = { ...m.pose, y: (h / w - m.p[1]) / ech - 0.008 };
  const sq = squelette(m.p, m.ry, pose, ech);
  pose.jg = jambeVers(sq, "g", m.pieds[0]);
  pose.jd = jambeVers(sq, "d", m.pieds[1]);
  return { p: m.p, ry: m.ry, pose, s: m.s, v: m.v, enMarche: m.enMarche };
}
function allure(j: Trajet, T: number, ech: number, sol: (x: number, z: number) => number, o: { amp?: number; g?: number; haut?: Partial<Pose>; regard?: V3 }): Marche & { pieds?: [V3, V3] } {
  const s = parcouru(j, T);
  const [x, z] = surTrajet(j.pts, j.cum, s);
  const en = T > j.t0 && T < j.t1;
  const vit = en ? (parcouru(j, T + 1 / 60) - parcouru(j, T - 1 / 60)) * 30 : 0;
  // le corps se tourne vers la marche en 0,3 s, puis vers `ryFin` à l'arrivée
  let ry = melAngle(j.ry0, cap(j.pts, j.cum, s), k01(T, j.t0 - 0.12, j.t0 + 0.22));
  if (j.ryFin !== undefined) ry = melAngle(ry, j.ryFin, k01(T, j.t1 - 0.25, j.t1 + 0.2));
  // longueur d'un pas, ajustée pour finir le trajet pieds joints ; le premier pas est un demi-pas
  const n0 = 0.62 * ech * borne(0.72 + 0.13 * j.v, 0.7, 1.55);
  const n = j.l > 1.2 * n0 ? j.l / (Math.round(j.l / n0 - 0.5) + 0.5) : n0;
  // sur un escalier, le corps monte régulièrement : hauteur moyenne du sol sur un pas
  let y = 0;
  for (let i = -3; i <= 3; i++) {
    const q = surTrajet(j.pts, j.cum, borne(s + (i / 3) * 0.6 * n, 0, j.l));
    y += sol(q[0], q[1]) / 7;
  }
  y = Math.max(y, sol(x, z) - 0.12 * ech);
  const p: V3 = [x, y, z];
  const repos: Pose = { ...debout(T, o.g ?? 0), pg: 0, pd: 0 };
  const am = (o.amp ?? 1) * borne(0.55 + 0.2 * j.v, 0.5, 1.5);
  if (T <= j.t0 || T > j.t1 + 0.24) {
    const q = plante([x, sol(x, z), z], ry, ech, { ...repos, y: -0.015, ...o.haut });
    if (o.regard) q.tete = regarde(p, ry, ech, o.regard, 1);
    return { p: [x, sol(x, z), z], ry, pose: q, s, v: 0, enMarche: false };
  }
  // phase φ : un pas par unité ; S(φ) = distance parcourue à la phase φ
  const VOL = 0.84;
  const S = (f: number) => (f <= 0 ? 0 : f < 1 ? 0.5 * n * f : 0.5 * n + (f - 1) * n);
  const f = s < 0.5 * n ? s / (0.5 * n) : 1 + (s - 0.5 * n) / n;
  type Pied = { p: V3; t: number; appui: number };
  const pied = (c: 1 | -1): Pied => {
    const dec = c > 0 ? 0 : 1; // le gauche vole aux phases paires, le droit aux phases impaires
    const m = Math.floor((f - dec) / 2);
    const u = f - dec - 2 * m; // 0..VOL : en l'air ; ensuite : posé
    const pose = (k: number) => (k < 0 ? 0 : Math.min(j.l, (S(2 * k + dec + VOL) + S(2 * k + dec + 2)) / 2));
    const a = pose(m - 1), b = pose(m);
    const e = lisse(borne(u / VOL));
    const d = mel(a, b, e);
    const [fx, fz] = surTrajet(j.pts, j.cum, d);
    const cp = d <= 0.01 ? mel(ry, cap(j.pts, j.cum, 0), 0) : cap(j.pts, j.cum, d);
    const ec = 0.2 * ech * c;
    const X = fx + Math.cos(cp) * ec, Z = fz - Math.sin(cp) * ec;
    const vol = b - a > 0.02 ? borne(u / VOL) : 1;
    const h = Math.sin(PI * vol) * (0.1 + 0.05 * j.v) * ech;
    // un pied en l'air passe au-dessus de l'arête de la marche suivante
    const av = surTrajet(j.pts, j.cum, borne(d + 0.3 * ech, 0, j.l)), ar = surTrajet(j.pts, j.cum, borne(d - 0.3 * ech, 0, j.l));
    const Y = vol > 0 && vol < 1 ? mel(sol(X, Z), Math.max(sol(X, Z), sol(av[0], av[1]), sol(ar[0], ar[1])), Math.min(1, Math.sin(PI * vol) * 2.2)) : sol(X, Z);
    return { p: [X, Y + h, Z], t: vol < 1 ? 0.55 * Math.sin(PI * borne(vol / 0.55)) - 0.28 * Math.sin(PI * borne((vol - 0.55) / 0.45)) : 0, appui: vol >= 1 ? 1 : 1 - lisse(borne(vol / 0.3)) + lisse(borne((vol - 0.8) / 0.2)) };
  };
  const [G, D] = [pied(1), pied(-1)];
  // fin du trajet : les deux pieds reviennent sous le corps
  const fin = k01(T, j.t1 - 0.06, j.t1 + 0.24);
  const rap = (q: Pied, c: 1 | -1): V3 => {
    const X = x + Math.cos(ry) * 0.23 * ech * c, Z = z - Math.sin(ry) * 0.23 * ech * c;
    const loin = Math.hypot(q.p[0] - X, q.p[2] - Z) > 0.05 ? 1 : 0;
    return [mel(q.p[0], X, fin), mel(q.p[1], sol(X, Z), fin) + Math.sin(PI * fin) * 0.06 * ech * loin, mel(q.p[2], Z, fin)];
  };
  const [g, d] = [rap(G, 1), rap(D, -1)];
  // pendule inversé : le bassin passe au plus haut quand la jambe d'appui est droite, au plus bas quand les jambes sont écartées
  const chute = (q: V3, w: number) => {
    const r = Math.min(0.7, Math.hypot(q[0] - x, q[2] - z) / ech);
    return w * (0.945 - Math.sqrt(0.945 * 0.945 - r * r) + (y - q[1]) / ech);
  };
  const y0 = -0.005 - Math.max(0.01, chute(g, G.appui), chute(d, D.appui)) - 0.012 * borne(j.v - 2, 0, 3);
  const bal = Math.sin((f - 0.42) * PI) * borne(vit / 1.2);
  const pose: Pose = {
    ...repos,
    y: Math.max(-0.42, y0),
    torse: 0.03 + 0.022 * vit * borne(j.v / 3, 0.6, 1.6),
    roulis: 0.025 * bal,
    tete: [0, -0.02, -0.02 * bal],
    bg: [repos.bg[0] + 0.5 * am * bal, 0.06, -0.12 - 0.12 * am],
    bd: [repos.bd[0] - 0.5 * am * bal, 0.06, -0.12 - 0.12 * am],
    pg: G.t * (1 - fin),
    pd: D.t * (1 - fin),
    ...o.haut,
  };
  if (o.regard) pose.tete = regarde(p, ry, ech, o.regard, 1);
  return { p, ry, pose, s, v: vit, enMarche: en, pieds: [g, d] };
}
/** Pieds plantés : la pose donnée, mais les semelles restent exactement au sol sous le corps (piétinement sur place interdit). */
export function plante(p: V3, ry: number, ech: number, pose: Pose, ecart = 0.23): Pose {
  const sq = squelette(p, ry, pose, ech);
  const q = (c: 1 | -1): V3 => [p[0] + Math.cos(ry) * ecart * ech * c, p[1], p[2] - Math.sin(ry) * ecart * ech * c];
  return { ...pose, jg: jambeVers(sq, "g", q(1)), jd: jambeVers(sq, "d", q(-1)), pg: 0, pd: 0 };
}

// ------------------------------------------------------------------ Entre les gens
/**
 * Écarte les gens qui se gênent : décalages au sol, symétriques, continus dans le temps (fonction des seules positions). `fixe` = ne bouge pas (assis,
 * héros), `lies` = paires dont le contact est voulu. À appliquer aux positions AVANT de calculer les poses.
 */
export function ecarte<T extends { id: string; p: V3; ech?: number; fixe?: boolean }>(gens: T[], dist = 1.0, lies: Array<[string, string]> = []): T[] {
  const q = gens.map((g) => [g.p[0], g.p[2]] as P2);
  const lie = (a: string, b: string) => lies.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
  for (let it = 0; it < 8; it++)
    for (let i = 0; i < q.length; i++)
      for (let k = i + 1; k < q.length; k++) {
        if ((gens[i].fixe && gens[k].fixe) || lie(gens[i].id, gens[k].id) || Math.abs(gens[i].p[1] - gens[k].p[1]) > 2) continue;
        const m = (dist * ((gens[i].ech ?? 1) + (gens[k].ech ?? 1))) / 2;
        let dx = q[k][0] - q[i][0], dz = q[k][1] - q[i][1];
        const l = Math.hypot(dx, dz);
        if (l >= m) continue;
        if (l < 1e-3) [dx, dz] = [1, 0.3]; // confondus : toujours le même côté
        const e = (m - l) / (l || 1);
        const [a, b] = gens[i].fixe ? [0, 1] : gens[k].fixe ? [1, 0] : [0.5, 0.5];
        q[i][0] -= dx * e * a; q[i][1] -= dz * e * a;
        q[k][0] += dx * e * b; q[k][1] += dz * e * b;
      }
  return gens.map((g, i) => ({ ...g, p: [q[i][0], g.p[1], q[i][1]] as V3 }));
}
/** File indienne : le n-ième suit le même trajet, `n × pas` secondes après (espacement constant, personne ne se traverse). */
export const enFile = (pts: P2[], t0: number, v: number, n: number, ecart = 1.35, o: Parameters<typeof trajet>[3] = {}): Trajet => trajet(pts, t0 + (n * ecart) / v, v, o);
/** Ouverture d'une porte (0..1) : ouverte 0,35 s AVANT chaque passage, refermée 0,5 s après. */
export function porte(T: number, passages: Array<[number, number]>, avant = 0.35, apres = 0.5): number {
  let k = 0;
  for (const [a, b] of passages) k = Math.max(k, k01(T, a - avant - 0.45, a - avant) * (1 - k01(T, b + apres, b + apres + 0.5)));
  return k;
}

// ------------------------------------------------------------------ S'asseoir
/** Assis posé SUR une assise à `h` (hauteur monde au-dessus des pieds), pieds à plat au sol si la jambe le permet, sinon ballants. */
export function assisSur(T: number, h: number, ech = 1, g = 0, bras?: { bg?: Mb; bd?: Mb }): Pose {
  const hip = h / ech + 0.21; // l'épaisseur de la cuisse
  const r = Math.sin(T * 1.5 + g) * 0.018;
  const jambe = hip - 0.02 - CHEVILLE; // hauteur disponible sous le genou : tibia vertical si le siège est à la bonne hauteur
  const touche = jambe < CUISSE + TIBIA - 0.02;
  // cuisse à l'horizontale ou relevée si le siège est bas ; sinon jambes ballantes
  const monte = borne((TIBIA - jambe) / CUISSE, -0.75, 0.6);
  const a = touche ? PI / 2 + Math.asin(monte) : 1.5;
  const pli = touche ? a : 1.35;
  return { y: hip - HANCHE, torse: 0.04 + r, tete: [0, 0.02, 0], jg: [-a, 0.04, pli], jd: [-a, 0.04, pli], pg: touche ? 0 : 0.25, pd: touche ? 0 : 0.25, bg: bras?.bg ?? [-0.85 + r, 0.04, -0.75], bd: bras?.bd ?? [-0.85 - r, 0.04, -0.75] };
}
/** Avance du bassin par rapport au dossier : place le personnage pour que son dos TOUCHE le dossier (face à `ry`) sans le traverser. */
export const devantDossier = (dossier: V3, ry: number, ech = 1): V3 => [dossier[0] + Math.sin(ry) * 0.25 * ech, dossier[1], dossier[2] + Math.cos(ry) * 0.25 * ech];

// ------------------------------------------------------------------ Regard, poids, réactions
/** Lacet et tangage de la tête pour regarder `cible` (monde), bornés à un cou humain. */
export function regarde(p: V3, ry: number, ech: number, cible: V3, k = 1, maxY = 1.15): [number, number, number] {
  const dx = cible[0] - p[0], dz = cible[2] - p[2];
  const a = borne(angle(Math.atan2(dx, dz) - ry), -maxY, maxY);
  const b = borne(-Math.atan2(cible[1] - (p[1] + 2.35 * ech), Math.max(0.4, Math.hypot(dx, dz))), -0.6, 0.7);
  return [a * k, b * k, 0];
}
/** Le buste accompagne le regard quand la tête tourne beaucoup : lacet à ajouter à `ry`. */
export const accompagne = (lacet: number) => 0.45 * Math.sign(lacet) * Math.max(0, Math.abs(lacet) - 0.6);
/** Bond : fléchit AVANT (anticipation 0,22 s), s'envole en parabole, amortit à la réception. `h` en u. `y` s'ajoute aux pieds, `plie` à la pose. */
export function bond(T: number, t0: number, h = 0.7): { y: number; plie: number; enLair: boolean; t1: number } {
  const d = 2 * Math.sqrt((2 * h) / 26);
  const t1 = t0 + d;
  const u = (T - t0) / d;
  const enLair = u > 0 && u < 1;
  const y = enLair ? 4 * h * u * (1 - u) : 0;
  const avant = k01(T, t0 - 0.22, t0 - 0.05) * (1 - k01(T, t0 - 0.05, t0 + 0.03));
  const apres = k01(T, t1 - 0.02, t1 + 0.07) * (1 - k01(T, t1 + 0.09, t1 + 0.36));
  return { y, plie: 0.3 * avant + 0.26 * apres * borne(0.5 + h), enLair, t1 };
}
/** Fléchit les genoux de `d` (u, repère du corps) en gardant les pieds plantés. */
export function flechit(p: V3, ry: number, ech: number, pose: Pose, d: number): Pose {
  if (d < 0.004) return pose;
  return plante(p, ry, ech, { ...pose, y: (pose.y ?? 0) - d, torse: (pose.torse ?? 0) + 0.5 * d });
}
/** Recul d'un personnage touché à `t0` par un choc venant de la direction `dir` (rad) : décalage au sol, buste rejeté, retour amorti. */
export function choc(T: number, t0: number, dir: number, force = 1): { d: V3; torse: number; k: number } {
  if (T < t0) return { d: [0, 0, 0], torse: 0, k: 0 };
  const u = T - t0;
  const k = lisse(borne(u / 0.1)) * Math.exp(-Math.max(0, u - 0.1) / 0.32);
  const rec = lisse(borne(u / 0.24)) * 0.4 * force; // il recule et ne revient pas tout seul
  return { d: [Math.sin(dir) * rec, 0, Math.cos(dir) * rec], torse: -0.42 * k * force, k };
}
/** Respiration : à ajouter à une pose immobile (`fort` 0..1 : essoufflé). */
export function respire(pose: Pose, T: number, g = 0, fort = 0): Pose {
  const s = Math.sin(T * mel(1.7, 7.5, fort) + g);
  const a = mel(0.012, 0.05, fort);
  return { ...pose, torse: (pose.torse ?? 0) + a * s, tete: [pose.tete?.[0] ?? 0, (pose.tete?.[1] ?? 0) - a * 0.8 * s, pose.tete?.[2] ?? 0], bg: [pose.bg[0] - a * s, pose.bg[1] ?? 0, pose.bg[2] ?? 0], bd: [pose.bd[0] - a * s, pose.bd[1] ?? 0, pose.bd[2] ?? 0] };
}
/** Prépare un lancer : bras armé en arrière (0,3 s), puis détente ; renvoie le bras à utiliser et l'instant où l'objet quitte la main (`t0`). */
export function lancer(T: number, t0: number): Mb {
  const arme = k01(T, t0 - 0.42, t0 - 0.12);
  const lache = k01(T, t0 - 0.1, t0 + 0.06);
  const m = mixM([-0.1, 0.08, -0.2], [0.9, 0.25, -1.5], arme);
  return mixM(mixM(m, [-2.1, 0.05, -0.2], lache), [-0.5, 0.05, -0.3], k01(T, t0 + 0.16, t0 + 0.5));
}

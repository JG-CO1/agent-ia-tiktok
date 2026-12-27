/**
 * NIVEAU 99 (version 2) — LA GRAMMAIRE DU COMBAT, commune à tous les affrontements. PUR (docs/NIVEAU-99-COMBATS.md, partie 3).
 * Le temps      arrets(T, liste) : l'image se fige à l'impact, puis le geste rattrape son retard d'un coup (le reste du monde, lui, ne prend jamais de retard)
 * Le corps      joue(T, clés, ech) : un corps entre des poses clés, pieds plantés en monde, mains sur une cible, élan / coup sec ; bouge / tourne / etire : tout le corps d'un bloc
 * L'image       trainee (traces du corps), silhouette (image d'impact), rayons (éclats autour du choc), lignes (vitesse en volume), tunnel (le fond qui file)
 * La matière    etoile (fissures), cratere (mur enfoncé), colonne (pilier qui éclate), madrier (poutre), sillons (pieds qui creusent), aspire (la charge), gravats, anneau (onde d'air)
 * La caméra     choc(T, t0, force) : secousse amortie
 */
import * as THREE from "three";
import { bx, cy, liste, sp, type Fam, type ListeO } from "../atelier/dessin";
import { nuance } from "../atelier/decors";
import { acteur, personnage, type ActeurM, type Face } from "../atelier/persos";
import { HANCHE, PI, alea, borne, lisse, mel, pt, tr, type M4, type Pose, type V3 } from "../fleurs/poses";
import { jambeVers, mainDe, melAngle, mixP, saisir, squelette } from "../physique/mouvement";

// ------------------------------------------------------------------ Petits calculs
export const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const nor = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const cro = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const entre = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const PALIER = (x: number, n = 12): number => Math.round(x * n) / n;
/** Repère : origine `p`, x le long de `x`, y au plus près de `y` ; échelle comprise dans `s`. */
export function repere(p: V3, x: V3, y: V3, s: V3 = [1, 1, 1]): M4 { const X = nor(x), Z = nor(cro(X, y)), Y = cro(Z, X); return new THREE.Matrix4().set(X[0] * s[0], Y[0] * s[1], Z[0] * s[2], p[0], X[1] * s[0], Y[1] * s[1], Z[1] * s[2], p[1], X[2] * s[0], Y[2] * s[1], Z[2] * s[2], p[2], 0, 0, 0, 1); }
const ailleurs = (d: V3): V3 => (Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]);

// ------------------------------------------------------------------ Le temps : l'arrêt sur l'impact
/** [instant de l'impact, durée figée (s), durée du rattrapage]. Pendant l'arrêt, le temps n'avance presque plus ; ensuite il file plus vite, et tout est de nouveau à l'heure. */
export type Arret = readonly [number, number, number?];
export function arrets(T: number, l: ReadonlyArray<Arret>): number { for (const [t0, D, R = 0.28] of l) if (T >= t0 && T < t0 + D + R) return T < t0 + D ? t0 + 0.006 * ((T - t0) / D) : t0 + 0.006 + (D + R - 0.006) * Math.max(0, (T - t0 - D) / R) ** 0.72; return T; }
export type Elan = "doux" | "lin" | "part" | "arrive" | "sec";
export const elan = (k: number, e: Elan = "doux"): number => { const x = borne(k); return e === "lin" ? x : e === "part" ? x ** 2.6 : e === "arrive" ? 1 - (1 - x) ** 2.8 : e === "sec" ? 1 - (1 - x) ** 5 : lisse(x); };
/** Avance de 0 à 1 entre deux instants, avec un élan. */
export const av = (T: number, a: number, b: number, e: Elan = "doux"): number => elan((T - a) / Math.max(1e-4, b - a), e);

// ------------------------------------------------------------------ Le corps entre des poses clés
export type Pieds = { g: V3; d: V3; /** pointe vers le bas (> 0 : talon levé) */ tg?: number; td?: number };
export type Cle = { t: number; p: V3; ry: number; q: Pose; /** bascule autour des pieds */ rx?: number; /** pieds plantés, en monde */ pieds?: Pieds; /** cibles des mains, en monde */ mains?: { g?: V3; d?: V3 }; /** rotation de tout le corps autour du bassin (rad, ordre YXZ) */ tour?: V3; /** comment on ARRIVE à cette clé */ e?: Elan; /** hauteur d'arc en arrivant */ arc?: number };
export type Etat2 = { p: V3; ry: number; rx: number; pose: Pose; tour: V3 };
export const Q = (o: Partial<Pose> = {}): Pose => ({ bg: [0.02, 0.1, -0.1], bd: [0.02, 0.1, -0.1], jg: [0], jd: [0], tete: [0, 0, 0], ...o });
export function joue(T: number, C: ReadonlyArray<Cle>, ech: number): Etat2 {
  let i = 0; while (i < C.length - 1 && T >= C[i + 1].t) i++;
  const a = C[i], b = C[Math.min(i + 1, C.length - 1)], k = a === b ? 0 : elan((T - a.t) / Math.max(1e-4, b.t - a.t), b.e), u = a === b ? 0 : borne((T - a.t) / Math.max(1e-4, b.t - a.t));
  const p = entre(a.p, b.p, k); p[1] += (b.arc ?? 0) * 4 * u * (1 - u) * (a === b ? 0 : 1);
  const ry = melAngle(a.ry, b.ry, k), rx = mel(a.rx ?? 0, b.rx ?? 0, k); let pose = mixP(a.q, b.q, k);
  const pa = a.pieds ?? b.pieds, pb = b.pieds ?? a.pieds;
  if (pa && pb) {
    const w = mel(a.pieds ? 1 : 0, b.pieds ? 1 : 0, k), s = squelette(p, ry, pose, ech, rx), vers = (x: V3, y: V3): V3 => { const m = entre(x, y, k), d = Math.hypot(x[0] - y[0], x[2] - y[2]); return [m[0], m[1] + Math.min(0.5, 0.35 * d) * Math.sin(PI * u) * (a === b ? 0 : 1), m[2]]; };
    const g = jambeVers(s, "g", vers(pa.g, pb.g)), d = jambeVers(s, "d", vers(pa.d, pb.d));
    pose = mixP(pose, { ...pose, jg: g, jd: d, pg: mel(pa.tg ?? 0, pb.tg ?? 0, k), pd: mel(pa.td ?? 0, pb.td ?? 0, k) }, w);
  }
  for (const c of ["g", "d"] as const) { const x = a.mains?.[c], y = b.mains?.[c]; if (!x && !y) continue; pose = saisir(p, ry, ech, pose, { [c]: entre((x ?? y)!, (y ?? x)!, k) }, mel(x ? 1 : 0, y ? 1 : 0, k), rx); }
  const ta = a.tour ?? [0, 0, 0], tb = b.tour ?? [0, 0, 0]; return { p, ry, rx, pose, tour: entre(ta, tb, k) };
}
/** Course à fond, corps très penché : `s` = distance parcourue, bras jetés en arrière. */
export function sprint(s: number, ech: number, o: { torse?: number; bras?: number } = {}): Pose {
  const f = (s / ech) * 2.15, a = Math.sin(f), b = Math.cos(f), j = (x: number, y: number): [number, number, number] => [-0.28 - 1.15 * x, 0.02, 0.35 + 1.15 * Math.max(0, y)];
  return { y: -0.12 + 0.06 * Math.abs(b), torse: o.torse ?? 0.72, tete: [0, -0.5, 0], jg: j(a, b), jd: j(-a, -b), bg: [mel(-0.4 * a, 1.25 + 0.12 * a, o.bras ?? 1), 0.22, -0.18], bd: [mel(0.4 * a, 1.25 - 0.12 * a, o.bras ?? 1), 0.22, -0.18] };
}

// ------------------------------------------------------------------ En l'air : le corps n'a plus de sol
/** Une clé en vol : `p` = le bassin, en monde ; `h` = de ses pieds vers sa tête ; `f` = là où il regarde. */
export type Air = { t: number; p: V3; h: V3; f: V3; q: Pose; e?: Elan; /** sommet de l'arc ajouté en arrivant à cette clé */ arc?: V3; /** cibles des mains, en monde */ mains?: { g?: V3; d?: V3 } };
const rot = (h: V3, f: V3): M4 => { const Y = nor(h), X = nor(cro(Y, f)), Z = cro(X, Y); return new THREE.Matrix4().set(X[0], Y[0], Z[0], 0, X[1], Y[1], Z[1], 0, X[2], Y[2], Z[2], 0, 0, 0, 0, 1); };
/** Place un corps (posé à l'origine, tourné de 0) : son bassin en `p`. */
export const placeAir = (p: V3, h: V3, f: V3, pose: Pose, ech: number): M4 => tr(null, p).multiply(rot(h, f)).multiply(tr(null, [0, -(HANCHE + (pose.y ?? 0)) * ech, 0]));
/** Où mettre le bassin pour que le poing (ou le pied) touche exactement `cible`. */
export function depuis(cible: V3, h: V3, f: V3, pose: Pose, ech: number, quoi: "mainG" | "mainD" | "piedG" | "piedD"): V3 {
  const s = squelette([0, 0, 0], 0, pose, ech), m = quoi === "mainG" ? pt(mainDe(s, "g"), [0, -0.1, 0]) : quoi === "mainD" ? pt(mainDe(s, "d"), [0, -0.1, 0]) : pt(quoi === "piedG" ? s.piedG : s.piedD, [0, -0.05, 0.05]), M = placeAir([0, 0, 0], h, f, pose, ech); return sub(cible, pt(M, m));
}
export function vole(T: number, C: ReadonlyArray<Air>, ech: number): { M: M4; pose: Pose; p: V3 } {
  let i = 0; while (i < C.length - 1 && T >= C[i + 1].t) i++; const a = C[i], b = C[Math.min(i + 1, C.length - 1)], u = a === b ? 0 : borne((T - a.t) / Math.max(1e-4, b.t - a.t)), k = a === b ? 0 : elan(u, b.e);
  const p = add(entre(a.p, b.p, k), b.arc ?? [0, 0, 0], a === b ? 0 : 4 * k * (1 - k)), h = nor(entre(nor(a.h), nor(b.h), k)), f = nor(entre(nor(a.f), nor(b.f), k)); let pose = mixP(a.q, b.q, k); const M = placeAir(p, h, f, pose, ech);
  const I = M.clone().invert(); for (const c of ["g", "d"] as const) { const x = a.mains?.[c], y = b.mains?.[c]; if (!x && !y) continue; pose = saisir([0, 0, 0], 0, ech, pose, { [c]: pt(I, entre((x ?? y)!, (y ?? x)!, k)) }, mel(x ? 1 : 0, y ? 1 : 0, k)); }
  return { M, pose, p };
}

// ------------------------------------------------------------------ Tout le corps d'un bloc
/** Applique une matrice du monde à tout le corps (rotation, étirement). */
export function bouge(a: ActeurM, M: M4): ActeurM { const sq = Object.fromEntries(Object.entries(a.sq).map(([k, m]) => [k, (m as M4).clone().premultiply(M)])) as unknown as ActeurM["sq"]; return { ...a, sq, p: pt(M, a.p) }; }
/** Milieu du corps. */
export const coeur = (a: ActeurM): V3 => pt(a.sq.bassin, [0, 0.35, 0]);
export function tourne(a: ActeurM, r: V3, c: V3 = coeur(a)): ActeurM { if (!r[0] && !r[1] && !r[2]) return a; return bouge(a, tr(tr(null, c, r, undefined, "YXZ"), [-c[0], -c[1], -c[2]])); }
/** Étire la silhouette le long de sa vitesse : `k` 1 = rien, 1,8 = une traînée. L'avant du corps reste à sa place, l'arrière traîne. */
export function etire(a: ActeurM, dir: V3, k: number, avant = 0.5): ActeurM {
  if (k < 1.02) return a; const v = nor(dir), c = add(coeur(a), v, avant), w = 1 - 0.3 * (1 - 1 / k), M = new THREE.Matrix4(), f = (i: number, j: number) => (i === j ? w : 0) + (k - w) * v[i] * v[j];
  M.set(f(0, 0), f(0, 1), f(0, 2), 0, f(1, 0), f(1, 1), f(1, 2), 0, f(2, 0), f(2, 1), f(2, 2), 0, 0, 0, 0, 1); return bouge(a, tr(null, c).multiply(M).multiply(tr(null, [-c[0], -c[1], -c[2]])));
}

// ------------------------------------------------------------------ L'image
const teint = (de: ListeO, L: ListeO, c: string, k: Fam, lum?: number): void => { for (const f of ["b", "c", "s"] as const) for (const x of de[f]) L[f].push({ ...x, c, k, lum, nom: false }); };
/** Les traces laissées par un corps très rapide : trois silhouettes de verre bleu pâle, là où il était. */
const RETRAIT = new THREE.Vector3(0.94, 0.94, 0.94);
export function trainee(L: ListeO, f: (t: number) => ActeurM | null, T: number, o: { n?: number; dt?: number; c?: string } = {}): void { for (let i = o.n ?? 3; i >= 1; i--) { const a = f(T - i * (o.dt ?? 0.045)); if (!a) continue; const G = liste(); personnage(G, { ...a, plus: undefined }, T); for (const l of [G.b, G.c, G.s] as Array<Array<{ m?: THREE.Matrix4 }> | undefined>) for (const x of l ?? []) if (x.m) x.m = x.m.clone().scale(RETRAIT); /* un rien plus petite que le corps : deux faces au même endroit grésillent */ teint(G, L, o.c ?? (i % 2 ? "#9CCBFF" : "#D6E8FF"), "verre"); } }
/** Une silhouette plate, sans visage : pour les images d'impact. */
export function silhouette(L: ListeO, a: ActeurM, T: number, c: string, lum = 1.15): void { const G = liste(); personnage(G, a, T); teint(G, L, c, "lum", lum); }
type Cam3 = { pos: V3; look: V3; fov: number };
/** Éclats autour du choc, dans le plan de l'écran : longues pointes claires qui laissent le centre vide. */
export function rayons(L: ListeO, cam: Cam3, c: V3, o: { n?: number; g?: number; r?: number; l?: number; e?: number; c?: string; lum?: number; ecrase?: number } = {}): void {
  const f = nor(sub(c, cam.pos)), d = Math.hypot(...sub(c, cam.pos)), h = d * Math.tan((cam.fov * PI) / 360), x = nor(cro(f, [0, 1, 0])), y = cro(x, f), n = o.n ?? 42;
  for (let i = 0; i < n; i++) { const g = (o.g ?? 0) + i, a = ((i + 0.8 * alea(g * 3)) / n) * 2 * PI, r0 = h * (o.r ?? 0.5) * (0.8 + 0.9 * alea(g * 7)), l = h * (o.l ?? 1.5) * (0.5 + alea(g * 11)), e = h * (o.e ?? 0.022) * (0.4 + 1.5 * alea(g * 13)), u: V3 = add([x[0] * Math.cos(a) * 1.5, x[1] * Math.cos(a) * 1.5, x[2] * Math.cos(a) * 1.5], y, Math.sin(a)), m = add(c, u, r0 + l / 2);
    L.b.push({ m: repere(m, u, y, [l, e, 0.02]), c: o.c ?? "#F4F8FF", k: "lum", lum: o.lum ?? 1.2, nom: false } as ListeO["b"][number]); }
}
/** Lignes de vitesse en volume, dans un tube autour du trajet : elles filent à l'envers du mouvement. */
export function lignes(L: ListeO, c: V3, dir: V3, T: number, o: { n?: number; r0?: number; r?: number; l?: number; per?: number; v?: number; k?: number; e?: number; g?: number; c?: string; fam?: Fam; garde?: (p: V3) => boolean } = {}): void {
  const D = nor(dir), x = nor(cro(D, ailleurs(D))), y = cro(x, D), per = o.per ?? 16; if ((o.k ?? 1) < 0.04) return;
  for (let i = 0; i < (o.n ?? 40); i++) { const g = (o.g ?? 0) + i * 5, a = alea(g) * 2 * PI, r = (o.r0 ?? 0.9) + (o.r ?? 2.6) * alea(g + 1), s = ((((alea(g + 2) * per - (o.v ?? 26) * T) % per) + per) % per) - per / 2, l = (o.l ?? 2.4) * (0.4 + alea(g + 3)), e = (o.e ?? 0.03) * (0.5 + 1.2 * alea(g + 4)), p = add(add(add(c, D, s), x, r * Math.cos(a)), y, r * Math.sin(a)); if (o.garde && !o.garde(p)) continue;
    L.b.push({ m: repere(p, D, y, [l, e, e]), c: o.c ?? (i % 3 ? "#F4F8FF" : "#9CCBFF"), k: o.fam ?? "lum", lum: PALIER((o.k ?? 1) * (0.75 + 0.5 * alea(g + 6)), 8), nom: false } as ListeO["b"][number]); }
}
/** Le fond qui file : de grandes bandes de pierre floues derrière le corps, vues de côté. `n` = normale du fond (vers la caméra). */
export function tunnel(L: ListeO, c: V3, dir: V3, n: V3, T: number, o: { v?: number; loin?: number; tons?: string[]; g?: number; haut?: number } = {}): void {
  const D = nor(dir), N = nor(n), y = cro(N, D), P = add(c, N, -(o.loin ?? 4)), tons = o.tons ?? ["#8494B2", "#A9B5CB", "#6F82A8", "#C3CFE2", "#5C6E96"], H = o.haut ?? 16;
  L.b.push({ m: repere(add(P, N, -1.2), D, y, [90, 60, 0.1]), c: "#7587AC", k: "lum", lum: 0.62, nom: false } as ListeO["b"][number]);
  for (let i = 0; i < 74; i++) { const g = (o.g ?? 0) + i * 3, per = 52, s = ((((alea(g) * per - (o.v ?? 60) * T) % per) + per) % per) - per / 2, e = 0.08 + 0.62 * alea(g + 1) ** 2, l = 7 + 13 * alea(g + 2), h = (alea(g + 4) - 0.5) * H; L.b.push({ m: repere(add(add(add(P, D, s), y, h), N, 0.9 * alea(g + 5)), D, y, [l, e, 0.05]), c: tons[i % tons.length], k: "lum", lum: 0.62 + 0.3 * alea(g + 6), nom: false } as ListeO["b"][number]); }
}
/** Onde d'air : un anneau de poussière claire en volume, plus fin que la bouffée. `n` = axe de l'anneau. */
export function anneau(L: ListeO, p: V3, n: V3, u: number, o: { r?: number; d?: number; e?: number; nb?: number; c?: string } = {}): void {
  const k = u / (o.d ?? 0.5); if (!(k > 0) || k >= 1) return; const N = nor(n), x = nor(cro(N, ailleurs(N))), y = cro(N, x), R = (o.r ?? 3.4) * (1 - (1 - k) ** 2.6), nb = o.nb ?? 34, e = (o.e ?? 0.16) * (1 - k) ** 0.7 * Math.min(1, k * 9);
  for (let i = 0; i < nb; i++) { const a = (i / nb) * 2 * PI, t: V3 = add([-x[0] * Math.sin(a), -x[1] * Math.sin(a), -x[2] * Math.sin(a)], y, Math.cos(a)), q = add(add(p, x, R * Math.cos(a)), y, R * Math.sin(a)); L.b.push({ m: repere(q, t, N, [(2.2 * PI * R) / nb, e * (0.7 + 0.6 * alea(i)), e]), c: o.c ?? "#EAF3FF", k: "lum", lum: 0.95, nom: false } as ListeO["b"][number]); }
}

// ------------------------------------------------------------------ La matière
/** Une étoile de fissures dans le plan (x, y) de `M` : noires, un trait de lumière au fond. `k` 0..1 = jusqu'où elle a couru. */
export function etoile(L: ListeO, M: M4, r: number, k: number, g: number, o: { n?: number; e?: number; lum?: number; /** là où il y a de la pierre (monde) : rien ne se fend dans le vide */ dans?: (p: V3) => boolean } = {}): void {
  if (k <= 0.01) return; const n = o.n ?? 9;
  for (let i = 0; i < n; i++) { let a = ((i + 0.6 * (alea(g + i * 3) - 0.5)) / n) * 2 * PI, x = 0, y = 0, s = 0; const R = r * (0.6 + 0.5 * alea(g + i * 7)), pas = R / 6;
    for (let j = 0; j < 6; j++) { if (s / R > k) break; const b = a + 0.9 * (alea(g + i * 11 + j * 5) - 0.5), l = pas * (0.8 + 0.4 * alea(g + i + j * 9)), x1 = x + l * Math.cos(b), y1 = y + l * Math.sin(b), e = (o.e ?? 0.1) * (1 - 0.13 * j) * Math.min(1, (k - s / R) * 5 + 0.2), m: V3 = [(x + x1) / 2, (y + y1) / 2, 0.012]; if (o.dans && !(o.dans(pt(M, [x1, y1, 0])) && o.dans(pt(M, m)))) break;
      bx(L, m, [l * 1.08, e, 0.02], "#39445F", "sans", [0, 0, b], M, undefined, false); if (o.lum) bx(L, [m[0], m[1], 0.026], [l, e * 0.34, 0.012], "#DDEBFF", "lum", [0, 0, b], M, PALIER(o.lum), false);
      if (j > 1 && j % 2 === 0) { const f = b + (alea(g + i * 5 + j) > 0.5 ? 0.8 : -0.8), l2 = l * 0.9; bx(L, [x1 + (l2 / 2) * Math.cos(f), y1 + (l2 / 2) * Math.sin(f), 0.012], [l2, e * 0.6, 0.02], "#39445F", "sans", [0, 0, f], M, undefined, false); }
      x = x1; y = y1; s += l; a = b; } }
}
/** Un mur enfoncé : creux sombre, blocs déchaussés tout autour, étoile de fissures. Plan (x, y) de `M`, z sort du mur. */
export function cratere(L: ListeO, M: M4, r: number, k: number, g: number, c = "#A9B5CB"): void {
  if (k <= 0.01) return; etoile(L, M, r * 2.5, k, g, { n: 11, e: 0.13 }); const q = Math.min(1, k * 2.5);
  for (const [f, d, t] of [[1, 0.03, "#7788A8"], [0.8, 0.05, "#5E6E90"], [0.55, 0.07, "#46547A"]] as const) for (let i = 0; i < 3; i++) bx(L, [0, 0, d], [1.8 * r * f * q, 1.45 * r * f * q, 0.03], t, "sans", [0, 0, (i * PI) / 3 + 0.2], M, undefined, false);
  for (let i = 0; i < 15; i++) { const a = (i / 15) * 2 * PI + 0.2 * alea(g + i), R = r * (0.95 + 0.2 * alea(g + i * 3)) * q, s = r * (0.3 + 0.22 * alea(g + i * 5)); bx(L, [R * Math.cos(a), R * Math.sin(a), 0.1 + 0.08 * alea(g + i)], [s, s * 0.8, s * 0.6], nuance(c, 0.86 + 0.2 * alea(g + i * 9)), "pierre", [-0.55 * Math.sin(a), 0.55 * Math.cos(a), a + 0.4 * alea(g + i * 13)], M, undefined, false); }
}
/** Où en est un morceau lancé : chute libre, un rebond, puis il roule un peu et s'arrête. */
export function lance(p: V3, v: V3, u: number, sol: number, G = 15): { p: V3; r: number } {
  if (u <= 0) return { p, r: 0 }; const h = p[1] - sol, t1 = (v[1] + Math.sqrt(Math.max(0, v[1] * v[1] + 2 * G * Math.max(0, h)))) / G; if (u < t1) return { p: [p[0] + v[0] * u, p[1] + v[1] * u - (G / 2) * u * u, p[2] + v[2] * u], r: u };
  const vy = 0.28 * Math.abs(v[1] - G * t1), t2 = (2 * vy) / G, w = Math.min(u - t1, t2 + 0.5), x = 0.45 * (w < t2 ? w : t2 + (w - t2) * (1 - (w - t2))), y = w < t2 ? vy * w - (G / 2) * w * w : 0; return { p: [p[0] + v[0] * (t1 + x), sol + y, p[2] + v[2] * (t1 + x)], r: t1 + 0.6 * Math.min(w, t2 + 0.3) };
}
/** Gerbe de pierres : `dir` = vitesse moyenne ; elles restent par terre `reste` secondes. */
export function gravats(L: ListeO, p: V3, u: number, o: { n?: number; v?: number; dir?: V3; e?: number; g?: number; sol?: number; reste?: number; tons?: string[] } = {}): void {
  if (u <= 0 || u > (o.reste ?? 3)) return; const d = o.dir ?? [0, 3, 0], tons = o.tons ?? ["#A9B5CB", "#8494B2", "#C3CCDC"];
  for (let i = 0; i < (o.n ?? 20); i++) { const g = (o.g ?? 0) + i * 4, a = alea(g) * 2 * PI, V = (o.v ?? 4) * (0.3 + 0.9 * alea(g + 1)), e = (o.e ?? 0.22) * (0.35 + 1.1 * alea(g + 2) ** 1.6), q = 0.5 + 0.8 * alea(g + 3), m = lance(p, [d[0] * q + V * Math.cos(a), d[1] * q + V * 0.8 * (alea(g + 5) - 0.2), d[2] * q + V * Math.sin(a)], u, (o.sol ?? 0) + e * 0.4); if (m.p[1] < -20) continue; bx(L, m.p, [e, e * 0.8, e * 0.9], tons[i % tons.length], "pierre", [m.r * 9 * (alea(g + 6) - 0.3), a, m.r * 8 * (alea(g + 7) - 0.4)], null, undefined, false); }
}
/** Un pilier en tambours empilés. Avant `tb` : debout. À `tb`, un corps le traverse à la hauteur `yb`, vers `dir` : les tambours touchés partent en éclats, ceux du dessus s'effondrent, le pied reste. */
export function colonne(L: ListeO, c: V3, H: number, r: number, T: number, tb: number, yb: number, dir: V3, g: number, o: { nettoye?: boolean } = {}): void {
  const n = 9, h = H / n, u = T - tb, D = nor(dir), P = "#B2BED3", S = "#8494B2";
  if (u <= 0) { for (let i = 0; i < n; i++) cy(L, [c[0], h * (i + 0.5), c[2]], [2 * r * (i % 2 ? 1 : 0.97), h * 0.985, 2 * r * (i % 2 ? 1 : 0.97)], nuance(P, i % 2 ? 1 : 0.95), "pierre", undefined, null, undefined, "pilier"); for (const [y, e] of [[0.16, 3.2], [0.42, 2.7], [H - 0.4, 3.4]]) cy(L, [c[0], y, c[2]], [e * r, 0.3, e * r], S, "pierre", undefined, null, undefined, "pilier"); return; }
  // le pied reste ; une couronne déchirée dessus ; le chapiteau pend au plafond
  for (const [y, e] of [[0.16, 3.2], [0.42, 2.7]]) cy(L, [c[0], y, c[2]], [e * r, 0.3, e * r], S, "pierre", undefined, null, undefined, "pilier"); for (let i = 0; i < 6; i++) { const a = i * 1.05 + g, q = 0.16 + 0.3 * alea(g + i); bx(L, [c[0] + 0.6 * r * Math.cos(a), 0.55 + q / 2, c[2] + 0.6 * r * Math.sin(a)], [0.75 * r, q, 0.6 * r], nuance(P, 0.92 + 0.1 * alea(i)), "pierre", [0, -a, 0], null, undefined, false); }
  cy(L, [c[0], H - 0.4, c[2]], [3.4 * r, 0.3, 3.4 * r], S, "pierre", undefined, null, undefined, "pilier"); cy(L, [c[0], H - 0.75, c[2]], [1.9 * r, 0.6, 1.9 * r], P, "pierre", [0.1, 0, 0.08], null, undefined, false);
  if (o.nettoye) return;
  for (let i = 0; i < n - 1; i++) { const y0 = h * (i + 0.5); if (y0 < 0.6) continue; const pres = Math.abs(y0 - yb) < 1.7, q = g + i * 13;
    if (pres) { for (let j = 0; j < 7; j++) { const a = (j / 7) * 2 * PI, s = 0.42 + 0.4 * alea(q + j), v: V3 = [D[0] * (4 + 7 * alea(q + j * 3)) + 2.4 * Math.cos(a), 1.2 + 4.2 * alea(q + j * 5), D[2] * (4 + 7 * alea(q + j * 3)) + 3.6 * Math.sin(a)], m = lance([c[0] + 0.6 * r * Math.cos(a), y0 + h * (alea(q + j * 7) - 0.5), c[2] + 0.6 * r * Math.sin(a)], v, u, 0.3 * s); bx(L, m.p, [s * 1.15, s * 0.9, s], j % 3 ? P : S, "pierre", [m.r * 7 * (alea(q + j) - 0.4), a, m.r * 6 * (alea(q + j * 9) - 0.5)], null, undefined, false); } continue; }
    const t = u - 0.05 - 0.045 * i, a = alea(q) * 2 * PI, v: V3 = [1.1 * Math.cos(a) + D[0] * 1.2, 0, 1.4 * Math.sin(a)], m = lance([c[0], y0, c[2]], v, Math.max(0, t), r * 0.98), l = lisse(m.r / 0.75) * (PI / 2) * (alea(q + 5) > 0.35 ? 1 : 0.12); cy(L, m.p, [2 * r, h * 0.96, 2 * r], nuance(P, i % 2 ? 1 : 0.95), "pierre", [l * Math.cos(a), a, l * Math.sin(a)], null, undefined, false); }
}
/** Une poutre entre deux points. */
export function madrier(L: ListeO, a: V3, b: V3, e = 0.5, c = "#7E6A5A", nom: string | false = false): void { const l = Math.hypot(...sub(b, a)); L.b.push({ m: repere(entre(a, b, 0.5), sub(b, a), ailleurs(nor(sub(b, a))), [l, e, e * 0.92]), c, k: "bois", nom } as ListeO["b"][number]); }
/** Deux sillons creusés par des pieds, de `a` à `b`, jusqu'à `k` (0..1) : dalles soulevées de chaque côté. */
export function sillons(L: ListeO, a: V3, b: V3, k: number, g: number, o: { ecart?: number; e?: number } = {}): void {
  if (k <= 0.01) return; const d = nor(sub(b, a)), w: V3 = [-d[2], 0, d[0]], l = Math.hypot(...sub(b, a)), n = Math.max(4, Math.round(l / 0.32)), ry = -Math.atan2(d[2], d[0]);
  for (let i = 0; i < n * k; i++) for (const s of [-1, 1]) { const q = g + i * 3 + s, c = add(add(a, d, ((i + 0.5) * l) / n), w, s * (o.ecart ?? 0.2) + 0.04 * (alea(q) - 0.5)); bx(L, [c[0], c[1] + 0.012, c[2]], [l / n + 0.06, 0.03, 0.14], "#4A5878", "sans", [0, ry, 0], null, undefined, false); for (const z of [-1, 1]) { const m = 0.09 + 0.11 * alea(q + z * 7), h = add(c, w, z * (0.13 + 0.05 * alea(q + z))); bx(L, [h[0], h[1] + m * 0.32, h[2]], [m * 1.4, m * 0.8, m], i % 2 ? "#B4BED0" : "#97A3B8", "pierre", [z * 0.6, ry + alea(q) - 0.5, 0.3 * (alea(q + 2) - 0.5)], null, undefined, false); } }
}
/** La charge : l'air est aspiré vers `p`, les cailloux du sol se lèvent, la lumière monte. `k` 0..1. */
export function aspire(L: ListeO, p: V3, T: number, k: number, o: { r?: number; sol?: number; g?: number; n?: number; pierres?: number; c?: V3 } = {}): void {
  if (k < 0.03) return; const R = o.r ?? 4.5, g0 = o.g ?? 0, c = o.c ?? p;
  for (let i = 0; i < (o.n ?? 40); i++) { const g = g0 + i * 5, u = (alea(g) + T * (1.2 + alea(g + 1))) % 1, a = alea(g + 2) * 2 * PI, z = 2 * alea(g + 3) - 1, q = Math.sqrt(1 - z * z), d: V3 = [q * Math.cos(a), z, q * Math.sin(a)], r = R * (1 - u) ** 1.2 + 0.35, m = add(p, d, r), l = 0.35 + 1.3 * u; if (m[1] < (o.sol ?? 0)) continue; L.b.push({ m: repere(m, d, ailleurs(d), [l * (0.35 + 0.65 * k), 0.034 * (0.25 + 0.75 * k), 0.034 * (0.25 + 0.75 * k)]), c: i % 3 ? "#FFFFFF" : "#BFE0FF", k: "lum", lum: PALIER(1.05 + 0.4 * k * u, 8), nom: false } as ListeO["b"][number]); }
  for (let i = 0; i < (o.pierres ?? 26); i++) { const g = g0 + 900 + i * 5, a = alea(g) * 2 * PI, r = 0.9 + 4.2 * alea(g + 1), h = Math.max(0, k * 1.35 - 0.35 * alea(g + 2)) ** 1.6 * (0.7 + 2.3 * alea(g + 3)), e = 0.09 + 0.2 * alea(g + 4) ** 2; bx(L, [c[0] + r * Math.cos(a), (o.sol ?? 0) + e / 2 + h + 0.03 * Math.sin(T * 31 + i), c[2] + r * Math.sin(a)], [e, e * 0.8, e], i % 2 ? "#A9B5CB" : "#C3CCDC", "pierre", [h * 1.5, a + h, h], null, undefined, false); }
}
/** Lumière dans un poing : un cœur blanc-bleu et des éclairs courts. */
export function lueurPoing(L: ListeO, p: V3, T: number, k: number, r = 0.5): void { if (k < 0.04) return; sp(L, p, [r * k, r * k, r * k], "#FFFFFF", "lum", undefined, null, PALIER(1.6 * k)); for (let i = 0; i < 10; i++) { const g = Math.floor(T * 15) * 7 + i, a = alea(g) * 2 * PI, z = 2 * alea(g + 1) - 1, q = Math.sqrt(1 - z * z), d: V3 = [q * Math.cos(a), z, q * Math.sin(a)], l = r * (0.7 + 1.3 * alea(g + 2)) * k; L.b.push({ m: repere(add(p, d, r * 0.5 + l / 2), d, ailleurs(d), [l, 0.035, 0.035]), c: "#CFE6FF", k: "lum", lum: 1.4, nom: false } as ListeO["b"][number]); } }

// ------------------------------------------------------------------ La caméra
/** Secousse amortie : `a` en unités, `D` durée. */
export function choc(T: number, t0: number, a: number, D = 0.45): V3 { const u = T - t0; if (u < 0 || u > D) return [0, 0, 0]; const k = a * (1 - u / D) ** 2, n = Math.floor(u * 30); return [k * (2 * alea(n * 3 + t0) - 1), k * (2 * alea(n * 5 + 1 + t0) - 1), k * 0.6 * (2 * alea(n * 7 + 2 + t0) - 1)]; }

// ------------------------------------------------------------------ Poses posées (planche des tenues)
export type Appui = { /** pied gauche et droit : [x, z] dans le repère du corps (u du corps), hauteur en plus */ g: [number, number, number?]; d: [number, number, number?]; /** talon levé */ tg?: number; td?: number };
/** Pose posée sur ses deux appuis : `y` = bassin (≤ 0 : fléchi), le reste vient de `q`. */
export function campe(p: V3, ry: number, ech: number, q: Pose, a: Appui): Pose {
  const s = squelette(p, ry, q, ech), c = Math.cos(ry), n = Math.sin(ry), w = ([x, z, h = 0]: [number, number, number?]): V3 => [p[0] + (c * x + n * z) * ech, p[1] + h * ech, p[2] + (-n * x + c * z) * ech];
  return { ...q, jg: jambeVers(s, "g", w(a.g)), jd: jambeVers(s, "d", w(a.d)), pg: a.tg ?? 0, pd: a.td ?? 0 };
}
export type { ActeurM, Face }; void acteur;

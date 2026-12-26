/**
 * NIVEAU 99 (version 2) — « IL FRAPPE TOUT CE QUI BOUGE » : Nino (41) contre Rafale (40), la vitesse (docs/NIVEAU-99-COMBATS.md, partie 4, D). PUR.
 * `duel40(d, T)` rend les deux acteurs pendant le combat, ou null : alors le jeu habituel (jeu.ts) reprend. Ce qui se casse : `duel40-decor.ts` ; caméras : `duel40-plans.ts` ; sons : `duel40-sons.ts`.
 * LA RÈGLE : ce qui bouge est frappé, ce qui ne bouge pas n'existe pas. La mouche posée l'apprend à Nino ; il s'immobilise, et le poing s'arrête à un doigt de son nez.
 */
import type { ActeurM } from "../../../atelier/persos";
import { HANCHE, PI, alea, borne, fen, k01, mel, pt, type Pose, type V3 } from "../../../fleurs/poses";
import { brasVers, melAngle, plante, regarde, respire, saisir, squelette, suit, trajet } from "../../../physique/mouvement";
import { Q as P, add, arrets, av, bouge, entre, etire, joue, nor, placeAir, sprint, sub, vole, type Air, type Arret, type Cle } from "../../combat";
import { ECH, F, FACE, perso, type Donnees, type Face } from "../../commun";
import { v2 } from "../../temps";
import { K, deb } from "./coupe";

const E = ECH.nino, E4 = ECH.g40, EST = PI / 2, H = HANCHE * E, H4 = HANCHE * E4, Y: V3 = [0, 1, 0];

// ------------------------------------------------------------------ Les instants (secondes du film : la première moitié s'accroche au mot « frappe », la seconde à « Lui, il a donné »)
const REF = 428.0065, REF2 = 444.0665;
function instants(d: Donnees) {
  const k = K(d), s = (x: number) => k.frappe + x - REF, z = (x: number) => k.lui + x - REF2;
  return {
    deb: deb(d, "QUA-1") - 0.1, fige: s(425.3), nomme: s(426.46), reprise: s(427.62),
    // « Il frappe tout ce qui bouge. » : la mouche, le rideau, le balancier ; puis l'ourlet du manteau de Nino
    mouche: s(428.0), rideau: k.frappe + 0.34, pend: s(428.8), courant: s(429.08), tourne: s(429.72), part: s(430.02),
    a0: s(430.16), a1: s(431.26), ventre: s(431.54), banc: s(431.76), mur: s(431.9), bas: s(432.2), saute: s(432.62),
    // dix croisements
    x: [432.86, 433.34, 433.76, 434.2, 434.48, 434.76, 435.22, 435.86, 436.14, 436.6].map(s), run0: s(434.02), run1: s(434.94),
    sol: s(437.0), pose: s(437.5), sol4: s(437.04), cherche: s(438.22), papier: s(438.5), repart: s(438.82), leve: s(438.96), droit: s(439.48), voit: s(439.36),
    // il s'immobilise ; le poing s'arrête à un doigt de son nez ; une goutte tombe
    part2: s(439.7), stop: s(440.22), perle: s(441.2), tombe: s(441.62), goutte: s(442.4), ecoute: s(443.0), leve4: s(443.72),
    // « Lui, il a donné les visages. Tous. Alors j'ai décroché un miroir, et j'l'ai mis devant lui. »
    touche: z(445.25), lache: z(446.12), cadre: z(446.46), pierre: z(446.98), casse: z(447.42), prise: z(447.3), miroir: z(448.88), charge: z(449.08), arrive: z(449.44), fin: deb(d, "QUA-5"),
  };
}
export type Duel40 = ReturnType<typeof instants>;
const MEMO = new WeakMap<object, Duel40>();
export function D4(d: Donnees): Duel40 { let k = MEMO.get(d); if (!k) MEMO.set(d, (k = instants(d))); return k; }
export const enDuel4 = (d: Donnees, T: number): boolean => v2(d) && T >= D4(d).deb - 1e-3 && T < D4(d).fin;
/** Arrêts sur l'impact : un clin d'œil à chaque croisement, un vrai au septième (le contre) et au dixième (poing contre poing). */
export const ARRETS4 = (d: Donnees): Arret[] => { const t = D4(d); return [[t.nomme, 1.12, 0.06], [t.ventre, 0.12, 0.14], ...t.x.map((x, i): Arret => (i === 6 ? [x, 0.34, 0.12] : i === 9 ? [x, 0.22, 0.14] : [x, 0.055, 0.045])), [t.goutte, 0.1, 0.12]]; };
export const U4 = (d: Donnees, T: number): number => arrets(T, ARRETS4(d));
export const CHOCS4 = (d: Donnees): number[] => { const t = D4(d); return [t.ventre, t.x[9]]; };
export function flash4(d: Donnees, T: number): number { if (!v2(d)) return 0; for (const [i, x] of CHOCS4(d).entries()) if (T > x - 0.001 && T < x + 0.066) return i + 1; return 0; }

// ------------------------------------------------------------------ Les endroits
/** Nino au garde-à-vous sans le vouloir ; où il recule ; le banc, le mur ; puis sa place, juste devant le miroir. */
export const NP: V3 = [-4.6, 0, -1.2], NP2: V3 = [-5.7, 0, -1.4], BANC: V3 = [-6.6, 0.95, -4.35], MUR: V3 = [-7.45, 1.7, -5.28], BASM: V3 = [-7.3, 0, -4.7], NF: V3 = [-2.6, 0, -3.45];
const P4: V3 = [NF[0] + 2.02, 0, NF[2] - 0.28], S4: V3 = [5.6, 0, -2.2];
export const R1: V3 = [6.3, 0, -2.5];
export type Corps4 = { p?: V3; ry?: number; M?: ReturnType<typeof vole>["M"]; pose: Pose; face: Face; vent?: V3; charge?: number; etat?: ActeurM["etat"]; et?: [V3, number]; posture?: ActeurM["posture"]; capuche?: number; cache?: boolean };
const ryV = (a: V3, b: V3): number => Math.atan2(b[0] - a[0], b[2] - a[2]);
const m3 = (a: readonly (number | undefined)[], b: readonly (number | undefined)[], k: number): [number, number, number] => [mel(a[0] ?? 0, b[0] ?? 0, k), mel(a[1] ?? 0, b[1] ?? 0, k), mel(a[2] ?? 0, b[2] ?? 0, k)];

// ------------------------------------------------------------------ Les dix croisements
/** Où ils se croisent. 1 à 3 : la salle ; 4 à 6 : ils courent sur le mur ; 7 : le contre ; 8 et 9 : les poutres ; 10 : poing contre poing. */
export const X: V3[] = [[-4.9, 2.1, -1.7], [-2.2, 4.4, -2.4], [1.6, 4.9, -2.0], [-4.05, 6.3, -3.7], [-0.75, 6.3, -3.7], [2.55, 6.3, -3.7], [0.6, 2.5, -1.0], [0.9, 7.2, -1.6], [-2.0, 8.0, -1.0], [0, 3.5, -1.0]];
/** Entre deux croisements, chacun rebondit quelque part : [le 40, Nino], point et normale de ce qu'il touche. */
type R = [V3, V3];
export const REB: Array<[R, R] | null> = [null, [[[-9.3, 4.6, -4.6], [0.4, 0, 1]], [[1.7, 0.45, -0.6], [0, 1, 0]]], [[[4.4, 8.6, -4.6], [0, 0, 1]], [[-8.2, 6.9, -4.9], [0.3, 0, 1]]], [[[-7.6, 6.9, -4.3], [0, 0, 1]], [[-8.0, 5.5, -4.8], [0, 0, 1]]], null, null, [[[5.4, 3.2, -2.2], [-1, 0, 0]], [[-3.6, 0.5, -0.4], [0, 1, 0]]], [[[4.6, 8.9, -3.0], [0, -1, 0]], [[-3.4, 5.6, -4.8], [0, 0, 1]]], [[[-5.4, 9.3, -2.0], [0, -1, 0]], [[2.8, 9.3, -0.4], [0, -1, 0]]], [[[5.8, 8.7, -2.4], [-0.5, -1, 0]], [[-6.2, 0.5, -0.6], [0, 1, 0]]]];
type Noeud = { t: number; p: V3; x: number; n?: V3 };
const NOEUDS = new WeakMap<object, [Noeud[], Noeud[]]>();
/** La route de chacun : départ, X1, rebond, X2, rebond… ; au croisement, ils sont de part et d'autre du point. */
export function route(d: Donnees): [Noeud[], Noeud[]] {
  let c = NOEUDS.get(d); if (c) return c; const t = D4(d), A: Noeud[] = [{ t: t.saute, p: [-3.9, 1.0, -1.7], x: -1 }], B: Noeud[] = [{ t: t.saute, p: [-7.2, 0.7, -4.6], x: -1 }];
  for (let i = 0; i < 10; i++) {
    const r = REB[i]; if (r) { const w = mel(t.x[i - 1] + 0.05, t.x[i], 0.45); if (i !== 3) { A.push({ t: w, p: r[0][0], x: -1, n: r[0][1] }); B.push({ t: w, p: r[1][0], x: -1, n: r[1][1] }); } else { A.push({ t: t.run0, p: r[0][0], x: -1, n: r[0][1] }); B.push({ t: t.run0, p: r[1][0], x: -1, n: r[1][1] }); } }
    if (i >= 3 && i <= 5) { A.push({ t: t.x[i], p: [X[i][0], 7.15, -5.6 + H4], x: i }); B.push({ t: t.x[i], p: [X[i][0] - 0.1, 5.55, -5.6 + H], x: i }); if (i === 5) { A.push({ t: t.run1, p: [4.6, 7.15, -4.4], x: -1, n: [0, 0, 1] }); B.push({ t: t.run1, p: [4.4, 5.55, -4.9], x: -1, n: [0, 0, 1] }); } continue; }
    const a = A[A.length - 1].p, b = B[B.length - 1].p, u = nor(sub(a, b)), e = i === 9 ? 1.35 : i === 6 ? 1.05 : 1.0; A.push({ t: t.x[i], p: add(X[i], u, e), x: i }); B.push({ t: t.x[i], p: add(X[i], u, -e * 0.62), x: i });
  }
  NOEUDS.set(d, (c = [A, B])); return c;
}
/** Un point de la route, sa direction, et le croisement en cours (ou −1). */
export function surRoute(d: Donnees, T: number, qui: 0 | 1): { p: V3; v: V3; x: number; n?: V3; dt: number } {
  const N = route(d)[qui]; let i = 0; while (i < N.length - 2 && T >= N[i + 1].t) i++; const a = N[i], b = N[i + 1], k = borne((T - a.t) / Math.max(1e-4, b.t - a.t)), p = entre(a.p, b.p, k), v = nor(sub(b.p, a.p));
  const pr = Math.abs(T - a.t) < Math.abs(b.t - T) ? a : b; return { p, v, x: pr.x, n: pr.n, dt: T - pr.t };
}
/** Qui voit-on ? Dans la salle et sous les poutres, seulement le choc ; entre deux, il ne reste que les traces. */
export function visible4(d: Donnees, T0: number): boolean { const t = D4(d), T = U4(d, T0); if (T < t.saute + 0.03 || T > t.x[9] - 0.12) return true; if (T > t.run0 - 0.02 && T < t.run1) return true; if (T > t.x[6] - 0.1 && T < t.x[6] + 0.08) return true; return t.x.some((x) => T > x - 0.045 && T < x + 0.03); }

const FLECHE = P({ torse: 0.2, tete: [0, -0.9, 0], bg: [1.0, 0.28, -0.3], bd: [1.05, 0.28, -0.3], jg: [0.25, 0.08, 0.35], jd: [0.05, 0.08, 0.15] });
const RAMASSE = P({ torse: 0.7, tete: [0, -0.6, 0], bg: [-0.9, 0.4, -1.0], bd: [0.8, 0.45, -1.3], jg: [-1.5, 0.2, 2.0], jd: [-1.1, 0.2, 1.9] });
const POING = P({ torse: 0.34, tete: [0, -0.26, 0], bg: [0.7, 0.4, -1.4], bd: [-1.66, 0.02, 0], jg: [0.65, 0.1, 0.7], jd: [-0.5, 0.12, 1.3] });
const GAUCHE = P({ torse: 0.3, tete: [0.1, -0.22, 0.12], bd: [0.7, 0.4, -1.4], bg: [-1.62, 0.02, 0], jd: [0.65, 0.1, 0.7], jg: [-0.5, 0.12, 1.3] });
const PIED = P({ torse: -0.42, tete: [0, 0.2, 0], bg: [-0.6, 0.7, -1.0], bd: [0.4, 0.8, -0.8], jd: [-1.5, 0.05, 0.02], jg: [0.2, 0.14, 1.2] });
const PARE = P({ torse: 0.1, tete: [0, -0.1, 0], bg: [-1.5, -0.35, -1.6], bd: [-1.45, -0.35, -1.7], jg: [-0.6, 0.2, 1.4], jd: [0.4, 0.14, 1.1] });
const COUPS_A: Pose[] = [POING, PIED, GAUCHE, POING, GAUCHE, POING, GAUCHE, PIED, POING, POING], COUPS_B: Pose[] = [PARE, POING, PIED, GAUCHE, POING, PIED, POING, POING, PIED, POING];
function croise(d: Donnees, T: number, qui: 0 | 1): Corps4 {
  const t = D4(d), s = surRoute(d, T, qui), o = surRoute(d, T, qui ? 0 : 1), ech = qui ? E : E4, face = F("plisse", "colere", "force"), dedans = T > t.run0 && T < t.run1;
  if (dedans) { // ils courent sur le mur : la tête vers nous, les pieds dans les cadres
    const l = T - t.run0, c = sprint(l * 11 * (qui ? 1.15 : 1), ech, { torse: 0.45, bras: 0.4 }), k = s.x >= 0 ? 1 - borne(Math.abs(s.dt) / 0.075) : 0, up = qui ? 1 : -1, bras = m3(qui ? c.bg as number[] : c.bd as number[], [-0.35, 1.55, -0.05], k), q: Pose = qui ? { ...c, bg: bras, roulis: -0.12 } : { ...c, bd: bras, roulis: 0.12 }; void up;
    return { M: placeAir(add(s.p, [0, 0.05 * Math.sin(T * 40), 0]), nor([0.12, 0, 1]), nor([1, 0, -0.1]), q, ech), pose: q, face, vent: [-2.6, 0.2, 0], et: [[1, 0, 0], 1.12] };
  }
  if (s.x >= 0 && Math.abs(s.dt) < 0.075) { // le choc
    const f = nor(sub(o.p, s.p)), pose = (qui ? COUPS_B : COUPS_A)[s.x], h = nor([-f[1] * f[0] + 0.12 * (alea(s.x * 7 + qui) - 0.5), 1, -f[1] * f[2]]); return { M: placeAir(s.p, h, f, pose, ech), pose, face, vent: [-2.4 * f[0], 0.4, -2.4 * f[2]], et: [f, 1.1] };
  }
  if (s.n && Math.abs(s.dt) < 0.045) { const g = nor([s.v[0], 0.01, s.v[2] + 0.01]); return { M: placeAir(s.p, s.n, g, RAMASSE, ech), pose: RAMASSE, face, vent: [-2 * s.v[0], 0.2, -2 * s.v[2]] }; }
  const f: V3 = nor([s.v[0] * -s.v[1] + 0.02, -0.9, s.v[2] * -s.v[1] + 0.05]); return { M: placeAir(s.p, s.v, f, FLECHE, ech), pose: FLECHE, face, vent: [-3 * s.v[0], -3 * s.v[1], -3 * s.v[2]], et: [s.v, 1.75] };
}

// ------------------------------------------------------------------ La première charge : quatorze coups dans la garde
export type Coup4 = { i: number; t: number; p: V3; s: 0 | 1 };
export function coups4(d: Donnees, T: number): Coup4[] { const t = D4(d), n = 14, L: Coup4[] = []; for (let i = 0; i < n; i++) { const x = mel(t.a0, t.a1, i / (n - 1)); if (x > T + 1e-6) break; const c = entre(NP, NP2, i / (n - 1)); L.push({ i, t: x, s: (i % 2) as 0 | 1, p: [c[0] + 0.5, 1.42 + 0.5 * (alea(i * 7 + 2) - 0.5), c[2] + 0.4 * (alea(i * 5) - 0.5)] }); } return L; }
/** La pierre, puis chacun de ses éclats : il ne peut pas s'en empêcher. */
export function eclats(d: Donnees, T: number): Coup4[] { const t = D4(d), L: Coup4[] = [{ i: 0, t: t.casse, s: 0, p: [7.3, 2.75, -2.7] }]; for (let i = 1; i < 12; i++) { const a = -0.4 + 2.5 * alea(i * 3); L.push({ i, t: t.casse + 0.12 + 0.108 * i, s: (i % 2) as 0 | 1, p: [R1[0] + 1.35 * Math.sin(a + 0.35), 2.2 + 1.7 * alea(i * 7), R1[2] - 0.1 - 1.2 * Math.cos(a) * (alea(i) > 0.3 ? 1 : -0.5)] }); } return L.filter((c) => c.t <= T + 1e-6); }

// ------------------------------------------------------------------ Le 40
const GARDE4 = P({ y: -0.13, torse: 0.16, tete: [0, -0.1, 0], bg: [-0.95, 0.12, -1.75], bd: [-0.85, 0.12, -1.85] });
const ARME = P({ y: -0.17, torse: 0.02, tete: [0, -0.04, 0], bg: [-1.05, 0.12, -1.3], bd: [0.62, 0.3, -1.95] });
const TAPE = P({ y: -0.2, torse: 0.36, tete: [0, -0.3, 0], bg: [0.45, 0.3, -1.75], bd: [-1.7, 0.02, -0.04] });
const FILE = P({ y: -0.34, torse: 0.95, tete: [0, -0.78, 0], bg: [1.2, 0.3, -0.15], bd: [1.25, 0.3, -0.15], jg: [-1.25, 0.05, 1.25], jd: [0.62, 0.05, 0.85] });
const CARTE = P({ y: -0.5, torse: 0.82, tete: [0.08, -0.66, 0.12], bg: [-1.5, 0.28, -0.12], bd: [1.2, 0.85, -0.35], jg: [-1.5, 0.35, 1.7], jd: [0.4, 0.5, 1.1] });
const LIBRE4 = P({ torse: 0.06, bg: [0.1, 0.16, -0.25], bd: [0.1, 0.16, -0.25] });
type Station = { /** il est arrivé */ t: number; /** durée du trait */ d: number; p: V3; ry: number; q?: (T: number) => Pose; /** instants des coups */ c?: number[]; pl?: number };
/** Un poing sec : armé, parti, revenu. */
const jab4 = (q: Pose, T: number, ts: number[]): Pose => { let r = q; for (const x of ts) { const a = fen(T, x - 0.14, x - 0.06, x - 0.045, x - 0.004), v = fen(T, x - 0.045, x, x + 0.13, x + 0.36); if (a > 0.01) r = melP(r, ARME, a); if (v > 0.01) r = melP(r, TAPE, v); } return r; };
const melP = (a: Pose, b: Pose, k: number): Pose => ({ ...a, y: mel(a.y ?? 0, b.y ?? 0, k), torse: mel(a.torse ?? 0, b.torse ?? 0, k), tete: m3(a.tete ?? [0, 0, 0], b.tete ?? [0, 0, 0], k), bg: m3(a.bg as number[], b.bg as number[], k), bd: m3(a.bd as number[], b.bd as number[], k) });
function stations(d: Donnees): Station[] {
  const t = D4(d), S0: V3[] = [[0.9, 0, -1.5], [2.3, 0, -2.7], [-0.3, 0, -2.7], [1.9, 0, -0.5], [-0.2, 0, -1.2], [2.6, 0, -1.7], [0.6, 0, -2.9]], L: Station[] = S0.map((p, i) => ({ t: t.deb + 0.02 + 0.4 * i, d: i ? 0.09 : 0.01, p, ry: ryV(p, mouche4(d, t.deb + 0.2 + 0.4 * i)!), c: [t.deb + 0.18 + 0.4 * i] }));
  const M0: V3 = [1.0, 0, -0.9], PD: V3 = [7.35, 0, -3.55]; L.push({ t: t.nomme - 0.14, d: 0.12, p: [0.55, 0, 0.1], ry: -0.42, q: () => CARTE, pl: 0.62 });
  L.push({ t: t.mouche - 0.07, d: 0.1, p: M0, ry: ryV(M0, mouche4(d, t.mouche)!), c: [t.mouche] }, { t: t.rideau - 0.06, d: 0.1, p: [5.2, 0, -3.95], ry: PI - 0.05, c: [t.rideau] }, { t: t.pend - 0.06, d: 0.1, p: PD, ry: ryV(PD, [8.25, 0, -5.0]), c: [t.pend], q: (T) => ({ ...GARDE4, tete: [mel(0, 1.05, av(T, t.tourne - 0.16, t.tourne, "arrive")), -0.08, 0.14 * k01(T, t.tourne - 0.1, t.tourne)] }) }, { t: t.tourne, d: 0.005, p: PD, ry: -EST, q: (T) => ({ ...GARDE4, tete: [mel(-1.02, 0, av(T, t.tourne, t.tourne + 0.1, "arrive")), -0.08, 0.14] }) });
  L.push({ t: t.a0 - 0.03, d: 0.12, p: add(NP, [1.95, 0, 0.05]), ry: -EST });
  return L;
}
const CACHE = new WeakMap<object, Station[]>(); const st = (d: Donnees): Station[] => { let s = CACHE.get(d); if (!s) CACHE.set(d, (s = stations(d))); return s; };
const apres = (t: Duel40): Station[] => [{ t: t.sol4, d: 0.01, p: S4, ry: -EST - 0.1, q: (T) => melP({ ...CARTE, tete: [0, -0.6, 0] }, GARDE4, k01(T, t.sol4 + 0.25, t.sol4 + 0.7)), pl: 0.5 }, { t: t.cherche, d: 0.12, p: [2.5, 0, -3.1], ry: -EST + 0.25, c: [t.papier], q: (T) => ({ ...GARDE4, tete: [0.75 * Math.sin((T - t.cherche) * 17) * k01(T, t.cherche, t.cherche + 0.1), -0.1, 0.12 * Math.sin((T - t.cherche) * 11)] }) }, { t: t.repart + 0.12, d: 0.12, p: [6.4, 0, -2.6], ry: 0.6, q: (T) => ({ ...GARDE4, tete: [mel(0.4, -1.1, av(T, t.voit - 0.1, t.voit, "arrive")), -0.05, 0] }) }];
/** Il glisse d'un point à l'autre : un trait, puis il est là, le coup est déjà parti. */
function parStations(S: Station[], T: number): Corps4 {
  let i = 0; while (i < S.length - 1 && T >= S[i + 1].t - S[i + 1].d) i++; const b = S[i], a = S[Math.max(0, i - 1)], face = F("normal", "colere", "force");
  if (T < b.t && i) { const k = av(T, b.t - b.d, b.t, "lin"), v = nor(sub(b.p, a.p)); return { p: entre(a.p, b.p, k), ry: Math.atan2(v[0], v[2]), pose: FILE, face, vent: [-3 * v[0], 0.3, -3 * v[2]], et: [v, 1 + 1.1 * Math.sin(PI * mel(0.12, 0.88, k))], etat: { glisse: true } }; }
  const u = T - b.t, v = nor(sub(b.p, a.p)), w = Math.exp(-u / 0.22), q = jab4(respire(b.q ? b.q(T) : GARDE4, T, 2), T, b.c ?? []); return { p: b.p, ry: b.ry, pose: plante(b.p, b.ry, E4, q, b.pl ?? 0.36), face, vent: [-2.2 * w * v[0] + 0.06, 0.25 * w, -2.2 * w * v[2] + 0.1], etat: { glisse: true, saisit: ["rideau", "mur", "appui", "horloge", "miroir"], touche: ["nino"] } };
}
/** Une main sur un point du monde. */
const main4 = (p: V3, ry: number, q: Pose, c: "g" | "d", x: V3, k: number): Pose => (k < 0.01 ? q : { ...q, [c === "g" ? "bg" : "bd"]: m3((c === "g" ? q.bg : q.bd) as number[], brasVers(squelette(p, ry, q, E4), c, x).m as number[], k) });
/** Là où le poing s'arrête : un doigt devant le nez de Nino ; et la goutte. */
export const NEZ: V3 = [NF[0] + 0.42, 1.78, NF[2]], STOP: V3 = [NEZ[0] + 0.36, NEZ[1] + 0.02, NEZ[2] + 0.02];
export function goutte(d: Donnees, T: number): { p: V3; k: number; e: number } | null { const t = D4(d); if (T < t.perle || T >= t.goutte) return null; const k = k01(T, t.perle, t.tombe), u = av(T, t.tombe, t.goutte, "part"); return { p: [NF[0] + 0.34, mel(1.5, 0.72, u), NF[2] + 0.1], k, e: u }; }
export const SOLP: V3 = [NF[0] + 0.52, 0.2, NF[2] + 0.16];
function rafale(d: Donnees, T0: number): Corps4 {
  const t = D4(d), T = U4(d, T0), face = F("normal", "colere", "force");
  if (T < t.a0 - 0.03) return parStations(st(d), T);
  if (T < t.saute) { // la rafale : il ne recule jamais, c'est l'autre qui glisse
    const k = av(T, t.a0, t.a1, "lin"), c0 = add(entre(NP, NP2, k), [1.95, 0, 0.05]), ar = av(T, t.a1 + 0.02, t.ventre - 0.09, "arrive"), v = av(T, t.ventre - 0.06, t.ventre, "part"), fin = k01(T, t.ventre + 0.24, t.bas), p = add(c0, [0.35 * ar - 0.95 * v, 0, 0]);
    let q: Pose = { ...GARDE4, torse: 0.26, y: -0.18 }; q = melP(q, { ...ARME, y: -0.42, torse: 0.3 }, ar); q = melP(q, { ...TAPE, y: -0.44, torse: 0.62 }, v); q = melP(q, { ...LIBRE4, tete: [-0.3, 0.05, 0.22] }, fin); q = plante(p, -EST, E4, q, 0.5);
    if (T < t.a1 + 0.1) for (const c of coups4(d, 1e9)) { const u = (T - c.t) * 13, w = u < -0.5 || u > 1 ? 0 : u < 0 ? (u + 0.5) / 0.5 : 1 - u; if (w > 0.02) q = main4(p, -EST, q, c.s ? "g" : "d", c.p, w); }
    return { p, ry: -EST + 0.12 * Math.sin(T * 39) * (T < t.a1 ? 1 : 0), pose: q, face, vent: [2.0 * (1 - k01(T, t.a1, t.bas)), 0.2, 0.2 * Math.sin(T * 30)], etat: { glisse: true, touche: ["nino"] } };
  }
  if (T < t.x[9]) return croise(d, T, 0);
  if (T < t.sol4) { const A = croise(d, t.x[9], 0), a = surRoute(d, t.x[9], 0).p, C: Air[] = [{ t: t.x[9], p: a, h: Y, f: [-1, -0.2, 0], q: POING }, { t: mel(t.x[9], t.sol4, 0.55), p: add(entre(a, S4, 0.6), [0, 1.0, 0]), h: [-0.6, -0.8, 0.1], f: [-0.8, 0.6, 0], q: RAMASSE, e: "lin" }, { t: t.sol4, p: add(S4, [0, H4 - 0.45, 0]), h: [-0.35, 1, 0], f: [-1, -0.3, 0], q: { ...CARTE, y: 0 }, e: "part" }], w = vole(T, C, E4); void A; return { M: w.M, pose: w.pose, face, vent: [-1.6, 0.6, 0] }; }
  if (T < t.part2) return parStations(apres(t), T);
  if (T < t.leve4) { // il part de l'autre bout ; le poing s'arrête à un doigt du nez ; il pulvérise une goutte ; il écoute
    const A: V3 = [6.4, 0, -2.6], k = av(T, t.part2, t.stop, "lin"), l = Math.hypot(P4[0] - A[0], P4[2] - A[2]), v = nor(sub(P4, A)); if (T < t.stop - 0.05) { const c = sprint(l * k, E4, { torse: 0.7 }), w = k01(k, 0.55, 0.85); return { p: entre(A, P4, k), ry: Math.atan2(v[0], v[2]), pose: { ...c, bg: m3(c.bg as number[], [0.75, 0.35, -1.95], w) }, face, vent: [-3 * v[0], 0.3, 0], et: [v, 1.35], etat: { glisse: true } }; }
    const s = av(T, t.stop - 0.05, t.stop, "part"), ar = av(T, t.goutte - 0.26, t.goutte - 0.07, "arrive"), g = av(T, t.goutte - 0.05, t.goutte, "part"), ec = k01(T, t.ecoute - 0.35, t.ecoute + 0.15), re = k01(T, t.ecoute + 0.35, t.leve4), ry = -EST, gt = goutte(d, T);
    let q: Pose = { ...TAPE, bg: [0.7, 0.35, -1.9], bd: [0.35, 0.45, -1.8], y: -0.36, torse: 0.3, tete: [0, -0.28, 0] }; q = melP(q, { ...q, y: -0.32, torse: 0.42, bd: [-2.5, 0.35, -1.5] }, ar * (1 - g)); q = melP(q, { ...q, y: -0.62, torse: 1.05, tete: [0, -0.75, 0], bd: [-1.2, 0.05, -0.05], bg: [0.5, 0.55, -1.2] }, g); q = melP(q, { ...q, y: -0.42, torse: 0.62, bd: [-0.2, 0.35, -0.5], bg: [0.3, 0.4, -0.6] }, ec * (1 - re));
    q = plante(P4, ry, E4, q, 0.62); const tient = s * (1 - av(T, t.goutte - 0.3, t.goutte - 0.12, "part")); q = main4(P4, ry, q, "g", add(STOP, [0.004 * Math.sin(T * 47), 0, 0]), tient); q = main4(P4, ry, q, "d", SOLP, g * (1 - Math.max(ec, re)));
    const vise: V3 = gt && T > t.tombe ? gt.p : ec > 0.5 ? [NF[0], 1.8, NF[2]] : [NF[0] + 0.2, 1.9, NF[2]], tt = regarde(P4, ry, E4, vise, 0.9); q = { ...q, tete: [tt[0] + 0.1 * ec, mel(mel(tt[1], q.tete?.[1] ?? 0, 0.35 * g * (1 - ec)), -0.62, ec * (1 - re)), 0.3 * ec * (1 - re) + 0.12 * k01(T, t.tombe, t.tombe + 0.4) * (1 - g)] };
    const u = T - t.stop, w = u > 0 ? Math.exp(-u / 0.5) : 1, z = T > t.goutte ? Math.exp(-(T - t.goutte) / 0.4) : 0; return { p: P4, ry, pose: q, face, vent: [-2.4 * w, 0.3 * w + 1.1 * z, 0.05], etat: { glisse: true, saisit: ["sol"], touche: ["nino"] } };
  }
  if (T < t.pierre + 0.1) { // il marche le long des cadres ; il en touche un ; le cadre penche, alors il le frappe
    const C1: V3 = [1.1, 0, -4.02], j = trajet([[P4[0], P4[2]], [0.2, -3.2], [C1[0], C1[2]]], t.leve4, 1.6, { arrivee: t.touche - 0.35, ry0: -EST + 0.4, ryFin: PI - 0.12 }), w = suit(j, T, E4, undefined, { amp: 0.6 }); if (T < j.t1 + 0.02) return { p: w.p, ry: w.ry, pose: { ...w.pose, tete: [-0.35 * k01(T, t.leve4 + 0.3, t.leve4 + 0.8), -0.08, 0] }, face, vent: [0.05, 0, 0.1], etat: { glisse: true } };
    const ry = PI - 0.12, m = k01(T, t.touche - 0.35, t.touche) * (1 - k01(T, t.lache, t.lache + 0.22)), b = k01(T, t.lache, t.lache + 0.25); let q = jab4(respire({ ...LIBRE4, tete: [0.02, mel(-0.02, 0.22, b), 0.18 * m] }, T, 2), T, [t.cadre]); q = plante(w.p, ry, E4, q, 0.3); q = main4(w.p, ry, q, "g", [1.3, 2.6, -5.6 + 0.3], m); return { p: w.p, ry, pose: q, face, vent: [0.05, 0, 0.1], etat: { glisse: true, saisit: ["mur"] } };
  }
  // la pierre, et tous ses éclats ; puis quelque chose de grand bouge derrière lui
  const D0: V3 = [1.1, 0, -4.02], MF: V3 = [0.995, 0, 0.496], RF = 0.8 + PI, t0 = t.pierre + 0.18, t1 = t.casse - 0.05; if (T < t0) return { p: D0, ry: PI - 0.12, pose: plante(D0, PI - 0.12, E4, { ...GARDE4, tete: [-1.15 * av(T, t.pierre + 0.08, t0, "arrive"), -0.15, 0] }, 0.34), face, vent: [0.1, 0, 0.1], etat: { glisse: true } };
  if (T < t1) { const k = av(T, t0, t1, "lin"), v = nor(sub(R1, D0)); return { p: entre(D0, R1, k), ry: Math.atan2(v[0], v[2]), pose: { ...FILE, bd: [0.8, 0.3, -1.9] }, face, vent: [-3 * v[0], 0.3, 0], et: [v, 1.7], etat: { glisse: true } }; }
  if (T < t.charge) {
    const L = eclats(d, 1e9); let i = 0; while (i < L.length - 1 && T >= L[i].t + 0.03) i++; const c = L[i], a = L[Math.max(0, i - 1)], k = av(T, a.t + 0.03, c.t - 0.02, "arrive"), fr = T > L[L.length - 1].t + 0.1, to = av(T, t.miroir - 0.02, t.miroir + 0.16, "arrive"); let ry = melAngle(ryV(R1, a.p), ryV(R1, c.p), i ? k : 1); if (fr) ry = melAngle(ry, ryV(R1, MF), to);
    let q = plante(R1, ry, E4, fr ? { ...ARME, tete: [0, -0.05, 0.1] } : { ...GARDE4, torse: 0.2 }, 0.44); if (!fr) for (const x of L) { const u = (T - x.t) * 11, w = u < -0.6 || u > 1 ? 0 : u < 0 ? (u + 0.6) / 0.6 : 1 - u; if (w > 0.02) q = main4(R1, ry, q, x.s ? "g" : "d", x.p, w); }
    return { p: R1, ry, pose: q, face, vent: [0.9 * Math.sin(T * 21), 0.2, 0.9 * Math.cos(T * 17)], etat: { glisse: true, touche: ["mur", "rideau"] } };
  }
  const k = av(T, t.charge, t.arrive, "lin"), v = nor(sub(MF, R1)); if (T < t.arrive) return { p: entre(R1, MF, k), ry: Math.atan2(v[0], v[2]), pose: { ...sprint(8 * k, E4, { torse: 0.72 }), bg: [0.7, 0.32, -1.95] }, face, vent: [-3 * v[0], 0.3, -3 * v[2]], et: [v, 1.45], etat: { glisse: true } };
  return { p: MF, ry: RF, pose: plante(MF, RF, E4, { ...LIBRE4, y: -0.12, torse: 0.05, bg: [0.55, 0.28, -1.95], bd: [-0.85, 0.12, -1.85] }, 0.32), face, vent: [1.4, 0.2, -0.8], etat: { glisse: true, saisit: ["miroir"] } };
}

// ------------------------------------------------------------------ Nino
const POINTE = P({ y: 0.02, torse: 0.06, tete: [0, -0.06, 0], bg: [-0.35, 0.75, -0.9], bd: [-0.35, 0.75, -0.9] });
const GARDE = P({ y: -0.16, torse: 0.3, tete: [0, 0.02, 0], bg: [-1.35, -0.18, -1.9], bd: [-1.25, -0.18, -1.95] });
const PLIE = P({ torse: 0.85, tete: [0, 0.4, 0], bg: [-1.65, 0.2, -0.1], bd: [-1.6, 0.25, -0.15], jg: [-1.3, 0.12, 0.25], jd: [-1.1, 0.16, 0.2] });
const ETALE = P({ torse: -0.05, tete: [0.2, 0.05, 0], bg: [-2.3, 0.75, -0.5], bd: [-2.2, 0.8, -0.6], jg: [-0.2, 0.5, 0.6], jd: [-0.3, 0.45, 0.8] });
const BAS = P({ y: -0.42, torse: 0.72, tete: [0, -0.6, 0], bg: [-1.35, 0.3, -0.15], bd: [0.6, 0.5, -1.2] });
const IMMOBILE = P({ y: 0, torse: 0.02, tete: [0, -0.1, 0], bg: [0.02, 0.1, -0.12], bd: [0.02, 0.1, -0.12] });
const pieds = (p: V3, ry: number, e: number): { g: V3; d: V3; td?: number } => { const f: V3 = [Math.sin(ry), 0, Math.cos(ry)], x: V3 = [Math.cos(ry), 0, -Math.sin(ry)]; return { g: add(add(p, f, 0.62 * e), x, 0.17), d: add(add(p, f, -0.62 * e), x, -0.17), td: e > 0.5 ? 0.6 : 0 }; };
function nino(d: Donnees, T0: number): Corps4 {
  const t = D4(d), T = U4(d, T0), crie = F("plisse", "colere", "force"), peur = F("grand", "haut", "pince"), RY = EST - 0.05, loin = nor(sub(MUR, NP2));
  if (T < t.fige) { const j = trajet([[-9.9, -5.0], [-9.3, -3.2], [NP[0], NP[2]]], t.deb - 1.3, 2.0, { arrivee: t.fige - 0.02, ryFin: RY }), q = suit(j, T, E, undefined, { amp: 0.4, haut: { bg: [-0.35, 0.75, -0.9], bd: [-0.35, 0.75, -0.9] } }); return { p: q.p, ry: q.ry, pose: { ...q.pose, tete: [0.12, -0.12, 0] }, face: FACE.cherche, vent: [0.05, 0, 0.1] }; }
  if (T < t.a0) { // il ne bouge plus un cil ; mais le courant d'air, lui, bouge son manteau
    const c = fen(T, t.courant - 0.12, t.courant + 0.14, t.tourne - 0.1, t.tourne + 0.25), bas = fen(T, t.courant + 0.14, t.courant + 0.26, t.courant + 0.4, t.courant + 0.5), g = av(T, t.tourne + 0.06, t.tourne + 0.24, "arrive"), q = plante(NP, RY, E, melP({ ...POINTE, tete: [0, mel(-0.12, 0.62, bas), 0] }, GARDE, g), mel(0.2, 0.42, g)); return { p: NP, ry: RY, pose: q, face: bas > 0.5 ? F("bas", "haut", "o") : g > 0.5 ? crie : peur, vent: [-1.5 * c, 0.25 * c, 0.5 * c], etat: { glisse: true } };
  }
  if (T < t.ventre) { // tout prend dans la garde ; ses pieds creusent le tapis
    const k = av(T, t.a0, t.a1, "lin"), p = entre(NP, NP2, k), C = coups4(d, T), c = C[C.length - 1], s = c ? Math.exp(-(T - c.t) / 0.05) : 0, y = av(T, t.a1 + 0.05, t.ventre - 0.05), q = plante(p, RY, E, { ...melP(GARDE, { ...GARDE, bg: [-1.1, 0.3, -1.6], bd: [-1.05, 0.3, -1.6], torse: 0.2 }, y), torse: 0.3 - 0.16 * s, tete: [0.12 * s * (c && c.s ? 1 : -1), 0.05 - 0.12 * s, 0.1 * s] }, 0.6); return { p, ry: RY + 0.1 * s * (c && c.s ? 1 : -1), pose: q, face: F("plisse", "colere", "force"), vent: [-1.8 * (1 - 0.6 * y), 0.3, 0.3 * Math.sin(T * 33)], etat: { glisse: true, touche: ["g40"] } };
  }
  if (T < t.saute) { // le ventre, le banc, le mur ; il glisse, il se ramasse
    const A = add(NP2, Y, H - 0.12), h1 = nor([0.45, 1, 0.35]), f1 = nor([0.9, -0.35, 0.3]), C: Air[] = [{ t: t.ventre, p: A, h: nor([0.15, 1, 0]), f: [1, 0, 0], q: PLIE }, { t: t.ventre + 0.05, p: add(A, [-0.3, 0.15, -0.35]), h: h1, f: f1, q: PLIE, e: "part" }, { t: t.banc, p: BANC, h: h1, f: f1, q: PLIE, e: "lin" }, { t: t.mur, p: MUR, h: nor([0.15, 1, 0.05]), f: [0.1, 0, 1], q: ETALE, e: "lin" }, { t: t.mur + 0.12, p: add(MUR, [0.02, -0.06, 0.02]), h: nor([0.12, 1, 0]), f: [0.1, 0, 1], q: ETALE }, { t: t.bas, p: add(BASM, [0, H - 0.34, 0]), h: nor([0.35, 0.9, 0.25]), f: nor([0.8, -0.2, 0.5]), q: { ...RAMASSE, torse: 0.55, jg: [-1.3, 0.2, 1.7], jd: [-0.5, 0.2, 1.7] }, e: "part" }, { t: t.saute - 0.16, p: add(BASM, [-0.05, H - 0.42, 0.02]), h: nor([0.5, 0.85, 0.25]), f: nor([0.8, -0.1, 0.5]), q: RAMASSE, e: "arrive" }, { t: t.saute, p: add(BASM, [0.1, H - 0.3, 0.1]), h: nor([0.7, 0.7, 0.3]), f: nor([0.7, -0.5, 0.4]), q: RAMASSE, e: "part" }], w = vole(T, C, E), z = T - t.bas;
    return { M: w.M, pose: z > 0 ? { ...w.pose, tete: [0.3 * Math.sin(z * 16) * Math.exp(-z / 0.1), -0.5, 0] } : w.pose, face: T < t.mur ? FACE.etonne : T < t.bas ? F("ferme", "inquiet", "force") : crie, vent: T < t.mur ? [0.6, 0.4, 2.4] : [0, 0.5 * Math.exp(-Math.max(0, z) / 0.2), 0.1], et: T > t.ventre + 0.04 && T < t.mur ? [loin, 1.5] : undefined, charge: k01(T, t.saute - 0.3, t.saute) * 0.7, etat: { glisse: true, touche: ["banc", "mur"] } };
  }
  if (T < t.x[9]) return { ...croise(d, T, 1), charge: 0.7 };
  if (T < t.sol) { const a = surRoute(d, t.x[9], 1).p, C: Air[] = [{ t: t.x[9], p: a, h: nor([0.4, 1, 0]), f: [1, 0.4, 0], q: POING }, { t: mel(t.x[9], t.sol, 0.4), p: add(entre(a, NF, 0.35), [0, 0.35, 0]), h: nor([0.9, 0.5, 0.2]), f: nor([0.4, -0.9, 0]), q: ETALE, e: "lin" }, { t: t.sol, p: [NF[0] + 1.5, H - 0.36, NF[2] + 0.55], h: nor([0.55, 0.85, 0]), f: [1, -0.4, -0.1], q: { ...RAMASSE, bg: [-1.6, 0.3, -0.1] }, e: "part" }], w = vole(T, C, E); return { M: w.M, pose: w.pose, face: F("plisse", "inquiet", "force"), vent: [1.8, 1.0, 0.4], et: [nor([-0.6, -0.8, -0.4]), 1.3] }; }
  const ry = EST + 0.02;
  if (T < t.droit) { // il freine d'une main, il souffle ; il ramasse une pierre ; puis il se redresse, et plus rien
    const p0: V3 = [NF[0] + 1.5, 0, NF[2] + 0.55], hal = 0.03 * Math.sin((T - t.pose) * 9) * k01(T, t.pose, t.pose + 0.2) * (1 - k01(T, t.leve, t.droit)), l = k01(T, t.cherche - 0.1, t.cherche + 0.15), C: Cle[] = [{ t: t.sol, p: p0, ry, q: BAS, pieds: pieds(p0, ry, 0.75) }, { t: t.pose, p: NF, ry, q: BAS, pieds: pieds(NF, ry, 0.75), e: "arrive" }, { t: t.leve, p: NF, ry, q: { ...BAS, torse: 0.55, y: -0.36 }, pieds: pieds(NF, ry, 0.7) }, { t: t.droit, p: NF, ry, q: IMMOBILE, pieds: pieds(NF, ry, 0.12) }], s = joue(T, C, E);
    return { p: s.p, ry: s.ry, pose: { ...s.pose, torse: (s.pose.torse ?? 0) + hal, tete: [-0.35 * l * (1 - k01(T, t.leve, t.droit)), (s.pose.tete?.[1] ?? 0) - 0.3 * l * (1 - k01(T, t.leve, t.droit)), 0] }, face: T < t.cherche ? F("plisse", "inquiet", "force") : T < t.leve ? F("grand", "haut", "o", [0.4, -0.4]) : peur, vent: T < t.pose ? [1.4, 0.2, 0.3] : [0.05, 0.02, 0.05], etat: { glisse: true, saisit: ["sol"] } };
  }
  // il ne respire plus : tout bouge autour de lui, pas lui
  const u = T - t.stop, w = u > 0 ? Math.exp(-Math.max(0, u - 0.12) / 0.55) : 0, z = T > t.goutte ? Math.exp(-(T - t.goutte) / 0.45) : 0, ar = T > t.stop - 0.25 && u < 0 ? k01(T, t.stop - 0.25, t.stop) : 0, jet = fen(T, t.pierre - 0.22, t.pierre - 0.1, t.pierre - 0.08, t.pierre - 0.01), lan = fen(T, t.pierre - 0.03, t.pierre + 0.03, t.pierre + 0.12, t.pierre + 0.3), va = av(T, t.pierre + 0.1, t.prise, "lin"), re = k01(T, t.lache + 0.1, t.lache + 0.5) * (1 - va);
  const p1: V3 = [NF[0], 0, -4.75], p = entre(NF, p1, va), rr = melAngle(ry, PI, av(T, t.pierre + 0.06, t.pierre + 0.24)), base: Pose = { ...IMMOBILE, bd: m3(m3(IMMOBILE.bd as number[], [0.75, 0.2, -0.5], jet), [-1.7, 0.1, -0.1], lan), torse: 0.02 + 0.12 * lan, y: -0.02 - 0.05 * lan }, q0 = va > 0 && va < 1 ? { ...sprint(1.4 * va, E, { torse: 0.3, bras: 0.3 }) } : plante(p, rr, E, base, 0.1);
  const yeux: [number, number] = T < t.stop ? [0, 0] : T < t.tombe ? [0, 0.05] : T < t.goutte ? [0, -0.5 * k01(T, t.tombe, t.goutte)] : T < t.leve4 ? [0.05, 0.1] : re > 0.3 ? [-0.7, 0] : [0.15, 0.1];
  const q = va >= 1 ? saisir(p, rr, E, q0, { g: [p[0] - 0.42, 1.5, p[2] - 0.55], d: [p[0] + 0.42, 1.5, p[2] - 0.55] }, 0.9) : q0;
  return { p, ry: rr, pose: { ...q, tete: [0, T < t.stop ? -0.12 : -0.14 - 0.05 * w, 0] }, face: T < t.leve4 ? F("grand", "haut", "pince", yeux) : re > 0.3 || va > 0 ? F("normal", "colere", "ferme", yeux) : F("grand", "inquiet", "pince", yeux), vent: [-0.9 * ar - 4.2 * w - 1.0 * z, 0.25 * w + 1.5 * z, 0.06 + 0.3 * w * Math.sin(T * 29)], capuche: T > t.stop + 0.02 ? 0 : 1, etat: { glisse: true, saisit: ["mur", "miroir"], touche: ["g40"] } };
}

// ------------------------------------------------------------------ La mouche
/** Elle vole ; il la rate d'un cheveu ; elle se pose sur un cadre, et plus rien : il passe devant elle sans la voir. */
export const POSEE: V3 = [0.12, 4.4, -5.44];
export function mouche4(d: Donnees, T: number): V3 | null {
  const t = D4(d), w = T * 4.4, va: V3 = [0.95 + 1.6 * Math.sin(w), 3.2 + 0.6 * Math.sin(w * 1.7), -2.7 + 1.6 * Math.abs(Math.sin(w))]; if (T < t.mouche) return va; if (T > t.fin) return null;
  const a = mouche4(d, t.mouche - 1e-3)!, fuite: V3 = [3.0 + 0.4 * Math.sin(w * 2), 6.2 + 0.4 * Math.sin(w * 1.7), -2.6], k = av(T, t.mouche, t.mouche + 0.4, "arrive"); if (T < t.x[9]) return entre(a, fuite, k); const u = k01(T, t.pose - 0.1, t.cherche - 0.3); return entre(fuite, POSEE, u);
}

// ------------------------------------------------------------------ Les deux acteurs
function acteurDe(nom: "nino" | "g40", c: Corps4): ActeurM {
  let a = perso(nom, c.M ? [0, 0, 0] : c.p!, c.M ? 0 : c.ry!, c.pose, c.face, { n: nom === "nino" ? 41 : 40, posture: c.posture, etat: c.etat, habit: { vent: c.vent ?? [0.05, 0, 0.12], charge: c.charge ?? 0, sol: c.M ? -400 : 0, capuche: c.capuche } });
  if (c.M) a = bouge(a, c.M); if (c.et) a = etire(a, c.et[0], c.et[1]); return a;
}
export const ninoD4 = (d: Donnees, T: number): ActeurM => acteurDe("nino", nino(d, T));
export const rafaleD = (d: Donnees, T: number): ActeurM => acteurDe("g40", rafale(d, T));
/** Nino passe la main à `jeu.ts` quand il a le miroir en mains (`nino: null`). */
export function duel40(d: Donnees, T: number): { nino: ActeurM | null; g40: ActeurM } | null { return enDuel4(d, T) ? { nino: T < D4(d).prise ? ninoD4(d, T) : null, g40: rafaleD(d, T) } : null; }
export const tete4 = (a: ActeurM): V3 => pt(a.sq.tete, [0, 0.4, 0]);

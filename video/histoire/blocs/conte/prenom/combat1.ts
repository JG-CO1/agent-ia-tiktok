/**
 * LE DERNIER PRÉNOM — ÉPISODE 1, LE PREMIER COMBAT : Maël contre Monsieur Minuit (docs/DERNIER-PRENOM-SCENARIO.md). PUR, tout en secondes de l'essai.
 *  mael(T), minuit(T)  qui, où, comment ; `U(T)` = le temps des corps (l'image s'arrête sur les chocs), `Tp(T)` = le temps de la pluie (elle s'arrête quand le chapeau tombe)
 *  Repère : la rue suit x. Minuit au départ en x = 2,2 ; Maël vient de −x ; la pichenette le renvoie à −56 ; les Douze Coups le poussent de 5,5 à 42.
 */
import { liste } from "../atelier/dessin";
import type { ActeurM } from "../atelier/persos";
import { PI, alea, borne, k01, lisse, mel, pt, sursaut, type Pose, type V3 } from "../fleurs/poses";
import { regarde } from "../physique/mouvement";
import { Q, add, arrets, av, bouge, depuis, elan, entre, joue, placeAir, sprint, tourne, vole, type Air, type Arret, type Cle, type Pieds } from "../niveau99/combat";
import { ou } from "../niveau99/persos";
import { ECH, FACE, perso, type Opt } from "./persos";

export const EM = ECH.mael, EN = ECH.minuit, EST = PI / 2, OUEST = -PI / 2, Z = -1;
export const M0: V3 = [2.2, 0, Z];
/** Les instants. */
export const I = { hap: 1.15, yeux: 2.4, tasse: 2.9, court: 3.3, c1: 5.0, lache: 6.15, b0: 7.2, db: 0.25, ting: 10.4, penche: 11.0, pose: 11.8, pich: 12.55, page: 12.6, vol: 13.06, v2: 13.42, v3: 13.7, tram: 13.96, sol: 14.25, stop: 15.1, pousse: 15.8, genou: 16.35, debout: 17.0, lettre: 17.65, repart: 18.3, rue: 18.55, saut: 18.95, mur: 19.17, quitte: 19.95, bas: 20.36, upper: 20.6, repose: 21.5, chapeau: 23.6, tourne: 23.95, nom: 24.55, fin: 44 } as const;
/** Les treize premiers coups de Maël : le premier, puis douze ; et LES DOUZE COUPS de Minuit. */
export const F12: number[] = Array.from({ length: 12 }, (_, i) => I.b0 + 0.12 + i * I.db);
export const B: number[] = [25.2, 26.5, 27.6, 28.6, 29.45, 30.2, 30.85, 31.4, 31.9, 32.35, 32.75, 36.0];
export const X0 = 5.5, DX = 3.3; /** où il est quand le coup n° i tombe */
export const xb = (i: number): number => X0 + DX * Math.min(i, 11);
const ARR: Arret[] = [[I.c1, 0.3, 0.25], [F12[11], 0.12, 0.2], [I.pich, 0.05, 0.05], [I.v2, 0.05, 0.12], [I.v3, 0.05, 0.12], [I.upper, 0.3, 0.2], [B[0], 0.16, 0.2], [B[1], 0.12, 0.2], [B[2], 0.12, 0.2], [B[3], 0.1, 0.18], [B[4], 0.08, 0.16], [B[5], 0.07, 0.14], [B[6], 0.07, 0.14], [B[7], 0.05, 0.1], [B[8], 0.05, 0.1], [B[9], 0.04, 0.08], [B[10], 0.06, 0.12], [B[11], 0.24, 0.24]];
export const U = (T: number): number => arrets(T, ARR);
/** Le temps de la pluie. */
export function Tp(T: number): number { const a = 21.4, b = I.chapeau, c = 33.6, d = B[11] + 0.05, r1 = 0.015, r2 = 0.07; return T < a ? T : T < b ? a + r1 * (T - a) : T < c ? a + r1 * (b - a) + T - b : T < d ? a + r1 * (b - a) + c - b + r2 * (T - c) : a + r1 * (b - a) + c - b + r2 * (d - c) + T - d; }
/** 1 quand les gouttes sont suspendues. */
export const fige = (T: number): number => (T > 21.4 && T < I.chapeau ? 1 : T > 33.6 && T < B[11] + 0.05 ? 0.8 : 0);

type A2 = [number, number, number?];
export const w = (p: V3, ry: number, e: number, x: number, z: number, h = 0): V3 => [p[0] + (Math.cos(ry) * x + Math.sin(ry) * z) * e, p[1] + h * e, p[2] + (-Math.sin(ry) * x + Math.cos(ry) * z) * e];
const pds = (p: V3, ry: number, e: number, g: A2, d: A2, tg = 0, td = 0): Pieds => ({ g: w(p, ry, e, ...g), d: w(p, ry, e, ...d), tg, td });
const vers = (a: V3, b: V3): number => Math.atan2(b[0] - a[0], b[2] - a[2]);

// ------------------------------------------------------------------ Les poses
const GARDE = Q({ y: -0.14, torse: 0.18, tete: [-0.08, 0, 0], bg: [-1.35, 0.15, -1.25], bd: [-0.8, 0.35, -1.75] });
const RAMASSE = Q({ y: -0.34, torse: 0.62, tete: [-0.55, 0, 0], bg: [0.6, 0.35, -0.6], bd: [0.7, 0.35, -0.9] });
const DROIT = Q({ y: -0.2, torse: 0.34, tete: [-0.22, 0, 0], bg: [0.55, 0.3, -1.5], bd: [-1.5, 0.02, -0.05] });
const GAUCHE = Q({ y: -0.2, torse: 0.34, tete: [-0.22, 0, 0], bd: [0.55, 0.3, -1.5], bg: [-1.5, 0.02, -0.05] });
const ARME = Q({ y: -0.24, torse: 0.12, tete: [-0.1, 0, 0], bg: [-1.1, 0.25, -1.2], bd: [0.95, 0.45, -1.9] });
const CROIX = Q({ y: -0.24, torse: 0.2, tete: [0.06, 0, 0], bg: [-1.62, -0.42, -1.2], bd: [-1.42, -0.42, -1.35] });
const MOLLE: Pose = { ...Q(), torse: -0.2, tete: [-0.4, 0.2, 0], bg: [-1.1, 0.8, -0.3], bd: [-0.8, 0.9, -0.5], jg: [-0.9, 0.1, 0.8], jd: [-0.4, 0.05, 0.5] };
const PONCE: Pose = { ...Q(), torse: 0.1, tete: [-0.5, 0, 0], bg: [-1.5, 0.35, -1.9], bd: [-1.7, 0.35, -1.7], jg: [0.05, 0.1, 0.1], jd: [0.0, 0.1, 0.35] };

// ------------------------------------------------------------------ MAËL
/** Où tape chacun des douze coups : l'angle autour de Minuit, la hauteur, le bras (ou le pied). */
const COUPS: Array<[number, number, "d" | "g" | "pd" | "pg"]> = [[0, 2.15, "d"], [0.35, 1.8, "g"], [0.55, 2.0, "d"], [0.2, 1.75, "pd"], [-0.35, 2.3, "d"], [-0.2, 1.9, "g"], [0.45, 2.35, "d"], [0.75, 1.6, "pg"], [0.4, 2.2, "g"], [0.1, 2.3, "d"], [-0.3, 1.9, "g"], [0.08, 2.05, "d"]];
const autour = (a: number, r: number): V3 => [M0[0] - r * Math.cos(a), 0, M0[2] + r * Math.sin(a)];
export const cible = (i: number): V3 => { const [a, y] = COUPS[i], p = autour(a, 0.66); return [p[0], y, p[2]]; };
const C1: V3 = [0.62, 1.98, -0.92];
const KA: Cle[] = (() => {
  const p0: V3 = [-15, 0, Z], K: Cle[] = [{ t: 0, p: p0, ry: EST, q: GARDE, pieds: pds(p0, EST, EM, [0.3, 0.5], [-0.32, -0.5], 0, 0.3) }, { t: I.tasse - 0.35, p: p0, ry: EST, q: GARDE, pieds: pds(p0, EST, EM, [0.3, 0.5], [-0.32, -0.5], 0, 0.3) }, { t: I.court, p: [-15.1, 0, Z], ry: EST, q: RAMASSE, pieds: pds(p0, EST, EM, [0.3, 0.5], [-0.32, -0.6], 0, 0.6) }];
  const p1: V3 = [-0.36, 0, -1.2]; K.push({ t: I.c1, p: p1, ry: EST, q: DROIT, e: "part", mains: { d: C1 }, pieds: pds(p1, EST, EM, [0.3, 0.62], [-0.32, -0.85], 0, 0.6) }, { t: I.lache, p: p1, ry: EST, q: { ...DROIT, torse: 0.4 }, mains: { d: C1 }, pieds: pds(p1, EST, EM, [0.3, 0.62], [-0.32, -0.85], 0, 0.6) });
  const p2 = autour(0, 2.6); K.push({ t: I.lache + 0.3, p: p2, ry: EST, q: GARDE, arc: 0.4, pieds: pds(p2, EST, EM, [0.3, 0.5], [-0.32, -0.5], 0, 0.3) }, { t: I.b0 - 0.1, p: p2, ry: EST, q: { ...ARME, y: -0.3 }, pieds: pds(p2, EST, EM, [0.3, 0.5], [-0.32, -0.6], 0, 0.5) });
  F12.forEach((t, i) => { const [a, , m] = COUPS[i], c = cible(i), pied = m[0] === "p", s = m === "d" || m === "pd" ? 1 : -1, p = autour(a - 0.12 * s, pied ? 1.62 : 1.5), ry = vers(p, M0), q: Pose = pied ? Q({ y: -0.02, torse: -0.42, tete: [0.2, 0, 0], bg: [-0.7, 0.7, -0.8], bd: [-0.3, 0.8, -0.8] }) : m === "d" ? DROIT : GAUCHE, P: Pieds = pds(p, ry, EM, s > 0 ? [0.28, 0.45] : [0.3, -0.7], s > 0 ? [-0.3, -0.7] : [-0.28, 0.45], s > 0 ? 0 : 0.5, s > 0 ? 0.5 : 0); if (pied) { if (m === "pd") P.d = c; else P.g = c; }
    if (i) { const pr = K[K.length - 1], m2 = entre(pr.p, p, 0.6), r2 = vers(m2, M0), A: Pose = s > 0 ? ARME : { ...ARME, bg: ARME.bd, bd: ARME.bg }; const back = add(m2, [Math.sin(r2), 0, Math.cos(r2)], -0.28); K.push({ t: t - 0.105, p: back, ry: r2, q: A, arc: 0.1, pieds: pds(back, r2, EM, [0.3, 0.3], [-0.3, -0.4], 0.2, 0.4) }); }
    K.push({ t, p, ry, q, e: "part", mains: pied ? undefined : m === "d" ? { d: c } : { g: c }, pieds: P }, { t: t + 0.045, p, ry, q, mains: pied ? undefined : m === "d" ? { d: c } : { g: c }, pieds: P }); });
  const pf = K[K.length - 1], p3: V3 = [0.42, 0, Z]; K.push({ ...pf, t: I.ting + 0.35 }, { t: I.penche + 0.2, p: p3, ry: EST, q: Q({ y: -0.06, torse: 0.02, tete: [-0.34, 0, 0], bg: [-0.5, 0.25, -0.7], bd: [-0.7, 0.25, -0.8] }), pieds: pds(p3, EST, EM, [0.26, 0.2], [-0.28, -0.35]) }, { t: I.pich, p: p3, ry: EST, q: Q({ y: -0.04, torse: -0.05, tete: [-0.3, 0, 0], bg: [-0.3, 0.3, -0.6], bd: [-0.4, 0.3, -0.7] }), pieds: pds(p3, EST, EM, [0.26, 0.2], [-0.28, -0.35]) });
  return K;
})();
const xCourse = (t: number): number => { const k = borne((t - I.court) / (I.c1 - 0.14 - I.court)); return -15.1 + 13.1 * (0.22 * k + 0.78 * k * k); };
/** Instant où il passe en x (course du début) : pour l'eau qui s'ouvre. */
export const tCourse = (x: number): number => { let a: number = I.court, b: number = I.c1; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (xCourse(m) < x) a = m; else b = m; } return a; };
/** Le vol : bassin et angle (90° debout, 180° à la renverse, 360° face contre terre, la tête vers +x). */
const VOL: Array<[number, number, number, number, number]> = [[I.pich, 0.42, 0.9, Z, 90], [I.page, -0.1, 1.2, Z, 122], [I.vol, -6.5, 2.35, Z, 196], [I.v2, -21.6, 2.45, Z, 268], [I.v3, -34, 2.2, -1.2, 372], [I.tram, -43.4, 1.7, -1.5, 470], [I.sol, -50.6, 0.95, -1.3, 556], [14.37, -52.1, 1.75, -1.2, 600], [14.52, -53.7, 1.9, -1.1, 640], [14.78, -55.4, 0.62, Z, 712], [I.stop, -56.3, 0.44, Z, 720]];
export function vol(u: number): { p: V3; a: number } { let i = 0; while (i < VOL.length - 2 && u >= VOL[i + 1][0]) i++; const a = VOL[i], b = VOL[i + 1], k = borne((u - a[0]) / (b[0] - a[0])), f = i === VOL.length - 2 ? elan(k, "arrive") : k; return { p: [mel(a[1], b[1], f), mel(a[2], b[2], f), mel(a[3], b[3], f)], a: (mel(a[4], b[4], f) * PI) / 180 }; }
export const S: V3 = [-57.2, 0, Z]; const SP: V3 = [-56.5, 0, Z];
const KC: Cle[] = [
  { t: I.stop, p: [S[0], 0.38, Z], ry: EST, rx: 1.5, q: PONCE }, { t: I.stop + 0.3, p: [S[0], 0.38, Z], ry: EST, rx: 1.5, q: PONCE },
  { t: I.pousse, p: [S[0] + 0.1, 0.34, Z], ry: EST, rx: 1.12, q: { ...PONCE, torse: 0.1, tete: [0.25, 0, 0], jg: [-0.5, 0.1, 0.9] }, mains: { g: [S[0] + 1.55, 0.1, Z - 0.55], d: [S[0] + 1.5, 0.1, Z + 0.55] } },
  { t: I.genou, p: SP, ry: EST, rx: 0, q: Q({ y: -0.47, torse: 0.55, tete: [0.1, 0, 0], jg: [-1.5, 0.1, 1.55], jd: [0.1, 0.05, 2.0], bg: [-1.0, 0.1, -0.5], bd: [-0.4, 0.2, -0.2] }) },
  { t: I.genou + 0.25, p: SP, ry: EST, rx: 0, q: Q({ y: -0.46, torse: 0.4, tete: [-0.3, 0, 0], jg: [-1.5, 0.1, 1.55], jd: [0.1, 0.05, 2.0], bg: [-1.0, 0.1, -0.7], bd: [-0.2, 0.2, -0.3] }) },
  { t: I.debout, p: SP, ry: EST - 0.35, q: Q({ y: -0.1, torse: 0.2, tete: [-0.1, 0, 0], bg: [0, 0.2, -0.3], bd: [0.1, 0.25, -0.5] }), pieds: pds(SP, EST, EM, [0.3, 0.3], [-0.32, -0.35]) },
  { t: I.lettre - 0.2, p: SP, ry: EST - 0.5, q: Q({ y: -0.26, torse: 0.12, tete: [-0.5, 0, 0], bg: [0.1, 0.35, -0.7], bd: [0.35, 0.3, -1.9] }), pieds: pds(SP, EST, EM, [0.3, 0.3], [-0.32, -0.35]) },
  { t: I.lettre, p: SP, ry: EST - 0.5, pieds: pds(SP, EST, EM, [0.3, 0.3], [-0.32, -0.35], 0.45, 0.45), q: Q({ y: 0.04, torse: -0.12, tete: [-0.6, 0, 0], bg: [0.3, 0.4, -0.7], bd: [-3.0, -0.05, -0.02], jg: [0.05, 0.05, 0.3], jd: [0.2, 0.05, 0.5] }), e: "part" },
  { t: I.lettre + 0.3, p: SP, ry: EST, q: GARDE, pieds: pds(SP, EST, EM, [0.3, 0.45], [-0.32, -0.5], 0, 0.3) },
  { t: I.repart, p: [SP[0] - 0.1, 0, Z], ry: EST, q: RAMASSE, pieds: pds(SP, EST, EM, [0.3, 0.5], [-0.32, -0.6], 0, 0.6) },
];
/** Sur le mur : il court le long de la corniche, le corps penché au-dessus de la rue. */
export const pasMur = (k: number): V3 => [mel(-12.6, -1.4, k), 4.72, -10.42];
const HM: V3 = [0.12, 0.6, 0.8], menton = (): V3 => pt(perso("minuit", M0, OUEST, DEBOUT, FACE.calme).sq.tete, [0, 0.02, 0.44]);
const DEBOUT = Q({ y: 0, torse: 0.02, tete: [0.06, 0, 0], bg: [0.62, 0.14, -0.95], bd: [0.62, 0.14, -0.95] });
const UP: Pose = { ...Q(), torse: -0.18, tete: [-0.55, 0, 0], bg: [0.5, 0.4, -1.3], bd: [-2.75, 0.0, -0.15], jg: [-0.75, 0.05, 1.3], jd: [0.25, 0.05, 0.25] };
const KD: Air[] = (() => { const c = menton(), h: V3 = [0.16, 1, 0], p = depuis([c[0] - 0.05, c[1] - 0.12, c[2]], h, [1, 0, 0], UP, EM, "mainD"), acc: Pose = { ...Q(), torse: 0.75, tete: [-0.6, 0, 0], bg: [0.4, 0.4, -0.8], bd: [0.7, 0.4, -1.4], jg: [-1.75, 0.15, 1.9], jd: [-0.9, 0.12, 1.75] }, boule: Pose = { ...Q(), torse: 0.6, tete: [0.3, 0, 0], bg: [-0.9, 0.2, -1.2], bd: [-0.9, 0.2, -1.2], jg: [-1.7, 0.1, 1.9], jd: [-1.5, 0.1, 1.9] };
  return [{ t: I.saut, p: [-14.2, 1.0, -8.6], h: [0.3, 1, -0.1], f: [1, 0, -0.5], q: { ...sprint(0, EM), y: 0 } }, { t: I.mur, p: add(pasMur(0), HM, 0.88), h: HM, f: [1, 0.05, 0], q: { ...sprint(0.4, EM), y: 0 }, e: "arrive" }, { t: I.quitte, p: add(pasMur(1), HM, 0.88), h: HM, f: [1, 0.05, 0.1], q: acc },
    { t: I.quitte + 0.2, p: [-0.7, 4.0, -5.2], h: [0.3, -0.5, 0.9], f: [0.6, -0.8, 0.4], q: boule, e: "lin" }, { t: I.bas, p: [-0.05, 0.72, -1.2], h: [0.4, 1, 0.05], f: [1, -0.1, 0], q: acc, e: "lin" }, { t: I.upper, p, h, f: [1, 0, 0], q: UP, e: "part" }, { t: I.upper + 0.32, p: add(p, [0.15, 2.0, 0]), h: [0.1, 1, 0], f: [1, 0.1, 0], q: UP, e: "arrive" }, { t: 21.15, p: [3.7, 5.7, -0.9], h: [0.9, -0.3, 0], f: [-0.3, -0.9, 0], q: boule, e: "lin" }, { t: I.repose, p: [X0, 0.5, -0.95], h: [-0.4, 1, 0], f: [-1, -0.2, 0], q: acc, e: "lin" }] as Air[];
})();
const KE: Cle[] = (() => { const p: V3 = [X0, 0, Z], P = pds(p, OUEST, EM, [0.34, 0.5], [-0.36, -0.55], 0, 0.4); return [{ t: I.repose, p, ry: OUEST, q: { ...RAMASSE, y: -0.42 }, pieds: P }, { t: I.repose + 0.25, p, ry: OUEST, q: { ...RAMASSE, y: -0.46, bd: [-0.7, 0.3, -0.2] }, pieds: P }, { t: 23.9, p, ry: OUEST, q: { ...RAMASSE, y: -0.44, bd: [-0.7, 0.3, -0.2] }, pieds: P }, { t: 24.4, p, ry: OUEST, q: GARDE, pieds: P }, { t: 24.9, p, ry: OUEST, q: GARDE, pieds: P }, { t: B[0] - 0.05, p, ry: OUEST, q: CROIX, pieds: P }]; })();
/** Sa place pendant les Douze Coups : poussé d'un cran à chaque cloche. */
export function xMael(u: number): number { let x = X0; for (let i = 0; i < 11; i++) if (u > B[i]) x = xb(i) + DX * av(u, B[i], B[i] + Math.min(0.55, 0.85 * (B[i + 1] - B[i])), "arrive"); return x; }
const KF: Air[] = [{ t: B[11], p: [xb(11), 0.62, Z], h: [0.1, 1, 0], f: [-1, 0, 0], q: { ...CROIX, jg: [-1.5, 0.1, 1.55], jd: [0.1, 0.05, 2.0] } }, { t: B[11] + 0.2, p: [xb(11) + 1.8, 1.7, Z], h: [0.8, 0.6, 0], f: [-0.6, 0.8, 0], q: MOLLE, e: "arrive" }, { t: B[11] + 0.52, p: [xb(11) + 3.8, 0.9, Z + 0.1], h: [1, -0.15, 0], f: [0.15, 1, 0], q: MOLLE, e: "lin" }, { t: B[11] + 0.68, p: [xb(11) + 4.3, 0.42, Z + 0.15], h: [1, 0.1, 0], f: [0, 1, 0], q: { ...MOLLE, torse: 0 }, e: "part" }, { t: B[11] + 1.2, p: [xb(11) + 4.7, 0.4, Z + 0.15], h: [1, 0.12, 0], f: [0, 1, 0], q: { ...MOLLE, torse: 0, jg: [-0.5, 0.1, 0.8], jd: [0, 0.1, 0.1] }, e: "arrive" }, { t: 39.7, p: [xb(11) + 4.7, 0.4, Z + 0.15], h: [1, 0.12, 0], f: [0, 1, 0], q: { ...MOLLE, torse: 0, jg: [-0.5, 0.1, 0.8], jd: [0, 0.1, 0.1] } }, { t: 40.05, p: [xb(11) + 4.85, 0.62, Z + 0.05], h: [1, 0.02, 0], f: [0, 0.1, 1], q: { ...MOLLE, torse: 0 } }, { t: 40.4, p: [xb(11) + 5.0, 0.42, Z], h: [1, 0.14, 0], f: [0.12, -1, 0], q: PONCE }];
export const FINM: V3 = [50.45, 0, -2.3];
/** Le bas du manteau, là où il l'attrape. */
export const OURLET: V3 = [49.48, 0.76, -0.6];
const RAMPE = (u: number): { M: ReturnType<typeof placeAir>; pose: Pose } => { const x0 = xb(11) + 5.0, k = av(u, 40.45, 41.75), x = x0 + 1.15 * k, a = 0.5 * Math.sin(k * 9), red = av(u, 41.2, 41.75), q: Pose = { ...PONCE, torse: mel(-0.3, -0.72, red), tete: [mel(-0.75, -0.5, red), 0, 0], jg: [-0.35 - 0.3 * a, 0.3, 0.7 + 0.3 * a], jd: [-0.35 + 0.3 * a, 0.3, 0.7 - 0.3 * a], bg: [mel(-2.2 + 0.5 * a, -1.15, red), 0.12, mel(-1.1, -0.75, red)], bd: [-2.4 - 0.5 * a, 0.3, -0.7] }, t = av(u, 41.45, 41.85, "part"), r = vole(41.9, [{ t: 0, p: [x, 0.42, Z], h: [1, 0.14, 0], f: [0.14, -1, 0], q, mains: t > 0.01 ? { d: entre([x + 1.5, 0.35, Z + 0.2], OURLET, t) } : undefined }], EM); return r; };
const PLUS = (t0: number) => (L: ReturnType<typeof liste>, sq: ActeurM["sq"]): void => { for (let i = 0; i < 9; i++) { const g = i * 7 + 3, m = [sq.tete, sq.torse, sq.coudeG, sq.jambeD][i % 4], p: V3 = i % 4 === 0 ? [0.5 * (alea(g) - 0.5), 1.05 + 0.1 * alea(g + 1), 0.4 * (alea(g + 2) - 0.5)] : i % 4 === 1 ? [0.9 * (alea(g) - 0.5), 1.0, -0.2] : [0.05, -0.1, 0.24], r = (0.2 + 0.2 * alea(g + 3)) * t0; if (r > 0.03) L.s.push({ m: m.clone().multiply(new (sq.tete.constructor as typeof import("three").Matrix4)().makeScale(r, r * 0.8, r).setPosition(...p)), c: "#F7FAFF", k: "laine", nom: false }); } };
export function braises(T: number): number { let n = k01(T, I.page + 0.4, I.page + 0.8); for (let i = 0; i < 6; i++) n += k01(T, B[i], B[i] + 0.25); return n; }
function faceMael(T: number) {
  if (T < I.court) return FACE.decide; if (T < I.lache) return FACE.force; if (T < I.b0) return FACE.etonne; if (T < I.ting - 0.1) return FACE.force; if (T < I.pich) return FACE.etonne; if (T < I.pousse) return FACE.sonne; if (T < I.genou + 0.2) return FACE.mal; if (T < I.lettre) return FACE.decide; if (T < I.repose) return FACE.force; if (T < B[0]) return FACE.decide; if (T < 33) return FACE.mal; if (T < B[11]) return FACE.decide; if (T < 40.1) return FACE.mal; return FACE.force;
}
export function mael(T: number): ActeurM {
  const u = U(T), face = faceMael(T), o: Opt = { braises: braises(T), habit: { vent: [-0.25, 0, 0.06] } }; let a: ActeurM;
  const pose = (p: V3, ry: number, q: Pose, x: Opt = {}, rx = 0): ActeurM => perso("mael", p, ry, q, face, { ...o, ...x, rx }), air = (M: ReturnType<typeof placeAir>, q: Pose, x: Opt = {}): ActeurM => bouge(perso("mael", [0, 0, 0], 0, q, face, { ...o, ...x }), M);
  if (u < I.pich) {
    if (u > I.court && u < I.c1 - 0.14) { const x = xCourse(u), s = x + 15.1; return pose([x, 0.12, Z], EST, sprint(s, EM), { habit: { vent: [-1.7, 0.3, 0.1] } }); }
    const K = KA, e = joue(u, u < I.court + 0.01 ? K : K.map((c, i) => (i === 2 ? { ...c, t: I.c1 - 0.14, p: [xCourse(I.c1), 0, Z] as V3, q: sprint(13.1, EM), pieds: undefined } : c)), EM), tr1 = T > I.c1 + 0.3 && T < I.lache ? 0.012 * Math.sin(T * 70) : 0;
    return pose([e.p[0] + tr1, e.p[1], e.p[2]], e.ry, e.pose, { habit: { vent: T > I.c1 && T < I.lache ? [-1.2 * (1 - k01(T, I.c1 + 0.3, I.c1 + 0.8)) - 0.2, 0.2, 0] : T > I.b0 && T < I.ting ? [-0.9 * Math.sin(T * 9), 0.3, 0.9 * Math.cos(T * 9)] : [-0.3, 0, 0.1] } }, e.rx);
  }
  if (u < I.stop) { const v = vol(u), h: V3 = [Math.cos(v.a), Math.sin(v.a), 0], f: V3 = [Math.sin(v.a), -Math.cos(v.a), 0]; return air(placeAir(v.p, h, f, MOLLE, EM), MOLLE, { habit: { vent: [1.8, 0.3, 0.2] }, plus: u > I.v3 ? PLUS(1) : undefined }); }
  if (u < I.repart) { const e = joue(u, KC, EM); return pose(e.p, e.ry, e.pose, { plus: PLUS(1 - 0.75 * k01(T, I.lettre, I.lettre + 0.3)) }, e.rx); }
  if (u < I.rue) { const s = 26 * (u - I.repart) ** 2 + 8 * (u - I.repart); return pose([SP[0] + s, 0.12, Z], EST, sprint(s, EM), { habit: { vent: [-1.8, 0.3, 0] } }); }
  if (u < I.saut) { const k = (u - I.rue) / (I.saut - I.rue), p: V3 = [mel(-21.5, -14.2, k), 0, mel(-3, -8.6, k)]; return pose(p, vers([-21.5, 0, -3], [-14.2, 0, -8.6]), sprint(9.2 * k, EM), { habit: { vent: [-1.6, 0.3, 0.8] } }); }
  if (u < I.repose) { if (u > I.mur && u < I.quitte) { const k = (u - I.mur) / (I.quitte - I.mur), q = { ...sprint(11.2 * k, EM, { torse: 0.5 }), y: 0 }; return air(placeAir(add(pasMur(k), HM, 0.88), HM, [1, 0.05, 0.02], q, EM), q, { habit: { vent: [-1.7, 0.4, 0.3] } }); } const e = vole(u, KD, EM); a = air(e.M, e.pose, { habit: { vent: u > I.upper ? [-0.5, -1.2, 0] : [-1, 0.8, -0.6] } }); return a; }
  if (u < B[0]) { const e = joue(u, KE, EM); return pose(e.p, e.ry, e.pose, { habit: { vent: [0.2 * (1 - fige(T)), 0, 0] } }, e.rx); }
  if (u < B[11]) { let i = 0; while (i < 10 && u >= B[i + 1]) i++; const v = u - B[i], rec = Math.exp(-Math.max(0, v) / 0.16), x = xMael(u), p: V3 = [x, 0, Z], bas = k01(u, B[10] + 0.1, B[10] + 0.5), n = borne(i / 10), q: Pose = { ...CROIX, y: -0.24 - 0.14 * n - 0.1 * rec, torse: 0.2 - 0.34 * rec, tete: [0.06 - 0.3 * rec, 0, 0.12 * (i % 2 ? 1 : -1) * rec] }, W = 0.55 - 0.2 * n, P = pds(p, OUEST, EM, [0.36, W], [-0.38, -W], 0.0, 0.35);
    if (bas > 0.98) { const tr2 = 0.012 * Math.sin(T * 34); return pose([p[0] + tr2, 0, Z], OUEST, { ...CROIX, y: -0.47, torse: 0.28 - 0.1 * k01(T, 34.6, 35.3), tete: [mel(0.3, -0.25, k01(T, 34.4, 35.2)), 0, 0], jg: [-1.5, 0.1, 1.55], jd: [0.1, 0.05, 2.0] }, { habit: { vent: [0.1, 0.05, 0] } }); }
    const e = joue(u, [{ t: 0, p, ry: OUEST, q, pieds: P }], EM), G: Pose = { ...CROIX, y: -0.47, torse: 0.28, tete: [0.3, 0, 0], jg: [-1.5, 0.1, 1.55], jd: [0.1, 0.05, 2.0] }; void G; return pose([p[0], p[1], p[2]], OUEST, bas > 0 ? { ...e.pose, y: mel(q.y!, -0.47, bas), torse: mel(q.torse!, 0.28, bas), jg: [mel(e.pose.jg[0], -1.5, bas), 0.1, mel(e.pose.jg[2] ?? 0, 1.55, bas)], jd: [mel(e.pose.jd[0], 0.1, bas), 0.05, mel(e.pose.jd[2] ?? 0, 2.0, bas)] } : e.pose, { habit: { vent: [1.6 * rec + 0.2, 0.2 * rec, 0] } }); }
  if (u < 40.45) { const e = vole(u, KF, EM); return air(e.M, e.pose, { habit: { vent: [u < 37 ? -1 : 0, 0.1, 0] } }); }
  const r = RAMPE(u); return air(r.M, r.pose, { habit: { vent: [0, 0, 0] } });
}

// ------------------------------------------------------------------ MONSIEUR MINUIT
const FRONT: V3 = [0.92, 2.34, Z];
const KM: Cle[] = (() => {
  const P = pds(M0, OUEST, EN, [0.26, 0.12], [-0.26, -0.1]), haut = Q({ torse: 0.0, tete: [-0.12, 0.25, 0], bg: [0.3, 0.2, -0.6], bd: [-1.9, 0.25, -0.5] }), dos = DEBOUT;
  const K: Cle[] = [{ t: 0, p: M0, ry: OUEST + 0.55, q: haut, pieds: P, mains: { d: [0.75, 2.75, 0.75] } }, { t: I.hap, p: M0, ry: OUEST + 0.55, q: haut, pieds: P, mains: { d: [0.8, 2.7, 0.7] } }, { t: I.hap + 0.35, p: M0, ry: OUEST + 0.45, q: { ...haut, tete: [0.06, 0.2, 0], bd: [-0.9, 0.1, -1.6] }, pieds: P, mains: { d: [1.62, 2.35, -0.55] } }, { t: 2.2, p: M0, ry: OUEST + 0.4, q: { ...dos, bd: [0.1, 0.2, -0.3] }, pieds: P }, { t: I.c1 - 0.32, p: M0, ry: OUEST, q: { ...dos, bd: [0.1, 0.2, -0.3] }, pieds: P }, { t: I.c1 - 0.06, p: M0, ry: OUEST, q: Q({ torse: 0.03, tete: [0.2, 0, 0], bg: [0.5, 0.15, -0.9], bd: [-1.2, -0.1, -0.5] }), pieds: P, mains: { d: [C1[0] + 0.8, C1[1] + 0.02, C1[2]] }, e: "arrive" }, { t: I.lache, p: M0, ry: OUEST, q: Q({ torse: 0.03, tete: [0.24, 0, 0], bg: [0.5, 0.15, -0.9], bd: [-1.2, -0.1, -0.5] }), pieds: P, mains: { d: [C1[0] + 0.8, C1[1] + 0.02, C1[2]] } }, { t: I.lache + 0.55, p: M0, ry: OUEST, q: { ...dos, tete: [0.14, 0, 0] }, pieds: P }, { t: I.penche, p: M0, ry: OUEST, q: { ...dos, tete: [0.24, 0, 0] }, pieds: P }];
  const pen = Q({ y: -0.04, torse: 0.36, tete: [-0.16, 0.12, 0], bd: [0.62, 0.14, -0.95], bg: [-1.3, 0, -0.5] }); K.push({ t: I.pose, p: M0, ry: OUEST, q: pen, pieds: P, mains: { g: [FRONT[0] + 0.5, FRONT[1] + 0.05, FRONT[2] + 0.1] } }, { t: I.pich - 0.03, p: M0, ry: OUEST, q: pen, pieds: P, mains: { g: [FRONT[0] + 0.56, FRONT[1] + 0.05, FRONT[2] + 0.1] } }, { t: I.pich + 0.02, p: M0, ry: OUEST, q: pen, pieds: P, mains: { g: [FRONT[0] + 0.3, FRONT[1] + 0.02, FRONT[2] + 0.1] }, e: "sec" }, { t: 13.1, p: M0, ry: OUEST, q: pen, pieds: P, mains: { g: [FRONT[0] + 0.3, FRONT[1] + 0.02, FRONT[2] + 0.1] } }, { t: 14, p: M0, ry: OUEST, q: dos, pieds: P }, { t: I.saut, p: M0, ry: OUEST - 0.3, q: dos, pieds: P }, { t: I.quitte, p: M0, ry: OUEST - 0.75, q: { ...dos, tete: [-0.4, -0.3, 0] }, pieds: P }, { t: I.bas + 0.08, p: M0, ry: OUEST, q: { ...dos, tete: [0.2, 0, 0], bd: [0.1, 0.4, -0.8] }, pieds: P });
  const coup = Q({ torse: -0.34, tete: [-0.85, 0, 0], bg: [-0.2, 0.75, -0.3], bd: [-0.2, 0.75, -0.3] }), apres = Q({ torse: -0.26, tete: [-0.75, 0, 0], bg: [0.05, 0.28, -0.15], bd: [0.05, 0.28, -0.15] }); K.push({ t: I.upper - 0.01, p: M0, ry: OUEST, q: { ...dos, tete: [0.1, 0, 0], bd: [-0.2, 0.5, -0.6] }, pieds: P }, { t: I.upper + 0.03, p: M0, ry: OUEST, q: coup, pieds: P, e: "sec" }, { t: 21.1, p: M0, ry: OUEST, q: apres, pieds: P }, { t: I.chapeau - 0.05, p: M0, ry: OUEST, q: apres, pieds: P });
  const calme = Q({ torse: 0.05, tete: [0.12, 0, 0], bg: [0.05, 0.22, -0.2], bd: [0.05, 0.22, -0.2] }), PE = pds(M0, EST, EN, [0.26, 0.12], [-0.26, -0.1]); K.push({ t: 23.9, p: M0, ry: OUEST + 0.35, q: calme, pieds: P }, { t: I.tourne + 0.35, p: M0, ry: OUEST + PI, q: calme, pieds: PE }, { t: 24.85, p: M0, ry: EST, q: calme, pieds: PE });
  return K;
})();
/** Les Douze Coups : armé, frappé, puis il glisse jusqu'au suivant, le manteau à ras du sol. */
const KN: Cle[] = (() => { const K: Cle[] = [{ t: 24.85, p: M0, ry: EST, q: KM[KM.length - 1].q }];
  B.forEach((t, i) => { const g = i ? t - B[i - 1] : 0.35, dr = i % 2 === 0 || i === 11, px = xb(i) - 1.95, z = Z + (dr ? 0.1 : -0.1), hit: V3 = [xb(i) - 0.5, i === 11 ? 1.28 : 1.72, Z], arme = Q({ y: -0.1, torse: 0.02, tete: [0.1, 0, 0], bg: dr ? [-0.7, 0.3, -1.2] : [0.95, 0.55, -1.8], bd: dr ? [0.95, 0.55, -1.8] : [-0.7, 0.3, -1.2] }), fr = Q({ y: -0.14, torse: i === 11 ? 0.42 : 0.3, tete: [0.02, 0, 0], bg: dr ? [0.5, 0.3, -1.2] : [-1.5, 0, 0], bd: dr ? [-1.5, 0, 0] : [0.5, 0.3, -1.2] }), F = (x: number): Pieds => pds([x, 0, z], EST, EN, dr ? [0.28, 0.42] : [0.28, -0.42], dr ? [-0.28, -0.42] : [-0.28, 0.42]), tw = dr ? 1 : -1;
    if (i === 11) { K.push({ t: 33.4, p: [px - 0.5, 0, z], ry: EST, q: Q({ torse: 0.04, tete: [0.2, 0, 0], bg: [0.02, 0.2, -0.2], bd: [0.02, 0.2, -0.2] }), pieds: F(px - 0.5) }, { t: 35.15, p: [px - 0.62, 0, z], ry: EST - 0.5, q: { ...arme, bd: [1.15, 0.6, -1.9], torse: -0.06 }, pieds: F(px - 0.4) }, { t: 35.5, p: [px - 0.62, 0, z], ry: EST - 0.52, q: { ...arme, bd: [1.2, 0.6, -1.9], torse: -0.08 }, pieds: F(px - 0.4) }); }
    else K.push({ t: t - Math.min(0.2, 0.5 * g), p: [px - 0.45, 0, z], ry: EST - 0.35 * tw, q: arme, pieds: F(px - 0.3) });
    K.push({ t, p: [px, 0, z], ry: EST + 0.12 * tw, q: fr, e: "part", mains: dr ? { d: hit } : { g: hit }, pieds: F(px) }, { t: t + Math.min(0.14, 0.3 * (B[i + 1] ?? 40) - 0.3 * t), p: [px + 0.12, 0, z], ry: EST + 0.12 * tw, q: fr, mains: dr ? { d: add(hit, [0.25, 0, 0]) } : { g: add(hit, [0.25, 0, 0]) }, pieds: F(px + 0.1) }); });
  const x = xb(11) - 1.8, gant = Q({ torse: 0.02, tete: [0.3, 0, 0], bg: [-0.95, -0.25, -1.15], bd: [-0.8, -0.3, -1.3] }), calme = Q({ torse: 0.02, tete: [0.05, 0, 0], bg: [0.05, 0.16, -0.2], bd: [0.05, 0.16, -0.2] });
  K.push({ t: 36.7, p: [x, 0, Z], ry: EST, q: K[K.length - 1].q }, { t: 37.5, p: [x, 0, -1.3], ry: EST, q: gant }, { t: 38.7, p: [x, 0, -1.6], ry: EST, q: gant }, { t: 39.7, p: [46.2, 0, FINM[2]], ry: EST, q: calme }, { t: 41.7, p: FINM, ry: EST, q: calme, e: "lin" }, { t: 42.35, p: FINM, ry: EST, q: calme }, { t: 43.0, p: FINM, ry: EST - 0.42, q: { ...calme, torse: 0.1, tete: [0.42, 1.0, 0] } }, { t: 44.2, p: FINM, ry: EST - 0.42, q: { ...calme, torse: 0.1, tete: [0.42, 1.0, 0] } });
  return K; })();
export const tinte = (T: number): number => k01(T, I.ting, I.ting + 0.04) * (1 - k01(T, I.ting + 0.35, I.ting + 0.7)) + k01(T, 43.35, 43.4) * (1 - k01(T, 43.7, 44));
export function minuit(T: number): ActeurM {
  const u = U(T), e = joue(u, u < 24.85 ? KM : KN, EN); let jolt = 0; for (const t of F12) jolt += T > t ? 0.018 * sursaut(T, t, 40, 0.05) : 0;
  const face = T < I.hap ? FACE.ruse : T < I.c1 ? FACE.dedain : T < I.lache ? FACE.dedain : T < I.ting ? FACE.doux : T < I.pich ? FACE.ruse : T < I.quitte ? FACE.dedain : T < I.upper ? FACE.etonne : T < 24.1 ? FACE.vide : FACE.froid, q = { ...e.pose };
  if (u > I.mur && u < I.quitte) { const r = regarde(M0, e.ry, EN, mael(T).p.map((_, i) => ou(mael(T), "torse")[i]) as V3); q.tete = r; }
  const gl = u > B[0] && u < 33 ? 1 : 0, doigt = k01(T, I.c1 - 0.2, I.c1 - 0.05) * (1 - k01(T, I.lache, I.lache + 0.3)), doigtG = T > I.pose - 0.3 && T < 14 ? (T < I.pich ? 0.35 : 1) : 0, vent: V3 = T > I.c1 && T < I.c1 + 1 ? [1.1 * (1 - k01(T, I.c1 + 0.3, I.c1 + 0.9)), 0.2, 0] : fige(T) > 0.9 ? [0.12, 0.02, 0.05] : gl ? [-1.0, 0.15, 0.15] : T > 38.7 && T < 41.7 ? [-0.5, 0.05, 0.1] : [0.22 + 0.1 * Math.sin(T * 1.7), 0.03, 0.12];
  return perso("minuit", [e.p[0] + jolt, e.p[1], e.p[2]], e.ry, q, face, { rx: e.rx, chapeau: T < I.upper, doigt, doigtG, tinte: tinte(T), habit: { vent } });
}
/** Elma, sans prénom, sans couleur, au bord du trottoir. */
export const PE: V3 = [-2.5, 0.14, -8.9];
export const elma = (T: number): ActeurM => perso("elma", PE, 0.6 + 0.1 * Math.sin(T * 0.6), Q({ torse: 0.06, tete: [0.12, 0.3, 0], bg: [-0.5, -0.05, -1.3], bd: [-0.5, -0.05, -1.3] }), FACE.triste, { gris: k01(T, 0.1, 1.0) });
export const presents = (T: number): ActeurM[] => { const l = [minuit(T), mael(T)]; if (T < 25.5) l.push(elma(T)); return l; };
export { tourne, lisse };

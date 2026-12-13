/**
 * « L'auto-école de l'enfer » (humour, deux voix : `moniteur`, `candidat`) — l'histoire, image par image. Fichier PUR (aucun DOM, aucun tsx) :
 * chargé aussi par node pour les sons. TOUT est calé sur les mots de la voix : `t(d, scène, k)` = début RÉEL (piste audio) du mot k de la scène ;
 * `cut(scène, k)` = instant de la coupe d'un plan qui démarre sur ce mot (minutage brut − 0,06 s). Aucun temps fixe.
 * Cinq décors éloignés les uns des autres dans le même monde (comme des plateaux de tournage), en plein jour :
 *   0 la rue de l'AUTO-ÉCOLE DU ROND-POINT (vitrine, TABLEAU D'HONNEUR barré de rouge) ; 1 le PARKING (marquages, poubelles, cônes) ;
 *   2 la rue du CRÉNEAU (voiture rouge, voiture bleue, trottoir, mur) ; 3 le grand ROND-POINT (îlot fleuri, RADAR, banc de la mamie) ;
 *   4 l'AVENUE (piste de slalom en cônes, autres voitures, CENTRE D'EXAMEN au bout).
 * La voiture d'auto-école ROULE vraiment : trajectoires analytiques par scène, cap tiré de la vitesse, roulis (virages), tangage (freinages),
 * rebonds (chocs), roues qui tournent (distance parcourue), clignotants, feux stop.
 */
import type { Minutage, RecitBlocs } from "../../decoupage";
import type { DonneesConte } from "../lib";
import { PI, alea, assis, borne, centreTete, debout, fen, k01, lisse, marche, mel, mixM, pt, squelette, sursaut, tr, type M4, type Pose, type V3 } from "./poses";

export type Rep = { qui: string; scene: number; debut: number; fin: number; mot0: number; mot1: number };
export type DonneesB = DonneesConte & {
  rep: Rep[];
  mots: Minutage["mots"];
  /** retard de la piste audio sur le minutage (s) */
  dec: number;
  /** [début réel, fin réelle] de chaque mot, par scène */
  mw: Array<Array<[number, number]>>;
  /** début BRUT (minutage) de chaque mot, par scène */
  mr: number[][];
  e: Ev;
};
export const R = (c: { data: unknown }) => c.data as DonneesB;
type Mw = { mw: DonneesB["mw"] };
export const t = (d: Mw, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[0] ?? 0;
export const f = (d: Mw, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[1] ?? 0;
export const AVANCE = 0.06;
const cutR = (mr: number[][], s: number, k: number) => (mr[s]?.[Math.min(k, (mr[s]?.length ?? 1) - 1)] ?? 0) - AVANCE;

export function completer(base: DonneesConte, r: RecitBlocs, m: Minutage): DonneesB {
  const dec = -((r as unknown as { decalage_mots?: number }).decalage_mots ?? 0);
  const mw: DonneesB["mw"] = m.scenes.map(() => []);
  const mr: number[][] = m.scenes.map(() => []);
  for (const w of m.mots) {
    (mw[w.scene] ??= []).push([w.debut + dec, w.fin + dec]);
    (mr[w.scene] ??= []).push(w.debut);
  }
  const rep = ((m as unknown as { repliques?: Rep[] }).repliques ?? []) as Rep[];
  const fin = Math.max(base.fin, m.duree + ((r as unknown as { queue?: number }).queue ?? 0));
  return { ...base, fin, rep, mots: m.mots, dec, mw, mr, e: evenements({ mw }, mr) };
}

// ------------------------------------------------------------------ Décors (origines)
export const LIEUX: V3[] = [
  [0, 0, 0],
  [140, 0, 0],
  [280, 0, 0],
  [0, 0, 170],
  [180, 0, 170],
];
export const L = (lieu: number, x: number, y: number, z: number): V3 => [LIEUX[lieu][0] + x, LIEUX[lieu][1] + y, LIEUX[lieu][2] + z];
export const lieuDe = (p: V3) => (p[2] > 85 ? (p[0] > 90 ? 4 : 3) : p[0] > 210 ? 2 : p[0] > 70 ? 1 : 0);
/** Décor de chaque scène. */
export const LIEU_SCENE = [0, 1, 2, 3, 4, 4, 4, 4];

/** La voiture d'auto-école (repère : sol, centre ; +z = l'avant, +x = la gauche du conducteur). Citadine cubique ORIGINALE. */
export const AUTO = { L: 6.4, W: 3.8, H: 3.45, R: 0.62, rx: 1.72, rz: 2.1, plancher: 0.5 };
/** Sièges (repère voiture) : le candidat conduit (à gauche), le moniteur à droite. */
export const SIEGE_C: V3 = [0.9, 0.5, -0.55];
export const SIEGE_M: V3 = [-0.9, 0.5, -0.55];
export const ASSISE = 0.5;
/** La rue de l'auto-école (décor 0) : façade au nord (z = -8). */
export const ECOLE = { z: -9, x0: -8, x1: 8, trottoir: -5.6, voiture: [4.2, -3.4] as [number, number], tableau: [-2.2, 2.2, -8.78] as V3 };
/** La rue du créneau (décor 2) : voitures garées le long du trottoir nord (bordure z = -5.5), mur des façades à z = -12. */
export const CRENEAU = { rouge: -7.2, bleue: 7.2, z: -3.4, bord: -5.5, mur: -12 };
/** Le rond-point (décor 3) : anneau de roulage, îlot, banc de la mamie (à l'est), radar au centre de l'îlot. */
export const ROND = { r: 9.8, ilot: 5.6, ext: 14.2, mamie: PI / 2, banc: 17.0 };
/** L'avenue (décor 4) : chaussée z ∈ [-6, 6], cônes du slalom. */
export const CONES_X = [-50, -44, -38, -32, -26];
export const CONE_Z = 2.2;
/** Le cône qui s'envole (le 4e). */
export const CONE_VOL = 3;

// ------------------------------------------------------------------ Maths
/** Trapèze de vitesse : distance normalisée 0..1 (accélération sur `a`, décélération sur `b`, fractions du temps). */
export function trapeze(u: number, a: number, b: number): number {
  const x = borne(u);
  const vm = 1 / (1 - a / 2 - b / 2);
  if (x < a) return (vm * x * x) / (2 * a);
  if (x < 1 - b) return vm * (a / 2 + (x - a));
  const w = 1 - x;
  return 1 - (vm * w * w) / (2 * b);
}
const proche = (a: number, ref: number) => {
  let x = a;
  while (x - ref > PI) x -= 2 * PI;
  while (x - ref < -PI) x += 2 * PI;
  return x;
};
export const melA = (a: number, b: number, k: number) => mel(a, proche(b, a), k);
export const viserA = (a: V3, b: V3) => Math.atan2(b[0] - a[0], b[2] - a[2]);

// ------------------------------------------------------------------ Événements
export type Ev = ReturnType<typeof evenements>;
export function evenements(d: Mw, mr: number[][]) {
  const T = (s: number, k: number) => t(d, s, k);
  const Fi = (s: number, k: number) => f(d, s, k);
  const C = (s: number, k: number) => cutR(mr, s, k);
  const e = {
    // S0 — l'accroche
    bienvenue: T(0, 0),
    moniteur0: T(0, 5),
    jai0: T(0, 8),
    elimine0: T(0, 9),
    quatre: T(0, 10),
    elim1: T(0, 16),
    comment: T(0, 17),
    recales: T(0, 21),
    pour0: T(0, 22),
    // S1 — les yeux fermés
    demarrez: T(1, 0),
    lesYeux: T(1, 1),
    yeuxQ: T(1, 4),
    un1: T(1, 8),
    sent: T(1, 11),
    route: T(1, 13),
    jai1: T(1, 14),
    cest1: T(1, 18),
    exact1: T(1, 19),
    fin1: Fi(1, 25),
    // S2 — le créneau
    creneau: T(2, 0),
    entre: T(2, 1),
    rouge: T(2, 3),
    bleue: T(2, 6),
    la2: T(2, 7),
    cetait: T(2, 8),
    cest2: T(2, 11),
    exact2: T(2, 12),
    fin2a: Fi(2, 18),
    cest2b: T(2, 19),
    faute: T(2, 21),
    retro: T(2, 23),
    toi: T(2, 24),
    puni: T(2, 27),
    // S3 — le rond-point
    a3: T(3, 0),
    encore1: T(3, 2),
    encore2: T(3, 5),
    on3: T(3, 8),
    rond: T(3, 11),
    itin: T(3, 16),
    on3b: T(3, 18),
    tournis: T(3, 21),
    radars: T(3, 23),
    et3: T(3, 24),
    cest3: T(3, 30),
    exact3: T(3, 31),
    fin3: Fi(3, 37),
    // S4 — le cône
    slalom: T(4, 0),
    plus1: T(4, 2),
    plus2: T(4, 5),
    il4: T(4, 8),
    cone: T(4, 12),
    toit: T(4, 15),
    parfait: T(4, 16),
    maint: T(4, 17),
    prio: T(4, 20),
    // S5 — le craquage
    clign: T(5, 0),
    retro5: T(5, 1),
    frein: T(5, 2),
    serieux: T(5, 3),
    cest5: T(5, 8),
    exact5: T(5, 9),
    fin5a: Fi(5, 15),
    mais5: T(5, 16),
    parce: T(5, 19),
    jamais: T(5, 25),
    stop: T(5, 27),
    vous5: T(5, 29),
    conduire5: T(5, 32),
    // S6 — l'aveu
    conduire6: T(6, 0),
    conduire6b: T(6, 1),
    disons: T(6, 2),
    entraine: T(6, 5),
    vous6: T(6, 6),
    cette: T(6, 10),
    cest6: T(6, 12),
    reviser: T(6, 14),
    je6: T(6, 15),
    repasse: T(6, 16),
    permis6: T(6, 18),
    jeudi: T(6, 19),
    quatorze: T(6, 20),
    // S7 — recalé
    par: T(7, 0),
    vous7: T(7, 2),
    recale: T(7, 5),
    recaleQ: T(7, 6),
    mais7: T(7, 8),
    vous7b: T(7, 11),
    monte: T(7, 13),
    permis7: T(7, 20),
    cest7: T(7, 21),
    exact7: T(7, 22),
    fin7a: Fi(7, 28),
    et7: T(7, 29),
    combien: T(7, 34),
    fin7: Fi(7, 40),
  };
  const cuts = {
    scene: Array.from({ length: 8 }, (_, s) => C(s, 0) - 0.005),
    /** le candidat est assis au volant (coupe sur l'insert du tableau d'honneur) */
    monte: C(0, 8) - 0.005,
    /** plan final : le moniteur est descendu, fier, à côté de la voiture */
    final: C(7, 34) - 0.005,
  };
  // les cinq phrases fétiches (« C'est exactement ce qu'il ne fallait pas faire. »)
  const fetiches: Array<[number, number]> = [
    [e.cest1, e.fin1],
    [e.cest2, e.fin2a],
    [e.cest3, e.fin3],
    [e.cest5, e.fin5a],
    [e.cest7, e.fin7a],
  ];
  // ---- S1 le parking : départ les yeux fermés, choc dans les poubelles, banane sur le pare-brise, arrêt
  const dep1 = e.un1 + 0.3;
  const choc1 = e.sent + 0.42;
  const arret1 = e.route + 0.42;
  // ---- S2 le créneau
  const appro0 = cuts.scene[2] - 0.5;
  const appro1 = e.bleue + 0.15;
  const recul0 = appro1 + 0.12;
  const recul1 = recul0 + 0.45;
  const spin0 = recul1;
  const spin1 = spin0 + 1.2;
  // ---- S3 le rond-point : 1er passage devant la mamie, période d'un tour
  const passe1 = e.a3 + 0.3;
  const tour = 1.85;
  // ---- S4-S7 l'avenue : profil de vitesse (instants, vitesses) — x = intégrale
  const t0av = cuts.scene[4] - 0.4;
  const vit: Array<[number, number]> = [
    [t0av, 14],
    [t0av + 3.3, 14],
    [t0av + 4.1, 9],
    [e.maint - 0.2, 9],
    [e.maint + 0.2, 11],
    [cuts.scene[5] + 0.2, 11],
    [e.clign + 1.0, 8],
    [e.frein, 6],
    [e.frein + 0.85, 0],
    [e.parce + 0.1, 0],
    [e.parce + 1.2, 5],
    [e.stop, 5],
    [e.stop + 0.14, 0],
  ];
  return {
    ...e,
    cuts,
    /** il ouvre la portière conducteur ; elle se referme une fois assis */
    porte0: C(0, 8) - 0.55,
    porte1: C(0, 8) + 0.35,
    fetiches,
    dep1,
    choc1,
    arret1,
    banane1: choc1 + 0.55,
    appro0,
    appro1,
    recul0,
    recul1,
    spin0,
    spin1,
    hitBleue: spin0 + 0.32,
    hitRouge: spin0 + 0.72,
    passe1,
    tour,
    t0av,
    vit,
    /** le 4e cône est heurté (le pare-chocs avant l'atteint) */
    coneHit: 0,
    coneToit: 0,
    /** le frein à main : arrêt net */
    frm: e.stop + 0.02,
    /** la planchette s'envole et retombe sur le capot */
    planche0: e.stop + 0.08,
    planche1: e.stop + 1.4,
    /** la boîte à gants s'ouvre */
    gants: e.cette + 0.55,
    /** coup de tampon */
    tampon: e.recale + 0.1,
  };
}
/** Scène courante (selon les coupes de plans). */
export function sceneA(e: Ev, T: number): number {
  let s = 0;
  for (let i = 0; i < e.cuts.scene.length; i++) if (T >= e.cuts.scene[i]) s = i;
  return s;
}

// ------------------------------------------------------------------ L'avenue : x(T) intégré du profil de vitesse
function vAv(e: Ev, T: number): number {
  const v = e.vit;
  if (T <= v[0][0]) return v[0][1];
  for (let i = 1; i < v.length; i++) if (T <= v[i][0]) return mel(v[i - 1][1], v[i][1], (T - v[i - 1][0]) / Math.max(1e-4, v[i][0] - v[i - 1][0]));
  return v[v.length - 1][1];
}
const cacheAv = new WeakMap<Ev, Float32Array>();
const AV_PAS = 1 / 120;
function xAv(e: Ev, T: number): number {
  let tab = cacheAv.get(e);
  if (!tab) {
    const n = Math.ceil((e.vit[e.vit.length - 1][0] + 40 - e.t0av) / AV_PAS) + 2;
    tab = new Float32Array(n);
    let x = -66;
    for (let i = 0; i < n; i++) {
      tab[i] = x;
      const t0 = e.t0av + i * AV_PAS;
      x += ((vAv(e, t0) + vAv(e, t0 + AV_PAS)) / 2) * AV_PAS;
    }
    cacheAv.set(e, tab);
  }
  const u = (T - e.t0av) / AV_PAS;
  if (u <= 0) return tab[0] + vAv(e, e.t0av) * (T - e.t0av);
  const i = Math.min(tab.length - 2, Math.floor(u));
  return mel(tab[i], tab[i + 1], u - i);
}
/** Instant où la voiture de l'avenue atteint x (recherche). */
function quandX(e: Ev, x: number): number {
  let a = e.t0av;
  let b = e.vit[e.vit.length - 1][0];
  for (let i = 0; i < 50; i++) {
    const m = (a + b) / 2;
    if (xAv(e, m) < x) a = m;
    else b = m;
  }
  return (a + b) / 2;
}
const cacheEv = new WeakMap<Ev, { coneHit: number; coneToit: number; xFin: number; xStop: number }>();
/** Instants dérivés de la trajectoire de l'avenue (calculés une fois). */
export function avenue(e: Ev) {
  let c = cacheEv.get(e);
  if (!c) {
    const coneHit = quandX(e, CONES_X[CONE_VOL] - AUTO.L / 2 + 0.2);
    c = { coneHit, coneToit: coneHit + 0.78, xFin: xAv(e, e.stop + 2), xStop: xAv(e, e.frein + 1.2) };
    cacheEv.set(e, c);
  }
  return c;
}

// ------------------------------------------------------------------ La voiture d'auto-école
export type Auto = {
  id: string;
  p: V3;
  ry: number;
  roulis: number;
  tangage: number;
  saut: number;
  /** rotation des roues (rad), braquage des roues avant (rad) */
  roue: number;
  braq: number;
  clignoG: boolean;
  clignoD: boolean;
  /** feux de détresse (alarme) */
  warn: number;
  /** feux stop allumés */
  stop: boolean;
  couleur: string;
  ecole?: boolean;
  /** recul (feux blancs) */
  recul?: boolean;
  /** rétroviseur droit : 0 normal, 1 tourné « contre le mur » */
  retro?: number;
  /** portière conducteur : 0 fermée, 1 ouverte */
  porte?: number;
  /** boîte à gants : 0 fermée, 1 ouverte */
  gants?: number;
  /** cône sur le toit (0 : absent ; sinon intensité de « gyrophare ») */
  cone?: number;
  conducteur?: number;
};
type Pos2 = { x: number; z: number; ry?: number };
/** Trajectoire de la voiture d'auto-école dans la scène s (coordonnées du décor). */
function chemin(d: DonneesB, s: number, T: number): Pos2 {
  const e = d.e;
  if (s === 0) return { x: ECOLE.voiture[0], z: ECOLE.voiture[1], ry: -PI / 2 };
  if (s === 1) {
    // parking : départ les yeux fermés, zigzags, les poubelles, arrêt
    if (T < e.dep1) return { x: -17, z: 0, ry: capDe(d, 1, e.dep1 + 0.12) };
    const u = (T - e.dep1) / (e.arret1 - e.dep1);
    const k = trapeze(u, 0.35, 0.12);
    const x = -17 + 31 * k;
    const z = 2.3 * Math.sin(PI * 2.6 * k) * borne(k / 0.12);
    return { x, z };
  }
  if (s === 2) {
    // approche (vers -x), recul, tête-à-queue à 360°, deux roues sur le trottoir
    if (T < e.appro1) {
      const k = trapeze((T - e.appro0) / (e.appro1 - e.appro0), 0.05, 0.4);
      return { x: mel(38, -8.4, k), z: 0.5, ry: -PI / 2 };
    }
    if (T < e.recul1) {
      const k = trapeze((T - e.recul0) / (e.recul1 - e.recul0), 0.4, 0.3);
      return { x: mel(-8.4, -2.0, k), z: mel(0.5, -1.0, k), ry: -PI / 2 + 0.15 * k };
    }
    const k = lisse((T - e.spin0) / (e.spin1 - e.spin0));
    const k2 = trapeze((T - e.spin0) / (e.spin1 - e.spin0), 0.15, 0.5);
    const ry = mel(-PI / 2 + 0.15, -PI / 2 + 0.32 - 2 * PI, k2);
    const w = Math.sin(PI * k);
    return { x: mel(-2.0, 0.4, k) + 0.9 * w * Math.sin(k * 7), z: mel(-1.0, -4.3, k) + 0.6 * w, ry };
  }
  if (s === 3) {
    const a = ROND.mamie + ((2 * PI) / e.tour) * (T - e.passe1);
    return { x: ROND.r * Math.sin(a), z: ROND.r * Math.cos(a), ry: a + PI / 2 };
  }
  // l'avenue (S4 à S7)
  const x = xAv(e, T);
  let z = CONE_Z;
  // le slalom entre les cônes
  if (x > CONES_X[0] - 8 && x < CONES_X[CONES_X.length - 1] + 6) z = CONE_Z + 2.7 * Math.cos((PI * (x - CONES_X[0])) / 6) * borne((x - CONES_X[0] + 8) / 5) * borne((CONES_X[CONES_X.length - 1] + 6 - x) / 5);
  // « prioritaires » : au milieu de la chaussée
  const tm = e.maint;
  z = mel(z, 0, k01(T, tm - 0.6, tm + 0.3));
  // le frein à main : tête-à-queue partiel vers le centre d'examen
  const frm = k01(T, e.frm, e.frm + 0.45);
  return { x, z: z - 0.8 * frm, ry: T >= e.frm ? PI / 2 + 0.55 * trapeze((T - e.frm) / 0.45, 0.1, 0.6) : undefined };
}
/** Cap (rad) tiré de la vitesse, ou imposé par la trajectoire. */
function capDe(d: DonneesB, s: number, T: number): number {
  const p = chemin(d, s, T);
  if (p.ry !== undefined) return p.ry;
  for (const dt of [0.03, 0.1, 0.25, 0.6, 1.2, 2.5]) {
    const a = chemin(d, s, T - dt);
    const b = chemin(d, s, T + dt);
    const vx = b.x - a.x;
    const vz = b.z - a.z;
    if (Math.hypot(vx, vz) > 0.02 * dt) return Math.atan2(vx, vz);
  }
  return PI / 2;
}
const memoAuto = new Map<string, Auto>();
/** État complet de la voiture d'auto-école. */
export function autoEcole(d: DonneesB, T: number): Auto {
  const cle = `${T.toFixed(4)}|${d.e.cuts.scene[1].toFixed(4)}`;
  const m = memoAuto.get(cle);
  if (m) return m;
  const e = d.e;
  const s = sceneA(e, T);
  const lieu = LIEU_SCENE[s];
  const p = chemin(d, s, T);
  const ry = capDe(d, s, T);
  const h = 1 / 30;
  const pa = chemin(d, s, T - h);
  const pb = chemin(d, s, T + h);
  const ra = capDe(d, s, T - h);
  const rb = capDe(d, s, T + h);
  const fx = Math.sin(ry);
  const fz = Math.cos(ry);
  const v = ((pb.x - pa.x) * fx + (pb.z - pa.z) * fz) / (2 * h);
  const w = proche(rb, ra) - ra;
  const wr = w / (2 * h);
  const pa2 = chemin(d, s, T - 2 * h);
  const pb2 = chemin(d, s, T + 2 * h);
  const vA = ((pa.x - pa2.x) * fx + (pa.z - pa2.z) * fz) / h;
  const vB = ((pb2.x - pb.x) * fx + (pb2.z - pb.z) * fz) / h;
  const acc = (vB - vA) / (2 * h);
  let roulis = borne(0.0035 * v * wr, -0.12, 0.12);
  let tangage = borne(-0.01 * acc, -0.09, 0.11);
  let saut = 0;
  // distance parcourue (roues) : intégrée depuis le début de la scène
  const t0 = e.cuts.scene[s] - 0.6;
  let dist = 0;
  let q = chemin(d, s, t0);
  for (let tt = t0 + 0.05; tt <= T + 1e-6; tt += 0.05) {
    const n = chemin(d, s, tt);
    const c = capDe(d, s, tt);
    dist += (n.x - q.x) * Math.sin(c) + (n.z - q.z) * Math.cos(c);
    q = n;
  }
  let clignoG = false;
  let clignoD = false;
  let warn = 0;
  let stop = acc < -2.5 && Math.abs(v) > 0.3;
  let recul = v < -0.3;
  let retro = 0;
  let gants = 0;
  let cone = 0;
  const y0 = 0;
  let porte = 0;
  // ---- chocs, détails par scène
  if (s === 0) porte = fen(T, e.porte0, e.porte0 + 0.3, e.porte1, e.porte1 + 0.25);
  if (s === 1) {
    for (let i = 0; i < 5; i++) saut += 0.1 * Math.max(0, sursaut(T, e.choc1 + i * 0.09, 22, 0.12));
    if (T >= e.arret1 - 0.1) saut += 0.12 * Math.max(0, sursaut(T, e.arret1, 16, 0.16));
  }
  if (s === 2) {
    saut += 0.16 * Math.abs(sursaut(T, e.hitBleue, 20, 0.12)) + 0.16 * Math.abs(sursaut(T, e.hitRouge, 20, 0.12));
    const pose = k01(T, e.spin1 - 0.25, e.spin1);
    // deux roues (côté droit) sur le trottoir : la caisse penche
    roulis = mel(roulis, -0.075, pose) + 0.05 * sursaut(T, e.spin1 - 0.1, 14, 0.18);
    saut += 0.13 * pose + 0.1 * Math.abs(sursaut(T, e.spin1 - 0.1, 16, 0.14));
    if (T >= e.spin1) tangage = 0.02 * sursaut(T, e.spin1, 12, 0.2);
    if (T >= e.creneau && T < e.appro1) clignoD = true;
    retro = k01(T, e.toi + 0.15, e.puni + 0.05);
  }
  if (s === 3) {
    clignoD = true;
    roulis = 0.1;
  }
  if (s >= 4) {
    const av = avenue(e);
    if (T >= av.coneToit) cone = 1;
    if (s === 4) {
      saut += 0.1 * Math.abs(sursaut(T, av.coneHit, 18, 0.1)) + 0.07 * Math.abs(sursaut(T, av.coneToit, 18, 0.12));
      if (T >= e.maint - 0.1) cone = 2;
    }
    if (s === 5) {
      if (T >= e.clign - 0.1 && T < e.frein + 1.2) clignoG = true;
      if (T >= e.frein - 0.05 && T < e.frein + 1.4) stop = true;
      if (T >= e.parce && T < e.stop) clignoG = false;
      // le frein à main : nez qui plonge, arrière qui se soulève
      tangage += 0.16 * Math.max(0, sursaut(T, e.frm, 9, 0.22)) + (T >= e.frm ? 0.03 * Math.exp(-(T - e.frm) / 0.5) : 0);
      saut += 0.06 * Math.abs(sursaut(T, e.frm + 0.15, 14, 0.15));
      if (T >= e.frm) stop = T < e.frm + 0.9;
    }
    if (s >= 6) warn = 0;
    gants = k01(T, e.gants, e.gants + 0.3);
  }
  roulis = borne(roulis, -0.14, 0.14);
  const o = L(lieu, p.x, y0, p.z);
  const res: Auto = {
    id: "ecole",
    p: o,
    ry,
    roulis,
    tangage,
    saut,
    roue: dist / AUTO.R,
    braq: borne(wr * 0.12, -0.5, 0.5),
    clignoG,
    clignoD,
    warn,
    stop,
    couleur: "#F7F7F2",
    ecole: true,
    recul,
    retro,
    gants,
    cone,
    porte,
  };
  if (memoAuto.size > 400) memoAuto.clear();
  memoAuto.set(cle, res);
  return res;
}
/** Repère de la caisse (avec roulis, tangage, rebond). */
export function repereAuto(a: Auto): M4 {
  return tr(null, [a.p[0], a.p[1] + a.saut, a.p[2]], [a.tangage, a.ry, a.roulis], 1, "YXZ");
}
/** Repère du châssis (sans roulis ni tangage : les roues restent au sol). */
export function repereChassis(a: Auto): M4 {
  return tr(null, a.p, [0, a.ry, 0]);
}
/** Point du repère de la voiture → monde. */
export const surAuto = (a: Auto, v: V3): V3 => pt(repereAuto(a), v);
/** Point du repère de la voiture, sans roulis ni tangage (caméras stables). */
export function surAutoPlat(a: Auto, v: V3): V3 {
  const c = Math.cos(a.ry);
  const s = Math.sin(a.ry);
  return [a.p[0] + v[0] * c + v[2] * s, a.p[1] + v[1], a.p[2] - v[0] * s + v[2] * c];
}

// ------------------------------------------------------------------ Les autres voitures
export function autresAutos(d: DonneesB, T: number): Auto[] {
  const e = d.e;
  const s = sceneA(e, T);
  const l: Auto[] = [];
  const base = (id: string, lieu: number, x: number, z: number, ry: number, couleur: string, o: Partial<Auto> = {}): Auto => ({ id, p: L(lieu, x, 0, z), ry, roulis: 0, tangage: 0, saut: 0, roue: 0, braq: 0, clignoG: false, clignoD: false, warn: 0, stop: false, couleur, ...o });
  if (s === 0) l.push(base("gar0", 0, -17, -3.4, -PI / 2, "#3F8A5A"));
  if (s === 1) {
    l.push(base("p1", 1, -6, -13.5, PI, "#C8C2B8"));
    l.push(base("p2", 1, 12, -13.5, PI, "#4A6AA8"));
    l.push(base("p3", 1, 18, 13.5, 0, "#E2B33C"));
  }
  if (s === 2) {
    // la rouge (devant) et la bleue (derrière) : secouées au choc, détresse qui clignote
    const ch = (t0: number) => 0.3 * sursaut(T, t0, 18, 0.14);
    const wr = T >= e.hitRouge ? 1 : 0;
    const wb = T >= e.hitBleue ? 1 : 0;
    l.push(base("rouge", 2, CRENEAU.rouge - ch(e.hitRouge), CRENEAU.z, -PI / 2, "#D7262E", { warn: wr, roulis: 0.05 * sursaut(T, e.hitRouge, 16, 0.16), saut: 0.08 * Math.abs(sursaut(T, e.hitRouge, 18, 0.12)) }));
    l.push(base("bleue", 2, CRENEAU.bleue + ch(e.hitBleue), CRENEAU.z, -PI / 2, "#2A6AD8", { warn: wb, roulis: -0.05 * sursaut(T, e.hitBleue, 16, 0.16), saut: 0.08 * Math.abs(sursaut(T, e.hitBleue, 18, 0.12)) }));
    l.push(base("gar2", 2, 22, CRENEAU.z, -PI / 2, "#8A8A92"));
    l.push(base("gar3", 2, -22, CRENEAU.z, -PI / 2, "#E2B33C"));
  }
  if (s === 3) {
    // une voiture qui attend pour entrer dans le rond-point (au sud-ouest)
    l.push(base("att3", 3, -3.0, ROND.ext + 9.5, PI, "#3F8A5A", { conducteur: 1 }));
  }
  if (s === 4) {
    // l'avenue (S5 seulement : ensuite elles ont filé, la voie reste libre pour les plans de la fin) : deux voitures devant (dans notre sens), deux en face ; à « prioritaires », elles pilent et s'écartent
    const tm = e.maint;
    const ecart = (t0: number) => k01(T, t0, t0 + 0.55);
    const roule = (x0: number, v: number, t0: number) => x0 + v * (Math.min(T, t0 + 0.6) - e.t0av) - (T > t0 ? 0 : 0);
    const AV: Array<[string, number, number, number, string, number, number]> = [
      // id, x0, v, sens, couleur, z0, z1
      ["av1", 2, 4.5, 1, "#3F8A5A", CONE_Z, 5.0],
      ["av2", 14, 4.5, 1, "#E2B33C", CONE_Z, 5.0],
      ["av3", 78, -7, -1, "#8A8A92", -CONE_Z, -5.0],
      ["av4", 96, -7, -1, "#9A4AB8", -CONE_Z, -5.0],
    ];
    AV.forEach(([id, x0, v, sens, coul, z0, z1], i) => {
      const t0 = tm + 0.05 + 0.12 * i;
      const k = ecart(t0);
      const x = roule(x0, v, t0) + v * 0.35 * k;
      const freine = T >= t0 && T < t0 + 0.9;
      const ry = (sens > 0 ? PI / 2 : -PI / 2) + (sens > 0 ? -0.35 : -0.35) * Math.sin(PI * k);
      l.push(base(id, 4, x, mel(z0, z1, lisse(k)), ry, coul, { stop: freine, tangage: 0.08 * Math.max(0, sursaut(T, t0 + 0.1, 10, 0.25)), warn: T >= t0 + 0.3 && s === 4 ? 1 : 0, conducteur: i + 2, roue: x / AUTO.R }));
    });
  }
  return l;
}

// ------------------------------------------------------------------ Poubelles, cônes, banane
export type Bac = { p: V3; r: V3; couvercle: { p: V3; r: V3 } | null; couche: boolean };
type Hit = { t: number; p: V3; vx: number; vz: number };
const cacheBacs = new WeakMap<Ev, Hit[]>();
/** Les cinq poubelles du parking : chacune est fauchée quand le pare-chocs avant l'atteint. */
export function bacsParking(d: DonneesB): Hit[] {
  const e = d.e;
  let h = cacheBacs.get(e);
  if (!h) {
    h = [];
    for (let i = 0; i < 5; i++) {
      const t0 = e.choc1 + i * 0.09;
      const a = chemin(d, 1, t0);
      const ry = capDe(d, 1, t0);
      const lat = (i % 2 ? 1 : -1) * 0.55;
      const p = L(1, a.x + Math.sin(ry) * (AUTO.L / 2 + 0.3) + Math.cos(ry) * lat, 0, a.z + Math.cos(ry) * (AUTO.L / 2 + 0.3) - Math.sin(ry) * lat);
      const b = chemin(d, 1, t0 + 0.05);
      const v = Math.hypot(b.x - a.x, b.z - a.z) / 0.05;
      h.push({ t: t0, p, vx: Math.sin(ry) * v * 0.75 + Math.cos(ry) * lat * 6, vz: Math.cos(ry) * v * 0.75 - Math.sin(ry) * lat * 6 });
    }
    cacheBacs.set(e, h);
  }
  return h;
}
export function bacs(d: DonneesB, T: number): Bac[] {
  const e = d.e;
  if (sceneA(e, T) !== 1) return [];
  return bacsParking(d).map((h, i) => {
    const u = T - h.t;
    if (u < 0) return { p: h.p, r: [0, 0.2 * i, 0], couvercle: { p: [h.p[0], h.p[1] + 1.3, h.p[2]], r: [0, 0.2 * i, 0] }, couche: false };
    const vy = 5.5 + 1.2 * alea(i * 3.3);
    const tv = (2 * vy) / 9.8;
    const uu = Math.min(u, tv);
    const x = h.p[0] + h.vx * uu + (u > tv ? h.vx * 0.15 * (1 - Math.exp(-(u - tv) / 0.15)) : 0);
    const z = h.p[2] + h.vz * uu + (u > tv ? h.vz * 0.15 * (1 - Math.exp(-(u - tv) / 0.15)) : 0);
    const y = Math.max(0, vy * uu - 4.9 * uu * uu);
    const rot = Math.min(u, tv) * (6 + 3 * alea(i * 7.1));
    const r: V3 = u < tv ? [rot, i, rot * 0.6] : [PI / 2, i + 0.6, 0.2 * (i % 2)];
    // le couvercle s'envole plus haut et retombe plus loin
    const vc = 8 + alea(i * 5.1);
    const tc = (2 * vc) / 9.8;
    const uc = Math.min(u, tc);
    const cp: V3 = [h.p[0] + h.vx * 1.3 * uc, Math.max(0.05, 1.3 + vc * uc - 4.9 * uc * uc), h.p[2] + h.vz * 1.3 * uc + (i % 2 ? 1 : -1) * 1.5 * uc];
    const cr: V3 = u < tc ? [uc * 9, uc * 4, 0] : [0, i, 0];
    return { p: [x, y, z], r, couvercle: { p: cp, r: cr }, couche: u >= tv };
  });
}
/** La peau de banane : jaillit d'une poubelle, colle au pare-brise (repère voiture), y reste. */
export function banane(d: DonneesB, T: number): { M: M4 } | null {
  const e = d.e;
  if (sceneA(e, T) !== 1) return null;
  const h = bacsParking(d)[2];
  if (T < h.t) return null;
  const cible: V3 = [0.35, 2.35, 1.58];
  if (T >= e.banane1) {
    const a = autoEcole(d, T);
    return { M: tr(repereAuto(a), cible, [0.35, 0, 0.4]) };
  }
  const a1 = autoEcole(d, e.banane1);
  const q = surAuto(a1, cible);
  const k = (T - h.t) / (e.banane1 - h.t);
  const p: V3 = [mel(h.p[0], q[0], k), mel(h.p[1] + 1.2, q[1], k) + 4 * k * (1 - k) * 3.5, mel(h.p[2], q[2], k)];
  return { M: tr(null, p, [k * 9, k * 5, 0]) };
}
/** La feuille d'examen du candidat, posée sur le tableau de bord devant le moniteur (repère voiture : centre, face vers le haut). */
export const FEUILLE: V3 = [-0.62, 2.29, 1.02];
/** Le cône qui s'envole (S4) : vol en tournoyant, puis posé sur le toit. */
export function coneVolant(d: DonneesB, T: number): M4 | null {
  const e = d.e;
  const s = sceneA(e, T);
  if (s < 4) return null;
  const av = avenue(e);
  const top: V3 = [0.15, AUTO.H + 0.02, -1.45];
  if (T >= av.coneToit) {
    const a = autoEcole(d, T);
    const w = s === 4 ? 0.12 * sursaut(T, av.coneToit, 12, 0.25) : 0;
    return tr(repereAuto(a), top, [0.12 + w, 0.3, -0.1 + w]);
  }
  if (T < av.coneHit) return tr(null, L(4, CONES_X[CONE_VOL], 0, CONE_Z), [0, 0, 0]);
  const a = autoEcole(d, av.coneToit);
  const q = surAuto(a, top);
  const p0 = L(4, CONES_X[CONE_VOL], 0, CONE_Z);
  const k = (T - av.coneHit) / (av.coneToit - av.coneHit);
  const p: V3 = [mel(p0[0], q[0], k), mel(p0[1], q[1], k) + 4 * k * (1 - k) * 4.5, mel(p0[2], q[2], k)];
  return tr(null, p, [k * 11, k * 3, k * 7]);
}

// ------------------------------------------------------------------ Voix
/** Bouche : 0 fermée, 1 ouverte, 2 grande, 3 énorme. Ne s'anime QUE sur les répliques du personnage. */
export function parle(d: DonneesB, qui: string, T: number): 0 | 1 | 2 | 3 {
  const u = T - d.dec;
  for (const r of d.rep) {
    if (r.qui !== qui || u < r.debut - 0.02 || u > r.fin + 0.06) continue;
    for (let i = r.mot0; i <= r.mot1; i++) {
      const w = d.mots[i];
      if (!w || u < w.debut - 0.02 || u > w.fin + 0.04) continue;
      const ph = Math.floor((u - w.debut) * 9.5 + i * 1.7);
      if (/!/.test(w.texte) || /^[A-ZÉÈÊÀ]{3,}/.test(w.texte)) return ph % 3 === 0 ? 2 : 3;
      return ph % 3 === 0 ? 1 : 2;
    }
    return 0;
  }
  return 0;
}

// ------------------------------------------------------------------ Visages et acteurs
export type Yeux = "normal" | "grand" | "rond" | "plisse" | "mifermes" | "ferme" | "joie" | "furie" | "points" | "tic" | "spirale" | "bas" | "etoiles";
export type Sourcils = "aucun" | "plat" | "colere" | "inquiet" | "haut" | "un_haut" | "fronces" | "doux";
export type Bouche = "droite" | "sourire" | "grand_sourire" | "grimace" | "o" | "dents" | "pince" | "smirk" | "beant" | "coin" | "tremble" | "croque";
export type Face = { yeux: Yeux; sourcils: Sourcils; bouche: Bouche; regard?: [number, number] } & OptF;
type OptF = { sueur?: boolean; veine?: boolean; rose?: boolean; larmes?: boolean; suie?: boolean; fontaine?: boolean };
export const F = (yeux: Yeux, sourcils: Sourcils, bouche: Bouche, regard: [number, number] = [0, 0], o: OptF = {}): Face => ({ yeux, sourcils, bouche, regard, ...o });

export type Role = "moniteur" | "candidat" | "mamie" | "passant" | "conducteur";
export type Tient = "rien" | "planchette" | "tampon" | "aiguilles" | "pancarte" | "sac";
export type Act = {
  id: string;
  role: Role;
  /** passant / conducteur : indice du costume */
  v?: number;
  p: V3;
  ry: number;
  rx?: number;
  pose: Pose;
  face: Face;
  ouv: number;
  rouge?: number;
  droite?: Tient;
  gauche?: Tient;
  /** repère parent (assis dans une voiture) : `p` et `ry` sont alors dans le repère de la voiture */
  M?: M4;
  /** lunettes de soleil du moniteur : 0 posées, 1 abaissées sur le nez, 2 de travers */
  lun?: number;
};
/** Squelette d'un acteur, dans le monde (avec le repère parent s'il est assis dans une voiture). */
export function squeletteA(a: Act) {
  const sq = squelette(a.p, a.ry, a.pose, 1, a.rx ?? 0);
  if (!a.M) return sq;
  const M = a.M;
  for (const k of Object.keys(sq) as Array<keyof typeof sq>) sq[k] = sq[k].clone().premultiply(M);
  return sq;
}
/** Centre (monde) de la tête d'un acteur. */
export const teteDe = (a: Act): V3 => (a.M ? pt(squeletteA(a).tete, [0, 0.4, 0]) : centreTete(a.p, a.ry, a.pose, 1, a.rx ?? 0));
/** Position (monde) des pieds d'un acteur. */
export const piedsDe = (a: Act): V3 => (a.M ? pt(a.M, a.p) : a.p);

const regarde = (pose: Pose, lacet: number, tangage = 0): Pose => ({ ...pose, tete: [lacet, tangage, pose.tete?.[2] ?? 0] });
/** Assis au volant : mains sur le volant. */
function auVolant(T: number, g: number): Pose {
  const p = assis(T, ASSISE, g);
  p.bg = [-1.05, -0.32, -0.75];
  p.bd = [-1.05, -0.32, -0.75];
  return p;
}
/** Assis côté passager, torse bombé, planchette sur le genou. */
function passager(T: number, g: number): Pose {
  const p = assis(T, ASSISE, g);
  p.torse = -0.06;
  p.bg = [-0.6, 0.1, -0.9];
  p.bd = [-0.5, 0.05, -0.85];
  return p;
}
const mainLunettes = (p: Pose, k: number): Pose => (k <= 0.001 ? p : { ...p, bd: mixM(p.bd, [-1.75, 0.05, -2.35], k) });
const pointeD = (p: Pose, k: number, cote = 0.2): Pose => (k <= 0.001 ? p : { ...p, bd: mixM(p.bd, [-1.55, cote, -0.15], k) });
const indexLeve = (p: Pose, k: number): Pose => (k <= 0.001 ? p : { ...p, bd: mixM(p.bd, [-2.3, 0.05, -1.5], k) });
const mainsTete = (p: Pose, k: number): Pose => (k <= 0.001 ? p : { ...p, bg: mixM(p.bg, [-2.4, -0.3, -2.1], k), bd: mixM(p.bd, [-2.4, -0.3, -2.1], k) });

/** Instant (s) où le moniteur abaisse ses lunettes et la caméra « fétiche » est en place. */
export function fetiche(e: Ev, T: number): { k: number; i: number } {
  for (let i = 0; i < e.fetiches.length; i++) {
    const [a, b] = e.fetiches[i];
    if (T >= a - 0.1 && T < b + 0.6) return { k: fen(T, a + 0.12, a + 0.5, b + 0.15, b + 0.5), i };
  }
  return { k: 0, i: -1 };
}

// ------------------------------------------------------------------ Le moniteur
/** Le moniteur est-il assis dans la voiture ? */
export const moniteurAssis = (e: Ev, T: number) => T < e.cuts.final;
export function moniteur(d: DonneesB, T: number): Act {
  const e = d.e;
  const s = sceneA(e, T);
  const ouv = parle(d, "moniteur", T);
  const fe = fetiche(e, T);
  let face = F("normal", "haut", ouv ? "dents" : "smirk");
  let droite: Tient = "planchette";
  let gauche: Tient = "rien";
  let lun = 0;
  let lacet = 0;
  let tangage = 0;
  // ================================================================ plan final : descendu, fier, mains sur les hanches
  if (T >= e.cuts.final) {
    const a = autoEcole(d, T);
    // devant le capot (côté centre d'examen), face à la caméra du plan final
    const p = surAutoPlat(a, [0.9, 0, 3.9]);
    const pose: Pose = { ...debout(T, 2), torse: -0.14, bg: [0.25, 0.55, -1.5], bd: [0.25, 0.55, -1.5], tete: [0.25, -0.16, 0] };
    return { id: "moniteur", role: "moniteur", p, ry: a.ry - 2.2, pose, face: F("plisse", "un_haut", "smirk", [0.3, 0]), ouv: 0, droite: "rien", lun: 2 };
  }
  // ================================================================ assis dans la voiture
  const a = autoEcole(d, T);
  let pose = passager(T, 2);
  tangage = -0.1;
  if (s === 0) {
    // installé côté passager, torse bombé, menton levé ; « J'ai éliminé… » : il désigne la vitrine (le tableau d'honneur)
    face = F("normal", "haut", ouv ? "dents" : "smirk", [-0.4, 0]);
    lacet = -0.55;
    tangage = -0.16;
    pose = pointeD(pose, fen(T, e.jai0 - 0.2, e.jai0 + 0.05, e.elim1 - 0.4, e.elim1 - 0.1), 1.15);
    if (T >= e.jai0 - 0.2 && T < e.elim1) lacet = -1.1;
    if (T >= e.elim1) {
      face = F("plisse", "un_haut", ouv ? "dents" : "smirk", [0.6, 0]);
      lacet = 0.55;
    }
    if (T >= e.recales) pose = indexLeve(pose, fen(T, e.recales, e.recales + 0.2, e.pour0 + 0.3, e.pour0 + 0.6));
  }
  if (s === 1) {
    face = F("normal", "haut", ouv ? "dents" : "smirk");
    if (T >= e.demarrez - 0.1 && T < e.yeuxQ) pose = indexLeve(pose, fen(T, e.demarrez - 0.1, e.demarrez + 0.1, e.yeuxQ - 0.3, e.yeuxQ));
    if (T >= e.dep1 && T < e.arret1 + 0.3) {
      // il ne bronche pas pendant le carnage, bras croisés
      face = F("normal", "haut", "smirk");
      pose = { ...pose, bg: [-0.95, -0.55, -1.75], bd: [-0.85, -0.55, -1.7] };
      droite = "rien";
    }
  }
  if (s === 2) {
    pose = pointeD(pose, fen(T, e.creneau, e.creneau + 0.2, e.bleue + 0.1, e.bleue + 0.4), 0.15);
    if (T >= e.spin0 && T < e.spin1 + 0.3) {
      // tête-à-queue : il reste imperturbable (roulis de la caisse)
      face = F("normal", "haut", "smirk");
    }
    // « C'est la faute du rétroviseur. Toi, tu es puni. » : il gronde le rétroviseur droit, puis le retourne contre le mur
    if (T >= e.cest2b) {
      lacet = -1.0;
      face = F("plisse", "colere", ouv ? "dents" : "pince", [-0.6, 0]);
      pose = { ...pose, torse: -0.02, roulis: -0.12 * k01(T, e.cest2b, e.cest2b + 0.3) };
      const k1 = k01(T, e.cest2b + 0.1, e.cest2b + 0.35);
      const wag = Math.sin(T * 16) * 0.15;
      pose = { ...pose, bd: mixM(pose.bd, [-1.35 + wag, 0.95, -0.25], k1) };
      if (T >= e.toi) pose = { ...pose, bd: mixM(pose.bd, [-1.05, 1.15, -0.35], k01(T, e.toi, e.toi + 0.2)) };
      droite = "rien";
    }
  }
  if (s === 3) {
    face = F("normal", "haut", ouv ? "dents" : "smirk");
    // « À droite. Encore à droite. » : le doigt pointé (vers la droite)
    pose = pointeD(pose, fen(T, e.a3, e.a3 + 0.15, e.on3 - 0.3, e.on3), 0.7);
    if (T >= e.itin) pose = indexLeve(pose, fen(T, e.itin, e.itin + 0.2, e.et3 - 0.3, e.et3));
    if (T >= e.tournis) face = F("joie", "haut", ouv ? "dents" : "grand_sourire");
  }
  if (s === 4) {
    // « Slalom ! Plus vite ! » : il pousse du poing, ravi
    const pump = 0.5 + 0.5 * Math.sin(T * 13);
    face = F("joie", "haut", ouv ? "beant" : "grand_sourire");
    if (T < e.il4) pose = { ...pose, bd: [mel(-1.6, -2.3, pump), 0.25, -1.2] };
    droite = "planchette";
    if (T >= e.il4) face = F("normal", "haut", ouv ? "dents" : "smirk");
    if (T >= e.parfait) {
      face = F("plisse", "un_haut", ouv ? "dents" : "smirk");
      pose = indexLeve(pose, fen(T, e.maint, e.maint + 0.2, e.prio + 0.4, e.prio + 0.8));
    }
  }
  if (s === 5) {
    face = F("normal", "haut", ouv ? "dents" : "smirk");
    if (T >= e.parce) {
      face = F("plisse", "un_haut", ouv ? "dents" : "smirk");
      pose = indexLeve(pose, fen(T, e.parce, e.parce + 0.2, e.stop - 0.3, e.stop));
    }
    if (T >= e.frm) {
      // projeté en avant par le frein à main, lunettes de travers, la planchette envolée
      const k = Math.max(0, sursaut(T, e.frm, 8, 0.25));
      pose = { ...pose, torse: 0.55 * k + 0.02, bg: [-1.6, 0.6, -0.3], bd: [-1.6, 0.6, -0.3] };
      face = F("rond", "haut", "o", [0, 0], { sueur: true });
      droite = "rien";
      lun = 2;
    }
  }
  if (s === 6) {
    // l'aveu : il transpire, regard fuyant, puis ouvre la boîte à gants
    face = F("mifermes", "inquiet", ouv ? "dents" : "tremble", [-0.8, -0.2], { sueur: true });
    lun = 2;
    droite = "rien";
    lacet = 0.35 * Math.sin(T * 1.7);
    if (T >= e.cette - 0.1) {
      pose = { ...pose, torse: 0.18 * k01(T, e.cette, e.gants), bd: mixM(pose.bd, [-1.15, 0.05, -0.35], k01(T, e.cette - 0.1, e.gants) * (1 - k01(T, e.gants + 0.45, e.gants + 0.85))) };
      lacet = 0.1;
      tangage = 0.25;
    }
    if (T >= e.je6) face = F("mifermes", "inquiet", ouv ? "dents" : "pince", [0.6, 0.3], { sueur: true });
  }
  if (s === 7) {
    // le tampon : il le lève… et TCHAC
    lun = 2;
    droite = "tampon";
    face = F("plisse", "un_haut", ouv ? "dents" : "smirk");
    const leve = k01(T, e.par, e.par + 0.3);
    const coup = k01(T, e.tampon - 0.12, e.tampon);
    pose = { ...pose, bd: mixM(mixM(pose.bd, [-2.3, 0.0, -1.2], leve), [-1.45, 0.1, -0.25], coup * (1 - k01(T, e.tampon + 0.45, e.tampon + 0.75))) };
    if (T >= e.tampon) tangage = 0.3;
    if (T >= e.mais7) tangage = -0.1;
    if (T >= e.vous7b) droite = "rien";
  }
  // la phrase fétiche : il se tourne vers nous et abaisse ses lunettes
  if (fe.k > 0) {
    lun = Math.max(lun === 2 ? 1 : 0, fe.k);
    face = F("plisse", "un_haut", ouv ? "dents" : "smirk", [-0.3, 0]);
    pose = mainLunettes(pose, fen(T, e.fetiches[fe.i][0] + 0.05, e.fetiches[fe.i][0] + 0.3, e.fetiches[fe.i][0] + 0.9, e.fetiches[fe.i][0] + 1.25));
    lacet = mel(lacet, -0.85, k01(T, e.fetiches[fe.i][0] - 0.05, e.fetiches[fe.i][0] + 0.2));
    tangage = mel(tangage, -0.05, fe.k);
    droite = droite === "tampon" ? "tampon" : droite;
  }
  pose = regarde(pose, lacet, tangage);
  return { id: "moniteur", role: "moniteur", p: SIEGE_M, ry: 0, pose, face, ouv, droite, gauche, lun, M: repereAuto(a) };
}

// ------------------------------------------------------------------ Le candidat
/** Position (monde) du candidat en S0 : il arrive à pied par le trottoir. */
export function candidatPos(d: DonneesB, T: number): V3 {
  const e = d.e;
  const k = trapeze((T - (e.bienvenue - 0.5)) / (e.porte0 - 0.35 - (e.bienvenue - 0.5)), 0.15, 0.35);
  return L(0, mel(11.5, 4.75, k), 0, -0.55);
}
export function candidat(d: DonneesB, T: number): Act {
  const e = d.e;
  const s = sceneA(e, T);
  const ouv = parle(d, "candidat", T);
  let face = F("normal", "doux", ouv ? "dents" : "sourire");
  let rouge = 0;
  let lacet = 0;
  let tangage = 0;
  if (s === 0 && T < e.cuts.monte) {
    // il arrive à pied par la chaussée, s'arrête devant la portière conducteur, l'ouvre
    const p = candidatPos(d, T);
    const p2 = candidatPos(d, T + 0.05);
    const v = Math.hypot(p2[0] - p[0], p2[2] - p[2]) / 0.05;
    let pose: Pose = v > 0.3 ? marche(p[0] * 3.4, 1) : debout(T, 0);
    const ry = v > 0.3 ? viserA(p, p2) : mel(-PI / 2, -PI, k01(T, e.porte0 - 0.3, e.porte0));
    face = F("normal", "doux", ouv ? "dents" : "sourire", [0.2, 0]);
    if (T >= e.porte0 - 0.2) pose = { ...pose, bg: mixM(pose.bg, [-1.3, 0.3, -0.4], k01(T, e.porte0 - 0.2, e.porte0)) };
    return { id: "candidat", role: "candidat", p, ry, pose, face, ouv, rouge };
  }
  const a = autoEcole(d, T);
  let pose = auVolant(T, 0);
  if (s === 0) {
    face = F("normal", "doux", ouv ? "dents" : "sourire", [-0.6, 0]);
    lacet = -0.5;
    if (T >= e.elim1 - 0.05) {
      face = F("rond", "haut", "o", [-0.6, 0], { sueur: true });
      pose = { ...pose, bg: mixM(pose.bg, [-1.2, 0.2, -1.5], k01(T, e.elim1, e.elim1 + 0.25)) };
    }
    if (T >= e.comment) face = F("grand", "inquiet", ouv ? "dents" : "pince", [-0.6, 0], { sueur: true });
    if (T >= e.recales) {
      face = F("points", "inquiet", "tremble", [-0.6, 0], { sueur: true });
      pose = auVolant(T, 0);
    }
  }
  if (s === 1) {
    face = F("normal", "fronces", ouv ? "dents" : "pince");
    if (T >= e.yeuxQ - 0.05) face = F("rond", "haut", ouv ? "beant" : "o", [-0.6, 0], { sueur: true });
    if (T >= e.yeuxQ - 0.05 && T < e.un1) lacet = -0.6;
    // il ferme les yeux (bien serrés) jusqu'à la phrase fétiche
    if (T >= e.un1 + 0.1 && T < e.cest1 + 0.15) face = F("ferme", "fronces", ouv ? "dents" : "grimace", [0, 0], { sueur: T > e.choc1 });
    if (T >= e.choc1 && T < e.arret1) pose = { ...pose, roulis: 0.1 * Math.sin(T * 30) };
    if (T >= e.cest1 + 0.15) {
      face = F("mifermes", "plat", "droite", [-0.6, 0]);
      lacet = -0.5;
    }
  }
  if (s === 2) {
    face = F("normal", "fronces", "pince");
    if (T >= e.spin0 && T < e.spin1) face = F("spirale", "inquiet", "beant");
    if (T >= e.la2 - 0.1) face = F("tic", "inquiet", ouv ? "dents" : "grimace", [-0.4, 0], { sueur: true });
    if (T >= e.cetait) face = F("normal", "haut", ouv ? "dents" : "sourire", [-0.6, 0]);
    if (T >= e.cest2 + 0.1) {
      face = F("mifermes", "inquiet", "pince", [-0.6, 0], { sueur: true });
      rouge = 1;
    }
    if (T >= e.cest2b) {
      face = F("mifermes", "plat", "droite", [-0.7, 0]);
      lacet = -0.6;
    }
  }
  if (s === 3) {
    face = F("plisse", "colere", ouv ? "dents" : "pince", [0, 0]);
    rouge = 1;
    if (T >= e.on3 - 0.05) {
      face = F("furie", "colere", ouv ? "beant" : "dents", [-0.4, 0], { veine: true });
      rouge = 2;
      lacet = -0.5;
    }
    if (T >= e.itin) {
      face = F("mifermes", "plat", "droite", [-0.5, 0], { sueur: true });
      rouge = 1;
    }
    if (T >= e.et3 - 0.05) {
      face = F("normal", "haut", ouv ? "dents" : "sourire", [-0.6, 0]);
      rouge = 0;
      lacet = -0.5;
    }
    if (T >= e.cest3 + 0.1) {
      face = F("plisse", "colere", "grimace", [-0.6, 0], { veine: true });
      rouge = 2;
    }
  }
  if (s === 4) {
    face = F("rond", "inquiet", "beant", [0, 0], { sueur: true });
    if (T >= e.il4 - 0.05) {
      face = F("grand", "haut", ouv ? "o" : "o", [0, -1]);
      tangage = -0.45;
    }
    if (T >= e.parfait) {
      face = F("mifermes", "plat", "droite", [-0.6, 0]);
      tangage = 0;
      lacet = -0.5;
    }
    if (T >= e.maint) face = F("tic", "inquiet", "grimace", [-0.6, 0], { sueur: true });
  }
  if (s === 5) {
    // les gestes parfaits : clignotant (main gauche), regard au rétro, frein
    face = F("normal", "fronces", ouv ? "dents" : "pince");
    if (T >= e.clign - 0.1 && T < e.retro5) pose = { ...pose, bg: mixM(pose.bg, [-0.85, -0.2, -0.95], k01(T, e.clign - 0.1, e.clign + 0.1)) };
    if (T >= e.retro5 && T < e.frein) lacet = 1.0 * fen(T, e.retro5, e.retro5 + 0.15, e.frein - 0.15, e.frein);
    if (T >= e.serieux) face = F("normal", "haut", ouv ? "dents" : "sourire", [-0.6, 0]);
    if (T >= e.serieux) lacet = -0.5;
    if (T >= e.cest5 + 0.1) {
      face = F("furie", "colere", "dents", [-0.6, 0], { veine: true });
      rouge = 2;
    }
    if (T >= e.mais5 - 0.05) {
      face = F("furie", "colere", ouv ? "beant" : "dents", [-0.6, 0], { veine: true });
      rouge = 3;
      pose = mainsTete(pose, fen(T, e.mais5 - 0.05, e.mais5 + 0.15, e.parce - 0.2, e.parce + 0.1));
      lacet = -0.6;
    }
    if (T >= e.parce + 0.1 && T < e.stop - 0.1) {
      face = F("mifermes", "colere", "tremble", [-0.6, 0], { veine: true });
      rouge = 2;
    }
    if (T >= e.stop - 0.15) {
      // CRAQUAGE : il tire le frein à main
      face = F("furie", "colere", ouv ? "beant" : "dents", [0, 0], { veine: true });
      rouge = 3;
      lacet = 0;
      const k = k01(T, e.stop - 0.15, e.stop);
      pose = { ...pose, bd: mixM(mixM(pose.bd, [-0.55, 0.62, -0.95], k), [-0.25, 0.62, -1.35], k01(T, e.stop, e.stop + 0.12)) };
    }
    if (T >= e.vous5 - 0.05) {
      lacet = -0.65;
      pose = { ...pose, bd: mixM(pose.bd, [-1.45, -0.6, -0.2], k01(T, e.vous5 - 0.05, e.vous5 + 0.15)) };
    }
  }
  if (s === 6) {
    face = F("plisse", "fronces", "pince", [-0.6, 0]);
    lacet = -0.55;
    rouge = 1;
    if (T >= e.vous6 - 0.05) {
      face = F("points", "haut", ouv ? "beant" : "beant", [-0.6, 0]);
      rouge = 0;
    }
    if (T >= e.cette) face = F("grand", "haut", "o", [-0.7, 0.4]);
    if (T >= e.quatorze) face = F("points", "inquiet", "beant", [-0.6, 0], { sueur: true });
  }
  if (s === 7) {
    face = F("grand", "haut", "o", [-0.6, 0.3]);
    lacet = -0.55;
    if (T >= e.tampon) face = F("rond", "haut", "o", [-0.6, 0.4], { sueur: true });
    if (T >= e.recaleQ - 0.05) {
      face = F("furie", "colere", ouv ? "beant" : "dents", [-0.6, 0], { veine: true });
      rouge = 3;
      pose = mainsTete(pose, fen(T, e.recaleQ - 0.05, e.recaleQ + 0.15, e.vous7b, e.vous7b + 0.3));
    }
    if (T >= e.vous7b) {
      face = F("mifermes", "inquiet", "tremble", [-0.6, 0], { sueur: true });
      rouge = 1;
    }
    if (T >= e.et7 - 0.1) {
      // il nous regarde : la question finale
      face = F("mifermes", "plat", ouv ? "dents" : "droite", [0, 0]);
      rouge = 0;
      lacet = 0;
    }
  }
  pose = regarde(pose, lacet, tangage);
  return { id: "candidat", role: "candidat", p: SIEGE_C, ry: 0, pose, face, ouv, rouge, M: repereAuto(a) };
}

// ------------------------------------------------------------------ La mamie du rond-point (salue, tricote, pancarte « 6 TOURS »)
export function passages(e: Ev, T: number): number {
  return T < e.passe1 ? 0 : Math.floor((T - e.passe1) / e.tour) + 1;
}
export function mamie(d: DonneesB, T: number): Act | null {
  const e = d.e;
  if (sceneA(e, T) !== 3) return null;
  const p = L(3, ROND.banc * Math.sin(ROND.mamie), 0, ROND.banc * Math.cos(ROND.mamie));
  const ry = ROND.mamie + PI;
  let pose: Pose = assis(T, 0.62, 4);
  const n = passages(e, T);
  const a = autoEcole(d, T);
  const lac = Math.max(-1.0, Math.min(1.0, proche(viserA(p, a.p) - ry, 0)));
  let face = F("joie", "doux", "grand_sourire", [lac > 0 ? 0.5 : -0.5, 0], { rose: true });
  let droite: Tient = "rien";
  let gauche: Tient = "rien";
  // phase depuis le dernier passage
  const u = n > 0 ? (T - e.passe1) % e.tour : 99;
  if (n <= 3) {
    const k = n > 0 ? fen(u, -0.1, 0.15, 0.7, 1.0) : 0;
    const w = Math.sin(T * 14) * 0.35;
    pose = { ...pose, bd: mixM(pose.bd, [-2.6 + w, -0.4, -0.4], k) };
  } else if (n <= 5) {
    // elle tricote
    droite = "aiguilles";
    const c = Math.sin(T * 12) * 0.08;
    pose = { ...pose, bg: [-0.95 + c, -0.35, -1.25], bd: [-0.95 - c, -0.35, -1.25], tete: [0, 0.25, 0] };
    face = F("mifermes", "doux", "sourire", [0, 0.6], { rose: true });
  } else {
    // elle lève sa pancarte « 6 TOURS »
    droite = "pancarte";
    const k = k01(T, e.passe1 + 5 * e.tour - 0.1, e.passe1 + 5 * e.tour + 0.25);
    pose = { ...pose, bg: mixM(pose.bg, [-2.75, -0.25, -0.2], k), bd: mixM(pose.bd, [-2.75, -0.25, -0.2], k) };
    face = F("plisse", "un_haut", "smirk", [0, 0], { rose: true });
  }
  return { id: "mamie", role: "mamie", p, ry, pose: n >= 4 && n <= 5 ? pose : regarde(pose, lac * 0.8, 0), face, ouv: 0, droite, gauche };
}

// ------------------------------------------------------------------ Passants (qui marchent) et conducteurs
type Trajet = { lieu: number; a: [number, number]; b: [number, number]; v: number; ph: number };
const PASSANTS: Record<number, Trajet[]> = {
  0: [
    { lieu: 0, a: [-22, 6.6], b: [22, 6.6], v: 1.3, ph: 0.2 },
    { lieu: 0, a: [20, 7.4], b: [-20, 7.4], v: 1.1, ph: 0.6 },
    { lieu: 0, a: [16, -6.4], b: [30, -6.4], v: 1.0, ph: 0.1 },
  ],
  1: [{ lieu: 1, a: [-28, 16.5], b: [28, 16.5], v: 1.2, ph: 0.3 }],
  2: [
    { lieu: 2, a: [-30, -8.6], b: [30, -8.6], v: 1.2, ph: 0.35 },
    { lieu: 2, a: [26, 7.2], b: [-26, 7.2], v: 1.3, ph: 0.5 },
    { lieu: 2, a: [-26, 8.0], b: [26, 8.0], v: 1.0, ph: 0.15 },
  ],
  3: [
    { lieu: 3, a: [-19, -19], b: [-19, 19], v: 1.2, ph: 0.4 },
    { lieu: 3, a: [19.5, -19], b: [19.5, -9], v: 1.0, ph: 0.2 },
  ],
  4: [
    { lieu: 4, a: [-60, -8.0], b: [80, -8.0], v: 1.3, ph: 0.55 },
    { lieu: 4, a: [70, 8.2], b: [-40, 8.2], v: 1.2, ph: 0.25 },
    { lieu: 4, a: [30, 8.8], b: [80, 8.8], v: 1.1, ph: 0.75 },
  ],
};
export function passants(d: DonneesB, T: number): Act[] {
  const e = d.e;
  const s = sceneA(e, T);
  const lieu = LIEU_SCENE[s];
  const l: Act[] = [];
  (PASSANTS[lieu] ?? []).forEach((tj, i) => {
    const long = Math.hypot(tj.b[0] - tj.a[0], tj.b[1] - tj.a[1]);
    const dist = (tj.ph * long + tj.v * T) % (2 * long);
    const k = dist < long ? dist / long : 2 - dist / long;
    const aller = dist < long;
    const x = mel(tj.a[0], tj.b[0], k);
    const z = mel(tj.a[1], tj.b[1], k);
    const p = L(lieu, x, 0, z);
    const dir = Math.atan2(tj.b[0] - tj.a[0], tj.b[1] - tj.a[1]) + (aller ? 0 : PI);
    let pose = marche(dist * 3.4, 0.85);
    let face = F("normal", "doux", "sourire");
    // ils regardent passer la voiture quand elle fait un numéro
    if (s === 2 && T > e.spin0 && T < e.cest2b) face = F("rond", "haut", "o");
    if (s >= 4 && T > e.frm && T < e.frm + 3) {
      face = F("rond", "haut", "o");
      pose = debout(T, i);
    }
    l.push({ id: `pa${lieu}-${i}`, role: "passant", v: lieu * 3 + i, p, ry: dir, pose, face, ouv: 0, droite: i % 2 ? "sac" : "rien" });
  });
  return l;
}
/** Les conducteurs des autres voitures (assis, surpris quand on passe). */
export function conducteurs(d: DonneesB, T: number, autos: Auto[]): Act[] {
  const e = d.e;
  const l: Act[] = [];
  for (const a of autos) {
    if (a.conducteur === undefined) continue;
    let face = F("normal", "doux", "droite");
    let pose = auVolant(T, a.conducteur);
    if (sceneA(e, T) >= 4 && T > e.maint) {
      face = F("rond", "haut", "o", [-0.5, 0]);
      pose = { ...pose, tete: [-0.6, 0, 0] };
    }
    if (sceneA(e, T) === 3) face = F("mifermes", "plat", "droite", [0.6, 0]);
    l.push({ id: `cd-${a.id}`, role: "conducteur", v: a.conducteur, p: SIEGE_C, ry: 0, pose, face, ouv: 0, M: repereAuto(a) });
  }
  return l;
}

/** Tous les personnages présents à l'instant T. */
export function acteurs(d: DonneesB, T: number): Act[] {
  const l: Array<Act | null> = [moniteur(d, T), candidat(d, T), mamie(d, T)];
  for (const p of passants(d, T)) l.push(p);
  for (const c of conducteurs(d, T, autresAutos(d, T))) l.push(c);
  return l.filter((a): a is Act => !!a);
}
export const acteur = (d: DonneesB, T: number, id: string): Act | null => acteurs(d, T).find((a) => a.id === id) ?? null;
void debout;
void mixM;

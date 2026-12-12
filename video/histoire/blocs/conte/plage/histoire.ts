/**
 * « Dans ma ville, il est interdit de tourner le dos à la mer » (plage) — l'histoire, image par image. Fichier PUR (aucun DOM, aucun tsx : chargé par node pour les sons).
 * TOUT est calé sur les mots de la voix : `t(d, scène, k)` = début RÉEL (piste audio) du mot k de la scène, `cut(d, s, k)` = l'instant de la coupe du plan qui
 * démarre sur ce mot (début du minutage − 0,06 s). Aucun temps fixe.
 *
 * Périodes : « jour » (S1–S2, fin d'après-midi), « tempete » (S3, souvenir : le bateau du père part dans la tempête), « dore » (S3–S4, lumière dorée du soir),
 * « couchant » (S5–S8, coucher de soleil), « nuit » (S7, souvenir : la nuit de la tempête sur la dune), « soirs » (S7 : les soirs qui passent, la lampe).
 * La mer a son propre temps (`etatMer`) : il S'ARRÊTE quand les vagues se figent (S5, « s'arrêtent net ») et reprend quand elles retombent (S8).
 */
import type { Minutage, RecitBlocs } from "../../decoupage";
import type { DonneesConte } from "../lib";
import { F, type Face } from "../projection/toile";
import { BORD, CABANE, CAB, ESCALIER, KIOSQUE, MER_CALME, PROM, ROCHER_MERE, ASSISE_MERE, Y_PROM, Z_CAB_AV, hMer, sol, type EtatMer, type V3 } from "./monde";
import { PI, adieu, alea, borne, contemple, course, debout, epaule, etreinte, fen, grimpe, joue, k01, lampe, lisse, marche, mel, mixM, mixP, ouverts, poing, portevoix, reculons, retro, surRocher, visiere, type Pose } from "./poses";

export type DonneesPl = DonneesConte & {
  /** retard de la piste audio sur le minutage (s) */
  dec: number;
  /** [début réel, fin réelle] de chaque mot, par scène */
  mw: Array<Array<[number, number]>>;
};
export const P_ = (c: { data: unknown }) => c.data as DonneesPl;
export function completer(base: DonneesConte, r: RecitBlocs, m: Minutage): DonneesPl {
  const dec = -((r as unknown as { decalage_mots?: number }).decalage_mots ?? 0);
  const mw: DonneesPl["mw"] = m.scenes.map(() => []);
  for (const w of m.mots) (mw[w.scene] ??= []).push([w.debut + dec, w.fin + dec]);
  return { ...base, dec, mw };
}
/** Début réel du mot k de la scène s. */
export const t = (d: DonneesPl, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[0] ?? 0;
export const f = (d: DonneesPl, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[1] ?? 0;
/** Instant de la coupe d'un plan qui démarre sur le mot [s, k]. */
export const cut = (d: DonneesPl, s: number, k: number) => t(d, s, k) - d.dec - 0.06;

// ================================================================== Instants clés
export function ev(d: DonneesPl) {
  return {
    s1: t(d, 0, 0),
    interdit: t(d, 0, 5),
    jamais: t(d, 0, 13),
    meme: t(d, 0, 14),
    s2: t(d, 1, 0),
    cote: t(d, 1, 6),
    marchand: t(d, 1, 9),
    sert: t(d, 1, 13),
    reculons: t(d, 1, 15),
    rentre: t(d, 1, 16),
    marchant: t(d, 1, 21),
    parce: t(d, 1, 24),
    oublie: t(d, 1, 31),
    s3: t(d, 2, 0),
    deteste: t(d, 2, 5),
    sept: t(d, 2, 9),
    pris: t(d, 2, 13),
    bateau: t(d, 2, 15),
    depuis: t(d, 2, 18),
    maman3: t(d, 2, 21),
    horizon: t(d, 2, 23),
    rochers: t(d, 2, 26),
    s4: t(d, 3, 0),
    regarde: t(d, 3, 2),
    reflet: t(d, 3, 8),
    lumiere: t(d, 3, 11),
    allume: t(d, 3, 12),
    derriere4: t(d, 3, 13),
    jamais4: t(d, 3, 20),
    s5: t(d, 4, 0),
    craque: t(d, 4, 3),
    promenade: t(d, 4, 6),
    je5: t(d, 4, 11),
    retourne: t(d, 4, 13),
    dos5: t(d, 4, 14),
    gens: t(d, 4, 19),
    hurlent: t(d, 4, 20),
    vagues5: t(d, 4, 22),
    arretent: t(d, 4, 23),
    net: t(d, 4, 24),
    suspendues: t(d, 4, 25),
    s6: t(d, 5, 0),
    vois: t(d, 5, 6),
    derriere6: t(d, 5, 11),
    dune6: t(d, 5, 14),
    cabane: t(d, 5, 17),
    fenetre: t(d, 5, 20),
    lampe6: t(d, 5, 22),
    homme: t(d, 5, 25),
    s7: t(d, 6, 0),
    barbe: t(d, 6, 4),
    nuit: t(d, 6, 7),
    tempete7: t(d, 6, 10),
    pied: t(d, 6, 15),
    dune7: t(d, 6, 18),
    mais: t(d, 6, 19),
    tourne7: t(d, 6, 22),
    droit: t(d, 6, 33),
    redescendre: t(d, 6, 35),
    alors: t(d, 6, 36),
    allumait: t(d, 6, 40),
    attendant: t(d, 6, 44),
    seRetourne: t(d, 6, 48),
    s8: t(d, 7, 0),
    crie: t(d, 7, 1),
    maman8: t(d, 7, 3),
    retournetoi: t(d, 7, 4),
    premiere8: t(d, 7, 6),
    maman8b: t(d, 7, 13),
    tourne8: t(d, 7, 14),
    derriere8: t(d, 7, 20),
    retombent: t(d, 7, 24),
    douces: t(d, 7, 26),
    oublies: t(d, 7, 33),
    elle: t(d, 7, 34),
    ailleurs: t(d, 7, 38),
    et: t(d, 7, 39),
    fin: d.fin,
  };
}
export type Ev = ReturnType<typeof ev>;
const memoEv = new WeakMap<DonneesPl, Ev>();
export const E = (d: DonneesPl): Ev => {
  let e = memoEv.get(d);
  if (!e) {
    e = ev(d);
    memoEv.set(d, e);
  }
  return e;
};

// ================================================================== Périodes
export type Periode = "jour" | "dore" | "tempete" | "couchant" | "nuit" | "soirs";
export function periode(d: DonneesPl, T: number): Periode {
  if (T < cut(d, 2, 0)) return "jour";
  if (T >= cut(d, 2, 6) && T < cut(d, 2, 18)) return "tempete";
  if (T < cut(d, 4, 0)) return "dore";
  if (T >= cut(d, 6, 6) && T < cut(d, 6, 36)) return "nuit";
  if (T >= cut(d, 6, 36) && T < cut(d, 6, 43)) return "soirs";
  return "couchant";
}
/** Sous-période des « soirs qui passent » (0, 1, 2) et progression dans le soir. */
export function soir(d: DonneesPl, T: number): { n: number; u: number } {
  const a = cut(d, 6, 36);
  const b = cut(d, 6, 43);
  const x = borne((T - a) / Math.max(0.1, b - a)) * 3;
  const n = Math.min(2, Math.floor(x));
  return { n, u: x - n };
}
/** La dune n'existe pour personne avant que le narrateur se retourne : elle n'apparaît qu'à partir de S6 (et dans les souvenirs du père). */
export function duneVisible(d: DonneesPl, T: number): boolean {
  const p = periode(d, T);
  return p === "nuit" || p === "soirs" || T >= cut(d, 5, 0);
}

// ================================================================== Lumière et ciel
const hex = (c: string) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
export function melC(a: string, b: string, k: number): string {
  const x = hex(a);
  const y = hex(b);
  const z = x.map((v, i) => Math.round(v + (y[i] - v) * borne(k)));
  return `#${z.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}
export type Amb = {
  /** couleurs du ciel (zénith, milieu, horizon) */
  zen: string;
  mil: string;
  hor: string;
  /** direction du soleil (unitaire), couleur, intensité de la lumière principale ; halo et disque dans le ciel */
  sol: V3;
  solC: string;
  solI: number;
  halo: number;
  disque: number;
  /** ambiance ciel / sol */
  hemiC: string;
  hemiS: string;
  hemiI: number;
  envI: number;
  brume: [string, number, number];
  pluie: number;
  eclair: number;
  /** nuages (0..1) */
  nuages: number;
};
type Pal = Omit<Amb, "sol" | "pluie" | "eclair"> & { el: number };
const PAL: Pal[] = [
  { zen: "#3C7ACB", mil: "#8DBBE4", hor: "#DDEAF0", solC: "#FFF1DC", solI: 3.1, halo: 0.25, disque: 3, hemiC: "#CFE2FF", hemiS: "#C9A77A", hemiI: 0.95, envI: 0.55, brume: ["#CFDFE8", 70, 520], nuages: 0.35, el: 24 },
  { zen: "#4A70B4", mil: "#B8BFD0", hor: "#FFD39A", solC: "#FFD08C", solI: 3.0, halo: 0.55, disque: 3.2, hemiC: "#E8D8C8", hemiS: "#B8895A", hemiI: 0.85, envI: 0.6, brume: ["#EBC8A0", 70, 500], nuages: 0.5, el: 10 },
  { zen: "#2E3C7A", mil: "#C67597", hor: "#FF9450", solC: "#FF9046", solI: 2.8, halo: 0.6, disque: 2.4, hemiC: "#F2AE96", hemiS: "#9A7466", hemiI: 0.85, envI: 0.65, brume: ["#EC9468", 60, 470], nuages: 0.6, el: 3.2 },
];
const SOIRS: Array<[string, string, string, string]> = [
  ["#2A3472", "#B86A90", "#FF8A50", "#FF8A40"],
  ["#211E52", "#7A4E8A", "#E0786A", "#E8704A"],
  ["#30386E", "#C86A6A", "#FFB060", "#FFA050"],
];
const AZ = (() => {
  const x = -0.42;
  const z = -1;
  const n = Math.hypot(x, z);
  return [x / n, z / n];
})();
const dirSoleil = (elDeg: number): V3 => {
  const e = (elDeg * PI) / 180;
  return [AZ[0] * Math.cos(e), Math.sin(e), AZ[1] * Math.cos(e)];
};
/** Avancée du soir 0 (fin d'après-midi) → 1 (coucher de soleil), continue. */
export function soirK(d: DonneesPl, T: number): number {
  const pts: Array<[number, number]> = [
    [0, 0],
    [cut(d, 2, 0), 0.14],
    [cut(d, 3, 0), 0.42],
    [cut(d, 4, 0), 0.62],
    [cut(d, 5, 0), 0.84],
    [cut(d, 7, 0), 0.95],
    [d.fin, 1],
  ];
  if (T <= 0) return 0;
  for (let i = 1; i < pts.length; i++) if (T <= pts[i][0]) return mel(pts[i - 1][1], pts[i][1], (T - pts[i - 1][0]) / Math.max(1e-3, pts[i][0] - pts[i - 1][0]));
  return 1;
}
function palette(k: number): Pal {
  const [a, b, u] = k < 0.5 ? [PAL[0], PAL[1], k / 0.5] : [PAL[1], PAL[2], (k - 0.5) / 0.5];
  const m = (x: number, y: number) => mel(x, y, u);
  return { zen: melC(a.zen, b.zen, u), mil: melC(a.mil, b.mil, u), hor: melC(a.hor, b.hor, u), solC: melC(a.solC, b.solC, u), solI: m(a.solI, b.solI), halo: m(a.halo, b.halo), disque: m(a.disque, b.disque), hemiC: melC(a.hemiC, b.hemiC, u), hemiS: melC(a.hemiS, b.hemiS, u), hemiI: m(a.hemiI, b.hemiI), envI: m(a.envI, b.envI), brume: [melC(a.brume[0], b.brume[0], u), m(a.brume[1], b.brume[1]), m(a.brume[2], b.brume[2])], nuages: m(a.nuages, b.nuages), el: m(a.el, b.el) };
}
/** Éclairs (souvenirs de tempête) : 0..1. */
export function eclair(d: DonneesPl, T: number): number {
  const e = E(d);
  const fl = (t0: number) => (T < t0 || T > t0 + 0.7 ? 0 : Math.exp(-(T - t0) / 0.12) * (0.75 + 0.25 * Math.cos((T - t0) * 60)) + (T > t0 + 0.18 ? 0.6 * Math.exp(-(T - t0 - 0.18) / 0.08) : 0));
  const p = periode(d, T);
  if (p === "tempete") return Math.max(fl(e.pris - 0.1), fl(e.bateau + 0.55));
  if (p === "nuit") return Math.max(fl(e.tempete7 - 0.05), fl(e.tourne7 - 0.05), fl(e.droit + 0.2));
  return 0;
}
export function ambiance(d: DonneesPl, T: number): Amb {
  const p = periode(d, T);
  if (p === "tempete") {
    const l = eclair(d, T);
    return { zen: "#262E36", mil: "#46525A", hor: "#66726F", sol: [-0.25, 0.8, -0.55], solC: "#C6D0D8", solI: 1.7 + 3 * l, halo: 0, disque: 0, hemiC: "#9AA8B4", hemiS: "#3A4044", hemiI: 1.35 + 1.5 * l, envI: 0.35, brume: ["#4A5456", 18, 190], pluie: 1, eclair: l, nuages: 1 };
  }
  if (p === "nuit") {
    const l = eclair(d, T);
    return { zen: "#0A1222", mil: "#16243A", hor: "#26384A", sol: [0.3, 0.62, -0.72], solC: "#9CB2E2", solI: 1.1 + 3.2 * l, halo: 0, disque: 0, hemiC: "#5A6C90", hemiS: "#1A1E26", hemiI: 1.0 + 1.4 * l, envI: 0.25, brume: ["#18222E", 25, 230], pluie: 1, eclair: l, nuages: 1 };
  }
  if (p === "soirs") {
    const s = SOIRS[soir(d, T).n];
    const b = palette(0.96);
    return { ...b, zen: s[0], mil: s[1], hor: s[2], solC: s[3], sol: dirSoleil(2.2), brume: [s[2], 60, 460], pluie: 0, eclair: 0 };
  }
  const k = soirK(d, T);
  const b = palette(k);
  return { ...b, sol: dirSoleil(b.el), pluie: 0, eclair: 0 };
}
/** La lampe de la cabane (0 éteinte → 1). */
export function lampeCabane(d: DonneesPl, T: number): number {
  const e = E(d);
  switch (periode(d, T)) {
    case "jour":
    case "tempete":
      return 0;
    case "dore":
      return k01(T, e.allume - 0.05, e.allume + 0.35);
    case "nuit":
      return 0;
    case "soirs": {
      const s = soir(d, T);
      return k01(s.u, 0.18, 0.32) * (0.9 + 0.1 * Math.sin(T * 23));
    }
    default:
      return 0.94 + 0.06 * Math.sin(T * 19) * Math.sin(T * 7.3);
  }
}

// ================================================================== La mer
export function etatMer(d: DonneesPl, T: number): EtatMer {
  const e = E(d);
  const p = periode(d, T);
  if (p === "tempete" || p === "nuit") return { tm: T, amp: 1.5, tempete: 1, geant: 0, zg: 0 };
  const tF = e.arretent + 0.1;
  const tR = e.retombent;
  if (T < tF) {
    const zg = lisse((T - (e.dos5 - 0.3)) / (tF - e.dos5 + 0.3));
    return { tm: T, amp: 1, tempete: 0, geant: T > e.dos5 - 0.3 ? zg : 0, zg };
  }
  if (T < tR) return { tm: tF, amp: 1, tempete: 0, geant: 1, zg: 1 };
  const u = T - tR;
  const tm = tF + Math.max(0, u - 1.2) * lisse((u - 1.2) / 3) * 0.7;
  return { tm, amp: mel(1, 0.6, lisse(u / 2.5)), tempete: 0, geant: 1 - lisse(u / 2.6), zg: 1 + 0.12 * lisse(u / 2.6) };
}
export { MER_CALME, hMer };

// ================================================================== Le bateau (souvenir, S3)
/** Le bateau de pêche du père : position du pont, cap, tangage, roulis. */
export function bateau(d: DonneesPl, T: number): { p: V3; ry: number; tangage: number; roulis: number } {
  const e = E(d);
  const u = T - cut(d, 2, 6);
  const x = 6 - 0.5 * u;
  const z = -96 - 2.4 * u;
  const s = etatMer(d, T);
  const h = hMer(x, z, s).h;
  const hz = hMer(x, z - 2, s).h - hMer(x, z + 2, s).h;
  const hx = hMer(x + 1.2, z, s).h - hMer(x - 1.2, z, s).h;
  void e;
  return { p: [x, h + 0.35, z], ry: PI + 0.15, tangage: Math.atan2(hz, 4) * 0.9, roulis: -Math.atan2(hx, 2.4) * 0.8 };
}

// ================================================================== Acteurs
export type Role = "narrateur" | "mere" | "pere" | "glacier" | "hab";
export type Act = {
  id: string;
  role: Role;
  p: V3;
  ry: number;
  rx?: number;
  ech?: number;
  pose: Pose;
  face: Face;
  ouv?: number;
  /** père : 0 jeune (pull marin, sans barbe) → 1 vieux (barbe blanche, bonnet délavé) */
  age?: number;
  /** variante d'habitant */
  v?: number;
  tient?: "cornet" | "lampe" | "cornetClient";
  /** rétroviseur au poignet gauche */
  retro?: boolean;
  /** silhouette mouillée (pluie) */
  mouille?: boolean;
};
const ac = (id: string, role: Role, p: V3, ry: number, pose: Pose, face: Face, o: Partial<Act> = {}): Act => ({ id, role, p, ry, pose, face, ...o });
const N = F("normal", "plat", "droite", [0, -0.15]);
/** Lacet de la tête pour regarder `cible` depuis `p` (personnage tourné de `ry`), borné. */
export function vers(p: V3, ry: number, cible: V3, max = 1.3): number {
  let a = Math.atan2(cible[0] - p[0], cible[2] - p[2]) - ry;
  while (a > PI) a -= 2 * PI;
  while (a < -PI) a += 2 * PI;
  return borne(a, -max, max);
}
/** Position le long d'un trajet [instant, point] (linéaire par morceaux) et cap de marche. */
export function trajet(T: number, pts: Array<[number, V3]>): { p: V3; ry: number; v: number } {
  if (T <= pts[0][0]) return { p: pts[0][1], ry: cap(pts[0][1], pts[1][1]), v: 0 };
  for (let i = 1; i < pts.length; i++) {
    const [t1, b] = pts[i];
    const [t0, a] = pts[i - 1];
    if (T <= t1) {
      const k = (T - t0) / Math.max(1e-4, t1 - t0);
      const l = Math.hypot(b[0] - a[0], b[2] - a[2]);
      return { p: [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)], ry: l > 0.01 ? cap(a, b) : NaN, v: l / Math.max(1e-4, t1 - t0) };
    }
  }
  return { p: pts[pts.length - 1][1], ry: NaN, v: 0 };
}
const cap = (a: V3, b: V3) => Math.atan2(b[0] - a[0], b[2] - a[2]);
const auSol = (x: number, z: number): V3 => [x, sol(x, z), z];
function allure(T: number, v: number, g = 0): Pose {
  if (v < 0.15) return debout(T, g);
  if (v > 3.4) return course(T * 9 + g);
  return marche(T * (3.2 + v * 1.1) + g, Math.min(1.25, 0.55 + v * 0.3));
}

// ---------------------------------------------------------------- Les habitants (positions fixes, tous tournés vers la mer)
type Hab = { x: number; z: number; v: number; ech: number; g: number };
/** Caméra de l'accroche (S1) : la foule laisse un couloir de visée jusqu'au narrateur. */
export const CAM_ACCROCHE: V3 = [11.2, 3.4, 11.8];
function dSeg(x: number, z: number, a: V3, b: V3): number {
  const vx = b[0] - a[0];
  const vz = b[2] - a[2];
  const k = borne(((x - a[0]) * vx + (z - a[2]) * vz) / (vx * vx + vz * vz));
  return Math.hypot(x - a[0] - k * vx, z - a[2] - k * vz);
}
function genFoule(): { plage: Hab[]; prom: Hab[]; soir: Hab[] } {
  const plage: Hab[] = [];
  const rangs = [3.4, 5.9, 8.6];
  let n = 0;
  rangs.forEach((z, r) => {
    for (let x = 4 + r * 0.9; x < 28.5; x += 2.35 + alea(n * 3 + r) * 0.9) {
      n++;
      if (Math.abs(x - BORD[0]) < (r === 0 ? 1.7 : 1.3)) continue;
      if (dSeg(x, z, CAM_ACCROCHE, BORD) < 1.25) continue;
      if (alea(n * 7 + 1) < 0.18) continue;
      const enfant = alea(n * 11 + 2) < 0.2;
      plage.push({ x: x + (alea(n) - 0.5) * 0.5, z: z + (alea(n + 40) - 0.5) * 0.7, v: n % 10, ech: enfant ? 0.72 : 0.94 + alea(n * 5) * 0.1, g: alea(n * 13) * 6 });
    }
  });
  const prom: Hab[] = [];
  n = 100;
  for (const [z, x0, x1] of [[22.6, -11, 12], [24.0, -12, 12], [25.6, -10, 11]] as Array<[number, number, number]>) {
    for (let x = x0; x < x1; x += 1.75 + alea(n) * 0.7) {
      n++;
      if (Math.abs(x - PROM[0]) < 1.5) continue;
      if (Math.abs(x + 6.5) < 1.2 && z < 23) continue; // le panneau
      if (alea(n * 3) < 0.15) continue;
      prom.push({ x, z, v: n % 10, ech: alea(n * 7) < 0.18 ? 0.72 : 0.95 + alea(n) * 0.08, g: alea(n * 17) * 6 });
    }
  }
  // le soir, sur la plage : moins de monde
  const soir = plage.filter((_, i) => i % 3 === 0);
  return { plage, prom, soir };
}
export const FOULE = genFoule();

/** Les marcheurs à reculons (S2) : de la plage à l'escalier, puis vers la ville, rétroviseur au poignet. */
const XE = (ESCALIER.x0 + ESCALIER.x1) / 2;
function marcheurs(d: DonneesPl, T: number): Act[] {
  const e = E(d);
  const out: Act[] = [];
  const W: Array<{ id: string; v: number; ech: number; pts: Array<[number, V3]> }> = [
    { id: "wA", v: 2, ech: 1, pts: [[e.s1 - 2, auSol(34.4, 4.2)], [e.rentre + 0.4, auSol(XE - 0.6, ESCALIER.z0 - 0.4)], [e.oublie, auSol(XE - 0.6, ESCALIER.z1 + 0.6)], [e.oublie + 6, auSol(XE - 0.6, 31)]] },
    { id: "wB", v: 5, ech: 0.98, pts: [[e.s1 - 1, auSol(37, 2.2)], [e.rentre + 1.6, auSol(XE + 0.7, ESCALIER.z0 - 2.4)], [e.oublie + 1.8, auSol(XE + 0.7, ESCALIER.z1 - 0.4)], [e.oublie + 6, auSol(XE + 0.7, 31)]] },
    { id: "wC", v: 7, ech: 0.72, pts: [[e.s1 - 1, auSol(38.4, 2.9)], [e.rentre + 1.6, auSol(XE + 1.6, ESCALIER.z0 - 2.0)], [e.oublie + 1.8, auSol(XE + 1.6, ESCALIER.z1 - 0.2)], [e.oublie + 6, auSol(XE + 1.6, 31)]] },
  ];
  W.forEach((w, i) => {
    const r = trajet(T, w.pts);
    const pose = r.v > 0.1 ? reculons(T * (3.2 + r.v * 1.5) + i * 1.7, 0.75) : contemple(T, i);
    // un œil dans le rétroviseur de temps en temps
    const k = 0.75 + 0.25 * Math.sin(T * 1.3 + i * 2);
    pose.bg = mixM(pose.bg, [-1.18, -0.36, -1.78], k);
    pose.tete = [0.25 * k, 0.12 * k, 0];
    out.push(ac(w.id, "hab", r.p, PI, pose, F("plisse", "plat", "droite", [0.35, 0.4]), { v: w.v, ech: w.ech, retro: true }));
  });
  return out;
}

/** Marchand de glaces (dans le kiosque, face à la mer) et son client (derrière, face à la mer aussi). */
function glaces(d: DonneesPl, T: number, p: string): Act[] {
  const e = E(d);
  const out: Act[] = [];
  const pv: V3 = [KIOSQUE[0] - 0.2, Y_PROM, KIOSQUE[2] - 0.3];
  const pose = debout(T, 8);
  // il tend le cornet par-dessus l'épaule (S2) ; ensuite il en prépare d'autres
  const tend = p === "jour" ? fen(T, e.marchand - 0.5, e.marchand + 0.1, e.reculons + 0.25, e.reculons + 0.7) : 0.4 + 0.6 * fen((T % 7) / 7, 0.2, 0.3, 0.6, 0.7);
  pose.bd = mixM(pose.bd, epaule(), tend);
  pose.bg = [-0.9, 0.12, -0.9];
  pose.tete = [-0.12 * tend, -0.05, 0];
  out.push(ac("glacier", "glacier", pv, PI, pose, tend > 0.5 ? F("doux", "doux", "sourire", [-0.5, 0]) : F("normal", "plat", "sourire", [0, -0.1]), { tient: "cornet" }));
  if (p === "jour") {
    const pc: V3 = [KIOSQUE[0] + 0.95, Y_PROM, KIOSQUE[2] + 1.85];
    const pc2 = debout(T, 3);
    const prend = fen(T, e.marchand - 0.2, e.marchand + 0.3, e.reculons + 0.5, e.reculons + 0.9);
    pc2.bd = mixM(pc2.bd, [-1.55, -0.05, -0.15], prend);
    const aLeCornet = T > e.sert + 0.15;
    if (aLeCornet) pc2.bd = mixM(pc2.bd, [-1.1, -0.15, -1.2], k01(T, e.reculons + 0.4, e.reculons + 0.9));
    out.push(ac("client", "hab", pc, PI, pc2, F("normal", "haut", "sourire", [0, -0.2]), { v: 3, ech: 0.74, tient: aLeCornet ? "cornetClient" : undefined }));
  }
  return out;
}

/** La mère : assise sur les rochers noirs, le regard fixé sur l'horizon ; en S8 elle se lève et SE RETOURNE, puis rejoint les siens. */
function mere(d: DonneesPl, T: number): Act {
  const e = E(d);
  const p0 = ROCHER_MERE;
  let pose = surRocher(T, ASSISE_MERE, 2);
  pose.tete = [0, -0.06, 0];
  let ry = PI;
  let p: V3 = p0;
  let face = F("doux", "triste", "droite", [0, -0.2]);
  if (T > e.maman8 - 0.1 && periode(d, T) === "couchant") {
    // elle entend : la tête se tourne un peu, puis elle se lève et se retourne (premier contrechamp vers la ville)
    const ecoute = k01(T, e.retournetoi, e.retournetoi + 0.5);
    pose.tete = [0.5 * ecoute, -0.06, 0];
    face = F("grand", "haut", "droite", [0.6 * ecoute, -0.1]);
    const leve = k01(T, e.premiere8 + 0.5, e.maman8b + 0.2);
    if (leve > 0) pose = mixP(pose, debout(T, 2), leve);
    const tourne = lisse(k01(T, e.tourne8 - 0.1, e.tourne8 + 1.2));
    ry = mel(PI, 2 * PI - 0.12, tourne);
    if (tourne > 0.6) {
      pose.tete = [0, -0.32 * k01(T, e.tourne8 + 0.8, e.tourne8 + 1.6), 0];
      face = T < e.derriere8 ? F("grand", "haut", "o", [0, -0.5]) : F("doux", "doux", "sourire", [0, -0.5], true);
    }
    // elle redescend des rochers et marche vers le milieu de la plage
    const r = trajet(T, [[e.elle - 0.6, p0], [e.elle, auSol(p0[0] + 1.2, p0[2] + 2.2)], [e.et, auSol(-34, 4.5)]]);
    if (T > e.elle - 0.6) {
      p = r.p;
      ry = Number.isNaN(r.ry) ? 2 * PI : r.ry;
      pose = allure(T, r.v * 0.9, 2);
      pose.tete = [0.3, -0.2, 0];
    }
  }
  return ac("mere", "mere", p, ry, pose, face);
}

/** Le père au sommet de la dune (S6–S8) : derrière la fenêtre de la cabane, la lampe levée ; en S8 il sort et descend la dune. */
const FEN_PERE: V3 = [CABANE[0] + CAB.fen.x, CABANE[1], Z_CAB_AV + 0.75];
const PORTE: V3 = [CABANE[0] + CAB.porte.x, CABANE[1], Z_CAB_AV - 0.6];
export const RENCONTRE: V3 = auSol(0.2, 47.5);
function pereDune(d: DonneesPl, T: number, age: number): Act {
  const e = E(d);
  let pose = debout(T, 4);
  pose.bd = lampe(-0.55);
  pose.tete = [0.1, 0.18, 0];
  let p = FEN_PERE;
  let ry = PI;
  let face = F("doux", "triste", "droite", [0, 0.35]);
  if (T > e.homme - 0.3 && T < e.nuit) face = F("doux", "doux", "doux", [0, 0.25], T > e.barbe);
  if (T > e.maman8b && periode(d, T) === "couchant") {
    face = F("grand", "haut", "o", [0, 0.3]);
    const r = trajet(T, [
      [e.maman8b + 0.5, FEN_PERE],
      [e.maman8b + 1.3, [PORTE[0], CABANE[1], Z_CAB_AV + 0.5]],
      [e.maman8b + 1.8, PORTE],
      [e.oublies - 0.25, [RENCONTRE[0] + 0.1, RENCONTRE[1], RENCONTRE[2] + 1.25]],
    ]);
    p = [r.p[0], Math.max(r.p[1], sol(r.p[0], r.p[2])), r.p[2]];
    if (r.p[2] > Z_CAB_AV + 0.4) p[1] = CABANE[1];
    ry = Number.isNaN(r.ry) ? PI : r.ry;
    pose = r.v > 0.15 ? allure(T, r.v, 4) : debout(T, 4);
    pose.bd = lampe(-0.2);
    if (T > e.oublies - 0.35) {
      // il ouvre les bras, puis serre son fils
      const k = k01(T, e.oublies - 0.35, e.oublies + 0.1);
      pose.bg = mixM(pose.bg, etreinte(), k);
      pose.bd = mixM(pose.bd, etreinte(0.15), k);
      pose.torse = 0.25 * k;
      pose.tete = [0, 0.35 * k, 0];
      face = F("ferme", "doux", "sourire", [0, 0], true);
    } else if (r.v > 0.15) pose.bg = mixM(pose.bg, ouverts(), k01(T, e.oublies - 1.2, e.oublies - 0.4));
  }
  return ac("pere", "pere", p, ry, pose, face, { age, tient: "lampe" });
}

/** Le narrateur. */
function narrateur(d: DonneesPl, T: number, per: string): Act | null {
  const e = E(d);
  if (per === "jour" || per === "dore") {
    const p = BORD;
    const pose = contemple(T, 1);
    let face = F("normal", "plat", "droite", [0, -0.1]);
    if (per === "jour") {
      // le seul qui jette un regard par-dessus l'épaule… et se reprend aussitôt
      const g = fen(T, e.s1 + 0.7, e.s1 + 1.25, e.meme - 0.3, e.meme + 0.05);
      pose.tete = [mel(0, 1.32, g), 0.04, 0.12 * g];
      pose.roulis = -0.06 * g;
      pose.bd = [0.05 - 0.12 * g, 0.08, -0.1];
      face = g > 0.3 ? F("grand", "inquiet", "droite", [0.85, 0.05]) : F("normal", "plat", "droite", [0, -0.1]);
      if (T > e.meme) face = F("plisse", "fronce", "serre", [0, 0]);
    } else if (T < e.s4) {
      pose.bg = poing();
      pose.bd = poing();
      pose.torse = 0.06;
      face = T < e.deteste + 0.3 ? F("plisse", "fronce", "serre", [0, -0.1]) : F("plisse", "fronce", "triste", [0, -0.1]);
      if (T > e.depuis) face = F("triste", "triste", "droite", [-0.7, -0.1]);
    } else {
      // S4 : il regarde l'eau à ses pieds ; la petite lumière s'allume dans le reflet
      const bas = k01(T, e.s4 - 0.2, e.regarde + 0.2);
      pose.tete = [0, 0.62 * bas, 0];
      pose.torse = 0.1 * bas;
      face = F("doux", "triste", "droite", [0, 0.9]);
      if (T > e.allume) face = F("grand", "haut", "o", [0, 0.9]);
      if (T > e.derriere4 + 0.2) face = F("grand", "inquiet", "droite", [0, 0.9]);
      if (T > e.jamais4) {
        // il n'a jamais eu le droit de vérifier : il relève la tête, regard vers l'horizon
        const k = k01(T, e.jamais4, e.jamais4 + 0.5);
        pose.tete = [0.2 * k, mel(0.62, 0.05, k), 0];
        face = F("triste", "triste", "serre", [0.4, -0.1]);
      }
    }
    return ac("narrateur", "narrateur", p, PI, pose, face, { ech: 0.8 });
  }
  if (per !== "couchant") return null;
  // ---------------------------------------------------------------- S5–S8 : sur la promenade
  let p: V3 = PROM;
  let pose = contemple(T, 1);
  pose.bg = poing();
  pose.bd = poing();
  let face = F("plisse", "fronce", "serre", [0, -0.05]);
  const tourne = lisse(k01(T, e.retourne - 0.15, e.dos5 + 0.35));
  let ry = mel(PI, 0, tourne);
  pose.tete = [-0.3 * k01(T, e.je5, e.retourne) * (1 - tourne), 0, 0];
  if (T > e.je5) face = F("grand", "fronce", "serre", [-0.4, 0]);
  if (T > e.dos5) face = F("normal", "haut", "droite", [0, 0]);
  if (T > e.hurlent - 0.1) face = F("grand", "inquiet", "o", [-0.6, 0]);
  if (T > e.arretent) face = F("grand", "haut", "o", [0, 0]);
  if (T > e.s6) {
    // il lève les yeux vers la dune
    pose.bg = debout(T, 1).bg;
    pose.bd = debout(T, 1).bd;
    pose.tete = [0, -0.28, 0];
    face = F("grand", "haut", "o", [0, -0.6]);
    if (T > e.homme) face = F("grand", "triste", "droite", [0, -0.6]);
  }
  if (T > e.s8 - 0.2) {
    // il crie vers les rochers, les mains en porte-voix
    const vr = Math.atan2(ROCHER_MERE[0] - p[0], ROCHER_MERE[2] - p[2]);
    ry = mel(0, vr + 2 * PI, k01(T, e.s8 - 0.2, e.crie));
    const cri = fen(T, e.crie - 0.1, e.crie + 0.15, e.retournetoi + 0.55, e.retournetoi + 0.85);
    pose.bg = mixM(debout(T, 1).bg, portevoix(), cri);
    pose.bd = mixM(debout(T, 1).bd, portevoix(), cri);
    pose.tete = [0, -0.05, 0];
    face = cri > 0.5 ? F("plisse", "haut", "cri", [0, 0]) : F("grand", "haut", "o", [0, 0]);
    if (T > e.tourne8 + 0.5) face = F("grand", "haut", "sourire", [0, -0.2]);
    // il court vers la dune (par la rue), jusque dans les bras de son père
    const r = trajet(T, [
      [e.derriere8 + 0.4, PROM],
      [e.derriere8 + 1.0, auSol(0.3, 28)],
      [e.oublies - 0.2, [RENCONTRE[0], RENCONTRE[1], RENCONTRE[2] - 0.7]],
    ]);
    if (T > e.derriere8 + 0.4) {
      p = [r.p[0], sol(r.p[0], r.p[2]), r.p[2]];
      ry = Number.isNaN(r.ry) ? 0 : r.ry;
      pose = r.v > 0.15 ? course(T * 10) : debout(T, 1);
      face = F("grand", "haut", "sourire", [0, -0.3]);
      if (T > e.oublies - 0.45) {
        const k = k01(T, e.oublies - 0.45, e.oublies);
        pose.bg = mixM(pose.bg, etreinte(-0.2), k);
        pose.bd = mixM(pose.bd, etreinte(-0.1), k);
        pose.tete = [0.5 * k, -0.3 * k, 0];
        face = F("ferme", "doux", "sourire", [0, 0], true);
      }
    }
  }
  return ac("narrateur", "narrateur", p, ry, pose, face, { ech: 0.8 });
}

/** Un habitant face à la mer ; `cri` = hurlement (S5) ; `tourne` = il se retourne à son tour (S8). */
function habitant(id: string, h: Hab, T: number, cri: number, regard: V3 | null, tourne: number): Act {
  const p = auSol(h.x, h.z);
  const pose = contemple(T, h.g);
  let face = alea(h.v + h.g) > 0.5 ? F("normal", "plat", "droite", [0, -0.15]) : F("doux", "plat", "droite", [0, -0.15]);
  if (cri > 0.02) {
    pose.bg = mixM(pose.bg, joue(), cri);
    pose.bd = mixM(pose.bd, joue(0.05), cri);
    if (regard) pose.tete = [vers(p, PI, regard, 1.25) * cri, -0.05, 0];
    pose.torse = -0.08 * cri;
    face = cri > 0.4 ? F("peur", "inquiet", "cri", [0, 0]) : F("grand", "inquiet", "o");
  }
  const ry = mel(PI, 2 * PI * (h.x < 0 ? 1 : 0) + (h.x < 0 ? -0.15 : 0.15), lisse(tourne));
  if (tourne > 0.5) face = F("grand", "haut", "sourire", [0, -0.4]);
  return ac(id, "hab", p, tourne > 0 ? ry : PI, pose, face, { v: h.v, ech: h.ech });
}

// ---------------------------------------------------------------- Souvenirs du père
function pereJeuneBateau(d: DonneesPl, T: number): Act {
  const e = E(d);
  const b = bateau(d, T);
  const off: V3 = [0.3, 0.2, -2.55];
  const c = Math.cos(b.ry);
  const s = Math.sin(b.ry);
  const p: V3 = [b.p[0] + off[0] * c + off[2] * s, b.p[1] + off[1] + off[2] * Math.sin(-b.tangage), b.p[2] - off[0] * s + off[2] * c];
  const pose = debout(T, 4);
  pose.roulis = b.roulis;
  // il se retourne vers la côte, un signe de la main, puis reprend la barre face à la tempête
  const regard = fen(T, e.sept - 0.2, e.sept + 0.2, e.pris + 0.1, e.pris + 0.5);
  pose.tete = [0, -0.05, 0];
  pose.bg = mixM([-0.95, 0.12, -0.7], adieu(T), regard);
  pose.bd = [-0.95, -0.12, -0.7];
  const face = regard > 0.4 ? F("doux", "doux", "sourire", [-0.8, 0]) : F("plisse", "fronce", "serre", [0, -0.1]);
  return ac("pere", "pere", p, b.ry + PI * lisse(regard), pose, face, { age: 0, rx: b.tangage, mouille: true });
}
function pereNuit(d: DonneesPl, T: number): Act {
  const e = E(d);
  // il remonte la dune à pied, de dos à la mer, sous la pluie ; s'arrête, regarde par-dessus l'épaule ; puis, à la porte de la cabane, il regarde la ville
  const r = trajet(T, [
    [cut(d, 6, 6) - 0.2, auSol(1.6, 44)],
    [e.mais - 0.1, auSol(0.9, 55.5)],
    [e.droit - 0.6, auSol(0.9, 56.2)],
    [e.droit - 0.1, [PORTE[0], CABANE[1], PORTE[2] - 0.6]],
  ]);
  const p: V3 = [r.p[0], Math.max(r.p[1], sol(r.p[0], r.p[2])), r.p[2]];
  let pose = r.v > 0.2 ? grimpe(T * 6.2) : debout(T, 4);
  let ry = 0;
  let face = F("plisse", "fronce", "serre", [0, -0.2]);
  if (T > e.mais - 0.1 && T < e.droit - 0.6) {
    pose = debout(T, 4);
    pose.torse = 0.08;
    pose.tete = [1.3 * k01(T, e.mais, e.tourne7), 0.05, 0];
    face = F("triste", "triste", "droite", [0.85, 0]);
  }
  if (T > e.droit - 0.1) {
    ry = PI;
    pose = debout(T, 4);
    pose.torse = 0.1;
    pose.tete = [0, 0.38, 0];
    pose.bg = [0.05, 0.05, -0.15];
    pose.bd = [0.05, 0.05, -0.15];
    face = F("triste", "triste", "triste", [0, 0.6]);
  }
  return ac("pere", "pere", p, ry, pose, face, { age: 0, mouille: true });
}
function pereSoirs(d: DonneesPl, T: number): Act {
  const s = soir(d, T);
  const pose = debout(T, 4);
  const allume = k01(s.u, 0.05, 0.25);
  pose.bd = mixM([-1.3, 0.1, -1.2], lampe(-0.55), allume);
  pose.bg = mixM([-1.2, -0.25, -1.3], debout(T, 4).bg, allume);
  pose.tete = [0.1, 0.25, 0];
  const age = [0.35, 0.65, 0.9][s.n];
  return ac("pere", "pere", FEN_PERE, PI, pose, F("doux", "triste", "droite", [0, 0.4]), { age, tient: "lampe" });
}

/** Tous les personnages présents à l'instant T. */
export function acteurs(d: DonneesPl, T: number): Act[] {
  const e = E(d);
  const per = periode(d, T);
  const out: Act[] = [];
  if (per === "tempete") return [pereJeuneBateau(d, T)];
  if (per === "nuit") return [pereNuit(d, T)];
  if (per === "soirs") return [pereSoirs(d, T)];
  const n = narrateur(d, T, per);
  if (n) out.push(n);
  out.push(mere(d, T));
  out.push(...glaces(d, T, per));
  if (per === "jour") {
    FOULE.plage.forEach((h, i) => out.push(habitant(`p${i}`, h, T, 0, null, 0)));
    out.push(...marcheurs(d, T));
    return out;
  }
  if (per === "dore") {
    FOULE.soir.forEach((h, i) => out.push(habitant(`s${i}`, h, T, 0, null, 0)));
    return out;
  }
  // couchant (S5–S8)
  const cri = fen(T, e.gens - 0.15, e.hurlent + 0.1, e.vagues5 + 0.2, e.arretent + 0.6);
  const fige = T > e.arretent ? 0.35 * fen(T, e.arretent, e.net, e.s8, e.s8 + 0.5) : 0;
  FOULE.prom.forEach((h, i) => {
    const r0 = e.elle + Math.min(2.6, 0.075 * Math.abs(h.x)) + 0.08 * (h.z - 21);
    const tr = k01(T, r0, r0 + 0.6);
    const a = habitant(`r${i}`, h, T, Math.max(cri, fige), n ? n.p : null, tr);
    if (T > e.arretent && T < e.s8) a.face = F("grand", "inquiet", "o", [0, 0]);
    out.push(a);
  });
  FOULE.soir.forEach((h, i) => {
    const r0 = e.elle + 0.4 + Math.min(3, 0.08 * Math.abs(h.x)) + 0.05 * i;
    const tr = k01(T, r0, r0 + 0.6);
    out.push(habitant(`s${i}`, h, T, 0, null, tr));
  });
  if (duneVisible(d, T)) {
    const age = 1;
    if (T < e.et) out.push(pereDune(d, T, age));
  }
  // dernier plan : la famille au milieu de la plage, au couchant
  if (T >= cut(d, 7, 39)) {
    const fin = out.filter((a) => a.role !== "narrateur" && a.role !== "mere" && a.role !== "pere");
    const P = (x: number, z: number) => auSol(x, z);
    const respire = debout(T, 4);
    const pp = { ...respire, bg: [-0.35, -0.35, -0.6] as typeof respire.bg, tete: [0.35, 0.08, 0] as [number, number, number] };
    fin.push(ac("pere", "pere", P(-1.25, 9.2), PI + 0.1, pp, F("doux", "doux", "sourire", [0.5, 0]), { age: 1, tient: "lampe" }));
    const pm = debout(T, 2);
    pm.bd = [-0.35, 0.35, -0.6];
    pm.tete = [-0.35, 0.08, 0];
    fin.push(ac("mere", "mere", P(1.25, 9.2), PI - 0.1, pm, F("doux", "doux", "sourire", [-0.5, 0]), {}));
    const pn = debout(T, 1);
    pn.bg = [-0.4, 0.3, -0.2];
    pn.bd = [-0.4, 0.3, -0.2];
    pn.tete = [0, -0.25, 0];
    fin.push(ac("narrateur", "narrateur", P(0, 9.0), PI, pn, F("doux", "doux", "sourire", [0, -0.5]), { ech: 0.8 }));
    return fin;
  }
  return out;
}
export const acteur = (d: DonneesPl, T: number, id: string): Act | undefined => acteurs(d, T).find((a) => a.id === id);
export { CABANE, FEN_PERE, PORTE };
void visiere;
void retro;

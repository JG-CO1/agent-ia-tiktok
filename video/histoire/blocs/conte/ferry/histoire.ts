/**
 * « Dans ce ferry de nuit, personne n'a le droit de toucher le chien noir » (ferry, lot 30 A) — l'histoire, image par image.
 * Fichier PUR (aucun DOM, aucun tsx : chargé par node pour les sons).
 * TOUT est calé sur les mots de la voix : `t(d, s, k)` = début RÉEL (piste audio) du mot k de la scène s ; `cut(d, s, k)` = instant de la
 * coupe du plan qui démarre sur ce mot (minutage − 0,06 s). Aucun temps absolu écrit en dur.
 *
 * Lieux : le QUAI la nuit (S1 : le chien monte seul la passerelle ; S7 : le montage « il revient chaque nuit »), la MER (le ferry en route,
 * l'arrêt de minuit, le projecteur, la vague, la médaille, « Pilote », le départ vers l'île), le PASSÉ (S7 : il y a six ans, la petite
 * Lina en ciré jaune tombe, Pilote jeune saute, le faisceau les trouve, le courant l'emporte), l'ÎLE (S7 : on l'a retrouvé sur la plage),
 * la VEILLE (S7 : les autres nuits, le chien seul à la rambarde, le faisceau qui balaie).
 * Rien de surnaturel, aucun parent.
 */
import type { Minutage, RecitBlocs } from "../../decoupage";
import type { DonneesConte } from "../lib";
import { F, type Face } from "../projection/toile";
import { BANCS, EAU, ECH, ECH_CAPITAINE, ECH_LINA, ECH_PETITE, H_BANC, LUNE_DIR, PASS_BAS, PASS_HAUT, PHARE, PLACE_CHIEN, PLAGE, PORTE, PROJ, VITESSE, Z_RAMB, type V3 } from "./monde";
import {
  PI, accroupi, aboie, arrete, assis, mainsBouche, borne, brasAutour, chienAssis, chienBond, chienCouche, chienDebout, chienMarche, chienNage, chienTire, cramponne, croise, dansEau, debout, etalee, fen, k01, leveYeux, lisse, manette, marche, mel, micro, mixChien, mixM, mixP, parTerre, penchee, regard, remue, salue, serreChien, sursaut, talkie, tendBas, tombe,
  type Pose, type PoseChien,
} from "./poses";

export type DonneesF = DonneesConte & {
  dec: number;
  mw: Array<Array<[number, number]>>;
  rep: Array<{ qui: string; mots: Array<[number, number]> }>;
};
export const C_ = (c: { data: unknown }) => c.data as DonneesF;
export function completer(base: DonneesConte, r: RecitBlocs, m: Minutage): DonneesF {
  const dec = -((r as unknown as { decalage_mots?: number }).decalage_mots ?? 0);
  const mw: DonneesF["mw"] = m.scenes.map(() => []);
  for (const w of m.mots) (mw[w.scene] ??= []).push([w.debut + dec, w.fin + dec]);
  const reps = ((m as unknown as { repliques?: Array<{ qui: string; mot0: number; mot1: number }> }).repliques ?? []).map((q) => ({
    qui: q.qui,
    mots: m.mots.slice(q.mot0, q.mot1 + 1).map((w) => [w.debut + dec, w.fin + dec] as [number, number]),
  }));
  return { ...base, dec, mw, rep: reps };
}
/** Début réel du mot k de la scène s. */
export const t = (d: DonneesF, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[0] ?? 0;
export const f = (d: DonneesF, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[1] ?? 0;
/** Instant de la coupe d'un plan qui démarre sur le mot [s, k]. */
export const cut = (d: DonneesF, s: number, k: number) => t(d, s, k) - d.dec - 0.06;

/** Ouverture de la bouche (0..1) de `qui` à l'instant T (il parle). */
export function parle(d: DonneesF, T: number, qui: string): number {
  for (const r of d.rep) {
    if (r.qui !== qui) continue;
    for (const [a, b] of r.mots) if (T >= a - 0.03 && T <= b + 0.02) return Math.round((0.35 + 0.45 * Math.abs(Math.sin((T - a) * 17))) * 10) / 10;
  }
  return 0;
}

// ================================================================== Instants clés (tous des mots)
export function ev(d: DonneesF) {
  return {
    monte1: t(d, 0, 8),
    chaque1: t(d, 0, 12),
    personne1: t(d, 0, 14),
    s2: t(d, 1, 0),
    assoit2: t(d, 1, 6),
    face2: t(d, 1, 10),
    s3: t(d, 2, 0),
    ferry3: t(d, 2, 6),
    depuis3: t(d, 2, 10),
    tombee3: t(d, 2, 16),
    je3: t(d, 2, 19),
    souvenir3: t(d, 2, 23),
    s4: t(d, 3, 0),
    chien4: t(d, 3, 3),
    il4: t(d, 3, 9),
    moi4: t(d, 3, 12),
    suit4: t(d, 3, 13),
    partout4: t(d, 3, 16),
    ne4: t(d, 3, 17),
    touche4: t(d, 3, 19),
    petite4: t(d, 3, 21),
    il4b: t(d, 3, 23),
    s5: t(d, 4, 0),
    minuit5: t(d, 4, 1),
    arrete5: t(d, 4, 4),
    chien5: t(d, 4, 8),
    court5: t(d, 4, 10),
    aboie5: t(d, 4, 15),
    projecteur5: t(d, 4, 18),
    eclairez5: t(d, 4, 20),
    leau5: t(d, 4, 21),
    balaie5: t(d, 4, 25),
    ils5: t(d, 4, 28),
    s6: t(d, 5, 0),
    vague6: t(d, 5, 1),
    frappe6: t(d, 5, 2),
    glisse6: t(d, 5, 6),
    jette6: t(d, 5, 10),
    attrape6: t(d, 5, 14),
    manche6: t(d, 5, 16),
    je6: t(d, 5, 17),
    touche6: t(d, 5, 19),
    sur6: t(d, 5, 20),
    collier6: t(d, 5, 23),
    medaille6: t(d, 5, 25),
    si6: t(d, 5, 30),
    cest6: t(d, 5, 38),
    ecriture6: t(d, 5, 40),
    s7: t(d, 6, 0),
    tombee7: t(d, 6, 9),
    ici7: t(d, 6, 10),
    saute7: t(d, 6, 14),
    tenue7: t(d, 6, 17),
    jusquau7: t(d, 6, 21),
    projecteur7: t(d, 6, 22),
    courant7: t(d, 6, 24),
    emporte7: t(d, 6, 26),
    on7: t(d, 6, 27),
    depuis7: t(d, 6, 32),
    revient7: t(d, 6, 34),
    pour7: t(d, 6, 38),
    eclaire7: t(d, 6, 40),
    il7: t(d, 6, 43),
    s8: t(d, 7, 0),
    je8: t(d, 7, 8),
    pilote8: t(d, 7, 11),
    finPilote8: f(d, 7, 11),
    remue8: t(d, 7, 13),
    pour8: t(d, 7, 16),
    naboie8: t(d, 7, 24),
    eteignez8: t(d, 7, 26),
    projecteur8: t(d, 7, 28),
    finProjecteur8: f(d, 7, 28),
    il8: t(d, 7, 29),
    service8: t(d, 7, 33),
    s9: t(d, 8, 0),
    minuit9: t(d, 8, 5),
    tiens9: t(d, 8, 10),
    et9: t(d, 8, 11),
    chien9: t(d, 8, 17),
    fin: d.fin,
  };
}
export type Ev = ReturnType<typeof ev>;
const memoEv = new WeakMap<DonneesF, Ev & ReturnType<typeof derives>>();
function derives(d: DonneesF, e: Ev) {
  return {
    /** la corne de brume (départ) */
    corne: e.chaque1 - 0.25,
    /** la porte étanche s'ouvre (S3) */
    porte3: cut(d, 2, 0) + 0.15,
    /** le chien se lève et se tourne vers Lina (fin S3) */
    tourne3: e.souvenir3 + 0.15,
    /** l'aboiement unique (pic de la gueule) */
    aboi: e.aboie5 + 0.06,
    /** le projecteur s'allume */
    projOn: e.eclairez5 + 0.12,
    /** la vague frappe la coque */
    choc: e.frappe6 + 0.08,
    /** Lina perd l'équilibre, glisse jusqu'à la rambarde */
    chute: e.glisse6 - 0.25,
    finGlisse: e.glisse6 + 0.75,
    /** le chien bondit, retombe, attrape la manche */
    bond: e.jette6 - 0.05,
    atterrit: e.jette6 + 0.55,
    /** le flash-back : la petite tombe, le chien saute */
    tombePetite: e.tombee7 - 0.1,
    plouf: e.tombee7 + 0.62,
    sautJeune: e.saute7 - 0.1,
    ploufChien: e.saute7 + 0.55,
    trouve: e.jusquau7 + 0.05,
    bouee: e.courant7 - 0.2,
    /** le projecteur s'éteint */
    projOff: e.finProjecteur8 - 0.1,
    /** les moteurs repartent (S9) */
    depart9: cut(d, 8, 0) + 0.1,
  };
}
export const E = (d: DonneesF): Ev & ReturnType<typeof derives> => {
  let x = memoEv.get(d);
  if (!x) {
    const e = ev(d);
    x = { ...e, ...derives(d, e) };
    memoEv.set(d, x);
  }
  return x;
};

// ================================================================== Lieux
export type Lieu = "quai" | "mer" | "passe" | "ile" | "veille";
export function lieu(d: DonneesF, T: number): Lieu {
  if (T < cut(d, 1, 0)) return "quai";
  if (T < cut(d, 6, 5)) return "mer";
  if (T < cut(d, 6, 27)) return "passe";
  if (T < cut(d, 6, 32)) return "ile";
  if (T < cut(d, 6, 38)) return "quai";
  if (T < cut(d, 6, 43)) return "veille";
  return "mer";
}
/** Le montage du quai (S7) : le chien seul, une autre nuit. */
export const quaiMontage = (d: DonneesF, T: number) => lieu(d, T) === "quai" && T > cut(d, 1, 0);
/** Le ferry est en mer (et non à quai). */
export const enMer = (l: Lieu) => l === "mer" || l === "passe" || l === "veille";

// ================================================================== Le ferry : vitesse, distance parcourue, roulis, houle
export function vitesse(d: DonneesF, T: number): number {
  const e = E(d);
  const l = lieu(d, T);
  if (l === "quai" || l === "ile") return 0;
  if (l === "veille") return 0;
  if (l === "passe") return 2.2;
  if (T < e.arrete5) return VITESSE;
  if (T < e.depart9) return VITESSE * (1 - k01(T, e.arrete5 - 0.3, e.arrete5 + 1.6));
  return VITESSE * k01(T, e.depart9, e.depart9 + 3.5);
}
const memoS = new WeakMap<DonneesF, Float32Array>();
/** Distance parcourue (défilement de la mer), intégrée image par image. */
export function parcours(d: DonneesF, T: number): number {
  let s = memoS.get(d);
  if (!s) {
    const n = Math.ceil((d.fin + 2) * 30) + 2;
    s = new Float32Array(n);
    for (let i = 1; i < n; i++) s[i] = s[i - 1] + vitesse(d, (i - 0.5) / 30) / 30;
    memoS.set(d, s);
  }
  const i = Math.max(0, Math.min(s.length - 2, Math.floor(T * 30)));
  const u = T * 30 - i;
  return s[i] + (s[i + 1] - s[i]) * u;
}
/** Roulis et tangage du ferry (rad) ; la vague de S6 le couche d'un coup vers bâbord (−x). */
export function roulis(d: DonneesF, T: number): { r: number; p: number; dy: number } {
  const l = lieu(d, T);
  if (l === "quai") return { r: 0.002 * Math.sin(T * 0.7), p: 0, dy: 0.04 * Math.sin(T * 0.9) };
  if (l === "ile") return { r: 0, p: 0, dy: 0 };
  const e = E(d);
  let r = 0.011 * Math.sin(T * 0.83) + 0.005 * Math.sin(T * 1.37 + 1);
  const p = 0.006 * Math.sin(T * 0.61 + 2);
  let dy = 0.12 * Math.sin(T * 0.97);
  if (l === "mer") {
    const u = T - e.choc;
    if (u > -0.15 && u < 6) {
      const a = u < 0 ? 0 : 0.075 * Math.exp(-u / 1.1) * Math.cos(u * 2.3 - 0.25) * k01(u, 0, 0.18);
      r += a;
      dy += u > 0 ? 0.5 * Math.exp(-u / 0.7) * Math.sin(u * 3) : 0;
    }
  }
  if (l === "passe") r *= 1.5;
  return { r, p, dy };
}
/** Hauteur de houle (multiplicateur). */
export function houle(d: DonneesF, T: number): number {
  const l = lieu(d, T);
  if (l === "passe") return 1.35;
  if (l === "ile") return 0.45;
  if (l === "quai") return 0.35;
  return 1;
}
/** La grande vague (S6) : front qui arrive de bâbord ; renvoie [instant du choc, intensité] ou null. */
export function vague(d: DonneesF, T: number): number | null {
  if (lieu(d, T) !== "mer") return null;
  const e = E(d);
  return T > e.choc - 2.5 && T < e.choc + 2.5 ? e.choc : null;
}

// ================================================================== Lumières et objets qui changent
/** L'horloge de la passerelle. */
export const horloge = (d: DonneesF, T: number) => (T < E(d).minuit5 ? "23:59" : "00:00");
/** Le grand projecteur : allumé (0..1), point visé (monde, sur l'eau). */
export type Proj = { on: number; cible: V3 };
export function projecteur(d: DonneesF, T: number): Proj {
  const e = E(d);
  const l = lieu(d, T);
  const balaye = (T0: number, a = 0.95, Tx = T): V3 => {
    const u = Tx - T0;
    const az = PI + a * Math.sin(0.5 * u + 0.6) + 0.12 * Math.sin(1.3 * u);
    const r = 84 + 12 * Math.sin(0.33 * u + 1);
    return [PROJ[0] + Math.sin(az) * r, EAU, PROJ[2] + Math.cos(az) * r];
  };
  if (l === "veille") return { on: 1, cible: balaye(cut(d, 6, 38) - 3, 0.7) };
  if (l === "passe") {
    if (T < e.trouve) return { on: 0, cible: [-30, EAU, -70] };
    const g = petiteDansEau(d, T);
    return { on: k01(T, e.trouve, e.trouve + 0.12), cible: [g[0], EAU, g[2]] };
  }
  if (l !== "mer") return { on: 0, cible: [0, EAU, -80] };
  if (T < e.projOn || T > e.projOff + 0.35) return { on: 0, cible: balaye(e.projOn) };
  const on = k01(T, e.projOn, e.projOn + 0.08) * (1 - k01(T, e.projOff, e.projOff + 0.3));
  // sur « Pilote. », le faisceau s'immobilise derrière la poupe
  const tFige = e.pilote8 - 0.6;
  return { on, cible: balaye(e.projOn, 0.95, Math.min(T, tFige)) };
}
/** La porte étanche (S3) : 0 fermée → 1 ouverte. */
export function porte(d: DonneesF, T: number): number {
  const e = E(d);
  if (lieu(d, T) !== "mer") return 0;
  return fen(T, e.porte3, e.porte3 + 0.4, e.porte3 + 1.9, e.porte3 + 2.4);
}
/** Les gouttes de la gerbe (S6) : position, taille, opacité. */
export function gerbe(d: DonneesF, T: number): Array<{ p: V3; s: number; o: number }> {
  const e = E(d);
  if (lieu(d, T) !== "mer") return [];
  const u0 = T - e.choc;
  if (u0 < -0.05 || u0 > 2.6) return [];
  const out: Array<{ p: V3; s: number; o: number }> = [];
  for (let i = 0; i < 38; i++) {
    const a = rnd(i * 3 + 1);
    const b = rnd(i * 5 + 2);
    const c = rnd(i * 7 + 3);
    const td = 0.25 * a;
    const u = u0 - td;
    if (u < 0) continue;
    const vy = 9 + 8 * b;
    const vx = 1.5 + 5.5 * c;
    const y = EAU + 3.5 + vy * u - 9 * u * u;
    const x = -11.6 + vx * u;
    const z = -37.5 + (rnd(i * 11) - 0.5) * 8;
    const sol = x > -10.6 ? 0.2 : EAU;
    if (y < sol) continue;
    const o = Math.min(1, u / 0.1) * (1 - borne((u - 1.4) / 0.8));
    out.push({ p: [x, y, z], s: 0.35 + 0.7 * rnd(i * 13) + 0.45 * u, o: 0.5 * o });
  }
  return out;
}
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
/** Éclaboussures sur l'eau (flash-back) : [x, z, instant, force]. */
export function plongeons(d: DonneesF): Array<[number, number, number, number]> {
  const e = E(d);
  return [
    [-14.2, -36.2, e.plouf, 1],
    [-14.6, -37.2, e.ploufChien, 1.2],
    [-17.6, -41.5, e.bouee + 0.55, 0.5],
  ];
}

// ================================================================== Outils de mouvement
const dirRy = (dx: number, dz: number) => Math.atan2(dx, dz);
export const versP = (a: V3, b: V3) => dirRy(b[0] - a[0], b[2] - a[2]);
type Etape = [number, V3];
function trajet(et: Etape[], T: number, ry0: number): { p: V3; ry: number; s: number; marche: boolean } {
  let s = 0;
  if (T <= et[0][0]) return { p: et[0][1], ry: ry0, s: 0, marche: false };
  for (let i = 1; i < et.length; i++) {
    const [ta, a] = et[i - 1];
    const [tb, b] = et[i];
    const L = Math.hypot(b[0] - a[0], b[2] - a[2]);
    if (T <= tb) {
      const k = borne((T - ta) / Math.max(1e-3, tb - ta));
      const ry = L > 0.05 ? dirRy(b[0] - a[0], b[2] - a[2]) : ry0;
      return { p: [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)], ry, s: s + L * k, marche: L > 0.05 };
    }
    s += L;
  }
  const n = et.length;
  const L = n >= 2 ? Math.hypot(et[n - 1][1][0] - et[n - 2][1][0], et[n - 1][1][2] - et[n - 2][1][2]) : 0;
  return { p: et[n - 1][1], ry: L > 0.05 ? dirRy(et[n - 1][1][0] - et[n - 2][1][0], et[n - 1][1][2] - et[n - 2][1][2]) : ry0, s, marche: false };
}
function uniforme(pts: V3[], t0: number, t1: number): Etape[] {
  const L: number[] = [0];
  for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][2] - pts[i - 1][2]));
  const tot = L[L.length - 1] || 1;
  return pts.map((p, i) => [t0 + ((t1 - t0) * L[i]) / tot, p]);
}
/** Lacet de la tête pour regarder `cible` depuis `p` (personnage tourné de `ry`), borné. */
export function vers(p: V3, ry: number, cible: V3, max = 1.2): number {
  let a = Math.atan2(cible[0] - p[0], cible[2] - p[2]) - ry;
  while (a > PI) a -= 2 * PI;
  while (a < -PI) a += 2 * PI;
  return Math.max(-max, Math.min(max, a));
}
export function melA(a: number, b: number, k: number): number {
  let x = b - a;
  while (x > PI) x -= 2 * PI;
  while (x < -PI) x += 2 * PI;
  return a + x * k;
}
/** Hauteur d'un point de la passerelle d'embarquement. */
const yPass = (x: number) => mel(PASS_BAS[1], PASS_HAUT[1], borne((x - PASS_BAS[0]) / (PASS_HAUT[0] - PASS_BAS[0])));

// ================================================================== Acteurs
export type Role = "lina" | "petite" | "matelote" | "capitaine" | "marin" | "passager";
export type Tient = "talkie" | "micro" | "casque" | "sac";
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
  v?: number;
  tient?: Tient[];
  /** dans le repère du monde (hors du ferry qui roule : l'eau, l'île) */
  monde?: boolean;
  /** capuche relevée (petite Lina) */
  capuche?: boolean;
};
export type Chien = { id: string; p: V3; ry: number; rx?: number; ech?: number; pose: PoseChien; yeux: "ouvert" | "mi" | "ferme"; jeune?: boolean; monde?: boolean };
const ac = (id: string, role: Role, p: V3, ry: number, pose: Pose, face: Face, o: Partial<Act> = {}): Act => ({ id, role, p, ry, pose, face, ech: ECH, ...o });

// ---------------------------------------------------------------- Positions fixes de l'action
/** S6–S8 : Lina assise contre la rambarde bâbord, le chien en face d'elle. */
export const L6: V3 = [-8.8, 0, -37.4];
export const D6: V3 = [-8.8, 0, -39.75];
/** S9 : assis côte à côte à la place du chien, face au sillage. */
export const L9: V3 = [0.75, 0, -39.25];
export const D9: V3 = [-0.75, 0, -39.4];
/** S4–S5 : Lina et le chien sur le pont arrière. */
const LP3: V3 = [-9.35, 0, -29.2];
const LR3: V3 = [-7.0, 0, -28.4];
const LS4: V3 = [5.6, 0, -30.6];
const DS4: V3 = [2.6, 0, -32.0];
const LR5: V3 = [-4.4, 0, -38.9];
const DR5: V3 = [0.3, 0, -40.0];
const M4: V3 = [7.9, 0, -28.2];
const M5: V3 = [5.2, 0, -35.6];
const M7: V3 = [-6.55, 0, -38.3];

// ---------------------------------------------------------------- LINA (12 ans)
function lina(d: DonneesF, T: number): Act | null {
  const e = E(d);
  const l = lieu(d, T);
  if (l !== "mer") return null;
  const ech = ECH_LINA;
  const o = { ech, tient: ["sac"] as Tient[] };
  if (T < e.porte3 + 0.2) return null;
  // ------------------------------------------------------------ S3 : elle sort, va à la rambarde, regarde l'eau noire, recule
  if (T < cut(d, 3, 0)) {
    const tA = e.ferry3 - 0.1;
    if (T < tA) {
      const tj = trajet(uniforme([[PORTE.x, 0, PORTE.z - 0.4], [PORTE.x - 1.0, 0, PORTE.z - 2.6], LP3], e.porte3 + 0.2, tA), T, PI);
      const pose = marche(tj.s * 2.9, 0.7);
      pose.tete = [0, 0.1, 0];
      return ac("lina", "lina", tj.p, tj.ry, pose, F("normal", "inquiet", "serre", [0, 0.2]), o);
    }
    const ry = -PI / 2;
    if (T < e.je3 - 0.1) {
      let pose = debout(T, 1);
      pose = cramponne(pose, k01(T, tA, tA + 0.3));
      pose = penchee(pose, k01(T, e.depuis3 - 0.2, e.depuis3 + 0.5) * 0.9);
      const peur = k01(T, e.tombee3 - 0.2, e.tombee3 + 0.2);
      return ac("lina", "lina", LP3, ry, pose, peur > 0.5 ? F("grand", "inquiet", "serre", [0, 0.6]) : F("normal", "inquiet", "droite", [0, 0.5]), o);
    }
    // elle recule, effrayée
    const tj = trajet([[e.je3 - 0.1, LP3], [e.je3 + 1.1, LR3]], T, ry);
    let pose = tj.marche ? marche(-tj.s * 2.9, 0.6) : debout(T, 1);
    pose.torse = -0.08;
    pose.tete = [0, 0.15, 0];
    pose = mainsBouche(pose, k01(T, e.souvenir3 - 0.2, e.souvenir3 + 0.3) * 0.55);
    return ac("lina", "lina", tj.p, ry, pose, F("grand", "inquiet", "serre", [0, 0.4]), o);
  }
  // ------------------------------------------------------------ S4 : le chien la regarde ; il la suit ; « Ne le touche pas, petite ! »
  if (T < cut(d, 4, 0)) {
    const c = acteurChien(d, T);
    const tD = e.suit4 - 0.25;
    const tA = e.partout4 + 0.4;
    if (T < tD) {
      const pose = debout(T, 1);
      pose.tete = [c ? vers(LR3, -PI / 2, c.p, 1.2) : 0.6, 0.2, 0];
      const face = T < e.il4 ? F("normal", "inquiet", "droite", [0.4, 0.3]) : F("grand", "haut", "o", [0.3, 0.3]);
      return ac("lina", "lina", LR3, -PI / 2 + 0.5, pose, face, o);
    }
    const tj = trajet(uniforme([LR3, [-1.0, 0, -29.0], LS4], tD, tA), T, PI / 2);
    if (T < tA + 0.05) {
      const pose = marche(tj.s * 2.9, 0.75);
      // elle se retourne (au bout du trajet) : il est là
      pose.tete = [mel(0, 1.0, k01(T, e.partout4 - 0.1, tA)), 0.1, 0];
      return ac("lina", "lina", tj.p, tj.ry, pose, F("normal", "inquiet", "serre", [0.6, 0.2]), o);
    }
    const ry = melA(tj.ry, c ? Math.atan2(c.p[0] - LS4[0], c.p[2] - LS4[2]) : -PI / 2, k01(T, tA, tA + 0.35));
    let pose = debout(T, 1);
    const tend = fen(T, e.ne4 - 0.45, e.ne4 - 0.05, e.touche4 + 0.25, e.touche4 + 0.55);
    pose = tendBas(pose, tend, -0.1);
    pose.tete = [0, mel(0.2, 0.45, tend), 0];
    if (T > e.touche4 + 0.3) pose.tete = [0.7, 0.15, 0];
    const face = T < e.ne4 ? F("grand", "haut", "o", [0, 0.4]) : T < e.touche4 + 0.3 ? F("doux", "haut", "doux", [0, 0.5]) : F("grand", "inquiet", "o", [0.6, 0]);
    return ac("lina", "lina", LS4, ry, pose, face, o);
  }
  // ------------------------------------------------------------ S5 : minuit ; elle suit le chien jusqu'à la poupe
  if (T < e.chute) {
    const tA = e.aboie5 + 0.6;
    const tB = e.eclairez5 + 0.2;
    if (T < tA) {
      const c = acteurChien(d, T);
      const pose = debout(T, 1);
      const sur = sursaut(T, e.aboi, 13, 0.16);
      pose.y = (pose.y ?? 0) + 0.06 * Math.max(0, sur);
      pose.tete = [c ? vers(LS4, -2.2, c.p, 1.2) : 0, 0.05, 0];
      const face = T < e.aboi ? F("normal", "inquiet", "serre", [0.4, 0]) : F("grand", "haut", "o", [0.4, 0]);
      return ac("lina", "lina", LS4, -2.2, pose, face, o);
    }
    const tj = trajet(uniforme([LS4, [1.5, 0, -35.6], LR5], tA, tB + 1.2), T, PI);
    const pose = tj.marche ? marche(tj.s * 2.9, 0.65) : debout(T, 1);
    pose.tete = [0, tj.marche ? 0.15 : 0.05, 0];
    const ry = tj.marche ? tj.ry : melA(tj.ry, PI, k01(T, tB + 1.2, tB + 1.8));
    return ac("lina", "lina", tj.p, ry, tj.marche ? pose : leveYeux(pose, 0.2), F("grand", "inquiet", "serre", [0, 0.1]), o);
  }
  // ------------------------------------------------------------ S6 : la vague ; elle glisse ; il la retient ; elle le touche
  if (T < cut(d, 6, 0)) {
    if (T < e.finGlisse) {
      const k = lisse(borne((T - e.chute) / (e.finGlisse - e.chute)));
      const p: V3 = [mel(LR5[0], L6[0], k), 0, mel(LR5[2], L6[2], k)];
      const ry = melA(PI, -PI / 2, k01(T, e.chute, e.chute + 0.3));
      const tombe_ = k01(T, e.chute, e.chute + 0.32);
      let pose = mixP(debout(T, 1), etalee(T, 1), tombe_);
      pose.bg = mixM(pose.bg, [-2.4, 0.5, -0.3], fen(T, e.chute, e.chute + 0.15, e.chute + 0.45, e.chute + 0.7));
      return ac("lina", "lina", p, ry, pose, F("peur", "inquiet", "cri", [0, 0]), o);
    }
    // à la rambarde : le chien tient sa manche (bras droit tiré vers la poupe)
    const assise = k01(T, e.je6 - 0.2, e.je6 + 0.4);
    const ry = melA(-PI / 2, PI, assise);
    let pose = mixP(etalee(T, 1), parTerre(T, 0.3), assise);
    const tire = 1 - assise;
    pose.bd = mixM(pose.bd, [-0.2, -1.3, -0.15], k01(T, e.atterrit - 0.1, e.atterrit + 0.15) * tire);
    // elle le touche : main gauche sur sa tête, puis le collier, la médaille
    const touche = k01(T, e.touche6 - 0.35, e.touche6 + 0.05);
    pose.bg = mixM(pose.bg, [-1.55, -0.05, -0.55], touche);
    pose.bg = mixM(pose.bg, [-1.15, -0.12, -0.85], k01(T, e.collier6 - 0.3, e.collier6 + 0.2));
    pose.bd = mixM(pose.bd, [-1.15, 0.12, -0.9], k01(T, e.medaille6 - 0.4, e.medaille6));
    // « C'est mon écriture » : le choc, elle lâche la médaille (les mains retombent, le chien approche son museau)
    const lache = k01(T, e.cest6 - 0.1, e.cest6 + 0.45);
    if (lache > 0) {
      const b = parTerre(T, 0.3);
      pose.bg = mixM(pose.bg, b.bg, lache);
      pose.bd = mixM(pose.bd, b.bd, lache);
    }
    pose.tete = [0, mel(0.0, 0.32, assise), 0];
    let face: Face;
    if (T < e.atterrit) face = F("peur", "inquiet", "cri", [0, 0]);
    else if (T < e.je6) face = F("grand", "inquiet", "o", [0.4, 0.2]);
    else if (T < e.collier6) face = F("grand", "haut", "o", [0, 0.4]);
    else if (T < e.cest6 - 0.1) face = F("normal", "haut", "droite", [0, 0.65]);
    else face = F("grand", "haut", "o", [0, 0.35], T > e.ecriture6 + 0.2);
    return ac("lina", "lina", T < e.je6 + 0.4 ? [L6[0] - 0.15 * (1 - assise), 0, L6[2]] : L6, ry, pose, face, o);
  }
  // ------------------------------------------------------------ S7 (présent) : la matelote raconte ; elle serre le chien, en larmes
  if (T < cut(d, 7, 0)) {
    let pose = parTerre(T, 0.3);
    const serre = k01(T, e.il7 - 0.4, e.il7 + 0.2);
    pose = serreChien(pose, serre);
    pose.tete = [mel(-0.7, 0.1, serre), mel(0.25, 0.1, serre), 0];
    const face = serre > 0.5 ? F("ferme", "triste", "triste", [0, 0], true) : F("grand", "triste", "o", [-0.6, 0.1], true);
    return ac("lina", "lina", L6, PI, pose, face, o);
  }
  // ------------------------------------------------------------ S8 : « Pilote. » ; il remue la queue ; il pose la tête contre elle
  if (T < cut(d, 8, 0)) {
    let pose = parTerre(T, 0.3);
    const serre = k01(T, e.pour8 - 0.2, e.pour8 + 0.4);
    pose = serreChien(pose, serre);
    // « Je murmure : Pilote. » : elle se penche vers lui
    const penche = fen(T, e.je8, e.je8 + 0.5, e.remue8, e.remue8 + 0.5);
    pose.torse = mel(pose.torse ?? 0, 0.32, penche);
    pose.tete = [0, mel(0.18, 0.3, penche) - 0.1 * serre, 0];
    const ouv = T > e.pilote8 - 0.03 && T < e.finPilote8 + 0.02 ? 0.4 : 0;
    let face: Face;
    if (T < e.je8) face = F("triste", "triste", "triste", [0, 0.2], true);
    else if (T < e.remue8) face = F("doux", "triste", ouv > 0 ? "o" : "doux", [0, 0.25], true);
    else face = F("plisse", "doux", "sourire", [0, 0.1], true);
    return ac("lina", "lina", L6, PI, pose, face, { ...o, ouv });
  }
  // ------------------------------------------------------------ S9 : assise à la place du chien, le bras autour de lui
  let pose = parTerre(T, 0.3, 0.5);
  pose = brasAutour(pose, 1);
  pose.tete = [mel(0, -0.45, fen(T, e.minuit9, e.minuit9 + 0.4, e.et9, e.et9 + 0.5)), -0.05, 0];
  return ac("lina", "lina", L9, PI, pose, F("doux", "doux", "sourire", [0, 0]), o);
}

// ---------------------------------------------------------------- LA PETITE LINA (6 ans, flash-back)
/** Position (monde) de la petite fille dans l'eau, qui dérive vers l'arrière. */
export function petiteDansEau(d: DonneesF, T: number): V3 {
  const e = E(d);
  const u = Math.max(0, T - e.plouf);
  return [-14.2 - 0.6 * u, EAU, -36.2 - 1.4 * u];
}
function petite(d: DonneesF, T: number): Act | null {
  const e = E(d);
  if (lieu(d, T) !== "passe") return null;
  const ech = ECH_PETITE;
  const o = { ech, capuche: true };
  const bord: V3 = [-9.9, 0.42, -36.2];
  if (T < e.tombePetite) {
    // sur la barre basse de la rambarde, penchée vers l'eau
    let pose = debout(T, 2);
    pose = penchee(pose, 0.8);
    pose.tete = [0, 0.5, 0];
    return ac("petite", "petite", bord, -PI / 2, pose, F("grand", "haut", "o", [0, 0.6]), o);
  }
  if (T < e.plouf) {
    const u = borne((T - e.tombePetite) / (e.plouf - e.tombePetite));
    const x = mel(bord[0], -14.2, u);
    const y = mel(bord[1] + 0.4, EAU - 1.2, u * u) + 1.0 * Math.sin(PI * u) * (1 - u);
    return ac("petite", "petite", [x, y, -36.2], -PI / 2, tombe(T), F("peur", "inquiet", "cri", [0, 0]), { ...o, rx: mel(0.3, 1.6, u), monde: false });
  }
  // dans l'eau : la tête dehors (le chien la tient par la capuche)
  const g = petiteDansEau(d, T);
  const tenue = k01(T, e.ploufChien + 0.6, e.ploufChien + 1.2);
  const pose = dansEau(T, 0.3, 1 - 0.6 * tenue);
  pose.tete = [0, -0.2, 0];
  const plonge = T < e.plouf + 0.5 ? 0.5 * (1 - (T - e.plouf) / 0.5) : 0;
  const face = T < e.trouve ? F("peur", "inquiet", "cri", [0, -0.3]) : F("grand", "haut", "o", [0.2, -0.5]);
  return ac("petite", "petite", [g[0], g[1] - 1.42 * ech * 0.95 - 0.12 - plonge, g[2]], PI / 2, pose, face, { ...o, monde: true });
}

// ---------------------------------------------------------------- PILOTE (le chien noir)
export function acteurChien(d: DonneesF, T: number): Chien | null {
  const e = E(d);
  const l = lieu(d, T);
  const ch = (p: V3, ry: number, pose: PoseChien, o: Partial<Chien> = {}): Chien => ({ id: "pilote", p, ry, pose, yeux: "ouvert", ...o });
  // ------------------------------------------------------------ le quai : il monte seul la passerelle d'embarquement
  if (l === "quai") {
    const mont = quaiMontage(d, T);
    // un seul trajet continu (≈ 3,9 u/s) : le quai, la rampe, le portillon, la coursive bâbord, le pont arrière
    const pts: V3[] = [[-30.5, PASS_BAS[1], -19.6], [PASS_BAS[0] + 0.2, PASS_BAS[1], PASS_BAS[2]], [PASS_HAUT[0] - 0.2, 0, PASS_HAUT[2]], [-9.6, 0, -19.4], [-10.0, 0, -27.0], [-5.0, 0, -31.5]];
    const t0 = mont ? cut(d, 6, 32) - 1.6 : -0.6;
    const tj = trajet(uniforme(pts, t0, t0 + 9.0), T, PI / 2);
    const surRampe = tj.p[0] > PASS_BAS[0] && tj.p[0] < PASS_HAUT[0];
    const y = surRampe ? yPass(tj.p[0]) : tj.p[1];
    const pente = surRampe ? Math.atan2(PASS_HAUT[1] - PASS_BAS[1], PASS_HAUT[0] - PASS_BAS[0]) : 0;
    const pose = tj.marche ? chienMarche(tj.s * 3.3, 1) : chienDebout(T);
    // sur la rampe, le corps suit la pente (il monte vers +x : le nez se lève)
    pose.tangage = (pose.tangage ?? 0) + pente;
    return ch([tj.p[0], y, tj.p[2]], tj.ry, pose);
  }
  // ------------------------------------------------------------ l'île : couché sur la plage, mouillé, épuisé
  if (l === "ile") {
    const pose = chienCouche(T, 1);
    pose.cou = 0.1;
    pose.tete = [0.2, 0.5];
    return ch([PLAGE[0], PLAGE[1] + 0.02, PLAGE[2]], -2.3, pose, { yeux: "mi", jeune: true, monde: true });
  }
  // ------------------------------------------------------------ le passé : Pilote jeune saute, la tient, le courant l'emporte
  if (l === "passe") {
    if (T < e.sautJeune) {
      const pose = chienDebout(T);
      const p0: V3 = [-7.2, 0, -37.2];
      return ch(p0, -PI / 2 - 0.2, aboie(regard(pose, -0.3, 0.3), fen(T, e.tombee7 + 0.1, e.tombee7 + 0.2, e.tombee7 + 0.35, e.tombee7 + 0.55)), { jeune: true });
    }
    if (T < e.ploufChien) {
      const u = borne((T - e.sautJeune) / (e.ploufChien - e.sautJeune));
      const x = mel(-8.6, -14.6, u);
      const y = mel(0, EAU - 0.8, u * u) + 2.4 * Math.sin(PI * u) * (1 - 0.5 * u);
      return ch([x, y, -37.2], -PI / 2, chienBond(u), { jeune: true, rx: mel(-0.35, 0.6, u) });
    }
    const g = petiteDansEau(d, T);
    const em = k01(T, e.courant7, e.emporte7 + 1.6);
    // il nage jusqu'à elle, la tient par la capuche ; puis le courant l'emporte loin du faisceau
    const pres: V3 = [g[0] + 0.0, g[1], g[2] - 1.05];
    const u = k01(T, e.ploufChien + 0.1, e.ploufChien + 1.0);
    const depart: V3 = [-14.6, EAU, -37.2];
    const loin: V3 = [g[0] - 9 * em, EAU, g[2] - 1.05 - 12 * em];
    const p = em > 0 ? loin : [mel(depart[0], pres[0], u), EAU, mel(depart[2], pres[2], u)] as V3;
    const pose = chienNage(T);
    return ch([p[0], p[1] - 1.25, p[2]], em > 0 ? -2.4 : 0.05, pose, { jeune: true, monde: true });
  }
  if (l === "veille") {
    // les autres nuits : seul à la rambarde arrière, il scrute la mer (l'aboiement de minuit reste UNIQUE)
    const pose = chienDebout(T);
    pose.oreilles = 0.6;
    return ch(DR5, PI, regard(pose, 0.25 * Math.sin(T * 0.6), -0.15));
  }
  if (l !== "mer") return null;
  // ------------------------------------------------------------ S2 : il va s'asseoir à l'arrière, face à la mer
  if (T < e.tourne3) {
    const tA = e.assoit2 + 0.15;
    if (T < tA) {
      const tj = trajet([[cut(d, 1, 0), [-2.6, 0, -35.0]], [tA, PLACE_CHIEN]], T, PI);
      return ch(tj.p, tj.ry, chienMarche(tj.s * 3.3, 1));
    }
    const k = k01(T, tA, tA + 0.55);
    const pose = mixChien(chienDebout(T), chienAssis(T), k);
    const ry = melA(versP([-2.6, 0, -35.0], PLACE_CHIEN), PI, k01(T, tA, tA + 0.4));
    // la porte : il tourne une oreille (S3), sinon immobile, face au sillage
    return ch(PLACE_CHIEN, ry, regard(pose, 0, -0.05));
  }
  // ------------------------------------------------------------ fin S3 → S4 : il se lève, se tourne vers Lina, la regarde
  const ryL = versP(PLACE_CHIEN, LR3);
  if (T < e.suit4 - 0.1) {
    const debout_ = fen(T, e.tourne3, e.tourne3 + 0.35, e.tourne3 + 1.1, e.tourne3 + 1.5);
    const ry = melA(PI, ryL, k01(T, e.tourne3 + 0.25, e.tourne3 + 1.15));
    let pose = mixChien(chienAssis(T), chienDebout(T), debout_);
    if (debout_ > 0.3 && T < e.tourne3 + 1.2) pose = mixChien(pose, chienMarche((T - e.tourne3) * 6, 0.6), 0.5);
    // « Il me regarde, moi. » : tête penchée
    pose = regard(pose, 0.25 * fen(T, e.moi4 - 0.3, e.moi4, e.suit4 - 0.4, e.suit4), -0.1, 1);
    pose.oreilles = 0.35 * k01(T, e.il4, e.il4 + 0.3);
    return ch(PLACE_CHIEN, ry, pose);
  }
  // ------------------------------------------------------------ S4 : il la suit partout
  if (T < e.court5 - 0.05) {
    const tA = e.partout4 + 0.65;
    const tj = trajet(uniforme([PLACE_CHIEN, [-3.2, 0, -32.6], DS4], e.suit4 - 0.1, tA), T, ryL);
    if (tj.marche) return ch(tj.p, tj.ry, chienMarche(tj.s * 3.3, 1));
    const ryLS = versP(DS4, LS4);
    let pose = mixChien(chienDebout(T), chienAssis(T), k01(T, tA + 0.3, tA + 0.8));
    pose = regard(pose, 0, -0.15);
    // la matelote crie : il tourne la tête vers elle
    pose = regard(pose, 0.55, -0.1, fen(T, e.ne4 + 0.1, e.ne4 + 0.4, e.s5 - 0.6, e.s5));
    // minuit : le ferry s'arrête, il dresse les oreilles, se lève
    pose.oreilles = Math.max(0.2, k01(T, e.arrete5 - 0.3, e.arrete5 + 0.3));
    pose = mixChien(pose, chienDebout(T), k01(T, e.arrete5, e.chien5));
    return ch(DS4, melA(tj.ry, ryLS, k01(T, tA, tA + 0.4)), pose);
  }
  // ------------------------------------------------------------ S5 : il court à la rambarde et aboie une fois
  if (T < e.bond) {
    const tA = e.court5 + 0.65;
    if (T < tA) {
      const tj = trajet([[e.court5 - 0.05, DS4], [tA, DR5]], T, PI);
      return ch(tj.p, tj.ry, chienMarche(tj.s * 2.6, 1.8));
    }
    let pose = chienDebout(T);
    pose.oreilles = 0.75;
    pose = regard(pose, 0.15 * Math.sin(T * 0.5), -0.12);
    pose = aboie(pose, fen(T, e.aboi - 0.06, e.aboi + 0.02, e.aboi + 0.2, e.aboi + 0.42));
    // la vague : il se retourne vers Lina
    const tourne = k01(T, e.choc + 0.1, e.glisse6);
    pose = regard(pose, mel(0, -0.9, tourne), -0.12);
    return ch(DR5, PI, pose);
  }
  // ------------------------------------------------------------ S6 : il bondit, attrape sa manche, s'assoit devant elle
  if (T < e.atterrit) {
    const u = borne((T - e.bond) / (e.atterrit - e.bond));
    const a: V3 = [DR5[0] - 0.4, 0, DR5[2] + 0.2];
    const b: V3 = [D6[0] + 0.55, 0, D6[2] - 0.25];
    const p: V3 = [mel(a[0], b[0], u), 1.0 * Math.sin(PI * u), mel(a[2], b[2], u)];
    return ch(p, versP(a, b), chienBond(u));
  }
  if (T < cut(d, 6, 0)) {
    const assis_ = k01(T, e.je6 - 0.3, e.je6 + 0.3);
    const tire = mixChien(chienTire(T), chienAssis(T), assis_);
    let pose = regard(tire, 0, mel(0.38, 0.15, assis_));
    // « Je le touche » : il ferme à demi les yeux ; la médaille : il lève le menton
    pose = regard(pose, 0, -0.25, k01(T, e.collier6 - 0.2, e.collier6 + 0.3));
    // « C'est mon écriture » : il tend le cou et approche son museau gris tout près de son visage
    const tend = k01(T, e.cest6 - 0.05, e.cest6 + 0.6);
    pose = regard(pose, 0.22, 0.5, tend);
    pose.cou = mel(pose.cou, 0.95, tend);
    const p: V3 = [mel(D6[0] + 0.55, D6[0], assis_), 0, mel(D6[2] - 0.25, D6[2], assis_) + 0.55 * tend];
    const ry = melA(versP(p, [L6[0] + 0.2, 0, L6[2] - 0.6]), 0, assis_);
    return ch(p, ry, pose, { yeux: T > e.touche6 && T < e.collier6 ? "mi" : "ouvert" });
  }
  // ------------------------------------------------------------ S7 (présent) : assis devant elle ; elle le serre
  if (T < cut(d, 7, 0)) {
    let pose = chienAssis(T);
    pose = regard(pose, 0, 0.2);
    const serre = k01(T, e.il7 - 0.4, e.il7 + 0.2);
    pose = regard(pose, 0.5, 0.45, serre);
    return ch([D6[0], 0, D6[2] + 0.35 * serre], 0, pose);
  }
  // ------------------------------------------------------------ S8 : « Pilote. » ; la queue ; la tête contre elle
  if (T < cut(d, 8, 0)) {
    let pose = chienAssis(T);
    pose = regard(pose, 0, 0.3);
    const leve = k01(T, e.pilote8 + 0.05, e.pilote8 + 0.45);
    pose = regard(pose, 0.25 * leve, mel(0.3, -0.05, leve));
    pose.oreilles = 0.5 * leve;
    pose = remue(pose, T, k01(T, e.remue8 - 0.05, e.remue8 + 0.25));
    pose.queue = [mel(pose.queue[0], -0.25, k01(T, e.remue8, e.remue8 + 0.3)), pose.queue[1]];
    const appuie = k01(T, e.pour8 - 0.2, e.pour8 + 0.4);
    pose = regard(pose, 0.55, 0.55, appuie);
    pose.cou = mel(pose.cou, 0.8, appuie);
    return ch([D6[0], 0, D6[2] + 0.45 * appuie], 0, pose, { yeux: appuie > 0.6 ? "mi" : "ouvert" });
  }
  // ------------------------------------------------------------ S9 : assis à côté d'elle, face au sillage
  let pose = chienAssis(T, 1);
  pose = remue(pose, T, 0.35);
  pose.queue = [-0.25, pose.queue[1]];
  pose = regard(pose, mel(0, 0.6, fen(T, e.minuit9 + 0.2, e.minuit9 + 0.6, e.et9, e.et9 + 0.5)), 0.0);
  return ch(D9, PI, pose);
}

// ---------------------------------------------------------------- LA MATELOTE
function matelote(d: DonneesF, T: number): Act | null {
  const e = E(d);
  const l = lieu(d, T);
  if (l !== "mer") return null;
  const ouv = parle(d, T, "matelote");
  const o = { ouv, tient: ["talkie"] as Tient[] };
  if (T < cut(d, 3, 0)) {
    // S2–S3 : de garde sur la coursive tribord, talkie à la ceinture
    const p: V3 = [9.4, 0, -19.5];
    const pose = croise(debout(T, 3));
    pose.tete = [0.4 * Math.sin(T * 0.3), 0.05, 0];
    return ac("matelote", "matelote", p, PI + 0.3, pose, F("normal", "plat", "droite", [0, 0]), o);
  }
  if (T < cut(d, 4, 0)) {
    // S4 : elle arrive, bras tendu : « Ne le touche pas, petite ! »
    const tj = trajet([[e.partout4 - 0.4, [9.4, 0, -19.5]], [e.ne4 + 0.05, M4]], T, PI);
    let pose = tj.marche ? marche(tj.s * 2.6, 0.95) : debout(T, 3);
    pose = arrete(pose, fen(T, e.ne4 - 0.2, e.ne4 + 0.1, e.il4b, e.il4b + 0.5));
    const ry = tj.marche ? tj.ry : melA(tj.ry, versP(M4, LS4), k01(T, e.ne4, e.ne4 + 0.3));
    pose.tete = [0, 0.15, 0];
    const face = ouv > 0 ? F("grand", "fronce", T < e.il4b ? "cri" : "ouvert", [0, 0.3]) : F("normal", "fronce", "serre", [0, 0.3]);
    return ac("matelote", "matelote", tj.p, ry, pose, face, o);
  }
  if (T < cut(d, 6, 0)) {
    // S5–S6 : elle relaie l'ordre au talkie, puis surveille la mer
    const tj = trajet([[e.chien5, M4], [e.chien5 + 1.6, M5]], T, PI);
    let pose = tj.marche ? marche(tj.s * 2.6, 0.7) : debout(T, 3);
    pose = talkie(pose, fen(T, e.projecteur5 + 0.2, e.projecteur5 + 0.5, e.balaie5, e.balaie5 + 0.4));
    pose.tete = [-0.2, 0.0, 0];
    // la vague : elle se cramponne ; puis elle regarde Lina
    const lv = fen(T, e.choc - 0.1, e.choc + 0.2, e.atterrit, e.atterrit + 0.5);
    pose = mixP(pose, { ...pose, torse: 0.3, bg: [-1.2, 0.5, -0.3], bd: [-1.2, 0.5, -0.3] }, lv);
    if (T > e.choc + 0.4) pose.tete = [vers(M5, PI, L6, 1.2), 0.1, 0];
    const face = T < e.choc ? F("normal", "inquiet", "serre", [0, 0]) : T < e.je6 ? F("peur", "inquiet", "cri", [0, 0]) : F("grand", "haut", "o", [0, 0.2]);
    return ac("matelote", "matelote", tj.p, tj.marche ? tj.ry : PI - 0.3, pose, face, o);
  }
  if (T < cut(d, 7, 0)) {
    // S7 : accroupie près d'elle, elle raconte, la voix douce
    const pose = accroupi(T, 0.25 * fen(T, e.il7, e.il7 + 0.4, e.il7 + 1.8, e.il7 + 2.2));
    pose.tete = [0, 0.3, 0];
    return ac("matelote", "matelote", M7, -PI / 2 - 0.3, pose, F("doux", "triste", ouv > 0 ? "ouvert" : "doux", [0, 0.4]), o);
  }
  if (T < cut(d, 8, 0)) {
    // S8 : elle se relève, recule d'un pas et sourit
    const k = k01(T, e.s8 + 0.3, e.s8 + 1.3);
    const pose = mixP(accroupi(T, 0), croise(debout(T, 3)), k);
    pose.tete = [0, mel(0.3, 0.2, k), 0];
    return ac("matelote", "matelote", [mel(M7[0], -5.2, k), 0, mel(M7[2], -36.4, k)], melA(-PI / 2 - 0.3, -PI / 2 - 0.6, k), pose, F("doux", "doux", "sourire", [0, 0.3], T > e.pour8), o);
  }
  // S9 : debout près du salon, elle les regarde
  const p: V3 = [5.6, 0, -27.6];
  const pose = croise(debout(T, 3));
  pose.tete = [vers(p, PI - 0.4, L9, 1.0), 0.1, 0];
  return ac("matelote", "matelote", p, PI - 0.4, pose, F("doux", "doux", "sourire", [0, 0.2]), o);
}

// ---------------------------------------------------------------- LE CAPITAINE (à la passerelle)
export const POSTE: V3 = [0.9, 5.6, 17.3];
function capitaine(d: DonneesF, T: number): Act | null {
  const e = E(d);
  const l = lieu(d, T);
  if (!enMer(l)) return null;
  const ouv = parle(d, T, "capitaine");
  const ech = ECH_CAPITAINE;
  let pose = debout(T, 4);
  // minuit : il ramène la manette des moteurs
  const ral = fen(T, e.minuit5 - 0.5, e.minuit5 - 0.2, e.arrete5 + 1.6, e.arrete5 + 2.0);
  pose = manette(pose, ral, k01(T, e.minuit5, e.arrete5 + 0.5));
  // « Projecteur ! Éclairez l'eau ! » : micro à la bouche, puis la commande du projecteur (au plafond)
  pose = micro(pose, fen(T, e.projecteur5 - 0.45, e.projecteur5 - 0.15, e.leau5 + 0.3, e.leau5 + 0.7));
  pose = { ...pose, bd: mixM(pose.bd, [-2.5, -0.2, -0.6], fen(T, e.eclairez5 - 0.3, e.eclairez5 - 0.05, e.balaie5 - 0.2, e.balaie5 + 0.2)) };
  // S8 : « Éteignez le projecteur. Il a fini son service. »
  pose = { ...pose, bd: mixM(pose.bd, [-2.5, -0.2, -0.6], fen(T, e.eteignez8 - 0.2, e.eteignez8 + 0.25, e.service8, e.service8 + 0.5)) };
  // S9 : il pousse la manette, on repart
  pose = manette(pose, fen(T, e.depart9 - 0.4, e.depart9, e.depart9 + 1.6, e.depart9 + 2.0), 1 - k01(T, e.depart9, e.depart9 + 1.2));
  pose.tete = [0.15 * Math.sin(T * 0.35), T > e.eteignez8 - 0.3 && T < e.service8 + 0.6 ? -0.2 : 0.05, 0];
  let face: Face;
  if (ouv > 0) face = T < e.s6 ? F("normal", "fronce", T < e.eclairez5 ? "cri" : "ouvert", [0, 0]) : F("doux", "doux", "ouvert", [0, 0]);
  else if (T > e.service8) face = F("doux", "doux", "sourire", [0, 0.1]);
  else if (T > e.projOn && T < e.pilote8) face = F("normal", "inquiet", "serre", [0, 0]);
  else face = F("normal", "plat", "droite", [0, 0]);
  return ac("capitaine", "capitaine", POSTE, 0.1, pose, face, { ech, ouv, tient: ["micro"] });
}

// ---------------------------------------------------------------- FIGURANTS : marins (quai), passagers (pont arrière)
function figurants(d: DonneesF, T: number): Act[] {
  const e = E(d);
  const l = lieu(d, T);
  const out: Act[] = [];
  if (l === "quai") {
    const mont = quaiMontage(d, T);
    // le marin du quai (pied de la passerelle) s'écarte et salue le chien ; l'autre, en haut, au portillon
    const c = acteurChien(d, T);
    const pA: V3 = mont ? [-25.6, PASS_BAS[1], -14.6] : [mel(-24.0, -25.4, k01(T, -0.5, 0.6)), PASS_BAS[1], mel(-16.6, -14.4, k01(T, -0.5, 0.6))];
    let pa = debout(T, 5);
    pa = salue(pa, mont ? 0 : fen(T, 0.4, 0.8, 2.0, 2.4), T);
    pa.tete = [c ? vers(pA, PI + 0.6, c.p, 1.3) : 0, 0.1, 0];
    out.push(ac("marin1", "marin", pA, PI + 0.6, pa, F("normal", "doux", "sourire", [0, 0.2]), { v: 0 }));
    if (!mont) {
      const pB: V3 = [mel(-10.0, -9.6, k01(T, 2.6, 3.4)), 0, mel(-17.0, -14.6, k01(T, 2.6, 3.4))];
      let pb = debout(T, 6);
      pb = salue(pb, fen(T, 3.3, 3.7, 5.0, 5.5), T + 1);
      pb.tete = [c ? vers(pB, -PI / 2 - 0.4, c.p, 1.3) : 0, 0.15, 0];
      out.push(ac("marin2", "marin", pB, -PI / 2 - 0.4, pb, F("normal", "doux", "sourire", [0, 0.3]), { v: 1 }));
      // à bord, sur la coursive : un passager se plaque contre la paroi pour le laisser passer
      const pP: V3 = [mel(-9.7, -9.0, k01(T, e.personne1 - 0.2, e.personne1 + 0.3)), 0, -25.4];
      let pp = debout(T, 7);
      pp.bg = mixM(pp.bg, [-0.3, 0.6, -1.8], k01(T, e.personne1, e.personne1 + 0.3));
      pp.bd = mixM(pp.bd, [-0.3, 0.6, -1.8], k01(T, e.personne1, e.personne1 + 0.3));
      pp.tete = [c ? vers(pP, PI / 2, c.p, 1.3) : 0, 0.25, 0];
      out.push(ac("etudiant", "passager", pP, PI / 2, pp, F("grand", "haut", "o", [0, 0.4]), { v: 3, tient: ["casque"] }));
    }
    return out;
  }
  if (l !== "mer") return out;
  const c = acteurChien(d, T);
  const debout_ = k01(T, e.projecteur5 + 0.2, e.projecteur5 + 0.9);
  // le couple âgé, sur le banc tribord ; à « Projecteur ! », ils se lèvent et vont à la rambarde
  for (let i = 0; i < 2; i++) {
    const b: V3 = [BANCS[1][0] - 0.75 + 1.5 * i, 0, BANCS[1][2] - 0.35];
    const r: V3 = [3.2 + 1.6 * i, 0, -39.6];
    const tA = e.projecteur5 + 0.9 + 0.2 * i;
    const tj = trajet(uniforme([b, [b[0], 0, b[2] - 1.5], r], tA, tA + 4.2), T, PI);
    let pose: Pose;
    if (T < e.projecteur5 + 0.2) {
      pose = assis(T, H_BANC, i);
      pose.tete = [c ? vers(b, PI, c.p, 0.9) * 0.7 : 0, 0.1, 0];
    } else if (T < tA) pose = mixP(assis(T, H_BANC, i), debout(T, i), debout_);
    else pose = tj.marche ? marche(tj.s * 2.3, 0.55) : debout(T, i);
    // S6 : la vague, ils se tiennent ; S8 : ils regardent Lina, émus
    if (T > e.choc - 0.2 && T < e.atterrit + 1) pose = cramponne(pose, fen(T, e.choc - 0.1, e.choc + 0.2, e.atterrit, e.atterrit + 0.6));
    if (T > e.ils5 && !tj.marche) pose.tete = [vers(r, PI, L6, 1.2) * (T > e.choc ? 1 : 0.2), 0.1, 0];
    const face = T > e.pour8 ? F("doux", "doux", "sourire", [0, 0.2]) : T > e.choc ? F("grand", "inquiet", "o", [0, 0.2]) : T > e.projecteur5 ? F("normal", "inquiet", "serre", [0, 0]) : F("doux", "doux", "doux", [0, 0.2]);
    const p = T < tA ? b : tj.p;
    const ry = T < tA ? PI : tj.marche ? tj.ry : PI + (T > e.choc ? 0.6 : 0);
    out.push(ac(`vieux${i}`, "passager", p, ry, pose, face, { v: i }));
  }
  // l'ouvrier en bleu de travail, accoudé à la rambarde tribord
  {
    const p: V3 = [9.65, 0, -31.8];
    let pose = cramponne(debout(T, 8), 0.8);
    pose.torse = 0.2;
    pose.tete = [T > e.aboi ? -1.0 : -0.2, 0.15, 0];
    if (T > e.choc) pose.tete = [vers(p, PI / 2, L6, 1.3), 0.1, 0];
    out.push(ac("ouvrier", "passager", p, PI / 2, pose, T > e.pour8 ? F("doux", "doux", "sourire", [0, 0]) : T > e.aboi ? F("grand", "haut", "serre", [0, 0]) : F("mi", "plat", "droite", [0, 0]), { v: 2 }));
  }
  // l'étudiant au casque audio, sur le banc bâbord ; il retire son casque à l'aboiement
  {
    const b: V3 = [BANCS[0][0], 0, BANCS[0][2] - 0.35];
    let pose = assis(T, H_BANC, 4);
    pose.tete = [0.3 * Math.sin(T * 1.6) * (T < e.aboi ? 1 : 0), 0.2, 0];
    const leve = k01(T, e.aboi + 0.2, e.aboi + 0.9);
    pose = mixP(pose, debout(T, 4), leve);
    if (leve > 0.5) pose.tete = [vers(b, PI, T > e.choc ? L6 : DR5, 1.2), 0.05, 0];
    out.push(ac("etudiant", "passager", b, PI, pose, T > e.pour8 ? F("doux", "doux", "sourire", [0, 0]) : T > e.aboi ? F("grand", "haut", "o", [0, 0]) : F("mi", "plat", "doux", [0, 0.3]), { v: 3, tient: T < e.aboi + 0.4 ? ["casque"] : [] }));
  }
  return out;
}

/** Tous les personnages présents à l'instant T. */
export function acteurs(d: DonneesF, T: number): Act[] {
  const out: Act[] = [];
  for (const a of [lina(d, T), petite(d, T), matelote(d, T), capitaine(d, T)]) if (a) out.push(a);
  out.push(...figurants(d, T));
  return out;
}
export function acteur(d: DonneesF, T: number, id: string): Act | undefined {
  if (id === "lina") return lina(d, T) ?? undefined;
  if (id === "petite") return petite(d, T) ?? undefined;
  if (id === "matelote") return matelote(d, T) ?? undefined;
  if (id === "capitaine") return capitaine(d, T) ?? undefined;
  return acteurs(d, T).find((a) => a.id === id);
}
/** Les chiens présents (un seul : Pilote, jeune dans le passé). */
export function chiens(d: DonneesF, T: number): Chien[] {
  const c = acteurChien(d, T);
  return c ? [c] : [];
}
/** Bouée lancée (flash-back) : position (monde) ou null. */
export function boueeLancee(d: DonneesF, T: number): V3 | null {
  const e = E(d);
  if (lieu(d, T) !== "passe" || T < e.bouee) return null;
  const g = petiteDansEau(d, T);
  const u = borne((T - e.bouee) / 0.55);
  const a: V3 = [-10.4, 3.2, -34.5];
  const b: V3 = [g[0] - 1.0, EAU + 0.1, g[2] + 0.6];
  return [mel(a[0], b[0], u), mel(a[1], b[1], u) + 3 * Math.sin(PI * u), mel(a[2], b[2], u)];
}
void LUNE_DIR;
void PHARE;
void Z_RAMB;
void lisse;

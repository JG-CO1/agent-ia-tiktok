/**
 * « La voix du télésiège n°9 » (telesiege, lot 32 A) — l'histoire, image par image.
 * Fichier PUR (aucun DOM, aucun tsx : chargé par node pour les sons).
 * TOUT est calé sur les mots de la voix : `t(d, s, k)` = début RÉEL (piste audio) du mot k de la scène s ; `cut(d, s, k)` = instant de la
 * coupe du plan qui démarre sur ce mot (minutage − 0,06 s). Aucun temps absolu écrit en dur.
 *
 * Lieux et lumières : le télésiège n°9 au COUCHANT (S1 : une skieuse répond à la voix, le télésiège s'arrête en plein ciel ; S2 : les
 * passagers serrent les lèvres, les moniteurs collent « INTERDIT DE RÉPONDRE »), le SOUVENIR gris-bleu (S3 : papa au départ du 9, Léo petit ;
 * l'avalanche recouvre la cabane du haut ; l'avis « DISPARU »), la fin d'après-midi ROSE (S4 : Léo monte sur le siège n°9, « Tiens-toi bien,
 * champion »), la BRUME du soir (S5 : « DERNIÈRE MONTÉE », le brouillard monte ; S6 : « Papa ? C'est toi ? », l'arrêt en plein ciel, le
 * silence, « Léo ? »), la CABANE de contrôle ambrée dans la nuit (S7 : l'homme au micro, la CANNE BLANCHE, papa se tourne ; S8 : face à
 * face, la main, la photo), la NUIT étoilée (S9 : la descente à deux sur le siège n°9, le village illuminé, la neige).
 * Le twist (papa vivant, aveugle, dans la cabane) n'est jamais montré avant S7. Aucune mère.
 */
import type { Minutage, RecitBlocs } from "../../decoupage";
import type { DonneesConte } from "../lib";
import { F, type Face } from "../projection/toile";
import {
  CAB, CAB_DX, CAB_DZ, ECART, ECH, ECH_LEO, ECH_PETIT, EMBARQUE, LTOT, LUP, MICRO, NB_SIEGES, PAL_B, PAL_H, PISTE, PORTE_CAB, Q_EMBARQUE, SUSP, TABOURET, T_COMBE, ZB, ZH, boucle, piedY, qDeT, qDescente,
  solY, type V3,
} from "./monde";
import {
  G, H_ASSIS, PI, accable, auMicro, borne, colle, debout, fen, k01, lisse, mainCoeur, marche, mel, mixM, mixP, nonTete, pt, siege, signe, skie, sursaut, tendMain, tientMainD, tientMainG, tr, type M4, type Pose,
} from "./poses";

export type DonneesT = DonneesConte & {
  dec: number;
  mw: Array<Array<[number, number]>>;
  rep: Array<{ qui: string; mots: Array<[number, number]> }>;
  /** déplacement cumulé du câble (u) échantillonné tous les 1/60 s */
  dep: Float32Array;
};
export const C_ = (c: { data: unknown }) => c.data as DonneesT;
export function completer(base: DonneesConte, r: RecitBlocs, m: Minutage): DonneesT {
  const dec = -((r as unknown as { decalage_mots?: number }).decalage_mots ?? 0);
  const mw: DonneesT["mw"] = m.scenes.map(() => []);
  for (const w of m.mots) (mw[w.scene] ??= []).push([w.debut + dec, w.fin + dec]);
  const reps = ((m as unknown as { repliques?: Array<{ qui: string; mot0: number; mot1: number }> }).repliques ?? []).map((q) => ({
    qui: q.qui,
    mots: m.mots.slice(q.mot0, q.mot1 + 1).map((w) => [w.debut + dec, w.fin + dec] as [number, number]),
  }));
  const d = { ...base, dec, mw, rep: reps, dep: new Float32Array(1) } as DonneesT;
  // le câble : vitesse (0..1) intégrée une fois (pas de 1/60 s)
  const n = Math.ceil((d.fin + 4) * 60) + 2;
  const dep = new Float32Array(n);
  for (let i = 1; i < n; i++) dep[i] = dep[i - 1] + (V * (vitesse(d, (i - 0.5) / 60) as number)) / 60;
  d.dep = dep;
  return d;
}
/** Début réel du mot k de la scène s ; fin réelle. */
export const t = (d: DonneesT, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[0] ?? 0;
export const f = (d: DonneesT, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[1] ?? 0;
/** Instant de la coupe d'un plan qui démarre sur le mot [s, k]. */
export const cut = (d: DonneesT, s: number, k: number) => t(d, s, k) - d.dec - 0.06;

/** Ouverture de la bouche (0..1) de `qui` à l'instant T (il parle). */
export function parle(d: DonneesT, T: number, qui: string): number {
  for (const r of d.rep) {
    if (r.qui !== qui) continue;
    for (const [a, b] of r.mots) if (T >= a - 0.03 && T <= b + 0.02) return Math.round((0.35 + 0.45 * Math.abs(Math.sin((T - a) * 17))) * 10) / 10;
  }
  return 0;
}
/** Vrai pendant une réplique de `qui` (entre le premier et le dernier mot). */
export function enReplique(d: DonneesT, T: number, qui: string, marge = 0.1): boolean {
  for (const r of d.rep) if (r.qui === qui && r.mots.length && T >= r.mots[0][0] - marge && T <= r.mots[r.mots.length - 1][1] + marge) return true;
  return false;
}

// ================================================================== Instants clés (tous des mots)
export function ev(d: DonneesT) {
  return {
    voix1: t(d, 0, 4),
    si1: t(d, 0, 12),
    repond1: t(d, 0, 15),
    arret1: t(d, 0, 18),
    ciel1: t(d, 0, 21),
    s2: t(d, 1, 0),
    moniteurs2: t(d, 1, 4),
    enreg2: t(d, 1, 11),
    chaque2: t(d, 1, 12),
    panneau2: t(d, 1, 20),
    interdit2: t(d, 1, 22),
    s3: t(d, 2, 0),
    pere3: t(d, 2, 7),
    ans3: t(d, 2, 8),
    avalanche3: t(d, 2, 14),
    recouvert3: t(d, 2, 17),
    jamais3: t(d, 2, 19),
    papa3: t(d, 2, 23),
    s4: t(d, 3, 0),
    neuf4: t(d, 3, 4),
    moi4: t(d, 3, 8),
    voix4: t(d, 3, 12),
    tiens4: t(d, 3, 18),
    champion4: t(d, 3, 20),
    finChampion4: f(d, 3, 20),
    cest4: t(d, 3, 21),
    papa4: t(d, 3, 25),
    s5: t(d, 4, 0),
    ferment5: t(d, 4, 3),
    derniere5: t(d, 4, 8),
    brouillard5: t(d, 4, 10),
    vent5: t(d, 4, 13),
    grincer5: t(d, 4, 17),
    naie5: t(d, 4, 20),
    garde5: t(d, 4, 24),
    barre5: t(d, 4, 26),
    s6: t(d, 5, 0),
    desobei6: t(d, 5, 2),
    papa6: t(d, 5, 3),
    toi6: t(d, 5, 6),
    finToi6: f(d, 5, 7),
    tele6: t(d, 5, 8),
    plus6: t(d, 5, 15),
    juste6: t(d, 5, 18),
    coeur6: t(d, 5, 20),
    finCoeur6: f(d, 5, 20),
    leo6: t(d, 5, 21),
    finLeo6: f(d, 5, 22),
    s7: t(d, 6, 0),
    sommet7: t(d, 6, 6),
    cabane7: t(d, 6, 9),
    homme7: t(d, 6, 13),
    micro7: t(d, 6, 16),
    contre7: t(d, 6, 17),
    canne7: t(d, 6, 21),
    chaque7: t(d, 6, 23),
    arretais7: t(d, 6, 28),
    ecouter7: t(d, 6, 31),
    toi7: t(d, 6, 34),
    s8: t(d, 7, 0),
    yeux8: t(d, 7, 5),
    voulait8: t(d, 7, 8),
    reste8: t(d, 7, 19),
    six8: t(d, 7, 23),
    tenu8: t(d, 7, 27),
    main8: t(d, 7, 29),
    voix8: t(d, 7, 32),
    s9: t(d, 8, 0),
    siege9: t(d, 8, 10),
    fois9: t(d, 8, 15),
    moi9: t(d, 8, 17),
    tiens9: t(d, 8, 23),
    champion9: t(d, 8, 25),
    et9: t(d, 8, 26),
    voix9: t(d, 8, 33),
    fin: d.fin,
  };
}
export type Ev = ReturnType<typeof ev>;
function derives(d: DonneesT, e: Ev) {
  return {
    /** S1 : l'arrêt net (freinage), en plein ciel */
    stop1: e.arret1 - 0.05,
    /** S6 : l'arrêt en plein ciel (dans le grand plan qui démarre sur « Le télésiège ») ; le redémarrage (S7) */
    stop6: cut(d, 5, 8) + 0.45,
    repart7: cut(d, 6, 0) + 0.35,
    /** S4 / S5 : Léo s'assoit (le siège n°9 le prend) */
    assis4: cut(d, 3, 0) + 1.1,
    assis5: e.derniere5 + 0.35,
    /** S3 : l'avalanche (départ du front, cabane recouverte) */
    av0: e.avalanche3 - 0.35,
    av1: e.recouvert3 + 0.55,
    /** S7 : papa se tourne vers Léo ; S8 : il se lève ; la main */
    tourne7: e.chaque7 - 0.25,
    leve8: cut(d, 7, 0) + 0.2,
    main8: cut(d, 7, 21) + 0.4,
    /** S7 : Léo entre dans la cabane */
    entre7: cut(d, 6, 12) + 0.35,
  };
}
const memoEv = new WeakMap<DonneesT, Ev & ReturnType<typeof derives>>();
export const E = (d: DonneesT): Ev & ReturnType<typeof derives> => {
  let x = memoEv.get(d);
  if (!x) {
    const e = ev(d);
    x = { ...e, ...derives(d, e) };
    memoEv.set(d, x);
  }
  return x;
};

// ================================================================== Lieux et lumières
export type Amb = "couchant" | "souvenir" | "rose" | "brume" | "cabane" | "nuit";
export function ambiance(d: DonneesT, T: number): Amb {
  if (T < cut(d, 2, 0)) return "couchant";
  if (T < cut(d, 3, 0)) return "souvenir";
  if (T < cut(d, 4, 0)) return "rose";
  if (T < cut(d, 6, 7)) return "brume";
  if (T < cut(d, 8, 0)) return "cabane";
  return "nuit";
}
export const passe = (d: DonneesT, T: number) => ambiance(d, T) === "souvenir";
/** Densité du brouillard (0..1) : il monte en S5, épais en S6–S8, se lève pour la descente. */
export function brume(d: DonneesT, T: number): number {
  const a = ambiance(d, T);
  if (a === "brume") return mel(0.25, 1, k01(T, E(d).brouillard5 - 0.3, E(d).brouillard5 + 2.4));
  if (a === "cabane") return 0.85;
  if (a === "nuit") return 0.15;
  return 0;
}
/** Neige qui tombe (0..1). */
export function neige(d: DonneesT, T: number): number {
  const a = ambiance(d, T);
  if (a === "nuit") return 1;
  if (a === "souvenir") return 0.55;
  if (a === "brume" || a === "cabane") return 0.35;
  return 0;
}

// ================================================================== Le câble
/** Vitesse du câble (u/s) à pleine marche. */
export const V = 2.8;
/** Vitesse relative (0..1) du câble à l'instant T. */
export function vitesse(d: DonneesT, T: number): number {
  const e = E(d);
  // S1 : arrêt net en plein ciel jusqu'à la fin de la scène
  if (T >= e.stop1 && T < cut(d, 1, 0)) return 1 - k01(T, e.stop1, e.stop1 + 0.3);
  // S2 : arrêt en gare (autocollants)
  if (T >= cut(d, 1, 12) && T < cut(d, 2, 0)) return 0;
  // S6 : arrêt en plein ciel ; redémarrage au début de S7
  if (T >= e.stop6 && T < e.repart7) return 1 - k01(T, e.stop6, e.stop6 + 0.3);
  if (T >= e.repart7 && T < cut(d, 6, 7)) return k01(T, e.repart7, e.repart7 + 1.2);
  // S7–S8 : papa a tout arrêté
  if (T >= cut(d, 6, 7) && T < cut(d, 8, 0)) return 0;
  // S9 : la descente, doucement
  if (T >= cut(d, 8, 0)) return 0.7;
  return 1;
}
const dep = (d: DonneesT, T: number) => {
  const x = Math.max(0, T) * 60;
  const i = Math.min(d.dep.length - 2, Math.floor(x));
  return d.dep[i] + (d.dep[i + 1] - d.dep[i]) * (x - i);
};
/** Segments : à partir de l'instant `t0`, le siège n°9 est en `q0` (ellipses aux coupes). */
function segments(d: DonneesT): Array<[number, number]> {
  const e = E(d);
  const ch = (i: number) => (9 - i) * ECART; // Q9 = Qi + (9 − i) × écart
  const D = (a: number, b: number) => dep(d, b) - dep(d, a);
  return [
    // S1 : la skieuse (siège 4) s'arrête au-dessus de la combe
    [0, qDeT(T_COMBE) - D(0, e.stop1 + 0.4) + ch(4)],
    // S2 : en l'air, un couple sur le siège 12
    [cut(d, 1, 0), qDeT(0.17) + ch(12)],
    // S2 : en gare, le siège 13 sur le palier (arrêté)
    [cut(d, 1, 12), Q_EMBARQUE + 1.0 + ch(13)],
    // S3 : le passé (le 9 passe vide)
    [cut(d, 2, 0), qDeT(0.06)],
    // S4 : Léo attend, le siège n°9 arrive derrière lui
    [cut(d, 3, 0), Q_EMBARQUE - D(cut(d, 3, 0), e.assis4)],
    [cut(d, 3, 8), qDeT(0.44)],
    [cut(d, 3, 21), qDeT(0.33)],
    // S5 : la dernière montée (embarquement), puis dans le brouillard
    [cut(d, 4, 0), Q_EMBARQUE - D(cut(d, 4, 0), e.assis5)],
    [cut(d, 4, 13), qDeT(0.42) - 3.5],
    [cut(d, 4, 20), qDeT(0.47)],
    // S6 : il arrive au-dessus de la combe et s'arrête en plein ciel (continu jusqu'au milieu de S7)
    [cut(d, 5, 0), qDeT(T_COMBE) - D(cut(d, 5, 0), e.stop6 + 0.4)],
    // S7 : ils restent au sommet ; S9 : la descente (brin descendant)
    [cut(d, 6, 7), LUP - 1.0],
    [cut(d, 8, 0), qDescente(0.72)],
    [cut(d, 8, 8), qDescente(0.66)],
    [cut(d, 8, 26), qDescente(0.36)],
  ];
}
const memoSeg = new WeakMap<DonneesT, Array<[number, number]>>();
/** Abscisse curviligne (boucle) du siège n°9. */
export function q9(d: DonneesT, T: number): number {
  let s = memoSeg.get(d);
  if (!s) {
    s = segments(d);
    memoSeg.set(d, s);
  }
  let k = 0;
  for (let i = 0; i < s.length; i++) if (T >= s[i][0]) k = i;
  return s[k][1] + dep(d, T) - dep(d, s[k][0]);
}

// ================================================================== Les sièges
export type Siege = { i: number; u: number; p: V3; ry: number; sw: number; barre: number; M: M4 };
/** Balancement (rad, > 0 : vers l'avant) : à l'arrêt brusque, au redémarrage, au vent. */
function balance(d: DonneesT, T: number, i: number): number {
  const e = E(d);
  let a = 0.012 * Math.sin(T * 1.3 + i * 1.7);
  const coup = (t0: number, A: number, w = 2.5, tau = 1.6) => (T >= t0 ? A * Math.exp(-(T - t0) / tau) * Math.sin((T - t0) * w) : 0);
  if (T < cut(d, 1, 0)) a += coup(e.stop1 + 0.05, 0.34);
  if (T >= cut(d, 5, 0) && T < cut(d, 6, 7)) {
    a += coup(e.stop6 + 0.05, 0.36, 2.4, 2.2);
    a += coup(e.repart7, -0.14, 2.4, 1.0);
    a += 0.03 * Math.sin(T * 0.9 + i) * brume(d, T);
  }
  if (ambiance(d, T) === "brume") a += 0.025 * Math.sin(T * 1.1 + i * 0.7);
  return a;
}
/** Barre de sécurité : relevée en gare, baissée sur la ligne. */
function barreDe(u0: number): number {
  let u = u0 % LTOT;
  if (u < 0) u += LTOT;
  const s = u <= LUP ? u : u <= LUP + Math.PI * 2.4 ? LUP : u <= 2 * LUP + Math.PI * 2.4 ? 2 * LUP + Math.PI * 2.4 - u : 0;
  return k01(s, PAL_B + 1.5, PAL_B + 5.5) * (1 - k01(s, LUP - PAL_H - 3.5, LUP - PAL_H + 0.5));
}
/** Le siège i (1..27) à l'instant T. */
export function siegeDe(d: DonneesT, T: number, i: number): Siege {
  const u = q9(d, T) + (i - 9) * ECART;
  const b = boucle(u);
  const sw = balance(d, T, i);
  const M = tr(null, b.p, [sw, b.ry, 0], 1, "YXZ");
  let barre = barreDe(u);
  // S5 : « Garde la barre baissée » — elle est déjà baissée ; S9 : baissée pendant toute la descente
  if (T >= cut(d, 8, 0) && i === 9) barre = 1;
  return { i, u, p: b.p, ry: b.ry, sw, barre, M };
}
export function sieges(d: DonneesT, T: number): Siege[] {
  const out: Siege[] = [];
  for (let i = 1; i <= NB_SIEGES; i++) out.push(siegeDe(d, T, i));
  return out;
}
/** Point du repère d'un siège (pince à l'origine, +z devant les passagers). */
export const surSiege = (s: Siege, l: V3): V3 => pt(s.M, l);
/** Place d'un passager : `cote` +1 = à gauche (x local +), −1 = à droite. */
export const placeSiege = (s: Siege, cote: 1 | -1): V3 => surSiege(s, [cote * 0.62, -SUSP - H_ASSIS + 0.02, 0.06]);
/** Le haut-parleur du siège (centre de la grille, monde) et sa normale. */
export const hautParleur = (s: Siege): V3 => surSiege(s, [0, -SUSP + 1.78, -0.3]);

// ================================================================== Acteurs
export type Role = "leo" | "petit" | "papa" | "moniteur" | "skieuse" | "passager" | "skieur";
export type Tient = "skis" | "canne" | "batons" | "autocollant";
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
  pleure?: boolean;
  lunettes?: boolean;
};
const ac = (id: string, role: Role, p: V3, ry: number, pose: Pose, face: Face, o: Partial<Act> = {}): Act => ({ id, role, p: [p[0], p[1] ?? 0, p[2]], ry, pose, face, ech: ECH, ...o });
const dirRy = (dx: number, dz: number) => Math.atan2(dx, dz);
export const versP = (a: V3, b: V3) => dirRy(b[0] - a[0], b[2] - a[2]);
export function melA(a: number, b: number, k: number): number {
  let x = b - a;
  while (x > PI) x -= 2 * PI;
  while (x < -PI) x += 2 * PI;
  return a + x * k;
}
/** Lacet de la tête pour regarder `cible` depuis `p` (personnage tourné de `ry`), borné. */
export function vers(p: V3, ry: number, cible: V3, max = 1.2): number {
  let a = Math.atan2(cible[0] - p[0], cible[2] - p[2]) - ry;
  while (a > PI) a -= 2 * PI;
  while (a < -PI) a += 2 * PI;
  return Math.max(-max, Math.min(max, a));
}
type Etape = [number, V3];
const sol0 = (p: V3): V3 => [p[0], piedY(p[0], p[2]), p[2]];
function trajet(et: Etape[], T: number, ry0: number): { p: V3; ry: number; s: number; marche: boolean } {
  let s = 0;
  if (T <= et[0][0]) return { p: sol0(et[0][1]), ry: ry0, s: 0, marche: false };
  for (let i = 1; i < et.length; i++) {
    const [ta, a] = et[i - 1];
    const [tb, b] = et[i];
    const L = Math.hypot(b[0] - a[0], b[2] - a[2]);
    if (T <= tb) {
      const k = borne((T - ta) / Math.max(1e-3, tb - ta));
      return { p: sol0([mel(a[0], b[0], k), 0, mel(a[2], b[2], k)]), ry: L > 0.05 ? dirRy(b[0] - a[0], b[2] - a[2]) : ry0, s: s + L * k, marche: L > 0.05 };
    }
    s += L;
  }
  const n = et.length;
  return { p: sol0(et[n - 1][1]), ry: n >= 2 ? dirRy(et[n - 1][1][0] - et[n - 2][1][0], et[n - 1][1][2] - et[n - 2][1][2]) : ry0, s, marche: false };
}
/** Un passager assis sur le siège `s`. */
function assisSur(id: string, role: Role, s: Siege, cote: 1 | -1, T: number, face: Face, o: Partial<Act> = {}, serre = 0, g = 0): Act {
  const pose = siege(T, g, s.barre, serre);
  return ac(id, role, placeSiege(s, cote), s.ry, pose, face, { rx: s.sw, ...o });
}

// ---------------------------------------------------------------- LÉO (13 ans, le narrateur)
/** Léo dans la cabane : là où il s'arrête, face à papa. */
export const LEO_CAB: V3 = [CAB[0] + 0.6, CAB[1], CAB[2] + 1.0];
export const PAPA_DEBOUT: V3 = [TABOURET[0] + 0.35, CAB[1], TABOURET[2] + 0.55];
function leo(d: DonneesT, T: number): Act | null {
  const e = E(d);
  const ech = ECH_LEO;
  const o = { ech, ouv: 0 };
  const ski: Tient[] = ["skis"];
  // ------------------------------------------------------------ S4 / S5 : l'embarquement, la montée
  const embarque = (ta: number, faceAvant: Face, faceApres: Face, serre = 0): Act => {
    const s = siegeDe(d, T, 9);
    if (T < ta) {
      // debout au point d'embarquement, il regarde le siège arriver par-dessus l'épaule
      const pose = debout(T, 3);
      pose.y = -0.08;
      pose.jg = [-0.2, 0.06, 0.3];
      pose.jd = [-0.2, 0.06, 0.3];
      pose.tete = [mel(0, 0.9, k01(T, ta - 1.4, ta - 0.7)) * (1 - k01(T, ta - 0.35, ta)), 0, 0];
      return ac("leo", "leo", EMBARQUE, PI, pose, faceAvant, { ...o, tient: ski });
    }
    const k = k01(T, ta, ta + 0.35);
    const assisA = assisSur("leo", "leo", s, 1, T, faceApres, { ...o, tient: ski }, serre, 2);
    if (k >= 0.999) return assisA;
    const pose = mixP(debout(T, 3), assisA.pose, k);
    const p: V3 = [mel(EMBARQUE[0], assisA.p[0], k), mel(EMBARQUE[1], assisA.p[1], k), mel(EMBARQUE[2], assisA.p[2], k)];
    return ac("leo", "leo", p, assisA.ry, pose, faceApres, { ...o, tient: ski, rx: s.sw * k });
  };
  if (T < cut(d, 3, 0)) return null;
  if (T < cut(d, 4, 0)) {
    const ou = parle(d, T, "papa") > 0;
    let face = F("doux", "doux", "doux", [0, 0.1]);
    if (T >= e.tiens4 - 0.3 && T < e.cest4) face = F("grand", "haut", "sourire", [-0.3, -0.3]);
    else if (T >= e.cest4) face = F("plisse", "doux", "sourire", [0, -0.2], true);
    const a = embarque(e.assis4, F("normal", "doux", "doux", [0.6, 0]), face);
    // il lève les yeux vers le haut-parleur quand la voix parle
    if (ou || (T >= e.tiens4 - 0.3 && T < e.cest4 + 0.6)) a.pose = { ...a.pose, tete: [-0.7, -0.2, 0] };
    if (T >= e.cest4 + 0.4) a.pose = { ...a.pose, tete: [0, -0.35, 0] };
    return a;
  }
  if (T < cut(d, 5, 0)) {
    let face = F("normal", "triste", "serre", [0.4, 0]);
    if (T >= e.brouillard5 - 0.1) face = F("grand", "inquiet", "serre", [0, 0]);
    if (T >= e.naie5 - 0.2) face = F("grand", "triste", "o", [-0.35, -0.25], true);
    const a = embarque(e.assis5, F("triste", "triste", "droite", [0.4, 0]), face, T >= e.garde5 ? 0.6 : 0);
    if (T >= e.naie5 - 0.2) a.pose = { ...a.pose, tete: [-0.7, -0.15, 0] };
    else if (T >= e.vent5) a.pose = { ...a.pose, tete: [0.35 * Math.sin(T * 0.9), 0.05, 0] };
    return { ...a, pleure: T >= e.naie5 };
  }
  // ------------------------------------------------------------ S6 : « Papa ? C'est toi ? » ; l'arrêt ; le silence ; « Léo ? »
  if (T < cut(d, 6, 7)) {
    const s = siegeDe(d, T, 9);
    const ou = parle(d, T, "narrateur");
    const repond = T >= e.papa6 - 0.25 && T < e.tele6;
    let face: Face;
    if (T < e.papa6 - 0.25) face = F("triste", "triste", "serre", [0.2, 0.1], true);
    else if (repond) face = F("grand", "triste", "ouvert", [-0.4, -0.3], true);
    else if (T < e.leo6 - 0.1) face = F("peur", "inquiet", "o", [0, 0], true);
    else if (T < cut(d, 6, 0)) face = F("grand", "haut", "o", [-0.5, -0.4], true);
    else face = F("grand", "haut", "o", [0, -0.2], true);
    const a = assisSur("leo", "leo", s, 1, T, face, { ...o, tient: ski, ouv: repond ? ou : 0, pleure: true }, T >= e.desobei6 ? 1 : 0.3, 2);
    // il se tourne vers le haut-parleur pour répondre ; il se fige ; il tourne la tête vers la voix
    let tete: [number, number, number] = [0, 0, 0];
    if (repond) tete = [-0.75, -0.2, 0];
    else if (T >= e.tele6 && T < e.leo6) tete = [0.1 * Math.sin(T * 0.7), 0.15, 0];
    else if (T >= e.leo6) tete = [-0.8, -0.2, 0];
    a.pose = { ...a.pose, tete };
    // « Juste mon cœur » : la main gauche sur la poitrine
    if (T >= e.juste6 && T < e.leo6) a.pose = mainCoeur(a.pose, k01(T, e.juste6, e.juste6 + 0.4));
    if (T >= e.stop6 - 0.05) a.pose = { ...a.pose, torse: (a.pose.torse ?? 0) - 0.12 * sursaut(T, e.stop6, 12, 0.25) };
    return a;
  }
  // ------------------------------------------------------------ S7 : le sommet ; la cabane
  if (T < cut(d, 8, 0)) {
    const dehors: V3 = [1.6, 0, ZH + 3.2];
    const seuil: V3 = [PORTE_CAB[0], 0, PORTE_CAB[2] + 1.1];
    const dedans: V3 = [PORTE_CAB[0], 0, PORTE_CAB[2] - 1.0];
    if (T < e.entre7) {
      const tj = trajet([[cut(d, 6, 7) - 0.2, dehors], [cut(d, 6, 7) + 0.9, [5.5, 0, ZH + 2.2]], [e.entre7 - 0.15, seuil]], T, -PI / 2);
      let pose = tj.marche ? marche(tj.s * 2.9, 0.7) : debout(T, 3);
      pose.tete = [0, -0.1, 0];
      return ac("leo", "leo", tj.p, tj.ry, pose, F("grand", "inquiet", "serre", [0, -0.2]), o);
    }
    const tj = trajet([[e.entre7, seuil], [e.entre7 + 0.6, dedans], [e.entre7 + 1.5, LEO_CAB]], T, PI);
    let ry = tj.marche ? tj.ry : melA(tj.ry, versP(LEO_CAB, PAPA_DEBOUT), k01(T, e.entre7 + 1.5, e.entre7 + 2.0));
    let pose = tj.marche ? marche(tj.s * 2.9, 0.5) : debout(T, 3);
    const papaA = papa(d, T);
    if (!tj.marche && papaA) pose.tete = [vers(tj.p, ry, papaA.p, 1.0), 0.05, 0];
    let face: Face;
    if (T < e.contre7) face = F("grand", "inquiet", "o", [0, 0]);
    else if (T < e.tourne7) face = F("grand", "haut", "o", [0, 0.3]);
    else if (T < cut(d, 7, 0)) face = F("grand", "haut", "ouvert", [0, -0.1], true);
    else if (T < e.main8) face = F("triste", "triste", "triste", [0, 0], true);
    else face = F("plisse", "triste", "sourire", [0, 0], true);
    // la canne blanche : il la regarde (tête baissée vers le pupitre)
    if (T >= e.contre7 && T < e.tourne7) pose.tete = [vers(tj.p, ry, [CAB[0] - CAB_DX + 0.6, 0, CAB[2] + 1.2], 1.1), 0.35, 0];
    // S8 : il s'approche et prend la main de papa
    if (T >= e.main8 - 0.9) {
      const k = k01(T, e.main8 - 0.9, e.main8);
      const pd = papa(d, T);
      const cible: V3 = pd ? [pd.p[0] + Math.sin(pd.ry) * 1.2, 0, pd.p[2] + Math.cos(pd.ry) * 1.2] : LEO_CAB;
      const p: V3 = [mel(LEO_CAB[0], cible[0], k), CAB[1], mel(LEO_CAB[2], cible[2], k)];
      ry = pd ? melA(ry, versP(p, pd.p), k) : ry;
      pose = tientMainD(pose, k01(T, e.main8 - 0.2, e.main8 + 0.3));
      if (pd) pose.tete = [0, -0.12, 0];
      return ac("leo", "leo", p, ry, pose, face, { ...o, pleure: true });
    }
    return ac("leo", "leo", tj.p, ry, pose, face, { ...o, pleure: T >= e.tourne7 });
  }
  // ------------------------------------------------------------ S9 : la descente à deux (à gauche, la main dans celle de papa)
  const s = siegeDe(d, T, 9);
  const ou = parle(d, T, "narrateur");
  const ditTiens = T >= e.tiens9 - 0.15 && T < e.et9;
  const face = ditTiens ? F("doux", "doux", "ouvert", [-0.5, 0]) : T >= e.fois9 ? F("doux", "doux", "sourire", [-0.5, 0]) : F("plisse", "doux", "sourire", [0, 0.1]);
  const a = assisSur("leo", "leo", s, 1, T, face, { ...o, ouv: ditTiens ? ou * 0.7 : 0 }, 0, 2);
  a.pose = { ...a.pose, bd: [-0.45, -0.75, -0.2], tete: [T >= e.fois9 ? -0.6 : -0.15, T >= e.fois9 ? 0 : 0.2, 0] };
  return a;
}

// ---------------------------------------------------------------- PAPA (le conducteur du 9)
function papa(d: DonneesT, T: number): Act | null {
  const e = E(d);
  const ou = parle(d, T, "papa");
  // ------------------------------------------------------------ S3 : le souvenir — papa au départ du 9, fait signe à Léo petit
  if (T >= cut(d, 2, 0) && T < cut(d, 2, 8)) {
    const p: V3 = [5.4, 0, ZB - 1.2];
    let pose = debout(T, 4);
    pose = signe(pose, k01(T, cut(d, 2, 0) + 0.3, cut(d, 2, 0) + 0.7), T);
    pose.tete = [-0.3, -0.05, 0];
    return ac("papa", "papa", p, versP(p, [-1.6, 0, ZB + 4.6]), pose, F("plisse", "doux", "sourire", [0, 0]), { ouv: 0 });
  }
  if (T < cut(d, 6, 12)) return null;
  // ------------------------------------------------------------ S7–S8 : la cabane de contrôle
  if (T < cut(d, 8, 0)) {
    const ryFen = -PI / 2;
    const ryLeo = versP(TABOURET, LEO_CAB);
    // il parle bas dans le micro (S7, de dos), se tourne au « Chaque fois », se lève (S8)
    if (T < e.leve8) {
      const tourne = k01(T, e.tourne7, e.tourne7 + 0.7);
      let pose = siege(T, 6, 0, 0);
      pose = { ...pose, jg: [-1.5, 0.08, 1.45], jd: [-1.5, 0.08, 1.45], y: (pose.y ?? 0) + 0.38 };
      pose = auMicro(pose, 1 - tourne * 0.85);
      if (tourne > 0.01) pose = { ...pose, bg: mixM(pose.bg, [-0.9, 0.2, -0.95], tourne), tete: [0, -0.1, 0] };
      const murmure = T >= cut(d, 6, 12) + 0.2 && T < e.contre7 ? Math.round(0.25 * Math.abs(Math.sin(T * 9)) * 10) / 10 : 0;
      const face = tourne > 0.5 ? F("doux", "triste", ou > 0 ? "ouvert" : "triste", [0, 0]) : F("doux", "doux", "doux", [0, 0]);
      return ac("papa", "papa", [TABOURET[0], CAB[1], TABOURET[2]], melA(ryFen, ryLeo, tourne), pose, face, { ouv: ou || murmure, lunettes: true });
    }
    const k = k01(T, e.leve8, e.leve8 + 0.8);
    const sp = siege(T, 6, 0, 0);
    let pose = mixP({ ...sp, jg: [-1.5, 0.08, 1.45], jd: [-1.5, 0.08, 1.45], y: (sp.y ?? 0) + 0.38 }, debout(T, 6), k);
    pose = { ...pose, tete: [0, mel(-0.1, 0.32, k01(T, e.voulait8, e.voulait8 + 0.6)) * (1 - k01(T, e.reste8, e.reste8 + 0.8)), 0] };
    if (T >= e.main8 - 0.4) pose = tientMainG(pose, k01(T, e.main8 - 0.2, e.main8 + 0.3));
    const p: V3 = [mel(TABOURET[0], PAPA_DEBOUT[0], k), CAB[1], mel(TABOURET[2], PAPA_DEBOUT[2], k)];
    const face = T < e.main8 ? F("doux", "triste", "triste", [0, 0]) : F("doux", "doux", "sourire", [0, 0]);
    return ac("papa", "papa", p, versP(p, LEO_CAB), pose, face, { ouv: 0, lunettes: true, tient: T < e.main8 ? [] : [] });
  }
  // ------------------------------------------------------------ S9 : la descente (à droite de Léo, la canne sur les genoux)
  const s = siegeDe(d, T, 9);
  const entend = T >= e.tiens9;
  const face = entend ? F("plisse", "doux", "sourire", [0, 0]) : F("doux", "doux", "doux", [0, 0]);
  const a = assisSur("papa", "papa", s, -1, T, face, { lunettes: true, tient: ["canne"] }, entend ? 0.4 : 0, 6);
  a.pose = { ...a.pose, bg: [-0.45, -0.75, -0.2], tete: [entend ? 0.45 : 0.1, entend ? 0.15 : -0.05, 0] };
  return a;
}

// ---------------------------------------------------------------- LÉO PETIT (souvenir, 7 ans)
function petit(d: DonneesT, T: number): Act | null {
  const e = E(d);
  if (T < cut(d, 2, 0) || T >= cut(d, 3, 0)) return null;
  if (T < cut(d, 2, 8)) {
    const p: V3 = [-1.6, 0, ZB + 4.6];
    let pose = debout(T, 5);
    pose = signe(pose, k01(T, cut(d, 2, 0) + 0.6, cut(d, 2, 0) + 1.0), T + 0.4);
    return ac("petit", "petit", p, versP(p, [5.4, 0, ZB - 1.2]), pose, F("grand", "haut", "sourire", [0, -0.2]), { ech: ECH_PETIT });
  }
  // seul devant la gare, sous la neige
  const p: V3 = [-2.0, 0, ZB + 6.4];
  const pose = accable(T, 5);
  pose.tete = [-0.35 * k01(T, e.jamais3, e.jamais3 + 0.6), 0.25, 0];
  return ac("petit", "petit", p, 0.55, pose, F("triste", "triste", "triste", [0.2, 0.2], true), { ech: ECH_PETIT, pleure: true });
}

// ---------------------------------------------------------------- LES MONITEURS (combinaison rouge, croix blanche)
function moniteurs(d: DonneesT, T: number): Act[] {
  const e = E(d);
  const out: Act[] = [];
  // S2 : à la gare ; l'un secoue la tête, l'autre colle l'autocollant sur le siège 13
  if (T >= cut(d, 1, 4) && T < cut(d, 2, 0)) {
    const p1: V3 = [6.2, 0, ZB - 4.6];
    let pose = debout(T, 7);
    pose = nonTete(pose, fen(T, e.moniteurs2 + 0.3, e.moniteurs2 + 0.6, e.enreg2 + 0.5, e.enreg2 + 0.9), T);
    pose = { ...pose, bg: G.hanche(), bd: G.hanche() };
    out.push(ac("mon1", "moniteur", p1, versP(p1, [0, 0, ZB + 8]), pose, F("plisse", "fronce", "serre", [0, 0]), { v: 0 }));
    const s = siegeDe(d, Math.max(T, cut(d, 1, 12)), 13);
    const cible = surSiege(s, [-0.62, -SUSP + 0.95, -0.42]);
    const p2: V3 = T < cut(d, 1, 12) ? [4.6, 0, ZB - 0.2] : [cible[0] + 1.1, 0, cible[2] - 0.45];
    let pose2 = debout(T, 8);
    if (T >= cut(d, 1, 12)) {
      pose2 = colle(pose2, k01(T, cut(d, 1, 12) + 0.2, cut(d, 1, 12) + 0.6) * (1 - k01(T, e.panneau2 + 0.25, e.panneau2 + 0.65)), T);
      pose2 = { ...pose2, bg: mixM(pose2.bg, [-0.6, 0.3, -0.8], 1) };
    } else pose2 = nonTete(pose2, fen(T, e.enreg2 - 0.4, e.enreg2, e.enreg2 + 0.6, e.enreg2 + 1.0), T);
    const ry2 = T < cut(d, 1, 12) ? versP(p2, [0, 0, ZB + 8]) : versP(p2, [cible[0], 0, cible[2] + 0.2]);
    out.push(ac("mon2", "moniteur", p2, ry2, pose2, F("normal", "fronce", "droite", [0, 0]), { v: 1, tient: T >= cut(d, 1, 12) && T < e.panneau2 ? ["autocollant"] : [] }));
  }
  // S5 : la dernière montée — le moniteur à côté du panneau secoue la tête quand Léo monte
  if (T >= cut(d, 4, 0) && T < cut(d, 4, 10)) {
    const p1: V3 = [5.0, 0, ZB - 2.2];
    let pose = debout(T, 7);
    pose = nonTete(pose, fen(T, e.derniere5 - 0.2, e.derniere5 + 0.2, e.derniere5 + 1.0, e.derniere5 + 1.4), T);
    out.push(ac("mon1", "moniteur", p1, versP(p1, EMBARQUE), pose, F("triste", "inquiet", "serre", [0, 0]), { v: 0 }));
    const p2: V3 = [-3.6, 0, ZB - 3.0];
    let pose2 = debout(T, 9);
    pose2 = { ...pose2, bg: G.croise(), bd: G.croise() };
    out.push(ac("mon2", "moniteur", p2, versP(p2, EMBARQUE), pose2, F("normal", "inquiet", "droite", [0, 0]), { v: 1 }));
  }
  return out;
}

// ---------------------------------------------------------------- Passagers des autres sièges, skieurs de la piste
const PASSAGERS: Record<string, Array<[number, 1 | -1, number]>> = {
  // [siège, côté, variante]
  s1: [[2, 1, 1], [2, -1, 2], [6, 1, 3], [7, 1, 4], [7, -1, 5], [10, -1, 1], [12, 1, 6]],
  s2: [[12, 1, 1], [12, -1, 2], [11, 1, 3], [10, 1, 4], [10, -1, 5], [14, -1, 6], [8, 1, 2]],
  s4: [[7, 1, 3], [11, 1, 1], [11, -1, 2], [13, -1, 5]],
};
function passagers(d: DonneesT, T: number): Act[] {
  const e = E(d);
  const out: Act[] = [];
  const a = ambiance(d, T);
  let liste: Array<[number, 1 | -1, number]> = [];
  if (a === "couchant") liste = T < cut(d, 1, 0) ? PASSAGERS.s1 : T < cut(d, 1, 12) ? PASSAGERS.s2 : [];
  else if (a === "rose") liste = PASSAGERS.s4;
  for (const [i, cote, v] of liste) {
    const s = siegeDe(d, T, i);
    const serre = a === "couchant" && T >= cut(d, 1, 0) ? 1 : 0;
    const face = serre ? F("grand", "inquiet", "serre", [cote * 0.4, -0.3]) : F("normal", "doux", "doux", [0, 0]);
    out.push(assisSur(`pass-${i}-${cote}`, "passager", s, cote, T, face, { v, tient: ["skis"], ech: v === 6 ? ECH_PETIT : ECH }, serre, i + v));
  }
  // S1 : la skieuse (siège 4) répond à la voix → le télésiège s'arrête
  if (T < cut(d, 1, 0)) {
    const s = siegeDe(d, T, 4);
    const repond = T >= e.si1 - 0.1 && T < e.arret1 + 0.1;
    let face = F("normal", "doux", "doux", [-0.4, -0.3]);
    if (T >= e.voix1 - 0.2) face = F("grand", "haut", "o", [-0.5, -0.4]);
    if (repond) face = F("grand", "haut", "ouvert", [-0.5, -0.4]);
    if (T >= e.arret1) face = F("peur", "inquiet", "cri", [0, 0.2]);
    const sk = assisSur("skieuse", "skieuse", s, 1, T, face, { tient: ["skis"], ouv: repond ? 0.3 + 0.3 * Math.abs(Math.sin(T * 14)) : 0 }, T >= e.arret1 ? 1 : 0, 3);
    sk.pose = { ...sk.pose, tete: T >= e.voix1 - 0.2 && T < e.arret1 ? [-0.75, -0.2, 0] : [0, T >= e.arret1 ? 0.35 : 0, 0] };
    out.push(sk);
  }
  return out;
}
/** Les skieurs qui descendent la piste au loin (mouvement continu). */
function skieurs(d: DonneesT, T: number): Act[] {
  const a = ambiance(d, T);
  if (a !== "couchant" && a !== "rose" && a !== "souvenir") return [];
  const out: Act[] = [];
  const n = a === "souvenir" ? 3 : 7;
  for (let k = 0; k < n; k++) {
    const L = 108;
    const z = -100 + ((T * (5.5 + k * 0.6) + k * 23) % L);
    const x = mel(PISTE.x0 + 3, PISTE.x1 - 3, 0.5 + 0.42 * Math.sin(z * 0.08 + k * 2.1));
    const xp = mel(PISTE.x0 + 3, PISTE.x1 - 3, 0.5 + 0.42 * Math.sin((z + 0.5) * 0.08 + k * 2.1));
    const p: V3 = [x, solY(x, z), z];
    out.push(ac(`skieur-${k}`, "skieur", p, Math.atan2(xp - x, 0.5), skie(T, k), F("normal", "doux", "doux", [0, 0]), { v: k % 6, tient: ["skis", "batons"], rx: 0.25 }));
  }
  return out;
}

/** Tous les personnages présents à l'instant T. */
export function acteurs(d: DonneesT, T: number): Act[] {
  const out: Act[] = [];
  for (const a of [leo(d, T), papa(d, T), petit(d, T)]) if (a) out.push(a);
  out.push(...moniteurs(d, T), ...passagers(d, T), ...skieurs(d, T));
  return out;
}
export function acteur(d: DonneesT, T: number, id: string): Act | undefined {
  if (id === "leo") return leo(d, T) ?? undefined;
  if (id === "papa") return papa(d, T) ?? undefined;
  if (id === "petit") return petit(d, T) ?? undefined;
  return acteurs(d, T).find((a) => a.id === id);
}

// ================================================================== Ce qui change
/** Les haut-parleurs qui parlent (ondes) : siège, force 0..1. Le micro de la cabane (S7) quand papa murmure. */
export function voixSieges(d: DonneesT, T: number): Array<{ i: number; k: number }> {
  const e = E(d);
  const out: Array<{ i: number; k: number }> = [];
  // S1 : la voix parle à la skieuse (inaudible) puis se tait à l'arrêt
  if (T < cut(d, 1, 0)) {
    const k = fen(T, e.voix1 - 0.35, e.voix1, e.repond1 - 0.2, e.repond1 + 0.2);
    if (k > 0.01) out.push({ i: 4, k: k * 0.8 });
  }
  // papa parle : le haut-parleur du 9 (S4, S5, S6) ; S7 : tous les sièges, le micro est EN LIGNE
  const ou = parle(d, T, "papa");
  const rep = enReplique(d, T, "papa", 0.05);
  const gres = (t0: number) => fen(T, t0 - 0.45, t0 - 0.3, t0 - 0.12, t0);
  let g = 0;
  for (const t0 of [e.tiens4, e.naie5, e.leo6]) g = Math.max(g, gres(t0) * 0.5);
  const k = Math.max(g, rep ? 0.55 + 0.45 * Math.min(1, ou * 1.6) : 0);
  if (k > 0.01 && T < cut(d, 6, 7)) out.push({ i: 9, k });
  if (T >= cut(d, 6, 12) && T < cut(d, 8, 0)) {
    const murmure = T < e.contre7 ? 0.45 : 0;
    const kk = Math.max(murmure, rep ? 0.5 + 0.5 * Math.min(1, ou * 1.6) : 0);
    if (kk > 0.01) for (let i = 1; i <= NB_SIEGES; i++) out.push({ i, k: kk });
  }
  return out;
}
/** Le micro est EN LIGNE (voyant rouge) : S7 jusqu'à ce que papa se lève. */
export const microAllume = (d: DonneesT, T: number) => T >= cut(d, 6, 7) && T < E(d).leve8 + 0.6;
/** L'avalanche (S3) : progression du front 0..1 ; la neige qui recouvre (0..1). */
export function avalanche(d: DonneesT, T: number): { front: number; couvre: number } {
  if (!passe(d, T)) return { front: 0, couvre: 0 };
  const e = E(d);
  const front = borne((T - e.av0) / (e.av1 - e.av0 + 0.8));
  return { front, couvre: k01(T, e.av0 + 0.4, e.av1) };
}
/** Le panneau « DERNIÈRE MONTÉE » est posé (S5). */
export const panneauDM = (d: DonneesT, T: number) => T >= cut(d, 4, 0) && T < cut(d, 6, 0);
/** L'avis « DISPARU » est collé (S3, après l'avalanche). */
export const avisDisparu = (d: DonneesT, T: number) => passe(d, T) && T >= cut(d, 2, 19);
/** Les autocollants « INTERDIT DE RÉPONDRE » sont sur les sièges (sauf dans le souvenir). */
export const autocollants = (d: DonneesT, T: number) => !passe(d, T);
/** Tête d'un acteur (monde). */
export { centreTete } from "./poses";
void lisse;
void tendMain;
void CAB_DZ;
void MICRO;
void ZB;
void sursaut;
void LTOT;

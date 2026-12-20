/**
 * « Dans cette forêt, il est interdit de parler à voix haute » (foret, lot 31 A) — l'histoire, image par image.
 * Fichier PUR (aucun DOM, aucun tsx : chargé par node pour les sons).
 * TOUT est calé sur les mots de la voix : `t(d, s, k)` = début RÉEL (piste audio) du mot k de la scène s ; `cut(d, s, k)` = instant de la
 * coupe du plan qui démarre sur ce mot (minutage − 0,06 s). Aucun temps absolu écrit en dur.
 *
 * Lieux et lumières : l'ENTRÉE de la forêt au matin doré (S1 : le randonneur se tait, les arbres se penchent), le HAMEAU et la LISIÈRE
 * (S2 : Margot arrive, on chuchote, une villageoise écoute une écorce), la FORÊT (S3 : bouleau, sapin, vieux hêtre, voix d'autrefois en
 * silhouettes dorées, Juliette âgée), la MAISON de la grand-mère (S4 : après-midi, puis matin et soir), la CLAIRIÈRE grise (S5 : la croix
 * rouge, « Il est creux »), la FENÊTRE (S5 : la grand-mère pleure), la NUIT (S6 : la course, la lampe, les lucioles, l'oreille contre le
 * chêne) et le PASSÉ (S6 : la grand-mère il y a trois ans, sur le banc, automne), l'AUBE (S7 : « Margot. »).
 * Le twist (les arbres retiennent tout, la voix de la grand-mère) n'est jamais montré avant S6. Aucune mère.
 */
import type { Minutage, RecitBlocs } from "../../decoupage";
import type { DonneesConte } from "../lib";
import { F, type Face } from "../projection/toile";
import {
  ARBRE_LISIERE, BANC, BASCULE, BOULEAU, C, CAMION, ECH, ECH_ENFANT, ECH_MAMIE, ECH_MARGOT, FENETRE_N, HETRE, H_BANC, MAMIE_FENETRE, OREILLE_BOULEAU, OREILLE_CHENE, OREILLE_HETRE,
  OREILLE_JULIETTE, OREILLE_LISIERE, OREILLE_SAPIN, RANDO, SAPIN, SOUCHE, piedY, px, type V3,
} from "./monde";
import {
  G, PI, assis, bascule, bombe, borne, canne, centreTete, chuchote, compte, course, crie, debout, demande, ecoute, eternue, fen, frotte, k01, lampe, leveYeux, lisse, mainBouche, mainCoeur, marche, mel,
  mixM, mixP, oreille, parTerre, parTerreMain, pleureFenetre, scie, sursaut, tientD, tientG, toque, valise, type Pose,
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
    interdit1: t(d, 0, 5),
    arbres1: t(d, 0, 11),
    s2: t(d, 1, 0),
    chuchote2: t(d, 1, 6),
    si2: t(d, 1, 10),
    ecorce2: t(d, 1, 16),
    entends2: t(d, 1, 17),
    s3: t(d, 2, 0),
    bouleau3: t(d, 2, 2),
    eternue3: t(d, 2, 8),
    sapin3: t(d, 2, 9),
    compte3: t(d, 2, 14),
    et3: t(d, 2, 17),
    hetre3: t(d, 2, 20),
    juliette3: t(d, 2, 21),
    epouser3: t(d, 2, 23),
    cinquante3: t(d, 2, 25),
    juliette3b: t(d, 2, 29),
    ecouter3: t(d, 2, 32),
    s4: t(d, 3, 0),
    depuis4: t(d, 3, 7),
    prenom4: t(d, 3, 13),
    bonjour4: t(d, 3, 14),
    vous4: t(d, 3, 16),
    matin4: t(d, 3, 22),
    presente4: t(d, 3, 26),
    soir4: t(d, 3, 27),
    oublie4: t(d, 3, 30),
    s5: t(d, 4, 0),
    peint5: t(d, 4, 5),
    croix5: t(d, 4, 7),
    chene5: t(d, 4, 12),
    coeur5: t(d, 4, 13),
    il5: t(d, 4, 18),
    creux5: t(d, 4, 20),
    demain5: t(d, 4, 21),
    abat5: t(d, 4, 23),
    mamie5: t(d, 4, 24),
    pleurer5: t(d, 4, 29),
    sans5: t(d, 4, 30),
    s6: t(d, 5, 0),
    jusquau6: t(d, 5, 4),
    pose6: t(d, 5, 6),
    ecorce6: t(d, 5, 10),
    chene6: t(d, 5, 11),
    oublier6: t(d, 5, 15),
    garde6: t(d, 5, 16),
    elle6: t(d, 5, 19),
    margot6: t(d, 5, 21),
    peur6: t(d, 5, 22),
    rit6: t(d, 5, 27),
    cascade6: t(d, 5, 31),
    sa6: t(d, 5, 32),
    chaque6: t(d, 5, 39),
    moi6: t(d, 5, 48),
    pour6: t(d, 5, 49),
    place6: t(d, 5, 56),
    s7: t(d, 6, 0),
    emmenee7: t(d, 6, 5),
    pose7: t(d, 6, 10),
    oreille7: t(d, 6, 13),
    puis7: t(d, 6, 14),
    tournee7: t(d, 6, 17),
    moi7: t(d, 6, 19),
    margot7: t(d, 6, 20),
    finMargot7: f(d, 6, 20),
    buch7: t(d, 6, 21),
    range7: t(d, 6, 24),
    scies7: t(d, 6, 26),
    chene7: t(d, 6, 27),
    maint7: t(d, 6, 32),
    raconte7: t(d, 6, 37),
    et7: t(d, 6, 40),
    voudrais7: t(d, 6, 45),
    toi7: t(d, 6, 50),
    fin: d.fin,
  };
}
export type Ev = ReturnType<typeof ev>;
const memoEv = new WeakMap<DonneesF, Ev & ReturnType<typeof derives>>();
function derives(d: DonneesF, e: Ev) {
  return {
    /** S1 : les arbres se penchent vers le randonneur, il se tait (main sur la bouche), puis ils se redressent */
    tait: e.interdit1 - 0.12,
    /** S3 : le chasseur éternue (pic) */
    atchoum: e.eternue3 + 0.18,
    /** S5 : la croix (premier trait, second trait) */
    croix0: cut(d, 4, 0) + 0.45,
    croix1: e.chene5 + 0.15,
    /** S5 : le bûcheron toque contre le tronc (creux) */
    toc: e.il5 - 0.05,
    /** S6 : Margot arrive au chêne, pose l'oreille */
    arrive6: e.pose6 - 0.15,
    /** S6 : le flash-back (la voix de la grand-mère remonte) ; le STING */
    sting: e.elle6 - 0.12,
    /** S7 : la grand-mère pose l'oreille, se retourne ; « Margot. » */
    arrive7: e.pose7 - 0.2,
    tourne7: e.tournee7 - 0.3,
    /** S7 : la croix effacée au chiffon */
    efface0: e.buch7 + 0.4,
    efface1: e.chene7 + 0.2,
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

// ================================================================== Lieux et lumières
export type Amb = "matin" | "jour" | "soir" | "gris" | "nuit" | "passe" | "aube";
export function ambiance(d: DonneesF, T: number): Amb {
  if (T < cut(d, 3, 0)) return "matin";
  if (T < cut(d, 3, 27)) return "jour";
  if (T < cut(d, 4, 0)) return "soir";
  if (T < cut(d, 5, 0)) return "gris";
  if (T < cut(d, 6, 0)) return passe(d, T) ? "passe" : "nuit";
  return "aube";
}
/** Le flash-back (S6) : la grand-mère, il y a trois ans, à l'automne. */
export function passe(d: DonneesF, T: number): boolean {
  return (T >= cut(d, 5, 11) && T < cut(d, 5, 19)) || (T >= cut(d, 5, 22) && T < cut(d, 5, 27)) || (T >= cut(d, 5, 39) && T < cut(d, 5, 49));
}
/** La croix rouge sur le chêne : tracé 0..1, effacement 0..1. */
export function croix(d: DonneesF, T: number): { k: number; e: number } {
  const e = E(d);
  if (T < cut(d, 4, 0)) return { k: 0, e: 0 };
  if (passe(d, T)) return { k: 0, e: 0 };
  const k = T < e.croix1 ? borne((T - e.croix0) / (e.croix1 - e.croix0)) : 1;
  return { k, e: k01(T, e.efface0, e.efface1) };
}
/** Le chantier (camion, rubans, tronçonneuses) est là en S5–S7 (pas dans le passé). */
export const chantier = (d: DonneesF, T: number) => T >= cut(d, 4, 0) && !passe(d, T);
/** Les rubans de chantier autour du chêne (retirés après « Le chêne est toujours là »). */
export const rubans = (d: DonneesF, T: number) => chantier(d, T) && T < cut(d, 6, 27);
/** Les arbres se penchent vers le randonneur (S1) : 0..1. */
export function penche(d: DonneesF, T: number): number {
  const e = E(d);
  if (T > cut(d, 1, 0)) return 0;
  return mel(0.42, 1, k01(T, 0, e.tait)) * (1 - k01(T, e.arbres1 + 0.4, e.arbres1 + 1.8));
}

// ================================================================== Outils de mouvement
const dirRy = (dx: number, dz: number) => Math.atan2(dx, dz);
export const versP = (a: V3, b: V3) => dirRy(b[0] - a[0], b[2] - a[2]);
type Etape = [number, V3];
function trajet(et: Etape[], T: number, ry0: number): { p: V3; ry: number; s: number; marche: boolean } {
  let s = 0;
  if (T <= et[0][0]) return { p: pose0(et[0][1]), ry: ry0, s: 0, marche: false };
  for (let i = 1; i < et.length; i++) {
    const [ta, a] = et[i - 1];
    const [tb, b] = et[i];
    const L = Math.hypot(b[0] - a[0], b[2] - a[2]);
    if (T <= tb) {
      const k = borne((T - ta) / Math.max(1e-3, tb - ta));
      const ry = L > 0.05 ? dirRy(b[0] - a[0], b[2] - a[2]) : ry0;
      return { p: pose0([mel(a[0], b[0], k), 0, mel(a[2], b[2], k)]), ry, s: s + L * k, marche: L > 0.05 };
    }
    s += L;
  }
  const n = et.length;
  const L = n >= 2 ? Math.hypot(et[n - 1][1][0] - et[n - 2][1][0], et[n - 1][1][2] - et[n - 2][1][2]) : 0;
  return { p: pose0(et[n - 1][1]), ry: L > 0.05 ? dirRy(et[n - 1][1][0] - et[n - 2][1][0], et[n - 1][1][2] - et[n - 2][1][2]) : ry0, s, marche: false };
}
/** Pose les pieds sur le sol (pont, sentiers). */
const pose0 = (p: V3): V3 => [p[0], piedY(p[0], p[2]), p[2]];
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
/** Point sur le sentier (axe) à la cote z, décalé de `dx`. */
const S = (z: number, dx = 0): V3 => [px(z) + dx, 0, z];

// ================================================================== Acteurs
export type Role = "margot" | "mamie" | "bucheron" | "rando" | "villageois" | "juliette" | "chasseur" | "enfant" | "fiance" | "jeuneJuliette";
export type Tient = "valise" | "torche" | "canne" | "bombe" | "scie" | "chiffon" | "ecrin" | "panier";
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
  /** silhouette dorée translucide (voix d'autrefois) : intensité 0..1 */
  fantome?: number;
  /** l'oreille posée sur une écorce : point de contact (monde) et force 0..1 (les ondes) */
  ecoute?: { p: V3; k: number; fort?: boolean };
  /** la lampe torche allumée (S6) */
  allumee?: boolean;
  /** les larmes (brillance sous les yeux) */
  pleure?: boolean;
};
const ac = (id: string, role: Role, p: V3, ry: number, pose: Pose, face: Face, o: Partial<Act> = {}): Act => ({ id, role, p: [p[0], p[1] ?? 0, p[2]], ry, pose, face, ech: ECH, ...o });
/** Point de contact de l'oreille : la tête, décalée vers le tronc (devant le personnage). */
function contact(p: V3, ry: number, pose: Pose, ech: number): V3 {
  const h = centreTete(p, ry, pose, ech);
  return [h[0] + Math.sin(ry) * 0.3 * ech, h[1] - 0.02, h[2] + Math.cos(ry) * 0.3 * ech];
}

// ---------------------------------------------------------------- MARGOT (12 ans, la narratrice)
/** Position finale (S7) : assise au pied du chêne, à droite du tronc, tournée vers le sud. */
export const MARGOT_FIN: V3 = [C[0] + 2.28, 0, C[2] + 0.75];
/** Le banc : la grand-mère assise face au tronc (flash-back) ou face au sud (fin). */
export const MAMIE_BANC: V3 = [BANC[0] + 0.25, 0, BANC[2]];
function margot(d: DonneesF, T: number): Act | null {
  const e = E(d);
  const ech = ECH_MARGOT;
  const o = { ech };
  const ou = parle(d, T, "narratrice");
  if (T < cut(d, 1, 0)) return null;
  // ------------------------------------------------------------ S2 : l'arrivée au hameau, la lisière
  if (T < cut(d, 2, 0)) {
    if (T < cut(d, 1, 6)) {
      const tj = trajet(uniforme([[0.35, 0, 67.5], [0.3, 0, 62.4]], cut(d, 1, 0) - 0.2, cut(d, 1, 6) + 0.3), T, PI);
      let pose = tj.marche ? marche(tj.s * 2.9, 0.7) : debout(T, 1);
      pose = valise(pose, 1);
      pose.tete = [0.5 * Math.sin((T - e.s2) * 1.1), -0.08, 0];
      return ac("margot", "margot", tj.p, tj.ry, pose, F("grand", "haut", "doux", [0.3, 0.2]), { ...o, tient: ["valise"] });
    }
    if (T < cut(d, 1, 10)) {
      const tj = trajet(uniforme([[0.7, 0, 47.4], [0.5, 0, 44.9]], cut(d, 1, 6) - 0.2, cut(d, 1, 10) + 0.2), T, PI);
      let pose = tj.marche ? marche(tj.s * 2.9, 0.6) : debout(T, 1);
      pose = valise(pose, 1);
      pose.tete = [0.7, 0.05, 0];
      return ac("margot", "margot", tj.p, tj.ry, pose, F("grand", "haut", "serre", [0, 0.1]), { ...o, tient: ["valise"] });
    }
    const p: V3 = [-2.4, 0, 39.6];
    const ry = versP(p, ARBRE_LISIERE) + 0.3;
    let pose = debout(T, 1);
    pose.tete = [vers(p, ry, ARBRE_LISIERE, 1.0), -0.05 - 0.2 * k01(T, e.entends2, e.entends2 + 0.6), 0];
    pose = mainCoeur(pose, 0.0);
    const face = T < e.entends2 ? F("grand", "haut", "o", [0, 0.1]) : F("grand", "haut", "o", [0, -0.5]);
    return ac("margot", "margot", p, ry, pose, face, o);
  }
  // ------------------------------------------------------------ S3 : le bouleau, le sapin, le vieux hêtre, Juliette
  if (T < cut(d, 3, 0)) {
    if (T < cut(d, 2, 2)) {
      const tj = trajet(uniforme([S(24.5, -0.2), S(19.8, 0.8), [OREILLE_BOULEAU[0] - 0.6, 0, OREILLE_BOULEAU[2] + 0.3]], cut(d, 2, 0) - 0.3, cut(d, 2, 2) + 0.2), T, PI);
      const pose = tj.marche ? marche(tj.s * 2.9, 0.65) : debout(T, 1);
      pose.tete = [0.5, -0.15, 0];
      return ac("margot", "margot", tj.p, tj.ry, pose, F("normal", "haut", "doux", [0.5, 0.2]), o);
    }
    const ecouteArbre = (pt: V3, ry: number, t0: number, t1: number, face: Face): Act => {
      const k = fen(T, t0, t0 + 0.45, t1 - 0.4, t1);
      const pose = oreille(debout(T, 1), k, T);
      return ac("margot", "margot", pt, ry, pose, face, { ...o, ecoute: { p: contact(pt, ry, pose, ech), k } });
    };
    if (T < cut(d, 2, 9)) return ecouteArbre(OREILLE_BOULEAU, PI / 2, cut(d, 2, 2) - 0.2, cut(d, 2, 9) + 0.6, T < e.atchoum ? F("mi", "haut", "o", [0.4, 0]) : F("grand", "haut", "sourire", [0.6, 0]));
    if (T < cut(d, 2, 17)) return ecouteArbre(OREILLE_SAPIN, -PI / 2, cut(d, 2, 9) - 0.2, cut(d, 2, 17) + 0.6, F("mi", "doux", "sourire", [0.4, 0.1]));
    if (T < cut(d, 2, 21)) {
      const tj = trajet(uniforme([S(-3.5, -0.6), S(-8.5, 0.6), [OREILLE_HETRE[0] - 0.4, 0, OREILLE_HETRE[2] + 0.4], OREILLE_HETRE], cut(d, 2, 17) - 0.2, cut(d, 2, 21) - 0.05), T, PI);
      let pose = tj.marche ? marche(tj.s * 2.9, 0.6) : debout(T, 1);
      pose = leveYeux(pose, 0.7 * (tj.marche ? 1 : 0.6), 0.5);
      return ac("margot", "margot", tj.p, tj.marche ? tj.ry : melA(tj.ry, PI / 2, k01(T, cut(d, 2, 21) - 0.3, cut(d, 2, 21))), pose, F("grand", "haut", "o", [0.3, -0.4]), o);
    }
    if (T < cut(d, 2, 25)) return ecouteArbre(OREILLE_HETRE, PI / 2, cut(d, 2, 21) - 0.3, cut(d, 2, 25) + 0.3, T < e.epouser3 ? F("mi", "haut", "o", [0.5, 0]) : F("grand", "haut", "sourire", [0.5, 0]));
    // elle recule, regarde Juliette âgée venir écouter le hêtre
    const tj = trajet([[cut(d, 2, 25) + 0.1, OREILLE_HETRE], [cut(d, 2, 25) + 1.0, [3.2, 0, -8.6]]], T, PI / 2);
    const j = juliette(d, T);
    let pose = tj.marche ? marche(tj.s * 2.9, 0.5) : debout(T, 1);
    const ry = tj.marche ? tj.ry : melA(tj.ry, versP(tj.p, OREILLE_JULIETTE), k01(T, cut(d, 2, 25) + 1.0, cut(d, 2, 25) + 1.5));
    pose.tete = [j ? vers(tj.p, ry, j.p, 1.1) : 0, 0.05, 0];
    pose = mainCoeur(pose, k01(T, e.ecouter3 - 0.4, e.ecouter3 + 0.3) * 0.8);
    return ac("margot", "margot", tj.p, ry, pose, T < e.juliette3b ? F("grand", "haut", "o", [0.3, 0.1]) : F("doux", "doux", "sourire", [0.3, 0.1]), o);
  }
  // ------------------------------------------------------------ S4 : la maison ; « Vous êtes la nouvelle voisine ? »
  if (T < cut(d, 4, 0)) {
    const mam = BASCULE;
    if (T < cut(d, 3, 22)) {
      const arr: V3 = [1.75, 0, 58.0];
      const tj = trajet(uniforme([[-0.6, 0, 60.0], [0.3, 0, 56.9], [1.5, 0, 56.9], arr], cut(d, 3, 0) - 0.2, e.depuis4 + 0.2), T, PI / 2);
      const ry = tj.marche ? tj.ry : melA(tj.ry, versP(arr, mam), k01(T, e.depuis4, e.depuis4 + 0.5));
      let pose = tj.marche ? marche(tj.s * 2.9, 0.65) : debout(T, 1);
      // « Vous êtes la nouvelle voisine ? » : elle se fige, les mains jointes devant elle
      pose.tete = [0, mel(0.0, 0.18, k01(T, e.vous4, e.vous4 + 0.6)), 0];
      if (!tj.marche) pose = { ...pose, bg: mixM(pose.bg, [-0.5, -0.3, -0.9], k01(T, e.vous4 - 0.2, e.vous4 + 0.3)), bd: mixM(pose.bd, [-0.5, -0.3, -0.9], k01(T, e.vous4 - 0.2, e.vous4 + 0.3)) };
      const face = T < e.bonjour4 ? F("doux", "doux", "sourire", [0, 0]) : T < e.vous4 ? F("normal", "inquiet", "doux", [0, 0]) : F("triste", "triste", "triste", [0, 0.15], T > e.vous4 + 0.5);
      return ac("margot", "margot", tj.p, ry, pose, face, o);
    }
    if (T < cut(d, 3, 27)) {
      // le matin : elle se présente, main tendue (poignée de main)
      const p: V3 = [2.35, 0, 56.75];
      let pose = debout(T, 1);
      const tend = fen(T, e.matin4 + 0.2, e.matin4 + 0.6, e.presente4 + 0.6, e.presente4 + 1.0);
      pose = { ...pose, bd: mixM(pose.bd, [-1.15 + 0.08 * Math.sin(T * 12) * tend, -0.15, -0.25], tend) };
      return ac("margot", "margot", p, PI / 2, pose, F("doux", "haut", "sourire", [0, 0]), o);
    }
    // le soir : elle repart vers le portillon, se retourne
    const tj = trajet(uniforme([[2.35, 0, 57.4], [1.2, 0, 58.6]], cut(d, 3, 27) + 0.1, cut(d, 3, 27) + 1.0), T, -PI / 2);
    let pose = tj.marche ? marche(tj.s * 2.9, 0.5) : debout(T, 1);
    const ry = tj.marche ? tj.ry : melA(tj.ry, versP(tj.p, mam), k01(T, cut(d, 3, 27) + 1.0, cut(d, 3, 27) + 1.6));
    pose.tete = [0, 0.15, 0];
    return ac("margot", "margot", tj.p, ry, pose, F("triste", "triste", "triste", [0, 0.2], T > e.oublie4), o);
  }
  // ------------------------------------------------------------ S5 : la clairière grise, au bord ; « Il est creux. »
  if (T < cut(d, 5, 0)) {
    if (T >= cut(d, 4, 24)) return null;
    const p: V3 = [-1.8, 0, -48.6];
    const ry = versP(p, C) + 0.15;
    let pose = debout(T, 1);
    pose = mainCoeur(pose, k01(T, e.demain5, e.demain5 + 0.4) * 0.8);
    pose.tete = [0, k01(T, e.abat5, e.abat5 + 0.5) * 0.25, 0];
    const face = T < e.croix5 ? F("normal", "inquiet", "doux", [0, 0]) : T < e.demain5 ? F("grand", "inquiet", "o", [0, 0]) : F("triste", "triste", "o", [0, 0.2], T > e.abat5);
    return ac("margot", "margot", p, ry, pose, face, o);
  }
  // ------------------------------------------------------------ S6 : la nuit ; la course ; l'oreille contre le chêne
  if (T < cut(d, 6, 0)) {
    if (passe(d, T)) return null;
    const oT = { ...o, tient: ["torche"] as Tient[], allumee: true };
    if (T < cut(d, 5, 4)) {
      const tj = trajet(uniforme([S(-33.5), S(-41.5, 0.2)], cut(d, 5, 0) - 0.1, cut(d, 5, 4) + 0.1), T, PI);
      let pose = course(tj.s * 2.2);
      pose = lampe(pose, 0.8);
      pose.tete = [0.15 * Math.sin(T * 3), -0.05, 0];
      return ac("margot", "margot", tj.p, tj.ry, pose, F("grand", "inquiet", "ouvert", [0, 0]), oT);
    }
    if (T < cut(d, 5, 6)) {
      const tj = trajet(uniforme([[0.9, 0, -51.6], [1.0, 0, -56.6], [OREILLE_CHENE[0], 0, OREILLE_CHENE[2] + 0.35]], cut(d, 5, 4) - 0.1, e.arrive6), T, PI);
      let pose = tj.marche ? course(tj.s * 2.2) : debout(T, 1);
      pose = lampe(pose, 0.8, 0.3);
      pose.tete = [0, -0.35, 0];
      return ac("margot", "margot", tj.p, tj.marche ? tj.ry : PI, pose, F("grand", "haut", "ouvert", [0, -0.4]), oT);
    }
    const ear = OREILLE_CHENE;
    const ry = PI;
    // l'oreille contre l'écorce, de « posé » jusqu'à « Elle s'appelle Margot »
    let k = k01(T, e.arrive6, e.pose6 + 0.45);
    // « Elle s'appelle Margot » : elle s'écarte d'un coup, la main sur la bouche ; puis y retourne
    const recul = fen(T, e.sting - 0.22, e.sting + 0.03, cut(d, 5, 22) - 0.2, cut(d, 5, 22) + 0.3);
    // « Sa voix, il y a trois ans » : elle se laisse glisser au pied du tronc
    const assise = k01(T, cut(d, 5, 32) + 0.1, cut(d, 5, 32) + 1.0);
    k *= 1 - Math.max(recul, assise);
    let pose = oreille(debout(T, 1), k, T);
    if (recul > 0) {
      pose = mixP(pose, { ...debout(T, 1), torse: -0.1, tete: [-0.6, -0.15, 0] }, recul);
      pose = { ...pose, bg: mixM(pose.bg, G.bouche(), recul * 0.9) };
    }
    let p: V3 = [ear[0], 0, ear[2] + 0.28 * recul];
    let ryA = ry;
    if (assise > 0) {
      // le dos contre le tronc, face à la clairière ; « Pour que quelqu'un s'en souvienne » : la main gauche remonte sur l'écorce
      const assisP = parTerre(T, 0.32, 0.4);
      assisP.tete = [0.1, -0.12, 0];
      assisP.bg = mixM(assisP.bg, [0.5, 0.5, -0.6], k01(T, e.pour6 - 0.2, e.pour6 + 0.5));
      pose = mixP(pose, assisP, assise);
      p = [mel(ear[0], ear[0] + 0.1, assise), 0, mel(ear[2], ear[2] + 0.28, assise)];
      ryA = melA(ry, 0, assise);
    }
    let face: Face;
    if (T < e.chene6) face = F("ferme", "doux", "droite", [0, 0]);
    else if (T < e.sting - 0.22) face = F("mi", "haut", "o", [0.5, 0]);
    else if (T < cut(d, 5, 27)) face = F("grand", "haut", "o", [0.2, 0], T > e.margot6 + 0.3);
    else if (T < cut(d, 5, 27) + 0.9) face = F("grand", "triste", "o", [0.2, 0], true);
    else if (T < cut(d, 5, 32)) face = F("plisse", "triste", "sourire", [0.3, 0], true);
    else face = F("triste", "triste", "doux", [0.2, 0.3], true);
    const tient: Tient[] = ["torche"];
    return ac("margot", "margot", p, ryA, pose, face, { ...o, tient, allumee: true, pleure: T > e.margot6, ecoute: k > 0.05 ? { p: contact(p, ryA, pose, ech), k, fort: true } : undefined });
  }
  // ------------------------------------------------------------ S7 : l'aube ; elle emmène sa grand-mère ; « Margot. »
  const mam = mamie(d, T);
  if (T < e.arrive7 + 0.2) {
    // côté droit de sa grand-mère, la main dans la main
    if (!mam) return null;
    // à la GAUCHE de sa grand-mère (qui tient sa canne de la main droite)
    const dx = Math.cos(mam.ry) * 0.95;
    const dz = -Math.sin(mam.ry) * 0.95;
    let pose = mam.v === 1 ? marche((T - cut(d, 6, 0)) * 4.6, 0.55) : debout(T, 1);
    pose = tientD(pose, 1);
    pose.tete = [-0.5, 0.1, 0];
    return ac("margot", "margot", [mam.p[0] + dx, 0, mam.p[2] + dz], mam.ry, pose, F("doux", "inquiet", "doux", [-0.4, 0.2]), o);
  }
  const pAtt: V3 = [OREILLE_CHENE[0] + 1.35, 0, OREILLE_CHENE[2] + 1.18];
  if (T < cut(d, 6, 32)) {
    const ry = versP(pAtt, OREILLE_CHENE);
    let pose = debout(T, 1);
    pose.tete = [0, 0.1, 0];
    // « Margot. » : elle sursaute, les mains sur la bouche, puis elles s'enlacent
    const choc = k01(T, e.margot7 + 0.15, e.margot7 + 0.5);
    pose = { ...pose, bg: mixM(pose.bg, G.bouche(), choc * (1 - k01(T, e.buch7, e.buch7 + 0.5))), bd: mixM(pose.bd, G.bouche(), choc * (1 - k01(T, e.buch7, e.buch7 + 0.5))) };
    const enlace = k01(T, e.buch7, e.buch7 + 0.6);
    pose = { ...pose, bg: mixM(pose.bg, [-1.35, 0.5, -1.2], enlace), bd: mixM(pose.bd, [-1.35, 0.5, -1.2], enlace) };
    const p: V3 = [mel(pAtt[0], pAtt[0] - 0.55, enlace), 0, mel(pAtt[2], pAtt[2] - 0.2, enlace)];
    let face: Face;
    if (T < e.tourne7) face = F("normal", "inquiet", "serre", [-0.2, 0]);
    else if (T < e.margot7) face = F("grand", "haut", "serre", [0, 0]);
    else face = F("plisse", "triste", "sourire", [0, 0], true);
    return ac("margot", "margot", p, ry, pose, face, { ...o, pleure: T > e.margot7 });
  }
  // la fin : assise au pied du chêne, la main droite sur l'écorce, elle lui raconte
  const pose = parTerreMain(T, 1, "d");
  pose.tete = [-0.55 + 0.15 * Math.sin(T * 0.8), 0.05, 0];
  const face = ou > 0 ? F("doux", "doux", "ouvert", [-0.4, 0]) : F("doux", "doux", "sourire", [-0.3, 0]);
  return ac("margot", "margot", MARGOT_FIN, 0, pose, face, { ...o, ouv: ou * 0.6 });
}

// ---------------------------------------------------------------- LA GRAND-MÈRE
function mamie(d: DonneesF, T: number): Act | null {
  const e = E(d);
  const ech = ECH_MAMIE;
  const ouv = parle(d, T, "grandmere");
  const o = { ech, ouv, tient: ["canne"] as Tient[] };
  // ------------------------------------------------------------ S2 (au loin) et S4 : la chaise à bascule, la porte
  if (T >= cut(d, 1, 0) && T < cut(d, 1, 6)) {
    const b = bascule(T);
    return ac("mamie", "mamie", BASCULE, -PI / 2 - 0.4, b.pose, F("mi", "plat", "doux", [0, 0]), { ...o, rx: b.rx, tient: [] });
  }
  if (T >= cut(d, 3, 0) && T < cut(d, 4, 0)) {
    const m = margot(d, T);
    if (T < cut(d, 3, 22) || T >= cut(d, 3, 27)) {
      const b = bascule(T, T < e.bonjour4 || T > cut(d, 3, 27) ? 1 : 0.3);
      const ry = -PI / 2 - 0.25;
      b.pose.tete = [m && T > e.depuis4 - 0.3 ? vers(BASCULE, ry, m.p, 1.0) : 0.4 * Math.sin(T * 0.3), 0.05, 0];
      // « Bonjour, mademoiselle. » : la main qui salue poliment
      b.pose = { ...b.pose, bd: mixM(b.pose.bd, [-1.6, -0.2, -0.6], fen(T, e.bonjour4 - 0.2, e.bonjour4 + 0.2, e.vous4 - 0.1, e.vous4 + 0.3)) };
      let face: Face;
      if (T >= cut(d, 3, 27)) face = F("mi", "plat", "doux", [-0.4, 0]);
      else if (ouv > 0) face = F("normal", "plat", T < e.vous4 ? "ouvert" : "o", [0, 0]);
      else face = T < e.depuis4 ? F("mi", "doux", "doux", [0, 0]) : F("normal", "plat", "doux", [0, 0]);
      return ac("mamie", "mamie", BASCULE, ry, b.pose, face, { ...o, rx: b.rx, tient: [] });
    }
    // le matin, à la porte : poignée de main polie
    const p: V3 = [3.65, 0, 56.75];
    let pose = canne(debout(T, 2), 1);
    const tend = fen(T, e.matin4 + 0.35, e.matin4 + 0.75, e.presente4 + 0.6, e.presente4 + 1.0);
    pose = { ...pose, bg: mixM(pose.bg, [-1.1 + 0.08 * Math.sin(T * 12) * tend, 0.15, -0.25], tend) };
    return ac("mamie", "mamie", p, -PI / 2, pose, F("normal", "plat", "sourire", [0, 0]), o);
  }
  // ------------------------------------------------------------ S5 : à la fenêtre qui donne sur la forêt, elle pleure
  if (T >= cut(d, 4, 24) && T < cut(d, 5, 0)) {
    const pose = pleureFenetre(debout(T, 2), k01(T, e.pleurer5 - 0.8, e.pleurer5), T);
    pose.tete = [0, (pose.tete?.[1] ?? 0) - 0.12, 0];
    return ac("mamie", "mamie", MAMIE_FENETRE, PI, pose, F("triste", "triste", "triste", [0, 0.3], true), { ...o, tient: [], pleure: true });
  }
  // ------------------------------------------------------------ S6 : le passé (il y a trois ans, l'automne)
  if (T >= cut(d, 5, 0) && T < cut(d, 6, 0)) {
    if (!passe(d, T)) return null;
    if (T >= cut(d, 5, 39)) {
      // « Chaque semaine » : elle vient par le sentier, avec sa canne
      const tj = trajet(uniforme([S(-37.5, 0.3), S(-45.5, 0.1)], cut(d, 5, 39) - 0.2, cut(d, 5, 49) + 0.5), T, PI);
      let pose = marche(tj.s * 3.2, 0.45);
      pose = canne(pose, 1);
      pose.torse = 0.12;
      pose.tete = [0.3 * Math.sin(T * 0.7), -0.05, 0];
      return ac("mamie", "mamie", tj.p, tj.ry, pose, F("doux", "doux", "sourire", [0.2, 0]), o);
    }
    // sur le banc, face au chêne, la main sur l'écorce, elle lui parle
    let pose = assis(T, H_BANC, 1.2);
    pose.torse = 0.36;
    pose.bd = [-1.95 + 0.04 * Math.sin(T * 0.9), -0.1, -0.35];
    pose.bg = [-0.5, 0.06, -0.95];
    pose.tete = [-0.95, -0.12, 0]; // le visage tourné vers l'est (vers la caméra de s6p7)
    const face = ouv > 0 ? F("doux", "triste", "ouvert", [0, -0.2]) : F("doux", "doux", "doux", [0, -0.2]);
    return ac("mamie", "mamie", MAMIE_BANC, PI, pose, face, { ...o, tient: [], ecoute: { p: [MAMIE_BANC[0] + 0.15, 1.85, MAMIE_BANC[2] - 1.05], k: 0.55 } });
  }
  // ------------------------------------------------------------ S7 : l'aube ; Margot l'emmène ; l'oreille ; « Margot. »
  if (T >= cut(d, 6, 0)) {
    if (T < e.arrive7 + 0.2) {
      const t0 = cut(d, 6, 0) - 0.3;
      const tA = cut(d, 6, 5) - 0.06;
      const tj = T < tA ? trajet(uniforme([S(-45.2, -0.2), S(-50.6, -0.3)], t0, tA + 0.4), T, PI) : trajet(uniforme([[0.4, 0, -53.2], [0.8, 0, -57.4], OREILLE_CHENE], tA - 0.1, e.arrive7), T, PI);
      let pose = tj.marche ? marche(tj.s * 3.2, 0.45) : debout(T, 2);
      pose = canne(pose, 1);
      pose = tientG(pose, 1);
      pose.torse = 0.1;
      pose.tete = [0, 0.05, 0];
      const a = ac("mamie", "mamie", tj.p, tj.ry, pose, F("normal", "plat", "doux", [0, 0]), { ...o, v: tj.marche ? 1 : 0 });
      return a;
    }
    const tourne = k01(T, e.tourne7, e.margot7 - 0.15);
    let k = k01(T, e.arrive7, e.pose7 + 0.5) * (1 - tourne);
    let pose = oreille(debout(T, 2), k, T);
    const ryM = versP(OREILLE_CHENE, [OREILLE_CHENE[0] + 1.35, 0, OREILLE_CHENE[2] + 1.18]);
    const ry = melA(PI, ryM, tourne);
    pose.tete = [mel(pose.tete?.[0] ?? 0, 0, tourne), mel(pose.tete?.[1] ?? 0, 0.05, tourne), mel(pose.tete?.[2] ?? 0, 0, tourne)];
    // « Margot. » : sa main se lève vers la joue de Margot ; puis elles s'enlacent
    const main = fen(T, e.margot7 - 0.1, e.margot7 + 0.4, e.buch7, e.buch7 + 0.4);
    pose = { ...pose, bg: mixM(pose.bg, [-1.75, -0.25, -0.65], main) };
    const enlace = k01(T, e.buch7, e.buch7 + 0.6) * (T < cut(d, 6, 32) ? 1 : 0);
    pose = { ...pose, bg: mixM(pose.bg, [-1.35, 0.5, -1.2], enlace), bd: mixM(pose.bd, [-1.35, 0.5, -1.2], enlace) };
    if (T >= cut(d, 6, 32)) {
      // la fin : assise sur le banc, face au sud, elle sourit en écoutant Margot
      const p = assis(T, H_BANC, 1.5);
      p.tete = [vers(MAMIE_BANC, 0, MARGOT_FIN, 1.0) * 0.8, 0.12, 0];
      p.bg = [-0.55, 0.06, -0.9];
      p.bd = [-0.35, 0.1, -0.4];
      return ac("mamie", "mamie", [MAMIE_BANC[0], 0, MAMIE_BANC[2] - 0.05], 0, p, F("plisse", "doux", "sourire", [0.5, 0]), { ...o, tient: ["canne"] });
    }
    let face: Face;
    if (T < e.oreille7) face = F("normal", "plat", "doux", [0, 0]);
    else if (T < e.tourne7) face = F("ferme", "doux", "droite", [0, 0]);
    else if (T < e.margot7 - 0.05) face = F("grand", "haut", "o", [0, 0], true);
    else if (ouv > 0) face = F("doux", "triste", "ouvert", [0, 0], true);
    else face = F("plisse", "triste", "sourire", [0, 0], true);
    void k;
    k = k01(T, e.arrive7, e.pose7 + 0.5) * (1 - tourne);
    const pp: V3 = [OREILLE_CHENE[0] + 0.25 * enlace, 0, OREILLE_CHENE[2] + 0.2 * tourne];
    return ac("mamie", "mamie", pp, ry, pose, face, { ...o, tient: [], pleure: T > e.tourne7, ecoute: k > 0.05 ? { p: contact(OREILLE_CHENE, PI, oreille(debout(T, 2), 1, T), ech), k, fort: true } : undefined });
  }
  return null;
}

// ---------------------------------------------------------------- LES BÛCHERONS (le chef parle ; deux collègues)
function bucherons(d: DonneesF, T: number): Act[] {
  const e = E(d);
  const out: Act[] = [];
  if (T < cut(d, 4, 0) || passe(d, T)) return out;
  const ouv = parle(d, T, "bucheron");
  // S5 (la clairière grise) : la croix, le coup de poing sur le tronc, « Demain, on l'abat »
  if (T < cut(d, 4, 24)) {
    const p: V3 = [C[0] + 1.25, 0, C[2] + 2.95];
    let pose = debout(T, 4);
    const trace = k01(T, e.croix0, e.croix1);
    const peint = fen(T, e.croix0 - 0.35, e.croix0, e.croix1, e.croix1 + 0.4);
    // deux traits : en diagonale (haut-gauche → bas-droite, puis haut-droite → bas-gauche)
    const u = trace < 0.5 ? trace * 2 : trace * 2 - 1;
    const h = trace < 0.5 ? mel(0.55, -0.15, u) : mel(0.55, -0.15, u);
    const lat = trace < 0.5 ? mel(-0.55, 0.35, u) : mel(0.35, -0.55, u);
    pose = bombe(pose, peint, h, lat);
    const toc = fen(T, e.toc - 0.25, e.toc, e.creux5 + 0.25, e.creux5 + 0.5);
    pose = toque(pose, toc, (T - e.toc) * 14);
    // « Demain, on l'abat » : il se tourne vers Margot (au bord de la clairière) et montre l'arbre du pouce
    const tourne = k01(T, e.demain5 - 0.4, e.demain5);
    const m: V3 = [-1.8, 0, -48.6];
    const ry = melA(PI, versP(p, m), tourne);
    pose = { ...pose, bg: mixM(pose.bg, [-0.9, 0.9, -1.6], fen(T, e.demain5, e.demain5 + 0.3, e.abat5 + 0.4, e.abat5 + 0.8)) };
    pose.tete = [0, tourne > 0.5 ? 0 : -0.25 * peint, 0];
    const face = ouv > 0 ? F("normal", "fronce", "ouvert", [0, 0]) : F("normal", "plat", "droite", [0, 0]);
    out.push(ac("chef", "bucheron", p, ry, pose, face, { ouv, v: 0, tient: peint > 0.05 ? ["bombe"] : [] }));
    // le collègue au gilet jaune déroule le ruban ; celui à la veste verte pose les tronçonneuses sur la souche
    {
      const q: V3 = [-4.6, 0, -57.2];
      let pz = debout(T, 5);
      pz = { ...pz, bg: mixM(pz.bg, [-1.2, 0.2, -0.5], 1), bd: mixM(pz.bd, [-1.0, -0.2, -0.6], 1) };
      pz.tete = [0.3 * Math.sin(T * 0.6), 0.1, 0];
      out.push(ac("jaune", "bucheron", q, versP(q, C) - 0.6, pz, F("normal", "plat", "droite", [0, 0.1]), { v: 2 }));
      const r: V3 = [SOUCHE[0] - 0.9, 0, SOUCHE[2] + 0.6];
      let pr = debout(T, 6);
      pr = scie(pr, 1);
      pr.torse = 0.25;
      pr.tete = [0, 0.35, 0];
      out.push(ac("vert", "bucheron", r, versP(r, SOUCHE) + 0.3, pr, F("normal", "plat", "droite", [0, 0.2]), { v: 1 }));
    }
    return out;
  }
  if (T < cut(d, 6, 0)) return out;
  // S7 (l'aube) : les tronçonneuses à la main ; « Margot. » ; ils les rangent ; le chef efface la croix
  {
    const p0: V3 = [C[0] - 2.9, 0, C[2] + 4.2];
    const pC: V3 = [C[0] + 0.15, 0, C[2] + 2.55];
    const range = k01(T, e.range7 - 0.3, e.range7 + 0.2);
    const tj = T < e.efface1 + 0.5 ? trajet(uniforme([p0, [C[0] - 1.2, 0, C[2] + 3.7], pC], e.buch7 + 0.05, e.efface0 + 0.2), T, PI) : trajet(uniforme([pC, [C[0] + 4.5, 0, C[2] + 6.5], [CAMION[0] - 2.2, 0, CAMION[2] + 3.4]], e.efface1 + 0.5, e.efface1 + 4.5), T, PI);
    let pose = tj.marche ? marche(tj.s * 2.6, 0.6) : debout(T, 4);
    pose = scie(pose, 1 - k01(T, e.buch7 - 0.3, e.buch7));
    pose = frotte(pose, k01(T, e.efface0, e.efface0 + 0.3) * (1 - k01(T, e.efface1, e.efface1 + 0.4)), T);
    const ry = tj.marche ? tj.ry : T > e.efface0 - 0.2 ? PI : versP(p0, OREILLE_CHENE);
    pose.tete = [0, T > e.efface0 ? -0.25 : 0.05, 0];
    const face = T > e.margot7 ? F("doux", "doux", "sourire", [0, 0]) : F("normal", "plat", "droite", [0, 0]);
    out.push(ac("chef", "bucheron", tj.p, ry, pose, face, { v: 0, tient: T < e.buch7 ? ["scie"] : T > e.efface0 - 0.1 && T < e.efface1 + 0.4 ? ["chiffon"] : [] }));
    void range;
  }
  for (let i = 0; i < 2; i++) {
    const p0: V3 = i ? [C[0] + 5.4, 0, C[2] + 6.5] : [C[0] - 5.2, 0, C[2] + 7.4];
    const pT: V3 = [CAMION[0] - 3.0 + i * 1.2, 0, CAMION[2] + 2.0];
    const tA = e.buch7 + 0.2 + 0.3 * i;
    const tj = trajet(uniforme([p0, pT], tA, tA + 2.6), T, 0);
    let pose = tj.marche ? marche(tj.s * 2.6, 0.7) : debout(T, 5 + i);
    pose = scie(pose, T < tA + 2.6 ? 1 : 0);
    const ry = tj.marche ? tj.ry : T < tA ? versP(p0, OREILLE_CHENE) : versP(pT, CAMION);
    pose.tete = [0, 0.05, 0];
    const face = T > e.margot7 + 0.3 ? F("doux", "doux", "sourire", [0, 0]) : F("normal", "plat", "droite", [0, 0]);
    out.push(ac(i ? "jaune" : "vert", "bucheron", tj.p, ry, pose, face, { v: i ? 2 : 1, tient: T < tA + 2.6 ? ["scie"] : [] }));
  }
  return out;
}

// ---------------------------------------------------------------- LE RANDONNEUR (S1)
function rando(d: DonneesF, T: number): Act | null {
  const e = E(d);
  if (T >= cut(d, 1, 0)) return null;
  const ry = 0.15;
  let pose = debout(T, 7);
  const cri = 1 - k01(T, e.tait - 0.15, e.tait + 0.1);
  pose = crie(pose, cri);
  const tait = k01(T, e.tait, e.tait + 0.25);
  pose = mainBouche(pose, tait);
  pose = leveYeux(pose, k01(T, e.tait + 0.2, e.tait + 0.7) * 0.9, 0.4 * Math.sin(T * 1.3));
  // puis il repart sur la pointe des pieds, vers la forêt
  const tj = trajet(uniforme([RANDO, [RANDO[0] - 0.3, 0, RANDO[2] - 3.2]], e.arbres1 + 0.6, e.arbres1 + 3.6), T, ry);
  if (tj.marche) {
    pose = mainBouche(marche(tj.s * 3.6, 0.4), 1);
    pose.y = (pose.y ?? 0) + 0.04;
  }
  const face = cri > 0.5 ? F("grand", "haut", "cri", [0, 0]) : F("grand", "haut", "serre", [0.2, -0.5]);
  const sur = sursaut(T, e.tait, 12, 0.18);
  pose.y = (pose.y ?? 0) + 0.05 * Math.max(0, sur);
  return ac("rando", "rando", tj.p, tj.marche ? tj.ry : ry, pose, face, { v: 0 });
}

// ---------------------------------------------------------------- LES VILLAGEOIS (S2) et JULIETTE ÂGÉE (S3)
function villageois(d: DonneesF, T: number): Act[] {
  const e = E(d);
  const out: Act[] = [];
  if (T < cut(d, 1, 0) || T >= cut(d, 2, 0)) return out;
  const a: V3 = [-2.7, 0, 43.4];
  const b: V3 = [-1.55, 0, 44.3];
  let pa = chuchote(debout(T, 8), 1, 1);
  pa.tete = [0.55, 0.1, 0.1];
  let pb = ecoute(debout(T, 9), 1, -1);
  pb = { ...pb, bg: mixM(pb.bg, [-0.6, 0.2, -0.8], 1) };
  out.push(ac("v1", "villageois", a, versP(a, b) - 0.5, pa, F("mi", "haut", "o", [0.4, 0]), { v: 0 }));
  out.push(ac("v2", "villageois", b, versP(b, a) + 0.5, pb, F("grand", "haut", "o", [-0.4, 0]), { v: 1, tient: ["panier"] }));
  // la villageoise qui pose l'oreille contre l'écorce (à partir de « Si tu poses l'oreille »)
  const k = k01(T, e.si2 - 0.3, e.si2 + 0.4);
  const p = k < 0.01 ? ([OREILLE_LISIERE[0] + 1.2, 0, OREILLE_LISIERE[2] + 1.4] as V3) : OREILLE_LISIERE;
  const tj = trajet([[e.si2 - 0.7, [OREILLE_LISIERE[0] + 1.2, 0, OREILLE_LISIERE[2] + 1.4]], [e.si2 - 0.1, OREILLE_LISIERE]], T, -PI / 2);
  const pose = oreille(tj.marche ? marche(tj.s * 2.9, 0.5) : debout(T, 10), k, T);
  void p;
  out.push(ac("v3", "villageois", tj.p, tj.marche ? tj.ry : -PI / 2, pose, F("ferme", "doux", "sourire", [0, 0]), { v: 2, ecoute: k > 0.05 ? { p: contact(OREILLE_LISIERE, -PI / 2, pose, 1), k } : undefined }));
  return out;
}
function juliette(d: DonneesF, T: number): Act | null {
  const e = E(d);
  if (T < cut(d, 2, 25) || T >= cut(d, 3, 0)) return null;
  const tA = e.juliette3b + 0.05;
  const tj = trajet(uniforme([S(-5.5, -0.4), S(-8.8, 0.9), [OREILLE_JULIETTE[0] - 0.4, 0, OREILLE_JULIETTE[2] + 0.6], OREILLE_JULIETTE], cut(d, 2, 25) - 0.8, tA), T, PI);
  const k = k01(T, tA, tA + 0.55);
  let pose = tj.marche ? marche(tj.s * 3.2, 0.45) : debout(T, 11);
  pose = canne(pose, 1);
  pose = oreille(pose, k, T);
  const ry = tj.marche ? tj.ry : melA(tj.ry, PI, k01(T, tA - 0.2, tA + 0.2));
  const face = k > 0.5 ? F("ferme", "doux", "sourire", [0, 0], T > e.ecouter3) : F("doux", "doux", "doux", [0, 0.2]);
  return ac("juliette", "juliette", tj.p, ry, pose, face, { ech: 0.96, tient: k > 0.5 ? [] : ["canne"], ecoute: k > 0.05 ? { p: contact(OREILLE_JULIETTE, PI, pose, 0.96), k } : undefined });
}

// ---------------------------------------------------------------- LES VOIX D'AUTREFOIS (S3) : silhouettes dorées
function fantomes(d: DonneesF, T: number): Act[] {
  const e = E(d);
  const out: Act[] = [];
  if (T < cut(d, 2, 2) || T >= cut(d, 2, 25) + 0.6) return out;
  // le chasseur qui éternue (près du bouleau)
  {
    const g = fen(T, e.bouleau3 + 0.2, e.bouleau3 + 0.8, cut(d, 2, 9) - 0.2, cut(d, 2, 9) + 0.3);
    if (g > 0.01) {
      const p: V3 = [BOULEAU[0] + 1.1, 0, BOULEAU[2] + 1.6];
      const u = T < e.atchoum ? Math.max(0, (T - (e.atchoum - 0.9)) / 0.9) : 1 + (T - e.atchoum);
      const pose = eternue(debout(T, 12), u);
      out.push(ac("chasseur", "chasseur", p, -2.3, pose, F("ferme", "haut", "o", [0, 0]), { fantome: g }));
    }
  }
  // l'enfant qui compte, le front contre le sapin
  {
    const g = fen(T, e.sapin3 + 0.2, e.sapin3 + 0.8, cut(d, 2, 17) - 0.2, cut(d, 2, 17) + 0.3);
    if (g > 0.01) {
      const p: V3 = [SAPIN[0] - 0.62, 0, SAPIN[2] + 0.1];
      const pose = compte(debout(T, 13), 1, T);
      pose.y = (pose.y ?? 0) + 0.02 * Math.abs(Math.sin(T * 3.3));
      out.push(ac("enfant", "enfant", p, PI / 2, pose, F("ferme", "doux", "ouvert", [0, 0]), { ech: ECH_ENFANT, fantome: g }));
    }
  }
  // la demande en mariage (près du hêtre)
  {
    const g = fen(T, e.juliette3 - 0.35, e.juliette3 + 0.2, cut(d, 2, 25) + 0.1, cut(d, 2, 25) + 0.6);
    if (g > 0.01) {
      const pf: V3 = [HETRE[0] - 0.45, 0, HETRE[2] + 2.35];
      const pj: V3 = [HETRE[0] + 1.05, 0, HETRE[2] + 2.45];
      out.push(ac("fiance", "fiance", pf, versP(pf, pj), demande(T, k01(T, e.juliette3, e.juliette3 + 0.5)), F("grand", "haut", "sourire", [0, 0]), { fantome: g, tient: ["ecrin"] }));
      let pj_ = debout(T, 14);
      pj_ = mainCoeur({ ...pj_, bg: mixM(pj_.bg, G.bouche(), k01(T, e.epouser3, e.epouser3 + 0.4)) }, k01(T, e.epouser3, e.epouser3 + 0.4));
      out.push(ac("jeuneJuliette", "jeuneJuliette", pj, versP(pj, pf), pj_, F("grand", "haut", "o", [0, 0]), { fantome: g, ech: 0.95 }));
    }
  }
  return out;
}

/** Tous les personnages présents à l'instant T. */
export function acteurs(d: DonneesF, T: number): Act[] {
  const out: Act[] = [];
  for (const a of [margot(d, T), mamie(d, T), rando(d, T), juliette(d, T)]) if (a) out.push(a);
  out.push(...bucherons(d, T), ...villageois(d, T), ...fantomes(d, T));
  return out;
}
export function acteur(d: DonneesF, T: number, id: string): Act | undefined {
  if (id === "margot") return margot(d, T) ?? undefined;
  if (id === "mamie") return mamie(d, T) ?? undefined;
  if (id === "rando") return rando(d, T) ?? undefined;
  if (id === "juliette") return juliette(d, T) ?? undefined;
  return acteurs(d, T).find((a) => a.id === id);
}
/** La tête d'un acteur (monde). */
export function tete(a: Act): V3 {
  return centreTete(a.p, a.ry, a.pose, a.ech ?? 1, a.rx ?? 0);
}

// ================================================================== Petits objets qui changent
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
/** La valise de Margot, la lampe posée par terre (S6, quand elle s'assoit). */
export function lampeSol(d: DonneesF, T: number): { p: V3; dir: V3 } | null {
  if (T < cut(d, 5, 32) + 0.6 || T >= cut(d, 6, 0) || passe(d, T)) return null;
  return { p: [OREILLE_CHENE[0] + 1.25, 0.12, OREILLE_CHENE[2] + 1.05], dir: [-0.42, 0.5, -0.76] };
}
/** Lucioles (nuit) : positions et éclat. */
export function lucioles(d: DonneesF, T: number): Array<{ p: V3; a: number }> {
  if (ambiance(d, T) !== "nuit") return [];
  const out: Array<{ p: V3; a: number }> = [];
  for (let i = 0; i < 70; i++) {
    // la moitié dans la clairière, l'autre le long du sentier
    let c: V3;
    if (i < 40) {
      const ang = rnd(i * 3) * 2 * PI;
      const r = 2.6 + 12 * rnd(i * 5);
      c = [C[0] + Math.cos(ang) * r, 0.6 + 2.6 * rnd(i * 7), C[2] + Math.sin(ang) * r];
    } else {
      const z = -30 - 20 * rnd(i * 11);
      c = [px(z) + (rnd(i * 13) - 0.5) * 9, 0.5 + 2.4 * rnd(i * 17), z];
    }
    const w = 0.4 + 0.6 * rnd(i * 19);
    const p: V3 = [c[0] + 0.7 * Math.sin(T * 0.5 * w + i), c[1] + 0.35 * Math.sin(T * 0.8 * w + i * 2), c[2] + 0.7 * Math.cos(T * 0.43 * w + i * 3)];
    const a = Math.max(0, Math.sin(T * (1.3 + w) + i * 1.7)) ** 2;
    out.push({ p, a });
  }
  return out;
}
void ECH_ENFANT;
void lisse;
void FENETRE_N;
void HETRE;
void sursaut;
void SAPIN;

/**
 * « Dans cette piscine, le couloir 6 » (piscine) — l'histoire, image par image. Fichier PUR (aucun DOM, aucun tsx : chargé par node pour les sons).
 * TOUT est calé sur les mots de la voix : `t(d, s, k)` = début RÉEL (piste audio) du mot k de la scène s, `cut(d, s, k)` = instant de la coupe du
 * plan qui démarre sur ce mot (minutage − 0,06 s). Aucun temps absolu écrit en dur.
 *
 * Lieux : la HALLE la nuit (S1 : seul le couloir 6 brille), la HALLE le soir (S2 : pleine de nageurs, puis les rangées de lampes s'éteignent une à
 * une, sauf le couloir 6), le HALL d'entrée (S3 : la vitrine, Papi Jo sur le banc), la RUE (S3 fin, S7 : Papi Jo part à 20 h ; la ville lui
 * laisse la porte), les VESTIAIRES (S4), la HALLE la nuit (S4 fin → S9 ; sous l'eau quand la caméra plonge), le CHANTIER doré (S7 : le bassin
 * vide, deux ouvriers posent les carreaux du prénom, Papi Jo jeune tient le bébé).
 * Ce n'est PAS un fantôme : le chronomètre se lance par un CAPTEUR de mouvement (voyant qui passe au vert au « bip »).
 */
import type { Minutage, RecitBlocs } from "../../decoupage";
import type { DonneesConte } from "../lib";
import { F, type Face } from "../projection/toile";
import { BANC_HALL, BASSIN, CASIER, EAU_Y, ECH, ECH_INES, ECH_PAPI, FOND_Y, PANNEAU, PORTE_HALL, PORTE_VEST, REVERBERES, RUE, VITRINE, X6, Z_PLOTS, carreaux, xCouloir, zLettre, type V3 } from "./monde";
import { PI, accroupi, aGenoux, alea, assis, berceau, borne, brasse, crawl, croise, debout, fen, glisse, k01, leveYeux, lisse, mainsBouche, marche, mel, montre, mixM, prePlongeon, pousse, sacEpaule, salue, siffle, surplace, torche, torcheHaute, vol, type Pose } from "./poses";

export type DonneesP = DonneesConte & {
  /** retard de la piste audio sur le minutage (s) */
  dec: number;
  /** [début réel, fin réelle] de chaque mot, par scène */
  mw: Array<Array<[number, number]>>;
  /** répliques : qui parle, et les mots (temps réels) */
  rep: Array<{ qui: string; mots: Array<[number, number]> }>;
};
export const C_ = (c: { data: unknown }) => c.data as DonneesP;
export function completer(base: DonneesConte, r: RecitBlocs, m: Minutage): DonneesP {
  const dec = -((r as unknown as { decalage_mots?: number }).decalage_mots ?? 0);
  const mw: DonneesP["mw"] = m.scenes.map(() => []);
  for (const w of m.mots) (mw[w.scene] ??= []).push([w.debut + dec, w.fin + dec]);
  const reps = ((m as unknown as { repliques?: Array<{ qui: string; mot0: number; mot1: number }> }).repliques ?? []).map((q) => ({
    qui: q.qui,
    mots: m.mots.slice(q.mot0, q.mot1 + 1).map((w) => [w.debut + dec, w.fin + dec] as [number, number]),
  }));
  return { ...base, dec, mw, rep: reps };
}
/** Début réel du mot k de la scène s. */
export const t = (d: DonneesP, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[0] ?? 0;
export const f = (d: DonneesP, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[1] ?? 0;
/** Instant de la coupe d'un plan qui démarre sur le mot [s, k]. */
export const cut = (d: DonneesP, s: number, k: number) => t(d, s, k) - d.dec - 0.06;

/** Ouverture de la bouche (0..1) de `qui` à l'instant T (il parle). */
export function parle(d: DonneesP, T: number, qui: string): number {
  for (const r of d.rep) {
    if (r.qui !== qui) continue;
    for (const [a, b] of r.mots) if (T >= a - 0.03 && T <= b + 0.02) return Math.round((0.35 + 0.45 * Math.abs(Math.sin((T - a) * 17))) * 10) / 10;
  }
  return 0;
}

// ================================================================== Instants clés (tous des mots)
export function ev(d: DonneesP) {
  return {
    fermeture1: t(d, 0, 13),
    meme1: t(d, 0, 16),
    s2: t(d, 1, 0),
    vingt2: t(d, 1, 1),
    eteint2: t(d, 1, 4),
    sauf2: t(d, 1, 5),
    ses2: t(d, 1, 10),
    nuit2: t(d, 1, 16),
    couloir2: t(d, 1, 17),
    ferme2: t(d, 1, 19),
    tout2: t(d, 1, 21),
    dehors2: t(d, 1, 24),
    s3: t(d, 2, 0),
    etait3: t(d, 2, 4),
    maintenant3: t(d, 2, 8),
    prenom3: t(d, 2, 14),
    bonjour3: t(d, 2, 15),
    mademoiselle3: t(d, 2, 16),
    mais3: t(d, 2, 17),
    il3: t(d, 2, 23),
    bonnet3: t(d, 2, 28),
    s4: t(d, 3, 0),
    cachee4: t(d, 3, 6),
    quand4: t(d, 3, 10),
    eteint4: t(d, 3, 13),
    jai4: t(d, 3, 14),
    plonge4: t(d, 3, 15),
    s5: t(d, 4, 0),
    silence5: t(d, 4, 2),
    puis5: t(d, 4, 3),
    bip5: t(d, 4, 5),
    au5: t(d, 4, 13),
    tableau5: t(d, 4, 14),
    neuf5: t(d, 4, 16),
    longueurs5: t(d, 4, 18),
    et5: t(d, 4, 19),
    ligne5: t(d, 4, 23),
    droite5: t(d, 4, 27),
    cetaient5: t(d, 4, 28),
    lettres5: t(d, 4, 30),
    s6: t(d, 5, 0),
    un6: t(d, 5, 5),
    en6: t(d, 5, 7),
    sur6: t(d, 5, 10),
    le6: t(d, 5, 13),
    mien6: t(d, 5, 14),
    ines6: t(d, 5, 15),
    sors6: t(d, 5, 16),
    cest6: t(d, 5, 20),
    s7: t(d, 6, 0),
    ecrire7: t(d, 6, 9),
    prenom7: t(d, 6, 11),
    aujourdhui7: t(d, 6, 16),
    nager7: t(d, 6, 21),
    alors7: t(d, 6, 22),
    ville7: t(d, 6, 25),
    laisse7: t(d, 6, 27),
    a7: t(d, 6, 30),
    longueur7: t(d, 6, 32),
    relit7: t(d, 6, 34),
    s8: t(d, 7, 0),
    entre8: t(d, 7, 3),
    plonge8: t(d, 7, 6),
    une8: t(d, 7, 11),
    yeux8: t(d, 7, 14),
    prenom8: t(d, 7, 18),
    puis8: t(d, 7, 19),
    sorti8: t(d, 7, 22),
    tete8: t(d, 7, 24),
    eau8: t(d, 7, 26),
    finEau8: f(d, 7, 26),
    ines8: t(d, 7, 27),
    cest8: t(d, 7, 29),
    toi8: t(d, 7, 30),
    puce8: t(d, 7, 32),
    s9: t(d, 8, 0),
    toujours9: t(d, 8, 5),
    sauf9: t(d, 8, 10),
    nous9: t(d, 8, 12),
    et9: t(d, 8, 14),
    quel9: t(d, 8, 16),
    fond9: t(d, 8, 21),
    fin: d.fin,
  };
}
export type Ev = ReturnType<typeof ev>;
const memoEv = new WeakMap<DonneesP, Ev & ReturnType<typeof derives>>();
/** Instants dérivés (plongeons, sorties de l'eau…), tous fonction des mots. */
function derives(d: DonneesP, e: Ev) {
  const envolI = e.plonge4 + 0.18;
  const envolP = e.plonge8 + 0.12;
  return {
    envolI,
    entreeI: envolI + 0.5,
    envolP,
    entreeP: envolP + 0.48,
    /** Inès sort la tête (S6, sur « Inès. ») */
    tete6: e.ines6 + 0.05,
    /** la porte claque (S6) */
    porte6: cut(d, 5, 16) + 0.02,
    /** Papi Jo touche le mur nord (S8) : le tableau passe à 9 001 */
    touche8: e.sorti8 - 0.35,
    tete8: e.sorti8 + 0.12,
    teteI8: e.sorti8 + 0.55,
    /** le bip du capteur (S5) */
    bip: e.bip5,
  };
}
export const E = (d: DonneesP): Ev & ReturnType<typeof derives> => {
  let x = memoEv.get(d);
  if (!x) {
    const e = ev(d);
    x = { ...e, ...derives(d, e) };
    memoEv.set(d, x);
  }
  return x;
};

// ================================================================== Lieux
export type Lieu = "nuit" | "soir" | "hall" | "rue" | "vest" | "chantier";
export function lieu(d: DonneesP, T: number): Lieu {
  if (T < cut(d, 1, 0)) return "nuit";
  if (T < cut(d, 2, 0)) return "soir";
  if (T < cut(d, 2, 23)) return "hall";
  if (T < cut(d, 3, 0)) return "rue";
  if (T < cut(d, 3, 14)) return "vest";
  if (T < cut(d, 6, 9)) return "nuit";
  if (T < cut(d, 6, 16)) return "chantier";
  if (T < cut(d, 6, 22)) return "nuit";
  if (T < cut(d, 6, 30)) return "rue";
  return "nuit";
}
/** Le souvenir (S7) : le chantier doré, puis le montage des soirs d'avant (Papi Jo seul). */
export const passe = (d: DonneesP, T: number) => T >= cut(d, 6, 9) && T < cut(d, 7, 0);
/** Intervalles où la caméra est SOUS L'EAU (mêmes coupes que les plans) : image bleue, son étouffé. */
export function sousEau(d: DonneesP): Array<[number, number]> {
  return [
    [cut(d, 4, 0), cut(d, 4, 3)],
    [cut(d, 4, 19), cut(d, 5, 13)],
    [cut(d, 7, 11), cut(d, 7, 19)],
    [cut(d, 8, 10), cut(d, 8, 14)],
  ];
}
export const estSousEau = (d: DonneesP, T: number) => sousEau(d).some(([a, b]) => T >= a && T < b);

// ================================================================== Lumières et décor qui change
/** Rangées de lampes du plafond allumées (0..5 ; fractions pendant le « clac »). */
export function rangees(d: DonneesP, T: number): number[] {
  const e = E(d);
  const l = lieu(d, T);
  if (l !== "soir") return [0, 0, 0, 0, 0];
  return [0, 1, 2, 3, 4].map((i) => (T < e.eteint2 + 0.05 + i * 0.3 ? 1 : 0));
}
/** Instants des « clac » (extinction des rangées) pour les sons. */
export function clacs(d: DonneesP): number[] {
  const e = E(d);
  return [0, 1, 2, 3, 4].map((i) => e.eteint2 + 0.05 + i * 0.3);
}
/** Lumière générale de la halle (1 = tout allumé). */
export function jourK(d: DonneesP, T: number): number {
  const r = rangees(d, T);
  return r.reduce((s, x) => s + x, 0) / 5;
}
/** La lumière des vestiaires (1 → 0 sur « éteint »). */
export function lumiereVest(d: DonneesP, T: number): number {
  const e = E(d);
  return T < e.eteint4 + 0.05 ? 1 : 0;
}
/** Le tableau d'affichage. */
export type EtatTableau = { mode: "eteint" } | { mode: "fermeture" } | { mode: "couloir"; n: string; k: number };
export function tableau(d: DonneesP, T: number): EtatTableau {
  const e = E(d);
  const l = lieu(d, T);
  if (l === "soir") return jourK(d, T) > 0.5 ? { mode: "fermeture" } : { mode: "eteint" };
  if (l !== "nuit") return { mode: "eteint" };
  if (T < cut(d, 4, 0)) return { mode: "eteint" };
  if (T < cut(d, 6, 9)) {
    if (T < e.tableau5 + 0.1) return { mode: "eteint" };
    return { mode: "couloir", n: "9 000", k: T < e.neuf5 ? 1 : 2 };
  }
  // le passé (S7) : les longueurs qui défilent
  if (T < cut(d, 6, 22)) return { mode: "couloir", n: "3 650", k: 2 };
  if (T < cut(d, 7, 0)) return { mode: "couloir", n: T < e.longueur7 + 0.1 ? "8 998" : "8 999", k: 2 };
  if (T < E(d).touche8) return { mode: "couloir", n: "9 000", k: 2 };
  return { mode: "couloir", n: "9 001", k: 2 };
}
/** Instants des changements du tableau (pour les cliquetis). */
export function changementsTableau(d: DonneesP): number[] {
  const e = E(d);
  return [e.tableau5 + 0.1, e.neuf5, e.longueur7 + 0.1, e.touche8];
}
/** Chronomètre numérique : temps affiché (s) ou −1 (éteint). Le capteur le relance à chaque départ. */
export function chrono(d: DonneesP, T: number): number {
  const e = E(d);
  const l = lieu(d, T);
  if (l !== "nuit") return -1;
  if (T < e.bip5) return -1;
  if (T < cut(d, 6, 9)) return T - e.bip5;
  if (T < cut(d, 7, 0)) return 12.4 + (T - cut(d, 6, 16));
  if (T < e.entreeP) return T - e.bip5;
  return T - e.entreeP;
}
/** Voyant du capteur : 0 = rouge (veille), 1 = vert (mouvement détecté). */
export function capteur(d: DonneesP, T: number): number {
  const e = E(d);
  return Math.max(fen(T, e.bip5 - 0.12, e.bip5 - 0.04, e.bip5 + 1.4, e.bip5 + 1.6), fen(T, e.entreeP, e.entreeP + 0.05, e.entreeP + 1.2, e.entreeP + 1.4));
}
/** Porte du hall (mur sud de la halle) : 0 fermée → 1 ouverte. */
export function porteHall(d: DonneesP, T: number): number {
  const e = E(d);
  if (lieu(d, T) === "soir") return 0;
  return Math.max(fen(T, e.porte6 - 0.12, e.porte6 + 0.05, cut(d, 6, 9) - 0.2, cut(d, 6, 9)), fen(T, cut(d, 7, 0) - 0.1, cut(d, 7, 0) + 0.25, cut(d, 7, 6) + 0.1, cut(d, 7, 6) + 0.6));
}
/** Porte de la façade (rue, S7 : le gardien la tient puis la referme derrière Papi Jo). */
export function porteRue(d: DonneesP, T: number): number {
  const e = E(d);
  if (lieu(d, T) !== "rue" || T < cut(d, 6, 22)) return 0;
  return 1 - k01(T, e.a7 - 0.75, e.a7 - 0.25);
}
/** Les éclaboussures : [x, z, instant, force]. */
export function gerbes(d: DonneesP): Array<[number, number, number, number]> {
  const e = E(d);
  const out: Array<[number, number, number, number]> = [
    [X6, BASSIN.z0 + 2.6, e.entreeI, 1],
    [X6 - 0.5, BASSIN.z1 - 2.6, e.entreeP, 1],
    [X6, BASSIN.z1 - 1.6, e.tete6, 0.35],
    [X6 - 0.6, BASSIN.z0 + 1.4, e.tete8, 0.35],
    [X6 + 0.6, BASSIN.z0 + 1.4, e.teteI8, 0.3],
  ];
  return out;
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
  const ryF = n >= 2 ? dirRy(et[n - 1][1][0] - et[n - 2][1][0], et[n - 1][1][2] - et[n - 2][1][2]) : ry0;
  return { p: et[n - 1][1], ry: n >= 2 && Math.hypot(et[n - 1][1][0] - et[n - 2][1][0], et[n - 1][1][2] - et[n - 2][1][2]) > 0.05 ? ryF : ry0, s, marche: false };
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

// ================================================================== Acteurs
export type Role = "ines" | "papi" | "papiJeune" | "maitre" | "mn2" | "nageur" | "ouvrier" | "gardien" | "voisin" | "f";
export type Tenue = "sweat" | "maillot" | "peignoir" | "nage";
export type Tient = "torche" | "sac" | "bebe" | "carreau" | "serviette" | "cles";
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
  tenue?: Tenue;
  tient?: Tient[];
  allumee?: boolean;
  /** sous l'eau (pour les bulles) */
  sousEau?: boolean;
};
const ac = (id: string, role: Role, p: V3, ry: number, pose: Pose, face: Face, o: Partial<Act> = {}): Act => ({ id, role, p, ry, pose, face, ech: ECH, ...o });

/** Nageur couché (crawl, glisse) : `c` = centre de la poitrine (monde), `ry` = direction de nage. */
function couche(id: string, role: Role, c: V3, ry: number, pose: Pose, face: Face, ech: number, o: Partial<Act> = {}): Act {
  const k = 1.42 * ech;
  return ac(id, role, [c[0] - Math.sin(ry) * k, c[1], c[2] - Math.cos(ry) * k], ry, pose, face, { ech, rx: PI / 2, ...o });
}
/** Debout dans l'eau, la tête dehors (surplace) : pieds sous la surface. */
function dansLeau(id: string, role: Role, x: number, z: number, ry: number, pose: Pose, face: Face, ech: number, o: Partial<Act> = {}, sort = 1): Act {
  return ac(id, role, [x, EAU_Y - mel(2.75, 1.98, sort) * ech, z], ry, pose, face, { ech, ...o });
}
/** Position (centre de poitrine) d'un nageur de crawl qui fait des longueurs dans le couloir k. */
function longueurs(k: number, T: number, v: number, ph0: number): { c: V3; ry: number; ph: number } {
  const L = BASSIN.z1 - BASSIN.z0 - 3.4;
  const per = (2 * L) / v;
  const u = ((((T + ph0 * per) % per) + per) % per) / per;
  const aller = u < 0.5;
  const z = aller ? mel(BASSIN.z0 + 1.7, BASSIN.z1 - 1.7, u * 2) : mel(BASSIN.z1 - 1.7, BASSIN.z0 + 1.7, (u - 0.5) * 2);
  return { c: [xCouloir(k) + 0.35 * (aller ? 1 : -1), EAU_Y - 0.12, z], ry: aller ? 0 : PI, ph: T * 5.2 + ph0 * 7 };
}

// ---------------------------------------------------------------- INÈS
function ines(d: DonneesP, T: number): Act | null {
  const e = E(d);
  const l = lieu(d, T);
  const ech = ECH_INES;
  // ------------------------------------------------------------ S3 : le hall (sweat violet)
  if (l === "hall") {
    const assise: V3 = [BANC_HALL[0], 0, BANC_HALL[2] + 1.05];
    const tA = e.maintenant3 - 0.35;
    if (T < tA) {
      const tj = trajet(uniforme([[9.5, 0, 31.4], [5.0, 0, 31.0], [BANC_HALL[0] + 1.2, 0, assise[2] + 0.2]], cut(d, 2, 0), tA - 0.3), T, -PI / 2);
      const pose = tj.marche ? marche(tj.s * 2.6, 0.7) : debout(T, 1);
      pose.tete = [0.3, 0.05, 0];
      return ac("ines", "ines", tj.p, tj.ry, pose, F("normal", "doux", "sourire", [0.3, 0]), { ech, tenue: "sweat" });
    }
    const pose = assis(T, 0.48 / ech, 0.5);
    const versPapi = vers(assise, -PI / 2, BANC_HALL, 1.3);
    const choc = k01(T, e.mademoiselle3 + 0.1, e.mademoiselle3 + 0.5);
    pose.tete = [mel(versPapi, versPapi * 0.3, k01(T, e.mais3 + 0.6, e.mais3 + 1.4)), mel(-0.12, 0.28, k01(T, e.mais3 + 0.6, e.mais3 + 1.4)), 0];
    const pz = mainsBouche(pose, 0.0);
    let face: Face;
    if (T < e.bonjour3) face = F("doux", "doux", "sourire", [0.6, -0.1]);
    else if (T < e.mademoiselle3 + 0.1) face = F("normal", "haut", "doux", [0.6, -0.1]);
    else if (T < e.mais3 + 0.6) face = F("grand", "triste", "o", [0.5, -0.1]);
    else face = F("triste", "triste", "triste", [0.15, 0.25], true);
    void choc;
    return ac("ines", "ines", [assise[0], 0, assise[2]], -PI / 2, pz, face, { ech, tenue: "sweat" });
  }
  // ------------------------------------------------------------ S4 : les vestiaires
  if (l === "vest") {
    const cache: V3 = [CASIER[0] + 0.3, 0, CASIER[2] + 2.6];
    if (T < cut(d, 3, 10)) {
      // accroupie derrière le banc, qui guette la maître-nageuse
      const g = acteurMaitre(d, T);
      const pose: Pose = { y: -0.62, torse: 0.5, tete: [g ? vers(cache, 0, g.p, 1.0) * 0.7 : 0, -0.1, 0], jg: [-1.95, 0.1, 2.4], jd: [-1.95, 0.1, 2.4], bg: [-0.9, 0.1, -0.9], bd: [-0.9, -0.1, -0.9] };
      const p2 = mainsBouche(pose, k01(T, cut(d, 3, 6), cut(d, 3, 6) + 0.3) * 0.8);
      return ac("ines", "ines", cache, 0, p2, F("grand", "inquiet", "serre", [0.3 * Math.sin(T * 1.5), 0.1]), { ech, tenue: "sweat" });
    }
    // le noir : elle se relève (maillot, bonnet blanc, lunettes) et file vers la porte turquoise de la halle
    const debut = e.eteint4 + 0.1;
    const tj = trajet([[debut, cache], [cut(d, 3, 14), [PORTE_VEST[0] + 0.5, 0, PORTE_VEST[2] + 1.6]]], T, PI);
    const pose = T < debut ? mixPoseLeve(T, cut(d, 3, 10), debut) : marche(tj.s * 2.6, 0.8);
    pose.tete = [0, 0.05, 0];
    return ac("ines", "ines", tj.p, T < debut ? 0 : tj.ry, pose, F("normal", "fronce", "serre", [0, 0]), { ech, tenue: "maillot" });
  }
  if (l !== "nuit" || passe(d, T) || T < cut(d, 3, 14)) return null;
  const blocI: V3 = [X6, 0.75, Z_PLOTS];
  // ------------------------------------------------------------ S4 fin : le plot 6, le plongeon
  if (T < e.entreeI + 0.25) {
    if (T < e.envolI) {
      const tA = cut(d, 3, 14);
      const k = k01(T, tA + 0.3, e.envolI);
      const pose = prePlongeon(k);
      return ac("ines", "ines", blocI, 0, pose, F("plisse", "fronce", "serre", [0, 0.2]), { ech, tenue: "maillot" });
    }
    // en vol : arc du plot jusqu'à l'eau
    const u = borne((T - e.envolI) / (e.entreeI + 0.25 - e.envolI));
    const z = mel(blocI[2] + 0.2, BASSIN.z0 + 2.2, u);
    const y = mel(0.75, EAU_Y - 0.6, u) + 1.1 * Math.sin(PI * u);
    return ac("ines", "ines", [X6, y, z], 0, vol(), F("plisse", "fronce", "serre", [0, 0]), { ech, tenue: "maillot", rx: mel(0.9, 2.0, u) });
  }
  // ------------------------------------------------------------ S5–S6 : sous l'eau, le long des lettres
  if (T < e.tete6) {
    let z: number;
    let y: number;
    if (T < cut(d, 4, 3)) {
      const u = borne((T - e.entreeI - 0.25) / (cut(d, 4, 3) - e.entreeI - 0.25));
      z = mel(BASSIN.z0 + 2.6, BASSIN.z0 + 4.2, 1 - (1 - u) * (1 - u));
      y = mel(EAU_Y - 0.6, FOND_Y + 1.0, lisse(u));
    } else if (T < cut(d, 5, 0)) {
      // elle flotte au-dessus du début de la ligne, regarde le fond
      z = mel(BASSIN.z0 + 4.2, zLettre(0) - 0.4, k01(T, cut(d, 4, 19), cut(d, 5, 0)));
      y = FOND_Y + 1.0 + 0.08 * Math.sin(T * 1.3);
    } else if (T < cut(d, 5, 7)) {
      z = mel(zLettre(0) - 0.4, zLettre(1) + 1.4, borne((T - cut(d, 5, 0)) / (cut(d, 5, 7) - cut(d, 5, 0))));
      y = FOND_Y + 1.0;
    } else if (T < cut(d, 5, 13)) {
      z = mel(zLettre(2) - 2.0, zLettre(3) + 1.8, borne((T - cut(d, 5, 7)) / (cut(d, 5, 13) - cut(d, 5, 7))));
      y = FOND_Y + 1.0;
    } else {
      const u = borne((T - cut(d, 5, 13)) / (e.tete6 - cut(d, 5, 13)));
      z = mel(zLettre(3) + 2.4, BASSIN.z1 - 2.2, u);
      y = mel(FOND_Y + 1.0, EAU_Y - 0.4, lisse(u));
    }
    const nage = T >= cut(d, 5, 0) || T < cut(d, 4, 3);
    const pose = T < cut(d, 4, 3) ? glisse(T) : nage ? brasse((T - cut(d, 5, 0)) * 4.2) : brasse(PI * 0.15 + 0.15 * Math.sin(T * 1.6));
    pose.tete = [0, 0.35, 0];
    const face = T < cut(d, 4, 19) ? F("grand", "haut", "serre", [0, 0]) : T < cut(d, 5, 0) ? F("grand", "haut", "serre", [0, 0.5]) : F("grand", "haut", "o", [0, 0.5]);
    return couche("ines", "ines", [X6 - 0.1, y, z], 0, pose, face, ech, { tenue: "maillot", sousEau: true });
  }
  // ------------------------------------------------------------ S6 fin → S7 : la tête hors de l'eau (bout sud), choquée ; elle écoute
  const xS = X6;
  const zS = BASSIN.z1 - 1.6;
  if (T < cut(d, 7, 0)) {
    const sort = k01(T, e.tete6 - 0.15, e.tete6 + 0.25);
    const pose = surplace(T, 0.4);
    const regardePorte = k01(T, e.porte6 + 0.05, e.porte6 + 0.35);
    const versM = vers([xS, 0, zS], 0, PORTE_HALL, 1.0);
    pose.tete = [mel(0, versM, regardePorte) * (1 - k01(T, cut(d, 6, 0), cut(d, 6, 0) + 0.5)), mel(0.05, -0.25, k01(T, cut(d, 6, 0) - 0.3, cut(d, 6, 0) + 0.3)), 0];
    let face: Face;
    if (T < e.porte6) face = F("grand", "haut", "o", [0, -0.1]);
    else if (T < cut(d, 6, 0)) face = F("peur", "inquiet", "o", [0.5, -0.2]);
    else if (T < e.aujourdhui7) face = F("grand", "inquiet", "droite", [0, -0.5]);
    else face = F("doux", "triste", "triste", [0, -0.4], true);
    return dansLeau("ines", "ines", xS, zS, 0, pose, face, ech, { tenue: "maillot" }, sort);
  }
  // ------------------------------------------------------------ S8 : à côté de Papi Jo ; ensemble sous l'eau ; au bout nord
  if (T < cut(d, 8, 0)) {
    if (T < cut(d, 7, 11)) {
      const pose = surplace(T, 0.4);
      const pp = acteurPapi(d, T);
      pose.tete = [pp ? vers([xS, 0, zS], 0, pp.p, 1.2) * 0.8 : 0, -0.2, 0];
      return dansLeau("ines", "ines", xS, zS, 0, pose, F("grand", "haut", "o", [0, -0.5]), ech, { tenue: "maillot" });
    }
    if (T < e.teteI8) {
      // elle nage à côté de lui, sous l'eau (direction nord)
      const pp = acteurPapi(d, T);
      const zc = pp ? pp.p[2] + 2.2 : 0;
      const y = T < e.tete8 ? FOND_Y + 1.15 : mel(FOND_Y + 1.15, EAU_Y - 0.4, k01(T, e.tete8, e.teteI8));
      const pose = brasse((T - cut(d, 7, 11)) * 4.0 + 1.2);
      pose.tete = [0, 0.3, 0];
      return couche("ines", "ines", [X6 + 0.75, y, Math.max(BASSIN.z0 + 1.9, zc)], PI, pose, F("grand", "haut", "serre", [0, 0.4]), ech, { tenue: "maillot", sousEau: true });
    }
    const sort = k01(T, e.teteI8 - 0.15, e.teteI8 + 0.25);
    const pose = surplace(T, 0.4);
    pose.tete = [0, 0.12, 0];
    const embrasse = k01(T, e.toi8 + 0.1, e.puce8 + 0.2);
    pose.bg = mixM(pose.bg, [-1.5, -0.2, -0.9], embrasse);
    pose.bd = mixM(pose.bd, [-1.5, -0.2, -0.9], embrasse);
    let face: Face;
    if (T < e.ines8) face = F("normal", "haut", "droite", [0, 0.15]);
    else if (T < e.cest8) face = F("grand", "haut", "o", [0, 0.15]);
    else face = F("doux", "haut", "sourire", [0, 0.15], true);
    return dansLeau("ines", "ines", X6 + mel(0.62, 0.3, embrasse), BASSIN.z0 + 1.4, -PI / 2 + 0.45, pose, face, ech, { tenue: "maillot" }, sort);
  }
  // ------------------------------------------------------------ S9 : côte à côte (crawl, direction sud)
  return nageS9(d, T, "ines");
}
/** Se relever (accroupie → debout) entre a et b. */
function mixPoseLeve(T: number, a: number, b: number): Pose {
  const k = k01(T, a, b);
  const acc: Pose = { y: -0.62, torse: 0.5, tete: [0, -0.1, 0], jg: [-1.95, 0.1, 2.4], jd: [-1.95, 0.1, 2.4], bg: [-0.9, 0.1, -0.9], bd: [-0.9, -0.1, -0.9] };
  const db = debout(T, 1);
  return { y: mel(acc.y ?? 0, 0, k), torse: mel(0.5, 0, k), tete: [0, 0, 0], jg: mixM(acc.jg, db.jg, k), jd: mixM(acc.jd, db.jd, k), bg: mixM(acc.bg, db.bg, k), bd: mixM(acc.bd, db.bd, k) };
}
/** S9 : Inès et Papi Jo nagent côte à côte dans le couloir 6 (vers le sud, puis lentement). */
function nageS9(d: DonneesP, T: number, qui: "ines" | "papi"): Act {
  const t0 = cut(d, 8, 0);
  const v = 1.45;
  const z = Math.min(BASSIN.z1 - 2.2, BASSIN.z0 + 2.4 + (T - t0) * v);
  const ph = (T - t0) * 4.6 + (qui === "papi" ? 0 : 1.7);
  const x = X6 + (qui === "papi" ? -0.62 : 0.62);
  const ech = qui === "papi" ? ECH_PAPI : ECH_INES;
  const pose = crawl(ph, 0.95);
  const face = qui === "papi" ? F("ferme", "doux", "sourire", [0, 0]) : F("plisse", "doux", "sourire", [0, 0]);
  return couche(qui, qui, [x, EAU_Y - 0.12, z], 0, pose, face, ech, { tenue: qui === "papi" ? "nage" : "maillot" });
}

// ---------------------------------------------------------------- PAPI JO
function papi(d: DonneesP, T: number): Act | null {
  const e = E(d);
  const l = lieu(d, T);
  const ech = ECH_PAPI;
  if (l === "hall") {
    const pose = assis(T, 0.48 / ech, 0.2);
    const ines_ = [BANC_HALL[0], 0, BANC_HALL[2] + 1.05] as V3;
    const tourne = fen(T, e.bonjour3 - 0.35, e.bonjour3 - 0.05, e.mais3 + 0.8, e.mais3 + 1.5);
    pose.tete = [mel(0.25 * Math.sin(T * 0.25), vers(BANC_HALL, -PI / 2, ines_, 1.2), tourne), 0.05, 0];
    pose.bg = [-0.6, 0.05, -1.0];
    pose.bd = [-0.6, -0.05, -1.0];
    const ouv = parle(d, T, "papi");
    const face = tourne > 0.5 ? F("normal", "doux", ouv > 0 ? "ouvert" : "sourire", [0.6, 0]) : F("mi", "plat", "droite", [0.3 * Math.sin(T * 0.3), -0.1]);
    return ac("papi", "papi", BANC_HALL, -PI / 2, pose, face, { ech, tenue: "peignoir", ouv, tient: ["sac"] });
  }
  if (l === "rue" && T < cut(d, 3, 0)) {
    // il part à 20 h : le long du trottoir, sous les réverbères, sac à l'épaule
    const tj = trajet([[cut(d, 2, 23), [-9.5, 0, 36.6]], [cut(d, 3, 0) + 0.4, [-2.2, 0, 36.6]]], T, PI / 2);
    let pose = marche(tj.s * 2.3, 0.6);
    pose = sacEpaule(pose, 1);
    pose.tete = [-0.15, 0.08, 0];
    return ac("papi", "papi", tj.p, PI / 2, pose, F("mi", "plat", "droite", [0, 0.1]), { ech, tenue: "peignoir", tient: ["sac"] });
  }
  if (l === "chantier") {
    // Papi Jo jeune, au bord du bassin vide, le bébé dans les bras
    let pose = debout(T, 0.3);
    pose = berceau(pose, 1);
    pose.tete = [0.1 * Math.sin(T * 0.6), 0.42, 0];
    // debout au fond du bassin vide, juste au sud de l'È qu'on carrelle, face aux ouvriers (vers le nord)
    return ac("papiJeune", "papiJeune", [X6 + 0.9, FOND_Y, zLettre(2) + 3.4], PI - 0.2, pose, F("doux", "doux", "sourire", [0, 0.5]), { ech, tenue: "peignoir", tient: ["bebe"] });
  }
  if (l === "rue") {
    // le montage : il passe devant les voisins, le gardien lui tient la porte
    const tj = trajet(uniforme([[-1.5, 0, 36.6], [7.2, 0, 36.4], [9.0, 0, 34.6]], cut(d, 6, 22), e.a7 - 0.9), T, PI / 2);
    let pose = tj.marche ? marche(tj.s * 2.3, 0.6) : debout(T, 0.3);
    pose = sacEpaule(pose, 1);
    pose = salue(pose, fen(T, e.ville7 - 0.3, e.ville7, e.laisse7 + 0.2, e.laisse7 + 0.5), T);
    pose.tete = [mel(0, 0.6, fen(T, e.ville7 - 0.4, e.ville7, e.laisse7, e.laisse7 + 0.4)), 0.05, 0];
    if (T > e.a7 - 0.5) return null;
    return ac("papi", "papi", tj.p, tj.ry, pose, F("normal", "doux", "sourire", [0.4, 0]), { ech, tenue: "peignoir", tient: ["sac"] });
  }
  if (l !== "nuit") return null;
  // ------------------------------------------------------------ S7 : le passé, seul dans le couloir 6
  if (passe(d, T)) {
    if (T < cut(d, 6, 22)) {
      const z = 9.0 - (T - cut(d, 6, 16)) * 2.4;
      return couche("papi", "papi", [X6, EAU_Y - 0.12, z], PI, crawl(T * 5.0, 1), F("ferme", "doux", "droite", [0, 0]), ech, { tenue: "nage" });
    }
    // il s'éloigne vers le nord, vers le tableau qui compte ses longueurs
    const z = -2.0 - (T - cut(d, 6, 30)) * 2.4;
    return couche("papi", "papi", [X6, EAU_Y - 0.12, z], PI, crawl(T * 5.0, 1), F("ferme", "doux", "droite", [0, 0]), ech, { tenue: "nage" });
  }
  if (T < cut(d, 7, 0)) return null;
  // ------------------------------------------------------------ S8 : il entre, plonge à côté d'elle, nage une longueur les yeux sur le prénom
  const bord: V3 = [X6 - 0.5, 0, BASSIN.z1 + 0.15];
  if (T < e.envolP) {
    const a: V3 = [PORTE_HALL[0] - 0.6, 0, PORTE_HALL[2] - 1.2];
    const tArr = e.plonge8 - 0.5;
    const tj = trajet(uniforme([a, [X6 + 0.4, 0, BASSIN.z1 + 2.0], bord], cut(d, 7, 0) + 0.1, tArr), T, PI);
    let pose = tj.marche ? marche(tj.s * 2.3, 0.75) : prePlongeon(k01(T, tArr, e.envolP));
    pose.tete = tj.marche ? [0, -0.05, 0] : pose.tete;
    const nage = T > cut(d, 7, 6) - 0.02;
    return ac("papi", "papi", tj.p, tj.marche ? tj.ry : PI, pose, F("normal", "doux", "serre", [0, 0.2]), { ech, tenue: nage ? "nage" : "peignoir" });
  }
  if (T < e.entreeP + 0.25) {
    const u = borne((T - e.envolP) / (e.entreeP + 0.25 - e.envolP));
    const z = mel(bord[2] - 0.2, BASSIN.z1 - 2.4, u);
    const y = mel(0, EAU_Y - 0.6, u) + 0.9 * Math.sin(PI * u);
    return ac("papi", "papi", [bord[0], y, z], PI, vol(), F("plisse", "doux", "serre", [0, 0]), { ech, tenue: "nage", rx: mel(0.9, 2.0, u) });
  }
  if (T < e.tete8) {
    // sous l'eau, brasse lente, les yeux ouverts sur les lettres
    const t0 = e.entreeP + 0.25;
    let z: number;
    if (T < cut(d, 7, 11)) z = mel(BASSIN.z1 - 2.4, zLettre(3) + 2.0, borne((T - t0) / (cut(d, 7, 11) - t0)));
    else if (T < cut(d, 7, 19)) z = mel(zLettre(3) + 2.0, zLettre(1) + 0.4, borne((T - cut(d, 7, 11)) / (cut(d, 7, 19) - cut(d, 7, 11))));
    else z = mel(zLettre(0) + 2.0, BASSIN.z0 + 2.0, borne((T - cut(d, 7, 19)) / (e.tete8 - cut(d, 7, 19))));
    const y = T < cut(d, 7, 11) ? mel(EAU_Y - 0.6, FOND_Y + 1.15, k01(T, t0, t0 + 0.6)) : FOND_Y + 1.15;
    const pose = brasse((T - t0) * 3.6);
    pose.tete = [0, 0.42, 0];
    return couche("papi", "papi", [X6 - 0.45, y, z], PI, pose, F("grand", "doux", "serre", [0, 0.5]), ech, { tenue: "nage", sousEau: true });
  }
  if (T < cut(d, 8, 0)) {
    // la tête hors de l'eau, au bout nord : « Inès ? C'est toi, ma puce ? »
    const sort = k01(T, e.tete8 - 0.15, e.tete8 + 0.25);
    const pose = surplace(T, 1.3);
    pose.tete = [0, mel(0.02, -0.12, k01(T, e.teteI8, e.teteI8 + 0.6)), 0];
    const ouv = parle(d, T, "papi");
    let face: Face;
    if (T < e.teteI8 + 0.3) face = F("ferme", "doux", "droite", [0, 0]);
    else if (T < e.ines8 - 0.15) face = F("normal", "haut", "droite", [0, 0.15]);
    else face = F("doux", "haut", ouv > 0 ? "ouvert" : "sourire", [0, 0.15], T > e.toi8);
    const embrasse = k01(T, e.toi8 + 0.1, e.puce8 + 0.2);
    pose.bg = mixM(pose.bg, [-1.4, 0.3, -1.0], embrasse);
    pose.bd = mixM(pose.bd, [-1.4, 0.3, -1.0], embrasse);
    return dansLeau("papi", "papi", X6 - mel(0.62, 0.36, embrasse), BASSIN.z0 + 1.4, PI / 2 - 0.45, pose, face, ech, { tenue: "nage", ouv }, sort);
  }
  return nageS9(d, T, "papi");
}

// ---------------------------------------------------------------- LA MAÎTRE-NAGEUSE (et son collègue)
function acteurMaitre(d: DonneesP, T: number): Act | null {
  const e = E(d);
  const l = lieu(d, T);
  const ouv = parle(d, T, "maitre");
  if (l === "nuit" && T < cut(d, 1, 0)) {
    // S1 : la ronde de nuit, lampe torche ; elle contourne le plot du couloir 6
    if (T < cut(d, 0, 16)) return null;
    const pts: V3[] = [[-5.5, 0, -15.8], [X6 - 2.2, 0, -15.8], [X6, 0, -17.9], [X6 + 2.2, 0, -15.8], [12.5, 0, -15.8]];
    const tj = trajet(uniforme(pts, cut(d, 0, 16) - 0.3, cut(d, 1, 0) + 0.6), T, PI / 2);
    let pose = marche(tj.s * 2.3, 0.6);
    pose = torche(pose, 1);
    pose.tete = [vers(tj.p, tj.ry, [X6, 0, BASSIN.z0 + 2], 0.9) * 0.6, 0.1, 0];
    return ac("maitre", "maitre", tj.p, tj.ry, pose, F("mi", "inquiet", "serre", [0.3, 0.2]), { tient: ["torche"], allumee: true });
  }
  if (l === "soir") {
    // S2 : au bord du bassin (côté sud-est) : coup de sifflet à 20 h, puis « Couloir six fermé ! Tout le monde dehors ! »
    const p: V3 = [X6 + 1.9, 0, BASSIN.z1 + 1.4];
    let pose = debout(T, 0.5);
    const s1 = fen(T, e.vingt2 - 0.1, e.vingt2 + 0.1, e.vingt2 + 0.7, e.vingt2 + 0.95);
    const s2 = fen(T, e.couloir2 - 0.45, e.couloir2 - 0.3, e.couloir2 - 0.02, e.couloir2 + 0.1);
    pose = siffle(pose, Math.max(s1, s2), k01(T, e.tout2 - 0.2, e.tout2 + 0.1));
    pose = torche(pose, T > e.sauf2 ? 1 - k01(T, e.tout2 - 0.2, e.tout2) : 0);
    const regard = T < e.tout2 ? vers(p, PI, [X6, 0, 6], 1.2) : vers(p, PI, PORTE_VEST, 1.2);
    pose.tete = [regard, 0.1, 0];
    const face = ouv > 0 ? F("normal", "fronce", "cri", [0, 0]) : F("normal", "fronce", "serre", [0, 0]);
    return ac("maitre", "maitre", p, PI + 0.35, pose, face, { ouv, tient: ["torche"], allumee: T > e.sauf2 });
  }
  if (l === "vest") {
    // S4 : la ronde des vestiaires (torche), elle passe et sort
    const tj = trajet([[cut(d, 3, 0) - 0.4, [-9.2, 0, 26.0]], [cut(d, 3, 10), [-19.5, 0, 26.4]]], T, -PI / 2);
    let pose = marche(tj.s * 2.3, 0.6);
    pose = torche(pose, 1);
    pose.tete = [0.4 * Math.sin(T * 1.2), 0.1, 0];
    if (T > cut(d, 3, 10)) return null;
    return ac("maitre", "maitre", tj.p, tj.ry, pose, F("mi", "plat", "droite", [0, 0]), { tient: ["torche"], allumee: true });
  }
  if (l !== "nuit" || passe(d, T)) return null;
  if (T < e.porte6 - 0.1) return null;
  // ------------------------------------------------------------ S6 fin : elle surgit ; S7 : accroupie au bord ; S8–S9 : elle regarde
  const bordM: V3 = [X6 + 0.4, 0, BASSIN.z1 + 0.85];
  if (T < cut(d, 6, 0)) {
    const tj = trajet([[e.porte6, [PORTE_HALL[0], 0, PORTE_HALL[2] - 0.6]], [cut(d, 6, 0) - 0.15, [X6 + 1.2, 0, BASSIN.z1 + 1.3]]], T, PI);
    let pose = tj.marche ? marche(tj.s * 2.3, 0.9) : debout(T, 0.5);
    pose = torcheHaute(pose, 1);
    pose = montre(pose, k01(T, e.sors6 - 0.1, e.sors6 + 0.2), -0.6);
    pose.tete = [vers(tj.p, tj.ry, [X6, 0, BASSIN.z1 - 1.6], 1.2), 0.25, 0];
    return ac("maitre", "maitre", tj.p, tj.ry, pose, F("grand", "fronce", ouv > 0 ? "cri" : "o", [0, 0.3]), { ouv, tient: ["torche"], allumee: true });
  }
  if (T < cut(d, 7, 0)) {
    const pose = accroupi(T, k01(T, e.aujourdhui7, e.aujourdhui7 + 0.6) * 0.8);
    pose.tete = [0, 0.32, 0];
    const face = F("doux", "triste", ouv > 0 ? "ouvert" : "doux", [0, 0.5]);
    return ac("maitre", "maitre", bordM, PI, pose, face, { ouv, tient: ["torche"], allumee: true });
  }
  // S8–S9 : debout près du panneau, elle regarde (bras croisés, sourire)
  const p: V3 = [X6 + 2.6, 0, BASSIN.z1 + 1.7];
  const pose = croise(debout(T, 0.5));
  const pp = acteurPapi(d, T);
  pose.tete = [pp ? vers(p, PI, pp.p, 1.0) * 0.6 : 0, 0.15, 0];
  return ac("maitre", "maitre", p, PI - 0.2, pose, F("doux", "doux", "sourire", [0, 0.3], T > E(d).puce8), { tient: [] });
}
function collegue(d: DonneesP, T: number): Act | null {
  const e = E(d);
  const l = lieu(d, T);
  if (l === "nuit" && T < cut(d, 1, 0) && T >= cut(d, 0, 16)) {
    const pts: V3[] = [[-5.5, 0, -15.8], [X6 - 2.2, 0, -15.8], [X6, 0, -17.9], [X6 + 2.2, 0, -15.8], [12.5, 0, -15.8]];
    const tj = trajet(uniforme(pts, cut(d, 0, 16) + 0.55, cut(d, 1, 0) + 1.5), T, PI / 2);
    let pose = marche(tj.s * 2.3, 0.6);
    pose = torche(pose, 1);
    pose.tete = [vers(tj.p, tj.ry, [X6, 0, BASSIN.z0 + 2], 0.9) * 0.5, 0.1, 0];
    return ac("mn2", "mn2", tj.p, tj.ry, pose, F("mi", "inquiet", "serre", [0.3, 0.2]), { tient: ["torche"], allumee: true });
  }
  if (l === "soir") {
    // sur la chaise haute de surveillance, puis il descend, montre la sortie
    const assisH = T < e.sauf2;
    if (assisH) {
      const pose = assis(T, 0.3, 0.7);
      pose.tete = [0.4 * Math.sin(T * 0.5), 0.15, 0];
      return ac("mn2", "mn2", [13.2, 2.1, 1.0], -PI / 2, pose, F("normal", "plat", "droite", [0, 0.2]));
    }
    const pose = montre(debout(T, 0.7), k01(T, e.tout2 - 0.1, e.tout2 + 0.2), -0.3);
    pose.tete = [-0.5, 0.05, 0];
    return ac("mn2", "mn2", [12.4, 0, 3.0], -PI / 2 - 0.4, pose, F("normal", "fronce", "droite", [0, 0]), { tient: ["torche"], allumee: true });
  }
  return null;
}
/** Papi Jo (raccourci, sans récursion vers Inès). */
export function acteurPapi(d: DonneesP, T: number): Act | null {
  return papi(d, T);
}

// ---------------------------------------------------------------- FIGURANTS
function figurants(d: DonneesP, T: number): Act[] {
  const e = E(d);
  const l = lieu(d, T);
  const out: Act[] = [];
  if (l === "soir") {
    // les nageurs du soir (couloirs 1–5, 7, 8 : le 6 reste vide)
    const lignes = [1, 2, 3, 4, 5, 7, 8, 2, 4, 8];
    const tS = e.vingt2 + 0.4;
    lignes.forEach((k, i) => {
      const v = 2.0 + 0.5 * alea(i * 7);
      const ph0 = alea(i * 13);
      if (T < tS + 0.6 * alea(i)) {
        const n = longueurs(k, T, v, ph0 + (i > 6 ? 0.5 : 0));
        out.push(couche(`n${i}`, "nageur", n.c, n.ry, crawl(n.ph, 1), F("ferme", "plat", "serre", [0, 0]), ECH, { v: i }));
        return;
      }
      // au coup de sifflet : ils s'arrêtent, se retournent vers le bord sud, puis sortent
      const n0 = longueurs(k, tS, v, ph0 + (i > 6 ? 0.5 : 0));
      const x = xCouloir(k);
      const zEau = mel(n0.c[2], BASSIN.z1 - 1.3, k01(T, tS + 0.5, e.couloir2 - 0.3));
      if (T < e.couloir2 - 0.1 + 0.25 * i * 0.2 || i >= 7) {
        const pose = surplace(T, i);
        pose.tete = [0, -0.1, 0];
        out.push(dansLeau(`n${i}`, "nageur", x, zEau, 0, pose, F("normal", "haut", "droite", [0, -0.2]), ECH, { v: i }));
        return;
      }
      // sortis : ils marchent vers la porte des vestiaires
      const a: V3 = [x, 0, BASSIN.z1 + 1.2];
      const tj = trajet(uniforme([a, [x - 3, 0, BASSIN.z1 + 3.2], [PORTE_VEST[0], 0, PORTE_VEST[2] - 0.5]], e.couloir2 + 0.1 * i, e.couloir2 + 0.1 * i + 7), T, PI);
      const pose = tj.marche ? marche(tj.s * 2.4, 0.6) : debout(T, i);
      out.push(ac(`n${i}`, "nageur", tj.p, tj.ry, pose, F("normal", "plat", "droite", [0, 0]), { v: i, tient: i % 2 ? ["serviette"] : [] }));
    });
    // sur les gradins : trois spectateurs, qui se lèvent au coup de sifflet
    for (let i = 0; i < 3; i++) {
      const p: V3 = [-17.4 - i * 1.3, 0.55 + i * 0.6, -4 + i * 5];
      const pose = T < e.couloir2 ? assis(T, 0.25, i) : debout(T, i);
      out.push(ac(`g${i}`, "f", p, PI / 2, pose, F("normal", "plat", "doux", [0, 0]), { v: i + 3 }));
    }
  }
  if (l === "hall") {
    // l'hôtesse derrière l'accueil, un nageur qui sort par le tourniquet
    const pose = debout(T, 2);
    pose.tete = [0.3 * Math.sin(T * 0.4), 0.15, 0];
    out.push(ac("hotesse", "f", [11.8, 0, 23.0], -PI / 2 - 0.3, pose, F("normal", "doux", "doux", [0, 0.2]), { v: 5 }));
    // un nageur qui s'en va par le tourniquet, au fond (il ne passe jamais devant la caméra)
    if (T < cut(d, 2, 4)) out.push(ac("sortant", "f", [9.0, 0, mel(23.0, 32.6, k01(T, cut(d, 2, 0), cut(d, 2, 4)))], 0, marche((T - cut(d, 2, 0)) * 2.4, 0.6), F("normal", "plat", "doux", [0, 0]), { v: 6, tient: ["sac"] }));
  }
  if (l === "rue" && T >= cut(d, 6, 22)) {
    // le gardien tient la porte ; deux voisins saluent Papi Jo
    let pg = debout(T, 1);
    pg = pousse(pg, 1 - k01(T, e.a7 - 0.75, e.a7 - 0.25));
    pg = salue(pg, fen(T, e.laisse7 - 0.2, e.laisse7, e.a7 - 1.0, e.a7 - 0.8), T);
    pg.tete = [0.4, 0.05, 0];
    out.push(ac("gardien", "gardien", [10.7, 0, 35.0], PI / 2 + 0.6, pg, F("normal", "doux", "sourire", [0, 0]), { tient: ["cles"] }));
    for (let i = 0; i < 2; i++) {
      const p: V3 = i === 0 ? [3.0, 0, 38.0] : [5.4, 0, 38.4];
      let pv = debout(T, i + 2);
      pv = salue(pv, fen(T, e.ville7 - 0.5 + i * 0.2, e.ville7 - 0.2 + i * 0.2, e.a7 - 0.3, e.a7), T + i);
      const pp = papi(d, T);
      pv.tete = [pp ? vers(p, PI, pp.p, 1.2) : 0, 0.05, 0];
      out.push(ac(`voisin${i}`, "voisin", p, PI, pv, F("doux", "doux", "sourire", [0, 0]), { v: i }));
    }
  }
  if (l === "chantier") {
    // deux ouvriers à genoux au fond du bassin vide, ils posent les carreaux de l'È
    const n = carreauxPoses(d, T);
    const cs = carreaux();
    const dernier = cs[Math.max(0, n - 1)];
    for (let i = 0; i < 2; i++) {
      const g = (T - cut(d, 6, 9)) * 3.1 + i * 1.7;
      const k = 0.5 + 0.5 * Math.sin(g);
      const pose = aGenoux(T, k, i);
      // ils restent autour de l'È (jamais devant la caméra du souvenir, plus au sud)
      const zE = Math.min(Math.max(dernier?.z ?? zLettre(2), zLettre(2) - 1.0), zLettre(2) + 1.0);
      const p: V3 = [X6 + (i === 0 ? -1.75 : 1.75), FOND_Y, zE + (i === 0 ? -0.3 : 0.6)];
      out.push(ac(`ouvrier${i}`, "ouvrier", p, i === 0 ? PI / 2 : -PI / 2, pose, F("plisse", "plat", "serre", [0, 0.5]), { v: i, tient: ["carreau"] }));
    }
  }
  return out;
}
/** Chantier (S7) : nombre de carreaux des lettres déjà posés (I, N et une partie de l'È ; l'È se remplit sous nos yeux). */
export function carreauxPoses(d: DonneesP, T: number): number {
  const cs = carreaux();
  const debutE = cs.findIndex((c) => c.lettre === 2);
  const finE = cs.findIndex((c) => c.lettre === 3);
  const k = borne((T - cut(d, 6, 9)) / (cut(d, 6, 16) - cut(d, 6, 9)));
  return Math.round(mel(debutE + 3, finE - 4, k));
}

/** Tous les personnages présents à l'instant T. */
export function acteurs(d: DonneesP, T: number): Act[] {
  const out: Act[] = [];
  for (const a of [ines(d, T), papi(d, T), acteurMaitre(d, T), collegue(d, T)]) if (a) out.push(a);
  out.push(...figurants(d, T));
  return out;
}
export function acteur(d: DonneesP, T: number, id: string): Act | undefined {
  if (id === "ines") return ines(d, T) ?? undefined;
  if (id === "papi") return papi(d, T) ?? undefined;
  if (id === "maitre") return acteurMaitre(d, T) ?? undefined;
  return acteurs(d, T).find((a) => a.id === id);
}
/** Nageurs à la surface (sillages dans l'eau) : centre, force. */
export function sillages(d: DonneesP, T: number): Array<[number, number, number]> {
  const out: Array<[number, number, number]> = [];
  for (const a of acteurs(d, T)) {
    if (a.sousEau) continue;
    const y = a.p[1];
    if (a.rx && Math.abs(a.rx - PI / 2) < 0.01 && y > EAU_Y - 0.4) out.push([a.p[0] + Math.sin(a.ry) * 1.4 * (a.ech ?? ECH), a.p[2] + Math.cos(a.ry) * 1.4 * (a.ech ?? ECH), 1]);
    else if (!a.rx && y < EAU_Y - 0.5) out.push([a.p[0], a.p[2], 0.45]);
  }
  return out;
}
void PANNEAU;
void VITRINE;
void REVERBERES;
void RUE;
void leveYeux;

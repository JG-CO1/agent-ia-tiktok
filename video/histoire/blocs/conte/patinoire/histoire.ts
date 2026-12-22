/**
 * « Dans cette patinoire, si tu patines seule, une deuxième trace apparaît à côté de la tienne » (patinoire, lot 33 A) — l'histoire, image
 * par image. Fichier PUR (aucun DOM, aucun tsx : chargé par node pour les sons).
 * TOUT est calé sur les mots de la voix : `t(d, s, k)` = début RÉEL du mot k de la scène s ; `cut(d, s, k)` = instant de la coupe du plan qui
 * démarre sur ce mot (minutage − 0,06 s). Aucun temps absolu écrit en dur.
 *
 * Lumières : `soir` (ampoules chaudes, S1–S2), `matin` (aube pâle, fin de S2), `souvenir` (doré, S3), `maison` (couloir gris-bleu, S4),
 * `suite` (hier soir, S5 et début de S6 : les rangées s'éteignent une à une), `noir` (clair de lune puis projecteur doux, S6–S9), `secret`
 * (les nuits de Lou, montage de S8), `aube` (matin doré et rose, S9).
 * Le twist (Lou sur la chaise jaune à lames) n'est jamais montré avant S7 ; jusqu'à son freinage, elle n'est qu'une silhouette.
 */
import type { Minutage, RecitBlocs } from "../../decoupage";
import type { DonneesConte } from "../lib";
import { F, type Face } from "../projection/toile";
import {
  C7, CH_MINI, COTE_JADE, COTE_LOU, DEMI, ECH_GARDIEN, ECH_JADE, ECH_LOU, JADE7, JADE8, LOOP, LOU7, MAIN, MX, OFF, P_MINI, PANCARTE, RANGEES, SALLE, SOUV, en, sPres, type Chemin, type V3,
} from "./monde";
import {
  G, H_CHAISE, HANCHE, PI, accroupi, arabesque, assiseGlace, borne, centreTete, debout, fen, freine, k01, marche, mel, mixM, mixP, nonTete, parTerre, patine, surChaise, surFauteuil, sursaut, tend, vise,
  type Pose,
} from "./poses";

export type DonneesP = DonneesConte & {
  dec: number;
  mw: Array<Array<[number, number]>>;
  rep: Array<{ qui: string; mots: Array<[number, number]> }>;
};
export const C_ = (c: { data: unknown }) => c.data as DonneesP;
export function completer(base: DonneesConte, r: RecitBlocs, m: Minutage): DonneesP {
  const dec = -((r as unknown as { decalage_mots?: number }).decalage_mots ?? 0);
  const mw: DonneesP["mw"] = m.scenes.map(() => []);
  for (const w of m.mots) (mw[w.scene] ??= []).push([w.debut + dec, w.fin + dec]);
  const rep = ((m as unknown as { repliques?: Array<{ qui: string; mot0: number; mot1: number }> }).repliques ?? []).map((q) => ({
    qui: q.qui,
    mots: m.mots.slice(q.mot0, q.mot1 + 1).map((w) => [w.debut + dec, w.fin + dec] as [number, number]),
  }));
  return { ...base, dec, mw, rep };
}
/** Début réel du mot k de la scène s. */
export const t = (d: DonneesP, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[0] ?? 0;
/** Instant de la coupe d'un plan qui démarre sur le mot [s, k]. */
export const cut = (d: DonneesP, s: number, k: number) => (s === 0 && k === 0 ? 0 : t(d, s, k) - d.dec - 0.06);
/** Ouverture de la bouche (0..1) de `qui` à l'instant T. */
export function parle(d: DonneesP, T: number, qui: string): number {
  for (const r of d.rep) {
    if (r.qui !== qui) continue;
    for (const [a, b] of r.mots) if (T >= a - 0.03 && T <= b + 0.02) return Math.round((0.35 + 0.45 * Math.abs(Math.sin((T - a) * 17))) * 10) / 10;
  }
  return 0;
}

// ================================================================== Instants clés (tous des mots)
function calcule(d: DonneesP) {
  const c = (s: number, k: number) => cut(d, s, k);
  const w = (s: number, k: number) => t(d, s, k);
  return {
    /** S1 : Jade s'arrête et se retourne ; le gardien secoue la tête */
    stop1: w(0, 10) + 0.45,
    interdit1: w(0, 19),
    /** S3 : les mains se lâchent, elles glissent ; Jade se relève */
    lache3: w(2, 16) - 0.2,
    tombe3: w(2, 17) - 0.05,
    releve3: w(2, 21),
    /** S4 : Lou ferme la porte */
    ferme4: w(3, 13) - 0.05,
    clos4: w(3, 15) + 0.2,
    /** S5 : Jade passe le portillon ; l'arrêt devant l'étoile de glace ; elle repart */
    glace5: w(4, 3) - 0.35,
    etoile5: c(4, 15) + 1.0,
    repart5: c(4, 19),
    /** S6 : extinction des rangées (la première, le pas) ; Jade s'arrête */
    off6: w(5, 5) - 0.3,
    pas6: 0.23,
    stop6: w(5, 6) + 0.1,
    lames6: w(5, 13),
    /** S7 : la silhouette traverse le rayon de lune ; elle freine ; la lumière sur Lou (STING) */
    rayon7: w(6, 1) + 0.25,
    frein7: c(6, 18) + 0.42,
    revele7: c(6, 18) + 0.5,
    parle7: w(6, 19),
    /** S8 : le gardien ouvre ; plante la pancarte ; Lou par terre ; elle remonte */
    ouvre8: w(7, 6) - 0.1,
    plante8: w(7, 8) + 0.35,
    tombe8: c(7, 11),
    remonte8: c(7, 11) + 0.75,
    /** S9 : la main ; les traces ; la question */
    main9: w(8, 5) + 0.15,
    traces9: w(8, 16),
    question9: w(8, 21),
    fin: d.fin,
  };
}
export type Ev = ReturnType<typeof calcule>;
const memoEv = new WeakMap<DonneesP, Ev>();
export const E = (d: DonneesP): Ev => {
  let x = memoEv.get(d);
  if (!x) memoEv.set(d, (x = calcule(d)));
  return x;
};

// ================================================================== Ambiances
export type Amb = "soir" | "matin" | "souvenir" | "maison" | "suite" | "noir" | "secret" | "aube";
export function ambiance(d: DonneesP, T: number): Amb {
  if (T < cut(d, 1, 9)) return "soir";
  if (T < cut(d, 2, 0)) return "matin";
  if (T < cut(d, 3, 0)) return "souvenir";
  if (T < cut(d, 4, 0)) return "maison";
  if (T < cut(d, 5, 9)) return "suite";
  if (T < cut(d, 7, 4)) return "noir";
  if (T < cut(d, 7, 14)) return "secret";
  if (T < cut(d, 7, 19)) return "noir";
  if (T < cut(d, 8, 0)) return "secret";
  if (T < cut(d, 8, 7)) return "noir";
  return "aube";
}
/** Allumage (0..1) de la rangée de guirlandes i (0 = nord … 5 = sud). */
export function rangee(d: DonneesP, T: number, i: number): number {
  const a = ambiance(d, T);
  const e = E(d);
  if (a === "soir") return 1;
  if (a === "souvenir") return 0.8;
  if (a === "secret") return 0.55;
  if (a === "suite") {
    const x = T - (e.off6 + i * e.pas6);
    if (x < 0) return 0.95;
    // un dernier sursaut du filament
    return x < 0.05 ? 0.2 : x < 0.09 ? 0.6 : 0;
  }
  return 0;
}
/** Le projecteur doux sur Lou (S7, après le freinage) : 0..1. */
export function projecteur(d: DonneesP, T: number): number {
  if (ambiance(d, T) !== "noir") return 0;
  return T < cut(d, 7, 0) ? k01(T, E(d).revele7 - 0.04, E(d).revele7 + 0.22) : 1;
}

// ================================================================== Courses (longueurs d'arc)
/** Distance restante avant l'arrêt : `x` = temps restant, vitesse `v`, freinage pendant `w` secondes. */
const reste = (x: number, v: number, w: number) => (x <= 0 ? 0 : x > w ? v * (x - w / 2) : (v * x * x) / (2 * w));
/** S1 : l'arrêt de Jade (milieu de la piste). */
export const S_STOP1 = sPres(MAIN, 7.2, 6.0);
const S_ARAB = sPres(MAIN, 8.4, -11.6);
/** S2 : là où elle s'accroupit (les lignes passent devant elle). */
export const S_MATIN = sPres(MAIN, 3.0, 10.2);
/** S5 : les chutes (étoiles de glace) sur la deuxième trace. */
export const S_ETOILE = sPres(MAIN, 9.4, 3.2);
export const S_ETOILE2 = sPres(MAIN, -7.0, 21.2);
/** S1 : longueur d'arc de Jade ; tête de la deuxième trace. */
const s1 = (d: DonneesP, T: number) => S_STOP1 - reste(E(d).stop1 - T, 4.6, 1.3);
function tete1(d: DonneesP, T: number): number {
  const e = E(d);
  const s = s1(d, T);
  return s - mel(3.4, 1.7, k01(T, cut(d, 0, 7) - 0.4, e.stop1 + 0.5));
}
/** S7 : longueur d'arc de Lou sur le cercle C7 (elle freine au bout). */
const V7 = 4.4;
export const s7 = (d: DonneesP, T: number) => C7.L - reste(E(d).frein7 - T, V7, 0.6);
/** Le rayon de lune, exactement là où la silhouette passera. */
export function rayonLune(d: DonneesP): V3 {
  return en(C7, s7(d, E(d).rayon7)).p;
}
/** S5 et S6 : Jade suit les deux lignes. */
function s5(d: DonneesP, T: number): number {
  const e = E(d);
  if (T < cut(d, 4, 5)) return mel(-0.3, 5.5, borne((T - e.glace5) / 1.5) ** 1.3);
  if (T < cut(d, 4, 10)) return sPres(MAIN, 5.6, 13.2) + 5.4 * (T - cut(d, 4, 5));
  if (T < cut(d, 4, 15)) return sPres(MAIN, -8.4, 14.6) + 5.2 * (T - cut(d, 4, 10));
  if (T < cut(d, 4, 19)) return S_ETOILE - 2.3 - reste(e.etoile5 - T, 4.6, 0.8);
  if (T < cut(d, 5, 0)) {
    const x = T - e.repart5;
    return S_ETOILE + 1.6 + 2.2 * x + 1.5 * x * x;
  }
  return MAIN.L - reste(e.stop6 - T, 4.2, 0.9);
}
/** S9 : le matin, sur la grande boucle. */
function s9(d: DonneesP, T: number): number {
  if (T < cut(d, 8, 13)) return sPres(LOOP, -10.4, -5) + 4.4 * (T - cut(d, 8, 7));
  if (T < cut(d, 8, 21)) return LOOP.L - 24 + 4.2 * (T - cut(d, 8, 13));
  return LOOP.L - 0.5 - reste(E(d).fin - 0.6 - T, 2.3, 1.6);
}
/** S8, montage : Lou suit la trace de Jade, vue d'en haut. */
const s8 = (d: DonneesP, T: number) => sPres(MAIN, 6.8, 6.4) + 5.2 * (T - cut(d, 7, 19));

// ================================================================== Acteurs
export type Role = "jade" | "lou" | "gardien";
export type Tient = "batons" | "patins" | "cles" | "echarpe";
export type Act = {
  id: string;
  role: Role;
  p: V3;
  ry: number;
  rx?: number;
  ech: number;
  pose: Pose;
  face: Face;
  ouv?: number;
  /** patins aux pieds (blancs, lames) */
  patins?: boolean;
  sur?: "chaise" | "fauteuil";
  tient?: Tient[];
  /** 0..1 : assombrie jusqu'à la silhouette */
  sombre?: number;
  /** vitesse (0..1) : la queue-de-cheval et l'écharpe volent */
  vent?: number;
  souffle?: number;
};
const Y_LAME = 0.11;
const dirRy = (a: V3, b: V3) => Math.atan2(b[0] - a[0], b[2] - a[2]);
export function melA(a: number, b: number, k: number): number {
  let x = b - a;
  while (x > PI) x -= 2 * PI;
  while (x < -PI) x += 2 * PI;
  return a + x * k;
}
/** Lacet de la tête pour regarder `cible`, borné. */
export function vers(p: V3, ry: number, cible: V3, max = 1.1): number {
  let a = dirRy(p, cible) - ry;
  while (a > PI) a -= 2 * PI;
  while (a < -PI) a += 2 * PI;
  return Math.max(-max, Math.min(max, a));
}
const jadeA = (p: V3, ry: number, pose: Pose, face: Face, o: Partial<Act> = {}): Act => ({ id: "jade", role: "jade", p: [p[0], Y_LAME, p[2]], ry, pose, face, ech: ECH_JADE, patins: true, ...o });
const louA = (p: V3, ry: number, pose: Pose, face: Face, o: Partial<Act> = {}): Act => ({ id: "lou", role: "lou", p, ry, pose, face, ech: ECH_LOU, ...o });
const mainsJointes = (j: Act, l: Act, k: number, haut = 0.95): void => {
  // la main droite de Jade et la main gauche de Lou se rejoignent au milieu
  if (k <= 0.001) return;
  const lc = l.p;
  const m: V3 = [(j.p[0] * 0.5 + lc[0] * 0.5), haut, (j.p[2] + lc[2]) / 2];
  const av = 0.12;
  m[0] += Math.sin(j.ry) * av;
  m[2] += Math.cos(j.ry) * av;
  j.pose = { ...j.pose, bd: mixM(j.pose.bd, vise(j.p, j.ry, j.pose, j.ech, -1, m), k) };
  l.pose = { ...l.pose, bg: mixM(l.pose.bg, vise(l.p, l.ry, l.pose, l.ech, 1, m), k) };
};

// ---------------------------------------------------------------- JADE
function jade(d: DonneesP, T: number): Act | null {
  const e = E(d);
  const amb = ambiance(d, T);
  // ------------------------------------------------------------ S1 : elle patine seule ; elle se retourne : personne
  if (T < cut(d, 1, 0)) {
    const q = en(MAIN, s1(d, T));
    const tourne = k01(T, e.stop1 - 0.45, e.stop1 + 0.1);
    const amp = 1 - k01(T, e.stop1 - 1.2, e.stop1 - 0.3);
    let pose = freine(patine(T * 4.6, amp), tourne * (1 - k01(T, e.stop1 + 0.2, e.stop1 + 0.7)));
    pose = mixP(pose, debout(T, 1), k01(T, e.stop1 + 0.2, e.stop1 + 0.7));
    if (T > e.stop1) pose.tete = [0.55 * Math.sin((T - e.stop1) * 3.4) * k01(T, e.stop1 + 0.35, e.stop1 + 0.7), 0.22 * (1 - k01(T, e.stop1 + 0.4, e.stop1 + 0.7)), 0];
    const face = tourne > 0.5 ? F("peur", "inquiet", "o", [0, 0]) : F("normal", "doux", "doux", [0, 0]);
    return jadeA(q.p, melA(q.ry, q.ry + PI * 0.97, tourne), pose, face, { vent: amp, souffle: tourne });
  }
  // ------------------------------------------------------------ S2 : l'arabesque du soir ; le matin, accroupie devant les lignes
  if (T < cut(d, 1, 9)) {
    const c0 = cut(d, 1, 0);
    const q = en(MAIN, S_ARAB + 4.6 * (T - c0));
    const k = fen(T, c0 + 0.25, c0 + 0.8, cut(d, 1, 6) + 0.5, cut(d, 1, 9));
    const pose = arabesque(patine(T * 4.4, 0.8), k);
    pose.tete = [0.55 * (1 - k), pose.tete?.[1] ?? 0, 0];
    return jadeA(q.p, q.ry, pose, F("ferme", "doux", "sourire", [0, 0]), { vent: 1 });
  }
  if (amb === "matin") {
    const q = en(MAIN, S_MATIN);
    const p: V3 = [q.p[0] - 1.25, 0, q.p[2] - 2.1];
    if (T < cut(d, 1, 23)) {
      // vue d'en haut : elle s'avance vers les lignes
      const k = k01(T, cut(d, 1, 9), cut(d, 1, 23));
      const pose = patine(T * 3, 0.4);
      pose.tete = [0, 0.35, 0];
      return jadeA([p[0] + 0.2, 0, mel(p[2] - 6.5, p[2], k)], 0, pose, F("grand", "inquiet", "o", [0, 0.4]), { vent: 0.3 });
    }
    const pose = accroupi(T, 1);
    const doigt: V3 = [q.p[0] - OFF + 0.05 + 0.2 * Math.sin(T * 1.6), 0.06, p[2] + 0.95 + 0.22 * Math.sin(T * 2.1)];
    pose.bd = vise([p[0], Y_LAME, p[2]], 0, pose, ECH_JADE, -1, doigt);
    const non = T >= cut(d, 1, 28);
    pose.tete = [0, non ? mel(0.3, -0.18, k01(T, t(d, 1, 29), t(d, 1, 31))) : 0.42, 0];
    return jadeA(p, 0, pose, non ? F("grand", "inquiet", "serre", [0, 0.1]) : F("grand", "inquiet", "o", [0, 0.5]), { souffle: 0.7 });
  }
  // ------------------------------------------------------------ S3 : le souvenir
  if (amb === "souvenir") return souvenir(d, T).jade;
  // ------------------------------------------------------------ S4 : la maison
  if (amb === "maison") {
    if (T < cut(d, 3, 5)) return null;
    if (T < cut(d, 3, 16)) {
      const p: V3 = [MX - 0.95, 0, -2.9];
      let pose = tend(debout(T, 2), k01(T, cut(d, 3, 5) + 0.15, cut(d, 3, 5) + 0.6) * (1 - k01(T, e.clos4 - 0.5, e.clos4 + 0.1)), "d", 0.1);
      pose = { ...pose, tete: [0.1, 0.05 + 0.25 * k01(T, e.ferme4, e.clos4), 0] };
      const j = jadeA(p, dirRy(p, [MX + 0.1, 0, -7.6]), pose, F("doux", "inquiet", T < e.ferme4 ? "ouvert" : "triste", [0, 0]), { patins: false, tient: ["patins"] });
      j.p = [p[0], 0, p[2]];
      return j;
    }
    const pose = parTerre(T, 0.3, 1);
    pose.torse = -0.06;
    pose.tete = [0.1, mel(0.1, 0.38, k01(T, cut(d, 3, 16) + 0.2, cut(d, 3, 16) + 1.0)), 0.06];
    const j = jadeA([MX + 0.1, 0, -6.35], 0, pose, F("triste", "triste", "triste", [0, 0.35], true), { patins: false });
    j.p = [MX + 0.1, 0, -6.35];
    return j;
  }
  // ------------------------------------------------------------ S5 et début de S6 : elle suit les deux lignes
  if (amb === "suite") {
    if (T < e.glace5) {
      // elle regarde la pancarte en passant, puis franchit le portillon
      const k = borne((T - cut(d, 4, 0)) / Math.max(0.1, e.glace5 - cut(d, 4, 0)));
      const z = mel(30.0, 26.9, k);
      const pose = marche((30 - z) * 2.7, 0.7);
      pose.tete = [0.75 * fen(k, 0.1, 0.35, 0.6, 0.95), 0, 0];
      const a = jadeA([7.6, 0, z], PI, pose, F("normal", "fronce", "serre", [0.4, 0]), {});
      return a;
    }
    const s = s5(d, T);
    const p1 = T < cut(d, 4, 5);
    const q = en(MAIN, s, p1 ? OFF * k01(s, 1, 6) : OFF);
    let amp = 1;
    let face = F("normal", "fronce", "serre", [0, 0.2]);
    let ry = q.ry;
    if (T >= cut(d, 4, 15) && T < cut(d, 4, 19)) amp = 1 - k01(T, e.etoile5 - 0.7, e.etoile5);
    if (T >= cut(d, 5, 0)) amp = 1 - k01(T, e.stop6 - 0.8, e.stop6);
    let pose = patine(T * 5.0 + 1, amp);
    if (T >= cut(d, 4, 15) && T < cut(d, 4, 19)) {
      pose = freine(pose, 0.6 * fen(T, e.etoile5 - 0.5, e.etoile5 - 0.2, e.etoile5 + 0.1, e.etoile5 + 0.5));
      pose.tete = [0, mel(0, 0.42, k01(T, e.etoile5 - 0.3, e.etoile5 + 0.1)), 0];
      face = F("triste", "inquiet", "o", [0, 0.4]);
    }
    if (T >= cut(d, 5, 0)) {
      face = F("peur", "inquiet", "o");
      ry = melA(ry, PI, k01(T, e.stop6 - 0.8, e.stop6));
      const haut = k01(T, e.off6, e.off6 + 0.4) * (1 - k01(T, e.off6 + 1.4, e.off6 + 1.8));
      pose.tete = [0.25 * Math.sin((T - e.off6) * 4) * haut, -0.3 * haut, 0];
      pose.torse = (pose.torse ?? 0) - 0.1 * sursaut(T, e.off6 + 0.05);
    }
    return jadeA(q.p, ry, pose, face, { vent: amp, souffle: 0.5 });
  }
  // ------------------------------------------------------------ S6–S7 : figée dans le noir
  if (amb === "noir") {
    if (T < cut(d, 7, 0)) {
      const pose = debout(T, 1);
      const peur = 0.02 * Math.sin(T * 21);
      pose.torse = 0.03 + peur * 0.4;
      pose.bg = [-0.35, 0.25, -0.9];
      pose.bd = [-0.35, 0.25, -0.9];
      // la tête suit le bruit des lames
      if (T < cut(d, 6, 0)) pose.tete = [T >= cut(d, 5, 14) ? 0.3 * k01(T, t(d, 5, 14), t(d, 5, 15) + 0.2) : 0.8 * Math.sin((T - cut(d, 5, 9)) * 2.6), 0, 0];
      else pose.tete = [vers(JADE7, PI, en(C7, s7(d, T)).p, 0.9), 0, 0];
      return jadeA(JADE7, PI, pose, F("peur", "inquiet", "o", [T >= cut(d, 5, 14) && T < cut(d, 6, 0) ? mel(-0.6, 0.7, k01(T, t(d, 5, 15) - 0.1, t(d, 5, 15) + 0.4)) : 0, 0]), { souffle: 1 });
    }
    // S8–S9 : elle rejoint Lou
    const k = T < cut(d, 7, 4) ? mel(0.45, 1, k01(T, cut(d, 7, 0) - 0.4, cut(d, 7, 0) + 0.85)) : 1;
    const p: V3 = [mel(JADE7[0], JADE8[0], k), 0, mel(JADE7[2], JADE8[2], k)];
    const ryF = -0.62;
    const pose = mixP(patine(T * 4, 0.4), debout(T, 1), k01(k, 0.8, 1));
    const dos = k < 0.98 ? PI + 0.35 : ryF;
    void dos;
    const ry = T < cut(d, 7, 4) ? melA(-PI * 0.75, ryF, k01(T, cut(d, 7, 0) + 0.15, cut(d, 7, 0) + 0.8)) : ryF;
    const tl = vers(p, ry, LOU7, 0.8);
    pose.tete = [tl * 0.7, 0.16, 0];
    let face = F("grand", "haut", "ouvert", [-0.4, 0.2], true);
    if (T >= cut(d, 7, 14)) face = F("triste", "triste", "doux", [-0.4, 0.2], true);
    if (T >= cut(d, 8, 0)) face = T < e.main9 ? F("doux", "triste", "doux", [-0.4, 0.2], true) : F("normal", "doux", "sourire", [-0.3, 0.1], true);
    return jadeA(p, ry, pose, face, { souffle: 0.4 });
  }
  if (amb === "secret") return null;
  // ------------------------------------------------------------ S9 : le matin
  const q = en(LOOP, s9(d, T), COTE_JADE);
  const fin = T >= cut(d, 8, 21);
  const amp = fin ? 0.6 * (1 - k01(T, e.fin - 1.8, e.fin - 0.6)) : 0.75;
  const pose = patine(T * 4.2, amp);
  pose.tete = [-0.45, 0.05, 0];
  return jadeA(q.p, q.ry, pose, F("normal", "doux", "sourire", [-0.4, 0.1]), { vent: 0.8 });
}
// ---------------------------------------------------------------- Le souvenir (S3) : les deux sœurs
function souvenir(d: DonneesP, T: number): { jade: Act; lou: Act } {
  const e = E(d);
  const c0 = cut(d, 2, 0);
  const V = 4.0;
  const x = T - e.lache3;
  const s = sPres(SOUV, 2.6, -13.5) + V * (Math.min(T, e.lache3) - c0) + (x > 0 ? V * 0.62 * (1 - Math.exp(-x / 0.62)) : 0);
  const assise = k01(T, e.lache3 + 0.12, e.tombe3 + 0.25);
  const ecart = 0.55 * (1 - Math.exp(-Math.max(0, x) / 0.5));
  const qj = en(SOUV, s, 0.76 + ecart);
  const ql = en(SOUV, s + 0.12, -0.76 - ecart);
  const joie = F("normal", "doux", "sourire", [-0.3, 0.1]);
  const ph = T * 4.2;
  let pj = patine(ph, 0.8 * (1 - assise));
  let pl = patine(ph + 0.4, 0.8 * (1 - assise));
  pj.tete = [-0.4, 0.12, 0];
  pl.tete = [0.42 + 0.1 * Math.sin(T * 5), -0.2, 0.08 * Math.sin(T * 6)];
  if (assise > 0.001) {
    pj = mixP(pj, assiseGlace(T, 0), assise);
    pl = mixP(pl, assiseGlace(T, 2), assise);
  }
  // Jade se relève et tend la main
  const r = k01(T, e.releve3 - 0.75, e.releve3 + 0.1);
  let ryJ = qj.ry + 0.5 * assise;
  const ryL = ql.ry - 0.25 * assise;
  let faceJ = joie;
  let faceL = F("normal", "haut", "ouvert", [0.4, -0.1]);
  if (x > -0.05) {
    faceJ = F("grand", "haut", "o");
    faceL = F("grand", "haut", "o");
  }
  const pJ: V3 = [qj.p[0], 0, qj.p[2]];
  if (r > 0.001) {
    pj = mixP(pj, debout(T, 1), r);
    ryJ = melA(ryJ, dirRy(pJ, ql.p) + 0.55, r);
    pj.torse = 0.2 * r;
    pj.tete = [-0.45 * r, 0.3 * r, 0];
    faceJ = F("doux", "inquiet", "o", [-0.3, 0.3]);
  }
  if (T >= cut(d, 2, 18)) {
    pl.tete = [mel(0, 0.7, r), -0.25 * r, 0];
    faceL = F("triste", "inquiet", "serre", [0.4, -0.3]);
  }
  const J = jadeA(pJ, ryJ, pj, faceJ, { vent: 0.9 * (1 - assise) });
  const L = louA([ql.p[0], Y_LAME, ql.p[2]], ryL, pl, faceL, { patins: true, vent: 0.9 * (1 - assise) });
  if (assise > 0.5) L.p = [ql.p[0], Y_LAME * (1 - assise), ql.p[2]];
  mainsJointes(J, L, 1 - k01(T, e.lache3 - 0.05, e.lache3 + 0.2), 0.92);
  if (r > 0.3) {
    const cible: V3 = [mel(pJ[0], ql.p[0], 0.62), 1.0, mel(pJ[2], ql.p[2], 0.62)];
    J.pose = { ...J.pose, bd: mixM(J.pose.bd, vise(J.p, J.ry, J.pose, J.ech, -1, cible), k01(T, e.releve3 - 0.2, e.releve3 + 0.3)) };
  }
  return { jade: J, lou: L };
}

// ---------------------------------------------------------------- LOU
/** Position et cap de Lou sur sa chaise dans le noir (S7). */
export function lou7(d: DonneesP, T: number): { p: V3; ry: number } {
  const e = E(d);
  const q = en(C7, s7(d, T));
  return { p: q.p, ry: melA(q.ry, 0.02, k01(T, e.frein7 - 0.42, e.frein7 + 0.06)) };
}
function lou(d: DonneesP, T: number): Act | null {
  const e = E(d);
  const amb = ambiance(d, T);
  if (amb === "souvenir") return souvenir(d, T).lou;
  if (amb === "maison") {
    if (T >= cut(d, 3, 16)) return null;
    const p1 = T < cut(d, 3, 5);
    const recul = k01(T, e.ferme4 - 0.35, e.clos4);
    const z = p1 ? mel(-5.3, -4.7, k01(T, cut(d, 3, 0), cut(d, 3, 5))) : mel(-7.7, -9.3, recul);
    const pose = surFauteuil(p1 ? T * 2.4 : -T * 5, p1 ? 0.8 : recul > 0.01 ? 0.8 : 0);
    pose.tete = p1 ? [0.1, 0.22, 0] : [mel(0.0, 0.65, k01(T, t(d, 3, 9), t(d, 3, 11))), 0.18, 0];
    const face = p1 ? F("triste", "triste", "serre", [0.1, 0.3]) : T < t(d, 3, 9) ? F("normal", "inquiet", "serre", [0, 0]) : F("triste", "fronce", "serre", [0.5, 0.3]);
    return louA([MX + (p1 ? 0.2 : 0), 0, z], p1 ? 0.12 : 0, pose, face, { sur: "fauteuil" });
  }
  if (amb === "noir") {
    if (T < cut(d, 6, 0)) return null;
    if (T < cut(d, 7, 0)) {
      const q = lou7(d, T);
      const f = k01(T, e.frein7 - 0.4, e.frein7);
      const sombre = 1 - k01(T, e.revele7 - 0.04, e.revele7 + 0.2);
      let pose = surChaise(T * 6.2, 1 - f);
      if (f > 0) {
        // essoufflée, fière : bâtons plantés, le menton haut
        const s = Math.sin((T - e.frein7) * 6.5) * 0.035;
        const repos: Pose = { ...surChaise(0, 0), torse: 0.06 + s, bg: [-0.55, 0.42, -0.75], bd: [-0.55, 0.42, -0.75], tete: [0, -0.16, 0] };
        pose = mixP(pose, repos, f);
      }
      const ou = parle(d, T, "lou");
      let face = F("normal", "fronce", "ouvert", [0, 0]);
      if (T >= e.parle7 - 0.1) face = T < t(d, 6, 24) ? F("normal", "fronce", "serre", [0, 0]) : F("normal", "inquiet", "doux", [0.1, 0.1]);
      if (T >= t(d, 6, 28) + 0.35) face = F("normal", "doux", "sourire", [0, 0]);
      if (T >= e.parle7) pose.tete = [0.1 * Math.sin((T - e.parle7) * 3.2), -0.14 + 0.06 * Math.sin((T - e.parle7) * 5), 0.07];
      if (T >= t(d, 6, 22) && T < t(d, 6, 26)) pose.bd = mixM(pose.bd, [-1.15, 0.05, -0.55], fen(T, t(d, 6, 22), t(d, 6, 23), t(d, 6, 25), t(d, 6, 26)));
      return louA(q.p, q.ry, pose, face, { sur: "chaise", tient: ["batons"], sombre, ouv: ou, vent: 1 - f, souffle: f });
    }
    const pose: Pose = { ...surChaise(0, 0), torse: 0.05, bg: [-0.55, 0.35, -0.8], bd: [-0.55, 0.35, -0.8] };
    const ry = 0.55;
    pose.tete = [vers(LOU7, ry, JADE8, 0.8) * 0.75, -0.22, 0];
    let face = F("normal", "inquiet", "serre", [0.4, -0.2]);
    if (T >= cut(d, 7, 14)) face = F("normal", "doux", "sourire", [0.4, -0.2]);
    if (T >= cut(d, 8, 0)) face = T < e.main9 ? F("doux", "haut", "o", [0.4, -0.2]) : F("normal", "doux", "sourire", [0.4, -0.2]);
    return louA(LOU7, ry, pose, face, { sur: "chaise", tient: T < cut(d, 8, 0) ? ["batons"] : [], souffle: 0.4 });
  }
  if (amb === "secret") {
    if (T < cut(d, 7, 8)) {
      // le gardien lui ouvre : elle entre dans son fauteuil
      const k = k01(T, e.ouvre8 - 0.1, cut(d, 7, 8) + 0.3);
      const pose = surFauteuil(T * 6, 0.9);
      pose.tete = [0.25, -0.1, 0];
      return louA([PORTE_X, 0, mel(SALLE.z1 + 0.9, SALLE.z1 - 3.0, k)], PI, pose, F("normal", "haut", "sourire", [0.3, 0]), { sur: "fauteuil" });
    }
    if (T < cut(d, 7, 11)) {
      // au loin, derrière la pancarte : elle s'entraîne
      const x = T - cut(d, 7, 8);
      const pose = surChaise(T * 6, 1);
      return louA([3.4 + 2.0 * x, 0, 19.5], PI / 2 - 0.35, pose, F("normal", "fronce", "serre"), { sur: "chaise", tient: ["batons"], vent: 0.7 });
    }
    if (T < cut(d, 7, 14)) {
      // tombée, assise par terre à côté de la chaise renversée ; elle rit, la redresse
      const k = k01(T, e.remonte8 - 0.1, e.remonte8 + 0.5);
      const pose = assiseGlace(T, 1);
      pose.tete = [mel(0.1, -0.75, k), mel(-0.25, 0, k), 0.12 * Math.sin(T * 9) * (1 - k)];
      pose.torse = -0.1 + 0.05 * Math.sin(T * 13) * (1 - k) + 0.25 * k;
      pose.bd = mixM(pose.bd, [-1.15, 0.65, -0.3], k);
      return louA([CHUTE8[0], 0, CHUTE8[2]], 0.15, pose, k < 0.5 ? F("normal", "haut", "ouvert") : F("normal", "fronce", "sourire", [-0.6, 0]), {});
    }
    const q = en(MAIN, s8(d, T), OFF);
    return louA(q.p, q.ry, surChaise(T * 6, 1), F("normal", "fronce", "sourire"), { sur: "chaise", tient: ["batons"], vent: 0.8 });
  }
  if (amb === "aube") {
    const q = en(LOOP, s9(d, T), COTE_LOU);
    const pose = surChaise(T * 3.1, 0.55);
    pose.tete = [0.45, -0.2, 0.05 * Math.sin(T * 5)];
    return louA(q.p, q.ry, pose, F("normal", "haut", T % 1.6 < 0.8 ? "ouvert" : "sourire", [0.4, -0.1]), { sur: "chaise", tient: [], vent: 0.8 });
  }
  return null;
}
export const PORTE_X = 0.4;
/** S8 : l'endroit de la petite chute de Lou (sur la glace, près des gradins). */
export const CHUTE8: V3 = [-3.4, 0, 6.5];

// ---------------------------------------------------------------- LE GARDIEN
/** La surfaceuse : garée derrière la balustrade ; sur la glace au matin de S9 (il l'a arrêtée). */
export function surfaceuse(d: DonneesP, T: number): { p: V3; ry: number } {
  if (ambiance(d, T) === "aube") return { p: [1.9, 0, 8.2], ry: -0.35 };
  return { p: [-19.4, 0, 30], ry: PI * 0.75 };
}
const SIEGE_SURF: V3 = [0, 1.62, -1.15];
function gardien(d: DonneesP, T: number): Act | null {
  const e = E(d);
  const amb = ambiance(d, T);
  const g = (p: V3, ry: number, pose: Pose, face: Face, o: Partial<Act> = {}): Act => ({ id: "gardien", role: "gardien", p, ry, pose, face, ech: ECH_GARDIEN, tient: ["cles"], ...o });
  if (amb === "soir") {
    if (T < cut(d, 0, 16)) return null;
    if (T < cut(d, 1, 0)) {
      const p: V3 = [PANCARTE[0] + 2.55, 0, PANCARTE[2] + 0.2];
      let pose = debout(T, 4);
      pose = nonTete(pose, k01(T, e.interdit1 - 0.5, e.interdit1 - 0.1), T);
      pose.bg = G.hanche();
      // il montre la pancarte
      pose.bd = mixM(pose.bd, [-0.75, 0.7, -0.3], k01(T, cut(d, 0, 16) + 0.05, cut(d, 0, 16) + 0.5));
      return g(p, -0.12, pose, F("normal", "fronce", "serre", [0, 0]));
    }
    // il ferme le portillon et s'éloigne
    const x = T - cut(d, 1, 0);
    const pose = marche(x * 4, 0.6);
    return g([9.5 - x * 1.0, 0, 28.6 + x * 0.6], -PI / 2 + 0.5, pose, F("normal", "doux", "doux"));
  }
  if (amb === "secret") {
    if (T < cut(d, 7, 8)) {
      const p: V3 = [PORTE_X - 2.3, 0, SALLE.z1 - 2.0];
      const pose = debout(T, 4);
      pose.bg = vise(p, PI * 0.93, pose, 1, 1, [PORTE_X - 1.2, 1.6, SALLE.z1 - 1.2]);
      pose.tete = [0.45, 0.15, 0];
      return g(p, PI * 0.93, pose, F("doux", "doux", "sourire", [0.4, 0.1]));
    }
    if (T < cut(d, 7, 11)) {
      // il plante la pancarte, puis un doigt sur la bouche : chut
      const p: V3 = [PANCARTE[0] + 2.45, 0, PANCARTE[2] + 0.35];
      const pose = debout(T, 4);
      const k = k01(T, e.plante8 + 0.15, e.plante8 + 0.55);
      const tape = Math.max(0, 1 - k);
      pose.bd = mixM(vise(p, -0.25, pose, 1, -1, [PANCARTE[0] + 0.7, 2.45 - 0.2 * Math.max(0, Math.sin((T - cut(d, 7, 8)) * 9)) * tape, PANCARTE[2] + 0.1]), vise(p, -0.25, pose, 1, -1, [p[0] - 0.18, 1.86, p[2] + 0.62]), k);
      pose.tete = [mel(-0.4, 0.05, k), 0.05, 0];
      return g(p, -0.25, pose, k > 0.5 ? F("normal", "haut", "doux", [0, 0]) : F("normal", "doux", "doux", [-0.4, 0]));
    }
    return null;
  }
  if (amb === "aube" && T >= cut(d, 8, 13)) {
    const s = surfaceuse(d, T);
    const c = Math.cos(s.ry);
    const n = Math.sin(s.ry);
    const [lx, ly, lz] = SIEGE_SURF;
    const p: V3 = [s.p[0] + lx * c + lz * n, ly - 0.72, s.p[2] - lx * n + lz * c];
    const pose: Pose = { y: 0.72 + 0.2 - HANCHE, torse: 0.0, tete: [0, 0, 0], jg: [-1.4, 0.05, 1.3], jd: [-1.4, 0.05, 1.3], bg: [-0.9, 0.1, -0.7], bd: [-0.5, 0.1, -0.9] };
    const j = en(LOOP, s9(d, T));
    pose.tete = [vers(p, s.ry, j.p, 1.1), 0.05, 0];
    // il soulève sa casquette / fait un signe
    pose.bd = mixM(pose.bd, [-2.75, 0.6, -0.25 + 0.25 * Math.sin(T * 7)], k01(T, e.question9 + 0.3, e.question9 + 0.8));
    return g(p, s.ry, pose, F("normal", "doux", "sourire", [0.2, 0]));
  }
  return null;
}
/** Tous les personnages présents à l'instant T. */
export function acteurs(d: DonneesP, T: number): Act[] {
  const out: Act[] = [];
  for (const a of [jade(d, T), lou(d, T), gardien(d, T)]) if (a) out.push(a);
  // S9 : main dans la main (et la main retrouvée)
  const j = out.find((a) => a.id === "jade");
  const l = out.find((a) => a.id === "lou");
  const amb = ambiance(d, T);
  if (j && l && amb === "aube") mainsJointes(j, l, 1, 1.02);
  if (j && l && amb === "noir" && T >= cut(d, 8, 0)) mainsJointes(j, l, k01(T, E(d).main9 - 0.75, E(d).main9), 1.05);
  return out;
}
export const acteur = (d: DonneesP, T: number, id: string): Act | undefined => acteurs(d, T).find((a) => a.id === id);
export const teteDe = (a: Act): V3 => centreTete(a.p, a.ry, a.pose, a.ech, a.rx ?? 0);

// ------------------------------------------------------------------ LA MINIATURE (scène dédiée : caméra au champ FOV_MINI)
/** (caméra : mini-1.json) Jade seule, tête à demi tournée vers son dos, yeux écarquillés. */
export function acteursMini(): Act[] {
  const pose = debout(0, 1);
  pose.tete = [0.34, 0.04, 0.05];
  return [jadeA(P_MINI, 0.12, pose, F("peur", "inquiet", "o", [0.75, 0.05]), { souffle: 2.6 })];
}
export const tracesMini = (): Trace[] => [{ ch: CH_MINI, a: 0, b: CH_MINI.L, off: 0, type: "lou", vif: 1.25 }];

// ================================================================== Objets mobiles
export type Chaise = { p: V3; ry: number; rz: number; lames: boolean; sombre?: number };
/** La (les) chaise(s) jaune(s) à lames. */
export function chaises(d: DonneesP, T: number): Chaise[] {
  const e = E(d);
  const out: Chaise[] = [];
  const l = lou(d, T);
  // la chaise reste dans l'ombre jusqu'à « Sur une chaise de cuisine jaune »
  if (l?.sur === "chaise") out.push({ p: l.p, ry: l.ry, rz: 0, lames: true, sombre: T >= cut(d, 6, 0) && T < cut(d, 6, 6) ? 0.94 : 0 });
  const amb = ambiance(d, T);
  if (amb === "secret" && T < cut(d, 7, 8)) out.push({ p: [PORTE_X + 1.75, 0, SALLE.z1 - 3.9], ry: PI + 0.5, rz: 0, lames: true });
  if (amb === "secret" && T >= cut(d, 7, 11) && T < cut(d, 7, 14)) {
    const k = k01(T, e.remonte8 + 0.1, e.remonte8 + 0.55);
    out.push({ p: [CHUTE8[0] - 1.35 - 0.2 * (1 - k), 0, CHUTE8[2] + 0.1], ry: 0.35, rz: mel(1.5, 0.12, k), lames: true });
  }
  return out;
}
/** Porte de la chambre de Lou : 0 = ouverte, 1 = fermée. */
export const porteLou = (d: DonneesP, T: number): number => (T < cut(d, 3, 5) ? 0 : k01(T, E(d).ferme4, E(d).clos4));
/** Porte d'entrée de la patinoire (S8) : 0 = fermée, 1 = ouverte. */
export const porteSud = (d: DonneesP, T: number): number => (ambiance(d, T) === "secret" && T < cut(d, 7, 8) ? k01(T, cut(d, 7, 4), E(d).ouvre8 + 0.15) : 0);

// ================================================================== Les traces dans la glace
export type Trace = {
  ch: Chemin;
  a: number;
  b: number;
  off: number;
  /** "jade" : une ligne ; "lou" : deux lignes fines */
  type: "jade" | "lou";
  /** éclat (1 = normal) */
  vif: number;
  /** trous (chutes) */
  trous?: Array<[number, number]>;
  /** la tête brille (elle est en train de se graver) */
  tete?: boolean;
};
const TROUS: Array<[number, number]> = [[S_ETOILE - 0.5, S_ETOILE + 1.1], [S_ETOILE2 - 0.5, S_ETOILE2 + 1.1]];
export function traces(d: DonneesP, T: number): Trace[] {
  const amb = ambiance(d, T);
  const out: Trace[] = [];
  const J = (b: number, a = 0, vif = 1): Trace => ({ ch: MAIN, a, b, off: 0, type: "jade", vif });
  if (amb === "soir") {
    if (T < cut(d, 1, 0)) {
      out.push(J(s1(d, T)));
      const h = tete1(d, T);
      out.push({ ch: MAIN, a: T < cut(d, 0, 7) ? Math.max(0, h - 13) : 0, b: h, off: OFF, type: "lou", vif: 1.7, tete: T < E(d).stop1 + 0.6 });
    } else out.push(J(S_ARAB + 4.6 * (T - cut(d, 1, 0))));
  } else if (amb === "matin") {
    out.push(J(MAIN.L), { ch: MAIN, a: 0, b: MAIN.L, off: OFF, type: "lou", vif: 1.35 });
  } else if (amb === "souvenir") {
    const e = E(d);
    const c0 = cut(d, 2, 0);
    const s = sPres(SOUV, 2.6, -13.5) + 4 * (Math.min(T, e.lache3) - c0);
    out.push({ ch: SOUV, a: 0, b: s, off: 0.76, type: "jade", vif: 0.8 }, { ch: SOUV, a: 0, b: s, off: -0.76, type: "jade", vif: 0.8 });
  } else if (amb === "suite") {
    out.push(J(MAIN.L), { ch: MAIN, a: 0, b: MAIN.L, off: OFF, type: "lou", vif: 1.4, trous: TROUS });
  } else if (amb === "noir") {
    out.push(J(MAIN.L, 0, 0.8), { ch: MAIN, a: 0, b: MAIN.L, off: OFF, type: "lou", vif: 0.9, trous: TROUS });
    out.push({ ch: C7, a: Math.max(0, C7.L - 62), b: s7(d, T), off: 0, type: "lou", vif: 1.2, tete: T < cut(d, 6, 0) });
  } else if (amb === "secret") {
    if (T < cut(d, 7, 14)) out.push(J(MAIN.L, 0, 0.9), { ch: MAIN, a: 0, b: S_ETOILE, off: OFF, type: "lou", vif: 0.9 });
    else out.push(J(MAIN.L), { ch: MAIN, a: 0, b: s8(d, T), off: OFF, type: "lou", vif: 1.6 });
  } else if (amb === "aube") {
    const s = s9(d, T);
    out.push({ ch: LOOP, a: 0, b: s, off: COTE_JADE, type: "jade", vif: 1.25 }, { ch: LOOP, a: 0, b: s, off: COTE_LOU, type: "lou", vif: 1.25 });
  }
  return out;
}
/** Les étoiles de glace (chutes) visibles : position. */
export function etoiles(d: DonneesP, T: number): V3[] {
  const amb = ambiance(d, T);
  if (amb === "suite" || (amb === "noir" && T < cut(d, 7, 0))) return [S_ETOILE, S_ETOILE2].map((s) => en(MAIN, s + 0.3, OFF).p);
  if (amb === "secret" && T >= cut(d, 7, 11) && T < cut(d, 7, 14)) return [[CHUTE8[0] - 0.4, 0, CHUTE8[2] + 0.9]];
  return [];
}
/** Gerbes de glace (instant, point, direction de projection, force). */
export function gerbes(d: DonneesP): Array<{ t: number; p: V3; dir: V3; f: number }> {
  const e = E(d);
  const q1 = en(MAIN, S_STOP1);
  const q5 = en(MAIN, S_ETOILE - 2.3, OFF);
  return [
    { t: e.stop1 - 0.32, p: q1.p, dir: [Math.sin(q1.ry), 0, Math.cos(q1.ry)], f: 0.7 },
    { t: e.tombe3 + 0.1, p: en(SOUV, sPres(SOUV, 2.6, -13.5) + 4 * (e.lache3 - cut(d, 2, 0)) + 1.5).p, dir: [0, 0, 1], f: 0.6 },
    { t: e.etoile5 - 0.4, p: q5.p, dir: [Math.sin(q5.ry), 0, Math.cos(q5.ry)], f: 0.5 },
    { t: e.frein7 - 0.3, p: [LOU7[0] + 0.3, 0, LOU7[2] + 0.2], dir: [0.9, 0, 0.45], f: 1.25 },
    { t: e.frein7 - 0.18, p: [LOU7[0] + 0.1, 0, LOU7[2] + 0.3], dir: [0.6, 0, 0.8], f: 1.0 },
  ];
}
void H_CHAISE;
void RANGEES;
void DEMI;
void borne;

/**
 * Lieu « lisbonne » (vidéo Ronaldo, scène 2, mots 0 → 145, 111,2 → 161,0 s) — instants clés calés sur les MOTS, personnages (étapes datées),
 * actions (poses par fenêtres), visibilité, trajectoires des ballons. Module SANS React.
 *   111,2 Lisbonne, le centre d'entraînement · 116,2 la nuit au dortoir · 119,5 slalom entre les plots · 123,0 frappes répétées ·
 *   126,4 « 14 AOÛT 2002 » · 128,5 « 17 ANS » · 129,3 il entre sur la pelouse · 133,2 le match, « LIGUE DES CHAMPIONS — 3E TOUR DE QUALIFICATION » ·
 *   138,1 « 0 – 0 », coup de sifflet final · 140,9 la porte de lumière · 144,9 les projecteurs s'allument · 147,3 le match face aux rouges ·
 *   149,7 dribbles au ralenti · 153,3 les rouges impressionnés · 155,4 le couloir, l'entraîneur-silhouette · 159,2 la valise se ferme.
 * Identifiants `lisbonne.<groupe>.<qui>` : chaque groupe appartient à un décor (ent = centre d'entraînement, ch = chambre, st = stade, co = couloir).
 * Personnes réelles : silhouettes génériques JAMAIS ressemblantes (l'entraîneur = long manteau sombre générique, aucun trait reconnaissable).
 */
import type { V3 } from "../../../../geo";
import type { Tenue } from "../../../../avatar";
import type { Etape, Habitant, Mode } from "../../../../ville/foule";
import type { MotFn } from "../../../longue/contrat";
import { T_CR_SPORTING, E_CR_ADO } from "../../cast";
import { BANC_X, BANC_Z, CH_Z, EX, NB_PLOTS, PLOT_PAS, PLOT_X0, PLOT_Z } from "./monde";
import { LONG_X, LARG_Z, BUT_P, HZ0 } from "./briques";
import { alea } from "./outils";

const S = 2;
const PI = Math.PI;

// ------------------------------------------------------------------ Instants (secondes globales)
export type Tps = ReturnType<typeof calcul>;
function calcul(mot: MotFn) {
  const m = (k: number) => mot(S, k);
  return {
    debut: m(0), centre: m(6), ville: m(9), attentes: m(11),
    nuit: m(13), accroche: m(21),
    entr: m(24), progresse: m(26), plus: m(28),
    seance: m(32), prouver: m(38), place: m(42),
    aout: m(43), date: m(44), ans17: m(49), cr: m(51), debuts: m(55),
    match: m(61), ligue: m(66), inter: m(74),
    score: m(77), zero: m(81), mais: m(84), jeune: m(86), franchi: m(90), porte: m(92), pro: m(95),
    puis: m(96), soiree: m(99), changer: m(103),
    match2: m(104), man: m(109), cr2: m(111), eblouit: m(112), dribbles: m(118), technique: m(121),
    meme: m(122), impress: m(127),
    plusieurs: m(128), demandent: m(131), recruter: m(136), portugais: m(139),
    club: m(140), tarde: m(144), fin: m(146),
  };
}
const memo = new WeakMap<MotFn, Tps>();
export function tps(mot: MotFn): Tps {
  let t = memo.get(mot);
  if (!t) {
    t = calcul(mot);
    memo.set(mot, t);
  }
  return t;
}

// ------------------------------------------------------------------ Tenues propres au lieu (génériques, sans numéro ni inscription)
const PEAUX = ["#C99A72", "#8A5A3C", "#E6B98F", "#6B4430", "#F0C9A8", "#A87048", "#D9A47C"];
const CHEV = ["#1A120C", "#3A2A1C", "#0C0A09", "#5A3A22", "#2A1E16", "#7A5A38"];
const tn = (haut: string, bas: string, i: number, chaussures = "#1C1C1C"): Tenue => ({ genre: "figurant", peau: PEAUX[i % PEAUX.length], haut, bas, chaussures, cheveux: CHEV[(i * 3 + 1) % CHEV.length] });
/** coéquipiers à l'entraînement : maillot vert uni ou chasuble orange */
const T_ENT = (i: number) => tn(i % 2 ? "#E8742A" : "#1F8A4C", "#F2F2F2", i);
const T_ENTRAINEUR: Tenue = { genre: "figurant", peau: "#C99A72", haut: "#1E4A32", bas: "#1E4A32", chaussures: "#F2F2F2", cheveux: "#3A2A1C" };
const T_GARDIEN_E: Tenue = { genre: "figurant", peau: "#E6B98F", haut: "#3B4150", bas: "#22252E", chaussures: "#1C1C1C", cheveux: "#3A2A1C" };
/** équipe première du Sporting (générique) : vert uni, short blanc */
const T_VERT = (i: number) => tn("#1F8A4C", "#F2F2F2", i + 2);
const T_GARDIEN_V: Tenue = { genre: "figurant", peau: "#C99A72", haut: "#D9C24A", bas: "#1C1C1E", chaussures: "#1C1C1C", cheveux: "#1A120C" };
/** adversaires du 14 août 2002 : bleu nuit uni, short noir (aucune rayure) */
const T_BLEU = (i: number) => tn("#1E3A8A", "#15161C", i + 4, "#1C1C1C");
const T_GARDIEN_B: Tenue = { genre: "figurant", peau: "#E6B98F", haut: "#7A7E88", bas: "#2A2A30", chaussures: "#1C1C1C", cheveux: "#2A1E16" };
/** adversaires de la soirée qui change tout : rouge uni, short blanc (générique, sans inscription) */
const T_ROUGE = (i: number) => tn("#C8202B", "#F2F2F2", i + 1, "#1C1C1C");
const T_GARDIEN_R: Tenue = { genre: "figurant", peau: "#F0C9A8", haut: "#2E7A5A", bas: "#1E2A24", chaussures: "#1C1C1C", cheveux: "#7A5A38" };
const T_ARB: Tenue = { genre: "figurant", peau: "#C9966C", haut: "#1B1B1F", bas: "#1B1B1F", chaussures: "#1B1B1F", cheveux: "#2A2020" };
/** l'entraîneur des rouges : long manteau sombre générique (JAMAIS ressemblant) */
const T_COACH_R: Tenue = { genre: "figurant", peau: "#D9B08C", haut: "#24262E", bas: "#2C2E36", chaussures: "#121216", cheveux: "#3A2A1C", manteau: "#1C1F2A" };

// ------------------------------------------------------------------ Étapes
type Pt = [t: number, x: number, z: number, mode?: Mode, ry?: number, y?: number];
const et = (pts: Pt[]): Etape[] => pts.map(([t, x, z, mode, ry, y]) => ({ t, p: [x, y ?? 0, z] as V3, mode: mode ?? "debout", ...(ry !== undefined ? { ry } : {}) }));
const C = "course" as const;
const M = "marche" as const;
const vers = (a: [number, number], b: [number, number]) => Math.atan2(b[0] - a[0], b[1] - a[1]);
/** Joueur qui « vit » autour d'une position (déplacements pseudo-aléatoires, course ou trot, regard vers le jeu). */
function errance(t0: number, t1: number, base: [number, number], amp: number, g: number, pas = 1.7, regard?: [number, number]): Pt[] {
  const out: Pt[] = [];
  let k = 0;
  for (let tt = t0; tt <= t1 + pas; tt += pas, k++) {
    const x = base[0] + (alea(g * 31 + k * 3.7) - 0.5) * 2 * amp;
    const z = base[1] + (alea(g * 17 + k * 5.3) - 0.5) * 2 * amp * 0.7;
    out.push([tt, x, z, alea(g + k) > 0.5 ? C : M]);
    out.push([tt + pas * 0.55, x, z, "debout", regard ? vers([x, z], regard) : undefined]);
  }
  return out;
}

// ------------------------------------------------------------------ Scénario
export type NomAction = "frappe" | "passe" | "conduite" | "celebre" | "garde" | "plonge" | "hanches" | "applaudit" | "croises" | "fenetre" | "ouverts" | "designe" | "siffle" | "valise" | "echauffe" | "regarde";
export type Action = { t0: number; t1: number; n: NomAction; a?: number };
export type Pied = { id: string; t: number };
export type SegBallon =
  | { k: "pied"; id: string; t0: number; t1: number }
  | { k: "vol"; t0: number; t1: number; de: V3 | Pied; vers: V3 | Pied; arc: number }
  | { k: "pos"; t0: number; t1: number; p: V3 };
export type Scenario = {
  t: Tps;
  actions: Record<string, Action[]>;
  vis: Record<string, Array<[number, number]>>;
  /** ballons par décor */
  ballons: Record<"ent" | "st", SegBallon[][]>;
  /** instants où un ballon touche un filet : [décor, côté (-1 / 1), instant] */
  filets: Array<["ent" | "st", number, number]>;
  habitants: Habitant[];
};
const memoSc = new WeakMap<MotFn, Scenario>();
export function scenario(mot: MotFn): Scenario {
  let s = memoSc.get(mot);
  if (!s) {
    s = construire(mot);
    memoSc.set(mot, s);
  }
  return s;
}

/** Instants dérivés (partagés avec les sons) : slalom, trois frappes, dribble au ralenti face aux rouges. */
export const DRB: Array<[number, number]> = [[-6, 6.5], [-0.6, 4.4], [4.6, 7.2], [9.8, 4.0], [15.5, 6.2]];
export function instants(t: Tps) {
  const sl0 = t.entr - 0.5;
  const slFin = t.seance - 0.12;
  const tf = [t.seance + 0.45, t.seance + 1.6, t.prouver + 0.75];
  const dr0 = t.cr2 + 0.1;
  const dr1 = t.impress + 0.2;
  const tDr = (i: number) => dr0 + (i / (DRB.length - 1)) * (dr1 - dr0);
  return { sl0, slFin, tf, dr0, dr1, tDr };
}
/** Positions des plots (slalom). */
export const PLOTS: V3[] = Array.from({ length: NB_PLOTS }, (_, i) => [PLOT_X0 + i * PLOT_PAS, 0, PLOT_Z] as V3);
/** Les trois ballons alignés pour les frappes répétées (centre d'entraînement, but est). */
export const FRAPPES_Z = [-2.2, 0, 2.2];
export const FRAPPE_X = 30;
const CIBLES_E: V3[] = [[EX + 1.6, 3.4, -3.6], [EX + 1.6, 0.9, 3.9], [EX + 1.6, 3.6, 2.4]];
const REPOS_E: V3[] = [[EX + 2.6, 0.34, -3.3], [EX + 2.6, 0.34, 3.6], [EX + 2.7, 0.34, 2.0]];
/** Le joueur se place à cette distance derrière chaque ballon (axe x). */
const RECUL = 1.0;
/** Porte de lumière : bouche du tunnel (côté −z du stade). */
export const PORTE: V3 = [0, 0, -(HZ0 + 0.2)];

function construire(mot: MotFn): Scenario {
  const t = tps(mot);
  const A: Record<string, Action[]> = {};
  const V: Record<string, Array<[number, number]>> = {};
  const act = (id: string, t0: number, t1: number, n: NomAction, a?: number) => (A[`lisbonne.${id}`] ??= []).push({ t0, t1, n, a });
  const vis = (id: string, ...w: Array<[number, number]>) => (V[`lisbonne.${id}`] = w);
  const H: Habitant[] = [];
  const hab = (id: string, tenue: Tenue, pts: Pt[], graine: number, echelle = 1) => H.push({ id: `lisbonne.${id}`, tenue, etapes: et(pts), graine, echelle });
  const BE: SegBallon[][] = [];
  const BS: SegBallon[][] = [];
  const F: Array<["ent" | "st", number, number]> = [];

  // ================================================================ CHAMBRE (116,2 → 119,5) : à la fenêtre
  hab("ch.cr", T_CR_SPORTING, [[t.nuit - 1, 0.35, -CH_Z + 0.95, "debout", PI], [t.entr + 0.5, 0.35, -CH_Z + 0.95, "debout", PI]], 0.31, E_CR_ADO);
  act("ch.cr", t.nuit - 1, t.entr + 0.5, "fenetre");

  // ================================================================ CENTRE D'ENTRAÎNEMENT (111,2 → 126,4)
  const e0 = t.debut - 0.5;
  const e1 = t.aout + 0.2;
  // slalom (119,5 → 123,0) : il passe entre les plots en zigzag, puis rejoint les ballons alignés pour les frappes
  const { sl0, slFin, tf, dr0, dr1, tDr } = instants(t);
  const slalom: Pt[] = [[e0, -40, PLOT_Z + 0.2, "debout", PI / 2], [sl0, -38, PLOT_Z + 0.2, "debout", PI / 2]];
  const nS = 7;
  for (let i = 0; i <= nS; i++) {
    const x = PLOT_X0 - 2.3 + i * PLOT_PAS;
    const tt = sl0 + 0.35 + (i / nS) * (slFin - sl0 - 0.35);
    slalom.push([tt, x, PLOT_Z + (i % 2 ? -1.7 : 1.7), C]);
  }
  slalom.push([slFin + 0.01, PLOT_X0 - 2.3 + nS * PLOT_PAS + 0.3, PLOT_Z + 1.7, "debout", PI / 2]);
  // frappes répétées (123,0 → 126,4) : trois ballons alignés, trois frappes (téléportation masquée à la coupe)
  const ps = (i: number): [number, number] => [FRAPPE_X - RECUL, FRAPPES_Z[i] - 0.35];
  slalom.push([t.seance - 0.085, ...ps(0), "debout", PI / 2]);
  for (let i = 0; i < 3; i++) {
    slalom.push([tf[i] + 0.35, ...ps(i), "debout", PI / 2]);
    if (i < 2) slalom.push([tf[i + 1] - 0.4, ...ps(i + 1), C], [tf[i + 1] - 0.36, ...ps(i + 1), "debout", PI / 2]);
  }
  slalom.push([e1, ...ps(2), "debout", PI / 2]);
  hab("ent.cr", T_CR_SPORTING, slalom, 0.31, E_CR_ADO);
  act("ent.cr", sl0 + 0.3, slFin, "conduite");
  vis("ent.cr", [e0, t.seance - 0.1], [t.seance - 0.08, e1 + 1]);
  tf.forEach((x) => act("ent.cr", x - 0.32, x + 0.5, "frappe"));
  act("ent.cr", e0, sl0, "echauffe");
  // ballon du slalom (au pied), puis les trois ballons alignés et leurs trajectoires vers le filet est
  BE.push([{ k: "pos", t0: e0, t1: sl0 + 0.3, p: [-36.6, 0.34, PLOT_Z + 0.2] }, { k: "pied", id: "lisbonne.ent.cr", t0: sl0 + 0.3, t1: slFin }, { k: "pos", t0: slFin, t1: e1, p: [PLOT_X0 - 2.3 + nS * PLOT_PAS + 1.4, 0.34, PLOT_Z + 1.9] }]);
  FRAPPES_Z.forEach((z, i) => {
    const de: V3 = [FRAPPE_X, 0.34, z];
    const dur = 0.42;
    BE.push([
      { k: "pos", t0: e0, t1: tf[i] - 0.02, p: de },
      { k: "vol", t0: tf[i] - 0.02, t1: tf[i] + dur, de, vers: CIBLES_E[i], arc: 0.5 },
      { k: "vol", t0: tf[i] + dur, t1: tf[i] + dur + 0.3, de: CIBLES_E[i], vers: REPOS_E[i], arc: 0.05 },
      { k: "pos", t0: tf[i] + dur + 0.3, t1: e1, p: REPOS_E[i] },
    ]);
    F.push(["ent", 1, tf[i] + dur]);
  });
  // gardien de l'entraînement (plonge à chaque frappe)
  hab("ent.g", T_GARDIEN_E, [[e0, EX - 1.2, 0, "debout", -PI / 2], [e1, EX - 1.2, 0, "debout", -PI / 2]], 0.77);
  act("ent.g", e0, e1, "garde");
  tf.forEach((x, i) => act("ent.g", x + 0.05, x + 1.0, "plonge", i % 2 ? 1 : -1));
  // coéquipiers : file d'attente au départ du slalom, échelle de rythme, piquets ; l'entraîneur observe
  for (let i = 0; i < 4; i++) {
    const x = -42.5 - i * 2.6;
    const pts: Pt[] = [[e0, x, PLOT_Z + 0.2 + (i % 2) * 0.6, "debout", PI / 2], [t.seance - 0.2, x, PLOT_Z + 0.2 + (i % 2) * 0.6, "debout", PI / 2]];
    if (i === 0) pts.push([t.seance + 0.6, x + 6, PLOT_Z + 2, M], [e1, x + 6, PLOT_Z + 2, "debout", PI / 2]);
    else pts.push([e1, x, PLOT_Z + 0.2 + (i % 2) * 0.6, "debout", PI / 2]);
    hab(`ent.f${i}`, T_ENT(i), pts, 0.2 + i * 0.13, 0.84 + alea(i) * 0.06);
    act(`ent.f${i}`, e0, e1, i % 2 ? "hanches" : "echauffe");
  }
  for (let i = 0; i < 3; i++) {
    const z = PLOT_Z - 7 + (i - 1) * 0.6;
    const pts: Pt[] = [];
    for (let k = 0; k < 6; k++) {
      const tt = e0 + k * 2.6 + i * 0.8;
      pts.push([tt, -32, z, "debout", PI / 2], [tt + 0.4, -32, z, C], [tt + 1.6, -18, z, C], [tt + 1.7, -18, z, "debout", -PI / 2], [tt + 2.5, -31.5, z, M]);
    }
    hab(`ent.e${i}`, T_ENT(i + 5), pts.filter((p) => p[0] < e1 + 1), 0.4 + i * 0.17, 0.85 + alea(i * 3) * 0.05);
  }
  for (let i = 0; i < 4; i++) hab(`ent.p${i}`, T_ENT(i + 9), errance(e0, e1, [8 + i * 7, 18 + (i % 2) * 4], 3, 20 + i, 1.4, [20, 14]), 0.6 + i * 0.1, 0.86);
  hab("ent.coach", T_ENTRAINEUR, [[e0, -22, -22, "debout", 0.25], [e1, -22, -22, "debout", 0.25]], 0.55);
  act("ent.coach", e0, e1, "croises");
  hab("ent.coach2", { ...T_ENTRAINEUR, haut: "#2A3A30", cheveux: "#17120F" }, [[e0, 38, -18, "debout", -0.8], [e1, 38, -18, "debout", -0.8]], 0.65);
  act("ent.coach2", e0, e1, "croises");

  // ================================================================ STADE (126,4 → 155,4) : les débuts (bleus), la porte de lumière, la soirée face aux rouges
  const sA0 = t.aout - 0.6;
  const sA1 = t.puis;
  const sB0 = t.puis - 0.2;
  const sB1 = t.plusieurs + 0.3;
  // Ronaldo : échauffement sur la touche, entrée sur la pelouse, le jeu, le coup de sifflet, la porte de lumière ; puis la soirée qui change tout
  // la soirée face aux rouges : un long slalom au ralenti entre trois défenseurs (positions D) jusqu'à l'arrêt final
  const crPts: Pt[] = [
    [sA0, -4, LARG_Z + 3.2, "debout", PI],
    [t.cr + 0.2, -4, LARG_Z + 3.2, "debout", PI],
    [t.cr + 1.6, -1, 22, C],
    [t.debuts + 0.4, 6, 10, C],
    [t.match - 0.1, 12, 6, C],
    [t.match + 0.5, 13, 6, "debout", PI / 2],
    [t.ligue - 0.2, 15, 5, M],
    [t.ligue + 0.6, 17, 4.5, C],
    [t.ligue + 2.6, 29, -3, C],
    [t.inter + 0.3, 30, -4, C],
    [t.score - 0.3, 22, 2, M],
    [t.zero + 0.4, 20, 4, M],
    [t.zero + 0.5, 20, 4, "debout", -0.6],
    [t.jeune - 0.3, 20, 4, "debout", -0.6],
    // la porte de lumière (téléportation masquée)
    [t.jeune - 0.2, 2.5, -16, "debout", PI],
    [t.porte + 0.8, 0.8, PORTE[2] + 6, M],
    [t.puis - 0.35, 0.2, PORTE[2] + 0.5, M],
    // soirée face aux rouges
    [t.puis - 0.2, -10, 6.2, "debout", PI / 2],
    [t.man + 0.6, -10, 6.2, "debout", PI / 2],
    [dr0 - 0.3, DRB[0][0], DRB[0][1], C],
    ...DRB.slice(1).map((d, i): Pt => [tDr(i + 1), d[0], d[1], C]),
    [dr1 + 0.05, 15.5, 6.2, "debout", -PI / 2],
    [sB1, 15.5, 6.2, "debout", -PI / 2],
  ];
  hab("st.cr", T_CR_SPORTING, crPts, 0.31, E_CR_ADO);
  act("st.cr", sA0, t.cr + 0.2, "echauffe");
  act("st.cr", t.ligue - 0.2, t.ligue + 2.6, "conduite");
  act("st.cr", t.zero + 0.5, t.jeune - 0.3, "hanches");
  act("st.cr", dr0 - 0.3, dr1, "conduite");
  vis("st.cr", [sA0, t.jeune - 0.28], [t.jeune - 0.16, t.puis - 0.3], [t.puis - 0.18, sB1]);
  // coéquipiers en vert (gardien v0) : mêmes joueurs les deux soirs
  const verts: Array<[number, number]> = [[-44, 0], [-30, -16], [-32, 14], [-20, -24], [-18, 4], [-6, -14], [-4, 18], [4, -2], [18, -18], [22, 16]];
  verts.forEach(([x, z], i) => {
    const regardA: [number, number] = [14, 0];
    const pts: Pt[] = i === 0 ? errance(sA0, sB1, [x, z], 2, 300, 1.9, [0, 0]) : [...errance(sA0, t.score, [x, z], 6, 310 + i, 1.6, regardA), [t.score + 0.4, x + 4, z * 0.8, M], [t.zero + 0.6, x + 4, z * 0.8, "debout"], ...errance(sB0 + 0.2, sB1, [x * 0.9, z], 6, 330 + i, 1.6, [0, 4])];
    hab(`st.v${i}`, i === 0 ? T_GARDIEN_V : T_VERT(i), pts, 0.1 + i * 0.07, 1.0 + alea(i * 4.1) * 0.05);
    if (i > 0) act(`st.v${i}`, t.zero + 0.6, t.jeune, "hanches");
  });
  // adversaires bleu nuit (14 août 2002)
  const bleus: Array<[number, number]> = [[44, 0], [32, -14], [34, 12], [24, 22], [22, -6], [12, 12], [10, -20], [-2, 6], [-12, -12], [-14, 16]];
  bleus.forEach(([x, z], i) => {
    const pts: Pt[] = i === 0 ? errance(sA0, sA1, [x, z], 2, 400, 1.9, [0, 0]) : [...errance(sA0, t.score, [x, z], 6, 410 + i, 1.6, [10, 0]), [t.score + 0.4, x - 3, z * 0.8, M], [sA1, x - 3, z * 0.8, "debout"]];
    hab(`st.b${i}`, i === 0 ? T_GARDIEN_B : T_BLEU(i), pts, 0.3 + i * 0.07, 1.0 + alea(i * 6.1) * 0.05);
    vis(`st.b${i}`, [sA0, sA1]);
    if (i > 0) act(`st.b${i}`, t.zero + 0.6, sA1, "hanches");
  });
  // adversaires rouges (la soirée qui change tout) : trois défenseurs éliminés au ralenti, puis tous impressionnés
  const rouges: Array<[number, number]> = [[44, 0], [30, -14], [32, 14], [24, 22], [20, -6], [10, 14], [8, -18], [-4, 0], [-12, -14], [-10, 18]];
  rouges.forEach(([x, z], i) => {
    let pts: Pt[] = i === 0 ? errance(sB0, sB1, [x, z], 2, 500, 1.9, [0, 0]) : errance(sB0, dr0 - 0.9, [x, z], 6, 510 + i, 1.6, [0, 4]);
    // un défenseur qui attend, puis plonge au moment où il passe (instant du passage = étape DRB suivante)
    const tr = (pos: [number, number], k: number, plonge: [number, number]): Pt[] => [[dr0 - 0.6, pos[0], pos[1], M], [tDr(k) - 0.5, pos[0], pos[1], "debout", vers(pos, DRB[k - 1])], [tDr(k) + 0.25, plonge[0], plonge[1], C], [tDr(k) + 0.3, plonge[0], plonge[1], "debout"]];
    const avant = pts.filter((p) => p[0] < dr0 - 0.8);
    if (i === 7) pts = [...avant, ...tr([-1.2, 6.6], 1, [-0.4, 3.0])];
    else if (i === 5) pts = [...avant, ...tr([5.4, 4.8], 2, [4.0, 8.2])];
    else if (i === 4) pts = [...avant, ...tr([9.2, 6.6], 3, [10.6, 2.8])];
    else if (i > 0) pts.push([dr0 - 0.3, x * 0.7 + 4, z * 0.6, M], [dr0 + 0.6, x * 0.7 + 4, z * 0.6, "debout"]);
    // tous se tournent vers lui, impressionnés
    if (i > 0) {
      const d = pts[pts.length - 1];
      const tv = Math.max(d[0] + 0.05, t.meme - 0.1);
      pts.push([tv, d[1], d[2], "debout", vers([d[1], d[2]], [15.5, 6.2])], [sB1, d[1], d[2], "debout", vers([d[1], d[2]], [15.5, 6.2])]);
      act(`st.r${i}`, tv + 0.05, sB1, "ouverts", i);
    }
    hab(`st.r${i}`, i === 0 ? T_GARDIEN_R : T_ROUGE(i), pts, 0.5 + i * 0.07, 1.0 + alea(i * 7.3) * 0.05);
    vis(`st.r${i}`, [sB0, sB1]);
  });
  // arbitre (les deux soirs) : siffle la fin du match (« 0 – 0 »)
  hab("st.arb", T_ARB, [...errance(sA0, t.score, [6, 4], 7, 600, 2.0, [10, 0]), [t.score + 0.3, 2, 2, M], [t.zero + 0.1, 2, 2, "debout", -PI / 2], [sA1, 2, 2, "debout", -PI / 2], ...errance(sB0 + 0.1, sB1, [0, -6], 6, 610, 2.0, [0, 4])], 0.45);
  act("st.arb", t.zero + 0.1, t.mais + 0.6, "siffle");
  // ballon : possessions du 14 août (Ronaldo conduit la balle puis passe), puis la soirée face aux rouges
  const v7 = "lisbonne.st.v7";
  const b2 = "lisbonne.st.b2";
  BS.push([
    { k: "pied", id: "lisbonne.st.v5", t0: sA0, t1: t.match - 0.3 },
    { k: "vol", t0: t.match - 0.3, t1: t.match + 0.4, de: { id: "lisbonne.st.v5", t: t.match - 0.3 }, vers: { id: "lisbonne.st.cr", t: t.match + 0.4 }, arc: 0.4 },
    { k: "pied", id: "lisbonne.st.cr", t0: t.match + 0.4, t1: t.ligue + 2.6 },
    { k: "vol", t0: t.ligue + 2.6, t1: t.ligue + 3.4, de: { id: "lisbonne.st.cr", t: t.ligue + 2.6 }, vers: { id: v7, t: t.ligue + 3.4 }, arc: 0.6 },
    { k: "pied", id: v7, t0: t.ligue + 3.4, t1: t.inter + 0.2 },
    { k: "vol", t0: t.inter + 0.2, t1: t.inter + 1.0, de: { id: v7, t: t.inter + 0.2 }, vers: { id: b2, t: t.inter + 1.0 }, arc: 1.2 },
    { k: "pied", id: b2, t0: t.inter + 1.0, t1: t.zero + 0.1 },
    { k: "pos", t0: t.zero + 0.1, t1: sA1, p: [10, 0.34, 2] },
    { k: "pos", t0: sB0, t1: t.man + 0.2, p: [0, 0.34, 0] },
    { k: "vol", t0: t.man + 0.2, t1: dr0 - 0.3, de: [0, 0.34, 0], vers: { id: "lisbonne.st.cr", t: dr0 - 0.3 }, arc: 0.6 },
    { k: "pied", id: "lisbonne.st.cr", t0: dr0 - 0.3, t1: dr1 },
    { k: "pos", t0: dr1, t1: sB1, p: [16.6, 0.34, 6.5] },
  ]);

  // ================================================================ COULOIR (155,4 → 161,0) : les rouges parlent à leur entraîneur ; la valise se ferme
  const c0 = t.plusieurs - 0.6;
  const c1 = t.fin + 0.5;
  hab("co.coach", T_COACH_R, [[c0, -9, 0.6, "debout", PI / 2 - 0.3], [c1, -9, 0.6, "debout", PI / 2 - 0.3]], 0.58, 1.02);
  act("co.coach", c0, c1, "croises");
  const grp: Array<[number, number, number]> = [[-5.6, -1.8, -PI / 2 - 0.4], [-5.2, 2.8, -PI / 2 + 0.5], [-6.6, 0.9, PI / 2 - 0.12], [-7.6, -3.4, 0.4]];
  grp.forEach(([x, z, ry], i) => {
    hab(`co.r${i}`, T_ROUGE(i + 3), [[c0, x, z, "debout", ry], [c1, x, z, "debout", ry]], 0.2 + i * 0.11);
    if (i === 2) act(`co.r${i}`, t.demandent - 0.2, c1, "designe");
    else if (i === 0) act(`co.r${i}`, c0, c1, "ouverts", 3);
  });
  hab("co.cr", T_CR_SPORTING, [[c0, BANC_X + 0.1, BANC_Z + 1.5, "debout", PI + 0.1], [c1, BANC_X + 0.1, BANC_Z + 1.5, "debout", PI + 0.1]], 0.31, E_CR_ADO);
  act("co.cr", t.club - 0.6, c1, "valise");

  void LONG_X;
  void BUT_P;
  return { t, actions: A, vis: V, ballons: { ent: BE, st: BS }, filets: F, habitants: H };
}

export const habitants = (mot: MotFn): Habitant[] => scenario(mot).habitants;
export const evenements = (_mot: MotFn): Record<string, number> => ({});

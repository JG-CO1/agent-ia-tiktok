/**
 * Lieu « madrid » (vidéo Ronaldo, scène 4, mots 0 → 165, 245,5 → 303,4 s) — instants clés calés sur les MOTS, personnages (étapes datées),
 * actions (poses par fenêtres), visibilité, trajectoires des ballons, dispositions des sphères et des coupes. Module SANS React.
 *   245,5 « 6 JUILLET 2009 », le stade blanc plein de jour · 251,2 l'estrade, deux silhouettes âgées génériques · 256,0 la nuit, il sort du tunnel ·
 *   258,9 frappe de loin au ralenti, puis les ballons s'enchaînent · 261,2 compteur « 451 BUTS · 438 MATCHS » · 267,0 « MEILLEUR BUTEUR DE
 *   L'HISTOIRE DU CLUB » · 270,2 les 61 ballons s'allument « 61 BUTS EN UNE SAISON » · 275,3 17 ballons au fond du filet « 17 BUTS EN UNE ÉDITION
 *   DE LIGUE DES CHAMPIONS » · 280,9 sphères dorées « 2013 · 2014 · 2016 · 2017 » · 287,3 cinq sphères « 5 », la seconde rangée dans l'ombre ·
 *   291,1 deux coupes « 2 » · 294,6 il soulève la coupe, quatre coupes « 4 » · 298,9 cinq coupes « 5 », plan très large du stade illuminé.
 * Identifiants `madrid.<groupe>.<qui>` (pres = présentation de jour, n = nuits de match, gala = soirée des sphères, c = coupes).
 * Personnes réelles : les deux silhouettes âgées sont GÉNÉRIQUES (costumes, cheveux gris), JAMAIS ressemblantes ; aucun personnage pour Messi.
 */
import type { V3 } from "../../../../geo";
import type { Tenue } from "../../../../avatar";
import type { Etape, Habitant, Mode } from "../../../../ville/foule";
import type { MotFn } from "../../../longue/contrat";
import { E_CR, T_CR_COSTUME, T_CR_MADRID } from "../../cast";
import { HZ0, LONG_X } from "./briques";
import { alea } from "./outils";

const S = 4;
const PI = Math.PI;

// ------------------------------------------------------------------ Instants (secondes globales)
export type Tps = ReturnType<typeof calcul>;
function calcul(mot: MotFn) {
  const m = (k: number) => mot(S, k);
  return {
    debut: m(0), date: m(1), stade: m(14), jour: m(15), deux: m(17), leg1: m(21), leg2: m(23),
    real: m(26), dim: m(30), marque: m(35), encore: m(37), encore2: m(39),
    q451: m(41), buts: m(44), q438: m(46), matchs: m(49), plus: m(51), personne: m(58), club: m(61),
    inscrit: m(67), b61: m(69), record: m(76),
    ed: m(83), edition: m(87), ligue: m(90), dixsept: m(96), rec2: m(98),
    bo: m(102), a2013: m(108), a2014: m(111), a2016: m(113), a2017: m(116),
    cinquieme: m(117), egaler: m(125), messi: m(128),
    avec: m(129), deuxc: m(135), souleve: m(140), quatre: m(141), trois: m(146), depart: m(151),
    premier: m(152), homme: m(156), remporter: m(159), cinqf: m(164),
    fin: m(166),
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

// ------------------------------------------------------------------ Dispositions (repère du stade)
/** Bouche du tunnel des joueurs (côté −z). */
export const PORTE: V3 = [0, 0, -(HZ0 + 0.2)];
/** Estrade de la présentation (centre de la pelouse). */
export const ESTRADE_H = 0.9;
/** 61 ballons en grille sur la pelouse (12 × 5 + 1 devant). */
export const GRILLE61: V3[] = (() => {
  const out: V3[] = [];
  for (let j = 0; j < 5; j++) for (let i = 0; i < 12; i++) out.push([-22 + i * 4, 0.34, -14 + j * 4]);
  out.push([0, 0.34, 7]);
  return out;
})();
/** Sphères dorées : les quatre années (x = −5 … 10), la cinquième (x = −10), puis la rangée dans l'ombre (à droite). */
export const SPHERES4: V3[] = [[-4, 0, 0], [1, 0, 0], [6, 0, 0], [11, 0, 0]];
export const SPHERE5: V3 = [-9, 0, 0];
export const ANS_SPHERES = ["2013", "2014", "2016", "2017"];
export const OMBRE5: V3[] = [0, 1, 2, 3, 4].map((i) => [21 + i * 5, 0, 0] as V3);
/** Coupes : deux coupes de championnat, quatre grandes coupes aux anses, cinq grandes coupes (1 rouge + 4 blanches). */
export const COUPES2: V3[] = [[-3.2, 0, 0], [3.2, 0, 0]];
export const COUPES4: V3[] = [[-10.5, 0, -6], [-3.5, 0, -6], [3.5, 0, -6], [10.5, 0, -6]];
export const COUPES5: V3[] = [[-14, 0, -6], [-7, 0, -6], [0, 0, -6], [7, 0, -6], [14, 0, -6]];

// ------------------------------------------------------------------ Tenues propres au lieu (génériques)
const PEAUX = ["#C99A72", "#8A5A3C", "#E6B98F", "#6B4430", "#F0C9A8", "#A87048"];
/** silhouettes âgées génériques : costumes sombres, cheveux gris (JAMAIS ressemblantes) */
const T_VIEUX1: Tenue = { genre: "figurant", peau: "#B98A66", haut: "#2E3442", bas: "#2A2E38", chaussures: "#151518", cheveux: "#C9CCD2" };
const T_VIEUX2: Tenue = { genre: "figurant", peau: "#E2B896", haut: "#4A4E58", bas: "#3A3E48", chaussures: "#151518", cheveux: "#E4E6EA" };
const T_GARDIEN: Tenue = { genre: "figurant", peau: "#E6B98F", haut: "#2F7A5A", bas: "#1E2A24", chaussures: "#1C1C1C", cheveux: "#3A2A1C" };
const T_PHOTO: (i: number) => Tenue = (i) => ({ genre: "figurant", peau: PEAUX[i % PEAUX.length], haut: "#2A2E38", bas: "#1E2230", chaussures: "#151518", cheveux: "#2A1E16" });

// ------------------------------------------------------------------ Étapes
type Pt = [t: number, x: number, z: number, mode?: Mode, ry?: number, y?: number];
const et = (pts: Pt[]): Etape[] => pts.map(([t, x, z, mode, ry, y]) => ({ t, p: [x, y ?? 0, z] as V3, mode: mode ?? "debout", ...(ry !== undefined ? { ry } : {}) }));
const C = "course" as const;

// ------------------------------------------------------------------ Scénario
export type NomAction = "frappe" | "celebre" | "salut" | "applaudit" | "garde" | "plonge" | "trophee" | "ovation" | "regarde" | "hanches" | "ecartes";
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
  ballons: SegBallon[][];
  /** instants où un ballon touche un filet : [côté, instant] */
  filets: Array<[number, number]>;
  /** instants des 17 buts (compteur au ballon près) */
  buts17: number[];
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
/** Instant de la frappe de loin au ralenti, et arrivée au filet. */
export const frappeLoin = (t: Tps) => ({ k: t.marque + 0.3, arr: t.marque + 1.35 });

function construire(mot: MotFn): Scenario {
  const t = tps(mot);
  const A: Record<string, Action[]> = {};
  const V: Record<string, Array<[number, number]>> = {};
  const act = (id: string, t0: number, t1: number, n: NomAction, a?: number) => (A[`madrid.${id}`] ??= []).push({ t0, t1, n, a });
  const vis = (id: string, ...w: Array<[number, number]>) => (V[`madrid.${id}`] = w);
  const H: Habitant[] = [];
  const hab = (id: string, tenue: Tenue, pts: Pt[], graine: number, echelle = 1) => H.push({ id: `madrid.${id}`, tenue, etapes: et(pts), graine, echelle });
  const B: SegBallon[][] = [];
  const F: Array<[number, number]> = [];

  // ================================================================ présentation de jour (245,5 → 256,0)
  const y = ESTRADE_H;
  hab("pres.cr", T_CR_MADRID, [[t.debut - 0.5, 0, 0.2, "debout", 0, y], [t.real + 0.5, 0, 0.2, "debout", 0, y]], 0.21, E_CR);
  vis("pres.cr", [t.debut - 1, t.real - 0.05]);
  act("pres.cr", t.debut - 1, t.jour, "salut");
  act("pres.cr", t.jour, t.leg1, "regarde");
  act("pres.cr", t.leg1, t.real, "applaudit");
  hab("pres.v1", T_VIEUX1, [[t.debut - 0.5, -3.0, -0.3, "debout", 0.25, y], [t.real + 0.5, -3.0, -0.3, "debout", 0.25, y]], 0.61, 0.97);
  hab("pres.v2", T_VIEUX2, [[t.debut - 0.5, 3.0, -0.3, "debout", -0.25, y], [t.real + 0.5, 3.0, -0.3, "debout", -0.25, y]], 0.73, 0.95);
  vis("pres.v1", [t.jour - 0.1, t.real - 0.05]);
  vis("pres.v2", [t.jour - 0.1, t.real - 0.05]);
  act("pres.v1", t.jour - 0.1, t.real, "applaudit");
  act("pres.v2", t.jour - 0.1, t.leg2, "salut");
  act("pres.v2", t.leg2, t.real, "applaudit");
  // photographes génériques au pied de l'estrade
  for (let i = 0; i < 6; i++) {
    const a = (i % 2 ? 1 : -1) * (1.35 + Math.floor(i / 2) * 0.28);
    const x = Math.sin(a) * 9.5;
    const z = Math.cos(a) * 9.5;
    hab(`pres.ph${i}`, T_PHOTO(i), [[t.debut - 0.5, x, z, "debout", a + PI], [t.real + 0.5, x, z, "debout", a + PI]], 0.3 + i * 0.07);
    vis(`pres.ph${i}`, [t.debut - 1, t.real - 0.05]);
  }

  // ================================================================ nuits de match (256,0 → 280,9)
  const { k: kF, arr } = frappeLoin(t);
  const nPts: Pt[] = [
    [t.real - 0.2, PORTE[0], PORTE[2] + 0.8, "debout", 0],
    [t.real + 0.3, PORTE[0], PORTE[2] + 0.8, "debout", 0],
    [t.dim + 0.6, -1.5, -20, C],
    [t.marque - 0.3, 2, -9, C],
    // téléportation masquée (coupe) : la frappe de loin
    [t.marque - 0.12, 12.6, 2.4, "debout", PI / 2],
    [kF - 0.25, 16.8, 2.4, C],
    [kF + 0.05, 16.8, 2.4, "debout", PI / 2],
    [arr + 0.1, 16.8, 2.4, "debout", PI / 2],
    [arr + 1.4, 22, 9, C],
    [t.plus - 0.2, 24, 10, "debout", -0.6],
    // seul au rond central
    [t.plus - 0.1, 0, 1.2, "debout", 0.15],
    [t.inscrit - 0.2, 0, 1.2, "debout", 0.15],
    // devant les 61 ballons
    [t.inscrit - 0.12, -3, 11.5, "debout", 0.1],
    [t.ed - 0.2, -3, 11.5, "debout", 0.1],
    // les 17 buts : il se tient au point de penalty
    [t.ed - 0.12, 34, 6, "debout", PI / 2 + 0.3],
    [t.bo + 0.5, 34, 6, "debout", PI / 2 + 0.3],
  ];
  hab("n.cr", T_CR_MADRID, nPts, 0.21, E_CR);
  vis("n.cr", [t.real - 0.3, t.marque - 0.2], [t.marque - 0.1, t.plus - 0.15], [t.plus - 0.05, t.inscrit - 0.16], [t.inscrit - 0.08, t.ed - 0.16], [t.ed - 0.08, t.bo - 0.04]);
  act("n.cr", kF - 0.3, kF + 0.45, "frappe");
  act("n.cr", kF + 0.45, arr + 0.1, "regarde");
  act("n.cr", arr + 0.1, t.plus - 0.15, "celebre");
  act("n.cr", t.personne, t.inscrit, "ecartes");
  act("n.cr", t.inscrit, t.ed, "hanches");
  act("n.cr", t.dixsept + 0.1, t.bo, "celebre");
  // gardien générique (la frappe de loin)
  hab("n.g", T_GARDIEN, [[t.marque - 0.3, LONG_X - 1.4, 0, "debout", -PI / 2], [t.plus, LONG_X - 1.4, 0, "debout", -PI / 2]], 0.91);
  vis("n.g", [t.marque - 0.2, t.plus - 0.1]);
  act("n.g", t.marque - 0.2, kF + 0.7, "garde");
  act("n.g", kF + 0.7, kF + 1.6, "plonge", 1);
  act("n.g", kF + 1.6, t.plus, "hanches");
  // ballon de la frappe de loin (vol lent = ralenti), puis « encore et encore » : ballons de tous les angles au fond du filet
  const cible: V3 = [LONG_X + 1.6, 3.5, 3.8];
  B.push([
    { k: "pos", t0: t.marque - 0.12, t1: kF, p: [17.9, 0.34, 2.5] },
    { k: "vol", t0: kF, t1: arr, de: [17.9, 0.34, 2.5], vers: cible, arc: 2.2 },
    { k: "vol", t0: arr, t1: arr + 0.3, de: cible, vers: [LONG_X + 2.6, 0.34, 3.6], arc: 0.05 },
    { k: "pos", t0: arr + 0.3, t1: t.plus - 0.1, p: [LONG_X + 2.6, 0.34, 3.6] },
  ]);
  F.push([1, arr]);
  for (let i = 0; i < 9; i++) {
    const t0 = t.encore + 0.2 + i * 0.5;
    const a = alea(i * 3.7);
    const de: V3 = [22 + a * 10, 0.34, -16 + ((i * 7) % 32)];
    const c: V3 = [LONG_X + 1.4, 0.7 + ((i * 5) % 7) * 0.5, -4.6 + ((i * 3) % 10) * 0.95];
    const repos: V3 = [LONG_X + 2.5 - ((i * 3) % 4) * 0.2, 0.34, -4.4 + ((i * 3) % 10) * 0.92];
    const dur = 0.5 + a * 0.2;
    B.push([
      { k: "vol", t0, t1: t0 + dur, de, vers: c, arc: 0.8 + a * 2 },
      { k: "vol", t0: t0 + dur, t1: t0 + dur + 0.25, de: c, vers: repos, arc: 0.05 },
      { k: "pos", t0: t0 + dur + 0.25, t1: t.plus - 0.1, p: repos },
    ]);
    F.push([1, t0 + dur]);
  }
  // les 17 buts d'une édition (275,3 → 278,2) : un ballon par but, compteur au ballon près
  const buts17: number[] = [];
  for (let i = 0; i < 17; i++) {
    const t0 = t.ed + 0.15 + (i / 16) * (t.dixsept - 0.55 - t.ed - 0.15);
    const a = alea(i * 5.9);
    const de: V3 = [30 + a * 6, 0.34, -12 + ((i * 11) % 24)];
    const c: V3 = [LONG_X + 1.4, 0.7 + ((i * 3) % 7) * 0.5, -4.6 + ((i * 7) % 10) * 0.95];
    const repos: V3 = [LONG_X + 2.5 - ((i * 5) % 4) * 0.2, 0.34 + (i % 4 === 3 ? 0.6 : 0), -4.4 + ((i * 7) % 10) * 0.92];
    const dur = 0.4;
    B.push([
      { k: "vol", t0, t1: t0 + dur, de, vers: c, arc: 0.5 + a * 1.5 },
      { k: "vol", t0: t0 + dur, t1: t0 + dur + 0.25, de: c, vers: repos, arc: 0.05 },
      { k: "pos", t0: t0 + dur + 0.25, t1: t.bo - 0.04, p: repos },
    ]);
    F.push([1, t0 + dur]);
    buts17.push(t0 + dur);
  }

  // ================================================================ soirée des sphères (280,9 → 291,1) : en costume
  hab("gala.cr", T_CR_COSTUME, [[t.bo - 0.5, -16, 3, "debout", 0.5], [t.avec + 0.5, -16, 3, "debout", 0.5]], 0.21, E_CR);
  vis("gala.cr", [t.bo - 0.05, t.avec - 0.05]);
  act("gala.cr", t.a2013, t.a2017 + 0.8, "applaudit");
  act("gala.cr", t.cinquieme + 0.2, t.egaler, "salut");
  act("gala.cr", t.egaler, t.avec, "regarde");

  // ================================================================ coupes (291,1 → 303,4)
  hab("c.cr", T_CR_MADRID, [[t.avec - 0.5, 0, 3.2, "debout", 0], [t.fin + 1, 0, 3.2, "debout", 0]], 0.21, E_CR);
  vis("c.cr", [t.souleve - 0.35, t.fin + 1]);
  act("c.cr", t.souleve - 0.35, t.premier, "trophee");
  act("c.cr", t.premier, t.fin + 1, "ovation");

  return { t, actions: A, vis: V, ballons: B, filets: F, buts17, habitants: H };
}

export const habitants = (mot: MotFn): Habitant[] => scenario(mot).habitants;
export const evenements = (_mot: MotFn): Record<string, number> => ({});

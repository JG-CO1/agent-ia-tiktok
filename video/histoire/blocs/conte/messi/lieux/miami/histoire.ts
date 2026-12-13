/**
 * Lieu « miami » (vidéo Messi, scène 6 « L'héritage », indice 6, mots 0 → 153) — instants clés calés sur les mots, personnages (étapes datées),
 * actions (poses par fenêtres), visibilité, trajectoires des ballons, dispositions des trophées. Module SANS React.
 *   443,5 huit sphères « 2023 » « 8 » · 448,3 Miami au couchant · 451,7 coupe « LEAGUES CUP » · 455,2 « 2024 » bouclier « SUPPORTERS' SHIELD »
 *   460,9 « COPA AMÉRICA 2024 » deux coupes · 465,4 deux trophées « MVP » « 2024 · 2025 » · 474,1 « 6 DÉCEMBRE 2025 » deux passes décisives « 3 – 1 »
 *   478,3 « MLS CUP » · 482,4 « 2026 » « 39 ANS » « 6E COUPE DU MONDE » · 486,7 la finale perdue · 490,6 les adieux « 208 MATCHS · 126 BUTS »
 *   496,6 il continue : il court avec le ballon au couchant · fin 499,5 (mot 154, début du lieu suivant).
 */
import type { V3 } from "../../../../geo";
import type { Tenue } from "../../../../avatar";
import type { Etape, Habitant, Mode } from "../../../../ville/foule";
import type { MotFn } from "../../../longue/contrat";
import { E_LM, T_LM_ARG, T_LM_ARG_CAPITAINE, T_LM_COSTUME, T_LM_MIAMI } from "../../cast";

const S = 6;
// ------------------------------------------------------------------ Instants (secondes globales)
export type Tps = ReturnType<typeof calcul>;
function calcul(mot: MotFn) {
  const m = (k: number) => mot(S, k);
  return {
    debut: m(0), a2023: m(1), huitieme: m(5), ballon: m(6), record: m(9),
    ville: m(10), rejoint: m(14), miami: m(16),
    lcup: m(19), remporte: m(25), leagues: m(27),
    shield0: m(29), an2024: m(30), termine: m(32), gagne: m(40), shield: m(42),
    copa: m(44), argentine: m(47), deuxieme: m(50), copaMot: m(51),
    mvp: m(54), m2024: m(55), m2025: m(58), meilleur: m(62), personne: m(70), deux: m(76),
    mls: m(80), d6: m(81), bat: m(84), trois: m(87),
    coupe: m(91), coupeMot: m(93), passes: m(98),
    wc: m(103), an2026: m(104), ans39: m(106), sixieme: m(111),
    finale: m(115), finaleMot: m(119), perd: m(122),
    adieux: m(126), adieuxMot: m(133), cent208: m(139), cent126: m(144), buts: m(146),
    suite: m(147), continue: m(151), fin: m(154),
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
/** Huit sphères dorées alignées sur la pelouse (de l'ouest vers l'est). */
export const SPHERES8: V3[] = Array.from({ length: 8 }, (_, i) => [-15.4 + i * 4.4, 0, 0] as V3);
export const COPAS: V3[] = [[-3.3, 0, -2.4], [3.3, 0, -2.4]];
export const MVPS: V3[] = [[-4.2, 0, 0], [4.2, 0, 0]];
export const ANS_MVP = ["2024", "2025"];
export const BOUCLIER: V3 = [0, 0, 0];
/** Le second ballon du 6 décembre et les buts : cibles dans le filet est. */
const CIBLE1: V3 = [49.0, 1.4, -2.6];
const CIBLE2: V3 = [49.0, 2.6, 2.8];

// ------------------------------------------------------------------ Tenues propres au lieu (génériques, sans numéro ni inscription)
const PEAUX = ["#C99A72", "#8A5A3C", "#E6B98F", "#6B4430", "#F0C9A8", "#A87048"];
const CHEV = ["#1A120C", "#3A2A1C", "#0C0A09", "#5A3A22", "#2A1E16"];
const mia = (i: number): Tenue => ({ genre: "figurant", peau: PEAUX[i % PEAUX.length], haut: "#F2A3C2", bas: "#18181B", chaussures: "#F2F2F2", cheveux: CHEV[i % CHEV.length] });
const arg = (i: number): Tenue => ({ ...T_LM_ARG, peau: PEAUX[(i + 1) % PEAUX.length], cheveux: CHEV[(i + 2) % CHEV.length] });
/** adversaires du 6 décembre 2025 : bleu et blanc génériques */
const advB = (i: number): Tenue => ({ genre: "figurant", peau: PEAUX[(i + 2) % PEAUX.length], haut: "#F4F4F4", bas: "#1F3F8A", chaussures: "#1C1C1C", cheveux: CHEV[(i + 1) % CHEV.length] });
/** adversaires de la finale 2026 : rouge et jaune génériques */
const advR = (i: number): Tenue => ({ genre: "figurant", peau: PEAUX[(i + 3) % PEAUX.length], haut: "#C8202E", bas: "#E8C030", chaussures: "#1C1C1C", cheveux: CHEV[(i + 3) % CHEV.length] });
const T_GARDIEN: Tenue = { genre: "figurant", peau: "#E6B98F", haut: "#2F8A6A", bas: "#1E2A24", chaussures: "#1C1C1C", cheveux: "#3A2A1C" };

// ------------------------------------------------------------------ Étapes
type Pt = [t: number, x: number, z: number, mode?: Mode, ry?: number, y?: number];
const et = (pts: Pt[]): Etape[] => pts.map(([t, x, z, mode, ry, y]) => ({ t, p: [x, y ?? 0, z] as V3, mode: mode ?? "debout", ...(ry !== undefined ? { ry } : {}) }));
const hab = (id: string, tenue: Tenue, pts: Pt[], graine: number, echelle = 1): Habitant => ({ id: `miami.${id}`, tenue, etapes: et(pts), graine, echelle });
const PI = Math.PI;

// ------------------------------------------------------------------ Scénario : actions, visibilité, ballons
export type NomAction = "frappe" | "passe" | "celebre" | "ecartes" | "trophee" | "salut" | "garde" | "plonge" | "assis" | "tetebasse" | "hanches" | "applaudit" | "regarde" | "ovation" | "saute";
export type Action = { t0: number; t1: number; n: NomAction; a?: number; objet?: "plat" | "coupe" };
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
  /** instants où un ballon touche le filet : [côté (-1 ouest, 1 est), instant] */
  filets: Array<[number, number]>;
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

function construire(mot: MotFn): Scenario {
  const t = tps(mot);
  const A: Record<string, Action[]> = {};
  const V: Record<string, Array<[number, number]>> = {};
  const act = (id: string, t0: number, t1: number, n: NomAction, a?: number, objet?: Action["objet"]) => (A[`miami.${id}`] ??= []).push({ t0, t1, n, a, objet });
  const vis = (id: string, ...w: Array<[number, number]>) => (V[`miami.${id}`] = w);
  const H: Habitant[] = [];
  const B: SegBallon[][] = [];
  const F: Array<[number, number]> = [];

  // ================================================================ 2023 : huit sphères (443,5 → 448,3), Messi en costume au bout de la rangée
  H.push(hab("lmc", T_LM_COSTUME, [[t.debut - 0.5, 23, 5.5, "marche"], [t.debut + 2.2, 19.6, 2.4, "debout", -2.0], [t.ville, 19.6, 2.4, "debout", -2.0]], 4, E_LM));
  vis("lmc", [t.debut - 1, t.ville]);
  act("lmc", t.huitieme - 0.3, t.record, "applaudit");
  act("lmc", t.record, t.ville, "salut");

  // ================================================================ Messi à Miami (448,3 → 474,1) puis le 6 décembre et la fin
  const fMatch = t.coupe;
  H.push(
    hab("lm", T_LM_MIAMI, [
      // arrivée : il entre sur la pelouse et salue le stade
      [t.ville - 0.2, 8, 12, "marche"],
      [t.rejoint + 0.6, 2, 4, "debout", 0.3],
      [t.lcup - 0.1, 2, 4, "debout", 0.3],
      // Leagues Cup : au centre du groupe
      [t.lcup, 0, 1, "debout", 0.15],
      [t.shield0 - 0.05, 0, 1, "debout", 0.15],
      // Supporters' Shield : derrière le bouclier
      [t.shield0, -1.4, -9, "marche"],
      [t.gagne - 0.4, -1.4, -3.6, "debout", 0.1],
      [t.copa - 0.05, -1.4, -3.6, "debout", 0.1],
      // MVP : il avance entre les deux trophées
      [t.mvp, 0, -7, "debout", 0],
      [t.meilleur - 0.6, 0, -7, "debout", 0],
      [t.meilleur - 0.55, 0, -6.8, "marche"],
      [t.personne - 0.2, 0, 2.6, "debout", 0],
      [t.mls - 0.05, 0, 2.6, "debout", 0],
      // 6 décembre 2025 : il conduit le ballon vers le but est et donne deux passes
      [t.mls, 12, -9, "course"],
      [t.d6 + 0.9, 21, -6.5, "course"],
      [t.bat - 0.2, 24.5, -5, "debout", PI / 2],
      [t.bat + 0.1, 24.5, -5, "course"],
      [t.trois - 0.7, 28.5, -1.6, "debout", PI / 2 + 0.2],
      [fMatch - 0.05, 28.5, -1.6, "debout", PI / 2 + 0.2],
      // MLS Cup : au centre, la coupe levée
      [fMatch, 0, 1, "debout", 0.2],
      [t.wc - 0.05, 0, 1, "debout", 0.2],
      // il continue : il court avec le ballon au couchant (vers l'ouest, ouvert)
      [t.suite - 0.1, 30, 8, "course"],
      [t.fin + 0.5, -10, 6.5, "course"],
    ], 1, E_LM),
  );
  vis("lm", [t.ville, t.copa], [t.mvp, t.wc], [t.suite, t.fin + 1]);
  act("lm", t.rejoint + 0.6, t.lcup, "salut");
  act("lm", t.lcup, t.remporte, "celebre");
  act("lm", t.remporte, t.shield0, "trophee", undefined, "plat");
  act("lm", t.gagne + 0.1, t.copa, "celebre");
  act("lm", t.meilleur - 0.6, t.meilleur - 0.55, "regarde");
  act("lm", t.personne - 0.2, t.deux, "regarde");
  act("lm", t.deux, t.mls, "ecartes");
  act("lm", t.bat - 0.45, t.bat - 0.1, "passe");
  act("lm", t.trois - 0.95, t.trois - 0.6, "passe");
  act("lm", t.trois - 0.2, fMatch, "celebre");
  act("lm", fMatch, t.wc, "trophee", undefined, "coupe");

  // coéquipiers de Miami (rose et noir génériques)
  const groupe: Array<[number, number, number]> = [[-3.4, -0.8, 0.4], [3.3, -1.0, -0.4], [-5.8, 1.8, 0.7], [5.6, 1.6, -0.6], [0.4, -3.6, 0], [-1.8, 3.6, 0.2]];
  groupe.forEach(([x, z, ry], i) => {
    const pts: Pt[] = [
      [t.ville - 0.2, 12 + i * 3, -14 + i * 4, "course"],
      [t.lcup - 0.6, x * 1.6, z * 1.6 - 2, "course"],
      [t.lcup, x, z, "debout", ry],
      // en ligne derrière le bouclier
      [t.shield0, -7 + i * 2.8, -11, "marche"],
      [t.gagne - 0.4, -7 + i * 2.8 + (i >= 3 ? 2.8 : 0), -4.6, "debout", 0],
      [t.copa - 0.05, -7 + i * 2.8 + (i >= 3 ? 2.8 : 0), -4.6, "debout", 0],
      // MLS Cup : autour de lui
      [fMatch, x * 1.1, z * 1.1 + 1, "debout", ry],
    ];
    H.push(hab(`m${i}`, mia(i + 1), pts, 41 + i));
    vis(`m${i}`, [t.ville, t.copa], [fMatch, t.wc]);
    act(`m${i}`, t.remporte + 0.1, t.shield0, "saute");
    act(`m${i}`, t.gagne + 0.1, t.copa, i % 2 ? "celebre" : "saute");
    act(`m${i}`, fMatch + 0.3, t.wc, i % 2 ? "saute" : "celebre");
  });

  // ================================================================ Copa América 2024 (460,9 → 465,4) : le capitaine et ses coéquipiers
  H.push(hab("lma", T_LM_ARG_CAPITAINE, [
    [t.copa - 0.1, 0, 1.2, "debout", 0],
    [t.mvp - 0.05, 0, 1.2, "debout", 0],
    // 2026 : il entre sur la pelouse (de la touche vers le centre)
    [t.wc - 0.1, -6, 26, "marche"],
    [t.finale - 0.4, -6, 11, "marche"],
    // la finale : il conduit, puis s'arrête, tête basse
    [t.finale - 0.05, -14, 2, "course"],
    [t.perd - 0.9, -3, 0.5, "course"],
    [t.perd - 0.5, -2.2, 0.4, "debout", -PI / 2 + 0.5],
    [t.adieux - 0.05, -2.2, 0.4, "debout", -PI / 2 + 0.5],
    // les adieux : seul au centre, il salue
    [t.adieux, 0, 0, "debout", 0],
    [t.suite, 0, 0, "debout", 0],
  ], 3, E_LM));
  vis("lma", [t.copa, t.mvp], [t.wc, t.suite]);
  act("lma", t.copa, t.deuxieme - 0.1, "applaudit");
  act("lma", t.deuxieme - 0.1, t.mvp, "celebre");
  act("lma", t.perd - 0.5, t.adieux, "tetebasse");
  act("lma", t.adieux + 0.3, t.suite, "ovation");
  const argPos: Array<[number, number, number]> = [[-6.2, 1.6, 0.5], [6.2, 1.5, -0.5], [-8.6, -0.6, 0.7], [8.5, -0.7, -0.7]];
  argPos.forEach(([x, z, ry], i) => {
    H.push(hab(`a${i}`, arg(i), [
      [t.copa - 0.1, x, z, "debout", ry],
      [t.mvp - 0.05, x, z, "debout", ry],
      // 2026 : ils suivent leur capitaine en file
      [t.wc - 0.1, -6 - (i + 1) * 2.2, 26 + (i + 1) * 2.6, "marche"],
      [t.finale - 0.4, -6 - (i + 1) * 2.2, 11 + (i + 1) * 2.6, "marche"],
      // la finale : dispersés, puis immobiles
      [t.finale - 0.05, -22 + i * 4, -13 + i * 3.5, "course"],
      [t.perd - 0.3, -17 + i * 3, -9 + i * 2.2, "debout", -PI / 2 + 0.3],
    ], 21 + i));
    vis(`a${i}`, [t.copa, t.mvp], [t.wc, t.adieux]);
    act(`a${i}`, t.copa, t.deuxieme, "applaudit");
    act(`a${i}`, t.deuxieme, t.mvp, i % 2 ? "saute" : "celebre");
    act(`a${i}`, t.perd - 0.3, t.adieux, i % 2 ? "hanches" : "tetebasse");
  });

  // ================================================================ 6 décembre 2025 (474,1 → 478,3) : deux passes décisives, deux buts
  const p1 = t.bat - 0.15; // première passe (le ballon quitte le pied)
  const r1 = p1 + 0.45; // reçue
  const b1 = r1 + 0.42; // au fond du filet
  const p2 = t.trois - 0.7;
  const r2 = p2 + 0.42;
  const b2 = r2 + 0.4;
  H.push(hab("t1", mia(2), [[t.mls, 26, -14, "course"], [r1, 37, -6, "debout", PI / 2], [t.coupe - 0.05, 37, -6, "debout", PI / 2]], 51));
  H.push(hab("t2", mia(4), [[t.mls, 22, 9, "course"], [r2, 38.5, 3.4, "debout", PI / 2], [t.coupe - 0.05, 38.5, 3.4, "debout", PI / 2]], 52));
  vis("t1", [t.mls, t.coupe]);
  vis("t2", [t.mls, t.coupe]);
  act("t1", r1, r1 + 0.32, "frappe");
  act("t1", b1 + 0.1, t.coupe, "celebre");
  act("t2", r2, r2 + 0.32, "frappe");
  act("t2", b2 + 0.1, t.coupe, "saute");
  const defs: Array<Pt[]> = [
    [[t.mls, 30, -2, "course"], [r1, 40, -3.6, "debout", -PI / 2]],
    [[t.mls, 34, 8, "course"], [r2, 41, 1.0, "debout", -PI / 2]],
    [[t.mls, 20, 2, "course"], [p2, 27, 1.5, "course"], [t.coupe, 31, 3, "debout", -PI / 2]],
    [[t.mls, 16, -14, "course"], [p1, 22, -10, "course"], [t.coupe, 26, -9, "debout", -PI / 2]],
  ];
  defs.forEach((pts, i) => {
    H.push(hab(`v${i}`, advB(i), pts, 61 + i));
    vis(`v${i}`, [t.mls, t.coupe]);
    act(`v${i}`, b1 + 0.3, t.coupe, i % 2 ? "hanches" : "tetebasse");
  });
  H.push(hab("gv", T_GARDIEN, [[t.mls, 46.5, 0, "debout", -PI / 2]], 65));
  vis("gv", [t.mls, t.coupe]);
  act("gv", t.mls, r1 + 0.1, "garde");
  act("gv", r1 + 0.15, r1 + 0.55, "plonge", -1);
  act("gv", r1 + 0.55, r2 + 0.1, "garde");
  act("gv", r2 + 0.15, r2 + 0.55, "plonge", 1);
  act("gv", r2 + 0.55, t.coupe, "assis");
  // ballon 1 : conduite, passe, frappe, filet ; ballon 2 : nouvelle action
  B.push([
    { k: "pied", id: "miami.lm", t0: t.mls - 0.1, t1: p1 },
    { k: "vol", t0: p1, t1: r1, de: { id: "miami.lm", t: p1 }, vers: { id: "miami.t1", t: r1 }, arc: 0.25 },
    { k: "vol", t0: r1 + 0.05, t1: b1, de: { id: "miami.t1", t: r1 + 0.05 }, vers: CIBLE1, arc: 0.5 },
    { k: "vol", t0: b1, t1: b1 + 0.3, de: CIBLE1, vers: [50.4, 0.34, -2.4], arc: 0.1 },
    { k: "pos", t0: b1 + 0.3, t1: t.coupe, p: [50.4, 0.34, -2.4] },
  ]);
  F.push([1, b1]);
  B.push([
    { k: "vol", t0: b1 + 0.2, t1: b1 + 0.75, de: [18, 0.34, 6], vers: { id: "miami.lm", t: b1 + 0.75 }, arc: 0.4 },
    { k: "pied", id: "miami.lm", t0: b1 + 0.75, t1: p2 },
    { k: "vol", t0: p2, t1: r2, de: { id: "miami.lm", t: p2 }, vers: { id: "miami.t2", t: r2 }, arc: 0.35 },
    { k: "vol", t0: r2 + 0.05, t1: b2, de: { id: "miami.t2", t: r2 + 0.05 }, vers: CIBLE2, arc: 0.7 },
    { k: "vol", t0: b2, t1: b2 + 0.3, de: CIBLE2, vers: [50.5, 0.34, 2.6], arc: 0.1 },
    { k: "pos", t0: b2 + 0.3, t1: t.coupe, p: [50.5, 0.34, 2.6] },
  ]);
  F.push([1, b2]);

  // ================================================================ Finale 2026 (486,7 → 490,6) : adversaires rouge et jaune, défaite sobre
  const rouges: Array<Pt[]> = [
    [[t.wc - 0.1, 10, 26, "marche"], [t.finale - 0.4, 10, 11, "marche"], [t.finale - 0.05, -4, 4, "course"], [t.perd - 0.6, -9, 3, "course"], [t.perd, -11, 6, "debout", 0.4]],
    [[t.wc - 0.1, 12.2, 28.6, "marche"], [t.finale - 0.4, 12.2, 13.6, "marche"], [t.finale - 0.05, -2, -3, "course"], [t.perd - 0.6, -7, -2, "course"], [t.perd, -12.5, 2.2, "debout", -0.4]],
    [[t.wc - 0.1, 14.4, 31.2, "marche"], [t.finale - 0.4, 14.4, 16.2, "marche"], [t.finale - 0.05, -20, 6, "course"], [t.perd - 0.6, -18, 7, "course"], [t.perd, -14, 4.6, "debout", 0.9]],
    [[t.wc - 0.1, 16.6, 33.8, "marche"], [t.finale - 0.4, 16.6, 18.8, "marche"], [t.finale - 0.05, -24, -4, "course"], [t.perd - 0.6, -18, -1, "course"], [t.perd, -13.6, 0.4, "debout", 1.2]],
  ];
  rouges.forEach((pts, i) => {
    H.push(hab(`e${i}`, advR(i), pts, 71 + i));
    vis(`e${i}`, [t.wc, t.adieux]);
    act(`e${i}`, t.perd, t.adieux, i % 2 ? "saute" : "celebre");
  });
  B.push([
    { k: "pied", id: "miami.lma", t0: t.finale - 0.05, t1: t.perd - 0.9 },
    { k: "vol", t0: t.perd - 0.9, t1: t.perd - 0.3, de: { id: "miami.lma", t: t.perd - 0.9 }, vers: [1.5, 0.34, -1.2], arc: 0.2 },
    { k: "pos", t0: t.perd - 0.3, t1: t.adieux, p: [1.5, 0.34, -1.2] },
  ]);

  // ================================================================ Il continue (496,6 → 499,5) : il court avec le ballon au couchant
  B.push([{ k: "pied", id: "miami.lm", t0: t.suite - 0.1, t1: t.fin + 1 }]);
  // ballons posés : arrivée à Miami, adieux
  B.push([{ k: "pos", t0: t.ville, t1: t.lcup, p: [3.2, 0.34, 5.4] }]);
  B.push([{ k: "pos", t0: t.adieux, t1: t.suite, p: [1.2, 0.34, 1.6] }]);

  return { t, actions: A, vis: V, ballons: B, filets: F, habitants: H };
}

export const habitants = (mot: MotFn): Habitant[] => scenario(mot).habitants;
export const evenements = (_mot: MotFn): Record<string, number> => ({});

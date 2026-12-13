/**
 * Lieu « stade » (vidéo Messi, scène 3 entière, indice 3, mots 0 → 242) — instants clés calés sur les mots, personnages (étapes datées),
 * actions (poses par fenêtres), visibilité, trajectoires des ballons, dispositions des trophées. Module SANS React.
 *   182,0 « 1ER MAI 2005 » · 186,4 Messi entre · 188,5 « 91' » · 190,6 passe · 192,3 lob au ralenti · 193,8 filet · 196,2 « 17 ANS »
 *   197,1 « 2005 » / « MOINS DE 20 ANS » · 201,5 « 2006 » coupe aux grandes anses · 204,4 quatre coupes « 1 / 4 » · 207,8 « PÉKIN 2008 » podium
 *   212,8 « 2009 » six coupes · 220,8 sphère dorée « 2009 » · 226,9 quatre sphères · 229,0 « MARS 2012 » cinq buts · 234,7 jauge « 91 »
 *   242,1 ligne « 85 » « 1972 » · 247,9 dominos · 250,4 « 778 MATCHS » · 254,5 « 672 BUTS » · 257,0 « 35 TROPHÉES » « 10 » « 4 » · 262,0 ovation.
 */
import type { V3 } from "../../../../geo";
import type { Tenue } from "../../../../avatar";
import type { Etape, Habitant, Mode } from "../../../../ville/foule";
import type { MotFn } from "../../../longue/contrat";
import { E_LM, T_LM_ARG, T_LM_BARCA, T_LM_COSTUME } from "../../cast";
import type { Forme } from "./objets";

const S = 3;
// ------------------------------------------------------------------ Instants (secondes globales)
export type Tps = ReturnType<typeof calcul>;
function calcul(mot: MotFn) {
  const m = (k: number) => mot(S, k);
  return {
    debut: m(0), entre: m(10), min91: m(18), passe: m(22), lobe: m(27), but: m(30), ans17: m(38),
    u20: m(40), u20txt: m(50),
    c2006: m(56), quatre: m(64), q4: m(68),
    pekin: m(74), medaille: m(83),
    p2009: m(86), an2009: m(88), champ: m(92), roi: m(94), ligue: m(99), termine: m(103), six: m(106),
    bo: m(108), recoit: m(111), argentin: m(120), encore: m(128), trois: m(130), annees: m(131),
    mars: m(133), cinq: m(143),
    record: m(153), q91: m(162), prec: m(175), q85: m(178), an1972: m(182),
    records: m(186), tombent: m(188),
    saisons: m(194), m778: m(204), matchs: m(205), marque: m(206), b672: m(209), buts: m(210),
    remporte: m(211), t35: m(213), trophees: m(214), dix: m(216), quatre4: m(220),
    plus: m(224), fin: mot(S + 1, 0),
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
export const COUPES_2006: V3[] = [[-9, 0, 0], [-3, 0, 0], [3, 0, 0], [9, 0, 0]];
const arc2009 = (i: number): V3 => {
  const a = ((-50 + i * 20) * Math.PI) / 180;
  return [12 * Math.sin(a), 0, 10 - 12 * Math.cos(a)];
};
export const COUPES_2009: V3[] = [0, 1, 2, 3, 4, 5].map(arc2009);
export const FORMES_2009: Forme[] = ["coupe", "plat", "anses", "petite", "statuette", "bouclier"];
export const SPHERES: V3[] = [[-7.5, 0, 0], [-2.5, 0, 0], [2.5, 0, 0], [7.5, 0, 0]];
export const ANS_SPHERES = ["2009", "2010", "2011", "2012"];
export const DOMINOS: V3[] = Array.from({ length: 13 }, (_, i) => [-24 + i * 4, 0, 6] as V3);
/** 35 trophées en grille 7 × 5 : rangée de devant (z = 8) = 4 grandes coupes aux anses ; 10 coupes élancées (championnats). */
export const GRILLE35: Array<{ p: V3; f: Forme; g: "ligue" | "champ" | "autre"; ordre: number }> = (() => {
  const rangs: Forme[][] = [
    ["petite", "plat", "statuette", "bouclier", "statuette", "plat", "petite"],
    ["statuette", "petite", "plat", "petite", "plat", "petite", "statuette"],
    ["petite", "coupe", "plat", "coupe", "plat", "coupe", "petite"],
    ["coupe", "coupe", "coupe", "coupe", "coupe", "coupe", "coupe"],
    ["plat", "anses", "anses", "bouclier", "anses", "anses", "plat"],
  ];
  const out: Array<{ p: V3; f: Forme; g: "ligue" | "champ" | "autre"; ordre: number }> = [];
  rangs.forEach((r, j) =>
    r.forEach((f, i) => {
      const n = out.length;
      out.push({ p: [-13.5 + i * 4.5, 0, -10 + j * 4.6], f, g: f === "anses" ? "ligue" : f === "coupe" ? "champ" : "autre", ordre: (n * 17) % 35 });
    }),
  );
  return out;
})();
/** Cinq frappes de mars 2012 : cibles dans le filet est et points de repos. */
export const CIBLES_2012: V3[] = [[49.2, 1.0, -3.9], [49.2, 3.3, 3.6], [49.2, 0.8, 2.2], [49.2, 3.5, -2.4], [49.2, 2.0, 4.3]];
export const REPOS_2012: V3[] = [[50.6, 0.34, -3.5], [50.7, 0.34, 3.2], [50.3, 0.34, 1.6], [50.6, 0.98, -3.2], [50.5, 0.34, 4.4]];

// ------------------------------------------------------------------ Tenues propres au lieu (génériques, sans numéro ni inscription)
const PEAUX = ["#C99A72", "#8A5A3C", "#E6B98F", "#6B4430", "#F0C9A8", "#A87048"];
const CHEV = ["#1A120C", "#3A2A1C", "#0C0A09", "#5A3A22", "#2A1E16"];
const coeq = (i: number): Tenue => ({ genre: "figurant", peau: PEAUX[i % PEAUX.length], haut: "#1F4AA8", bas: "#7A1E3A", chaussures: "#F2F2F2", cheveux: CHEV[i % CHEV.length] });
const T_PASSEUR: Tenue = { ...coeq(0), peau: "#B07A52", cheveux: "#1E1510", longs: "#1E1510" };
const adv = (i: number): Tenue => ({ genre: "figurant", peau: PEAUX[(i + 2) % PEAUX.length], haut: "#F2F2F2", bas: "#1C1C1E", chaussures: "#1C1C1C", cheveux: CHEV[(i + 1) % CHEV.length] });
const T_GARDIEN: Tenue = { genre: "figurant", peau: "#E6B98F", haut: "#3B4150", bas: "#22252E", chaussures: "#1C1C1C", cheveux: "#3A2A1C" };
const T_GARDIEN2: Tenue = { genre: "figurant", peau: "#C99A72", haut: "#2F7A5A", bas: "#1E2A24", chaussures: "#1C1C1C", cheveux: "#1A120C" };
const arg = (i: number): Tenue => ({ ...T_LM_ARG, peau: PEAUX[(i + 1) % PEAUX.length], cheveux: CHEV[(i + 2) % CHEV.length] });
const T_GRIS1: Tenue = { genre: "figurant", peau: "#B98A66", haut: "#8E939E", bas: "#565B66", chaussures: "#2A2A2A", cheveux: "#2A1E16" };
const T_GRIS2: Tenue = { genre: "figurant", peau: "#7E5236", haut: "#C9CCD2", bas: "#44474F", chaussures: "#2A2A2A", cheveux: "#0C0A09" };

// ------------------------------------------------------------------ Étapes
type Pt = [t: number, x: number, z: number, mode?: Mode, ry?: number, y?: number];
const et = (pts: Pt[]): Etape[] => pts.map(([t, x, z, mode, ry, y]) => ({ t, p: [x, y ?? 0, z] as V3, mode: mode ?? "debout", ...(ry !== undefined ? { ry } : {}) }));
const hab = (id: string, tenue: Tenue, pts: Pt[], graine: number, echelle = 1): Habitant => ({ id: `stade.${id}`, tenue, etapes: et(pts), graine, echelle });
const PI = Math.PI;

// ------------------------------------------------------------------ Scénario : actions, visibilité, ballons
export type NomAction = "frappe" | "lob" | "passe" | "celebre" | "ecartes" | "trophee" | "salut" | "garde" | "sautg" | "plonge" | "assis" | "tetebasse" | "hanches" | "applaudit" | "regarde" | "ovation";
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
  const act = (id: string, t0: number, t1: number, n: NomAction, a?: number) => (A[`stade.${id}`] ??= []).push({ t0, t1, n, a });
  const vis = (id: string, ...w: Array<[number, number]>) => (V[`stade.${id}`] = w);
  const H: Habitant[] = [];
  const B: SegBallon[][] = [];
  const F: Array<[number, number]> = [];

  // ================================================================ 1er mai 2005 (182,0 → 197,1)
  const fin05 = t.u20;
  const k1 = t.lobe - 0.1; // début du geste du lob
  const kB = k1 + 0.25; // le ballon quitte le pied
  const arr = kB + 1.3; // le ballon passe la ligne (vol lent : ralenti)
  const pRecoit = t.passe + 0.75;
  H.push(
    hab("lm", T_LM_BARCA, [
      [t.debut - 0.5, -2, 34.5, "debout", PI],
      [t.entre + 0.15, -2, 34.5, "course"],
      [t.entre + 2.0, 6, 22, "course"],
      [t.entre + 3.5, 18, 12, "course"],
      [pRecoit, 30, 4.2, "course"],
      [k1 - 0.02, 35, 1.8, "debout", PI / 2],
      [arr + 0.1, 35, 1.8, "course", PI / 2],
      [arr + 2.0, 41, 19.5, "debout", -0.9],
      [fin05, 41, 19.5, "debout", -0.9],
      // mars 2012
      [t.mars - 0.05, 24, -4, "course"],
      [t.mars + 0.85, 33.5, -2.2, "debout", PI / 2],
      [t.mars + 2.6, 34, 1.5, "debout", PI / 2],
      [t.record, 34, 1.5, "debout", PI / 2],
      // 778 matchs
      [t.saisons - 0.02, -34, 6, "course"],
      [t.matchs + 0.2, 8, 6, "debout", PI / 2],
      // ovation finale
      [t.plus - 0.05, 0, 0, "debout", 0.25],
      [t.fin + 1, 0, 0, "debout", 0.25],
    ], 1, E_LM),
  );
  vis("lm", [t.debut - 1, fin05], [t.mars, t.record], [t.saisons, t.matchs + 0.3], [t.plus, t.fin + 1]);
  act("lm", t.debut - 1, t.entre, "hanches");
  act("lm", k1, k1 + 0.55, "lob");
  act("lm", k1 + 0.55, arr + 0.1, "regarde");
  act("lm", arr + 0.1, arr + 2.0, "ecartes");
  act("lm", arr + 2.0, fin05, "celebre");
  act("lm", t.plus + 0.2, t.fin + 1, "ovation");

  H.push(
    hab("passeur", T_PASSEUR, [
      [t.debut - 0.5, -6, -6, "course"],
      [t.passe - 0.15, 19.5, -5.5, "debout", 0.85],
      [t.passe + 0.45, 19.5, -5.5, "course"],
      [arr + 0.2, 33, 8, "course"],
      [arr + 2.2, 39.2, 18.2, "debout", 0.6],
    ], 11),
  );
  vis("passeur", [t.debut - 1, fin05]);
  act("passeur", t.passe - 0.15, t.passe + 0.4, "passe");
  act("passeur", arr + 2.2, fin05, "celebre");
  const fig: Array<[string, Tenue, Pt[], NomAction?]> = [
    ["c1", coeq(1), [[t.debut - 0.5, 10, 22, "course"], [t.lobe, 30, 26, "course"], [arr + 2.3, 39.5, 21.6, "debout", -2.2]], "celebre"],
    ["c2", coeq(2), [[t.debut - 0.5, -15, -2, "course"], [t.lobe, 8, -14, "course"], [arr + 2.6, 42.8, 17.4, "debout", -1.4]], "celebre"],
    ["c3", coeq(3), [[t.debut - 0.5, -30, 10, "course"], [arr, -5, 8, "course"], [fin05, 4, 10, "debout"]]],
    ["c4", coeq(4), [[t.debut - 0.5, -25, -15, "course"], [arr, -8, -12, "debout"]]],
    ["a1", adv(1), [[t.debut - 0.5, 12, 4, "course"], [t.passe, 24, 2, "course"], [k1 + 0.3, 33.4, -0.6, "debout", PI / 2]], "hanches"],
    ["a2", adv(2), [[t.debut - 0.5, 36, -6, "course"], [t.passe, 38, -4, "course"], [k1 + 0.4, 40, -2.6, "debout", PI / 2]], "tetebasse"],
    ["a3", adv(3), [[t.debut - 0.5, 38, 7, "course"], [k1, 37, 7.5, "debout", PI / 2]], "tetebasse"],
    ["a4", adv(4), [[t.debut - 0.5, 5, -12, "course"], [t.passe, 20, -9, "course"], [arr, 22, -10, "debout", PI / 2]], "hanches"],
    ["a5", adv(5), [[t.debut - 0.5, 0, 18, "course"], [k1, 15, 14, "debout", PI / 2]]],
  ];
  for (const [id, tenue, pts, fin] of fig) {
    H.push(hab(id, tenue, pts, id.length * 7 + id.charCodeAt(1)));
    vis(id, [t.debut - 1, fin05]);
    if (fin) act(id, arr + (fin === "celebre" ? 2.3 : 0.4), fin05, fin);
  }
  H.push(hab("g1", T_GARDIEN, [[t.debut - 0.5, 46, 0, "debout", -PI / 2], [k1 - 0.5, 46, 0, "course", -PI / 2], [k1 + 0.2, 43.3, 1.0, "debout", -PI / 2]], 5));
  vis("g1", [t.debut - 1, fin05]);
  act("g1", t.debut - 1, k1 - 0.5, "garde");
  act("g1", k1 + 0.25, k1 + 0.95, "sautg");
  act("g1", k1 + 1.1, fin05, "assis");

  // ballon du but : conduite du passeur, passe, conduite de Messi, lob, filet
  B.push([
    { k: "pied", id: "stade.passeur", t0: t.debut - 1, t1: t.passe + 0.05 },
    { k: "vol", t0: t.passe + 0.05, t1: pRecoit, de: { id: "stade.passeur", t: t.passe + 0.05 }, vers: { id: "stade.lm", t: pRecoit }, arc: 0.2 },
    { k: "pied", id: "stade.lm", t0: pRecoit, t1: kB },
    { k: "vol", t0: kB, t1: arr, de: { id: "stade.lm", t: kB }, vers: [48.6, 2.3, 0.3], arc: 6.2 },
    { k: "vol", t0: arr, t1: arr + 0.32, de: [48.6, 2.3, 0.3], vers: [50.5, 0.34, 0.5], arc: 0.15 },
    { k: "pos", t0: arr + 0.32, t1: fin05, p: [50.5, 0.34, 0.5] },
  ]);
  F.push([1, arr + 0.05]);

  // ================================================================ U-20 2005 (197,1 → 201,4) et Pékin 2008 (207,8 → 212,8)
  H.push(hab("lmarg", T_LM_ARG, [[t.u20 - 0.2, 0, 0, "debout", 0], [t.pekin - 0.3, 0, 0, "debout", 0], [t.pekin - 0.25, 0, 0, "debout", 0, 1.52], [t.p2009, 0, 0, "debout", 0, 1.52]], 3, E_LM));
  vis("lmarg", [t.u20, t.c2006], [t.pekin, t.p2009]);
  act("lmarg", t.u20, t.u20 + 0.4, "celebre");
  act("lmarg", t.u20 + 0.4, t.c2006, "trophee");
  act("lmarg", t.pekin, t.medaille + 0.2, "applaudit");
  act("lmarg", t.medaille + 0.2, t.p2009, "ovation");
  const u20: Array<[number, number, number]> = [[-3.2, -1.6, 0.3], [3.1, -1.3, -0.3], [-5.6, 1.0, 0.6], [5.4, 0.8, -0.6], [0.2, -3.4, 0]];
  u20.forEach(([x, z, ry], i) => {
    H.push(hab(`u${i}`, arg(i), [[t.u20 - 0.2, x, z, "debout", ry]], 21 + i));
    vis(`u${i}`, [t.u20, t.c2006]);
    act(`u${i}`, t.u20, t.c2006, "celebre");
  });
  H.push(hab("p2", T_GRIS1, [[t.pekin - 0.2, -2.65, 0, "debout", 0.1, 1.02]], 31));
  H.push(hab("p3", T_GRIS2, [[t.pekin - 0.2, 2.65, 0, "debout", -0.1, 0.62]], 32));
  vis("p2", [t.pekin, t.p2009]);
  vis("p3", [t.pekin, t.p2009]);
  act("p2", t.pekin, t.p2009, "applaudit");
  act("p3", t.pekin, t.p2009, "applaudit");
  // le ballon au pied de l'estrade (fil conducteur)
  B.push([{ k: "pos", t0: t.u20, t1: t.c2006, p: [1.4, 0.34, 2.2] }]);

  // ================================================================ Ballon d'Or 2009 (220,8 → 229,0)
  H.push(hab("lmcost", T_LM_COSTUME, [[t.bo - 0.3, -13, 5.5, "marche"], [t.bo + 1.6, -5.4, 2.6, "debout", 0.15], [t.mars, -5.4, 2.6, "debout", 0.15]], 4, E_LM));
  vis("lmcost", [t.bo, t.mars]);
  act("lmcost", t.recoit + 0.1, t.argentin, "salut");
  act("lmcost", t.argentin, t.encore, "regarde");
  act("lmcost", t.encore, t.mars, "applaudit");

  // ================================================================ Mars 2012 : cinq buts (229,0 → 234,7)
  const K = [0, 1, 2, 3, 4].map((i) => t.mars + 1.0 + i * 0.56);
  H.push(hab("g2", T_GARDIEN2, [[t.mars - 0.2, 46.5, 0, "debout", -PI / 2]], 8));
  vis("g2", [t.mars, t.record]);
  act("g2", t.mars - 0.2, K[0], "garde");
  const b2012: SegBallon[] = [{ k: "pied", id: "stade.lm", t0: t.mars - 0.05, t1: K[0] + 0.12 }];
  K.forEach((k, i) => {
    act("lm", k - 0.15, k + 0.35, "frappe");
    act("g2", k + 0.05, k + 0.42, "plonge", i % 2 ? 1 : -1);
    if (i < 4) act("g2", k + 0.42, K[i + 1] + 0.05, "garde");
    const vol: SegBallon = { k: "vol", t0: k + 0.12, t1: k + 0.52, de: { id: "stade.lm", t: k + 0.12 }, vers: CIBLES_2012[i], arc: 0.6 + (i % 2) * 0.8 };
    const chute: SegBallon = { k: "vol", t0: k + 0.52, t1: k + 0.8, de: CIBLES_2012[i], vers: REPOS_2012[i], arc: 0.1 };
    const repos: SegBallon = { k: "pos", t0: k + 0.8, t1: t.record, p: REPOS_2012[i] };
    if (i === 0) B.push([...b2012, vol, chute, repos]);
    else B.push([{ k: "vol", t0: k - 0.4, t1: k + 0.12, de: [28, 0.34, 9], vers: { id: "stade.lm", t: k + 0.12 }, arc: 0.3 }, vol, chute, repos]);
    F.push([1, k + 0.5]);
  });
  act("g2", K[4] + 0.42, t.record, "assis");

  // ================================================================ 778 matchs (250,4 → 254,5) : Messi conduit le ballon, deux défenseurs génériques
  H.push(hab("d1", adv(7), [[t.saisons - 0.02, -40, 9, "course"], [t.matchs + 0.2, 1.5, 8.8, "debout", PI / 2]], 41));
  H.push(hab("d2", adv(8), [[t.saisons - 0.02, -26, 1, "course"], [t.matchs + 0.2, 12, 3.4, "debout", -PI / 2]], 42));
  vis("d1", [t.saisons, t.matchs + 0.3]);
  vis("d2", [t.saisons, t.matchs + 0.3]);
  B.push([{ k: "pied", id: "stade.lm", t0: t.saisons, t1: t.matchs + 0.3 }]);

  // ================================================================ 672 buts (254,5 → 257,0) : une pluie de ballons dans le filet ouest
  for (let i = 0; i < 22; i++) {
    const a = (i * 0.618) % 1;
    const t0 = t.matchs + 0.05 + i * 0.09;
    const dur = 0.55 + a * 0.25;
    const de: V3 = [-30 + a * 6, 0.34, -12 + ((i * 7) % 24)];
    const cible: V3 = [-49.3, 0.6 + ((i * 5) % 7) * 0.5, -4.6 + ((i * 3) % 10) * 0.95];
    const repos: V3 = [-50.3 - ((i * 3) % 4) * 0.25, 0.34 + (i % 3 === 2 ? 0.6 : 0), -4.4 + ((i * 3) % 10) * 0.92];
    B.push([
      { k: "vol", t0, t1: t0 + dur, de, vers: cible, arc: 1 + a * 3 },
      { k: "vol", t0: t0 + dur, t1: t0 + dur + 0.25, de: cible, vers: repos, arc: 0.05 },
      { k: "pos", t0: t0 + dur + 0.25, t1: t.remporte, p: repos },
    ]);
    F.push([-1, t0 + dur]);
  }

  // ================================================================ ovation finale : le ballon posé près de lui
  B.push([{ k: "pos", t0: t.plus, t1: t.fin + 1, p: [1.1, 0.34, 1.4] }]);

  return { t, actions: A, vis: V, ballons: B, filets: F, habitants: H };
}

export const habitants = (mot: MotFn): Habitant[] => scenario(mot).habitants;
export const evenements = (_mot: MotFn): Record<string, number> => ({});

/**
 * « Règle n°30 : un dessin qu'on t'a fait, tu le jettes pas » (dessin) — PUR : découpage calé sur les mots, instants des gestes, géographie des lieux.
 * LA STAR : des personnages plats, au crayon de couleur (crayon.ts, papiers.ts, Papiers.tsx), animés à 8 images par seconde dans un monde en volume qui bouge normalement.
 * FIL ROUGE : la couronne jaune sur chaque dessin, et le crayon jaune usé jusqu'au bout. Zoé ne voit JAMAIS Noah jeter. Noah ne se moque pas d'elle. 1 u ≈ 0,6 m.
 * COULOIR : le long de z, x ± 2,15 ; la porte de Noah derrière la caméra (z = 7,6), celle de Zoé à droite, une fenêtre et la lune au fond (z = −8,6).
 * CHAMBRE DE NOAH : mur vide au fond (z = −2,6), porte à gauche du mur, corbeille au milieu, lit à droite, bureau à gauche. CHAMBRE DE ZOÉ : petite table au milieu, lit à droite.
 */
import { PI, alea, borne, fen, k01, lisse, mel, type V3 } from "../fleurs/poses";
import { f, horloge, t, type Donnees } from "../atelier/temps";

export const DECOUPE = [
  ["couloir", 0, 0], ["attend", 0, 4],
  ["regle", 1, 0], ["fait", 1, 7], ["sinon", 1, 16], ["pied", 1, 19],
  ["soeur", 2, 0], ["jour", 2, 7], ["frerot", 2, 11], ["mal", 2, 13], ["casse", 2, 15], ["brandit", 2, 17],
  ["feuille", 3, 1], ["jambe", 3, 10], ["poubelle", 3, 15],
  ["nuit", 4, 0], ["scritch", 4, 4], ["mur", 4, 7], ["bout", 4, 16],
  ["salut", 5, 0], ["boite", 5, 1], ["elle", 5, 4],
  ["derriere", 6, 0], ["quarante", 6, 3], ["pompier", 6, 6], ["vole", 6, 9], ["maison", 6, 12],
  ["mais", 7, 0], ["bensi", 7, 6], ["voit", 7, 8],
  ["couronne", 8, 0], ["jours", 8, 3],
  ["colle", 9, 0], ["unparun", 9, 7], ["nez", 9, 10],
  ["tour", 10, 0], ["cape", 10, 10], ["pire", 10, 14], ["moi", 10, 20],
  ["sorti", 11, 0], ["bras", 11, 9],
  ["abonne", 12, 0], ["demain", 12, 6], ["question", 12, 9],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export const H = horloge(DECOUPE);
export type Plan = (typeof DECOUPE)[number][0];
export type { Donnees };

/** Tailles : Noah (13 ans), Zoé (5 ans), un adulte. */
export const EN = 0.85, EZ = 0.55, EA = 0.98;
/** Une unité de crayon en u : le premier dessin fait 2,2 u de haut. */
export const UC = 0.0152;
// ------------------------------------------------------------------ Le couloir
export const XM = 2.15, HC = 4.3, ZF = -8.6, ZD = 7.6, /** pilier du mur gauche : il avance de XP */ XP = 0.5, ZP0 = 1.3, ZP1 = -0.1;
/** Cadre et prise du mur gauche, sur le chemin du trait rouge. */
export const CADRE: V3 = [-XM, 1.62, 3.6], PRISE: V3 = [-XM, 0.86, -1.35];
/** Porte de Zoé (mur droit) : milieu. */
export const ZPZ = -1.5;
/** La corbeille, au bout du couloir la nuit ; dans la chambre le jour. */
export const CORB_C: V3 = [0.0, 0, -4.9], CORB_N: V3 = [-0.05, 0, -1.5];
// ------------------------------------------------------------------ La chambre de Noah
export const ZMUR = -2.6, HN = 5.2, /** milieu du mur vide */ XV = 0.95, YV = 2.86, COLS = 7, RANGS = 6, DX = 0.655, DY = 0.635;
export const LITN: V3 = [2.62, 0, 0.35], HLN = 0.72;
// ------------------------------------------------------------------ La chambre de Zoé
export const TABZ: V3 = [-0.35, 0, 0.2], HTZ = 0.66, LITZ: V3 = [1.95, 0, -1.25], HLZ = 0.6;
// ------------------------------------------------------------------ La rue : façades à z = −3, trottoir devant
export const ZR = -3.0, PAN: V3 = [-0.62, 0, -0.9], POUB: V3 = [1.0, 0, -1.35], XFR = -2.75, XPR = 3.35;

/** Image propre des dessins : 8 par seconde. */
export const huit = (T: number): number => Math.floor(T * 8 + 1e-4) / 8;
/** Version du trait (0, 1, 2) à l'instant T : il bout. */
export const bout = (T: number, g = 0): number => (Math.floor(T * 8 + 1e-4) + g) % 3;

// ------------------------------------------------------------------ Instants
const calc = (d: Donnees) => {
  const c = (n: Plan) => H.bornes(d, n)[0];
  return {
    c, fin: d.fin,
    recule: 0.42, eclos: c("sinon") + 0.12, gratte: c("pied") + 0.1,
    donne: c("soeur") + 0.5, craque: t(d, 2, 16) + 0.06, froisse: c("poubelle") - 0.02, lance: c("poubelle") + 0.16, tombe: f(d, 3, 15) + 0.02,
    tremble: c("nuit") + 0.25, s0: t(d, 4, 4) - 0.02, s1: t(d, 4, 5) - 0.02, s2: t(d, 4, 6) - 0.02, sf: f(d, 4, 6) + 0.2,
    suit: c("mur") - 0.5, montre: c("bout") + 0.7, salut: c("salut"), jambeD: t(d, 5, 3) - 0.18, porteZ: t(d, 5, 5) - 0.1,
    gonfle: c("derriere") + 0.18, saute: t(d, 6, 1) + 0.2, vol: c("quarante") - 0.22, pose: t(d, 6, 5) + 0.1,
    eau: t(d, 6, 8), decolle: c("vole"), porte: t(d, 6, 14) - 0.1, main: t(d, 6, 18),
    proteste: t(d, 7, 0), bensi: t(d, 7, 6), voit: t(d, 7, 13),
    c1: c("couronne") + 0.42, c2: c("couronne") + 0.84,
    colle: c("colle"), nez: t(d, 9, 16) - 0.25,
    trace: c("tour") + 0.2, cape: t(d, 10, 13), leve: c("pire") + 0.35, tend: t(d, 10, 18), voila: c("moi"),
    sort: c("sorti") + 0.35, debout: c("sorti") + 1.55, ouvre: c("bras") - 0.05, serre: t(d, 11, 12) + 0.1, clos: t(d, 11, 15) + 0.12, noah: t(d, 11, 15) + 0.05,
    toi: t(d, 12, 2) - 0.1, pan: t(d, 12, 7) - 0.1, crayon: c("question") + 0.5, regardeC: t(d, 12, 12) - 0.1, revient: t(d, 12, 16), final: t(d, 12, 19) + 0.3,
  };
};
const memo = new WeakMap<Donnees, ReturnType<typeof calc>>();
export const E = (d: Donnees) => { let e = memo.get(d); if (!e) memo.set(d, (e = calc(d))); return e; };

const DANS: Record<Plan, string> = {
  couloir: "couloir", attend: "couloir", regle: "rue", fait: "rue", sinon: "rue", pied: "rue",
  soeur: "noah", jour: "noah", frerot: "noah", mal: "zoe", casse: "zoe", brandit: "zoe",
  feuille: "noah", jambe: "noah", poubelle: "noah", nuit: "noahNuit", scritch: "couloir", mur: "couloir", bout: "couloir",
  salut: "couloir", boite: "couloir", elle: "couloir", derriere: "couloir", quarante: "couloir", pompier: "couloir", vole: "couloir", maison: "couloir",
  mais: "couloir", bensi: "couloir", voit: "couloir", couronne: "couloir", jours: "zoeNuit",
  colle: "noahMur", unparun: "noahMur", nez: "noahMur", tour: "zoe", cape: "zoe", pire: "zoe", moi: "zoe", sorti: "zoe", bras: "zoe",
  abonne: "noahMur", demain: "rue", question: "noahMur",
};
/** T ≥ 200 : hors du film, poses des deux miniatures. 200 = dans le couloir, 210 = la corbeille. */
export const lieuDe = (d: Donnees, T: number): string => (T >= 210 ? "noahNuit" : T >= 200 ? "couloir" : DANS[H.seg(d, T)]);

// ------------------------------------------------------------------ Le trait rouge : son chemin sur le mur gauche (point, normale)
export type PtMur = { p: V3; n: V3 };
/** Chemin du trait : papier peint, par-dessus le cadre, le coin du pilier, puis autour de la prise. */
export const CHEMIN: PtMur[] = (() => {
  const R: PtMur[] = [], M: V3 = [1, 0, 0], add = (p: V3, n: V3 = M) => R.push({ p, n }), X = -XM, y = (z: number) => 1.42 + 0.13 * Math.sin(z * 1.9) + 0.05 * Math.sin(z * 5.3);
  for (let z = 6.7; z > 4.32; z -= 0.12) add([X, y(z), z]);
  // le cadre : il monte dessus, le traverse, redescend
  const yc = CADRE[1] - 0.08; add([X, mel(y(4.3), yc, 0.6), 4.26]); add([X + 0.06, yc, 4.21]); add([X + 0.115, yc, 4.17]);
  for (let z = 4.1; z > 3.1; z -= 0.12) add([X + 0.115, yc + 0.07 * Math.sin(z * 7), z]);
  add([X + 0.115, yc, 3.03]); add([X + 0.06, yc, 2.99]); add([X, yc - 0.02, 2.94]);
  for (let z = 2.8; z > ZP0 + 0.1; z -= 0.12) add([X, mel(yc, y(z), borne((2.8 - z) / 0.7)), z]);
  // le coin du pilier : trois faces
  for (let x = X + 0.03; x < X + XP - 0.02; x += 0.1) add([x, y(ZP0) + 0.03 * Math.sin(x * 9), ZP0], [0, 0, 1]);
  add([X + XP, y(ZP0), ZP0], [0.707, 0, 0.707]); for (let z = ZP0 - 0.1; z > ZP1 + 0.05; z -= 0.12) add([X + XP, y(z), z]); add([X + XP, y(ZP1), ZP1], [0.707, 0, -0.707]);
  for (let x = X + XP - 0.1; x > X + 0.04; x -= 0.1) add([x, y(ZP1), ZP1], [0, 0, -1]);
  for (let z = ZP1 - 0.08; z > -0.72; z -= 0.1) add([X, mel(y(z), PRISE[1], lisse((ZP1 - z) / 0.62)), z]);
  // la prise : un tour complet
  for (let i = 0; i <= 22; i++) { const a = (i / 22) * 2 * PI * 1.06; add([X, PRISE[1] + 0.3 * Math.sin(a) * 0.95, PRISE[2] + 0.34 * Math.cos(a) + 0.24 * (1 - i / 22) * 0]); }
  for (let z = PRISE[2] - 0.45; z > -8.2; z -= 0.14) add([X, mel(PRISE[1], y(z), lisse((PRISE[2] - 0.45 - z) / 1.1)), z]);
  return R;
})();
const CUM = (() => { const c = [0]; for (let i = 1; i < CHEMIN.length; i++) { const a = CHEMIN[i - 1].p, b = CHEMIN[i].p; c.push(c[i - 1] + Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])); } return c; })();
export const LCH = CUM[CUM.length - 1];
/** Point du chemin à la distance `s`. */
export function surChemin(s: number): PtMur { const q = borne(s, 0, LCH); let i = 1; while (i < CUM.length - 1 && CUM[i] < q) i++; const k = (q - CUM[i - 1]) / Math.max(1e-5, CUM[i] - CUM[i - 1]), a = CHEMIN[i - 1], b = CHEMIN[i], m = (u: V3, v: V3): V3 => [mel(u[0], v[0], k), mel(u[1], v[1], k), mel(u[2], v[2], k)]; return { p: m(a.p, b.p), n: k < 0.5 ? a.n : b.n }; }
/** Longueur déjà tracée : trois coups (« scritch ») qui avancent, puis tout le mur. */
export function trace(d: Donnees, T: number): number { const e = E(d), p = H.index(d, T), i = (n: Plan) => DECOUPE.findIndex((q) => q[0] === n); if (T >= 200) return LCH; if (p < i("nuit") && p > 1) return 0; if (p > i("scritch") || p <= 1) return LCH; const D = [2.55, 6.0, 9.4]; return 1.7 + (D[0] - 0.8) * k01(T, e.s0, e.s0 + 0.86) + (D[1] - D[0]) * k01(T, e.s1 - 0.08, e.s1 + 0.86) + (D[2] - D[1]) * k01(T, e.s2 - 0.1, e.sf); }

/** Place des dessins sur le mur de la chambre : 42 cases, le « sans nez » (5) au milieu, le premier dessin juste au-dessus, une case de fin à droite pour celui de Noah. */
export const MUR: Array<{ i: number; p: V3; r: number }> = (() => {
  const n = COLS * RANGS, ordre: number[] = Array.from({ length: 40 }, (_, i) => i).filter((i) => i !== 5).sort((a, b) => alea(a * 3 + 1) - alea(b * 3 + 1)), R: Array<{ i: number; p: V3; r: number }> = []; let k = 0;
  for (let q = 0; q < n; q++) { const c = q % COLS, r = Math.floor(q / COLS), i = c === 3 && r === 2 ? 5 : c === 3 && r === 1 ? -1 : c === 3 && r === 3 ? -2 : ordre[k++]; if (i === undefined) continue; R.push({ i, p: [XV + (c - 3) * DX + 0.05 * (alea(q * 7) - 0.5), YV + (2.5 - r) * DY + 0.05 * (alea(q * 11) - 0.5), ZMUR + 0.17 + 0.0035 * (q % 4)], r: 0.13 * (alea(q * 13) - 0.5) }); }
  return R;
})();
export { PI, alea, borne, f, fen, k01, lisse, mel, t };
export type { V3 };

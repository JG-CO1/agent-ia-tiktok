/**
 * « Règle n°24 » (lits) — « Tu t'couches jamais fâché. Sinon, ton lit, il décolle. » LE TEMPS : la table des plans, les instants clés (mots réels)
 * et la trajectoire de chaque lit. Les lits sont des personnages : ils se cabrent, freinent, boudent, soupirent avec les pieds. PUR.
 */
import { cut, f, horloge, t, type Donnees } from "../atelier/temps";
import { PI, alea, borne, k01, lisse, mel, sursaut, type V3 } from "../fleurs/poses";

export { N, cut, dit, f, t } from "../atelier/temps";
export type { Donnees } from "../atelier/temps";

export const DECOUPE = [
  ["envol", 0, 0], ["vertige", 0, 4],
  ["panneau", 1, 0], ["fache", 1, 7], ["decolle", 1, 11], ["pleinciel", 1, 16],
  ["plane", 2, 0], ["voisin", 2, 8], ["pardon", 2, 11], ["hop", 2, 17],
  ["colette", 3, 0], ["pas", 3, 10],
  ["frere", 4, 0], ["parti", 4, 5], ["semaines", 4, 14],
  ["monte", 5, 0], ["nuages", 5, 7], ["caille", 5, 10], ["moi", 5, 12],
  ["autre", 6, 0],
  ["lui", 7, 0], ["cheveux", 7, 4],
  ["temps", 8, 0],
  ["attendait", 9, 0],
  ["revoir", 10, 0], ["chiale", 10, 5],
  ["colle", 11, 0], ["ouvre", 11, 9], ["doucement", 11, 14], ["pose", 11, 18],
  ["abonne", 12, 0], ["question", 12, 8],
] as const;
export type Plan = (typeof DECOUPE)[number][0];
export const H = horloge(DECOUPE);
export const seg = (d: Donnees, T: number): Plan => H.seg(d, T);

const memoE = new WeakMap<Donnees, Ev>();
export type Ev = ReturnType<typeof calcule>;
function calcule(d: Donnees) {
  const c = Object.fromEntries(DECOUPE.map(([id, s, k]) => [id, cut(d, s, k)])) as Record<Plan, number>;
  return {
    c, fin: d.fin,
    frole: t(d, 1, 5) - 0.1, // il frôle le panneau
    tremble: t(d, 1, 9), leve: t(d, 1, 11) + 0.1, deploie: t(d, 1, 14), dehors: t(d, 1, 15) + 0.35,
    pardon: t(d, 2, 11), cherie: t(d, 2, 15), tombe: t(d, 2, 18) - 0.02, touche: t(d, 2, 20) - 0.06,
    pas: t(d, 3, 11), gorgee: t(d, 3, 7),
    sonne: t(d, 4, 14) + 0.25,
    perce: cut(d, 5, 7) + 0.18,
    cran: t(d, 5, 20) + 0.12, // « d'm'excuser » : le lit monte d'un cran
    voit: t(d, 6, 4), // « autre » : il tourne la tête
    lui: t(d, 7, 1), glisse: t(d, 7, 9),
    traits: t(d, 8, 7),
    nuit2: t(d, 9, 2) - 0.12, nuit3: t(d, 9, 4) + 0.05,
    larme: t(d, 10, 8), gele: f(d, 10, 10) + 0.05,
    noue: t(d, 11, 3), saute: t(d, 11, 4) - 0.02, choc: t(d, 11, 6) + 0.17,
    touche2: t(d, 11, 19) + 0.1,
    abonne: t(d, 12, 0), demain: t(d, 12, 5), question: t(d, 12, 8), paix: t(d, 12, 14), dormir: t(d, 12, 18), fin12: f(d, 12, 19),
  };
}
export const E = (d: Donnees): Ev => { let e = memoE.get(d); if (!e) memoE.set(d, (e = calcule(d))); return e; };

// ------------------------------------------------------------------ Les lits
export type Pattes = "sol" | "pend" | "nage" | "frein" | "cabre" | "mou" | "saute";
export type EtatLit = {
  p: V3; ry: number; /** tangage : > 0 le nez (la tête du lit) plonge */ tg?: number; rl?: number;
  /** 0 = couette rabattue le long du lit, 1 = ailes déployées */ aile: number; /** ampleur et cadence des battements */ amp?: number; f?: number; g?: number; /** relève les ailes (angle ajouté) */ dihedre?: number;
  pattes: Pattes; givre?: number; neige?: number; lampe?: number; traits?: number;
};
const osc = (T: number, w: number, a: number, g = 0) => a * Math.sin(T * w + g);
/** Vol normal : le lit monte quand les ailes descendent. */
const vole = (T: number, p: V3, ry: number, o: Partial<EtatLit> = {}): EtatLit => {
  const w = 2 * PI * (o.f ?? 0.9), g = o.g ?? 0, a = o.amp ?? 0.5;
  return { p: [p[0], p[1] + 0.16 * a * Math.sin(T * w + g + 0.9), p[2]], ry, aile: 1, pattes: "pend", ...o, tg: (o.tg ?? 0) + osc(T, w, 0.035, g + 2), rl: (o.rl ?? 0) + osc(T, 1.7, 0.04, g) };
};
/** Position du lit double au-dessus de sa rue, puis au sol. */
export const RUE_V: V3 = [24, 0, -6];
export const COL_P: V3 = [-26.6, 12.9, -9];
/** Chambre : place du lit d'Ilyes et place du lit parti (la marque claire). */
export const PLACE_I: V3 = [-0.86, 0, -2.05], PLACE_N: V3 = [0.86, 0, -2.05];
export const LUNE: V3 = [6, 92, -400];
/** Demi-largeur du vide entre les deux lits (plans côte à côte). */
export function ecart(d: Donnees, T: number): number {
  const e = E(d), s = seg(d, T);
  if (s === "revoir") return 0.62 + 0.05 * Math.sin(T * 1.3);
  if (s === "chiale") return mel(0.42, 0.34, k01(T, e.c.chiale, e.c.colle));
  if (s === "colle") return mel(mel(0.36, 0.72, k01(T, e.c.colle + 0.05, e.c.colle + 0.75)), 0, borne((T - e.choc + 0.3) / 0.3) ** 2);
  return 0;
}
export function lits(d: Donnees, T: number): Partial<Record<"ilyes" | "nassim" | "voisin" | "colette" | "soeurs", EtatLit>> {
  const e = E(d), s = seg(d, T), u = T - e.c[s], k = H.k(d, T);
  switch (s) {
    case "envol": { // image 0 : il jaillit d'un paquet de neige, couché sur le flanc, et se redresse d'un coup de reins
      const j = Math.exp(-T / 0.26);
      return { ilyes: vole(T, [0.3 * Math.sin(T * 1.6) - 0.75 * j, 20.5 - 1.15 * j, -30 + 12.5 * T], 0.05 * Math.sin(T * 1.9) + 0.42 * j, { f: 1.7, amp: 0.8, tg: 0.1 - 0.3 * j, rl: 0.1 * Math.sin(T * 2.3 + 0.8) * (1 - j) + 0.62 * j, pattes: "nage", lampe: 1 }) };
    }
    case "vertige": return { ilyes: vole(T, [0.6 * Math.sin(T * 1.6), 25 - 2.5 * k, -30 + 12.5 * T], 0.16 * Math.sin(T * 1.9), { f: 1.7, amp: 0.8, tg: 0.05, rl: 0.2 * Math.sin(T * 2.4), pattes: "nage", lampe: 1 }) };
    case "panneau": { const z = (T - e.frole) * 13.5; return { ilyes: vole(T, [2.35 - 0.5 * Math.sin(borne((T - e.frole) / 0.6, -1, 1) * 1.5), 13.6, z], 0.06, { f: 1.6, amp: 0.65, tg: 0.04, rl: -0.16 * Math.exp(-(((T - e.frole) / 0.3) ** 2)), pattes: "nage", lampe: 1 }) }; }
    case "fache": { const q = k01(T, e.tremble, e.tremble + 0.5); return { ilyes: { p: [PLACE_I[0] + q * 0.012 * Math.sin(T * 47), 0.05 * q * Math.abs(Math.sin(T * 23)), PLACE_I[2]], ry: PI, tg: 0.012 * q * Math.sin(T * 41), rl: 0.012 * q * Math.sin(T * 37), aile: 0.16 * q, amp: 0.9, f: 3, pattes: "sol", lampe: 1 } }; }
    case "decolle": {
      const y = k01(T, e.leve, e.deploie + 0.15) * 0.85 + k01(T, e.deploie + 0.05, e.dehors + 0.25) * 1.95, tr = 1 - k01(T, e.leve, e.leve + 0.2), a = k01(T, e.leve + 0.15, e.deploie + 0.2);
      return { ilyes: { p: [PLACE_I[0] + 0.7 * k01(T, e.leve, e.dehors) + tr * 0.02 * Math.sin(T * 51), y + 0.05 * Math.sin(T * 9) * a, PLACE_I[2] - 1.1 * k01(T, e.dehors - 0.1, e.c.pleinciel + 0.35)], ry: PI, tg: -0.34 * k01(T, e.leve, e.leve + 0.3) * (1 - 0.7 * k01(T, e.deploie, e.dehors)), rl: 0.05 * Math.sin(T * 5) * a, aile: a, amp: 0.8, f: 2.2, dihedre: 0.1, pattes: T < e.leve + 0.05 ? "sol" : T < e.deploie + 0.2 ? "cabre" : "nage", lampe: 1 } };
    }
    case "pleinciel": return { ilyes: vole(T, [0, 27, 2 * u], 0.1, { f: 0.9, amp: 0.6, pattes: "pend", lampe: 1 }) };
    case "plane": return { soeurs: vole(T, [0.05, 26, 0.7 * u], PI + 0.12, { f: 1.0, amp: 0.5, g: 1.2, lampe: 1 }), ilyes: vole(T, [4.6 - 3.0 * u, 31.0 + 0.2 * u, -8.5], -PI / 2 + 0.75, { f: 1.1, amp: 0.6, pattes: "nage", lampe: 1 }) };
    case "voisin": case "pardon": return { voisin: vole(T, [RUE_V[0], 24, RUE_V[2]], PI, { f: 0.8, amp: 0.45, lampe: 1 }) };
    case "hop": {
      const q = borne((T - e.tombe) / (e.touche - e.tombe)), v = q * q * (1.0 + 0.0 * q), y = mel(17.5, 0, borne(v * 1.0)), ap = T - e.touche;
      const r = ap > 0 ? 0.34 * Math.abs(Math.sin(Math.min(PI, ap * 8.5))) * Math.exp(-ap / 0.28) : 0;
      return { voisin: { p: [RUE_V[0], y + r, RUE_V[2]], ry: PI, tg: ap > 0 ? 0.05 * sursaut(T, e.touche, 20, 0.2) : -0.06 + 0.05 * Math.sin(T * 13), rl: ap > 0 ? 0.03 * sursaut(T, e.touche, 17, 0.2) : 0.03 * Math.sin(T * 11), aile: ap > 0 ? 1 - k01(ap, 0.05, 0.7) : 1, amp: T > e.touche - 0.25 && ap < 0 ? 0.9 : 0.12, dihedre: ap > 0 ? 0 : 0.75 * k01(T, e.tombe, e.tombe + 0.15), f: 2.6, pattes: ap > 0 ? "sol" : T > e.touche - 0.35 ? "frein" : "saute", lampe: 1 } };
    }
    case "colette": return { colette: vole(T, COL_P, PI + 0.2, { f: 0.45, amp: 0.3, aile: 0.75, pattes: "mou", lampe: 1, neige: 0.5 }) };
    case "pas": return { colette: vole(T, [COL_P[0], COL_P[1] + 0.75 * k01(T, e.pas, e.pas + 0.16) + 0.12 * sursaut(T, e.pas + 0.14, 16, 0.2) * (T > e.pas + 0.14 ? 1 : 0), COL_P[2]], PI + 0.2, { f: 0.45, amp: 0.3, aile: 0.75, dihedre: -0.5 * Math.exp(-(((T - e.pas - 0.12) / 0.12) ** 2)), pattes: T > e.pas - 0.1 && T < e.pas + 0.4 ? "saute" : "mou", lampe: 1, neige: 0.5 }) };
    case "frere": return { ilyes: { p: PLACE_I, ry: PI, aile: 0, pattes: "sol", lampe: 1 }, nassim: { p: PLACE_N, ry: PI, aile: 0, pattes: "sol", lampe: 1 } };
    case "semaines": return { ilyes: vole(T, [0, 27, -20 + 3 * u], PI + 0.1, { f: 0.8, amp: 0.5, pattes: "mou", lampe: 1 }) };
    case "monte": return { ilyes: vole(T, [1.2 * Math.sin(u * 0.9), 15 + 13.5 * lisse(k) + 1.6 * u, -12 + 4.6 * u], 0.12 * Math.sin(u * 2), { f: 1.5, amp: 0.95, tg: mel(-0.2, -0.6, k01(T, e.c.monte + 0.1, e.c.monte + 0.7)), pattes: "nage", lampe: 1 }) };
    case "nuages": { const y = -7 + 11 * lisse((T - e.perce + 0.35) / 0.75) - 0.7 * k01(T, e.perce + 0.4, e.perce + 1.0); return { ilyes: vole(T, [0, y, 1.5 * u], 0.12, { f: 1.4, amp: 0.95, tg: -0.75 * (1 - k01(T, e.perce, e.perce + 0.75)), pattes: T < e.perce + 0.5 ? "nage" : "pend", lampe: 1 }) }; }
    case "caille": return { ilyes: vole(T, [0, 4, 0], PI + 0.18, { f: 0.8, amp: 0.35, dihedre: 0.35, pattes: "mou", givre: 1, lampe: 1 }) };
    case "moi": return { ilyes: vole(T, [0, 4 + 0.95 * k01(T, e.cran, e.cran + 0.17) + 0.14 * sursaut(T, e.cran + 0.15, 15, 0.22) * (T > e.cran + 0.15 ? 1 : 0), 0], PI + 0.12, { f: 0.7, amp: 0.45, dihedre: -0.6 * Math.exp(-(((T - e.cran - 0.12) / 0.13) ** 2)), pattes: T > e.cran - 0.12 && T < e.cran + 0.45 ? "saute" : "mou", givre: 0.8, lampe: 1 }) };
    case "autre": return { ilyes: vole(T, [2.0, 4.2, 0], PI + 0.3, { f: 0.6, amp: 0.35, pattes: "mou", givre: 0.8, lampe: 1 }), nassim: vole(T, [0.7, 15.2, -52], PI, { f: 0.5, amp: 0.45, g: 2, neige: 1, lampe: 1 }) };
    case "lui": return { nassim: vole(T, [0, 4.2, -3], PI, { f: 0.5, amp: 0.35, g: 2, pattes: "mou", neige: 1, lampe: 1, traits: 21 }) };
    case "cheveux": return { nassim: vole(T, [0, 4.2, -3], PI, { f: 0.5, amp: 0.35, g: 2, pattes: "mou", neige: 1, lampe: 1, traits: 21 }) };
    case "temps": return { nassim: vole(T, [0, 4.2, -3], PI, { f: 0.5, amp: 0.3, g: 2, pattes: "mou", neige: 0.8, lampe: 1, traits: 21 }) };
    case "attendait": { const n = T < e.nuit2 ? 0 : T < e.nuit3 ? 1 : 2; return { nassim: vole(T, [0, 4.2, -3], PI, { f: 0.5, amp: 0.35, g: 2, pattes: "mou", neige: [0.12, 0.5, 1][n], lampe: 1, traits: [2, 11, 20][n] }) }; }
    case "revoir": case "chiale": case "colle": {
      const x = 0.86 + ecart(d, T), c = s === "colle" ? sursaut(T, e.choc, 22, 0.16) * (T > e.choc ? 1 : 0) : 0, y = 4.2;
      return { ilyes: vole(T, [-x + 0.05 * c, y + 0.05 * c, 0], PI, { f: 0.55, amp: s === "colle" ? 0.5 : 0.3, rl: 0.05 * c, pattes: s === "colle" && T > e.choc - 0.35 && T < e.choc ? "frein" : "mou", givre: s === "colle" && T > e.choc ? 0.2 : 0.7, lampe: 1 }), nassim: vole(T, [x - 0.05 * c, y + 0.05 * c, 0], PI, { f: 0.55, amp: s === "colle" ? 0.5 : 0.3, g: 0.8, rl: -0.05 * c, pattes: "mou", neige: s === "colle" && T > e.choc ? 0.3 : 0.8, lampe: 1, traits: 21 }) };
    }
    case "ouvre": { const L = (sx: 1 | -1): EtatLit => vole(T, [sx * 0.86, 4.2 + 0.5 * lisse(k), 0], PI, { f: 0.7, amp: 0.5, g: 0, rl: 0, pattes: "pend", lampe: 1, neige: sx > 0 ? 0.2 : 0 }); return { ilyes: L(-1), nassim: L(1) }; }
    case "doucement": {
      const a = 0.35 + 0.85 * u + 0.35 * Math.sin(u * 1.9), y = 54 - 7 * u, sw = 1.5 * Math.sin(u * 2.1), tl = 0.12 * Math.cos(u * 2.1);
      const L = (sx: 1 | -1): EtatLit => ({ p: [sw + sx * 0.86 * Math.cos(a), y - sx * 0.86 * Math.sin(tl), -4 - sx * 0.86 * Math.sin(a)], ry: a, tg: 0.04 * Math.sin(u * 2.4), rl: -tl, aile: 1, amp: 0.18, f: 0.5, dihedre: 0.28, pattes: "mou", lampe: 1 });
      return { ilyes: L(1), nassim: L(-1) };
    }
    case "pose": {
      const y = (g: number) => 1.15 * (1 - lisse((T - e.c.pose + 0.35) / (e.touche2 + g - e.c.pose + 0.35))), a = k01(T, e.touche2 - 0.1, e.touche2 + 0.5);
      return { ilyes: { p: [PLACE_I[0], y(0), PLACE_I[2]], ry: PI, tg: 0.02 * Math.sin(T * 3) * (1 - a), aile: 0.62 * (1 - a), amp: 0.3, f: 1.0, dihedre: 0.3, pattes: y(0) < 0.02 ? "sol" : "mou", lampe: 1 }, nassim: { p: [PLACE_N[0], y(0), PLACE_N[2]], ry: PI, tg: 0.02 * Math.sin(T * 3) * (1 - a), aile: 0.62 * (1 - a), amp: 0.3, f: 1.0, dihedre: 0.3, pattes: y(0) < 0.02 ? "sol" : "mou", lampe: 1 } };
    }
    case "abonne": case "question": {
      const x = (T - e.dormir + 0.35) * 0.55, q = k01(T, e.dormir + 0.5, e.dormir + 0.72);
      return { ilyes: { p: PLACE_I, ry: PI, aile: 0, pattes: "sol", lampe: 0 }, nassim: { p: PLACE_N, ry: PI, aile: 0, pattes: "sol", lampe: 0 }, ...(s === "question" ? { colette: vole(T, [-2.2 + x * 1.15, 2.95 - 0.55 * q, -9.4], PI - 0.35, { f: 0.5, amp: 0.3, aile: 0.7, pattes: "mou", lampe: 1, neige: 0.6 }) } : {}) };
    }
    default: return {};
  }
}
/** L'onde d'or : rayon à partir du choc des deux lits (0 avant). */
export const onde = (d: Donnees, T: number): number => { const v = T - E(d).choc; return v <= 0 ? 0 : 5 * v + 26 * v * v; };
/** Rayon du trou dans la mer de nuages. */
export const trou = (d: Donnees, T: number): number => { const e = E(d); return T < e.c.ouvre - 0.1 ? 0 : 15 * lisse((T - e.c.ouvre + 0.1) / 0.8) + 9 * Math.max(0, T - e.c.ouvre); };
export { alea };

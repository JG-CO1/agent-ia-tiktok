/**
 * « Petit rugissement ? » (humour-lionceau) — le TEMPS : découpage calé sur les mots, événements nommés, places. PUR (aucun DOM).
 * Gaston, gardien de zoo inventé, très poli, très timide ; son bébé lion se bouche les oreilles à chaque fois : c'est le signal. À chaque rugissement, un cran de plus :
 * les cheveux, les vêtements, la maison. Avant chaque cri : une grande inspiration, puis 0,8 s de silence complet (consigne de Gabriel).
 * Les plans SANS mot sont posés par `dt`, en secondes après un mot.
 */
import { cut, dit, f, t, type Donnees } from "../atelier/temps";
import { PI, alea, borne, fen, k01, lisse, mel, pt, tr, type M4, type V3 } from "../fleurs/poses";
export { PI, alea, borne, dit, f, fen, k01, lisse, mel, pt, t, tr };
export { N, type Donnees } from "../atelier/temps";
export type { M4, V3 };

export const DECOUPE = [
  ["seuil", 0, 0, 0], ["epaule", 0, 4, 0], ["gens", 0, 8, 0], ["disnon", 0, 12, 0],
  ["question", 1, 0, -0.1], ["facteur", 1, 3, 0], ["signal", 1, 10, 0.28], ["cri1", 1, 10, 0.98], ["gueule", 1, 10, 3.2], ["apres", 1, 10, 3.82],
  ["boulanger", 2, 0, 0], ["chien", 2, 3, 0.1], ["arbre", 2, 4, 0.5], ["clocher", 2, 5, 0], ["chauve", 2, 7, 0], ["peigne", 2, 10, 0],
  ["bottes", 3, 0, 0], ["course", 3, 6, 0], ["vide", 3, 8, 0.95], ["monsieur", 3, 8, 2.55], ["tel", 3, 8, 4.55], ["arret", 3, 8, 5.95],
  ["tourne", 4, 0, -0.1], ["passe", 4, 2, 0.35],
  ["miroir", 5, 0, 0], ["raie", 5, 5, 0], ["casque", 5, 11, 0.25], ["armoire", 5, 11, 1.9],
  ["dedans", 6, 0, -0.9], ["non", 6, 3, 0], ["larme", 6, 6, 0.75],
  ["bon", 7, 0, 0], ["inspire", 7, 3, 0.75], ["miaou", 7, 3, 3.35],
  ["cesttout", 8, 0, 0], ["maison", 8, 2, 0.95],
  ["photo", 9, 0, -0.05],
  ["photographe", 10, 0, 0], ["rideau", 10, 5, -0.2], ["fin", 10, 7, 0.32],
] as const satisfies ReadonlyArray<readonly [string, number, number, number]>;
export type Plan = (typeof DECOUPE)[number][0];
export const MINI1 = 200, MINI2 = 210;
export type PlanM = Plan | "mini1" | "mini2";
const memoC = new WeakMap<Donnees, number[]>();
const coupes = (d: Donnees): number[] => { let c = memoC.get(d); if (!c) memoC.set(d, (c = DECOUPE.map(([, s, k, dt], i) => (i === 0 ? 0 : cut(d, s, k) + dt)))); return c; };
export const planDe = (d: Donnees, T: number): PlanM => { if (T >= MINI2) return "mini2"; if (T >= MINI1) return "mini1"; const c = coupes(d); let i = 0; for (let j = 0; j < c.length; j++) if (T >= c[j] - 1e-6) i = j; const p = DECOUPE[i][0]; return p === "gueule" || p === "apres" ? "cri1" : p; }; // les trois plans du premier cri sont la même scène
export const bornesDe = (d: Donnees, p: Plan): [number, number] => { const i = DECOUPE.findIndex((q) => q[0] === p), c = coupes(d); return [c[i], c[i + 1] ?? d.fin]; };
export const avant = (a: PlanM, b: Plan): boolean => a !== "mini1" && a !== "mini2" && DECOUPE.findIndex((q) => q[0] === a) < DECOUPE.findIndex((q) => q[0] === b);

/** rue = la rue dorée de « T'as mangé ? » ; chambre = chez Léo, la nuit ; dedans = l'intérieur de l'armoire ; nuit = la maison vue du jardin ; classe = la photo ; studio = le photographe et son rideau. */
export type Lieu = "rue" | "chambre" | "dedans" | "nuit" | "classe" | "studio";
export const lieuDe = (d: Donnees, T: number): Lieu => { const p = planDe(d, T); if (p === "mini1" || p === "mini2" || avant(p, "miroir")) return "rue"; if (avant(p, "dedans")) return "chambre"; if (p === "maison") return "nuit"; if (avant(p, "maison")) return "dedans"; return p === "photo" ? "classe" : "studio"; };

// ------------------------------------------------------------------ Tailles et places (u ≈ 0,6 m)
/** Gaston : petit et rond. */
export const EG = 0.88, EL = 0.78, EF = 0.98;
export const G0: V3 = [0, 0, 0], GQ: V3 = [-0.8, 0, 1.4], RYGQ = 0.8, FQ: V3 = [1.02, 0, 1.3], RYFQ = -1.05, VELO: V3 = [1.95, 0, 0.35];
export const BOUL: V3 = [3.35, 0, -1.6], CHIEN: V3 = [-1.7, 0, 3.0], ARBV: V3 = [-1.9, 0, -3.6], CHAUVE: V3 = [1.6, 0, 4.0], PEIGNE: V3 = [0.4, 0, 3.0];
/** L'arbre sans feuilles, le monsieur derrière (il dépasse des deux côtés). */
export const ARB: V3 = [-1.35, 0, 1.6], MONS: V3 = [-1.35, 0, 0.66];
/** La chambre : le mur du fond, le miroir (une ouverture : le reflet est un vrai double), l'armoire. */
export const CH = { x0: -3.6, x1: 4.0, z: -2.0, h: 5.2 }, MIR = { x: -1.3, l: 1.8, h: 3.0, y: 0.3 }, LM: V3 = [-1.3, 0, -0.45], ARMO = { x: 1.75, z0: -1.94, z1: -0.4, l: 2.5, h: 3.2 };
/** Dans l'armoire. */
export const DA = { l: 3.5, h: 3.5, z0: -1.5 }, LD: V3 = [-0.66, 0, 0.6], RYLD = 0.5, GD: V3 = [0.62, 0, -0.5], RYGD = -0.32, BOITE = 0.62;
/** La maison la nuit. */
export const MAI = { l: 6.2, h: 5.2, p: 4.4 }, LUNE: V3 = [2.5, 10.9, -7];
export const PH: V3 = [-0.72, 0, 0], GR: V3 = [1.12, 0, -0.35];

const INSP = 0.86, SIL = 0.8;
const calcul = (d: Donnees) => {
  const c = (p: Plan) => bornesDe(d, p)[0], fc = (p: Plan) => bornesDe(d, p)[1], a = (p: Plan, k: number) => mel(c(p), fc(p), k);
  const insp1 = c("cri1") + 0.04, cri1 = insp1 + INSP + SIL, insp2 = c("passe") + 0.02, cri2 = insp2 + INSP + SIL;
  return {
    c, fc, a, fin: d.fin, insp1, cri1, gorge: cri1 + 1.72, insp2, cri2,
    /** les oreilles bouchées : un temps avant chaque cri */ sig1: c("signal") + 0.06, sig3: c("inspire") - 0.12, sigFin: c("fin") + 0.02,
    chapeau: cri2 + 0.28, chaussure: cri2 + 0.72, vol: cri2 + 1.12,
    peigne: c("peigne") + 0.25, boing: c("peigne") + 1.05, vibre: c("tel") + 0.22,
    casque: c("casque") + 0.62, ferme: c("armoire") + 0.3, yeux: c("dedans") + 0.62, ecarte: t(d, 6, 0) - 0.05,
    larme: c("larme") + 0.5, insp3: c("inspire") + 0.1, miaou: c("miaou") + 0.28, cri3: c("maison") + 1.35, flash: c("photo") + 2.75,
    ouvre: c("rideau") + 0.02, inspF: c("fin") + 0.22,
  };
};
export type Evts = ReturnType<typeof calcul>;
const memo = new WeakMap<Donnees, Evts>();
export function E(d: Donnees): Evts { let e = memo.get(d); if (!e) memo.set(d, (e = calcul(d))); return e; }
/** Bouche : seulement quand le personnage dit sa réplique À L'IMAGE (Léo raconte en voix off, sauf dans l'armoire). */
export function parle(d: Donnees, T: number, qui: "gaston" | "facteur" | "leo" | "photographe"): 0 | 1 | 2 {
  if (qui === "facteur") return dit(d, T, 1, 3, 9);
  if (qui === "photographe") return dit(d, T, 10, 0, 3);
  if (qui === "leo") return dit(d, T, 6, 3, 6) || dit(d, T, 7, 0, 3) || dit(d, T, 8, 0, 1);
  return dit(d, T, 1, 0, 1) || dit(d, T, 6, 0, 1) || dit(d, T, 10, 5, 6);
}
/** Un cri : bouche `k` 0..1, poitrine gonflée avant, pendant `dur` secondes. */
export const cri = (T: number, t0: number, dur: number): number => (T < t0 ? 0 : T < t0 + 0.05 ? (T - t0) / 0.05 : T < t0 + dur ? 1 - 0.06 * Math.abs(Math.sin((T - t0) * 31)) : Math.max(0, 1 - (T - t0 - dur) / 0.16));
/** Air pris (0..1) : monte pendant l'inspiration, tient pendant le silence, part d'un coup au cri. */
export const souffle = (T: number, i0: number, dur: number, t0: number): number => (T < i0 ? 0 : T < t0 ? lisse(borne((T - i0) / dur)) : Math.max(0, 1 - (T - t0) / 0.9) ** 2);

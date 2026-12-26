/**
 * « T'as mangé ? » (humour-tas-mange) — le TEMPS : découpage calé sur les mots, événements nommés, places. PUR (aucun DOM).
 * La question revient cinq fois ; à chaque fois : gong, onde, flou, recul de caméra, et quelqu'un gonfle comme un ballon et s'envole.
 * Indices des mots : `npx tsx scripts/mots.ts humour-tas-mange`. Les plans SANS mot (les vrais silences) sont posés par `dt`, en secondes après un mot.
 */
import { cut, dit, f, t, type Donnees } from "../atelier/temps";
import { PI, alea, borne, fen, k01, lisse, mel, pt, tr, type M4, type V3 } from "../fleurs/poses";
export { PI, alea, borne, dit, f, fen, k01, lisse, mel, pt, t, tr };
export { N, type Donnees } from "../atelier/temps";
export type { M4, V3 };

/** [plan, scène, mot, décalage en s] : le décalage sert aux coupes placées dans les silences. */
export const DECOUPE = [
  ["face", 0, 0, 0], ["pieds", 0, 4, 0], ["frousse", 0, 8, 0],
  ["question", 1, 0, -0.12], ["assiettes", 1, 2, 0.42], ["non", 1, 3, 0],
  ["gonfle", 1, 4, 0.62], ["envole", 2, 0, 0.1],
  ["boulanger", 3, 0, 0], ["mange", 3, 6, 0], ["queca", 3, 11, 0], ["auvent", 3, 15, 0.34],
  ["ciel", 4, 0, 0], ["arrosoir", 4, 5, 0],
  ["oreilles", 5, 0, 0], ["fuite", 5, 6, 0], ["vide", 5, 8, 1.05], ["chaussons", 5, 8, 2.35], ["penche", 5, 8, 3.45], ["poteau", 5, 8, 4.5],
  ["ombre", 6, 0, -0.1],
  ["porte", 7, 0, 0], ["frigo", 7, 7, 0], ["dedans", 7, 12, 0], ["dessous", 7, 15, 0],
  ["ventre", 8, 0, 0], ["coussin", 8, 5, 0.55], ["chat", 8, 5, 1.3], ["mains", 8, 5, 2.05], ["grrr", 8, 5, 2.8], ["demitour", 8, 5, 3.75], ["nappe", 8, 5, 4.7],
  ["envers", 9, 0, -0.1], ["plats", 9, 2, 0.45], ["decolle", 9, 2, 1.35],
  ["dehaut", 10, 0, -0.15], ["assvide", 10, 9, 0],
  ["ettoi", 11, 0, -0.1], ["arret", 11, 5, 0.5], ["yeux", 11, 5, 1.25],
  ["personne", 12, 0, 0], ["soupe", 12, 4, 0.55], ["redescend", 12, 4, 1.75],
  ["tablee", 13, 0, 0], ["nouvelle", 13, 8, 0],
  ["amours", 14, 0, -0.75], ["fige", 14, 3, 0.4], ["fuite2", 14, 3, 1.25],
] as const satisfies ReadonlyArray<readonly [string, number, number, number]>;
export type Plan = (typeof DECOUPE)[number][0];
/** Scènes à part pour les miniatures : instants au-delà de la vidéo. */
export const MINI1 = 200, MINI2 = 210;
export type PlanM = Plan | "mini1" | "mini2";
const memoC = new WeakMap<Donnees, number[]>();
const coupes = (d: Donnees): number[] => { let c = memoC.get(d); if (!c) memoC.set(d, (c = DECOUPE.map(([, s, k, dt], i) => (i === 0 ? 0 : cut(d, s, k) + dt)))); return c; };
export const planDe = (d: Donnees, T: number): PlanM => { if (T >= MINI2) return "mini2"; if (T >= MINI1) return "mini1"; const c = coupes(d); let i = 0; for (let j = 0; j < c.length; j++) if (T >= c[j] - 1e-6) i = j; return DECOUPE[i][0]; };
export const bornesDe = (d: Donnees, p: Plan): [number, number] => { const i = DECOUPE.findIndex((q) => q[0] === p), c = coupes(d); return [c[i], c[i + 1] ?? d.fin]; };
export const avant = (a: PlanM, b: Plan): boolean => a !== "mini1" && a !== "mini2" && DECOUPE.findIndex((q) => q[0] === a) < DECOUPE.findIndex((q) => q[0] === b);

/** rue = la rue dorée, 18 h ; soirRue = la même, au bleu de l'aube, quand le quartier redescend ; cuisine = chez Léo, la nuit ; tablee = chez la mamie, le dimanche. */
export type Lieu = "rue" | "rueSoir" | "cuisine" | "dessous" | "tablee";
const DESSOUS = new Set<PlanM>(["dessous", "ventre", "coussin", "chat", "mains", "grrr", "demitour", "nappe", "envers"]);
export const lieuDe = (d: Donnees, T: number): Lieu => { const p = planDe(d, T); if (p === "mini1" || p === "mini2") return "rue"; if (p === "redescend") return "rueSoir"; if (DESSOUS.has(p)) return "dessous"; if (avant(p, "porte")) return "rue"; return avant(p, "tablee") ? "cuisine" : "tablee"; };

// ------------------------------------------------------------------ Tailles et places (u ≈ 0,6 m)
/** La mamie est minuscule. */
export const EM = 0.62, EF = 0.98, EB = 1.0, ES = 1.0, EL = 0.78;
/** La rue : axe z, façades à x = ± LARG. */
export const LARG = 5.0;
export const M0: V3 = [-0.3, 0, -4.6], FACT: V3 = [0.95, 0, 2.0], RYF = -PI / 2 + 0.55;
/** Devant la boulangerie (façade droite), sous l'auvent. */
export const BOUL: V3 = [3.35, 0, -1.6], RYB = -PI / 2 + 0.18, MB: V3 = [0.5, 0, -1.3], RYMB = PI / 2 - 0.1, AUV = { z: -1.6, l: 4.6, y0: 4.15, y1: 3.45, p: 2.1 };
/** Le lampadaire trop fin, le sportif derrière, la mamie au milieu de la rue. */
export const LAMP: V3 = [-1.4, 0, 1.4], POUB: V3 = [1.9, 0, -0.1], SPORT: V3 = [-1.4, 0, 0.8], RYS = 0.12, ARR: V3 = [0.75, 0, -4.2];
/** La cuisine de Léo : murs, table, frigo, fenêtre, porte. */
export const CUI = { x0: -4.4, x1: 4.4, z0: -4.6, z1: 8.5, h: 5.6 }, TAB = { p: [0.1, 0, -0.3] as V3, l: 3.7, w: 2.1, h: 1.55, bas: 0.36 }, FRIGO: V3 = [3.3, 0, -3.75], PORTE_X = -2.55, FEN = { x: 0.55, y: 3.05, l: 2.5, h: 2.1 };
/** Léo sous la table : assis par terre. */
export const LS: V3 = [-0.42, 0, -0.45], RYLS = 0.1;
/** Au-dessus de la table, gonflé. */
export const HAUT: V3 = [-1.9, 1.75, 1.2];
/** La chaise de la mamie (côté droit de la table), l'assiette vide ; celle de Léo côté gauche. */
export const ASS_M: V3 = [1.28, TAB.h + 0.05, -0.3], ASS_L: V3 = [-1.12, TAB.h + 0.05, -0.3], CH_M: V3 = [2.55, 0, -0.3];

// ------------------------------------------------------------------ Événements (s)
const calcul = (d: Donnees) => {
  const c = (p: Plan) => bornesDe(d, p)[0], fc = (p: Plan) => bornesDe(d, p)[1], a = (p: Plan, k: number) => mel(c(p), fc(p), k);
  const gong1 = f(d, 1, 1) + 0.02, gong2 = f(d, 3, 14) + 0.02, gong3 = f(d, 6, 1) + 0.02, gong4 = f(d, 9, 1) + 0.02, gong5 = f(d, 14, 2) + 0.02;
  return {
    c, fc, a, fin: d.fin, gongs: [gong1, gong2, gong3, gong4, gong5] as const, gong1, gong2, gong3, gong4, gong5,
    /** 1 : les quatorze assiettes, il gonfle, pop */ ass1: c("assiettes") + 0.02, gonfle1: c("gonfle") + 0.05, pop1: a("gonfle", 0.78),
    /** 3 : le boulanger, deux fois plus vite */ gonfle2: c("auvent") - 0.02, pop2: c("auvent") + 0.3, creve: c("auvent") + 0.47,
    /** 5 */ tend5: t(d, 5, 3) - 0.05, fuit: c("fuite"), frot0: c("vide") + 0.25, stop5: c("penche") + 0.1, gloups: a("poteau", 0.42), entend: a("poteau", 0.66),
    /** 6 : son ombre monte */ gonfle3: gong3 + 0.28, pop3: gong3 + 0.72,
    /** 7 */ porteO: c("porte") - 0.1, porteF: c("porte") + 0.95, entre7: c("porte") + 1.2, sort7: c("frigo") + 0.3, ouvre7: c("dedans") + 0.12, glisse7: c("dessous") + 0.35,
    /** 8 */ grogne: [t(d, 8, 5) + 0.12, c("coussin") + 0.35, c("chat") + 0.35, c("mains") + 0.3] as number[], grrr: c("grrr") + 0.45, stop8: c("demitour") + 0.25, tourne8: c("demitour") + 0.55, leve8: c("nappe") + 0.15,
    /** 9 */ ass4: c("plats") + 0.02, gonfle4: c("plats") + 0.2, pop4: c("decolle") + 0.1,
    /** 11 */ cuillere: c("arret") + 0.18, clinc: c("arret") + 0.62, brille: c("yeux") + 0.25,
    /** 12 */ verse: c("soupe") + 0.15, touche: a("redescend", 0.7),
    /** 14 */ pose14: c("nouvelle") + 0.5, fuite14: c("fuite2") + 0.01,
  };
};
export type Evts = ReturnType<typeof calcul>;
const memo = new WeakMap<Donnees, Evts>();
export function E(d: Donnees): Evts { let e = memo.get(d); if (!e) memo.set(d, (e = calcul(d))); return e; }

/** Bouche : seulement quand le personnage dit VRAIMENT sa réplique à l'image (Léo raconte en voix off, sauf « Et toi, mamie… »). */
export function parle(d: Donnees, T: number, qui: "leo" | "mamie" | "facteur" | "boulanger"): 0 | 1 | 2 {
  if (qui === "facteur") return dit(d, T, 1, 3, 4);
  if (qui === "boulanger") return dit(d, T, 3, 6, 9);
  if (qui === "leo") return dit(d, T, 11, 0, 4);
  return dit(d, T, 1, 0, 1) || dit(d, T, 3, 11, 14) || dit(d, T, 9, 0, 1) || dit(d, T, 14, 0, 2);
}
/** Un envol de ballon : gonflement `k` (0..1, dépasse un peu puis se pose), hauteur, balancement. `v` : vitesse (1 = normale). */
export function envol(T: number, tg: number, tp: number, v = 1, haut = 40): { k: number; y: number; roul: number; tour: number; secoue: number } {
  const u = borne((T - tg) / Math.max(0.05, tp - tg)), k = T < tg ? 0 : T < tp ? 0.82 * (1 - (1 - u) ** 2.2) + 0.05 * Math.sin(u * 26) * (1 - u) : 0.82 + 0.18 * Math.min(1, (T - tp) / 0.12) + 0.12 * Math.exp(-(T - tp) * 5) * Math.sin((T - tp) * 24);
  const w = Math.max(0, T - tp) * v, y = Math.min(haut, w < 0.18 ? 9 * w * w : 0.2916 + 2.1 * (w - 0.18) + 1.1 * (w - 0.18) ** 2);
  return { k, y, roul: T > tp ? 0.16 * Math.sin((T - tp) * 3.1) : 0.05 * Math.sin(T * 40) * u * (1 - u) * 3, tour: T > tp ? 0.5 * (1 - Math.exp(-(T - tp) * 0.9)) : 0, secoue: u > 0 && u < 1 ? u : 0 };
}

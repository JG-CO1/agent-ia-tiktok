/**
 * « Règle n°32 » (regle-vu) — le TEMPS : découpage calé sur les mots, lieux, événements nommés, trajets, et LA paupière.
 * PUR (aucun DOM). Aucune seconde en dur : tout part d'un mot ou d'une coupe. Indices des mots : `npx tsx scripts/mots.ts regle-vu`.
 */
import { dit, f, horloge, t, type Donnees } from "../atelier/temps";
import { PI, alea, borne, fen, k01, lisse, mel, type V3 } from "../fleurs/poses";
import { parcouru, trajet, type P2, type Trajet } from "../physique/mouvement";
export { PI, alea, borne, dit, f, fen, k01, lisse, mel, t };
export { N, type Donnees } from "../atelier/temps";
export type { V3 };

export const DECOUPE = [
  ["cereales", 0, 0], ["gauche", 0, 3], ["regarde", 0, 7],
  ["panneau", 1, 0], ["reponds", 1, 7], ["reste", 1, 17],
  ["nait", 2, 0], ["cligne", 2, 8],
  ["gens", 3, 0], ["volets", 3, 6], ["fil", 3, 10],
  ["claque", 4, 0], ["douche", 4, 2], ["cartable", 4, 5], ["bus", 4, 8],
  ["copine", 5, 0], ["vedette", 5, 9],
  ["soir", 6, 0], ["un", 6, 7],
  ["deux", 7, 0], ["quarante", 7, 5],
  ["grille", 8, 0], ["seule", 8, 4],
  ["midis", 9, 0], ["moi", 9, 6],
  ["jamais", 10, 0], ["pasUne", 10, 10], ["ilDit", 10, 13],
  ["ecrit", 11, 0], ["effet", 11, 5],
  ["points", 12, 0], ["longtemps", 12, 3], ["aussi", 12, 4],
  ["abonne", 13, 0], ["demain", 13, 6], ["question", 13, 9],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export const H = horloge(DECOUPE);
export type Plan = (typeof DECOUPE)[number][0];
/** cuisine ; ville = la rue le jour ; fenetre = la chambre, ses volets et le fil ; bain ; bus ; soir = l'abribus et le coin de la rue ; chantier = chez le père (vu dans la pupille, puis en vrai) ; calendrier = les 46 rangés. */
export type Lieu = "cuisine" | "ville" | "fenetre" | "bain" | "bus" | "soir" | "chantier" | "pupille" | "calendrier";
const LIEU: Record<Plan, Lieu> = {
  cereales: "cuisine", gauche: "cuisine", regarde: "cuisine", panneau: "ville", reponds: "ville", reste: "ville", nait: "ville", cligne: "ville",
  gens: "ville", volets: "fenetre", fil: "fenetre", claque: "fenetre", douche: "bain", cartable: "cuisine", bus: "bus", copine: "ville", vedette: "ville",
  soir: "soir", un: "pupille", deux: "pupille", quarante: "pupille", grille: "soir", seule: "soir", midis: "calendrier", moi: "soir",
  jamais: "soir", pasUne: "soir", ilDit: "chantier", ecrit: "soir", effet: "soir", points: "soir", longtemps: "soir", aussi: "soir", abonne: "soir", demain: "soir", question: "soir",
};
export const lieuDe = (d: Donnees, T: number): Lieu => LIEU[H.seg(d, T)];
/** Les plans vus À TRAVERS la pupille : même cadre au millimètre. */
export const HUBLOT: ReadonlySet<Plan> = new Set<Plan>(["un", "deux", "quarante"]);

// ------------------------------------------------------------------ Places
/** échelles : Samir (14 ans), son père, la copine */
export const ES = 0.88, EP = 1.05, EC = 0.86;
/** combien de « vus » : quarante-six, tous de son père */
export const NVUS = 46;
/** Abribus : le banc, la place de Samir et celle du père, le dossier. */
export const BANC: V3 = [0, 0, 0], H_BANC = 0.44, X_SAMIR = -0.76, X_PAPA = 0.9;
/** Le coin de la rue, où le père apparaît. */
export const COIN: V3 = [4.9, 0, -4.6];

/** Le hublot (l'œil de tout près) : rayon du globe, bord de l'iris, rayon de la petite fenêtre, centre, avancée de l'anneau. */
export const HB = { R: 2.37, iris: 1.74, r: 1.5, y: 1.62, z: 0.12, zi: Math.sqrt(2.37 ** 2 - 1.74 ** 2) } as const;

// ------------------------------------------------------------------ Événements (s)
const calcul = (d: Donnees) => {
  const c = (p: Plan) => H.bornes(d, p)[0], fc = (p: Plan) => H.bornes(d, p)[1], e0 = f(d, 11, 6) + 0.02, e1 = Math.max(e0 + 1.6, t(d, 12, 3) - 0.3);
  return {
    c, fc, fin: d.fin,
    /** la cuillère se fige ; il se décale à gauche, puis à droite ; ils se tournent vers nous */ fige: 0.2, g: c("gauche") + 0.06, dr: mel(c("gauche"), fc("gauche"), 0.5), nous: t(d, 0, 9) - 0.12,
    /** la rue : elle répond vite ; lui range son téléphone ; plop */ envoie: t(d, 1, 11), range: t(d, 1, 17) + 0.05, plop: t(d, 1, 20) - 0.08,
    /** l'œil sort du téléphone ; Samir s'en va ; il souffle, il agite la main */ sort: t(d, 2, 2) - 0.1, part: t(d, 2, 5) - 0.1, souffle: t(d, 2, 8) + 0.1, agite: t(d, 2, 10) - 0.05,
    /** les volets ; les 46 se tournent ENSEMBLE ; il referme */ ouvre: c("volets") + 0.12, tourne: t(d, 3, 11) - 0.05, claque: Math.max(c("claque") + 0.3, fc("claque") - 0.55),
    tourneB: c("douche") + 0.3, cart: t(d, 4, 7) - 0.15, pris: t(d, 4, 13),
    /** la copine arrive ; il remonte son col ; il part comme une vedette */ col: t(d, 5, 11) - 0.05, marche: c("vedette") - 0.4,
    touche: t(d, 6, 5) - 0.1, iris: c("un") + 0.02,
    /** les fenêtres s'allument toutes : on comprend AVANT la phrase */ allume: c("grille") + 0.15, compris: t(d, 8, 4) - 0.6,
    /** il écrit, il envoie ; L'EFFET : e0 = première paupière, e1 = la dernière */ envoi: t(d, 11, 6), e0, e1,
    leve: t(d, 12, 3) + 0.35, voit: mel(t(d, 12, 3), c("aussi"), 0.72), aussi: t(d, 12, 4),
    pousse: t(d, 13, 0) + 0.1, tournePan: t(d, 13, 6) - 0.05, clin: mel(t(d, 13, 20), d.fin, 0.45), frite: t(d, 13, 12),
  };
};
const memo = new WeakMap<Donnees, ReturnType<typeof calcul>>();
export const E = (d: Donnees): ReturnType<typeof calcul> => { let e = memo.get(d); if (!e) memo.set(d, (e = calcul(d))); return e; };

// ------------------------------------------------------------------ LA paupière (la seule fonction de la vidéo qui ferme un œil)
/** Rang de fermeture : d'abord les trois qui feront les trois petits points, puis ceux du banc et du trottoir, puis le toit et les fils (la lumière monte) ; le plus vieux (n° 0) en dernier. */
const BAS = [5, 38, 4, 39, 6, 42, 36, 7, 41, 35, 40, 37];
export const RANG: readonly number[] = (() => { const o = Array.from({ length: NVUS - 4 }, (_, k) => k + 4).filter((i) => !BAS.includes(i)).sort((a, b) => alea(a * 3 + 1) - alea(b * 3 + 1)), r = new Array<number>(NVUS); [1, 2, 3, ...BAS, ...o, 0].forEach((i, k) => (r[i] = k)); return r; })();
/** Instant où l'œil n° `i` se ferme : les premiers un par un, lentement, puis de plus en plus vite. */
export const ferme = (d: Donnees, i: number): number => mel(E(d).e0, E(d).e1, Math.pow(RANG[i % NVUS] / (NVUS - 1), 0.62));
/** 0 = grand ouvert, 1 = fermé. RÈGLE STRICTE : rien, absolument rien, avant l'effet. Ensuite : la fermeture ; et, tout à la fin, un clin d'œil du plus vieux. */
export function paupiere(d: Donnees, T: number, i: number): number {
  if (T < E(d).e0) return 0;
  if (H.seg(d, T) === "question") return i === 0 ? fen(T, E(d).clin, E(d).clin + 0.14, E(d).clin + 0.42, E(d).clin + 0.6) : 0;
  return i < NVUS ? k01(T, ferme(d, i), ferme(d, i) + 0.34) : 0;
}
/** 0 = œil, 1 = lampion allumé (commence quand la paupière est close). Le plus vieux est redevenu un œil pour la dernière image. */
export const lampion = (d: Donnees, T: number, i: number): number => (i === 0 && H.seg(d, T) === "question" ? 0 : i < NVUS && T >= E(d).e0 ? k01(T, ferme(d, i) + 0.26, ferme(d, i) + 1.0) : 0);
/** Part de la rue déjà éclairée par les lampions (0..1). */
export const clarte = (d: Donnees, T: number): number => { if (T < E(d).e0) return 0; let s = 0; for (let i = 0; i < NVUS; i++) s += lampion(d, T, i); return s / NVUS; };

// ------------------------------------------------------------------ Trajets
const passe = (pts: P2[], s: number, T1: number, v: number, o: Parameters<typeof trajet>[3] = {}): Trajet => trajet(pts, T1 - s / v - 0.16, v, o);
const mt = new WeakMap<Donnees, Record<string, Trajet>>();
const garde = (nom: string, fait: (d: Donnees) => Trajet) => (d: Donnees): Trajet => { let m = mt.get(d); if (!m) mt.set(d, (m = {})); return (m[nom] ??= fait(d)); };
/** Il s'en va, l'œil sur les talons ; il s'arrête pour le regarder en face. */
export const J_SUIT = garde("suit", (d) => trajet([[6, 0.2], [13, 0.3]], E(d).part, 2.6, { ry0: 0.35 }));
export const J_SUIT2 = garde("suit2", (d) => passe([[6, 0.2], [13, 0.3]], 0, E(d).part + 0.34, 2.6));
/** Les gens de la rue : le facteur et son œil, la dame et ses trois. */
export const J_FACTEUR = garde("facteur", (d) => passe([[-6, 0.35], [8, 0.35]], 5.6, E(d).c("gens"), 1.9));
export const J_DAME = garde("dame", (d) => passe([[-6, 0.3], [12, 0.3]], 8.9, E(d).c("gens"), 1.75));
export const J_COPINE = garde("cop", (d) => trajet([[-6.5, 0.8], [-0.92, 0.66]], E(d).c("copine") - 0.75, 3.8, { ryFin: 1.05, arrivee: E(d).c("copine") + 0.5 }));
export const J_VEDETTE = garde("vedette", (d) => passe([[-12, 0.2], [16, 0.2]], 11, E(d).c("vedette"), 1.75));
/** Le père rentre : il tourne au coin de la rue. */
export const J_PAPA = garde("papa", (d) => trajet([[COIN[0] + 0.3, COIN[2] - 9], [COIN[0], COIN[2]]], E(d).aussi - 3.6, 2.2, { ry0: 0, ryFin: -0.12, arrivee: E(d).aussi + 0.35 }));

/** Pas réels d'un trajet humain (un son par appui). */
export function pas(j: Trajet, ech = 1): number[] { const n = 0.62 * ech * borne(0.72 + 0.13 * j.v, 0.7, 1.55), r: number[] = []; let s = n * 0.7; for (let T = j.t0; T <= j.t1; T += 1 / 60) if (parcouru(j, T) >= s) { r.push(T); s += n; } return r; }
/** Qui parle à l'image : Samir nous raconte, la copine, le père (dans la pupille, puis au coin de la rue). */
export function parle(d: Donnees, T: number, qui: "samir" | "papa" | "copine"): 0 | 1 | 2 {
  const D = (s: number, a: number, b: number) => dit(d, T, s, a, b);
  if (qui === "copine") return D(5, 0, 8);
  if (qui === "papa") return D(6, 8, 10) || D(7, 2, 4) || D(7, 7, 10) || D(12, 4, 5);
  return D(0, 0, 9) || D(1, 0, 6) || D(2, 0, 7) || D(4, 0, 1) || D(4, 11, 16) || D(5, 9, 13) || D(6, 0, 7) || D(8, 4, 8) || D(9, 6, 19) || D(10, 0, 12) || D(11, 0, 3) || D(13, 0, 20);
}

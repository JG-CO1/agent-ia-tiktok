/**
 * « Règle n°35 » (regle-gant) — le TEMPS : découpage calé sur les mots, lieux, événements nommés, places, trajets d'Inès et DU gant.
 * PUR (aucun DOM). Indices des mots : `npx tsx scripts/mots.ts regle-gant`. Aucune seconde en dur : tout part de `t(d, scène, mot)` et des bornes de plan.
 */
import { dit, f, horloge, t, type Donnees } from "../atelier/temps";
import { PI, alea, borne, fen, k01, lisse, mel, type V3 } from "../fleurs/poses";
import { parcouru, trajet, type P2, type Trajet } from "../physique/mouvement";
export { PI, alea, borne, dit, f, fen, k01, lisse, mel, parcouru, t, trajet };
export { N, type Donnees } from "../atelier/temps";
export type { P2, Trajet, V3 };

export const DECOUPE = [
  ["saut", 0, 0], ["dedans", 0, 3], ["tire", 0, 8],
  ["panneau", 1, 0], ["interdit", 1, 7], ["guide", 1, 14],
  ["rouge", 2, 0], ["grille", 2, 6], ["doigt", 2, 12],
  ["poche", 3, 0], ["manteau", 3, 7], ["ville", 3, 9],
  ["ecole", 4, 0], ["pont", 4, 3], ["foire0", 4, 5], ["repart", 4, 14],
  ["portail", 5, 0], ["cuisine", 5, 6],
  ["piscine", 6, 0], ["photo", 6, 7], ["pieton", 6, 9],
  ["table", 7, 0], ["glisse", 7, 7], ["trop", 7, 14],
  ["foire", 8, 3], ["seconde", 8, 14],
  ["retrouve", 9, 0], ["heures", 9, 5], ["moinon", 9, 12],
  ["personne", 10, 0], ["lache", 10, 5],
  ["autre", 11, 0], ["cherche", 11, 7], ["lamain", 11, 11],
  ["soir", 12, 0], ["chaine", 12, 10],
  ["abonne", 13, 0], ["demain", 13, 6], ["question", 13, 9],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export const H = horloge(DECOUPE);
export type Plan = (typeof DECOUPE)[number][0];
/** parc = la grille aux gants perdus ; rue = le carrefour (jour) ; fete = le même carrefour, le soir ; foirev = la place vide ; foire = la foire d'autrefois, posée autour de la table ; stand = derrière les gaufres. */
export type Lieu = "parc" | "rue" | "fete" | "toits" | "ecole" | "pont" | "foirev" | "maison" | "cuisine" | "piscine" | "photo" | "foire" | "stand";
const LIEU: Record<Plan, Lieu> = {
  saut: "parc", dedans: "parc", tire: "parc", panneau: "parc", interdit: "parc", guide: "rue", rouge: "parc", grille: "parc", doigt: "parc",
  poche: "rue", manteau: "rue", ville: "toits", ecole: "ecole", pont: "pont", foire0: "foirev", repart: "foirev", portail: "maison", cuisine: "cuisine",
  piscine: "piscine", photo: "photo", pieton: "rue", table: "cuisine", glisse: "cuisine", trop: "cuisine", foire: "foire", seconde: "foire",
  retrouve: "cuisine", heures: "stand", moinon: "stand", personne: "cuisine", lache: "cuisine", autre: "cuisine", cherche: "cuisine", lamain: "cuisine",
  soir: "fete", chaine: "fete", abonne: "fete", demain: "fete", question: "fete",
};
/** Miniatures : deux scènes posées hors du film (T ≥ 200) ; 201 = Inès tirée par le gant ; 202 = le gant dans la main de papi. */
export const MINI = 200;
/** Obscurité de la cuisine avant que la foire ne s'allume (0..1) : le décor change au plus noir. */
export const lieuDe = (d: Donnees, T: number): Lieu => (T >= MINI ? (T < 201.5 ? "parc" : "cuisine") : H.seg(d, T) === "foire" && T < E(d).bascule ? "cuisine" : LIEU[H.seg(d, T)]);

// ------------------------------------------------------------------ Tailles
/** Inès, papi, papi à sept ans, son petit frère, le gant. */
export const EI = 0.78, EP = 1.08, EA = 0.66, EB = 0.54, EG = 0.82;

// ------------------------------------------------------------------ Places
/** Le parc : la grille basse (pointes à HP), le panneau de la règle, la pointe du gant rouge. */
export const HP = 1.22, PAN: V3 = [10.4, 0, 1.5], POINTE: V3 = [2.0, HP - 0.2, 0];
/** La cuisine : la table (centre), papi assis derrière, Inès debout au bout. */
export const HT = 1.2, TAB: V3 = [0, 0, 0], LT = 2.5, PT = 1.5, HC = 0.52;
export const PAPI: { p: V3; ry: number } = { p: [0.62, 0, -1.2], ry: -0.1 };
export const INES: { p: V3; ry: number } = { p: [-1.8, 0, 0.1], ry: 1.05 };
/** Ensuite elle est venue à côté de lui, derrière la table. */
export const INES2: { p: V3; ry: number } = { p: [-1.12, 0, -1.1], ry: 0.2 };
/** Le poignet de papi posé au bord de la toile cirée ; sa main part dans la direction DMAIN. */
export const JOINT: V3 = [-0.26, HT + 0.075, -0.7], DMAIN = -0.42;
/** La foire : le manège (même place dans la foire vide et dans celle d'autrefois), les deux garçons. */
export const MAN: V3 = [0.4, 0, -10.5], GR: V3 = [-0.62, 0, 3.0], PF: V3 = [0.42, 0, 3.05];
/** Le carrefour : panneau du lendemain, porte-manteau. */
export const PAN2: V3 = [-0.1, 0, 1.0], RACK: V3 = [-4.0, 0, 3.4];

// ------------------------------------------------------------------ Événements (s)
const calcul = (d: Donnees) => {
  const c = (p: Plan) => H.bornes(d, p)[0], fc = (p: Plan) => H.bornes(d, p)[1], q = (p: Plan, k: number) => mel(c(p), fc(p), k);
  return {
    c, fc, q, fin: d.fin,
    /** l'ouverture */ agrippe: q("saut", 0.15), arrache: q("saut", 0.2), bonnet: q("saut", 0.4),
    /** le doigt entre, le gant se referme, il tire */ entre: t(d, 2, 16) - 0.05, serre: t(d, 2, 17) - 0.14, tire: t(d, 2, 18) - 0.02,
    plonge: t(d, 3, 6) - 0.12, chapeau: t(d, 3, 6) + 0.18, enfile: q("manteau", 0.5),
    toc1: q("ecole", 0.42), toc2: q("pont", 0.4), toc3: t(d, 4, 9) + 0.15, tremble: t(d, 4, 10), repart: t(d, 4, 14) + 0.05,
    freine: t(d, 5, 3) + 0.2, moi: t(d, 5, 4), radio: t(d, 5, 9) - 0.05, tourne: t(d, 5, 10) - 0.05,
    baton: t(d, 6, 3), tend: q("pieton", 0.12), poche: t(d, 6, 10) + 0.1,
    monte: c("table") + 0.05, arrive: t(d, 7, 6) + 0.15, essaie: t(d, 7, 8), coiffe: t(d, 7, 13), lunettes: t(d, 7, 16),
    /** L'EFFET : la cuisine s'éteint, la foire s'allume ; la bousculade ; tout s'arrête sauf le gant */
    eteint: c("foire"), bascule: c("foire") + 0.42, allume: c("foire") + 0.44, pousse: t(d, 8, 6) - 0.02, lache: t(d, 8, 7) + 0.16, fige: t(d, 8, 9) + 0.05, tombe: t(d, 8, 14) - 0.1, pose: t(d, 8, 15) + 0.72,
    voit: t(d, 9, 7) - 0.1, mains: t(d, 9, 12) - 0.02,
    leve: t(d, 10, 6), couche: t(d, 10, 8),
    montre: t(d, 11, 2), va: t(d, 11, 7) - 0.1, avance: t(d, 11, 12) - 0.35, donne: t(d, 11, 13) + 0.1, ferme: t(d, 11, 15) + 0.35,
    salut: t(d, 13, 0) + 0.05, tournePan: t(d, 13, 6) - 0.02, sonne: t(d, 13, 8) - 0.12,
  };
};
const memo = new WeakMap<Donnees, ReturnType<typeof calcul>>();
export const E = (d: Donnees): ReturnType<typeof calcul> => { let e = memo.get(d); if (!e) memo.set(d, (e = calcul(d))); return e; };

/** Le temps de la foire : il file, puis ralentit et s'arrête (« une seconde »). */
export function tempsFoire(d: Donnees, T: number): number { const e = E(d), D = 0.7, u = T - e.fige; if (u <= 0) return T; const v = Math.min(u, D); return e.fige + v - (v * v) / (2 * D); }
/** Lumière de la cuisine (1 → 0), puis de la foire (0 → 1) : une seule descente, une seule montée. */
export const lumFoire = (d: Donnees, T: number): number => (T >= MINI ? 0 : k01(T, E(d).allume, E(d).allume + 0.62));
export const lumCuisine = (d: Donnees, T: number): number => (T >= MINI || H.seg(d, T) !== "foire" ? 1 : 1 - k01(T, E(d).eteint + 0.02, E(d).bascule - 0.04));

// ------------------------------------------------------------------ Trajets
const mt = new WeakMap<Donnees, Record<string, Trajet>>();
export const garde = (nom: string, fait: (d: Donnees) => Trajet) => (d: Donnees): Trajet => { let m = mt.get(d); if (!m) mt.set(d, (m = {})); return (m[nom] ??= fait(d)); };
/** Trajet déjà lancé quand le plan commence : il est au point `s` (u) à l'instant T1. */
const passe = (pts: P2[], s: number, T1: number, v: number, o: Parameters<typeof trajet>[3] = {}): Trajet => trajet(pts, T1 - s / v - 0.16, v, o);
/** Avance d'Inès arrachée : départ sec, puis vitesse `v` constante. */
export const arrache = (T: number, t0: number, v: number, tau = 0.13): number => { const u = Math.max(0, T - t0); return v * (u - tau * (1 - Math.exp(-u / tau))); };
export const J_TIRE = garde("tire", (d) => passe([[1.2, 1.4], [6.6, 6.0]], 1.0, E(d).c("tire"), 5.4));
/** Les trois passants tirés par trois gants, dans trois directions. */
export const J_G1 = garde("g1", (d) => passe([[-7, 1.9], [7.5, 1.7]], 4.9, E(d).c("guide"), 3.5));
export const J_G2 = garde("g2", (d) => passe([[8.5, -0.5], [-8, -0.9]], 6.0, E(d).c("guide"), 3.1));
export const J_G3 = garde("g3", (d) => passe([[0.3, -13], [-0.1, 6]], 6.4, E(d).c("guide"), 2.95));
/** La moufle bleue trotte jusqu'au monsieur ; Inès file derrière. */
export const J_MOUFLE = garde("moufle", (d) => trajet([[-1.75, 3.1], [-0.6, 2.4], [-0.28, 1.34]], E(d).c("poche") - 0.35, 1.4, { arrivee: E(d).plonge - 0.22 }));
export const J_FILE = garde("file", (d) => passe([[-9, -1.45], [9, -1.6]], 6.2, E(d).c("poche"), 4.6));
export const J_TOITS = garde("toits", (d) => passe([[-9, 0.4], [12, 0.2]], 5.2, E(d).c("ville"), 3.4));
export const J_ECOLE = garde("ecole", (d) => trajet([[-5.4, 3.4], [-2.4, 2.0], [-0.85, 1.15]], E(d).c("ecole") - 1.55, 3.2, { ryFin: 1.4 }));
export const J_PONT = garde("pont", (d) => passe([[-7, 0.9], [6, 0.9]], 4.6, E(d).c("pont"), 3.4));
export const J_FOIREV = garde("foirev", (d) => trajet([[-4.8, 3.4], [-2.4, 2.1], [-0.72, 1.2]], E(d).c("foire0") - 1.3, 3.0, { ryFin: 1.35 }));
export const J_REPART = garde("repart", (d) => trajet([[-0.72, 1.2], [0.9, 3.2], [3.4, 8.4]], E(d).repart, 5.2));
export const J_PORTAIL = garde("portail", (d) => trajet([[-7.5, 0.7], [-0.85, 0.5]], E(d).c("portail") - 1.05, 4.4, { arrivee: E(d).freine, ryFin: 1.15 }));
/** Papi et Inès traversent, main dans la main (trajet du milieu de la paire). */
export const J_SOIR = garde("soir", (d) => passe([[0, -8.5], [0, 7]], 4.4, E(d).c("soir"), 1.65));
export const J_CHAINE = garde("chaine", (d) => passe([[0, -8], [0, 9]], 6.4, E(d).c("chaine"), 1.25));

/** Bouche de celui ou celle qui parle à l'image. */
export function parle(d: Donnees, T: number, qui: "ines" | "papi"): 0 | 1 | 2 {
  const D = (s: number, a: number, b: number) => dit(d, T, s, a, b), pl = H.seg(d, T);
  if (qui === "papi") return D(8, 0, 15) || D(9, 5, 13) || D(10, 0, 9);
  if (pl === "panneau") return D(1, 0, 6);
  if (pl === "portail") return D(5, 0, 5);
  if (pl === "retrouve") return D(9, 0, 3);
  if (pl === "autre" || pl === "cherche") return D(11, 0, 10);
  if (pl === "demain" || pl === "question") return D(13, 6, 17);
  return 0;
}
/** Instants des appuis d'un trajet (pour les bruits de pas). */
export function pas(j: Trajet, ech: number): number[] {
  const n0 = 0.62 * ech * borne(0.72 + 0.13 * j.v, 0.7, 1.55), n = j.l > 1.2 * n0 ? j.l / (Math.round(j.l / n0 - 0.5) + 0.5) : n0, R: number[] = [];
  for (let T = j.t0, i = 1; T < j.t1; T += 1 / 60) if (parcouru(j, T) >= (i - 0.5) * n) { R.push(T); i++; }
  return R;
}

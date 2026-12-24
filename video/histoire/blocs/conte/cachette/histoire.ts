/**
 * « Dans ma ville, une partie de cache-cache dure depuis 12 ans » (humour-cache-cache) — le TEMPS : découpage calé sur les mots, événements nommés, places, trajets.
 * PUR (aucun DOM). Indices des mots : `npx tsx scripts/mots.ts humour-cache-cache`. Aucune seconde en dur : la vraie voix remplacera le minutage estimé.
 *
 * TROIS IDÉES D'ACCROCHE (0 à 3 s), écrites avant de dessiner (voir scripts/lots/lot46.json) :
 *  1. GARDÉE : le frigo s'ouvre d'un coup ; un monsieur très digne, une laitue sur la tête, est assis entre les yaourts et fait « chut ». La buée roule, un yaourt tombe, la caméra
 *     recule et découvre Naya, entière, son carton sous le bras. Puis on la voit DEPUIS le frigo, entre deux yaourts. La cause (la partie) n'arrive qu'à la scène 4.
 *  2. Gégé face au mur aux mille bâtons : superbe, mais c'est la réponse, elle vendrait la mèche.
 *  3. Une rue vide où des pieds dépassent de partout : drôle, mais personne à qui s'attacher dans la première seconde ; gardée pour « La ville est vide ».
 *
 * LA RÈGLE VISIBLE : personne n'est vraiment caché, tout le monde y croit. Dans chaque plan de rue, au moins trois cachettes que personne ne commente.
 * 1 u ≈ 0,6 m ; +z = vers nous, +x = à droite de l'image.
 */
import { dit, f, horloge, t, type Donnees } from "../atelier/temps";
import { PI, alea, borne, fen, k01, lisse, mel, type V3 } from "../fleurs/poses";
import { parcouru, trajet, type Trajet } from "../physique/mouvement";
export { PI, alea, borne, dit, f, fen, k01, lisse, mel, t };
export { N, type Donnees } from "../atelier/temps";
export type { V3 };

export const DECOUPE = [
  ["frigo", 0, 0], ["naya", 0, 3], ["geste", 0, 6], ["compte", 0, 11],
  ["emmenage", 1, 0], ["vide", 1, 3], ["chat", 1, 10],
  ["placard", 2, 0], ["pris", 2, 3], ["rideau", 2, 6], ["chorale", 2, 12], ["chut", 2, 16],
  ["quoi", 3, 0], ["partie", 3, 6],
  ["douze", 4, 0], ["lampe", 4, 3], ["bac", 4, 10], ["mention", 4, 17],
  ["mariee", 5, 0], ["marie", 5, 9],
  ["bout", 6, 0], ["gege", 6, 9], ["trait", 6, 15], ["trait2", 6, 20],
  ["combien", 7, 0], ["personne", 7, 7],
  ["tomber", 8, 0], ["allez", 8, 5], ["pret", 8, 12], ["jarrive", 8, 15],
  ["vague", 9, 0], ["arbres", 9, 10], ["piano", 9, 15], ["sous", 9, 18], ["dedans", 9, 21],
  ["seule", 10, 0], ["cachee", 10, 4], ["trouvee", 10, 9],
  ["craie", 11, 0], ["untrois", 11, 8],
  ["question", 12, 0],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export const H = horloge(DECOUPE);
export type Plan = (typeof DECOUPE)[number][0];
/** cuisine : le frigo ; cuisine2 : la même pièce vue du frigo ; rue / pluie / soirrue : la grande rue (jour, averse, fin de journée) ; mur : le mur de Gégé ; bord : le mur de profil, la rue derrière. */
export type Lieu = "cuisine" | "cuisine2" | "couloir" | "bain" | "rue" | "lampe" | "pluie" | "salle" | "mur" | "soirrue" | "place" | "bord" | /** la rue vue DEPUIS le mur (le mur n'est pas dessiné) */ "face";
const LIEU: Record<Plan, Lieu> = {
  frigo: "cuisine", naya: "cuisine2", geste: "cuisine", compte: "cuisine", emmenage: "rue", vide: "rue", chat: "rue", placard: "couloir", pris: "couloir", rideau: "bain", chorale: "bain", chut: "bain",
  quoi: "cuisine2", partie: "cuisine", douze: "cuisine2", lampe: "lampe", bac: "pluie", mention: "pluie", mariee: "salle", marie: "salle", bout: "mur", gege: "mur", trait: "mur", trait2: "face", combien: "mur", personne: "mur",
  tomber: "soirrue", allez: "mur", pret: "mur", jarrive: "soirrue", vague: "soirrue", arbres: "place", piano: "place", sous: "place", dedans: "place", seule: "soirrue", cachee: "soirrue", trouvee: "soirrue",
  craie: "bord", untrois: "bord", question: "bord",
};
/** Miniatures posées exprès, hors du film (T ≥ 200) : 1 = Naya devant le frigo ; 2 = Gégé et son mur. */
export const MINI1 = 201, MINI2 = 202;
export const mini = (T: number): 0 | 1 | 2 => (T < 200 ? 0 : T < 201.9 ? 1 : 2);
export const planDe = (d: Donnees, T: number): Plan => (T >= 200 ? (T < 201.9 ? "frigo" : "personne") : H.seg(d, T));
export const lieuDe = (d: Donnees, T: number): Lieu => LIEU[planDe(d, T)];

// ------------------------------------------------------------------ Événements (s), tous accrochés à un mot ou à une borne de plan
const calcul = (d: Donnees) => {
  const c = (p: Plan) => H.bornes(d, p)[0], fc = (p: Plan) => H.bornes(d, p)[1], q = (p: Plan, k: number) => c(p) + k * (fc(p) - c(p));
  return {
    c, fc, q, fin: d.fin,
    chut: t(d, 0, 9) - 0.12, dehors: t(d, 0, 14) - 0.1, ferme: fc("compte") - 0.4,
    sac: c("vide") - 0.2, rentre: t(d, 1, 5), chat: t(d, 1, 12) - 0.05, volet: t(d, 1, 16) + 0.12,
    placard: t(d, 2, 1) - 0.05, claque: fc("pris") - 0.4, tire: t(d, 2, 9) - 0.22, CHUT: t(d, 2, 16) - 0.02,
    quoi: t(d, 3, 4) - 0.06, partie: t(d, 3, 7) - 0.05,
    lampe: t(d, 4, 9) - 0.05, bac: t(d, 4, 13) - 0.02, allume: t(d, 4, 17) - 0.02,
    voile: t(d, 5, 6) - 0.1, marie: t(d, 5, 12) - 0.12, bague: t(d, 5, 14) - 0.08,
    voit: t(d, 6, 4), haut: t(d, 6, 10), trait1: t(d, 6, 19) - 0.05, trait2: t(d, 6, 24) - 0.05,
    combien: t(d, 7, 5) - 0.05, tourne0: f(d, 7, 6) + 0.25, tourne: Math.max(t(d, 7, 7) + 0.1, f(d, 7, 6) + 0.6), corbeau: Math.min(f(d, 7, 10) + 0.22, fc("personne") - 0.2),
    bon: t(d, 8, 8) - 0.05, allez: t(d, 8, 11) - 0.05, pret: t(d, 8, 12) - 0.08, arrive: t(d, 8, 15) - 0.02,
    vague: c("vague"), joie: t(d, 9, 8), arbres: c("arbres") + 0.1, piano: c("piano") + 0.05, sous: c("sous") + 0.12, dedans: t(d, 9, 24) - 0.3,
    tombe: c("seule"), wesh: t(d, 10, 3), trouvee: t(d, 10, 9) - 0.05,
    donne: t(d, 11, 2) - 0.05, lui: t(d, 11, 5), un: t(d, 11, 8), deux: t(d, 11, 9), trois: t(d, 11, 10),
    toi: t(d, 12, 1), ou: t(d, 12, 5), barbe: t(d, 12, 6),
  };
};
const memo = new WeakMap<Donnees, ReturnType<typeof calcul>>();
export const E = (d: Donnees): ReturnType<typeof calcul> => { let e = memo.get(d); if (!e) memo.set(d, (e = calcul(d))); return e; };

// ------------------------------------------------------------------ Tailles et places
export const EN = 0.86, EM = 0.98, EB = 0.96, EG = 1.0, EL = 1.0, EC = 0.64;
/** Le frigo : milieu de la façade, au sol. Le monsieur est assis sur le bac à légumes. */
export const FR: V3 = [-0.7, 0, -0.5], H_BAC = 0.78, L_FR = 2.9, H_FR = 4.25, MONS: V3 = [FR[0], 0, -0.72];
export const NF: V3 = [1.42, 0, 0.8], NF2: V3 = [-0.6, 0, 3.1];
/** Le placard (deux battants fins, dont un qui s'ouvre). */
export const PL: V3 = [-0.75, 0, -1.1], NP: V3 = [1.22, 0, 0.25];
/** La salle de bains : baignoire, gradins, tringle. */
export const Z_TR = -0.1, H_TR = 5.0;
export const RANG = (r: number): V3 => [0, 0.42 + 0.9 * r, -1.0 - 0.5 * r];
/** La rue : boîte aux lettres, lampadaire vivant. */
export const BOITE: V3 = [-0.92, 0, 0.35], LAMPE: V3 = [0.85, 0.5, 0.2];
/** La salle des mariés : les deux rideaux. */
export const RX = 1.25, Z_RI = 0;
/** Le mur de Gégé : sa face est en Z_MUR ; Gégé, le front contre la brique. */
export const Z_MUR = -3.0, GEGE: V3 = [0, 0, Z_MUR + 0.98];
/** Le mur vu de profil : sa face est en X_BORD, tournée vers +x. */
export const X_BORD = -1.75, NB: V3 = [-0.62, 0, 0.9];
/** La place : trois petits coins côte à côte. */
export const ARBRE: V3 = [-11, 0, -1.2], PIANO: V3 = [0, 0, -0.6], STATUE: V3 = [11, 0, -1.6];

export const J_RUE = (d: Donnees): Trajet => trajet([[0.15, -5.4], [0.3, -1.0]], E(d).c("emmenage") - 0.5, 2.3);
export const J_LAMPE = (d: Donnees): Trajet => trajet([[-2.9, 0.75], [-0.95, 0.95]], E(d).c("lampe") - 0.35, 1.9, { ryFin: 0.75 });
export const J_BOUT = (d: Donnees): Trajet => trajet([[-1.0, 9.4], [-1.45, 5.6]], E(d).c("bout") - 0.3, 2.0);

/** Pas réels d'un trajet (un son par appui). */
export function pas(j: Trajet, ech = 1): number[] {
  const n = 0.62 * ech * borne(0.72 + 0.13 * j.v, 0.7, 1.55), r: number[] = []; let s = n * 0.7;
  for (let T = j.t0; T <= j.t1; T += 1 / 60) if (parcouru(j, T) >= s) { r.push(T); s += n; }
  return r;
}

// ------------------------------------------------------------------ Qui parle, mot par mot
type MotDe = { s: number; k: number; qui: string };
export type Qui = "naya" | "monsieur" | "boulangere" | "gege" | "choeur";
const memoQ = new WeakMap<Donnees, MotDe[]>();
function motsDe(d: Donnees): MotDe[] {
  let m = memoQ.get(d); if (m) return m; m = [];
  const n: number[] = [];
  for (const w of d.mots as ReadonlyArray<{ scene: number; texte: string; muet?: boolean }>) {
    const s = w.scene, k = (n[s] = (n[s] ?? -1) + 1), q = (t(d, s, k) + f(d, s, k)) / 2, r = d.rep.find((x) => x.scene === s && q >= x.debut - 0.03 && q <= x.fin + 0.05);
    if (!w.muet && /[\p{L}\d]/u.test(w.texte)) m.push({ s, k, qui: r?.perso ?? "naya" });
  }
  memoQ.set(d, m); return m;
}
/** Bouche (0, 1 ou 2) de `qui`, sur ses mots à lui seulement. */
export function parle(d: Donnees, T: number, qui: Qui): 0 | 1 | 2 { if (T >= 200) return 0; for (const w of motsDe(d)) if (w.qui === qui && T >= t(d, w.s, w.k) && T <= f(d, w.s, w.k)) return dit(d, T, w.s, w.k, w.k); return 0; }

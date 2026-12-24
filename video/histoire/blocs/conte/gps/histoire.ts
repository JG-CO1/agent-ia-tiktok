/**
 * « Dans ma ville, tout l'monde a un GPS… pour la VIE » (humour-gps) — le TEMPS : découpage calé sur les mots, événements nommés, places, trajets.
 * PUR (aucun DOM). Indices des mots : `npx tsx scripts/mots.ts humour-gps`.
 *
 * TROIS IDÉES D'ACCROCHE (0 à 3 s), écrites avant de dessiner :
 *  1. Très gros plan des yeux paniqués de la flèche, puis on recule. Drôle, mais on ne sait pas encore à qui elle appartient (et l'image serait un visage coupé).
 *  2. Vue d'en haut : cent flèches qui se croisent, une seule de travers. Belle image, mais personne à qui s'attacher et pas d'action en cours : gardée pour « pour la VIE ».
 *  3. GARDÉE : Kenza en plein élan, le doigt vers un petit chien rond comme un ballon ; sous ses pieds, SA grande flèche cabossée barrée de rouge, attachée à ses baskets, qui se
 *     redresse pour l'arrêter ; « BÊTISE : 3 M » descend, 2, 1. Une bêtise en route, une question (c'est quoi cette flèche ?), trois plans en trois secondes.
 *
 * LA RÈGLE VISIBLE : chacun a une flèche au sol, attachée aux pieds, et une petite carte pliée au-dessus de la tête. Celles des autres sont pâles et sages ; celle de Kenza est
 * indigo, bosselée, rafistolée au sparadrap orange, avec des yeux, des bras et un gros bouton marche/arrêt sur le ventre. Éteinte, elle se replie en jeton, dans la main de Kenza.
 * 1 u ≈ 0,6 m ; +z = vers nous, +x = à droite de l'image.
 */
import { dit, f, horloge, t, type Donnees } from "../atelier/temps";
import { PI, alea, borne, fen, k01, lisse, mel, type V3 } from "../fleurs/poses";
import { parcouru, trajet, type Trajet } from "../physique/mouvement";
export { PI, alea, borne, dit, f, fen, k01, lisse, mel, t };
export { N, type Donnees } from "../atelier/temps";
export type { V3 };

export const DECOUPE = [
  ["chienrond", 0, 0], ["stop", 0, 3], ["pasvrai", 0, 8], ["wesh", 0, 12], ["arrivee", 0, 19],
  ["ville", 1, 0], ["volant", 1, 8], ["ballet", 1, 13],
  ["kevin", 2, 0], ["billet", 2, 6], ["chiot", 2, 13], ["amour", 2, 15], ["merci", 2, 17],
  ["mien", 3, 0], ["supplie", 3, 8], ["pouce", 3, 14], ["repondu", 3, 17],
  ["soupe", 4, 0], ["cestbon", 4, 3], ["special", 4, 7], ["recalcul", 4, 10], ["laser", 4, 11],
  ["demitour", 5, 0], ["non", 5, 5], ["veux", 5, 8], ["gauche", 5, 12],
  ["bassin", 6, 0], ["fontaine", 6, 4], ["trempee", 6, 5], ["ditbien", 6, 8],
  ["eteint", 7, 0], ["plusrien", 7, 4],
  ["perdue", 8, 0], ["concert", 8, 6], ["crepe", 8, 11], ["fille", 8, 16],
  ["rallume", 9, 0], ["ouetiez", 9, 4], ["inquiete", 9, 7],
  ["demain", 10, 0], ["bruit", 10, 5], ["mamie", 10, 12],
  ["question", 11, 0],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export const H = horloge(DECOUPE);
export type Plan = (typeof DECOUPE)[number][0];
export type Lieu = "rue" | "place" | "carte" | "salle" | "ruelle" | "fenetre" | "soir";
const LIEU: Partial<Record<Plan, Lieu>> = {
  ballet: "place", billet: "carte", chiot: "carte", amour: "carte", soupe: "salle", cestbon: "salle", special: "salle", recalcul: "salle", laser: "salle",
  bassin: "place", fontaine: "place", trempee: "place", ditbien: "place", eteint: "place", plusrien: "place", perdue: "ruelle", concert: "ruelle", crepe: "ruelle", fille: "ruelle",
  rallume: "ruelle", ouetiez: "ruelle", inquiete: "ruelle", demain: "fenetre", bruit: "fenetre", mamie: "fenetre", question: "soir",
};
/** Miniatures posées exprès, hors du film. */
export const MINI1 = 201, MINI2 = 202;
export const planDe = (d: Donnees, T: number): Plan => (T >= 200 ? (T < 201.9 ? "ditbien" : "mamie") : H.seg(d, T));
export const lieuDe = (d: Donnees, T: number): Lieu => LIEU[planDe(d, T)] ?? "rue";

// ------------------------------------------------------------------ Événements (s)
const calcul = (d: Donnees) => {
  const c = (p: Plan) => H.bornes(d, p)[0], fc = (p: Plan) => H.bornes(d, p)[1];
  return {
    c, fc, fin: d.fin,
    /** le compteur : 3 M, 2 M, 1 M */ m2: 0.52, m1: c("stop") + 0.55,
    grossi: t(d, 0, 15) - 0.02, chien: t(d, 0, 17), drapeau: t(d, 0, 21) - 0.04, boude: c("arrivee") + 0.25,
    /** le volant part par-dessus l'épaule */ jette: t(d, 1, 10) + 0.12,
    ramasse: t(d, 2, 10) - 0.02, sourit: t(d, 2, 12), eclat: t(d, 2, 18) - 0.02,
    pouce: t(d, 3, 16) + 0.05, envoi: t(d, 3, 17) + 0.12, cache: t(d, 3, 19) - 0.05,
    ecriteau: c("cestbon") + 0.2, goute: c("special") + 0.02, special: t(d, 4, 8) - 0.05, souffle: t(d, 4, 10) - 0.02, laser: t(d, 4, 11) - 0.05,
    non: t(d, 5, 5) - 0.05, veux: c("veux"), chaussure: c("gauche") + 0.42,
    /** EFFET : le pied dans l'eau, l'arrêt du temps, la retombée */ plouf: t(d, 6, 4) - 0.12, retombe: t(d, 6, 5) - 0.12, secoue: t(d, 6, 7) + 0.25, dit: t(d, 6, 8),
    appuie: t(d, 7, 3) - 0.1, vide: t(d, 7, 5) - 0.1, perdue: t(d, 8, 0), livre: c("concert") + 0.05, croque: t(d, 8, 13) - 0.1, rire: t(d, 8, 19) - 0.1,
    jeton: t(d, 9, 3) - 0.1, surgit: t(d, 9, 4) - 0.16, serre: t(d, 9, 8) - 0.05,
    ou: t(d, 10, 1), attends: t(d, 10, 5), recule: t(d, 10, 6) + 0.05, voit: c("mamie") + 0.28, plonge: t(d, 10, 13) + 0.62, question: c("question"), toi: t(d, 11, 1), hoche: t(d, 11, 9),
  };
};
const memo = new WeakMap<Donnees, ReturnType<typeof calcul>>();
export const E = (d: Donnees): ReturnType<typeof calcul> => { let e = memo.get(d); if (!e) memo.set(d, (e = calcul(d))); return e; };

/** Le temps de l'eau : il part à toute vitesse, se fige presque (gouttes en l'air), puis repart. Renvoie des secondes d'eau depuis « plouf ». */
export function eau(d: Donnees, T: number): number {
  const e = E(d); if (T >= 200) return 0.34; const u = T - e.plouf, a = 0.3, g = e.retombe - e.plouf;
  if (u <= 0) return u; const lent = (x: number) => (x < a ? 1.15 * x - (1.1 * x * x) / (2 * a) : 0.18 + 0.05 * (x - a));
  return u < g ? lent(u) : lent(g) + (u - g) * 1.15;
}

// ------------------------------------------------------------------ Places
/** Tailles. */
export const EK = 0.87, EV = 0.98, EKV = 0.98, EM = 0.86, EFI = 0.86;
/** La fontaine : bassin rond, rebord en pierre (on monte dessus, on redescend dedans). */
export const BASSIN: V3 = [0.35, 0, -0.35], RB = 2.15, HB = 0.4, LB = 0.34, Y_EAU = 0.3;
export const DANS: V3 = [-0.42, 0, 0.75];
export const J_BASSIN = (d: Donnees): Trajet => trajet([[-3.7, 1.05], [DANS[0], DANS[2]]], E(d).c("bassin") - 0.45, 2.25, { ryFin: 0.35 });
/** Hauteur du sol près de la fontaine : le rebord, puis le fond du bassin. */
export const solPlace = (x: number, z: number): number => { const r = Math.hypot(x - BASSIN[0], z - BASSIN[2]); return r > RB - LB - 0.12 && r < RB + 0.12 ? HB : 0; };
/** L'élan du début : elle court vers le chien. */
export const J_ELAN = (d: Donnees): Trajet => { void d; return trajet([[-2.35, 0.25], [-0.78, 0.6]], -0.6, 1.95, { ryFin: 0.95 }); };
/** Trois virages à gauche. */
export const J_VIRAGES = (d: Donnees): Trajet => trajet([[-1.05, -4.6], [-1.05, 0.55], [1.02, 0.55], [1.02, -2.4], [-1.2, -2.4]], E(d).veux - 0.75, 3.7);
/** Marche dans la ville. */
export const J_VILLE = (d: Donnees): Trajet => trajet([[-0.35, -6.2], [-0.42, 0.9]], E(d).c("ville") - 0.7, 1.75);
export const J_DEMI = (d: Donnees): Trajet => trajet([[-0.75, -4.6], [-0.75, 0.6]], E(d).c("demitour") - 0.6, 1.72, { ryFin: 0.3 });
/** La salle à manger. */
export const CHAISE: V3 = [-0.95, 0, 0.3], TABLE: V3 = [0.42, 0, 0.62], H_TABLE = 1.02, MAMIE4: V3 = [1.05, 0, -0.55];
/** La fenêtre de Mamie : le mur est à ZM ; derrière, son salon. La caméra passe par le milieu de l'ouverture. */
export const ZM = 9.2, FENETRE = { l: 3.0, y: 0.95, h: 2.7 }, MAMIE10: V3 = [0.62, 0, 11.6], BUREAU: V3 = [0.86, 0, 12.95];

/** Pas réels d'un trajet humain (un son par appui). */
export function pas(j: Trajet, ech = 1): number[] {
  const n = 0.62 * ech * borne(0.72 + 0.13 * j.v, 0.7, 1.55), r: number[] = []; let s = n * 0.7;
  for (let T = j.t0; T <= j.t1; T += 1 / 60) if (parcouru(j, T) >= s) { r.push(T); s += n; }
  return r;
}

// ------------------------------------------------------------------ Qui parle, mot par mot
type MotDe = { s: number; k: number; qui: string };
const memoQ = new WeakMap<Donnees, MotDe[]>();
function motsDe(d: Donnees): MotDe[] {
  let m = memoQ.get(d); if (m) return m; m = [];
  const n: number[] = [];
  for (const w of d.mots as ReadonlyArray<{ scene: number; texte: string; muet?: boolean }>) {
    const s = w.scene, k = (n[s] = (n[s] ?? -1) + 1), q = (t(d, s, k) + f(d, s, k)) / 2, r = d.rep.find((x) => x.scene === s && q >= x.debut - 0.03 && q <= x.fin + 0.05);
    if (!w.muet && !/^[^\p{L}\d]+$/u.test(w.texte)) m.push({ s, k, qui: r?.perso ?? "kenza" });
  }
  memoQ.set(d, m); return m;
}
/** Bouche (0, 1 ou 2) de `qui`, sur ses mots à lui seulement. */
export function parle(d: Donnees, T: number, qui: "kenza" | "gps" | "kevin" | "mamie"): 0 | 1 | 2 { for (const w of motsDe(d)) if (w.qui === qui && T >= t(d, w.s, w.k) && T <= f(d, w.s, w.k)) return dit(d, T, w.s, w.k, w.k); return 0; }

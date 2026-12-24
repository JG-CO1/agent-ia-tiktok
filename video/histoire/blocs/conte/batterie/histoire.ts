/**
 * « Dans ma ville, tout le monde a une batterie sur la tête… moi, j'suis à 3 % » (humour-batterie) — le TEMPS : découpage calé sur les mots, événements nommés, places, pourcentages.
 * PUR (aucun DOM). Indices des mots : `npx tsx scripts/mots.ts humour-batterie`.
 *
 * TROIS IDÉES D'ACCROCHE (0 à 3 s), écrites avant de dessiner :
 *  1. Très gros plan de Jade, une paupière tenue au doigt, la batterie rouge qui bipe. Lisible, mais immobile, et le visage serait coupé (refusé par la règle « personnages entiers »).
 *  2. Noir, « bip », la fête s'allume. Beau, mais on ne comprend rien pendant une seconde et le noir gâche la chute.
 *  3. GARDÉE : en pleine fête, Jade s'endort DEBOUT, elle bascule comme un arbre, sa batterie rouge « 3 % » penche avec elle ; elle se rattrape au dernier moment, se tient la paupière
 *     au doigt, puis brandit sa fiche devant un « sapin » de multiprises plein à craquer (« COMPLET »). Une chute en cours, une question (c'est quoi, ce truc sur sa tête ?), trois coupes en 3 s.
 */
import { dit, f, horloge, t, type Donnees } from "../atelier/temps";
import { PI, alea, borne, fen, k01, lisse, mel, type V3 } from "../fleurs/poses";
import { parcouru, trajet, type Trajet } from "../physique/mouvement";
export { PI, alea, borne, dit, f, fen, k01, lisse, mel, t };
export { N, type Donnees } from "../atelier/temps";
export type { V3 };

export const DECOUPE = [
  ["s1p1", 0, 0], ["s1p2", 0, 3], ["s1p3", 0, 6],
  ["s2p1", 1, 0], ["s2p2", 1, 11], ["s2p3", 1, 16], ["s2p4", 1, 24],
  ["s3p1", 2, 0], ["s3p2", 2, 8], ["s3p3", 2, 15],
  ["s4p1", 3, 0], ["s4p2", 3, 4], ["s4p3", 3, 10],
  ["s5p1", 4, 0], ["s5p2", 4, 4], ["s5p3", 4, 10], ["s5p4", 4, 16],
  ["s6p1", 5, 0], ["s6p2", 5, 4], ["s6p3", 5, 10],
  ["s7p1", 6, 0], ["s7p2", 6, 6], ["s7p3", 6, 13],
  ["s8p1", 7, 0], ["s8p2", 7, 4], ["s8p3", 7, 10],
  ["s9p1", 8, 0], ["s9p2", 8, 8], ["s9p3", 8, 12],
  ["s10p1", 9, 0], ["s10p2", 9, 2], ["s10p3", 9, 7], ["s10p4", 9, 13],
  ["s11p1", 10, 0], ["s12p1", 11, 0],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export const H = horloge(DECOUPE);
export type Plan = (typeof DECOUPE)[number][0];
/** salon (la piste de danse) ; multi = le mur des multiprises ; rue ; cafe ; porte ; papi ; plante = salon côté plante ; photos = salon, mur des portraits ; table = salon, la table du décompte ; noir = l'écran éteint ; jour = le salon le lendemain */
export type Lieu = "salon" | "multi" | "rue" | "cafe" | "porte" | "papi" | "plante" | "photos" | "table" | "noir" | "jour";
const LIEU: Record<Plan, Lieu> = {
  s1p1: "salon", s1p2: "salon", s1p3: "multi", s2p1: "rue", s2p2: "rue", s2p3: "salon", s2p4: "salon", s3p1: "cafe", s3p2: "cafe", s3p3: "cafe", s4p1: "cafe", s4p2: "cafe", s4p3: "cafe",
  s5p1: "porte", s5p2: "papi", s5p3: "papi", s5p4: "papi", s6p1: "plante", s6p2: "plante", s6p3: "plante", s7p1: "salon", s7p2: "salon", s7p3: "photos",
  s8p1: "salon", s8p2: "salon", s8p3: "salon", s9p1: "table", s9p2: "table", s9p3: "table",
  s10p1: "table", s10p2: "jour", s10p3: "jour", s10p4: "jour", s11p1: "jour", s12p1: "jour",
};
/** Miniatures posées exprès, hors du film. */
export const MINI1 = 201, MINI2 = 202;
export const planDe = (d: Donnees, T: number): Plan => (T >= 200 ? (T < 201.9 ? "s1p2" : "s5p4") : H.seg(d, T));

// ------------------------------------------------------------------ Événements (s)
const calcul = (d: Donnees) => {
  const c = (p: Plan) => H.bornes(d, p)[0], fc = (p: Plan) => H.bornes(d, p)[1];
  const eteint = f(d, 9, 1) - 0.06, jour = eteint + 0.9;
  return {
    c, fc,
    /** elle se rattrape */ rattrape: 0.36,
    /** la fiche cogne contre « COMPLET » */ complet: c("s1p3") + 0.5,
    /** le monsieur bâille : 21 % → 12 % */ baille: c("s2p2") + 0.12, voit: t(d, 1, 14) - 0.1,
    /** tout l'monde se retourne */ rouge: c("s2p4") + 0.06,
    /** le doigt sur l'épaule ; la file penche ; elle se retient */ touche: c("s3p3") + 0.42, penche: c("s3p3") + 0.5, retient: c("s3p3") + 1.55,
    tiroir: c("s4p2") + 0.1, enfonce: t(d, 3, 5) - 0.02, saute: t(d, 3, 9) - 0.02, jamais: t(d, 3, 11) - 0.06,
    ouvre: c("s5p1") + 0.42, coucou: c("s5p2") + 0.5, claque: t(d, 4, 6) - 0.05,
    /** la jauge tombe : 3 → 2 */ baisse: t(d, 5, 0) + 0.42, tire: c("s6p2") + 0.16, voit6: t(d, 5, 5) - 0.1, debranche: t(d, 5, 13) + 0.05,
    tata: c("s7p1"), vrille: t(d, 6, 3) - 0.12, eblouit: c("s7p2") + 0.1,
    /** la couleur s'en va, des pieds à la tête */ gris: t(d, 7, 2) - 0.1, gateau: c("s8p2") + 0.1, manteau1: c("s8p2") + 1.35, tete1: t(d, 7, 10) - 0.75, manteau2: t(d, 7, 11) - 0.05, chapeau: t(d, 7, 13) + 0.2,
    un: t(d, 8, 0) - 0.02, minuit: t(d, 8, 7), n5: t(d, 8, 8), n4: t(d, 8, 10), n3: t(d, 8, 12), n2: t(d, 8, 14), n1: t(d, 9, 0),
    /** tout ralentit */ ralenti: t(d, 8, 12) - 0.1, /** écran noir */ eteint, /** la lumière du jour */ jour, bip1: eteint + 0.14, bip2: eteint + 0.56,
    reveil: c("s10p2") + 0.02, cherche: c("s10p3"), papi: c("s10p4"), retombe: t(d, 9, 21) - 0.1, fini: c("s11p1") + 0.12, danse: t(d, 10, 6) - 0.12, compte: t(d, 11, 5) - 0.15, hoche: t(d, 11, 8) + 0.1, fin: d.fin,
  };
};
const memo = new WeakMap<Donnees, ReturnType<typeof calcul>>();
export const E = (d: Donnees): ReturnType<typeof calcul> => { let e = memo.get(d); if (!e) memo.set(d, (e = calcul(d))); return e; };
/** Le « … » après « Bonne ann » : la fin du plan s10p1 est coupée en trois (elle s'éteint ; l'écran noir ; le jour se lève). */
export const phase10 = (d: Donnees, T: number): 0 | 1 | 2 => { const e = E(d); return T < e.eteint ? 0 : T < e.jour ? 1 : 2; };
export const lieuDe = (d: Donnees, T: number): Lieu => { const p = planDe(d, T); return p === "s10p1" ? (["table", "noir", "jour"] as const)[phase10(d, T)] : LIEU[p]; };

/** Le temps de la fête : il ralentit jusqu'à presque s'arrêter pendant le décompte (confettis suspendus). */
export function fete(d: Donnees, T: number): number {
  const e = E(d); if (T <= e.ralenti || T >= 200) return T;
  const u = T - e.ralenti, a = 0.55; // vitesse 1 → 0,06 en 0,55 s
  return e.ralenti + (u < a ? u - (0.94 * u * u) / (2 * a) : a - 0.47 * a + 0.06 * (u - a));
}

// ------------------------------------------------------------------ Pourcentages
export function pctJade(d: Donnees, T: number): number {
  const e = E(d); if (T >= 200) return 3;
  if (T < e.baisse) return 3; if (T < e.un) return 2; if (T < e.n1 + 0.1) return 1; if (T < e.jour) return 0;
  if (T < e.jour + 0.7) return 99; if (T < e.danse + 0.25) return 100;
  if (T < e.c("s12p1")) return Math.max(91, 100 - Math.floor((T - e.danse - 0.25) / 0.17)); return 88;
}
/** Jauge continue (0..1) : elle glisse vers la nouvelle valeur. */
export function jaugeJade(d: Donnees, T: number): number {
  const e = E(d), b = (n: number) => 0.05 + 0.045 * n; if (T >= 200) return b(3);
  if (T < e.un) return mel(b(3), b(2), k01(T, e.baisse - 0.35, e.baisse + 0.1)); if (T < e.jour) return mel(b(1), 0, k01(T, e.eteint - 0.55, e.eteint - 0.12));
  return pctJade(d, T) / 100;
}
export const pctLina = (d: Donnees, T: number): number => { const e = E(d); return T < e.c("s6p1") ? 41 : T > e.debranche ? 60 : Math.round(mel(41, 60, borne((T - e.c("s6p1")) / (e.debranche - e.c("s6p1"))))); };
export const pctBaille = (d: Donnees, T: number): number => { const e = E(d); return Math.round(mel(21, 12, k01(T, e.baille + 0.15, e.baille + 1.0))); };

// ------------------------------------------------------------------ Places
export const EJ = 0.86, EL = 0.87, ES = 1.0, EP = 0.96, ET = 0.98;
/** Salon : la piste, le mur du fond et l'horloge. */
export const FOND = -9.2, PLAFOND = 8.4, HORLOGE: V3 = [-2.25, 5.55, FOND + 0.3];
export const JADE1: V3 = [0, 0, 0.9], JADE1C: V3 = [-0.82, 0, 0.55], SAPIN: V3 = [0.98, 0, -0.5];
/** Rue */
export const J_RUE = (d: Donnees): Trajet => trajet([[0.05, -4.3], [0.62, -0.1]], E(d).c("s2p1") - 0.6, 1.36, { ryFin: -0.35 });
export const MONSIEUR: V3 = [-1.12, 0, 0.3];
/** Café : le comptoir à droite (le serveur derrière), LA prise sur une borne, à gauche au premier plan, la file qui s'éloigne derrière. */
export const H_COMPTOIR = 1.3, COMPTOIR: V3 = [2.35, 0, 0.0], SERVEUR: V3 = [1.62, 0, -0.95], PILIER: V3 = [-1.22, 0, 2.2];
export const JADE3: V3 = [0.22, 0, 0.36], JADE3C: V3 = [0.46, 0, 0.66];
export const FILE: V3[] = [0, 1, 2, 3, 4, 5, 6].map((i): V3 => [-1.42 + 0.5 * i, 0, 0.75 - 1.25 * i]);
/** Porte de Papi */
export const PORTE: V3 = [-0.35, 0, -0.6];
export const J_PORTE = (d: Donnees): Trajet => trajet([[2.3, 0.75], [0.92, 0.44]], E(d).c("s5p1") - 0.75, 1.9, { ryFin: -0.95 });
/** Chambre de Papi */
export const FAUTEUIL: V3 = [0.74, 0, -0.75], RF = -0.12, H_FAUT = 0.46, JADE5: V3 = [-1.06, 0, 0.1], LAMPE5: V3 = [2.2, 0, -0.95];
/** Salon côté plante */
export const JADE6: V3 = [-0.92, 0, 0.55], LINA6: V3 = [1.2, 0, -0.72], LINA6B: V3 = [0.42, 0, -0.55], POT: V3 = [1.2, 0, 0.22];
/** Tata */
export const J_TATA = (d: Donnees): Trajet => trajet([[3.6, -1.5], [0.8, 0.35]], E(d).tata - 0.55, 2.5, { ryFin: -0.25 });
export const JADE7: V3 = [-1.0, 0, 0.45], TATA7: V3 = [0.5, 0, 0.25], JADE7B: V3 = [-1.45, 0, -0.35];
/** Économie d'énergie */
export const JADE8: V3 = [-0.12, 0, 0.75];
export const J_LINA8 = (d: Donnees): Trajet => trajet([[3.3, -0.5], [1.3, 0.42]], E(d).c("s8p2") - 0.5, 2.6, { ryFin: -0.8 });
/** Décompte */
export const TABLE9: V3 = [-0.98, 0, 1.15], H_TABLE9 = 1.0, JADE9: V3 = [0.02, 0, 0.72], TATA9: V3 = [1.35, 0.62, -0.75];
/** Lendemain */
export const CANAPE: V3 = [0.55, 0, -0.75], H_CAN = 0.42, JADE10: V3 = [0.55, 0, -0.33], PAPI10: V3 = [-1.15, 0, 0.7], PAPI11: V3 = [-0.68, 0, 1.05], JADE12: V3 = [0.32, 0, 1.6];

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
    if (!w.muet && !/^[^\p{L}\d]+$/u.test(w.texte)) m.push({ s, k, qui: r?.perso ?? "jade" });
  }
  memoQ.set(d, m); return m;
}
/** Bouche (0, 1 ou 2) de `qui`, sur ses mots à lui seulement. */
export function parle(d: Donnees, T: number, qui: "jade" | "pote" | "serveur" | "papi" | "tata"): 0 | 1 | 2 { for (const w of motsDe(d)) if (w.qui === qui && T >= t(d, w.s, w.k) && T <= f(d, w.s, w.k)) return dit(d, T, w.s, w.k, w.k); return 0; }

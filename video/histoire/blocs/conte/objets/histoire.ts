/**
 * « Dans ma ville, les objets parlent… et les miens, ils ont la rage » (humour-objets) — le TEMPS : découpage calé sur les mots, événements nommés, places.
 * PUR (aucun DOM). Indices des mots : `npx tsx scripts/mots.ts humour-objets`.
 */
import { f, horloge, t, type Donnees } from "../atelier/temps";
import { PI, alea, borne, fen, k01, lisse, mel, type V3 } from "../fleurs/poses";
import { parcouru, trajet, type Trajet } from "../physique/mouvement";
export { PI, alea, borne, f, fen, k01, lisse, mel, t };
import { dit } from "../atelier/temps";
export { N, type Donnees } from "../atelier/temps";
export { dit };
export type { V3 };

export const DECOUPE = [
  ["s1p1", 0, 0], ["s1p2", 0, 3],
  ["s2p1", 1, 0], ["s2p2", 1, 6], ["s2p3", 1, 10],
  ["s3p1", 2, 0], ["s3p2", 2, 7], ["s3p3", 2, 11],
  ["s4p1", 3, 0], ["s4p2", 3, 6], ["s4p3", 3, 10],
  ["s5p1", 4, 0], ["s5p2", 4, 6], ["s5p3", 4, 14], ["s5p4", 4, 17],
  ["s6p1", 5, 0], ["s6p2", 5, 2],
  ["s7p1", 6, 0], ["s7p2", 6, 4],
  ["s8p1", 7, 0], ["s8p2", 7, 3], ["s8p3", 7, 10], ["s8p4", 7, 12],
  ["s9p1", 8, 0], ["s9p2", 8, 8],
  ["s10p1", 9, 0], ["s10p2", 9, 4], ["s10p3", 9, 6], ["s10p4", 9, 8],
  ["s11p1", 10, 0], ["s11p2", 10, 4], ["s11p3", 10, 6],
  ["s12p1", 11, 0], ["s12p2", 11, 5],
  ["s13p1", 12, 0],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export const H = horloge(DECOUPE);
export type Plan = (typeof DECOUPE)[number][0];
/** cuisine (3 h du matin) ; bac = la même vue de l'INTÉRIEUR du frigo ; rue (matin) ; couloir (matin) ; palier = le couloir, le soir ; salon (jour) ; bain ; concert ; chambre ; reunion (salon, soir) ; seuil = le salon vu du fond, vers la porte ; deluge = le salon inondé */
export type Lieu = "cuisine" | "bac" | "rue" | "couloir" | "palier" | "salon" | "bain" | "concert" | "chambre" | "reunion" | "seuil" | "deluge";
const LIEU: Record<Plan, Lieu> = {
  s1p1: "cuisine", s1p2: "cuisine", s2p1: "cuisine", s2p2: "cuisine", s2p3: "bac", s3p1: "rue", s3p2: "rue", s3p3: "couloir", s4p1: "salon", s4p2: "salon", s4p3: "salon",
  s5p1: "bain", s5p2: "bain", s5p3: "bain", s5p4: "bain", s6p1: "concert", s6p2: "bain", s7p1: "chambre", s7p2: "chambre", s8p1: "palier", s8p2: "reunion", s8p3: "seuil", s8p4: "reunion",
  s9p1: "reunion", s9p2: "reunion", s10p1: "reunion", s10p2: "reunion", s10p3: "reunion", s10p4: "reunion", s11p1: "reunion", s11p2: "reunion", s11p3: "deluge", s12p1: "deluge", s12p2: "deluge", s13p1: "deluge",
};
export const lieuDe = (d: Donnees, T: number): Lieu => LIEU[H.seg(d, T)];

// ------------------------------------------------------------------ Événements (s)
const calcul = (d: Donnees) => {
  const c = (p: Plan) => H.bornes(d, p)[0], fc = (p: Plan) => H.bornes(d, p)[1];
  return {
    c, fc,
    /** la cuillère tombe de la bouche ; le sixième bâton à la craie */ lache: 0.42, baton: t(d, 0, 5) - 0.06,
    /** la cuillère, ramassée ; le frigo ouvre grand sa porte */ ouvre: c("s2p2") + 0.12, /** le citron se tourne */ tourne: t(d, 1, 13) - 0.04,
    /** dans la rue, les objets se penchent l'un vers l'autre */ cancan: c("s3p2") + 0.1,
    /** le ressort jaillit ; elle se lève ; le canapé reprend sa forme */ ressort: t(d, 3, 8) - 0.05, leve: c("s4p3") + 0.08, pouf: c("s4p3") + 0.72,
    /** la chaussette s'étire ; la machine avale ; la capuche tombe */ crie1: t(d, 4, 6), crie2: t(d, 4, 10), etire: t(d, 4, 12) - 0.12, slurp: t(d, 4, 16) + 0.55, capuche: c("s5p4") + 0.06,
    noir: t(d, 5, 3),
    /** le réveil sonne ; la main s'abat */ sonne: c("s7p1") + 0.02, tape: t(d, 6, 2) - 0.04, soupir: t(d, 6, 4) - 0.1,
    /** la porte du salon s'ouvre ; la lampe s'allume ; « sur moi » ; elle s'assoit… et se fige */ entre: c("s8p2") - 0.3, lampe: t(d, 7, 6) - 0.05, moi: t(d, 7, 10) - 0.02, assied: c("s8p4") + 0.42, fige: t(d, 7, 13) - 0.06, saute: t(d, 7, 15) + 0.3,
    /** plus personne ne la regarde */ pieds: t(d, 8, 11) + 0.1,
    /** le mot MERCI, trois fois */ m1: t(d, 9, 4), m2: t(d, 9, 6), m3: t(d, 9, 8), micro: t(d, 9, 11) - 0.1,
    /** la goutte sur le nez ; il renifle ; ÇA LÂCHE ; tout le salon flotte */ goutte: c("s11p1") + 0.18, pleure: t(d, 10, 1), nie: t(d, 10, 4), craque: t(d, 10, 7) + 0.16,
    renifle: c("s12p1") + 0.1, tend: t(d, 11, 1) - 0.12, cuillere: t(d, 11, 4) - 0.1, pardon: t(d, 11, 5) - 0.05,
    regard: c("s13p1") + 0.15, ferme: t(d, 12, 5) + 0.1, fin: d.fin,
  };
};
const memo = new WeakMap<Donnees, ReturnType<typeof calcul>>();
export const E = (d: Donnees): ReturnType<typeof calcul> => { let e = memo.get(d); if (!e) memo.set(d, (e = calcul(d))); return e; };

/** Ouverture d'une bouche d'objet, 0..1, calée sur les mots de la scène `s` (de `k0` à `k1`) : elle s'ouvre et se ferme à chaque syllabe, fermée entre les mots. */
export function cause(d: Donnees, T: number, s: number, k0: number, k1: number): number {
  for (let k = k0; k <= k1; k++) {
    const a = t(d, s, k), b = f(d, s, k); if (T < a - 0.02 || T > b + 0.03 || b - a < 0.05) continue;
    
    const n = Math.max(1, Math.round((b - a) * 5.2)), u = borne((T - a) / (b - a)) * n, i = Math.min(n - 1, Math.floor(u));
    return Math.sin(PI * (u - i)) ** 0.6 * (0.7 + 0.3 * alea(k * 7 + i * 3 + s));
  }
  return 0;
}

// ------------------------------------------------------------------ Places
export const EN = 0.82;
/** Cuisine : le mur du fond est en z = −2,6 ; le frigo a quitté sa niche et se penche. */
export const FRIGO1: V3 = [-0.72, 0, -0.75], RF1 = 0.35;
/** Rue et couloir : elle marche vers nous. */
export const J_RUE = (d: Donnees): Trajet => trajet([[0.05, -5.8], [0.0, -0.5]], E(d).c("s3p1") - 0.6, 1.3, { ryFin: 0 });
export const J_COULOIR = (d: Donnees): Trajet => trajet([[-0.62, -5.5], [-0.5, -0.6]], E(d).c("s3p3") - 0.5, 1.7, { ryFin: 0 });
/** Salon de jour. */
export const CANAPE1: V3 = [0, 0, -0.9], HS = 0.5;
/** Salle de bains : la machine au fond, le panier à linge (la chaussette), le tabouret (Nour). */
export const MACHINE: V3 = [0.25, 0, -1.75], PANIER: V3 = [-0.92, 0, 0.25], H_PANIER = 0.98, TABOURET: V3 = [0.82, 0, 0.35], RN5 = -0.4;
/** Chambre : le lit file vers nous, tête au mur ; la table de nuit à droite. */
export const LIT: V3 = [-0.55, 0, -0.5], NUIT: V3 = [1.12, 0, -1.55], H_NUIT = 0.86;
/** Réunion : canapé au fond à gauche (les petits perchés sur son dossier), frigo à droite, une chaise au milieu. */
export const CANAPE2: V3 = [-1.18, 0, -1.55], RC2 = 0.26, EC2 = 0.82, FRIGO2: V3 = [1.42, 0, -0.75], RF2 = -0.62, LAMPE: V3 = [0.16, 0, -2.35], CHAISE: V3 = [-0.02, 0, 1.2], RN9 = 0.34;
export const PORTE_Z = 5.6;
/** Niveau de l'eau dans le salon. */
export const eau = (d: Donnees, T: number): number => 0.36 * k01(T, E(d).craque + 0.25, E(d).craque + 1.5);

/** Pas réels d'un trajet humain (un son par appui). */
export function pas(j: Trajet, ech = 1): number[] {
  const n = 0.62 * ech * borne(0.72 + 0.13 * j.v, 0.7, 1.55), r: number[] = [];
  let s = n * 0.7;
  for (let T = j.t0; T <= j.t1; T += 1 / 60) if (parcouru(j, T) >= s) { r.push(T); s += n; }
  return r;
}

// ------------------------------------------------------------------ Qui parle, mot par mot
type MotDe = { s: number; k: number; qui: string; muet: boolean };
const memoQ = new WeakMap<Donnees, MotDe[]>();
function motsDe(d: Donnees): MotDe[] {
  let m = memoQ.get(d); if (m) return m; m = [];
  const n: number[] = []; for (const w of d.mots as ReadonlyArray<{ scene: number; texte: string; muet?: boolean }>) { const s = w.scene, k = (n[s] = (n[s] ?? -1) + 1), q = (t(d, s, k) + f(d, s, k)) / 2, r = d.rep.find((x) => x.scene === s && q >= x.debut - 0.03 && q <= x.fin + 0.05); m.push({ s, k, qui: r?.perso ?? "nour", muet: !!w.muet || /^[^\p{L}\d]+$/u.test(w.texte) }); }
  memoQ.set(d, m); return m;
}
/** Ouverture de la bouche d'un OBJET (0..1), sur ses mots à lui seulement. */
export function bouche(d: Donnees, T: number, qui: string): number { for (const w of motsDe(d)) if (w.qui === qui && !w.muet && T > t(d, w.s, w.k) - 0.03 && T < f(d, w.s, w.k) + 0.04) return cause(d, T, w.s, w.k, w.k); return 0; }
/** Bouche de Nour (0, 1 ou 2), sur ses mots. */
export function parleN(d: Donnees, T: number): 0 | 1 | 2 { for (const w of motsDe(d)) if (w.qui === "nour" && !w.muet && T >= t(d, w.s, w.k) && T <= f(d, w.s, w.k)) return dit(d, T, w.s, w.k, w.k); return 0; }
/** `qui` a la parole (réplique en cours, silences compris). */
export const aLaParole = (d: Donnees, T: number, qui: string): boolean => d.rep.some((r) => r.perso === qui && T >= r.debut && T <= r.fin);

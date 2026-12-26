/**
 * « Dans cette salle d'arcade, une partie coûte un souvenir » (arcade-souvenir) — le TEMPS : découpage calé sur les mots, événements nommés, places, trajets.
 * PUR (aucun DOM). Indices des mots : `npx tsx scripts/mots.ts arcade-souvenir`.
 */
import { dit, f, horloge, t, type Donnees } from "../atelier/temps";
import { PI, alea, borne, fen, k01, lisse, mel, pt, tr, type M4, type V3 } from "../fleurs/poses";
import { parcouru, trajet, type Trajet } from "../physique/mouvement";
export { PI, alea, borne, dit, f, fen, k01, lisse, mel, pt, t, tr };
export { N, type Donnees } from "../atelier/temps";
export type { M4, V3 };

export const DECOUPE = [
  ["gomme", 0, 0], ["mache", 0, 3], ["cherche", 0, 5],
  ["escalier", 1, 0], ["non", 1, 9], ["trois", 1, 14],
  ["petits", 2, 0], ["mardi", 2, 6], ["maths", 2, 8], ["brocoli", 2, 12], ["debarras", 2, 16],
  ["joue", 3, 0], ["score", 3, 4], ["demande", 3, 9],
  ["doigt", 4, 0], ["oui", 4, 2],
  ["battu", 5, 0], ["lumieres", 5, 3], ["crie", 5, 7], ["inconnu", 5, 18],
  ["pasri", 6, 0], ["regarde", 6, 6], ["pixels", 6, 8], ["compris", 6, 15],
  ["bouge", 7, 0], ["assis", 7, 5], ["h1", 7, 13], ["h2", 7, 16], ["h3", 7, 18], ["h4", 7, 20],
  ["tousse", 8, 0], ["effet", 8, 3], ["poitrine", 8, 11], ["nael", 8, 19],
  ["retourne", 9, 0], ["connait", 9, 7],
  ["paye", 10, 0], ["sien", 10, 5], ["pansements", 10, 10],
  ["tend", 11, 0], ["cabanes", 11, 9],
  ["jardin", 12, 0],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export const H = horloge(DECOUPE);
export type Plan = (typeof DECOUPE)[number][0];
/** Scènes à part pour les deux miniatures : instants au-delà de la vidéo. */
export const MINI1 = 200, MINI2 = 210;
export type PlanM = Plan | "mini1" | "mini2";
export const planDe = (d: Donnees, T: number): PlanM => (T >= MINI2 ? "mini2" : T >= MINI1 ? "mini1" : H.seg(d, T));
/** salle = le sous-sol, la grosse borne rouge à gauche ; escalier = on descend ; rangee = trois bornes l'une derrière l'autre ; jardin = la cabane, le soir. */
export type Lieu = "salle" | "escalier" | "rangee" | "jardin";
export const lieuDe = (d: Donnees, T: number): Lieu => { const p = planDe(d, T); return p === "escalier" ? "escalier" : p === "trois" ? "rangee" : p === "jardin" ? "jardin" : "salle"; };

// ------------------------------------------------------------------ Places (u)
/** tailles : Côme, Naël, les petits qu'ils ont été */
export const EC = 0.84, EN = 0.86, EP = 0.6;
/** La salle : murs, plafond en miroir. */
export const MUR = { x0: -6.4, x1: 6.8, z0: -6.4, z1: 12.4 }, PLAF = 5.5;
/** La borne : pied, orientation, bouche, œil (repère de la borne : +z = sa face). */
export const S: V3 = [-1.3, 0, -0.9], RYS = 0.45, BOUCHE: V3 = [0, 1.62, 0.93], OEIL: V3 = [0, 2.84, 0.84];
/** Le pupitre, relié à la borne par un tube : hauteur du plateau ; le joueur est derrière, face à la borne et presque face à nous. */
export const K: V3 = [0.15, 0, 0.25], RYJ = -1.0, RYK = RYJ + PI, H_PUP = 1.12, JOUEUR: V3 = [K[0] + 0.64 * Math.sin(1.0), 0, K[2] - 0.64 * Math.cos(1.0)];
/** Sur le pupitre (repère du pupitre : +x = la droite du joueur) : la vitre où l'on pose la main, OUI, NON, le manche. */
export const VITRE_L: V3 = [0.4, H_PUP + 0.07, 0.02], OUI_L: V3 = [0.06, H_PUP + 0.1, 0.03], NON_L: V3 = [-0.2, H_PUP + 0.1, 0.03], MANCHE_L: V3 = [-0.45, H_PUP + 0.3, 0.02];
const MS = tr(null, S, [0, RYS, 0]), MK = tr(null, K, [0, RYK, 0]);
/** Point de la borne (au repos), du pupitre, dans le monde. */
export const surBorne = (p: V3): V3 => pt(MS, p), surPupitre = (p: V3): V3 => pt(MK, p);
export const VITRE = surPupitre(VITRE_L), OUI = surPupitre(OUI_L), MANCHE = surPupitre(MANCHE_L), FENTE = surBorne([0, BOUCHE[1], BOUCHE[2] + 0.1]);
/** Image 0 : la main de Côme, d'où la boule s'étire. */
export const MAIN0_: V3 = [0.56, 1.5, 0.55];
/** Le tabouret de Naël devant la vitre ; la place de Côme quand il attend. */
export const TAB: V3 = JOUEUR, H_TAB = 0.48, ATTENTE: V3 = [1.92, 0, 0.9];
/** La borne d'à côté, où joue Naël : ses pieds, son orientation (face à nous), sa machine sur pied, basse : on voit son visage par-dessus. */
export const N_JEU: V3 = [1.98, 0, -1.7], RYN = -0.2, CAB_N: V3 = [N_JEU[0] + 0.66 * Math.sin(RYN), 0, N_JEU[2] + 0.66 * Math.cos(RYN)];
/** L'horloge au mur : elle tourne pendant « une heure ». */
export const HORLOGE: V3 = [1.95, 3.75, MUR.z0 + 0.2];
/** L'escalier : dix marches. */
export const ESC = { n: 11, h: 0.3, p: 0.46, z: -0.9 };
export const solEsc = (x: number, z: number): number => (Math.abs(x) > 1.6 || z > ESC.z ? 0 : Math.min(ESC.n, Math.ceil((ESC.z - z) / ESC.p)) * ESC.h);
/** La rangée : trois bornes l'une derrière l'autre, un joueur à droite de chacune. */
export const E_RANG = 0.74, RANG = [0, 1, 2].map((k) => { const x = -0.55 + 0.78 * k, z = 1.3 - 2.5 * k, m: V3 = [x, 0, z]; return { b: [x - 1.15, 0, z - 0.85] as V3, k: m, j: [x + JOUEUR[0] - K[0], 0, z + JOUEUR[2] - K[2]] as V3, vitre: pt(tr(null, m, [0, RYK, 0]), VITRE_L), fente: pt(tr(null, [x - 1.15, 0, z - 0.85], [0, RYS, 0], E_RANG), [0, BOUCHE[1], BOUCHE[2] + 0.1]) }; });
/** Le jardin : la cabane derrière eux, la planche de travers devant eux, entre deux poteaux. */
export const J_COME: V3 = [-0.84, 0, 0.3], J_NAEL: V3 = [0.9, 0, 0.26], PLANCHE: V3 = [0.03, 1.1, 1.02];

// ------------------------------------------------------------------ Événements (s)
const calcul = (d: Donnees) => {
  const c = (p: Plan) => H.bornes(d, p)[0], fc = (p: Plan) => H.bornes(d, p)[1];
  /** instant à la fraction k du plan */
  const a = (p: Plan, k: number) => mel(c(p), fc(p), k);
  return {
    c, fc, a, fin: d.fin,
    /** 0 : la boule s'étire dès l'image 0, claque, disparaît ; la borne mâche ; il cherche */ clac: a("gomme", 0.6), avale0: a("gomme", 0.86), gratte: c("cherche") + 0.32, hausse: t(d, 0, 8) - 0.05,
    /** 1 : il descend ; la borne fait non ; trois mains, trois lumières */ nonA: c("non") + 0.12, nonB: fc("non") - 0.35, mains: [t(d, 1, 15) - 0.06, t(d, 1, 17) - 0.1, t(d, 1, 17) + 0.16] as number[], lumieres: [t(d, 1, 19) + 0.02, t(d, 1, 20) + 0.04, t(d, 1, 22) - 0.04] as number[],
    /** 2 : la première petite ; mardi, maths, brocoli ; au revoir */ donne1: t(d, 2, 1) + 0.02, avale1: t(d, 2, 4) + 0.02, jette: [t(d, 2, 7) + 0.36, t(d, 2, 11) + 0.18, t(d, 2, 15) + 0.34] as number[], gobe: c("debarras") + 0.22, rote: fc("debarras") - 0.42,
    /** 3 : il joue ; le score grimpe ; tout s'arrête, elle demande */ fige3: c("demande") + 0.08, penche: t(d, 3, 10), demande: t(d, 3, 14) - 0.08,
    /** 4 : le doigt hésite, appuie ; la grosse boule */ appuie: a("doigt", 0.72), sort: c("oui") - 0.06, haut: a("oui", 0.52), gobe2: fc("oui") - 0.1,
    /** 5 */ battu: c("battu") + 0.05, saut: t(d, 5, 1) - 0.18, vague: c("lumieres"), entre: c("crie") - 0.25, epaule: t(d, 5, 13) + 0.05, crie: t(d, 5, 14) + 0.02, crieF: f(d, 5, 17), tourne5: t(d, 5, 16) - 0.02, silence: t(d, 5, 18) - 0.05,
    /** 6 */ tombe: c("pasri") + 0.42, regard: t(d, 6, 4) + 0.02, pixels: c("pixels") - 0.6, pixelsF: fc("pixels") - 0.1, versCome: t(d, 6, 16) - 0.05, comprend: t(d, 6, 17) + 0.05,
    /** 7 */ main7: c("bouge") + 0.1, reste: t(d, 7, 3) - 0.05, assis: t(d, 7, 6) - 0.05, assisF: t(d, 7, 7) + 0.32, manche: t(d, 7, 8) - 0.28, manche2: t(d, 7, 9) + 0.12, pose: t(d, 7, 10) + 0.05, sort7: t(d, 7, 12) - 0.02,
    /** 8 */ cale: c("tousse") + 0.04, toux: [c("tousse") + 0.32, c("tousse") + 0.6, fc("tousse") - 0.12] as number[], jaillit: fc("tousse") - 0.02, entrent: c("poitrine") + 0.05, entrentF: fc("poitrine") - 0.12, crie8: t(d, 8, 19) - 0.04, crie8F: f(d, 8, 19),
    /** 9 */ seTourne: t(d, 9, 1) - 0.08, debout9: t(d, 9, 2) + 0.05, sourit: t(d, 9, 5) - 0.08, eteint: t(d, 9, 6) + 0.1, dit9: t(d, 9, 7), silence9: t(d, 9, 7) - 0.05,
    /** 10 */ paye: t(d, 10, 1) + 0.1, voit: t(d, 10, 6) - 0.1, sien: t(d, 10, 9) - 0.1,
    /** 11 */ essuie: c("tend") + 0.08, tend: t(d, 11, 2) - 0.05, salut: t(d, 11, 5), prend: a("tend", 0.86), chute: t(d, 11, 9), dit11: f(d, 11, 11), roule: c("cabanes") + 0.12, allume: t(d, 11, 11) - 0.05,
    /** 12 */ tombe12: t(d, 12, 6) - 0.05, rit12: t(d, 12, 6) + 0.3,
  };
};
export type Evts = ReturnType<typeof calcul>;
const memo = new WeakMap<Donnees, Evts>();
export function E(d: Donnees): Evts { let e = memo.get(d); if (!e) memo.set(d, (e = calcul(d))); return e; }

/** Sommet des trois plans où une boule part de la main de Naël pendant « une heure » (+ « assis ») : instants de départ et d'arrivée dans la fente. */
export const HEURES = ["h1", "h2", "h3", "h4"] as const;
export const departs = (d: Donnees): Array<[number, number]> => { const e = E(d); return [[e.sort7, e.fc("assis") - 0.03], ...HEURES.map((p) => [e.a(p, 0.12), e.a(p, p === "h4" ? 0.6 : 0.9)] as [number, number])]; };
/** Le score affiché pendant la partie : il grimpe sans s'arrêter, et s'arrête juste sous le record. */
export const RECORD = 9900;
export const score = (d: Donnees, T: number): number => { const e = E(d), k = borne((T - e.c("joue")) / (e.fige3 - e.c("joue"))); return Math.floor(mel(6120, 9874, 1 - (1 - k) ** 1.7) / 6) * 6 - (k >= 1 ? 0 : 0); };

// ------------------------------------------------------------------ Trajets
const memoT = new WeakMap<Donnees, ReturnType<typeof trajets0>>();
const trajets0 = (d: Donnees) => {
  const e = E(d), haut = ESC.z - ESC.p * 7.6;
  return {
    /** il descend l'escalier vers nous */ descend: trajet([[0.1, haut], [0.05, 1.5]], e.c("escalier") - 0.55, 2.0, { ryFin: -0.35, arrivee: e.fc("escalier") + 0.2 }),
    /** Naël accourt, droit sur l'épaule de Côme */ accourt: trajet([[2.95, -1.95], [3.45, -0.8], [2.68, 0.3]], e.entre, 3.3, { ryFin: -0.5, arrivee: e.epaule - 0.18 }),
    /** Côme court vers Naël */ court: trajet([[2.75, -0.55], [1.88, 0.72]], e.c("nael") - 0.2, 2.4, { ry0: -0.5, ryFin: -0.55 }),
  };
};
export const trajets = (d: Donnees) => { let q = memoT.get(d); if (!q) memoT.set(d, (q = trajets0(d))); return q; };
/** Pas réels d'un trajet humain (un son par appui). */
export function pas(j: Trajet, ech = 1): number[] {
  const n = 0.62 * ech * borne(0.72 + 0.13 * j.v, 0.7, 1.55), r: number[] = []; let s = n * 0.7;
  for (let T = j.t0; T <= j.t1; T += 1 / 60) if (parcouru(j, T) >= s) { r.push(T); s += n; }
  return r;
}
/** Bouche : seulement quand il dit VRAIMENT sa réplique à l'image (le reste du temps, Côme est une voix off). */
export function parle(d: Donnees, T: number, qui: "come" | "nael"): 0 | 1 | 2 {
  if (qui === "nael") return dit(d, T, 7, 0, 4) || dit(d, T, 9, 7, 9);
  return dit(d, T, 5, 18, 20) || dit(d, T, 8, 19, 19) || dit(d, T, 11, 5, 11) || dit(d, T, 12, 0, 6);
}

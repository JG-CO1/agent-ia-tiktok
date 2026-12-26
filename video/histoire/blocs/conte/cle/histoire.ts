/**
 * « Règle n°38 » (regle-cle) — le TEMPS : découpage calé sur les mots, lieux, événements nommés, trajets d'Elio et de la porte. PUR.
 * Indices des mots : `npx tsx scripts/mots.ts regle-cle`. Aucune seconde en dur : tout part d'un mot ou d'une borne de plan.
 */
import { dit, f, horloge, t, type Donnees } from "../atelier/temps";
import { PI, alea, borne, fen, k01, lisse, mel, sursaut, type V3 } from "../fleurs/poses";
import { parcouru, trajet, type P2, type Trajet } from "../physique/mouvement";
export { PI, alea, borne, dit, f, fen, k01, lisse, mel, parcouru, sursaut, t, trajet };
export { N, type Donnees } from "../atelier/temps";
export type { P2, Trajet, V3 };

export const DECOUPE = [
  ["traverse", 0, 0], ["pieds", 0, 3],
  ["panneau", 1, 0], ["monsieur", 1, 7], ["portail", 1, 13],
  ["prof", 2, 0], ["arret", 2, 8],
  ["lance", 3, 0], ["demenage", 3, 9], ["colere", 3, 13],
  ["seuil", 4, 0], ["serrure", 4, 5], ["ecole", 4, 9], ["feu", 4, 14], ["cantine", 4, 20], ["ascenseur", 4, 28],
  ["nuit", 5, 0], ["coups", 5, 3],
  ["ouvre", 6, 0], ["chambre", 6, 2], ["fusees", 6, 6], ["petit", 6, 11], ["noir", 6, 15],
  ["maison", 7, 0], ["bruit", 7, 4],
  ["ecoute", 8, 0], ["coeur", 8, 2],
  ["radiateur", 9, 0], ["dire", 9, 3], ["bonnenuit", 9, 10],
  ["donne", 10, 0], ["effet", 10, 6],
  ["soir", 11, 3], ["assis", 11, 10], ["chute", 11, 14],
  ["abonne", 12, 0], ["demain", 12, 6], ["question", 12, 9],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export const H = horloge(DECOUPE);
export type Plan = (typeof DECOUPE)[number][0];
/** rue / ruenuit = la même rue ; double = le salon neuf (z > 0) et l'ancienne chambre (z < 0), collés par la porte ; neuve = la nouvelle chambre. */
export type Lieu = "rue" | "ruenuit" | "canal" | "couloir" | "cantine" | "cabine" | "double" | "neuve" | "ville";
const LIEU: Record<Plan, Lieu> = {
  traverse: "rue", pieds: "rue", panneau: "rue", monsieur: "rue", portail: "rue", prof: "rue", arret: "rue", lance: "canal", demenage: "canal", colere: "canal",
  seuil: "rue", serrure: "rue", ecole: "couloir", feu: "rue", cantine: "cantine", ascenseur: "cabine", nuit: "double", coups: "double", ouvre: "double", chambre: "double", fusees: "double",
  petit: "double", noir: "double", maison: "double", bruit: "double", ecoute: "double", coeur: "double", radiateur: "double", dire: "double", bonnenuit: "double", donne: "double",
  effet: "ruenuit", soir: "neuve", assis: "neuve", chute: "neuve", abonne: "rue", demain: "rue", question: "ville",
};
/** Miniatures : deux scènes posées hors du film (T ≥ 200) ; 201 = Elio et la porte en pleine rue ; 202 = la porte entrouverte, la nuit. */
export const MINI = 200;
export const planDe = (d: Donnees, T: number): Plan | "mini1" | "mini2" => (T >= MINI ? (T < MINI + 1.5 ? "mini1" : "mini2") : H.seg(d, T));
export const lieuDe = (d: Donnees, T: number): Lieu => (T >= MINI ? (T < MINI + 1.5 ? "rue" : "double") : LIEU[H.seg(d, T)]);

// ------------------------------------------------------------------ Tailles et places
/** Elio, le petit garçon, la prof, le monsieur, les parents. */
export const EE = 0.82, EP = 0.6, EPR = 1.02, EMO = 1.08;
/** La rue : chaussée z de -4 à 4, trottoir du fond jusqu'aux façades (z = FZ). */
export const FZ = -7.6, PAN: V3 = [6.9, 0, -5.0], POU: V3 = [9.9, 0, -5.0], COIN: V3 = [12.7, 0, -6.2], BUS: V3 = [18.2, 0, -5.4], IMM = -9.2;
/** La porte devant l'immeuble (« elle était là »). */
export const PSE: V3 = [-7.75, 0, -4.7], RSE = -0.42;
/** Le salon (z > 0) et l'ancienne chambre (z < 0) : la cloison est à z = 0, demi-épaisseur EC. */
export const EC = 0.16, SX = 4.3, SZ = 11.4, CX = 3.3, CZ = -7.6;
/** Le radiateur de l'ancienne chambre, son lit, l'assise du lit. */
export const RAD: V3 = [1.0, 0, CZ + 0.42], HR = 1.15, LR = 1.5, LITA: V3 = [-1.95, 0, CZ + 1.95], HL = 0.72;
/** La question : hauteur du rebord de sa fenêtre, axe de la rue, passage piéton où la petite maison attend. */
export const HV = 11.2, VX = 0.7, PASV = -26;
/** La nouvelle chambre : lit (pieds vers nous), haut du matelas. */
export const LITN: V3 = [-0.35, 0, -2.5], HN = 0.8;

// ------------------------------------------------------------------ Événements (s)
const calcul = (d: Donnees) => {
  const c = (p: Plan) => H.bornes(d, p)[0], fc = (p: Plan) => H.bornes(d, p)[1], q = (p: Plan, k: number) => mel(c(p), fc(p), k);
  const pause = f(d, 7, 11), reprend = t(d, 8, 0), finMur = f(d, 11, 13), dors = t(d, 11, 14);
  return {
    c, fc, q, fin: d.fin,
    /** l'ouverture : il se retourne, elle s'arrête ; puis la coupe interne vers la course */ seretourne: q("traverse", 0.3), fige: q("traverse", 0.42), court: q("pieds", 0.42),
    jette: t(d, 1, 9) + 0.12, regG: t(d, 1, 10), regD: t(d, 1, 12) + 0.1, sort: t(d, 1, 15) - 0.05,
    approche: t(d, 2, 9) - 0.15, sage: t(d, 2, 11),
    lache: t(d, 3, 2) - 0.02, plouf: q("colere", 0.56), pied: q("colere", 0.72),
    voit: t(d, 4, 2) + 0.05, goutte: q("serrure", 0.35), plateau: q("cantine", 0.45), ding: q("ascenseur", 0.62),
    /** trois coups, à partir du mot « frappé » */ toc: [0, 1, 2].map((i) => mel(t(d, 5, 5) + 0.12, fc("coups") - 0.42, i / 2)),
    tourne: q("ouvre", 0.2), entre: q("chambre", 0.42), touche: q("fusees", 0.3), lampe: q("noir", 0.15),
    montre: t(d, 7, 10) + 0.05,
    /** les bruits du mur */ clacs: [mel(pause, reprend, 0.62), mel(f(d, 8, 1), t(d, 8, 2), 0.3), mel(f(d, 8, 1), t(d, 8, 2), 0.3) + 0.2, f(d, 9, 12) + 0.32, t(d, 11, 10) + 0.12, mel(finMur, dors, 0.52), mel(finMur, dors, 0.52) + 0.22],
    ferme: t(d, 8, 4) + 0.1, sourit: t(d, 8, 6), main: q("radiateur", 0.42), petitMain: t(d, 9, 10) - 0.3,
    /** L'EFFET */ cle: q("donne", 0.62), claque: q("effet", 0.045), deplie: q("effet", 0.1), complete: q("effet", 0.56), part: q("effet", 0.6),
    sassoit: t(d, 11, 10) + 0.28, recouche: dors - 0.12, attend: finMur,
    dring: t(d, 12, 0) + 0.2, retourne: t(d, 12, 6) - 0.02, traverse: t(d, 12, 10),
  };
};
const memo = new WeakMap<Donnees, ReturnType<typeof calcul>>();
export const E = (d: Donnees): ReturnType<typeof calcul> => { let e = memo.get(d); if (!e) memo.set(d, (e = calcul(d))); return e; };
/** Secousse courte du radiateur (0..1) : le tuyau claque. */
export const clac = (d: Donnees, T: number): number => { if (T >= MINI) return 0; let k = 0; for (const x of E(d).clacs) if (T >= x && T < x + 0.4) k = Math.max(k, Math.exp(-(T - x) / 0.09)); return k; };
/** Les trois coups : la porte vibre (0..1). */
export const toc = (d: Donnees, T: number): number => { if (T >= MINI) return 0; let k = 0; for (const x of E(d).toc) if (T >= x && T < x + 0.3) k = Math.max(k, Math.exp(-(T - x) / 0.07)); return k; };

// ------------------------------------------------------------------ Trajets
const mt = new WeakMap<Donnees, Record<string, Trajet>>();
export const garde = (nom: string, fait: (d: Donnees) => Trajet) => (d: Donnees): Trajet => { let m = mt.get(d); if (!m) mt.set(d, (m = {})); return (m[nom] ??= fait(d)); };
/** Trajet déjà lancé quand le plan commence : il est au point `s` (u) à l'instant T1. */
export const passe = (pts: P2[], s: number, T1: number, v: number, o: Parameters<typeof trajet>[3] = {}): Trajet => trajet(pts, T1 - s / v - 0.16, v, o);

/** Bouche de celui qui parle à l'image (Elio raconte : il ne parle à l'image que face à nous). */
export function parle(d: Donnees, T: number, qui: "elio" | "petit"): 0 | 1 | 2 {
  if (T >= MINI) return 0;
  const D = (s: number, a: number, b: number) => dit(d, T, s, a, b), pl = H.seg(d, T);
  if (qui === "petit") return pl === "maison" || pl === "bruit" ? D(7, 0, 11) : pl === "bonnenuit" ? D(9, 10, 12) : 0;
  if (pl === "panneau") return D(1, 0, 6);
  if (pl === "colere") return D(3, 13, 15);
  if (pl === "radiateur") return D(9, 0, 2);
  if (pl === "dire") return D(9, 3, 9);
  if (pl === "chute") return D(11, 14, 16);
  if (pl === "demain") return D(12, 6, 8);
  if (pl === "question") return D(12, 9, 18);
  return 0;
}
/** Instants des appuis d'un trajet (pour les bruits de pas). */
export function pas(j: Trajet, ech: number): number[] {
  const n0 = 0.62 * ech * borne(0.72 + 0.13 * j.v, 0.7, 1.55), n = j.l > 1.2 * n0 ? j.l / (Math.round(j.l / n0 - 0.5) + 0.5) : n0, R: number[] = [];
  for (let T = j.t0, i = 1; T < j.t1; T += 1 / 60) if (parcouru(j, T) >= (i - 0.5) * n) { R.push(T); i++; }
  return R;
}

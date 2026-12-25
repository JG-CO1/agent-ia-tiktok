/**
 * « Au pain d'hier » (fournil-souvenirs) — le TEMPS : découpage calé sur les mots, lieux, instants nommés, places, et LE mouvement du film : le pain qui s'ouvre. PUR (aucun DOM).
 * Tout part d'un mot ou d'une coupe. Indices : `npx tsx scripts/mots.ts fournil-souvenirs`.
 */
import { f, horloge, t, type Donnees } from "../atelier/temps";
import { trajet, type Trajet } from "../physique/mouvement";
import { PI, borne, k01, lisse, mel, tr, type M4, type V3 } from "../fleurs/poses";
export { PI, alea, borne, fen, k01, lisse, mel, pt, tr, type M4, type Mb, type Pose, type V3 } from "../fleurs/poses";
export { N, bavarde, dit, f, t, type Donnees } from "../atelier/temps";

export const DECOUPE = [
  ["craque", 0, 0], ["chapeau", 0, 4], ["souffle", 0, 7],
  ["bougies", 1, 0], ["tarte", 1, 4], ["personne", 1, 9],
  ["rue", 2, 0], ["vitrine", 2, 8], ["garde", 2, 12],
  ["velo", 3, 0], ["finale", 3, 4], ["chaud", 3, 8],
  ["zero", 4, 0],
  ["soirs", 5, 0], ["pique", 5, 7], ["neige", 5, 9], ["copains", 5, 13],
  ["tendu", 6, 0], ["moche", 6, 10], ["pourtoi", 6, 15],
  ["mordu", 7, 0], ["pasfete", 7, 2], ["fenetre", 7, 8],
  ["cour", 8, 0], ["seul", 8, 10], ["garcon", 9, 0], ["moi", 9, 2],
  ["demain", 10, 0], ["effet", 10, 4], ["deux", 10, 10],
  ["court", 11, 0], ["sonne", 11, 5], ["dutemps", 12, 0],
  ["gout", 13, 0], ["remplis", 13, 6], ["question", 14, 0], ["ardoise", 14, 6],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export const H = horloge(DECOUPE);
export type Plan = (typeof DECOUPE)[number][0];
/** boutique = dedans, la nuit ; rue = la vitrine vue du trottoir ; ecole = la cour d'école, le jour ; chambre = chez Romane, la vitre et la cour en bas ; cour = le banc, les deux façades ; porte = le pied de l'immeuble. */
export type Lieu = "boutique" | "rue" | "ecole" | "chambre" | "cour" | "porte";
const LIEU: Partial<Record<Plan, Lieu>> = {
  rue: "rue", vitrine: "rue", garde: "rue", zero: "ecole", cour: "chambre", seul: "cour", garcon: "cour", demain: "chambre", effet: "chambre", deux: "cour",
  court: "rue", sonne: "porte", dutemps: "porte", gout: "cour", remplis: "cour", question: "rue", ardoise: "rue",
};
/** Miniatures : deux scènes posées hors du film ; 201 = le chapeau et le croissant qui explose, 202 = le petit pain ouvert. */
export const MINI = 200;
export const lieuDe = (d: Donnees, T: number): Lieu => (T >= MINI ? "boutique" : LIEU[H.seg(d, T)] ?? "boutique");

// ------------------------------------------------------------------ Tailles et places
export const EA = 0.82, EB = 1.12, ER = 0.8;
/** Boutique : là où l'on mord ; devant et derrière le comptoir (il va vers le fond, son bout vers nous). */
export const P0: V3 = [0, 0, 5], CLIENT: V3 = [-1.42, 0, 0.3], PATRONNE: V3 = [1.52, 0, 0.0], COMPTOIR = { hx: 0.6, z0: -2.6, z1: 0.95, h: 1.22 } as const;
/** Rue : le banc devant la vitrine, l'ardoise. */
export const BANC_RUE: V3 = [-0.5, 0, 4.2], ARDOISE: V3 = [2.0, 0, 2.5];
/** Chambre : la vitre (mur en z = 0) et la cour, plus bas. */
export const VITRE = { x0: -2.05, x1: 1.15, y0: 0.5, y1: 4.7 } as const, BAS = -3.7, BANC_BAS: V3 = [-1.0, BAS, -10.6], POIGNEE: V3 = [1.0, 1.72, 0.2], ROM: V3 = [1.62, 0, 1.15];
/** Cour vue d'en bas : le banc, les deux immeubles (lui à gauche au rez-de-chaussée, elle à droite au deuxième). */
export const BANC_COUR: V3 = [0, 0, 0], IMM_A = { p: [-4.7, 0, -4.2] as V3, ry: 0.62 }, IMM_R = { p: [4.7, 0, -4.2] as V3, ry: -0.62 }, H_BANC = 0.4;
/** Porte de l'immeuble : façade tournée vers nous et vers la gauche. */
export const FACADE = { p: [1.15, 0, -0.5] as V3, ry: -0.72 };

// ------------------------------------------------------------------ LE PAIN QUI S'OUVRE : une seule fonction pour l'ouverture et pour le repli
/** 0 = tout est dans la mie ; 1 = le souvenir est déplié. Sort à `t0` (élan, léger dépassement), rentre en miettes à `t1` ; `i` = rang de la pièce (elles sortent l'une après l'autre). */
export function deplie(T: number, t0: number, t1 = 1e9, i = 0): number {
  const a = borne((T - t0 - 0.045 * i) / 0.46), b = borne((T - t1 - 0.02 * i) / 0.38);
  if (a <= 0 || b >= 1) return 0;
  const o = 1 + 2.3 * (a - 1) ** 3 + 1.3 * (a - 1) ** 2;
  return o * (1 - lisse(b));
}
/** Comme un livre en relief : la pièce est couchée, elle se redresse autour de sa base en grandissant. */
export const page = (p: V3, ry: number, k: number, ech = 1): M4 => tr(null, p, [-(1 - Math.min(1, k)) * 1.45, ry, 0], Math.max(0.001, ech * (0.12 + 0.88 * k)));

// ------------------------------------------------------------------ Les onze soirs
export const SOIRS = 11;
/** Temps qu'il fait, chaque soir : clair, pluie, neige. */
export const METEO: ReadonlyArray<"clair" | "pluie" | "neige"> = ["clair", "clair", "pluie", "pluie", "clair", "pluie", "neige", "neige", "neige", "clair", "clair"];

// ------------------------------------------------------------------ Instants (s)
const calcul = (d: Donnees) => {
  const c = (p: Plan) => H.bornes(d, p)[0], fc = (p: Plan) => H.bornes(d, p)[1];
  const e0 = c("effet"), e1 = fc("effet"), nuits: number[] = [c("demain") - 1, e0];
  // les soirs 3 à 11 : de plus en plus serrés, puis le dernier respire
  for (let i = 1; i <= SOIRS - 2; i++) nuits.push(mel(e0, e1 - 0.42, 0.14 + 0.86 * (i / (SOIRS - 2)) ** 0.92));
  return {
    c, fc, fin: d.fin,
    /** 0 : la croûte craque à l'image 0, la fête sort */ craque: -0.16, chapeau: c("chapeau") + 0.34, gauche: c("chapeau") + 0.52, droite: c("chapeau") + 0.92,
    tous: c("souffle") + 0.02, souffle: t(d, 0, 8) - 0.28, eteint: t(d, 0, 8) + 0.02,
    /** 1 */ rallume: c("bougies") + 0.1, cousins: t(d, 1, 3) - 0.14, fraise: t(d, 1, 8) - 0.18, entre: c("personne") - 0.1, serre: t(d, 1, 9) + 0.32, voit: t(d, 1, 10) + 0.42, repart: t(d, 1, 13) - 0.1, replie: fc("personne") - 0.44,
    /** 2 */ dame: c("garde") + 0.28, tour: t(d, 2, 14) - 0.1,
    /** 3 */ pose1: t(d, 3, 1) - 0.2, ouvre1: t(d, 3, 2) - 0.1, pose2: t(d, 3, 5) - 0.32, ouvre2: t(d, 3, 6) - 0.06, souffle3: t(d, 3, 9) - 0.12, touche: t(d, 3, 11) - 0.32,
    /** 5 */ prend: t(d, 5, 4) - 0.1, mord5: c("pique") - 0.5, pique: c("pique") - 0.26, neige: c("neige") - 0.26, copains: c("copains") - 0.26, seul5: t(d, 5, 18) - 0.42,
    /** 6 */ baisse: c("tendu") + 0.1, remonte: t(d, 6, 4) - 0.25, tend: t(d, 6, 6) - 0.18, posePain: t(d, 6, 8) + 0.1, pousse: t(d, 6, 11) - 0.45, pousseFin: t(d, 6, 14) + 0.1,
    /** 7 */ mord: t(d, 7, 1) - 0.12, attend: c("pasfete") + 0.05, oeil: t(d, 7, 5) - 0.05, vitre: t(d, 7, 8) - 0.16, rond: t(d, 7, 9) + 0.16, rondFin: Math.min(fc("fenetre") - 0.06, t(d, 7, 10) + 0.72),
    /** 9 : il lève la tête ; l'écharpe */ leve: c("garcon") + 0.12, rouge: c("garcon") + 0.3, moi: c("moi"), touche9: c("moi") + 0.3,
    /** 10 */ veste: c("demain") + 0.06, main: t(d, 10, 1) - 0.05, lache: t(d, 10, 4) + 0.1, nuits, finNuits: e1, allume: c("deux") + 0.34,
    /** 11, 12 */ court: c("court") - 0.4, recule: c("sonne") + 0.02, sonne: t(d, 11, 7) + 0.12, ouvre: t(d, 12, 0) - 0.2,
    /** 13 */ croque: t(d, 13, 2) - 0.35, rient: t(d, 13, 6) - 0.05, lueur: t(d, 13, 10) - 0.3, ecrit: c("ardoise") + 0.12, ecritFin: Math.min(d.fin - 0.35, c("ardoise") + 1.55), toi: t(d, 14, 1), finQ: f(d, 14, 9),
  };
};
export type Evts = ReturnType<typeof calcul>;
const memo = new WeakMap<Donnees, Evts>();
export function E(d: Donnees): Evts { let e = memo.get(d); if (!e) memo.set(d, (e = calcul(d))); return e; }
/** Quel soir (0..10), fondu vers ce soir-là (0..1). Chaque fondu dure au moins 0,2 s : jamais un clignotement. */
export function soirDe(d: Donnees, T: number): { n: number; k: number } {
  const q = E(d).nuits; let n = 0; for (let i = 0; i < q.length; i++) if (T >= q[i]) n = i;
  return { n, k: n === 0 ? 1 : k01(T, q[n], q[n] + 0.22) };
}

// ------------------------------------------------------------------ Trajets
const memoT = new WeakMap<Donnees, Record<string, Trajet>>();
export type Trajets = Record<"rue" | "entre" | "sort" | "vient" | "court", Trajet>;
export function trajets(d: Donnees): Trajets {
  let q = memoT.get(d); if (q) return q as Trajets; const e = E(d);
  memoT.set(d, (q = {
    /** le premier soir, il passe devant */ rue: trajet([[-2.0, 5.9], [0.55, 5.7]], e.c("rue") - 0.25, 1.7, { arrivee: e.fc("rue") - 0.25, ryFin: 2.75 }),
    /** l'inconnu arrive, serre, repart */ entre: trajet([[-2.6, 5.9], [-0.72, 5.16]], e.entre, 3.4, { arrivee: e.serre - 0.12, ryFin: PI / 2 }), sort: trajet([[-0.72, 5.16], [-1.5, 5.6], [-1.7, 3.2]], e.repart, 2.6, { ry0: PI / 2 }),
    /** tous les soirs, il court au comptoir */ vient: trajet([[-2.0, 5.2], [CLIENT[0] - 0.06, CLIENT[2] + 0.12]], e.c("soirs") - 0.2, 3.8, { arrivee: e.prend - 0.1, ryFin: 0.95 }),
    /** les deux croissants */ court: trajet([[-6.2, 5.4], [6.4, 5.2]], e.court, 5.0, { arrivee: e.fc("court") + 0.35 }),
  }));
  return q as Trajets;
}

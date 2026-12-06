/**
 * Lieu « immeuble » (règle n°7, scène indice 7) — repères, personnages (habitants), événements calés sur les MOTS (`npx tsx scripts/mots.ts longue-dimanche`, scène 8 = indice 7),
 * cinématique du pinceau du peintre (cadence trempe / goutte) et progression de la peinture blanche. Module SANS React (utilisable par les plans).
 * Repère : couloir le long de l'axe z (de +12 à -44), x de -4,5 à +4,5, plafond y = 7,2 ; au bout, la porte ouverte de l'appartement blanc (z de -44 à -68, x de -10 à +10).
 * Fresques au mur : 7 panneaux de chaque côté (à gauche x = -4,5 ; à droite x = +4,5 avec deux portes). Les personnages d'un lieu gardent la même tenue partout.
 */
import type { V3 } from "../../../../geo";
import type { Tenue } from "../../../../avatar";
import { HANCHE } from "../../../../avatar";
import { type Etape, type Habitant, duree } from "../../../../ville/foule";
import { entre, lisse, mel } from "../../../../maths";
import { T_NAR, T_MERE, E_NAR, E_MERE } from "../../cast";

type Mot = (s: number, k: number) => number;
export const SC = 7; // indice de la scène
export const PI = Math.PI;

// ------------------------------------------------------------------ Repères du lieu
export const COR_X = 4.5;
export const COR_H = 7.2;
export const Z_DEB = 12;
export const Z_FIN = -44;
export const APP_X = 10;
export const APP_FOND = -68;
export const APP_H = 7.0;
/** centre (z) du panneau de fresque n°i (0 à 6) ; chaque panneau fait L_PAN de large et H_PAN de haut, bas à Y_PAN. */
export const zPan = (i: number) => 7 - 7.5 * i;
export const L_PAN = 6.2;
export const H_PAN = 3.875;
export const Y_PAN = 1.5;
/** fresque (indice de texture) de chaque panneau ; -1 = une porte à la place du panneau (mur de droite). */
export const FRESQUE_G = [0, 2, 7, 6, 3, 4, 5];
export const FRESQUE_D = [1, -1, 5, 0, -1, 2, 4];
/** panneau repeint en blanc par la femme (gauche, n°5) */
export const PAN_BLANC = 5;
export const Z_BLANC0 = zPan(PAN_BLANC) + L_PAN / 2; // le rouleau part de là (le plus proche de l'entrée)
export const Z_BLANC1 = zPan(PAN_BLANC) - L_PAN / 2;

export const POS_PEINTRE: V3 = [-2.75, 0, -8];
export const RY_PEINTRE = -PI / 2;
export const POS_ENFANT: V3 = [-3.75, 0, -10.5];
export const POS_ECOUTE: V3 = [-1.0, 0, -5.9];
export const POS_NAR_APP: V3 = [2.6, 0, -61.0];
export const DESSIN_C: V3 = [0, 4.7, APP_FOND + 0.03];
export const PHRASE_C: V3 = [0, 1.95, APP_FOND + 0.03];

// ------------------------------------------------------------------ Tenues fixes
export const T_PEINTRE: Tenue = { genre: "figurant", peau: "#E0B08A", haut: "#496A8C", bas: "#5B4B3C", chaussures: "#2A2420", cheveux: "#7A5A3A", casquette: "#C9382F", tablier: "#E4DCC8" };
export const T_ENFANT: Tenue = { genre: "figurant", peau: "#F4C9A6", haut: "#F2C230", bas: "#3F66A8", chaussures: "#D8382F", cheveux: "#3A2418" };
export const E_ENFANT = 0.72;
export { T_NAR, T_MERE, E_NAR, E_MERE };

// ------------------------------------------------------------------ Événements (secondes globales)
export function evenements(mot: Mot): Record<string, number> {
  const m = (k: number) => mot(SC, k);
  return {
    immeuble_s0: m(0),
    immeuble_repeindre: m(11),
    immeuble_blanc: m(15),
    immeuble_chaque: m(16),
    immeuble_abandonnees: m(26),
    immeuble_peintre: m(28),
    immeuble_femme: m(32),
    immeuble_effacer: m(35),
    immeuble_fils: m(41),
    immeuble_lendemain: m(42),
    immeuble_oublie: m(46),
    immeuble_partages: m(52),
    immeuble_plus: m(53),
    immeuble_pas: m(59),
    immeuble_anniv: m(62),
    immeuble_vacances: m(66),
    immeuble_elle: m(67),
    immeuble_enfant: m(75),
    immeuble_decouvert: m(77),
    immeuble_appart: m(79),
    immeuble_blanc2: m(88),
    immeuble_milieu: m(90),
    immeuble_dessin: m(95),
    immeuble_femme2: m(98),
    immeuble_maison: m(103),
    immeuble_sous: m(104),
    immeuble_phrase: m(111),
    immeuble_ecrite: m(112),
    immeuble_guill: m(119),
    immeuble_si: m(121),
    immeuble_mur: m(130),
    immeuble_chambre: m(133),
    immeuble_compris: m(137),
    immeuble_fin: m(142),
  };
}

// ------------------------------------------------------------------ La peinture blanche (femme évoquée)
/** Avancée du rouleau (0 à 1) sur le panneau n°5 de gauche : de « effacer » à « partagés » (moitié), puis pendant les souvenirs perdus (le reste). */
export function lavage(T: number, ev: Record<string, number>): number {
  return 0.5 * lisse(entre(T, ev.immeuble_effacer, ev.immeuble_partages + 0.4)) + 0.5 * lisse(entre(T, ev.immeuble_plus + 0.3, ev.immeuble_vacances + 1.2));
}
/** z du rouleau (monde) pour une avancée W. */
export const zRouleau = (W: number) => Z_BLANC0 + (Z_BLANC1 - Z_BLANC0) * W;

// ------------------------------------------------------------------ Le pinceau du peintre : cadence trempe / goutte (cinématique directe, pas d'animation figée)
export const P_PINCEAU = 4.6;
const EP_X = -0.68; // épaule droite (repère du peintre)
const L_PINC = 1.83; // épaule -> pointe des poils
const g = (T: number) => Math.sin(T * 3.3);
export type Cycle = { u: number; n: number; alpha: number; theta: number; trempe: number };
/** Cycle du pinceau à l'instant T : u (0-1) dans le cycle n ; alpha = angle du bras, theta = penché du torse, trempe = 1 quand les poils sont dans le pot. */
export function cycle(T: number, ev: Record<string, number>): Cycle {
  const t0 = ev.immeuble_effacer + 0.3 - 0.5 * P_PINCEAU;
  const x = (T - t0) / P_PINCEAU;
  const n = Math.floor(x);
  const u = x - n;
  const k = (a: number, b: number) => lisse(entre(u, a, b));
  const wTrait = u < 0.28 ? 1 - k(0.2, 0.28) : u >= 0.72 ? k(0.72, 0.9) : 0;
  let alpha = -1.9 + 0.1 * g(T) * wTrait;
  let theta = 0.05;
  const down = k(0.28, 0.42);
  const lift = k(0.58, 0.72);
  const back = k(0.72, 1.0);
  if (u >= 0.28 && u < 0.72) {
    alpha = mel(-1.9, -0.9, down) + 0.04 * Math.sin(T * 7) * (down > 0.99 && lift < 0.01 ? 1 : 0);
    theta = mel(0.05, 0.3, down);
    if (lift > 0) {
      alpha = mel(-0.9, -1.2, lift);
      theta = mel(0.3, 0.2, lift);
    }
  } else if (u >= 0.72) {
    alpha = mel(-1.2, -1.9, back) + 0.1 * g(T) * wTrait;
    theta = mel(0.2, 0.05, back);
  }
  return { u, n, alpha, theta, trempe: k(0.34, 0.42) * (1 - k(0.5, 0.58)) };
}
/** Point (monde) de la pointe des poils pour un angle de bras alpha et un penché theta. */
export function pointe(alpha: number, theta: number): V3 {
  const b = alpha + theta;
  const yl = HANCHE + 0.9 * Math.cos(theta) - L_PINC * Math.cos(b);
  const zl = 0.9 * Math.sin(theta) - L_PINC * Math.sin(b);
  // repère du peintre : x local (EP_X) -> z monde ; z local (devant lui) -> -x monde (lacet -PI/2)
  return [POS_PEINTRE[0] - zl, yl, POS_PEINTRE[2] + EP_X];
}
export const TREMPE: V3 = pointe(-0.9, 0.3);
/** Surface de la peinture dans le pot, et pot centré sous la pointe. */
export const Y_PEINT = TREMPE[1] - 0.03;
export const POT: V3 = [TREMPE[0] + 0.05, 0, TREMPE[2]];
export const COUL_PINCEAU = ["#E83F5B", "#2A6FDB", "#FFC21F", "#2FB36A"];
export const couleurPinceau = (n: number) => COUL_PINCEAU[((n % 4) + 4) % 4];

export type Goutte = { p: V3; col: string; au_sol: number };
const G_CHUTE = 15;
/** Gouttes qui tombent du pinceau quand il sort du pot (cycles n et n-1) : position monde, couleur, et temps écoulé depuis qu'elles ont touché le sol (-1 = en l'air). */
export function gouttes(T: number, ev: Record<string, number>): Goutte[] {
  const out: Goutte[] = [];
  const t0 = ev.immeuble_effacer + 0.3 - 0.5 * P_PINCEAU;
  const c = cycle(T, ev);
  for (const n of [c.n, c.n - 1]) {
    for (let i = 0; i < 5; i++) {
      const u = 0.6 + 0.032 * i;
      const tr = t0 + (n + u) * P_PINCEAU;
      const dt = T - tr;
      if (dt < 0 || dt > 2.2) continue;
      // pointe au moment du lâcher (reconstitution du cycle)
      const cy = cycle(tr, ev);
      const p0 = pointe(cy.alpha, cy.theta);
      const v = 0.45;
      const dxh = (p0[0] - POT[0]) * v * dt;
      const y = p0[1] - 0.5 * G_CHUTE * dt * dt;
      const tSol = Math.sqrt((2 * Math.max(0.01, p0[1] - 0.03)) / G_CHUTE);
      out.push({ p: [p0[0] + dxh, Math.max(0.03, y), p0[2] + 0.04 * i], col: couleurPinceau(n), au_sol: dt > tSol ? dt - tSol : -1 });
    }
  }
  return out;
}

// ------------------------------------------------------------------ Personnages
const V = 4.2; // allure du narrateur dans le couloir
const ec = (t: number, p: V3, ry: number, extra: Partial<Etape> = {}): Etape => ({ t, p, mode: "debout", ry, ...extra });

export function habitants(mot: Mot): Habitant[] {
  const ev = evenements(mot);
  const t0 = ev.immeuble_s0;
  // ------------------------------------------------------------- le narrateur
  const nar: Etape[] = [];
  const A: V3 = [-2.9, 0, 1.5];
  const B: V3 = [-2.9, 0, -2.5];
  const tArr = t0 + 5.4; // arrivée près du peintre
  nar.push(ec(t0, A, PI));
  nar.push(ec(tArr - duree(B, POS_ECOUTE, 2.2), B, PI));
  const ryEcoute = Math.atan2(POS_PEINTRE[0] - POS_ECOUTE[0], POS_PEINTRE[2] - POS_ECOUTE[2]);
  nar.push(ec(tArr, POS_ECOUTE, ryEcoute));
  // départ vers l'appartement par le côté droit du couloir, arrivée à la porte pendant « J'ai découvert »
  const route: V3[] = [[3.0, 0, -9.5], [3.0, 0, -37], [1.0, 0, -41.8], [0, 0, -44.8]];
  let long = duree(POS_ECOUTE, route[0], V);
  for (let i = 1; i < route.length; i++) long += duree(route[i - 1], route[i], V);
  const tPorte = ev.immeuble_decouvert + 0.2;
  const tDep = Math.max(ev.immeuble_fils + 0.5, tPorte - long);
  nar.push(ec(tDep, POS_ECOUTE, ryEcoute));
  let t = tDep;
  let prev: V3 = POS_ECOUTE;
  for (const p of route) {
    t += duree(prev, p, V);
    nar.push(ec(t, p, PI));
    prev = p;
  }
  // dans l'appartement : marche lente, regard sur les murs blancs, jusqu'au mur du fond
  const mid: V3 = [0.4, 0, -53];
  const tMid = t + duree(prev, mid, 2.6);
  nar.push(ec(tMid, mid, PI));
  const tFin = Math.max(tMid + duree(mid, POS_NAR_APP, 2.6), ev.immeuble_dessin + 0.4);
  nar.push(ec(tFin, POS_NAR_APP, PI));
  nar.push(ec(tFin + 60, POS_NAR_APP, PI));

  // ------------------------------------------------------------- la femme évoquée : suit le rouleau le long du mur de gauche (fantôme)
  const femme: Etape[] = [];
  const ta = ev.immeuble_femme - 0.4;
  femme.push(ec(ta, [-3.3, 0, zRouleau(0) + 0.3], -PI / 2));
  for (let s = ev.immeuble_effacer - 0.4; s <= ev.immeuble_vacances + 1.6; s += 0.5) femme.push(ec(s, [-3.3, 0, zRouleau(lavage(s, ev)) + 0.3], -PI / 2));
  femme.push(ec(ev.immeuble_vacances + 60, [-3.3, 0, zRouleau(1) + 0.3], -PI / 2));
  // ------------------------------------------------------------- le peintre et l'enfant (cadre fixe)
  return [
    { id: "immeuble.nar", tenue: T_NAR, etapes: nar, graine: 0.3, echelle: E_NAR },
    { id: "immeuble.peintre", tenue: T_PEINTRE, etapes: [ec(t0 - 1, POS_PEINTRE, RY_PEINTRE)], graine: 1.4, echelle: 1.0 },
    { id: "immeuble.enfant", tenue: T_ENFANT, etapes: [ec(t0 - 1, POS_ENFANT, RY_PEINTRE)], graine: 2.2, echelle: E_ENFANT },
    { id: "immeuble.femme", tenue: T_MERE, etapes: femme, graine: 3.3, echelle: E_MERE, fantome: true },
  ];
}

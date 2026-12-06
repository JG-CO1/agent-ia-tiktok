/**
 * Lieu « theatre » (règle n°6, scène indice 6) — personnages (habitants), événements calés sur les MOTS (`npx tsx scripts/mots.ts longue-dimanche`, scène 7 = indice 6)
 * et lumière de l'unique ampoule. Module SANS React (utilisable par les plans).
 * Repère : la scène est au fond (z < 0), le public en avant (z > 0) ; +y = haut ; la scène est surélevée (y = 2) ; le parterre monte en pente douce (rake).
 * Apparences FIXES : le narrateur (cast.ts), l'ancienne chanteuse (robe lie-de-vin, cheveux gris), le spectateur (silhouette noire), le musicien (frac, pâle,
 * évoqué dans la fosse), la mère (cast.ts, apparition fantomatique).
 */
import type { V3 } from "../../../../geo";
import type { Tenue } from "../../../../avatar";
import { type Etape, type Habitant, duree } from "../../../../ville/foule";
import { T_NAR, T_MERE, E_NAR, E_MERE } from "../../cast";

type Mot = (s: number, k: number) => number;
export const SC = 6; // indice de la scène
export const PI = Math.PI;
export const BULBE: V3 = [0, 11.5, -10];
export const Y_SCENE = 2;
/** Hauteur du parterre au point z (pente douce à partir de z = 5). */
export const yParterre = (z: number) => (z < 5 ? 0 : 0.17 * (z - 5));
export const Z_RANG = (k: number) => 5.3 + 2.4 * k;
export const X_SIEGE = (cote: 1 | -1, j: number) => cote * (3.4 + 1.6 * j);

export const E_CHANT = 1.0;
export const T_CHANT: Tenue = { genre: "dame", peau: "#E2BA9A", haut: "#7A1A2E", bas: "#7A1A2E", bas2: "#7A1A2E", chaussures: "#24141A", cheveux: "#DCE0F2", robe: "#7A1A2E" };
export const T_SPECT: Tenue = { genre: "figurant", peau: "#171822", haut: "#0F1019", bas: "#0B0B13", chaussures: "#08080D", cheveux: "#08080D" };
export const T_MUS: Tenue = { genre: "figurant", peau: "#B8C6DC", haut: "#15151F", bas: "#101018", chaussures: "#0C0C10", cheveux: "#2C2C38", feutre: "#15151F" };
export { T_NAR, T_MERE, E_NAR, E_MERE };

/** Place du spectateur qui voulait terminer la chanson (rang 5, fauteuil côté cour). */
export const SPECT: V3 = [X_SIEGE(-1, 0), yParterre(Z_RANG(5)), Z_RANG(5)];
export const POS_CHANT: V3 = [-1.9, Y_SCENE, -10];
export const POS_NAR: V3 = [1.9, Y_SCENE, -10];
export const POS_MUS: V3 = [0, -2.2, 2.0];
export const POS_MERE: V3 = [3.9, Y_SCENE, -11.8];
/** Hauteur de bouche de la chanteuse (monde) : sert à poser les notes de musique. */
export const BOUCHE: V3 = [POS_CHANT[0] + 0.3, Y_SCENE + 2.28 * E_CHANT, POS_CHANT[2]];

const V = 3.8; // allure du narrateur (un peu pressée : il va vers la lumière)
const ec = (t: number, p: V3, ry: number, extra: Partial<Etape> = {}): Etape => ({ t, p, mode: "debout", ry, ...extra });

export function evenements(mot: Mot): Record<string, number> {
  const m = (k: number) => mot(SC, k);
  return {
    theatre_s0: m(0),
    theatre_mur: m(12),
    theatre_chanteuse: m(16),
    theatre_musicien: m(21),
    theatre_abandonne: m(25),
    theatre_concert: m(31),
    theatre_spect: m(32),
    theatre_voulu: m(35),
    theatre_chanson: m(37),
    theatre_depuis: m(39),
    theatre_voix: m(48),
    theatre_reves: m(55),
    theatre_demande: m(56),
    theatre_berceuse: m(63),
    theatre_n1: m(69),
    theatre_n2: m(70),
    theatre_n3: m(71),
    theatre_pleure: m(74),
    theatre_larmes: m(77),
    theatre_mere: m(85),
    theatre_enfant: m(90),
    theatre_fin: m(92),
    theatre_souri: m(103),
    theatre_normal: m(108),
    theatre_promis: m(111),
    theatre_entier: m(118),
    theatre_noir: m(122),
  };
}

/** Intensité de l'ampoule (0 à 1) : vacille quand le musicien abandonne la mélodie, gonfle sur les trois notes, puis baisse jusqu'à presque rien. */
export function ampoule(T: number, ev: Record<string, number>): number {
  let a = 1;
  // vacillement quand le musicien abandonne
  const f = ev.theatre_abandonne;
  if (T > f - 0.1 && T < f + 1.1) a *= 0.78 + 0.22 * Math.sin((T - f) * 41) * Math.sin((T - f) * 13 + 1);
  // trois notes : l'ampoule bat doucement
  for (const n of [ev.theatre_n1, ev.theatre_n2, ev.theatre_n3]) if (T > n && T < n + 0.4) a *= 1 + 0.12 * Math.sin(((T - n) / 0.4) * PI);
  // la fin : l'ampoule baisse
  const d0 = ev.theatre_promis - 0.4;
  const d1 = ev.theatre_noir + 1.8;
  if (T > d0) {
    const k = Math.min(1, (T - d0) / (d1 - d0));
    a *= 1 - 0.93 * (k * k * (3 - 2 * k)) + 0.015 * Math.sin(T * 23) * k;
  }
  return Math.max(0.04, a);
}

export function habitants(mot: Mot): Habitant[] {
  const ev = evenements(mot);
  const t0 = ev.theatre_s0;
  // ------------------------------------------------------------- le narrateur : l'allée centrale, l'escalier de gauche, le centre de la scène
  const pts: Array<[V3, number?]> = [
    [[0, yParterre(33), 33]],
    [[0, 0, 5.2]],
    [[14.4, 0, 4.6]],
  ];
  const nar: Etape[] = [];
  let t = t0;
  nar.push(ec(t, [0, yParterre(33), 33], PI));
  t += duree(pts[0][0], pts[1][0], V);
  nar.push(ec(t, [0, 0, 5.2], PI));
  t += duree(pts[1][0], pts[2][0], V);
  nar.push(ec(t, [14.4, 0, 4.6], PI / 2));
  // l'escalier (4 marches)
  const marches: V3[] = [[14.4, 0.5, 2.85], [14.4, 1.0, 2.1], [14.4, 1.5, 1.35], [14.4, 2.0, 0.6]];
  t += 0.5;
  for (const p of marches) {
    nar.push(ec(t, p, PI));
    t += 0.45;
  }
  // traversée de la scène jusqu'à la chanteuse
  const arrive = Math.max(t + duree([14.4, 0, 0.6], POS_NAR, V), ev.theatre_demande - 3);
  nar.push(ec(arrive, POS_NAR, -PI / 2));
  nar.push(ec(arrive + 60, POS_NAR, -PI / 2));
  const lent = (a: Etape[]) => a;
  void lent;

  return [
    { id: "theatre.nar", tenue: T_NAR, etapes: nar, graine: 0.3, echelle: E_NAR },
    { id: "theatre.chanteuse", tenue: T_CHANT, etapes: [ec(t0, POS_CHANT, 0)], graine: 1.7, echelle: E_CHANT },
    { id: "theatre.musicien", tenue: T_MUS, etapes: [ec(ev.theatre_musicien - 0.6, POS_MUS, 0)], graine: 2.4, echelle: 1.0 },
    { id: "theatre.spectateur", tenue: T_SPECT, etapes: [ec(ev.theatre_spect - 0.6, SPECT, PI)], graine: 3.1, echelle: 1.0 },
    { id: "theatre.mere", tenue: T_MERE, etapes: [ec(ev.theatre_mere - 0.5, POS_MERE, -PI / 2)], graine: 4.2, echelle: E_MERE, fantome: true },
  ];
}

/**
 * « Dans cette bibliothèque, chaque livre te vole un mot » — personnages et événements calés sur les MOTS du minutage (scène 1 = indice 0). Aucun DOM ici (chargé par node pour la bande son).
 * Acteurs : « moi » (le narrateur, un garçon d'une douzaine d'années, pull moutarde, sacoche), « biblio » (la vieille bibliothécaire à la lanterne), l1…l5 (lecteurs silencieux, mains dans les poches),
 * « mere » et « enfant » (le souvenir doré : la chambre, loin à l'est).
 * Les mouvements qui ne sont pas des marches (la page qui s'envole, les mots qui s'effacent, les livres qui s'ouvrent au final) sont des FORMULES du temps : les caméras et le décor lisent les mêmes.
 */
import type { V3 } from "../../geo";
import type { Tenue } from "../../avatar";
import { type Etape, type Habitant, type Mode, duree } from "../../ville/foule";
import { alea, entre, lisse, mel, mel3 } from "../../maths";
import { ALCOVES, BUREAU, CHAISE_MAMAN, LIT, LIVRE_ACCROCHE, LUTRIN, R_ABSIDE, ch } from "./monde";

type Mot = (s: number, k: number) => number;
export type Ev = Record<string, number>;
export const PI = Math.PI;
export const LOIN: V3 = [0, 0, -420];
const AVANCE = 0.06;
/** Instant d'un plan qui démarre sur le mot (instant du mot - avance) : les téléportations se font exactement là. */
export const coupe = (t: number) => t - AVANCE - 0.004;
export const sm = (T: number, a: number, b: number) => lisse(entre(T, a, b));

// ------------------------------------------------------------------ Tenues
export const E_MOI = 0.8;
export const E_ENFANT = 0.5;
export const T_MOI: Tenue = { genre: "figurant", peau: "#F2C9A5", haut: "#D9A52A", bas: "#3C4A66", chaussures: "#3A2A20", cheveux: "#4A3320", sac: "#7A5230" };
export const T_BIBLIO: Tenue = { genre: "dame", peau: "#E8C4A6", haut: "#3F7A55", bas: "#4A3A32", chaussures: "#2E241E", cheveux: "#D6D0C6", bas2: "#4A3A32", robe: "#4A3A32" };
export const T_MERE: Tenue = { genre: "figurant", peau: "#F6D2AE", haut: "#E9B565", bas: "#C98A4A", chaussures: "#7A5230", cheveux: "#7A4A26", robe: "#E9B565", bas2: "#F6D2AE", longs: "#7A4A26" };
export const T_ENFANT: Tenue = { genre: "figurant", peau: "#F6D2AE", haut: "#E8E0C8", bas: "#E8E0C8", chaussures: "#E8E0C8", cheveux: "#4A3320" };
const T_LECTEURS: Tenue[] = [
  { genre: "figurant", peau: "#E8B48C", haut: "#5A4A3A", bas: "#2E2A28", chaussures: "#1E1A18", cheveux: "#2A1D14", manteau: "#5A4A3A", echarpe: "#7A2E1E" },
  { genre: "figurant", peau: "#D4A074", haut: "#35503A", bas: "#3A3A46", chaussures: "#1E1A18", cheveux: "#8A8A92", manteau: "#35503A" },
  { genre: "figurant", peau: "#F2C9A5", haut: "#6E3B3B", bas: "#4A3A2E", chaussures: "#2E241E", cheveux: "#8B5A36", robe: "#6E3B3B", bas2: "#F2C9A5", longs: "#8B5A36" },
  { genre: "figurant", peau: "#C08A5E", haut: "#4A4A56", bas: "#2B2F3C", chaussures: "#1E1E22", cheveux: "#1E1612", feutre: "#2E2A28", manteau: "#4A4A56" },
  { genre: "figurant", peau: "#F6D0AE", haut: "#8C5A2B", bas: "#3C4A66", chaussures: "#2E241E", cheveux: "#C98A3E", echarpe: "#2F5D43" },
];

// ------------------------------------------------------------------ Lieux nommés
/** Devant l'étagère du premier livre (il fait face au rayonnage, vers le nord), puis tourné vers la nef. */
export const SPOT1: V3 = [-12.6, 0, ALCOVES.un - 2.75];
export const SPOT2: V3 = [12.8, 0, ALCOVES.deux + 0.3];
export const SPOT3: V3 = [-12.8, 0, ALCOVES.trois + 0.3];
export const RY1 = 1.15;
export const RY2 = -1.25;
export const RY3 = 1.2;
/** Devant le lutrin (face au nord), puis retourné vers la nef pour le final. */
export const AU_LUTRIN: V3 = [LUTRIN[0], LUTRIN[1], LUTRIN[2] + 1.55];
export const FINAL: V3 = [LUTRIN[0], LUTRIN[1], LUTRIN[2] + 2.25];
export const BIBLIO_LUTRIN: V3 = [3.3, 0.3, LUTRIN[2] + 2.2];
/** Le livre que le narrateur tire de l'étagère (dépasse du rayon, à hauteur de ses yeux). */
export const LIVRE_RAYON: V3 = [SPOT1[0] - 0.3, 2.05, ALCOVES.un - 3.72];
export const MERE_LIT: V3 = ch(CHAISE_MAMAN[0], 0, CHAISE_MAMAN[2]);
export const MERE_BUREAU: V3 = ch(BUREAU.x, 0, BUREAU.z - 1.25);
export const ENFANT_LIT: V3 = ch(LIT.x - 0.5, 0, -3.5);
export const H_SIEGE = 1.19;

// ------------------------------------------------------------------ Événements (instants des mots)
export function evenements(mot: Mot): Ev {
  const ev: Ev = {
    s1: mot(0, 0), s2: mot(1, 0), s3: mot(2, 0), s4: mot(3, 0), s5: mot(4, 0), s6: mot(5, 0), s7: mot(6, 0), s8: mot(7, 0), s9: mot(8, 0),
    // scène 1 : l'accroche
    chaque: mot(0, 3), ouvres: mot(0, 7), oublier: mot(0, 10), mot1: mot(0, 12), nef: mot(0, 13), aimes: mot(0, 17),
    // scène 2 : les règles, les lecteurs
    on2: mot(1, 3), surtout: mot(1, 7), lecteurs: mot(1, 14), poches: mot(1, 21), terrifies: mot(1, 22), etageres: mot(1, 24),
    // scène 3 : le livre de maman
    cherche: mot(2, 3), celui: mot(2, 7), quand: mot(2, 14), je3: mot(2, 17), alors: mot(2, 23), jouvre: mot(2, 24),
    // scène 4 : premier livre
    livre1: mot(3, 1), unePage: mot(3, 2), detache: mot(3, 5), senvole: mot(3, 7), et4: mot(3, 8), surnom: mot(3, 10), disparait: mot(3, 11), celui4: mot(3, 12), jeSais: mot(3, 17), entends: mot(3, 21),
    // scène 5 : deuxième et troisième livres
    deux: mot(4, 0), joublie: mot(4, 3), aTable: mot(4, 7), trois: mot(4, 11), leMot: mot(4, 13), il: mot(4, 20), par: mot(4, 22), sais: mot(4, 23), peur: mot(4, 27), mais: mot(4, 29),
    // scène 6 : le fond, le lutrin, la bibliothécaire
    unOuvrage: mot(5, 3), sansTitre: mot(5, 6), je6: mot(5, 8), louvre: mot(5, 9), cette: mot(5, 10), mais6: mot(5, 15), tremblent: mot(5, 18), impossibles: mot(5, 19), biblio: mot(5, 22), dit: mot(5, 26), ilContient: mot(5, 34), taMere: mot(5, 40),
    // scène 7 : le souvenir de l'écriture
    elle: mot(6, 1), quand7: mot(6, 6), pour: mot(6, 10), meme: mot(6, 16), mains: mot(6, 24), tourne: mot(6, 27), derniere: mot(6, 31),
    // scène 8 : la dernière page
    guillemet: mot(7, 2), si: mot(7, 3), regarde: mot(7, 9), tu8: mot(7, 13), racontees: mot(7, 23),
    // scène 9 : le final
    comprends: mot(8, 2), ces: mot(8, 3), perdus: mot(8, 10), ils: mot(8, 11), construit: mot(8, 13), je9: mot(8, 14), histoires9: mot(8, 19), etToi: mot(8, 20), voudrais: mot(8, 30), oublier9: mot(8, 32),
  };
  // les mots de la dernière page (scène 8, mots 3 à 23)
  for (let k = 3; k <= 23; k++) ev[`p${k}`] = mot(7, k);
  // instants dérivés
  ev.prend = ev.jouvre + 0.32; // le livre quitte l'étagère
  ev.page1 = ev.detache - 0.1; // la page du premier livre se détache
  ev.page2 = ev.deux + 0.5;
  ev.page3 = ev.trois + 0.45;
  ev.pageA = ev.chaque - 0.15; // la page de l'accroche
  return ev;
}

// ------------------------------------------------------------------ Projection (cadre 9:16) : mêmes formules pour le décor et les caméras
export type CamL = { pos: V3; look: V3; fov: number };
export function baseCam(cam: CamL): { f: V3; r: V3; u: V3; tf: number } {
  let fx = cam.look[0] - cam.pos[0];
  let fy = cam.look[1] - cam.pos[1];
  let fz = cam.look[2] - cam.pos[2];
  const n = Math.hypot(fx, fy, fz) || 1;
  fx /= n;
  fy /= n;
  fz /= n;
  let rx = -fz;
  let rz = fx;
  const m = Math.hypot(rx, rz) || 1;
  rx /= m;
  rz /= m;
  const u: V3 = [-rz * fy, rz * fx - rx * fz, rx * fy];
  return { f: [fx, fy, fz], r: [rx, 0, rz], u, tf: Math.tan((cam.fov * PI) / 360) };
}
/** Position d'écran (fractions, 0,0 = haut-gauche) d'un point du monde, et sa profondeur. */
export function ecran(cam: CamL, p: V3): [number, number, number] {
  const b = baseCam(cam);
  const v: V3 = [p[0] - cam.pos[0], p[1] - cam.pos[1], p[2] - cam.pos[2]];
  const z = Math.max(0.05, v[0] * b.f[0] + v[1] * b.f[1] + v[2] * b.f[2]);
  const x = v[0] * b.r[0] + v[2] * b.r[2];
  const y = v[0] * b.u[0] + v[1] * b.u[1] + v[2] * b.u[2];
  return [0.5 + x / (z * b.tf * (9 / 16)) / 2, 0.5 - y / (z * b.tf) / 2, z];
}
/** Point du monde situé à la position d'écran (sx, sy), à la distance `d` devant la caméra. */
export function auPoint(cam: CamL, sx: number, sy: number, d: number): V3 {
  const b = baseCam(cam);
  const x = (2 * sx - 1) * d * b.tf * (9 / 16);
  const y = (1 - 2 * sy) * d * b.tf;
  return [cam.pos[0] + b.f[0] * d + b.r[0] * x + b.u[0] * y, cam.pos[1] + b.f[1] * d + b.u[1] * y, cam.pos[2] + b.f[2] * d + b.r[2] * x + b.u[2] * y];
}

// ------------------------------------------------------------------ Les livres tenus par le narrateur
/** Point (monde) du livre tenu devant la poitrine d'un personnage posé en `p`, lacet `ry`, échelle `e`. */
export function pointLivre(p: V3, ry: number, e: number, haut = 1.8, avant = 0.72): V3 {
  return [p[0] + Math.sin(ry) * avant * e, p[1] + haut * e, p[2] + Math.cos(ry) * avant * e];
}
/** Poitrine (monde). */
export const poitrine = (p: V3, ry: number, e: number): V3 => [p[0] + Math.sin(ry) * 0.25 * e, p[1] + 1.55 * e, p[2] + Math.cos(ry) * 0.25 * e];
export type LivreMain = { tenu: boolean; ouv: number; n: number; ancien: boolean };
export function livreMain(T: number, ev: Ev): LivreMain {
  if (T < ev.prend) return { tenu: false, ouv: 0, n: 0, ancien: false };
  if (T < coupe(ev.deux)) return { tenu: true, n: 0, ancien: false, ouv: sm(T, ev.livre1 - 0.15, ev.livre1 + 0.45) * (1 - sm(T, ev.jeSais + 0.5, ev.jeSais + 1.1)) };
  if (T < coupe(ev.trois)) return { tenu: true, n: 1, ancien: false, ouv: sm(T, ev.deux + 0.05, ev.deux + 0.5) * (1 - sm(T, ev.trois - 0.45, ev.trois - 0.15)) };
  if (T < coupe(ev.mais)) return { tenu: true, n: 2, ancien: false, ouv: sm(T, ev.trois + 0.05, ev.trois + 0.5) * (1 - sm(T, ev.peur - 0.1, ev.peur + 0.3)) };
  if (T < coupe(ev.s9)) return { tenu: false, ouv: 0, n: 0, ancien: false };
  return { tenu: true, n: 3, ancien: true, ouv: 1 - sm(T, ev.je9 - 0.3, ev.je9 + 0.5) };
}
export const COULEURS_LIVRES = ["#7A2E1E", "#2F5D43", "#A8742E", "#4A3020"];

/** Le grand livre du lutrin. `feuille` : phase (0 → 1, répétée) d'une page qui tourne ; `mode` : ce que montre la page de droite. */
export type LivreLutrin = { present: boolean; ouv: number; mode: "lignes" | "manuscrit"; feuille: number; tremble: number };
export function livreLutrin(T: number, ev: Ev): LivreLutrin {
  const present = T < coupe(ev.s9);
  const ouv = sm(T, ev.louvre - 0.05, ev.louvre + 0.55);
  const tourne = T > ev.tourne - 0.1 && T < coupe(ev.s8);
  const feuille = tourne ? (((T - ev.tourne + 0.1) / 0.34) % 1) : 0;
  const tremble = sm(T, ev.mais6 - 0.2, ev.tremblent) * (1 - sm(T, ev.s7 - 0.4, ev.s7 + 0.4)) + 0.5 * sm(T, ev.mains - 0.2, ev.mains + 0.2) * (1 - sm(T, ev.tourne, ev.tourne + 0.4));
  return { present, ouv, mode: T >= coupe(ev.s8) ? "manuscrit" : "lignes", feuille, tremble: Math.min(1, tremble) };
}

// ------------------------------------------------------------------ La page qui s'envole
export type PageVol = { p: V3; rot: V3; o: number };
/** `u` : secondes depuis que la page se détache. Elle se soulève (0,7 s) puis s'envole vers `vers` en voletant, et s'efface. */
export function pageVol(u: number, depart: V3, vers: V3, g = 0): PageVol | null {
  if (u < 0 || u > 3.4) return null;
  const k1 = lisse(entre(u, 0, 0.7));
  const w = Math.max(0, u - 0.6);
  const k2 = lisse(entre(w, 0, 2.6));
  const base: V3 = [depart[0], depart[1] + 0.32 * k1, depart[2]];
  const p = mel3(base, vers, k2 * k2 * 0.4 + k2 * 0.6);
  const a = 1 - Math.abs(2 * k2 - 1);
  p[0] += Math.sin(u * 5.3 + g) * 0.42 * a + Math.sin(u * 23) * 0.012 * k1 * (1 - k2);
  p[1] += Math.sin(u * 7.1 + g * 2) * 0.22 * a + Math.sin(k2 * PI) * 0.9;
  p[2] += Math.cos(u * 4.7 + g) * 0.36 * a;
  return { p, rot: [-0.9 + k1 * 0.5 + Math.sin(u * 6.2 + g) * 0.7 * k2, g + u * 1.9 * k2, Math.sin(u * 4.4 + g) * 0.6 * k2], o: 1 - lisse(entre(w, 1.9, 2.75)) };
}
/** Les quatre pages (accroche, livres 1, 2, 3) : instant, départ, arrivée. */
export function pages(ev: Ev): Array<{ t: number; de: V3; vers: V3; g: number }> {
  const d1 = pointLivre(SPOT1, RY1, E_MOI);
  const d2 = pointLivre(SPOT2, RY2, E_MOI);
  const d3 = pointLivre(SPOT3, RY3, E_MOI);
  return [
    { t: ev.pageA, de: [LIVRE_ACCROCHE[0] + 0.35, LIVRE_ACCROCHE[1] + 0.2, LIVRE_ACCROCHE[2]], vers: [LIVRE_ACCROCHE[0] + 0.3, LIVRE_ACCROCHE[1] + 3.6, LIVRE_ACCROCHE[2] - 2.2], g: 0.6 },
    { t: ev.page1, de: d1, vers: [d1[0] + 2.2, d1[1] + 6.4, d1[2] + 0.8], g: 1.7 },
    { t: ev.page2, de: d2, vers: [d2[0] - 2.4, d2[1] + 6.0, d2[2] + 0.6], g: 3.1 },
    { t: ev.page3, de: d3, vers: [d3[0] + 2.2, d3[1] + 6.0, d3[2] + 0.4], g: 4.4 },
  ];
}

// ------------------------------------------------------------------ Les mots perdus (lettres lumineuses qui se défont)
export type MotPerdu = {
  cle: string;
  lignes: string[];
  /** début de l'apparition */
  t0: number;
  /** instant où chaque lettre (ordre de lecture, espaces exclus) commence à s'éteindre */
  tDis: number[];
  /** durée de l'extinction d'une lettre (s) ; défaut 0,85 */
  dDis?: number;
  /** les points de suspension (« COUR… ») : [apparition, extinction], sinon null */
  points: [number, number] | null;
  /** hauteur d'écran du centre du mot (fraction) et part de la largeur d'écran occupée */
  sy: number;
  large: number;
  /** d'où sort le mot : "moi" (la poitrine du narrateur) ou "accroche" (le livre de la table) */
  source: "moi" | "accroche";
};
export const nbLettres = (lignes: string[]) => lignes.join("").replace(/ /g, "").length;
export function motsPerdus(ev: Ev): MotPerdu[] {
  const suite = (n: number, t: number, pas: number) => Array.from({ length: n }, (_, i) => t + i * pas);
  return [
    { cle: "merci", lignes: ["MERCI"], t0: ev.chaque + 0.1, tDis: suite(5, ev.oublier - 0.1, 0.07), dDis: 0.5, points: null, sy: 0.4, large: 0.5, source: "accroche" },
    { cle: "loup", lignes: ["P'TIT LOUP"], t0: ev.et4 - 0.2, tDis: suite(9, ev.disparait + 0.45, 0.11), dDis: 0.65, points: null, sy: 0.17, large: 0.82, source: "moi" },
    { cle: "soupe", lignes: ["À LA SOUPE,", "LES PIRATES !"], t0: ev.joublie - 0.25, tDis: suite(20, ev.aTable - 0.1, 0.045), dDis: 0.6, points: null, sy: 0.17, large: 0.84, source: "moi" },
    { cle: "courage", lignes: ["COURAGE"], t0: ev.leMot - 0.2, tDis: [ev.sais + 0.25, ev.par + 0.75, ev.par + 0.6, ev.par + 0.45, ev.il + 0.3, ev.il + 0.15, ev.il], dDis: 0.55, points: [ev.il + 0.35, ev.sais + 0.3], sy: 0.17, large: 0.8, source: "moi" },
  ];
}

// ------------------------------------------------------------------ Lumière : la bibliothèque s'assombrit (scène 5), puis se dore (scène 9)
/** 0 = lumière chaude du jour ; 1 = sombre et froid (les livres volent ses mots). */
export function sombre(T: number, ev: Ev): number {
  if (T < ev.s4) return 0;
  const monte = 0.3 * sm(T, ev.disparait, ev.jeSais) + 0.7 * sm(T, ev.deux - 0.3, ev.sais);
  const baisse = 1 - 0.55 * sm(T, ev.mais - 0.1, ev.unOuvrage) - 0.3 * sm(T, ev.louvre, ev.louvre + 1.2) - 0.15 * sm(T, ev.s9, ev.s9 + 1);
  return monte * baisse;
}
/** 0 → 1 : la lumière dorée du final. */
export const dore = (T: number, ev: Ev) => 0.25 * sm(T, coupe(ev.s8), ev.si) + 0.75 * sm(T, ev.comprends - 0.2, ev.ces + 1.3);
/** Est-ce l'un des deux souvenirs dorés (la chambre) ? */
export const estSouvenir = (T: number, ev: Ev) => (T >= coupe(ev.celui) && T < coupe(ev.je3)) || (T >= coupe(ev.s7) && T < coupe(ev.mains));
/** Maman s'efface en poussière d'or (fin du second souvenir) : 0 → 1. */
export const mereFond = (T: number, ev: Ev) => sm(T, ev.meme + 0.5, ev.mains - 0.25);

// ------------------------------------------------------------------ Le final : les livres s'ouvrent tout autour
export const NB_VIVANTS = 22;
export const CENTRE_FINAL: V3 = [LUTRIN[0], 0, LUTRIN[2] + 2.2];
export type LivreVivant = { p: V3; ry: number; rx: number; ouv: number; k: number; coul: number };
export function livreVivant(i: number, T: number, ev: Ev): LivreVivant | null {
  const t0 = ev.comprends + 0.15 + i * 0.1;
  if (T < t0) return null;
  const th = ((((i * 3) % 7) - 3) * 24 * PI) / 180;
  const R = R_ABSIDE - 1.0;
  const depart: V3 = [LUTRIN[0] + R * Math.sin(th), 2.2 + ((i * 1.7) % 6.5), LUTRIN[2] - R * Math.cos(th)];
  const phi = -PI / 2 - 0.5 + ((i * 0.618) % 1) * (PI + 1.0) + Math.sin(T * 0.21 + i) * 0.08;
  const r = 4.6 + (i % 3) * 1.9;
  const but: V3 = [CENTRE_FINAL[0] + Math.cos(phi) * r * 0.82, 3.4 + ((i * 0.37) % 1) * 5.8 + Math.sin(T * 0.9 + i * 1.3) * 0.18, CENTRE_FINAL[2] - 1.2 - Math.abs(Math.sin(phi)) * r * 0.9];
  const k = sm(T, t0, t0 + 1.25);
  const p = mel3(depart, but, k);
  p[1] += Math.sin(k * PI) * 0.8;
  return { p, ry: mel(-th, Math.cos(phi) * -0.5, k), rx: mel(0, -0.55 + Math.sin(T * 0.7 + i) * 0.06, k), ouv: sm(T, t0 + 0.45, t0 + 1.3), k, coul: i };
}
/** Les lettres d'or : celles des trois mots perdus (36 lettres). */
export const PHRASES_OR = ["P'TIT LOUP", "À LA SOUPE, LES PIRATES !", "COURAGE"];
/** Contour (repère local du narrateur : x vers sa gauche, y vers le haut) où les lettres d'or viennent se poser : `j` de 0 à n-1. */
const CONTOUR: Array<[number, number]> = [
  [-0.8, -0.05], [-0.92, 1.0], [-1.08, 1.8], [-0.56, 2.02], [-0.7, 2.45], [-0.42, 2.9], [0, 3.02], [0.42, 2.9], [0.7, 2.45], [0.56, 2.02], [1.08, 1.8], [0.92, 1.0], [0.8, -0.05],
];
export function pointContour(j: number, n: number): [number, number] {
  let total = 0;
  const lg: number[] = [];
  for (let i = 0; i < CONTOUR.length - 1; i++) {
    const d = Math.hypot(CONTOUR[i + 1][0] - CONTOUR[i][0], CONTOUR[i + 1][1] - CONTOUR[i][1]);
    lg.push(d);
    total += d;
  }
  let s = (total * (j + 0.5)) / n;
  for (let i = 0; i < lg.length; i++) {
    if (s <= lg[i] || i === lg.length - 1) {
      const k = Math.min(1, s / lg[i]);
      return [mel(CONTOUR[i][0], CONTOUR[i + 1][0], k), mel(CONTOUR[i][1], CONTOUR[i + 1][1], k)];
    }
    s -= lg[i];
  }
  return CONTOUR[0];
}
/** Les histoires qui prennent vie : silhouettes lumineuses (dragon, bateau, loup, étoiles). */
export type Histoire = { type: "dragon" | "bateau" | "loup"; p: V3; s: number; o: number; roulis: number };
export function histoires(T: number, ev: Ev): Histoire[] {
  const c = CENTRE_FINAL;
  const defs: Array<{ type: Histoire["type"]; p: V3; s: number; t: number }> = [
    { type: "dragon", p: [c[0] + 0.2, 7.9, c[2] - 3.0], s: 4.6, t: ev.perdus + 0.2 },
    { type: "bateau", p: [c[0] + 2.75, 5.3, c[2] - 2.0], s: 3.0, t: ev.ils - 0.1 },
    { type: "loup", p: [c[0] - 2.75, 4.9, c[2] - 1.6], s: 2.8, t: ev.ils + 0.3 },
  ];
  return defs.map((d, i) => {
    const k = sm(T, d.t, d.t + 1.3);
    const fin = 1 - 0.0 * T;
    return {
      type: d.type,
      p: [d.p[0] + Math.sin(T * 0.55 + i * 2.1) * 0.35, mel(2.6, d.p[1], k) + Math.sin(T * 0.8 + i) * 0.22, d.p[2]] as V3,
      s: d.s * (0.35 + 0.65 * k),
      o: k * fin,
      roulis: Math.sin(T * 1.1 + i * 1.7) * (d.type === "bateau" ? 0.12 : 0.05),
    };
  });
}

// ------------------------------------------------------------------ Habitants
const W = (t: number, p: V3, mode: Mode = "debout", o: Partial<Etape> = {}): Etape => ({ t, p, mode, ...o });
const pos = (x: number, z: number, y = 0): V3 => [x, y, z];
const stabilise = (e: Etape[]) => e.forEach((x, i) => { if (i > 0 && x.t <= e[i - 1].t) x.t = e[i - 1].t + 0.01; });

export function habitants(mot: Mot): Habitant[] {
  const ev = evenements(mot);
  const H: Habitant[] = [];
  const ajoute = (h: Habitant) => {
    stabilise(h.etapes);
    H.push(h);
  };
  const FIN = 200;
  const stay = (e: Etape[], t: number) => {
    const l = e[e.length - 1];
    if (t > l.t) e.push(W(t, l.p, l.mode, { ry: l.ry, h: l.h }));
  };
  /** Téléportation à l'instant t (au plan qui démarre à t + 0,06). */
  const jump = (e: Etape[], t: number, p: V3, mode: Mode = "debout", o: Partial<Etape> = {}) => {
    stay(e, t - 0.004);
    e.push(W(t - 0.002, p, mode, o));
  };

  // ---- le narrateur
  {
    const e: Etape[] = [W(0, LOIN)];
    // il entre par la grande porte et remonte lentement le tapis
    jump(e, coupe(ev.nef), pos(0, 36.0), "marche");
    e.push(W(ev.etageres - 0.9, pos(0, 22.0), "marche"), W(ev.etageres - 0.2, pos(0, 20.6), "debout", { ry: PI }));
    stay(e, ev.cherche - 0.1);
    e.push(W(ev.cherche - 0.08, pos(0, 20.6), "marche"), W(ev.je3 - 0.3, pos(0, 20.6 - 3.0 * (ev.je3 - 0.3 - ev.cherche + 0.08)), "debout", { ry: PI }));
    // devant l'étagère : il cherche, tire un livre, se tourne vers la nef
    jump(e, coupe(ev.je3), SPOT1, "debout", { ry: PI });
    jump(e, coupe(ev.deux), SPOT2, "debout", { ry: RY2 });
    jump(e, coupe(ev.trois), SPOT3, "debout", { ry: RY3 });
    // « Mais je continue » : il marche vers le fond
    jump(e, coupe(ev.mais), pos(0, -45.5), "marche");
    e.push(W(ev.je6 - 0.25, pos(0, -45.5 - 3.0 * (ev.je6 - 0.25 - ev.mais)), "debout", { ry: PI }));
    jump(e, coupe(ev.je6), AU_LUTRIN, "debout", { ry: PI });
    // le final : il s'est retourné vers la nef, le livre dans les mains
    jump(e, coupe(ev.s9), FINAL, "debout", { ry: 0 });
    stay(e, FIN);
    ajoute({ id: "moi", tenue: T_MOI, etapes: e, graine: 1, echelle: E_MOI });
  }

  // ---- la bibliothécaire : elle veille à l'entrée, puis s'approche du lutrin
  {
    const e: Etape[] = [W(0, pos(3.5, 17.6), "lanterne", { ry: -0.35, objet: "lanterne" })];
    jump(e, coupe(ev.s4), pos(9.2, -56.4), "lanterne", { ry: -1.2, objet: "lanterne" });
    stay(e, ev.biblio - 0.25);
    const de = pos(7.6, -58.2);
    e.push(W(ev.biblio - 0.2, de, "lanterne"), W(ev.biblio - 0.2 + duree(de, BIBLIO_LUTRIN, 3.0), BIBLIO_LUTRIN, "lanterne", { ry: -0.95 }));
    // le final : en retrait, près du lutrin
    jump(e, coupe(ev.s9), [2.5, 0.6, LUTRIN[2] + 0.7], "lanterne", { ry: -0.45, objet: "lanterne" });
    stay(e, FIN);
    ajoute({ id: "biblio", tenue: T_BIBLIO, etapes: e, graine: 2, echelle: 0.98 });
  }

  // ---- cinq lecteurs silencieux
  {
    const L = (i: number, e: Etape[]) => ajoute({ id: `l${i + 1}`, tenue: T_LECTEURS[i], etapes: e, graine: 10 + i, echelle: [1.0, 1.04, 0.94, 1.02, 0.9][i] });
    const e1: Etape[] = [W(0, pos(-0.8, 12.2), "debout", { ry: PI })];
    e1.push(W(ev.lecteurs - 0.3, pos(-0.8, 12.2), "marche"), W(ev.etageres + 0.2, pos(-0.8, 12.2 - 2.4 * (ev.etageres + 0.5 - ev.lecteurs)), "debout", { ry: PI - 0.5 }));
    stay(e1, FIN);
    L(0, e1);
    const e2: Etape[] = [W(0, pos(0.85, 10.4), "debout", { ry: PI })];
    e2.push(W(ev.lecteurs - 0.4, pos(0.85, 10.4), "marche"), W(ev.poches - 0.15, pos(0.85, 10.4 - 2.4 * (ev.poches + 0.25 - ev.lecteurs)), "debout", { ry: PI + 0.35 }));
    stay(e2, FIN);
    L(1, e2);
    L(2, [W(0, pos(-3.3, 2.4), "debout", { ry: -1.9 }), W(FIN, pos(-3.3, 2.4), "debout", { ry: -1.9 })]);
    L(3, [W(0, pos(-6.7, 29.0), "debout", { ry: 0.3 }), W(FIN, pos(-6.7, 29.0), "debout", { ry: 0.3 })]);
    L(4, [W(0, pos(6.75, 23.4), "debout", { ry: -0.25 }), W(FIN, pos(6.75, 23.4), "debout", { ry: -0.25 })]);
  }

  // ---- le souvenir : maman (au chevet, puis à son bureau la nuit) et l'enfant dans son petit lit
  {
    const e: Etape[] = [W(0, MERE_LIT, "assis", { ry: 1.12, h: H_SIEGE })];
    jump(e, ev.s5, MERE_BUREAU, "assis", { ry: 0, h: H_SIEGE, objet: "plume" });
    stay(e, FIN);
    ajoute({ id: "mere", tenue: T_MERE, etapes: e, graine: 30, echelle: 1.0 });
    ajoute({ id: "enfant", tenue: T_ENFANT, etapes: [W(0, ENFANT_LIT, "allonge", { ry: 0, h: 1.5 }), W(FIN, ENFANT_LIT, "allonge", { ry: 0, h: 1.5 })], graine: 31, echelle: E_ENFANT });
  }
  return H;
}
void [alea];

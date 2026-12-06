/**
 * Lieu « cour » (règle n°8, scène indice 8) — repères, ombres (soleil bas à l'ouest), personnages (habitants) et événements calés sur les MOTS
 * (`npx tsx scripts/mots.ts longue-dimanche`, scène 9 = indice 8). Module SANS React (utilisable par les plans).
 * Repère : cour pavée de x, z ∈ [-22, 22] ; mur bas à l'ouest (x = -22) percé d'une porte voûtée : le soleil orange est derrière ; façades à l'est, au nord et au sud ;
 * les ombres tombent vers l'est (+x) et un peu vers le sud (+z). Le lampadaire est en (3, 0, 0) : l'enfant sans ombre est dessous.
 */
import type { V3 } from "../../../../geo";
import type { Tenue } from "../../../../avatar";
import { type Etape, type Habitant, duree } from "../../../../ville/foule";
import { entre, lisse, mel } from "../../../../maths";
import { T_NAR, E_NAR, T_MERE, E_MERE, T_FRERE, E_FRERE, T_NAR_ENFANT, E_NAR_ENFANT } from "../../cast";

type Mot = (s: number, k: number) => number;
export const SC = 8;
export const PI = Math.PI;

export const DEMI = 22;
export const H_MUR_O = 4.5; // mur bas de l'ouest
export const H_FACADE = 14;
export const PORTE_L = 2.2; // demi-largeur de la porte voûtée
export const PORTE_H = 3.6;
/** décalage d'ombre par unité de hauteur (soleil à ~16°) : direction de l'ombre au sol (+x, un peu +z) */
export const K_OMBRE = 3.5;
const DIR_N = Math.hypot(1, 0.16);
export const SH: [number, number] = [(K_OMBRE * 1) / DIR_N, (K_OMBRE * 0.16) / DIR_N];

export const LAMPADAIRE: V3 = [3, 0, 0];
export const POS_ENFANT: V3 = [3.0, 0, 0.8];
export const POS_HOMME: V3 = [17, 0, -4];
export const POS_PERE: V3 = [-9, 0, -3];
export const POS_NAR_FIN: V3 = [0.2, 0, 0.8];
export const POS_NAR_PHOTO: V3 = [0.95, 0, 0.8];
/** la photographie tenue par l'enfant, puis par le narrateur qui la retourne (plan vertical, face à l'ouest) */
export const PHOTO_ENFANT: V3 = [2.3, 1.5, 0.3];
export const PHOTO_NAR: V3 = [1.55, 1.8, 0.8];
export const PHOTO_L = 1.0;
export const PHOTO_H = 1.25;

// ------------------------------------------------------------------ Tenues fixes
export const T_ENFANT_COUR: Tenue = { genre: "figurant", peau: "#E8E4EC", haut: "#E6E1D4", bas: "#B9B4C2", chaussures: "#CFC9D6", cheveux: "#2C2A3A" };
export const E_ENFANT_COUR = 0.74;
export const T_HOMME: Tenue = { genre: "figurant", peau: "#B9B2BE", haut: "#17141C", bas: "#121018", chaussures: "#0C0B10", cheveux: "#17141C", manteau: "#1A1620", feutre: "#15121A" };
export const E_HOMME = 1.18;
export const T_PERE: Tenue = { genre: "figurant", peau: "#E0B08A", haut: "#5A4A6A", bas: "#3A3446", chaussures: "#1E1A24", cheveux: "#5A4030", manteau: "#4A3E5C", feutre: "#3A3046" };
export const T_FILS: Tenue = { genre: "figurant", peau: "#F4C9A6", haut: "#D9A441", bas: "#4F6E8E", chaussures: "#3A2A24", cheveux: "#7A5030" };
export { T_NAR, E_NAR, T_MERE, E_MERE, T_FRERE, E_FRERE, T_NAR_ENFANT, E_NAR_ENFANT };

export function evenements(mot: Mot): Record<string, number> {
  const m = (k: number) => mot(SC, k);
  return {
    cour_s0: m(0),
    cour_ombre: m(11),
    cour_habitants: m(12),
    cour_ombres: m(16),
    cour_identite: m(23),
    cour_homme: m(24),
    cour_fils: m(30),
    cour_jouer: m(31),
    cour_garcon: m(35),
    cour_grandi: m(38),
    cour_pere: m(41),
    cour_perdu: m(44),
    cour_gestes: m(46),
    cour_memoire: m(48),
    cour_perso: m(50),
    cour_arrive: m(52),
    cour_cour: m(58),
    cour_enfant: m(59),
    cour_lampadaire: m(64),
    cour_aucune: m(69),
    cour_demande: m(73),
    cour_mere: m(77),
    cour_montre: m(82),
    cour_photographie: m(84),
    cour_femme: m(87),
    cour_mamere: m(92),
    cour_surphoto: m(94),
    cour_tenait: m(98),
    cour_bras: m(104),
    cour_moi: m(105),
    cour_mais: m(106),
    cour_derriere: m(108),
    cour_deuxieme: m(112),
    cour_jamais: m(114),
    cour_jamais2: m(120),
    cour_su: m(123),
    cour_frere: m(128),
  };
}

// ------------------------------------------------------------------ Géométrie des ombres
export type P2 = [number, number];
/** Enveloppe convexe 2D (x, z) */
export function enveloppe(pts: P2[]): P2[] {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o: P2, a: P2, b: P2) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const bas: P2[] = [];
  for (const q of p) {
    while (bas.length >= 2 && cross(bas[bas.length - 2], bas[bas.length - 1], q) <= 0) bas.pop();
    bas.push(q);
  }
  const haut: P2[] = [];
  for (const q of [...p].reverse()) {
    while (haut.length >= 2 && cross(haut[haut.length - 2], haut[haut.length - 1], q) <= 0) haut.pop();
    haut.push(q);
  }
  bas.pop();
  haut.pop();
  return [...bas, ...haut];
}
/** Ombre portée d'une boîte [x0,x1]×[y0,y1]×[z0,z1] : enveloppe de son emprise décalée à la hauteur basse et à la hauteur haute. */
export function ombreBoite(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number): P2[] {
  const pts: P2[] = [];
  for (const y of [y0, y1]) for (const [x, z] of [[x0, z0], [x1, z0], [x1, z1], [x0, z1]] as P2[]) pts.push([x + SH[0] * y, z + SH[1] * y]);
  return enveloppe(pts);
}
/** Découpe d'un polygone par le rectangle de la cour (Sutherland-Hodgman). */
export function decoupe(poly: P2[], xmin = -DEMI, xmax = DEMI, zmin = -DEMI, zmax = DEMI): P2[] {
  let out = poly;
  const passes: Array<(p: P2) => number> = [(p) => p[0] - xmin, (p) => xmax - p[0], (p) => p[1] - zmin, (p) => zmax - p[1]];
  for (const f of passes) {
    const inp = out;
    out = [];
    for (let i = 0; i < inp.length; i++) {
      const a = inp[i];
      const b = inp[(i + 1) % inp.length];
      const fa = f(a), fb = f(b);
      if (fa >= 0) out.push(a);
      if ((fa >= 0) !== (fb >= 0)) {
        const t = fa / (fa - fb);
        out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
      }
    }
    if (!out.length) return [];
  }
  return out;
}
/** Ombre au sol d'un personnage (quadrilatères allongés : jambes+corps effilés, puis tête) : liste de polygones. `hauteur` = hauteur du personnage (échelle comprise). `etire` allonge l'ombre. */
export function ombrePersonnage(p: V3, echelle: number, etire = 1, large = 1): P2[][] {
  const h = 3.05 * echelle;
  const L = h * etire;
  const ux = SH[0] / K_OMBRE;
  const uz = SH[1] / K_OMBRE; // direction unitaire (approx.)
  const nx = -uz;
  const nz = ux;
  const w0 = 0.46 * echelle * large;
  const w1 = 0.26 * echelle * large;
  const A = (s: number, w: number): P2 => [p[0] + ux * s * K_OMBRE + nx * w, p[2] + uz * s * K_OMBRE + nz * w];
  const corps: P2[] = [A(0, -w0), A(0, w0), A(L * 0.86, w1), A(L * 0.86, -w1)];
  const tete: P2[] = [A(L * 0.82, -w1 * 1.05), A(L * 0.82, w1 * 1.05), A(L, w1 * 1.0), A(L, -w1 * 1.0)];
  return [corps, tete];
}

// ------------------------------------------------------------------ Gestes du père évoqué (de plus en plus lents jusqu'à l'immobilité)
export function amplitudePere(T: number, ev: Record<string, number>): number {
  return 1 - lisse(entre(T, ev.cour_garcon + 0.4, ev.cour_perso + 1.2));
}
/** Taille du fils : petit (jeu dans l'ombre), puis adulte quand « le garçon avait grandi ». */
export function echelleFils(T: number, ev: Record<string, number>): number {
  return mel(0.62, 1.02, lisse(entre(T, ev.cour_garcon, ev.cour_grandi + 0.8)));
}

// ------------------------------------------------------------------ La photographie : position, cap (plan vertical) et retournement
export type EtatPhoto = { visible: boolean; p: V3; ry: number; flip: number; k: number };
/** La photo : cachée, puis tendue par l'enfant (face au narrateur), puis prise et retournée par le narrateur (dos = date manuscrite). flip : 0 = face, 1 = dos. */
export function photo(T: number, ev: Record<string, number>): EtatPhoto {
  const t0 = ev.cour_montre - 0.4;
  if (T < t0) return { visible: false, p: PHOTO_ENFANT, ry: -PI / 2, flip: 0, k: 0 };
  const sort = lisse(entre(T, t0, ev.cour_photographie));
  const prend = lisse(entre(T, ev.cour_jamais2 - 0.6, ev.cour_jamais2 + 0.5));
  const retourne = lisse(entre(T, ev.cour_jamais2 + 0.3, ev.cour_su - 0.3));
  const base: V3 = [mel(PHOTO_ENFANT[0] + 0.45, PHOTO_ENFANT[0], sort), mel(PHOTO_ENFANT[1] - 0.5, PHOTO_ENFANT[1], sort), PHOTO_ENFANT[2]];
  const p: V3 = [mel(base[0], PHOTO_NAR[0], prend), mel(base[1], PHOTO_NAR[1], prend) + 0.07 * Math.sin(retourne * PI), mel(base[2], PHOTO_NAR[2], prend)];
  // le retournement : rotation autour de l'axe vertical (la photo se soulève un peu)
  const ry = -PI / 2 + (PI + 1.4) * retourne + 0.03 * Math.sin(T * 1.7);
  return { visible: true, p, ry, flip: retourne, k: sort };
}

// ------------------------------------------------------------------ Personnages
const ec = (t: number, p: V3, ry: number, extra: Partial<Etape> = {}): Etape => ({ t, p, mode: "debout", ry, ...extra });

export function habitants(mot: Mot): Habitant[] {
  const ev = evenements(mot);
  const t0 = ev.cour_s0;
  // ------------------------------------------------------------- le narrateur : entre par la porte de l'ouest, traverse la cour, s'arrête face à l'enfant
  const V = 3.3;
  const porte: V3 = [-21, 0, 0.8];
  const tArr = ev.cour_enfant + 1.4;
  const tDep = tArr - duree(porte, POS_NAR_FIN, V);
  const nar: Etape[] = [ec(Math.max(t0, tDep), porte, PI / 2), ec(tArr, POS_NAR_FIN, PI / 2)];
  nar.push(ec(ev.cour_jamais - 0.2, POS_NAR_FIN, PI / 2));
  nar.push(ec(ev.cour_jamais + 0.8, POS_NAR_PHOTO, PI / 2));
  nar.push(ec(ev.cour_jamais + 80, POS_NAR_PHOTO, PI / 2));
  // ------------------------------------------------------------- le père évoqué et son fils (le fils joue dans l'ombre du père)
  const pere = [ec(ev.cour_homme - 0.6, POS_PERE, PI / 2), ec(ev.cour_perso + 80, POS_PERE, PI / 2)];
  const fils = [ec(ev.cour_homme - 0.6, [-5.2, 0, -2.5], PI), ec(ev.cour_jouer + 80, [-5.2, 0, -2.5], PI)];
  return [
    { id: "cour.nar", tenue: T_NAR, etapes: nar, graine: 0.3, echelle: E_NAR },
    { id: "cour.enfant", tenue: T_ENFANT_COUR, etapes: [ec(t0 - 1, POS_ENFANT, -PI / 2)], graine: 1.6, echelle: E_ENFANT_COUR, sansClin: true },
    { id: "cour.homme", tenue: T_HOMME, etapes: [ec(t0 - 1, POS_HOMME, -PI / 2)], graine: 2.5, echelle: E_HOMME, sansClin: true },
    { id: "cour.pere", tenue: T_PERE, etapes: pere, graine: 3.4, echelle: 1.05, fantome: true },
    { id: "cour.fils", tenue: T_FILS, etapes: fils, graine: 4.6, echelle: 0.62, fantome: true },
  ];
}

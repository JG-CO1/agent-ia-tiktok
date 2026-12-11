/**
 * « Dans ce cinéma, l'écran garde un spectateur » (projection) — l'histoire, image par image. Fichier PUR (aucun DOM, aucun tsx : chargé par node pour les sons).
 * TOUT est calé sur les mots de la voix : `t(d, scène, k)` = début RÉEL (piste audio) du mot k de la scène, `f(d, scène, k)` = sa fin, `cut(d, s, k)` = l'instant
 * de la coupe qui démarre sur ce mot (début du minutage − 0,06 s). Aucun temps fixe.
 *
 * Quatre lieux : 0 la salle (rangs A→J, scène, écran ; DERRIÈRE l'écran, le décor 3D du film projeté), 1 la cabine du projectionniste (+ l'escalier),
 * 2 l'entrée (rue, marquise, hall, guichet), 3 le couloir des affiches. `acteurs(d, T, lieu)` donne tous les personnages du lieu à l'instant T.
 * Repère de la salle : écran dans le plan z = Z_ECRAN (vers −z), rangs vers +z en gradins, cabine en haut du mur du fond (+z).
 */
import type { Minutage, RecitBlocs } from "../../decoupage";
import type { DonneesConte } from "../lib";
import { F, type Face } from "./toile";
import { G, PI, SIEGE, accable, alea, assis, borne, course, debout, ebloui, fen, k01, leveMain, marche, mel, mixM, mixP, paume, type Mb, type Pose, type V3 } from "./poses";

export type DonneesP = DonneesConte & {
  /** retard de la piste audio sur le minutage (s) */
  dec: number;
  /** [début réel, fin réelle] de chaque mot, par scène */
  mw: Array<Array<[number, number]>>;
  /** débuts réels des scènes */
  sc: number[];
};
export const P_ = (c: { data: unknown }) => c.data as DonneesP;
export function completer(base: DonneesConte, r: RecitBlocs, m: Minutage): DonneesP {
  const dec = -((r as unknown as { decalage_mots?: number }).decalage_mots ?? 0);
  const mw: DonneesP["mw"] = m.scenes.map(() => []);
  for (const w of m.mots) (mw[w.scene] ??= []).push([w.debut + dec, w.fin + dec]);
  const sc = mw.map((l) => l[0]?.[0] ?? 0);
  return { ...base, dec, mw, sc };
}
/** Début réel du mot k de la scène s. */
export const t = (d: DonneesP, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[0] ?? 0;
export const f = (d: DonneesP, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[1] ?? 0;
/** Instant de la coupe d'un plan qui démarre sur le mot [s, k]. */
export const cut = (d: DonneesP, s: number, k: number) => t(d, s, k) - d.dec - 0.06;

// ================================================================== Géométrie de la salle
export const Z_ECRAN = -12.2;
export const ECRAN = { x0: -7, x1: 7, y0: 0.7, y1: 8.4 };
export const SCENE_H = 0.7;
export const Z_SCENE = -9.8;
export const RANGS = "ABCDEFGHIJ";
export const zRang = (r: number) => -5 + 1.6 * r;
export const yRang = (r: number) => 0.2 * r;
export const XS = [1.55, 2.65, 3.75, 4.85, 5.95, 7.05];
/** Hauteur du sol de l'allée centrale (rampe) en z. */
export const yAllee = (z: number) => borne((0.2 * (z + 5.8)) / 1.6, 0, 1.9);
/** Sol à l'endroit (x, z) : scène, avant-scène, allée, gradins. */
export function sol(x: number, z: number): number {
  if (z < Z_SCENE - 0.6) return SCENE_H;
  if (z < Z_SCENE) return z < Z_SCENE - 0.3 ? 0.47 : 0.23;
  if (Math.abs(x) < 0.95) return yAllee(z);
  const r = Math.floor((z + 5.8) / 1.6);
  return r < 0 ? 0 : yRang(Math.min(9, r));
}
/** Siège : rang r (0 = A), colonne signée (+1..+6 à droite de l'allée, −1..−6 à gauche). */
export function siege(r: number, col: number): V3 {
  const x = Math.sign(col) * XS[Math.abs(col) - 1];
  return [x, yRang(r), zRang(r)];
}
export const P_PROJ: V3 = [0, 7.35, 11.1];
export const C_ECRAN: V3 = [0, 4.6, Z_ECRAN];
/** Place du narrateur (et de l'enfant) : rang F, côté allée. */
export const PLACE_F = siege(5, 1);
export const PLACE_PERE = siege(5, 2);
export const PLACE_DAME = siege(2, -2);
export const PLACE_ADO = siege(3, 3);

// ================================================================== Visages et acteurs
export type Role = "narrateur" | "enfant" | "pere" | "projo" | "dame" | "ado" | "spect" | "cowboy" | "guichet";
export type Act = {
  id: string;
  role: Role;
  p: V3;
  ry: number;
  rx?: number;
  ech?: number;
  pose: Pose;
  face: Face;
  ouv?: number;
  /** père : âge 0 (brun) → 1 (gris) */
  age?: number;
  /** désagrégation 0..1 (particules vers l'écran) ; apparition dans le film : `apparition` 0..1 */
  dissous?: number;
  apparition?: number;
  /** illumination par le faisceau 0..1 */
  lueur?: number;
  /** variante de figurant */
  v?: number;
  tient?: "parapluie" | "ombrelle" | "popcorn" | "billet" | "registre";
  /** souvenir (le soir du 12 mars) : silhouette dorée */
  souvenir?: boolean;
};
const N = F("normal", "plat", "droite");
/** Lacet de la tête pour regarder `cible` depuis `p` (personnage tourné de `ry`), borné. */
export function vers(p: V3, ry: number, cible: V3, max = 1.2): number {
  let a = Math.atan2(cible[0] - p[0], cible[2] - p[2]) - ry;
  while (a > PI) a -= 2 * PI;
  while (a < -PI) a += 2 * PI;
  return borne(a, -max, max);
}
/** Inclinaison de la tête (> 0 : vers le bas) pour regarder `cible` depuis une tête à la hauteur `h`. */
export function incline(p: V3, h: number, cible: V3): number {
  const dx = cible[0] - p[0];
  const dz = cible[2] - p[2];
  return borne(Math.atan2(p[1] + h - cible[1], Math.hypot(dx, dz)), -0.6, 0.6);
}
const ac = (id: string, role: Role, p: V3, ry: number, pose: Pose, face: Face = N, o: Partial<Act> = {}): Act => ({ id, role, p, ry, pose, face, ...o });
/** Position le long d'un trajet [instant, point] (linéaire par morceaux) et cap de marche. */
export function trajet(T: number, pts: Array<[number, V3]>): { p: V3; ry: number; v: number } {
  if (T <= pts[0][0]) return { p: pts[0][1], ry: cap(pts[0][1], pts[1][1]), v: 0 };
  for (let i = 1; i < pts.length; i++) {
    const [t1, b] = pts[i];
    const [t0, a] = pts[i - 1];
    if (T <= t1) {
      const k = (T - t0) / Math.max(1e-4, t1 - t0);
      const l = Math.hypot(b[0] - a[0], b[2] - a[2]);
      return { p: [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)], ry: l > 0.01 ? cap(a, b) : NaN, v: l / Math.max(1e-4, t1 - t0) };
    }
  }
  const n = pts.length;
  return { p: pts[n - 1][1], ry: NaN, v: 0 };
}
const cap = (a: V3, b: V3) => Math.atan2(b[0] - a[0], b[2] - a[2]);
/** Pose de marche/course selon la vitesse (u/s) ; phase = distance parcourue. */
function allure(T: number, v: number, g = 0): Pose {
  if (v < 0.15) return debout(T, g);
  if (v > 3.4) return course(T * 9 + g);
  return marche(T * (3.2 + v * 1.1) + g, Math.min(1.25, 0.55 + v * 0.3));
}

// ================================================================== Instants clés
export function ev(d: DonneesP) {
  return {
    // S1 : la dame au parapluie est gardée par l'écran
    s1: t(d, 0, 0),
    viseDame: t(d, 0, 0) + 0.35,
    dissDame: [t(d, 0, 9) - 0.05, t(d, 0, 12) + 0.15] as [number, number],
    vide: t(d, 0, 16),
    retrouve: t(d, 0, 20),
    film1: f(d, 0, 23),
    // S2
    s2: t(d, 1, 0),
    ado: t(d, 1, 12),
    chauds: t(d, 1, 19),
    depuis: t(d, 1, 24),
    personne: t(d, 1, 25),
    generique: t(d, 1, 29),
    // S3
    s3: t(d, 2, 0),
    pere3: t(d, 2, 5),
    disparu: t(d, 2, 6),
    sept: t(d, 2, 12),
    on: t(d, 2, 14),
    parti: t(d, 2, 20),
    // S4
    s4: t(d, 3, 0),
    fond: t(d, 3, 6),
    homme: t(d, 3, 11),
    toujours: t(d, 3, 16),
    vieillit: t(d, 3, 20),
    // S5
    s5: t(d, 4, 0),
    assois: t(d, 4, 1),
    place: t(d, 4, 5),
    lumiere: t(d, 4, 10),
    eteint: t(d, 4, 11),
    faisceau: t(d, 4, 13),
    glisse: t(d, 4, 16),
    visages: t(d, 4, 19),
    approche: t(d, 4, 21),
    // S6
    s6: t(d, 5, 0),
    cabine: t(d, 5, 4),
    projo: t(d, 5, 6),
    ouvre: t(d, 5, 7),
    registre: t(d, 5, 10),
    seance: t(d, 5, 11),
    spectateur: t(d, 5, 15),
    choisi6: t(d, 5, 16),
    enfant6: t(d, 5, 18),
    // S7
    s7: t(d, 6, 0),
    remplace: t(d, 6, 5),
    finPere7: f(d, 6, 8),
    ceSoir: t(d, 6, 9),
    choisi7: t(d, 6, 13),
    papa: t(d, 6, 14),
    leve: t(d, 6, 16),
    marche7: t(d, 6, 19),
    lumiere7: t(d, 6, 22),
    pris: t(d, 6, 26),
    place7: t(d, 6, 28),
    jamais: t(d, 6, 29),
    reste: t(d, 6, 33),
    // S8
    s8: t(d, 7, 0),
    gris: t(d, 7, 10),
    regarde: t(d, 7, 13),
    revient: t(d, 7, 16),
    moi8: t(d, 7, 18),
    papa8: t(d, 7, 19),
    leveMain: t(d, 7, 20),
    detourne: t(d, 7, 27),
    lum8: t(d, 7, 25),
    pose: t(d, 7, 29),
    paume: t(d, 7, 31),
    image: t(d, 7, 33),
    je: t(d, 7, 34),
    mienne: t(d, 7, 37),
    // S9
    s9: t(d, 8, 0),
    vis: t(d, 8, 7),
    finVis: f(d, 8, 7),
    pour: t(d, 8, 8),
    sorti: t(d, 8, 14),
    gen9: t(d, 8, 17),
    et: t(d, 8, 18),
    fin: d.fin,
  };
}
export type Ev = ReturnType<typeof ev>;
const memoEv = new WeakMap<DonneesP, Ev>();
export const E = (d: DonneesP): Ev => {
  let e = memoEv.get(d);
  if (!e) {
    e = ev(d);
    memoEv.set(d, e);
  }
  return e;
};

/** Souvenirs (flash-backs) : guichet (S3) et soir du 12 mars (S7). */
export function souvenir(d: DonneesP, T: number): boolean {
  const e = E(d);
  return (T >= cut(d, 2, 6) && T < cut(d, 2, 14)) || (T >= cut(d, 2, 20) && T < cut(d, 3, 0)) || (T >= cut(d, 6, 9) && T < cut(d, 6, 33)) || (T < 0 && e.s1 > 0);
}
/** Période de la salle : « semaine » (S1–S2), « seance » (S5), « mars » (S7, souvenir), « retour » (S8–S9). */
export function periode(d: DonneesP, T: number): "semaine" | "seance" | "mars" | "retour" {
  if (T < cut(d, 2, 0)) return "semaine";
  if (T < cut(d, 6, 0)) return "seance";
  if (T < cut(d, 6, 33)) return "mars";
  return "retour";
}

// ================================================================== Film projeté (décor derrière l'écran)
export type Film = "western" | "fusee" | "quai" | "generique";
export function film(d: DonneesP, T: number): Film {
  const e = E(d);
  switch (periode(d, T)) {
    case "semaine":
      return T < cut(d, 1, 12) ? "western" : T < cut(d, 1, 24) ? "fusee" : "generique";
    case "seance":
      return "quai";
    case "mars":
      return "western";
    default:
      return T < e.pour + 0.6 ? "quai" : "generique";
  }
}
/** Montée du générique (0..1) par-dessus l'image du film. */
export function generique(d: DonneesP, T: number): number {
  const e = E(d);
  if (periode(d, T) === "semaine") return k01(T, cut(d, 1, 24), cut(d, 1, 24) + 0.4);
  if (periode(d, T) === "retour") return k01(T, e.pour + 0.2, e.pour + 1.2);
  return 0;
}

// ================================================================== Le faisceau
export type Faisceau = {
  /** cône rond (le faisceau qui « choisit ») : cible, rayon au point visé, force 0..1 */
  cible: V3;
  rayon: number;
  rond: number;
  /** pyramide de projection vers l'écran : force 0..1 */
  ecran: number;
  /** tremblement / scintillement de la lampe */
  flicker: number;
};
const tete3 = (p: V3, h = 2.25): V3 => [p[0], p[1] + h, p[2]];
/** Glissement de la cible entre des points [instant, point, rayon] (lissé). */
function glisse(T: number, pts: Array<[number, V3, number]>): { c: V3; r: number } {
  if (T <= pts[0][0]) return { c: pts[0][1], r: pts[0][2] };
  for (let i = 1; i < pts.length; i++) {
    if (T <= pts[i][0]) {
      const [t0, a, ra] = pts[i - 1];
      const [t1, b, rb] = pts[i];
      const k = k01(T, t0, t1);
      return { c: [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)], r: mel(ra, rb, k) };
    }
  }
  const l = pts[pts.length - 1];
  return { c: l[1], r: l[2] };
}
export function faisceau(d: DonneesP, T: number): Faisceau {
  const e = E(d);
  const fl = 0.92 + 0.08 * Math.sin(T * 47.3) * Math.sin(T * 13.1);
  const base: Faisceau = { cible: C_ECRAN, rayon: 4, rond: 0, ecran: 1, flicker: fl };
  switch (periode(d, T)) {
    case "semaine": {
      // S1 : le faisceau quitte l'écran et s'arrête sur la dame (rang C) ; il revient à l'écran pendant qu'elle part en particules
      const dame = tete3(PLACE_DAME, 1.75);
      const g = glisse(T, [[e.s1 - 0.1, C_ECRAN, 4], [e.viseDame + 0.55, dame, 0.85], [e.dissDame[1] + 0.2, dame, 0.85], [e.dissDame[1] + 1.2, C_ECRAN, 4]]);
      const rond = fen(T, e.s1 - 0.2, e.s1 + 0.25, e.dissDame[1] + 0.7, e.dissDame[1] + 1.25);
      return { ...base, cible: g.c, rayon: g.r, rond, ecran: 1 - 0.85 * rond, flicker: fl };
    }
    case "seance": {
      // S5 : la lumière s'éteint, le faisceau descend sur les visages, rang après rang, et approche du rang F
      const v: Array<[number, V3, number]> = [
        [e.faisceau - 0.2, C_ECRAN, 4],
        [e.faisceau + 0.45, tete3(siege(0, -3), 1.75), 0.9],
        [e.glisse + 0.05, tete3(siege(1, 2), 1.75), 0.9],
        [e.glisse + 0.45, tete3(siege(2, -1), 1.75), 0.9],
        [e.visages, tete3(siege(3, 4), 1.75), 0.9],
        [e.visages + 0.45, tete3(siege(4, 2), 1.75), 0.9],
        [e.approche + 0.5, tete3([PLACE_F[0] + 0.15, PLACE_F[1], PLACE_F[2] - 0.55], 1.7), 0.95],
      ];
      const g = glisse(T, v);
      const rond = k01(T, e.faisceau - 0.15, e.faisceau + 0.3);
      return { ...base, cible: g.c, rayon: g.r, rond, ecran: 1 - 0.8 * rond, flicker: fl };
    }
    case "mars": {
      // S7 : sur l'enfant, puis il suit le père qui marche vers l'écran ; il revient à l'écran quand le père s'efface
      const pp = pere7(d, T);
      const g = glisse(T, [[e.ceSoir - 0.3, C_ECRAN, 4], [e.ceSoir + 0.3, tete3(PLACE_F, 1.15), 0.8], [e.marche7 - 0.2, tete3(PLACE_F, 1.15), 0.8], [e.marche7 + 0.25, tete3(pp.p, 2.0), 0.95]]);
      const sur = T > e.marche7 + 0.25 ? { c: tete3(pp.p, 2.0), r: 0.95 } : g;
      const rond = fen(T, e.ceSoir - 0.4, e.ceSoir, e.place7 + 0.3, e.place7 + 1.0);
      return { ...base, cible: sur.c, rayon: sur.r, rond, ecran: 1 - 0.85 * rond, flicker: fl };
    }
    default: {
      // S8 : il revient vers le narrateur ; le père lève la main, la lumière se détourne (vers le plafond) puis regagne l'écran
      const n = narr8(d, T);
      const surLui = tete3(n.p, 2.2);
      const g = glisse(T, [[e.revient - 0.35, C_ECRAN, 4], [e.moi8 + 0.1, surLui, 1.0], [e.lum8, surLui, 1.0], [e.detourne + 0.35, [-6.5, 9.6, 2.5], 1.6], [e.pose, C_ECRAN, 4]]);
      const sur = T > e.moi8 + 0.1 && T < e.lum8 ? { c: surLui, r: 1.0 } : g;
      const rond = fen(T, e.revient - 0.4, e.revient + 0.05, e.detourne + 0.3, e.pose - 0.2);
      return { ...base, cible: sur.c, rayon: sur.r, rond, ecran: 1 - 0.8 * rond, flicker: fl };
    }
  }
}

// ================================================================== Lumière de la salle (appliques) et sièges
/** Intensité des appliques de la salle (1 allumées, ~0 éteintes pendant la projection). */
export function appliques(d: DonneesP, T: number): number {
  const e = E(d);
  switch (periode(d, T)) {
    case "semaine":
      return 0.12 + 0.6 * k01(T, e.depuis, e.depuis + 0.8);
    case "seance":
      return mel(0.75, 0.06, k01(T, e.eteint - 0.15, e.eteint + 0.5));
    case "mars":
      return 0.1;
    default:
      return 0.1 + 0.4 * k01(T, e.pour + 0.6, e.pour + 2.0);
  }
}
/** Assise relevée (0 = baissée / occupée, 1 = relevée) d'un siège [r, col] à l'instant T. */
export function assise(d: DonneesP, T: number, r: number, col: number): number {
  const id = `${r}:${col}`;
  const occ = occupants(d, T).get(id);
  if (occ === undefined) return 1;
  return occ;
}
/** Sièges occupés (valeur = relèvement 0..1 de l'assise) selon la période. */
function occupants(d: DonneesP, T: number): Map<string, number> {
  const e = E(d);
  const m = new Map<string, number>();
  switch (periode(d, T)) {
    case "semaine": {
      for (const s of SPECT_SEMAINE) m.set(`${s.r}:${s.col}`, k01(T, e.personne + s.dt + 0.1, e.personne + s.dt + 0.35));
      m.set("2:-2", k01(T, e.vide + 0.02, e.vide + 0.2)); // la dame : l'assise claque à « vide »
      break;
    }
    case "seance":
      for (const s of SPECT_SEANCE) m.set(`${s.r}:${s.col}`, 0);
      m.set("5:1", 1 - k01(T, e.assois + 0.15, e.assois + 0.45));
      break;
    case "mars":
      for (const s of SPECT_MARS) m.set(`${s.r}:${s.col}`, 0);
      m.set("5:1", 0);
      m.set("5:2", k01(T, e.leve + 0.1, e.leve + 0.3));
      break;
    default:
      break;
  }
  return m;
}

// ================================================================== Figurants
type Fig = { r: number; col: number; v: number; dt: number };
/** Spectateurs de la semaine dernière (S1–S2) ; `dt` = décalage de leur fuite. */
export const SPECT_SEMAINE: Fig[] = [
  { r: 1, col: -3, v: 0, dt: 0.0 },
  { r: 1, col: 2, v: 1, dt: 0.25 },
  { r: 2, col: 1, v: 2, dt: 0.1 },
  { r: 3, col: -1, v: 3, dt: 0.35 },
  { r: 4, col: 4, v: 4, dt: 0.15 },
  { r: 4, col: -4, v: 5, dt: 0.45 },
  { r: 6, col: -2, v: 6, dt: 0.3 },
  { r: 6, col: 3, v: 7, dt: 0.05 },
  { r: 7, col: 1, v: 8, dt: 0.4 },
];
/** Spectateurs de la séance (S5). */
export const SPECT_SEANCE: Fig[] = [
  { r: 0, col: -3, v: 1, dt: 0 },
  { r: 1, col: 2, v: 3, dt: 0 },
  { r: 2, col: -1, v: 5, dt: 0 },
  { r: 3, col: 4, v: 0, dt: 0 },
  { r: 4, col: 2, v: 6, dt: 0 },
  { r: 4, col: -3, v: 8, dt: 0 },
  { r: 7, col: -2, v: 2, dt: 0 },
];
/** Spectateurs du soir du 12 mars (S7, souvenir). */
export const SPECT_MARS: Fig[] = [
  { r: 2, col: -2, v: 4, dt: 0 },
  { r: 3, col: 3, v: 7, dt: 0 },
  { r: 6, col: -1, v: 1, dt: 0 },
  { r: 7, col: 4, v: 2, dt: 0 },
];
/** Un spectateur assis, qui sursaute/se protège quand le faisceau passe sur lui. */
function assisFig(T: number, s: Fig, lum: number, regard: V3 = C_ECRAN): Act {
  const p = siege(s.r, s.col);
  const pose = assis(T, SIEGE, s.v);
  pose.bg = [-0.75, 0.12, -0.7];
  pose.bd = mixM([-0.75, 0.12, -0.7], ebloui(), borne(lum * 1.6));
  pose.tete = [vers(p, PI, regard) * 0.5, -0.12 + 0.25 * lum, 0];
  pose.torse = 0.03 - 0.1 * lum;
  const face = lum > 0.25 ? F("plisse", "inquiet", "serre", [0, -0.4]) : F("normal", alea(s.v) > 0.5 ? "inquiet" : "plat", "droite", [0, -0.3]);
  return ac(`f${s.r}${s.col}`, "spect", p, PI, pose, face, { v: s.v, lueur: lum * 0.6 });
}
/** Lueur du faisceau sur un point (0..1) : distance à l'axe du cône rond. */
export function eclaire(fx: Faisceau, q: V3): number {
  if (fx.rond < 0.05) return 0;
  const a = P_PROJ;
  const b = fx.cible;
  const ab: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const L = Math.hypot(...ab);
  const u: V3 = [ab[0] / L, ab[1] / L, ab[2] / L];
  const aq: V3 = [q[0] - a[0], q[1] - a[1], q[2] - a[2]];
  const s = aq[0] * u[0] + aq[1] * u[1] + aq[2] * u[2];
  if (s < 0) return 0;
  const perp = Math.hypot(aq[0] - s * u[0], aq[1] - s * u[1], aq[2] - s * u[2]);
  const rayon = (fx.rayon * s) / L;
  return fx.rond * (1 - k01(perp, rayon * 0.6, rayon * 1.25));
}

// ================================================================== Trajets des personnages principaux
/** Le père, soir du 12 mars : se lève, passe devant l'enfant, descend l'allée vers l'écran. */
export function pere7(d: DonneesP, T: number): { p: V3; ry: number; v: number } {
  const e = E(d);
  const pF = PLACE_PERE;
  const yA = (z: number): V3 => [0.25, yAllee(z), z];
  const r = trajet(T, [
    [e.leve + 0.35, [pF[0], pF[1], pF[2] - 0.55]],
    [e.marche7 - 0.15, [1.2, pF[1], pF[2] - 0.62]],
    [e.marche7 + 0.35, yA(pF[2] - 0.8)],
    [e.pris + 0.45, yA(-1.2)],
  ]);
  return r;
}
/** Le narrateur, retour en salle (S8–S9) : descend l'allée, monte sur la scène, pose sa paume ; puis remonte. */
export function narr8(d: DonneesP, T: number): { p: V3; ry: number; v: number } {
  const e = E(d);
  const A = (z: number): V3 => [0.15, yAllee(z), z];
  return trajet(T, [
    [e.s8 - 0.3, A(9.6)],
    [e.revient + 0.1, A(1.6)],
    [e.lum8 + 0.2, A(0.2)],
    [e.pose - 0.1, A(-5.6)],
    [e.pose + 0.45, [0.15, 0, -8.9]],
    [e.paume - 0.05, [0.15, 0.47, -9.6]],
    [e.je - 0.15, [0.15, SCENE_H, -11.2]],
    [e.pour + 0.35, [0.15, SCENE_H, -11.2]],
    [e.pour + 0.9, [0.15, SCENE_H, -10.3]],
    [e.pour + 1.5, [0.15, 0.23, -9.5]],
    [e.pour + 2.4, A(-6.0)],
    [e.pour + 6.5, A(6.0)],
  ]);
}
/** Le narrateur à la séance (S5) : descend l'allée et s'assoit rang F. */
function narr5(d: DonneesP, T: number): { p: V3; ry: number; v: number } {
  const e = E(d);
  const pF = PLACE_F;
  return trajet(T, [
    [e.s5 - 0.6, [0.2, yAllee(6.4), 6.4]],
    [e.assois - 0.35, [0.2, yAllee(pF[2] - 0.6), pF[2] - 0.6]],
    [e.assois + 0.05, [pF[0], pF[1], pF[2] - 0.6]],
  ]);
}

// ================================================================== Lieu 0 — la salle
function salle(d: DonneesP, T: number): Act[] {
  const e = E(d);
  const out: Act[] = [];
  const fx = faisceau(d, T);
  const per = periode(d, T);
  if (per === "semaine") {
    // ---- la dame au parapluie : assise rang C, choisie, défaite en particules
    const [d0, d1] = e.dissDame;
    if (T < d1 + 0.2) {
      const p = PLACE_DAME;
      const pose = assis(T, SIEGE, 3);
      const lum = k01(T, e.viseDame - 0.1, e.viseDame + 0.4);
      pose.bg = mixM([-0.8, 0.1, -0.75], [-0.3, 0.2, -0.3], lum);
      pose.bd = mixM([-0.8, 0.1, -0.75], [-1.9, 0.05, -0.2], lum);
      pose.tete = [0, -0.35 * lum, 0];
      pose.y = (pose.y ?? 0) + 0.06 * lum;
      out.push(ac("dame", "dame", p, PI, pose, lum > 0.3 ? F("grand", "haut", "o", [0, -1]) : F("normal", "plat", "droite", [0, -0.2]), { lueur: lum, dissous: k01(T, d0, d1), tient: "ombrelle" }));
    }
    // ---- les autres : assis, puis ils fuient avant le générique
    for (const s of SPECT_SEMAINE) {
      const t0 = e.personne + s.dt;
      if (T < t0) {
        const a = assisFig(T, s, eclaire(fx, tete3(siege(s.r, s.col), 1.75)) * 0.7);
        // ils se tournent vers le fauteuil vide de la dame
        if (T > e.dissDame[0] + 0.4) a.pose.tete = [vers(a.p, PI, PLACE_DAME), 0.1, 0];
        if (T > e.dissDame[0] + 0.4) a.face = F("grand", "inquiet", "o");
        out.push(a);
      } else {
        const p0 = siege(s.r, s.col);
        const xa = Math.sign(p0[0]) * 0.45;
        const r = trajet(T, [
          [t0 + 0.25, [p0[0], p0[1], p0[2] - 0.6]],
          [t0 + 0.25 + Math.abs(p0[0] - xa) / 3.2, [xa, p0[1], p0[2] - 0.6]],
          [t0 + 0.4 + Math.abs(p0[0] - xa) / 3.2 + (10.2 - p0[2]) / 3.4, [xa, yAllee(10.2), 10.2]],
        ]);
        if (r.p[2] > 10.1) continue;
        const pose = T < t0 + 0.25 ? mixP(assis(T, SIEGE, s.v), debout(T, s.v), k01(T, t0, t0 + 0.25)) : allure(T, r.v, s.v);
        out.push(ac(`f${s.r}${s.col}`, "spect", r.p, Number.isNaN(r.ry) ? PI : r.ry, pose, F("grand", "inquiet", "serre"), { v: s.v }));
      }
    }
    // ---- dans le film : cow-boys, la dame (après « retrouve »), l'ado dans le film de fusées
    out.push(...filmActeurs(d, T));
    return out;
  }
  if (per === "seance") {
    const n = narr5(d, T);
    const assisK = k01(T, e.assois - 0.05, e.assois + 0.4);
    const lumN = eclaire(fx, tete3(PLACE_F, 1.75));
    let pose = assisK > 0 ? mixP(debout(T, 1), assis(T, SIEGE, 1), assisK) : allure(T, n.v, 1);
    const ry = assisK > 0.05 ? PI : Number.isNaN(n.ry) ? PI : n.ry;
    if (assisK > 0.9) {
      pose = assis(T, SIEGE, 1);
      pose.bg = [-0.75, 0.12, -0.7];
      pose.bd = [-0.75, 0.12, -0.7];
      // il suit le faisceau des yeux, puis se tasse quand il approche
      const vise = fx.rond > 0.3 ? fx.cible : C_ECRAN;
      pose.tete = [vers(PLACE_F, PI, vise) * 0.8, -0.05 + 0.15 * k01(T, e.visages, e.approche + 0.3), 0];
      pose.torse = -0.08 * k01(T, e.visages, e.approche + 0.4);
      pose.bd = mixM(pose.bd, [-1.3, 0.3, -1.4], k01(T, e.approche, e.approche + 0.5));
    }
    const peur = k01(T, e.glisse, e.glisse + 0.3);
    const face = T < e.lumiere ? F("triste", "triste", "droite", [0, -0.2]) : peur > 0.5 ? F(T > e.approche ? "peur" : "grand", "inquiet", T > e.approche ? "o" : "serre", [0.5, -0.2]) : F("normal", "inquiet", "droite", [0, -0.2]);
    out.push(ac("narrateur", "narrateur", assisK > 0 ? PLACE_F : n.p, ry, pose, face, { lueur: lumN }));
    for (const s of SPECT_SEANCE) {
      const lum = eclaire(fx, tete3(siege(s.r, s.col), 1.75));
      const a = assisFig(T, s, lum, fx.rond > 0.3 ? fx.cible : C_ECRAN);
      out.push(a);
    }
    out.push(...filmActeurs(d, T));
    return out;
  }
  if (per === "mars") {
    // ---- souvenir : l'enfant (rang F), son père, quelques spectateurs ; le faisceau choisit l'enfant, le père prend sa place
    const lumE = eclaire(fx, tete3(PLACE_F, 1.1));
    {
      const pose = assis(T, SIEGE, 2);
      pose.bg = [-0.7, 0.15, -0.6];
      pose.bd = mixM([-0.7, 0.15, -0.6], ebloui(), borne(lumE * 1.4) * 0.7);
      const pp = pere7(d, T);
      const regardePapa = k01(T, e.leve, e.leve + 0.3);
      const cible = T > e.leve ? tete3(pp.p, 2.1) : C_ECRAN;
      pose.tete = [vers(PLACE_F, PI, cible) * mel(0.3, 1, regardePapa), -0.25 * lumE * (1 - regardePapa) - 0.1 * regardePapa, 0];
      const face = T < e.ceSoir + 0.2 ? F("normal", "plat", "droite", [0, -0.3]) : T < e.leve ? F("grand", "inquiet", "o", [0, -1]) : T < e.pris + 0.6 ? F("grand", "inquiet", "o", [0.5, -0.6]) : F("triste", "triste", "triste", [0, -0.3]);
      out.push(ac("enfant", "enfant", PLACE_F, PI, pose, face, { ech: 0.62, lueur: lumE, souvenir: true }));
    }
    {
      const pp = pere7(d, T);
      const debout1 = k01(T, e.leve - 0.05, e.leve + 0.4);
      let pose = assis(T, SIEGE, 4);
      pose.bg = [-0.75, 0.12, -0.7];
      pose.bd = mixM([-0.75, 0.12, -0.7], [-0.9, -0.5, -0.9], k01(T, e.ceSoir, e.ceSoir + 0.3) * (1 - debout1));
      let p = PLACE_PERE;
      let ry = PI;
      if (debout1 > 0) {
        pose = mixP(pose, debout(T, 4), debout1);
        if (T > e.leve + 0.35) {
          p = pp.p;
          ry = Number.isNaN(pp.ry) ? PI : pp.ry;
          if (pp.v > 0.2) pose = allure(T, pp.v, 4);
        }
      }
      // un dernier regard vers son fils, juste avant de s'effacer
      const regard = fen(T, e.lumiere7 + 0.1, e.lumiere7 + 0.35, e.pris + 0.1, e.pris + 0.35);
      pose.tete = [mel(T < e.leve + 0.35 ? vers(PLACE_PERE, PI, tete3(PLACE_F, 1.1)) : 0, 1.0, regard), 0.05, 0];
      const lumP = eclaire(fx, tete3(p, 2.1));
      const face = T < e.leve ? F("grand", "inquiet", "serre", [-0.6, 0]) : regard > 0.3 ? F("doux", "doux", "doux", [0.6, 0]) : F("normal", "fronce", "serre", [0, 0]);
      out.push(ac("pere", "pere", p, ry, pose, face, { age: 0, lueur: Math.max(lumP, k01(T, e.lumiere7, e.pris)), dissous: k01(T, e.pris - 0.05, e.place7 + 0.75), souvenir: true }));
    }
    for (const s of SPECT_MARS) out.push({ ...assisFig(T, s, eclaire(fx, tete3(siege(s.r, s.col), 1.75))), souvenir: true });
    out.push(...filmActeurs(d, T));
    return out;
  }
  // ---- retour (S8–S9) : le narrateur seul dans l'allée ; le père dans le film
  {
    const n = narr8(d, T);
    const lum = eclaire(fx, tete3(n.p, 2.2));
    let pose = allure(T, n.v, 1);
    if (n.v < 0.15) pose = debout(T, 1);
    const ry = Number.isNaN(n.ry) ? PI : T > e.pour + 0.3 && T < e.pour + 0.9 ? mel(PI, 0, k01(T, e.pour + 0.3, e.pour + 0.9)) : n.ry;
    // il regarde l'écran ; ébloui par le faisceau ; sa paume contre l'image
    pose.tete = [0, -0.18 - 0.08 * lum, 0];
    if (lum > 0.1) pose.bd = mixM(pose.bd, ebloui(), borne(lum * 1.5) * 0.8);
    const kPaume = fen(T, e.je - 0.05, e.mienne + 0.2, e.pour + 0.1, e.pour + 0.45);
    pose.bd = mixM(pose.bd, paume(-0.08), kPaume);
    const face =
      T < e.revient ? F("triste", "triste", "droite", [0, -0.2]) : T < e.lum8 + 0.3 ? F("grand", "haut", "o", [0, -0.6]) : T < e.je ? F("grand", "triste", "droite", [0, -0.2]) : T < e.pour ? F("triste", "triste", "doux", [0, -0.2], T > e.vis) : F("doux", "doux", "doux", [0, 0]);
    out.push(ac("narrateur", "narrateur", n.p, T > e.pour + 0.3 && T < e.pour + 0.9 ? ry : ry, pose, face, { lueur: lum }));
  }
  out.push(...filmActeurs(d, T));
  return out;
}

// ================================================================== Les acteurs DU FILM (derrière l'écran)
export const Z_FILM = -15.2;
/** Apparition d'un personnage dans le film : 0 → 1 (lueur qui s'éteint, forme qui se rassemble). */
function filmActeurs(d: DonneesP, T: number): Act[] {
  const e = E(d);
  const out: Act[] = [];
  const fm = film(d, T);
  const y = SCENE_H;
  const gen = generique(d, T);
  if (gen > 0.98) return out;
  if (fm === "western") {
    const cows: Array<[number, number, number]> = [
      [-4.6, -17.2, 0.25],
      [4.2, -18.6, -0.35],
      [-1.8, -21, 0.1],
    ];
    cows.forEach(([x, z, ry], i) => {
      const pose = debout(T, i * 2);
      pose.bg = G.hanche();
      pose.tete = [Math.sin(T * 0.4 + i) * 0.25, 0, 0];
      out.push(ac(`cow${i}`, "cowboy", [x, y, z], ry, pose, F("plisse", "fronce", "droite"), { v: i }));
    });
    if (periode(d, T) === "semaine") {
      // la dame, perdue au milieu des cow-boys, parapluie ouvert
      const app = k01(T, e.retrouve - 0.1, e.film1 - 0.3);
      if (app > 0.01) {
        const pose = debout(T, 3);
        pose.bd = [-2.55, 0.2, -0.5];
        pose.tete = [Math.sin(T * 0.7) * 0.35, -0.05, 0];
        out.push(ac("dameFilm", "dame", [0.6, y, Z_FILM - 0.4], 0.1, pose, F("grand", "inquiet", "o", [Math.sin(T * 0.7) * 0.6, 0]), { apparition: app, tient: "parapluie" }));
      }
    } else {
      // le soir du 12 mars : le père apparaît dans le western quand il s'est effacé
      const app = k01(T, e.place7 + 0.4, e.place7 + 1.2);
      if (app > 0.01) out.push(ac("pereFilm", "pere", [0.4, y, Z_FILM], 0, debout(T, 4), F("doux", "doux", "doux"), { age: 0, apparition: app }));
    }
  } else if (fm === "fusee") {
    const pose = debout(T, 5);
    pose.bg = [-0.3, 0.3, -0.4];
    pose.bd = [-0.3, 0.3, -0.4];
    pose.tete = [-0.25 + Math.sin(T * 0.8) * 0.3, -0.05, 0];
    out.push(ac("adoFilm", "ado", [-1.4, y, Z_FILM + 0.3], 0.2, pose, F("grand", "inquiet", "serre", [0.3, 0])));
  } else if (fm === "quai" && periode(d, T) === "retour") {
    // le père, vieilli, sur le quai du film : il regarde son fils, lève la main, s'approche, pose sa paume contre l'image
    // (sa main GAUCHE contre l'image rejoint la main droite de son fils : x identique, de part et d'autre du plan de l'écran)
    const r = trajet(T, [
      [e.pose - 0.4, [0.15, y, -14.6]],
      [e.paume - 0.1, [0.15, y, -13.15]],
      [e.pour + 0.6, [0.15, y, -13.15]],
      [e.pour + 1.6, [0.15, y, -14.4]],
    ]);
    let pose = r.v > 0.15 ? allure(T, r.v, 4) : debout(T, 4);
    const kMain = fen(T, e.leveMain - 0.1, e.leveMain + 0.25, e.pose - 0.5, e.pose - 0.1);
    pose.bd = mixM(pose.bd, leveMain(), kMain);
    const kP = fen(T, e.paume - 0.35, e.paume + 0.05, e.pour + 0.15, e.pour + 0.5);
    pose.bg = mixM(pose.bg, paume(-0.08), kP);
    pose.tete = [0, -0.06, 0];
    const vis = fen(T, e.vis - 0.03, e.vis + 0.05, e.finVis + 0.12, e.finVis + 0.3);
    const face = T < e.regarde ? F("doux", "triste", "droite") : T < e.leveMain ? F("doux", "doux", "doux") : T < e.lum8 + 0.3 ? F("normal", "fronce", "serre") : vis > 0.5 ? F("doux", "doux", "vis") : T > e.finVis + 0.3 ? F("doux", "doux", "sourire") : F("doux", "triste", "doux");
    out.push(ac("pereFilm", "pere", r.p, 0, pose, face, { age: 1 }));
  }
  // la pellicule : tout ce qui est dans le film est teinté sépia (sauf le père âgé du dernier film, qu'on doit reconnaître à sa veste bleue)
  for (const a of out) if (a.id !== "pereFilm" || (a.age ?? 0) < 1) a.souvenir = true;
  return out;
}

// ================================================================== Lieu 1 — la cabine (et l'escalier)
export const CAB = { desk: [-2.55, 0, 0.75] as V3, registre: [-2.55, 1.12, 0.75] as V3, hublot: [0, 1.95, -3.0] as V3, hublotV: [2.1, 1.75, -3.0] as V3, porte: [2.55, 0, 3.0] as V3 };
function cabine(d: DonneesP, T: number): Act[] {
  const e = E(d);
  const out: Act[] = [];
  // ---- le narrateur : monte l'escalier en courant, entre, s'arrête devant le bureau ; puis (pendant le souvenir) gagne le hublot
  const r = trajet(T, [
    [e.s6 - 0.7, [2.55, -4.1, 9.6]],
    [e.cabine + 0.15, [2.55, 0, 3.7]],
    [e.cabine + 0.45, [2.45, 0, 2.6]],
    [e.projo + 0.5, [-0.2, 0, 1.7]],
    [e.ceSoir + 0.6, [-0.2, 0, 1.7]],
    [e.ceSoir + 1.3, [1.2, 0, 1.3]],
    [e.ceSoir + 2.4, [2.1, 0, -2.15]],
  ]);
  {
    const z = r.p[2];
    // l'escalier : 4,1 u de dénivelé sur 6,1 u
    const p: V3 = z > 3.5 ? [r.p[0], -((z - 3.5) / 6.1) * 4.1, z] : r.p;
    let pose = allure(T, r.v, 1);
    let ry = Number.isNaN(r.ry) ? -PI / 2 : r.ry;
    if (T > e.projo + 0.5 && T < e.ceSoir + 0.6) ry = mel(-PI / 2 - 0.25, -PI / 2 + 0.1, k01(T, e.seance, e.spectateur));
    if (T > e.ceSoir + 2.4) ry = PI;
    if (r.v < 0.15) {
      pose = T > e.jamais - 0.3 ? accable(T, 1) : debout(T, 1);
      pose.tete = T > e.ceSoir + 2.4 ? [0, -0.05, 0] : [0, 0.3, 0];
    }
    if (T > e.jamais - 0.3) {
      pose.bg = [-1.2, 0.2, -1.1];
      pose.tete = [0, -0.02, 0];
    }
    const face = T < e.cabine + 0.4 ? F("peur", "inquiet", "o") : T < e.enfant6 ? F("grand", "inquiet", "droite", [-0.6, 0.5]) : T < e.remplace ? F("grand", "haut", "o", [-0.6, 0.6]) : T < e.ceSoir ? F("grand", "triste", "o", [-0.6, 0.6]) : F("triste", "triste", "serre", [0, -0.1], T > e.reste - 0.2);
    out.push(ac("narrateur", "narrateur", p, ry, pose, face, { lueur: T > e.ceSoir + 2.4 ? 0.35 : 0 }));
  }
  // ---- le projectionniste : règle le projecteur, se retourne, va au bureau, ouvre le registre, montre la ligne
  {
    // derrière son bureau (côté mur), face à la porte : il lève la tête, ouvre le registre et le tourne vers le garçon
    const pose = debout(T, 6);
    pose.torse = 0.14;
    const ry = PI / 2;
    const leve = k01(T, e.projo - 0.05, e.projo + 0.35);
    const ouvre = fen(T, e.ouvre - 0.1, e.ouvre + 0.2, e.ouvre + 0.6, e.ouvre + 0.9);
    const montre = fen(T, e.spectateur - 0.2, e.spectateur + 0.1, e.ceSoir - 0.2, e.ceSoir);
    // mains posées au bord du bureau (jamais sur les lignes du registre)
    pose.bg = mixM([-0.45, 0.35, -0.3], [-1.0, 0.15, -0.35], ouvre);
    pose.bd = mixM([-0.45, -0.35, -0.3], [-0.6, -0.4, -0.4], montre);
    const versLui = vers([-3.6, 0, 0.75], ry, [-0.2, 2.5, 1.7], 0.6);
    pose.tete = [versLui * leve, mel(0.5, 0.05, leve), 0];
    if (T > e.ouvre - 0.1 && T < e.remplace) pose.tete = [versLui * 0.4, 0.35, 0];
    if (T > e.remplace) pose.tete = [versLui, 0.1, 0];
    const face = T < e.projo ? F("mi", "plat", "droite", [0, 0.6]) : T < e.ouvre ? F("plisse", "plat", "droite", [0.2, 0]) : T < e.remplace ? F("mi", "triste", "droite", [0, 0.5]) : F("doux", "triste", "triste", [0.4, 0]);
    out.push(ac("projo", "projo", [-3.6, 0, 0.75], ry, pose, face, { ouv: 0 }));
  }
  return out;
}
/** Ouverture de la couverture du registre (0 fermé → 1 ouvert à plat). */
export const ouvertureRegistre = (d: DonneesP, T: number) => k01(T, E(d).ouvre + 0.05, E(d).ouvre + 0.7);
/** Révélation de la ligne manuscrite « REMPLACÉ PAR : SON PÈRE ». */
export const ligneManuscrite = (d: DonneesP, T: number) => k01(T, E(d).remplace - 0.2, E(d).finPere7 - 0.3);

// ================================================================== Lieu 2 — l'entrée (rue, marquise, hall, guichet)
export const ENT = { guichet: [-5.2, 0, -5.0] as V3, portesSalle: -11.2, facade: 0 };
function entree(d: DonneesP, T: number): Act[] {
  const e = E(d);
  const out: Act[] = [];
  const souv = souvenir(d, T);
  if (!souv) {
    if (T < e.on - 0.3) {
      // S3 : il arrive sur le trottoir et lève les yeux vers l'enseigne
      const r = trajet(T, [
        [e.s3 - 0.4, [7.5, 0, 3.0]],
        [e.pere3 - 0.1, [1.0, 0, 3.0]],
      ]);
      let pose = allure(T, r.v, 1);
      if (r.v < 0.15) {
        pose = debout(T, 1);
        pose.tete = [0, -0.4 * k01(T, e.pere3 - 0.3, e.pere3 + 0.3), 0];
      }
      const ry = r.v > 0.15 ? r.ry : mel(-PI / 2, PI, k01(T, e.pere3 - 0.3, e.pere3 + 0.2));
      out.push(ac("narrateur", "narrateur", r.p, ry, pose, F("triste", "triste", "serre", [0, -0.8])));
    } else if (T < e.s4) {
      // S3 : dans le hall, devant le guichet fermé
      const pose = accable(T, 1);
      pose.tete = [0.2, 0.05, 0];
      out.push(ac("narrateur", "narrateur", [-2.6, 0, -4.4], -PI / 2 - 0.25, pose, F("triste", "triste", "triste", [0, 0])));
    } else {
      // S9 : il traverse le hall et sort ; dernier plan : sur le trottoir, de face, apaisé
      const r = trajet(T, [
        [e.et - 1.1, [0.3, 0, -2.4]],
        [e.et - 0.1, [0.3, 0, 2.4]],
        [e.et + 0.35, [0.3, 0, 3.0]],
      ]);
      let pose = allure(T, r.v, 1);
      if (r.v < 0.15) {
        pose = debout(T, 1);
        pose.tete = [0, -0.25 + 0.25 * k01(T, e.et + 0.4, e.et + 1.4), 0];
      }
      const face = T < e.et ? F("doux", "doux", "doux") : F("doux", "doux", "sourire", [0, 0]);
      out.push(ac("narrateur", "narrateur", r.p, 0, pose, face));
    }
    return out;
  }
  // ---- souvenir : l'enfant et son père au guichet ; puis le père s'éloigne vers la salle, sans se retourner
  const gu: V3 = [-4.0, 0, -5.0];
  if (T < cut(d, 2, 14)) {
    const pose = debout(T, 4);
    pose.bg = [-0.5, -0.4, -0.8]; // main sur l'épaule de l'enfant
    pose.bd = [-1.3, 0.1, -0.3];
    pose.tete = [0.6 * k01(T, e.sept - 0.2, e.sept + 0.2), 0.2, 0];
    out.push(ac("pere", "pere", gu, -PI / 2, pose, F("doux", "doux", "sourire", [0, 0.3]), { age: 0, souvenir: true }));
    const pe = debout(T, 2);
    pe.bd = [-1.55, -0.1, -0.5]; // il tend la main pour le billet
    pe.tete = [0.3, -0.35, 0];
    out.push(ac("enfant", "enfant", [gu[0] + 0.1, 0, gu[2] + 0.75], -PI / 2 + 0.2, pe, F("grand", "haut", "sourire", [0, -0.8]), { ech: 0.62, tient: T > e.sept - 0.4 ? "billet" : undefined, souvenir: true }));
    const pg = debout(T, 5);
    pg.bd = [-1.2, 0.1, -0.4];
    out.push(ac("guichet", "guichet", [ENT.guichet[0] - 0.5, 0, ENT.guichet[2] - 0.7], PI / 2, pg, F("doux", "plat", "sourire", [0, 0.4]), { souvenir: true }));
  } else {
    const r = trajet(T, [
      [e.parti - 0.6, [-1.6, 0, -5.4]],
      [e.s4 + 0.3, [-0.3, 0, -11.3]],
    ]);
    out.push(ac("pere", "pere", r.p, r.ry, allure(T, r.v, 4), N, { age: 0, souvenir: true }));
  }
  return out;
}

// ================================================================== Lieu 3 — le couloir des affiches
export const COULOIR = { xMur: -2.35, zs: [0, -3.8, -7.6, -11.4], y: 2.45 };
function couloir(d: DonneesP, T: number): Act[] {
  const e = E(d);
  const z = 3.0 - 1.35 * Math.max(0, T - (e.s4 - 0.4));
  const pose = marche(T * 4.4, 0.75);
  const p: V3 = [0.65, 0, z];
  const prochaine = COULOIR.zs.find((zz) => zz < z + 1.2) ?? COULOIR.zs[3];
  pose.tete = [vers(p, PI, [COULOIR.xMur, COULOIR.y, prochaine]), -0.05, 0];
  const face = T < e.toujours ? F("normal", "inquiet", "droite", [0.6, 0]) : F("grand", "triste", "o", [0.6, 0]);
  return [ac("narrateur", "narrateur", p, PI, pose, face)];
}

// ================================================================== Accès
const LIEUX = [salle, cabine, entree, couloir];
export function acteurs(d: DonneesP, T: number, lieu: number): Act[] {
  return (LIEUX[lieu] ?? salle)(d, T);
}
export const acteur = (d: DonneesP, T: number, lieu: number, id: string): Act | undefined => acteurs(d, T, lieu).find((a) => a.id === id);
export type { Mb };
void course;
void ebloui;

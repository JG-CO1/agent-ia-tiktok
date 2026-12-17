/**
 * « Dans ce supermarché, un caddie abandonné revient toujours vers son propriétaire » (supermarche) — l'histoire, image par image. Fichier PUR
 * (aucun DOM, aucun tsx : chargé par node pour les sons). TOUT est calé sur les mots de la voix : `t(d, s, k)` = début RÉEL (piste audio) du mot k
 * de la scène s, `cut(d, s, k)` = instant de la coupe du plan qui démarre sur ce mot (minutage − 0,06 s). Aucun temps absolu écrit en dur.
 *
 * Lieux : le PARKING (S1, S2 début, S4 parking), la RUE du voisin (S2 : crépuscule puis nuit), le MAGASIN de jour (S3, S4 chambre froide, S5 début),
 * la COLLINE (S4), le MATIN devant les portes (S4 fin), le MAGASIN le SOIR (S5 → S9, à moitié éteint, la lampe de la caisse 7),
 * le SOUVENIR (S7 : l'entrée du magasin 25 ans plus tôt, en sépia), les ANNÉES (S8 : la caisse 7 au fil des saisons).
 * Le CADDIE n°7 (rouillé, plaque « 7 ») roule SEUL : petites embardées, il s'arrête et repart, il cogne les talons ; il ne s'immobilise
 * vraiment qu'à la fin (S9 « le caddie s'est arrêté »).
 */
import type { Minutage, RecitBlocs } from "../../decoupage";
import type { DonneesConte } from "../lib";
import { F, type Face } from "../projection/toile";
import { ABRI, ARRET7, COL, ECH, FROIDE, PENTE, PORTES, PORTE_V, TABOURET, solColline, type V3 } from "./monde";
import { PI, accroupi, alea, borne, course, debout, fen, hanches, k01, lisse, mainPoignee, mainPoigneeG, marche, mel, mixP, penche, porteBebe, pousse, poussee, quoi, sacs, sursaut, sursautP, assis, type Pose } from "./poses";

export type DonneesS = DonneesConte & {
  /** retard de la piste audio sur le minutage (s) */
  dec: number;
  /** [début réel, fin réelle] de chaque mot, par scène */
  mw: Array<Array<[number, number]>>;
};
export const C_ = (c: { data: unknown }) => c.data as DonneesS;
export function completer(base: DonneesConte, r: RecitBlocs, m: Minutage): DonneesS {
  const dec = -((r as unknown as { decalage_mots?: number }).decalage_mots ?? 0);
  const mw: DonneesS["mw"] = m.scenes.map(() => []);
  for (const w of m.mots) (mw[w.scene] ??= []).push([w.debut + dec, w.fin + dec]);
  return { ...base, dec, mw };
}
/** Début réel du mot k de la scène s. */
export const t = (d: DonneesS, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[0] ?? 0;
export const f = (d: DonneesS, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[1] ?? 0;
/** Instant de la coupe d'un plan qui démarre sur le mot [s, k]. */
export const cut = (d: DonneesS, s: number, k: number) => t(d, s, k) - d.dec - 0.06;

// ================================================================== Instants clés (tous des mots)
export function ev(d: DonneesS) {
  return {
    revient1: t(d, 0, 6),
    vers1: t(d, 0, 8),
    proprio1: t(d, 0, 10),
    meme1: t(d, 0, 11),
    s2: t(d, 1, 0),
    celui2: t(d, 1, 7),
    voisin2: t(d, 1, 10),
    il2: t(d, 1, 16),
    cogne2: t(d, 1, 18),
    porte2: t(d, 1, 21),
    nuit2: t(d, 1, 24),
    s3: t(d, 2, 0),
    un3: t(d, 2, 7),
    rouille3: t(d, 2, 10),
    numero3: t(d, 2, 11),
    sept3: t(d, 2, 12),
    pourtant3: t(d, 2, 13),
    jamais3: t(d, 2, 16),
    vie3: f(d, 2, 22),
    s4: t(d, 3, 0),
    perdre4: t(d, 3, 5),
    enchaine4: t(d, 3, 8),
    parking4: t(d, 3, 10),
    pousse4: t(d, 3, 13),
    colline4: t(d, 3, 18),
    enferme4: t(d, 3, 21),
    froide4: t(d, 3, 25),
    chaque4: t(d, 3, 26),
    portes4: t(d, 3, 32),
    s5: t(d, 4, 0),
    presse5: t(d, 4, 3),
    cognait5: t(d, 4, 6),
    talons5: t(d, 4, 8),
    soir5: t(d, 4, 10),
    pousse5: t(d, 4, 13),
    rayon5: t(d, 4, 19),
    rayon5b: t(d, 4, 21),
    caisse5: t(d, 4, 24),
    sept5: t(d, 4, 26),
    seule5: t(d, 4, 28),
    queue5: t(d, 4, 35),
    s6: t(d, 5, 0),
    vieille6: t(d, 5, 1),
    vu6: t(d, 5, 7),
    pose6: t(d, 5, 12),
    main6: t(d, 5, 14),
    poignee6: t(d, 5, 18),
    murmure6: t(d, 5, 22),
    cest6: t(d, 5, 24),
    laisse6: f(d, 5, 30),
    s7: t(d, 6, 0),
    mere7: t(d, 6, 7),
    rien7: t(d, 6, 11),
    depose7: t(d, 6, 13),
    bebe7: t(d, 6, 15),
    sept7: t(d, 6, 19),
    entree7: t(d, 6, 21),
    famille7: t(d, 6, 24),
    trouve7: t(d, 6, 27),
    ce7: t(d, 6, 28),
    moi7: t(d, 6, 31),
    s8: t(d, 7, 0),
    mais8: t(d, 7, 8),
    vide8: t(d, 7, 14),
    et8: t(d, 7, 15),
    tenait8: t(d, 7, 21),
    pour8: t(d, 7, 25),
    jour8: t(d, 7, 29),
    reviendrait8: t(d, 7, 32),
    s9: t(d, 8, 0),
    main9: t(d, 8, 3),
    sienne9: t(d, 8, 8),
    et9: t(d, 8, 9),
    premiere9: t(d, 8, 12),
    caddie9: t(d, 8, 15),
    arrete9: t(d, 8, 17),
    toi9: t(d, 8, 18),
    pardonne9: t(d, 8, 23),
    fin: d.fin,
  };
}
export type Ev = ReturnType<typeof ev>;
const memoEv = new WeakMap<DonneesS, Ev>();
export const E = (d: DonneesS): Ev => {
  let e = memoEv.get(d);
  if (!e) {
    e = ev(d);
    memoEv.set(d, e);
  }
  return e;
};

// ================================================================== Lieux et lumière
export type Lieu = "parking" | "rueSoir" | "rueNuit" | "magJour" | "colline" | "matin" | "magSoir" | "flash" | "annees";
export function lieu(d: DonneesS, T: number): Lieu {
  if (T < cut(d, 1, 7)) return "parking";
  if (T < cut(d, 1, 16)) return "rueSoir";
  if (T < cut(d, 2, 0)) return "rueNuit";
  if (T < cut(d, 3, 0)) return "magJour";
  if (T < cut(d, 3, 13)) return "parking";
  if (T < cut(d, 3, 21)) return "colline";
  if (T < cut(d, 3, 26)) return "magJour";
  if (T < cut(d, 4, 0)) return "matin";
  if (T < cut(d, 4, 9)) return "magJour";
  if (T < cut(d, 6, 0)) return "magSoir";
  if (T < cut(d, 6, 28)) return "flash";
  if (T < cut(d, 7, 15)) return "magSoir";
  if (T < cut(d, 8, 0)) return "annees";
  return "magSoir";
}
export const dedans = (l: Lieu) => l === "magJour" || l === "magSoir" || l === "annees";
/** S8 : les années à la caisse 7 (0 = il y a longtemps, hiver ; 1 = printemps ; 2 = automne, aujourd'hui). */
export function annee(d: DonneesS, T: number): number {
  if (T < cut(d, 7, 20)) return 0;
  if (T < cut(d, 7, 25)) return 1;
  return 2;
}

// ================================================================== Outils de mouvement
const dirRy = (dx: number, dz: number) => Math.atan2(dx, dz);
export const versP = (a: V3, b: V3) => dirRy(b[0] - a[0], b[2] - a[2]);
type Etape = [number, V3];
/** Trajet par étapes : [instant, position] ; renvoie position, lacet, distance parcourue, et s'il avance. */
function trajet(et: Etape[], T: number, ry0: number): { p: V3; ry: number; s: number; marche: boolean } {
  let s = 0;
  if (T <= et[0][0]) return { p: et[0][1], ry: ry0, s: 0, marche: false };
  for (let i = 1; i < et.length; i++) {
    const [ta, a] = et[i - 1];
    const [tb, b] = et[i];
    const L = Math.hypot(b[0] - a[0], b[2] - a[2]);
    if (T <= tb) {
      const k = borne((T - ta) / Math.max(1e-3, tb - ta));
      const ry = L > 0.05 ? dirRy(b[0] - a[0], b[2] - a[2]) : ry0;
      return { p: [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)], ry, s: s + L * k, marche: L > 0.05 };
    }
    s += L;
  }
  return { p: et[et.length - 1][1], ry: ry0, s, marche: false };
}
/** Étapes réparties à vitesse constante entre t0 et t1. */
function uniforme(pts: V3[], t0: number, t1: number): Etape[] {
  const L: number[] = [0];
  for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][2] - pts[i - 1][2]));
  const tot = L[L.length - 1] || 1;
  return pts.map((p, i) => [t0 + ((t1 - t0) * L[i]) / tot, p]);
}
/** Point d'une ligne brisée à l'abscisse curviligne s (et lacet de la tangente). */
function surLigne(pts: V3[], s: number): { p: V3; ry: number } {
  let r = Math.max(0, s);
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const L = Math.hypot(b[0] - a[0], b[2] - a[2]);
    if (r <= L || i === pts.length - 1) {
      const k = borne(r / Math.max(1e-4, L));
      return { p: [mel(a[0], b[0], k), 0, mel(a[2], b[2], k)], ry: dirRy(b[0] - a[0], b[2] - a[2]) };
    }
    r -= L;
  }
  return { p: pts[0], ry: 0 };
}
const longueur = (pts: V3[]) => pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[2] - pts[i][2]), 0);
/** Lacet de la tête pour regarder `cible` depuis `p` (personnage tourné de `ry`), borné. */
export function vers(p: V3, ry: number, cible: V3, max = 1.2): number {
  let a = Math.atan2(cible[0] - p[0], cible[2] - p[2]) - ry;
  while (a > PI) a -= 2 * PI;
  while (a < -PI) a += 2 * PI;
  return Math.max(-max, Math.min(max, a));
}
/** Angle a → b par le plus court chemin, mélangé de k. */
export function melA(a: number, b: number, k: number): number {
  let x = b - a;
  while (x > PI) x -= 2 * PI;
  while (x < -PI) x += 2 * PI;
  return a + x * k;
}
const bouche = (T: number, a: number, b: number, g = 0) => (T >= a - 0.04 && T < b + 0.04 ? (Math.sin((T - a) * 24 + g) > -0.25 ? 1 : 0) : 0);

// ================================================================== Les caddies
export type Cad = {
  id: string;
  p: V3;
  ry: number;
  /** tangage (> 0 : le nez plonge) */
  rx?: number;
  /** le vieux caddie n°7 (rouillé) ; `neuf` : le même, brillant (souvenir) */
  sept?: boolean;
  neuf?: boolean;
  /** rotation des roues (rad) et orientation des roulettes avant */
  roue: number;
  vire: number;
  bebe?: boolean;
  /** chaîne : point d'ancrage (monde) */
  chaine?: V3;
  cadenas?: boolean;
  /** contenu (variante de courses) */
  courses?: number;
  /** couleur de poignée (caddies neufs) */
  poignee?: string;
};
/** Un caddie qui suit un chemin (étapes), avec des embardées « vivantes » quand il roule seul. */
function cadSur(id: string, et: Etape[], T: number, ry0: number, o: Partial<Cad> & { vivant?: number } = {}): Cad {
  const tj = trajet(et, T, ry0);
  const v = o.vivant ?? 0;
  const lat = tj.marche ? v * 0.09 * Math.sin(tj.s * 2.1 + 0.7) : 0;
  const ry = tj.ry + (tj.marche ? v * 0.07 * Math.sin(tj.s * 2.1) : 0);
  const p: V3 = [tj.p[0] + Math.cos(tj.ry) * lat, tj.p[1], tj.p[2] - Math.sin(tj.ry) * lat];
  const { vivant: _v, ...reste } = o;
  return { id, p, ry, roue: tj.s * 4.4, vire: tj.marche ? 0.25 * v * Math.sin(tj.s * 2.1 + 1.2) : 0, ...reste };
}
/** Petit frémissement du caddie à l'arrêt (« comme un chien qui attend ») ; `k` = force. */
function fremit(c: Cad, T: number, k: number): Cad {
  if (k <= 0.001) return c;
  const a = 0.035 * k * Math.sin(T * 3.1) * (0.6 + 0.4 * Math.sin(T * 0.9));
  return { ...c, p: [c.p[0] + Math.sin(c.ry) * a, c.p[1], c.p[2] + Math.cos(c.ry) * a], ry: c.ry + 0.03 * k * Math.sin(T * 2.3 + 1), roue: c.roue + a * 4.4, vire: 0.35 * k * Math.sin(T * 1.7) };
}
/** Arrêt net (petit recul amorti) à l'instant t0. */
function net(c: Cad, T: number, t0: number, amp = 0.12): Cad {
  const s = sursaut(T, t0, 13, 0.16) * amp;
  return { ...c, p: [c.p[0] - Math.sin(c.ry) * s, c.p[1], c.p[2] - Math.cos(c.ry) * s], rx: (c.rx ?? 0) + s * 0.6 };
}

/** S5 : le chemin du soir (de l'allée transversale jusqu'à la caisse 7) ; le narrateur devant, le caddie derrière. */
const CHEMIN_SOIR: V3[] = [[2.0, 0, -13.4], [17.0, 0, -13.4], [20.4, 0, -10.6], [ARRET7[0], 0, ARRET7[2] + 0.95]];
const L_SOIR = longueur(CHEMIN_SOIR);
function avanceSoir(d: DonneesS, T: number): { s: number; v: number } {
  const e = E(d);
  const t0 = cut(d, 4, 9) + 0.15;
  const t1 = e.caisse5 + 0.55;
  const k = borne((T - t0) / (t1 - t0));
  // départ lent, ça accélère, puis le caddie freine net devant la caisse 7
  const u = k < 0.8 ? 0.72 * Math.pow(k / 0.8, 1.6) : 0.72 + 0.28 * Math.sin(((k - 0.8) / 0.2) * (PI / 2));
  const v = k <= 0 || k >= 1 ? 0 : k < 0.8 ? (1.6 * 0.72 * Math.pow(k / 0.8, 0.6)) / 0.8 / (t1 - t0) : (0.28 * (PI / 2) * Math.cos(((k - 0.8) / 0.2) * (PI / 2))) / 0.2 / (t1 - t0);
  return { s: u * L_SOIR, v: v * L_SOIR };
}

/** Le caddie n°7 (ou null quand il n'est pas là). */
export function caddie7(d: DonneesS, T: number): Cad | null {
  const e = E(d);
  const l = lieu(d, T);
  const S7 = { sept: true };
  // ---------------------------------------------------------------- S3 : il suit le narrateur dans l'allée, s'arrête net quand il se retourne
  if (T >= cut(d, 2, 0) && T < cut(d, 3, 0)) {
    const n = NAR_S3(d, T);
    const gap = 3.4;
    const tStop = e.pourtant3 - 0.35;
    const z = Math.max(n.z, NAR_S3(d, tStop).z) + gap;
    const marcheC = T < tStop;
    let c: Cad = { id: "c7", p: [-5.4 + 0.25 + 0.12 * Math.sin(z * 1.9), 0, z], ry: PI + 0.06 * Math.sin(z * 1.9 + 1), roue: -z * 4.4, vire: marcheC ? 0.2 * Math.sin(z * 1.9 + 2) : 0, ...S7 };
    if (!marcheC) c = net(c, T, tStop, 0.14);
    if (T > tStop + 1.2) c = fremit(c, T, 0.5);
    return c;
  }
  // ---------------------------------------------------------------- S4 : le parking (poussé jusqu'à l'abri), la chaîne
  if (T >= cut(d, 3, 0) && T < cut(d, 3, 13)) {
    const a: V3 = [-1.6, 0, 13.4];
    const b: V3 = [ABRI[0] - 4.85, 0, ABRI[2] - 1.95];
    const c = cadSur("c7", [[cut(d, 3, 0) + 0.1, a], [cut(d, 3, 8) - 0.15, b]], T, versP(a, b), { ...S7, vivant: 0.4 });
    const ch = T >= e.enchaine4 + 0.15;
    // attaché : il tire sur sa chaîne par à-coups
    const tire = ch && T > e.parking4 + 0.6 ? 0.06 * Math.max(0, Math.sin((T - e.parking4) * 9)) * fen(T, e.parking4 + 0.6, e.parking4 + 0.8, 99, 100) : 0;
    const p: V3 = [c.p[0] - Math.sin(c.ry) * tire, 0, c.p[2] - Math.cos(c.ry) * tire];
    return { ...c, p, chaine: ch ? [ABRI[0] - 4.1, 0.75, ABRI[2] - 1.5] : undefined, cadenas: T >= e.parking4 + 0.2 };
  }
  // ---------------------------------------------------------------- S4 : la colline (il dévale la route)
  if (l === "colline") {
    const z0 = 92.2;
    const t0 = e.pousse4 + 0.15;
    const u = Math.max(0, T - t0);
    const s = 0.5 * 5.2 * u * u;
    const z = z0 - s * Math.cos(PENTE);
    const sau = u > 0 ? Math.abs(Math.sin(s * 1.3)) * 0.06 * Math.min(1, u) : 0;
    return { id: "c7", p: [COL.xRoute + 0.25 * Math.sin(s * 0.7) * Math.min(1, u), solColline(z) + 0.06 + sau, z], ry: PI + 0.08 * Math.sin(s * 0.9) * Math.min(1, u), rx: PENTE, roue: s * 4.4, vire: 0.3 * Math.sin(s * 1.1), ...S7 };
  }
  // ---------------------------------------------------------------- S4 : la chambre froide (poussé dedans)
  if (T >= cut(d, 3, 21) && T < cut(d, 3, 26)) {
    const ts = e.enferme4 + 0.15;
    const a = -35.2;
    const k = T < ts ? 0 : 1 - Math.exp(-(T - ts) / 0.32);
    const zPousse = mel(-34.4, a, k01(T, cut(d, 3, 21), ts));
    const z = T < ts ? zPousse : mel(a, -43.0, k);
    return { id: "c7", p: [FROIDE.x + 0.05 * Math.sin(z * 2), 0, z], ry: PI, roue: -z * 4.4, vire: 0.2 * Math.sin(z * 2), ...S7 };
  }
  // ---------------------------------------------------------------- S4 : chaque matin, devant les portes automatiques
  if (l === "matin") {
    // derrière les portes vitrées, il attend ; les portes s'ouvrent, il sort à sa rencontre
    const p0: V3 = [PORTES.x + 0.2, 0, -1.4];
    const kr = lisse(k01(T, e.portes4 + 0.45, e.portes4 + 1.5));
    let c: Cad = { id: "c7", p: [p0[0] + 0.35 * kr, 0, p0[2] + 2.3 * kr], ry: 0.33 * kr, roue: kr * 10, vire: 0.2 * kr, ...S7 };
    // il frétille quand les portes s'ouvrent
    c = fremit(c, T, 0.5 + 1.2 * fen(T, e.portes4 + 0.1, e.portes4 + 0.3, e.portes4 + 0.6, e.portes4 + 0.9));
    return c;
  }
  // ---------------------------------------------------------------- S5 : il accélère, cogne les talons (jour)
  if (T >= cut(d, 4, 0) && T < cut(d, 4, 9)) {
    const n = NAR_S5(d, T);
    return { id: "c7", p: [0.2 + 0.08 * Math.sin(n.zc * 2.3), 0, n.zc], ry: 0.05 * Math.sin(n.zc * 2.3 + 1), roue: n.zc * 4.4, vire: 0.2 * Math.sin(n.zc * 2.3), ...S7 };
  }
  // ---------------------------------------------------------------- S5 : le soir, il le pousse à travers tout le magasin jusqu'à la caisse 7
  if (T >= cut(d, 4, 9) && T < cut(d, 5, 0)) {
    const a = avanceSoir(d, T);
    const q = surLigne(CHEMIN_SOIR, a.s - 0.95);
    let c: Cad = { id: "c7", p: [q.p[0], 0, q.p[2]], ry: q.ry, roue: a.s * 4.4, vire: 0.15 * Math.sin(a.s * 1.7), ...S7 };
    if (T > e.caisse5 + 0.55) c = net({ ...c, ry: 0, p: [ARRET7[0], 0, ARRET7[2]] }, T, e.caisse5 + 0.55, 0.12);
    if (T > e.caisse5 + 1.5) c = fremit(c, T, 0.6);
    return c;
  }
  // ---------------------------------------------------------------- S6 → S9 : à la caisse 7 ; il frémit jusqu'à « s'est arrêté »
  const present = (T >= cut(d, 5, 0) && T < cut(d, 6, 0)) || (T >= cut(d, 6, 28) && T < cut(d, 7, 15)) || T >= cut(d, 8, 0);
  if (present) {
    const base: Cad = { id: "c7", p: [ARRET7[0], 0, ARRET7[2]], ry: 0, roue: 0, vire: 0, ...S7 };
    // le frémissement faiblit quand la main de la caissière se pose ; il reprend un peu, puis cesse pour toujours sur « s'est arrêté »
    const kc = T < e.arrete9 - 0.3 ? mel(0.7, 0.35, k01(T, e.poignee6 - 0.3, e.poignee6 + 0.6)) * (T > e.sienne9 ? mel(1, 0.55, k01(T, e.sienne9, e.premiere9)) : 1) : 0.35 * (1 - k01(T, e.arrete9 - 0.3, e.arrete9 + 0.05));
    return fremit(base, T, kc);
  }
  // ---------------------------------------------------------------- S7 : le souvenir (le caddie 7 neuf et brillant, devant l'entrée)
  if (l === "flash") return { id: "c7", p: SOUV_C7, ry: 0, roue: 0, vire: 0, sept: true, neuf: true, bebe: T >= BEBE_POSE(d) };
  return null;
}
/** Le caddie 7 du souvenir (devant l'entrée, à droite des portes). */
export const SOUV_C7: V3 = [-10.95, 0, 2.6];
export const BEBE_POSE = (d: DonneesS) => E(d).depose7 + 0.55;

/** Les autres caddies (neufs, brillants) : S1 le caddie abandonné qui revient, S2 les clients et celui du voisin, figurants. */
export function autresCaddies(d: DonneesS, T: number): Cad[] {
  const e = E(d);
  const l = lieu(d, T);
  const out: Cad[] = [];
  if (T < cut(d, 1, 0)) {
    // le caddie abandonné : il traverse le parking tout seul et vient toucher les jambes de son propriétaire
    const a: V3 = [6.2, 0, 21.0];
    const b: V3 = [-1.75, 0, 13.0];
    const tb = e.vers1 - 0.02;
    const k = borne(T / tb);
    const u = 1 - Math.pow(1 - k, 1.7);
    const s = u * Math.hypot(b[0] - a[0], b[2] - a[2]);
    const ry = versP(a, b);
    let c: Cad = { id: "c1", p: [mel(a[0], b[0], u) + Math.cos(ry) * 0.1 * Math.sin(s * 2), 0, mel(a[2], b[2], u) - Math.sin(ry) * 0.1 * Math.sin(s * 2)], ry: ry + 0.06 * Math.sin(s * 2.2), roue: s * 4.4, vire: 0.25 * Math.sin(s * 2 + 1), poignee: "#2A6ACB" };
    if (T > tb) c = fremit(net(c, T, tb, 0.18), T, 0.4 * k01(T, tb + 0.6, tb + 1.2));
    out.push(c);
    // une cliente qui entre avec son caddie
    out.push(cadSur("c2", uniforme([[-6.0, 0, 12.5], [-10.8, 0, 6.0], [-13.6, 0, 2.6]], 0, cut(d, 1, 0)), T, PI, { poignee: "#D8402A", courses: 0 }));
  }
  if (l === "parking" && T >= cut(d, 1, 0) && T < cut(d, 1, 7)) {
    // S2 : deux clients rangent leur caddie dans l'abri
    out.push(cadSur("c3", uniforme([[-3.6, 0, 16.4], [ABRI[0] - 3.4, 0, ABRI[2] - 0.7]], cut(d, 1, 0), cut(d, 1, 7) - 0.5), T, PI / 2, { poignee: "#2A6ACB" }));
    out.push(cadSur("c4", uniforme([[-6.0, 0, 21.4], [-1.0, 0, 19.6], [ABRI[0] - 4.2, 0, ABRI[2] + 0.7]], cut(d, 1, 0) + 0.2, cut(d, 1, 7)), T, PI / 2, { poignee: "#D8402A" }));
  }
  if (l === "rueSoir") {
    // le caddie du voisin le suit, à distance, en zigzaguant ; il s'arrête quand le voisin se retourne
    const v = VOISIN_SOIR(d, T);
    const xs = v.x - 3.1;
    const c = { id: "cv", p: [xs, 0, -5.0 + 0.12 * Math.sin(xs * 1.7)] as V3, ry: PI / 2 + 0.08 * Math.sin(xs * 1.7 + 1), roue: xs * 4.4, vire: 0.25 * Math.sin(xs * 1.7 + 2), poignee: "#2A6ACB" };
    out.push(v.arret ? fremit(net(c, T, v.tArret, 0.12), T, 0.4) : c);
  }
  if (l === "rueNuit") {
    // il cogne contre la porte, toute la nuit (puis contre les tibias du voisin)
    const ouvre = k01(T, e.porte2 - 0.15, e.porte2 + 0.25);
    const zPorte = PORTE_V[2] + 0.12 + 0.45 * ouvre;
    const recul = coups(d, T);
    out.push({ id: "cv", p: [PORTE_V[0] + 0.05, 0, zPorte + 0.5 + recul], ry: PI, roue: recul * 4.4, vire: 0.1 * Math.sin(T * 3), poignee: "#2A6ACB" });
  }
  if (l === "magJour") {
    // clients du jour, caddies neufs (traversée de l'allée de devant)
    const t0 = T < cut(d, 3, 0) ? cut(d, 2, 0) : T < cut(d, 4, 0) ? cut(d, 3, 21) : cut(d, 4, 0);
    out.push(cadSur("c5", uniforme([[-17.0, 0, -13.6], [8.0, 0, -12.6]], t0, t0 + 11), T, PI / 2, { poignee: "#D8402A", courses: 1 }));
    out.push(cadSur("c6", uniforme([[12.0, 0, -35.0], [-14.0, 0, -35.4]], t0 - 3, t0 + 11), T, -PI / 2, { poignee: "#2A6ACB", courses: 2 }));
  }
  if (l === "annees" && annee(d, T) === 0) out.push(cadSur("c8", uniforme([[20.4, 0, -12.0], [20.4, 0, -3.0]], cut(d, 7, 15) - 0.4, cut(d, 7, 20) + 0.6), T, 0, { poignee: "#2A6ACB", courses: 2 }));
  return out;
}
/** S2 nuit : recul du caddie (0 = contre la porte) ; un coup toutes les 0,62 s. */
function coups(d: DonneesS, T: number): number {
  const e = E(d);
  const P = 0.62;
  const t0 = cut(d, 1, 16);
  const u = (((T - t0 + 0.42) % P) + P) % P;
  // il recule doucement, puis fonce : choc à u = 0
  return u < 0.08 ? 0.05 * (u / 0.08) : 0.05 + 0.35 * Math.sin(((u - 0.08) / (P - 0.08)) * PI) * (1 - 0.3 * (u > P * 0.7 ? 1 : 0)) * (T > e.porte2 + 0.9 ? 0.6 : 1);
}
/** Instants des chocs du caddie du voisin (pour les sons). */
export function chocsVoisin(d: DonneesS): number[] {
  const out: number[] = [];
  const P = 0.62;
  const t0 = cut(d, 1, 16);
  for (let u = t0 - 0.42 + P; u < cut(d, 2, 0) - 0.05; u += P) if (u >= t0) out.push(u);
  return out;
}

// ================================================================== Acteurs
export type Role = "nar" | "cai" | "mere" | "voisin" | "client" | "vigile" | "employe" | "f";
export type Tient = "sac" | "sacs" | "bebe" | "chaine";
export type Act = {
  id: string;
  role: Role;
  p: V3;
  ry: number;
  ech?: number;
  pose: Pose;
  face: Face;
  ouv?: number;
  v?: number;
  tient?: Tient[];
  /** caissière : 0 = cheveux bruns (le souvenir, les années), 1 = poivre et sel, 2 = gris (aujourd'hui) */
  age?: number;
  /** voisin : robe de chambre (la nuit) */
  robe?: boolean;
};
const ac = (id: string, role: Role, p: V3, ry: number, pose: Pose, face: Face, o: Partial<Act> = {}): Act => ({ id, role, p, ry, pose, face, ech: ECH, ...o });

/** S3 : le narrateur dans l'allée (x = −5,4), vers le fond. */
function NAR_S3(d: DonneesS, T: number): { z: number; marche: boolean; s: number } {
  const e = E(d);
  const t0 = cut(d, 2, 0);
  const t1 = e.pourtant3 - 0.35;
  const z0 = -15.0;
  const z1 = -23.6;
  const k = borne((T - t0) / (t1 - t0));
  const z = mel(z0, z1, k);
  return { z, marche: T > t0 && T < t1, s: (z0 - z) * 1.0 };
}
/** S5 (jour) : le narrateur avance vers l'avant du magasin (x = 0,2), le caddie derrière lui ; `zc` = centre du caddie. */
function NAR_S5(d: DonneesS, T: number): { z: number; zc: number; s: number; coups: number[] } {
  const e = E(d);
  const t0 = cut(d, 4, 0);
  const z = -30 + 1.85 * (T - t0);
  const c1 = e.cognait5 + 0.05;
  const c2 = e.talons5 + 0.22;
  let gap = mel(4.4, 1.25, k01(T, t0 + 0.2, c1 - 0.1));
  for (const c of [c1, c2]) gap -= 0.42 * fen(T, c - 0.16, c, c, c + 0.22);
  if (T > c1) gap = Math.min(gap, 1.25 - 0.42 * fen(T, c2 - 0.16, c2, c2, c2 + 0.22));
  return { z, zc: z - gap, s: (z + 30) * 1.0, coups: [c1, c2] };
}
/** S2 crépuscule : le voisin rentre chez lui (trottoir nord, vers +x) ; il se retourne une fois. */
function VOISIN_SOIR(d: DonneesS, T: number): { x: number; arret: boolean; tArret: number; regarde: number } {
  const e = E(d);
  const t0 = cut(d, 1, 7);
  const tA = e.voisin2 + 0.55;
  const tR = tA + 0.75;
  const v = 1.75;
  const x = 139.0 + v * (Math.min(T, tA) - t0) + v * Math.max(0, T - tR);
  return { x, arret: T > tA && T < tR + 0.35, tArret: tA, regarde: fen(T, tA - 0.1, tA + 0.2, tR - 0.1, tR + 0.2) };
}

const NEUTRE = F("normal", "plat", "droite", [0, 0]);
/** Le narrateur (25 ans : blouson en jean, sweat moutarde, bonnet gris, sac de toile). Voix off : sa bouche ne parle pas. */
function narrateur(d: DonneesS, T: number): Act | null {
  const e = E(d);
  const l = lieu(d, T);
  const SAC: Tient[] = ["sac"];
  // ---------------------------------------------------------------- S3 : il marche, le caddie le suit ; il se retourne, hausse les épaules
  if (T >= cut(d, 2, 0) && T < cut(d, 3, 0)) {
    const n = NAR_S3(d, T);
    const p: V3 = [-5.4 - 0.35, 0, n.z];
    const tStop = e.pourtant3 - 0.35;
    const kt = k01(T, tStop, tStop + 0.55);
    if (n.marche) {
      const pose = marche(n.s * 2.4, 0.85);
      pose.tete = [0.3 * fen(T, e.un3 - 0.3, e.un3, e.un3 + 0.5, e.un3 + 0.9), 0.05, 0];
      return ac("nar", "nar", p, PI, pose, F("normal", "plat", "droite", [0.2, 0]), { tient: SAC });
    }
    let pose = debout(T, 0.3);
    pose = quoi(pose, fen(T, e.jamais3 - 0.35, e.jamais3 + 0.1, e.vie3 + 0.2, e.vie3 + 0.7));
    pose.tete = [0.15 * Math.sin((T - e.jamais3) * 5) * fen(T, e.jamais3, e.jamais3 + 0.2, e.vie3, e.vie3 + 0.3), 0.12, 0];
    const face = T < tStop + 0.3 ? NEUTRE : T < e.jamais3 - 0.3 ? F("grand", "inquiet", "o", [0, 0.3]) : F("mi", "haut", "serre", [0.3, 0.1]);
    return ac("nar", "nar", p, melA(PI, 0.15, kt), pose, face, { tient: SAC });
  }
  // ---------------------------------------------------------------- S4 parking : il pousse le caddie 7 jusqu'à l'abri et l'enchaîne
  if (T >= cut(d, 3, 0) && T < cut(d, 3, 13)) {
    const c = caddie7(d, T)!;
    if (T < cut(d, 3, 8)) {
      const p: V3 = [c.p[0] - Math.sin(c.ry) * 0.95, 0, c.p[2] - Math.cos(c.ry) * 0.95];
      const pose = pousse(marche((T - cut(d, 3, 0)) * 6.2, 0.75), 1);
      return ac("nar", "nar", p, c.ry, pose, F("mi", "fronce", "serre", [0, 0.2]), { tient: SAC });
    }
    // à côté du caddie, accroupi : la chaîne, le cadenas ; puis il se relève, mains sur les hanches
    const pa: V3 = [ABRI[0] - 4.55, 0, ABRI[2] - 3.0];
    const kc = fen(T, e.enchaine4 - 0.25, e.enchaine4 + 0.15, e.parking4 + 0.45, e.parking4 + 0.85);
    let pose = accroupi(T, kc);
    pose = hanches(pose, k01(T, e.parking4 + 0.8, e.parking4 + 1.1));
    const face = T < e.parking4 + 0.6 ? F("mi", "fronce", "serre", [0, 0.5]) : F("plisse", "doux", "sourire", [0, 0.3]);
    return ac("nar", "nar", pa, versP(pa, [ABRI[0] - 4.1, 0, ABRI[2] - 1.5]) - 0.2, pose, face, { tient: kc > 0.2 && T < e.parking4 + 0.4 ? [...SAC, "chaine"] : SAC });
  }
  // ---------------------------------------------------------------- S4 colline : il pousse le caddie du haut de la route
  if (l === "colline") {
    const z = 93.4;
    const p: V3 = [COL.xRoute + 0.1, solColline(z) + 0.06, z];
    const kp = fen(T, e.pousse4 - 0.1, e.pousse4 + 0.15, e.pousse4 + 0.5, e.pousse4 + 0.9);
    let pose = pousse(debout(T, 0.2), 1 - k01(T, e.pousse4 + 0.2, e.pousse4 + 0.6));
    pose = poussee(pose, kp);
    pose = hanches(pose, k01(T, e.pousse4 + 0.9, e.pousse4 + 1.3));
    pose.tete = [0.1 * Math.sin(T * 0.8), 0.25, 0];
    return ac("nar", "nar", p, PI, pose, T < e.pousse4 + 0.6 ? F("mi", "fronce", "serre", [0, 0.4]) : F("plisse", "doux", "sourire", [0, 0.5]), { tient: SAC });
  }
  // ---------------------------------------------------------------- S4 chambre froide : il l'y pousse, referme la porte
  if (T >= cut(d, 3, 21) && T < cut(d, 3, 26)) {
    const ts = e.enferme4 + 0.15;
    const c = caddie7(d, T)!;
    const zPousse = T < ts ? c.p[2] + 0.95 : -34.25;
    const kv = k01(T, ts + 0.2, e.froide4 - 0.3);
    const p: V3 = [mel(FROIDE.x - 0.05, FROIDE.x + 1.05, kv), 0, mel(zPousse, -36.9, kv)];
    let pose = T < ts ? pousse(marche((T - cut(d, 3, 21)) * 6, 0.6), 1) : poussee(debout(T, 0.2), fen(T, ts - 0.05, ts + 0.05, ts + 0.25, ts + 0.45));
    if (T >= ts + 0.4) pose = marche((T - ts) * 5.5, 0.5 * (1 - k01(T, e.froide4 - 0.45, e.froide4 - 0.2)));
    // la porte coulissante : il la tire vers la gauche (bras droit)
    const kd = fen(T, e.froide4 - 0.3, e.froide4 - 0.1, e.froide4 + 0.35, e.froide4 + 0.6);
    pose = { ...pose, bd: kd > 0 ? [-1.3, 0.7 * kd, -0.2] : pose.bd };
    pose = hanches(pose, k01(T, e.froide4 + 0.55, e.froide4 + 0.9));
    const ry = T < ts + 0.4 ? PI : melA(PI, -PI / 2 - 0.4, k01(T, e.froide4 - 0.45, e.froide4 - 0.2) * 0.5);
    return ac("nar", "nar", p, ry, pose, T < e.froide4 ? F("mi", "fronce", "serre", [0, 0.2]) : F("plisse", "doux", "sourire", [0.3, 0.1]), { tient: SAC });
  }
  // ---------------------------------------------------------------- S4 matin : il arrive devant les portes ; le caddie l'attend
  if (l === "matin") {
    const a: V3 = [-6.6, 0, 11.8];
    const b: V3 = [-12.5, 0, 4.6];
    const tA = e.portes4 - 0.25;
    const tj = trajet([[cut(d, 3, 26), a], [tA, b]], T, versP(a, b));
    if (tj.marche) {
      const pose = marche(tj.s * 2.4, 0.8);
      pose.tete = [0, 0.05, 0];
      return ac("nar", "nar", tj.p, tj.ry, pose, F("mi", "plat", "droite", [0, 0]), { tient: SAC });
    }
    const pose = debout(T, 0.3);
    pose.torse = 0.08 * k01(T, tA, tA + 0.5);
    pose.bg = [0.05, 0.04, -0.1];
    pose.bd = [0.05, 0.04, -0.1];
    pose.tete = [0, 0.3 * k01(T, tA, tA + 0.4), 0];
    const ry = melA(versP(a, b), versP(b, [PORTES.x, 0, 1.7]), k01(T, tA - 0.2, tA + 0.3));
    return ac("nar", "nar", tj.p, ry, pose, T < e.portes4 + 0.3 ? F("mi", "plat", "droite", [0, 0.3]) : F("mi", "triste", "triste", [0, 0.4]), { tient: SAC });
  }
  // ---------------------------------------------------------------- S5 jour : il avance, le caddie lui cogne les talons
  if (T >= cut(d, 4, 0) && T < cut(d, 4, 9)) {
    const n = NAR_S5(d, T);
    let pose = marche(n.s * 2.5, 0.85);
    let kS = 0;
    for (const c of n.coups) kS = Math.max(kS, T >= c ? Math.exp(-(T - c) / 0.18) : 0);
    pose = sursautP(pose, kS);
    const kl = k01(T, n.coups[0] + 0.05, n.coups[0] + 0.3);
    pose.tete = [1.1 * kl * (1 - 0.4 * k01(T, n.coups[1] + 0.4, n.coups[1] + 0.8)), 0.05, 0];
    const face = T < n.coups[0] ? F("normal", "plat", "droite", [0, 0]) : F("grand", "haut", "o", [0.6, 0]);
    return ac("nar", "nar", [0.2 + 0.3, 0, n.z], 0, pose, face, { tient: SAC });
  }
  // ---------------------------------------------------------------- S5 soir : le caddie le pousse à travers tout le magasin
  if (T >= cut(d, 4, 9) && T < cut(d, 5, 0)) {
    const a = avanceSoir(d, T);
    const q = surLigne(CHEMIN_SOIR, a.s);
    const arrive = T > E(d).caisse5 + 0.55;
    if (!arrive) {
      const amp = mel(0.7, 1.5, borne(a.v / 6));
      const pose = amp < 1.1 ? marche(a.s * 2.4, amp) : course(a.s * 2.2);
      pose.torse = -0.12;
      pose.bg = [-0.9 - 0.4 * Math.sin(T * 9), 0.6, -0.4];
      pose.bd = [-0.7 + 0.4 * Math.sin(T * 9), 0.7, -0.5];
      pose.tete = [0.9, -0.05, 0];
      return ac("nar", "nar", q.p, q.ry, pose, F("grand", "inquiet", "o", [0.6, 0]), { tient: SAC });
    }
    // arrivé : un pas de déséquilibre, il souffle, regarde la caisse 7
    const k = k01(T, e.caisse5 + 0.55, e.caisse5 + 1.0);
    const p: V3 = [ARRET7[0], 0, ARRET7[2] + 0.95 + 0.3 * k];
    const pose = debout(T, 0.3);
    pose.torse = 0.12 * (1 - k01(T, e.caisse5 + 1.2, e.caisse5 + 2.0));
    pose.tete = [mel(0.9, -0.8, k01(T, e.seule5 - 0.4, e.seule5 + 0.4)), 0.05, 0];
    return ac("nar", "nar", p, 0, pose, F("normal", "inquiet", "o", [-0.4, 0]), { tient: SAC });
  }
  // ---------------------------------------------------------------- S6 : face à la caissière et au caddie
  if (T >= cut(d, 5, 0) && T < cut(d, 6, 0)) {
    const p: V3 = [ARRET7[0], 0, ARRET7[2] + 1.25];
    const kt = k01(T, cut(d, 5, 0), cut(d, 5, 0) + 0.7);
    const pose = debout(T, 0.3);
    const cai = caissiere(d, T)!;
    const ry = melA(0, PI + 0.25, kt);
    pose.tete = [vers(p, ry, cai.p, 0.8) * 0.6, 0.0, 0];
    const face = T < e.poignee6 ? F("normal", "inquiet", "droite", [0, 0]) : T < e.cest6 ? F("grand", "inquiet", "droite", [0, 0]) : F("grand", "triste", "o", [0, 0]);
    return ac("nar", "nar", p, ry, pose, face, { tient: SAC });
  }
  // ---------------------------------------------------------------- S7 (dernier plan) et S8 : il comprend ; il fait le tour du caddie, vient à côté d'elle
  if ((T >= cut(d, 6, 28) && T < cut(d, 7, 15)) || T >= cut(d, 8, 0)) {
    const a: V3 = [ARRET7[0], 0, ARRET7[2] + 1.25];
    const tA = cut(d, 7, 0) + 0.35;
    const tB = cut(d, 7, 8) - 0.2;
    const pts: V3[] = [a, [21.25, 0, ARRET7[2] + 0.55], [21.25, 0, ARRET7[2] - 0.6], NAR_POIGNEE];
    const tj = trajet(uniforme(pts, tA, tB), T, PI + 0.25);
    if (tj.marche) {
      const pose = marche(tj.s * 2.3, 0.65);
      pose.tete = [0.5, 0.1, 0];
      return ac("nar", "nar", tj.p, tj.ry, pose, F("doux", "triste", "droite", [0, 0.2], true), { tient: SAC });
    }
    if (T < tA) {
      // gros plan : il comprend (« Ce bébé, c'était moi »)
      const pose = debout(T, 0.3);
      pose.tete = [0.05 * Math.sin(T * 0.7), -0.05, 0];
      const face = T < e.moi7 - 0.1 ? F("grand", "triste", "o", [0, 0.1]) : F("doux", "triste", "triste", [0, 0.1], true);
      return ac("nar", "nar", a, PI + 0.25, pose, face, { tient: SAC });
    }
    // à côté d'elle, derrière la poignée ; S9 : il pose la main droite à côté de la sienne
    let pose = debout(T, 0.3);
    pose = mainPoignee(pose, k01(T, e.main9 - 0.2, e.sienne9 + 0.1), T, 0);
    const ry = 0;
    pose.tete = [vers(NAR_POIGNEE, ry, CAI_POIGNEE, 1.0) * mel(0.8, 0.3, k01(T, e.et9, e.caddie9)), mel(0.0, 0.25, k01(T, e.main9 - 0.3, e.sienne9)) * (1 - k01(T, e.toi9 - 0.3, e.toi9 + 0.3)), 0];
    const face = T < e.s9 ? F("doux", "triste", "doux", [-0.5, 0], true) : T < e.arrete9 ? F("doux", "doux", "doux", [-0.3, 0.3], true) : F("doux", "doux", "sourire", [-0.4, 0]);
    return ac("nar", "nar", NAR_POIGNEE, ry, pose, face, { tient: SAC });
  }
  return null;
}
/** Places des deux mains sur la poignée (derrière le caddie arrêté, côte à côte, face à +z). */
export const CAI_POIGNEE: V3 = [ARRET7[0] - 0.55, 0, ARRET7[2] - 0.95];
export const NAR_POIGNEE: V3 = [ARRET7[0] + 0.55, 0, ARRET7[2] - 0.95];
/** La caissière regarde l'entrée depuis son tabouret. */
export const RY_ENTREE = versP(TABOURET, [PORTES.x, 0, 0]);

/** La caissière (aujourd'hui ~55 ans : blouse bordeaux, cheveux gris courts, petites lunettes ; S8 : les années). */
function caissiere(d: DonneesS, T: number): Act | null {
  const e = E(d);
  const l = lieu(d, T);
  const assiseP = (g: number): Pose => {
    const p = assis(T, 0.72, g);
    p.bg = [-0.65, 0.05, -0.9];
    p.bd = [-0.55, 0.05, -1.0];
    return p;
  };
  // ---------------------------------------------------------------- S5 soir (fin) et S6 : elle attend, assise ; elle voit le caddie, se lève, pose la main
  if (T >= cut(d, 4, 9) && T < cut(d, 6, 0)) {
    const tLeve = e.vu6 + 0.25;
    const tMarche = tLeve + 0.75;
    const tArr = e.main6 + 0.2;
    const ryC = versP(TABOURET, ARRET7);
    if (T < tLeve) {
      const p = assiseP(0.3);
      const kr = k01(T, e.vu6 - 0.45, e.vu6 + 0.1);
      p.tete = [mel(0, vers(TABOURET, RY_ENTREE, ARRET7, 1.2), k01(T, e.caisse5 + 0.2, e.caisse5 + 0.8)) * (1 - kr), 0.05, 0];
      const face = T < e.caisse5 + 0.4 ? F("mi", "doux", "droite", [0, 0]) : T < e.vu6 - 0.2 ? F("normal", "inquiet", "droite", [0.4, 0]) : F("grand", "haut", "o", [0, 0]);
      return ac("cai", "cai", TABOURET, melA(RY_ENTREE, ryC, kr), p, face, { age: 2 });
    }
    if (T < tMarche) {
      const k = k01(T, tLeve, tMarche);
      const pose = mixP(assiseP(0.3), debout(T, 0.6), k);
      return ac("cai", "cai", TABOURET, ryC, pose, F("grand", "haut", "o", [0, 0]), { age: 2 });
    }
    const pts: V3[] = [TABOURET, [18.45, 0, -7.2], CAI_POIGNEE];
    const tj = trajet(uniforme(pts, tMarche, tArr), T, 0);
    if (tj.marche) {
      const pose = marche(tj.s * 2.6, 0.55);
      pose.torse = 0.08;
      return ac("cai", "cai", tj.p, tj.ry, pose, F("normal", "triste", "o", [0, 0]), { age: 2 });
    }
    let pose = debout(T, 0.6);
    pose.torse = 0.06;
    pose = mainPoigneeG(pose, k01(T, tArr - 0.05, tArr + 0.45));
    const tr = 0.06 * Math.sin(T * 29) * Math.sin(T * 5.3);
    pose.bg = [pose.bg[0] + tr, pose.bg[1], (pose.bg[2] ?? 0) + tr];
    const nar = NAR_S6;
    pose.tete = [vers(CAI_POIGNEE, 0, nar, 1.2) * k01(T, tArr + 0.4, e.murmure6), 0.08, 0];
    const parle = T >= e.cest6 - 0.05 && T < e.laisse6 + 0.05;
    const ouv = bouche(T, e.cest6, e.laisse6, 0.7);
    const face = parle ? F("doux", "triste", "ouvert", [0.4, 0], true) : T > e.laisse6 ? F("doux", "triste", "triste", [0.4, 0], true) : F("doux", "triste", "doux", [0.3, 0.3]);
    return ac("cai", "cai", CAI_POIGNEE, 0, pose, face, { age: 2, ouv });
  }
  // ---------------------------------------------------------------- S8 : les années (assise, elle regarde l'entrée)
  if (l === "annees") {
    const a = annee(d, T);
    const p = assiseP(0.3 + a);
    const g = Math.sin(T * 0.6 + a);
    p.tete = [0.12 * g, 0.02, 0];
    const face = a === 0 ? F("doux", "doux", "droite", [-0.2, 0]) : a === 1 ? F("mi", "doux", "droite", [-0.2, 0.1]) : F("doux", "triste", "droite", [-0.2, 0]);
    return ac("cai", "cai", TABOURET, RY_ENTREE + 0.15 * g, p, face, { age: a === 0 ? 0 : a === 1 ? 1 : 2 });
  }
  // ---------------------------------------------------------------- S7 (gros plan du narrateur), S8 début, S9 : la main sur la poignée
  if ((T >= cut(d, 6, 28) && T < cut(d, 7, 15)) || T >= cut(d, 8, 0)) {
    let pose = debout(T, 0.6);
    pose.torse = 0.06;
    pose = mainPoigneeG(pose, 1);
    const tr = 0.05 * Math.sin(T * 29) * Math.sin(T * 5.3) * (1 - k01(T, e.sienne9, e.premiere9));
    pose.bg = [pose.bg[0] + tr, pose.bg[1], (pose.bg[2] ?? 0) + tr];
    const n = narrateur(d, T);
    pose.tete = [n ? vers(CAI_POIGNEE, 0, n.p, 1.2) * mel(1, 0.4, k01(T, e.et9, e.caddie9)) : 0, mel(0.08, 0.25, k01(T, e.main9 - 0.3, e.sienne9)) * (1 - k01(T, e.toi9 - 0.3, e.toi9 + 0.3)), 0];
    const face = T < e.s9 ? F("doux", "triste", "doux", [0.4, 0], true) : T < e.arrete9 ? F("doux", "doux", "doux", [0.3, 0.3], true) : F("doux", "doux", "sourire", [0.4, 0]);
    return ac("cai", "cai", CAI_POIGNEE, 0, pose, face, { age: 2 });
  }
  return null;
}
const NAR_S6: V3 = [ARRET7[0], 0, ARRET7[2] + 1.25];

/** La jeune mère du souvenir (la caissière 25 ans plus tôt : cheveux bruns, manteau beige usé, écharpe). */
function mere(d: DonneesS, T: number): Act | null {
  if (lieu(d, T) !== "flash") return null;
  const e = E(d);
  const place: V3 = [SOUV_C7[0] + 0.95, 0, SOUV_C7[2] - 0.05];
  const ryC = -PI / 2;
  const tArr = t(d, 6, 9) + 0.05;
  const kD = k01(T, e.depose7 - 0.15, BEBE_POSE(d));
  const tBis = e.bebe7 + 0.35;
  const kB = fen(T, tBis, tBis + 0.35, tBis + 0.75, tBis + 1.05);
  const tPart = e.entree7 + 0.15;
  if (T < tArr) {
    const a: V3 = [-6.8, 0, 7.6];
    const tj = trajet([[cut(d, 6, 0) - 0.2, a], [tArr, place]], T, ryC);
    const pose = porteBebe(marche(tj.s * 2.4, 0.6), 1);
    return ac("mere", "mere", tj.p, tj.marche ? tj.ry : ryC, pose, F("triste", "triste", "triste", [0, 0.6]), { tient: ["bebe"] });
  }
  if (T < tPart) {
    let pose = debout(T, 0.4);
    pose = porteBebe(pose, 1 - kD);
    pose = mixP(pose, { ...pose, torse: 0.42, bg: [-1.2, -0.1, -0.5], bd: [-1.2, -0.1, -0.5], tete: [0, 0.4, 0] }, fen(T, e.depose7 - 0.15, BEBE_POSE(d) - 0.2, BEBE_POSE(d), BEBE_POSE(d) + 0.3));
    pose = penche(pose, kB, 0.7);
    const tient: Tient[] = T < BEBE_POSE(d) ? ["bebe"] : [];
    const face = T < tBis ? F("triste", "triste", "triste", [0, 0.6], T > e.depose7) : F("ferme", "triste", "doux", [0, 0.5], true);
    return ac("mere", "mere", place, ryC, pose, face, { tient });
  }
  // elle s'éloigne vers le parking en se retournant deux fois
  const b: V3 = [-5.6, 0, 10.6];
  const tj = trajet([[tPart, place], [cut(d, 6, 28) + 0.6, b]], T, versP(place, b));
  const pose = marche(tj.s * 2.3, 0.6);
  pose.bd = [-0.9, -0.3, -1.9];
  const r = Math.max(fen(T, tPart + 0.5, tPart + 0.8, tPart + 1.3, tPart + 1.6), fen(T, e.trouve7 - 0.1, e.trouve7 + 0.2, e.ce7, e.ce7 + 0.4));
  pose.tete = [r * vers(tj.p, tj.ry, SOUV_C7, 1.5), 0.1, 0];
  return ac("mere", "mere", tj.p, tj.ry, pose, F("triste", "triste", "triste", [r > 0.5 ? 0.6 : 0, 0.3], true));
}

/** Le voisin (S2) : moustache ; le soir veste verte et sacs de courses ; la nuit robe de chambre et pyjama. */
function voisin(d: DonneesS, T: number): Act | null {
  const e = E(d);
  const l = lieu(d, T);
  if (l === "rueSoir") {
    const v = VOISIN_SOIR(d, T);
    let pose = v.arret ? debout(T, 0.2) : marche(v.x * 2.4, 0.75);
    pose = sacs(pose);
    pose.tete = [2.0 * v.regarde, 0.05, 0];
    return ac("voisin", "voisin", [v.x, 0, -5.0], PI / 2, pose, v.regarde > 0.3 ? F("grand", "inquiet", "droite", [0.5, 0]) : F("mi", "plat", "droite", [0, 0]), { tient: ["sacs"] });
  }
  if (l === "rueNuit") {
    const ouvre = k01(T, e.porte2 - 0.15, e.porte2 + 0.25);
    if (ouvre <= 0) return null;
    const p: V3 = [PORTE_V[0] + 0.05, 0, PORTE_V[2] + 0.05 + 0.35 * ouvre];
    let pose = hanches(debout(T, 0.3), k01(T, e.porte2 + 0.2, e.porte2 + 0.5));
    const kS = coupsNuitApres(d, T);
    pose = sursautP(pose, kS);
    pose.tete = [0, 0.35 * k01(T, e.porte2 + 0.2, e.porte2 + 0.6), 0];
    return ac("voisin", "voisin", p, 0, pose, kS > 0.2 ? F("grand", "haut", "o", [0, 0.4]) : F("mi", "fronce", "serre", [0, 0.5]), { robe: true });
  }
  return null;
}
/** Le voisin sursaute à chaque coup après l'ouverture de la porte. */
function coupsNuitApres(d: DonneesS, T: number): number {
  const e = E(d);
  let k = 0;
  for (const c of chocsVoisin(d)) if (c > e.porte2 + 0.2 && T >= c) k = Math.max(k, Math.exp(-(T - c) / 0.2));
  return k;
}

/** Figurants : le client de S1, la cliente qui entre, les clients de S2, le vigile, l'employé qui range. */
function figurants(d: DonneesS, T: number): Act[] {
  const e = E(d);
  const l = lieu(d, T);
  const out: Act[] = [];
  const pousseur = (c: Cad | undefined, id: string, role: Role, v: number) => {
    if (!c) return;
    const p: V3 = [c.p[0] - Math.sin(c.ry) * 0.95, 0, c.p[2] - Math.cos(c.ry) * 0.95];
    out.push(ac(id, role, p, c.ry, pousse(marche(c.roue * 0.55, 0.7), 1), F("normal", "plat", "droite", [0, 0]), { v }));
  };
  const cads = autresCaddies(d, T);
  const cad = (id: string) => cads.find((c) => c.id === id);
  if (T < cut(d, 1, 0)) {
    // le propriétaire du caddie abandonné, qui charge son coffre ; le caddie lui touche les jambes : il sursaute, se retourne
    const tb = e.vers1 - 0.02;
    const cli: V3 = [-2.2, 0, 12.15];
    let pose = debout(T, 0.5);
    const u = (T * 0.9) % 1;
    pose.bg = [-1.05 - 0.35 * Math.sin(u * PI), -0.05, -0.55];
    pose.bd = [-1.05 - 0.35 * Math.sin(u * PI), -0.05, -0.55];
    pose.torse = 0.25;
    const kS = T >= tb ? Math.exp(-(T - tb) / 0.22) : 0;
    const kt = k01(T, tb + 0.15, tb + 0.6);
    pose = mixP(pose, debout(T, 0.5), kt);
    pose = sursautP(pose, kS);
    pose.tete = [0, mel(0.2, 0.3, kt), 0];
    const face = T < tb ? F("mi", "plat", "droite", [0, 0.5]) : T < tb + 0.7 ? F("grand", "haut", "o", [0, 0]) : F("normal", "haut", "doux", [0, 0.4]);
    out.push(ac("cli", "client", cli, melA(PI, versP(cli, [-1.75, 0, 13.0]), kt), pose, face, { v: 0 }));
    pousseur(cad("c2"), "f1", "f", 1);
  }
  if (l === "parking" && T >= cut(d, 1, 0) && T < cut(d, 1, 7)) {
    pousseur(cad("c3"), "f2", "f", 2);
    pousseur(cad("c4"), "f3", "f", 3);
    // le vigile, bras croisés, hoche la tête
    const pose = debout(T, 0.1);
    pose.bg = [-0.9, -0.55, -1.7];
    pose.bd = [-0.9, -0.55, -1.7];
    pose.tete = [0.3 + 0.15 * Math.sin(T * 1.3), 0.1 + 0.08 * Math.sin(T * 4), 0];
    out.push(ac("vig", "vigile", [2.0, 0, 22.2], versP([2.0, 0, 22.2], ABRI), pose, F("mi", "fronce", "droite", [0.2, 0.3])));
  }
  if (l === "magJour") {
    pousseur(cad("c5"), "f4", "f", 4);
    pousseur(cad("c6"), "f5", "f", 5);
    // l'employé qui range un rayon (bras qui montent et descendent)
    const x = T < cut(d, 4, 0) ? -7.15 : -1.45;
    const z = T < cut(d, 4, 0) ? -28.5 : -19.5;
    const pose = debout(T, 0.2);
    const u = Math.sin(T * 3.1);
    pose.bd = [-1.6 - 0.5 * Math.max(0, u), -0.05, -0.4];
    pose.bg = [-0.6, 0.05, -0.8];
    pose.tete = [0, -0.15 * Math.max(0, u), 0];
    out.push(ac("emp", "employe", [x, 0, z], -PI / 2, pose, F("mi", "plat", "droite", [-0.3, -0.2])));
  }
  if (l === "annees" && annee(d, T) === 0) pousseur(cad("c8"), "f6", "f", 6);
  return out;
}

/** Tous les personnages présents à l'instant T. */
export function acteurs(d: DonneesS, T: number): Act[] {
  const out: Act[] = [];
  for (const a of [narrateur(d, T), caissiere(d, T), mere(d, T), voisin(d, T)]) if (a) out.push(a);
  out.push(...figurants(d, T));
  return out;
}
export const acteur = (d: DonneesS, T: number, id: string): Act | undefined => acteurs(d, T).find((a) => a.id === id);
/** Tous les caddies présents à l'instant T. */
export function caddies(d: DonneesS, T: number): Cad[] {
  const c = caddie7(d, T);
  return c ? [c, ...autresCaddies(d, T)] : autresCaddies(d, T);
}

// ================================================================== Décor qui change
/** Portes automatiques (0 fermées → 1 ouvertes). */
export function portesAuto(d: DonneesS, T: number): number {
  const e = E(d);
  const l = lieu(d, T);
  if (l === "matin") return k01(T, e.portes4 - 0.05, e.portes4 + 0.5);
  if (l === "magSoir" || l === "rueNuit" || l === "rueSoir") return 0;
  // ouvertes quand quelqu'un (ou un caddie) passe près d'elles
  let k = 0;
  for (const a of [...acteurs(d, T).map((x) => x.p), ...autresCaddies(d, T).map((c) => c.p)]) {
    const dist = Math.hypot(a[0] - PORTES.x, a[2] - 0);
    k = Math.max(k, 1 - lisse((dist - 2.2) / 1.8));
  }
  return k;
}
/** Porte coulissante de la chambre froide (1 ouverte). */
export function porteFroide(d: DonneesS, T: number): number {
  const e = E(d);
  if (T >= cut(d, 3, 21) && T < cut(d, 3, 26)) return 1 - k01(T, e.froide4 - 0.25, e.froide4 + 0.3);
  return 0;
}
/** Bouffée de givre quand la porte claque. */
export function givre(d: DonneesS, T: number): number {
  const e = E(d);
  if (T < cut(d, 3, 21) || T >= cut(d, 3, 26)) return 0;
  return fen(T, e.froide4 + 0.2, e.froide4 + 0.4, e.froide4 + 0.9, e.froide4 + 1.6);
}
/** Porte du voisin (0 fermée → 1 ouverte) ; lumière de sa fenêtre. */
export const porteVoisin = (d: DonneesS, T: number) => (lieu(d, T) === "rueNuit" ? k01(T, E(d).porte2 - 0.15, E(d).porte2 + 0.25) : 0);
export const fenetreVoisin = (d: DonneesS, T: number) => (lieu(d, T) === "rueNuit" ? k01(T, E(d).cogne2 + 0.35, E(d).cogne2 + 0.45) : 0);
/** Le bébé du souvenir dans les bras de sa mère (position monde du paquet) ou dans le caddie. */
export function bebe(d: DonneesS, T: number): { p: V3; ry: number; rx: number } | null {
  if (lieu(d, T) !== "flash") return null;
  if (T >= BEBE_POSE(d)) return { p: [SOUV_C7[0], 0.82, SOUV_C7[2] + 0.12], ry: PI / 2, rx: 0 };
  return null;
}
/** Graine stable pour les variations du décor. */
export const graine = (i: number) => alea(i);

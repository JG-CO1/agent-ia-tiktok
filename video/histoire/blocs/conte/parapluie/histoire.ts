/**
 * « Règle n°17 » (parapluie) — l'histoire, image par image. Fichier PUR (aucun DOM, aucun tsx) : lu par les plans, le dessin et les sons.
 * Tout est calé sur les MOTS de la voix (`npx tsx scripts/mots.ts regle-parapluie`) : `t(d, s, k)` = début réel du mot k de la scène s
 * (minutage + 0,13 s, cf. `decalage_mots`), `cut(d, s, k)` = instant de la coupe d'un plan qui démarre sur ce mot. Seules les durées
 * internes d'une action (un parapluie qui s'ouvre, une rafale) sont en secondes.
 *
 * LA RÈGLE VISIBLE : quand il pleut, on marche PAR DEUX, et chacun tient le parapluie de l'autre (deux parapluies qui se croisent) ;
 * qui se retourne voit son parapluie s'arracher et s'envoler. Lila marche sous un parapluie JAUNE (un pansement au cœur dessiné collé
 * dessous) tenu par quelqu'un qu'on ne voit jamais clairement avant S7 : son grand frère NOÉ, courbé juste derrière elle, trempé,
 * la tête basse, son vieux parapluie NOIR fermé pendu au poignet gauche (il n'a pas le droit de le tenir lui-même).
 */
import type { Minutage, RecitBlocs } from "../../decoupage";
import type { DonneesConte } from "../lib";
import { FLEURISTE, HUIT, LILA3_A, LILA3_B, LILA5_A, PORTE_ECOLE, PREAU, RECUL_NOE, STOP, nrm, type V3 } from "./monde";
import { H, PI, alea, bras, court, debout, k01, lisse, marche, mel, mixM, mixP, pt, squelette, tete, vers, type Mb, type Pose } from "../maisons/poses";

export type DonneesP = DonneesConte & { mots: Minutage["mots"]; dec: number; mw: Array<Array<[number, number]>> };
export const N = (c: { data: unknown }) => c.data as DonneesP;
export function completer(base: DonneesConte, r: RecitBlocs, m: Minutage): DonneesP {
  const dec = -((r as unknown as { decalage_mots?: number }).decalage_mots ?? 0);
  const mw: DonneesP["mw"] = m.scenes.map(() => []);
  for (const w of m.mots) (mw[w.scene] ??= []).push([w.debut + dec, w.fin + dec]);
  return { ...base, mots: m.mots, dec, mw };
}
export const t = (d: DonneesP, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[0] ?? 0;
export const f = (d: DonneesP, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[1] ?? 0;
export const cut = (d: DonneesP, s: number, k: number) => t(d, s, k) - d.dec - 0.06;
/** Bouche qui parle (0 fermée, 1 entrouverte, 2 ouverte) entre a et b. */
export function bavarde(T: number, a: number, b: number, g = 0): 0 | 1 | 2 {
  if (T < a || T > b) return 0;
  return ([1, 2, 1, 0, 2, 1] as const)[Math.floor((T - a) * 10 + g * 1.7) % 6];
}

// ------------------------------------------------------------------ Instants clés (tous issus des mots)
export function ev(d: DonneesP) {
  return {
    // 1 la règle
    personneP: cut(d, 0, 6),
    quelqP: cut(d, 0, 15),
    etP1: cut(d, 0, 21),
    retourne1: t(d, 0, 25),
    tonP: cut(d, 0, 29),
    arrache1: t(d, 0, 28) - 0.05,
    // 2 par deux
    s2: cut(d, 1, 0),
    boulP: cut(d, 1, 8),
    jumP: cut(d, 1, 13),
    rondP: cut(d, 1, 21),
    // 3 le parapluie jaune
    s3: cut(d, 2, 0),
    ouvreP: cut(d, 2, 8),
    ouvre: t(d, 2, 11) - 0.1,
    pansP: cut(d, 2, 16),
    flashP: cut(d, 2, 22),
    // 4 l'école
    s4: cut(d, 3, 0),
    cloche: cut(d, 3, 0) + 0.1,
    estP: cut(d, 3, 5),
    ecoleP: cut(d, 3, 8),
    eponge: t(d, 3, 12),
    hontP: cut(d, 3, 13),
    semblP: cut(d, 3, 16),
    detourne: t(d, 3, 18),
    // 5 la tempête
    s5: cut(d, 4, 0),
    tempete: t(d, 4, 3),
    surP: cut(d, 4, 6),
    envolP: cut(d, 4, 9),
    envol: t(d, 4, 11),
    mienP: cut(d, 4, 14),
    tremble: t(d, 4, 16),
    // 6 la toux
    s6: cut(d, 5, 0),
    tousse: t(d, 5, 3) - 0.05,
    touxP: cut(d, 5, 4),
    tousse2: f(d, 5, 10) + 0.3,
    // 7 elle se retourne
    s7: cut(d, 6, 0),
    tourne0: t(d, 6, 1),
    tourne1: f(d, 6, 4) + 0.25,
    noeP: cut(d, 6, 5),
    noe: t(d, 6, 5),
    lesP: cut(d, 6, 9),
    etP7: cut(d, 6, 14),
    fallaitP: cut(d, 6, 24),
    parle0: t(d, 6, 24),
    parle1: f(d, 6, 28),
    envolP7: cut(d, 6, 29),
    envol7: t(d, 6, 30) - 0.1,
    // 8 depuis sept ans (souvenirs)
    s8: cut(d, 7, 0),
    f14P: cut(d, 7, 5),
    f17P: cut(d, 7, 10),
    pourP: cut(d, 7, 14),
    // 9 le parapluie noir
    s9: cut(d, 8, 0),
    prend: t(d, 8, 2),
    ouvert: t(d, 8, 3) + 0.05,
    etP9: cut(d, 8, 8),
    cestP: cut(d, 8, 13),
    // 10 appel, fin
    s10: cut(d, 9, 0),
    r18P: cut(d, 9, 7),
    etToiP: cut(d, 9, 10),
    finP: cut(d, 9, 16),
    fin: d.fin,
  };
}
export type Ev = ReturnType<typeof ev>;
const memoEv = new WeakMap<DonneesP, Ev>();
export const E = (d: DonneesP): Ev => {
  let e = memoEv.get(d);
  if (!e) memoEv.set(d, (e = ev(d)));
  return e;
};

// ------------------------------------------------------------------ Périodes et lieux
export type Periode = "gris" | "matin" | "souvenir" | "ecole" | "tempete" | "eclaircie" | "final";
export function periode(d: DonneesP, T: number): Periode {
  const e = E(d);
  const x = T + 0.02;
  if (x < e.s3) return "gris";
  if (x < e.flashP) return "matin";
  if (x < e.s4) return "souvenir";
  if (x < e.s5) return "ecole";
  if (x < e.s8) return "tempete";
  if (x < e.s9) return "souvenir";
  if (x < e.s10) return "eclaircie";
  return "final";
}
export const souvenir = (d: DonneesP, T: number) => periode(d, T) === "souvenir";
/** Intensité de la pluie (0..1) et du vent (pente des gouttes, rad ; > 0 : la pluie part vers -x). */
export function meteo(d: DonneesP, T: number): { pluie: number; vent: number; tempete: number; dore: number } {
  const e = E(d);
  const p = periode(d, T);
  if (p === "tempete") {
    // le vent souffle par rafales ; il retombe un peu pendant le silence (S6) puis reprend au twist
    const raf = 0.5 + 0.18 * Math.sin(T * 1.7) + 0.1 * Math.sin(T * 4.3 + 1);
    const calme = 1 - 0.35 * k01(T, e.touxP, e.touxP + 0.6) * (1 - k01(T, e.noe - 0.2, e.noe + 0.3));
    return { pluie: 1, vent: raf * calme, tempete: 1, dore: 0 };
  }
  if (p === "eclaircie") {
    const k = k01(T, e.etP9, e.cestP + 1.2);
    return { pluie: mel(0.8, 0.45, k), vent: mel(0.3, 0.06, k), tempete: 0.4 * (1 - k), dore: k };
  }
  if (p === "final") return { pluie: 0.55, vent: 0.08, tempete: 0, dore: 0.6 };
  if (p === "souvenir") return { pluie: 0.6, vent: 0.06, tempete: 0, dore: 0 };
  if (p === "matin") return { pluie: 0.75 * k01(T, t(d, 2, 7) - 0.3, t(d, 2, 7) + 0.5), vent: 0.08, tempete: 0, dore: 0 };
  if (p === "ecole") return { pluie: 0.85, vent: 0.12, tempete: 0, dore: 0 };
  return { pluie: 0.75, vent: 0.1, tempete: 0, dore: 0 };
}
/** Éclairs de la tempête : instants (toujours issus des mots). */
export function eclairs(d: DonneesP): number[] {
  const e = E(d);
  return [e.tempete + 0.05, e.surP + 0.5, e.envol + 0.55, e.mienP + 1.35, e.noe - 0.02, e.envol7 + 0.35];
}
/** Force de l'éclair à l'instant T (0..1) : double éclat rapide. */
export function eclair(d: DonneesP, T: number): number {
  let v = 0;
  for (const t0 of eclairs(d)) {
    const u = T - t0;
    if (u < 0 || u > 0.6) continue;
    v = Math.max(v, Math.exp(-u / 0.07), u > 0.13 ? 0.7 * Math.exp(-(u - 0.13) / 0.1) : 0);
  }
  return v;
}

// ------------------------------------------------------------------ Personnages et parapluies
export type Yeux = "normal" | "grand" | "plisse" | "ferme" | "joie" | "bas" | "haut" | "clin";
export type Sourcils = "plat" | "inquiet" | "colere" | "haut" | "triste" | "doux";
export type Bouche = "ferme" | "sourire" | "rire" | "triste" | "o" | "pince" | "doux" | "grimace" | "dents";
export type Trait = "joues" | "larme" | "larmes" | "rides" | "moustache" | "cils" | "taches" | "rougeur" | "cernes" | "sueur";
export type Face = { yeux: Yeux; sourcils: Sourcils; bouche: Bouche; regard?: [number, number]; traits?: Trait[] };
export const F = (yeux: Yeux, sourcils: Sourcils, bouche: Bouche, regard: [number, number] = [0, 0], traits: Trait[] = []): Face => ({ yeux, sourcils, bouche, regard, traits });
export type Role = "lila" | "noe" | "boul" | "fleur" | "jum" | "passant" | "passante" | "eleve" | "hab" | "habF";
export type Act = { id: string; role: Role; v: number; p: V3; ry: number; ech?: number; pose: Pose; face: Face; ouv: number; /** Noé : parapluie noir fermé au poignet gauche */ noir?: boolean; /** gouttes qui tombent (trempé) */ trempe?: number; /** cartable (Lila, élèves) */ sac?: boolean };
/** Un parapluie : `manche` = poignée (main), `sommet` = centre de la toile ; `ouv` 0 fermé → 1 ouvert ; `inv` 0..1 retourné par le vent. */
export type Para = { id: string; manche: V3; sommet: V3; axe: V3; R: number; ouv: number; c: [string, string]; pansement?: boolean; inv?: number; tremble?: number; vole?: boolean };
export type Scene = { acts: Act[]; paras: Para[] };

type Sq = ReturnType<typeof squelette>;
const sqDe = (a: { p: V3; ry: number; pose: Pose; ech?: number }): Sq => squelette(a.p, a.ry, a.pose, a.ech ?? 1, 0);
export const teteDe = (a: Act): V3 => pt(sqDe(a).tete, [0, 0.4, 0]);
export const mainD = (a: Act): V3 => pt(sqDe(a).coudeD, [0, -0.5, 0.04]);
export const mainG = (a: Act): V3 => pt(sqDe(a).coudeG, [0, -0.5, 0.04]);
/** Sommet du crâne (cheveux compris). */
export const hautTete = (a: Act): V3 => pt(sqDe(a).tete, [0, 0.92, 0]);

export const JAUNE: [string, string] = ["#F6C21C", "#F6C21C"];
export const NOIR: [string, string] = ["#1C1E24", "#24272E"];
const COULEURS: Array<[string, string]> = [["#D8303A", "#F4F0E6"], ["#2E7AB8", "#2E7AB8"], ["#3A9A5A", "#F2E8C8"], ["#8A4AA8", "#8A4AA8"], ["#E8782E", "#F4E0C0"], ["#1F8A8A", "#1F8A8A"], ["#E05A8A", "#F4F0E6"], ["#4A5AA8", "#E8C04A"]];
export const couleur = (i: number) => COULEURS[((i % COULEURS.length) + COULEURS.length) % COULEURS.length];

/** Parapluie tenu par `qui` (main droite ou gauche) au-dessus de la tête de `pour` (sommet à `h` au-dessus du crâne). */
function tenu(id: string, qui: Act, main: "d" | "g", pour: Act, c: [string, string], R: number, o: { h?: number; ouv?: number; pansement?: boolean; tremble?: number; T?: number; dx?: V3 } = {}): Para {
  const m = main === "d" ? mainD(qui) : mainG(qui);
  const hd = hautTete(pour);
  const tr = o.tremble ?? 0;
  const T = o.T ?? 0;
  const s: V3 = [hd[0] + (o.dx?.[0] ?? 0) + tr * 0.06 * Math.sin(T * 23), hd[1] + (o.h ?? 0.85) + tr * 0.04 * Math.sin(T * 31 + 1), hd[2] + (o.dx?.[2] ?? 0) + tr * 0.05 * Math.sin(T * 19 + 2)];
  const dir = nrm([s[0] - m[0], s[1] - m[1], s[2] - m[2]]);
  const axe = nrm([dir[0] * 0.35 + tr * 0.12 * Math.sin(T * 17), 1 + dir[1] * 0.35, dir[2] * 0.35 + tr * 0.1 * Math.sin(T * 13 + 2)]);
  return { id, manche: m, sommet: s, axe, R, ouv: o.ouv ?? 1, c, pansement: o.pansement, tremble: tr };
}

/** Centre du pansement (collé sous le pan 0 de la toile), en coordonnées monde : même calcul que le dessin (persos.tsx). */
export function pointPansement(q: Para): V3 {
  const a = nrm(q.axe);
  const o = Math.max(0, Math.min(1, q.ouv));
  const l = q.R * (0.92 + 0.08 * o);
  const ang = 1.42 + (0.42 - 1.42) * o;
  const v: V3 = [0, -l * 0.42 * Math.sin(ang) - 0.04, l * 0.42 * Math.cos(ang)];
  // rotation minimale de (0, 1, 0) vers l'axe (formule de Rodrigues)
  const s = Math.hypot(a[2], a[0]);
  let r: V3 = v;
  if (s > 1e-6) {
    const k: V3 = [a[2] / s, 0, -a[0] / s];
    const c = a[1];
    const kv: V3 = [k[1] * v[2] - k[2] * v[1], k[2] * v[0] - k[0] * v[2], k[0] * v[1] - k[1] * v[0]];
    const kd = k[0] * v[0] + k[1] * v[1] + k[2] * v[2];
    r = [v[0] * c + kv[0] * s + k[0] * kd * (1 - c), v[1] * c + kv[1] * s + k[1] * kd * (1 - c), v[2] * c + kv[2] * s + k[2] * kd * (1 - c)];
  }
  return [q.sommet[0] + r[0], q.sommet[1] + r[1], q.sommet[2] + r[2]];
}
/** Parapluie FERMÉ tenu à la main, pointe en l'air, légèrement penché (ry : direction de la pente). */
function ferme(id: string, m: V3, c: [string, string], R: number, ry: number, o: { pansement?: boolean } = {}): Para {
  const axe = nrm([Math.sin(ry) * 0.35, 1, Math.cos(ry) * 0.35]);
  return { id, manche: m, sommet: [m[0] + axe[0] * 0.95, m[1] + axe[1] * 0.95, m[2] + axe[2] * 0.95], axe, R, ouv: 0.06, c, pansement: o.pansement };
}
/** Passage d'un parapluie fermé (a) à un parapluie ouvert tenu au-dessus de quelqu'un (b) : k = montée, o = ouverture. */
function passe(a: Para, b: Para, k: number, o: number): Para {
  const mv = (x: V3, y: V3): V3 => [mel(x[0], y[0], k), mel(x[1], y[1], k), mel(x[2], y[2], k)];
  return { ...b, manche: b.manche, sommet: mv(a.sommet, b.sommet), axe: nrm(mv(a.axe, b.axe)), ouv: mel(a.ouv, b.ouv, o) };
}

// ------------------------------------------------------------------ Trajets
type Chemin = { p: V3; ry: number; vit: number; phase: number };
export function trajet(pts: Array<[number, number, number]>, T: number, pas = 2.2): Chemin {
  if (T <= pts[0][2]) return { p: [pts[0][0], 0, pts[0][1]], ry: Math.atan2(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]), vit: 0, phase: 0 };
  let dist = 0;
  for (let i = 1; i < pts.length; i++) {
    const [x0, z0, t0] = pts[i - 1];
    const [x1, z1, t1] = pts[i];
    const l = Math.hypot(x1 - x0, z1 - z0);
    if (T <= t1) {
      const u = (T - t0) / Math.max(1e-3, t1 - t0);
      return { p: [mel(x0, x1, u), 0, mel(z0, z1, u)], ry: l > 0.01 ? Math.atan2(x1 - x0, z1 - z0) : i > 1 ? Math.atan2(x0 - pts[i - 2][0], z0 - pts[i - 2][1]) : 0, vit: l > 0.01 ? l / Math.max(1e-3, t1 - t0) : 0, phase: (dist + l * u) * pas };
    }
    dist += l;
  }
  const a = pts[pts.length - 2];
  const b = pts[pts.length - 1];
  return { p: [b[0], 0, b[1]], ry: Math.atan2(b[0] - a[0], b[1] - a[1]), vit: 0, phase: dist * pas };
}
const allure = (c: Chemin, T: number, g = 0): Pose => (c.vit < 0.05 ? debout(T, g) : c.vit > 3.2 ? court(c.phase, 1.5) : marche(c.phase, Math.min(1.0, 0.5 + 0.35 * c.vit)));
/** Va-et-vient entre a et b (période `per`). */
function vaVient(a: [number, number], b: [number, number], T: number, per: number, g: number): Chemin {
  const u = (((T / per + g) % 1) + 1) % 1;
  const aller = u < 0.5;
  const k = aller ? u * 2 : (1 - u) * 2;
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return { p: [mel(a[0], b[0], k), 0, mel(a[1], b[1], k)], ry: aller ? Math.atan2(b[0] - a[0], b[1] - a[1]) : Math.atan2(a[0] - b[0], a[1] - b[1]), vit: (2 * l) / per, phase: u * 2 * l * 2.2 };
}
/** Point à `d` sur la gauche (+) d'un marcheur de lacet ry. */
const cote = (p: V3, ry: number, dd: number): V3 => [p[0] + Math.cos(ry) * dd, 0, p[2] - Math.sin(ry) * dd];
/** Point à `d` devant un marcheur de lacet ry. */
const devant = (p: V3, ry: number, dd: number): V3 => [p[0] + Math.sin(ry) * dd, 0, p[2] + Math.cos(ry) * dd];

/** Bras levé qui tient un parapluie au-dessus du voisin (côté : +1 gauche, -1 droite). */
const brasPara = (r = 0): Mb => [-2.45 + r, 0.42, -0.35];

// ------------------------------------------------------------------ Les duos (chacun tient le parapluie de l'autre)
type Duo = { a: [number, number]; b: [number, number]; per: number; g: number; roles: [Role, Role]; v: number };
const DUOS: Duo[] = [
  { a: [-50, -2.6], b: [-20, -2.6], per: 34, g: 0.1, roles: ["hab", "habF"], v: 10 },
  { a: [-44, 2.8], b: [-10, 2.8], per: 38, g: 0.62, roles: ["habF", "hab"], v: 12 },
  { a: [-24, -5.8], b: [6, -5.8], per: 40, g: 0.35, roles: ["hab", "hab"], v: 14 },
  { a: [-6, 5.9], b: [24, 5.9], per: 36, g: 0.8, roles: ["habF", "habF"], v: 16 },
  { a: [-58, 5.9], b: [-34, 5.9], per: 30, g: 0.45, roles: ["hab", "habF"], v: 18 },
  { a: [2, -2.2], b: [26, -2.2], per: 32, g: 0.2, roles: ["habF", "hab"], v: 20 },
];
/** Les duos de figurants. `arrache` : instant où leurs parapluies s'envolent (tempête), sinon undefined. */
function duos(sc: Scene, T: number, o: { sauf?: number[]; arrache?: number; vit?: number } = {}): void {
  DUOS.forEach((du, i) => {
    if (o.sauf?.includes(i)) return;
    const c = vaVient(du.a, du.b, T * (o.vit ?? 1), du.per, du.g);
    const pa = cote(c.p, c.ry, 0.58);
    const pb = cote(c.p, c.ry, -0.58);
    const ta = o.arrache !== undefined ? o.arrache + alea(i * 3.3) * 1.3 : Infinity;
    const panique = Number.isFinite(ta) ? k01(T, ta, ta + 0.4) : 0;
    const posA = mixP(allure(c, T, i), debout(T, i), panique);
    const libre: Mb = panique > 0.5 ? H.bouche() : [0.1, 0.06, -0.1];
    // A (à gauche) tient le parapluie de B de la main DROITE ; B (à droite) tient celui de A de la main GAUCHE
    const A: Act = { id: `du${i}a`, role: du.roles[0], v: du.v, p: pa, ry: c.ry, ech: 0.98, pose: { ...posA, bd: panique > 0.5 ? [-2.7, 0.2, -0.2] : brasPara(), bg: libre }, face: panique > 0.5 ? F("grand", "haut", "o", [0, -0.5]) : F("normal", "doux", "sourire", [0.3, 0]), ouv: 0 };
    const B: Act = { id: `du${i}b`, role: du.roles[1], v: du.v + 1, p: pb, ry: c.ry, ech: 0.95, pose: { ...posA, bg: panique > 0.5 ? [-2.7, 0.2, -0.2] : brasPara(), bd: libre }, face: panique > 0.5 ? F("grand", "haut", "o", [0, -0.5]) : F("normal", "doux", "sourire", [-0.3, 0]), ouv: 0 };
    sc.acts.push(A, B);
    if (T < ta) {
      sc.paras.push(tenu(`du${i}pa`, A, "d", B, couleur(i * 2), 0.95, { h: 0.95 }));
      sc.paras.push(tenu(`du${i}pb`, B, "g", A, couleur(i * 2 + 1), 0.95, { h: 0.75 }));
    }
  });
}

// ------------------------------------------------------------------ Parapluies qui s'envolent
export type Vol = { id: string; t0: number; p0: V3; c: [string, string]; R: number; g: number; dir: V3; pansement?: boolean; montee?: number };
const memoVols = new WeakMap<DonneesP, Vol[]>();
/** Sommet d'un parapluie à l'instant T (évalue la scène seule, sans les vols). */
function sommetA(d: DonneesP, T: number, id: string, f: (d: DonneesP, sc: Scene, T: number) => void, repli: V3): V3 {
  const sc: Scene = { acts: [], paras: [] };
  f(d, sc, T);
  return sc.paras.find((q) => q.id === id)?.sommet ?? repli;
}
export function vols(d: DonneesP): Vol[] {
  const m = memoVols.get(d);
  if (m) return m;
  const e = E(d);
  const out: Vol[] = [];
  memoVols.set(d, out);
  // S1 : le parapluie du passant qui s'est retourné
  out.push({ id: "v1", t0: e.arrache1, p0: sommetA(d, e.arrache1 - 0.02, "pp", regle1, [-30.6, 3.3, -1.6]), c: couleur(5), R: 0.95, g: 1, dir: nrm([0.35, 1, -0.25]) });
  // S5 : les parapluies des duos (arrachés par la tempête) et ceux qui volent déjà au-dessus de la ville
  for (let i = 0; i < 12; i++) {
    const t0 = e.s5 - 0.6 + alea(i * 5.1) * (e.mienP - e.s5 + 1.2);
    out.push({ id: `vt${i}`, t0, p0: [-44 + alea(i * 2.7) * 34, 3.0 + alea(i * 1.9) * 2, -5 + alea(i * 3.9) * 10], c: couleur(i + 3), R: 0.9, g: 10 + i, dir: nrm([-0.9 - alea(i) * 0.5, 0.8 + alea(i * 7) * 0.5, -0.2 + alea(i * 4) * 0.4]) });
  }
  // S7 : le parapluie JAUNE qui s'arrache de la main de Noé
  out.push({ id: "jaune", t0: e.envol7, p0: sommetA(d, e.envol7 - 0.02, "jaune", tempete5, [STOP[0] - 0.15, 3.1, STOP[2]]), c: JAUNE, R: 1.1, g: 99, dir: nrm([-0.75, 1, -0.35]), pansement: true, montee: 1.25 });
  return out;
}
/** État d'un parapluie qui vole (u = secondes depuis l'arrachement). */
export function enVol(v: Vol, T: number): Para | null {
  const u = T - v.t0;
  if (u < 0 || u > 9) return null;
  const k = v.montee ?? 1;
  const ac = 1.8 * k;
  const s: V3 = [v.p0[0] + v.dir[0] * (2.2 * u + ac * u * u * 0.5), v.p0[1] + v.dir[1] * (1.6 * u + ac * u * u * 0.45) + 0.25 * Math.sin(u * 3 + v.g), v.p0[2] + v.dir[2] * (2.2 * u + 0.4 * u * u) + 0.3 * Math.sin(u * 2.1 + v.g)];
  // la toile se retourne vite, puis le parapluie tournoie
  const a = u * (3.2 + alea(v.g) * 1.5) + v.g;
  const b = u * (2.1 + alea(v.g * 3) * 1.2);
  const axe = nrm([Math.sin(a) * Math.min(1, u * 1.6), Math.cos(b) * 0.6 + 0.4, Math.cos(a) * Math.min(1, u * 1.6) * 0.8]);
  const L = 0.95;
  return { id: v.id, manche: [s[0] - axe[0] * L, s[1] - axe[1] * L, s[2] - axe[2] * L], sommet: s, axe, R: v.R, ouv: 1, c: v.c, inv: k01(u, 0.05, 0.4), pansement: v.pansement, vole: true };
}

// ------------------------------------------------------------------ Lila et Noé
const LILA_ECH = 0.8;
/** Lila (12 ans) ; `age` : 0 aujourd'hui, 1 à cinq ans, 2 à neuf ans. */
const lila = (p: V3, ry: number, pose: Pose, face: Face, o: Partial<Act> = {}): Act => ({ id: "lila", role: "lila", v: 0, p, ry, ech: LILA_ECH, pose, face, ouv: 0, sac: true, ...o });
const noe = (p: V3, ry: number, pose: Pose, face: Face, o: Partial<Act> = {}): Act => ({ id: "noe", role: "noe", v: 1, p, ry, ech: 1.0, pose, face, ouv: 0, noir: true, trempe: 1, ...o });
/** Noé courbé derrière elle, le bras droit tendu vers l'avant et le haut (le manche), la tête basse. */
function noeCourbe(phase: number, T: number, marcheK: number, baisse = 1): Pose {
  const base = mixP(debout(T, 3), marche(phase, 0.75), marcheK);
  return tete({ ...base, torse: 0.3 * baisse, y: (base.y ?? 0) - 0.1 * baisse, bd: [-2.0, -0.12, -0.5], bg: [0.15, 0.1, -0.2] }, 0, 0.42 * baisse);
}
/** Lila qui marche (rue, S3 et S5), le parapluie jaune au-dessus d'elle, tenu par Noé courbé derrière elle. */
function lilaMarche(sc: Scene, T: number, c: Chemin, face: Face, o: { tremble?: number; ouvre?: number } = {}): void {
  const pl = lila(c.p, c.ry, tete(allure(c, T, 0), 0.05 * Math.sin(T * 0.8), 0.05), face);
  // cartable sur le dos, mains aux bretelles
  pl.pose = { ...pl.pose, bd: [-0.35, -0.2, -1.3], bg: [-0.35, -0.2, -1.3] };
  sc.acts.push(pl);
  const pn = devant(c.p, c.ry, -RECUL_NOE);
  // avant que la pluie ne commence (S3), le parapluie jaune est encore fermé dans sa main, bras baissé
  const kM = o.ouvre === undefined ? 1 : k01(T, o.ouvre - 0.4, o.ouvre);
  const kO = o.ouvre === undefined ? 1 : k01(T, o.ouvre, o.ouvre + 0.4);
  const pose = noeCourbe(c.phase + 0.6, T, Math.min(1, c.vit * 2));
  pose.bd = mixM([-0.55, 0.12, -0.35], pose.bd, kM);
  const n = noe(pn, c.ry, pose, F("bas", "triste", "ferme", [0, 0.5], ["cernes"]));
  sc.acts.push(n);
  const haut = tenu("jaune", n, "d", pl, JAUNE, 1.1, { h: 0.8, pansement: true, tremble: o.tremble, T, dx: [Math.sin(c.ry) * -0.15, 0, Math.cos(c.ry) * -0.15] });
  sc.paras.push(kM >= 1 && kO >= 1 ? haut : passe(ferme("jaune", haut.manche, JAUNE, 1.1, c.ry, { pansement: true }), haut, kM, kO));
}

// ------------------------------------------------------------------ Les scènes
function regle1(d: DonneesP, sc: Scene, T: number): void {
  const e = E(d);
  duos(sc, T);
  // le passant et la dame qui tient son parapluie, derrière lui ; il se retourne → le parapluie s'arrache
  const c = trajet([[-36.5, -1.6, e.etP1 - 2.5], [-30.6, -1.6, e.retourne1 - 0.05], [-30.4, -1.6, e.retourne1 + 0.3]], T);
  const kt = k01(T, e.retourne1, e.retourne1 + 0.55);
  const pp: Act = { id: "passant", role: "passant", v: 30, p: c.p, ry: c.ry + PI * 0.85 * kt, ech: 1.02, pose: tete(bras(allure(c, T, 1), T > e.arrache1 + 0.15 ? H.pointeHaut(0) : undefined), 0, T > e.arrache1 + 0.15 ? -0.5 : 0), face: T > e.arrache1 ? F("grand", "haut", "o", [0, -0.5]) : F("normal", "doux", "ferme"), ouv: 0 };
  sc.acts.push(pp);
  const pd = devant(c.p, c.ry, -1.2);
  const dame: Act = { id: "passante", role: "passante", v: 31, p: pd, ry: c.ry, ech: 0.96, pose: tete(bras(allure(c, T, 2), [-2.15, -0.1, -0.45]), 0, T > e.arrache1 ? -0.55 : 0.1), face: T > e.arrache1 ? F("grand", "haut", "o", [0, -0.5]) : F("normal", "doux", "sourire"), ouv: 0 };
  if (T > e.arrache1 + 0.1) dame.pose = { ...dame.pose, bd: [-2.6, 0.1, -0.2], bg: H.bouche() };
  sc.acts.push(dame);
  if (T < e.arrache1) sc.paras.push(tenu("pp", dame, "d", pp, couleur(5), 0.95, { h: 0.8 }));
}
function duos2(d: DonneesP, sc: Scene, T: number): void {
  const e = E(d);
  duos(sc, T, { sauf: [2] });
  // le boulanger (tablier, toque) et la fleuriste (robe verte, bouquet) marchent lentement vers l'est devant leurs boutiques
  const x0 = FLEURISTE.cx - 6.2;
  const c = trajet([[x0, -3.0, e.s2 - 1], [x0 + 6.5, -3.0, e.s3 + 0.5]], T, 2.4);
  const pb = cote(c.p, c.ry, 0.6);
  const pf = cote(c.p, c.ry, -0.6);
  const parle = T > e.boulP;
  const boul: Act = { id: "boul", role: "boul", v: 40, p: pb, ry: c.ry + (parle ? 0.35 : 0), ech: 1.05, pose: tete({ ...allure(c, T, 1), bd: [-2.45, 0.55, -0.35], bg: [-0.4, 0.1, -0.6] }, parle ? -0.45 : 0, 0), face: F("joie", "doux", "sourire", [-0.4, 0], ["moustache", "joues"]), ouv: 0 };
  const fleur: Act = { id: "fleur", role: "fleur", v: 41, p: pf, ry: c.ry - (parle ? 0.35 : 0), ech: 0.95, pose: tete({ ...allure(c, T, 2), bg: [-2.45, 0.55, -0.35], bd: [-0.8, -0.2, -1.2] }, parle ? 0.45 : 0, -0.05), face: F("joie", "doux", "sourire", [0.4, 0], ["cils", "joues"]), ouv: 0 };
  sc.acts.push(boul, fleur);
  sc.paras.push(tenu("pboul", boul, "d", fleur, ["#E8E0C8", "#C8303A"], 1.0, { h: 0.75 }));
  sc.paras.push(tenu("pfleur", fleur, "g", boul, ["#3A9A5A", "#F2E8C8"], 1.0, { h: 0.95 }));
  // les jumeaux du numéro 8 : chacun sous le parapluie de l'autre, ils tournent en rond devant leur porte
  const C: V3 = [HUIT.cx, 0, 3.2];
  const ph = (T - e.s2) * 1.5;
  for (const [j, a0] of [[0, 0], [1, PI]] as Array<[number, number]>) {
    const a = ph + a0;
    const p: V3 = [C[0] + Math.cos(a) * 0.62, 0, C[2] + Math.sin(a) * 0.62];
    // tangente au cercle (sens trigonométrique en vue de dessus x/z)
    const ry = Math.atan2(-Math.sin(a), Math.cos(a));
    sc.acts.push({ id: `jum${j}`, role: "jum", v: 50 + j, p, ry, ech: 0.68, pose: { ...marche(ph * 3.2 + j, 0.7), bg: [-2.5, -0.5, -0.3], bd: [-0.3, 0.1, -0.4] }, face: F("joie", "plat", "rire", [0.3, 0], ["joues"]), ouv: 0, sac: false });
  }
  const j0 = sc.acts[sc.acts.length - 2];
  const j1 = sc.acts[sc.acts.length - 1];
  sc.paras.push(tenu("pj0", j0, "g", j1, ["#E8782E", "#F4E0C0"], 0.8, { h: 0.7 }));
  sc.paras.push(tenu("pj1", j1, "g", j0, ["#2E7AB8", "#F4F0E6"], 0.8, { h: 0.9 }));
}
/** S3 : la rue au matin ; Lila marche vers l'ouest ; le parapluie s'ouvre au-dessus d'elle. */
function matin3(d: DonneesP, sc: Scene, T: number): void {
  const e = E(d);
  duos(sc, T, { sauf: [0, 4] });
  const c = trajet([[LILA3_A[0], LILA3_A[2], e.s3 - 1.5], [LILA3_B[0], LILA3_B[2], e.flashP + 1.5]], T, 2.6);
  lilaMarche(sc, T, c, T > e.pansP ? F("normal", "doux", "doux", [0, -0.5], ["joues"]) : T > e.ouvre ? F("joie", "doux", "sourire", [0, -0.6], ["joues"]) : F("normal", "doux", "sourire", [0, -0.2], ["joues"]), { ouvre: e.ouvre });
}
/** Flash très bref : Lila à cinq ans colle le pansement sous le parapluie jaune (Noé, dix ans, le tient). */
function flash3(d: DonneesP, sc: Scene, T: number): void {
  const e = E(d);
  const P: V3 = [-6.0, 0, 2.2];
  const k = k01(T, e.flashP + 0.25, e.flashP + 0.9);
  const l5 = lila(P, -PI / 2, tete({ ...debout(T, 0), y: 0.04 * k, bd: mixM([-0.4, 0.1, -0.4], [-2.75, 0.15, -0.25], k), bg: [-0.9, 0.2, -0.9] }, 0, -0.45), F("joie", "doux", "rire", [0, -0.8], ["joues"]), { ech: 0.5, sac: false });
  sc.acts.push(l5);
  const n10 = noe(devant(P, -PI / 2, -0.95), -PI / 2, tete({ ...debout(T, 2), bd: [-1.9, -0.1, -0.5] }, 0, 0.3), F("joie", "doux", "sourire", [0, 0.4]), { ech: 0.64, noir: false, trempe: 0.6 });
  sc.acts.push(n10);
  sc.paras.push(tenu("jaune", n10, "d", l5, JAUNE, 1.1, { h: 0.55, pansement: true }));
}
/** S4 : la cour de l'école ; Noé arrive trempé ; les élèves rient (« l'éponge ») ; Lila détourne le regard. */
export const LILA4: V3 = [41.5, 0, -8.6];
function ecole4(d: DonneesP, sc: Scene, T: number): void {
  const e = E(d);
  // Noé traverse la cour sous la pluie, de la grille (ouest) vers la porte de l'école ; il ralentit sous le regard des élèves
  const c = trajet([[30.5, 1.4, e.s4 - 0.3], [36.5, 0.6, e.estP + 1.2], [40.0, -1.4, e.ecoleP + 2.4], [44.0, -4.9, e.hontP + 1.8], [PORTE_ECOLE[0] - 0.8, -3.0, e.s5 + 0.2]], T, 2.3);
  const tousse = T > e.estP + 0.6 && T < e.estP + 1.1;
  const n = noe(c.p, c.ry, tete({ ...allure(c, T, 3), torse: 0.12, bd: tousse ? H.bouche() : [-0.15, 0.1, -0.2] }, T > e.hontP + 0.6 ? 0.55 : 0, 0.2), tousse ? F("plisse", "triste", "o", [0, 0.3], ["cernes"]) : F("normal", "triste", "ferme", [0.2, 0.3], ["cernes"]));
  sc.acts.push(n);
  // les élèves sous le préau, qui montrent du doigt et rient
  const rit = T > e.eponge - 0.25;
  const EL: Array<[number, number, number]> = [[37.0, -8.2, 0.4], [38.6, -9.4, 0.25], [35.6, -9.6, 0.6], [39.8, -7.8, 0.1], [36.2, -7.4, 0.5]];
  EL.forEach(([x, z, ry0], i) => {
    const p: V3 = [x, 0, z];
    const ry = vers(p, n.p);
    const saute = rit ? Math.abs(Math.sin(T * 9 + i)) * 0.06 : 0;
    const pose = rit ? tete({ ...debout(T, i), y: saute, torse: -0.08 + 0.08 * Math.sin(T * 9 + i), bd: i % 2 ? H.pointe(0.05 * Math.sin(T * 9 + i)) : H.bouche(), bg: i % 2 ? [-0.6, 0.4, -1.4] : H.pointe(0) }, 0, -0.05) : tete(debout(T, i), 0, 0);
    sc.acts.push({ id: `el${i}`, role: "eleve", v: 60 + i, p, ry: mel(ry0, ry, k01(T, e.s4 + 0.6, e.s4 + 1.4)), ech: 0.78 + 0.04 * (i % 3), pose, face: rit ? F("plisse", "haut", "rire", [0, 0], ["joues"]) : F("normal", "haut", "o", [0, 0]), ouv: 0, sac: true });
  });
  // Lila, un peu à l'écart sous le préau, avec deux copines ; elle a honte, puis tourne la tête (fait semblant de ne pas le connaître)
  const regarde = vers(LILA4, n.p);
  const detourne = k01(T, e.detourne - 0.3, e.detourne + 0.25);
  const honte = T > e.hontP;
  sc.acts.push(lila(LILA4, mel(regarde, regarde + 2.2, detourne), tete({ ...debout(T, 0), bd: [-0.35, -0.2, -1.3], bg: [-0.35, -0.2, -1.3] }, 0, honte ? 0.35 * (1 - detourne) + 0.1 : 0), honte ? (detourne > 0.5 ? F("bas", "triste", "pince", [0.6, 0.4], ["rougeur"]) : F("bas", "triste", "pince", [0, 0.6], ["rougeur"])) : F("normal", "inquiet", "pince", [0, 0])));
  for (const [j, dx, dz] of [[0, 1.1, -0.3], [1, 0.4, -1.1]] as Array<[number, number, number]>) {
    const p: V3 = [LILA4[0] + dx, 0, LILA4[2] + dz];
    sc.acts.push({ id: `cop${j}`, role: "eleve", v: 70 + j, p, ry: vers(p, n.p), ech: 0.8, pose: rit ? { ...debout(T, j + 4), bd: H.bouche() } : debout(T, j + 4), face: rit ? F("plisse", "haut", "rire", [0, 0], ["joues"]) : F("normal", "haut", "o"), ouv: 0, sac: true });
  }
}
/** S5–S7 : le soir de tempête. */
function tempete5(d: DonneesP, sc: Scene, T: number): void {
  const e = E(d);
  duos(sc, T, { sauf: [3, 5], arrache: e.envol - 0.35 });
  // Lila marche vers l'est, s'arrête au mot « tenait » (le parapluie tremble mais tient), puis reste figée (la toux)
  const c = trajet([[LILA5_A[0], LILA5_A[2], e.s5 - 0.5], [STOP[0], STOP[2], t(d, 4, 19) + 0.2]], T, 2.6);
  const tr = 0.5 + 0.5 * k01(T, e.tremble - 0.4, e.tremble) * (1 - 0.6 * k01(T, t(d, 4, 18), t(d, 4, 19) + 0.3));
  if (T < e.s6) {
    lilaMarche(sc, T, c, T > e.mienP ? F("normal", "inquiet", "pince", [0, -0.6]) : F("normal", "inquiet", "pince", [0, -0.2]), { tremble: tr });
    return;
  }
  // S6–S7 : arrêt ; la toux ; elle comprend ; elle se retourne lentement
  const kt = k01(T, e.tourne0, e.tourne1);
  const comprend = T > e.touxP;
  const pl = lila(STOP, mel(PI / 2, -PI / 2 + 0.1, kt), tete({ ...debout(T, 0), bd: [-0.35, -0.2, -1.3], bg: [-0.35, -0.2, -1.3] }, (1 - kt) * (T > e.tousse ? 0.35 * k01(T, e.tousse, e.tousse + 0.3) : 0), comprend ? 0.08 : 0), kt > 0.6 ? F("grand", "triste", "o", [0, -0.3], ["larme"]) : comprend ? F("grand", "triste", "pince", [0.6, 0], ["larme"]) : F("grand", "inquiet", "pince", [0.7, 0]));
  sc.acts.push(pl);
  // Noé se redresse quand elle le voit ; il parle (« Fallait pas te retourner, Lila. ») ; puis le parapluie s'arrache
  const pn = devant(STOP, PI / 2, -RECUL_NOE);
  const redresse = k01(T, e.tourne1 - 0.4, e.noe + 0.6);
  const parti = T > e.envol7;
  const ouv = bavarde(T, e.parle0, e.parle1, 1);
  const posN = noeCourbe(0, T, 0, 1 - 0.75 * redresse);
  const n = noe(pn, PI / 2, parti ? tete({ ...posN, bd: mixM([-2.0, -0.12, -0.5], [-2.7, 0.1, -0.2], k01(T, e.envol7, e.envol7 + 0.3)) }, 0, -0.35) : tete(posN, 0, mel(0.42, 0.02, redresse)), redresse > 0.3 ? (T > e.parle0 - 0.2 ? F("normal", "triste", "doux", [0, 0], ["cernes"]) : F("grand", "triste", "ferme", [0, 0], ["cernes"])) : F("bas", "triste", "ferme", [0, 0.5], ["cernes"]), { ouv });
  sc.acts.push(n);
  if (!parti) sc.paras.push(tenu("jaune", n, "d", pl, JAUNE, 1.1, { h: 0.8, pansement: true, tremble: comprend ? 0.35 : 0.6, T, dx: [-0.15, 0, 0] }));
}
/** S8 : souvenirs (Noé à 10, 14, 17 ans derrière Lila à 5, 9, 12 ans) ; même parapluie jaune, même rue. */
export const SOUV_Z = 2.4;
function souvenirs8(d: DonneesP, sc: Scene, T: number): void {
  const e = E(d);
  const etape = T + 0.02 < e.f14P ? 0 : T + 0.02 < e.f17P ? 1 : 2;
  const t0 = etape === 0 ? e.s8 : etape === 1 ? e.f14P : e.f17P;
  const ech = [[0.5, 0.64], [0.66, 0.86], [0.8, 1.0]][etape];
  const x0 = -6.5 + 0.4 * etape;
  const c = trajet([[x0 + 1.2, SOUV_Z, t0 - 0.3], [x0 - 3.5, SOUV_Z, t0 + 2.4]], T, 2.6 / ech[0]);
  const pl = lila(c.p, c.ry, { ...allure(c, T, 0), bd: [-0.35, -0.2, -1.3], bg: [-0.35, -0.2, -1.3] }, F("normal", "doux", "sourire", [0, -0.3], ["joues"]), { ech: ech[0], sac: etape > 0 });
  sc.acts.push(pl);
  const pn = devant(c.p, c.ry, -RECUL_NOE * (0.75 + 0.25 * etape));
  const n = noe(pn, c.ry, noeCourbe(c.phase + 0.6, T, 1, 0.55), F("normal", "doux", "doux", [0, 0.2], etape === 2 ? ["cernes"] : []), { ech: ech[1], noir: etape > 0 });
  sc.acts.push(n);
  sc.paras.push(tenu("jaune", n, "d", pl, JAUNE, 1.1 * (0.6 + 0.4 * ech[1]), { h: 0.7, pansement: true }));
  duos(sc, T, { sauf: [0, 1, 4] });
}
/** S8 (fin) : aujourd'hui, de face : Noé trempé derrière Lila au sec. */
function aujourdhui8(d: DonneesP, sc: Scene, T: number): void {
  const e = E(d);
  const c = trajet([[-2.0, SOUV_Z, e.pourP - 0.2], [-6.5, SOUV_Z, e.s9 + 0.5]], T, 2.6);
  const pl = lila(c.p, c.ry, { ...allure(c, T, 0), bd: [-0.35, -0.2, -1.3], bg: [-0.35, -0.2, -1.3] }, F("normal", "doux", "sourire", [0, -0.2], ["joues"]));
  sc.acts.push(pl);
  const n = noe(devant(c.p, c.ry, -RECUL_NOE), c.ry, noeCourbe(c.phase + 0.6, T, 1, 0.45), F("normal", "doux", "doux", [0, -0.3], ["cernes"]));
  sc.acts.push(n);
  sc.paras.push(tenu("jaune", n, "d", pl, JAUNE, 1.1, { h: 0.8, pansement: true }));
  duos(sc, T, { sauf: [0, 4] });
}
/** S9 : elle prend le vieux parapluie noir au poignet de Noé, l'ouvre et le tient au-dessus de lui ; ils rentrent ensemble. */
function noir9(d: DonneesP, sc: Scene, T: number): void {
  const e = E(d);
  const pn = devant(STOP, PI / 2, -1.0);
  if (T < e.cestP) {
    const prend = k01(T, e.prend - 0.35, e.prend + 0.15);
    const leve = k01(T, e.ouvert + 0.3, e.etP9 + 0.3);
    const pl = lila(STOP, -PI / 2 + 0.1, tete({ ...debout(T, 0), y: 0.07 * leve, bd: mixM(mixM([-0.35, -0.2, -1.3], [-1.2, -0.1, -0.5], prend), [-2.7, -0.42, -0.2], leve), bg: [-0.35, -0.2, -1.3] }, 0, -0.2 - 0.15 * leve), leve > 0.5 ? F("normal", "doux", "sourire", [0, -0.6], ["larme", "joues"]) : F("normal", "triste", "doux", [0, -0.4], ["larme"]));
    sc.acts.push(pl);
    const n = noe(pn, PI / 2, tete({ ...debout(T, 3), torse: 0.12, bg: mixM([0.15, 0.1, -0.2], [-0.9, 0.0, -0.6], prend * (1 - leve)) }, 0, 0.25), leve > 0.5 ? F("joie", "doux", "sourire", [0, -0.4], ["cernes"]) : F("normal", "triste", "doux", [0, 0.2], ["cernes"]), { noir: T < e.prend });
    sc.acts.push(n);
    if (T >= e.prend) {
      const o = k01(T, e.ouvert, e.ouvert + 0.45);
      const haut = tenu("noir", pl, "d", n, NOIR, 1.15, { h: 0.35 });
      // ouvert dans sa main, à hauteur de poitrine, puis levé au-dessus de son frère
      const bas = ferme("noir", mainD(pl), NOIR, 1.15, -PI / 2);
      const ouvertBas: Para = { ...bas, ouv: 1, sommet: [bas.manche[0] - 0.15, bas.manche[1] + 0.85, bas.manche[2]] };
      sc.paras.push(passe(o < 1 ? bas : ouvertBas, haut, leve, o));
    }
    return;
  }
  // ils rentrent ensemble vers l'est, Lila tient le parapluie noir au-dessus de son grand frère
  const c = trajet([[STOP[0] - 0.4, STOP[2], e.cestP - 0.3], [STOP[0] + 16, STOP[2] + 0.4, e.fin + 0.5]], T, 2.3);
  const pl = lila(c.p, c.ry, { ...allure(c, T, 0), bd: [-2.7, -0.42, -0.2], bg: [-0.35, -0.2, -1.3] }, F("joie", "doux", "sourire", [-0.4, -0.5], ["joues"]));
  const n = noe(cote(c.p, c.ry, 0.75), c.ry, tete({ ...allure(c, T, 1), torse: 0.1, bd: [-0.4, -0.3, -1.0] }, -0.35, 0.15), F("joie", "doux", "sourire", [0.4, 0.3]), { noir: false });
  sc.acts.push(pl, n);
  sc.paras.push(tenu("noir", pl, "d", n, NOIR, 1.15, { h: 0.35 }));
}
/** S10 : la rue ; les duos ; Lila et Noé s'éloignent sous le parapluie noir. */
function final10(d: DonneesP, sc: Scene, T: number): void {
  duos(sc, T);
  noir9(d, sc, T);
}

const memo = new WeakMap<DonneesP, Map<number, Scene>>();
export function scene(d: DonneesP, T: number): Scene {
  let m = memo.get(d);
  if (!m) memo.set(d, (m = new Map()));
  const cle = Math.round(T * 1000);
  const hit = m.get(cle);
  if (hit) return hit;
  const e = E(d);
  const sc: Scene = { acts: [], paras: [] };
  const x = T + 0.02;
  if (x < e.s2) regle1(d, sc, T);
  else if (x < e.s3) duos2(d, sc, T);
  else if (x < e.flashP) matin3(d, sc, T);
  else if (x < e.s4) flash3(d, sc, T);
  else if (x < e.s5) ecole4(d, sc, T);
  else if (x < e.s8) tempete5(d, sc, T);
  else if (x < e.pourP) souvenirs8(d, sc, T);
  else if (x < e.s9) aujourdhui8(d, sc, T);
  else if (x < e.s10) noir9(d, sc, T);
  else final10(d, sc, T);
  for (const v of vols(d)) {
    const p = enVol(v, T);
    if (!p) continue;
    // le parapluie jaune ne vole qu'en S7 (ensuite il n'est plus qu'un point dans le ciel, dessiné par le décor)
    if (v.id === "jaune" && T > e.s8 - 0.05) continue;
    if (v.id === "v1" && T > e.s2 - 0.05) continue;
    if (v.id.startsWith("vt") && (T < e.s5 - 0.05 || T > e.s8 - 0.05)) continue;
    sc.paras.push(p);
  }
  if (m.size > 400) m.clear();
  m.set(cle, sc);
  return sc;
}
export const acteur = (d: DonneesP, T: number, id: string): Act | undefined => scene(d, T).acts.find((a) => a.id === id);
export const para = (d: DonneesP, T: number, id: string): Para | undefined => scene(d, T).paras.find((a) => a.id === id);

// ------------------------------------------------------------------ Ambiances lumineuses
export type Amb = { zen: string; mil: string; hor: string; hemiC: string; hemiS: string; hemiI: number; solC: string; solI: number; dir: V3; envI: number; brume: [string, number, number]; nuit: number; lampes: number; fenetres: number; nuages: number };
const SOLEIL_GRIS: V3 = nrm([0.4, 0.75, 0.55]);
const SOLEIL_MATIN: V3 = nrm([0.75, 0.38, 0.55]);
const LUNE: V3 = nrm([-0.4, 0.7, 0.6]);
const SOLEIL_DORE: V3 = nrm([0.85, 0.2, 0.35]);
export function ambiance(d: DonneesP, T: number): Amb {
  const p = periode(d, T);
  if (p === "gris") return { zen: "#5E6A7A", mil: "#8E98A6", hor: "#C4CAD2", hemiC: "#D8DEE8", hemiS: "#5A5E66", hemiI: 1.0, solC: "#E8ECF2", solI: 1.4, dir: SOLEIL_GRIS, envI: 0.45, brume: ["#A8B0BC", 30, 190], nuit: 0, lampes: 0.35, fenetres: 0.45, nuages: 0.9 };
  if (p === "matin") return { zen: "#6E7E96", mil: "#B8B0A8", hor: "#F0D2B0", hemiC: "#F2E2CC", hemiS: "#5E5248", hemiI: 0.95, solC: "#FFD8A8", solI: 1.7, dir: SOLEIL_MATIN, envI: 0.42, brume: ["#C8B8A8", 30, 200], nuit: 0, lampes: 0.5, fenetres: 0.6, nuages: 0.8 };
  if (p === "souvenir") return { zen: "#7A7E86", mil: "#B8B0A0", hor: "#E6D8BC", hemiC: "#F0E6D2", hemiS: "#6A6258", hemiI: 1.0, solC: "#FFE2B8", solI: 1.5, dir: SOLEIL_MATIN, envI: 0.4, brume: ["#D2C6B0", 26, 170], nuit: 0, lampes: 0.4, fenetres: 0.5, nuages: 0.8 };
  if (p === "ecole") return { zen: "#5A6270", mil: "#7E8690", hor: "#B4B8BE", hemiC: "#CDD3DC", hemiS: "#4E5258", hemiI: 0.95, solC: "#DDE2EA", solI: 1.2, dir: SOLEIL_GRIS, envI: 0.4, brume: ["#9AA0A8", 28, 170], nuit: 0, lampes: 0.3, fenetres: 0.7, nuages: 0.95 };
  if (p === "tempete") return { zen: "#060C1E", mil: "#121E3C", hor: "#24345A", hemiC: "#4A62A8", hemiS: "#161A28", hemiI: 0.7, solC: "#A8BCF0", solI: 0.7, dir: LUNE, envI: 0.2, brume: ["#1A2440", 24, 150], nuit: 1, lampes: 1, fenetres: 1, nuages: 0.6 };
  if (p === "eclaircie") {
    const k = k01(T, E(d).etP9, E(d).cestP + 1.0);
    return k < 0.5
      ? { zen: "#1E2A4E", mil: "#4E4E70", hor: "#C88A6A", hemiC: "#8A90C0", hemiS: "#2A2630", hemiI: 0.8, solC: "#FFB070", solI: 1.2, dir: SOLEIL_DORE, envI: 0.26, brume: ["#5A4A5A", 26, 170], nuit: 0.5, lampes: 1, fenetres: 1, nuages: 0.7 }
      : { zen: "#4A5A86", mil: "#C89A7A", hor: "#FFC88A", hemiC: "#FFD8B0", hemiS: "#5A4438", hemiI: 0.95, solC: "#FFB866", solI: 2.4, dir: SOLEIL_DORE, envI: 0.36, brume: ["#E0A878", 30, 200], nuit: 0.1, lampes: 0.8, fenetres: 0.9, nuages: 0.6 };
  }
  return { zen: "#5A6A92", mil: "#D0A888", hor: "#FFD2A0", hemiC: "#FFE2C2", hemiS: "#5E4A3E", hemiI: 1.0, solC: "#FFC27A", solI: 2.2, dir: SOLEIL_DORE, envI: 0.38, brume: ["#E8B88A", 30, 220], nuit: 0, lampes: 0.8, fenetres: 0.9, nuages: 0.55 };
}
void PREAU;

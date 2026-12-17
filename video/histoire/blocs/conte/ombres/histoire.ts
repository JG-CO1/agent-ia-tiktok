/**
 * « Règle n°12 de la ville : chacun doit tenir son ombre en laisse » (ombres) — l'histoire, image par image. Fichier PUR (aucun DOM, aucun tsx) :
 * lu par les plans, le dessin et les sons. Tout est calé sur les MOTS de la voix (repères [scène, mot] de `npx tsx scripts/mots.ts regle-ombre`) :
 * `t(d, s, k)` = début réel du mot k de la scène s (minutage + 0,13 s, cf. `decalage_mots`), `cut(d, s, k)` = instant de la coupe d'un plan qui
 * démarre sur ce mot. Aucun temps absolu : seules les durées internes d'une action (un saut, un claquement) sont en secondes.
 *
 * LA RÈGLE VISIBLE : chacun tient son OMBRE en laisse. Une ombre = une silhouette plate et noire posée au sol (ou sur un mur, un toit, l'eau, une
 * vitrine), à la forme EXACTE de son propriétaire (même squelette, même pose), un peu vivante (elle flaire, trotte, tire, se cabre), reliée par une
 * LAISSE rouge au poignet droit. Au coucher, les ombres s'allongent et tirent. Les personnages ne projettent AUCUNE autre ombre (famille `sans`).
 * La MÈRE n'a pas d'ombre. L'ombre du NARRATEUR a la silhouette de la mère (cheveux longs, robe) : elle ne tire jamais… jusqu'au dernier rayon.
 *
 * Personnages (apparence identique d'un plan à l'autre) : le NARRATEUR (~12 ans) : ciré jaune, pantalon gris, bottes vertes, cheveux roux courts.
 * La MÈRE (~40 ans) : longue robe bleu nuit, châle crème, longs cheveux bruns détachés (pâle et translucide à partir de « à moitié effacée »).
 * Les habitants : un monsieur pressé, une dame dont l'ombre flaire, un enfant qui trotte, un vieux monsieur au chapeau, la fleuriste, deux vieux
 * accrochés aux lampadaires, des enfants traînés, les danseurs et les musiciens de la fête, un bébé (le souvenir).
 */
import type { Minutage, RecitBlocs } from "../../decoupage";
import type { DonneesConte } from "../lib";
import { CADRAN, CANAL, CHARRETTE, CH, BERCEAU, EAU_Y, FAMILLE, LAMPA_VIEILLE, LAMPA_VIEUX, LAMPE_CH, LANTERNE, MAISONS, PORTE, REVERBERES, SEUL, VITRINE, type V3 } from "./monde";
import { G, H, PI, accroche, alea, assis, borne, bras, court, debout, genou, glisse, k01, lisse, marche, mel, melA, mixM, mixP, pt, squelette, tete, tire, vers, type Pose } from "./poses";

export type DonneesO = DonneesConte & {
  mots: Minutage["mots"];
  /** retard de la piste audio sur le minutage (s) */
  dec: number;
  /** [début réel, fin réelle] de chaque mot, par scène */
  mw: Array<Array<[number, number]>>;
};
export const N = (c: { data: unknown }) => c.data as DonneesO;
export function completer(base: DonneesConte, r: RecitBlocs, m: Minutage): DonneesO {
  const dec = -((r as unknown as { decalage_mots?: number }).decalage_mots ?? 0);
  const mw: DonneesO["mw"] = m.scenes.map(() => []);
  for (const w of m.mots) (mw[w.scene] ??= []).push([w.debut + dec, w.fin + dec]);
  return { ...base, mots: m.mots, dec, mw };
}
export const t = (d: DonneesO, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[0] ?? 0;
export const f = (d: DonneesO, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[1] ?? 0;
export const cut = (d: DonneesO, s: number, k: number) => t(d, s, k) - d.dec - 0.06;
/** Bouche (0 fermée, 1, 2) entre deux instants. */
export function bavarde(T: number, a: number, b: number, g = 0): 0 | 1 | 2 {
  if (T < a || T > b) return 0;
  return ([1, 2, 1, 0, 2, 1] as const)[Math.floor((T - a) * 10 + g * 1.7) % 6];
}

// ------------------------------------------------------------------ Instants clés (tous issus des mots)
export function ev(d: DonneesO) {
  return {
    // 1 la règle
    chacun: cut(d, 0, 6),
    laisse1: t(d, 0, 12),
    une: cut(d, 0, 13),
    echappe: t(d, 0, 16),
    jamais1: t(d, 0, 19),
    // 2 le coucher
    s2: cut(d, 1, 0),
    soleil2: t(d, 1, 3),
    allongent: t(d, 1, 6),
    tirentP: cut(d, 1, 7),
    tirent: t(d, 1, 8),
    chiens: t(d, 1, 11),
    vieuxP: cut(d, 1, 12),
    accrochent: t(d, 1, 14),
    enfantsP: cut(d, 1, 17),
    trainer: t(d, 1, 21),
    entieres: t(d, 1, 25),
    // 3 ma mère
    s3: cut(d, 2, 0),
    jamais3: t(d, 2, 5),
    tireMot: t(d, 2, 6),
    pourtantP: cut(d, 2, 7),
    mere3: t(d, 2, 11),
    mainsP: cut(d, 2, 15),
    deux: t(d, 2, 18),
    elleP: cut(d, 2, 20),
    dombre: t(d, 2, 25),
    croyaisP: cut(d, 2, 26),
    enfuie: t(d, 2, 32),
    // 4 la laisse casse
    s4: cut(d, 3, 0),
    fete: t(d, 3, 4),
    seul: t(d, 3, 6),
    rayonP: cut(d, 3, 10),
    dernier: t(d, 3, 11),
    laisse4: t(d, 3, 14),
    casse: t(d, 3, 16) + 0.08,
    arracheeP: cut(d, 3, 17),
    arrachee: t(d, 3, 20),
    trottoir: t(d, 3, 22),
    fileP: cut(d, 3, 23),
    file: t(d, 3, 26),
    ville4: t(d, 3, 30),
    // 5 la poursuite
    s5: cut(d, 4, 0),
    toits: t(d, 4, 5),
    canalP: cut(d, 4, 6),
    canal: t(d, 4, 9),
    sous: t(d, 4, 10),
    pont: t(d, 4, 12),
    vitrineP: cut(d, 4, 13),
    vitrine: t(d, 4, 15),
    forme: t(d, 4, 20),
    cheveuxP: cut(d, 4, 22),
    cheveux: t(d, 4, 23),
    robe: t(d, 4, 26),
    moiP: cut(d, 4, 27),
    moi5: t(d, 4, 30),
    // 6 à sa place
    s6: cut(d, 5, 0),
    arretee: t(d, 5, 2),
    nous6: t(d, 5, 5),
    piedsP: cut(d, 5, 6),
    pieds: t(d, 5, 7),
    exactement: t(d, 5, 11),
    place6: t(d, 5, 14),
    agenouP: cut(d, 5, 15),
    agenouillee: t(d, 5, 18),
    avoue: t(d, 5, 23),
    avoueF: f(d, 5, 23),
    // 7 né sans ombre (souvenir doré, puis retour)
    s7: cut(d, 6, 0),
    sansOmbre: t(d, 6, 4),
    iciP: cut(d, 6, 5),
    efface7: t(d, 6, 12),
    alorsP: cut(d, 6, 13),
    naissance: t(d, 6, 18),
    donne: t(d, 6, 21),
    sienne: t(d, 6, 23),
    depuisP: cut(d, 6, 24),
    effacee: t(d, 6, 31),
    // 8 garde-la
    s8: cut(d, 7, 0),
    renoue: t(d, 7, 2),
    poignet: t(d, 7, 7),
    ditP: cut(d, 7, 8),
    garde: t(d, 7, 12),
    tai: t(d, 7, 15),
    taiF: f(d, 7, 15),
    marcheP: cut(d, 7, 16),
    couvreP: cut(d, 7, 23),
    couvre: t(d, 7, 28),
    // 9 demain
    s9: cut(d, 8, 0),
    efface9: t(d, 8, 5),
    r13P: cut(d, 8, 6),
    demain: t(d, 8, 8),
    etP: cut(d, 8, 9),
    ombreP: cut(d, 8, 16),
    fin: d.fin,
  };
}
export type Ev = ReturnType<typeof ev>;
const memoEv = new WeakMap<DonneesO, Ev>();
export const E = (d: DonneesO): Ev => {
  let e = memoEv.get(d);
  if (!e) memoEv.set(d, (e = ev(d)));
  return e;
};
export const lin = (pts: Array<[number, number]>, x: number) => {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) return pts[i - 1][1] + ((pts[i][1] - pts[i - 1][1]) * (x - pts[i - 1][0])) / Math.max(1e-4, pts[i][0] - pts[i - 1][0]);
  return pts[pts.length - 1][1];
};
const nrm = (v: V3): V3 => {
  const n = Math.hypot(...v) || 1;
  return [v[0] / n, v[1] / n, v[2] / n];
};
const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const rotY = (v: V3, a: number): V3 => [v[0] * Math.cos(a) + v[2] * Math.sin(a), v[1], -v[0] * Math.sin(a) + v[2] * Math.cos(a)];

// ------------------------------------------------------------------ Phases et lumière
/**
 * Phase de la journée : 0 soleil rasant doré (S1), 1 coucher orange (S2-S3), 1,5 dernier rayon rouge (S4), 2 crépuscule bleu (S5-S6),
 * 3 nuit (S7 présent, S8-S9). Valeur continue.
 */
export function phase(d: DonneesO, T: number): number {
  const e = E(d);
  if (T < e.s2) return 0;
  if (T < e.s3) return lin([[e.s2, 0.05], [e.entieres, 0.95]], T);
  if (T < e.s4) return lin([[e.s3, 1.0], [e.s4, 1.12]], T);
  if (T < e.s5) return lin([[e.s4, 1.18], [e.dernier, 1.32], [e.casse + 0.2, 1.52], [e.file, 1.8], [e.s5, 2.0]], T);
  if (T < e.depuisP) return lin([[e.s5, 2.0], [e.s7, 2.25]], T);
  return 3;
}
/** Élévation du soleil (rad) selon la phase : il passe derrière les toits du bout du canal au dernier rayon. */
export function elevation(p: number): number {
  return lin([[0, 0.25], [1, 0.115], [1.18, 0.085], [1.32, 0.064], [1.52, 0.02], [1.7, -0.05]], p);
}
export type Amb = { zen: string; mil: string; hor: string; sol: V3; solC: string; solI: number; halo: number; disque: number; nuit: number; nuages: number; hemiC: string; hemiS: string; hemiI: number; envI: number; brume: [string, number, number] };
type Pal = Omit<Amb, "sol">;
const P0: Pal = { zen: "#3C78C2", mil: "#98C0E2", hor: "#FFD49A", solC: "#FFCB82", solI: 3.1, halo: 1.0, disque: 4, nuit: 0, nuages: 0.35, hemiC: "#CFE0F4", hemiS: "#8A5C40", hemiI: 0.78, envI: 0.38, brume: ["#F0CFA0", 130, 620] };
const P1: Pal = { zen: "#3A3A84", mil: "#DC8A6E", hor: "#FF9A4C", solC: "#FF9452", solI: 2.8, halo: 1.6, disque: 6, nuit: 0, nuages: 0.6, hemiC: "#F0AA86", hemiS: "#5A3A36", hemiI: 0.72, envI: 0.32, brume: ["#E89068", 110, 560] };
const P15: Pal = { zen: "#2A2A6E", mil: "#B8506E", hor: "#FF6236", solC: "#FF6A3E", solI: 2.0, halo: 2.0, disque: 7, nuit: 0.05, nuages: 0.6, hemiC: "#D27A92", hemiS: "#3E2838", hemiI: 0.72, envI: 0.28, brume: ["#B85870", 100, 520] };
const P2: Pal = { zen: "#121A52", mil: "#34489A", hor: "#D4869C", solC: "#8A98DA", solI: 0.75, halo: 0.6, disque: 0, nuit: 0.35, nuages: 0.38, hemiC: "#7484CC", hemiS: "#261E34", hemiI: 0.78, envI: 0.26, brume: ["#40467E", 90, 460] };
const P3: Pal = { zen: "#060A22", mil: "#141C48", hor: "#2E3670", solC: "#AEBEF0", solI: 0.75, halo: 0.3, disque: 1.4, nuit: 1, nuages: 0.12, hemiC: "#4250A0", hemiS: "#15131E", hemiI: 0.62, envI: 0.2, brume: ["#161C40", 80, 360] };
const hx = (h: string) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
export const melC = (a: string, b: string, k: number) => "#" + hx(a).map((v, i) => Math.round(v + (hx(b)[i] - v) * borne(k)).toString(16).padStart(2, "0")).join("");
function melPal(a: Pal, b: Pal, k: number): Pal {
  const m = (x: number, y: number) => mel(x, y, borne(k));
  return { zen: melC(a.zen, b.zen, k), mil: melC(a.mil, b.mil, k), hor: melC(a.hor, b.hor, k), solC: melC(a.solC, b.solC, k), solI: m(a.solI, b.solI), halo: m(a.halo, b.halo), disque: m(a.disque, b.disque), nuit: m(a.nuit, b.nuit), nuages: m(a.nuages, b.nuages), hemiC: melC(a.hemiC, b.hemiC, k), hemiS: melC(a.hemiS, b.hemiS, k), hemiI: m(a.hemiI, b.hemiI), envI: m(a.envI, b.envI), brume: [melC(a.brume[0], b.brume[0], k), m(a.brume[1], b.brume[1]), m(a.brume[2], b.brume[2])] };
}
/** Direction du soleil (vers lui) : ouest, très légèrement au sud (les ombres partent vers l'est). La nuit : la lune, au sud-est. */
export function dirSoleil(p: number): V3 {
  if (p >= 2.6) return nrm([0.42, 0.62, 0.58]);
  if (p >= 1.75) return nrm([-0.9, 0.34, 0.26]);
  const el = elevation(p);
  return nrm([-Math.cos(el), Math.sin(el), Math.cos(el) * 0.07]);
}
/** Ambiance du ciel et des lumières (`fb` = le souvenir doré, la nuit dans la chambre). */
export function ambiance(d: DonneesO, T: number, fb = false): Amb {
  if (fb) return { ...P1, zen: "#20183E", mil: "#5A3E5E", hor: "#B07A5A", solC: "#FFC27A", solI: 0.4, disque: 0, nuit: 0.4, halo: 0.2, hemiC: "#FFD2A0", hemiS: "#6A4A34", hemiI: 0.55, sol: nrm([0.2, 0.5, -0.8]), brume: ["#3A2A30", 60, 300] };
  const p = phase(d, T);
  const pal = p <= 1 ? melPal(P0, P1, p) : p <= 1.5 ? melPal(P1, P15, (p - 1) / 0.5) : p <= 2 ? melPal(P15, P2, (p - 1.5) / 0.5) : melPal(P2, P3, Math.min(1, (p - 2.25) / 0.75));
  return { ...pal, sol: dirSoleil(p) };
}
/** Réverbères et lanternes allumés (0 → 1). */
export const lampes = (d: DonneesO, T: number) => k01(phase(d, T), 1.25, 1.75);
/** Guirlandes de la fête (scène 4). */
export function guirlande(d: DonneesO, T: number): number {
  const e = E(d);
  return T >= e.s4 - 0.1 && T < e.s5 ? 1 : 0;
}
/** Proportion de fenêtres allumées. */
export function partFenetres(d: DonneesO, T: number): number {
  const p = phase(d, T);
  return p < 0.8 ? 0 : p < 1.6 ? 0.2 : p < 2.6 ? 0.42 : 0.6;
}

// ------------------------------------------------------------------ Personnages et ombres
export type Yeux = "normal" | "grand" | "plisse" | "ferme" | "joie" | "bas" | "haut" | "clin";
export type Sourcils = "plat" | "inquiet" | "colere" | "haut" | "triste" | "doux";
export type Bouche = "ferme" | "sourire" | "rire" | "triste" | "o" | "pince" | "doux" | "grimace" | "dents";
export type Trait = "joues" | "larme" | "larmes" | "rides" | "moustache" | "cils" | "taches" | "rougeur" | "cernes" | "sueur";
export type Face = { yeux: Yeux; sourcils: Sourcils; bouche: Bouche; regard?: [number, number]; traits?: Trait[] };
export const F = (yeux: Yeux, sourcils: Sourcils, bouche: Bouche, regard: [number, number] = [0, 0], traits: Trait[] = []): Face => ({ yeux, sourcils, bouche, regard, traits });
export type Role = "fils" | "mere" | "vieux" | "vieille" | "enfant" | "passant" | "fleuriste" | "musicien" | "bebe";
export type Act = {
  id: string;
  role: Role;
  v: number;
  p: V3;
  ry: number;
  rx?: number;
  rz?: number;
  ech?: number;
  pose: Pose;
  face: Face;
  ouv: number;
  /** opacité (< 1 : la mère « à moitié effacée », un passant qui s'efface) */
  opac?: number;
  tient?: "accordeon" | "tambour" | "fleurs" | "canne";
};
/**
 * Une OMBRE : silhouette (forme = rôle `forme`, même squelette et même pose `pose`) aplatie sur une surface. Repère : `O` (pieds, sur la
 * surface), `U` (direction de la tête, dans la surface), `Lat` (latéral, dans la surface), `Nn` (normale) ; `s` = étirement le long de `U`,
 * `w` = largeur. `th` = 0 : silhouette de face ; π/2 : de profil (course).
 */
export type Ombre = { id: string; forme: Role; v: number; ech: number; pose: Pose; th: number; O: V3; U: V3; Lat: V3; Nn: V3; s: number; w: number; lueur?: number };
/** Une laisse (ou un bout de laisse) : polyligne. */
export type Laisse = { pts: V3[]; ep?: number; id?: string };
export type Scene = { acts: Act[]; ombres: Ombre[]; laisses: Laisse[]; lueurs: Array<{ p: V3; k: number }> };

type Sq = ReturnType<typeof squelette>;
const sqDe = (a: { p: V3; ry: number; pose: Pose; ech?: number; rx?: number }): Sq => squelette(a.p, a.ry, a.pose, a.ech ?? 1, a.rx ?? 0);
/** Tête (monde) d'un acteur. */
export const teteDe = (a: Act): V3 => pt(sqDe(a).tete, [0, 0.4, 0]);
/** Main droite / gauche (monde) d'un acteur. */
export const mainD = (a: Act): V3 => pt(sqDe(a).coudeD, [0, -0.5, 0.04]);
export const mainG = (a: Act): V3 => pt(sqDe(a).coudeG, [0, -0.5, 0.04]);
/** Point d'une silhouette (repère local du personnage, pieds à l'origine) projeté sur la surface de l'ombre. */
export function projette(o: Ombre, q: V3): V3 {
  return [o.O[0] + o.Lat[0] * q[0] * o.w + o.U[0] * q[1] * o.s + o.Nn[0] * q[2] * 0.004, o.O[1] + o.Lat[1] * q[0] * o.w + o.U[1] * q[1] * o.s + o.Nn[1] * q[2] * 0.004, o.O[2] + o.Lat[2] * q[0] * o.w + o.U[2] * q[1] * o.s + o.Nn[2] * q[2] * 0.004];
}
/** Cou de l'ombre (monde) : là où s'accroche la laisse. */
export function couOmbre(o: Ombre): V3 {
  const sq = squelette([0, 0, 0], o.th, o.pose, o.ech, 0);
  return projette(o, pt(sq.torse, [0, 0.98, 0]));
}
/** Hauteur de la surface au sol en (x, z) : eau du canal ou pavés. */
export const solY = (x: number, z: number) => (Math.abs(z) < CANAL.z - 0.05 && x < CANAL.x1 && x > CANAL.x0 ? EAU_Y + 0.05 : 0.045);
/** Ombre posée au sol en `O`, tête vers `dir` (horizontal), basculée (cabrée) de `cab` rad autour de ses pieds. */
export function ombreSol(id: string, forme: Role, v: number, ech: number, pose: Pose, th: number, O: V3, dir: V3, s: number, o: { cab?: number; w?: number; lueur?: number } = {}): Ombre {
  const U0 = nrm([dir[0], 0, dir[2]]);
  const N0: V3 = [0, 1, 0];
  const Lat = cross(N0, U0);
  // une ombre très étirée ne se cabre presque pas (sinon : une planche noire dressée) ; la tête ne monte jamais de plus de 0,5
  const a = s > 1.6 ? Math.min(o.cab ?? 0, 0.5 / (2.9 * s)) : (o.cab ?? 0);
  const U: V3 = add([U0[0] * Math.cos(a), U0[1] * Math.cos(a), U0[2] * Math.cos(a)], N0, Math.sin(a));
  const Nn: V3 = add([0, Math.cos(a), 0], U0, -Math.sin(a));
  return { id, forme, v, ech, pose, th, O: [O[0], solY(O[0], O[2]) + 0.03 * Math.sin(a), O[2]], U, Lat, Nn, s, w: o.w ?? 1, lueur: o.lueur };
}
/** Ombre debout sur un plan vertical (mur, vitrine) : `Lat` horizontal, normale `n`. */
export function ombreMur(id: string, forme: Role, v: number, ech: number, pose: Pose, th: number, O: V3, n: V3, s = 1, lueur?: number): Ombre {
  const Nn = nrm(n);
  const U: V3 = [0, 1, 0];
  return { id, forme, v, ech, pose, th, O, U, Lat: cross(U, Nn), Nn, s, w: 1, lueur };
}

/**
 * Ombre qui COURT au sol : de profil, couchée en travers de sa course (tête vers le nord, à l'opposé des caméras des quais), comme une
 * silhouette de dessin animé qui file. `trav` = direction de la course (horizontale).
 */
export function ombreCourse(id: string, forme: Role, v: number, ech: number, pose: Pose, O: V3, trav: V3, s: number, o: { cab?: number; w?: number; lueur?: number } = {}): Ombre {
  const t = nrm([trav[0], 0, trav[2]]);
  let U: V3 = [-t[2], 0, t[0]];
  if (U[2] > 1e-6 || (Math.abs(U[2]) <= 1e-6 && U[0] > 0)) U = [-U[0], 0, -U[2]];
  const Lat: V3 = [U[2], 0, -U[0]];
  const th = Lat[0] * t[0] + Lat[2] * t[2] > 0 ? PI / 2 : -PI / 2;
  return ombreSol(id, forme, v, ech, pose, th, O, U, s, o);
}

/** Direction (horizontale) et étirement des ombres à l'endroit `p` : le soleil le jour ; la nuit, le réverbère le plus proche. */
export function lumiereOmbre(d: DonneesO, T: number, p: V3, fb = false): { dir: V3; s: number } {
  if (fb) {
    const v: V3 = [p[0] - LAMPE_CH[0], 0, p[2] - LAMPE_CH[2]];
    const l = Math.hypot(v[0], v[2]);
    return { dir: l > 0.3 ? [v[0] / l, 0, v[2] / l] : [0.6, 0, 0.8], s: Math.min(1.9, 0.9 + l * 0.32) };
  }
  const ph = phase(d, T);
  if (ph < 1.72) {
    const so = dirSoleil(ph);
    return { dir: nrm([-so[0], 0, -so[2]]), s: lin([[0, 1.45], [1, 2.9], [1.32, 3.6], [1.52, 4.6], [1.72, 4.0]], ph) };
  }
  const sources: V3[] = REVERBERES.map(([x, z]) => [x, 4.2, z] as V3);
  sources.push(LANTERNE);
  let best: V3 | null = null;
  let bd = 1e9;
  for (const q of sources) {
    const dd = Math.hypot(q[0] - p[0], q[2] - p[2]);
    if (dd < bd) {
      bd = dd;
      best = q;
    }
  }
  if (!best || bd > 13 || bd < 0.4) return { dir: [1, 0, 0.15], s: 1.7 };
  return { dir: nrm([p[0] - best[0], 0, p[2] - best[2]]), s: Math.min(2.4, 0.95 + bd * 0.17) };
}

/** Une laisse de `a` à `b` qui pend (`tension` 0 molle → 1 tendue), sans passer sous la surface. */
export function corde(a: V3, b: V3, tension: number, sol = -99, n = 9): V3[] {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const sag = (1 - borne(tension)) * Math.min(1.4, 0.22 * l);
  const out: V3[] = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const y = mel(a[1], b[1], u) - sag * 4 * u * (1 - u);
    out.push([mel(a[0], b[0], u), Math.max(y, sol + 0.03), mel(a[2], b[2], u)]);
  }
  return out;
}

// ------------------------------------------------------------------ Habitants : ombres vivantes
type Anim = "calme" | "flaire" | "trotte" | "tire" | "traine";
type OptH = { forme?: Role; anim: Anim; gap?: number; g?: number; s?: number; dir?: V3; fb?: boolean; tension?: number; cab?: number };
/** Pose et comportement d'une ombre selon son humeur. */
function poseOmbre(base: Pose, anim: Anim, T: number, g: number): { pose: Pose; th: number; wob: number; gap: number; tension: number; cab: number } {
  switch (anim) {
    case "flaire": {
      // tête qui fouille à droite, à gauche ; le corps ondule
      const s = Math.sin(T * 2.6 + g);
      return { pose: tete(debout(T, g), 0.5 * s, 0.4, 0.2 * s), th: 0, wob: 0.28 * s + 0.1 * Math.sin(T * 5.3 + g), gap: 0.35 + 0.25 * Math.abs(Math.sin(T * 1.3 + g)), tension: 0.5, cab: 0 };
    }
    case "trotte":
      return { pose: court(T * 9 + g, 1.1), th: PI / 2, wob: 0.08 * Math.sin(T * 4 + g), gap: 0.15, tension: 0.35, cab: 0 };
    case "tire": {
      const s = Math.abs(Math.sin(T * 3.1 + g));
      return { pose: court(T * 11 + g, 1.5), th: 0.75, wob: 0.18 * Math.sin(T * 3.7 + g), gap: 0.9 + 0.7 * s, tension: 1, cab: 0.06 + 0.1 * s };
    }
    case "traine":
      return { pose: tete(debout(T, g), 0.2 * Math.sin(T * 1.1 + g), 0), th: 0, wob: 0.05 * Math.sin(T + g), gap: 0, tension: 0.15, cab: 0 };
    default:
      return { pose: base, th: 0, wob: 0.03 * Math.sin(T * 0.9 + g), gap: 0, tension: 0.3, cab: 0 };
  }
}
/** Ajoute un habitant, son ombre vivante (même forme, sauf `forme`) et la laisse qui les relie. */
function habitant(d: DonneesO, sc: Scene, T: number, a: Act, o: OptH): Ombre {
  sc.acts.push(a);
  const lo = lumiereOmbre(d, T, a.p, o.fb);
  const g = o.g ?? alea(a.v * 3.1) * 6;
  const po = poseOmbre(a.pose, o.anim, T, g);
  const dir = rotY(o.dir ?? lo.dir, po.wob);
  const gap = o.gap ?? po.gap;
  const pieds: V3 = [a.p[0], 0, a.p[2]];
  const O = add(pieds, dir, gap);
  const forme = o.forme ?? a.role;
  const ech = o.forme && o.forme !== a.role ? 1 : (a.ech ?? 1);
  const om =
    o.anim === "trotte"
      ? ombreCourse(`o-${a.id}`, forme, a.v, ech, po.pose, add(pieds, [Math.sin(a.ry), 0, Math.cos(a.ry)], 0.5 + gap), [Math.sin(a.ry), 0, Math.cos(a.ry)], 1.15, { cab: 0.05 })
      : ombreSol(`o-${a.id}`, forme, a.v, ech, o.anim === "calme" || o.anim === "traine" ? a.pose : po.pose, po.th, O, dir, o.s ?? lo.s, { cab: o.cab ?? po.cab });
  sc.ombres.push(om);
  const m = mainD(a);
  const cou = couOmbre(om);
  sc.laisses.push({ pts: corde(m, cou, o.tension ?? po.tension, om.O[1]), id: a.id });
  return om;
}

// ------------------------------------------------------------------ Trajets
type Chemin = { p: V3; ry: number; vit: number; phase: number };
/** Trajet par points [x, z, instant] (pieds au sol) ; vitesse et phase de marche. */
function trajet(pts: Array<[number, number, number]>, T: number, pas = 2.2): Chemin {
  if (T <= pts[0][2]) return { p: [pts[0][0], 0, pts[0][1]], ry: Math.atan2(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]), vit: 0, phase: 0 };
  let dist = 0;
  for (let i = 1; i < pts.length; i++) {
    const [x0, z0, t0] = pts[i - 1];
    const [x1, z1, t1] = pts[i];
    const l = Math.hypot(x1 - x0, z1 - z0);
    if (T <= t1) {
      const k = (T - t0) / Math.max(1e-3, t1 - t0);
      return { p: [mel(x0, x1, k), 0, mel(z0, z1, k)], ry: l > 0.01 ? Math.atan2(x1 - x0, z1 - z0) : Math.atan2(pts[i - 1][0] - (pts[i - 2]?.[0] ?? x0 - 1), pts[i - 1][1] - (pts[i - 2]?.[1] ?? z0)), vit: l > 0.01 ? l / Math.max(1e-3, t1 - t0) : 0, phase: (dist + l * k) * pas };
    }
    dist += l;
  }
  const a = pts[pts.length - 2];
  const b = pts[pts.length - 1];
  return { p: [b[0], 0, b[1]], ry: Math.atan2(b[0] - a[0], b[1] - a[1]), vit: 0, phase: dist * pas };
}
const allure = (c: Chemin, T: number, g = 0): Pose => (c.vit < 0.05 ? debout(T, g) : c.vit > 3 ? court(c.phase, 1.6) : marche(c.phase, Math.min(1.1, 0.55 + 0.4 * c.vit)));
/** Marcheur en ligne droite (x0, z0) → direction `ry`, vitesse `v` (u/s), depuis l'instant t0. */
function ligne(x0: number, z0: number, ry: number, v: number, T: number, t0 = 0): Chemin {
  const u = Math.max(0, T - t0) * v;
  return { p: [x0 + Math.sin(ry) * u, 0, z0 + Math.cos(ry) * u], ry, vit: v, phase: u * 2.2 };
}

// ------------------------------------------------------------------ Scènes 1-2 : la place et les quais au soleil rasant
function place(d: DonneesO, sc: Scene, T: number): void {
  const e = E(d);
  const tirage = k01(T, e.allongent - 0.3, e.tirent + 0.2);
  // un monsieur pressé : son ombre TIRE devant lui (il se penche en arrière)
  const c1 = ligne(5.0, 2.6, PI / 2, 0.9 + 0.5 * tirage, T);
  const p1 = bras({ ...marche(c1.phase, 0.9), torse: -0.12 - 0.15 * tirage }, H.tendu(0.1 * Math.sin(T * 3)), undefined);
  habitant(d, sc, T, { id: "w1", role: "passant", v: 1, p: c1.p, ry: c1.ry, rx: -0.08 - 0.14 * tirage, pose: tete(p1, 0, -0.05), face: F("grand", "haut", "o", [0.3, 0.2]), ouv: 0 }, { anim: "tire" });
  // une dame : son ombre FLAIRE autour d'elle, puis tire
  const c2 = ligne(13.6, 7.2, 0.9, 0.45, T);
  habitant(d, sc, T, { id: "w2", role: "passant", v: 2, p: c2.p, ry: c2.ry, pose: bras(marche(c2.phase, 0.6), H.laisse(0.05 * Math.sin(T * 2)), undefined), face: F("normal", "doux", "sourire", [0.4, 0.3]), ouv: 0 }, { anim: tirage > 0.5 ? "tire" : "flaire" });
  // un enfant qui trotte, son ombre trotte avec lui
  const c3 = ligne(8.6, -1.6, PI / 2 - 0.15, 1.25 + 0.6 * tirage, T);
  habitant(d, sc, T, { id: "w3", role: "enfant", v: 3, p: c3.p, ry: c3.ry, ech: 0.62, pose: court(c3.phase * 1.3, 1.1), face: F("joie", "haut", "rire", [0, 0], ["joues"]), ouv: Math.sin(T * 9) > 0 ? 2 : 1 }, { anim: "trotte" });
  // un vieux monsieur au chapeau, immobile face au soleil : son ombre sage derrière lui
  const pv: V3 = [21.0, 0, 4.6];
  habitant(d, sc, T, { id: "w4", role: "vieux", v: 4, p: pv, ry: -PI / 2 + 0.3 * Math.sin(T * 0.4), pose: tete(bras(debout(T, 4), H.laisse(), undefined), 0.25 * Math.sin(T * 0.7), -0.08), face: F("plisse", "doux", "sourire", [0, 0.2], ["rides", "moustache"]), ouv: 0, tient: "canne" }, { anim: tirage > 0.5 ? "tire" : "calme" });
  // un passant qui marche vers le soleil : son ombre le suit, traînée derrière
  const c5 = ligne(25.5, -3.4, -PI / 2 - 0.1, 0.8, T);
  habitant(d, sc, T, { id: "w5", role: "passant", v: 5, p: c5.p, ry: c5.ry, pose: bras(marche(c5.phase, 0.8), [0.35, 0.1, -0.2], undefined), face: F("normal", "plat", "ferme", [0, 0.1]), ouv: 0 }, { anim: tirage > 0.5 ? "tire" : "traine", gap: tirage > 0.5 ? undefined : 0 });
  // la fleuriste près de sa charrette et du panneau : son ombre flaire les seaux de fleurs
  const pf: V3 = [CHARRETTE[0] - 0.4, 0, CHARRETTE[2] + 1.7];
  habitant(d, sc, T, { id: "fl", role: "fleuriste", v: 6, p: pf, ry: 1.9 + 0.15 * Math.sin(T * 0.6), pose: tete(bras(debout(T, 6), H.laisse(0.05 * Math.sin(T * 1.4)), [-0.7, 0.2, -0.9]), 0.3 * Math.sin(T * 0.8), 0), face: F("normal", "doux", "sourire", [0.2, 0.1], ["joues"]), ouv: 0, tient: "fleurs" }, { anim: tirage > 0.5 ? "tire" : "flaire", g: 1.3 });
  // un couple sur le bord du canal
  const c6 = ligne(4.2, -8.6, PI / 2 + 0.25, 0.55, T);
  habitant(d, sc, T, { id: "w6", role: "passant", v: 7, p: c6.p, ry: c6.ry, pose: marche(c6.phase, 0.7), face: F("normal", "doux", "sourire"), ouv: 0 }, { anim: tirage > 0.5 ? "tire" : "trotte" });
  const c7 = ligne(4.9, -9.6, PI / 2 + 0.25, 0.55, T);
  habitant(d, sc, T, { id: "w7", role: "passant", v: 8, p: c7.p, ry: c7.ry, pose: marche(c7.phase + 1.4, 0.7), face: F("normal", "doux", "sourire"), ouv: 0 }, { anim: tirage > 0.5 ? "tire" : "calme" });
}
/** Scène 1 (fin) : une ombre échappée file sur le quai puis sur l'eau, vers le soleil ; son propriétaire tend le bras. */
function echappee(d: DonneesO, sc: Scene, T: number): void {
  const e = E(d);
  if (T < e.une - 0.5 || T > e.s2 + 0.5) return;
  const pa: V3 = [-2.6, 0, -8.2];
  const k = k01(T, e.une, e.une + 0.5);
  sc.acts.push({ id: "perdu", role: "passant", v: 9, p: pa, ry: -PI / 2 + 0.2, pose: tete(bras(debout(T, 2), mixM([0, 0.06, -0.05], H.tend(0.1 * Math.sin(T * 4)), k), undefined), 0, 0.05), face: F("grand", "inquiet", "o", [0, 0]), ouv: 0 });
  // le bout de laisse cassé qui pend de son poignet
  const m = mainD(sc.acts[sc.acts.length - 1]);
  sc.laisses.push({ pts: corde(m, [m[0] - 0.2, 0.06, m[2] + 0.3], 0.4, 0) });
  // l'ombre : du quai (x = -4) à l'eau, puis au loin vers l'ouest
  const u = Math.max(0, T - e.une);
  const x = -4.5 - 7.5 * u - 1.6 * u * u;
  const z = lin([[-4.5, -8.0], [-9, -6.0], [-14, -2.0], [-40, -0.5]], x);
  const om = ombreCourse("o-perdu", "passant", 9, 1, court(T * 12, 1.6), [x, 0, z], [-1, 0, 0.12], 1.25, { cab: 0.08 * Math.abs(Math.sin(T * 6)) });
  sc.ombres.push(om);
  const cou = couOmbre(om);
  sc.laisses.push({ pts: corde(cou, add(cou, [1.6, 0, 0.2]), 0.2, om.O[1]) });
}
/** Scène 2 : sur le quai nord, au coucher — un monsieur tiré, deux vieux accrochés aux lampadaires, des enfants traînés. */
function quaiCoucher(d: DonneesO, sc: Scene, T: number): void {
  const e = E(d);
  // le monsieur tiré (il glisse sur ses talons vers l'est)
  const xb = -6.5 + Math.max(0, T - e.s2) * 0.75;
  habitant(d, sc, T, { id: "b1", role: "passant", v: 11, p: [xb, 0, -7.6], ry: PI / 2, rx: -0.32, pose: tire(T, 1), face: F("grand", "inquiet", "dents", [0, 0.1], ["sueur"]), ouv: 0 }, { anim: "tire", gap: 1.6 + 0.6 * Math.abs(Math.sin(T * 2.7)) });
  const xc = -10.5 + Math.max(0, T - e.s2) * 0.6;
  habitant(d, sc, T, { id: "b2", role: "passant", v: 12, p: [xc, 0, -10.0], ry: PI / 2 - 0.1, rx: -0.26, pose: tire(T, 2.4), face: F("grand", "haut", "o", [0, 0]), ouv: 0 }, { anim: "tire", gap: 1.3 + 0.5 * Math.abs(Math.sin(T * 3.1)) });
  // les deux vieux accrochés aux lampadaires, à l'horizontale, l'ombre qui tire vers l'est
  for (const [id, L, role, v, g] of [["v1", LAMPA_VIEUX, "vieux", 4, 0], ["v2", LAMPA_VIEILLE, "vieille", 14, 1.7]] as Array<[string, V3, Role, number, number]>) {
    const k = k01(T, e.vieuxP - 0.8, e.accrochent);
    const hy = 1.75 + 0.15 * Math.sin(T * 3 + g);
    const pieds: V3 = [L[0] + 0.25 + 2.55 * k, mel(0, hy - 0.2, k), L[2] + 0.05 * Math.sin(T * 2 + g)];
    const a: Act = { id, role, v, p: pieds, ry: -PI / 2, rx: (PI / 2 - 0.12) * k, pose: k > 0.5 ? accroche(T, g) : tire(T, g), face: F("grand", "haut", "o", [0, 0], ["rides"]), ouv: Math.sin(T * 5 + g) > 0.3 ? 1 : 0 };
    sc.acts.push(a);
    const lo = lumiereOmbre(d, T, pieds);
    const O: V3 = [pieds[0] + 1.0 + 0.4 * Math.abs(Math.sin(T * 3 + g)), 0, pieds[2]];
    const om = ombreCourse(`o-${id}`, role, v, 1, court(T * 12 + g, 1.6), O, rotY(lo.dir, 0.12 * Math.sin(T * 3.3 + g)), 1.3, { cab: 0.12 * Math.abs(Math.sin(T * 4 + g)) });
    sc.ombres.push(om);
    sc.laisses.push({ pts: corde(mainD(a), couOmbre(om), 1, 0) });
  }
  // les enfants traînés sur les pavés, assis, tirés par leur ombre
  if (T > e.enfantsP - 0.6) {
    [[-46, -6.9, 0], [-49.5, -8.7, 1], [-53, -10.2, 2]].forEach(([x0, z, i]) => {
      const u = Math.max(0, T - e.enfantsP + 0.6);
      const x = x0 + 6.2 * u + 0.4 * Math.sin(u * 3 + i);
      const a: Act = { id: `kt${i}`, role: "enfant", v: 20 + i, p: [x, 0, z + 0.15 * Math.sin(u * 4 + i)], ry: PI / 2, ech: 0.62, pose: glisse(T, i), face: F("joie", "haut", i === 1 ? "o" : "rire", [0, 0], ["joues"]), ouv: Math.sin(T * 8 + i) > 0 ? 2 : 1 };
      habitant(d, sc, T, a, { anim: "tire", gap: 0.6 + 0.4 * Math.abs(Math.sin(T * 3 + i)) });
    });
  }
}

// ------------------------------------------------------------------ Scène 3 : le quai du soir ; la mère tient la laisse avec lui ; elle n'a pas d'ombre
/** Marche de la mère et du fils sur le quai nord (scène 3). */
function marcheQuai(d: DonneesO, T: number): Chemin {
  const e = E(d);
  return trajet([[-17.5, -8.6, e.s3 - 0.3], [-14.6, -8.6, e.elleP], [-14.6, -8.6, e.s4]], T, 2.4);
}
function soirQuai(d: DonneesO, sc: Scene, T: number): void {
  const e = E(d);
  const c = marcheQuai(d, T);
  const arret = c.vit < 0.05;
  // le fils : marche à côté d'elle (à sa droite à lui : côté canal), son ombre sage à ses pieds
  const pf: V3 = [c.p[0], 0, c.p[2] + 0.55];
  const regarde = k01(T, e.croyaisP, e.croyaisP + 0.6);
  const fils: Act = { id: "fils", role: "fils", v: 0, p: pf, ry: melA(PI / 2, vers(pf, [c.p[0], 0, c.p[2] - 0.75]), regarde), ech: 0.8, pose: tete(bras(arret ? debout(T, 1) : marche(c.phase + 1.2, 0.7), H.laisse(), undefined), 0, -0.25 * regarde), face: regarde > 0.5 ? F("normal", "inquiet", "ferme", [0, -0.5]) : F("normal", "doux", "sourire", [0.3, 0]), ouv: 0 };
  // la mère : de l'autre côté, elle tient la laisse avec lui, à deux mains ; aucune ombre au sol
  const pm: V3 = [c.p[0] + 0.15, 0, c.p[2] - 0.75];
  const versSoleil = k01(T, e.croyaisP, e.croyaisP + 0.8);
  const mere: Act = { id: "mere", role: "mere", v: 0, p: pm, ry: melA(PI / 2, -PI / 2 + 0.25, versSoleil), pose: tete(bras(arret ? debout(T, 5) : marche(c.phase, 0.6), H.deuxMains(0.05 * Math.sin(T * 1.3)), H.deuxMains(-0.03 * Math.sin(T * 1.3))), 0.15 * Math.sin(T * 0.6), -0.05), face: versSoleil > 0.4 ? F("bas", "triste", "doux", [0, 0.1]) : F("normal", "doux", "doux", [-0.3, 0.3]), ouv: 0 };
  sc.acts.push(mere);
  const lo = lumiereOmbre(d, T, pf);
  sc.acts.push(fils);
  const om = ombreSol("o-fils", "mere", 0, 1, debout(T, 5), 0, [pf[0], 0, pf[2]], rotY(lo.dir, 0.02 * Math.sin(T * 0.7)), lo.s * 0.95);
  sc.ombres.push(om);
  // la laisse : du poignet du fils, dans les deux mains de la mère, jusqu'au cou de l'ombre
  const mm = mainsMere(mere, versSoleil);
  const cou = couOmbre(om);
  sc.laisses.push({ pts: [...corde(mainD(fils), mm, 0.6, 0, 3), ...corde(mm, cou, 0.45, 0).slice(1)] });
  // autour : des habitants dont l'ombre tire, flaire, trotte
  habitant(d, sc, T, { id: "q1", role: "passant", v: 15, p: [-8.4 + Math.max(0, T - e.s3) * 0.4, 0, -6.2], ry: PI / 2, rx: -0.24, pose: tire(T, 0.5), face: F("grand", "inquiet", "dents", [0, 0]), ouv: 0 }, { anim: "tire", gap: 1.4 + 0.5 * Math.abs(Math.sin(T * 2.4)) });
  habitant(d, sc, T, { id: "q2", role: "passant", v: 16, p: [-21.5, 0, -10.2], ry: 2.2 + 0.2 * Math.sin(T * 0.5), pose: tete(bras(debout(T, 2), H.laisse(), undefined), 0.3 * Math.sin(T * 0.9), 0), face: F("normal", "doux", "ferme"), ouv: 0 }, { anim: "flaire", g: 2 });
  const c3 = ligne(-3.0, -10.4, -PI / 2, 0.5, T, e.s3 - 1);
  habitant(d, sc, T, { id: "q3", role: "vieux", v: 17, p: c3.p, ry: c3.ry, pose: marche(c3.phase, 0.5), face: F("plisse", "doux", "ferme", [0, 0], ["rides", "moustache"]), ouv: 0, tient: "canne" }, { anim: "traine" });
  const c4 = ligne(-26.0, -6.4, PI / 2 - 0.1, 1.0, T, e.s3 - 1);
  habitant(d, sc, T, { id: "q4", role: "enfant", v: 18, p: c4.p, ry: c4.ry, ech: 0.62, pose: court(c4.phase * 1.4, 1.0), face: F("joie", "haut", "sourire", [0, 0], ["joues"]), ouv: 0 }, { anim: "trotte" });
  habitant(d, sc, T, { id: "q5", role: "fleuriste", v: 19, p: [-11.0, 0, -11.0], ry: 0.4, pose: tete(bras(debout(T, 3), H.laisse(), undefined), -0.4, 0), face: F("normal", "doux", "sourire"), ouv: 0 }, { anim: "calme" });
}
/** Milieu des deux mains de la mère (sur la laisse). */
function mainsMere(m: Act, _k: number): V3 {
  const a = mainD(m);
  const b = mainG(m);
  return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
}

// ------------------------------------------------------------------ Scène 4 : la fête ; au dernier rayon, la laisse casse
const DANSEURS: Array<[number, number]> = [[11.5, -4.2], [14.2, -6.6], [19.6, -6.2], [22.8, -3.0], [23.0, 3.2], [20.4, 6.4], [15.0, 6.8], [9.0, 5.6], [7.4, -2.0], [24.6, -7.4]];
function fete(d: DonneesO, sc: Scene, T: number): void {
  DANSEURS.forEach(([x, z], i) => {
    const a = T * (0.9 + 0.25 * alea(i)) + i * 1.7;
    const p: V3 = [x + 0.5 * Math.sin(a), 0, z + 0.5 * Math.cos(a)];
    const s = Math.sin(T * 4.4 + i);
    const po: Pose = { ...marche(T * 5 + i, 0.55), roulis: 0.1 * s, tete: [0.2 * s, -0.05, 0.08 * s], bg: [-1.5 + 0.5 * s, 0.5, -0.6], bd: H.laisse(0.1 * s) };
    habitant(d, sc, T, { id: `d${i}`, role: i % 4 === 3 ? "enfant" : "passant", v: 30 + i, p, ry: a + PI, ech: i % 4 === 3 ? 0.62 : 1, pose: po, face: F("joie", "doux", "rire", [0, 0], ["joues"]), ouv: Math.sin(T * 6 + i) > 0.2 ? 2 : 1 }, { anim: i % 3 === 0 ? "tire" : "trotte", g: i });
  });
  // les musiciens (accordéon, tambour) près des façades de l'est
  const souf = 0.5 + 0.5 * Math.sin(T * 3.2);
  habitant(d, sc, T, { id: "acc", role: "musicien", v: 40, p: [26.4, 0, -5.0], ry: -PI / 2 - 0.3, pose: tete(bras({ ...debout(T, 1), roulis: 0.08 * Math.sin(T * 3.2) }, [-0.85, -0.25 + 0.35 * souf, -1.25], [-0.85, -0.25 - 0.35 * souf, -1.25]), 0.2 * Math.sin(T * 1.6), 0), face: F("joie", "doux", "sourire", [0, 0], ["moustache", "joues"]), ouv: 0, tient: "accordeon" }, { anim: "trotte", g: 2 });
  const fr = Math.abs(Math.sin(T * 6.4));
  habitant(d, sc, T, { id: "tam", role: "musicien", v: 41, p: [26.8, 0, -1.8], ry: -PI / 2 + 0.2, pose: tete(bras(debout(T, 2), [-1.0 - 0.4 * fr, -0.1, -0.9], [-1.0 - 0.4 * (1 - fr), -0.1, -0.9]), 0, 0.1 * fr), face: F("joie", "haut", "rire", [0, 0], ["joues"]), ouv: 1, tient: "tambour" }, { anim: "trotte", g: 4 });
}
/** Le narrateur sur la place, seul (scène 4) puis la poursuite (scènes 4-5). */
export function posFilsCourse(d: DonneesO, T: number): Chemin {
  const e = E(d);
  // morceaux de trajet (les coupes cachent les raccourcis de la course)
  if (T < e.file) return trajet([[SEUL[0], SEUL[2], 0], [SEUL[0] + 0.01, SEUL[2], 1]], T);
  if (T < e.s5) return trajet([[SEUL[0] - 0.3, SEUL[2], e.file], [6.5, -2.6, e.file + 0.9], [0.5, -6.8, e.s5 + 0.2]], T, 1.6);
  if (T < e.canalP) return trajet([[-2.5, -7.2, e.s5], [-13.0, -7.4, e.canalP]], T, 1.6);
  if (T < e.vitrineP) return trajet([[-19.0, -6.6, e.canalP], [-31.5, -6.8, e.vitrineP]], T, 1.6);
  const vx = VITRINE.x;
  const mx = PORTE[0] - 0.3;
  return trajet([[-33.5, -6.6, e.vitrineP], [vx - 0.3, -8.4, e.vitrine + 0.7], [vx - 0.6, -8.6, e.vitrine + 0.9], [vx - 0.6, -8.6, e.s6 + 0.6], [mx + 4.5, -9.4, e.place6 - 0.6], [mx + 1.3, -9.9, e.place6 + 0.3], [mx + 1.3, -9.9, e.s7]], T, 1.6);
}
function filsFete(d: DonneesO, sc: Scene, T: number): void {
  const e = E(d);
  const c = posFilsCourse(d, T);
  const lo = lumiereOmbre(d, T, c.p);
  // tirage de l'ombre (dernier rayon), claquement, puis la course
  const kt = k01(T, e.dernier - 0.1, e.casse - 0.05);
  const casse = T >= e.casse;
  const recul = casse ? Math.exp(-(T - e.casse) / 0.35) * Math.sin((T - e.casse) * 9) : 0;
  let pose: Pose;
  let ry = c.ry;
  let rx = 0;
  let face: Face;
  if (T < e.file) {
    // seul, au milieu de la fête ; il se tourne vers le soleil ; l'ombre tire, il se penche en arrière ; la laisse casse, il recule
    ry = melA(PI * 0.75, -PI / 2 + 0.15, k01(T, e.rayonP - 0.4, e.rayonP + 0.4));
    pose = mixP(tete(bras(debout(T, 1), H.laisse(), undefined), 0.35 * Math.sin(T * 0.8), 0), tire(T, 0, 0.9), casse ? 0 : kt);
    rx = casse ? 0.12 * recul : -0.3 * kt;
    if (casse) pose = tete(bras(debout(T, 1), H.tend(0.25 * recul), mixM([0, 0.1, -0.1], H.tend(0.3), k01(T, e.casse + 0.3, e.casse + 0.7))), 0, 0.15);
    // il se retourne vers son ombre qui s'arrache (elle est derrière lui, vers l'est)
    if (casse) ry = melA(ry, PI / 2, k01(T, e.casse + 0.15, e.casse + 0.7));
    face = casse ? F("grand", "inquiet", "o", [0, 0.6]) : T > e.dernier - 0.1 ? F("grand", "inquiet", "dents", [0, 0.2]) : F("bas", "triste", "ferme", [0.3, 0.2]);
  } else {
    pose = bras(court(c.phase, 1.6), c.vit > 0.5 ? H.tend(0.2 * Math.sin(T * 9)) : undefined, undefined);
    face = F("grand", "inquiet", "o", [0, 0]);
  }
  const fils: Act = { id: "fils", role: "fils", v: 0, p: c.p, ry, rx, ech: 0.8, pose, face, ouv: 0 };
  sc.acts.push(fils);
  const om = ombreFuyante(d, T, fils, lo);
  if (om) {
    sc.ombres.push(om);
    if (!casse) sc.laisses.push({ pts: corde(mainD(fils), couOmbre(om), 0.25 + 0.75 * kt, 0) });
    else {
      // les deux bouts : celui du poignet (il fouette puis pend), celui du cou de l'ombre (il traîne)
      const m = mainD(fils);
      const fouet = Math.exp(-(T - e.casse) / 0.4);
      const a = (T - e.casse) * 14;
      const bout: V3 = [m[0] + 0.7 * Math.cos(a) * fouet + 0.1, Math.max(0.05, m[1] - 0.7 + 0.5 * Math.sin(a) * fouet), m[2] + 0.3 * fouet * Math.sin(a * 0.7)];
      if (T < e.file) sc.laisses.push({ pts: corde(m, bout, 0.5, 0, 5) });
      sc.laisses.push({ pts: boutOmbre(om, T) });
      if (T < e.casse + 0.25) sc.lueurs.push({ p: add(m, [0.9, -0.3, 0]), k: 1 - (T - e.casse) / 0.25 });
    }
  }
}
/** Bout de laisse attaché au cou d'une ombre libre : il traîne dans le plan de l'ombre, le long du corps. */
function boutOmbre(o: Ombre, T: number): V3[] {
  const pts: V3[] = [];
  for (let i = 0; i <= 6; i++) {
    const u = i / 6;
    pts.push(projette(o, [0.25 * u + 0.18 * Math.sin(T * 7 + u * 4) * u, 1.98 - 1.4 * u, 0.6]));
  }
  return pts;
}
/** L'ombre du narrateur, de la fête à la porte de la maison (forme : la mère). */
function ombreFuyante(d: DonneesO, T: number, fils: Act, lo: { dir: V3; s: number }): Ombre | null {
  const e = E(d);
  const sage = debout(T, 5);
  if (T < e.casse) {
    const kt = k01(T, e.dernier - 0.1, e.casse - 0.05);
    const gap = 1.3 * kt * (0.8 + 0.2 * Math.sin(T * 9));
    const dir = rotY(lo.dir, 0.15 * kt * Math.sin(T * 7));
    return ombreSol("o-fils", "mere", 0, 1, kt > 0.3 ? mixP(sage, court(T * 10, 1.2), kt) : sage, PI / 2 * kt, add([fils.p[0], 0, fils.p[2]], dir, gap), dir, lo.s, { cab: 0.15 * kt });
  }
  if (T < e.s5) {
    // elle glisse un peu, s'arrache du trottoir (se cabre presque debout), puis file vers l'ouest
    const base: V3 = add([SEUL[0], 0, SEUL[2]], lo.dir, 1.6);
    const k1 = k01(T, e.casse, e.arrachee + 0.3);
    const cab = 1.15 * k01(T, e.arracheeP, e.trottoir) * (1 - k01(T, e.file - 0.35, e.file)) + 0.18 * Math.sin(T * 8) * k01(T, e.arracheeP, e.trottoir);
    if (T < e.file) {
      const p = add(base, lo.dir, 1.2 * k1);
      return ombreSol("o-fils", "mere", 0, 1, tete(court(T * 6, 0.8), 0.3 * Math.sin(T * 5), 0), PI / 2 * (1 - k01(T, e.arracheeP, e.trottoir)) * 0.6, p, rotY(lo.dir, 0.2 * Math.sin(T * 3)), mel(lo.s, 1.0, k01(T, e.arracheeP - 0.3, e.arracheeP + 0.2)), { cab });
    }
    const u = T - e.file;
    const tr = trajet([[base[0] + lo.dir[0] * 1.2, base[2] + lo.dir[2] * 1.2, e.file], [9.0, -1.0, e.file + 0.35], [1.5, -6.8, e.file + 0.9], [-8.0, -8.4, e.s5 + 0.1]], T);
    return ombreCourse("o-fils", "mere", 0, 1, court(T * 13, 1.7), tr.p, [Math.sin(tr.ry), 0, Math.cos(tr.ry)], 1.2 + 0.5 * Math.exp(-u * 2), { cab: 0.06 });
  }
  if (T < e.canalP) {
    // sur les toits du quai nord (pan avant, face au canal), elle court vers l'ouest
    const x = lin([[e.s5, -7.0], [e.canalP, -21.0]], T);
    return ombreToit(x, T);
  }
  if (T < e.vitrineP) {
    // sur l'eau du canal, elle passe sous le pont
    const x = lin([[e.canalP, -16.0], [e.sous, -25.0], [e.vitrineP, -35.5]], T);
    const z = lin([[-16, -1.2], [-25, 0.0], [-33, -0.8], [-36, -2.0]], x);
    return ombreCourse("o-fils", "mere", 0, 1, court(T * 13, 1.7), [x, 0, z], [-1, 0, 0.05], 1.3, { cab: 0.05 });
  }
  if (T < e.s6) {
    // sur le quai, jusqu'à la vitrine ; elle pivote et se dresse sur la vitre éclairée
    const tA = e.vitrine - 0.25;
    const tB = e.forme - 0.5;
    if (T < tA) {
      const tr = trajet([[-36.0, -3.2, e.vitrineP], [VITRINE.x + 0.6, -10.6, tA]], T);
      return ombreCourse("o-fils", "mere", 0, 1, court(T * 13, 1.6), tr.p, [Math.sin(tr.ry), 0, Math.cos(tr.ry)], 1.25);
    }
    const kp = k01(T, tA, tA + 0.35);
    const kd = k01(T, tA + 0.35, tB);
    const pied: V3 = [VITRINE.x + 0.15 * (1 - kp), VITRINE.y0 * kd, VITRINE.z + mel(1.3, 0.16, kd)];
    const dir: V3 = [Math.sin(mel(PI, 0, kp)), 0, Math.cos(mel(PI, 0, kp))];
    const pose = mixP(court(T * 10, 1.2 * (1 - kd)), tete(bras(debout(T, 5), [0.1, 0.28, -0.1], [0.1, 0.28, -0.1]), 0, 0), kd);
    if (kd < 0.999) {
      const om = ombreSol("o-fils", "mere", 0, 1, pose, (PI / 2) * (1 - kp), pied, dir, mel(1.25, 1.0, kd), { cab: (PI / 2) * kd });
      om.O = [pied[0], Math.max(om.O[1], pied[1]), pied[2]];
      return om;
    }
    return ombreMur("o-fils", "mere", 0, 1, tete(bras(debout(T, 5), [0.1, 0.28 + 0.03 * Math.sin(T * 1.7), -0.1], [0.1, 0.28 + 0.03 * Math.sin(T * 1.9), -0.1]), 0.05 * Math.sin(T * 0.8), 0), 0, [VITRINE.x, VITRINE.y0, VITRINE.z + 0.16], [0, 0, 1], 1.02, 0.25 + 0.15 * Math.sin(T * 2));
  }
  return null;
}
/** L'ombre sur les pans de toit du quai nord (pan avant, face au canal), debout dans le plan du toit, de profil, en course vers l'ouest. */
function ombreToit(x: number, T: number): Ombre {
  const m = MAISONS.find((q) => q.ry === 0 && Math.abs(q.cx - x) <= q.w / 2 + 0.01) ?? MAISONS[0];
  const R = 0.45 * m.p;
  const U = nrm([0, R, -m.p / 2]);
  const Nn = nrm([0, m.p / 2, R]);
  // petit saut d'un toit à l'autre (hauteurs différentes)
  const bord = Math.min(Math.abs(x - (m.cx - m.w / 2)), Math.abs(x - (m.cx + m.w / 2)));
  const saut = 0.9 * Math.max(0, 1 - bord / 0.9);
  const k = 0.12;
  const O: V3 = [x, m.h + R * k + Nn[1] * 0.06 + saut, m.cz - (m.p / 2) * k + Nn[2] * 0.06];
  return { id: "o-fils", forme: "mere", v: 0, ech: 1, pose: court(T * 13, 1.7), th: PI / 2, O, U, Lat: [-1, 0, 0], Nn, s: 1.0, w: 1 };
}

// ------------------------------------------------------------------ Scènes 5-8 : la vitrine, la porte, l'aveu, la laisse renouée
/** La mère devant sa porte (scènes 6-8). */
export const MERE_PORTE: V3 = [PORTE[0] - 0.3, 0, -10.75];
function maison(d: DonneesO, sc: Scene, T: number): void {
  const e = E(d);
  const pale = T >= e.depuisP ? 0.62 : 1;
  const c = posFilsCourse(d, T);
  const versFils = vers(MERE_PORTE, c.p);
  // ---- la mère : attend devant sa porte, regarde l'ombre arriver à ses pieds, s'agenouille, avoue ; puis renoue la laisse et se relève
  const kG = k01(T, e.agenouP, e.agenouillee + 0.4) * (1 - k01(T, e.ditP, e.garde));
  let pm: Pose = mixP(tete(bras(debout(T, 5), [-0.2, 0.12, -0.5], [-0.2, 0.12, -0.5]), 0.2 * Math.sin(T * 0.7), T > e.pieds - 0.3 && T < e.agenouP ? 0.55 : 0), genou(T, 5), kG);
  let fm = F("normal", "inquiet", "doux", [0.3, 0]);
  if (T > e.pieds - 0.3 && T < e.agenouP) fm = F("grand", "doux", "o", [0, 0.7]);
  if (T >= e.agenouP) fm = F("normal", "triste", "doux", [0, 0], ["larme"]);
  if (T >= e.s8) fm = F("normal", "doux", "sourire", [0, 0], ["joues"]);
  if (T >= e.agenouP && T < e.s7) pm = bras(pm, mixM(pm.bd, H.joue(), k01(T, e.agenouillee + 0.3, e.avoue)), undefined);
  if (T >= e.s8 && T < e.poignet + 0.3) pm = bras(pm, H.noue(T, 0), H.noue(T, 1.3));
  if (T >= e.garde - 0.2 && T < e.marcheP) pm = bras(pm, H.joue(), undefined);
  const ouv = Math.max(bavarde(T, e.agenouillee + 0.5, e.avoueF), bavarde(T, e.garde, e.taiF, 1));
  // marche finale (scènes 8-9) : côte à côte vers l'est, collés
  const kM = k01(T, e.marcheP, e.marcheP + 0.6);
  const cm = trajet([[MERE_PORTE[0], MERE_PORTE[2], e.marcheP], [MERE_PORTE[0] + 0.5, -9.2, e.marcheP + 0.9], [MERE_PORTE[0] + 0.5 + 0.55 * 30, -9.2, e.marcheP + 0.9 + 30]], T, 2.4);
  let pM = MERE_PORTE;
  let ryM = melA(PI * 0.15, versFils, k01(T, e.place6 - 0.8, e.place6));
  if (kM > 0) {
    pm = mixP(pm, bras(marche(cm.phase, 0.55), [-0.25, -0.32, -0.15], undefined), kM);
    pM = cm.p;
    ryM = melA(ryM, cm.ry, kM);
    fm = F("normal", "doux", "sourire", [0.4, 0], ["joues"]);
  }
  const mere: Act = { id: "mere", role: "mere", v: 0, p: pM, ry: ryM, pose: pm, face: fm, ouv, opac: pale };
  sc.acts.push(mere);
  // ---- le fils (de la vitrine à la porte, puis à côté d'elle)
  let pf = c.p;
  let ryF = c.ry;
  let pfP: Pose;
  let ff: Face;
  if (T < e.vitrine + 0.7) {
    pfP = court(c.phase, 1.6);
    ff = F("grand", "inquiet", "o");
  } else if (T < e.s6 + 0.6) {
    // devant la vitrine : il regarde la silhouette, il comprend
    ryF = melA(c.ry, vers(c.p, [VITRINE.x, 0, VITRINE.z]), k01(T, e.vitrine + 0.5, e.vitrine + 1.0));
    const souffle = 0.06 * Math.sin(T * 6);
    pfP = tete({ ...debout(T, 1), torse: 0.08 + souffle }, 0, -0.25);
    ff = T < e.moiP ? F("grand", "haut", "o", [0, -0.4]) : F("grand", "triste", "pince", [0, -0.2], ["larme"]);
  } else if (T < e.s8) {
    pfP = c.vit > 0.05 ? court(c.phase, 1.5) : tete(debout(T, 1), 0, 0.1);
    ryF = c.vit > 0.05 ? c.ry : vers(c.p, MERE_PORTE);
    ff = c.vit > 0.05 ? F("grand", "inquiet", "o") : F("normal", "triste", "ferme", [0, 0.2]);
  } else {
    ryF = vers(c.p, MERE_PORTE);
    pfP = bras(debout(T, 1), T < e.poignet + 0.4 ? [-1.25, -0.05, -0.15] : undefined, undefined);
    ff = T < e.ditP ? F("normal", "doux", "ferme", [0, 0.5]) : F("joie", "doux", "sourire", [0, -0.3], ["joues"]);
    if (kM > 0) {
      const cf = trajet([[c.p[0], c.p[2], e.marcheP], [MERE_PORTE[0] + 0.5, -8.45, e.marcheP + 0.9], [MERE_PORTE[0] + 0.5 + 0.55 * 30, -8.45, e.marcheP + 0.9 + 30]], T, 2.4);
      pf = cf.p;
      ryF = melA(ryF, cf.ry, kM);
      pfP = mixP(pfP, bras(marche(cf.phase + 1.4, 0.55), undefined, [-0.25, 0.32, -0.15]), kM);
      ff = F("joie", "doux", "sourire", [-0.4, -0.2], ["joues"]);
    }
  }
  const fils: Act = { id: "fils", role: "fils", v: 0, p: pf, ry: ryF, ech: 0.8, pose: pfP, face: ff, ouv: 0 };
  sc.acts.push(fils);
  // ---- l'ombre
  if (T < e.s6) {
    const lo = lumiereOmbre(d, T, c.p);
    const om = ombreFuyante(d, T, fils, lo);
    if (om) {
      sc.ombres.push(om);
      sc.laisses.push({ pts: boutOmbre(om, T) });
    }
    return;
  }
  const lm = lumiereOmbre(d, T, MERE_PORTE);
  if (T < e.pieds + 0.4) {
    // elle quitte la vitrine (se couche), file sur le quai jusqu'aux pieds de la mère
    const tD = e.s6 + 0.3;
    if (T < tD) {
      const k = k01(T, e.s6, tD);
      const om = ombreSol("o-fils", "mere", 0, 1, debout(T, 5), 0, [VITRINE.x, VITRINE.y0 * (1 - k), VITRINE.z + 0.16 + 1.2 * k], [0, 0, 1], 1.0, { cab: (PI / 2) * (1 - k) });
      sc.ombres.push(om);
      sc.laisses.push({ pts: boutOmbre(om, T) });
      return;
    }
    const tr = trajet([[VITRINE.x, VITRINE.z + 1.5, tD], [VITRINE.x - 4, -9.6, tD + 0.4], [MERE_PORTE[0] + 1.5, -10.0, e.pieds - 0.1], [MERE_PORTE[0] + 0.35, MERE_PORTE[2] + 0.1, e.pieds + 0.4]], T);
    const kA = k01(T, e.pieds - 0.2, e.pieds + 0.4);
    const oc = ombreCourse("o-fils", "mere", 0, 1, court(T * 13, 1.6), tr.p, [Math.sin(tr.ry), 0, Math.cos(tr.ry)], 1.25);
    const ang = melA(Math.atan2(oc.U[0], oc.U[2]), Math.atan2(lm.dir[0], lm.dir[2]), kA);
    const om = ombreSol("o-fils", "mere", 0, 1, mixP(court(T * 13, 1.6), pm, kA), oc.th * (1 - kA), tr.p, [Math.sin(ang), 0, Math.cos(ang)], mel(1.25, lm.s, kA));
    sc.ombres.push(om);
    sc.laisses.push({ pts: boutOmbre(om, T) });
    return;
  }
  // « Exactement à sa place » : l'ombre s'ajuste à la mère (sa forme, sa pose, ses pieds) — enfin la mère a une ombre
  const kE = k01(T, e.pieds + 0.4, e.exactement + 0.25);
  const lueur = Math.max(0, 1 - Math.abs(T - e.exactement - 0.1) / 0.5);
  if (T < e.poignet + 0.2) {
    const O: V3 = [mel(MERE_PORTE[0] + 0.35, mere.p[0], kE), 0, mel(MERE_PORTE[2] + 0.1, mere.p[2], kE)];
    const om = ombreSol("o-fils", "mere", 0, 1, pm, 0, O, lm.dir, lm.s, { lueur });
    sc.ombres.push(om);
    if (T < e.s8) sc.laisses.push({ pts: boutOmbre(om, T) });
    else sc.laisses.push({ pts: corde(mainD(fils), couOmbre(om), 0.3, 0) });
    if (lueur > 0.05) sc.lueurs.push({ p: [O[0], 0.2, O[2]], k: lueur });
    return;
  }
  // la laisse renouée : l'ombre revient sous eux deux ; une seule ombre, assez large pour les couvrir tous les deux
  const kR = k01(T, e.poignet + 0.2, e.garde);
  const mid: V3 = [(mere.p[0] + pf[0]) / 2, 0, (mere.p[2] + pf[2]) / 2];
  const lo = lumiereOmbre(d, T, mid);
  const O: V3 = [mel(mere.p[0], mid[0], kR), 0, mel(mere.p[2], mid[2], kR)];
  const pose = kM > 0 ? marche(cm.phase, 0.55) : pm;
  const om = ombreSol("o-fils", "mere", 0, 1, pose, 0, O, lo.dir, lo.s * mel(1, 1.1, kR), { w: mel(1, 1.45, kR) });
  sc.ombres.push(om);
  sc.laisses.push({ pts: corde(mainD(fils), couOmbre(om), 0.25, 0) });
}
/** Scène 9 : un passant sans ombre, au loin sous un réverbère, que la ville efface (fondu doux). */
function efface(d: DonneesO, sc: Scene, T: number): void {
  const e = E(d);
  if (T < e.s9 - 0.2 || T > e.r13P + 0.5) return;
  const op = 1 - k01(T, e.efface9 - 0.1, e.efface9 + 0.8);
  if (op < 0.03) return;
  sc.acts.push({ id: "efface", role: "passant", v: 50, p: [-35.6, 0, -6.7], ry: 0.5, pose: tete(debout(T, 3), 0.2, 0.05), face: F("normal", "doux", "ferme", [0, 0]), ouv: 0, opac: op });
}

// ------------------------------------------------------------------ Scène 7 : le souvenir (la chambre, la nuit de la naissance)
function souvenir(d: DonneesO, T: number): Scene {
  const e = E(d);
  const sc: Scene = { acts: [], ombres: [], laisses: [], lueurs: [] };
  const [bx0, , bz0] = BERCEAU;
  // la jeune mère : debout près du berceau ; elle se penche ; elle s'agenouille, décolle son ombre du sol et la pose sous le berceau
  const pm: V3 = [bx0 + 1.45, 0, bz0 + 0.55];
  const kP = k01(T, e.iciP, e.iciP + 0.6);
  const kG = k01(T, e.alorsP, e.naissance);
  const kL = k01(T, e.donne - 0.3, e.sienne + 0.5);
  let po: Pose = tete(bras(debout(T, 5), [-0.2, 0.12, -0.5], [-0.2, 0.12, -0.5]), -0.2, 0.35);
  po = mixP(po, tete(bras({ ...debout(T, 5), torse: 0.45 }, H.tend(0.1), [-0.6, 0.2, -0.6]), 0, 0.3), kP * (1 - kG));
  po = mixP(po, tete(bras(genou(T, 5), mixM(H.pose(), H.leve(0.8), Math.sin(PI * kL)), mixM(H.pose(), H.leve(0.8), Math.sin(PI * kL))), 0, 0.35), kG);
  const mere: Act = { id: "mere", role: "mere", v: 0, p: pm, ry: vers(pm, BERCEAU) + 0.15, pose: po, face: kG > 0.5 ? F("normal", "doux", "sourire", [0, 0.4], ["larme"]) : kP > 0.5 ? F("normal", "inquiet", "pince", [0, 0.5]) : F("normal", "doux", "doux", [0, 0.5]), ouv: 0 };
  sc.acts.push(mere);
  // le bébé dans le berceau : AUCUNE ombre
  const bebe: Act = { id: "bebe", role: "bebe", v: 0, p: [bx0 + 0.3, 0.78, bz0], ry: PI / 2, rx: -PI / 2 + 0.05, ech: 0.3, pose: bras(debout(T, 2), [-0.6 + 0.2 * Math.sin(T * 2), 0.3, -0.5], [-0.6 + 0.2 * Math.sin(T * 2.3), 0.3, -0.5]), face: F("ferme", "doux", "sourire", [0, 0], ["joues"]), ouv: 0 };
  sc.acts.push(bebe);
  // son ombre (sa forme : cheveux longs, robe) : à ses pieds (tenue en laisse) ; décollée, levée, posée sous le berceau
  const lo = lumiereOmbre(d, T, pm, true);
  if (kL <= 0.001) {
    const om = ombreSol("o-jeune", "mere", 0, 1, po, 0, [pm[0], 0, pm[2]], lo.dir, lo.s);
    sc.ombres.push(om);
    sc.laisses.push({ pts: corde(mainD(mere), couOmbre(om), 0.3, 0) });
  } else {
    const dest: V3 = [bx0 - 0.1, 0, bz0 + 0.95];
    const O: V3 = [mel(pm[0], dest[0], kL), 0, mel(pm[2], dest[2], kL)];
    const dir = nrm([mel(lo.dir[0], 0, kL), 0, mel(lo.dir[2], -1, kL)]);
    const cab = 1.25 * Math.sin(PI * borne(kL));
    const lueur = Math.sin(PI * borne(kL)) + (kL >= 1 ? 0.3 * Math.max(0, 1 - (T - e.sienne - 0.5) / 1.0) : 0);
    const om = ombreSol("o-jeune", "mere", 0, 1, tete(debout(T, 5), 0.1 * Math.sin(T * 2), 0), 0, O, dir, mel(lo.s, 1.05, kL), { cab, lueur });
    sc.ombres.push(om);
    // la laisse : de sa main d'abord, puis nouée au petit poignet du bébé
    const ki = k01(T, e.sienne + 0.1, e.sienne + 0.6);
    const de: V3 = ki < 0.5 ? mainD(mere) : [bx0 + 0.1, 0.92, bz0 + 0.1];
    sc.laisses.push({ pts: corde(de, couOmbre(om), 0.3, 0) });
    if (lueur > 0.05) for (let i = 0; i < 6; i++) sc.lueurs.push({ p: projette(om, [Math.sin(i * 2.1) * 0.5, 0.4 + i * 0.4, 0]), k: lueur * (0.6 + 0.4 * Math.sin(T * 9 + i)) });
  }
  return sc;
}

// ------------------------------------------------------------------ Assemblage
const memo = new Map<string, Scene>();
/** Tout ce qui est visible à l'instant T : personnages, ombres, laisses, lueurs (`fb` = le souvenir de la chambre). */
export function scene(d: DonneesO, T: number, fb = false): Scene {
  const cle = `${T.toFixed(4)}|${fb ? 1 : 0}`;
  const m = memo.get(cle);
  if (m) return m;
  const e = E(d);
  let sc: Scene = { acts: [], ombres: [], laisses: [], lueurs: [] };
  if (fb) sc = souvenir(d, T);
  else if (T < e.s3) {
    place(d, sc, T);
    echappee(d, sc, T);
    if (T >= e.s2 - 0.3) quaiCoucher(d, sc, T);
  } else if (T < e.s4) soirQuai(d, sc, T);
  else if (T < e.s5) {
    fete(d, sc, T);
    filsFete(d, sc, T);
  } else {
    maison(d, sc, T);
    efface(d, sc, T);
  }
  if (memo.size > 64) memo.delete(memo.keys().next().value as string);
  memo.set(cle, sc);
  return sc;
}
export const acteur = (d: DonneesO, T: number, id: string, fb = false): Act | undefined => scene(d, T, fb).acts.find((a) => a.id === id);
export const ombre = (d: DonneesO, T: number, id: string, fb = false): Ombre | undefined => scene(d, T, fb).ombres.find((o) => o.id === id);
export { CADRAN, CH, FAMILLE, G, PI, assis, borne, k01, lisse, mel };

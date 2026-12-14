/**
 * « Règle n°11 de la ville : interdit d'enlever ses chaussures de plomb » (plomb) — l'histoire, image par image. Fichier PUR (aucun DOM, aucun tsx) :
 * lu par les plans, le dessin et les sons. Tout est calé sur les MOTS de la voix (repères [scène, mot] de `npx tsx scripts/mots.ts regle-plomb`) :
 * `t(d, s, k)` = début réel du mot k de la scène s (minutage + 0,13 s, cf. `decalage_mots`), `cut(d, s, k)` = instant de la coupe d'un plan qui
 * démarre sur ce mot. Aucun temps absolu : seules les durées internes d'une action (une chute, un pas) sont en secondes.
 *
 * Personnages (apparence identique d'un plan à l'autre) : le FILS (~12 ans) : sweat orange, short bleu, cheveux noirs bouclés, grosses chaussures de
 * plomb grises (pieds nus en chaussettes rayées rouge et blanc à partir de la scène 5). La MÈRE (~40 ans) : robe vert sapin, gilet crème, chignon
 * auburn, énormes sabots de FONTE noire à rivets. Les habitants : l'enfant qui rit (scène 1) et sa maman, les enfants attachés au banc, les mariés,
 * le voisin moustachu en marcel, l'accordéoniste, la foule de la fête.
 * La règle visible : quand on rit, on DÉCOLLE (étincelles dorées sous les pieds) ; les chaussures de plomb retiennent ; sans elles, on monte vite.
 */
import type { Minutage, RecitBlocs } from "../../decoupage";
import type { DonneesConte } from "../lib";
import { BANC_ANNIV, BANC_FILS, FILS_BANC, FONTAINE, LAMPA_MARIES, MAISON_VOISIN, MERE_FETE, PLACE, RATTRAPE, TABLE_ANNIV, faite, type V3 } from "./monde";
import { G, H, PI, accroupi, alea, assis, borne, bras, danse, debout, fen, flotte, k01, lisse, lourd, mel, melA, mixM, mixP, penche, surToit, tete, vers, type Pose } from "./poses";

export type DonneesP = DonneesConte & {
  mots: Minutage["mots"];
  /** retard de la piste audio sur le minutage (s) */
  dec: number;
  /** [début réel, fin réelle] de chaque mot, par scène */
  mw: Array<Array<[number, number]>>;
};
export const N = (c: { data: unknown }) => c.data as DonneesP;
export function completer(base: DonneesConte, r: RecitBlocs, m: Minutage): DonneesP {
  const dec = -((r as unknown as { decalage_mots?: number }).decalage_mots ?? 0);
  const mw: DonneesP["mw"] = m.scenes.map(() => []);
  for (const w of m.mots) (mw[w.scene] ??= []).push([w.debut + dec, w.fin + dec]);
  return { ...base, mots: m.mots, dec, mw };
}
/** Début réel du mot k de la scène s (repli : dernier mot connu). */
export const t = (d: DonneesP, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[0] ?? 0;
export const f = (d: DonneesP, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[1] ?? 0;
/** Instant de la coupe d'un plan qui démarre sur le mot k de la scène s (minutage − 0,06). */
export const cut = (d: DonneesP, s: number, k: number) => t(d, s, k) - d.dec - 0.06;
/** Bouche (0 fermée, 1, 2) entre deux instants. */
export function bavarde(T: number, a: number, b: number, g = 0): 0 | 1 | 2 {
  if (T < a || T > b) return 0;
  return ([1, 2, 1, 0, 2, 1] as const)[Math.floor((T - a) * 10 + g * 1.7) % 6];
}
/** Rire (bouche grande ouverte qui saute). */
const rit = (T: number, g = 0): 0 | 1 | 2 => (Math.sin(T * 17 + g) > -0.2 ? 2 : 1);

// ------------------------------------------------------------------ Instants clés (tous issus des mots)
export function ev(d: DonneesP) {
  return {
    // 1 la règle : l'enfant qui rit décolle, sa maman le rattrape par la cheville
    rit1: t(d, 0, 1),
    decolle1: t(d, 0, 3),
    haut1: t(d, 0, 9),
    attrape1: t(d, 0, 10),
    sol1: t(d, 0, 13),
    ici: cut(d, 0, 12),
    heureux: t(d, 0, 16),
    envole: t(d, 0, 18),
    // 2 marcher lourd
    s2: cut(d, 1, 0),
    anniv: cut(d, 1, 6),
    attache: t(d, 1, 9),
    mariages: cut(d, 1, 14),
    accroche: t(d, 1, 17),
    fou: cut(d, 1, 22),
    rire: t(d, 1, 24),
    voisin: t(d, 1, 29),
    finit: t(d, 1, 30),
    toit: t(d, 1, 33),
    // 3 les semelles de fonte
    s3: cut(d, 2, 0),
    lourdes: t(d, 2, 8),
    semelles: cut(d, 2, 12),
    fonte3: t(d, 2, 15),
    jamais3: cut(d, 2, 16),
    decoller: t(d, 2, 21),
    fb: cut(d, 2, 24),
    fb10: t(d, 2, 27),
    // 4 la fête
    s4: cut(d, 3, 0),
    cause: cut(d, 3, 6),
    fete: cut(d, 3, 11),
    flottait: t(d, 3, 22),
    elle4: cut(d, 3, 25),
    collee: t(d, 3, 28),
    // 5 pieds nus
    s5: cut(d, 4, 0),
    savoir: t(d, 4, 3),
    enleve: cut(d, 4, 8),
    enleveMot: t(d, 4, 9),
    chaussures5: t(d, 4, 11),
    decolleFils: f(d, 4, 11) + 0.05,
    monte: cut(d, 4, 12),
    monteMot: t(d, 4, 14),
    toits: t(d, 4, 17),
    horloge: cut(d, 4, 18),
    horlogeMot: t(d, 4, 21),
    oiseauxP: cut(d, 4, 22),
    oiseaux: t(d, 4, 26),
    impossible: cut(d, 4, 27),
    redescendre: t(d, 4, 29),
    // 6 elle s'envole
    s6: cut(d, 5, 0),
    delace: t(d, 5, 5),
    fonte6: t(d, 5, 9),
    envolee: cut(d, 5, 10),
    sest: t(d, 5, 12),
    vite: cut(d, 5, 14),
    viteMot: t(d, 5, 15),
    monde6: t(d, 5, 19),
    haut6: cut(d, 5, 20),
    hautMot: t(d, 5, 21),
    moi6: t(d, 5, 23),
    attrapeP: cut(d, 5, 24),
    attrape: t(d, 5, 26),
    nuages: t(d, 5, 30),
    // 7 trop heureuse
    s7: cut(d, 6, 0),
    depuis: cut(d, 6, 4),
    trop: cut(d, 6, 9),
    heureuse: t(d, 6, 10),
    portait: cut(d, 6, 15),
    jamais7: t(d, 6, 21),
    loin: t(d, 6, 23),
    // 8 ensemble
    s8: cut(d, 7, 0),
    ville8: t(d, 7, 4),
    regardes: t(d, 7, 7),
    flotter: cut(d, 7, 8),
    // 9 demain
    s9: cut(d, 8, 0),
    regle12: t(d, 8, 4),
    abonne: t(d, 8, 7),
    et: cut(d, 8, 10),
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

// ------------------------------------------------------------------ Courbes
/** Interpolation cubique monotone (Fritsch-Carlson) de points [instant, valeur] ; hors bornes : valeur du bord. */
export function courbe(pts: Array<[number, number]>, x: number): number {
  const n = pts.length;
  if (x <= pts[0][0]) return pts[0][1];
  if (x >= pts[n - 1][0]) return pts[n - 1][1];
  const dx: number[] = [];
  const m: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    dx.push(Math.max(1e-4, pts[i + 1][0] - pts[i][0]));
    m.push((pts[i + 1][1] - pts[i][1]) / dx[i]);
  }
  const tg: number[] = [m[0]];
  for (let i = 1; i < n - 1; i++) tg.push(m[i - 1] * m[i] <= 0 ? 0 : (3 * (dx[i - 1] + dx[i])) / ((2 * dx[i] + dx[i - 1]) / m[i - 1] + (dx[i] + 2 * dx[i - 1]) / m[i]));
  tg.push(m[n - 2]);
  let i = 0;
  while (i < n - 2 && x > pts[i + 1][0]) i++;
  const h = dx[i];
  const u = (x - pts[i][0]) / h;
  const h00 = 2 * u * u * u - 3 * u * u + 1;
  const h10 = u * u * u - 2 * u * u + u;
  const h01 = -2 * u * u * u + 3 * u * u;
  const h11 = u * u * u - u * u;
  return h00 * pts[i][1] + h10 * h * tg[i] + h01 * pts[i + 1][1] + h11 * h * tg[i + 1];
}
const lin = (pts: Array<[number, number]>, x: number) => {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) return pts[i - 1][1] + ((pts[i][1] - pts[i - 1][1]) * (x - pts[i - 1][0])) / Math.max(1e-4, pts[i][0] - pts[i - 1][0]);
  return pts[pts.length - 1][1];
};

// ------------------------------------------------------------------ Phases et lumière
/** Phase de la journée : 0 après-midi doré, 1 crépuscule rose (fête), 2 ciel violet (l'envol de la mère), 3 nuit étoilée. Valeur continue. */
export function phase(d: DonneesP, T: number): number {
  const e = E(d);
  if (T < e.s4) return 0;
  if (T < e.s5) return 1;
  if (T < e.s6) return lin([[e.s5, 1.05], [e.impossible, 1.5], [e.s6, 1.6]], T);
  if (T < e.s7) return lin([[e.s6, 1.75], [e.envolee, 1.9], [e.attrapeP, 2.0]], T);
  return 3;
}
export type Amb = { zen: string; mil: string; hor: string; sol: V3; solC: string; solI: number; halo: number; disque: number; nuit: number; nuages: number; hemiC: string; hemiS: string; hemiI: number; envI: number; brume: [string, number, number]; nuageC: string; nuageO: string };
const nrm = (v: V3): V3 => {
  const n = Math.hypot(...v);
  return [v[0] / n, v[1] / n, v[2] / n];
};
type Pal = Amb;
const JOUR: Pal = { zen: "#3A86D8", mil: "#8CC2EE", hor: "#FFE4BE", sol: nrm([-0.55, 0.62, 0.56]), solC: "#FFE2AE", solI: 3.0, halo: 0.7, disque: 4, nuit: 0, nuages: 0.3, hemiC: "#D2E8FF", hemiS: "#8E7A5E", hemiI: 0.95, envI: 0.42, brume: ["#F0DCC0", 110, 520], nuageC: "#FFFFFF", nuageO: "#E8D4C8" };
const CREP: Pal = { zen: "#46408E", mil: "#E2809E", hor: "#FFB274", sol: nrm([-0.97, 0.13, 0.2]), solC: "#FF9E64", solI: 2.3, halo: 1.4, disque: 6, nuit: 0.05, nuages: 0.55, hemiC: "#F4AEC2", hemiS: "#5E4258", hemiI: 0.88, envI: 0.34, brume: ["#E8A0A4", 100, 480], nuageC: "#FFC2C8", nuageO: "#B87090" };
const VIOLET: Pal = { zen: "#22185A", mil: "#6A3E9C", hor: "#E87CAA", sol: nrm([-0.98, 0.07, 0.18]), solC: "#FF8EB4", solI: 1.3, halo: 1.0, disque: 0, nuit: 0.3, nuages: 0.45, hemiC: "#A07ED4", hemiS: "#3A2A4A", hemiI: 0.82, envI: 0.28, brume: ["#8A62A8", 110, 520], nuageC: "#FFB4CE", nuageO: "#7A4C8E" };
const NUIT: Pal = { zen: "#080A26", mil: "#181C4A", hor: "#3A3876", sol: nrm([0.42, 0.62, -0.5]), solC: "#BCC8F2", solI: 0.9, halo: 0.35, disque: 1.6, nuit: 1, nuages: 0.15, hemiC: "#4C5694", hemiS: "#17151F", hemiI: 0.62, envI: 0.2, brume: ["#1C2046", 70, 300], nuageC: "#6E6AA8", nuageO: "#2A2A52" };
const hx = (h: string) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
export const melC = (a: string, b: string, k: number) => "#" + hx(a).map((v, i) => Math.round(v + (hx(b)[i] - v) * borne(k)).toString(16).padStart(2, "0")).join("");
function melPal(a: Pal, b: Pal, k: number): Pal {
  const m = (x: number, y: number) => mel(x, y, borne(k));
  return {
    zen: melC(a.zen, b.zen, k), mil: melC(a.mil, b.mil, k), hor: melC(a.hor, b.hor, k), sol: nrm([m(a.sol[0], b.sol[0]), m(a.sol[1], b.sol[1]), m(a.sol[2], b.sol[2])]), solC: melC(a.solC, b.solC, k), solI: m(a.solI, b.solI), halo: m(a.halo, b.halo), disque: m(a.disque, b.disque), nuit: m(a.nuit, b.nuit), nuages: m(a.nuages, b.nuages), hemiC: melC(a.hemiC, b.hemiC, k), hemiS: melC(a.hemiS, b.hemiS, k), hemiI: m(a.hemiI, b.hemiI), envI: m(a.envI, b.envI), brume: [melC(a.brume[0], b.brume[0], k), m(a.brume[1], b.brume[1]), m(a.brume[2], b.brume[2])], nuageC: melC(a.nuageC, b.nuageC, k), nuageO: melC(a.nuageO, b.nuageO, k),
  };
}
/** Ambiance du ciel et des lumières (`fb` = souvenir : après-midi chaud). */
export function ambiance(d: DonneesP, T: number, fb = false): Amb {
  if (fb) return { ...JOUR, hor: "#FFD8A0", solC: "#FFD49A" };
  const p = phase(d, T);
  if (p <= 0) return JOUR;
  if (p <= 1) return melPal(JOUR, CREP, p);
  if (p <= 2) return melPal(CREP, VIOLET, p - 1);
  return melPal(VIOLET, NUIT, Math.min(1, p - 2));
}
/** Ampoules des guirlandes et lanternes de la fête (0 éteintes → 1). */
export function guirlande(d: DonneesP, T: number, fb = false): number {
  if (fb) return 0;
  const e = E(d);
  return T < e.s4 ? 0 : 1;
}
/** Proportion de fenêtres allumées. */
export function partFenetres(d: DonneesP, T: number, fb = false): number {
  if (fb) return 0;
  const p = phase(d, T);
  return p < 0.5 ? 0 : p < 1.5 ? 0.25 : p < 2.5 ? 0.45 : 0.7;
}
/** Aiguilles de l'horloge (heures décimales) : l'après-midi 16 h, le soir de la fête 20 h, la nuit 22 h. */
export function heure(d: DonneesP, T: number): number {
  const p = phase(d, T);
  return p < 0.5 ? 16 + (T / 60) * 0.3 : p < 2.5 ? 20 + 0.08 * p : 22.2;
}
/** Balancement de la cloche de la tour (radians) : elle sonne au début de la fête et quand il passe l'horloge. */
export function cloche(d: DonneesP, T: number): number {
  const e = E(d);
  let a = 0;
  for (const t0 of [e.fete + 0.3, e.horlogeMot - 0.1]) if (T > t0 && T < t0 + 5) a += 0.5 * Math.sin((T - t0) * 4.4) * Math.exp(-(T - t0) / 1.8);
  return a;
}

// ------------------------------------------------------------------ Personnages
export type Yeux = "normal" | "grand" | "plisse" | "ferme" | "joie" | "bas" | "haut" | "clin";
export type Sourcils = "plat" | "inquiet" | "colere" | "haut" | "triste" | "doux";
export type Bouche = "ferme" | "sourire" | "rire" | "triste" | "o" | "pince" | "doux" | "grimace" | "dents";
export type Trait = "joues" | "larme" | "larmes" | "rides" | "moustache" | "cils" | "taches" | "rougeur" | "cernes" | "sueur";
export type Face = { yeux: Yeux; sourcils: Sourcils; bouche: Bouche; regard?: [number, number]; traits?: Trait[] };
export const F = (yeux: Yeux, sourcils: Sourcils, bouche: Bouche, regard: [number, number] = [0, 0], traits: Trait[] = []): Face => ({ yeux, sourcils, bouche, regard, traits });
export type Role = "fils" | "mere" | "enfant" | "passant" | "maman" | "marie" | "mariee" | "voisin" | "accordeon" | "cordonnier";
export type Pieds = "plomb" | "fonte" | "nus";
export type Act = {
  id: string;
  role: Role;
  /** variante de couleurs (figurants) */
  v: number;
  p: V3;
  ry: number;
  rx?: number;
  ech?: number;
  pose: Pose;
  face: Face;
  ouv: number;
  /** chaussures (défaut : plomb ; la mère : fonte) */
  pieds?: Pieds;
  /** étincelles dorées sous les pieds (0..1 ; 2 = traînée de fusée) */
  eti?: number;
  /** corde : point d'attache (monde) → taille du personnage */
  corde?: V3;
  /** objet tenu */
  tient?: "ballon" | "accordeon" | "verre";
  /** couleur du ballon */
  ballon?: string;
};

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
      return { p: [mel(x0, x1, k), 0, mel(z0, z1, k)], ry: Math.atan2(x1 - x0, z1 - z0), vit: l > 0.01 ? l / Math.max(1e-3, t1 - t0) : 0, phase: (dist + l * k) * pas };
    }
    dist += l;
  }
  const a = pts[pts.length - 2];
  const b = pts[pts.length - 1];
  return { p: [b[0], 0, b[1]], ry: Math.atan2(b[0] - a[0], b[1] - a[1]), vit: 0, phase: dist * pas };
}
const allureLourde = (c: Chemin, T: number, g = 0): Pose => (c.vit < 0.05 ? debout(T, g) : lourd(c.phase, Math.min(1.15, 0.7 + 0.3 * c.vit)));
const plus = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

/** Tous les acteurs à l'instant T (`fb` = plan du souvenir des anniversaires). */
export function acteurs(d: DonneesP, T: number, fb = false): Act[] {
  if (fb) return souvenir(d, T);
  const e = E(d);
  if (T < e.s3) return [...passants(d, T, 0), ...enfantVolant(d, T), ...(T >= e.s2 - 0.1 ? [...anniversaire(d, T), ...maries(d, T)] : []), ...voisin(d, T)];
  if (T < e.s4) return [...passants(d, T, 1), ...rue(d, T), ...voisin(d, T)];
  if (T < e.s7) return [...fete(d, T), ...famille(d, T)];
  return [...foule(d, T), ...ensemble(d, T)];
}
export const acteur = (d: DonneesP, T: number, id: string, fb = false): Act | undefined => acteurs(d, T, fb).find((a) => a.id === id);

// ------------------------------------------------------------------ Figurants qui marchent LOURD (scènes 1 à 3)
const MARCHEURS: Array<{ pts: Array<[number, number]>; v: number; vit: number }> = [
  { pts: [[-16, 9.2], [16, 9.6]], v: 1, vit: 1.40 },
  { pts: [[15.5, -1.5], [-6.5, -3.0]], v: 2, vit: 1.32 },
  { pts: [[6.6, 13.2], [6.4, -11]], v: 3, vit: 1.24 },
  { pts: [[-15, -14], [15, -14.4]], v: 4, vit: 1.32 },
  { pts: [[1.5, 13.4], [-1.6, 2.6], [-12.5, -4.2]], v: 5, vit: 1.40 },
  { pts: [[-2.5, -12.5], [-8.5, -6], [-16, -5]], v: 6, vit: 1.15 },
];
/** Position d'un marcheur sur sa ligne (aller simple en boucle). */
function surLigne(pts: Array<[number, number]>, u: number): { x: number; z: number; ry: number } | null {
  let reste = u;
  for (let i = 1; i < pts.length; i++) {
    const [x0, z0] = pts[i - 1];
    const [x1, z1] = pts[i];
    const l = Math.hypot(x1 - x0, z1 - z0);
    if (reste <= l) return { x: mel(x0, x1, reste / l), z: mel(z0, z1, reste / l), ry: Math.atan2(x1 - x0, z1 - z0) };
    reste -= l;
  }
  return null;
}
function passants(d: DonneesP, T: number, scene: number): Act[] {
  const out: Act[] = [];
  MARCHEURS.forEach((m, i) => {
    let l = 0;
    for (let k = 1; k < m.pts.length; k++) l += Math.hypot(m.pts[k][0] - m.pts[k - 1][0], m.pts[k][1] - m.pts[k - 1][1]);
    const u = (((T + i * 9.1 + scene * 4.3) * m.vit) % (l + 5)) - 2;
    if (u < 0 || u > l) return;
    const q = surLigne(m.pts, u);
    if (!q) return;
    out.push({ id: `pa${i}`, role: "passant", v: m.v + scene * 6, p: [q.x, 0, q.z], ry: q.ry, pose: tete(lourd(u * 2.8, 0.95), 0.2 * Math.sin(T * 0.7 + i), 0.05), face: F("normal", "plat", alea(i) > 0.5 ? "pince" : "ferme"), ouv: 0 });
  });
  return out;
}
/** Instants où un pied touche le sol pour une phase de marche `lourd(phase)` (contacts à phase ≡ π/2 mod π), échantillonnés à 1/120 s. */
function contacts(ph: (T: number) => number | null, t0: number, t1: number): number[] {
  const out: number[] = [];
  let avant: number | null = null;
  for (let T = t0; T < t1; T += 1 / 120) {
    const p = ph(T);
    if (p === null) {
      avant = null;
      continue;
    }
    const n = Math.floor((p - PI / 2) / PI);
    if (avant !== null && n > avant) out.push(T);
    avant = n;
  }
  return out;
}
/** Instants des pas (les « CLONK ») des marcheurs des scènes 1 à 3, avec l'identifiant du marcheur. */
export function pasMarcheurs(d: DonneesP): Array<{ t: number; id: string }> {
  const e = E(d);
  const out: Array<{ t: number; id: string }> = [];
  MARCHEURS.forEach((m, i) => {
    let l = 0;
    for (let k = 1; k < m.pts.length; k++) l += Math.hypot(m.pts[k][0] - m.pts[k - 1][0], m.pts[k][1] - m.pts[k - 1][1]);
    const ph = (scene: number) => (T: number) => {
      const u = (((T + i * 9.1 + scene * 4.3) * m.vit) % (l + 5)) - 2;
      return u < 0 || u > l ? null : u * 2.8;
    };
    for (const t of contacts(ph(0), 0, e.s3)) out.push({ t, id: `pa${i}` });
    for (const t of contacts(ph(1), e.s3, e.s4)) out.push({ t, id: `pa${i}` });
  });
  return out.sort((a, b) => a.t - b.t);
}
/** Le marcheur que suit le gros plan des pieds (scène 2) : celui qui reste le plus longtemps dans le champ entre t0 et t1. */
export function marcheurSuivi(d: DonneesP, t0: number, t1: number): string {
  let best = "pa0";
  let bestN = -1;
  for (let i = 0; i < MARCHEURS.length; i++) {
    let n = 0;
    for (let s = 0; s <= 10; s++) if (passants(d, t0 + ((t1 - t0) * s) / 10, 0).some((a) => a.id === `pa${i}`)) n++;
    if (n > bestN) {
      bestN = n;
      best = `pa${i}`;
    }
  }
  return best;
}
/** Pas de la mère (sabots de fonte) et du fils pendant la traversée de la scène 3. */
export function pasMere(d: DonneesP): { mere: number[]; fils: number[] } {
  const e = E(d);
  const ph = (dec: number) => (T: number) => {
    const m = marcheMere(d, T);
    return m.vit > 0 ? m.phase + dec : null;
  };
  return { mere: contacts(ph(0), e.s3 - 0.4, e.jamais3 + 0.3), fils: contacts(ph(1.2), e.s3 - 0.4, e.jamais3 + 0.3) };
}

// ------------------------------------------------------------------ Scène 1 : l'enfant qui rit et décolle ; sa maman le rattrape par la cheville
export const ENFANT1: V3 = [12.4, 0, 6.6];
export const MAMAN1: V3 = [13.6, 0, 7.6];
/** Altitude des pieds de l'enfant de la scène 1. */
export function volEnfant1(d: DonneesP, T: number): number {
  const e = E(d);
  const bob = 0.12 * Math.sin(T * 3.1);
  return Math.max(0, courbe([[e.decolle1 - 0.15, 0], [e.decolle1 + 0.9, 1.9], [e.haut1, 2.5], [e.attrape1 + 0.15, 1.6], [e.sol1, 0.0]], T) + (T > e.decolle1 && T < e.attrape1 ? bob : 0));
}
function enfantVolant(d: DonneesP, T: number): Act[] {
  const e = E(d);
  if (T > e.s2 + 2) return [];
  const out: Act[] = [];
  const y = volEnfant1(d, T);
  const enl = y > 0.05;
  const kAgite = k01(T, e.decolle1, e.decolle1 + 0.4);
  let pk: Pose = enl ? flotte(T, 1) : debout(T, 2);
  pk = bras(pk, enl ? mixM(pk.bd, H.joie(0.3 * Math.sin(T * 6)), kAgite) : pk.bd, enl ? mixM(pk.bg, H.joie(0.3 * Math.sin(T * 6 + 1)), kAgite) : pk.bg);
  const rire = T > e.rit1 - 0.3 && T < e.sol1 + 0.4;
  out.push({ id: "k1", role: "enfant", v: 2, p: [ENFANT1[0], y, ENFANT1[2]], ry: 0.4 + 0.25 * Math.sin(T * 0.9), ech: 0.62, pose: tete(pk, 0, -0.15), face: rire ? F("joie", "haut", "rire", [0, 0], ["joues"]) : F("normal", "doux", "sourire", [0, 0], ["joues"]), ouv: rire ? rit(T, 1) : 0, eti: enl ? 0.8 : 0 });
  // la maman : regarde en l'air, tend le bras, saute un peu, attrape la cheville et tire vers le bas
  const kT = k01(T, e.haut1 - 0.6, e.attrape1 - 0.05);
  const kTire = k01(T, e.attrape1, e.sol1);
  const saut = Math.max(0, Math.sin(PI * borne((T - e.attrape1 + 0.25) / 0.5))) * 0.35;
  let pm = debout(T, 4);
  pm = bras(pm, kTire > 0 ? H.tire(kTire) : mixM(pm.bd, H.attrape(), kT), mixM(pm.bg, [-0.6, 0.5, -0.6], kT));
  const ryM = vers(MAMAN1, ENFANT1);
  out.push({ id: "m1", role: "maman", v: 0, p: [MAMAN1[0], saut, MAMAN1[2]], ry: ryM, pose: tete(pm, 0, -0.45 * kT * (1 - kTire) + 0.1 * kTire), face: T < e.decolle1 + 0.3 ? F("normal", "doux", "sourire") : kTire > 0.5 ? F("plisse", "doux", "sourire", [0, 0.3]) : F("grand", "haut", "o", [0, -0.6]), ouv: 0 });
  return out;
}

// ------------------------------------------------------------------ Scène 2 : l'anniversaire (enfants attachés au banc)
const BALLONS = ["#FF5A6E", "#FFC93C", "#4FC3F7", "#9CCC65", "#BA68C8", "#FF8A50"];
const ATTACHES: Array<{ dz: number; dx: number; y: number; v: number }> = [
  { dz: -1.25, dx: 0.9, y: 1.4, v: 0 },
  { dz: -0.4, dx: 1.6, y: 2.4, v: 3 },
  { dz: 0.45, dx: 1.2, y: 1.8, v: 4 },
  { dz: 1.3, dx: 0.7, y: 2.9, v: 5 },
];
function anniversaire(d: DonneesP, T: number): Act[] {
  const out: Act[] = [];
  const [bx0, , bz0] = BANC_ANNIV.p;
  ATTACHES.forEach((a, i) => {
    const bob = 0.25 * Math.sin(T * 1.7 + i * 1.9);
    const dr = 0.2 * Math.sin(T * 0.9 + i);
    const p: V3 = [bx0 + a.dx + dr, a.y + bob, bz0 + a.dz + 0.15 * Math.sin(T * 1.1 + i * 2)];
    let po = flotte(T, i);
    po = bras(po, H.joie(0.25 * Math.sin(T * 5 + i)), [-1.1, 0.3, -0.4]);
    out.push({ id: `ka${i}`, role: "enfant", v: a.v, p, ry: PI / 2 + 0.4 * Math.sin(T * 0.8 + i), ech: 0.6, pose: tete(po, 0.3 * Math.sin(T + i), -0.1), face: F("joie", "haut", "rire", [0, 0], ["joues"]), ouv: rit(T, i), eti: 0.55, corde: [bx0 + 0.1, 0.62, bz0 + a.dz * 0.9], tient: i % 2 === 0 ? "ballon" : undefined, ballon: BALLONS[i] });
  });
  // deux parents près de la table (ils applaudissent ; ils flottent un tout petit peu)
  const [tx, , tz] = TABLE_ANNIV;
  [[tx + 1.5, tz - 1.4], [tx + 1.6, tz + 1.3]].forEach(([x, z], i) => {
    const cl = Math.abs(Math.sin(T * 7 + i));
    const lev = 0.18 + 0.08 * Math.sin(T * 2 + i);
    out.push({ id: `pa_a${i}`, role: "passant", v: 30 + i, p: [x, lev, z], ry: vers([x, 0, z], [bx0 + 1, 0, bz0]), pose: bras(debout(T, i), H.clap(cl), H.clap(cl)), face: F("joie", "doux", "rire", [0, -0.3], ["joues"]), ouv: rit(T, i + 3), eti: 0.3 });
  });
  return out;
}

// ------------------------------------------------------------------ Scène 2 : les mariés accrochés au lampadaire
export const MARIES_C: V3 = [LAMPA_MARIES[0] + 1.6, 3.6, LAMPA_MARIES[2] + 0.8];
function maries(d: DonneesP, T: number): Act[] {
  const out: Act[] = [];
  const att: V3 = [LAMPA_MARIES[0], 2.6, LAMPA_MARIES[2]];
  const sway = 0.35 * Math.sin(T * 0.8);
  const c: V3 = [MARIES_C[0] + sway, MARIES_C[1] + 0.25 * Math.sin(T * 1.3), MARIES_C[2] + 0.2 * Math.cos(T * 0.7)];
  const ry = 0.35 + 0.25 * Math.sin(T * 0.6);
  const cote: V3 = [Math.cos(ry) * 0.62, 0, -Math.sin(ry) * 0.62];
  const pm = bras(flotte(T, 0.5), [-0.4, 0.55, -0.3], H.joie(0.2 * Math.sin(T * 4)));
  const pf = bras(flotte(T, 2.0), H.joie(0.2 * Math.sin(T * 4 + 1)), [-0.4, 0.55, -0.3]);
  out.push({ id: "marie", role: "marie", v: 0, p: plus(c, [-cote[0], 0.15, -cote[2]]), ry, pose: tete(pm, -0.3, -0.05), face: F("joie", "doux", "rire", [0, 0], ["joues"]), ouv: rit(T, 0), eti: 0.6, corde: att });
  out.push({ id: "mariee", role: "mariee", v: 0, p: plus(c, cote), ry, pose: tete(pf, 0.3, -0.05), face: F("joie", "doux", "rire", [0, 0], ["joues", "cils"]), ouv: rit(T, 2), eti: 0.6, corde: att });
  // les invités en bas : ils lèvent la tête, applaudissent
  const INV: Array<[number, number]> = [[9.0, -0.4], [11.4, -1.0], [14.0, 1.2], [14.4, 4.8]];
  INV.forEach(([x, z], i) => {
    const cl = Math.abs(Math.sin(T * 6 + i * 1.3));
    out.push({ id: `inv${i}`, role: "passant", v: 40 + i, p: [x, 0, z], ry: vers([x, 0, z], c), pose: tete(bras(debout(T, i + 2), H.clap(cl), H.clap(cl)), 0, -0.45), face: F("joie", "doux", "sourire", [0, -0.5], ["joues"]), ouv: 0 });
  });
  return out;
}

// ------------------------------------------------------------------ Scène 2 : le voisin, un fou rire de trop, finit sur un toit
export const VOISIN_SOL: V3 = [MAISON_VOISIN.cx - 2.6, 0, MAISON_VOISIN.cz];
export const VOISIN_TOIT: V3 = (() => {
  const f0 = faite(MAISON_VOISIN);
  return [f0[0], f0[1] - 0.05, f0[2] + 0.6];
})();
/** Position du voisin (pieds) : au sol, puis le vol en arc jusqu'au faîte, puis assis. */
export function posVoisin(d: DonneesP, T: number): { p: V3; vol: number; pose: "sol" | "vol" | "toit" } {
  const e = E(d);
  const t0 = e.rire + 0.25;
  const t1 = e.toit + 0.05;
  if (T <= t0) return { p: VOISIN_SOL, vol: 0, pose: "sol" };
  if (T >= t1) return { p: VOISIN_TOIT, vol: 1, pose: "toit" };
  const k = (T - t0) / (t1 - t0);
  const kx = lisse(k);
  const y = mel(0, VOISIN_TOIT[1], Math.min(1, k * 1.25)) + 3.2 * Math.sin(PI * k) * (1 - k * 0.3);
  return { p: [mel(VOISIN_SOL[0], VOISIN_TOIT[0], kx), y, mel(VOISIN_SOL[2], VOISIN_TOIT[2], kx)], vol: k, pose: "vol" };
}
function voisin(d: DonneesP, T: number): Act[] {
  const e = E(d);
  if (T > e.s4) return [];
  const out: Act[] = [];
  const v = posVoisin(d, T);
  const rire = T > e.rire - 0.15;
  let po: Pose;
  let face: Face;
  if (v.pose === "sol") {
    po = rire ? bras({ ...debout(T, 3), torse: 0.25 * Math.abs(Math.sin(T * 9)) }, H.ventre(Math.abs(Math.sin(T * 9))), H.ventre(Math.abs(Math.sin(T * 9)))) : bras(debout(T, 3), G.quoi(0.1 * Math.sin(T * 3)), undefined);
    face = rire ? F("joie", "haut", "rire", [0, 0], ["moustache", "joues"]) : F("normal", "doux", "sourire", [0, 0], ["moustache"]);
  } else if (v.pose === "vol") {
    po = bras(flotte(T, 0), H.agite(T, 0), H.agite(T, 1.4));
    face = F("grand", "haut", "o", [0, 0.4], ["moustache"]);
  } else {
    po = bras(surToit(T, 1), [-0.3, 0.7, -0.2], [-0.3, 0.7, -0.2]);
    face = T < e.toit + 1.2 ? F("grand", "haut", "o", [0, 0.3], ["moustache"]) : F("normal", "haut", "pince", [0.3, 0.3], ["moustache"]);
  }
  const ry = v.pose === "toit" ? -PI / 2 : v.pose === "vol" ? -PI / 2 + 0.6 * Math.sin(T * 3) : -PI / 2 - 0.5;
  out.push({ id: "voisin", role: "voisin", v: 0, p: v.p, ry, pose: tete(po, 0, v.pose === "toit" ? 0.15 : 0), face, ouv: v.pose === "sol" && rire ? rit(T, 2) : v.pose === "vol" ? 2 : 0, eti: v.pose === "vol" ? 0.9 : 0 });
  // son voisin d'à côté, qui lui raconte la blague puis le regarde s'envoler
  const pc: V3 = [VOISIN_SOL[0] - 1.0, 0, VOISIN_SOL[2] + 1.6];
  const kLeve = k01(T, e.rire + 0.3, e.rire + 0.9);
  out.push({ id: "copain", role: "passant", v: 12, p: pc, ry: melA(vers(pc, VOISIN_SOL), vers(pc, VOISIN_TOIT), kLeve), pose: tete(bras(debout(T, 5), mixM([0, 0.06, -0.05], G.quoi(0.1 * Math.sin(T * 4)), 1 - kLeve), kLeve > 0.5 ? G.tete() : undefined), 0, -0.6 * kLeve), face: kLeve > 0.3 ? F("grand", "haut", "o", [0, -0.6]) : F("joie", "doux", "rire", [0, 0], ["joues"]), ouv: T < e.rire ? bavarde(T, e.fou - 1, e.rire, 1) : 0 });
  return out;
}

// ------------------------------------------------------------------ Scène 3 : la mère et ses sabots de fonte, dans la rue
export const RUE_A: V3 = [11.5, 0, 10.4];
export const RUE_B: V3 = [-0.6, 0, 7.8];
export function marcheMere(d: DonneesP, T: number): Chemin {
  const e = E(d);
  return trajet([[RUE_A[0], RUE_A[2], e.s3 - 0.4], [RUE_B[0], RUE_B[2], e.jamais3 + 0.2]], T, 1.75);
}
/** Empreintes laissées dans les pavés (pied gauche/droit alternés) : positions, lacet, instant d'apparition. */
export function empreintes(d: DonneesP): Array<{ p: V3; ry: number; t: number }> {
  const e = E(d);
  const out: Array<{ p: V3; ry: number; t: number }> = [];
  const t0 = e.s3 - 0.4;
  const t1 = e.jamais3 + 0.2;
  const L = Math.hypot(RUE_B[0] - RUE_A[0], RUE_B[2] - RUE_A[2]);
  const ry = Math.atan2(RUE_B[0] - RUE_A[0], RUE_B[2] - RUE_A[2]);
  const n = Math.floor(L / 0.9);
  for (let i = 1; i <= n; i++) {
    const k = (i * 0.9) / L;
    const c = i % 2 ? 1 : -1;
    const lat: V3 = [Math.cos(ry) * 0.23 * c, 0, -Math.sin(ry) * 0.23 * c];
    out.push({ p: [mel(RUE_A[0], RUE_B[0], k) + lat[0], 0, mel(RUE_A[2], RUE_B[2], k) + lat[2]], ry, t: mel(t0, t1, k) });
  }
  return out;
}
function rue(d: DonneesP, T: number): Act[] {
  const e = E(d);
  const out: Act[] = [];
  const m = marcheMere(d, T);
  const arret = T > e.jamais3 + 0.2;
  // la mère : marche lourdement (sabots de fonte), sourire retenu ; arrêtée, elle regarde les rieurs qui décollent autour d'elle
  out.push({ id: "mere", role: "mere", v: 0, p: m.p, ry: arret ? melA(m.ry, 0.4, k01(T, e.jamais3, e.jamais3 + 0.6)) : m.ry, pose: tete(m.vit > 0 ? lourd(m.phase, 0.9) : debout(T, 5), arret ? 0.3 * Math.sin(T * 0.8) : 0, 0.05), face: F("normal", "doux", "doux", [0, 0.1]), ouv: 0, pieds: "fonte" });
  // le fils marche à côté d'elle (à sa gauche), pas lourds aussi ; il la regarde
  const ryL = m.ry + PI / 2;
  const pf: V3 = [m.p[0] + Math.sin(ryL) * 1.25, 0, m.p[2] + Math.cos(ryL) * 1.25];
  out.push({ id: "fils", role: "fils", v: 0, p: pf, ry: arret ? vers(pf, m.p) : m.ry, ech: 0.8, pose: tete(m.vit > 0 ? lourd(m.phase + 1.2, 0.9) : debout(T, 1), m.vit > 0 ? 0.6 : 0, -0.05), face: F("normal", "doux", "sourire", [0.4, -0.2]), ouv: 0 });
  // « Je ne l'ai jamais vue décoller » : autour d'elle, un couple éclate de rire et décolle de quelques dizaines de centimètres
  if (T > e.jamais3 - 0.4) {
    const RIEURS: Array<[number, number, number]> = [[-2.6, 5.6, 0], [3.2, 5.4, 1], [1.6, 10.6, 2]];
    RIEURS.forEach(([x, z, i]) => {
      const lev = (0.35 + 0.25 * i) * k01(T, e.jamais3 + 0.1 * i, e.jamais3 + 0.8 + 0.1 * i) + 0.08 * Math.sin(T * 2.5 + i);
      const po = bras(flotte(T, i, 0.6), H.ventre(Math.abs(Math.sin(T * 9 + i))), H.ventre(Math.abs(Math.sin(T * 9 + i))));
      out.push({ id: `ri${i}`, role: "passant", v: 50 + i, p: [x, Math.max(0, lev), z], ry: vers([x, 0, z], m.p) + 0.6, pose: tete({ ...po, torse: 0.2 }, 0, 0), face: F("joie", "haut", "rire", [0, 0], ["joues"]), ouv: rit(T, i), eti: 0.6 });
    });
  }
  return out;
}

// ------------------------------------------------------------------ Scène 3 : le souvenir des anniversaires (7 ans, puis 10 ans)
export const FB_TABLE: V3 = [3.6, 0, -1.6];
export const estDix = (d: DonneesP, T: number) => T >= E(d).fb10 - 0.1;
function souvenir(d: DonneesP, T: number): Act[] {
  const out: Act[] = [];
  const dix = estDix(d, T);
  const [tx, , tz] = FB_TABLE;
  // le fils, petit, derrière le gâteau (7 ans puis 10 ans), il souffle les bougies
  out.push({ id: "fils", role: "fils", v: 0, p: [tx, 0, tz - 1.25], ry: 0, ech: dix ? 0.68 : 0.56, pose: tete(bras(debout(T, 1), [-0.8, 0.1, -0.6], [-0.8, 0.1, -0.6]), 0, 0.1), face: F("joie", "doux", "o", [0, 0.4], ["joues"]), ouv: 1 });
  // la mère, à côté de la table, COLLÉE AU SOL, mains jointes, sourire retenu
  out.push({ id: "mere", role: "mere", v: 0, p: [tx + 2.0, 0, tz - 0.6], ry: -1.0, pose: tete(bras(debout(T, 5), H.jointes(), H.jointes()), 0.25, 0.08), face: F("normal", "doux", "doux", [-0.3, 0.2]), ouv: 0, pieds: "fonte" });
  // les invités flottent autour (attachés aux chaises)
  const INV: Array<[number, number, number, number]> = dix
    ? [[-1.9, 0.2, 1.3, 0], [-2.4, 1.0, 0.9, 1], [-2.6, -1.4, 2.2, 2], [-0.4, -2.6, 1.9, 3], [2.4, -2.4, 1.2, 4]]
    : [[-1.8, 0.6, 1.0, 5], [-2.4, 1.4, 1.5, 6], [-1.0, -2.6, 1.2, 7], [0.2, -2.8, 1.7, 8]];
  INV.forEach(([dx, dz, y, i]) => {
    const p: V3 = [tx + dx, y + 0.15 * Math.sin(T * 2 + i), tz + dz];
    const enfant = i % 2 === 1;
    out.push({ id: `fi${i}`, role: enfant ? "enfant" : "passant", v: 60 + i, p, ry: vers(p, [tx, 0, tz]), ech: enfant ? 0.6 : 1, pose: bras(flotte(T, i), H.joie(0.2 * Math.sin(T * 5 + i)), H.joie(0.2 * Math.sin(T * 5 + i + 1))), face: F("joie", "haut", "rire", [0, 0], ["joues"]), ouv: rit(T, i), eti: 0.5, corde: [tx + dx * 0.55, 0.5, tz + dz * 0.55], tient: enfant ? "ballon" : undefined, ballon: BALLONS[i % BALLONS.length] });
  });
  return out;
}

// ------------------------------------------------------------------ Scènes 4-6 : la fête (crépuscule), la foule flotte un peu en dansant
const COUPLES: Array<[number, number]> = [[-8.4, -2.6], [7.6, -2.2], [-2.6, -1.2], [9.4, 6.4], [-10.6, 5.0], [5.4, 8.4], [-6.0, -11.0], [4.8, -11.4], [-1.0, 11.0]];
/** Altitude d'un danseur (pieds). */
const levDanse = (T: number, i: number) => 0.32 + 0.62 * alea(i * 3.7 + 1) + 0.12 * Math.sin(T * 2.2 + i);
export function fete(d: DonneesP, T: number): Act[] {
  const e = E(d);
  const out: Act[] = [];
  const leve = k01(T, e.s6 + 0.2, e.s6 + 1.0);
  const cible = posFils(d, T);
  COUPLES.forEach(([cx, cz], i) => {
    const a0 = T * (0.75 + 0.2 * alea(i)) * (1 - 0.85 * leve) + i * 1.3;
    for (const s of [0, 1]) {
      const a = a0 + s * PI;
      const p: V3 = [cx + Math.sin(a) * 0.62, levDanse(T, i * 2 + s) * (T < e.fete - 0.5 ? 0.35 : 1), cz + Math.cos(a) * 0.62];
      const ryD = a + PI;
      let po = danse(T, i + s * 1.7);
      if (leve > 0) po = mixP(po, bras(flotte(T, i, 0.6), s ? H.pointeHaut(0.1) : G.tete(), undefined), leve);
      const ry = melA(ryD, vers(p, cible), leve);
      out.push({ id: `d${i}_${s}`, role: s ? "passant" : "passant", v: 70 + i * 2 + s, p, ry, pose: tete(po, 0, -0.65 * leve), face: leve > 0.4 ? F("grand", "haut", "o", [0, -0.6]) : F("joie", "doux", "rire", [0, 0], ["joues"]), ouv: leve > 0.4 ? 1 : rit(T, i + s) * (Math.sin(T * 1.3 + i) > 0 ? 1 : 0), eti: 0.45 });
    }
  });
  // l'accordéoniste, au bord de la fontaine
  const pa: V3 = [FONTAINE[0] - 3.4, 0.25 + 0.08 * Math.sin(T * 2), FONTAINE[2] + 2.6];
  const souf = 0.5 + 0.5 * Math.sin(T * 3.2);
  out.push({ id: "accord", role: "accordeon", v: 0, p: pa, ry: 0.5 + 0.2 * Math.sin(T * 0.9), pose: tete(bras({ ...flotte(T, 3, 0.5), roulis: 0.1 * Math.sin(T * 3.2) }, H.accordeon(souf, 1), H.accordeon(souf, -1)), 0.2 * Math.sin(T * 1.6), -0.1 * leve), face: F("joie", "doux", "sourire", [0, 0], ["moustache", "joues"]), ouv: 0, tient: "accordeon", eti: 0.3 });
  // des enfants avec des ballons, qui flottent un peu plus haut
  [[-6.6, 2.4], [6.8, 2.8], [-1.2, -3.6]].forEach(([x, z], i) => {
    const p: V3 = [x + 0.4 * Math.sin(T * 0.7 + i), 1.0 + 0.4 * alea(i + 9) + 0.2 * Math.sin(T * 1.8 + i), z];
    out.push({ id: `kf${i}`, role: "enfant", v: 10 + i, p, ry: vers(p, leve > 0 ? cible : MERE_FETE) + 0.3, ech: 0.6, pose: tete(bras(flotte(T, i), leve > 0.5 ? H.pointeHaut() : H.joie(0.2 * Math.sin(T * 5 + i)), [-1.1, 0.3, -0.4]), 0, -0.6 * leve), face: F("joie", "haut", leve > 0.4 ? "o" : "rire", [0, 0], ["joues"]), ouv: rit(T, i), eti: 0.55, tient: "ballon", ballon: BALLONS[(i + 2) % BALLONS.length] });
  });
  return out;
}

// ------------------------------------------------------------------ Le fils : le banc, les chaussures, l'envol
/** Altitude des pieds du fils (0 au sol / assis). */
export function volFils(d: DonneesP, T: number): number {
  const e = E(d);
  if (T < e.decolleFils) return 0;
  return courbe([[e.decolleFils, 0], [e.monteMot, 4.0], [e.toits, 13.5], [e.horlogeMot, 23.5], [e.oiseaux, 31.5], [e.redescendre + 0.3, 38.5], [e.s6, 41.5], [e.hautMot, 46], [e.attrape, RATTRAPE[1]], [e.s7, 51], [e.s8 - 0.2, 52.5]], T);
}
/** Pieds du fils (monde), du banc jusqu'au point où elle le rattrape ; ensuite (scènes 7-9), voir `ensemble`. */
export function posFils(d: DonneesP, T: number): V3 {
  const e = E(d);
  if (T >= e.attrape) return couple(d, T).fils;
  return volPos(d, T);
}
/** Trajet de l'envol du fils (pieds), du banc jusqu'au point où elle le rattrape. */
function volPos(d: DonneesP, T: number): V3 {
  const y = volFils(d, T);
  const k = lisse(borne(y / RATTRAPE[1]));
  const sw = y > 0.5 ? 0.5 * Math.sin(T * 0.9) * borne(y / 6) : 0;
  return [mel(FILS_BANC[0], RATTRAPE[0], k) + sw, y, mel(FILS_BANC[2], RATTRAPE[2], k)];
}
/** Lacet du fils (il se tourne en montant). */
export function ryFils(d: DonneesP, T: number): number {
  const e = E(d);
  if (T < e.decolleFils) return BANC_FILS.ry;
  return BANC_FILS.ry + 0.6 * Math.sin((T - e.decolleFils) * 0.6);
}
/** Altitude des pieds de la mère. */
export function volMere(d: DonneesP, T: number): number {
  const e = E(d);
  const tL = e.sest - 0.12;
  if (T < tL) return 0;
  return courbe([[tL, 0], [e.viteMot, 9.5], [e.monde6, 26], [e.hautMot, 41], [e.moi6 + 0.25, 55.5], [e.attrape, volFils(d, e.attrape) + 0.15]], T);
}
/** Pieds de la mère pendant la fête et l'envol (avant qu'ils ne soient ensemble). */
export function posMere(d: DonneesP, T: number): V3 {
  const e = E(d);
  if (T >= e.attrape) return couple(d, T).mere;
  const y = volMere(d, T);
  const fin = embrasse(volPos(d, e.attrape), ryCouple(d, e.attrape)).mere;
  const k = lisse(borne(y / 55));
  const kf = k01(T, e.moi6 + 0.25, e.attrape);
  const vol: V3 = [mel(MERE_FETE[0], RATTRAPE[0] + 1.6, k), y, mel(MERE_FETE[2], RATTRAPE[2] + 1.4, k)];
  return [mel(vol[0], fin[0], kf), y, mel(vol[2], fin[2], kf)];
}
/** Lacet du couple enlacé : la mère tourne lentement. */
export function ryCouple(d: DonneesP, T: number): number {
  const e = E(d);
  return 0.35 + 0.12 * (T - e.attrape);
}
/** Le fils blotti contre la mère (pieds), la mère étant en `m` et tournée de `ry`. */
function embrasse(fils: V3, ry: number): { mere: V3; fils: V3 } {
  const av: V3 = [Math.sin(ry) * 0.5, 0, Math.cos(ry) * 0.5];
  return { fils, mere: [fils[0] - av[0], fils[1] + 0.5, fils[2] - av[2]] };
}
/** Le couple après l'étreinte : sous les nuages (scènes 6-7), puis au-dessus des toits (scènes 8-9). */
export function couple(d: DonneesP, T: number): { mere: V3; fils: V3; haut: boolean } {
  const e = E(d);
  if (T < e.s8) {
    const u = Math.max(0, T - e.attrape);
    const b = volPos(d, e.attrape);
    const y = volFils(d, Math.min(T, e.s8 - 0.2)) + 0.25 * Math.sin(u * 1.3);
    const r = embrasse([b[0] + 0.25 * u, y, b[2] - 0.15 * u], ryCouple(d, T));
    return { ...r, haut: true };
  }
  // au-dessus des toits, côte à côte, ils se tiennent la main et dérivent lentement au-dessus de la place
  const u = T - e.s8;
  const c: V3 = [-1.0 + 0.35 * u, 16.5 + 0.6 * Math.sin(u * 0.8), -3.0 - 0.15 * u];
  return { mere: [c[0] + 0.75, c[1] + 0.1, c[2]], fils: [c[0] - 0.75, c[1] - 0.1, c[2]], haut: false };
}
/** Chaussures du fils posées au pied du banc (après « J'ai enlevé mes chaussures ») ; sabots de fonte de la mère (après « fonte »). */
export function chaussuresPosees(d: DonneesP, T: number): { fils: boolean; mere: number } {
  const e = E(d);
  return { fils: T >= e.chaussures5 - 0.1, mere: T < e.fonte6 - 0.1 ? -1 : k01(T, e.fonte6 - 0.1, e.fonte6 + 0.12) };
}
function famille(d: DonneesP, T: number): Act[] {
  const e = E(d);
  const out: Act[] = [];
  // ---- le fils
  const y = volFils(d, T);
  const pfils = posFils(d, T);
  const pieds: Pieds = T >= e.chaussures5 - 0.1 ? "nus" : "plomb";
  let pf: Pose;
  let ff: Face;
  let ry = ryFils(d, T);
  if (y < 0.05) {
    const assisH = 0.75;
    pf = assis(T, assisH, 1);
    if (T >= e.enleve && T < e.decolleFils) pf = penche(T, assisH, 1);
    if (T < e.s5) pf = tete(pf, 0.15 * Math.sin(T * 0.6), 0.12);
    ff = T < e.s5 ? F("bas", "triste", "triste", [0.4, 0.1]) : T < e.enleve ? F("normal", "inquiet", "pince", [0, 0.6]) : F("bas", "haut", "ferme", [0, 0.8]);
  } else {
    const panique = k01(T, e.horloge, e.impossible + 0.3);
    pf = flotte(T, 1);
    pf = bras(pf, mixM(H.joie(0.2 * Math.sin(T * 5)), H.agite(T, 0), panique), mixM(H.joie(0.2 * Math.sin(T * 5 + 1)), H.agite(T, 1.7), panique));
    pf = tete(pf, 0.4 * Math.sin(T * 1.7) * panique, 0.4 * panique);
    ff = T < e.toits ? F("grand", "haut", "sourire", [0, 0], ["joues"]) : T < e.oiseaux ? F("grand", "haut", "o", [0, 0.3]) : F("grand", "inquiet", "o", [0, 0.5], ["sueur"]);
    // la mère arrive : il la voit, tend les bras
    if (T > e.monde6) {
      const kv = k01(T, e.monde6, e.hautMot);
      pf = bras(pf, mixM(pf.bd, H.attrape(0.6), kv), mixM(pf.bg, H.attrape(0.6), kv));
      pf = tete(pf, 0, -0.5 * kv);
      if (kv > 0.3) ff = F("grand", "haut", "o", [0, -0.6], ["sueur"]);
    }
    if (T > e.attrape - 0.25) {
      pf = bras(flotte(T, 1, 0.6), H.enlace(), H.enlace());
      ff = F("ferme", "doux", "sourire");
      ry = ryCouple(d, T) + PI;
    }
  }
  out.push({ id: "fils", role: "fils", v: 0, p: pfils, ry, ech: 0.8, pose: pf, face: ff, ouv: 0, pieds, eti: y > 0.05 ? (T > e.attrape ? 0.4 : 1) : 0 });
  // ---- la mère
  const ym = volMere(d, T);
  const pm0 = posMere(d, T);
  let pmo: Pose = bras(debout(T, 5), H.jointes(), H.jointes());
  let fm = F("normal", "doux", "doux", [0, 0]);
  let rym = vers(MERE_FETE, FILS_BANC);
  let piedsM: Pieds = "fonte";
  let eti = 0;
  if (T >= e.s5 && T < e.s6) {
    // elle le voit enlever ses chaussures, puis monter : elle lève la tête, inquiète
    const kv = k01(T, e.decolleFils, e.decolleFils + 0.8);
    rym = melA(vers(MERE_FETE, FILS_BANC), vers(MERE_FETE, pfils), kv);
    pmo = tete(bras(debout(T, 5), mixM(H.jointes(), H.attrape(0.4), kv * 0.6), H.jointes()), 0, -0.8 * borne(y / 14));
    fm = kv > 0.2 ? F("grand", "inquiet", "o", [0, -0.6]) : F("normal", "doux", "doux");
  }
  if (T >= e.s6) {
    rym = vers(MERE_FETE, pfils);
    const tL = e.sest - 0.12;
    if (T < e.fonte6 + 0.15) {
      // elle s'accroupit et délace ses semelles de fonte
      const kA = k01(T, e.s6, e.delace - 0.1);
      pmo = mixP(debout(T, 5), accroupi(T, 5), kA);
      fm = F("bas", "plat", "pince", [0, 0.7]);
    } else if (T < tL) {
      // elle se redresse, pieds nus, et regarde son fils là-haut
      const kR = k01(T, e.fonte6 + 0.15, e.fonte6 + 0.5);
      pmo = tete(mixP(accroupi(T, 5), bras(debout(T, 5), [-0.3, 0.4, -0.2], [-0.3, 0.4, -0.2]), kR), 0, -0.9 * kR);
      fm = F("grand", "haut", "sourire", [0, -0.7]);
      piedsM = "nus";
    } else {
      // l'envol : bras tendus vers lui, grand sourire, traînée d'étincelles
      piedsM = "nus";
      eti = 2;
      const kE = k01(T, tL, tL + 0.3);
      pmo = bras(flotte(T, 5, 0.5), mixM([-0.3, 0.4, -0.2], H.attrape(0.1), kE), mixM([-0.3, 0.4, -0.2], H.attrape(-0.1), kE));
      pmo = tete({ ...pmo, torse: -0.1 }, 0, -0.5 + 0.5 * k01(T, e.moi6, e.attrape));
      fm = F("joie", "haut", "rire", [0, -0.4], ["joues"]);
      rym = melA(vers(MERE_FETE, pfils), ryCouple(d, e.attrape), k01(T, e.hautMot, e.attrape));
      if (T > e.attrape - 0.25) {
        pmo = bras(flotte(T, 5, 0.5), H.enlace(), H.enlace());
        fm = F("ferme", "doux", "sourire", [0, 0], ["joues"]);
        rym = ryCouple(d, T);
      }
    }
  }
  out.push({ id: "mere", role: "mere", v: 0, p: [pm0[0], ym > 0 || T >= e.attrape ? pm0[1] : 0, pm0[2]], ry: rym, pose: pmo, face: fm, ouv: 0, pieds: piedsM, eti });
  return out;
}

// ------------------------------------------------------------------ Scènes 7-9 : ensemble, et la ville qui lève la tête
function ensemble(d: DonneesP, T: number): Act[] {
  const e = E(d);
  const c = couple(d, T);
  const out: Act[] = [];
  if (c.haut) {
    // enlacés sous les nuages ; elle sourit enfin vraiment, il comprend (il lève les yeux vers elle)
    const ry = ryCouple(d, T);
    const sourit = T > e.depuis - 0.1;
    const leve = k01(T, e.portait, e.portait + 0.6);
    out.push({ id: "mere", role: "mere", v: 0, p: c.mere, ry, pose: tete(bras(flotte(T, 5, 0.5), H.enlace(0.05 * Math.sin(T * 1.3)), H.enlace(-0.05 * Math.sin(T * 1.3))), 0.15, mel(0.18, 0.28, leve)), face: sourit ? F("joie", "doux", "rire", [0, 0.3], ["joues", "larme"]) : F("ferme", "doux", "sourire", [0, 0], ["joues"]), ouv: 0, pieds: "nus", eti: 0.6 });
    out.push({ id: "fils", role: "fils", v: 0, p: c.fils, ry: ry + PI, ech: 0.8, pose: tete(bras(flotte(T, 1, 0.6), H.enlace(), H.enlace()), 0, mel(0.15, -0.55, leve)), face: leve > 0.3 ? F("grand", "doux", "sourire", [0, -0.6], ["joues"]) : F("ferme", "doux", "sourire"), ouv: 0, pieds: "nus", eti: 0.5 });
    return out;
  }
  // au-dessus des toits, main dans la main, ils regardent la ville
  const ryV = 0.1 + 0.25 * Math.sin((T - e.s8) * 0.5);
  out.push({ id: "mere", role: "mere", v: 0, p: c.mere, ry: ryV, pose: tete(bras(flotte(T, 5, 0.6), H.joie(0.15 * Math.sin(T * 1.2)), [-0.25, 0.32, -0.15]), 0, 0.35), face: F("joie", "doux", "sourire", [0, 0.5], ["joues"]), ouv: 0, pieds: "nus", eti: 0.5 });
  out.push({ id: "fils", role: "fils", v: 0, p: c.fils, ry: ryV, ech: 0.8, pose: tete(bras(flotte(T, 1, 0.6), [-0.25, 0.32, -0.15], H.joie(0.2 * Math.sin(T * 1.5 + 1))), 0, 0.35), face: F("joie", "haut", "rire", [0, 0.5], ["joues"]), ouv: rit(T, 2) * (Math.sin(T * 0.9) > 0.3 ? 1 : 0), pieds: "nus", eti: 0.5 });
  return out;
}
/** La foule sur la place, la nuit : tout le monde lève la tête (certains montrent le ciel). */
function foule(d: DonneesP, T: number): Act[] {
  const e = E(d);
  const out: Act[] = [];
  if (T < e.s8) return out;
  const cible = couple(d, T).fils;
  const PTS: Array<[number, number]> = [...COUPLES, [-4.4, 3.8], [3.2, 3.4], [-7.6, 8.6], [8.6, -6.6], [-12.4, -1.0], [12.2, 1.2], [0.4, -2.6], [-3.0, -8.8], [2.2, 9.2], [10.4, 10.6], [-11.8, 10.8]];
  PTS.forEach(([x, z], i) => {
    // personne devant le panneau « RÈGLE N°12 » (le plan calme de l'appel à s'abonner)
    if (Math.hypot(x - 6.2, z + 9.5) < 5.6) return;
    for (const s of i < COUPLES.length ? [0, 1] : [0]) {
      const p: V3 = [x + (s ? 0.9 : 0) + 0.3 * alea(i * 7), 0.15 + 0.25 * alea(i * 3 + s) + 0.06 * Math.sin(T * 2 + i), z + (s ? 0.5 : 0)];
      const pointe = alea(i * 11 + s) > 0.6;
      out.push({ id: `fo${i}_${s}`, role: i % 5 === 3 ? "enfant" : "passant", v: 70 + i * 2 + s, p, ry: vers(p, cible), ech: i % 5 === 3 ? 0.62 : 1, pose: tete(bras(flotte(T, i, 0.3), pointe ? H.pointeHaut(0.1 * Math.sin(T + i)) : undefined, undefined), 0, -0.7), face: F("grand", "haut", alea(i + s) > 0.5 ? "sourire" : "o", [0, -0.7], ["joues"]), ouv: 0, eti: 0.25 });
    }
  });
  return out;
}

// ------------------------------------------------------------------ Étincelles : traînées des envols
export type Trace = { p: V3; k: number; gros: number };
/** Traînée dorée de l'envol du fils et (beaucoup plus forte) de la mère : positions passées des pieds. */
export function traines(d: DonneesP, T: number): Trace[] {
  const e = E(d);
  const out: Trace[] = [];
  if (T > e.decolleFils && T < e.attrape + 0.6) {
    for (let i = 1; i <= 10; i++) {
      const tp = T - i * 0.06;
      if (tp < e.decolleFils) break;
      const p = posFils(d, tp);
      out.push({ p: [p[0], p[1] + 0.1, p[2]], k: 1 - i / 11, gros: 0.6 });
    }
  }
  const tL = e.sest - 0.12;
  if (T > tL && T < e.attrape + 1.2) {
    for (let i = 1; i <= 36; i++) {
      const tp = T - i * 0.045;
      if (tp < tL) break;
      const p = posMere(d, tp);
      const j = alea(i * 3.1 + Math.floor(T * 30));
      out.push({ p: [p[0] + (j - 0.5) * 0.5, p[1] + 0.1, p[2] + (alea(i * 7.7) - 0.5) * 0.5], k: (1 - i / 37) * (T > e.attrape ? 1 - k01(T, e.attrape, e.attrape + 1.2) : 1), gros: 1.6 });
    }
  }
  return out;
}
export { PI, borne, k01, lisse, mel, fen, PLACE };

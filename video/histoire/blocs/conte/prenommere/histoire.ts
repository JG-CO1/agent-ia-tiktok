/**
 * « Règle n°10 : après le coucher du soleil, ne prononce jamais le prénom de ta mère » (prenommere) — l'histoire, image par image. Fichier PUR
 * (aucun DOM, aucun tsx) : lu par les plans, le dessin et les sons. Tout est calé sur les MOTS réels de la voix : `t(d, scène, k)` = début réel du
 * mot k de la scène (le minutage est écrit avec `decalage_mots` = -0,13 : l'instant réel d'un mot est `debut + 0,13`), `f(d, s, k)` = sa fin,
 * `cut(d, s, k)` = instant de la coupe d'un plan qui démarre sur ce mot. Aucun temps fixe.
 *
 * Personnages (apparence identique d'un plan à l'autre) : SACHA (~28 ans ; adolescent à la bibliothèque, même tenue, plus petit) : veste vert sapin,
 * écharpe moutarde, cheveux noirs courts. ROSE âgée (~65 ans) : chignon gris, lunettes rondes, cardigan beige (longue chemise de nuit blanche dessous
 * à partir de la scène 5). ROSE jeune (même visage, ~25 ans) : cheveux châtains détachés, robe jaune. La BIBLIOTHÉCAIRE : châle violet, lunettes au
 * bout du nez. Les mères aux surnoms (tablier « LA PATRONNE », couronne en papier « MA REINE », louche et tablier « MADAME SOUPE ») et leurs enfants.
 */
import type { Minutage, RecitBlocs } from "../../decoupage";
import type { DonneesConte } from "../lib";
import { ADO, LANTERNES, MERE_ADO, PERRON, PONT_ROSE, PONT_SACHA, PORTE, REVERBERES, TABLES, solY, type V3 } from "./monde";
import { G, H, PI, alea, assis, bras, borne, course, debout, fen, k01, lisse, marche, mel, melA, mixM, surMarche, tete, vers, voute, type Mb, type Pose } from "./poses";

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

// ------------------------------------------------------------------ Instants clés (tous issus des mots)
export function ev(d: DonneesP) {
  return {
    // 1 la règle
    soleil: t(d, 0, 10),
    personne: t(d, 0, 11),
    sinon: t(d, 0, 22),
    matin1: t(d, 0, 24),
    elle1: t(d, 0, 25),
    souvient: t(d, 0, 28),
    // 2 les surnoms
    s2: cut(d, 1, 0),
    connais: t(d, 1, 3),
    soir2: t(d, 1, 9),
    patronne: t(d, 1, 15),
    reine: t(d, 1, 17),
    soupe: t(d, 1, 18),
    pour: t(d, 1, 20),
    tapote: t(d, 1, 25),
    deux: t(d, 1, 26),
    fois: t(d, 1, 27),
    coeur: t(d, 1, 30),
    // 3 la bibliothèque
    s3: cut(d, 2, 0),
    unSoir: t(d, 2, 7),
    murmure: t(d, 2, 13),
    prenom3: t(d, 2, 15),
    femme: t(d, 2, 21),
    avant: t(d, 2, 24),
    si: t(d, 2, 26),
    revient: t(d, 2, 34),
    // 4 la maison
    s4: cut(d, 3, 0),
    matin4: t(d, 3, 6),
    reconnait: t(d, 3, 10),
    parfois: t(d, 3, 12),
    soir4: t(d, 3, 13),
    cherche: t(d, 3, 16),
    prenom4: t(d, 3, 17),
    tiroirs: t(d, 3, 21),
    // 5 le pont
    s5: cut(d, 4, 0),
    disparu: t(d, 4, 4),
    retrouve: t(d, 4, 5),
    pont5: t(d, 4, 11),
    chemise: t(d, 4, 12),
    perdue: t(d, 4, 16),
    repete: t(d, 4, 17),
    qui1: t(d, 4, 20),
    qui2: t(d, 4, 24),
    finQui: f(d, 4, 26),
    // 6 Rose
    s6: cut(d, 5, 0),
    brise: t(d, 5, 2),
    dis: t(d, 5, 5),
    rose: t(d, 5, 9),
    finRose: f(d, 5, 9),
    toutes: t(d, 5, 10),
    fenetres: t(d, 5, 12),
    allument: t(d, 5, 15),
    redresse: t(d, 5, 16),
    yeux: t(d, 5, 20),
    brillent: t(d, 5, 22),
    regarde: t(d, 5, 23),
    // 7 le secret
    s7: cut(d, 6, 0),
    vingt: t(d, 6, 5),
    confie: t(d, 6, 7),
    demain: t(d, 6, 13),
    fbDebut: cut(d, 6, 13),
    jeune: t(d, 6, 14),
    deposer: t(d, 6, 18),
    bebe: t(d, 6, 20),
    porte: t(d, 6, 23),
    eleve: t(d, 6, 24),
    appellera: t(d, 6, 29),
    sacha7: t(d, 6, 31),
    // 8 Sacha
    s8: cut(d, 7, 0),
    personne8: t(d, 7, 3),
    prenom8: t(d, 7, 9),
    // 9 chaque soir
    s9: cut(d, 8, 0),
    dis9: cut(d, 8, 3),
    rose9: t(d, 8, 5),
    reconnait9: cut(d, 8, 6),
    mais: cut(d, 8, 11),
    choisi: t(d, 8, 17),
    deviens: cut(d, 8, 18),
    regle11: cut(d, 8, 25),
    toi: cut(d, 8, 28),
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

// ------------------------------------------------------------------ Heure du jour (ville)
export type Amb = { zen: string; mil: string; hor: string; sol: V3; solC: string; solI: number; halo: number; disque: number; nuit: number; nuages: number; hemiC: string; hemiS: string; hemiI: number; envI: number; brume: [string, number, number] };
const nrm = (v: V3): V3 => {
  const n = Math.hypot(...v);
  return [v[0] / n, v[1] / n, v[2] / n];
};
/** Direction du soleil couchant (au nord, un peu à l'ouest), élévation en degrés. */
export const dirSoleil = (el: number): V3 => {
  const e = (el * PI) / 180;
  return nrm([-0.06 * Math.cos(e), Math.sin(e), -Math.cos(e)]);
};
const LUNE: V3 = nrm([0.42, 0.62, -0.66]);
type Pal = Omit<Amb, "sol">;
const COUCHANT: Pal = { zen: "#3A4C8E", mil: "#E8887A", hor: "#FFB05A", solC: "#FF9A4A", solI: 3.4, halo: 1.5, disque: 7, nuit: 0, nuages: 0.65, hemiC: "#FFC8A0", hemiS: "#5A4048", hemiI: 0.95, envI: 0.36, brume: ["#E8A07A", 70, 420] };
const CREPUSCULE: Pal = { zen: "#161E4A", mil: "#3C4484", hor: "#B46E7A", solC: "#8A96D8", solI: 0.75, halo: 0.25, disque: 0, nuit: 0.25, nuages: 0.45, hemiC: "#6070B4", hemiS: "#2A2632", hemiI: 0.85, envI: 0.26, brume: ["#3A3E6A", 60, 340] };
const NUIT: Pal = { zen: "#050918", mil: "#0C152E", hor: "#1C2850", solC: "#AFC2F0", solI: 0.85, halo: 0.3, disque: 1.6, nuit: 1, nuages: 0.25, hemiC: "#3E4C80", hemiS: "#101218", hemiI: 0.6, envI: 0.2, brume: ["#121A32", 45, 300] };
/** Soirs successifs (scène 9) : quatre ciels différents sur la même ville. */
export const SOIRS: Array<[string, string, string]> = [
  ["#1A2458", "#5A4A8A", "#D88A6A"],
  ["#141E4E", "#4A3E7A", "#C0706E"],
  ["#202A60", "#6A5A90", "#E8A070"],
  ["#101A44", "#3A3A72", "#A8607A"],
];
const hx = (h: string) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const melC = (a: string, b: string, k: number) => "#" + hx(a).map((v, i) => Math.round(v + (hx(b)[i] - v) * borne(k)).toString(16).padStart(2, "0")).join("");
function melPal(a: Pal, b: Pal, k: number): Pal {
  const m = (x: number, y: number) => mel(x, y, borne(k));
  return { zen: melC(a.zen, b.zen, k), mil: melC(a.mil, b.mil, k), hor: melC(a.hor, b.hor, k), solC: melC(a.solC, b.solC, k), solI: m(a.solI, b.solI), halo: m(a.halo, b.halo), disque: m(a.disque, b.disque), nuit: m(a.nuit, b.nuit), nuages: m(a.nuages, b.nuages), hemiC: melC(a.hemiC, b.hemiC, k), hemiS: melC(a.hemiS, b.hemiS, k), hemiI: m(a.hemiI, b.hemiI), envI: m(a.envI, b.envI), brume: [melC(a.brume[0], b.brume[0], k), m(a.brume[1], b.brume[1]), m(a.brume[2], b.brume[2])] };
}
const lire = (pts: Array<[number, number]>, x: number) => {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) return pts[i - 1][1] + ((pts[i][1] - pts[i - 1][1]) * (x - pts[i - 1][0])) / (pts[i][0] - pts[i - 1][0]);
  return pts[pts.length - 1][1];
};
/** Élévation du soleil (degrés) pendant l'accroche : il passe derrière la colline et le clocher sur « soleil ». */
export function elevation(d: DonneesP, T: number): number {
  const s = E(d).soleil;
  return lire([[0, 21], [s - 0.75, 16.5], [s + 0.3, 10.5], [s + 0.9, 5], [s + 2, 1]], T);
}
/** Avancée de la nuit en ville : 0 coucher de soleil → 1 crépuscule (soir) → 2 nuit. */
export function nuitK(d: DonneesP, T: number): number {
  const e = E(d);
  if (T < e.s2) return lire([[0, 0], [e.soleil, 0.18], [e.soleil + 0.6, 0.55], [e.soleil + 2.2, 1]], T);
  if (T < e.s5) return 1.15;
  if (T < e.s9) return 2;
  return T < e.deviens ? 1.2 : 2;
}
/** Index du soir (scène 9, montage) : 0..3 ; -1 hors montage. */
export function soirN(d: DonneesP, T: number): number {
  const e = E(d);
  if (T < e.s9 || T >= e.deviens) return -1;
  return T < e.dis9 ? 0 : T < e.mais ? 1 : 2;
}
export function ambiance(d: DonneesP, T: number): Amb {
  const k = nuitK(d, T);
  const sn = soirN(d, T);
  if (sn >= 0) {
    const s = SOIRS[sn];
    return { ...CREPUSCULE, zen: s[0], mil: s[1], hor: s[2], nuit: 0.45, sol: LUNE, solC: "#9AA6E0", solI: 0.7, disque: 0.8 };
  }
  if (k >= 1.99) return { ...NUIT, sol: LUNE };
  if (k > 1) return { ...melPal(CREPUSCULE, NUIT, (k - 1) * 0.6), sol: LUNE };
  const p = melPal(COUCHANT, CREPUSCULE, k);
  // le soleil passe derrière la colline : la lumière directe s'éteint, la lune prend le relais
  const el = elevation(d, T);
  const soleilVisible = k01(el, 9.5, 13);
  return { ...p, sol: el > 6 ? dirSoleil(el) : LUNE, solI: el > 6 ? mel(0.5, 3.4, soleilVisible) : p.solI * 0.8, disque: el > 6 ? 7 : 0 };
}

// ------------------------------------------------------------------ Lumières de la ville
/** Réverbère i : 0 éteint → 1 allumé (ils s'allument en remontant la rue, juste après le coucher du soleil). */
export function reverbere(d: DonneesP, T: number, i: number): number {
  const e = E(d);
  const t0 = e.soleil + 0.25 + 0.07 * i;
  return T < e.s2 ? k01(T, t0, t0 + 0.12) * (1 + 0.5 * Math.exp(-Math.max(0, T - t0 - 0.12) / 0.1)) : 1;
}
/** Lanternes du pont (allumées avec les réverbères). */
export const lanterne = (d: DonneesP, T: number, i: number) => reverbere(d, T, REVERBERES.length + i);
/** Guirlande du café : allumée le soir (scènes 1-2 et 9), éteinte la nuit. */
export function guirlande(d: DonneesP, T: number, fb = false): number {
  const e = E(d);
  if (fb) return 0;
  if (T < e.s2) return k01(T, e.soleil + 0.5, e.soleil + 0.8);
  if (T < e.s5) return 1;
  if (T < e.s9) return 0;
  return 1;
}
/** Distance (normalisée 0..1) d'une fenêtre au pont : ordre de la cascade. */
const CENTRE_CASCADE: V3 = [0, 0, 21];
/** Intensité d'une fenêtre (0 éteinte, 1 allumée ; dépassement bref quand elle s'allume dans la cascade). `fb` = souvenir. */
export function fenetre(d: DonneesP, T: number, i: number, p: V3, fb = false): number {
  const e = E(d);
  const h = alea(i * 1.913 + 7);
  if (fb) return h < 0.35 ? 1 : 0;
  if (T < e.s2) {
    // coucher de soleil → crépuscule : les fenêtres s'allument peu à peu
    const part = lire([[0, 0.16], [e.soleil, 0.2], [e.soleil + 1.6, 0.55]], T);
    return h < part ? 1 : 0;
  }
  if (T < e.s5) return h < 0.62 ? 1 : 0;
  if (T >= e.s9) return 1;
  // nuit : la ville dort (presque tout est éteint), puis la CASCADE sur « Toutes les fenêtres du quartier s'allument »
  const dd = Math.min(1, Math.hypot(p[0] - CENTRE_CASCADE[0], (p[1] - CENTRE_CASCADE[1]) * 2, p[2] - CENTRE_CASCADE[2]) / 82);
  const t0 = e.toutes + 0.08 + 1.4 * Math.pow(dd, 0.85) + 0.12 * alea(i * 3.7);
  if (T < t0) return h < 0.025 ? 1 : 0;
  const u = T - t0;
  return Math.min(1, u / 0.07) * (1 + 0.9 * Math.exp(-u / 0.14));
}
/** Instants d'allumage de la cascade (pour les « clic » : un échantillon régulier). */
export function cascade(d: DonneesP): number[] {
  const e = E(d);
  const out: number[] = [];
  for (let k = 0; k < 22; k++) out.push(e.toutes + 0.1 + 1.4 * Math.pow(k / 21, 0.85) + 0.04 * alea(k));
  return out;
}
/** Balancement de la cloche du soir (radians). */
export function cloche(d: DonneesP, T: number): number {
  const e = E(d);
  const t0 = e.soleil + 0.05;
  if (T < t0 || T > t0 + 6) return 0;
  return 0.55 * Math.sin((T - t0) * 4.2) * Math.exp(-(T - t0) / 2.2);
}
/** Ouverture de la porte de la maison (0 fermée → 1 ouverte), et lumière de l'intérieur. */
export function porte(d: DonneesP, T: number, fb: boolean): number {
  const e = E(d);
  if (fb) return k01(T, e.porte + 0.2, e.eleve + 0.1);
  if (T >= e.s5 && T < e.retrouve + 0.4) return 1;
  return 0;
}

// ------------------------------------------------------------------ Personnages
export type Yeux = "normal" | "grand" | "plisse" | "ferme" | "joie" | "bas" | "haut" | "clin";
export type Sourcils = "plat" | "inquiet" | "colere" | "haut" | "triste" | "doux";
export type Bouche = "ferme" | "sourire" | "rire" | "triste" | "o" | "pince" | "doux" | "grimace" | "dents";
export type Trait = "joues" | "larme" | "larmes" | "rides" | "moustache" | "cils" | "taches" | "rougeur" | "cernes" | "sueur";
export type Face = { yeux: Yeux; sourcils: Sourcils; bouche: Bouche; regard?: [number, number]; traits?: Trait[] };
export const F = (yeux: Yeux, sourcils: Sourcils, bouche: Bouche, regard: [number, number] = [0, 0], traits: Trait[] = []): Face => ({ yeux, sourcils, bouche, regard, traits });
export type Role = "sacha" | "rose" | "roseJeune" | "biblio" | "ado" | "mere" | "patronne" | "reine" | "soupe" | "enfant" | "passant" | "fille" | "client";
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
  /** Rose : longue chemise de nuit blanche sous le cardigan */
  nuit?: boolean;
  /** bulle « ? » au-dessus de la tête (0..1) */
  bulle?: number;
  /** éclat dans les yeux (0..1) */
  brille?: number;
  /** halo lumineux autour du corps (fondu âgée → jeune) (0..1) */
  lueur?: number;
  /** objet tenu */
  tient?: "tasse" | "louche" | "livre" | "couffin" | "bebe";
};

type Chemin = { p: V3; ry: number; vit: number; phase: number };
/** Trajet par points [x, z, instant] (pieds au sol) ; vitesse et phase de marche. */
function trajet(pts: Array<[number, number, number]>, T: number, pas = 2.6): Chemin {
  if (T <= pts[0][2]) {
    const ry = Math.atan2(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]);
    return { p: [pts[0][0], solY(pts[0][0], pts[0][1]), pts[0][1]], ry, vit: 0, phase: 0 };
  }
  let dist = 0;
  for (let i = 1; i < pts.length; i++) {
    const [x0, z0, t0] = pts[i - 1];
    const [x1, z1, t1] = pts[i];
    const l = Math.hypot(x1 - x0, z1 - z0);
    if (T <= t1) {
      const k = (T - t0) / Math.max(1e-3, t1 - t0);
      const x = mel(x0, x1, k);
      const z = mel(z0, z1, k);
      const vit = l / Math.max(1e-3, t1 - t0);
      return { p: [x, solY(x, z), z], ry: Math.atan2(x1 - x0, z1 - z0), vit: l > 0.01 ? vit : 0, phase: (dist + l * k) * pas };
    }
    dist += l;
  }
  const a = pts[pts.length - 2];
  const b = pts[pts.length - 1];
  return { p: [b[0], solY(b[0], b[1]), b[1]], ry: Math.atan2(b[0] - a[0], b[1] - a[1]), vit: 0, phase: dist * pas };
}
const allure = (c: Chemin, T: number, g = 0): Pose => (c.vit < 0.05 ? debout(T, g) : c.vit > 3 ? course(c.phase) : marche(c.phase, Math.min(1.2, 0.55 + 0.35 * c.vit)));

/** Tous les acteurs du lieu à l'instant T (`fb` = plan du souvenir). */
export function acteurs(d: DonneesP, T: number, lieu: number, fb = false): Act[] {
  if (lieu === 1) return bibliotheque(d, T);
  if (lieu === 2) return maison(d, T);
  const e = E(d);
  if (fb) return souvenir(d, T);
  if (T < e.s2) return [...passants(d, T, 0), ...consequence(d, T)];
  if (T < e.s3) return [...passants(d, T, 1), ...surnoms(d, T)];
  if (T < e.s9) return nuitPont(d, T);
  return perron(d, T);
}
export const acteur = (d: DonneesP, T: number, lieu: number, id: string, fb = false): Act | undefined => acteurs(d, T, lieu, fb).find((a) => a.id === id);

// ------------------------------------------------------------------ Figurants (scènes 1-2)
const FLANEURS: Array<{ pts: Array<[number, number]>; v: number; vit: number; role: Role }> = [
  { pts: [[-16, 14.8], [-5, 15.0]], v: 1, vit: 0.85, role: "passant" },
  { pts: [[-5, 4.4], [-16, 4.8]], v: 2, vit: 0.75, role: "passant" },
  { pts: [[-1.8, -24], [-1.6, 4]], v: 3, vit: 0.8, role: "passant" },
  { pts: [[2.0, 3], [2.2, -30]], v: 4, vit: 0.7, role: "passant" },
  { pts: [[-12, 5.4], [3, 5.6]], v: 5, vit: 0.8, role: "passant" },
  { pts: [[1.4, -14], [1.2, 4]], v: 6, vit: 0.9, role: "passant" },
];
function passants(d: DonneesP, T: number, scene: number): Act[] {
  const out: Act[] = [];
  FLANEURS.forEach((fl, i) => {
    const [a, b] = fl.pts;
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const u = (((T + i * 7.3 + scene * 3.1) * fl.vit) % (l + 6)) - 3;
    const k = borne(u / l);
    const x = mel(a[0], b[0], k);
    const z = mel(a[1], b[1], k);
    if (u < 0 || u > l) return;
    const ry = Math.atan2(b[0] - a[0], b[1] - a[1]);
    out.push({ id: `pa${i}`, role: fl.role, v: fl.v + scene * 7, p: [x, solY(x, z), z], ry, pose: marche(u * 2.6, 0.8), face: F("normal", "plat", alea(i) > 0.5 ? "sourire" : "ferme"), ouv: 0 });
  });
  // clients assis en terrasse (scène 2 et fin de la scène 1)
  if (T > E(d).soleil) {
    TABLES.slice(0, 3).forEach(([x, z], i) => {
      const p: V3 = [x - 0.9, 0, z];
      out.push({ id: `cl${i}`, role: "client", v: 20 + i, p, ry: PI / 2, pose: tete(bras(assis(T, 0.62, i), [-0.9 + 0.2 * Math.sin(T * 1.3 + i), -0.2, -1.2]), 0.3 * Math.sin(T * 0.7 + i), 0), face: F("normal", "doux", "sourire"), ouv: bavarde(T, 0, 99, i) && Math.sin(T * 0.9 + i) > 0.3 ? bavarde(T, 0, 99, i) : 0 });
    });
  }
  return out;
}

// ------------------------------------------------------------------ Scène 1 : la conséquence (l'ado appelle sa mère par son prénom)
function consequence(d: DonneesP, T: number): Act[] {
  const e = E(d);
  const out: Act[] = [];
  // la mère traverse la place lentement vers l'ouest ; elle s'arrête quand il l'appelle, ne le reconnaît pas, puis repart vers la rue
  const tA = e.sinon - 3.2;
  const mc = trajet([[7.5, MERE_ADO[2], tA], [MERE_ADO[0], MERE_ADO[2], e.sinon + 0.1], [MERE_ADO[0], MERE_ADO[2], e.elle1 - 0.1], [-1.2, 5.2, e.elle1 + 1.6], [-1.9, 1.0, e.elle1 + 3.4]], T);
  const kTourne = k01(T, e.sinon + 0.15, e.sinon + 0.55) * (1 - k01(T, e.elle1 - 0.15, e.elle1 + 0.2));
  const ryM = melA(mc.ry, vers(mc.p, ADO), kTourne);
  const bulle = fen(T, e.matin1 - 0.25, e.matin1 + 0.05, e.elle1 + 1.0, e.elle1 + 1.3);
  out.push({
    id: "mere",
    role: "mere",
    v: 0,
    p: mc.p,
    ry: ryM,
    pose: tete(allure(mc, T, 3), 0, kTourne > 0.5 ? -0.05 : 0),
    face: kTourne > 0.3 ? F("normal", "plat", "pince", [0.2, 0]) : F("normal", "doux", "doux", [0, 0.1]),
    ouv: 0,
    bulle,
  });
  // l'ado arrive en courant du pont, l'appelle (bouche ouverte, bras tendu), puis reste planté là, les bras ballants
  const ac = trajet([[9.0, 11.0, e.sinon - 2.0], [ADO[0], ADO[2], e.sinon - 0.05]], T, 2.2);
  const appel = fen(T, e.sinon - 0.1, e.sinon + 0.15, e.matin1 + 0.4, e.matin1 + 0.7);
  let pa = ac.vit > 0 ? course(ac.phase) : debout(T, 5);
  pa = bras(pa, appel > 0 ? mixM(pa.bd, H.tend(0.15), appel) : pa.bd);
  const suit = T > e.elle1 ? vers(ADO, mc.p) : ac.vit > 0 ? ac.ry : vers(ADO, MERE_ADO);
  const fa = T < e.sinon - 0.1 ? F("normal", "haut", "sourire", [0, 0]) : T < e.matin1 + 0.5 ? F("grand", "haut", "o", [0, 0], ["joues"]) : F("grand", "triste", "triste", [0.2, 0], ["joues"]);
  out.push({ id: "ado", role: "ado", v: 0, p: ac.p, ry: ac.vit > 0 ? ac.ry : melA(vers(ADO, MERE_ADO), suit, k01(T, e.elle1, e.elle1 + 0.6)), ech: 0.86, pose: tete(T > e.elle1 ? voute(pa, 0.4) : pa, 0, -0.05), face: fa, ouv: T > e.sinon - 0.05 && T < e.matin1 + 0.3 ? (T < e.sinon + 0.25 ? 2 : bavarde(T, e.sinon, e.matin1 + 0.3, 1)) : 0 });
  return out;
}

// ------------------------------------------------------------------ Scène 2 : les surnoms ; le tapotement sur le cœur
/** Les trois mères aux surnoms, en rang au bas de la rue (et leurs enfants à côté). */
export const MERES: Array<{ id: Role; p: V3; t: "patronne" | "reine" | "soupe" }> = [
  { id: "patronne", p: [-3.4, 0, 6.4], t: "patronne" },
  { id: "reine", p: [-0.4, 0, 6.0], t: "reine" },
  { id: "soupe", p: [2.8, 0, 6.4], t: "soupe" },
];
export const ENFANT_COEUR: V3 = [6.6, 0, 10.4];
export const MERE_COEUR: V3 = [9.6, 0, 7.4];
export function sachaArrive(d: DonneesP, T: number): Chemin {
  const e = E(d);
  return trajet([[0.4, 24.5, e.s2 - 0.3], [0.2, 17.8, e.connais + 1.0]], T, 2.4);
}
function surnoms(d: DonneesP, T: number): Act[] {
  const e = E(d);
  const out: Act[] = [];
  // Sacha (adulte) rentre du pont et traverse la place, en souriant
  const s = sachaArrive(d, T);
  out.push({ id: "sacha", role: "sacha", v: 0, p: s.p, ry: s.vit > 0 ? s.ry : melA(s.ry, PI, k01(T, e.connais + 1.0, e.connais + 1.6)), pose: tete(allure(s, T, 1), 0.15 * Math.sin(T * 0.8), -0.04), face: F("normal", "doux", "sourire", [0.3, 0]), ouv: 0 });
  // les trois mères, chacune appelée par son enfant
  const tN = { patronne: e.patronne, reine: e.reine, soupe: e.soupe };
  MERES.forEach((m, i) => {
    const t0 = tN[m.t];
    const k = k01(T, t0 - 0.05, t0 + 0.3);
    let pose = debout(T, i + 2);
    if (m.t === "patronne") pose = bras(pose, G.hanche(), G.hanche());
    if (m.t === "reine") pose = bras(pose, mixM(pose.bd, G.tete(0.15), fen(T, t0, t0 + 0.25, t0 + 0.8, t0 + 1.1)), undefined);
    if (m.t === "soupe") pose = bras(pose, mixM([-0.9, -0.1, -0.9], H.louche(0.1 * Math.sin(T * 6)), k), [-0.7, -0.2, -1.2]);
    const ryM = melA(0, 0.7, k);
    out.push({ id: m.t, role: m.id, v: i, p: m.p, ry: ryM, pose: tete(pose, 0, -0.08 * k), face: k > 0.3 ? F("joie", "doux", "rire", [0.4, 0.2], ["joues"]) : F("normal", "doux", "sourire"), ouv: 0, tient: m.t === "soupe" ? "louche" : undefined });
    // l'enfant, à côté (devant et à droite pour la caméra), qui l'appelle par son surnom
    const pe: V3 = [m.p[0] + 1.1, 0, m.p[2] + 1.0];
    const appelle = fen(T, t0 - 0.1, t0 + 0.05, t0 + 0.55, t0 + 0.7);
    out.push({ id: `k${i}`, role: "enfant", v: i, p: pe, ry: vers(pe, m.p), ech: 0.62, pose: bras(debout(T, i + 7), mixM([0, 0.06, -0.05], [-2.4, -0.2, -0.4], appelle)), face: F("joie", "haut", appelle > 0.2 ? "o" : "sourire", [0, 0], ["joues"]), ouv: appelle > 0.2 ? bavarde(T, t0 - 0.1, t0 + 0.6, i) : 0 });
  });
  // la terrasse du café : un enfant tapote deux fois sur son cœur, sa mère (de dos, elle essuie une table) se retourne en souriant
  const tTap = [e.deux, e.fois];
  const tap = Math.max(...tTap.map((x) => (T > x - 0.06 && T < x + 0.22 ? Math.sin(PI * borne((T - x + 0.06) / 0.28)) : 0)));
  const surCoeur = k01(T, e.tapote - 0.35, e.tapote) * (1 - k01(T, e.coeur + 0.5, e.coeur + 0.9));
  const pk = bras(debout(T, 9), surCoeur > 0 ? mixM([0, 0.06, -0.05], H.coeur(tap), surCoeur) : undefined);
  out.push({ id: "kc", role: "enfant", v: 4, p: ENFANT_COEUR, ry: vers(ENFANT_COEUR, MERE_COEUR), ech: 0.62, pose: tete(pk, 0, 0.05), face: T > e.fois + 0.3 ? F("joie", "doux", "rire", [0, 0], ["joues"]) : F("normal", "doux", "sourire", [0, 0], ["joues"]), ouv: 0 });
  const kR = k01(T, e.fois + 0.12, e.fois + 0.6);
  const essuie = (1 - kR) * Math.sin(T * 7);
  let pm = bras({ ...debout(T, 4), torse: 0.18 * (1 - kR) }, [-0.75 + 0.12 * essuie, -0.15 + 0.2 * essuie, -0.6], undefined);
  if (kR > 0) pm = bras(pm, mixM(pm.bd, H.tend(0.3), kR), mixM(pm.bg, H.tend(0.35), kR));
  out.push({ id: "mc", role: "mere", v: 3, p: MERE_COEUR, ry: melA(PI - 0.3, vers(MERE_COEUR, ENFANT_COEUR), kR), pose: pm, face: kR > 0.4 ? F("joie", "doux", "sourire", [0, 0], ["joues"]) : F("bas", "plat", "ferme", [0, 0.6]), ouv: 0 });
  return out;
}

// ------------------------------------------------------------------ Scène 3 : la bibliothèque
export const SACHA_ADO: V3 = [0.2, 0, 0.35];
export function biblioChemin(d: DonneesP, T: number): Chemin {
  const e = E(d);
  return trajet([[5.6, -1.2, e.unSoir - 0.5], [1.5, 0.0, e.unSoir + 1.6]], T, 2.2);
}
function bibliotheque(d: DonneesP, T: number): Act[] {
  const e = E(d);
  const out: Act[] = [];
  // Sacha adolescent (même tenue, plus petit), assis à la table de lecture, un livre ouvert ; il lève la tête vers elle
  const ecoute = k01(T, e.murmure - 0.3, e.murmure + 0.3);
  const ps = bras(assis(T, 0.62, 1), [-0.95, -0.25, -0.95], [-0.95, -0.25, -0.95]);
  out.push({ id: "sacha", role: "sacha", v: 0, p: SACHA_ADO, ry: PI, ech: 0.86, pose: tete(ps, -0.55 * ecoute + 0.25 * k01(T, e.femme, e.femme + 0.6) * (1 - k01(T, e.si, e.si + 0.5)), mel(0.35, -0.05, ecoute)), face: T < e.murmure ? F("bas", "plat", "ferme", [0, 0.7]) : T < e.si ? F("grand", "haut", "o", [-0.5, -0.1]) : F("grand", "inquiet", "ferme", [-0.6, -0.1]), ouv: 0, tient: "livre" });
  // la bibliothécaire : arrive des rayonnages, se penche et lui murmure à l'oreille ; puis un doigt sur la bouche
  const b0 = biblioChemin(d, T);
  const b = { ...b0, p: [b0.p[0], 0, b0.p[2]] as V3 };
  const parle = T > e.murmure - 0.1 && T < e.revient + 0.4;
  let pb = allure(b, T, 4);
  if (b.vit < 0.05) pb = { ...pb, torse: 0.28 * k01(T, e.murmure - 0.6, e.murmure - 0.1) };
  if (parle) pb = bras(pb, T > e.revient - 0.2 ? H.chut() : H.murmure(), undefined);
  out.push({ id: "biblio", role: "biblio", v: 0, p: b.p, ry: b.vit > 0 ? b.ry : vers(b.p, SACHA_ADO), pose: tete(pb, 0, 0.15), face: F("plisse", "doux", parle ? "o" : "doux", [0, 0.2], ["rides"]), ouv: parle && T < e.revient + 0.2 ? bavarde(T, e.murmure - 0.1, e.revient + 0.2, 2) * (Math.sin(T * 3) > -0.6 ? 1 : 0) : 0 });
  return out;
}

// ------------------------------------------------------------------ Scène 4 : la maison
export const ROSE_CUISINE: V3 = [-1.0, 0, -0.6];
export const ROSE_COMMODE: V3 = [2.6, 0, -3.25];
export function estSoir4(d: DonneesP, T: number) {
  return T >= E(d).soir4 - 0.2;
}
function maison(d: DonneesP, T: number): Act[] {
  const e = E(d);
  const out: Act[] = [];
  if (!estSoir4(d, T)) {
    // le matin : elle tient une tasse, perdue au milieu des post-it ; il entre, elle le reconnaît et pose la main sur sa joue
    const s0 = trajet([[4.6, 1.4, e.matin4 - 0.9], [0.55, -0.1, e.matin4 + 0.7]], T, 2.4);
    const s = { ...s0, p: [s0.p[0], 0, s0.p[2]] as V3 };
    const reconnait = k01(T, e.reconnait - 0.15, e.reconnait + 0.25);
    const joue = k01(T, e.reconnait + 0.1, e.reconnait + 0.6);
    const perdue = T < e.matin4 - 0.2;
    let pr = debout(T, 5);
    pr = bras(pr, joue > 0 ? mixM([-0.7, -0.3, -1.3], H.joue(0.05), joue) : [-0.7, -0.3, -1.3], [-0.6, -0.25, -1.25]);
    const ryR = perdue ? 0.5 * Math.sin(T * 0.9) : melA(0.4, vers(ROSE_CUISINE, s.p), k01(T, e.matin4, e.matin4 + 0.6));
    out.push({ id: "rose", role: "rose", v: 0, p: ROSE_CUISINE, ry: ryR, pose: tete(pr, perdue ? 0.4 * Math.sin(T * 1.3) : 0, perdue ? 0.1 : -0.04), face: reconnait > 0.4 ? F("joie", "doux", "sourire", [0, 0], ["rides", "joues"]) : F("normal", "inquiet", "pince", [0.6 * Math.sin(T * 1.3), 0.1], ["rides"]), ouv: 0, tient: joue > 0.2 ? undefined : "tasse" });
    if (T > e.matin4 - 1.0) out.push({ id: "sacha", role: "sacha", v: 0, p: s.p, ry: s.vit > 0 ? s.ry : vers(s.p, ROSE_CUISINE), pose: tete(allure(s, T, 1), 0, joue > 0 ? 0.08 : 0), face: joue > 0.3 ? F("joie", "doux", "sourire", [0, 0.1]) : F("normal", "doux", "sourire"), ouv: 0 });
    return out;
  }
  // le soir : elle ouvre les tiroirs un par un, vide les papiers, cherche son prénom
  const tir = Math.sin(T * 5.2);
  const pr = bras({ ...debout(T, 5), torse: 0.22, tete: [0, 0.3, 0] }, H.tiroir(0.5 + 0.5 * tir), H.tiroir(0.5 - 0.5 * Math.sin(T * 4.4)));
  out.push({ id: "rose", role: "rose", v: 0, p: ROSE_COMMODE, ry: PI, pose: pr, face: F("grand", "inquiet", "pince", [0, 0.4], ["rides"]), ouv: 0 });
  return out;
}
/** Tiroirs de la commode : ouverture (0..1) des 4 tiroirs ; papiers qui volent. */
export function tiroirs(d: DonneesP, T: number): number[] {
  const e = E(d);
  if (!estSoir4(d, T)) return [0, 0.15, 0, 0];
  const t0 = e.soir4 - 0.3;
  return [0, 1, 2, 3].map((i) => k01(T, t0 + i * 0.45, t0 + i * 0.45 + 0.25));
}
export type Papier = { p: V3; r: V3; c: string };
export function papiers(d: DonneesP, T: number): Papier[] {
  const e = E(d);
  if (!estSoir4(d, T)) return [];
  const out: Papier[] = [];
  const t0 = e.soir4 - 0.1;
  for (let i = 0; i < 16; i++) {
    const ti = t0 + i * 0.16;
    const u = T - ti;
    if (u < 0) continue;
    const a = alea(i * 3.3) * PI - PI / 2;
    const v0 = 1.6 + alea(i * 5.1) * 1.2;
    const vx = Math.sin(a) * 1.2;
    const vz = 1.0 + alea(i) * 0.8;
    const yv = 1.1 + v0 * u - 4.9 * u * u;
    const y = Math.max(0.03, yv);
    const uu = yv > 0.03 ? u : (v0 + Math.sqrt(v0 * v0 + 4 * 4.9 * 1.07)) / (2 * 4.9);
    out.push({ p: [ROSE_COMMODE[0] + vx * uu, y, -4.0 + vz * uu], r: [yv > 0.03 ? u * 5 + i : -PI / 2, u * 3 * (yv > 0.03 ? 1 : 0) + i, 0], c: i % 3 === 0 ? "#F7E05A" : "#F2EEE4" });
  }
  return out;
}

// ------------------------------------------------------------------ Scènes 5-8 : la nuit, le pont
export function sachaNuit(d: DonneesP, T: number): Chemin {
  const e = E(d);
  // sur le perron (porte ouverte), puis il court jusqu'au pont et s'approche d'elle
  const x0 = PERRON.x;
  return trajet([[x0, 4.0, e.retrouve - 0.25], [x0 + 1.5, 6.5, e.retrouve + 0.35], [-0.9, 13.6, e.retrouve + 1.9], [-0.5, 17.6, e.chemise + 0.9], [PONT_SACHA[0], PONT_SACHA[2], e.qui2 + 0.4]], T, 2.0);
}
/** Transformation âgée → jeune (0..1) : fondu lumineux doux, au même endroit, même pose. */
export const jeuneK = (d: DonneesP, T: number) => k01(T, E(d).vingt - 0.45, E(d).vingt + 0.25);
function nuitPont(d: DonneesP, T: number): Act[] {
  const e = E(d);
  const out: Act[] = [];
  // ---- Sacha
  const s = sachaNuit(d, T);
  let ps = allure(s, T, 1);
  const surPerron = T < e.retrouve - 0.25;
  if (surPerron) ps = tete(ps, 0.6 * Math.sin((T - e.s5) * 1.8), 0);
  let fs: Face = surPerron ? F("grand", "inquiet", "o", [0.5 * Math.sin((T - e.s5) * 1.8), 0]) : F("normal", "inquiet", "pince", [0, 0]);
  let ry = s.vit > 0 ? s.ry : vers(s.p, PONT_ROSE);
  let ouv = 0;
  if (T > e.s6 - 0.3) {
    // il brise la règle : il lui tend la main et dit son prénom
    const kT = k01(T, e.dis - 0.2, e.rose - 0.05);
    ps = bras(debout(T, 1), mixM([0, 0.06, -0.05], H.tend(0.2), kT), undefined);
    fs = T < e.rose - 0.15 ? F("normal", "triste", "pince", [0, 0]) : T < e.redresse ? F("normal", "triste", "o", [0, 0], ["larme"]) : F("grand", "inquiet", "ferme", [0, -0.05], ["larme"]);
    ouv = T > e.rose - 0.03 && T < e.finRose + 0.05 ? 2 : 0;
  }
  if (T > e.s7 - 0.3) {
    ps = bras(debout(T, 1), undefined, undefined);
    fs = T < e.confie ? F("grand", "haut", "o", [0, -0.05]) : F("normal", "inquiet", "ferme", [0, 0]);
  }
  if (T > e.s8 - 0.25) fs = T < e.personne8 ? F("normal", "triste", "triste", [0, 0], ["larmes"]) : F("bas", "triste", "doux", [0.1, 0.2], ["larme"]);
  out.push({ id: "sacha", role: "sacha", v: 0, p: s.p, ry, pose: ps, face: fs, ouv });
  // ---- Rose, sur le pont : voûtée, perdue, mains qui tremblent ; puis le prénom ; puis elle a vingt-cinq ans
  const kJ = jeuneK(d, T);
  const redresse = k01(T, e.redresse - 0.1, e.redresse + 0.55);
  const ecoute = k01(T, e.rose + 0.15, e.rose + 0.6);
  let pr = debout(T, 5);
  pr = bras(pr, H.tremble(T, 0), H.tremble(T, 1.3));
  pr = voute(pr, 1 - redresse);
  let ryR = melA(-PI / 2 + 0.25 * Math.sin(T * 0.6), vers(PONT_ROSE, PONT_SACHA), ecoute);
  let fr: Face = F("grand", "inquiet", "pince", [0.5 * Math.sin(T * 0.8), 0.2], ["rides", "cernes"]);
  let ouvR = bavarde(T, e.qui1 - 0.05, e.qui1 + 0.55, 3) || bavarde(T, e.qui2 - 0.05, e.finQui, 4);
  if (T > e.rose + 0.1) {
    fr = T < e.redresse ? F("grand", "haut", "o", [0, 0], ["rides"]) : T < e.regarde - 0.1 ? F("grand", "haut", "ferme", [0, 0], ["rides"]) : F("normal", "doux", "doux", [0, 0], ["rides"]);
    ouvR = 0;
    pr = bras(pr, mixM(H.tremble(T, 0), [0, 0.06, -0.05], redresse), mixM(H.tremble(T, 1.3), [0, 0.06, -0.05], redresse));
    if (T > e.regarde - 0.1) pr = tete(pr, 0, -0.06, 0.14);
  }
  const brille = fen(T, e.yeux - 0.1, e.brillent, e.regarde + 0.4, e.regarde + 1.0);
  const lueur = fen(T, e.vingt - 0.7, e.vingt - 0.15, e.vingt + 0.25, e.vingt + 0.9);
  if (T > e.s7 - 0.3) {
    pr = debout(T, 5);
    ryR = vers(PONT_ROSE, PONT_SACHA);
    const kC = k01(T, e.confie - 0.3, e.confie + 0.1);
    pr = bras({ ...pr, torse: 0.14 * kC }, mixM([0, 0.06, -0.05], H.murmure(), kC), undefined);
    pr = tete(pr, 0, 0.05, -0.1 * kC);
    fr = kJ > 0.5 ? (kC > 0.3 ? F("normal", "doux", "sourire", [0, 0], ["cils"]) : F("joie", "doux", "sourire", [0, 0], ["cils"])) : F("normal", "doux", "doux", [0, 0], ["rides"]);
  }
  if (T > e.s8 - 0.25) {
    pr = debout(T, 5);
    fr = F("normal", "doux", "sourire", [0, 0.1], ["cils"]);
  }
  out.push({ id: "rose", role: kJ >= 0.5 ? "roseJeune" : "rose", v: 0, p: PONT_ROSE, ry: ryR, pose: pr, face: fr, ouv: kJ >= 0.5 && T > e.confie - 0.05 && T < e.demain + 0.1 ? bavarde(T, e.confie - 0.05, e.demain, 2) : ouvR, nuit: true, brille, lueur });
  return out;
}

// ------------------------------------------------------------------ Scène 7 : le souvenir (devant la porte de la maison)
export const COUFFIN: V3 = [PERRON.x - 0.2, PERRON.h * 3 + 0.02, PERRON.z - 3 * PERRON.p + 0.42];
/** Le couffin : posé devant la porte, puis le bébé dans les bras de Rose jeune. */
export function couffinPose(d: DonneesP, T: number): { p: V3; ry: number } | null {
  const e = E(d);
  const tPose = e.deposer + 0.3;
  if (T < tPose) return null;
  return { p: COUFFIN, ry: 0 };
}
export function fille(d: DonneesP, T: number): Chemin {
  const e = E(d);
  const tPose = e.deposer + 0.3;
  return trajet([[-17.5, 8.0, e.fbDebut - 0.2], [PERRON.x - 0.6, 5.6, tPose - 0.9], [PERRON.x - 0.4, 4.3, tPose - 0.25], [PERRON.x - 0.4, 4.3, tPose + 0.3], [PERRON.x - 2.4, 6.6, tPose + 0.8], [-19, 9.5, tPose + 2.6]], T, 2.2);
}
function souvenir(d: DonneesP, T: number): Act[] {
  const e = E(d);
  const out: Act[] = [];
  const tPose = e.deposer + 0.3;
  const fi = fille(d, T);
  if (fi.p[0] > -18.5) {
    const kP = fen(T, tPose - 0.35, tPose - 0.1, tPose + 0.15, tPose + 0.35);
    let pf = allure(fi, T, 6);
    if (T < tPose) pf = bras(pf, H.berce(), H.berce());
    if (kP > 0) pf = mixP2(pf, { ...debout(T, 6), y: -0.45, torse: 0.5, jg: [-0.8, 0.05, 1.4], jd: [-0.2, 0.05, 0.9], bd: H.pose(), bg: H.pose() }, kP);
    out.push({ id: "fille", role: "fille", v: 0, p: fi.p, ry: fi.vit > 0 ? fi.ry : PI, ech: 0.9, pose: pf, face: F("bas", "triste", "triste", [0, 0.4], ["larme"]), ouv: 0, tient: T < tPose ? "couffin" : undefined });
  }
  // Rose jeune ouvre la porte, s'accroupit, prend le bébé et sourit
  const tO = e.porte + 0.2;
  if (T > tO) {
    const kS = k01(T, tO + 0.1, e.eleve + 0.2);
    const kA = fen(T, e.eleve - 0.2, e.eleve + 0.15, e.eleve + 0.45, e.eleve + 0.85);
    const zR = mel(PERRON.z - 3 * PERRON.p - 0.2, PERRON.z - 3 * PERRON.p + 0.05, kS);
    const p: V3 = [PERRON.x + 0.35, PERRON.h * 3, zR];
    let pr = debout(T, 5);
    if (kA > 0) pr = mixP2(pr, { ...debout(T, 5), y: -0.5, torse: 0.55, jg: [-0.9, 0.05, 1.5], jd: [-0.3, 0.05, 1.0], bd: H.pose(0.1), bg: H.pose(0.1), tete: [0, 0.3, 0] }, kA);
    const tient = T > e.eleve + 0.45;
    if (tient) pr = bras(pr, H.berce(), H.berce(0.05));
    out.push({ id: "roseJ", role: "roseJeune", v: 0, p, ry: tient ? 0.35 : 0, pose: tete(pr, tient ? -0.25 : 0, tient ? 0.25 : 0.1), face: tient ? F("joie", "doux", "sourire", [0, 0.6], ["cils", "joues"]) : F("grand", "haut", "o", [0, 0.6], ["cils"]), ouv: 0, tient: tient ? "bebe" : undefined });
  }
  return out;
}
const mixP2 = (a: Pose, b: Pose, k: number): Pose => {
  const m = (x: Mb, y: Mb) => mixM(x, y, k);
  return { y: mel(a.y ?? 0, b.y ?? 0, k), torse: mel(a.torse ?? 0, b.torse ?? 0, k), roulis: mel(a.roulis ?? 0, b.roulis ?? 0, k), tete: [mel(a.tete?.[0] ?? 0, b.tete?.[0] ?? 0, k), mel(a.tete?.[1] ?? 0, b.tete?.[1] ?? 0, k), 0], bg: m(a.bg, b.bg), bd: m(a.bd, b.bd), jg: m(a.jg, b.jg), jd: m(a.jd, b.jd) };
};

// ------------------------------------------------------------------ Scène 9 : chaque soir, sur le perron
/** Assis sur la marche du haut du perron : Rose (à l'est), Sacha (à l'ouest). */
export const PERRON_ROSE: V3 = [PERRON.x + 0.55, PERRON.h * 2, PERRON.z - 2 * PERRON.p - 0.15];
export const PERRON_SACHA: V3 = [PERRON.x - 0.6, PERRON.h * 2, PERRON.z - 2 * PERRON.p - 0.15];
function perron(d: DonneesP, T: number): Act[] {
  const e = E(d);
  const out: Act[] = [];
  const main = k01(T, e.choisi - 1.0, e.choisi - 0.5);
  const leve = k01(T, e.choisi - 0.4, e.choisi + 0.4);
  const tourne = k01(T, e.rose9 + 0.2, e.rose9 + 0.6) * (1 - leve);
  let pr = surMarche(T, PERRON.h, 5);
  pr = bras(pr, undefined, mixM(pr.bg, H.main(), main));
  out.push({ id: "rose", role: "rose", v: 0, p: PERRON_ROSE, ry: 0, pose: tete(pr, -0.45 * tourne, mel(0.05, -0.3, leve)), face: tourne > 0.4 ? F("normal", "doux", "sourire", [-0.5, 0], ["rides"]) : leve > 0.3 ? F("joie", "doux", "sourire", [0, -0.6], ["rides"]) : F("normal", "doux", "doux", [0, -0.2], ["rides"]), ouv: 0, nuit: true });
  let ps = surMarche(T, PERRON.h, 1);
  ps = bras(ps, mixM(ps.bd, H.main(), main), undefined);
  out.push({ id: "sacha", role: "sacha", v: 0, p: PERRON_SACHA, ry: 0, pose: tete(ps, mel(0.4, 0, leve), mel(0.05, -0.3, leve)), face: leve > 0.3 ? F("joie", "doux", "sourire", [0, -0.6]) : F("normal", "doux", "doux", [0.5, 0]), ouv: bavarde(T, e.rose9 - 0.03, e.rose9 + 0.45, 1) });
  return out;
}

/** Repli du lacet d'un acteur pour les plans : sa tête (monde). */
export { lisse, borne, mel, PI, LANTERNES, PORTE };

// ------------------------------------------------------------------ Scène 3 : les ombres sur le mur de la bibliothèque
/** Ombre de la mère (opacité), ombre de la jeune femme qui sort de derrière elle (opacité, décalage latéral en u). */
export function ombres(d: DonneesP, T: number): { mere: number; jeune: number; dx: number } {
  const e = E(d);
  const mere = k01(T, e.prenom3 - 0.25, e.prenom3 + 0.35);
  const kj = k01(T, e.femme - 0.2, e.avant + 0.5);
  return { mere, jeune: kj, dx: 1.25 * kj };
}

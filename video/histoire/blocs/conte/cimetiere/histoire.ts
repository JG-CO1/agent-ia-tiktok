/**
 * « Dans ce cimetière, les morts peuvent refuser leur enterrement » (cimetiere) — l'histoire, image par image. Fichier PUR (aucun DOM, aucun tsx :
 * chargé par node pour les sons). TOUT est calé sur les mots de la voix : `t(d, s, k)` = début RÉEL (piste audio) du mot k de la scène s,
 * `cut(d, s, k)` = instant de la coupe du plan qui démarre sur ce mot (minutage − 0,06 s). Aucun temps absolu écrit en dur (le minutage est provisoire).
 *
 * Périodes : « jour » (S1–S3, fin d'après-midi gris-doré), « soir » (S4, montage : le jour baisse à chaque coupe), « nuit » (S4 « La nuit » → S7 :
 * lune, brume basse, lampe torche, lanternes, vitrail allumé), « aube » (S8 : rose et or, la brume se lève).
 * Mécanique du refus : la cloche de la tombe se balance et sonne (onde dorée), puis la TERRE remonte d'un coup dans la fosse (le fond monte, des blocs
 * de terre volent du tas vers la fosse : un pelletage à l'envers), et, à l'enterrement, la terre recrache les fleurs.
 * Le cercueil reste FERMÉ ; aucun corps, aucun squelette. À l'aube, il s'enfonce doucement dans la terre qui se referme sur lui.
 */
import type { Minutage, RecitBlocs } from "../../decoupage";
import type { DonneesConte } from "../lib";
import { F, type Face } from "../projection/toile";
import { ECH, ASSEMBLEE, BANC_VEUVE, ARROSEUR, CHEVALET, FOSSE, PETITE, TRETEAUX, TOMBE, arceauDe, H_CLOCHE, tasDe, type Fosse, type V3 } from "./monde";
import { PI, agenouille, alea, appuiPelle, arrose, borne, casquetteOtee, cordes, creuse, debout, explique, fen, k01, lanterne, lisse, marche, mel, mixP, protege, pt, squelette, sursaut, torche, veuve, voute, type Pose } from "./poses";

export type DonneesC = DonneesConte & {
  /** retard de la piste audio sur le minutage (s) */
  dec: number;
  /** [début réel, fin réelle] de chaque mot, par scène */
  mw: Array<Array<[number, number]>>;
};
export const C_ = (c: { data: unknown }) => c.data as DonneesC;
export function completer(base: DonneesConte, r: RecitBlocs, m: Minutage): DonneesC {
  const dec = -((r as unknown as { decalage_mots?: number }).decalage_mots ?? 0);
  const mw: DonneesC["mw"] = m.scenes.map(() => []);
  for (const w of m.mots) (mw[w.scene] ??= []).push([w.debut + dec, w.fin + dec]);
  return { ...base, dec, mw };
}
/** Début réel du mot k de la scène s. */
export const t = (d: DonneesC, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[0] ?? 0;
export const f = (d: DonneesC, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[1] ?? 0;
/** Instant de la coupe d'un plan qui démarre sur le mot [s, k]. */
export const cut = (d: DonneesC, s: number, k: number) => t(d, s, k) - d.dec - 0.06;

// ================================================================== Instants clés (tous des mots)
export function ev(d: DonneesC) {
  return {
    s1: t(d, 0, 0),
    morts1: t(d, 0, 4),
    enterrement1: t(d, 0, 8),
    quand1: t(d, 0, 9),
    cloche1: t(d, 0, 13),
    terre1: t(d, 0, 20),
    seule1: t(d, 0, 24),
    s2: t(d, 1, 0),
    fossoyeur2: t(d, 1, 9),
    dit2: t(d, 1, 10),
    mort2: t(d, 1, 12),
    dire2: f(d, 1, 21),
    alors2: t(d, 1, 22),
    attend2: t(d, 1, 24),
    parfois2: t(d, 1, 25),
    an2: t(d, 1, 30),
    s3: t(d, 2, 0),
    mere3: t(d, 2, 4),
    cercueil3: t(d, 2, 6),
    descendu3: f(d, 2, 8),
    cloche3: t(d, 2, 10),
    terre3: t(d, 2, 15),
    coup3: t(d, 2, 19),
    recracher: t(d, 2, 21),
    s4: t(d, 3, 0),
    creuse4: t(d, 3, 5),
    terre4: t(d, 3, 8),
    referme4: t(d, 3, 10),
    nuit: t(d, 3, 13),
    deuxieme: t(d, 3, 17),
    pas4: t(d, 3, 19),
    une4: t(d, 3, 24),
    fond: t(d, 3, 28),
    mur: t(d, 3, 31),
    jamais4: t(d, 3, 37),
    s5: t(d, 4, 0),
    lampe: t(d, 4, 5),
    derriere: t(d, 4, 6),
    avait5: t(d, 4, 11),
    minuscule: t(d, 4, 14),
    sa5: t(d, 4, 17),
    comme: t(d, 4, 28),
    repondaient: t(d, 4, 32),
    s6: t(d, 5, 0),
    date6: t(d, 5, 5),
    douze: t(d, 5, 7),
    naissance: t(d, 5, 13),
    fossoyeur6: t(d, 5, 15),
    baisse: t(d, 5, 17),
    ce6: t(d, 5, 20),
    deux6: t(d, 5, 26),
    un6: t(d, 5, 28),
    respire: t(d, 5, 31),
    finParole6: f(d, 5, 31),
    s7: t(d, 6, 0),
    alors7: t(d, 6, 6),
    tombes7: t(d, 6, 10),
    jai: t(d, 6, 17),
    finFrere: f(d, 6, 19),
    les7: t(d, 6, 20),
    tues: t(d, 6, 25),
    s8: t(d, 7, 0),
    terre8: t(d, 7, 1),
    mere8: t(d, 7, 7),
    elle8: t(d, 7, 8),
    refuse8: t(d, 7, 11),
    elle8b: t(d, 7, 14),
    partir: t(d, 7, 18),
    nous: t(d, 7, 20),
    et8: t(d, 7, 22),
    fin: d.fin,
  };
}
export type Ev = ReturnType<typeof ev>;
const memoEv = new WeakMap<DonneesC, Ev>();
export const E = (d: DonneesC): Ev => {
  let e = memoEv.get(d);
  if (!e) {
    e = ev(d);
    memoEv.set(d, e);
  }
  return e;
};

// ================================================================== Périodes et lumière du jour
export type Periode = "jour" | "soir" | "nuit" | "aube";
export function periode(d: DonneesC, T: number): Periode {
  if (T >= cut(d, 7, 0)) return "aube";
  if (T >= cut(d, 3, 12)) return "nuit";
  if (T >= cut(d, 3, 0)) return "soir";
  return "jour";
}
/** Le jour qui baisse dans le montage de S4 (0 = après-midi, 1 = nuit) : un palier par coupe. */
export function soir(d: DonneesC, T: number): number {
  const p = periode(d, T);
  if (p === "jour") return 0;
  if (p === "nuit") return 1;
  if (p === "aube") return 0;
  if (T < cut(d, 3, 3)) return 0.3;
  if (T < cut(d, 3, 6)) return 0.55;
  if (T < cut(d, 3, 9)) return 0.75;
  return 0.9;
}
/** L'aube qui monte (0 → 1 pendant S8) : la brume se lève. */
export const aube = (d: DonneesC, T: number) => (periode(d, T) === "aube" ? k01(T, cut(d, 7, 0), d.fin) : 0);

// ================================================================== Les cloches
export type Sonnerie = { id: string; t0: number; t1: number; P: number; A: number; ph: number; aigu?: boolean };
/** Toutes les sonneries de l'histoire (instants calés sur les mots). Frappes à t0 + ph·P + k·P, tant que < t1. */
export function sonneries(d: DonneesC): Sonnerie[] {
  const e = E(d);
  return [
    { id: "p0", t0: e.morts1, t1: e.enterrement1 + 1.0, P: 0.62, A: 0.55, ph: 0 },
    { id: "p1", t0: e.cloche1 - 0.05, t1: e.terre1 + 1.0, P: 0.62, A: 0.55, ph: 0 },
    { id: "veuve", t0: cut(d, 1, 22) - 0.4, t1: cut(d, 2, 0), P: 1.05, A: 0.25, ph: 0 },
    { id: "m", t0: e.cloche3 - 0.05, t1: e.recracher + 0.7, P: 0.6, A: 0.6, ph: 0 },
    { id: "m", t0: cut(d, 3, 6) + 0.06, t1: e.terre4 + 0.8, P: 0.6, A: 0.55, ph: 0 },
    { id: "m", t0: cut(d, 3, 9) + 0.04, t1: e.referme4 + 0.8, P: 0.6, A: 0.55, ph: 0 },
    { id: "petite", t0: e.deuxieme - 0.12, t1: e.tues, P: 1.0, A: 0.55, ph: 0, aigu: true },
    { id: "m", t0: e.sa5 - 0.1, t1: e.tues, P: 1.0, A: 0.5, ph: 0.5 },
  ];
}
const memoS = new WeakMap<DonneesC, Sonnerie[]>();
export const SON = (d: DonneesC): Sonnerie[] => {
  let s = memoS.get(d);
  if (!s) {
    s = sonneries(d);
    memoS.set(d, s);
  }
  return s;
};
/** Instants de frappe d'une sonnerie. */
export function frappes(s: Sonnerie): number[] {
  const out: number[] = [];
  for (let u = s.t0 + s.ph * s.P; u < s.t1 - 1e-3; u += s.P) out.push(u);
  return out;
}
/** Angle de balancement d'une cloche (rad) et dernière frappe (pour l'onde dorée). */
export function cloche(d: DonneesC, T: number, id: string): { a: number; frappe: number | null; vive: number } {
  let a = 0;
  let frappe: number | null = null;
  let vive = 0;
  for (const s of SON(d)) {
    if (s.id !== id || T < s.t0 - 0.05 || T > s.t1 + 0.6) continue;
    const env = k01(T, s.t0, s.t0 + 0.22) * Math.exp(-Math.max(0, T - s.t1) / 0.13);
    a += s.A * env * Math.cos((PI * (T - (s.t0 + s.ph * s.P))) / s.P);
    for (const u of frappes(s)) if (u <= T && (frappe === null || u > frappe)) frappe = u;
    if (T < s.t1) vive = Math.max(vive, env);
  }
  return { a, frappe, vive };
}

// ================================================================== Les fosses
export type Bloc = { p: V3; s: number; r: number };
export type EtatFosse = { fill: number; tas: number; blocs: Bloc[]; bouffee: number };
/** Fermeture d'une fosse : le fond remonte (0 → 1) en `dur` s après tc ; blocs du tas vers la fosse autour de tc. */
function fermeture(f: Fosse, T: number, tc: number, violent: boolean, graine: number): EtatFosse {
  const dur = violent ? 0.42 : 0.55;
  const fill = k01(T, tc - 0.05, tc + dur);
  const blocs: Bloc[] = [];
  const n = violent ? 34 : 22;
  const tas = tasDe(f);
  for (let i = 0; i < n; i++) {
    const ti = tc - 0.32 + 0.62 * alea(graine + i * 3);
    const vol = 0.42;
    const u = (T - ti) / vol;
    if (u < 0 || u > 1) continue;
    const a: V3 = [tas[0] + (alea(graine + i * 5) - 0.5) * 1.2, 0.35 + alea(graine + i * 7) * 0.5, tas[2] + (alea(graine + i * 11) - 0.5) * 2.0];
    const b: V3 = [f.x + (alea(graine + i * 13) - 0.5) * f.l * 0.8, -0.4, f.z + (alea(graine + i * 17) - 0.5) * f.L * 0.8];
    const h = (violent ? 2.0 : 1.2) * (0.7 + 0.6 * alea(graine + i * 19));
    blocs.push({ p: [mel(a[0], b[0], u), mel(a[1], b[1], u) + 4 * h * u * (1 - u), mel(a[2], b[2], u)], s: 0.22 + 0.24 * alea(graine + i * 23), r: u * 6 + i });
  }
  const bouffee = fen(T, tc + dur * 0.6, tc + dur + 0.1, tc + dur + 0.3, tc + dur + 1.3);
  return { fill, tas: 1 - 0.85 * fill, blocs, bouffee };
}
/** Creuser : le fond descend de `a` à `b` ; une pelletée (3 blocs) vole de la fosse vers le tas à chaque cycle d'une seconde. */
function creusage(f: Fosse, T: number, t0: number, t1: number, a: number, b: number, graine: number): EtatFosse {
  const k = borne((T - t0) / Math.max(0.1, t1 - t0));
  const fill = mel(a, b, k);
  const blocs: Bloc[] = [];
  const tas = tasDe(f);
  const P = 0.9;
  for (let c = 0; c < 8; c++) {
    const tl = t0 + (c + 0.68) * P;
    for (let i = 0; i < 3; i++) {
      const u = (T - tl - i * 0.04) / 0.5;
      if (u < 0 || u > 1) continue;
      const g = graine + c * 31 + i * 7;
      const src: V3 = [f.x - 0.2, 0.3, f.z + f.L * 0.35];
      const dst: V3 = [tas[0] + (alea(g) - 0.5) * 0.8, 0.5, tas[2] + (alea(g + 1) - 0.5) * 1.4];
      blocs.push({ p: [mel(src[0], dst[0], u), mel(src[1], dst[1], u) + 3.2 * u * (1 - u), mel(src[2], dst[2], u)], s: 0.16 + 0.1 * alea(g + 2), r: u * 5 + i });
    }
  }
  return { fill, tas: 1 - 0.85 * fill, blocs, bouffee: 0 };
}
const OUVERTE = (): EtatFosse => ({ fill: 0, tas: 1, blocs: [], bouffee: 0 });
const FERMEE = (): EtatFosse => ({ fill: 1, tas: 0.15, blocs: [], bouffee: 0 });
export function fosse(d: DonneesC, T: number, id: string): EtatFosse {
  const e = E(d);
  const fo = FOSSE(id);
  if (id === "p0") return T < e.enterrement1 - 0.4 ? OUVERTE() : fermeture(fo, T, e.enterrement1, false, 100);
  if (id === "p1") return T < e.terre1 - 0.4 ? OUVERTE() : fermeture(fo, T, e.terre1, false, 200);
  // la tombe de la mère
  if (T < e.terre3 - 0.4) return OUVERTE();
  if (T < cut(d, 3, 0)) return fermeture(fo, T, e.terre3, true, 300);
  if (T < cut(d, 3, 3)) return creusage(fo, T, cut(d, 3, 0), cut(d, 3, 3), 0.95, 0.5, 400);
  if (T < cut(d, 3, 6)) return creusage(fo, T, cut(d, 3, 3), cut(d, 3, 6), 0.5, 0.0, 500);
  if (T < cut(d, 3, 9)) return T < e.terre4 - 0.4 ? OUVERTE() : fermeture(fo, T, e.terre4, false, 600);
  if (T < cut(d, 3, 12)) return T < e.referme4 - 0.4 ? OUVERTE() : fermeture(fo, T, e.referme4, false, 700);
  return FERMEE();
}

// ================================================================== Le cercueil, la photo, les fleurs
export type Cercueil = { p: V3; ry: number; sangles: boolean; couronne: boolean; photo: boolean; ondule: number } | null;
export function cercueil(d: DonneesC, T: number): Cercueil {
  const e = E(d);
  const m = FOSSE("m");
  const H = 0.31; // demi-hauteur
  const fond = -m.D + H;
  if (T < cut(d, 2, 0)) return null;
  if (T < e.terre3) {
    // sur les sangles au-dessus de la fosse, puis la descente
    const y = mel(0.62, fond, lisse(borne((T - e.cercueil3 + 0.1) / Math.max(0.4, e.descendu3 - e.cercueil3 + 0.1))));
    return { p: [m.x, y, m.z], ry: 0, sangles: true, couronne: true, photo: false, ondule: 0 };
  }
  if (T < cut(d, 3, 0)) {
    // la terre le repousse jusqu'à la surface : il reste posé sur le monticule
    const k = k01(T, e.terre3 - 0.05, e.terre3 + 0.42);
    return { p: [m.x, mel(fond, 0.25 + H, k) + 0.08 * sursaut(T, e.terre3 + 0.42, 16, 0.12), m.z], ry: 0.04 * k, sangles: false, couronne: true, photo: false, ondule: 0 };
  }
  const tre: V3 = [TRETEAUX[0], 0.72 + H, TRETEAUX[2]];
  if (T < cut(d, 7, 0)) return { p: tre, ry: 0, sangles: false, couronne: true, photo: true, ondule: 0 };
  // aube : il glisse doucement au-dessus de sa tombe, puis s'enfonce dans la terre qui se referme sur lui
  const g = k01(T, cut(d, 7, 0) + 0.2, e.terre8 + 0.9);
  const s = k01(T, e.terre8 + 0.7, e.mere8 + 0.3);
  if (s >= 1) return null;
  const p: V3 = [mel(tre[0], m.x, g), mel(tre[1], 0.25 + H + 0.1, g) - s * (m.D + 0.9), m.z];
  return { p, ry: 0, sangles: false, couronne: true, photo: false, ondule: fen(T, e.terre8 + 0.6, e.terre8 + 1.0, e.mere8, e.mere8 + 0.8) };
}
/** La photo de la mère : sur le chevalet (S3, S8), contre le cercueil sur les tréteaux (S4–S7). */
export function photo(d: DonneesC, T: number): { p: V3; ry: number; rx: number } | null {
  if (T < cut(d, 2, 0)) return null;
  if (T < cut(d, 3, 0) || T >= cut(d, 7, 0)) return { p: [CHEVALET[0], 1.25, CHEVALET[2]], ry: -0.35, rx: -0.12 };
  return { p: [TRETEAUX[0], 0.72 + 0.62 + 0.3, TRETEAUX[2] - 0.82], ry: 0, rx: -0.35 };
}
/** Fleurs jetées sur le cercueil (S3), recrachées en l'air par la terre, retombées autour. */
export type Fleur = { p: V3; r: V3; c: string };
const COULF = ["#F4F0E8", "#E8506A", "#F4F0E8", "#F2C84A", "#E8506A", "#F4F0E8", "#C04A8A", "#F2C84A"];
export function fleursS3(d: DonneesC, T: number): Fleur[] {
  const e = E(d);
  if (T < e.descendu3 - 0.2 || T >= cut(d, 3, 12)) return [];
  const out: Fleur[] = [];
  const c = cercueil(d, Math.min(T, e.recracher));
  for (let i = 0; i < 8; i++) {
    const tombe = e.descendu3 - 0.2 + i * 0.12;
    if (T < tombe) continue;
    const off: V3 = [(alea(i * 3) - 0.5) * 0.5, 0.36, (alea(i * 5) - 0.5) * 1.8];
    const sur: V3 = c ? [c.p[0] + off[0], c.p[1] + off[1], c.p[2] + off[2]] : [9.4, 0.6, -2.6];
    if (T < e.recracher) {
      out.push({ p: sur, r: [PI / 2, i * 0.8, 0], c: COULF[i] });
      continue;
    }
    const u = T - e.recracher - i * 0.03;
    const v: V3 = [(alea(i * 7) - 0.5) * 5, 6.5 + alea(i * 9) * 2, (alea(i * 11) - 0.5) * 5];
    const tl = (v[1] + Math.sqrt(v[1] * v[1] + 2 * 9.8 * Math.max(0, sur[1] - 0.06))) / 9.8;
    const w = Math.max(0, Math.min(u, tl));
    out.push({ p: [sur[0] + v[0] * w, sur[1] + v[1] * w - 4.9 * w * w, sur[2] + v[2] * w], r: u < tl ? [w * 9 + i, w * 5, w * 7] : [PI / 2, i * 0.8, 0], c: COULF[i] });
  }
  return out;
}
/** Les deux fleurs posées à l'aube (S8) : sur la tombe de la mère, puis sur la petite tombe. */
export function fleursS8(d: DonneesC, T: number): Fleur[] {
  const e = E(d);
  const out: Fleur[] = [];
  if (T >= e.refuse8) out.push({ p: [9.3, 0.36, -1.2], r: [PI / 2, 0.4, 0], c: "#F6F2EA" });
  if (T >= e.partir) out.push({ p: [PETITE[0] - 0.05, 0.12, PETITE[2] + 0.75], r: [PI / 2, -0.3, 0], c: "#F6F2EA" });
  return out;
}

// ================================================================== La porte arrière de la chapelle (le fossoyeur sort, S5)
export function porteChapelle(d: DonneesC, T: number): number {
  const e = E(d);
  return fen(T, e.comme - 0.7, e.comme - 0.1, e.s6 + 1.2, e.s6 + 2.2);
}

// ================================================================== Acteurs
export type Role = "nar" | "fos" | "veuve" | "vieux" | "chat" | "deuil";
export type Tient = "pelle" | "torche" | "lanterne" | "arrosoir" | "fleur" | "parapluie" | "mouchoir" | "casquette";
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
  /** pelle : appui (verticale), creuse (suit l'avant-bras), epaule (portée) */
  pelle?: "appui" | "creuse" | "epaule";
  /** le fossoyeur porte sa casquette */
  casquette?: boolean;
  /** lanterne posée au sol (position) */
  lanterneSol?: V3;
  /** chat : phase de marche */
  phase?: number;
};
const ac = (id: string, role: Role, p: V3, ry: number, pose: Pose, face: Face, o: Partial<Act> = {}): Act => ({ id, role, p, ry, pose, face, ech: ECH, ...o });
const dirRy = (dx: number, dz: number) => Math.atan2(dx, dz);
const versP = (a: V3, b: V3) => dirRy(b[0] - a[0], b[2] - a[2]);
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
/** Lacet de la tête pour regarder `cible` depuis `p` (personnage tourné de `ry`), borné. */
export function vers(p: V3, ry: number, cible: V3, max = 1.2): number {
  let a = Math.atan2(cible[0] - p[0], cible[2] - p[2]) - ry;
  while (a > PI) a -= 2 * PI;
  while (a < -PI) a += 2 * PI;
  return Math.max(-max, Math.min(max, a));
}
const bouche = (T: number, a: number, b: number, g = 0) => (T >= a - 0.04 && T < b + 0.04 ? (Math.sin((T - a) * 24 + g) > -0.25 ? 1 : 0) : 0);
const NEUTRE = F("normal", "plat", "droite", [0, 0]);
const TRISTE = F("triste", "triste", "triste", [0, 0.2]);

/** Positions-clés du narrateur. */
export const NAR = {
  s2a: [3.2, 0, 4.95] as V3,
  s2b: [-9.0, 0, 4.95] as V3,
  s3: [9.55, 0, 0.15] as V3,
  s4: [13.3, 0, 1.0] as V3,
  nuit: [11.05, 0, 0.05] as V3,
  petite: [3.85, 0, -19.15] as V3,
  s7: [4.5, 0, -18.6] as V3,
  s8m: [10.55, 0, 0.55] as V3,
  s8fm: [9.45, 0, -0.75] as V3,
  s8fp: [3.25, 0, -20.1] as V3,
  fin: [4.35, 0, -18.55] as V3,
};
/** Chemin de nuit : de la tombe de la mère jusqu'à la tombe minuscule, en contournant la chapelle par l'est. */
const CHEMIN: V3[] = [NAR.nuit, [11.8, 0, -5.6], [6.5, 0, -8.6], [5.2, 0, -14.4], [4.5, 0, -16.7], NAR.petite];
export const FOS = {
  s1: [-8.85, 0, -1.4] as V3,
  s2a: [3.2, 0, 3.55] as V3,
  s2b: [-9.0, 0, 3.55] as V3,
  s3: [7.75, 0, -1.4] as V3,
  s4: [9.4, 0, -0.55] as V3,
  s4c: [8.0, 0, 0.6] as V3,
  porte: [1.6, 0, -13.6] as V3,
  dehors: [1.6, 0, -15.6] as V3,
  s6: [5.55, 0, -16.75] as V3,
  s8: [7.3, 0, 0.75] as V3,
};

function narrateur(d: DonneesC, T: number): Act | null {
  const e = E(d);
  if (T < cut(d, 1, 0)) return null;
  const per = periode(d, T);
  // ---------------------------------------------------------------- S2 : avec le fossoyeur dans l'allée en travers
  if (T < cut(d, 2, 0)) {
    const tj = trajet([[cut(d, 1, 0), NAR.s2a], [cut(d, 1, 22) - 0.1, NAR.s2b]], T, -PI / 2);
    if (tj.marche) {
      const pose = marche(tj.s * 2.3, 0.8);
      pose.tete = [0.45 * k01(T, e.dit2 - 0.2, e.dit2 + 0.3), 0.05, 0];
      return ac("nar", "nar", tj.p, tj.ry, pose, F("normal", "doux", "droite", [0.3, 0]));
    }
    const pose = debout(T, 0.3);
    pose.tete = [vers(tj.p, PI, BANC_VEUVE, 0.8) * 0.4, 0.1, 0];
    return ac("nar", "nar", tj.p, PI * 0.92, pose, F("normal", "triste", "droite", [0, 0.1]));
  }
  // ---------------------------------------------------------------- S3 : l'enterrement
  if (T < cut(d, 3, 0)) {
    const kr = k01(T, e.terre3 + 0.02, e.terre3 + 0.5);
    const p: V3 = [NAR.s3[0] + 0.15 * kr, 0, NAR.s3[2] + 1.15 * kr];
    let pose = debout(T, 0.3);
    pose.tete = [0, mel(0.35, -0.05, k01(T, e.cloche3 - 0.2, e.cloche3 + 0.3)), 0];
    pose.bg = [-0.25, -0.1, -0.6];
    pose.bd = [-0.25, -0.1, -0.6];
    pose = protege(pose, kr * (1 - k01(T, e.coup3 + 0.6, e.recracher + 0.2)));
    if (T > e.recracher) pose.tete = [0, -0.45 * k01(T, e.recracher, e.recracher + 0.4), 0];
    const face = T < e.cloche3 ? F("triste", "triste", "triste", [0, 0.6]) : T < e.terre3 ? F("grand", "inquiet", "o", [0.3, 0.3]) : F("grand", "haut", "o", [0, -0.5]);
    return ac("nar", "nar", p, PI, pose, face);
  }
  // ---------------------------------------------------------------- S4 : le montage (il regarde de loin), puis la nuit
  if (per === "soir") {
    const pose = debout(T, 0.3);
    pose.bg = [0.1, -0.1, -0.3];
    pose.bd = [0.1, -0.1, -0.3];
    pose.tete = [0, 0.25, 0];
    return ac("nar", "nar", NAR.s4, versP(NAR.s4, [9.4, 0, -2.6]), pose, F("mi", "triste", "triste", [0, 0.5]));
  }
  if (per === "nuit") {
    const torcheBas = 0.35;
    // seul, devant le cercueil sur les tréteaux ; il entend la deuxième cloche
    if (T < cut(d, 3, 24)) {
      const ry0 = versP(NAR.nuit, [TRETEAUX[0], 0, TRETEAUX[2]]);
      const kt = k01(T, e.deuxieme - 0.05, e.deuxieme + 0.45);
      const kc = k01(T, e.pas4 - 0.1, e.pas4 + 0.6);
      const loin = versP(NAR.nuit, PETITE);
      let pose = torche(debout(T, 0.3), torcheBas);
      pose.tete = [mel(0, vers(NAR.nuit, mel(ry0, loin, kc * 0.7), PETITE, 1.0), kt), mel(0.3, 0.0, kt), 0];
      if (T < e.deuxieme) pose.tete = [0.1 * Math.sin(T * 0.6), 0.32, 0];
      pose = mixP(pose, torche(debout(T, 0.3), 0.1), kc);
      return ac("nar", "nar", NAR.nuit, mel(ry0, loin, kc * 0.7), pose, kt > 0.5 ? F("grand", "inquiet", "droite", [0.2, -0.2]) : F("triste", "triste", "triste", [0, 0.5]), { tient: ["torche"] });
    }
    // il suit le son avec sa lampe, en contournant la chapelle
    const arr = e.avait5;
    const tj = trajet(uniforme(CHEMIN, cut(d, 3, 24) + 0.15, arr), T, versP(NAR.nuit, PETITE));
    if (T < arr) {
      const pose = torche(marche(tj.s * 2.2, 0.85), 0.25);
      pose.tete = [0.25 * Math.sin(T * 1.1), -0.05, 0];
      return ac("nar", "nar", tj.p, tj.ry, pose, F("normal", "inquiet", "droite", [0.2, -0.1]), { tient: ["torche"] });
    }
    const ryP = versP(NAR.petite, PETITE);
    // devant la tombe minuscule
    if (T < cut(d, 5, 0)) {
      const pose = torche(debout(T, 0.3), 0.75);
      pose.tete = [0, 0.35, 0];
      return ac("nar", "nar", NAR.petite, ryP, pose, F("grand", "inquiet", "o", [0, 0.5]), { tient: ["torche"] });
    }
    // S6 : à genoux devant la pierre ; il lève la tête vers le fossoyeur quand celui-ci parle
    if (T < cut(d, 6, 0)) {
      const k = k01(T, cut(d, 5, 0), cut(d, 5, 0) + 0.8);
      let pose = agenouille(T, k, 0.35);
      pose = torche(pose, 0.95);
      const kl = k01(T, e.ce6 - 0.2, e.ce6 + 0.5);
      pose.tete = [mel(0, vers(NAR.petite, ryP, FOS.s6, 1.4), kl), mel(0.42, 0.0, kl), 0];
      const face = T < e.douze ? F("grand", "inquiet", "droite", [0, 0.6]) : T < e.ce6 ? F("grand", "triste", "o", [0, 0.6]) : F("triste", "triste", "triste", [0.4, -0.2], T > e.un6);
      return ac("nar", "nar", NAR.petite, ryP, pose, face, { tient: ["torche"] });
    }
    // S7 : il se relève, entre les deux tombes ; « j'ai un frère »
    const kd = k01(T, cut(d, 6, 0) + 0.1, e.alors7);
    const kp = k01(T, e.alors7, e.tombes7);
    const p: V3 = [mel(NAR.petite[0], NAR.s7[0], kp), 0, mel(NAR.petite[2], NAR.s7[2], kp)];
    let pose = mixP(agenouille(T, 1, 0.35), debout(T, 0.3), kd);
    pose = torche(pose, mel(0.95, 0.85, kd));
    if (kp > 0 && kp < 1) pose = torche(mixP(pose, marche((T - e.alors7) * 5, 0.5), Math.sin(kp * PI)), 0.85);
    const ry = mel(ryP, versP(NAR.s7, PETITE) - 0.25, kp);
    pose.tete = [0, 0.18, 0];
    const parle = T >= e.jai - 0.05 && T < e.finFrere + 0.05;
    const ouv = bouche(T, e.jai, e.finFrere, 0.5);
    const face = parle ? F("doux", "triste", "ouvert", [0, 0.2], true) : T >= e.tues ? F("doux", "doux", "doux", [0, 0.2], true) : F("triste", "triste", "triste", [0, 0.3], true);
    return ac("nar", "nar", p, ry, pose, face, { tient: ["torche"], ouv });
  }
  // ---------------------------------------------------------------- S8 : l'aube, les deux fleurs
  if (T < cut(d, 7, 8)) {
    const pose = debout(T, 0.3);
    pose.bd = [-0.35, -0.1, -0.7];
    pose.tete = [0.05 * Math.sin(T * 0.5), 0.3, 0];
    return ac("nar", "nar", NAR.s8m, versP(NAR.s8m, [9.4, 0, -2.6]), pose, F("doux", "doux", "doux", [0, 0.6], true), { tient: ["fleur"] });
  }
  if (T < cut(d, 7, 14)) {
    const k = k01(T, cut(d, 7, 8) + 0.1, cut(d, 7, 8) + 0.9);
    const pz = k01(T, e.refuse8 - 0.6, e.refuse8);
    const pose = agenouille(T, k, pz * (1 - k01(T, e.refuse8 + 0.3, e.refuse8 + 0.9)));
    return ac("nar", "nar", NAR.s8fm, PI, pose, F("doux", "doux", "doux", [0, 0.6]), { tient: T < e.refuse8 ? ["fleur"] : [] });
  }
  if (T < cut(d, 7, 20)) {
    const k = k01(T, cut(d, 7, 14) + 0.05, cut(d, 7, 14) + 0.8);
    const pz = k01(T, e.partir - 0.6, e.partir);
    const pose = agenouille(T, k, pz * (1 - k01(T, e.partir + 0.3, e.partir + 0.9)));
    return ac("nar", "nar", NAR.s8fp, PI, pose, F("doux", "doux", "sourire", [0, 0.6]), { tient: T < e.partir ? ["fleur"] : [] });
  }
  const pose = debout(T, 0.3);
  pose.tete = [0.1 * Math.sin(T * 0.4), 0.05, 0];
  return ac("nar", "nar", NAR.fin, versP(NAR.fin, [9.4, 0, -2.6]), pose, F("doux", "doux", "sourire", [0, 0.1]));
}

function fossoyeur(d: DonneesC, T: number): Act | null {
  const e = E(d);
  const per = periode(d, T);
  const vieux = (p: Pose) => voute(p, 0.16);
  // ---------------------------------------------------------------- S1 : à côté de la fosse p1
  if (T < cut(d, 1, 0)) {
    const kr = k01(T, e.terre1 - 0.05, e.terre1 + 0.4);
    const p: V3 = [FOS.s1[0] + 0.5 * kr, 0, FOS.s1[2] + 0.5 * kr];
    let pose = vieux(appuiPelle(T, 0.5));
    pose = protege(pose, 0.55 * kr * (1 - k01(T, e.terre1 + 0.9, e.terre1 + 1.4)));
    if (T > e.terre1 + 1.1) pose = { ...pose, bg: [-2.4, -0.3, -2.1] };
    const ry = versP(FOS.s1, [-10.4, 0, -2.6]);
    const face = T < e.cloche1 ? F("mi", "plat", "droite", [0, 0.5]) : T < e.terre1 ? F("normal", "haut", "droite", [0, 0.4]) : F("normal", "haut", "o", [0, 0.2]);
    return ac("fos", "fos", p, ry, pose, face, { tient: ["pelle"], pelle: kr > 0.1 && kr < 0.9 ? "creuse" : "appui", casquette: true });
  }
  // ---------------------------------------------------------------- S2 : il explique en marchant
  if (T < cut(d, 2, 0)) {
    const tj = trajet([[cut(d, 1, 0), FOS.s2a], [cut(d, 1, 22) - 0.1, FOS.s2b]], T, -PI / 2);
    const parle = bouche(T, e.dit2, e.dire2, 1.3);
    const kg = fen(T, e.mort2 - 0.4, e.mort2, e.alors2 - 0.3, e.alors2 + 0.2);
    if (tj.marche) {
      let pose = vieux(marche(tj.s * 2.3, 0.7));
      pose = explique(pose, T, kg);
      pose.tete = [-0.55 * k01(T, e.dit2 - 0.3, e.dit2 + 0.2), 0.05, 0];
      return ac("fos", "fos", tj.p, tj.ry, pose, F("normal", "doux", parle ? "ouvert" : "droite", [-0.4, 0]), { tient: ["pelle"], pelle: "epaule", casquette: true, ouv: parle });
    }
    const pose = vieux(appuiPelle(T, 0.6));
    pose.tete = [0.3, 0.15, 0];
    return ac("fos", "fos", tj.p, PI * 0.9, pose, F("mi", "triste", "droite", [0, 0.2]), { tient: ["pelle"], pelle: "appui", casquette: true });
  }
  // ---------------------------------------------------------------- S3 : il descend le cercueil avec les cordes
  if (T < cut(d, 3, 0)) {
    const kd = k01(T, e.cercueil3 - 0.1, e.descendu3);
    const kr = k01(T, e.terre3, e.terre3 + 0.45);
    const p: V3 = [FOS.s3[0] - 0.9 * kr, 0, FOS.s3[2] + 0.5 * kr];
    let pose = T < e.descendu3 + 0.3 ? vieux(cordes(T, kd)) : vieux(debout(T, 0.5));
    pose = protege(pose, kr * (1 - k01(T, e.coup3 + 0.4, e.recracher)));
    const face = T < e.cloche3 ? F("mi", "triste", "droite", [0, 0.6]) : F("grand", "haut", "o", [0.3, 0.1]);
    return ac("fos", "fos", p, PI / 2, pose, face, { casquette: true });
  }
  // ---------------------------------------------------------------- S4 : il creuse, deux fois ; puis la terre se referme devant lui
  if (per === "soir") {
    const ry = PI;
    if (T < cut(d, 3, 6)) {
      const u = ((T - cut(d, 3, 0)) / 0.9) % 1;
      return ac("fos", "fos", FOS.s4, ry, vieux(creuse(u)), F("mi", "fronce", "serre", [0, 0.7]), { tient: ["pelle"], pelle: "creuse", casquette: true });
    }
    const tc = T < cut(d, 3, 9) ? e.terre4 : e.referme4;
    const t0 = T < cut(d, 3, 9) ? cut(d, 3, 6) : cut(d, 3, 9);
    const kr = k01(T, t0, t0 + 0.5);
    const p: V3 = [mel(FOS.s4[0], FOS.s4c[0], kr), 0, mel(FOS.s4[2], FOS.s4c[2], kr)];
    let pose = vieux(appuiPelle(T, 0.6));
    pose = protege(pose, 0.4 * fen(T, tc - 0.1, tc + 0.2, tc + 0.7, tc + 1.2));
    pose.tete = [0, 0.3, 0];
    return ac("fos", "fos", p, versP(FOS.s4c, [9.4, 0, -2.6]), pose, F("mi", "triste", "triste", [0, 0.6]), { tient: ["pelle"], pelle: "appui", casquette: true });
  }
  // ---------------------------------------------------------------- Nuit : il sort par la petite porte de la chapelle, avec sa lanterne
  if (per === "nuit") {
    const t0 = e.comme - 0.15;
    if (T < t0 - 0.2) return null;
    const tj = trajet([[t0, FOS.porte], [t0 + 0.9, FOS.dehors], [e.s6 + 1.6, FOS.s6]], T, PI);
    if (tj.marche) {
      const pose = lanterne(vieux(marche(tj.s * 2.3, 0.65)));
      return ac("fos", "fos", tj.p, tj.ry, pose, F("mi", "triste", "droite", [0, 0.4]), { tient: ["lanterne"], casquette: true });
    }
    const ry = versP(FOS.s6, NAR.petite);
    const sol: V3 = [FOS.s6[0] + 0.55, 0, FOS.s6[2] - 0.35];
    // il pose la lanterne, ôte sa casquette, baisse les yeux ; puis il parle
    const kl = k01(T, e.fossoyeur6 - 0.4, e.fossoyeur6 + 0.2);
    const kc = k01(T, e.baisse - 0.1, e.baisse + 0.6);
    let pose = vieux(lanterne(debout(T, 0.6)));
    if (kl > 0) pose = mixP(pose, vieux(casquetteOtee(T, 0)), kl);
    if (kc > 0) pose = mixP(pose, vieux(casquetteOtee(T, 1)), kc);
    const parle = T >= e.ce6 - 0.05 && T < e.finParole6 + 0.05;
    const ouv = bouche(T, e.ce6, e.finParole6, 2.1);
    if (parle || T > e.finParole6) pose.tete = [0, mel(0.45, 0.2, k01(T, e.ce6 - 0.2, e.ce6 + 0.4)), 0];
    const face = T < e.baisse ? F("mi", "triste", "droite", [0, 0.3]) : parle ? F("mi", "triste", "ouvert", [0, 0.4]) : F("ferme", "triste", "triste", [0, 0.5]);
    return ac("fos", "fos", FOS.s6, ry, pose, face, { tient: kl < 0.5 ? ["lanterne"] : ["casquette"], casquette: kc < 0.5, lanterneSol: kl >= 0.5 ? sol : undefined, ouv });
  }
  // ---------------------------------------------------------------- Aube : près de la tombe de la mère, casquette sur le cœur
  const pose = vieux(casquetteOtee(T, 1));
  pose.tete = [0.05 * Math.sin(T * 0.5), 0.35, 0];
  return ac("fos", "fos", FOS.s8, versP(FOS.s8, [9.4, 0, -2.6]), pose, F("doux", "doux", "doux", [0, 0.5]), { tient: ["casquette"], casquette: false });
}

/** L'assemblée de l'enterrement (S3) : 7 personnes en noir, parapluies fermés ; elles reculent quand la terre remonte. */
function assemblee(d: DonneesC, T: number): Act[] {
  const e = E(d);
  if (T < cut(d, 2, 0) || T >= cut(d, 3, 0)) return [];
  const m = FOSSE("m");
  return ASSEMBLEE.map((p0, i) => {
    const kr = k01(T, e.terre3 + 0.02 * i, e.terre3 + 0.5 + 0.03 * i);
    const dx = p0[0] - m.x;
    const dz = p0[2] - m.z;
    const n = Math.hypot(dx, dz) || 1;
    const p: V3 = [p0[0] + (dx / n) * 1.3 * kr, 0, p0[2] + (dz / n) * 1.3 * kr];
    let pose = debout(T, i * 0.9);
    if (i % 3 === 0) pose.bg = [-0.2, -0.1, -0.5];
    pose.tete = [0.1 * Math.sin(T * 0.4 + i), mel(0.32, 0, k01(T, e.cloche3, e.cloche3 + 0.4)), 0];
    pose = protege(pose, kr * (1 - k01(T, e.coup3 + 0.4 + i * 0.05, e.recracher + 0.2)));
    if (T > e.recracher) pose.tete = [0, -0.5 * k01(T, e.recracher + 0.05 * i, e.recracher + 0.4), 0];
    const face = T < e.cloche3 ? F(i % 2 ? "triste" : "mi", "triste", "triste", [0, 0.5]) : T < e.terre3 ? F("grand", "inquiet", "droite", [0.2, 0.3]) : F("grand", "haut", "o", [0, -0.4]);
    return ac(`g${i}`, "deuil", p, versP(p0, [m.x, 0, m.z]), pose, face, { v: i, tient: i % 2 === 0 ? ["parapluie"] : i === 3 ? ["mouchoir"] : [] });
  });
}

/** Figurants du jour : la veuve sur son banc, le vieux monsieur qui arrose, le chat noir. */
function figurants(d: DonneesC, T: number): Act[] {
  const per = periode(d, T);
  if (per !== "jour") return [];
  const e = E(d);
  const out: Act[] = [];
  const kv = vers(BANC_VEUVE, -PI / 2, [-12.2, 0, 12], 0.5);
  const pv = veuve(T, 0.5);
  pv.tete = [kv + 0.15 * Math.sin(T * 0.4), pv.tete?.[1] ?? 0.2, 0];
  out.push(ac("veuve", "veuve", [BANC_VEUVE[0] - 0.05, 0, BANC_VEUVE[2]], -PI / 2, pv, F("mi", "triste", "triste", [0, 0.4], true), { tient: ["mouchoir"] }));
  // le vieux monsieur arrose, puis fait deux pas vers la tombe voisine (S2)
  const tj = trajet([[cut(d, 1, 0) + 1.0, ARROSEUR], [cut(d, 1, 0) + 3.2, [ARROSEUR[0] - 2.7, 0, ARROSEUR[2]]]], T, -PI / 2);
  const ry = tj.marche ? tj.ry : T < cut(d, 1, 0) + 1.0 ? versP(ARROSEUR, [-14.3, 0, 8.2]) : versP(tj.p, [-17.4, 0, 8.2]);
  out.push(ac("vieux", "vieux", tj.p, ry, tj.marche ? marche(tj.s * 2.3, 0.6) : arrose(T, 0.4), F("mi", "doux", "droite", [0, 0.6]), { tient: ["arrosoir"] }));
  // le chat noir traverse l'allée centrale (S2)
  if (T >= cut(d, 1, 0) && T < e.s3) {
    const tc = trajet([[cut(d, 1, 0), [0.4, 0, 17.5]], [cut(d, 1, 0) + 6.5, [0.6, 0, 6.0]], [cut(d, 1, 0) + 8.5, [-3.0, 0, 4.0]]], T, PI);
    out.push(ac("chat", "chat", tc.p, tc.ry, debout(T), NEUTRE, { phase: tc.s * 6 }));
  }
  return out;
}

/** Tous les personnages présents à l'instant T. */
export function acteurs(d: DonneesC, T: number): Act[] {
  const out: Act[] = [];
  const n = narrateur(d, T);
  if (n) out.push(n);
  const fo = fossoyeur(d, T);
  if (fo) out.push(fo);
  out.push(...assemblee(d, T), ...figurants(d, T));
  return out;
}
export const acteur = (d: DonneesC, T: number, id: string): Act | undefined => acteurs(d, T).find((a) => a.id === id);

// ================================================================== Lampe torche et lanterne (positions dans le monde)
/** Bout de la main droite d'un acteur et axe de l'avant-bras (vers la main). */
export function mainD(a: Act): { p: V3; dir: V3 } {
  const sq = squelette(a.p, a.ry, a.pose, a.ech ?? 1, 0);
  const coude = pt(sq.coudeD, [0, 0, 0]);
  const main = pt(sq.coudeD, [0, -0.5, 0]);
  const n = Math.hypot(main[0] - coude[0], main[1] - coude[1], main[2] - coude[2]) || 1;
  return { p: main, dir: [(main[0] - coude[0]) / n, (main[1] - coude[1]) / n, (main[2] - coude[2]) / n] };
}
export function mainG(a: Act): V3 {
  const sq = squelette(a.p, a.ry, a.pose, a.ech ?? 1, 0);
  return pt(sq.coudeG, [0, -0.5, 0]);
}
/** La lampe du narrateur : allumée la nuit ; position de l'ampoule et direction du faisceau. */
export function lampeTorche(d: DonneesC, T: number): { on: number; p: V3; dir: V3 } {
  const n = acteur(d, T, "nar");
  if (!n || !n.tient?.includes("torche")) return { on: 0, p: [0, -50, 0], dir: [0, -1, 0] };
  const m = mainD(n);
  // le faisceau sort dans l'axe du bras, un peu relevé vers l'avant du personnage
  const av: V3 = [Math.sin(n.ry), 0, Math.cos(n.ry)];
  const dir: V3 = [m.dir[0] * 0.6 + av[0] * 0.4, m.dir[1] * 0.6 - 0.12, m.dir[2] * 0.6 + av[2] * 0.4];
  const k = Math.hypot(dir[0], dir[1], dir[2]) || 1;
  // allumée sur « nuit », éteinte peu après le lever du jour
  const on = k01(T, cut(d, 3, 12) + 0.15, cut(d, 3, 12) + 0.2) * (1 - k01(T, cut(d, 7, 0) + 0.6, cut(d, 7, 0) + 1.2));
  return { on, p: [m.p[0] + m.dir[0] * 0.28, m.p[1] + m.dir[1] * 0.28, m.p[2] + m.dir[2] * 0.28], dir: [dir[0] / k, dir[1] / k, dir[2] / k] };
}
/** La lanterne du fossoyeur (la nuit, à la main ou posée au sol). */
export function lanterneFos(d: DonneesC, T: number): V3 | null {
  const a = acteur(d, T, "fos");
  if (!a || periode(d, T) !== "nuit") return null;
  if (a.lanterneSol) return [a.lanterneSol[0], 0.45, a.lanterneSol[2]];
  if (!a.tient?.includes("lanterne")) return null;
  const m = mainG(a);
  return [m[0], m[1] - 0.45, m[2]];
}
/** Lacet monde de la tombe (pour la cloche) ; pivot de sa cloche. */
export function pivotCloche(id: string): V3 {
  const tb = TOMBE(id);
  const a = arceauDe(tb);
  return [a[0], H_CLOCHE(tb), a[2]];
}

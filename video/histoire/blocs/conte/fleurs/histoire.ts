/**
 * « Règle n°9 : chaque mensonge fait pousser une fleur sur ta tête » (fleurs) — l'histoire, image par image. Fichier PUR (aucun DOM, aucun tsx) :
 * lu par les plans, le dessin et les sons. Tout est calé sur les MOTS réels de la voix : `t(d, scène, k)` = début réel du mot k de la scène
 * (le minutage est écrit avec `decalage_mots` = -0,13 : l'instant réel d'un mot est `debut + 0,13`), `f(d, s, k)` = sa fin. Aucun temps fixe.
 *
 * Mécanique : quand quelqu'un ment, une FLEUR POUSSE sur sa tête (tige qui sort, bouton qui s'ouvre, « pop » et quelques pétales) ; le dentiste a sa
 * tulipe, les élèves leurs pâquerettes, le maire une haie entière. La mère cache sous un immense chapeau de paille un JARDIN : des centaines de fleurs
 * à étiquettes (ses mensonges, tous pour son fils). La nuit, elle coupe aux ciseaux les petites fleurs qui ont poussé sur la tête du narrateur et les
 * garde dans un vase qui déborde.
 */
import type { Minutage, RecitBlocs } from "../../decoupage";
import type { DonneesConte } from "../lib";
import { CHEVET, ECH_NARR, ETIQ_MERE, GRILLE_MERE, GRILLE_NARR, LIT, MAIRE, MAITRESSE, RUE, RUE_MATIN, TETE_LIT, VASE, solY, type V3 } from "./monde";
import { G, PI, alea, assis, borne, debout, fen, k01, lisse, marche, mel, mixM, mixP, pt, sursaut, tr, type M4, type Mb, type Pose } from "./poses";

export type DonneesF = DonneesConte & {
  mots: Minutage["mots"];
  /** retard de la piste audio sur le minutage (s) */
  dec: number;
  /** [début réel, fin réelle] de chaque mot, par scène */
  mw: Array<Array<[number, number]>>;
};
export const N = (c: { data: unknown }) => c.data as DonneesF;
export function completer(base: DonneesConte, r: RecitBlocs, m: Minutage): DonneesF {
  const dec = -((r as unknown as { decalage_mots?: number }).decalage_mots ?? 0);
  const mw: DonneesF["mw"] = m.scenes.map(() => []);
  for (const w of m.mots) (mw[w.scene] ??= []).push([w.debut + dec, w.fin + dec]);
  return { ...base, mots: m.mots, dec, mw };
}
/** Début réel du mot k de la scène s (repli : dernier mot connu). */
export const t = (d: DonneesF, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[0] ?? 0;
export const f = (d: DonneesF, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[1] ?? 0;
/** Bouche (0 fermée, 1, 2) entre deux instants (un personnage qui parle sans que l'on entende sa voix : seul le narrateur parle). */
export function bavarde(T: number, a: number, b: number, g = 0): 0 | 1 | 2 {
  if (T < a || T > b) return 0;
  return ([1, 2, 1, 0, 2, 1] as const)[Math.floor((T - a) * 10 + g * 1.7) % 6];
}

// ------------------------------------------------------------------ Instants clés (tous issus des mots)
export function ev(d: DonneesF) {
  return {
    // 1 la règle
    chaque: t(d, 0, 6),
    mensonge: t(d, 0, 7),
    pousser: t(d, 0, 9),
    fleur1: t(d, 0, 11),
    tete1: t(d, 0, 14),
    une: t(d, 0, 15),
    phrase: t(d, 0, 18),
    pop: t(d, 0, 20),
    // 2 les habitants
    s2: t(d, 1, 0),
    tulipe: t(d, 1, 4),
    ca: t(d, 1, 6),
    mal: t(d, 1, 10),
    eleves: t(d, 1, 11),
    paquerettes: t(d, 1, 15),
    devoirs: t(d, 1, 17),
    finDevoirs: f(d, 1, 20),
    maire: t(d, 1, 21),
    haie: t(d, 1, 26),
    ici: t(d, 1, 28),
    detecteur: t(d, 1, 33),
    // 3 ma mère
    s3: t(d, 2, 0),
    lisse: t(d, 2, 5),
    jamais: t(d, 2, 6),
    mere3: t(d, 2, 10),
    chapeau3: t(d, 2, 19),
    matin: t(d, 2, 20),
    mains: t(d, 2, 27),
    ecole: t(d, 2, 33),
    jardiniere: t(d, 2, 38),
    // 4 le chapeau
    s4: t(d, 3, 0),
    grille: t(d, 3, 2),
    arrache: t(d, 3, 9),
    recule: t(d, 3, 12),
    surTete: t(d, 3, 15),
    jardin: t(d, 3, 22),
    centaines: t(d, 3, 23),
    // 5 les étiquettes
    s5: t(d, 4, 0),
    e1: t(d, 4, 7),
    e2: t(d, 4, 10),
    e3: t(d, 4, 15),
    e4: t(d, 4, 19),
    tous: t(d, 4, 24),
    pourMoi: t(d, 4, 27),
    // 6 la nuit
    s6: t(d, 5, 0),
    six: t(d, 5, 7),
    porte: t(d, 5, 10),
    grince: t(d, 5, 12),
    maman: t(d, 5, 13),
    ciseaux: t(d, 5, 20),
    penche: t(d, 5, 25),
    // 7 les ciseaux
    s7: t(d, 6, 0),
    coupe: t(d, 6, 2),
    c1: t(d, 6, 3) + 0.18,
    c2: t(d, 6, 5) + 0.06,
    c3: t(d, 6, 6) + 0.06,
    mesMensonges: t(d, 6, 7),
    depuis: t(d, 6, 9),
    pourQue: t(d, 6, 18),
    dans: t(d, 6, 26),
    vase: t(d, 6, 33),
    deborde: t(d, 6, 34),
    // 8 le vase
    s8: t(d, 7, 0),
    v2: t(d, 7, 4),
    v3: t(d, 7, 10),
    garde: t(d, 7, 15),
    porte8: t(d, 7, 21),
    abonne: t(d, 7, 27),
    regle10: t(d, 7, 32),
    demain: f(d, 7, 34),
    toi: t(d, 7, 35),
    fin: d.fin,
  };
}
export type Ev = ReturnType<typeof ev>;
const memoEv = new WeakMap<DonneesF, Ev>();
export const E = (d: DonneesF): Ev => {
  let e = memoEv.get(d);
  if (!e) memoEv.set(d, (e = ev(d)));
  return e;
};

// ------------------------------------------------------------------ Personnages
export type Yeux = "normal" | "grand" | "plisse" | "ferme" | "joie" | "bas" | "haut" | "clin";
export type Sourcils = "plat" | "inquiet" | "colere" | "haut" | "triste" | "doux";
export type Bouche = "ferme" | "sourire" | "rire" | "triste" | "o" | "pince" | "doux" | "grimace" | "dents";
export type Trait = "joues" | "larme" | "larmes" | "rides" | "moustache" | "cils" | "taches" | "rougeur" | "cernes" | "sueur";
export type Face = { yeux: Yeux; sourcils: Sourcils; bouche: Bouche; regard?: [number, number]; traits?: Trait[] };
export const F = (yeux: Yeux, sourcils: Sourcils, bouche: Bouche, regard: [number, number] = [0, 0], traits: Trait[] = []): Face => ({ yeux, sourcils, bouche, regard, traits });
export type Role = "narr" | "mere" | "dentiste" | "patient" | "eleve" | "maitresse" | "maire" | "parent" | "passant" | "monsieur" | "fillette";
/** Une fleur sur une tête : position (x, z) sur le crâne, hauteur de tige, inclinaison ; `g` = croissance 0..1 ; `pop` = âge (s) depuis l'éclosion. */
export type Genre = "fleur" | "tulipe" | "paquerette" | "rose" | "petite" | "clochette";
export type Fl = { k: Genre; g: number; c: string; x: number; z: number; h: number; r?: number; pop?: number };
export type Act = {
  id: string;
  role: Role;
  /** variante de couleurs */
  v: number;
  p: V3;
  ry: number;
  rx?: number;
  ech?: number;
  pose: Pose;
  face: Face;
  ouv: number;
  fleurs?: Fl[];
  /** haie taillée sur la tête (maire) : échelle (rebond quand il ment) */
  haie?: number;
  /** jardin sur la tête (mère) : 0 caché (chapeau), 1 visible */
  jardin?: number;
  /** chapeau porté sur la tête */
  chapeau?: boolean;
  /** objet tenu */
  tient?: "cahier" | "fraise" | "ciseaux" | "bouquet" | "pot";
  /** nombre de fleurs coupées dans la main (bouquet) */
  nb?: number;
  /** mains pleines de terre (mère, scène 3) */
  terre?: boolean;
  /** ouverture des ciseaux 0..1 */
  ouvre?: number;
};

const COUL = ["#E0475A", "#F2C230", "#8E5BC9", "#F7F5EF", "#F08AB0", "#F08A3C", "#4C8BD6", "#D9387A"];
const GENRES: Genre[] = ["fleur", "tulipe", "paquerette", "rose", "clochette", "fleur", "petite"];
/** Fleurs « de tous les jours » d'un habitant (graine) : 0 à 3 fleurs adultes. */
export function fleursDe(g: number, n?: number): Fl[] {
  const nb = n ?? Math.floor(alea(g * 3.7) * 3.4);
  const out: Fl[] = [];
  for (let i = 0; i < nb; i++) {
    const a = alea(g * 5.1 + i * 2.3) * PI * 2;
    const rr = i === 0 ? 0.08 : 0.2 + 0.12 * alea(g + i);
    out.push({ k: GENRES[Math.floor(alea(g * 7.3 + i * 1.9) * GENRES.length)], g: 1, c: COUL[Math.floor(alea(g * 9.7 + i * 3.1) * COUL.length)], x: Math.cos(a) * rr, z: Math.sin(a) * rr, h: 0.32 + 0.3 * alea(g * 11.3 + i), r: (alea(g * 13 + i) - 0.5) * 0.5 });
  }
  return out;
}
/** Fleur qui pousse à l'instant `t0` (tige en 0,45 s, bouton, éclosion « pop » à t0 + 0,42). */
export function pousse(T: number, t0: number, base: Omit<Fl, "g" | "pop">, dur = 0.55): Fl | null {
  if (T < t0) return null;
  const g = borne((T - t0) / dur);
  return { ...base, g, pop: T - (t0 + 0.76 * dur) };
}
/** Instant d'éclosion d'une fleur qui pousse à t0 (bruitage « pop »). */
export const eclosion = (t0: number, dur = 0.55) => t0 + 0.76 * dur;

type Chemin = { p: V3; ry: number; vit: number; phase: number };
const ch = (x: number, z: number, ry: number, vit = 0, phase = 0, y?: number): Chemin => ({ p: [x, y ?? solY(x, z), z], ry, vit, phase });
function enMarche(c: Chemin, T: number, g = 0, amp = 1): Pose {
  if (c.vit < 0.05) return debout(T, g);
  return marche(c.phase, amp);
}
const avecBras = (p: Pose, bd?: Mb, bg?: Mb): Pose => ({ ...p, bd: bd ?? p.bd, bg: bg ?? p.bg });
const tete = (p: Pose, lacet: number, tangage: number, roulis = 0): Pose => ({ ...p, tete: [lacet, tangage, roulis] });
/** Orientation (lacet) pour regarder de `a` vers `b`. */
const vers = (a: V3, b: V3) => Math.atan2(b[0] - a[0], b[2] - a[2]);

// ------------------------------------------------------------------ Habitants de la place (scène 1-2 : flânent, fleurs sur la tête)
type Flaneur = { x0: number; z: number; dir: 1 | -1; v: number; role: Role; g: number };
const FLANEURS: Flaneur[] = [
  { x0: -9, z: -1.5, dir: 1, v: 0.8, role: "passant", g: 1 },
  { x0: 6, z: 1.8, dir: -1, v: 0.9, role: "parent", g: 2 },
  { x0: -3, z: 8.6, dir: 1, v: 0.7, role: "passant", g: 3 },
  { x0: 10, z: -5.5, dir: -1, v: 0.85, role: "parent", g: 4 },
  { x0: -12, z: 5.5, dir: 1, v: 0.75, role: "passant", g: 5 },
  { x0: 2, z: -7.6, dir: 1, v: 0.95, role: "parent", g: 6 },
  { x0: 12, z: 10.4, dir: -1, v: 0.8, role: "passant", g: 7 },
];
const wrapX = (x: number) => -15 + ((((x + 15) % 30) + 30) % 30);

/** Narrateur, mère et habitants : tous les acteurs du lieu à l'instant T. */
export function acteurs(d: DonneesF, T: number, lieu: number): Act[] {
  const e = E(d);
  const out: Act[] = [];
  const push = (a: Act | null) => {
    if (a) out.push(a);
  };
  if (lieu === 0) {
    if (T < e.s3) {
      // ---- scène 1 : la place ; scène 2 : la cour (élèves) et la mairie
      for (let i = 0; i < FLANEURS.length; i++) {
        const fl = FLANEURS[i];
        const x = wrapX(fl.x0 + fl.dir * fl.v * T);
        const c = ch(x, fl.z, fl.dir > 0 ? PI / 2 : -PI / 2, fl.v, x * 2.3);
        out.push({ id: `f${i}`, role: fl.role, v: fl.g, p: c.p, ry: c.ry, pose: enMarche(c, T, i), face: F("normal", "plat", alea(i) > 0.5 ? "sourire" : "ferme", [0, 0]), ouv: 0, fleurs: fleursDe(fl.g * 13 + 1, 1 + (i % 3)) });
      }
      push(monsieur(d, T));
      push(fillette(d, T));
      for (const a of cour(d, T)) out.push(a);
      for (const a of mairie(d, T)) out.push(a);
    } else if (T < e.s6 - 0.3) {
      // ---- scènes 3 et 4 : devant la grille de l'école
      for (const a of grille(d, T)) out.push(a);
    } else {
      // ---- scène 8 (fin) : la rue en pente, le matin
      for (const a of rueMatin(d, T)) out.push(a);
    }
    return out;
  }
  if (lieu === 1) return cuisine(d, T);
  if (lieu === 2) return chambre(d, T);
  if (lieu === 3) return chambreMere(d, T);
  if (lieu === 4) return cabinet(d, T);
  return out;
}
export const acteur = (d: DonneesF, T: number, lieu: number, id: string): Act | undefined => acteurs(d, T, lieu).find((a) => a.id === id);

// ------------------------------------------------------------------ Scène 1 : le monsieur (fleur qui pousse en gros plan) et la fillette (« pop »)
export const MONSIEUR: V3 = [4.4, 0, 3.6];
export const FILLETTE: V3 = [-2.6, 0, 5.4];
function monsieur(d: DonneesF, T: number): Act | null {
  const e = E(d);
  const t0 = e.mensonge + 0.1;
  const fl = pousse(T, t0, { k: "fleur", c: "#E0475A", x: 0.05, z: 0.05, h: 0.5, r: 0.12 }, 0.75);
  const fleurs = [...fleursDe(91, 1), ...(fl ? [fl] : [])];
  const surpris = T > t0 + 0.5;
  return {
    id: "monsieur",
    role: "monsieur",
    v: 0,
    p: MONSIEUR,
    ry: -0.35,
    pose: tete(avecBras(debout(T, 2), T > e.chaque - 0.2 && T < t0 + 0.4 ? G.quoi(0.05) : undefined, G.hanche()), 0, surpris ? -0.18 : 0.02),
    face: surpris ? F("haut", "haut", "o", [0, -1], ["moustache"]) : F("normal", "plat", "sourire", [0.3, 0], ["moustache"]),
    ouv: bavarde(T, e.chaque - 0.1, t0 + 0.3, 1),
    fleurs,
  };
}
function fillette(d: DonneesF, T: number): Act | null {
  const e = E(d);
  const t0 = e.pop - 0.42;
  const fl = pousse(T, t0, { k: "fleur", c: "#F2C230", x: 0.02, z: 0.04, h: 0.44, r: -0.1 }, 0.5);
  const apres = T > e.pop + 0.05;
  return {
    id: "fillette",
    role: "fillette",
    v: 0,
    p: FILLETTE,
    ry: 0.3,
    ech: 0.62,
    pose: tete(avecBras(debout(T, 3), apres ? G.tete(0.2) : G.croise(), apres ? G.tete(0.1) : G.croise()), Math.sin(T * 9) * 0.25 * fen(T, e.phrase - 0.3, e.phrase, e.pop - 0.2, e.pop), apres ? -0.25 : 0.05),
    face: apres ? F("grand", "inquiet", "o", [0, -1], ["joues"]) : F("normal", "doux", "sourire", [0.4, 0], ["joues"]),
    ouv: bavarde(T, e.une - 0.05, e.pop - 0.15, 2),
    fleurs: fl ? [fl] : [],
  };
}

// ------------------------------------------------------------------ Scène 2 : les élèves (cour), le maire (perron)
const COUR_FILE: V3[] = [[4.55, 0, -17.8], [4.25, 0, -16.6], [4.85, 0, -15.4], [4.4, 0, -14.2]];
function cour(d: DonneesF, T: number): Act[] {
  const e = E(d);
  if (T < e.s2 - 0.5) return [];
  const out: Act[] = [];
  out.push({ id: "maitresse", role: "maitresse", v: 0, p: MAITRESSE, ry: 0, pose: tete(avecBras(debout(T, 4), T > e.devoirs ? G.croise() : G.paume(), undefined), 0, 0.12), face: T > e.finDevoirs ? F("plisse", "colere", "pince", [0, -0.3], ["cils"]) : F("normal", "plat", "ferme", [0, 0], ["cils"]), ouv: 0 });
  COUR_FILE.forEach((p, i) => {
    const t0 = e.devoirs + 0.05 + i * 0.22;
    const fl = pousse(T, t0, { k: "paquerette", c: "#F7F5EF", x: 0.05 * (i % 2 ? 1 : -1), z: 0.06, h: 0.34, r: 0.15 * (i % 2 ? 1 : -1) }, 0.5);
    const fl2 = i % 2 === 0 ? pousse(T, t0 + 0.12, { k: "paquerette", c: "#F7F5EF", x: -0.22, z: -0.1, h: 0.26, r: -0.3 }, 0.45) : null;
    const tend = k01(T, e.devoirs - 0.4, e.devoirs);
    const ok = T > t0 + 0.45;
    out.push({
      id: `e${i}`,
      role: "eleve",
      v: i,
      p: p,
      ry: PI + (i % 2 ? 0.12 : -0.1),
      ech: 0.7 + 0.03 * (i % 3),
      pose: tete(avecBras(debout(T, i), mixM(G.lire(), G.tend(-0.1), tend), mixM(G.lire(0.05), G.tend(), tend)), 0, ok ? -0.2 : 0.05),
      face: ok ? F("grand", "inquiet", "o", [0, -1], ["joues"]) : F("normal", "doux", "sourire", [0, 0], ["joues"]),
      ouv: bavarde(T, e.devoirs - 0.05, e.finDevoirs, i),
      tient: "cahier",
      fleurs: [...(fl ? [fl] : []), ...(fl2 ? [fl2] : [])],
    });
  });
  // quelques élèves qui jouent au fond de la cour (pâquerettes déjà là)
  for (let i = 0; i < 4; i++) {
    const a = T * 1.1 + i * 1.6;
    const x = -4 + i * 2.2 + Math.sin(a) * 1.2;
    const z = -20.5 + Math.cos(a * 0.8) * 1.0;
    const c = ch(x, z, Math.cos(a) > 0 ? PI / 2 : -PI / 2, 1.6, a * 4);
    out.push({ id: `j${i}`, role: "eleve", v: i + 4, p: c.p, ry: c.ry, ech: 0.66, pose: marche(c.phase, 1.5), face: F("joie", "haut", "rire", [0, 0], ["joues"]), ouv: 0, fleurs: fleursDe(200 + i, 1).map((x) => ({ ...x, k: "paquerette" as Genre, c: "#F7F5EF" })) });
  }
  return out;
}
function mairie(d: DonneesF, T: number): Act[] {
  const e = E(d);
  if (T < e.eleves) return [];
  const out: Act[] = [];
  const bond = 1 + 0.16 * Math.max(0, sursaut(T, e.haie + 0.1, 12, 0.2));
  out.push({
    id: "maire",
    role: "maire",
    v: 0,
    p: MAIRE,
    ry: -PI / 2,
    pose: tete(avecBras(debout(T, 5), T > e.maire ? G.leve(0.5 + 0.2 * Math.sin(T * 3)) : G.hanche(), G.hanche()), 0.1 * Math.sin(T * 1.3), -0.05),
    face: F("normal", "plat", "sourire", [0, 0], ["moustache"]),
    ouv: bavarde(T, e.maire - 0.1, e.ici - 0.2, 5),
    haie: bond,
  });
  // le public au pied du perron (applaudit)
  for (let i = 0; i < 5; i++) {
    const p: V3 = [11.7 - (i % 2) * 1.1, 0, i < 3 ? -2.6 - i * 1.15 : 2.6 + (i - 3) * 1.3];
    const clap = Math.abs(Math.sin(T * 9 + i));
    out.push({ id: `pub${i}`, role: i % 2 ? "parent" : "passant", v: 10 + i, p, ry: vers(p, MAIRE) , pose: avecBras(debout(T, i), G.clap(clap), G.clap(clap)), face: F("joie", "doux", "sourire", [0, -0.3]), ouv: 0, fleurs: fleursDe(300 + i) });
  }
  return out;
}

// ------------------------------------------------------------------ Le chapeau
/** Chapeau arraché (scène 4) : trajectoire libre (position, rotation), ou `null` s'il est sur la tête / hors champ. */
export function chapeauLibre(d: DonneesF, T: number, lieu: number): { p: V3; r: V3 } | null {
  const e = E(d);
  if (lieu === 0 && T > e.arrache + 0.12 && T < e.s6) {
    const a = T - (e.arrache + 0.12);
    const p0: V3 = [GRILLE_MERE[0] - 0.05, 2.95, GRILLE_MERE[2] + 0.05];
    const v: V3 = [-2.7, 3.3, 1.3];
    const y = p0[1] + v[1] * a - 4.6 * a * a;
    if (y > 0.06) return { p: [p0[0] + v[0] * a, y, p0[2] + v[2] * a], r: [0.9 * a + 0.4 * Math.sin(a * 7), 4.2 * a, -0.7 * a] };
    const tl = (v[1] + Math.sqrt(v[1] * v[1] + 4 * 4.6 * (p0[1] - 0.06))) / (2 * 4.6);
    const g = Math.min(0.5, a - tl);
    return { p: [p0[0] + v[0] * tl - 0.6 * g, 0.06, p0[2] + v[2] * tl + 0.3 * g], r: [0, 4.2 * tl + g, 0] };
  }
  if (lieu === 3 && T < e.porte8 + 0.85) {
    // posé sur la commode, à côté du vase ; la mère le reprend
    const k = lisse(k01(T, e.porte8 - 0.05, e.porte8 + 0.85));
    const repos: V3 = [-0.55, 1.08, -3.85];
    const m = mereChambre(d, T);
    const tete: V3 = [m.p[0], m.p[1] + 2.75, m.p[2]];
    const p = repos.map((v, i) => mel(v, tete[i], k)) as V3;
    p[1] += 0.6 * Math.sin(PI * k);
    return { p, r: [0, mel(0.3, m.ry, k), 0] };
  }
  return null;
}

// ------------------------------------------------------------------ Scènes 3-4 : devant la grille
/** Enfants et parents devant la grille : position de départ, puis recul (« toute l'école recule »). */
const ATTROUPEMENT: Array<{ p: V3; role: Role; ech: number }> = [];
for (let i = 0; i < 9; i++) {
  const a = -1.15 + (i / 8) * 2.3 + (alea(i * 3.1) - 0.5) * 0.12;
  const r = 3.4 + alea(i * 5.3) * 1.3;
  ATTROUPEMENT.push({ p: [GRILLE_MERE[0] + Math.sin(a) * r, 0, GRILLE_MERE[2] + Math.cos(a) * r], role: "eleve", ech: 0.66 + 0.06 * alea(i * 7.7) });
}
ATTROUPEMENT.push({ p: [GRILLE_MERE[0] - 5.4, 0, GRILLE_MERE[2] + 3.1], role: "parent", ech: 1 });
ATTROUPEMENT.push({ p: [GRILLE_MERE[0] + 5.2, 0, GRILLE_MERE[2] + 2.6], role: "parent", ech: 1 });
ATTROUPEMENT.push({ p: [GRILLE_MERE[0] + 3.6, 0, GRILLE_MERE[2] + 5.6], role: "passant", ech: 1 });
// quelques élèves derrière la grille, dans la cour
ATTROUPEMENT.push({ p: [-2.6, 0, -13.6], role: "eleve", ech: 0.68 });
ATTROUPEMENT.push({ p: [3.4, 0, -13.4], role: "eleve", ech: 0.7 });
ATTROUPEMENT.push({ p: [5.6, 0, -14.1], role: "eleve", ech: 0.66 });

export function mereGrille(d: DonneesF, T: number): Chemin {
  const e = E(d);
  // elle arrive au portail avec son fils (scène 3 : « on l'appelle la jardinière »), puis s'arrête
  const k = k01(T, e.ecole - 1.2, e.ecole + 0.9);
  const z = mel(GRILLE_MERE[2] + 2.4, GRILLE_MERE[2], k);
  return ch(GRILLE_MERE[0], z, 0, k > 0 && k < 1 ? 0.9 : 0, z * 2.4);
}
export function narrGrille(d: DonneesF, T: number): Chemin {
  const e = E(d);
  const k = k01(T, e.ecole - 1.2, e.ecole + 0.9);
  const z = mel(GRILLE_NARR[2] + 2.4, GRILLE_NARR[2], k);
  // pour arracher le chapeau, il se tourne vers elle et s'approche d'un pas
  const kA = k01(T, e.arrache - 0.55, e.arrache - 0.05);
  const x = mel(GRILLE_NARR[0], GRILLE_NARR[0] + 0.45, kA);
  const ry = mel(-0.05, PI / 2 - 0.25, kA);
  return ch(x, z, ry, k > 0 && k < 1 ? 0.9 : kA > 0 && kA < 1 ? 0.6 : 0, z * 2.4 + x);
}
function grille(d: DonneesF, T: number): Act[] {
  const e = E(d);
  const out: Act[] = [];
  // ---- la mère
  const m = mereGrille(d, T);
  const chapeau = T < e.arrache + 0.12;
  const kTete = k01(T, e.arrache + 0.15, e.arrache + 0.5) * (1 - k01(T, e.jardin - 0.4, e.jardin + 0.4));
  let pose = enMarche(m, T, 5);
  let face: Face = F("bas", "doux", "doux", [0, 0.3], ["rides", "cernes"]);
  if (T > e.ecole && T < e.s4) face = F("bas", "triste", "doux", [0.5, 0.4], ["rides", "cernes"]);
  if (T > e.arrache + 0.1) {
    pose = avecBras(pose, mixM(pose.bd, G.tete(0.2), kTete), mixM(pose.bg, G.tete(0.1), kTete));
    face = T < e.jardin ? F("grand", "inquiet", "o", [0, -0.2], ["rides", "cernes", "rougeur"]) : T < e.s5 + 4 ? F("bas", "triste", "pince", [-0.4, 0.4], ["rides", "cernes"]) : T < e.pourMoi - 0.2 ? F("bas", "triste", "doux", [-0.6, 0.3], ["rides", "cernes", "larme"]) : F("normal", "doux", "sourire", [-0.7, 0.1], ["rides", "cernes", "larme"]);
    if (T > e.pourMoi - 0.3) pose = tete(pose, -0.35, 0.05);
  }
  out.push({ id: "mere", role: "mere", v: 0, p: m.p, ry: m.ry, pose, face, ouv: 0, chapeau, jardin: chapeau ? 0 : 1 });
  // ---- le narrateur
  const n = narrGrille(d, T);
  let pn = enMarche(n, T, 1, 0.9);
  let fn: Face = F("bas", "triste", "ferme", [0, 0.3]);
  if (T > e.s4 - 0.3 && T < e.grille) fn = F("bas", "colere", "pince", [0.6, 0.5], ["rougeur"]);
  else if (T >= e.grille && T < e.arrache - 0.1) fn = F("plisse", "colere", "pince", [0.8, -0.3], ["rougeur"]);
  // arrache : bras levé vers le chapeau, puis tiré vers l'arrière
  const kL = k01(T, e.arrache - 0.35, e.arrache + 0.05);
  const kT = k01(T, e.arrache + 0.05, e.arrache + 0.3) * (1 - k01(T, e.recule, e.recule + 0.6));
  if (kL > 0) pn = avecBras(pn, mixM(mixM(pn.bd, [-2.75, -0.2, -0.3], kL), [-2.2, 0.55, -0.2], kT), undefined);
  if (T > e.arrache) fn = T < e.jardin + 0.6 ? F("grand", "haut", "o", [0.8, -0.7]) : T < e.tous - 0.2 ? F("grand", "inquiet", "o", [0.8, -0.8]) : F("normal", "triste", "triste", [0.8, -0.5], ["larme"]);
  if (T > e.arrache) pn = tete(pn, 0.15, -0.35);
  out.push({ id: "narr", role: "narr", v: 0, p: n.p, ry: n.ry, ech: ECH_NARR, pose: pn, face: fn, ouv: 0 });
  // ---- l'attroupement : moqueries (« la jardinière »), puis recul et stupeur
  ATTROUPEMENT.forEach((a, i) => {
    const cour = a.p[2] < -12;
    const versMere = vers(a.p, GRILLE_MERE);
    const tR = e.recule + 0.04 * i;
    const kR = k01(T, tR, tR + 0.75);
    const dx = Math.sin(versMere);
    const dz = Math.cos(versMere);
    const recul = cour ? 0.8 : 1.6 + 0.4 * alea(i);
    const p: V3 = [a.p[0] - dx * recul * kR, 0, a.p[2] - dz * recul * kR];
    const moque = T > e.ecole - 0.2 && T < e.arrache + 0.1;
    const rit = moque && T > e.jardiniere - 0.5;
    let pose = debout(T, i);
    if (moque && i % 3 !== 2) pose = avecBras(pose, G.pointe(0.1 * Math.sin(T * 7 + i)), i % 2 ? G.bouche() : undefined);
    if (kR > 0 && kR < 1) pose = { ...marche(-kR * 9 + i, 0.8), bd: [-1.0, -0.4, -0.6], bg: [-1.0, -0.4, -0.6] };
    if (T > tR + 0.75) pose = avecBras(debout(T, i), i % 2 ? G.bouche() : [-0.9, -0.2, -1.4], [-0.9, -0.2, -1.4]);
    let face: Face = F("normal", "plat", "ferme", [0, 0], a.role === "eleve" ? ["joues"] : []);
    if (moque) face = rit ? F("plisse", "haut", "rire", [0, 0], ["joues"]) : F("normal", "haut", "sourire", [0, 0], ["joues"]);
    if (T > e.arrache + 0.2) face = T < e.jardin ? F("grand", "haut", "o", [0, -0.4]) : F("grand", "haut", "o", [0, -0.7], ["joues"]);
    out.push({ id: `g${i}`, role: a.role, v: i + 20, p, ry: versMere, ech: a.ech, pose: tete(pose, 0, T > e.arrache ? -0.25 : 0), face, ouv: rit ? bavarde(T, e.jardiniere - 0.5, e.arrache, i) : 0, fleurs: a.role === "eleve" ? fleursDe(400 + i, 1 + (i % 2)).map((x) => ({ ...x, k: "paquerette" as Genre, c: "#F7F5EF" })) : fleursDe(500 + i, 2) });
  });
  return out;
}

// ------------------------------------------------------------------ Scène 3 : la cuisine
function cuisine(d: DonneesF, T: number): Act[] {
  const e = E(d);
  const out: Act[] = [];
  // la mère, de l'autre côté de la table : elle rempote (mains dans la terre), sous son immense chapeau
  const tr = T > e.mains - 0.4 ? 1 : 0;
  const pm = { ...debout(T, 5), torse: 0.22 + 0.04 * Math.sin(T * 3), bd: [-1.05 + 0.08 * Math.sin(T * 6), -0.25, -0.55] as Mb, bg: [-1.0 - 0.08 * Math.sin(T * 6), -0.25, -0.6] as Mb, tete: [0, 0.32, 0] as [number, number, number] };
  out.push({ id: "mere", role: "mere", v: 0, p: [-0.15, 0, -0.95], ry: 0.05, pose: T > e.matin - 0.2 ? pm : tete(debout(T, 5), 0.3, 0.1), face: T > e.matin - 0.2 ? F("bas", "doux", "doux", [0, 0.7], ["rides", "cernes"]) : F("normal", "doux", "sourire", [0.6, 0.1], ["rides", "cernes"]), ouv: 0, chapeau: true, jardin: 0, terre: tr > 0 });
  // le narrateur : passe la main sur son crâne lisse, fier
  const kM = fen(T, e.s3 - 0.1, e.s3 + 0.4, e.jamais - 0.2, e.jamais + 0.2);
  const pn = avecBras(debout(T, 1), mixM(debout(T, 1).bd, G.tete(0.3), kM), undefined);
  const fn = T < e.jamais ? F("normal", "doux", "sourire", [0, -0.6], ["joues"]) : T < e.mere3 ? F("joie", "haut", "sourire", [0, 0], ["joues"]) : F("normal", "plat", "ferme", [-0.8, 0.1]);
  out.push({ id: "narr", role: "narr", v: 0, p: [2.3, 0, 1.9], ry: PI + 0.75, ech: ECH_NARR, pose: tete(pn, T > e.mere3 ? 0.45 : 0, T > e.mere3 ? 0.05 : -0.08), face: fn, ouv: 0 });
  return out;
}

// ------------------------------------------------------------------ Scènes 6-7 : la chambre du narrateur (nuit)
/** Les trois petites fleurs qui ont poussé sur la tête du narrateur (couleurs), coupées une à une. */
export const FLEURS_NARR: Array<Omit<Fl, "g">> = [
  { k: "petite", c: "#E0475A", x: -0.18, z: 0.1, h: 0.42, r: 0.3 },
  { k: "petite", c: "#F2C230", x: 0.06, z: -0.05, h: 0.5, r: -0.05 },
  { k: "petite", c: "#8E5BC9", x: 0.24, z: 0.16, h: 0.4, r: -0.35 },
];
export function coupees(d: DonneesF, T: number): number {
  const e = E(d);
  return (T > e.c1 ? 1 : 0) + (T > e.c2 ? 1 : 0) + (T > e.c3 ? 1 : 0);
}
/** Durée de la chute d'une fleur coupée, de la tête de l'enfant à la main gauche de la mère (s). */
export const CHUTE = 0.55;
/** Fleurs coupées en train de tomber : indice et avancement 0..1. */
export function chutes(d: DonneesF, T: number): Array<{ i: number; u: number }> {
  const e = E(d);
  return [e.c1, e.c2, e.c3].map((tc, i) => ({ i, u: (T - tc) / CHUTE })).filter((x) => x.u >= 0 && x.u < 1);
}
/** Le narrateur couché : racine (pieds) telle que sa tête soit sur l'oreiller. */
export const NARR_LIT: V3 = [TETE_LIT[0], LIT.h + 0.5, TETE_LIT[2] + 2.35 * ECH_NARR];
export function mereNuit(d: DonneesF, T: number): Chemin {
  const e = E(d);
  const a: V3 = [5.5, 0, 1.45];
  const b: V3 = [1.4, 0, -1.2];
  const c: V3 = [-1.2, 0, -3.6];
  const k1 = k01(T, e.maman - 0.35, e.ciseaux - 0.2);
  const k2 = k01(T, e.ciseaux - 0.2, e.penche + 0.1);
  if (k1 < 1) return { p: [mel(a[0], b[0], k1), 0, mel(a[2], b[2], k1)], ry: vers(a, b), vit: k1 > 0 ? 0.5 : 0, phase: k1 * 14 };
  const p: V3 = [mel(b[0], c[0], k2), 0, mel(b[2], c[2], k2)];
  return { p, ry: mel(vers(b, c), -PI / 2 - 0.25, k01(T, e.penche - 0.4, e.penche + 0.2)), vit: k2 < 1 ? 0.5 : 0, phase: 14 + k2 * 10 };
}
function chambre(d: DonneesF, T: number): Act[] {
  const e = E(d);
  const out: Act[] = [];
  // ---- le narrateur, couché sur le dos (pieds vers +z), yeux ouverts puis faisant semblant de dormir (un œil entrouvert)
  const n = coupees(d, T);
  const fleurs: Fl[] = FLEURS_NARR.slice(n).map((x) => ({ ...x, g: 1 }));
  let face: Face = F("normal", "inquiet", "ferme", [0, -0.9]);
  if (T > e.grince - 0.1) face = F("ferme", "plat", "ferme");
  if (T > e.mesMensonges - 0.15 && T < e.depuis + 0.6) face = F("clin", "inquiet", "pince", [0.6, -0.3]);
  if (T > e.pourQue - 0.2) face = F("clin", "triste", "pince", [0.6, -0.3], ["larme"]);
  const roul = T < e.grince ? 0.25 * Math.sin(T * 0.8) : 0;
  out.push({ id: "narr", role: "narr", v: 0, p: NARR_LIT, ry: 0, rx: -PI / 2, ech: ECH_NARR, pose: { ...debout(T, 1), bg: [0.1, 0.15, -0.1], bd: [0.1, 0.15, -0.1], tete: [roul, 0, 0] }, face, ouv: 0, fleurs });
  // ---- la mère : entre sur la pointe des pieds, ciseaux à la main, se penche, coupe
  if (T > e.maman - 0.4) {
    const m = mereNuit(d, T);
    let pose: Pose = m.vit > 0 ? { ...marche(m.phase, 0.55), y: 0.06, torse: 0.12 } : debout(T, 5);
    pose = avecBras(pose, [-0.45, -0.1, -1.2], [-0.4, 0.25, -0.5]);
    const kP = k01(T, e.penche - 0.3, e.penche + 0.6);
    // couper : la main droite (ciseaux) va au-dessus de la tête de l'enfant, petits gestes à chaque coupe
    const snip = Math.max(0, sursaut(T, e.c1 - 0.1, 18, 0.12), sursaut(T, e.c2 - 0.1, 18, 0.12), sursaut(T, e.c3 - 0.1, 18, 0.12));
    // elle s'agenouille au bord du lit (sa tête fleurie reste en retrait de l'oreiller)
    // (bras droit réglé numériquement : le sécateur arrive au pied des fleurs, ≈ [-2.01, 1.57, -4.21] ; buste droit pour que son jardin ne couvre pas l'enfant)
    pose = mixP(pose, { ...debout(T, 5), y: -0.55, torse: 0.06, tete: [0, 0.4, 0], bd: [-1.9 + 0.08 * snip, -0.3, 0.1], bg: [-0.9, -0.2, -0.9], jg: [-0.2, 0.05, 1.75], jd: [-0.15, 0.05, 1.75] }, kP);
    let fm: Face = F("normal", "doux", "pince", [0, 0.2], ["rides", "cernes"]);
    if (T > e.penche - 0.2) fm = F("bas", "doux", "doux", [0, 0.8], ["rides", "cernes"]);
    if (T > e.pourQue - 0.25) fm = F("bas", "doux", "sourire", [0, 0.8], ["rides", "cernes", "larme"]);
    const ouvre = T < e.coupe ? 0.2 : Math.max(0, ...[e.c1, e.c2, e.c3].map((tc) => (T > tc - 0.35 && T < tc ? (T - (tc - 0.35)) / 0.35 : 0)));
    const recues = [e.c1, e.c2, e.c3].filter((tc) => T >= tc + CHUTE).length;
    out.push({ id: "mere", role: "mere", v: 0, p: m.p, ry: m.ry, pose, face: fm, ouv: 0, jardin: 1, tient: "ciseaux", ouvre, nb: recues });
  }
  return out;
}
void CHEVET;

// ------------------------------------------------------------------ Scènes 7-8 : la chambre de la mère (le vase)
/** Où le fils s'arrête pour prendre la main de sa mère (chambre de la mère). */
const FILS_FIN: V3 = [0.3, 0, -2.6];
export function mereChambre(d: DonneesF, T: number): Chemin {
  const e = E(d);
  // elle entre et va au vase (« elle a gardé tous les miens »), puis se tourne vers son fils (« porté tous les siens »)
  const a: V3 = [2.2, 0, 1.6];
  // elle s'arrête à gauche du vase et lui fait face (de profil pour la caméra), puis se tourne vers son fils
  const b: V3 = [-0.6, 0, -3.3];
  const k = k01(T, e.garde - 1.7, e.garde - 0.1);
  const p: V3 = [mel(a[0], b[0], k), 0, mel(a[2], b[2], k)];
  const kV = k01(T, e.garde - 0.3, e.garde + 0.1);
  const kT = k01(T, e.porte8 + 0.5, e.porte8 + 1.2);
  const ryV = vers(b, VASE);
  const melA = (x: number, y: number, k: number) => x + Math.atan2(Math.sin(y - x), Math.cos(y - x)) * k;
  return { p, ry: melA(melA(vers(a, b), ryV, kV), vers(b, FILS_FIN), kT), vit: k > 0 && k < 1 ? 0.7 : 0, phase: k * 12 };
}
function chambreMere(d: DonneesF, T: number): Act[] {
  const e = E(d);
  const out: Act[] = [];
  if (T < e.garde - 1.7) return out;
  const m = mereChambre(d, T);
  const chapeau = T > e.porte8 + 0.85;
  const kPose = k01(T, e.garde - 0.1, e.garde + 0.3) * (1 - k01(T, e.porte8 - 0.2, e.porte8));
  const kHat = fen(T, e.porte8 - 0.1, e.porte8 + 0.2, e.porte8 + 0.8, e.porte8 + 1.1);
  let pose = m.vit > 0 ? marche(m.phase, 0.7) : debout(T, 5);
  pose = avecBras(pose, mixM(mixM(pose.bd, [-1.25, -0.1, -0.5], kPose), G.tete(0.1), kHat), mixM(pose.bg, G.tete(0.05), kHat));
  const kMain = k01(T, e.porte8 + 1.0, e.porte8 + 1.6);
  if (kMain > 0) pose = avecBras(pose, undefined, mixM(pose.bg, [-0.45, 0.35, -0.25], kMain));
  const fm = T < e.porte8 ? F("bas", "doux", "doux", [0, 0.6], ["rides", "cernes"]) : F("normal", "doux", "sourire", [0.6, 0.3], ["rides", "cernes", "larme"]);
  out.push({ id: "mere", role: "mere", v: 0, p: m.p, ry: m.ry, pose: tete(pose, T > e.porte8 + 0.9 ? 0.3 : 0, T < e.porte8 ? 0.35 : 0.1), face: fm, ouv: 0, chapeau, jardin: chapeau ? 0 : 1, tient: T < e.garde + 0.2 ? "bouquet" : undefined, nb: 3 });
  // le narrateur, sur le seuil, puis il vient lui prendre la main
  const kN = k01(T, e.porte8 + 0.2, e.porte8 + 1.3);
  const pN: V3 = [mel(3.2, FILS_FIN[0], kN), 0, mel(1.2, FILS_FIN[2], kN)];
  let pn = kN > 0 && kN < 1 ? marche(kN * 10, 0.8) : debout(T, 1);
  pn = avecBras(pn, mixM(pn.bd, [-0.5, -0.35, -0.25], k01(T, e.porte8 + 1.0, e.porte8 + 1.6)), undefined);
  const fn = T < e.porte8 ? F("normal", "triste", "pince", [-0.6, 0], ["larme"]) : F("normal", "doux", "sourire", [-0.8, -0.4], ["larme"]);
  out.push({ id: "narr", role: "narr", v: 0, p: pN, ry: kN < 1 ? vers(pN, m.p) : -PI / 2 - 0.2, ech: ECH_NARR, pose: tete(pn, 0, -0.2), face: fn, ouv: 0 });
  return out;
}

// ------------------------------------------------------------------ Scène 8 (fin) : la rue en pente, le matin
export function marcheRue(d: DonneesF, T: number): number {
  const e = E(d);
  return RUE_MATIN[2] + 0.75 * Math.max(0, T - (e.abonne - 0.4));
}
function rueMatin(d: DonneesF, T: number): Act[] {
  const out: Act[] = [];
  const z = marcheRue(d, T);
  const ph = z * 2.5;
  const cm = ch(RUE_MATIN[0] + 0.55, z, 0, 0.75, ph);
  const cn = ch(RUE_MATIN[0] - 0.55, z + 0.05, 0, 0.75, ph + PI);
  const pm = avecBras(marche(cm.phase, 0.7), undefined, [-0.2, 0.35, -0.2]);
  const pn = avecBras(marche(cn.phase, 0.7), [-0.25, 0.4, -0.15], undefined);
  out.push({ id: "mere", role: "mere", v: 0, p: cm.p, ry: 0, pose: tete(pm, -0.3, 0), face: F("normal", "doux", "sourire", [-0.6, 0.2], ["rides"]), ouv: 0, chapeau: true, jardin: 0 });
  out.push({ id: "narr", role: "narr", v: 0, p: cn.p, ry: 0, ech: ECH_NARR, pose: tete(pn, 0.35, -0.1), face: F("joie", "doux", "sourire", [0.6, -0.3]), ouv: 0 });
  // quelques habitants du matin, plus haut dans la rue (fleurs sur la tête)
  for (let i = 0; i < 5; i++) {
    const zz = 44 + i * 3.4 - (i % 2 ? 0.6 : 0.45) * T * 0.3;
    const x = i % 2 ? RUE.x + 0.7 : -RUE.x - 0.7;
    const c = ch(x, zz, i % 2 ? PI : 0, 0.7, zz * 2.4 + i);
    out.push({ id: `r${i}`, role: i % 2 ? "parent" : "passant", v: 30 + i, p: c.p, ry: c.ry, pose: marche(c.phase, 0.8), face: F("normal", "plat", "sourire"), ouv: 0, fleurs: fleursDe(600 + i, 1 + (i % 3)) });
  }
  return out;
}

// ------------------------------------------------------------------ Scène 2 : le cabinet du dentiste
function cabinet(d: DonneesF, T: number): Act[] {
  const e = E(d);
  const out: Act[] = [];
  const t0 = e.mal - 0.32;
  const tul = pousse(T, t0, { k: "tulipe", c: "#D8283C", x: 0.02, z: 0.02, h: 0.62, r: 0.06 }, 0.6);
  const fraise = Math.sin(T * 40) * 0.02;
  out.push({
    id: "dentiste",
    role: "dentiste",
    v: 0,
    p: [0.55, 0, -1.45],
    ry: -0.25,
    pose: tete(avecBras({ ...debout(T, 2), torse: 0.22 }, [-1.25 + fraise, -0.1, -0.5], [-0.9, -0.3, -0.8]), 0, 0.12),
    face: T < t0 + 0.4 ? F("plisse", "doux", "sourire", [0, 0.3], ["rides"]) : F("grand", "haut", "grimace", [0, -0.9], ["rides", "sueur"]),
    ouv: bavarde(T, e.ca - 0.05, e.mal + 0.25, 3),
    tient: "fraise",
    fleurs: tul ? [tul] : [],
  });
  // le patient, terrifié dans le fauteuil (incliné), agrippé aux accoudoirs
  const pa = assis(T, 0.7, 1);
  out.push({ id: "patient", role: "patient", v: 0, p: [0, 0.02, 0.3], ry: 0.1, rx: -0.42, pose: { ...pa, bg: [-0.25, 0.4, -0.9], bd: [-0.25, 0.4, -0.9], tete: [0.25, 0.1, 0] }, face: F("grand", "inquiet", "o", [0.8, -0.3], ["sueur"]), ouv: 0 });
  return out;
}

// ------------------------------------------------------------------ Le vase (scènes 7-8) : petites fleurs coupées, accumulées depuis toujours
export type FleurVase = { p: V3; dir: V3; h: number; k: Genre; c: string; etiq?: number };
let memoVase: FleurVase[] | null = null;
/** Fleurs du vase (repère monde) : un bouquet qui déborde (tiges inclinées vers l'extérieur), des fleurs tombées sur la commode ; trois fleurs « héros » à étiquette devant. */
export function fleursVase(): FleurVase[] {
  if (memoVase) return memoVase;
  const out: FleurVase[] = [];
  const [vx, vy, vz] = VASE;
  const col = ["#E0475A", "#F2C230", "#8E5BC9", "#F08AB0", "#F7F5EF", "#F08A3C", "#4C8BD6"];
  for (let i = 0; i < 150; i++) {
    const a = alea(i * 1.37) * PI * 2;
    const r = Math.sqrt(alea(i * 2.71)) * 0.17;
    const tilt = 0.12 + 0.75 * alea(i * 3.9) ** 0.7;
    const dir: V3 = [Math.cos(a) * Math.sin(tilt), Math.cos(tilt), Math.sin(a) * Math.sin(tilt)];
    out.push({ p: [vx + Math.cos(a) * r, vy + 0.62, vz + Math.sin(a) * r], dir, h: 0.35 + 0.42 * alea(i * 5.3), k: alea(i * 7.1) > 0.25 ? "petite" : "fleur", c: col[i % col.length] });
  }
  // débordement : fleurs tombées sur la commode et au pied
  for (let i = 0; i < 46; i++) {
    const a = alea(i * 8.3 + 1) * PI * 2;
    const r = 0.38 + alea(i * 6.1) * 0.55;
    const sol = i > 30;
    const x = vx + Math.cos(a) * r * (sol ? 1.6 : 1);
    const z = Math.min(vz + 0.55, vz + Math.sin(a) * r * 0.6 + 0.1);
    out.push({ p: [x, sol ? 0.03 : vy + 0.02, sol ? -2.35 + alea(i) * 0.7 : z], dir: [Math.cos(a + 1), 0.08, Math.sin(a + 1)], h: 0.3 + 0.2 * alea(i), k: "petite", c: col[(i * 3) % col.length] });
  }
  // les trois héros (étiquettes de la scène 8), devant, inclinés vers la caméra
  const H: Array<[number, number, number]> = [[-0.5, 1.12, 0.9], [0.02, 1.26, 0.85], [0.5, 1.06, 0.9]];
  H.forEach(([dx, h, tz], i) => {
    const dir: V3 = [dx * 0.6, 0.5, tz];
    const n = Math.hypot(...dir);
    out.push({ p: [vx + dx * 0.4, vy + 0.62, vz + 0.1], dir: [dir[0] / n, dir[1] / n, dir[2] / n], h, k: "petite", c: FLEURS_NARR[i].c, etiq: i });
  });
  return (memoVase = out);
}
/** Sommet de la tige d'une fleur du vase. */
export const bout = (fv: FleurVase): V3 => [fv.p[0] + fv.dir[0] * fv.h, fv.p[1] + fv.dir[1] * fv.h, fv.p[2] + fv.dir[2] * fv.h];

// ------------------------------------------------------------------ Étiquettes du jardin (repère de la tête `H` de la mère)
/** Matrice d'une tige héros à étiquette. */
export function tigeHeros(H: M4, i: number): M4 {
  const e = ETIQ_MERE[i];
  return tr(H, [e.x, 0.96, e.z], [0.45, 0, e.r]);
}
/** Repère de l'étiquette héros i : elle pend sous la fleur, tournée vers l'avant et un peu vers le haut (annule l'inclinaison de la tige). */
export function repereEtiquette(H: M4, i: number): M4 {
  const e = ETIQ_MERE[i];
  return tr(tigeHeros(H, i), [0.02, e.h * 0.6, 0.1], [-0.3, 0, -e.r]);
}
/** Centre (monde), normale et « haut » de l'étiquette héros i. */
export function etiquetteMonde(H: M4, i: number): { c: V3; n: V3; up: V3 } {
  const M = repereEtiquette(H, i);
  const c = pt(M, [0, 0, 0]);
  const n = pt(M, [0, 0, 1]);
  const u = pt(M, [0, 1, 0]);
  return { c, n: [n[0] - c[0], n[1] - c[1], n[2] - c[2]], up: [u[0] - c[0], u[1] - c[1], u[2] - c[2]] };
}

export { borne, lisse, mel };

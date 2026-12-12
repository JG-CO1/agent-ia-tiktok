/**
 * « Poirville » (humour) — l'histoire, image par image. Fichier PUR (aucun DOM, aucun tsx) : chargé aussi par node pour les sons.
 * Copié de « bourgoui » puis adapté. TOUT est calé sur les mots de la voix : `t(d, scène, k)` = début RÉEL (piste audio) du mot k de la scène
 * (`debut - decalage_mots`) ; `cut(d, scène, k)` = instant de la coupe d'un plan qui démarre sur ce mot (minutage brut − 0,06 s) : les
 * téléportations d'un décor à l'autre se font exactement sur une coupe. Aucun temps fixe.
 * Quatre décors, éloignés les uns des autres dans le même monde (comme des plateaux de tournage) :
 *   0 la place de Poirville (mairie à balcon, panneau du RÈGLEMENT) ; 1 la rue pavée (boulangerie, maison du héros, restaurant, la fanfare,
 *   l'amende, la course) ; 2 le bureau du maire (gros bouton rouge « POIRE MAXIMUM ») ; 3 le marché (magasin « POIRES DU MAIRE », échoppe
 *   « ANTI-POIRE EXPRESS »).
 * Règle d'honneur : la blague vise l'obsession du maire (ses accessoires : chapeau à poire, broche, mégaphone) et la bureaucratie ; aucun
 * personnage n'a une silhouette de poire, personne n'est moqué pour son corps. Les seules poires sont des fruits et des robots-alarmes.
 */
import type { Minutage, RecitBlocs } from "../../decoupage";
import type { DonneesConte } from "../lib";
import { PI, alea, applaudit, assis, borne, bravo, centreTete, course, debout, fen, k01, lisse, marche, mel, mixM, mixP, pt, presente, squelette, tend, type Pose, type V3 } from "./poses";

export type Rep = { qui: string; scene: number; debut: number; fin: number; mot0: number; mot1: number };
export type DonneesB = DonneesConte & {
  rep: Rep[];
  mots: Minutage["mots"];
  /** retard de la piste audio sur le minutage (s) */
  dec: number;
  /** [début réel, fin réelle] de chaque mot, par scène */
  mw: Array<Array<[number, number]>>;
  /** début BRUT (minutage) de chaque mot, par scène */
  mr: number[][];
  e: Ev;
};
export const R = (c: { data: unknown }) => c.data as DonneesB;
type Mw = { mw: DonneesB["mw"] };
export const t = (d: Mw, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[0] ?? 0;
export const f = (d: Mw, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[1] ?? 0;
/** Instant de la coupe d'un plan qui démarre sur le mot k de la scène s (decoupage : minutage brut − 0,06). */
export const AVANCE = 0.06;
const cutR = (mr: number[][], s: number, k: number) => (mr[s]?.[Math.min(k, (mr[s]?.length ?? 1) - 1)] ?? 0) - AVANCE;

export function completer(base: DonneesConte, r: RecitBlocs, m: Minutage): DonneesB {
  const dec = -((r as unknown as { decalage_mots?: number }).decalage_mots ?? 0);
  const mw: DonneesB["mw"] = m.scenes.map(() => []);
  const mr: number[][] = m.scenes.map(() => []);
  for (const w of m.mots) {
    (mw[w.scene] ??= []).push([w.debut + dec, w.fin + dec]);
    (mr[w.scene] ??= []).push(w.debut);
  }
  const rep = ((m as unknown as { repliques?: Rep[] }).repliques ?? []) as Rep[];
  const fin = Math.max(base.fin, m.duree + ((r as unknown as { queue?: number }).queue ?? 0));
  return { ...base, fin, rep, mots: m.mots, dec, mw, mr, e: evenements({ mw }, mr) };
}

// ------------------------------------------------------------------ Décors (origines)
export const LIEUX: V3[] = [
  [0, 0, 0],
  [70, 0, 0],
  [-70, 0, 0],
  [0, 0, 75],
];
/** Point d'un décor (coordonnées locales → monde). */
export const L = (lieu: number, x: number, y: number, z: number): V3 => [LIEUX[lieu][0] + x, LIEUX[lieu][1] + y, LIEUX[lieu][2] + z];
/** Décor d'un point du monde. */
export const lieuDe = (p: V3) => (p[0] > 40 ? 1 : p[0] < -40 ? 2 : p[2] > 45 ? 3 : 0);

/** La place : façade de la mairie, balcon (dalle à 3,4), panneau du règlement sous le balcon, sur deux poteaux. */
export const MAIRIE_Z = -13;
export const BALCON = { y: 3.4, z0: MAIRIE_Z, z1: -11.2, l: 5.2 };
export const MAIRE_BALCON: V3 = [0, BALCON.y, -12.05];
export const PANNEAU = { p: [0, 1.75, -10.75] as V3, l: 4.6, h: 2.3 };
/** La rue (décor 1) : façades au nord (z = -6). */
export const BOUL = { x: -14, vitrine: [-14.45, -4.4] as [number, number], boulanger: [-15.45, -4.4] as [number, number], heros: [-13.25, -4.3] as [number, number] };
export const RESTO = { x: 8, pupitre: [9.2, -3.95] as [number, number], serveur: [9.2, -4.75] as [number, number] };
export const MAISON_X = -3;
/** Le bureau (décor 2) : bureau en bois, plateau à 1,15 ; le gros bouton rouge sous cloche, au coin avant droit. */
export const BUREAU = { z: -1.8, h: 1.15, l: 2.8, p: 1.1 };
export const BOUTON: V3 = L(2, 0.9, BUREAU.h, -1.47);
export const BOUTON_H = 0.24;
/** Le marché (décor 3). */
export const MAGASIN_Z = -8;
export const ECHOPPE = { x: 8.6, z: -1.0, l: 2.8, h: 1.1 };

// ------------------------------------------------------------------ Événements
export type Ev = ReturnType<typeof evenements>;
export function evenements(d: Mw, mr: number[][]) {
  const T = (s: number, k: number) => t(d, s, k);
  const Fi = (s: number, k: number) => f(d, s, k);
  const C = (s: number, k: number) => cutR(mr, s, k);
  const e = {
    // S0 — la règle
    dans: T(0, 0),
    maire0: T(0, 4),
    interdit0: T(0, 6),
    poire0: T(0, 11),
    bonjour0: T(0, 13),
    poire0b: T(0, 14),
    chers: T(0, 15),
    finS0: Fi(0, 17),
    // S1 — la correction
    bonjour1: T(1, 0),
    non1: T(1, 4),
    on1: T(1, 6),
    bonjourP: T(1, 9),
    poire1: T(1, 10),
    tu1: T(1, 11),
    poire1b: T(1, 14),
    recommence: T(1, 15),
    finS1: Fi(1, 15),
    // S2 — jour 1, la boulangerie
    jour1: T(2, 0),
    bonjour2: T(2, 2),
    pain2: T(2, 6),
    choco2: T(2, 8),
    alarme2: T(2, 9),
    poire2: T(2, 11),
    finS2: Fi(2, 13),
    // S3 — l'agent
    infraction: T(3, 0),
    vous3: T(3, 2),
    poire3: T(3, 5),
    // S4 — jour 2
    jour2: T(4, 0),
    bonjour4: T(4, 2),
    une4: T(4, 5),
    poire4: T(4, 6),
    enfin4: T(4, 7),
    un4: T(4, 8),
    choco4: T(4, 11),
    alarme4: T(4, 13),
    // S5 — les scooters
    vous5: T(5, 0),
    choco5: T(5, 3),
    sans5: T(5, 4),
    fruitiere: T(5, 6),
    // S6 — jour 3, le téléphone
    jour3: T(6, 0),
    allo: T(6, 2),
    table: T(6, 7),
    deux6: T(6, 9),
    poires6: T(6, 10),
    // S7 — le restaurant
    felicit: T(7, 0),
    vous7: T(7, 2),
    huitc: T(7, 5),
    client: T(7, 6),
    poire7: T(7, 7),
    // S8 — la fanfare
    toute8: T(8, 0),
    complet8: T(8, 5),
    il8: T(8, 7),
    fanfare: T(8, 12),
    // S9 — l'amende
    amende: T(9, 0),
    quarante: T(9, 2),
    poire9: T(9, 6),
    mais9: T(9, 7),
    serieux: T(9, 10),
    alarme9: T(9, 12),
    // S10 — jour 4, la course
    jour4: T(10, 0),
    alors10: T(10, 2),
    regler: T(10, 6),
    avec10: T(10, 9),
    poursuivi: T(10, 12),
    finS10: Fi(10, 15),
    // S11 — le bureau
    monsieur: T(11, 0),
    votre: T(11, 3),
    est11: T(11, 5),
    absurde11: T(11, 7),
    // S12 — le bouton rouge
    vous12: T(12, 0),
    absurde12: T(12, 3),
    sans12: T(12, 4),
    poire12: T(12, 6),
    // S13 — poire maximum
    etLa: T(13, 0),
    declenche: T(13, 3),
    protocole: T(13, 5),
    poire13: T(13, 6),
    maximum: T(13, 7),
    toutes: T(13, 8),
    ville13: T(13, 13),
    // S14 — l'invasion
    arretez: T(14, 0),
    poires14: T(14, 2),
    // S15 — les taxis
    attendez: T(15, 0),
    mais15: T(15, 1),
    adorent: T(15, 3),
    ils15: T(15, 6),
    taxis: T(15, 12),
    // S16 — le twist
    cetait: T(16, 0),
    campagne: T(16, 2),
    toute16: T(16, 5),
    pour16: T(16, 9),
    achetez: T(16, 14),
    finS16: Fi(16, 17),
    // S17 — Anti-Poire Express
    alors17: T(17, 0),
    ouvert: T(17, 2),
    que17: T(17, 5),
    bananes: T(17, 7),
    il17: T(17, 8),
    transforme: T(17, 10),
    et17: T(17, 16),
    ruine: T(17, 20),
    banane17: T(17, 23),
    // S18 — enfin une ville normale
    enfin18: T(18, 0),
    normale: T(18, 3),
    alarme18: T(18, 4),
    poire18: T(18, 6),
    etToi: T(18, 9),
    fin18: Fi(18, 19),
  };
  // coupes de plans où les personnages changent de décor
  const cuts = {
    scene: Array.from({ length: 19 }, (_, s) => C(s, 0) - 0.005),
    s13place: C(13, 8),
    s17maire: C(17, 16),
    s18final: C(18, 9),
  };
  // le coude heurte le bouton : pendant l'insert (plan « POIRE » de la scène 12)
  const impact = e.poire12 + 0.12;
  return {
    ...e,
    cuts,
    impact,
    // l'explosion cartoon (le protocole se déclenche)
    boum: e.declenche + 0.08,
    // arrivées des poires-alarmes (elles roulent jusqu'au héros)
    arrivee2: e.alarme2 - 0.1,
    arrivee4: e.alarme4 - 0.1,
    arrivee9: e.alarme9 + 0.05,
    arrivee18: e.alarme18 - 0.05,
    // les scooters freinent
    scoot: C(5, 0) + 0.55,
    // l'amende se déroule
    deroule: e.amende + 0.25,
    // ballons, serpentins
    fete7: e.felicit - 0.05,
  };
}
/** Scène courante (selon les coupes de plans). */
export function sceneA(e: Ev, T: number): number {
  let s = 0;
  for (let i = 0; i < e.cuts.scene.length; i++) if (T >= e.cuts.scene[i]) s = i;
  return s;
}
/** Niveau d'alarme (0 à 4) : avertissement, sirène plus forte, plusieurs poires et agents, la ville envahie. */
export function niveau(e: Ev, T: number): number {
  const s = sceneA(e, T);
  if (s <= 1) return 0;
  if (s <= 3) return T >= e.alarme2 - 0.2 ? 1 : 0;
  if (s <= 5) return T >= e.alarme4 - 0.2 ? 2 : 0;
  if (s === 9) return T >= e.alarme9 - 0.1 ? 3 : 0;
  if (s === 10) return 3;
  if (s >= 13 && s <= 15) return 4;
  if (s === 18) return T >= e.alarme18 - 0.1 ? 1 : 0;
  return 0;
}

// ------------------------------------------------------------------ Voix
/** Bouche : 0 fermée, 1 ouverte, 2 grande, 3 énorme (cris). Ne s'anime QUE sur les répliques du personnage (et de ses mots `filtre`). */
export function parle(d: DonneesB, qui: string, T: number, filtre?: (scene: number, k: number) => boolean): 0 | 1 | 2 | 3 {
  const u = T - d.dec;
  for (const r of d.rep) {
    if (r.qui !== qui || u < r.debut - 0.02 || u > r.fin + 0.06) continue;
    for (let i = r.mot0; i <= r.mot1; i++) {
      const w = d.mots[i];
      if (!w || u < w.debut - 0.02 || u > w.fin + 0.04) continue;
      if (filtre) {
        const k = d.mots.slice(0, i).filter((x) => x.scene === w.scene).length;
        if (!filtre(w.scene, k)) return 0;
      }
      const ph = Math.floor((u - w.debut) * 9.5 + i * 1.7);
      if (/!/.test(w.texte) || /^[A-ZÉÈÊÀ]{3,}/.test(w.texte)) return ph % 3 === 0 ? 2 : 3;
      return ph % 3 === 0 ? 1 : 2;
    }
    return 0;
  }
  return 0;
}
/** Les mots que le héros dit À L'IMAGE (le reste est de la narration en voix off : bouche fermée). */
const DIT_HEROS: Array<[number, number, number]> = [
  [2, 2, 8],
  [4, 2, 12],
  [6, 2, 10],
  [9, 7, 11],
  [11, 0, 8],
  [14, 0, 3],
  [15, 0, 5],
  [18, 0, 3],
];
const ditHeros = (s: number, k: number) => DIT_HEROS.some(([a, b, c]) => a === s && k >= b && k <= c);

// ------------------------------------------------------------------ Visages et acteurs
export type Yeux = "normal" | "grand" | "rond" | "plisse" | "mifermes" | "ferme" | "joie" | "furie" | "points" | "tic" | "spirale" | "bas" | "etoiles";
export type Sourcils = "aucun" | "plat" | "colere" | "inquiet" | "haut" | "un_haut" | "fronces" | "doux";
export type Bouche = "droite" | "sourire" | "grand_sourire" | "grimace" | "o" | "dents" | "pince" | "smirk" | "beant" | "coin" | "tremble" | "croque";
export type Face = { yeux: Yeux; sourcils: Sourcils; bouche: Bouche; regard?: [number, number]; sueur?: boolean; veine?: boolean; larmes?: boolean; rose?: boolean; suie?: boolean; fontaine?: boolean };
type OptF = { sueur?: boolean; veine?: boolean; larmes?: boolean; rose?: boolean; suie?: boolean; fontaine?: boolean };
export const F = (yeux: Yeux, sourcils: Sourcils, bouche: Bouche, regard: [number, number] = [0, 0], o: OptF = {}): Face => ({ yeux, sourcils, bouche, regard, ...o });

export type Role = "heros" | "maire" | "agent" | "agent2" | "boulanger" | "serveur" | "villageois";
export type Tient = "rien" | "megaphone" | "telephone" | "painchoc" | "sifflet" | "amende" | "banane" | "bananeMangee" | "cagette";
export type Act = {
  id: string;
  role: Role;
  /** villageois : indice du costume */
  v?: number;
  p: V3;
  ry: number;
  rx?: number;
  ech?: number;
  pose: Pose;
  face: Face;
  ouv: number;
  rouge?: number;
  droite?: Tient;
  gauche?: Tient;
  /** agent : sur son scooter (indice) */
  scooter?: number;
  /** maire : chapeau haut-de-forme à poire porté */
  chapeau?: boolean;
};

// ------------------------------------------------------------------ Chemins (positions par images-clés, phase de marche = distance parcourue)
type KF = [number, number, number];
export type Chemin = { p: V3; d: number; v: number; dir: number };
export function chemin(kf: KF[], T: number, y = 0, doux = true): Chemin {
  let d = 0;
  for (let i = 0; i < kf.length - 1; i++) {
    const [t0, x0, z0] = kf[i];
    const [t1, x1, z1] = kf[i + 1];
    const l = Math.hypot(x1 - x0, z1 - z0);
    if (T < t0) return { p: [x0, y, z0], d, v: 0, dir: Math.atan2(x1 - x0, z1 - z0) };
    if (T <= t1) {
      const u = (T - t0) / Math.max(1e-4, t1 - t0);
      const k = doux ? lisse(u) : u;
      const v = doux ? (l * 6 * u * (1 - u)) / Math.max(1e-4, t1 - t0) : l / Math.max(1e-4, t1 - t0);
      return { p: [mel(x0, x1, k), y, mel(z0, z1, k)], d: d + l * k, v, dir: l > 1e-4 ? Math.atan2(x1 - x0, z1 - z0) : 0 };
    }
    d += l;
  }
  const z = kf[kf.length - 1];
  return { p: [z[1], y, z[2]], d, v: 0, dir: 0 };
}
const proche = (a: number, ref: number) => {
  let x = a;
  while (x - ref > PI) x -= 2 * PI;
  while (x - ref < -PI) x += 2 * PI;
  return x;
};
export const melA = (a: number, b: number, k: number) => mel(a, proche(b, a), k);
export const viserA = (a: V3, b: V3) => Math.atan2(b[0] - a[0], b[2] - a[2]);
/** Lacet de la tête pour regarder `cible` depuis `p` (personnage tourné de `ry`), borné. */
export function vers(p: V3, ry: number, cible: V3, max = 1.1): number {
  let a = Math.atan2(cible[0] - p[0], cible[2] - p[2]) - ry;
  while (a > PI) a -= 2 * PI;
  while (a < -PI) a += 2 * PI;
  return Math.max(-max, Math.min(max, a));
}
const regarde = (pose: Pose, lacet: number, tangage = 0): Pose => ({ ...pose, tete: [lacet, tangage, pose.tete?.[2] ?? 0] });
const K = (t0: number, p: V3): KF => [t0, p[0], p[2]];
const r1 = (x: number, z: number) => L(1, x, 0, z);
const r2 = (x: number, z: number) => L(2, x, 0, z);
const r3 = (x: number, z: number) => L(3, x, 0, z);

// ------------------------------------------------------------------ Poses propres au récit
/** Mégaphone à la bouche (main droite). */
const auMegaphone = (p: Pose, k: number): Pose => (k <= 0.001 ? p : { ...p, bd: mixM(p.bd, [-1.75, -0.35, -1.75], k) });
/** Téléphone à l'oreille (main droite). */
const aLOreille = (p: Pose, k = 1): Pose => (k <= 0.001 ? p : { ...p, bd: mixM(p.bd, [-2.1, 0.9, -1.8], k) });
/** Main à la bouche (manger, siffler). */
const aLaBouche = (p: Pose, k: number): Pose => (k <= 0.001 ? p : { ...p, bd: mixM(p.bd, [-1.55, -0.55, -2.15], k) });
/** Doigt tendu (désigne, accuse). */
const pointe = (p: Pose, k: number): Pose => (k <= 0.001 ? p : { ...p, bg: mixM(p.bg, [-1.55, -0.1, -0.1], k) });
/** Bras levés et écartés (« ARRÊTEZ ! », panique). */
export function brasEnLAir(p: Pose, k: number, T: number): Pose {
  if (k <= 0.001) return p;
  const r = Math.sin(T * 17) * 0.12;
  return { ...p, bg: mixM(p.bg, [-2.55 + r, 0.95, -0.3], k), bd: mixM(p.bd, [-2.55 - r, 0.95, -0.3], k) };
}
/** Poings sur le bureau, buste penché (colère). */
const poings = (p: Pose, k: number): Pose => (k <= 0.001 ? p : { ...p, torse: mel(p.torse ?? 0, 0.28, k), bg: mixM(p.bg, [-0.95, -0.1, -0.55], k), bd: mixM(p.bd, [-0.95, -0.1, -0.55], k) });
/** À genoux, mains au visage (le maire pleure, comique). */
export function agenouille(T: number): Pose {
  const s = Math.sin(T * 9) * 0.04;
  return { y: -0.46, torse: 0.12, roulis: s, tete: [0, -0.18, 0], jg: [0.05, 0.12, 1.55], jd: [0.05, 0.12, 1.55], bg: [-2.6 + s * 2, 0.75, -0.35], bd: [-2.6 - s * 2, 0.75, -0.35] };
}
/** Le héros recule (épaules en arrière, bras gauche levé en bouclier, bras droit le long du corps, avant-bras vers l'avant). */
function recule(T: number): Pose {
  const s = Math.sin(T * 30) * 0.03;
  return { y: 0, torse: -0.12, roulis: s, tete: [0, -0.1, 0], jg: [-0.12, 0.08, 0.2], jd: [0.12, 0.08, 0.1], bg: [-2.0, 0.35, -1.7], bd: [0.0, 0.02, -1.55] };
}
/** Assis sur une poire-taxi (jambes de part et d'autre). */
const SIEGE_TAXI = 1.45;
export function enSelle(T: number, g: number, joie: number): Pose {
  const p = assis(T, SIEGE_TAXI, g);
  p.jg = [-1.2, 0.45, 1.1];
  p.jd = [-1.2, 0.45, 1.1];
  return bravo(p, joie, T * 0.9, g);
}

// ------------------------------------------------------------------ Le héros (« moi ») : sweat bleu roi, houppe noire
export function herosPos(d: DonneesB, T: number): { p: V3; ch: Chemin; lieu: number } {
  const e = d.e;
  const s = sceneA(e, T);
  const H = BOUL.heros;
  if (s === 2) {
    const ch = chemin([K(e.jour1 - 0.2, r1(-8.6, -2.6)), K(e.bonjour2 - 0.15, r1(H[0], H[1]))], T);
    return { p: ch.p, ch, lieu: 1 };
  }
  if (s === 4) {
    const ch = chemin([K(e.jour2 - 0.2, r1(-8.8, -2.4)), K(e.bonjour4 - 0.1, r1(H[0], H[1]))], T);
    return { p: ch.p, ch, lieu: 1 };
  }
  if (s === 3 || s === 5) {
    const ch = chemin([K(0, r1(H[0], H[1]))], T);
    return { p: ch.p, ch, lieu: 1 };
  }
  if (s === 6) {
    const ch = chemin([K(e.jour3 - 0.2, r1(MAISON_X + 0.2, -4.75)), K(e.allo - 0.3, r1(MAISON_X - 0.2, -3.7))], T);
    return { p: ch.p, ch, lieu: 1 };
  }
  if (s === 8) {
    const ch = chemin([K(0, r1(12.6, -3.0))], T);
    return { p: ch.p, ch, lieu: 1 };
  }
  if (s === 9) {
    const ch = chemin([K(0, r1(15.55, -2.85))], T);
    return { p: ch.p, ch, lieu: 1 };
  }
  if (s === 10) {
    // la course : de x 16 à x 50, le long de la chaussée (un peu plus lent au départ)
    const t0 = e.cuts.scene[10];
    const t1 = e.cuts.scene[11];
    const ch = chemin([[t0, L(1, 16, 0, 0.3)[0], 0.3], [t0 + 0.9, L(1, 19.0, 0, 0.3)[0], 0.3], [t1 + 0.4, L(1, 49, 0, 0.6)[0], 0.6]], T, 0, false);
    return { p: ch.p, ch, lieu: 1 };
  }
  if (s === 11 || s === 12 || (s === 13 && T < e.cuts.s13place)) {
    const p0 = r2(0.3, -0.25);
    if (s === 11) return { p: p0, ch: chemin([K(0, p0)], T), lieu: 2 };
    const imp = impactHeros(d);
    const ch = chemin([K(e.absurde12 - 0.25, p0), K(e.impact, imp.p)], T);
    return { p: ch.p, ch, lieu: 2 };
  }
  if (s >= 13 && s <= 15) {
    const ch = chemin([K(0, [0.2, 0, -0.6])], T);
    return { p: ch.p, ch, lieu: 0 };
  }
  if (s === 17 || (s === 18 && T < e.cuts.s18final)) {
    const p = r3(ECHOPPE.x, ECHOPPE.z - 0.95);
    return { p, ch: chemin([K(0, p)], T), lieu: 3 };
  }
  return { p: [0, -50, 0], ch: chemin([[0, 0, -50]], T), lieu: 0 };
}
/** Le coude droit du héros tombe pile sur le bouton : position et pose à l'impact (calculées depuis le squelette). */
export function impactHeros(d: DonneesB): { p: V3; ry: number; pose: Pose } {
  const ry = -PI / 2;
  const pose = recule(d.e.impact);
  const sq = squelette([0, 0, 0], ry, pose);
  const coude = pt(sq.coudeD, [0, 0, 0]);
  const dy = BOUTON[1] + BOUTON_H + 0.02 - coude[1];
  pose.y = (pose.y ?? 0) + dy;
  return { p: [BOUTON[0] - coude[0], 0, BOUTON[2] - coude[2]], ry, pose };
}
export function heros(d: DonneesB, T: number): Act | null {
  const e = d.e;
  const s = sceneA(e, T);
  const { p, ch, lieu } = herosPos(d, T);
  if (p[1] < -10) return null;
  if (s === 18 && T >= e.cuts.s18final) return null;
  const ouv = parle(d, "moi", T, ditHeros);
  let pose: Pose = debout(T, 0);
  if (ch.v > 0.25) pose = marche(ch.d * 3.4, 1);
  let ry = ch.v > 0.25 ? ch.dir : 0;
  let face = F("normal", "doux", "sourire");
  let droite: Tient = "rien";
  let lacet = 0;
  let tangage = 0;
  let rouge = 0;
  const vitrine = r1(BOUL.boulanger[0], BOUL.boulanger[1]);
  // ================================================================ S2 / S4 la boulangerie
  if (s >= 2 && s <= 5) {
    if (ch.v <= 0.25) ry = melA(-PI / 2, viserA(p, vitrine), 0.15);
    face = F("normal", "doux", ouv ? "dents" : "sourire", [-0.2, 0]);
    if (s === 2) {
      if (T >= e.pain2) pose = { ...pose, bd: mixM(pose.bd, [-1.5, 0.05, -1.4], fen(T, e.pain2 - 0.1, e.pain2 + 0.15, e.alarme2 - 0.2, e.alarme2 + 0.1)) };
      if (T >= e.alarme2 - 0.05) {
        // il sursaute, se retourne vers la poire
        face = F("rond", "haut", "o", [0.6, 0.2], { sueur: true });
        lacet = 0.9;
        pose = { ...pose, y: 0.08 * Math.max(0, Math.sin(PI * borne((T - e.alarme2 + 0.05) / 0.3))) };
      }
      if (T >= e.poire2) face = F("grand", "inquiet", "pince", [0.6, 0.3], { sueur: true });
    }
    if (s === 3) {
      face = F("grand", "inquiet", "pince", [0.6, 0.1], { sueur: true });
      lacet = 0.85;
      pose = brasEnLAir(pose, fen(T, e.infraction - 0.05, e.infraction + 0.12, e.vous3, e.vous3 + 0.3) * 0.6, T);
      if (T >= e.vous3) face = F("rond", "inquiet", "tremble", [0.6, 0.1], { sueur: true });
    }
    if (s === 4) {
      face = F("normal", "doux", ouv ? "dents" : "sourire", [-0.2, 0]);
      if (T >= e.une4) face = F("normal", "inquiet", ouv ? "dents" : "pince", [-0.2, 0], { sueur: true });
      if (T >= e.enfin4) face = F("tic", "inquiet", ouv ? "dents" : "grimace", [-0.2, 0], { sueur: true });
      if (T >= e.choco4) pose = { ...pose, bd: mixM(pose.bd, [-1.5, 0.05, -1.4], fen(T, e.choco4 - 0.15, e.choco4 + 0.1, e.alarme4, e.alarme4 + 0.2)) };
      if (T >= e.alarme4 - 0.05) {
        face = F("points", "inquiet", "beant", [0.6, 0.2], { sueur: true });
        lacet = 0.9;
        pose = brasEnLAir(pose, k01(T, e.alarme4, e.alarme4 + 0.15) * 0.5, T);
      }
    }
    if (s === 5) {
      face = F("mifermes", "inquiet", "tremble", [0.5, 0], { sueur: true });
      lacet = 0.9;
      pose = brasEnLAir(debout(T, 0), 0.35, T);
      if (T >= e.choco5) face = F("rond", "inquiet", "o", [0.5, 0], { sueur: true });
      if (T >= e.fruitiere) face = F("mifermes", "plat", "droite", [0.5, 0], { sueur: true });
    }
  }
  // ================================================================ S6 le téléphone
  if (s === 6) {
    if (ch.v <= 0.25) ry = 0.3;
    droite = "telephone";
    pose = aLOreille(pose, k01(T, e.jour3 + 0.5, e.allo - 0.1));
    face = F("normal", "doux", ouv ? "dents" : "sourire", [0.3, 0]);
    if (T >= e.table) face = F("tic", "inquiet", ouv ? "dents" : "grimace", [0.3, 0], { sueur: true });
    if (T >= e.poires6 + 0.3) face = F("mifermes", "inquiet", "tremble", [0, 0], { sueur: true });
  }
  // ================================================================ S8 la fanfare : consterné
  if (s === 8) {
    // il regarde la caméra, impassible, pendant que la fanfare défile derrière lui
    ry = -1.1;
    face = F("mifermes", "plat", "droite", [0, 0]);
    lacet = 0;
    if (T >= e.complet8) {
      face = F("mifermes", "inquiet", "tremble", [0, 0], { sueur: true });
      lacet = 0;
      pose = { ...pose, bg: mixM(pose.bg, [-1.0, -0.5, -2.45], k01(T, e.complet8, e.complet8 + 0.3)) };
    }
    if (T >= e.il8) {
      face = F("points", "inquiet", "droite", [0, 0]);
      lacet = 0;
      pose = debout(T, 0);
    }
  }
  // ================================================================ S9 l'amende
  if (s === 9) {
    ry = PI / 2;
    face = F("normal", "haut", "pince", [0.2, -0.3]);
    tangage = 0;
    if (T >= e.quarante) {
      face = F("grand", "haut", "o", [0.2, 0.6]);
      tangage = 0.3;
    }
    if (T >= e.mais9 - 0.05) {
      face = F("furie", "colere", ouv ? "beant" : "dents", [0, 0], { veine: true });
      rouge = 2;
      tangage = 0;
      pose = brasEnLAir(debout(T, 0), fen(T, e.mais9, e.mais9 + 0.15, e.alarme9, e.alarme9 + 0.3) * 0.7, T);
    }
    if (T >= e.alarme9 - 0.05) {
      face = F("points", "inquiet", "beant", [-0.5, 0], { sueur: true });
      rouge = 0;
      lacet = -0.7;
    }
  }
  // ================================================================ S10 la course
  if (s === 10) {
    pose = ch.v > 0.5 ? course(ch.d * 2.6, 1.6) : debout(T, 0);
    ry = PI / 2;
    face = F("rond", "inquiet", "beant", [0, 0], { sueur: true });
    if (T >= e.regler) face = F("furie", "colere", "dents", [0, 0], { sueur: true, veine: true });
    if (T >= e.poursuivi - 0.1) face = F("points", "inquiet", "beant", [0, 0], { sueur: true });
  }
  // ================================================================ S11-13 le bureau
  if (s === 11) {
    ry = PI;
    pose = poings(debout(T, 0), k01(T, e.votre - 0.2, e.votre + 0.1));
    face = F("normal", "fronces", ouv ? "dents" : "pince", [0, 0.1]);
    if (T >= e.est11) {
      face = F("furie", "colere", ouv ? "beant" : "dents", [0, 0.1], { veine: true });
      rouge = 2;
      pose = { ...pose, roulis: Math.sin(T * 47) * 0.03 };
    }
  }
  if (s === 12 || (s === 13 && T < e.cuts.s13place)) {
    const imp = impactHeros(d);
    const k = k01(T, e.absurde12 - 0.25, e.impact);
    ry = melA(PI, imp.ry, k);
    pose = mixP(poings(debout(T, 0), 1 - k01(T, e.vous12, e.vous12 + 0.25)), imp.pose, k01(T, e.vous12 + 0.05, e.impact));
    face = F("rond", "inquiet", "o", [0, 0], { sueur: true });
    lacet = 0;
    if (T >= e.absurde12) {
      lacet = -1.0 * k;
      face = F("points", "inquiet", "tremble", [0, 0], { sueur: true });
    }
    if (T >= e.impact) {
      face = F("grand", "inquiet", "o", [0.3, 0.6], { sueur: true });
      lacet = -0.5;
      tangage = 0.35;
    }
    if (s === 13) {
      face = F("rond", "haut", "beant", [0, 0], { sueur: true });
      lacet = -0.6;
      tangage = 0;
      if (T >= e.boum) {
        // noirci par l'explosion, les yeux en spirale
        face = F("spirale", "inquiet", "tremble", [0, 0], { suie: true });
        lacet = -0.9;
        pose = { ...imp.pose, roulis: Math.sin(T * 6) * 0.08, torse: -0.05 };
      }
    }
  }
  // ================================================================ S13-15 la place envahie
  if (s >= 13 && s <= 15 && T >= e.cuts.s13place) {
    ry = 0;
    face = F("rond", "haut", "beant", [0, 0], { sueur: true });
    lacet = 0.5 * Math.sin(T * 2.2);
    if (s === 14) {
      face = F("furie", "colere", ouv ? "beant" : "dents", [0, 0], { veine: true, sueur: true });
      rouge = 2;
      lacet = 0;
      pose = brasEnLAir(debout(T, 0), k01(T, e.arretez - 0.15, e.arretez + 0.05), T);
    }
    if (s === 15) {
      pose = debout(T, 0);
      face = F("grand", "haut", ouv ? "o" : "pince", [0.5, 0]);
      lacet = 0.55;
      if (T >= e.ils15) face = F("joie", "haut", ouv ? "dents" : "smirk", [0.5, 0]);
      if (T >= e.taxis) face = F("normal", "un_haut", "smirk", [0.4, 0]);
    }
  }
  // ================================================================ S17-18 l'échoppe
  if (s === 17) {
    ry = 0;
    face = F("joie", "doux", "grand_sourire", [0, 0]);
    pose = presente(debout(T, 0), fen(T, e.ouvert, e.ouvert + 0.3, e.bananes + 0.4, e.bananes + 0.8));
    droite = T >= e.que17 - 0.2 && T < e.il17 ? "banane" : "rien";
    if (droite === "banane") pose = { ...pose, bd: mixM(pose.bd, [-1.9, 0.2, -0.8], k01(T, e.que17 - 0.2, e.que17 + 0.1)) };
    if (T >= e.il17) {
      face = F("plisse", "un_haut", "smirk", [0.3, 0]);
      pose = { ...debout(T, 0), bg: [-1.0, -0.55, -1.7], bd: [-1.0, -0.55, -1.7] };
    }
  }
  if (s === 18) {
    ry = 0;
    // il mange une banane, détendu
    droite = "bananeMangee";
    const croc = 0.5 + 0.5 * Math.sin(T * 5);
    pose = aLaBouche(debout(T, 0), T < e.alarme18 ? mel(0.75, 1, croc) : 1 - k01(T, e.alarme18 + 0.2, e.alarme18 + 0.45) * 0.6);
    face = F("ferme", "doux", T < e.normale ? (croc > 0.6 ? "croque" : "sourire") : ouv ? "dents" : "sourire", [0, 0]);
    if (T >= e.normale) face = F("joie", "doux", ouv ? "dents" : "sourire", [0, 0]);
    if (T >= e.alarme18 + 0.05) {
      face = F("rond", "haut", "o", [0.6, 0.6], { sueur: true });
      lacet = 0.45;
      tangage = 0.35;
    }
    if (T >= e.poire18) {
      // visage horrifié
      face = F("points", "inquiet", "beant", [0.6, 0.7], { sueur: true });
      pose = { ...pose, bg: mixM(pose.bg, [-1.0, -0.5, -2.45], k01(T, e.poire18, e.poire18 + 0.25)) };
    }
  }
  if (lacet || tangage) pose = regarde(pose, lacet, tangage);
  void lieu;
  return { id: "heros", role: "heros", p, ry, pose, face, ouv, rouge, droite };
}

// ------------------------------------------------------------------ Le maire (costume prune, écharpe tricolore, chapeau à poire, mégaphone)
export function mairePos(d: DonneesB, T: number): V3 {
  const e = d.e;
  const s = sceneA(e, T);
  if (s <= 1) return MAIRE_BALCON;
  if (s === 11) return r2(0, -2.75);
  if (s === 12 || s === 13) return r2(0, -2.65);
  if (s === 16) return r3(0, -2.6);
  if (s === 17) return T >= e.cuts.s17maire ? r3(-2.1, -2.7) : r3(-0.6, -3.9);
  return [0, -50, 0];
}
export function maire(d: DonneesB, T: number): Act | null {
  const e = d.e;
  const s = sceneA(e, T);
  const present = s <= 1 || s === 11 || s === 12 || (s === 13 && T < e.cuts.s13place) || s === 16 || s === 17;
  if (!present) return null;
  const ouv = parle(d, "maire", T);
  const p = mairePos(d, T);
  let ry = 0;
  let pose: Pose = debout(T, 2);
  let face = F("joie", "haut", "grand_sourire");
  let droite: Tient = "rien";
  let lacet = 0;
  let tangage = 0;
  let rouge = 0;
  // S0-S1 : au balcon, au mégaphone
  if (s <= 1) {
    droite = "megaphone";
    pose = auMegaphone(pose, s === 0 ? k01(T, e.bonjour0 - 0.45, e.bonjour0 - 0.1) : 1);
    face = F("joie", "haut", ouv ? "dents" : "grand_sourire", [0, 0.3]);
    tangage = 0.12;
    if (s === 0 && T >= e.chers) pose = { ...pose, bg: mixM(pose.bg, [-2.4, 0.9, -0.3], k01(T, e.chers - 0.1, e.chers + 0.15)) };
    if (s === 1) {
      face = F("normal", "haut", "sourire", [0.3, 0.4]);
      lacet = 0.35;
      tangage = 0.3;
      pose = auMegaphone(debout(T, 2), fen(T, e.non1 - 0.3, e.non1 - 0.05, 99, 100));
      if (T < e.non1 - 0.3) pose = debout(T, 2);
      if (T >= e.non1 - 0.1) {
        face = F("furie", "colere", ouv ? "beant" : "dents", [0.3, 0.4], { veine: true });
        rouge = 2;
        pose = pointe(pose, fen(T, e.non1, e.non1 + 0.15, e.poire1 + 0.3, e.poire1 + 0.6));
      }
      if (T >= e.on1) face = F("plisse", "fronces", ouv ? "dents" : "pince", [0.3, 0.4], { veine: true });
      if (T >= e.tu1) {
        face = F("plisse", "un_haut", ouv ? "dents" : "smirk", [0.3, 0.4]);
        rouge = 1;
        pose = pointe(pose, fen(T, e.tu1, e.tu1 + 0.15, e.recommence + 0.4, e.recommence + 0.7));
      }
    }
  }
  // S11 : assis à son bureau, imperturbable
  if (s === 11) {
    pose = { ...assis(T, 0.72, 2), bg: [-0.85, -0.1, -0.6], bd: [-0.85, -0.1, -0.6] };
    face = F("mifermes", "haut", "smirk", [0, 0]);
    if (T >= e.est11) face = F("normal", "haut", "o", [0, 0]);
    if (T >= e.absurde11) face = F("rond", "haut", "o", [0, 0]);
  }
  // S12 : il se lève d'un bond et hurle
  if (s === 12) {
    const k = k01(T, e.vous12 - 0.25, e.vous12 + 0.05);
    pose = mixP({ ...assis(T, 0.72, 2), bg: [-0.85, -0.1, -0.6], bd: [-0.85, -0.1, -0.6] }, { ...debout(T, 2), torse: 0.18, bg: [-1.3, 0.2, -0.5], bd: [-1.3, 0.2, -0.5] }, k);
    face = F("furie", "colere", ouv ? "beant" : "dents", [0, 0], { veine: true });
    rouge = 3;
    pose = { ...pose, roulis: Math.sin(T * 41) * 0.04 };
    if (T >= e.impact) {
      face = F("grand", "haut", "o", [0.4, 0.6]);
      rouge = 0;
      lacet = 0.25;
      tangage = 0.35;
    }
  }
  if (s === 13) {
    pose = { ...debout(T, 2), bg: [-1.0, -0.5, -2.45], bd: [-1.0, -0.5, -2.45] };
    face = F("grand", "haut", "beant", [0.4, 0.6], { sueur: true });
    lacet = 0.25;
    tangage = 0.3;
    if (T >= e.boum) {
      face = F("spirale", "inquiet", "o", [0, 0], { suie: true });
      lacet = 0;
      tangage = 0;
      pose = { ...debout(T, 2), roulis: Math.sin(T * 5 + 1) * 0.08 };
    }
  }
  // S16 : devant son magasin, il avoue, enjoué
  if (s === 16) {
    face = F("joie", "haut", ouv ? "dents" : "grand_sourire", [0, 0]);
    pose = bravo(debout(T, 2), fen(T, e.cetait - 0.1, e.cetait + 0.15, e.campagne + 0.6, e.campagne + 0.9), T * 0.8, 0);
    pose = presente(pose, fen(T, e.toute16, e.toute16 + 0.2, e.achetez - 0.1, e.achetez + 0.1));
    if (T >= e.pour16) face = F("plisse", "un_haut", ouv ? "dents" : "smirk", [0, 0]);
    if (T >= e.achetez - 0.1) {
      face = F("etoiles", "haut", ouv ? "beant" : "grand_sourire", [0, 0]);
      droite = "megaphone";
      pose = auMegaphone(debout(T, 2), k01(T, e.achetez - 0.2, e.achetez + 0.05));
      pose = { ...pose, bg: mixM(pose.bg, [-1.45, 0.6, -0.4], k01(T, e.achetez, e.achetez + 0.2)) };
    }
  }
  // S17 : d'abord dépité près de son magasin, puis à genoux devant ses poires invendues (larmes comiques)
  if (s === 17) {
    if (T < e.cuts.s17maire) {
      ry = 0.45;
      face = F("rond", "inquiet", "o", [0.6, 0]);
      lacet = 0.45;
      pose = { ...debout(T, 2), bg: [-1.0, -0.5, -2.45], bd: [-1.0, -0.5, -2.45] };
    } else {
      ry = 0.15;
      pose = agenouille(T);
      face = F("mifermes", "inquiet", "beant", [0, -0.4], { fontaine: true });
      tangage = -0.2;
    }
  }
  if (lacet || tangage) pose = regarde(pose, lacet, tangage);
  // le chapeau : porté partout (même après l'explosion : un peu de travers, comme le reste)
  return { id: "maire", role: "maire", p, ry, pose, face, ouv, rouge, droite, chapeau: true };
}

// ------------------------------------------------------------------ Le boulanger, le serveur, les agents
export function boulanger(d: DonneesB, T: number): Act | null {
  const e = d.e;
  const s = sceneA(e, T);
  if (s < 2 || s > 5) return null;
  const p = r1(BOUL.boulanger[0], BOUL.boulanger[1]);
  const h = herosPos(d, T).p;
  let ry = melA(PI / 2, viserA(p, h), 0.3);
  let pose = debout(T, 3);
  let face = F("joie", "haut", "grand_sourire", [0.2, 0]);
  let droite: Tient = "rien";
  // il tend un pain au chocolat
  if ((s === 2 && T >= e.choco2 - 0.1) || (s === 4 && T >= e.choco4 - 0.1)) {
    droite = "painchoc";
    pose = tend(pose, 0.6);
  }
  if (niveau(e, T) > 0) {
    face = F("rond", "haut", "o", [0.6, 0]);
    ry = melA(ry, PI / 2 + 0.4, 0.5);
    if (s === 5) face = F("mifermes", "haut", "o", [0.6, 0]);
  }
  return { id: "boulanger", role: "boulanger", p, ry, pose, face, ouv: 0, droite };
}
export function serveur(d: DonneesB, T: number): Act | null {
  const e = d.e;
  if (sceneA(e, T) !== 7) return null;
  const ouv = parle(d, "serveur", T);
  const p = r1(RESTO.serveur[0], RESTO.serveur[1]);
  let pose = aLOreille(debout(T, 5), 1);
  let face = F("etoiles", "haut", ouv ? "beant" : "grand_sourire", [0, 0]);
  // bras gauche en l'air, il exulte
  pose = { ...pose, bg: mixM(pose.bg, [-2.7 + Math.sin(T * 9) * 0.15, 0.5, -0.3], k01(T, e.felicit - 0.1, e.felicit + 0.15)) };
  if (T >= e.vous7) face = F("joie", "haut", ouv ? "dents" : "grand_sourire", [0, 0]);
  if (T >= e.poire7) face = F("etoiles", "haut", ouv ? "beant" : "grand_sourire", [0, 0]);
  return { id: "serveur", role: "serveur", p, ry: -0.15, pose, face, ouv, droite: "telephone" };
}
/** Les scooters cubiques (scène 5) : position, lacet, roulis du freinage. */
export type Scooter = { p: V3; ry: number; roulis: number; gyro: boolean; roue: number };
export function scooters(d: DonneesB, T: number): Scooter[] {
  const e = d.e;
  if (sceneA(e, T) !== 5) return [];
  const t0 = e.cuts.scene[5] - 0.35;
  const l: Scooter[] = [];
  const arr: Array<[V3, V3]> = [
    [r1(-2.0, -1.4), r1(-10.8, -2.05)],
    [r1(-0.6, -0.1), r1(-9.6, -0.75)],
  ];
  arr.forEach(([a, b], i) => {
    const ch = chemin([[t0 + i * 0.12, a[0], a[2]], [e.scoot + i * 0.12, b[0], b[2]]], T, 0, true);
    const dir = Math.atan2(b[0] - a[0], b[2] - a[2]);
    const freine = Math.exp(-Math.max(0, T - e.scoot - i * 0.12) / 0.18) * (T >= e.scoot + i * 0.12 ? 1 : 0);
    l.push({ p: ch.p, ry: dir + 0.35 * freine, roulis: -0.12 * freine, gyro: true, roue: ch.d / 0.2 });
  });
  return l;
}
export function agent(d: DonneesB, T: number, n: 1 | 2): Act | null {
  const e = d.e;
  const s = sceneA(e, T);
  const id = n === 1 ? "agent" : "agent2";
  const ouv = parle(d, id, T);
  const H = herosPos(d, T).p;
  let face = F("plisse", "fronces", ouv ? "dents" : "pince", [0, 0]);
  let droite: Tient = "rien";
  let lacet = 0;
  // S3 (agent 1) : il accourt jusqu'à la boulangerie, siffle, pointe
  if (s === 3 && n === 1) {
    const ch = chemin([K(e.cuts.scene[3] - 0.25, r1(-9.0, -1.6)), K(e.infraction + 0.05, r1(-10.85, -2.15))], T);
    const p = ch.p;
    let pose: Pose = ch.v > 0.4 ? course(ch.d * 2.6, 1.4) : debout(T, 7);
    let ry = ch.v > 0.4 ? ch.dir : viserA(p, H);
    if (ch.v <= 0.4) {
      droite = "sifflet";
      pose = aLaBouche(pose, fen(T, e.infraction - 0.1, e.infraction + 0.05, e.vous3 - 0.15, e.vous3 + 0.1));
      pose = pointe(pose, k01(T, e.vous3 - 0.1, e.vous3 + 0.1));
      face = F("furie", "colere", ouv ? "beant" : "dents", [0, 0], { veine: true });
      ry = melA(ry, 0, 0.25);
    }
    return { id, role: "agent", p, ry, pose: regarde(pose, lacet), face, ouv, droite, rouge: ouv ? 1 : 0 };
  }
  if (s === 3 || s === 4) return null;
  // S5 : sur les scooters
  if (s === 5) {
    const sc = scooters(d, T)[n - 1];
    if (!sc) return null;
    const pose: Pose = { ...assis(T, 0.76, n), bg: [-1.3, 0.05, -0.35], bd: [-1.3, 0.05, -0.35], roulis: sc.roulis };
    const arret = T >= e.scoot + 0.2;
    face = n === 2 ? F("plisse", "fronces", ouv ? "dents" : "pince", [0, 0]) : F("plisse", "fronces", "pince", [0.3, 0]);
    if (n === 2 && T >= e.choco5) face = F("furie", "colere", ouv ? "beant" : "dents", [0, 0], { veine: true });
    const lac = arret ? Math.max(-1.0, Math.min(1.0, viserA(sc.p, H) - sc.ry)) : 0;
    let pz = pose;
    if (n === 2 && arret) pz = pointe(pose, k01(T, e.choco5 - 0.1, e.choco5 + 0.1));
    // assis sur la selle (en arrière du centre du scooter)
    const pa: V3 = [sc.p[0] - Math.sin(sc.ry) * 0.42, 0, sc.p[2] - Math.cos(sc.ry) * 0.42];
    return { id, role: n === 1 ? "agent" : "agent2", p: pa, ry: sc.ry, pose: regarde(pz, lac), face, ouv, scooter: n - 1 };
  }
  // S9 : l'amende (agent 1) ; à « Alarme ! », l'agent 2 accourt
  if (s === 9) {
    if (n === 1) {
      const p = r1(17.55, -2.85);
      let pose = debout(T, 7);
      droite = "amende";
      pose = tend(pose, k01(T, e.amende - 0.3, e.amende));
      face = F("plisse", "fronces", ouv ? "dents" : "smirk", [0, 0.2]);
      if (T >= e.mais9) face = F("mifermes", "plat", "smirk", [0, 0]);
      if (T >= e.alarme9) face = F("rond", "haut", "o", [0.4, 0]);
      return { id, role: "agent", p, ry: -PI / 2, pose, face, ouv, droite };
    }
    if (T < e.alarme9 - 0.4) return null;
    const ch = chemin([K(e.alarme9 - 0.4, r1(23.5, 1.6)), K(e.alarme9 + 0.55, r1(18.9, -1.2))], T);
    const pose: Pose = ch.v > 0.4 ? course(ch.d * 2.6, 1.5) : aLaBouche(debout(T, 8), 1);
    face = F("furie", "colere", "o", [0, 0]);
    const ry = ch.v > 0.4 ? ch.dir : viserA(ch.p, H);
    return { id, role: "agent2", p: ch.p, ry, pose, face, ouv: 0, droite: ch.v > 0.4 ? "rien" : "sifflet" };
  }
  return null;
}

// ------------------------------------------------------------------ Les poires-alarmes (robots en blocs, sur roulettes, gyrophare)
export type Poire = {
  id: string;
  p: V3;
  ry: number;
  ech: number;
  /** gyrophare : 0 éteint, sinon niveau (vitesse et taille du clignotement) */
  gyro: number;
  /** rotation des roues (rad) */
  roue: number;
  /** penché (dérapage, freinage) */
  roulis: number;
  tangage: number;
  saut: number;
  yeux: "furie" | "grand" | "joie" | "normal";
  regard: [number, number];
  ouv: number;
  /** panneau TAXI à la place du gyrophare (et passager) */
  taxi?: boolean;
  /** poire-musicienne (fanfare) : petites jambes, képi, instrument */
  musique?: { instr: "tambour" | "trompette" | "caisse" | "trombone" | "cymbales"; phase: number };
};
const NB_FLOT = 30;
/** Le flot de poires sur la place (scènes 13 à 15, puis le plan final) : boucles autour de la place, sens alterné. */
function flot(i: number, T: number, taxi: boolean): { p: V3; ry: number; roue: number } {
  const anneau = i % 3;
  const r = [4.2, 7.0, 9.8][anneau] + 0.6 * alea(i * 3.7);
  const sens = anneau === 1 ? -1 : 1;
  const w = (taxi ? 0.22 : 0.55) * sens * (0.85 + 0.3 * alea(i * 1.9)) * (7 / r);
  const a0 = alea(i * 5.3) * PI * 2;
  const a = a0 + w * T;
  const p: V3 = [Math.sin(a) * r, 0, -1.2 + Math.cos(a) * r * 0.82];
  const ry = a + (sens > 0 ? PI / 2 : -PI / 2);
  return { p, ry, roue: (a * r) / 0.22 };
}
/** Les passagers des taxis (scène 15, plan final) : indice du taxi → habitant. */
export const TAXIS = [0, 2, 4, 6, 9, 11, 13, 16];
export function poires(d: DonneesB, T: number): Poire[] {
  const e = d.e;
  const s = sceneA(e, T);
  const niv = niveau(e, T);
  const l: Poire[] = [];
  const base = (id: string, p: V3, ry: number, o: Partial<Poire> = {}): Poire => ({ id, p, ry, ech: 1, gyro: niv, roue: 0, roulis: 0, tangage: 0, saut: 0, yeux: "furie", regard: [0, 0], ouv: 0, ...o });
  const H = herosPos(d, T).p;
  const ouvA = parle(d, "alarme", T);
  // jours 1 et 2 : la poire-alarme surgit en roulant et freine à côté du héros
  if (s >= 2 && s <= 5) {
    const t0 = s <= 3 ? e.arrivee2 : e.arrivee4;
    if (T >= t0 - 0.75) {
      const ch = chemin([[t0 - 0.75, L(1, -5.5, 0, -2.6)[0], -2.6], [t0, L(1, -11.7, 0, -3.35)[0], -3.35]], T, 0, false);
      const freine = T >= t0 ? Math.exp(-(T - t0) / 0.16) * Math.cos((T - t0) * 18) : 0;
      // arrêtée à droite du héros, elle se tourne vers la rue (visage vers la caméra), le regard sur le héros
      const ry = T < t0 ? ch.dir : melA(-PI / 2, viserA(ch.p, L(1, -13.6, 0, 2.5)), k01(T, t0, t0 + 0.25)) + 0.12 * freine;
      l.push(base("a0", ch.p, ry, { roue: ch.d / 0.22, tangage: 0.25 * freine + (T < t0 ? -0.12 : 0), ouv: ouvA, regard: [T < t0 ? 0 : -0.6, 0], ech: s >= 4 ? 1.05 : 1 }));
    }
  }
  // l'amende : trois poires accourent (niveau 3)
  if (s === 9 && T >= e.alarme9 - 0.6) {
    const arr: Array<[number, number, number, number]> = [
      [9.5, 0.6, 13.9, -1.2],
      [24.5, 2.2, 19.2, -0.2],
      [21.5, 3.0, 16.3, -0.6],
    ];
    arr.forEach(([x0, z0, x1, z1], i) => {
      const t0 = e.arrivee9 + i * 0.12;
      const ch = chemin([[t0 - 0.6, L(1, x0, 0, 0)[0], z0], [t0, L(1, x1, 0, 0)[0], z1]], T, 0, false);
      const freine = T >= t0 ? Math.exp(-(T - t0) / 0.16) * Math.cos((T - t0) * 18) : 0;
      const ry = T < t0 ? ch.dir : viserA(ch.p, H);
      l.push(base(`b${i}`, ch.p, ry, { roue: ch.d / 0.22, tangage: 0.25 * freine, ouv: i === 0 ? ouvA : 0 }));
    });
  }
  // la course : trois poires lancées aux trousses du héros
  if (s === 10) {
    const ecarts: Array<[number, number, number]> = [
      [-3.0, -1.1, 0.0],
      [-4.3, 1.0, 0.7],
      [-5.6, -0.2, 1.4],
    ];
    ecarts.forEach(([dx, dz, ph], i) => {
      const lag = 0.35 + i * 0.12;
      const hp = herosPos(d, T - lag).p;
      const p: V3 = [hp[0] + dx + 0.6, 0, hp[2] + dz + 0.15 * Math.sin(T * 5 + ph)];
      l.push(base(`c${i}`, p, PI / 2 + 0.08 * Math.sin(T * 6 + ph), { roue: p[0] / 0.22, saut: 0.06 * Math.abs(Math.sin(T * 11 + ph)), tangage: -0.1 }));
    });
  }
  // la ville envahie (13-15) : des dizaines de poires ; taxis (15) avec passagers
  if ((s === 13 && T >= e.cuts.s13place) || s === 14 || s === 15 || (s === 18 && T >= e.cuts.s18final)) {
    const final = s === 18;
    for (let i = 0; i < NB_FLOT; i++) {
      const taxi = (s === 15 || final) && TAXIS.includes(i);
      if (final && !taxi && i % 2) continue;
      const fl = flot(i, T, taxi);
      // arrivée en déferlante (13) : elles entrent depuis le bord de la place
      let p = fl.p;
      if (s === 13) {
        const k = k01(T, e.cuts.s13place - 0.2 + (i % 10) * 0.05, e.cuts.s13place + 0.9 + (i % 10) * 0.05);
        p = [p[0] * mel(2.2, 1, k), 0, mel(14, p[2], k)];
      }
      const joie = s >= 15;
      l.push(base(`f${i}`, p, fl.ry, { roue: fl.roue, saut: 0.05 * Math.abs(Math.sin(T * 9 + i)), yeux: joie ? "joie" : i % 4 === 0 ? "grand" : "furie", taxi, gyro: taxi ? 0 : final ? 1 : 4, regard: [0, 0] }));
    }
  }
  // le dernier gag : une poire-alarme surgit du bas du cadre, devant l'échoppe
  if (s === 18 && T < e.cuts.s18final && T >= e.arrivee18 - 0.3) {
    const u = T - (e.arrivee18 - 0.3);
    // elle jaillit du sol devant le comptoir (côté clients), à droite du héros : un grand bond, puis elle sautille
    const saut = Math.max(0, Math.sin(PI * Math.min(1, u / 0.6))) * 0.7 + (u > 0.6 ? 0.06 * Math.abs(Math.sin((u - 0.6) * 12)) : 0);
    const y = Math.min(0, -1.6 + u * 4.2);
    const p = r3(ECHOPPE.x + 0.95, ECHOPPE.z + 0.75);
    l.push(base("z0", [p[0], y + saut, p[2]], -0.55, { gyro: 1, ouv: ouvA, yeux: "furie", regard: [-0.5, 0.2] }));
  }
  return l;
}
/** La fanfare de poires-musiciennes (scène 8) : elles défilent vers l'ouest sur la chaussée, au pas. */
export function fanfare(d: DonneesB, T: number): Poire[] {
  const e = d.e;
  if (sceneA(e, T) !== 8) return [];
  const instr: Array<NonNullable<Poire["musique"]>["instr"]> = ["caisse", "trompette", "tambour", "trombone", "cymbales", "trompette"];
  const l: Poire[] = [];
  const v = 1.15;
  const u = T - e.cuts.scene[8];
  for (let i = 0; i < 6; i++) {
    const rang = Math.floor(i / 2);
    const x = 18.8 + rang * 1.9 - v * u;
    const z = i % 2 ? -0.2 : -1.5;
    const ph = (x / 0.55) * PI;
    l.push({ id: `m${i}`, p: L(1, x, 0, z), ry: -PI / 2 + 0.25, ech: 0.9, gyro: 0, roue: 0, roulis: 0.06 * Math.sin(ph), tangage: 0, saut: 0.08 * Math.abs(Math.sin(ph)), yeux: "joie", regard: [0, 0], ouv: 0, musique: { instr: instr[i], phase: ph } });
  }
  return l;
}

// ------------------------------------------------------------------ Les habitants (douze)
export const NB_FOULE = 12;
/** Place assignée à l'habitant i dans la scène s : position, lacet par défaut, monture (taxi) ; null = absent. */
export function placeFoule(d: DonneesB, i: number, s: number, T: number): { p: V3; ry?: number; taxi?: number } | null {
  const e = d.e;
  // l'assemblée sous le balcon (S0, S1) ; le passant (0) au premier rang
  if (s <= 1) {
    if (i >= 9) return null;
    const pos: Array<[number, number]> = [
      // deux groupes, allée centrale libre : le panneau du règlement reste visible depuis la place
      [2.45, -6.5],
      [-2.5, -6.3],
      [-3.9, -5.2],
      [3.9, -5.4],
      [-2.7, -4.1],
      [2.9, -3.9],
      [-4.1, -3.2],
      [4.9, -3.8],
      [-5.3, -4.5],
    ];
    return { p: [pos[i][0], 0, pos[i][1]] };
  }
  // S13-14 : la ville envahie ; les habitants aux bords de la place, stupéfaits
  if ((s === 13 && T >= e.cuts.s13place) || s === 14) {
    const pos: Array<[number, number]> = [
      [-11.5, -6.5],
      [11.4, -5.8],
      [-11.0, 2.5],
      [11.8, 3.0],
      [-6.5, -10.0],
      [6.8, -9.8],
    ];
    return i < pos.length ? { p: [pos[i][0], 0, pos[i][1]] } : null;
  }
  // S15 et plan final : en selle sur les poires-taxis
  if (s === 15 || (s === 18 && T >= e.cuts.s18final)) {
    if (i < TAXIS.length) return { p: [0, 0, 0], taxi: TAXIS[i] };
    return null;
  }
  // S17 : la file devant Anti-Poire Express (clients ravis)
  if (s === 17) {
    const file: Array<[number, number]> = [
      [ECHOPPE.x - 0.4, ECHOPPE.z + 1.35],
      [ECHOPPE.x - 1.35, ECHOPPE.z + 2.2],
      [ECHOPPE.x - 2.4, ECHOPPE.z + 2.85],
      [ECHOPPE.x - 3.5, ECHOPPE.z + 3.4],
      [ECHOPPE.x - 4.6, ECHOPPE.z + 3.8],
    ];
    const j = [1, 3, 5, 7, 10].indexOf(i);
    if (j < 0) return null;
    return { p: r3(file[j][0], file[j][1]) };
  }
  return null;
}
export function villageois(d: DonneesB, T: number, i: number): Act | null {
  const e = d.e;
  const s = sceneA(e, T);
  const q = placeFoule(d, i, s, T);
  if (!q) return null;
  const g = i * 1.37;
  let p = q.p;
  let pose: Pose = debout(T, g);
  let cible: V3 = [0, 2.3, 0];
  let face = F("normal", "doux", "sourire", [0, 0]);
  let droite: Tient = "rien";
  let ry: number | null = null;
  let tangage = 0;
  // S0-S1 : l'assemblée écoute le maire au balcon
  if (s <= 1) {
    cible = [0, 5.6, MAIRE_BALCON[2]];
    face = F("normal", "doux", "sourire", [0, -0.5]);
    tangage = -0.32;
    if (s === 0 && T >= e.poire0b) face = F("rond", "haut", "o", [0, -0.5]);
    if (s === 1) {
      face = F("mifermes", "doux", "smirk", [0, -0.5]);
      if (i === 0) {
        // le passant : poli, puis penaud
        const ouv = parle(d, "passant", T);
        face = F("normal", "doux", ouv ? "dents" : "sourire", [0, -0.6]);
        pose = { ...pose, bd: mixM(pose.bd, [-2.5, 0.2, -0.6], fen(T, e.bonjour1 - 0.1, e.bonjour1 + 0.15, e.non1 - 0.2, e.non1 + 0.1)) };
        if (T >= e.non1) face = F("rond", "haut", "o", [0, -0.6], { sueur: true });
        if (T >= e.tu1) face = F("mifermes", "inquiet", "tremble", [0, -0.6], { sueur: true });
        const lac = vers(p, viserA(p, cible), cible);
        const ry0 = viserA(p, cible) - 0.0;
        return { id: `v${i}`, role: "villageois", v: i, p, ry: ry0, pose: regarde(pose, lac, -0.4), face, ouv };
      }
    }
  }
  // S13-14 : stupéfaits au bord de la place
  if ((s === 13 || s === 14) && !q.taxi) {
    cible = [0, 1.5, -1];
    face = F(i % 2 ? "rond" : "grand", "haut", "o", [0, 0], { sueur: i % 3 === 0 });
    pose = { ...pose, bg: mixM(pose.bg, [-1.0, -0.5, -2.45], 0.8), bd: mixM(pose.bd, [-1.0, -0.5, -2.45], 0.8) };
  }
  // S15 / final : en selle sur un taxi, ravis
  if (q.taxi !== undefined) {
    const fl = flot(q.taxi, T, true);
    p = [fl.p[0], 0, fl.p[2]];
    ry = fl.ry;
    pose = enSelle(T, g, i % 2 ? 0.8 : 0.5 + 0.5 * Math.sin(T * 2 + g));
    face = F("joie", "haut", "grand_sourire", [0, 0], { rose: i % 2 === 0 });
    return { id: `v${i}`, role: "villageois", v: i, p, ry, pose: regarde(pose, 0.4 * Math.sin(T * 1.3 + g), 0), face, ouv: 0 };
  }
  // S17 : la file, ravie (on se retourne vers la rue pour parler)
  if (s === 17) {
    cible = L(3, ECHOPPE.x, 1.8, ECHOPPE.z - 0.95);
    face = F("joie", "haut", "grand_sourire", [0, 0]);
    if (i === 1) droite = "banane";
    if (T >= e.cuts.s17maire) cible = mairePos(d, T);
    ry = viserA(p, cible) - 0.7;
  }
  const r = ry ?? viserA(p, cible);
  const lac = vers(p, r, cible, 1.0);
  pose = regarde(pose, lac, tangage || (pose.tete?.[1] ?? 0));
  return { id: `v${i}`, role: "villageois", v: i, p, ry: r, pose, face, ouv: 0, droite };
}

/** Tous les personnages présents à l'instant T. */
export function acteurs(d: DonneesB, T: number): Act[] {
  const l: Array<Act | null> = [heros(d, T), maire(d, T), boulanger(d, T), serveur(d, T), agent(d, T, 1), agent(d, T, 2)];
  for (let i = 0; i < NB_FOULE; i++) l.push(villageois(d, T, i));
  return l.filter((a): a is Act => !!a);
}
export const acteur = (d: DonneesB, T: number, id: string): Act | null => acteurs(d, T).find((a) => a.id === id) ?? null;
/** Centre (monde) de la tête d'un acteur. */
export const teteDe = (a: Act): V3 => centreTete(a.p, a.ry, a.pose, a.ech ?? 1, a.rx ?? 0);
/** Taille de la poire (hauteur du corps, roues comprises) et centre de son visage. */
export const POIRE_H = 1.55;
export const visagePoire = (q: Poire): V3 => {
  const h = 0.82 * q.ech;
  return [q.p[0] + Math.sin(q.ry) * 0.5 * q.ech, q.p[1] + q.saut + (q.musique ? 0.35 : 0.25) * q.ech + h, q.p[2] + Math.cos(q.ry) * 0.5 * q.ech];
};
void applaudit;

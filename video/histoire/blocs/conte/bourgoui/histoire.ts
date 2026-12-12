/**
 * « Bourg-les-Oui » (humour) — l'histoire, image par image. Fichier PUR (aucun DOM, aucun tsx) : chargé aussi par node pour les sons.
 * TOUT est calé sur les mots de la voix : `t(d, scène, k)` = début RÉEL (piste audio) du mot k de la scène (`debut - decalage_mots`) ;
 * `cut(d, scène, k)` = instant de la coupe d'un plan qui démarre sur ce mot (minutage brut − 0,06 s, cf. decoupage.ts) : les téléportations
 * d'un décor à l'autre se font exactement sur une coupe. Aucun temps fixe.
 * Quatre décors, éloignés les uns des autres dans le même monde (comme des plateaux de tournage) :
 *   0 la place de la mairie (origine), 1 la rue pavée (boulangerie, librairie, café en terrasse, fête du radis), 2 l'intérieur de la boulangerie,
 *   3 l'intérieur de la librairie. Gag qui monte : ce que Malo porte s'accumule de jour en jour (inventaire calculé par `malo`).
 */
import type { Minutage, RecitBlocs } from "../../decoupage";
import type { DonneesConte } from "../lib";
import { PI, applaudit, borne, bravo, centreTete, cri, danse, debout, fen, index, joues, k01, laisse, lisse, marche, mel, mixM, mixP, porte, presente, pupitre, retire, abattu, assis, tampon, tend, titube, trinque, ASSISE, type Pose, type V3 } from "./poses";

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
  [-70, 0, 40],
];
/** Point d'un décor (coordonnées locales → monde). */
export const L = (lieu: number, x: number, y: number, z: number): V3 => [LIEUX[lieu][0] + x, LIEUX[lieu][1] + y, LIEUX[lieu][2] + z];
/** La place : pupitre, maire, panneau (sur deux poteaux, juste derrière le pupitre), façade de la mairie. */
export const PUPITRE: V3 = [0, 0, -7.3];
export const MAIRE0: V3 = [0, 0, -8.15];
export const PANNEAU = { p: [0, 5.15, -9.9] as V3, l: 4.6, h: 2.9 };
export const MAIRIE_Z = -13;
export const CENTRE: V3 = [0, 0, 0];
/** Canons à confettis de la place (au pied des marches) et de la fête (coins de la scène). */
export const CANONS_PLACE: V3[] = [
  [-3.2, 0, -8.6],
  [3.2, 0, -8.6],
];
/** La rue (décor 1) : façades au nord (z = -6), boulangerie, librairie, café ; la scène de la fête du radis (x ≈ 30). */
export const SCENE_FETE = { x: 30, z0: -5.4, z1: -2.2, h: 0.55, l: 6 };
export const CANONS_FETE: V3[] = [L(1, 27.3, 0.55, -2.6), L(1, 32.7, 0.55, -2.6)];
/** Intérieurs : comptoir (z = -0.9, plateau à 1,2). */
export const COMPTOIR = { z: -0.9, h: 1.2, p: 0.8 };
export const GATEAU_COMPTOIR: V3 = L(2, -1.15, COMPTOIR.h, -0.95);
export const PILE_COMPTOIR: V3 = L(3, -1.1, COMPTOIR.h, -0.95);
export const NB_TOMES = 40;
export const EP_TOME = 0.068;

// ------------------------------------------------------------------ Événements
export type Ev = ReturnType<typeof evenements>;
export function evenements(d: Mw, mr: number[][]) {
  const T = (s: number, k: number) => t(d, s, k);
  const Fi = (s: number, k: number) => f(d, s, k);
  const C = (s: number, k: number) => cutR(mr, s, k);
  const e = {
    // S0 — la règle
    dans: T(0, 0),
    une0: T(0, 9),
    regle0: T(0, 11),
    ici: T(0, 15),
    oui0: T(0, 18),
    toujours: T(0, 19),
    signe: T(0, 20),
    maire0: T(0, 22),
    echarpe0: T(0, 23),
    pupitre0: T(0, 24),
    sourire0: T(0, 25),
    dentifrice: T(0, 27),
    // S1 — la boulangerie
    jour1: T(1, 0),
    je1: T(1, 2),
    baguette1: T(1, 6),
    uneB: T(1, 7),
    croissant: T(1, 10),
    deux: T(1, 14),
    gateau1: T(1, 17),
    cousine: T(1, 24),
    oui1a: T(1, 26),
    oui1b: T(1, 27),
    oui1c: T(1, 28),
    oui1d: T(1, 29),
    finS1: Fi(1, 29),
    // S2 — la librairie
    jour2: T(2, 0),
    la2: T(2, 2),
    tu2: T(2, 4),
    quarante2: T(2, 9),
    en2: T(2, 11),
    je2: T(2, 13),
    oui2: T(2, 19),
    // S3 — le café
    jour3: T(3, 0),
    le3: T(3, 2),
    tu3: T(3, 4),
    toute3: T(3, 9),
    oui3: T(3, 13),
    mon3: T(3, 14),
    porte3: T(3, 15),
    envole: T(3, 16),
    merci: T(3, 17),
    finMerci: Fi(3, 19),
    // S4 — la fête du radis
    jour4: T(4, 0),
    tu4: T(4, 2),
    fete4: T(4, 10),
    oui4: T(4, 14),
    voila: T(4, 15),
    radis4: T(4, 18),
    sous: T(4, 20),
    confettis4: T(4, 22),
    // S5 — la chèvre
    jour5: T(5, 0),
    je5: T(5, 2),
    gateau5: T(5, 5),
    quarante5: T(5, 6),
    costume5: T(5, 10),
    tu5: T(5, 13),
    chevre5: T(5, 18),
    juste: T(5, 20),
    la5: T(5, 23),
    mange: T(5, 25),
    costume5b: T(5, 27),
    elle: T(5, 28),
    et5: T(5, 31),
    craque: T(5, 34),
    non: T(5, 35),
    // S6 — le silence
    silence: T(6, 0),
    toute6: T(6, 1),
    fixe: T(6, 5),
    ilA: T(6, 6),
    enfin: T(6, 11),
    douze: T(6, 13),
    chaque: T(6, 19),
    maire6: T(6, 27),
    et6: T(6, 28),
    oui6: T(6, 32),
    // S7 — le nouveau maire
    le7: T(7, 0),
    celui: T(7, 5),
    tuVeux: T(7, 11),
    echarpe7: T(7, 14),
    etPar: T(7, 16),
    oui7: T(7, 19),
    premier: T(7, 20),
    decret: T(7, 21),
    interdit: T(7, 23),
    la7: T(7, 27),
    chevre7: T(7, 28),
    adjointe: T(7, 32),
    etToi: T(7, 33),
    fin7: Fi(7, 44),
  };
  // coupes de plans où les personnages changent de décor
  const cuts = {
    s1int: C(1, 2),
    s2int: C(2, 2),
    s4scene: C(4, 15),
    s7pupitre: C(7, 20),
    scene: [0, 1, 2, 3, 4, 5, 6, 7].map((s) => C(s, 0) - 0.005),
  };
  // le figé : juste après « NON ! », jusqu'au chœur « Il a dit non ! »
  const gel0 = e.non + 0.45;
  return {
    ...e,
    cuts,
    gel0,
    gel1: e.ilA - 0.12,
    // cascade de « NON ! » : le gâteau tombe, la tour de livres s'écroule
    chute: e.non + 0.1,
    // canons à confettis
    pop4: e.radis4 - 0.05,
    pop7: e.premier + 0.05,
    // le panneau se retourne
    flip: e.interdit - 0.4,
    // tampon du décret
    tamponD: e.decret + 0.25,
    // transferts d'objets
    gateauVers: e.oui1d,
    pileVers: e.oui2,
    // morsures de la chèvre (0 → 4)
    morsure0: e.mange + 0.1,
    morsure1: e.elle - 0.2,
    // la feuille qui tombe pendant le figé
    feuille: gel0 - 0.2,
  };
}
/** Scène courante (selon les coupes de plans). */
export function sceneA(e: Ev, T: number): number {
  let s = 0;
  for (let i = 0; i < e.cuts.scene.length; i++) if (T >= e.cuts.scene[i]) s = i;
  return s;
}
/** Temps des poses : figé pendant le silence (aucune respiration). */
export const tg = (e: Ev, T: number) => (T >= e.gel0 && T < e.gel1 ? e.gel0 : T);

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
      if (/!/.test(w.texte) || /^NON/.test(w.texte)) return ph % 3 === 0 ? 2 : 3;
      return ph % 3 === 0 ? 1 : 2;
    }
    return 0;
  }
  return 0;
}
/** Les mots que Malo dit À L'IMAGE (le reste est de la narration en voix off : bouche fermée). */
const DIT_MALO: Array<[number, number, number]> = [
  [1, 2, 6],
  [1, 26, 29],
  [2, 13, 19],
  [3, 13, 13],
  [4, 14, 14],
  [5, 35, 36],
  [7, 19, 19],
  [7, 20, 44],
];
const ditMalo = (s: number, k: number) => DIT_MALO.some(([a, b, c]) => a === s && k >= b && k <= c);

// ------------------------------------------------------------------ Visages et acteurs
export type Yeux = "normal" | "grand" | "rond" | "plisse" | "mifermes" | "ferme" | "joie" | "furie" | "points" | "tic" | "spirale" | "bas" | "etoiles";
export type Sourcils = "aucun" | "plat" | "colere" | "inquiet" | "haut" | "un_haut" | "fronces" | "doux";
export type Bouche = "droite" | "sourire" | "grand_sourire" | "grimace" | "o" | "dents" | "pince" | "smirk" | "beant" | "coin" | "dentifrice" | "tremble";
export type Face = { yeux: Yeux; sourcils: Sourcils; bouche: Bouche; regard?: [number, number]; sueur?: boolean; veine?: boolean; larmes?: boolean; rose?: boolean };
export const F = (yeux: Yeux, sourcils: Sourcils, bouche: Bouche, regard: [number, number] = [0, 0], o: { sueur?: boolean; veine?: boolean; larmes?: boolean; rose?: boolean } = {}): Face => ({ yeux, sourcils, bouche, regard, ...o });

export type Role = "malo" | "maire" | "boulanger" | "libraire" | "serveur" | "fillette" | "villageois";
export type Tient = "rien" | "baguette" | "croissant" | "croissants" | "plateau" | "verre" | "echarpe" | "tampon" | "laisse" | "decret";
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
  /** écharpe tricolore portée */
  echarpe?: boolean;
  /** Malo : inventaire */
  inv?: Inventaire;
};
export type Inventaire = { baguette: boolean; sac: number; gateau: boolean; livres: boolean; costume: boolean; morsures: number; balance: number };

// ------------------------------------------------------------------ Chemins (positions par images-clés, phase de marche = distance parcourue)
type KF = [number, number, number];
type Chemin = { p: V3; d: number; v: number; dir: number };
function chemin(kf: KF[], T: number, y = 0): Chemin {
  let d = 0;
  for (let i = 0; i < kf.length - 1; i++) {
    const [t0, x0, z0] = kf[i];
    const [t1, x1, z1] = kf[i + 1];
    const l = Math.hypot(x1 - x0, z1 - z0);
    if (T < t0) return { p: [x0, y, z0], d, v: 0, dir: Math.atan2(x1 - x0, z1 - z0) };
    if (T <= t1) {
      const u = (T - t0) / Math.max(1e-4, t1 - t0);
      const k = lisse(u);
      return { p: [mel(x0, x1, k), y, mel(z0, z1, k)], d: d + l * k, v: (l * 6 * u * (1 - u)) / Math.max(1e-4, t1 - t0), dir: l > 1e-4 ? Math.atan2(x1 - x0, z1 - z0) : 0 };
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
  return borne(a, -max, max);
}
const regarde = (pose: Pose, lacet: number, tangage = 0): Pose => ({ ...pose, tete: [lacet, tangage, pose.tete?.[2] ?? 0] });
/** Pose de marche si le chemin avance, sinon `repos`. */
function marcheOu(ch: Chemin, repos: Pose, amp = 1): Pose {
  return ch.v > 0.25 ? marche(ch.d * 3.4, amp) : repos;
}
const pl = (x: number, z: number): KF => [0, x, z];
void pl;

// ------------------------------------------------------------------ Malo (le héros, « moi »)
export const TETE_MALO_Y = 2.35;
/** Position de Malo (sans pose). */
export function maloPos(d: DonneesB, T: number): { p: V3; ch: Chemin; lieu: number } {
  const e = d.e;
  const s = sceneA(e, T);
  const r1 = (x: number, z: number) => L(1, x, 0, z);
  const K = (t0: number, p: V3): KF => [t0, p[0], p[2]];
  if (s === 1) {
    if (T < e.cuts.s1int) {
      const ch = chemin([K(e.jour1 - 0.25, r1(-13.6, -2.9)), K(e.je1 - 0.05, r1(-10.4, -5.0))], T);
      return { p: ch.p, ch, lieu: 1 };
    }
    const ch = chemin([K(0, L(2, 0.25, 0, 0.75))], T);
    return { p: ch.p, ch, lieu: 2 };
  }
  if (s === 2) {
    if (T < e.cuts.s2int) {
      const ch = chemin([K(e.jour2 - 0.25, r1(-5.6, -2.7)), K(e.la2 - 0.05, r1(-1.4, -5.0))], T);
      return { p: ch.p, ch, lieu: 1 };
    }
    const ch = chemin([K(0, L(3, -0.45, 0, 0.85))], T);
    return { p: ch.p, ch, lieu: 3 };
  }
  if (s === 3) {
    const ch = chemin([K(e.jour3 - 0.2, r1(0.6, -1.0)), K(e.le3 + 0.55, r1(6.0, -1.9))], T);
    return { p: ch.p, ch, lieu: 1 };
  }
  if (s === 4) {
    if (T < e.cuts.s4scene) {
      const ch = chemin([K(e.jour4 - 0.2, r1(24.2, 1.4)), K(e.tu4 - 0.1, r1(28.1, -0.3))], T);
      return { p: ch.p, ch, lieu: 1 };
    }
    const ch = chemin([K(0, r1(SCENE_FETE.x - 0.4, -3.6))], T, SCENE_FETE.h);
    return { p: ch.p, ch, lieu: 1 };
  }
  if (s >= 5) {
    if (s === 7 && T >= e.cuts.s7pupitre) {
      const ch = chemin([K(0, [MAIRE0[0], 0, MAIRE0[2]])], T);
      return { p: ch.p, ch, lieu: 0 };
    }
    const ch = chemin([K(e.jour5 - 0.2, [0.3, 0, -4.6]), K(e.je5 + 0.35, [0, 0, 0])], T);
    return { p: ch.p, ch, lieu: 0 };
  }
  return { p: [0, -50, 0], ch: chemin([[0, 0, 0]], T), lieu: 0 };
}
/** Inventaire de Malo : ce qu'il porte s'accumule de jour en jour (le gag qui monte). */
export function inventaire(d: DonneesB, T: number): Inventaire {
  const e = d.e;
  const s = sceneA(e, T);
  const inv: Inventaire = { baguette: false, sac: 0, gateau: false, livres: false, costume: false, morsures: 0, balance: 0 };
  if (s === 1) {
    inv.baguette = T >= e.oui1a;
    inv.sac = T >= e.oui1c ? 2 : T >= e.oui1b ? 1 : 0;
    inv.gateau = T >= e.gateauVers + 0.28;
  }
  if (s === 2 || s === 3) {
    inv.baguette = true;
    inv.sac = 2;
    inv.gateau = true;
    inv.livres = s === 3 || T >= e.pileVers + 0.36;
  }
  if (s === 4) {
    const avant = T < e.cuts.s4scene;
    inv.baguette = avant;
    inv.sac = avant ? 2 : 0;
    inv.gateau = avant;
    inv.livres = avant;
    inv.costume = !avant;
  }
  if (s === 5) {
    const tient = T < e.chute;
    inv.baguette = tient;
    inv.sac = tient ? 2 : 0;
    inv.gateau = tient;
    inv.livres = tient;
    inv.costume = true;
    inv.morsures = T < e.morsure0 ? 0 : T < e.morsure1 ? 1 + Math.floor(((T - e.morsure0) / Math.max(0.3, e.morsure1 - e.morsure0)) * 3) : 4;
    inv.balance = T < e.chute ? 1 : 0;
  }
  if (s >= 6) {
    inv.costume = true;
    inv.morsures = 4;
  }
  return inv;
}
export function malo(d: DonneesB, T: number): Act | null {
  const e = d.e;
  const s = sceneA(e, T);
  if (s === 0) return null;
  const Tp = tg(e, T);
  const { p, ch } = maloPos(d, T);
  const inv = inventaire(d, T);
  const ouv = parle(d, "moi", T, ditMalo);
  const charge = inv.gateau;
  let pose: Pose = charge ? porte(Tp, 0) : debout(Tp, 0);
  if (ch.v > 0.25) {
    pose = marche(ch.d * 3.4, charge ? 0.75 : 1);
    if (charge) pose = { ...pose, bg: porte(Tp).bg, bd: porte(Tp).bd };
  }
  let ry = ch.v > 0.25 ? ch.dir : 0;
  let face = F("normal", "doux", "sourire");
  let echarpe = false;
  let droite: Tient = "rien";
  let rouge = 0;
  let lacet = 0;
  let tangage = 0;
  // ================================================================ S1 la boulangerie
  if (s === 1) {
    if (T >= e.cuts.s1int) {
      ry = PI;
      face = F("normal", "doux", "sourire", [0, 0]);
      if (T < e.uneB) pose = index(pose, fen(T, e.je1 + 0.2, e.je1 + 0.5, e.baguette1 + 0.4, e.baguette1 + 0.7));
      if (T >= e.uneB) face = F("normal", "haut", "pince");
      if (T >= e.croissant) face = F("grand", "haut", "pince", [0, 0], { sueur: false });
      if (T >= e.deux) face = F("rond", "haut", "o");
      if (T >= e.gateau1 + 0.3) face = F("points", "haut", "beant", [0, 0], { sueur: true });
      if (T >= e.oui1a - 0.1) face = F("normal", "inquiet", ouv ? "dents" : "grimace", [0, 0], { sueur: true });
      if (T >= e.oui1d - 0.05) face = F("tic", "inquiet", ouv ? "dents" : "grimace", [0, 0], { sueur: true });
      if (T >= e.oui1d + 0.5) face = F("mifermes", "inquiet", "tremble", [0, 0], { sueur: true });
      if (charge) pose = titube(Tp, 0.35);
    } else face = F("normal", "doux", "sourire", [0.3, 0]);
  }
  // ================================================================ S2 la librairie
  if (s === 2) {
    if (T >= e.cuts.s2int) {
      ry = PI;
      face = F("normal", "doux", "sourire");
      if (T >= e.tu2) face = F("normal", "haut", "pince", [0.2, -0.3]);
      if (T >= e.quarante2) {
        face = F("grand", "haut", "o", [0.2, -0.6]);
        tangage = -0.35;
      }
      if (T >= e.en2) {
        face = F("points", "haut", "beant", [0, 0]);
        tangage = 0;
      }
      if (T >= e.je2 - 0.05) face = F("normal", "inquiet", ouv ? "dents" : "grimace", [0, 0], { sueur: true });
      if (T >= e.oui2 - 0.05) face = F("mifermes", "inquiet", ouv ? "dents" : "tremble", [0, 0], { sueur: true });
      if (T >= e.pileVers + 0.36) {
        // la pile atterrit sur son dos : il plie
        const k = Math.exp(-(T - e.pileVers - 0.36) / 0.25);
        pose = titube(Tp, 0.5 + 0.5 * k);
        pose.y = (pose.y ?? 0) - 0.18 * k;
        face = F("spirale", "inquiet", "tremble", [0, 0], { sueur: true });
      }
    } else face = F("mifermes", "doux", "sourire", [0.4, 0]);
  }
  // ================================================================ S3 le café
  if (s === 3) {
    ry = ch.v > 0.25 ? ch.dir : melA(viserA(p, L(1, 7.8, 0, -2.6)), 0, 0.45);
    pose = ch.v > 0.25 ? pose : titube(Tp, 0.3);
    face = F("mifermes", "inquiet", "sourire", [0.3, 0], { sueur: true });
    if (T >= e.tu3) face = F("normal", "haut", "pince", [0.5, 0]);
    if (T >= e.toute3) face = F("grand", "haut", "o", [0.3, 0]);
    if (T >= e.oui3 - 0.05) face = F("mifermes", "inquiet", ouv ? "dents" : "tremble", [0, 0], { sueur: true });
    if (T >= e.porte3) face = F("rond", "haut", "beant", [0.2, -0.7], { sueur: true });
    if (T >= e.envole + 0.3) {
      face = F("grand", "inquiet", "o", [0.4, -0.8], { larmes: true });
      tangage = -0.4;
      lacet = 0.35;
    }
    if (T >= e.merci) {
      face = F("mifermes", "inquiet", "tremble", [-0.6, 0], { larmes: true });
      tangage = 0;
      lacet = -0.5;
    }
  }
  // ================================================================ S4 la fête du radis
  if (s === 4) {
    if (T < e.cuts.s4scene) {
      ry = ch.v > 0.25 ? ch.dir : melA(viserA(p, L(1, 26.6, 0, -1.5)), 0, 0.35);
      if (ch.v <= 0.25) pose = titube(Tp, 0.3);
      face = F("mifermes", "inquiet", "sourire", [-0.3, 0], { sueur: true });
      if (T >= e.tu4) face = F("normal", "haut", "pince", [-0.4, 0]);
      if (T >= e.fete4) face = F("grand", "haut", "o", [-0.4, 0]);
      if (T >= e.oui4 - 0.05) face = F("mifermes", "inquiet", ouv ? "dents" : "tremble", [0, 0], { sueur: true });
    } else {
      // la mascotte danse sur la scène, sourire figé
      ry = 0;
      pose = danse(Tp);
      face = F("joie", "inquiet", "dents", [0, 0], { sueur: true });
      if (T >= e.sous) face = F("tic", "inquiet", "dents", [0, 0], { sueur: true });
    }
  }
  // ================================================================ S5 la chèvre
  if (s === 5) {
    const titu = T < e.chute;
    ry = ch.v > 0.25 ? melA(ch.dir, 0, 0.4) : 0;
    if (titu) pose = ch.v > 0.25 ? { ...marche(ch.d * 3.4, 0.7), bg: porte(Tp).bg, bd: porte(Tp).bd, roulis: 0.12 * Math.sin(Tp * 3.1) } : titube(Tp, 1);
    face = F("mifermes", "inquiet", "tremble", [0, 0], { sueur: true });
    if (T >= e.costume5) face = F("spirale", "inquiet", "tremble", [0, 0], { sueur: true });
    if (T >= e.tu5 - 0.1) {
      face = F("normal", "haut", "pince", [0.6, 0.3], { sueur: true });
      lacet = 0.6;
      tangage = 0.25;
    }
    if (T >= e.chevre5) face = F("grand", "haut", "o", [0.6, 0.5], { sueur: true });
    if (T >= e.juste) face = F("rond", "inquiet", "beant", [0.6, 0.3], { sueur: true });
    if (T >= e.la5) {
      face = F("grand", "inquiet", "o", [0.4, 0.9], { sueur: true });
      lacet = 0.45;
      tangage = 0.5;
    }
    if (T >= e.elle) {
      face = F("tic", "inquiet", "pince", [0.4, 0.9], { sueur: true });
      lacet = 0.4;
      tangage = 0.45;
    }
    if (T >= e.et5) {
      // il tremble, rouge, veine
      face = F("furie", "colere", "dents", [0, 0], { veine: true });
      rouge = T >= e.craque ? 3 : 2;
      lacet = 0;
      tangage = 0;
      const tr = Math.sin(T * 55) * 0.04 * k01(T, e.et5, e.craque);
      pose = { ...pose, roulis: (pose.roulis ?? 0) * 0.3 + tr };
    }
    if (T >= e.non - 0.08) {
      pose = mixP(pose, cri(Tp), k01(T, e.non - 0.08, e.non + 0.06));
      face = F("furie", "colere", "beant", [0, 0], { veine: true });
      rouge = 3;
    }
    if (T >= e.gel0) face = F("grand", "haut", "beant", [0, 0], { sueur: true });
  }
  // ================================================================ S6 le silence
  if (s === 6) {
    ry = 0;
    pose = mixP(cri(Tp), debout(Tp, 0), k01(T, e.silence + 0.3, e.toute6));
    face = F("grand", "haut", "pince", [0, 0], { sueur: true });
    if (T >= e.toute6) face = F("points", "haut", "pince", [-0.5, 0], { sueur: true });
    if (T >= e.ilA) face = F("rond", "haut", "o", [-0.6, 0], { sueur: true });
    if (T >= e.enfin - 0.2) {
      ry = melA(0, viserA(p, mairePos(d, T)), 0.6);
      face = F("grand", "haut", "o", [-0.4, 0]);
    }
    if (T >= e.chaque) face = F("plisse", "un_haut", "pince", [-0.4, 0]);
  }
  // ================================================================ S7 le nouveau maire
  if (s === 7) {
    if (T < e.cuts.s7pupitre) {
      ry = melA(0, viserA(p, mairePos(d, T)), 0.6);
      pose = debout(Tp, 0);
      face = F("plisse", "un_haut", "pince", [-0.3, 0]);
      if (T >= e.celui) face = F("grand", "haut", "o", [-0.3, 0]);
      if (T >= e.tuVeux) face = F("rond", "haut", "o", [-0.3, -0.2], { sueur: true });
      if (T >= e.etPar) face = F("rond", "haut", "pince", [0, 0], { sueur: true });
      if (T >= e.oui7 - 0.05) {
        face = F("rond", "haut", ouv ? "o" : "pince", [0, 0], { sueur: true });
        pose = joues(pose, fen(T, e.oui7 + 0.3, e.oui7 + 0.55, e.oui7 + 3, e.oui7 + 4));
      }
      echarpe = T >= e.oui7 + 0.25;
    } else {
      // au pupitre, en maire (costume de radis rongé + écharpe), premier décret
      ry = 0;
      echarpe = true;
      pose = pupitre(Tp, 0);
      face = F("plisse", "fronces", ouv ? "dents" : "smirk", [0, 0]);
      const kT = e.tamponD;
      pose = tampon(pose, fen(T, kT - 0.45, kT - 0.12, kT, kT + 0.05), fen(T, kT - 0.06, kT, kT + 0.15, kT + 0.45));
      droite = T < e.interdit + 0.2 ? "tampon" : "rien";
      if (T >= e.interdit) face = F("joie", "doux", ouv ? "dents" : "grand_sourire", [0, 0]);
      if (T >= e.la7) {
        face = F("normal", "doux", ouv ? "dents" : "grand_sourire", [0.6, 0.2]);
        lacet = 0.5;
        tangage = 0.2;
        pose = presente(pose, fen(T, e.la7, e.la7 + 0.3, e.etToi - 0.2, e.etToi + 0.2));
      }
      if (T >= e.etToi) {
        face = F("normal", "un_haut", ouv ? "dents" : "smirk", [0, 0]);
        lacet = 0;
        tangage = 0;
      }
    }
  }
  if (lacet || tangage) pose = regarde(pose, lacet, tangage);
  return { id: "malo", role: "malo", p, ry, pose, face, ouv, rouge, echarpe, droite, inv };
}

// ------------------------------------------------------------------ Le maire
export function mairePos(d: DonneesB, T: number): V3 {
  const e = d.e;
  const s = sceneA(e, T);
  if (s === 4) return L(1, 26.4, 0, -1.4);
  if (s === 6 || (s === 7 && T < e.cuts.s7pupitre)) return chemin([[e.enfin - 0.15, MAIRE0[0], MAIRE0[2]], [e.enfin + 0.85, -1.55, -0.7]], T).p;
  if (s === 7) return [-2.15, 0, -7.25];
  return MAIRE0;
}
export function maire(d: DonneesB, T: number): Act | null {
  const e = d.e;
  const s = sceneA(e, T);
  if (s >= 1 && s <= 3) return null;
  const Tp = tg(e, T);
  const ouv = parle(d, "maire", T);
  const p = mairePos(d, T);
  let ry = 0;
  let pose: Pose = pupitre(Tp, 2);
  let face = F("joie", "haut", "dentifrice");
  let echarpe = true;
  let droite: Tient = "rien";
  let lacet = 0;
  // S0 : la règle, au pupitre
  if (s === 0) {
    face = F("normal", "haut", ouv ? "dents" : "dentifrice", [0, 0]);
    pose = index(pose, fen(T, e.une0 - 0.1, e.une0 + 0.15, e.regle0 + 0.4, e.regle0 + 0.7));
    if (T >= e.ici - 0.1) pose = { ...pose, bg: mixM(pose.bg, [-1.0, 0.85, -0.5], fen(T, e.ici - 0.1, e.ici + 0.2, e.toujours - 0.1, e.toujours + 0.1)), bd: mixM(pose.bd, [-1.0, 0.85, -0.5], fen(T, e.ici - 0.1, e.ici + 0.2, e.toujours - 0.1, e.toujours + 0.1)) };
    if (T >= e.toujours - 0.05) {
      // le poing sur le pupitre
      const kP = fen(T, e.toujours - 0.15, e.toujours, e.toujours + 0.25, e.toujours + 0.5);
      pose = { ...pose, bd: mixM(pose.bd, [-1.4, -0.1, -0.2], kP) };
      face = F("plisse", "fronces", ouv ? "dents" : "dentifrice");
    }
    if (T >= e.signe) face = F("joie", "haut", "dentifrice");
    if (T >= e.sourire0 - 0.1) face = F("normal", "haut", "dentifrice", [0, 0]);
  }
  // S4 : la fête du radis, il propose la mascotte
  if (s === 4) {
    ry = melA(viserA(p, maloPos(d, T).p), 0, 0.35);
    pose = debout(Tp, 2);
    face = F("joie", "haut", ouv ? "dents" : "dentifrice", [0.5, 0]);
    pose = presente(pose, fen(T, e.fete4 - 0.2, e.fete4 + 0.1, e.oui4, e.oui4 + 0.3));
    if (T >= e.cuts.s4scene) {
      ry = melA(viserA(p, L(1, SCENE_FETE.x, 0, -3.6)), 0, 0.3);
      pose = applaudit(debout(Tp, 2), 1, T);
      face = F("joie", "haut", "dentifrice", [0, -0.2]);
    }
  }
  // S5 : au pupitre, il observe
  if (s === 5) {
    face = F("normal", "haut", "dentifrice", [0, 0]);
    if (T >= e.non) face = F("grand", "haut", "o");
    if (T >= e.gel0) face = F("points", "haut", "o");
  }
  // S6 : « Enfin ! » il accourt, aux anges ; puis l'aveu
  if (s === 6) {
    face = F("points", "haut", "o");
    if (T >= e.ilA) face = F("grand", "haut", "o", [0, 0]);
    if (T >= e.enfin - 0.15) {
      const ch = chemin([[e.enfin - 0.15, MAIRE0[0], MAIRE0[2]], [e.enfin + 0.85, -1.55, -0.7]], T);
      ry = ch.v > 0.3 ? ch.dir : melA(viserA(p, [0, 0, 0]), 0, 0.3);
      pose = ch.v > 0.3 ? bravo(marche(ch.d * 3.0, 1.4), 1, T) : bravo(debout(Tp, 2), fen(T, e.enfin, e.enfin + 0.1, e.douze - 0.2, e.douze + 0.2), T);
      face = F("etoiles", "haut", ouv ? "beant" : "grand_sourire", [0, 0], { larmes: true });
    }
    if (T >= e.douze) face = F("joie", "haut", ouv ? "dents" : "grand_sourire", [0.6, 0], { larmes: true });
    if (T >= e.chaque) {
      face = F("mifermes", "inquiet", ouv ? "dents" : "droite", [0.6, 0]);
      pose = mixP(pose, abattu(Tp), 0.5);
    }
    if (T >= e.et6) {
      face = F("rond", "inquiet", ouv ? "beant" : "o", [0.6, 0], { larmes: true });
      pose = joues(debout(Tp, 2), fen(T, e.et6 - 0.1, e.et6 + 0.15, e.le7 + 0.2, e.le7 + 0.5));
    }
  }
  // S7 : le règlement, l'écharpe tendue
  if (s === 7) {
    if (T < e.cuts.s7pupitre) {
      ry = melA(viserA(p, [0, 0, 0]), 0, 0.3);
      pose = debout(Tp, 2);
      face = F("normal", "haut", ouv ? "dents" : "dentifrice", [0.6, 0]);
      pose = index(pose, fen(T, e.le7 + 0.1, e.le7 + 0.35, e.celui + 0.5, e.celui + 0.8));
      if (T >= e.tuVeux - 0.45) {
        const kR = k01(T, e.tuVeux - 0.45, e.echarpe7 + 0.1);
        pose = kR < 1 ? retire(pose, kR) : tend(pose, 1);
        echarpe = kR < 0.5;
        droite = kR >= 0.5 ? "echarpe" : "rien";
        face = F("joie", "haut", ouv ? "dents" : "dentifrice", [0.6, 0]);
      }
      if (T >= e.oui7 + 0.25) {
        droite = "rien";
        pose = bravo(debout(Tp, 2), k01(T, e.oui7 + 0.25, e.oui7 + 0.5), T);
        face = F("etoiles", "haut", "grand_sourire", [0.6, 0], { larmes: true });
      }
    } else {
      // libéré : sans écharpe, il applaudit à côté du pupitre
      echarpe = false;
      ry = 0.35;
      pose = applaudit(debout(Tp, 2), fen(T, e.premier, e.premier + 0.2, e.la7, e.la7 + 0.3), T);
      face = F("joie", "doux", "grand_sourire", [0.5, 0]);
      if (T >= e.etToi) {
        pose = { ...pose, bg: mixM(pose.bg, [-2.75 + 0.25 * Math.sin(T * 8), 0.6, -0.3], k01(T, e.etToi, e.etToi + 0.3)) };
        face = F("joie", "doux", "dentifrice", [0, 0]);
      }
    }
  }
  if (lacet) pose = regarde(pose, lacet);
  return { id: "maire", role: "maire", p, ry, pose, face, ouv, echarpe, droite };
}

// ------------------------------------------------------------------ Le boulanger, la libraire, le serveur
export function boulanger(d: DonneesB, T: number): Act | null {
  const e = d.e;
  if (sceneA(e, T) !== 1) return null;
  const ouv = parle(d, "boulanger", T);
  const p = L(2, 0, 0, -2.0);
  let pose = debout(T, 3);
  let face = F("joie", "haut", ouv ? "dents" : "grand_sourire");
  let droite: Tient = "rien";
  let gauche: Tient = "rien";
  if (T >= e.uneB - 0.25 && T < e.oui1a) {
    droite = "baguette";
    pose = { ...pose, bd: mixM(pose.bd, [-1.6, 0.1, -0.7], k01(T, e.uneB - 0.25, e.uneB)) };
  }
  if (T >= e.croissant - 0.2 && T < e.oui1b) {
    gauche = "croissant";
    pose = { ...pose, bg: mixM(pose.bg, [-1.7, 0.1, -0.6], k01(T, e.croissant - 0.2, e.croissant + 0.05)) };
  }
  if (T >= e.deux - 0.2 && T < e.oui1c) {
    gauche = "croissants";
    face = F("joie", "un_haut", ouv ? "dents" : "smirk");
  }
  if (T >= e.gateau1 - 0.1) {
    // il présente le gâteau de mariage, des deux mains
    face = F("etoiles", "haut", ouv ? "beant" : "grand_sourire");
    pose = presente(pose, fen(T, e.gateau1 - 0.1, e.gateau1 + 0.2, e.oui1a, e.oui1a + 0.3));
    pose = { ...pose, bg: mixM(pose.bg, [-1.15, 0.75, -0.5], fen(T, e.gateau1 - 0.1, e.gateau1 + 0.2, e.oui1a, e.oui1a + 0.3)) };
  }
  if (T >= e.oui1a) face = F("joie", "doux", "grand_sourire");
  // à chaque « Oui », il pose l'article dans les bras de Malo
  for (const t0 of [e.oui1a, e.oui1b, e.oui1c]) pose = tend(pose, fen(T, t0 - 0.12, t0 + 0.05, t0 + 0.25, t0 + 0.45));
  pose = tend(pose, fen(T, e.gateauVers - 0.1, e.gateauVers + 0.12, e.gateauVers + 0.35, e.gateauVers + 0.6));
  return { id: "boulanger", role: "boulanger", p, ry: 0, pose, face, ouv, droite, gauche };
}
export function libraire(d: DonneesB, T: number): Act | null {
  const e = d.e;
  if (sceneA(e, T) !== 2) return null;
  const ouv = parle(d, "libraire", T);
  const p = L(3, 0.7, 0, -2.05);
  let pose = debout(T, 4);
  let face = F("mifermes", "plat", ouv ? "o" : "droite", [-0.4, 0]);
  pose = presente({ ...pose, bd: pose.bd }, 0);
  // elle désigne la pile, sans enthousiasme
  pose = { ...pose, bg: mixM(pose.bg, [-1.0, 0.7, -0.6], fen(T, e.tu2 + 0.2, e.tu2 + 0.5, e.je2, e.je2 + 0.3)) };
  if (T >= e.je2) face = F("mifermes", "un_haut", "droite", [-0.4, 0]);
  if (T >= e.oui2 - 0.1) {
    pose = { ...pose, bg: mixM(pose.bg, [-1.45, 0.35, -0.2], fen(T, e.oui2 - 0.1, e.oui2 + 0.05, e.oui2 + 0.4, e.oui2 + 0.7)) };
    face = F("mifermes", "plat", "smirk", [-0.4, 0]);
  }
  return { id: "libraire", role: "libraire", p, ry: -0.15, pose, face, ouv };
}
export function serveur(d: DonneesB, T: number): Act | null {
  const e = d.e;
  if (sceneA(e, T) !== 3) return null;
  const ouv = parle(d, "serveur", T);
  const p = L(1, 7.9, 0, -2.6);
  const ry = melA(viserA(p, maloPos(d, T).p), 0, 0.3);
  let pose = debout(T, 5);
  // plateau levé à gauche
  pose = { ...pose, bg: [-1.15, 0.35, -1.35] };
  let face = F("plisse", "un_haut", ouv ? "dents" : "smirk", [-0.3, 0]);
  pose = presente(pose, fen(T, e.toute3 - 0.2, e.toute3 + 0.1, e.oui3, e.oui3 + 0.3));
  if (T >= e.oui3) face = F("joie", "haut", "grand_sourire", [-0.3, 0]);
  if (T >= e.merci) pose = trinque(pose, k01(T, e.merci - 0.1, e.merci + 0.15), T);
  return { id: "serveur", role: "serveur", p, ry, pose, face, ouv, gauche: "plateau" };
}

// ------------------------------------------------------------------ La fillette et la chèvre
export function filletteChemin(e: Ev): KF[] {
  return [
    [e.tu5 - 1.0, 3.6, 5.6],
    [e.tu5 - 0.05, 1.75, 1.0],
  ];
}
export function fillette(d: DonneesB, T: number): Act | null {
  const e = d.e;
  const s = sceneA(e, T);
  if (s < 5) return null;
  const Tp = tg(e, T);
  const ouv = parle(d, "fillette", T);
  const ech = 0.66;
  if (s === 7 && T >= e.cuts.s7pupitre) {
    const p: V3 = [2.55, 0, -6.55];
    let pose = bravo(debout(Tp, 6), fen(T, e.pop7, e.pop7 + 0.2, e.la7, e.la7 + 0.4), T, 1);
    if (T >= e.etToi) pose = bravo(debout(Tp, 6), 1, T, 1);
    return { id: "fillette", role: "fillette", p, ry: -0.25, ech, pose, face: F("joie", "doux", "grand_sourire", [-0.4, 0], { rose: true }), ouv: 0 };
  }
  const ch = chemin(filletteChemin(e), T);
  if (T < e.tu5 - 1.0) return null;
  const p = ch.p;
  let ry = ch.v > 0.25 ? ch.dir : melA(viserA(p, [0, 0, 0]), 0, 0.25);
  let pose: Pose = ch.v > 0.25 ? marche(ch.d * 4.4, 0.9) : debout(Tp, 6);
  pose = laisse(pose);
  let face = F("normal", "doux", "sourire", [-0.3, -0.3], { rose: true });
  if (T >= e.tu5) face = F("joie", "haut", ouv ? "dents" : "grand_sourire", [-0.4, -0.4], { rose: true });
  if (T >= e.juste) face = F("normal", "doux", ouv ? "o" : "sourire", [-0.4, -0.5], { rose: true });
  if (T >= e.la5) {
    // elle a confié la chèvre : les mains dans le dos, innocente
    pose = { ...debout(Tp, 6), bg: [0.35, 0.1, -0.9], bd: [0.35, 0.1, -0.9] };
    face = F("joie", "doux", "sourire", [-0.4, -0.3], { rose: true });
  }
  if (T >= e.non) face = F("rond", "haut", "o", [-0.5, -0.4]);
  if (s >= 6) {
    face = F("grand", "haut", "o", [-0.5, -0.4]);
    if (T >= e.ilA) {
      face = F("joie", "haut", parle(d, "foule2", T) ? "beant" : "grand_sourire", [-0.5, -0.4], { rose: true });
      pose = bravo(pose, fen(T, e.ilA - 0.05, e.ilA + 0.15, e.enfin, e.enfin + 0.4), T, 2);
    }
    if (T >= e.oui7 + 0.25) pose = bravo(pose, k01(T, e.oui7 + 0.25, e.oui7 + 0.5), T, 2);
  }
  return { id: "fillette", role: "fillette", p, ry, ech, pose, face, ouv };
}
/** La chèvre : position, lacet, tête (lacet, tangage), mâchoire, regard, morceau de costume en bouche, sursaut, écharpe. */
export type Chevre = { p: V3; ry: number; tete: [number, number]; mache: number; regard: [number, number]; yeux: "normal" | "grand" | "ferme"; morceau: boolean; saut: number; echarpe: boolean; bele: number; pas: number };
export function chevre(d: DonneesB, T: number): Chevre | null {
  const e = d.e;
  const s = sceneA(e, T);
  if (s < 5) return null;
  const Tp = tg(e, T);
  if (s === 7 && T >= e.cuts.s7pupitre) {
    const bele = fen(T, e.chevre7, e.chevre7 + 0.08, e.chevre7 + 0.5, e.chevre7 + 0.7);
    return { p: [1.5, 0, -6.95], ry: -0.15, tete: [0.1 * Math.sin(Tp * 1.3), -0.15 - 0.25 * bele], mache: 0.5 + 0.5 * Math.sin(Tp * 9), regard: [0, 0], yeux: bele > 0.3 ? "ferme" : "grand", morceau: false, saut: 0, echarpe: true, bele, pas: 0 };
  }
  if (T < e.tu5 - 1.0) return null;
  const fl = chemin(filletteChemin(e), T);
  const depart = e.la5 - 1.35;
  if (T < depart) {
    // elle suit la fillette, à sa gauche ; à l'arrêt, tournée vers nous (et un peu vers Malo) : on voit sa frimousse
    const p: V3 = [fl.p[0] + 0.85, 0, fl.p[2] - 0.2];
    const ry = fl.v > 0.25 ? fl.dir : -0.35;
    const bele = fen(T, e.chevre5 + 0.1, e.chevre5 + 0.2, e.chevre5 + 0.7, e.chevre5 + 0.9);
    return { p, ry, tete: [0, -0.2 - 0.3 * bele], mache: 0, regard: [-0.4, -0.3], yeux: bele > 0.3 ? "ferme" : "grand", morceau: false, saut: 0, echarpe: false, bele, pas: fl.d * 6 };
  }
  // elle file brouter le costume de Malo, côté gauche (contrôle du rendu : côté droit, la fillette et le gâteau masquaient sa tête) :
  // elle contourne la fillette par devant, au petit galop
  const arrivee = e.la5 + 0.25;
  const ch = chemin([[depart, 2.6, 0.8], [depart + 0.3, 2.3, 1.9], [depart + 0.8, 0.6, 2.0], [depart + 1.25, -1.3, 1.5], [arrivee, -1.15, 0.35]], T);
  const p = ch.p;
  // arrivée : le corps de 3/4 vers nous, la tête tournée de côté et baissée, dans le bas du costume (sous le gâteau) : on voit sa frimousse
  let ry = T < arrivee ? ch.dir : 0.5;
  let tete: [number, number] = T < arrivee ? [0, 0.35] : [0.85, 0.45];
  let mache = T >= e.mange ? 0.5 + 0.5 * Math.sin(Tp * 13) : 0;
  let regard: [number, number] = [0, -0.3];
  let morceau = T >= e.morsure0;
  let yeux: Chevre["yeux"] = "grand";
  let saut = 0;
  if (T >= e.elle - 0.1) {
    // « Elle me regarde » : tête levée vers lui (et vers nous), mâchouille, un bout de radis qui pend
    // la tête se relève et se tourne vers l'objectif
    tete = [0.1, -0.45];
    regard = [0.1, -0.5];
    mache = 0.5 + 0.5 * Math.sin(Tp * 8);
  }
  if (T >= e.non) {
    saut = Math.max(0, Math.sin(PI * borne((T - e.non) / 0.45))) * 0.7;
    yeux = "grand";
    mache = 0;
    morceau = T < e.non + 0.3;
  }
  if (s >= 6) {
    ry = viserA(p, [0, 0, 0.15]) + 0.6;
    tete = [0.2 * Math.sin(Tp * 0.9), 0];
    regard = [0, 0];
    mache = 0.5 + 0.5 * Math.sin(Tp * 9);
    morceau = false;
  }
  return { p, ry, tete, mache, regard, yeux, morceau, saut, echarpe: false, bele: 0, pas: ch.d * 6 };
}

// ------------------------------------------------------------------ La foule (douze habitants)
export const NB_FOULE = 12;
/** Place assignée à l'habitant i dans la scène s : position, lacet par défaut, assis ou non ; null = absent. */
export function placeFoule(e: Ev, i: number, s: number, T: number): { p: V3; assis: boolean } | null {
  // l'assemblée devant le pupitre (S0 et le premier décret)
  const assemblee = (): V3 => {
    const cote = i % 2 ? 1 : -1;
    const j = Math.floor(i / 2);
    const xs = [2.3, 3.4, 4.6, 2.6, 3.9, 5.3];
    const zs = [-4.1, -3.0, -4.3, -1.9, -1.5, -2.9];
    return [cote * xs[j], 0, zs[j]];
  };
  if (s === 0) return i < 8 ? { p: assemblee(), assis: false } : null;
  if (s === 3) {
    const places: Array<[number, number, boolean]> = [
      [3.0, -4.7, true],
      [4.4, -4.7, true],
      [8.5, -4.7, true],
      [9.9, -4.7, true],
      [6.6, -3.3, true], // (contrôle du rendu : en [3,3, -1,0], il était sur le trajet de Malo et masquait « Jour trois »)
      [10.2, -1.3, true],
      [11.6, -2.6, false],
      [2.0, -2.7, false],
      [12.4, -4.2, false],
    ];
    const q = places[i];
    return q ? { p: L(1, q[0], 0, q[1]), assis: q[2] } : null;
  }
  if (s === 4) {
    // une trouée devant le maire et Malo (x 25,5–29,5) : les caméras y passent
    const xs = [24.2, 30.8, 32.0, 33.2, 34.4, 23.2, 35.4, 24.6, 31.0, 32.4, 33.8, 35.0];
    const zs = [0.9, 0.6, 1.0, 0.6, 1.0, 2.0, 1.7, 2.6, 2.6, 2.9, 2.6, 2.9];
    return { p: L(1, xs[i], 0, zs[i]), assis: false };
  }
  if (s === 5 || s === 6 || (s === 7 && T < e.cuts.s7pupitre)) {
    // l'anneau autour de Malo (trouées vers la caméra et vers le pupitre)
    const angles = [52, 74, 96, 118, 140, 220, 242, 264, 286, 308, 162, 198];
    const r = i >= 10 ? 6.6 : 4.9 + 0.35 * ((i * 7) % 3);
    const a = (angles[i] * PI) / 180;
    return { p: [Math.sin(a) * r, 0, Math.cos(a) * r], assis: false };
  }
  if (s === 7) return i < 10 ? { p: assemblee(), assis: false } : null;
  return null;
}
export function villageois(d: DonneesB, T: number, i: number): Act | null {
  const e = d.e;
  const s = sceneA(e, T);
  const q = placeFoule(e, i, s, T);
  if (!q) return null;
  const Tp = tg(e, T);
  const p = q.p;
  const g = i * 1.37;
  // qui parle dans le chœur : trois voix réparties sur la foule
  const voix = ["foule", "foule2", "foule3"][i % 3];
  const ouv = parle(d, voix, T);
  let pose: Pose = q.assis ? assis(Tp, ASSISE, g) : debout(Tp, g);
  let cible: V3 = [0, 2.3, 0];
  let face = F("normal", "doux", "sourire", [0, 0]);
  let droite: Tient = "rien";
  // S0 : l'assemblée écoute le maire, hoche la tête à « oui »
  if (s === 0) {
    cible = [0, 2.6, MAIRE0[2]];
    face = F("joie", "doux", "grand_sourire", [0, -0.2]);
    if (T >= e.oui0 && T < e.toujours + 0.6) pose = { ...pose, tete: [0, 0.18 * Math.max(0, Math.sin((T - e.oui0) * 12)), 0] };
  }
  // S3 : la terrasse ; « Merci Malo ! » verres levés
  if (s === 3) {
    const m = maloPos(d, T).p;
    cible = [m[0], 2.3, m[2]];
    droite = "verre";
    face = F("normal", "doux", "sourire", [0, 0]);
    if (T >= e.toute3) face = F("grand", "haut", "o", [0, 0]);
    if (T >= e.oui3) face = F("joie", "haut", "grand_sourire", [0, 0]);
    if (T >= e.merci - 0.1) {
      pose = trinque(pose, k01(T, e.merci - 0.15 + (i % 3) * 0.03, e.merci + 0.1), T, g);
      face = F("joie", "haut", ouv ? "beant" : "grand_sourire", [0, 0]);
    }
  }
  // S4 : la fête ; bras en l'air sous les confettis
  if (s === 4) {
    const m = maloPos(d, T).p;
    cible = T >= e.cuts.s4scene ? [m[0], 2.8, m[2]] : [L(1, 27, 0, -1)[0], 2.3, -1];
    face = F("joie", "haut", "grand_sourire", [0, -0.2]);
    if (T >= e.voila) pose = applaudit(pose, 1, T + g);
    if (T >= e.radis4 - 0.1) pose = bravo(debout(Tp, g), 1, T, g);
  }
  // S5 → S7 : l'anneau autour de Malo
  if (s === 5 || s === 6 || (s === 7 && T < e.cuts.s7pupitre)) {
    const m = maloPos(d, T).p;
    cible = [m[0], 2.2, m[2]];
    face = F("normal", "doux", "sourire", [0, 0]);
    if (s === 5 && T < e.tu5) face = F("normal", "haut", "o", [0, 0]);
    if (T >= e.la5) face = F("normal", "doux", "smirk", [0, 0]);
    if (T >= e.non) face = F("grand", "haut", "o", [0, 0]);
    if (T >= e.gel0) face = F("points", "haut", "o", [0, 0]);
    if (T >= e.silence - 0.15) face = F("rond", "haut", "beant", [0, 0], { sueur: i % 2 === 0 });
    if (T >= e.ilA - 0.08) {
      // le chœur : tous en même temps, bras en l'air, bouches grandes ouvertes
      face = F("etoiles", "haut", ouv ? "beant" : "grand_sourire", [0, 0]);
      pose = bravo(pose, fen(T, e.ilA - 0.08, e.ilA + 0.08, e.enfin + 0.2, e.enfin + 0.6), T, g);
    }
    if (T >= e.enfin) {
      cible = [mairePos(d, T)[0], 2.4, mairePos(d, T)[2]];
      face = F("joie", "haut", "grand_sourire", [0, 0]);
    }
    if (T >= e.chaque) face = F("normal", "inquiet", "o", [0, 0]);
    if (T >= e.le7) face = F("normal", "haut", "sourire", [0, 0]);
    // « …devient maire. » : « ooooh » de la foule
    if (T >= e.celui + 0.6 && T < e.tuVeux) face = F("rond", "haut", "o", [0, 0]);
    if (T >= e.oui7 + 0.2) {
      cible = [m[0], 2.2, m[2]];
      face = F("joie", "haut", "beant", [0, 0]);
      pose = bravo(pose, k01(T, e.oui7 + 0.2 + (i % 4) * 0.04, e.oui7 + 0.45), T, g);
    }
  }
  // S7 : le premier décret ; confettis, applaudissements
  if (s === 7 && T >= e.cuts.s7pupitre) {
    cible = [0, 2.6, MAIRE0[2]];
    face = F("joie", "haut", "grand_sourire", [0, -0.2]);
    pose = applaudit(pose, fen(T, e.pop7 + 0.3, e.pop7 + 0.5, e.etToi, e.etToi + 0.4), T + g);
    if (T >= e.pop7 && T < e.pop7 + 1.2) pose = bravo(debout(Tp, g), fen(T, e.pop7, e.pop7 + 0.15, e.pop7 + 0.9, e.pop7 + 1.2), T, g);
    if (T >= e.interdit) face = F("joie", "haut", "dents", [0, -0.2]);
    if (T >= e.chevre7) face = F("etoiles", "haut", "grand_sourire", [0, -0.2]);
    if (T >= e.etToi) face = F("joie", "doux", "grand_sourire", [0, 0]);
  }
  // orientation : vers la cible (trichée vers la caméra côté +z)
  let ry = viserA(p, cible);
  if (q.assis) ry = melA(p[2] < -4 + LIEUX[1][2] ? 0 : PI, ry, 0.35);
  const lac = vers(p, ry, cible, 1.0);
  pose = regarde(pose, lac, pose.tete?.[1] ?? 0);
  return { id: `v${i}`, role: "villageois", v: i, p, ry, pose, face, ouv, droite };
}

/** Tous les personnages présents à l'instant T. */
export function acteurs(d: DonneesB, T: number): Act[] {
  const l: Array<Act | null> = [malo(d, T), maire(d, T), boulanger(d, T), libraire(d, T), serveur(d, T), fillette(d, T)];
  for (let i = 0; i < NB_FOULE; i++) l.push(villageois(d, T, i));
  return l.filter((a): a is Act => !!a);
}
export const acteur = (d: DonneesB, T: number, id: string): Act | null => acteurs(d, T).find((a) => a.id === id) ?? null;
/** Centre (monde) de la tête d'un acteur. */
export const teteDe = (a: Act): V3 => centreTete(a.p, a.ry, a.pose, a.ech ?? 1, a.rx ?? 0);

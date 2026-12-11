/**
 * « Le radar piéton » (humour) — l'histoire, image par image. Fichier PUR (aucun DOM, aucun tsx) : chargé aussi par node pour les sons.
 * TOUT est calé sur les mots de la voix : `t(d, scène, k)` = début RÉEL (piste audio) du mot k de la scène (le minutage est écrit avec
 * `decalage_mots` : l'instant réel d'un mot est `debut - decalage_mots`). Aucun temps fixe.
 * Un seul lieu : une rue en plein jour (trottoir, route, boutiques), le radar piéton sur son poteau, le poste du policier.
 * Running gag : FLASH → afficheur → le radar CRACHE un ticket → le policier l'attrape, arrache la souche, le COLLE sur le livreur.
 */
import type { Minutage, RecitBlocs } from "../../decoupage";
import type { DonneesConte } from "../lib";
import { G, PI, abattu, alea, borne, course, croise, debout, derapage, ecrit, fen, k01, lisse, mange, mel, mixM, mixP, pingouin, pas, rage, ralenti, saut, statue, sursaut, type Mb, type Pose, type V3 } from "./poses";

export type Rep = { qui: string; scene: number; debut: number; fin: number; mot0: number; mot1: number };
export type DonneesR = DonneesConte & {
  rep: Rep[];
  mots: Minutage["mots"];
  /** retard de la piste audio sur le minutage (s) */
  dec: number;
  /** [début réel, fin réelle] de chaque mot, par scène */
  mw: Array<Array<[number, number]>>;
  /** instants des événements (calculés une fois) */
  e: Ev;
};
export const R = (c: { data: unknown }) => c.data as DonneesR;
/** Début / fin réels du mot k de la scène s. */
export const t = (d: { mw: DonneesR["mw"] }, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[0] ?? 0;
export const f = (d: { mw: DonneesR["mw"] }, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[1] ?? 0;

export function completer(base: DonneesConte, r: RecitBlocs, m: Minutage): DonneesR {
  const dec = -((r as unknown as { decalage_mots?: number }).decalage_mots ?? 0);
  const mw: DonneesR["mw"] = m.scenes.map(() => []);
  for (const w of m.mots) (mw[w.scene] ??= []).push([w.debut + dec, w.fin + dec]);
  const rep = ((m as unknown as { repliques?: Rep[] }).repliques ?? []) as Rep[];
  const fin = Math.max(base.fin, m.duree + ((r as unknown as { queue?: number }).queue ?? 0));
  return { ...base, fin, rep, mots: m.mots, dec, mw, e: evenements({ mw }) };
}

// ------------------------------------------------------------------ Lieux (une seule rue)
/** Le radar : poteau en `p`, tourné de `ry` (son objectif regarde le trottoir, côté -x). */
export const RADAR = { p: [0.4, 0, -0.9] as V3, ry: -0.95 };
export const FR: V3 = [Math.sin(RADAR.ry), 0, Math.cos(RADAR.ry)];
/** Point dans le repère du radar (x vers sa gauche, z vers l'avant). */
export function radarPt(l: V3): V3 {
  const c = Math.cos(RADAR.ry);
  const s = Math.sin(RADAR.ry);
  return [RADAR.p[0] + l[0] * c + l[2] * s, RADAR.p[1] + l[1], RADAR.p[2] - l[0] * s + l[2] * c];
}
/** Géométrie du boîtier (repère local du radar). */
export const BOITE = { c: [0, 2.7, 0.05] as V3, s: [1.3, 0.9, 0.7] as V3, face: 0.4, fente: [0.25, 2.24, 0.12] as V3, ecran: [0.3, 2.86, 0.41] as V3, objectif: [-0.3, 2.82, 0.4] as V3, afficheur: [0, 2.44, 0.41] as V3, flash: [0, 3.27, 0.24] as V3 };
export const Q: V3 = [1.55, 0, 0.15];
export const P1: V3 = [-2.05, 0, 1.25];
export const Q2: V3 = [-0.75, 0, 1.25];
export const B2: V3 = [-3.75, 0, 1.3];
export const L1: V3 = [-3.5, 0, 1.3];
export const L2: V3 = [-2.5, 0, 1.3];
export const L3: V3 = [-1.3, 0, 1.3];
/** Devant le radar (le policier lui parle, lui colle sa contravention). */
export const G0: V3 = radarPt([-0.6, 0, 1.2]);
export const BANC1 = { p: [-8.0, 0, 1.1] as V3, long: 2.2 };
export const POUBELLE: V3 = [-12.5, 0, 1.15];
export const BANC2 = { p: [-31, 0, -2.55] as V3 };
export const ASSIS2: V3 = [-30.6, 0, -2.25];
export const SIEGE_BANC = 0.62;
export const ARBRE_FEUILLE: V3 = [2.9, 0, -2.6];

// ------------------------------------------------------------------ Événements
export type Ev = ReturnType<typeof evenements>;
export function evenements(d: { mw: DonneesR["mw"] }) {
  const T = (s: number, k: number) => t(d, s, k);
  const Fi = (s: number, k: number) => f(d, s, k);
  const flash1 = Math.max(0.12, T(0, 0) - 0.22);
  const e = {
    // 1 — le flash
    flash1,
    halte: T(0, 5),
    monsieur: T(0, 7),
    sonRadar: T(0, 9),
    quatorze: T(0, 14),
    trottoir1: T(0, 16),
    quoi: T(0, 19),
    pizza: T(0, 24),
    camera: T(0, 29),
    non: T(0, 32),
    contrav: T(0, 35),
    spit1: T(0, 35) + 0.05,
    souche1: T(0, 36),
    colle1: T(0, 37) + 0.04,
    marche1: T(0, 38),
    vite: T(0, 42),
    // 2 — le ralenti
    accord: T(1, 0),
    repars: T(1, 1),
    flash2: T(1, 5) - 0.04,
    suspecte: T(1, 6),
    souche2: T(1, 10),
    colle2: T(1, 11) + 0.04,
    etais: T(1, 12),
    deux: T(1, 14),
    justement: T(1, 18),
    bouchez: T(1, 20),
    escargots: T(1, 24),
    // 3 — les petits pas
    petits: T(2, 0),
    pingouin: T(2, 7),
    plume: T(2, 11),
    finPlume: Fi(2, 11),
    flash3: T(2, 12) - 0.04,
    demarche: T(2, 13),
    souche3: T(2, 16),
    colle3: T(2, 17) + 0.04,
    peur: T(2, 21),
    pigeons: T(2, 23),
    // 4 — l'immobile
    bon: T(3, 0),
    bouge: T(3, 2),
    reste: T(3, 5),
    comme: T(3, 7),
    statue: T(3, 9),
    flash4: T(3, 10) - 0.04,
    stationnement: T(3, 11),
    souche4: T(3, 15),
    colle4: T(3, 16) + 0.04,
    gare: T(3, 17),
    pieton: T(3, 25),
    // 5 — le craquage
    et5: T(4, 0),
    souche5: T(4, 1),
    colle5: T(4, 2) + 0.06,
    regard: T(4, 4),
    envers: T(4, 6),
    stop: T(4, 9),
    marre: T(4, 11),
    refuse: T(4, 15),
    jambes: T(4, 22),
    gardez: T(4, 24),
    papiers: T(4, 26),
    cours: T(4, 27),
    finCours: Fi(4, 29),
    // 6 — la poursuite
    arretez: T(5, 0),
    code: T(5, 5),
    jamais: T(5, 9),
    refroidit: T(5, 13),
    flash5: T(5, 15) - 0.05,
    vingt: T(5, 18),
    moi: T(5, 20),
    finMoi: Fi(5, 20),
    // 7 — le retournement
    agent: T(6, 0),
    exces6: T(6, 2),
    amende6: T(6, 7),
    ahNon: T(6, 8),
    toi: T(6, 10),
    flashes: T(6, 14),
    pas7: T(6, 15),
    contrav7: T(6, 16),
    souche7: T(6, 17),
    colle7: T(6, 18) + 0.03,
    collegue: T(6, 20),
    flash6: T(6, 21) - 0.06,
    amende8: T(6, 25),
    je: T(6, 26),
    mutation: T(6, 30),
    finMutation: Fi(6, 30),
    bureau: T(6, 31),
    assis: T(6, 34),
    finAssis: Fi(6, 34),
    // 8 — la pizza
    finalement: T(7, 0),
    pizza8: T(7, 2),
    mange: T(7, 5),
    etToi: T(7, 7),
    question: T(7, 12),
    finQuestion: Fi(7, 14),
  };
  // la course : départ, banc, poubelle (le livreur court à 4,4 u/s le long de z = 1,25)
  const depart = e.finCours - 0.12;
  const VL = 4.4;
  const xL = (tt: number) => L3[0] - VL * Math.max(0, tt - depart - 0.12);
  const quand = (x: number) => depart + 0.12 + (L3[0] - x) / VL;
  const depart2 = e.arretez + 0.42;
  const VP = 2.5;
  const xFlash = 0 - VP * (e.flash5 - depart2);
  return {
    ...e,
    depart,
    VL,
    banc: quand(BANC1.p[0]),
    kick: quand(POUBELLE[0] + 0.55),
    arrivee2: quand(-29.5),
    depart2,
    VP,
    xFlash,
    finStop: e.flash5 + 0.62,
    retour: e.finMoi + 0.12,
    spit2: e.flash2 + 0.42,
    spit3: e.flash3 + 0.42,
    spit4: e.flash4 + 0.42,
    spit8: e.flash6 + 0.4,
    xL0: xL(e.finCours),
  };
}

// ------------------------------------------------------------------ Voix
/** Bouche d'un personnage : 0 fermée, 1 ouverte, 2 grande, 3 énorme (cris). Ne s'anime QUE sur ses propres répliques. */
export function parle(d: DonneesR, qui: string, T: number): 0 | 1 | 2 | 3 {
  const u = T - d.dec;
  for (const r of d.rep) {
    if (r.qui !== qui || u < r.debut - 0.02 || u > r.fin + 0.06) continue;
    for (let i = r.mot0; i <= r.mot1; i++) {
      const w = d.mots[i];
      if (!w || u < w.debut - 0.02 || u > w.fin + 0.04) continue;
      const ph = Math.floor((u - w.debut) * 9.5 + i * 1.7);
      const fort = /[A-ZÉÈÀ]{3,}/.test(w.texte) && w.texte === w.texte.toUpperCase();
      if (fort) return ph % 3 === 0 ? 2 : 3;
      return ph % 3 === 0 ? 1 : 2;
    }
    return 0;
  }
  return 0;
}
/** Qui parle (pour la mise au point des plans) ; null : silence. */
export function locuteur(d: DonneesR, T: number): string | null {
  const u = T - d.dec;
  let best: string | null = null;
  for (const r of d.rep) if (u >= r.debut - 0.05 && u <= r.fin + 0.1) best = r.qui;
  return best;
}

// ------------------------------------------------------------------ Visages et acteurs
export type Yeux = "normal" | "grand" | "rond" | "plisse" | "mifermes" | "ferme" | "joie" | "furie" | "points" | "tic" | "spirale";
export type Sourcils = "aucun" | "plat" | "colere" | "inquiet" | "haut" | "un_haut" | "fronces" | "doux";
export type Bouche = "droite" | "sourire" | "grand_sourire" | "grimace" | "o" | "dents" | "pince" | "smirk" | "beant" | "coin" | "mache";
export type Face = { yeux: Yeux; sourcils: Sourcils; bouche: Bouche; regard?: [number, number]; sueur?: boolean; veine?: boolean };
export const F = (yeux: Yeux, sourcils: Sourcils, bouche: Bouche, regard: [number, number] = [0, 0], o: { sueur?: boolean; veine?: boolean } = {}): Face => ({ yeux, sourcils, bouche, regard, ...o });

/** Ticket collé sur un personnage : n° (1..8), os porteur, position et rotation locales, échelle (pop). */
export type Os = "torse" | "tete" | "sac";
export type TicketPose = { n: number; os: Os; p: V3; r: V3; e: number };
/** Emplacements des tickets sur le livreur (repère de l'os) et du n° 8 sur la casquette du policier. */
export const PLACE: Record<number, { os: Os; p: V3; r: V3 }> = {
  1: { os: "torse", p: [0.14, 0.56, 0.262], r: [0, 0, 0.12] },
  2: { os: "sac", p: [0.04, 0.02, -0.325], r: [0, PI, -0.1] },
  3: { os: "tete", p: [0.02, 0.93, 0.47], r: [-0.12, 0, 0.12] },
  4: { os: "torse", p: [-0.2, 0.74, 0.272], r: [0, 0, -0.18] },
  5: { os: "torse", p: [-0.18, 0.2, 0.262], r: [0, 0, -0.14] },
  8: { os: "tete", p: [0.02, 0.9, 0.5], r: [0.18, 0, 0.06] },
};
export const TICKET_L = 0.42;
export const TICKET_H = 0.56;

export type Role = "livreur" | "policier";
export type Tient = "pizza" | "pizzaOuverte" | "aucun";
export type Act = {
  id: Role;
  p: V3;
  ry: number;
  rx?: number;
  pose: Pose;
  face: Face;
  ouv: number;
  tickets: TicketPose[];
  /** livreur : rougeur 0..3, vapeur 0..1, ce qu'il tient ; policier : carnet, stylo, sifflet à la bouche, casquette soulevée (u) */
  rouge?: number;
  vapeur?: number;
  tient?: Tient;
  /** la boîte à pizza est-elle dans la main droite (sinon : en vol ou sur les genoux) */
  boiteMain?: boolean;
  part?: number;
  carnet?: boolean;
  sifflet?: boolean;
  casquette?: number;
  pigeon?: boolean;
};

// ------------------------------------------------------------------ Chemins (positions par images-clés, phase de marche = distance parcourue)
type KF = [number, number, number];
type Chemin = { p: V3; d: number; v: number; dir: number };
/** Position au temps T sur une suite d'images-clés [t, x, z] ; `doux` : départ et arrivée lissés à chaque segment. */
function chemin(kf: KF[], T: number, doux = true): Chemin {
  let d = 0;
  for (let i = 0; i < kf.length - 1; i++) {
    const [t0, x0, z0] = kf[i];
    const [t1, x1, z1] = kf[i + 1];
    const l = Math.hypot(x1 - x0, z1 - z0);
    if (T < t0) return { p: [x0, 0, z0], d, v: 0, dir: Math.atan2(x1 - x0, z1 - z0) };
    if (T <= t1) {
      const u = (T - t0) / Math.max(1e-4, t1 - t0);
      const k = doux ? lisse(u) : borne(u);
      const dk = doux ? 6 * u * (1 - u) : 1;
      return { p: [mel(x0, x1, k), 0, mel(z0, z1, k)], d: d + l * k, v: (l * dk) / Math.max(1e-4, t1 - t0), dir: Math.atan2(x1 - x0, z1 - z0) };
    }
    d += l;
  }
  const z = kf[kf.length - 1];
  return { p: [z[1], 0, z[2]], d, v: 0, dir: 0 };
}
/** Angle `a` ramené au plus près de `ref`. */
const proche = (a: number, ref: number) => {
  let x = a;
  while (x - ref > PI) x -= 2 * PI;
  while (x - ref < -PI) x += 2 * PI;
  return x;
};
/** Mélange d'angles par le plus court chemin. */
export const melA = (a: number, b: number, k: number) => mel(a, proche(b, a), k);
/** Lacet pour regarder `b` depuis `a`. */
export const viserA = (a: V3, b: V3) => Math.atan2(b[0] - a[0], b[2] - a[2]);
/** Orientation par images-clés [t, ry] (transitions lissées de `dt`). */
function cap(kf: Array<[number, number]>, T: number, dt = 0.22): number {
  let r = kf[0][1];
  for (const [t0, a] of kf) if (T >= t0 - dt / 2) r = melA(r, a, lisse((T - (t0 - dt / 2)) / dt));
  return r;
}
/** Lacet de la tête pour regarder `cible` depuis `p` (personnage tourné de `ry`), borné. */
export function vers(p: V3, ry: number, cible: V3, max = 1.2): number {
  let a = Math.atan2(cible[0] - p[0], cible[2] - p[2]) - ry;
  while (a > PI) a -= 2 * PI;
  while (a < -PI) a += 2 * PI;
  return borne(a, -max, max);
}

// ------------------------------------------------------------------ Le livreur
function cheminLivreur(e: Ev): KF[] {
  const yz = L1[2];
  return [
    [-0.4, L1[0] - 0.6, yz],
    [e.flash1 + 0.05, L1[0], yz],
    [e.repars + 0.1, L1[0], yz],
    [e.flash2, L2[0], yz],
    [e.petits + 0.15, L2[0], yz],
    [e.flash3, L3[0], yz],
    [e.depart + 0.12, L3[0], yz],
    [e.depart + 0.12 + (L3[0] + 29.5) / e.VL, -29.5, yz],
    [e.depart + 0.12 + (L3[0] + 29.5) / e.VL + 1.1, ASSIS2[0], ASSIS2[2]],
  ];
}
const TETE_POL = (e: Ev, T: number): V3 => [policierPos(e, T)[0], 2.35, policierPos(e, T)[2]];

/** Les tickets collés sur le livreur à l'instant T (arrachés en S5, revenus se coller pendant la course). */
export function ticketsLivreur(e: Ev, T: number): TicketPose[] {
  const out: TicketPose[] = [];
  const colles = [e.colle1, e.colle2, e.colle3, e.colle4, e.colle5];
  for (let i = 0; i < 5; i++) {
    const n = i + 1;
    const pl = PLACE[n];
    const c = colles[i];
    const arrache = arrachage(e, n);
    const revient = retourTicket(e, n)[1];
    const ici = (T >= c && T < arrache) || T >= revient;
    if (!ici) continue;
    const t0 = T >= revient ? revient : c;
    out.push({ n, ...pl, e: 1 + 0.45 * Math.max(0, sursaut(T, t0, 22, 0.09)) });
  }
  return out;
}
/** Instant où le livreur arrache le ticket n (S5). */
export const arrachage = (e: Ev, n: number) => e.marre - 0.05 + [0, 0.12, 0.24, 0.38, 0.5][n - 1] * 1.25;
/** Vol de retour du ticket n pendant la course : [départ, arrivée (recollé)]. */
export const retourTicket = (e: Ev, n: number): [number, number] => {
  const a = e.jamais + 0.25 + (n - 1) * 0.3;
  return [a - 1.35, a + 0.25];
};

export function livreur(d: DonneesR, T: number): Act {
  const e = d.e;
  const ch = chemin(cheminLivreur(e), T, false);
  const p = ch.p;
  let ry = cap(
    [
      [-9, PI / 2],
      [e.etais + 0.05, -PI / 2],
      [e.petits, PI / 2],
      [e.bouge + 0.1, 0],
      [e.regard - 0.05, viserA(L3, RADAR.p) * 0.55],
      [e.stop - 0.05, 0.15],
      [e.depart, -PI / 2],
      [e.arrivee2 + 0.6, 0],
    ],
    T,
  );
  // « tricher » vers la route (la caméra) : de 3/4 plutôt que de profil, comme au théâtre (moins en marchant)
  if (T < e.depart) ry = melA(ry, 0, ch.v > 0.1 ? 0.18 : 0.42);
  const ouv = parle(d, "livreur", T);
  let face = F("grand", "haut", "sourire");
  let pose: Pose = debout(T, 1);
  let rouge = 0;
  let vapeur = 0;
  let tient: Tient = "pizza";
  let boiteMain = true;
  let part = 0;
  let pigeon = false;
  const pol = TETE_POL(e, T);
  const radarTete: V3 = radarPt([0, 2.7, 0]);
  // la boîte à pizza tenue dans la main droite, bras à moitié plié
  const boite: Mb = [-0.55, -0.02, -0.95];
  // ================================================================ S1 : il marche vite, FLASH, il se fige en plein pas
  if (T < e.accord) {
    const ph = ch.d * 4.3;
    const fige = T >= e.flash1;
    pose = pas(fige ? 0.95 : ph, 1.15);
    pose.bd = boite;
    if (fige) {
      const s = sursaut(T, e.flash1, 15, 0.22);
      pose.y = (pose.y ?? 0) + 0.12 * Math.abs(s);
      pose.bg = mixM(pose.bg, [-2.2, 0.75, -0.3], k01(T, e.flash1, e.flash1 + 0.1) * (1 - k01(T, e.halte + 0.4, e.halte + 0.9)));
      face = F("rond", "haut", "o");
      // il repose le pied
      pose = mixP(pose, { ...debout(T, 1), bd: boite }, k01(T, e.halte + 0.3, e.halte + 0.8));
      if (T >= e.halte) face = F("grand", "haut", "pince", [0.2, 0]);
    }
    let lacet = vers(p, ry, pol);
    if (T >= e.quoi) {
      face = F("grand", "haut", "o");
      const r = Math.sin(T * 7) * 0.05;
      pose.bg = mixM(pose.bg, G.quoi(r), k01(T, e.quoi - 0.1, e.quoi + 0.12));
    }
    if (T >= e.pizza - 0.2) {
      // il brandit la pizza
      face = F("grand", "un_haut", "o");
      pose.bd = mixM(boite, [-2.6, 0.8, -0.25], fen(T, e.pizza - 0.25, e.pizza, e.camera - 0.3, e.camera));
    }
    if (T >= e.camera - 0.1) {
      // « C'est une caméra cachée ? » : il cherche la caméra… et trouve l'objectif du radar
      const k = (T - e.camera) * 3.2;
      lacet = T < e.non - 0.3 ? 1.1 * Math.sin(k) : vers(p, ry, radarTete);
      face = T < e.non - 0.3 ? F("grand", "haut", "sourire", [Math.sin(k) > 0 ? 0.6 : -0.6, -0.2]) : F("plisse", "un_haut", "pince", [0.6, -0.4]);
    }
    if (T >= e.non) {
      lacet = vers(p, ry, pol);
      face = F("normal", "un_haut", "droite");
    }
    if (T >= e.colle1 - 0.05) {
      // le ticket claque sur sa poitrine : recul, yeux en points
      const s = sursaut(T, e.colle1, 18, 0.12);
      pose.torse = -0.18 * Math.max(0, s);
      face = F("points", "haut", "pince", [0, 0.6]);
      lacet = 0;
      pose.tete = [0, 0.4 * (1 - k01(T, e.marche1 - 0.2, e.marche1)), 0];
    }
    if (T >= e.marche1 - 0.05) {
      face = F("furie", "colere", "beant");
      const r = Math.sin(T * 9) * 0.06;
      pose.bg = mixM(pose.bg, G.quoi(r), k01(T, e.marche1 - 0.05, e.marche1 + 0.15));
      pose.bd = mixM(pose.bd, [-0.85, 0.45, -1.15], k01(T, e.marche1 - 0.05, e.marche1 + 0.15));
      lacet = vers(p, ry, pol);
      rouge = 1;
    }
    if (T >= e.vite) {
      face = F("tic", "un_haut", "pince", [0, 0.5]);
      pose.tete = [0, 0.38, 0];
      lacet = 0;
      pose.bg = mixM(pose.bg, [0.1, 0.06, -0.05], k01(T, e.vite, e.vite + 0.3));
      pose.bd = mixM(pose.bd, boite, k01(T, e.vite, e.vite + 0.3));
    }
    if (!pose.tete || T < e.colle1 - 0.05 || T >= e.marche1 - 0.05) pose.tete = [lacet, pose.tete?.[1] ?? 0, 0];
  }
  // ================================================================ S2 : « tout… doucement… » : ralenti mimé, figé sur une jambe au flash
  else if (T < e.petits) {
    const kD = k01(T, e.repars, e.repars + 0.3);
    const ph = ch.d * 3.1 + 0.6;
    const fige = T >= e.flash2;
    const pr = ralenti(fige ? Math.PI / 2 : ph);
    pose = mixP({ ...debout(T, 1), bd: boite, torse: 0.12, tete: [0, 0.1, 0] }, pr, kD);
    pose.bd = mixM(pose.bd, boite, 0.6);
    face = T < e.repars ? F("mifermes", "inquiet", "droite") : F("plisse", "fronces", "pince", [0.3, 0]);
    if (fige) {
      // en équilibre sur une jambe : il vacille… jusqu'au ticket
      const vac = Math.sin(T * 5.5) * 0.08 * (1 - k01(T, e.colle2, e.colle2 + 0.2));
      pose.roulis = vac;
      pose.tete = [0, 0, vac * 0.5];
      face = F("rond", "haut", "o", [0, 0]);
      const pose2 = { ...debout(T, 1), bd: boite };
      const kP = k01(T, e.colle2 + 0.02, e.colle2 + 0.25);
      pose = mixP(pose, pose2, kP);
      if (T >= e.colle2) face = F("points", "haut", "pince");
    }
    if (T >= e.etais - 0.1) {
      face = F("furie", "colere", "beant");
      const r = Math.sin(T * 8) * 0.05;
      pose.bg = mixM(pose.bg, G.quoi(r), k01(T, e.etais - 0.1, e.etais + 0.1));
      pose.bd = mixM(pose.bd, [-0.9, 0.4, -1.15], k01(T, e.etais - 0.1, e.etais + 0.1));
      pose.tete = [vers(p, ry, pol), -0.08, 0];
      rouge = 1;
    }
    if (T >= e.justement) {
      face = F("points", "plat", "droite", [0, 0]);
      pose.bg = mixM(pose.bg, [0.05, 0.06, -0.05], k01(T, e.justement, e.justement + 0.3));
      pose.bd = mixM(pose.bd, boite, k01(T, e.justement, e.justement + 0.3));
      rouge = 1;
    }
    if (T >= e.escargots) {
      face = F("tic", "un_haut", "pince", [0.2, 0.7]);
      pose.tete = [0.3, 0.4, 0];
    }
  }
  // ================================================================ S3 : petits pas de pingouin
  else if (T < e.bon) {
    const marche3 = T >= e.petits + 0.15 && T < e.flash3;
    const ph = ch.d * 16;
    const pointes = k01(T, e.plume - 0.2, e.plume + 0.1);
    pose = marche3 ? pingouin(ph, T, pointes) : { ...debout(T, 1), bg: [0.05, 0.42, -0.05], bd: [0.05, 0.42, -0.05] };
    pose.bd = mixM(pose.bd, boite, 0.35);
    face = T < e.pingouin ? F("plisse", "haut", "sourire") : F("ferme", "doux", "smirk");
    if (T >= e.plume) face = F("ferme", "haut", "o");
    if (T >= e.flash3) {
      face = F("rond", "haut", "o");
      pose.y = (pose.y ?? 0) + 0.1 * Math.abs(sursaut(T, e.flash3, 15, 0.2));
      pose.tete = [vers(p, ry, pol) * k01(T, e.demarche, e.demarche + 0.25), 0, 0];
    }
    if (T >= e.colle3) {
      face = F("points", "haut", "pince", [0, -0.8]);
      pose.tete = [0, -0.25, 0];
    }
    if (T >= e.peur) {
      face = F("grand", "inquiet", "pince", [0.8, -0.3]);
      pose.tete = [0.9, -0.15, 0];
    }
  }
  // ================================================================ S4 : « comme une statue »
  else if (T < e.et5) {
    const kS = k01(T, e.comme, e.comme + 0.35);
    pose = mixP({ ...debout(T, 1), bd: boite }, statue(), kS);
    face = T < e.reste ? F("plisse", "colere", "pince") : F("normal", "fronces", "pince");
    if (T >= e.comme) face = F("ferme", "haut", "sourire");
    if (T >= e.flash4) face = F("tic", "haut", "pince", [0.5, 0]);
    if (T >= e.colle4) face = F("points", "plat", "droite", [0.6, 0]);
    if (T >= e.gare - 0.05) {
      // seul le visage bouge : le corps reste figé dans la pose de la statue
      face = F("furie", "colere", "beant", [0.7, 0], { veine: true });
      rouge = 2;
    }
    pigeon = T >= e.statue + 0.25;
  }
  // ================================================================ S5 : regard insistant… puis STOP !
  else if (T < e.depart) {
    pose = mixP(statue(), debout(T, 1), k01(T, e.et5, e.et5 + 0.4));
    pose.bd = mixM(pose.bd, boite, k01(T, e.et5, e.et5 + 0.4));
    face = F("plisse", "colere", "pince", [0.8, -0.2], { veine: true });
    rouge = 2;
    pigeon = T < e.stop;
    pose.tete = [0, 0, 0];
    if (T >= e.regard) face = F("plisse", "colere", "pince", [0.9, -0.3], { veine: true });
    if (T >= e.stop - 0.05) {
      // CRAQUAGE : rouge vif, vapeur, poings levés, saut
      const k = k01(T, e.stop - 0.05, e.stop + 0.08);
      pose = mixP(pose, rage(T), k);
      pose.y = (pose.y ?? 0) + 0.3 * Math.max(0, Math.sin(Math.min(PI, (T - e.stop) * 7)));
      face = F("furie", "colere", "beant", [0, 0], { veine: true });
      rouge = 3;
      vapeur = 1;
      tient = "pizza";
      boiteMain = false;
    }
    if (T >= e.marre - 0.1) {
      // il arrache les tickets un à un (main droite vers la poitrine, la casquette, l'oreille…)
      const k = (T - e.marre) * 8;
      const cible: Mb = [mel(-1.6, -2.6, 0.5 + 0.5 * Math.sin(k)), -0.35, -1.6];
      pose.bd = mixM(pose.bd, cible, k01(T, e.marre - 0.1, e.marre) * (1 - k01(T, e.refuse - 0.2, e.refuse)));
      pose.bg = mixM(pose.bg, [-1.3 + 0.4 * Math.sin(k + 1), -0.4, -1.5], k01(T, e.marre - 0.1, e.marre) * (1 - k01(T, e.refuse - 0.2, e.refuse)));
    }
    if (T >= e.refuse - 0.1) {
      // « …pour avoir des jambes ! » : il montre ses jambes, se tape les cuisses
      const tape = Math.abs(Math.sin((T - e.refuse) * 9));
      const kJ = k01(T, e.refuse - 0.1, e.refuse + 0.15) * (1 - k01(T, e.gardez - 0.15, e.gardez));
      pose.bg = mixM(pose.bg, [-0.45 - 0.2 * tape, 0.25, -0.2], kJ);
      pose.bd = mixM(pose.bd, [-0.45 - 0.2 * tape, 0.25, -0.2], kJ);
      pose.torse = mel(pose.torse ?? 0, 0.35, kJ);
      vapeur = 0.7;
      rouge = 2;
      if (T < e.gardez) face = F("furie", "colere", "dents", [0, 0.6]);
    }
    if (T >= e.gardez - 0.1) {
      // « Gardez vos papiers » : grand geste de balayage vers le policier
      const kG = fen(T, e.gardez - 0.1, e.gardez + 0.2, e.cours - 0.1, e.cours + 0.05);
      pose.bg = mixM(pose.bg, [-1.7, 0.9, -0.2], kG);
      pose.bd = mixM(pose.bd, [-1.7, -0.9, -0.2], kG);
      pose.torse = mel(pose.torse ?? 0, -0.1, kG);
      face = F("plisse", "colere", "dents", [0.6, 0]);
      vapeur = 0.4;
    }
    if (T >= e.cours - 0.05) {
      // « moi je cours ! » : jambes qui moulinent sur place (dessin animé), puis départ
      face = F("plisse", "colere", "dents", [-0.8, 0]);
      const ph = (T - e.cours) * 34;
      const pc = course(ph, 1.9);
      pose = mixP(pose, pc, k01(T, e.cours - 0.05, e.cours + 0.15));
      boiteMain = true;
      pose.bd = [-0.35, 0.1, -1.6];
      rouge = 1;
      vapeur = 0;
    }
  }
  // ================================================================ S6 : la course (banc sauté, poubelle renversée, pizza rattrapée)
  else if (T < e.arrivee2 + 0.6) {
    const ph = ch.d * 2.6;
    pose = course(ph, 1.85);
    const kB = (T - (e.banc - 0.24)) / 0.5;
    if (kB > 0 && kB < 1) pose = saut(kB, ph);
    boiteMain = !(T >= e.kick && T < e.kick + 0.85);
    pose.bd = boiteMain ? [-0.45, 0.08, -1.55] : [-2.6, -0.2, -0.3];
    if (!boiteMain) pose.bg = [-2.6, 0.2, -0.3];
    face = F("plisse", "colere", "dents", [0, 0]);
    if (T >= e.kick && T < e.kick + 0.85) face = F("rond", "haut", "o", [0, -0.8]);
    if (T >= e.jamais - 0.1 && T < e.arrivee2) face = ouv ? F("plisse", "colere", "dents") : F("plisse", "fronces", "smirk");
    if (T >= e.arrivee2) {
      pose = mixP(pose, mange(T, SIEGE_BANC, 0), k01(T, e.arrivee2, e.arrivee2 + 0.6));
    }
  }
  // ================================================================ S7–S8 : sur le banc, au loin, il mange la pizza
  else {
    const kM = fen(T, e.mange - 0.25, e.mange + 0.05, e.mange + 0.45, e.mange + 0.75) + fen(T, e.finalement - 0.6, e.finalement - 0.35, e.finalement - 0.1, e.finalement + 0.15) * 0.8;
    pose = mange(T, SIEGE_BANC, kM);
    tient = "pizzaOuverte";
    boiteMain = false;
    part = 1;
    face = F("joie", "doux", "mache");
    if (T >= e.finalement) face = F("mifermes", "doux", "smirk", [0, 0]);
    if (T >= e.mange - 0.25 && T < e.mange + 0.75) face = F("ferme", "haut", "mache");
    if (T >= e.etToi - 0.1) {
      face = F("normal", "un_haut", "smirk", [0, 0]);
      pose.bg = mixM(pose.bg, [-1.2, -0.15, -0.9], k01(T, e.etToi, e.etToi + 0.3));
    }
    if (T >= e.finQuestion + 0.3) face = F("joie", "doux", "grand_sourire");
    ry = 0;
  }
  const tickets = ticketsLivreur(e, T);
  // en S8 : couvert de tickets (les cinq revenus, plus les miettes de papier ramassées en route)
  return { id: "livreur", p, ry, pose, face, ouv, tickets, rouge, vapeur, tient, boiteMain, part, pigeon };
}

// ------------------------------------------------------------------ Le policier
function cheminPolicier(e: Ev): KF[] {
  const C = L3;
  const r = 1.28;
  const tour = (a: number): [number, number] => [C[0] + Math.sin(a) * r, C[2] + Math.cos(a) * r];
  const t0 = e.stationnement + 0.15;
  const t1 = e.colle4 - 0.3;
  const arc: KF[] = [0, 1, 2, 3, 4].map((i) => {
    const a = -PI / 2 - (i * PI) / 5;
    const [x, z] = tour(a);
    return [mel(t0, t1, i / 4), x, z];
  });
  const F5: V3 = [-0.05, 0, 1.75];
  const xS = e.xFlash;
  return [
    [-1, Q[0], Q[2]],
    [e.halte + 0.05, Q[0], Q[2]],
    [e.halte + 1.25, P1[0], P1[2]],
    [e.accord + 0.05, P1[0], P1[2]],
    [e.accord + 0.85, Q2[0], Q2[2]],
    [e.flash2 + 0.85, Q2[0], Q2[2]],
    [e.flash2 + 1.75, -1.9, 2.75],
    [e.souche2 - 0.25, B2[0], B2[2]],
    [e.petits + 0.35, B2[0], B2[2]],
    [e.flash3 + 0.1, L3[0] - 1.28, L3[2]],
    ...arc,
    [e.souche5 - 0.45, arc[4][1], arc[4][2]],
    [e.souche5 + 0.05, F5[0], F5[2]],
    [e.depart2, F5[0], F5[2]],
    [e.depart2 + 0.35, F5[0] - 0.5, 2.45],
    [e.flash5, xS, 2.45],
    [e.finStop, xS - 0.85, 2.45],
    [e.retour, xS - 0.85, 2.45],
    [e.retour + 1.2, -6.0, 2.5],
    [e.amende6 - 0.45, G0[0], G0[2]],
  ];
}
export const policierPos = (e: Ev, T: number): V3 => chemin(cheminPolicier(e), T).p;

export function policier(d: DonneesR, T: number): Act {
  const e = d.e;
  const kf = cheminPolicier(e);
  const ch = chemin(kf, T);
  const p = ch.p;
  const ouv = parle(d, "policier", T);
  const L = livreur(d, T).p;
  const radarTete = radarPt([0, 2.6, 0]);
  // orientation : il regarde le livreur (ou le radar) à l'arrêt, sa direction de marche quand il marche
  let cible: V3 = L;
  if (T >= e.depart2 && T < e.finStop) cible = [p[0] - 5, 0, p[2]];
  if (T >= e.finStop) cible = radarTete;
  if (T >= e.finStop && T < e.moi - 0.3) cible = [p[0] - 5, 0, p[2] - 1];
  const kv = lisse((ch.v - 0.25) / 0.6);
  let ry = melA(viserA(p, cible), ch.dir, kv);
  if (T < e.halte) ry = -PI / 2;
  // de 3/4 vers la route quand il est à l'arrêt (face au livreur ou au radar)
  if (T < e.depart2 || T >= e.amende6 - 0.45) ry = melA(ry, 0, (1 - kv) * (T >= e.amende6 - 0.45 ? 0.6 : 0.42));
  let pose: Pose = croise(T, 3);
  let face = F("plisse", "plat", "droite");
  let carnet = true;
  let sifflet = false;
  let casquette = 0;
  let rx = 0;
  const marche = ch.v > 0.15;
  const ph = ch.d * 4.0;
  const regarde = (v: V3) => vers(p, ry, v);
  let lacet = regarde([L[0], 2.3, L[2]]);
  // main gauche levée (attrape le ticket craché par le radar), main droite qui colle
  const attrape = (spit: number, colle: number, souche: number) => {
    const k1 = fen(T, spit + 0.05, spit + 0.3, colle - 0.2, colle - 0.05);
    pose.bg = mixM(pose.bg, [-1.75, 0.35, -0.6], k1 * (1 - k01(T, souche - 0.15, souche)));
    // arrache la souche : petit coup sec des deux mains
    const kS = fen(T, souche - 0.15, souche, souche + 0.08, souche + 0.25);
    pose.bg = mixM(pose.bg, [-1.2, -0.3, -1.1], kS);
    pose.bd = mixM(pose.bd, [-1.25, -0.05, -1.0], kS);
    // claque le ticket (bras tendu, buste penché)
    const kC = fen(T, colle - 0.22, colle - 0.04, colle + 0.15, colle + 0.45);
    pose.bd = mixM(pose.bd, [-1.55, -0.05, -0.05], kC);
    pose.torse = mel(pose.torse ?? 0, 0.28, kC);
  };
  // ---- S1
  if (T < e.accord) {
    pose = marche ? pas(ph, 1) : ecrit(T, 3);
    if (!marche && T < e.halte) {
      pose = debout(T, 3);
      pose.bg = [-0.95, -0.4, -1.2];
      face = T > e.flash1 + 0.2 ? F("plisse", "plat", "smirk") : F("normal", "plat", "droite");
      lacet = regarde(radarTete) * (1 - k01(T, e.flash1 + 0.1, e.flash1 + 0.4)) + regarde(L) * k01(T, e.flash1 + 0.1, e.flash1 + 0.4);
    }
    if (T >= e.halte - 0.1) {
      // « Halte ! » : main levée, paume en avant
      const kH = fen(T, e.halte - 0.1, e.halte + 0.05, e.monsieur + 0.2, e.monsieur + 0.5);
      pose.bd = mixM(pose.bd, [-2.0, -0.12, -0.9], kH);
      face = F("normal", "fronces", "droite");
    }
    if (T >= e.halte + 1.3) pose = debout(T, 3);
    if (T >= e.sonRadar - 0.1 && T < e.trottoir1 + 0.6) {
      // « mon radar » : il le désigne du pouce ; « sur un trottoir » : il montre le sol
      const kR = fen(T, e.sonRadar - 0.1, e.sonRadar + 0.1, e.quatorze + 0.3, e.quatorze + 0.6);
      pose.bg = mixM(pose.bg, [-0.95, 0.9, -1.6], kR);
      const kT = fen(T, e.trottoir1 - 0.1, e.trottoir1 + 0.1, e.trottoir1 + 0.5, e.trottoir1 + 0.8);
      pose.bd = mixM(pose.bd, [-0.6, 0.15, -0.1], kT);
      pose.tete = [0, 0.2 * kT, 0];
    }
    if (T >= e.non - 0.1) {
      face = F("plisse", "plat", "droite");
      lacet = regarde(L) + 0.25 * Math.sin((T - e.non) * 14) * (1 - k01(T, e.non + 0.3, e.non + 0.45));
      pose.bg = [-0.95, -0.4, -1.2];
    }
    attrape(e.spit1, e.colle1, e.souche1);
    if (T >= e.colle1 + 0.2) face = F("plisse", "plat", "smirk");
    if (T >= e.vite - 0.2) {
      pose = mixP(pose, ecrit(T, 3), k01(T, e.vite - 0.2, e.vite + 0.1));
      face = F("plisse", "plat", "droite", [0, 0.6]);
      lacet = 0;
    }
  }
  // ---- S2
  else if (T < e.petits) {
    pose = marche ? pas(ph, 1) : croise(T, 3);
    face = F("plisse", "plat", "droite");
    if (T >= e.flash2 - 0.1 && T < e.souche2) face = F("plisse", "plat", "smirk");
    attrape(e.spit2, e.colle2, e.souche2);
    if (T >= e.justement) {
      pose = mixP(pose, debout(T, 3), k01(T, e.justement, e.justement + 0.2));
      pose.bg = [-0.95, -0.4, -1.2];
      const kD = fen(T, e.bouchez - 0.1, e.bouchez + 0.1, e.escargots - 0.3, e.escargots);
      pose.bd = mixM(pose.bd, [-0.7, 0.1, -0.15], kD);
      const kE = k01(T, e.escargots - 0.2, e.escargots + 0.1);
      pose.bd = mixM(pose.bd, [-0.9, -0.05, -0.1], kE);
      face = F("plisse", "plat", "droite");
    }
  }
  // ---- S3 : il suit le pingouin, mains dans le dos
  else if (T < e.bon) {
    pose = marche ? pas(ph, 0.6) : debout(T, 3);
    pose.bg = [0.45, -0.25, -0.9];
    pose.bd = [0.45, -0.25, -0.9];
    face = F("plisse", "plat", "droite");
    attrape(e.spit3, e.colle3, e.souche3);
    if (T >= e.peur - 0.1) {
      pose.bd = mixM(pose.bd, [-1.5, 0.3, -0.1], fen(T, e.peur - 0.1, e.peur + 0.1, e.pigeons + 0.3, e.pigeons + 0.6));
      face = F("plisse", "un_haut", "droite");
    }
  }
  // ---- S4 : il tourne autour de la « statue » comme autour d'une voiture mal garée
  else if (T < e.et5) {
    pose = marche ? pas(ph, 0.8) : ecrit(T, 3);
    if (T < e.flash4 + 0.3) pose = ecrit(T, 3);
    face = F("plisse", "plat", "droite");
    if (marche) {
      pose.bg = [-0.9, -0.4, -1.2];
      lacet = regarde([L[0], 2.0, L[2]]);
      face = F("plisse", "fronces", "droite", [0.4, 0.3]);
    }
    attrape(e.spit4, e.colle4, e.souche4);
    if (T >= e.colle4 - 0.3 && T < e.colle4 + 0.3) {
      // glissé derrière l'oreille, comme sous un essuie-glace
      const k = fen(T, e.colle4 - 0.3, e.colle4 - 0.08, e.colle4 + 0.1, e.colle4 + 0.3);
      pose.bd = mixM(pose.bd, [-2.0, -0.35, -0.6], k);
    }
    if (T >= e.gare) pose = ecrit(T, 3);
  }
  // ---- S5 : la cinquième (écrite dans son carnet), puis le cri
  else if (T < e.depart2) {
    pose = marche ? pas(ph, 0.8) : debout(T, 3);
    pose.bg = [-0.95, -0.4, -1.2];
    attrape(e.souche5 - 0.6, e.colle5, e.souche5);
    face = F("plisse", "plat", "droite");
    if (T >= e.stop - 0.05) {
      // le cri le fait reculer : casquette soulevée
      const s = sursaut(T, e.stop, 12, 0.25);
      pose.torse = -0.25 * Math.abs(s);
      casquette = 0.35 * Math.max(0, s);
      face = F("rond", "haut", "o");
    }
    if (T >= e.marre + 0.4) face = F("plisse", "un_haut", "droite");
    if (T >= e.gardez) face = F("grand", "haut", "pince", [0, -0.6]);
    if (T >= e.cours) face = F("rond", "haut", "o", [-0.8, 0]);
    if (T >= e.depart + 0.3) {
      // sifflet !
      sifflet = true;
      pose.bd = G.bouche();
      face = F("plisse", "colere", "o");
    }
  }
  // ---- S6 : la poursuite, le flash, le dérapage, « …Moi ? »
  else if (T < e.retour) {
    if (T < e.flash5) {
      pose = course(ph * 0.82, 1.6);
      sifflet = T < e.depart2 + 0.25;
      if (sifflet) pose.bd = G.bouche();
      pose.bg = [-2.1, 0.2, -0.4]; // le bras tendu : « Arrêtez-vous ! »
      face = F("plisse", "colere", ouv ? "o" : "dents");
    } else if (T < e.finStop + 0.25) {
      pose = derapage(T);
      rx = -0.32 * fen(T, e.flash5, e.flash5 + 0.12, e.finStop - 0.05, e.finStop + 0.25);
      face = F("ferme", "haut", "grimace");
      casquette = 0.25 * fen(T, e.flash5, e.flash5 + 0.1, e.finStop, e.finStop + 0.25);
    } else {
      pose = debout(T, 3);
      face = F("rond", "haut", "o");
      lacet = 0.9 * Math.sin((T - e.finStop) * 2.5) * (1 - k01(T, e.moi - 0.3, e.moi));
      if (T >= e.moi - 0.2) {
        // « …Moi ? » : il se montre du doigt
        pose.bd = mixM(pose.bd, [-1.05, -0.65, -1.75], k01(T, e.moi - 0.2, e.moi + 0.05));
        face = F("grand", "haut", "pince");
        lacet = 0;
      }
    }
    carnet = false;
  }
  // ---- S7 : retour au radar ; « Ah non. Toi, tu ne me flashes pas. »
  else {
    carnet = T >= e.contrav7 - 0.2;
    pose = marche ? course(ph * 0.8, 1.4) : debout(T, 3);
    face = marche ? F("plisse", "colere", "dents") : F("plisse", "colere", "droite");
    lacet = regarde(radarTete);
    if (!marche) {
      // il arrache le ticket qui pend, le froisse, le jette
      const kG = fen(T, e.ahNon + 0.05, e.ahNon + 0.25, e.toi + 0.1, e.toi + 0.3);
      pose.bd = mixM(pose.bd, [-1.6, -0.1, -0.3], kG);
      const kF = fen(T, e.toi + 0.15, e.toi + 0.3, e.pas7 - 0.2, e.pas7);
      const fr = Math.sin(T * 30) * 0.08;
      pose.bd = mixM(pose.bd, [-1.25 + fr, -0.4, -1.3], kF);
      pose.bg = mixM(pose.bg, [-1.25 - fr, -0.4, -1.3], kF);
      const kJ = fen(T, e.pas7 - 0.15, e.pas7 + 0.05, e.pas7 + 0.25, e.pas7 + 0.45);
      pose.bd = mixM(pose.bd, [-2.4, -0.6, -0.1], kJ);
      // il écrit sa contravention, arrache la souche, la colle sur l'écran du radar
      if (T >= e.contrav7 - 0.1) {
        pose = mixP(pose, ecrit(T, 3), fen(T, e.contrav7 - 0.1, e.contrav7 + 0.05, e.souche7 - 0.15, e.souche7));
        const kS = fen(T, e.souche7 - 0.15, e.souche7, e.souche7 + 0.05, e.souche7 + 0.15);
        pose.bd = mixM(pose.bd, [-1.25, -0.05, -1.0], kS);
        const kC = fen(T, e.colle7 - 0.15, e.colle7 - 0.02, e.collegue + 0.1, e.collegue + 0.35);
        pose.bd = mixM(pose.bd, [-2.05, -0.1, -0.35], kC);
        face = F("plisse", "colere", T >= e.colle7 ? "smirk" : "droite");
      }
      // FLASH en pleine figure : ébloui, le ticket n° 8 lui arrive sur la casquette
      if (T >= e.flash6) {
        const s = sursaut(T, e.flash6, 14, 0.2);
        pose.torse = -0.2 * Math.abs(s);
        face = T < e.spit8 + 0.5 ? F("spirale", "haut", "o") : F("mifermes", "plat", "droite");
        if (T >= e.spit8 + 0.3 && T < e.spit8 + 0.7) {
          pose.tete = [0, -0.25 * Math.max(0, sursaut(T, e.spit8 + 0.33, 18, 0.12)), 0];
        }
        lacet = 0;
      }
      if (T >= e.je - 0.15) {
        pose = mixP(pose, abattu(T), k01(T, e.je - 0.15, e.je + 0.4));
        face = F("mifermes", "inquiet", "droite");
        lacet = 0;
        carnet = false;
      }
      if (T >= e.bureau) face = F("mifermes", "plat", "droite", [0.25, 0]);
      if (T >= e.finAssis + 0.3) face = F("ferme", "plat", "droite");
    }
  }
  if (!pose.tete || Math.abs(pose.tete[0]) < 1e-4) pose.tete = [lacet, pose.tete?.[1] ?? 0, pose.tete?.[2] ?? 0];
  const tickets: TicketPose[] = [];
  const t8 = e.spit8 + 0.33;
  if (T >= t8) tickets.push({ n: 8, ...PLACE[8], e: 1 + 0.5 * Math.max(0, sursaut(T, t8, 22, 0.08)) });
  void rx;
  return { id: "policier", p, ry, rx, pose, face, ouv, tickets, carnet, sifflet, casquette };
}

/** Les deux personnages. */
export function acteurs(d: DonneesR, T: number): Act[] {
  return [livreur(d, T), policier(d, T)];
}
export const acteur = (d: DonneesR, T: number, id: Role): Act => (id === "livreur" ? livreur(d, T) : policier(d, T));

// ------------------------------------------------------------------ Le radar
export type EtatRadar = { flash: number; vitesse: string; face: "neutre" | "content" | "gene" | "innocent" | "aveugle"; ouv: number; pulse: number };
const VITESSES: Array<[keyof Ev, string]> = [
  ["flash1", "14"],
  ["flash2", "2"],
  ["flash3", "5"],
  ["flash4", "0"],
  ["flash5", "22"],
  ["flash6", "0"],
];
export function flashs(e: Ev): number[] {
  return VITESSES.map(([k]) => e[k] as number);
}
/** Éclair du flash (0..1) : montée en 2 images, décroissance rapide. */
export function eclair(e: Ev, T: number): number {
  let k = 0;
  for (const t0 of flashs(e)) {
    const u = T - t0;
    if (u < -0.034 || u > 0.5) continue;
    k = Math.max(k, u < 0 ? (u + 0.034) / 0.034 : Math.exp(-u / 0.07));
  }
  return k;
}
export function radar(d: DonneesR, T: number): EtatRadar {
  const e = d.e;
  let vitesse = "--";
  let pulse = 0;
  for (const [k, v] of VITESSES) {
    const t0 = e[k] as number;
    if (T >= t0) {
      vitesse = v;
      pulse = fen(T, t0, t0 + 0.05, t0 + 1.2, t0 + 1.5);
    }
  }
  let face: EtatRadar["face"] = "neutre";
  for (const t0 of flashs(e)) if (T >= t0 && T < t0 + 1.4) face = "content";
  if (T >= e.regard - 0.3 && T < e.stop) face = "gene";
  if (T >= e.ahNon && T < e.colle7) face = "innocent";
  if (T >= e.flash6 && T < e.flash6 + 1.2) face = "content";
  return { flash: eclair(e, T), vitesse, face, ouv: parle(d, "radar", T), pulse };
}

// ------------------------------------------------------------------ Figurants : pigeons, escargot, feuille
export type Pigeon = { p: V3; ry: number; vol: number; picore: number; aile: number };
/** Les pigeons du trottoir : ils picorent, s'écartent du pingouin, s'envolent au flash ; l'un revient se poser sur la tête de la statue. */
export function pigeons(d: DonneesR, T: number, tetes: { livreur: V3 }): Pigeon[] {
  const e = d.e;
  const out: Pigeon[] = [];
  const N = 6;
  for (let i = 0; i < N; i++) {
    const a = alea(i * 3.7);
    const b = alea(i * 5.1 + 2);
    const base: V3 = [-0.2 + a * 2.2, 0, 1.7 + b * 1.6];
    // ils s'écartent à petits pas devant le pingouin
    const recul = 0.9 * k01(T, e.petits, e.flash3);
    let p: V3 = [base[0] + recul * (0.6 + a * 0.4), 0, base[2] + recul * 0.3];
    let vol = 0;
    let ry = 1.2 + a * 2 + Math.sin(T * 0.7 + i) * 0.4;
    const envol = e.flash3 + 0.04 + i * 0.05;
    if (T >= envol) {
      const u = T - envol;
      vol = 1;
      const dir = 0.6 + a * 1.3;
      p = [p[0] + Math.sin(dir) * u * 5.5, 0.4 + u * 3.2 + u * u * 0.8, p[2] + Math.cos(dir) * u * 3.5 - u * 2];
      ry = dir;
      if (u > 3.5) continue;
    }
    // ils reviennent (sauf le n° 0) en S8 au loin : non ; ils ne reviennent pas
    if (T < e.petits - 30) continue;
    out.push({ p, ry, vol, picore: vol ? 0 : Math.max(0, Math.sin(T * 6 + i * 2.1)) ** 6, aile: vol ? Math.sin(T * 38 + i) : 0 });
  }
  // le pigeon de la statue : il arrive en vol, se pose sur la casquette, repart au « STOP ! »
  const tPose = e.statue + 0.25;
  const h = tetes.livreur;
  if (T >= tPose - 1.2 && T < e.stop + 1.5) {
    let p: V3 = [h[0], h[1] + 0.62, h[2] - 0.05];
    let vol = 0;
    if (T < tPose) {
      const u = (tPose - T) / 1.2;
      p = [h[0] + 3.5 * u, h[1] + 0.62 + 2.5 * u * u, h[2] - 1.5 * u];
      vol = 1;
    }
    if (T >= e.stop) {
      const u = T - e.stop;
      p = [h[0] - u * 4, h[1] + 0.62 + u * 3.5, h[2] + u * 1.5];
      vol = 1;
    }
    out.push({ p, ry: vol ? -PI / 2 : PI / 2 + 0.3 * Math.sin(T * 0.8), vol, picore: 0, aile: vol ? Math.sin(T * 40) : 0 });
  }
  return out;
}
/** L'escargot : il double le livreur au ralenti, s'arrête, le fixe d'un œil mauvais. */
export function escargot(d: DonneesR, T: number): { p: V3; ry: number; fache: number } | null {
  const e = d.e;
  if (T < e.accord - 1 || T > e.petits + 2) return null;
  const x0 = -5.0;
  const x1 = -1.6;
  const k = borne((T - e.repars) / Math.max(0.1, e.flash2 + 1.4 - e.repars));
  const p: V3 = [mel(x0, x1, k), 0, 2.4];
  const fache = k01(T, e.bouchez, e.escargots);
  // il se tourne vers le livreur (de 3/4 vers la route)
  return { p, ry: mel(PI / 2, -0.95, fache), fache };
}
/** Feuille qui tombe pendant « …Je vais demander ma mutation » (silence comique). */
export function feuille(d: DonneesR, T: number): { p: V3; r: V3 } | null {
  const e = d.e;
  const t0 = e.je - 0.4;
  const u = T - t0;
  if (u < 0 || u > 6) return null;
  const y = Math.max(0.03, 4.2 - u * 0.95);
  const g0 = policierPos(e, T);
  return { p: [g0[0] + 1.0 + 0.4 * Math.sin(u * 2.4), y, g0[2] + 0.75 + 0.15 * Math.cos(u * 2.4)], r: [0.5 * Math.sin(u * 2.4), u * 0.8, 0.6 * Math.sin(u * 2.4 + 1)] };
}
void abattu;
void ARBRE_FEUILLE;

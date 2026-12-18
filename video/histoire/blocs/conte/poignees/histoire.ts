/**
 * « Dans cette ville, la police contrôle les poignées de main… CLAC-BIP ! » (humour, voix multiples : inspecteur, collegue (Lola), appareil,
 * boulanger, sportif, mamie, voisin, maire ; un poissonnier muet) — l'histoire, image par image. Fichier PUR (aucun DOM, aucun tsx) :
 * chargé aussi par node pour les sons.
 * TOUT est calé sur les mots de la voix : `t(d, scène, k)` = début du mot k de la scène (minutage) ; les coupes de plan sont au minutage
 * − 0,06 s. Aucun temps absolu écrit en dur (seules les durées internes des gestes sont en secondes).
 *
 * Gag récurrent : à chaque contrôle, l'APPAREIL jaune (tenu à la main) détend son cou télescopique, ses MÂCHOIRES mordent la poignée
 * (CLAC), l'écran flashe ROUGE « NON CONFORME », un BIP à deux tons, et la fente imprime un ticket, de plus en plus grand : ticket (S1) →
 * long ticket (S2, S3) → RUBAN qui s'enroule autour des gens (S4, S5) → ruban géant autour de la STATUE (S5) → l'inspecteur couvert de
 * tickets (S6) → « CONTRAVENTION : L'INSPECTEUR » (S7) → ruban géant autour de l'inspecteur à genoux (S8).
 * L'instant du CLAC (`clacs`) est le MÊME pour l'image et pour le son : 0,33 s avant le mot « CLAC-BIP » prononcé par l'appareil.
 */
import type { Minutage, RecitBlocs } from "../../decoupage";
import type { DonneesConte } from "../lib";
import { BASSIN, BOUL, FONTAINE, LAMPADAIRES, MAIRE_BALCON, MAIRIE, MAMIE, NORD, POISS, SOCLE, STATUE } from "./monde";
import { G, PI, alea, assis, borne, centreTete, debout, k01, lisse, marche, mel, mixM, pt, squelette, sursaut, tr, type Mb, type Pose, type V3 } from "./poses";

export type Rep = { qui: string; scene: number; debut: number; fin: number; mot0: number; mot1: number };
export type DonneesE = DonneesConte & {
  rep: Rep[];
  mots: Minutage["mots"];
  /** retard des bouches sur le minutage (s) */
  dec: number;
  /** [début, fin] de chaque mot, par scène */
  mw: Array<Array<[number, number]>>;
  e: Ev;
};
export const R = (c: { data: unknown }) => c.data as DonneesE;
type Mw = { mw: DonneesE["mw"] };
export const t = (d: Mw, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[0] ?? 0;
const tf = (d: Mw, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[1] ?? 0;
export const AVANCE = 0.06;
/** Le CLAC tombe 0,33 s avant le mot « CLAC-BIP » prononcé par l'appareil (dans la pause qui le précède). */
export const AVANT_CLAC = 0.33;

export function completer(base: DonneesConte, r: RecitBlocs, m: Minutage): DonneesE {
  const mw: DonneesE["mw"] = m.scenes.map(() => []);
  for (const w of m.mots) (mw[w.scene] ??= []).push([w.debut, w.fin]);
  const rep = ((m as unknown as { repliques?: Rep[] }).repliques ?? []) as Rep[];
  const fin = Math.max(base.fin, m.duree + ((r as unknown as { queue?: number }).queue ?? 0));
  return { ...base, fin, rep, mots: m.mots, dec: 0.03, mw, e: evenements({ mw }, fin) };
}

// ------------------------------------------------------------------ Maths
const proche = (a: number, ref: number) => {
  let x = a;
  while (x - ref > PI) x -= 2 * PI;
  while (x - ref < -PI) x += 2 * PI;
  return x;
};
export const melA = (a: number, b: number, k: number) => mel(a, proche(b, a), k);
export const viserA = (a: V3 | [number, number], b: V3 | [number, number]) => {
  const az = a.length === 3 ? a[2] : a[1];
  const bz = b.length === 3 ? b[2] : b[1];
  return Math.atan2(b[0] - a[0], bz - az);
};
const fen = (T: number, a: number, b: number, c: number, d: number) => k01(T, a, b) * (1 - k01(T, c, d));
/** Créneau clignotant (0/1) de fréquence `hz`. */
export const clign = (T: number, hz: number) => (Math.floor(T * hz * 2) % 2 === 0 ? 1 : 0);
const mel3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const plus = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

// ------------------------------------------------------------------ Événements
export type Ev = ReturnType<typeof evenements>;
export function evenements(d: Mw, fin: number) {
  const T = (s: number, k: number) => t(d, s, k);
  const C = (s: number, k: number) => T(s, k) - AVANCE;
  const clac = (s: number, k: number) => T(s, k) - AVANT_CLAC;
  const e = {
    // S1 — contrôle !
    police: T(0, 0),
    personne: T(0, 6),
    ici: T(0, 16),
    mairie1: T(0, 26),
    etmoi1: T(0, 27),
    controle: T(0, 30),
    etmoi2: T(0, 31),
    jaide: T(0, 33),
    enfin: T(0, 35),
    jessaie: T(0, 36),
    // S2 — deux doigts
    bonjour: T(1, 0),
    deux: T(1, 3),
    amende: T(1, 15),
    un2: T(1, 19),
    doigt: T(1, 22),
    deux2: T(1, 24),
    prix: T(1, 29),
    baguette: T(1, 31),
    // S3 — le coude
    check: T(2, 0),
    coude: T(2, 2),
    attendez: T(2, 13),
    montre: T(2, 16),
    fait: T(2, 19),
    finFait: tf(d, 2, 19),
    aie: T(2, 21),
    coiffure: T(2, 24),
    // S4 — le gant
    excusez: T(3, 0),
    gant: T(3, 2),
    gratin: T(3, 7),
    madame: T(3, 17),
    main4: T(3, 23),
    etvous4: T(3, 25),
    tete4: T(3, 29),
    cerveau: T(3, 32),
    // S5 — à distance
    salut: T(4, 0),
    distance: T(4, 5),
    et5: T(4, 9),
    sautant: T(4, 13),
    festif: T(4, 15),
    verbalises: T(4, 19),
    tout5: T(4, 21),
    chiens: T(4, 26),
    statue: T(4, 30),
    // S6 — il craque
    chef6: T(5, 0),
    poisson: T(5, 6),
    plus6: T(5, 9),
    jamais: T(5, 18),
    tout6: T(5, 20),
    loin: T(5, 26),
    // S7 — le réglage
    chef7: T(6, 0),
    votre: T(6, 1),
    regle: T(6, 4),
    poignee7: T(6, 6),
    pied7: T(6, 8),
    il7: T(6, 9),
    refuse: T(6, 10),
    hein: T(6, 15),
    pied7b: T(6, 19),
    contravention: T(6, 21),
    linspecteur: T(6, 23),
    abus: T(6, 24),
    brigadiere: T(6, 27),
    promue: T(6, 31),
    commandante7: T(6, 32),
    // S8 — commandante
    inspecteur8: T(7, 0),
    serrez: T(7, 1),
    main8: T(7, 3),
    avec: T(7, 4),
    commandante8: T(7, 6),
    noooon: T(7, 13),
    etvous8: T(7, 15),
    comment: T(7, 22),
  };
  /** Les huit CLAC (même instant pour l'image et le son). */
  const clacs = {
    c1: clac(0, 10),
    c2: clac(1, 9),
    c3: clac(2, 7),
    c4: clac(3, 11),
    c5a: clac(4, 7),
    c5b: clac(4, 17),
    c6: clac(5, 7),
    c8: clac(7, 7),
  };
  const cuts = { scene: Array.from({ length: 8 }, (_, s) => C(s, 0) - 0.005) };
  const gag3 = e.finFait - 0.05;
  return {
    ...e,
    clacs,
    cuts,
    fin,
    /** S1 : Lola se cogne dans le réverbère (« j'essaie ») */
    bonkLola: e.jessaie - 0.12,
    /** S3 : la démonstration de Lola — elle pivote coude en avant, cogne la tête de l'inspecteur (képi qui vole), bouscule le sportif dans la fontaine */
    tour3: gag3,
    coupInsp: gag3 + 0.18,
    poussee: gag3 + 0.42,
    plouf: gag3 + 0.72,
    /** S4 : mamie tapote la tête de l'inspecteur (« tête ») */
    bong: e.tete4 + 0.04,
    /** S5 : « Verbalisés ! » — l'inspecteur tourne sur lui-même et arrose tout le monde de rubans */
    arrose: e.verbalises - 0.05,
    /** S6 : la gifle de poisson */
    gifle: e.poisson + 0.12,
    /** S6 : envol des pigeons (le cri) */
    envol: e.plus6 + 0.12,
    /** S7 : Lola prend l'appareil, le retourne : l'écran « MODE : POIGNÉE DE PIED » */
    prise7: e.chef7 + 0.2,
    retourne: e.regle - 0.25,
    /** S7 : test du pied (l'appareil mord le pied de Lola : CONFORME) */
    piedTest: e.refuse + 0.02,
    /** S7 : le ticket « CONTRAVENTION : L'INSPECTEUR » est imprimé, puis collé sur le front de l'inspecteur */
    imprime7: e.contravention + 0.05,
    colle7: e.abus + 0.25,
    /** S7 : l'insigne lancé du balcon (« promue ») se pose sur la poitrine de Lola (« commandante ») */
    lance: e.promue - 0.1,
    pose: e.commandante7 + 0.3,
    /** S8 : la poignée de main (« commandante ») */
    serre8: e.commandante8 - 0.2,
  };
}
/** Scène courante (selon les coupes de plans). */
export function sceneA(e: Ev, T: number): number {
  let s = 0;
  for (let i = 0; i < e.cuts.scene.length; i++) if (T >= e.cuts.scene[i]) s = i;
  return s;
}

// ------------------------------------------------------------------ Voix
/** Bouche : 0 fermée, 1 ouverte, 2 grande, 3 énorme. Ne s'anime QUE sur les répliques du personnage. */
export function parle(d: DonneesE, qui: string, T: number): 0 | 1 | 2 | 3 {
  const u = T - d.dec;
  for (const r of d.rep) {
    if (r.qui !== qui || u < r.debut - 0.02 || u > r.fin + 0.06) continue;
    for (let i = r.mot0; i <= r.mot1; i++) {
      const w = d.mots[i];
      if (!w || u < w.debut - 0.02 || u > w.fin + 0.04) continue;
      if (/^[!?.…:]+$/.test(w.texte)) return 0;
      const ph = Math.floor((u - w.debut) * 9.5 + i * 1.7);
      if (/!/.test(w.texte) || /^[A-ZÉÈÊÀ]{2,}/.test(w.texte)) return ph % 3 === 0 ? 2 : 3;
      return ph % 3 === 0 ? 1 : 2;
    }
    return 0;
  }
  return 0;
}

// ------------------------------------------------------------------ Visages et acteurs
export type Yeux = "normal" | "grand" | "rond" | "plisse" | "mifermes" | "ferme" | "joie" | "furie" | "points" | "spirale";
export type Sourcils = "aucun" | "plat" | "colere" | "inquiet" | "haut" | "un_haut" | "fronces" | "doux";
export type Bouche = "droite" | "sourire" | "grand_sourire" | "grimace" | "o" | "dents" | "pince" | "smirk" | "beant" | "tremble" | "triste";
export type Face = { yeux: Yeux; sourcils: Sourcils; bouche: Bouche; regard?: [number, number] } & OptF;
type OptF = { sueur?: boolean; veine?: boolean; rose?: boolean; larmes?: boolean; joue?: boolean };
export const F = (yeux: Yeux, sourcils: Sourcils, bouche: Bouche, regard: [number, number] = [0, 0], o: OptF = {}): Face => ({ yeux, sourcils, bouche, regard, ...o });

export type Role = "inspecteur" | "collegue" | "boulanger" | "sportif" | "mamie" | "voisin" | "maire" | "poissonnier" | "fig";
export type Tient = "rien" | "carnet" | "baguette" | "deuxdoigts" | "gratin" | "pince" | "poisson" | "stylo";
/** Apparence d'un figurant. coiffure : 0 courts, 1 longs, 2 chignon, 3 chapeau, 4 casquette. */
export type Look = { haut: string; bas: string; chauss: string; peau: string; cheveux: string; coiffure: number; acc: string; cils: boolean };
export const LOOKS: Look[] = [
  { haut: "#E8505B", bas: "#2E3A59", chauss: "#3A2A20", peau: "#F1C9A5", cheveux: "#3A2416", coiffure: 0, acc: "#FFFFFF", cils: false },
  { haut: "#4FB3E8", bas: "#E9E2D0", chauss: "#F4F4F4", peau: "#C98B5E", cheveux: "#1C1410", coiffure: 1, acc: "#FFFFFF", cils: true },
  { haut: "#F2C230", bas: "#4A4F5A", chauss: "#202020", peau: "#E8B48A", cheveux: "#8A4A1E", coiffure: 3, acc: "#D84A8A", cils: true },
  { haut: "#7BC67A", bas: "#3B3B46", chauss: "#5A3A22", peau: "#8E5A3A", cheveux: "#121010", coiffure: 0, acc: "#FFFFFF", cils: false },
  { haut: "#B07AE0", bas: "#2A2A34", chauss: "#E8E8E8", peau: "#F4D2B4", cheveux: "#D8B060", coiffure: 2, acc: "#FFFFFF", cils: true },
  { haut: "#F08A3A", bas: "#5A6E8A", chauss: "#2A2A2A", peau: "#D9A27A", cheveux: "#2A1A10", coiffure: 4, acc: "#2D6FD0", cils: false },
  { haut: "#2FB59A", bas: "#E4D6B0", chauss: "#7A3A2A", peau: "#F0C8A8", cheveux: "#9A9AA2", coiffure: 3, acc: "#2E3A59", cils: false },
  { haut: "#F27AA8", bas: "#3A4A6A", chauss: "#F2F2F2", peau: "#B97A52", cheveux: "#241612", coiffure: 1, acc: "#FFFFFF", cils: true },
  { haut: "#5A7AE8", bas: "#C8B28A", chauss: "#3A2A1A", peau: "#EDC2A0", cheveux: "#C26A2A", coiffure: 0, acc: "#FFFFFF", cils: false },
  { haut: "#E6E6EE", bas: "#3A6A3A", chauss: "#2A2A2A", peau: "#7A4A32", cheveux: "#0E0C0C", coiffure: 2, acc: "#FFFFFF", cils: true },
];
export type Kepi = "tete" | "travers" | "vol";
export type Act = {
  id: string;
  role: Role;
  look?: Look;
  p: V3;
  ry: number;
  /** bascule autour des pieds (< 0 : en arrière) */
  rx?: number;
  ech?: number;
  pose: Pose;
  face: Face;
  ouv: number;
  rouge?: number;
  droite?: Tient;
  gauche?: Tient;
  /** cheveux en pétard : 0 normaux, 1 dressés (et mouillés pour le sportif) */
  cheveux?: number;
  /** inspecteur : le képi (sur la tête, de travers, envolé) */
  kepi?: Kepi;
  /** Lola : casquette sur les yeux (0..1), insigne de commandante */
  casquette?: number;
  insigne?: boolean;
  /** tickets collés sur le torse (nombre), ticket sur le front, ruban enroulé (0..1) */
  tickets?: number;
  front?: boolean;
  ruban?: number;
  /** sportif : bandeau sur les yeux (0..1) ; mouillé */
  bandeau?: number;
  mouille?: boolean;
  /** pince extensible : longueur déployée (u) */
  pince?: number;
};
/** Squelette d'un acteur (monde). */
export const squeletteA = (a: Act) => squelette(a.p, a.ry, a.pose, a.ech ?? 1, a.rx ?? 0);
/** Centre (monde) de la tête d'un acteur. */
export const teteDe = (a: Act): V3 => centreTete(a.p, a.ry, a.pose, a.ech ?? 1, a.rx ?? 0);
/** Main (monde) d'un acteur. */
export function mainDe(a: Act, cote: "g" | "d"): V3 {
  const sq = squeletteA(a);
  return pt(tr(cote === "g" ? sq.coudeG : sq.coudeD, [0, -0.5, 0.05]), [0, -0.08, 0.04]);
}
/** Coude (monde) d'un acteur. */
export const coudeDe = (a: Act, cote: "g" | "d"): V3 => pt(cote === "g" ? squeletteA(a).coudeG : squeletteA(a).coudeD, [0, 0, 0]);
/** Pied (monde) d'un acteur. */
export const piedDe = (a: Act, cote: "g" | "d"): V3 => pt(cote === "g" ? squeletteA(a).genouG : squeletteA(a).genouD, [0, -0.42, 0.12]);

// ------------------------------------------------------------------ Déplacements (étapes calées sur les événements)
type Etape = { a: number; b: number; x: number; z: number; ry: number; saut?: number };
type Pos = { p: V3; ry: number; v: number; dist: number; saut: number };
function suivre(l: Etape[], T: number): Pos {
  let x = l[0].x;
  let z = l[0].z;
  let ry = l[0].ry;
  let dist = 0;
  for (let i = 1; i < l.length; i++) {
    const s = l[i];
    if (T < s.a) break;
    const D = Math.hypot(s.x - x, s.z - z);
    const cap = D > 0.05 ? Math.atan2(s.x - x, s.z - z) : s.ry;
    if (T < s.b) {
      const u = borne((T - s.a) / Math.max(1e-3, s.b - s.a));
      const k = lisse(u);
      const v = D / Math.max(1e-3, s.b - s.a);
      const ryM = D > 0.05 ? melA(ry, cap, k01(u, 0, 0.18)) : melA(ry, s.ry, k);
      return { p: [mel(x, s.x, k), 0, mel(z, s.z, k)], ry: ryM, v: D > 0.05 ? v * 1.4 * Math.sin(PI * u) + 0.4 : 0, dist: dist + D * k, saut: (s.saut ?? 0) * 4 * u * (1 - u) };
    }
    dist += D;
    const k = k01(T, s.b, s.b + 0.3);
    ry = D > 0.05 ? melA(cap, s.ry, k) : s.ry;
    x = s.x;
    z = s.z;
  }
  return { p: [x, 0, z], ry, v: 0, dist, saut: 0 };
}
const E = (a: number, b: number, x: number, z: number, ry: number, saut?: number): Etape => ({ a, b, x, z, ry, saut });
const marcheP = (P: Pos, amp = 1) => (P.v > 0.3 ? marche(P.dist * 3.3, Math.min(1.7, amp * (0.8 + P.v * 0.1))) : null);

/** Positions clés (pieds, [x, z]). */
export const POS = {
  // S1 : deux habitants se serrent la main ; la brigade déboule de l'ouest
  habA1: [1.7, -4.48] as [number, number],
  habB1: [3.3, -3.52] as [number, number],
  insp0: [-9.5, -0.6] as [number, number],
  insp1: [0.2, -2.3] as [number, number],
  lola0: [-10.5, -2.2] as [number, number],
  lola1: [1.2, -7.7] as [number, number],
  lolaBonk: [LAMPADAIRES[0][0] + 0.62, LAMPADAIRES[0][2] - 0.2] as [number, number],
  // S2 : le boulanger
  boul0: [-17.5, -8.6] as [number, number],
  boul2: [-12.0, -5.6] as [number, number],
  insp2: [-9.4, -5.6] as [number, number],
  lola2: [-8.0, -3.6] as [number, number],
  // S3 : le sportif, devant la fontaine
  sport0: [8.4, 6.5] as [number, number],
  sport3: [9.45, -2.4] as [number, number],
  sportEau: [FONTAINE[0] - 0.6, FONTAINE[2] + 0.2] as [number, number],
  insp3: [6.75, -2.4] as [number, number],
  lola3a: [5.0, -0.6] as [number, number],
  lola3: [8.1, -1.55] as [number, number],
  // S4 : mamie
  mamie0: [-11.0, -10.6] as [number, number],
  mamie4: [-6.2, -6.88] as [number, number],
  insp4: [-3.6, -5.92] as [number, number],
  lola4: [-1.9, -4.2] as [number, number],
  // S5 : le voisin (très loin), l'habitant A, le maire (qui saute)
  voisin5: [16.5, 3.0] as [number, number],
  habA5: [4.6, -2.6] as [number, number],
  insp5: [2.6, -4.2] as [number, number],
  lola5: [0.8, -2.4] as [number, number],
  maire0: [MAIRIE.porte, NORD + 2.6] as [number, number],
  maire5: [3.0, -3.4] as [number, number],
  // S6 : le poissonnier
  poiss0: [13.5, -7.5] as [number, number],
  poiss6: [5.6, -3.0] as [number, number],
  insp6: [3.2, -3.0] as [number, number],
  lola6: [1.4, -1.5] as [number, number],
  // S7 / S8 : Lola et l'inspecteur devant la statue (la mairie au fond)
  insp7: [1.2, -3.4] as [number, number],
  lola7: [-0.9, -3.1] as [number, number],
  lola8: [-0.8, -4.08] as [number, number],
  insp8: [0.8, -3.12] as [number, number],
};

// ------------------------------------------------------------------ Poses utilitaires
/** Bras qui tient l'appareil (au repos, puis tendu pour la morsure). */
const TIENT: Mb = [-1.0, 0.2, -0.65];
const TENDU: Mb = [-1.45, 0.08, -0.12];
const serre = (T: number, g = 0): Mb => [-1.12 + 0.1 * Math.sin(T * 16 + g), -0.32, -0.42];
const auCiel = (T: number, a = 0.25): { bg: Mb; bd: Mb } => ({ bg: [-2.75 + Math.sin(T * 26) * a, 0.55, -0.3], bd: [-2.75 - Math.sin(T * 26) * a, 0.55, -0.3] });
const applaudit = (T: number, g = 0): Pose => {
  const k = 0.5 + 0.5 * Math.sin(T * 22 + g);
  return { ...debout(T, g), bg: G.clap(k), bd: G.clap(k) };
};
const rit = (T: number, g = 0): Pose => ({ ...debout(T, g), y: 0.03 * Math.abs(Math.sin(T * 14 + g)), torse: 0.14 + 0.06 * Math.sin(T * 14 + g), bg: [-0.5, 0.3, -1.6], bd: [-0.5, 0.3, -1.6] });
const salueLoin = (T: number, g = 0): Pose => ({ ...debout(T, g), bd: [-2.9 + 0.25 * Math.sin(T * 9 + g), 0.4, -0.25], bg: [0.05, 0.1, 0] });
const choc = (T: number, g = 0): Pose => ({ ...debout(T, g), bg: G.bouche(), bd: [-0.6, 0.45, -1.3] });
/** Mouvement d'une étape + pose de marche (course si amp > 1.3). */
function bouge(l: Etape[], T: number, amp = 1, g = 0): { p: V3; ry: number; pose: Pose; v: number } {
  const P = suivre(l, T);
  return { p: [P.p[0], P.saut, P.p[2]], ry: P.ry, pose: marcheP(P, amp) ?? debout(T, g), v: P.v };
}

// ------------------------------------------------------------------ L'INSPECTEUR BERTRAND
export function inspecteur(d: DonneesE, T: number): Act {
  const e = d.e;
  const c = e.clacs;
  const s = sceneA(e, T);
  const ouv = parle(d, "inspecteur", T);
  let p: V3 = [POS.insp1[0], 0, POS.insp1[1]];
  let ry = PI / 2;
  let pose: Pose = debout(T, 0.4);
  let face = F("mifermes", "fronces", ouv ? "dents" : "pince");
  let lacet = 0;
  let tangage = 0;
  let rx = 0;
  let rouge = 0;
  let cheveux = 0;
  let kepi: Kepi = "tete";
  let tickets = 0;
  let front = false;
  let ruban = 0;
  let droite: Tient = "rien";
  // le bras qui tient l'appareil (S1–S6) ; S3 et S6 : main droite (côté caméra)
  const cote = s === 2 || s === 5 ? "d" : "g";
  const bras = (b: Mb, autre: Mb = [-0.05, 0.06, -0.1]) => (cote === "g" ? { bg: b, bd: autre } : { bd: b, bg: autre });
  /** bras de l'appareil : tient, puis se tend pour la morsure de l'instant tc */
  const mord = (tc: number): Mb => mixM(mixM(TIENT, TENDU, k01(T, tc - 0.42, tc - 0.12)), TIENT, k01(T, tc + 1.0, tc + 1.45));
  if (s >= 2) cheveux = T >= e.coupInsp || s > 2 ? 1 : 0;
  if (s === 0) {
    // ---- S1 : il déboule en courant, appareil brandi ; MORSURE ; puis il explique, raide comme un piquet
    const M = bouge([E(-1e9, -1e9, POS.insp0[0], POS.insp0[1], PI / 2), E(e.police - 0.05, c.c1 - 0.5, POS.insp1[0], POS.insp1[1], PI / 2 + 0.15)], T, 1.7, 0.4);
    p = M.p;
    ry = M.ry;
    pose = M.v > 0.3 ? { ...M.pose, torse: 0.25, ...bras([-2.6 + 0.2 * Math.sin(T * 14), 0.3, -0.3], [-0.6, 0.2, -1.4]) } : { ...debout(T, 0.4), ...bras(mord(c.c1)) };
    face = F("furie", "colere", ouv ? "beant" : "dents", [0.6, 0]);
    if (T >= c.c1 - 0.45) face = F("plisse", "colere", ouv ? "dents" : "pince", [0.7, 0.2]);
    if (T >= c.c1 + 0.2) face = F("mifermes", "haut", ouv ? "dents" : "smirk", [0.7, 0.3]);
    if (T >= e.ici - 0.25) {
      // il se tourne vers nous, poitrine en avant, l'index levé
      ry = melA(PI / 2 + 0.15, 0.35, k01(T, e.ici - 0.25, e.ici + 0.15));
      pose = { ...debout(T, 0.4), torse: -0.12, bg: TIENT, bd: [-2.3 + 0.15 * Math.sin(T * 7), -0.2, -1.2] };
      face = F("mifermes", "haut", ouv ? "dents" : "pince", [0, 0]);
    }
    if (T >= e.etmoi1 - 0.1) {
      // « Et moi, je contrôle. » : il brandit l'appareil au-dessus de sa tête
      pose = { ...debout(T, 0.4), torse: -0.15, bg: [-2.9, 0.2, -0.1], bd: G.hanche() };
      face = F("mifermes", "un_haut", ouv ? "dents" : "smirk", [0, 0]);
    }
    if (T >= e.etmoi2 + 0.2) {
      ry = melA(0.35, -0.6, k01(T, e.etmoi2 + 0.2, e.etmoi2 + 0.5));
      pose = { ...debout(T, 0.4), bg: TIENT, bd: G.hanche() };
      face = F("mifermes", "plat", "droite", [-0.7, 0]);
    }
    if (T >= e.bonkLola) {
      face = F("ferme", "plat", "pince", [0, 0]);
      pose = { ...debout(T, 0.4), bg: TIENT, bd: [-1.9, -0.4, -2.2] };
    }
  } else if (s === 1) {
    // ---- S2 : le boulanger et ses deux doigts
    p = [POS.insp2[0], 0, POS.insp2[1]];
    ry = -PI / 2;
    pose = { ...debout(T, 0.4), ...bras(mord(c.c2), [-0.2, 0.1, -1.2]) };
    droite = "carnet";
    face = F("mifermes", "fronces", ouv ? "dents" : "pince", [0, 0]);
    if (T >= c.c2 - 0.5 && T < c.c2 + 1.2) face = F("plisse", "colere", "pince", [0, 0.2]);
    if (T >= c.c2 + 1.2) face = F("mifermes", "haut", "smirk", [0, 0]);
    if (T >= e.deux2) {
      face = F("mifermes", "un_haut", "pince", [0, 0]);
      lacet = -0.2;
    }
  } else if (s === 2) {
    // ---- S3 : le coude ; Lola le décoiffe (le képi vole et retombe DE TRAVERS)
    p = [POS.insp3[0], 0, POS.insp3[1]];
    ry = PI / 2;
    pose = { ...debout(T, 0.4), ...bras(mord(c.c3)) };
    face = F("mifermes", "fronces", ouv ? "dents" : "pince", [0, 0]);
    if (T >= c.c3 + 0.3) face = F("mifermes", "haut", "smirk", [0, 0]);
    if (T >= e.attendez) {
      ry = melA(PI / 2, PI / 2 - 0.7, k01(T, e.attendez, e.attendez + 0.3));
      face = F("normal", "inquiet", "droite", [-0.6, 0]);
    }
    if (T >= e.coupInsp) {
      // le coup de coude : la tête part en arrière, il titube
      const k = sursaut(T, e.coupInsp, 13, 0.25);
      lacet = 0.6 * k;
      tangage = -0.3 * Math.abs(k);
      rx = -0.12 * Math.abs(k);
      face = F("spirale", "plat", "tremble");
      pose = { ...debout(T, 0.4), ...bras(TIENT, [-0.4, 0.5, -0.3]) };
      kepi = T < e.coupInsp + 0.85 ? "vol" : "travers";
    }
    if (T >= e.aie - 0.1) face = F("points", "inquiet", "tremble", [0.4, 0]);
  } else if (s === 3) {
    // ---- S4 : le gant de mamie ; képi de travers, cheveux en pétard
    kepi = "travers";
    p = [POS.insp4[0], 0, POS.insp4[1]];
    ry = -PI / 2;
    pose = { ...debout(T, 0.4), ...bras(mord(c.c4)) };
    face = F("plisse", "fronces", ouv ? "dents" : "pince", [0, 0]);
    if (T >= e.madame - 0.1) {
      // « c'est un gant, pas une main ! » : il pointe le gant, outré
      pose = { ...debout(T, 0.4), bg: TIENT, bd: [-1.45 + 0.12 * Math.sin(T * 14), -0.3, -0.1] };
      face = F("furie", "colere", ouv ? "dents" : "pince", [0, 0.2], { veine: T > e.main4 });
      rouge = 1;
    }
    if (T >= e.bong) {
      // BONG : la tête sonne creux, yeux en spirale
      const k = sursaut(T, e.bong, 20, 0.2);
      tangage = 0.25 * Math.abs(k);
      face = F("spirale", "plat", "tremble");
      pose = { ...debout(T, 0.4), bg: TIENT, bd: [0.1, 0.2, -0.1], y: -0.05 * Math.abs(k) };
      rouge = 0;
    }
  } else if (s === 4) {
    // ---- S5 : à distance, en sautant… puis « Verbalisés ! » : il tourne sur lui-même et verbalise toute la place
    kepi = "travers";
    p = [POS.insp5[0], 0, POS.insp5[1]];
    ry = PI / 2 - 0.35;
    const tc = T < c.c5a + 1.6 ? c.c5a : c.c5b;
    pose = { ...debout(T, 0.4), ...bras(mord(tc)) };
    face = F("plisse", "colere", ouv ? "dents" : "pince", [0.3, 0]);
    if (T >= c.c5a - 0.6 && T < c.c5a + 1.0) ry = PI / 2 - 0.1;
    if (T >= c.c5b - 1.2 && T < c.c5b + 1.2) {
      ry = melA(PI / 2 - 0.35, 0.35, k01(T, c.c5b - 1.2, c.c5b - 0.7));
      face = F("grand", "colere", "pince", [0, -0.6]);
    }
    if (T >= e.arrose) {
      // il tourne sur lui-même, l'appareil à bout de bras, et arrose tout le monde de rubans
      const u = T - e.arrose;
      ry = 0.35 + 2 * PI * 1.3 * lisse(Math.min(1, u / 1.4));
      pose = { ...debout(T, 0.4), bg: [-1.5, 0.9, -0.1], bd: [-2.4 + 0.3 * Math.sin(T * 12), -0.3, -0.4] };
      face = F("furie", "colere", ouv ? "beant" : "dents", [0, 0], { veine: true });
      rouge = 2;
      if (u > 1.4) {
        ry = melA(ry, 0.2, k01(T, e.arrose + 1.4, e.arrose + 1.7));
        pose = { ...debout(T, 0.4), bg: TIENT, bd: [-1.5 + 0.2 * Math.sin(T * 10), -0.1, -0.1] };
      }
      if (T >= e.chiens - 0.1) ry = melA(0.2, 1.1, k01(T, e.chiens - 0.1, e.chiens + 0.2));
      if (T >= e.statue - 0.1) {
        ry = melA(1.1, PI - 0.5, k01(T, e.statue - 0.1, e.statue + 0.25));
        pose = { ...debout(T, 0.4), bg: TIENT, bd: [-2.1, 0.1, -0.1] };
      }
    }
  } else if (s === 5) {
    // ---- S6 : la gifle de poisson, couvert de tickets, il CRAQUE
    kepi = "travers";
    p = [POS.insp6[0], 0, POS.insp6[1]];
    ry = PI / 2;
    pose = { ...debout(T, 0.4), ...bras(mord(c.c6), [-0.2, 0.15, -1.0]) };
    face = F("mifermes", "fronces", "pince", [0.6, 0]);
    if (T >= e.gifle) {
      const k = sursaut(T, e.gifle, 12, 0.3);
      lacet = -0.7 * Math.abs(k) - 0.15;
      face = F("points", "inquiet", "o", [-0.4, 0], { joue: true });
      rouge = 1;
    }
    tickets = Math.floor(14 * k01(T, c.c6 + 0.4, c.c6 + 1.3));
    if (T >= e.plus6 - 0.12) {
      // « Plus personne ne se serre la main ! » : il hurle au ciel, couvert de tickets
      const u = T - (e.plus6 - 0.12);
      ry = melA(PI / 2, 0.15, k01(u, 0, 0.25));
      pose = { ...debout(T, 0.4), ...auCiel(T, 0.3), y: 0.08 * Math.abs(Math.sin(T * 11)) };
      face = F("furie", "colere", ouv ? "beant" : "dents", [0, -0.5], { veine: true, joue: true });
      rouge = 3;
      tangage = -0.25;
      lacet = 0;
    }
    if (T >= e.tout6 - 0.1) {
      pose = { ...debout(T, 0.4), bg: [-1.5, 0.95, -0.1], bd: [-1.5, 0.95, -0.1], torse: -0.1 };
      face = F("furie", "colere", ouv ? "beant" : "dents", [0, 0], { veine: true });
      tangage = 0;
      rouge = 2;
    }
  } else if (s === 6) {
    // ---- S7 : le réglage — Lola lui prend l'appareil ; « Hein ? Poignée de pied ? » ; CONTRAVENTION sur le front
    kepi = "travers";
    tickets = 14;
    p = [POS.insp7[0], 0, POS.insp7[1]];
    ry = -PI / 2 + 0.5;
    pose = { ...debout(T, 0.4), bg: mixM([-1.0, 0.2, -0.6], [0, 0.06, 0], k01(T, e.prise7, e.prise7 + 0.3)), bd: [-0.05, 0.06, -0.1] };
    face = F("mifermes", "plat", "droite", [-0.4, 0]);
    if (T >= e.retourne) face = F("normal", "inquiet", "droite", [-0.5, 0.2]);
    if (T >= e.hein - 0.1) {
      // « Hein ? » : la mâchoire tombe, il se penche sur l'écran
      ry = -PI / 2 + 0.35;
      pose = { ...debout(T, 0.4), torse: 0.22, bg: [-0.4, 0.5, -1.4], bd: [-0.4, 0.5, -1.4] };
      face = F("rond", "haut", ouv ? "beant" : "o", [-0.3, 0.4]);
      tangage = 0.2;
    }
    if (T >= e.contravention - 0.1) {
      ry = -PI / 2 + 0.5;
      pose = { ...debout(T, 0.4), torse: 0.05, bg: [-0.3, 0.3, -0.5], bd: [-0.3, 0.3, -0.5] };
      face = F("points", "inquiet", "tremble", [-0.4, 0.2], { sueur: true });
      tangage = 0;
    }
    front = T >= e.colle7;
    if (front) {
      const k = sursaut(T, e.colle7, 14, 0.2);
      tangage = -0.25 * Math.abs(k);
      face = F("mifermes", "inquiet", "tremble", [0, -0.6]);
    }
    if (T >= e.brigadiere) {
      ry = melA(-PI / 2 + 0.5, PI - 0.3, k01(T, e.brigadiere, e.brigadiere + 0.4));
      face = F("rond", "inquiet", "o", [0, -0.6]);
    }
    if (T >= e.pose) face = F("points", "inquiet", "tremble", [0.3, 0]);
  } else {
    // ---- S8 : « serrez-moi la main » ; il hésite, s'essuie la main… CLAC-BIP ; « Noooon ! » à genoux, enroulé de tickets
    kepi = "travers";
    tickets = 14;
    front = true;
    p = [POS.insp8[0], 0, POS.insp8[1]];
    ry = -PI / 2;
    pose = { ...debout(T, 0.4), bd: [-0.05, 0.06, -0.1] };
    face = F("mifermes", "inquiet", "tremble", [0, 0]);
    if (T >= e.serrez) {
      // il s'essuie la main sur l'uniforme, hésitant
      pose = { ...debout(T, 0.4), bd: [-0.35, -0.45, -0.9 + 0.25 * Math.sin(T * 13)], bg: [-0.1, 0.1, -0.2] };
      face = F("normal", "inquiet", "tremble", [-0.6, 0.4], { sueur: true });
    }
    if (T >= e.avec - 0.1) {
      pose = { ...debout(T, 0.4), bd: mixM([-0.35, -0.45, -0.9], serre(T, 1), k01(T, e.avec, e.serre8)), bg: [-0.1, 0.1, -0.2] };
      face = F("joie", "haut", ouv ? "dents" : "grand_sourire", [-0.6, 0]);
    }
    if (T >= c.c8) {
      face = F("rond", "haut", "o", [-0.4, 0.4]);
      tangage = -0.1;
    }
    ruban = k01(T, c.c8 + 0.45, c.c8 + 1.7);
    if (T >= e.noooon - 0.12) {
      // NOOOON : il tombe à genoux, bras au ciel
      const k = k01(T, e.noooon - 0.12, e.noooon + 0.2);
      pose = { y: mel(0, -0.95, k), torse: -0.15, tete: [0, -0.3, 0], jg: [mel(0, 0.0, k), 0.12, mel(0, 1.55, k)], jd: [mel(0, 0.0, k), 0.12, mel(0, 1.55, k)], bg: [-2.7 + 0.15 * Math.sin(T * 18), 0.6, -0.2], bd: [-2.7 - 0.15 * Math.sin(T * 18), 0.6, -0.2] };
      face = F("joie", "inquiet", ouv ? "beant" : "triste", [0, -0.6], { larmes: true });
      face.yeux = "ferme";
      ry = melA(-PI / 2, 0.2, k);
      rouge = 0;
    }
    if (T >= e.etvous8 - 0.1) {
      pose = { y: -0.95, torse: 0.2, tete: [0, 0.35, 0], jg: [0, 0.12, 1.55], jd: [0, 0.12, 1.55], bg: [0.1, 0.2, -0.4], bd: [0.1, 0.2, -0.4] };
      face = F("ferme", "inquiet", "triste", [0, 0], { larmes: true });
    }
  }
  pose = { ...pose, tete: [lacet + (pose.tete?.[0] ?? 0), tangage + (pose.tete?.[1] ?? 0), pose.tete?.[2] ?? 0] };
  return { id: "inspecteur", role: "inspecteur", p, ry, rx, pose, face, ouv, rouge, cheveux, kepi, tickets, front, ruban, droite };
}

// ------------------------------------------------------------------ LOLA (la brigadière, puis commandante)
export function collegue(d: DonneesE, T: number): Act {
  const e = d.e;
  const c = e.clacs;
  const s = sceneA(e, T);
  const ouv = parle(d, "collegue", T);
  let p: V3 = [POS.lola1[0], 0, POS.lola1[1]];
  let ry = 0.3;
  let pose: Pose = debout(T, 2.1);
  let face = F("joie", "haut", ouv ? "dents" : "grand_sourire");
  let lacet = 0;
  let tangage = 0;
  let rx = 0;
  let y = 0;
  let casquette = 0;
  let insigne = false;
  let droite: Tient = "rien";
  let gauche: Tient = "rien";
  if (s === 0) {
    // ---- S1 : elle court derrière lui, en sautillant ; « Et moi, j'aide ! » salut énergique… casquette sur les yeux, BONK le réverbère
    const M = bouge([E(-1e9, -1e9, POS.lola0[0], POS.lola0[1], PI / 2), E(e.police + 0.1, c.c1 - 0.2, POS.lola1[0], POS.lola1[1], -0.2)], T, 1.6, 2.1);
    p = M.p;
    ry = M.ry;
    pose = M.v > 0.3 ? { ...M.pose, bd: [-2.7 + 0.3 * Math.sin(T * 15), 0.4, -0.2] } : debout(T, 2.1);
    face = F("joie", "haut", ouv ? "dents" : "grand_sourire", [0.6, 0]);
    if (T >= c.c1) {
      // elle pouffe derrière la morsure
      face = F("joie", "haut", "dents", [0.8, 0.1], { rose: true });
      pose = rit(T, 2.1);
    }
    if (T >= e.ici) {
      ry = melA(-0.2, 0.1, k01(T, e.ici, e.ici + 0.3));
      pose = { ...debout(T, 2.1), bg: G.hanche(), bd: G.hanche() };
      face = F("joie", "haut", "grand_sourire", [0.5, 0]);
    }
    if (T >= e.etmoi2 - 0.1) {
      // salut militaire TRÈS énergique
      const k = k01(T, e.etmoi2 - 0.1, e.etmoi2 + 0.12);
      pose = { ...debout(T, 2.1), torse: -0.1, bd: mixM(G.hanche(), [-2.35, -0.75, -2.0], k), bg: [0.05, 0.08, 0] };
      face = F("joie", "haut", ouv ? "dents" : "grand_sourire", [0, 0]);
      y = 0.18 * Math.max(0, Math.sin(Math.min(PI, (T - e.etmoi2) * 7)));
    }
    if (T >= e.jaide + 0.25) {
      // la main claque la visière : casquette sur les yeux
      casquette = k01(T, e.jaide + 0.25, e.jaide + 0.4);
      face = F("normal", "haut", ouv ? "dents" : "o", [0, 0]);
    }
    if (T >= e.jaide + 0.4) {
      // « Enfin… » à l'aveugle, elle avance, bras en avant…
      const M2 = bouge([E(-1e9, -1e9, POS.lola1[0], POS.lola1[1], 0.1), E(e.jaide + 0.45, e.bonkLola, POS.lolaBonk[0], POS.lolaBonk[1], -1.26)], T, 0.8, 2.1);
      p = M2.p;
      ry = M2.ry;
      pose = { ...(M2.v > 0.3 ? M2.pose : debout(T, 2.1)), bg: [-1.4 + 0.2 * Math.sin(T * 8), 0.2, -0.2], bd: [-1.4 - 0.2 * Math.sin(T * 8), -0.2, -0.2] };
    }
    if (T >= e.bonkLola) {
      // BONK : elle rebondit en arrière, sonnée
      const k = sursaut(T, e.bonkLola, 16, 0.25);
      rx = -0.22 * Math.abs(k) - 0.05;
      casquette = 0.6;
      face = F("spirale", "haut", ouv ? "dents" : "grand_sourire", [0, 0]);
      pose = { ...debout(T, 2.1), bg: [-0.4, 0.6, -0.2], bd: [-2.2, -0.4, -2.0] };
      lacet = 0.2 * Math.sin(T * 6);
    }
  } else if (s === 1) {
    // ---- S2 : le carnet, « un euro par doigt ! », puis elle confisque la baguette et croque dedans
    p = [POS.lola2[0], 0, POS.lola2[1]];
    ry = -1.0;
    pose = { ...debout(T, 2.1), bg: [-1.0, 0.15, -1.3], bd: [-0.9, -0.2, -1.4] };
    droite = "stylo";
    gauche = "carnet";
    face = F("joie", "haut", "grand_sourire", [0, 0.3]);
    if (T >= c.c2) face = F("grand", "haut", "o", [-0.6, 0]);
    if (T >= e.amende - 0.1) {
      // elle écrit à toute vitesse
      pose = { ...debout(T, 2.1), bg: [-1.0, 0.15, -1.3], bd: [-0.95 + 0.12 * Math.sin(T * 30), -0.25, -1.45] };
      face = F("plisse", "haut", ouv ? "dents" : "smirk", [0, 0.5]);
      tangage = 0.2;
    }
    if (T >= e.un2 - 0.1) {
      // « Un euro par doigt ! » : elle agite un doigt sous son nez
      ry = -1.2;
      pose = { ...debout(T, 2.1), bg: [-1.0, 0.15, -1.3], bd: [-2.0 + 0.2 * Math.sin(T * 16), -0.2, -0.9] };
      droite = "rien";
      face = F("joie", "haut", ouv ? "dents" : "grand_sourire", [-0.5, 0]);
      tangage = 0;
    }
    if (T >= e.baguette - 0.05) {
      // elle confisque la baguette… et croque dedans
      const k = k01(T, e.baguette - 0.05, e.baguette + 0.25);
      gauche = "rien";
      droite = "baguette";
      pose = { ...debout(T, 2.1), bd: mixM([-1.4, -0.2, -0.3], [-1.3, -0.65, -2.0], k), bg: G.hanche() };
      face = F(k > 0.9 ? "joie" : "grand", "haut", k > 0.9 ? "dents" : "o", [-0.4, 0], { rose: true });
    }
  } else if (s === 2) {
    // ---- S3 : « Attendez, je vous montre ! » : elle s'interpose, pivote, coudes en l'air…
    p = [POS.lola3a[0], 0, POS.lola3a[1]];
    ry = 0.9;
    pose = { ...debout(T, 2.1), bg: G.hanche(), bd: G.hanche() };
    face = F("joie", "haut", "grand_sourire", [0.6, 0]);
    if (T >= c.c3) face = F("grand", "haut", "o", [0.8, 0]);
    if (T >= e.attendez - 0.1) {
      const M = bouge([E(-1e9, -1e9, POS.lola3a[0], POS.lola3a[1], 0.9), E(e.attendez - 0.05, e.montre + 0.1, POS.lola3[0], POS.lola3[1], 0.2)], T, 1.2, 2.1);
      p = M.p;
      ry = M.ry;
      pose = { ...(M.v > 0.3 ? M.pose : debout(T, 2.1)), bd: [-2.3 + 0.2 * Math.sin(T * 10), -0.3, -0.6], bg: G.hanche() };
      face = F("joie", "haut", ouv ? "dents" : "grand_sourire", [0, 0]);
    }
    if (T >= e.tour3) {
      // le TOUR : coudes à l'horizontale, elle pivote d'un tour et demi
      const u = k01(T, e.tour3, e.plouf - 0.1);
      ry = 0.2 + 3 * PI * u;
      pose = { ...debout(T, 2.1), bg: [-1.5, 1.45, -2.4], bd: [-1.5, 1.45, -2.4], y: 0.12 * Math.sin(PI * u) };
      face = F("joie", "haut", "grand_sourire", [0, 0], { rose: true });
    }
    if (T >= e.plouf) {
      // elle s'arrête, contente d'elle… pouce levé
      ry = melA(0.2 + 3 * PI, 0.3, k01(T, e.plouf, e.plouf + 0.25));
      pose = { ...debout(T, 2.1), bd: [-1.6, -0.1, -1.3], bg: G.hanche() };
      face = F("joie", "haut", "grand_sourire", [0.6, 0]);
    }
    if (T >= e.aie + 0.3) face = F("grand", "inquiet", "o", [0.7, 0], { sueur: true });
  } else if (s === 3) {
    // ---- S4 : mamie ; elle rit aux éclats de la répartie
    p = [POS.lola4[0], 0, POS.lola4[1]];
    ry = -1.0;
    pose = { ...debout(T, 2.1), bg: G.hanche(), bd: G.hanche() };
    face = F("joie", "haut", "sourire", [-0.5, 0]);
    if (T >= c.c4) face = F("grand", "haut", "o", [-0.6, 0]);
    if (T >= e.cerveau - 0.15) {
      pose = rit(T, 2.1);
      face = F("joie", "haut", "grand_sourire", [0, 0], { rose: true, larmes: T > e.cerveau + 0.4 });
    }
  } else if (s === 4) {
    // ---- S5 : elle distribue les tickets comme des confettis
    p = [POS.lola5[0], 0, POS.lola5[1]];
    ry = 1.1;
    pose = { ...debout(T, 2.1), bg: G.hanche(), bd: G.hanche() };
    face = F("grand", "haut", "o", [0.6, 0]);
    if (T >= c.c5a + 0.3) face = F("joie", "haut", "grand_sourire", [0.6, 0]);
    if (T >= e.arrose) {
      ry = 0.3;
      pose = { ...debout(T, 2.1), bd: [-2.6 + 0.6 * Math.sin(T * 9), -0.3, -0.3], bg: [-2.6 - 0.6 * Math.sin(T * 9), 0.3, -0.3], y: 0.1 * Math.abs(Math.sin(T * 9)) };
      face = F("joie", "haut", "grand_sourire", [0, 0], { rose: true });
    }
  } else if (s === 5) {
    // ---- S6 : « Chef, le poissonnier salue avec un poisson. »
    p = [POS.lola6[0], 0, POS.lola6[1]];
    ry = 1.2;
    pose = { ...debout(T, 2.1), bd: [-1.55, -0.1, -0.05], bg: G.hanche() };
    face = F("normal", "haut", ouv ? "dents" : "sourire", [0.6, 0]);
    if (T >= e.gifle) {
      pose = choc(T, 2.1);
      face = F("rond", "haut", "o", [0.6, 0]);
    }
    if (T >= e.plus6) {
      pose = { ...debout(T, 2.1), bg: G.tete(), bd: G.tete() };
      face = F("grand", "inquiet", "o", [0.6, -0.2]);
      rx = -0.08;
    }
  } else if (s === 6) {
    // ---- S7 : elle prend l'appareil, le retourne : « réglé sur poignée de pied » ; test du pied ; promue COMMANDANTE
    p = [POS.lola7[0], 0, POS.lola7[1]];
    ry = PI / 2 - 0.4;
    pose = { ...debout(T, 2.1), bg: [-1.1, 0.15, -0.8], bd: [-1.0, -0.1, -0.9] };
    face = F("plisse", "un_haut", ouv ? "dents" : "smirk", [0.5, 0.4]);
    if (T >= e.retourne) {
      // elle tient l'appareil devant elle, l'écran tourné vers lui (et vers nous)
      ry = melA(PI / 2 - 0.4, 0.45, k01(T, e.retourne, e.retourne + 0.3));
      pose = { ...debout(T, 2.1), bg: [-1.25, 0.3, -0.9], bd: [-1.25, -0.3, -0.9] };
      face = F("normal", "haut", ouv ? "dents" : "o", [0.5, 0]);
    }
    if (T >= e.il7 - 0.1 && T < e.hein) {
      // le test : elle lève le pied droit, l'appareil le mord… CONFORME
      const k = fen(T, e.il7 - 0.1, e.il7 + 0.15, e.hein - 0.3, e.hein);
      pose = { ...debout(T, 2.1), torse: 0.25 * k, bg: [-1.0, 0.3, -0.5], bd: [-1.25, -0.3, -0.9], jd: [-1.35 * k, 0.05, 0.5 * k], jg: [0.15 * k, 0.05, 0.1] };
      face = F("joie", "haut", ouv ? "dents" : "grand_sourire", [0, 0.5]);
    }
    if (T >= e.hein - 0.35) {
      // « Hein ? » : elle baisse l'appareil à la hanche, l'air satisfait, puis le relève pour imprimer la contravention
      face = F("joie", "un_haut", "smirk", [0.6, 0]);
      const k = fen(T, e.hein - 0.35, e.hein - 0.05, e.contravention - 0.25, e.contravention + 0.05);
      if (pose.bg) pose = { ...pose, bg: mixM(pose.bg, [-0.15, 0.45, -0.3], k) };
    }
    if (T >= e.colle7 - 0.25 && T < e.brigadiere) {
      // elle colle la contravention sur le front de l'inspecteur
      const k = fen(T, e.colle7 - 0.25, e.colle7, e.colle7 + 0.3, e.colle7 + 0.6);
      ry = melA(0.45, PI / 2 - 0.2, k01(T, e.colle7 - 0.3, e.colle7 - 0.1));
      pose = { ...debout(T, 2.1), bg: [-1.0, 0.2, -0.7], bd: mixM([-1.0, -0.1, -0.9], [-2.0, -0.2, -0.3], k) };
      face = F("joie", "haut", "grand_sourire", [0.6, 0]);
    }
    if (T >= e.brigadiere) {
      // elle se tourne vers le balcon, au garde-à-vous
      ry = melA(0.6, PI, k01(T, e.brigadiere, e.brigadiere + 0.35));
      pose = { ...debout(T, 2.1), bg: [-0.9, 0.2, -0.8], bd: [-2.35, -0.75, -2.0] };
      face = F("grand", "haut", "o", [0, -0.5]);
    }
    insigne = T >= e.pose;
    if (insigne) {
      // l'insigne se pose sur sa poitrine : elle bombe le torse, aux anges
      const k = sursaut(T, e.pose, 12, 0.2);
      ry = melA(PI, 0.25, k01(T, e.pose + 0.1, e.pose + 0.45));
      pose = { ...debout(T, 2.1), torse: -0.15, bg: [-0.9, 0.2, -0.8], bd: G.victoire(0.1 * k), y: 0.15 * Math.abs(k) };
      face = F("joie", "haut", "grand_sourire", [0, 0], { rose: true });
    }
  } else {
    // ---- S8 : la commandante tend la main (l'appareil caché dans le dos)… CLAC-BIP ; puis la question, face à nous
    insigne = true;
    p = [POS.lola8[0], 0, POS.lola8[1]];
    ry = PI / 2;
    pose = { ...debout(T, 2.1), bd: serre(T, 2), bg: [0.5, 0.15, -0.6] };
    face = F("joie", "haut", ouv ? "dents" : "grand_sourire", [0.6, 0]);
    if (T >= e.serre8 - 0.2) pose = { ...pose, bg: mixM([0.5, 0.15, -0.6], TENDU, k01(T, e.clacs.c8 - 0.45, e.clacs.c8 - 0.12)) };
    if (T >= e.clacs.c8 + 0.1) face = F("plisse", "un_haut", "smirk", [0.6, 0]);
    if (T >= e.clacs.c8 + 1.1) pose = { ...debout(T, 2.1), bd: G.hanche(), bg: TIENT };
    if (T >= e.etvous8 - 0.2) {
      // elle se tourne vers nous, sourire en coin, l'appareil levé près du visage
      ry = melA(PI / 2, 0.15, k01(T, e.etvous8 - 0.2, e.etvous8 + 0.2));
      pose = { ...debout(T, 2.1), bg: [-2.2, 0.5, -1.4], bd: [-1.2, -0.3, -0.4] };
      face = F("joie", "un_haut", ouv ? "dents" : "smirk", [0, 0], { rose: true });
    }
  }
  pose = { ...pose, y: (pose.y ?? 0) + y, tete: [lacet + (pose.tete?.[0] ?? 0), tangage + (pose.tete?.[1] ?? 0), pose.tete?.[2] ?? 0] };
  return { id: "collegue", role: "collegue", p, ry, rx, pose, face, ouv, casquette, insigne, droite, gauche };
}

// ------------------------------------------------------------------ Les habitants
export function boulanger(d: DonneesE, T: number): Act | null {
  const e = d.e;
  const c = e.clacs;
  const s = sceneA(e, T);
  const ouv = parle(d, "boulanger", T);
  if (s === 1) {
    const M = bouge([E(-1e9, -1e9, POS.boul0[0], POS.boul0[1], 0.6), E(e.cuts.scene[1] + 0.05, e.deux - 0.1, POS.boul2[0], POS.boul2[1], PI / 2)], T, 1.0, 3.3);
    let pose: Pose = { ...M.pose, bg: [-0.5, 0.2, -1.5] };
    let face = F("joie", "haut", ouv ? "dents" : "grand_sourire", [0.6, 0]);
    let droite: Tient = "rien";
    let gauche: Tient = "baguette";
    let tangage = 0;
    let rouge = 0;
    if (T >= e.deux - 0.15) {
      // les DEUX DOIGTS tendus, petit doigt en l'air
      pose = { ...debout(T, 3.3), bd: [-1.2, -0.25, -0.2], bg: [-0.5, 0.2, -1.5] };
      droite = "deuxdoigts";
      face = F("joie", "haut", ouv ? "dents" : "smirk", [0.4, 0]);
    }
    if (T >= c.c2) {
      const k = sursaut(T, c.c2, 18, 0.25);
      face = F("rond", "haut", "o", [0.5, 0.3]);
      tangage = 0.1 * k;
      pose = { ...pose, y: 0.15 * Math.abs(k) };
    }
    if (T >= c.c2 + 1.0) {
      pose = { ...debout(T, 3.3), bd: [-0.4, 0.4, -1.6 + 0.3 * Math.sin(T * 20)], bg: [-0.5, 0.2, -1.5] };
      face = F("points", "inquiet", "tremble", [0.4, 0.2]);
      droite = "rien";
    }
    if (T >= e.deux2 - 0.1) {
      // « Deux euros ?! C'est le prix d'une baguette ! » : outré, il brandit la baguette
      pose = { ...debout(T, 3.3), bg: [-2.4 + 0.25 * Math.sin(T * 14), 0.5, -0.3], bd: [-0.8, 0.5, -1.2] };
      face = F("furie", "colere", ouv ? "beant" : "dents", [0.4, 0], { veine: true });
      rouge = 2;
    }
    if (T >= e.baguette - 0.05) {
      // il la lui tend… elle la confisque
      const k = k01(T, e.baguette - 0.05, e.baguette + 0.2);
      gauche = k < 0.6 ? "baguette" : "rien";
      pose = { ...debout(T, 3.3), bg: mixM([-2.4, 0.5, -0.3], [-1.4, 0.2, -0.2], k), bd: [-0.8, 0.5, -1.2] };
      if (k >= 0.6) {
        pose = { ...debout(T, 3.3), bg: G.tete(), bd: G.tete() };
        face = F("rond", "inquiet", "o", [0.5, 0]);
      }
    }
    pose = { ...pose, tete: [0, tangage, 0] };
    return { id: "boulanger", role: "boulanger", p: M.p, ry: M.ry, pose, face, ouv, droite, gauche, rouge, tickets: T >= c.c2 + 1.6 ? 1 : 0 };
  }
  if (s === 5 || s === 7) {
    // il salue de loin (S6), il regarde la fin (S8)
    const p: V3 = s === 5 ? [-11.5, 0, -7.5] : [-7.2, 0, -7.6];
    const ry = viserA(p, [2, 0, -3]);
    const pose = s === 5 && T >= e.tout6 - 0.2 ? salueLoin(T, 3.3) : T >= e.clacs.c8 && s === 7 ? rit(T, 3.3) : debout(T, 3.3);
    const face = s === 5 && T >= e.tout6 - 0.2 ? F("grand", "inquiet", "sourire", [0, 0]) : s === 7 && T >= e.clacs.c8 ? F("joie", "haut", "grand_sourire") : F("normal", "doux", "sourire");
    return { id: "boulanger", role: "boulanger", p, ry, pose, face, ouv, tickets: 1, gauche: s === 5 ? "baguette" : "rien" };
  }
  return null;
}

export function sportif(d: DonneesE, T: number): Act | null {
  const e = d.e;
  const c = e.clacs;
  const s = sceneA(e, T);
  const ouv = parle(d, "sportif", T);
  if (s === 2) {
    // il arrive en trottinant, coude en avant ; CLAC ; bousculé par Lola, il tombe à la renverse DANS la fontaine
    const M = bouge([E(-1e9, -1e9, POS.sport0[0], POS.sport0[1], PI), E(e.cuts.scene[2] - 0.6, e.coude, POS.sport3[0], POS.sport3[1], -PI / 2)], T, 1.5, 4.4);
    let p = M.p;
    let ry = M.ry;
    let pose: Pose = M.v > 0.3 ? M.pose : { ...debout(T, 4.4), y: 0.06 * Math.abs(Math.sin(T * 9)), jg: [-0.3 * Math.max(0, Math.sin(T * 9)), 0.05, 0.5 * Math.max(0, Math.sin(T * 9))], jd: [-0.3 * Math.max(0, -Math.sin(T * 9)), 0.05, 0.5 * Math.max(0, -Math.sin(T * 9))] };
    let face = F("joie", "haut", ouv ? "dents" : "grand_sourire", [0, 0]);
    let rx = 0;
    let cheveux = 0;
    let bandeau = 0;
    let mouille = false;
    if (T >= e.coude - 0.15) {
      // CHECK DU COUDE : coude gauche pointé vers l'inspecteur
      pose = { ...pose, bg: [-1.55, 0.35, -2.5], bd: G.hanche() };
      face = F("plisse", "un_haut", ouv ? "dents" : "smirk", [0, 0]);
    }
    if (T >= c.c3) {
      const k = sursaut(T, c.c3, 20, 0.3);
      pose = { ...debout(T, 4.4), bg: [-1.55 + 0.15 * k, 0.35, -2.5], bd: [-0.6, -0.3, -1.6], y: 0.2 * Math.abs(k), jd: [-0.6 * Math.abs(k), 0.1, 1.0 * Math.abs(k)] };
      face = F("points", "haut", "o", [0.3, 0]);
    }
    if (T >= c.c3 + 1.4) {
      pose = { ...debout(T, 4.4), bg: [-0.6, -0.3, -1.8], bd: [-0.6, -0.3, -1.8] };
      face = F("normal", "inquiet", "tremble", [0.5, 0]);
    }
    if (T >= e.poussee) {
      // il bascule en arrière, bras en moulinet…
      const u = k01(T, e.poussee, e.plouf);
      p = [mel(POS.sport3[0], POS.sportEau[0], u), 0.9 * Math.sin(PI * u) + mel(0, BASSIN.eau - 0.6, u), mel(POS.sport3[1], POS.sportEau[1], u)];
      ry = -PI / 2;
      rx = -1.2 * u;
      pose = { ...debout(T, 4.4), ...auCiel(T, 0.5), jg: [-1.0 * u, 0.1, 0.4], jd: [-0.6 * u, 0.1, 0.2] };
      face = F("rond", "haut", "beant", [0, -0.6]);
    }
    if (T >= e.plouf) {
      // PLOUF : assis dans le bassin, trempé, cheveux dressés, bandeau sur les yeux
      p = [POS.sportEau[0], BASSIN.eau - 0.62, POS.sportEau[1]];
      ry = -PI / 2;
      rx = 0;
      const k = sursaut(T, e.plouf, 10, 0.3);
      pose = { ...assis(T, 0.35, 4.4), bg: [-0.4 + 0.3 * k, 0.6, -0.2], bd: [-0.4 - 0.3 * k, 0.6, -0.2], jg: [-1.5, 0.15, 0.6], jd: [-1.5, 0.15, 0.6] };
      face = F("grand", "inquiet", ouv ? "beant" : "tremble", [0, -0.3]);
      cheveux = 1;
      bandeau = k01(T, e.plouf, e.plouf + 0.2);
      mouille = true;
      if (T >= e.aie - 0.05) pose = { ...pose, bg: [-2.5 + 0.2 * Math.sin(T * 12), 0.4, -1.9], bd: [-2.5 - 0.2 * Math.sin(T * 12), 0.4, -1.9] };
    }
    return { id: "sportif", role: "sportif", p, ry, rx, pose, face, ouv, cheveux, bandeau, mouille, tickets: T >= c.c3 + 1.5 ? 1 : 0 };
  }
  if (s === 5 || s === 7) {
    const p: V3 = s === 5 ? [9.8, 0, 1.4] : [6.4, 0, -8.6];
    const ry = viserA(p, [2, 0, -3]);
    const pose = s === 5 && T >= e.tout6 - 0.2 ? salueLoin(T, 4.4) : s === 7 && T >= e.clacs.c8 ? rit(T, 4.4) : debout(T, 4.4);
    return { id: "sportif", role: "sportif", p, ry, pose, face: s === 7 && T >= e.clacs.c8 ? F("joie", "haut", "grand_sourire") : F("grand", "inquiet", "sourire"), ouv, cheveux: 1, bandeau: 0.35, mouille: true, tickets: 1 };
  }
  return null;
}

export function mamie(d: DonneesE, T: number): Act | null {
  const e = d.e;
  const c = e.clacs;
  const s = sceneA(e, T);
  const ouv = parle(d, "mamie", T);
  if (s === 3) {
    const M = bouge([E(-1e9, -1e9, POS.mamie0[0], POS.mamie0[1], 0.4), E(e.cuts.scene[3] - 0.3, e.gant, POS.mamie4[0], POS.mamie4[1], PI / 2)], T, 0.8, 5.5);
    let pose: Pose = { ...M.pose, bd: [-1.0, -0.2, -0.6], bg: [-1.1, 0.25, -1.3] };
    let face = F("joie", "doux", ouv ? "dents" : "sourire", [0.5, 0]);
    let rouge = 0;
    if (T >= e.gant - 0.1) {
      // le GANT DE CUISINE tendu, le gratin fumant dans l'autre main
      pose = { ...debout(T, 5.5), bd: serre(T, 5), bg: [-1.1, 0.25, -1.3] };
      face = F("joie", "doux", ouv ? "dents" : "sourire", [0.5, 0]);
    }
    if (T >= c.c4) {
      const k = sursaut(T, c.c4, 16, 0.3);
      face = F("rond", "haut", "o", [0.4, 0.3]);
      pose = { ...debout(T, 5.5), bd: [-1.12 + 0.2 * k, -0.32, -0.42], bg: [-1.1, 0.25, -1.3] };
    }
    if (T >= c.c4 + 1.1) {
      pose = { ...debout(T, 5.5), bd: [-0.3, 0.1, -0.9], bg: [-1.1, 0.25, -1.3] };
      face = F("mifermes", "colere", "pince", [0.5, 0]);
    }
    if (T >= e.etvous4 - 0.15) {
      // « Et vous, c'est une tête… » : elle lui tapote le crâne avec le gant
      const k = fen(T, e.tete4 - 0.25, e.bong, e.bong + 0.35, e.bong + 0.6);
      pose = { ...debout(T, 5.5), bd: mixM([-0.6, 0.1, -1.0], [-2.25, -0.25, -0.5], k), bg: [-1.1, 0.25, -1.3] };
      face = F("plisse", "un_haut", ouv ? "dents" : "smirk", [0.5, 0]);
      rouge = 0;
    }
    return { id: "mamie", role: "mamie", p: M.p, ry: M.ry, pose, face, ouv, rouge, droite: "rien", gauche: "gratin", ruban: k01(T, c.c4 + 0.45, c.c4 + 1.75) };
  }
  if (s === 5 || s === 7) {
    const p: V3 = s === 5 ? [-6.2, 0, -10.6] : [-4.4, 0, -8.4];
    const ry = viserA(p, [2, 0, -3]);
    const pose = s === 5 && T >= e.tout6 - 0.2 ? salueLoin(T, 5.5) : s === 7 && T >= e.clacs.c8 ? rit(T, 5.5) : { ...debout(T, 5.5), bg: [-1.1, 0.25, -1.3] as Mb };
    return { id: "mamie", role: "mamie", p, ry, pose, face: s === 7 && T >= e.clacs.c8 ? F("joie", "doux", "grand_sourire") : F("plisse", "un_haut", "smirk"), ouv, ruban: 1, gauche: s === 5 && T >= e.tout6 - 0.2 ? "rien" : "gratin" };
  }
  return null;
}

export function voisin(d: DonneesE, T: number): Act | null {
  const e = d.e;
  const c = e.clacs;
  const s = sceneA(e, T);
  const ouv = parle(d, "voisin", T);
  if (s === 4) {
    // TRÈS loin : il déploie une PINCE EXTENSIBLE jusqu'à la main de l'habitant
    const p: V3 = [POS.voisin5[0], 0, POS.voisin5[1]];
    const ry = viserA(p, [POS.habA5[0], POS.habA5[1]]) + 0.28;
    const L = dist(p, [POS.habA5[0], 0, POS.habA5[1]]) - 1.6;
    let pince = L * k01(T, e.salut + 0.3, e.distance + 0.1) * (1 - k01(T, c.c5a + 1.2, c.c5a + 1.6));
    let pose: Pose = { ...debout(T, 6.1), bd: [-1.45, -0.28, -0.1], bg: [-2.8 + 0.3 * Math.sin(T * 10), 0.4, -0.2] };
    let face = F("joie", "haut", ouv ? "dents" : "grand_sourire", [0, 0]);
    if (T >= c.c5a) face = F("rond", "haut", "o", [0, 0]);
    if (T >= c.c5a + 1.6) pose = { ...debout(T, 6.1), bg: G.hanche(), bd: G.hanche() };
    if (T >= e.arrose + 0.35) face = F("points", "inquiet", "tremble");
    if (pince < 0.05) pince = 0;
    return { id: "voisin", role: "voisin", p, ry, pose, face, ouv, droite: pince > 0 ? "pince" : "rien", pince, ruban: k01(T, e.arrose + 0.3, e.arrose + 1.3) };
  }
  if (s === 5 || s === 7) {
    const p: V3 = s === 5 ? [17.5, 0, -4.5] : [10.6, 0, -9.8];
    const ry = viserA(p, [2, 0, -3]);
    const pose = s === 5 && T >= e.tout6 - 0.2 ? salueLoin(T, 6.1) : s === 7 && T >= e.clacs.c8 ? rit(T, 6.1) : debout(T, 6.1);
    return { id: "voisin", role: "voisin", p, ry, pose, face: s === 7 && T >= e.clacs.c8 ? F("joie", "haut", "grand_sourire") : F("grand", "inquiet", "sourire"), ouv, ruban: 1 };
  }
  return null;
}

/** Le maire saute (S5) : hauteur de ses pieds. */
function sautMaire(e: Ev, T: number): number {
  const c = e.clacs;
  if (T < e.et5) return 0;
  // trois rebonds en arrivant, puis le GRAND saut ; il reste suspendu à l'appareil, puis tombe sur les fesses
  const t0 = e.et5;
  const t1 = e.sautant + 0.15;
  if (T < t1) {
    const n = 3;
    const u = ((T - t0) / (t1 - t0)) * n;
    const f = u - Math.floor(u);
    return 0.55 * 4 * f * (1 - f);
  }
  const apex = c.c5b;
  if (T < apex) return 1.7 * lisse(k01(T, t1, apex));
  if (T < apex + 0.85) return 1.7 + 0.06 * Math.sin((T - apex) * 30);
  const u = T - (apex + 0.85);
  return Math.max(0, 1.7 - 9 * u * u);
}
export function maire(d: DonneesE, T: number): Act | null {
  const e = d.e;
  const c = e.clacs;
  const s = sceneA(e, T);
  const ouv = parle(d, "maire", T);
  const ech = 0.88;
  if (s === 4) {
    const M = bouge([E(-1e9, -1e9, POS.maire0[0], POS.maire0[1], PI), E(e.cuts.scene[4] + 2.0, e.sautant + 0.1, POS.maire5[0], POS.maire5[1], PI / 2 - 0.2)], T, 1.0, 7.7);
    const y = sautMaire(e, T);
    let pose: Pose = { ...M.pose, bg: [-2.6 + 0.3 * Math.sin(T * 9), 0.5, -0.2], bd: [-2.6 - 0.3 * Math.sin(T * 9), 0.5, -0.2] };
    let face = F("joie", "haut", ouv ? "dents" : "grand_sourire", [0.3, 0], { rose: true });
    if (T >= e.sautant) {
      // le grand saut, main tendue
      pose = { ...debout(T, 7.7), bd: [-1.35, -0.3, -0.3], bg: [-2.5, 0.6, -0.3], jg: [-0.5, 0.1, 1.2], jd: [0.2, 0.1, 0.8] };
    }
    if (T >= c.c5b) {
      // suspendu par la main… les jambes qui pédalent
      pose = { ...debout(T, 7.7), bd: [-2.6, -0.2, -0.1], bg: [-1.0 + 0.4 * Math.sin(T * 20), 0.7, -0.2], jg: [-0.6 * Math.sin(T * 18), 0.1, 0.6], jd: [0.6 * Math.sin(T * 18), 0.1, 0.6] };
      face = F("rond", "haut", "o", [0, -0.5]);
    }
    let p = M.p;
    if (T >= c.c5b + 0.85 && y < 0.05) {
      // BOUM : sur les fesses
      pose = { ...assis(T, 0.0, 7.7), y: -0.68, jg: [-1.5, 0.3, 0.2], jd: [-1.5, 0.3, 0.2], bg: [0.2, 0.6, -0.3], bd: [0.2, 0.6, -0.3] };
      face = F("spirale", "plat", "tremble");
    }
    p = [p[0], y, p[2]];
    return { id: "maire", role: "maire", p, ry: M.ry, ech, pose, face, ouv, ruban: k01(T, e.arrose + 0.55, e.arrose + 1.5) };
  }
  if (s === 6) {
    // sur le BALCON : « Brigadière Lola, vous êtes promue commandante ! » — il lance l'insigne
    const p = MAIRE_BALCON;
    let pose: Pose = { ...debout(T, 7.7), bg: G.hanche(), bd: G.hanche() };
    let face = F("normal", "haut", ouv ? "dents" : "sourire", [0, -0.3]);
    if (T >= e.brigadiere - 0.2) {
      pose = { ...debout(T, 7.7), bg: G.hanche(), bd: [-2.2 + 0.2 * Math.sin(T * 8), -0.4, -0.6] };
      face = F("joie", "haut", ouv ? "dents" : "grand_sourire", [0, -0.4], { rose: true });
    }
    if (T >= e.lance - 0.25) {
      const k = k01(T, e.lance - 0.25, e.lance + 0.05);
      pose = { ...debout(T, 7.7), bg: G.hanche(), bd: mixM([-3.0, -0.2, -1.0], [-1.6, -0.2, -0.1], k), torse: 0.15 * k };
    }
    return { id: "maire", role: "maire", p, ry: 0, ech, pose, face, ouv, ruban: 1 };
  }
  if (s === 5 || s === 7) {
    const p: V3 = s === 5 ? [-2.5, 0, -15.2] : [4.2, 0, -8.0];
    const ry = viserA(p, [1, 0, -3]);
    const pose = s === 5 && T >= e.tout6 - 0.2 ? salueLoin(T, 7.7) : s === 7 && T >= e.clacs.c8 ? applaudit(T, 7.7) : debout(T, 7.7);
    return { id: "maire", role: "maire", p, ry, ech, pose, face: F("joie", "haut", "grand_sourire", [0, 0], { rose: true }), ouv, ruban: 1 };
  }
  return null;
}

export function poissonnier(d: DonneesE, T: number): Act | null {
  const e = d.e;
  const c = e.clacs;
  const s = sceneA(e, T);
  if (s === 5) {
    // il arrive, le POISSON tendu (main gauche, côté caméra)… la gifle… CLAC sur le poisson
    const M = bouge([E(-1e9, -1e9, POS.poiss0[0], POS.poiss0[1], -PI / 2), E(e.cuts.scene[5] - 0.2, e.poisson - 0.3, POS.poiss6[0], POS.poiss6[1], -PI / 2)], T, 1.0, 8.8);
    let pose: Pose = { ...M.pose, bg: [-1.2, 0.1, -0.3] };
    let face = F("joie", "haut", "grand_sourire", [0, 0]);
    if (T >= e.gifle - 0.3) {
      // la gifle : grand revers du bras
      const k = k01(T, e.gifle - 0.3, e.gifle + 0.05);
      pose = { ...debout(T, 8.8), bg: mixM([-1.3, 1.3, -0.2], [-1.4, -0.6, -0.1], k), bd: [-0.3, -0.2, -0.6] };
      face = F("joie", "haut", "dents", [0, 0]);
    }
    if (T >= e.gifle + 0.15) {
      pose = { ...debout(T, 8.8), bg: [-1.3, -0.1, -0.15], bd: [-0.3, -0.2, -0.6] };
      face = F("rond", "haut", "o", [0, 0]);
    }
    if (T >= c.c6 + 1.2) {
      pose = { ...debout(T, 8.8), bg: [-0.3, 0.2, -0.3], bd: G.bouche() };
      face = F("grand", "inquiet", "tremble", [0, 0]);
    }
    if (T >= e.plus6) pose = { ...debout(T, 8.8), bg: G.tete(), bd: G.tete() };
    if (T >= e.tout6 - 0.2) pose = salueLoin(T, 8.8);
    return { id: "poissonnier", role: "poissonnier", p: M.p, ry: M.ry, pose, face, ouv: 0, gauche: T < e.tout6 - 0.2 ? "poisson" : "rien" };
  }
  if (s === 7) {
    const p: V3 = [8.6, 0, -6.4];
    return { id: "poissonnier", role: "poissonnier", p, ry: viserA(p, [1, 0, -3]), pose: T >= e.clacs.c8 ? rit(T, 8.8) : { ...debout(T, 8.8), bg: [-1.2, 0.1, -0.3] }, face: F("joie", "haut", "grand_sourire"), ouv: 0, gauche: T >= e.clacs.c8 ? "rien" : "poisson" };
  }
  return null;
}

/** Les deux habitants de S1 (l'habitant A revient en S5). */
export function habitants(d: DonneesE, T: number): Act[] {
  const e = d.e;
  const c = e.clacs;
  const s = sceneA(e, T);
  const out: Act[] = [];
  if (s === 0) {
    const g = (id: string, look: number, pos: [number, number], ry: number, sens: number) => {
      let pose: Pose = { ...debout(T, look), bd: serre(T, look), bg: [-0.1, 0.1, -0.2] };
      let face = F("joie", "haut", "grand_sourire", [0, 0]);
      if (T >= e.personne - 0.1) face = F("grand", "haut", "o", [-0.6 * sens, 0]);
      if (T >= c.c1) {
        const k = sursaut(T, c.c1, 18, 0.3);
        pose = { ...debout(T, look), bd: [-1.12 + 0.18 * k, -0.32, -0.42], bg: [-0.5, 0.4, -1.4], y: 0.12 * Math.abs(k) };
        face = F("points", "haut", "o", [0, 0.3]);
      }
      if (T >= c.c1 + 1.25) {
        pose = { ...debout(T, look), bd: [-0.4, 0.3, -1.7 + 0.3 * Math.sin(T * 18 + look)], bg: [-0.5, 0.4, -1.4] };
        face = F("grand", "inquiet", "tremble", [0, 0]);
      }
      if (T >= e.ici) {
        pose = choc(T, look);
        face = F("mifermes", "inquiet", "tremble", [-0.3 * sens, 0]);
      }
      out.push({ id, role: "fig", look: LOOKS[look], p: [pos[0], 0, pos[1]], ry, pose, face, ouv: 0, tickets: T >= c.c1 + 1.5 ? 1 : 0 });
    };
    g("habA", 0, POS.habA1, PI / 2, 1);
    g("habB", 8, POS.habB1, -PI / 2, -1);
  } else if (s === 4) {
    // l'habitant A : la pince du voisin, puis le maire qui saute
    const p: V3 = [POS.habA5[0], 0, POS.habA5[1]];
    let ry = viserA(p, [POS.voisin5[0], POS.voisin5[1]]) - 0.3;
    let pose: Pose = debout(T, 0);
    let face = F("normal", "haut", "sourire", [0, 0]);
    if (T >= e.distance - 0.3 && T < c.c5a + 1.3) {
      pose = { ...debout(T, 0), bd: serre(T, 0), bg: [-0.1, 0.1, -0.2] };
      face = F("joie", "haut", "grand_sourire", [0, 0]);
    }
    if (T >= c.c5a && T < c.c5a + 1.3) face = F("points", "haut", "o", [0, 0]);
    if (T >= e.sautant - 0.2) {
      ry = viserA(p, [POS.maire5[0], POS.maire5[1]]);
      pose = { ...debout(T, 0), bd: [-1.75, -0.3, -0.2], bg: [-0.1, 0.1, -0.2] };
      face = F("grand", "haut", "o", [0, -0.4]);
    }
    if (T >= c.c5b + 0.9) {
      pose = choc(T, 0);
      face = F("rond", "inquiet", "o", [0, 0]);
    }
    out.push({ id: "habA", role: "fig", look: LOOKS[0], p, ry, pose, face, ouv: 0, tickets: 1, ruban: k01(T, e.arrose + 0.05, e.arrose + 1.0) });
  }
  return out;
}

// ------------------------------------------------------------------ Les figurants (spectateurs, à distance)
type Place = { x: number; z: number };
const FOULE: Place[][] = [
  // S1
  [{ x: -6.5, z: -9.0 }, { x: 7.8, z: -8.2 }, { x: 10.5, z: -5.4 }, { x: -9.5, z: -6.0 }, { x: 4.8, z: -11.6 }],
  // S2
  [{ x: -16.5, z: -12.5 }, { x: -5.2, z: -10.0 }, { x: -19.0, z: -3.2 }, { x: -21.0, z: -7.0 }],
  // S3
  [{ x: 4.5, z: -7.6 }, { x: 15.6, z: 2.6 }, { x: 2.4, z: -5.0 }, { x: 16.8, z: -7.2 }],
  // S4
  [{ x: -10.6, z: -12.6 }, { x: -0.6, z: -10.0 }, { x: -12.5, z: -3.2 }, { x: 1.8, z: -7.8 }],
  // S5
  [{ x: -4.0, z: -8.6 }, { x: 8.0, z: -9.6 }, { x: -6.6, z: -4.2 }, { x: 11.0, z: -2.6 }, { x: 12.6, z: -7.6 }],
  // S6
  [{ x: -2.6, z: -8.6 }, { x: 9.0, z: -10.2 }, { x: -8.0, z: -3.0 }, { x: 13.6, z: -1.0 }, { x: 4.8, z: -12.6 }],
  // S7
  [{ x: -5.4, z: -8.4 }, { x: 5.6, z: -8.0 }, { x: -7.4, z: -4.6 }, { x: 8.2, z: -5.2 }, { x: -2.6, z: -14.6 }, { x: 4.0, z: -14.8 }],
  // S8
  [{ x: -2.4, z: -9.4 }, { x: 2.4, z: -10.6 }, { x: -9.6, z: -5.0 }, { x: 11.4, z: -4.4 }],
];
const CENTRE: Array<[number, number]> = [
  [2.4, -4],
  [-10.6, -5.6],
  [8, -2.4],
  [-4.9, -6.4],
  [4, -2],
  [4.4, -3],
  [0, -3.2],
  [0, -3.6],
];
export function figurants(d: DonneesE, T: number): Act[] {
  const e = d.e;
  const c = e.clacs;
  const s = sceneA(e, T);
  const out: Act[] = [];
  const l = FOULE[s] ?? [];
  const cible = CENTRE[s];
  l.forEach((q, i) => {
    const g = alea(i * 3.1 + s * 7) * 6;
    const look = (i + 2 + s * 3) % LOOKS.length;
    let ry = viserA([q.x, q.z], cible);
    let pose: Pose = debout(T, g);
    let face = F("normal", "doux", "sourire", [0, 0]);
    const tcs = [c.c1, c.c2, c.c3, c.c4, c.c5a, c.c6, -1, c.c8];
    const tc = tcs[s];
    if (tc > 0 && T >= tc && T < tc + 1.6) {
      pose = choc(T, g);
      face = F("rond", "haut", "o", [0, 0]);
    } else if (tc > 0 && T >= tc + 1.6) {
      pose = i % 2 ? rit(T, g) : { ...debout(T, g), bg: G.bouche(), bd: [-0.3, 0.3, -0.4] };
      face = i % 2 ? F("joie", "haut", "grand_sourire", [0, 0], { rose: true }) : F("plisse", "haut", "smirk", [0, 0]);
    }
    if (s === 2 && T >= e.plouf) {
      pose = rit(T, g);
      face = F("joie", "haut", "grand_sourire", [0, 0], { rose: true });
    }
    if (s === 3 && T >= e.cerveau) {
      pose = rit(T, g);
      face = F("joie", "haut", "grand_sourire", [0, 0], { rose: true });
    }
    if (s === 4 && T >= e.arrose) {
      pose = { ...debout(T, g), bg: G.tete(), bd: G.tete() };
      face = F("points", "inquiet", "tremble", [0, 0]);
    }
    if (s === 5 && T >= e.plus6) {
      pose = T >= e.tout6 - 0.2 ? salueLoin(T, g) : { ...debout(T, g), bg: G.tete(), bd: G.tete() };
      face = F("grand", "inquiet", T >= e.tout6 ? "sourire" : "o", [0, 0]);
    }
    if (s === 6) {
      pose = debout(T, g);
      face = F("normal", "haut", "o", [0, 0]);
      if (T >= e.pied7) face = F("rond", "haut", "o", [0, 0]);
      if (T >= e.hein) {
        pose = rit(T, g);
        face = F("joie", "haut", "grand_sourire", [0, 0], { rose: true });
      }
      if (T >= e.brigadiere) {
        ry = viserA([q.x, q.z], [MAIRE_BALCON[0], MAIRE_BALCON[2]]);
        pose = debout(T, g);
        face = F("grand", "haut", "o", [0, -0.5]);
      }
      if (T >= e.pose) {
        pose = applaudit(T, g);
        face = F("joie", "haut", "grand_sourire", [0, 0], { rose: true });
      }
    }
    if (s === 7 && T >= e.etvous8 - 0.3) {
      pose = salueLoin(T, g);
      face = F("joie", "haut", "grand_sourire", [0, 0]);
    }
    out.push({ id: `fig${s}-${i}`, role: "fig", look: LOOKS[look], p: [q.x, 0, q.z], ry, pose, face, ouv: 0, tickets: s >= 4 && i % 2 === 0 ? 1 : 0, ruban: s === 4 && i < 2 ? k01(T, e.arrose + 0.8 + 0.2 * i, e.arrose + 1.6 + 0.2 * i) : s >= 5 && i < 2 ? 1 : 0 });
  });
  return out;
}

const memoA = new Map<string, Act[]>();
export function acteurs(d: DonneesE, T: number): Act[] {
  const cle = `${T.toFixed(4)}|${d.e.cuts.scene[1].toFixed(4)}`;
  const m = memoA.get(cle);
  if (m) return m;
  const l: Array<Act | null> = [inspecteur(d, T), collegue(d, T), boulanger(d, T), sportif(d, T), mamie(d, T), voisin(d, T), maire(d, T), poissonnier(d, T)];
  const r = [...l.filter((a): a is Act => !!a), ...habitants(d, T), ...figurants(d, T)];
  if (memoA.size > 200) memoA.clear();
  memoA.set(cle, r);
  return r;
}
export const acteur = (d: DonneesE, T: number, id: string): Act | null => acteurs(d, T).find((a) => a.id === id) ?? null;

// ------------------------------------------------------------------ L'APPAREIL (le gag récurrent)
export type Ecran = "pret" | "non" | "pied" | "conforme" | "contravention";
export type EtatApp = {
  /** centre du boîtier (monde), cap (lacet) et tangage du boîtier */
  corps: V3;
  ry: number;
  rx: number;
  /** centre de la tête à mâchoires (monde) ; extension 0..1 ; ouverture des mâchoires 0..1 */
  tete: V3;
  ext: number;
  ouv: number;
  ecran: Ecran;
  /** flash rouge (0..1), écran allumé (clignotement), voix (0..3) */
  flash: number;
  allume: number;
  voix: number;
  /** longueur du ticket qui sort de la fente (u) ; « contravention » : le grand ticket de S7 */
  ticket: number;
  grand: boolean;
  secousse: number;
};
type Ctrl = { tc: number; porteur: string; cote: "g" | "d"; cible: (T: number) => V3 | null; ticket: number };
function controles(d: DonneesE): Ctrl[] {
  const e = d.e;
  const c = e.clacs;
  const main = (id: string, cote: "g" | "d") => (T: number) => {
    const a = acteur(d, T, id);
    return a ? mainDe(a, cote) : null;
  };
  const milieu = (a: string, b: string) => (T: number) => {
    const A = acteur(d, T, a);
    const B = acteur(d, T, b);
    return A && B ? mel3(mainDe(A, "d"), mainDe(B, "d"), 0.5) : null;
  };
  return [
    { tc: c.c1, porteur: "inspecteur", cote: "g", cible: milieu("habA", "habB"), ticket: 0.55 },
    { tc: c.c2, porteur: "inspecteur", cote: "g", cible: main("boulanger", "d"), ticket: 1.1 },
    {
      tc: c.c3,
      porteur: "inspecteur",
      cote: "d",
      cible: (T) => {
        const a = acteur(d, T, "sportif");
        return a ? coudeDe(a, "g") : null;
      },
      ticket: 1.9,
    },
    { tc: c.c4, porteur: "inspecteur", cote: "g", cible: main("mamie", "d"), ticket: 0.8 },
    {
      tc: c.c5a,
      porteur: "inspecteur",
      cote: "g",
      cible: (T) => {
        const a = acteur(d, T, "habA");
        return a ? plus(mainDe(a, "d"), [0.25, 0.05, 0.1]) : null;
      },
      ticket: 0.8,
    },
    { tc: c.c5b, porteur: "inspecteur", cote: "g", cible: main("maire", "d"), ticket: 0.8 },
    {
      tc: c.c6,
      porteur: "inspecteur",
      cote: "d",
      cible: (T) => {
        const a = acteur(d, T, "poissonnier");
        return a ? plus(mainDe(a, "g"), [-0.55, 0.0, 0.05]) : null;
      },
      ticket: 0.8,
    },
    {
      tc: e.piedTest,
      porteur: "collegue",
      cote: "g",
      cible: (T) => {
        const a = acteur(d, T, "collegue");
        return a ? plus(piedDe(a, "d"), [0, 0.12, 0]) : null;
      },
      ticket: 0,
    },
    { tc: c.c8, porteur: "collegue", cote: "g", cible: milieu("collegue", "inspecteur"), ticket: 0.8 },
  ];
}
const memoC = new WeakMap<DonneesE, Ctrl[]>();
const ctrls = (d: DonneesE) => {
  let l = memoC.get(d);
  if (!l) {
    l = controles(d);
    memoC.set(d, l);
  }
  return l;
};

export function appareil(d: DonneesE, T: number): EtatApp | null {
  const e = d.e;
  const s = sceneA(e, T);
  const L = ctrls(d);
  // contrôle courant : le dernier commencé dans la scène (0,6 s avant son CLAC)
  let k = -1;
  for (let i = 0; i < L.length; i++) if (T >= L[i].tc - 0.6 && sceneA(e, L[i].tc) === s) k = i;
  const C = k >= 0 ? L[k] : null;
  // porteur : l'inspecteur, puis Lola (S7 à partir de la prise, S8)
  const lola = (s === 6 && T >= e.prise7) || s === 7;
  const porteur = lola ? "collegue" : "inspecteur";
  const cote: "g" | "d" = lola ? "g" : s === 2 || s === 5 ? "d" : "g";
  const a = acteur(d, T, porteur);
  if (!a) return null;
  const corps = plus(mainDe(a, cote), [0, -0.02, 0]);
  // au repos : pointé dans le regard du porteur ; S7 (retourné) : l'écran (+x local) vers l'avant de Lola
  let ry = a.ry;
  let rx = 0.15;
  let cible: V3 | null = null;
  let ext = 0;
  let ouv = 0;
  let sec = 0;
  if (C && C.cible) {
    const tc = C.tc;
    cible = C.cible(Math.min(T, tc + 1.0));
    ext = k01(T, tc - 0.42, tc - 0.08) * (1 - k01(T, tc + 1.0, tc + 1.4));
    ouv = k01(T, tc - 0.42, tc - 0.3) * (1 - k01(T, tc - 0.06, tc)) + 0.6 * fen(T, tc + 1.0, tc + 1.1, tc + 1.3, tc + 1.45);
    sec = T >= tc && T < tc + 1.0 ? 1 - (T - tc) : 0;
  }
  if (cible && ext > 0.001) {
    ry = Math.atan2(cible[0] - corps[0], cible[2] - corps[2]);
    rx = -Math.atan2(cible[1] - corps[1], Math.hypot(cible[0] - corps[0], cible[2] - corps[2]));
  }
  if (s === 6 && T >= e.retourne && !(T >= e.piedTest - 0.6 && T < e.piedTest + 1.4)) {
    ry = a.ry - PI / 2;
    rx = 0;
  }
  if (porteur === "inspecteur" && s === 4 && T >= e.arrose && T < e.arrose + 1.4) ry = a.ry;
  const dir: V3 = [Math.sin(ry) * Math.cos(rx), -Math.sin(rx), Math.cos(ry) * Math.cos(rx)];
  const repos = plus(corps, [dir[0] * 0.62, dir[1] * 0.62, dir[2] * 0.62]);
  const tete = cible && ext > 0.001 ? mel3(repos, cible, ext) : repos;
  // l'appareil PARLE : ses mâchoires claquent avec la voix quand elles ne mordent rien
  const voix = parle(d, "appareil", T);
  if (ext < 0.05 && voix) ouv = Math.max(ouv, voix >= 3 ? 0.75 : voix === 2 ? 0.5 : 0.25);
  // l'écran
  let ecran: Ecran = "pret";
  let flash = 0;
  let allume = 1;
  let ticket = 0;
  let grand = false;
  if (C && T >= C.tc && C.ticket > 0) {
    const u = T - C.tc;
    if (u < 2.6) {
      ecran = "non";
      flash = Math.exp(-u / 0.35);
      allume = u < 1.0 ? clign(T, 5) * 0.75 + 0.25 : 1;
    }
    ticket = C.ticket * k01(T, C.tc + 0.3, C.tc + 1.0) * (1 - k01(T, C.tc + 1.6, C.tc + 1.75));
  }
  if (s === 4 && T >= e.arrose && T < e.statue + 1.2) {
    ecran = "non";
    allume = clign(T, 4) * 0.6 + 0.4;
  }
  if (s === 6) {
    if (T >= e.retourne) ecran = "pied";
    if (T >= e.piedTest && T < e.hein) ecran = "conforme";
    if (T >= e.imprime7) {
      ecran = "contravention";
      allume = T < e.imprime7 + 0.8 ? clign(T, 5) * 0.6 + 0.4 : 1;
      ticket = 1.5 * k01(T, e.imprime7 + 0.2, e.abus) * (1 - k01(T, e.colle7 - 0.25, e.colle7 - 0.1));
      grand = true;
    }
  }
  if (s === 7 && T >= e.clacs.c8 + 2.6) ecran = "non";
  return { corps, ry, rx, tete, ext, ouv, ecran, flash, allume, voix, ticket, grand, secousse: sec };
}

// ------------------------------------------------------------------ Accessoires animés (pur)
/** Le képi de l'inspecteur en vol (S3) : position et rotation ; null s'il est sur la tête. */
export function kepiVol(d: DonneesE, T: number): { p: V3; r: V3 } | null {
  const e = d.e;
  if (sceneA(e, T) !== 2 || T < e.coupInsp || T >= e.coupInsp + 0.85) return null;
  const a = acteur(d, e.coupInsp, "inspecteur");
  const b = acteur(d, e.coupInsp + 0.85, "inspecteur");
  if (!a || !b) return null;
  const h0 = teteDe(a);
  const h1 = teteDe(b);
  const u = (T - e.coupInsp) / 0.85;
  return { p: [mel(h0[0], h1[0], u) - 1.2 * Math.sin(PI * u), mel(h0[1], h1[1], u) + 0.75 + 2.6 * Math.sin(PI * u), mel(h0[2], h1[2], u)], r: [u * 9, u * 4, u * 7] };
}
/** Gerbe d'eau du plouf (S3) : gouttes [position, taille]. */
export function gerbe(d: DonneesE, T: number): Array<{ p: V3; s: number }> {
  const e = d.e;
  if (sceneA(e, T) !== 2 || T < e.plouf) return [];
  const u = T - e.plouf;
  if (u > 1.4) return [];
  const out: Array<{ p: V3; s: number }> = [];
  for (let i = 0; i < 46; i++) {
    const a = alea(i * 2.3) * 2 * PI;
    const v = 1.2 + 2.6 * alea(i * 4.1);
    const vy = 3.5 + 4 * alea(i * 7.7);
    const y = BASSIN.eau + vy * u - 6 * u * u;
    if (y < BASSIN.eau - 0.05) continue;
    out.push({ p: [POS.sportEau[0] + Math.sin(a) * v * u * 0.8, y, POS.sportEau[1] + Math.cos(a) * v * u * 0.8], s: 0.16 + 0.12 * alea(i) });
  }
  return out;
}
/** Les pigeons : [position, cap, battement (0 = posé)]. Ils s'envolent au cri (S6) et ne reviennent qu'en S8, sur la statue. */
export function pigeons(d: DonneesE, T: number): Array<{ p: V3; ry: number; vol: number }> {
  const e = d.e;
  const s = sceneA(e, T);
  const out: Array<{ p: V3; ry: number; vol: number }> = [];
  if (s === 6) return out;
  const N = 9;
  for (let i = 0; i < N; i++) {
    const a = alea(i * 5.3) * 2 * PI;
    const r = 2.2 + 2.0 * alea(i * 3.7);
    let p: V3 = [STATUE[0] + Math.sin(a) * r + 1.5, 0, STATUE[2] + 4.2 + Math.cos(a) * r * 0.7];
    let ry = alea(i * 9.1) * 2 * PI + 0.4 * Math.sin(T * 0.7 + i);
    let vol = 0;
    if (s === 7) {
      // en S8, alignés sur la tête et les bras de la statue
      const k = i % 5;
      p = [STATUE[0] - 0.9 + k * 0.45, SOCLE.h + 3.75 * SOCLE.ech * 0.95 + (k === 2 ? 0.05 : -0.55), STATUE[2] + (k === 2 ? 0 : 0.1)];
      if (i >= 5) continue;
      ry = 0.2 * (k - 2);
    }
    // S1 : ils sautent au premier CLAC
    if (s === 0 && T >= e.clacs.c1) p = [p[0], 0.35 * Math.max(0, Math.sin(Math.min(PI, (T - e.clacs.c1) * 5))), p[2]];
    if (s === 5 && T >= e.envol) {
      const u = T - e.envol - alea(i) * 0.25;
      if (u > 0) {
        const dir = alea(i * 2.7) * 2 * PI;
        p = [p[0] + Math.sin(dir) * 3 * u, p[1] + 4.2 * u + 1.5 * u * u, p[2] + Math.cos(dir) * 3 * u - 2 * u];
        ry = dir;
        vol = 1;
      }
      if (u > 3) continue;
    }
    out.push({ p, ry, vol });
  }
  return out;
}
/** Le chien : position, cap, ticket au collier (S5 « Les chiens aussi ! »). */
export function chien(d: DonneesE, T: number): { p: V3; ry: number; ticket: boolean; assis: number } | null {
  const e = d.e;
  const s = sceneA(e, T);
  if (s === 1 || s === 3 || s === 6) return null;
  const P: Record<number, V3> = { 0: [8.4, 0, -1.0], 2: [4.6, 0, 1.0], 4: [6.6, 0, 0.4], 5: [6.4, 0, 0.8], 7: [2.6, 0, -1.2] };
  const p = P[s] ?? [6, 0, 0];
  const ticket = (s === 4 && T >= e.chiens + 0.1) || s >= 5;
  return { p, ry: viserA(p, [0, 0, -3]) + 0.3 * Math.sin(T * 0.9), ticket, assis: ticket ? 1 : 0 };
}
/** Ruban et ticket géant de la statue (S5 « La statue aussi ! ») : progression 0..1. */
export function statueVerbalisee(d: DonneesE, T: number): number {
  const e = d.e;
  const s = sceneA(e, T);
  if (s < 4) return 0;
  if (s > 4) return 1;
  return k01(T, e.statue + 0.05, e.statue + 0.9);
}
/** Les rubans en vol pendant « Verbalisés ! » (S5) : de l'appareil vers chaque cible ; segments [a, b]. */
export function rubansVol(d: DonneesE, T: number): Array<{ a: V3; b: V3; k: number }> {
  const e = d.e;
  if (sceneA(e, T) !== 4 || T < e.arrose) return [];
  const app = appareil(d, T);
  if (!app) return [];
  const out: Array<{ a: V3; b: V3; k: number }> = [];
  const cibles: Array<[string | null, V3 | null, number]> = [
    ["habA", null, e.arrose + 0.05],
    ["voisin", null, e.arrose + 0.3],
    ["maire", null, e.arrose + 0.55],
    [null, [STATUE[0], SOCLE.h + 2.6, STATUE[2]], e.statue + 0.05],
  ];
  for (const [id, p, t0] of cibles) {
    const u = (T - t0) / 0.45;
    if (u < 0 || u > 1.3) continue;
    const a = id ? acteur(d, T, id) : null;
    const b: V3 = p ?? (a ? plus(a.p, [0, 1.4, 0]) : app.corps);
    out.push({ a: app.corps, b, k: Math.min(1, u) * (1 - k01(u, 1.0, 1.3)) });
  }
  return out;
}
/** L'insigne lancé par le maire (S7) : en vol (position) ; null avant/après. */
export function insigneVol(d: DonneesE, T: number): V3 | null {
  const e = d.e;
  if (sceneA(e, T) !== 6 || T < e.lance || T >= e.pose) return null;
  const a = acteur(d, e.lance, "maire");
  const b = acteur(d, e.pose, "collegue");
  if (!a || !b) return null;
  const A = mainDe(a, "d");
  const B = pt(squeletteA(b).torse, [0.2, 0.7, 0.3]);
  const u = (T - e.lance) / (e.pose - e.lance);
  return [mel(A[0], B[0], u), mel(A[1], B[1], u) + 3 * Math.sin(PI * u), mel(A[2], B[2], u)];
}
/** Le gyrophare de la guérite : angle (rad). */
export const gyro = (T: number) => T * 7.5;
/** Fumée du gratin (S4) : bouffées [position, rayon, opacité]. */
export function fumeeGratin(d: DonneesE, T: number): Array<{ p: V3; r: number; o: number }> {
  const a = acteur(d, T, "mamie");
  if (!a || a.gauche !== "gratin") return [];
  const m = mainDe(a, "g");
  const out: Array<{ p: V3; r: number; o: number }> = [];
  for (let i = 0; i < 5; i++) {
    const u = (T * 0.8 + i / 5) % 1;
    out.push({ p: [m[0] + 0.15 * Math.sin(T * 2 + i), m[1] + 0.35 + 1.1 * u, m[2] + 0.1 * Math.cos(T * 2 + i)], r: 0.18 + 0.3 * u, o: 0.45 * (1 - u) * Math.min(1, u * 5) });
  }
  return out;
}
/** Flash rouge de l'appareil : 0..1 (pour l'éclairage et l'effet de plan). */
export function flashRouge(d: DonneesE, T: number): number {
  const a = appareil(d, T);
  return a ? a.flash : 0;
}
/** Instants de tous les CLAC (image et son), dans l'ordre. */
export const instantsClac = (e: Ev) => [e.clacs.c1, e.clacs.c2, e.clacs.c3, e.clacs.c4, e.clacs.c5a, e.clacs.c5b, e.clacs.c6, e.clacs.c8];
void MAMIE;
void BOUL;
void POISS;
void SOCLE;

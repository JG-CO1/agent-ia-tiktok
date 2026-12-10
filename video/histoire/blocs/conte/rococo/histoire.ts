/**
 * « Rococo » (humour) — événements calés sur les MOTS du minutage (scène du récit 0-based : la scène 3 est `mot(2, k)`), acteurs, chorégraphie, véhicules, bulles de chat, textes à l'écran.
 * Une seule ville continue (repère : x à droite, z vers la caméra ; lacet 0 = regarde vers +z, la caméra ; π/2 = vers +x ; π = tourne le dos). Tout est une fonction du temps T :
 * chaque acteur suit des clés {t, x, z, …} (jusqu'à la clé suivante il garde sa position ou s'y rend), puis, pour les danseurs, une chorégraphie commune calée sur les mots de « Deux pas à droite… » s'y ajoute.
 * Ce fichier ne touche JAMAIS le DOM (il est aussi chargé par node pour la bande son) et n'importe pas la mise en scène.
 * Les 4 fenêtres sans aucun son (FEN) sont réservées à la musique officielle que le propriétaire collera à la main.
 */
import type { V3 } from "../../geo";
import type { Minutage } from "../../decoupage";
import type { DonneesConte } from "../lib";

type Mot = (s: number, k: number) => number;
export const PI = Math.PI;
const AVANCE = 0.06;
/** Instant d'un plan qui démarre sur le mot (instant du mot - avance). */
export const coupe = (t: number) => t - AVANCE - 0.004;
const lisse = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const entre = (t: number, a: number, b: number) => (b <= a ? (t >= b ? 1 : 0) : Math.min(1, Math.max(0, (t - a) / (b - a))));

/** Les 4 fenêtres musicales (secondes de la vidéo) : AUCUN son. */
export const FEN: Array<[number, number]> = [[12, 14], [32, 34], [51, 53], [77, 79]];
/** Centre de la scène de danse (devant la supérette). */
export const SCENE: [number, number] = [-27, 11];

// ------------------------------------------------------------------ Événements
export function evenements(mot: Mot): Record<string, number> {
  const e: Record<string, number> = {
    s0: mot(0, 0), s1: mot(1, 0), s2: mot(2, 0), s3: mot(3, 0), s4: mot(4, 0), s5: mot(5, 0),
    // scène 1 : la démarche, l'arrêt net
    lui: mot(0, 9), pourquoi: mot(0, 11), marches: mot(0, 13), pt: mot(0, 16), je: mot(0, 17), humeur: mot(0, 22), rococo: mot(0, 23),
    // scène 2 : le silence gênant, la pose de superstar, le Lidl
    silence: mot(1, 0), genant: mot(1, 1), mais: mot(1, 2), lidl: mot(1, 8), un: mot(1, 9), danse1: mot(1, 13), triste: mot(1, 15), il: mot(1, 16), groupe: mot(1, 20),
    // scène 3 : le recrutement et la leçon de danse
    toi1: mot(2, 0), livreurW: mot(2, 2), policierW: mot(2, 5), busW: mot(2, 11), pause: mot(2, 15), plus: mot(2, 16), maintenant: mot(2, 17), mais2: mot(2, 18), colisW: mot(2, 21), garde: mot(2, 23),
    deux: mot(2, 24), pas: mot(2, 25), droite: mot(2, 27), deux2: mot(2, 28), gauche: mot(2, 30), bras: mot(2, 32), demi: mot(2, 33), pose: mot(2, 34),
    livreur2: mot(2, 36), concept: mot(2, 40), colis2: mot(2, 42), aussi: mot(2, 43),
    // scène 4 : la ville suit, le boys band
    entiere: mot(3, 2), suit: mot(3, 3), devant: mot(3, 4), mairieW: mot(3, 6), passage: mot(3, 8), pieton: mot(3, 9), livreur3: mot(3, 11), rate: mot(3, 12), livraison: mot(3, 14), pose3: mot(3, 17),
    voila: mot(3, 18), boys: mot(3, 20), band: mot(3, 21), ne: mot(3, 23), personne: mot(3, 24), demande: mot(3, 27), et4: mot(3, 28), la4: mot(3, 29), gyro: mot(3, 31),
    // scène 5 : l'arrestation
    stop: mot(4, 0), vous: mot(4, 2), arretes: mot(4, 5), choreo: mot(4, 9), monsieur: mot(4, 11), refrain: mot(4, 18), non: mot(4, 20), le5: mot(4, 21), verifie: mot(4, 23), personne5: mot(4, 25), regarde: mot(4, 28),
    // scène 6 : le policier danse
    bon: mot(5, 0), mais5: mot(5, 1), moi: mot(5, 2), prends: mot(5, 4), centre: mot(5, 6), il6: mot(5, 7), danse: mot(5, 8), mieux: mot(5, 9), tout: mot(5, 11), monde: mot(5, 13),
    la6: mot(5, 14), police: mot(5, 15), officiel: mot(5, 17), humeur6: mot(5, 18), rococo6: mot(5, 19), jaurais: mot(5, 20), moi24: mot(5, 24),
  };
  // ---- instants calculés
  e.arret = e.pt + 0.15; // le héros s'arrête net
  e.superstar = FEN[0][0] - 0.25; // il se redresse, la pose arrive dans la fenêtre 1
  e.busPart = e.busW + 0.85; // le mec du bus quitte l'abri
  e.busArrive = FEN[1][0] - 3.4; // l'autobus arrive à l'abri (trop tard)
  e.amiPart = e.maintenant + 0.2; // l'ami s'écarte
  e.form0 = e.garde + 0.8; // les recrues rejoignent la formation
  e.dansDepuis = e.pas - 0.5; // à partir de là, tout le monde suit la chorégraphie
  e.tasse = e.pose; // le policier en pause jette son gobelet
  e.cafe = e.policierW + 0.35; // gorgée de café
  e.colisSaute = e.colis2; // le colis fait son petit numéro
  e.porte = e.livreur3 + 2.4; // l'habitant sort de chez lui (claque la porte)
  e.colisTombe = e.pose3 + 0.06; // le livreur pose son colis
  e.voiturePolice = 56.95; // la voiture de police entre dans le champ
  e.freine = e.gyro + 0.0;
  e.arrivee = e.gyro + 0.95; // la voiture s'immobilise
  e.portiere = e.arrivee + 0.08;
  e.lunettes = e.bon + 0.0;
  e.dechire = e.mais5 + 0.0;
  e.centreOk = e.il6 + 0.05; // le policier est au centre
  e.moon0 = e.danse - 0.02; // moonwalk
  e.saut1 = e.mieux - 0.02;
  e.saut2 = e.tout - 0.05;
  e.split = e.monde - 0.18;
  e.leve = FEN[3][0] - 0.2; // il se relève dans la pose spectaculaire
  e.pose4 = FEN[3][0]; // pose spectaculaire (fenêtre 4)
  return new Proxy(e, {
    get(t, k) {
      if (typeof k === "string" && !(k in t)) throw new Error(`événement inconnu : ev.${k}`);
      return (t as Record<string | symbol, number>)[k as string];
    },
  });
}

// ------------------------------------------------------------------ Chorégraphie commune (instants absolus)
export type Mv = "groove" | "r" | "l" | "bras" | "tour" | "pose" | "prep";
export type Ch = { mv: Mv; u: number; dx: number; ry: number };
type Cyc = { s0: number; pose: number; k: number };
/** Cycles : l'échelle `k` comprime le gabarit (R1 0,3-0,6, R2 0,65-0,95, L1 1,4-1,7, L2 1,75-2,05, bras 2,55-3,45, demi-tour 3,5-pose, pose à `pose`). */
export function cycles(ev: Record<string, number>): Cyc[] {
  return [
    { s0: ev.pas - 0.3, pose: ev.pose, k: 1 },
    { s0: 40.2, pose: 44.4, k: 1 },
    { s0: 46.8, pose: 51.0, k: 1 },
    { s0: 54.6, pose: 58.8, k: 1 },
    { s0: 74.1, pose: 74.1 + 4.2 * 0.8, k: 0.8 },
    { s0: 79.3, pose: 83.5, k: 1 },
  ];
}
const PAS = 1.25;
const ease = (u: number) => lisse(u);
function dxTau(tau: number): number {
  if (tau < 0.3) return 0;
  if (tau < 0.6) return PAS * ease((tau - 0.3) / 0.3);
  if (tau < 0.65) return PAS;
  if (tau < 0.95) return PAS + PAS * ease((tau - 0.65) / 0.3);
  if (tau < 1.4) return 2 * PAS;
  if (tau < 1.7) return 2 * PAS - PAS * ease((tau - 1.4) / 0.3);
  if (tau < 1.75) return PAS;
  if (tau < 2.05) return PAS - PAS * ease((tau - 1.75) / 0.3);
  return 0;
}
/** Chorégraphie à l'instant T pour un danseur en retard de `lag` s (le retard ne compte que dans la leçon, premier cycle). */
export function choreo(cy: Cyc[], T: number, lag = 0): Ch {
  const t = T < cy[1].s0 - 0.6 ? T - lag : T;
  let i = 0;
  while (i + 1 < cy.length && t >= cy[i + 1].s0 - 0.55) i++;
  const c = cy[i];
  const tau = (t - c.s0) / c.k;
  const P = (c.pose - c.s0) / c.k;
  if (i > 0 && t < c.s0 - 0.1) {
    const k = lisse((t - (c.s0 - 0.55)) / 0.45);
    return { mv: "prep", u: k, dx: 0, ry: PI * k };
  }
  if (tau < 0.3) return { mv: "groove", u: 0, dx: 0, ry: PI };
  if (tau < 0.6) return { mv: "r", u: (tau - 0.3) / 0.3, dx: dxTau(tau), ry: PI };
  if (tau < 0.65) return { mv: "groove", u: 0, dx: dxTau(tau), ry: PI };
  if (tau < 0.95) return { mv: "r", u: (tau - 0.65) / 0.3, dx: dxTau(tau), ry: PI };
  if (tau < 1.4) return { mv: "groove", u: 0, dx: dxTau(tau), ry: PI };
  if (tau < 1.7) return { mv: "l", u: (tau - 1.4) / 0.3, dx: dxTau(tau), ry: PI };
  if (tau < 1.75) return { mv: "groove", u: 0, dx: dxTau(tau), ry: PI };
  if (tau < 2.05) return { mv: "l", u: (tau - 1.75) / 0.3, dx: dxTau(tau), ry: PI };
  if (tau < 2.55) return { mv: "groove", u: 0, dx: 0, ry: PI };
  if (tau < 3.45) return { mv: "bras", u: (tau - 2.55) / 0.9, dx: 0, ry: PI };
  if (tau < 3.5) return { mv: "groove", u: 0, dx: 0, ry: PI };
  if (tau < P - 0.05) {
    const u = (tau - 3.5) / (P - 0.05 - 3.5);
    return { mv: "tour", u, dx: 0, ry: PI + PI * lisse(u) };
  }
  return { mv: "pose", u: Math.min(1, (tau - (P - 0.05)) / 0.3), dx: 0, ry: 2 * PI };
}

// ------------------------------------------------------------------ Acteurs
export type Al = "stop" | "walk" | "run";
export type Cle = { t: number; x: number; z: number; y?: number; ry?: number; al?: Al; abs?: boolean; pop?: boolean };
export type Qui = "heros" | "ami" | "policier" | "polp" | "livreur" | "bus" | "caiss" | "hab" | "pas";
export type Danse = { kind: "cycle"; depuis: number; lag: number; cy: Cyc[] } | { kind: "libre"; depuis: number; stop: number; reprise: number };
export type Def = { id: string; perso: Qui; cles: Cle[]; idx?: number; danse?: Danse };
export type Etat = { p: V3; ry: number; al: Al; phase: number; v: number; pop: number; cle: Cle; ch?: Ch; libre?: boolean; fige?: boolean };

const C = (t: number, x: number, z: number, o: Partial<Cle> = {}): Cle => ({ t, x, z, ...o });
const ABS = (t: number): Cle => ({ t, x: 0, z: 0, abs: true });
/** Marche de (x0, z0) à (x1, z1) entre t0 et t1, puis arrêt (lacet `ry` à l'arrivée). */
const va = (t0: number, x0: number, z0: number, t1: number, x1: number, z1: number, ry?: number, al: Al = "walk", pop = false): Cle[] => [C(t0, x0, z0, { al, pop }), C(t1, x1, z1, { al: "stop", ry })];

/** Foule qui rejoint le groupe : place d'arrivée, départ (apparition en `pop`), instant d'arrivée (pendant une pose tenue). */
type Joint = { id: string; idx: number; slot: [number, number]; de: [number, number]; arrive: number };
const FOULE: Joint[] = [
  { id: "f1", idx: 11, slot: [-33.6, 8.9], de: [-45.5, 8.4], arrive: 44.5 },
  { id: "f2", idx: 12, slot: [-20.3, 8.9], de: [-9.5, 8.4], arrive: 44.7 },
  { id: "f3", idx: 13, slot: [-30.4, 6.2], de: [-42.5, 6.0], arrive: 45.0 },
  { id: "f4", idx: 14, slot: [-24.0, 6.2], de: [-13.0, 6.0], arrive: 45.2 },
  { id: "f7", idx: 15, slot: [-27.0, 5.9], de: [-39.0, 7.4], arrive: 45.45 },
  { id: "f5", idx: 16, slot: [-37.0, 11.0], de: [-49.0, 11.4], arrive: 45.7 },
  { id: "f6", idx: 17, slot: [-17.0, 11.0], de: [-5.5, 11.4], arrive: 45.95 },
];

export function acteurs(mot: Mot): Def[] {
  const ev = evenements(mot);
  const cy = cycles(ev);
  const D: Def[] = [];
  const add = (id: string, perso: Qui, cles: Cle[], idx?: number, danse?: Danse) => D.push({ id, perso, idx, danse, cles: [...cles].sort((a, b) => a.t - b.t) });
  const cyc = (depuis: number, lag = 0): Danse => ({ kind: "cycle", depuis, lag, cy });
  const libre = (depuis: number): Danse => ({ kind: "libre", depuis, stop: ev.stop, reprise: ev.il6 + 0.2 });
  const HOME = { heros: [-27, 11.2] as [number, number], livreur: [-23.4, 11.0] as [number, number], bus: [-30.6, 11.0] as [number, number], polp: [-27, 8.6] as [number, number] };
  /** Clé d'arrivée d'un danseur qui rejoint pendant la chorégraphie : position et lacet décalés de la chorégraphie à cet instant (aucun saut). */
  const rejoint = (slot: [number, number], t: number, lag = 0): Cle => {
    const ch = choreo(cy, t, lag);
    return C(t, slot[0] + ch.dx, slot[1], { al: "stop", ry: ch.ry });
  };

  // ----------------------------------------------------------------- le héros
  {
    const k: Cle[] = [C(0, -46.5, 11.4, { al: "walk", ry: PI / 2 }), C(3.0, -38.2, 11.4, { al: "walk" }), C(ev.arret, -28.5, 11.3, { al: "stop", ry: 0 })];
    k.push(C(21.0, -28.5, 11.3, { ry: 0 }));
    k.push(C(ev.toi1 - 0.2, -28.5, 11.3, { ry: 0 }));
    k.push(C(ev.livreurW - 0.15, -28.5, 11.3, { ry: PI / 2 }));
    k.push(C(ev.policierW - 0.15, -28.5, 11.3, { ry: 2.32 }));
    k.push(C(ev.busW - 0.2, -28.5, 11.3, { ry: -1.5 }));
    k.push(C(ev.pause + 0.1, -28.5, 11.3, { ry: 2.32 }));
    k.push(C(ev.mais2 - 0.1, -28.5, 11.3, { ry: PI / 2 }));
    k.push(...va(ev.form0 + 0.5, -28.5, 11.3, ev.form0 + 1.4, HOME.heros[0], HOME.heros[1], PI));
    add("heros", "heros", k, undefined, cyc(ev.dansDepuis));
  }
  // ----------------------------------------------------------------- l'ami (le seul qui ne danse jamais)
  {
    const k: Cle[] = [C(0, -49.5, 12.2, { al: "walk", ry: PI / 2 }), C(3.0, -42.2, 12.2, { al: "walk" }), C(ev.arret + 0.35, -32.0, 11.9, { al: "stop", ry: 0.35 })];
    k.push(C(ev.superstar + 0.2, -32.0, 11.9, { ry: 0.15 }));
    k.push(C(ev.mais - 0.1, -32.0, 11.9, { ry: 0.15 }));
    k.push(...va(ev.amiPart, -32.0, 11.9, ev.amiPart + 2.4, -40.0, 12.9, 0.1));
    k.push(C(ev.pose + 3.0, -40.0, 12.9, { ry: 0.1 }));
    // la fin : il se rapproche (seul immobile), au premier plan de la dernière image
    k.push(...va(ev.la6 - 0.9, -40.0, 12.9, ev.la6 + 0.4, -32.4, 13.2, 0.1));
    add("ami", "ami", k);
  }
  // ----------------------------------------------------------------- le livreur (colis)
  {
    const k: Cle[] = [ABS(0), C(14.2, -1.0, 11.6, { al: "walk", ry: -PI / 2, pop: true }), C(ev.livreurW + 0.05, -18.5, 11.6, { al: "stop", ry: -PI / 2 })];
    k.push(C(ev.colisW - 0.2, -18.5, 11.6, { ry: -PI / 2 }));
    k.push(C(ev.garde + 0.2, -18.5, 11.6, { ry: -PI / 2 }));
    k.push(...va(ev.form0 + 0.2, -18.5, 11.6, ev.form0 + 1.7, HOME.livreur[0], HOME.livreur[1], PI));
    add("livreur", "livreur", k, undefined, cyc(ev.dansDepuis, 0.12));
  }
  // ----------------------------------------------------------------- le mec du bus
  {
    const k: Cle[] = [C(0, -49.2, 9.7, { al: "stop", ry: 0 })];
    k.push(C(ev.busW - 0.15, -49.2, 9.7, { ry: 0 }));
    k.push(C(ev.busW + 0.3, -49.2, 9.7, { ry: 0.5 }));
    k.push(...va(ev.busPart, -49.2, 9.7, ev.form0 + 1.6, HOME.bus[0], HOME.bus[1], PI));
    add("bus", "bus", k, undefined, cyc(ev.dansDepuis, 0.16));
  }
  // ----------------------------------------------------------------- le policier en pause (café)
  {
    const k: Cle[] = [C(0, -21.8, 5.0, { al: "stop", ry: 0 })];
    k.push(C(ev.pause + 0.9, -21.8, 5.0, { ry: 0 }));
    k.push(...va(ev.plus + 0.55, -21.8, 5.0, ev.form0 + 1.2, HOME.polp[0], HOME.polp[1], PI));
    add("polp", "polp", k, undefined, cyc(ev.dansDepuis, 0.2));
  }
  // ----------------------------------------------------------------- la foule qui suit
  FOULE.forEach((f) => {
    const t0 = f.arrive - 3.0;
    const k: Cle[] = [ABS(0), ...va(t0, f.de[0], f.de[1], f.arrive, f.slot[0], f.slot[1], undefined, "walk", true)];
    k[k.length - 1] = rejoint(f.slot, f.arrive);
    add(f.id, "pas", k, f.idx, cyc(f.arrive));
  });
  // ----------------------------------------------------------------- l'habitant qui sort de chez lui et rejoint le groupe
  {
    const t0 = ev.porte;
    const arrive = 53.6;
    const k: Cle[] = [ABS(0), C(t0, -9.0, 5.4, { al: "walk", pop: true }), C(t0 + 0.8, -9.0, 9.0, { al: "walk" }), C(arrive, -16.4, 8.9, { al: "stop" })];
    k[k.length - 1] = rejoint([-16.4, 8.9], arrive);
    add("hab", "hab", k, 18, cyc(arrive));
  }
  // ----------------------------------------------------------------- les danseurs de la mairie et du passage piéton (danse libre), le caissier
  add("dMairie", "pas", [ABS(0), C(ev.devant - 0.2, 14.0, -1.75, { y: 1.6, al: "stop", ry: 0, pop: true })], 19, libre(ev.devant - 0.1));
  add("dPassage", "pas", [ABS(0), C(ev.passage - 0.3, -6.0, 22.0, { al: "stop", ry: 0, pop: true }), ABS(ev.livreur3 + 1.9)], 20, libre(ev.passage - 0.2));
  add("caiss", "caiss", [ABS(0), C(ev.livreur3 - 0.1, -31.8, 5.2, { al: "stop", ry: 0, pop: true })], 21);
  // ----------------------------------------------------------------- les passants du début (la ville normale)
  add("p1", "pas", [ABS(0), ...va(0, -12.0, 7.6, 17.0, -55.0, 7.6, -PI / 2), ABS(17.2)], 1);
  add("p2", "pas", [ABS(0), ...va(0, -58.0, 6.4, 20.5, -10.0, 6.4, PI / 2), ABS(20.7)], 2);
  add("p3", "pas", [ABS(0), ...va(0, -6.0, 13.9, 9.4, -6.0, 31.0, 0), ABS(9.6)], 3);
  add("p4", "pas", [ABS(0), ...va(0, 8.0, 12.6, 6.0, -14.0, 12.6, -PI / 2), ABS(6.2)], 4);
  // ----------------------------------------------------------------- le policier (arrive en voiture), il fait demi-tour pour vérifier, enlève ses lunettes, prend le centre
  {
    const t0 = ev.portiere;
    const k: Cle[] = [ABS(0)];
    k.push(C(t0, -10.6, 15.9, { al: "run", pop: true }));
    k.push(C(t0 + 0.4, -10.6, 13.9, { al: "run" }));
    k.push(C(t0 + 3.0, -23.5, 13.8, { al: "stop", ry: -2.0 }));
    k.push(C(ev.le5 - 0.1, -23.5, 13.8, { ry: -2.0 }));
    k.push(C(ev.le5 + 0.35, -23.5, 13.8, { ry: 0 }));
    k.push(C(ev.centre - 0.02, -23.5, 13.8, { ry: 0 }));
    k.push(...va(ev.centre, -23.5, 13.8, ev.il6 + 0.08, -27.0, 12.6, 0));
    k.push(C(ev.moon0, -27.0, 12.6, { al: "stop", ry: 0 }));
    add("policier", "policier", k);
  }
  return D;
}

// ------------------------------------------------------------------ Évaluation
const MARCHE: Record<Al, number> = { stop: 0, walk: 2.86, run: 2.86 * 0.78 };
const cache = new WeakMap<Def, number[]>();
const long = (a: Cle, b: Cle): number => Math.hypot(b.x - a.x, b.z - a.z);
const bouge = (a: Cle, b: Cle | undefined) => !!b && !a.abs && !b.abs && (a.al ?? "stop") !== "stop" && long(a, b) > 0.05;
function cumul(d: Def): number[] {
  let c = cache.get(d);
  if (!c) {
    c = [0];
    for (let i = 0; i < d.cles.length - 1; i++) {
      const a = d.cles[i];
      const b = d.cles[i + 1];
      c.push(c[i] + (bouge(a, b) ? long(a, b) * MARCHE[a.al ?? "stop"] : 0));
    }
    cache.set(d, c);
  }
  return c;
}
const diff = (a: number, b: number) => {
  let d = b - a;
  while (d > PI) d -= 2 * PI;
  while (d < -PI) d += 2 * PI;
  return d;
};
/** Cap de l'acteur sur la clé j : cap du déplacement qui part de j, sinon lacet de la clé, sinon cap du dernier déplacement. */
function cap(d: Def, j: number): number {
  for (let k = j; k >= 0; k--) {
    const a = d.cles[k];
    const b = d.cles[k + 1];
    if (bouge(a, b)) return Math.atan2(b!.x - a.x, b!.z - a.z);
    if (a.ry !== undefined) return a.ry;
  }
  return 0;
}

/** Position, cap, allure et phase de marche de l'acteur à l'instant T (null s'il est absent). */
export function etat(d: Def, T: number): Etat | null {
  const k = d.cles;
  if (!k.length || T < k[0].t) return null;
  let i = k.length - 1;
  for (let j = 0; j < k.length - 1; j++) {
    if (T >= k[j].t && T < k[j + 1].t) {
      i = j;
      break;
    }
  }
  const a = k[i];
  if (a.abs) return null;
  const b = k[i + 1];
  const cum = cumul(d);
  const pop = a.pop ? T - a.t : 99;
  let e: Etat;
  if (bouge(a, b)) {
    const u = Math.min(1, Math.max(0, (T - a.t) / (b!.t - a.t)));
    const al = a.al ?? "walk";
    const x = a.x + (b!.x - a.x) * u;
    const z = a.z + (b!.z - a.z) * u;
    let ry = Math.atan2(b!.x - a.x, b!.z - a.z);
    const reste = b!.t - T;
    const cible = b!.abs ? ry : cap(d, i + 1);
    if (reste < 0.3 && !b!.abs) ry += diff(ry, cible) * lisse(1 - reste / 0.3);
    const L = long(a, b!);
    const phase = cum[i] + L * u * MARCHE[al];
    const y = (a.y ?? 0) + ((b!.y ?? 0) - (a.y ?? 0)) * u;
    e = { p: [x, y, z], ry, al, phase, v: L / (b!.t - a.t), pop, cle: a };
  } else {
    let ry = a.ry ?? cap(d, i);
    if (b && !b.abs) {
      const dur = Math.min(0.35, b.t - a.t);
      const cible = cap(d, i + 1);
      const uu = (T - (b.t - dur)) / dur;
      if (uu > 0 && Math.abs(diff(ry, cible)) > 0.001) ry += diff(ry, cible) * lisse(uu);
    }
    e = { p: [a.x, a.y ?? 0, a.z], ry, al: "stop", phase: cum[i], v: 0, pop, cle: a };
  }
  // ---- chorégraphie par-dessus
  const dz = d.danse;
  if (dz && T >= dz.depuis) {
    if (dz.kind === "cycle") {
      const lag = dz.lag;
      const c0 = choreo(dz.cy, dz.depuis, lag);
      const c = choreo(dz.cy, T, lag);
      e.p = [e.p[0] + c.dx - c0.dx, e.p[1], e.p[2]];
      e.ry = c.ry;
      e.al = "stop";
      e.ch = c;
    } else {
      e.libre = true;
      e.al = "stop";
      e.fige = T >= dz.stop && T < dz.reprise;
    }
  }
  return e;
}
// ------------------------------------------------------------------ Véhicules
export type Vh = { id: string; type: "voiture" | "police" | "bus"; couleur: string; x: number; z: number; ry: number; v: number; sirene?: number };
type Seg = [t: number, x: number, mode: "lin" | "out" | "in" | "io"];
/** Position le long d'une série de segments (chaque segment décrit comment on ARRIVE à son instant) : null hors de la durée. */
function trajet(T: number, s: Seg[]): { x: number; v: number } | null {
  if (T < s[0][0] || T > s[s.length - 1][0]) return null;
  for (let i = 0; i < s.length - 1; i++) {
    const [t0, x0] = s[i];
    const [t1, x1, mode] = s[i + 1];
    if (T >= t0 && T <= t1) {
      const u = (T - t0) / (t1 - t0);
      const f = mode === "lin" ? u : mode === "out" ? 1 - (1 - u) * (1 - u) : mode === "in" ? u * u : lisse(u);
      const df = mode === "lin" ? 1 : mode === "out" ? 2 * (1 - u) : mode === "in" ? 2 * u : 6 * u * (1 - u);
      return { x: x0 + (x1 - x0) * f, v: ((x1 - x0) * df) / (t1 - t0) };
    }
  }
  return null;
}
export function vehicules(ev: Record<string, number>, T: number): Vh[] {
  const out: Vh[] = [];
  const R = { sud: 26.5, nord: 18.5 };
  // voiture rouge qui passe (début), voie sud vers +x
  const v1 = trajet(T, [[0, -70, "lin"], [7, 84, "lin"]]);
  if (v1) out.push({ id: "v1", type: "voiture", couleur: "#E8433A", x: v1.x, z: R.sud, ry: 0, v: v1.v });
  // voiture jaune qui klaxonne (pendant « un mec seul qui danse »), voie nord vers -x
  const v2 = trajet(T, [[ev.danse1 - 3.4, 8, "lin"], [ev.danse1 + 3.6, -64, "lin"]]);
  if (v2) out.push({ id: "v2", type: "voiture", couleur: "#F4C20D", x: v2.x, z: R.nord, ry: PI, v: v2.v });
  // l'autobus qui arrive trop tard à l'abri
  const bs = trajet(T, [[ev.busArrive, 30, "lin"], [ev.busArrive + 1.7, -34, "lin"], [ev.busArrive + 2.95, -54, "out"], [ev.busArrive + 4.3, -54, "lin"], [ev.busArrive + 6.8, -150, "in"]]);
  if (bs) out.push({ id: "bus", type: "bus", couleur: "#2FBF71", x: bs.x, z: R.nord, ry: PI, v: bs.v });
  // voiture bleue qui s'arrête au passage piéton en klaxonnant, puis repart
  const v3 = trajet(T, [[ev.pieton - 2.4, -52, "lin"], [ev.pieton + 0.6, -14, "out"], [56.0, -14, "lin"], [58.4, 40, "in"]]);
  if (v3) out.push({ id: "v3", type: "voiture", couleur: "#2F7BE8", x: v3.x, z: R.sud, ry: 0, v: v3.v });
  // la voiture de police : entre à toute vitesse, freine, gyrophare et sirène
  const pc = trajet(T, [[ev.voiturePolice, 92, "lin"], [ev.gyro + 0.15, 12, "lin"], [ev.arrivee, -10, "out"], [200, -10, "lin"]]);
  if (pc) out.push({ id: "police", type: "police", couleur: "#FFFFFF", x: pc.x, z: R.nord, ry: PI, v: pc.v, sirene: 1 });
  return out;
}

// ------------------------------------------------------------------ Bulles de chat de jeu RP
export type Bulle = { qui: string; t0: number; t1: number; texte: string };
export function bulles(ev: Record<string, number>): Bulle[] {
  return [
    { qui: "ami", t0: ev.arret + 0.15, t1: ev.arret + 1.0, texte: "???" },
    { qui: "ami", t0: ev.lidl + 0.5, t1: ev.lidl + 1.3, texte: "frère…" },
    { qui: "p1", t0: ev.danse1 + 0.4, t1: ev.danse1 + 1.5, texte: "lol" },
    { qui: "bus", t0: ev.busW + 1.0, t1: ev.busW + 1.9, texte: "???" },
    { qui: "f1", t0: ev.suit + 0.1, t1: ev.suit + 0.9, texte: "wsh" },
    { qui: "livreur", t0: ev.colisTombe + 0.1, t1: FEN[2][0] - 0.2, texte: "mon colis !" },
    { qui: "ami", t0: ev.stop + 0.6, t1: ev.stop + 1.7, texte: "oh non" },
    { qui: "f2", t0: ev.verifie + 0.2, t1: ev.verifie + 1.1, texte: "…" },
    { qui: "ami", t0: ev.danse + 0.5, t1: ev.danse + 1.5, texte: "???" },
  ];
}

// ------------------------------------------------------------------ Textes à l'écran
export type Ecran = { cle: string; t0: number; t1: number; lignes: Array<Array<[string, string]>>; /** nombre de lignes visibles selon l'instant (révélation progressive) */ reveler?: number[] };
const B = "#FFFFFF";
const J = "#FFE14A";
export function ecrans(ev: Record<string, number>, mot: Mot): Ecran[] {
  const W = FEN;
  return [
    { cle: "ouverture", t0: 0.05, t1: 4.3, lignes: [[["DANS CETTE VILLE,", B]], [["TOUT LE MONDE", B]], [["ÉTAIT NORMAL…", B]], [["JUSQU'À ", B], ["LUI.", J]]], reveler: [0.05, mot(0, 3) - 0.05, mot(0, 6) - 0.05, ev.lui - 0.45] },
    { cle: "fen1", t0: W[0][0] - 0.1, t1: W[0][1] + 0.15, lignes: [[["IL A CHANGÉ", B]], [["DE PERSONNALITÉ", J]]] },
    { cle: "fen2", t0: W[1][0] - 0.1, t1: W[1][1] + 0.15, lignes: [[["RECRUTEMENT", B]], [["DU GROUPE", J]]] },
    { cle: "fen3", t0: W[2][0] - 0.1, t1: W[2][1] + 0.15, lignes: [[["LE NOUVEAU", B]], [["BOYS BAND", J]], [["DE LA VILLE", B]]] },
    { cle: "fen4", t0: W[3][0] - 0.1, t1: W[3][1] + 0.15, lignes: [[["LE PIRE, C'EST", B]], [["QUE C'ÉTAIT", B]], [["LE LEADER", J]]] },
    { cle: "fin", t0: W[3][1] + 0.3, t1: ev.jaurais - 0.12, lignes: [[["LA POLICE EST", B]], [["OFFICIELLEMENT", B]], [["D'HUMEUR ", B], ["ROCOCO.", J]]], reveler: [W[3][1] + 0.3, ev.officiel - 0.05, ev.humeur6 - 0.05] },
  ];
}
// ------------------------------------------------------------------ Données du récit (voix, répliques)
export type Rep = { qui: string; scene: number; debut: number; fin: number; mot0: number; mot1: number };
export type DonneesR = DonneesConte & { defs: Def[]; rep: Rep[]; mots: Minutage["mots"] };
export const R = (c: { data: unknown }) => c.data as DonneesR;

const QUI: Record<string, string> = { heros: "heros", ami: "ami", policier: "policier", polp: "policier_pause", livreur: "livreur" };
const fort = (texte: string) => !/[a-zà-ÿ]/.test(texte) && /[A-ZÀ-Ý]{2}/.test(texte);
const estRep = (id: string, r: Rep) => r.qui === QUI[id];

/** Ouverture de la bouche : 0 fermée, 1 ouverte, 2 grande, 3 énorme — uniquement pendant les mots du personnage. */
export function parle(d: DonneesR, id: string, T: number): 0 | 1 | 2 | 3 {
  if (!QUI[id]) return 0;
  for (const r of d.rep) {
    if (!estRep(id, r) || T < r.debut - 0.02 || T > r.fin + 0.06) continue;
    for (let i = r.mot0; i <= r.mot1; i++) {
      const w = d.mots[i];
      if (!w) continue;
      if (T >= w.debut - 0.02 && T <= w.fin + 0.04) {
        const ph = Math.floor((T - w.debut) * 9.5 + i * 1.7);
        if (fort(w.texte)) return ph % 3 === 0 ? 2 : 3;
        return ph % 3 === 0 ? 1 : 2;
      }
    }
    return 0;
  }
  return 0;
}
/** Le personnage `id` parle-t-il à l'instant T (même entre deux mots d'une réplique) ? */
export function enParole(d: DonneesR, id: string, T: number): boolean {
  return !!QUI[id] && d.rep.some((r) => estRep(id, r) && T >= r.debut - 0.02 && T <= r.fin + 0.06);
}
export { lisse, entre };

/**
 * « Je reviens » (humour) — événements calés sur les MOTS du minutage (scène 0-based : la scène 1 est `mot(0, k)`) et déplacements des acteurs.
 * Acteurs : pol (policier, ~0,8), hab (habitant), mec (mécanicien), sus (suspect), mai (maire), bk (boulanger), p1…p9 (passants).
 * Chaque acteur suit des clés {t, sc, x, z, …} : jusqu'à la clé suivante il garde sa position (« stop ») ou s'y rend (marche, course…). Tout est une fonction du temps T.
 * Repère d'une scène : x à droite, z vers la caméra ; lacet 0 = regarde vers +z (la caméra), π/2 = vers +x, -π/2 = vers -x, π = tourne le dos.
 */
import type { V3 } from "../../geo";
import type { Minutage } from "../../decoupage";
import type { DonneesConte } from "../lib";
import { MAIRIE, SALLE, DX } from "./monde";

type Mot = (s: number, k: number) => number;
export const PI = Math.PI;
const AVANCE = 0.06;
/** Instant d'un plan qui démarre sur le mot (instant du mot - avance). */
export const coupe = (t: number) => t - AVANCE - 0.004;

// ------------------------------------------------------------------ Événements
export function evenements(mot: Mot): Record<string, number> {
  return {
    s0: mot(0, 0), s1: mot(1, 0), s2: mot(2, 0), s3: mot(3, 0), s4: mot(4, 0), s5: mot(5, 0),
    // scène 1 : la place
    cinq1: mot(0, 10), amende: mot(0, 15), maire1: mot(0, 18), policier1: mot(0, 23), pop: mot(0, 19), attention: mot(0, 26), quelquun: mot(0, 28), jereviens: mot(0, 32), rien: mot(0, 35), agent: mot(0, 40),
    // scène 2 : la boulangerie
    attends: mot(1, 0), reviens2: mot(1, 2), portefeuille: mot(1, 6), cours2: mot(1, 7), vous2: mot(1, 8), cinq2: mot(1, 10), mais2: mot(1, 13), quatre: mot(1, 21), trois2: mot(1, 24), deux: mot(1, 25), un: mot(1, 26),
    je2: mot(1, 27), revenu2: mot(1, 29), tresbien: mot(1, 31), circulez: mot(1, 33),
    // scène 3 : la clé de douze
    reviens3: mot(2, 1), court3: mot(2, 4) - 0.1, ret3: mot(2, 4) - 0.1 + 2.7, cle: mot(2, 6), cinq3: mot(2, 9), quoi3: mot(2, 13), une: mot(2, 16), douze: mot(2, 20), douzequoi: mot(2, 21), douze2: mot(2, 23), metres: mot(2, 24), precise: mot(2, 27),
    // scène 4 : le commissariat
    pourquoi: mot(3, 0), jai: mot(3, 6), depuis: mot(3, 14), trois4: mot(3, 19), TROIS: mot(3, 21), mais4: mot(3, 24), crime: mot(3, 27), intern: mot(3, 28), elle: mot(3, 30), avec: mot(3, 36),
    // scène 5 : le badge
    monsieur: mot(4, 0), incont: mot(4, 5), retirer: mot(4, 9), badge: mot(4, 11), tres5: mot(4, 12), reviens5: mot(4, 18), rapport: mot(4, 21), vous5: mot(4, 22), cinq5: mot(4, 24), mais5: mot(4, 26), deja: mot(4, 29),
    // scène 6 : la chute
    bon: mot(5, 0), laisse: mot(5, 4), monsieur6: mot(5, 5), vous6: mot(5, 9), dit6: mot(5, 11), laisse6: mot(5, 14), je6: mot(5, 16), revenu6: mot(5, 18), je6b: mot(5, 20), revenu6b: mot(5, 22), depuis6: mot(5, 24), mairie6: mot(5, 34), et6: mot(5, 35), question: mot(5, 37),
  };
}

// ------------------------------------------------------------------ Acteurs
export type Al = "stop" | "walk" | "run" | "march" | "panic" | "sprint" | "drag";
export type Arc = { cx: number; cz: number; a0: number; a1: number; r: number };
export type Cle = { t: number; sc: number; x: number; z: number; y?: number; ry?: number; al?: Al; abs?: boolean; pop?: boolean; arc?: Arc };
export type Def = { id: string; perso: "pol" | "hab" | "mec" | "sus" | "mai" | "bk" | "pas"; cles: Cle[]; idx?: number };
export type Etat = { sc: number; p: V3; ry: number; al: Al; phase: number; v: number; pop: number; cle: Cle; seg: number; u: number };

const C = (t: number, sc: number, x: number, z: number, o: Partial<Cle> = {}): Cle => ({ t, sc, x, z, ...o });
const ABS = (t: number): Cle => ({ t, sc: 0, x: 0, z: 0, abs: true });
const TAMPON = 0.004;

/** Hauteur du sol d'une scène (perron de la mairie). */
export function sol(sc: number, x: number, z: number): number {
  if (sc !== 5) return 0;
  if (Math.abs(x) > 21) return 0;
  if (z < -8.8) return 0; // le balcon (hauteur donnée par la clé)
  if (z < -5.4) return 2.4; // le podium
  if (z < 2.2 && Math.abs(x) < 13) return 2.4 * Math.max(0, Math.min(1, (2.2 - z) / 7.6));
  return 0;
}

export function acteurs(mot: Mot): Def[] {
  const ev = evenements(mot);
  const D: Def[] = [];
  const add = (d: Def) => {
    d.cles.sort((a, b) => a.t - b.t);
    D.push(d);
  };
  const c = (s: number) => coupe(s); // instant de la coupe de la scène (début de plan)

  // ----------------------------------------------------------------- le policier
  {
    const k: Cle[] = [ABS(0)];
    // scène 1 : il surgit de derrière la fontaine, marche au pas (cadence double) jusqu'à l'habitant
    k.push(C(ev.pop - TAMPON, 0, 5.9, -7.5, { pop: true, al: "march", ry: 0 }));
    k.push(C(ev.pop + 1.06, 0, 5.9, 0.2, { al: "march" }));
    k.push(C(ev.attention - 0.12, 0, -0.9, 4.6, { al: "stop", ry: 0 }));
    k.push(C(ev.jereviens + 0.9, 0, -0.9, 4.6, { al: "stop", ry: -0.65 }));
    // scène 2 : devant la boulangerie
    k.push(C(c(ev.s1) - TAMPON, 1, 3.8, 6.0, { al: "stop", ry: -1.15 }));
    k.push(C(ev.quatre + 0.3, 1, 3.8, 6.0, { al: "walk", ry: -1.0 }));
    k.push(C(ev.quatre + 1.0, 1, 2.6, 6.2, { al: "stop", ry: -1.15 }));
    k.push(C(ev.un + 0.6, 1, 2.6, 6.2, { al: "walk" }));
    k.push(C(ev.revenu2 + 0.9, 1, 6.6, 3.6, { al: "stop", ry: 0.4 }));
    // scène 3 : la station-service
    k.push(C(c(ev.s2) - TAMPON, 2, 10.0, 16.5, { al: "stop", ry: PI / 2 - 0.5 }));
    // scène 4 : le commissariat (assis, face au suspect)
    k.push(C(c(ev.s3) - TAMPON, 3, 5.4, -2.0, { al: "stop", ry: -PI / 2 + 0.6 }));
    k.push(C(ev.TROIS + 0.05, 3, 6.6, 0.2, { al: "stop", ry: -PI / 2 + 0.5 }));
    k.push(C(ev.intern + 0.7, 3, 6.0, 1.0, { al: "stop", ry: -PI / 2 + 0.3 }));
    // scène 5 : la salle de réunion — il fuit par la porte, revient en courant en rond autour du maire
    const spot: V3 = [-7.4, 0, -5.0];
    const porte: V3 = [SALLE.porte.x + 0.8, 0, -14.6];
    k.push(C(c(ev.s4) - TAMPON, 4, spot[0], spot[2], { al: "stop", ry: -PI / 2 + 0.55 }));
    k.push(C(ev.reviens5 + 0.45, 4, spot[0], spot[2], { al: "sprint", ry: -PI / 2 + 0.55 }));
    k.push(C(ev.reviens5 + 1.95, 4, porte[0], porte[2], { al: "stop" }));
    k.push(ABS(ev.reviens5 + 1.98));
    const tPorte = ev.cinq5 + 0.9; // la porte s'ouvre à la volée
    const rA = 2.1;
    const aDeb = Math.atan2(porte[0] - (-9.5), porte[2] - (-5.0));
    const px = -9.5 + rA * Math.sin(aDeb);
    const pz = -5.0 + rA * Math.cos(aDeb);
    k.push(C(tPorte, 4, porte[0], porte[2], { al: "sprint", ry: 0.6 }));
    k.push(C(tPorte + 0.6, 4, px, pz, { al: "sprint", arc: { cx: -9.5, cz: -5.0, a0: aDeb, a1: -3 * PI / 2 - 2 * PI, r: rA } }));
    k.push(C(ev.mais5 - 0.04, 4, spot[0], spot[2], { al: "stop", ry: -PI / 2 + 0.55 }));
    // scène 6 : devant la mairie
    k.push(C(c(ev.s5) - TAMPON, 5, -3.0, 6.5, { al: "stop", ry: 0.5 }));
    k.push(C(ev.dit6 + 0.2, 5, -3.0, 6.5, { al: "stop", ry: 0.9 }));
    D.push({ id: "pol", perso: "pol", cles: k.sort((a, b) => a.t - b.t) });
  }

  // ----------------------------------------------------------------- l'habitant
  {
    const k: Cle[] = [ABS(0)];
    // scène 1 : il passe, baguette sous le bras, et s'arrête, pétrifié
    k.push(C(0.0, 0, -29, 11.2, { al: "walk", ry: 1.4 }));
    k.push(C(ev.attention - 0.4, 0, -5.4, 10.4, { al: "stop", ry: 0.35 }));
    // scène 2 : au guichet, il court vers la gauche, revient et fonce dans la porte vitrée
    k.push(C(c(ev.s1) - TAMPON, 1, -6.0, 2.7, { al: "stop", ry: 1.1 }));
    k.push(C(ev.cours2 - 0.05, 1, -6.0, 2.7, { al: "stop", ry: -1.5 }));
    k.push(C(ev.cours2 + 0.05, 1, -7.5, 3.0, { al: "panic", ry: -1.57 }));
    k.push(C(ev.cours2 + 1.2, 1, -18, 3.5, { al: "panic" }));
    k.push(C(ev.quatre + 0.3, 1, -38, 3.5, { al: "stop", ry: PI / 2 }));
    k.push(C(ev.quatre + 0.6, 1, -38, 3.5, { al: "panic", ry: 1.57 }));
    k.push(C(ev.je2 - 0.1, 1, 0.5, 2.1, { al: "panic" }));
    k.push(C(ev.revenu2 - 0.02, 1, 4.6, 0.75, { al: "stop", ry: PI }));
    // scène 3-4 : il n'apparaît plus
    k.push(ABS(ev.circulez + 1.2));
    // scène 6 : le public regarde de loin
    D.push({ id: "hab", perso: "hab", cles: k.sort((a, b) => a.t - b.t) });
  }

  // ----------------------------------------------------------------- le mécanicien
  {
    const k: Cle[] = [ABS(0)];
    const t0 = c(ev.s2) - TAMPON;
    k.push(C(t0, 2, 16.5, 16.5, { al: "stop", ry: -PI / 2 + 0.5 }));
    const tCourt = ev.court3;
    k.push(C(tCourt, 2, 16.5, 16.5, { al: "stop", ry: 0.5 }));
    k.push(C(tCourt + 0.12, 2, 17.0, 16.0, { al: "run", ry: 0.6 }));
    k.push(C(tCourt + 1.0, 2, 22.5, 9.0, { al: "run" }));
    k.push(C(tCourt + 2.15, 2, 25.8, -3.2, { al: "run" }));
    // il s'arrête dans l'ouverture du garage (la clé apparaît), puis revient en la traînant : la queue de la clé sort du garage
    k.push(C(tCourt + 2.17, 2, 25.8, -3.2, { al: "stop", ry: 0 }));
    const tRet = ev.ret3;
    const tFin = ev.une - 0.25;
    k.push(C(tRet, 2, 25.8, -3.2, { al: "drag", ry: 0 }));
    k.push(C(tRet + (tFin - tRet) * 0.72, 2, 25.8, 12.0, { al: "drag" }));
    k.push(C(tFin, 2, 16.5, 16.5, { al: "stop", ry: -PI / 2 + 0.5 }));
    k.push(C(ev.precise + 0.5, 2, 16.5, 16.5, { al: "stop", ry: -PI / 2 + 0.7 }));
    k.push(ABS(ev.s3 - 0.3));
    D.push({ id: "mec", perso: "mec", cles: k.sort((a, b) => a.t - b.t) });
  }

  // ----------------------------------------------------------------- le suspect
  {
    const k: Cle[] = [ABS(0)];
    k.push(C(c(ev.s3) - TAMPON, 3, -5.5, -2.0, { al: "stop", ry: PI / 2 - 0.6 }));
    k.push(ABS(ev.s4 - 0.3));
    D.push({ id: "sus", perso: "sus", cles: k });
  }

  // ----------------------------------------------------------------- le maire
  {
    const k: Cle[] = [ABS(0)];
    // salle de réunion : debout au bout de la table
    k.push(C(c(ev.s4) - TAMPON, 4, -9.5, -5.0, { al: "stop", ry: PI / 2 - 0.55 }));
    k.push(C(ev.cinq5 - 0.2, 4, -9.5, -5.0, { al: "stop", ry: PI / 2 - 0.55 }));
    k.push(ABS(ev.s5 - 0.3));
    // devant la mairie : il descend le perron, s'éloigne à grands pas, puis revient en courant
    const tM = c(ev.s5) - TAMPON;
    k.push(C(tM, 5, 1.2, 2.2, { al: "stop", ry: 0.4 }));
    k.push(C(ev.bon + 0.3, 5, 1.2, 2.2, { al: "walk", ry: 0.9 }));
    k.push(C(ev.dit6 + 0.2, 5, 22, 11, { al: "stop", ry: 1.4 }));
    k.push(C(ev.laisse6 + 0.15, 5, 22, 11, { al: "stop", ry: 0.5 }));
    k.push(C(ev.laisse6 + 0.55, 5, 22, 11, { al: "panic", ry: -1.7 }));
    k.push(C(ev.revenu6b - 0.02, 5, -0.2, 7.4, { al: "stop", ry: 1.6 }));
    k.push(ABS(ev.depuis6 - 0.3));
    // sur le balcon : il ne quitte plus la mairie
    k.push(C(ev.depuis6 - 0.2, 5, -1.6, -10.6, { y: MAIRIE.balcon[1], al: "stop", ry: 0.1 }));
    k.push(C(ev.mairie6 - 1.4, 5, -1.6, -10.6, { y: MAIRIE.balcon[1], al: "walk", ry: 0.1 }));
    k.push(C(ev.mairie6 + 0.4, 5, 1.6, -10.6, { y: MAIRIE.balcon[1], al: "stop", ry: 0.1 }));
    k.push(C(ev.question + 0.5, 5, 1.6, -10.6, { y: MAIRIE.balcon[1], al: "walk", ry: 0.1 }));
    k.push(C(ev.question + 2.0, 5, -1.4, -10.6, { y: MAIRIE.balcon[1], al: "stop", ry: 0.2 }));
    D.push({ id: "mai", perso: "mai", cles: k.sort((a, b) => a.t - b.t) });
  }

  // ----------------------------------------------------------------- le boulanger (au guichet)
  {
    const k: Cle[] = [ABS(0)];
    k.push(C(c(ev.s1) - TAMPON, 1, -3.5, -2.6, { y: 1.6, al: "stop", ry: 0 }));
    k.push(ABS(ev.s2 - 0.3));
    D.push({ id: "bk", perso: "bk", cles: k });
  }

  // ----------------------------------------------------------------- les passants
  const pas = (id: string, idx: number, cles: Cle[]) => D.push({ id, perso: "pas", idx, cles: cles.sort((a, b) => a.t - b.t) });
  // scène 1
  pas("p1", 1, [ABS(0), C(0.0, 0, -31, 7.0, { al: "walk", ry: 1.5 }), C(ev.attention - 0.2, 0, -13.5, 8.2, { al: "stop", ry: 0.3 }), ABS(ev.s1 - 0.3)]);
  pas("p2", 2, [ABS(0), C(0.0, 0, 32, 1.5, { al: "walk", ry: -1.5 }), C(ev.attention - 0.2, 0, 12.5, 2.8, { al: "stop", ry: -0.2 }), ABS(ev.s1 - 0.3)]);
  pas("p3", 3, [ABS(0), C(0.0, 0, -19.5, -3.0, { al: "stop", ry: 0.4 }), C(ev.policier1 - 0.3, 0, -19.5, -3.0, { al: "stop", ry: 0.9 }), ABS(ev.s1 - 0.3)]);
  pas("p4", 4, [ABS(0), C(0.0, 0, 7.0, -17, { al: "walk", ry: 0.5 }), C(ev.attention - 0.2, 0, 16.5, -11.0, { al: "stop", ry: 0.2 }), ABS(ev.s1 - 0.3)]);
  // scène 2
  pas("p5", 5, [ABS(0), C(c(ev.s1) - TAMPON, 1, 15.0, 5.4, { al: "stop", ry: -1.3 }), ABS(ev.s2 - 0.3)]);
  pas("p6", 6, [ABS(0), C(c(ev.s1) - TAMPON, 1, 22.0, 4.2, { al: "stop", ry: -1.0 }), ABS(ev.s2 - 0.3)]);
  // scène 3
  pas("p7", 7, [ABS(0), C(c(ev.s2) - TAMPON, 2, 11.0, 12.0, { al: "stop", ry: -0.6 }), ABS(ev.s3 - 0.3)]);
  pas("p8", 8, [ABS(0), C(c(ev.s2) - TAMPON, 2, -10.0, 20.5, { al: "stop", ry: 0.8 }), ABS(ev.s3 - 0.3)]);
  // scène 6 : les curieux (se bouchent les oreilles pendant l'alarme)
  pas("p9", 9, [ABS(0), C(c(ev.s5) - TAMPON, 5, -17.0, 13.5, { al: "stop", ry: 0.5 }), ABS(ev.s5 + 99)]);
  pas("p1b", 3, [ABS(0), C(c(ev.s5) - TAMPON, 5, 15.0, 17.5, { al: "stop", ry: -0.4 }), ABS(ev.s5 + 99)]);
  pas("p2b", 4, [ABS(0), C(c(ev.s5) - TAMPON, 5, -26.0, 24.0, { al: "walk", ry: 1.4 }), C(ev.s5 + 40, 5, 26, 24, { al: "walk" }), ABS(ev.s5 + 99)]);
  void DX;
  return D;
}

// ------------------------------------------------------------------ Évaluation
const MARCHE: Record<Al, number> = { stop: 0, walk: 2.86, run: 2.86 * 0.78, march: 2.86 * 1.1, panic: 2.86 * 0.78, sprint: 2.86 * 0.78, drag: 2.86 * 0.78 };
const cache = new WeakMap<Def, number[]>();
const long = (a: Cle, b: Cle): number => {
  if (a.arc) return Math.abs(a.arc.a1 - a.arc.a0) * a.arc.r;
  return Math.hypot(b.x - a.x, b.z - a.z);
};
const bouge = (a: Cle, b: Cle | undefined) => !!b && !a.abs && !b.abs && a.sc === b.sc && (a.al ?? "stop") !== "stop" && long(a, b) > 0.05;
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
/** Cap du dernier déplacement (repli : 0). */
function capAvant(d: Def, i: number): number {
  for (let k = i; k >= 0; k--) {
    const a = d.cles[k];
    const b = d.cles[k + 1];
    if (a.ry !== undefined && !bouge(a, b)) return a.ry;
    if (bouge(a, b)) return a.arc ? capArc(a.arc, 0) : Math.atan2(b.x - a.x, b.z - a.z);
    if (a.ry !== undefined) return a.ry;
  }
  return 0;
}
function capArc(arc: Arc, u: number): number {
  const a = arc.a0 + (arc.a1 - arc.a0) * u;
  const s = Math.sign(arc.a1 - arc.a0) || 1;
  return Math.atan2(s * Math.cos(a), -s * Math.sin(a));
}
const diff = (a: number, b: number) => {
  let d = b - a;
  while (d > PI) d -= 2 * PI;
  while (d < -PI) d += 2 * PI;
  return d;
};

/** Position locale (dans sa scène), cap, allure et phase de marche de l'acteur à l'instant T (null s'il est absent). */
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
  if (bouge(a, b)) {
    const u = Math.min(1, Math.max(0, (T - a.t) / (b!.t - a.t)));
    const al = a.al ?? "walk";
    let x: number;
    let z: number;
    let ry: number;
    if (a.arc) {
      const ang = a.arc.a0 + (a.arc.a1 - a.arc.a0) * u;
      x = a.arc.cx + a.arc.r * Math.sin(ang);
      z = a.arc.cz + a.arc.r * Math.cos(ang);
      ry = capArc(a.arc, u);
    } else {
      x = a.x + (b!.x - a.x) * u;
      z = a.z + (b!.z - a.z) * u;
      ry = Math.atan2(b!.x - a.x, b!.z - a.z);
    }
    const reste = b!.t - T;
    if (b!.ry !== undefined && reste < 0.3) ry += diff(ry, b!.ry) * (1 - reste / 0.3);
    const L = long(a, b!);
    const phase = cum[i] + L * u * MARCHE[al];
    const y = (a.y ?? 0) + ((b!.y ?? 0) - (a.y ?? 0)) * u + sol(a.sc, x, z);
    return { sc: a.sc, p: [x, y, z], ry, al, phase, v: L / (b!.t - a.t), pop, cle: a, seg: i, u };
  }
  return { sc: a.sc, p: [a.x, (a.y ?? 0) + sol(a.sc, a.x, a.z), a.z], ry: a.ry ?? capAvant(d, i), al: "stop", phase: cum[i], v: 0, pop, cle: a, seg: i, u: 0 };
}

// ------------------------------------------------------------------ Données du récit (voix, répliques)
export type Rep = { qui: string; scene: number; debut: number; fin: number; mot0: number; mot1: number };
export type DonneesJ = DonneesConte & { defs: Def[]; rep: Rep[]; mots: Minutage["mots"] };
export const J = (c: { data: unknown }) => c.data as DonneesJ;

/** Qui parle (repli : personne) : « narrateur » est une voix off (aucun acteur). */
export function parle(d: DonneesJ, id: string, T: number): 0 | 1 | 2 {
  const qui = ({ pol: "policier", hab: "habitant", mec: "mecanicien", sus: "suspect", mai: "maire" } as Record<string, string>)[id];
  if (!qui) return 0;
  for (const r of d.rep) {
    if (r.qui !== qui || T < r.debut - 0.02 || T > r.fin + 0.06) continue;
    for (let i = r.mot0; i <= r.mot1; i++) {
      const w = d.mots[i];
      if (!w) continue;
      if (T >= w.debut - 0.02 && T <= w.fin + 0.04) {
        const ph = Math.floor((T - w.debut) * 9.5 + i * 1.7);
        return ph % 3 === 0 ? 1 : 2;
      }
    }
    return 0;
  }
  return 0;
}
/** Le personnage `id` parle-t-il à l'instant T (même entre deux mots d'une réplique) ? */
export function enParole(d: DonneesJ, id: string, T: number): boolean {
  const qui = ({ pol: "policier", hab: "habitant", mec: "mecanicien", sus: "suspect", mai: "maire" } as Record<string, string>)[id];
  return !!qui && d.rep.some((r) => r.qui === qui && T >= r.debut - 0.02 && T <= r.fin + 0.06);
}

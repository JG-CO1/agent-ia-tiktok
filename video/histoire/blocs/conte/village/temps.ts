/**
 * « Dans ce village, quand quelqu'un pleure, tout le monde s'arrête » — le TEMPS DU GEL (sans React ni three).
 * Trois fenêtres de gel (la règle, la politesse, la nuit de 21 h 37). À l'intérieur d'une fenêtre, chaque villageois est figé à l'instant où la
 * vague de gel l'atteint (distance à la source / vitesse) : son « temps d'animation » `Te` reste bloqué à cet instant, donc sa pose, sa respiration
 * et tout ce qui dépend de lui s'arrêtent d'eux-mêmes. Le dégel part d'une autre source (vague chaude) ; les yeux se ferment / s'ouvrent ensemble.
 * Le narrateur (« gar ») et les personnages du passé (identifiants « x… ») ne gèlent jamais.
 */
import type { V3 } from "../../geo";
import { entre, lisse } from "../../maths";

export type Fenetre = {
  id: "g1" | "g2" | "g3";
  /** début du gel (la vague part de `src` à cet instant), fin (la vague chaude part de `srcD`) */
  a: number;
  b: number;
  src: V3;
  srcD: V3;
  vit: number;
  vitD: number;
  /** instant où tous les yeux se ferment / se rouvrent (ensemble) */
  yeux: number;
  yeuxD: number;
  /** vrai : la position est figée aussi (marcheurs arrêtés en pleine foulée) et l'horloge du villageois prend du retard (il reprend sa route où il l'a laissée) */
  gelPos: boolean;
  /** à partir de cet instant (réel) les positions suivent de nouveau les étapes en temps réel (téléportation du cercle) */
  degelPos?: number;
};

type Mot = (s: number, k: number) => number;

/** Position approximative du bambin au moment des deux premiers gels (source de la vague). */
export const SRC_BAMBIN: V3 = [3.2, 0, -7.5];
export const SRC_TOUR: V3 = [-4.7, 0, -33.7];
/** Centre du cercle des villageois et point de la fontaine où le narrateur pleure. */
export const CENTRE: V3 = [15.5, 0, 6.2];

export function fenetres(ev: Record<string, number>): Fenetre[] {
  return [
    { id: "g1", a: ev.arrete, b: ev.fini - 0.05, src: SRC_BAMBIN, srcD: SRC_BAMBIN, vit: 15, vitD: 24, yeux: ev.ferme, yeuxD: ev.fini + 0.25, gelPos: true },
    { id: "g2", a: ev.fige, b: ev.seul + 0.55, src: [-4, 0, 11], srcD: [-4, 0, 11], vit: 26, vitD: 30, yeux: ev.fige + 0.7, yeuxD: ev.seul + 0.95, gelPos: true },
    { id: "g3", a: ev.fige3 - 0.1, b: ev.tout9, src: SRC_TOUR, srcD: CENTRE, vit: 60, vitD: 24, yeux: ev.fige3 + 0.9, yeuxD: ev.rouvert, gelPos: true, degelPos: ev.cercle - 0.02 },
  ];
}

export const libre = (id: string) => id === "gar" || id.startsWith("x");
const dist2 = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[2] - b[2]);

export type EtatGel = {
  /** temps d'animation : T hors gel, instant du gel dans la fenêtre */
  Te: number;
  /** temps pour la position (figé pendant les fenêtres `gelPos`) */
  Tp: number;
  gele: boolean;
  /** yeux fermés par le gel */
  yeux: boolean;
  /** secondes écoulées depuis le dégel de ce villageois (0 si pas de dégel récent), et son temps figé */
  depuis: number;
  Tf: number;
  /** fenêtre concernée */
  fen?: Fenetre["id"];
};

/**
 * État de gel d'un villageois : `pos(tv)` donne sa position à l'instant `tv` de SA propre horloge (les étapes sont écrites dans cette horloge).
 * `Tp` est cette horloge (retardée de la durée des gels déjà passés : il reprend sa marche où il s'est arrêté), `Te` le temps d'animation des poses.
 */
export function etatGel(id: string, pos: (tv: number) => V3, T: number, fen: Fenetre[]): EtatGel {
  const base: EtatGel = { Te: T, Tp: T, gele: false, yeux: false, depuis: 0, Tf: T };
  if (libre(id)) return base;
  let dec = 0;
  for (const w of fen) {
    if (T < w.a) break;
    const p0 = pos(w.a - dec);
    const ts = w.a + Math.min(2.6, dist2(p0, w.src) / w.vit);
    const td = w.b + Math.min(2.6, dist2(p0, w.srcD) / w.vitD);
    if (T < ts) break;
    if (T < td) {
      const reel = w.degelPos !== undefined && T >= w.degelPos;
      return { Te: ts, Tp: reel ? T : ts - dec, gele: true, yeux: T >= Math.max(ts, w.yeux), depuis: 0, Tf: ts, fen: w.id };
    }
    if (w.degelPos !== undefined) dec = 0;
    else dec += td - ts;
    if (T < td + 0.5) {
      const ouvre = T < Math.max(td, w.yeuxD);
      return { Te: T, Tp: T - dec, gele: false, yeux: ouvre, depuis: T - td, Tf: ts, fen: w.id };
    }
  }
  return { ...base, Tp: T - dec };
}

/** Progression globale du gel (0 = monde vivant, 1 = tout gelé) : pilote la teinte, les particules et le son. */
export function gelGlobal(T: number, fen: Fenetre[]): number {
  let k = 0;
  for (const w of fen) {
    if (T >= w.a && T < w.b + 3) k = Math.max(k, lisse(entre(T, w.a, w.a + 1.2)) * (1 - lisse(entre(T, w.b, w.b + 0.5))));
  }
  return k;
}
/** Horloge « vivante » : le temps de ce qui est animé par le monde (feuilles, eau, lucioles, vent). Elle s'arrête dans les fenêtres de gel. */
export function tVivant(T: number, fen: Fenetre[]): number {
  let t = T;
  for (const w of fen) {
    const deb = w.a + 0.4;
    const fin = w.b + 0.3;
    if (T > deb) t -= Math.min(T, fin) - deb;
  }
  return t;
}

/** Oscillation de la cloche (angle, rad) : elle sonne jusqu'à `tFin` ; amplitude lissée. */
export function angleCloche(T: number, ev: Record<string, number>): number {
  const amp = (t0: number, t1: number, a: number) => (T >= t0 && T <= t1 + 1.6 ? a * lisse(entre(T, t0, t0 + 0.35)) * (1 - lisse(entre(T, t1, t1 + 1.6))) : 0);
  const a1 = amp(ev.cloche - 0.1, ev.fige3 + 0.2, 0.55);
  const a2 = amp(ev.fige3 + 0.5, ev.tue, 0.38);
  const a3 = amp(ev.arrete - 0.3, ev.arrete + 0.6, 0.35);
  return Math.sin(T * 5.2) * Math.max(a1, a2, a3);
}
/** Instants de volée de la cloche (coups) : pour le son et pour le flash de l'onde. */
export function coupsCloche(ev: Record<string, number>): number[] {
  const out: number[] = [];
  for (let t = ev.cloche; t < ev.fige3 + 0.2; t += 0.62) out.push(t);
  for (let t = ev.fige3 + 1.0; t < ev.tue - 0.2; t += 1.5) out.push(t);
  return out;
}

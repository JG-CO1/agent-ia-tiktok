/**
 * « Le chat à la cravate » (cravate) — PUR : découpage calé sur les mots, instants des gestes, positions, trajets, parties d'échecs.
 * Repères : ENTRÉE de Jade (miroir dans le mur z = 0, porte du salon en z = 4,6) ; RUE (trottoir de départ z > 3,4, chaussée, trottoir des Tilleuls
 * z < −3,4) ; ÉTAGE = chambre douze (x ± 4, z −3,6 … 3,4 ; fenêtre au fond) + couloir (z 3,7 … 6,9) ; INFINI = l'échiquier sans fin ; MARCEL = son entrée.
 */
import { PI, borne, fen, k01, lisse, mel, type V3 } from "../fleurs/poses";
import { cut, f, horloge, t, type Donnees } from "../atelier/temps";
import { parcouru, trajet, type Trajet } from "../physique/mouvement";

export const DECOUPE = [
  ["miroir", 0, 0], ["sort", 0, 8], ["jure", 0, 11], ["refuge", 1, 0], ["rien", 1, 11], ["pile", 1, 21],
  ["reveillon", 2, 0], ["bonhomme", 2, 9], ["bouton", 2, 12], ["tranquille", 2, 20], ["tilleuls", 3, 0], ["accueil", 3, 7],
  ["couloir", 4, 0], ["seul", 4, 2], ["assoit", 4, 12], ["joue", 4, 19], ["retard", 5, 0], ["quoi", 5, 4],
  ["dame", 6, 0], ["cinquante", 6, 5], ["parti", 6, 15], ["chaton", 7, 0], ["patate", 8, 0], ["vu", 8, 4], ["revenu", 8, 15], ["tiroir", 8, 21],
  ["chaise", 9, 0], ["joues", 9, 8], ["deux", 10, 0], ["perds", 10, 6], ["laisse", 10, 10], ["question", 11, 0],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export const H = horloge(DECOUPE);
export type Plan = (typeof DECOUPE)[number][0];

// ------------------------------------------------------------------ Échelles et places
export const EJ = 0.86, EC = 0.8, EA = 1, EM = 1.04, ED = 0.98;
/** Chambre douze. */
export const TBL = { x: -0.2, z: -0.7, h: 1.18, l: 1.6, p: 1.5 };
export const YP = TBL.h + 0.07;
export const ALBERT: V3 = [-1.55, 0, -0.95], RY_A = 1.12;
/** le siège du chat : une chaise, un annuaire et deux coussins */
export const SIEGE_C: V3 = [1.1, 0.98, -0.9], RY_C = -1.12;
export const JADE_A: V3 = [-0.2, 0, -2.1];
export const CASE = 0.155;
export const cas = (i: number, j: number, c: V3 = [TBL.x, YP, TBL.z], e = CASE): V3 => [c[0] + (i - 3.5) * e, c[1], c[2] + (j - 3.5) * e];
/** Rue : feu piéton, bonhomme de neige. */
export const TROTTOIR = 0.14;
export const POTEAU: V3 = [2.2, TROTTOIR, 4.25], BOUTON: V3 = [2.03, 1.2, 4.36], BONHOMME: V3 = [-1.5, TROTTOIR, 5.5];
export const solRue = (_x: number, z: number): number => TROTTOIR * (z > 3.45 ? 1 : z > 3.2 ? lisse((z - 3.2) / 0.25) : z < -3.45 ? 1 : z < -3.2 ? lisse((-3.2 - z) / 0.25) : 0);

// ------------------------------------------------------------------ Instants
const calc = (d: Donnees) => {
  const c = (n: Plan) => H.bornes(d, n)[0], fc = (n: Plan) => H.bornes(d, n)[1];
  return {
    c, fc,
    /** le nœud se serre, au miroir */ serre: t(d, 0, 7) + 0.12,
    jure: t(d, 0, 11),
    dort: c("rien"), mange: t(d, 1, 13) - 0.16, rien: t(d, 1, 15) - 0.16,
    six: t(d, 1, 25) + 0.05, cravate: t(d, 1, 26) - 0.14, tire: t(d, 1, 26) + 0.12,
    jaillit: t(d, 2, 10) - 0.05, leve: t(d, 2, 16) - 0.14, appuie: t(d, 2, 19) + 0.02, vert: t(d, 2, 19) + 0.45,
    entre: t(d, 3, 2) - 0.1, enseigne: t(d, 3, 3) - 0.25, bonsoir: t(d, 3, 7), salue: t(d, 3, 9) + 0.1,
    recule: t(d, 4, 6) - 0.35, saute: t(d, 4, 14) + 0.1, assis: t(d, 4, 16) + 0.15,
    /** la patte se pose sur le pion, le pion glisse, la patte s'en va */ touche: t(d, 4, 20) - 0.1, glisse: t(d, 4, 21) - 0.02, pose: t(d, 4, 21) + 0.34,
    leveYeux: t(d, 5, 0) - 0.05, photo: t(d, 6, 2) - 0.25,
    /** six âges : à chaque coup, dix ans */ coups: [t(d, 6, 8), t(d, 6, 11) - 0.05, t(d, 6, 12), t(d, 6, 13), t(d, 6, 14)],
    descend: t(d, 7, 1) + 0.25, yeux: t(d, 7, 2) - 0.1,
    comprend: t(d, 8, 0), partir: t(d, 8, 10) - 0.16, tiroir: t(d, 8, 21) - 0.02, sortCravate: t(d, 8, 23) - 0.05,
    chaise: t(d, 9, 4) - 0.14, poseCh: t(d, 9, 7) + 0.1, leveTete: t(d, 9, 9) + 0.1, tuJoues: t(d, 9, 12),
    tombe: t(d, 10, 8) + 0.05, pousse: t(d, 10, 11) + 0.05, gagne: t(d, 10, 12) - 0.16, bras: t(d, 10, 14) - 0.12,
    regard: t(d, 11, 2) - 0.1, clin: t(d, 11, 11) + 0.75,
  };
};
const memo = new WeakMap<Donnees, ReturnType<typeof calc>>();
export const E = (d: Donnees) => { let e = memo.get(d); if (!e) memo.set(d, (e = calc(d))); return e; };

// ------------------------------------------------------------------ Trajets
export const CHAT_PALIER = (d: Donnees) => trajet([[0.1, -1.1], [0.1, 0.9], [0.5, 2.6]], E(d).c("sort") - 0.75, 1.75);
/** Réveillon : il remonte le trottoir, Jade file derrière lui, sur la pointe des pieds. */
export const CHAT_RUE = (d: Donnees) => trajet([[-12.6, 5.0], [-4.6, 4.9]], E(d).c("reveillon") - 0.8, 1.75);
export const JADE_RUE = (d: Donnees) => trajet([[-17.2, 5.35], [-9.4, 5.3]], E(d).c("reveillon") - 0.8, 1.75);
export const CHAT_PASSE = (d: Donnees) => trajet([[-1.6, 3.95], [1.5, 3.95]], E(d).c("bonhomme") - 0.5, 1.6);
export const CHAT_TRAVERSE = (d: Donnees) => trajet([[0.75, 3.7], [0.3, -3.2]], E(d).c("tranquille") - 0.85, 1.75);
export const CHAT_RENTRE = (d: Donnees) => trajet([[-3.3, -5.9], [-1.1, -7.6], [-0.1, -9.6], [0, -12.6]], E(d).c("tilleuls") - 0.7, 1.9);
export const CHAT_ACCUEIL = (d: Donnees) => trajet([[-3.0, 0.4], [-0.35, 0.95]], E(d).c("accueil") - 1.15, 1.7, { ryFin: 0.95 });
export const CHAT_COULOIR = (d: Donnees) => trajet([[-6.8, 5.1], [2.2, 5.15]], E(d).c("couloir") - 1.6, 2.0);
export const CHAT_CHAMBRE = (d: Donnees) => trajet([[2.3, 2.9], [1.75, 0.55]], E(d).c("assoit") - 0.95, 1.9);
/** Jade, restée sur le trottoir, avance vers l'enseigne. */
export const JADE_TIL = (d: Donnees) => trajet([[-9.8, -5.3], [-5.0, -5.5]], E(d).c("tilleuls") - 1.4, 1.75);
export const MARCEL_PART = (d: Donnees) => trajet([[0.05, 1.95], [0.45, 2.8], [0.45, 5.7]], E(d).partir, 2.4, { ry0: 0.44 });
export const DEUX_CHAT = (d: Donnees) => trajet([[-7.2, 4.45], [-2.6, 4.45]], E(d).c("deux") - 0.7, 1.75);
export const DEUX_JADE = (d: Donnees) => trajet([[-7.3, 5.6], [-2.7, 5.6]], E(d).c("deux") - 0.7, 1.75);

// ------------------------------------------------------------------ Les pièces
export type Type = "pion" | "tour" | "cavalier" | "fou" | "dame" | "roi";
export type Piece = { t: Type; n: boolean; i: number; j: number };
const P = (s: string, n: boolean): Piece[] => s.split(" ").map((x) => ({ t: ({ p: "pion", t: "tour", c: "cavalier", f: "fou", d: "dame", r: "roi" } as Record<string, Type>)[x[0]], i: Number(x[1]), j: Number(x[2]), n }));
/** Une partie du soir, à mi-chemin : Albert joue les claires (i petit), son adversaire les foncées. */
export const PARTIE = (): Piece[] => [...P("t00 r04 f05 t07 p10 p11 p26 p17 c22 p33 d13 f25", false), ...P("t70 r74 f75 t77 p60 p61 p54 p66 p67 c52 d63 f53", true)];
/** Le pion que le chat avance, la dame qu'il sacrifie. */
export const PION = { i0: 5, i1: 4, j: 4 }, DAME = { i0: 6, j0: 3, i1: 4, j1: 3 };
export const PARTIE_FIN = (): Piece[] => [...P("t00 r04 p10 p11 p17 c22 p32 f25", false), ...P("r74 t77 p60 p67 f53", true)];

/** Pas réels d'un trajet humain (un son par appui). */
export function pas(j: Trajet, ech = 1): number[] {
  const n = 0.62 * ech * borne(0.72 + 0.13 * j.v, 0.7, 1.55), r: number[] = [];
  let s = n * 0.7;
  for (let T = j.t0; T <= j.t1; T += 1 / 60) if (parcouru(j, T) >= s) { r.push(T); s += n; }
  return r;
}
export { PI, borne, cut, f, fen, k01, lisse, mel, t };
export type { Donnees, V3 };

/**
 * « Règle n°21 : on ne dit pas promis pour rien » (promis) — découpage calé sur les mots, événements nommés, trajets, positions. PUR.
 * LA RÈGLE VISIBLE : une promesse = un fil rouge au poignet. TENDU, il tire (droit, vibrant) ; DÉTENDU, il pend et boucle au sol.
 */
import { cut, dit, f, horloge, t, N, type Donnees } from "../atelier/temps";
import { borne, k01, lisse, mel, type V3 } from "../fleurs/poses";
import { trajet } from "../physique/mouvement";
import { COL, COPINE_Z, FACADE, LINA_Z, SONNETTE_Z, solRue } from "./decors";
export { N, cut, dit, f, t, type Donnees };

export const DECOUPE = [
  ["traine", 0, 0], ["embarquee", 0, 6],
  ["panneau", 1, 0], ["noeud", 1, 7], ["tirent", 1, 11],
  ["promet", 2, 0], ["chaussettes", 2, 8], ["sonne", 2, 13],
  ["salon", 3, 0], ["mardi", 3, 12],
  ["vieux", 4, 0], ["depart", 4, 9],
  ["saisons", 5, 0], ["dort", 5, 8],
  ["coupe", 6, 0], ["non", 6, 6],
  ["attrape", 7, 0], ["renfort", 7, 9], ["ville", 7, 22],
  ["lache", 8, 0], ["mou", 8, 5], ["fini", 8, 12],
  ["rentre", 9, 0], ["bouge", 9, 6], ["glisse", 9, 12], ["retient", 9, 20],
  ["pelote", 10, 0], ["perdu", 10, 7],
  ["calin", 11, 0], ["poignets", 11, 11],
  ["abonne", 12, 0], ["question", 12, 8],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export const H = horloge(DECOUPE);
export type Plan = (typeof DECOUPE)[number][0];
export const ECH = { lina: 0.82, petite: 0.66, papa: 1.05, coiffeur: 1.0, voisin: 0.98, voisine: 0.95, copine: 0.8 };

const calc = (d: Donnees) => {
  const c = Object.fromEntries(DECOUPE.map(([p, s, k]) => [p, cut(d, s, k)])) as Record<Plan, number>;
  const rupture = t(d, 8, 2) + 0.12;
  return {
    c,
    /** panneau : Lina traverse l'image */ passe: c.panneau,
    /** le fil fouette, trois tours, le nœud se serre */ fouet: c.noeud + 0.12, serre: t(d, 1, 10) - 0.05,
    /** l'homme décroche du lampadaire, arrive */ decroche: t(d, 1, 13) - 0.05, arrive: t(d, 1, 17) - 0.02,
    /** le fil entre par la porte, attrape le poignet, tire */ entre: t(d, 2, 1) - 0.08, prend: t(d, 2, 1) + 0.32, sec: t(d, 2, 5) - 0.02, fesses: t(d, 2, 6) + 0.06,
    /** front contre sonnette, la porte s'ouvre */ ding: t(d, 2, 16) + 0.02,
    /** le nouveau fil claque au poignet libre */ clac: t(d, 3, 19) - 0.14,
    /** les deux fils se nouent */ noue: t(d, 4, 17) - 0.02,
    ciseaux: [t(d, 6, 0) - 0.02, t(d, 6, 1) + 0.12, t(d, 6, 5) - 0.12],
    /** elle regarde le fil, le saisit */ saisit: t(d, 7, 7) + 0.02, tire: t(d, 7, 12) - 0.05, coif: t(d, 7, 18) - 0.05, vois: t(d, 7, 21) - 0.02,
    rupture,
    leve: t(d, 8, 10) - 0.1, main: c.fini + 0.35,
    ferme: c.rentre + 1.25, glisseMur: t(d, 9, 4) - 0.1, tic: t(d, 9, 11) + 0.02, part: c.glisse - 0.05, ombre: t(d, 9, 19) + 0.05,
    poignee: c.retient + 0.72, ouvre: c.retient + 1.0,
    court: c.calin - 0.42, contact: c.calin + 0.62, lache: c.calin + 0.12,
    fil22: t(d, 12, 5), encore: t(d, 12, 16),
  };
};
const memo = new WeakMap<Donnees, ReturnType<typeof calc>>();
export const E = (d: Donnees) => { let e = memo.get(d); if (!e) memo.set(d, (e = calc(d))); return e; };
export const seg = (d: Donnees, T: number): Plan => H.seg(d, T);

// ------------------------------------------------------------------ La glissade
export const V_GLISSE = 9.6;
/** Où est Lina quand la corde l'emporte dans la rue. */
export function glissade(d: Donnees, T: number, plan?: Plan): V3 {
  const e = E(d), pl = plan ?? seg(d, T);
  let x = 0.45 + 0.28 * Math.sin(T * 2.6), z = -34 + V_GLISSE * T;
  if (pl === "panneau") { z = -9.5 + V_GLISSE * (T - e.c.panneau); x = 0.95 + 0.14 * Math.sin(T * 2.6); }
  if (pl === "chaussettes") z = -30 + V_GLISSE * (T - e.c.chaussettes);
  return [x, solRue(x, z) + 0.02 + 0.05 * Math.abs(Math.sin(T * 9.7)), z];
}
/** Direction du fil qui tire Lina : il passe SOUS la caméra (image 0), le long de la rue. */
export const DIR_FIL: Record<string, V3> = { traine: [0.16, -0.05, 1], embarquee: [0.01, -0.05, 1], panneau: [0.0, -0.055, 1], chaussettes: [-0.03, -0.05, 1] };
/** Arrivée chez la copine : elle file de biais vers la façade, front le premier. */
export const SONNETTE: V3 = [FACADE - 0.08, solRue(0, SONNETTE_Z) + 1.3, SONNETTE_Z];
export function arrivee(d: Donnees, T: number): { p: V3; ry: number; u: number } {
  const e = E(d), a: V3 = [-1.9, 0, SONNETTE_Z - 1.5], b: V3 = [FACADE - 0.84, 0, SONNETTE_Z], u = borne((T - e.c.sonne + 0.1) / (e.ding - e.c.sonne + 0.1));
  const k = u, x = mel(a[0], b[0], k), z = mel(a[2], b[2], k);
  return { p: [x, solRue(x, z), z], ry: Math.atan2(b[0] - a[0], b[2] - a[2]), u };
}
// ------------------------------------------------------------------ L'homme qui a promis (plan « tirent »)
export const GAMIN: V3 = [-0.8, solRue(0, 1.6), 1.6];
export const POTEAU: V3 = [1.5, solRue(0, -4.6), -4.6];
export function traine(d: Donnees, T: number): { p: V3; k: number } {
  const e = E(d), u = borne((T - e.decroche) / (e.arrive - e.decroche)), k = 1 - (1 - u) ** 1.5, a: V3 = [1.15, 0, -4.3], b: V3 = [0.45, 0, 1.15];
  const x = mel(a[0], b[0], k), z = mel(a[2], b[2], k);
  return { p: [x, solRue(x, z), z], k };
}
// ------------------------------------------------------------------ La file du 24 au soir
/** Le fil part du poignet de Lina vers le col ; les autres le tiennent derrière elle, en descendant la rue. */
export const FILE_X = -0.15, LINA_F: V3 = [FILE_X + 0.42, solRue(0, 0), 0];
/** Hauteur du fil dans la file (au-dessus de la rue). */
export const H_FIL = 1.12;
export const filFile = (z: number): V3 => [FILE_X, solRue(0, z) + H_FIL, z];
/** Point du fil entre la file (z ≤ 0) et le col : droit. */
export const DEVANT: V3 = filFile(-0.9);
export const versCol = (u: number): V3 => [mel(DEVANT[0], COL[0], u), mel(DEVANT[1], COL[1], u), mel(DEVANT[2], COL[2], u)];
/** Temps vécu depuis la rupture : 0,16 s à vitesse réelle, puis ralenti ×0,42. */
export const vecu = (d: Donnees, T: number): number => { const u = T - E(d).rupture; return u <= 0.16 ? u : 0.16 + (u - 0.16) * 0.5; };
export const COURSE_COIF = (d: Donnees) => trajet([[1.75, 9.0], [1.35, 5.4], [FILE_X - 0.42, 1.55]], E(d).c.renfort - 0.1, 5, { ryFin: Math.PI, arrivee: E(d).coif });
export const COURSE_VOIS = (d: Donnees) => trajet([[-2.1, 8.5], [-1.2, 5.8], [FILE_X + 0.42, 3.05]], E(d).c.renfort + 0.35, 5, { ryFin: Math.PI, arrivee: E(d).vois });
// ------------------------------------------------------------------ La maison, la nuit
export const ASSISE_NUIT: V3 = [0.55, 0, 2.35];
export const RENTRE = (d: Donnees) => trajet([[0.1, -1.55], [0.3, 0.3], [ASSISE_NUIT[0], ASSISE_NUIT[2]]], E(d).c.rentre - 0.25, 1.9, { ryFin: Math.PI + 0.1, arrivee: E(d).c.rentre + 1.9 });
/** Papa sur le seuil ; l'endroit du câlin. */
export const PAPA_P: V3 = [0.02, 0, -1.72], CALIN_L: V3 = [0.1, 0, -0.72];
export { COPINE_Z, LINA_Z, k01, lisse };

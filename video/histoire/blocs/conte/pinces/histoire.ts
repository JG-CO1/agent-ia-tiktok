/**
 * « Gaston » (pinces) — PUR : découpage calé sur les mots, instants des gestes, trajectoires, position de la pince, temps ralenti de l'explosion,
 * tas de peluches (chaque peluche part de la machine et retombe EXACTEMENT à sa place dans la montagne).
 * Repères : la machine est à l'origine (vitres à x = ± 1,6 et z = ± 1,4, plancher à 0,95) ; +z = devant (joystick, trappe) ; la grande roue est en −z.
 */
import { PI, alea, borne, fen, k01, lisse, mel, type V3 } from "../fleurs/poses";
import { cut, f, horloge, t, type Donnees } from "../atelier/temps";
import { parcouru, trajet } from "../physique/mouvement";

export const DECOUPE = [
  ["dedans", 0, 0], ["colle", 0, 9], ["foire", 1, 0], ["telephone", 1, 10],
  ["vitre", 2, 0], ["pleurePas", 2, 8], ["chut", 2, 14], ["creuse", 3, 0], ["cherche", 3, 5],
  ["forain", 4, 0], ["meme", 4, 8], ["tirelire", 5, 0], ["rienVu", 5, 5],
  ["piece", 6, 0], ["joue", 6, 7], ["descend", 7, 0], ["chope", 7, 3], ["allez", 7, 11],
  ["boum", 8, 0], ["partout", 9, 0], ["lui", 9, 4], ["oreille", 9, 15], ["gaston", 9, 18],
  ["vendu", 10, 0], ["deuxEuros", 10, 11], ["pourquoi", 11, 0], ["nuit", 11, 14], ["dormais", 11, 17],
  ["calin", 12, 0], ["eteint", 12, 7], ["milieu", 12, 14], ["question", 13, 0],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export const H = horloge(DECOUPE);
export type Plan = (typeof DECOUPE)[number][0];

// ------------------------------------------------------------------ La machine
export const MX = 1.6, MZ = 1.4, PLANCHER = 0.95, VITRE_H = 4.95, RAIL = 4.76;
export const JOY: V3 = [1.02, 1.3, 1.78], FENTE: V3 = [1.34, 1.42, 1.56], TRAPPE = { x: -0.95, l: 1.1, y0: 0.1, y1: 0.86 };
/** Banc où Lenny regarde son téléphone. */
export const BANC = { x: -1.7, z: 5.6, ry: -0.25 };
export const CAISSE = { x: 1.22, z: 2.42, h: 0.52 };

// ------------------------------------------------------------------ Instants
const calc = (d: Donnees) => {
  const c = (n: Plan) => H.bornes(d, n)[0];
  const chope = t(d, 7, 5) - 0.02, monte = t(d, 7, 9) - 0.05, boum = t(d, 8, 4) - 0.1;
  return {
    c, dedans: t(d, 0, 9),
    /** foire : ils marchent, Malo lâche la main */ lache: t(d, 1, 4) - 0.1,
    /** téléphone : Malo se penche dans la trappe */ plonge: t(d, 1, 12) - 0.1,
    retourne: t(d, 2, 0) + 0.12, tombe: t(d, 2, 1) + 0.25, vitre: t(d, 2, 3) - 0.08,
    toc: [t(d, 2, 9), t(d, 2, 9) + 0.22, t(d, 2, 12) - 0.02, t(d, 2, 12) + 0.2, t(d, 2, 13) + 0.05],
    moufle: t(d, 2, 15) + 0.1, chut: t(d, 2, 18), finChut: f(d, 2, 18),
    /** le même : la pince lâche */ lacheG: t(d, 4, 16) + 0.05,
    pieces: [c("tirelire") + 0.22, c("tirelire") + 0.78, c("tirelire") + 1.36],
    ouvreMain: c("piece") + 0.5, seule: t(d, 6, 5), glisse: c("joue") + 0.35, joystick: t(d, 6, 10) - 0.15,
    chope, monte, boum, allez: [t(d, 7, 11), t(d, 7, 12) - 0.03, t(d, 7, 13) + 0.12], craque: c("boum") + 0.12,
    couine: t(d, 9, 2) + 0.15, sort: t(d, 9, 6), tend: t(d, 9, 9) - 0.15, oreille: t(d, 9, 15), comprend: t(d, 9, 19) - 0.25,
    pose: t(d, 10, 5) + 0.05, euros: t(d, 10, 11), grand: t(d, 10, 13) - 0.1, prend: t(d, 10, 7),
    parceQue: t(d, 11, 9), donne: t(d, 11, 17) + 0.1, serre: t(d, 12, 3) - 0.1, noir: t(d, 12, 11) + 0.1, dort: t(d, 12, 22) - 0.1,
  };
};
const memo = new WeakMap<Donnees, ReturnType<typeof calc>>();
export const E = (d: Donnees) => { let e = memo.get(d); if (!e) memo.set(d, (e = calc(d))); return e; };

// ------------------------------------------------------------------ Le temps qui ralentit
const J = (u: number, a: number, w: number) => { const x = (u - a) / w; return u <= a ? 0 : x < 1 ? w * (x ** 3 - x ** 4 / 2) : w * 0.5 + (u - a - w); };
/** Secondes « vécues » depuis l'explosion : 0,16 s à vitesse réelle, puis ralenti × 0,3. Négatif avant. */
export const vecu = (d: Donnees, T: number): number => { const u = T - E(d).boum; return u < 0 ? u : u - 0.7 * J(u, 0.16, 0.2); };

// ------------------------------------------------------------------ Les peluches
export type Pel = { k: number; c: number; e: number; p0: V3; p1: V3; r: V3; tf: number; h: number; t0: number };
/** Hauteur de la montagne au point (x, z). */
export const tas = (x: number, z: number): number => 1.12 * Math.exp(-(((x - 0.05) / 1.9) ** 2 + ((z - 2.55) / 1.45) ** 2)) + 0.42 * Math.exp(-((x / 3.4) ** 2 + ((z - 3.6) / 2.6) ** 2));
export const NB_PEL = 236;
export const PELS: Pel[] = Array.from({ length: NB_PEL }, (_, i) => {
  // la densité suit la montagne : tirage par rejet, semé
  let x = 0, z = 0, q = 0;
  for (let k = 0; k < 40; k++) {
    x = (alea(i * 7 + k * 131) - 0.5) * 8.6; z = 1.5 + alea(i * 11 + k * 97) * 6.2; q = tas(x, z);
    if (alea(i * 13 + k * 71) < 0.1 + q * 0.95) break;
  }
  const e = 0.5 + 0.26 * alea(i * 17), y = q * Math.sqrt(alea(i * 19)) * 0.95;
  const p0: V3 = [(alea(i * 23) - 0.5) * 2.5, 1.15 + 1.1 * alea(i * 29), (alea(i * 31) - 0.5) * 2.1];
  const l = Math.hypot(x - p0[0], z - p0[2]);
  return { k: Math.floor(alea(i * 37) * 6), c: i, e, p0, p1: [x, y, z], r: [(alea(i * 41) - 0.5) * 2.4, alea(i * 43) * 6.28, (alea(i * 47) - 0.5) * 2.2], tf: 0.62 + 0.1 * l + 0.16 * alea(i * 53), h: 0.9 + 1.7 * alea(i * 59) ** 1.3, t0: 0.06 * alea(i * 61) };
});
/** Peluche i, `s` secondes vécues après l'explosion : position et rotation. */
export function volPel(q: Pel, s: number): { p: V3; r: V3 } {
  const u = borne((s - q.t0) / q.tf);
  const x = 1 - (1 - u) ** 1.25; // le souffle part fort
  return { p: [mel(q.p0[0], q.p1[0], x), mel(q.p0[1], q.p1[1], u) + 4 * q.h * u * (1 - u), mel(q.p0[2], q.p1[2], x)], r: [q.r[0] + (1 - u) * 6 * (alea(q.c) - 0.4), q.r[1] + (1 - u) * 5 * (alea(q.c * 3) - 0.5), q.r[2] + (1 - u) * 6 * (alea(q.c * 5) - 0.5)] };
}

// ------------------------------------------------------------------ La pince
export type EtatPince = { x: number; z: number; /** hauteur du moyeu */ y: number; /** 0 fermée … 1 ouverte */ ouv: number; /** balancement */ bal: number; tremble: number };
export const MALO_C: V3 = [0, PLANCHER, 0.1];
/** Hauteur gagnée par Malo quand la pince le tire. */
export function levee(d: Donnees, T: number): number {
  const e = E(d);
  if (T < e.monte) return 0.05 * k01(T, e.chope + 0.1, e.chope + 0.22);
  const k = k01(T, e.monte, e.monte + 1.0);
  return 0.05 + 0.75 * k + 0.12 * k01(T, e.c("allez"), e.boum) + 0.018 * Math.sin(T * 41) * k01(T, e.c("allez"), e.boum);
}
/** Écart pointe de capuche → moyeu de la pince fermée. */
export const PRISE = 0.52, HAUT_CAPUCHE = 1.98;
export function pinceA(d: Donnees, T: number): EtatPince {
  const e = E(d), pl = H.seg(d, T);
  const cap = MALO_C[1] + HAUT_CAPUCHE;
  switch (pl) {
    case "dedans": { const u = (T * 1.25) % 1; return { x: 0.45, z: -0.12, y: 3.62 - 0.2 * Math.sin(PI * u) - 0.05 * Math.sin(T * 7), ouv: 0.8 + 0.2 * Math.sin(T * 9), bal: 0.07 * Math.sin(T * 5), tremble: 0 }; }
    case "colle": return { x: 0.3 + 0.12 * Math.sin(T * 2), z: 0, y: 3.62, ouv: 0.75, bal: 0.05 * Math.sin(T * 4), tremble: 0 };
    case "meme": { // l'autre soir : elle remonte Gaston, et le lâche
      const [a] = H.bornes(d, "meme"), k = k01(T, a - 0.3, e.lacheG - 0.25);
      return { x: 0.25, z: 0.55, y: mel(2.8, 3.35, k), ouv: k01(T, e.lacheG - 0.03, e.lacheG + 0.12), bal: 0.06 * Math.sin(T * 4.3), tremble: 0 };
    }
    case "tirelire": case "rienVu": return { x: 0.5 * Math.sin(T * 1.1), z: 0.1, y: 3.5, ouv: 0.7, bal: 0.03 * Math.sin(T * 3), tremble: 0 };
    case "joue": { const k = k01(T, e.joystick, e.joystick + 0.9); return { x: mel(-0.6, 0, k), z: mel(-0.4, 0.1, k), y: 3.7, ouv: 0.85, bal: 0.12 * Math.sin((T - e.joystick) * 6) * fen(T, e.joystick, e.joystick + 0.1, e.joystick + 0.9, e.joystick + 1.6), tremble: 0 }; }
    case "descend": case "chope": case "allez": case "boum": {
      const a = e.c("descend"), k = lisse(borne((T - a - 0.15) / (e.chope - a - 0.2)));
      const y = mel(3.72, cap + PRISE - 0.02, k) + levee(d, T);
      return { x: MALO_C[0], z: MALO_C[2], y, ouv: 0.95 * (1 - k01(T, e.chope - 0.06, e.chope + 0.08)), bal: 0.04 * Math.sin(T * 3.7) * (1 - k) + 0.02 * Math.sin(T * 6) * k01(T, e.monte, e.monte + 0.5), tremble: k01(T, e.c("allez"), e.boum) };
    }
    // elle s'est arrêtée juste au-dessus de sa capuche
    case "vitre": case "pleurePas": case "chut": return { x: 0.1, z: 0.55, y: 3.74 - 0.03 * Math.sin(T * 1.7), ouv: 0.85, bal: 0.05 * Math.sin(T * 2.2), tremble: 0 };
    default: return { x: -0.5, z: -0.35, y: 3.75, ouv: 0.7, bal: 0.025 * Math.sin(T * 2.2), tremble: 0 };
  }
}

// ------------------------------------------------------------------ Trajets
/** Arrivée à la fête : Lenny le nez dans son téléphone, Malo du côté de la machine. */
export const LENNY_FOIRE = (d: Donnees) => trajet([[-4.35, -8.4], [-3.75, -0.7]], E(d).c("foire") - 0.7, 2.35, { ryFin: 0.1 });
export const MALO_FOIRE = (d: Donnees) => trajet([[-2.9, -8.35], [-2.3, -0.62]], E(d).c("foire") - 0.7, 2.35, { ryFin: 1.15 });
/** Il file vers la trappe pendant que Lenny regarde son écran. */
export const MALO_FILE = (d: Donnees) => trajet([[-2.5, 0.6], [-2.35, 2.35], [-1.3, 2.75], [-0.95, 2.05]], E(d).c("telephone") - 0.5, 2.1, { ryFin: PI, arrivee: E(d).plonge - 0.05 });
/** Le forain sort de sa cabine. */
export const FORAIN_VIENT = (d: Donnees) => trajet([[3.4, 2.9], [1.0, 3.45]], E(d).c("forain") - 0.75, 2.4, { ryFin: -0.72 });
/** Pas d'un trajet (un son par appui). */
export function pas(j: ReturnType<typeof trajet>, ech = 1): number[] {
  const n = 0.62 * ech * borne(0.72 + 0.13 * j.v, 0.7, 1.55), r: number[] = [];
  let s = n * 0.7;
  for (let T = j.t0; T <= j.t1; T += 1 / 60) if (parcouru(j, T) >= s) { r.push(T); s += n; }
  return r;
}
export { PI };

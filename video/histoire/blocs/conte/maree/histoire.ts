/**
 * « La mer a sonné » (maree, règle n°25) — PUR : découpage calé sur les mots, instants des gestes, géographie de la ville.
 * VILLE : la porte de Lila est à l'origine, dans le mur z = 0 ; −z = son entrée ; +z = le trottoir, la rue qui descend, puis la plage et la mer jusqu'à
 * l'horizon. Vu de l'intérieur (caméra vers +z), la DROITE de l'image est −x. PLAGE : le bord de l'eau est vers z = 2, le large vers +z. 1 u ≈ 0,6 m.
 */
import { PI, alea, borne, fen, k01, lisse, mel, type V3 } from "../fleurs/poses";
import { f, horloge, t, type Donnees } from "../atelier/temps";

export const DECOUPE = [
  ["sonne", 0, 0], ["doigt", 0, 4], ["voulait", 0, 7], ["regle", 1, 0], ["caillou", 1, 7], ["remonte", 1, 17], ["chez", 1, 21],
  ["baskets", 2, 0], ["parquet", 2, 10], ["boulangere", 3, 0], ["queue", 3, 8], ["monde", 3, 15],
  ["pris", 4, 0], ["mamie", 4, 8], ["jamais", 4, 19], ["oreille", 4, 24],
  ["rends", 5, 0], ["part", 5, 5], ["goutte", 5, 11], ["bouteille", 6, 0], ["ecriture", 6, 9], ["sixans", 6, 12],
  ["jetee", 7, 0], ["pousser", 7, 8], ["jure", 8, 0], ["poussee", 8, 4], ["derriere", 9, 0], ["fauteuil", 9, 5], ["entrer", 9, 11],
  ["petite", 10, 0], ["serre", 10, 6], ["abonne", 11, 0], ["demain", 11, 5], ["question", 11, 8],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export const H = horloge(DECOUPE);
export type Plan = (typeof DECOUPE)[number][0];
export type { Donnees };

// ------------------------------------------------------------------ La ville
/** Porte de Lila : demi-largeur et hauteur de l'ouverture. */
export const PX = 1.3, PY = 4.0;
/** Tailles : Lila (11 ans), Lila à six ans, mamie. */
export const EL = 0.82, EL6 = 0.6, EM = 0.76;
/** Niveau de la mer et début de l'eau, vus de la rue. */
export const YMER = -4.3, ZMER = 41;
/** Pente de la rue : plate devant la maison, puis elle descend jusqu'à la plage. */
export const Z0 = 7, Z1 = 30, PENTE = 0.14;
export function solVille(x: number, z: number): number {
  if (z < 3.2) return 0;
  if (z < Z0) return -0.1;
  const y = -0.1 - PENTE * (Math.min(z, Z1) - Z0);
  if (z <= Z1) return Math.abs(x) > 2.5 && Math.abs(x) < 4.2 ? y + 0.1 : y;
  return Math.max(YMER - 0.6, y - 0.075 * (z - Z1));
}
/** Où se tient la mer quand elle est à la porte (dehors, sur le paillasson) ; et un pas plus loin. */
export const PAILLASSON: V3 = [0, 0, 1.15];
/** La cloche de bord, sous le linteau. */
export const CLOCHE: V3 = [-0.86, 3.5, 0.5];

// ------------------------------------------------------------------ Instants
const calc = (d: Donnees) => {
  const c = (n: Plan) => H.bornes(d, n)[0];
  return {
    c, fin: d.fin,
    ding: 0, ding2: t(d, 0, 4) + 0.02,
    /** l'enfant prend le galet, la mer lui tape sur l'épaule, il repose */ ramasse: c("caillou") + 0.12, tape: t(d, 1, 9) + 0.1, repose: t(d, 1, 15) - 0.1, merci: t(d, 1, 16) + 0.15,
    montre: t(d, 1, 1) - 0.1, chezToi: t(d, 1, 21),
    vide: t(d, 2, 6) - 0.15, crie: t(d, 2, 10), crie2: t(d, 2, 12),
    galet: t(d, 3, 7) - 0.1, ticket: t(d, 3, 11), poisson: c("monde") + 0.35,
    ouvre: t(d, 4, 4) - 0.25, combine: t(d, 4, 13), baisse: t(d, 4, 20), porte: t(d, 4, 26) - 0.35, ecoute: t(d, 4, 28),
    sort: t(d, 5, 1) - 0.1, tiens: t(d, 5, 3) - 0.1, pardon: t(d, 5, 4) - 0.08, prend: t(d, 5, 4) + 0.22, salut: t(d, 5, 6), pas: t(d, 5, 10),
    plocs: [t(d, 5, 11) + 0.1, t(d, 5, 13) + 0.05, t(d, 5, 15) + 0.05, t(d, 5, 15) + 0.62],
    monte: c("bouteille") + 0.12, tend: t(d, 6, 2) + 0.1, saisit: t(d, 6, 4) + 0.12, lettre: t(d, 6, 7), leve: t(d, 6, 15) - 0.1,
    jette: t(d, 7, 1) - 0.05, pousse: t(d, 7, 10) - 0.15, plait: t(d, 7, 11) - 0.05,
    /** la mer prend son souffle, puis s'ouvre */ souffle: t(d, 8, 2) - 0.2, ouvreMer: t(d, 8, 4) + 0.02, fend: t(d, 8, 6) - 0.12,
    vue: t(d, 9, 3), eh: t(d, 9, 11), entre: t(d, 9, 15),
    mesure: t(d, 10, 2) - 0.1, serre: t(d, 10, 7) - 0.25, souleve: t(d, 10, 9) - 0.1, larme: t(d, 10, 10) + 0.1,
    salue: c("abonne") + 0.15, voile: t(d, 11, 7) - 0.15, gateau: t(d, 11, 11) - 0.1, prendG: t(d, 11, 14), croque: t(d, 11, 17),
    regarde: t(d, 11, 9) - 0.1,
  };
};
const memo = new WeakMap<Donnees, ReturnType<typeof calc>>();
export const E = (d: Donnees) => { let e = memo.get(d); if (!e) memo.set(d, (e = calc(d))); return e; };

/** Balancement de la cloche (radians). */
export function cloche(d: Donnees, T: number): number {
  const e = E(d); let a = 0;
  if (H.seg(d, T) === "sonne" || H.seg(d, T) === "doigt" || H.seg(d, T) === "voulait") for (const t0 of [-0.12, e.ding2 - 0.05]) if (T >= t0) a = 0.75 * Math.exp(-(T - t0) / 0.9) * Math.sin((T - t0) * 11.5 + 0.6);
  return a;
}
// ------------------------------------------------------------------ La mer s'ouvre
/** Ouverture : `haut` 0..1 (la mer se dresse), `w` = demi-largeur du passage (u). */
export function ouverture(d: Donnees, T: number): { haut: number; w: number } {
  const e = E(d);
  if (T < e.ouvreMer) return { haut: 0, w: 0 };
  return { haut: k01(T, e.ouvreMer + 0.02, e.ouvreMer + 0.75), w: 8.2 * lisse(borne((T - e.fend + 0.12) / 1.15)) };
}
/** Hauteur des murs d'eau, et z de leur entrée (au bout de la rue). */
export const HMUR = 27, ZMUR = 33;
/** Mamie dans son fauteuil : sa place sur le chemin de sable. */
export function trajetMamie(d: Donnees, T: number): V3 {
  const a = H.bornes(d, "derriere")[0], b = H.bornes(d, "entrer")[0], u = borne((T - a) / (b - a));
  const z = mel(74, 40, u) - 1.2 * Math.sin(u * PI);
  return [0.5 * Math.sin(T * 0.9), YMER - 0.1 + 0.62 + 0.14 * Math.sin(T * 2.6), z];
}
export { PI, alea, borne, f, fen, k01, lisse, mel, t };
export type { V3 };

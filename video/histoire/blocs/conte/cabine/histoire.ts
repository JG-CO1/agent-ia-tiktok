/**
 * « Cabine » — PUR : découpage calé sur les mots, instants des gestes et des flashs, dimensions de la cabine photo, vol des bandes de photos.
 * Repères : le tabouret est à l'origine ; +z = la vitre noire (objectif, monnayeur, fente) ; −z = le rideau rouge du fond, et la cachette d'Enzo derrière ;
 * le petit rideau d'entrée est du côté −x, ouvert sur le hall de la gare. 1 u ≈ 0,6 m.
 */
import { PI, alea, borne, fen, k01, lisse, mel, type V3 } from "../fleurs/poses";
import { cut, f, horloge, t, type Donnees } from "../atelier/temps";

export const DECOUPE = [
  ["fente", 0, 0], ["deux", 0, 5], ["jure", 1, 0], ["enzo", 1, 11], ["bornes", 2, 0], ["separes", 2, 8], ["canape", 2, 14], ["tele", 2, 21],
  ["anniv", 3, 0], ["avant", 3, 5], ["fesse", 3, 15], ["chacun", 3, 19], ["euros", 4, 0], ["flash1", 4, 3], ["coucou", 4, 12],
  ["piece", 5, 0], ["flashs", 5, 6], ["bande", 6, 0], ["syllabes", 6, 11], ["retourne", 7, 0], ["rideau", 8, 0], ["sous", 8, 5],
  ["pousse", 9, 0], ["depuis", 10, 0], ["fou", 10, 4], ["cache", 10, 8], ["train", 10, 10], ["tabouret", 10, 15],
  ["dehors", 11, 0], ["memeGare", 11, 6], ["quatre", 12, 0], ["question", 13, 0],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export const H = horloge(DECOUPE);
export type Plan = (typeof DECOUPE)[number][0];

// ------------------------------------------------------------------ La cabine
export const CX = 1.3, ZR = -1.0, ZF = -2.3, ZV = 1.4, HC = 3.3, SIEGE = 0.62, BAS_R = 0.62, HAUT_R = 3.02;
/** Entrée (côté −x) : ouverture en z, rideau court. */
export const ENT = { z0: -0.93, z1: 0.93, bas: 1.02, haut: 2.72 };
/** Cachette d'Enzo derrière le rideau. */
export const CACHE: V3 = [0.6, 0, -1.46];
/** Taille des jumeaux, du père, de la mère. */
export const EJ = 0.8, EP = 1.02, EM = 0.95;
/** Fente du monnayeur (dessus d'un petit boîtier, à la droite de Léo) ; `MONNAIE_V` : celui du panneau de la vitre. */
export const MONNAIE: V3 = [-0.46, 1.42, 0.62], MONNAIE_V: V3 = [-1.05, 1.42, ZV - 0.13];

// ------------------------------------------------------------------ Instants
const calc = (d: Donnees) => {
  const c = (n: Plan) => H.bornes(d, n)[0];
  const quatre = [6, 7, 8, 9].map((k) => t(d, 5, k) + 0.06);
  const syl = [11, 12, 13, 14].map((k) => t(d, 6, k) - 0.08);
  const boum = c("depuis") + 0.12;
  return {
    c, fin: d.fin,
    /** Léo retourne la bande vers nous */ montre: t(d, 1, 2) - 0.12, approche: t(d, 1, 4) + 0.1,
    panneau: t(d, 2, 5) - 0.1, fend: t(d, 2, 11) + 0.1, lache: t(d, 2, 19) - 0.05, tele: t(d, 2, 25), loin: t(d, 2, 27),
    eclat: t(d, 3, 20) - 0.05, rire: t(d, 3, 21) + 0.1, doux: [t(d, 3, 9) + 0.1, t(d, 3, 12) + 0.15],
    piece: t(d, 4, 2) + 0.12,
    flash1: c("flash1") + 0.42, prend: t(d, 4, 6) - 0.1, bouge: t(d, 4, 11) - 0.05,
    derniere: t(d, 5, 4) - 0.1, serre: t(d, 5, 5) + 0.35,
    quatre, sortB: c("bande") + 0.1, attrape: t(d, 6, 4) - 0.1, syl,
    ose: t(d, 7, 0) + 0.25, tourne: t(d, 8, 0) - 0.05, sous: t(d, 8, 6), chaussures: t(d, 8, 10) - 0.1, miennes: t(d, 8, 12) - 0.2,
    ouvre: c("pousse") + 0.02, fesse: cut(d, 9, 1), calin: f(d, 9, 4) - 0.14, boum,
    rafale: Array.from({ length: 13 }, (_, i) => boum + i * 0.17),
    cacheFlash: t(d, 10, 9) + 0.05, leve: c("dehors") + 0.12, papa: t(d, 11, 3), maman: t(d, 11, 5), endroit: t(d, 11, 10),
    flash4: t(d, 12, 4) - 0.05, sort4: t(d, 12, 6), quatre4: t(d, 12, 11), regard: t(d, 13, 1),
  };
};
const memo = new WeakMap<Donnees, ReturnType<typeof calc>>();
export const E = (d: Donnees) => { let e = memo.get(d); if (!e) memo.set(d, (e = calc(d))); return e; };

/** Flash de la cabine 0..1 : montée d'une image, traîne de 0,25 s. */
const eclair = (T: number, t0: number, q = 0.24) => (T < t0 - 0.02 || T > t0 + q * 3 ? 0 : T < t0 ? 1 : Math.exp(-Math.max(0, T - t0 - 0.03) / (q * 0.24)));
export function flash(d: Donnees, T: number): number {
  const e = E(d), pl = H.seg(d, T);
  let k = 0;
  if (pl === "chacun") k = eclair(T, e.rire + 0.25, 0.3);
  else if (pl === "avant") for (const x of e.doux) k = Math.max(k, eclair(T, x));
  else if (pl === "flash1") k = eclair(T, e.flash1, 0.3);
  else if (pl === "flashs") for (const x of e.quatre) k = Math.max(k, eclair(T, x, 0.22));
  else if (pl === "depuis" || pl === "fou") for (let i = 0; i < e.rafale.length; i += 3) k = Math.max(k, 0.75 * eclair(T, e.rafale[i], 0.26)); // un éclair sur trois se voit (2 par seconde) : jamais plus de 3 par seconde à l'image, personnes photosensibles ; les déclics, eux, gardent leur rythme
  else if (pl === "cache") k = eclair(T, e.cacheFlash, 0.26);
  else if (pl === "quatre") k = eclair(T, e.flash4, 0.3);
  return k;
}
/** Le rideau du fond bouge d'un rien AVANT chaque flash (la vraie explication, visible au deuxième visionnage). */
export function fremit(d: Donnees, T: number): number {
  const e = E(d), pl = H.seg(d, T);
  if (pl === "flash1") return fen(T, e.flash1 - 0.36, e.flash1 - 0.16, e.flash1 + 0.05, e.flash1 + 0.5);
  if (pl === "flashs") { let k = 0; for (const x of e.quatre) k = Math.max(k, fen(T, x - 0.3, x - 0.12, x + 0.05, x + 0.28)); return k; }
  if (pl === "retourne") return 0.35 + 0.35 * Math.sin((T - e.ose) * 3.2) ** 2;
  if (pl === "rideau" || pl === "sous") return 0.25;
  return 0;
}

// ------------------------------------------------------------------ La bande de photos
export const PH = 0.3, PAS_PH = 0.318, L_BANDE = 0.34, H_BANDE = 4 * PAS_PH + 0.022;
/** Centre de la photo i dans le repère de la bande (origine : milieu du bord haut). */
export const photoY = (i: number) => -(0.022 + PH / 2 + i * PAS_PH);

// ------------------------------------------------------------------ Le tourbillon
export type Vol = { p: V3; r: V3; vu: boolean };
export const NB_VOL = 260;
/** Bande i, `u` secondes après l'emballement : elle jaillit du haut de la cabine, tourne en spirale dans le hall, puis retombe en se balançant. */
export function volBande(i: number, u: number): Vol {
  const n = 0.012 * i + 0.05 * alea(i * 3); // sortie étalée sur ~3 s
  const s = u - n;
  if (s <= 0) return { p: [0, -50, 0], r: [0, 0, 0], vu: false };
  const a0 = alea(i * 7) * 2 * PI, dir = 1, R = 1.0 + 6.4 * Math.sqrt(alea(i * 11)), top = 4.4 + 3.2 * alea(i * 13);
  const k = 1 - Math.exp(-s / 0.55), a = a0 + dir * (2.6 * (1 - Math.exp(-s / 1.1)) + 0.35 * s) * (1.6 - R / 9);
  const chute = Math.max(0, s - 1.3) * (0.42 + 0.3 * alea(i * 17));
  const y = Math.max(0.03, mel(HC, top, k) + 0.35 * Math.sin(s * 2 + i) - chute);
  const cx = mel(0, -2.6, k), x = cx + Math.cos(a) * R * k, z = Math.sin(a) * R * k;
  const pose = y <= 0.031 ? 1 : 0, w = s * (2.2 + 2.6 * alea(i * 19));
  return { p: [x, y, z], r: pose ? [-PI / 2, 0, i] : [0.9 * Math.sin(w + i), w * 0.8 + i, 0.8 * Math.cos(w * 0.9 + i * 2)], vu: true };
}
/** Pluie de photos continue autour de `c` (après l'emballement) : chute lente, balancée. */
export function pluieBande(i: number, T: number, c: V3, s: V3, v = 0.75): { p: V3; r: V3 } {
  const w = v * (0.75 + 0.5 * alea(i * 5)), y = c[1] + s[1] / 2 - ((alea(i * 3) * s[1] + T * w) % s[1]), b = T * (1.1 + alea(i * 7)) + i;
  return { p: [c[0] + (alea(i * 11) - 0.5) * s[0] + 0.28 * Math.sin(b), y, c[2] + (alea(i * 13) - 0.5) * s[2] + 0.22 * Math.cos(b * 0.8)], r: [0.75 * Math.sin(b), b * 0.7 + i, 0.7 * Math.cos(b * 1.1)] };
}

// ------------------------------------------------------------------ La maquette qui se fend
/** Écart de chaque moitié de la maison (u), et angle du gâteau qu'on ouvre. */
export function ecart(d: Donnees, T: number): { g: number; d: number; a: number } {
  const e = E(d), a = 0.34 * k01(T, e.fend, e.fend + 0.35) + 0.3 * lisse(borne((T - e.fend - 0.35) / 1.6));
  const u = Math.max(0, T - e.lache + 0.35), w = Math.max(0, T - e.tele + 0.1);
  return { g: a + 0.62 * u * Math.min(1, u / 0.9), d: a + 0.5 * w * Math.min(1, w / 0.9), a: 0.05 * k01(T, e.fend, e.fend + 0.3) * (1 - k01(T, e.fend + 0.5, e.fend + 1.1)) };
}
export { PI };

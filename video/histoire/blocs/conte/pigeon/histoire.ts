/**
 * « Dans ma ville, tout le monde a un pigeon sur la tête… sauf moi » (humour-pigeon) — le TEMPS : découpage calé sur les mots, événements nommés,
 * positions et trajets. PUR (aucun DOM). Indices des mots : `npx tsx scripts/mots.ts humour-pigeon`.
 */
import { f, horloge, t, type Donnees } from "../atelier/temps";
import { trajet, type Trajet } from "../physique/mouvement";
import type { V3 } from "../fleurs/poses";
export { bavarde, dit, f, N, t, type Donnees } from "../atelier/temps";

export const DECOUPE = [
  ["s1p1", 0, 0], ["s1p2", 0, 11],
  ["s2p1", 1, 0], ["s2p2", 1, 12], ["s2p3", 1, 19],
  ["s3p1", 2, 0], ["s3p2", 2, 5], ["s3p3", 2, 12], ["s3p4", 2, 18],
  ["s4p1", 3, 0], ["s4p2", 3, 6], ["s4p3", 3, 15], ["s4p4", 3, 18],
  ["s5p1", 4, 0], ["s5p2", 4, 9], ["s5p3", 4, 18],
  ["s6p1", 5, 0], ["s6p2", 5, 5], ["s6p3", 5, 13], ["s6p4", 5, 16], ["s6p5", 5, 23],
  ["s7p1", 6, 0], ["s7p2", 6, 10], ["s7p3", 6, 13],
  ["s8p1", 7, 0], ["s8p2", 7, 4], ["s8p3", 7, 7],
  ["s9p1", 8, 0], ["s9p2", 8, 7],
  ["s10p1", 9, 0], ["s10p2", 9, 8],
  ["s11p1", 10, 0],
] as const;
export const H = horloge(DECOUPE);
export type Plan = (typeof DECOUPE)[number][0];
export type Lieu = "rue" | "boulangerie" | "bureau" | "terrasse" | "ruelle" | "place" | "geant";
export function lieuDe(d: Donnees, T: number): Lieu {
  const p = H.seg(d, T), s = Number(p.slice(1, p.indexOf("p")));
  return s <= 2 || p === "s6p1" ? "rue" : s === 3 ? "boulangerie" : s === 4 ? "bureau" : s === 5 ? "terrasse" : s === 6 ? "ruelle" : s <= 9 ? "place" : "geant";
}

// ------------------------------------------------------------------ Événements (s)
export type Ev = ReturnType<typeof calcul>;
const memo = new WeakMap<Donnees, Ev>();
export const E = (d: Donnees): Ev => memo.get(d) ?? (memo.set(d, calcul(d)), memo.get(d)!);
function calcul(d: Donnees) {
  const c = (p: Plan) => H.bornes(d, p)[0];
  const coin = t(d, 6, 13) - 1.0;
  return {
    c,
    /** « ?! » : tous les pigeons penchent la tête ensemble */ penche: t(d, 0, 10) - 0.05,
    /** Inès regarde Enzo de haut en bas */ toise: c("s1p2") + 0.12,
    /** le pigeon tourne la tête, son humain change de route */ vire: c("s2p2") + 0.42,
    /** la plume se pose sur la tête d'Enzo, puis repart */ plumeA: t(d, 1, 22) - 0.1, plumeB: t(d, 1, 25) + 0.25, cheveux: t(d, 1, 24),
    /** messe basse à l'oreille de la boulangère */ murmure: t(d, 2, 6) - 0.15, ah: t(d, 2, 8), non: t(d, 2, 9),
    biscotte: t(d, 2, 18),
    tourneCV: t(d, 3, 1), etAlors: t(d, 3, 10), tampon: t(d, 3, 21) + 0.1,
    /** Jean-Claude surgit au-dessus du bouquet */ trois: t(d, 4, 8) - 0.06, pan: t(d, 4, 12) - 0.05, frite: t(d, 4, 14) - 0.1, avale: t(d, 4, 17) + 0.12,
    refus: c("s6p1") + 1.05, manteau: t(d, 5, 13) + 0.02, torchon: t(d, 5, 16) + 0.15, prix: t(d, 5, 20), donne: t(d, 5, 27) + 0.1, prend: t(d, 5, 28) + 0.18,
    coin, fouet: coin - 0.34, baisse: t(d, 6, 14),
    /** « CANARD ! » : l'envol général */ panique: t(d, 7, 8) + 0.1, crie: t(d, 7, 7),
    un: t(d, 8, 1), deux: t(d, 8, 2), trois9: t(d, 8, 3), canard9: t(d, 8, 6), donc: t(d, 8, 7), moi: t(d, 8, 10),
    grue: t(d, 9, 5) - 0.12, rou1: t(d, 9, 8), rou2: t(d, 9, 9), pose: c("s11p1") + 0.34, recule: t(d, 10, 4),
    fin: d.fin,
  };
}
/** Temps ralenti de la marche triomphale : 0,42 × jusqu'au COIN, puis tout se fige. */
export const LENT = 0.42;
export function tLent(d: Donnees, T: number): number {
  const e = E(d), a = e.c("s7p1");
  return a + (Math.min(T, e.coin) - a) * LENT;
}

// ------------------------------------------------------------------ Lieux et places
/** scène 1 : Enzo au centre, demi-cercle de curieux */
export const C1: V3 = [0, 0, 0];
export const INES1: V3 = [1.8, 0, 0.95];
export const DEVANT1: V3 = [-0.62, 0, 3.15];
const polaire = (r: number, deg: number): V3 => [Math.sin((deg * Math.PI) / 180) * r, 0, -Math.cos((deg * Math.PI) / 180) * r];
export const FOULE1: Array<{ p: V3; i: number }> = [
  ...[-112, -75, -38, 0, 38, 75].map((a, i) => ({ p: polaire(2.95 + 0.12 * (i % 2), a), i })),
  ...[-84, -60, -30, -9, 16, 40, 63, 90].map((a, i) => ({ p: polaire(5.05 + 0.25 * (i % 2), a), i: i + 6 })),
  ...[-16, 4, 24].map((a, i) => ({ p: polaire(7.4, a), i: i + 14 })),
  ...([[4.3, 0, 2.4], [3.5, 0, 4.1], [5.5, 0, 4.4], [4.7, 0, 0.5]] as V3[]).map((p, i) => ({ p, i: i + 17 })),
];
/** scène 2 : piétons dans leurs couloirs (x, z0, sens, vitesse, numéro du passant) */
export const COULOIRS: Array<[number, number, 1 | -1, number, number]> = [
  [-2.3, -5.5, 1, 2.0, 0], [-2.3, -10, 1, 2.0, 2], [-2.3, -14.5, 1, 2.0, 4], [-2.3, -19, 1, 2.0, 5],
  [-4.3, 0.5, -1, 1.8, 6], [-4.3, -5, -1, 1.8, 7], [-4.3, -10.5, -1, 1.8, 8],
  [2.35, 1.6, -1, 1.9, 9], [2.35, -3.4, -1, 1.9, 10], [2.35, -9, -1, 1.9, 11],
  [4.3, -3, 1, 1.8, 12], [4.3, -9.5, 1, 1.8, 13], [4.3, -15.5, 1, 1.8, 14],
];
export const MAMAN = (d: Donnees): Trajet => trajet([[0.1, -2.7], [0.1, 9]], E(d).c("s2p1") - 1, 1.6);
export const VIREUR = (d: Donnees): Trajet => trajet([[-0.4, -4.2], [-0.4, -1.15], [4.6, 1.1]], E(d).c("s2p2") - 0.35, 2.7);
export const ENZO2: V3 = [0, 0, 1.6];
/** scène 3 : comptoir le long de x */
export const BOUL: V3 = [0, 0, -1.15];
export const ENZO3: V3 = [-0.4, 0, 1.3];
/** scène 4 */
export const PATRON: V3 = [0, 0, -1.55];
export const ENZO4: V3 = [0, 0, 1.7];
/** scène 5 : table ronde ; Jean-Claude a sa chaise haute au fond, entre eux deux */
export const ENZO5: V3 = [-1.42, 0, 0];
export const INES5: V3 = [1.42, 0, 0];
export const RY5 = Math.PI / 2 - 0.3;
export const CHAISEJC: V3 = [0, 1.12, -1.12];
/** scène 6 */
export const BANC6: V3 = [-4.85, 0, 3.0];
export const VEND: V3 = [0.85, 0, 1.0];
export const ENZO6: V3 = [-0.35, 0, -1.2];
export const CAISSE: V3 = [1.36, 1.12, -0.38];
export const ENTREE6 = (d: Donnees): Trajet => trajet([[-0.75, -9.2], [-0.7, -4], [ENZO6[0], ENZO6[2]]], E(d).c("s6p2") - 0.7, 3.0, { ryFin: cap(ENZO6, VEND) });
export function cap(a: V3, b: V3): number { return Math.atan2(b[0] - a[0], b[2] - a[2]); }
/** scènes 7 à 9 : la haie d'honneur, puis la panique */
export const INES7: V3 = [-2.25, 0, 1.95];
export const MARCHE7 = (d: Donnees): Trajet => { const e = E(d), a = e.c("s7p1"); return trajet([[0, -5.4], [0, 1.2]], a - 0.9, 2.1); };
export const HAIE: Array<{ p: V3; i: number }> = [
  ...[1.5, -0.8, -3.1, -5.4, -7.7, -10].map((z, i) => ({ p: [2.05 + 0.1 * (i % 2), 0, z] as V3, i })),
  ...[-0.8, -3.1, -5.4, -7.7, -10].map((z, i) => ({ p: [-2.05 - 0.1 * (i % 2), 0, z] as V3, i: i + 6 })),
  ...[0.4, -2.0, -4.3, -6.6, -9].map((z, i) => ({ p: [3.95, 0, z] as V3, i: i + 11 })),
  ...[0.6, -2.0, -4.3, -6.6, -9].map((z, i) => ({ p: [-3.95, 0, z] as V3, i: i + 16 })),
  ...[-3, -6.4].map((z, i) => ({ p: [5.9, 0, z] as V3, i: i + 21 })),
  ...[-3, -6.4].map((z, i) => ({ p: [-5.9, 0, z] as V3, i: i + 23 })),
  ...([[-4.1, 0, 3.0], [-3.2, 0, 4.7], [3.9, 0, 2.9], [-5.5, 0, 2.1]] as V3[]).map((p, i) => ({ p, i: i + 25 })),
];
export const FUITE9 = (d: Donnees): Trajet => trajet([[0.9, -5.2], [2.1, -8.5], [5.5, -11.5]], E(d).c("s9p1") - 0.5, 1.75);
/** scènes 10 et 11 : le géant */
export const ECH_G = 4.2;
export const GEANT10: V3 = [0, 0, -5];
export const VEND10: V3 = [0.75, 0, 1.7];
export const MARCHE10 = (d: Donnees): Trajet => trajet([[0, -14], [0, 12]], E(d).c("s10p2") - 1.2, 3.1);
export { f as finMot };

/**
 * « Cette année, le sapin de Noël… c'est MOI » (humour-sapin) — le TEMPS : découpage calé sur les mots, événements nommés, places.
 * PUR (aucun DOM). Indices des mots : `npx tsx scripts/mots.ts humour-sapin`.
 */
import { f, horloge, t, type Donnees } from "../atelier/temps";
import type { V3 } from "../fleurs/poses";
export { bavarde, dit, f, N, t, type Donnees } from "../atelier/temps";

export const DECOUPE = [
  ["s1p1", 0, 0], ["s1p2", 0, 7],
  ["s2p1", 1, 0], ["s2p2", 1, 10], ["s2p3", 1, 16], ["s2p4", 1, 20],
  ["s3p1", 2, 0], ["s3p2", 2, 7], ["s3p3", 2, 10], ["s3p4", 2, 13],
  ["s4p1", 3, 0], ["s4p2", 3, 8],
  ["s5p1", 4, 0], ["s5p2", 4, 5],
  ["s6p1", 5, 0], ["s6p2", 5, 9], ["s6p3", 5, 21], ["s6p4", 5, 29],
  ["s7p1", 6, 0], ["s7p2", 6, 11],
  ["s8p1", 7, 0], ["s8p2", 7, 3], ["s8p3", 7, 9], ["s8p4", 7, 15], ["s8p5", 7, 19],
  ["s9p1", 8, 0], ["s9p2", 8, 3],
  ["s10p1", 9, 0], ["s10p2", 9, 6],
  ["s11p1", 10, 0], ["s11p2", 10, 7],
  ["s12p1", 11, 0],
] as const;
export const H = horloge(DECOUPE);
export type Plan = (typeof DECOUPE)[number][0];
export type Lieu = "salonJour" | "salonNuit" | "apres" | "rue";
export function lieuDe(d: Donnees, T: number): Lieu {
  const p = H.seg(d, T);
  if (p === "s2p1" || p === "s2p2" || p === "s2p3") return "salonJour";
  if (p === "s10p2") return T < E(d).janvier ? "apres" : "rue";
  if (p === "s9p1" || p === "s9p2" || p === "s10p1") return "apres";
  if (p === "s8p5") return T < E(d).finBoum ? "salonNuit" : "apres";
  if (p.startsWith("s11") || p.startsWith("s12")) return "rue";
  return "salonNuit";
}

// ------------------------------------------------------------------ Événements (s)
export type Ev = ReturnType<typeof calcul>;
const memo = new WeakMap<Donnees, Ev>();
export const E = (d: Donnees): Ev => memo.get(d) ?? (memo.set(d, calcul(d)), memo.get(d)!);
function calcul(d: Donnees) {
  const c = (p: Plan) => H.bornes(d, p)[0], fin = (p: Plan) => H.bornes(d, p)[1];
  const bon = c("s9p1");
  return {
    c, fc: fin,
    /** « c'est moi » */ moi: t(d, 0, 8),
    /** « elle triche » : les papiers débordent */ triche: t(d, 1, 14),
    pioche: c("s2p3") + 0.05, sort: t(d, 1, 17) + 0.1, revele: t(d, 1, 18) - 0.02,
    bouges: t(d, 2, 2), parles: t(d, 2, 5), clignotes: t(d, 2, 9),
    /** la prise */ zap: t(d, 2, 12) + 0.22,
    /** le chat saute, grimpe, arrive sur la tête, pousse l'étoile */ saut: t(d, 3, 5) + 0.0, tete: c("s4p2") + 0.36, pousse: t(d, 3, 10) + 0.12, griffe: t(d, 3, 13),
    verse: t(d, 4, 6) - 0.1, jet: t(d, 4, 7) + 0.42,
    lancer: t(d, 5, 24) + 0.35, meurt: t(d, 5, 30) + 0.2,
    scie: t(d, 6, 4) + 0.02, bondit: t(d, 6, 11) + 0.1,
    beau: t(d, 7, 7) - 0.06,
    /** inspiration, silence, éternuement, coupe sur la famille, boule sur le nez de tonton, coupe sur la bûche, coupe sur l'après */
    inspire: c("s8p5"), silence: bon - 2.14, boum: bon - 1.88, coupeFamille: bon - 1.14, nez: bon - 0.82, buche: bon - 0.66, finBoum: bon - 0.36,
    bon, ah: t(d, 8, 7) - 0.06,
    /** calendrier, puis le trottoir */ feuilles: c("s10p2") + 0.12, janvier: t(d, 9, 9) - 0.06,
    chute: d.fin - 1.55,
    fin: d.fin,
  };
}
/** Temps de l'explosion : départ très vif, puis ralenti (secondes « physiques » depuis l'éternuement). */
export const tBoum = (d: Donnees, T: number): number => { const u = T - E(d).boum; return u <= 0 ? 0 : 0.16 * (1 - Math.exp(-u / 0.07)) + 0.34 * u; };

// ------------------------------------------------------------------ Places
/** Pot et Kenza plantée (pieds enfouis à 0,42 u, terre à 0,86 u). */
export const POT: V3 = [0, 0, -0.6];
export const ENFOUI = 0.42;
export const TERRE = 0.86;
export const ECH_K = 0.95;
export const K: V3 = [0, ENFOUI, -0.6];
/** visage de Kenza plantée, étoile */
export const FACE_K: V3 = [0, ENFOUI + ECH_K * 2.35, -0.6 + 0.3];
/** scène 1 : la famille derrière elle (deux sur des poufs) */
export const PAPA1: V3 = [-1.62, 0, -2.95];
export const MAMIE1: V3 = [-0.84, 0.52, -2.05];
export const YANIS1: V3 = [0.84, 0.6, -2.05];
export const TONTON1: V3 = [1.66, 0, -2.95];
/** scène 2 : autour du guéridon */
export const GUERIDON: V3 = [0, 0, -0.45];
export const H_GUERIDON = 0.92;
export const MAMIE2: V3 = [0, 0, -1.34];
export const KENZA2: V3 = [-1.6, 0, -0.85];
export const YANIS2: V3 = [1.36, 0, -0.95];
export const PAPA2: V3 = [-2.38, 0, -2.5];
export const TATA2: V3 = [-0.5, 0, -2.95];
export const TONTON2: V3 = [1.42, 0, -2.7];
/** scène 3 : mamie inspecte */
export const MAMIE3: V3 = [1.72, 0, 0.75];
/** scène 4 */
export const CHAT4: V3 = [0.75, 0, 2.5];
export const FAUTEUIL: V3 = [-2.75, 0, -3.1];
/** scène 5 : Yanis sur le tabouret */
export const H_TAB = 0.72;
export const YANIS5: V3 = [1.5, H_TAB, -0.15];
/** scène 6 */
export const PAPA6: V3 = [-2.5, 0, -1.75];
export const TONTON6: V3 = [2.5, 0, -1.85];
export const YANIS6: V3 = [2.05, 0, 1.75];
/** scène 7 */
export const TONTON7: V3 = [0.35, 0, 2.75];
export const TONTON7B: V3 = [2.14, 0, 0.14];
/** scènes 8 et 9 : la famille devant le sapin */
export const FAM8: Record<"mamie" | "yanis" | "papa" | "tata" | "tonton", V3> = { mamie: [-0.8, 0, 2.15], yanis: [0.82, 0, 2.2], papa: [-1.72, 0, 3.45], tata: [0.0, 0, 4.15], tonton: [1.76, 0, 3.45] };
/** Après l'éternuement : en rang, de face, comme sur une photo de famille (les petits devant). */
export const FAM9: typeof FAM8 = { mamie: [-0.68, 0, 3.75], yanis: [0.68, 0, 3.75], papa: [-1.55, 0, 4.8], tata: [0.0, 0, 5.4], tonton: [1.57, 0, 4.8] };
/** scènes 10 à 12 : le trottoir (la rue file vers −z) */
export const Y_TROTTOIR = 0.14;
export const K11: V3 = [-3.55, Y_TROTTOIR + ENFOUI, 0];
export const V11: V3 = [-3.6, Y_TROTTOIR + ENFOUI, -2.75];
export const RY11 = 0.95;
/** tous les sapins de la rue : côté gauche (derrière eux), côté droit */
export const SAPINS: Array<{ p: V3; ry: number; i: number }> = [
  ...Array.from({ length: 8 }, (_, i) => ({ p: [-3.6 + 0.12 * ((i * 7) % 3), Y_TROTTOIR + ENFOUI, -5.5 - i * 2.75] as V3, ry: RY11 - 0.1, i })),
  ...Array.from({ length: 10 }, (_, i) => ({ p: [3.65 - 0.12 * ((i * 5) % 3), Y_TROTTOIR + ENFOUI, -0.9 - i * 2.75] as V3, ry: -RY11 + 0.1, i: i + 8 })),
];
export const cap = (a: V3, b: V3): number => Math.atan2(b[0] - a[0], b[2] - a[2]);
export { f as finMot };
